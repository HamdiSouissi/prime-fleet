<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Accès à la table utilisateurs (toujours cloisonné par entreprise_id issu de la session,
 * hors recherche d'unicité globale d'e-mail).
 */
final class UtilisateursRepository extends Repository
{
    /** @return list<array<string, mixed>> */
    public function listAll(): array
    {
        return $this->fetchAll(
            'SELECT id, role, prenom, nom, email, telephone, doit_changer_mdp, actif, disponibilite, derniere_connexion, cree_le
             FROM utilisateurs
             WHERE entreprise_id = ?
             ORDER BY actif DESC, role ASC, nom ASC, prenom ASC',
            [$this->entreprise()]
        );
    }

    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT id, entreprise_id, role, prenom, nom, email, telephone, doit_changer_mdp, actif, disponibilite, derniere_connexion, cree_le
             FROM utilisateurs
             WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed> */
    public function create(
        string $role,
        string $prenom,
        string $nom,
        string $email,
        string $passwordHash,
        bool $doitChangerMdp,
        ?string $telephone = null
    ): array {
        $id = Repository::uuid();
        $normalizedEmail = mb_strtolower(trim($email), 'UTF-8');

        $this->run(
            "INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, telephone, password_hash, doit_changer_mdp, actif, disponibilite)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active')",
            [
                $id,
                $this->entreprise(),
                $role,
                $prenom,
                $nom,
                $normalizedEmail,
                $telephone,
                $passwordHash,
                $doitChangerMdp ? 1 : 0,
            ]
        );

        return [
            'id' => $id,
            'role' => $role,
            'prenom' => $prenom,
            'nom' => $nom,
            'email' => $normalizedEmail,
            'telephone' => $telephone,
            'doit_changer_mdp' => $doitChangerMdp,
            'actif' => true,
            'disponibilite' => 'active',
            'derniere_connexion' => null,
        ];
    }

    public function updateProfile(
        string $id,
        string $prenom,
        string $nom,
        ?string $telephone,
        string $disponibilite
    ): int {
        $statement = $this->run(
            'UPDATE utilisateurs
             SET prenom = ?, nom = ?, telephone = ?, disponibilite = ?
             WHERE entreprise_id = ? AND id = ?',
            [$prenom, $nom, $telephone, $disponibilite, $this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function updateEmail(string $id, string $email): int
    {
        $statement = $this->run(
            'UPDATE utilisateurs SET email = ? WHERE entreprise_id = ? AND id = ?',
            [mb_strtolower(trim($email), 'UTF-8'), $this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function updateRole(string $id, string $role): int
    {
        $statement = $this->run(
            'UPDATE utilisateurs SET role = ? WHERE entreprise_id = ? AND id = ?',
            [$role, $this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function setActif(string $id, bool $actif): int
    {
        $statement = $this->run(
            'UPDATE utilisateurs SET actif = ? WHERE entreprise_id = ? AND id = ?',
            [$actif ? 1 : 0, $this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function updatePassword(string $id, string $passwordHash, bool $doitChangerMdp): int
    {
        $statement = $this->run(
            'UPDATE utilisateurs SET password_hash = ?, doit_changer_mdp = ? WHERE entreprise_id = ? AND id = ?',
            [$passwordHash, $doitChangerMdp ? 1 : 0, $this->entreprise(), $id]
        );

        return $statement->rowCount();
    }

    public function countActiveManagers(): int
    {
        $row = $this->fetchOne(
            "SELECT COUNT(*) AS total
             FROM utilisateurs
             WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1",
            [$this->entreprise()]
        );

        return (int) ($row['total'] ?? 0);
    }

    /** Verrouille les gestionnaires actifs dans la transaction courante (protection anti-course). */
    public function countActiveManagersForUpdate(): int
    {
        $rows = $this->fetchAll(
            "SELECT id
             FROM utilisateurs
             WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1
             FOR UPDATE",
            [$this->entreprise()]
        );

        return count($rows);
    }

    /** Vérifie si une adresse e-mail est déjà utilisée sur toute la plateforme. */
    public static function emailExiste(\PDO $pdo, string $email): bool
    {
        $statement = $pdo->prepare('SELECT 1 FROM utilisateurs WHERE email = ? LIMIT 1');
        $statement->execute([mb_strtolower(trim($email), 'UTF-8')]);

        return $statement->fetchColumn() !== false;
    }

    /**
     * Données personnelles nécessaires à la désignation ANTAI (A5, A12).
     * Jamais exposées par les requêtes générales, jamais écrites dans les journaux.
     *
     * @return array{
     *   dateNaissance: ?string,
     *   lieuNaissance: ?string,
     *   adressePostale: ?string,
     *   permisNumero: ?string,
     *   permisDelivreLe: ?string,
     *   permisAutorite: ?string
     * }|null
     */
    public function findInfosDesignation(string $id): ?array
    {
        $row = $this->fetchOne(
            'SELECT date_naissance, lieu_naissance, adresse_postale, permis_numero, permis_delivre_le, permis_autorite
             FROM utilisateurs
             WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );
        if ($row === null) {
            return null;
        }

        return [
            'dateNaissance' => $row['date_naissance'] !== null ? (string) $row['date_naissance'] : null,
            'lieuNaissance' => $row['lieu_naissance'] !== null ? (string) $row['lieu_naissance'] : null,
            'adressePostale' => $row['adresse_postale'] !== null ? (string) $row['adresse_postale'] : null,
            'permisNumero' => $row['permis_numero'] !== null ? (string) $row['permis_numero'] : null,
            'permisDelivreLe' => $row['permis_delivre_le'] !== null ? (string) $row['permis_delivre_le'] : null,
            'permisAutorite' => $row['permis_autorite'] !== null ? (string) $row['permis_autorite'] : null,
        ];
    }

    /** @param array<string, ?string> $data */
    public function updateInfosDesignation(string $id, array $data): void
    {
        $this->run(
            'UPDATE utilisateurs
             SET date_naissance = ?, lieu_naissance = ?, adresse_postale = ?,
                 permis_numero = ?, permis_delivre_le = ?, permis_autorite = ?
             WHERE entreprise_id = ? AND id = ?',
            [
                $data['date_naissance'] ?? null,
                $data['lieu_naissance'] ?? null,
                $data['adresse_postale'] ?? null,
                $data['permis_numero'] ?? null,
                $data['permis_delivre_le'] ?? null,
                $data['permis_autorite'] ?? null,
                $this->entreprise(),
                $id,
            ]
        );
    }
}
