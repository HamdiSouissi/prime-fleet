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
    $aboRepo = new \PrimeFleet\Repositories\AbonnementsRepository($pdo, $entrepriseId);
    $entreprise = $aboRepo->getEntreprise();

    if ($entreprise === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    Response::success([
        'entreprise' => [
            'id' => (string) $entreprise['id'],
            'nom' => (string) $entreprise['nom'],
            'siret' => $entreprise['siret'] ?? null,
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
            'raisonSociale' => $entreprise['raison_sociale'] ?? null,
            'numeroTva' => $entreprise['numero_tva'] ?? null,
            'adresseFacturation' => $entreprise['adresse_facturation'] ?? null,
            'emailFacturation' => $entreprise['email_facturation'] ?? null,
        ],
    ]);
});

$router->register('entreprise.update', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $nom = Validator::text($payload['nom'] ?? null, 'Le nom de l’entreprise', 120, 2, 'nom');

    $pdo = Database::get(Config::all());
    $aboRepo = new \PrimeFleet\Repositories\AbonnementsRepository($pdo, $entrepriseId);
    $actuelle = $aboRepo->getEntreprise();
    if ($actuelle === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    $fuseau = array_key_exists('fuseau', $payload)
        ? Validator::text($payload['fuseau'], 'Le fuseau horaire', 64, 3, 'fuseau')
        : (string) $actuelle['fuseau'];
    $siretActuel = $actuelle['siret'] ?? null;
    $siret = array_key_exists('siret', $payload)
        ? (Validator::estInchange($payload['siret'], $siretActuel, true) ? ($siretActuel !== null ? (string) $siretActuel : null) : Validator::siret($payload['siret'], 'siret'))
        : $siretActuel;
    $raisonSociale = array_key_exists('raison_sociale', $payload)
        ? Validator::optionalText($payload['raison_sociale'], 'La raison sociale', 160, 'raison_sociale')
        : ($actuelle['raison_sociale'] ?? null);
    $tvaActuelle = $actuelle['numero_tva'] ?? null;
    $numeroTva = array_key_exists('numero_tva', $payload)
        ? (Validator::estInchange($payload['numero_tva'], $tvaActuelle, true) ? ($tvaActuelle !== null ? (string) $tvaActuelle : null) : Validator::numeroTva($payload['numero_tva'], 'numero_tva'))
        : $tvaActuelle;
    $adresseFacturation = array_key_exists('adresse_facturation', $payload)
        ? Validator::optionalText($payload['adresse_facturation'], 'L’adresse de facturation', 255, 'adresse_facturation')
        : ($actuelle['adresse_facturation'] ?? null);
    $emailFacturationActuel = $actuelle['email_facturation'] ?? null;
    $emailFacturation = array_key_exists('email_facturation', $payload)
        ? (trim((string) ($payload['email_facturation'] ?? '')) === ''
            ? null
            : (Validator::estInchange($payload['email_facturation'], $emailFacturationActuel)
                ? (string) $emailFacturationActuel
                : Validator::email($payload['email_facturation'], 'L’e-mail de facturation', 190, 'email_facturation')))
        : $emailFacturationActuel;

    $entreprise = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $nom,
        $fuseau,
        $siret,
        $raisonSociale,
        $numeroTva,
        $adresseFacturation,
        $emailFacturation,
        $request
    ): ?array {
        $repo = new \PrimeFleet\Repositories\AbonnementsRepository($pdo, $entrepriseId);
        $repo->updateFacturation([
            'nom' => $nom,
            'fuseau' => $fuseau,
            'siret' => $siret,
            'raison_sociale' => $raisonSociale,
            'numero_tva' => $numeroTva,
            'adresse_facturation' => $adresseFacturation,
            'email_facturation' => $emailFacturation,
        ]);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'entreprise_modification', 'entreprise', $entrepriseId, $request->ip());

        return $repo->getEntreprise();
    });

    if ($entreprise === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    Response::success([
        'entreprise' => [
            'id' => (string) $entreprise['id'],
            'nom' => (string) $entreprise['nom'],
            'siret' => $entreprise['siret'] ?? null,
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
            'raisonSociale' => $entreprise['raison_sociale'] ?? null,
            'numeroTva' => $entreprise['numero_tva'] ?? null,
            'adresseFacturation' => $entreprise['adresse_facturation'] ?? null,
            'emailFacturation' => $entreprise['email_facturation'] ?? null,
        ],
    ]);
});
