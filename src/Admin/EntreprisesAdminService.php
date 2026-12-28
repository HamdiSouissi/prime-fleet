<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Config;
use PrimeFleet\Repositories\DemandesMotDePasseRepository;
use PrimeFleet\Repositories\EntreprisesRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Security\ValidationException;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AbonnementService;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\ModeleEmail;

/**
 * Gestion multi-entreprises du super admin (liste, fiche, historique, ajout, modification,
 * prolongation d'essai, gel, suppression, corbeille, restauration, effacement définitif).
 * Requêtes sur toutes les entreprises confinées dans src/Admin/.
 */
final class EntreprisesAdminService
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /**
     * Liste paginée avec une seule requête groupée pour les métriques + une requête pour les virements.
     *
     * @param array<string, mixed> $filtres
     * @return array<string, mixed>
     */
    public function lister(array $filtres = [], int $page = 1, int $parPage = 20): array
    {
        $page = max(1, $page);
        $parPage = max(1, min(100, $parPage));
        $recherche = is_string($filtres['recherche'] ?? null) ? trim($filtres['recherche']) : '';
        $etatFiltre = is_string($filtres['etat'] ?? null) ? trim($filtres['etat']) : 'toutes';
        $paiementFiltre = is_string($filtres['paiement'] ?? null) ? trim($filtres['paiement']) : 'tous';

        $where = ['e.supprimee_le IS NULL'];
        $params = [];
        if ($recherche !== '') {
            $q = '%' . $recherche . '%';
            $where[] = '(e.nom LIKE ? OR e.siret LIKE ? OR EXISTS (SELECT 1 FROM utilisateurs us WHERE us.entreprise_id = e.id AND us.email LIKE ?))';
            $params[] = $q;
            $params[] = $q;
            $params[] = $q;
        }

        // Requête groupée multi-entreprises (réservée à src/Admin/).
        $sql = "SELECT e.*,
                    COALESCE(v.nb_vehicules, 0) AS nb_vehicules,
                    COALESCE(u.nb_comptes, 0) AS nb_comptes,
                    u.derniere_connexion,
                    gm.prenom AS gest_prenom,
                    gm.nom AS gest_nom,
                    gm.email AS gest_email
                FROM entreprises e
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_vehicules
                    FROM vehicules WHERE archive_le IS NULL
                    GROUP BY entreprise_id
                ) v ON v.entreprise_id = e.id
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_comptes, MAX(derniere_connexion) AS derniere_connexion
                    FROM utilisateurs
                    GROUP BY entreprise_id
                ) u ON u.entreprise_id = e.id
                LEFT JOIN (
                    SELECT u1.entreprise_id, u1.prenom, u1.nom, u1.email
                    FROM utilisateurs u1
                    INNER JOIN (
                        SELECT entreprise_id, MIN(cree_le) AS min_cree
                        FROM utilisateurs
                        WHERE role = 'gestionnaire' AND actif = 1
                        GROUP BY entreprise_id
                    ) u2 ON u2.entreprise_id = u1.entreprise_id AND u2.min_cree = u1.cree_le
                    WHERE u1.role = 'gestionnaire' AND u1.actif = 1
                ) gm ON gm.entreprise_id = e.id
                WHERE " . implode(' AND ', $where) . '
                ORDER BY e.nom ASC';

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll(\PDO::FETCH_ASSOC) ?: [];

        // Charge tous les virements non retirés en une seule requête (anti N+1).
        $virementsParEnt = self::chargerVirementsActifsParEntreprise($this->pdo);
        $aboService = new AbonnementService($this->pdo);
        $now = new \DateTimeImmutable('now', new \DateTimeZone('Europe/Paris'));

        // Déduplique les éventuelles égalités exactes sur min_cree.
        $vus = [];
        $items = [];
        $compteurs = ['toutes' => 0, 'actives' => 0, 'essai' => 0, 'impayees' => 0, 'gelees' => 0];

        foreach ($rows as $row) {
            $id = (string) $row['id'];
            if (isset($vus[$id])) {
                continue;
            }
            $vus[$id] = true;

            $etatAbo = method_exists($aboService, 'etatDepuisDonnees')
                ? $aboService->etatDepuisDonnees($row, (int) $row['nb_vehicules'], $virementsParEnt[$id] ?? [])
                : $this->etatAboSecours($row, (int) $row['nb_vehicules'], $virementsParEnt[$id] ?? [], $now);

            $etat = EtatEntrepriseHelper::calculer($row, $etatAbo, $now);

            $compteurs['toutes']++;
            if ($etat['code'] === 'gelee') {
                $compteurs['gelees']++;
            } elseif ($etat['code'] === 'impayee') {
                $compteurs['impayees']++;
            } elseif ($etat['code'] === 'essai') {
                $compteurs['essai']++;
            } elseif ($etat['compteActive']) {
                $compteurs['actives']++;
            }

            // Filtres d'onglet et de mode de paiement.
            if ($etatFiltre === 'actives' && !$etat['compteActive']) {
                continue;
            }
            if ($etatFiltre === 'essai' && $etat['code'] !== 'essai') {
                continue;
            }
            if ($etatFiltre === 'impayees' && $etat['code'] !== 'impayee') {
                continue;
            }
            if ($etatFiltre === 'gelees' && $etat['code'] !== 'gelee') {
                continue;
            }
            if ($paiementFiltre !== 'tous' && $paiementFiltre !== '' && (string) ($etatAbo['paiement'] ?? 'aucun') !== $paiementFiltre) {
                continue;
            }

            $finPeriode = null;
            if ($etat['code'] === 'essai') {
                $finPeriode = $etatAbo['essaiJusquau'] ?? null;
            } elseif ($etat['code'] === 'impayee') {
                $finPeriode = $etatAbo['graceJusquau'] ?? null;
            } else {
                $finPeriode = $etatAbo['periodePayeeFin'] ?? null;
            }

            $items[] = [
                'id' => $id,
                'nom' => (string) $row['nom'],
                'gestionnaire' => trim((string) ($row['gest_prenom'] ?? '') . ' ' . (string) ($row['gest_nom'] ?? '')),
                'gestionnaireEmail' => (string) ($row['gest_email'] ?? ''),
                'siret' => $row['siret'] !== null ? (string) $row['siret'] : null,
                'forfait' => $etatAbo['forfait'] ?? null,
                'statutAbo' => (string) ($etatAbo['statut'] ?? 'essai'),
                'paiement' => (string) ($etatAbo['paiement'] ?? 'aucun'),
                'periodicite' => (string) ($etatAbo['periodicite'] ?? 'mensuel'),
                'vehiculesActifs' => (int) $row['nb_vehicules'],
                'maxVehicules' => (int) ($etatAbo['maxVehicules'] ?? 0),
                'comptes' => (int) $row['nb_comptes'],
                'finPeriode' => $finPeriode,
                'etat' => $etat,
            ];
        }

        // Filtre : tri prioritaire par état (impayées / à renouveler en haut, puis actives, essais, gelées).
        $total = count($items);
        $offset = ($page - 1) * $parPage;
        $pageItems = array_slice($items, $offset, $parPage);

        return [
            'items' => $pageItems,
            'total' => $total,
            'page' => $page,
            'parPage' => $parPage,
            'compteurs' => $compteurs,
        ];
    }

    /**
     * Fiche détaillée d'une entreprise (écrans 342, 346, 347).
     *
     * @return array<string, mixed>
     */
    public function fiche(string $entrepriseId): array
    {
        $row = $this->chargerEntreprise($entrepriseId, false);
        $nbVehicules = (int) $this->compter('SELECT COUNT(*) FROM vehicules WHERE entreprise_id = ? AND archive_le IS NULL', [$entrepriseId]);
        $nbComptes = (int) $this->compter('SELECT COUNT(*) FROM utilisateurs WHERE entreprise_id = ?', [$entrepriseId]);

        $stGest = $this->pdo->prepare(
            "SELECT id, prenom, nom, email, telephone
             FROM utilisateurs
             WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1
             ORDER BY cree_le ASC LIMIT 1"
        );
        $stGest->execute([$entrepriseId]);
        $gest = $stGest->fetch(\PDO::FETCH_ASSOC) ?: null;

        $stDerniere = $this->pdo->prepare('SELECT MAX(derniere_connexion) FROM utilisateurs WHERE entreprise_id = ?');
        $stDerniere->execute([$entrepriseId]);
        $derniereConn = $stDerniere->fetchColumn();

        $aboService = new AbonnementService($this->pdo);
        $etatAbo = $aboService->etat($entrepriseId);
        $etat = EtatEntrepriseHelper::calculer($row, $etatAbo);

        $stDejaPaye = $this->pdo->prepare(
            'SELECT 1 FROM virements WHERE entreprise_id = ? LIMIT 1'
        );
        $stDejaPaye->execute([$entrepriseId]);
        $dejaPaye = $stDejaPaye->fetchColumn() !== false || !empty($row['stripe_subscription_id']);

        $forfaits = $aboService->forfaits();
        $codeForfait = $etatAbo['forfait'] ?? null;
        $prixHt = null;
        if (isset($etatAbo['prixHtCentimes']) && is_int($etatAbo['prixHtCentimes'])) {
            $prixHt = $etatAbo['prixHtCentimes'];
        } elseif (is_string($codeForfait) && isset($forfaits[$codeForfait])) {
            $prixHt = (int) ($etatAbo['periodicite'] === 'annuel'
                ? $forfaits[$codeForfait]['prix_annuel_ht_centimes']
                : $forfaits[$codeForfait]['prix_mensuel_ht_centimes']);
        }

        return [
            'id' => (string) $row['id'],
            'nom' => (string) $row['nom'],
            'raisonSociale' => $row['raison_sociale'] !== null ? (string) $row['raison_sociale'] : '',
            'siret' => $row['siret'] !== null ? (string) $row['siret'] : '',
            'numeroTva' => $row['numero_tva'] !== null ? (string) $row['numero_tva'] : '',
            'adresseFacturation' => $row['adresse_facturation'] !== null ? (string) $row['adresse_facturation'] : '',
            'emailFacturation' => $row['email_facturation'] !== null ? (string) $row['email_facturation'] : '',
            'statut' => (string) $row['statut'],
            'geleeLe' => $row['gelee_le'] !== null ? (string) $row['gelee_le'] : null,
            'gelMotif' => $row['gel_motif'] !== null ? (string) $row['gel_motif'] : null,
            'supprimeeLe' => $row['supprimee_le'] !== null ? (string) $row['supprimee_le'] : null,
            'stripeCustomerId' => $row['stripe_customer_id'] !== null ? (string) $row['stripe_customer_id'] : null,
            'stripeSubscriptionId' => $row['stripe_subscription_id'] !== null ? (string) $row['stripe_subscription_id'] : null,
            'creeLe' => (string) $row['cree_le'],
            'nbVehicules' => $nbVehicules,
            'nbComptes' => $nbComptes,
            'derniereConnexion' => is_string($derniereConn) ? $derniereConn : null,
            'dejaPaye' => $dejaPaye,
            'gestionnaire' => $gest !== null ? [
                'id' => (string) $gest['id'],
                'nomComplet' => trim((string) $gest['prenom'] . ' ' . (string) $gest['nom']),
                'email' => (string) $gest['email'],
                'telephone' => $gest['telephone'] !== null ? (string) $gest['telephone'] : null,
            ] : null,
            'abonnement' => array_merge($etatAbo, ['prixHtCentimes' => $prixHt]),
            'etat' => $etat,
        ];
    }

    /**
     * Onglet Historique (345) : réunit journal_admin, journal_audit et rappels_abonnement_envoyes.
     *
     * @return array<string, mixed>
     */
    public function historique(string $entrepriseId, int $page = 1, int $parPage = 20): array
    {
        $this->chargerEntreprise($entrepriseId, true);
        $page = max(1, $page);
        $parPage = max(1, min(100, $parPage));
        $events = [];

        $stAdmin = $this->pdo->prepare(
            'SELECT action, detail, cree_le FROM journal_admin WHERE entreprise_id = ? ORDER BY cree_le DESC LIMIT 200'
        );
        $stAdmin->execute([$entrepriseId]);
        foreach ($stAdmin->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $r) {
            $events[] = [
                'action' => self::libelleAction((string) $r['action']),
                'detail' => (string) $r['detail'],
                'par' => 'Super admin',
                'date' => (string) $r['cree_le'],
            ];
        }

        $stAudit = $this->pdo->prepare(
            "SELECT j.action, j.cible_type, j.cible_id, j.cree_le,
                    ua.prenom AS acteur_prenom, ua.nom AS acteur_nom,
                    uc.prenom AS cible_prenom, uc.nom AS cible_nom
             FROM journal_audit j
             LEFT JOIN utilisateurs ua ON ua.id = j.utilisateur_id AND ua.entreprise_id = j.entreprise_id
             LEFT JOIN utilisateurs uc ON uc.id = j.cible_id AND uc.entreprise_id = j.entreprise_id AND j.cible_type = 'utilisateur'
             WHERE j.entreprise_id = ?
               AND j.action IN ('compte_creation','compte_desactivation','compte_reactivation','compte_suppression','inscription')
             ORDER BY j.cree_le DESC LIMIT 200"
        );
        $stAudit->execute([$entrepriseId]);
        foreach ($stAudit->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $r) {
            $nomActeur = trim((string) ($r['acteur_prenom'] ?? '') . ' ' . (string) ($r['acteur_nom'] ?? ''));
            $nomCible = trim((string) ($r['cible_prenom'] ?? '') . ' ' . (string) ($r['cible_nom'] ?? ''));
            $events[] = [
                'action' => self::libelleAction((string) $r['action']),
                'detail' => $nomCible,
                'par' => $nomActeur !== '' ? $nomActeur : 'Client',
                'date' => (string) $r['cree_le'],
            ];
        }

        $stRappels = $this->pdo->prepare(
            'SELECT type, envoye_le FROM rappels_abonnement_envoyes WHERE entreprise_id = ? ORDER BY envoye_le DESC LIMIT 200'
        );
        $stRappels->execute([$entrepriseId]);
        foreach ($stRappels->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $r) {
            $events[] = [
                'action' => self::libelleRappel((string) $r['type']),
                'detail' => self::detailRappel((string) $r['type']),
                'par' => 'Automatique',
                'date' => (string) $r['envoye_le'],
            ];
        }

        usort($events, static fn (array $a, array $b): int => strcmp($b['date'], $a['date']));
        $total = count($events);
        $offset = ($page - 1) * $parPage;

        return [
            'items' => array_slice($events, $offset, $parPage),
            'total' => $total,
            'page' => $page,
            'parPage' => $parPage,
        ];
    }

    /**
     * Crée une entreprise + essai + premier gestionnaire + lien 72 h (348).
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $admin
     * @return array<string, mixed>
     */
    public function creer(array $data, array $admin, string $ip): array
    {
        $nom = Validator::text($data['nom'] ?? null, 'Le nom de l’entreprise', 160, 1, 'nom');
        $siret = Validator::siret($data['siret'] ?? null, 'siret');

        $prenom = Validator::text($data['prenom'] ?? null, 'Le prénom', 80, 1, 'prenom');
        $nomGest = Validator::text($data['nomGestionnaire'] ?? null, 'Le nom', 80, 1, 'nomGestionnaire');
        $email = mb_strtolower(Validator::email($data['email'] ?? null), 'UTF-8');
        $telephone = Validator::optionalText($data['telephone'] ?? null, 'Le téléphone', 40, 'telephone');
        $mode = ($data['mode'] ?? 'essai') === 'virement' ? 'virement' : 'essai';

        // Vérification unicité e-mail.
        $check = $this->pdo->prepare('SELECT 1 FROM utilisateurs WHERE email = ? LIMIT 1');
        $check->execute([$email]);
        if ($check->fetchColumn() !== false) {
            throw new ValidationException('Cette adresse e-mail est déjà utilisée.', 'email');
        }

        $essaiJours = max(1, (int) Config::get('abonnement.essai_jours', 14));
        $essaiFin = (new \DateTimeImmutable('now', new \DateTimeZone('Europe/Paris')))
            ->modify('+' . $essaiJours . ' days')
            ->format('Y-m-d 23:59:59');

        $jetonBrut = bin2hex(random_bytes(32));
        $jetonHash = hash('sha256', $jetonBrut);

        $entrepriseId = '';
        $userId = '';

        Repository::enTransaction($this->pdo, function () use (
            &$entrepriseId, &$userId, $nom, $siret, $prenom, $nomGest, $email, $telephone, $essaiJours, $essaiFin, $jetonHash, $admin, $ip, $mode
        ): void {
            $ent = EntreprisesRepository::creer($this->pdo, $nom);
            $entrepriseId = (string) $ent['id'];

            $this->pdo->prepare(
                "UPDATE entreprises SET siret = ?, raison_sociale = ?, email_facturation = ?, abonnement_statut = 'essai', essai_jusquau = ? WHERE id = ?"
            )->execute([$siret, $nom, $email, $essaiFin, $entrepriseId]);

            $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
            $randomPass = bin2hex(random_bytes(24));
            $user = $userRepo->create('gestionnaire', $prenom, $nomGest, $email, password_hash($randomPass, PASSWORD_DEFAULT), false, $telephone);
            $userId = (string) $user['id'];

            // Lien d'invitation valable 72 heures (4320 minutes).
            $this->pdo->prepare(
                'INSERT INTO demandes_mot_de_passe (id, entreprise_id, utilisateur_id, jeton_hash, expire_le)
                 VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 4320 MINUTE))'
            )->execute([Repository::uuid(), $entrepriseId, $userId, $jetonHash]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                $nom,
                'entreprise_creee',
                $mode === 'virement' ? 'Créée avec forfait par virement' : "Essai de {$essaiJours} jours",
                $ip
            );
        });

        // Envoi de l'e-mail d'invitation après commit.
        $mailOk = self::envoyerInvitation($email, $prenom, $nom, $jetonBrut, true);

        return [
            'id' => $entrepriseId,
            'utilisateurId' => $userId,
            'nom' => $nom,
            'mode' => $mode,
            'emailEnvoye' => $mailOk,
        ];
    }

    /**
     * Modifier une entreprise (349) + synchro Stripe non bloquante.
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $admin
     */
    public function modifier(string $entrepriseId, array $data, array $admin, string $ip): void
    {
        $row = $this->chargerEntreprise($entrepriseId, false);

        $nom = Validator::text($data['nom'] ?? null, 'Le nom affiché', 160, 1, 'nom');
        $raison = Validator::optionalText($data['raisonSociale'] ?? null, 'La raison sociale', 160, 'raisonSociale');
        $siret = Validator::siret($data['siret'] ?? null, 'siret');
        $tva = Validator::numeroTva($data['numeroTva'] ?? null, 'numeroTva');
        $adresse = Validator::optionalText($data['adresseFacturation'] ?? null, 'L’adresse de facturation', 500, 'adresseFacturation');
        $emailFact = Validator::optionalText($data['emailFacturation'] ?? null, 'L’e-mail de facturation', 190, 'emailFacturation');
        if ($emailFact !== null && $emailFact !== '' && filter_var($emailFact, FILTER_VALIDATE_EMAIL) === false) {
            throw new ValidationException('Adresse e-mail de facturation invalide.', 'emailFacturation');
        }

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $nom, $raison, $siret, $tva, $adresse, $emailFact, $admin, $ip): void {
            $this->pdo->prepare(
                'UPDATE entreprises
                 SET nom = ?, raison_sociale = ?, siret = ?, numero_tva = ?, adresse_facturation = ?, email_facturation = ?
                 WHERE id = ?'
            )->execute([$nom, $raison, $siret, $tva, $adresse, $emailFact, $entrepriseId]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                $nom,
                'entreprise_modifiee',
                'Informations mises à jour',
                $ip
            );
        });

        // Mise à jour Stripe non bloquante si un client Stripe existe.
        if (!empty($row['stripe_customer_id'])) {
            try {
                $stripe = (new AbonnementService($this->pdo))->stripe();
                if ($stripe->estConfigure()) {
                    $params = ['name' => $raison !== null && $raison !== '' ? $raison : $nom];
                    if ($emailFact !== null && $emailFact !== '') {
                        $params['email'] = $emailFact;
                    }
                    if ($adresse !== null && $adresse !== '') {
                        $params['address'] = ['line1' => $adresse];
                    }
                    $stripe->mettreAJourClient((string) $row['stripe_customer_id'], $params);
                }
            } catch (\Throwable $e) {
                error_log('[admin] Synchro Stripe non bloquante : ' . $e->getMessage());
            }
        }
    }

    /**
     * Prolonger l'essai (356) : +7, +14 ou +30 jours. Refusé si déjà eu un forfait payé.
     *
     * @param array<string, mixed> $admin
     * @return array{essaiJusquau: string, emailEnvoye: bool}
     */
    public function prolongerEssai(string $entrepriseId, int $jours, bool $prevenir, array $admin, string $ip): array
    {
        if (!in_array($jours, [7, 14, 30], true)) {
            throw new ValidationException('Choisissez 7, 14 ou 30 jours.', 'jours');
        }

        $row = $this->chargerEntreprise($entrepriseId, false);
        if (!empty($row['stripe_subscription_id'])) {
            throw new \DomainException('Impossible de prolonger l’essai : cette entreprise a déjà eu un abonnement payant.', 409);
        }
        $aEuVirement = $this->compter('SELECT COUNT(*) FROM virements WHERE entreprise_id = ?', [$entrepriseId]);
        if ($aEuVirement > 0) {
            throw new \DomainException('Impossible de prolonger l’essai : cette entreprise a déjà eu un forfait par virement.', 409);
        }

        $tz = new \DateTimeZone('Europe/Paris');
        $today = new \DateTimeImmutable('today', $tz);
        $base = $today;
        if (!empty($row['essai_jusquau'])) {
            $essaiActuel = new \DateTimeImmutable((string) $row['essai_jusquau'], $tz);
            if ($essaiActuel > $today) {
                $base = $essaiActuel;
            }
        }
        $nouvelleFin = $base->modify('+' . $jours . ' days')->format('Y-m-d 23:59:59');

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $row, $nouvelleFin, $jours, $admin, $ip): void {
            $this->pdo->prepare(
                "UPDATE entreprises
                 SET abonnement_statut = 'essai', essai_jusquau = ?, lecture_seule_le = NULL, suppression_prevue_le = NULL
                 WHERE id = ?"
            )->execute([$nouvelleFin, $entrepriseId]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['nom'],
                'essai_prolonge',
                "+{$jours} jours (jusqu'au " . substr($nouvelleFin, 0, 10) . ')',
                $ip
            );
        });

        $emailEnvoye = false;
        if ($prevenir) {
            try {
                $emailEnvoye = (new AbonnementService($this->pdo))->envoyerEmailGestionnaires(
                    $entrepriseId,
                    (string) $row['nom'],
                    'Votre essai Prime Fleet a été prolongé',
                    [
                        'titre' => 'Votre essai a été prolongé',
                        'message' => sprintf(
                            'Votre période d’essai gratuite est prolongée de %d jours, jusqu’au %s.',
                            $jours,
                            ModeleEmail::dateLongue($nouvelleFin, false, false)
                        ),
                    ],
                    MailerService::depuisConfig()
                );
            } catch (\Throwable) {
                $emailEnvoye = false;
            }
        }

        return ['essaiJusquau' => $nouvelleFin, 'emailEnvoye' => $emailEnvoye];
    }

    /** @param array<string, mixed> $admin */
    public function geler(string $entrepriseId, string $motif, array $admin, string $ip): void
    {
        $row = $this->chargerEntreprise($entrepriseId, false);
        $motifClean = mb_substr(trim($motif), 0, 255, 'UTF-8');

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $row, $motifClean, $admin, $ip): void {
            $this->pdo->prepare(
                "UPDATE entreprises SET statut = 'suspendue', gelee_le = NOW(), gel_motif = ? WHERE id = ?"
            )->execute([$motifClean !== '' ? $motifClean : null, $entrepriseId]);

            $this->pdo->prepare('DELETE FROM sessions WHERE entreprise_id = ?')->execute([$entrepriseId]);
            ConsultationService::fermerOuvertes($this->pdo, 'entreprise_id', $entrepriseId, $ip, 'Entreprise gelée');

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['nom'],
                'entreprise_gelee',
                $motifClean !== '' ? $motifClean : 'Sans motif',
                $ip
            );
        });
    }

    /** @param array<string, mixed> $admin */
    public function reactiver(string $entrepriseId, array $admin, string $ip): void
    {
        $row = $this->chargerEntreprise($entrepriseId, false);

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $row, $admin, $ip): void {
            $this->pdo->prepare(
                "UPDATE entreprises SET statut = 'active', gelee_le = NULL, gel_motif = NULL WHERE id = ?"
            )->execute([$entrepriseId]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['nom'],
                'entreprise_reactivee',
                'Accès rétabli',
                $ip
            );
        });
    }

    /**
     * Suppression logique (corbeille 30 jours, écran 351).
     * Stripe d'abord ; si Stripe échoue, rien n'est supprimé en base.
     *
     * @param array<string, mixed> $admin
     */
    public function supprimer(string $entrepriseId, string $nomConfirme, array $admin, string $ip): void
    {
        $row = $this->chargerEntreprise($entrepriseId, false);
        if (trim($nomConfirme) !== (string) $row['nom']) {
            throw new ValidationException('Le nom saisi ne correspond pas exactement à l’entreprise.', 'nom');
        }

        // Si abonnement Stripe actif, fermer Checkout et annuler chez Stripe AVANT la mise en corbeille.
        if (!empty($row['stripe_customer_id']) || !empty($row['stripe_subscription_id'])) {
            $stripe = (new AbonnementService($this->pdo))->stripe();
            if ($stripe->estConfigure()) {
                try {
                    if (!empty($row['stripe_customer_id'])) {
                        $stripe->fermerSessionsCheckoutOuvertes((string) $row['stripe_customer_id']);
                    }
                    if (!empty($row['stripe_subscription_id'])) {
                        $subId = (string) $row['stripe_subscription_id'];
                        $dejaAnnule = false;
                        try {
                            $sub = $stripe->getAbonnement($subId);
                            $dejaAnnule = in_array((string) ($sub['status'] ?? ''), ['canceled', 'incomplete_expired'], true);
                        } catch (\Throwable $e) {
                            if (self::estAbonnementIntrouvableStripe($e)) {
                                $dejaAnnule = true;
                            } else {
                                throw $e;
                            }
                        }
                        if (!$dejaAnnule) {
                            try {
                                $stripe->annulerAbonnement($subId);
                            } catch (\Throwable $e) {
                                if (!self::estAbonnementIntrouvableStripe($e)) {
                                    throw $e;
                                }
                            }
                        }
                    }
                } catch (\Throwable $e) {
                    error_log('[admin] Échec annulation Stripe avant suppression : ' . $e->getMessage());
                    throw new \DomainException('Impossible d’arrêter l’abonnement Stripe pour le moment. Rien n’a été supprimé.', 502);
                }
            }
        }

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $row, $admin, $ip): void {
            $this->pdo->prepare(
                "UPDATE entreprises SET supprimee_le = NOW(), statut = 'suspendue' WHERE id = ?"
            )->execute([$entrepriseId]);

            $this->pdo->prepare('DELETE FROM sessions WHERE entreprise_id = ?')->execute([$entrepriseId]);
            ConsultationService::fermerOuvertes($this->pdo, 'entreprise_id', $entrepriseId, $ip, 'Entreprise supprimée');

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['nom'],
                'entreprise_supprimee',
                'Envoyée à la corbeille (30 jours)',
                $ip
            );
        });
    }

    /** @return list<array<string, mixed>> */
    public function corbeille(): array
    {
        $sql = "SELECT e.id, e.nom, e.supprimee_le, e.gelee_le,
                    COALESCE(v.nb_vehicules, 0) AS nb_vehicules,
                    COALESCE(u.nb_comptes, 0) AS nb_comptes
                FROM entreprises e
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_vehicules FROM vehicules WHERE archive_le IS NULL GROUP BY entreprise_id
                ) v ON v.entreprise_id = e.id
                LEFT JOIN (
                    SELECT entreprise_id, COUNT(*) AS nb_comptes FROM utilisateurs GROUP BY entreprise_id
                ) u ON u.entreprise_id = e.id
                WHERE e.supprimee_le IS NOT NULL
                ORDER BY e.supprimee_le ASC";
        $rows = $this->pdo->query($sql)?->fetchAll(\PDO::FETCH_ASSOC) ?: [];

        return array_map(static function (array $r): array {
            $effaceeLe = (new \DateTimeImmutable((string) $r['supprimee_le']))->modify('+30 days')->format('Y-m-d');

            return [
                'id' => (string) $r['id'],
                'nom' => (string) $r['nom'],
                'nbVehicules' => (int) $r['nb_vehicules'],
                'nbComptes' => (int) $r['nb_comptes'],
                'supprimeeLe' => (string) $r['supprimee_le'],
                'effaceeLe' => $effaceeLe,
                'etaitGelee' => $r['gelee_le'] !== null,
            ];
        }, $rows);
    }

    /** @param array<string, mixed> $admin */
    public function restaurer(string $entrepriseId, array $admin, string $ip): void
    {
        $row = $this->chargerEntreprise($entrepriseId, true);
        if ($row['supprimee_le'] === null) {
            throw new \DomainException('Cette entreprise n’est pas dans la corbeille.', 400);
        }

        $resteGelee = $row['gelee_le'] !== null;
        $statut = $resteGelee ? 'suspendue' : 'active';
        $conservationJours = (int) Config::get('abonnement.conservation_jours', 90);

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $row, $statut, $conservationJours, $admin, $ip): void {
            $hasStripe = !empty($row['stripe_subscription_id']);
            if ($hasStripe) {
                $this->pdo->prepare(
                    "UPDATE entreprises
                     SET supprimee_le = NULL, statut = ?, abonnement_statut = 'lecture_seule',
                         stripe_subscription_id = NULL, resiliation_pour = NULL,
                         lecture_seule_le = COALESCE(lecture_seule_le, NOW()),
                         suppression_prevue_le = DATE_ADD(CURDATE(), INTERVAL ? DAY)
                     WHERE id = ?"
                )->execute([$statut, $conservationJours, $entrepriseId]);
            } else {
                $this->pdo->prepare(
                    'UPDATE entreprises SET supprimee_le = NULL, statut = ? WHERE id = ?'
                )->execute([$statut, $entrepriseId]);
            }

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['nom'],
                'entreprise_restauree',
                $statut === 'suspendue' ? 'Restaurée (reste gelée)' : 'Restaurée depuis la corbeille',
                $ip
            );
        });
    }

    /** @param array<string, mixed> $admin */
    public function effacerDefinitivement(string $entrepriseId, string $nomConfirme, array $admin, string $ip): int
    {
        $row = $this->chargerEntreprise($entrepriseId, true);
        if ($row['supprimee_le'] === null) {
            throw new \DomainException('Seule une entreprise dans la corbeille peut être effacée définitivement.', 400);
        }
        if (trim($nomConfirme) !== (string) $row['nom']) {
            throw new ValidationException('Le nom saisi ne correspond pas exactement à l’entreprise.', 'nom');
        }

        $nom = (string) $row['nom'];
        $nbFichiers = SuppressionEntrepriseService::effacer($this->pdo, $entrepriseId);

        // journal_admin n'a pas de clé étrangère : cette ligne survit à la suppression définitive.
        JournalAdminRepository::ajouter(
            $this->pdo,
            (string) $admin['id'],
            (string) $admin['nomComplet'],
            $entrepriseId,
            $nom,
            'entreprise_effacee',
            sprintf('Suppression définitive (%d fichier%s)', $nbFichiers, $nbFichiers > 1 ? 's' : ''),
            $ip
        );

        return $nbFichiers;
    }

    /**
     * Charge tous les virements non retirés indexés par entreprise_id (anti N+1).
     *
     * @return array<string, list<array<string, mixed>>>
     */
    public static function chargerVirementsActifsParEntreprise(\PDO $pdo): array
    {
        $stmt = $pdo->query(
            'SELECT * FROM virements WHERE retire_le IS NULL ORDER BY entreprise_id, debut ASC'
        );
        $grouped = [];
        foreach (($stmt !== false ? $stmt->fetchAll(\PDO::FETCH_ASSOC) : []) as $v) {
            $grouped[(string) $v['entreprise_id']][] = $v;
        }

        return $grouped;
    }

    /**
     * Envoie un e-mail d'invitation (72 h) ou de réinitialisation (1 h) avec lien #reset=<jeton>.
     */
    public static function envoyerInvitation(string $email, string $prenom, string $entrepriseNom, string $jetonBrut, bool $estInvitation): bool
    {
        $baseUrl = rtrim((string) Config::get('app.public_url', ''), '/');
        if ($baseUrl === '') {
            $origins = (array) Config::get('app.allowed_origins', []);
            $baseUrl = isset($origins[0]) ? rtrim((string) $origins[0], '/') : 'http://localhost';
        }
        $lien = $baseUrl . '/#nouveau-mot-de-passe=' . $jetonBrut;

        $sujet = $estInvitation
            ? 'Votre espace Prime Fleet est prêt'
            : 'Nouveau mot de passe Prime Fleet';
        $message = $estInvitation
            ? 'Votre espace Prime Fleet est prêt. Choisissez votre mot de passe pour l’ouvrir.'
            : "Bonjour {$prenom}, voici un lien pour choisir un nouveau mot de passe Prime Fleet. Il est valable 1 heure et ne sert qu’une fois.";

        try {
            [$texte, $html] = ModeleEmail::composer([
                'titre' => $sujet,
                'message' => $message,
                'bouton' => ['texte' => 'Choisir mon mot de passe', 'lien' => $lien],
                'note' => $estInvitation
                    ? 'Ce lien est valable 72 heures et ne sert qu’une fois.'
                    : 'Ce lien est valable 1 heure et ne sert qu’une fois.',
                'pied' => $entrepriseNom,
            ]);

            return MailerService::depuisConfig()->envoyer($email, $sujet, $texte, $html);
        } catch (\Throwable $e) {
            error_log('[admin] Échec envoi e-mail lien mdp : ' . $e->getMessage());

            return false;
        }
    }

    /** @return array<string, mixed> */
    private function chargerEntreprise(string $entrepriseId, bool $inclureCorbeille): array
    {
        $sql = 'SELECT * FROM entreprises WHERE id = ?' . ($inclureCorbeille ? '' : ' AND supprimee_le IS NULL') . ' LIMIT 1';
        $st = $this->pdo->prepare($sql);
        $st->execute([$entrepriseId]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);
        if ($row === false) {
            throw new \DomainException('Entreprise introuvable.', 404);
        }

        return $row;
    }

    /** @param list<mixed> $params */
    private function compter(string $sql, array $params): int
    {
        $st = $this->pdo->prepare($sql);
        $st->execute($params);

        return (int) $st->fetchColumn();
    }

    /**
     * Calcul léger utilisé avant l'ajout de AbonnementService::etatDepuisDonnees() au Lot 3.
     *
     * @param array<string, mixed> $ent
     * @param list<array<string, mixed>> $virements
     * @return array<string, mixed>
     */
    private function etatAboSecours(array $ent, int $nbVehicules, array $virements, \DateTimeImmutable $now): array
    {
        return (new AbonnementService($this->pdo))->etat((string) $ent['id']);
    }

    private static function libelleAction(string $code): string
    {
        return match ($code) {
            'entreprise_creee' => 'Entreprise créée',
            'entreprise_modifiee' => 'Entreprise modifiée',
            'entreprise_gelee' => 'Entreprise gelée',
            'entreprise_reactivee' => 'Entreprise réactivée',
            'entreprise_supprimee' => 'Entreprise supprimée',
            'entreprise_restauree' => 'Entreprise restaurée',
            'entreprise_effacee' => 'Entreprise effacée définitivement',
            'essai_prolonge' => 'Essai prolongé',
            'virement_enregistre' => 'Virement enregistré',
            'virement_modifie' => 'Virement modifié',
            'forfait_retire' => 'Forfait retiré',
            'virement_relance' => 'Relance de virement envoyée',
            'compte_cree' => 'Compte ajouté',
            'compte_modifie' => 'Compte modifié',
            'compte_desactive' => 'Compte désactivé',
            'compte_reactive' => 'Compte réactivé',
            'compte_supprime' => 'Compte supprimé',
            'lien_mdp_envoye' => 'Lien de mot de passe envoyé',
            'consultation_debut' => 'Espace consulté (début)',
            'consultation_fin' => 'Espace consulté',
            'compte_creation' => 'Compte créé',
            'compte_desactivation' => 'Compte désactivé',
            'compte_reactivation' => 'Compte réactivé',
            'compte_suppression' => 'Compte supprimé',
            'inscription' => 'Inscription',
            default => $code,
        };
    }

    public static function estAbonnementIntrouvableStripe(\Throwable $e): bool
    {
        $msg = strtolower($e->getMessage());

        return $e->getCode() === 404
            || str_contains($msg, 'no such subscription')
            || str_contains($msg, 'already canceled')
            || str_contains($msg, 'a canceled subscription');
    }

    private static function libelleRappel(string $type): string
    {
        return match ($type) {
            'virement_30j', 'virement_15j', 'virement_3j', 'virement_fini', 'virement_relance' => 'Relance de virement envoyée',
            'paiement_refuse' => 'E-mail paiement refusé',
            'lecture_seule' => 'Passage en lecture seule',
            default => 'Rappel fin d’essai',
        };
    }

    private static function detailRappel(string $type): string
    {
        return match ($type) {
            'essai_7j' => '7 jours avant la fin',
            'essai_3j' => '3 jours avant la fin',
            'essai_1j' => '1 jour avant la fin',
            'virement_30j' => '30 jours avant la fin',
            'virement_15j' => '15 jours avant la fin',
            'virement_3j' => '3 jours avant la fin',
            'virement_fini' => 'Échéance dépassée',
            'virement_relance' => 'Relance manuelle',
            default => '',
        };
    }
}
