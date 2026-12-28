<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Demandes de nouveau mot de passe : jeton haché, valable une heure et utilisable une seule fois. */
final class DemandesMotDePasseRepository extends Repository
{
    public const DUREE_MINUTES = 60;

    /** Nombre de liens demandés par ce compte depuis une heure. */
    public function compterRecentes(string $utilisateurId): int
    {
        $row = $this->fetchOne(
            'SELECT COUNT(*) AS total FROM demandes_mot_de_passe
             WHERE entreprise_id = ? AND utilisateur_id = ? AND cree_le > DATE_SUB(NOW(), INTERVAL 60 MINUTE)',
            [$this->entreprise(), $utilisateurId]
        );

        return (int) ($row['total'] ?? 0);
    }

    public function creer(string $utilisateurId, string $jetonHash, int $dureeMinutes = self::DUREE_MINUTES): void
    {
        $this->run(
            'INSERT INTO demandes_mot_de_passe (id, entreprise_id, utilisateur_id, jeton_hash, expire_le)
             VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
            [Repository::uuid(), $this->entreprise(), $utilisateurId, $jetonHash, max(1, $dureeMinutes)]
        );
    }

    /** Rend inutilisables tous les liens encore ouverts du compte. */
    public function fermerToutes(string $utilisateurId): void
    {
        $this->run(
            'UPDATE demandes_mot_de_passe SET utilise_le = NOW()
             WHERE entreprise_id = ? AND utilisateur_id = ? AND utilise_le IS NULL',
            [$this->entreprise(), $utilisateurId]
        );
    }

    /**
     * Demande encore valable et son compte actif (recherche par jeton, avant toute session).
     *
     * @return array<string, mixed>|null
     */
    public static function trouverValide(\PDO $pdo, string $jetonHash, bool $verrouiller = false): ?array
    {
        $statement = $pdo->prepare(
            "SELECT d.id AS demande_id, u.id, u.entreprise_id, u.email
             FROM demandes_mot_de_passe d
             INNER JOIN utilisateurs u ON u.id = d.utilisateur_id AND u.entreprise_id = d.entreprise_id
             INNER JOIN entreprises e ON e.id = d.entreprise_id
             WHERE d.jeton_hash = ? AND d.utilise_le IS NULL AND d.expire_le > NOW()
               AND u.actif = 1 AND e.statut = 'active'
             LIMIT 1" . ($verrouiller ? ' FOR UPDATE' : '')
        );
        $statement->execute([$jetonHash]);
        $row = $statement->fetch(\PDO::FETCH_ASSOC);

        return $row === false ? null : $row;
    }
}
