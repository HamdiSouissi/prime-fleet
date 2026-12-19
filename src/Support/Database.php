<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Connexion PDO unique vers MySQL / MariaDB (requêtes préparées uniquement, utf8mb4).
 * La base de données est obligatoire pour Prime Fleet.
 */
final class Database
{
    private static ?\PDO $pdo = null;

    /** @param array<string, mixed> $config Configuration complète de l'application. */
    public static function get(array $config): \PDO
    {
        if (self::$pdo instanceof \PDO) {
            return self::$pdo;
        }

        $db = $config['db'] ?? null;
        if (!is_array($db) || !isset($db['name']) || trim((string) $db['name']) === '') {
            throw new \RuntimeException('Base de données non configurée.');
        }

        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            (string) ($db['host'] ?? '127.0.0.1'),
            (int) ($db['port'] ?? 3306),
            (string) $db['name']
        );

        self::$pdo = new \PDO($dsn, (string) ($db['user'] ?? 'root'), (string) ($db['password'] ?? ''), [
            \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
            \PDO::ATTR_EMULATE_PREPARES => false,
            \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
            // Même fuseau que PHP pour la cohérence de NOW() et des dates applicatives.
            \PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '" . (new \DateTimeImmutable())->format('P') . "'",
        ]);

        return self::$pdo;
    }

    /** Permet de substituer la connexion PDO (scripts CLI ou tests). */
    public static function set(?\PDO $pdo): void
    {
        self::$pdo = $pdo;
    }
}
