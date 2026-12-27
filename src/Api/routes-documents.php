<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\ClotureEcheanceService;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\Ia\PreparationDocument;
use PrimeFleet\Services\LectureDocumentService;
use PrimeFleet\Services\PhotosDuJourService;
use PrimeFleet\Support\Database;

/**
 * Routes API : envoi, liste, lecture et suppression des documents (véhicules et conducteurs).
 * Inclus par public/api/index.php.
 */

$typesDocument = [
    'carte_grise',
    'attestation_assurance',
    'controle_technique',
    'constat',
    'permis_recto',
    'permis_verso',
    'attestation_fco',
    'carte_conducteur',
    'autre',
];

$ciblesDocument = ['vehicule', 'conducteur'];

$buildStorage = static function (): DocumentStorageService {
    $uploadsDir = dirname(__DIR__, 2) . '/storage/uploads';
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);

    return new DocumentStorageService($uploadsDir, max(1024, $maxBytes));
};

$formatDocument = static function (array $row): array {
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
        'aMiniature' => !empty($row['a_miniature']) || !empty($row['chemin_miniature']),
        'ajoutePar' => isset($row['cree_par_prenom']) && $row['cree_par_prenom'] !== null ? (string) $row['cree_par_prenom'] : null,
        'creeLe' => (string) $row['cree_le'],
    ];
};

$peutAccederCible = static function (
    \PDO $pdo,
    string $entrepriseId,
    string $userId,
    string $role,
    string $cibleType,
    string $cibleId
): bool {
    if ($role === Roles::GESTIONNAIRE) {
        if ($cibleType === 'vehicule') {
            return (new VehiculesRepository($pdo, $entrepriseId))->findById($cibleId) !== null;
        }

        return (new UtilisateursRepository($pdo, $entrepriseId))->findById($cibleId) !== null;
    }

    // Conducteur : uniquement ses propres documents ou ceux de son véhicule affecté.
    if ($cibleType === 'conducteur') {
        return hash_equals($userId, $cibleId);
    }

    $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findActiveForConducteur($userId);

    return $vehicule !== null && hash_equals((string) $vehicule['id'], $cibleId);
};

$router->register('documents.list', static function (Request $request) use (
    &$sessionCourante,
    $ciblesDocument,
    $formatDocument,
    $peutAccederCible
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $userId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];

    $cibleType = Validator::enum($request->query('cible_type'), $ciblesDocument, 'Le type de cible');
    $cibleId = Validator::uuid($request->query('cible_id'), 'L’identifiant de la cible');

    $pdo = Database::get(Config::all());
    if (!$peutAccederCible($pdo, $entrepriseId, $userId, $role, $cibleType, $cibleId)) {
        Response::error('FORBIDDEN', 'Accès non autorisé à ces documents.', 403);
    }

    $repo = new DocumentsRepository($pdo, $entrepriseId);
    $documents = array_map($formatDocument, $repo->listForCible($cibleType, $cibleId));

    Response::success(['documents' => $documents]);
}, ['GET']);

$router->register('documents.lire', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    // Seuls les documents d'un véhicule sont lus par l'IA (jamais ceux d'un conducteur).
    $cibleTypeRaw = $_POST['cible_type'] ?? 'vehicule';
    if (!is_string($cibleTypeRaw) || strtolower(trim($cibleTypeRaw)) !== 'vehicule') {
        Response::error('FORBIDDEN', 'Seuls les documents de véhicule peuvent être lus automatiquement.', 403);
    }
    $vehiculeId = Validator::uuid($_POST['cible_id'] ?? null, 'L’identifiant du véhicule');

    $pdo = Database::get(Config::all());
    $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findById($vehiculeId);
    if ($vehicule === null) {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }

    $fichier = $_FILES['fichier'] ?? null;
    if (!is_array($fichier) || (int) ($fichier['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new \InvalidArgumentException('Aucun fichier reçu.');
    }
    $tmp = (string) ($fichier['tmp_name'] ?? '');
    $taille = (int) ($fichier['size'] ?? 0);
    if ($tmp === '' || !is_uploaded_file($tmp) || $taille <= 0 || $taille > 10_485_760) {
        throw new \InvalidArgumentException('Le fichier doit peser 10 Mo au plus.');
    }

    $finfo = new \finfo(FILEINFO_MIME_TYPE);
    $mime = strtolower((string) $finfo->file($tmp));
    $mimesAcceptes = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'];
    if (!in_array($mime, $mimesAcceptes, true)) {
        throw new \InvalidArgumentException('Utilisez un PDF, une photo JPG, PNG ou HEIC.');
    }

    $configIa = Config::get('ia', []);
    $configIa = is_array($configIa) ? $configIa : [];
    $photosService = new PhotosDuJourService($pdo, $entrepriseId, $configIa);
    $echeances = LectureDocumentService::chargerEcheances($pdo, $entrepriseId, $vehiculeId);

    $motifRefus = null;
    $reservationId = $photosService->reserverAvecMotif('document', $acteurId, $motifRefus, true);
    if ($reservationId === null) {
        $etat = $motifRefus === 'global' ? 'indisponible' : 'limite';
        @unlink($tmp);
        Response::success([
            'etat' => $etat,
            'type' => null,
            'nom' => null,
            'dateExpiration' => null,
            'faitLe' => null,
            'resultat' => null,
            'autrePlaque' => null,
            'echeances' => $echeances,
            'photosJour' => $photosService->etat($acteurId),
        ]);
    }

    $resultat = [
        'etat' => 'indisponible',
        'type' => null,
        'nom' => null,
        'dateExpiration' => null,
        'faitLe' => null,
        'resultat' => null,
        'autrePlaque' => null,
        'echeances' => $echeances,
    ];
    try {
        $coteMax = (int) ($configIa['image_cote_max'] ?? 2000);
        $prep = PreparationDocument::preparer($tmp, $mime, $coteMax, $configIa);
        if (($prep['texte'] !== null && trim($prep['texte']) !== '') || ($prep['image'] !== null && $prep['mime'] !== null)) {
            $service = new LectureDocumentService($pdo, $configIa);
            $resultat = $service->analyser($prep['texte'], $prep['image'], $prep['mime'], $entrepriseId, $vehicule);
        }
    } finally {
        @unlink($tmp);
        if ($resultat['etat'] === 'indisponible') {
            $photosService->rendre($reservationId);
        }
    }

    Response::success($resultat + ['photosJour' => $photosService->etat($acteurId)]);
}, ['POST']);

$router->register('documents.upload', static function (Request $request) use (
    &$sessionCourante,
    $ciblesDocument,
    $typesDocument,
    $buildStorage,
    $formatDocument,
    $peutAccederCible
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];

    $cibleType = Validator::enum($_POST['cible_type'] ?? null, $ciblesDocument, 'Le type de cible');
    $cibleId = Validator::uuid($_POST['cible_id'] ?? null, 'L’identifiant de la cible');
    $type = Validator::enum($_POST['type'] ?? null, $typesDocument, 'Le type de document');
    $dateExpiration = Validator::optionalDate($_POST['date_expiration'] ?? null, 'La date d’expiration');

    // Action facultative d'échéance (créer ou renouveler dans la même transaction).
    $rawEchAction = isset($_POST['echeance_action']) && is_string($_POST['echeance_action']) ? trim($_POST['echeance_action']) : '';
    $echeanceAction = $rawEchAction !== '' ? Validator::enum($rawEchAction, ['creer', 'renouveler'], 'L’action d’échéance') : null;
    $echeanceId = null;
    $echeanceFaitLe = null;
    $echeanceResultat = null;
    if ($echeanceAction !== null) {
        if ($role !== Roles::GESTIONNAIRE || $cibleType !== 'vehicule') {
            Response::error('FORBIDDEN', 'Action d’échéance réservée aux documents de véhicule.', 403, ['champ' => 'echeance']);
        }
        if (!array_key_exists($type, LectureDocumentService::DOC_VERS_ECHEANCE)) {
            Response::error('INVALID_INPUT', 'Ce type de document ne peut pas créer ni renouveler d’échéance.', 400, ['champ' => 'echeance']);
        }
        if ($dateExpiration === null) {
            Response::error('INVALID_INPUT', 'La date d’expiration est obligatoire pour l’échéance.', 400, ['champ' => 'echeance']);
        }
        $dateMaxEch = (new \DateTimeImmutable('today'))->modify('+10 years')->format('Y-m-d');
        if ($dateExpiration < '2000-01-01' || $dateExpiration > $dateMaxEch) {
            Response::error('INVALID_INPUT', 'Vérifiez la date de l’échéance.', 400, ['champ' => 'echeance']);
        }
        if ($echeanceAction === 'renouveler') {
            $echeanceId = Validator::uuid($_POST['echeance_id'] ?? null, 'L’identifiant de l’échéance');
            $echeanceFaitLe = Validator::optionalDate($_POST['echeance_fait_le'] ?? null, 'La date de réalisation') ?? date('Y-m-d');
            if ($echeanceFaitLe > date('Y-m-d')) {
                Response::error('INVALID_INPUT', 'La date de réalisation ne peut pas être dans le futur.', 400, ['champ' => 'echeance']);
            }
            $rawRes = isset($_POST['echeance_resultat']) && is_string($_POST['echeance_resultat']) ? trim($_POST['echeance_resultat']) : '';
            $echeanceResultat = $rawRes !== '' ? Validator::enum($rawRes, ClotureEcheanceService::RESULTATS, 'Le résultat') : null;
        }
    }

    if (!isset($_FILES['fichier']) || !is_array($_FILES['fichier'])) {
        throw new \InvalidArgumentException('Aucun fichier envoyé.');
    }

    $rawNom = isset($_POST['nom_affiche']) && is_string($_POST['nom_affiche']) ? trim($_POST['nom_affiche']) : '';
    if ($rawNom === '') {
        $origName = (string) ($_FILES['fichier']['name'] ?? 'Document');
        $rawNom = mb_substr(trim(pathinfo(basename($origName), PATHINFO_FILENAME)), 0, 120, 'UTF-8');
        if ($rawNom === '') {
            $rawNom = 'Document';
        }
    }
    $nomAffiche = Validator::text($rawNom, 'Le nom du document', 120, 1);

    $pdo = Database::get(Config::all());
    if (!$peutAccederCible($pdo, $entrepriseId, $acteurId, $role, $cibleType, $cibleId)) {
        Response::error('NOT_FOUND', 'Cible introuvable.', 404);
    }

    if ($echeanceAction === 'creer') {
        $vehiculeCible = (new VehiculesRepository($pdo, $entrepriseId))->findById($cibleId);
        if ($vehiculeCible === null || $vehiculeCible['archive_le'] !== null) {
            Response::error('NOT_FOUND', 'Véhicule introuvable ou archivé.', 404, ['champ' => 'echeance']);
        }
    }

    $storage = $buildStorage();
    try {
        $stored = $storage->storeUploadedFile($entrepriseId, $_FILES['fichier']);
    } catch (\InvalidArgumentException $e) {
        Response::error('INVALID_FILE', $e->getMessage(), 400, ['champ' => 'fichier']);
    }

    $erreurMetier = null;
    try {
        $created = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $acteurId,
            $cibleType,
            $cibleId,
            $type,
            $nomAffiche,
            $stored,
            $dateExpiration,
            $echeanceAction,
            $echeanceId,
            $echeanceFaitLe,
            $echeanceResultat,
            $request,
            &$erreurMetier
        ): ?array {
            $repo = new DocumentsRepository($pdo, $entrepriseId);
            $doc = $repo->create([
                'cible_type' => $cibleType,
                'cible_id' => $cibleId,
                'type' => $type,
                'nom_affiche' => $nomAffiche,
                'chemin_stockage' => $stored['chemin_stockage'],
                'chemin_miniature' => $stored['chemin_miniature'],
                'mime' => $stored['mime'],
                'taille' => $stored['taille'],
                'sha256' => $stored['sha256'],
                'date_expiration' => $dateExpiration,
                'cree_par' => $acteurId,
            ]);

            $audit = new JournalAuditRepository($pdo, $entrepriseId);
            $audit->enregistrer($acteurId, 'document_ajout', 'document', (string) $doc['id'], $request->ip());

            if ($echeanceAction !== null && $dateExpiration !== null) {
                $echRepo = new EcheancesRepository($pdo, $entrepriseId);
                $codeType = LectureDocumentService::DOC_VERS_ECHEANCE[$type];
                $typeEch = $echRepo->findTypeParCode($codeType);
                if ($typeEch === null || (int) ($typeEch['actif'] ?? 0) !== 1) {
                    $erreurMetier = ['INVALID_INPUT', 'Ce type d’échéance est désactivé.', 400, ['champ' => 'echeance']];
                    throw new \RuntimeException('ANNULER_TX');
                }
                $typeId = (string) $typeEch['id'];

                if ($echeanceAction === 'creer') {
                    $stExist = $pdo->prepare(
                        "SELECT id FROM echeances
                         WHERE entreprise_id = ? AND vehicule_id = ? AND type_id = ?
                           AND mode = 'date' AND statut IN ('a_faire', 'rdv_pris')
                         LIMIT 1 FOR UPDATE"
                    );
                    $stExist->execute([$entrepriseId, $cibleId, $typeId]);
                    if ($stExist->fetch(\PDO::FETCH_ASSOC) !== false) {
                        $erreurMetier = ['ECHEANCE_EXISTS', 'Une échéance existe déjà pour ce véhicule. Rouvrez le document pour la renouveler.', 409, ['champ' => 'echeance']];
                        throw new \RuntimeException('ANNULER_TX');
                    }
                    $nouvId = $echRepo->creer([
                        'type_id' => $typeId,
                        'cible_type' => 'vehicule',
                        'vehicule_id' => $cibleId,
                        'mode' => 'date',
                        'date_echeance' => $dateExpiration,
                        'repetition_mois' => $typeEch['frequence_mois'] ?? null,
                        'repetition_km' => $typeEch['frequence_km'] ?? null,
                    ], $acteurId, (string) $doc['id']);
                    $audit->enregistrer($acteurId, 'echeance_creation', 'echeance', $nouvId, $request->ip());
                } elseif ($echeanceAction === 'renouveler' && $echeanceId !== null && $echeanceFaitLe !== null) {
                    $row = $echRepo->findPourMiseAJour($echeanceId);
                    if (
                        $row === null
                        || (string) $row['cible_type'] !== 'vehicule'
                        || (string) ($row['vehicule_id'] ?? '') !== $cibleId
                        || (string) $row['type_id'] !== $typeId
                        || (string) $row['mode'] !== 'date'
                    ) {
                        $erreurMetier = ['NOT_FOUND', 'Échéance introuvable pour ce véhicule.', 404, ['champ' => 'echeance']];
                        throw new \RuntimeException('ANNULER_TX');
                    }
                    $errCloture = ClotureEcheanceService::cloturer($pdo, $entrepriseId, $acteurId, [
                        'id' => $echeanceId,
                        'fait_le' => $echeanceFaitLe,
                        'fait_km' => null,
                        'lieu' => null,
                        'resultat' => $echeanceResultat,
                        'prochaine_date' => $dateExpiration,
                        'prochain_km' => null,
                        'document_id' => (string) $doc['id'],
                        'ip' => $request->ip(),
                    ]);
                    if ($errCloture !== null) {
                        $detailsErr = $errCloture[3] ?? [];
                        $detailsErr['champ'] = 'echeance';
                        $erreurMetier = [$errCloture[0], $errCloture[1], $errCloture[2], $detailsErr];
                        throw new \RuntimeException('ANNULER_TX');
                    }
                }
            }

            return $doc;
        });
    } catch (\Throwable $e) {
        $storage->deleteStoredFiles($entrepriseId, $stored['chemin_stockage'], $stored['chemin_miniature']);
        if ($erreurMetier !== null) {
            Response::error($erreurMetier[0], $erreurMetier[1], $erreurMetier[2], $erreurMetier[3] ?? []);
        }
        throw $e;
    }

    Response::success(['document' => $formatDocument($created), 'echeanceModifiee' => $echeanceAction !== null], 201);
});

$router->register('documents.download', static function (Request $request) use (
    &$sessionCourante,
    $buildStorage,
    $peutAccederCible
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $userId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];

    $id = Validator::uuid($request->query('id'), 'L’identifiant du document');
    $miniature = $request->query('miniature') === '1';
    $telecharger = $request->query('telecharger') === '1';

    $pdo = Database::get(Config::all());
    $repo = new DocumentsRepository($pdo, $entrepriseId);
    $doc = $repo->findById($id);
    if ($doc === null) {
        Response::error('NOT_FOUND', 'Document introuvable.', 404);
    }

    if (!$peutAccederCible(
        $pdo,
        $entrepriseId,
        $userId,
        $role,
        (string) $doc['cible_type'],
        (string) $doc['cible_id']
    )) {
        Response::error('FORBIDDEN', 'Accès non autorisé à ce document.', 403);
    }

    $storage = $buildStorage();
    $relative = $miniature && $doc['chemin_miniature'] !== null
        ? (string) $doc['chemin_miniature']
        : (string) $doc['chemin_stockage'];
    $filePath = $storage->resolvePath($entrepriseId, $relative);
    if ($filePath === null) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }

    $mime = $miniature && $doc['chemin_miniature'] !== null ? 'image/jpeg' : (string) $doc['mime'];
    $ext = match ($mime) {
        'application/pdf' => 'pdf',
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/heic' => 'heic',
        'image/heif' => 'heif',
        default => 'bin',
    };

    $safeName = preg_replace('/[^a-zA-Z0-9._-]+/', '-', (string) $doc['nom_affiche']) ?? 'document';
    $safeName = trim($safeName, '-._');
    if ($safeName === '') {
        $safeName = 'document';
    }
    $downloadName = $safeName . '.' . $ext;
    $disposition = $telecharger || in_array($mime, ['image/heic', 'image/heif'], true) ? 'attachment' : 'inline';

    $size = filesize($filePath);
    if ($size === false) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }

    http_response_code(200);
    header('Content-Type: ' . $mime);
    header('Content-Disposition: ' . $disposition . '; filename="' . $downloadName . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Length: ' . (string) $size);
    readfile($filePath);
    exit;
}, ['GET']);

$router->register('documents.delete', static function (Request $request) use (
    &$sessionCourante,
    $buildStorage
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $id = Validator::uuid($payload['id'] ?? null, 'L’identifiant du document');

    $pdo = Database::get(Config::all());

    $deleted = Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $id,
        $request
    ): ?array {
        $repo = new DocumentsRepository($pdo, $entrepriseId);
        $doc = $repo->findById($id);
        if ($doc === null) {
            return null;
        }
        $repo->delete($id);

        $audit = new JournalAuditRepository($pdo, $entrepriseId);
        $audit->enregistrer($acteurId, 'document_suppression', 'document', $id, $request->ip());

        return $doc;
    });

    if ($deleted === null) {
        Response::error('NOT_FOUND', 'Document introuvable.', 404);
    }

    $storage = $buildStorage();
    $storage->deleteStoredFiles(
        $entrepriseId,
        (string) $deleted['chemin_stockage'],
        $deleted['chemin_miniature'] !== null ? (string) $deleted['chemin_miniature'] : null
    );

    Response::success(['id' => $id, 'supprime' => true]);
});
