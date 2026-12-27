<?php
declare(strict_types=1);

/**
 * Essai de lecture de photos de véhicules sur un dossier local.
 * Ligne de commande uniquement. N'écrit rien en base hors le journal des appels IA.
 * Usage : php scripts/essai-photo-vehicule.php <dossier>
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$dossier = $argv[1] ?? '';
if ($dossier === '' || !is_dir($dossier)) {
    fwrite(STDERR, "Usage : php scripts/essai-photo-vehicule.php <dossier>\n");
    exit(1);
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Security\Validator;
use PrimeFleet\Services\LecturePhotoVehiculeService;
use PrimeFleet\Support\Database;

$pdo = Database::get($config);
$configIa = is_array($config['ia'] ?? null) ? $config['ia'] : [];
$service = new LecturePhotoVehiculeService($pdo, $configIa);

$fichiers = array_values(array_filter(
    scandir($dossier) ?: [],
    static fn (string $f): bool => preg_match('/\.(jpe?g|png)$/i', $f) === 1 && is_file($dossier . DIRECTORY_SEPARATOR . $f)
));

if ($fichiers === []) {
    echo "Aucune photo JPG ou PNG trouvée dans {$dossier}.\n";
    exit(0);
}

$total = 0;
$exactes = 0;
$fausses = [];
$absentes = 0;

foreach ($fichiers as $nom) {
    $total++;
    $attendue = Validator::plaqueCanonique(pathinfo($nom, PATHINFO_FILENAME));
    $debut = microtime(true);
    $res = $service->analyser($dossier . DIRECTORY_SEPARATOR . $nom, '');
    $duree = (int) round((microtime(true) - $debut) * 1000);
    $lue = $res['plaque'] !== null ? Validator::plaqueCanonique($res['plaque']) : '';

    $verdict = 'absent';
    if ($res['plaque'] === null) {
        $absentes++;
    } elseif ($lue === $attendue) {
        $exactes++;
        $verdict = 'EXACT';
    } else {
        $fausses[] = sprintf('%s (lue : %s)', $nom, $res['plaque']);
        $verdict = 'FAUX';
    }

    echo sprintf(
        "%-20s | %-16s | %-10s | %-12s | %-14s | %-11s | %5d ms | %s\n",
        $nom,
        $res['etat'],
        $res['plaque'] ?? '—',
        $res['marque'] ?? '—',
        $res['modele'] ?? '—',
        $res['categorie'] ?? '—',
        $duree,
        $verdict
    );
}

echo sprintf("\nTotal : %d photo(s) | Exactes : %d/%d | Absentes : %d | Fausses : %d\n", $total, $exactes, $total, $absentes, count($fausses));
if ($fausses !== []) {
    echo "Plaques fausses :\n";
    foreach ($fausses as $f) {
        echo '  - ' . $f . "\n";
    }
}
