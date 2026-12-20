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
            'pays' => (string) $entreprise['pays'],
            'langue' => (string) $entreprise['langue'],
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
            'raisonSociale' => $entreprise['raison_sociale'] ?? null,
            'codiceFiscale' => $entreprise['codice_fiscale'] ?? null,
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
    $nom = Validator::text($payload['nom'] ?? null, 'Le nom de l’entreprise', 120, 2);

    $pdo = Database::get(Config::all());
    $aboRepo = new \PrimeFleet\Repositories\AbonnementsRepository($pdo, $entrepriseId);
    $actuelle = $aboRepo->getEntreprise();
    if ($actuelle === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    $pays = array_key_exists('pays', $payload)
        ? Validator::enum(strtoupper((string) $payload['pays']), ['FR', 'IT'], 'Le pays')
        : (string) $actuelle['pays'];
    $langue = array_key_exists('langue', $payload)
        ? Validator::enum(strtolower((string) $payload['langue']), ['fr', 'it'], 'La langue')
        : (string) $actuelle['langue'];
    $fuseau = array_key_exists('fuseau', $payload)
        ? Validator::text($payload['fuseau'], 'Le fuseau horaire', 64, 3)
        : (string) $actuelle['fuseau'];
    $siret = array_key_exists('siret', $payload)
        ? Validator::optionalText($payload['siret'], 'Le SIRET / Partita IVA', 20)
        : ($actuelle['siret'] ?? null);
    $raisonSociale = array_key_exists('raison_sociale', $payload)
        ? Validator::optionalText($payload['raison_sociale'], 'La raison sociale', 160)
        : ($actuelle['raison_sociale'] ?? null);
    $codiceFiscale = array_key_exists('codice_fiscale', $payload)
        ? Validator::optionalText($payload['codice_fiscale'], 'Le Codice fiscale', 20)
        : ($actuelle['codice_fiscale'] ?? null);
    $numeroTva = array_key_exists('numero_tva', $payload)
        ? Validator::optionalText($payload['numero_tva'], 'Le numéro de TVA', 32)
        : ($actuelle['numero_tva'] ?? null);
    $adresseFacturation = array_key_exists('adresse_facturation', $payload)
        ? Validator::optionalText($payload['adresse_facturation'], 'L’adresse de facturation', 255)
        : ($actuelle['adresse_facturation'] ?? null);
    $emailFacturation = array_key_exists('email_facturation', $payload)
        ? (trim((string) ($payload['email_facturation'] ?? '')) === '' ? null : Validator::email($payload['email_facturation'], 'L’e-mail de facturation'))
        : ($actuelle['email_facturation'] ?? null);

    $entreprise = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $nom,
        $pays,
        $langue,
        $fuseau,
        $siret,
        $raisonSociale,
        $codiceFiscale,
        $numeroTva,
        $adresseFacturation,
        $emailFacturation,
        $request
    ): ?array {
        $repo = new \PrimeFleet\Repositories\AbonnementsRepository($pdo, $entrepriseId);
        $repo->updateFacturation([
            'nom' => $nom,
            'pays' => $pays,
            'langue' => $langue,
            'fuseau' => $fuseau,
            'siret' => $siret,
            'raison_sociale' => $raisonSociale,
            'codice_fiscale' => $codiceFiscale,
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
            'pays' => (string) $entreprise['pays'],
            'langue' => (string) $entreprise['langue'],
            'fuseau' => (string) $entreprise['fuseau'],
            'statut' => (string) $entreprise['statut'],
            'raisonSociale' => $entreprise['raison_sociale'] ?? null,
            'codiceFiscale' => $entreprise['codice_fiscale'] ?? null,
            'numeroTva' => $entreprise['numero_tva'] ?? null,
            'adresseFacturation' => $entreprise['adresse_facturation'] ?? null,
            'emailFacturation' => $entreprise['email_facturation'] ?? null,
        ],
    ]);
});
