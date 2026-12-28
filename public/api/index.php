<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Http\Router;
use PrimeFleet\Security\OriginGuard;
use PrimeFleet\Security\RateLimiter;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\TooManyAttemptsException;
use PrimeFleet\Services\AuthService;
use PrimeFleet\Support\Database;

require __DIR__ . '/../../src/bootstrap.php';

Response::applySecurityHeaders();

$request = new Request();
$router = new Router($request);

$buildAuth = static function () use ($request): AuthService {
    try {
        $pdo = Database::get(Config::all());
    } catch (\Throwable) {
        Response::error('DATABASE_UNAVAILABLE', 'Service temporairement indisponible.', 503);
    }

    return new AuthService($pdo, $request->userAgent());
};

/** @var array<string, mixed>|null $sessionCourante */
$sessionCourante = null;

require __DIR__ . '/../../src/Api/routes-compte.php';
require __DIR__ . '/../../src/Api/routes-equipe.php';
require __DIR__ . '/../../src/Api/routes-entreprise.php';
require __DIR__ . '/../../src/Api/routes-vehicules.php';
require __DIR__ . '/../../src/Api/routes-affectations.php';
require __DIR__ . '/../../src/Api/routes-documents.php';
require __DIR__ . '/../../src/Api/routes-echeances.php';
require __DIR__ . '/../../src/Api/routes-couts.php';
require __DIR__ . '/../../src/Api/routes-conducteur.php';
require __DIR__ . '/../../src/Api/routes-activite.php';
require __DIR__ . '/../../src/Api/routes-amendes.php';
require __DIR__ . '/../../src/Api/routes-sinistres.php';
require __DIR__ . '/../../src/Api/routes-abonnement.php';
require __DIR__ . '/../../src/Api/routes-accueil.php';
require __DIR__ . '/../../src/Api/routes-notifications.php';
require __DIR__ . '/../../src/Api/routes-push.php';

$action = $request->query('action');
$action = is_string($action) ? $action : '';

// Ordre de la garde unique :
// 1. OriginGuard -> 2. action déclarée & méthode -> 3. session
// -> 4. mot de passe temporaire -> 5. rôle -> 6. CSRF -> 7. limitation de débit.
$allowedOrigins = Config::get('app.allowed_origins', []);
$originGuard = new OriginGuard(is_array($allowedOrigins) ? $allowedOrigins : []);
$originOk = Roles::estMultipart($action)
    ? $originGuard->passesMultipart($request)
    : (Roles::estMultipartOptionnel($action)
        ? $originGuard->passesJsonOrMultipart($request)
        : $originGuard->passes($request));
if (!$originOk) {
    Response::error('ORIGIN_REFUSED', 'Requête refusée : origine ou en-têtes non autorisés.', 403);
}

// Mode consultation super admin : pf_consultation est prioritaire sur pf_session.
$cookieConsultation = $request->cookie(\PrimeFleet\Admin\ConsultationService::nomCookie());
if (is_string($cookieConsultation) && $cookieConsultation !== '') {
    try {
        $pdoConsult = Database::get(Config::all());
    } catch (\Throwable) {
        Response::error('DATABASE_UNAVAILABLE', 'Service temporairement indisponible.', 503);
    }

    if ($action === 'consultation.quitter') {
        if ($request->method() !== 'POST') {
            header('Allow: POST');
            Response::error('METHOD_NOT_ALLOWED', 'Méthode HTTP non autorisée pour cette action.', 405);
        }
        try {
            $entId = \PrimeFleet\Admin\ConsultationService::quitter(
                $pdoConsult,
                $cookieConsultation,
                $request->header('X-CSRF-Token'),
                $request->ip()
            );
            Response::success(['ok' => true, 'entrepriseId' => $entId]);
        } catch (\DomainException $e) {
            Response::error('CSRF_INVALID', $e->getMessage(), (int) ($e->getCode() ?: 403));
        }
    }

    $resConsult = \PrimeFleet\Admin\ConsultationService::resoudre($pdoConsult, $cookieConsultation, $request->ip());
    if ($resConsult['session'] === null) {
        Response::error('CONSULTATION_TERMINEE', 'La consultation est terminée.', 401, [
            'entrepriseId' => $resConsult['entrepriseId'],
        ]);
    }

    // Liste blanche stricte appliquée AVANT les actions publiques (bloque auth.*, push.*, export_download et toute écriture).
    if (!Roles::permisEnConsultation($action)) {
        Response::error('CONSULTATION_SEULE', 'Consultation seule : rien n’est modifié.', 403);
    }

    $sessionCourante = $resConsult['session'];
}

if ($action === '' || !$router->has($action) || !Roles::connue($action)) {
    Response::error('UNKNOWN_ACTION', 'Action inconnue.', 400);
}

if (!$router->methodAllowed($action)) {
    header('Allow: ' . implode(', ', $router->allowedMethods($action)));
    Response::error('METHOD_NOT_ALLOWED', 'Méthode HTTP non autorisée pour cette action.', 405);
}

if ($sessionCourante !== null) {
    // Session de consultation déjà vérifiée : on contrôle le rôle uniquement (pas de cookie ni PASSWORD_CHANGE_REQUIRED).
    if (!Roles::permis($action, (string) $sessionCourante['utilisateur']['role'])) {
        Response::error('FORBIDDEN', 'Action non autorisée pour votre rôle.', 403);
    }
} elseif (!Roles::estPublique($action)) {
    $auth = $buildAuth();
    $session = $auth->resoudre($request->cookie(AuthService::nomCookie()));
    if ($session === null) {
        Response::error('UNAUTHENTICATED', 'Connectez-vous pour continuer.', 401);
    }
    $sessionCourante = $session;

    if (!empty($session['refreshCookie'])) {
        AuthService::poserCookie((string) $session['token'], !empty($session['persistante']));
    }

    // Mot de passe temporaire bloquant tant qu'il n'est pas remplacé.
    if (!empty($session['utilisateur']['doitChangerMdp'])
        && !in_array($action, ['auth.me', 'auth.password', 'auth.logout', 'push.desabonner'], true)
    ) {
        Response::error('PASSWORD_CHANGE_REQUIRED', 'Choisissez un nouveau mot de passe pour continuer.', 403);
    }

    if (!Roles::permis($action, (string) $session['utilisateur']['role'])) {
        Response::error('FORBIDDEN', 'Action non autorisée pour votre rôle.', 403);
    }

    if (Roles::ecrit($action)) {
        $csrfHeader = $request->header('X-CSRF-Token');
        if (!is_string($csrfHeader)
            || $csrfHeader === ''
            || !hash_equals((string) $session['csrf'], $csrfHeader)
        ) {
            Response::error('CSRF_INVALID', 'Requête refusée : jeton de sécurité manquant ou invalide.', 403);
        }

        // Garde serveur lecture seule : refuse toute écriture hors connexion, abonnement, export et facturation.
        if (!Roles::estAutoriseeEnLectureSeule($action)) {
            $pdoGuard = Database::get(Config::all());
            if (\PrimeFleet\Services\AbonnementService::estEnLectureSeule($pdoGuard, (string) $session['utilisateur']['entrepriseId'])) {
                Response::error(
                    'ABONNEMENT_LECTURE_SEULE',
                    'Votre espace est en lecture seule. Choisissez un forfait pour reprendre.',
                    403
                );
            }
        }
    }
}

$rateLimiter = new RateLimiter(__DIR__ . '/../../storage/cache/rate-limit');
$defaultLimit = Roles::ecrit($action)
    ? (int) Config::get('rate_limit.default_write', 60)
    : (int) Config::get('rate_limit.default_read', 240);
$configuredLimit = Config::get('rate_limit.' . $action);
// Nouveau mot de passe : plafond bas même si la configuration locale ne le précise pas.
$defaultLimit = [
    'auth.forgot' => 5,
    'auth.reset' => 15,
    'auth.confirm' => 15,
    'vehicules.envoyer_photo' => 10,
    'vehicules.lire_photo' => 10,
    'releves.lire_compteur' => 10,
    'anomalies.lire_photo' => 10,
    'documents.lire' => 10,
][$action] ?? $defaultLimit;
$limit = is_int($configuredLimit) || (is_string($configuredLimit) && ctype_digit($configuredLimit))
    ? (int) $configuredLimit
    : $defaultLimit;
$rateKey = $sessionCourante !== null
    ? 'user:' . (string) $sessionCourante['utilisateur']['id']
    : 'ip:' . $request->ip();

if (!$rateLimiter->allows($action, $rateKey, $limit)) {
    header('Retry-After: ' . $rateLimiter->lastRetryAfter());
    Response::error(
        'RATE_LIMITED',
        'Trop de requêtes. Veuillez patienter un instant avant de réessayer.',
        429
    );
}

// Connexion : plafond supplémentaire par couple (IP, e-mail) pour limiter le bourrage ciblé.
if ($action === 'auth.login') {
    $emailEssai = '';
    try {
        $rawEmail = $request->json()['email'] ?? '';
        $emailEssai = is_string($rawEmail) ? mb_strtolower(trim($rawEmail), 'UTF-8') : '';
    } catch (\InvalidArgumentException) {
        Response::error('INVALID_INPUT', 'Le corps JSON de la requête est invalide.', 400);
    }
    $limiteCompte = Config::get('rate_limit.auth.login_compte', 20);
    $limiteCompte = is_int($limiteCompte) || (is_string($limiteCompte) && ctype_digit($limiteCompte))
        ? (int) $limiteCompte
        : 20;
    if (!$rateLimiter->allows('auth.login.compte', 'ip:' . $request->ip() . '|' . $emailEssai, $limiteCompte)) {
        header('Retry-After: ' . $rateLimiter->lastRetryAfter());
        Response::error(
            'RATE_LIMITED',
            'Trop de requêtes. Veuillez patienter un instant avant de réessayer.',
            429
        );
    }
}

try {
    $router->dispatch();
} catch (\PrimeFleet\Security\ValidationException $error) {
    $details = $error->champ() !== null ? ['champ' => $error->champ()] : [];
    Response::error('INVALID_INPUT', $error->getMessage(), 400, $details);
} catch (\InvalidArgumentException $error) {
    Response::error('INVALID_INPUT', $error->getMessage(), 400);
} catch (TooManyAttemptsException $error) {
    header('Retry-After: ' . $error->retryAfterSeconds());
    Response::error('RATE_LIMITED', $error->getMessage(), 429);
} catch (\DomainException $error) {
    $status = $action === 'auth.login' ? 401 : 400;
    $code = $action === 'auth.login' ? 'LOGIN_REFUSED' : 'DOMAIN_ERROR';
    Response::error($code, $error->getMessage(), $status);
} catch (\PDOException $error) {
    // Table ou colonne absente : la base n'a pas reçu toutes les migrations.
    if (in_array((string) $error->getCode(), ['42S02', '42S22'], true)) {
        error_log('Base de données non à jour : ' . $error->getMessage());
        Response::error('MIGRATION_REQUIRED', 'La base de données n’est pas à jour. Lancez « php scripts/migrate.php » puis réessayez.', 503);
    }
    throw $error;
}
