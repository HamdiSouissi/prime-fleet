<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\RelevesKmRepository;

/**
 * E-mails liés à l'espace conducteur (même gabarit que RappelsService, aucun push mobile) :
 * - alerte immédiate « ne doit pas rouler » aux gestionnaires (S15) ;
 * - réponse du gestionnaire et anomalie réglée au conducteur (si accepté dans ses préférences) ;
 * - rappel kilométrage au conducteur après N jours sans saisie (au plus 1/jour) ;
 * - envoi du lien d'installation de l'application conducteur.
 */
final class NotificationsConducteurService
{
    private const LIBELLES_CAT = [
        'voyant' => 'Voyant',
        'carrosserie' => 'Carrosserie',
        'pneus' => 'Pneus',
        'mecanique' => 'Mécanique',
        'autre' => 'Autre',
    ];

    public function __construct(private readonly \PDO $pdo, private readonly MailerService $mailer)
    {
    }

    /**
     * Envoie immédiatement l'e-mail S15 « Le <véhicule> ne doit pas rouler » aux gestionnaires actifs.
     *
     * @param array<string, mixed> $anomalie
     */
    public function envoyerAlerteNeRoulePas(string $entrepriseId, array $anomalie, int $nbPhotos): int
    {
        $nomEntreprise = $this->nomEntreprise($entrepriseId);
        $vehicule = trim((string) ($anomalie['v_marque'] ?? '') . ' ' . (string) ($anomalie['v_modele'] ?? ''));
        $plaque = (string) ($anomalie['v_plaque'] ?? '');
        $conducteur = $this->nomCourt((string) ($anomalie['c_prenom'] ?? ''), (string) ($anomalie['c_nom'] ?? ''));
        $heure = substr((string) ($anomalie['cree_le'] ?? date('Y-m-d H:i:s')), 11, 5);
        $cat = self::LIBELLES_CAT[(string) ($anomalie['categorie'] ?? 'autre')] ?? 'Autre';
        $desc = (string) ($anomalie['description'] ?? '');

        $sujet = 'Le ' . $vehicule . ' ne doit pas rouler';
        [$texte, $html] = ModeleEmail::composer([
            'titre' => $sujet,
            'couleur' => ModeleEmail::ROUGE,
            'message' => $conducteur . ' vient de signaler une anomalie et a répondu « Non » à « Pouvez-vous rouler ? ».',
            'infos' => [
                ['Véhicule', ['plaque' => $plaque, 'departement' => $anomalie['v_departement'] ?? null]],
                ['Signalée par', $conducteur . ' à ' . $heure],
                ['Anomalie', $cat . ($desc !== '' ? ' · ' . mb_strtolower(mb_substr($desc, 0, 1, 'UTF-8'), 'UTF-8') . rtrim(mb_substr($desc, 1, null, 'UTF-8'), '. ') : '')],
                ['Photos', (string) $nbPhotos],
            ],
            'bouton' => ['texte' => 'Voir l’anomalie', 'lien' => ModeleEmail::lien('anomalie=' . ($anomalie['id'] ?? ''))],
            'note' => 'Cet e-mail part tout de suite pour les véhicules qui ne peuvent pas rouler. Les autres anomalies arrivent dans l’application et dans le résumé.',
            'pied' => $nomEntreprise . '. Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.',
            'reglages' => true,
        ]);

        $envoyes = 0;
        foreach ($this->gestionnaires($entrepriseId) as $g) {
            if ($this->mailer->envoyer($g['email'], $sujet, $texte, $html)) {
                $envoyes++;
            }
        }

        return $envoyes;
    }

    /**
     * Prévenir le conducteur qu'un gestionnaire a répondu à son anomalie.
     *
     * @param array<string, mixed> $anomalie
     */
    public function envoyerReponseAnomalie(string $entrepriseId, array $anomalie, string $gestionnairePrenom, string $message): bool
    {
        $conducteurId = (string) ($anomalie['conducteur_id'] ?? '');
        $email = (string) ($anomalie['c_email'] ?? '');
        if ($conducteurId === '' || $email === '') {
            return false;
        }
        $prefs = (new ApplicationConducteurRepository($this->pdo, $entrepriseId))->getPreferencesConducteur($conducteurId);
        if (!$prefs['emailReponsesAnomalies']) {
            return false;
        }

        $nomEntreprise = $this->nomEntreprise($entrepriseId);
        $vehicule = trim((string) ($anomalie['v_marque'] ?? '') . ' ' . (string) ($anomalie['v_modele'] ?? ''));
        $sujet = $gestionnairePrenom . ' a répondu à votre signalement · ' . $vehicule;
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $conducteurId, $gestionnairePrenom . ' a répondu à votre signalement', '« ' . $message . ' »');
        [$texte, $html] = ModeleEmail::composer([
            'titre' => $gestionnairePrenom . ' a répondu à votre signalement',
            'message' => 'Bonjour ' . (string) ($anomalie['c_prenom'] ?? '') . ', ' . $gestionnairePrenom . ' a répondu concernant votre anomalie sur le ' . $vehicule . " :\n« " . $message . ' »',
            'bouton' => ['texte' => 'Ouvrir Prime Fleet', 'lien' => ModeleEmail::lien('mon-anomalie=' . ($anomalie['id'] ?? ''))],
            'pied' => $nomEntreprise . '. Message envoyé via Prime Fleet.',
        ]);

        return $this->mailer->envoyer($email, $sujet, $texte, $html);
    }

    /**
     * Prévenir le conducteur que son anomalie est marquée réglée.
     *
     * @param array<string, mixed> $anomalie
     */
    public function envoyerAnomalieReglee(string $entrepriseId, array $anomalie, string $gestionnairePrenom, ?string $note): bool
    {
        $conducteurId = (string) ($anomalie['conducteur_id'] ?? '');
        $email = (string) ($anomalie['c_email'] ?? '');
        if ($conducteurId === '' || $email === '') {
            return false;
        }
        $prefs = (new ApplicationConducteurRepository($this->pdo, $entrepriseId))->getPreferencesConducteur($conducteurId);
        if (!$prefs['emailReponsesAnomalies']) {
            return false;
        }

        $nomEntreprise = $this->nomEntreprise($entrepriseId);
        $vehicule = trim((string) ($anomalie['v_marque'] ?? '') . ' ' . (string) ($anomalie['v_modele'] ?? ''));
        $sujet = 'Anomalie réglée · ' . $vehicule;
        $lignes = [
            $gestionnairePrenom . ' a marqué votre signalement comme réglé sur le ' . $vehicule . '.',
        ];
        if ($note !== null && trim($note) !== '') {
            $lignes[] = 'Ce qui a été fait : ' . trim($note);
        }
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $conducteurId, $sujet, $lignes[0]);
        [$texte, $html] = ModeleEmail::composer([
            'titre' => 'Anomalie réglée',
            'message' => 'Bonjour ' . (string) ($anomalie['c_prenom'] ?? '') . ', ' . implode("\n", $lignes),
            'bouton' => ['texte' => 'Voir le suivi', 'lien' => ModeleEmail::lien('mon-anomalie=' . ($anomalie['id'] ?? ''))],
            'pied' => $nomEntreprise . '. Message envoyé via Prime Fleet.',
        ]);

        return $this->mailer->envoyer($email, $sujet, $texte, $html);
    }

    /**
     * Envoie un rappel de saisie de kilométrage à un conducteur (au plus 1 par jour).
     *
     * @param array<string, mixed> $conducteur
     */
    public function envoyerRappelKm(string $entrepriseId, array $conducteur, int $jours, string $dateYmd, string $mode = 'auto'): bool
    {
        $conducteurId = (string) ($conducteur['conducteur_id'] ?? $conducteur['id'] ?? '');
        $email = (string) ($conducteur['email'] ?? '');
        if ($conducteurId === '' || $email === '') {
            return false;
        }

        $appRepo = new ApplicationConducteurRepository($this->pdo, $entrepriseId);
        if ($appRepo->rappelKmDejaEnvoye($conducteurId, $dateYmd)) {
            return false;
        }
        if ($mode === 'auto') {
            $prefs = $appRepo->getPreferencesConducteur($conducteurId);
            if (!$prefs['emailRappelKm']) {
                return false;
            }
        }

        $nomEntreprise = $this->nomEntreprise($entrepriseId);
        $vehicule = trim((string) ($conducteur['marque'] ?? '') . ' ' . (string) ($conducteur['modele'] ?? ''));
        $sujet = 'Pensez à saisir votre kilométrage' . ($vehicule !== '' ? ' · ' . $vehicule : '');
        $ligne = 'Aucun relevé kilométrique n’a été saisi depuis ' . $jours . ' jour' . ($jours > 1 ? 's' : '') . '.';
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $conducteurId, $sujet, $ligne);
        [$texte, $html] = ModeleEmail::composer([
            'titre' => 'Pensez à saisir votre kilométrage',
            'message' => 'Bonjour ' . (string) ($conducteur['prenom'] ?? '') . ', ' . lcfirst($ligne) . ($vehicule === '' ? "\nOuvrez Prime Fleet pour enregistrer votre compteur." : ''),
            'infos' => $vehicule === '' ? [] : array_merge(
                [['Véhicule', $vehicule]],
                empty($conducteur['plaque']) ? [] : [['Plaque', ['plaque' => (string) $conducteur['plaque'], 'departement' => $conducteur['departement'] ?? null]]]
            ),
            'bouton' => ['texte' => 'Saisir le kilométrage', 'lien' => ModeleEmail::lien('kilometrage')],
            'pied' => $nomEntreprise . '. Rappel automatique Prime Fleet.',
        ]);

        if ($this->mailer->envoyer($email, $sujet, $texte, $html)) {
            $appRepo->enregistrerRappelKm($conducteurId, $dateYmd, $mode);

            return true;
        }

        return false;
    }

    /**
     * Planifié par le cron rappels.php : envoie les rappels kilométrage pour une entreprise.
     *
     * @return array{envoyes: int, echecs: int}
     */
    public function envoyerRappelsKmEntreprise(string $entrepriseId, \DateTimeImmutable $maintenant): array
    {
        $stats = ['envoyes' => 0, 'echecs' => 0];
        $appRepo = new ApplicationConducteurRepository($this->pdo, $entrepriseId);
        $reglages = $appRepo->getReglages();
        if (!$reglages['rappelKmActif']) {
            return $stats;
        }

        $dateYmd = $maintenant->format('Y-m-d');
        $relevesRepo = new RelevesKmRepository($this->pdo, $entrepriseId);
        foreach ($relevesRepo->conducteursSansSaisieDepuis($reglages['rappelKmJours']) as $c) {
            if ($appRepo->rappelKmDejaEnvoye((string) $c['conducteur_id'], $dateYmd)) {
                continue;
            }
            $prefs = $appRepo->getPreferencesConducteur((string) $c['conducteur_id']);
            if (!$prefs['emailRappelKm']) {
                continue;
            }
            if ($this->envoyerRappelKm($entrepriseId, $c, $reglages['rappelKmJours'], $dateYmd, 'auto')) {
                $stats['envoyes']++;
            } else {
                $stats['echecs']++;
            }
        }

        return $stats;
    }

    /**
     * Envoie le lien d'installation de l'application conducteur par e-mail.
     *
     * @param list<array{id: string, prenom: string, nom: string, email: string}> $conducteurs
     */
    public function envoyerLienInstallation(string $entrepriseId, array $conducteurs, string $lien): int
    {
        $nomEntreprise = $this->nomEntreprise($entrepriseId);
        $sujet = 'Installez Prime Fleet sur votre téléphone';
        $envoyes = 0;

        foreach ($conducteurs as $c) {
            [$texte, $html] = ModeleEmail::composer([
                'titre' => $sujet,
                'message' => 'Bonjour ' . $c['prenom'] . ", ouvrez ce lien sur votre téléphone, connectez-vous, puis ajoutez Prime Fleet à votre écran d’accueil.\n"
                    . "Aucune application à télécharger : vous pourrez saisir votre kilométrage, vos pleins, envoyer vos factures et signaler une anomalie.\n"
                    . 'Lien : ' . $lien,
                'bouton' => ['texte' => 'Ouvrir Prime Fleet', 'lien' => $lien],
                'pied' => $nomEntreprise . '. Envoyé par votre gestionnaire via Prime Fleet.',
            ]);
            if ($this->mailer->envoyer($c['email'], $sujet, $texte, $html)) {
                $envoyes++;
            }
        }

        return $envoyes;
    }

    /**
     * E-mail A15 au conducteur désigné pour une amende (sans lien vers les réglages).
     *
     * @param array<string, mixed> $conducteur
     * @param array<string, mixed> $amende
     */
    public function envoyerAmendeDesignee(
        string $entrepriseId,
        string $nomEntreprise,
        array $conducteur,
        array $amende,
        string $prenomGestionnaire
    ): bool {
        $email = trim((string) ($conducteur['email'] ?? ''));
        if ($email === '') {
            return false;
        }
        $sujet = 'Une amende a été désignée à votre nom';
        $intro = $nomEntreprise . ' vous a désigné comme conducteur pour cette infraction. Vous allez recevoir l’avis à votre adresse.';
        $infos = [['Infraction', (string) ($amende['infraction'] ?? '')]];
        if (!empty($amende['date_infraction'])) {
            $infos[] = ['Date', ModeleEmail::dateCourte((string) $amende['date_infraction']) . ' à ' . substr((string) $amende['date_infraction'], 11, 5)];
        }
        if (!empty($amende['lieu'])) {
            $infos[] = ['Lieu', (string) $amende['lieu']];
        }
        $plaque = (string) ($amende['v_plaque'] ?? $amende['plaque_lue'] ?? '');
        if ($plaque !== '') {
            $infos[] = ['Véhicule', ['plaque' => $plaque, 'departement' => $amende['v_departement'] ?? null]];
        }

        NotificationsPushService::prevenir($this->pdo, $entrepriseId, (string) ($conducteur['id'] ?? ''), $sujet, $intro);
        [$texte, $html] = ModeleEmail::composer([
            'titre' => $sujet,
            'message' => $intro,
            'infos' => $infos,
            'bouton' => ['texte' => 'Voir dans Prime Fleet', 'lien' => ModeleEmail::lien('mon-amende=' . ($amende['id'] ?? ''))],
            'note' => 'Une question ? Répondez à ' . $prenomGestionnaire . ' depuis l’application.',
            'pied' => $nomEntreprise . '. Vous recevez cet e-mail parce que vous êtes conducteur chez ' . $nomEntreprise . '.',
        ]);

        return $this->mailer->envoyer($email, $sujet, $texte, $html);
    }

    /** @return list<array{email: string, prenom: string}> */
    private function gestionnaires(string $entrepriseId): array
    {
        $st = $this->pdo->prepare(
            "SELECT email, prenom FROM utilisateurs WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1"
        );
        $st->execute([$entrepriseId]);
        $out = [];
        foreach ($st->fetchAll(\PDO::FETCH_ASSOC) as $r) {
            $out[] = ['email' => (string) $r['email'], 'prenom' => (string) $r['prenom']];
        }

        return $out;
    }

    private function nomEntreprise(string $entrepriseId): string
    {
        $st = $this->pdo->prepare('SELECT nom FROM entreprises WHERE id = ?');
        $st->execute([$entrepriseId]);
        $nom = $st->fetchColumn();

        return is_string($nom) && $nom !== '' ? $nom : 'Prime Fleet';
    }

    private function nomCourt(string $prenom, string $nom): string
    {
        $p = trim($prenom);
        $n = trim($nom);

        return $n !== '' ? $p . ' ' . mb_strtoupper(mb_substr($n, 0, 1, 'UTF-8'), 'UTF-8') . '.' : $p;
    }
}
