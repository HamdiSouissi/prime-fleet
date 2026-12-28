<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Factures (justificatifs photo ou PDF) et leur cycle : en lecture, à vérifier, illisible, validée, refusée.
 */
final class FacturesRepository extends Repository
{
    public const A_VERIFIER = ['en_lecture', 'a_verifier', 'illisible'];

    private const SELECT = 'SELECT f.id, f.entreprise_id, f.statut, f.nom_affiche, f.chemin_stockage, f.chemin_miniature, f.mime, f.taille,
                f.sha256, f.fournisseur, f.date_facture, f.categorie, f.montant_centimes, f.tva_centimes, f.litres, f.km,
                f.plaque_lue, f.vehicule_id, f.doublon_de, f.motif_refus, f.precision_refus, f.depense_id,
                f.lecture_debut, f.lecture_essais, f.cree_par, f.valide_par, f.cree_le, f.mis_a_jour_le,
                v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                cp.prenom AS cree_par_prenom, cp.nom AS cree_par_nom, vp.prenom AS valide_par_prenom,
                cp.role AS cree_par_role
         FROM factures f
         LEFT JOIN vehicules v ON v.id = f.vehicule_id AND v.entreprise_id = f.entreprise_id
         LEFT JOIN utilisateurs cp ON cp.id = f.cree_par AND cp.entreprise_id = f.entreprise_id
         LEFT JOIN utilisateurs vp ON vp.id = f.valide_par AND vp.entreprise_id = f.entreprise_id';

    /** @return array<string, mixed>|null */
    public function find(string $id): ?array
    {
        return $this->fetchOne(self::SELECT . ' WHERE f.entreprise_id = ? AND f.id = ?', [$this->entreprise(), $id]);
    }

    /** @return array<string, mixed>|null facture liée à une dépense */
    public function findParDepense(string $depenseId): ?array
    {
        return $this->fetchOne(self::SELECT . ' WHERE f.entreprise_id = ? AND f.depense_id = ? LIMIT 1', [$this->entreprise(), $depenseId]);
    }

    /**
     * @param array<string, mixed> $d
     */
    public function creer(array $d): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO factures (id, entreprise_id, statut, nom_affiche, chemin_stockage, chemin_miniature, mime, taille, sha256,
                vehicule_id, cree_par) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id, $this->entreprise(), $d['statut'], $d['nom_affiche'], $d['chemin_stockage'], $d['chemin_miniature'],
                $d['mime'], $d['taille'], $d['sha256'], $d['vehicule_id'], $d['cree_par'],
            ]
        );

        return $id;
    }

    /**
     * @param array{statut?: ?string, q?: ?string} $f
     * @return list<array<string, mixed>>
     */
    public function liste(array $f, int $limite = 300): array
    {
        $sql = self::SELECT . ' WHERE f.entreprise_id = ?';
        $p = [$this->entreprise()];
        $s = $f['statut'] ?? null;
        if ($s === 'a_verifier') {
            $sql .= " AND f.statut IN ('en_lecture','a_verifier','illisible')";
        } elseif ($s === 'validee') {
            $sql .= " AND f.statut IN ('validee','justificatif')";
        } elseif ($s === 'refusee') {
            $sql .= " AND f.statut = 'refusee'";
        }
        if (!empty($f['q'])) {
            $m = '%' . $f['q'] . '%';
            $sql .= ' AND (f.fournisseur LIKE ? OR v.plaque LIKE ? OR v.modele LIKE ? OR v.marque LIKE ? OR CAST(f.montant_centimes / 100 AS CHAR) LIKE ?)';
            array_push($p, $m, $m, $m, $m, $m);
        }
        $sql .= ' ORDER BY f.cree_le DESC LIMIT ' . max(1, min(1000, $limite));

        return $this->fetchAll($sql, $p);
    }

    /** @return array{aVerifier: int, toutes: int} */
    public function compteurs(): array
    {
        $r = $this->fetchOne(
            "SELECT SUM(statut IN ('en_lecture','a_verifier','illisible')) AS av, COUNT(*) AS t FROM factures
             WHERE entreprise_id = ? AND statut <> 'justificatif'",
            [$this->entreprise()]
        );

        return ['aVerifier' => (int) ($r['av'] ?? 0), 'toutes' => (int) ($r['t'] ?? 0)];
    }

    /** Factures envoyées par un conducteur donné. @return list<array<string, mixed>> */
    public function listPourConducteur(string $conducteurId, int $limite = 100): array
    {
        return $this->fetchAll(
            self::SELECT . " WHERE f.entreprise_id = ? AND f.cree_par = ? AND f.statut <> 'justificatif'
             ORDER BY f.cree_le DESC LIMIT " . max(1, min($limite, 200)),
            [$this->entreprise(), $conducteurId]
        );
    }

    public function countMoisConducteur(string $conducteurId, string $moisYm): int
    {
        $debut = $moisYm . '-01 00:00:00';
        $fin = (new \DateTimeImmutable($moisYm . '-01'))->modify('+1 month')->format('Y-m-d 00:00:00');
        $r = $this->fetchOne(
            "SELECT COUNT(*) AS n FROM factures
             WHERE entreprise_id = ? AND cree_par = ? AND statut <> 'justificatif'
               AND cree_le >= ? AND cree_le < ?",
            [$this->entreprise(), $conducteurId, $debut, $fin]
        );

        return (int) ($r['n'] ?? 0);
    }

    public function countDepuisConducteurs(string $dateDebutYmd): int
    {
        $r = $this->fetchOne(
            "SELECT COUNT(*) AS n
             FROM factures f
             INNER JOIN utilisateurs u ON u.id = f.cree_par AND u.entreprise_id = f.entreprise_id
             WHERE f.entreprise_id = ? AND u.role = 'conducteur' AND f.statut <> 'justificatif'
               AND f.cree_le >= ?",
            [$this->entreprise(), $dateDebutYmd . ' 00:00:00']
        );

        return (int) ($r['n'] ?? 0);
    }

    /** Réserve une facture pour la lecture (une seule lecture à la fois). */
    public function reserverLecture(string $id): bool
    {
        $s = $this->run(
            "UPDATE factures SET lecture_debut = NOW(), lecture_essais = lecture_essais + 1
             WHERE entreprise_id = ? AND id = ? AND statut = 'en_lecture'
               AND (lecture_debut IS NULL OR lecture_debut < (NOW() - INTERVAL 5 MINUTE))",
            [$this->entreprise(), $id]
        );

        return $s->rowCount() === 1;
    }

    /** @param array<string, mixed> $lu */
    public function enregistrerLecture(string $id, string $statut, array $lu): void
    {
        $this->run(
            'UPDATE factures SET statut = ?, lecture_fin = NOW(), fournisseur = ?, date_facture = ?, categorie = ?, montant_centimes = ?,
                tva_centimes = ?, litres = ?, km = ?, plaque_lue = ?, vehicule_id = ?, doublon_de = ?
             WHERE entreprise_id = ? AND id = ? AND statut = \'en_lecture\'',
            [
                $statut, $lu['fournisseur'] ?? null, $lu['date'] ?? null, $lu['categorie'] ?? null, $lu['montant'] ?? null,
                $lu['tva'] ?? null, $lu['litres'] ?? null, $lu['km'] ?? null, $lu['plaque'] ?? null, $lu['vehicule_id'] ?? null,
                $lu['doublon_de'] ?? null, $this->entreprise(), $id,
            ]
        );
    }

    /** Informations relues par le conducteur avant la validation du gestionnaire. @param array<string, mixed> $lu */
    public function completer(string $id, string $conducteurId, array $lu): void
    {
        $this->run(
            "UPDATE factures SET statut = 'a_verifier', categorie = ?, fournisseur = ?, date_facture = ?, montant_centimes = ?, litres = ?, km = ?
             WHERE entreprise_id = ? AND id = ? AND cree_par = ? AND statut IN ('a_verifier', 'illisible')",
            [$lu['categorie'], $lu['fournisseur'], $lu['date'], $lu['montant'], $lu['litres'], $lu['km'], $this->entreprise(), $id, $conducteurId]
        );
    }

    /** Annule l'essai compté par reserverLecture (aucun fournisseur n'a été interrogé). La facture reste réservée 5 minutes. */
    public function rendreEssai(string $id): void
    {
        $this->run(
            "UPDATE factures SET lecture_essais = GREATEST(lecture_essais, 1) - 1 WHERE entreprise_id = ? AND id = ? AND statut = 'en_lecture'",
            [$this->entreprise(), $id]
        );
    }

    /** Mémorise le fournisseur d'IA et le modèle qui ont lu la facture (ignoré si la migration 008 manque). */
    public function noterLecteur(string $id, string $fournisseur, string $modele): void
    {
        try {
            $this->run(
                'UPDATE factures SET lecture_fournisseur = ?, lecture_modele = ? WHERE entreprise_id = ? AND id = ?',
                [mb_substr($fournisseur, 0, 40), mb_substr($modele, 0, 120), $this->entreprise(), $id]
            );
        } catch (\PDOException $e) {
            error_log('[lecture-facture] ' . $e->getMessage());
        }
    }

    /** Remet en lecture une facture illisible (nouvelle tentative). */
    public function relancer(string $id): void
    {
        $this->run(
            "UPDATE factures SET statut = 'en_lecture', lecture_debut = NULL, lecture_essais = 0 WHERE entreprise_id = ? AND id = ? AND statut = 'illisible'",
            [$this->entreprise(), $id]
        );
    }

    public function marquerValidee(string $id, string $depenseId, ?string $par, ?string $vehiculeId): void
    {
        $this->run(
            "UPDATE factures SET statut = 'validee', depense_id = ?, valide_par = ?, vehicule_id = COALESCE(?, vehicule_id) WHERE entreprise_id = ? AND id = ?",
            [$depenseId, $par, $vehiculeId, $this->entreprise(), $id]
        );
    }

    public function lierDepense(string $id, string $depenseId): void
    {
        $this->run(
            "UPDATE factures SET statut = 'justificatif', depense_id = ? WHERE entreprise_id = ? AND id = ? AND statut IN ('justificatif','illisible','a_verifier')",
            [$depenseId, $this->entreprise(), $id]
        );
    }

    public function marquerLiee(string $id, string $depenseId, string $statut, ?string $par): void
    {
        $this->run(
            'UPDATE factures SET statut = ?, depense_id = ?, valide_par = ? WHERE entreprise_id = ? AND id = ?',
            [$statut, $depenseId, $par, $this->entreprise(), $id]
        );
    }

    public function refuser(string $id, string $motif, ?string $precision, ?string $par): void
    {
        $this->run(
            "UPDATE factures SET statut = 'refusee', motif_refus = ?, precision_refus = ?, valide_par = ? WHERE entreprise_id = ? AND id = ?",
            [$motif, $precision, $par, $this->entreprise(), $id]
        );
    }

    public function supprimer(string $id): void
    {
        $this->run('DELETE FROM factures WHERE entreprise_id = ? AND id = ?', [$this->entreprise(), $id]);
    }

    /** Factures en attente de lecture (script de lecture, toutes entreprises, CLI uniquement). @return list<array{id: string, entreprise_id: string}> */
    public static function enAttenteDeLecture(\PDO $pdo, int $limite = 20): array
    {
        $s = $pdo->query(
            "SELECT f.id, f.entreprise_id FROM factures f
             INNER JOIN entreprises e ON e.id = f.entreprise_id AND e.statut = 'active' AND e.supprimee_le IS NULL
             WHERE f.statut = 'en_lecture'
               AND (f.lecture_debut IS NULL OR f.lecture_debut < (NOW() - INTERVAL 5 MINUTE)) AND f.lecture_essais < 3
             ORDER BY f.cree_le LIMIT " . max(1, $limite)
        );

        return $s === false ? [] : array_map(static fn (array $r): array => ['id' => (string) $r['id'], 'entreprise_id' => (string) $r['entreprise_id']], $s->fetchAll(\PDO::FETCH_ASSOC));
    }

    /** Toutes les factures « en lecture » épuisées (3 essais) sont passées à illisible. */
    public static function abandonnerLecturesEpuisees(\PDO $pdo): void
    {
        $pdo->exec("UPDATE factures SET statut = 'illisible', lecture_fin = NOW() WHERE statut = 'en_lecture' AND lecture_essais >= 3 AND lecture_debut < (NOW() - INTERVAL 5 MINUTE)");
    }

    /** @return list<string> chemins référencés (script de purge CLI) */
    public static function listAllChemins(\PDO $pdo): array
    {
        $s = $pdo->query('SELECT chemin_stockage, chemin_miniature FROM factures');
        $o = [];
        while ($s !== false && ($r = $s->fetch(\PDO::FETCH_ASSOC)) !== false) {
            foreach (['chemin_stockage', 'chemin_miniature'] as $c) {
                if (is_string($r[$c] ?? null) && $r[$c] !== '') {
                    $o[] = $r[$c];
                }
            }
        }

        return $o;
    }
}
