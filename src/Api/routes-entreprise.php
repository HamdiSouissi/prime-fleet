<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\EntreprisesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Security\Validator;
use PrimeFleet\Support\Database;

/**
 * Routes API : réglages de l'entreprise courante (réservé au rôle gestionnaire).
 * Inclus par public/api/index.php.
 */

$router->register('entreprise.get', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new EntreprisesRepository($pdo, $entrepriseId);
    $entreprise = $repo->find();

    if ($entreprise === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    Response::success([
        'entreprise' => [
            'id' => (string) $entreprise['id'],
            'nom' => (string) $entreprise['nom'],
            'siret' => $entreprise['siret'] ?? null,
            'pays' => (string) $entreprise['pays'],
            'langue' => (string) $entreprise['langue'],
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
        ],
    ]);
});

$router->register('entreprise.update', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $nom = Validator::text($payload['nom'] ?? null, 'Le nom de l’entreprise', 120, 2);

    $pdo = Database::get(Config::all());
    $entreprise = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $nom,
        $request
    ): ?array {
        $repo = new EntreprisesRepository($pdo, $entrepriseId);
        $repo->updateNom($nom);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'entreprise_modification', 'entreprise', $entrepriseId, $request->ip());

        return $repo->find();
    });

    if ($entreprise === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    Response::success([
        'entreprise' => [
            'id' => (string) $entreprise['id'],
            'nom' => (string) $entreprise['nom'],
            'siret' => $entreprise['siret'] ?? null,
            'pays' => (string) $entreprise['pays'],
            'langue' => (string) $entreprise['langue'],
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
        ],
    ]);
});
