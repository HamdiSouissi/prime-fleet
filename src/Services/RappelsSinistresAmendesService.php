<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\AmendesRepository;
use PrimeFleet\Repositories\SinistresAmendesReglagesRepository;
use PrimeFleet\Repositories\SinistresRepository;

/**
 * Rappels e-mail pour les amendes à désigner (30 j puis 10 j avant fin du délai, A14)
 * et les sinistres non déclarés à l'assureur le lendemain.
 * Respecte les interrupteurs de A13 et garantit au plus un e-mail par sujet et par jour.
 */
final class RappelsSinistresAmendesService
{
    public function __construct(
        private readonly \PDO $pdo,
        private readonly MailerService $mailer
    ) {
    }

    /** @return array{envoyes: int, echecs: int} */
    public function envoyerEntreprise(
        string $entrepriseId,
        string $nomEntreprise,
        \DateTimeImmutable $maintenant
    ): array {
        $stats = ['envoyes' => 0, 'echecs' => 0];
        $regRepo = new SinistresAmendesReglagesRepository($this->pdo, $entrepriseId);
        $reglages = $regRepo->get();

        $gestionnaires = $this->gestionnaires($entrepriseId);
        if ($gestionnaires === []) {
            return $stats;
        }

        $aujourdhui = $maintenant->format('Y-m-d');
        $dateMax30 = $maintenant->modify('+30 days')->format('Y-m-d');

        // 1. Amendes à désigner (30 j puis 10 j avant la fin du délai — A14).
        if ($reglages['rappelerAmendes']) {
            $aRepo = new AmendesRepository($this->pdo, $entrepriseId);
            $amendes = $aRepo->listADesignerDansDelai($aujourdhui, $dateMax30);
            $aRappeler = [];
            foreach ($amendes as $a) {
                $limite = new \DateTimeImmutable((string) $a['date_limite_designation']);
                $jours = (int) $maintenant->setTime(0, 0)->diff($limite->setTime(0, 0))->format('%r%a');
                if ($jours < 0 || $jours > 30) {
                    continue;
                }
                $palier = $jours <= 10 ? 'amende_10j' : 'amende_30j';
                if ($regRepo->rappelDejaEnvoye($palier, (string) $a['id'], $aujourdhui)) {
                    continue;
                }
                $aRappeler[] = ['amende' => $a, 'palier' => $palier];
            }

            if ($aRappeler !== []) {
                $nb = count($aRappeler);
                $premiereLimite = (string) $aRappeler[0]['amende']['date_limite_designation'];
                $sujet = $nb === 1
                    ? '1 amende à désigner avant le ' . ModeleEmail::dateCourte($premiereLimite, false)
                    : $nb . ' amendes à désigner avant le ' . ModeleEmail::dateCourte($premiereLimite, false);

                $infos = [];
                foreach ($aRappeler as $item) {
                    $a = $item['amende'];
                    $veh = trim((string) ($a['v_marque'] ?? '') . ' ' . (string) ($a['v_modele'] ?? ''));
                    $infos[] = [
                        preg_replace('/ (inférieur|supérieur|dangereux|gênant|très gênant|franchi).*$/iu', '', (string) $a['infraction']) . ($veh !== '' ? ' · ' . $veh : ''),
                        'avant le ' . ModeleEmail::dateCourte((string) $a['date_limite_designation'], false),
                    ];
                }
                $paliers = array_column($aRappeler, 'palier');
                [$texte, $html] = ModeleEmail::composer([
                    'titre' => $nb . ($nb === 1 ? ' amende à désigner' : ' amendes à désigner'),
                    'couleur' => ModeleEmail::ORANGE,
                    'message' => 'Sans désignation dans les 45 jours, une amende pour non-désignation s’ajoute, à la charge de l’entreprise.',
                    'infos' => $infos,
                    'bouton' => ['texte' => $nb === 1 ? 'Désigner le conducteur' : 'Désigner les conducteurs', 'lien' => ModeleEmail::lien($nb === 1 ? 'amende=' . $aRappeler[0]['amende']['id'] : 'amendes')],
                    'note' => in_array('amende_30j', $paliers, true) ? 'Prochain rappel 10 jours avant la fin du délai.' : null,
                    'pied' => $nomEntreprise . '. Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.',
                    'reglages' => true,
                ]);
                $ok = false;

                foreach ($gestionnaires as $g) {
                    if ($this->mailer->envoyer($g['email'], $sujet, $texte, $html)) {
                        $stats['envoyes']++;
                        $ok = true;
                    } else {
                        $stats['echecs']++;
                    }
                }

                if ($ok) {
                    foreach ($aRappeler as $item) {
                        $regRepo->enregistrerRappelEnvoye($item['palier'], (string) $item['amende']['id'], $aujourdhui);
                    }
                }
            }
        }

        // 2. Sinistres non déclarés à l'assureur le lendemain.
        if ($reglages['rappelerSinistres']) {
            $sRepo = new SinistresRepository($this->pdo, $entrepriseId);
            $seuil = $maintenant->modify('-1 day')->format('Y-m-d H:i:s');
            $sinistres = $sRepo->listNonDeclaresAvant($seuil);

            foreach ($sinistres as $s) {
                if ($regRepo->rappelDejaEnvoye('sinistre_assureur', (string) $s['id'], $aujourdhui)) {
                    continue;
                }
                $veh = trim((string) ($s['v_marque'] ?? '') . ' ' . (string) ($s['v_modele'] ?? ''));
                $titre = (string) ($s['titre'] ?? 'Sinistre');
                $sujet = 'Sinistre à déclarer à l’assureur · ' . $veh;
                $delai = (string) $s['type'] === 'vol' ? '2 jours ouvrés (vol)' : '5 jours ouvrés';
                $intro = 'Ce sinistre n’est pas encore marqué comme déclaré à l’assureur. Délai légal : ' . $delai . '.';
                $infos = [['Sinistre', $titre], ['Véhicule', $veh]];
                if (!empty($s['v_plaque'])) {
                    $infos[] = ['Plaque', ['plaque' => (string) $s['v_plaque'], 'departement' => $s['v_departement'] ?? null]];
                }
                $infos[] = ['Date', ModeleEmail::dateCourte((string) $s['date_sinistre']) . ' à ' . substr((string) $s['date_sinistre'], 11, 5)];
                if (!empty($s['lieu'])) {
                    $infos[] = ['Lieu', (string) $s['lieu']];
                }
                [$texte, $html] = ModeleEmail::composer([
                    'titre' => 'Sinistre à déclarer à l’assureur',
                    'couleur' => ModeleEmail::ORANGE,
                    'message' => $intro,
                    'infos' => $infos,
                    'bouton' => ['texte' => 'Ouvrir dans Prime Fleet', 'lien' => ModeleEmail::lien('sinistre=' . $s['id'])],
                    'pied' => $nomEntreprise . '. Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.',
                    'reglages' => true,
                ]);

                $ok = false;
                foreach ($gestionnaires as $g) {
                    if ($this->mailer->envoyer($g['email'], $sujet, $texte, $html)) {
                        $stats['envoyes']++;
                        $ok = true;
                    } else {
                        $stats['echecs']++;
                    }
                }

                if ($ok) {
                    $regRepo->enregistrerRappelEnvoye('sinistre_assureur', (string) $s['id'], $aujourdhui);
                }
            }
        }

        return $stats;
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
            if (!empty($r['email'])) {
                $out[] = ['email' => (string) $r['email'], 'prenom' => (string) $r['prenom']];
            }
        }

        return $out;
    }
}
