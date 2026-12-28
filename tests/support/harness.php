<?php
declare(strict_types=1);

/**
 * Socle commun des suites PHP maison de Prime Fleet (zéro framework).
 */

$GLOBALS['PF_TEST_PASSED'] = 0;
$GLOBALS['PF_TEST_FAILED'] = 0;

function testProjectRoot(): string
{
    return dirname(__DIR__, 2);
}

function testConfigPath(): string
{
    return __DIR__ . DIRECTORY_SEPARATOR . 'config-test.php';
}

/**
 * Lance un script du projet avec la configuration de test et renvoie sa sortie.
 * Variables passées par l'environnement : la forme « VAR=valeur commande » n'existe pas sous Windows.
 *
 * @param list<string> $arguments
 * @param array<string, string> $env
 */
function testLancerScript(string $script, array $arguments = [], array $env = []): string
{
    $commande = 'php ' . implode(' ', array_map('escapeshellarg', [testProjectRoot() . '/scripts/' . $script, ...$arguments])) . ' 2>&1';
    $variables = ['PRIME_FLEET_CONFIG' => testConfigPath()] + $env;
    $avant = [];
    foreach ($variables as $nom => $valeur) {
        $avant[$nom] = getenv($nom);
        putenv($nom . '=' . $valeur);
    }
    try {
        return (string) shell_exec($commande);
    } finally {
        foreach ($avant as $nom => $valeur) {
            putenv($valeur === false ? $nom : $nom . '=' . $valeur);
        }
    }
}

/** Charge la configuration de test et refuse immédiatement toute base ne finissant pas par `_test`. */
function testLoadConfig(): array
{
    $config = require testConfigPath();
    if (!is_array($config)) {
        fwrite(STDERR, "ARRÊT : tests/support/config-test.php doit retourner un tableau.\n");
        exit(1);
    }
    testAssertTestDatabase((string) ($config['db']['name'] ?? ''));

    return $config;
}

function testAssertTestDatabase(string $dbName): void
{
    if ($dbName === '' || !str_ends_with($dbName, '_test')) {
        fwrite(STDERR, sprintf(
            "ARRÊT DE SÉCURITÉ : base de test invalide « %s » (doit finir par _test).\n",
            $dbName
        ));
        exit(1);
    }
}

/** Ouvre une connexion PDO vers la base de test (vérifie le garde-fou `_test`). */
function testPdo(): PDO
{
    $config = testLoadConfig();
    $db = $config['db'];
    testAssertTestDatabase((string) $db['name']);

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        (string) $db['host'],
        (int) $db['port'],
        (string) $db['name']
    );

    // Même fuseau horaire que l'application (src/bootstrap.php) pour comparer NOW() et expire_le.
    $tz = (string) ($config['app']['timezone'] ?? 'Europe/Paris');
    date_default_timezone_set($tz);

    return new PDO($dsn, (string) $db['user'], (string) $db['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '" . (new DateTimeImmutable())->format('P') . "'",
    ]);
}

function check(string $name, bool $condition, string $detail = ''): void
{
    if ($condition) {
        $GLOBALS['PF_TEST_PASSED']++;
        echo "OK    {$name}\n";
        return;
    }

    $GLOBALS['PF_TEST_FAILED']++;
    echo "ÉCHEC {$name}" . ($detail !== '' ? " — {$detail}" : '') . "\n";
}

function testSummary(string $suiteName): never
{
    $passed = (int) $GLOBALS['PF_TEST_PASSED'];
    $failed = (int) $GLOBALS['PF_TEST_FAILED'];
    $total = $passed + $failed;

    echo sprintf("\n[%s] %d/%d assertions réussies (%d échec(s)).\n", $suiteName, $passed, $total, $failed);
    exit($failed === 0 ? 0 : 1);
}

/** Vide les fichiers de rate-limit partagés (toutes les requêtes de test viennent de 127.0.0.1). */
function testClearRateLimits(): void
{
    $dir = testProjectRoot() . '/storage/cache/rate-limit';
    if (!is_dir($dir)) {
        return;
    }
    foreach (glob($dir . '/*.json') ?: [] as $file) {
        @unlink($file);
    }
}

/** Supprime les dossiers storage/uploads/<entreprise_id> liés aux entreprises présentes en base de test. */
function testCleanupTestUploads(PDO $pdo): void
{
    $dbName = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
    testAssertTestDatabase($dbName);

    $uploadsRoot = testProjectRoot() . '/storage/uploads';
    if (!is_dir($uploadsRoot)) {
        return;
    }

    $ids = $pdo->query('SELECT id FROM entreprises')->fetchAll(PDO::FETCH_COLUMN);
    foreach ($ids as $id) {
        if (is_string($id) && preg_match('/^[0-9a-f-]{36}$/i', $id) === 1) {
            testRemoveDir($uploadsRoot . DIRECTORY_SEPARATOR . $id);
        }
    }
}

/** Réinitialise l'état de test (`tentatives_connexion`, `sessions`, rate-limit, et optionnellement toutes les tables). */
function testResetState(PDO $pdo, bool $resetAll = false): void
{
    $dbName = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
    testAssertTestDatabase($dbName);

    $pdo->exec('DELETE FROM tentatives_connexion');
    $pdo->exec('DELETE FROM sessions');
    // Tables super admin (025_super_admin) : ignorer si absentes sur une ancienne branche.
    $viderSiPresente = static function (PDO $pdo, string $table): void {
        try {
            $pdo->exec('DELETE FROM ' . $table);
        } catch (PDOException $e) {
            if ((string) $e->getCode() !== '42S02') {
                throw $e;
            }
        }
    };
    $viderSiPresente($pdo, 'consultations_admin');
    $viderSiPresente($pdo, 'sessions_admin');
    if ($resetAll) {
        testCleanupTestUploads($pdo);
        foreach (['administrateurs_codes_secours', 'administrateurs', 'virements', 'journal_admin', 'revenus_mensuels', 'demandes_mot_de_passe', 'rappels_abonnement_envoyes'] as $t) {
            $viderSiPresente($pdo, $t);
        }
        foreach (['ia_lectures_journal', 'ia_fournisseurs_etat', 'depenses', 'factures', 'categories_depense', 'lecture_reglages', 'rappels_envoyes', 'echeance_evenements', 'echeances', 'types_echeance', 'rappels_reglages'] as $t) {
            $pdo->exec('DELETE FROM ' . $t);
        }
        $pdo->exec('DELETE FROM documents');
        $pdo->exec('DELETE FROM qualifications');
        $pdo->exec('DELETE FROM affectations');
        $pdo->exec('DELETE FROM vehicules');
        $pdo->exec('DELETE FROM journal_audit');
        $pdo->exec('DELETE FROM utilisateurs');
        $pdo->exec('DELETE FROM entreprises');
    }
    testClearRateLimits();
}

/**
 * Parse une réponse HTTP brute cURL (en-têtes + corps).
 *
 * @return array{status: int, headers: array<string, list<string>>, cookies: array<string, array{value: string, raw: string}>, body: string, json: array<string, mixed>|null, elapsed_ms: float}
 */
function testParseHttpResponse(string $raw, int $headerSize, int $status, float $elapsedMs): array
{
    $headerBlock = substr($raw, 0, $headerSize);
    $body = substr($raw, $headerSize);

    // En cas de réponses multiples (ex. 100 Continue), garder le dernier bloc d'en-têtes.
    $blocks = preg_split("/\r?\n\r?\n/", trim($headerBlock)) ?: [];
    $lastBlock = (string) end($blocks);

    $headers = [];
    $cookies = [];
    foreach (preg_split("/\r?\n/", $lastBlock) ?: [] as $line) {
        $pos = strpos($line, ':');
        if ($pos === false) {
            continue;
        }
        $key = strtolower(trim(substr($line, 0, $pos)));
        $val = trim(substr($line, $pos + 1));
        $headers[$key][] = $val;

        if ($key === 'set-cookie') {
            $parts = explode(';', $val);
            $kv = explode('=', trim($parts[0]), 2);
            if (count($kv) === 2) {
                $cookies[trim($kv[0])] = [
                    'value' => urldecode($kv[1]),
                    'raw' => $val,
                ];
            }
        }
    }

    $decoded = json_decode($body, true);

    return [
        'status' => $status,
        'headers' => $headers,
        'cookies' => $cookies,
        'body' => $body,
        'json' => is_array($decoded) ? $decoded : null,
        'elapsed_ms' => $elapsedMs,
    ];
}

function testHeader(array $response, string $name): ?string
{
    $values = $response['headers'][strtolower($name)] ?? null;
    if (!is_array($values) || $values === []) {
        return null;
    }

    return $values[0];
}

function testErrorCode(array $response): ?string
{
    return isset($response['json']['error']['code']) ? (string) $response['json']['error']['code'] : null;
}

function testErrorMessage(array $response): ?string
{
    return isset($response['json']['error']['message']) ? (string) $response['json']['error']['message'] : null;
}

/**
 * Effectue un appel HTTP réel via cURL.
 *
 * @param array<string, mixed>|null $payload
 * @param array{method?: string, cookie?: string|null, csrf?: string|null, origin?: string|null, requested_with?: string|null, content_type?: string|null, headers?: list<string>, raw_body?: string|null} $opts
 * @return array{status: int, headers: array<string, list<string>>, cookies: array<string, array{value: string, raw: string}>, body: string, json: array<string, mixed>|null, elapsed_ms: float}
 */
function testHttp(string $baseUrl, string $path, ?array $payload = null, array $opts = []): array
{
    $method = strtoupper((string) ($opts['method'] ?? 'POST'));
    $headers = [];

    $requestedWith = array_key_exists('requested_with', $opts) ? $opts['requested_with'] : 'PrimeFleet';
    if ($requestedWith !== null) {
        $headers[] = 'X-Requested-With: ' . $requestedWith;
    }

    $origin = array_key_exists('origin', $opts) ? $opts['origin'] : rtrim($baseUrl, '/');
    if ($origin !== null) {
        $headers[] = 'Origin: ' . $origin;
    }

    $contentType = array_key_exists('content_type', $opts)
        ? $opts['content_type']
        : ($method !== 'GET' ? 'application/json' : null);
    if ($contentType !== null) {
        $headers[] = 'Content-Type: ' . $contentType;
    }

    if (!empty($opts['csrf'])) {
        $headers[] = 'X-CSRF-Token: ' . $opts['csrf'];
    }
    if (!empty($opts['headers']) && is_array($opts['headers'])) {
        foreach ($opts['headers'] as $h) {
            $headers[] = $h;
        }
    }

    $ch = curl_init(rtrim($baseUrl, '/') . $path);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);

    if (!empty($opts['cookie'])) {
        $cookieName = (string) ($opts['cookie_name'] ?? 'pf_session');
        curl_setopt($ch, CURLOPT_COOKIE, $cookieName . '=' . $opts['cookie']);
    }

    if ($method !== 'GET') {
        if (array_key_exists('raw_body', $opts) && $opts['raw_body'] !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $opts['raw_body']);
        } else {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload ?? [], JSON_UNESCAPED_UNICODE));
        }
    }

    $start = hrtime(true);
    $raw = curl_exec($ch);
    $elapsedMs = (hrtime(true) - $start) / 1_000_000;

    if ($raw === false) {
        $err = curl_error($ch);
        curl_close($ch);
        throw new RuntimeException('Erreur cURL : ' . $err);
    }

    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);

    return testParseHttpResponse($raw, $headerSize, $status, $elapsedMs);
}

/**
 * Exécute plusieurs requêtes API en parallèle via curl_multi.
 *
 * @param list<array{action: string, payload?: array<string, mixed>, cookie?: string|null, csrf?: string|null}> $requests
 * @return list<array{status: int, headers: array<string, list<string>>, cookies: array<string, array{value: string, raw: string}>, body: string, json: array<string, mixed>|null, elapsed_ms: float}>
 */
function testHttpParallel(string $baseUrl, array $requests): array
{
    $mh = curl_multi_init();
    $handles = [];

    foreach ($requests as $idx => $req) {
        $headers = [
            'X-Requested-With: PrimeFleet',
            'Origin: ' . rtrim($baseUrl, '/'),
            'Content-Type: application/json',
        ];
        if (!empty($req['csrf'])) {
            $headers[] = 'X-CSRF-Token: ' . $req['csrf'];
        }

        $ch = curl_init(rtrim($baseUrl, '/') . '/api/index.php?action=' . rawurlencode($req['action']));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HEADER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($req['payload'] ?? [], JSON_UNESCAPED_UNICODE));
        curl_setopt($ch, CURLOPT_TIMEOUT, 15);
        if (!empty($req['cookie'])) {
            curl_setopt($ch, CURLOPT_COOKIE, 'pf_session=' . $req['cookie']);
        }

        curl_multi_add_handle($mh, $ch);
        $handles[$idx] = $ch;
    }

    $running = null;
    do {
        curl_multi_exec($mh, $running);
        if ($running > 0) {
            curl_multi_select($mh, 0.2);
        }
    } while ($running > 0);

    $results = [];
    foreach ($handles as $idx => $ch) {
        $raw = (string) curl_multi_getcontent($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
        $results[$idx] = testParseHttpResponse($raw, $headerSize, $status, 0.0);
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);

    return $results;
}

function testApi(string $baseUrl, string $action, ?array $payload = null, array $opts = []): array
{
    return testHttp($baseUrl, '/api/index.php?action=' . rawurlencode($action), $payload, $opts);
}

/**
 * Effectue un appel GET API avec paramètres query encodés.
 *
 * @param array<string, string|int|null> $query
 * @param array<string, mixed> $opts
 */
function testApiGet(string $baseUrl, string $action, array $query = [], array $opts = []): array
{
    $params = array_merge(['action' => $action], array_filter($query, static fn ($v) => $v !== null && $v !== ''));
    $opts['method'] = 'GET';
    return testHttp($baseUrl, '/api/index.php?' . http_build_query($params), null, $opts);
}

/**
 * Effectue un envoi multipart/form-data réel via cURL (CURLFile).
 *
 * @param array<string, string> $fields
 * @param array<string, array{path: string, mime?: string, name?: string}> $files
 * @param array{cookie?: string|null, csrf?: string|null, origin?: string|null, requested_with?: string|null, method?: string} $opts
 */
function testHttpMultipart(string $baseUrl, string $action, array $fields = [], array $files = [], array $opts = []): array
{
    $method = strtoupper((string) ($opts['method'] ?? 'POST'));
    $headers = [];

    $requestedWith = array_key_exists('requested_with', $opts) ? $opts['requested_with'] : 'PrimeFleet';
    if ($requestedWith !== null) {
        $headers[] = 'X-Requested-With: ' . $requestedWith;
    }

    $origin = array_key_exists('origin', $opts) ? $opts['origin'] : rtrim($baseUrl, '/');
    if ($origin !== null) {
        $headers[] = 'Origin: ' . $origin;
    }

    if (!empty($opts['csrf'])) {
        $headers[] = 'X-CSRF-Token: ' . $opts['csrf'];
    }

    $postFields = $fields;
    foreach ($files as $fieldName => $spec) {
        $postFields[$fieldName] = new CURLFile(
            $spec['path'],
            $spec['mime'] ?? 'application/octet-stream',
            $spec['name'] ?? basename($spec['path'])
        );
    }

    $ch = curl_init(rtrim($baseUrl, '/') . '/api/index.php?action=' . rawurlencode($action));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    if (!empty($opts['cookie'])) {
        $cookieName = (string) ($opts['cookie_name'] ?? 'pf_session');
        curl_setopt($ch, CURLOPT_COOKIE, $cookieName . '=' . $opts['cookie']);
    }
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);

    $start = hrtime(true);
    $raw = curl_exec($ch);
    $elapsedMs = (hrtime(true) - $start) / 1_000_000;
    if ($raw === false) {
        $err = curl_error($ch);
        curl_close($ch);
        throw new RuntimeException('Erreur cURL multipart : ' . $err);
    }
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);

    return testParseHttpResponse($raw, $headerSize, $status, $elapsedMs);
}

/** @return array{response: array, cookie: string|null, csrf: string|null, user: array|null, entreprise: array|null} */
function testSignup(
    string $baseUrl,
    string $entrepriseNom,
    string $prenom,
    string $nom,
    string $email,
    string $password,
    array $overrides = []
): array {
    $payload = array_merge([
        'entreprise_nom' => $entrepriseNom,
        'prenom' => $prenom,
        'nom' => $nom,
        'email' => $email,
        'password' => $password,
        'cgu_acceptees' => true,
        'website' => '',
        'form_opened_at' => time() - 5,
    ], $overrides);

    $res = testApi($baseUrl, 'auth.signup', $payload);

    // Depuis la migration 021, l'inscription n'ouvre pas de session : l'adresse doit d'abord être confirmée.
    // On la confirme en base de test, puis on se connecte. Une adresse déjà prise n'a rien à confirmer.
    if ($res['status'] === 200 && ($res['json']['data']['confirmation'] ?? false) === true) {
        $confirmation = testPdo()->prepare(
            'UPDATE confirmations_email c
             INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
             SET c.confirme_le = NOW()
             WHERE u.email = ? AND c.confirme_le IS NULL'
        );
        $confirmation->execute([mb_strtolower($email, 'UTF-8')]);
        if ($confirmation->rowCount() === 1) {
            return ['inscription' => $res] + testLogin($baseUrl, $email, $password);
        }
    }

    return [
        'response' => $res,
        'cookie' => $res['cookies']['pf_session']['value'] ?? null,
        'csrf' => isset($res['json']['data']['csrf']) ? (string) $res['json']['data']['csrf'] : null,
        'user' => $res['json']['data']['utilisateur'] ?? null,
        'entreprise' => $res['json']['data']['entreprise'] ?? null,
    ];
}

/** @return array{response: array, cookie: string|null, csrf: string|null, user: array|null, entreprise: array|null} */
function testLogin(string $baseUrl, string $email, string $password, bool $resterConnecte = true): array
{
    $res = testApi($baseUrl, 'auth.login', [
        'email' => $email,
        'password' => $password,
        'rester_connecte' => $resterConnecte,
    ]);

    return [
        'response' => $res,
        'cookie' => $res['cookies']['pf_session']['value'] ?? null,
        'csrf' => isset($res['json']['data']['csrf']) ? (string) $res['json']['data']['csrf'] : null,
        'user' => $res['json']['data']['utilisateur'] ?? null,
        'entreprise' => $res['json']['data']['entreprise'] ?? null,
    ];
}

/** Supprime récursivement un dossier temporaire de test. */
function testRemoveDir(string $dir): void
{
    if (!is_dir($dir)) {
        return;
    }
    $items = scandir($dir) ?: [];
    foreach ($items as $item) {
        if ($item === '.' || $item === '..') {
            continue;
        }
        $path = $dir . DIRECTORY_SEPARATOR . $item;
        if (is_dir($path) && !is_link($path)) {
            testRemoveDir($path);
        } else {
            @unlink($path);
        }
    }
    @rmdir($dir);
}
