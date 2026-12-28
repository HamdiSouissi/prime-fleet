<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Services\AbonnementService;

/**
 * Tableau de bord super admin (écran 340) et mesure quotidienne du revenu mensuel HT.
 * Requêtes multi-entreprises confinées dans src/Admin/.
 */
final class TableauDeBordService
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /**
     * Calcule le revenu mensuel HT courant :
     * somme des entreprises payantes en règle (mensuel tel quel, annuel / 12).
     * Exclut essais, impayées, gelées, lecture seule et corbeille.
     */
    public static function calculerRevenuMensuelHtCentimes(\PDO $pdo, ?\DateTimeImmutable $maintenant = null): int
    {
        $tz = new \DateTimeZone('Europe/Paris');
        $now = $maintenant !== null ? $maintenant->setTimezone($tz) : new \DateTimeImmutable('now', $tz);
        $aboService = new AbonnementService($pdo);
        $forfaits = $aboService->forfaits();

        $sql = "SELECT e.*, COALESCE(v.nb_vehicules, 0) AS nb_vehicules
                FROM entreprises e
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_vehicules
                    FROM vehicules WHERE archive_le IS NULL GROUP BY entreprise_id
                ) v ON v.entreprise_id = e.id
                WHERE e.supprimee_le IS NULL AND e.statut = 'active'";
        $rows = $pdo->query($sql)?->fetchAll(\PDO::FETCH_ASSOC) ?: [];
        $virementsParEnt = EntreprisesAdminService::chargerVirementsActifsParEntreprise($pdo);

        $totalCentimes = 0;
        foreach ($rows as $row) {
            $id = (string) $row['id'];
            $etatAbo = $aboService->etatDepuisDonnees($row, (int) $row['nb_vehicules'], $virementsParEnt[$id] ?? [], $now);
            $etat = EtatEntrepriseHelper::calculer($row, $etatAbo, $now);
            if (!$etat['compteActive']) {
                continue;
            }
            $ht = $etatAbo['prixHtCentimes'] ?? null;
            if ($ht === null && !empty($etatAbo['forfait']) && isset($forfaits[$etatAbo['forfait']])) {
                $f = $forfaits[$etatAbo['forfait']];
                $ht = (int) ($etatAbo['periodicite'] === 'annuel' ? $f['prix_annuel_ht_centimes'] : $f['prix_mensuel_ht_centimes']);
            }
            if ($ht === null || $ht <= 0) {
                continue;
            }
            $totalCentimes += ($etatAbo['periodicite'] === 'annuel') ? (int) round($ht / 12) : (int) $ht;
        }

        return $totalCentimes;
    }

    /** Enregistre le revenu mensuel HT du mois en cours (appelé chaque jour par scripts/purge.php). */
    public static function enregistrerRevenuMoisCourant(\PDO $pdo): int
    {
        $tz = new \DateTimeZone('Europe/Paris');
        $mois = (new \DateTimeImmutable('today', $tz))->format('Y-m-01');
        $revenu = self::calculerRevenuMensuelHtCentimes($pdo);

        $st = $pdo->prepare(
            'INSERT INTO revenus_mensuels (mois, revenu_ht_centimes)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE revenu_ht_centimes = VALUES(revenu_ht_centimes)'
        );
        $st->execute([$mois, $revenu]);

        return $revenu;
    }

    /** @return array<string, mixed> */
    public function donnees(): array
    {
        $tz = new \DateTimeZone('Europe/Paris');
        $now = new \DateTimeImmutable('now', $tz);
        $today = $now->setTime(0, 0);
        $aboService = new AbonnementService($this->pdo);
        $forfaits = $aboService->forfaits();

        $sql = "SELECT e.*, COALESCE(v.nb_vehicules, 0) AS nb_vehicules
                FROM entreprises e
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_vehicules
                    FROM vehicules WHERE archive_le IS NULL GROUP BY entreprise_id
                ) v ON v.entreprise_id = e.id
                WHERE e.supprimee_le IS NULL";
        $rows = $this->pdo->query($sql)?->fetchAll(\PDO::FETCH_ASSOC) ?: [];
        $virementsParEnt = EntreprisesAdminService::chargerVirementsActifsParEntreprise($this->pdo);

        $nbTotal = count($rows);
        $nbActives = 0;
        $nbGelees = 0;
        $nbEssais = 0;
        $nbEssaisUrgents = 0;
        $nbImpayees = 0;
        $premiereImpayee = null;
        $revenuMensuel = 0;
        $aTraiter = [];

        foreach ($rows as $row) {
            $id = (string) $row['id'];
            $nom = (string) $row['nom'];
            $etatAbo = $aboService->etatDepuisDonnees($row, (int) $row['nb_vehicules'], $virementsParEnt[$id] ?? [], $now);
            $etat = EtatEntrepriseHelper::calculer($row, $etatAbo, $now);

            if ($etat['code'] === 'gelee') {
                $nbGelees++;
                continue;
            }

            if ($etat['compteActive']) {
                $nbActives++;
                $ht = $etatAbo['prixHtCentimes'] ?? null;
                if ($ht === null && !empty($etatAbo['forfait']) && isset($forfaits[$etatAbo['forfait']])) {
                    $f = $forfaits[$etatAbo['forfait']];
                    $ht = (int) ($etatAbo['periodicite'] === 'annuel' ? $f['prix_annuel_ht_centimes'] : $f['prix_mensuel_ht_centimes']);
                }
                if ($ht !== null && $ht > 0) {
                    $revenuMensuel += ($etatAbo['periodicite'] === 'annuel') ? (int) round($ht / 12) : (int) $ht;
                }
            }

            if ($etat['code'] === 'impayee') {
                $nbImpayees++;
                $ht = (int) ($etatAbo['prixHtCentimes'] ?? 0);
                if ($premiereImpayee === null) {
                    $premiereImpayee = ['nom' => $nom, 'prixHtCentimes' => $ht];
                }
                $graceFin = !empty($etatAbo['graceJusquau']) ? (string) $etatAbo['graceJusquau'] : $today->format('Y-m-d');
                $dtGrace = \DateTimeImmutable::createFromFormat('Y-m-d', substr($graceFin, 0, 10), $tz) ?: $today;
                $joursGrace = max(0, (int) $today->diff($dtGrace->setTime(0, 0))->format('%r%a'));
                $impayeDateFr = !empty($etatAbo['impayeDepuis'])
                    ? \PrimeFleet\Services\ModeleEmail::dateLongue(substr((string) $etatAbo['impayeDepuis'], 0, 10), false, false)
                    : null;
                $aTraiter[] = [
                    'entrepriseId' => $id,
                    'entrepriseNom' => $nom,
                    'type' => 'paiement_refuse',
                    'sujet' => $impayeDateFr !== null ? "Prélèvement refusé le {$impayeDateFr}" : 'Paiement refusé',
                    'dateTri' => substr($graceFin, 0, 10),
                    'echeance' => $joursGrace === 0 ? 'Pause aujourd’hui' : "Pause dans {$joursGrace} jour" . ($joursGrace > 1 ? 's' : ''),
                    'couleur' => 'red',
                    'actionLabel' => 'Ouvrir',
                    'actionType' => 'ouvrir',
                ];
            } elseif ($etat['code'] === 'essai') {
                $nbEssais++;
                $jours = (int) ($etatAbo['joursEssaiRestants'] ?? 0);
                if ($jours <= 3) {
                    $nbEssaisUrgents++;
                }
                if ($jours <= 14 && !empty($etatAbo['essaiJusquau'])) {
                    $finEssai = substr((string) $etatAbo['essaiJusquau'], 0, 10);
                    $aTraiter[] = [
                        'entrepriseId' => $id,
                        'entrepriseNom' => $nom,
                        'type' => 'essai',
                        'sujet' => 'Fin de l’essai',
                        'dateTri' => $finEssai,
                        'echeance' => $jours === 0 ? 'Aujourd’hui' : "Dans {$jours} jour" . ($jours > 1 ? 's' : ''),
                        'couleur' => $jours <= 3 ? 'orange' : 'gray',
                        'actionLabel' => $jours <= 3 ? 'Prolonger' : 'Ouvrir',
                        'actionType' => $jours <= 3 ? 'prolonger' : 'ouvrir',
                    ];
                }
            } elseif ($etat['code'] === 'a_renouveler' && !empty($etatAbo['periodePayeeFin'])) {
                $finStr = substr((string) $etatAbo['periodePayeeFin'], 0, 10);
                $dtFin = \DateTimeImmutable::createFromFormat('Y-m-d', $finStr, $tz) ?: $today;
                $jours = max(0, (int) $today->diff($dtFin->setTime(0, 0))->format('%r%a'));
                $ht = (int) ($etatAbo['prixHtCentimes'] ?? 0);
                $tva = (int) ($etatAbo['tauxTvaPourcent'] ?? 20);
                $ttc = (int) round($ht * (100 + $tva) / 100);
                $aTraiter[] = [
                    'entrepriseId' => $id,
                    'entrepriseNom' => $nom,
                    'type' => 'virement_attendu',
                    'sujet' => 'Virement attendu, ' . str_replace(',00', '', number_format($ttc / 100, 2, ',', ' ')) . ' € TTC',
                    'dateTri' => $finStr,
                    'echeance' => $jours === 0 ? 'Aujourd’hui' : "Dans {$jours} jour" . ($jours > 1 ? 's' : ''),
                    'couleur' => 'orange',
                    'actionLabel' => 'Enregistrer',
                    'actionType' => 'virement',
                ];
            }
        }

        usort($aTraiter, static fn (array $a, array $b): int => strcmp($a['dateTri'], $b['dateTri']));

        // Courbe : 6 derniers mois mesurés uniquement.
        $stRev = $this->pdo->query(
            'SELECT mois, revenu_ht_centimes FROM revenus_mensuels ORDER BY mois DESC LIMIT 6'
        );
        $seriesDesc = $stRev !== false ? $stRev->fetchAll(\PDO::FETCH_ASSOC) : [];
        $series = array_reverse(array_map(static fn (array $r): array => [
            'mois' => (string) $r['mois'],
            'revenuHtCentimes' => (int) $r['revenu_ht_centimes'],
        ], $seriesDesc));

        $moisPrec = $now->modify('first day of last month')->format('Y-m-01');
        $stPrec = $this->pdo->prepare('SELECT revenu_ht_centimes FROM revenus_mensuels WHERE mois = ? LIMIT 1');
        $stPrec->execute([$moisPrec]);
        $valPrec = $stPrec->fetchColumn();
        $deltaCentimes = $valPrec !== false ? ($revenuMensuel - (int) $valPrec) : null;

        // 4 dernières actions du journal.
        $dernieres = JournalAdminRepository::lire($this->pdo, [], 1, 4)['lignes'];

        return [
            'kpis' => [
                'entreprisesTotal' => $nbTotal,
                'entreprisesActives' => $nbActives,
                'entreprisesGelees' => $nbGelees,
                'revenuMensuelHtCentimes' => $revenuMensuel,
                'deltaRevenuHtCentimes' => $deltaCentimes,
                'moisPrecedent' => $moisPrec,
                'essaisEnCours' => $nbEssais,
                'essaisUrgents' => $nbEssaisUrgents,
                'paiementsRefuses' => $nbImpayees,
                'premiereImpayee' => $premiereImpayee,
            ],
            'aTraiter' => $aTraiter,
            'courbe' => $series,
            'dernieresActions' => $dernieres,
        ];
    }
}
