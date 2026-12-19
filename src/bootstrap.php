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

$configFile = $projectRoot . '/config/config.php';
// Configuration dédiée injectable par variable d'environnement sans écraser config/config.php.
$configOverride = getenv('PRIME_FLEET_CONFIG');
if (is_string($configOverride) && $configOverride !== '' && is_file($configOverride)) {
    $configFile = $configOverride;
} elseif (!is_file($configFile)) {
    $configFile = $projectRoot . '/config/config.example.php';
}
Config::load($configFile);

date_default_timezone_set((string) Config::get('app.timezone', 'Europe/Paris'));

$logger = new Logger($projectRoot . '/storage/logs');
(new ErrorHandler($logger))->register();

return Config::all();
