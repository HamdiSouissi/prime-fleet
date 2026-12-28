<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Config;
use PrimeFleet\Repositories\AbonnementsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Security\ValidationException;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AbonnementService;
use PrimeFleet\Services\MailerService;

/**
 * Gestion des forfaits par virement, du registre et des relances (écrans 343, 352 à 355, 357).
 * Requêtes multi-entreprises confinées dans src/Admin/.
 */
final class VirementsAdminService
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /**
     * Dates et contexte proposés pour enregistrer un virement (352, 354).
     *
     * @return array<string, mixed>
     */
    public function preparer(string $entrepriseId): array
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $aboService = new AbonnementService($this->pdo);
        $etat = $aboService->etat($entrepriseId);
        $tz = new \DateTimeZone('Europe/Paris');
        $today = new \DateTimeImmutable('today', $tz);

        // Début proposé : lendemain de la dernière période non retirée, sinon lendemain de la fin Stripe, sinon aujourd'hui.
        $stMax = $this->pdo->prepare(
            'SELECT MAX(fin) FROM virements WHERE entreprise_id = ? AND retire_le IS NULL'
        );
        $stMax->execute([$entrepriseId]);
        $derniereFin = $stMax->fetchColumn();

        if (is_string($derniereFin) && $derniereFin !== '') {
            $debut = (new \DateTimeImmutable($derniereFin, $tz))->modify('+1 day');
        } elseif (!empty($ent['stripe_subscription_id']) && !empty($ent['periode_payee_fin'])) {
            $debut = (new \DateTimeImmutable(substr((string) $ent['periode_payee_fin'], 0, 10), $tz))->modify('+1 day');
        } else {
            $debut = $today;
        }

        $finAn = self::ajouterPeriodeMoinsUnJour($debut, 'annuel');
        $forfaitsPublics = [];
        foreach ($aboService->forfaits() as $code => $f) {
            $forfaitsPublics[] = [
                'code' => $code,
                'maxVehicules' => (int) $f['max_vehicules'],
                'prixMensuelHtCentimes' => (int) $f['prix_mensuel_ht_centimes'],
                'prixAnnuelHtCentimes' => (int) $f['prix_annuel_ht_centimes'],
            ];
        }

        return [
            'entrepriseId' => $entrepriseId,
            'nom' => (string) $ent['nom'],
            'vehiculesActifs' => (int) ($etat['vehiculesActifs'] ?? 0),
            'tvaPourcent' => $aboService->tauxTvaPourcent(),
            'stripeActif' => !empty($ent['stripe_subscription_id']) && ($etat['paiement'] ?? '') === 'stripe',
            'stripeFinPayee' => !empty($ent['periode_payee_fin']) ? substr((string) $ent['periode_payee_fin'], 0, 10) : null,
            'debutPropose' => $debut->format('Y-m-d'),
            'finProposee' => $finAn->format('Y-m-d'),
            'recuLePropose' => $today->format('Y-m-d'),
            'forfaits' => $forfaitsPublics,
            'forfaitConseille' => (string) ($etat['forfaitConseille'] ?? 'flotte_5'),
        ];
    }

    /**
     * Liste des virements d'une entreprise (onglet 343).
     *
     * @return array<string, mixed>
     */
    public function pourEntreprise(string $entrepriseId): array
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $aboService = new AbonnementService($this->pdo);
        $etat = $aboService->etat($entrepriseId);

        $st = $this->pdo->prepare(
            'SELECT * FROM virements WHERE entreprise_id = ? ORDER BY debut DESC, cree_le DESC'
        );
        $st->execute([$entrepriseId]);
        $lignes = array_map(static fn (array $r): array => self::formater($r), $st->fetchAll(\PDO::FETCH_ASSOC) ?: []);

        $today = (new \DateTimeImmutable('today', new \DateTimeZone('Europe/Paris')))->format('Y-m-d');
        $enCours = null;
        foreach ($lignes as $l) {
            if ($l['retireLe'] === null && $l['debut'] <= $today && $today <= $l['fin']) {
                $enCours = $l;
                break;
            }
        }

        return [
            'abonnement' => $etat,
            'enCours' => $enCours,
            'virements' => $lignes,
            'stripeActif' => !empty($ent['stripe_subscription_id']) && ($etat['paiement'] ?? '') === 'stripe',
        ];
    }

    /**
     * Enregistre un nouveau virement ou modifie une ligne existante (352, 353, 354).
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $admin
     * @return array<string, mixed>
     */
    public function enregistrer(array $data, array $admin, string $ip, ?string $virementId = null): array
    {
        $entrepriseId = Validator::uuid($data['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
        $forfait = is_string($data['forfait'] ?? null) ? trim($data['forfait']) : '';
        $periodicite = ($data['periodicite'] ?? 'annuel') === 'mensuel' ? 'mensuel' : 'annuel';
        $reference = mb_substr(trim((string) ($data['reference'] ?? '')), 0, 80, 'UTF-8');
        $recuLe = self::validerDate((string) ($data['recuLe'] ?? ''), 'recuLe', 'La date de réception');
        $debut = self::validerDate((string) ($data['debut'] ?? ''), 'debut', 'La date de début');
        $fin = self::validerDate((string) ($data['fin'] ?? ''), 'fin', 'La date de fin');

        if ($fin < $debut) {
            throw new ValidationException('La date de fin doit être postérieure ou égale au début.', 'fin');
        }

        $aboService = new AbonnementService($this->pdo);
        $forfaits = $aboService->forfaits();
        $tva = $aboService->tauxTvaPourcent();

        if ($forfait === 'sur_mesure') {
            $maxVehicules = (int) ($data['maxVehicules'] ?? 0);
            if ($maxVehicules < 1 || $maxVehicules > 10000) {
                throw new ValidationException('Saisissez un nombre de véhicules valide.', 'maxVehicules');
            }
            $prixHt = (int) ($data['prixHtCentimes'] ?? -1);
            if ($prixHt < 0) {
                throw new ValidationException('Saisissez un prix HT valide (0 € accepté).', 'prixHtCentimes');
            }
        } elseif (isset($forfaits[$forfait])) {
            $f = $forfaits[$forfait];
            $maxVehicules = (int) $f['max_vehicules'];
            $prixHt = (int) ($periodicite === 'annuel' ? $f['prix_annuel_ht_centimes'] : $f['prix_mensuel_ht_centimes']);
        } else {
            throw new ValidationException('Forfait inconnu.', 'forfait');
        }

        $montantTtcPropose = (int) round($prixHt * (100 + $tva) / 100);
        $montantTtc = array_key_exists('montantTtcCentimes', $data) && $data['montantTtcCentimes'] !== null && $data['montantTtcCentimes'] !== ''
            ? (int) $data['montantTtcCentimes']
            : $montantTtcPropose;
        if ($montantTtc < 0) {
            throw new ValidationException('Le montant reçu doit être positif ou nul.', 'montantTtcCentimes');
        }

        $entPre = $this->chargerEntreprise($entrepriseId);
        $stripeSubId = !empty($entPre['stripe_subscription_id']) ? (string) $entPre['stripe_subscription_id'] : null;
        $cancelPoseSurStripe = false;

        // Si client Stripe actif lors d'une création : pas de début avant la fin déjà payée, et stop auto avant DB.
        if ($virementId === null && $stripeSubId !== null) {
            $stripe = $aboService->stripe();
            $stripeDejaAnnule = false;
            if ($stripe->estConfigure()) {
                try {
                    $sub = $stripe->getAbonnement($stripeSubId);
                    $stripeDejaAnnule = in_array((string) ($sub['status'] ?? ''), ['canceled', 'incomplete_expired'], true);
                } catch (\Throwable $e) {
                    if (EntreprisesAdminService::estAbonnementIntrouvableStripe($e)) {
                        $stripeDejaAnnule = true;
                    } else {
                        error_log('[admin] Échec lecture abonnement Stripe : ' . $e->getMessage());
                        throw new \DomainException('Impossible de vérifier l’abonnement Stripe. Le virement n’a pas été enregistré.', 502);
                    }
                }
            }

            if (!$stripeDejaAnnule) {
                $finStripe = !empty($entPre['periode_payee_fin']) ? substr((string) $entPre['periode_payee_fin'], 0, 10) : null;
                if ($finStripe !== null && $debut <= $finStripe) {
                    throw new ValidationException(
                        sprintf('La date de début ne peut pas précéder la fin déjà payée chez Stripe (%s).', $finStripe),
                        'debut'
                    );
                }
                if ($stripe->estConfigure()) {
                    try {
                        $stripe->modifierAbonnement($stripeSubId, ['cancel_at_period_end' => 'true']);
                        $cancelPoseSurStripe = true;
                    } catch (\Throwable $e) {
                        if (!EntreprisesAdminService::estAbonnementIntrouvableStripe($e)) {
                            error_log('[admin] Échec arrêt fin de période Stripe : ' . $e->getMessage());
                            throw new \DomainException('Impossible de programmer l’arrêt chez Stripe. Le virement n’a pas été enregistré.', 502);
                        }
                    }
                }
            }
        }

        $tz = new \DateTimeZone('Europe/Paris');
        $today = (new \DateTimeImmutable('today', $tz))->format('Y-m-d');

        try {
            $idFinal = Repository::enTransaction($this->pdo, function () use (
                $entrepriseId, $virementId, $forfait, $maxVehicules, $periodicite, $prixHt, $tva, $montantTtc, $reference, $recuLe, $debut, $fin, $today, $admin, $ip
            ): string {
                // Verrouille la ligne entreprise pour empêcher tout chevauchement concurrent.
                $stLock = $this->pdo->prepare('SELECT id, nom FROM entreprises WHERE id = ? AND supprimee_le IS NULL FOR UPDATE');
                $stLock->execute([$entrepriseId]);
                $ent = $stLock->fetch(\PDO::FETCH_ASSOC);
                if ($ent === false) {
                    throw new \DomainException('Entreprise introuvable.', 404);
                }

                // Contrôle capacité flotte.
                $stVeh = $this->pdo->prepare('SELECT COUNT(*) FROM vehicules WHERE entreprise_id = ? AND archive_le IS NULL');
                $stVeh->execute([$entrepriseId]);
                $actifs = (int) $stVeh->fetchColumn();
                if ($actifs > $maxVehicules) {
                    throw new ValidationException(
                        sprintf('Ce forfait couvre %d véhicules et l’entreprise en a %d. Choisissez un forfait plus grand.', $maxVehicules, $actifs),
                        'maxVehicules'
                    );
                }

                // Contrôle de non-chevauchement sur les virements non retirés.
                $sqlChev = 'SELECT debut, fin, reference FROM virements
                            WHERE entreprise_id = ? AND retire_le IS NULL AND debut <= ? AND fin >= ?';
                $paramsChev = [$entrepriseId, $fin, $debut];
                if ($virementId !== null) {
                    $sqlChev .= ' AND id <> ?';
                    $paramsChev[] = $virementId;
                }
                $sqlChev .= ' LIMIT 1';
                $stChev = $this->pdo->prepare($sqlChev);
                $stChev->execute($paramsChev);
                $conflit = $stChev->fetch(\PDO::FETCH_ASSOC);
                if ($conflit !== false) {
                    throw new ValidationException(
                        sprintf('Cette période chevauche un virement existant (%s au %s).', (string) $conflit['debut'], (string) $conflit['fin']),
                        'debut'
                    );
                }

                if ($virementId !== null) {
                    $upd = $this->pdo->prepare(
                        'UPDATE virements
                         SET forfait = ?, max_vehicules = ?, periodicite = ?, prix_ht_centimes = ?, tva_pourcent = ?,
                             montant_ttc_centimes = ?, reference = ?, recu_le = ?, debut = ?, fin = ?
                         WHERE id = ? AND entreprise_id = ?'
                    );
                    $upd->execute([$forfait, $maxVehicules, $periodicite, $prixHt, $tva, $montantTtc, $reference, $recuLe, $debut, $fin, $virementId, $entrepriseId]);
                    if ($upd->rowCount() === 0) {
                        $chk = $this->pdo->prepare('SELECT 1 FROM virements WHERE id = ? AND entreprise_id = ? LIMIT 1');
                        $chk->execute([$virementId, $entrepriseId]);
                        if ($chk->fetchColumn() === false) {
                            throw new \DomainException('Virement introuvable.', 404);
                        }
                    }
                    $idLigne = $virementId;
                } else {
                    $idLigne = Repository::uuid();
                    $this->pdo->prepare(
                        'INSERT INTO virements
                            (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                    )->execute([$idLigne, $entrepriseId, $forfait, $maxVehicules, $periodicite, $prixHt, $tva, $montantTtc, $reference, $recuLe, $debut, $fin]);
                }

                // Vide toujours impaye_depuis, lecture_seule_le, suppression_prevue_le.
                if ($debut <= $today && $today <= $fin) {
                    $this->pdo->prepare(
                        "UPDATE entreprises
                         SET abonnement_statut = 'actif', forfait = ?, periodicite = ?, periode_payee_fin = ?,
                             impaye_depuis = NULL, lecture_seule_le = NULL, suppression_prevue_le = NULL
                         WHERE id = ?"
                    )->execute([$forfait, $periodicite, $fin . ' 23:59:59', $entrepriseId]);
                } else {
                    $this->pdo->prepare(
                        'UPDATE entreprises SET impaye_depuis = NULL, lecture_seule_le = NULL, suppression_prevue_le = NULL WHERE id = ?'
                    )->execute([$entrepriseId]);
                }

                $detail = trim(sprintf(
                    '%s € TTC%s',
                    str_replace(',00', '', number_format($montantTtc / 100, 2, ',', ' ')),
                    $reference !== '' ? ', ' . $reference : ''
                ));
                JournalAdminRepository::ajouter(
                    $this->pdo,
                    (string) $admin['id'],
                    (string) $admin['nomComplet'],
                    $entrepriseId,
                    (string) $ent['nom'],
                    $virementId !== null ? 'virement_modifie' : 'virement_enregistre',
                    $detail,
                    $ip
                );

                return $idLigne;
            });
        } catch (\Throwable $e) {
            if ($cancelPoseSurStripe && $stripeSubId !== null) {
                try {
                    $aboService->stripe()->modifierAbonnement($stripeSubId, ['cancel_at_period_end' => 'false']);
                } catch (\Throwable $rollbackErr) {
                    error_log('[admin] Échec rollback cancel_at_period_end Stripe : ' . $rollbackErr->getMessage());
                }
            }
            throw $e;
        }

        return [
            'id' => $idFinal,
            'montantAttenduTtcCentimes' => $montantTtcPropose,
            'ecartMontant' => $montantTtc !== $montantTtcPropose,
        ];
    }

    /**
     * Retire le forfait en cours et les périodes à venir (écran 355).
     * Passage immédiat en lecture seule sans grâce, conservation 90 jours.
     *
     * @param array<string, mixed> $admin
     */
    public function retirerForfait(string $entrepriseId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $today = (new \DateTimeImmutable('today', new \DateTimeZone('Europe/Paris')))->format('Y-m-d');
        $conservation = (int) Config::get('abonnement.conservation_jours', 90);

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $ent, $today, $conservation, $admin, $ip): void {
            $this->pdo->prepare(
                'UPDATE virements SET retire_le = NOW() WHERE entreprise_id = ? AND retire_le IS NULL AND fin >= ?'
            )->execute([$entrepriseId, $today]);

            $this->pdo->prepare(
                "UPDATE entreprises
                 SET abonnement_statut = 'lecture_seule', impaye_depuis = NULL,
                     lecture_seule_le = NOW(), suppression_prevue_le = DATE_ADD(CURDATE(), INTERVAL ? DAY)
                 WHERE id = ?"
            )->execute([$conservation, $entrepriseId]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'forfait_retire',
                'Passage immédiat en lecture seule',
                $ip
            );
        });
    }

    /**
     * Registre global des virements et virements attendus (écran 357).
     *
     * @param array<string, mixed> $filtres
     * @return array<string, mixed>
     */
    public function registre(array $filtres = [], int $page = 1, int $parPage = 20): array
    {
        $page = max(1, $page);
        $parPage = max(1, min(1000, $parPage));
        $recherche = is_string($filtres['recherche'] ?? null) ? trim($filtres['recherche']) : '';
        $annee = is_string($filtres['annee'] ?? null) ? trim($filtres['annee']) : '';

        $tz = new \DateTimeZone('Europe/Paris');
        $today = (new \DateTimeImmutable('today', $tz))->format('Y-m-d');
        $dans30j = (new \DateTimeImmutable('today', $tz))->modify('+30 days')->format('Y-m-d');
        $ilYA7j = (new \DateTimeImmutable('today', $tz))->modify('-7 days')->format('Y-m-d');

        // Virements attendus : périodes non retirées finissant entre aujourd'hui - 7j et + 30j, sans suite.
        $sqlAttendus = "SELECT v.*, e.nom AS entreprise_nom
                        FROM virements v
                        INNER JOIN entreprises e ON e.id = v.entreprise_id AND e.supprimee_le IS NULL AND e.statut = 'active'
                        WHERE v.retire_le IS NULL
                          AND v.fin BETWEEN ? AND ?
                          AND NOT EXISTS (
                              SELECT 1 FROM virements v2
                              WHERE v2.entreprise_id = v.entreprise_id
                                AND v2.retire_le IS NULL
                                AND v2.debut > v.fin
                          )
                        ORDER BY v.fin ASC";
        $stAtt = $this->pdo->prepare($sqlAttendus);
        $stAtt->execute([$ilYA7j, $dans30j]);
        $attendus = array_map(static function (array $r): array {
            $item = self::formater($r);
            $item['entrepriseNom'] = (string) $r['entreprise_nom'];

            return $item;
        }, $stAtt->fetchAll(\PDO::FETCH_ASSOC) ?: []);

        // Virements reçus filtrés.
        $where = ['1=1'];
        $params = [];
        if ($recherche !== '') {
            $q = '%' . $recherche . '%';
            $where[] = '(e.nom LIKE ? OR v.reference LIKE ?)';
            $params[] = $q;
            $params[] = $q;
        }
        if ($annee !== '' && preg_match('/^\d{4}$/', $annee) === 1) {
            $where[] = 'YEAR(v.recu_le) = ?';
            $params[] = (int) $annee;
        }
        $sqlWhere = implode(' AND ', $where);

        $stCount = $this->pdo->prepare(
            "SELECT COUNT(*) FROM virements v INNER JOIN entreprises e ON e.id = v.entreprise_id WHERE {$sqlWhere}"
        );
        $stCount->execute($params);
        $total = (int) $stCount->fetchColumn();

        $offset = ($page - 1) * $parPage;
        $stList = $this->pdo->prepare(
            "SELECT v.*, e.nom AS entreprise_nom
             FROM virements v
             INNER JOIN entreprises e ON e.id = v.entreprise_id
             WHERE {$sqlWhere}
             ORDER BY v.recu_le DESC, v.cree_le DESC
             LIMIT {$parPage} OFFSET {$offset}"
        );
        $stList->execute($params);
        $recus = array_map(static function (array $r): array {
            $item = self::formater($r);
            $item['entrepriseNom'] = (string) $r['entreprise_nom'];

            return $item;
        }, $stList->fetchAll(\PDO::FETCH_ASSOC) ?: []);

        // Total reçu de l'année filtrée ou de l'année courante.
        $anneeTotal = ($annee !== '' && preg_match('/^\d{4}$/', $annee) === 1) ? (int) $annee : (int) substr($today, 0, 4);
        $stTot = $this->pdo->prepare(
            'SELECT COALESCE(SUM(montant_ttc_centimes), 0) FROM virements WHERE retire_le IS NULL AND YEAR(recu_le) = ?'
        );
        $stTot->execute([$anneeTotal]);
        $totalAnneeCentimes = (int) $stTot->fetchColumn();

        // Années disponibles.
        $stAnnees = $this->pdo->query('SELECT DISTINCT YEAR(recu_le) AS an FROM virements ORDER BY an DESC');
        $annees = array_map('intval', $stAnnees !== false ? $stAnnees->fetchAll(\PDO::FETCH_COLUMN) : []);

        return [
            'attendus' => $attendus,
            'recus' => $recus,
            'total' => $total,
            'page' => $page,
            'parPage' => $parPage,
            'anneeTotal' => $anneeTotal,
            'totalAnneeCentimes' => $totalAnneeCentimes,
            'annees' => $annees,
        ];
    }

    /**
     * Relance manuelle d'un virement attendu (une fois par jour au plus).
     *
     * @param array<string, mixed> $admin
     */
    public function relancer(string $entrepriseId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $today = (new \DateTimeImmutable('today', new \DateTimeZone('Europe/Paris')))->format('Y-m-d');
        $aboRepo = new AbonnementsRepository($this->pdo, $entrepriseId);
        if ($aboRepo->rappelDejaEnvoye('virement_relance', $today)) {
            throw new \DomainException('Une relance a déjà été envoyée aujourd’hui pour cette entreprise.', 409);
        }

        $aboService = new AbonnementService($this->pdo);
        $etat = $aboService->etat($entrepriseId);
        $finStr = !empty($etat['periodePayeeFin']) ? substr((string) $etat['periodePayeeFin'], 0, 10) : $today;
        $ht = (int) ($etat['prixHtCentimes'] ?? 0);
        $tva = (int) ($etat['tauxTvaPourcent'] ?? 20);
        $ttc = (int) round($ht * (100 + $tva) / 100);
        $montantTxt = str_replace(',00', '', number_format($ttc / 100, 2, ',', ' '));
        $contact = (string) Config::get('abonnement.contact_sur_devis', 'contact@primevisionsolutions.fr');

        $finDateFr = \PrimeFleet\Services\ModeleEmail::dateLongue($finStr, false, true);
        $ok = $aboService->envoyerEmailVirement(
            $entrepriseId,
            (string) $ent['nom'],
            (string) ($ent['email_facturation'] ?? ''),
            "Renouvellement de votre forfait Prime Fleet ({$finDateFr})",
            [
                'titre' => "Votre forfait Prime Fleet finit le {$finDateFr}",
                'message' => "Pour continuer sans coupure, faites votre virement de {$montantTxt} € TTC avant cette date. Une question ? Écrivez à {$contact}.",
            ],
            MailerService::depuisConfig()
        );
        if (!$ok) {
            throw new \DomainException('Impossible d’envoyer la relance par e-mail.', 502);
        }

        $aboRepo->enregistrerRappelEnvoye('virement_relance', $today);
        JournalAdminRepository::ajouter(
            $this->pdo,
            (string) $admin['id'],
            (string) $admin['nomComplet'],
            $entrepriseId,
            (string) $ent['nom'],
            'virement_relance',
            'Relance manuelle envoyée',
            $ip
        );
    }

    /** Export CSV UTF-8 BOM, point-virgule, avec neutralisation anti-formule Excel. */
    public static function celluleCsv(string $valeur): string
    {
        if ($valeur !== '' && strpbrk($valeur[0], "=+-@\t\r") !== false) {
            $valeur = "'" . $valeur;
        }

        return '"' . str_replace('"', '""', $valeur) . '"';
    }

    public static function ajouterPeriodeMoinsUnJour(\DateTimeImmutable $debut, string $periodicite): \DateTimeImmutable
    {
        $jour = (int) $debut->format('d');
        $mois = (int) $debut->format('m');
        $annee = (int) $debut->format('Y');

        if ($periodicite === 'annuel') {
            $cibleAnnee = $annee + 1;
            $cibleMois = $mois;
        } else {
            $cibleMois = $mois + 1;
            $cibleAnnee = $annee;
            if ($cibleMois > 12) {
                $cibleMois = 1;
                $cibleAnnee++;
            }
        }
        $dernierJourCible = (int) (new \DateTimeImmutable(sprintf('%04d-%02d-01', $cibleAnnee, $cibleMois)))->format('t');
        $jourCible = min($jour, $dernierJourCible);
        $suivant = new \DateTimeImmutable(sprintf('%04d-%02d-%02d', $cibleAnnee, $cibleMois, $jourCible), $debut->getTimezone());

        return $suivant->modify('-1 day');
    }

    /** @return array<string, mixed> */
    private static function formater(array $r): array
    {
        return [
            'id' => (string) $r['id'],
            'entrepriseId' => (string) $r['entreprise_id'],
            'forfait' => (string) $r['forfait'],
            'maxVehicules' => (int) $r['max_vehicules'],
            'periodicite' => (string) $r['periodicite'],
            'prixHtCentimes' => (int) $r['prix_ht_centimes'],
            'tvaPourcent' => (int) $r['tva_pourcent'],
            'montantTtcCentimes' => (int) $r['montant_ttc_centimes'],
            'reference' => (string) $r['reference'],
            'recuLe' => (string) $r['recu_le'],
            'debut' => (string) $r['debut'],
            'fin' => (string) $r['fin'],
            'retireLe' => $r['retire_le'] !== null ? (string) $r['retire_le'] : null,
        ];
    }

    /** @return array<string, mixed> */
    private function chargerEntreprise(string $entrepriseId): array
    {
        $st = $this->pdo->prepare('SELECT * FROM entreprises WHERE id = ? AND supprimee_le IS NULL LIMIT 1');
        $st->execute([$entrepriseId]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);
        if ($row === false) {
            throw new \DomainException('Entreprise introuvable.', 404);
        }

        return $row;
    }

    private static function validerDate(string $val, string $champ, string $libelle): string
    {
        $val = trim($val);
        $dt = \DateTimeImmutable::createFromFormat('!Y-m-d', $val);
        if ($dt === false || $dt->format('Y-m-d') !== $val) {
            throw new ValidationException("{$libelle} est invalide.", $champ);
        }

        return $val;
    }
}
