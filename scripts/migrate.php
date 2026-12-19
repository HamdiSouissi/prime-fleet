<?php
declare(strict_types=1);

/**
 * Applique, dans l'ordre, les migrations SQL manquantes de database/migrations/.
 * Usage : php scripts/migrate.php [--name=prime_fleet_test]
 * (ligne de commande uniquement ; refuse toute exécution web).
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Support\Database;

$nameArg = '';
foreach (array_slice($argv, 1) as $arg) {
    if (str_starts_with($arg, '--name=')) {
        $nameArg = substr($arg, 7);
    }
}

if ($nameArg !== '' && preg_match('/^[a-zA-Z0-9_]+$/', $nameArg) !== 1) {
    fwrite(STDERR, "Nom de base invalide : caractères autorisés [a-zA-Z0-9_].\n");
    exit(1);
}

$db = $config['db'] ?? null;
if (!is_array($db) || !isset($db['name']) || trim((string) $db['name']) === '') {
    fwrite(STDERR, "Bloc `db` absent ou incomplet dans la configuration.\n");
    exit(1);
}

$targetDb = $nameArg !== '' ? $nameArg : (string) $db['name'];
if (preg_match('/^[a-zA-Z0-9_]+$/', $targetDb) !== 1) {
    fwrite(STDERR, "Nom de base configuré invalide.\n");
    exit(1);
}

try {
    // Connexion au serveur sans dbname pour pouvoir créer la base cible si elle n'existe pas encore.
    $dsnServer = sprintf(
        'mysql:host=%s;port=%d;charset=utf8mb4',
        (string) ($db['host'] ?? '127.0.0.1'),
        (int) ($db['port'] ?? 3306)
    );
    $pdoServer = new PDO($dsnServer, (string) ($db['user'] ?? 'root'), (string) ($db['password'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdoServer->exec(sprintf(
        'CREATE DATABASE IF NOT EXISTS `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci',
        $targetDb
    ));
    unset($pdoServer);

    $config['db']['name'] = $targetDb;
    Database::set(null);
    $pdo = Database::get($config);
} catch (Throwable $e) {
    fwrite(STDERR, 'Connexion MySQL impossible : ' . $e->getMessage() . "\n");
    exit(1);
}

$pdo->exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(100) NOT NULL,
        applique_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (version)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
);

$applied = $pdo->query('SELECT version FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);
$applied = is_array($applied) ? $applied : [];

$directory = __DIR__ . '/../database/migrations';
$files = glob($directory . DIRECTORY_SEPARATOR . '*.sql') ?: [];
sort($files);

if ($files === []) {
    echo "Aucune migration trouvée.\n";
    exit(0);
}

/**
 * Découpe un script SQL en instructions individuelles (séparées par `;` hors
 * chaînes `'...'` / `"..."` / identifiants `` `...` `` et commentaires SQL).
 *
 * @return list<string>
 */
function decouperSql(string $sql): array
{
    $instructions = [];
    $courante = '';
    $len = strlen($sql);
    $etat = 'normal';

    for ($i = 0; $i < $len; $i++) {
        $ch = $sql[$i];
        $suiv = ($i + 1 < $len) ? $sql[$i + 1] : '';

        if ($etat === 'line_comment') {
            if ($ch === "\n") {
                $etat = 'normal';
                $courante .= "\n";
            }
            continue;
        }
        if ($etat === 'block_comment') {
            if ($ch === '*' && $suiv === '/') {
                $etat = 'normal';
                $i++;
            }
            continue;
        }
        if ($etat === 'single' || $etat === 'double' || $etat === 'backtick') {
            $courante .= $ch;
            if ($ch === '\\' && $etat !== 'backtick' && $i + 1 < $len) {
                $courante .= $sql[++$i];
                continue;
            }
            $delimiteur = $etat === 'single' ? "'" : ($etat === 'double' ? '"' : '`');
            if ($ch === $delimiteur) {
                if ($suiv === $delimiteur) {
                    $courante .= $sql[++$i];
                } else {
                    $etat = 'normal';
                }
            }
            continue;
        }

        if ($ch === '-' && $suiv === '-' && ($i + 2 >= $len || ctype_space($sql[$i + 2]))) {
            $etat = 'line_comment';
            $i++;
            continue;
        }
        if ($ch === '#') {
            $etat = 'line_comment';
            continue;
        }
        if ($ch === '/' && $suiv === '*') {
            $etat = 'block_comment';
            $i++;
            continue;
        }
        if ($ch === "'") {
            $etat = 'single';
            $courante .= $ch;
            continue;
        }
        if ($ch === '"') {
            $etat = 'double';
            $courante .= $ch;
            continue;
        }
        if ($ch === '`') {
            $etat = 'backtick';
            $courante .= $ch;
            continue;
        }
        if ($ch === ';') {
            $trimmed = trim($courante);
            if ($trimmed !== '') {
                $instructions[] = $trimmed;
            }
            $courante = '';
            continue;
        }

        $courante .= $ch;
    }

    $trimmed = trim($courante);
    if ($trimmed !== '') {
        $instructions[] = $trimmed;
    }

    return $instructions;
}

$appliedCount = 0;
foreach ($files as $file) {
    $version = pathinfo($file, PATHINFO_FILENAME);
    if (in_array($version, $applied, true)) {
        continue;
    }

    $sql = file_get_contents($file);
    if (!is_string($sql)) {
        fwrite(STDERR, "Impossible de lire la migration : {$file}\n");
        exit(1);
    }

    $instructions = decouperSql($sql);
    echo "Application de {$version} (" . count($instructions) . " instructions)...\n";

    // Garde-fou : refuser 009 si deux véhicules actifs d'une même entreprise partagent déjà la même plaque canonique.
    if ($version === '009_plaque_canonique') {
        $doublons = $pdo->query(
            "SELECT entreprise_id, UPPER(REPLACE(REPLACE(TRIM(plaque), '-', ''), ' ', '')) AS canon,
                    GROUP_CONCAT(plaque ORDER BY cree_le SEPARATOR ', ') AS plaques
             FROM vehicules
             WHERE archive_le IS NULL
             GROUP BY entreprise_id, canon
             HAVING COUNT(*) > 1"
        )->fetchAll(PDO::FETCH_ASSOC);
        if (is_array($doublons) && $doublons !== []) {
            $details = array_map(
                static fn (array $d): string => (string) $d['canon'] . ' (' . (string) $d['plaques'] . ')',
                $doublons
            );
            fwrite(
                STDERR,
                "Échec de la migration {$version} : deux véhicules actifs d'une même entreprise partagent la même plaque canonique ("
                . implode(' ; ', $details)
                . "). Corrigez ou archivez les doublons avant de relancer la migration.\n"
            );
            exit(1);
        }
    }

    try {
        foreach ($instructions as $instruction) {
            $pdo->exec($instruction);
        }
        $statement = $pdo->prepare('INSERT INTO schema_migrations (version) VALUES (?)');
        $statement->execute([$version]);
        $appliedCount++;
    } catch (Throwable $e) {
        fwrite(STDERR, "Échec de la migration {$version} : " . $e->getMessage() . "\n");
        exit(1);
    }
}

if ($appliedCount === 0) {
    echo "Base `{$targetDb}` déjà à jour.\n";
} else {
    echo "{$appliedCount} migration(s) appliquée(s) sur `{$targetDb}`.\n";
}
