<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AnomaliesRepository;
use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\PleinsRepository;
use PrimeFleet\Repositories\RelevesKmRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\Ia\PreparationDocument;
use PrimeFleet\Services\LectureAnomalieService;
use PrimeFleet\Services\LectureCompteurService;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\NotificationsConducteurService;
use PrimeFleet\Services\PhotosDuJourService;
use PrimeFleet\Support\ConseilsAnomalie;
use PrimeFleet\Support\Database;

/**
 * Routes API : espace conducteur (relevés km, pleins, anomalies, historique, factures, réglages).
 * Inclus par public/api/index.php.
 */

$buildStorageConducteur = static function (): DocumentStorageService {
    $configured = Config::get('uploads.dir');
    $dir = is_string($configured) && $configured !== ''
        ? $configured
        : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'uploads';
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);

    return new DocumentStorageService($dir, $maxBytes > 0 ? $maxBytes : 10485760);
};

$validerDateHeure = static function (mixed $raw, string $libelle, ?string $champApi = null): string {
    if ($raw === null || $raw === '') {
        return date('Y-m-d H:i:s');
    }
    if (!is_string($raw)) {
        Validator::fail($libelle . ' est invalide.', $champApi);
    }
    $s = trim($raw);
    $formats = ['Y-m-d H:i:s', 'Y-m-d H:i', 'Y-m-d\TH:i:s', 'Y-m-d\TH:i', 'Y-m-d'];
    $dt = null;
    foreach ($formats as $fmt) {
        $parsed = DateTimeImmutable::createFromFormat('!' . $fmt, $s);
        if ($parsed !== false && $parsed->format($fmt) === $s) {
            $dt = $fmt === 'Y-m-d' ? $parsed->setTime((int) date('H'), (int) date('i'), 0) : $parsed;
            break;
        }
    }
    if ($dt === null) {
        Validator::fail($libelle . ' est invalide.', $champApi);
    }
    if ($dt->getTimestamp() > time() + 900) {
        Validator::fail('La date ne peut pas être dans le futur.', $champApi);
    }

    return $dt->format('Y-m-d H:i:s');
};

$vehiculeActuelConducteur = static function (\PDO $pdo, string $entrepriseId, string $conducteurId): array {
    $v = (new VehiculesRepository($pdo, $entrepriseId))->findActiveForConducteur($conducteurId);
    if ($v === null) {
        Response::error('NO_ASSIGNED_VEHICLE', 'Aucun véhicule ne vous est affecté aujourd’hui.', 409);
    }

    return $v;
};

$gestionnairePrincipal = static function (\PDO $pdo, string $entrepriseId): ?array {
    $st = $pdo->prepare(
        "SELECT u.id, u.prenom, u.nom, u.email, u.telephone, e.nom AS entreprise_nom
         FROM utilisateurs u
         INNER JOIN entreprises e ON e.id = u.entreprise_id
         WHERE u.entreprise_id = ? AND u.role = 'gestionnaire' AND u.actif = 1
         ORDER BY u.cree_le ASC
         LIMIT 1"
    );
    $st->execute([$entrepriseId]);
    $row = $st->fetch(\PDO::FETCH_ASSOC);
    if (!is_array($row)) {
        return null;
    }

    return [
        'id' => (string) $row['id'],
        'prenom' => (string) $row['prenom'],
        'nom' => (string) $row['nom'],
        'email' => (string) $row['email'],
        'telephone' => $row['telephone'] !== null ? (string) $row['telephone'] : null,
        'entrepriseNom' => (string) $row['entreprise_nom'],
    ];
};

$formatReleve = static function (array $r): array {
    $valeurEffective = $r['valeur_corrigee'] !== null ? (int) $r['valeur_corrigee'] : (int) $r['valeur'];
    $prec = $r['valeur_precedente'] !== null ? (int) $r['valeur_precedente'] : null;

    return [
        'id' => (string) $r['id'],
        'vehiculeId' => (string) $r['vehicule_id'],
        'vehicule' => isset($r['v_marque']) ? [
            'marque' => (string) $r['v_marque'],
            'modele' => (string) $r['v_modele'],
            'plaque' => (string) $r['v_plaque'],
        ] : null,
        'conducteurId' => $r['conducteur_id'] !== null ? (string) $r['conducteur_id'] : null,
        'conducteur' => isset($r['c_prenom']) && $r['c_prenom'] !== null ? [
            'prenom' => (string) $r['c_prenom'],
            'nom' => (string) ($r['c_nom'] ?? ''),
        ] : null,
        'valeur' => (int) $r['valeur'],
        'valeurCorrigee' => $r['valeur_corrigee'] !== null ? (int) $r['valeur_corrigee'] : null,
        'valeurEffective' => $valeurEffective,
        'valeurPrecedente' => $prec,
        'ecart' => $prec !== null ? $valeurEffective - $prec : null,
        'releveLe' => (string) $r['releve_le'],
        'source' => (string) $r['source'],
        'statut' => (string) $r['statut'],
        'aPhoto' => $r['photo_chemin'] !== null,
        'creeLe' => (string) $r['cree_le'],
    ];
};

$formatPlein = static function (array $p): array {
    return [
        'id' => (string) $p['id'],
        'vehiculeId' => (string) $p['vehicule_id'],
        'vehicule' => isset($p['v_marque']) ? [
            'marque' => (string) $p['v_marque'],
            'modele' => (string) $p['v_modele'],
            'plaque' => (string) $p['v_plaque'],
        ] : null,
        'conducteurId' => $p['conducteur_id'] !== null ? (string) $p['conducteur_id'] : null,
        'conducteur' => isset($p['c_prenom']) && $p['c_prenom'] !== null ? [
            'prenom' => (string) $p['c_prenom'],
            'nom' => (string) ($p['c_nom'] ?? ''),
        ] : null,
        'carburant' => (string) $p['carburant'],
        'litres' => (float) $p['litres'],
        'montantCentimes' => (int) $p['montant_centimes'],
        'compteur' => $p['compteur'] !== null ? (int) $p['compteur'] : null,
        'consoL100' => $p['conso_l_100'] !== null ? (float) $p['conso_l_100'] : null,
        'station' => $p['station'] !== null ? (string) $p['station'] : null,
        'pleinLe' => (string) $p['plein_le'],
        'factureId' => $p['facture_id'] !== null ? (string) $p['facture_id'] : null,
        'factureStatut' => isset($p['facture_statut']) && $p['facture_statut'] !== null ? (string) $p['facture_statut'] : null,
        'depenseId' => $p['depense_id'] !== null ? (string) $p['depense_id'] : null,
        'creeLe' => (string) $p['cree_le'],
    ];
};

$formatAnomalie = static function (array $a, ?array $photos = null, ?array $messages = null): array {
    $res = [
        'id' => (string) $a['id'],
        'vehiculeId' => (string) $a['vehicule_id'],
        'vehicule' => isset($a['v_marque']) ? [
            'marque' => (string) $a['v_marque'],
            'modele' => (string) $a['v_modele'],
            'plaque' => (string) $a['v_plaque'],
        ] : null,
        'conducteurId' => (string) $a['conducteur_id'],
        'conducteur' => isset($a['c_prenom']) ? [
            'prenom' => (string) $a['c_prenom'],
            'nom' => (string) ($a['c_nom'] ?? ''),
        ] : null,
        'categorie' => (string) $a['categorie'],
        'description' => (string) $a['description'],
        'gravite' => (string) $a['gravite'],
        'conseilCode' => isset($a['conseil_code']) && $a['conseil_code'] !== null ? (string) $a['conseil_code'] : null,
        'compteur' => $a['compteur'] !== null ? (int) $a['compteur'] : null,
        'statut' => (string) $a['statut'],
        'nbPhotos' => isset($a['nb_photos']) ? (int) $a['nb_photos'] : ($photos !== null ? count($photos) : 0),
        'prisEnChargePar' => isset($a['pec_prenom']) && $a['pec_prenom'] !== null ? (string) $a['pec_prenom'] : null,
        'prisEnChargeLe' => $a['pris_en_charge_le'] !== null ? (string) $a['pris_en_charge_le'] : null,
        'regleePar' => isset($a['reglee_prenom']) && $a['reglee_prenom'] !== null ? (string) $a['reglee_prenom'] : null,
        'regleeLe' => $a['reglee_le'] !== null ? (string) $a['reglee_le'] : null,
        'dateReglement' => $a['date_reglement'] !== null ? (string) $a['date_reglement'] : null,
        'kmReglement' => $a['km_reglement'] !== null ? (int) $a['km_reglement'] : null,
        'noteReglement' => $a['note_reglement'] !== null ? (string) $a['note_reglement'] : null,
        'depenseId' => $a['depense_id'] !== null ? (string) $a['depense_id'] : null,
        'creeLe' => (string) $a['cree_le'],
    ];

    if ($photos !== null) {
        $res['photos'] = array_map(
            static fn (array $ph): array => [
                'id' => (string) $ph['id'],
                'nomAffiche' => (string) $ph['nom_affiche'],
                'mime' => (string) $ph['mime'],
                'aMiniature' => $ph['chemin_miniature'] !== null,
                'ordre' => (int) $ph['ordre'],
            ],
            $photos
        );
    }

    if ($messages !== null) {
        $res['messages'] = array_map(
            static fn (array $m): array => [
                'id' => (string) $m['id'],
                'auteurPrenom' => isset($m['auteur_prenom']) && $m['auteur_prenom'] !== null ? (string) $m['auteur_prenom'] : null,
                'message' => (string) $m['message'],
                'creeLe' => (string) $m['cree_le'],
            ],
            $messages
        );
    }

    return $res;
};

/** Normalise $_FILES pour 0 à 5 photos d'anomalie (photos[], photos ou photo_1..photo_5). */
$extraireFichiersPhotos = static function (): array {
    $fichiers = [];
    if (isset($_FILES['photos']) && is_array($_FILES['photos'])) {
        $p = $_FILES['photos'];
        if (is_array($p['name'] ?? null)) {
            $n = count($p['name']);
            for ($i = 0; $i < $n; $i++) {
                if ((int) ($p['error'][$i] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
                    continue;
                }
                $fichiers[] = [
                    'name' => $p['name'][$i] ?? 'photo.jpg',
                    'type' => $p['type'][$i] ?? '',
                    'tmp_name' => $p['tmp_name'][$i] ?? '',
                    'error' => $p['error'][$i] ?? UPLOAD_ERR_NO_FILE,
                    'size' => $p['size'][$i] ?? 0,
                ];
            }
        } elseif ((int) ($p['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $fichiers[] = $p;
        }
    }
    for ($i = 1; $i <= 5; $i++) {
        $k = 'photo_' . $i;
        if (isset($_FILES[$k]) && is_array($_FILES[$k]) && (int) ($_FILES[$k]['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $fichiers[] = $_FILES[$k];
        }
    }
    if (count($fichiers) > 5) {
        throw new InvalidArgumentException('Vous pouvez joindre jusqu’à 5 photos maximum.');
    }

    return $fichiers;
};

// ------------------------------------------------------ releves.lire_compteur

$router->register('releves.lire_compteur', static function (Request $request) use (
    &$sessionCourante,
    $vehiculeActuelConducteur
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $reglages = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    if (!$reglages['autoriserKm']) {
        Response::error('FEATURE_DISABLED', 'La saisie du kilométrage n’est pas activée pour les conducteurs.', 403);
    }

    // Même contrôle que releves.create : le conducteur doit avoir un véhicule actif.
    $vehiculeActuelConducteur($pdo, $entrepriseId, $conducteurId);

    $fichier = $_FILES['photo'] ?? null;
    if (!is_array($fichier) || (int) ($fichier['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new InvalidArgumentException('Aucune photo reçue.');
    }
    $tmp = (string) ($fichier['tmp_name'] ?? '');
    $taille = (int) ($fichier['size'] ?? 0);
    if ($tmp === '' || !is_uploaded_file($tmp) || $taille <= 0 || $taille > 10_485_760) {
        throw new InvalidArgumentException('La photo doit peser 10 Mo au plus.');
    }

    $finfo = new \finfo(FILEINFO_MIME_TYPE);
    $mime = strtolower((string) $finfo->file($tmp));
    if (!in_array($mime, ['image/jpeg', 'image/png'], true)) {
        throw new InvalidArgumentException('Utilisez une photo JPG ou PNG.');
    }

    $configIa = Config::get('ia', []);
    $configIa = is_array($configIa) ? $configIa : [];
    $photosService = new PhotosDuJourService($pdo, $entrepriseId, $configIa);

    $motifRefus = null;
    $reservationId = $photosService->reserverAvecMotif('compteur', $conducteurId, $motifRefus, true);
    if ($reservationId === null) {
        $etat = $motifRefus === 'global' ? 'indisponible' : 'limite';
        Response::success([
            'etat' => $etat,
            'kilometrage' => null,
            'photosJour' => $photosService->etat($conducteurId),
        ]);
    }

    $resultat = ['etat' => 'indisponible', 'kilometrage' => null];
    try {
        $coteMax = (int) ($configIa['image_cote_max'] ?? 2000);
        $prep = PreparationDocument::preparer($tmp, $mime, $coteMax, $configIa);
        if ($prep['image'] !== null && $prep['mime'] !== null) {
            $service = new LectureCompteurService($pdo, $configIa);
            $resultat = $service->analyser($prep['image'], $prep['mime'], $entrepriseId);
        }
    } finally {
        @unlink($tmp);
        if ($resultat['etat'] === 'indisponible') {
            $photosService->rendre($reservationId);
        }
    }

    Response::success([
        'etat' => $resultat['etat'],
        'kilometrage' => $resultat['kilometrage'],
        'photosJour' => $photosService->etat($conducteurId),
    ]);
}, ['POST']);

// ------------------------------------------------------ releves.create

$router->register('releves.create', static function (Request $request) use (
    &$sessionCourante,
    $buildStorageConducteur,
    $validerDateHeure,
    $vehiculeActuelConducteur,
    $formatReleve
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $reglages = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    if (!$reglages['autoriserKm']) {
        Response::error('FEATURE_DISABLED', 'La saisie du kilométrage n’est pas activée pour les conducteurs.', 403);
    }

    $contentType = strtolower((string) $request->header('Content-Type'));
    $estMultipart = str_starts_with($contentType, 'multipart/form-data');
    $p = $estMultipart ? $_POST : $request->json();

    $clientId = isset($p['client_id']) && is_string($p['client_id']) && $p['client_id'] !== ''
        ? Validator::uuid($p['client_id'], 'L’identifiant client')
        : null;

    $repo = new RelevesKmRepository($pdo, $entrepriseId);
    if ($clientId !== null) {
        $existant = $repo->findByClientId($clientId);
        if ($existant !== null) {
            if ((string) ($existant['conducteur_id'] ?? '') === $conducteurId) {
                $complet = $repo->findById((string) $existant['id']) ?? $existant;
                Response::success(['releve' => $formatReleve($complet), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
    }

    $vehicule = $vehiculeActuelConducteur($pdo, $entrepriseId, $conducteurId);
    $vehiculeId = (string) $vehicule['id'];
    $dernierKm = (int) $vehicule['kilometrage'];

    $valeur = Validator::kilometrage($p['valeur'] ?? null, true, 'valeur');
    $releveLe = $validerDateHeure($p['releve_le'] ?? null, 'La date du relevé', 'releve_le');
    $forcer = !empty($p['forcer']) || !empty($p['envoyer_quand_meme'])
        || ($p['forcer'] ?? '') === '1' || ($p['envoyer_quand_meme'] ?? '') === '1';

    $ecart = $valeur - $dernierKm;
    $aVerifier = $valeur < $dernierKm || $ecart > $reglages['seuilEcartKm'];

    if ($aVerifier && !$forcer) {
        Response::error(
            'KM_A_VERIFIER',
            $valeur < $dernierKm
                ? 'Ce kilométrage est inférieur à la dernière saisie.'
                : 'L’écart avec la dernière saisie dépasse le seuil habituel.',
            409,
            [
                'valeur' => $valeur,
                'dernierKm' => $dernierKm,
                'ecart' => $ecart,
                'seuilEcartKm' => $reglages['seuilEcartKm'],
            ]
        );
    }

    $storage = $buildStorageConducteur();
    $photo = null;
    if ($estMultipart && isset($_FILES['photo']) && is_array($_FILES['photo']) && (int) ($_FILES['photo']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
        $photo = $storage->storeUploadedFile($entrepriseId, $_FILES['photo']);
        if (!str_starts_with($photo['mime'], 'image/')) {
            $storage->deleteStoredFiles($entrepriseId, $photo['chemin_stockage'], $photo['chemin_miniature']);
            throw new InvalidArgumentException('La photo du compteur doit être une image (JPEG, PNG ou HEIC).');
        }
    }

    try {
        $releve = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $vehiculeId,
            $conducteurId,
            $valeur,
            $dernierKm,
            $releveLe,
            $aVerifier,
            $photo,
            $clientId,
            $request
        ): array {
            $repo = new RelevesKmRepository($pdo, $entrepriseId);
            $statut = $aVerifier ? 'a_verifier' : 'ok';
            $cree = $repo->create([
                'vehicule_id' => $vehiculeId,
                'conducteur_id' => $conducteurId,
                'valeur' => $valeur,
                'valeur_precedente' => $dernierKm,
                'releve_le' => $releveLe,
                'source' => 'conducteur',
                'statut' => $statut,
                'photo_chemin' => $photo['chemin_stockage'] ?? null,
                'photo_miniature' => $photo['chemin_miniature'] ?? null,
                'photo_mime' => $photo['mime'] ?? null,
                'photo_taille' => $photo['taille'] ?? null,
                'photo_sha256' => $photo['sha256'] ?? null,
                'client_id' => $clientId,
                'cree_par' => $conducteurId,
            ]);

            // Le kilométrage du véhicule n'avance qu'avec un relevé valide.
            if (!$aVerifier && $valeur >= $dernierKm) {
                $st = $pdo->prepare(
                    'UPDATE vehicules SET kilometrage = ?, date_releve_km = ? WHERE entreprise_id = ? AND id = ?'
                );
                $st->execute([$valeur, substr($releveLe, 0, 10), $entrepriseId, $vehiculeId]);
            }

            (new JournalAuditRepository($pdo, $entrepriseId))
                ->enregistrer($conducteurId, 'releve_km_creation', 'releve_km', (string) $cree['id'], $request->ip());

            return $cree;
        });
    } catch (\PDOException $e) {
        if ($photo !== null) {
            $storage->deleteStoredFiles($entrepriseId, $photo['chemin_stockage'], $photo['chemin_miniature']);
        }
        if ($e->getCode() === '23000' && $clientId !== null) {
            $existant = $repo->findByClientId($clientId);
            if ($existant !== null && (string) ($existant['conducteur_id'] ?? '') === $conducteurId) {
                $complet = $repo->findById((string) $existant['id']) ?? $existant;
                Response::success(['releve' => $formatReleve($complet), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
        throw $e;
    } catch (\Throwable $e) {
        if ($photo !== null) {
            $storage->deleteStoredFiles($entrepriseId, $photo['chemin_stockage'], $photo['chemin_miniature']);
        }
        throw $e;
    }

    \PrimeFleet\Services\NotificationsPushService::apresReponse($entrepriseId);

    Response::success(['releve' => $formatReleve($releve)], 201);
});

// ------------------------------------------------------- pleins.create

$router->register('pleins.create', static function (Request $request) use (
    &$sessionCourante,
    $validerDateHeure,
    $vehiculeActuelConducteur,
    $formatPlein
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $reglages = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    if (!$reglages['autoriserPlein']) {
        Response::error('FEATURE_DISABLED', 'La saisie des pleins n’est pas activée pour les conducteurs.', 403);
    }

    $p = $request->json();
    $clientId = isset($p['client_id']) && is_string($p['client_id']) && $p['client_id'] !== ''
        ? Validator::uuid($p['client_id'], 'L’identifiant client')
        : null;

    $pleinsRepo = new PleinsRepository($pdo, $entrepriseId);
    if ($clientId !== null) {
        $existant = $pleinsRepo->findByClientId($clientId);
        if ($existant !== null) {
            if ((string) ($existant['conducteur_id'] ?? '') === $conducteurId) {
                $complet = $pleinsRepo->findById((string) $existant['id']) ?? $existant;
                Response::success(['plein' => $formatPlein($complet), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
    }

    $vehicule = $vehiculeActuelConducteur($pdo, $entrepriseId, $conducteurId);
    $vehiculeId = (string) $vehicule['id'];
    $dernierKm = (int) $vehicule['kilometrage'];

    $carburant = Validator::enum($p['carburant'] ?? 'gazole', PleinsRepository::CARBURANTS, 'Le carburant', 'carburant');
    $litresRaw = $p['litres'] ?? null;
    if (is_string($litresRaw)) {
        $litresRaw = str_replace(',', '.', trim($litresRaw));
    }
    if (!is_numeric($litresRaw) || (float) $litresRaw <= 0) {
        Validator::fail('Le nombre de litres doit être supérieur à 0.', 'litres');
    }
    if ((float) $litresRaw > 2000) {
        Validator::fail('Le nombre de litres ne doit pas dépasser 2 000.', 'litres');
    }
    $litres = number_format((float) $litresRaw, 2, '.', '');

    $montantCentimes = Validator::montantCentimes($p['montant_centimes'] ?? null, 500000, 'Le montant', 'montant_centimes', true);

    $compteur = isset($p['compteur']) && $p['compteur'] !== '' && $p['compteur'] !== null
        ? Validator::kilometrage($p['compteur'], false, 'compteur')
        : null;
    $station = Validator::optionalText($p['station'] ?? null, 'La station', 120, 'station');
    $pleinLe = $validerDateHeure($p['plein_le'] ?? null, 'La date du plein', 'plein_le');

    $factureId = null;
    if (isset($p['facture_id']) && is_string($p['facture_id']) && $p['facture_id'] !== '') {
        $factureId = Validator::uuid($p['facture_id'], 'La facture');
        $facture = (new FacturesRepository($pdo, $entrepriseId))->find($factureId);
        if ($facture === null || (string) ($facture['cree_par'] ?? '') !== $conducteurId) {
            Response::error('NOT_FOUND', 'Facture introuvable.', 404);
        }
    }

    // Consommation calculée (L/100 km) d'après le dernier plein avec compteur (ou le dernier compteur véhicule).
    $conso = null;
    if ($compteur !== null) {
        $precPlein = $pleinsRepo->dernierAvecCompteur($vehiculeId, $pleinLe);
        $baseKm = $precPlein !== null ? (int) $precPlein['compteur'] : ($dernierKm > 0 ? $dernierKm : null);
        if ($baseKm !== null && $compteur > $baseKm) {
            $delta = $compteur - $baseKm;
            $calc = ((float) $litres / $delta) * 100.0;
            if ($calc > 0 && $calc < 100) {
                $conso = number_format($calc, 2, '.', '');
            }
        }
    }

    try {
        $plein = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $vehiculeId,
            $conducteurId,
            $dernierKm,
            $reglages,
            $carburant,
            $litres,
            $montantCentimes,
            $compteur,
            $conso,
            $station,
            $pleinLe,
            $factureId,
            $clientId,
            $request
        ): array {
            $depensesRepo = new DepensesRepository($pdo, $entrepriseId);
            $depenseId = $depensesRepo->creer([
                'vehicule_id' => $vehiculeId,
                'conducteur_id' => $conducteurId,
                'categorie' => 'carburant',
                'categorie_perso_id' => null,
                'libelle' => null,
                'date_depense' => substr($pleinLe, 0, 10),
                'montant_centimes' => $montantCentimes,
                'tva_centimes' => null,
                'fournisseur' => $station,
                'note' => null,
                'km' => $compteur,
                'litres' => $litres,
                'facture_id' => $factureId,
                'cree_par' => $conducteurId,
            ]);

            $releveKmId = null;
            if ($compteur !== null) {
                $ecart = $compteur - $dernierKm;
                $aVerifier = $compteur < $dernierKm || $ecart > $reglages['seuilEcartKm'];
                $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
                $rel = $relevesRepo->create([
                    'vehicule_id' => $vehiculeId,
                    'conducteur_id' => $conducteurId,
                    'valeur' => $compteur,
                    'valeur_precedente' => $dernierKm,
                    'releve_le' => $pleinLe,
                    'source' => 'plein',
                    'statut' => $aVerifier ? 'a_verifier' : 'ok',
                    'cree_par' => $conducteurId,
                ]);
                $releveKmId = (string) $rel['id'];

                if (!$aVerifier && $compteur >= $dernierKm) {
                    $st = $pdo->prepare(
                        'UPDATE vehicules SET kilometrage = ?, date_releve_km = ? WHERE entreprise_id = ? AND id = ?'
                    );
                    $st->execute([$compteur, substr($pleinLe, 0, 10), $entrepriseId, $vehiculeId]);
                }
            }

            $cree = (new PleinsRepository($pdo, $entrepriseId))->create([
                'vehicule_id' => $vehiculeId,
                'conducteur_id' => $conducteurId,
                'carburant' => $carburant,
                'litres' => $litres,
                'montant_centimes' => $montantCentimes,
                'compteur' => $compteur,
                'conso_l_100' => $conso,
                'station' => $station,
                'plein_le' => $pleinLe,
                'facture_id' => $factureId,
                'depense_id' => $depenseId,
                'releve_km_id' => $releveKmId,
                'client_id' => $clientId,
                'cree_par' => $conducteurId,
            ]);

            (new JournalAuditRepository($pdo, $entrepriseId))
                ->enregistrer($conducteurId, 'plein_creation', 'plein', (string) $cree['id'], $request->ip());

            return $cree;
        });
    } catch (\PDOException $e) {
        if ($e->getCode() === '23000' && $clientId !== null) {
            $existant = $pleinsRepo->findByClientId($clientId);
            if ($existant !== null && (string) ($existant['conducteur_id'] ?? '') === $conducteurId) {
                $complet = $pleinsRepo->findById((string) $existant['id']) ?? $existant;
                Response::success(['plein' => $formatPlein($complet), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
        throw $e;
    }

    \PrimeFleet\Services\NotificationsPushService::apresReponse($entrepriseId);

    Response::success(['plein' => $formatPlein($plein)], 201);
});

// ---------------------------------------------------- anomalies.lire_photo

$router->register('anomalies.lire_photo', static function (Request $request) use (
    &$sessionCourante,
    $vehiculeActuelConducteur
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $reglages = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    if (!$reglages['autoriserAnomalie']) {
        Response::error('FEATURE_DISABLED', 'Le signalement d’anomalies n’est pas activé pour les conducteurs.', 403);
    }

    // Même contrôle que anomalies.create : le conducteur doit avoir un véhicule actif.
    $vehiculeActuelConducteur($pdo, $entrepriseId, $conducteurId);

    $fichier = $_FILES['photo'] ?? null;
    if (!is_array($fichier) || (int) ($fichier['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new InvalidArgumentException('Aucune photo reçue.');
    }
    $tmp = (string) ($fichier['tmp_name'] ?? '');
    $taille = (int) ($fichier['size'] ?? 0);
    if ($tmp === '' || !is_uploaded_file($tmp) || $taille <= 0 || $taille > 10_485_760) {
        throw new InvalidArgumentException('La photo doit peser 10 Mo au plus.');
    }

    $finfo = new \finfo(FILEINFO_MIME_TYPE);
    $mime = strtolower((string) $finfo->file($tmp));
    if (!in_array($mime, ['image/jpeg', 'image/png'], true)) {
        throw new InvalidArgumentException('Utilisez une photo JPG ou PNG.');
    }

    $configIa = Config::get('ia', []);
    $configIa = is_array($configIa) ? $configIa : [];
    $photosService = new PhotosDuJourService($pdo, $entrepriseId, $configIa);

    $motifRefus = null;
    $reservationId = $photosService->reserverAvecMotif('anomalie', $conducteurId, $motifRefus, true);
    if ($reservationId === null) {
        $etat = $motifRefus === 'global' ? 'indisponible' : 'limite';
        Response::success([
            'etat' => $etat,
            'categorie' => null,
            'description' => null,
            'gravite' => null,
            'conseil' => null,
            'photosJour' => $photosService->etat($conducteurId),
        ]);
    }

    $resultat = ['etat' => 'indisponible', 'categorie' => null, 'description' => null, 'gravite' => null, 'conseil' => null];
    try {
        $coteMax = (int) ($configIa['image_cote_max'] ?? 2000);
        $prep = PreparationDocument::preparer($tmp, $mime, $coteMax, $configIa);
        if ($prep['image'] !== null && $prep['mime'] !== null) {
            $service = new LectureAnomalieService($pdo, $configIa);
            $resultat = $service->analyser($prep['image'], $prep['mime'], $entrepriseId);
        }
    } finally {
        @unlink($tmp);
        if ($resultat['etat'] === 'indisponible') {
            $photosService->rendre($reservationId);
        }
    }

    Response::success([
        'etat' => $resultat['etat'],
        'categorie' => $resultat['categorie'],
        'description' => $resultat['description'],
        'gravite' => $resultat['gravite'],
        'conseil' => $resultat['conseil'],
        'photosJour' => $photosService->etat($conducteurId),
    ]);
}, ['POST']);

// ---------------------------------------------------- anomalies.create

$router->register('anomalies.create', static function (Request $request) use (
    &$sessionCourante,
    $buildStorageConducteur,
    $vehiculeActuelConducteur,
    $extraireFichiersPhotos,
    $formatAnomalie
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $reglages = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    if (!$reglages['autoriserAnomalie']) {
        Response::error('FEATURE_DISABLED', 'Le signalement d’anomalies n’est pas activé pour les conducteurs.', 403);
    }

    $p = $_POST;
    $clientId = isset($p['client_id']) && is_string($p['client_id']) && $p['client_id'] !== ''
        ? Validator::uuid($p['client_id'], 'L’identifiant client')
        : null;

    $anomaliesRepo = new AnomaliesRepository($pdo, $entrepriseId);
    if ($clientId !== null) {
        $existante = $anomaliesRepo->findByClientId($clientId);
        if ($existante !== null) {
            if ((string) $existante['conducteur_id'] === $conducteurId) {
                $photos = $anomaliesRepo->listPhotos((string) $existante['id']);
                $messages = $anomaliesRepo->listMessages((string) $existante['id']);
                Response::success(['anomalie' => $formatAnomalie($existante, $photos, $messages), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
    }

    $vehicule = $vehiculeActuelConducteur($pdo, $entrepriseId, $conducteurId);
    $vehiculeId = (string) $vehicule['id'];

    $categorie = Validator::enum($p['categorie'] ?? null, AnomaliesRepository::CATEGORIES, 'La catégorie', 'categorie');
    $rawDesc = $p['description'] ?? null;
    if (!is_string($rawDesc)) {
        Validator::fail('Décrivez en 3 à 500 caractères.', 'description');
    }
    $description = trim($rawDesc);
    $descLen = mb_strlen($description, 'UTF-8');
    if ($descLen < 3 || $descLen > 500) {
        Validator::fail('Décrivez en 3 à 500 caractères.', 'description');
    }
    $gravite = Validator::enum($p['gravite'] ?? 'oui', AnomaliesRepository::GRAVITES, 'La gravité', 'gravite');
    // Code de conseil facultatif : un code inconnu ou vide est stocké NULL sans refuser le signalement.
    $conseilCode = ConseilsAnomalie::valider($p['conseil_code'] ?? null);
    $compteur = isset($p['compteur']) && $p['compteur'] !== ''
        ? Validator::kilometrage($p['compteur'], false, 'compteur')
        : (int) $vehicule['kilometrage'];

    $fichiers = $extraireFichiersPhotos();
    $storage = $buildStorageConducteur();
    $stockees = [];
    try {
        foreach ($fichiers as $idx => $f) {
            $st = $storage->storeUploadedFile($entrepriseId, $f);
            if (!str_starts_with($st['mime'], 'image/')) {
                $storage->deleteStoredFiles($entrepriseId, $st['chemin_stockage'], $st['chemin_miniature']);
                throw new InvalidArgumentException('Les photos d’anomalie doivent être des images (JPEG, PNG ou HEIC).');
            }
            $nom = mb_substr(trim(pathinfo(basename((string) ($f['name'] ?? 'Photo')), PATHINFO_FILENAME)), 0, 120, 'UTF-8');
            $stockees[] = $st + ['nom_affiche' => $nom !== '' ? $nom : ('Photo ' . ($idx + 1)), 'ordre' => $idx + 1];
        }

        $resultat = Repository::enTransaction($pdo, static function () use (
            $pdo,
            $entrepriseId,
            $vehiculeId,
            $conducteurId,
            $categorie,
            $description,
            $gravite,
            $conseilCode,
            $compteur,
            $clientId,
            $stockees,
            $request
        ): array {
            $repo = new AnomaliesRepository($pdo, $entrepriseId);
            $anomalie = $repo->create([
                'vehicule_id' => $vehiculeId,
                'conducteur_id' => $conducteurId,
                'categorie' => $categorie,
                'description' => $description,
                'gravite' => $gravite,
                'conseil_code' => $conseilCode,
                'compteur' => $compteur,
                'client_id' => $clientId,
            ]);
            $anomalieId = (string) $anomalie['id'];
            foreach ($stockees as $ph) {
                $repo->addPhoto([
                    'anomalie_id' => $anomalieId,
                    'nom_affiche' => $ph['nom_affiche'],
                    'chemin_stockage' => $ph['chemin_stockage'],
                    'chemin_miniature' => $ph['chemin_miniature'],
                    'mime' => $ph['mime'],
                    'taille' => $ph['taille'],
                    'sha256' => $ph['sha256'],
                    'ordre' => $ph['ordre'],
                ]);
            }
            (new JournalAuditRepository($pdo, $entrepriseId))
                ->enregistrer($conducteurId, 'anomalie_creation', 'anomalie', $anomalieId, $request->ip());

            return [
                'anomalie' => $repo->findById($anomalieId) ?? $anomalie,
                'photos' => $repo->listPhotos($anomalieId),
            ];
        });
    } catch (\PDOException $e) {
        foreach ($stockees as $ph) {
            $storage->deleteStoredFiles($entrepriseId, $ph['chemin_stockage'], $ph['chemin_miniature']);
        }
        if ($e->getCode() === '23000' && $clientId !== null) {
            $existante = $anomaliesRepo->findByClientId($clientId);
            if ($existante !== null && (string) $existante['conducteur_id'] === $conducteurId) {
                $photos = $anomaliesRepo->listPhotos((string) $existante['id']);
                $messages = $anomaliesRepo->listMessages((string) $existante['id']);
                Response::success(['anomalie' => $formatAnomalie($existante, $photos, $messages), 'dejaEnregistre' => true], 200);
            }
            Response::error('CLIENT_ID_CONFLICT', 'Cet identifiant d’envoi est déjà utilisé.', 409);
        }
        throw $e;
    } catch (\Throwable $e) {
        foreach ($stockees as $ph) {
            $storage->deleteStoredFiles($entrepriseId, $ph['chemin_stockage'], $ph['chemin_miniature']);
        }
        throw $e;
    }

    // Alerte e-mail immédiate aux gestionnaires quand le conducteur répond « Non » (S15).
    if ($gravite === 'non') {
        try {
            $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
            $notif = new NotificationsConducteurService($pdo, MailerService::depuisConfig());
            $notif->envoyerAlerteNeRoulePas($entrepriseId, $resultat['anomalie'], count($resultat['photos']));
        } catch (\Throwable $e) {
            error_log('[alerte-anomalie] ' . $e->getMessage());
        }
    }

    \PrimeFleet\Services\NotificationsPushService::apresReponse($entrepriseId);

    Response::success([
        'anomalie' => $formatAnomalie($resultat['anomalie'], $resultat['photos'], []),
    ], 201);
});

// ----------------------------------------- anomalies.get & photo

$router->register('anomalies.get', static function (Request $request) use (&$sessionCourante, $formatAnomalie): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de l’anomalie');

    $pdo = Database::get(Config::all());
    $repo = new AnomaliesRepository($pdo, $entrepriseId);
    $a = $repo->findById($id);
    if ($a === null) {
        Response::error('NOT_FOUND', 'Anomalie introuvable.', 404);
    }
    if ($role === Roles::CONDUCTEUR && (string) $a['conducteur_id'] !== $acteurId) {
        Response::error('NOT_FOUND', 'Anomalie introuvable.', 404);
    }

    Response::success([
        'anomalie' => $formatAnomalie($a, $repo->listPhotos($id), $repo->listMessages($id)),
    ]);
}, ['GET']);

$router->register('anomalies.photo', static function (Request $request) use (&$sessionCourante, $buildStorageConducteur): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de la photo');
    $miniature = $request->query('miniature') === '1';
    $telecharger = $request->query('telecharger') === '1';

    $pdo = Database::get(Config::all());
    $photo = (new AnomaliesRepository($pdo, $entrepriseId))->findPhoto($id);
    if ($photo === null) {
        Response::error('NOT_FOUND', 'Photo introuvable.', 404);
    }
    if ($role === Roles::CONDUCTEUR && (string) $photo['conducteur_id'] !== $acteurId) {
        Response::error('NOT_FOUND', 'Photo introuvable.', 404);
    }

    $relatif = $miniature && $photo['chemin_miniature'] !== null
        ? (string) $photo['chemin_miniature']
        : (string) $photo['chemin_stockage'];
    $chemin = $buildStorageConducteur()->resolvePath($entrepriseId, $relatif);
    $taille = $chemin !== null ? filesize($chemin) : false;
    if ($chemin === null || $taille === false) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }

    $mime = $miniature && $photo['chemin_miniature'] !== null ? 'image/jpeg' : (string) $photo['mime'];
    $ext = match ($mime) {
        'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/heic' => 'heic', 'image/heif' => 'heif', default => 'bin',
    };
    $nom = preg_replace('/[^A-Za-z0-9._-]+/', '_', (string) $photo['nom_affiche']) ?: 'photo';
    if (!str_ends_with(strtolower($nom), '.' . $ext)) {
        $nom .= '.' . $ext;
    }
    $disposition = ($telecharger || $mime === 'image/heic' || $mime === 'image/heif') ? 'attachment' : 'inline';

    http_response_code(200);
    header('Content-Type: ' . $mime);
    header('Content-Disposition: ' . $disposition . '; filename="' . $nom . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Length: ' . (string) $taille);
    readfile($chemin);
    exit;
}, ['GET']);

// ------------------------------------ historique.mine & factures.mine

$router->register('historique.mine', static function (Request $request) use (
    &$sessionCourante,
    $formatReleve,
    $formatPlein,
    $formatAnomalie,
    $gestionnairePrincipal
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $rawFiltre = $request->query('filtre');
    $filtre = is_string($rawFiltre) && $rawFiltre !== ''
        ? Validator::enum($rawFiltre, ['tout', 'kilometrage', 'pleins', 'factures', 'anomalies', 'sinistres', 'amendes'], 'Le filtre')
        : 'tout';

    $pdo = Database::get(Config::all());
    $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
    $pleinsRepo = new PleinsRepository($pdo, $entrepriseId);
    $anomaliesRepo = new AnomaliesRepository($pdo, $entrepriseId);
    $facturesRepo = new FacturesRepository($pdo, $entrepriseId);
    $appRepo = new ApplicationConducteurRepository($pdo, $entrepriseId);

    $entrees = [];

    if ($filtre === 'tout' || $filtre === 'kilometrage') {
        foreach ($relevesRepo->listPourConducteur($conducteurId, 100) as $r) {
            if ((string) $r['source'] === 'plein' && $filtre === 'tout') {
                continue;
            }
            $entrees[] = [
                'type' => 'kilometrage',
                'date' => (string) $r['releve_le'],
                'donnees' => $formatReleve($r),
            ];
        }
    }

    if ($filtre === 'tout' || $filtre === 'pleins') {
        foreach ($pleinsRepo->listPourConducteur($conducteurId, 100) as $p) {
            $entrees[] = [
                'type' => 'plein',
                'date' => (string) $p['plein_le'],
                'donnees' => $formatPlein($p),
            ];
        }
    }

    if ($filtre === 'tout' || $filtre === 'factures') {
        foreach ($facturesRepo->listPourConducteur($conducteurId, 100) as $f) {
            $entrees[] = [
                'type' => 'facture',
                'date' => (string) $f['cree_le'],
                'donnees' => [
                    'id' => (string) $f['id'],
                    'statut' => (string) $f['statut'],
                    'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
                    'dateFacture' => $f['date_facture'] !== null ? (string) $f['date_facture'] : null,
                    'nomAffiche' => (string) $f['nom_affiche'],
                    'mime' => (string) $f['mime'],
                    'km' => $f['km'] !== null ? (int) $f['km'] : null,
                    'categorie' => $f['categorie'] !== null ? (string) $f['categorie'] : null,
                    'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
                    'litres' => $f['litres'] !== null ? (float) $f['litres'] : null,
                    'motifRefus' => $f['motif_refus'] !== null ? (string) $f['motif_refus'] : null,
                    'precisionRefus' => $f['precision_refus'] !== null ? (string) $f['precision_refus'] : null,
                    'validePar' => $f['valide_par_prenom'] !== null ? (string) $f['valide_par_prenom'] : null,
                    'vehicule' => $f['v_marque'] !== null ? [
                        'marque' => (string) $f['v_marque'],
                        'modele' => (string) $f['v_modele'],
                        'plaque' => (string) $f['v_plaque'],
                    ] : null,
                    'aMiniature' => $f['chemin_miniature'] !== null,
                    'creeLe' => (string) $f['cree_le'],
                    'misAJourLe' => (string) $f['mis_a_jour_le'],
                ],
            ];
        }
    }

    if ($filtre === 'tout' || $filtre === 'anomalies') {
        foreach ($anomaliesRepo->list(null, null, $conducteurId, 100) as $a) {
            $entrees[] = [
                'type' => 'anomalie',
                'date' => (string) $a['cree_le'],
                'donnees' => $formatAnomalie($a),
            ];
        }
    }

    if ($filtre === 'tout' || $filtre === 'sinistres') {
        $sinistresRepo = new \PrimeFleet\Repositories\SinistresRepository($pdo, $entrepriseId);
        foreach ($sinistresRepo->listPourConducteur($conducteurId) as $s) {
            // Aucun montant n'est exposé au conducteur.
            $entrees[] = [
                'type' => 'sinistre',
                'date' => (string) $s['date_sinistre'],
                'donnees' => [
                    'id' => (string) $s['id'],
                    'type' => (string) $s['type'],
                    'titre' => $s['titre'] !== null ? (string) $s['titre'] : (string) $s['type'],
                    'statut' => (string) $s['statut'],
                    'lieu' => $s['lieu'] !== null ? (string) $s['lieu'] : null,
                    'nbPhotos' => (int) ($s['nb_photos'] ?? 0),
                    'nbConstat' => (int) ($s['nb_constat'] ?? 0),
                    'vehicule' => [
                        'marque' => (string) ($s['v_marque'] ?? ''),
                        'modele' => (string) ($s['v_modele'] ?? ''),
                        'plaque' => (string) ($s['v_plaque'] ?? ''),
                    ],
                ],
            ];
        }
    }

    if ($filtre === 'tout' || $filtre === 'amendes') {
        $amendesRepo = new \PrimeFleet\Repositories\AmendesRepository($pdo, $entrepriseId);
        foreach ($amendesRepo->listPourConducteur($conducteurId) as $am) {
            $entrees[] = [
                'type' => 'amende',
                'date' => (string) $am['date_infraction'],
                'donnees' => [
                    'id' => (string) $am['id'],
                    'infraction' => (string) $am['infraction'],
                    'lieu' => $am['lieu'] !== null ? (string) $am['lieu'] : null,
                    'designeeLe' => $am['designee_le'] !== null ? (string) $am['designee_le'] : null,
                    'montantForfaitaireCentimes' => (int) $am['montant_forfaitaire_centimes'],
                    'montantMinoreCentimes' => $am['montant_minore_centimes'] !== null ? (int) $am['montant_minore_centimes'] : null,
                    'points' => (int) $am['points'],
                    'vehicule' => $am['vehicule_id'] !== null ? [
                        'marque' => (string) ($am['v_marque'] ?? ''),
                        'modele' => (string) ($am['v_modele'] ?? ''),
                        'plaque' => (string) ($am['v_plaque'] ?? ''),
                    ] : null,
                ],
            ];
        }
    }

    usort($entrees, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));

    $mois = date('Y-m');
    $statsKm = $relevesRepo->statsMoisConducteur($conducteurId, $mois);
    $dernier = $relevesRepo->dernierPourConducteur($conducteurId);

    Response::success([
        'entrees' => $entrees,
        'ceMois' => [
            'km' => $statsKm['km'],
            'nbReleves' => $statsKm['nbReleves'],
            'nbPleins' => $pleinsRepo->countMoisConducteur($conducteurId, $mois),
            'nbFactures' => $facturesRepo->countMoisConducteur($conducteurId, $mois),
        ],
        'dernierReleve' => $dernier !== null ? [
            'valeur' => (int) ($dernier['valeur_corrigee'] ?? $dernier['valeur']),
            'releveLe' => (string) $dernier['releve_le'],
            'statut' => (string) $dernier['statut'],
        ] : null,
        'anomaliesOuvertes' => array_map($formatAnomalie, $anomaliesRepo->list('ouvertes', null, $conducteurId, 10)),
        'gestionnaire' => $gestionnairePrincipal($pdo, $entrepriseId),
        'reglages' => $appRepo->getReglages() + [
            'lectureAuto' => (new DepensesRepository($pdo, $entrepriseId))->reglagesLecture()['lectureAuto'],
        ],
    ]);
}, ['GET']);

$router->register('factures.mine', static function () use (&$sessionCourante, $gestionnairePrincipal): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $rows = (new FacturesRepository($pdo, $entrepriseId))->listPourConducteur($conducteurId, 100);
    $factures = array_map(
        static fn (array $f): array => [
            'id' => (string) $f['id'],
            'statut' => (string) $f['statut'],
            'nomAffiche' => (string) $f['nom_affiche'],
            'mime' => (string) $f['mime'],
            'aMiniature' => $f['chemin_miniature'] !== null,
            'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
            'dateFacture' => $f['date_facture'] !== null ? (string) $f['date_facture'] : null,
            'categorie' => $f['categorie'] !== null ? (string) $f['categorie'] : null,
            'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
            'litres' => $f['litres'] !== null ? (float) $f['litres'] : null,
            'motifRefus' => $f['motif_refus'] !== null ? (string) $f['motif_refus'] : null,
            'precisionRefus' => $f['precision_refus'] !== null ? (string) $f['precision_refus'] : null,
            'validePar' => $f['valide_par_prenom'] !== null ? (string) $f['valide_par_prenom'] : null,
            'vehicule' => $f['v_marque'] !== null ? [
                'marque' => (string) $f['v_marque'],
                'modele' => (string) $f['v_modele'],
                'plaque' => (string) $f['v_plaque'],
            ] : null,
            'creeLe' => (string) $f['cree_le'],
            'misAJourLe' => (string) $f['mis_a_jour_le'],
        ],
        $rows
    );

    Response::success([
        'factures' => $factures,
        'gestionnaire' => $gestionnairePrincipal($pdo, $entrepriseId),
    ]);
}, ['GET']);

// ------------------------------ conducteur.reglages.get & save

$router->register('conducteur.reglages.get', static function () use (&$sessionCourante, $gestionnairePrincipal): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());
    $repo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $uRepo = new \PrimeFleet\Repositories\UtilisateursRepository($pdo, $entrepriseId);

    Response::success([
        'preferences' => $repo->getPreferencesConducteur($conducteurId),
        'reglagesEntreprise' => $repo->getReglages(),
        'gestionnaire' => $gestionnairePrincipal($pdo, $entrepriseId),
        'infosDesignation' => $uRepo->findInfosDesignation($conducteurId),
    ]);
}, ['GET']);

$router->register('conducteur.reglages.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $pdo = Database::get(Config::all());
    $repo = new ApplicationConducteurRepository($pdo, $entrepriseId);

    if (!empty($p['pwaInstallee'])) {
        $repo->marquerPwaInstallee($conducteurId);
    }

    $actuelles = $repo->getPreferencesConducteur($conducteurId);
    $prefs = $repo->savePreferencesConducteur($conducteurId, [
        'emailRappelKm' => array_key_exists('emailRappelKm', $p) ? !empty($p['emailRappelKm']) : $actuelles['emailRappelKm'],
        'emailReponsesAnomalies' => array_key_exists('emailReponsesAnomalies', $p) ? !empty($p['emailReponsesAnomalies']) : $actuelles['emailReponsesAnomalies'],
        'emailEcheances' => array_key_exists('emailEcheances', $p) ? !empty($p['emailEcheances']) : $actuelles['emailEcheances'],
    ]);

    Response::success(['preferences' => $prefs]);
});
