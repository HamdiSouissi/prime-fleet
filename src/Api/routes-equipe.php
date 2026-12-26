<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\DemandesMotDePasseRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SessionsRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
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
    $affectationsRepo = new AffectationsRepository($pdo, $entrepriseId);
    $qualificationsRepo = new QualificationsRepository($pdo, $entrepriseId);

    $openByConducteur = $affectationsRepo->mapOpenByConducteur();
    $qualsByConducteur = $qualificationsRepo->listForEntreprise();

    $utilisateurs = array_map(
        static function (array $row) use ($openByConducteur, $qualsByConducteur): array {
            $id = (string) $row['id'];
            $open = $openByConducteur[$id] ?? null;
            $quals = array_map(
                static fn (array $q): array => [
                    'id' => (string) $q['id'],
                    'type' => (string) $q['type'],
                    'dateObtention' => $q['date_obtention'] !== null ? (string) $q['date_obtention'] : null,
                    'dateExpiration' => $q['date_expiration'] !== null ? (string) $q['date_expiration'] : null,
                ],
                $qualsByConducteur[$id] ?? []
            );

            return [
                'id' => $id,
                'role' => (string) $row['role'],
                'prenom' => (string) $row['prenom'],
                'nom' => (string) $row['nom'],
                'email' => (string) $row['email'],
                'telephone' => $row['telephone'] ?? null,
                'doitChangerMdp' => (int) $row['doit_changer_mdp'] === 1,
                'actif' => (int) $row['actif'] === 1,
                'disponibilite' => (string) ($row['disponibilite'] ?? 'active'),
                'vehiculeActuel' => $open !== null ? [
                    'id' => (string) $open['vehicule_id'],
                    'affectationId' => (string) $open['affectation_id'],
                    'marque' => (string) $open['marque'],
                    'modele' => (string) $open['modele'],
                    'version' => $open['version'] !== null ? (string) $open['version'] : null,
                    'plaque' => (string) $open['plaque'],
                    'paysPlaque' => (string) $open['pays_plaque'],
                    'departement' => $open['departement'] ?? null,
                    'categorie' => $open['categorie'] ?? null,
                    'statut' => (string) $open['statut'],
                    'depuis' => (string) $open['debut'],
                ] : null,
                'qualifications' => $quals,
                'derniereConnexion' => $row['derniere_connexion'] ?? null,
                'creeLe' => (string) $row['cree_le'],
            ];
        },
        $repo->listAll()
    );

    Response::success(['utilisateurs' => $utilisateurs]);
});

$router->register('equipe.create', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $prenom = Validator::nomPersonne($payload['prenom'] ?? null, 'Le prénom', 80, true, 'prenom');
    $nom = Validator::nomPersonne($payload['nom'] ?? null, 'Le nom', 80, true, 'nom');
    $email = Validator::email($payload['email'] ?? null, 'L’adresse e-mail', 190, 'email');
    $role = Validator::role($payload['role'] ?? Roles::CONDUCTEUR, 'role');
    $telephone = Validator::telephone($payload['telephone'] ?? null, 'Le téléphone', 'telephone');

    $rawVehiculeId = $payload['vehicule_id'] ?? null;
    $vehiculeId = null;
    if ($rawVehiculeId !== null && $rawVehiculeId !== '') {
        if ($role !== Roles::CONDUCTEUR) {
            throw new \InvalidArgumentException('Seul un conducteur peut recevoir un véhicule affecté.');
        }
        $vehiculeId = Validator::uuid($rawVehiculeId, 'L’identifiant du véhicule');
    }

    $pdo = Database::get(Config::all());
    if (UtilisateursRepository::emailExiste($pdo, $email)) {
        Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409, ['champ' => 'email']);
    }

    $motDePasseTemporaire = AuthService::genererMotDePasseTemporaire(12);
    $passwordHash = password_hash($motDePasseTemporaire, PASSWORD_DEFAULT);

    try {
        $result = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $role,
            $prenom,
            $nom,
            $email,
            $passwordHash,
            $telephone,
            $vehiculeId,
            $request
        ): array {
            $repo = new UtilisateursRepository($pdo, $entrepriseId);
            $created = $repo->create($role, $prenom, $nom, $email, $passwordHash, true, $telephone);

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'compte_creation', 'utilisateur', (string) $created['id'], $request->ip());

            $vehiculeActuel = null;
            if ($vehiculeId !== null) {
                $vehiculesRepo = new VehiculesRepository($pdo, $entrepriseId);
                $vehicule = $vehiculesRepo->findByIdForUpdate($vehiculeId);
                if ($vehicule === null || $vehicule['archive_le'] !== null) {
                    throw new \DomainException('Véhicule introuvable ou archivé.');
                }

                $affectationsRepo = new AffectationsRepository($pdo, $entrepriseId);
                if ($affectationsRepo->findOpenForVehicule($vehiculeId) !== null) {
                    throw new \DomainException('Ce véhicule est déjà affecté à un autre conducteur.');
                }

                $debut = date('Y-m-d');
                $assign = $affectationsRepo->assign($vehiculeId, (string) $created['id'], $debut, $acteurId);
                $audit->enregistrer(
                    $acteurId,
                    'affectation_creation',
                    'affectation',
                    (string) $assign['affectation']['id'],
                    $request->ip()
                );

                $vehiculeActuel = [
                    'id' => (string) $vehicule['id'],
                    'affectationId' => (string) $assign['affectation']['id'],
                    'marque' => (string) $vehicule['marque'],
                    'modele' => (string) $vehicule['modele'],
                    'version' => $vehicule['version'] !== null ? (string) $vehicule['version'] : null,
                    'plaque' => (string) $vehicule['plaque'],
                    'paysPlaque' => (string) $vehicule['pays_plaque'],
                    'departement' => $vehicule['departement'] ?? null,
                    'statut' => (string) $vehicule['statut'],
                    'depuis' => $debut,
                ];
            }

            return ['user' => $created, 'vehiculeActuel' => $vehiculeActuel];
        });
    } catch (\PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409, ['champ' => 'email']);
        }
        throw $error;
    }

    $user = $result['user'];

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
            'disponibilite' => 'active',
            'vehiculeActuel' => $result['vehiculeActuel'],
            'qualifications' => [],
            'derniereConnexion' => null,
        ],
        // Affiché une seule fois au gestionnaire tant que les e-mails ne sont pas en place (phase 3).
        'mot_de_passe_temporaire' => $motDePasseTemporaire,
    ], 201);
});

$router->register('equipe.update', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $targetId = Validator::uuid($payload['id'] ?? null, 'L’identifiant du compte');

    $pdo = Database::get(Config::all());
    $users = new UtilisateursRepository($pdo, $entrepriseId);
    $existing = $users->findById($targetId);
    if ($existing === null) {
        Response::error('NOT_FOUND', 'Compte introuvable.', 404);
    }

    $prenom = array_key_exists('prenom', $payload)
        ? (Validator::estInchange($payload['prenom'], $existing['prenom']) ? (string) $existing['prenom'] : (string) Validator::nomPersonne($payload['prenom'], 'Le prénom', 80, true, 'prenom'))
        : (string) $existing['prenom'];
    $nom = array_key_exists('nom', $payload)
        ? (Validator::estInchange($payload['nom'], $existing['nom']) ? (string) $existing['nom'] : (string) Validator::nomPersonne($payload['nom'], 'Le nom', 80, true, 'nom'))
        : (string) $existing['nom'];
    $telephone = array_key_exists('telephone', $payload)
        ? (Validator::estInchange($payload['telephone'], $existing['telephone'], true) ? ($existing['telephone'] !== null ? (string) $existing['telephone'] : null) : Validator::telephone($payload['telephone'], 'Le téléphone', 'telephone'))
        : ($existing['telephone'] !== null ? (string) $existing['telephone'] : null);
    $email = (string) $existing['email'];
    $emailChange = false;
    if (array_key_exists('email', $payload)) {
        if (!Validator::estInchange($payload['email'], $email)) {
            $nouvelEmail = Validator::email($payload['email'], 'L’adresse e-mail', 190, 'email');
            if ($nouvelEmail !== mb_strtolower($email, 'UTF-8')) {
                // L'adresse sert à se connecter : un gestionnaire ne change que celle d'un conducteur.
                if ((string) $existing['role'] !== Roles::CONDUCTEUR) {
                    Response::error('FORBIDDEN', 'L’adresse e-mail de ce compte ne peut pas être modifiée ici.', 403, ['champ' => 'email']);
                }
                if (UtilisateursRepository::emailExiste($pdo, $nouvelEmail)) {
                    Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409, ['champ' => 'email']);
                }
                $email = $nouvelEmail;
                $emailChange = true;
            }
        }
    }
    $disponibilite = array_key_exists('disponibilite', $payload)
        ? Validator::enum($payload['disponibilite'], ['active', 'conge'], 'La disponibilité', 'disponibilite')
        : (string) ($existing['disponibilite'] ?? 'active');

    $champsDesignation = ['date_naissance', 'lieu_naissance', 'adresse_postale', 'permis_numero', 'permis_delivre_le', 'permis_autorite'];
    $modifieDesignation = false;
    foreach ($champsDesignation as $champ) {
        if (array_key_exists($champ, $payload)) {
            $modifieDesignation = true;
            break;
        }
    }
    $infosDesignation = null;
    if ($modifieDesignation) {
        $actuelsDes = $users->findInfosDesignation($targetId) ?? [];
        $dnActuelle = $actuelsDes['dateNaissance'] ?? null;
        $dateNaissance = array_key_exists('date_naissance', $payload)
            ? (Validator::estInchange($payload['date_naissance'], $dnActuelle) ? $dnActuelle : Validator::dateNaissance($payload['date_naissance'], 'date_naissance'))
            : $dnActuelle;
        $lnActuel = $actuelsDes['lieuNaissance'] ?? null;
        $lieuNaissance = array_key_exists('lieu_naissance', $payload)
            ? (Validator::estInchange($payload['lieu_naissance'], $lnActuel) ? $lnActuel : Validator::nomPersonne($payload['lieu_naissance'], 'Le lieu de naissance', 120, false, 'lieu_naissance'))
            : $lnActuel;
        $pdActuel = $actuelsDes['permisDelivreLe'] ?? null;
        $permisDelivreLe = array_key_exists('permis_delivre_le', $payload)
            ? (Validator::estInchange($payload['permis_delivre_le'], $pdActuel) ? $pdActuel : Validator::dateDelivrancePermis($payload['permis_delivre_le'], is_string($dateNaissance) ? $dateNaissance : null, 'permis_delivre_le'))
            : $pdActuel;
        $infosDesignation = [
            'date_naissance' => $dateNaissance,
            'lieu_naissance' => $lieuNaissance,
            'adresse_postale' => array_key_exists('adresse_postale', $payload)
                ? Validator::optionalText($payload['adresse_postale'], 'L’adresse postale', 255, 'adresse_postale')
                : ($actuelsDes['adressePostale'] ?? null),
            'permis_numero' => array_key_exists('permis_numero', $payload)
                ? Validator::optionalText($payload['permis_numero'], 'Le numéro de permis', 40, 'permis_numero')
                : ($actuelsDes['permisNumero'] ?? null),
            'permis_delivre_le' => $permisDelivreLe,
            'permis_autorite' => array_key_exists('permis_autorite', $payload)
                ? Validator::optionalText($payload['permis_autorite'], 'L’autorité de délivrance', 120, 'permis_autorite')
                : ($actuelsDes['permisAutorite'] ?? null),
        ];
    }

    try {
        $updated = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $targetId,
            $prenom,
            $nom,
            $telephone,
            $disponibilite,
            $infosDesignation,
            $email,
            $emailChange,
            $request
        ): array {
            $repo = new UtilisateursRepository($pdo, $entrepriseId);
            $repo->updateProfile($targetId, $prenom, $nom, $telephone, $disponibilite);
            if ($infosDesignation !== null) {
                $repo->updateInfosDesignation($targetId, $infosDesignation);
            }
            if ($emailChange) {
                $repo->updateEmail($targetId, $email);
                (new DemandesMotDePasseRepository($pdo, $entrepriseId))->fermerToutes($targetId);
            }

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'compte_modification', 'utilisateur', $targetId, $request->ip());

            return $repo->findById($targetId) ?? [];
        });
    } catch (\PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('EMAIL_TAKEN', 'Cette adresse e-mail est déjà utilisée.', 409, ['champ' => 'email']);
        }
        throw $error;
    }

    Response::success([
        'utilisateur' => [
            'id' => (string) $updated['id'],
            'role' => (string) $updated['role'],
            'prenom' => (string) $updated['prenom'],
            'nom' => (string) $updated['nom'],
            'email' => (string) $updated['email'],
            'telephone' => $updated['telephone'] ?? null,
            'doitChangerMdp' => (int) $updated['doit_changer_mdp'] === 1,
            'actif' => (int) $updated['actif'] === 1,
            'disponibilite' => (string) ($updated['disponibilite'] ?? 'active'),
            'derniereConnexion' => $updated['derniere_connexion'] ?? null,
        ],
    ]);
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

        $affectations = new AffectationsRepository($pdo, $entrepriseId);
        $closed = $affectations->closeOpenForConducteur($targetId, date('Y-m-d'));

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        if ($closed !== null) {
            $audit->enregistrer($acteurId, 'affectation_cloture', 'affectation', (string) $closed['id'], $request->ip());
        }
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
    // Un gestionnaire ne prend pas la main sur un autre : celui-ci passe par « Mot de passe oublié ».
    if ((string) $target['role'] !== Roles::CONDUCTEUR) {
        Response::error('FORBIDDEN', 'Le mot de passe de ce compte ne peut pas être réinitialisé ici.', 403);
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
