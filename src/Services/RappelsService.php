<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;
use PrimeFleet\Repositories\EcheancesRepository;

/**
 * Moteur des rappels e-mail d'échéances. Exécuté par scripts/rappels.php (tâche planifiée quotidienne).
 *
 * Règles :
 * - un rappel par délai réglé (J-30, J-15, J-3…) : on envoie le plus petit délai atteint, une seule fois ;
 * - échéance dépassée : un premier e-mail le lendemain, puis une relance chaque lundi (suspendue si RDV pris) ;
 * - veille d'un rendez-vous : rappel la veille ;
 * - échéance au kilométrage : une fois sous 1 500 km, une fois dépassée ;
 * - chaque envoi est tracé dans rappels_envoyes (clé unique) : relancer le script n'envoie jamais deux fois.
 */
final class RappelsService
{
    public function __construct(private readonly \PDO $pdo, private readonly MailerService $mailer)
    {
    }

    /** @return array{envoyes: int, echecs: int} */
    public function envoyerTout(?\DateTimeImmutable $maintenant = null, ?string $entrepriseId = null, bool $heureLocale = false): array
    {
        $maintenant ??= new \DateTimeImmutable('now');
        $stats = ['envoyes' => 0, 'echecs' => 0];
        $sql = 'SELECT id, nom, fuseau FROM entreprises';
        $params = [];
        if ($entrepriseId !== null) {
            $sql .= ' WHERE id = ?';
            $params[] = $entrepriseId;
        }
        $requete = $this->pdo->prepare($sql);
        $requete->execute($params);
        foreach ($requete->fetchAll(\PDO::FETCH_ASSOC) as $entreprise) {
            $entId = (string) $entreprise['id'];
            $entNom = (string) $entreprise['nom'];
            $heureEnt = $this->heureEntreprise($maintenant, (string) ($entreprise['fuseau'] ?? ''), $heureLocale);

            // Cycle d'abonnement (rappels fin d'essai 7j/3j/1j et passage en lecture seule).
            $aboService = new AbonnementService($this->pdo);
            $rAbo = $aboService->traiterCycleEntreprise($entId, $entNom, $heureEnt, $this->mailer);
            $stats['envoyes'] += $rAbo['envoyes'];
            $stats['echecs'] += $rAbo['echecs'];

            // En lecture seule : les rappels d'échéances, km, amendes et sinistres sont suspendus.
            if ($aboService->etat($entId)['lectureSeule']) {
                continue;
            }

            $r = $this->envoyerEntreprise($entId, $entNom, $heureEnt);
            $stats['envoyes'] += $r['envoyes'];
            $stats['echecs'] += $r['echecs'];

            // Rappels kilométrage aux conducteurs (au plus un par jour par conducteur).
            $rKm = (new NotificationsConducteurService($this->pdo, $this->mailer))
                ->envoyerRappelsKmEntreprise($entId, $heureEnt);
            $stats['envoyes'] += $rKm['envoyes'];
            $stats['echecs'] += $rKm['echecs'];

            // Rappels amendes à désigner (30 j / 10 j) et sinistres non déclarés à l'assureur.
            $rSa = (new RappelsSinistresAmendesService($this->pdo, $this->mailer))
                ->envoyerEntreprise($entId, $entNom, $heureEnt);
            $stats['envoyes'] += $rSa['envoyes'];
            $stats['echecs'] += $rSa['echecs'];

            NotificationsPushService::prevenirGestionnaires($this->pdo, $entId);
        }

        return $stats;
    }

    /**
     * Heure locale de l'entreprise (son fuseau) : sert à l'heure d'envoi choisie et au calcul du jour.
     * Avec $heureLocale (options --date/--heure du script), l'heure donnée est déjà celle de l'entreprise.
     */
    private function heureEntreprise(\DateTimeImmutable $maintenant, string $fuseau, bool $heureLocale): \DateTimeImmutable
    {
        try {
            $zone = new \DateTimeZone($fuseau !== '' ? $fuseau : 'Europe/Paris');
        } catch (\Exception) {
            $zone = new \DateTimeZone('Europe/Paris');
        }
        if ($heureLocale) {
            return new \DateTimeImmutable($maintenant->format('Y-m-d H:i:s'), $zone);
        }

        return $maintenant->setTimezone($zone);
    }

    /** @return array{envoyes: int, echecs: int} */
    public function envoyerEntreprise(string $entrepriseId, string $nomEntreprise, \DateTimeImmutable $maintenant): array
    {
        $stats = ['envoyes' => 0, 'echecs' => 0];
        $repo = new EcheancesRepository($this->pdo, $entrepriseId);
        $reglages = $repo->reglagesRappels();
        if (!$reglages['actif'] || $maintenant->format('H:i') < $reglages['heureEnvoi']) {
            return $stats;
        }

        $aujourdhui = $maintenant->setTime(0, 0);
        $demain = $aujourdhui->modify('+1 day')->format('Y-m-d');
        $estLundi = $aujourdhui->format('N') === '1';
        $paliers = $reglages['paliers'];
        sort($paliers);
        $gestionnaires = $reglages['destGestionnaires'] ? $this->gestionnaires($entrepriseId) : [];

        foreach ($repo->liste(['depuis_faites' => $aujourdhui->format('Y-m-d')]) as $row) {
            if (!in_array((string) $row['statut'], ['a_faire', 'rdv_pris'], true)) {
                continue;
            }
            $calcul = EcheancesRepository::calculer($row, $aujourdhui);
            $envois = []; // list<[palier, cle]>

            if ((string) $row['mode'] === 'km') {
                $cle = (string) $row['km_echeance'];
                if ($calcul['kmRestants'] !== null && $calcul['kmRestants'] <= 0) {
                    $envois[] = ['kmdepasse', $cle];
                } elseif ($calcul['kmRestants'] !== null && $calcul['kmRestants'] <= EcheancesRepository::SEUIL_KM) {
                    $envois[] = ['km', $cle];
                }
            } else {
                $date = (string) $row['date_echeance'];
                $jours = (int) $calcul['jours'];
                if ($jours >= 0) {
                    foreach ($paliers as $p) {
                        if ($jours <= $p) {
                            $envois[] = ['j' . $p, $date];
                            break;
                        }
                    }
                } elseif (!$this->dejaEnvoye($row['id'], 'retard', $date)) {
                    $envois[] = ['retard', $date];
                } elseif (
                    $estLundi && $reglages['relanceLundi'] && (string) $row['statut'] === 'a_faire'
                    && $this->retardEnvoyeAvant($row['id'], $date, $aujourdhui->format('Y-m-d'))
                ) {
                    // La relance ne part jamais le jour du premier e-mail de retard : elle commence le lundi suivant.
                    $envois[] = ['relance', $aujourdhui->format('Y-m-d')];
                }
            }
            if ($reglages['veilleRdv'] && $row['rdv_le'] !== null && substr((string) $row['rdv_le'], 0, 10) === $demain) {
                $envois[] = ['veille', $demain];
            }

            foreach ($envois as [$palier, $cle]) {
                $destinataires = $this->destinataires($row, $palier, $gestionnaires, $reglages);
                foreach ($destinataires as $dest) {
                    $resultat = $this->envoyerUn($entrepriseId, $nomEntreprise, $row, $calcul, $palier, $cle, $dest, $maintenant->format('Y-m-d H:i:s'));
                    if ($resultat === true) {
                        $stats['envoyes']++;
                    } elseif ($resultat === false) {
                        $stats['echecs']++;
                    }
                }
            }
        }

        return $stats;
    }

    /**
     * Prévient tout de suite le conducteur concerné d'un rendez-vous pris ou modifié.
     *
     * @param array<string, mixed> $row échéance lue par EcheancesRepository::find
     * @return bool|null true envoyé, false échec, null aucun conducteur à prévenir
     */
    public function prevenirRendezVous(string $entrepriseId, array $row): ?bool
    {
        if (($row['rdv_le'] ?? null) === null || $row['c_id'] === null || (int) $row['c_actif'] !== 1 || $row['c_email'] === null) {
            return null;
        }
        $requete = $this->pdo->prepare('SELECT nom FROM entreprises WHERE id = ?');
        $requete->execute([$entrepriseId]);
        $dest = ['email' => (string) $row['c_email'], 'prenom' => (string) $row['c_prenom'], 'role' => 'conducteur', 'id' => (string) $row['c_id']];
        $calcul = EcheancesRepository::calculer($row, new \DateTimeImmutable('today'));
        [$sujet, $texte, $html, $ligne] = $this->composer((string) $requete->fetchColumn(), $row, $calcul, 'rdv', $dest);
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $dest['id'], $sujet, $ligne);

        return $this->mailer->envoyer($dest['email'], $sujet, $texte, $html);
    }

    /** E-mail d'essai envoyé depuis les réglages. */
    public function envoyerEssai(string $entrepriseId, string $email, string $prenom): bool
    {
        $texte = "Bonjour $prenom,\n\nCeci est un e-mail d'essai : les rappels d'échéances de Prime Fleet arriveront bien à cette adresse.\n";
        $html = $this->gabarit('E-mail d’essai', 'Bonjour ' . $this->e($prenom) . ',', ['Ceci est un e-mail d’essai : les rappels d’échéances de Prime Fleet arriveront bien à cette adresse.'], null, null);

        return $this->mailer->envoyer($email, 'E-mail d’essai · Prime Fleet', $texte, $html);
    }

    /**
     * @param list<array{email: string, prenom: string, role: string}> $gestionnaires
     * @param array<string, mixed> $reglages
     * @return list<array{email: string, prenom: string, role: string}>
     */
    private function destinataires(array $row, string $palier, array $gestionnaires, array $reglages): array
    {
        $liste = $gestionnaires;
        $conducteurConcerne = $row['c_id'] !== null && (int) $row['c_actif'] === 1 && $row['c_email'] !== null;
        $conducteurAutorise = $palier === 'veille' ? (int) $row['rdv_prevenir'] === 1 : (bool) $reglages['destConducteur'];
        if ($conducteurConcerne && $conducteurAutorise) {
            $liste[] = ['email' => (string) $row['c_email'], 'prenom' => (string) $row['c_prenom'], 'role' => 'conducteur', 'id' => (string) $row['c_id']];
        }
        if ($reglages['adresseSupplementaire'] !== null) {
            $liste[] = ['email' => (string) $reglages['adresseSupplementaire'], 'prenom' => '', 'role' => 'gestionnaire'];
        }
        $vus = [];

        return array_values(array_filter($liste, static function (array $d) use (&$vus): bool {
            $cle = strtolower($d['email']);
            if (isset($vus[$cle])) {
                return false;
            }
            $vus[$cle] = true;

            return true;
        }));
    }

    /** @return list<array{email: string, prenom: string, role: string}> */
    private function gestionnaires(string $entrepriseId): array
    {
        $requete = $this->pdo->prepare(
            "SELECT email, prenom FROM utilisateurs WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1"
        );
        $requete->execute([$entrepriseId]);

        return array_map(
            static fn (array $u): array => ['email' => (string) $u['email'], 'prenom' => (string) $u['prenom'], 'role' => 'gestionnaire'],
            $requete->fetchAll(\PDO::FETCH_ASSOC)
        );
    }

    /** Vrai si l'e-mail de retard est parti un jour antérieur à $jour (jour local de l'entreprise). */
    private function retardEnvoyeAvant(mixed $echeanceId, string $cle, string $jour): bool
    {
        $requete = $this->pdo->prepare(
            "SELECT 1 FROM rappels_envoyes WHERE echeance_id = ? AND palier = 'retard' AND cle = ? AND statut = 'envoye' AND envoye_le < ? LIMIT 1"
        );
        $requete->execute([(string) $echeanceId, $cle, $jour . ' 00:00:00']);

        return $requete->fetchColumn() !== false;
    }

    private function dejaEnvoye(mixed $echeanceId, string $palier, string $cle): bool
    {
        $requete = $this->pdo->prepare(
            "SELECT 1 FROM rappels_envoyes WHERE echeance_id = ? AND palier = ? AND cle = ? AND statut = 'envoye' LIMIT 1"
        );
        $requete->execute([(string) $echeanceId, $palier, $cle]);

        return $requete->fetchColumn() !== false;
    }

    /**
     * @param array<string, mixed> $row
     * @param array<string, mixed> $calcul
     * @param array{email: string, prenom: string, role: string} $dest
     * @return bool|null true envoyé, false échec, null déjà envoyé
     */
    private function envoyerUn(string $entrepriseId, string $nomEntreprise, array $row, array $calcul, string $palier, string $cle, array $dest, string $envoyeLe): ?bool
    {
        $reservation = $this->pdo->prepare(
            "INSERT IGNORE INTO rappels_envoyes (id, entreprise_id, echeance_id, palier, cle, destinataire, statut, envoye_le)
             VALUES (UUID(), ?, ?, ?, ?, ?, 'envoye', ?)"
        );
        $reservation->execute([$entrepriseId, (string) $row['id'], $palier, $cle, strtolower($dest['email']), $envoyeLe]);
        if ($reservation->rowCount() === 0) {
            return null;
        }

        [$sujet, $texte, $html, $ligne] = $this->composer($nomEntreprise, $row, $calcul, $palier, $dest);
        $ok = $this->mailer->envoyer($dest['email'], $sujet, $texte, $html);
        // Les gestionnaires sont prévenus par le centre de notifications, le conducteur avec le même objet que l'e-mail.
        if ($ok && isset($dest['id'])) {
            NotificationsPushService::prevenir($this->pdo, $entrepriseId, $dest['id'], $sujet, $ligne);
        }
        if (!$ok) {
            // On libère la clé pour réessayer à la prochaine exécution.
            $suppression = $this->pdo->prepare('DELETE FROM rappels_envoyes WHERE echeance_id = ? AND palier = ? AND cle = ? AND destinataire = ?');
            $suppression->execute([(string) $row['id'], $palier, $cle, strtolower($dest['email'])]);
        }

        return $ok;
    }

    /**
     * @param array<string, mixed> $row
     * @param array<string, mixed> $calcul
     * @param array{email: string, prenom: string, role: string} $dest
     * @return array{0: string, 1: string, 2: string, 3: string}
     */
    private function composer(string $nomEntreprise, array $row, array $calcul, string $palier, array $dest): array
    {
        $titre = $row['titre'] !== null ? (string) $row['titre'] : (string) $row['type_nom'];
        $vehicule = $row['vehicule_id'] !== null ? trim($row['v_marque'] . ' ' . $row['v_modele']) : null;
        $cible = $vehicule ?? trim((string) $row['c_prenom'] . ' ' . (string) $row['c_nom']);
        $plaque = $row['vehicule_id'] !== null ? (string) $row['v_plaque'] : null;
        $dateFr = $row['date_echeance'] !== null ? $this->dateFr((string) $row['date_echeance']) : null;
        $jours = $calcul['jours'];

        if ($palier === 'retard' || $palier === 'relance') {
            $sujet = $titre . ' dépassé · ' . $cible;
            $ligne = $palier === 'retard'
                ? "L’échéance du $dateFr est dépassée."
                : "L’échéance du $dateFr est toujours dépassée.";
        } elseif ($palier === 'veille') {
            $sujet = $titre . ' : rendez-vous demain · ' . $cible;
            $lieu = $row['rdv_lieu'] !== null ? ' · ' . $row['rdv_lieu'] : '';
            $ligne = 'Rendez-vous demain à ' . substr((string) $row['rdv_le'], 11, 5) . $lieu . '.';
        } elseif ($palier === 'rdv') {
            $lieu = $row['rdv_lieu'] !== null ? ' · ' . $row['rdv_lieu'] : '';
            $sujet = $titre . ' : rendez-vous le ' . $this->dateFr(substr((string) $row['rdv_le'], 0, 10)) . ' · ' . $cible;
            $ligne = 'Rendez-vous le ' . $this->dateFr(substr((string) $row['rdv_le'], 0, 10)) . ' à ' . substr((string) $row['rdv_le'], 11, 5) . $lieu . '.';
        } elseif ($palier === 'km' || $palier === 'kmdepasse') {
            $sujet = $titre . ($palier === 'km' ? ' bientôt dû · ' : ' dépassé · ') . $cible;
            $ligne = $palier === 'km'
                ? 'Il reste ' . number_format((int) $calcul['kmRestants'], 0, ',', ' ') . ' km avant cette échéance (' . number_format((int) $row['km_echeance'], 0, ',', ' ') . ' km).'
                : 'Le seuil de ' . number_format((int) $row['km_echeance'], 0, ',', ' ') . ' km est atteint.';
        } else {
            $quand = $jours === 0 ? 'aujourd’hui' : ($jours === 1 ? 'demain' : 'dans ' . $jours . ' jours');
            $sujet = $vehicule !== null ? $titre . ' du ' . $cible . ' ' . $quand : $titre . ' ' . $quand;
            $ligne = "Échéance le $dateFr.";
        }

        $details = array_filter([
            $plaque !== null ? 'Véhicule : ' . $cible . ' · ' . $plaque : 'Conducteur : ' . $cible,
            $dateFr !== null ? 'Date : ' . $dateFr : null,
        ]);
        $bonjour = $dest['prenom'] !== '' ? 'Bonjour ' . $dest['prenom'] . ',' : 'Bonjour,';
        $publique = rtrim((string) Config::get('app.public_url', ''), '/');
        $lien = $publique !== '' ? $publique . '/' : null;
        $bouton = $palier === 'retard' || $palier === 'relance' || $palier === 'kmdepasse' ? 'Prendre rendez-vous' : 'Ouvrir l’échéance';
        // Le conducteur ne reçoit pas le lien des réglages ni le bouton d'action de gestion.
        $pied = $dest['role'] === 'gestionnaire'
            ? $nomEntreprise . ' · Vous recevez ce message car les rappels sont activés dans Réglages › Rappels et notifications.'
            : $nomEntreprise . ' · Message envoyé par votre gestionnaire de flotte via Prime Fleet.';

        $texte = $bonjour . "\n\n" . $sujet . "\n" . $ligne . "\n" . implode("\n", $details) . "\n\n" . $pied . "\n";
        $html = $this->gabarit($sujet, $this->e($bonjour), array_merge([$ligne], $details), $dest['role'] === 'gestionnaire' ? $bouton : null, $lien, $pied);

        return [$sujet, $texte, $html, $ligne];
    }

    /**
     * @param list<string> $lignes
     */
    private function gabarit(string $titre, string $bonjourHtml, array $lignes, ?string $bouton, ?string $lien, string $pied = 'Prime Fleet'): string
    {
        $corps = '';
        foreach ($lignes as $l) {
            $corps .= '<p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:#1d1d1f">' . $this->e($l) . '</p>';
        }
        $action = ($bouton !== null && $lien !== null)
            ? '<p style="margin:20px 0 0"><a href="' . $this->e($lien) . '" style="background:#0A0A0A;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600">' . $this->e($bouton) . '</a></p>'
            : '';

        return '<!DOCTYPE html><html lang="fr"><body style="margin:0;padding:24px;background:#f2f2f4;font-family:-apple-system,Helvetica,Arial,sans-serif">'
            . '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:28px">'
            . '<p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#E5202E">Prime Fleet</p>'
            . '<h1 style="margin:0 0 16px;font-size:20px;color:#1d1d1f">' . $this->e($titre) . '</h1>'
            . '<p style="margin:0 0 12px;font-size:15px;color:#1d1d1f">' . $bonjourHtml . '</p>'
            . $corps . $action
            . '<p style="margin:24px 0 0;font-size:12px;color:#86868b">' . $this->e($pied) . '</p>'
            . '</div></body></html>';
    }

    private function e(string $valeur): string
    {
        return htmlspecialchars($valeur, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private function dateFr(string $date): string
    {
        $mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
        $d = new \DateTimeImmutable($date);

        return ((int) $d->format('j') === 1 ? '1er' : $d->format('j')) . ' ' . $mois[(int) $d->format('n') - 1] . ' ' . $d->format('Y');
    }
}
