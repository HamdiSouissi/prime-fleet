<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Accès à la table qualifications (toujours cloisonné par entreprise_id issu de la session).
 */
final class QualificationsRepository extends Repository
{
    /** @return list<array<string, mixed>> */
    public function listForConducteur(string $conducteurId): array
    {
        return $this->fetchAll(
            'SELECT id, conducteur_id, type, date_obtention, date_expiration, cree_le, mis_a_jour_le
             FROM qualifications
             WHERE entreprise_id = ? AND conducteur_id = ?
             ORDER BY type ASC',
            [$this->entreprise(), $conducteurId]
        );
    }

    /**
     * Retourne toutes les qualifications de l'entreprise groupées par conducteur_id.
     *
     * @return array<string, list<array<string, mixed>>>
     */
    public function listForEntreprise(): array
    {
        $rows = $this->fetchAll(
            'SELECT id, conducteur_id, type, date_obtention, date_expiration
             FROM qualifications
             WHERE entreprise_id = ?
             ORDER BY type ASC',
            [$this->entreprise()]
        );

        $grouped = [];
        foreach ($rows as $row) {
            $cid = (string) $row['conducteur_id'];
            $grouped[$cid][] = $row;
        }

        return $grouped;
    }

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, conducteur_id, type, date_obtention, date_expiration, cree_le, mis_a_jour_le
             FROM qualifications
             WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );
    }

    /**
     * Crée ou met à jour une qualification identifiée par (entreprise_id, conducteur_id, type).
     *
     * @return array<string, mixed>
     */
    public function save(string $conducteurId, string $type, ?string $dateObtention, ?string $dateExpiration): array
    {
        $existing = $this->fetchOne(
            'SELECT id FROM qualifications WHERE entreprise_id = ? AND conducteur_id = ? AND type = ?',
            [$this->entreprise(), $conducteurId, $type]
        );

        if ($existing !== null) {
            $id = (string) $existing['id'];
            $this->run(
                'UPDATE qualifications
                 SET date_obtention = ?, date_expiration = ?
                 WHERE entreprise_id = ? AND id = ?',
                [$dateObtention, $dateExpiration, $this->entreprise(), $id]
            );
        } else {
            $id = Repository::uuid();
            $this->run(
                'INSERT INTO qualifications (id, entreprise_id, conducteur_id, type, date_obtention, date_expiration)
                 VALUES (?, ?, ?, ?, ?, ?)',
                [$id, $this->entreprise(), $conducteurId, $type, $dateObtention, $dateExpiration]
            );
        }

        return $this->findById($id) ?? [];
    }

    public function delete(string $id): int
    {
        $statement = $this->run(
            'DELETE FROM qualifications WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );

        return $statement->rowCount();
    }
}
