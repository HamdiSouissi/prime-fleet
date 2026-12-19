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
}
