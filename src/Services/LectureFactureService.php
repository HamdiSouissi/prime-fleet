<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Validator;

/**
 * Lecture automatique d'une facture par une IA open source gratuite, installée sur notre serveur
 * (Ollama + un modèle de vision comme Qwen3-VL). Aucune facture n'est envoyée à un service externe payant.
 * Le résultat est toujours une proposition : le gestionnaire vérifie avant d'enregistrer.
 */
final class LectureFactureService
{
    public const CATEGORIES = ['carburant', 'assurance', 'entretien', 'reparations', 'autre'];

    /** @param array<string, mixed> $ia section `ia` de la configuration */
    public function __construct(
        private readonly \PDO $pdo,
        private readonly array $ia,
        private readonly DocumentStorageService $stockage
    ) {
    }

    /** Lance la lecture d'une facture en arrière-plan (processus PHP CLI détaché). Ne bloque jamais la requête. */
    public static function lancerEnArrierePlan(string $factureId, array $ia): void
    {
        if (($ia['lancement_auto'] ?? true) === false || !function_exists('exec')) {
            return;
        }
        $php = is_string($ia['php_cli'] ?? null) && $ia['php_cli'] !== '' ? (string) $ia['php_cli'] : 'php';
        $script = dirname(__DIR__, 2) . '/scripts/lecture-factures.php';
        if (preg_match('/^[0-9a-f-]{36}$/', $factureId) !== 1) {
            return;
        }
        if (PHP_OS_FAMILY === 'Windows') {
            $commande = 'start /B "" ' . escapeshellarg($php) . ' ' . escapeshellarg($script) . ' --id=' . $factureId;
            @pclose(@popen($commande, 'r'));
        } else {
            $commande = escapeshellarg($php) . ' ' . escapeshellarg($script) . ' --id=' . $factureId . ' > /dev/null 2>&1 &';
            @exec($commande);
        }
    }

    public function lire(string $entrepriseId, string $factureId): void
    {
        $factures = new FacturesRepository($this->pdo, $entrepriseId);
        if (!$factures->reserverLecture($factureId)) {
            return;
        }
        $f = $factures->find($factureId);
        if ($f === null) {
            return;
        }

        $lu = null;
        try {
            $chemin = $this->stockage->resolvePath($entrepriseId, (string) $f['chemin_stockage']);
            if ($chemin !== null) {
                $lu = $this->analyser($chemin, (string) $f['mime']);
            }
        } catch (\Throwable $e) {
            error_log('[lecture-facture] ' . $e->getMessage());
            // Service IA injoignable : on réessaie plus tard (3 essais), sinon la facture devient illisible.
            if ((int) $f['lecture_essais'] < 3) {
                return;
            }
        }

        if ($lu === null || ($lu['montant'] === null && $lu['fournisseur'] === null)) {
            $factures->enregistrerLecture($factureId, 'illisible', []);

            return;
        }

        $lu['vehicule_id'] = $this->proposerVehicule($entrepriseId, $lu['plaque'], $f['cree_par'] !== null ? (string) $f['cree_par'] : null);
        $lu['doublon_de'] = $this->chercherDoublon($entrepriseId, $factureId, $lu);
        $factures->enregistrerLecture($factureId, 'a_verifier', $lu);
    }

    /**
     * @return array{fournisseur: ?string, date: ?string, categorie: ?string, montant: ?int, tva: ?int, litres: ?string, km: ?int, plaque: ?string}|null
     */
    private function analyser(string $chemin, string $mime): ?array
    {
        $texte = null;
        $image = null;
        if ($mime === 'application/pdf') {
            $texte = $this->texteDuPdf($chemin);
            if ($texte === null || mb_strlen(trim($texte)) < 20) {
                $texte = null;
                $image = $this->premierePageEnImage($chemin);
            }
        } elseif ($mime === 'image/jpeg' || $mime === 'image/png') {
            $image = file_get_contents($chemin) ?: null;
        }
        if ($texte === null && $image === null) {
            return null; // HEIC ou PDF non convertible : lecture impossible ici.
        }

        $reponse = $this->appelerModele($texte, $image);
        if ($reponse === null) {
            return null;
        }

        return self::normaliser($reponse);
    }

    private function texteDuPdf(string $chemin): ?string
    {
        $bin = $this->ia['pdftotext'] ?? 'pdftotext';
        $sortie = [];
        $code = 1;
        @exec(escapeshellarg((string) $bin) . ' -layout -l 3 ' . escapeshellarg($chemin) . ' - 2>/dev/null', $sortie, $code);

        return $code === 0 ? implode("\n", $sortie) : null;
    }

    private function premierePageEnImage(string $chemin): ?string
    {
        $bin = $this->ia['pdftoppm'] ?? 'pdftoppm';
        $base = sys_get_temp_dir() . '/pf-pdf-' . bin2hex(random_bytes(6));
        $code = 1;
        @exec(escapeshellarg((string) $bin) . ' -png -r 150 -f 1 -l 1 ' . escapeshellarg($chemin) . ' ' . escapeshellarg($base) . ' 2>/dev/null', $o, $code);
        $png = null;
        foreach (glob($base . '*.png') ?: [] as $fichier) {
            $png = file_get_contents($fichier) ?: null;
            @unlink($fichier);
        }

        return $png;
    }

    /** @return array<string, mixed>|null */
    private function appelerModele(?string $texte, ?string $image): ?array
    {
        $url = rtrim((string) ($this->ia['url'] ?? 'http://127.0.0.1:11434'), '/') . '/api/chat';
        $instruction = "Tu lis une facture ou un ticket de caisse français d'un véhicule d'entreprise (carburant, entretien, réparation, assurance). "
            . 'Réponds uniquement par un objet JSON. Montants en euros avec point décimal. '
            . "Date au format AAAA-MM-JJ. Mets null pour tout champ absent ou illisible, n'invente rien. "
            . "categorie : carburant, assurance, entretien (vidange, révision, pneus, contrôle technique), reparations (pannes, carrosserie, pare-brise) ou autre. "
            . "montant_ttc est le total payé toutes taxes comprises. litres seulement pour du carburant. kilometrage seulement s'il est imprimé. plaque : l'immatriculation si elle figure.";
        $message = ['role' => 'user', 'content' => $instruction . ($texte !== null ? "\n\nTexte de la facture :\n" . mb_substr($texte, 0, 8000) : '')];
        if ($image !== null) {
            $message['images'] = [base64_encode($image)];
        }
        $corps = [
            'model' => (string) ($this->ia['modele'] ?? 'qwen3-vl:8b'),
            'stream' => false,
            'think' => false,
            'messages' => [$message],
            'format' => [
                'type' => 'object',
                'properties' => [
                    'fournisseur' => ['type' => ['string', 'null']],
                    'date' => ['type' => ['string', 'null']],
                    'montant_ttc' => ['type' => ['number', 'null']],
                    'tva' => ['type' => ['number', 'null']],
                    'categorie' => ['type' => 'string', 'enum' => self::CATEGORIES],
                    'litres' => ['type' => ['number', 'null']],
                    'kilometrage' => ['type' => ['integer', 'null']],
                    'plaque' => ['type' => ['string', 'null']],
                ],
                'required' => ['fournisseur', 'date', 'montant_ttc', 'tva', 'categorie', 'litres', 'kilometrage', 'plaque'],
            ],
            'options' => ['temperature' => 0],
        ];
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => max(10, (int) ($this->ia['delai_secondes'] ?? 180)),
        ]);
        $brut = curl_exec($ch);
        $statut = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if (!is_string($brut) || $statut !== 200) {
            throw new \RuntimeException('Service de lecture indisponible (HTTP ' . $statut . ').');
        }
        $enveloppe = json_decode($brut, true);
        $contenu = is_array($enveloppe) ? ($enveloppe['message']['content'] ?? null) : null;
        if (!is_string($contenu)) {
            return null;
        }
        $json = json_decode($contenu, true);

        return is_array($json) ? $json : null;
    }

    /**
     * Normalise et borne la réponse de l'IA (jamais de confiance aveugle).
     *
     * @param array<string, mixed> $r
     * @return array{fournisseur: ?string, date: ?string, categorie: ?string, montant: ?int, tva: ?int, litres: ?string, km: ?int, plaque: ?string}
     */
    public static function normaliser(array $r): array
    {
        $nb = static function (mixed $v): ?float {
            if (is_string($v)) {
                $v = str_replace([' ', "\u{a0}", '€'], '', str_replace(',', '.', $v));
            }

            return is_numeric($v) ? (float) $v : null;
        };
        $euros = static function (?float $v): ?int {
            return $v !== null && $v >= 0 && $v < 1000000 ? (int) round($v * 100) : null;
        };
        $fournisseur = isset($r['fournisseur']) && is_string($r['fournisseur']) ? trim(mb_substr($r['fournisseur'], 0, 120)) : null;
        $date = null;
        if (isset($r['date']) && is_string($r['date']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $r['date']) === 1) {
            $d = \DateTimeImmutable::createFromFormat('!Y-m-d', $r['date']);
            if ($d !== false && $d->format('Y-m-d') === $r['date'] && $r['date'] <= date('Y-m-d', strtotime('+1 day')) && $r['date'] >= '2000-01-01') {
                $date = $r['date'];
            }
        }
        $categorie = isset($r['categorie']) && is_string($r['categorie']) && in_array($r['categorie'], self::CATEGORIES, true) ? $r['categorie'] : null;
        $montant = $euros($nb($r['montant_ttc'] ?? null));
        $tva = $euros($nb($r['tva'] ?? null));
        if ($tva !== null && $montant !== null && $tva > $montant) {
            $tva = null;
        }
        $litres = $nb($r['litres'] ?? null);
        $litres = $litres !== null && $litres > 0 && $litres < 2000 ? number_format($litres, 2, '.', '') : null;
        $km = $nb($r['kilometrage'] ?? null);
        $km = $km !== null && $km > 0 && $km <= 5000000 ? (int) $km : null;
        $plaque = null;
        if (isset($r['plaque']) && is_string($r['plaque']) && trim($r['plaque']) !== '') {
            try {
                $plaque = Validator::plaque(str_replace(['.', '_'], '-', $r['plaque']));
                if (preg_match('/^([A-Z]{2})-?(\d{3})-?([A-Z]{2})$/', $plaque, $m) === 1) {
                    $plaque = $m[1] . '-' . $m[2] . '-' . $m[3];
                }
            } catch (\InvalidArgumentException) {
                $plaque = null;
            }
        }

        return [
            'fournisseur' => $fournisseur !== '' ? $fournisseur : null,
            'date' => $date,
            'categorie' => $categorie,
            'montant' => $montant,
            'tva' => $tva,
            'litres' => $categorie === 'carburant' ? $litres : null,
            'km' => $km,
            'plaque' => $plaque,
        ];
    }

    private function proposerVehicule(string $entrepriseId, ?string $plaque, ?string $creePar): ?string
    {
        $vehicules = new VehiculesRepository($this->pdo, $entrepriseId);
        $mode = (new DepensesRepository($this->pdo, $entrepriseId))->reglagesLecture()['vehiculePropose'];
        if ($plaque !== null && $mode !== 'conducteur') {
            $v = $vehicules->findByPlaque($plaque);
            if ($v !== null && $v['archive_le'] === null) {
                return (string) $v['id'];
            }
        }
        if ($creePar !== null && $mode !== 'plaque') {
            $v = $vehicules->findActiveForConducteur($creePar);
            if ($v !== null) {
                return (string) $v['id'];
            }
        }

        return null;
    }

    /** @param array<string, mixed> $lu */
    private function chercherDoublon(string $entrepriseId, string $factureId, array $lu): ?string
    {
        if ($lu['fournisseur'] === null || $lu['date'] === null || $lu['montant'] === null) {
            return null;
        }
        $depense = (new DepensesRepository($this->pdo, $entrepriseId))->doublonPossible($lu['fournisseur'], $lu['date'], $lu['montant']);
        if ($depense !== null) {
            return (string) $depense['id'];
        }
        $s = $this->pdo->prepare(
            "SELECT id FROM factures WHERE entreprise_id = ? AND id <> ? AND statut IN ('a_verifier','validee')
               AND LOWER(fournisseur) = LOWER(?) AND date_facture = ? AND montant_centimes = ? ORDER BY cree_le LIMIT 1"
        );
        $s->execute([$entrepriseId, $factureId, $lu['fournisseur'], $lu['date'], $lu['montant']]);
        $id = $s->fetchColumn();

        return is_string($id) ? $id : null;
    }
}
