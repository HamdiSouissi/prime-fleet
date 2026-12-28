<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8104;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $m1 = testSignup($baseUrl, 'Entreprise Equipe', 'Emma', 'Boss', 'emma@equipe.test', 'EmmaFleet2026');
    $m1Id = (string) ($m1['user']['id'] ?? '');
    $entId = (string) ($m1['entreprise']['id'] ?? '');
    check('Inscription gestionnaire Emma OK', $m1['response']['status'] === 200);

    // 1. Auto-désactivation et auto-réinitialisation refusées.
    $selfDisable = testApi($baseUrl, 'equipe.disable', ['id' => $m1Id], ['cookie' => $m1['cookie'], 'csrf' => $m1['csrf']]);
    check(
        'Auto-désactivation refusée (400 SELF_DISABLE_FORBIDDEN)',
        $selfDisable['status'] === 400 && testErrorCode($selfDisable) === 'SELF_DISABLE_FORBIDDEN',
        'HTTP ' . $selfDisable['status'] . ' code=' . (string) testErrorCode($selfDisable)
    );

    $selfReset = testApi($baseUrl, 'equipe.reset_password', ['id' => $m1Id], ['cookie' => $m1['cookie'], 'csrf' => $m1['csrf']]);
    check(
        'Auto-réinitialisation refusée (400 SELF_RESET_FORBIDDEN)',
        $selfReset['status'] === 400 && testErrorCode($selfReset) === 'SELF_RESET_FORBIDDEN',
        'HTTP ' . $selfReset['status'] . ' code=' . (string) testErrorCode($selfReset)
    );

    // 2. Deuxième gestionnaire, puis désactivation mutuelle en parallèle (il doit en rester >= 1 actif).
    $m2Create = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Hugo',
        'nom' => 'Second',
        'email' => 'hugo@equipe.test',
        'role' => 'gestionnaire',
    ], ['cookie' => $m1['cookie'], 'csrf' => $m1['csrf']]);
    $m2Id = (string) ($m2Create['json']['data']['utilisateur']['id'] ?? '');
    $m2Temp = (string) ($m2Create['json']['data']['mot_de_passe_temporaire'] ?? '');
    $m2Login = testLogin($baseUrl, 'hugo@equipe.test', $m2Temp);
    $m2Pw = testApi($baseUrl, 'auth.password', [
        'current_password' => $m2Temp,
        'new_password' => 'HugoFleet2026',
    ], ['cookie' => $m2Login['cookie'], 'csrf' => $m2Login['csrf']]);
    $m2Cookie = $m2Pw['cookies']['pf_session']['value'] ?? '';
    $m2Csrf = (string) ($m2Pw['json']['data']['csrf'] ?? '');
    check('Deuxième gestionnaire Hugo prêt', $m2Pw['status'] === 200);

    $parallelDisable = testHttpParallel($baseUrl, [
        ['action' => 'equipe.disable', 'payload' => ['id' => $m2Id], 'cookie' => $m1['cookie'], 'csrf' => $m1['csrf']],
        ['action' => 'equipe.disable', 'payload' => ['id' => $m1Id], 'cookie' => $m2Cookie, 'csrf' => $m2Csrf],
    ]);
    $activeMgrs = (int) $pdo->query(
        "SELECT COUNT(*) FROM utilisateurs WHERE entreprise_id = " . $pdo->quote($entId) . " AND role = 'gestionnaire' AND actif = 1"
    )->fetchColumn();
    check(
        'Désactivation mutuelle parallèle : au moins un gestionnaire reste actif',
        $activeMgrs >= 1,
        "actifs={$activeMgrs} statuses=" . $parallelDisable[0]['status'] . ',' . $parallelDisable[1]['status']
    );

    // S'assurer qu'Emma est active et réactiver Hugo si besoin pour tester disable/enable/reset_password.
    $emmaRow = $pdo->query('SELECT actif FROM utilisateurs WHERE id = ' . $pdo->quote($m1Id))->fetchColumn();
    if ((int) $emmaRow === 1) {
        $activeSession = $m1;
        $otherId = $m2Id;
        $otherEmail = 'hugo@equipe.test';
        $otherPassword = 'HugoFleet2026';
        $otherCookie = $m2Cookie;
        // S'assurer qu'Hugo est actif.
        testApi($baseUrl, 'equipe.enable', ['id' => $m2Id], ['cookie' => $m1['cookie'], 'csrf' => $m1['csrf']]);
        $otherLogin = testLogin($baseUrl, $otherEmail, $otherPassword);
        $otherCookie = $otherLogin['cookie'] ?? '';
    } else {
        $activeSession = ['cookie' => $m2Cookie, 'csrf' => $m2Csrf];
        $otherId = $m1Id;
        $otherEmail = 'emma@equipe.test';
        $otherPassword = 'EmmaFleet2026';
        testApi($baseUrl, 'equipe.enable', ['id' => $m1Id], ['cookie' => $m2Cookie, 'csrf' => $m2Csrf]);
        $otherLogin = testLogin($baseUrl, $otherEmail, $otherPassword);
        $otherCookie = $otherLogin['cookie'] ?? '';
    }

    // 3. equipe.disable révoque immédiatement les sessions et bloque la connexion ; enable rétablit.
    $disRes = testApi($baseUrl, 'equipe.disable', ['id' => $otherId], ['cookie' => $activeSession['cookie'], 'csrf' => $activeSession['csrf']]);
    check('equipe.disable réussit (200)', $disRes['status'] === 200);
    check('Session cible révoquée après disable (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $otherCookie])['status'] === 401);
    $loginDis = testLogin($baseUrl, $otherEmail, $otherPassword);
    check('Compte désactivé refusé à la connexion (401 LOGIN_REFUSED)', $loginDis['response']['status'] === 401 && testErrorCode($loginDis['response']) === 'LOGIN_REFUSED');

    $enRes = testApi($baseUrl, 'equipe.enable', ['id' => $otherId], ['cookie' => $activeSession['cookie'], 'csrf' => $activeSession['csrf']]);
    check('equipe.enable rétablit le compte (200)', $enRes['status'] === 200);
    $otherLogin2 = testLogin($baseUrl, $otherEmail, $otherPassword);
    check('Compte réactivé peut se reconnecter (200)', $otherLogin2['response']['status'] === 200);

    // 4. equipe.reset_password : refusé sur un autre gestionnaire, sinon révoque les sessions de la cible.
    $opts = ['cookie' => $activeSession['cookie'], 'csrf' => $activeSession['csrf']];
    $rstMgr = testApi($baseUrl, 'equipe.reset_password', ['id' => $otherId], $opts);
    check('equipe.reset_password refusé sur un gestionnaire (403)', $rstMgr['status'] === 403 && testErrorCode($rstMgr) === 'FORBIDDEN');
    check('Session du gestionnaire visé intacte (200)', testApi($baseUrl, 'auth.me', [], ['cookie' => $otherLogin2['cookie']])['status'] === 200);

    $cond = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Karim',
        'nom' => 'Cible',
        'email' => 'karim@equipe.test',
        'role' => 'conducteur',
    ], $opts);
    $condLogin = testLogin($baseUrl, 'karim@equipe.test', (string) ($cond['json']['data']['mot_de_passe_temporaire'] ?? ''));
    check('Conducteur connecté avant réinitialisation (200)', testApi($baseUrl, 'auth.me', [], ['cookie' => $condLogin['cookie']])['status'] === 200);
    $rstRes = testApi($baseUrl, 'equipe.reset_password', ['id' => (string) ($cond['json']['data']['utilisateur']['id'] ?? '')], $opts);
    check('equipe.reset_password réussit sur un conducteur (200)', $rstRes['status'] === 200);
    check('Session cible révoquée après reset_password (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $condLogin['cookie']])['status'] === 401);

    // 5. 8 equipe.create simultanés avec le même e-mail -> 1 seul 201, 7 x 409, 0 x 500.
    testClearRateLimits();
    $raceReqs = [];
    for ($i = 0; $i < 8; $i++) {
        $raceReqs[] = [
            'action' => 'equipe.create',
            'payload' => [
                'prenom' => 'Course',
                'nom' => 'Test',
                'email' => 'race@equipe.test',
                'role' => 'conducteur',
            ],
            'cookie' => $activeSession['cookie'],
            'csrf' => $activeSession['csrf'],
        ];
    }
    $raceRes = testHttpParallel($baseUrl, $raceReqs);
    $statuses = array_column($raceRes, 'status');
    $count201 = count(array_filter($statuses, static fn (int $s): bool => $s === 201));
    $count409 = count(array_filter($statuses, static fn (int $s): bool => $s === 409));
    $count500 = count(array_filter($statuses, static fn (int $s): bool => $s >= 500));
    check(
        '8 equipe.create simultanés : 1 x 201, 7 x 409, 0 x 500',
        $count201 === 1 && $count409 === 7 && $count500 === 0,
        'statuses=' . implode(',', $statuses)
    );

    // 6. Vérification du journal d'audit (actions présentes, aucun mot de passe ni jeton).
    $auditActions = $pdo->query(
        'SELECT action FROM journal_audit WHERE entreprise_id = ' . $pdo->quote($entId)
    )->fetchAll(PDO::FETCH_COLUMN);
    foreach (['inscription', 'compte_creation', 'compte_desactivation', 'compte_reactivation', 'compte_reinitialisation_mdp', 'changement_mot_de_passe'] as $expectedAction) {
        check("journal_audit contient {$expectedAction}", in_array($expectedAction, $auditActions, true));
    }

    $auditDump = json_encode($pdo->query('SELECT * FROM journal_audit')->fetchAll(PDO::FETCH_ASSOC));
    $secrets = ['EmmaFleet2026', 'HugoFleet2026', $m2Temp, $activeSession['csrf'], $activeSession['cookie']];
    $noLeak = true;
    foreach ($secrets as $s) {
        if ($s !== '' && str_contains((string) $auditDump, $s)) {
            $noLeak = false;
            break;
        }
    }
    check('journal_audit ne contient aucun mot de passe ni jeton', $noLeak);
} finally {
    testServerStop($server);
}

testSummary('EquipeTest');
