<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Sinistres, étapes de suivi et fichiers (photos, constat recto/verso, factures, courriers).
 * Cloisonné par entreprise_id issu de la session sur chaque requête.
 */
final class SinistresRepository extends Repository
{
    public const TYPES = ['accrochage', 'collision', 'bris_de_glace', 'vol', 'vandalisme', 'autre'];
    public const RESPONSABILITES = ['a_determiner', 'non_responsable', 'partagee', 'responsable'];
    public const STATUTS = ['declare', 'chez_assureur', 'clos'];
    public const CATEGORIES_FICHIERS = ['photo', 'constat_recto', 'constat_verso', 'facture', 'courrier', 'autre'];

    private const SELECT_BASE = 'SELECT s.*,
            v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.pays_plaque AS v_pays_plaque, v.departement AS v_departement,
            c.prenom AS c_prenom, c.nom AS c_nom, c.email AS c_email,
            d.prenom AS d_prenom, d.nom AS d_nom,
            (SELECT COUNT(*) FROM sinistre_fichiers sf WHERE sf.sinistre_id = s.id AND sf.entreprise_id = s.entreprise_id AND sf.categorie = "photo") AS nb_photos,
            (SELECT COUNT(*) FROM sinistre_fichiers sf WHERE sf.sinistre_id = s.id AND sf.entreprise_id = s.entreprise_id AND sf.categorie IN ("constat_recto","constat_verso")) AS nb_constat
        FROM sinistres s
        INNER JOIN vehicules v ON v.id = s.vehicule_id AND v.entreprise_id = s.entreprise_id
        LEFT JOIN utilisateurs c ON c.id = s.conducteur_id AND c.entreprise_id = s.entreprise_id
        LEFT JOIN utilisateurs d ON d.id = s.declare_par AND d.entreprise_id = s.entreprise_id';

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE s.entreprise_id = ? AND s.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByClientId(string $clientId): ?array
    {
        return $this->fetchOne(
            self::SELECT_BASE . ' WHERE s.entreprise_id = ? AND s.client_id = ? LIMIT 1',
            [$this->entreprise(), $clientId]
        );
    }

    /**
     * @param array<string, mixed> $filtres
     * @return list<array<string, mixed>>
     */
    public function list(array $filtres = []): array
    {
        $sql = self::SELECT_BASE . ' WHERE s.entreprise_id = ?';
        $params = [$this->entreprise()];

        if (!empty($filtres['statut'])) {
            $st = (string) $filtres['statut'];
            if ($st === 'en_cours') {
                $sql .= " AND s.statut IN ('declare','chez_assureur')";
            } elseif (in_array($st, self::STATUTS, true)) {
                $sql .= ' AND s.statut = ?';
                $params[] = $st;
            }
        }
        if (!empty($filtres['vehicule_id'])) {
            $sql .= ' AND s.vehicule_id = ?';
            $params[] = (string) $filtres['vehicule_id'];
        }
        if (!empty($filtres['conducteur_id'])) {
            $sql .= ' AND s.conducteur_id = ?';
            $params[] = (string) $filtres['conducteur_id'];
        }
        if (!empty($filtres['recherche'])) {
            $q = '%' . mb_strtolower(trim((string) $filtres['recherche']), 'UTF-8') . '%';
            $sql .= ' AND (
                LOWER(COALESCE(s.titre, "")) LIKE ?
                OR LOWER(COALESCE(s.lieu, "")) LIKE ?
                OR LOWER(COALESCE(s.numero_dossier, "")) LIKE ?
                OR LOWER(v.plaque) LIKE ?
                OR LOWER(v.marque) LIKE ?
                OR LOWER(v.modele) LIKE ?
                OR LOWER(CONCAT(COALESCE(c.prenom, ""), " ", COALESCE(c.nom, ""))) LIKE ?
            )';
            for ($i = 0; $i < 7; $i++) {
                $params[] = $q;
            }
        }

        $sql .= ' ORDER BY s.date_sinistre DESC, s.cree_le DESC LIMIT 200';

        return $this->fetchAll($sql, $params);
    }

    /** @return list<array<string, mixed>> */
    public function listPourConducteur(string $conducteurId): array
    {
        return $this->fetchAll(
            self::SELECT_BASE . ' WHERE s.entreprise_id = ? AND (s.conducteur_id = ? OR s.declare_par = ?)
             ORDER BY s.date_sinistre DESC, s.cree_le DESC LIMIT 100',
            [$this->entreprise(), $conducteurId, $conducteurId]
        );
    }

    /** @return array{declare: int, chez_assureur: int, en_cours: int, clos: int, total: int} */
    public function compteurs(): array
    {
        $rows = $this->fetchAll(
            'SELECT statut, COUNT(*) AS nb FROM sinistres WHERE entreprise_id = ? GROUP BY statut',
            [$this->entreprise()]
        );
        $res = ['declare' => 0, 'chez_assureur' => 0, 'en_cours' => 0, 'clos' => 0, 'total' => 0];
        foreach ($rows as $r) {
            $st = (string) $r['statut'];
            $nb = (int) $r['nb'];
            if (array_key_exists($st, $res)) {
                $res[$st] = $nb;
            }
            $res['total'] += $nb;
        }
        $res['en_cours'] = $res['declare'] + $res['chez_assureur'];

        return $res;
    }

    /** @return array{nb: int, montantCentimes: int} */
    public function totauxAnnee(int $annee): array
    {
        $debut = sprintf('%04d-01-01 00:00:00', $annee);
        $fin = sprintf('%04d-12-31 23:59:59', $annee);
        $r = $this->fetchOne(
            'SELECT COUNT(*) AS nb,
                    COALESCE(SUM(COALESCE(reste_a_charge_centimes, cout_reparations_centimes, devis_centimes, 0)), 0) AS montant
             FROM sinistres
             WHERE entreprise_id = ? AND date_sinistre BETWEEN ? AND ?',
            [$this->entreprise(), $debut, $fin]
        );

        return [
            'nb' => (int) ($r['nb'] ?? 0),
            'montantCentimes' => (int) ($r['montant'] ?? 0),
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
            'INSERT INTO sinistres (
                id, entreprise_id, vehicule_id, conducteur_id, declare_par, declare_par_role,
                type, titre, date_sinistre, lieu, compteur, autre_vehicule, tiers_info,
                blesses, responsabilite, description, statut, franchise_centimes, devis_centimes, client_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                (string) $data['vehicule_id'],
                $data['conducteur_id'] ?? null,
                $data['declare_par'] ?? null,
                (string) ($data['declare_par_role'] ?? 'gestionnaire'),
                (string) $data['type'],
                $data['titre'] ?? null,
                (string) $data['date_sinistre'],
                $data['lieu'] ?? null,
                isset($data['compteur']) ? (int) $data['compteur'] : null,
                !empty($data['autre_vehicule']) ? 1 : 0,
                $data['tiers_info'] ?? null,
                !empty($data['blesses']) ? 1 : 0,
                (string) ($data['responsabilite'] ?? 'a_determiner'),
                $data['description'] ?? null,
                'declare',
                isset($data['franchise_centimes']) ? (int) $data['franchise_centimes'] : null,
                isset($data['devis_centimes']) ? (int) $data['devis_centimes'] : null,
                $data['client_id'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    public function declarerAssureur(string $id, string $dateDeclaration, ?string $numeroDossier): void
    {
        $this->run(
            'UPDATE sinistres
             SET statut = "chez_assureur", declare_assureur_le = ?, numero_dossier = ?
             WHERE entreprise_id = ? AND id = ?',
            [$dateDeclaration, $numeroDossier, $this->entreprise(), $id]
        );
    }

    /** Complète un sinistre après sa déclaration : tiers, description et devis du garage. */
    public function completer(string $id, ?string $tiersInfo, ?string $description, ?int $devisCentimes): void
    {
        $this->run(
            'UPDATE sinistres
             SET tiers_info = ?, description = ?, devis_centimes = ?
             WHERE entreprise_id = ? AND id = ?',
            [$tiersInfo, $description, $devisCentimes, $this->entreprise(), $id]
        );
    }

    /** @param array<string, mixed> $data */
    public function clore(string $id, array $data): void
    {
        $this->run(
            'UPDATE sinistres
             SET statut = "clos",
                 cout_reparations_centimes = ?,
                 remboursement_centimes = ?,
                 franchise_centimes = ?,
                 reste_a_charge_centimes = ?,
                 cloture_le = ?,
                 depense_id = COALESCE(?, depense_id)
             WHERE entreprise_id = ? AND id = ?',
            [
                (int) $data['cout_reparations_centimes'],
                (int) $data['remboursement_centimes'],
                isset($data['franchise_centimes']) ? (int) $data['franchise_centimes'] : null,
                (int) $data['reste_a_charge_centimes'],
                (string) $data['cloture_le'],
                $data['depense_id'] ?? null,
                $this->entreprise(),
                $id,
            ]
        );
    }

    /** @param array<string, mixed> $data */
    public function addEtape(array $data): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO sinistre_etapes (id, entreprise_id, sinistre_id, libelle, date_etape, note, statut, auteur_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                (string) $data['sinistre_id'],
                (string) $data['libelle'],
                (string) $data['date_etape'],
                $data['note'] ?? null,
                (string) ($data['statut'] ?? 'fait'),
                $data['auteur_id'] ?? null,
            ]
        );

        return $id;
    }

    /** @return list<array<string, mixed>> */
    public function listEtapes(string $sinistreId): array
    {
        return $this->fetchAll(
            'SELECT e.*, u.prenom AS auteur_prenom, u.nom AS auteur_nom
             FROM sinistre_etapes e
             LEFT JOIN utilisateurs u ON u.id = e.auteur_id AND u.entreprise_id = e.entreprise_id
             WHERE e.entreprise_id = ? AND e.sinistre_id = ?
             ORDER BY e.date_etape ASC, e.cree_le ASC',
            [$this->entreprise(), $sinistreId]
        );
    }

    /** @param array<string, mixed> $data */
    public function addFichier(array $data): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO sinistre_fichiers (
                id, entreprise_id, sinistre_id, etape_id, categorie, nom_affiche,
                chemin_stockage, chemin_miniature, mime, taille, sha256, ordre, cree_par
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                (string) $data['sinistre_id'],
                $data['etape_id'] ?? null,
                (string) ($data['categorie'] ?? 'photo'),
                (string) $data['nom_affiche'],
                (string) $data['chemin_stockage'],
                $data['chemin_miniature'] ?? null,
                (string) $data['mime'],
                (int) $data['taille'],
                (string) $data['sha256'],
                (int) ($data['ordre'] ?? 1),
                $data['cree_par'] ?? null,
            ]
        );

        return $id;
    }

    /** @return list<array<string, mixed>> */
    public function listFichiers(string $sinistreId): array
    {
        return $this->fetchAll(
            'SELECT id, sinistre_id, etape_id, categorie, nom_affiche, mime, taille, ordre, cree_le,
                    (chemin_miniature IS NOT NULL) AS a_miniature
             FROM sinistre_fichiers
             WHERE entreprise_id = ? AND sinistre_id = ?
             ORDER BY categorie ASC, ordre ASC, cree_le ASC',
            [$this->entreprise(), $sinistreId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findFichier(string $fichierId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM sinistre_fichiers WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $fichierId]
        );
    }

    public function countPhotos(string $sinistreId): int
    {
        $r = $this->fetchOne(
            'SELECT COUNT(*) AS nb FROM sinistre_fichiers WHERE entreprise_id = ? AND sinistre_id = ? AND categorie = "photo"',
            [$this->entreprise(), $sinistreId]
        );

        return (int) ($r['nb'] ?? 0);
    }

    /**
     * Sinistres non encore déclarés à l'assureur et créés avant $avantDateTime (rappel le lendemain).
     *
     * @return list<array<string, mixed>>
     */
    public function listNonDeclaresAvant(string $avantDateTime): array
    {
        return $this->fetchAll(
            self::SELECT_BASE . " WHERE s.entreprise_id = ? AND s.statut = 'declare' AND s.cree_le <= ?
             ORDER BY s.date_sinistre ASC",
            [$this->entreprise(), $avantDateTime]
        );
    }
}
