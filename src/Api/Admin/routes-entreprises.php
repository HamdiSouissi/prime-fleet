<?php
declare(strict_types=1);

use PrimeFleet\Admin\EntreprisesAdminService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;

/**
 * Routes API d'administration : entreprises et corbeille. Inclus par public/admin/api.php.
 */

$router->register('admin.entreprises.lister', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $service = new EntreprisesAdminService($pdo);
    Response::success($service->lister(
        [
            'recherche' => $d['recherche'] ?? '',
            'etat' => $d['etat'] ?? 'toutes',
            'paiement' => $d['paiement'] ?? 'tous',
        ],
        (int) ($d['page'] ?? 1),
        (int) ($d['parPage'] ?? 20)
    ));
}, ['POST']);

$router->register('admin.entreprises.fiche', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new EntreprisesAdminService($pdo))->fiche($id));
}, ['POST']);

$router->register('admin.entreprises.historique', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    Response::success((new EntreprisesAdminService($pdo))->historique(
        $id,
        (int) ($d['page'] ?? 1),
        (int) ($d['parPage'] ?? 20)
    ));
}, ['POST']);

$router->register('admin.entreprises.creer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $res = (new EntreprisesAdminService($pdo))->creer($d, $sessionAdmin['administrateur'], $request->ip());
    Response::success($res, 201);
}, ['POST']);

$router->register('admin.entreprises.modifier', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    (new EntreprisesAdminService($pdo))->modifier($id, $d, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.entreprises.prolonger', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    $jours = (int) ($d['jours'] ?? 0);
    $prevenir = !empty($d['prevenir']);
    Response::success((new EntreprisesAdminService($pdo))->prolongerEssai($id, $jours, $prevenir, $sessionAdmin['administrateur'], $request->ip()));
}, ['POST']);

$router->register('admin.entreprises.geler', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    $motif = is_string($d['motif'] ?? null) ? $d['motif'] : '';
    (new EntreprisesAdminService($pdo))->geler($id, $motif, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.entreprises.reactiver', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    (new EntreprisesAdminService($pdo))->reactiver($id, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.entreprises.supprimer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    $nom = is_string($d['nomConfirme'] ?? null) ? $d['nomConfirme'] : '';
    (new EntreprisesAdminService($pdo))->supprimer($id, $nom, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.corbeille.lister', static function () use ($pdo): void {
    Response::success(['items' => (new EntreprisesAdminService($pdo))->corbeille()]);
}, ['POST']);

$router->register('admin.corbeille.restaurer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    (new EntreprisesAdminService($pdo))->restaurer($id, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true]);
}, ['POST']);

$router->register('admin.corbeille.effacer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $id = Validator::uuid($d['id'] ?? null, 'L’identifiant de l’entreprise');
    $nom = is_string($d['nomConfirme'] ?? null) ? $d['nomConfirme'] : '';
    $nb = (new EntreprisesAdminService($pdo))->effacerDefinitivement($id, $nom, $sessionAdmin['administrateur'], $request->ip());
    Response::success(['ok' => true, 'fichiersSupprimes' => $nb]);
}, ['POST']);
