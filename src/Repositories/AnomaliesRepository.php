<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Anomalies signalées par les conducteurs, leurs photos (jusqu'à 5) et les messages de suivi.
 * Toujours cloisonné par entreprise_id issu de la session.
 */
final class AnomaliesRepository extends Repository
{
    public const CATEGORIES = ['voyant', 'carrosserie', 'pneus', 'mecanique', 'autre'];
    public const GRAVITES = ['oui', 'a_voir_vite', 'non'];
    public const STATUTS = ['envoyee', 'prise_en_charge', 'reglee'];

    private const SELECT_BASE = 'SELECT a.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.departement AS v_departement,
            c.prenom AS c_prenom, c.nom AS c_nom, c.email AS c_email,
            p.prenom AS pec_prenom, p.nom AS pec_nom,
            r.prenom AS reglee_prenom, r.nom AS reglee_nom,
            (SELECT COUNT(*) FROM anomalie_photos ap WHERE ap.anomalie_id = a.id AND ap.entreprise_id = a.entreprise_id) AS nb_photos
        FROM anomalies a
        INNER JOIN vehicules v ON v.id = a.vehicule_id AND v.entreprise_id = a.entreprise_id
        INNER JOIN utilisateurs c ON c.id = a.conducteur_id AND c.entreprise_id = a.entreprise_id
        LEFT JOIN utilisateurs p ON p.id = a.pris_en_charge_par AND p.entreprise_id = a.entreprise_id
        LEFT JOIN utilisateurs r ON r.id = a.reglee_par AND r.entreprise_id = a.entreprise_id';

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE a.entreprise_id = ? AND a.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByClientId(string $clientId): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE a.entreprise_id = ? AND a.client_id = ? LIMIT 1',
            [$this->entreprise(), $clientId]
        );
    }

    /**
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    public function create(array $data): array
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO anomalies (
                id, entreprise_id, vehicule_id, conducteur_id, categorie, description,
                gravite, conseil_code, compteur, statut, client_id
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['vehicule_id'],
                $data['conducteur_id'],
                $data['categorie'],
                $data['description'],
                $data['gravite'] ?? 'oui',
                $data['conseil_code'] ?? null,
                isset($data['compteur']) ? (int) $data['compteur'] : null,
                'envoyee',
                $data['client_id'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    /**
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    public function addPhoto(array $data): array
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO anomalie_photos (
                id, entreprise_id, anomalie_id, nom_affiche, chemin_stockage, chemin_miniature,
                mime, taille, sha256, ordre
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['anomalie_id'],
                $data['nom_affiche'],
                $data['chemin_stockage'],
                $data['chemin_miniature'] ?? null,
                $data['mime'],
                (int) $data['taille'],
                $data['sha256'],
                (int) ($data['ordre'] ?? 1),
            ]
        );

        return $this->findPhoto($id) ?? [];
    }

    /** @return list<array<string, mixed>> */
    public function listPhotos(string $anomalieId): array
    {
        return $this->fetchAll(
            'SELECT id, anomalie_id, nom_affiche, chemin_stockage, chemin_miniature, mime, taille, sha256, ordre, cree_le
             FROM anomalie_photos
             WHERE entreprise_id = ? AND anomalie_id = ?
             ORDER BY ordre ASC, cree_le ASC',
            [$this->entreprise(), $anomalieId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findPhoto(string $photoId): ?array
    {
        return $this->fetchOne(
            'SELECT ap.*, a.conducteur_id, a.vehicule_id
             FROM anomalie_photos ap
             INNER JOIN anomalies a ON a.id = ap.anomalie_id AND a.entreprise_id = ap.entreprise_id
             WHERE ap.entreprise_id = ? AND ap.id = ?',
            [$this->entreprise(), $photoId]
        );
    }

    /** @return array<string, mixed> */
    public function addMessage(string $anomalieId, string $auteurId, string $message): array
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO anomalie_messages (id, entreprise_id, anomalie_id, auteur_id, message)
             VALUES (?, ?, ?, ?, ?)',
            [$id, $this->entreprise(), $anomalieId, $auteurId, $message]
        );

        return $this->fetchOne(
            'SELECT m.*, u.prenom AS auteur_prenom, u.nom AS auteur_nom
             FROM anomalie_messages m
             LEFT JOIN utilisateurs u ON u.id = m.auteur_id AND u.entreprise_id = m.entreprise_id
             WHERE m.entreprise_id = ? AND m.id = ?',
            [$this->entreprise(), $id]
        ) ?? [];
    }

    /** @return list<array<string, mixed>> */
    public function listMessages(string $anomalieId): array
    {
        return $this->fetchAll(
            'SELECT m.*, u.prenom AS auteur_prenom, u.nom AS auteur_nom
             FROM anomalie_messages m
             LEFT JOIN utilisateurs u ON u.id = m.auteur_id AND u.entreprise_id = m.entreprise_id
             WHERE m.entreprise_id = ? AND m.anomalie_id = ?
             ORDER BY m.cree_le ASC',
            [$this->entreprise(), $anomalieId]
        );
    }

    public function prendreEnCharge(string $id, string $gestionnaireId): int
    {
        return $this->run(
            "UPDATE anomalies
             SET statut = 'prise_en_charge',
                 pris_en_charge_par = COALESCE(pris_en_charge_par, ?),
                 pris_en_charge_le = COALESCE(pris_en_charge_le, NOW())
             WHERE entreprise_id = ? AND id = ? AND statut = 'envoyee'",
            [$gestionnaireId, $this->entreprise(), $id]
        )->rowCount();
    }

    public function regler(
        string $id,
        string $gestionnaireId,
        ?string $dateReglement,
        ?int $kmReglement,
        ?string $note,
        ?string $depenseId
    ): int {
        return $this->run(
            "UPDATE anomalies
             SET statut = 'reglee',
                 pris_en_charge_par = COALESCE(pris_en_charge_par, ?),
                 pris_en_charge_le = COALESCE(pris_en_charge_le, NOW()),
                 reglee_par = ?,
                 reglee_le = NOW(),
                 date_reglement = ?,
                 km_reglement = ?,
                 note_reglement = ?,
                 depense_id = COALESCE(?, depense_id)
             WHERE entreprise_id = ? AND id = ? AND statut <> 'reglee'",
            [
                $gestionnaireId,
                $gestionnaireId,
                $dateReglement,
                $kmReglement,
                $note,
                $depenseId,
                $this->entreprise(),
                $id,
            ]
        )->rowCount();
    }

    /** @return list<array<string, mixed>> */
    public function list(?string $statut = null, ?string $vehiculeId = null, ?string $conducteurId = null, int $limite = 100): array
    {
        $sql = self::SELECT_BASE . ' WHERE a.entreprise_id = ?';
        $params = [$this->entreprise()];

        if ($statut === 'ouvertes') {
            $sql .= " AND a.statut IN ('envoyee', 'prise_en_charge')";
        } elseif ($statut !== null && in_array($statut, self::STATUTS, true)) {
            $sql .= ' AND a.statut = ?';
            $params[] = $statut;
        }
        if ($vehiculeId !== null) {
            $sql .= ' AND a.vehicule_id = ?';
            $params[] = $vehiculeId;
        }
        if ($conducteurId !== null) {
            $sql .= ' AND a.conducteur_id = ?';
            $params[] = $conducteurId;
        }

        $sql .= " ORDER BY CASE WHEN a.statut <> 'reglee' AND a.gravite = 'non' THEN 0 WHEN a.statut <> 'reglee' AND a.gravite = 'a_voir_vite' THEN 1 WHEN a.statut <> 'reglee' THEN 2 ELSE 3 END, a.cree_le DESC"
            . ' LIMIT ' . max(1, min($limite, 200));

        return $this->fetchAll($sql, $params);
    }

    public function countOuvertes(): int
    {
        $row = $this->fetchOne(
            "SELECT COUNT(*) AS n
             FROM anomalies a
             INNER JOIN vehicules v ON v.id = a.vehicule_id AND v.entreprise_id = a.entreprise_id
             WHERE a.entreprise_id = ? AND a.statut IN ('envoyee', 'prise_en_charge') AND v.archive_le IS NULL",
            [$this->entreprise()]
        );

        return (int) ($row['n'] ?? 0);
    }

    public function countAujourdhui(string $dateYmd): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n FROM anomalies WHERE entreprise_id = ? AND DATE(cree_le) = ?',
            [$this->entreprise(), $dateYmd]
        );

        return (int) ($row['n'] ?? 0);
    }
}
