<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

/**
 * Suppression définitive d'une entreprise : base (CASCADE), storage/uploads/<id> et exports ZIP.
 * Partagé entre l'action d'administration (368) et scripts/purge-comptes.php.
 */
final class SuppressionEntrepriseService
{
    public static function effacer(\PDO $pdo, string $entrepriseId, ?string $baseDir = null): int
    {
        $baseDir ??= dirname(__DIR__, 2);
        $del = $pdo->prepare('DELETE FROM entreprises WHERE id = ?');
        $del->execute([$entrepriseId]);

        $nbFichiers = 0;
        if (preg_match('/^[0-9a-f-]{36}$/i', $entrepriseId) === 1) {
            $uploadsDir = $baseDir . '/storage/uploads/' . $entrepriseId;
            $nbFichiers += self::supprimerDossier($uploadsDir);
            foreach (glob($baseDir . '/storage/exports/export-' . $entrepriseId . '-*.zip') ?: [] as $archive) {
                if (@unlink($archive)) {
                    $nbFichiers++;
                }
            }
        }

        return $nbFichiers;
    }

    private static function supprimerDossier(string $dir): int
    {
        if (!is_dir($dir)) {
            return 0;
        }
        $count = 0;
        foreach (scandir($dir) ?: [] as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }
            $path = $dir . DIRECTORY_SEPARATOR . $item;
            if (is_dir($path)) {
                $count += self::supprimerDossier($path);
            } elseif (@unlink($path)) {
                $count++;
            }
        }
        @rmdir($dir);

        return $count;
    }
}
