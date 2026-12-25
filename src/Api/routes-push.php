<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\PushRepository;
use PrimeFleet\Services\WebPushService;
use PrimeFleet\Support\Database;

/**
 * Routes API : appareils abonnés aux notifications (021).
 * Inclus par public/api/index.php.
 */

$router->register('push.cle', static function (): void {
    Response::success(['cle' => WebPushService::depuisConfig()?->clePublique()]);
}, ['GET']);

$router->register('push.abonner', static function (Request $request) use (&$sessionCourante): void {
    $p = $request->json();
    [$adresse, $p256dh, $auth] = array_map(static fn (string $k): string => is_string($p[$k] ?? null) ? trim($p[$k]) : '', ['adresse', 'p256dh', 'auth']);
    if (strlen($adresse) > 1000 || strlen($p256dh) > 120 || strlen($auth) > 60 || !WebPushService::adresseAcceptee($adresse) || !WebPushService::clesAcceptees($p256dh, $auth)) {
        throw new InvalidArgumentException('Cet appareil ne peut pas recevoir de notifications.');
    }
    (new PushRepository(Database::get(Config::all()), (string) $sessionCourante['utilisateur']['entrepriseId']))
        ->abonner((string) $sessionCourante['utilisateur']['id'], $adresse, $p256dh, $auth);

    Response::success(['ok' => true]);
});

$router->register('push.desabonner', static function (Request $request) use (&$sessionCourante): void {
    $adresse = $request->json()['adresse'] ?? '';
    if (is_string($adresse) && $adresse !== '') {
        (new PushRepository(Database::get(Config::all()), (string) $sessionCourante['utilisateur']['entrepriseId']))
            ->desabonner((string) $sessionCourante['utilisateur']['id'], $adresse);
    }

    Response::success(['ok' => true]);
});
