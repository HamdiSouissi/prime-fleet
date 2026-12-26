<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/**
 * Limitation des tentatives de connexion (règle SEC-10 reprise de Prime Logistics).
 * Seuils sur 15 minutes :
 *  - 5 échecs pour le même couple (IP, e-mail) ;
 *  - 20 échecs depuis la même IP, tous e-mails confondus ;
 *  - 50 échecs sur le même e-mail, toutes IP confondues.
 * Aucun mot de passe n'est jamais journalisé.
 */
final class LoginThrottle
{
    private const FENETRE_MINUTES = 15;
    private const MAX_ECHECS_COUPLE = 5;
    private const MAX_ECHECS_IP = 20;
    private const MAX_ECHECS_EMAIL = 50;

    public function __construct(private readonly \PDO $pdo)
    {
    }

    /** Lève TooManyAttemptsException si l'un des seuils de tentatives est atteint. */
    public function verifier(?string $email, string $ip): void
    {
        $compte = $this->compter($email, $ip);
        if ($compte['couple'] >= self::MAX_ECHECS_COUPLE
            || $compte['ip'] >= self::MAX_ECHECS_IP
            || $compte['email'] >= self::MAX_ECHECS_EMAIL
        ) {
            throw new TooManyAttemptsException(
                'Trop de tentatives. Réessayez dans 15 minutes.',
                self::FENETRE_MINUTES * 60
            );
        }
    }

    /** Enregistre une tentative de connexion (réussie ou non). */
    public function enregistrer(?string $email, string $ip, bool $reussie): void
    {
        $normalizedEmail = $email !== null && $email !== '' ? mb_strtolower(trim($email), 'UTF-8') : null;
        $statement = $this->pdo->prepare(
            'INSERT INTO tentatives_connexion (email, ip, reussie) VALUES (?, ?, ?)'
        );
        $statement->execute([$normalizedEmail, $ip, $reussie ? 1 : 0]);
    }

    /** Oublie les échecs d'une adresse : réservé à qui a prouvé qu'elle lui appartient. */
    public function effacerEchecs(string $email): void
    {
        $this->pdo->prepare('DELETE FROM tentatives_connexion WHERE email = ? AND reussie = 0')
            ->execute([mb_strtolower(trim($email), 'UTF-8')]);
    }

    /** @return array{couple: int, ip: int, email: int} */
    private function compter(?string $email, string $ip): array
    {
        $normalizedEmail = $email !== null && $email !== '' ? mb_strtolower(trim($email), 'UTF-8') : null;
        $statement = $this->pdo->prepare(
            'SELECT
                COALESCE(SUM(ip = ? AND email <=> ?), 0) AS couple,
                COALESCE(SUM(ip = ?), 0) AS par_ip,
                COALESCE(SUM(? IS NOT NULL AND email = ?), 0) AS par_email
             FROM tentatives_connexion
             WHERE reussie = 0
               AND cree_le > DATE_SUB(NOW(), INTERVAL ? MINUTE)
               AND (ip = ? OR (? IS NOT NULL AND email = ?))'
        );
        $statement->execute([
            $ip,
            $normalizedEmail,
            $ip,
            $normalizedEmail,
            $normalizedEmail,
            self::FENETRE_MINUTES,
            $ip,
            $normalizedEmail,
            $normalizedEmail,
        ]);
        $ligne = $statement->fetch(\PDO::FETCH_ASSOC) ?: [];

        return [
            'couple' => (int) ($ligne['couple'] ?? 0),
            'ip' => (int) ($ligne['par_ip'] ?? 0),
            'email' => (int) ($ligne['par_email'] ?? 0),
        ];
    }
}
