<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

/**
 * Journal immuable des actions d'administration (uniquement ajouter et lire).
 * Requêtes multi-entreprises réservées à src/Admin/.
 */
final class JournalAdminRepository
{
    /**
     * Ajoute une ligne au journal (dans la transaction courante s'il y en a une).
     * Ne jamais passer de mot de passe, jeton ou code de sécurité dans $detail.
     */
    public static function ajouter(
        \PDO $pdo,
        ?string $administrateurId,
        string $administrateurNom,
        ?string $entrepriseId,
        ?string $entrepriseNom,
        string $action,
        string $detail = '',
        string $ip = ''
    ): void {
        $stmt = $pdo->prepare(
            'INSERT INTO journal_admin
                (administrateur_id, administrateur_nom, entreprise_id, entreprise_nom, action, detail, ip)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $administrateurId,
            mb_substr(trim($administrateurNom), 0, 160, 'UTF-8'),
            $entrepriseId,
            $entrepriseNom !== null ? mb_substr(trim($entrepriseNom), 0, 160, 'UTF-8') : null,
            mb_substr(trim($action), 0, 64, 'UTF-8'),
            mb_substr(trim($detail), 0, 255, 'UTF-8'),
            mb_substr(trim($ip), 0, 45, 'UTF-8'),
        ]);
    }

    /**
     * Lit les entrées du journal avec filtres serveur et pagination.
     *
     * @param array<string, mixed> $filtres
     * @return array{lignes: list<array<string, mixed>>, total: int, page: int, parPage: int}
     */
    public static function lire(\PDO $pdo, array $filtres = [], int $page = 1, int $parPage = 20): array
    {
        $page = max(1, $page);
        $parPage = max(1, min(1000, $parPage));
        $where = [];
        $params = [];

        if (!empty($filtres['recherche']) && is_string($filtres['recherche'])) {
            $q = '%' . trim($filtres['recherche']) . '%';
            $where[] = '(entreprise_nom LIKE ? OR administrateur_nom LIKE ? OR detail LIKE ?)';
            $params[] = $q;
            $params[] = $q;
            $params[] = $q;
        }
        if (!empty($filtres['entrepriseId']) && is_string($filtres['entrepriseId'])) {
            $where[] = 'entreprise_id = ?';
            $params[] = trim($filtres['entrepriseId']);
        }
        if (!empty($filtres['action']) && is_string($filtres['action'])) {
            $act = trim($filtres['action']);
            if ($act === 'connexion') {
                $where[] = "action IN ('connexion_reussie','connexion_refusee','deconnexion','code_refuse')";
            } elseif ($act === 'virement') {
                $where[] = "action IN ('virement_enregistre','virement_modifie','forfait_retire','virement_relance')";
            } elseif ($act === 'entreprise') {
                $where[] = "action IN ('entreprise_creee','entreprise_modifiee','entreprise_gelee','entreprise_reactivee','entreprise_supprimee','entreprise_restauree','entreprise_effacee','essai_prolonge')";
            } elseif ($act === 'compte') {
                $where[] = "action IN ('compte_cree','compte_modifie','compte_desactive','compte_reactive','compte_supprime','lien_mdp_envoye')";
            } elseif ($act === 'consultation') {
                $where[] = "action IN ('consultation_debut','consultation_fin')";
            } else {
                $where[] = 'action = ?';
                $params[] = $act;
            }
        }
        if (!empty($filtres['actions']) && is_array($filtres['actions'])) {
            $liste = array_values(array_filter($filtres['actions'], static fn (mixed $v): bool => is_string($v) && $v !== ''));
            if ($liste !== []) {
                $placeholders = implode(',', array_fill(0, count($liste), '?'));
                $where[] = "action IN ({$placeholders})";
                foreach ($liste as $a) {
                    $params[] = $a;
                }
            }
        }
        if (!empty($filtres['debut']) && is_string($filtres['debut']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $filtres['debut']) === 1) {
            $where[] = 'cree_le >= ?';
            $params[] = $filtres['debut'] . ' 00:00:00';
        }
        if (!empty($filtres['fin']) && is_string($filtres['fin']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $filtres['fin']) === 1) {
            $where[] = 'cree_le <= ?';
            $params[] = $filtres['fin'] . ' 23:59:59';
        }

        $sqlWhere = $where !== [] ? 'WHERE ' . implode(' AND ', $where) : '';

        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM journal_admin {$sqlWhere}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $parPage;
        $stmt = $pdo->prepare(
            "SELECT id, administrateur_id, administrateur_nom, entreprise_id, entreprise_nom, action, detail, ip, cree_le
             FROM journal_admin
             {$sqlWhere}
             ORDER BY id DESC
             LIMIT {$parPage} OFFSET {$offset}"
        );
        $stmt->execute($params);
        $rows = $stmt->fetchAll(\PDO::FETCH_ASSOC) ?: [];

        $lignes = array_map(static fn (array $r): array => [
            'id' => (int) $r['id'],
            'administrateurId' => $r['administrateur_id'] !== null ? (string) $r['administrateur_id'] : null,
            'administrateurNom' => (string) $r['administrateur_nom'],
            'entrepriseId' => $r['entreprise_id'] !== null ? (string) $r['entreprise_id'] : null,
            'entrepriseNom' => $r['entreprise_nom'] !== null ? (string) $r['entreprise_nom'] : null,
            'action' => (string) $r['action'],
            'detail' => (string) $r['detail'],
            'ip' => (string) $r['ip'],
            'creeLe' => (string) $r['cree_le'],
        ], $rows);

        return [
            'lignes' => $lignes,
            'total' => $total,
            'page' => $page,
            'parPage' => $parPage,
        ];
    }
}
