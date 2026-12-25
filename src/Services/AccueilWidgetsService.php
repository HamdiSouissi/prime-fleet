<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use DateTimeImmutable;
use PDO;
use PrimeFleet\Repositories\AbonnementsRepository;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\AmendesRepository;
use PrimeFleet\Repositories\AnomaliesRepository;
use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Repositories\PleinsRepository;
use PrimeFleet\Repositories\RelevesKmRepository;
use PrimeFleet\Repositories\SinistresRepository;
use PrimeFleet\Repositories\VehiculesRepository;

/**
 * Agrégation des données de la grille de widgets (Accueil v2) et des fenêtres de détail.
 * Toutes les requêtes sont cloisonnées par entreprise_id (et conducteur_id côté conducteur).
 */
final class AccueilWidgetsService
{
    /** Widgets autorisés côté gestionnaire. */
    public const WIDGETS_GESTIONNAIRE = [
        'flotte',
        'conducteurs',
        'cout',
        'rendez_vous',
        'kilometres',
        'factures',
        'activite',
        'anomalies',
        'amendes_sinistres',
        'saisies',
        'abonnement',
    ];

    /** Widgets de détail autorisés côté conducteur. */
    public const WIDGETS_CONDUCTEUR = [
        'mon_vehicule',
        'mes_kilometres',
    ];

    /** Couleurs d'avatars (palette validée, déterministe par identifiant). */
    private const COULEURS_AVATAR = ['#E08500', '#5346D6', '#1B8A41', '#0A62E6', '#0E7F9A', '#C2307A', '#6B7280', '#8A5A00'];

    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * Charge en une seule passe tous les widgets de la grille gestionnaire et la liste « À compléter ».
     *
     * @return array<string, mixed>
     */
    public function widgetsGestionnaire(string $entrepriseId): array
    {
        $now = new DateTimeImmutable('now');
        $aujourdhui = $now->format('Y-m-d');
        $mois = $now->format('Y-m');
        $moisDebut = $mois . '-01';
        $moisFin = $now->modify('last day of this month')->format('Y-m-d');
        $moisPrecDt = $now->modify('first day of -1 month');
        $moisPrec = $moisPrecDt->format('Y-m');
        $sixMoisDebut = $now->modify('first day of -5 months')->format('Y-m-d');

        $aboService = new AbonnementService($this->pdo);
        $etatAbo = $aboService->etat($entrepriseId);

        // 1. Flotte (en service avec conducteur / en atelier / libre sans conducteur).
        $flotte = $this->agregatFlotte($entrepriseId);

        // 2. Conducteurs (actifs, en congé, sans véhicule, 5 avatars).
        $conducteurs = $this->agregatConducteurs($entrepriseId);

        // 3. Coût réel du mois (6 mois, top 3 véhicules €/km, répartition catégories).
        $cout = $this->agregatCout($entrepriseId, $mois, $moisDebut, $moisFin, $moisPrec, $sixMoisDebut);

        // 4. Rendez-vous pris (3 prochains + compteur 3 semaines).
        $rendezVous = $this->agregatRendezVous($entrepriseId, $now);

        // 5. Kilomètres du mois (total, variation vs mois préc., L/100, 4 dernières semaines).
        $kilometres = $this->agregatKilometres($entrepriseId, $mois, $moisPrec, $now);

        // 6. Factures à vérifier.
        $factures = $this->agregatFactures($entrepriseId);

        // 7. Activité des conducteurs (5 plus récentes).
        $activite = $this->agregatActivite($entrepriseId, 5);

        // 8. Anomalies ouvertes (compteur + 2 plus récentes).
        $anomalies = $this->agregatAnomalies($entrepriseId);

        // 9. Amendes et sinistres.
        $amendesSinistres = $this->agregatAmendesSinistres($entrepriseId);

        // 10. Kilométrage non saisi.
        $saisies = $this->agregatSaisies($entrepriseId, $aujourdhui);

        // 11. Abonnement.
        $abonnement = $this->formaterWidgetAbonnement($aboService, $etatAbo);

        // Éléments « À compléter » pour H2 (véhicules sans CT/assurance/entretien, conducteurs sans permis).
        $aCompleter = $this->elementsACompleter($entrepriseId);

        return [
            'lectureSeule' => (bool) ($etatAbo['lectureSeule'] ?? false),
            'mois' => $mois,
            'moisPrecedent' => $moisPrec,
            'aujourdhui' => $aujourdhui,
            'widgets' => [
                'flotte' => $flotte,
                'conducteurs' => $conducteurs,
                'cout' => $cout,
                'rendezVous' => $rendezVous,
                'kilometres' => $kilometres,
                'factures' => $factures,
                'activite' => $activite,
                'anomalies' => $anomalies,
                'amendesSinistres' => $amendesSinistres,
                'saisies' => $saisies,
                'abonnement' => $abonnement,
            ],
            'aCompleter' => $aCompleter,
        ];
    }

    /**
     * Charge en une seule passe les 8 widgets de la grille conducteur (uniquement ses propres données).
     *
     * @return array<string, mixed>
     */
    public function widgetsConducteur(string $entrepriseId, string $conducteurId): array
    {
        $now = new DateTimeImmutable('now');
        $aujourdhui = $now->format('Y-m-d');
        $mois = $now->format('Y-m');
        $etatAbo = (new AbonnementService($this->pdo))->etat($entrepriseId);

        $vehiculesRepo = new VehiculesRepository($this->pdo, $entrepriseId);
        $vehicule = $vehiculesRepo->findActiveForConducteur($conducteurId);
        $vehiculeId = $vehicule !== null ? (string) $vehicule['id'] : null;

        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $pleinsRepo = new PleinsRepository($this->pdo, $entrepriseId);
        $facturesRepo = new FacturesRepository($this->pdo, $entrepriseId);
        $anomaliesRepo = new AnomaliesRepository($this->pdo, $entrepriseId);
        $amendesRepo = new AmendesRepository($this->pdo, $entrepriseId);

        // 1. Mon véhicule + prochaines échéances du véhicule.
        $echeancesVehicule = [];
        if ($vehiculeId !== null) {
            $echeancesVehicule = $this->echeancesActivesCible($entrepriseId, 'vehicule', $vehiculeId, (int) $vehicule['kilometrage']);
        }
        $monVehicule = $vehicule !== null ? [
            'id' => $vehiculeId,
            'marque' => (string) $vehicule['marque'],
            'modele' => (string) $vehicule['modele'],
            'plaque' => (string) $vehicule['plaque'],
            'paysPlaque' => (string) ($vehicule['pays_plaque'] ?? 'FR'),
            'departement' => $vehicule['departement'] ?? null,
            'kilometrage' => (int) $vehicule['kilometrage'],
            'dateReleveKm' => $vehicule['date_releve_km'] !== null ? (string) $vehicule['date_releve_km'] : null,
            'affecteDepuis' => isset($vehicule['affectation_debut']) ? (string) $vehicule['affectation_debut'] : null,
            'echeances' => array_slice($echeancesVehicule, 0, 3),
        ] : null;

        // 2. Mes kilomètres ce mois + 4 dernières semaines.
        $statsKm = $relevesRepo->statsMoisConducteur($conducteurId, $mois);
        $dernierReleve = $relevesRepo->dernierPourConducteur($conducteurId);
        $semainesKm = $this->kmParSemaine($entrepriseId, $now, $conducteurId);
        $aSaisiAujourdhui = $dernierReleve !== null && str_starts_with((string) $dernierReleve['releve_le'], $aujourdhui);

        $mesKilometres = [
            'mois' => $mois,
            'totalKm' => (int) ($statsKm['km'] ?? 0),
            'dernierReleveLe' => $dernierReleve !== null ? (string) $dernierReleve['releve_le'] : null,
            'semaines' => $semainesKm,
            'vide' => $dernierReleve === null && (int) ($statsKm['km'] ?? 0) === 0,
        ];

        // 3. À faire (échéances conducteur, RDV véhicule, rappel km du jour, et anomalies réglées récemment).
        $echeancesCond = $this->echeancesActivesCible($entrepriseId, 'conducteur', $conducteurId, 0);
        $aFaireItems = [];
        foreach (array_slice($echeancesCond, 0, 2) as $ec) {
            $aFaireItems[] = [
                'type' => 'echeance',
                'id' => $ec['id'],
                'titre' => $ec['nom'],
                'categorie' => $ec['categorie'],
                'dateEcheance' => $ec['dateEcheance'],
                'rdvLe' => $ec['rdvLe'],
                'rdvLieu' => $ec['rdvLieu'],
                'couleur' => '#F5A623',
            ];
        }
        foreach ($echeancesVehicule as $ec) {
            if ($ec['rdvLe'] !== null) {
                $aFaireItems[] = [
                    'type' => 'rdv',
                    'id' => $ec['id'],
                    'titre' => $ec['nom'],
                    'categorie' => $ec['categorie'],
                    'dateEcheance' => $ec['dateEcheance'],
                    'rdvLe' => $ec['rdvLe'],
                    'rdvLieu' => $ec['rdvLieu'],
                    'couleur' => '#0A84FF',
                ];
                if (count($aFaireItems) >= 3) {
                    break;
                }
            }
        }
        if ($vehiculeId !== null && !$aSaisiAujourdhui) {
            $aFaireItems[] = [
                'type' => 'km_jour',
                'id' => 'km_jour',
                'titre' => null,
                'dateEcheance' => $aujourdhui,
                'rdvLe' => null,
                'rdvLieu' => null,
                'couleur' => '#30B0C7',
            ];
        }

        // Anomalies réglées récemment (30 derniers jours).
        $stReglees = $this->pdo->prepare(
            "SELECT a.id, a.categorie, a.description, a.reglee_le, u.prenom AS reglee_prenom
             FROM anomalies a
             LEFT JOIN utilisateurs u ON u.id = a.reglee_par
             WHERE a.entreprise_id = ? AND a.conducteur_id = ? AND a.statut = 'reglee'
               AND a.reglee_le >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             ORDER BY a.reglee_le DESC
             LIMIT 2"
        );
        $stReglees->execute([$entrepriseId, $conducteurId]);
        $reglesRecemment = [];
        foreach ($stReglees->fetchAll(PDO::FETCH_ASSOC) ?: [] as $row) {
            $reglesRecemment[] = [
                'id' => (string) $row['id'],
                'description' => (string) $row['description'],
                'regleePar' => $row['reglee_prenom'] !== null ? (string) $row['reglee_prenom'] : null,
                'regleeLe' => (string) $row['reglee_le'],
            ];
        }

        // 4. Dernier plein.
        $pleins = $pleinsRepo->listPourConducteur($conducteurId, 1);
        $dernierPleinRow = $pleins[0] ?? null;
        $stPleinsMois = $this->pdo->prepare(
            "SELECT COUNT(*) FROM pleins WHERE entreprise_id = ? AND conducteur_id = ? AND DATE_FORMAT(plein_le, '%Y-%m') = ?"
        );
        $stPleinsMois->execute([$entrepriseId, $conducteurId, $mois]);
        $pleinsCeMois = (int) $stPleinsMois->fetchColumn();
        $dernierPlein = $dernierPleinRow !== null ? [
            'id' => (string) $dernierPleinRow['id'],
            'litres' => (float) $dernierPleinRow['litres'],
            'montantCentimes' => (int) $dernierPleinRow['montant_centimes'],
            'station' => $dernierPleinRow['station'] !== null ? (string) $dernierPleinRow['station'] : null,
            'pleinLe' => (string) $dernierPleinRow['plein_le'],
            'pleinsCeMois' => $pleinsCeMois,
        ] : null;

        // 5. Mes factures.
        $facturesCeMois = $facturesRepo->countMoisConducteur($conducteurId, $mois);
        $mesFacturesRows = $facturesRepo->listPourConducteur($conducteurId, 2);
        $mesFacturesItems = array_map(static fn (array $f): array => [
            'id' => (string) $f['id'],
            'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
            'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
            'statut' => (string) $f['statut'],
            'creeLe' => (string) $f['cree_le'],
        ], $mesFacturesRows);

        // 6. Message du gestionnaire (dernier message sur anomalie du conducteur par un gestionnaire).
        $messageGestionnaire = $this->dernierMessageGestionnaire($entrepriseId, $conducteurId);

        // 7. Mes anomalies.
        $anomaliesOuvertes = $anomaliesRepo->list('ouvertes', null, $conducteurId, 2);
        $stDerniereAnomReglee = $this->pdo->prepare(
            "SELECT reglee_le FROM anomalies
             WHERE entreprise_id = ? AND conducteur_id = ? AND statut = 'reglee'
             ORDER BY reglee_le DESC LIMIT 1"
        );
        $stDerniereAnomReglee->execute([$entrepriseId, $conducteurId]);
        $derniereAnomReglee = $stDerniereAnomReglee->fetchColumn();

        $mesAnomalies = [
            'ouvertes' => count($anomaliesOuvertes),
            'items' => array_map(static fn (array $a): array => [
                'id' => (string) $a['id'],
                'description' => (string) $a['description'],
                'categorie' => (string) $a['categorie'],
                'statut' => (string) $a['statut'],
                'creeLe' => (string) $a['cree_le'],
            ], $anomaliesOuvertes),
            'derniereRegleeLe' => is_string($derniereAnomReglee) ? $derniereAnomReglee : null,
        ];

        // 8. Mes amendes.
        $amendesRows = $amendesRepo->listPourConducteur($conducteurId);
        $amendesActives = array_values(array_filter(
            $amendesRows,
            static fn (array $am): bool => in_array((string) $am['statut'], ['a_designer', 'designee', 'contestee'], true)
        ));
        $mesAmendes = [
            'enCours' => count($amendesActives),
            'items' => array_map(static fn (array $am): array => [
                'id' => (string) $am['id'],
                'infraction' => (string) $am['infraction'],
                'montantCentimes' => (int) ($am['montant_forfaitaire_centimes'] ?? 0),
                'statut' => (string) $am['statut'],
                'dateInfraction' => $am['date_infraction'] !== null ? (string) $am['date_infraction'] : null,
            ], array_slice($amendesActives, 0, 2)),
        ];

        return [
            'lectureSeule' => (bool) ($etatAbo['lectureSeule'] ?? false),
            'mois' => $mois,
            'aujourdhui' => $aujourdhui,
            'widgets' => [
                'aFaire' => [
                    'items' => $aFaireItems,
                    'reglesRecemment' => $reglesRecemment,
                ],
                'monVehicule' => $monVehicule,
                'mesKilometres' => $mesKilometres,
                'dernierPlein' => $dernierPlein,
                'mesFactures' => [
                    'ceMois' => $facturesCeMois,
                    'items' => $mesFacturesItems,
                ],
                'messageGestionnaire' => $messageGestionnaire,
                'mesAnomalies' => $mesAnomalies,
                'mesAmendes' => $mesAmendes,
            ],
        ];
    }

    /**
     * Charge le détail d'une fenêtre de widget sur liste blanche selon le rôle.
     *
     * @return array<string, mixed>
     */
    public function detailWidget(
        string $entrepriseId,
        string $role,
        string $utilisateurId,
        string $widget,
        ?string $periode = null
    ): array {
        $lectureSeule = AbonnementService::estEnLectureSeule($this->pdo, $entrepriseId);

        if ($role === 'conducteur') {
            if (!in_array($widget, self::WIDGETS_CONDUCTEUR, true)) {
                throw new \DomainException('Widget non autorisé pour votre rôle.');
            }

            return match ($widget) {
                'mon_vehicule' => $this->detailMonVehicule($entrepriseId, $utilisateurId, $lectureSeule),
                'mes_kilometres' => $this->detailMesKilometres($entrepriseId, $utilisateurId, $lectureSeule),
            };
        }

        if (!in_array($widget, self::WIDGETS_GESTIONNAIRE, true)) {
            throw new \InvalidArgumentException('Widget inconnu.');
        }

        return match ($widget) {
            'flotte' => $this->detailFlotte($entrepriseId, $lectureSeule),
            'conducteurs' => $this->detailConducteurs($entrepriseId, $lectureSeule),
            'cout' => $this->detailCout($entrepriseId, $lectureSeule, $periode === 'annee' ? 'annee' : 'mois'),
            'rendez_vous' => $this->detailRendezVous($entrepriseId, $lectureSeule),
            'kilometres' => $this->detailKilometres($entrepriseId, $lectureSeule),
            'factures' => $this->detailFactures($entrepriseId, $lectureSeule),
            'activite' => $this->detailActivite($entrepriseId, $lectureSeule),
            'anomalies' => $this->detailAnomalies($entrepriseId, $lectureSeule),
            'amendes_sinistres' => $this->detailAmendesSinistres($entrepriseId, $lectureSeule),
            'saisies' => $this->detailSaisies($entrepriseId, $lectureSeule),
            'abonnement' => $this->detailAbonnement($entrepriseId, $lectureSeule),
        };
    }

    // =========================================================================
    // Agrégats de la grille gestionnaire
    // =========================================================================

    /** @return array<string, int> */
    private function agregatFlotte(string $entrepriseId): array
    {
        $st = $this->pdo->prepare(
            "SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN v.statut = 'en_service' AND a.id IS NOT NULL THEN 1 ELSE 0 END) AS en_service,
                SUM(CASE WHEN v.statut = 'en_atelier' THEN 1 ELSE 0 END) AS en_atelier,
                SUM(CASE WHEN v.statut = 'en_service' AND a.id IS NULL THEN 1 ELSE 0 END) AS libre
             FROM vehicules v
             LEFT JOIN affectations a
               ON a.entreprise_id = v.entreprise_id AND a.vehicule_id = v.id AND a.fin IS NULL
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL"
        );
        $st->execute([$entrepriseId]);
        $r = $st->fetch(PDO::FETCH_ASSOC) ?: [];

        return [
            'total' => (int) ($r['total'] ?? 0),
            'enService' => (int) ($r['en_service'] ?? 0),
            'enAtelier' => (int) ($r['en_atelier'] ?? 0),
            'libre' => (int) ($r['libre'] ?? 0),
        ];
    }

    /** @return array<string, mixed> */
    private function agregatConducteurs(string $entrepriseId): array
    {
        $st = $this->pdo->prepare(
            "SELECT u.id, u.prenom, u.nom, u.disponibilite, a.id AS aff_id
             FROM utilisateurs u
             LEFT JOIN affectations a
               ON a.entreprise_id = u.entreprise_id AND a.conducteur_id = u.id AND a.fin IS NULL
             WHERE u.entreprise_id = ? AND u.role = 'conducteur' AND u.actif = 1
             ORDER BY u.prenom ASC, u.nom ASC"
        );
        $st->execute([$entrepriseId]);
        $rows = $st->fetchAll(PDO::FETCH_ASSOC) ?: [];

        $actifs = 0;
        $enConge = 0;
        $sansVehicule = 0;
        $avatars = [];

        foreach ($rows as $r) {
            if ((string) $r['disponibilite'] === 'conge') {
                $enConge++;
                continue;
            }
            $actifs++;
            if ($r['aff_id'] === null) {
                $sansVehicule++;
            }
            if (count($avatars) < 5) {
                $avatars[] = [
                    'initiales' => $this->initiales((string) $r['prenom'], (string) $r['nom']),
                    'couleur' => $this->couleurAvatar((string) $r['id']),
                    'nom' => $this->nomCourt((string) $r['prenom'], (string) $r['nom']),
                ];
            }
        }

        return [
            'total' => count($rows),
            'actifs' => $actifs,
            'enConge' => $enConge,
            'sansVehicule' => $sansVehicule,
            'avatars' => $avatars,
            'autres' => max(0, $actifs - count($avatars)),
        ];
    }

    /** @return array<string, mixed> */
    private function agregatCout(
        string $entrepriseId,
        string $mois,
        string $moisDebut,
        string $moisFin,
        string $moisPrec,
        string $sixMoisDebut
    ): array {
        $depenses = new DepensesRepository($this->pdo, $entrepriseId);
        $aggMois = $depenses->agregats($moisDebut, $moisFin);
        $aggSix = $depenses->agregats($sixMoisDebut, $moisFin);

        $sixMois = [];
        $debutDt = new DateTimeImmutable($sixMoisDebut);
        $finDt = new DateTimeImmutable($moisDebut);
        $maxTotal = 0;
        for ($m = $debutDt; $m <= $finDt; $m = $m->modify('+1 month')) {
            $cle = $m->format('Y-m');
            $somme = array_sum($aggSix['parMois'][$cle] ?? []);
            if ($somme > $maxTotal) {
                $maxTotal = $somme;
            }
            $sixMois[] = [
                'mois' => $cle,
                'totalCentimes' => $somme,
                'courant' => $cle === $mois,
            ];
        }
        foreach ($sixMois as &$sm) {
            $sm['pct'] = $maxTotal > 0 ? max(8, (int) round(($sm['totalCentimes'] / $maxTotal) * 100)) : 0;
        }
        unset($sm);

        $totalMois = (int) $aggMois['total'];
        $totalPrec = array_sum($aggSix['parMois'][$moisPrec] ?? []);
        $variationPct = $totalPrec > 0 ? (int) round((($totalMois - $totalPrec) / $totalPrec) * 100) : null;

        $parVeh = $depenses->parVehicule($moisDebut, $moisFin);
        $kmTotal = 0;
        $coutAvecKm = 0;
        foreach ($parVeh as $v) {
            if ($v['km'] !== null && $v['km'] > 0) {
                $kmTotal += (int) $v['km'];
                $coutAvecKm += (int) $v['coutCentimes'];
            }
        }
        $coutKmMoyen = $kmTotal > 0 ? round($coutAvecKm / $kmTotal, 2) : null;

        $topVehicules = [];
        $vehAvecCoutKm = array_values(array_filter($parVeh, static fn (array $v): bool => $v['coutKmCentimes'] !== null));
        $maxCoutKm = count($vehAvecCoutKm) > 0 ? (float) $vehAvecCoutKm[0]['coutKmCentimes'] : 0.0;
        foreach (array_slice($vehAvecCoutKm, 0, 3) as $v) {
            $c = (int) $v['coutCentimes'];
            $ratio = $maxCoutKm > 0 ? min(1.0, ((float) $v['coutKmCentimes']) / $maxCoutKm) : 0.0;
            $topVehicules[] = [
                'id' => (string) $v['vehiculeId'],
                'nom' => (string) $v['modele'],
                'marque' => (string) $v['marque'],
                'coutKmCentimes' => round((float) $v['coutKmCentimes'], 2),
                'segments' => [
                    'carburant' => $c > 0 ? (int) round($ratio * 100 * (($v['parCategorie']['carburant'] ?? 0) / $c)) : 0,
                    'assurance' => $c > 0 ? (int) round($ratio * 100 * (($v['parCategorie']['assurance'] ?? 0) / $c)) : 0,
                    'entretien' => $c > 0 ? (int) round($ratio * 100 * (($v['parCategorie']['entretien'] ?? 0) / $c)) : 0,
                    'reparations' => $c > 0 ? (int) round($ratio * 100 * ((($v['parCategorie']['reparation'] ?? 0) + ($v['parCategorie']['pneus'] ?? 0)) / $c)) : 0,
                ],
            ];
        }

        $repartition = [
            'carburant' => $totalMois > 0 ? (int) round(100 * ($aggMois['parCategorie']['carburant'] ?? 0) / $totalMois) : 0,
            'assurance' => $totalMois > 0 ? (int) round(100 * ($aggMois['parCategorie']['assurance'] ?? 0) / $totalMois) : 0,
            'entretien' => $totalMois > 0 ? (int) round(100 * ($aggMois['parCategorie']['entretien'] ?? 0) / $totalMois) : 0,
            'reparations' => $totalMois > 0 ? (int) round(100 * (($aggMois['parCategorie']['reparation'] ?? 0) + ($aggMois['parCategorie']['pneus'] ?? 0)) / $totalMois) : 0,
        ];

        return [
            'mois' => $mois,
            'moisPrecedent' => $moisPrec,
            'vide' => $totalMois === 0,
            'totalCentimes' => $totalMois,
            'coutKmMoyenCentimes' => $coutKmMoyen,
            'variationPct' => $variationPct,
            'sixMois' => $sixMois,
            'topVehicules' => $topVehicules,
            'repartition' => $repartition,
        ];
    }

    /** @return array<string, mixed> */
    private function agregatRendezVous(string $entrepriseId, DateTimeImmutable $now): array
    {
        $debut = $now->format('Y-m-d 00:00:00');
        $dans21J = $now->modify('+21 days')->format('Y-m-d 23:59:59');

        $st = $this->pdo->prepare(
            "SELECT e.id, e.titre, e.rdv_le, e.rdv_lieu, e.cible_type, e.date_echeance,
                    t.nom AS type_nom, t.categorie AS type_categorie,
                    v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    u.prenom AS c_prenom, u.nom AS c_nom
             FROM echeances e
             INNER JOIN types_echeance t ON t.id = e.type_id
             LEFT JOIN vehicules v ON v.id = e.vehicule_id
             LEFT JOIN utilisateurs u ON u.id = e.conducteur_id
             WHERE e.entreprise_id = ? AND e.statut = 'rdv_pris' AND e.rdv_le IS NOT NULL AND e.rdv_le >= ?
             ORDER BY e.rdv_le ASC
             LIMIT 20"
        );
        $st->execute([$entrepriseId, $debut]);
        $rows = $st->fetchAll(PDO::FETCH_ASSOC) ?: [];

        $dans3Semaines = 0;
        $items = [];
        foreach ($rows as $r) {
            if ((string) $r['rdv_le'] <= $dans21J) {
                $dans3Semaines++;
            }
            if (count($items) < 3) {
                $cible = (string) $r['cible_type'] === 'vehicule'
                    ? trim((string) ($r['v_marque'] ?? '') . ' ' . (string) ($r['v_modele'] ?? ''))
                    : $this->nomCourt((string) ($r['c_prenom'] ?? ''), (string) ($r['c_nom'] ?? ''));
                $items[] = [
                    'id' => (string) $r['id'],
                    'titre' => $r['titre'] !== null && $r['titre'] !== '' ? (string) $r['titre'] : (string) $r['type_nom'],
                    'cible' => $cible,
                    'cibleCourte' => (string) $r['cible_type'] === 'vehicule' ? (string) ($r['v_modele'] ?? '') : $cible,
                    'rdvLe' => (string) $r['rdv_le'],
                    'lieu' => $r['rdv_lieu'] !== null ? (string) $r['rdv_lieu'] : null,
                    'categorie' => (string) $r['type_categorie'],
                    'couleur' => $this->couleurCategorieEcheance((string) $r['type_categorie']),
                ];
            }
        }

        return [
            'dateJour' => $now->format('Y-m-d'),
            'totalProchains' => count($rows),
            'dans3Semaines' => $dans3Semaines,
            'items' => $items,
        ];
    }

    /** @return array<string, mixed> */
    private function agregatKilometres(string $entrepriseId, string $mois, string $moisPrec, DateTimeImmutable $now): array
    {
        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $pleinsRepo = new PleinsRepository($this->pdo, $entrepriseId);

        $kmMois = $relevesRepo->kmDuMoisFlotte($mois);
        $kmPrec = $relevesRepo->kmDuMoisFlotte($moisPrec);
        $variationPct = $kmPrec > 0 ? (int) round((($kmMois - $kmPrec) / $kmPrec) * 100) : null;
        $statsPleins = $pleinsRepo->statsMoisFlotte($mois);
        $semaines = $this->kmParSemaine($entrepriseId, $now, null);

        return [
            'mois' => $mois,
            'moisPrecedent' => $moisPrec,
            'vide' => $kmMois === 0 && (int) ($statsPleins['nbPleins'] ?? 0) === 0,
            'totalKm' => $kmMois,
            'variationPct' => $variationPct,
            'consoMoyenneL100' => $statsPleins['consoMoyenne'] !== null ? (float) $statsPleins['consoMoyenne'] : null,
            'semaines' => $semaines,
        ];
    }

    /** @return array<string, mixed> */
    private function agregatFactures(string $entrepriseId): array
    {
        $repo = new FacturesRepository($this->pdo, $entrepriseId);
        $compteurs = $repo->compteurs();
        $liste = $repo->liste(['statut' => 'a_verifier'], 1);
        $derniere = null;
        if (isset($liste[0])) {
            $f = $liste[0];
            $derniere = [
                'id' => (string) $f['id'],
                'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
                'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
                'creePar' => $f['cree_par_prenom'] !== null
                    ? $this->nomCourt((string) $f['cree_par_prenom'], (string) ($f['cree_par_nom'] ?? ''))
                    : null,
                'creeLe' => (string) $f['cree_le'],
            ];
        }

        return [
            'aVerifier' => (int) ($compteurs['aVerifier'] ?? 0),
            'derniere' => $derniere,
        ];
    }

    /** @return array<string, mixed> */
    private function agregatActivite(string $entrepriseId, int $limite): array
    {
        $items = [];

        // Factures récentes envoyées par conducteurs.
        $stF = $this->pdo->prepare(
            "SELECT f.id, f.fournisseur, f.montant_centimes, f.statut, f.cree_le,
                    u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom,
                    v.marque AS v_marque, v.modele AS v_modele
             FROM factures f
             LEFT JOIN utilisateurs u ON u.id = f.cree_par
             LEFT JOIN vehicules v ON v.id = f.vehicule_id
             WHERE f.entreprise_id = ? AND u.role = 'conducteur'
             ORDER BY f.cree_le DESC LIMIT ?"
        );
        $stF->bindValue(1, $entrepriseId);
        $stF->bindValue(2, $limite, PDO::PARAM_INT);
        $stF->execute();
        foreach ($stF->fetchAll(PDO::FETCH_ASSOC) ?: [] as $f) {
            $items[] = [
                'type' => 'facture',
                'id' => (string) $f['id'],
                'personne' => $this->personneActivite($f),
                'conducteur' => $this->nomCourt((string) ($f['c_prenom'] ?? ''), (string) ($f['c_nom'] ?? '')),
                'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
                'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
                'vehicule' => $f['v_marque'] !== null ? trim((string) $f['v_marque'] . ' ' . (string) $f['v_modele']) : null,
                'modele' => $f['v_modele'] !== null ? (string) $f['v_modele'] : null,
                'statut' => (string) $f['statut'],
                'date' => (string) $f['cree_le'],
            ];
        }

        // Anomalies récentes (ouvertes ou réglées).
        $stA = $this->pdo->prepare(
            "SELECT a.id, a.categorie, a.description, a.gravite, a.statut, a.cree_le, a.reglee_le,
                    u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom,
                    v.marque AS v_marque, v.modele AS v_modele,
                    (SELECT COUNT(*) FROM anomalie_photos p WHERE p.anomalie_id = a.id) AS nb_photos
             FROM anomalies a
             INNER JOIN utilisateurs u ON u.id = a.conducteur_id
             INNER JOIN vehicules v ON v.id = a.vehicule_id
             WHERE a.entreprise_id = ?
             ORDER BY COALESCE(a.reglee_le, a.cree_le) DESC LIMIT ?"
        );
        $stA->bindValue(1, $entrepriseId);
        $stA->bindValue(2, $limite, PDO::PARAM_INT);
        $stA->execute();
        foreach ($stA->fetchAll(PDO::FETCH_ASSOC) ?: [] as $a) {
            $estReglee = (string) $a['statut'] === 'reglee' && $a['reglee_le'] !== null;
            $items[] = [
                'type' => $estReglee ? 'anomalie_reglee' : 'anomalie',
                'id' => (string) $a['id'],
                'personne' => $this->personneActivite($a),
                'conducteur' => $this->nomCourt((string) $a['c_prenom'], (string) $a['c_nom']),
                'vehicule' => trim((string) $a['v_marque'] . ' ' . (string) $a['v_modele']),
                'modele' => $a['v_modele'] !== null ? (string) $a['v_modele'] : null,
                'description' => (string) $a['description'],
                'gravite' => (string) $a['gravite'],
                'nbPhotos' => (int) $a['nb_photos'],
                'date' => $estReglee ? (string) $a['reglee_le'] : (string) $a['cree_le'],
            ];
        }

        // Relevés km récents (hors source='plein').
        $stR = $this->pdo->prepare(
            "SELECT r.id, r.valeur, r.valeur_corrigee, r.releve_le,
                    u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom,
                    v.marque AS v_marque, v.modele AS v_modele
             FROM releves_km r
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id
             INNER JOIN vehicules v ON v.id = r.vehicule_id
             WHERE r.entreprise_id = ? AND r.source <> 'plein'
             ORDER BY r.releve_le DESC LIMIT ?"
        );
        $stR->bindValue(1, $entrepriseId);
        $stR->bindValue(2, $limite, PDO::PARAM_INT);
        $stR->execute();
        foreach ($stR->fetchAll(PDO::FETCH_ASSOC) ?: [] as $r) {
            $items[] = [
                'type' => 'kilometrage',
                'id' => (string) $r['id'],
                'personne' => $this->personneActivite($r),
                'conducteur' => $r['c_prenom'] !== null ? $this->nomCourt((string) $r['c_prenom'], (string) ($r['c_nom'] ?? '')) : null,
                'vehicule' => trim((string) $r['v_marque'] . ' ' . (string) $r['v_modele']),
                'modele' => $r['v_modele'] !== null ? (string) $r['v_modele'] : null,
                'km' => $r['valeur_corrigee'] !== null ? (int) $r['valeur_corrigee'] : (int) $r['valeur'],
                'date' => (string) $r['releve_le'],
            ];
        }

        // Pleins récents.
        $stP = $this->pdo->prepare(
            "SELECT p.id, p.litres, p.montant_centimes, p.plein_le,
                    u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom,
                    v.marque AS v_marque, v.modele AS v_modele
             FROM pleins p
             LEFT JOIN utilisateurs u ON u.id = p.conducteur_id
             INNER JOIN vehicules v ON v.id = p.vehicule_id
             WHERE p.entreprise_id = ?
             ORDER BY p.plein_le DESC LIMIT ?"
        );
        $stP->bindValue(1, $entrepriseId);
        $stP->bindValue(2, $limite, PDO::PARAM_INT);
        $stP->execute();
        foreach ($stP->fetchAll(PDO::FETCH_ASSOC) ?: [] as $p) {
            $items[] = [
                'type' => 'plein',
                'id' => (string) $p['id'],
                'personne' => $this->personneActivite($p),
                'conducteur' => $p['c_prenom'] !== null ? $this->nomCourt((string) $p['c_prenom'], (string) ($p['c_nom'] ?? '')) : null,
                'vehicule' => trim((string) $p['v_marque'] . ' ' . (string) $p['v_modele']),
                'modele' => $p['v_modele'] !== null ? (string) $p['v_modele'] : null,
                'litres' => (float) $p['litres'],
                'montantCentimes' => (int) $p['montant_centimes'],
                'date' => (string) $p['plein_le'],
            ];
        }

        usort($items, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));

        return [
            'items' => array_slice($items, 0, $limite),
        ];
    }

    /** @return array<string, mixed> */
    private function agregatAnomalies(string $entrepriseId): array
    {
        $repo = new AnomaliesRepository($this->pdo, $entrepriseId);
        $ouvertes = $repo->list('ouvertes', null, null, 2);

        return [
            'ouvertes' => $repo->countOuvertes(),
            'items' => array_map(static fn (array $a): array => [
                'id' => (string) $a['id'],
                'vehiculeModele' => (string) ($a['v_modele'] ?? ''),
                'vehiculeMarque' => (string) ($a['v_marque'] ?? ''),
                'categorie' => (string) $a['categorie'],
                'description' => (string) $a['description'],
                'statut' => (string) $a['statut'],
                'creeLe' => (string) $a['cree_le'],
            ], $ouvertes),
        ];
    }

    /** @return array<string, mixed> */
    private function agregatAmendesSinistres(string $entrepriseId): array
    {
        $amendesRepo = new AmendesRepository($this->pdo, $entrepriseId);
        $sinistresRepo = new SinistresRepository($this->pdo, $entrepriseId);

        $compteursAm = $amendesRepo->compteurs();
        $amendes = $amendesRepo->list(['statut' => 'a_designer']);
        $premiereDateLimite = null;
        foreach ($amendes as $am) {
            $dl = $am['date_limite_designation'] ?? null;
            if (is_string($dl) && $dl !== '' && ($premiereDateLimite === null || $dl < $premiereDateLimite)) {
                $premiereDateLimite = $dl;
            }
        }

        $sinistresEnCours = $sinistresRepo->list(['statut' => 'en_cours']);
        $premierSinistre = null;
        if (isset($sinistresEnCours[0])) {
            $s = $sinistresEnCours[0];
            $premierSinistre = [
                'id' => (string) $s['id'],
                'vehicule' => trim((string) ($s['v_marque'] ?? '') . ' ' . (string) ($s['v_modele'] ?? '')),
                'titre' => (string) ($s['titre'] ?? ''),
                'statut' => (string) $s['statut'],
            ];
        }

        return [
            'amendesADesigner' => (int) ($compteursAm['a_designer'] ?? 0),
            'premiereDateLimite' => $premiereDateLimite,
            'sinistresEnCours' => count($sinistresEnCours),
            'premierSinistre' => $premierSinistre,
        ];
    }

    /** @return array<string, mixed> */
    private function agregatSaisies(string $entrepriseId, string $aujourdhui): array
    {
        $appRepo = new ApplicationConducteurRepository($this->pdo, $entrepriseId);
        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $reglages = $appRepo->getReglages();
        $seuil = (int) $reglages['rappelKmJours'];

        $liste = $relevesRepo->conducteursSansSaisieDepuis($seuil);
        $premier = null;
        $tousRelances = true;
        foreach ($liste as $idx => $c) {
            $relance = $appRepo->rappelKmDejaEnvoye((string) $c['conducteur_id'], $aujourdhui);
            if (!$relance) {
                $tousRelances = false;
            }
            if ($idx === 0) {
                $premier = [
                    'conducteurId' => (string) $c['conducteur_id'],
                    'nom' => $this->nomCourt((string) $c['prenom'], (string) $c['nom']),
                    'vehiculeModele' => (string) $c['modele'],
                    'dernierReleve' => $c['dernier_releve'] !== null ? (string) $c['dernier_releve'] : null,
                    'relanceAujourdhui' => $relance,
                ];
            }
        }

        return [
            'nbConducteurs' => count($liste),
            'seuilJours' => $seuil,
            'premier' => $premier,
            'tousRelancesAujourdhui' => count($liste) > 0 && $tousRelances,
        ];
    }

    /**
     * @param array<string, mixed> $etatAbo
     * @return array<string, mixed>
     */
    private function formaterWidgetAbonnement(AbonnementService $aboService, array $etatAbo): array
    {
        $forfaits = $aboService->forfaits();
        $codeForfait = isset($etatAbo['forfait']) && is_string($etatAbo['forfait']) ? $etatAbo['forfait'] : null;
        $periodicite = (string) ($etatAbo['periodicite'] ?? 'mensuel');
        $prixHtCentimes = null;
        if ($codeForfait !== null && isset($forfaits[$codeForfait])) {
            $prixHtCentimes = $periodicite === 'annuel'
                ? (int) $forfaits[$codeForfait]['prix_annuel_ht_centimes']
                : (int) $forfaits[$codeForfait]['prix_mensuel_ht_centimes'];
        }
        $actifs = (int) ($etatAbo['vehiculesActifs'] ?? 0);
        $max = (int) ($etatAbo['maxVehicules'] ?? 0);
        $pourcent = $max > 0 ? min(100, (int) round(($actifs / $max) * 100)) : 0;

        return [
            'statut' => (string) ($etatAbo['statut'] ?? 'essai'),
            'lectureSeule' => (bool) ($etatAbo['lectureSeule'] ?? false),
            'forfait' => $codeForfait,
            'periodicite' => $periodicite,
            'prixHtCentimes' => $prixHtCentimes,
            'vehiculesActifs' => $actifs,
            'maxVehicules' => $max,
            'pourcent' => $pourcent,
            'essaiJusquau' => $etatAbo['essaiJusquau'] ?? null,
            'joursEssaiRestants' => $etatAbo['joursEssaiRestants'] ?? null,
            'periodePayeeFin' => $etatAbo['periodePayeeFin'] ?? null,
            'impayeDepuis' => $etatAbo['impayeDepuis'] ?? null,
        ];
    }

    /**
     * Liste « À compléter » pour la fenêtre Aujourd'hui au début (H2) :
     * véhicules actifs sans CT ou sans assurance ou sans entretien, et conducteurs actifs sans date de fin de permis.
     *
     * @return list<array<string, mixed>>
     */
    private function elementsACompleter(string $entrepriseId): array
    {
        $items = [];

        // Véhicules actifs et leurs catégories d'échéances actives.
        $stV = $this->pdo->prepare(
            "SELECT v.id, v.marque, v.modele, v.plaque,
                    GROUP_CONCAT(DISTINCT t.categorie) AS categories
             FROM vehicules v
             LEFT JOIN echeances e
               ON e.entreprise_id = v.entreprise_id AND e.vehicule_id = v.id AND e.statut IN ('a_faire','rdv_pris')
             LEFT JOIN types_echeance t ON t.id = e.type_id
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL
             GROUP BY v.id, v.marque, v.modele, v.plaque
             ORDER BY v.cree_le ASC
             LIMIT 10"
        );
        $stV->execute([$entrepriseId]);
        foreach ($stV->fetchAll(PDO::FETCH_ASSOC) ?: [] as $v) {
            $cats = $v['categories'] !== null ? explode(',', (string) $v['categories']) : [];
            $nomVeh = trim((string) $v['marque'] . ' ' . (string) $v['modele']);
            foreach (['controle_technique', 'assurance', 'entretien'] as $cat) {
                if (!in_array($cat, $cats, true)) {
                    $items[] = [
                        'categorie' => $cat,
                        'cibleType' => 'vehicule',
                        'cibleId' => (string) $v['id'],
                        'nom' => $nomVeh,
                        'plaque' => (string) $v['plaque'],
                    ];
                }
            }
        }

        // Conducteurs actifs sans qualification avec date d'expiration.
        $stC = $this->pdo->prepare(
            "SELECT u.id, u.prenom, u.nom
             FROM utilisateurs u
             WHERE u.entreprise_id = ? AND u.role = 'conducteur' AND u.actif = 1
               AND NOT EXISTS (
                 SELECT 1 FROM qualifications q
                 WHERE q.entreprise_id = u.entreprise_id AND q.conducteur_id = u.id AND q.date_expiration IS NOT NULL
               )
             ORDER BY u.cree_le ASC
             LIMIT 5"
        );
        $stC->execute([$entrepriseId]);
        foreach ($stC->fetchAll(PDO::FETCH_ASSOC) ?: [] as $c) {
            $items[] = [
                'categorie' => 'permis',
                'cibleType' => 'conducteur',
                'cibleId' => (string) $c['id'],
                'nom' => $this->nomCourt((string) $c['prenom'], (string) $c['nom']),
                'plaque' => null,
            ];
        }

        return array_slice($items, 0, 8);
    }

    // =========================================================================
    // Détails gestionnaire (W1 à W11)
    // =========================================================================

    /** @return array<string, mixed> */
    private function detailFlotte(string $entrepriseId, bool $lectureSeule): array
    {
        $st = $this->pdo->prepare(
            "SELECT v.id, v.marque, v.modele, v.plaque, v.pays_plaque, v.departement, v.kilometrage, v.statut, v.mis_a_jour_le,
                    u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom,
                    (SELECT CONCAT(t.nom, '|', COALESCE(e.date_echeance, ''), '|', COALESCE(e.km_echeance, ''), '|', e.statut, '|', COALESCE(e.rdv_le, ''))
                     FROM echeances e
                     INNER JOIN types_echeance t ON t.id = e.type_id
                     WHERE e.entreprise_id = v.entreprise_id AND e.vehicule_id = v.id AND e.statut IN ('a_faire','rdv_pris')
                     ORDER BY COALESCE(e.date_echeance, '9999-12-31') ASC, COALESCE(e.km_echeance, 99999999) ASC
                     LIMIT 1) AS prochaine_echeance,
                    (SELECT an.categorie FROM anomalies an
                     WHERE an.entreprise_id = v.entreprise_id AND an.vehicule_id = v.id AND an.statut IN ('envoyee','prise_en_charge')
                     ORDER BY an.cree_le DESC LIMIT 1) AS anomalie_cat
             FROM vehicules v
             LEFT JOIN affectations a
               ON a.entreprise_id = v.entreprise_id AND a.vehicule_id = v.id AND a.fin IS NULL
             LEFT JOIN utilisateurs u ON u.id = a.conducteur_id
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL
             ORDER BY v.marque ASC, v.modele ASC"
        );
        $st->execute([$entrepriseId]);
        $rows = $st->fetchAll(PDO::FETCH_ASSOC) ?: [];

        $enService = [];
        $enAtelier = [];
        $libres = [];
        $sommeKm = 0;

        foreach ($rows as $r) {
            $km = (int) $r['kilometrage'];
            $sommeKm += $km;
            $ech = null;
            if (is_string($r['prochaine_echeance']) && $r['prochaine_echeance'] !== '') {
                $parts = explode('|', $r['prochaine_echeance']);
                $ech = [
                    'nom' => $parts[0] ?? '',
                    'dateEcheance' => ($parts[1] ?? '') !== '' ? $parts[1] : null,
                    'kmEcheance' => ($parts[2] ?? '') !== '' ? (int) $parts[2] : null,
                    'statut' => $parts[3] ?? 'a_faire',
                    'rdvLe' => ($parts[4] ?? '') !== '' ? $parts[4] : null,
                ];
            }

            $item = [
                'id' => (string) $r['id'],
                'marque' => (string) $r['marque'],
                'modele' => (string) $r['modele'],
                'plaque' => (string) $r['plaque'],
                'paysPlaque' => (string) ($r['pays_plaque'] ?? 'FR'),
                'departement' => $r['departement'] ?? null,
                'kilometrage' => $km,
                'conducteur' => $r['c_prenom'] !== null ? $this->nomCourt((string) $r['c_prenom'], (string) ($r['c_nom'] ?? '')) : null,
                'prochaineEcheance' => $ech,
                'depuisLe' => (string) $r['mis_a_jour_le'],
                'anomalieCategorie' => $r['anomalie_cat'] !== null ? (string) $r['anomalie_cat'] : null,
            ];

            if ((string) $r['statut'] === 'en_atelier') {
                $enAtelier[] = $item;
            } elseif ($r['c_id'] === null) {
                $libres[] = $item;
            } else {
                $enService[] = $item;
            }
        }

        // Trie les véhicules en service par échéance la plus proche en premier.
        usort($enService, static function (array $a, array $b): int {
            $da = $a['prochaineEcheance']['dateEcheance'] ?? '9999-12-31';
            $db = $b['prochaineEcheance']['dateEcheance'] ?? '9999-12-31';

            return strcmp($da, $db);
        });

        $total = count($rows);

        return [
            'widget' => 'flotte',
            'lectureSeule' => $lectureSeule,
            'total' => $total,
            'kmMoyen' => $total > 0 ? (int) round($sommeKm / $total) : 0,
            'enService' => $enService,
            'enAtelier' => $enAtelier,
            'libres' => $libres,
        ];
    }

    /** @return array<string, mixed> */
    private function detailConducteurs(string $entrepriseId, bool $lectureSeule): array
    {
        $rappelJours = (new ApplicationConducteurRepository($this->pdo, $entrepriseId))->getReglages()['rappelKmJours'];
        $seuilDate = (new DateTimeImmutable('now'))->modify('-' . $rappelJours . ' days')->format('Y-m-d H:i:s');

        $st = $this->pdo->prepare(
            "SELECT u.id, u.prenom, u.nom, u.disponibilite, u.cree_le,
                    v.id AS v_id, v.marque AS v_marque, v.modele AS v_modele, v.statut AS v_statut,
                    (SELECT GROUP_CONCAT(q.type ORDER BY q.type SEPARATOR ',')
                     FROM qualifications q WHERE q.entreprise_id = u.entreprise_id AND q.conducteur_id = u.id) AS permis,
                    (SELECT MAX(r.releve_le) FROM releves_km r
                     WHERE r.entreprise_id = u.entreprise_id AND r.conducteur_id = u.id) AS dernier_releve,
                    (SELECT CONCAT(t.nom, '|', COALESCE(e.date_echeance, ''))
                     FROM echeances e INNER JOIN types_echeance t ON t.id = e.type_id
                     WHERE e.entreprise_id = u.entreprise_id AND e.conducteur_id = u.id AND e.statut IN ('a_faire','rdv_pris')
                       AND e.date_echeance IS NOT NULL AND e.date_echeance <= DATE_ADD(CURDATE(), INTERVAL 45 DAY)
                     ORDER BY e.date_echeance ASC LIMIT 1) AS alerte_ech
             FROM utilisateurs u
             LEFT JOIN affectations a
               ON a.entreprise_id = u.entreprise_id AND a.conducteur_id = u.id AND a.fin IS NULL
             LEFT JOIN vehicules v ON v.id = a.vehicule_id AND v.archive_le IS NULL
             WHERE u.entreprise_id = ? AND u.role = 'conducteur' AND u.actif = 1
             ORDER BY u.prenom ASC, u.nom ASC"
        );
        $st->execute([$entrepriseId]);
        $rows = $st->fetchAll(PDO::FETCH_ASSOC) ?: [];

        $actifs = [];
        $enConge = [];
        $sansVehicule = [];
        $vehiculesLibres = (new VehiculesRepository($this->pdo, $entrepriseId))->listSansConducteur();
        $premierLibre = isset($vehiculesLibres[0]) ? [
            'id' => (string) $vehiculesLibres[0]['id'],
            'nom' => trim((string) $vehiculesLibres[0]['marque'] . ' ' . (string) $vehiculesLibres[0]['modele']),
        ] : null;

        foreach ($rows as $r) {
            $permisCodes = $r['permis'] !== null ? explode(',', (string) $r['permis']) : [];
            $permisCourts = [];
            foreach ($permisCodes as $pc) {
                if (str_starts_with($pc, 'permis_')) {
                    $permisCourts[] = substr($pc, 7);
                }
            }
            $alerte = null;
            if (is_string($r['alerte_ech']) && $r['alerte_ech'] !== '') {
                $p = explode('|', $r['alerte_ech']);
                $alerte = ['type' => 'echeance', 'nom' => $p[0] ?? '', 'date' => $p[1] ?? null];
            } elseif ($r['v_id'] !== null && ($r['dernier_releve'] === null || (string) $r['dernier_releve'] < $seuilDate)) {
                $jours = $r['dernier_releve'] !== null
                    ? (int) (new DateTimeImmutable((string) $r['dernier_releve']))->diff(new DateTimeImmutable('now'))->format('%a')
                    : $rappelJours;
                $alerte = ['type' => 'sans_releve', 'jours' => max(1, $jours)];
            }

            $item = [
                'id' => (string) $r['id'],
                'nom' => $this->nomCourt((string) $r['prenom'], (string) $r['nom']),
                'initiales' => $this->initiales((string) $r['prenom'], (string) $r['nom']),
                'couleur' => $this->couleurAvatar((string) $r['id']),
                'vehicule' => $r['v_id'] !== null ? trim((string) $r['v_marque'] . ' ' . (string) $r['v_modele']) : null,
                'vehiculeStatut' => $r['v_statut'] !== null ? (string) $r['v_statut'] : null,
                'permis' => implode(', ', $permisCourts),
                'dernierReleve' => $r['dernier_releve'] !== null ? (string) $r['dernier_releve'] : null,
                'alerte' => $alerte,
                'creeLe' => (string) $r['cree_le'],
            ];

            if ((string) $r['disponibilite'] === 'conge') {
                $enConge[] = $item;
            } elseif ($r['v_id'] === null) {
                $sansVehicule[] = $item;
            } else {
                $actifs[] = $item;
            }
        }

        return [
            'widget' => 'conducteurs',
            'lectureSeule' => $lectureSeule,
            'total' => count($rows),
            'actifs' => $actifs,
            'enConge' => $enConge,
            'sansVehicule' => $sansVehicule,
            'vehiculeLibreSuggere' => $premierLibre,
        ];
    }

    /** @return array<string, mixed> */
    private function detailCout(string $entrepriseId, bool $lectureSeule, string $periode): array
    {
        $now = new DateTimeImmutable('now');
        $mois = $now->format('Y-m');
        $annee = $now->format('Y');
        $du = $periode === 'annee' ? $annee . '-01-01' : $mois . '-01';
        $au = $periode === 'annee' ? $annee . '-12-31' : $now->modify('last day of this month')->format('Y-m-d');
        $sixMoisDebut = $periode === 'annee' ? $annee . '-01-01' : $now->modify('first day of -5 months')->format('Y-m-d');
        $moisPrec = $now->modify('first day of -1 month')->format('Y-m');

        $depenses = new DepensesRepository($this->pdo, $entrepriseId);
        $agg = $depenses->agregats($du, $au);
        $aggHist = $depenses->agregats($sixMoisDebut, $au);

        $barres = [];
        $debutDt = new DateTimeImmutable($sixMoisDebut);
        $finDt = new DateTimeImmutable($periode === 'annee' ? $annee . '-12-01' : $mois . '-01');
        $maxVal = 0;
        for ($m = $debutDt; $m <= $finDt; $m = $m->modify('+1 month')) {
            $cle = $m->format('Y-m');
            $somme = array_sum($aggHist['parMois'][$cle] ?? []);
            if ($somme > $maxVal) {
                $maxVal = $somme;
            }
            $barres[] = ['mois' => $cle, 'totalCentimes' => $somme, 'courant' => $cle === $mois];
        }
        foreach ($barres as &$b) {
            $b['pct'] = $maxVal > 0 ? max(8, (int) round(($b['totalCentimes'] / $maxVal) * 100)) : 0;
        }
        unset($b);

        $total = (int) $agg['total'];
        $totalPrec = array_sum($aggHist['parMois'][$moisPrec] ?? []);
        $variationPct = ($periode === 'mois' && $totalPrec > 0)
            ? (int) round((($total - $totalPrec) / $totalPrec) * 100)
            : null;

        $parVeh = $depenses->parVehicule($du, $au);
        $kmTotal = 0;
        $coutAvecKm = 0;
        foreach ($parVeh as $v) {
            if ($v['km'] !== null && $v['km'] > 0) {
                $kmTotal += (int) $v['km'];
                $coutAvecKm += (int) $v['coutCentimes'];
            }
        }
        $coutKmMoyen = $kmTotal > 0 ? round($coutAvecKm / $kmTotal, 2) : null;

        $stFact = $this->pdo->prepare(
            "SELECT COUNT(*) FROM factures WHERE entreprise_id = ? AND cree_le BETWEEN ? AND ?"
        );
        $stFact->execute([$entrepriseId, $du . ' 00:00:00', $au . ' 23:59:59']);
        $facturesLues = (int) $stFact->fetchColumn();

        $categories = [
            ['cle' => 'carburant', 'centimes' => (int) ($agg['parCategorie']['carburant'] ?? 0)],
            ['cle' => 'assurance', 'centimes' => (int) ($agg['parCategorie']['assurance'] ?? 0)],
            ['cle' => 'entretien', 'centimes' => (int) ($agg['parCategorie']['entretien'] ?? 0)],
            ['cle' => 'reparations', 'centimes' => (int) (($agg['parCategorie']['reparation'] ?? 0) + ($agg['parCategorie']['pneus'] ?? 0))],
        ];
        foreach ($categories as &$cat) {
            $cat['pourcent'] = $total > 0 ? (int) round(100 * $cat['centimes'] / $total) : 0;
        }
        unset($cat);

        return [
            'widget' => 'cout',
            'lectureSeule' => $lectureSeule,
            'periode' => $periode,
            'mois' => $mois,
            'moisPrecedent' => $moisPrec,
            'annee' => $annee,
            'totalCentimes' => $total,
            'coutKmMoyenCentimes' => $coutKmMoyen,
            'variationPct' => $variationPct,
            'facturesLues' => $facturesLues,
            'barres' => $barres,
            'categories' => $categories,
            'vehicules' => array_map(static fn (array $v): array => [
                'id' => (string) $v['vehiculeId'],
                'nom' => trim((string) $v['marque'] . ' ' . (string) $v['modele']),
                'plaque' => (string) $v['plaque'],
                'km' => $v['km'] !== null ? (int) $v['km'] : null,
                'coutCentimes' => (int) $v['coutCentimes'],
                'coutKmCentimes' => $v['coutKmCentimes'] !== null ? round((float) $v['coutKmCentimes'], 2) : null,
            ], $parVeh),
        ];
    }

    /** @return array<string, mixed> */
    private function detailRendezVous(string $entrepriseId, bool $lectureSeule): array
    {
        $now = new DateTimeImmutable('now');
        $st = $this->pdo->prepare(
            "SELECT e.id, e.titre, e.rdv_le, e.rdv_lieu, e.rdv_note, e.rdv_prevenir, e.cible_type, e.date_echeance,
                    t.nom AS type_nom, t.categorie AS type_categorie,
                    v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    u.prenom AS c_prenom, u.nom AS c_nom,
                    uc.prenom AS aff_prenom, uc.nom AS aff_nom
             FROM echeances e
             INNER JOIN types_echeance t ON t.id = e.type_id
             LEFT JOIN vehicules v ON v.id = e.vehicule_id
             LEFT JOIN utilisateurs u ON u.id = e.conducteur_id
             LEFT JOIN affectations a ON a.entreprise_id = e.entreprise_id AND a.vehicule_id = e.vehicule_id AND a.fin IS NULL
             LEFT JOIN utilisateurs uc ON uc.id = a.conducteur_id
             WHERE e.entreprise_id = ? AND e.statut = 'rdv_pris' AND e.rdv_le IS NOT NULL
             ORDER BY e.rdv_le ASC
             LIMIT 30"
        );
        $st->execute([$entrepriseId]);
        $items = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) ?: [] as $r) {
            $rdvDt = new DateTimeImmutable((string) $r['rdv_le']);
            $jours = (int) $now->setTime(0, 0)->diff($rdvDt->setTime(0, 0))->format('%r%a');
            $cible = (string) $r['cible_type'] === 'vehicule'
                ? trim((string) ($r['v_marque'] ?? '') . ' ' . (string) ($r['v_modele'] ?? ''))
                : $this->nomCourt((string) ($r['c_prenom'] ?? ''), (string) ($r['c_nom'] ?? ''));
            $conducteur = $r['c_prenom'] !== null
                ? $this->nomCourt((string) $r['c_prenom'], (string) ($r['c_nom'] ?? ''))
                : ($r['aff_prenom'] !== null ? $this->nomCourt((string) $r['aff_prenom'], (string) ($r['aff_nom'] ?? '')) : null);

            $items[] = [
                'id' => (string) $r['id'],
                'titre' => $r['titre'] !== null && $r['titre'] !== '' ? (string) $r['titre'] : (string) $r['type_nom'],
                'cible' => $cible,
                'conducteur' => $conducteur,
                'rdvLe' => (string) $r['rdv_le'],
                'lieu' => $r['rdv_lieu'] !== null ? (string) $r['rdv_lieu'] : null,
                'note' => $r['rdv_note'] !== null ? (string) $r['rdv_note'] : null,
                'prevenir' => (bool) $r['rdv_prevenir'],
                'dateEcheance' => $r['date_echeance'] !== null ? (string) $r['date_echeance'] : null,
                'joursRestants' => $jours,
                'categorie' => (string) $r['type_categorie'],
            ];
        }

        return [
            'widget' => 'rendez_vous',
            'lectureSeule' => $lectureSeule,
            'total' => count($items),
            'items' => $items,
        ];
    }

    /** @return array<string, mixed> */
    private function detailKilometres(string $entrepriseId, bool $lectureSeule): array
    {
        $now = new DateTimeImmutable('now');
        $mois = $now->format('Y-m');
        $moisPrec = $now->modify('first day of -1 month')->format('Y-m');
        $agg = $this->agregatKilometres($entrepriseId, $mois, $moisPrec, $now);

        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $aVerifier = $relevesRepo->listAVerifier(5);

        // Kilomètres et conso par véhicule ce mois.
        $st = $this->pdo->prepare(
            "SELECT v.id, v.marque, v.modele,
                    u.prenom AS c_prenom, u.nom AS c_nom,
                    COALESCE((
                        SELECT SUM(GREATEST(0, CAST(COALESCE(r.valeur_corrigee, r.valeur) AS SIGNED) - CAST(COALESCE(r.valeur_precedente, COALESCE(r.valeur_corrigee, r.valeur)) AS SIGNED)))
                        FROM releves_km r
                        WHERE r.entreprise_id = v.entreprise_id AND r.vehicule_id = v.id
                          AND DATE_FORMAT(r.releve_le, '%Y-%m') = ? AND r.statut IN ('ok','corrige')
                    ), 0) AS km_mois,
                    (SELECT AVG(p.conso_l_100) FROM pleins p
                     WHERE p.entreprise_id = v.entreprise_id AND p.vehicule_id = v.id
                       AND DATE_FORMAT(p.plein_le, '%Y-%m') = ? AND p.conso_l_100 IS NOT NULL) AS conso_moy
             FROM vehicules v
             LEFT JOIN affectations a ON a.entreprise_id = v.entreprise_id AND a.vehicule_id = v.id AND a.fin IS NULL
             LEFT JOIN utilisateurs u ON u.id = a.conducteur_id
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL
             ORDER BY km_mois DESC, v.marque ASC"
        );
        $st->execute([$mois, $mois, $entrepriseId]);
        $vehicules = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) ?: [] as $r) {
            $vehicules[] = [
                'id' => (string) $r['id'],
                'nom' => trim((string) $r['marque'] . ' ' . (string) $r['modele']),
                'conducteur' => $r['c_prenom'] !== null ? $this->nomCourt((string) $r['c_prenom'], (string) ($r['c_nom'] ?? '')) : null,
                'km' => (int) $r['km_mois'],
                'consoL100' => $r['conso_moy'] !== null ? round((float) $r['conso_moy'], 1) : null,
            ];
        }

        return [
            'widget' => 'kilometres',
            'lectureSeule' => $lectureSeule,
            'mois' => $mois,
            'moisPrecedent' => $moisPrec,
            'totalKm' => $agg['totalKm'],
            'variationPct' => $agg['variationPct'],
            'consoMoyenneL100' => $agg['consoMoyenneL100'],
            'semaines' => $agg['semaines'],
            'relevesAVerifier' => array_map(static fn (array $r): array => [
                'id' => (string) $r['id'],
                'vehicule' => trim((string) ($r['v_marque'] ?? '') . ' ' . (string) ($r['v_modele'] ?? '')),
                'valeur' => (int) $r['valeur'],
                'ecart' => $r['valeur_precedente'] !== null ? ((int) $r['valeur'] - (int) $r['valeur_precedente']) : null,
            ], $aVerifier),
            'vehicules' => $vehicules,
        ];
    }

    /** @return array<string, mixed> */
    private function detailFactures(string $entrepriseId, bool $lectureSeule): array
    {
        $repo = new FacturesRepository($this->pdo, $entrepriseId);
        $rows = $repo->liste(['statut' => 'a_verifier'], 30);

        return [
            'widget' => 'factures',
            'lectureSeule' => $lectureSeule,
            'total' => count($rows),
            'items' => array_map(fn (array $f): array => [
                'id' => (string) $f['id'],
                'fournisseur' => $f['fournisseur'] !== null ? (string) $f['fournisseur'] : null,
                'categorie' => $f['categorie'] !== null ? (string) $f['categorie'] : null,
                'vehiculeId' => $f['vehicule_id'] !== null ? (string) $f['vehicule_id'] : null,
                'vehicule' => $f['v_marque'] !== null ? trim((string) $f['v_marque'] . ' ' . (string) $f['v_modele']) : null,
                'dateFacture' => $f['date_facture'] !== null ? (string) $f['date_facture'] : null,
                'montantCentimes' => $f['montant_centimes'] !== null ? (int) $f['montant_centimes'] : null,
                'creePar' => $f['cree_par_prenom'] !== null
                    ? $this->nomCourt((string) $f['cree_par_prenom'], (string) ($f['cree_par_nom'] ?? ''))
                    : null,
                'creeParRole' => $f['cree_par_role'] !== null ? (string) $f['cree_par_role'] : null,
                'creeLe' => (string) $f['cree_le'],
                'statut' => (string) $f['statut'],
            ], $rows),
        ];
    }

    /** @return array<string, mixed> */
    private function detailActivite(string $entrepriseId, bool $lectureSeule): array
    {
        $agg = $this->agregatActivite($entrepriseId, 30);

        return [
            'widget' => 'activite',
            'lectureSeule' => $lectureSeule,
            'items' => $agg['items'],
        ];
    }

    /** @return array<string, mixed> */
    private function detailAnomalies(string $entrepriseId, bool $lectureSeule): array
    {
        $repo = new AnomaliesRepository($this->pdo, $entrepriseId);
        $ouvertes = $repo->list('ouvertes', null, null, 20);
        $mois = date('Y-m');
        $stReg = $this->pdo->prepare(
            "SELECT COUNT(*) FROM anomalies WHERE entreprise_id = ? AND statut = 'reglee' AND DATE_FORMAT(reglee_le, '%Y-%m') = ?"
        );
        $stReg->execute([$entrepriseId, $mois]);
        $regleesCeMois = (int) $stReg->fetchColumn();

        return [
            'widget' => 'anomalies',
            'lectureSeule' => $lectureSeule,
            'ouvertes' => count($ouvertes),
            'regleesCeMois' => $regleesCeMois,
            'items' => array_map(fn (array $a): array => [
                'id' => (string) $a['id'],
                'vehicule' => trim((string) ($a['v_marque'] ?? '') . ' ' . (string) ($a['v_modele'] ?? '')),
                'conducteur' => $this->nomCourt((string) ($a['c_prenom'] ?? ''), (string) ($a['c_nom'] ?? '')),
                'categorie' => (string) $a['categorie'],
                'description' => (string) $a['description'],
                'gravite' => (string) $a['gravite'],
                'statut' => (string) $a['statut'],
                'nbPhotos' => (int) ($a['nb_photos'] ?? 0),
                'creeLe' => (string) $a['cree_le'],
            ], $ouvertes),
        ];
    }

    /** @return array<string, mixed> */
    private function detailAmendesSinistres(string $entrepriseId, bool $lectureSeule): array
    {
        $amendesRepo = new AmendesRepository($this->pdo, $entrepriseId);
        $sinistresRepo = new SinistresRepository($this->pdo, $entrepriseId);

        $amendes = $amendesRepo->list(['statut' => 'a_designer']);
        $sinistres = $sinistresRepo->list(['statut' => 'en_cours']);

        return [
            'widget' => 'amendes_sinistres',
            'lectureSeule' => $lectureSeule,
            'amendes' => array_map(fn (array $am): array => [
                'id' => (string) $am['id'],
                'infraction' => (string) $am['infraction'],
                'vehicule' => trim((string) ($am['v_marque'] ?? '') . ' ' . (string) ($am['v_modele'] ?? '')),
                'dateInfraction' => $am['date_infraction'] !== null ? (string) $am['date_infraction'] : null,
                'conducteurId' => $am['conducteur_id'] !== null ? (string) $am['conducteur_id'] : null,
                'conducteur' => $am['c_prenom'] !== null ? $this->nomCourt((string) $am['c_prenom'], (string) ($am['c_nom'] ?? '')) : null,
                'montantCentimes' => (int) ($am['montant_forfaitaire_centimes'] ?? 0),
                'dateLimiteDesignation' => $am['date_limite_designation'] !== null ? (string) $am['date_limite_designation'] : null,
            ], $amendes),
            'sinistres' => array_map(function (array $s) use ($sinistresRepo): array {
                $etapes = $sinistresRepo->listEtapes((string) $s['id']);

                return [
                    'id' => (string) $s['id'],
                    'titre' => (string) ($s['titre'] ?? ''),
                    'vehicule' => trim((string) ($s['v_marque'] ?? '') . ' ' . (string) ($s['v_modele'] ?? '')),
                    'conducteur' => $s['c_prenom'] !== null ? $this->nomCourt((string) $s['c_prenom'], (string) ($s['c_nom'] ?? '')) : null,
                    'dateSinistre' => $s['date_sinistre'] !== null ? (string) $s['date_sinistre'] : null,
                    'statut' => (string) $s['statut'],
                    'etapesFaites' => min(5, max(1, count($etapes) + 1)),
                    'etapesTotal' => 5,
                ];
            }, $sinistres),
        ];
    }

    /** @return array<string, mixed> */
    private function detailSaisies(string $entrepriseId, bool $lectureSeule): array
    {
        $aujourdhui = date('Y-m-d');
        $appRepo = new ApplicationConducteurRepository($this->pdo, $entrepriseId);
        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $reglages = $appRepo->getReglages();
        $seuil = (int) $reglages['rappelKmJours'];

        $liste = $relevesRepo->conducteursSansSaisieDepuis($seuil);
        $now = new DateTimeImmutable('now');

        $items = [];
        foreach ($liste as $c) {
            $dernier = $c['dernier_releve'] !== null ? (string) $c['dernier_releve'] : null;
            $jours = $dernier !== null
                ? max(1, (int) (new DateTimeImmutable($dernier))->diff($now)->format('%a'))
                : $seuil;
            $items[] = [
                'conducteurId' => (string) $c['conducteur_id'],
                'nom' => $this->nomCourt((string) $c['prenom'], (string) $c['nom']),
                'initiales' => $this->initiales((string) $c['prenom'], (string) $c['nom']),
                'couleur' => $this->couleurAvatar((string) $c['conducteur_id']),
                'vehicule' => trim((string) $c['marque'] . ' ' . (string) $c['modele']),
                'kilometrage' => isset($c['kilometrage']) ? (int) $c['kilometrage'] : null,
                'dernierReleve' => $dernier,
                'joursSansReleve' => $jours,
                'relanceAujourdhui' => $appRepo->rappelKmDejaEnvoye((string) $c['conducteur_id'], $aujourdhui),
            ];
        }

        $stDernierAuto = $this->pdo->prepare(
            "SELECT MAX(envoye_le) FROM rappels_km_envoyes WHERE entreprise_id = ? AND mode = 'auto'"
        );
        $stDernierAuto->execute([$entrepriseId]);
        $dernierAuto = $stDernierAuto->fetchColumn();

        return [
            'widget' => 'saisies',
            'lectureSeule' => $lectureSeule,
            'seuilJours' => $seuil,
            'total' => count($items),
            'dernierRappelAuto' => is_string($dernierAuto) ? $dernierAuto : null,
            'items' => $items,
        ];
    }

    /** @return array<string, mixed> */
    private function detailAbonnement(string $entrepriseId, bool $lectureSeule): array
    {
        $service = new AbonnementService($this->pdo);
        $etat = $service->etat($entrepriseId);
        $widget = $this->formaterWidgetAbonnement($service, $etat);
        $repo = new AbonnementsRepository($this->pdo, $entrepriseId);
        $ent = $repo->getEntreprise() ?? [];

        $factures = [];
        if (!empty($ent['stripe_customer_id']) && $service->stripe()->estConfigure()) {
            try {
                foreach ($service->stripe()->listerFactures((string) $ent['stripe_customer_id'], 5) as $inv) {
                    $factures[] = [
                        'id' => (string) ($inv['id'] ?? ''),
                        'numero' => (string) ($inv['number'] ?? $inv['id'] ?? ''),
                        'date' => isset($inv['created']) ? date('Y-m-d', (int) $inv['created']) : null,
                        'montantCentimes' => (int) ($inv['amount_paid'] ?? $inv['amount_due'] ?? 0),
                        'pdfUrl' => isset($inv['invoice_pdf']) && is_string($inv['invoice_pdf']) ? $inv['invoice_pdf'] : null,
                    ];
                }
            } catch (\Throwable) {
                // Facultatif si Stripe est indisponible.
            }
        }

        return [
            'widget' => 'abonnement',
            'lectureSeule' => $lectureSeule,
            'abonnement' => $widget,
            'factures' => $factures,
        ];
    }

    // =========================================================================
    // Détails conducteur (W12 et W13)
    // =========================================================================

    /** @return array<string, mixed> */
    private function detailMonVehicule(string $entrepriseId, string $conducteurId, bool $lectureSeule): array
    {
        $vehiculesRepo = new VehiculesRepository($this->pdo, $entrepriseId);
        $vehicule = $vehiculesRepo->findActiveForConducteur($conducteurId);
        if ($vehicule === null) {
            return ['widget' => 'mon_vehicule', 'lectureSeule' => $lectureSeule, 'vehicule' => null];
        }

        $vehiculeId = (string) $vehicule['id'];
        $mois = date('Y-m');
        $kmMois = (new RelevesKmRepository($this->pdo, $entrepriseId))->statsMoisVehicule($vehiculeId, $mois);
        $stConso = $this->pdo->prepare(
            "SELECT AVG(conso_l_100) FROM pleins WHERE entreprise_id = ? AND vehicule_id = ? AND conso_l_100 IS NOT NULL"
        );
        $stConso->execute([$entrepriseId, $vehiculeId]);
        $conso = $stConso->fetchColumn();

        $echeances = $this->echeancesActivesCible($entrepriseId, 'vehicule', $vehiculeId, (int) $vehicule['kilometrage']);
        $docs = (new DocumentsRepository($this->pdo, $entrepriseId))->listForCible('vehicule', $vehiculeId);

        return [
            'widget' => 'mon_vehicule',
            'lectureSeule' => $lectureSeule,
            'vehicule' => [
                'id' => $vehiculeId,
                'marque' => (string) $vehicule['marque'],
                'modele' => (string) $vehicule['modele'],
                'plaque' => (string) $vehicule['plaque'],
                'paysPlaque' => (string) ($vehicule['pays_plaque'] ?? 'FR'),
                'departement' => $vehicule['departement'] ?? null,
                'kilometrage' => (int) $vehicule['kilometrage'],
                'kmMois' => (int) ($kmMois['km'] ?? 0),
                'consoL100' => $conso !== false && $conso !== null ? round((float) $conso, 1) : null,
                'affecteDepuis' => isset($vehicule['affectation_debut']) ? (string) $vehicule['affectation_debut'] : null,
            ],
            'echeances' => array_slice($echeances, 0, 5),
            'documents' => array_map(static fn (array $d): array => [
                'id' => (string) $d['id'],
                'type' => (string) $d['type'],
                'nomAffiche' => (string) $d['nom_affiche'],
                'mime' => (string) $d['mime'],
            ], array_slice($docs, 0, 5)),
        ];
    }

    /** @return array<string, mixed> */
    private function detailMesKilometres(string $entrepriseId, string $conducteurId, bool $lectureSeule): array
    {
        $mois = date('Y-m');
        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        $stats = $relevesRepo->statsMoisConducteur($conducteurId, $mois);
        $releves = $relevesRepo->listPourConducteur($conducteurId, 10);

        $stPleins = $this->pdo->prepare(
            "SELECT COUNT(*) FROM pleins WHERE entreprise_id = ? AND conducteur_id = ? AND DATE_FORMAT(plein_le, '%Y-%m') = ?"
        );
        $stPleins->execute([$entrepriseId, $conducteurId, $mois]);
        $pleinsMois = (int) $stPleins->fetchColumn();

        $kmMois = (int) ($stats['km'] ?? 0);
        $nbJours = max(1, (int) ($stats['nbJours'] ?? (int) date('j')));
        $moyenneJour = $kmMois > 0 ? (int) round($kmMois / $nbJours) : 0;

        return [
            'widget' => 'mes_kilometres',
            'lectureSeule' => $lectureSeule,
            'mois' => $mois,
            'kmMois' => $kmMois,
            'moyenneJour' => $moyenneJour,
            'pleinsMois' => $pleinsMois,
            'releves' => array_map(static function (array $r): array {
                $val = $r['valeur_corrigee'] !== null ? (int) $r['valeur_corrigee'] : (int) $r['valeur'];
                $prec = $r['valeur_precedente'] !== null ? (int) $r['valeur_precedente'] : null;

                return [
                    'id' => (string) $r['id'],
                    'releveLe' => (string) $r['releve_le'],
                    'valeur' => $val,
                    'delta' => $prec !== null ? max(0, $val - $prec) : null,
                ];
            }, $releves),
        ];
    }

    // =========================================================================
    // Utilitaires internes
    // =========================================================================

    /**
     * Agrège les kilomètres parcourus sur les 4 dernières semaines ISO (flotte ou conducteur).
     *
     * @return list<array{label: string, km: int, pct: int, courant: bool}>
     */
    private function kmParSemaine(string $entrepriseId, DateTimeImmutable $now, ?string $conducteurId): array
    {
        $lundiCourant = $now->modify('monday this week')->setTime(0, 0);
        $debut = $lundiCourant->modify('-3 weeks');

        $sql = "SELECT YEARWEEK(releve_le, 3) AS yw,
                       SUM(GREATEST(0, CAST(COALESCE(valeur_corrigee, valeur) AS SIGNED) - CAST(COALESCE(valeur_precedente, COALESCE(valeur_corrigee, valeur)) AS SIGNED))) AS km
                FROM releves_km
                WHERE entreprise_id = ? AND releve_le >= ? AND statut IN ('ok','corrige')";
        $params = [$entrepriseId, $debut->format('Y-m-d H:i:s')];
        if ($conducteurId !== null) {
            $sql .= ' AND conducteur_id = ?';
            $params[] = $conducteurId;
        }
        $sql .= ' GROUP BY yw';

        $st = $this->pdo->prepare($sql);
        $st->execute($params);
        $parYw = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) ?: [] as $r) {
            $parYw[(string) $r['yw']] = (int) $r['km'];
        }

        $semaines = [];
        $maxKm = 0;
        for ($i = 0; $i < 4; $i++) {
            $sem = $debut->modify('+' . $i . ' weeks');
            $yw = $sem->format('oW');
            $km = $parYw[$yw] ?? 0;
            if ($km > $maxKm) {
                $maxKm = $km;
            }
            $semaines[] = [
                'label' => 'S' . $sem->format('W'),
                'km' => $km,
                'courant' => $i === 3,
            ];
        }
        foreach ($semaines as &$s) {
            $s['pct'] = $maxKm > 0 ? max(8, (int) round(($s['km'] / $maxKm) * 100)) : 0;
        }
        unset($s);

        return $semaines;
    }

    /** @return list<array<string, mixed>> */
    private function echeancesActivesCible(string $entrepriseId, string $cibleType, string $cibleId, int $kmActuel): array
    {
        $col = $cibleType === 'vehicule' ? 'vehicule_id' : 'conducteur_id';
        $st = $this->pdo->prepare(
            "SELECT e.id, e.titre, e.mode, e.date_echeance, e.km_echeance, e.statut, e.rdv_le, e.rdv_lieu,
                    t.nom AS type_nom, t.categorie AS type_categorie
             FROM echeances e
             INNER JOIN types_echeance t ON t.id = e.type_id
             WHERE e.entreprise_id = ? AND e.{$col} = ? AND e.statut IN ('a_faire','rdv_pris')
             ORDER BY COALESCE(e.rdv_le, e.date_echeance, '9999-12-31') ASC, COALESCE(e.km_echeance, 99999999) ASC
             LIMIT 10"
        );
        $st->execute([$entrepriseId, $cibleId]);
        $out = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) ?: [] as $r) {
            $kmEch = $r['km_echeance'] !== null ? (int) $r['km_echeance'] : null;
            $out[] = [
                'id' => (string) $r['id'],
                'nom' => $r['titre'] !== null && $r['titre'] !== '' ? (string) $r['titre'] : (string) $r['type_nom'],
                'categorie' => (string) $r['type_categorie'],
                'mode' => (string) $r['mode'],
                'dateEcheance' => $r['date_echeance'] !== null ? (string) $r['date_echeance'] : null,
                'kmEcheance' => $kmEch,
                'restantKm' => $kmEch !== null ? max(0, $kmEch - $kmActuel) : null,
                'rdvLe' => $r['rdv_le'] !== null ? (string) $r['rdv_le'] : null,
                'rdvLieu' => $r['rdv_lieu'] !== null ? (string) $r['rdv_lieu'] : null,
            ];
        }

        return $out;
    }

    /** @return array<string, mixed>|null */
    private function dernierMessageGestionnaire(string $entrepriseId, string $conducteurId): ?array
    {
        $st = $this->pdo->prepare(
            "SELECT m.id, m.message, m.cree_le, a.id AS anomalie_id, a.description AS anomalie_desc,
                    u.prenom AS auteur_prenom
             FROM anomalie_messages m
             INNER JOIN anomalies a ON a.id = m.anomalie_id AND a.entreprise_id = m.entreprise_id
             INNER JOIN utilisateurs u ON u.id = m.auteur_id AND u.role = 'gestionnaire'
             WHERE m.entreprise_id = ? AND a.conducteur_id = ?
             ORDER BY m.cree_le DESC
             LIMIT 1"
        );
        $st->execute([$entrepriseId, $conducteurId]);
        $row = $st->fetch(PDO::FETCH_ASSOC);
        if (!is_array($row)) {
            return null;
        }

        return [
            'id' => (string) $row['id'],
            'anomalieId' => (string) $row['anomalie_id'],
            'auteur' => (string) $row['auteur_prenom'],
            'titre' => (string) $row['anomalie_desc'],
            'message' => (string) $row['message'],
            'creeLe' => (string) $row['cree_le'],
        ];
    }

    /**
     * Personne d'une ligne d'activité : prénom, avatar et couleur fixe.
     *
     * @param array<string, mixed> $r
     * @return array<string, string>|null
     */
    private function personneActivite(array $r): ?array
    {
        if ($r['c_id'] === null) {
            return null;
        }

        return [
            'id' => (string) $r['c_id'],
            'prenom' => (string) $r['c_prenom'],
            'initiales' => $this->initiales((string) $r['c_prenom'], (string) $r['c_nom']),
            'couleur' => $this->couleurAvatar((string) $r['c_id']),
        ];
    }

    private function initiales(string $prenom, string $nom): string
    {
        $a = mb_strtoupper(mb_substr(trim($prenom), 0, 1, 'UTF-8'), 'UTF-8');
        $b = mb_strtoupper(mb_substr(trim($nom), 0, 1, 'UTF-8'), 'UTF-8');

        return ($a . $b) !== '' ? ($a . $b) : '?';
    }

    private function nomCourt(string $prenom, string $nom): string
    {
        $p = trim($prenom);
        $n = trim($nom);
        if ($n === '') {
            return $p;
        }

        return trim($p . ' ' . mb_strtoupper(mb_substr($n, 0, 1, 'UTF-8'), 'UTF-8') . '.');
    }

    private function couleurAvatar(string $id): string
    {
        $idx = abs(crc32($id)) % count(self::COULEURS_AVATAR);

        return self::COULEURS_AVATAR[$idx];
    }

    private function couleurCategorieEcheance(string $categorie): string
    {
        return match ($categorie) {
            'controle_technique' => '#E5202E',
            'assurance' => '#F5A623',
            'entretien' => '#5E5CE6',
            'pneus' => '#30B0C7',
            'permis' => '#34C759',
            default => '#0A84FF',
        };
    }
}
