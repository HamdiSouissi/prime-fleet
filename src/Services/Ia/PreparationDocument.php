<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Ia;

/**
 * Prépare un fichier reçu temporairement pour l'envoyer à l'IA :
 * - Image JPEG/PNG : contrôle des dimensions, redressement EXIF, réduction, réencodage JPEG systématique (supprime EXIF/GPS).
 * - PDF : extraction du texte s'il est exploitable, sinon conversion de la première page en PNG puis JPEG sans métadonnées.
 * - HEIC ou format non pris en charge : renvoie des valeurs nulles.
 */
final class PreparationDocument
{
    private const MAX_PIXELS = 60_000_000;
    private const QUALITE_JPEG = 85;
    private const LONGUEUR_TEXTE_MIN = 40;

    /**
     * @param array<string, mixed> $configIa
     * @return array{texte: ?string, image: ?string, mime: ?string}
     */
    public static function preparer(
        string $cheminTemporaire,
        string $mime,
        int $coteMax = 2000,
        array $configIa = []
    ): array {
        $vide = ['texte' => null, 'image' => null, 'mime' => null];
        if (!is_file($cheminTemporaire) || !is_readable($cheminTemporaire)) {
            return $vide;
        }

        $mimePropre = strtolower(trim($mime));
        $coteMax = max(200, $coteMax);

        if ($mimePropre === 'image/jpeg' || $mimePropre === 'image/png') {
            $image = self::preparerImageFichier($cheminTemporaire, $mimePropre, $coteMax);

            return $image === null
                ? $vide
                : ['texte' => null, 'image' => $image, 'mime' => 'image/jpeg'];
        }

        if ($mimePropre === 'application/pdf') {
            $texte = self::texteDuPdf($cheminTemporaire, $configIa);
            if ($texte !== null && mb_strlen(trim($texte), 'UTF-8') >= self::LONGUEUR_TEXTE_MIN) {
                return ['texte' => $texte, 'image' => null, 'mime' => null];
            }

            $png = self::premierePageEnImage($cheminTemporaire, $configIa);
            if ($png === null || $png === '') {
                return $vide;
            }

            $tmpPng = @tempnam(sys_get_temp_dir(), 'pf-prep-');
            if ($tmpPng === false) {
                return $vide;
            }
            try {
                if (@file_put_contents($tmpPng, $png) === false) {
                    return $vide;
                }
                $jpeg = self::preparerImageFichier($tmpPng, 'image/png', $coteMax);

                return $jpeg === null
                    ? $vide
                    : ['texte' => null, 'image' => $jpeg, 'mime' => 'image/jpeg'];
            } finally {
                @unlink($tmpPng);
            }
        }

        // HEIC et tout autre format non lisible par le serveur.
        return $vide;
    }

    /**
     * Contrôle les dimensions avant décodage, redresse selon EXIF, réduit et réencode toujours en JPEG.
     */
    private static function preparerImageFichier(string $chemin, string $mime, int $coteMax): ?string
    {
        if (!function_exists('imagecreatetruecolor') || !function_exists('imagejpeg')) {
            return null;
        }

        $info = @getimagesize($chemin);
        if (!is_array($info)) {
            return null;
        }
        $largeurOrig = (int) ($info[0] ?? 0);
        $hauteurOrig = (int) ($info[1] ?? 0);
        if ($largeurOrig <= 0 || $hauteurOrig <= 0) {
            return null;
        }
        if ($largeurOrig * $hauteurOrig > self::MAX_PIXELS) {
            return null;
        }

        $source = match ($mime) {
            'image/jpeg' => function_exists('imagecreatefromjpeg') ? @imagecreatefromjpeg($chemin) : false,
            'image/png' => function_exists('imagecreatefrompng') ? @imagecreatefrompng($chemin) : false,
            default => false,
        };
        if (!$source instanceof \GdImage) {
            return null;
        }

        // Orientation EXIF (JPEG uniquement).
        if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
            $exif = @exif_read_data($chemin);
            $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;
            $source = self::appliquerOrientation($source, $orientation);
        }

        $w = imagesx($source);
        $h = imagesy($source);
        if ($w <= 0 || $h <= 0) {
            imagedestroy($source);

            return null;
        }

        $plusGrand = max($w, $h);
        if ($plusGrand > $coteMax) {
            $echelle = $coteMax / $plusGrand;
            $nw = max(1, (int) round($w * $echelle));
            $nh = max(1, (int) round($h * $echelle));
        } else {
            $nw = $w;
            $nh = $h;
        }

        // Toujours recréer une toile vierge pour éliminer toute métadonnée (EXIF/GPS) et aplatir la transparence PNG sur fond blanc.
        $cible = imagecreatetruecolor($nw, $nh);
        if (!$cible instanceof \GdImage) {
            imagedestroy($source);

            return null;
        }

        $blanc = imagecolorallocate($cible, 255, 255, 255);
        if ($blanc !== false) {
            imagefill($cible, 0, 0, $blanc);
        }
        imagecopyresampled($cible, $source, 0, 0, 0, 0, $nw, $nh, $w, $h);
        imagedestroy($source);

        ob_start();
        $ok = imagejpeg($cible, null, self::QUALITE_JPEG);
        $jpeg = ob_get_clean();
        imagedestroy($cible);

        if (!$ok || !is_string($jpeg) || $jpeg === '') {
            return null;
        }

        return $jpeg;
    }

    private static function appliquerOrientation(\GdImage $image, int $orientation): \GdImage
    {
        if (!function_exists('imagerotate')) {
            return $image;
        }
        $angle = match ($orientation) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };
        if ($angle === 0) {
            return $image;
        }
        $tournee = @imagerotate($image, $angle, 0);
        if (!$tournee instanceof \GdImage) {
            return $image;
        }
        imagedestroy($image);

        return $tournee;
    }

    /** @param array<string, mixed> $configIa */
    private static function texteDuPdf(string $chemin, array $configIa): ?string
    {
        $bin = $configIa['pdftotext'] ?? 'pdftotext';
        $sortie = [];
        $code = 1;
        @exec(escapeshellarg((string) $bin) . ' -layout -l 3 ' . escapeshellarg($chemin) . ' - 2>/dev/null', $sortie, $code);

        return $code === 0 ? implode("\n", $sortie) : null;
    }

    /** @param array<string, mixed> $configIa */
    private static function premierePageEnImage(string $chemin, array $configIa): ?string
    {
        $bin = $configIa['pdftoppm'] ?? 'pdftoppm';
        $base = sys_get_temp_dir() . '/pf-doc-' . bin2hex(random_bytes(6));
        $code = 1;
        $o = [];
        $png = null;
        try {
            @exec(
                escapeshellarg((string) $bin) . ' -png -r 150 -f 1 -l 1 ' . escapeshellarg($chemin) . ' ' . escapeshellarg($base) . ' 2>/dev/null',
                $o,
                $code
            );
            foreach (glob($base . '*.png') ?: [] as $fichier) {
                $contenu = @file_get_contents($fichier);
                if (is_string($contenu) && $contenu !== '') {
                    $png = $contenu;
                    break;
                }
            }
        } finally {
            foreach (glob($base . '*.png') ?: [] as $fichier) {
                @unlink($fichier);
            }
        }

        return $png;
    }
}
