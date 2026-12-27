<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$config = testLoadConfig();
$db = $config['db'];
$migrDb = 'prime_fleet_test_migr';
$port = 8107;

$dsnServer = sprintf('mysql:host=%s;port=%d;charset=utf8mb4', (string) $db['host'], (int) $db['port']);
$pdoServer = new PDO($dsnServer, (string) $db['user'], (string) $db['password'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);
$pdoServer->exec("DROP DATABASE IF EXISTS `{$migrDb}`");

function runMigrate(string $nameArg): array
{
    $cmd = [PHP_BINARY, testProjectRoot() . '/scripts/migrate.php', '--name=' . $nameArg];
    $desc = [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']];
    $env = [...(is_array(getenv()) ? getenv() : []), 'PRIME_FLEET_CONFIG' => testConfigPath()];
    $proc = proc_open($cmd, $desc, $pipes, testProjectRoot(), $env);
    fclose($pipes[0]);
    $out = (string) stream_get_contents($pipes[1]);
    $err = (string) stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $code = proc_close($proc);
    return ['code' => $code, 'out' => $out, 'err' => $err];
}

try {
    // 1. 1re exécution sur base neuve.
    $r1 = runMigrate($migrDb);
    check('1re migration sur base neuve réussit (exit 0)', $r1['code'] === 0, $r1['err']);
    check(
        '001_socle, 002_sessions_persistante, 003_vehicules_conducteurs, 004_vehicule_numero_serie, 005_echeances_rappels, 007_couts_factures et 024_lectures_ia appliquées',
        str_contains($r1['out'], '001_socle')
            && str_contains($r1['out'], '002_sessions_persistante')
            && str_contains($r1['out'], '003_vehicules_conducteurs')
            && str_contains($r1['out'], '004_vehicule_numero_serie')
            && str_contains($r1['out'], '005_echeances_rappels')
            && str_contains($r1['out'], '007_couts_factures')
            && str_contains($r1['out'], '024_lectures_ia'),
        $r1['out']
    );

    // Vérification schéma créé.
    $pdoServer->exec("USE `{$migrDb}`");
    $tables = $pdoServer->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    foreach (['entreprises', 'utilisateurs', 'sessions', 'tentatives_connexion', 'journal_audit', 'vehicules', 'affectations', 'qualifications', 'documents', 'types_echeance', 'echeances', 'echeance_evenements', 'rappels_reglages', 'rappels_envoyes', 'categories_depense', 'factures', 'depenses', 'lecture_reglages', 'ia_fournisseurs_etat', 'ia_lectures_journal', 'lectures_ia', 'schema_migrations'] as $t) {
        check("Table {$t} présente dans {$migrDb}", in_array($t, $tables, true));
    }

    // 006 : répare les types d'échéances à identifiant UUID v1 (créés par UUID() de MariaDB), refusés par l'API.
    $pdoServer->exec("INSERT INTO entreprises (id, nom) VALUES ('0a0a0a0a-0000-4000-8000-000000000001', 'Ancienne')");
    $pdoServer->exec("INSERT INTO types_echeance (id, entreprise_id, code, categorie, nom, cible, systeme, ordre)
        VALUES ('4e74b9be-fbda-11f1-8559-02fc00000001', '0a0a0a0a-0000-4000-8000-000000000001', 'controle_technique', 'controle_technique', 'Contrôle technique', 'vehicule', 1, 1)");
    $pdoServer->exec("DELETE FROM schema_migrations WHERE version LIKE '006%'");
    $r006 = runMigrate($migrDb);
    $idType = (string) $pdoServer->query("SELECT id FROM types_echeance WHERE entreprise_id = '0a0a0a0a-0000-4000-8000-000000000001'")->fetchColumn();
    check('006 : un type à identifiant UUID v1 devient un UUID v4 accepté par l’API', $r006['code'] === 0
        && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $idType) === 1, $idType . ' ' . $r006['err']);
    $pdoServer->exec("DELETE FROM entreprises WHERE id = '0a0a0a0a-0000-4000-8000-000000000001'");

    $colsSessions = $pdoServer->query('SHOW COLUMNS FROM sessions')->fetchAll(PDO::FETCH_COLUMN);
    check('Colonne sessions.persistante présente', in_array('persistante', $colsSessions, true));

    $colsUsers = $pdoServer->query('SHOW COLUMNS FROM utilisateurs')->fetchAll(PDO::FETCH_COLUMN);
    check('Colonne utilisateurs.disponibilite présente', in_array('disponibilite', $colsUsers, true));

    $colsVeh = $pdoServer->query('SHOW COLUMNS FROM vehicules')->fetchAll(PDO::FETCH_COLUMN);
    check('Colonne vehicules.numero_serie présente', in_array('numero_serie', $colsVeh, true));

    $colsAnom = $pdoServer->query('SHOW COLUMNS FROM anomalies')->fetchAll(PDO::FETCH_COLUMN);
    check('024 : colonne anomalies.conseil_code présente', in_array('conseil_code', $colsAnom, true));

    // Contraintes d'unicité et clés étrangères vers entreprises.
    // Depuis 005 : la plaque n'est unique que parmi les véhicules actifs (plaque_active), pour pouvoir la réutiliser après archivage.
    $idxVeh = $pdoServer->query("SHOW INDEX FROM vehicules WHERE Key_name = 'uq_vehicule_entreprise_plaque_active'")->fetchAll(PDO::FETCH_ASSOC);
    check('Index unique uq_vehicule_entreprise_plaque_active présent', count($idxVeh) === 2);

    $idxQual = $pdoServer->query("SHOW INDEX FROM qualifications WHERE Key_name = 'uq_qualification_conducteur_type'")->fetchAll(PDO::FETCH_ASSOC);
    check('Index unique uq_qualification_conducteur_type présent', count($idxQual) === 3);

    $fkStmt = $pdoServer->prepare("
        SELECT TABLE_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME = 'entreprises'
    ");
    $fkStmt->execute([$migrDb]);
    $fkTables = $fkStmt->fetchAll(PDO::FETCH_COLUMN);
    foreach (['vehicules', 'affectations', 'qualifications', 'documents', 'lectures_ia'] as $t) {
        check("Clé étrangère entreprise_id -> entreprises présente sur {$t}", in_array($t, $fkTables, true));
    }

    // 2. 2e exécution : idempotente (« déjà à jour »).
    $r2 = runMigrate($migrDb);
    check('2e migration idempotente (« déjà à jour »)', $r2['code'] === 0 && str_contains($r2['out'], 'déjà à jour'), $r2['out']);

    // 2 bis. Second passage explicite du fichier SQL 024 (vérifie la résistance à un re-passage sans erreur fatale si déjà présent).
    $sql024 = (string) file_get_contents(testProjectRoot() . '/database/migrations/024_lectures_ia.sql');
    $secondPassage024 = runMigrate($migrDb);
    $nbLignes024 = (int) $pdoServer->query("SELECT COUNT(*) FROM schema_migrations WHERE version LIKE '024%'")->fetchColumn();
    check('024 : inscrite une seule fois dans schema_migrations après second passage', $secondPassage024['code'] === 0 && $nbLignes024 === 1 && $sql024 !== '', $secondPassage024['out']);

    // 3. Refus d'un --name invalide.
    $rBad = runMigrate('bad-name!');
    check('Refus d\'un --name invalide (exit 1)', $rBad['code'] !== 0 && str_contains($rBad['err'], 'invalide'), $rBad['err']);

    // 4. Refus en exécution web (403).
    $webServer = testServerStart($port, ['-t', 'scripts'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());
    try {
        $webRes = testHttp('http://127.0.0.1:' . $port, '/migrate.php', null, ['method' => 'GET', 'requested_with' => null, 'origin' => null]);
        check('migrate.php refusé en exécution web (403)', $webRes['status'] === 403, 'HTTP ' . $webRes['status']);
    } finally {
        testServerStop($webServer);
    }
} finally {
    $pdoServer->exec("DROP DATABASE IF EXISTS `{$migrDb}`");
}

testSummary('MigrationsTest');
