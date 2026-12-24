<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\NotificationsRepository;
use PrimeFleet\Repositories\RelevesKmRepository;

/**
 * Centre de notifications des gestionnaires (019, 022).
 * Les notifications sont créées à partir des données de l'entreprise : une clé unique empêche les doublons,
 * et les trois interrupteurs de Réglages (factures, anomalies, kilométrage) sont respectés.
 */
final class NotificationsService
{
    private const JOURS_EVENEMENTS = 7;
    private const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

    public function __construct(private readonly \PDO $pdo, private readonly string $entrepriseId)
    {
    }

    /**
     * Enregistre les notifications manquantes de chaque gestionnaire.
     *
     * @return list<array{utilisateurId: string, notification: array<string, mixed>}> celles qui viennent d'être créées
     */
    public function synchroniser(?string $seulement = null): array
    {
        $repo = new NotificationsRepository($this->pdo, $this->entrepriseId);
        $destinataires = $seulement !== null ? [$seulement] : $repo->gestionnaires();
        $courantes = $destinataires === [] ? [] : $this->calculer($repo);
        $nouvelles = [];
        foreach ($destinataires as $id) {
            $connues = $repo->cles($id);
            foreach ($courantes as $n) {
                if (!isset($connues[$n['cle']]) && $repo->ajouter($id, $n)) {
                    $nouvelles[] = ['utilisateurId' => $id, 'notification' => $n];
                }
            }
        }

        return $nouvelles;
    }

    /** @return array<string, mixed> */
    public function centre(string $utilisateurId): array
    {
        $aujourdhui = new \DateTimeImmutable('today');
        $vues = [];
        $liste = [];
        foreach ((new NotificationsRepository($this->pdo, $this->entrepriseId))->lister($utilisateurId) as $r) {
            // Une échéance franchit plusieurs paliers : seule la notification la plus récente reste affichée.
            if ((string) $r['type'] === 'echeance') {
                if (isset($vues[$r['objet_id']]) || $r['e_statut'] === null) {
                    continue;
                }
                $vues[$r['objet_id']] = true;
            }
            $statut = $r['e_statut'] ?? $r['f_statut'] ?? $r['a_statut'] ?? $r['r_statut'] ?? $r['am_statut'] ?? $r['s_statut'];
            $donnees = is_string($r['donnees']) ? (json_decode($r['donnees'], true) ?: []) : [];
            if ((string) $r['type'] === 'echeance') {
                $donnees['jours'] = $r['e_mode'] === 'date' && $r['e_date'] !== null
                    ? (int) $aujourdhui->diff(new \DateTimeImmutable((string) $r['e_date']))->format('%r%a') : null;
                $donnees['kmRestants'] = $r['e_mode'] === 'km' ? (int) $r['e_km'] - (int) $r['v_km'] : null;
            }
            $ouvert = in_array($statut, ['a_faire', 'a_verifier', 'illisible', 'envoyee', 'prise_en_charge', 'a_designer', 'declare'], true);
            $liste[] = [
                'id' => (string) $r['id'],
                'type' => (string) $r['type'],
                'urgent' => (int) $r['urgent'] === 1 && $ouvert,
                'aTraiter' => $ouvert,
                'objetId' => (string) $r['objet_id'],
                'titre' => (string) $r['titre'],
                'texte' => $r['texte'] !== null ? (string) $r['texte'] : null,
                'donnees' => $donnees,
                'le' => (string) $r['survenu_le'],
                'lue' => $r['lue_le'] !== null,
            ];
        }

        return [
            'notifications' => $liste,
            'nonLues' => count(array_filter($liste, static fn (array $n): bool => !$n['lue'])),
            'heureRappels' => (new EcheancesRepository($this->pdo, $this->entrepriseId))->reglagesRappels()['heureEnvoi'],
        ];
    }

    /** @return list<array<string, mixed>> */
    private function calculer(NotificationsRepository $repo): array
    {
        $echeances = new EcheancesRepository($this->pdo, $this->entrepriseId);
        $reglages = $echeances->reglagesRappels();
        $maintenant = new \DateTimeImmutable('now');
        $depuis = $maintenant->modify('-' . self::JOURS_EVENEMENTS . ' days')->format('Y-m-d 00:00:00');
        $liste = $reglages['actif'] ? $this->echeances($echeances, $reglages, $maintenant) : [];
        if ($reglages['notifFactureConducteur']) {
            foreach ($repo->evenements('facture', $depuis) as $r) {
                $fournisseur = $r['fournisseur'] !== null ? trim(explode(',', (string) $r['fournisseur'])[0]) : 'Facture';
                $montant = $r['montant_centimes'] !== null ? $this->euros((int) $r['montant_centimes']) : null;
                $lecture = (string) $r['statut'] === 'illisible' ? 'illisible' : 'lue automatiquement';
                $liste[] = $this->evenement('facture', $r, false, $this->nom($r) . ' · ' . $fournisseur, ($montant !== null ? $montant . ', ' . $lecture : ucfirst($lecture)) . '.', ['fournisseur' => $fournisseur, 'montant' => $montant]);
            }
        }
        if ($reglages['notifAnomalie']) {
            foreach ($repo->evenements('anomalie', $depuis) as $r) {
                $photos = (int) $r['nb_photos'];
                $liste[] = $this->evenement('anomalie', $r, (string) $r['gravite'] === 'non', $this->nom($r) . ' · ' . $this->vehicule($r),
                    rtrim((string) $r['description'], " .") . ($photos > 0 ? ', ' . $photos . ' photo' . ($photos > 1 ? 's' : '') : '') . '.', ['gravite' => (string) $r['gravite']]);
            }
        }
        foreach ($repo->evenements('releve', $depuis) as $r) {
            $liste[] = $this->evenement('releve', $r, false, $this->nom($r) . ' a saisi son kilométrage',
                $this->vehicule($r) . ', ' . number_format((int) $r['km'], 0, ',', "\u{a0}") . "\u{a0}km.", ['km' => (int) $r['km']]);
        }
        foreach ($repo->evenements('amende', $depuis) as $r) {
            $liste[] = $this->evenement('amende', $r, false, 'Amende à désigner',
                implode(' · ', array_filter([(string) $r['infraction'], $r['v_modele'] !== null ? (string) $r['v_modele'] : null, $this->euros((int) $r['montant_centimes'])])) . '.', []);
        }
        foreach ($repo->evenements('sinistre', $depuis) as $r) {
            $liste[] = $this->evenement('sinistre', $r, false, 'Sinistre déclaré', ((string) ($r['titre'] ?? '') ?: 'Sinistre') . ' · ' . $this->vehicule($r) . '.', []);
        }
        if ($reglages['notifKmAbsent']) {
            $jours = (int) (new ApplicationConducteurRepository($this->pdo, $this->entrepriseId))->getReglages()['rappelKmJours'];
            foreach ((new RelevesKmRepository($this->pdo, $this->entrepriseId))->conducteursSansSaisieDepuis($jours) as $c) {
                $nom = trim((string) $c['prenom'] . ' ' . mb_substr((string) $c['nom'], 0, 1, 'UTF-8') . '.');
                $liste[] = [
                    'cle' => 'km_absent:' . $c['conducteur_id'] . ':' . substr((string) ($c['dernier_releve'] ?? 'jamais'), 0, 10),
                    'type' => 'km_absent', 'urgent' => false, 'objetId' => (string) $c['conducteur_id'],
                    'titre' => $nom . ' · ' . trim($c['marque'] . ' ' . $c['modele']),
                    'texte' => 'Pas de saisie depuis ' . $jours . ' jour' . ($jours > 1 ? 's' : '') . '.',
                    'donnees' => ['nom' => $nom], 'survenuLe' => $maintenant->format('Y-m-d H:i:s'),
                ];
            }
        }

        return $liste;
    }

    /** Échéances en retard ou dont un rappel vient de tomber. @return list<array<string, mixed>> */
    private function echeances(EcheancesRepository $repo, array $reglages, \DateTimeImmutable $maintenant): array
    {
        $aujourdhui = $maintenant->setTime(0, 0);
        $heure = $reglages['heureEnvoi'];
        $paliers = $reglages['paliers'];
        sort($paliers);
        $liste = [];
        foreach ($repo->liste(['depuis_faites' => $aujourdhui->format('Y-m-d')]) as $r) {
            if ((string) $r['statut'] !== 'a_faire') {
                continue;
            }
            $calcul = EcheancesRepository::calculer($r, $aujourdhui);
            $nom = $r['titre'] !== null && $r['titre'] !== '' ? (string) $r['titre'] : (string) $r['type_nom'];
            $categorie = (string) $r['type_categorie'];
            $cible = $r['vehicule_id'] !== null ? trim($r['v_marque'] . ' ' . $r['v_modele']) : trim($r['c_prenom'] . ' ' . mb_substr((string) $r['c_nom'], 0, 1, 'UTF-8') . '.');
            if ((string) $r['mode'] === 'km') {
                if ($calcul['urgence'] === 'ok') {
                    continue;
                }
                $retard = $calcul['urgence'] === 'retard';
                $cle = ($retard ? 'kmdepasse:' : 'km:') . $r['km_echeance'];
                $jour = $aujourdhui;
                $texte = $cible . ', prévu à ' . number_format((int) $r['km_echeance'], 0, ',', "\u{a0}") . "\u{a0}km.";
            } else {
                $date = new \DateTimeImmutable((string) $r['date_echeance']);
                $retard = (int) $calcul['jours'] < 0;
                $palier = null;
                foreach ($paliers as $p) {
                    if ($calcul['jours'] <= $p) {
                        $palier = $p;
                        break;
                    }
                }
                if (!$retard && $palier === null) {
                    continue;
                }
                $cle = ($retard ? 'retard:' : 'j' . $palier . ':') . $r['date_echeance'];
                $jour = $retard ? $date->modify('+1 day') : $date->modify('-' . $palier . ' days');
                $note = $r['note'] !== null && $r['note'] !== '' ? ', ' . $this->minuscule((string) $r['note']) : '';
                $texte = $cible . ($retard ? ', prévu le ' . $date->format('j') . ' ' . self::MOIS[(int) $date->format('n') - 1] : $note) . '.';
            }
            // Une échéance ajoutée après son palier compte à partir de sa création.
            $le = max($jour->format('Y-m-d') . ' ' . $heure . ':00', (string) $r['cree_le']);
            if ($le > $maintenant->format('Y-m-d H:i:s')) {
                if (substr($le, 0, 10) !== $aujourdhui->format('Y-m-d') || (string) $r['mode'] !== 'km') {
                    continue;
                }
                $le = $maintenant->format('Y-m-d H:i:s');
            }
            $liste[] = [
                'cle' => 'echeance:' . $r['id'] . ':' . $cle, 'type' => 'echeance', 'urgent' => $retard, 'objetId' => (string) $r['id'],
                'titre' => $nom . match (true) {
                    $retard => ['controle_technique' => ' dépassé', 'assurance' => ' dépassée'][$categorie] ?? ' : échéance dépassée',
                    $categorie === 'assurance' => ' à renouveler',
                    default => '',
                },
                'texte' => $texte, 'donnees' => ['categorie' => $categorie], 'survenuLe' => $le,
            ];
        }

        return $liste;
    }

    /** @param array<string, mixed> $r @param array<string, mixed> $donnees @return array<string, mixed> */
    private function evenement(string $type, array $r, bool $urgent, string $titre, ?string $texte, array $donnees): array
    {
        return [
            'cle' => $type . ':' . $r['id'], 'type' => $type, 'urgent' => $urgent, 'objetId' => (string) $r['id'], 'titre' => $titre, 'texte' => $texte,
            'donnees' => $donnees + ['nom' => $this->nom($r), 'vehiculeId' => $r['v_id'] !== null ? (string) $r['v_id'] : null],
            'survenuLe' => (string) $r['le'],
        ];
    }

    /** @param array<string, mixed> $r */
    private function nom(array $r): string
    {
        return $r['c_prenom'] === null ? '' : trim((string) $r['c_prenom'] . ' ' . mb_strtoupper(mb_substr((string) $r['c_nom'], 0, 1, 'UTF-8'), 'UTF-8') . '.');
    }

    /** @param array<string, mixed> $r */
    private function vehicule(array $r): string
    {
        return $r['v_marque'] === null ? 'Véhicule' : trim((string) $r['v_marque'] . ' ' . (string) $r['v_modele']);
    }

    private function euros(int $centimes): string
    {
        return number_format($centimes / 100, $centimes % 100 === 0 ? 0 : 2, ',', "\u{a0}") . "\u{a0}€";
    }

    private function minuscule(string $texte): string
    {
        return mb_strtolower(mb_substr($texte, 0, 1, 'UTF-8'), 'UTF-8') . rtrim(mb_substr($texte, 1, null, 'UTF-8'), ' .');
    }
}
