<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\NotificationsRepository;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\NotificationsService;
use PrimeFleet\Support\Database;

/**
 * Routes API : centre de notifications du gestionnaire (019, 022).
 * Inclus par public/api/index.php.
 */

$router->register('notifications.list', static function () use (&$sessionCourante): void {
    $utilisateurId = (string) $sessionCourante['utilisateur']['id'];
    $service = new NotificationsService(Database::get(Config::all()), (string) $sessionCourante['utilisateur']['entrepriseId']);
    if (empty($sessionCourante['consultation'])) {
        $service->synchroniser($utilisateurId);
    }

    Response::success($service->centre($utilisateurId));
}, ['GET']);

$router->register('notifications.lire', static function (Request $request) use (&$sessionCourante): void {
    $utilisateurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $repo = new NotificationsRepository(Database::get(Config::all()), (string) $sessionCourante['utilisateur']['entrepriseId']);

    if (!empty($p['toutes'])) {
        $repo->toutMarquerLu($utilisateurId);
    } else {
        $ids = is_array($p['ids'] ?? null) ? array_slice(array_values($p['ids']), 0, 200) : [];
        $repo->marquerLues($utilisateurId, array_map(static fn (mixed $id): string => Validator::uuid($id, 'L’identifiant de la notification'), $ids));
    }

    Response::success(['ok' => true]);
});
