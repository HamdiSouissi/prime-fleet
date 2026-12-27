<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Comptage des photos lues par l'IA, par compte et par jour.
 * Aucune image ni réponse de l'IA n'est stockée ici.
 */
final class LecturesIaRepository extends Repository
{
    /** Verrouille la ligne de l'entreprise pour sérialiser les réservations concurrentes. */
    public function verrouillerEntreprise(): void
    {
        $this->fetchOne(
            'SELECT id FROM entreprises WHERE id = ? FOR UPDATE',
            [$this->entreprise()]
        );
    }

    /**
     * Liste les comptes actifs de l'entreprise avec leur rôle et leur date de création.
     *
     * @return list<array{id: string, prenom: string, nom: string, role: string, cree_le: string}>
     */
    public function listerComptesActifs(): array
    {
        /** @var list<array{id: string, prenom: string, nom: string, role: string, cree_le: string}> $rows */
        $rows = $this->fetchAll(
            'SELECT id, prenom, nom, role, cree_le
             FROM utilisateurs
             WHERE entreprise_id = ? AND actif = 1
             ORDER BY role = \'gestionnaire\' DESC, cree_le ASC, id ASC',
            [$this->entreprise()]
        );

        return $rows;
    }

    /** Nombre de photos réservées aujourd'hui (fuseau MySQL Europe/Paris) par un compte. */
    public function compterJourCompte(string $utilisateurId): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n
             FROM lectures_ia
             WHERE entreprise_id = ? AND utilisateur_id = ? AND cree_le >= CURDATE()',
            [$this->entreprise(), $utilisateurId]
        );

        return (int) ($row['n'] ?? 0);
    }

    /** Nombre total de photos réservées aujourd'hui par l'entreprise (comptes désactivés inclus). */
    public function compterJourEntreprise(): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS n
             FROM lectures_ia
             WHERE entreprise_id = ? AND cree_le >= CURDATE()',
            [$this->entreprise()]
        );

        return (int) ($row['n'] ?? 0);
    }

    /**
     * Nombre de photos utilisées aujourd'hui par chaque compte de l'entreprise.
     *
     * @return array<string, int>
     */
    public function compterJourParCompte(): array
    {
        $rows = $this->fetchAll(
            'SELECT utilisateur_id, COUNT(*) AS n
             FROM lectures_ia
             WHERE entreprise_id = ? AND utilisateur_id IS NOT NULL AND cree_le >= CURDATE()
             GROUP BY utilisateur_id',
            [$this->entreprise()]
        );

        $parCompte = [];
        foreach ($rows as $row) {
            $id = (string) ($row['utilisateur_id'] ?? '');
            if ($id !== '') {
                $parCompte[$id] = (int) ($row['n'] ?? 0);
            }
        }

        return $parCompte;
    }

    /**
     * Plafond global de toutes les entreprises : seule requête sans filtre entreprise_id.
     * Elle renvoie un entier et rien d'autre, sans révéler aucune donnée d'une autre entreprise.
     */
    public static function compterJourGlobal(\PDO $pdo): int
    {
        $stmt = $pdo->prepare('SELECT COUNT(*) AS n FROM lectures_ia WHERE cree_le >= CURDATE()');
        $stmt->execute();
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);

        return (int) ($row['n'] ?? 0);
    }

    /** Enregistre une réservation de lecture IA pour le compte connecté. */
    public function inserer(string $utilisateurId, string $typeLecture): string
    {
        $id = self::uuid();
        $this->run(
            'INSERT INTO lectures_ia (id, entreprise_id, utilisateur_id, type_lecture)
             VALUES (?, ?, ?, ?)',
            [$id, $this->entreprise(), $utilisateurId, $typeLecture]
        );

        return $id;
    }

    /** Supprime une réservation lorsque aucune IA n'a pu répondre. */
    public function supprimer(string $id): void
    {
        $this->run(
            'DELETE FROM lectures_ia WHERE id = ? AND entreprise_id = ?',
            [$id, $this->entreprise()]
        );
    }

    /** Purge les lignes plus anciennes que $jours jours (tâche CLI de maintenance). */
    public static function purger(\PDO $pdo, int $jours = 90): int
    {
        $stmt = $pdo->prepare('DELETE FROM lectures_ia WHERE cree_le < DATE_SUB(NOW(), INTERVAL ? DAY)');
        $stmt->execute([max(1, $jours)]);

        return $stmt->rowCount();
    }
}
