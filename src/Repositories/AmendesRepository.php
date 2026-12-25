<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Amendes, historique d'événements et pièces de contestation.
 * Cloisonné par entreprise_id issu de la session sur chaque requête.
 */
final class AmendesRepository extends Repository
{
    public const STATUTS = ['a_designer', 'designee', 'payee', 'contestee', 'classee'];
    public const MOTIFS_CONTESTATION = ['plaque_usurpee', 'vehicule_vendu', 'vehicule_vole', 'autre'];

    private const SELECT_BASE = 'SELECT a.*,
            v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.pays_plaque AS v_pays_plaque, v.departement AS v_departement,
            c.prenom AS c_prenom, c.nom AS c_nom, c.email AS c_email,
            cp.prenom AS cp_prenom, cp.nom AS cp_nom,
            dp.prenom AS dp_prenom, dp.nom AS dp_nom
        FROM amendes a
        LEFT JOIN vehicules v ON v.id = a.vehicule_id AND v.entreprise_id = a.entreprise_id
        LEFT JOIN utilisateurs c ON c.id = a.conducteur_id AND c.entreprise_id = a.entreprise_id
        LEFT JOIN utilisateurs cp ON cp.id = a.conducteur_propose_id AND cp.entreprise_id = a.entreprise_id
        LEFT JOIN utilisateurs dp ON dp.id = a.designee_par AND dp.entreprise_id = a.entreprise_id';

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE a.entreprise_id = ? AND a.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByNumeroAvis(string $numeroAvis): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE a.entreprise_id = ? AND a.numero_avis = ? LIMIT 1',
            [$this->entreprise(), $numeroAvis]
        );
    }

    /**
     * @param array<string, mixed> $filtres
     * @return list<array<string, mixed>>
     */
    public function list(array $filtres = []): array
    {
        $sql = self::SELECT_BASE . ' WHERE a.entreprise_id = ?';
        $params = [$this->entreprise()];

        if (!empty($filtres['statut']) && in_array($filtres['statut'], self::STATUTS, true)) {
            $sql .= ' AND a.statut = ?';
            $params[] = (string) $filtres['statut'];
        }
        if (!empty($filtres['vehicule_id'])) {
            $sql .= ' AND a.vehicule_id = ?';
            $params[] = (string) $filtres['vehicule_id'];
        }
        if (!empty($filtres['conducteur_id'])) {
            $sql .= ' AND (a.conducteur_id = ? OR (a.conducteur_id IS NULL AND a.conducteur_propose_id = ?))';
            $params[] = (string) $filtres['conducteur_id'];
            $params[] = (string) $filtres['conducteur_id'];
        }
        if (!empty($filtres['recherche'])) {
            $q = '%' . mb_strtolower(trim((string) $filtres['recherche']), 'UTF-8') . '%';
            $sql .= ' AND (
                LOWER(a.numero_avis) LIKE ?
                OR LOWER(a.infraction) LIKE ?
                OR LOWER(COALESCE(a.lieu, "")) LIKE ?
                OR LOWER(COALESCE(v.plaque, a.plaque_lue, "")) LIKE ?
                OR LOWER(COALESCE(v.marque, "")) LIKE ?
                OR LOWER(COALESCE(v.modele, "")) LIKE ?
                OR LOWER(CONCAT(COALESCE(c.prenom, ""), " ", COALESCE(c.nom, ""))) LIKE ?
                OR LOWER(CONCAT(COALESCE(cp.prenom, ""), " ", COALESCE(cp.nom, ""))) LIKE ?
            )';
            for ($i = 0; $i < 8; $i++) {
                $params[] = $q;
            }
        }

        $sql .= ' ORDER BY a.date_infraction DESC, a.cree_le DESC LIMIT 200';

        return $this->fetchAll($sql, $params);
    }

    /**
     * Amendes désignées uniquement au nom de ce conducteur (cloisonnement strict).
     *
     * @return list<array<string, mixed>>
     */
    public function listPourConducteur(string $conducteurId): array
    {
        return $this->fetchAll(
            self::SELECT_BASE . " WHERE a.entreprise_id = ? AND a.conducteur_id = ? AND a.statut = 'designee'
             ORDER BY a.date_infraction DESC LIMIT 100",
            [$this->entreprise(), $conducteurId]
        );
    }

    /** @return array{a_designer: int, designee: int, payee: int, contestee: int, classee: int, total: int} */
    public function compteurs(): array
    {
        $rows = $this->fetchAll(
            'SELECT statut, COUNT(*) AS nb FROM amendes WHERE entreprise_id = ? GROUP BY statut',
            [$this->entreprise()]
        );
        $res = ['a_designer' => 0, 'designee' => 0, 'payee' => 0, 'contestee' => 0, 'classee' => 0, 'total' => 0];
        foreach ($rows as $r) {
            $st = (string) $r['statut'];
            $nb = (int) $r['nb'];
            if (array_key_exists($st, $res)) {
                $res[$st] = $nb;
            }
            $res['total'] += $nb;
        }

        return $res;
    }

    /** @return array{nb: int, montantCentimes: int} */
    public function totauxAnnee(int $annee): array
    {
        $debut = sprintf('%04d-01-01 00:00:00', $annee);
        $fin = sprintf('%04d-12-31 23:59:59', $annee);
        $r = $this->fetchOne(
            'SELECT COUNT(*) AS nb,
                    COALESCE(SUM(CASE WHEN statut = "payee" THEN COALESCE(payee_montant_centimes, montant_forfaitaire_centimes) ELSE montant_forfaitaire_centimes END), 0) AS montant
             FROM amendes
             WHERE entreprise_id = ? AND date_infraction BETWEEN ? AND ?',
            [$this->entreprise(), $debut, $fin]
        );

        return [
            'nb' => (int) ($r['nb'] ?? 0),
            'montantCentimes' => (int) ($r['montant'] ?? 0),
        ];
    }

    /**
     * Statistiques pour l'onglet « Amendes et sinistres » de la fiche conducteur (A12).
     *
     * @return array{nbAnnee: int, montantAnneeCentimes: int, pointsRetires: int, nbADesigner: int}
     */
    public function statsConducteur(string $conducteurId, int $annee): array
    {
        $debut = sprintf('%04d-01-01 00:00:00', $annee);
        $fin = sprintf('%04d-12-31 23:59:59', $annee);
        $r = $this->fetchOne(
            'SELECT
                SUM(CASE WHEN statut = "designee" AND conducteur_id = ? AND date_infraction BETWEEN ? AND ? THEN 1 ELSE 0 END) AS nb_annee,
                COALESCE(SUM(CASE WHEN statut = "designee" AND conducteur_id = ? AND date_infraction BETWEEN ? AND ? THEN montant_forfaitaire_centimes ELSE 0 END), 0) AS montant_annee,
                COALESCE(SUM(CASE WHEN statut = "designee" AND conducteur_id = ? THEN points ELSE 0 END), 0) AS points_total,
                SUM(CASE WHEN statut = "a_designer" AND (conducteur_id = ? OR (conducteur_id IS NULL AND conducteur_propose_id = ?)) THEN 1 ELSE 0 END) AS nb_a_designer
             FROM amendes
             WHERE entreprise_id = ?',
            [
                $conducteurId, $debut, $fin,
                $conducteurId, $debut, $fin,
                $conducteurId,
                $conducteurId, $conducteurId,
                $this->entreprise(),
            ]
        );

        return [
            'nbAnnee' => (int) ($r['nb_annee'] ?? 0),
            'montantAnneeCentimes' => (int) ($r['montant_annee'] ?? 0),
            'pointsRetires' => (int) ($r['points_total'] ?? 0),
            'nbADesigner' => (int) ($r['nb_a_designer'] ?? 0),
        ];
    }

    /**
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    public function create(array $data): array
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO amendes (
                id, entreprise_id, vehicule_id, conducteur_id, conducteur_propose_id, raison_proposition,
                numero_avis, date_infraction, date_avis, lieu, infraction, vitesse,
                montant_forfaitaire_centimes, montant_minore_centimes, montant_majore_centimes,
                date_limite_minore, date_limite_designation, points, plaque_lue, lue_automatiquement,
                statut, avis_nom, avis_chemin, avis_miniature, avis_mime, avis_taille, avis_sha256, cree_par
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['vehicule_id'] ?? null,
                $data['conducteur_id'] ?? null,
                $data['conducteur_propose_id'] ?? null,
                $data['raison_proposition'] ?? null,
                (string) $data['numero_avis'],
                (string) $data['date_infraction'],
                (string) $data['date_avis'],
                $data['lieu'] ?? null,
                (string) $data['infraction'],
                $data['vitesse'] ?? null,
                (int) $data['montant_forfaitaire_centimes'],
                isset($data['montant_minore_centimes']) ? (int) $data['montant_minore_centimes'] : null,
                isset($data['montant_majore_centimes']) ? (int) $data['montant_majore_centimes'] : null,
                $data['date_limite_minore'] ?? null,
                $data['date_limite_designation'] ?? null,
                (int) ($data['points'] ?? 0),
                $data['plaque_lue'] ?? null,
                !empty($data['lue_automatiquement']) ? 1 : 0,
                'a_designer',
                $data['avis_nom'] ?? null,
                $data['avis_chemin'] ?? null,
                $data['avis_miniature'] ?? null,
                $data['avis_mime'] ?? null,
                isset($data['avis_taille']) ? (int) $data['avis_taille'] : null,
                $data['avis_sha256'] ?? null,
                $data['cree_par'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    public function designer(
        string $id,
        string $conducteurId,
        string $designeeLe,
        string $designeePar,
        bool $prevenu
    ): void {
        $this->run(
            'UPDATE amendes
             SET conducteur_id = ?, statut = "designee", designee_le = ?, designee_par = ?,
                 conducteur_prevenu_le = ?
             WHERE entreprise_id = ? AND id = ?',
            [
                $conducteurId,
                $designeeLe,
                $designeePar,
                $prevenu ? date('Y-m-d H:i:s') : null,
                $this->entreprise(),
                $id,
            ]
        );
    }

    /** @param array<string, mixed> $data */
    public function payer(string $id, array $data): void
    {
        $this->run(
            'UPDATE amendes
             SET statut = "payee",
                 payee_montant_centimes = ?,
                 payee_le = ?,
                 payee_moyen = ?,
                 justificatif_nom = COALESCE(?, justificatif_nom),
                 justificatif_chemin = COALESCE(?, justificatif_chemin),
                 justificatif_mime = COALESCE(?, justificatif_mime),
                 justificatif_taille = COALESCE(?, justificatif_taille),
                 justificatif_sha256 = COALESCE(?, justificatif_sha256),
                 depense_id = COALESCE(?, depense_id)
             WHERE entreprise_id = ? AND id = ?',
            [
                (int) $data['payee_montant_centimes'],
                (string) $data['payee_le'],
                $data['payee_moyen'] ?? null,
                $data['justificatif_nom'] ?? null,
                $data['justificatif_chemin'] ?? null,
                $data['justificatif_mime'] ?? null,
                isset($data['justificatif_taille']) ? (int) $data['justificatif_taille'] : null,
                $data['justificatif_sha256'] ?? null,
                $data['depense_id'] ?? null,
                $this->entreprise(),
                $id,
            ]
        );
    }

    /** @param array<string, mixed> $data */
    public function contester(string $id, array $data): void
    {
        $this->run(
            'UPDATE amendes
             SET statut = "contestee",
                 contestation_motif = ?,
                 contestation_explication = ?,
                 contestation_envoyee_le = ?,
                 contestation_reference = ?
             WHERE entreprise_id = ? AND id = ?',
            [
                (string) $data['motif'],
                $data['explication'] ?? null,
                (string) $data['envoyee_le'],
                $data['reference'] ?? null,
                $this->entreprise(),
                $id,
            ]
        );
    }

    public function choisirConducteur(string $id, ?string $conducteurId): void
    {
        $this->run(
            'UPDATE amendes SET conducteur_id = ? WHERE entreprise_id = ? AND id = ?',
            [$conducteurId, $this->entreprise(), $id]
        );
    }

    public function addEvenement(
        string $amendeId,
        string $type,
        string $libelle,
        ?string $detail = null,
        ?string $auteurId = null,
        ?string $dateEvenement = null
    ): string {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO amende_evenements (id, entreprise_id, amende_id, type, libelle, detail, date_evenement, auteur_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $amendeId,
                $type,
                $libelle,
                $detail,
                $dateEvenement ?? date('Y-m-d H:i:s'),
                $auteurId,
            ]
        );

        return $id;
    }

    /** @return list<array<string, mixed>> */
    public function listEvenements(string $amendeId): array
    {
        return $this->fetchAll(
            'SELECT e.*, u.prenom AS auteur_prenom, u.nom AS auteur_nom
             FROM amende_evenements e
             LEFT JOIN utilisateurs u ON u.id = e.auteur_id AND u.entreprise_id = e.entreprise_id
             WHERE e.entreprise_id = ? AND e.amende_id = ?
             ORDER BY e.date_evenement ASC, e.id ASC',
            [$this->entreprise(), $amendeId]
        );
    }

    /** @param array<string, mixed> $data */
    public function addPiece(array $data): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO amende_pieces (id, entreprise_id, amende_id, nom_affiche, chemin_stockage, mime, taille, sha256, cree_par)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                (string) $data['amende_id'],
                (string) $data['nom_affiche'],
                (string) $data['chemin_stockage'],
                (string) $data['mime'],
                (int) $data['taille'],
                (string) $data['sha256'],
                $data['cree_par'] ?? null,
            ]
        );

        return $id;
    }

    /** @return list<array<string, mixed>> */
    public function listPieces(string $amendeId): array
    {
        return $this->fetchAll(
            'SELECT id, amende_id, nom_affiche, mime, taille, cree_le
             FROM amende_pieces
             WHERE entreprise_id = ? AND amende_id = ?
             ORDER BY cree_le ASC',
            [$this->entreprise(), $amendeId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findPiece(string $pieceId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM amende_pieces WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $pieceId]
        );
    }

    /**
     * Amendes à désigner dont la date limite est comprise dans [dateMin, dateMax].
     *
     * @return list<array<string, mixed>>
     */
    public function listADesignerDansDelai(string $dateMin, string $dateMax): array
    {
        return $this->fetchAll(
            self::SELECT_BASE . " WHERE a.entreprise_id = ? AND a.statut = 'a_designer'
              AND a.date_limite_designation IS NOT NULL
              AND a.date_limite_designation BETWEEN ? AND ?
             ORDER BY a.date_limite_designation ASC",
            [$this->entreprise(), $dateMin, $dateMax]
        );
    }
}
