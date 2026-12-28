<?php
declare(strict_types=1);

use PrimeFleet\Admin\Garde;
use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Http\Router;
use PrimeFleet\Security\TooManyAttemptsException;
use PrimeFleet\Security\ValidationException;
use PrimeFleet\Support\Database;

require __DIR__ . '/../../src/bootstrap.php';

Response::applySecurityHeaders();
header('X-Robots-Tag: noindex, nofollow');

$request = new Request();
$router = new Router($request);

try {
    $pdo = Database::get(Config::all());
} catch (\Throwable) {
    Response::error('DATABASE_UNAVAILABLE', 'Service temporairement indisponible.', 503);
}

/** @var array<string, mixed>|null $sessionAdmin */
$sessionAdmin = null;

require __DIR__ . '/../../src/Api/Admin/routes-auth.php';
require __DIR__ . '/../../src/Api/Admin/routes-entreprises.php';
require __DIR__ . '/../../src/Api/Admin/routes-virements.php';
require __DIR__ . '/../../src/Api/Admin/routes-comptes.php';
require __DIR__ . '/../../src/Api/Admin/routes-consultation.php';
require __DIR__ . '/../../src/Api/Admin/routes-tableau.php';
require __DIR__ . '/../../src/Api/Admin/routes-journal.php';

$action = $request->query('action');
$action = is_string($action) ? $action : '';

$sessionAdmin = Garde::verifier($request, $router, $action, $pdo);

try {
    $router->dispatch();
} catch (ValidationException $error) {
    $details = $error->champ() !== null ? ['champ' => $error->champ()] : [];
    Response::error('INVALID_INPUT', $error->getMessage(), 400, $details);
} catch (\InvalidArgumentException $error) {
    Response::error('INVALID_INPUT', $error->getMessage(), 400);
} catch (TooManyAttemptsException $error) {
    header('Retry-After: ' . $error->retryAfterSeconds());
    Response::error('RATE_LIMITED', $error->getMessage(), 429);
} catch (\DomainException $error) {
    $codeHttp = in_array($error->getCode(), [400, 401, 403, 404, 409, 502, 503], true)
        ? (int) $error->getCode()
        : ($action === 'admin.login' ? 401 : 400);
    $errCode = match ($codeHttp) {
        401 => $action === 'admin.login' ? 'LOGIN_REFUSED' : 'ADMIN_UNAUTHENTICATED',
        404 => 'NOT_FOUND',
        409 => 'CONFLICT',
        default => 'DOMAIN_ERROR',
    };
    Response::error($errCode, $error->getMessage(), $codeHttp);
} catch (\PDOException $error) {
    if (in_array((string) $error->getCode(), ['42S02', '42S22'], true)) {
        error_log('Base admin non à jour : ' . $error->getMessage());
        Response::error('MIGRATION_REQUIRED', 'La base de données n’est pas à jour. Lancez « php scripts/migrate.php ».', 503);
    }
    throw $error;
}
