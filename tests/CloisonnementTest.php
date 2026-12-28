<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8101;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    // Création de deux entreprises A et B par l'API réelle.
    $a = testSignup($baseUrl, 'Entreprise Alpha', 'Alice', 'Martin', 'alice@alpha.test', 'AlphaFleet2026');
    check('Inscription entreprise A réussie', $a['response']['status'] === 200 && $a['cookie'] !== null, 'HTTP ' . $a['response']['status']);

    $b = testSignup($baseUrl, 'Entreprise Beta', 'Bruno', 'Durand', 'bruno@beta.test', 'BetaFleet2026');
    check('Inscription entreprise B réussie', $b['response']['status'] === 200 && $b['cookie'] !== null, 'HTTP ' . $b['response']['status']);

    $aId = (string) ($a['entreprise']['id'] ?? '');
    $bId = (string) ($b['entreprise']['id'] ?? '');
    check('Les deux entreprises ont des UUID distincts', $aId !== '' && $bId !== '' && $aId !== $bId);

    // Création d'un conducteur dans A.
    $createDriverA = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Camille',
        'nom' => 'Petit',
        'email' => 'camille@alpha.test',
        'role' => 'conducteur',
        'telephone' => '0611223344',
    ], ['cookie' => $a['cookie'], 'csrf' => $a['csrf']]);
    check('Création conducteur dans A (201)', $createDriverA['status'] === 201, 'HTTP ' . $createDriverA['status']);
    $driverAId = (string) ($createDriverA['json']['data']['utilisateur']['id'] ?? '');

    // 1. B ne peut ni désactiver, ni réactiver, ni réinitialiser le conducteur de A.
    foreach (['equipe.disable', 'equipe.enable', 'equipe.reset_password'] as $action) {
        $res = testApi($baseUrl, $action, ['id' => $driverAId], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
        check(
            "B ne peut pas exécuter {$action} sur un UUID de A (404 NOT_FOUND)",
            $res['status'] === 404 && testErrorCode($res) === 'NOT_FOUND',
            'HTTP ' . $res['status'] . ' code=' . (string) testErrorCode($res)
        );
    }

    // Vérification en base : le conducteur de A n'a pas été modifié.
    $stmt = $pdo->prepare('SELECT actif, password_hash FROM utilisateurs WHERE id = ?');
    $stmt->execute([$driverAId]);
    $rowAfter = $stmt->fetch(PDO::FETCH_ASSOC);
    check('Le conducteur de A est resté actif en base', is_array($rowAfter) && (int) $rowAfter['actif'] === 1);

    // 2. equipe.list de A ne contient aucun compte de B (et inversement).
    $listA = testApi($baseUrl, 'equipe.list', [], ['cookie' => $a['cookie']]);
    $emailsA = array_column($listA['json']['data']['utilisateurs'] ?? [], 'email');
    check(
        'equipe.list de A contient uniquement les comptes de A',
        $listA['status'] === 200
            && in_array('alice@alpha.test', $emailsA, true)
            && in_array('camille@alpha.test', $emailsA, true)
            && !in_array('bruno@beta.test', $emailsA, true),
        implode(',', $emailsA)
    );

    $listB = testApi($baseUrl, 'equipe.list', [], ['cookie' => $b['cookie']]);
    $emailsB = array_column($listB['json']['data']['utilisateurs'] ?? [], 'email');
    check(
        'equipe.list de B ne contient aucun compte de A',
        $listB['status'] === 200
            && in_array('bruno@beta.test', $emailsB, true)
            && !in_array('alice@alpha.test', $emailsB, true)
            && !in_array('camille@alpha.test', $emailsB, true),
        implode(',', $emailsB)
    );

    // 3. entreprise.get / entreprise.update de B ne touchent que B, même si entreprise_id/id de A est glissé.
    $spoofGet = testApi($baseUrl, 'entreprise.get', ['entreprise_id' => $aId, 'id' => $aId], ['cookie' => $b['cookie']]);
    check(
        'entreprise.get de B ignore entreprise_id/id usurpés',
        $spoofGet['status'] === 200 && ($spoofGet['json']['data']['entreprise']['id'] ?? '') === $bId,
        'id=' . (string) ($spoofGet['json']['data']['entreprise']['id'] ?? '')
    );

    $spoofUpdate = testApi($baseUrl, 'entreprise.update', [
        'entreprise_id' => $aId,
        'id' => $aId,
        'nom' => 'Entreprise Beta Modifiée',
    ], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
    check(
        'entreprise.update de B ne modifie que B (200)',
        $spoofUpdate['status'] === 200 && ($spoofUpdate['json']['data']['entreprise']['id'] ?? '') === $bId
    );

    $nomA = (string) $pdo->query("SELECT nom FROM entreprises WHERE id = " . $pdo->quote($aId))->fetchColumn();
    $nomB = (string) $pdo->query("SELECT nom FROM entreprises WHERE id = " . $pdo->quote($bId))->fetchColumn();
    check('En base, A est inchangée et B est renommée', $nomA === 'Entreprise Alpha' && $nomB === 'Entreprise Beta Modifiée', "A={$nomA} B={$nomB}");

    // 4. Injection d'entreprise_id dans equipe.create et equipe.list ignorée.
    $spoofCreate = testApi($baseUrl, 'equipe.create', [
        'entreprise_id' => $aId,
        'prenom' => 'David',
        'nom' => 'Bernard',
        'email' => 'david@beta.test',
        'role' => 'conducteur',
    ], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
    $davidId = (string) ($spoofCreate['json']['data']['utilisateur']['id'] ?? '');
    $davidEnt = (string) $pdo->query('SELECT entreprise_id FROM utilisateurs WHERE id = ' . $pdo->quote($davidId))->fetchColumn();
    check('equipe.create ignore entreprise_id envoyé et rattache à B', $spoofCreate['status'] === 201 && $davidEnt === $bId, "ent={$davidEnt}");

    $spoofList = testApi($baseUrl, 'equipe.list', ['entreprise_id' => $aId], ['cookie' => $b['cookie']]);
    $spoofEmails = array_column($spoofList['json']['data']['utilisateurs'] ?? [], 'email');
    check('equipe.list ignore entreprise_id envoyé', $spoofList['status'] === 200 && !in_array('alice@alpha.test', $spoofEmails, true));

    // 5. E-mail unique globalement : equipe.create par B avec e-mail de A -> 409 EMAIL_TAKEN.
    $dupCreate = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Copie',
        'nom' => 'Alpha',
        'email' => 'camille@alpha.test',
        'role' => 'conducteur',
    ], ['cookie' => $b['cookie'], 'csrf' => $b['csrf']]);
    check(
        'equipe.create avec e-mail d\'une autre entreprise -> 409 EMAIL_TAKEN',
        $dupCreate['status'] === 409 && testErrorCode($dupCreate) === 'EMAIL_TAKEN',
        'HTTP ' . $dupCreate['status'] . ' code=' . (string) testErrorCode($dupCreate)
    );

    // auth.signup avec e-mail existant -> message neutre sans confirmer l'existence du compte.
    $dupSignup = testSignup($baseUrl, 'Entreprise Gamma', 'Gaspard', 'Test', 'alice@alpha.test', 'GammaFleet2026');
    check(
        'auth.signup avec e-mail existant : même réponse qu\'une inscription, sans session',
        $dupSignup['response']['status'] === $a['inscription']['status']
            && $dupSignup['response']['json'] === $a['inscription']['json']
            && $dupSignup['cookie'] === null,
        'HTTP ' . $dupSignup['response']['status'] . ' ' . json_encode($dupSignup['response']['json'])
    );
    $gamma = (int) $pdo->query("SELECT COUNT(*) FROM entreprises WHERE nom = 'Entreprise Gamma'")->fetchColumn();
    check('auth.signup avec e-mail existant ne crée aucune entreprise', $gamma === 0, "entreprises={$gamma}");
} finally {
    testServerStop($server);
}

testSummary('CloisonnementTest');
