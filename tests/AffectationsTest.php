<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8111;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

// Concurrence réelle : PHP_CLI_SERVER_WORKERS=8.
$server = testServerStart(
    $port,
    ['-t', 'public'],
    ['PRIME_FLEET_CONFIG' => testConfigPath(), 'PHP_CLI_SERVER_WORKERS' => '8'],
    testProjectRoot()
);

try {
    $mgr = testSignup($baseUrl, 'Aff Fleet', 'Hamdi', 'Aff', 'aff.mgr@pftest.local', 'PasswordAff2026');
    $mgrId = (string) ($mgr['user']['id'] ?? '');
    $entrepriseId = (string) ($mgr['entreprise']['id'] ?? '');
    check('Inscription gestionnaire OK', $mgr['response']['status'] === 200 && $mgrId !== '');

    $today = date('Y-m-d');
    $tomorrow = date('Y-m-d', strtotime('+1 day'));

    // Création de 8 véhicules et 8 conducteurs pour les tests de concurrence.
    $vehIds = [];
    $drvIds = [];
    for ($i = 1; $i <= 8; $i++) {
        $vr = testApi($baseUrl, 'vehicules.create', ['marque' => 'Marque', 'modele' => "V{$i}", 'plaque' => sprintf('AF-00%d-AA', $i)], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        $vehIds[] = (string) ($vr['json']['data']['vehicule']['id'] ?? '');
        $dr = testApi($baseUrl, 'equipe.create', ['prenom' => 'Conducteur ' . chr(64 + $i), 'nom' => 'Test', 'email' => "drv{$i}.aff@pftest.local", 'role' => 'conducteur'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        $drvIds[] = (string) ($dr['json']['data']['utilisateur']['id'] ?? '');
    }
    check('8 véhicules et 8 conducteurs créés', count(array_filter($vehIds)) === 8 && count(array_filter($drvIds)) === 8);

    // 1. 8 affectations simultanées du même conducteur sur 8 véhicules -> au plus 1 affectation ouverte.
    $reqsDrv = [];
    foreach ($vehIds as $vid) {
        $reqsDrv[] = [
            'action' => 'affectations.assign',
            'payload' => ['vehicule_id' => $vid, 'conducteur_id' => $drvIds[0], 'debut' => $today],
            'cookie' => $mgr['cookie'],
            'csrf' => $mgr['csrf'],
        ];
    }
    $resDrv = testHttpParallel($baseUrl, $reqsDrv);
    $okDrv = count(array_filter($resDrv, static fn (array $r): bool => $r['status'] === 201));
    $stOpenDrv = $pdo->prepare('SELECT COUNT(*) FROM affectations WHERE entreprise_id = ? AND conducteur_id = ? AND fin IS NULL');
    $stOpenDrv->execute([$entrepriseId, $drvIds[0]]);
    $openCountDrv = (int) $stOpenDrv->fetchColumn();
    check(
        'Concurrence 1 conducteur / 8 véhicules : 1 seul 201 et 1 seule affectation ouverte',
        $okDrv === 1 && $openCountDrv === 1,
        "201={$okDrv}, open={$openCountDrv}"
    );

    // Clôturer cette affectation pour le test suivant.
    testResetState($pdo, false);
    $mgr = testLogin($baseUrl, 'aff.mgr@pftest.local', 'PasswordAff2026', false);
    $pdo->prepare('DELETE FROM affectations WHERE entreprise_id = ?')->execute([$entrepriseId]);

    // 2. 8 conducteurs simultanés sur le même véhicule -> 1 seul 201 et 1 seule affectation ouverte.
    $reqsVeh = [];
    foreach ($drvIds as $did) {
        $reqsVeh[] = [
            'action' => 'affectations.assign',
            'payload' => ['vehicule_id' => $vehIds[0], 'conducteur_id' => $did, 'debut' => $today],
            'cookie' => $mgr['cookie'],
            'csrf' => $mgr['csrf'],
        ];
    }
    $resVeh = testHttpParallel($baseUrl, $reqsVeh);
    $okVeh = count(array_filter($resVeh, static fn (array $r): bool => $r['status'] === 201));
    $stOpenVeh = $pdo->prepare('SELECT COUNT(*) FROM affectations WHERE entreprise_id = ? AND vehicule_id = ? AND fin IS NULL');
    $stOpenVeh->execute([$entrepriseId, $vehIds[0]]);
    $openCountVeh = (int) $stOpenVeh->fetchColumn();
    check(
        'Concurrence 8 conducteurs / 1 véhicule : 1 seul 201 et 1 seule affectation ouverte',
        $okVeh === 1 && $openCountVeh === 1,
        "201={$okVeh}, open={$openCountVeh}"
    );
    $pdo->prepare('DELETE FROM affectations WHERE entreprise_id = ?')->execute([$entrepriseId]);

    // 3. Course affectations.assign vs vehicules.archive (5 répétitions) : jamais archivé + affectation ouverte.
    $raceOk = true;
    for ($k = 0; $k < 5; $k++) {
        $vrRace = testApi($baseUrl, 'vehicules.create', ['marque' => 'Race', 'modele' => "R{$k}", 'plaque' => sprintf('RC-00%d-ZZ', $k)], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        $vidRace = (string) ($vrRace['json']['data']['vehicule']['id'] ?? '');
        $drRace = testApi($baseUrl, 'equipe.create', ['prenom' => "R{$k}", 'nom' => 'Race', 'email' => "race{$k}@pftest.local", 'role' => 'conducteur'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        $didRace = (string) ($drRace['json']['data']['utilisateur']['id'] ?? '');

        testHttpParallel($baseUrl, [
            ['action' => 'affectations.assign', 'payload' => ['vehicule_id' => $vidRace, 'conducteur_id' => $didRace, 'debut' => $today], 'cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']],
            ['action' => 'vehicules.archive', 'payload' => ['id' => $vidRace], 'cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']],
        ]);

        $stCheck = $pdo->prepare('SELECT COUNT(*) FROM vehicules v INNER JOIN affectations a ON a.vehicule_id = v.id WHERE v.id = ? AND v.archive_le IS NOT NULL AND a.fin IS NULL');
        $stCheck->execute([$vidRace]);
        if ((int) $stCheck->fetchColumn() > 0) {
            $raceOk = false;
        }
    }
    check('Course assign vs archive (5 répétitions) : jamais archivé avec affectation ouverte', $raceOk);

    // 4. Réaffectation : clôture veille, refus chevauchement, refus futur.
    $vRe = $vehIds[2];
    $dRe1 = $drvIds[2];
    $dRe2 = $drvIds[3];
    $rInit = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vRe, 'conducteur_id' => $dRe1, 'debut' => '2025-01-10'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $affInitId = (string) ($rInit['json']['data']['affectation']['id'] ?? '');
    check('Affectation initiale 2025-01-10 créée', $rInit['status'] === 201);

    $rFuture = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vRe, 'conducteur_id' => $dRe2, 'debut' => $tomorrow], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Affectation dans le futur refusée (400 DOMAIN_ERROR)', $rFuture['status'] === 400 && testErrorCode($rFuture) === 'DOMAIN_ERROR');

    $rReassign = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vRe, 'conducteur_id' => $dRe2, 'debut' => '2025-02-01'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Réaffectation 2025-02-01 acceptée (201)', $rReassign['status'] === 201);
    $stPrev = $pdo->prepare('SELECT fin FROM affectations WHERE id = ?');
    $stPrev->execute([$affInitId]);
    check('Ancienne affectation close la veille (2025-01-31)', $stPrev->fetchColumn() === '2025-01-31');

    // Chevauchement avec l'historique clos (2025-01-20 est dans [2025-01-10, 2025-01-31]).
    $rOverlap = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vehIds[3], 'conducteur_id' => $dRe1, 'debut' => '2025-01-20'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Date chevauchant l’historique refusée (400 DOMAIN_ERROR)', $rOverlap['status'] === 400 && testErrorCode($rOverlap) === 'DOMAIN_ERROR');

    // 5. Refus gestionnaire : assign, vehicules.create avec conducteur_id, equipe.create gestionnaire avec vehicule_id, qualifications.
    $rMgrAssign = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $vehIds[4], 'conducteur_id' => $mgrId, 'debut' => $today], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('Gestionnaire refusé sur affectations.assign (400 DOMAIN_ERROR)', $rMgrAssign['status'] === 400 && testErrorCode($rMgrAssign) === 'DOMAIN_ERROR');

    $rMgrVehCreate = testApi($baseUrl, 'vehicules.create', ['marque' => 'X', 'modele' => 'Y', 'plaque' => 'MG-111-AA', 'conducteur_id' => $mgrId], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('vehicules.create avec conducteur_id gestionnaire refusé (400 DOMAIN_ERROR)', $rMgrVehCreate['status'] === 400 && testErrorCode($rMgrVehCreate) === 'DOMAIN_ERROR');

    $rMgrEqCreate = testApi($baseUrl, 'equipe.create', ['prenom' => 'M2', 'nom' => 'Test', 'email' => 'm2.aff@pftest.local', 'role' => 'gestionnaire', 'vehicule_id' => $vehIds[4]], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('equipe.create gestionnaire avec vehicule_id refusé (400 INVALID_INPUT)', $rMgrEqCreate['status'] === 400 && testErrorCode($rMgrEqCreate) === 'INVALID_INPUT');

    $rMgrQualSave = testApi($baseUrl, 'qualifications.save', ['conducteur_id' => $mgrId, 'type' => 'permis_B'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('qualifications.save sur gestionnaire refusé (404 NOT_FOUND)', $rMgrQualSave['status'] === 404 && testErrorCode($rMgrQualSave) === 'NOT_FOUND');

    $rMgrQualList = testApiGet($baseUrl, 'qualifications.list', ['conducteur_id' => $mgrId], ['cookie' => $mgr['cookie']]);
    check('qualifications.list sur gestionnaire refusé (404 NOT_FOUND)', $rMgrQualList['status'] === 404 && testErrorCode($rMgrQualList) === 'NOT_FOUND');

    // 6. vehicules.archive refusé si affecté (409 VEHICLE_ASSIGNED) + equipe.disable clôt l'affectation ouverte.
    $rArchBusy = testApi($baseUrl, 'vehicules.archive', ['id' => $vRe], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('vehicules.archive sur véhicule affecté → 409 VEHICLE_ASSIGNED', $rArchBusy['status'] === 409 && testErrorCode($rArchBusy) === 'VEHICLE_ASSIGNED');

    $rDis = testApi($baseUrl, 'equipe.disable', ['id' => $dRe2], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('equipe.disable d’un conducteur affecté OK (200)', $rDis['status'] === 200);
    $stClosed = $pdo->prepare('SELECT debut, fin FROM affectations WHERE entreprise_id = ? AND conducteur_id = ? ORDER BY cree_le DESC LIMIT 1');
    $stClosed->execute([$entrepriseId, $dRe2]);
    $closedRow = $stClosed->fetch();
    check('equipe.disable clôt l’affectation ouverte (fin non null et fin >= debut)', is_array($closedRow) && $closedRow['fin'] !== null && (string) $closedRow['fin'] >= (string) $closedRow['debut']);

    // 7. journal_audit contient affectation_creation et affectation_cloture.
    $stAudit = $pdo->prepare("SELECT action, COUNT(*) AS nb FROM journal_audit WHERE entreprise_id = ? AND action IN ('affectation_creation', 'affectation_cloture') GROUP BY action");
    $stAudit->execute([$entrepriseId]);
    $auditMap = [];
    foreach ($stAudit->fetchAll() as $row) {
        $auditMap[(string) $row['action']] = (int) $row['nb'];
    }
    check('Audit : affectation_creation et affectation_cloture enregistrés', ($auditMap['affectation_creation'] ?? 0) >= 2 && ($auditMap['affectation_cloture'] ?? 0) >= 2, json_encode($auditMap));
} finally {
    testServerStop($server);
    testResetState($pdo, true);
}

testSummary('AffectationsTest');
