<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Http\Router;
use PrimeFleet\Security\OriginGuard;
use PrimeFleet\Security\RateLimiter;
use PrimeFleet\Security\Roles;

require __DIR__ . '/../../src/bootstrap.php';

Response::applySecurityHeaders();

$request = new Request();
$router = new Router($request);

$router->register('ping', static function (): void {
    Response::success([
        'app' => 'Prime Fleet',
        'status' => 'ok',
    ]);
}, ['GET', 'POST']);

$action = $request->query('action');
$action = is_string($action) ? $action : '';

// Ordre de la garde unique :
// 1. OriginGuard -> 2. méthode -> 3. action déclarée -> 4. session
// -> 5. mot de passe temporaire -> 6. rôle -> 7. CSRF -> 8. limitation de débit.
$allowedOrigins = Config::get('app.allowed_origins', []);
$originGuard = new OriginGuard(is_array($allowedOrigins) ? $allowedOrigins : []);
if (!$originGuard->passes($request)) {
    Response::error('ORIGIN_REFUSED', 'Requête refusée : origine ou en-têtes non autorisés.', 403);
}

if ($action === '' || !$router->has($action) || !Roles::connue($action)) {
    Response::error('UNKNOWN_ACTION', 'Action inconnue.', 400);
}

if (!$router->methodAllowed($action)) {
    header('Allow: ' . implode(', ', $router->allowedMethods($action)));
    Response::error('METHOD_NOT_ALLOWED', 'Méthode HTTP non autorisée pour cette action.', 405);
}

$session = null;
if (!Roles::estPublique($action)) {
    Response::error('UNAUTHENTICATED', 'Connectez-vous pour continuer.', 401);
}

$rateLimiter = new RateLimiter(__DIR__ . '/../../storage/cache/rate-limit');
$defaultLimit = Roles::ecrit($action)
    ? (int) Config::get('rate_limit.default_write', 60)
    : (int) Config::get('rate_limit.default_read', 240);
$configuredLimit = Config::get('rate_limit.' . $action);
$limit = is_int($configuredLimit) || (is_string($configuredLimit) && ctype_digit($configuredLimit))
    ? (int) $configuredLimit
    : $defaultLimit;
$rateKey = 'ip:' . $request->ip();

if (!$rateLimiter->allows($action, $rateKey, $limit)) {
    header('Retry-After: ' . $rateLimiter->lastRetryAfter());
    Response::error(
        'RATE_LIMITED',
        'Trop de requêtes. Veuillez patienter un instant avant de réessayer.',
        429
    );
}

$router->dispatch();
