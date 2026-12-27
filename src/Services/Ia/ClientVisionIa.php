<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Ia;

use PrimeFleet\Repositories\IaFournisseursRepository;

/**
 * Envoie une facture (image ou texte) aux fournisseurs d'IA gratuits autorisés, dans l'ordre configuré,
 * et bascule sur le suivant dès qu'un fournisseur est indisponible, à court de quota ou ne sait pas lire.
 *
 * - quota épuisé (429, 402) : pause du fournisseur jusqu'à l'heure indiquée par le service (sinon `pause_quota_minutes`) ;
 * - clé refusée (401, 403) : pause longue (`pause_cle_minutes`) ;
 * - panne (5xx, délai dépassé, réseau) : courte pause (`pause_panne_minutes`) ;
 * - requête refusée (400, 404, 413, 422) ou réponse illisible : modèle suivant, sans pause.
 * Ollama local (dernier recours, sans quota) n'est jamais mis en pause.
 * Chaque essai est journalisé (fournisseur, modèle, résultat, durée), jamais le contenu de la facture.
 */
final class ClientVisionIa
{
    public const SCHEMA = [
        'type' => 'object',
        'properties' => [
            'fournisseur' => ['type' => ['string', 'null']],
            'date' => ['type' => ['string', 'null']],
            'montant_ttc' => ['type' => ['number', 'null']],
            'tva' => ['type' => ['number', 'null']],
            'categorie' => ['type' => 'string', 'enum' => ['carburant', 'assurance', 'entretien', 'reparations', 'autre']],
            'litres' => ['type' => ['number', 'null']],
            'kilometrage' => ['type' => ['integer', 'null']],
            'plaque' => ['type' => ['string', 'null']],
        ],
        'required' => ['fournisseur', 'date', 'montant_ttc', 'tva', 'categorie', 'litres', 'kilometrage', 'plaque'],
    ];

    private const EXPLICATION_CLES = "\nRéponds par un seul objet JSON, sans texte autour, avec exactement ces clés : "
        . 'fournisseur (texte), date (AAAA-MM-JJ), montant_ttc (nombre), tva (nombre), categorie (carburant, assurance, entretien, reparations ou autre), '
        . 'litres (nombre), kilometrage (entier), plaque (texte). null si absent.';

    private readonly IaFournisseursRepository $etat;

    /** @param array<string, mixed> $ia section `ia` de la configuration */
    public function __construct(\PDO $pdo, private readonly array $ia)
    {
        $this->etat = new IaFournisseursRepository($pdo);
    }

    /**
     * Fournisseurs utilisables, dans l'ordre : autorisés, connus, configurés (clé présente pour les API).
     *
     * @return list<array{id: string, nom: string, type: string, url: string, modeles: list<string>, cle: string, json: bool, image_url_texte: bool, delai: int}>
     */
    public function fournisseursUtilisables(): array
    {
        $o = [];
        foreach ($this->ordre() as $id) {
            $f = $this->configuration($id);
            if ($f !== null && $f['probleme'] === null) {
                unset($f['probleme']);
                $o[] = $f;
            }
        }

        return $o;
    }

    /**
     * Résumé de confidentialité des services d'IA réellement utilisables (aucune clé exposée).
     *
     * @return array{mode: string, servicesExternes: list<string>, ollamaSecours: bool, sansEntrainement: bool}
     */
    public function resumeConfidentialite(): array
    {
        $externes = [];
        $ollamaSecours = false;
        $sansEntrainement = true;

        foreach ($this->fournisseursUtilisables() as $f) {
            if ($f['type'] === 'ollama') {
                $ollamaSecours = true;
                continue;
            }
            $externes[] = $f['nom'];
            if ((CatalogueIa::FOURNISSEURS[$f['id']]['entraine'] ?? true) === true) {
                $sansEntrainement = false;
            }
        }

        return [
            'mode' => $externes === [] ? 'local' : 'externe',
            'servicesExternes' => $externes,
            'ollamaSecours' => $ollamaSecours,
            'sansEntrainement' => $sansEntrainement,
        ];
    }

    /**
     * État lisible de chaque fournisseur connu (commande scripts/ia-fournisseurs.php).
     *
     * @return list<array{id: string, nom: string, rang: ?int, autorise: bool, entraine: bool, probleme: ?string, modeles: list<string>, note: string}>
     */
    public function bilan(): array
    {
        $ordre = $this->ordre();
        $o = [];
        foreach (array_keys(CatalogueIa::FOURNISSEURS) as $id) {
            $c = $this->configuration($id, true);
            $rang = array_search($id, $ordre, true);
            $o[] = [
                'id' => $id,
                'nom' => CatalogueIa::FOURNISSEURS[$id]['nom'],
                'rang' => $rang === false ? null : $rang + 1,
                'autorise' => in_array($id, $this->autorises(), true),
                'entraine' => CatalogueIa::FOURNISSEURS[$id]['entraine'],
                'probleme' => $rang === false ? "absent de l'ordre" : ($c['probleme'] ?? null),
                'modeles' => $c['modeles'] ?? [],
                'note' => CatalogueIa::FOURNISSEURS[$id]['note'],
            ];
        }

        return $o;
    }

    /**
     * Lit un document (facture par défaut, ou autre avec $schema et $explicationCles).
     * $accepter dit si les données lues sont exploitables ; sinon on essaie le modèle suivant.
     *
     * @param callable(array<string, mixed>): bool $accepter
     * @param array<string, mixed>|null $schema schéma JSON imposé à Ollama (défaut : schéma facture)
     * @return array{donnees: array<string, mixed>, fournisseur: string, modele: string, exploitable: bool}|null null : tous ont répondu, aucun n'a su lire
     * @throws IaIndisponibleException aucun fournisseur n'a pu répondre (à réessayer plus tard)
     */
    public function lire(
        string $instruction,
        ?string $texte,
        ?string $image,
        ?string $mimeImage,
        callable $accepter,
        ?string $factureId = null,
        ?string $entrepriseId = null,
        ?array $schema = null,
        ?string $explicationCles = null
    ): ?array {
        $vide = null;
        $repondu = false;
        $erreurs = [];
        $utilisables = $this->fournisseursUtilisables();
        $essaye = false;
        $etiquetteTexte = ($schema === null && $explicationCles === null) ? "\n\nTexte de la facture :\n" : "\n\nTexte du document :\n";
        foreach ($utilisables as $f) {
            if ($this->etat->estEnPause($f['id'])) {
                $erreurs[] = $f['id'] . ' en pause';
                continue;
            }
            $essaye = true;
            foreach ($f['modeles'] as $modele) {
                $debut = microtime(true);
                $r = $f['type'] === 'ollama'
                    ? $this->appelOllama($f, $modele, $instruction, $texte, $image, $schema, $etiquetteTexte)
                    : $this->appelOpenAi($f, $modele, $instruction, $texte, $image, $mimeImage, $explicationCles, $etiquetteTexte);
                $duree = (int) round((microtime(true) - $debut) * 1000);

                if ($r['resultat'] === 'ok') {
                    $repondu = true;
                    $donnees = $r['donnees'] ?? [];
                    if ($accepter($donnees)) {
                        $this->etat->journaliser($factureId, $entrepriseId, $f['id'], $modele, 'lue', $r['statut'], $duree);
                        $this->etat->noterReussite($f['id']);

                        return ['donnees' => $donnees, 'fournisseur' => $f['id'], 'modele' => $modele, 'exploitable' => true];
                    }
                    $this->etat->journaliser($factureId, $entrepriseId, $f['id'], $modele, 'vide', $r['statut'], $duree);
                    $vide ??= ['donnees' => $donnees, 'fournisseur' => $f['id'], 'modele' => $modele, 'exploitable' => false];
                    continue;
                }

                $this->etat->journaliser($factureId, $entrepriseId, $f['id'], $modele, $r['resultat'], $r['statut'], $duree);
                $erreurs[] = $f['id'] . '/' . $modele . ' : ' . $r['erreur'];
                if ($r['resultat'] === 'reponse_invalide') {
                    $repondu = true;
                }
                // Ollama local n'a pas de quota et reste le dernier recours : il n'est jamais mis en pause.
                if ($r['pause'] !== null && $f['type'] !== 'ollama') {
                    $this->etat->mettreEnPause($f['id'], $r['pause'], $r['resultat'], $r['erreur']);
                    break; // fournisseur entier en pause : on passe au suivant
                }
            }
        }

        if ($erreurs !== []) {
            error_log('[lecture-ia] ' . implode(' | ', $erreurs));
        }
        if ($vide !== null || $repondu) {
            return $vide;
        }

        if ($utilisables === []) {
            throw new IaIndisponibleException("Aucun fournisseur d'IA autorisé et configuré (bloc ia de config.php).");
        }

        throw new IaIndisponibleException('Aucun service de lecture disponible pour le moment.', !$essaye);
    }

    /** @return list<string> */
    private function ordre(): array
    {
        $ordre = $this->ia['ordre'] ?? CatalogueIa::ORDRE_DEFAUT;

        return is_array($ordre) ? array_values(array_unique(array_filter($ordre, 'is_string'))) : CatalogueIa::ORDRE_DEFAUT;
    }

    /** @return list<string> */
    private function autorises(): array
    {
        $a = $this->ia['autorises'] ?? CatalogueIa::AUTORISES_DEFAUT;

        return is_array($a) ? array_values(array_filter($a, 'is_string')) : CatalogueIa::AUTORISES_DEFAUT;
    }

    /** @return array{id: string, nom: string, type: string, url: string, modeles: list<string>, cle: string, json: bool, image_url_texte: bool, delai: int, probleme: ?string}|null */
    private function configuration(string $id, bool $memeNonAutorise = false): ?array
    {
        $base = CatalogueIa::FOURNISSEURS[$id] ?? null;
        if ($base === null) {
            return null;
        }
        $perso = is_array($this->ia['fournisseurs'][$id] ?? null) ? $this->ia['fournisseurs'][$id] : [];
        $type = $base['type'];

        if ($type === 'ollama') {
            // Compatibilité phase 4 : ia.url, ia.modele, ia.delai_secondes.
            $url = (string) ($perso['url'] ?? $this->ia['url'] ?? $base['url']);
            $modeles = $perso['modeles'] ?? $perso['modele'] ?? $this->ia['modele'] ?? $base['modeles'];
            $delai = (int) ($perso['delai_secondes'] ?? $this->ia['delai_secondes'] ?? 180);
        } else {
            $url = (string) ($perso['url'] ?? $base['url']);
            $modeles = $perso['modeles'] ?? $perso['modele'] ?? $base['modeles'];
            $delai = (int) ($perso['delai_secondes'] ?? $this->ia['delai_api_secondes'] ?? 60);
        }
        $modeles = array_values(array_filter(is_array($modeles) ? $modeles : [$modeles], static fn (mixed $m): bool => is_string($m) && $m !== ''));
        $cle = is_string($perso['cle'] ?? null) ? trim((string) $perso['cle']) : '';
        $compte = is_string($perso['compte'] ?? null) ? trim((string) $perso['compte']) : '';

        $probleme = null;
        if (!in_array($id, $this->autorises(), true)) {
            $probleme = 'non autorisé (confidentialité)';
        } elseif ($type !== 'ollama' && $cle === '') {
            $probleme = 'clé absente';
        } elseif (str_contains($url, '{compte}') && preg_match('/^[A-Za-z0-9]{8,64}$/', $compte) !== 1) {
            $probleme = 'identifiant de compte absent';
        } elseif ($modeles === []) {
            $probleme = 'aucun modèle';
        } elseif (preg_match('#^https?://#', $url) !== 1) {
            $probleme = 'adresse invalide';
        }
        if ($probleme !== null && !$memeNonAutorise) {
            return null;
        }

        return [
            'id' => $id,
            'nom' => $base['nom'],
            'type' => $type,
            'url' => rtrim(str_replace('{compte}', $compte, $url), '/'),
            'modeles' => $modeles,
            'cle' => $cle,
            'json' => (bool) ($perso['json'] ?? $base['json']),
            'image_url_texte' => $base['image_url_texte'],
            'delai' => max(10, $delai),
            'probleme' => $probleme,
        ];
    }

    /**
     * API compatible OpenAI (Groq, Cloudflare, OpenRouter, NVIDIA, Mistral, Gemini).
     *
     * @param array{id: string, url: string, cle: string, json: bool, image_url_texte: bool, delai: int} $f
     * @return array{resultat: string, statut: int, donnees?: array<string, mixed>, erreur: string, pause: ?int}
     */
    private function appelOpenAi(
        array $f,
        string $modele,
        string $instruction,
        ?string $texte,
        ?string $image,
        ?string $mimeImage,
        ?string $explicationCles = null,
        string $etiquetteTexte = "\n\nTexte de la facture :\n"
    ): array {
        $consigne = $instruction . ($explicationCles ?? self::EXPLICATION_CLES) . ($texte !== null ? $etiquetteTexte . mb_substr($texte, 0, 8000) : '');
        if ($image !== null) {
            $dataUrl = 'data:' . ($mimeImage ?? 'image/jpeg') . ';base64,' . base64_encode($image);
            $contenu = [
                ['type' => 'text', 'text' => $consigne],
                ['type' => 'image_url', 'image_url' => $f['image_url_texte'] ? $dataUrl : ['url' => $dataUrl]],
            ];
        } else {
            $contenu = $consigne;
        }
        $corps = [
            'model' => $modele,
            'messages' => [['role' => 'user', 'content' => $contenu]],
            'temperature' => 0,
            'max_tokens' => 1500,
        ];
        if ($f['json']) {
            $corps['response_format'] = ['type' => 'json_object'];
        }
        $entetes = ['Content-Type: application/json', 'Authorization: Bearer ' . $f['cle']];
        if ($f['id'] === 'openrouter') {
            $entetes[] = 'X-Title: Prime Fleet';
        }

        $h = $this->post($f['url'] . '/chat/completions', $corps, $entetes, $f['delai']);
        if ($h['statut'] !== 200) {
            return $this->classerEchec($h);
        }
        $env = json_decode($h['corps'], true);
        $c = is_array($env) ? ($env['choices'][0]['message']['content'] ?? null) : null;
        if (is_array($c)) { // certains services renvoient une liste de morceaux de texte
            $c = implode('', array_map(static fn (mixed $p): string => is_array($p) && is_string($p['text'] ?? null) ? $p['text'] : '', $c));
        }
        $json = is_string($c) ? self::extraireJson($c) : null;
        if ($json === null) {
            return ['resultat' => 'reponse_invalide', 'statut' => 200, 'erreur' => 'réponse sans JSON exploitable', 'pause' => null];
        }

        return ['resultat' => 'ok', 'statut' => 200, 'donnees' => $json, 'erreur' => '', 'pause' => null];
    }

    /**
     * Ollama local (API native, schéma JSON imposé).
     *
     * @param array{url: string, delai: int} $f
     * @param array<string, mixed>|null $schema
     * @return array{resultat: string, statut: int, donnees?: array<string, mixed>, erreur: string, pause: ?int}
     */
    private function appelOllama(
        array $f,
        string $modele,
        string $instruction,
        ?string $texte,
        ?string $image,
        ?array $schema = null,
        string $etiquetteTexte = "\n\nTexte de la facture :\n"
    ): array {
        $message = ['role' => 'user', 'content' => $instruction . ($texte !== null ? $etiquetteTexte . mb_substr($texte, 0, 8000) : '')];
        if ($image !== null) {
            $message['images'] = [base64_encode($image)];
        }
        $corps = [
            'model' => $modele,
            'stream' => false,
            'think' => false,
            'messages' => [$message],
            'format' => $schema ?? self::SCHEMA,
            'options' => ['temperature' => 0],
        ];
        $h = $this->post($f['url'] . '/api/chat', $corps, ['Content-Type: application/json'], $f['delai']);
        if ($h['statut'] !== 200) {
            return $this->classerEchec($h);
        }
        $env = json_decode($h['corps'], true);
        $c = is_array($env) ? ($env['message']['content'] ?? null) : null;
        $json = is_string($c) ? self::extraireJson($c) : null;
        if ($json === null) {
            return ['resultat' => 'reponse_invalide', 'statut' => 200, 'erreur' => 'réponse sans JSON exploitable', 'pause' => null];
        }

        return ['resultat' => 'ok', 'statut' => 200, 'donnees' => $json, 'erreur' => '', 'pause' => null];
    }

    /**
     * @param array{statut: int, corps: string, entetes: array<string, string>, erreur: string} $h
     * @return array{resultat: string, statut: int, erreur: string, pause: ?int}
     */
    private function classerEchec(array $h): array
    {
        $s = $h['statut'];
        $minutes = fn (string $cle, int $defaut): int => 60 * max(1, (int) ($this->ia[$cle] ?? $defaut));
        if ($s === 429 || $s === 402) {
            return ['resultat' => 'quota', 'statut' => $s, 'erreur' => 'quota épuisé (HTTP ' . $s . ')', 'pause' => self::delaiDeReprise($h) ?? $minutes('pause_quota_minutes', 60)];
        }
        if ($s === 401 || $s === 403) {
            return ['resultat' => 'cle_refusee', 'statut' => $s, 'erreur' => 'clé refusée (HTTP ' . $s . ')', 'pause' => $minutes('pause_cle_minutes', 1440)];
        }
        if ($s === 0 || $s === 408 || $s >= 500) {
            $motif = $s === 0 ? ($h['erreur'] !== '' ? $h['erreur'] : 'service injoignable') : 'HTTP ' . $s;

            return ['resultat' => 'erreur', 'statut' => $s, 'erreur' => 'panne : ' . mb_substr($motif, 0, 120), 'pause' => $minutes('pause_panne_minutes', 5)];
        }

        return ['resultat' => 'erreur', 'statut' => $s, 'erreur' => 'requête refusée (HTTP ' . $s . ')', 'pause' => null];
    }

    /**
     * Délai avant reprise indiqué par le service : Retry-After (secondes ou date), X-RateLimit-Reset (OpenRouter, en ms),
     * ou retryDelay dans le corps (Gemini). Borné entre 1 minute et 24 heures.
     *
     * @param array{corps: string, entetes: array<string, string>} $h
     */
    public static function delaiDeReprise(array $h): ?int
    {
        $sec = null;
        $ra = $h['entetes']['retry-after'] ?? null;
        if ($ra !== null && $ra !== '') {
            if (ctype_digit($ra)) {
                $sec = (int) $ra;
            } elseif (($t = strtotime($ra)) !== false) {
                $sec = $t - time();
            }
        }
        $reset = $h['entetes']['x-ratelimit-reset'] ?? null;
        if ($sec === null && $reset !== null && ctype_digit($reset)) {
            $v = (int) $reset;
            $sec = $v > 100000000000 ? (int) ceil($v / 1000) - time() : ($v > 1000000000 ? $v - time() : $v);
        }
        if ($sec === null && preg_match('/"retryDelay"\s*:\s*"(\d+)(?:\.\d+)?s"/', $h['corps'], $m) === 1) {
            $sec = (int) $m[1];
        }

        return $sec === null ? null : min(86400, max(60, $sec));
    }

    /**
     * Extrait l'objet JSON d'une réponse de modèle (balises de réflexion, blocs ```json, texte autour).
     *
     * @return array<string, mixed>|null
     */
    public static function extraireJson(string $texte): ?array
    {
        $t = preg_replace('#<think>.*?</think>#s', '', $texte) ?? $texte;
        $t = trim($t);
        $direct = json_decode($t, true);
        if (is_array($direct) && !array_is_list($direct)) {
            return $direct;
        }
        $debut = strpos($t, '{');
        $fin = strrpos($t, '}');
        if ($debut === false || $fin === false || $fin <= $debut) {
            return null;
        }
        $json = json_decode(substr($t, $debut, $fin - $debut + 1), true);

        return is_array($json) && !array_is_list($json) ? $json : null;
    }

    /**
     * @param array<string, mixed> $corps
     * @param list<string> $entetes
     * @return array{statut: int, corps: string, entetes: array<string, string>, erreur: string}
     */
    private function post(string $url, array $corps, array $entetes, int $delai): array
    {
        $recus = [];
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
            CURLOPT_HTTPHEADER => $entetes,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => $delai,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
            CURLOPT_HEADERFUNCTION => static function ($c, string $ligne) use (&$recus): int {
                $p = strpos($ligne, ':');
                if ($p !== false) {
                    $recus[strtolower(trim(substr($ligne, 0, $p)))] = trim(substr($ligne, $p + 1));
                }

                return strlen($ligne);
            },
        ]);
        $brut = curl_exec($ch);
        $statut = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $erreur = curl_error($ch);
        curl_close($ch);

        return ['statut' => is_string($brut) ? $statut : 0, 'corps' => is_string($brut) ? $brut : '', 'entetes' => $recus, 'erreur' => $erreur];
    }
}
