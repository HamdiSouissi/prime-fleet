<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Accès à la table documents (toujours cloisonné par entreprise_id issu de la session).
 */
final class DocumentsRepository extends Repository
{
    /** @return list<array<string, mixed>> */
    public function listForCible(string $cibleType, string $cibleId): array
    {
        return $this->fetchAll(
            'SELECT id, cible_type, cible_id, type, nom_affiche, mime, taille, sha256,
                    date_expiration, chemin_miniature IS NOT NULL AS a_miniature, cree_le, mis_a_jour_le
             FROM documents
             WHERE entreprise_id = ? AND cible_type = ? AND cible_id = ?
             ORDER BY cree_le DESC',
            [$this->entreprise(), $cibleType, $cibleId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, cible_type, cible_id, type, nom_affiche,
                    chemin_stockage, chemin_miniature, mime, taille, sha256,
                    date_expiration, cree_par, cree_le, mis_a_jour_le
             FROM documents
             WHERE entreprise_id = ? AND id = ?',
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
            'INSERT INTO documents (
                id, entreprise_id, cible_type, cible_id, type, nom_affiche,
                chemin_stockage, chemin_miniature, mime, taille, sha256, date_expiration, cree_par
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id,
                $this->entreprise(),
                $data['cible_type'],
                $data['cible_id'],
                $data['type'],
                $data['nom_affiche'],
                $data['chemin_stockage'],
                $data['chemin_miniature'] ?? null,
                $data['mime'],
                $data['taille'],
                $data['sha256'],
                $data['date_expiration'] ?? null,
                $data['cree_par'] ?? null,
            ]
        );

        return $this->findById($id) ?? [];
    }

    public function delete(string $id): int
    {
        $statement = $this->run(
            'DELETE FROM documents WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    /**
     * Liste tous les chemins relatifs référencés en base (script de purge CLI uniquement).
     *
     * @return list<string>
     */
    public static function listAllChemins(\PDO $pdo): array
    {
        $statement = $pdo->query('SELECT chemin_stockage, chemin_miniature FROM documents');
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
}
