<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AmendesRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\EntreprisesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SinistresAmendesReglagesRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\Amendes\LectureAvisService;
use PrimeFleet\Services\Amendes\RapprochementConducteurService;
use PrimeFleet\Services\Amendes\ReglesFrance;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\NotificationsConducteurService;
use PrimeFleet\Support\Database;

/**
 * Routes API : amendes (lecture automatique, rapprochement conducteur, désignation, paiement, contestation, réglages).
 * Inclus par public/api/index.php.
 */

$amendesStorage = static function (): DocumentStorageService {
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);

    return new DocumentStorageService(dirname(__DIR__, 2) . '/storage/uploads', max(1024, $maxBytes));
};

$nomFichierUpload = static function (array $file, string $defaut = 'document'): string {
    $base = basename((string) ($file['name'] ?? $defaut));
    $clean = trim(preg_replace('/[\x00-\x1F\x7F]+/', '', $base) ?? '');

    return $clean === '' ? $defaut : mb_substr($clean, 0, 120, 'UTF-8');
};

$formaterAmende = static function (array $row, ReglesFrance $regles, bool $vueConducteur = false): array {
    $vehicule = $row['vehicule_id'] !== null ? [
        'id' => (string) $row['vehicule_id'],
        'marque' => (string) ($row['v_marque'] ?? ''),
        'modele' => (string) ($row['v_modele'] ?? ''),
        'plaque' => (string) ($row['v_plaque'] ?? ''),
        'paysPlaque' => (string) ($row['v_pays_plaque'] ?? 'FR'),
        'departement' => $row['v_departement'] ?? null,
    ] : null;

    if ($vueConducteur) {
        return [
            'id' => (string) $row['id'],
            'numeroAvis' => (string) $row['numero_avis'],
            'dateInfraction' => (string) $row['date_infraction'],
            'dateAvis' => (string) $row['date_avis'],
            'lieu' => $row['lieu'] !== null ? (string) $row['lieu'] : null,
            'infraction' => (string) $row['infraction'],
            'montantForfaitaireCentimes' => (int) $row['montant_forfaitaire_centimes'],
            'montantMinoreCentimes' => $row['montant_minore_centimes'] !== null ? (int) $row['montant_minore_centimes'] : null,
            'points' => (int) $row['points'],
            'statut' => (string) $row['statut'],
            'designeeLe' => $row['designee_le'] !== null ? (string) $row['designee_le'] : null,
            'vehicule' => $vehicule,
        ];
    }

    return [
        'id' => (string) $row['id'],
        'numeroAvis' => (string) $row['numero_avis'],
        'dateInfraction' => (string) $row['date_infraction'],
        'dateAvis' => (string) $row['date_avis'],
        'lieu' => $row['lieu'] !== null ? (string) $row['lieu'] : null,
        'infraction' => (string) $row['infraction'],
        'vitesse' => $row['vitesse'] !== null ? (string) $row['vitesse'] : null,
        'montantForfaitaireCentimes' => (int) $row['montant_forfaitaire_centimes'],
        'montantMinoreCentimes' => $row['montant_minore_centimes'] !== null ? (int) $row['montant_minore_centimes'] : null,
        'montantMajoreCentimes' => $row['montant_majore_centimes'] !== null ? (int) $row['montant_majore_centimes'] : null,
        'dateLimiteMinore' => $row['date_limite_minore'] !== null ? (string) $row['date_limite_minore'] : null,
        'dateLimiteDesignation' => $row['date_limite_designation'] !== null ? (string) $row['date_limite_designation'] : null,
        'points' => (int) $row['points'],
        'plaqueLue' => $row['plaque_lue'] !== null ? (string) $row['plaque_lue'] : null,
        'lueAutomatiquement' => (int) $row['lue_automatiquement'] === 1,
        'statut' => (string) $row['statut'],
        'vehicule' => $vehicule,
        'conducteur' => $row['conducteur_id'] !== null ? [
            'id' => (string) $row['conducteur_id'],
            'prenom' => (string) ($row['c_prenom'] ?? ''),
            'nom' => (string) ($row['c_nom'] ?? ''),
        ] : null,
        'conducteurPropose' => $row['conducteur_propose_id'] !== null ? [
            'id' => (string) $row['conducteur_propose_id'],
            'prenom' => (string) ($row['cp_prenom'] ?? ''),
            'nom' => (string) ($row['cp_nom'] ?? ''),
        ] : null,
        'raisonProposition' => $row['raison_proposition'] !== null ? (string) $row['raison_proposition'] : null,
        'designeeLe' => $row['designee_le'] !== null ? (string) $row['designee_le'] : null,
        'designeePar' => $row['designee_par'] !== null ? trim((string) ($row['dp_prenom'] ?? '') . ' ' . (string) ($row['dp_nom'] ?? '')) : null,
        'conducteurPrevenuLe' => $row['conducteur_prevenu_le'] !== null ? (string) $row['conducteur_prevenu_le'] : null,
        'payeeMontantCentimes' => $row['payee_montant_centimes'] !== null ? (int) $row['payee_montant_centimes'] : null,
        'payeeLe' => $row['payee_le'] !== null ? (string) $row['payee_le'] : null,
        'payeeMoyen' => $row['payee_moyen'] !== null ? (string) $row['payee_moyen'] : null,
        'aJustificatif' => $row['justificatif_chemin'] !== null,
        'justificatifNom' => $row['justificatif_nom'] !== null ? (string) $row['justificatif_nom'] : null,
        'contestation' => $row['contestation_motif'] !== null ? [
            'motif' => (string) $row['contestation_motif'],
            'explication' => $row['contestation_explication'] !== null ? (string) $row['contestation_explication'] : null,
            'envoyeeLe' => $row['contestation_envoyee_le'] !== null ? (string) $row['contestation_envoyee_le'] : null,
            'reference' => $row['contestation_reference'] !== null ? (string) $row['contestation_reference'] : null,
        ] : null,
        'aAvis' => $row['avis_chemin'] !== null,
        'avisNom' => $row['avis_nom'] !== null ? (string) $row['avis_nom'] : null,
        'avisMime' => $row['avis_mime'] !== null ? (string) $row['avis_mime'] : null,
        'aMiniature' => $row['avis_miniature'] !== null,
        'depenseId' => $row['depense_id'] !== null ? (string) $row['depense_id'] : null,
        'creeLe' => (string) $row['cree_le'],
        'regles' => [
            'delaiDesignationJours' => $regles->delaiDesignationJours(),
            'urlDesignation' => $regles->urlDesignation(),
            'libelleSiteDesignation' => $regles->libelleSiteDesignation(),
            'urlPaiement' => $regles->urlPaiement(),
            'libelleSitePaiement' => $regles->libelleSitePaiement(),
        ],
    ];
};

$parseDateTime = static function (mixed $v, string $champ): string {
    if (!is_string($v) || trim($v) === '') {
        throw new \InvalidArgumentException($champ . ' est requise.');
    }
    $s = str_replace('T', ' ', trim($v));
    if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $s) === 1) {
        return strlen($s) === 16 ? $s . ':00' : $s;
    }
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $s) === 1) {
        return $s . ' 00:00:00';
    }
    throw new \InvalidArgumentException($champ . ' est invalide.');
};

// ------------------------------------------------------------------ amendes.upload
$router->register('amendes.upload', static function (Request $request) use (&$sessionCourante, $amendesStorage, $nomFichierUpload): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    if (!isset($_FILES['fichier']) || !is_array($_FILES['fichier'])) {
        throw new \InvalidArgumentException('Aucun fichier d’avis reçu.');
    }

    $storage = $amendesStorage();
    $stored = $storage->storeUploadedFile($entrepriseId, $_FILES['fichier']);
    $nomAffiche = $nomFichierUpload($_FILES['fichier'], 'avis');

    $pdo = Database::get(Config::all());
    $reglagesRepo = new SinistresAmendesReglagesRepository($pdo, $entrepriseId);
    $reglages = $reglagesRepo->get();
    $regles = new ReglesFrance();

    $iaConfig = is_array(Config::get('ia')) ? Config::get('ia') : [];
    $photosService = new \PrimeFleet\Services\PhotosDuJourService($pdo, $entrepriseId, $iaConfig);
    $mimeAvis = strtolower((string) $stored['mime']);
    $formatLisible = in_array($mimeAvis, ['application/pdf', 'image/jpeg', 'image/png'], true);
    $lecture = null;
    $lectureLimitee = false;
    if ($reglages['lectureAutoAvis'] && $formatLisible) {
        $motifRefus = null;
        $reservationId = $photosService->reserverAvecMotif('avis', $acteurId, $motifRefus, true);
        if ($reservationId === null) {
            $lectureLimitee = $motifRefus === 'limite';
        } else {
            $cheminAbsolu = $storage->resolvePath($entrepriseId, $stored['chemin_stockage']);
            if ($cheminAbsolu !== null) {
                $lecteur = new LectureAvisService($pdo, $iaConfig);
                $lecture = $lecteur->analyser($cheminAbsolu, $stored['mime'], $entrepriseId);
            }
        }
    }

    $vehicule = null;
    $rapprochement = ['mode' => 'aucun', 'propose' => null, 'candidats' => []];
    if ($lecture !== null && !empty($lecture['plaque'])) {
        $vRepo = new VehiculesRepository($pdo, $entrepriseId);
        $v = $vRepo->findByPlaque((string) $lecture['plaque']);
        if ($v !== null) {
            $vehicule = [
                'id' => (string) $v['id'],
                'marque' => (string) $v['marque'],
                'modele' => (string) $v['modele'],
                'plaque' => (string) $v['plaque'],
                'paysPlaque' => (string) ($v['pays_plaque'] ?? 'FR'),
                'departement' => $v['departement'] ?? null,
            ];
            if (!empty($lecture['dateInfraction'])) {
                $rap = new RapprochementConducteurService($pdo, $entrepriseId);
                $rapprochement = $rap->proposer((string) $v['id'], (string) $lecture['dateInfraction']);
            }
        }
    }

    $dateAvis = $lecture['dateAvis'] ?? (!empty($lecture['dateInfraction']) ? substr((string) $lecture['dateInfraction'], 0, 10) : date('Y-m-d'));
    $dateLimiteDesignation = $regles->calculerDateLimiteDesignation($dateAvis);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.avis_importe',
        'amende',
        null,
        $request->ip()
    );

    Response::success([
        'fichier' => [
            'nom' => $nomAffiche,
            'chemin' => $stored['chemin_stockage'],
            'miniature' => $stored['chemin_miniature'],
            'mime' => $stored['mime'],
            'taille' => $stored['taille'],
            'sha256' => $stored['sha256'],
        ],
        'lueAutomatiquement' => $lecture !== null,
        'lectureLimitee' => $lectureLimitee,
        'lecture' => $lecture,
        'photosJour' => $photosService->etat($acteurId),
        'vehicule' => $vehicule,
        'rapprochement' => $rapprochement,
        'dateLimiteDesignation' => $dateLimiteDesignation,
        'regles' => [
            'delaiDesignationJours' => $regles->delaiDesignationJours(),
            'urlDesignation' => $regles->urlDesignation(),
            'libelleSiteDesignation' => $regles->libelleSiteDesignation(),
            'urlPaiement' => $regles->urlPaiement(),
            'libelleSitePaiement' => $regles->libelleSitePaiement(),
        ],
    ], 201);
}, ['POST']);

// ------------------------------------------------------------------ amendes.create
$router->register('amendes.create', static function (Request $request) use (&$sessionCourante, $amendesStorage, $formaterAmende, $parseDateTime): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $numeroAvis = Validator::text($payload['numero_avis'] ?? null, 'Le numéro d’avis', 40, 2, 'numero_avis');
    $dateInfraction = $parseDateTime($payload['date_infraction'] ?? null, 'La date et l’heure de l’infraction');
    $jourInfraction = substr($dateInfraction, 0, 10);
    if ($jourInfraction > date('Y-m-d') || $dateInfraction > date('Y-m-d H:i:s', time() + 900)) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_infraction');
    }
    $dateAvis = isset($payload['date_avis']) && $payload['date_avis'] !== ''
        ? Validator::date($payload['date_avis'], 'La date de l’avis', 'date_avis')
        : $jourInfraction;
    if ($dateAvis > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_avis');
    }
    if ($dateAvis < $jourInfraction) {
        Validator::fail('Vérifiez la date.', 'date_avis');
    }
    $infraction = Validator::text($payload['infraction'] ?? null, 'L’infraction', 160, 2, 'infraction');
    $lieu = Validator::optionalText($payload['lieu'] ?? null, 'Le lieu', 180, 'lieu');
    $vitesse = Validator::optionalText($payload['vitesse'] ?? null, 'La vitesse', 40, 'vitesse');
    $montantForfaitaire = Validator::montantCentimes($payload['montant_forfaitaire_centimes'] ?? null, 10000000, 'Le montant', 'montant_forfaitaire_centimes', true);
    $montantMinore = isset($payload['montant_minore_centimes']) && $payload['montant_minore_centimes'] !== '' && $payload['montant_minore_centimes'] !== null
        ? Validator::montantCentimes($payload['montant_minore_centimes'], 10000000, 'Le montant', 'montant_minore_centimes')
        : null;
    $montantMajore = isset($payload['montant_majore_centimes']) && $payload['montant_majore_centimes'] !== '' && $payload['montant_majore_centimes'] !== null
        ? Validator::montantCentimes($payload['montant_majore_centimes'], 10000000, 'Le montant', 'montant_majore_centimes')
        : null;
    if ($montantMinore !== null && $montantMinore > $montantForfaitaire) {
        Validator::fail('Le montant minoré doit être inférieur au montant forfaitaire.', 'montant_minore_centimes');
    }
    if ($montantMajore !== null && $montantMajore < $montantForfaitaire) {
        Validator::fail('Le montant majoré doit être supérieur au montant forfaitaire.', 'montant_majore_centimes');
    }
    $dateLimiteMinoreLue = Validator::optionalDate($payload['date_limite_minore'] ?? null, 'La date limite minorée', 'date_limite_minore');
    $points = Validator::nonNegativeInt($payload['points'] ?? 0, 'Les points', 12, 'points');
    $plaqueLue = Validator::optionalText($payload['plaque_lue'] ?? null, 'La plaque', 20, 'plaque_lue');

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    if ($repo->findByNumeroAvis($numeroAvis) !== null) {
        Response::error('NUMERO_AVIS_EXISTANT', 'Un avis portant ce numéro existe déjà.', 409, ['champ' => 'numero_avis']);
    }

    $vRepo = new VehiculesRepository($pdo, $entrepriseId);
    $vehiculeId = null;
    if (!empty($payload['vehicule_id'])) {
        $vid = Validator::uuid($payload['vehicule_id'], 'Le véhicule');
        if ($vRepo->findById($vid) === null) {
            Response::error('VEHICULE_INTROUVABLE', 'Véhicule introuvable.', 404);
        }
        $vehiculeId = $vid;
    } elseif ($plaqueLue !== null) {
        $v = $vRepo->findByPlaque($plaqueLue);
        if ($v !== null) {
            $vehiculeId = (string) $v['id'];
        }
    }

    $conducteurId = null;
    if (!empty($payload['conducteur_id'])) {
        $cid = Validator::uuid($payload['conducteur_id'], 'Le conducteur');
        $uRepo = new UtilisateursRepository($pdo, $entrepriseId);
        if ($uRepo->findById($cid) === null) {
            Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
        }
        $conducteurId = $cid;
    }

    $conducteurProposeId = null;
    $raisonProposition = null;
    if ($vehiculeId !== null) {
        $rap = (new RapprochementConducteurService($pdo, $entrepriseId))->proposer($vehiculeId, $dateInfraction);
        if ($rap['propose'] !== null) {
            $conducteurProposeId = (string) $rap['propose']['conducteurId'];
            $raisonProposition = (string) $rap['propose']['raison'];
        }
    }

    $regles = new ReglesFrance();
    $dateLimiteDesignation = $regles->calculerDateLimiteDesignation($dateAvis);
    $dateLimiteMinore = $regles->calculerDateLimiteMinore($dateAvis, $dateLimiteMinoreLue);
    $montantMinore = $regles->calculerMontantMinoreCentimes($montantForfaitaire, $montantMinore);

    // Vérification du fichier d'avis pré-uploadé (appartenance stricte à l'entreprise).
    $avisNom = null;
    $avisChemin = null;
    $avisMiniature = null;
    $avisMime = null;
    $avisTaille = null;
    $avisSha256 = null;
    if (!empty($payload['avis_chemin']) && is_string($payload['avis_chemin'])) {
        $storage = $amendesStorage();
        if ($storage->resolvePath($entrepriseId, $payload['avis_chemin']) === null) {
            Response::error('FICHIER_INVALIDE', 'Le fichier d’avis est invalide.', 400);
        }
        $avisChemin = $payload['avis_chemin'];
        $avisNom = Validator::optionalText($payload['avis_nom'] ?? 'avis', 'Le nom du fichier', 120);
        $avisMime = Validator::optionalText($payload['avis_mime'] ?? null, 'Le type MIME', 80);
        $avisTaille = isset($payload['avis_taille']) ? Validator::nonNegativeInt($payload['avis_taille'], 'La taille', 20000000) : null;
        $avisSha256 = is_string($payload['avis_sha256'] ?? null) && preg_match('/^[a-f0-9]{64}$/', $payload['avis_sha256']) === 1
            ? $payload['avis_sha256']
            : null;
        if (!empty($payload['avis_miniature']) && is_string($payload['avis_miniature'])
            && $storage->resolvePath($entrepriseId, $payload['avis_miniature']) !== null
        ) {
            $avisMiniature = $payload['avis_miniature'];
        }
    }

    $lueAuto = !empty($payload['lue_automatiquement']);

    $amende = Repository::enTransaction($pdo, static function () use (
        $repo,
        $vehiculeId,
        $conducteurId,
        $conducteurProposeId,
        $raisonProposition,
        $numeroAvis,
        $dateInfraction,
        $dateAvis,
        $lieu,
        $infraction,
        $vitesse,
        $montantForfaitaire,
        $montantMinore,
        $montantMajore,
        $dateLimiteMinore,
        $dateLimiteDesignation,
        $points,
        $plaqueLue,
        $lueAuto,
        $avisNom,
        $avisChemin,
        $avisMiniature,
        $avisMime,
        $avisTaille,
        $avisSha256,
        $acteurId
    ): array {
        $row = $repo->create([
            'vehicule_id' => $vehiculeId,
            'conducteur_id' => $conducteurId,
            'conducteur_propose_id' => $conducteurProposeId,
            'raison_proposition' => $raisonProposition,
            'numero_avis' => $numeroAvis,
            'date_infraction' => $dateInfraction,
            'date_avis' => $dateAvis,
            'lieu' => $lieu,
            'infraction' => $infraction,
            'vitesse' => $vitesse,
            'montant_forfaitaire_centimes' => $montantForfaitaire,
            'montant_minore_centimes' => $montantMinore,
            'montant_majore_centimes' => $montantMajore,
            'date_limite_minore' => $dateLimiteMinore,
            'date_limite_designation' => $dateLimiteDesignation,
            'points' => $points,
            'plaque_lue' => $plaqueLue,
            'lue_automatiquement' => $lueAuto,
            'avis_nom' => $avisNom,
            'avis_chemin' => $avisChemin,
            'avis_miniature' => $avisMiniature,
            'avis_mime' => $avisMime,
            'avis_taille' => $avisTaille,
            'avis_sha256' => $avisSha256,
            'cree_par' => $acteurId,
        ]);

        $repo->addEvenement(
            (string) $row['id'],
            'creation',
            $lueAuto ? 'Avis reçu et lu' : 'Avis enregistré',
            null,
            $acteurId
        );

        return $row;
    });

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.creee',
        'amende',
        (string) $amende['id'],
        $request->ip()
    );

    Response::success(['amende' => $formaterAmende($amende, $regles)], 201);
}, ['POST']);

// ------------------------------------------------------------------ amendes.list
$router->register('amendes.list', static function (Request $request) use (&$sessionCourante, $formaterAmende): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $regles = new ReglesFrance();

    $filtres = [];
    $statut = $request->query('statut');
    if (is_string($statut) && in_array($statut, AmendesRepository::STATUTS, true)) {
        $filtres['statut'] = $statut;
    }
    $vehiculeId = $request->query('vehicule_id');
    if (is_string($vehiculeId) && $vehiculeId !== '') {
        $filtres['vehicule_id'] = Validator::uuid($vehiculeId, 'Le véhicule');
    }
    $conducteurId = $request->query('conducteur_id');
    if (is_string($conducteurId) && $conducteurId !== '') {
        $filtres['conducteur_id'] = Validator::uuid($conducteurId, 'Le conducteur');
    }
    $q = $request->query('q');
    if (is_string($q) && trim($q) !== '') {
        $filtres['recherche'] = trim($q);
    }

    $rows = $repo->list($filtres);
    $annee = (int) date('Y');

    Response::success([
        'amendes' => array_map(static fn (array $r): array => $formaterAmende($r, $regles), $rows),
        'compteurs' => $repo->compteurs(),
        'totauxAnnee' => $repo->totauxAnnee($annee),
    ]);
}, ['GET']);

// ------------------------------------------------------------------ amendes.get
$router->register('amendes.get', static function (Request $request) use (&$sessionCourante, $formaterAmende): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de l’amende');

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }

    $regles = new ReglesFrance();
    $rapprochement = ['mode' => 'aucun', 'propose' => null, 'candidats' => []];
    if ((string) $row['statut'] === 'a_designer' && $row['vehicule_id'] !== null) {
        $rapprochement = (new RapprochementConducteurService($pdo, $entrepriseId))
            ->proposer((string) $row['vehicule_id'], (string) $row['date_infraction']);
    }

    $evenements = array_map(static fn (array $e): array => [
        'id' => (string) $e['id'],
        'type' => (string) $e['type'],
        'libelle' => (string) $e['libelle'],
        'detail' => $e['detail'] !== null ? (string) $e['detail'] : null,
        'date' => (string) $e['date_evenement'],
        'auteur' => $e['auteur_prenom'] !== null ? trim((string) $e['auteur_prenom'] . ' ' . (string) ($e['auteur_nom'] ?? '')) : null,
    ], $repo->listEvenements($id));

    $pieces = array_map(static fn (array $p): array => [
        'id' => (string) $p['id'],
        'nom' => (string) $p['nom_affiche'],
        'mime' => (string) $p['mime'],
        'taille' => (int) $p['taille'],
        'creeLe' => (string) $p['cree_le'],
    ], $repo->listPieces($id));

    Response::success([
        'amende' => $formaterAmende($row, $regles),
        'rapprochement' => $rapprochement,
        'evenements' => $evenements,
        'pieces' => $pieces,
    ]);
}, ['GET']);

// ------------------------------------------------------------------ amendes.fichier
$router->register('amendes.fichier', static function (Request $request) use (&$sessionCourante, $amendesStorage): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de l’amende');
    $type = is_string($request->query('type')) ? (string) $request->query('type') : 'avis';

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }

    $rel = null;
    $mime = 'application/octet-stream';
    $nom = 'document';

    if ($type === 'miniature' && $row['avis_miniature'] !== null) {
        $rel = (string) $row['avis_miniature'];
        $mime = 'image/jpeg';
        $nom = 'apercu.jpg';
    } elseif ($type === 'avis' && $row['avis_chemin'] !== null) {
        $rel = (string) $row['avis_chemin'];
        $mime = (string) ($row['avis_mime'] ?? 'application/octet-stream');
        $nom = (string) ($row['avis_nom'] ?? 'avis');
    } elseif ($type === 'justificatif' && $row['justificatif_chemin'] !== null) {
        $rel = (string) $row['justificatif_chemin'];
        $mime = (string) ($row['justificatif_mime'] ?? 'application/octet-stream');
        $nom = (string) ($row['justificatif_nom'] ?? 'justificatif');
    } elseif ($type === 'piece') {
        $pieceId = Validator::uuid($request->query('piece_id'), 'La pièce');
        $piece = $repo->findPiece($pieceId);
        if ($piece === null || (string) $piece['amende_id'] !== $id) {
            Response::error('PIECE_INTROUVABLE', 'Pièce introuvable.', 404);
        }
        $rel = (string) $piece['chemin_stockage'];
        $mime = (string) $piece['mime'];
        $nom = (string) $piece['nom_affiche'];
    }

    if ($rel === null) {
        Response::error('FICHIER_INTROUVABLE', 'Aucun fichier associé.', 404);
    }

    $abs = $amendesStorage()->resolvePath($entrepriseId, $rel);
    if ($abs === null || !is_file($abs)) {
        Response::error('FICHIER_INTROUVABLE', 'Fichier introuvable sur le serveur.', 404);
    }

    header('Content-Type: ' . $mime);
    header('Content-Length: ' . (string) filesize($abs));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=300');
    header('Content-Disposition: inline; filename="' . rawurlencode($nom) . '"');
    readfile($abs);
    exit;
}, ['GET']);

// ------------------------------------------------------------------ amendes.choisir_conducteur
$router->register('amendes.choisir_conducteur', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de l’amende');
    $conducteurId = !empty($payload['conducteur_id'])
        ? Validator::uuid($payload['conducteur_id'], 'Le conducteur')
        : null;

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }
    if ((string) $row['statut'] !== 'a_designer') {
        Response::error('STATUT_INVALIDE', 'Le conducteur ne peut être modifié que sur une amende à désigner.', 409);
    }
    if ($conducteurId !== null && (new UtilisateursRepository($pdo, $entrepriseId))->findById($conducteurId) === null) {
        Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
    }

    $repo->choisirConducteur($id, $conducteurId);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.conducteur_choisi',
        'amende',
        $id,
        $request->ip()
    );

    Response::success(['ok' => true]);
}, ['POST']);

// ------------------------------------------------------------------ amendes.designation.preparer
$router->register('amendes.designation.preparer', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de l’amende');
    $cidParam = $request->query('conducteur_id');

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }

    $conducteurId = is_string($cidParam) && $cidParam !== ''
        ? Validator::uuid($cidParam, 'Le conducteur')
        : ($row['conducteur_id'] !== null ? (string) $row['conducteur_id'] : ($row['conducteur_propose_id'] !== null ? (string) $row['conducteur_propose_id'] : null));

    if ($conducteurId === null) {
        Response::error('CONDUCTEUR_REQUIS', 'Choisissez d’abord un conducteur.', 400);
    }

    $uRepo = new UtilisateursRepository($pdo, $entrepriseId);
    $user = $uRepo->findById($conducteurId);
    $infos = $uRepo->findInfosDesignation($conducteurId);
    if ($user === null || $infos === null) {
        Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
    }

    $qRepo = new QualificationsRepository($pdo, $entrepriseId);
    $categoriesPermis = [];
    foreach ($qRepo->listForConducteur($conducteurId) as $q) {
        if (str_starts_with((string) $q['type'], 'permis_')) {
            $categoriesPermis[] = strtoupper(substr((string) $q['type'], 7));
        }
    }

    $manquants = [];
    if ($infos['dateNaissance'] === null) {
        $manquants[] = 'dateNaissance';
    }
    if ($infos['lieuNaissance'] === null) {
        $manquants[] = 'lieuNaissance';
    }
    if ($infos['adressePostale'] === null) {
        $manquants[] = 'adressePostale';
    }
    if ($infos['permisNumero'] === null) {
        $manquants[] = 'permisNumero';
    }
    if ($infos['permisDelivreLe'] === null) {
        $manquants[] = 'permisDelivreLe';
    }

    $regles = new ReglesFrance();
    $reglages = (new SinistresAmendesReglagesRepository($pdo, $entrepriseId))->get();

    // Journal d'audit obligatoire à chaque consultation des données personnelles de désignation (sans stocker les valeurs).
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.designation_consultee',
        'amende',
        $id,
        $request->ip()
    );

    Response::success([
        'amendeId' => $id,
        'numeroAvis' => (string) $row['numero_avis'],
        'infraction' => (string) $row['infraction'],
        'dateInfraction' => (string) $row['date_infraction'],
        'conducteur' => [
            'id' => $conducteurId,
            'prenom' => (string) $user['prenom'],
            'nom' => (string) $user['nom'],
            'dateNaissance' => $infos['dateNaissance'],
            'lieuNaissance' => $infos['lieuNaissance'],
            'adressePostale' => $infos['adressePostale'],
            'permisNumero' => $infos['permisNumero'],
            'permisDelivreLe' => $infos['permisDelivreLe'],
            'permisAutorite' => $infos['permisAutorite'],
            'categoriesPermis' => $categoriesPermis,
        ],
        'manquants' => $manquants,
        'prevenirParDefaut' => $reglages['prevenirConducteur'],
        'regles' => [
            'urlDesignation' => $regles->urlDesignation(),
            'libelleSiteDesignation' => $regles->libelleSiteDesignation(),
        ],
    ]);
}, ['GET']);

// ------------------------------------------------------------------ amendes.designer
$router->register('amendes.designer', static function (Request $request) use (&$sessionCourante, $formaterAmende): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $acteurPrenom = (string) $sessionCourante['utilisateur']['prenom'];
    $payload = $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de l’amende');
    $conducteurId = Validator::uuid($payload['conducteur_id'] ?? null, 'Le conducteur');
    $designeeLe = isset($payload['designee_le']) && $payload['designee_le'] !== ''
        ? Validator::date($payload['designee_le'], 'La date de désignation', 'designee_le')
        : date('Y-m-d');
    if ($designeeLe > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'designee_le');
    }
    $prevenir = !array_key_exists('prevenir_conducteur', $payload) || (bool) $payload['prevenir_conducteur'];

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }
    if ((string) $row['statut'] !== 'a_designer') {
        Response::error('STATUT_INVALIDE', 'Cette amende ne peut plus être désignée.', 409);
    }
    $jourInfraction = substr((string) ($row['date_infraction'] ?? ''), 0, 10);
    if ($jourInfraction !== '' && $designeeLe < $jourInfraction) {
        Validator::fail('Vérifiez la date.', 'designee_le');
    }

    $uRepo = new UtilisateursRepository($pdo, $entrepriseId);
    $conducteur = $uRepo->findById($conducteurId);
    if ($conducteur === null) {
        Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
    }

    $regles = new ReglesFrance();
    $nomCourt = trim((string) $conducteur['prenom'] . ' ' . mb_substr((string) $conducteur['nom'], 0, 1, 'UTF-8') . '.');

    Repository::enTransaction($pdo, static function () use ($repo, $id, $conducteurId, $conducteur, $designeeLe, $acteurId, $acteurPrenom, $prevenir, $nomCourt, $regles): void {
        $repo->designer($id, $conducteurId, $designeeLe, $acteurId, $prevenir);
        $repo->addEvenement(
            $id,
            'designation',
            $nomCourt . ' désigné sur ' . $regles->libelleSiteDesignation(),
            'par ' . $acteurPrenom,
            $acteurId,
            $designeeLe . ' ' . date('H:i:s')
        );
        if ($prevenir) {
            $repo->addEvenement(
                $id,
                'notification_conducteur',
                (string) $conducteur['prenom'] . ' prévenu',
                'dans l’application et par e-mail',
                $acteurId,
                $designeeLe . ' ' . date('H:i:s')
            );
        }
    });

    $maj = $repo->findById($id) ?? $row;

    if ($prevenir && !empty($conducteur['email'])) {
        $eRepo = new EntreprisesRepository($pdo, $entrepriseId);
        $ent = $eRepo->find();
        try {
            $notif = new NotificationsConducteurService($pdo, \PrimeFleet\Services\MailerService::depuisConfig());
            $notif->envoyerAmendeDesignee(
                $entrepriseId,
                (string) ($ent['nom'] ?? 'Votre entreprise'),
                $conducteur,
                $maj,
                $acteurPrenom
            );
        } catch (\Throwable) {
            // L'échec d'envoi SMTP ne bloque jamais la confirmation de désignation.
        }
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.designee',
        'amende',
        $id,
        $request->ip()
    );

    Response::success(['amende' => $formaterAmende($maj, $regles)]);
}, ['POST']);

// ------------------------------------------------------------------ amendes.payer
$router->register('amendes.payer', static function (Request $request) use (&$sessionCourante, $amendesStorage, $formaterAmende, $nomFichierUpload): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $isMultipart = str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $payload = $isMultipart ? $_POST : $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de l’amende');
    $montant = Validator::montantCentimes($payload['montant_centimes'] ?? null, 10000000, 'Le montant', 'montant_centimes', true);
    $payeeLe = isset($payload['payee_le']) && $payload['payee_le'] !== ''
        ? Validator::date($payload['payee_le'], 'La date du paiement', 'payee_le')
        : date('Y-m-d');
    if ($payeeLe > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'payee_le');
    }
    $moyen = Validator::optionalText($payload['moyen'] ?? null, 'Le moyen de paiement', 80, 'moyen');
    $ajouterCouts = !array_key_exists('ajouter_couts', $payload)
        || filter_var($payload['ajouter_couts'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) !== false;

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }
    $jourInfraction = substr((string) ($row['date_infraction'] ?? ''), 0, 10);
    if ($jourInfraction !== '' && $payeeLe < $jourInfraction) {
        Validator::fail('Vérifiez la date.', 'payee_le');
    }

    $justif = null;
    $justifNom = null;
    $storage = $amendesStorage();
    if ($isMultipart && isset($_FILES['justificatif']) && is_array($_FILES['justificatif']) && (int) ($_FILES['justificatif']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
        $justif = $storage->storeUploadedFile($entrepriseId, $_FILES['justificatif']);
        $justifNom = $nomFichierUpload($_FILES['justificatif'], 'justificatif');
    }

    try {
        $depenseId = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $repo, $row, $id, $montant, $payeeLe, $moyen, $justif, $justifNom, $ajouterCouts, $acteurId): ?string {
            $depId = null;
            if ($ajouterCouts && $montant > 0) {
                $depRepo = new DepensesRepository($pdo, $entrepriseId);
                $catId = $depRepo->assurerCategoriePerso('Amendes', $acteurId);
                $depId = $depRepo->creer([
                    'vehicule_id' => $row['vehicule_id'],
                    'conducteur_id' => $row['conducteur_id'],
                    'categorie' => 'autre',
                    'categorie_perso_id' => $catId,
                    'libelle' => mb_substr((string) $row['infraction'], 0, 120, 'UTF-8'),
                    'date_depense' => $payeeLe,
                    'montant_centimes' => $montant,
                    'tva_centimes' => null,
                    'fournisseur' => 'Amendes',
                    'note' => 'Avis n° ' . (string) $row['numero_avis'],
                    'km' => null,
                    'litres' => null,
                    'facture_id' => null,
                    'cree_par' => $acteurId,
                ]);
            }

            $repo->payer($id, [
                'payee_montant_centimes' => $montant,
                'payee_le' => $payeeLe,
                'payee_moyen' => $moyen,
                'justificatif_nom' => $justifNom,
                'justificatif_chemin' => $justif['chemin_stockage'] ?? null,
                'justificatif_mime' => $justif['mime'] ?? null,
                'justificatif_taille' => $justif['taille'] ?? null,
                'justificatif_sha256' => $justif['sha256'] ?? null,
                'depense_id' => $depId,
            ]);

            $repo->addEvenement(
                $id,
                'paiement',
                'Paiement enregistré (' . number_format($montant / 100, 2, ',', ' ') . ' €)',
                $moyen,
                $acteurId,
                $payeeLe . ' ' . date('H:i:s')
            );

            return $depId;
        });
    } catch (\Throwable $e) {
        if ($justif !== null) {
            $storage->deleteStoredFiles($entrepriseId, $justif['chemin_stockage'], $justif['chemin_miniature']);
        }
        throw $e;
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.payee',
        'amende',
        $id,
        $request->ip()
    );

    $regles = new ReglesFrance();
    Response::success(['amende' => $formaterAmende($repo->findById($id) ?? $row, $regles)]);
}, ['POST']);

// ------------------------------------------------------------------ amendes.contester
$router->register('amendes.contester', static function (Request $request) use (&$sessionCourante, $amendesStorage, $formaterAmende, $nomFichierUpload): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $isMultipart = str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $payload = $isMultipart ? $_POST : $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant de l’amende');
    $motif = Validator::enum($payload['motif'] ?? null, AmendesRepository::MOTIFS_CONTESTATION, 'Le motif', 'motif');
    $explication = Validator::optionalText($payload['explication'] ?? null, 'L’explication', 500, 'explication');
    $envoyeeLe = isset($payload['envoyee_le']) && $payload['envoyee_le'] !== ''
        ? Validator::date($payload['envoyee_le'], 'La date d’envoi', 'envoyee_le')
        : date('Y-m-d');
    if ($envoyeeLe > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'envoyee_le');
    }
    $reference = Validator::optionalText($payload['reference'] ?? null, 'La référence de contestation', 80, 'reference');

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('AMENDE_INTROUVABLE', 'Amende introuvable.', 404);
    }
    $jourInfraction = substr((string) ($row['date_infraction'] ?? ''), 0, 10);
    if ($jourInfraction !== '' && $envoyeeLe < $jourInfraction) {
        Validator::fail('Vérifiez la date.', 'envoyee_le');
    }

    $piecesStockees = [];
    $storage = $amendesStorage();
    try {
        if ($isMultipart && isset($_FILES['pieces']) && is_array($_FILES['pieces'])) {
            $f = $_FILES['pieces'];
            if (is_array($f['name'])) {
                $count = min(count($f['name']), 5);
                for ($i = 0; $i < $count; $i++) {
                    if ((int) $f['error'][$i] === UPLOAD_ERR_NO_FILE) {
                        continue;
                    }
                    $unFichier = [
                        'name' => $f['name'][$i],
                        'type' => $f['type'][$i],
                        'tmp_name' => $f['tmp_name'][$i],
                        'error' => $f['error'][$i],
                        'size' => $f['size'][$i],
                    ];
                    $st = $storage->storeUploadedFile($entrepriseId, $unFichier);
                    $st['nom_affiche'] = $nomFichierUpload($unFichier, 'piece');
                    $piecesStockees[] = $st;
                }
            } elseif ((int) ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierUpload($f, 'piece');
                $piecesStockees[] = $st;
            }
        }

        Repository::enTransaction($pdo, static function () use ($repo, $id, $motif, $explication, $envoyeeLe, $reference, $piecesStockees, $acteurId): void {
            $repo->contester($id, [
                'motif' => $motif,
                'explication' => $explication,
                'envoyee_le' => $envoyeeLe,
                'reference' => $reference,
            ]);
            foreach ($piecesStockees as $p) {
                $repo->addPiece([
                    'amende_id' => $id,
                    'nom_affiche' => $p['nom_affiche'],
                    'chemin_stockage' => $p['chemin_stockage'],
                    'mime' => $p['mime'],
                    'taille' => $p['taille'],
                    'sha256' => $p['sha256'],
                    'cree_par' => $acteurId,
                ]);
            }
            $repo->addEvenement(
                $id,
                'contestation',
                'Contestation enregistrée',
                $reference !== null ? 'Réf. ' . $reference : null,
                $acteurId,
                $envoyeeLe . ' ' . date('H:i:s')
            );
        });
    } catch (\Throwable $e) {
        foreach ($piecesStockees as $p) {
            $storage->deleteStoredFiles($entrepriseId, $p['chemin_stockage'], $p['chemin_miniature']);
        }
        throw $e;
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'amende.contestee',
        'amende',
        $id,
        $request->ip()
    );

    $regles = new ReglesFrance();
    Response::success(['amende' => $formaterAmende($repo->findById($id) ?? $row, $regles)]);
}, ['POST']);

// ------------------------------------------------------------------ amendes.mine (conducteur)
$router->register('amendes.mine', static function () use (&$sessionCourante, $formaterAmende): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];

    $pdo = Database::get(Config::all());
    $repo = new AmendesRepository($pdo, $entrepriseId);
    $regles = new ReglesFrance();

    // Cloisonnement strict : uniquement les amendes désignées au nom de ce conducteur.
    $rows = $repo->listPourConducteur($conducteurId);

    Response::success([
        'amendes' => array_map(static fn (array $r): array => $formaterAmende($r, $regles, true), $rows),
    ]);
}, ['GET']);

// ------------------------------------------------------------------ amendes.reglages.get / save (A13)
$router->register('amendes.reglages.get', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new SinistresAmendesReglagesRepository($pdo, $entrepriseId);

    Response::success(['reglages' => $repo->get()]);
}, ['GET']);

$router->register('amendes.reglages.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $pdo = Database::get(Config::all());
    $repo = new SinistresAmendesReglagesRepository($pdo, $entrepriseId);
    $actuels = $repo->get();

    $bool = static fn (string $k, bool $defaut): bool => array_key_exists($k, $payload) ? (bool) $payload[$k] : $defaut;

    $emailActuel = $actuels['assureurEmail'];
    $assureurEmail = array_key_exists('assureur_email', $payload)
        ? (trim((string) ($payload['assureur_email'] ?? '')) === ''
            ? null
            : (Validator::estInchange($payload['assureur_email'], $emailActuel)
                ? $emailActuel
                : Validator::email($payload['assureur_email'], 'L’adresse', 160, 'assureur_email')))
        : $emailActuel;

    $telActuel = $actuels['assureurTelephone'];
    $assureurTel = array_key_exists('assureur_telephone', $payload)
        ? (Validator::estInchange($payload['assureur_telephone'], $telActuel, true)
            ? $telActuel
            : Validator::telephone($payload['assureur_telephone'], 'Le téléphone sinistres', 'assureur_telephone', true))
        : $telActuel;

    $franchise = array_key_exists('franchise_centimes', $payload)
        ? ($payload['franchise_centimes'] === null || $payload['franchise_centimes'] === ''
            ? null
            : Validator::montantCentimes($payload['franchise_centimes'], 10000000, 'La franchise', 'franchise_centimes'))
        : $actuels['franchiseCentimes'];

    $repo->save([
        'rappeler_amendes' => $bool('rappeler_amendes', $actuels['rappelerAmendes']),
        'rappeler_sinistres' => $bool('rappeler_sinistres', $actuels['rappelerSinistres']),
        'prevenir_conducteur' => $bool('prevenir_conducteur', $actuels['prevenirConducteur']),
        'assureur_nom' => array_key_exists('assureur_nom', $payload)
            ? Validator::optionalText($payload['assureur_nom'], 'L’assureur', 120, 'assureur_nom')
            : $actuels['assureurNom'],
        'assureur_contrat' => array_key_exists('assureur_contrat', $payload)
            ? Validator::optionalText($payload['assureur_contrat'], 'Le numéro de contrat', 80, 'assureur_contrat')
            : $actuels['assureurContrat'],
        'assureur_telephone' => $assureurTel,
        'assureur_email' => $assureurEmail,
        'franchise_centimes' => $franchise,
        'lecture_auto_avis' => $bool('lecture_auto_avis', $actuels['lectureAutoAvis']),
    ]);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'sinistres_amendes.reglages_modifies',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success(['reglages' => $repo->get()]);
}, ['POST']);
