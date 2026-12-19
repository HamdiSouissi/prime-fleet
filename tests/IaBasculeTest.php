<?php
declare(strict_types=1);

/**
 * Lecture des factures avec plusieurs fournisseurs d'IA gratuits et bascule automatique.
 * Un faux serveur (tests/support/faux-ia-api.php) joue Groq, Cloudflare, OpenRouter, NVIDIA, Mistral, Gemini et Ollama.
 */
require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

putenv('PRIME_FLEET_CONFIG=' . testConfigPath());
require testProjectRoot() . '/src/bootstrap.php';

use PrimeFleet\Services\Ia\ClientVisionIa;
use PrimeFleet\Services\Ia\IaIndisponibleException;
use PrimeFleet\Services\LectureFactureService;

$port = 8115;
$portIa = 8122;
$baseUrl = 'http://127.0.0.1:' . $port;
$urlIa = 'http://127.0.0.1:' . $portIa;
$pdo = testPdo();
testResetState($pdo, true);

$tmp = sys_get_temp_dir() . '/pf-ia-bascule-' . getmypid();
@mkdir($tmp, 0775, true);
$fichierReponses = $tmp . '/reponses.json';
$fichierJournal = $tmp . '/journal.log';
$fichierExtra = $tmp . '/extra.json';
putenv('PF_FAUX_IA_REPONSES=' . $fichierReponses);
putenv('PF_FAUX_IA_JOURNAL=' . $fichierJournal);
$envIa = ['PF_FAUX_IA_REPONSES' => $fichierReponses, 'PF_FAUX_IA_JOURNAL' => $fichierJournal];
$faux = testServerStart($portIa, ['-t', 'tests/support', 'tests/support/faux-ia-api.php'], $envIa, testProjectRoot());

$lu = ['fournisseur' => 'Total Énergies, Pantin', 'date' => date('Y-m-d', strtotime('-2 days')), 'montant_ttc' => 68.40, 'tva' => 11.40,
    'categorie' => 'carburant', 'litres' => 37.58, 'kilometrage' => 12100, 'plaque' => 'AB-123-CD'];
$vide = ['fournisseur' => null, 'date' => null, 'montant_ttc' => null, 'tva' => null, 'categorie' => 'autre', 'litres' => null, 'kilometrage' => null, 'plaque' => null];

/** Configuration `ia` de test : tous les fournisseurs pointent vers le faux serveur. */
$configIa = static function (array $autorises, array $ordre = ['groq', 'cloudflare', 'openrouter', 'nvidia', 'mistral', 'gemini', 'ollama']) use ($urlIa): array {
    return [
        'ordre' => $ordre,
        'autorises' => $autorises,
        'url' => $urlIa . '/ollama',
        'modele' => 'qwen3-vl:8b',
        'delai_secondes' => 10,
        'delai_api_secondes' => 10,
        'fournisseurs' => [
            'groq' => ['cle' => 'gsk_test', 'url' => $urlIa . '/groq/v1'],
            'cloudflare' => ['cle' => 'cf_test', 'compte' => 'abc123def456', 'url' => $urlIa . '/cloudflare/{compte}/v1', 'modeles' => ['cf-a', 'cf-b']],
            'openrouter' => ['cle' => 'or_test', 'url' => $urlIa . '/openrouter/v1'],
            'nvidia' => ['cle' => 'nvapi-test', 'url' => $urlIa . '/nvidia/v1'],
            'mistral' => ['cle' => 'mi_test', 'url' => $urlIa . '/mistral/v1'],
            'gemini' => ['cle' => 'ge_test', 'url' => $urlIa . '/gemini/v1'],
        ],
    ];
};
$repondre = static function (array $cfg) use ($fichierReponses, $fichierJournal): void {
    file_put_contents($fichierReponses, json_encode($cfg, JSON_UNESCAPED_UNICODE));
    @unlink($fichierJournal);
};
/** @return list<array<string, mixed>> appels reçus par le faux serveur */
$appels = static function () use ($fichierJournal): array {
    if (!is_file($fichierJournal)) {
        return [];
    }

    return array_map(static fn (string $l): array => (array) json_decode($l, true), file($fichierJournal, FILE_IGNORE_NEW_LINES) ?: []);
};
$fournisseursAppeles = static fn (): array => array_map(static fn (array $a): string => (string) $a['fournisseur'], $appels());
$remiseAZero = static function () use ($pdo): void {
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $pdo->exec('DELETE FROM ia_lectures_journal');
};
$pause = static function (string $f) use ($pdo): ?array {
    $s = $pdo->prepare('SELECT motif, TIMESTAMPDIFF(SECOND, NOW(), pause_jusqu_au) AS reste FROM ia_fournisseurs_etat WHERE fournisseur = ? AND pause_jusqu_au > NOW()');
    $s->execute([$f]);
    $r = $s->fetch(PDO::FETCH_ASSOC);

    return $r === false ? null : ['motif' => (string) $r['motif'], 'reste' => (int) $r['reste']];
};
$accepter = static function (array $r): bool {
    $n = LectureFactureService::normaliser($r);

    return $n['montant'] !== null || $n['fournisseur'] !== null;
};
$image = (string) file_get_contents(testMakePng($tmp, 200, 120, 'ticket.png'));
$lire = static function (array $ia, ?string $texte = null) use ($pdo, $accepter, $image): ?array {
    return (new ClientVisionIa($pdo, $ia))->lire('Lis la facture.', $texte, $texte === null ? $image : null, $texte === null ? 'image/png' : null, $accepter, null, null);
};

try {
    // ------------------------------------------------------------------ confidentialité et configuration
    $client = new ClientVisionIa($pdo, $configIa(['groq', 'cloudflare', 'ollama']));
    $ids = array_map(static fn (array $f): string => $f['id'], $client->fournisseursUtilisables());
    check('Seuls les fournisseurs autorisés sont utilisables, dans l’ordre', $ids === ['groq', 'cloudflare', 'ollama'], implode(',', $ids));
    $sansCle = $configIa(['groq', 'cloudflare', 'ollama']);
    $sansCle['fournisseurs']['groq']['cle'] = '';
    $sansCle['fournisseurs']['cloudflare']['compte'] = '';
    $ids = array_map(static fn (array $f): string => $f['id'], (new ClientVisionIa($pdo, $sansCle))->fournisseursUtilisables());
    check('Sans clé (ou sans compte Cloudflare) un fournisseur est ignoré', $ids === ['ollama'], implode(',', $ids));
    $ids = array_map(static fn (array $f): string => $f['id'], (new ClientVisionIa($pdo, ['url' => $urlIa . '/ollama']))->fournisseursUtilisables());
    check('Configuration de la phase 4 (sans ordre ni clés) : Ollama seul, comme avant', $ids === ['ollama'], implode(',', $ids));
    $bilan = [];
    foreach ((new ClientVisionIa($pdo, $configIa(['groq', 'ollama'])))->bilan() as $b) {
        $bilan[$b['id']] = $b;
    }
    check('Bilan : Gemini, Mistral, OpenRouter, NVIDIA signalés (réutilisation des données) et non autorisés par défaut',
        $bilan['gemini']['entraine'] && $bilan['mistral']['entraine'] && $bilan['openrouter']['entraine'] && $bilan['nvidia']['entraine']
        && !$bilan['groq']['entraine'] && !$bilan['cloudflare']['entraine'] && $bilan['gemini']['probleme'] === 'non autorisé (confidentialité)');

    // ------------------------------------------------------------------ bascule sur quota épuisé
    $remiseAZero();
    $repondre(['groq' => ['statut' => 429, 'entetes' => ['Retry-After' => '120']], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare', 'ollama']));
    check('Groq à court de quota (429) → la lecture bascule sur Cloudflare', ($r['fournisseur'] ?? '') === 'cloudflare' && ($r['modele'] ?? '') === 'cf-a' && $r['exploitable'] === true, json_encode($r));
    $p = $pause('groq');
    check('Groq mis en pause selon Retry-After (≈ 2 min)', $p !== null && $p['motif'] === 'quota' && $p['reste'] > 100 && $p['reste'] <= 120, json_encode($p));
    $a = $appels();
    check('Requête au format OpenAI : clé Bearer, image en data URL, JSON imposé quand le service le permet',
        ($a[0]['auth'] ?? '') === 'Bearer gsk_test' && ($a[0]['image'] ?? '') === 'objet:data' && ($a[0]['json'] ?? '') === 'json_object'
        && ($a[1]['auth'] ?? '') === 'Bearer cf_test' && ($a[1]['json'] ?? null) === null, json_encode($a));
    check('Cloudflare : identifiant de compte placé dans l’adresse', ($a[1]['uri'] ?? '') === '/cloudflare/abc123def456/v1/chat/completions', (string) ($a[1]['uri'] ?? ''));

    $repondre(['*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare', 'ollama']));
    check('Fournisseur en pause : il n’est plus appelé tant que la pause dure', $fournisseursAppeles() === ['cloudflare'] && ($r['fournisseur'] ?? '') === 'cloudflare', implode(',', $fournisseursAppeles()));
    $j = $pdo->query("SELECT fournisseur, resultat, statut_http FROM ia_lectures_journal ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);
    check('Journal : chaque essai (fournisseur, résultat, code HTTP)', count($j) === 3 && $j[0]['fournisseur'] === 'groq' && $j[0]['resultat'] === 'quota' && (int) $j[0]['statut_http'] === 429
        && $j[1]['resultat'] === 'lue' && $j[2]['fournisseur'] === 'cloudflare', json_encode($j));

    // ------------------------------------------------------------------ autres échecs
    $remiseAZero();
    $repondre(['groq' => ['statut' => 402], 'cloudflare' => ['statut' => 401], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare', 'ollama']));
    check('402 (crédits épuisés) puis 401 (clé refusée) → repli sur Ollama local', ($r['fournisseur'] ?? '') === 'ollama' && $fournisseursAppeles() === ['groq', 'cloudflare', 'ollama'], implode(',', $fournisseursAppeles()));
    $pc = $pause('cloudflare');
    check('Clé refusée : pause longue (24 h) ; 402 traité comme un quota (1 h)', $pc !== null && $pc['motif'] === 'cle_refusee' && $pc['reste'] > 86000
        && ($pause('groq')['motif'] ?? '') === 'quota' && ($pause('groq')['reste'] ?? 0) > 3500, json_encode([$pc, $pause('groq')]));
    $a = $appels();
    check('Ollama reçoit l’image et le schéma JSON (API native)', ($a[2]['image'] ?? '') === 'ollama' && ($a[2]['json'] ?? '') === 'schema' && ($a[2]['uri'] ?? '') === '/ollama/api/chat', json_encode($a[2] ?? []));

    $remiseAZero();
    $repondre(['groq' => ['statut' => 503], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare']));
    check('Panne (503) → bascule et courte pause (5 min)', ($r['fournisseur'] ?? '') === 'cloudflare' && ($pause('groq')['motif'] ?? '') === 'erreur' && ($pause('groq')['reste'] ?? 0) <= 300, json_encode($pause('groq')));

    $remiseAZero();
    $repondre(['groq' => ['attente' => 2, 'lu' => $lu], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare']));
    check('Service lent mais dans le délai : la lecture aboutit chez lui', ($r['fournisseur'] ?? '') === 'groq' && $pause('groq') === null, json_encode($r));

    $remiseAZero();
    $repondre(['cloudflare|cf-a' => ['statut' => 404], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['cloudflare']));
    check('Modèle introuvable (404) → modèle suivant du même fournisseur, sans pause', ($r['modele'] ?? '') === 'cf-b' && $pause('cloudflare') === null, json_encode($r));

    $remiseAZero();
    $repondre(['groq' => ['contenu' => "<think>je réfléchis</think>\nVoici :\n```json\n" . json_encode($lu, JSON_UNESCAPED_UNICODE) . "\n```"], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq']));
    check('Réponse avec réflexion et bloc ```json : JSON extrait', ($r['donnees']['montant_ttc'] ?? null) === 68.4 && ($r['fournisseur'] ?? '') === 'groq', json_encode($r));

    $remiseAZero();
    $repondre(['groq' => ['contenu' => 'Je ne peux pas lire cette image.'], 'cloudflare' => ['lu' => $vide], '*' => ['lu' => $lu]]);
    $r = $lire($configIa(['groq', 'cloudflare', 'ollama']));
    check('Réponse sans JSON puis lecture vide → on essaie le suivant jusqu’à une vraie lecture', ($r['fournisseur'] ?? '') === 'ollama' && $r['exploitable'] === true
        && $fournisseursAppeles() === ['groq', 'cloudflare', 'cloudflare', 'ollama'], implode(',', $fournisseursAppeles()));

    $remiseAZero();
    $repondre(['*' => ['lu' => $vide]]);
    $r = $lire($configIa(['groq', 'cloudflare']));
    check('Tous répondent mais rien de lisible → résultat non exploitable (facture « illisible », saisie à la main)', $r !== null && $r['exploitable'] === false && $pause('groq') === null);

    $remiseAZero();
    $repondre(['*' => ['lu' => $lu]]);
    $r = $lire($configIa(['mistral']));
    $a = $appels();
    check('Mistral : image envoyée en data URL texte (format de sa documentation)', ($a[0]['image'] ?? '') === 'texte:data' && ($r['fournisseur'] ?? '') === 'mistral', json_encode($a));
    $r = $lire($configIa(['groq']), "TOTAL TTC 68,40 EUR\nTotal Énergies, Pantin");
    $a = $appels();
    check('Facture PDF texte : envoyée sans image', array_key_exists('image', $a[1] ?? []) && $a[1]['image'] === null && ($r['fournisseur'] ?? '') === 'groq', json_encode($a[1] ?? []));

    $remiseAZero();
    $repondre(['*' => ['statut' => 429]]);
    $tousEnPause = null;
    try {
        $lire($configIa(['groq', 'cloudflare']));
    } catch (IaIndisponibleException $e) {
        $tousEnPause = $e->tousEnPause;
    }
    check('Tous à court de quota → indisponible (à réessayer), après un vrai essai', $tousEnPause === false);
    @unlink($fichierJournal);
    $tousEnPause = null;
    try {
        $lire($configIa(['groq', 'cloudflare']));
    } catch (IaIndisponibleException $e) {
        $tousEnPause = $e->tousEnPause;
    }
    check('Tous en pause → aucun appel, signalé « tous en pause »', $tousEnPause === true && $appels() === []);

    $remiseAZero();
    $repondre(['ollama' => ['statut' => 503]]);
    try {
        $lire($configIa(['ollama']));
    } catch (IaIndisponibleException) {
    }
    check('Ollama local (dernier recours) n’est jamais mis en pause', $pause('ollama') === null);

    // ------------------------------------------------------------------ délais de reprise
    check('Retry-After en secondes', ClientVisionIa::delaiDeReprise(['corps' => '', 'entetes' => ['retry-after' => '300']]) === 300);
    $d = ClientVisionIa::delaiDeReprise(['corps' => '', 'entetes' => ['x-ratelimit-reset' => (string) ((time() + 7200) * 1000)]]);
    check('OpenRouter : X-RateLimit-Reset en millisecondes', $d !== null && $d > 7100 && $d <= 7200, (string) $d);
    check('Gemini : retryDelay dans le corps', ClientVisionIa::delaiDeReprise(['corps' => '{"error":{"details":[{"retryDelay":"37s"}]}}', 'entetes' => []]) === 60);
    check('Délais bornés (1 min à 24 h)', ClientVisionIa::delaiDeReprise(['corps' => '', 'entetes' => ['retry-after' => '999999']]) === 86400
        && ClientVisionIa::delaiDeReprise(['corps' => '', 'entetes' => ['retry-after' => '2']]) === 60 && ClientVisionIa::delaiDeReprise(['corps' => '', 'entetes' => []]) === null);

    // ------------------------------------------------------------------ préparation des photos
    $grande = (string) file_get_contents(testMakePng($tmp, 4000, 3000, 'grande.png'));
    [$reduite, $mime] = LectureFactureService::preparerImage($grande, 2000);
    $info = getimagesizefromstring($reduite);
    check('Grande photo réduite à 2000 px (JPEG) avant l’envoi', $mime === 'image/jpeg' && is_array($info) && $info[0] === 2000 && $info[1] === 1500, json_encode($info));
    [$petite, $mimePetite] = LectureFactureService::preparerImage($image, 2000);
    check('Petite photo envoyée telle quelle', $petite === $image && $mimePetite === 'image/png');

    // ------------------------------------------------------------------ de bout en bout (envoi → lecture en arrière-plan)
    $remiseAZero();
    file_put_contents($fichierExtra, json_encode(array_diff_key($configIa(['groq', 'cloudflare', 'ollama']), ['url' => 1, 'modele' => 1])));
    $server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath(), 'PF_TEST_IA_URL' => $urlIa . '/ollama', 'PF_TEST_IA_EXTRA' => $fichierExtra] + $envIa, testProjectRoot());
    $mgr = testSignup($baseUrl, 'Flotte IA', 'Hamdi', 'Test', 'ia.mgr@pftest.local', 'PasswordIaBascule2026');
    $auth = ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']];
    testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Master', 'plaque' => 'AB-123-CD', 'kilometrage' => 10000], $auth);
    $statut = static fn (string $id): array => (array) $pdo->query('SELECT statut, lecture_fournisseur, lecture_modele, lecture_essais FROM factures WHERE id = ' . $pdo->quote($id))->fetch(PDO::FETCH_ASSOC);
    $attendre = static function (callable $cond, int $secondes = 15): bool {
        for ($i = 0; $i < $secondes * 5; $i++) {
            if ($cond()) {
                return true;
            }
            usleep(200000);
        }

        return false;
    };

    $repondre(['groq' => ['statut' => 429], '*' => ['lu' => $lu]]);
    $up = testHttpMultipart($baseUrl, 'factures.upload', [], ['fichier' => ['path' => testMakePng($tmp, 300, 200, 'facture1.png'), 'mime' => 'image/png']], $auth);
    $f1 = (string) ($up['json']['data']['facture']['id'] ?? '');
    $ok = $attendre(static fn (): bool => ($statut($f1)['statut'] ?? '') === 'a_verifier');
    $s1 = $statut($f1);
    check('De bout en bout : Groq épuisé → Cloudflare lit la facture, « à vérifier »', $ok && $s1['lecture_fournisseur'] === 'cloudflare' && $s1['lecture_modele'] === 'cf-a', json_encode($s1));
    $g = testApiGet($baseUrl, 'factures.get', ['id' => $f1], $auth);
    check('Champs lus et véhicule proposé d’après la plaque', ($g['json']['data']['facture']['montantCentimes'] ?? 0) === 6840 && ($g['json']['data']['facture']['vehicule']['plaque'] ?? '') === 'AB-123-CD');
    $jf = (int) $pdo->query('SELECT COUNT(*) FROM ia_lectures_journal WHERE facture_id = ' . $pdo->quote($f1) . " AND fournisseur = 'cloudflare' AND resultat = 'lue'")->fetchColumn();
    check('Journal relié à la facture (identifiants seulement)', $jf === 1);

    // Tous les fournisseurs en pause : la facture attend sans perdre d'essai.
    $pdo->exec("INSERT INTO ia_fournisseurs_etat (fournisseur, pause_jusqu_au, motif) VALUES ('cloudflare', NOW() + INTERVAL 1 HOUR, 'quota'), ('ollama', NULL, NULL)
                ON DUPLICATE KEY UPDATE pause_jusqu_au = VALUES(pause_jusqu_au), motif = VALUES(motif)");
    file_put_contents($fichierExtra, json_encode(array_diff_key($configIa(['groq', 'cloudflare']), ['url' => 1, 'modele' => 1])));
    $repondre(['*' => ['lu' => $lu]]);
    $up = testHttpMultipart($baseUrl, 'factures.upload', [], ['fichier' => ['path' => testMakePng($tmp, 300, 210, 'facture2.png'), 'mime' => 'image/png']], $auth);
    $f2 = (string) ($up['json']['data']['facture']['id'] ?? '');
    usleep(3000000);
    $s2 = $statut($f2);
    check('Tous en pause : la facture reste « en lecture » sans consommer d’essai', $s2['statut'] === 'en_lecture' && (int) $s2['lecture_essais'] === 0 && $appels() === [], json_encode($s2));

    // Commande de suivi
    putenv('PF_TEST_IA_EXTRA=' . $fichierExtra);
    $sortie = (string) shell_exec(escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(testProjectRoot() . '/scripts/ia-fournisseurs.php') . ' 2>&1');
    check('Commande de suivi : ordre, pauses, avertissement confidentialité, bilan 24 h', str_contains($sortie, 'cloudflare') && str_contains($sortie, 'EN PAUSE')
        && str_contains($sortie, '[!]') && str_contains($sortie, 'Lectures des dernières 24 h'), $sortie);
} finally {
    if (isset($server)) {
        testServerStop($server);
    }
    testServerStop($faux);
    testRemoveDir($tmp);
}

testSummary('IaBasculeTest');
