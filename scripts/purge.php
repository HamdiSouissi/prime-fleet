<?php
declare(strict_types=1);

/**
 * Purge les tentatives de connexion (> 24 h), les sessions expirées et les fichiers
 * de limitation de débit (> 1 h). Ligne de commande uniquement.
 * Usage : php scripts/purge.php
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Support\Database;
use PrimeFleet\Support\PurgeService;

$pdo = Database::get($config);
$base = PurgeService::purgerBase($pdo, 24);
$rateFiles = PurgeService::purgerRateLimit(dirname(__DIR__) . '/storage/cache/rate-limit', 3600);

echo sprintf(
    "Purge terminée : %d tentative(s), %d session(s) expirée(s), %d fichier(s) rate-limit supprimé(s).\n",
    $base['tentatives'],
    $base['sessions'],
    $rateFiles
);
