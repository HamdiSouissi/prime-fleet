<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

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
        $sql = "SELECT id, nom, fuseau FROM entreprises WHERE statut = 'active' AND supprimee_le IS NULL";
        $params = [];
        if ($entrepriseId !== null) {
            $sql .= ' AND id = ?';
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
                    $resultat = $this->envoyerUn($entrepriseId, $nomEntreprise, $row, $calcul, $palier, $cle, $dest, $maintenant->format('Y-m-d H:i:s'), (bool) $reglages['relanceLundi']);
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
        [$sujet, $texte, $html, $ligne] = $this->composer($entrepriseId, (string) $requete->fetchColumn(), $row, $calcul, 'rdv', $dest);
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $dest['id'], $sujet, $ligne);

        return $this->mailer->envoyer($dest['email'], $sujet, $texte, $html);
    }

    /** E-mail d'essai envoyé depuis les réglages. */
    public function envoyerEssai(string $entrepriseId, string $email, string $prenom): bool
    {
        $nom = $this->pdo->prepare('SELECT nom FROM entreprises WHERE id = ?');
        $nom->execute([$entrepriseId]);
        [$texte, $html] = ModeleEmail::composer([
            'titre' => 'E-mail d’essai',
            'message' => 'Bonjour ' . $prenom . ', ceci est un e-mail d’essai : les rappels d’échéances de Prime Fleet arriveront bien à cette adresse.',
            'pied' => $nom->fetchColumn() . '. Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.',
            'reglages' => true,
        ]);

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
    private function envoyerUn(string $entrepriseId, string $nomEntreprise, array $row, array $calcul, string $palier, string $cle, array $dest, string $envoyeLe, bool $relanceLundi): ?bool
    {
        $reservation = $this->pdo->prepare(
            "INSERT IGNORE INTO rappels_envoyes (id, entreprise_id, echeance_id, palier, cle, destinataire, statut, envoye_le)
             VALUES (UUID(), ?, ?, ?, ?, ?, 'envoye', ?)"
        );
        $reservation->execute([$entrepriseId, (string) $row['id'], $palier, $cle, strtolower($dest['email']), $envoyeLe]);
        if ($reservation->rowCount() === 0) {
            return null;
        }

        [$sujet, $texte, $html, $ligne] = $this->composer($entrepriseId, $nomEntreprise, $row, $calcul, $palier, $dest, $relanceLundi);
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
    private function composer(string $entrepriseId, string $nomEntreprise, array $row, array $calcul, string $palier, array $dest, bool $relanceLundi = false): array
    {
        $gestionnaire = $dest['role'] === 'gestionnaire';
        $titre = $row['titre'] !== null ? (string) $row['titre'] : (string) $row['type_nom'];
        [$article, $feminin, $pluriel] = $this->article($titre);
        $accord = ($feminin ? 'e' : '') . ($pluriel ? 's' : '');
        $vehicule = $row['vehicule_id'] !== null ? trim($row['v_marque'] . ' ' . $row['v_modele']) : null;
        $personne = trim((string) $row['c_prenom'] . ' ' . (string) $row['c_nom']);
        $cible = $vehicule ?? $personne;
        $date = $row['date_echeance'] !== null ? (string) $row['date_echeance'] : null;
        $dateFr = $date !== null ? ModeleEmail::dateLongue($date) : null;
        $jourFr = $date !== null ? ModeleEmail::dateLongue($date, true, false) : null;
        $jours = $calcul['jours'];
        $controle = (string) $row['type_categorie'] === 'controle_technique';
        $visite = $vehicule === null && preg_match('/visite/iu', $titre) === 1;
        $permis = $visite ? $this->permisDe($entrepriseId, (string) $row['c_id']) : null;
        $bonjour = $dest['prenom'] !== '' ? 'Bonjour ' . $dest['prenom'] : 'Bonjour';
        // « le contrôle technique du Renault Master », « la visite médicale de votre permis C »
        $sujetPhrase = $article !== null
            ? $article . mb_strtolower(mb_substr($titre, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($titre, 1, null, 'UTF-8')
                . ($vehicule !== null ? ' du ' . $cible : ($gestionnaire ? ' de ' . $cible : ($permis !== null ? ' de votre permis ' . $permis : '')))
            : null;
        $couleur = ModeleEmail::ENCRE;
        $note = null;

        if ($palier === 'retard' || $palier === 'relance') {
            $sujet = $titre . ' dépassé' . $accord . ' · ' . $cible;
            $entete = $titre . ' dépassé' . $accord;
            $ligne = $palier === 'retard'
                ? "L’échéance du $dateFr est dépassée."
                : "L’échéance du $dateFr est toujours dépassée.";
            $message = $sujetPhrase !== null
                ? mb_strtoupper(mb_substr($sujetPhrase, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($sujetPhrase, 1, null, 'UTF-8')
                    . ($pluriel ? ' devaient' : ' devait') . ' être fait' . $accord . ' le ' . $jourFr . '.'
                : $ligne;
            $message .= $controle ? ' Le véhicule ne doit plus circuler sans contrôle valide.' : '';
            $couleur = ModeleEmail::ROUGE;
            $note = $gestionnaire && $relanceLundi ? 'Vous recevrez une relance chaque lundi jusqu’à ce que l’échéance soit faite ou reportée.' : null;
        } elseif ($palier === 'veille' || $palier === 'rdv') {
            $quand = $palier === 'veille' ? 'demain' : 'le ' . ModeleEmail::dateLongue(substr((string) $row['rdv_le'], 0, 10));
            $entete = $titre . ' : rendez-vous ' . $quand;
            $sujet = $entete . ' · ' . $cible;
            $ligne = 'Rendez-vous ' . $quand . ' à ' . substr((string) $row['rdv_le'], 11, 5) . ($row['rdv_lieu'] !== null ? ' · ' . $row['rdv_lieu'] : '') . '.';
            $message = $bonjour . ', ' . lcfirst($ligne);
        } elseif ($palier === 'km' || $palier === 'kmdepasse') {
            $entete = $titre . ($palier === 'km' ? ' bientôt dû' : ' dépassé' . $accord);
            $sujet = $entete . ' · ' . $cible;
            $ligne = $palier === 'km'
                ? 'Il reste ' . number_format((int) $calcul['kmRestants'], 0, ',', ' ') . ' km avant cette échéance (' . number_format((int) $row['km_echeance'], 0, ',', ' ') . ' km).'
                : 'Le seuil de ' . number_format((int) $row['km_echeance'], 0, ',', ' ') . ' km est atteint.';
            $message = $bonjour . ', ' . lcfirst($ligne);
            $couleur = $palier === 'km' ? ModeleEmail::ORANGE : ModeleEmail::ROUGE;
        } else {
            $quand = $jours === 0 ? 'aujourd’hui' : ($jours === 1 ? 'demain' : 'dans ' . $jours . ' jours');
            $sujet = $vehicule !== null ? $titre . ' du ' . $cible . ' ' . $quand : $titre . ' ' . $quand;
            $entete = $titre . ' ' . $quand;
            $ligne = "Échéance le $dateFr.";
            $message = $sujetPhrase !== null
                ? $bonjour . ', ' . $sujetPhrase . ($pluriel ? ' sont' : ' est') . ' à faire avant le ' . $jourFr . '.'
                : $bonjour . ', échéance le ' . $dateFr . '.';
            $couleur = ModeleEmail::ORANGE;
            if ($gestionnaire) {
                $note = $controle
                    ? 'Rendez-vous pris ou contrôle déjà fait ? Indiquez-le dans Prime Fleet et les rappels s’arrêtent.'
                    : 'Rendez-vous pris ou échéance déjà faite ? Indiquez-le dans Prime Fleet et les rappels s’arrêtent.';
            }
        }
        if (!$gestionnaire && $visite && !in_array($palier, ['veille', 'rdv'], true)) {
            $note = 'Une fois la visite faite, remettez le certificat à votre gestionnaire.';
        }

        $infos = [];
        if ($vehicule !== null) {
            $infos[] = ['Véhicule', $vehicule];
            $infos[] = ['Plaque', ['plaque' => (string) $row['v_plaque'], 'departement' => $row['v_departement'] ?? null]];
        }
        if ($gestionnaire && $personne !== '') {
            $infos[] = ['Conducteur', $vehicule !== null ? trim((string) $row['c_prenom'] . ' ' . mb_strtoupper(mb_substr((string) $row['c_nom'], 0, 1, 'UTF-8'), 'UTF-8') . '.') : $personne];
        }
        if ($permis !== null) {
            $infos[] = ['Permis', $permis];
        }
        if ($palier === 'retard' || $palier === 'relance') {
            $depuis = abs((int) $jours);
            $infos[] = ['Dépassé depuis', $depuis . ($depuis > 1 ? ' jours' : ' jour')];
        } elseif ($date !== null) {
            $infos[] = $gestionnaire || $vehicule !== null
                ? ['Échéance', ucfirst(ModeleEmail::dateLongue($date, true))]
                : ['À faire avant le', $dateFr];
        }
        if ($gestionnaire && $controle && str_starts_with($palier, 'j')) {
            $dernier = (new EcheancesRepository($this->pdo, $entrepriseId))
                ->dernierFait((string) $row['type_id'], $row['vehicule_id'], $row['conducteur_id'], (string) $row['id']);
            if ($dernier !== null && $dernier['fait_le'] !== null) {
                $infos[] = ['Dernier contrôle', ModeleEmail::dateCourte((string) $dernier['fait_le']) . ($dernier['fait_lieu'] !== null ? ' · ' . $dernier['fait_lieu'] : '')];
            }
        }

        $prendre = in_array($palier, ['retard', 'relance', 'kmdepasse'], true) && $row['rdv_le'] === null;
        // Le conducteur ne reçoit ni le lien des réglages ni le bouton d'action de gestion.
        $bouton = $gestionnaire
            ? ['texte' => $prendre ? 'Prendre rendez-vous' : 'Ouvrir l’échéance', 'lien' => ModeleEmail::lien(($prendre ? 'rendez-vous=' : 'echeance=') . $row['id'])]
            : ['texte' => 'Ouvrir Prime Fleet', 'lien' => ModeleEmail::lien()];
        [$texte, $html] = ModeleEmail::composer([
            'titre' => $entete,
            'message' => $message,
            'couleur' => $couleur,
            'infos' => $infos,
            'bouton' => $bouton,
            'note' => $note,
            'pied' => $nomEntreprise . ($gestionnaire
                ? '. Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.'
                : '. Vous recevez ce rappel parce que vous êtes conducteur dans Prime Fleet.'),
            'reglages' => $gestionnaire,
        ]);

        return [$sujet, $texte, $html, $ligne];
    }

    /**
     * Article, genre et nombre d'un intitulé courant ; article null si l'intitulé libre n'est pas reconnu.
     *
     * @return array{0: ?string, 1: bool, 2: bool}
     */
    private function article(string $titre): array
    {
        $mot = mb_strtolower((string) preg_replace('/[^\p{L}].*$/u', '', $titre), 'UTF-8');

        return match (str_contains($titre, ' et ') ? '' : $mot) {
            'contrôle', 'permis', 'chronotachygraphe', 'renouvellement' => ['le ', false, false],
            'entretien', 'extincteur' => ['l’', false, false],
            'assurance' => ['l’', true, false],
            'vidange', 'révision', 'visite', 'carte', 'climatisation', 'courroie' => ['la ', true, false],
            'pneus', 'freins', 'équipements' => ['les ', false, true],
            default => [null, false, false],
        };
    }

    /** Catégorie de permis soumise à la visite médicale (« C »), si elle est renseignée. */
    private function permisDe(string $entrepriseId, string $conducteurId): ?string
    {
        $requete = $this->pdo->prepare(
            "SELECT type FROM qualifications WHERE entreprise_id = ? AND conducteur_id = ? AND type IN ('permis_C', 'permis_CE', 'permis_D')
             ORDER BY FIELD(type, 'permis_C', 'permis_CE', 'permis_D') LIMIT 1"
        );
        $requete->execute([$entrepriseId, $conducteurId]);
        $type = $requete->fetchColumn();

        return is_string($type) ? substr($type, 7) : null;
    }
}
