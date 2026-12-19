<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8106;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $acc = testSignup($baseUrl, 'Entreprise Sessions', 'Luc', 'Sess', 'luc@sess.test', 'LucFleet2026');
    check('Inscription Luc OK (201)', $acc['response']['status'] === 201);

    // 1. Attributs du cookie pf_session (64 hex, HttpOnly, SameSite=Lax, Path=/) et hash SHA-256 seul en base.
    $rawCookieHeader = $acc['response']['cookies']['pf_session']['raw'] ?? '';
    $rawToken = (string) ($acc['cookie'] ?? '');
    check('Cookie pf_session : 64 caractères hexadécimaux', strlen($rawToken) === 64 && ctype_xdigit($rawToken));
    check('Cookie pf_session : attribut HttpOnly', stripos($rawCookieHeader, 'HttpOnly') !== false, $rawCookieHeader);
    check('Cookie pf_session : attribut SameSite=Lax', stripos($rawCookieHeader, 'SameSite=Lax') !== false, $rawCookieHeader);
    check('Cookie pf_session : chemin Path=/', stripos($rawCookieHeader, 'path=/') !== false, $rawCookieHeader);

    $tokenHash = hash('sha256', $rawToken);
    $foundHash = (int) $pdo->query('SELECT COUNT(*) FROM sessions WHERE token_hash = ' . $pdo->quote($tokenHash))->fetchColumn();
    $foundRaw = (int) $pdo->query('SELECT COUNT(*) FROM sessions WHERE token_hash = ' . $pdo->quote($rawToken))->fetchColumn();
    check('En base : seul le hash SHA-256 du jeton est stocké', $foundHash === 1 && $foundRaw === 0);

    // 2. Rester connecté = true : cookie persistant (~30 jours), persistante = 1.
    $stay = testLogin($baseUrl, 'luc@sess.test', 'LucFleet2026', true);
    $stayHeader = $stay['response']['cookies']['pf_session']['raw'] ?? '';
    $stayRow = $pdo->query('SELECT persistante, TIMESTAMPDIFF(DAY, NOW(), expire_le) AS days_left FROM sessions WHERE token_hash = ' . $pdo->quote(hash('sha256', (string) $stay['cookie'])))->fetch(PDO::FETCH_ASSOC);
    check('Rester connecté coché : cookie persistant (expires/max-age)', stripos($stayHeader, 'expires=') !== false || stripos($stayHeader, 'max-age=') !== false, $stayHeader);
    check('Rester connecté coché : persistante = 1 et expire ~30 j', is_array($stayRow) && (int) $stayRow['persistante'] === 1 && (int) $stayRow['days_left'] >= 29, json_encode($stayRow));

    // 3. Rester connecté = false : cookie de session, persistante = 0, expire ~12 h, reste courte après prolongation.
    $short = testLogin($baseUrl, 'luc@sess.test', 'LucFleet2026', false);
    $shortHeader = $short['response']['cookies']['pf_session']['raw'] ?? '';
    $shortHash = hash('sha256', (string) $short['cookie']);
    $shortRow = $pdo->query('SELECT persistante, TIMESTAMPDIFF(HOUR, NOW(), expire_le) AS hours_left FROM sessions WHERE token_hash = ' . $pdo->quote($shortHash))->fetch(PDO::FETCH_ASSOC);
    check('Rester connecté décoché : cookie de session (sans expires/max-age)', stripos($shortHeader, 'expires=') === false && stripos($shortHeader, 'max-age=') === false, $shortHeader);
    check('Rester connecté décoché : persistante = 0 et expire <= 12 h', is_array($shortRow) && (int) $shortRow['persistante'] === 0 && (int) $shortRow['hours_left'] >= 10 && (int) $shortRow['hours_left'] <= 12, json_encode($shortRow));

    // Vieillir derniere_activite de 2 h pour déclencher la prolongation glissante.
    $pdo->prepare('UPDATE sessions SET derniere_activite = DATE_SUB(NOW(), INTERVAL 2 HOUR), expire_le = DATE_ADD(NOW(), INTERVAL 10 HOUR) WHERE token_hash = ?')->execute([$shortHash]);
    $meShort = testApi($baseUrl, 'auth.me', [], ['cookie' => $short['cookie']]);
    $shortRowAfter = $pdo->query('SELECT persistante, TIMESTAMPDIFF(HOUR, NOW(), expire_le) AS hours_left FROM sessions WHERE token_hash = ' . $pdo->quote($shortHash))->fetch(PDO::FETCH_ASSOC);
    $meShortSetCookie = $meShort['cookies']['pf_session']['raw'] ?? '';
    check('Après prolongation, session courte reste persistante = 0 et <= 12 h', is_array($shortRowAfter) && (int) $shortRowAfter['persistante'] === 0 && (int) $shortRowAfter['hours_left'] <= 12, json_encode($shortRowAfter));
    check('Après prolongation, aucun cookie persistant renvoyé', $meShortSetCookie === '' || (stripos($meShortSetCookie, 'expires=') === false && stripos($meShortSetCookie, 'max-age=') === false), $meShortSetCookie);

    // 4. Session expirée, jeton inconnu ou mal formé -> 401.
    $pdo->prepare('UPDATE sessions SET expire_le = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE token_hash = ?')->execute([$shortHash]);
    check('Session expirée -> 401 UNAUTHENTICATED', testApi($baseUrl, 'auth.me', [], ['cookie' => $short['cookie']])['status'] === 401);
    check('Jeton mal formé -> 401 UNAUTHENTICATED', testApi($baseUrl, 'auth.me', [], ['cookie' => 'pas-hex']) ['status'] === 401);
    check('Jeton inconnu (64 hex) -> 401 UNAUTHENTICATED', testApi($baseUrl, 'auth.me', [], ['cookie' => str_repeat('b', 64)])['status'] === 401);

    // 5. auth.logout supprime en base et efface le cookie.
    $stayHash = hash('sha256', (string) $stay['cookie']);
    $logout = testApi($baseUrl, 'auth.logout', [], ['cookie' => $stay['cookie']]);
    $existsAfterLogout = (int) $pdo->query('SELECT COUNT(*) FROM sessions WHERE token_hash = ' . $pdo->quote($stayHash))->fetchColumn();
    check('auth.logout supprime la session en base (0)', $logout['status'] === 200 && $existsAfterLogout === 0);
    $logoutCookieVal = $logout['cookies']['pf_session']['value'] ?? 'x';
    $logoutCookieRaw = $logout['cookies']['pf_session']['raw'] ?? '';
    check(
        'auth.logout efface le cookie pf_session (valeur vide/deleted + Max-Age=0)',
        ($logoutCookieVal === '' || $logoutCookieVal === 'deleted') && stripos($logoutCookieRaw, 'Max-Age=0') !== false,
        $logoutCookieRaw
    );

    // 6. scripts/purge.php supprime tentatives > 24 h et sessions expirées, garde les récentes/actives.
    $userId = (string) $acc['user']['id'];
    $entId = (string) $acc['entreprise']['id'];
    $pdo->prepare('INSERT INTO tentatives_connexion (email, ip, reussie, cree_le) VALUES (?, ?, 0, DATE_SUB(NOW(), INTERVAL 25 HOUR))')->execute(['old@sess.test', '127.0.0.1']);
    $pdo->prepare('INSERT INTO tentatives_connexion (email, ip, reussie, cree_le) VALUES (?, ?, 0, NOW())')->execute(['new@sess.test', '127.0.0.1']);
    $fakeUuid = sprintf('%s-%s-4%s-8%s-%s', bin2hex(random_bytes(4)), bin2hex(random_bytes(2)), substr(bin2hex(random_bytes(2)), 1), substr(bin2hex(random_bytes(2)), 1), bin2hex(random_bytes(6)));
    $pdo->prepare('INSERT INTO sessions (id, token_hash, utilisateur_id, entreprise_id, csrf_token, persistante, expire_le) VALUES (?, ?, ?, ?, ?, 1, DATE_SUB(NOW(), INTERVAL 1 HOUR))')->execute([$fakeUuid, str_repeat('c', 64), $userId, $entId, str_repeat('d', 64)]);
    $activeId = (string) $acc['cookie'];
    $cmd = [PHP_BINARY, testProjectRoot() . '/scripts/purge.php'];
    $desc = [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']];
    $proc = proc_open($cmd, $desc, $pipes, testProjectRoot(), [...(is_array(getenv()) ? getenv() : []), 'PRIME_FLEET_CONFIG' => testConfigPath()]);
    fclose($pipes[0]);
    $out = (string) stream_get_contents($pipes[1]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $exit = proc_close($proc);
    $oldAttemptLeft = (int) $pdo->query("SELECT COUNT(*) FROM tentatives_connexion WHERE email = 'old@sess.test'")->fetchColumn();
    $newAttemptLeft = (int) $pdo->query("SELECT COUNT(*) FROM tentatives_connexion WHERE email = 'new@sess.test'")->fetchColumn();
    $expiredSessLeft = (int) $pdo->query("SELECT COUNT(*) FROM sessions WHERE token_hash = '" . str_repeat('c', 64) . "'")->fetchColumn();
    $activeSessLeft = (int) $pdo->query('SELECT COUNT(*) FROM sessions WHERE token_hash = ' . $pdo->quote(hash('sha256', $activeId)))->fetchColumn();
    check('scripts/purge.php exit 0', $exit === 0, $out);
    check('scripts/purge.php supprime tentatives > 24 h et garde les récentes', $oldAttemptLeft === 0 && $newAttemptLeft === 1, "old={$oldAttemptLeft} new={$newAttemptLeft}");
    check('scripts/purge.php supprime sessions expirées et garde les actives', $expiredSessLeft === 0 && $activeSessLeft === 1, "exp={$expiredSessLeft} act={$activeSessLeft}");

    // 7. Configuration absente : copie temporaire hors dépôt sans config/config.php -> 503 générique.
    $tmpCopy = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pf-noconfig-' . getmypid();
    testRemoveDir($tmpCopy);
    mkdir($tmpCopy . '/public/api', 0775, true);
    mkdir($tmpCopy . '/src/Http', 0775, true);
    mkdir($tmpCopy . '/src/Support', 0775, true);
    mkdir($tmpCopy . '/storage/logs', 0775, true);
    copy(testProjectRoot() . '/src/bootstrap.php', $tmpCopy . '/src/bootstrap.php');
    copy(testProjectRoot() . '/src/Config.php', $tmpCopy . '/src/Config.php');
    copy(testProjectRoot() . '/src/Http/Response.php', $tmpCopy . '/src/Http/Response.php');
    copy(testProjectRoot() . '/src/Http/Request.php', $tmpCopy . '/src/Http/Request.php');
    copy(testProjectRoot() . '/src/Support/Logger.php', $tmpCopy . '/src/Support/Logger.php');
    copy(testProjectRoot() . '/src/Support/ErrorHandler.php', $tmpCopy . '/src/Support/ErrorHandler.php');
    copy(testProjectRoot() . '/public/index.php', $tmpCopy . '/public/index.php');
    copy(testProjectRoot() . '/public/api/index.php', $tmpCopy . '/public/api/index.php');

    $noCfgPort = 8109;
    $noCfgServer = testServerStart(
        $noCfgPort,
        ['-t', 'public'],
        ['PRIME_FLEET_CONFIG' => $tmpCopy . '/config/inexistant.php'],
        $tmpCopy
    );
    try {
        $ncPage = testHttp('http://127.0.0.1:' . $noCfgPort, '/', null, ['method' => 'GET', 'requested_with' => null, 'origin' => null]);
        $ncApi = testHttp('http://127.0.0.1:' . $noCfgPort, '/api/index.php?action=ping', [], ['origin' => 'http://127.0.0.1:' . $noCfgPort]);
        check('Sans config.php : page HTML -> 503 générique', $ncPage['status'] === 503 && !str_contains($ncPage['body'], 'config.php'), 'HTTP ' . $ncPage['status']);
        check('Sans config.php : API -> 503 SERVICE_UNAVAILABLE', $ncApi['status'] === 503 && testErrorCode($ncApi) === 'SERVICE_UNAVAILABLE', 'HTTP ' . $ncApi['status'] . ' code=' . (string) testErrorCode($ncApi));
    } finally {
        testServerStop($noCfgServer);
        testRemoveDir($tmpCopy);
    }
} finally {
    testServerStop($server);
}

testSummary('SessionsTest');
