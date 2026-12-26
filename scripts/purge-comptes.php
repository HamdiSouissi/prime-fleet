<?php
declare(strict_types=1);

/**
 * Purge quotidienne des comptes dont la date de suppression prévue est dépassée (conservation 90 jours).
 * Supprime l'entreprise en base (CASCADE sur toutes les tables) ainsi que ses fichiers dans storage/uploads/<id>.
 *
 * Mode simulation par défaut :
 *   php scripts/purge-comptes.php
 * Suppression réelle :
 *   php scripts/purge-comptes.php --executer
 */

use PrimeFleet\Config;
use PrimeFleet\Support\Database;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

require __DIR__ . '/../src/bootstrap.php';

$executer = in_array('--executer', $argv ?? [], true);
$pdo = Database::get(Config::all());

$st = $pdo->query(
    "SELECT id, nom, abonnement_statut, suppression_prevue_le
     FROM entreprises
     WHERE suppression_prevue_le IS NOT NULL
       AND suppression_prevue_le <= CURDATE()
       AND abonnement_statut IN ('lecture_seule','resilie')
     ORDER BY suppression_prevue_le ASC"
);
$cibles = $st !== false ? $st->fetchAll(PDO::FETCH_ASSOC) : [];

echo sprintf("[%s] Purge comptes (%s) : %d entreprise(s) éligible(s).\n", date('Y-m-d H:i:s'), $executer ? 'EXECUTION' : 'SIMULATION', count($cibles));

$supprimerDossier = static function (string $dir) use (&$supprimerDossier): int {
    if (!is_dir($dir)) {
        return 0;
    }
    $count = 0;
    foreach (scandir($dir) ?: [] as $item) {
        if ($item === '.' || $item === '..') {
            continue;
        }
        $p = $dir . DIRECTORY_SEPARATOR . $item;
        if (is_dir($p)) {
            $count += $supprimerDossier($p);
        } else {
            @unlink($p);
            $count++;
        }
    }
    @rmdir($dir);

    return $count;
};

foreach ($cibles as $ent) {
    $id = (string) $ent['id'];
    $nom = (string) $ent['nom'];
    $datePrev = (string) $ent['suppression_prevue_le'];
    $uploadsDir = dirname(__DIR__) . '/storage/uploads/' . $id;

    if (!$executer) {
        echo sprintf("  - [SIMULATION] Supprimerait %s (%s), prévue le %s\n", $nom, $id, $datePrev);
        continue;
    }

    $del = $pdo->prepare('DELETE FROM entreprises WHERE id = ?');
    $del->execute([$id]);
    $nbFichiers = $supprimerDossier($uploadsDir);
    foreach (glob(dirname(__DIR__) . '/storage/exports/export-' . $id . '-*.zip') ?: [] as $archive) {
        $nbFichiers += (int) @unlink($archive);
    }
    echo sprintf("  - [SUPPRIME] %s (%s), prévue le %s — %d fichier(s) supprimé(s)\n", $nom, $id, $datePrev, $nbFichiers);
}

exit(0);
