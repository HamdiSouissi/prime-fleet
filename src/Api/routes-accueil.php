<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\ApplicationConducteurRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\RelevesKmRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AccueilWidgetsService;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\NotificationsConducteurService;
use PrimeFleet\Support\Database;

/**
 * Routes API : Accueil v2 (grille de widgets gestionnaire/conducteur, fenêtres de détail, relance saisies).
 * Inclus par public/api/index.php.
 */

// ------------------------------------------------------ accueil.widgets

$router->register('accueil.widgets', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $service = new AccueilWidgetsService($pdo);

    Response::success($service->widgetsGestionnaire($entrepriseId));
}, ['GET']);

// -------------------------------------------- accueil.widgets_conducteur

$router->register('accueil.widgets_conducteur', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());
    $service = new AccueilWidgetsService($pdo);

    Response::success($service->widgetsConducteur($entrepriseId, $conducteurId));
}, ['GET']);

// ------------------------------------------------------- accueil.detail

$router->register('accueil.detail', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $role = (string) $sessionCourante['utilisateur']['role'];
    $utilisateurId = (string) $sessionCourante['utilisateur']['id'];

    $widget = $request->query('widget');
    if (!is_string($widget) || trim($widget) === '') {
        Response::error('INVALID_INPUT', 'Le widget demandé est obligatoire.', 400);
    }
    $widget = trim($widget);

    $periode = $request->query('periode');
    $periode = is_string($periode) ? trim($periode) : null;

    $pdo = Database::get(Config::all());
    $service = new AccueilWidgetsService($pdo);

    try {
        $data = $service->detailWidget($entrepriseId, $role, $utilisateurId, $widget, $periode);
    } catch (\DomainException $e) {
        Response::error('FORBIDDEN', $e->getMessage(), 403);
    } catch (\InvalidArgumentException $e) {
        Response::error('INVALID_INPUT', $e->getMessage(), 400);
    }

    Response::success($data);
}, ['GET']);

// ------------------------------------------------------- saisies.relancer

$router->register('saisies.relancer', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $pdo = Database::get(Config::all());
    $appRepo = new ApplicationConducteurRepository($pdo, $entrepriseId);
    $reglages = $appRepo->getReglages();
    $seuilJours = (int) $reglages['rappelKmJours'];
    $aujourdhui = date('Y-m-d');

    $tous = !empty($payload['tous']);
    $cibles = [];

    if ($tous) {
        $relevesRepo = new RelevesKmRepository($pdo, $entrepriseId);
        foreach ($relevesRepo->conducteursSansSaisieDepuis($seuilJours) as $c) {
            $cibles[] = [
                'conducteur_id' => (string) $c['conducteur_id'],
                'prenom' => (string) $c['prenom'],
                'nom' => (string) $c['nom'],
                'email' => (string) $c['email'],
                'marque' => (string) ($c['marque'] ?? ''),
                'modele' => (string) ($c['modele'] ?? ''),
                'plaque' => (string) ($c['plaque'] ?? ''),
            ];
        }
    } else {
        $conducteurId = Validator::uuid($payload['conducteur_id'] ?? null, 'L’identifiant du conducteur');
        $u = (new UtilisateursRepository($pdo, $entrepriseId))->findById($conducteurId);
        if ($u === null || $u['role'] !== 'conducteur') {
            Response::error('NOT_FOUND', 'Conducteur introuvable.', 404);
        }
        $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findActiveForConducteur($conducteurId);
        $cibles[] = [
            'conducteur_id' => $conducteurId,
            'prenom' => (string) $u['prenom'],
            'nom' => (string) $u['nom'],
            'email' => (string) $u['email'],
            'marque' => (string) ($vehicule['marque'] ?? ''),
            'modele' => (string) ($vehicule['modele'] ?? ''),
            'plaque' => (string) ($vehicule['plaque'] ?? ''),
            'departement' => $vehicule['departement'] ?? null,
        ];
    }

    $notif = new NotificationsConducteurService($pdo, MailerService::depuisConfig());
    $audit = new JournalAuditRepository($pdo, $entrepriseId);
    $envoyes = 0;
    $dejaEnvoyes = 0;
    $echecs = 0;

    foreach ($cibles as $c) {
        $cid = $c['conducteur_id'];
        if ($appRepo->rappelKmDejaEnvoye($cid, $aujourdhui)) {
            $dejaEnvoyes++;
            continue;
        }
        $ok = $notif->envoyerRappelKm($entrepriseId, $c, $seuilJours, $aujourdhui, 'manuel');
        if ($ok) {
            $envoyes++;
            $audit->enregistrer($acteurId, 'saisie_relance_manuel', 'utilisateur', $cid, $request->ip());
        } else {
            $echecs++;
        }
    }

    if (!$tous && $envoyes === 0 && $dejaEnvoyes > 0) {
        Response::error('ALREADY_SENT', 'Ce conducteur a déjà été relancé aujourd’hui.', 409);
    }
    if (!$tous && $echecs > 0) {
        Response::error('MAIL_ERROR', 'Impossible d’envoyer le rappel par e-mail.', 500);
    }

    Response::success([
        'envoyes' => $envoyes,
        'dejaEnvoyes' => $dejaEnvoyes,
        'echecs' => $echecs,
    ]);
});
