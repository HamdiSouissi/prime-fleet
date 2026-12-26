<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Support\Database;

/**
 * Routes API : qualifications des conducteurs et affectations datées véhicule <-> conducteur.
 * Inclus par public/api/index.php.
 */

$typesQualification = [
    'permis_B',
    'permis_C',
    'permis_CE',
    'permis_D',
    'visite_medicale',
    'fco',
    'carte_conducteur',
    'adr',
    'caces',
];

$router->register('qualifications.list', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = Validator::uuid($request->query('conducteur_id'), 'L’identifiant du conducteur');

    $pdo = Database::get(Config::all());
    $users = new UtilisateursRepository($pdo, $entrepriseId);
    $conducteur = $users->findById($conducteurId);
    if ($conducteur === null || (string) $conducteur['role'] !== Roles::CONDUCTEUR) {
        Response::error('NOT_FOUND', 'Conducteur introuvable ou désactivé.', 404);
    }

    $repo = new QualificationsRepository($pdo, $entrepriseId);
    $qualifications = array_map(
        static fn (array $q): array => [
            'id' => (string) $q['id'],
            'conducteurId' => (string) $q['conducteur_id'],
            'type' => (string) $q['type'],
            'dateObtention' => $q['date_obtention'] !== null ? (string) $q['date_obtention'] : null,
            'dateExpiration' => $q['date_expiration'] !== null ? (string) $q['date_expiration'] : null,
        ],
        $repo->listForConducteur($conducteurId)
    );

    Response::success(['qualifications' => $qualifications]);
}, ['GET']);

$router->register('qualifications.save', static function (Request $request) use (
    &$sessionCourante,
    $typesQualification
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $conducteurId = Validator::uuid($payload['conducteur_id'] ?? null, 'L’identifiant du conducteur');
    $type = Validator::enum($payload['type'] ?? null, $typesQualification, 'Le type de qualification');
    $dateObtention = Validator::optionalDate($payload['date_obtention'] ?? null, 'La date d’obtention', 'date_obtention');
    $dateExpiration = Validator::optionalDate($payload['date_expiration'] ?? null, 'La date d’expiration', 'date_expiration');

    if ($dateObtention !== null && $dateObtention > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_obtention');
    }
    if ($dateObtention !== null && $dateExpiration !== null && $dateExpiration <= $dateObtention) {
        Validator::fail('La date d’expiration doit suivre la date d’obtention.', 'date_expiration');
    }

    $pdo = Database::get(Config::all());
    $users = new UtilisateursRepository($pdo, $entrepriseId);
    $conducteur = $users->findById($conducteurId);
    if ($conducteur === null || (string) $conducteur['role'] !== Roles::CONDUCTEUR || (int) $conducteur['actif'] !== 1) {
        Response::error('NOT_FOUND', 'Conducteur introuvable ou désactivé.', 404);
    }

    $saved = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $conducteurId,
        $type,
        $dateObtention,
        $dateExpiration,
        $request
    ): array {
        $repo = new QualificationsRepository($pdo, $entrepriseId);
        $row = $repo->save($conducteurId, $type, $dateObtention, $dateExpiration);
        // L'expiration d'une qualification est suivie comme une échéance du conducteur.
        (new EcheancesRepository($pdo, $entrepriseId))->synchroniserQualification((string) $row['id'], $acteurId);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'qualification_enregistrement', 'qualification', (string) $row['id'], $request->ip());

        return $row;
    });

    Response::success([
        'qualification' => [
            'id' => (string) $saved['id'],
            'conducteurId' => (string) $saved['conducteur_id'],
            'type' => (string) $saved['type'],
            'dateObtention' => $saved['date_obtention'] !== null ? (string) $saved['date_obtention'] : null,
            'dateExpiration' => $saved['date_expiration'] !== null ? (string) $saved['date_expiration'] : null,
        ],
    ]);
});

$router->register('qualifications.delete', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de la qualification');

    $pdo = Database::get(Config::all());

    $found = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $request): bool {
        $repo = new QualificationsRepository($pdo, $entrepriseId);
        if ($repo->findById($id) === null) {
            return false;
        }
        (new EcheancesRepository($pdo, $entrepriseId))->annulerParQualification($id);
        $repo->delete($id);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'qualification_suppression', 'qualification', $id, $request->ip());

        return true;
    });

    if (!$found) {
        Response::error('NOT_FOUND', 'Qualification introuvable.', 404);
    }

    Response::success(['id' => $id, 'supprime' => true]);
});

$router->register('affectations.assign', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $vehiculeId = Validator::uuid($payload['vehicule_id'] ?? null, 'L’identifiant du véhicule');
    $conducteurId = Validator::uuid($payload['conducteur_id'] ?? null, 'L’identifiant du conducteur');
    $debut = Validator::date($payload['debut'] ?? date('Y-m-d'), 'La date de début');

    $pdo = Database::get(Config::all());

    $result = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $vehiculeId,
        $conducteurId,
        $debut,
        $request
    ): array {
        $repo = new AffectationsRepository($pdo, $entrepriseId);
        $assign = $repo->assign($vehiculeId, $conducteurId, $debut, $acteurId);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        foreach ($assign['cloturees'] as $closedId) {
            $audit->enregistrer($acteurId, 'affectation_cloture', 'affectation', $closedId, $request->ip());
        }
        $audit->enregistrer(
            $acteurId,
            'affectation_creation',
            'affectation',
            (string) $assign['affectation']['id'],
            $request->ip()
        );

        return $assign;
    });

    Response::success([
        'affectation' => [
            'id' => (string) $result['affectation']['id'],
            'vehiculeId' => (string) $result['affectation']['vehicule_id'],
            'conducteurId' => (string) $result['affectation']['conducteur_id'],
            'debut' => (string) $result['affectation']['debut'],
            'fin' => null,
        ],
        'cloturees' => $result['cloturees'],
    ], 201);
});

$router->register('affectations.end', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de l’affectation');
    $fin = Validator::date($payload['fin'] ?? date('Y-m-d'), 'La date de fin');

    $pdo = Database::get(Config::all());

    $closed = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $id,
        $fin,
        $request
    ): array {
        $repo = new AffectationsRepository($pdo, $entrepriseId);
        $row = $repo->end($id, $fin);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'affectation_cloture', 'affectation', $id, $request->ip());

        return $row;
    });

    Response::success([
        'affectation' => [
            'id' => (string) $closed['id'],
            'vehiculeId' => (string) $closed['vehicule_id'],
            'conducteurId' => (string) $closed['conducteur_id'],
            'debut' => (string) $closed['debut'],
            'fin' => (string) $closed['fin'],
        ],
    ]);
});

$router->register('affectations.history', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $rawVehicule = $request->query('vehicule_id');
    $rawConducteur = $request->query('conducteur_id');

    $hasVehicule = is_string($rawVehicule) && $rawVehicule !== '';
    $hasConducteur = is_string($rawConducteur) && $rawConducteur !== '';
    if ($hasVehicule === $hasConducteur) {
        throw new \InvalidArgumentException('Précisez soit vehicule_id soit conducteur_id.');
    }

    $pdo = Database::get(Config::all());
    $repo = new AffectationsRepository($pdo, $entrepriseId);

    if ($hasVehicule) {
        $vehiculeId = Validator::uuid($rawVehicule, 'L’identifiant du véhicule');
        $vehicules = new VehiculesRepository($pdo, $entrepriseId);
        if ($vehicules->findById($vehiculeId) === null) {
            Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
        }

        $historique = array_map(
            static fn (array $item): array => [
                'id' => (string) $item['id'],
                'vehiculeId' => (string) $item['vehicule_id'],
                'conducteurId' => (string) $item['conducteur_id'],
                'prenom' => (string) $item['conducteur_prenom'],
                'nom' => (string) $item['conducteur_nom'],
                'email' => (string) $item['conducteur_email'],
                'debut' => (string) $item['debut'],
                'fin' => $item['fin'] !== null ? (string) $item['fin'] : null,
            ],
            $repo->historyByVehicule($vehiculeId)
        );
    } else {
        $conducteurId = Validator::uuid($rawConducteur, 'L’identifiant du conducteur');
        $users = new UtilisateursRepository($pdo, $entrepriseId);
        if ($users->findById($conducteurId) === null) {
            Response::error('NOT_FOUND', 'Conducteur introuvable.', 404);
        }

        $historique = array_map(
            static fn (array $item): array => [
                'id' => (string) $item['id'],
                'vehiculeId' => (string) $item['vehicule_id'],
                'conducteurId' => (string) $item['conducteur_id'],
                'marque' => (string) $item['vehicule_marque'],
                'modele' => (string) $item['vehicule_modele'],
                'version' => $item['vehicule_version'] !== null ? (string) $item['vehicule_version'] : null,
                'plaque' => (string) $item['vehicule_plaque'],
                'paysPlaque' => (string) $item['vehicule_pays_plaque'],
                'departement' => $item['vehicule_departement'] ?? null,
                'categorie' => $item['vehicule_categorie'] ?? null,
                'debut' => (string) $item['debut'],
                'fin' => $item['fin'] !== null ? (string) $item['fin'] : null,
            ],
            $repo->historyByConducteur($conducteurId)
        );
    }

    Response::success(['affectations' => $historique]);
}, ['GET']);
