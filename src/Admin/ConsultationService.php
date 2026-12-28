<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Http\Request;
use PrimeFleet\Repositories\Repository;

/**
 * Mode « Voir en tant que » (consultation seule, 30 minutes max, jamais prolongée).
 * Le cookie `pf_consultation` est strictement indépendant de `pf_session`.
 */
final class ConsultationService
{
    public const COOKIE = 'pf_consultation';
    private const DUREE_MINUTES = 30;

    public static function nomCookie(): string
    {
        return self::COOKIE;
    }

    public static function poserCookie(string $token): void
    {
        setcookie(self::COOKIE, $token, [
            'expires' => 0,
            'path' => '/',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
    }

    public static function effacerCookie(): void
    {
        setcookie(self::COOKIE, '', [
            'expires' => time() - 3600,
            'path' => '/',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
    }

    /**
     * Ferme et journalise (avec durée) toutes les consultations ouvertes d'un admin ou d'une entreprise.
     */
    public static function fermerOuvertes(\PDO $pdo, string $colonne, string $valeurId, string $ip, ?string $raison = null): void
    {
        if (!in_array($colonne, ['administrateur_id', 'entreprise_id'], true)) {
            throw new \InvalidArgumentException('Colonne de consultation invalide.');
        }

        $st = $pdo->prepare(
            "SELECT c.id AS consult_id, c.cree_le,
                    a.id AS admin_id, a.prenom AS admin_prenom, a.nom AS admin_nom,
                    u.prenom, u.nom, e.id AS ent_id, e.nom AS ent_nom
             FROM consultations_admin c
             INNER JOIN administrateurs a ON a.id = c.administrateur_id
             INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
             INNER JOIN entreprises e ON e.id = c.entreprise_id
             WHERE c.{$colonne} = ? AND c.terminee_le IS NULL"
        );
        $st->execute([$valeurId]);
        foreach ($st->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $row) {
            self::cloreEtJournaliser($pdo, $row, $ip, $raison);
        }
    }

    /**
     * Démarre une consultation seule depuis /admin/.
     *
     * @param array<string, mixed> $admin
     * @return array{id: string, expireLe: string}
     */
    public static function demarrer(
        \PDO $pdo,
        array $admin,
        string $entrepriseId,
        string $utilisateurId,
        string $ip
    ): array {
        $st = $pdo->prepare(
            "SELECT u.id, u.prenom, u.nom, u.role, u.actif,
                    e.id AS ent_id, e.nom AS ent_nom, e.statut AS ent_statut, e.supprimee_le
             FROM utilisateurs u
             INNER JOIN entreprises e ON e.id = u.entreprise_id
             WHERE u.id = ? AND u.entreprise_id = ?
             LIMIT 1"
        );
        $st->execute([$utilisateurId, $entrepriseId]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);

        if ($row === false) {
            throw new \DomainException('Compte ou entreprise introuvable.', 404);
        }
        if ((string) $row['ent_statut'] !== 'active' || $row['supprimee_le'] !== null) {
            throw new \DomainException('Impossible de consulter une entreprise gelée ou supprimée.', 409);
        }
        if ((int) $row['actif'] !== 1) {
            throw new \DomainException('Impossible de consulter un compte désactivé.', 409);
        }

        // Ferme et journalise d'éventuelles consultations précédentes du même admin.
        self::fermerOuvertes($pdo, 'administrateur_id', (string) $admin['id'], $ip, 'Nouvelle consultation');

        $token = bin2hex(random_bytes(32));
        $csrf = bin2hex(random_bytes(32));
        $id = Repository::uuid();
        $expireLe = (new \DateTimeImmutable('now', new \DateTimeZone('Europe/Paris')))
            ->modify('+' . self::DUREE_MINUTES . ' minutes')
            ->format('Y-m-d H:i:s');

        Repository::enTransaction($pdo, static function () use ($pdo, $id, $token, $csrf, $admin, $utilisateurId, $entrepriseId, $row, $ip): void {
            $pdo->prepare(
                'INSERT INTO consultations_admin
                    (id, token_hash, csrf_token, administrateur_id, utilisateur_id, entreprise_id, expire_le)
                 VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))'
            )->execute([$id, hash('sha256', $token), $csrf, (string) $admin['id'], $utilisateurId, $entrepriseId, self::DUREE_MINUTES]);

            JournalAdminRepository::ajouter(
                $pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $row['ent_nom'],
                'consultation_debut',
                'Compte de ' . trim((string) $row['prenom'] . ' ' . (string) $row['nom']),
                $ip
            );
        });

        self::poserCookie($token);

        return ['id' => $id, 'expireLe' => $expireLe];
    }

    /**
     * Résout le cookie `pf_consultation` sans rien écrire (sauf clôture + journal unique si expiré).
     *
     * @return array{session: array<string, mixed>|null, expiree: bool, entrepriseId: ?string}
     */
    public static function resoudre(\PDO $pdo, ?string $tokenBrut, string $ip): array
    {
        if (!is_string($tokenBrut) || $tokenBrut === '') {
            return ['session' => null, 'expiree' => false, 'entrepriseId' => null];
        }

        $st = $pdo->prepare(
            "SELECT c.id AS consult_id, c.csrf_token, c.expire_le, c.terminee_le, c.cree_le,
                    a.id AS admin_id, a.prenom AS admin_prenom, a.nom AS admin_nom, a.actif AS admin_actif,
                    u.id AS user_id, u.email, u.role, u.prenom, u.nom, u.telephone, u.actif AS user_actif,
                    e.id AS ent_id, e.nom AS ent_nom, e.siret, e.pays, e.langue, e.fuseau, e.statut AS ent_statut, e.supprimee_le
             FROM consultations_admin c
             INNER JOIN administrateurs a ON a.id = c.administrateur_id
             INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
             INNER JOIN entreprises e ON e.id = c.entreprise_id
             WHERE c.token_hash = ?
             LIMIT 1"
        );
        $st->execute([hash('sha256', $tokenBrut)]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);

        if ($row === false) {
            self::effacerCookie();

            return ['session' => null, 'expiree' => true, 'entrepriseId' => null];
        }

        $entId = (string) $row['ent_id'];
        $expiree = $row['terminee_le'] !== null
            || strtotime((string) $row['expire_le']) <= time()
            || (int) $row['admin_actif'] !== 1
            || (int) $row['user_actif'] !== 1
            || (string) $row['ent_statut'] !== 'active'
            || $row['supprimee_le'] !== null;

        if ($expiree) {
            self::cloreEtJournaliser($pdo, $row, $ip, 'Expirée');
            self::effacerCookie();

            return ['session' => null, 'expiree' => true, 'entrepriseId' => $entId];
        }

        return [
            'expiree' => false,
            'entrepriseId' => $entId,
            'session' => [
                'csrf' => (string) $row['csrf_token'],
                'token' => '',
                'persistante' => false,
                'refreshCookie' => false,
                'utilisateur' => [
                    'id' => (string) $row['user_id'],
                    'entrepriseId' => $entId,
                    'email' => (string) $row['email'],
                    'role' => (string) $row['role'],
                    'prenom' => (string) $row['prenom'],
                    'nom' => (string) $row['nom'],
                    'telephone' => $row['telephone'] !== null ? (string) $row['telephone'] : null,
                    'doitChangerMdp' => false,
                ],
                'entreprise' => [
                    'id' => $entId,
                    'nom' => (string) $row['ent_nom'],
                    'siret' => $row['siret'] !== null ? (string) $row['siret'] : null,
                    'pays' => (string) $row['pays'],
                    'langue' => (string) $row['langue'],
                    'fuseau' => (string) $row['fuseau'],
                    'statut' => (string) $row['ent_statut'],
                ],
                'consultation' => [
                    'id' => (string) $row['consult_id'],
                    'prenom' => (string) $row['prenom'],
                    'nom' => (string) $row['nom'],
                    'entreprise' => (string) $row['ent_nom'],
                    'entrepriseId' => $entId,
                    'expireLe' => (string) $row['expire_le'],
                ],
            ],
        ];
    }

    /**
     * Quitte une consultation (POST + CSRF de la consultation).
     * Fonctionne même si la session d'administration a expiré.
     */
    public static function quitter(\PDO $pdo, ?string $tokenBrut, ?string $csrfHeader, string $ip): ?string
    {
        if (!is_string($tokenBrut) || $tokenBrut === '') {
            self::effacerCookie();

            return null;
        }

        $st = $pdo->prepare(
            "SELECT c.id AS consult_id, c.csrf_token, c.terminee_le, c.cree_le,
                    a.id AS admin_id, a.prenom AS admin_prenom, a.nom AS admin_nom,
                    u.prenom, u.nom, e.id AS ent_id, e.nom AS ent_nom
             FROM consultations_admin c
             INNER JOIN administrateurs a ON a.id = c.administrateur_id
             INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
             INNER JOIN entreprises e ON e.id = c.entreprise_id
             WHERE c.token_hash = ?
             LIMIT 1"
        );
        $st->execute([hash('sha256', $tokenBrut)]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);

        if ($row === false) {
            self::effacerCookie();

            return null;
        }

        if (!is_string($csrfHeader) || $csrfHeader === '' || !hash_equals((string) $row['csrf_token'], $csrfHeader)) {
            throw new \DomainException('Jeton de sécurité manquant ou invalide.', 403);
        }

        self::cloreEtJournaliser($pdo, $row, $ip, null);
        self::effacerCookie();

        return (string) $row['ent_id'];
    }

    /** @param array<string, mixed> $row */
    private static function cloreEtJournaliser(\PDO $pdo, array $row, string $ip, ?string $suffixe): void
    {
        $upd = $pdo->prepare(
            'UPDATE consultations_admin SET terminee_le = NOW() WHERE id = ? AND terminee_le IS NULL'
        );
        $upd->execute([(string) $row['consult_id']]);
        if ($upd->rowCount() !== 1) {
            return;
        }

        $debutTs = strtotime((string) $row['cree_le']) ?: time();
        $minutes = max(1, (int) round((time() - $debutTs) / 60));
        $detail = sprintf(
            '%d min, compte de %s%s',
            $minutes,
            trim((string) $row['prenom'] . ' ' . (string) $row['nom']),
            $suffixe !== null ? " ({$suffixe})" : ''
        );

        JournalAdminRepository::ajouter(
            $pdo,
            (string) $row['admin_id'],
            trim((string) $row['admin_prenom'] . ' ' . (string) $row['admin_nom']),
            (string) $row['ent_id'],
            (string) $row['ent_nom'],
            'consultation_fin',
            $detail,
            $ip
        );
    }
}
