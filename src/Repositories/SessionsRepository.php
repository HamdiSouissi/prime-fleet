<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Accès à la table sessions : seul le hash SHA-256 du jeton est stocké en base.
 * Toutes les écritures et suppressions par entreprise imposent entreprise_id.
 */
final class SessionsRepository extends Repository
{
    public function create(
        string $tokenHash,
        string $utilisateurId,
        string $csrfToken,
        int $dureeJours,
        string $userAgent
    ): string {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO sessions (id, token_hash, utilisateur_id, entreprise_id, csrf_token, persistante, user_agent, expire_le)
             VALUES (?, ?, ?, ?, ?, 1, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
            [
                $id,
                $tokenHash,
                $utilisateurId,
                $this->entreprise(),
                $csrfToken,
                mb_substr($userAgent, 0, 180, 'UTF-8'),
                $dureeJours,
            ]
        );

        return $id;
    }

    public function createHeures(
        string $tokenHash,
        string $utilisateurId,
        string $csrfToken,
        int $dureeHeures,
        string $userAgent
    ): string {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO sessions (id, token_hash, utilisateur_id, entreprise_id, csrf_token, persistante, user_agent, expire_le)
             VALUES (?, ?, ?, ?, ?, 0, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))',
            [
                $id,
                $tokenHash,
                $utilisateurId,
                $this->entreprise(),
                $csrfToken,
                mb_substr($userAgent, 0, 180, 'UTF-8'),
                $dureeHeures,
            ]
        );

        return $id;
    }

    public function deleteAllForUser(string $utilisateurId): void
    {
        $this->run(
            'DELETE FROM sessions WHERE entreprise_id = ? AND utilisateur_id = ?',
            [$this->entreprise(), $utilisateurId]
        );
    }

    public function deleteOtherForUser(string $utilisateurId, string $currentTokenHash): void
    {
        $this->run(
            'DELETE FROM sessions WHERE entreprise_id = ? AND utilisateur_id = ? AND token_hash <> ?',
            [$this->entreprise(), $utilisateurId, $currentTokenHash]
        );
    }

    public function touch(string $sessionId, int $dureeJours): void
    {
        $this->run(
            'UPDATE sessions
             SET derniere_activite = NOW(), expire_le = DATE_ADD(NOW(), INTERVAL ? DAY)
             WHERE entreprise_id = ? AND id = ?',
            [$dureeJours, $this->entreprise(), $sessionId]
        );
    }

    public function touchHeures(string $sessionId, int $dureeHeures): void
    {
        $this->run(
            'UPDATE sessions
             SET derniere_activite = NOW(), expire_le = DATE_ADD(NOW(), INTERVAL ? HOUR)
             WHERE entreprise_id = ? AND id = ?',
            [$dureeHeures, $this->entreprise(), $sessionId]
        );
    }

    public function rotateToken(
        string $sessionId,
        string $newTokenHash,
        string $newCsrfToken,
        bool $persistante,
        int $dureeJours,
        int $dureeHeures
    ): void {
        if ($persistante) {
            $this->run(
                'UPDATE sessions
                 SET token_hash = ?, csrf_token = ?, derniere_activite = NOW(), expire_le = DATE_ADD(NOW(), INTERVAL ? DAY)
                 WHERE entreprise_id = ? AND id = ?',
                [$newTokenHash, $newCsrfToken, $dureeJours, $this->entreprise(), $sessionId]
            );
            return;
        }

        $this->run(
            'UPDATE sessions
             SET token_hash = ?, csrf_token = ?, derniere_activite = NOW(), expire_le = DATE_ADD(NOW(), INTERVAL ? HOUR)
             WHERE entreprise_id = ? AND id = ?',
            [$newTokenHash, $newCsrfToken, $dureeHeures, $this->entreprise(), $sessionId]
        );
    }

    /** Supprime une session par hash de jeton (utilisé à la déconnexion). */
    public static function deleteByTokenHash(\PDO $pdo, string $tokenHash): void
    {
        $statement = $pdo->prepare('DELETE FROM sessions WHERE token_hash = ?');
        $statement->execute([$tokenHash]);
    }

    /**
     * Recherche une session active avec son utilisateur et son entreprise (résolution de cookie).
     *
     * @return array<string, mixed>|null
     */
    public static function findActiveByTokenHash(\PDO $pdo, string $tokenHash): ?array
    {
        $statement = $pdo->prepare(
            "SELECT
                s.id AS session_id,
                s.token_hash,
                s.csrf_token,
                s.persistante,
                s.expire_le,
                s.derniere_activite,
                u.id AS user_id,
                u.entreprise_id,
                u.role,
                u.prenom,
                u.nom,
                u.email,
                u.telephone,
                u.doit_changer_mdp,
                u.actif AS user_actif,
                e.nom AS entreprise_nom,
                e.siret AS entreprise_siret,
                e.pays AS entreprise_pays,
                e.langue AS entreprise_langue,
                e.fuseau AS entreprise_fuseau,
                e.statut AS entreprise_statut
             FROM sessions s
             INNER JOIN utilisateurs u ON u.id = s.utilisateur_id AND u.entreprise_id = s.entreprise_id
             INNER JOIN entreprises e ON e.id = s.entreprise_id
             WHERE s.token_hash = ?
               AND s.expire_le > NOW()
               AND u.actif = 1
               AND e.statut = 'active'
             LIMIT 1"
        );
        $statement->execute([$tokenHash]);
        $row = $statement->fetch(\PDO::FETCH_ASSOC);

        return $row === false ? null : $row;
    }
}
