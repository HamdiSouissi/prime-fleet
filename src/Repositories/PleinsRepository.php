<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Pleins de carburant saisis par les conducteurs ou gestionnaires.
 * Toujours cloisonné par entreprise_id issu de la session.
 */
final class PleinsRepository extends Repository
{
    public const CARBURANTS = ['gazole', 'essence', 'electrique'];

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT p.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    u.prenom AS c_prenom, u.nom AS c_nom,
                    f.statut AS facture_statut
             FROM pleins p
             INNER JOIN vehicules v ON v.id = p.vehicule_id AND v.entreprise_id = p.entreprise_id
             LEFT JOIN utilisateurs u ON u.id = p.conducteur_id AND u.entreprise_id = p.entreprise_id
             LEFT JOIN factures f ON f.id = p.facture_id AND f.entreprise_id = p.entreprise_id
             WHERE p.entreprise_id = ? AND p.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByClientId(string $clientId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM pleins WHERE entreprise_id = ? AND client_id = ? LIMIT 1',
            [$this->entreprise(), $clientId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findByFactureId(string $factureId): ?array
    {
        return $this->fetchOne(
            'SELECT * FROM pleins WHERE entreprise_id = ? AND facture_id = ? LIMIT 1',
            [$this->entreprise(), $factureId]
        );
    }

    /** Dernier plein avec compteur connu pour ce véhicule (calcul consommation L/100 km). @return array<string, mixed>|null */
    public function dernierAvecCompteur(string $vehiculeId, string $avantDate): ?array
    {
        return $this->fetchOne(
            'SELECT id, compteur, plein_le
             FROM pleins
             WHERE entreprise_id = ? AND vehicule_id = ? AND compteur IS NOT NULL AND plein_le <= ?
             ORDER BY plein_le DESC, cree_le DESC
             LIMIT 1',
            [$this->entreprise(), $vehiculeId, $avantDate]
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
            'INSERT INTO pleins (
                id, entreprise_id, vehicule_id, conducteur_id, carburant, litres, montant_centimes,
                compteur, conso_l_100, station, plein_le, facture_id, depense_id, releve_km_id,
                client_id, cree_par
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['vehicule_id'],
                $data['conducteur_id'] ?? null,
                $data['carburant'] ?? 'gazole',
                $data['litres'],
                (int) $data['montant_centimes'],
                isset($data['compteur']) ? (int) $data['compteur'] : null,
                $data['conso_l_100'] ?? null,
                $data['station'] ?? null,
                $data['plein_le'],
                $data['facture_id'] ?? null,
                $data['depense_id'] ?? null,
                $data['releve_km_id'] ?? null,
                $data['client_id'] ?? null,
                $data['cree_par'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    public function lierFacture(string $id, string $factureId): int
    {
        return $this->run(
            'UPDATE pleins SET facture_id = ? WHERE entreprise_id = ? AND id = ?',
            [$factureId, $this->entreprise(), $id]
        )->rowCount();
    }

    /** @return list<array<string, mixed>> */
    public function listPourVehicule(string $vehiculeId, int $limite = 100): array
    {
        return $this->fetchAll(
            'SELECT p.*, u.prenom AS c_prenom, u.nom AS c_nom, f.statut AS facture_statut
             FROM pleins p
             LEFT JOIN utilisateurs u ON u.id = p.conducteur_id AND u.entreprise_id = p.entreprise_id
             LEFT JOIN factures f ON f.id = p.facture_id AND f.entreprise_id = p.entreprise_id
             WHERE p.entreprise_id = ? AND p.vehicule_id = ?
             ORDER BY p.plein_le DESC, p.cree_le DESC
             LIMIT ' . max(1, min($limite, 300)),
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function listPourConducteur(string $conducteurId, int $limite = 100): array
    {
        return $this->fetchAll(
            'SELECT p.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    f.statut AS facture_statut
             FROM pleins p
             INNER JOIN vehicules v ON v.id = p.vehicule_id AND v.entreprise_id = p.entreprise_id
             LEFT JOIN factures f ON f.id = p.facture_id AND f.entreprise_id = p.entreprise_id
             WHERE p.entreprise_id = ? AND p.conducteur_id = ?
             ORDER BY p.plein_le DESC, p.cree_le DESC
             LIMIT ' . max(1, min($limite, 300)),
            [$this->entreprise(), $conducteurId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function listDuJour(string $dateYmd, int $limite = 50): array
    {
        return $this->fetchAll(
            'SELECT p.*, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                    u.prenom AS c_prenom, u.nom AS c_nom, f.statut AS facture_statut
             FROM pleins p
             INNER JOIN vehicules v ON v.id = p.vehicule_id AND v.entreprise_id = p.entreprise_id
             LEFT JOIN utilisateurs u ON u.id = p.conducteur_id AND u.entreprise_id = p.entreprise_id
             LEFT JOIN factures f ON f.id = p.facture_id AND f.entreprise_id = p.entreprise_id
             WHERE p.entreprise_id = ? AND DATE(p.plein_le) = ?
             ORDER BY p.plein_le DESC
             LIMIT ' . max(1, min($limite, 200)),
            [$this->entreprise(), $dateYmd]
        );
    }

    public function countDepuis(string $dateDebutYmd): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n FROM pleins WHERE entreprise_id = ? AND plein_le >= ?',
            [$this->entreprise(), $dateDebutYmd . ' 00:00:00']
        );

        return (int) ($row['n'] ?? 0);
    }

    /** @return array{nbPleins: int, totalCentimes: int, consoMoyenne: ?float} */
    public function statsMoisFlotte(string $moisYm): array
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n, COALESCE(SUM(montant_centimes), 0) AS total, AVG(conso_l_100) AS conso
             FROM pleins
             WHERE entreprise_id = ? AND plein_le >= ? AND plein_le < ?',
            [$this->entreprise(), $debut, $fin]
        );

        return [
            'nbPleins' => (int) ($row['n'] ?? 0),
            'totalCentimes' => (int) ($row['total'] ?? 0),
            'consoMoyenne' => isset($row['conso']) && $row['conso'] !== null ? round((float) $row['conso'], 1) : null,
        ];
    }

    /** @return array{nbPleins: int, consoMoyenne: ?float} */
    public function statsMoisVehicule(string $vehiculeId, string $moisYm): array
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n, AVG(conso_l_100) AS conso
             FROM pleins
             WHERE entreprise_id = ? AND vehicule_id = ? AND plein_le >= ? AND plein_le < ?',
            [$this->entreprise(), $vehiculeId, $debut, $fin]
        );

        return [
            'nbPleins' => (int) ($row['n'] ?? 0),
            'consoMoyenne' => isset($row['conso']) && $row['conso'] !== null ? round((float) $row['conso'], 1) : null,
        ];
    }

    public function countMoisConducteur(string $conducteurId, string $moisYm): int
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n FROM pleins
             WHERE entreprise_id = ? AND conducteur_id = ? AND plein_le >= ? AND plein_le < ?',
            [$this->entreprise(), $conducteurId, $debut, $fin]
        );

        return (int) ($row['n'] ?? 0);
    }
}
