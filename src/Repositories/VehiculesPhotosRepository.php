<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

use PrimeFleet\Services\DocumentStorageService;

/**
 * Accès à la table vehicules_photos (toujours cloisonné par entreprise_id issu de la session).
 */
final class VehiculesPhotosRepository extends Repository
{
    /**
     * Crée une photo en attente (vehicule_id NULL) pour l'utilisateur courant.
     *
     * @return array<string, mixed>
     */
    public function creer(string $cheminStockage, ?string $cheminMiniature, string $mime, string $creePar): array
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO vehicules_photos (id, entreprise_id, vehicule_id, chemin_stockage, chemin_miniature, mime, cree_par)
             VALUES (?, ?, NULL, ?, ?, ?, ?)',
            [$id, $this->entreprise(), $cheminStockage, $cheminMiniature, $mime, $creePar]
        );

        return [
            'id' => $id,
            'entreprise_id' => $this->entreprise(),
            'vehicule_id' => null,
            'chemin_stockage' => $cheminStockage,
            'chemin_miniature' => $cheminMiniature,
            'mime' => $mime,
            'cree_par' => $creePar,
        ];
    }

    /** @return array<string, mixed>|null */
    public function findEnAttente(string $id, string $utilisateurId): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, vehicule_id, chemin_stockage, chemin_miniature, mime, cree_par, cree_le
             FROM vehicules_photos
             WHERE entreprise_id = ? AND id = ? AND cree_par = ? AND vehicule_id IS NULL',
            [$this->entreprise(), $id, $utilisateurId]
        );
    }

    /**
     * Rattache une photo en attente au véhicule créé (même entreprise, même utilisateur, non encore rattachée).
     */
    public function rattacher(string $id, string $vehiculeId, string $utilisateurId): bool
    {
        $statement = $this->run(
            'UPDATE vehicules_photos
             SET vehicule_id = ?
             WHERE entreprise_id = ? AND id = ? AND cree_par = ? AND vehicule_id IS NULL',
            [$vehiculeId, $this->entreprise(), $id, $utilisateurId]
        );

        return $statement->rowCount() === 1;
    }

    /** @return array<string, mixed>|null */
    public function findByVehicule(string $vehiculeId): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, vehicule_id, chemin_stockage, chemin_miniature, mime, cree_par, cree_le
             FROM vehicules_photos
             WHERE entreprise_id = ? AND vehicule_id = ?',
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** Réserve l'unique lecture par l'IA d'une photo en attente ; faux si elle est déjà lue ou indisponible. */
    public function reserverLecture(string $id, string $utilisateurId): bool
    {
        $statement = $this->run(
            'UPDATE vehicules_photos
             SET lue_le = NOW()
             WHERE entreprise_id = ? AND id = ? AND cree_par = ? AND vehicule_id IS NULL AND lue_le IS NULL',
            [$this->entreprise(), $id, $utilisateurId]
        );

        return $statement->rowCount() === 1;
    }

    public function compterLectures24h(): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n
             FROM vehicules_photos
             WHERE entreprise_id = ? AND lue_le >= DATE_SUB(NOW(), INTERVAL 24 HOUR)',
            [$this->entreprise()]
        );

        return (int) ($row['n'] ?? 0);
    }

    /**
     * Liste tous les chemins de stockage référencés (contrôle des orphelins).
     *
     * @return list<string>
     */
    public static function listAllChemins(\PDO $pdo): array
    {
        $statement = $pdo->query('SELECT chemin_stockage, chemin_miniature FROM vehicules_photos');
        if ($statement === false) {
            return [];
        }

        $chemins = [];
        while (($row = $statement->fetch(\PDO::FETCH_ASSOC)) !== false) {
            if (is_string($row['chemin_stockage'] ?? null) && $row['chemin_stockage'] !== '') {
                $chemins[] = $row['chemin_stockage'];
            }
            if (is_string($row['chemin_miniature'] ?? null) && $row['chemin_miniature'] !== '') {
                $chemins[] = $row['chemin_miniature'];
            }
        }

        return $chemins;
    }

    /**
     * Supprime les photos en attente depuis plus de $heures heures (lignes et fichiers).
     */
    public static function purgerEnAttente(\PDO $pdo, string $uploadsDir, int $heures = 24): int
    {
        $select = $pdo->prepare(
            'SELECT id, entreprise_id, chemin_stockage, chemin_miniature
             FROM vehicules_photos
             WHERE vehicule_id IS NULL AND cree_le < DATE_SUB(NOW(), INTERVAL ? HOUR)'
        );
        $select->execute([max(1, $heures)]);
        $lignes = $select->fetchAll(\PDO::FETCH_ASSOC);
        if ($lignes === []) {
            return 0;
        }

        $storage = new DocumentStorageService($uploadsDir);
        $delete = $pdo->prepare('DELETE FROM vehicules_photos WHERE id = ? AND vehicule_id IS NULL');
        $supprimees = 0;

        foreach ($lignes as $row) {
            $id = (string) $row['id'];
            $delete->execute([$id]);
            if ($delete->rowCount() === 1) {
                $storage->deleteStoredFiles(
                    (string) $row['entreprise_id'],
                    (string) $row['chemin_stockage'],
                    is_string($row['chemin_miniature'] ?? null) ? (string) $row['chemin_miniature'] : null
                );
                $supprimees++;
            }
        }

        return $supprimees;
    }
}
