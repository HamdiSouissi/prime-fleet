<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

/**
 * Mise en page commune des e-mails (écrans 178 à 184 et 280).
 * Styles en ligne et tableaux : seule écriture comprise par toutes les messageries.
 */
final class ModeleEmail
{
    /** Identifiant du symbole joint au message par MailerService. */
    public const LOGO = 'cid:symbole@prime-fleet';

    private const POLICE = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

    /**
     * Les textes sont échappés ici : l'appelant fournit du texte brut.
     *
     * @param array{texte: string, lien: string}|null $bouton
     */
    public static function html(
        string $titre,
        string $message,
        ?array $bouton,
        ?string $note,
        string $pied,
        string $couleurTitre = '#16171A'
    ): string {
        $p = self::POLICE;
        $corps = '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'
            . '<td style="padding:0 11px 0 0"><img src="' . self::LOGO . '" width="34" height="34" alt="" style="display:block;border:0"></td>'
            . '<td style="font:650 17px/1.5 ' . $p . ';letter-spacing:-.02em;color:#16171A">Prime Fleet</td></tr></table>'
            . '<h1 style="margin:22px 0 9px;font:700 24px/1.15 ' . $p . ';letter-spacing:-.03em;color:' . $couleurTitre . '">' . self::e($titre) . '</h1>'
            . '<p style="margin:0;font:400 14.5px/1.5 ' . $p . ';color:#3B3E45">' . self::e($message) . '</p>';
        if ($bouton !== null) {
            $corps .= '<div style="height:16px;line-height:16px;font-size:0">&nbsp;</div>'
                . '<a href="' . self::e($bouton['lien']) . '" style="display:inline-block;height:46px;padding:0 20px;border-radius:23px;background:#1C1D20;background-image:linear-gradient(180deg,#2C2D31,#0E0F11);color:#ffffff;text-decoration:none;font:600 15px/46px ' . $p . '">' . self::e($bouton['texte']) . '</a>';
        }
        if ($note !== null) {
            $corps .= '<div style="margin-top:16px;font:400 13px/1.5 ' . $p . ';color:#5A5C63">' . self::e($note) . '</div>';
        }

        return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . self::e($titre) . '</title></head>'
            . '<body style="margin:0;padding:0;background:#F6F7FA">'
            . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6F7FA"><tr><td align="center" style="padding:26px 12px 40px">'
            . '<table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:480px"><tr>'
            . '<td style="background:#ffffff;border-radius:22px;box-shadow:0 0 0 .5px rgba(10,20,40,.12),0 10px 30px rgba(14,28,56,.1);padding:28px 30px;text-align:left">' . $corps . '</td></tr>'
            . '<tr><td style="padding:14px 0 0;text-align:center;font:400 12px/1.4 ' . $p . ';color:#5A5C63">' . self::e($pied) . '</td></tr></table>'
            . '</td></tr></table></body></html>';
    }

    /** @param array{texte: string, lien: string}|null $bouton */
    public static function texte(string $titre, string $message, ?array $bouton, ?string $note, string $pied): string
    {
        return $titre . "\n\n" . $message . "\n"
            . ($bouton !== null ? "\n" . $bouton['texte'] . ' : ' . $bouton['lien'] . "\n" : '')
            . ($note !== null ? "\n" . $note . "\n" : '')
            . "\n" . $pied . "\n";
    }

    private static function e(string $valeur): string
    {
        return htmlspecialchars($valeur, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
