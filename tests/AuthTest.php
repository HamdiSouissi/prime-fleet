<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8105;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $acc = testSignup($baseUrl, 'Entreprise Auth', 'Claire', 'Auth', 'claire@auth.test', 'ClaireFleet2026');
    check('Inscription Claire OK', $acc['response']['status'] === 200);
    check('L’inscription seule n’ouvre aucune session', !isset($acc['inscription']['cookies']['pf_session']));
    $entId = (string) ($acc['entreprise']['id'] ?? '');
    $userId = (string) ($acc['user']['id'] ?? '');

    // 1. Connexion correcte.
    $okLogin = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check('Connexion correcte (200)', $okLogin['response']['status'] === 200);

    // 2. Même message d'erreur et temps de réponse comparables (10 essais e-mail inconnu vs mauvais mdp).
    $unknownTimes = [];
    $wrongPwTimes = [];
    $unknownMsg = '';
    $wrongPwMsg = '';
    for ($i = 0; $i < 10; $i++) {
        // Nettoyer les tentatives pour ne pas déclencher SEC-10 pendant la mesure.
        $pdo->exec('DELETE FROM tentatives_connexion');
        testClearRateLimits();

        $r1 = testLogin($baseUrl, "inconnu{$i}@auth.test", 'MauvaisPass2026');
        $unknownTimes[] = $r1['response']['elapsed_ms'];
        $unknownMsg = (string) testErrorMessage($r1['response']);

        $r2 = testLogin($baseUrl, 'claire@auth.test', 'MauvaisPass2026');
        $wrongPwTimes[] = $r2['response']['elapsed_ms'];
        $wrongPwMsg = (string) testErrorMessage($r2['response']);
    }
    $avgUnknown = array_sum($unknownTimes) / count($unknownTimes);
    $avgWrongPw = array_sum($wrongPwTimes) / count($wrongPwTimes);
    $diffMs = abs($avgUnknown - $avgWrongPw);
    echo sprintf("INFO  Temps moyen login (10 essais) — inconnu: %.1f ms, mauvais mdp: %.1f ms, écart: %.1f ms\n", $avgUnknown, $avgWrongPw, $diffMs);
    check(
        'E-mail inconnu et mauvais mot de passe : même message d\'erreur',
        $unknownMsg !== '' && $unknownMsg === $wrongPwMsg,
        "inconnu='{$unknownMsg}' wrong='{$wrongPwMsg}'"
    );
    check('Écart moyen de temps de réponse raisonnable (< 120 ms)', $diffMs < 120.0, sprintf('diff=%.1f ms', $diffMs));

    // 3. SEC-10 : 5 échecs pour un couple (IP, e-mail) -> 6e (même bon mdp) = 429 RATE_LIMITED + Retry-After.
    testResetState($pdo, false);
    for ($i = 0; $i < 5; $i++) {
        $fail = testLogin($baseUrl, 'claire@auth.test', 'FauxPass2026');
        check("Échec login {$i}/5 -> 401 LOGIN_REFUSED", $fail['response']['status'] === 401 && testErrorCode($fail['response']) === 'LOGIN_REFUSED');
    }
    $blocked = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    $retry = testHeader($blocked['response'], 'Retry-After');
    check(
        '6e tentative après 5 échecs couple (IP, e-mail) -> 429 RATE_LIMITED + Retry-After (même bon mdp)',
        $blocked['response']['status'] === 429 && testErrorCode($blocked['response']) === 'RATE_LIMITED' && $retry !== null && (int) $retry > 0,
        'HTTP ' . $blocked['response']['status'] . ' code=' . (string) testErrorCode($blocked['response']) . ' Retry-After=' . (string) $retry
    );

    // Seuil 20 échecs par IP (tous e-mails confondus).
    testResetState($pdo, false);
    $stmtIns = $pdo->prepare('INSERT INTO tentatives_connexion (email, ip, reussie) VALUES (?, ?, 0)');
    for ($i = 0; $i < 20; $i++) {
        $stmtIns->execute(["ip{$i}@autre.test", '127.0.0.1']);
    }
    $blockedIp = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check(
        'Seuil SEC-10 : 20 échecs IP -> 429 RATE_LIMITED',
        $blockedIp['response']['status'] === 429 && testErrorCode($blockedIp['response']) === 'RATE_LIMITED',
        'HTTP ' . $blockedIp['response']['status']
    );

    // Seuil 50 échecs par e-mail (toutes IP confondues).
    testResetState($pdo, false);
    for ($i = 0; $i < 50; $i++) {
        $stmtIns->execute(['claire@auth.test', '10.0.0.' . ($i + 1)]);
    }
    $blockedEmail = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check(
        'Seuil SEC-10 : 50 échecs e-mail -> 429 RATE_LIMITED',
        $blockedEmail['response']['status'] === 429 && testErrorCode($blockedEmail['response']) === 'RATE_LIMITED',
        'HTTP ' . $blockedEmail['response']['status']
    );

    // 4. Limiteur de débit : 11e inscription en 1 min -> 429.
    testResetState($pdo, false);
    $signupStatuses = [];
    for ($i = 1; $i <= 11; $i++) {
        $r = testApi($baseUrl, 'auth.signup', ['website' => 'bot']);
        $signupStatuses[] = $r['status'];
    }
    check(
        'Limiteur de débit auth.signup : 10 requêtes traitées puis 11e -> 429',
        $signupStatuses[9] === 400 && $signupStatuses[10] === 429,
        'statuses=' . implode(',', $signupStatuses)
    );

    // Plafond auth.login par couple IP/e-mail (21e -> 429).
    testResetState($pdo, false);
    $loginStatuses = [];
    for ($i = 1; $i <= 21; $i++) {
        // Champ vide pour ne pas bloquer avant sur SEC-10.
        $r = testApi($baseUrl, 'auth.login', ['email' => 'rate@auth.test', 'password' => '']);
        $loginStatuses[] = $r['status'];
    }
    check(
        'Limiteur de débit auth.login par couple (IP, e-mail) : 20 passent puis 21e -> 429',
        $loginStatuses[19] === 400 && $loginStatuses[20] === 429,
        'statuses=' . implode(',', $loginStatuses)
    );

    // 5. Anti-robot & validations d'inscription (aucune entreprise orpheline).
    testResetState($pdo, false);
    $entCountBefore = (int) $pdo->query('SELECT COUNT(*) FROM entreprises')->fetchColumn();

    $botHoneypot = testSignup($baseUrl, 'Ent Bot 1', 'A', 'B', 'bot1@auth.test', 'BotFleet2026', ['website' => 'https://spam.example']);
    check('Inscription avec champ piège website rempli refusée (400)', $botHoneypot['response']['status'] === 400 && testErrorCode($botHoneypot['response']) === 'SIGNUP_REFUSED');

    $tooFast = testSignup($baseUrl, 'Ent Bot 2', 'A', 'B', 'bot2@auth.test', 'BotFleet2026', ['form_opened_at' => time()]);
    check('Inscription avec form_opened_at < 2 s refusée (400)', $tooFast['response']['status'] === 400 && testErrorCode($tooFast['response']) === 'SIGNUP_REFUSED');

    $noOpenedAt = testSignup($baseUrl, 'Ent Bot 3', 'A', 'B', 'bot3@auth.test', 'BotFleet2026', ['form_opened_at' => null]);
    check('Inscription sans form_opened_at refusée (400)', $noOpenedAt['response']['status'] === 400 && testErrorCode($noOpenedAt['response']) === 'SIGNUP_REFUSED');

    $noCgu = testSignup($baseUrl, 'Ent Bot 4', 'A', 'B', 'bot4@auth.test', 'BotFleet2026', ['cgu_acceptees' => false]);
    check('Inscription sans CGU refusée (400 CGU_REQUIRED)', $noCgu['response']['status'] === 400 && testErrorCode($noCgu['response']) === 'CGU_REQUIRED');

    $entCountAfter = (int) $pdo->query('SELECT COUNT(*) FROM entreprises')->fetchColumn();
    check('Aucune entreprise orpheline après les échecs d\'inscription', $entCountBefore === $entCountAfter, "avant={$entCountBefore} après={$entCountAfter}");

    // 6. Entreprise suspendue et compte inactif : login refusé et sessions inutilisables.
    testResetState($pdo, false);
    $sess = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check('Session active avant suspension', testApi($baseUrl, 'auth.me', [], ['cookie' => $sess['cookie']])['status'] === 200);

    $pdo->prepare("UPDATE entreprises SET statut = 'suspendue' WHERE id = ?")->execute([$entId]);
    check('Entreprise suspendue : session existante inutilisable (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $sess['cookie']])['status'] === 401);
    $loginSusp = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check('Entreprise suspendue : login refusé (401 LOGIN_REFUSED)', $loginSusp['response']['status'] === 401 && testErrorCode($loginSusp['response']) === 'LOGIN_REFUSED');

    $pdo->prepare("UPDATE entreprises SET statut = 'active' WHERE id = ?")->execute([$entId]);
    $pdo->prepare('UPDATE utilisateurs SET actif = 0 WHERE id = ?')->execute([$userId]);
    check('Compte inactif : session existante inutilisable (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $sess['cookie']])['status'] === 401);
    $loginInact = testLogin($baseUrl, 'claire@auth.test', 'ClaireFleet2026');
    check('Compte inactif : login refusé (401 LOGIN_REFUSED)', $loginInact['response']['status'] === 401 && testErrorCode($loginInact['response']) === 'LOGIN_REFUSED');
} finally {
    testServerStop($server);
}

testSummary('AuthTest');
