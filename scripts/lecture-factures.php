<?php
declare(strict_types=1);

/**
 * Lecture automatique des factures en attente (IA open source gratuite installée sur le serveur).
 * Ligne de commande uniquement.
 *   php scripts/lecture-factures.php --id=<uuid>   lit une facture précise (lancé après chaque envoi)
 *   php scripts/lecture-factures.php               lit les factures en attente (à planifier chaque minute)
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Repositories\FacturesRepository;
use PrimeFleet\Services\DocumentStorageService;
use PrimeFleet\Services\LectureFactureService;
use PrimeFleet\Services\NotificationsPushService;
use PrimeFleet\Support\Database;

$pdo = Database::get($config);
$ia = is_array($config['ia'] ?? null) ? $config['ia'] : [];
$stockage = new DocumentStorageService(
    dirname(__DIR__) . '/storage/uploads',
    max(1024, (int) ($config['uploads']['max_bytes'] ?? 10485760))
);
$service = new LectureFactureService($pdo, $ia, $stockage);

$cible = null;
foreach (array_slice($argv, 1) as $arg) {
    if (preg_match('/^--id=([0-9a-f-]{36})$/', $arg, $m) === 1) {
        $cible = $m[1];
    }
}

if ($cible !== null) {
    $s = $pdo->prepare(
        "SELECT f.entreprise_id FROM factures f
         INNER JOIN entreprises e ON e.id = f.entreprise_id AND e.statut = 'active' AND e.supprimee_le IS NULL
         WHERE f.id = ?"
    );
    $s->execute([$cible]);
    $entreprise = $s->fetchColumn();
    if (is_string($entreprise)) {
        $service->lire($entreprise, $cible);
        NotificationsPushService::prevenirGestionnaires($pdo, $entreprise);
    }
    exit(0);
}

FacturesRepository::abandonnerLecturesEpuisees($pdo);
$lues = 0;
$entreprises = [];
foreach (FacturesRepository::enAttenteDeLecture($pdo) as $f) {
    $service->lire($f['entreprise_id'], $f['id']);
    $lues++;
    $entreprises[$f['entreprise_id']] = true;
}
foreach (array_keys($entreprises) as $e) {
    NotificationsPushService::prevenirGestionnaires($pdo, (string) $e);
}
echo $lues . " facture(s) traitée(s).\n";
