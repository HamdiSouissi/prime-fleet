<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\VehiculesPhotosRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\LecturePhotoVehiculeService;
use PrimeFleet\Support\Database;

/**
 * Routes API : gestion des véhicules et vue conducteur « Mon véhicule ».
 * Inclus par public/api/index.php.
 */

$formatVehicule = static function (array $row): array {
    $vehicule = [
        'id' => (string) $row['id'],
        'marque' => (string) $row['marque'],
        'modele' => (string) $row['modele'],
        'version' => $row['version'] !== null ? (string) $row['version'] : null,
        'numeroSerie' => ($row['numero_serie'] ?? null) !== null ? (string) $row['numero_serie'] : null,
        'plaque' => (string) $row['plaque'],
        'paysPlaque' => (string) $row['pays_plaque'],
        'departement' => $row['departement'] ?? null,
        'categorie' => (string) $row['categorie'],
        'energie' => (string) $row['energie'],
        'annee' => $row['annee'] !== null ? (int) $row['annee'] : null,
        'puissanceCh' => $row['puissance_ch'] !== null ? (int) $row['puissance_ch'] : null,
        'kilometrage' => (int) $row['kilometrage'],
        'dateReleveKm' => $row['date_releve_km'] !== null ? (string) $row['date_releve_km'] : null,
        'statut' => (string) $row['statut'],
        'archiveLe' => $row['archive_le'] !== null ? (string) $row['archive_le'] : null,
        'photoId' => ($row['photo_id'] ?? null) !== null ? (string) $row['photo_id'] : null,
        'creeLe' => isset($row['cree_le']) ? (string) $row['cree_le'] : null,
        'misAJourLe' => isset($row['mis_a_jour_le']) ? (string) $row['mis_a_jour_le'] : null,
    ];

    if (array_key_exists('conducteur_id', $row)) {
        $vehicule['conducteur'] = $row['conducteur_id'] !== null ? [
            'id' => (string) $row['conducteur_id'],
            'prenom' => (string) $row['conducteur_prenom'],
            'nom' => (string) $row['conducteur_nom'],
            'affectationId' => $row['affectation_id'] !== null ? (string) $row['affectation_id'] : null,
            'depuis' => $row['affectation_debut'] !== null ? (string) $row['affectation_debut'] : null,
        ] : null;
    }

    return $vehicule;
};

$formatDocumentPublic = static function (array $row): array {
    return [
        'id' => (string) $row['id'],
        'cibleType' => (string) $row['cible_type'],
        'cibleId' => (string) $row['cible_id'],
        'type' => (string) $row['type'],
        'nomAffiche' => (string) $row['nom_affiche'],
        'mime' => (string) $row['mime'],
        'taille' => (int) $row['taille'],
        'sha256' => (string) $row['sha256'],
        'dateExpiration' => $row['date_expiration'] !== null ? (string) $row['date_expiration'] : null,
        'aMiniature' => (int) ($row['a_miniature'] ?? 0) === 1,
        'ajoutePar' => isset($row['cree_par_prenom']) && $row['cree_par_prenom'] !== null ? (string) $row['cree_par_prenom'] : null,
        'creeLe' => (string) $row['cree_le'],
    ];
};

$categoriesVehicule = ['utilitaire', 'voiture', 'poids_lourd'];
$energiesVehicule = ['diesel', 'essence', 'electrique', 'hybride', 'gpl', 'gnv'];
$statutsVehicule = ['en_service', 'en_atelier'];
$filtresVehicule = ['tous', 'en_service', 'en_atelier', 'sans_conducteur', 'archives', 'anomalies_ouvertes', 'km_a_verifier', 'sans_saisie'];

/**
 * Refuse une plaque appartenant à un véhicule archivé tant que le gestionnaire n'a pas confirmé
 * qu'il crée bien un autre véhicule (indicateur plaque_archivee_acceptee), et propose la restauration.
 */
$verifierPlaqueArchivee = static function (VehiculesRepository $repo, string $plaque, bool $acceptee, ?string $sauf = null): void {
    if ($acceptee) {
        return;
    }
    $trouve = $repo->findByPlaque($plaque);
    if ($trouve !== null && $trouve['archive_le'] !== null && (string) $trouve['id'] !== $sauf) {
        Response::error(
            'PLAQUE_ARCHIVED',
            'Cette plaque appartient à un véhicule archivé. Restaurez-le ou confirmez la création d’un nouveau véhicule.',
            409,
            [
                'vehiculeId' => (string) $trouve['id'],
                'marque' => (string) $trouve['marque'],
                'modele' => (string) $trouve['modele'],
                'archiveLe' => (string) $trouve['archive_le'],
            ]
        );
    }
};

/** Véhicule actif qui porte déjà la plaque d'un véhicule archivé (restauration impossible), sinon null. */
$plaqueReprise = static function (VehiculesRepository $repo, array $archive): ?array {
    $autre = $repo->findActifParPlaque((string) $archive['plaque'], (string) $archive['id']);

    return $autre === null ? null : [
        'vehiculeId' => (string) $autre['id'],
        'marque' => (string) $autre['marque'],
        'modele' => (string) $autre['modele'],
        'creeLe' => (string) $autre['cree_le'],
    ];
};

$router->register('vehicules.list', static function (Request $request) use (
    &$sessionCourante,
    $formatVehicule,
    $plaqueReprise,
    $categoriesVehicule,
    $filtresVehicule
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $rawFiltre = $request->query('filtre');
    $filtre = is_string($rawFiltre) && $rawFiltre !== ''
        ? Validator::enum($rawFiltre, $filtresVehicule, 'Le filtre')
        : 'tous';

    $rawCategorie = $request->query('categorie');
    $categorie = is_string($rawCategorie) && $rawCategorie !== ''
        ? Validator::enum($rawCategorie, $categoriesVehicule, 'La catégorie')
        : null;

    $rawRecherche = $request->query('q');
    $recherche = is_string($rawRecherche) ? mb_substr(trim($rawRecherche), 0, 80, 'UTF-8') : null;

    $pdo = Database::get(Config::all());
    $repo = new VehiculesRepository($pdo, $entrepriseId);

    $vehicules = array_map($formatVehicule, $repo->listFiltered($filtre, $categorie, $recherche));
    $compteurs = $repo->counts();

    // Prochaine échéance de chaque véhicule : la plus urgente (en retard d'abord, puis la plus proche).
    if ($filtre !== 'archives') {
        $aujourdhui = new DateTimeImmutable('today');
        $parVehicule = [];
        foreach ((new EcheancesRepository($pdo, $entrepriseId))->liste() as $e) {
            if ($e['vehicule_id'] === null || !in_array((string) $e['statut'], ['a_faire', 'rdv_pris'], true)) {
                continue;
            }
            $calcul = EcheancesRepository::calculer($e, $aujourdhui);
            $rang = $calcul['urgence'] === 'retard' ? 0 : 1;
            $cle = $e['mode'] === 'km' ? ($calcul['kmRestants'] ?? 0) / 40 : ($calcul['jours'] ?? 0);
            $vid = (string) $e['vehicule_id'];
            if (!isset($parVehicule[$vid]) || [$rang, $cle] < $parVehicule[$vid]['tri']) {
                $parVehicule[$vid] = ['tri' => [$rang, $cle], 'valeur' => [
                    'type' => (string) $e['type_nom'],
                    'categorie' => (string) $e['type_categorie'],
                    'mode' => (string) $e['mode'],
                    'urgence' => $calcul['urgence'],
                    'jours' => $calcul['jours'],
                    'kmRestants' => $calcul['kmRestants'],
                ]];
            }
        }
        foreach ($vehicules as $i => $v) {
            $vehicules[$i]['prochaineEcheance'] = $parVehicule[$v['id']]['valeur'] ?? null;
        }
    }

    if ($filtre === 'archives') {
        foreach ($vehicules as $i => $v) {
            $vehicules[$i]['plaqueReprise'] = $plaqueReprise($repo, ['id' => $v['id'], 'plaque' => $v['plaque']]);
        }
    }

    Response::success([
        'vehicules' => $vehicules,
        'compteurs' => $compteurs,
    ]);
}, ['GET']);

$router->register('vehicules.get', static function (Request $request) use (
    &$sessionCourante,
    $formatVehicule,
    $plaqueReprise,
    $formatDocumentPublic
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant du véhicule');

    $pdo = Database::get(Config::all());
    $vehiculesRepo = new VehiculesRepository($pdo, $entrepriseId);
    $row = $vehiculesRepo->findById($id);
    if ($row === null) {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }

    $affectationsRepo = new AffectationsRepository($pdo, $entrepriseId);
    $open = $affectationsRepo->findOpenForVehicule($id);
    $documentsRepo = new DocumentsRepository($pdo, $entrepriseId);

    $vehicule = $formatVehicule($row);
    $vehicule['conducteur'] = $open !== null ? [
        'id' => (string) $open['conducteur_id'],
        'prenom' => (string) $open['conducteur_prenom'],
        'nom' => (string) $open['conducteur_nom'],
        'email' => (string) $open['conducteur_email'],
        'disponibilite' => (string) $open['conducteur_disponibilite'],
        'affectationId' => (string) $open['id'],
        'depuis' => (string) $open['debut'],
    ] : null;

    if ($row['archive_le'] !== null) {
        $requete = $pdo->prepare(
            "SELECT u.prenom FROM journal_audit j INNER JOIN utilisateurs u ON u.id = j.utilisateur_id
             WHERE j.entreprise_id = ? AND j.action = 'vehicule_archivage' AND j.cible_id = ? ORDER BY j.id DESC LIMIT 1"
        );
        $requete->execute([$entrepriseId, $id]);
        $vehicule['plaqueReprise'] = $plaqueReprise($vehiculesRepo, $row);
        $vehicule['archivePar'] = ($prenom = $requete->fetchColumn()) !== false ? (string) $prenom : null;
    }

    $documents = array_map($formatDocumentPublic, $documentsRepo->listForCible('vehicule', $id));
    $historique = array_map(
        static fn (array $item): array => [
            'id' => (string) $item['id'],
            'conducteurId' => (string) $item['conducteur_id'],
            'prenom' => (string) $item['conducteur_prenom'],
            'nom' => (string) $item['conducteur_nom'],
            'email' => (string) $item['conducteur_email'],
            'debut' => (string) $item['debut'],
            'fin' => $item['fin'] !== null ? (string) $item['fin'] : null,
        ],
        $affectationsRepo->historyByVehicule($id)
    );

    Response::success([
        'vehicule' => $vehicule,
        'documents' => $documents,
        'affectations' => $historique,
    ]);
}, ['GET']);

$router->register('vehicules.create', static function (Request $request) use (
    &$sessionCourante,
    $verifierPlaqueArchivee,
    $formatVehicule,
    $categoriesVehicule,
    $energiesVehicule,
    $statutsVehicule
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $paysEntreprise = strtoupper((string) ($sessionCourante['entreprise']['pays'] ?? 'FR'));
    $paysPlaque = Validator::paysCode($payload['pays_plaque'] ?? $paysEntreprise, $paysEntreprise);
    $data = [
        'marque' => Validator::text($payload['marque'] ?? null, 'La marque', 60, 1, 'marque'),
        'modele' => Validator::text($payload['modele'] ?? null, 'Le modèle', 80, 1, 'modele'),
        'version' => Validator::optionalText($payload['version'] ?? null, 'La version', 80, 'version'),
        'numero_serie' => Validator::numeroSerie($payload['numero_serie'] ?? null, 'numero_serie'),
        'plaque' => Validator::plaque($payload['plaque'] ?? null, 'plaque'),
        'pays_plaque' => $paysPlaque,
        'departement' => Validator::departement($payload['departement'] ?? null),
        'categorie' => Validator::enum($payload['categorie'] ?? 'utilitaire', $categoriesVehicule, 'La catégorie', 'categorie'),
        'energie' => Validator::enum($payload['energie'] ?? 'diesel', $energiesVehicule, 'L’énergie', 'energie'),
        'annee' => Validator::optionalYear($payload['annee'] ?? null, 'L’année', 'annee'),
        'puissance_ch' => Validator::optionalPositiveInt($payload['puissance_ch'] ?? null, 'La puissance (ch)', 2000, 'puissance_ch'),
        'kilometrage' => Validator::kilometrage($payload['kilometrage'] ?? 0, true, 'kilometrage'),
        'date_releve_km' => Validator::optionalDate($payload['date_releve_km'] ?? null, 'La date du relevé kilométrique', 'date_releve_km')
            ?? date('Y-m-d'),
        'statut' => Validator::enum($payload['statut'] ?? 'en_service', $statutsVehicule, 'Le statut', 'statut'),
    ];

    $rawConducteurId = $payload['conducteur_id'] ?? null;
    $conducteurId = ($rawConducteurId !== null && $rawConducteurId !== '')
        ? Validator::uuid($rawConducteurId, 'L’identifiant du conducteur')
        : null;

    $rawPhotoId = $payload['photo_id'] ?? null;
    $photoId = ($rawPhotoId !== null && $rawPhotoId !== '')
        ? Validator::uuid($rawPhotoId, 'L’identifiant de la photo')
        : null;

    $pdo = Database::get(Config::all());
    $depassement = (new \PrimeFleet\Services\AbonnementService($pdo))->verifierCapaciteVehicule($entrepriseId);
    if ($depassement !== null) {
        Response::error('FORFAIT_DEPASSE', 'Votre forfait actuel est atteint. Passez au forfait supérieur pour ajouter ce véhicule.', 402, $depassement);
    }
    $verifierPlaqueArchivee(
        new VehiculesRepository($pdo, $entrepriseId),
        (string) $data['plaque'],
        !empty($payload['plaque_archivee_acceptee'])
    );

    try {
        $created = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $data,
            $conducteurId,
            $photoId,
            $request
        ): array {
            $repo = new VehiculesRepository($pdo, $entrepriseId);
            $vehicule = $repo->create($data);

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'vehicule_creation', 'vehicule', (string) $vehicule['id'], $request->ip());

            if ($photoId !== null) {
                $photosRepo = new VehiculesPhotosRepository($pdo, $entrepriseId);
                if (!$photosRepo->rattacher($photoId, (string) $vehicule['id'], $acteurId)) {
                    throw new \DomainException('La photo n’est plus disponible. Reprenez-la.');
                }
                $audit->enregistrer($acteurId, 'vehicule_photo_ajout', 'vehicule', (string) $vehicule['id'], $request->ip());
                $vehicule['photo_id'] = $photoId;
            }

            if ($conducteurId !== null) {
                $affectations = new AffectationsRepository($pdo, $entrepriseId);
                $assign = $affectations->assign((string) $vehicule['id'], $conducteurId, date('Y-m-d'), $acteurId);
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
            }

            return $vehicule;
        });
    } catch (\PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('PLAQUE_TAKEN', 'Un véhicule avec cette plaque existe déjà dans votre flotte.', 409, ['champ' => 'plaque']);
        }
        throw $error;
    }

    Response::success(['vehicule' => $formatVehicule($created)], 201);
});

$router->register('vehicules.update', static function (Request $request) use (
    &$sessionCourante,
    $verifierPlaqueArchivee,
    $formatVehicule,
    $categoriesVehicule,
    $energiesVehicule,
    $statutsVehicule
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du véhicule');

    $pdo = Database::get(Config::all());
    $repo = new VehiculesRepository($pdo, $entrepriseId);
    $existing = $repo->findById($id);
    if ($existing === null) {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }
    if ($existing['archive_le'] !== null) {
        Response::error('VEHICLE_ARCHIVED', 'Un véhicule archivé ne peut plus être modifié.', 409);
    }

    $ancienKm = (int) $existing['kilometrage'];
    $nouveauKm = array_key_exists('kilometrage', $payload)
        ? (Validator::estInchange($payload['kilometrage'], $ancienKm) ? $ancienKm : (int) Validator::kilometrage($payload['kilometrage'], true, 'kilometrage'))
        : $ancienKm;
    $confirmerBaisse = !empty($payload['confirmer_baisse_km']);

    if ($nouveauKm < $ancienKm && !$confirmerBaisse) {
        Response::error(
            'KM_DECREASE_CONFIRMATION_REQUIRED',
            'Le kilométrage est inférieur à la valeur enregistrée. Confirmez la correction pour continuer.',
            409,
            ['champ' => 'kilometrage']
        );
    }

    $dateReleve = array_key_exists('date_releve_km', $payload)
        ? Validator::optionalDate($payload['date_releve_km'], 'La date du relevé kilométrique', 'date_releve_km')
        : ($nouveauKm !== $ancienKm ? date('Y-m-d') : ($existing['date_releve_km'] !== null ? (string) $existing['date_releve_km'] : null));

    $paysPlaqueMaj = array_key_exists('pays_plaque', $payload)
        ? Validator::paysCode($payload['pays_plaque'], (string) $existing['pays_plaque'], 'pays_plaque')
        : (string) $existing['pays_plaque'];
    $vinActuel = ($existing['numero_serie'] ?? null) !== null ? (string) $existing['numero_serie'] : null;
    $anneeActuelle = $existing['annee'] !== null ? (int) $existing['annee'] : null;
    $data = [
        'marque' => array_key_exists('marque', $payload)
            ? Validator::text($payload['marque'], 'La marque', 60, 1, 'marque')
            : (string) $existing['marque'],
        'modele' => array_key_exists('modele', $payload)
            ? Validator::text($payload['modele'], 'Le modèle', 80, 1, 'modele')
            : (string) $existing['modele'],
        'version' => array_key_exists('version', $payload)
            ? Validator::optionalText($payload['version'], 'La version', 80, 'version')
            : ($existing['version'] !== null ? (string) $existing['version'] : null),
        'numero_serie' => array_key_exists('numero_serie', $payload)
            ? (Validator::estInchange($payload['numero_serie'], $vinActuel) ? $vinActuel : Validator::numeroSerie($payload['numero_serie'], 'numero_serie'))
            : $vinActuel,
        'plaque' => array_key_exists('plaque', $payload)
            ? Validator::plaque($payload['plaque'], 'plaque')
            : (string) $existing['plaque'],
        'pays_plaque' => $paysPlaqueMaj,
        'departement' => array_key_exists('departement', $payload)
            ? Validator::departement($payload['departement'])
            : ($existing['departement'] !== null ? (string) $existing['departement'] : null),
        'categorie' => array_key_exists('categorie', $payload)
            ? Validator::enum($payload['categorie'], $categoriesVehicule, 'La catégorie', 'categorie')
            : (string) $existing['categorie'],
        'energie' => array_key_exists('energie', $payload)
            ? Validator::enum($payload['energie'], $energiesVehicule, 'L’énergie', 'energie')
            : (string) $existing['energie'],
        'annee' => array_key_exists('annee', $payload)
            ? (Validator::estInchange($payload['annee'], $anneeActuelle) ? $anneeActuelle : Validator::optionalYear($payload['annee'], 'L’année', 'annee'))
            : $anneeActuelle,
        'puissance_ch' => array_key_exists('puissance_ch', $payload)
            ? Validator::optionalPositiveInt($payload['puissance_ch'], 'La puissance (ch)', 2000, 'puissance_ch')
            : ($existing['puissance_ch'] !== null ? (int) $existing['puissance_ch'] : null),
        'kilometrage' => $nouveauKm,
        'date_releve_km' => $dateReleve,
        'statut' => array_key_exists('statut', $payload)
            ? Validator::enum($payload['statut'], $statutsVehicule, 'Le statut', 'statut')
            : (string) $existing['statut'],
    ];

    $verifierPlaqueArchivee($repo, (string) $data['plaque'], !empty($payload['plaque_archivee_acceptee']), $id);

    try {
        $updated = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $id,
            $data,
            $request
        ): array {
            $repo = new VehiculesRepository($pdo, $entrepriseId);
            $repo->update($id, $data);

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'vehicule_modification', 'vehicule', $id, $request->ip());

            return $repo->findById($id) ?? [];
        });
    } catch (\PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('PLAQUE_TAKEN', 'Un véhicule avec cette plaque existe déjà dans votre flotte.', 409, ['champ' => 'plaque']);
        }
        throw $error;
    }

    Response::success(['vehicule' => $formatVehicule($updated)]);
});

$router->register('vehicules.archive', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du véhicule');

    $pdo = Database::get(Config::all());

    $outcome = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $request): string {
        $vehicules = new VehiculesRepository($pdo, $entrepriseId);
        $vehicule = $vehicules->findByIdForUpdate($id);
        if ($vehicule === null) {
            return 'not_found';
        }
        if ($vehicule['archive_le'] !== null) {
            return 'already_archived';
        }

        $affectations = new AffectationsRepository($pdo, $entrepriseId);
        if ($affectations->findOpenForVehicule($id) !== null) {
            return 'assigned';
        }

        $vehicules->archive($id);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'vehicule_archivage', 'vehicule', $id, $request->ip());

        return 'ok';
    });

    if ($outcome === 'not_found') {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }
    if ($outcome === 'assigned') {
        Response::error('VEHICLE_ASSIGNED', 'Ce véhicule est encore affecté à un conducteur. Clôturez l’affectation avant de l’archiver.', 409);
    }

    Response::success(['id' => $id, 'archive' => true]);
});

$router->register('vehicules.restore', static function (Request $request) use (&$sessionCourante, $formatVehicule): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du véhicule');
    // « Annuler » juste après un archivage : l'affectation terminée le jour même est rouverte.
    $aRouvrir = !empty($payload['affectation_id'])
        ? Validator::uuid($payload['affectation_id'], 'L’identifiant de l’affectation')
        : null;

    $pdo = Database::get(Config::all());
    $depassement = (new \PrimeFleet\Services\AbonnementService($pdo))->verifierCapaciteVehicule($entrepriseId);
    if ($depassement !== null) {
        Response::error('FORFAIT_DEPASSE', 'Votre forfait actuel est atteint. Passez au forfait supérieur pour restaurer ce véhicule.', 402, $depassement);
    }
    $resultat = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $aRouvrir, $request): array|string {
        $vehicules = new VehiculesRepository($pdo, $entrepriseId);
        $vehicule = $vehicules->findByIdForUpdate($id);
        if ($vehicule === null) {
            return 'not_found';
        }
        if ($vehicule['archive_le'] === null) {
            return 'not_archived';
        }
        $autre = $vehicules->findActifParPlaque((string) $vehicule['plaque'], $id);
        if ($autre !== null) {
            return ['plaque_reused' => [
                'vehiculeId' => (string) $autre['id'],
                'marque' => (string) $autre['marque'],
                'modele' => (string) $autre['modele'],
                'creeLe' => (string) $autre['cree_le'],
            ]];
        }
        $vehicules->restaurer($id);
        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'vehicule_restauration', 'vehicule', $id, $request->ip());
        if ($aRouvrir !== null && (new AffectationsRepository($pdo, $entrepriseId))->rouvrir($aRouvrir, $id)) {
            $audit->enregistrer($acteurId, 'affectation_creation', 'affectation', $aRouvrir, $request->ip());
        }

        return $vehicules->findById($id) ?? [];
    });

    if ($resultat === 'not_found') {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }
    if ($resultat === 'not_archived') {
        Response::error('NOT_ARCHIVED', 'Ce véhicule n’est pas archivé.', 409);
    }
    if (isset($resultat['plaque_reused'])) {
        Response::error('PLAQUE_REUSED', 'Cette plaque est déjà utilisée par un autre véhicule de votre flotte. Changez-la ou archivez ce véhicule d’abord.', 409, $resultat['plaque_reused']);
    }

    Response::success(['vehicule' => $formatVehicule($resultat)]);
});

$router->register('vehicules.mine', static function () use (&$sessionCourante, $formatDocumentPublic): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];

    $pdo = Database::get(Config::all());
    $vehiculesRepo = new VehiculesRepository($pdo, $entrepriseId);
    $documentsRepo = new DocumentsRepository($pdo, $entrepriseId);
    $qualificationsRepo = new QualificationsRepository($pdo, $entrepriseId);

    $row = $vehiculesRepo->findActiveForConducteur($conducteurId);
    $vehicule = null;
    $documentsVehicule = [];

    if ($row !== null) {
        $vehiculeId = (string) $row['id'];
        $vehicule = [
            'id' => $vehiculeId,
            'marque' => (string) $row['marque'],
            'modele' => (string) $row['modele'],
            'version' => $row['version'] !== null ? (string) $row['version'] : null,
            'numeroSerie' => ($row['numero_serie'] ?? null) !== null ? (string) $row['numero_serie'] : null,
            'plaque' => (string) $row['plaque'],
            'paysPlaque' => (string) $row['pays_plaque'],
            'departement' => $row['departement'] ?? null,
            'categorie' => (string) $row['categorie'],
            'energie' => (string) $row['energie'],
            'annee' => $row['annee'] !== null ? (int) $row['annee'] : null,
            'puissanceCh' => $row['puissance_ch'] !== null ? (int) $row['puissance_ch'] : null,
            'kilometrage' => (int) $row['kilometrage'],
            'dateReleveKm' => $row['date_releve_km'] !== null ? (string) $row['date_releve_km'] : null,
            'statut' => (string) $row['statut'],
            'depuis' => (string) $row['affectation_debut'],
        ];
        $documentsVehicule = array_map($formatDocumentPublic, $documentsRepo->listForCible('vehicule', $vehiculeId));
    }

    $mesDocuments = array_map($formatDocumentPublic, $documentsRepo->listForCible('conducteur', $conducteurId));
    $qualifications = array_map(
        static fn (array $q): array => [
            'id' => (string) $q['id'],
            'type' => (string) $q['type'],
            'dateObtention' => $q['date_obtention'] !== null ? (string) $q['date_obtention'] : null,
            'dateExpiration' => $q['date_expiration'] !== null ? (string) $q['date_expiration'] : null,
        ],
        $qualificationsRepo->listForConducteur($conducteurId)
    );

    Response::success([
        'vehicule' => $vehicule,
        'documentsVehicule' => $documentsVehicule,
        'mesDocuments' => $mesDocuments,
        'qualifications' => $qualifications,
    ]);
}, ['GET']);

// Envoi et lecture séparés : l'enregistrement du véhicule n'attend que l'envoi, jamais l'IA.
$router->register('vehicules.envoyer_photo', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    if (!isset($_FILES['photo']) || !is_array($_FILES['photo'])) {
        throw new \InvalidArgumentException('Utilisez une photo JPG ou PNG.');
    }

    $uploadsDir = dirname(__DIR__, 2) . '/storage/uploads';
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);
    $storage = new DocumentStorageService($uploadsDir, max(1024, $maxBytes));

    $stocke = $storage->storeUploadedFile(
        $entrepriseId,
        $_FILES['photo'],
        ['image/jpeg', 'image/png'],
        'Utilisez une photo JPG ou PNG.'
    );

    $pdo = Database::get(Config::all());
    $photosRepo = new VehiculesPhotosRepository($pdo, $entrepriseId);

    try {
        $photo = $photosRepo->creer(
            $stocke['chemin_stockage'],
            $stocke['chemin_miniature'],
            $stocke['mime'],
            $acteurId
        );
    } catch (\Throwable $error) {
        $storage->deleteStoredFiles($entrepriseId, $stocke['chemin_stockage'], $stocke['chemin_miniature']);
        throw $error;
    }

    Response::success(['photoId' => (string) $photo['id']]);
}, ['POST']);

$router->register('vehicules.lire_photo', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $photoId = Validator::uuid($request->json()['photo_id'] ?? null, 'L’identifiant de la photo');

    $pdo = Database::get(Config::all());
    $photosRepo = new VehiculesPhotosRepository($pdo, $entrepriseId);
    $photo = $photosRepo->findEnAttente($photoId, $acteurId);
    if ($photo === null || !$photosRepo->reserverLecture($photoId, $acteurId)) {
        throw new \DomainException('La photo n’est plus disponible. Reprenez-la.');
    }

    $configIa = is_array(Config::get('ia')) ? Config::get('ia') : [];
    $photosService = new \PrimeFleet\Services\PhotosDuJourService($pdo, $entrepriseId, $configIa);
    $motifRefus = null;
    $reservationId = $photosService->reserverAvecMotif('vehicule', $acteurId, $motifRefus, true);

    if ($reservationId === null) {
        $resultat = [
            'etat' => $motifRefus === 'global' ? 'indisponible' : 'limite',
            'plaque' => null,
            'marque' => null,
            'modele' => null,
            'categorie' => null,
        ];
    } else {
        $resultat = [
            'etat' => 'indisponible',
            'plaque' => null,
            'marque' => null,
            'modele' => null,
            'categorie' => null,
        ];
        try {
            $storage = new DocumentStorageService(dirname(__DIR__, 2) . '/storage/uploads');
            $cheminAbsolu = $storage->resolvePath($entrepriseId, (string) $photo['chemin_stockage']);
            if ($cheminAbsolu !== null) {
                $service = new LecturePhotoVehiculeService($pdo, $configIa);
                $resultat = $service->analyser($cheminAbsolu, $entrepriseId);
            }
        } finally {
            if ($resultat['etat'] === 'indisponible') {
                $photosService->rendre($reservationId);
            }
        }
    }

    $plaqueExistante = false;
    if ($resultat['plaque'] !== null) {
        $plaqueExistante = (new VehiculesRepository($pdo, $entrepriseId))->findActifParPlaque($resultat['plaque']) !== null;
    }

    Response::success([
        'photoId' => $photoId,
        'etat' => $resultat['etat'],
        'plaque' => $resultat['plaque'],
        'marque' => $resultat['marque'],
        'modele' => $resultat['modele'],
        'categorie' => $resultat['categorie'],
        'plaqueExistante' => $plaqueExistante,
        'photosJour' => $photosService->etat($acteurId),
    ]);
}, ['POST']);

$router->register('vehicules.photo', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant du véhicule');
    $miniature = $request->query('miniature') === '1';

    $pdo = Database::get(Config::all());
    $photo = (new VehiculesPhotosRepository($pdo, $entrepriseId))->findByVehicule($id);
    if ($photo === null) {
        Response::error('NOT_FOUND', 'Photo introuvable.', 404);
    }

    $uploadsDir = dirname(__DIR__, 2) . '/storage/uploads';
    $storage = new DocumentStorageService($uploadsDir);
    $relative = $miniature && $photo['chemin_miniature'] !== null
        ? (string) $photo['chemin_miniature']
        : (string) $photo['chemin_stockage'];
    $filePath = $storage->resolvePath($entrepriseId, $relative);
    if ($filePath === null) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }

    $mime = $miniature && $photo['chemin_miniature'] !== null ? 'image/jpeg' : (string) $photo['mime'];
    $size = filesize($filePath);
    if ($size === false) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }

    http_response_code(200);
    header('Content-Type: ' . $mime);
    header('Content-Disposition: inline');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Length: ' . (string) $size);
    readfile($filePath);
    exit;
}, ['GET']);
