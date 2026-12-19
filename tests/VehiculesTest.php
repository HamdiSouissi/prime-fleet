<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

$port = 8112;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$fixtureDir = testCreateTempFixtureDir();
$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $mgr = testSignup($baseUrl, 'Flotte Validation', 'Hamdi', 'Test', 'veh.mgr@pftest.local', 'PasswordVeh2026');
    check('Inscription gestionnaire OK', $mgr['response']['status'] === 201);

    // 1. Plaque normalisée (ab 123 cd -> AB-123-CD).
    $c1 = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Renault',
        'modele' => 'Master',
        'version' => 'L2H2',
        'numero_serie' => 'VF1MAFVL6M1234567',
        'plaque' => 'ab 123 cd',
        'pays_plaque' => 'fr',
        'categorie' => 'utilitaire',
        'energie' => 'diesel',
        'annee' => 2021,
        'puissance_ch' => 135,
        'kilometrage' => 50000,
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $v1Id = (string) ($c1['json']['data']['vehicule']['id'] ?? '');
    check(
        'Création véhicule normalise plaque et pays (AB-123-CD / FR)',
        $c1['status'] === 201
            && ($c1['json']['data']['vehicule']['plaque'] ?? '') === 'AB-123-CD'
            && ($c1['json']['data']['vehicule']['paysPlaque'] ?? '') === 'FR'
            && ($c1['json']['data']['vehicule']['numeroSerie'] ?? '') === 'VF1MAFVL6M1234567',
        'reçu ' . json_encode($c1['json'])
    );

    // 2. Doublon de plaque actif -> 409 PLAQUE_TAKEN.
    $dup = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Ford',
        'modele' => 'Transit',
        'plaque' => 'AB-123-CD',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Doublon plaque → 409 PLAQUE_TAKEN', $dup['status'] === 409 && testErrorCode($dup) === 'PLAQUE_TAKEN', "HTTP {$dup['status']} " . (testErrorCode($dup) ?? 'null'));

    // 3. Deuxième véhicule archivé -> 409 PLAQUE_ARCHIVED en création et en modification.
    $c2 = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Peugeot',
        'modele' => 'Partner',
        'plaque' => 'zz 999 zz',
        'kilometrage' => 10000,
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $v2Id = (string) ($c2['json']['data']['vehicule']['id'] ?? '');
    $arch = testApi($baseUrl, 'vehicules.archive', ['id' => $v2Id], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Archivage véhicule sans conducteur OK (200)', $arch['status'] === 200);

    $dupArchCreate = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Citroën',
        'modele' => 'Jumpy',
        'plaque' => 'ZZ-999-ZZ',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Création sur plaque archivée → 409 PLAQUE_ARCHIVED', $dupArchCreate['status'] === 409 && testErrorCode($dupArchCreate) === 'PLAQUE_ARCHIVED', "HTTP {$dupArchCreate['status']} " . (testErrorCode($dupArchCreate) ?? 'null'));

    $dupArchUpdate = testApi($baseUrl, 'vehicules.update', [
        'id' => $v1Id,
        'plaque' => 'ZZ-999-ZZ',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Modification vers plaque archivée → 409 PLAQUE_ARCHIVED', $dupArchUpdate['status'] === 409 && testErrorCode($dupArchUpdate) === 'PLAQUE_ARCHIVED', "HTTP {$dupArchUpdate['status']} " . (testErrorCode($dupArchUpdate) ?? 'null'));

    // 4. Véhicule archivé non modifiable -> 409 VEHICLE_ARCHIVED.
    $updArch = testApi($baseUrl, 'vehicules.update', [
        'id' => $v2Id,
        'marque' => 'Modifié',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Modification véhicule archivé → 409 VEHICLE_ARCHIVED', $updArch['status'] === 409 && testErrorCode($updArch) === 'VEHICLE_ARCHIVED', "HTTP {$updArch['status']} " . (testErrorCode($updArch) ?? 'null'));

    // 5. Baisse kilométrage sans confirmation -> 409 KM_DECREASE_CONFIRMATION_REQUIRED, acceptée avec confirmer_baisse_km.
    $kmDown = testApi($baseUrl, 'vehicules.update', [
        'id' => $v1Id,
        'kilometrage' => 40000,
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Baisse km sans confirmation → 409 KM_DECREASE_CONFIRMATION_REQUIRED', $kmDown['status'] === 409 && testErrorCode($kmDown) === 'KM_DECREASE_CONFIRMATION_REQUIRED', "HTTP {$kmDown['status']} " . (testErrorCode($kmDown) ?? 'null'));

    $kmDownOk = testApi($baseUrl, 'vehicules.update', [
        'id' => $v1Id,
        'kilometrage' => 40000,
        'confirmer_baisse_km' => true,
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Baisse km avec confirmation acceptée (200)', $kmDownOk['status'] === 200 && ($kmDownOk['json']['data']['vehicule']['kilometrage'] ?? -1) === 40000);

    // 6. Bornes invalides -> 400 INVALID_INPUT avec message en français.
    $invalids = [
        ['année trop ancienne (1949)', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-001-AA', 'annee' => 1949]],
        ['année future (+2)', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-002-AA', 'annee' => (int) date('Y') + 2]],
        ['puissance nulle', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-003-AA', 'puissance_ch' => 0]],
        ['kilométrage négatif', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-004-AA', 'kilometrage' => -5]],
        ['catégorie inconnue', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-005-AA', 'categorie' => 'avion']],
        ['énergie inconnue', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-006-AA', 'energie' => 'charbon']],
        ['statut inconnu', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-007-AA', 'statut' => 'detruit']],
        ['date relevé km invalide', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AA-008-AA', 'date_releve_km' => '2026-02-30']],
        ['plaque avec caractères interdits', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'AB!123$']],
        ['plaque trop longue', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'ABCDEFGHIJKLMNOP']],
    ];
    foreach ($invalids as [$label, $payload]) {
        $res = testApi($baseUrl, 'vehicules.create', $payload, ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        check(
            "Validation invalide ({$label}) → 400 INVALID_INPUT",
            $res['status'] === 400 && testErrorCode($res) === 'INVALID_INPUT' && (testErrorMessage($res) ?? '') !== '',
            "HTTP {$res['status']} " . (testErrorCode($res) ?? 'null')
        );
    }

    // 7. vehicules.mine : conducteur uniquement ; null sans affectation, complet avec affectation.
    $mineMgr = testApiGet($baseUrl, 'vehicules.mine', [], ['cookie' => $mgr['cookie']]);
    check('vehicules.mine refusé au gestionnaire (403 FORBIDDEN)', $mineMgr['status'] === 403 && testErrorCode($mineMgr) === 'FORBIDDEN');

    $drvCreate = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Sara',
        'nom' => 'Martin',
        'email' => 'sara.veh@pftest.local',
        'role' => 'conducteur',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $drvId = (string) ($drvCreate['json']['data']['utilisateur']['id'] ?? '');
    $drvTmpPw = (string) ($drvCreate['json']['data']['mot_de_passe_temporaire'] ?? '');
    $drvLogin = testLogin($baseUrl, 'sara.veh@pftest.local', $drvTmpPw, false);
    $drvPwChg = testApi($baseUrl, 'auth.password', ['current_password' => $drvTmpPw, 'new_password' => 'SaraPass2026'], ['cookie' => $drvLogin['cookie'], 'csrf' => $drvLogin['csrf']]);
    $drvCookie = $drvPwChg['cookies']['pf_session']['value'] ?? $drvLogin['cookie'];

    $mineEmpty = testApiGet($baseUrl, 'vehicules.mine', [], ['cookie' => $drvCookie]);
    check('vehicules.mine sans véhicule retourne vehicule: null', $mineEmpty['status'] === 200 && array_key_exists('vehicule', $mineEmpty['json']['data']) && $mineEmpty['json']['data']['vehicule'] === null);

    testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $v1Id, 'conducteur_id' => $drvId, 'debut' => date('Y-m-d')], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    testApi($baseUrl, 'qualifications.save', ['conducteur_id' => $drvId, 'type' => 'permis_B', 'date_expiration' => '2033-01-01'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $pdfPath = testMakePdf($fixtureDir);
    testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $v1Id, 'type' => 'carte_grise', 'nom_affiche' => 'CG'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'cg.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'conducteur', 'cible_id' => $drvId, 'type' => 'permis_recto', 'nom_affiche' => 'Permis R'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'pr.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);

    $mineFull = testApiGet($baseUrl, 'vehicules.mine', [], ['cookie' => $drvCookie]);
    check(
        'vehicules.mine avec véhicule retourne véhicule + docs véhicule + mesDocs + qualifications',
        $mineFull['status'] === 200
            && ($mineFull['json']['data']['vehicule']['id'] ?? '') === $v1Id
            && count($mineFull['json']['data']['documentsVehicule'] ?? []) === 1
            && count($mineFull['json']['data']['mesDocuments'] ?? []) === 1
            && count($mineFull['json']['data']['qualifications'] ?? []) === 1
    );
} finally {
    testServerStop($server);
    testRemoveDir($fixtureDir);
    testResetState($pdo, true);
}

testSummary('VehiculesTest');
