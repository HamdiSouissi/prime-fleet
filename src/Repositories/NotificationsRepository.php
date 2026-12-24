<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Centre de notifications : chaque utilisateur a ses propres lignes et son état lu / non lu. */
final class NotificationsRepository extends Repository
{
    /** Ajoute une notification si elle n'existe pas déjà pour cet utilisateur. Vrai si elle est nouvelle. */
    public function ajouter(string $utilisateurId, array $n): bool
    {
        return $this->run(
            'INSERT IGNORE INTO notifications
               (id, entreprise_id, utilisateur_id, cle, type, urgent, objet_id, titre, texte, donnees, survenu_le)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                Repository::uuid(), $this->entreprise(), $utilisateurId, $n['cle'], $n['type'], $n['urgent'] ? 1 : 0, $n['objetId'],
                mb_substr($n['titre'], 0, 160, 'UTF-8'), $n['texte'] !== null ? mb_substr($n['texte'], 0, 400, 'UTF-8') : null,
                json_encode($n['donnees'], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), $n['survenuLe'],
            ]
        )->rowCount() === 1;
    }

    /** Clés déjà enregistrées pour cet utilisateur. @return array<string, true> */
    public function cles(string $utilisateurId): array
    {
        $cles = array_column($this->fetchAll('SELECT cle FROM notifications WHERE entreprise_id = ? AND utilisateur_id = ?', [$this->entreprise(), $utilisateurId]), 'cle');

        return array_fill_keys(array_map('strval', $cles), true);
    }

    /** @return list<array<string, mixed>> */
    public function lister(string $utilisateurId, int $limite = 120): array
    {
        return $this->fetchAll(
            'SELECT n.id, n.type, n.urgent, n.objet_id, n.titre, n.texte, n.donnees, n.survenu_le, n.lue_le,
                    e.statut AS e_statut, e.mode AS e_mode, e.date_echeance AS e_date, e.km_echeance AS e_km, v.kilometrage AS v_km,
                    f.statut AS f_statut, a.statut AS a_statut, r.statut AS r_statut, am.statut AS am_statut, s.statut AS s_statut
             FROM notifications n
             LEFT JOIN echeances e ON n.type = \'echeance\' AND e.id = n.objet_id AND e.entreprise_id = n.entreprise_id
             LEFT JOIN vehicules v ON v.id = e.vehicule_id AND v.entreprise_id = n.entreprise_id
             LEFT JOIN factures f ON n.type = \'facture\' AND f.id = n.objet_id AND f.entreprise_id = n.entreprise_id
             LEFT JOIN anomalies a ON n.type = \'anomalie\' AND a.id = n.objet_id AND a.entreprise_id = n.entreprise_id
             LEFT JOIN releves_km r ON n.type = \'releve\' AND r.id = n.objet_id AND r.entreprise_id = n.entreprise_id
             LEFT JOIN amendes am ON n.type = \'amende\' AND am.id = n.objet_id AND am.entreprise_id = n.entreprise_id
             LEFT JOIN sinistres s ON n.type = \'sinistre\' AND s.id = n.objet_id AND s.entreprise_id = n.entreprise_id
             WHERE n.entreprise_id = ? AND n.utilisateur_id = ?
             ORDER BY n.survenu_le DESC, n.id DESC LIMIT ' . (int) $limite,
            [$this->entreprise(), $utilisateurId]
        );
    }

    /** @param list<string> $ids */
    public function marquerLues(string $utilisateurId, array $ids): void
    {
        if ($ids === []) {
            return;
        }
        $this->run(
            'UPDATE notifications SET lue_le = NOW()
             WHERE entreprise_id = ? AND utilisateur_id = ? AND lue_le IS NULL AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')',
            [$this->entreprise(), $utilisateurId, ...$ids]
        );
    }

    public function toutMarquerLu(string $utilisateurId): void
    {
        $this->run(
            'UPDATE notifications SET lue_le = NOW() WHERE entreprise_id = ? AND utilisateur_id = ? AND lue_le IS NULL',
            [$this->entreprise(), $utilisateurId]
        );
    }

    /** Gestionnaires actifs de l'entreprise. @return list<string> */
    public function gestionnaires(): array
    {
        return array_map('strval', array_column($this->fetchAll(
            'SELECT id FROM utilisateurs WHERE entreprise_id = ? AND role = \'gestionnaire\' AND actif = 1',
            [$this->entreprise()]
        ), 'id'));
    }

    /** Saisies des conducteurs depuis une date, pour créer les notifications. @return list<array<string, mixed>> */
    public function evenements(string $type, string $depuis): array
    {
        $personne = 'u.id AS c_id, u.prenom AS c_prenom, u.nom AS c_nom';
        $vehicule = 'v.id AS v_id, v.marque AS v_marque, v.modele AS v_modele, v.plaque AS v_plaque';
        $sql = [
            'facture' => "SELECT o.id, o.statut, o.fournisseur, o.montant_centimes, o.cree_le AS le, $personne, $vehicule
                FROM factures o INNER JOIN utilisateurs u ON u.id = o.cree_par AND u.entreprise_id = o.entreprise_id
                LEFT JOIN vehicules v ON v.id = o.vehicule_id AND v.entreprise_id = o.entreprise_id
                WHERE o.entreprise_id = ? AND o.cree_le >= ? AND u.role = 'conducteur' AND o.statut IN ('a_verifier','illisible')",
            'anomalie' => "SELECT o.id, o.gravite, o.description, o.cree_le AS le, $personne, $vehicule,
                  (SELECT COUNT(*) FROM anomalie_photos p WHERE p.anomalie_id = o.id) AS nb_photos
                FROM anomalies o INNER JOIN utilisateurs u ON u.id = o.conducteur_id AND u.entreprise_id = o.entreprise_id
                INNER JOIN vehicules v ON v.id = o.vehicule_id AND v.entreprise_id = o.entreprise_id
                WHERE o.entreprise_id = ? AND o.cree_le >= ?",
            'releve' => "SELECT o.id, o.statut, COALESCE(o.valeur_corrigee, o.valeur) AS km, o.releve_le AS le, $personne, $vehicule
                FROM releves_km o INNER JOIN utilisateurs u ON u.id = o.conducteur_id AND u.entreprise_id = o.entreprise_id
                INNER JOIN vehicules v ON v.id = o.vehicule_id AND v.entreprise_id = o.entreprise_id
                WHERE o.entreprise_id = ? AND o.releve_le >= ? AND o.source = 'conducteur'",
            'amende' => "SELECT o.id, o.infraction, o.montant_forfaitaire_centimes AS montant_centimes, o.cree_le AS le, $personne, $vehicule
                FROM amendes o LEFT JOIN utilisateurs u ON u.id = o.conducteur_id AND u.entreprise_id = o.entreprise_id
                LEFT JOIN vehicules v ON v.id = o.vehicule_id AND v.entreprise_id = o.entreprise_id
                WHERE o.entreprise_id = ? AND o.cree_le >= ? AND o.statut = 'a_designer'",
            'sinistre' => "SELECT o.id, o.titre, o.cree_le AS le, $personne, $vehicule
                FROM sinistres o LEFT JOIN utilisateurs u ON u.id = o.conducteur_id AND u.entreprise_id = o.entreprise_id
                LEFT JOIN vehicules v ON v.id = o.vehicule_id AND v.entreprise_id = o.entreprise_id
                WHERE o.entreprise_id = ? AND o.cree_le >= ? AND o.declare_par_role = 'conducteur'",
        ][$type];

        return $this->fetchAll($sql . ' ORDER BY le DESC LIMIT 200', [$this->entreprise(), $depuis]);
    }
}
