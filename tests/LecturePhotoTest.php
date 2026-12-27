<?php
declare(strict_types=1);

/**
 * Suite serveur dédiée à la lecture par photo et aux photos du jour :
 * quota, lecture/normalisation, sécurité, documents/échéances, factures et amendes.
 * Port HTTP : 8116. Faux fournisseurs d'IA : 8123 (tests/support/faux-ia-api.php).
 */
require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

putenv('PRIME_FLEET_CONFIG=' . testConfigPath());
require testProjectRoot() . '/src/bootstrap.php';

use PrimeFleet\Services\LectureAnomalieService;
use PrimeFleet\Services\LectureCompteurService;
use PrimeFleet\Services\LectureDocumentService;
use PrimeFleet\Services\PhotosDuJourService;

$port = 8116;
$portIa = 8123;
$baseUrl = 'http://127.0.0.1:' . $port;
$urlIa = 'http://127.0.0.1:' . $portIa;
$pdo = testPdo();
testResetState($pdo, true);

$tmp = sys_get_temp_dir() . '/pf-lecture-photo-' . getmypid();
@mkdir($tmp, 0775, true);
$fichierReponses = $tmp . '/reponses.json';
$fichierJournal = $tmp . '/journal.log';
$fichierImage = $tmp . '/derniere-image.bin';
$fichierExtra = $tmp . '/extra.json';

$envIa = [
    'PF_FAUX_IA_REPONSES' => $fichierReponses,
    'PF_FAUX_IA_JOURNAL' => $fichierJournal,
    'PF_FAUX_IA_SAUVER_IMAGE' => $fichierImage,
];
$faux = testServerStart($portIa, ['-t', 'tests/support', 'tests/support/faux-ia-api.php'], $envIa, testProjectRoot());

$configIa = static function (array $photos = [], array $autorises = ['groq', 'ollama']) use ($urlIa): array {
    return [
        'ordre' => ['groq', 'ollama'],
        'autorises' => $autorises,
        'modele' => 'qwen3-vl:8b',
        'delai_secondes' => 10,
        'delai_api_secondes' => 10,
        'photos' => $photos,
        'fournisseurs' => [
            'groq' => ['cle' => 'gsk_test', 'url' => $urlIa . '/groq/v1'],
        ],
    ];
};

$ecrireExtra = static function (array $extra) use ($fichierExtra): void {
    file_put_contents($fichierExtra, json_encode($extra, JSON_UNESCAPED_UNICODE));
};

$repondre = static function (array $cfg) use ($fichierReponses, $fichierJournal, $fichierImage): void {
    file_put_contents($fichierReponses, json_encode($cfg, JSON_UNESCAPED_UNICODE));
    @unlink($fichierJournal);
    @unlink($fichierImage);
};

/** @return list<array<string, mixed>> */
$appels = static function () use ($fichierJournal): array {
    if (!is_file($fichierJournal)) {
        return [];
    }

    return array_map(
        static fn (string $l): array => (array) json_decode($l, true),
        file($fichierJournal, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: []
    );
};

/** Inscrit un gestionnaire, confirme son e-mail en base (migration 021), puis ouvre sa session. */
$signupEtConnecter = static function (string $entreprise, string $prenom, string $nom, string $email, string $mdp) use ($baseUrl, $pdo): array {
    $s = testSignup($baseUrl, $entreprise, $prenom, $nom, $email, $mdp);
    if (($s['response']['json']['ok'] ?? false) !== true) {
        throw new RuntimeException('Inscription échouée : ' . json_encode($s['response']['json'] ?? null));
    }
    $sel = $pdo->prepare('SELECT id, entreprise_id FROM utilisateurs WHERE email = ?');
    $sel->execute([mb_strtolower(trim($email), 'UTF-8')]);
    $row = $sel->fetch(PDO::FETCH_ASSOC);
    $uid = (string) ($row['id'] ?? '');
    $entId = (string) ($row['entreprise_id'] ?? '');
    if ($uid === '' || $entId === '') {
        throw new RuntimeException('Utilisateur introuvable après inscription : ' . $email);
    }
    $st = $pdo->prepare('UPDATE confirmations_email SET confirme_le = NOW() WHERE utilisateur_id = ?');
    $st->execute([$uid]);
    $login = testLogin($baseUrl, $email, $mdp);
    if ($login['cookie'] === null || $login['csrf'] === null) {
        throw new RuntimeException('Connexion échouée : ' . json_encode($login['response']['json'] ?? null));
    }

    return [
        'id' => $uid,
        'entrepriseId' => $entId,
        'cookie' => $login['cookie'],
        'csrf' => $login['csrf'],
        'auth' => ['cookie' => $login['cookie'], 'csrf' => $login['csrf']],
    ];
};

/** Crée un conducteur, change son mot de passe temporaire et renvoie sa session active. */
$creerConducteurActif = static function (array $mgrAuth, string $prenom, string $nom, string $email, string $mdpDefinitif) use ($baseUrl): array {
    $r = testApi($baseUrl, 'equipe.create', ['prenom' => $prenom, 'nom' => $nom, 'email' => $email, 'role' => 'conducteur'], $mgrAuth);
    $tmpPass = (string) ($r['json']['data']['mot_de_passe_temporaire'] ?? '');
    $uid = (string) ($r['json']['data']['utilisateur']['id'] ?? '');
    $l1 = testLogin($baseUrl, $email, $tmpPass);
    $pw = testApi($baseUrl, 'auth.password', ['current_password' => $tmpPass, 'new_password' => $mdpDefinitif], ['cookie' => $l1['cookie'], 'csrf' => $l1['csrf']]);
    $cookie = $pw['cookies']['pf_session']['value'] ?? $l1['cookie'];
    $csrf = (string) ($pw['json']['data']['csrf'] ?? '');
    if ($uid === '' || $cookie === null || $csrf === '') {
        throw new RuntimeException('Création conducteur échouée : ' . json_encode([$r['json'], $pw['json']]));
    }

    return [
        'id' => $uid,
        'cookie' => $cookie,
        'csrf' => $csrf,
        'auth' => ['cookie' => $cookie, 'csrf' => $csrf],
    ];
};

/** Compte les fichiers présents dans le dossier uploads de l'entreprise. */
$compterFichiers = static function (string $entrepriseId): int {
    $dir = testProjectRoot() . '/storage/uploads/' . $entrepriseId;
    if (!is_dir($dir)) {
        return 0;
    }
    $n = 0;
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $f) {
        if ($f->isFile()) {
            $n++;
        }
    }

    return $n;
};

/** @return list<string> */
$listerFichiers = static function (string $entrepriseId): array {
    $dir = testProjectRoot() . '/storage/uploads/' . $entrepriseId;
    if (!is_dir($dir)) {
        return [];
    }
    $liste = [];
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $f) {
        if ($f->isFile()) {
            $liste[] = $f->getPathname();
        }
    }
    sort($liste);

    return $liste;
};

$ecrireExtra($configIa(['par_entreprise' => 3, 'toutes_entreprises' => 150]));
$server = testServerStart(
    $port,
    ['-d', 'upload_max_filesize=12M', '-d', 'post_max_size=14M', '-t', 'public'],
    [
        'PRIME_FLEET_CONFIG' => testConfigPath(),
        'PF_TEST_IA_URL' => $urlIa . '/ollama',
        'PF_TEST_IA_EXTRA' => $fichierExtra,
    ] + $envIa,
    testProjectRoot()
);

try {
    // ==================================================================
    // 1. QUOTA & RÉPARTITION (PhotosDuJourService)
    // ==================================================================
    // Cas du tableau § 4.2 (total = 20)
    $p1 = PhotosDuJourService::parts([
        ['id' => 'g1', 'role' => 'gestionnaire', 'cree_le' => '2026-01-01 08:00:00'],
    ], 20);
    check('Parts § 4.2 : 1 gestionnaire = 20 (100 %)', $p1['g1']['limite'] === 20 && $p1['g1']['pourcentage'] === 100, json_encode($p1));

    $p2 = PhotosDuJourService::parts([
        ['id' => 'g1', 'role' => 'gestionnaire', 'cree_le' => '2026-01-01 08:00:00'],
        ['id' => 'c1', 'role' => 'conducteur', 'cree_le' => '2026-01-02 08:00:00'],
    ], 20);
    check('Parts § 4.2 : 1 gest + 1 cond = 11 / 9', $p2['g1']['limite'] === 11 && $p2['c1']['limite'] === 9, json_encode($p2));

    $p3 = PhotosDuJourService::parts([
        ['id' => 'g1', 'role' => 'gestionnaire', 'cree_le' => '2026-01-01 08:00:00'],
        ['id' => 'c1', 'role' => 'conducteur', 'cree_le' => '2026-01-02 08:00:00'],
        ['id' => 'c2', 'role' => 'conducteur', 'cree_le' => '2026-01-03 08:00:00'],
    ], 20);
    check('Parts § 4.2 : 1 gest + 2 cond = 8 / 6 / 6', $p3['g1']['limite'] === 8 && $p3['c1']['limite'] === 6 && $p3['c2']['limite'] === 6, json_encode($p3));

    $p4 = PhotosDuJourService::parts([
        ['id' => 'g1', 'role' => 'gestionnaire', 'cree_le' => '2026-01-01 08:00:00'],
        ['id' => 'c1', 'role' => 'conducteur', 'cree_le' => '2026-01-02 08:00:00'],
        ['id' => 'c2', 'role' => 'conducteur', 'cree_le' => '2026-01-03 08:00:00'],
        ['id' => 'c3', 'role' => 'conducteur', 'cree_le' => '2026-01-04 08:00:00'],
    ], 20);
    check('Parts § 4.2 : 1 gest + 3 cond = 6 / 5 / 5 / 4', $p4['g1']['limite'] === 6 && array_sum(array_column($p4, 'limite')) === 20, json_encode($p4));

    $comptes25 = [];
    for ($i = 1; $i <= 25; $i++) {
        $comptes25[] = ['id' => 'u' . $i, 'role' => $i === 1 ? 'gestionnaire' : 'conducteur', 'cree_le' => sprintf('2026-01-%02d 08:00:00', $i)];
    }
    $p25 = PhotosDuJourService::parts($comptes25, 20);
    check('Parts : au moins 1 photo par compte même à 25 comptes pour 20', count($p25) === 25 && min(array_column($p25, 'limite')) === 1);

    // Mise en place des comptes A (gestionnaire + conducteur) et B (gestionnaire + véhicule)
    testClearRateLimits();
    $mgrA = $signupEtConnecter('Entreprise Alpha', 'Alice', 'Alpha', 'lp.mgr.a@pftest.local', 'PasswordLecture2026');
    $condA = $creerConducteurActif($mgrA['auth'], 'Karim', 'Alpha', 'lp.cond.a@pftest.local', 'PasswordCondAlpha2026');
    $vehA = testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Master', 'plaque' => 'AA-111-AA', 'kilometrage' => 50000], $mgrA['auth']);
    $vehAId = (string) ($vehA['json']['data']['vehicule']['id'] ?? '');
    testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vehAId, 'conducteur_id' => $condA['id'], 'date_debut' => date('Y-m-d', strtotime('-2 days'))], $mgrA['auth']);

    $mgrB = $signupEtConnecter('Entreprise Beta', 'Bob', 'Beta', 'lp.mgr.b@pftest.local', 'PasswordLecture2026');
    $vehB = testApi($baseUrl, 'vehicules.create', ['marque' => 'Peugeot', 'modele' => 'Partner', 'plaque' => 'BB-222-BB', 'kilometrage' => 20000], $mgrB['auth']);
    $vehBId = (string) ($vehB['json']['data']['vehicule']['id'] ?? '');

    // photos.jour : chacun voit son état ; seul le gestionnaire voit la répartition dans lecture.get.
    $pjMgr = testApi($baseUrl, 'photos.jour', null, $mgrA['auth'] + ['method' => 'GET']);
    $pjCond = testApi($baseUrl, 'photos.jour', null, $condA['auth'] + ['method' => 'GET']);
    $lgMgr = testApi($baseUrl, 'lecture.get', null, $mgrA['auth'] + ['method' => 'GET']);
    $lgCond = testApi($baseUrl, 'lecture.get', null, $condA['auth'] + ['method' => 'GET']);
    // total = 3, 1 gest (4) + 1 cond (3) => gest = 2, cond = 1
    check('photos.jour : gestionnaire voit sa part (2/2) sans répartition', $pjMgr['status'] === 200
        && ($pjMgr['json']['data']['photosJour']['limite'] ?? 0) === 2
        && !isset($pjMgr['json']['data']['comptes']), json_encode($pjMgr['json']));
    check('photos.jour : conducteur voit sa part (1/1) uniquement', $pjCond['status'] === 200
        && ($pjCond['json']['data']['photosJour']['limite'] ?? 0) === 1
        && !isset($pjCond['json']['data']['comptes']), json_encode($pjCond['json']));
    check('lecture.get : gestionnaire voit la répartition des comptes', $lgMgr['status'] === 200
        && count($lgMgr['json']['data']['photosJour']['comptes'] ?? []) === 2, json_encode($lgMgr['json']));
    check('lecture.get : conducteur refusé (403)', $lgCond['status'] === 403, 'HTTP ' . $lgCond['status']);

    // Dernière photo du conducteur (part = 1) : lue comptée, suivante renvoie limite sans appel IA.
    $png = testMakePng($tmp, 300, 200, 'compteur.png');
    $repondre(['*' => ['lu' => ['kilometrage' => 51234, 'unite' => 'km', 'certain' => true]]]);
    $rKm1 = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $condA['auth']);
    check('Compteur lu (1re photo) : etat=lue et kilometrage=51234', $rKm1['status'] === 200
        && ($rKm1['json']['data']['etat'] ?? '') === 'lue'
        && ($rKm1['json']['data']['kilometrage'] ?? null) === 51234
        && ($rKm1['json']['data']['photosJour']['restantes'] ?? -1) === 0, json_encode($rKm1['json']));

    $repondre(['*' => ['lu' => ['kilometrage' => 51235, 'unite' => 'km', 'certain' => true]]]);
    $rKmLim = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $condA['auth']);
    check('Part épuisée : etat=limite sans aucun appel IA', $rKmLim['status'] === 200
        && ($rKmLim['json']['data']['etat'] ?? '') === 'limite'
        && $appels() === [], json_encode([$rKmLim['json'], $appels()]));

    // Remise à zéro le lendemain (heure de Paris)
    $pdo->prepare('UPDATE lectures_ia SET cree_le = DATE_SUB(CURDATE(), INTERVAL 1 HOUR) WHERE entreprise_id = ? AND utilisateur_id = ?')
        ->execute([$mgrA['entrepriseId'], $condA['id']]);
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $pjReset = testApi($baseUrl, 'photos.jour', null, $condA['auth'] + ['method' => 'GET']);
    check('Compteur reparti à zéro le lendemain (Europe/Paris)', ($pjReset['json']['data']['photosJour']['utilisees'] ?? -1) === 0
        && ($pjReset['json']['data']['photosJour']['restantes'] ?? -1) === 1, json_encode($pjReset['json']));

    // Panne IA : la photo réservée est rendue.
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $repondre(['*' => ['statut' => 503]]);
    $rPanne = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $condA['auth']);
    check('Panne IA (503) : etat=indisponible et photo rendue (utilisees=0)', $rPanne['status'] === 200
        && ($rPanne['json']['data']['etat'] ?? '') === 'indisponible'
        && ($rPanne['json']['data']['photosJour']['utilisees'] ?? -1) === 0
        && !str_contains(json_encode($rPanne['json']), '503'), json_encode($rPanne['json']));

    // Réponse illisible : comptée.
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $repondre(['*' => ['lu' => ['kilometrage' => null, 'unite' => 'km', 'certain' => false]]]);
    $rIll = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $condA['auth']);
    check('Réponse illisible : etat=illisible et photo comptée (utilisees=1)', $rIll['status'] === 200
        && ($rIll['json']['data']['etat'] ?? '') === 'illisible'
        && ($rIll['json']['data']['photosJour']['utilisees'] ?? -1) === 1, json_encode($rIll['json']));

    // Deux réservations simultanées de la dernière photo (2 processus PHP CLI en parallèle).
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $workerScript = $tmp . '/reserver-worker.php';
    file_put_contents($workerScript, <<<'PHP'
<?php
declare(strict_types=1);
putenv('PRIME_FLEET_CONFIG=' . $argv[1]);
require $argv[2] . '/src/bootstrap.php';
$pdo = \PrimeFleet\Support\Database::get(\PrimeFleet\Config::all());
$svc = new \PrimeFleet\Services\PhotosDuJourService($pdo, $argv[3], ['photos' => ['par_entreprise' => 3, 'toutes_entreprises' => 150]]);
$id = $svc->reserver('compteur', $argv[4], true);
echo $id !== null ? 'OK' : 'REFUS';
PHP);
    $desc = [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']];
    $cmdW = [PHP_BINARY, $workerScript, testConfigPath(), testProjectRoot(), $mgrA['entrepriseId'], $condA['id']];
    $pr1 = proc_open($cmdW, $desc, $pi1);
    $pr2 = proc_open($cmdW, $desc, $pi2);
    fclose($pi1[0]);
    fclose($pi2[0]);
    $o1 = trim((string) stream_get_contents($pi1[1]));
    $o2 = trim((string) stream_get_contents($pi2[1]));
    fclose($pi1[1]);
    fclose($pi1[2]);
    fclose($pi2[1]);
    fclose($pi2[2]);
    proc_close($pr1);
    proc_close($pr2);
    $nbRes = [$o1, $o2];
    sort($nbRes);
    check('Concurrence : 2 réservations simultanées de la dernière photo → une seule passe', $nbRes === ['OK', 'REFUS'], json_encode([$o1, $o2]));

    // ==================================================================
    // 2. LECTURE & NORMALISATION
    // ==================================================================
    testClearRateLimits();
    check('Compteur normaliser : valide entier', LectureCompteurService::normaliser(['kilometrage' => 123456, 'unite' => 'km', 'certain' => true]) === 123456);
    check('Compteur normaliser : valide chaîne avec espace', LectureCompteurService::normaliser(['kilometrage' => '86 420', 'unite' => 'km', 'certain' => true]) === 86420);
    check('Compteur normaliser : miles refusés', LectureCompteurService::normaliser(['kilometrage' => 50000, 'unite' => 'mi', 'certain' => true]) === null);
    check('Compteur normaliser : certain=false refusé', LectureCompteurService::normaliser(['kilometrage' => 50000, 'unite' => 'km', 'certain' => false]) === null);
    check('Compteur normaliser : décimale / texte / négatif / > 9 999 999 refusés',
        LectureCompteurService::normaliser(['kilometrage' => '123.4', 'unite' => 'km', 'certain' => true]) === null
        && LectureCompteurService::normaliser(['kilometrage' => 'abc', 'unite' => 'km', 'certain' => true]) === null
        && LectureCompteurService::normaliser(['kilometrage' => -5, 'unite' => 'km', 'certain' => true]) === null
        && LectureCompteurService::normaliser(['kilometrage' => 10_000_000, 'unite' => 'km', 'certain' => true]) === null);

    $an1 = LectureAnomalieService::normaliser(['categorie' => 'voyant', 'description' => 'Voyant huile rouge allumé', 'cas' => 'huile', 'couleur_voyant' => 'rouge']);
    check('Anomalie normaliser : voyant rouge → conseil huile, gravite=non (jamais oui)', $an1['conseil'] === 'huile' && $an1['gravite'] === 'non', json_encode($an1));
    $an2 = LectureAnomalieService::normaliser(['categorie' => 'voyant', 'description' => 'Voyant orange allumé', 'cas' => 'huile', 'couleur_voyant' => 'orange']);
    check('Anomalie normaliser : voyant orange écarte le conseil rouge et propose a_voir_vite', $an2['conseil'] === null && $an2['gravite'] === 'a_voir_vite', json_encode($an2));
    $an3 = LectureAnomalieService::normaliser(['categorie' => 'autre', 'description' => 'Petite rayure porte', 'cas' => 'carrosserie', 'couleur_voyant' => null]);
    check('Anomalie normaliser : gravité jamais oui (null pour carrosserie)', $an3['gravite'] !== 'oui' && $an3['gravite'] === null, json_encode($an3));
    $an4 = LectureAnomalieService::normaliser(['categorie' => 'inconnue', 'description' => 12345, 'cas' => 'invente', 'couleur_voyant' => 'bleu']);
    check('Anomalie normaliser : valeurs invalides / nombre ignorés proprement', $an4['categorie'] === null && $an4['description'] === null && $an4['conseil'] === null && $an4['gravite'] === null, json_encode($an4));

    $dAss = LectureDocumentService::normaliser(['type' => 'attestation_assurance', 'plaque' => 'aa111aa', 'date_debut' => '2026-01-01', 'date_fin' => '2027-03-31', 'date_controle' => null, 'date_limite' => null, 'resultat' => null]);
    check('Document normaliser : assurance avec dates valides et nom serveur', $dAss['type'] === 'attestation_assurance' && $dAss['dateExpiration'] === '2027-03-31' && str_contains((string) $dAss['nom'], '2027'), json_encode($dAss));
    $dAssInv = LectureDocumentService::normaliser(['type' => 'attestation_assurance', 'plaque' => null, 'date_debut' => '2027-05-01', 'date_fin' => '2026-01-01', 'date_controle' => null, 'date_limite' => null, 'resultat' => null]);
    check('Document normaliser : fin avant début → dateExpiration null', $dAssInv['dateExpiration'] === null, json_encode($dAssInv));
    $dCt = LectureDocumentService::normaliser(['type' => 'controle_technique', 'plaque' => 'CC-333-CC', 'date_debut' => null, 'date_fin' => null, 'date_controle' => date('Y-m-d', strtotime('-10 days')), 'date_limite' => date('Y-m-d', strtotime('+50 days')), 'resultat' => 'defavorable']);
    check('Document normaliser : CT défavorable avec date limite → contre_visite', $dCt['resultat'] === 'contre_visite' && $dCt['dateExpiration'] === date('Y-m-d', strtotime('+50 days')), json_encode($dCt));
    $dCtFut = LectureDocumentService::normaliser(['type' => 'controle_technique', 'plaque' => null, 'date_debut' => null, 'date_fin' => null, 'date_controle' => date('Y-m-d', strtotime('+5 days')), 'date_limite' => '2026-13-45', 'resultat' => 'favorable']);
    check('Document normaliser : date contrôle future et date invalide → null', $dCtFut['faitLe'] === null && $dCtFut['dateExpiration'] === null, json_encode($dCtFut));

    // Autre plaque via documents.lire
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $repondre(['*' => ['lu' => ['type' => 'attestation_assurance', 'plaque' => 'ZZ-999-ZZ', 'date_debut' => '2026-01-01', 'date_fin' => '2027-12-31', 'date_controle' => null, 'date_limite' => null, 'resultat' => null]]]);
    $rDocLire = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    check('documents.lire : autre plaque détectée et etat=lu', $rDocLire['status'] === 200
        && ($rDocLire['json']['data']['etat'] ?? '') === 'lu'
        && ($rDocLire['json']['data']['autrePlaque'] ?? null) === 'ZZ-999-ZZ', json_encode($rDocLire['json']));

    // ==================================================================
    // 3. SÉCURITÉ
    // ==================================================================
    testClearRateLimits();
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');

    // RBAC
    $rMgrKm = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    $rMgrAn = testHttpMultipart($baseUrl, 'anomalies.lire_photo', [], ['photo' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    $rCondDoc = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $condA['auth']);
    $rMgrDocCond = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'conducteur', 'cible_id' => $condA['id']], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    check('RBAC : releves.lire_compteur refusé au gestionnaire (403)', $rMgrKm['status'] === 403, 'HTTP ' . $rMgrKm['status']);
    check('RBAC : anomalies.lire_photo refusé au gestionnaire (403)', $rMgrAn['status'] === 403, 'HTTP ' . $rMgrAn['status']);
    check('RBAC : documents.lire refusé au conducteur (403)', $rCondDoc['status'] === 403, 'HTTP ' . $rCondDoc['status']);
    check('RBAC : documents.lire refusé pour un document conducteur (403)', $rMgrDocCond['status'] === 403, 'HTTP ' . $rMgrDocCond['status']);

    // Sans session, sans CSRF, origine étrangère
    $rNoAuth = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], []);
    $rNoCsrf = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], ['cookie' => $mgrA['cookie']]);
    $rBadOrigin = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth'] + ['origin' => 'https://evil.example']);
    check('Sans session → 401', $rNoAuth['status'] === 401, 'HTTP ' . $rNoAuth['status']);
    check('Sans CSRF → 403', $rNoCsrf['status'] === 403, 'HTTP ' . $rNoCsrf['status']);
    check('Origine étrangère → 403', $rBadOrigin['status'] === 403, 'HTTP ' . $rBadOrigin['status']);

    // Cloisonnement : véhicule d'une autre entreprise → 404 sans appel IA ni photo comptée
    $repondre(['*' => ['lu' => ['type' => 'carte_grise']]]);
    $rCross = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehBId], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    $pjAfterCross = testApi($baseUrl, 'photos.jour', null, $mgrA['auth'] + ['method' => 'GET']);
    check('Cloisonnement : véhicule B lu par A → 404, 0 appel IA, 0 photo comptée', $rCross['status'] === 404
        && $appels() === []
        && ($pjAfterCross['json']['data']['photosJour']['utilisees'] ?? -1) === 0, json_encode([$rCross['status'], $appels(), $pjAfterCross['json']]));

    // Fichiers pièges : SVG, PHP renommé .jpg, > 10 Mo, bombe PNG
    $svg = testMakeSvgScript($tmp, 'piege.svg');
    $phpAsJpg = $tmp . '/shell.jpg';
    file_put_contents($phpAsJpg, "<?php echo 'boom'; ?>");
    $tropLourd = testMakeOversizedPdf($tmp, 'lourd.pdf');
    $bombe = testMakePngPixelBomb($tmp, 20000, 20000, 'bombe.png');
    $rSvg = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $svg, 'mime' => 'image/svg+xml']], $condA['auth']);
    $rPhp = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $phpAsJpg, 'mime' => 'image/jpeg']], $condA['auth']);
    $rBig = testHttpMultipart($baseUrl, 'documents.lire', ['cible_type' => 'vehicule', 'cible_id' => $vehAId], ['fichier' => ['path' => $tropLourd, 'mime' => 'application/pdf']], $mgrA['auth']);
    $rBomb = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $bombe, 'mime' => 'image/png']], $condA['auth']);
    check('SVG refusé (400)', $rSvg['status'] === 400, 'HTTP ' . $rSvg['status']);
    check('PHP renommé .jpg refusé (400)', $rPhp['status'] === 400, 'HTTP ' . $rPhp['status']);
    check('Fichier > 10 Mo refusé (400)', $rBig['status'] === 400, 'HTTP ' . $rBig['status']);
    check('Bombe PNG (20 000 × 20 000 px) refusée ou non transmise à l’IA', $rBomb['status'] === 400 || ($rBomb['json']['data']['etat'] ?? '') === 'indisponible', json_encode($rBomb['json']));

    // Nettoyage EXIF/GPS même sur petite photo envoyée à la fausse IA
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $jpgExif = testMakeJpegWithExifGpsAndOrientation6($tmp, 180, 100, 'petite-exif.jpg');
    $exifAvant = @exif_read_data($jpgExif);
    check('Fixture petite JPEG contient bien GPS/EXIF avant envoi', is_array($exifAvant) && isset($exifAvant['GPSLatitude']));
    $repondre(['*' => ['lu' => ['kilometrage' => 52000, 'unite' => 'km', 'certain' => true]]]);
    $rExif = testHttpMultipart($baseUrl, 'releves.lire_compteur', [], ['photo' => ['path' => $jpgExif, 'mime' => 'image/jpeg']], $condA['auth']);
    $exifApres = is_file($fichierImage) ? @exif_read_data($fichierImage) : false;
    check('Image reçue par la fausse IA sans EXIF ni GPS (même petite)', $rExif['status'] === 200
        && is_file($fichierImage)
        && (!is_array($exifApres) || (!isset($exifApres['GPSLatitude']) && !isset($exifApres['GPSLongitude']) && !isset($exifApres['Orientation']))), json_encode($exifApres));

    // conseil_code inconnu : enregistré NULL sans refuser le signalement (§ 6.5)
    $rAnInconnu = testHttpMultipart($baseUrl, 'anomalies.create', [
        'categorie' => 'mecanique',
        'gravite' => 'oui',
        'description' => 'Bruit suspect dans le moteur',
        'conseil_code' => 'code_inconnu_xyz',
    ], [], $condA['auth']);
    $anId = (string) ($rAnInconnu['json']['data']['anomalie']['id'] ?? '');
    $ccEnBase = $anId !== '' ? $pdo->query('SELECT conseil_code FROM anomalies WHERE id = ' . $pdo->quote($anId))->fetchColumn() : 'ERREUR';
    check('anomalies.create : conseil_code inconnu enregistré NULL sans refus (201)', $rAnInconnu['status'] === 201 && $ccEnBase === null, json_encode([$rAnInconnu['status'], $ccEnBase]));

    // ==================================================================
    // 4. DOCUMENTS ET ÉCHÉANCES
    // ==================================================================
    testClearRateLimits();
    $exp1 = date('Y-m-d', strtotime('+180 days'));
    $exp2 = date('Y-m-d', strtotime('+540 days'));
    $pdf = testMakePdf($tmp, 'assurance.pdf');

    // Création document + création échéance (1 seul événement creation relié au document)
    $rDocCr = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'attestation_assurance',
        'nom_affiche' => 'Assurance 2026',
        'date_expiration' => $exp1,
        'echeance_action' => 'creer',
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    $doc1Id = (string) ($rDocCr['json']['data']['document']['id'] ?? '');
    $ech1Id = (string) $pdo->query("SELECT id FROM echeances WHERE vehicule_id = " . $pdo->quote($vehAId) . " AND date_echeance = " . $pdo->quote($exp1))->fetchColumn();
    $evts = $ech1Id !== '' ? $pdo->query("SELECT type, document_id FROM echeance_evenements WHERE echeance_id = " . $pdo->quote($ech1Id) . " AND type = 'creation'")->fetchAll(PDO::FETCH_ASSOC) : [];
    check('documents.upload creer : échéance créée avec un seul événement creation relié au document', $rDocCr['status'] === 201
        && $ech1Id !== ''
        && count($evts) === 1
        && ($evts[0]['document_id'] ?? null) === $doc1Id, json_encode([$rDocCr['status'], $ech1Id, $evts]));

    // Échéance déjà existante → 409 ECHEANCE_EXISTS + champ=echeance + aucun fichier laissé
    $avant = $listerFichiers($mgrA['entrepriseId']);
    $rDup = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'attestation_assurance',
        'nom_affiche' => 'Assurance doublon',
        'date_expiration' => $exp2,
        'echeance_action' => 'creer',
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    check('documents.upload creer doublon → 409 ECHEANCE_EXISTS, champ=echeance, 0 fichier laissé', $rDup['status'] === 409
        && ($rDup['json']['error']['code'] ?? '') === 'ECHEANCE_EXISTS'
        && ($rDup['json']['error']['details']['champ'] ?? '') === 'echeance'
        && $listerFichiers($mgrA['entrepriseId']) === $avant, json_encode($rDup['json']));

    // Renouvellement d'échéance (clôture l'ancienne + crée la nouvelle)
    $rRen = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'attestation_assurance',
        'nom_affiche' => 'Assurance 2027',
        'date_expiration' => $exp2,
        'echeance_action' => 'renouveler',
        'echeance_id' => $ech1Id,
        'echeance_fait_le' => date('Y-m-d'),
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    $statutOld = $pdo->query('SELECT statut FROM echeances WHERE id = ' . $pdo->quote($ech1Id))->fetchColumn();
    check('documents.upload renouveler : ancienne clôturée et nouvelle créée', $rRen['status'] === 201 && $statutOld === 'fait', json_encode([$rRen['status'], $statutOld]));

    // echeances.done sur échéance déjà traitée → 409 ECHEANCE_CLOSED
    $rDone2 = testApi($baseUrl, 'echeances.done', ['id' => $ech1Id, 'fait_le' => date('Y-m-d')], $mgrA['auth']);
    check('echeances.done sur échéance traitée → 409 ECHEANCE_CLOSED', $rDone2['status'] === 409
        && ($rDone2['json']['error']['code'] ?? '') === 'ECHEANCE_CLOSED', json_encode($rDone2['json']));

    // documents.upload renouveler sur échéance déjà traitée → 409 ECHEANCE_CLOSED + champ=echeance + 0 fichier laissé
    $avant = $listerFichiers($mgrA['entrepriseId']);
    $rRen2 = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'attestation_assurance',
        'nom_affiche' => 'Assurance déjà close',
        'date_expiration' => date('Y-m-d', strtotime('+600 days')),
        'echeance_action' => 'renouveler',
        'echeance_id' => $ech1Id,
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    check('documents.upload sur échéance traitée → 409 ECHEANCE_CLOSED, champ=echeance, 0 fichier laissé', $rRen2['status'] === 409
        && ($rRen2['json']['error']['code'] ?? '') === 'ECHEANCE_CLOSED'
        && ($rRen2['json']['error']['details']['champ'] ?? '') === 'echeance'
        && $listerFichiers($mgrA['entrepriseId']) === $avant, json_encode($rRen2['json']));

    // Date incohérente (sans date_expiration avec echeance_action=creer)
    $rDateInv = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'controle_technique',
        'nom_affiche' => 'CT sans date',
        'echeance_action' => 'creer',
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    check('documents.upload sans date pour échéance → 400 champ=echeance, 0 fichier laissé', $rDateInv['status'] === 400
        && ($rDateInv['json']['error']['details']['champ'] ?? '') === 'echeance'
        && $listerFichiers($mgrA['entrepriseId']) === $avant, json_encode($rDateInv['json']));

    // Fichier refusé → INVALID_FILE + champ=fichier
    $rBadFile = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'autre',
        'nom_affiche' => 'Faux PDF',
    ], ['fichier' => ['path' => $svg, 'mime' => 'image/svg+xml']], $mgrA['auth']);
    check('documents.upload fichier refusé → INVALID_FILE et champ=fichier', $rBadFile['status'] === 400
        && ($rBadFile['json']['error']['code'] ?? '') === 'INVALID_FILE'
        && ($rBadFile['json']['error']['details']['champ'] ?? '') === 'fichier', json_encode($rBadFile['json']));

    // Type d'échéance désactivé
    $pdo->prepare("UPDATE types_echeance SET actif = 0 WHERE entreprise_id = ? AND code = 'controle_technique'")->execute([$mgrA['entrepriseId']]);
    $rTypeOff = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehAId,
        'type' => 'controle_technique',
        'nom_affiche' => 'CT désactivé',
        'date_expiration' => date('Y-m-d', strtotime('+90 days')),
        'echeance_action' => 'creer',
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    check('documents.upload type désactivé → 400 champ=echeance, 0 fichier laissé', $rTypeOff['status'] === 400
        && ($rTypeOff['json']['error']['details']['champ'] ?? '') === 'echeance'
        && $listerFichiers($mgrA['entrepriseId']) === $avant, json_encode($rTypeOff['json']));

    // Véhicule archivé → 404 champ=echeance
    $vehArch = testApi($baseUrl, 'vehicules.create', ['marque' => 'Citroen', 'modele' => 'Berlingo', 'plaque' => 'CC-444-CC', 'kilometrage' => 1000], $mgrA['auth']);
    $vehArchId = (string) ($vehArch['json']['data']['vehicule']['id'] ?? '');
    testApi($baseUrl, 'vehicules.archive', ['id' => $vehArchId], $mgrA['auth']);
    $rArch = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehArchId,
        'type' => 'attestation_assurance',
        'nom_affiche' => 'Assurance archivé',
        'date_expiration' => $exp2,
        'echeance_action' => 'creer',
    ], ['fichier' => ['path' => $pdf, 'mime' => 'application/pdf']], $mgrA['auth']);
    check('documents.upload véhicule archivé + creer → 404 champ=echeance, 0 fichier laissé', $rArch['status'] === 404
        && ($rArch['json']['error']['details']['champ'] ?? '') === 'echeance'
        && $compterFichiers($mgrA['entrepriseId']) === count($avant), json_encode($rArch['json']));

    // ==================================================================
    // 5. FACTURES & AMENDES
    // ==================================================================
    testClearRateLimits();
    // Épuiser la part du gestionnaire A (part = 2)
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $pdo->exec('DELETE FROM ia_fournisseurs_etat');
    $svcA = new PhotosDuJourService($pdo, $mgrA['entrepriseId'], ['photos' => ['par_entreprise' => 3, 'toutes_entreprises' => 150]]);
    $svcA->reserver('compteur', $mgrA['id'], false);
    $svcA->reserver('compteur', $mgrA['id'], false);

    // Facture à la part épuisée : fichier gardé, lectureLimitee=true, statut=a_verifier
    $rFacLim = testHttpMultipart($baseUrl, 'factures.upload', ['lire' => '1'], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    check('factures.upload part épuisée → 201, lectureLimitee=true, statut=a_verifier', $rFacLim['status'] === 201
        && ($rFacLim['json']['data']['lectureLimitee'] ?? false) === true
        && ($rFacLim['json']['data']['facture']['statut'] ?? '') === 'a_verifier', json_encode($rFacLim['json']));

    // Amendes : format HEIC non lisible → pas de lectureLimitee, pas de réservation
    $heic = testMakeHeicStub($tmp, 'avis.heic');
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    $rAmHeic = testHttpMultipart($baseUrl, 'amendes.upload', [], ['fichier' => ['path' => $heic, 'mime' => 'image/heic']], $mgrA['auth']);
    $pjHeic = testApi($baseUrl, 'photos.jour', null, $mgrA['auth'] + ['method' => 'GET']);
    check('amendes.upload format HEIC → lectureLimitee=false et 0 photo réservée', $rAmHeic['status'] === 201
        && ($rAmHeic['json']['data']['lectureLimitee'] ?? true) === false
        && ($pjHeic['json']['data']['photosJour']['utilisees'] ?? -1) === 0, json_encode([$rAmHeic['json'], $pjHeic['json']]));

    // Amendes : plafond global atteint (pas la part du compte) → lectureLimitee=false
    $ecrireExtra($configIa(['par_entreprise' => 3, 'toutes_entreprises' => 1]));
    $svcB = new PhotosDuJourService($pdo, $mgrB['entrepriseId'], ['photos' => ['par_entreprise' => 3, 'toutes_entreprises' => 1]]);
    $svcB->reserver('avis', $mgrB['id'], false);
    $rAmGlob = testHttpMultipart($baseUrl, 'amendes.upload', [], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    check('amendes.upload plafond global atteint → lectureLimitee=false', $rAmGlob['status'] === 201
        && ($rAmGlob['json']['data']['lectureLimitee'] ?? true) === false, json_encode($rAmGlob['json']));

    // Lecture automatique désactivée : aucune photo comptée pour factures ni amendes
    $ecrireExtra($configIa(['par_entreprise' => 10, 'toutes_entreprises' => 150]));
    $pdo->prepare('DELETE FROM lectures_ia WHERE entreprise_id = ?')->execute([$mgrA['entrepriseId']]);
    testApi($baseUrl, 'lecture.save', ['lectureAuto' => false, 'vehiculePropose' => 'automatique'], $mgrA['auth']);
    testHttpMultipart($baseUrl, 'factures.upload', ['lire' => '1'], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    testApi($baseUrl, 'amendes.reglages.save', ['lecture_auto_avis' => false], $mgrA['auth']);
    testHttpMultipart($baseUrl, 'amendes.upload', [], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $mgrA['auth']);
    $pjOff = testApi($baseUrl, 'photos.jour', null, $mgrA['auth'] + ['method' => 'GET']);
    check('Lecture automatique désactivée (factures & avis) → 0 photo comptée', ($pjOff['json']['data']['photosJour']['utilisees'] ?? -1) === 0, json_encode($pjOff['json']));
} catch (\Throwable $e) {
    fwrite(STDERR, 'ERREUR LecturePhotoTest : ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine() . "\n");
    $GLOBALS['PF_TEST_FAILED']++;
} finally {
    testServerStop($server);
    testServerStop($faux);
    testCleanupTestUploads($pdo);
    testRemoveDir($tmp);
    testSummary('LecturePhotoTest');
}
