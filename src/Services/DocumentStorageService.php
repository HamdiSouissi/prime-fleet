<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use InvalidArgumentException;
use PrimeFleet\Repositories\Repository;
use RuntimeException;

/**
 * Stockage sécurisé des documents hors de public/ :
 * - validation du type MIME réel via finfo (jamais l'extension ni le Content-Type client) ;
 * - contrôle de taille maximale ;
 * - recompression GD pour JPEG et PNG afin de supprimer les métadonnées EXIF (dont GPS) ;
 * - génération de miniature JPEG (400 px max) pour les images décodables par GD ;
 * - nom de fichier aléatoire UUID v4 dans storage/uploads/<entreprise_id>/.
 */
final class DocumentStorageService
{
    private const MINIATURE_MAX_DIM = 400;
    private const IMAGE_MAX_DIM = 2400;
    private const JPEG_QUALITY = 85;
    private const MINIATURE_QUALITY = 80;

    /** @var array<string, string> */
    private const MIME_VERS_EXT = [
        'application/pdf' => 'pdf',
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/heic' => 'heic',
        'image/heif' => 'heif',
    ];

    public function __construct(
        private readonly string $baseDir,
        private readonly int $maxBytes = 10485760
    ) {
    }

    /**
     * Valide et enregistre un fichier envoyé via $_FILES.
     *
     * @param array<string, mixed> $file
     * @param list<string>|null $mimesAutorises restreint les types MIME autorisés (défaut : tous)
     * @return array{chemin_stockage: string, chemin_miniature: string|null, mime: string, taille: int, sha256: string}
     */
    public function storeUploadedFile(string $entrepriseId, array $file, ?array $mimesAutorises = null, ?string $messageFormatRefuse = null): array
    {
        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($error !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException($this->uploadErrorMessage($error));
        }

        $tmpPath = (string) ($file['tmp_name'] ?? '');
        if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
            throw new InvalidArgumentException('Aucun fichier valide reçu.');
        }

        $rawSize = filesize($tmpPath);
        if ($rawSize === false || $rawSize <= 0) {
            throw new InvalidArgumentException('Le fichier envoyé est vide.');
        }
        if ($rawSize > $this->maxBytes) {
            $maxMo = max(1, (int) round($this->maxBytes / 1048576));
            throw new InvalidArgumentException(sprintf('Le fichier dépasse la taille maximale autorisée (%d Mo).', $maxMo));
        }

        $mime = $this->detectRealMime($tmpPath);
        if (!isset(self::MIME_VERS_EXT[$mime])) {
            throw new InvalidArgumentException($messageFormatRefuse ?? 'Format de fichier refusé. Formats acceptés : PDF, JPEG, PNG, HEIC.');
        }
        if ($mimesAutorises !== null && !in_array($mime, $mimesAutorises, true)) {
            throw new InvalidArgumentException($messageFormatRefuse ?? 'Format de fichier refusé.');
        }

        $entrepriseDir = $this->ensureEntrepriseDir($entrepriseId);
        $fileId = Repository::uuid();
        $ext = self::MIME_VERS_EXT[$mime];
        $relativePath = $entrepriseId . '/' . $fileId . '.' . $ext;
        $fullPath = $entrepriseDir . DIRECTORY_SEPARATOR . $fileId . '.' . $ext;
        $relativeThumb = null;

        try {
            if ($mime === 'image/jpeg' || $mime === 'image/png') {
                $relativeThumb = $this->processImageWithGd($tmpPath, $fullPath, $entrepriseDir, $entrepriseId, $fileId, $mime);
            } else {
                if (!@move_uploaded_file($tmpPath, $fullPath)) {
                    throw new RuntimeException('Impossible d’enregistrer le document.');
                }
                // PDF laissé tel quel ; une photo HEIC perd sa position GPS.
                if ($mime !== 'application/pdf') {
                    \PrimeFleet\Support\PositionPhoto::effacer($fullPath);
                }
            }

            $storedSize = filesize($fullPath);
            $sha256 = hash_file('sha256', $fullPath);
            if ($storedSize === false || $sha256 === false) {
                throw new RuntimeException('Impossible de vérifier le document enregistré.');
            }
        } catch (\Throwable $e) {
            @unlink($fullPath);
            if ($relativeThumb !== null) {
                $thumbPath = $this->resolvePath($entrepriseId, $relativeThumb);
                if ($thumbPath !== null && is_file($thumbPath)) {
                    @unlink($thumbPath);
                }
            }
            throw $e;
        }

        return [
            'chemin_stockage' => $relativePath,
            'chemin_miniature' => $relativeThumb,
            'mime' => $mime,
            'taille' => (int) $storedSize,
            'sha256' => $sha256,
        ];
    }

    /**
     * Résout un chemin relatif stocké en vérifiant qu'il reste dans storage/uploads/<entrepriseId>/.
     */
    public function resolvePath(string $entrepriseId, string $relativePath): ?string
    {
        if (preg_match('/^[0-9a-f-]{36}\/[0-9a-f-]{36}(?:_thumb)?\.(pdf|jpg|png|heic|heif)$/i', $relativePath) !== 1) {
            return null;
        }
        if (!str_starts_with(strtolower($relativePath), strtolower($entrepriseId) . '/')) {
            return null;
        }

        $baseReal = realpath($this->baseDir);
        if ($baseReal === false) {
            return null;
        }
        $targetReal = realpath($baseReal . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relativePath));
        if ($targetReal === false || !is_file($targetReal)) {
            return null;
        }

        $expectedPrefix = $baseReal . DIRECTORY_SEPARATOR . $entrepriseId . DIRECTORY_SEPARATOR;
        if (!str_starts_with(strtolower($targetReal), strtolower($expectedPrefix))) {
            return null;
        }

        return $targetReal;
    }

    /** Supprime un fichier stocké (et sa miniature éventuelle) en toute sécurité. */
    public function deleteStoredFiles(string $entrepriseId, string $relativePath, ?string $relativeThumb): void
    {
        $fileReal = $this->resolvePath($entrepriseId, $relativePath);
        if ($fileReal !== null) {
            @unlink($fileReal);
        }
        if ($relativeThumb !== null && $relativeThumb !== '') {
            $thumbReal = $this->resolvePath($entrepriseId, $relativeThumb);
            if ($thumbReal !== null) {
                @unlink($thumbReal);
            }
        }
    }

    private function detectRealMime(string $tmpPath): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $detected = strtolower(trim((string) $finfo->file($tmpPath)));

        if ($detected === 'image/x-png') {
            $detected = 'image/png';
        } elseif ($detected === 'image/pjpeg') {
            $detected = 'image/jpeg';
        } elseif ($detected === 'image/heic-sequence') {
            $detected = 'image/heic';
        } elseif ($detected === 'image/heif-sequence') {
            $detected = 'image/heif';
        }

        if (isset(self::MIME_VERS_EXT[$detected])) {
            return $detected;
        }

        // Certains binaires libmagic identifient HEIC/HEIF comme application/octet-stream.
        $handle = @fopen($tmpPath, 'rb');
        if ($handle !== false) {
            $header = (string) fread($handle, 32);
            fclose($handle);
            if (strlen($header) >= 12 && substr($header, 4, 4) === 'ftyp') {
                $brand = strtolower(substr($header, 8, 4));
                if (in_array($brand, ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis'], true)) {
                    return 'image/heic';
                }
                if (in_array($brand, ['heif', 'mif1', 'msf1'], true)) {
                    return 'image/heif';
                }
            }
        }

        return $detected;
    }

    private function processImageWithGd(
        string $tmpPath,
        string $destPath,
        string $entrepriseDir,
        string $entrepriseId,
        string $fileId,
        string $mime
    ): ?string {
        $info = @getimagesize($tmpPath);
        if ($info === false || $info[0] <= 0 || $info[1] <= 0) {
            throw new InvalidArgumentException('Image corrompue ou illisible.');
        }

        // Protection anti-bombe de décompression (max 40 Mpx).
        if (((int) $info[0] * (int) $info[1]) > 40_000_000) {
            throw new InvalidArgumentException('Dimensions de l’image trop élevées.');
        }

        $image = $mime === 'image/jpeg'
            ? @imagecreatefromjpeg($tmpPath)
            : @imagecreatefrompng($tmpPath);

        if ($image === false) {
            throw new InvalidArgumentException('Impossible de décoder l’image.');
        }

        try {
            // Applique l'orientation EXIF avant réencodage (les métadonnées EXIF/GPS sont ensuite supprimées).
            if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
                $exif = @exif_read_data($tmpPath);
                $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;
                if ($orientation === 3) {
                    $rotated = @imagerotate($image, 180, 0);
                    if ($rotated !== false) {
                        imagedestroy($image);
                        $image = $rotated;
                    }
                } elseif ($orientation === 6) {
                    $rotated = @imagerotate($image, -90, 0);
                    if ($rotated !== false) {
                        imagedestroy($image);
                        $image = $rotated;
                    }
                } elseif ($orientation === 8) {
                    $rotated = @imagerotate($image, 90, 0);
                    if ($rotated !== false) {
                        imagedestroy($image);
                        $image = $rotated;
                    }
                }
            }

            $resized = $this->resizeIfNeeded($image, self::IMAGE_MAX_DIM, $mime === 'image/png');
            if ($resized !== $image) {
                imagedestroy($image);
                $image = $resized;
            }

            if ($mime === 'image/jpeg') {
                imageinterlace($image, true);
                if (!@imagejpeg($image, $destPath, self::JPEG_QUALITY)) {
                    throw new RuntimeException('Impossible d’enregistrer l’image.');
                }
            } else {
                imagesavealpha($image, true);
                if (!@imagepng($image, $destPath, 6)) {
                    throw new RuntimeException('Impossible d’enregistrer l’image.');
                }
            }

            // Miniature JPEG 400 px max (fond blanc pour PNG transparent).
            $thumbFileName = $fileId . '_thumb.jpg';
            $thumbFullPath = $entrepriseDir . DIRECTORY_SEPARATOR . $thumbFileName;
            $thumb = $this->makeThumbnail($image, self::MINIATURE_MAX_DIM);
            try {
                if (@imagejpeg($thumb, $thumbFullPath, self::MINIATURE_QUALITY)) {
                    return $entrepriseId . '/' . $thumbFileName;
                }
            } finally {
                imagedestroy($thumb);
            }

            return null;
        } finally {
            imagedestroy($image);
        }
    }

    private function resizeIfNeeded(\GdImage $src, int $maxDim, bool $preserveAlpha): \GdImage
    {
        $w = imagesx($src);
        $h = imagesy($src);
        if ($w <= $maxDim && $h <= $maxDim) {
            return $src;
        }

        $ratio = min($maxDim / $w, $maxDim / $h);
        $nw = max(1, (int) round($w * $ratio));
        $nh = max(1, (int) round($h * $ratio));

        $dst = imagecreatetruecolor($nw, $nh);
        if ($dst === false) {
            return $src;
        }

        if ($preserveAlpha) {
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            $transparent = imagecolorallocatealpha($dst, 255, 255, 255, 127);
            if ($transparent !== false) {
                imagefilledrectangle($dst, 0, 0, $nw, $nh, $transparent);
            }
        }

        imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);

        return $dst;
    }

    private function makeThumbnail(\GdImage $src, int $maxDim): \GdImage
    {
        $w = imagesx($src);
        $h = imagesy($src);
        $ratio = min(1.0, $maxDim / max(1, max($w, $h)));
        $nw = max(1, (int) round($w * $ratio));
        $nh = max(1, (int) round($h * $ratio));

        $dst = imagecreatetruecolor($nw, $nh);
        if ($dst === false) {
            throw new RuntimeException('Impossible de générer la miniature.');
        }

        $white = imagecolorallocate($dst, 255, 255, 255);
        if ($white !== false) {
            imagefilledrectangle($dst, 0, 0, $nw, $nh, $white);
        }
        imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);

        return $dst;
    }

    private function ensureEntrepriseDir(string $entrepriseId): string
    {
        if (preg_match('/^[0-9a-f-]{36}$/i', $entrepriseId) !== 1) {
            throw new InvalidArgumentException('Identifiant d’entreprise invalide.');
        }

        $dir = $this->baseDir . DIRECTORY_SEPARATOR . $entrepriseId;
        if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
            throw new RuntimeException('Impossible de créer le dossier de stockage.');
        }

        return $dir;
    }

    private function uploadErrorMessage(int $error): string
    {
        return match ($error) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Le fichier dépasse la taille maximale autorisée.',
            UPLOAD_ERR_PARTIAL => 'L’envoi du fichier a été interrompu. Veuillez réessayer.',
            UPLOAD_ERR_NO_FILE => 'Aucun fichier sélectionné.',
            default => 'Impossible de recevoir le fichier envoyé.',
        };
    }
}
