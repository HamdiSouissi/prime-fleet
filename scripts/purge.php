<?php
declare(strict_types=1);

/**
 * Purge les tentatives de connexion (> 24 h), les sessions expirées et les fichiers
 * de limitation de débit (> 1 h) et le journal des lectures IA (> 90 jours). Ligne de commande uniquement.
 * Usage : php scripts/purge.php
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Repositories\IaFournisseursRepository;
use PrimeFleet\Repositories\LecturesIaRepository;
use PrimeFleet\Support\Database;
use PrimeFleet\Support\PurgeService;

$pdo = Database::get($config);
$base = PurgeService::purgerBase($pdo, 24);
$photosPurgees = PurgeService::purgerPhotosEnAttente(dirname(__DIR__) . '/storage/uploads', $pdo, 24);
$rateFiles = PurgeService::purgerRateLimit(dirname(__DIR__) . '/storage/cache/rate-limit', 3600);
$orphelins = PurgeService::listerOrphelinsUploads(dirname(__DIR__) . '/storage/uploads', $pdo);
echo sprintf("Archives d'export expirées : %d supprimée(s).\n", PurgeService::purgerExports(dirname(__DIR__) . '/storage/exports'));

echo sprintf(
    "Purge terminée : %d tentative(s), %d session(s) expirée(s), %d photo(s) en attente, %d fichier(s) rate-limit supprimé(s).\n",
    $base['tentatives'],
    $base['sessions'],
    $photosPurgees,
    $rateFiles
);

echo sprintf("Journal des lectures IA : %d ligne(s) de plus de 90 jours supprimée(s).\n", IaFournisseursRepository::purgerJournal($pdo, 90));
echo sprintf("Compteur des photos du jour : %d ligne(s) de plus de 90 jours supprimée(s).\n", LecturesIaRepository::purger($pdo, 90));
$revenuMesure = \PrimeFleet\Admin\TableauDeBordService::enregistrerRevenuMoisCourant($pdo);
echo sprintf("Revenu mensuel HT mesuré pour le mois en cours : %.2f €.\n", $revenuMesure / 100);

if (count($orphelins) > 0) {
    echo sprintf("Fichiers orphelins signalés dans storage/uploads (%d) :\n", count($orphelins));
    foreach (array_slice($orphelins, 0, 20) as $chemin) {
        echo '  - ' . $chemin . "\n";
    }
    if (count($orphelins) > 20) {
        echo sprintf("  ... et %d autre(s).\n", count($orphelins) - 20);
    }
} else {
    echo "Aucun fichier orphelin dans storage/uploads.\n";
}
