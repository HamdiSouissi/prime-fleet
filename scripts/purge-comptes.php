<?php
declare(strict_types=1);

/**
 * Purge quotidienne des entreprises :
 *  1) à la corbeille depuis 30 jours ;
 *  2) dont suppression_prevue_le est dépassée (conservation 90 jours), sauf gelées ou sorties de lecture seule.
 *
 * Mode simulation par défaut :
 *   php scripts/purge-comptes.php
 * Suppression réelle :
 *   php scripts/purge-comptes.php --executer
 */

use PrimeFleet\Admin\SuppressionEntrepriseService;
use PrimeFleet\Config;
use PrimeFleet\Services\AbonnementService;
use PrimeFleet\Support\Database;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

require __DIR__ . '/../src/bootstrap.php';

$executer = in_array('--executer', $argv ?? [], true);
$pdo = Database::get(Config::all());
$aboService = new AbonnementService($pdo);

// 1) Entreprises à la corbeille depuis au moins 30 jours.
$stCorbeille = $pdo->query(
    "SELECT id, nom, supprimee_le AS date_ref
     FROM entreprises
     WHERE supprimee_le IS NOT NULL
       AND supprimee_le <= DATE_SUB(NOW(), INTERVAL 30 DAY)
     ORDER BY supprimee_le ASC"
);
$ciblesCorbeille = $stCorbeille !== false ? $stCorbeille->fetchAll(PDO::FETCH_ASSOC) : [];

// 2) Entreprises dont la conservation de 90 jours est dépassée (hors gelées / corbeille / revenues actives).
$stEchues = $pdo->query(
    "SELECT id, nom, abonnement_statut, suppression_prevue_le AS date_ref
     FROM entreprises
     WHERE supprimee_le IS NULL
       AND gelee_le IS NULL
       AND statut = 'active'
       AND suppression_prevue_le IS NOT NULL
       AND suppression_prevue_le <= CURDATE()
       AND abonnement_statut IN ('lecture_seule','resilie')
     ORDER BY suppression_prevue_le ASC"
);
$ciblesEchues = [];
foreach (($stEchues !== false ? $stEchues->fetchAll(PDO::FETCH_ASSOC) : []) as $ent) {
    $etat = $aboService->etat((string) $ent['id']);
    if (!empty($etat['lectureSeule'])) {
        $ciblesEchues[] = $ent;
    }
}

$total = count($ciblesCorbeille) + count($ciblesEchues);
echo sprintf("[%s] Purge comptes (%s) : %d entreprise(s) éligible(s).\n", date('Y-m-d H:i:s'), $executer ? 'EXECUTION' : 'SIMULATION', $total);

$traiter = static function (array $ent, string $raison) use ($executer, $pdo): void {
    $id = (string) $ent['id'];
    $nom = (string) $ent['nom'];
    $dateRef = (string) $ent['date_ref'];

    if (!$executer) {
        echo sprintf("  - [SIMULATION] (%s) Supprimerait %s (%s), réf. %s\n", $raison, $nom, $id, $dateRef);
        return;
    }

    $nbFichiers = SuppressionEntrepriseService::effacer($pdo, $id, dirname(__DIR__));
    echo sprintf("  - [SUPPRIME] (%s) %s (%s), réf. %s — %d fichier(s) supprimé(s)\n", $raison, $nom, $id, $dateRef, $nbFichiers);
};

foreach ($ciblesCorbeille as $ent) {
    $traiter($ent, 'corbeille > 30 j');
}
foreach ($ciblesEchues as $ent) {
    $traiter($ent, 'lecture seule > 90 j');
}

exit(0);
