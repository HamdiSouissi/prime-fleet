<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Http\Router;
use PrimeFleet\Security\OriginGuard;
use PrimeFleet\Security\RateLimiter;

/**
 * Garde dédiée à /admin/api.php (fail-closed, POST uniquement).
 * Ordre : Coffre -> OriginGuard -> action & POST -> session ouverte -> CSRF -> débit.
 */
final class Garde
{
    /** Actions accessibles sans session ouverte. */
    private const PUBLIQUES = [
        'admin.login',
        'admin.verifier_code',
        'admin.deconnexion',
    ];

    /** Actions dispensées du jeton CSRF (connexion ou lecture du jeton lui-même). */
    private const SANS_CSRF = [
        'admin.login',
        'admin.verifier_code',
        'admin.moi',
    ];

    /**
     * @return array<string, mixed>|null Session ouverte si authentifiée
     */
    public static function verifier(Request $request, Router $router, string $action, \PDO $pdo): ?array
    {
        if (!Coffre::estConfigure()) {
            Response::error('ADMIN_NOT_CONFIGURED', "L'administration n'est pas encore configurée.", 503);
        }

        $allowedOrigins = Config::get('app.allowed_origins', []);
        $originGuard = new OriginGuard(is_array($allowedOrigins) ? $allowedOrigins : []);
        if (!$originGuard->passes($request)) {
            Response::error('ORIGIN_REFUSED', 'Requête refusée : origine ou en-têtes non autorisés.', 403);
        }

        if ($action === '' || !$router->has($action)) {
            Response::error('UNKNOWN_ACTION', 'Action inconnue.', 400);
        }

        if ($request->method() !== 'POST') {
            header('Allow: POST');
            Response::error('METHOD_NOT_ALLOWED', 'Méthode HTTP non autorisée pour cette action.', 405);
        }

        $session = null;
        if (!in_array($action, self::PUBLIQUES, true)) {
            $auth = new AuthAdminService($pdo, $request->userAgent());
            $res = $auth->resoudre($request->cookie(AuthAdminService::nomCookie()));
            if ($res['session'] === null) {
                $message = $res['expiree']
                    ? 'Votre session est terminée. Reconnectez-vous.'
                    : 'Connectez-vous pour continuer.';
                Response::error('ADMIN_UNAUTHENTICATED', $message, 401);
            }
            $session = $res['session'];

            if (!in_array($action, self::SANS_CSRF, true)) {
                $csrfHeader = $request->header('X-CSRF-Token');
                if (!is_string($csrfHeader) || $csrfHeader === '' || !hash_equals((string) $session['csrf'], $csrfHeader)) {
                    Response::error('CSRF_INVALID', 'Requête refusée : jeton de sécurité manquant ou invalide.', 403);
                }
            }
        }

        $rateLimiter = new RateLimiter(dirname(__DIR__, 2) . '/storage/cache/rate-limit');
        $limite = match ($action) {
            'admin.login' => 20,
            'admin.verifier_code' => 20,
            default => 120,
        };
        $rateKey = $session !== null
            ? 'admin:' . (string) $session['administrateur']['id']
            : 'admin-ip:' . $request->ip();
        if (!$rateLimiter->allows($action, $rateKey, $limite)) {
            header('Retry-After: ' . $rateLimiter->lastRetryAfter());
            Response::error('RATE_LIMITED', 'Trop de requêtes. Veuillez patienter un instant avant de réessayer.', 429);
        }

        return $session;
    }
}
