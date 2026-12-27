<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\PleinsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\Ia\ClientVisionIa;
use PrimeFleet\Services\LectureFactureService;
use PrimeFleet\Services\PhotosDuJourService;
use PrimeFleet\Support\Database;
use PrimeFleet\Support\PdfSimple;

/**
 * Routes API : coûts, dépenses, factures lues par IA, catégories et réglages de lecture.
 * Inclus par public/api/index.php. Toutes les actions sont réservées au gestionnaire.
 */

$categoriesDepense = DepensesRepository::CATEGORIES;

$buildStorageCouts = static function (): DocumentStorageService {
    $maxBytes = (int) Config::get('uploads.max_bytes', 10485760);

    return new DocumentStorageService(dirname(__DIR__, 2) . '/storage/uploads', max(1024, $maxBytes));
};

$nomMois = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** Période demandée : annee (défaut), mois ou 3mois. @return array{du: string, au: string, periode: string, libelle: string} */
$resoudrePeriode = static function (Request $request) use ($nomMois): array {
    $periode = $request->query('periode');
    $periode = is_string($periode) && in_array($periode, ['mois', '3mois', 'annee'], true) ? $periode : 'annee';
    $aujourdhui = new DateTimeImmutable('today');
    if ($periode === 'annee') {
        $annee = $request->query('annee');
        $y = is_string($annee) && preg_match('/^(20\d{2})$/', $annee) === 1 ? (int) $annee : (int) $aujourdhui->format('Y');

        return ['du' => $y . '-01-01', 'au' => $y . '-12-31', 'periode' => 'annee', 'libelle' => 'Année ' . $y];
    }
    $ref = $aujourdhui;
    $mois = $request->query('mois');
    if (is_string($mois) && preg_match('/^(20\d{2})-(0[1-9]|1[0-2])$/', $mois) === 1) {
        $ref = new DateTimeImmutable($mois . '-01');
    }
    $fin = $ref->modify('last day of this month');
    $debut = $periode === 'mois' ? $ref->modify('first day of this month') : $ref->modify('first day of -2 months');

    return [
        'du' => $debut->format('Y-m-d'),
        'au' => $fin->format('Y-m-d'),
        'periode' => $periode,
        'libelle' => $periode === 'mois'
            ? ucfirst($nomMois[(int) $ref->format('n')]) . ' ' . $ref->format('Y')
            : '3 derniers mois',
    ];
};

$formatVehiculeCourt = static function (array $row, string $prefixe = 'v_'): ?array {
    return isset($row['vehicule_id']) && $row['vehicule_id'] !== null && isset($row[$prefixe . 'plaque'])
        ? [
            'id' => (string) $row['vehicule_id'],
            'marque' => (string) $row[$prefixe . 'marque'],
            'modele' => (string) $row[$prefixe . 'modele'],
            'plaque' => (string) $row[$prefixe . 'plaque'],
        ]
        : null;
};

$formatDepense = static function (array $r) use ($formatVehiculeCourt): array {
    $cond = $r['conducteur_id'] !== null && $r['cond_prenom'] !== null
        ? ['id' => (string) $r['conducteur_id'], 'prenom' => (string) $r['cond_prenom'], 'nom' => (string) $r['cond_nom']]
        : null;

    return [
        'id' => (string) $r['id'],
        'vehicule' => $formatVehiculeCourt($r),
        'flotte' => $r['vehicule_id'] === null,
        'conducteur' => $cond,
        'categorie' => (string) $r['categorie'],
        'categoriePerso' => $r['categorie_perso_id'] !== null && $r['categorie_perso_nom'] !== null
            ? ['id' => (string) $r['categorie_perso_id'], 'nom' => (string) $r['categorie_perso_nom']]
            : null,
        'libelle' => $r['libelle'] !== null ? (string) $r['libelle'] : null,
        'date' => (string) $r['date_depense'],
        'montantCentimes' => (int) $r['montant_centimes'],
        'tvaCentimes' => $r['tva_centimes'] !== null ? (int) $r['tva_centimes'] : null,
        'fournisseur' => $r['fournisseur'] !== null ? (string) $r['fournisseur'] : null,
        'note' => $r['note'] !== null ? (string) $r['note'] : null,
        'km' => $r['km'] !== null ? (int) $r['km'] : null,
        'litres' => $r['litres'] !== null ? (float) $r['litres'] : null,
        'factureId' => $r['facture_id'] !== null ? (string) $r['facture_id'] : null,
        'factureMime' => $r['facture_mime'] ?? null,
        'factureStatut' => $r['facture_statut'] ?? null,
        'ajoutePar' => $r['ajoute_par'] !== null ? (string) $r['ajoute_par'] : null,
        'creeLe' => (string) $r['cree_le'],
    ];
};

$formatFacture = static function (array $r, ?array $doublon = null) use ($formatVehiculeCourt): array {
    return [
        'id' => (string) $r['id'],
        'statut' => (string) $r['statut'],
        'nomAffiche' => (string) $r['nom_affiche'],
        'mime' => (string) $r['mime'],
        'taille' => (int) $r['taille'],
        'aMiniature' => $r['chemin_miniature'] !== null,
        'fournisseur' => $r['fournisseur'] !== null ? (string) $r['fournisseur'] : null,
        'date' => $r['date_facture'] !== null ? (string) $r['date_facture'] : null,
        'categorie' => $r['categorie'] !== null ? (string) $r['categorie'] : null,
        'montantCentimes' => $r['montant_centimes'] !== null ? (int) $r['montant_centimes'] : null,
        'tvaCentimes' => $r['tva_centimes'] !== null ? (int) $r['tva_centimes'] : null,
        'litres' => $r['litres'] !== null ? (float) $r['litres'] : null,
        'km' => $r['km'] !== null ? (int) $r['km'] : null,
        'plaqueLue' => $r['plaque_lue'] !== null ? (string) $r['plaque_lue'] : null,
        'vehicule' => $formatVehiculeCourt($r),
        'doublon' => $doublon,
        'motifRefus' => $r['motif_refus'] !== null ? (string) $r['motif_refus'] : null,
        'precisionRefus' => $r['precision_refus'] !== null ? (string) $r['precision_refus'] : null,
        'depenseId' => $r['depense_id'] !== null ? (string) $r['depense_id'] : null,
        'ajoutePar' => $r['cree_par_prenom'] !== null ? (string) $r['cree_par_prenom'] : null,
        'ajouteParNom' => $r['cree_par_prenom'] !== null ? trim((string) $r['cree_par_prenom'] . ' ' . (string) ($r['cree_par_nom'] ?? '')) : null,
        'ajouteParRole' => $r['cree_par_role'] !== null ? (string) $r['cree_par_role'] : null,
        'validePar' => $r['valide_par_prenom'] !== null ? (string) $r['valide_par_prenom'] : null,
        'creeLe' => (string) $r['cree_le'],
    ];
};

/** Décrit la dépense ou la facture dont celle-ci semble un doublon. */
$decrireDoublon = static function (\PDO $pdo, string $entrepriseId, ?string $id): ?array {
    if ($id === null) {
        return null;
    }
    $depenses = new DepensesRepository($pdo, $entrepriseId);
    $d = $depenses->find($id);
    if ($d !== null) {
        return [
            'type' => 'depense', 'id' => $id, 'fournisseur' => $d['fournisseur'], 'date' => (string) $d['date_depense'],
            'montantCentimes' => (int) $d['montant_centimes'],
            'vehicule' => $d['v_plaque'] !== null ? trim((string) $d['v_marque'] . ' ' . (string) $d['v_modele']) : null,
            'ajoutePar' => $d['ajoute_par'], 'creeLe' => (string) $d['cree_le'],
        ];
    }
    $f = (new FacturesRepository($pdo, $entrepriseId))->find($id);
    if ($f !== null) {
        return [
            'type' => 'facture', 'id' => $id, 'fournisseur' => $f['fournisseur'], 'date' => $f['date_facture'],
            'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
            'vehicule' => $f['v_plaque'] !== null ? trim((string) $f['v_marque'] . ' ' . (string) $f['v_modele']) : null,
            'ajoutePar' => $f['valide_par_prenom'] ?? $f['cree_par_prenom'], 'creeLe' => (string) $f['cree_le'],
        ];
    }

    return null;
};

/**
 * Valide les champs d'une dépense (saisie manuelle, correction ou validation d'une facture).
 *
 * @param array<string, mixed> $p
 * @return array<string, mixed>
 */
$validerDepense = static function (\PDO $pdo, string $entrepriseId, array $p) use ($categoriesDepense): array {
    $categorie = Validator::enum($p['categorie'] ?? null, $categoriesDepense, 'La catégorie', 'categorie');
    $flotte = ($p['flotte'] ?? false) === true;
    $vehiculeId = null;
    if ($flotte) {
        if ($categorie !== 'assurance') {
            Validator::fail('Seule une assurance peut être répartie sur toute la flotte.', 'vehicule_id');
        }
    } else {
        $vehiculeId = Validator::uuid($p['vehicule_id'] ?? null, 'Le véhicule', 'vehicule_id');
        if ((new VehiculesRepository($pdo, $entrepriseId))->findById($vehiculeId) === null) {
            Validator::fail('Véhicule introuvable.', 'vehicule_id');
        }
    }
    $date = Validator::date($p['date'] ?? null, 'La date', 'date');
    if ($date < '2000-01-01') {
        Validator::fail('La date doit être postérieure au 1er janvier 2000.', 'date');
    }
    if ($date > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date');
    }
    $montant = $p['montant_centimes'] ?? null;
    if (!is_int($montant) || $montant <= 0) {
        Validator::fail('Le montant doit être supérieur à 0 €.', 'montant_centimes');
    }
    if ($montant > 99999999) {
        Validator::fail('Le montant ne doit pas dépasser 999 999,99 €.', 'montant_centimes');
    }
    $tva = $p['tva_centimes'] ?? null;
    if ($tva !== null && (!is_int($tva) || $tva < 0 || $tva > $montant)) {
        Validator::fail('La TVA doit être comprise entre 0 et le montant TTC.', 'tva_centimes');
    }
    $km = Validator::kilometrage($p['km'] ?? null, false, 'km');
    $litres = null;
    if (($p['litres'] ?? null) !== null && $p['litres'] !== '') {
        if (!is_numeric($p['litres']) || (float) $p['litres'] <= 0) {
            Validator::fail('Le nombre de litres doit être supérieur à 0.', 'litres');
        }
        if ((float) $p['litres'] > 2000) {
            Validator::fail('Le nombre de litres ne doit pas dépasser 2 000.', 'litres');
        }
        $litres = number_format((float) $p['litres'], 2, '.', '');
    }
    $persoId = null;
    if (($p['categorie_perso_id'] ?? null) !== null) {
        if ($categorie !== 'autre') {
            Validator::fail('Une catégorie personnelle se range sous « Autre ».', 'categorie_perso_id');
        }
        $persoId = Validator::uuid($p['categorie_perso_id'], 'La catégorie', 'categorie_perso_id');
        if ((new DepensesRepository($pdo, $entrepriseId))->categoriePerso($persoId) === null) {
            Validator::fail('Catégorie introuvable.', 'categorie_perso_id');
        }
    }
    $depenses = new DepensesRepository($pdo, $entrepriseId);

    return [
        'vehicule_id' => $vehiculeId,
        'conducteur_id' => $vehiculeId !== null ? $depenses->conducteurAuJour($vehiculeId, $date) : null,
        'categorie' => $categorie,
        'categorie_perso_id' => $persoId,
        'libelle' => Validator::optionalText($p['libelle'] ?? null, 'Le libellé', 120, 'libelle'),
        'date_depense' => $date,
        'montant_centimes' => $montant,
        'tva_centimes' => $tva,
        'fournisseur' => Validator::optionalText($p['fournisseur'] ?? null, 'Le fournisseur', 120, 'fournisseur'),
        'note' => Validator::optionalText($p['note'] ?? null, 'La note', 200, 'note'),
        'km' => $km,
        'litres' => $categorie === 'carburant' ? $litres : null,
    ];
};

// --------------------------------------------------------------- coûts

$router->register('couts.resume', static function (Request $request) use (&$sessionCourante, $resoudrePeriode): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $p = $resoudrePeriode($request);
    $depenses = new DepensesRepository($pdo, $entrepriseId);
    $agg = $depenses->agregats($p['du'], $p['au']);

    $categories = [];
    foreach (DepensesRepository::CATEGORIES as $c) {
        $categories[] = [
            'cle' => $c,
            'centimes' => $agg['parCategorie'][$c],
            'pourcent' => $agg['total'] > 0 ? (int) round(100 * $agg['parCategorie'][$c] / $agg['total']) : 0,
        ];
    }

    // Mois affichés : tous les mois de la période (12 pour l'année, 1 ou 3 sinon, complétés à 6 pour le mobile).
    $moisListe = [];
    $debut = new DateTimeImmutable($p['du']);
    $fin = new DateTimeImmutable($p['au']);
    if ($p['periode'] !== 'annee') {
        $debut = $fin->modify('first day of -5 months');
    }
    $parMois = $p['periode'] === 'annee' ? $agg['parMois'] : $depenses->agregats($debut->format('Y-m-d'), $p['au'])['parMois'];
    for ($m = $debut; $m <= $fin; $m = $m->modify('+1 month')) {
        $cle = $m->format('Y-m');
        $parCat = array_fill_keys(DepensesRepository::CATEGORIES, 0);
        foreach ($parMois[$cle] ?? [] as $c => $v) {
            $parCat[$c] = $v;
        }
        $moisListe[] = ['mois' => $cle, 'totalCentimes' => array_sum($parCat), 'parCategorie' => $parCat];
    }

    $vehicules = $depenses->parVehicule($p['du'], $p['au']);
    $conducteurs = $depenses->parConducteur($p['du'], $p['au']);
    $km = 0;
    $coutAvecKm = 0;
    foreach ($vehicules as $v) {
        if ($v['km'] !== null) {
            $km += $v['km'];
            $coutAvecKm += $v['coutCentimes'];
        }
    }
    $plusCher = null;
    foreach ($vehicules as $v) {
        if ($v['coutKmCentimes'] !== null) {
            $plusCher = $v;
            break;
        }
    }
    $moyenneKm = $km > 0 ? $coutAvecKm / $km : null;
    $compteurs = (new FacturesRepository($pdo, $entrepriseId))->compteurs();

    Response::success([
        'periode' => $p,
        'totalCentimes' => $agg['total'],
        'coutKmMoyenCentimes' => $moyenneKm,
        'km' => $km,
        'plusCher' => $plusCher,
        'categories' => $categories,
        'mois' => $moisListe,
        'vehicules' => $vehicules,
        'conducteurs' => $conducteurs,
        'nbVehicules' => count((new VehiculesRepository($pdo, $entrepriseId))->listFiltered()),
        'factures' => $compteurs,
        'aucuneDepense' => $agg['total'] === 0 && $compteurs['toutes'] === 0
            && count($depenses->liste([], 1)) === 0,
    ]);
}, ['GET']);

// ------------------------------------------------------------ dépenses

$router->register('depenses.list', static function (Request $request) use (&$sessionCourante, $formatDepense): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $filtres = [];
    $vid = $request->query('vehicule_id');
    if (is_string($vid) && $vid !== '') {
        $filtres['vehicule_id'] = Validator::uuid($vid, 'Le véhicule');
    }
    $du = $request->query('du');
    $au = $request->query('au');
    $filtres['du'] = is_string($du) && $du !== '' ? Validator::date($du, 'La date de début') : null;
    $filtres['au'] = is_string($au) && $au !== '' ? Validator::date($au, 'La date de fin') : null;
    $limite = (int) ($request->query('limite') ?? 200);
    $rows = (new DepensesRepository($pdo, $entrepriseId))->liste($filtres, $limite);

    Response::success(['depenses' => array_map($formatDepense, $rows)]);
}, ['GET']);

$router->register('depenses.get', static function (Request $request) use (&$sessionCourante, $formatDepense): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $id = Validator::uuid($request->query('id'), 'L’identifiant de la dépense');
    $d = (new DepensesRepository($pdo, $entrepriseId))->find($id);
    if ($d === null) {
        Response::error('NOT_FOUND', 'Dépense introuvable.', 404);
    }
    Response::success(['depense' => $formatDepense($d)]);
}, ['GET']);

$router->register('depenses.create', static function (Request $request) use (
    &$sessionCourante,
    $validerDepense,
    $formatDepense
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $pdo = Database::get(Config::all());
    $champs = $validerDepense($pdo, $entrepriseId, $p);
    $factureId = null;
    if (($p['facture_id'] ?? null) !== null) {
        $factureId = Validator::uuid($p['facture_id'], 'La facture');
    }

    $cree = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $champs, $factureId, $request): array {
        $factures = new FacturesRepository($pdo, $entrepriseId);
        if ($factureId !== null) {
            $f = $factures->find($factureId);
            if ($f === null || !in_array($f['statut'], ['justificatif', 'illisible', 'a_verifier'], true) || $f['depense_id'] !== null) {
                throw new InvalidArgumentException('Ce justificatif ne peut pas être joint à une dépense.');
            }
        }
        $repo = new DepensesRepository($pdo, $entrepriseId);
        $id = $repo->creer($champs + ['facture_id' => $factureId, 'cree_par' => $acteurId]);
        if ($factureId !== null) {
            $factures->marquerLiee($factureId, $id, $f['statut'] === 'justificatif' ? 'justificatif' : 'validee', $acteurId);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'depense_ajout', 'depense', $id, $request->ip());

        return $repo->find($id) ?? [];
    });

    Response::success(['depense' => $formatDepense($cree)], 201);
});

$router->register('depenses.update', static function (Request $request) use (
    &$sessionCourante,
    $validerDepense,
    $formatDepense
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de la dépense');
    $pdo = Database::get(Config::all());
    $repo = new DepensesRepository($pdo, $entrepriseId);
    if ($repo->find($id) === null) {
        Response::error('NOT_FOUND', 'Dépense introuvable.', 404);
    }
    $champs = $validerDepense($pdo, $entrepriseId, $p);
    $repo->modifier($id, $champs);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'depense_modification', 'depense', $id, $request->ip());

    Response::success(['depense' => $formatDepense($repo->find($id) ?? [])]);
});

$router->register('depenses.delete', static function (Request $request) use (&$sessionCourante, $buildStorageCouts): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $id = Validator::uuid($request->json()['id'] ?? null, 'L’identifiant de la dépense');
    $pdo = Database::get(Config::all());

    $facture = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $request): ?array {
        $repo = new DepensesRepository($pdo, $entrepriseId);
        $d = $repo->find($id);
        if ($d === null) {
            return ['absent' => true];
        }
        $factures = new FacturesRepository($pdo, $entrepriseId);
        $f = $d['facture_id'] !== null ? $factures->find((string) $d['facture_id']) : $factures->findParDepense($id);
        $repo->supprimer($id);
        // Le justificatif disparaît avec la dépense.
        if ($f !== null) {
            $factures->supprimer((string) $f['id']);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'depense_suppression', 'depense', $id, $request->ip());

        return $f;
    });
    if (is_array($facture) && ($facture['absent'] ?? false) === true) {
        Response::error('NOT_FOUND', 'Dépense introuvable.', 404);
    }
    if (is_array($facture)) {
        $buildStorageCouts()->deleteStoredFiles(
            $entrepriseId,
            (string) $facture['chemin_stockage'],
            $facture['chemin_miniature'] !== null ? (string) $facture['chemin_miniature'] : null
        );
    }

    Response::success(['id' => $id, 'supprime' => true]);
});

// ------------------------------------------------------------ factures

$router->register('factures.upload', static function (Request $request) use (&$sessionCourante, $buildStorageCouts, $formatFacture): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $lire = ($_POST['lire'] ?? '1') !== '0';
    if (!isset($_FILES['fichier']) || !is_array($_FILES['fichier'])) {
        throw new InvalidArgumentException('Aucun fichier envoyé.');
    }
    $pdo = Database::get(Config::all());
    $vehiculeId = null;
    if ($role === Roles::CONDUCTEUR) {
        $reglagesCond = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
        if (!$reglagesCond['autoriserFacture']) {
            Response::error('FEATURE_DISABLED', 'L’envoi de factures n’est pas activé pour les conducteurs.', 403);
        }
        $vCond = (new VehiculesRepository($pdo, $entrepriseId))->findActiveForConducteur($acteurId);
        if ($vCond === null) {
            Response::error('NO_ASSIGNED_VEHICLE', 'Aucun véhicule ne vous est affecté aujourd’hui.', 409);
        }
        $vehiculeId = (string) $vCond['id'];
    } elseif (isset($_POST['vehicule_id']) && is_string($_POST['vehicule_id']) && $_POST['vehicule_id'] !== '') {
        $vehiculeId = Validator::uuid($_POST['vehicule_id'], 'Le véhicule');
        if ((new VehiculesRepository($pdo, $entrepriseId))->findById($vehiculeId) === null) {
            Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
        }
    }
    $nom = mb_substr(trim(pathinfo(basename((string) ($_FILES['fichier']['name'] ?? 'Facture')), PATHINFO_FILENAME)), 0, 120, 'UTF-8');
    $nom = $nom !== '' ? $nom : 'Facture';

    $storage = $buildStorageCouts();
    $stocke = $storage->storeUploadedFile($entrepriseId, $_FILES['fichier']);
    $lectureAuto = (new DepensesRepository($pdo, $entrepriseId))->reglagesLecture()['lectureAuto'];
    $configIa = is_array(Config::get('ia')) ? Config::get('ia') : [];
    $photosService = new PhotosDuJourService($pdo, $entrepriseId, $configIa);
    $estHeic = in_array(strtolower((string) $stocke['mime']), ['image/heic', 'image/heif'], true);
    $lectureLimitee = false;
    $reservationId = null;

    if (!$lire) {
        $statut = 'justificatif';
    } elseif ($lectureAuto && !$estHeic) {
        // Les factures sont lues en arrière-plan : ne pas refuser sur le plafond global.
        $reservationId = $photosService->reserver('facture', $acteurId, false);
        if ($reservationId === null) {
            $statut = 'a_verifier';
            $lectureLimitee = true;
        } else {
            $statut = 'en_lecture';
        }
    } else {
        $statut = 'a_verifier';
    }

    try {
        $id = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $stocke, $nom, $vehiculeId, $statut, $request): string {
            $id = (new FacturesRepository($pdo, $entrepriseId))->creer([
                'statut' => $statut, 'nom_affiche' => $nom, 'chemin_stockage' => $stocke['chemin_stockage'],
                'chemin_miniature' => $stocke['chemin_miniature'], 'mime' => $stocke['mime'], 'taille' => $stocke['taille'],
                'sha256' => $stocke['sha256'], 'vehicule_id' => $vehiculeId, 'cree_par' => $acteurId,
            ]);
            (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'facture_ajout', 'facture', $id, $request->ip());

            return $id;
        });
    } catch (\Throwable $e) {
        $storage->deleteStoredFiles($entrepriseId, $stocke['chemin_stockage'], $stocke['chemin_miniature']);
        if ($reservationId !== null) {
            $photosService->rendre($reservationId);
        }
        throw $e;
    }
    if ($statut === 'en_lecture') {
        LectureFactureService::lancerEnArrierePlan($id, $configIa);
    }
    $f = (new FacturesRepository($pdo, $entrepriseId))->find($id) ?? [];

    Response::success([
        'facture' => $formatFacture($f),
        'lectureLimitee' => $lectureLimitee,
        'photosJour' => $photosService->etat($acteurId),
    ], 201);
});

$router->register('factures.list', static function (Request $request) use (&$sessionCourante, $formatFacture, $decrireDoublon): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $statut = $request->query('statut');
    $statut = is_string($statut) && in_array($statut, ['a_verifier', 'validee', 'refusee'], true) ? $statut : null;
    $q = $request->query('q');
    $q = is_string($q) && trim($q) !== '' ? mb_substr(trim($q), 0, 60) : null;
    $repo = new FacturesRepository($pdo, $entrepriseId);
    $rows = array_values(array_filter(
        $repo->liste(['statut' => $statut, 'q' => $q]),
        static fn (array $r): bool => $statut !== null || $r['statut'] !== 'justificatif'
    ));
    $liste = array_map(static fn (array $r): array => $formatFacture($r, $decrireDoublon($pdo, $entrepriseId, $r['doublon_de'] !== null && in_array($r['statut'], ['a_verifier'], true) ? (string) $r['doublon_de'] : null)), $rows);

    Response::success(['factures' => $liste, 'compteurs' => $repo->compteurs()]);
}, ['GET']);

$router->register('factures.get', static function (Request $request) use (&$sessionCourante, $formatFacture, $decrireDoublon, $formatDepense): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $pdo = Database::get(Config::all());
    $id = Validator::uuid($request->query('id'), 'L’identifiant de la facture');
    $f = (new FacturesRepository($pdo, $entrepriseId))->find($id);
    if ($f === null) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    if ($role === Roles::CONDUCTEUR && (string) ($f['cree_par'] ?? '') !== $acteurId) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    $doublon = $role === Roles::GESTIONNAIRE && $f['doublon_de'] !== null
        ? $decrireDoublon($pdo, $entrepriseId, (string) $f['doublon_de'])
        : null;
    Response::success(['facture' => $formatFacture($f, $doublon)]);
}, ['GET']);

$router->register('factures.fichier', static function (Request $request) use (&$sessionCourante, $buildStorageCouts): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de la facture');
    $miniature = $request->query('miniature') === '1';
    $pdo = Database::get(Config::all());
    $f = (new FacturesRepository($pdo, $entrepriseId))->find($id);
    if ($f === null) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    if ($role === Roles::CONDUCTEUR && (string) ($f['cree_par'] ?? '') !== $acteurId) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    $relatif = $miniature && $f['chemin_miniature'] !== null ? (string) $f['chemin_miniature'] : (string) $f['chemin_stockage'];
    $chemin = $buildStorageCouts()->resolvePath($entrepriseId, $relatif);
    $taille = $chemin !== null ? filesize($chemin) : false;
    if ($chemin === null || $taille === false) {
        Response::error('NOT_FOUND', 'Fichier introuvable.', 404);
    }
    $mime = $miniature && $f['chemin_miniature'] !== null ? 'image/jpeg' : (string) $f['mime'];
    $ext = match ($mime) {
        'application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/heic' => 'heic', 'image/heif' => 'heif', default => 'bin',
    };
    $nom = trim((string) preg_replace('/[^a-zA-Z0-9._-]+/', '-', (string) $f['nom_affiche']), '-._');
    $nom = ($nom !== '' ? $nom : 'facture') . '.' . $ext;
    $disposition = $request->query('telecharger') === '1' || in_array($mime, ['image/heic', 'image/heif'], true) ? 'attachment' : 'inline';

    http_response_code(200);
    header('Content-Type: ' . $mime);
    header('Content-Disposition: ' . $disposition . '; filename="' . $nom . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Length: ' . (string) $taille);
    readfile($chemin);
    exit;
}, ['GET']);

$router->register('factures.valider', static function (Request $request) use (
    &$sessionCourante,
    $validerDepense,
    $formatDepense
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de la facture');
    $pdo = Database::get(Config::all());

    $depense = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $p, $validerDepense, $request): array {
        $factures = new FacturesRepository($pdo, $entrepriseId);
        $f = $factures->find($id);
        if ($f === null) {
            Response::error('NOT_FOUND', 'Facture introuvable.', 404);
        }
        if ($f['statut'] !== 'a_verifier') {
            Response::error('DOMAIN_ERROR', $f['statut'] === 'en_lecture'
                ? 'Cette facture est encore en cours de lecture.'
                : 'Cette facture ne peut plus être validée.', 409);
        }
        $champs = $validerDepense($pdo, $entrepriseId, $p);
        $repo = new DepensesRepository($pdo, $entrepriseId);
        // Si un plein conducteur lié à cette facture a déjà créé une dépense Carburant, on la met à jour sans doublon.
        $pleinLie = (new PleinsRepository($pdo, $entrepriseId))->findByFactureId($id);
        if ($pleinLie !== null && $pleinLie['depense_id'] !== null && $repo->find((string) $pleinLie['depense_id']) !== null) {
            $depenseId = (string) $pleinLie['depense_id'];
            $repo->modifier($depenseId, $champs);
            $repo->lierFacture($depenseId, $id);
        } else {
            $depenseId = $repo->creer($champs + ['facture_id' => $id, 'cree_par' => $acteurId]);
        }
        $factures->marquerValidee($id, $depenseId, $acteurId, $champs['vehicule_id']);
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'facture_validation', 'facture', $id, $request->ip());

        return $repo->find($depenseId) ?? [];
    });

    Response::success(['depense' => $formatDepense($depense)]);
});

// Le conducteur corrige la lecture de sa propre facture ; elle reste à vérifier par le gestionnaire.
$router->register('factures.completer', static function (Request $request) use (&$sessionCourante, $formatFacture): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de la facture');
    $pdo = Database::get(Config::all());
    $repo = new FacturesRepository($pdo, $entrepriseId);
    $f = $repo->find($id);
    if ($f === null || (string) $f['cree_par'] !== $acteurId) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    if (!in_array($f['statut'], ['a_verifier', 'illisible'], true)) {
        Response::error('DOMAIN_ERROR', 'Cette facture ne peut plus être modifiée.', 409);
    }
    $dateCompleter = null;
    if (($p['date'] ?? null) !== null && $p['date'] !== '') {
        $dateCompleter = Validator::date($p['date'], 'La date', 'date');
        if ($dateCompleter < '2000-01-01') {
            Validator::fail('La date doit être postérieure au 1er janvier 2000.', 'date');
        }
        if ($dateCompleter > date('Y-m-d')) {
            Validator::fail('La date ne peut pas être dans le futur.', 'date');
        }
    }
    $montantCompleter = null;
    if (($p['montant_centimes'] ?? null) !== null && $p['montant_centimes'] !== '') {
        $montantCompleter = Validator::nonNegativeInt($p['montant_centimes'], 'Le montant TTC', 99999999, 'montant_centimes');
    }
    $litresCompleter = null;
    if (($p['litres'] ?? null) !== null && $p['litres'] !== '') {
        if (!is_numeric($p['litres']) || (float) $p['litres'] <= 0) {
            Validator::fail('Le nombre de litres doit être supérieur à 0.', 'litres');
        }
        if ((float) $p['litres'] > 2000) {
            Validator::fail('Le nombre de litres ne doit pas dépasser 2 000.', 'litres');
        }
        $litresCompleter = round((float) $p['litres'], 2);
    }
    $lu = [
        'categorie' => (string) Validator::enum($p['categorie'] ?? null, DepensesRepository::CATEGORIES, 'La catégorie', 'categorie'),
        'fournisseur' => Validator::optionalText($p['fournisseur'] ?? null, 'Le fournisseur', 120, 'fournisseur'),
        'date' => $dateCompleter,
        'montant' => $montantCompleter,
        'litres' => $litresCompleter,
        'km' => ($p['km'] ?? null) !== null && $p['km'] !== '' ? Validator::kilometrage($p['km'], false, 'km') : null,
    ];
    $repo->completer($id, $acteurId, $lu);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'facture_completee', 'facture', $id, $request->ip());

    Response::success(['facture' => $formatFacture($repo->find($id) ?? $f)]);
});

// Le conducteur annule un envoi tant que la facture n'est pas traitée (« Annuler », « Reprendre la photo »).
$router->register('factures.annuler', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de la facture');
    $pdo = Database::get(Config::all());
    $repo = new FacturesRepository($pdo, $entrepriseId);
    $f = $repo->find($id);
    if ($f === null || (string) $f['cree_par'] !== $acteurId) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    if (!in_array($f['statut'], ['a_verifier', 'illisible', 'en_lecture'], true)) {
        Response::error('DOMAIN_ERROR', 'Cette facture ne peut plus être modifiée.', 409);
    }
    $repo->refuser($id, 'autre', !empty($p['remplacee']) ? 'Photo remplacée' : 'Envoi annulé', $acteurId);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'facture_annulee', 'facture', $id, $request->ip());

    Response::success(['id' => $id, 'statut' => 'refusee']);
});

$router->register('factures.refuser', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de la facture');
    $motif = Validator::enum($p['motif'] ?? null, ['doublon', 'hors_flotte', 'autre'], 'Le motif');
    $precision = Validator::optionalText($p['precision'] ?? null, 'La précision', 200);
    $pdo = Database::get(Config::all());
    $repo = new FacturesRepository($pdo, $entrepriseId);
    $f = $repo->find($id);
    if ($f === null) {
        Response::error('NOT_FOUND', 'Facture introuvable.', 404);
    }
    if (!in_array($f['statut'], ['a_verifier', 'illisible', 'en_lecture'], true)) {
        Response::error('DOMAIN_ERROR', 'Cette facture ne peut plus être refusée.', 409);
    }
    $repo->refuser($id, $motif, $precision, $acteurId);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'facture_refus', 'facture', $id, $request->ip());

    Response::success(['id' => $id, 'statut' => 'refusee']);
});

$router->register('factures.relancer', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $id = Validator::uuid($request->json()['id'] ?? null, 'L’identifiant de la facture');
    $pdo = Database::get(Config::all());
    $repo = new FacturesRepository($pdo, $entrepriseId);
    $f = $repo->find($id);
    if ($f === null || $f['statut'] !== 'illisible') {
        Response::error('NOT_FOUND', 'Facture introuvable ou déjà lue.', 404);
    }
    $ia = is_array(Config::get('ia')) ? Config::get('ia') : [];
    $photosService = new PhotosDuJourService($pdo, $entrepriseId, $ia);
    $reservationId = $photosService->reserver('facture', $acteurId, false);
    if ($reservationId === null) {
        Response::error('PHOTOS_LIMITE', 'Limite de photos atteinte aujourd’hui. Saisissez la facture à la main.', 409, [
            'photosJour' => $photosService->etat($acteurId),
        ]);
    }
    $repo->relancer($id);
    LectureFactureService::lancerEnArrierePlan($id, $ia);

    Response::success(['id' => $id, 'statut' => 'en_lecture', 'photosJour' => $photosService->etat($acteurId)]);
});

// ---------------------------------------------------- catégories, lecture

$router->register('categories.list', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $liste = array_map(static fn (array $r): array => [
        'id' => (string) $r['id'], 'nom' => (string) $r['nom'], 'actif' => (int) $r['actif'] === 1,
        'nbDepenses' => (int) $r['nb'], 'ajoutePar' => $r['cree_par_prenom'] !== null ? (string) $r['cree_par_prenom'] : null,
    ], (new DepensesRepository($pdo, $entrepriseId))->categoriesPerso());

    Response::success(['categories' => $liste]);
}, ['GET']);

$router->register('categories.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();
    $nom = Validator::text($p['nom'] ?? null, 'Le nom de la catégorie', 60, 2);
    $pdo = Database::get(Config::all());
    $repo = new DepensesRepository($pdo, $entrepriseId);
    $doublon = array_filter($repo->categoriesPerso(), static fn (array $c): bool => mb_strtolower((string) $c['nom']) === mb_strtolower($nom) && (string) $c['id'] !== (string) ($p['id'] ?? ''));
    if (count($doublon) > 0 || in_array(mb_strtolower($nom), ['carburant', 'assurance', 'entretien', 'réparations', 'reparations', 'autre'], true)) {
        throw new DomainException('Cette catégorie existe déjà.');
    }
    if (($p['id'] ?? null) !== null) {
        $id = Validator::uuid($p['id'], 'La catégorie');
        if ($repo->categoriePerso($id) === null) {
            Response::error('NOT_FOUND', 'Catégorie introuvable.', 404);
        }
        $repo->modifierCategoriePerso($id, $nom, ($p['actif'] ?? true) !== false);
    } else {
        $id = $repo->creerCategoriePerso($nom, $acteurId);
    }

    Response::success(['id' => $id], ($p['id'] ?? null) === null ? 201 : 200);
});

$router->register('categories.delete', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $id = Validator::uuid($request->json()['id'] ?? null, 'La catégorie');
    $pdo = Database::get(Config::all());
    $repo = new DepensesRepository($pdo, $entrepriseId);
    if ($repo->categoriePerso($id) === null) {
        Response::error('NOT_FOUND', 'Catégorie introuvable.', 404);
    }
    // Les dépenses restent : la clé étrangère les laisse dans « Autre ».
    $repo->supprimerCategoriePerso($id);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'categorie_depense_suppression', 'categorie_depense', $id, $request->ip());

    Response::success(['ok' => true]);
});

$router->register('lecture.get', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $ia = is_array(Config::get('ia')) ? Config::get('ia') : [];

    Response::success([
        'lecture' => (new DepensesRepository($pdo, $entrepriseId))->reglagesLecture(),
        'confidentialite' => (new ClientVisionIa($pdo, $ia))->resumeConfidentialite(),
        'photosJour' => (new PhotosDuJourService($pdo, $entrepriseId, $ia))->repartition(),
    ]);
}, ['GET']);

$router->register('lecture.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $p = $request->json();
    $auto = ($p['lectureAuto'] ?? true) !== false;
    $propose = Validator::enum($p['vehiculePropose'] ?? 'automatique', ['automatique', 'plaque', 'conducteur'], 'Le véhicule proposé');
    $pdo = Database::get(Config::all());
    $repo = new DepensesRepository($pdo, $entrepriseId);
    $repo->enregistrerReglagesLecture($auto, $propose);

    Response::success(['lecture' => $repo->reglagesLecture()]);
});

// -------------------------------------------------------------- export

$router->register('couts.export', static function (Request $request) use (&$sessionCourante, $resoudrePeriode, $buildStorageCouts): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $p = $resoudrePeriode($request);
    $contenu = Validator::enum($request->query('contenu') ?? 'depenses', ['depenses', 'vehicules', 'conducteurs'], 'Le contenu');
    $format = Validator::enum($request->query('format') ?? 'csv', ['csv', 'pdf'], 'Le format');
    $avecJustificatifs = $request->query('justificatifs') === '1';
    $repo = new DepensesRepository($pdo, $entrepriseId);

    $euro = static fn (?int $c): string => $c === null ? '' : number_format($c / 100, 2, ',', '');
    $euroKm = static fn (?float $c): string => $c === null ? '' : number_format($c / 100, 3, ',', '');
    $lignes = [];
    $colonnes = [];
    $largeurs = [];
    $justifs = [];
    if ($contenu === 'depenses') {
        $colonnes = ['Date', 'Véhicule', 'Catégorie', 'Fournisseur', 'Montant TTC (€)', 'TVA (€)', 'Km', 'Litres', 'Conducteur', 'Justificatif'];
        $largeurs = [52.0, 92.0, 62.0, 100.0, 56.0, 40.0, 40.0, 34.0, 70.0, 30.0];
        foreach ($repo->liste(['du' => $p['du'], 'au' => $p['au']], 5000) as $d) {
            $nomFichier = null;
            if ($d['facture_id'] !== null) {
                $nomFichier = 'justificatifs/' . $d['date_depense'] . '_' . substr((string) $d['id'], 0, 8) . '.' . match ((string) ($d['facture_mime'] ?? '')) {
                    'application/pdf' => 'pdf', 'image/png' => 'png', 'image/heic' => 'heic', 'image/heif' => 'heif', default => 'jpg',
                };
                $justifs[] = [(string) $d['facture_id'], $nomFichier];
            }
            $cat = $d['categorie_perso_nom'] !== null ? (string) $d['categorie_perso_nom'] : ucfirst((string) $d['categorie']);
            $lignes[] = [
                (string) $d['date_depense'],
                $d['v_plaque'] !== null ? trim((string) $d['v_marque'] . ' ' . (string) $d['v_modele'] . ' ' . (string) $d['v_plaque']) : 'Toute la flotte',
                $cat, (string) ($d['fournisseur'] ?? ''), $euro((int) $d['montant_centimes']),
                $euro($d['tva_centimes'] !== null ? (int) $d['tva_centimes'] : null),
                $d['km'] !== null ? (string) $d['km'] : '', $d['litres'] !== null ? number_format((float) $d['litres'], 2, ',', '') : '',
                $d['cond_prenom'] !== null ? trim((string) $d['cond_prenom'] . ' ' . (string) $d['cond_nom']) : '',
                $nomFichier !== null ? basename($nomFichier) : '',
            ];
        }
    } elseif ($contenu === 'vehicules') {
        $colonnes = ['Véhicule', 'Plaque', 'Coût (€)', 'Kilomètres', 'Coût au km (€)'];
        $largeurs = [150.0, 80.0, 80.0, 80.0, 90.0];
        foreach ($repo->parVehicule($p['du'], $p['au']) as $v) {
            $lignes[] = [trim($v['marque'] . ' ' . $v['modele']), $v['plaque'], $euro($v['coutCentimes']), $v['km'] !== null ? (string) $v['km'] : '', $euroKm($v['coutKmCentimes'])];
        }
    } else {
        $colonnes = ['Conducteur', 'Coût (€)', 'Kilomètres', 'Coût au km (€)'];
        $largeurs = [180.0, 90.0, 90.0, 100.0];
        foreach ($repo->parConducteur($p['du'], $p['au']) as $c) {
            $lignes[] = [$c['prenom'] !== null ? trim($c['prenom'] . ' ' . $c['nom']) : 'Sans conducteur', $euro($c['coutCentimes']), $c['km'] !== null ? (string) $c['km'] : '', $euroKm($c['coutKmCentimes'])];
        }
    }

    $base = 'couts-' . $contenu . '-' . $p['du'] . '_' . $p['au'];
    if ($format === 'csv') {
        $corps = "\xEF\xBB\xBF";
        $ecrire = static function (array $cells): string {
            return implode(';', array_map(static function (string $c): string {
                // Neutralise l'injection de formule dans Excel (=, +, -, @ en début de cellule).
                if ($c !== '' && strpbrk($c[0], "=+-@\t\r") !== false && !is_numeric(str_replace(',', '.', $c))) {
                    $c = "'" . $c;
                }

                return '"' . str_replace('"', '""', $c) . '"';
            }, $cells)) . "\r\n";
        };
        $corps .= $ecrire($colonnes);
        foreach ($lignes as $l) {
            $corps .= $ecrire($l);
        }
        $fichier = $base . '.csv';
        $mime = 'text/csv; charset=utf-8';
    } else {
        $pdf = new PdfSimple('Prime Fleet · Coûts · ' . $p['libelle']);
        $pdf->texte($p['libelle'] . ' · ' . count($lignes) . ' ligne(s)', 9);
        $pdf->tableau($colonnes, $largeurs, $lignes);
        $corps = $pdf->rendre();
        $fichier = $base . '.pdf';
        $mime = 'application/pdf';
    }

    if ($avecJustificatifs && $contenu === 'depenses') {
        if (!class_exists(ZipArchive::class)) {
            throw new DomainException('L’export avec justificatifs n’est pas disponible sur ce serveur.');
        }
        $tmp = tempnam(sys_get_temp_dir(), 'pfzip');
        $zip = new ZipArchive();
        if ($tmp === false || $zip->open($tmp, ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Impossible de créer l’archive.');
        }
        $zip->addFromString($fichier, $corps);
        $facturesRepo = new FacturesRepository($pdo, $entrepriseId);
        $storage = $buildStorageCouts();
        foreach ($justifs as [$factureId, $nomZip]) {
            $f = $facturesRepo->find($factureId);
            $chemin = $f !== null ? $storage->resolvePath($entrepriseId, (string) $f['chemin_stockage']) : null;
            if ($chemin !== null) {
                $zip->addFile($chemin, $nomZip);
            }
        }
        $zip->close();
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . $base . '.zip"');
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: private, no-store');
        header('Content-Length: ' . (string) filesize($tmp));
        readfile($tmp);
        @unlink($tmp);
        exit;
    }

    header('Content-Type: ' . $mime);
    header('Content-Disposition: attachment; filename="' . $fichier . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Length: ' . (string) strlen($corps));
    echo $corps;
    exit;
}, ['GET']);
