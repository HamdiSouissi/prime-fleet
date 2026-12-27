<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Purge des données techniques expirées :
 * - tentatives_connexion de plus de 24 h ;
 * - sessions expirées ;
 * - fichiers de limitation de débit de plus d'une heure.
 */
final class PurgeService
{
    /**
     * @return array{tentatives: int, sessions: int}
     */
    public static function purgerBase(\PDO $pdo, int $heuresTentatives = 24): array
    {
        $stmtTentatives = $pdo->prepare(
            'DELETE FROM tentatives_connexion WHERE cree_le < DATE_SUB(NOW(), INTERVAL ? HOUR)'
        );
        $stmtTentatives->execute([max(1, $heuresTentatives)]);

        $stmtSessions = $pdo->prepare('DELETE FROM sessions WHERE expire_le <= NOW()');
        $stmtSessions->execute();

        $pdo->exec('DELETE FROM demandes_mot_de_passe WHERE cree_le < DATE_SUB(NOW(), INTERVAL 1 DAY)');
        // Une échéance encore ouverte garde sa notification : elle ne doit pas revenir comme nouvelle.
        $pdo->exec("DELETE FROM notifications WHERE type <> 'echeance' AND survenu_le < DATE_SUB(NOW(), INTERVAL 90 DAY)");

        return [
            'tentatives' => $stmtTentatives->rowCount(),
            'sessions' => $stmtSessions->rowCount(),
        ];
    }

    public static function purgerRateLimit(string $directory, int $maxAgeSeconds = 3600): int
    {
        if (!is_dir($directory)) {
            return 0;
        }

        $files = glob($directory . DIRECTORY_SEPARATOR . '*.json') ?: [];
        $cutoff = time() - max(60, $maxAgeSeconds);
        $deleted = 0;

        foreach ($files as $file) {
            if (!is_file($file)) {
                continue;
            }
            $mtime = filemtime($file);
            if ($mtime !== false && $mtime < $cutoff && @unlink($file)) {
                $deleted++;
            }
        }

        return $deleted;
    }

    /** Supprime les archives d'export dont le lien (15 minutes) a expiré sans avoir été utilisé. */
    public static function purgerExports(string $directory, int $maxAgeSeconds = 900): int
    {
        $cutoff = time() - max(900, $maxAgeSeconds);
        $deleted = 0;
        foreach (glob($directory . DIRECTORY_SEPARATOR . 'export-*.zip') ?: [] as $file) {
            $mtime = is_file($file) ? filemtime($file) : false;
            if ($mtime !== false && $mtime < $cutoff && @unlink($file)) {
                $deleted++;
            }
        }

        return $deleted;
    }

    /** Supprime les photos de véhicules en attente depuis plus de $heures heures (lignes et fichiers). */
    public static function purgerPhotosEnAttente(string $uploadsDir, \PDO $pdo, int $heures = 24): int
    {
        return \PrimeFleet\Repositories\VehiculesPhotosRepository::purgerEnAttente($pdo, $uploadsDir, $heures);
    }

    /**
     * Signale les fichiers présents dans storage/uploads/ qui ne sont plus référencés
     * dans la table documents (aucune suppression automatique).
     *
     * @return list<string>
     */
    public static function listerOrphelinsUploads(string $uploadsDir, \PDO $pdo): array
    {
        if (!is_dir($uploadsDir)) {
            return [];
        }

        $connus = array_fill_keys(
            array_map(
                static fn (string $p): string => strtolower(str_replace('\\', '/', $p)),
                array_merge(
                    \PrimeFleet\Repositories\DocumentsRepository::listAllChemins($pdo),
                    \PrimeFleet\Repositories\FacturesRepository::listAllChemins($pdo),
                    \PrimeFleet\Repositories\VehiculesPhotosRepository::listAllChemins($pdo)
                )
            ),
            true
        );

        $baseReal = realpath($uploadsDir);
        if ($baseReal === false) {
            return [];
        }
        $prefixLen = strlen($baseReal) + 1;
        $orphelins = [];

        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($baseReal, \FilesystemIterator::SKIP_DOTS)
        );

        foreach ($iterator as $fileInfo) {
            if (!$fileInfo->isFile()) {
                continue;
            }
            $name = $fileInfo->getFilename();
            if ($name === '.gitkeep' || $name === '.htaccess') {
                continue;
            }
            $relative = str_replace('\\', '/', substr($fileInfo->getPathname(), $prefixLen));
            if (!isset($connus[strtolower($relative)])) {
                $orphelins[] = $relative;
            }
        }

        sort($orphelins);

        return $orphelins;
    }
}
