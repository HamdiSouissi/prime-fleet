<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Efface la position GPS d'une photo HEIC, que le serveur ne sait pas réencoder.
 * Les octets sont remis à zéro sur place : la taille et la structure du fichier ne changent pas.
 */
final class PositionPhoto
{
    /** Octets par valeur selon le type TIFF. */
    private const TAILLES = [1 => 1, 2 => 1, 3 => 2, 4 => 4, 5 => 8, 6 => 1, 7 => 1, 8 => 2, 9 => 4, 10 => 8, 11 => 4, 12 => 8];

    public static function effacer(string $chemin): void
    {
        $donnees = file_get_contents($chemin);
        if ($donnees === false) {
            throw new \RuntimeException('Impossible de lire la photo.');
        }
        $nettoyees = self::nettoyer($donnees);
        if ($nettoyees !== $donnees && file_put_contents($chemin, $nettoyees) === false) {
            throw new \RuntimeException('Impossible d’enregistrer la photo.');
        }
    }

    public static function nettoyer(string $donnees): string
    {
        // Blocs Exif (format TIFF), petit ou grand boutiste.
        foreach (["II*\0" => ['v', 'V'], "MM\0*" => ['n', 'N']] as $entete => [$court, $long]) {
            $base = 0;
            while (($base = strpos($donnees, $entete, $base)) !== false) {
                self::effacerGps($donnees, $base, $court, $long);
                $base += 4;
            }
        }

        // Métadonnées XMP : les chiffres des champs GPS deviennent des zéros.
        return (string) preg_replace_callback(
            '/(exif:GPS[A-Za-z]+(?:="|>))([^"<]*)/',
            static fn (array $m): string => $m[1] . preg_replace('/[0-9]/', '0', $m[2]),
            $donnees
        );
    }

    private static function effacerGps(string &$d, int $base, string $court, string $long): void
    {
        $taille = strlen($d);
        $lire = static function (int $position, string $format) use (&$d, $taille): ?int {
            $octets = $format === 'v' || $format === 'n' ? 2 : 4;

            return $position >= 0 && $position + $octets <= $taille ? unpack($format, $d, $position)[1] : null;
        };
        $zero = static function (int $position, int $longueur) use (&$d, $taille): void {
            $fin = min($taille, $position + $longueur);
            for ($i = max(0, $position); $i < $fin; $i++) {
                $d[$i] = "\0";
            }
        };

        $ifd = $lire($base + 4, $long);
        $nombre = $ifd === null ? null : $lire($base + $ifd, $court);
        if ($nombre === null || $nombre > 200) {
            return;
        }
        for ($i = 0; $i < $nombre; $i++) {
            $entree = $base + $ifd + 2 + 12 * $i;
            if ($lire($entree, $court) !== 0x8825) {
                continue;
            }
            $gps = $lire($entree + 8, $long);
            $total = $gps === null ? null : $lire($base + $gps, $court);
            if ($total === null || $total > 64) {
                continue;
            }
            for ($j = 0; $j < $total; $j++) {
                $champ = $base + $gps + 2 + 12 * $j;
                $longueur = (self::TAILLES[$lire($champ + 2, $court) ?? 0] ?? 0) * ($lire($champ + 4, $long) ?? 0);
                $position = $lire($champ + 8, $long);
                if ($longueur > 4 && $position !== null) {
                    $zero($base + $position, $longueur);
                }
                $zero($champ, 12);
            }
            $zero($base + $gps, 2);
        }
    }
}
