<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\AmendesRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SinistresAmendesReglagesRepository;
use PrimeFleet\Repositories\SinistresRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\Amendes\RapprochementConducteurService;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Support\Database;

/**
 * Routes API : sinistres (déclaration gestionnaire et conducteur hors ligne, étapes, assureur, clôture, onglet A12).
 * Inclus par public/api/index.php.
 */

$sinistresStorage = static function (): DocumentStorageService {
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);

    return new DocumentStorageService(dirname(__DIR__, 2) . '/storage/uploads', max(1024, $maxBytes));
};

$ajouterJoursOuvres = static function (string $dateYmd, int $jours): string {
    try {
        $dt = new \DateTimeImmutable(substr($dateYmd, 0, 10));
    } catch (\Throwable) {
        $dt = new \DateTimeImmutable('today');
    }
    $ajoutes = 0;
    while ($ajoutes < $jours) {
        $dt = $dt->modify('+1 day');
        $dow = (int) $dt->format('N'); // 1=lundi ... 7=dimanche
        if ($dow <= 5) {
            $ajoutes++;
        }
    }

    return $dt->format('Y-m-d');
};

$libelleTypeSinistre = static function (string $type): string {
    return match ($type) {
        'accrochage' => 'Accrochage',
        'collision' => 'Collision',
        'bris_de_glace' => 'Bris de glace',
        'vol' => 'Vol',
        'vandalisme' => 'Vandalisme',
        default => 'Autre sinistre',
    };
};

$formaterSinistre = static function (array $row, bool $vueConducteur = false) use ($ajouterJoursOuvres, $libelleTypeSinistre): array {
    $type = (string) $row['type'];
    $delaiJours = $type === 'vol' ? 2 : 5;
    $dateLimiteAssureur = $ajouterJoursOuvres((string) $row['date_sinistre'], $delaiJours);

    $base = [
        'id' => (string) $row['id'],
        'type' => $type,
        'titre' => $row['titre'] !== null && $row['titre'] !== '' ? (string) $row['titre'] : $libelleTypeSinistre($type),
        'dateSinistre' => (string) $row['date_sinistre'],
        'lieu' => $row['lieu'] !== null ? (string) $row['lieu'] : null,
        'compteur' => $row['compteur'] !== null ? (int) $row['compteur'] : null,
        'autreVehicule' => (int) $row['autre_vehicule'] === 1,
        'tiersInfo' => $row['tiers_info'] !== null ? (string) $row['tiers_info'] : null,
        'blesses' => (int) $row['blesses'] === 1,
        'responsabilite' => (string) $row['responsabilite'],
        'description' => $row['description'] !== null ? (string) $row['description'] : null,
        'statut' => (string) $row['statut'],
        'declareParRole' => (string) $row['declare_par_role'],
        'declarePar' => $row['d_prenom'] !== null ? trim((string) $row['d_prenom'] . ' ' . (string) ($row['d_nom'] ?? '')) : null,
        'declareAssureurLe' => $row['declare_assureur_le'] !== null ? (string) $row['declare_assureur_le'] : null,
        'numeroDossier' => $row['numero_dossier'] !== null ? (string) $row['numero_dossier'] : null,
        'clotureLe' => $row['cloture_le'] !== null ? (string) $row['cloture_le'] : null,
        'nbPhotos' => (int) ($row['nb_photos'] ?? 0),
        'nbConstat' => (int) ($row['nb_constat'] ?? 0),
        'delaiAssureurJoursOuvres' => $delaiJours,
        'dateLimiteAssureur' => $dateLimiteAssureur,
        'vehicule' => [
            'id' => (string) $row['vehicule_id'],
            'marque' => (string) ($row['v_marque'] ?? ''),
            'modele' => (string) ($row['v_modele'] ?? ''),
            'plaque' => (string) ($row['v_plaque'] ?? ''),
            'paysPlaque' => (string) ($row['v_pays_plaque'] ?? 'FR'),
            'departement' => $row['v_departement'] ?? null,
        ],
        'conducteur' => $row['conducteur_id'] !== null ? [
            'id' => (string) $row['conducteur_id'],
            'prenom' => (string) ($row['c_prenom'] ?? ''),
            'nom' => (string) ($row['c_nom'] ?? ''),
        ] : null,
        'creeLe' => (string) $row['cree_le'],
    ];

    if (!$vueConducteur) {
        $base['devisCentimes'] = $row['devis_centimes'] !== null ? (int) $row['devis_centimes'] : null;
        $base['coutReparationsCentimes'] = $row['cout_reparations_centimes'] !== null ? (int) $row['cout_reparations_centimes'] : null;
        $base['remboursementCentimes'] = $row['remboursement_centimes'] !== null ? (int) $row['remboursement_centimes'] : null;
        $base['franchiseCentimes'] = $row['franchise_centimes'] !== null ? (int) $row['franchise_centimes'] : null;
        $base['resteAChargeCentimes'] = $row['reste_a_charge_centimes'] !== null ? (int) $row['reste_a_charge_centimes'] : null;
        $base['depenseId'] = $row['depense_id'] !== null ? (string) $row['depense_id'] : null;
    }

    return $base;
};

$nomFichierSinistre = static function (array $file, string $defaut = 'document'): string {
    $base = basename((string) ($file['name'] ?? $defaut));
    $clean = trim(preg_replace('/[\x00-\x1F\x7F]+/', '', $base) ?? '');

    return $clean === '' ? $defaut : mb_substr($clean, 0, 120, 'UTF-8');
};

$extraireFichiersUpload = static function (string $cle, int $max): array {
    if (!isset($_FILES[$cle]) || !is_array($_FILES[$cle])) {
        return [];
    }
    $f = $_FILES[$cle];
    $liste = [];
    if (is_array($f['name'])) {
        $n = min(count($f['name']), $max);
        for ($i = 0; $i < $n; $i++) {
            if ((int) $f['error'][$i] === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            $liste[] = [
                'name' => $f['name'][$i],
                'type' => $f['type'][$i],
                'tmp_name' => $f['tmp_name'][$i],
                'error' => $f['error'][$i],
                'size' => $f['size'][$i],
            ];
        }
    } elseif ((int) ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
        $liste[] = $f;
    }

    return $liste;
};

// ------------------------------------------------------------------ sinistres.proposer_conducteur
$router->register('sinistres.proposer_conducteur', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $vehiculeId = Validator::uuid($request->query('vehicule_id'), 'Le véhicule');
    $date = is_string($request->query('date')) ? trim((string) $request->query('date')) : date('Y-m-d H:i:s');
    $date = str_replace('T', ' ', $date);
    if (strlen($date) === 16) {
        $date .= ':00';
    }

    $pdo = Database::get(Config::all());
    $rap = (new RapprochementConducteurService($pdo, $entrepriseId))->proposer($vehiculeId, $date);

    Response::success(['rapprochement' => $rap]);
}, ['GET']);

// ------------------------------------------------------------------ sinistres.create
$router->register('sinistres.create', static function (Request $request) use (
    &$sessionCourante,
    $sinistresStorage,
    $formaterSinistre,
    $extraireFichiersUpload,
    $nomFichierSinistre,
    $libelleTypeSinistre
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $acteurPrenom = (string) $sessionCourante['utilisateur']['prenom'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $estConducteur = $role === Roles::CONDUCTEUR;

    $isMultipart = str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $payload = $isMultipart ? $_POST : $request->json();

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);

    // Idempotence file d'attente hors ligne conducteur.
    $clientId = !empty($payload['client_id']) ? Validator::uuid($payload['client_id'], 'L’identifiant client') : null;
    if ($clientId !== null) {
        $existant = $repo->findByClientId($clientId);
        if ($existant !== null) {
            Response::success(['sinistre' => $formaterSinistre($existant, $estConducteur), 'dejaEnregistre' => true]);
        }
    }

    $type = Validator::enum($payload['type'] ?? null, SinistresRepository::TYPES, 'Le type de sinistre');
    $titre = Validator::optionalText($payload['titre'] ?? null, 'Le titre', 120) ?? $libelleTypeSinistre($type);
    $rawDate = $payload['date_sinistre'] ?? date('Y-m-d H:i:s');
    $dateStr = str_replace('T', ' ', trim((string) $rawDate));
    if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $dateStr) === 1) {
        $dateSinistre = strlen($dateStr) === 16 ? $dateStr . ':00' : $dateStr;
    } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateStr) === 1) {
        $dateSinistre = $dateStr . ' 00:00:00';
    } else {
        Validator::fail('La date du sinistre est invalide.', 'date_sinistre');
    }
    if (substr($dateSinistre, 0, 10) > date('Y-m-d') || $dateSinistre > date('Y-m-d H:i:s', time() + 900)) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_sinistre');
    }

    $lieu = Validator::optionalText($payload['lieu'] ?? null, 'Le lieu', 180, 'lieu');
    $description = Validator::optionalText($payload['description'] ?? null, 'La description', 1000, 'description');
    $tiersInfo = Validator::optionalText($payload['tiers_info'] ?? null, 'Les informations du tiers', 200, 'tiers_info');
    $autreVehicule = filter_var($payload['autre_vehicule'] ?? false, FILTER_VALIDATE_BOOLEAN);
    $blesses = filter_var($payload['blesses'] ?? false, FILTER_VALIDATE_BOOLEAN);
    $compteur = isset($payload['compteur']) && $payload['compteur'] !== '' && $payload['compteur'] !== null
        ? Validator::kilometrage($payload['compteur'], false, 'compteur')
        : null;

    if ($estConducteur) {
        // Cloisonnement strict : le conducteur ne déclare que pour son véhicule actuellement affecté.
        $aff = (new AffectationsRepository($pdo, $entrepriseId))->findOpenForConducteur($acteurId);
        if ($aff === null) {
            Response::error('AUCUN_VEHICULE', 'Aucun véhicule ne vous est affecté actuellement.', 400);
        }
        $vehiculeId = (string) $aff['vehicule_id'];
        $conducteurId = $acteurId;
        $responsabilite = 'a_determiner';
        $franchise = null;
        $devis = null;
    } else {
        $vehiculeId = Validator::uuid($payload['vehicule_id'] ?? null, 'Le véhicule');
        if ((new VehiculesRepository($pdo, $entrepriseId))->findById($vehiculeId) === null) {
            Response::error('VEHICULE_INTROUVABLE', 'Véhicule introuvable.', 404);
        }
        $conducteurId = null;
        if (!empty($payload['conducteur_id'])) {
            $conducteurId = Validator::uuid($payload['conducteur_id'], 'Le conducteur');
            if ((new UtilisateursRepository($pdo, $entrepriseId))->findById($conducteurId) === null) {
                Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
            }
        } else {
            $rap = (new RapprochementConducteurService($pdo, $entrepriseId))->proposer($vehiculeId, $dateSinistre);
            if ($rap['propose'] !== null) {
                $conducteurId = (string) $rap['propose']['conducteurId'];
            }
        }
        $responsabilite = isset($payload['responsabilite']) && $payload['responsabilite'] !== ''
            ? Validator::enum($payload['responsabilite'], SinistresRepository::RESPONSABILITES, 'La responsabilité')
            : 'a_determiner';
        $reglages = (new SinistresAmendesReglagesRepository($pdo, $entrepriseId))->get();
        $franchise = isset($payload['franchise_centimes']) && $payload['franchise_centimes'] !== ''
            ? Validator::montantCentimes($payload['franchise_centimes'], 10000000, 'La franchise', 'franchise_centimes')
            : $reglages['franchiseCentimes'];
        $devis = isset($payload['devis_centimes']) && $payload['devis_centimes'] !== ''
            ? Validator::montantCentimes($payload['devis_centimes'], 50000000, 'Le montant', 'devis_centimes')
            : null;
    }

    // Stockage des fichiers avant la transaction BDD (nettoyés si l'envoi ou la transaction échoue).
    $storage = $sinistresStorage();
    $fichiersAInserer = [];
    try {
        if ($isMultipart) {
            $ordre = 1;
            foreach ($extraireFichiersUpload('photos', 10) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'photo');
                $fichiersAInserer[] = ['categorie' => 'photo', 'ordre' => $ordre++, 'stored' => $st];
            }
            foreach ($extraireFichiersUpload('constat_recto', 1) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'constat-recto');
                $fichiersAInserer[] = ['categorie' => 'constat_recto', 'ordre' => 1, 'stored' => $st];
            }
            foreach ($extraireFichiersUpload('constat_verso', 1) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'constat-verso');
                $fichiersAInserer[] = ['categorie' => 'constat_verso', 'ordre' => 2, 'stored' => $st];
            }
            // Support alternatif champ unique « constat » (jusqu'à 2 fichiers : recto puis verso).
            $idxConstat = 1;
            foreach ($extraireFichiersUpload('constat', 2) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'constat');
                $fichiersAInserer[] = [
                    'categorie' => $idxConstat === 1 ? 'constat_recto' : 'constat_verso',
                    'ordre' => $idxConstat++,
                    'stored' => $st,
                ];
            }
        }

        $nbPhotos = count(array_filter($fichiersAInserer, static fn (array $x): bool => $x['categorie'] === 'photo'));
        $nbConstat = count(array_filter($fichiersAInserer, static fn (array $x): bool => str_starts_with($x['categorie'], 'constat_')));

        $sinistre = Repository::enTransaction($pdo, static function () use (
            $repo,
            $vehiculeId,
            $conducteurId,
            $acteurId,
            $acteurPrenom,
            $estConducteur,
            $type,
            $titre,
            $dateSinistre,
            $lieu,
            $compteur,
            $autreVehicule,
            $tiersInfo,
            $blesses,
            $responsabilite,
            $description,
            $franchise,
            $devis,
            $clientId,
            $fichiersAInserer,
            $nbPhotos,
            $nbConstat
        ): array {
            $row = $repo->create([
                'vehicule_id' => $vehiculeId,
                'conducteur_id' => $conducteurId,
                'declare_par' => $acteurId,
                'declare_par_role' => $estConducteur ? 'conducteur' : 'gestionnaire',
                'type' => $type,
                'titre' => $titre,
                'date_sinistre' => $dateSinistre,
                'lieu' => $lieu,
                'compteur' => $compteur,
                'autre_vehicule' => $autreVehicule,
                'tiers_info' => $tiersInfo,
                'blesses' => $blesses,
                'responsabilite' => $responsabilite,
                'description' => $description,
                'franchise_centimes' => $franchise,
                'devis_centimes' => $devis,
                'client_id' => $clientId,
            ]);

            foreach ($fichiersAInserer as $item) {
                $st = $item['stored'];
                $repo->addFichier([
                    'sinistre_id' => (string) $row['id'],
                    'categorie' => $item['categorie'],
                    'nom_affiche' => $st['nom_affiche'],
                    'chemin_stockage' => $st['chemin_stockage'],
                    'chemin_miniature' => $st['chemin_miniature'],
                    'mime' => $st['mime'],
                    'taille' => $st['taille'],
                    'sha256' => $st['sha256'],
                    'ordre' => $item['ordre'],
                    'cree_par' => $acteurId,
                ]);
            }

            $details = [];
            if ($nbPhotos > 0) {
                $details[] = $nbPhotos . ' photo' . ($nbPhotos > 1 ? 's' : '');
            }
            if ($nbConstat > 0) {
                $details[] = 'le constat';
            }
            $libelleEtape = $estConducteur
                ? 'Déclaré par ' . $acteurPrenom . ' depuis son téléphone'
                : 'Sinistre déclaré par ' . $acteurPrenom;

            $repo->addEtape([
                'sinistre_id' => (string) $row['id'],
                'libelle' => $libelleEtape,
                'date_etape' => substr($dateSinistre, 0, 10),
                'note' => $details !== [] ? implode(' et ', $details) : null,
                'statut' => 'fait',
                'auteur_id' => $acteurId,
            ]);

            return $repo->findById((string) $row['id']) ?? $row;
        });
    } catch (\Throwable $e) {
        foreach ($fichiersAInserer as $item) {
            $st = $item['stored'];
            $storage->deleteStoredFiles($entrepriseId, $st['chemin_stockage'], $st['chemin_miniature']);
        }
        throw $e;
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'sinistre.cree',
        'sinistre',
        (string) $sinistre['id'],
        $request->ip()
    );

    \PrimeFleet\Services\NotificationsPushService::apresReponse($entrepriseId);

    Response::success(['sinistre' => $formaterSinistre($sinistre, $estConducteur)], 201);
}, ['POST']);

// ------------------------------------------------------------------ sinistres.list
$router->register('sinistres.list', static function (Request $request) use (&$sessionCourante, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);

    $filtres = [];
    $statut = $request->query('statut');
    if (is_string($statut) && in_array($statut, ['en_cours', 'declare', 'chez_assureur', 'clos'], true)) {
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

    Response::success([
        'sinistres' => array_map(static fn (array $r): array => $formaterSinistre($r, false), $rows),
        'compteurs' => $repo->compteurs(),
        'totauxAnnee' => $repo->totauxAnnee((int) date('Y')),
    ]);
}, ['GET']);

// ------------------------------------------------------------------ sinistres.get
$router->register('sinistres.get', static function (Request $request) use (&$sessionCourante, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $userId = (string) $sessionCourante['utilisateur']['id'];
    $estConducteur = (string) $sessionCourante['utilisateur']['role'] === Roles::CONDUCTEUR;
    $id = Validator::uuid($request->query('id'), 'L’identifiant du sinistre');

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('SINISTRE_INTROUVABLE', 'Sinistre introuvable.', 404);
    }
    if ($estConducteur && (string) ($row['conducteur_id'] ?? '') !== $userId && (string) ($row['declare_par'] ?? '') !== $userId) {
        Response::error('FORBIDDEN', 'Accès refusé à ce sinistre.', 403);
    }

    $etapes = array_map(static fn (array $e): array => [
        'id' => (string) $e['id'],
        'libelle' => (string) $e['libelle'],
        'date' => (string) $e['date_etape'],
        'note' => $e['note'] !== null ? (string) $e['note'] : null,
        'statut' => (string) $e['statut'],
        'auteur' => $e['auteur_prenom'] !== null ? trim((string) $e['auteur_prenom'] . ' ' . (string) ($e['auteur_nom'] ?? '')) : null,
    ], $repo->listEtapes($id));

    $fichiers = array_map(static fn (array $f): array => [
        'id' => (string) $f['id'],
        'etapeId' => $f['etape_id'] !== null ? (string) $f['etape_id'] : null,
        'categorie' => (string) $f['categorie'],
        'nom' => (string) $f['nom_affiche'],
        'mime' => (string) $f['mime'],
        'taille' => (int) $f['taille'],
        'aMiniature' => (int) $f['a_miniature'] === 1,
        'creeLe' => (string) $f['cree_le'],
    ], $repo->listFichiers($id));

    $reponse = [
        'sinistre' => $formaterSinistre($row, $estConducteur),
        'etapes' => $etapes,
        'fichiers' => $fichiers,
    ];

    if (!$estConducteur) {
        $reglages = (new SinistresAmendesReglagesRepository($pdo, $entrepriseId))->get();
        $reponse['assureur'] = [
            'nom' => $reglages['assureurNom'],
            'contrat' => $reglages['assureurContrat'],
            'telephone' => $reglages['assureurTelephone'],
            'email' => $reglages['assureurEmail'],
            'franchiseCentimes' => $reglages['franchiseCentimes'],
        ];
    }

    Response::success($reponse);
}, ['GET']);

// ------------------------------------------------------------------ sinistres.fichier
$router->register('sinistres.fichier', static function (Request $request) use (&$sessionCourante, $sinistresStorage): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $userId = (string) $sessionCourante['utilisateur']['id'];
    $estConducteur = (string) $sessionCourante['utilisateur']['role'] === Roles::CONDUCTEUR;
    $fichierId = Validator::uuid($request->query('id'), 'Le fichier');
    $miniature = $request->query('miniature') === '1';

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    $f = $repo->findFichier($fichierId);
    if ($f === null) {
        Response::error('FICHIER_INTROUVABLE', 'Fichier introuvable.', 404);
    }

    if ($estConducteur) {
        $s = $repo->findById((string) $f['sinistre_id']);
        if ($s === null || ((string) ($s['conducteur_id'] ?? '') !== $userId && (string) ($s['declare_par'] ?? '') !== $userId)) {
            Response::error('FORBIDDEN', 'Accès refusé à ce fichier.', 403);
        }
    }

    $rel = $miniature && $f['chemin_miniature'] !== null
        ? (string) $f['chemin_miniature']
        : (string) $f['chemin_stockage'];
    $mime = $miniature && $f['chemin_miniature'] !== null ? 'image/jpeg' : (string) $f['mime'];
    $abs = $sinistresStorage()->resolvePath($entrepriseId, $rel);
    if ($abs === null || !is_file($abs)) {
        Response::error('FICHIER_INTROUVABLE', 'Fichier introuvable sur le serveur.', 404);
    }

    header('Content-Type: ' . $mime);
    header('Content-Length: ' . (string) filesize($abs));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=300');
    header('Content-Disposition: inline; filename="' . rawurlencode((string) $f['nom_affiche']) . '"');
    readfile($abs);
    exit;
}, ['GET']);

// ------------------------------------------------------------------ sinistres.declarer_assureur
$router->register('sinistres.declarer_assureur', static function (Request $request) use (&$sessionCourante, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du sinistre');
    $dateDeclaration = isset($payload['date_declaration']) && $payload['date_declaration'] !== ''
        ? Validator::date($payload['date_declaration'], 'La date de déclaration', 'date_declaration')
        : date('Y-m-d');
    if ($dateDeclaration > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_declaration');
    }
    $numeroDossier = Validator::optionalText($payload['numero_dossier'] ?? null, 'Le numéro de dossier', 80, 'numero_dossier');

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('SINISTRE_INTROUVABLE', 'Sinistre introuvable.', 404);
    }
    if ((string) $row['statut'] === 'clos') {
        Response::error('STATUT_INVALIDE', 'Ce sinistre est déjà clos.', 409);
    }
    $jourSinistre = substr((string) ($row['date_sinistre'] ?? ''), 0, 10);
    if ($jourSinistre !== '' && $dateDeclaration < $jourSinistre) {
        Validator::fail('Vérifiez la date.', 'date_declaration');
    }

    $reglages = (new SinistresAmendesReglagesRepository($pdo, $entrepriseId))->get();
    $nomAssureur = $reglages['assureurNom'] ?? 'l’assureur';

    Repository::enTransaction($pdo, static function () use ($repo, $id, $dateDeclaration, $numeroDossier, $nomAssureur, $acteurId): void {
        $repo->declarerAssureur($id, $dateDeclaration, $numeroDossier);
        $repo->addEtape([
            'sinistre_id' => $id,
            'libelle' => 'Déclaré à ' . $nomAssureur,
            'date_etape' => $dateDeclaration,
            'note' => $numeroDossier !== null ? 'dossier n° ' . $numeroDossier : null,
            'statut' => 'fait',
            'auteur_id' => $acteurId,
        ]);
    });

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'sinistre.declare_assureur',
        'sinistre',
        $id,
        $request->ip()
    );

    Response::success(['sinistre' => $formaterSinistre($repo->findById($id) ?? $row, false)]);
}, ['POST']);

// ------------------------------------------------------------------ sinistres.completer
$router->register('sinistres.completer', static function (Request $request) use (&$sessionCourante, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $payload = $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du sinistre');
    $tiersInfo = Validator::optionalText($payload['tiers_info'] ?? null, 'Les informations du tiers', 200, 'tiers_info');
    $description = Validator::optionalText($payload['description'] ?? null, 'La description', 1000, 'description');
    $devis = isset($payload['devis_centimes']) && $payload['devis_centimes'] !== ''
        ? Validator::montantCentimes($payload['devis_centimes'], 50000000, 'Le montant', 'devis_centimes')
        : null;

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('SINISTRE_INTROUVABLE', 'Sinistre introuvable.', 404);
    }
    if ((string) $row['statut'] === 'clos') {
        Response::error('STATUT_INVALIDE', 'Ce sinistre est déjà clos.', 409);
    }

    $repo->completer($id, $tiersInfo, $description, $devis);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        (string) $sessionCourante['utilisateur']['id'],
        'sinistre.complete',
        'sinistre',
        $id,
        $request->ip()
    );

    Response::success(['sinistre' => $formaterSinistre($repo->findById($id) ?? $row, false)]);
}, ['POST']);

// ------------------------------------------------------------------ sinistres.etapes.add
$router->register('sinistres.etapes.add', static function (Request $request) use (&$sessionCourante, $sinistresStorage, $extraireFichiersUpload, $nomFichierSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $isMultipart = str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $payload = $isMultipart ? $_POST : $request->json();

    $id = Validator::uuid($payload['sinistre_id'] ?? $payload['id'] ?? null, 'L’identifiant du sinistre');
    $libelle = Validator::text($payload['libelle'] ?? null, 'Le libellé de l’étape', 180, 2);
    $dateEtape = isset($payload['date_etape']) && $payload['date_etape'] !== ''
        ? Validator::date($payload['date_etape'], 'La date de l’étape')
        : date('Y-m-d');
    $note = Validator::optionalText($payload['note'] ?? null, 'La note', 500);
    $statut = isset($payload['statut']) && $payload['statut'] !== ''
        ? Validator::enum($payload['statut'], ['fait', 'a_faire'], 'Le statut de l’étape')
        : 'fait';

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    if ($repo->findById($id) === null) {
        Response::error('SINISTRE_INTROUVABLE', 'Sinistre introuvable.', 404);
    }

    $pieces = [];
    $storage = $sinistresStorage();
    try {
        if ($isMultipart) {
            foreach ($extraireFichiersUpload('pieces', 5) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'piece');
                $pieces[] = $st;
            }
        }

        $etapeId = Repository::enTransaction($pdo, static function () use ($repo, $id, $libelle, $dateEtape, $note, $statut, $pieces, $acteurId): string {
            $eid = $repo->addEtape([
                'sinistre_id' => $id,
                'libelle' => $libelle,
                'date_etape' => $dateEtape,
                'note' => $note,
                'statut' => $statut,
                'auteur_id' => $acteurId,
            ]);
            $ordre = 1;
            foreach ($pieces as $p) {
                $repo->addFichier([
                    'sinistre_id' => $id,
                    'etape_id' => $eid,
                    'categorie' => 'autre',
                    'nom_affiche' => $p['nom_affiche'],
                    'chemin_stockage' => $p['chemin_stockage'],
                    'chemin_miniature' => $p['chemin_miniature'],
                    'mime' => $p['mime'],
                    'taille' => $p['taille'],
                    'sha256' => $p['sha256'],
                    'ordre' => $ordre++,
                    'cree_par' => $acteurId,
                ]);
            }

            return $eid;
        });
    } catch (\Throwable $e) {
        foreach ($pieces as $p) {
            $storage->deleteStoredFiles($entrepriseId, $p['chemin_stockage'], $p['chemin_miniature']);
        }
        throw $e;
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'sinistre.etape_ajoutee',
        'sinistre',
        $id,
        $request->ip()
    );

    Response::success(['etapeId' => $etapeId], 201);
}, ['POST']);

// ------------------------------------------------------------------ sinistres.clore (A11)
$router->register('sinistres.clore', static function (Request $request) use (&$sessionCourante, $sinistresStorage, $extraireFichiersUpload, $nomFichierSinistre, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $isMultipart = str_contains(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $payload = $isMultipart ? $_POST : $request->json();

    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du sinistre');
    $coutReparations = Validator::montantCentimes($payload['cout_reparations_centimes'] ?? 0, 50000000, 'Le montant', 'cout_reparations_centimes');
    $remboursement = Validator::montantCentimes($payload['remboursement_centimes'] ?? 0, 50000000, 'Le montant', 'remboursement_centimes');
    $franchise = isset($payload['franchise_centimes']) && $payload['franchise_centimes'] !== '' && $payload['franchise_centimes'] !== null
        ? Validator::montantCentimes($payload['franchise_centimes'], 10000000, 'La franchise', 'franchise_centimes')
        : null;
    $clotureLe = isset($payload['cloture_le']) && $payload['cloture_le'] !== ''
        ? Validator::date($payload['cloture_le'], 'La date de clôture', 'cloture_le')
        : date('Y-m-d');
    if ($clotureLe > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'cloture_le');
    }
    $ajouterCouts = !array_key_exists('ajouter_couts', $payload)
        || filter_var($payload['ajouter_couts'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) !== false;

    $resteACharge = max(0, $coutReparations - $remboursement);

    $pdo = Database::get(Config::all());
    $repo = new SinistresRepository($pdo, $entrepriseId);
    $row = $repo->findById($id);
    if ($row === null) {
        Response::error('SINISTRE_INTROUVABLE', 'Sinistre introuvable.', 404);
    }
    $jourSinistre = substr((string) ($row['date_sinistre'] ?? ''), 0, 10);
    if ($jourSinistre !== '' && $clotureLe < $jourSinistre) {
        Validator::fail('Vérifiez la date.', 'cloture_le');
    }

    $pieces = [];
    $storage = $sinistresStorage();
    try {
        if ($isMultipart) {
            foreach ($extraireFichiersUpload('pieces', 5) as $f) {
                $st = $storage->storeUploadedFile($entrepriseId, $f);
                $st['nom_affiche'] = $nomFichierSinistre($f, 'facture');
                $pieces[] = $st;
            }
        }

        Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $repo,
            $row,
            $id,
            $coutReparations,
            $remboursement,
            $franchise,
            $resteACharge,
            $clotureLe,
            $ajouterCouts,
            $pieces,
            $acteurId
        ): void {
            $depenseId = null;
            if ($ajouterCouts && $resteACharge > 0) {
                $depRepo = new DepensesRepository($pdo, $entrepriseId);
                $catId = $depRepo->assurerCategoriePerso('Sinistres', $acteurId);
                $depenseId = $depRepo->creer([
                    'vehicule_id' => (string) $row['vehicule_id'],
                    'conducteur_id' => $row['conducteur_id'],
                    'categorie' => 'autre',
                    'categorie_perso_id' => $catId,
                    'libelle' => mb_substr((string) ($row['titre'] ?? 'Sinistre'), 0, 120, 'UTF-8'),
                    'date_depense' => $clotureLe,
                    'montant_centimes' => $resteACharge,
                    'tva_centimes' => null,
                    'fournisseur' => 'Sinistre',
                    'note' => !empty($row['numero_dossier']) ? 'Dossier n° ' . (string) $row['numero_dossier'] : null,
                    'km' => null,
                    'litres' => null,
                    'facture_id' => null,
                    'cree_par' => $acteurId,
                ]);
            }

            $repo->clore($id, [
                'cout_reparations_centimes' => $coutReparations,
                'remboursement_centimes' => $remboursement,
                'franchise_centimes' => $franchise,
                'reste_a_charge_centimes' => $resteACharge,
                'cloture_le' => $clotureLe,
                'depense_id' => $depenseId,
            ]);

            $ordre = 1;
            foreach ($pieces as $p) {
                $repo->addFichier([
                    'sinistre_id' => $id,
                    'categorie' => 'facture',
                    'nom_affiche' => $p['nom_affiche'],
                    'chemin_stockage' => $p['chemin_stockage'],
                    'chemin_miniature' => $p['chemin_miniature'],
                    'mime' => $p['mime'],
                    'taille' => $p['taille'],
                    'sha256' => $p['sha256'],
                    'ordre' => $ordre++,
                    'cree_par' => $acteurId,
                ]);
            }

            $repo->addEtape([
                'sinistre_id' => $id,
                'libelle' => 'Indemnisation et clôture',
                'date_etape' => $clotureLe,
                'note' => 'Reste à charge : ' . number_format($resteACharge / 100, 2, ',', ' ') . ' €',
                'statut' => 'fait',
                'auteur_id' => $acteurId,
            ]);
        });
    } catch (\Throwable $e) {
        foreach ($pieces as $p) {
            $storage->deleteStoredFiles($entrepriseId, $p['chemin_stockage'], $p['chemin_miniature']);
        }
        throw $e;
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'sinistre.clos',
        'sinistre',
        $id,
        $request->ip()
    );

    Response::success(['sinistre' => $formaterSinistre($repo->findById($id) ?? $row, false)]);
}, ['POST']);

// ------------------------------------------------------------------ sinistres_amendes.conducteur (onglet A12)
$router->register('sinistres_amendes.conducteur', static function (Request $request) use (&$sessionCourante, $formaterSinistre): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = Validator::uuid($request->query('conducteur_id'), 'Le conducteur');

    $pdo = Database::get(Config::all());
    $uRepo = new UtilisateursRepository($pdo, $entrepriseId);
    $user = $uRepo->findById($conducteurId);
    if ($user === null) {
        Response::error('CONDUCTEUR_INTROUVABLE', 'Conducteur introuvable.', 404);
    }

    $annee = (int) date('Y');
    $aRepo = new AmendesRepository($pdo, $entrepriseId);
    $sRepo = new SinistresRepository($pdo, $entrepriseId);

    $statsAmendes = $aRepo->statsConducteur($conducteurId, $annee);
    $amendes = $aRepo->list(['conducteur_id' => $conducteurId]);
    $sinistres = $sRepo->list(['conducteur_id' => $conducteurId]);

    $amendesFormatees = array_map(static fn (array $r): array => [
        'id' => (string) $r['id'],
        'infraction' => (string) $r['infraction'],
        'dateInfraction' => (string) $r['date_infraction'],
        'montantForfaitaireCentimes' => (int) $r['montant_forfaitaire_centimes'],
        'points' => (int) $r['points'],
        'statut' => (string) $r['statut'],
        'vehicule' => $r['vehicule_id'] !== null ? trim((string) ($r['v_marque'] ?? '') . ' ' . (string) ($r['v_modele'] ?? '')) : null,
    ], $amendes);

    Response::success([
        'stats' => [
            'amendesAnneeNb' => $statsAmendes['nbAnnee'],
            'amendesAnneeMontantCentimes' => $statsAmendes['montantAnneeCentimes'],
            'pointsRetiresEstimation' => $statsAmendes['pointsRetires'],
            'amendesADesignerNb' => $statsAmendes['nbADesigner'],
            'sinistresNb' => count($sinistres),
        ],
        'amendes' => $amendesFormatees,
        'sinistres' => array_map(static fn (array $r): array => $formaterSinistre($r, false), $sinistres),
        'infosDesignation' => $uRepo->findInfosDesignation($conducteurId),
    ]);
}, ['GET']);
