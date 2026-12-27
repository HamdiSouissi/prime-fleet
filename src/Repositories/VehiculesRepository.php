<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

use PrimeFleet\Security\Validator;

/**
 * Accès à la table vehicules (toujours cloisonné par entreprise_id issu de la session).
 */
final class VehiculesRepository extends Repository
{
    /**
     * Liste les véhicules non archivés avec leur conducteur actuel éventuel.
     *
     * @return list<array<string, mixed>>
     */
    public function listFiltered(?string $filtre = null, ?string $categorie = null, ?string $recherche = null): array
    {
        $sql = 'SELECT v.id, v.marque, v.modele, v.version, v.numero_serie, v.plaque, v.pays_plaque, v.departement,
                       v.categorie, v.energie, v.annee, v.puissance_ch, v.kilometrage,
                       v.date_releve_km, v.statut, v.archive_le, v.cree_le, v.mis_a_jour_le,
                       vp.id AS photo_id,
                       a.id AS affectation_id, a.debut AS affectation_debut,
                       u.id AS conducteur_id, u.prenom AS conducteur_prenom, u.nom AS conducteur_nom
                FROM vehicules v
                LEFT JOIN vehicules_photos vp
                  ON vp.entreprise_id = v.entreprise_id
                 AND vp.vehicule_id = v.id
                LEFT JOIN affectations a
                  ON a.entreprise_id = v.entreprise_id
                 AND a.vehicule_id = v.id
                 AND a.fin IS NULL
                LEFT JOIN utilisateurs u
                  ON u.entreprise_id = v.entreprise_id
                 AND u.id = a.conducteur_id
                WHERE v.entreprise_id = ? AND v.archive_le ' . ($filtre === 'archives' ? 'IS NOT NULL' : 'IS NULL');
        $params = [$this->entreprise()];

        if ($filtre === 'en_service') {
            $sql .= " AND v.statut = 'en_service'";
        } elseif ($filtre === 'en_atelier') {
            $sql .= " AND v.statut = 'en_atelier'";
        } elseif ($filtre === 'sans_conducteur') {
            $sql .= ' AND a.id IS NULL';
        } elseif ($filtre === 'anomalies_ouvertes') {
            $sql .= " AND EXISTS (SELECT 1 FROM anomalies an WHERE an.entreprise_id = v.entreprise_id AND an.vehicule_id = v.id AND an.statut IN ('envoyee', 'prise_en_charge'))";
        } elseif ($filtre === 'km_a_verifier') {
            $sql .= " AND EXISTS (SELECT 1 FROM releves_km rk WHERE rk.entreprise_id = v.entreprise_id AND rk.vehicule_id = v.id AND rk.statut = 'a_verifier')";
        } elseif ($filtre === 'sans_saisie') {
            $jours = (new ApplicationConducteurRepository($this->pdo, $this->entreprise()))->getReglages()['rappelKmJours'];
            $seuil = (new \DateTimeImmutable('now'))->modify('-' . $jours . ' days')->format('Y-m-d H:i:s');
            $sql .= " AND a.id IS NOT NULL AND u.actif = 1 AND u.disponibilite = 'active'
                      AND (
                        (NOT EXISTS (SELECT 1 FROM releves_km rk WHERE rk.entreprise_id = v.entreprise_id AND rk.vehicule_id = v.id) AND a.debut <= DATE(?))
                        OR (SELECT MAX(rk2.releve_le) FROM releves_km rk2 WHERE rk2.entreprise_id = v.entreprise_id AND rk2.vehicule_id = v.id) < ?
                      )";
            $params[] = $seuil;
            $params[] = $seuil;
        }

        if ($categorie !== null && $categorie !== '') {
            $sql .= ' AND v.categorie = ?';
            $params[] = $categorie;
        }

        if ($recherche !== null && trim($recherche) !== '') {
            $motif = '%' . trim($recherche) . '%';
            $canon = Validator::plaqueCanonique($recherche);
            if ($canon !== '') {
                $sql .= " AND (v.plaque LIKE ? OR v.plaque_canonique LIKE ? OR v.marque LIKE ? OR v.modele LIKE ? OR v.version LIKE ? OR CONCAT(COALESCE(u.prenom, ''), ' ', COALESCE(u.nom, '')) LIKE ?)";
                $params[] = $motif;
                $params[] = '%' . $canon . '%';
                $params[] = $motif;
                $params[] = $motif;
                $params[] = $motif;
                $params[] = $motif;
            } else {
                $sql .= " AND (v.plaque LIKE ? OR v.marque LIKE ? OR v.modele LIKE ? OR v.version LIKE ? OR CONCAT(COALESCE(u.prenom, ''), ' ', COALESCE(u.nom, '')) LIKE ?)";
                $params[] = $motif;
                $params[] = $motif;
                $params[] = $motif;
                $params[] = $motif;
                $params[] = $motif;
            }
        }

        $sql .= $filtre === 'archives'
            ? ' ORDER BY v.archive_le DESC, v.plaque ASC'
            : ' ORDER BY v.marque ASC, v.modele ASC, v.plaque ASC';

        return $this->fetchAll($sql, $params);
    }

    /**
     * Compteurs globaux des véhicules non archivés pour la barre latérale.
     *
     * @return array<string, int>
     */
    public function counts(): array
    {
        $row = $this->fetchOne(
            "SELECT
                COUNT(*) AS tous,
                SUM(CASE WHEN v.statut = 'en_service' THEN 1 ELSE 0 END) AS en_service,
                SUM(CASE WHEN v.statut = 'en_atelier' THEN 1 ELSE 0 END) AS en_atelier,
                SUM(CASE WHEN a.id IS NULL THEN 1 ELSE 0 END) AS sans_conducteur,
                SUM(CASE WHEN v.categorie = 'utilitaire' THEN 1 ELSE 0 END) AS utilitaire,
                SUM(CASE WHEN v.categorie = 'voiture' THEN 1 ELSE 0 END) AS voiture,
                SUM(CASE WHEN v.categorie = 'poids_lourd' THEN 1 ELSE 0 END) AS poids_lourd
             FROM vehicules v
             LEFT JOIN affectations a
               ON a.entreprise_id = v.entreprise_id
              AND a.vehicule_id = v.id
              AND a.fin IS NULL
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL",
            [$this->entreprise()]
        );

        $rappelJours = (new ApplicationConducteurRepository($this->pdo, $this->entreprise()))->getReglages()['rappelKmJours'];
        $seuilSansSaisie = (new \DateTimeImmutable('now'))->modify('-' . $rappelJours . ' days')->format('Y-m-d H:i:s');
        $surveillance = $this->fetchOne(
            "SELECT
                (SELECT COUNT(DISTINCT an.vehicule_id) FROM anomalies an
                  INNER JOIN vehicules v2 ON v2.id = an.vehicule_id AND v2.entreprise_id = an.entreprise_id
                  WHERE an.entreprise_id = ? AND an.statut IN ('envoyee', 'prise_en_charge') AND v2.archive_le IS NULL) AS anomalies_ouvertes,
                (SELECT COUNT(DISTINCT rk.vehicule_id) FROM releves_km rk
                  INNER JOIN vehicules v3 ON v3.id = rk.vehicule_id AND v3.entreprise_id = rk.entreprise_id
                  WHERE rk.entreprise_id = ? AND rk.statut = 'a_verifier' AND v3.archive_le IS NULL) AS km_a_verifier,
                (SELECT COUNT(*) FROM vehicules v4
                  INNER JOIN affectations a4 ON a4.entreprise_id = v4.entreprise_id AND a4.vehicule_id = v4.id AND a4.fin IS NULL
                  INNER JOIN utilisateurs u4 ON u4.entreprise_id = v4.entreprise_id AND u4.id = a4.conducteur_id AND u4.actif = 1 AND u4.disponibilite = 'active'
                  WHERE v4.entreprise_id = ? AND v4.archive_le IS NULL
                    AND (
                      (NOT EXISTS (SELECT 1 FROM releves_km rk4 WHERE rk4.entreprise_id = v4.entreprise_id AND rk4.vehicule_id = v4.id) AND a4.debut <= DATE(?))
                      OR (SELECT MAX(rk5.releve_le) FROM releves_km rk5 WHERE rk5.entreprise_id = v4.entreprise_id AND rk5.vehicule_id = v4.id) < ?
                    )) AS sans_saisie",
            [$this->entreprise(), $this->entreprise(), $this->entreprise(), $seuilSansSaisie, $seuilSansSaisie]
        );

        return [
            'tous' => (int) ($row['tous'] ?? 0),
            'en_service' => (int) ($row['en_service'] ?? 0),
            'en_atelier' => (int) ($row['en_atelier'] ?? 0),
            'sans_conducteur' => (int) ($row['sans_conducteur'] ?? 0),
            'utilitaire' => (int) ($row['utilitaire'] ?? 0),
            'voiture' => (int) ($row['voiture'] ?? 0),
            'poids_lourd' => (int) ($row['poids_lourd'] ?? 0),
            'archives' => (int) ($this->fetchOne(
                'SELECT COUNT(*) AS n FROM vehicules WHERE entreprise_id = ? AND archive_le IS NOT NULL',
                [$this->entreprise()]
            )['n'] ?? 0),
            'anomalies_ouvertes' => (int) ($surveillance['anomalies_ouvertes'] ?? 0),
            'km_a_verifier' => (int) ($surveillance['km_a_verifier'] ?? 0),
            'sans_saisie' => (int) ($surveillance['sans_saisie'] ?? 0),
            'rappel_km_jours' => $rappelJours,
        ];
    }

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT v.id, v.entreprise_id, v.marque, v.modele, v.version, v.numero_serie, v.plaque, v.pays_plaque, v.departement,
                    v.categorie, v.energie, v.annee, v.puissance_ch, v.kilometrage,
                    v.date_releve_km, v.statut, v.archive_le, v.cree_le, v.mis_a_jour_le,
                    vp.id AS photo_id
             FROM vehicules v
             LEFT JOIN vehicules_photos vp
               ON vp.entreprise_id = v.entreprise_id
              AND vp.vehicule_id = v.id
             WHERE v.entreprise_id = ? AND v.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** Recherche un véhicule par plaque canonique, y compris archivé. */
    /** @return array<string, mixed>|null */
    public function findByPlaque(string $plaque): ?array
    {
        $canon = Validator::plaqueCanonique($plaque);
        if ($canon === '') {
            return null;
        }

        return $this->fetchOne(
            'SELECT id, plaque, marque, modele, archive_le
             FROM vehicules
             WHERE entreprise_id = ? AND plaque_canonique = ?
             ORDER BY (archive_le IS NULL) DESC, archive_le DESC
             LIMIT 1',
            [$this->entreprise(), $canon]
        );
    }

    /** Verrouille un véhicule dans la transaction courante. */
    /** @return array<string, mixed>|null */
    public function findByIdForUpdate(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, marque, modele, version, numero_serie, plaque, pays_plaque, departement,
                    categorie, energie, annee, puissance_ch, kilometrage,
                    date_releve_km, statut, archive_le, cree_le, mis_a_jour_le
             FROM vehicules
             WHERE entreprise_id = ? AND id = ?
             FOR UPDATE',
            [$this->entreprise(), $id]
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
            'INSERT INTO vehicules (
                id, entreprise_id, marque, modele, version, numero_serie, plaque, pays_plaque, departement,
                categorie, energie, annee, puissance_ch, kilometrage, km_initial, date_km_initial, date_releve_km, statut
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['marque'],
                $data['modele'],
                $data['version'] ?? null,
                $data['numero_serie'] ?? null,
                $data['plaque'],
                $data['pays_plaque'] ?? 'FR',
                $data['departement'] ?? null,
                $data['categorie'] ?? 'utilitaire',
                $data['energie'] ?? 'diesel',
                $data['annee'] ?? null,
                $data['puissance_ch'] ?? null,
                $data['kilometrage'] ?? 0,
                $data['kilometrage'] ?? 0,
                date('Y-m-d'),
                $data['date_releve_km'] ?? null,
                $data['statut'] ?? 'en_service',
            ]
        );

        return $this->findById($id) ?? [];
    }

    /** @param array<string, mixed> $data */
    public function update(string $id, array $data): int
    {
        $statement = $this->run(
            'UPDATE vehicules
             SET marque = ?, modele = ?, version = ?, numero_serie = ?, plaque = ?, pays_plaque = ?, departement = ?,
                 categorie = ?, energie = ?, annee = ?, puissance_ch = ?,
                 kilometrage = ?, date_releve_km = ?, statut = ?
             WHERE entreprise_id = ? AND id = ? AND archive_le IS NULL',
            [
                $data['marque'],
                $data['modele'],
                $data['version'] ?? null,
                $data['numero_serie'] ?? null,
                $data['plaque'],
                $data['pays_plaque'] ?? 'FR',
                $data['departement'] ?? null,
                $data['categorie'] ?? 'utilitaire',
                $data['energie'] ?? 'diesel',
                $data['annee'] ?? null,
                $data['puissance_ch'] ?? null,
                $data['kilometrage'] ?? 0,
                $data['date_releve_km'] ?? null,
                $data['statut'] ?? 'en_service',
                $this->entreprise(),
                $id,
            ]
        );

        return $statement->rowCount();
    }

    /** Restaure un véhicule archivé : retour « en service », sans conducteur. */
    public function restaurer(string $id): int
    {
        $statement = $this->run(
            "UPDATE vehicules SET archive_le = NULL, statut = 'en_service'
             WHERE entreprise_id = ? AND id = ? AND archive_le IS NOT NULL",
            [$this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    /** Véhicule non archivé portant cette plaque canonique (hors $sauf). @return array<string, mixed>|null */
    public function findActifParPlaque(string $plaque, ?string $sauf = null): ?array
    {
        $canon = Validator::plaqueCanonique($plaque);
        if ($canon === '') {
            return null;
        }

        return $this->fetchOne(
            'SELECT id, plaque, marque, modele, cree_le FROM vehicules
             WHERE entreprise_id = ? AND plaque_canonique = ? AND archive_le IS NULL AND id <> ? LIMIT 1',
            [$this->entreprise(), $canon, $sauf ?? '']
        );
    }

    public function archive(string $id): int
    {
        $statement = $this->run(
            'UPDATE vehicules SET archive_le = NOW() WHERE entreprise_id = ? AND id = ? AND archive_le IS NULL',
            [$this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function countActive(): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS total FROM vehicules WHERE entreprise_id = ? AND archive_le IS NULL',
            [$this->entreprise()]
        );

        return (int) ($row['total'] ?? 0);
    }

    /**
     * Liste les véhicules actifs n'ayant actuellement aucun conducteur affecté.
     *
     * @return list<array<string, mixed>>
     */
    public function listSansConducteur(): array
    {
        return $this->fetchAll(
            'SELECT v.id, v.marque, v.modele, v.version, v.plaque, v.pays_plaque, v.departement, v.categorie, v.statut
             FROM vehicules v
             LEFT JOIN affectations a
               ON a.entreprise_id = v.entreprise_id
              AND a.vehicule_id = v.id
              AND a.fin IS NULL
             WHERE v.entreprise_id = ? AND v.archive_le IS NULL AND a.id IS NULL
             ORDER BY v.marque ASC, v.modele ASC, v.plaque ASC',
            [$this->entreprise()]
        );
    }

    /**
     * Retourne le véhicule actuellement affecté à un conducteur (pour M17 / vehicules.mine).
     *
     * @return array<string, mixed>|null
     */
    public function findActiveForConducteur(string $conducteurId): ?array
    {
        return $this->fetchOne(
            'SELECT v.id, v.marque, v.modele, v.version, v.numero_serie, v.plaque, v.pays_plaque, v.departement,
                    v.categorie, v.energie, v.annee, v.puissance_ch, v.kilometrage,
                    v.date_releve_km, v.statut, a.id AS affectation_id, a.debut AS affectation_debut
             FROM affectations a
             INNER JOIN vehicules v
                ON v.entreprise_id = a.entreprise_id
               AND v.id = a.vehicule_id
             WHERE a.entreprise_id = ?
               AND a.conducteur_id = ?
               AND a.fin IS NULL
               AND v.archive_le IS NULL
             LIMIT 1',
            [$this->entreprise(), $conducteurId]
        );
    }
}
