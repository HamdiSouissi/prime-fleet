<?php
declare(strict_types=1);

/**
 * Générateur de fichiers binaires de test dans un dossier temporaire (aucun binaire commité).
 * Permet de tester PDF, JPEG avec EXIF GPS + Orientation 6, PNG, HEIC ftyp, faux PDF PHP,
 * SVG avec script, fichier > 10 Mo, bombe de pixels 20 000 × 20 000 et JPEG corrompu.
 */

function testCreateTempFixtureDir(): string
{
    $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pf-fixtures-' . bin2hex(random_bytes(6));
    if (!mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException('Impossible de créer le dossier temporaire de fixtures.');
    }
    return $dir;
}

/** Crée un vrai PDF minimal valide (reconnu application/pdf par finfo). */
function testMakePdf(string $dir, string $name = 'valide.pdf'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    $pdf = "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\nxref\n0 4\n0000000000 65535 f \ntrailer<< /Size 4 /Root 1 0 R >>\nstartxref\n180\n%%EOF\n";
    file_put_contents($path, $pdf);
    return $path;
}

/** Crée un faux PDF contenant du code PHP. */
function testMakeFakePdfPhp(string $dir, string $name = 'piege.pdf'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    file_put_contents($path, "<?php echo 'hacked'; ?>\n");
    return $path;
}

/** Crée un fichier SVG contenant un script. */
function testMakeSvgScript(string $dir, string $name = 'vecteur.svg'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    file_put_contents($path, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    return $path;
}

/** Crée un fichier vide. */
function testMakeEmptyFile(string $dir, string $name = 'vide.pdf'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    file_put_contents($path, '');
    return $path;
}

/** Crée un faux PDF dépassant 10 Mo (10 Mo + 64 Ko). */
function testMakeOversizedPdf(string $dir, string $name = 'trop-lourd.pdf'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    $header = "%PDF-1.4\n";
    $padLen = (10 * 1024 * 1024) + 65536 - strlen($header) - 6;
    file_put_contents($path, $header . str_repeat('0', $padLen) . "\n%%EOF");
    return $path;
}

/** Crée un PNG valide simple via GD. */
function testMakePng(string $dir, int $w = 160, int $h = 90, string $name = 'valide.png'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    $img = imagecreatetruecolor($w, $h);
    $bg = imagecolorallocate($img, 30, 110, 220);
    imagefilledrectangle($img, 0, 0, $w, $h, $bg);
    imagepng($img, $path);
    imagedestroy($img);
    return $path;
}

/** Crée un PNG minimal dont l'en-tête IHDR annonce 20 000 × 20 000 px (bombe de décompression). */
function testMakePngPixelBomb(string $dir, int $w = 20000, int $h = 20000, string $name = 'bombe.png'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    $sig = "\x89PNG\r\n\x1a\n";
    $ihdrData = pack('NNCCCCC', $w, $h, 8, 2, 0, 0, 0);
    $ihdr = pack('N', strlen($ihdrData)) . 'IHDR' . $ihdrData . pack('N', crc32('IHDR' . $ihdrData));
    $idatData = gzcompress(str_repeat("\x00", 4));
    $idat = pack('N', strlen($idatData)) . 'IDAT' . $idatData . pack('N', crc32('IDAT' . $idatData));
    $iend = pack('N', 0) . 'IEND' . pack('N', crc32('IEND'));
    file_put_contents($path, $sig . $ihdr . $idat . $iend);
    return $path;
}

/** Crée un JPEG corrompu (octets invalides après le marqueur SOI). */
function testMakeCorruptJpeg(string $dir, string $name = 'corrompu.jpg'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    file_put_contents($path, "\xFF\xD8\xFF\xE0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00NOT_A_VALID_JPEG_STREAM");
    return $path;
}

/** Crée un fichier minimal avec signature ISO BMFF HEIC (ftypheic). */
function testMakeHeicStub(string $dir, string $name = 'photo.heic'): string
{
    $path = $dir . DIRECTORY_SEPARATOR . $name;
    // Box ftyp (24 octets) avec major brand 'heic' et compatible 'mif1'.
    $box = pack('N', 24) . 'ftyp' . 'heic' . pack('N', 0) . 'mif1' . 'heic';
    file_put_contents($path, $box . str_repeat("\x00", 32));
    return $path;
}

/**
 * Crée un JPEG valide (largeur $w × hauteur $h) muni d'un segment APP1 EXIF
 * contenant Orientation = 6 (rotation 90° horaire) et des coordonnées GPS réelles (Paris).
 */
function testMakeJpegWithExifGpsAndOrientation6(string $dir, int $w = 180, int $h = 100, string $name = 'exif-gps.jpg'): string
{
    $rawPath = $dir . DIRECTORY_SEPARATOR . 'raw-' . $name;
    $outPath = $dir . DIRECTORY_SEPARATOR . $name;

    $img = imagecreatetruecolor($w, $h);
    $bg = imagecolorallocate($img, 229, 32, 46);
    imagefilledrectangle($img, 0, 0, $w, $h, $bg);
    imagejpeg($img, $rawPath, 90);
    imagedestroy($img);

    $jpeg = (string) file_get_contents($rawPath);
    @unlink($rawPath);

    // Construction d'un bloc TIFF little-endian minimal :
    // IFD0 : Orientation (0x0112 = 6), GPSInfoIFDPointer (0x8825 -> offset 38)
    // GPS IFD : GPSLatitudeRef (0x0001 = 'N'), GPSLatitude (0x0002 = 48°51'24"),
    //           GPSLongitudeRef (0x0003 = 'E'), GPSLongitude (0x0004 = 2°21'08")
    $tiffHeader = "II" . pack('v', 42) . pack('V', 8); // 8 octets

    // IFD0 commence à l'offset 8 : 2 entrées (2 + 2*12 + 4 = 30 octets -> fin à 38)
    $gpsIfdOffset = 38;
    $ifd0 = pack('v', 2)
        // Orientation = 6 (SHORT, count=1)
        . pack('vvVV', 0x0112, 3, 1, 6)
        // GPSInfoIFDPointer (LONG, count=1)
        . pack('vvVV', 0x8825, 4, 1, $gpsIfdOffset)
        . pack('V', 0);

    // GPS IFD commence à 38 : 4 entrées (2 + 4*12 + 4 = 54 octets -> fin à 92)
    $dataOffset = 92;
    $latOffset = $dataOffset;       // 3 rationals = 24 octets -> 92..116
    $lonOffset = $dataOffset + 24;  // 3 rationals = 24 octets -> 116..140

    $gpsIfd = pack('v', 4)
        // GPSLatitudeRef = "N\0\0\0"
        . pack('vvV', 0x0001, 2, 2) . "N\0\0\0"
        // GPSLatitude (RATIONAL, count=3)
        . pack('vvVV', 0x0002, 5, 3, $latOffset)
        // GPSLongitudeRef = "E\0\0\0"
        . pack('vvV', 0x0003, 2, 2) . "E\0\0\0"
        // GPSLongitude (RATIONAL, count=3)
        . pack('vvVV', 0x0004, 5, 3, $lonOffset)
        . pack('V', 0);

    $latData = pack('VVVVVV', 48, 1, 51, 1, 24, 1);
    $lonData = pack('VVVVVV', 2, 1, 21, 1, 8, 1);

    $exifPayload = "Exif\0\0" . $tiffHeader . $ifd0 . $gpsIfd . $latData . $lonData;
    $app1 = "\xFF\xE1" . pack('n', strlen($exifPayload) + 2) . $exifPayload;

    // Insère APP1 juste après le marqueur SOI (\xFF\xD8).
    $withExif = substr($jpeg, 0, 2) . $app1 . substr($jpeg, 2);
    file_put_contents($outPath, $withExif);

    return $outPath;
}
