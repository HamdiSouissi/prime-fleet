<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\DemandesMotDePasseRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SessionsRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\ValidationException;
use PrimeFleet\Security\Validator;

/**
 * Gestion des comptes utilisateurs d'une entreprise depuis /admin/ (écrans 344, 358 à 363).
 * Réutilise les dépôts cloisonnés existants après vérification de l'entreprise.
 */
final class ComptesAdminService
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /**
     * Liste filtrée et paginée des comptes d'une entreprise (344).
     *
     * @param array<string, mixed> $filtres
     * @return array<string, mixed>
     */
    public function lister(string $entrepriseId, array $filtres = [], int $page = 1, int $parPage = 20): array
    {
        $this->chargerEntreprise($entrepriseId);
        $page = max(1, $page);
        $parPage = max(1, min(100, $parPage));
        $recherche = is_string($filtres['recherche'] ?? null) ? trim($filtres['recherche']) : '';
        $role = is_string($filtres['role'] ?? null) ? trim($filtres['role']) : '';

        $where = ['entreprise_id = ?'];
        $params = [$entrepriseId];
        if ($recherche !== '') {
            $q = '%' . $recherche . '%';
            $where[] = '(prenom LIKE ? OR nom LIKE ? OR email LIKE ?)';
            $params[] = $q;
            $params[] = $q;
            $params[] = $q;
        }
        if (in_array($role, [Roles::GESTIONNAIRE, Roles::CONDUCTEUR], true)) {
            $where[] = 'role = ?';
            $params[] = $role;
        }
        $sqlWhere = implode(' AND ', $where);

        $stCnt = $this->pdo->prepare("SELECT COUNT(*) FROM utilisateurs WHERE {$sqlWhere}");
        $stCnt->execute($params);
        $total = (int) $stCnt->fetchColumn();

        $offset = ($page - 1) * $parPage;
        $st = $this->pdo->prepare(
            "SELECT id, email, role, prenom, nom, telephone, actif, derniere_connexion, cree_le
             FROM utilisateurs
             WHERE {$sqlWhere}
             ORDER BY role ASC, actif DESC, prenom ASC, nom ASC
             LIMIT {$parPage} OFFSET {$offset}"
        );
        $st->execute($params);
        $items = array_map(static fn (array $r): array => [
            'id' => (string) $r['id'],
            'email' => (string) $r['email'],
            'role' => (string) $r['role'],
            'prenom' => (string) $r['prenom'],
            'nom' => (string) $r['nom'],
            'nomComplet' => trim((string) $r['prenom'] . ' ' . (string) $r['nom']),
            'telephone' => $r['telephone'] !== null ? (string) $r['telephone'] : null,
            'actif' => (int) $r['actif'] === 1,
            'derniereConnexion' => $r['derniere_connexion'] !== null ? (string) $r['derniere_connexion'] : null,
            'creeLe' => (string) $r['cree_le'],
        ], $st->fetchAll(\PDO::FETCH_ASSOC) ?: []);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'parPage' => $parPage,
        ];
    }

    /**
     * Crée un compte (359) avec mot de passe aléatoire jamais affiché, doit_changer_mdp = 0,
     * puis envoie un lien d'invitation valable 72 h.
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $admin
     * @return array{id: string, emailEnvoye: bool}
     */
    public function creer(string $entrepriseId, array $data, array $admin, string $ip): array
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $role = ($data['role'] ?? 'conducteur') === Roles::GESTIONNAIRE ? Roles::GESTIONNAIRE : Roles::CONDUCTEUR;
        $prenom = Validator::text($data['prenom'] ?? null, 'Le prénom', 80, 1, 'prenom');
        $nom = Validator::text($data['nom'] ?? null, 'Le nom', 80, 1, 'nom');
        $email = mb_strtolower(Validator::email($data['email'] ?? null), 'UTF-8');
        $telephone = Validator::optionalText($data['telephone'] ?? null, 'Le téléphone', 40, 'telephone');

        $chk = $this->pdo->prepare('SELECT 1 FROM utilisateurs WHERE email = ? LIMIT 1');
        $chk->execute([$email]);
        if ($chk->fetchColumn() !== false) {
            throw new \DomainException('Cette adresse e-mail est déjà utilisée.', 409);
        }

        $jetonBrut = bin2hex(random_bytes(32));
        $jetonHash = hash('sha256', $jetonBrut);
        $userId = '';

        Repository::enTransaction($this->pdo, function () use (
            &$userId, $entrepriseId, $ent, $role, $prenom, $nom, $email, $telephone, $jetonHash, $admin, $ip
        ): void {
            $repo = new UtilisateursRepository($this->pdo, $entrepriseId);
            $user = $repo->create(
                $role,
                $prenom,
                $nom,
                $email,
                password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT),
                false,
                $telephone
            );
            $userId = (string) $user['id'];

            // Lien d'invitation valable 72 h (4320 minutes).
            (new DemandesMotDePasseRepository($this->pdo, $entrepriseId))->creer($userId, $jetonHash, 4320);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'compte_cree',
                trim($prenom . ' ' . $nom) . ($role === Roles::GESTIONNAIRE ? ' (gestionnaire)' : ' (conducteur)'),
                $ip
            );
        });

        $emailEnvoye = EntreprisesAdminService::envoyerInvitation($email, $prenom, (string) $ent['nom'], $jetonBrut, true);

        return ['id' => $userId, 'emailEnvoye' => $emailEnvoye];
    }

    /**
     * Modifie un compte (360) : e-mail modifiable même pour un gestionnaire.
     * Si l'e-mail change : ferme les liens et les sessions du compte.
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $admin
     */
    public function modifier(string $entrepriseId, string $userId, array $data, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
        $actuel = $userRepo->findById($userId);
        if ($actuel === null) {
            throw new \DomainException('Compte introuvable.', 404);
        }

        $role = ($data['role'] ?? $actuel['role']) === Roles::GESTIONNAIRE ? Roles::GESTIONNAIRE : Roles::CONDUCTEUR;
        $prenom = Validator::text($data['prenom'] ?? null, 'Le prénom', 80, 1, 'prenom');
        $nom = Validator::text($data['nom'] ?? null, 'Le nom', 80, 1, 'nom');
        $email = mb_strtolower(Validator::email($data['email'] ?? null), 'UTF-8');
        $telephone = Validator::optionalText($data['telephone'] ?? null, 'Le téléphone', 40, 'telephone');
        $ancienEmail = mb_strtolower((string) $actuel['email'], 'UTF-8');
        $emailChange = $email !== $ancienEmail;

        if ($emailChange) {
            $chk = $this->pdo->prepare('SELECT 1 FROM utilisateurs WHERE email = ? AND id <> ? LIMIT 1');
            $chk->execute([$email, $userId]);
            if ($chk->fetchColumn() !== false) {
                throw new \DomainException('Cette adresse e-mail est déjà utilisée.', 409);
            }
        }

        Repository::enTransaction($this->pdo, function () use (
            $entrepriseId, $userId, $ent, $userRepo, $actuel, $role, $prenom, $nom, $email, $telephone, $emailChange, $admin, $ip
        ): void {
            // Interdire de rétrograder le dernier gestionnaire actif.
            if ($actuel['role'] === Roles::GESTIONNAIRE && (int) $actuel['actif'] === 1 && $role !== Roles::GESTIONNAIRE) {
                if ($userRepo->countActiveManagersForUpdate() <= 1) {
                    throw new \DomainException('Impossible de changer le rôle du dernier gestionnaire actif.', 409);
                }
            }

            $userRepo->updateProfile($userId, $prenom, $nom, $telephone, (string) ($actuel['disponibilite'] ?? 'active'));
            if ((string) $actuel['role'] !== $role) {
                $userRepo->updateRole($userId, $role);
            }
            if ($emailChange) {
                $userRepo->updateEmail($userId, $email);
                (new DemandesMotDePasseRepository($this->pdo, $entrepriseId))->fermerToutes($userId);
                (new SessionsRepository($this->pdo, $entrepriseId))->deleteAllForUser($userId);
            }

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'compte_modifie',
                trim($prenom . ' ' . $nom) . ($emailChange ? ' (e-mail modifié)' : ''),
                $ip
            );
        });
    }

    /** @param array<string, mixed> $admin */
    public function desactiver(string $entrepriseId, string $userId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
        $actuel = $userRepo->findById($userId);
        if ($actuel === null) {
            throw new \DomainException('Compte introuvable.', 404);
        }

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $userId, $ent, $userRepo, $actuel, $admin, $ip): void {
            if ($actuel['role'] === Roles::GESTIONNAIRE && (int) $actuel['actif'] === 1) {
                if ($userRepo->countActiveManagersForUpdate() <= 1) {
                    throw new \DomainException('Impossible de désactiver le dernier gestionnaire actif.', 409);
                }
            }

            $userRepo->setActif($userId, false);
            (new SessionsRepository($this->pdo, $entrepriseId))->deleteAllForUser($userId);
            (new AffectationsRepository($this->pdo, $entrepriseId))->closeOpenForConducteur($userId, date('Y-m-d'));

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'compte_desactive',
                trim((string) $actuel['prenom'] . ' ' . (string) $actuel['nom']),
                $ip
            );
        });
    }

    /** @param array<string, mixed> $admin */
    public function reactiver(string $entrepriseId, string $userId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
        $actuel = $userRepo->findById($userId);
        if ($actuel === null) {
            throw new \DomainException('Compte introuvable.', 404);
        }

        Repository::enTransaction($this->pdo, function () use ($entrepriseId, $userId, $ent, $userRepo, $actuel, $admin, $ip): void {
            $userRepo->setActif($userId, true);
            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'compte_reactive',
                trim((string) $actuel['prenom'] . ' ' . (string) $actuel['nom']),
                $ip
            );
        });
    }

    /**
     * Supprime définitivement un compte (363) : interdit pour le dernier gestionnaire actif,
     * ferme l'affectation en cours, collecte et supprime les fichiers photos liés aux anomalies.
     *
     * @param array<string, mixed> $admin
     */
    public function supprimer(string $entrepriseId, string $userId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
        $actuel = $userRepo->findById($userId);
        if ($actuel === null) {
            throw new \DomainException('Compte introuvable.', 404);
        }

        $cheminsASupprimer = [];
        Repository::enTransaction($this->pdo, function () use (
            $entrepriseId, $userId, $ent, $userRepo, $actuel, &$cheminsASupprimer, $admin, $ip
        ): void {
            if ($actuel['role'] === Roles::GESTIONNAIRE && (int) $actuel['actif'] === 1) {
                if ($userRepo->countActiveManagersForUpdate() <= 1) {
                    throw new \DomainException('Impossible de supprimer le dernier gestionnaire actif.', 409);
                }
            }

            // Collecte les photos d'anomalies (originales et miniatures) liées à ce conducteur avant suppression en cascade.
            $stPhotos = $this->pdo->prepare(
                'SELECT ap.chemin_stockage, ap.chemin_miniature
                 FROM anomalie_photos ap
                 INNER JOIN anomalies a ON a.id = ap.anomalie_id AND a.entreprise_id = ap.entreprise_id
                 WHERE a.entreprise_id = ? AND a.conducteur_id = ?'
            );
            $stPhotos->execute([$entrepriseId, $userId]);
            foreach ($stPhotos->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $rowPhoto) {
                foreach (['chemin_stockage', 'chemin_miniature'] as $col) {
                    $p = $rowPhoto[$col] ?? null;
                    if (is_string($p) && $p !== '') {
                        $cheminsASupprimer[] = $p;
                    }
                }
            }

            (new AffectationsRepository($this->pdo, $entrepriseId))->closeOpenForConducteur($userId, date('Y-m-d'));
            (new SessionsRepository($this->pdo, $entrepriseId))->deleteAllForUser($userId);
            $this->pdo->prepare('DELETE FROM utilisateurs WHERE id = ? AND entreprise_id = ?')->execute([$userId, $entrepriseId]);

            JournalAdminRepository::ajouter(
                $this->pdo,
                (string) $admin['id'],
                (string) $admin['nomComplet'],
                $entrepriseId,
                (string) $ent['nom'],
                'compte_supprime',
                trim((string) $actuel['prenom'] . ' ' . (string) $actuel['nom']),
                $ip
            );
        });

        // Nettoyage des fichiers physiques après commit.
        $baseUploads = realpath(dirname(__DIR__, 2) . '/storage/uploads');
        if ($baseUploads !== false) {
            foreach ($cheminsASupprimer as $rel) {
                $full = realpath($baseUploads . '/' . ltrim($rel, '/\\'));
                if ($full !== false && str_starts_with($full, $baseUploads) && is_file($full)) {
                    @unlink($full);
                }
            }
        }
    }

    /**
     * Envoie un lien de réinitialisation de mot de passe (1 h, usage unique, écrans 361/362).
     * Refusé si compte désactivé ou entreprise gelée.
     *
     * @param array<string, mixed> $admin
     */
    public function envoyerLienMdp(string $entrepriseId, string $userId, array $admin, string $ip): void
    {
        $ent = $this->chargerEntreprise($entrepriseId);
        if ((string) $ent['statut'] !== 'active') {
            throw new \DomainException('Impossible d’envoyer un lien : l’entreprise est gelée.', 409);
        }

        $userRepo = new UtilisateursRepository($this->pdo, $entrepriseId);
        $actuel = $userRepo->findById($userId);
        if ($actuel === null) {
            throw new \DomainException('Compte introuvable.', 404);
        }
        if ((int) $actuel['actif'] !== 1) {
            throw new \DomainException('Impossible d’envoyer un lien : ce compte est désactivé.', 409);
        }

        $jetonBrut = bin2hex(random_bytes(32));
        $jetonHash = hash('sha256', $jetonBrut);

        $repoMdp = new DemandesMotDePasseRepository($this->pdo, $entrepriseId);
        $repoMdp->fermerToutes($userId);
        $repoMdp->creer($userId, $jetonHash, 60);

        $ok = EntreprisesAdminService::envoyerInvitation(
            (string) $actuel['email'],
            (string) $actuel['prenom'],
            (string) $ent['nom'],
            $jetonBrut,
            false
        );
        if (!$ok) {
            $repoMdp->fermerToutes($userId);
            throw new \DomainException('L’envoi de l’e-mail a échoué. Vérifiez la configuration mail.', 502);
        }

        JournalAdminRepository::ajouter(
            $this->pdo,
            (string) $admin['id'],
            (string) $admin['nomComplet'],
            $entrepriseId,
            (string) $ent['nom'],
            'lien_mdp_envoye',
            trim((string) $actuel['prenom'] . ' ' . (string) $actuel['nom']),
            $ip
        );
    }

    /** @return array<string, mixed> */
    private function chargerEntreprise(string $entrepriseId): array
    {
        $st = $this->pdo->prepare('SELECT id, nom, statut FROM entreprises WHERE id = ? AND supprimee_le IS NULL LIMIT 1');
        $st->execute([$entrepriseId]);
        $row = $st->fetch(\PDO::FETCH_ASSOC);
        if ($row === false) {
            throw new \DomainException('Entreprise introuvable.', 404);
        }

        return $row;
    }
}
