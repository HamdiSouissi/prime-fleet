<?php
declare(strict_types=1);

use PrimeFleet\Admin\TableauDeBordService;
use PrimeFleet\Http\Response;

/**
 * Route API d'administration : tableau de bord (écran 340). Inclus par public/admin/api.php.
 */

$router->register('admin.tableau', static function () use ($pdo): void {
    Response::success((new TableauDeBordService($pdo))->donnees());
}, ['POST']);
