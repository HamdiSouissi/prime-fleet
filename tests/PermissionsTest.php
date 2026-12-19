<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8102;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $mgrA = testSignup($baseUrl, 'Entreprise Perm A', 'Paul', 'Chef', 'paul@perma.test', 'PermAlpha2026');
    $mgrB = testSignup($baseUrl, 'Entreprise Perm B', 'Sophie', 'Chef', 'sophie@permb.test', 'PermBeta2026');
    check('Setup gestionnaires A et B OK', $mgrA['response']['status'] === 201 && $mgrB['response']['status'] === 201);

    // Création et activation d'un conducteur (changement du mot de passe temporaire).
    $drvRes = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Léo',
        'nom' => 'Cond',
        'email' => 'leo@perma.test',
        'role' => 'conducteur',
    ], ['cookie' => $mgrA['cookie'], 'csrf' => $mgrA['csrf']]);
    $drvTemp = (string) ($drvRes['json']['data']['mot_de_passe_temporaire'] ?? '');
    $drvId = (string) ($drvRes['json']['data']['utilisateur']['id'] ?? '');
    $drvLogin = testLogin($baseUrl, 'leo@perma.test', $drvTemp);
    $drvPw = testApi($baseUrl, 'auth.password', [
        'current_password' => $drvTemp,
        'new_password' => 'DriverPass2026',
    ], ['cookie' => $drvLogin['cookie'], 'csrf' => $drvLogin['csrf']]);
    $drvCookie = $drvPw['cookies']['pf_session']['value'] ?? $drvLogin['cookie'];
    $drvCsrf = (string) ($drvPw['json']['data']['csrf'] ?? '');
    check('Conducteur actif et mot de passe changé', $drvPw['status'] === 200 && $drvCsrf !== '');

    // 1. Conducteur -> 403 FORBIDDEN sur toutes les actions equipe.* et entreprise.*.
    $managerOnly = [
        ['equipe.list', []],
        ['equipe.create', ['prenom' => 'X', 'nom' => 'Y', 'email' => 'x@perma.test', 'role' => 'conducteur']],
        ['equipe.disable', ['id' => $drvId]],
        ['equipe.enable', ['id' => $drvId]],
        ['equipe.reset_password', ['id' => $drvId]],
        ['entreprise.get', []],
        ['entreprise.update', ['nom' => 'Piraté']],
    ];
    foreach ($managerOnly as [$action, $body]) {
        $res = testApi($baseUrl, $action, $body, ['cookie' => $drvCookie, 'csrf' => $drvCsrf]);
        check(
            "Conducteur refusé sur {$action} (403 FORBIDDEN)",
            $res['status'] === 403 && testErrorCode($res) === 'FORBIDDEN',
            'HTTP ' . $res['status'] . ' code=' . (string) testErrorCode($res)
        );
    }

    // 2. CSRF exigé sur chaque action d'écriture (absent, faux, jeton d'une autre session).
    $writeActions = [
        ['auth.password', ['current_password' => 'PermAlpha2026', 'new_password' => 'NewPermAlpha2026']],
        ['equipe.create', ['prenom' => 'Test', 'nom' => 'Csrf', 'email' => 'csrf@perma.test', 'role' => 'conducteur']],
        ['equipe.disable', ['id' => $drvId]],
        ['equipe.enable', ['id' => $drvId]],
        ['equipe.reset_password', ['id' => $drvId]],
        ['entreprise.update', ['nom' => 'Nouveau Nom']],
    ];
    foreach ($writeActions as [$action, $body]) {
        $noCsrf = testApi($baseUrl, $action, $body, ['cookie' => $mgrA['cookie']]);
        check(
            "{$action} sans X-CSRF-Token -> 403 CSRF_INVALID",
            $noCsrf['status'] === 403 && testErrorCode($noCsrf) === 'CSRF_INVALID',
            'HTTP ' . $noCsrf['status'] . ' code=' . (string) testErrorCode($noCsrf)
        );

        $badCsrf = testApi($baseUrl, $action, $body, ['cookie' => $mgrA['cookie'], 'csrf' => str_repeat('a', 64)]);
        check(
            "{$action} avec faux X-CSRF-Token -> 403 CSRF_INVALID",
            $badCsrf['status'] === 403 && testErrorCode($badCsrf) === 'CSRF_INVALID',
            'HTTP ' . $badCsrf['status'] . ' code=' . (string) testErrorCode($badCsrf)
        );

        $otherCsrf = testApi($baseUrl, $action, $body, ['cookie' => $mgrA['cookie'], 'csrf' => $mgrB['csrf']]);
        check(
            "{$action} avec jeton CSRF d'une autre session -> 403 CSRF_INVALID",
            $otherCsrf['status'] === 403 && testErrorCode($otherCsrf) === 'CSRF_INVALID',
            'HTTP ' . $otherCsrf['status'] . ' code=' . (string) testErrorCode($otherCsrf)
        );
    }

    // 3. OriginGuard : X-Requested-With, Origin/Referer, origine non autorisée, Content-Type.
    $noXrw = testApi($baseUrl, 'ping', [], ['requested_with' => null]);
    check('Sans X-Requested-With -> 403 ORIGIN_REFUSED', $noXrw['status'] === 403 && testErrorCode($noXrw) === 'ORIGIN_REFUSED');

    $noOrigin = testApi($baseUrl, 'ping', [], ['origin' => null]);
    check('Sans Origin/Referer -> 403 ORIGIN_REFUSED', $noOrigin['status'] === 403 && testErrorCode($noOrigin) === 'ORIGIN_REFUSED');

    $evilOrigin = testApi($baseUrl, 'ping', [], ['origin' => 'https://evil.example']);
    check('Origine non autorisée -> 403 ORIGIN_REFUSED', $evilOrigin['status'] === 403 && testErrorCode($evilOrigin) === 'ORIGIN_REFUSED');

    $badCt = testApi($baseUrl, 'auth.login', null, ['content_type' => 'text/plain', 'raw_body' => 'email=a&password=b']);
    check('POST sans Content-Type JSON -> 403 ORIGIN_REFUSED', $badCt['status'] === 403 && testErrorCode($badCt) === 'ORIGIN_REFUSED');

    // 4. Garde : action absente -> 400, méthode refusée -> 405 + Allow, protégée sans cookie -> 401.
    $unknown = testApi($baseUrl, 'action.inexistante', []);
    check('Action inconnue -> 400 UNKNOWN_ACTION', $unknown['status'] === 400 && testErrorCode($unknown) === 'UNKNOWN_ACTION');

    $badMethod = testApi($baseUrl, 'auth.login', null, ['method' => 'GET']);
    $allow = testHeader($badMethod, 'Allow');
    check(
        'Méthode non autorisée -> 405 METHOD_NOT_ALLOWED + en-tête Allow',
        $badMethod['status'] === 405 && testErrorCode($badMethod) === 'METHOD_NOT_ALLOWED' && is_string($allow) && str_contains($allow, 'POST'),
        'HTTP ' . $badMethod['status'] . ' Allow=' . (string) $allow
    );

    $unauth = testApi($baseUrl, 'auth.me', []);
    check('Action protégée sans cookie -> 401 UNAUTHENTICATED', $unauth['status'] === 401 && testErrorCode($unauth) === 'UNAUTHENTICATED');

    // 5. En-têtes de sécurité sur la page HTML et sur l'API.
    $page = testHttp($baseUrl, '/', null, ['method' => 'GET', 'requested_with' => null, 'origin' => null]);
    $pageCsp = (string) testHeader($page, 'Content-Security-Policy');
    check('Page HTML : HTTP 200', $page['status'] === 200);
    check(
        'Page HTML : CSP stricte sans unsafe-inline',
        $pageCsp !== '' && str_contains($pageCsp, "script-src 'self'") && str_contains($pageCsp, "style-src 'self'") && !str_contains($pageCsp, 'unsafe-inline'),
        $pageCsp
    );
    check('Page HTML : X-Content-Type-Options: nosniff', testHeader($page, 'X-Content-Type-Options') === 'nosniff');
    check('Page HTML : X-Frame-Options: DENY', testHeader($page, 'X-Frame-Options') === 'DENY');
    check('Page HTML : Referrer-Policy présente', testHeader($page, 'Referrer-Policy') === 'same-origin');

    $apiPing = testApi($baseUrl, 'ping', []);
    $apiCsp = (string) testHeader($apiPing, 'Content-Security-Policy');
    check('API ping : HTTP 200', $apiPing['status'] === 200);
    check(
        'API : CSP stricte sans unsafe-inline',
        $apiCsp !== '' && str_contains($apiCsp, "default-src 'self'") && !str_contains($apiCsp, 'unsafe-inline'),
        $apiCsp
    );
    check('API : X-Content-Type-Options: nosniff', testHeader($apiPing, 'X-Content-Type-Options') === 'nosniff');
    check('API : X-Frame-Options: DENY', testHeader($apiPing, 'X-Frame-Options') === 'DENY');
    check('API : Referrer-Policy: same-origin', testHeader($apiPing, 'Referrer-Policy') === 'same-origin');
    check('API : Cache-Control: no-store', testHeader($apiPing, 'Cache-Control') === 'no-store');
} finally {
    testServerStop($server);
}

testSummary('PermissionsTest');
