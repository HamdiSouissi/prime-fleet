<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

$port = 8108;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$fixtureDir = testCreateTempFixtureDir();
$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $a = testSignup($baseUrl, 'Entreprise A', 'Alice', 'Alpha', 'alice.p2@pftest.local', 'PasswordAlpha2026');
    $b = testSignup($baseUrl, 'Entreprise B', 'Bob', 'Bravo', 'bob.p2@pftest.local', 'PasswordBravo2026');
    check('Inscription A et B OK', $a['response']['status'] === 201 && $b['response']['status'] === 201);

    // Données de A créées via l'API.
    $drvARes = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Karim',
        'nom' => 'Benali',
        'email' => 'karim.a@pftest.local',
        'telephone' => '06 10 20 30 40',
        'role' => 'conducteur',
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    $drvA = (string) ($drvARes['json']['data']['utilisateur']['id'] ?? '');
    check('Conducteur A créé', $drvARes['status'] === 201 && $drvA !== '');

    $vehARes = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Renault',
        'modele' => 'Master',
        'plaque' => 'GE-482-KL',
        'categorie' => 'utilitaire',
        'energie' => 'diesel',
        'kilometrage' => 86420,
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    $vehA = (string) ($vehARes['json']['data']['vehicule']['id'] ?? '');
    check('Véhicule A créé', $vehARes['status'] === 201 && $vehA !== '');

    // Même plaque autorisée dans B.
    $vehBRes = testApi($baseUrl, 'vehicules.create', [
        'marque' => 'Ford',
        'modele' => 'Transit',
        'plaque' => 'GE-482-KL',
        'categorie' => 'utilitaire',
        'energie' => 'diesel',
        'kilometrage' => 12000,
    ], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
    $vehB = (string) ($vehBRes['json']['data']['vehicule']['id'] ?? '');
    check('Même plaque autorisée dans entreprise B (201)', $vehBRes['status'] === 201 && $vehB !== '' && $vehB !== $vehA, 'HTTP ' . $vehBRes['status']);

    // Affectation, qualification et document de A.
    $affARes = testApi($baseUrl, 'affectations.assign', [
        'vehicule_id' => $vehA,
        'conducteur_id' => $drvA,
        'debut' => '2025-03-04',
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    $affA = (string) ($affARes['json']['data']['affectation']['id'] ?? '');
    check('Affectation A créée', $affARes['status'] === 201 && $affA !== '');

    $qualARes = testApi($baseUrl, 'qualifications.save', [
        'conducteur_id' => $drvA,
        'type' => 'permis_B',
        'date_expiration' => '2033-05-01',
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    $qualA = (string) ($qualARes['json']['data']['qualification']['id'] ?? '');
    check('Qualification A créée', $qualARes['status'] === 200 && $qualA !== '');

    $pdfPath = testMakePdf($fixtureDir, 'carte-grise.pdf');
    $docARes = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $vehA,
        'type' => 'carte_grise',
        'nom_affiche' => 'Carte grise A',
    ], [
        'fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'carte-grise.pdf'],
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    $docA = (string) ($docARes['json']['data']['document']['id'] ?? '');
    check('Document A créé', $docARes['status'] === 201 && $docA !== '');

    // Conducteur de B pour les essais croisés.
    $drvBRes = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Léo',
        'nom' => 'Durand',
        'email' => 'leo.b@pftest.local',
        'role' => 'conducteur',
    ], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
    $drvB = (string) ($drvBRes['json']['data']['utilisateur']['id'] ?? '');

    // Vérifier que vehicules.list de B ne contient jamais le véhicule de A.
    $listB = testApiGet($baseUrl, 'vehicules.list', [], ['cookie' => $b['cookie']]);
    $idsB = array_map(static fn (array $v): string => (string) $v['id'], $listB['json']['data']['vehicules'] ?? []);
    check('vehicules.list de B ne contient pas le véhicule de A', $listB['status'] === 200 && !in_array($vehA, $idsB, true) && in_array($vehB, $idsB, true));

    // Tentatives croisées de B sur les objets de A.
    $cross = [
        ['vehicules.get sur A', testApiGet($baseUrl, 'vehicules.get', ['id' => $vehA], ['cookie' => $b['cookie']]), 404, 'NOT_FOUND'],
        ['vehicules.update sur A', testApi($baseUrl, 'vehicules.update', ['id' => $vehA, 'marque' => 'Hack'], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['vehicules.archive sur A', testApi($baseUrl, 'vehicules.archive', ['id' => $vehA], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['affectations.assign véhicule A + conducteur B', testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vehA, 'conducteur_id' => $drvB, 'debut' => date('Y-m-d')], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 400, 'DOMAIN_ERROR'],
        ['affectations.assign véhicule B + conducteur A', testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vehB, 'conducteur_id' => $drvA, 'debut' => date('Y-m-d')], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 400, 'DOMAIN_ERROR'],
        ['affectations.end sur A', testApi($baseUrl, 'affectations.end', ['id' => $affA, 'fin' => date('Y-m-d')], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 400, 'DOMAIN_ERROR'],
        ['affectations.history véhicule A', testApiGet($baseUrl, 'affectations.history', ['vehicule_id' => $vehA], ['cookie' => $b['cookie']]), 404, 'NOT_FOUND'],
        ['affectations.history conducteur A', testApiGet($baseUrl, 'affectations.history', ['conducteur_id' => $drvA], ['cookie' => $b['cookie']]), 404, 'NOT_FOUND'],
        ['qualifications.list conducteur A', testApiGet($baseUrl, 'qualifications.list', ['conducteur_id' => $drvA], ['cookie' => $b['cookie']]), 404, 'NOT_FOUND'],
        ['qualifications.save conducteur A', testApi($baseUrl, 'qualifications.save', ['conducteur_id' => $drvA, 'type' => 'fco'], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['qualifications.delete sur A', testApi($baseUrl, 'qualifications.delete', ['id' => $qualA], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['documents.list véhicule A', testApiGet($baseUrl, 'documents.list', ['cible_type' => 'vehicule', 'cible_id' => $vehA], ['cookie' => $b['cookie']]), 403, 'FORBIDDEN'],
        ['documents.list conducteur A', testApiGet($baseUrl, 'documents.list', ['cible_type' => 'conducteur', 'cible_id' => $drvA], ['cookie' => $b['cookie']]), 403, 'FORBIDDEN'],
        ['documents.upload sur véhicule A', testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $vehA, 'type' => 'autre', 'nom_affiche' => 'Intrusion'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'x.pdf']], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['documents.download sur A', testApiGet($baseUrl, 'documents.download', ['id' => $docA], ['cookie' => $b['cookie']]), 404, 'NOT_FOUND'],
        ['documents.delete sur A', testApi($baseUrl, 'documents.delete', ['id' => $docA], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
        ['equipe.update conducteur A', testApi($baseUrl, 'equipe.update', ['id' => $drvA, 'prenom' => 'Pirate'], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]), 404, 'NOT_FOUND'],
    ];

    foreach ($cross as [$label, $res, $expectedStatus, $expectedCode]) {
        check(
            "Cloisonnement : {$label} → {$expectedStatus} {$expectedCode}",
            $res['status'] === $expectedStatus && testErrorCode($res) === $expectedCode,
            "reçu HTTP {$res['status']} " . (testErrorCode($res) ?? 'null')
        );
    }

    // Vérifier qu'aucune donnée de A n'a été modifiée.
    $getA = testApiGet($baseUrl, 'vehicules.get', ['id' => $vehA], ['cookie' => $a['cookie']]);
    check(
        'Données de A intactes (marque, non archivé, 1 document, affectation ouverte)',
        $getA['status'] === 200
            && ($getA['json']['data']['vehicule']['marque'] ?? '') === 'Renault'
            && ($getA['json']['data']['vehicule']['archiveLe'] ?? null) === null
            && count($getA['json']['data']['documents'] ?? []) === 1
            && ($getA['json']['data']['vehicule']['conducteur']['id'] ?? '') === $drvA
    );
    $listEqA = testApi($baseUrl, 'equipe.list', [], ['cookie' => $a['cookie']]);
    $karimA = null;
    foreach ($listEqA['json']['data']['utilisateurs'] ?? [] as $u) {
        if (($u['id'] ?? '') === $drvA) {
            $karimA = $u;
        }
    }
    check('Conducteur A non modifié (prénom Karim)', ($karimA['prenom'] ?? '') === 'Karim');
} finally {
    testServerStop($server);
    testRemoveDir($fixtureDir);
    testResetState($pdo, true);
}

testSummary('CloisonnementPhase2Test');
