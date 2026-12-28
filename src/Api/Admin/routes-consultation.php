<?php
declare(strict_types=1);

use PrimeFleet\Admin\ConsultationService;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Security\Validator;

/**
 * Routes API d'administration : démarrage de consultation. Inclus par public/admin/api.php.
 */

$router->register('admin.consultation.demarrer', static function (Request $request) use ($pdo, &$sessionAdmin): void {
    $d = $request->json();
    $entrepriseId = Validator::uuid($d['entrepriseId'] ?? null, 'L’identifiant de l’entreprise');
    $utilisateurId = Validator::uuid($d['utilisateurId'] ?? null, 'L’identifiant du compte');
    $res = ConsultationService::demarrer($pdo, $sessionAdmin['administrateur'], $entrepriseId, $utilisateurId, $request->ip());
    Response::success($res);
}, ['POST']);
