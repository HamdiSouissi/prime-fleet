<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Journal d'audit de sécurité et d'actions sensibles (aucun mot de passe ni jeton). */
final class JournalAuditRepository extends Repository
{
    public function enregistrer(
        ?string $utilisateurId,
        string $action,
        ?string $cibleType,
        ?string $cibleId,
        string $ip
    ): void {
        $this->run(
            'INSERT INTO journal_audit (entreprise_id, utilisateur_id, action, cible_type, cible_id, ip)
             VALUES (?, ?, ?, ?, ?, ?)',
            [$this->entreprise(), $utilisateurId, $action, $cibleType, $cibleId, $ip]
        );
    }

    /** Utilisé pour les événements sans session active (connexion échouée, etc.). */
    public static function enregistrerHorsSession(
        \PDO $pdo,
        ?string $entrepriseId,
        ?string $utilisateurId,
        string $action,
        ?string $cibleType,
        ?string $cibleId,
        string $ip
    ): void {
        $statement = $pdo->prepare(
            'INSERT INTO journal_audit (entreprise_id, utilisateur_id, action, cible_type, cible_id, ip)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $statement->execute([$entrepriseId, $utilisateurId, $action, $cibleType, $cibleId, $ip]);
    }

    /** Inscriptions venues d'une adresse IP sur les 24 dernières heures (avant toute session). */
    public static function compterInscriptions(\PDO $pdo, string $ip): int
    {
        $statement = $pdo->prepare(
            "SELECT COUNT(*) FROM journal_audit
             WHERE action = 'inscription' AND ip = ? AND cree_le > DATE_SUB(NOW(), INTERVAL 1 DAY)"
        );
        $statement->execute([$ip]);

        return (int) $statement->fetchColumn();
    }
}
