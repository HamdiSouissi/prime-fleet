<?php
declare(strict_types=1);

use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AuthService;

/**
 * Routes API : ping, inscription, connexion, déconnexion, session courante et mot de passe.
 * Inclus par public/api/index.php (portée partagée : $router, $buildAuth, $sessionCourante).
 */

$router->register('ping', static function (): void {
    Response::success([
        'app' => 'Prime Fleet',
        'status' => 'ok',
    ]);
}, ['GET', 'POST']);

$router->register('auth.signup', static function (Request $request) use ($buildAuth): void {
    $payload = $request->json();

    // Protection anti-robot sans service externe : champ piège caché + délai minimal de remplissage.
    $honeypot = trim((string) ($payload['website'] ?? ''));
    if ($honeypot !== '') {
        Response::error('SIGNUP_REFUSED', 'Impossible de finaliser l’inscription avec ces informations.', 400);
    }

    $openedAt = $payload['form_opened_at'] ?? null;
    $now = time();
    if (!is_int($openedAt) && !is_float($openedAt) && !(is_string($openedAt) && ctype_digit($openedAt))) {
        Response::error('SIGNUP_REFUSED', 'Rechargez la page puis réessayez.', 400);
    }
    $openedTs = (int) $openedAt;
    if (($now - $openedTs) < 2 || $openedTs > ($now + 60)) {
        Response::error('SIGNUP_REFUSED', 'Prenez un instant pour remplir le formulaire puis réessayez.', 400);
    }

    if (($payload['cgu_acceptees'] ?? false) !== true) {
        Response::error('CGU_REQUIRED', 'Vous devez accepter les conditions d’utilisation.', 400);
    }

    $nomEntreprise = Validator::text($payload['entreprise_nom'] ?? null, 'Le nom de l’entreprise', 120, 2);
    $prenom = Validator::text($payload['prenom'] ?? null, 'Le prénom', 80, 1);
    $nom = Validator::text($payload['nom'] ?? null, 'Le nom', 80, 1);
    $email = Validator::email($payload['email'] ?? null);
    $password = Validator::password($payload['password'] ?? null);
    $pays = isset($payload['pays']) && $payload['pays'] !== ''
        ? Validator::enum(strtoupper((string) $payload['pays']), ['FR', 'IT'], 'Le pays')
        : 'FR';
    $langue = isset($payload['langue']) && $payload['langue'] !== ''
        ? Validator::enum(strtolower((string) $payload['langue']), ['fr', 'it'], 'La langue')
        : ($pays === 'IT' ? 'it' : 'fr');

    $auth = $buildAuth();
    $result = $auth->signup($nomEntreprise, $prenom, $nom, $email, $password, $request->ip());

    // Initialisation essai 14 jours + pays/langue choisis à l'inscription (C1).
    $pdo = \PrimeFleet\Support\Database::get(Config::all());
    $entId = (string) $result['entreprise']['id'];
    $essaiJours = (int) Config::get('abonnement.essai_jours', 14);
    $stInit = $pdo->prepare(
        'UPDATE entreprises
         SET pays = ?, langue = ?, fuseau = ?, abonnement_statut = "essai",
             essai_jusquau = DATE_ADD(NOW(), INTERVAL ? DAY)
         WHERE id = ?'
    );
    $stInit->execute([$pays, $langue, $pays === 'IT' ? 'Europe/Rome' : 'Europe/Paris', $essaiJours, $entId]);
    $result['entreprise']['pays'] = $pays;
    $result['entreprise']['langue'] = $langue;

    // Révoque toute éventuelle session précédente de ce navigateur.
    $ancien = $request->cookie(AuthService::nomCookie());
    if ($ancien !== null && $ancien !== $result['token']) {
        $auth->deconnexion($ancien, $request->ip());
    }

    AuthService::poserCookie($result['token'], true);
    Response::success([
        'utilisateur' => $result['utilisateur'],
        'entreprise' => $result['entreprise'],
        'csrf' => $result['csrf'],
    ], 201);
});

$router->register('auth.login', static function (Request $request) use ($buildAuth): void {
    $payload = $request->json();
    $email = is_string($payload['email'] ?? null) ? trim((string) $payload['email']) : '';
    $password = is_string($payload['password'] ?? null) ? (string) $payload['password'] : '';
    $resterConnecte = array_key_exists('rester_connecte', $payload) ? (bool) $payload['rester_connecte'] : true;

    if ($email === '' || $password === '') {
        Response::error('INVALID_LOGIN', 'Renseignez votre e-mail et votre mot de passe.', 400);
    }

    $auth = $buildAuth();
    $result = $auth->login($email, $password, $request->ip(), $resterConnecte);

    $ancien = $request->cookie(AuthService::nomCookie());
    if ($ancien !== null && $ancien !== $result['token']) {
        $auth->deconnexion($ancien, $request->ip());
    }

    AuthService::poserCookie($result['token'], $resterConnecte);
    Response::success([
        'utilisateur' => $result['utilisateur'],
        'entreprise' => $result['entreprise'],
        'csrf' => $result['csrf'],
    ]);
});

$router->register('auth.logout', static function (Request $request) use ($buildAuth): void {
    $token = $request->cookie(AuthService::nomCookie());
    if ($token !== null) {
        $buildAuth()->deconnexion($token, $request->ip());
    }
    AuthService::effacerCookie();
    Response::success(['loggedOut' => true]);
});

$router->register('auth.me', static function () use (&$sessionCourante): void {
    if (!is_array($sessionCourante)) {
        Response::error('UNAUTHENTICATED', 'Connectez-vous pour continuer.', 401);
    }
    Response::success([
        'utilisateur' => $sessionCourante['utilisateur'],
        'entreprise' => $sessionCourante['entreprise'],
        'csrf' => $sessionCourante['csrf'],
    ]);
});

$router->register('auth.password', static function (Request $request) use ($buildAuth, &$sessionCourante): void {
    if (!is_array($sessionCourante)) {
        Response::error('UNAUTHENTICATED', 'Connectez-vous pour continuer.', 401);
    }

    $payload = $request->json();
    $ancienMdp = is_string($payload['current_password'] ?? null) ? (string) $payload['current_password'] : '';
    $nouveauMdp = is_string($payload['new_password'] ?? null) ? (string) $payload['new_password'] : '';

    if ($ancienMdp === '' || $nouveauMdp === '') {
        Response::error('INVALID_PASSWORD', 'Renseignez le mot de passe actuel et le nouveau mot de passe.', 400);
    }

    $rotation = $buildAuth()->changerMotDePasse($sessionCourante, $ancienMdp, $nouveauMdp, $request->ip());
    AuthService::poserCookie($rotation['token'], !empty($rotation['persistante']));

    Response::success([
        'updated' => true,
        'csrf' => $rotation['csrf'],
    ]);
});
