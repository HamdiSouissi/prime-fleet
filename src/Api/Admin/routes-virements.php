<?php
declare(strict_types=1);

use PrimeFleet\Admin\VirementsAdminService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;

/**
 * Routes API d'administration : forfaits et virements. Inclus par public/admin/api.php.
 */

$router->register('admin.virements.preparer', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $id = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new VirementsAdminService($pdo))->preparer($id));
}, ['POST']);

$router->register('admin.virements.entreprise', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $id = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new VirementsAdminService($pdo))->pourEntreprise($id));
}, ['POST']);

$router->register('admin.virements.enregistrer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $res = (new VirementsAdminService($pdo))->enregistrer($d, $sessionAdmin['administrateur'], $request->ip(), null);
    Response::success($res, 201);
}, ['POST']);

$router->register('admin.virements.modifier', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $virementId = Validator::uuid($d['id'] ?? null, 'L’identifiant du virement');
    $res = (new VirementsAdminService($pdo))->enregistrer($d, $sessionAdmin['administrateur'], $request->ip(), $virementId);
    Response::success($res);
}, ['POST']);

$router->register('admin.virements.retirer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    (new VirementsAdminService($pdo))->retirerForfait($id, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.virements.registre', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    Response::success((new VirementsAdminService($pdo))->registre(
        ['recherche' => $d['recherche'] ?? '', 'annee' => $d['annee'] ?? ''],
        (int) ($d['page'] ?? 1),
        (int) ($d['parPage'] ?? 20)
    ));
}, ['POST']);

$router->register('admin.virements.relancer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    (new VirementsAdminService($pdo))->relancer($id, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.virements.exporter', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $data = (new VirementsAdminService($pdo))->registre(
        ['recherche' => $d['recherche'] ?? '', 'annee' => $d['annee'] ?? ''],
        1,
        1000
    );

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="virements-prime-fleet.csv"');
    header('Cache-Control: no-store');

    echo "\xEF\xBB\xBF";
    echo implode(';', ['Reçu le', 'Entreprise', 'Référence', 'Forfait', 'Périodicité', 'Début', 'Fin', 'HT (€)', 'TTC (€)', 'Statut']) . "\n";
    foreach ($data['recus'] as $v) {
        $ht = number_format(((int) $v['prixHtCentimes']) / 100, 2, ',', '');
        $ttc = number_format(((int) $v['montantTtcCentimes']) / 100, 2, ',', '');
        $ligne = [
            (string) $v['recuLe'],
            (string) ($v['entrepriseNom'] ?? ''),
            (string) $v['reference'],
            $v['forfait'] === 'sur_mesure' ? 'Sur mesure (' . $v['maxVehicules'] . ')' : (string) $v['forfait'],
            (string) $v['periodicite'],
            (string) $v['debut'],
            (string) $v['fin'],
            $ht,
            $ttc,
            $v['retireLe'] !== null ? 'Retiré' : 'Actif',
        ];
        echo implode(';', array_map([VirementsAdminService::class, 'celluleCsv'], $ligne)) . "\n";
    }
    exit;
}, ['POST']);
