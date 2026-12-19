<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * État technique des fournisseurs d'IA (pauses après quota épuisé, clé refusée ou panne) et journal des lectures.
 * Données communes à l'installation : aucune donnée d'entreprise n'y est lue, seuls des identifiants sont journalisés.
 * Si la migration 008 n'est pas appliquée, tout est ignoré sans bloquer la lecture.
 */
final class IaFournisseursRepository
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /** @return array<string, array{pause_jusqu_au: ?string, motif: ?string, derniere_erreur: ?string, derniere_reussite: ?string}> */
    public function etats(): array
    {
        try {
            $s = $this->pdo->query('SELECT fournisseur, pause_jusqu_au, motif, derniere_erreur, derniere_reussite FROM ia_fournisseurs_etat');
            $o = [];
            while ($s !== false && ($r = $s->fetch(\PDO::FETCH_ASSOC)) !== false) {
                $o[(string) $r['fournisseur']] = [
                    'pause_jusqu_au' => $r['pause_jusqu_au'] !== null ? (string) $r['pause_jusqu_au'] : null,
                    'motif' => $r['motif'] !== null ? (string) $r['motif'] : null,
                    'derniere_erreur' => $r['derniere_erreur'] !== null ? (string) $r['derniere_erreur'] : null,
                    'derniere_reussite' => $r['derniere_reussite'] !== null ? (string) $r['derniere_reussite'] : null,
                ];
            }

            return $o;
        } catch (\PDOException) {
            return [];
        }
    }

    public function estEnPause(string $fournisseur): bool
    {
        try {
            $s = $this->pdo->prepare('SELECT 1 FROM ia_fournisseurs_etat WHERE fournisseur = ? AND pause_jusqu_au > NOW()');
            $s->execute([$fournisseur]);

            return $s->fetchColumn() !== false;
        } catch (\PDOException) {
            return false;
        }
    }

    public function mettreEnPause(string $fournisseur, int $secondes, string $motif, string $erreur): void
    {
        $this->ecrire(
            'INSERT INTO ia_fournisseurs_etat (fournisseur, pause_jusqu_au, motif, derniere_erreur) VALUES (?, NOW() + INTERVAL ? SECOND, ?, ?)
             ON DUPLICATE KEY UPDATE pause_jusqu_au = VALUES(pause_jusqu_au), motif = VALUES(motif), derniere_erreur = VALUES(derniere_erreur)',
            [$fournisseur, max(1, $secondes), mb_substr($motif, 0, 20), mb_substr($erreur, 0, 255)]
        );
    }

    public function noterReussite(string $fournisseur): void
    {
        $this->ecrire(
            'INSERT INTO ia_fournisseurs_etat (fournisseur, pause_jusqu_au, motif, derniere_reussite) VALUES (?, NULL, NULL, NOW())
             ON DUPLICATE KEY UPDATE pause_jusqu_au = NULL, motif = NULL, derniere_reussite = NOW()',
            [$fournisseur]
        );
    }

    /** Lève la pause d'un fournisseur (commande scripts/ia-fournisseurs.php --reprendre=nom). */
    public function reprendre(string $fournisseur): void
    {
        $this->ecrire('UPDATE ia_fournisseurs_etat SET pause_jusqu_au = NULL, motif = NULL WHERE fournisseur = ?', [$fournisseur]);
    }

    public function journaliser(?string $factureId, ?string $entrepriseId, string $fournisseur, string $modele, string $resultat, ?int $statutHttp, int $dureeMs): void
    {
        $this->ecrire(
            'INSERT INTO ia_lectures_journal (facture_id, entreprise_id, fournisseur, modele, resultat, statut_http, duree_ms) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$factureId, $entrepriseId, $fournisseur, mb_substr($modele, 0, 120), $resultat, $statutHttp !== null && $statutHttp > 0 ? $statutHttp : null, max(0, $dureeMs)]
        );
    }

    /**
     * Lectures des dernières 24 heures par fournisseur et résultat (commande de suivi).
     *
     * @return list<array{fournisseur: string, resultat: string, nombre: int}>
     */
    public function bilan24h(): array
    {
        try {
            $s = $this->pdo->query(
                'SELECT fournisseur, resultat, COUNT(*) AS nombre FROM ia_lectures_journal
                  WHERE cree_le > NOW() - INTERVAL 1 DAY GROUP BY fournisseur, resultat ORDER BY fournisseur, resultat'
            );

            return $s === false ? [] : array_map(
                static fn (array $r): array => ['fournisseur' => (string) $r['fournisseur'], 'resultat' => (string) $r['resultat'], 'nombre' => (int) $r['nombre']],
                $s->fetchAll(\PDO::FETCH_ASSOC)
            );
        } catch (\PDOException) {
            return [];
        }
    }

    /** Supprime le journal de plus de $jours jours (script de purge). */
    public static function purgerJournal(\PDO $pdo, int $jours = 90): int
    {
        try {
            $s = $pdo->prepare('DELETE FROM ia_lectures_journal WHERE cree_le < NOW() - INTERVAL ? DAY');
            $s->execute([max(1, $jours)]);

            return $s->rowCount();
        } catch (\PDOException) {
            return 0;
        }
    }

    /** @param list<mixed> $params */
    private function ecrire(string $sql, array $params): void
    {
        try {
            $this->pdo->prepare($sql)->execute($params);
        } catch (\PDOException $e) {
            error_log('[ia-fournisseurs] ' . $e->getMessage());
        }
    }
}
