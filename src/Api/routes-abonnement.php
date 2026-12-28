<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AbonnementsRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\AbonnementService;
use PrimeFleet\Support\Database;

/**
 * Routes API : abonnement Stripe (Checkout, portail client, changement forfait, résiliation, export ZIP).
 * Inclus par public/api/index.php.
 */

// ------------------------------------------------------------------ abonnement.get
$router->register('abonnement.get', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $role = (string) $sessionCourante['utilisateur']['role'];

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $etat = $service->etat($entrepriseId);

    // Pour le conducteur (CM7) : uniquement le statut de pause, jamais de montant ni de facturation.
    if ($role !== Roles::GESTIONNAIRE) {
        Response::success([
            'lectureSeule' => (bool) $etat['lectureSeule'],
            'statut' => (string) $etat['statut'],
        ]);
    }

    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise() ?? [];

    $factures = [];
    if (!empty($ent['stripe_customer_id']) && $service->stripe()->estConfigure()) {
        try {
            foreach ($service->stripe()->listerFactures((string) $ent['stripe_customer_id'], 12) as $inv) {
                $factures[] = [
                    'id' => (string) ($inv['id'] ?? ''),
                    'numero' => (string) ($inv['number'] ?? $inv['id'] ?? ''),
                    'date' => isset($inv['created']) ? date('Y-m-d', (int) $inv['created']) : null,
                    'montantCentimes' => (int) (($inv['status'] ?? '') === 'paid' ? ($inv['amount_paid'] ?? 0) : ($inv['amount_due'] ?? 0)),
                    'statut' => (string) ($inv['status'] ?? ''),
                    'pdfUrl' => isset($inv['invoice_pdf']) && is_string($inv['invoice_pdf']) ? $inv['invoice_pdf'] : null,
                ];
            }
        } catch (\Throwable) {
            // La liste Stripe est facultative en cas d'indisponibilité temporaire.
        }
    }

    // Moyen de paiement enregistré chez Stripe : type et quatre derniers chiffres seulement.
    $moyenPaiement = null;
    if (!empty($ent['stripe_customer_id']) && !empty($ent['stripe_subscription_id']) && $service->stripe()->estConfigure()) {
        try {
            $moyenPaiement = $service->stripe()->moyenPaiement((string) $ent['stripe_customer_id'], (string) $ent['stripe_subscription_id']);
        } catch (\Throwable) {
            // Facultatif, comme la liste des factures.
        }
    }

    $prochainPrelevement = null;
    if (!empty($ent['stripe_subscription_id']) && $service->stripe()->estConfigure()) {
        try {
            $prochainPrelevement = $service->stripe()->prochainPrelevement((string) $ent['stripe_subscription_id']);
        } catch (\Throwable) {
            // Facultatif : l'écran affiche alors le prix du forfait.
        }
    }

    $forfaitsPublics = [];
    foreach ($service->forfaits() as $code => $f) {
        $forfaitsPublics[] = [
            'code' => $code,
            'maxVehicules' => (int) $f['max_vehicules'],
            'prixMensuelHtCentimes' => (int) $f['prix_mensuel_ht_centimes'],
            'prixAnnuelHtCentimes' => (int) $f['prix_annuel_ht_centimes'],
        ];
    }

    Response::success([
        'abonnement' => $etat,
        'forfaits' => $forfaitsPublics,
        'facturation' => [
            'raisonSociale' => $ent['raison_sociale'] ?? $ent['nom'] ?? null,
            'siret' => $ent['siret'] ?? null,
            'numeroTva' => $ent['numero_tva'] ?? null,
            'adresse' => $ent['adresse_facturation'] ?? null,
            'email' => $ent['email_facturation'] ?? null,
        ],
        'factures' => $factures,
        'moyenPaiement' => $moyenPaiement,
        'prochainPrelevementCentimes' => $prochainPrelevement,
    ]);
}, ['GET']);

// Bloque toute opération Stripe quand un virement est en cours ou à venir.
$refuserSiVirement = static function (PDO $pdo, string $entrepriseId): void {
    if ((new AbonnementService($pdo))->aVirementActifOuAVenir($entrepriseId)) {
        Response::error('VIREMENT_ACTIF', 'Votre forfait est payé par virement. Écrivez-nous pour le modifier.', 409);
    }
};

// ------------------------------------------------------------------ abonnement.checkout
$router->register('abonnement.checkout', static function (Request $request) use (&$sessionCourante, $refuserSiVirement): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $refuserSiVirement(Database::get(Config::all()), $entrepriseId);
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $forfaits = $service->forfaits();

    $codeForfait = Validator::enum($payload['forfait'] ?? null, array_keys($forfaits), 'Le forfait');

    $refus = $service->refusCapacite($entrepriseId, $codeForfait);
    if ($refus !== null) {
        Response::error('FORFAIT_TROP_PETIT', $refus, 409);
    }
    $periodicite = Validator::enum($payload['periodicite'] ?? 'mensuel', ['mensuel', 'annuel'], 'La périodicité');

    $priceId = (string) ($periodicite === 'annuel'
        ? ($forfaits[$codeForfait]['stripe_price_annuel'] ?? '')
        : ($forfaits[$codeForfait]['stripe_price_mensuel'] ?? ''));

    $stripe = $service->stripe();
    if (!$stripe->estConfigure() || $priceId === '') {
        Response::error('STRIPE_NON_CONFIGURE', 'Le paiement Stripe n’est pas encore configuré sur ce serveur.', 503);
    }

    // TVA : Stripe Tax, sinon un taux fixe. Sans l'un des deux, Stripe encaisserait le HT seul.
    $taxeAutomatique = Config::get('abonnement.stripe_tax_actif', false) === true;
    $tauxTvaId = trim((string) Config::get('abonnement.stripe.taux_tva_id', ''));
    if (!$taxeAutomatique && $tauxTvaId === '' && $service->tauxTvaPourcent() > 0) {
        error_log('Paiement refusé : abonnement.stripe.taux_tva_id est vide dans la configuration.');
        Response::error('STRIPE_NON_CONFIGURE', 'Le paiement Stripe n’est pas encore configuré sur ce serveur.', 503);
    }

    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise();
    if ($ent === null) {
        Response::error('NOT_FOUND', 'Entreprise introuvable.', 404);
    }

    // Sauvegarde des informations de facturation saisies en C4 si fournies.
    if (is_array($payload['facturation'] ?? null)) {
        $f = $payload['facturation'];
        $siretActuel = $ent['siret'] ?? null;
        $tvaActuelle = $ent['numero_tva'] ?? null;
        $emailActuel = $ent['email_facturation'] ?? null;
        $repo->updateFacturation([
            'raison_sociale' => Validator::optionalText($f['raison_sociale'] ?? null, 'La raison sociale', 160, 'raison_sociale'),
            'siret' => Validator::estInchange($f['siret'] ?? null, $siretActuel, true) ? ($siretActuel !== null ? (string) $siretActuel : null) : Validator::siret($f['siret'] ?? null, 'siret'),
            'numero_tva' => Validator::estInchange($f['numero_tva'] ?? null, $tvaActuelle, true) ? ($tvaActuelle !== null ? (string) $tvaActuelle : null) : Validator::numeroTva($f['numero_tva'] ?? null, 'numero_tva'),
            'adresse_facturation' => Validator::optionalText($f['adresse'] ?? null, 'L’adresse de facturation', 255, 'adresse'),
            'email_facturation' => !empty($f['email'])
                ? (Validator::estInchange($f['email'], $emailActuel) ? (string) $emailActuel : Validator::email($f['email'], 'L’e-mail de facturation', 190, 'email'))
                : null,
        ]);
        $ent = $repo->getEntreprise() ?? $ent;
    }

    // Création ou récupération du client Stripe.
    $customerId = !empty($ent['stripe_customer_id']) ? (string) $ent['stripe_customer_id'] : null;
    if ($customerId === null) {
        $cust = $stripe->creerClient([
            'name' => (string) ($ent['raison_sociale'] ?? $ent['nom'] ?? ''),
            'email' => (string) ($ent['email_facturation'] ?? $sessionCourante['utilisateur']['email'] ?? ''),
            'metadata' => ['entreprise_id' => $entrepriseId],
            // Factures, e-mails et libellés Stripe en français.
            'preferred_locales' => ['fr'],
        ]);
        $customerId = (string) $cust['id'];
        $repo->setStripeCustomerId($customerId);
    }

    // Retour après paiement : app.public_url, sinon app.url (ancien réglage), sinon l'origine de la demande (déjà contrôlée).
    $baseUrl = rtrim((string) (Config::get('app.public_url', '') ?: Config::get('app.url', '') ?: ($request->header('Origin') ?? '')), '/');

    $params = [
        'mode' => 'subscription',
        'customer' => $customerId,
        'payment_method_types' => ['card', 'sepa_debit'],
        'line_items' => [
            ['price' => $priceId, 'quantity' => 1],
        ],
        'tax_id_collection' => ['enabled' => 'true'],
        'customer_update' => ['name' => 'auto', 'address' => 'auto'],
        'locale' => 'fr',
        'success_url' => $baseUrl . '/?paiement=ok',
        'cancel_url' => $baseUrl . '/?paiement=annule',
        'metadata' => [
            'entreprise_id' => $entrepriseId,
            'forfait' => $codeForfait,
            'periodicite' => $periodicite,
        ],
        'subscription_data' => [
            'metadata' => [
                'entreprise_id' => $entrepriseId,
                'forfait' => $codeForfait,
                'periodicite' => $periodicite,
            ],
        ],
    ];

    if ($taxeAutomatique) {
        $params['automatic_tax'] = ['enabled' => 'true'];
    } elseif ($tauxTvaId !== '') {
        // Le taux reste sur l'abonnement : renouvellements et changements de forfait compris.
        $params['subscription_data']['default_tax_rates'] = [$tauxTvaId];
    }

    // Si l'essai court encore, premier prélèvement à la fin de l'essai (C4).
    if ((string) ($ent['abonnement_statut'] ?? '') === 'essai' && !empty($ent['essai_jusquau'])) {
        $trialTs = strtotime((string) $ent['essai_jusquau']);
        if ($trialTs !== false && $trialTs > time() + 172800) { // Stripe exige >= 48 h dans le futur
            $params['subscription_data']['trial_end'] = $trialTs;
        }
    }

    // Jamais deux abonnements : on ferme les paiements restés ouverts (autre onglet), puis, s'il en existe
    // déjà un chez Stripe (même avant l'arrivée du webhook), on envoie vers l'espace client au lieu de payer.
    $stripe->fermerSessionsCheckoutOuvertes($customerId);
    if ($stripe->aUnAbonnementEnCours($customerId)) {
        $portail = $stripe->creerSessionPortail($customerId, $baseUrl . '/', 'fr');
        Response::success(['url' => (string) ($portail['url'] ?? '')]);
    }

    $session = $stripe->creerSessionCheckout($params);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'abonnement.checkout_cree',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success(['url' => (string) ($session['url'] ?? '')]);
}, ['POST']);

// ------------------------------------------------------------------ abonnement.portail
$router->register('abonnement.portail', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise();

    if ($ent === null || empty($ent['stripe_customer_id'])) {
        Response::error('AUCUN_CLIENT_STRIPE', 'Aucun espace client Stripe n’est associé à cette entreprise.', 404);
    }
    $baseUrl = rtrim((string) (Config::get('app.public_url', '') ?: Config::get('app.url', '') ?: ($request->header('Origin') ?? '')), '/');
    $session = $service->stripe()->creerSessionPortail((string) $ent['stripe_customer_id'], $baseUrl . '/', 'fr');

    Response::success(['url' => (string) ($session['url'] ?? '')]);
}, ['POST']);

// ------------------------------------------------------------------ abonnement.changer
$router->register('abonnement.changer', static function (Request $request) use (&$sessionCourante, $refuserSiVirement): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $refuserSiVirement(Database::get(Config::all()), $entrepriseId);
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $forfaits = $service->forfaits();

    $codeForfait = Validator::enum($payload['forfait'] ?? null, array_keys($forfaits), 'Le forfait');
    $periodicite = Validator::enum($payload['periodicite'] ?? 'mensuel', ['mensuel', 'annuel'], 'La périodicité');
    $priceId = (string) ($periodicite === 'annuel'
        ? ($forfaits[$codeForfait]['stripe_price_annuel'] ?? '')
        : ($forfaits[$codeForfait]['stripe_price_mensuel'] ?? ''));

    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise();
    if ($ent === null || empty($ent['stripe_subscription_id']) || $priceId === '') {
        Response::error('ABONNEMENT_INACTIF', 'Aucun abonnement Stripe actif à modifier.', 409);
    }

    $refus = $service->refusCapacite($entrepriseId, $codeForfait);
    if ($refus !== null) {
        Response::error('FORFAIT_TROP_PETIT', $refus, 409);
    }
    // En annuel, une montée de gamme est facturée tout de suite, pas au renouvellement dans un an.
    $montee = (int) $forfaits[$codeForfait]['max_vehicules']
        > (int) ($forfaits[(string) ($ent['forfait'] ?? '')]['max_vehicules'] ?? 0);

    $stripe = $service->stripe();
    $sub = $stripe->getAbonnement((string) $ent['stripe_subscription_id']);
    $itemId = $sub['items']['data'][0]['id'] ?? null;
    if (!is_string($itemId)) {
        Response::error('ABONNEMENT_INVALIDE', 'Impossible d’identifier la ligne d’abonnement Stripe.', 500);
    }

    $stripe->modifierAbonnement((string) $ent['stripe_subscription_id'], [
        'items' => [['id' => $itemId, 'price' => $priceId]],
        'proration_behavior' => $periodicite === 'annuel' && $montee ? 'always_invoice' : 'create_prorations',
    ]);
    // Stripe a accepté : la capacité change tout de suite, sans attendre le webhook.
    $repo->updateEtatAbonnement(['forfait' => $codeForfait, 'periodicite' => $periodicite]);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'abonnement.changement_demande',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success(['ok' => true]);
}, ['POST']);

// ------------------------------------------------------------------ abonnement.reessayer (162)
$router->register('abonnement.reessayer', static function (Request $request) use (&$sessionCourante, $refuserSiVirement): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $refuserSiVirement(Database::get(Config::all()), $entrepriseId);
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $ent = (new AbonnementsRepository($pdo, $entrepriseId))->getEntreprise();
    if ($ent === null || empty($ent['stripe_customer_id']) || !$service->stripe()->estConfigure()) {
        Response::error('AUCUN_CLIENT_STRIPE', 'Aucun espace client Stripe n’est associé à cette entreprise.', 404);
    }

    $ouverte = null;
    foreach ($service->stripe()->listerFactures((string) $ent['stripe_customer_id'], 12) as $inv) {
        if (($inv['status'] ?? '') === 'open' && is_string($inv['id'] ?? null)) {
            $ouverte = $inv['id'];
            break;
        }
    }
    if ($ouverte === null) {
        Response::error('AUCUNE_FACTURE', 'Aucune facture en attente de paiement.', 409);
    }

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'abonnement.paiement_relance',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    try {
        $service->stripe()->payerFacture($ouverte);
    } catch (\Throwable) {
        Response::error('PAIEMENT_REFUSE', 'Le prélèvement a de nouveau été refusé. Mettez à jour votre moyen de paiement.', 402);
    }

    Response::success(['ok' => true]);
}, ['POST']);

// ------------------------------------------------------------------ abonnement.resilier / reprendre
$router->register('abonnement.resilier', static function (Request $request) use (&$sessionCourante, $refuserSiVirement): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $refuserSiVirement(Database::get(Config::all()), $entrepriseId);
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $motif = $request->json()['motif'] ?? null;
    $motif = $motif === null || $motif === ''
        ? null
        : Validator::enum($motif, ['trop_cher', 'pas_assez_utilise', 'fonction_manquante', 'autre'], 'Le motif');

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise();
    if ($ent === null || empty($ent['stripe_subscription_id'])) {
        Response::error('ABONNEMENT_INACTIF', 'Aucun abonnement actif à résilier.', 409);
    }

    $sub = $service->stripe()->modifierAbonnement((string) $ent['stripe_subscription_id'], [
        'cancel_at_period_end' => 'true',
    ]);
    $fin = is_numeric($sub['current_period_end'] ?? null) ? date('Y-m-d H:i:s', (int) $sub['current_period_end']) : $ent['periode_payee_fin'];
    $repo->updateEtatAbonnement(['resiliation_motif' => $motif, 'resiliation_pour' => $fin]);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'abonnement.resiliation_demandee',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success(['ok' => true]);
}, ['POST']);

$router->register('abonnement.reprendre', static function (Request $request) use (&$sessionCourante, $refuserSiVirement): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $refuserSiVirement(Database::get(Config::all()), $entrepriseId);
    $acteurId = (string) $sessionCourante['utilisateur']['id'];

    $pdo = Database::get(Config::all());
    $service = new AbonnementService($pdo);
    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $ent = $repo->getEntreprise();
    if ($ent === null || empty($ent['stripe_subscription_id'])) {
        Response::error('ABONNEMENT_INACTIF', 'Aucun abonnement à reprendre.', 409);
    }

    $service->stripe()->modifierAbonnement((string) $ent['stripe_subscription_id'], [
        'cancel_at_period_end' => 'false',
    ]);
    $repo->updateEtatAbonnement(['resiliation_motif' => null, 'resiliation_pour' => null]);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'abonnement.reprise_demandee',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success(['ok' => true]);
}, ['POST']);

// ------------------------------------------------------------------ abonnement.export & export_download (usage unique)
$router->register('abonnement.export', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());

    $token = (new AbonnementService($pdo))->genererExportZip($entrepriseId, $acteurId);

    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer(
        $acteurId,
        'entreprise.export_donnees',
        'entreprise',
        $entrepriseId,
        $request->ip()
    );

    Response::success([
        'url' => 'api/index.php?action=abonnement.export_download&token=' . rawurlencode($token),
    ]);
}, ['POST']);

$router->register('abonnement.export_download', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $token = is_string($request->query('token')) ? trim((string) $request->query('token')) : '';
    if (preg_match('/^[a-f0-9]{64}$/', $token) !== 1) {
        Response::error('LIEN_INVALIDE', 'Lien d’export invalide ou expiré.', 400);
    }

    $pdo = Database::get(Config::all());
    $repo = new AbonnementsRepository($pdo, $entrepriseId);
    $row = $repo->consommerExportToken(hash('sha256', $token));
    if ($row === null) {
        Response::error('LIEN_EXPIRE', 'Ce lien d’export a déjà été utilisé ou a expiré.', 410);
    }

    $exportDir = realpath(dirname(__DIR__, 2) . '/storage/exports');
    $chemin = $exportDir !== false ? realpath($exportDir . '/' . basename((string) $row['chemin_fichier'])) : false;
    if ($exportDir === false || $chemin === false || !str_starts_with($chemin, $exportDir) || !is_file($chemin)) {
        Response::error('FICHIER_INTROUVABLE', 'Archive d’export introuvable.', 404);
    }

    header('Content-Type: application/zip');
    header('Content-Length: ' . (string) filesize($chemin));
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: attachment; filename="prime-fleet-export.zip"');
    readfile($chemin);
    @unlink($chemin);
    exit;
}, ['GET']);
