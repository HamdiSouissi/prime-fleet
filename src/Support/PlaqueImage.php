<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Plaque d'immatriculation en PNG pour les e-mails (les messageries n'affichent pas les dessins SVG).
 * Mêmes tracés que l'application : les glyphes sont lus dans public/assets/js/plaque.js, seule source du dessin.
 */
final class PlaqueImage
{
    private const ECHELLE = 4;
    private const CAP = 73;
    private const APPROCHE = 5;
    private const LARGEUR_MAX = 398;
    private const HAUTEUR_PNG = 66; // trois fois la hauteur affichée

    /** @var array<string, array{0: float, 1: string}>|null */
    private static ?array $glyphes = null;
    private static string $etoiles = '';

    /** Vrai si la plaque peut être dessinée sur ce serveur. */
    public static function possible(string $plaque): bool
    {
        if ($plaque === '' || !function_exists('imagecreatetruecolor') || !function_exists('imagepng')) {
            return false;
        }
        foreach (str_split(strtoupper($plaque)) as $c) {
            if (!isset(self::glyphes()[$c])) {
                return false;
            }
        }

        return true;
    }

    public static function png(string $plaque, string $departement = ''): ?string
    {
        $plaque = strtoupper($plaque);
        if (!self::possible($plaque)) {
            return null;
        }
        $e = self::ECHELLE;
        $image = imagecreatetruecolor(520 * $e, 110 * $e);
        imagealphablending($image, false);
        imagesavealpha($image, true);
        imagefill($image, 0, 0, (int) imagecolorallocatealpha($image, 27, 28, 31, 127));
        $noir = (int) imagecolorallocate($image, 0x1B, 0x1C, 0x1F);
        $fond = (int) imagecolorallocate($image, 0xFD, 0xFD, 0xFB);
        $bleu = (int) imagecolorallocate($image, 0x0A, 0x3F, 0xA8);
        $jaune = (int) imagecolorallocate($image, 0xFF, 0xD6, 0x17);
        $blanc = (int) imagecolorallocate($image, 255, 255, 255);
        $encre = (int) imagecolorallocate($image, 0x11, 0x12, 0x14);

        // Contour, bandes bleues puis fond clair au centre.
        self::rectangleArrondi($image, 0, 0, 520, 110, 10.5, $noir);
        self::rectangleArrondi($image, 3, 3, 517, 107, 7.5, $bleu);
        imagefilledrectangle($image, 43 * $e, 3 * $e, 477 * $e - 1, 107 * $e - 1, $fond);

        self::remplir($image, self::contours(self::$etoiles), $jaune, $bleu);
        self::petitTexte($image, 'F', 22, 95, 30, $blanc, $bleu);
        $departement = strtoupper(trim($departement));
        if ($departement !== '') {
            self::hexagone($image, 2, $blanc);
            self::hexagone($image, -2, $bleu);
            self::petitTexte($image, $departement, 498, 95, strlen($departement) > 2 ? 21 : 27, $blanc, $bleu);
        }
        $largeur = self::largeur($plaque, self::APPROCHE);
        $s = min(1.0, self::LARGEUR_MAX / $largeur);
        self::texte($image, $plaque, 260 - $largeur * $s / 2, 91.5, $s, 1.0, self::APPROCHE, $encre, $fond);

        $l = (int) round(self::HAUTEUR_PNG * 520 / 110);
        $petite = imagecreatetruecolor($l, self::HAUTEUR_PNG);
        imagealphablending($petite, false);
        imagesavealpha($petite, true);
        imagecopyresampled($petite, $image, 0, 0, 0, 0, $l, self::HAUTEUR_PNG, 520 * $e, 110 * $e);
        ob_start();
        imagepng($petite, null, 9);

        return (string) ob_get_clean();
    }

    /** @return array<string, array{0: float, 1: string}> */
    private static function glyphes(): array
    {
        if (self::$glyphes === null) {
            self::$glyphes = [];
            $source = (string) @file_get_contents(dirname(__DIR__, 2) . '/public/assets/js/plaque.js');
            if (preg_match('/const GLYPHES = (\{.*?\});/s', $source, $m) === 1) {
                $lus = json_decode($m[1], true);
                self::$glyphes = is_array($lus) ? $lus : [];
            }
            if (preg_match("/const ETOILES = '([^']+)'/", $source, $m) === 1) {
                self::$etoiles = $m[1];
            }
        }

        return self::$glyphes;
    }

    private static function largeur(string $texte, float $approche): float
    {
        $l = -$approche;
        foreach (str_split($texte) as $c) {
            $l += (float) (self::glyphes()[$c][0] ?? 0) + $approche;
        }

        return $l;
    }

    private static function petitTexte(\GdImage $image, string $texte, float $cx, float $base, float $hauteur, int $couleur, int $fond): void
    {
        $k = $hauteur / self::CAP;
        self::texte($image, $texte, $cx - self::largeur($texte, 0) * $k / 2, $base, $k, $k, 0, $couleur, $fond);
    }

    private static function texte(\GdImage $image, string $texte, float $x, float $y, float $sx, float $sy, float $approche, int $couleur, int $fond): void
    {
        foreach (str_split($texte) as $c) {
            $glyphe = self::glyphes()[$c] ?? null;
            if ($glyphe === null) {
                continue;
            }
            self::remplir($image, self::contours((string) $glyphe[1], $x, $y, $sx, $sy), $couleur, $fond);
            $x += ((float) $glyphe[0] + $approche) * $sx;
        }
    }

    /** @param list<list<float>> $contours tracés fermés ; un sens inverse du premier marque un trou */
    private static function remplir(\GdImage $image, array $contours, int $couleur, int $fond): void
    {
        $sens = null;
        $trous = [];
        foreach ($contours as $points) {
            $aire = 0.0;
            $n = count($points);
            for ($i = 0; $i < $n; $i += 2) {
                $j = ($i + 2) % $n;
                $aire += $points[$i] * $points[$j + 1] - $points[$j] * $points[$i + 1];
            }
            $sens ??= $aire <=> 0.0;
            if (($aire <=> 0.0) === $sens) {
                imagefilledpolygon($image, $points, $couleur);
            } else {
                $trous[] = $points;
            }
        }
        foreach ($trous as $points) {
            imagefilledpolygon($image, $points, $fond);
        }
    }

    /** @return list<list<float>> contours aplatis, en pixels de l'image de travail */
    private static function contours(string $trace, float $dx = 0, float $dy = 0, float $sx = 1, float $sy = 1): array
    {
        preg_match_all('/[MLHVQZ]|-?\d*\.?\d+/', $trace, $m);
        $jetons = $m[0];
        $contours = [];
        $points = [];
        $x = $y = 0.0;
        $commande = 'M';
        $e = self::ECHELLE;
        $poser = static function (float $px, float $py) use (&$points, $dx, $dy, $sx, $sy, $e): void {
            $points[] = ($dx + $px * $sx) * $e;
            $points[] = ($dy + $py * $sy) * $e;
        };
        for ($i = 0, $n = count($jetons); $i < $n;) {
            if (ctype_alpha($jetons[$i])) {
                $commande = $jetons[$i++];
                if ($commande === 'Z') {
                    if (count($points) >= 6) {
                        $contours[] = $points;
                    }
                    $points = [];
                }
                continue;
            }
            if ($commande === 'Q') {
                [$cx, $cy, $fx, $fy] = array_map('floatval', array_slice($jetons, $i, 4));
                $i += 4;
                for ($p = 1; $p <= 8; $p++) {
                    $t = $p / 8;
                    $poser((1 - $t) ** 2 * $x + 2 * (1 - $t) * $t * $cx + $t ** 2 * $fx, (1 - $t) ** 2 * $y + 2 * (1 - $t) * $t * $cy + $t ** 2 * $fy);
                }
                [$x, $y] = [$fx, $fy];
                continue;
            }
            if ($commande === 'H') {
                $x = (float) $jetons[$i++];
            } elseif ($commande === 'V') {
                $y = (float) $jetons[$i++];
            } else {
                $x = (float) $jetons[$i++];
                $y = (float) ($jetons[$i++] ?? 0);
            }
            $poser($x, $y);
        }

        return $contours;
    }

    private static function hexagone(\GdImage $image, float $ecart, int $couleur): void
    {
        $kx = (15 + $ecart) / 15;
        $ky = (18 + $ecart * 1.13) / 18;
        $points = [];
        foreach ([[0, -18], [15, -10], [15, 10], [0, 18], [-15, 10], [-15, -10]] as [$px, $py]) {
            $points[] = (498 + $px * $kx) * self::ECHELLE;
            $points[] = (34 + $py * $ky) * self::ECHELLE;
        }
        imagefilledpolygon($image, $points, $couleur);
    }

    private static function rectangleArrondi(\GdImage $image, float $x1, float $y1, float $x2, float $y2, float $r, int $couleur): void
    {
        $e = self::ECHELLE;
        [$x1, $y1, $x2, $y2, $r] = array_map(static fn (float $v): int => (int) round($v * $e), [$x1, $y1, $x2, $y2, $r]);
        imagefilledrectangle($image, $x1 + $r, $y1, $x2 - $r - 1, $y2 - 1, $couleur);
        imagefilledrectangle($image, $x1, $y1 + $r, $x2 - 1, $y2 - $r - 1, $couleur);
        foreach ([[$x1 + $r, $y1 + $r], [$x2 - $r - 1, $y1 + $r], [$x1 + $r, $y2 - $r - 1], [$x2 - $r - 1, $y2 - $r - 1]] as [$cx, $cy]) {
            imagefilledellipse($image, $cx, $cy, 2 * $r, 2 * $r, $couleur);
        }
    }
}
