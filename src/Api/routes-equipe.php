<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SessionsRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AuthService;
use PrimeFleet\Support\Database;

/**
 * Routes API : gestion des comptes de l'entreprise (réservé au rôle gestionnaire).
 * Inclus par public/api/index.php.
 */

$router->register('equipe.list', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new UtilisateursRepository($pdo, $entrepriseId);

    $utilisateurs = array_map(
        static fn (array $row): array => [
            'id' => (string) $row['id'],
            'role' => (string) $row['role'],
            'prenom' => (string) $row['prenom'],
            'nom' => (string) $row['nom'],
            'email' => (string) $row['email'],
            'telephone' => $row['telephone'] ?? null,
            'doitChangerMdp' => (int) $row['doit_changer_mdp'] === 1,
            'actif' => (int) $row['actif'] === 1,
            'derniereConnexion' => $row['derniere_connexion'] ?? null,
            'creeLe' => (string) $row['cree_le'],
        ],
        $repo->listAll()
    );

    Response::success(['utilisateurs' => $utilisateurs]);
});

$router->register('equipe.create', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $prenom = Validator::text($payload['prenom'] ?? null, 'Le prénom', 80, 1);
    $nom = Validator::text($payload['nom'] ?? null, 'Le nom', 80, 1);
    $email = Validator::email($payload['email'] ?? null);
    $role = Validator::role($payload['role'] ?? Roles::CONDUCTEUR);
    $telephone = Validator::optionalText($payload['telephone'] ?? null, 'Le téléphone', 30);

    $pdo = Database::get(Config::all());
    if (UtilisateursRepository::emailExiste($pdo, $email)) {
        Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409);
    }

    $motDePasseTemporaire = AuthService::genererMotDePasseTemporaire(12);
    $passwordHash = password_hash($motDePasseTemporaire, PASSWORD_DEFAULT);

    try {
        $user = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $role,
            $prenom,
            $nom,
            $email,
            $passwordHash,
            $telephone,
            $request
        ): array {
            $repo = new UtilisateursRepository($pdo, $entrepriseId);
            $created = $repo->create($role, $prenom, $nom, $email, $passwordHash, true, $telephone);

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'compte_creation', 'utilisateur', (string) $created['id'], $request->ip());

            return $created;
        });
    } catch (\PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409);
        }
        throw $error;
    }

    Response::success([
        'utilisateur' => [
            'id' => (string) $user['id'],
            'role' => (string) $user['role'],
            'prenom' => (string) $user['prenom'],
            'nom' => (string) $user['nom'],
            'email' => (string) $user['email'],
            'telephone' => $user['telephone'] ?? null,
            'doitChangerMdp' => true,
            'actif' => true,
            'derniereConnexion' => null,
        ],
        // Affiché une seule fois au gestionnaire tant que les e-mails ne sont pas en place (phase 3).
        'mot_de_passe_temporaire' => $motDePasseTemporaire,
    ], 201);
});

$router->register('equipe.disable', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $targetId = Validator::uuid($payload['id'] ?? null, 'L’identifiant du compte');

    if (hash_equals($acteurId, $targetId)) {
        Response::error('SELF_DISABLE_FORBIDDEN', 'Vous ne pouvez pas désactiver votre propre compte.', 400);
    }

    $pdo = Database::get(Config::all());

    $outcome = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $targetId, $request): string {
        $users = new UtilisateursRepository($pdo, $entrepriseId);
        $target = $users->findById($targetId);
        if ($target === null) {
            return 'not_found';
        }

        if ((int) $target['actif'] === 0) {
            return 'ok';
        }

        if ((string) $target['role'] === Roles::GESTIONNAIRE && $users->countActiveManagersForUpdate() <= 1) {
            return 'last_manager';
        }

        $users->setActif($targetId, false);

        $sessions = new SessionsRepository($pdo, $entrepriseId);
        $sessions->deleteAllForUser($targetId);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'compte_desactivation', 'utilisateur', $targetId, $request->ip());

        return 'ok';
    });

    if ($outcome === 'not_found') {
        Response::error('NOT_FOUND', 'Compte introuvable.', 404);
    }
    if ($outcome === 'last_manager') {
        Response::error('LAST_MANAGER', 'Impossible de désactiver le dernier gestionnaire actif.', 400);
    }

    Response::success(['id' => $targetId, 'actif' => false]);
});

$router->register('equipe.enable', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $targetId = Validator::uuid($payload['id'] ?? null, 'L’identifiant du compte');

    $pdo = Database::get(Config::all());
    $repo = new UtilisateursRepository($pdo, $entrepriseId);
    $target = $repo->findById($targetId);
    if ($target === null) {
        Response::error('NOT_FOUND', 'Compte introuvable.', 404);
    }

    if ((int) $target['actif'] === 1) {
        Response::success(['id' => $targetId, 'actif' => true]);
    }

    Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $targetId, $request): void {
        $users = new UtilisateursRepository($pdo, $entrepriseId);
        $users->setActif($targetId, true);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'compte_reactivation', 'utilisateur', $targetId, $request->ip());
    });

    Response::success(['id' => $targetId, 'actif' => true]);
});

$router->register('equipe.reset_password', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $targetId = Validator::uuid($payload['id'] ?? null, 'L’identifiant du compte');

    if (hash_equals($acteurId, $targetId)) {
        Response::error(
            'SELF_RESET_FORBIDDEN',
            'Utilisez « Changer mon mot de passe » pour modifier votre propre mot de passe.',
            400
        );
    }

    $pdo = Database::get(Config::all());
    $repo = new UtilisateursRepository($pdo, $entrepriseId);
    $target = $repo->findById($targetId);
    if ($target === null) {
        Response::error('NOT_FOUND', 'Compte introuvable.', 404);
    }

    $motDePasseTemporaire = AuthService::genererMotDePasseTemporaire(12);
    $passwordHash = password_hash($motDePasseTemporaire, PASSWORD_DEFAULT);

    Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $targetId,
        $passwordHash,
        $request
    ): void {
        $users = new UtilisateursRepository($pdo, $entrepriseId);
        $users->updatePassword($targetId, $passwordHash, true);

        $sessions = new SessionsRepository($pdo, $entrepriseId);
        $sessions->deleteAllForUser($targetId);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer(
            $acteurId,
            'compte_reinitialisation_mdp',
            'utilisateur',
            $targetId,
            $request->ip()
        );
    });

    Response::success([
        'id' => $targetId,
        'mot_de_passe_temporaire' => $motDePasseTemporaire,
    ]);
});
