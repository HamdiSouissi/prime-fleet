<?php
declare(strict_types=1);

/**
 * Configuration dédiée aux tests automatisés (base `prime_fleet_test` uniquement).
 * Les identifiants Laragon par défaut peuvent être surchargés par variables d'environnement :
 * PF_TEST_DB_HOST, PF_TEST_DB_PORT, PF_TEST_DB_USER, PF_TEST_DB_PASSWORD.
 */
$allowedOrigins = [];
for ($port = 8101; $port <= 8118; $port++) {
    $allowedOrigins[] = 'http://127.0.0.1:' . $port;
    $allowedOrigins[] = 'http://localhost:' . $port;
}

$envHost = getenv('PF_TEST_DB_HOST');
$envPort = getenv('PF_TEST_DB_PORT');
$envUser = getenv('PF_TEST_DB_USER');
$envPass = getenv('PF_TEST_DB_PASSWORD');

return [
    'app' => [
        'env' => 'dev',
        'allowed_origins' => $allowedOrigins,
        'public_url' => '',
        'timezone' => 'Europe/Paris',
        'trust_proxy_headers' => false,
    ],
    'db' => [
        'host' => is_string($envHost) && $envHost !== '' ? $envHost : '127.0.0.1',
        'port' => is_string($envPort) && ctype_digit($envPort) ? (int) $envPort : 3306,
        'name' => 'prime_fleet_test',
        'user' => is_string($envUser) && $envUser !== '' ? $envUser : 'root',
        'password' => is_string($envPass) ? $envPass : '',
    ],
    'session' => [
        'cookie' => 'pf_session',
        'duree_jours' => 30,
        'duree_courte_heures' => 12,
    ],
    'uploads' => [
        // Aligné sur config/config.example.php (10 Mo max).
        'max_bytes' => 10485760,
    ],
    'rate_limit' => [
        'default_read' => 240,
        'default_write' => 60,
        'documents' => [
            'upload' => 20,
        ],
        'factures' => [
            'upload' => 20,
        ],
        'auth' => [
            'login' => 120,
            'login_compte' => 20,
            'signup' => 10,
            'logout' => 30,
        ],
    ],
    // Lecture des factures : un faux service Ollama local (tests/support/faux-ollama.php) remplace l'IA réelle.
    'ia' => [
        'url' => (getenv('PF_TEST_IA_URL') !== false && getenv('PF_TEST_IA_URL') !== '') ? (string) getenv('PF_TEST_IA_URL') : 'http://127.0.0.1:8119',
        'modele' => 'qwen3-vl:8b',
        'delai_secondes' => 20,
        'php_cli' => PHP_BINARY,
        'lancement_auto' => true,
    ] + (static function (): array {
        // IaBasculeTest : fournisseurs d'API factices (ordre, autorisés, clés) lus dans un fichier JSON.
        $f = getenv('PF_TEST_IA_EXTRA');
        $extra = is_string($f) && $f !== '' && is_file($f) ? json_decode((string) file_get_contents($f), true) : null;

        return is_array($extra) ? $extra : [];
    })(),
    'admin' => [
        // Clé de chiffrement TOTP 32 octets réservée aux tests automatisés (ne jamais réutiliser en production).
        'cle_secrets' => 'VFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFQ=',
        'cookie' => 'pf_admin',
        'inactivite_minutes' => 30,
        'duree_heures' => 8,
    ],
    'mail' => [
        // 'log' (écrit un .eml dans storage/mail, développement), 'mail' (fonction PHP) ou 'smtp'.
        'driver' => 'log',
        'from' => 'no-reply@prime-fleet.test',
        'from_name' => 'Prime Fleet',
        // Pilote smtp uniquement : encryption 'tls' (STARTTLS, port 587) ou 'ssl' (port 465).
        'host' => '',
        'port' => 587,
        'encryption' => 'tls',
        'username' => '',
        'password' => '',
    ],
];
