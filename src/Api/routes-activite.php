<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AnomaliesRepository;
use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\PleinsRepository;
use PrimeFleet\Repositories\RelevesKmRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\NotificationsConducteurService;
use PrimeFleet\Support\Database;

/**
 * Routes API : activité gestionnaire, traitement des anomalies, correction des relevés km,
 * réglages « Application conducteur » et envoi du lien d'installation.
 * Inclus par public/api/index.php. Toutes les actions sont réservées au gestionnaire.
 */

$detecterInversionChiffres = static function (int $valeur, int $precedent, int $seuil): ?int {
    $s = (string) $valeur;
    $len = strlen($s);
    if ($len < 2 || $precedent <= 0) {
        return null;
    }
    for ($i = 0; $i < $len - 1; $i++) {
        if ($s[$i] === $s[$i + 1]) {
            continue;
        }
        $cand = $s;
        $tmp = $cand[$i];
        $cand[$i] = $cand[$i + 1];
        $cand[$i + 1] = $tmp;
        $n = (int) $cand;
        if ($n >= $precedent && ($n - $precedent) <= $seuil) {
            return $n;
        }
    }

    return null;
};

// ------------------------------------------------------ activite.list

$router->register('activite.list', static function () use (
    &$sessionCourante,
    $formatAnomalie,
    $formatReleve,
    $formatPlein,
    $detecterInversionChiffres
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());

    $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
    $pleinsRepo = new PleinsRepository($pdo, $entrepriseId);
    $anomaliesRepo = new AnomaliesRepository($pdo, $entrepriseId);
    $facturesRepo = new FacturesRepository($pdo, $entrepriseId);
    $appRepo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $rappelsReglages = (new EcheancesRepository($pdo, $entrepriseId))->reglagesRappels();

    $reglagesApp = $appRepo->getReglages();
    $aujourdhui = date('Y-m-d');
    $debutSemaine = (new DateTimeImmutable('monday this week'))->format('Y-m-d');
    $mois = date('Y-m');
    $moisPrec = (new DateTimeImmutable($mois . '-01'))->modify('-1 month')->format('Y-m');

    // Conducteurs actifs avec véhicule affecté aujourd'hui.
    $stCond = $pdo->prepare(
        "SELECT COUNT(DISTINCT a.conducteur_id) FROM affectations a
         INNER JOIN utilisateurs u ON u.id = a.conducteur_id AND u.entreprise_id = a.entreprise_id
         INNER JOIN vehicules v ON v.id = a.vehicule_id AND v.entreprise_id = a.entreprise_id
         WHERE a.entreprise_id = ? AND a.fin IS NULL AND u.role = 'conducteur' AND u.actif = 1 AND v.archive_le IS NULL"
    );
    $stCond->execute([$entrepriseId]);
    $totalConducteurs = (int) $stCond->fetchColumn();

    $anomaliesOuvertes = array_map($formatAnomalie, $anomaliesRepo->list('ouvertes', null, null, 30));
    $relevesAVerifier = array_map(
        static function (array $r) use ($formatReleve, $detecterInversionChiffres, $reglagesApp): array {
            $item = $formatReleve($r);
            $prec = $item['valeurPrecedente'] ?? (int) ($r['v_km'] ?? 0);
            $item['valeurProbable'] = $detecterInversionChiffres($item['valeur'], $prec, $reglagesApp['seuilEcartKm']);

            return $item;
        },
        $relevesRepo->listAVerifier(30)
    );

    $facturesAVerifier = array_map(
        static fn (array $f): array => [
            'id' => (string) $f['id'],
            'statut' => (string) $f['statut'],
            'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
            'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
            'creeParPrenom' => $f['cree_par_prenom'] !== null ? (string) $f['cree_par_prenom'] : null,
            'creeParNom' => $f['cree_par_nom'] !== null ? (string) $f['cree_par_nom'] : null,
            'creeParRole' => $f['cree_par_role'] !== null ? (string) $f['cree_par_role'] : null,
            'vehicule' => $f['v_marque'] !== null ? [
                'marque' => (string) $f['v_marque'],
                'modele' => (string) $f['v_modele'],
                'plaque' => (string) $f['v_plaque'],
            ] : null,
            'creeLe' => (string) $f['cree_le'],
        ],
        $facturesRepo->liste(['statut' => 'a_verifier'], 30)
    );

    // Saisies du jour (relevés valides hors source='plein' + pleins).
    $saisiesJour = [];
    foreach ($relevesRepo->listDuJour($aujourdhui, 30) as $r) {
        if ((string) $r['source'] === 'plein') {
            continue;
        }
        $saisiesJour[] = ['type' => 'kilometrage', 'date' => (string) $r['releve_le'], 'donnees' => $formatReleve($r)];
    }
    foreach ($pleinsRepo->listDuJour($aujourdhui, 30) as $p) {
        $saisiesJour[] = ['type' => 'plein', 'date' => (string) $p['plein_le'], 'donnees' => $formatPlein($p)];
    }
    usort($saisiesJour, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));

    $sansSaisie = array_map(
        static fn (array $c): array => [
            'conducteurId' => (string) $c['conducteur_id'],
            'prenom' => (string) $c['prenom'],
            'nom' => (string) $c['nom'],
            'vehiculeId' => (string) $c['vehicule_id'],
            'marque' => (string) $c['marque'],
            'modele' => (string) $c['modele'],
            'plaque' => (string) $c['plaque'],
            'dernierReleve' => $c['dernier_releve'] !== null ? (string) $c['dernier_releve'] : null,
            'relanceAujourdhui' => $appRepo->rappelKmDejaEnvoye((string) $c['conducteur_id'], $aujourdhui),
        ],
        $relevesRepo->conducteursSansSaisieDepuis($reglagesApp['rappelKmJours'])
    );

    // Widget « Ce mois · kilomètres » (maquette 1 & S9).
    $kmMois = $relevesRepo->kmDuMoisFlotte($mois);
    $kmMoisPrec = $relevesRepo->kmDuMoisFlotte($moisPrec);
    $evolutionPct = $kmMoisPrec > 0 ? (int) round((($kmMois - $kmMoisPrec) / $kmMoisPrec) * 100) : null;
    $statsPleinsMois = $pleinsRepo->statsMoisFlotte($mois);

    // Notifications récentes pour le panneau de droite (maquette 1 & S9) selon les 3 interrupteurs.
    $notifications = [];
    if ($rappelsReglages['notifFactureConducteur']) {
        foreach (array_slice($facturesAVerifier, 0, 3) as $f) {
            if ($f['creeParRole'] === 'conducteur') {
                $notifications[] = [
                    'type' => 'facture',
                    'id' => $f['id'],
                    'date' => $f['creeLe'],
                    'titre' => trim(($f['creeParPrenom'] ?? '') . ' ' . ($f['creeParNom'] ? mb_substr($f['creeParNom'], 0, 1, 'UTF-8') . '.' : '')) . ' a envoyé une facture',
                    'detail' => ($f['fournisseur'] ?? 'Facture') . ($f['montantCentimes'] !== null ? ' · ' . number_format($f['montantCentimes'] / 100, 2, ',', ' ') . ' €' : ''),
                    'sous' => $f['statut'] === 'en_lecture' ? 'Lecture en cours' : ($f['statut'] === 'illisible' ? 'Illisible' : 'Lue automatiquement'),
                ];
            }
        }
    }
    if ($rappelsReglages['notifAnomalie']) {
        foreach (array_slice($anomaliesOuvertes, 0, 3) as $a) {
            $notifications[] = [
                'type' => 'anomalie',
                'id' => $a['id'],
                'date' => $a['creeLe'],
                'gravite' => $a['gravite'],
                'titre' => 'Anomalie signalée',
                'detail' => ($a['vehicule']['modele'] ?? 'Véhicule') . ' : ' . $a['description'] . ($a['nbPhotos'] > 0 ? ', ' . $a['nbPhotos'] . ' photo' . ($a['nbPhotos'] > 1 ? 's' : '') : ''),
                'sous' => $a['gravite'] === 'non' ? 'Ne roule pas' : ($a['gravite'] === 'a_voir_vite' ? 'À voir vite' : null),
            ];
        }
    }
    if ($rappelsReglages['notifKmAbsent']) {
        foreach (array_slice($saisiesJour, 0, 2) as $s) {
            if ($s['type'] === 'kilometrage') {
                $d = $s['donnees'];
                $notifications[] = [
                    'type' => 'kilometrage',
                    'id' => $d['id'],
                    'vehiculeId' => $d['vehiculeId'],
                    'date' => $d['releveLe'],
                    'titre' => ($d['conducteur'] ? $d['conducteur']['prenom'] . ' ' . mb_substr($d['conducteur']['nom'], 0, 1, 'UTF-8') . '.' : 'Conducteur') . ' a saisi son km',
                    'detail' => ($d['vehicule']['modele'] ?? 'Véhicule') . ' · ' . number_format($d['valeurEffective'], 0, ',', ' ') . ' km',
                    'sous' => null,
                ];
            }
        }
    }

    // Amendes à désigner et sinistres déclarés par un conducteur (notifications accueil & pastilles dock).
    $amendesRepo = new \PrimeFleet\Repositories\AmendesRepository($pdo, $entrepriseId);
    $sinistresRepo = new \PrimeFleet\Repositories\SinistresRepository($pdo, $entrepriseId);
    $compteursAmendes = $amendesRepo->compteurs();
    $compteursSinistres = $sinistresRepo->compteurs();

    foreach (array_slice($amendesRepo->list(['statut' => 'a_designer']), 0, 2) as $am) {
        $notifications[] = [
            'type' => 'amende',
            'id' => (string) $am['id'],
            'date' => (string) $am['cree_le'],
            'titre' => 'Amende à désigner',
            'detail' => (string) $am['infraction'] . (!empty($am['v_modele']) ? ' · ' . (string) $am['v_modele'] : '') . ' · ' . number_format(((int) $am['montant_forfaitaire_centimes']) / 100, 0, ',', ' ') . ' €',
            'sous' => 'À désigner',
            'gravite' => 'a_voir_vite',
        ];
    }
    foreach (array_slice($sinistresRepo->list(['statut' => 'declare']), 0, 2) as $sin) {
        if ((string) $sin['declare_par_role'] === 'conducteur') {
            $notifications[] = [
                'type' => 'sinistre',
                'id' => (string) $sin['id'],
                'date' => (string) $sin['cree_le'],
                'titre' => 'Sinistre déclaré',
                'detail' => (string) ($sin['titre'] ?? 'Sinistre') . ' · ' . (string) ($sin['v_modele'] ?? 'Véhicule'),
                'sous' => 'À déclarer',
                'gravite' => 'non',
            ];
        }
    }

    usort($notifications, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));
    $notifications = array_slice($notifications, 0, 4);

    $stHasAct = $pdo->prepare(
        'SELECT (
            EXISTS(SELECT 1 FROM anomalies WHERE entreprise_id = ?)
            OR EXISTS(SELECT 1 FROM releves_km WHERE entreprise_id = ?)
            OR EXISTS(SELECT 1 FROM pleins WHERE entreprise_id = ?)
        )'
    );
    $stHasAct->execute([$entrepriseId, $entrepriseId, $entrepriseId]);
    $aDeLActivite = (bool) $stHasAct->fetchColumn();

    Response::success([
        'aDeLActivite' => $aDeLActivite,
        'compteurs' => [
            'anomaliesOuvertes' => $anomaliesRepo->countOuvertes(),
            'anomaliesAujourdhui' => $anomaliesRepo->countAujourdhui($aujourdhui),
            'aVerifier' => count($relevesAVerifier) + $facturesRepo->compteurs()['aVerifier'],
            'relevesAVerifier' => count($relevesAVerifier),
            'facturesAVerifier' => $facturesRepo->compteurs()['aVerifier'],
            'kmSaisisAujourdhui' => $relevesRepo->conducteursAyantSaisiAujourdhui($aujourdhui),
            'conducteursActifs' => $totalConducteurs,
            'pleinsSemaine' => $pleinsRepo->countDepuis($debutSemaine),
            'facturesSemaine' => $facturesRepo->countDepuisConducteurs($debutSemaine),
            'rappelKmJours' => $reglagesApp['rappelKmJours'],
            'amendesADesigner' => $compteursAmendes['a_designer'],
            'sinistresADeclarer' => $compteursSinistres['declare'],
            'sinistresEnCours' => $compteursSinistres['en_cours'],
        ],
        'aTraiter' => [
            'anomalies' => $anomaliesOuvertes,
            'releves' => $relevesAVerifier,
            'factures' => $facturesAVerifier,
        ],
        'aujourdhui' => $saisiesJour,
        'sansSaisie' => $sansSaisie,
        'ceMoisKm' => [
            'km' => $kmMois,
            'evolutionPct' => $evolutionPct,
            'carburantCentimes' => $statsPleinsMois['totalCentimes'],
            'pleinsSaisis' => $statsPleinsMois['nbPleins'],
            'consoMoyenne' => $statsPleinsMois['consoMoyenne'],
        ],
        'notifications' => $notifications,
    ]);
}, ['GET']);

// -------------------------------------------------- activite.vehicule

$router->register('activite.vehicule', static function (Request $request) use (
    &$sessionCourante,
    $formatReleve,
    $formatPlein,
    $formatAnomalie,
    $detecterInversionChiffres
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $vehiculeId = Validator::uuid($request->query('id'), 'L’identifiant du véhicule');
    $pdo = Database::get(Config::all());

    $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findById($vehiculeId);
    if ($vehicule === null) {
        Response::error('NOT_FOUND', 'Véhicule introuvable.', 404);
    }

    $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
    $pleinsRepo = new PleinsRepository($pdo, $entrepriseId);
    $anomaliesRepo = new AnomaliesRepository($pdo, $entrepriseId);
    $reglagesApp = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getReglages();
    $mois = date('Y-m');

    $dernier = $relevesRepo->dernierValidePourVehicule($vehiculeId);
    $statsKm = $relevesRepo->statsMoisVehicule($vehiculeId, $mois);
    $statsPleins = $pleinsRepo->statsMoisVehicule($vehiculeId, $mois);
    $flottePleins = $pleinsRepo->statsMoisFlotte($mois);

    $releves = $relevesRepo->listPourVehicule($vehiculeId, 80);
    $aVerifier = null;
    $evenements = [];
    foreach ($releves as $r) {
        $item = $formatReleve($r);
        if ($r['statut'] === 'a_verifier' && $aVerifier === null) {
            $prec = $item['valeurPrecedente'] ?? (int) $vehicule['kilometrage'];
            $item['valeurProbable'] = $detecterInversionChiffres($item['valeur'], $prec, $reglagesApp['seuilEcartKm']);
            $aVerifier = $item;
        }
        if ((string) $r['source'] !== 'plein') {
            $evenements[] = ['type' => 'kilometrage', 'date' => (string) $r['releve_le'], 'donnees' => $item];
        }
    }
    foreach ($pleinsRepo->listPourVehicule($vehiculeId, 80) as $p) {
        $evenements[] = ['type' => 'plein', 'date' => (string) $p['plein_le'], 'donnees' => $formatPlein($p)];
    }
    foreach ($anomaliesRepo->list(null, $vehiculeId, null, 50) as $a) {
        $evenements[] = ['type' => 'anomalie', 'date' => (string) $a['cree_le'], 'donnees' => $formatAnomalie($a)];
    }
    usort($evenements, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));

    Response::success([
        'compteur' => [
            'km' => (int) $vehicule['kilometrage'],
            'dernierReleveLe' => $dernier !== null ? (string) $dernier['releve_le'] : ($vehicule['date_releve_km'] !== null ? (string) $vehicule['date_releve_km'] : null),
            'conducteur' => $dernier !== null && $dernier['c_prenom'] !== null ? [
                'prenom' => (string) $dernier['c_prenom'],
                'nom' => (string) ($dernier['c_nom'] ?? ''),
            ] : null,
        ],
        'ceMois' => [
            'km' => $statsKm['km'],
            'nbReleves' => $statsKm['nbReleves'],
            'nbPleins' => $statsPleins['nbPleins'],
        ],
        'consommation' => [
            'vehicule' => $statsPleins['consoMoyenne'],
            'moyenneFlotte' => $flottePleins['consoMoyenne'],
        ],
        'aVerifier' => $aVerifier,
        'kmParJour' => $relevesRepo->kmParJourVehicule($vehiculeId, 14),
        'evenements' => $evenements,
    ]);
}, ['GET']);

// ------------------------------------------------- activite.conducteur

$router->register('activite.conducteur', static function (Request $request) use (
    &$sessionCourante,
    $formatReleve,
    $formatPlein,
    $formatAnomalie
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = Validator::uuid($request->query('id'), 'L’identifiant du conducteur');
    $pdo = Database::get(Config::all());

    $u = (new UtilisateursRepository($pdo, $entrepriseId))->findById($conducteurId);
    if ($u === null) {
        Response::error('NOT_FOUND', 'Conducteur introuvable.', 404);
    }

    $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
    $pleinsRepo = new PleinsRepository($pdo, $entrepriseId);
    $anomaliesRepo = new AnomaliesRepository($pdo, $entrepriseId);
    $facturesRepo = new FacturesRepository($pdo, $entrepriseId);
    $prefs = (new ApplicationConducteurRepository($pdo, $entrepriseId))->getPreferencesConducteur($conducteurId);
    $mois = date('Y-m');

    $statsKm = $relevesRepo->statsMoisConducteur($conducteurId, $mois);
    $anomalies = $anomaliesRepo->list(null, null, $conducteurId, 50);
    $anomaliesEnCours = count(array_filter($anomalies, static fn (array $a): bool => $a['statut'] !== 'reglee'));

    $evenements = [];
    foreach ($relevesRepo->listPourConducteur($conducteurId, 60) as $r) {
        if ((string) $r['source'] !== 'plein') {
            $evenements[] = ['type' => 'kilometrage', 'date' => (string) $r['releve_le'], 'donnees' => $formatReleve($r)];
        }
    }
    foreach ($pleinsRepo->listPourConducteur($conducteurId, 60) as $p) {
        $evenements[] = ['type' => 'plein', 'date' => (string) $p['plein_le'], 'donnees' => $formatPlein($p)];
    }
    foreach ($facturesRepo->listPourConducteur($conducteurId, 60) as $f) {
        $evenements[] = [
            'type' => 'facture',
            'date' => (string) $f['cree_le'],
            'donnees' => [
                'id' => (string) $f['id'],
                'statut' => (string) $f['statut'],
                'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
                'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
                'creeLe' => (string) $f['cree_le'],
            ],
        ];
    }
    foreach ($anomalies as $a) {
        $evenements[] = ['type' => 'anomalie', 'date' => (string) $a['cree_le'], 'donnees' => $formatAnomalie($a)];
    }
    usort($evenements, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));

    Response::success([
        'pwaInstallee' => $prefs['pwaInstalleeLe'] !== null,
        'regularite' => ['joursSur7' => $relevesRepo->joursActifs7j($conducteurId)],
        'ceMois' => [
            'nbReleves' => $statsKm['nbReleves'],
            'km' => $statsKm['km'],
            'nbPleins' => $pleinsRepo->countMoisConducteur($conducteurId, $mois),
            'nbFactures' => $facturesRepo->countMoisConducteur($conducteurId, $mois),
            'anomaliesEnCours' => $anomaliesEnCours,
        ],
        'evenements' => $evenements,
    ]);
}, ['GET']);

// ------------------------------------------------------ anomalies.*

$router->register('anomalies.list', static function (Request $request) use (&$sessionCourante, $formatAnomalie): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $rawStatut = $request->query('statut');
    $statut = is_string($rawStatut) && $rawStatut !== ''
        ? Validator::enum($rawStatut, ['ouvertes', 'envoyee', 'prise_en_charge', 'reglee'], 'Le statut')
        : null;
    $rawVehicule = $request->query('vehicule_id');
    $vehiculeId = is_string($rawVehicule) && $rawVehicule !== '' ? Validator::uuid($rawVehicule, 'Le véhicule') : null;
    $rawCond = $request->query('conducteur_id');
    $conducteurId = is_string($rawCond) && $rawCond !== '' ? Validator::uuid($rawCond, 'Le conducteur') : null;

    $pdo = Database::get(Config::all());
    $repo = new AnomaliesRepository($pdo, $entrepriseId);

    Response::success([
        'anomalies' => array_map($formatAnomalie, $repo->list($statut, $vehiculeId, $conducteurId, 100)),
        'ouvertes' => $repo->countOuvertes(),
    ]);
}, ['GET']);

$router->register('anomalies.prendre_en_charge', static function (Request $request) use (&$sessionCourante, $formatAnomalie): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $acteurPrenom = (string) $sessionCourante['utilisateur']['prenom'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de l’anomalie');
    $message = Validator::optionalText($p['message'] ?? null, 'La réponse', 500);

    $pdo = Database::get(Config::all());
    $repo = new AnomaliesRepository($pdo, $entrepriseId);
    $a = $repo->findById($id);
    if ($a === null) {
        Response::error('NOT_FOUND', 'Anomalie introuvable.', 404);
    }
    if ($a['statut'] === 'reglee') {
        Response::error('DOMAIN_ERROR', 'Cette anomalie est déjà réglée.', 409);
    }

    Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $message, $request): void {
        $repo = new AnomaliesRepository($pdo, $entrepriseId);
        $repo->prendreEnCharge($id, $acteurId);
        if ($message !== null) {
            $repo->addMessage($id, $acteurId, $message);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))
            ->enregistrer($acteurId, 'anomalie_prise_en_charge', 'anomalie', $id, $request->ip());
    });

    $maj = $repo->findById($id) ?? $a;
    if ($message !== null) {
        try {
            $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
            (new NotificationsConducteurService($pdo, MailerService::depuisConfig()))
                ->envoyerReponseAnomalie($entrepriseId, $maj, $acteurPrenom, $message);
        } catch (\Throwable $e) {
            error_log('[notif-anomalie] ' . $e->getMessage());
        }
    }

    Response::success([
        'anomalie' => $formatAnomalie($maj, $repo->listPhotos($id), $repo->listMessages($id)),
    ]);
});

$router->register('anomalies.repondre', static function (Request $request) use (&$sessionCourante, $formatAnomalie): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $acteurPrenom = (string) $sessionCourante['utilisateur']['prenom'];
    $p = $request->json();
    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de l’anomalie');
    $message = Validator::text($p['message'] ?? null, 'La réponse', 500, 1);

    $pdo = Database::get(Config::all());
    $repo = new AnomaliesRepository($pdo, $entrepriseId);
    $a = $repo->findById($id);
    if ($a === null) {
        Response::error('NOT_FOUND', 'Anomalie introuvable.', 404);
    }

    Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $id, $message, $request): void {
        $repo = new AnomaliesRepository($pdo, $entrepriseId);
        $repo->prendreEnCharge($id, $acteurId);
        $repo->addMessage($id, $acteurId, $message);
        (new JournalAuditRepository($pdo, $entrepriseId))
            ->enregistrer($acteurId, 'anomalie_reponse', 'anomalie', $id, $request->ip());
    });

    $maj = $repo->findById($id) ?? $a;
    try {
        $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
        (new NotificationsConducteurService($pdo, MailerService::depuisConfig()))
            ->envoyerReponseAnomalie($entrepriseId, $maj, $acteurPrenom, $message);
    } catch (\Throwable $e) {
        error_log('[notif-anomalie] ' . $e->getMessage());
    }

    Response::success([
        'anomalie' => $formatAnomalie($maj, $repo->listPhotos($id), $repo->listMessages($id)),
    ]);
});

$router->register('anomalies.regler', static function (Request $request) use (&$sessionCourante, $formatAnomalie): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $acteurPrenom = (string) $sessionCourante['utilisateur']['prenom'];
    $p = $request->json();

    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant de l’anomalie');
    $dateReglement = Validator::optionalDate($p['date_reglement'] ?? null, 'La date', 'date_reglement') ?? date('Y-m-d');
    if ($dateReglement > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'date_reglement');
    }
    $kmReglement = isset($p['km_reglement']) && $p['km_reglement'] !== '' && $p['km_reglement'] !== null
        ? Validator::kilometrage($p['km_reglement'], false, 'km_reglement')
        : null;
    $note = Validator::optionalText($p['note'] ?? null, 'Ce qui a été fait', 500, 'note');
    $montantCentimes = null;
    if (isset($p['montant_centimes']) && $p['montant_centimes'] !== '' && $p['montant_centimes'] !== null) {
        if (!is_int($p['montant_centimes']) && !(is_string($p['montant_centimes']) && ctype_digit(trim($p['montant_centimes'])))) {
            Validator::fail('Le coût TTC doit être un nombre entier positif.', 'montant_centimes');
        }
        $montantCentimes = (int) $p['montant_centimes'];
        if ($montantCentimes < 0 || $montantCentimes > 50000000) {
            Validator::fail('Le coût TTC ne doit pas dépasser 500 000 €.', 'montant_centimes');
        }
    }
    $fournisseur = Validator::optionalText($p['fournisseur'] ?? null, 'Le fournisseur', 120, 'fournisseur');
    $factureId = isset($p['facture_id']) && is_string($p['facture_id']) && $p['facture_id'] !== ''
        ? Validator::uuid($p['facture_id'], 'Le justificatif')
        : null;
    $prevenir = ($p['prevenir_conducteur'] ?? true) !== false;

    $pdo = Database::get(Config::all());
    $repo = new AnomaliesRepository($pdo, $entrepriseId);
    $a = $repo->findById($id);
    if ($a === null) {
        Response::error('NOT_FOUND', 'Anomalie introuvable.', 404);
    }
    if ($a['statut'] === 'reglee') {
        Response::error('DOMAIN_ERROR', 'Cette anomalie est déjà réglée.', 409);
    }

    if ($factureId !== null) {
        if ((new FacturesRepository($pdo, $entrepriseId))->find($factureId) === null) {
            Response::error('NOT_FOUND', 'Justificatif introuvable.', 404);
        }
    }

    Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $id,
        $a,
        $dateReglement,
        $kmReglement,
        $note,
        $montantCentimes,
        $fournisseur,
        $factureId,
        $request
    ): void {
        $depenseId = null;
        if ($montantCentimes !== null && $montantCentimes > 0) {
            $depenses = new DepensesRepository($pdo, $entrepriseId);
            $depenseId = $depenses->creer([
                'vehicule_id' => (string) $a['vehicule_id'],
                'conducteur_id' => (string) $a['conducteur_id'],
                'categorie' => 'reparations',
                'categorie_perso_id' => null,
                'libelle' => null,
                'date_depense' => $dateReglement,
                'montant_centimes' => $montantCentimes,
                'tva_centimes' => null,
                'fournisseur' => $fournisseur,
                'note' => $note !== null ? mb_substr($note, 0, 200, 'UTF-8') : null,
                'km' => $kmReglement,
                'litres' => null,
                'facture_id' => $factureId,
                'cree_par' => $acteurId,
            ]);
            if ($factureId !== null) {
                (new FacturesRepository($pdo, $entrepriseId))
                    ->marquerValidee($factureId, $depenseId, $acteurId, (string) $a['vehicule_id']);
            }
        }

        (new AnomaliesRepository($pdo, $entrepriseId))
            ->regler($id, $acteurId, $dateReglement, $kmReglement, $note, $depenseId);

        (new JournalAuditRepository($pdo, $entrepriseId))
            ->enregistrer($acteurId, 'anomalie_reglement', 'anomalie', $id, $request->ip());
    });

    $maj = $repo->findById($id) ?? $a;
    if ($prevenir) {
        try {
            $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
            (new NotificationsConducteurService($pdo, MailerService::depuisConfig()))
                ->envoyerAnomalieReglee($entrepriseId, $maj, $acteurPrenom, $note);
        } catch (\Throwable $e) {
            error_log('[notif-anomalie] ' . $e->getMessage());
        }
    }

    Response::success([
        'anomalie' => $formatAnomalie($maj, $repo->listPhotos($id), $repo->listMessages($id)),
    ]);
});

// --------------------------------------------------- releves.corriger

$router->register('releves.corriger', static function (Request $request) use (&$sessionCourante, $formatReleve): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();

    $id = Validator::uuid($p['id'] ?? null, 'L’identifiant du relevé');
    $mode = Validator::enum($p['mode'] ?? 'corriger', ['corriger', 'compteur_change'], 'Le mode de correction');

    $pdo = Database::get(Config::all());
    $repo = new RelevesKmRepository($pdo, $entrepriseId);
    $r = $repo->findById($id);
    if ($r === null) {
        Response::error('NOT_FOUND', 'Relevé kilométrique introuvable.', 404);
    }
    if ($r['statut'] !== 'a_verifier') {
        Response::error('DOMAIN_ERROR', 'Ce relevé a déjà été vérifié.', 409);
    }

    if ($mode === 'corriger') {
        $nouvelleValeur = (int) Validator::kilometrage($p['valeur'] ?? null, true, 'valeur');
        $statut = 'corrige';
        $valeurFinale = $nouvelleValeur;
    } else {
        $nouvelleValeur = null;
        $statut = 'compteur_change';
        $valeurFinale = (int) $r['valeur'];
    }

    Repository::enTransaction($pdo, static function () use (
        $pdo,
        $entrepriseId,
        $acteurId,
        $id,
        $r,
        $statut,
        $nouvelleValeur,
        $valeurFinale,
        $mode,
        $request
    ): void {
        (new RelevesKmRepository($pdo, $entrepriseId))->corriger($id, $statut, $nouvelleValeur, $acteurId);

        // Met à jour le compteur du véhicule : toujours si compteur changé, sinon si >= valeur courante.
        $vehiculeId = (string) $r['vehicule_id'];
        $kmActuel = (int) $r['v_km'];
        if ($mode === 'compteur_change' || $valeurFinale >= $kmActuel) {
            $st = $pdo->prepare(
                'UPDATE vehicules SET kilometrage = ?, date_releve_km = ? WHERE entreprise_id = ? AND id = ?'
            );
            $st->execute([$valeurFinale, substr((string) $r['releve_le'], 0, 10), $entrepriseId, $vehiculeId]);
        }

        (new JournalAuditRepository($pdo, $entrepriseId))
            ->enregistrer($acteurId, 'releve_km_correction', 'releve_km', $id, $request->ip());
    });

    $maj = $repo->findById($id) ?? $r;
    Response::success(['releve' => $formatReleve($maj)]);
});

// ------------------------------------------------ activite.relancer_km

$router->register('activite.relancer_km', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $conducteurId = Validator::uuid($request->json()['conducteur_id'] ?? null, 'L’identifiant du conducteur');

    $pdo = Database::get(Config::all());
    $u = (new UtilisateursRepository($pdo, $entrepriseId))->findById($conducteurId);
    if ($u === null || $u['role'] !== 'conducteur') {
        Response::error('NOT_FOUND', 'Conducteur introuvable.', 404);
    }

    $appRepo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $aujourdhui = date('Y-m-d');
    if ($appRepo->rappelKmDejaEnvoye($conducteurId, $aujourdhui)) {
        Response::error('ALREADY_SENT', 'Ce conducteur a déjà été relancé aujourd’hui.', 409);
    }

    $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findActiveForConducteur($conducteurId);
    $reglages = $appRepo->getReglages();
    $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
    $ok = (new NotificationsConducteurService($pdo, MailerService::depuisConfig()))->envoyerRappelKm(
        $entrepriseId,
        [
            'conducteur_id' => $conducteurId,
            'prenom' => (string) $u['prenom'],
            'nom' => (string) $u['nom'],
            'email' => (string) $u['email'],
            'marque' => $vehicule['marque'] ?? '',
            'modele' => $vehicule['modele'] ?? '',
            'plaque' => $vehicule['plaque'] ?? '',
            'departement' => $vehicule['departement'] ?? null,
        ],
        $reglages['rappelKmJours'],
        $aujourdhui,
        'manuel'
    );

    if (!$ok) {
        Response::error('MAIL_ERROR', 'Impossible d’envoyer le rappel par e-mail.', 500);
    }

    (new JournalAuditRepository($pdo, $entrepriseId))
        ->enregistrer($acteurId, 'rappel_km_manuel', 'utilisateur', $conducteurId, $request->ip());

    Response::success(['envoye' => true, 'conducteurId' => $conducteurId]);
});

// ----------------------------------------- application_conducteur.*

$router->register('application_conducteur.get', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new ApplicationConducteurRepository($pdo, $entrepriseId);

    $publique = rtrim((string) Config::get('app.public_url', ''), '/');
    if ($publique === '') {
        $origin = $request->header('Origin') ?? '';
        $publique = $origin !== '' ? rtrim($origin, '/') : 'http://127.0.0.1';
    }

    Response::success([
        'reglages' => $repo->getReglages(),
        'installation' => $repo->statsInstallation(),
        'lienInstallation' => $publique . '/',
    ]);
}, ['GET']);

$router->register('application_conducteur.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();

    $pdo = Database::get(Config::all());
    $repo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $actuels = $repo->getReglages();

    $bool = static fn (string $k, bool $def): bool => array_key_exists($k, $p) ? !empty($p[$k]) : $def;
    $rappelJours = array_key_exists('rappelKmJours', $p)
        ? Validator::optionalPositiveInt($p['rappelKmJours'], 'Le délai de rappel kilométrage', 30) ?? $actuels['rappelKmJours']
        : $actuels['rappelKmJours'];
    $seuilEcart = array_key_exists('seuilEcartKm', $p)
        ? Validator::optionalPositiveInt($p['seuilEcartKm'], 'Le seuil d’écart kilométrique', 50000) ?? $actuels['seuilEcartKm']
        : $actuels['seuilEcartKm'];
    if ($seuilEcart < 100) {
        throw new InvalidArgumentException('Le seuil d’écart kilométrique doit être d’au moins 100 km.');
    }

    $reglages = $repo->saveReglages([
        'autoriserKm' => $bool('autoriserKm', $actuels['autoriserKm']),
        'autoriserPlein' => $bool('autoriserPlein', $actuels['autoriserPlein']),
        'autoriserFacture' => $bool('autoriserFacture', $actuels['autoriserFacture']),
        'autoriserAnomalie' => $bool('autoriserAnomalie', $actuels['autoriserAnomalie']),
        'rappelKmActif' => $bool('rappelKmActif', $actuels['rappelKmActif']),
        'rappelKmJours' => $rappelJours,
        'seuilEcartKm' => $seuilEcart,
    ]);

    (new JournalAuditRepository($pdo, $entrepriseId))
        ->enregistrer($acteurId, 'app_conducteur_reglages', 'entreprise', $entrepriseId, $request->ip());

    Response::success(['reglages' => $reglages]);
});

$router->register('application_conducteur.envoyer_lien', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $p = $request->json();

    $pdo = Database::get(Config::all());
    $repo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $stats = $repo->statsInstallation();

    $cibles = $stats['nonInstalles'];
    if (isset($p['conducteur_id']) && is_string($p['conducteur_id']) && $p['conducteur_id'] !== '') {
        $cid = Validator::uuid($p['conducteur_id'], 'Le conducteur');
        $u = (new UtilisateursRepository($pdo, $entrepriseId))->findById($cid);
        if ($u === null || $u['role'] !== 'conducteur') {
            Response::error('NOT_FOUND', 'Conducteur introuvable.', 404);
        }
        $cibles = [[
            'id' => (string) $u['id'],
            'prenom' => (string) $u['prenom'],
            'nom' => (string) $u['nom'],
            'email' => (string) $u['email'],
        ]];
    }

    if ($cibles === []) {
        Response::success(['envoyes' => 0, 'message' => 'Tous les conducteurs actifs ont déjà installé l’application.']);
    }

    $publique = rtrim((string) Config::get('app.public_url', ''), '/');
    if ($publique === '') {
        $origin = $request->header('Origin') ?? '';
        $publique = $origin !== '' ? rtrim($origin, '/') : 'http://127.0.0.1';
    }

    $mailConf = is_array(Config::get('mail')) ? Config::get('mail') : [];
    $envoyes = (new NotificationsConducteurService($pdo, MailerService::depuisConfig()))
        ->envoyerLienInstallation($entrepriseId, $cibles, $publique . '/');

    (new JournalAuditRepository($pdo, $entrepriseId))
        ->enregistrer($acteurId, 'app_conducteur_envoi_lien', 'entreprise', $entrepriseId, $request->ip());

    Response::success(['envoyes' => $envoyes]);
});
