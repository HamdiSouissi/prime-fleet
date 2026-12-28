<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AuthService;
use PrimeFleet\Services\MailerService;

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

$router->register('photos.jour', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = \PrimeFleet\Support\Database::get(Config::all());
    $configIa = Config::get('ia', []);
    $service = new \PrimeFleet\Services\PhotosDuJourService($pdo, $entrepriseId, is_array($configIa) ? $configIa : []);
    Response::success(['photosJour' => $service->etat($acteurId)]);
}, ['GET']);

// Adresse des liens envoyés par e-mail : configuration, sinon l'origine de la page, et seulement si elle désigne
// le serveur appelé (une origine locale forgée contre le serveur en ligne ne fabrique aucun lien).
$adresseApplication = static function (Request $request): string {
    $configuree = rtrim((string) Config::get('app.public_url', ''), '/');
    if ($configuree !== '') {
        return $configuree;
    }

    $origine = rtrim((string) ($request->header('Origin') ?? ''), '/');
    $hote = strtolower((string) ($request->header('Host') ?? ''));

    return $hote !== '' && strtolower((string) preg_replace('#^https?://#i', '', $origine)) === $hote ? $origine : '';
};

$router->register('auth.signup', static function (Request $request) use ($buildAuth, $adresseApplication): void {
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

    $nomEntreprise = Validator::text($payload['entreprise_nom'] ?? null, 'Le nom de l’entreprise', 120, 2, 'entreprise_nom');
    $prenom = Validator::nomPersonne($payload['prenom'] ?? null, 'Le prénom', 80, true, 'prenom');
    $nom = Validator::nomPersonne($payload['nom'] ?? null, 'Le nom', 80, true, 'nom');
    $email = Validator::email($payload['email'] ?? null, 'L’adresse e-mail', 190, 'email');
    $password = Validator::password($payload['password'] ?? null, 'password');

    $auth = $buildAuth();
    $result = $auth->signup($nomEntreprise, $prenom, $nom, $email, $password, $request->ip());

    // Adresse déjà inscrite : même réponse qu'une inscription ; son titulaire reçoit le lien de mot de passe.
    if ($result === null) {
        $adresse = $adresseApplication($request);
        Response::successPuis(['confirmation' => true], static function () use ($auth, $email, $adresse, $request): void {
            $auth->demanderNouveauMotDePasse($email, $adresse, $request->ip(), MailerService::depuisConfig());
        });
    }

    // Initialisation essai gratuit (C1).
    $pdo = \PrimeFleet\Support\Database::get(Config::all());
    $entId = (string) $result['entreprise']['id'];
    $essaiJours = (int) Config::get('abonnement.essai_jours', 14);
    $stInit = $pdo->prepare(
        'UPDATE entreprises
         SET abonnement_statut = "essai",
             essai_jusquau = DATE_ADD(NOW(), INTERVAL ? DAY)
         WHERE id = ?'
    );
    $stInit->execute([$essaiJours, $entId]);

    $adresse = $adresseApplication($request);
    Response::successPuis(['confirmation' => true], static function () use ($auth, $result, $nomEntreprise, $adresse): void {
        $auth->envoyerConfirmation(
            (string) $result['utilisateur']['email'],
            (string) $result['utilisateur']['prenom'],
            $nomEntreprise,
            $result['jeton'],
            $adresse,
            MailerService::depuisConfig()
        );
    });
});

$router->register('auth.login', static function (Request $request) use ($buildAuth, $adresseApplication): void {
    $payload = $request->json();
    $email = is_string($payload['email'] ?? null) ? trim((string) $payload['email']) : '';
    $password = is_string($payload['password'] ?? null) ? (string) $payload['password'] : '';
    $resterConnecte = array_key_exists('rester_connecte', $payload) ? (bool) $payload['rester_connecte'] : true;

    if ($email === '' || $password === '') {
        Response::error('INVALID_LOGIN', 'Renseignez votre e-mail et votre mot de passe.', 400, ['champ' => $email === '' ? 'email' : 'password']);
    }

    $auth = $buildAuth();
    try {
        $result = $auth->login($email, $password, $request->ip(), $resterConnecte);
    } catch (\PrimeFleet\Security\AdresseNonConfirmeeException $attente) {
        $auth->renvoyerConfirmation($attente->compte, $adresseApplication($request), MailerService::depuisConfig());
        Response::error('EMAIL_NON_CONFIRME', $attente->getMessage(), 403);
    }

    $ancien = $request->cookie(AuthService::nomCookie());
    if ($ancien !== null && $ancien !== $result['token']) {
        $auth->deconnexion($ancien, $request->ip());
    }

    AuthService::poserCookie($result['token'], $resterConnecte);
    Response::success([
        'utilisateur' => $result['utilisateur'],
        'entreprise' => $result['entreprise'],
        'csrf' => $result['csrf'],
        'i18n' => ['dict' => \PrimeFleet\Support\I18n::dictionnaire()],
    ]);
});

// Mot de passe oublié : même réponse et même durée, que le compte existe ou non.
$router->register('auth.forgot', static function (Request $request) use ($buildAuth, $adresseApplication): void {
    $email = Validator::email($request->json()['email'] ?? null, 'L’adresse e-mail', 190, 'email');
    $auth = $buildAuth();
    $adresse = $adresseApplication($request);

    Response::successPuis(['demande' => true], static function () use ($auth, $email, $adresse, $request): void {
        $auth->demanderNouveauMotDePasse($email, $adresse, $request->ip(), MailerService::depuisConfig());
    });
});

// Sans mot de passe : contrôle du lien (écran 276). Avec : remplacement puis connexion.
$router->register('auth.reset', static function (Request $request) use ($buildAuth): void {
    $payload = $request->json();
    $jeton = is_string($payload['jeton'] ?? null) ? (string) $payload['jeton'] : '';
    $auth = $buildAuth();
    if (!array_key_exists('password', $payload)) {
        Response::success(['email' => $auth->lireLienMotDePasse($jeton)]);
    }

    $password = Validator::password($payload['password'], 'password');
    $email = $auth->reinitialiserMotDePasse($jeton, $password, $request->ip());
    try {
        $result = $auth->login($email, $password, $request->ip());
    } catch (\PrimeFleet\Security\TooManyAttemptsException) {
        // Mot de passe changé, mais connexions temporairement bloquées : retour à la page de connexion.
        Response::success(['connecte' => false]);
    }

    AuthService::poserCookie($result['token'], true);
    Response::success([
        'connecte' => true,
        'utilisateur' => $result['utilisateur'],
        'entreprise' => $result['entreprise'],
        'csrf' => $result['csrf'],
        'i18n' => ['dict' => \PrimeFleet\Support\I18n::dictionnaire()],
    ]);
});

// Lien de confirmation d'adresse : aucune session n'est ouverte, la personne se connecte ensuite.
$router->register('auth.confirm', static function (Request $request) use ($buildAuth): void {
    $jeton = is_string($request->json()['jeton'] ?? null) ? (string) $request->json()['jeton'] : '';
    Response::success(['email' => $buildAuth()->confirmerAdresse($jeton, $request->ip())]);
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
        'consultation' => $sessionCourante['consultation'] ?? null,
        'i18n' => ['dict' => \PrimeFleet\Support\I18n::dictionnaire()],
    ]);
});

$router->register('i18n.dict', static function (): void {
    Response::success(['dict' => \PrimeFleet\Support\I18n::dictionnaire()]);
}, ['GET']);

$router->register('auth.password', static function (Request $request) use ($buildAuth, &$sessionCourante): void {
    if (!is_array($sessionCourante)) {
        Response::error('UNAUTHENTICATED', 'Connectez-vous pour continuer.', 401);
    }

    $payload = $request->json();
    $ancienMdp = is_string($payload['current_password'] ?? null) ? (string) $payload['current_password'] : '';
    $nouveauMdp = is_string($payload['new_password'] ?? null) ? (string) $payload['new_password'] : '';

    if ($ancienMdp === '' || $nouveauMdp === '') {
        Response::error('INVALID_PASSWORD', 'Renseignez le mot de passe actuel et le nouveau mot de passe.', 400, ['champ' => $ancienMdp === '' ? 'current_password' : 'new_password']);
    }

    $rotation = $buildAuth()->changerMotDePasse($sessionCourante, $ancienMdp, $nouveauMdp, $request->ip());
    AuthService::poserCookie($rotation['token'], !empty($rotation['persistante']));

    Response::success([
        'updated' => true,
        'csrf' => $rotation['csrf'],
    ]);
});
