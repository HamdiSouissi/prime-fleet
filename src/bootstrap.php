<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Support\ErrorHandler;
use PrimeFleet\Support\Logger;

require_once __DIR__ . '/Config.php';

$projectRoot = dirname(__DIR__);

// Autoloader maison : PrimeFleet\Http\Router => src/Http/Router.php
spl_autoload_register(static function (string $class) use ($projectRoot): void {
    $prefix = 'PrimeFleet\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $relative = substr($class, strlen($prefix));
    $file = $projectRoot . '/src/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

$logger = new Logger($projectRoot . '/storage/logs');

$configFile = $projectRoot . '/config/config.php';
// Configuration dédiée injectable par variable d'environnement sans écraser config/config.php.
$configOverride = getenv('PRIME_FLEET_CONFIG');
if (is_string($configOverride) && $configOverride !== '' && is_file($configOverride)) {
    $configFile = $configOverride;
} elseif (!is_file($configFile)) {
    if (PHP_SAPI === 'cli') {
        $configFile = $projectRoot . '/config/config.example.php';
    } else {
        $logger->log('error', 'Configuration locale absente (config/config.php).', [
            'uri' => (string) ($_SERVER['REQUEST_URI'] ?? ''),
        ]);
        $isApi = str_contains((string) ($_SERVER['SCRIPT_NAME'] ?? ''), '/api/');
        if ($isApi) {
            \PrimeFleet\Http\Response::error('SERVICE_UNAVAILABLE', 'Service temporairement indisponible.', 503);
        }
        http_response_code(503);
        header('Content-Type: text/plain; charset=utf-8');
        exit('Service temporairement indisponible.');
    }
}
Config::load($configFile);

date_default_timezone_set((string) Config::get('app.timezone', 'Europe/Paris'));

(new ErrorHandler($logger))->register();

return Config::all();
