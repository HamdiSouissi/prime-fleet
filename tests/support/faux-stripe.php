<?php
declare(strict_types=1);

/**
 * Faux serveur Stripe local (exclusivement pour les tests automatisés).
 * Piloté par deux fichiers passés en variables d'environnement :
 *  - PF_FAUX_STRIPE_ETAT : JSON { "mode": "active|canceled|404|500", "sub_id": "sub_..." }
 *  - PF_FAUX_STRIPE_JOURNAL : fichier JSONL des requêtes reçues
 */

$etatFile = (string) getenv('PF_FAUX_STRIPE_ETAT');
$journalFile = (string) getenv('PF_FAUX_STRIPE_JOURNAL');
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$uri = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);

$etat = ($etatFile !== '' && is_file($etatFile))
    ? (json_decode((string) file_get_contents($etatFile), true) ?: [])
    : [];
$mode = (string) ($etat['mode'] ?? 'active');

if ($journalFile !== '') {
    $entry = json_encode([
        'method' => $method,
        'uri' => $uri,
        'mode' => $mode,
        'ts' => time(),
    ], JSON_UNESCAPED_SLASHES);
    file_put_contents($journalFile, $entry . "\n", FILE_APPEND);
}

header('Content-Type: application/json; charset=utf-8');

if (preg_match('#^/v1/subscriptions/([^/]+)$#', $uri, $m) === 1) {
    $subId = urldecode($m[1]);
    if ($mode === '500') {
        http_response_code(500);
        echo json_encode(['error' => ['message' => 'Simulated Stripe outage', 'type' => 'api_error']]);
        exit;
    }
    if ($mode === '404') {
        http_response_code(404);
        echo json_encode(['error' => ['message' => "No such subscription: '{$subId}'", 'type' => 'invalid_request_error', 'code' => 'resource_missing']]);
        exit;
    }
    if ($method === 'GET') {
        http_response_code(200);
        echo json_encode([
            'id' => $subId,
            'object' => 'subscription',
            'status' => $mode === 'canceled' ? 'canceled' : 'active',
        ]);
        exit;
    }
    if ($method === 'POST') {
        http_response_code(200);
        echo json_encode([
            'id' => $subId,
            'object' => 'subscription',
            'status' => 'active',
            'cancel_at_period_end' => true,
        ]);
        exit;
    }
    if ($method === 'DELETE') {
        http_response_code(200);
        echo json_encode([
            'id' => $subId,
            'object' => 'subscription',
            'status' => 'canceled',
        ]);
        exit;
    }
}

if (str_starts_with($uri, '/v1/customers/')) {
    http_response_code(200);
    echo json_encode(['id' => basename($uri), 'object' => 'customer']);
    exit;
}

if ($uri === '/v1/checkout/sessions' && $method === 'GET') {
    http_response_code(200);
    echo json_encode(['object' => 'list', 'data' => []]);
    exit;
}

http_response_code(404);
echo json_encode(['error' => ['message' => 'Route non simulée : ' . $method . ' ' . $uri]]);
