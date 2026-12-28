<?php
declare(strict_types=1);

use PrimeFleet\Admin\AuthAdminService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;

/**
 * Routes API d'authentification super admin. Inclus par public/admin/api.php.
 */

$router->register('admin.login', static function (Request $request) use ($pdo): void {
    $data = $request->json();
    $email = is_string($data['email'] ?? null) ? $data['email'] : '';
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';
    if (trim($email) === '' || $password === '') {
        Response::error('INVALID_INPUT', 'Saisissez votre adresse e-mail et votre mot de passe.', 400);
    }

    $auth = new AuthAdminService($pdo, $request->userAgent());
    $res = $auth->login($email, $password, $request->ip());
    Response::success($res);
}, ['POST']);

$router->register('admin.verifier_code', static function (Request $request) use ($pdo): void {
    $data = $request->json();
    $code = is_string($data['code'] ?? null) ? $data['code'] : '';
    $secours = !empty($data['secours']);
    if (trim($code) === '') {
        Response::error('INVALID_INPUT', 'Saisissez votre code de sécurité.', 400);
    }

    $auth = new AuthAdminService($pdo, $request->userAgent());
    $res = $auth->verifierCode($request->cookie(AuthAdminService::nomCookie()), $code, $secours, $request->ip());
    Response::success($res);
}, ['POST']);

$router->register('admin.moi', static function () use (&$sessionAdmin, $pdo): void {
    $nbEntreprises = (int) $pdo->query('SELECT COUNT(*) FROM entreprises WHERE supprimee_le IS NULL')->fetchColumn();
    $nbCorbeille = (int) $pdo->query('SELECT COUNT(*) FROM entreprises WHERE supprimee_le IS NOT NULL')->fetchColumn();

    Response::success([
        'csrf' => (string) $sessionAdmin['csrf'],
        'administrateur' => $sessionAdmin['administrateur'],
        'compteurs' => [
            'entreprises' => $nbEntreprises,
            'corbeille' => $nbCorbeille,
        ],
    ]);
}, ['POST']);

$router->register('admin.deconnexion', static function (Request $request) use ($pdo): void {
    $auth = new AuthAdminService($pdo, $request->userAgent());
    $auth->deconnecter($request->cookie(AuthAdminService::nomCookie()), $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);
