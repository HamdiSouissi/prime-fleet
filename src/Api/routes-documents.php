<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\DocumentStorageService;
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

    $storage = $buildStorage();
    $stored = $storage->storeUploadedFile($entrepriseId, $_FILES['fichier']);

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
            $request
        ): array {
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

            return $doc;
        });
    } catch (\Throwable $e) {
        $storage->deleteStoredFiles($entrepriseId, $stored['chemin_stockage'], $stored['chemin_miniature']);
        throw $e;
    }

    Response::success(['document' => $formatDocument($created)], 201);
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
