<?php
declare(strict_types=1);

use PrimeFleet\Admin\ComptesAdminService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;

/**
 * Routes API d'administration : comptes utilisateurs. Inclus par public/admin/api.php.
 */

$router->register('admin.comptes.lister', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new ComptesAdminService($pdo))->lister(
        $entrepriseId,
        ['recherche' => $d['recherche'] ?? '', 'role' => $d['role'] ?? ''],
        (int) ($d['page'] ?? 1),
        (int) ($d['parPage'] ?? 20)
    ));
}, ['POST']);

$router->register('admin.comptes.creer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new ComptesAdminService($pdo))->creer($entrepriseId, $d, $sessionAdmin['administrateur'], $request->ip()), 201);
}, ['POST']);

$router->register('admin.comptes.modifier', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $userId = Validator::uuid($d['id'] ?? null, 'L’identifiant du compte');
    (new ComptesAdminService($pdo))->modifier($entrepriseId, $userId, $d, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.comptes.desactiver', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $userId = Validator::uuid($d['id'] ?? null, 'L’identifiant du compte');
    (new ComptesAdminService($pdo))->desactiver($entrepriseId, $userId, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.comptes.reactiver', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $userId = Validator::uuid($d['id'] ?? null, 'L’identifiant du compte');
    (new ComptesAdminService($pdo))->reactiver($entrepriseId, $userId, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.comptes.supprimer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $userId = Validator::uuid($d['id'] ?? null, 'L’identifiant du compte');
    (new ComptesAdminService($pdo))->supprimer($entrepriseId, $userId, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.comptes.lien_mdp', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $userId = Validator::uuid($d['id'] ?? null, 'L’identifiant du compte');
    (new ComptesAdminService($pdo))->envoyerLienMdp($entrepriseId, $userId, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);
