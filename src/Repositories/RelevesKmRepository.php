<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Relevés kilométriques (conducteur, gestionnaire, plein, facture).
 * Toujours cloisonné par entreprise_id issu de la session.
 */
final class RelevesKmRepository extends Repository
{
    public const SOURCES = ['conducteur', 'gestionnaire', 'plein', 'facture'];
    public const STATUTS = ['ok', 'a_verifier', 'corrige', 'compteur_change'];

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT r.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.kilometrage AS v_km,
                    u.prenom AS c_prenom, u.nom AS c_nom
             FROM releves_km r
             INNER JOIN vehicules v ON v.id = r.vehicule_id AND v.entreprise_id = r.entreprise_id
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByClientId(string $clientId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM releves_km WHERE entreprise_id = ? AND client_id = ? LIMIT 1',
            [$this->entreprise(), $clientId]
        );
    }

    /** Dernier relevé valide (non « a_verifier ») d'un véhicule. @return array<string, mixed>|null */
    public function dernierValidePourVehicule(string $vehiculeId): ?array
    {
        return $this->fetchOne(
            "SELECT r.*, u.prenom AS c_prenom, u.nom AS c_nom
             FROM releves_km r
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.vehicule_id = ?
               AND r.statut IN ('ok', 'corrige', 'compteur_change')
             ORDER BY r.releve_le DESC, r.cree_le DESC
             LIMIT 1",
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** Dernier relevé (tout statut) saisi par un conducteur. @return array<string, mixed>|null */
    public function dernierPourConducteur(string $conducteurId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM releves_km
             WHERE entreprise_id = ? AND conducteur_id = ?
             ORDER BY releve_le DESC, cree_le DESC
             LIMIT 1',
            [$this->entreprise(), $conducteurId]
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
            'INSERT INTO releves_km (
                id, entreprise_id, vehicule_id, conducteur_id, valeur, valeur_precedente,
                releve_le, source, statut, photo_chemin, photo_miniature, photo_mime,
                photo_taille, photo_sha256, client_id, cree_par
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['vehicule_id'],
                $data['conducteur_id'] ?? null,
                (int) $data['valeur'],
                isset($data['valeur_precedente']) ? (int) $data['valeur_precedente'] : null,
                $data['releve_le'],
                $data['source'] ?? 'conducteur',
                $data['statut'] ?? 'ok',
                $data['photo_chemin'] ?? null,
                $data['photo_miniature'] ?? null,
                $data['photo_mime'] ?? null,
                isset($data['photo_taille']) ? (int) $data['photo_taille'] : null,
                $data['photo_sha256'] ?? null,
                $data['client_id'] ?? null,
                $data['cree_par'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    /** Corrige ou valide un relevé « a_verifier » (corrige ou compteur_change). */
    public function corriger(string $id, string $statut, ?int $valeurCorrigee, string $corrigePar): int
    {
        return $this->run(
            "UPDATE releves_km
             SET statut = ?, valeur_corrigee = ?, corrige_par = ?, corrige_le = NOW()
             WHERE entreprise_id = ? AND id = ? AND statut = 'a_verifier'",
            [$statut, $valeurCorrigee, $corrigePar, $this->entreprise(), $id]
        )->rowCount();
    }

    /** @return list<array<string, mixed>> */
    public function listAVerifier(int $limite = 50): array
    {
        return $this->fetchAll(
            "SELECT r.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque, v.kilometrage AS v_km,
                    u.prenom AS c_prenom, u.nom AS c_nom
             FROM releves_km r
             INNER JOIN vehicules v ON v.id = r.vehicule_id AND v.entreprise_id = r.entreprise_id
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.statut = 'a_verifier' AND v.archive_le IS NULL
             ORDER BY r.releve_le DESC
             LIMIT " . max(1, min($limite, 200)),
            [$this->entreprise()]
        );
    }

    public function countAVerifier(): int
    {
        $row = $this->fetchOne(
            "SELECT COUNT(*) AS n
             FROM releves_km r
             INNER JOIN vehicules v ON v.id = r.vehicule_id AND v.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.statut = 'a_verifier' AND v.archive_le IS NULL",
            [$this->entreprise()]
        );

        return (int) ($row['n'] ?? 0);
    }

    /** @return list<array<string, mixed>> */
    public function listPourVehicule(string $vehiculeId, int $limite = 100): array
    {
        return $this->fetchAll(
            'SELECT r.*, u.prenom AS c_prenom, u.nom AS c_nom
             FROM releves_km r
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.vehicule_id = ?
             ORDER BY r.releve_le DESC, r.cree_le DESC
             LIMIT ' . max(1, min($limite, 300)),
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function listPourConducteur(string $conducteurId, int $limite = 100): array
    {
        return $this->fetchAll(
            'SELECT r.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque
             FROM releves_km r
             INNER JOIN vehicules v ON v.id = r.vehicule_id AND v.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.conducteur_id = ?
             ORDER BY r.releve_le DESC, r.cree_le DESC
             LIMIT ' . max(1, min($limite, 300)),
            [$this->entreprise(), $conducteurId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function listDuJour(string $dateYmd, int $limite = 50): array
    {
        return $this->fetchAll(
            "SELECT r.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    u.prenom AS c_prenom, u.nom AS c_nom
             FROM releves_km r
             INNER JOIN vehicules v ON v.id = r.vehicule_id AND v.entreprise_id = r.entreprise_id
             LEFT JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND DATE(r.releve_le) = ? AND r.statut <> 'a_verifier'
             ORDER BY r.releve_le DESC
             LIMIT " . max(1, min($limite, 200)),
            [$this->entreprise(), $dateYmd]
        );
    }

    /** Nombre de conducteurs distincts ayant saisi un relevé aujourd'hui. */
    public function conducteursAyantSaisiAujourdhui(string $dateYmd): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(DISTINCT conducteur_id) AS n
             FROM releves_km
             WHERE entreprise_id = ? AND conducteur_id IS NOT NULL AND DATE(releve_le) = ?',
            [$this->entreprise(), $dateYmd]
        );

        return (int) ($row['n'] ?? 0);
    }

    /**
     * Kilomètres parcourus par jour sur les N derniers jours pour un véhicule (graphique S12 / SM17).
     *
     * @return list<array{jour: string, km: int}>
     */
    public function kmParJourVehicule(string $vehiculeId, int $jours = 14): array
    {
        $jours = max(1, min($jours, 60));
        $debut = (new \DateTimeImmutable('today'))->modify('-' . ($jours - 1) . ' days')->format('Y-m-d');
        $rows = $this->fetchAll(
            "SELECT DATE(releve_le) AS jour,
                    SUM(GREATEST(0, CAST(COALESCE(valeur_corrigee, valeur) AS SIGNED) - CAST(COALESCE(valeur_precedente, COALESCE(valeur_corrigee, valeur)) AS SIGNED))) AS km
             FROM releves_km
             WHERE entreprise_id = ? AND vehicule_id = ?
               AND statut IN ('ok', 'corrige')
               AND DATE(releve_le) >= ?
             GROUP BY DATE(releve_le)
             ORDER BY jour ASC",
            [$this->entreprise(), $vehiculeId, $debut]
        );

        $parJour = [];
        foreach ($rows as $r) {
            $parJour[(string) $r['jour']] = (int) $r['km'];
        }

        $resultat = [];
        $cur = new \DateTimeImmutable($debut);
        for ($i = 0; $i < $jours; $i++) {
            $d = $cur->format('Y-m-d');
            $resultat[] = ['jour' => $d, 'km' => $parJour[$d] ?? 0];
            $cur = $cur->modify('+1 day');
        }

        return $resultat;
    }

    /** Kilomètres cumulés sur un mois (YYYY-MM) pour toute la flotte. */
    public function kmDuMoisFlotte(string $moisYm): int
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            "SELECT COALESCE(SUM(GREATEST(0, CAST(COALESCE(valeur_corrigee, valeur) AS SIGNED) - CAST(COALESCE(valeur_precedente, COALESCE(valeur_corrigee, valeur)) AS SIGNED))), 0) AS total
             FROM releves_km
             WHERE entreprise_id = ? AND statut IN ('ok', 'corrige')
               AND releve_le >= ? AND releve_le < ?",
            [$this->entreprise(), $debut, $fin]
        );

        return (int) ($row['total'] ?? 0);
    }

    /** @return array{km: int, nbReleves: int} */
    public function statsMoisConducteur(string $conducteurId, string $moisYm): array
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            "SELECT COUNT(*) AS n,
                    COALESCE(SUM(CASE WHEN statut IN ('ok', 'corrige')
                        THEN GREATEST(0, CAST(COALESCE(valeur_corrigee, valeur) AS SIGNED) - CAST(COALESCE(valeur_precedente, COALESCE(valeur_corrigee, valeur)) AS SIGNED))
                        ELSE 0 END), 0) AS km
             FROM releves_km
             WHERE entreprise_id = ? AND conducteur_id = ?
               AND releve_le >= ? AND releve_le < ?",
            [$this->entreprise(), $conducteurId, $debut, $fin]
        );

        return ['km' => (int) ($row['km'] ?? 0), 'nbReleves' => (int) ($row['n'] ?? 0)];
    }

    /** @return array{km: int, nbReleves: int} */
    public function statsMoisVehicule(string $vehiculeId, string $moisYm): array
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            "SELECT COUNT(*) AS n,
                    COALESCE(SUM(CASE WHEN statut IN ('ok', 'corrige')
                        THEN GREATEST(0, CAST(COALESCE(valeur_corrigee, valeur) AS SIGNED) - CAST(COALESCE(valeur_precedente, COALESCE(valeur_corrigee, valeur)) AS SIGNED))
                        ELSE 0 END), 0) AS km
             FROM releves_km
             WHERE entreprise_id = ? AND vehicule_id = ?
               AND releve_le >= ? AND releve_le < ?",
            [$this->entreprise(), $vehiculeId, $debut, $fin]
        );

        return ['km' => (int) ($row['km'] ?? 0), 'nbReleves' => (int) ($row['n'] ?? 0)];
    }

    /** Nombre de jours distincts avec saisie sur les 7 derniers jours pour un conducteur (S13 Régularité). */
    public function joursActifs7j(string $conducteurId): int
    {
        $debut = (new \DateTimeImmutable('today'))->modify('-6 days')->format('Y-m-d');
        $row = $this->fetchOne(
            'SELECT COUNT(DISTINCT DATE(releve_le)) AS n
             FROM releves_km
             WHERE entreprise_id = ? AND conducteur_id = ? AND DATE(releve_le) >= ?',
            [$this->entreprise(), $conducteurId, $debut]
        );

        return (int) ($row['n'] ?? 0);
    }

    /**
     * Conducteurs actifs avec véhicule affecté n'ayant saisi aucun relevé depuis au moins $jours jours.
     *
     * @return list<array<string, mixed>>
     */
    public function conducteursSansSaisieDepuis(int $jours): array
    {
        $jours = max(1, min($jours, 60));
        $seuil = (new \DateTimeImmutable('now'))->modify('-' . $jours . ' days')->format('Y-m-d H:i:s');

        return $this->fetchAll(
            "SELECT u.id AS conducteur_id, u.prenom, u.nom, u.email,
                    v.id AS vehicule_id, v.marque, v.modele, v.plaque, v.departement, v.kilometrage,
                    MAX(r.releve_le) AS dernier_releve,
                    a.debut AS affectation_debut
             FROM utilisateurs u
             INNER JOIN affectations a
               ON a.entreprise_id = u.entreprise_id AND a.conducteur_id = u.id AND a.fin IS NULL
             INNER JOIN vehicules v
               ON v.entreprise_id = u.entreprise_id AND v.id = a.vehicule_id AND v.archive_le IS NULL
             LEFT JOIN releves_km r
               ON r.entreprise_id = u.entreprise_id AND r.conducteur_id = u.id
             WHERE u.entreprise_id = ?
               AND u.role = 'conducteur'
               AND u.actif = 1
               AND u.disponibilite = 'active'
             GROUP BY u.id, u.prenom, u.nom, u.email, v.id, v.marque, v.modele, v.plaque, v.departement, v.kilometrage, a.debut
             HAVING (MAX(r.releve_le) IS NULL AND a.debut <= DATE(?))
                 OR MAX(r.releve_le) < ?
             ORDER BY u.prenom ASC, u.nom ASC",
            [$this->entreprise(), $seuil, $seuil]
        );
    }
}
