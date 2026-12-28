<?php
declare(strict_types=1);

use PrimeFleet\Admin\JournalAdminRepository;
use PrimeFleet\Admin\VirementsAdminService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;

/**
 * Routes API d'administration : journal immuable en lecture seule (écran 366).
 * Aucune route de modification ni de suppression n'est déclarée.
 */

$router->register('admin.journal.lister', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $res = JournalAdminRepository::lire(
        $pdo,
        [
            'recherche' => $d['recherche'] ?? '',
            'action' => $d['action'] ?? '',
            'debut' => $d['debut'] ?? '',
            'fin' => $d['fin'] ?? '',
        ],
        (int) ($d['page'] ?? 1),
        (int) ($d['parPage'] ?? 20)
    );
    Response::success($res);
}, ['POST']);

$router->register('admin.journal.exporter', static function (Request $request) use ($pdo): void {
    $d = $request->json();
    $res = JournalAdminRepository::lire(
        $pdo,
        [
            'recherche' => $d['recherche'] ?? '',
            'action' => $d['action'] ?? '',
            'debut' => $d['debut'] ?? '',
            'fin' => $d['fin'] ?? '',
        ],
        1,
        1000
    );

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="journal-admin-prime-fleet.csv"');
    header('Cache-Control: no-store');

    echo "\xEF\xBB\xBF";
    echo implode(';', ['Date', 'Action', 'Administrateur', 'Entreprise', 'Détail', 'Adresse IP']) . "\n";
    foreach ($res['lignes'] as $l) {
        $ligne = [
            (string) $l['creeLe'],
            (string) $l['action'],
            (string) $l['administrateurNom'],
            (string) ($l['entrepriseNom'] ?? ''),
            (string) $l['detail'],
            (string) $l['ip'],
        ];
        echo implode(';', array_map([VirementsAdminService::class, 'celluleCsv'], $ligne)) . "\n";
    }
    exit;
}, ['POST']);
