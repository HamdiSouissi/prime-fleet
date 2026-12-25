<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Dépenses (coûts réels) et catégories personnelles, cloisonnées par entreprise_id.
 * Les montants sont stockés et manipulés en centimes.
 */
final class DepensesRepository extends Repository
{
    public const CATEGORIES = ['carburant', 'assurance', 'entretien', 'reparations', 'autre'];

    private const SELECT = 'SELECT d.id, d.vehicule_id, d.conducteur_id, d.categorie, d.categorie_perso_id, d.libelle,
                d.date_depense, d.montant_centimes, d.tva_centimes, d.fournisseur, d.note, d.km, d.litres,
                d.facture_id, d.cree_par, d.cree_le,
                v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque,
                c.prenom AS cond_prenom, c.nom AS cond_nom,
                p.nom AS categorie_perso_nom, ap.prenom AS ajoute_par,
                f.statut AS facture_statut, f.mime AS facture_mime, f.cree_le AS facture_cree_le
         FROM depenses d
         LEFT JOIN vehicules v ON v.id = d.vehicule_id AND v.entreprise_id = d.entreprise_id
         LEFT JOIN utilisateurs c ON c.id = d.conducteur_id AND c.entreprise_id = d.entreprise_id
         LEFT JOIN categories_depense p ON p.id = d.categorie_perso_id AND p.entreprise_id = d.entreprise_id
         LEFT JOIN utilisateurs ap ON ap.id = d.cree_par AND ap.entreprise_id = d.entreprise_id
         LEFT JOIN factures f ON f.id = d.facture_id AND f.entreprise_id = d.entreprise_id';

    /** @return array<string, mixed>|null */
    public function find(string $id): ?array
    {
        return $this->fetchOne(self::SELECT . ' WHERE d.entreprise_id = ? AND d.id = ?', [$this->entreprise(), $id]);
    }

    /**
     * @param array{vehicule_id?: ?string, conducteur_id?: ?string, du?: ?string, au?: ?string, categorie?: ?string} $f
     * @return list<array<string, mixed>>
     */
    public function liste(array $f, int $limite = 500): array
    {
        $sql = self::SELECT . ' WHERE d.entreprise_id = ?';
        $params = [$this->entreprise()];
        if (!empty($f['vehicule_id'])) {
            $sql .= ' AND d.vehicule_id = ?';
            $params[] = $f['vehicule_id'];
        }
        if (!empty($f['conducteur_id'])) {
            $sql .= ' AND d.conducteur_id = ?';
            $params[] = $f['conducteur_id'];
        }
        if (!empty($f['du'])) {
            $sql .= ' AND d.date_depense >= ?';
            $params[] = $f['du'];
        }
        if (!empty($f['au'])) {
            $sql .= ' AND d.date_depense <= ?';
            $params[] = $f['au'];
        }
        if (!empty($f['categorie'])) {
            $sql .= ' AND d.categorie = ?';
            $params[] = $f['categorie'];
        }
        $sql .= ' ORDER BY d.date_depense DESC, d.cree_le DESC LIMIT ' . max(1, min(5000, $limite));

        return $this->fetchAll($sql, $params);
    }

    /**
     * Conducteur affecté au véhicule à la date donnée (historique des affectations).
     */
    public function conducteurAuJour(string $vehiculeId, string $date): ?string
    {
        $row = $this->fetchOne(
            'SELECT conducteur_id FROM affectations
             WHERE entreprise_id = ? AND vehicule_id = ? AND debut <= ? AND (fin IS NULL OR fin >= ?)
             ORDER BY debut DESC LIMIT 1',
            [$this->entreprise(), $vehiculeId, $date, $date]
        );

        return $row === null ? null : (string) $row['conducteur_id'];
    }

    /** @param array<string, mixed> $d @return string identifiant */
    public function creer(array $d): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO depenses (id, entreprise_id, vehicule_id, conducteur_id, categorie, categorie_perso_id, libelle,
                date_depense, montant_centimes, tva_centimes, fournisseur, note, km, litres, facture_id, cree_par)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id, $this->entreprise(), $d['vehicule_id'], $d['conducteur_id'], $d['categorie'], $d['categorie_perso_id'],
                $d['libelle'], $d['date_depense'], $d['montant_centimes'], $d['tva_centimes'], $d['fournisseur'],
                $d['note'], $d['km'], $d['litres'], $d['facture_id'], $d['cree_par'],
            ]
        );

        return $id;
    }

    /** @param array<string, mixed> $d */
    public function modifier(string $id, array $d): void
    {
        $this->run(
            'UPDATE depenses SET vehicule_id = ?, conducteur_id = ?, categorie = ?, categorie_perso_id = ?, libelle = ?,
                date_depense = ?, montant_centimes = ?, tva_centimes = ?, fournisseur = ?, note = ?, km = ?, litres = ?
             WHERE entreprise_id = ? AND id = ?',
            [
                $d['vehicule_id'], $d['conducteur_id'], $d['categorie'], $d['categorie_perso_id'], $d['libelle'],
                $d['date_depense'], $d['montant_centimes'], $d['tva_centimes'], $d['fournisseur'], $d['note'],
                $d['km'], $d['litres'], $this->entreprise(), $id,
            ]
        );
    }

    public function supprimer(string $id): void
    {
        $this->run('DELETE FROM depenses WHERE entreprise_id = ? AND id = ?', [$this->entreprise(), $id]);
    }

    public function lierFacture(string $depenseId, string $factureId): void
    {
        $this->run(
            'UPDATE depenses SET facture_id = ? WHERE entreprise_id = ? AND id = ?',
            [$factureId, $this->entreprise(), $depenseId]
        );
    }

    /** Doublon éventuel : même fournisseur, même date, même montant (dépense existante). */
    public function doublonPossible(?string $fournisseur, ?string $date, ?int $montant): ?array
    {
        if ($fournisseur === null || $date === null || $montant === null) {
            return null;
        }

        return $this->fetchOne(
            self::SELECT . ' WHERE d.entreprise_id = ? AND LOWER(d.fournisseur) = LOWER(?) AND d.date_depense = ?
               AND d.montant_centimes = ? ORDER BY d.cree_le DESC LIMIT 1',
            [$this->entreprise(), $fournisseur, $date, $montant]
        );
    }

    // ------------------------------------------------------------ agrégats

    /** @return array{total: int, parCategorie: array<string, int>, parMois: array<string, array<string, int>>} */
    public function agregats(string $du, string $au): array
    {
        $rows = $this->fetchAll(
            'SELECT categorie, DATE_FORMAT(date_depense, \'%Y-%m\') AS mois, SUM(montant_centimes) AS total
             FROM depenses WHERE entreprise_id = ? AND date_depense BETWEEN ? AND ?
             GROUP BY categorie, mois',
            [$this->entreprise(), $du, $au]
        );
        $total = 0;
        $parCat = array_fill_keys(self::CATEGORIES, 0);
        $parMois = [];
        foreach ($rows as $r) {
            $t = (int) $r['total'];
            $total += $t;
            $parCat[(string) $r['categorie']] += $t;
            $parMois[(string) $r['mois']][(string) $r['categorie']] = $t;
        }

        return ['total' => $total, 'parCategorie' => $parCat, 'parMois' => $parMois];
    }

    /**
     * Coût par véhicule sur la période. Les dépenses « toute la flotte » sont réparties à parts égales
     * entre les véhicules non archivés.
     *
     * @return list<array<string, mixed>>
     */
    public function parVehicule(string $du, string $au): array
    {
        $vehicules = $this->fetchAll(
            'SELECT id, marque, modele, plaque, archive_le FROM vehicules WHERE entreprise_id = ?',
            [$this->entreprise()]
        );
        $couts = [];
        $parCat = [];
        foreach ($this->fetchAll(
            'SELECT vehicule_id, categorie, SUM(montant_centimes) AS total FROM depenses
             WHERE entreprise_id = ? AND date_depense BETWEEN ? AND ? GROUP BY vehicule_id, categorie',
            [$this->entreprise(), $du, $au]
        ) as $r) {
            $cle = (string) ($r['vehicule_id'] ?? '');
            $couts[$cle] = ($couts[$cle] ?? 0) + (int) $r['total'];
            $parCat[$cle][(string) $r['categorie']] = (int) $r['total'];
        }
        $flotte = $couts[''] ?? 0;
        $actifs = array_values(array_filter($vehicules, static fn (array $v): bool => $v['archive_le'] === null));
        $part = count($actifs) > 0 ? intdiv($flotte, count($actifs)) : 0;
        $kmParVeh = $this->kmParcourus($du, $au);

        $liste = [];
        foreach ($vehicules as $v) {
            $id = (string) $v['id'];
            $cout = ($couts[$id] ?? 0) + ($v['archive_le'] === null ? $part : 0);
            if ($cout === 0 && !isset($kmParVeh[$id])) {
                continue;
            }
            if ($cout === 0 && $v['archive_le'] !== null) {
                continue;
            }
            $km = $kmParVeh[$id] ?? null;
            $cats = array_fill_keys(self::CATEGORIES, 0);
            foreach ($parCat[$id] ?? [] as $c => $m) {
                $cats[$c] = $m;
            }
            if ($v['archive_le'] === null && $part > 0) {
                $cats['assurance'] += $part; // la part de l'assurance de flotte est une assurance
            }
            $liste[] = [
                'vehiculeId' => $id,
                'parCategorie' => $cats,
                'marque' => (string) $v['marque'],
                'modele' => (string) $v['modele'],
                'plaque' => (string) $v['plaque'],
                'coutCentimes' => $cout,
                'km' => $km,
                'coutKmCentimes' => ($km !== null && $km > 0) ? $cout / $km : null,
            ];
        }
        usort($liste, static function (array $a, array $b): int {
            return ($b['coutKmCentimes'] ?? -1) <=> ($a['coutKmCentimes'] ?? -1) ?: $b['coutCentimes'] <=> $a['coutCentimes'];
        });

        return $liste;
    }

    /**
     * Coût par conducteur (conducteur affecté au véhicule à la date de la dépense) et kilomètres parcourus
     * pendant ses affectations.
     *
     * @return list<array<string, mixed>>
     */
    public function parConducteur(string $du, string $au): array
    {
        $rows = $this->fetchAll(
            'SELECT d.conducteur_id, u.prenom, u.nom, SUM(d.montant_centimes) AS total
             FROM depenses d LEFT JOIN utilisateurs u ON u.id = d.conducteur_id AND u.entreprise_id = d.entreprise_id
             WHERE d.entreprise_id = ? AND d.date_depense BETWEEN ? AND ? AND d.vehicule_id IS NOT NULL
             GROUP BY d.conducteur_id, u.prenom, u.nom',
            [$this->entreprise(), $du, $au]
        );
        $km = $this->kmParConducteur($du, $au);
        // Véhicule principal de chaque conducteur : celui où il a le plus dépensé sur la période.
        $vehiculesConducteur = [];
        $parVeh = $this->fetchAll(
            'SELECT d.conducteur_id, v.marque, v.modele, SUM(d.montant_centimes) AS total
             FROM depenses d JOIN vehicules v ON v.id = d.vehicule_id AND v.entreprise_id = d.entreprise_id
             WHERE d.entreprise_id = ? AND d.date_depense BETWEEN ? AND ?
             GROUP BY d.conducteur_id, d.vehicule_id, v.marque, v.modele ORDER BY total DESC',
            [$this->entreprise(), $du, $au]
        );
        foreach ($parVeh as $pv) {
            $cle = $pv['conducteur_id'] !== null ? (string) $pv['conducteur_id'] : '';
            $vehiculesConducteur[$cle] ??= trim((string) $pv['marque'] . ' ' . (string) $pv['modele']);
        }
        $liste = [];
        foreach ($rows as $r) {
            $cid = $r['conducteur_id'] !== null ? (string) $r['conducteur_id'] : '';
            $k = $km[$cid] ?? null;
            $liste[] = [
                'conducteurId' => $cid !== '' ? $cid : null,
                'vehicule' => $vehiculesConducteur[$cid] ?? null,
                'prenom' => $r['prenom'] !== null ? (string) $r['prenom'] : null,
                'nom' => $r['nom'] !== null ? (string) $r['nom'] : null,
                'coutCentimes' => (int) $r['total'],
                'km' => $k,
                'coutKmCentimes' => ($k !== null && $k > 0) ? ((int) $r['total']) / $k : null,
            ];
        }
        usort($liste, static fn (array $a, array $b): int => ($b['coutKmCentimes'] ?? -1) <=> ($a['coutKmCentimes'] ?? -1) ?: $b['coutCentimes'] <=> $a['coutCentimes']);

        return $liste;
    }

    // ----------------------------------------------------------- kilomètres

    /**
     * Relevés kilométriques connus par véhicule : fiche (km initial et actuel), dépenses et échéances faites.
     *
     * @return array<string, list<array{0: string, 1: int}>> véhicule => [[date, km], ...] triés par date
     */
    public function releves(): array
    {
        $e = $this->entreprise();
        $rows = $this->fetchAll(
            "SELECT vehicule_id, d AS date_releve, km FROM (
                SELECT id AS vehicule_id, date_km_initial AS d, km_initial AS km FROM vehicules WHERE entreprise_id = ?
                UNION ALL
                SELECT id, date_releve_km, kilometrage FROM vehicules WHERE entreprise_id = ?
                UNION ALL
                SELECT vehicule_id, date_depense, km FROM depenses WHERE entreprise_id = ? AND vehicule_id IS NOT NULL AND km IS NOT NULL
                UNION ALL
                SELECT vehicule_id, fait_le, fait_km FROM echeances
                  WHERE entreprise_id = ? AND vehicule_id IS NOT NULL AND fait_le IS NOT NULL AND fait_km IS NOT NULL
             ) r WHERE d IS NOT NULL AND km IS NOT NULL AND km > 0 ORDER BY vehicule_id, d, km",
            [$e, $e, $e, $e]
        );
        $out = [];
        foreach ($rows as $r) {
            $out[(string) $r['vehicule_id']][] = [(string) $r['date_releve'], (int) $r['km']];
        }

        return $out;
    }

    /** Kilomètre estimé d'un véhicule à une date : dernier relevé ≤ date, sinon null. @param list<array{0: string, 1: int}> $rel */
    public static function kmA(array $rel, string $date): ?int
    {
        $km = null;
        foreach ($rel as [$d, $k]) {
            if ($d <= $date) {
                $km = $k;
            }
        }

        return $km;
    }

    /** @return array<string, int> kilomètres parcourus par véhicule sur la période (≥ 2 relevés nécessaires) */
    public function kmParcourus(string $du, string $au): array
    {
        $out = [];
        foreach ($this->releves() as $vid => $rel) {
            $fin = self::kmA($rel, $au);
            $debut = self::kmA($rel, $du);
            if ($debut === null) {
                // Pas de relevé avant le début : on part du premier relevé connu s'il est dans la période.
                $premier = $rel[0];
                $debut = $premier[0] <= $au ? $premier[1] : null;
            }
            if ($fin !== null && $debut !== null && $fin > $debut) {
                $out[$vid] = $fin - $debut;
            }
        }

        return $out;
    }

    /** @return array<string, int> kilomètres parcourus par conducteur, pendant ses affectations sur la période */
    private function kmParConducteur(string $du, string $au): array
    {
        $rel = $this->releves();
        $aff = $this->fetchAll(
            'SELECT vehicule_id, conducteur_id, debut, fin FROM affectations
             WHERE entreprise_id = ? AND debut <= ? AND (fin IS NULL OR fin >= ?)',
            [$this->entreprise(), $au, $du]
        );
        $out = [];
        foreach ($aff as $a) {
            $vid = (string) $a['vehicule_id'];
            if (!isset($rel[$vid])) {
                continue;
            }
            $d = max($du, (string) $a['debut']);
            $f = min($au, $a['fin'] !== null ? (string) $a['fin'] : $au);
            $kf = self::kmA($rel[$vid], $f);
            $kd = self::kmA($rel[$vid], $d);
            if ($kd === null) {
                $kd = $rel[$vid][0][0] <= $f ? $rel[$vid][0][1] : null;
            }
            if ($kf !== null && $kd !== null && $kf > $kd) {
                $c = (string) $a['conducteur_id'];
                $out[$c] = ($out[$c] ?? 0) + ($kf - $kd);
            }
        }

        return $out;
    }

    // ---------------------------------------------- catégories personnelles

    /** @return list<array<string, mixed>> */
    public function categoriesPerso(): array
    {
        return $this->fetchAll(
            'SELECT c.id, c.nom, c.actif, c.cree_le, u.prenom AS cree_par_prenom,
                    (SELECT COUNT(*) FROM depenses d WHERE d.entreprise_id = c.entreprise_id AND d.categorie_perso_id = c.id) AS nb
             FROM categories_depense c LEFT JOIN utilisateurs u ON u.id = c.cree_par AND u.entreprise_id = c.entreprise_id
             WHERE c.entreprise_id = ? ORDER BY c.nom',
            [$this->entreprise()]
        );
    }

    /** @return array<string, mixed>|null */
    public function categoriePerso(string $id): ?array
    {
        return $this->fetchOne('SELECT * FROM categories_depense WHERE entreprise_id = ? AND id = ?', [$this->entreprise(), $id]);
    }

    public function creerCategoriePerso(string $nom, ?string $acteur): string
    {
        $id = Repository::uuid();
        $this->run(
            'INSERT INTO categories_depense (id, entreprise_id, nom, cree_par) VALUES (?, ?, ?, ?)',
            [$id, $this->entreprise(), $nom, $acteur]
        );

        return $id;
    }

    public function supprimerCategoriePerso(string $id): void
    {
        $this->run('DELETE FROM categories_depense WHERE entreprise_id = ? AND id = ?', [$this->entreprise(), $id]);
    }

    /** Retourne l'id d'une catégorie personnelle par nom, en la créant si absente. */
    public function assurerCategoriePerso(string $nom, ?string $acteur = null): string
    {
        $row = $this->fetchOne(
            'SELECT id FROM categories_depense WHERE entreprise_id = ? AND nom = ? LIMIT 1',
            [$this->entreprise(), $nom]
        );
        if ($row !== null) {
            return (string) $row['id'];
        }

        return $this->creerCategoriePerso($nom, $acteur);
    }

    public function modifierCategoriePerso(string $id, string $nom, bool $actif): void
    {
        $this->run(
            'UPDATE categories_depense SET nom = ?, actif = ? WHERE entreprise_id = ? AND id = ?',
            [$nom, $actif ? 1 : 0, $this->entreprise(), $id]
        );
    }

    // -------------------------------------------------- réglages de lecture

    /** @return array{lectureAuto: bool, vehiculePropose: string} */
    public function reglagesLecture(): array
    {
        $r = $this->fetchOne('SELECT lecture_auto, vehicule_propose FROM lecture_reglages WHERE entreprise_id = ?', [$this->entreprise()]);

        return [
            'lectureAuto' => $r === null ? true : (int) $r['lecture_auto'] === 1,
            'vehiculePropose' => $r === null ? 'automatique' : (string) $r['vehicule_propose'],
        ];
    }

    public function enregistrerReglagesLecture(bool $auto, string $propose): void
    {
        $this->run(
            'INSERT INTO lecture_reglages (entreprise_id, lecture_auto, vehicule_propose) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE lecture_auto = VALUES(lecture_auto), vehicule_propose = VALUES(vehicule_propose)',
            [$this->entreprise(), $auto ? 1 : 0, $propose]
        );
    }
}
