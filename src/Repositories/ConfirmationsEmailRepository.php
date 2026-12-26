<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Confirmation d'adresse à l'inscription : jeton haché, valable une heure. */
final class ConfirmationsEmailRepository extends Repository
{
    public const DUREE_MINUTES = 60;
    /** Nombre total d'e-mails de confirmation envoyés pour un même compte. */
    private const ENVOIS_MAX = 5;

    public function creer(string $utilisateurId, string $jetonHash): void
    {
        $this->run(
            'INSERT INTO confirmations_email (utilisateur_id, entreprise_id, jeton_hash, expire_le)
             VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
            [$utilisateurId, $this->entreprise(), $jetonHash, self::DUREE_MINUTES]
        );
    }

    public function enAttente(string $utilisateurId): bool
    {
        return $this->fetchOne(
            'SELECT 1 FROM confirmations_email
             WHERE entreprise_id = ? AND utilisateur_id = ? AND confirme_le IS NULL',
            [$this->entreprise(), $utilisateurId]
        ) !== null;
    }

    /** Remplace le lien s'il reste des envois et que le précédent a plus d'une minute. */
    public function renouveler(string $utilisateurId, string $jetonHash): bool
    {
        return $this->run(
            'UPDATE confirmations_email
             SET jeton_hash = ?, expire_le = DATE_ADD(NOW(), INTERVAL ? MINUTE), envois = envois + 1, envoye_le = NOW()
             WHERE entreprise_id = ? AND utilisateur_id = ? AND confirme_le IS NULL
               AND envois < ? AND envoye_le <= DATE_SUB(NOW(), INTERVAL 1 MINUTE)',
            [$jetonHash, self::DUREE_MINUTES, $this->entreprise(), $utilisateurId, self::ENVOIS_MAX]
        )->rowCount() === 1;
    }

    public function confirmer(string $utilisateurId): void
    {
        $this->run(
            'UPDATE confirmations_email SET confirme_le = NOW()
             WHERE entreprise_id = ? AND utilisateur_id = ? AND confirme_le IS NULL',
            [$this->entreprise(), $utilisateurId]
        );
    }

    /**
     * Compte visé par un lien encore valable (recherche par jeton, avant toute session).
     *
     * @return array<string, mixed>|null
     */
    public static function trouverValide(\PDO $pdo, string $jetonHash): ?array
    {
        $statement = $pdo->prepare(
            'SELECT u.id, u.entreprise_id, u.email
             FROM confirmations_email c
             INNER JOIN utilisateurs u ON u.id = c.utilisateur_id AND u.entreprise_id = c.entreprise_id
             WHERE c.jeton_hash = ? AND c.confirme_le IS NULL AND c.expire_le > NOW()
             LIMIT 1'
        );
        $statement->execute([$jetonHash]);
        $row = $statement->fetch(\PDO::FETCH_ASSOC);

        return $row === false ? null : $row;
    }
}
