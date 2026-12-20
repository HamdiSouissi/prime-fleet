<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;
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
                    ? '1 amende à désigner avant le ' . $this->formaterDateFr($premiereLimite)
                    : $nb . ' amendes à désigner avant le ' . $this->formaterDateFr($premiereLimite);

                $lignes = [];
                foreach ($aRappeler as $item) {
                    $a = $item['amende'];
                    $veh = trim((string) ($a['v_marque'] ?? '') . ' ' . (string) ($a['v_modele'] ?? ''));
                    $cond = $a['c_prenom'] !== null
                        ? trim((string) $a['c_prenom'] . ' ' . mb_substr((string) ($a['c_nom'] ?? ''), 0, 1, 'UTF-8') . '.')
                        : ($a['cp_prenom'] !== null
                            ? trim((string) $a['cp_prenom'] . ' ' . mb_substr((string) ($a['cp_nom'] ?? ''), 0, 1, 'UTF-8') . '.')
                            : 'À choisir');
                    $lignes[] = (string) $a['infraction']
                        . ($veh !== '' ? ' · ' . $veh : '')
                        . ' — ' . $cond
                        . ' · avant le ' . $this->formaterDateFr((string) $a['date_limite_designation']);
                }

                $intro = 'Sans désignation dans le délai légal, une amende pour non-désignation s’ajoute, à la charge de l’entreprise.';
                $note = 'Prochain rappel 10 jours avant la fin du délai.';
                $ok = false;

                foreach ($gestionnaires as $g) {
                    $pied = $nomEntreprise . ' · Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.';
                    $texte = "Bonjour {$g['prenom']},\n\n{$sujet}\n\n{$intro}\n\n"
                        . implode("\n", $lignes) . "\n\n{$note}\n\n{$pied}\n";
                    $html = $this->gabarit($sujet, $intro, $lignes, 'Désigner les conducteurs', $this->lienPublic(), $note, $pied);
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
                $lignes = [
                    'Sinistre : ' . $titre,
                    'Véhicule : ' . $veh . (!empty($s['v_plaque']) ? ' · ' . (string) $s['v_plaque'] : ''),
                    'Date : ' . substr((string) $s['date_sinistre'], 0, 16),
                ];
                if (!empty($s['lieu'])) {
                    $lignes[] = 'Lieu : ' . (string) $s['lieu'];
                }

                $ok = false;
                foreach ($gestionnaires as $g) {
                    $pied = $nomEntreprise . ' · Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.';
                    $texte = "Bonjour {$g['prenom']},\n\n{$sujet}\n\n{$intro}\n\n" . implode("\n", $lignes) . "\n\n{$pied}\n";
                    $html = $this->gabarit($sujet, $intro, $lignes, 'Ouvrir dans Prime Fleet', $this->lienPublic(), null, $pied);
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

    private function lienPublic(): string
    {
        return rtrim((string) Config::get('app.url', 'http://localhost/prime-fleet/public/'), '/') . '/';
    }

    private function formaterDateFr(string $ymd): string
    {
        $mois = ['', 'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
        $parts = explode('-', substr($ymd, 0, 10));
        if (count($parts) !== 3) {
            return $ymd;
        }
        $j = (int) $parts[2];
        $m = (int) $parts[1];

        return $j . ' ' . ($mois[$m] ?? $parts[1]);
    }

    /** @param list<string> $lignes */
    private function gabarit(
        string $titre,
        string $intro,
        array $lignes,
        string $libelleBouton,
        string $lien,
        ?string $note,
        string $pied
    ): string {
        $e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $items = '';
        foreach ($lignes as $l) {
            $items .= '<li style="margin:6px 0;color:#1D1D1F;font-size:14px;">' . $e($l) . '</li>';
        }
        $noteHtml = $note !== null ? '<p style="margin:14px 0 0;color:#6E6E73;font-size:13px;">' . $e($note) . '</p>' : '';

        return '<!doctype html><html lang="fr"><body style="margin:0;padding:24px;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">'
            . '<div style="max-width:540px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:28px;border:1px solid #E5E5EA;">'
            . '<div style="font-size:13px;font-weight:600;color:#007AFF;margin-bottom:8px;">Prime Fleet</div>'
            . '<h1 style="margin:0 0 10px;font-size:20px;color:#1D1D1F;">' . $e($titre) . '</h1>'
            . '<p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#3A3A3C;">' . $e($intro) . '</p>'
            . '<ul style="margin:0 0 20px;padding-left:18px;">' . $items . '</ul>'
            . '<a href="' . $e($lien) . '" style="display:inline-block;background:#007AFF;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600;">' . $e($libelleBouton) . '</a>'
            . $noteHtml
            . '<p style="margin:24px 0 0;padding-top:14px;border-top:1px solid #E5E5EA;font-size:12px;color:#8E8E93;">' . $e($pied) . '</p>'
            . '</div></body></html>';
    }
}
