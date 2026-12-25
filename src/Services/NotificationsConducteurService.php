<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;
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
        $lignes = [
            $conducteur . ' vient de signaler une anomalie et a répondu « Non » à « Pouvez-vous rouler ? ».',
            'Véhicule : ' . $vehicule . ($plaque !== '' ? ' · ' . $plaque : ''),
            'Signalée par : ' . $conducteur . ' · ' . $heure,
            'Anomalie : ' . $cat . ' · ' . $desc,
            'Photos : ' . $nbPhotos,
            'Cet e-mail part tout de suite pour les véhicules qui ne peuvent pas rouler. Les autres anomalies arrivent dans l’application et dans le résumé.',
        ];
        $pied = $nomEntreprise . ' · Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.';
        $lien = $this->lienPublic();

        $envoyes = 0;
        foreach ($this->gestionnaires($entrepriseId) as $g) {
            $bonjour = 'Bonjour ' . $g['prenom'] . ',';
            $texte = $bonjour . "\n\n" . $sujet . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
            $html = $this->gabarit($sujet, $this->e($bonjour), $lignes, 'Voir l’anomalie', $lien, $pied);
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
        $lignes = [
            $gestionnairePrenom . ' a répondu concernant votre anomalie sur le ' . $vehicule . ' :',
            '« ' . $message . ' »',
        ];
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $conducteurId, $gestionnairePrenom . ' a répondu à votre signalement', '« ' . $message . ' »');
        $bonjour = 'Bonjour ' . (string) ($anomalie['c_prenom'] ?? '') . ',';
        $pied = $nomEntreprise . ' · Message envoyé via Prime Fleet.';
        $texte = $bonjour . "\n\n" . $sujet . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
        $html = $this->gabarit($sujet, $this->e($bonjour), $lignes, 'Ouvrir Prime Fleet', $this->lienPublic(), $pied);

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
        $bonjour = 'Bonjour ' . (string) ($anomalie['c_prenom'] ?? '') . ',';
        $pied = $nomEntreprise . ' · Message envoyé via Prime Fleet.';
        $texte = $bonjour . "\n\n" . $sujet . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
        $html = $this->gabarit($sujet, $this->e($bonjour), $lignes, 'Voir le suivi', $this->lienPublic(), $pied);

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
        $lignes = [
            'Aucun relevé kilométrique n’a été saisi depuis ' . $jours . ' jour' . ($jours > 1 ? 's' : '') . '.',
            $vehicule !== '' ? 'Véhicule : ' . $vehicule . (!empty($conducteur['plaque']) ? ' · ' . $conducteur['plaque'] : '') : 'Ouvrez Prime Fleet pour enregistrer votre compteur.',
        ];
        NotificationsPushService::prevenir($this->pdo, $entrepriseId, $conducteurId, $sujet, $lignes[0]);
        $bonjour = 'Bonjour ' . (string) ($conducteur['prenom'] ?? '') . ',';
        $pied = $nomEntreprise . ' · Rappel automatique Prime Fleet.';
        $texte = $bonjour . "\n\n" . $sujet . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
        $html = $this->gabarit($sujet, $this->e($bonjour), $lignes, 'Saisir le kilométrage', $this->lienPublic(), $pied);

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
        $pied = $nomEntreprise . ' · Envoyé par votre gestionnaire via Prime Fleet.';
        $envoyes = 0;

        foreach ($conducteurs as $c) {
            $bonjour = 'Bonjour ' . $c['prenom'] . ',';
            $lignes = [
                'Ouvrez ce lien sur votre téléphone, connectez-vous, puis ajoutez Prime Fleet à votre écran d’accueil.',
                'Aucune application à télécharger : vous pourrez saisir votre kilométrage, vos pleins, envoyer vos factures et signaler une anomalie.',
                'Lien : ' . $lien,
            ];
            $texte = $bonjour . "\n\n" . $sujet . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
            $html = $this->gabarit($sujet, $this->e($bonjour), $lignes, 'Ouvrir Prime Fleet', $lien, $pied);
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
        $dateInf = substr((string) ($amende['date_infraction'] ?? ''), 0, 16);
        $vehicule = trim((string) ($amende['v_marque'] ?? '') . ' ' . (string) ($amende['v_modele'] ?? ''));
        $plaque = (string) ($amende['v_plaque'] ?? $amende['plaque_lue'] ?? '');
        $lignes = [
            'Infraction : ' . (string) ($amende['infraction'] ?? ''),
            'Date : ' . $dateInf,
        ];
        if (!empty($amende['lieu'])) {
            $lignes[] = 'Lieu : ' . (string) $amende['lieu'];
        }
        if ($vehicule !== '' || $plaque !== '') {
            $lignes[] = 'Véhicule : ' . trim($vehicule . ($plaque !== '' ? ' · ' . $plaque : ''));
        }
        $lignes[] = 'Une question ? Répondez à ' . $prenomGestionnaire . ' depuis l’application.';

        NotificationsPushService::prevenir($this->pdo, $entrepriseId, (string) ($conducteur['id'] ?? ''), $sujet, $intro);
        $pied = $nomEntreprise . ' · Vous recevez cet e-mail parce que vous êtes conducteur chez ' . $nomEntreprise . '.';
        $texte = "Bonjour " . (string) ($conducteur['prenom'] ?? '') . ",\n\n" . $intro . "\n\n" . implode("\n", $lignes) . "\n\n" . $pied . "\n";
        $html = $this->gabarit($sujet, $this->e($intro), $lignes, 'Voir dans Prime Fleet', $this->lienPublic(), $pied);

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

    private function lienPublic(): ?string
    {
        $publique = rtrim((string) Config::get('app.public_url', ''), '/');

        return $publique !== '' ? $publique . '/' : null;
    }

    /** @param list<string> $lignes */
    private function gabarit(string $titre, string $bonjourHtml, array $lignes, ?string $bouton, ?string $lien, string $pied): string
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
}
