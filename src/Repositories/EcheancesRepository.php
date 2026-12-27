<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Types d'échéances, échéances (véhicules et conducteurs), historique et réglages de rappels.
 * Toujours cloisonné par entreprise_id issu de la session.
 */
final class EcheancesRepository extends Repository
{
    /** Seuil « sous 30 jours » (échéances à date). */
    public const SEUIL_JOURS = 30;
    /** Seuil « bientôt » pour les échéances au kilomètre. */
    public const SEUIL_KM = 1500;

    /** Libellés des qualifications conducteur reprises comme échéances. */
    public const LIBELLES_QUALIFICATION = [
        'permis_B' => 'Permis B',
        'permis_C' => 'Permis C',
        'permis_CE' => 'Permis CE',
        'permis_D' => 'Permis D',
        'visite_medicale' => 'Visite médicale',
        'fco' => 'FCO',
        'carte_conducteur' => 'Carte conducteur',
        'adr' => 'ADR',
        'caces' => 'CACES',
    ];

    private const COLONNES = 'e.id, e.type_id, e.cible_type, e.vehicule_id, e.conducteur_id, e.qualification_id, e.titre,
        e.mode, e.date_echeance, e.km_echeance, e.repetition_mois, e.repetition_km, e.statut, e.rdv_le, e.rdv_lieu,
        e.rdv_note, e.rdv_prevenir, e.note, e.fait_le, e.fait_km, e.fait_lieu, e.resultat, e.precedente_id,
        e.cree_le, e.mis_a_jour_le,
        t.nom AS type_nom, t.categorie AS type_categorie, t.code AS type_code,
        v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.departement AS v_departement, v.kilometrage AS v_km,
        v.km_initial AS v_km_initial, v.date_km_initial AS v_date_km_initial, v.date_releve_km AS v_date_releve_km,
        v.archive_le AS v_archive_le,
        c.id AS c_id, c.prenom AS c_prenom, c.nom AS c_nom, c.email AS c_email, c.actif AS c_actif,
        (SELECT MAX(r.envoye_le) FROM rappels_envoyes r WHERE r.entreprise_id = e.entreprise_id
            AND r.echeance_id = e.id AND r.statut = \'envoye\') AS dernier_rappel';

    /**
     * Jointure : le conducteur concerné est le titulaire pour une échéance conducteur, ou le conducteur
     * actuellement affecté au véhicule pour une échéance véhicule.
     */
    private const JOINTURES = 'FROM echeances e
        INNER JOIN types_echeance t ON t.id = e.type_id AND t.entreprise_id = e.entreprise_id
        LEFT JOIN vehicules v ON v.id = e.vehicule_id AND v.entreprise_id = e.entreprise_id
        LEFT JOIN affectations a ON a.entreprise_id = e.entreprise_id AND a.vehicule_id = e.vehicule_id AND a.fin IS NULL
        LEFT JOIN utilisateurs c ON c.entreprise_id = e.entreprise_id
             AND c.id = IF(e.cible_type = \'conducteur\', e.conducteur_id, a.conducteur_id)';

    // ------------------------------------------------------------------ types

    /**
     * Crée les types par défaut d'une entreprise (appelé à l'inscription, hors session).
     */
    public static function creerTypesParDefaut(\PDO $pdo, string $entrepriseId): void
    {
        $defauts = [
            ['controle_technique', 'controle_technique', 'Contrôle technique', 'Obligatoire, le véhicule ne doit pas circuler sans', 'vehicule', 24, null, 1],
            ['assurance', 'assurance', 'Assurance', 'Renouvellement du contrat', 'vehicule', 12, null, 2],
            ['entretien', 'entretien', 'Entretien', 'Vidange, révision : selon la date ou le kilométrage', 'vehicule', 12, 30000, 3],
            ['pneus', 'pneus', 'Pneus', 'Montage été et hiver', 'vehicule', 6, null, 4],
            ['equipements', 'equipements', 'Équipements', 'Extincteur, trousse de secours, chronotachygraphe', 'vehicule', 12, null, 5],
            ['permis', 'permis', 'Permis et visites', 'Visite médicale, FCO, carte conducteur', 'conducteur', null, null, 6],
        ];
        $statement = $pdo->prepare(
            'INSERT INTO types_echeance
               (id, entreprise_id, code, categorie, nom, description, cible, frequence_mois, frequence_km, systeme, ordre)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)'
        );
        foreach ($defauts as [$code, $categorie, $nom, $description, $cible, $mois, $km, $ordre]) {
            $statement->execute([Repository::uuid(), $entrepriseId, $code, $categorie, $nom, $description, $cible, $mois, $km, $ordre]);
        }
    }

    /** @return list<array<string, mixed>> */
    public function listTypes(bool $seulementActifs = false): array
    {
        return $this->fetchAll(
            'SELECT id, code, categorie, nom, description, cible, frequence_mois, frequence_km, actif, systeme, ordre,
                    (SELECT u.prenom FROM journal_audit j JOIN utilisateurs u ON u.id = j.utilisateur_id AND u.entreprise_id = j.entreprise_id
                     WHERE j.entreprise_id = types_echeance.entreprise_id AND j.cible_id = types_echeance.id AND j.action = \'type_echeance_enregistrement\'
                     ORDER BY j.id LIMIT 1) AS ajoute_par
             FROM types_echeance
             WHERE entreprise_id = ?' . ($seulementActifs ? ' AND actif = 1' : '') . '
             ORDER BY ordre ASC, nom ASC',
            [$this->entreprise()]
        );
    }

    /** @return array<string, mixed>|null */
    public function findType(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, code, categorie, nom, description, cible, frequence_mois, frequence_km, actif, systeme, ordre
             FROM types_echeance WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findTypeParCode(string $code): ?array
    {
        return $this->fetchOne(
            'SELECT id, code, categorie, nom, description, cible, frequence_mois, frequence_km, actif, systeme, ordre
             FROM types_echeance WHERE entreprise_id = ? AND code = ?',
            [$this->entreprise(), $code]
        );
    }

    /** @param array<string, mixed> $data */
    public function creerType(array $data): string
    {
        $id = Repository::uuid();
        $ordre = (int) ($this->fetchOne(
            'SELECT COALESCE(MAX(ordre), 0) + 1 AS n FROM types_echeance WHERE entreprise_id = ?',
            [$this->entreprise()]
        )['n'] ?? 1);
        $this->run(
            'INSERT INTO types_echeance (id, entreprise_id, categorie, nom, description, cible, frequence_mois, frequence_km, actif, systeme, ordre)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?)',
            [$id, $this->entreprise(), $data['categorie'], $data['nom'], $data['description'] ?? null,
                $data['cible'], $data['frequence_mois'] ?? null, $data['frequence_km'] ?? null, $ordre]
        );

        return $id;
    }

    /** @param array<string, mixed> $data */
    public function modifierType(string $id, array $data): void
    {
        $this->run(
            'UPDATE types_echeance SET frequence_mois = ?, frequence_km = ?, actif = ?, nom = ?
             WHERE entreprise_id = ? AND id = ?',
            [$data['frequence_mois'], $data['frequence_km'], $data['actif'] ? 1 : 0, $data['nom'], $this->entreprise(), $id]
        );
    }

    // -------------------------------------------------------------- échéances

    /**
     * Échéances à traiter (toutes celles ouvertes) et faites récemment, véhicules archivés exclus.
     *
     * @param array{type?: ?string, vehicule?: ?string, conducteur?: ?string, depuis_faites?: ?string} $filtres
     * @return list<array<string, mixed>>
     */
    public function liste(array $filtres = [], int $limite = 3000): array
    {
        $sql = 'SELECT ' . self::COLONNES . ' ' . self::JOINTURES . '
                WHERE e.entreprise_id = ? AND e.statut <> \'annulee\' AND t.actif = 1
                  AND (e.vehicule_id IS NULL OR v.archive_le IS NULL)
                  AND (e.cible_type = \'vehicule\' OR c.actif = 1)
                  AND (e.statut IN (\'a_faire\', \'rdv_pris\') OR e.fait_le >= ?)';
        $params = [$this->entreprise(), $filtres['depuis_faites'] ?? date('Y-m-d', strtotime('-400 days'))];
        if (!empty($filtres['type'])) {
            $sql .= ' AND e.type_id = ?';
            $params[] = $filtres['type'];
        }
        if (!empty($filtres['vehicule'])) {
            $sql .= ' AND e.vehicule_id = ?';
            $params[] = $filtres['vehicule'];
        }
        if (!empty($filtres['conducteur'])) {
            $sql .= ' AND (e.conducteur_id = ? OR c.id = ?)';
            $params[] = $filtres['conducteur'];
            $params[] = $filtres['conducteur'];
        }
        $sql .= ' ORDER BY (e.statut IN (\'a_faire\', \'rdv_pris\')) DESC, e.date_echeance ASC, e.km_echeance ASC LIMIT ' . (int) $limite;

        return $this->fetchAll($sql, $params);
    }

    /** @return array<string, mixed>|null */
    public function find(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT ' . self::COLONNES . ' ' . self::JOINTURES . ' WHERE e.entreprise_id = ? AND e.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findPourMiseAJour(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, type_id, cible_type, vehicule_id, conducteur_id, qualification_id, mode, date_echeance,
                    km_echeance, repetition_mois, repetition_km, statut, titre, rdv_le
             FROM echeances WHERE entreprise_id = ? AND id = ? FOR UPDATE',
            [$this->entreprise(), $id]
        );
    }

    /**
     * Échéances ouvertes concernant un conducteur : les siennes et celles de son véhicule actuel.
     *
     * @return list<array<string, mixed>>
     */
    public function listePourConducteur(string $conducteurId): array
    {
        return $this->fetchAll(
            'SELECT ' . self::COLONNES . ' ' . self::JOINTURES . '
             WHERE e.entreprise_id = ? AND e.statut IN (\'a_faire\', \'rdv_pris\') AND t.actif = 1
               AND (e.vehicule_id IS NULL OR v.archive_le IS NULL)
               AND c.id = ?
             ORDER BY e.date_echeance ASC, e.km_echeance ASC',
            [$this->entreprise(), $conducteurId]
        );
    }

    /** @param array<string, mixed> $data */
    public function creer(array $data, ?string $acteurId, ?string $documentId = null): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO echeances
               (id, entreprise_id, type_id, cible_type, vehicule_id, conducteur_id, qualification_id, titre, mode,
                date_echeance, km_echeance, repetition_mois, repetition_km, note, precedente_id, cree_par)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id, $this->entreprise(), $data['type_id'], $data['cible_type'], $data['vehicule_id'] ?? null,
                $data['conducteur_id'] ?? null, $data['qualification_id'] ?? null, $data['titre'] ?? null,
                $data['mode'] ?? 'date', $data['date_echeance'] ?? null, $data['km_echeance'] ?? null,
                $data['repetition_mois'] ?? null, $data['repetition_km'] ?? null, $data['note'] ?? null,
                $data['precedente_id'] ?? null, $acteurId,
            ]
        );
        $this->evenement($id, 'creation', $acteurId, null, $data['date_echeance'] ?? null, null, null, $documentId);

        return $id;
    }

    /** @param array<string, mixed> $rdv */
    public function enregistrerRdv(string $id, array $rdv): void
    {
        $this->run(
            "UPDATE echeances SET statut = 'rdv_pris', rdv_le = ?, rdv_lieu = ?, rdv_note = ?, rdv_prevenir = ?
             WHERE entreprise_id = ? AND id = ?",
            [$rdv['rdv_le'], $rdv['lieu'], $rdv['note'], $rdv['prevenir'] ? 1 : 0, $this->entreprise(), $id]
        );
    }

    public function annulerRdv(string $id): void
    {
        $this->run(
            "UPDATE echeances SET statut = 'a_faire', rdv_le = NULL, rdv_lieu = NULL, rdv_note = NULL, rdv_prevenir = 0
             WHERE entreprise_id = ? AND id = ?",
            [$this->entreprise(), $id]
        );
    }

    /** @param array<string, mixed> $fait */
    public function marquerFait(string $id, array $fait): void
    {
        $this->run(
            "UPDATE echeances SET statut = 'fait', fait_le = ?, fait_km = ?, fait_lieu = ?, resultat = ?,
                    qualification_id = NULL
             WHERE entreprise_id = ? AND id = ?",
            [$fait['fait_le'], $fait['fait_km'], $fait['lieu'], $fait['resultat'], $this->entreprise(), $id]
        );
    }

    public function reporter(string $id, ?string $nouvelleDate, ?int $nouveauKm): void
    {
        $this->run(
            "UPDATE echeances SET date_echeance = ?, km_echeance = ?, statut = 'a_faire',
                    rdv_le = NULL, rdv_lieu = NULL, rdv_note = NULL, rdv_prevenir = 0
             WHERE entreprise_id = ? AND id = ?",
            [$nouvelleDate, $nouveauKm, $this->entreprise(), $id]
        );
    }

    public function annuler(string $id): void
    {
        $this->run(
            "UPDATE echeances SET statut = 'annulee', qualification_id = NULL WHERE entreprise_id = ? AND id = ?",
            [$this->entreprise(), $id]
        );
    }

    // ------------------------------------------------------------- historique

    public function evenement(
        string $echeanceId,
        string $type,
        ?string $acteurId,
        ?string $dateAvant = null,
        ?string $dateApres = null,
        ?string $motif = null,
        ?string $detail = null,
        ?string $documentId = null
    ): void {
        $this->run(
            'INSERT INTO echeance_evenements
               (id, entreprise_id, echeance_id, type, acteur_id, date_avant, date_apres, motif, detail, document_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [Repository::uuid(), $this->entreprise(), $echeanceId, $type, $acteurId, $dateAvant, $dateApres, $motif, $detail, $documentId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function historique(string $echeanceId): array
    {
        return $this->fetchAll(
            'SELECT ev.id, ev.type, ev.date_avant, ev.date_apres, ev.motif, ev.detail, ev.document_id, ev.cree_le,
                    u.prenom AS acteur_prenom, d.nom_affiche AS document_nom, d.mime AS document_mime
             FROM echeance_evenements ev
             LEFT JOIN utilisateurs u ON u.id = ev.acteur_id AND u.entreprise_id = ev.entreprise_id
             LEFT JOIN documents d ON d.id = ev.document_id AND d.entreprise_id = ev.entreprise_id
             WHERE ev.entreprise_id = ? AND ev.echeance_id = ?
             ORDER BY ev.cree_le DESC, ev.id DESC',
            [$this->entreprise(), $echeanceId]
        );
    }

    /**
     * Historique complet des échéances faites ou reportées d'une cible (véhicule ou conducteur).
     *
     * @return list<array<string, mixed>>
     */
    public function historiqueCible(string $cibleType, string $cibleId, int $limite = 30): array
    {
        $colonne = $cibleType === 'vehicule' ? 'e.vehicule_id' : 'e.conducteur_id';

        return $this->fetchAll(
            'SELECT ev.type, ev.date_avant, ev.date_apres, ev.motif, ev.detail, ev.cree_le, ev.document_id,
                    t.nom AS type_nom, e.titre, d.nom_affiche AS document_nom
             FROM echeance_evenements ev
             INNER JOIN echeances e ON e.id = ev.echeance_id AND e.entreprise_id = ev.entreprise_id
             INNER JOIN types_echeance t ON t.id = e.type_id
             LEFT JOIN documents d ON d.id = ev.document_id AND d.entreprise_id = ev.entreprise_id
             WHERE ev.entreprise_id = ? AND ' . $colonne . ' = ? AND ev.type IN (\'fait\', \'report\')
             ORDER BY ev.cree_le DESC LIMIT ' . (int) $limite,
            [$this->entreprise(), $cibleId]
        );
    }

    /**
     * Dernière échéance faite du même type pour la même cible (« Dernier contrôle · favorable »).
     *
     * @return array<string, mixed>|null
     */
    public function dernierFait(string $typeId, ?string $vehiculeId, ?string $conducteurId, string $sauf): ?array
    {
        return $this->fetchOne(
            "SELECT id, fait_le, fait_lieu, resultat FROM echeances
             WHERE entreprise_id = ? AND type_id = ? AND statut = 'fait' AND id <> ?
               AND ((vehicule_id IS NOT NULL AND vehicule_id = ?) OR (conducteur_id IS NOT NULL AND conducteur_id = ?))
             ORDER BY fait_le DESC LIMIT 1",
            [$this->entreprise(), $typeId, $sauf, $vehiculeId ?? '', $conducteurId ?? '']
        );
    }

    /** @return list<array<string, mixed>> */
    public function rappelsEnvoyes(string $echeanceId): array
    {
        return $this->fetchAll(
            'SELECT palier, cle, destinataire, statut, envoye_le FROM rappels_envoyes
             WHERE entreprise_id = ? AND echeance_id = ? ORDER BY envoye_le ASC',
            [$this->entreprise(), $echeanceId]
        );
    }

    // ------------------------------------------------------ qualifications

    /**
     * Aligne l'échéance liée à une qualification conducteur sur sa date d'expiration.
     * Appelé après chaque création, modification ou suppression de qualification.
     */
    public function synchroniserQualification(string $qualificationId, ?string $acteurId): void
    {
        $qualification = $this->fetchOne(
            'SELECT id, conducteur_id, type, date_expiration FROM qualifications WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $qualificationId]
        );
        $existante = $this->fetchOne(
            "SELECT id, date_echeance, statut FROM echeances WHERE entreprise_id = ? AND qualification_id = ?",
            [$this->entreprise(), $qualificationId]
        );

        if ($qualification === null || $qualification['date_expiration'] === null) {
            if ($existante !== null && in_array($existante['statut'], ['a_faire', 'rdv_pris'], true)) {
                $this->annuler((string) $existante['id']);
            }

            return;
        }

        $date = (string) $qualification['date_expiration'];
        if ($existante !== null) {
            if ((string) $existante['date_echeance'] !== $date) {
                $this->run(
                    "UPDATE echeances SET date_echeance = ?, statut = 'a_faire', rdv_le = NULL, rdv_lieu = NULL,
                            rdv_note = NULL, rdv_prevenir = 0
                     WHERE entreprise_id = ? AND id = ?",
                    [$date, $this->entreprise(), (string) $existante['id']]
                );
            }

            return;
        }

        $type = $this->findTypeParCode('permis');
        if ($type === null) {
            return;
        }
        $this->creer([
            'type_id' => (string) $type['id'],
            'cible_type' => 'conducteur',
            'conducteur_id' => (string) $qualification['conducteur_id'],
            'qualification_id' => $qualificationId,
            'titre' => self::LIBELLES_QUALIFICATION[(string) $qualification['type']] ?? (string) $qualification['type'],
            'mode' => 'date',
            'date_echeance' => $date,
        ], $acteurId);
    }

    /** Annule l'échéance ouverte d'une qualification avant sa suppression. */
    public function annulerParQualification(string $qualificationId): void
    {
        $this->run(
            "UPDATE echeances SET statut = 'annulee', qualification_id = NULL
             WHERE entreprise_id = ? AND qualification_id = ? AND statut IN ('a_faire', 'rdv_pris')",
            [$this->entreprise(), $qualificationId]
        );
    }

    /** Rattrape les qualifications sans échéance (reprise de données, filet de sécurité de la tâche planifiée). */
    public function synchroniserToutesQualifications(): int
    {
        $ids = $this->fetchAll(
            "SELECT q.id FROM qualifications q
             LEFT JOIN echeances e ON e.qualification_id = q.id
             WHERE q.entreprise_id = ? AND q.date_expiration IS NOT NULL AND e.id IS NULL",
            [$this->entreprise()]
        );
        foreach ($ids as $row) {
            $this->synchroniserQualification((string) $row['id'], null);
        }

        return count($ids);
    }

    // ------------------------------------------------------ réglages rappels

    /** @return array<string, mixed> */
    public function reglagesRappels(): array
    {
        $row = $this->fetchOne('SELECT * FROM rappels_reglages WHERE entreprise_id = ?', [$this->entreprise()]);

        return self::normaliserReglages($row);
    }

    /** @param array<string, mixed>|null $row @return array<string, mixed> */
    public static function normaliserReglages(?array $row): array
    {
        $paliers = $row !== null
            ? array_values(array_filter(array_map('intval', explode(',', (string) $row['paliers'])), static fn (int $p): bool => $p > 0))
            : [30, 15, 3];
        rsort($paliers);

        return [
            'actif' => $row === null ? true : (int) $row['actif'] === 1,
            'paliers' => $paliers,
            'heureEnvoi' => $row === null ? '07:30' : substr((string) $row['heure_envoi'], 0, 5),
            'relanceLundi' => $row === null ? true : (int) $row['relance_lundi'] === 1,
            'veilleRdv' => $row === null ? true : (int) $row['veille_rdv'] === 1,
            'destGestionnaires' => $row === null ? true : (int) $row['dest_gestionnaires'] === 1,
            'destConducteur' => $row === null ? true : (int) $row['dest_conducteur'] === 1,
            'adresseSupplementaire' => $row !== null && $row['adresse_supplementaire'] !== null ? (string) $row['adresse_supplementaire'] : null,
            'notifFactureConducteur' => $row === null || !array_key_exists('notif_facture_conducteur', $row) ? true : (int) $row['notif_facture_conducteur'] === 1,
            'notifAnomalie' => $row === null || !array_key_exists('notif_anomalie', $row) ? true : (int) $row['notif_anomalie'] === 1,
            'notifKmAbsent' => $row === null || !array_key_exists('notif_km_absent', $row) ? true : (int) $row['notif_km_absent'] === 1,
        ];
    }

    /** @param array<string, mixed> $r */
    public function enregistrerReglagesRappels(array $r): void
    {
        $this->run(
            'INSERT INTO rappels_reglages
               (entreprise_id, actif, paliers, heure_envoi, relance_lundi, veille_rdv, dest_gestionnaires, dest_conducteur, adresse_supplementaire,
                notif_facture_conducteur, notif_anomalie, notif_km_absent)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE actif = VALUES(actif), paliers = VALUES(paliers), heure_envoi = VALUES(heure_envoi),
               relance_lundi = VALUES(relance_lundi), veille_rdv = VALUES(veille_rdv),
               dest_gestionnaires = VALUES(dest_gestionnaires), dest_conducteur = VALUES(dest_conducteur),
               adresse_supplementaire = VALUES(adresse_supplementaire),
               notif_facture_conducteur = VALUES(notif_facture_conducteur),
               notif_anomalie = VALUES(notif_anomalie),
               notif_km_absent = VALUES(notif_km_absent)',
            [
                $this->entreprise(), $r['actif'] ? 1 : 0, implode(',', $r['paliers']), $r['heure_envoi'] . ':00',
                $r['relance_lundi'] ? 1 : 0, $r['veille_rdv'] ? 1 : 0, $r['dest_gestionnaires'] ? 1 : 0,
                $r['dest_conducteur'] ? 1 : 0, $r['adresse_supplementaire'],
                ($r['notif_facture_conducteur'] ?? true) ? 1 : 0,
                ($r['notif_anomalie'] ?? true) ? 1 : 0,
                ($r['notif_km_absent'] ?? true) ? 1 : 0,
            ]
        );
    }

    // ---------------------------------------------------------- calculs purs

    /**
     * Calcule urgence, jours et kilomètres restants d'une ligne issue de la base.
     *
     * @param array<string, mixed> $row
     * @return array{urgence: string, jours: ?int, kmRestants: ?int, dateEstimee: ?string}
     */
    public static function calculer(array $row, \DateTimeImmutable $aujourdhui): array
    {
        if (!in_array((string) $row['statut'], ['a_faire', 'rdv_pris'], true)) {
            return ['urgence' => 'fait', 'jours' => null, 'kmRestants' => null, 'dateEstimee' => null];
        }

        if ((string) $row['mode'] === 'km') {
            $km = (int) ($row['v_km'] ?? 0);
            $restants = (int) $row['km_echeance'] - $km;
            $urgence = $restants <= 0 ? 'retard' : ($restants <= self::SEUIL_KM ? 'bientot' : 'ok');
            $estimee = null;
            $rythme = self::rythmeKm($row, $aujourdhui);
            if ($restants > 0 && $rythme !== null) {
                $estimee = $aujourdhui->modify('+' . (int) ceil($restants / $rythme) . ' days')->format('Y-m-d');
            } elseif ($restants <= 0) {
                $estimee = $aujourdhui->format('Y-m-d');
            }

            return ['urgence' => $urgence, 'jours' => null, 'kmRestants' => $restants, 'dateEstimee' => $estimee];
        }

        $jours = (int) $aujourdhui->setTime(0, 0)->diff(new \DateTimeImmutable((string) $row['date_echeance'] . ' 00:00:00'))->format('%r%a');
        $urgence = $jours < 0 ? 'retard' : ($jours <= self::SEUIL_JOURS ? 'bientot' : 'ok');

        return ['urgence' => $urgence, 'jours' => $jours, 'kmRestants' => null, 'dateEstimee' => null];
    }

    /** Rythme moyen en km/jour depuis le premier relevé connu (null si moins de 30 jours ou aucun écart). */
    private static function rythmeKm(array $row, \DateTimeImmutable $aujourdhui): ?float
    {
        if (($row['v_km_initial'] ?? null) === null || ($row['v_date_km_initial'] ?? null) === null) {
            return null;
        }
        $fin = ($row['v_date_releve_km'] ?? null) !== null ? new \DateTimeImmutable((string) $row['v_date_releve_km']) : $aujourdhui;
        $jours = (int) (new \DateTimeImmutable((string) $row['v_date_km_initial']))->diff($fin)->format('%r%a');
        $delta = (int) $row['v_km'] - (int) $row['v_km_initial'];

        return $jours >= 30 && $delta > 0 ? $delta / $jours : null;
    }

    /** Ajoute des mois sans déborder (31 janv. + 1 mois = 28 févr.). */
    public static function ajouterMois(string $date, int $mois): string
    {
        $d = new \DateTimeImmutable($date);
        $jour = (int) $d->format('j');
        $premier = $d->modify('first day of this month')->modify(sprintf('%+d months', $mois));
        $max = (int) $premier->format('t');

        return $premier->setDate((int) $premier->format('Y'), (int) $premier->format('n'), min($jour, $max))->format('Y-m-d');
    }
}
