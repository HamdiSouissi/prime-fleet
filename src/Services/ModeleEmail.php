<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;
use PrimeFleet\Support\PlaqueImage;

/**
 * Mise en page commune des e-mails (écrans 178 à 184 et 280).
 * Styles en ligne et tableaux : seule écriture comprise par toutes les messageries.
 * Les images (symbole, plaque) sont jointes au message par MailerService : rien n'est chargé à distance.
 */
final class ModeleEmail
{
    public const LOGO = 'cid:symbole@prime-fleet';

    public const ENCRE = '#16171A';
    public const ORANGE = '#8F5200';
    public const ROUGE = '#C31522';

    private const POLICE = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
    private const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    private const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    private const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

    /**
     * Version texte et version HTML d'un e-mail. Les textes sont échappés ici : l'appelant fournit du texte brut.
     * Une valeur d'info sous forme de tableau est une plaque : ['plaque' => 'GE-482-KL', 'departement' => '93'].
     *
     * @param array{
     *   titre: string, message: string, couleur?: string,
     *   infos?: list<array{0: string, 1: string|array{plaque: string, departement: ?string}}>,
     *   bouton?: array{texte: string, lien: ?string}|null, note?: ?string,
     *   pied: string, reglages?: bool
     * } $m
     * @return array{0: string, 1: string}
     */
    public static function composer(array $m): array
    {
        $bouton = ($m['bouton']['lien'] ?? null) !== null ? $m['bouton'] : null;
        $lienReglages = ($m['reglages'] ?? false) ? self::lien('rappels') : null;
        $infos = $m['infos'] ?? [];
        $note = $m['note'] ?? null;

        $texte = $m['titre'] . "\n\n" . $m['message'] . "\n";
        if ($infos !== []) {
            $texte .= "\n";
            foreach ($infos as [$libelle, $valeur]) {
                $texte .= $libelle . ' : ' . (is_array($valeur) ? $valeur['plaque'] : $valeur) . "\n";
            }
        }
        $texte .= ($bouton !== null ? "\n" . $bouton['texte'] . ' : ' . $bouton['lien'] . "\n" : '')
            . ($note !== null ? "\n" . $note . "\n" : '')
            . "\n" . $m['pied'] . "\n"
            . ($lienReglages !== null ? 'Régler les rappels : ' . $lienReglages . "\n" : '');

        return [$texte, self::html($m, $infos, $bouton, $note, $lienReglages)];
    }

    /** Adresse d'un écran de l'application, ou null si l'adresse publique n'est pas réglée. */
    public static function lien(string $ecran = ''): ?string
    {
        $publique = rtrim((string) Config::get('app.public_url', ''), '/');

        return $publique !== '' ? $publique . '/' . ($ecran !== '' ? '#' . $ecran : '') : null;
    }

    /** « 17 décembre », « jeudi 17 décembre 2026 »… */
    public static function dateLongue(string $date, bool $jour = false, bool $annee = true): string
    {
        $d = new \DateTimeImmutable($date);
        $n = (int) $d->format('j');

        return ($jour ? self::JOURS[(int) $d->format('w')] . ' ' : '') . ($n === 1 ? '1er' : (string) $n) . ' '
            . self::MOIS[(int) $d->format('n') - 1] . ($annee ? ' ' . $d->format('Y') : '');
    }

    /** « 17 déc. 2024 » */
    public static function dateCourte(string $date, bool $annee = true): string
    {
        $d = new \DateTimeImmutable($date);

        return $d->format('j') . ' ' . self::MOIS_COURTS[(int) $d->format('n') - 1] . ($annee ? ' ' . $d->format('Y') : '');
    }

    /**
     * Images à joindre pour les références « cid: » présentes dans le message.
     *
     * @return array<string, string> identifiant => contenu PNG
     */
    public static function images(string $html): array
    {
        $images = [];
        if (str_contains($html, self::LOGO)) {
            $logo = @file_get_contents(dirname(__DIR__, 2) . '/public/assets/brand/symbole-email.png');
            if (is_string($logo)) {
                $images['symbole@prime-fleet'] = $logo;
            }
        }
        preg_match_all('/cid:plaque\.([0-9a-f]+)@prime-fleet/', $html, $m);
        foreach (array_unique($m[1]) as $code) {
            [$plaque, $departement] = explode('|', (string) hex2bin($code)) + ['', ''];
            $png = PlaqueImage::png($plaque, $departement);
            if ($png !== null) {
                $images['plaque.' . $code . '@prime-fleet'] = $png;
            }
        }

        return $images;
    }

    /**
     * @param array<string, mixed> $m
     * @param list<array{0: string, 1: string|array{plaque: string, departement: ?string}}> $infos
     * @param array{texte: string, lien: string}|null $bouton
     */
    private static function html(array $m, array $infos, ?array $bouton, ?string $note, ?string $lienReglages): string
    {
        $p = self::POLICE . ';font-variant-numeric:tabular-nums';
        $corps = '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'
            . '<td style="padding:0 11px 0 0"><img src="' . self::LOGO . '" width="34" height="34" alt="" style="display:block;border:0"></td>'
            . '<td style="font:650 17px/1.5 ' . $p . ';letter-spacing:-.02em;color:#16171A">Prime Fleet</td></tr></table>'
            . '<h1 style="margin:22px 0 9px;font:700 24px/1.15 ' . $p . ';letter-spacing:-.03em;color:' . ($m['couleur'] ?? self::ENCRE) . '">' . self::e($m['titre']) . '</h1>'
            . '<p style="margin:0;font:400 14.5px/1.5 ' . $p . ';color:#3B3E45;word-break:break-word">' . nl2br(self::e($m['message']), false) . '</p>';
        if ($infos !== []) {
            // Un tableau par ligne : chaque libellé garde sa propre largeur.
            $corps .= '<div style="margin:16px 0;border-radius:16px;background:#F3F5F9;padding:4px 16px">';
            foreach ($infos as $i => [$libelle, $valeur]) {
                $filet = $i > 0 ? 'border-top:1px solid #DEE1E6;' : '';
                $corps .= '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr>'
                    . '<td height="22" style="' . $filet . 'padding:8px 9px 8px 0;font:400 14.5px/1.35 ' . $p . ';color:#5A5C63' . self::insecable($libelle) . '">' . self::e($libelle) . '</td>'
                    . '<td height="22" align="right" style="' . $filet . 'padding:8px 0;text-align:right;font:600 14.5px/1.35 ' . $p . ';color:#16171A' . (is_string($valeur) ? self::insecable($valeur) : '') . '">' . self::valeur($valeur) . '</td></tr></table>';
            }
            $corps .= '</div>';
        } elseif ($bouton !== null) {
            $corps .= '<div style="height:16px;line-height:16px;font-size:0">&nbsp;</div>';
        }
        if ($bouton !== null) {
            $corps .= '<a href="' . self::e($bouton['lien']) . '" style="display:inline-block;height:46px;padding:0 20px;border-radius:23px;background:#1C1D20;background-image:linear-gradient(180deg,#2C2D31,#0E0F11);box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 0 0 .5px #000;color:#ffffff;text-decoration:none;font:600 15px/46px ' . $p . '">' . self::e($bouton['texte']) . '</a>';
        }
        if ($note !== null) {
            $corps .= '<div style="margin-top:16px;font:400 13px/1.5 ' . $p . ';color:#5A5C63">' . self::e($note) . '</div>';
        }
        $pied = self::e($m['pied'])
            . ($lienReglages !== null ? ' <a href="' . self::e($lienReglages) . '" style="color:#0058D6;font-weight:600;text-decoration:none">Régler les rappels</a>' : '');

        return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . self::e($m['titre']) . '</title></head>'
            . '<body style="margin:0;padding:0;background:#F6F7FA;letter-spacing:-.078px">'
            . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6F7FA"><tr><td align="center" style="padding:26px 14px 40px">'
            . '<table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:480px"><tr>'
            . '<td style="background:#ffffff;border-radius:22px;box-shadow:0 0 0 .5px rgba(10,20,40,.12),0 10px 30px rgba(14,28,56,.1);padding:28px 30px;text-align:left">' . $corps . '</td></tr>'
            . '<tr><td style="padding:14px 0 0;text-align:center;font:400 12px/1.4 ' . $p . ';color:#5A5C63">' . $pied . '</td></tr></table>'
            . '</td></tr></table></body></html>';
    }

    /** Un texte court ne se coupe pas ; un texte long passe à la ligne sur un petit écran. */
    private static function insecable(string $texte): string
    {
        return mb_strlen($texte, 'UTF-8') <= 20 ? ';white-space:nowrap' : '';
    }

    /** @param string|array{plaque: string, departement: ?string} $valeur */
    private static function valeur(string|array $valeur): string
    {
        if (is_string($valeur)) {
            return self::e($valeur);
        }
        $plaque = strtoupper($valeur['plaque']);
        if (!PlaqueImage::possible($plaque)) {
            return self::e($plaque);
        }

        return '<img src="cid:plaque.' . bin2hex($plaque . '|' . ($valeur['departement'] ?? '')) . '@prime-fleet" width="104" height="22" alt="' . self::e($plaque)
            . '" style="display:inline-block;vertical-align:middle;border:0;filter:drop-shadow(0 1px 1.5px rgba(12,24,48,.28))">';
    }

    private static function e(string $valeur): string
    {
        return htmlspecialchars($valeur, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
