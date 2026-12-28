<?php
declare(strict_types=1);

/**
 * Webhook Stripe : point d'entrée dédié sans session ni CSRF.
 * Sécurisé par vérification HMAC SHA-256 (en-tête Stripe-Signature, tolérance 5 min, hash_equals)
 * et idempotence stricte via la table `stripe_evenements`.
 * L'état d'abonnement local ne change que par ce webhook (jamais sur la seule page de retour).
 */

use PrimeFleet\Config;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AbonnementsRepository;
use PrimeFleet\Services\AbonnementService;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\ModeleEmail;
use PrimeFleet\Services\Stripe\StripeClient;
use PrimeFleet\Support\Database;

require __DIR__ . '/../../src/bootstrap.php';

Response::applySecurityHeaders();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Méthode non autorisée']);
    exit;
}

$payload = file_get_contents('php://input');
if (!is_string($payload) || $payload === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Corps vide']);
    exit;
}

$sigHeader = (string) ($_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '');
$webhookSecret = (string) Config::get('abonnement.stripe.webhook_secret', '');

if (!StripeClient::verifierSignatureWebhook($payload, $sigHeader, $webhookSecret, 300)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Signature invalide']);
    exit;
}

$event = json_decode($payload, true);
if (!is_array($event) || empty($event['id']) || empty($event['type']) || !is_array($event['data']['object'] ?? null)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Événement invalide']);
    exit;
}

$eventId = (string) $event['id'];
$type = (string) $event['type'];
$obj = $event['data']['object'];

try {
    $pdo = Database::get(Config::all());
} catch (\Throwable) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Base indisponible']);
    exit;
}

// Idempotence : si déjà reçu, on répond 200 immédiatement sans retraiter.
if (!AbonnementsRepository::enregistrerEvenementStripe($pdo, $eventId, $type)) {
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => true, 'dejaTraite' => true]);
    exit;
}

$aboService = new AbonnementService($pdo);
$conservationJours = (int) Config::get('abonnement.conservation_jours', 90);

try {
    $customerId = isset($obj['customer']) && is_string($obj['customer']) ? $obj['customer'] : null;
    $subscriptionId = match ($type) {
        'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted' => isset($obj['id']) ? (string) $obj['id'] : null,
        default => isset($obj['subscription']) && is_string($obj['subscription']) ? $obj['subscription'] : null,
    };
    // API récentes : l'abonnement d'une facture et la fin de période ont changé de place.
    $subscriptionId ??= is_string($obj['parent']['subscription_details']['subscription'] ?? null)
        ? $obj['parent']['subscription_details']['subscription']
        : null;
    $finPeriode = $obj['current_period_end'] ?? $obj['items']['data'][0]['current_period_end'] ?? null;

    $entreprise = AbonnementsRepository::findEntrepriseParStripe($pdo, $customerId, $subscriptionId);
    if ($entreprise === null && !empty($obj['metadata']['entreprise_id']) && is_string($obj['metadata']['entreprise_id'])) {
        $st = $pdo->prepare('SELECT * FROM entreprises WHERE id = ? LIMIT 1');
        $st->execute([$obj['metadata']['entreprise_id']]);
        $r = $st->fetch(\PDO::FETCH_ASSOC);
        if ($r !== false) {
            $entreprise = $r;
        }
    }

    if ($entreprise !== null) {
        $entrepriseId = (string) $entreprise['id'];
        $repo = new AbonnementsRepository($pdo, $entrepriseId);

        if ($type === 'checkout.session.completed') {
            $paymentStatus = (string) ($obj['payment_status'] ?? '');
            if (in_array($paymentStatus, ['paid', 'no_payment_required'], true)) {
                $fields = [
                    'abonnement_statut' => 'actif',
                    'impaye_depuis' => null,
                    'lecture_seule_le' => null,
                    'suppression_prevue_le' => null,
                    'resiliation_pour' => null,
                ];
                if ($customerId !== null) {
                    $fields['stripe_customer_id'] = $customerId;
                }
                if ($subscriptionId !== null) {
                    $fields['stripe_subscription_id'] = $subscriptionId;
                }
                $forfaitsValides = array_keys($aboService->forfaits());
                $metaForfait = isset($obj['metadata']['forfait']) && is_string($obj['metadata']['forfait'])
                    ? trim($obj['metadata']['forfait'])
                    : '';
                if ($metaForfait !== '' && in_array($metaForfait, $forfaitsValides, true)) {
                    $fields['forfait'] = $metaForfait;
                }
                if (!empty($obj['metadata']['periodicite']) && in_array($obj['metadata']['periodicite'], ['mensuel', 'annuel'], true)) {
                    $fields['periodicite'] = (string) $obj['metadata']['periodicite'];
                }
                $repo->updateEtatAbonnement($fields);
            }
        } elseif ($type === 'customer.subscription.created' || $type === 'customer.subscription.updated') {
            $subCourant = $entreprise['stripe_subscription_id'] !== null ? (string) $entreprise['stripe_subscription_id'] : null;
            $ignorerAncien = $type === 'customer.subscription.updated'
                && $subCourant !== null
                && $subscriptionId !== null
                && !hash_equals($subCourant, $subscriptionId);
            $aVirement = $aboService->aVirementActifOuAVenir($entrepriseId);
            if (!$ignorerAncien && !$aVirement) {
                $stStripe = (string) ($obj['status'] ?? '');
                $statutLocal = match ($stStripe) {
                    'active', 'trialing' => 'actif',
                    'past_due', 'unpaid' => 'impaye',
                    'canceled', 'incomplete_expired' => 'resilie',
                    default => (string) ($entreprise['abonnement_statut'] ?? 'actif'),
                };
                $fields = [
                    'abonnement_statut' => $statutLocal,
                    'stripe_customer_id' => $customerId ?? $entreprise['stripe_customer_id'],
                    'stripe_subscription_id' => $subscriptionId ?? $entreprise['stripe_subscription_id'],
                ];
                if (!empty($finPeriode) && is_numeric($finPeriode)) {
                    $fields['periode_payee_fin'] = date('Y-m-d H:i:s', (int) $finPeriode);
                }
                if (!empty($obj['cancel_at_period_end']) && !empty($finPeriode)) {
                    $fields['resiliation_pour'] = date('Y-m-d H:i:s', (int) $finPeriode);
                } else {
                    $fields['resiliation_pour'] = null;
                }
                $priceId = $obj['items']['data'][0]['price']['id'] ?? null;
                if (is_string($priceId)) {
                    $match = $aboService->trouverForfaitParPriceId($priceId);
                    if ($match !== null) {
                        $fields['forfait'] = $match['forfait'];
                        $fields['periodicite'] = $match['periodicite'];
                    }
                }
                if ($statutLocal === 'actif') {
                    $fields['impaye_depuis'] = null;
                    $fields['lecture_seule_le'] = null;
                    $fields['suppression_prevue_le'] = null;
                }
                $repo->updateEtatAbonnement($fields);
            }
        } elseif ($type === 'customer.subscription.deleted') {
            $subCourant = $entreprise['stripe_subscription_id'] !== null ? (string) $entreprise['stripe_subscription_id'] : null;
            $memeSub = $subCourant === null || $subscriptionId === null || hash_equals($subCourant, $subscriptionId);
            if ($memeSub) {
                if ($aboService->aVirementActifOuAVenir($entrepriseId)) {
                    // Passage carte -> virement : on détache Stripe sans passer en résilié ni planifier de purge.
                    $repo->updateEtatAbonnement([
                        'stripe_subscription_id' => null,
                        'resiliation_pour' => null,
                        'suppression_prevue_le' => null,
                    ]);
                } else {
                    $repo->updateEtatAbonnement([
                        'abonnement_statut' => 'resilie',
                        'lecture_seule_le' => date('Y-m-d H:i:s'),
                        'suppression_prevue_le' => date('Y-m-d', strtotime('+' . $conservationJours . ' days')),
                        'resiliation_pour' => null,
                    ]);
                }
            }
        } elseif ($type === 'invoice.paid') {
            // Ignorer les événements tardifs sur une entreprise déjà résiliée ou un ancien abonnement.
            $subCourant = $entreprise['stripe_subscription_id'] !== null ? (string) $entreprise['stripe_subscription_id'] : null;
            $memeSub = $subCourant === null || $subscriptionId === null || hash_equals($subCourant, $subscriptionId);
            if ((string) ($entreprise['abonnement_statut'] ?? '') !== 'resilie' && $memeSub) {
                $repo->updateEtatAbonnement([
                    'abonnement_statut' => 'actif',
                    'impaye_depuis' => null,
                    'lecture_seule_le' => null,
                    'suppression_prevue_le' => null,
                ]);
            }
        } elseif ($type === 'invoice.payment_failed') {
            $subCourant = $entreprise['stripe_subscription_id'] !== null ? (string) $entreprise['stripe_subscription_id'] : null;
            $memeSub = $subCourant === null || $subscriptionId === null || hash_equals($subCourant, $subscriptionId);
            if ((string) ($entreprise['abonnement_statut'] ?? '') !== 'resilie' && $memeSub && !$aboService->aVirementActifOuAVenir($entrepriseId)) {
                $impayeDepuis = $entreprise['impaye_depuis'] !== null ? (string) $entreprise['impaye_depuis'] : date('Y-m-d H:i:s');
                $repo->updateEtatAbonnement([
                    'abonnement_statut' => 'impaye',
                    'impaye_depuis' => $impayeDepuis,
                ]);
                // Notification e-mail paiement refusé aux gestionnaires (au plus une par jour, hors entreprise gelée/supprimée).
                $today = date('Y-m-d');
                if ((string) ($entreprise['statut'] ?? '') === 'active' && empty($entreprise['supprimee_le']) && !$repo->rappelDejaEnvoye('paiement_refuse', $today)) {
                    try {
                        $service = new AbonnementService($pdo);
                        $service->envoyerEmailGestionnaires(
                            $entrepriseId,
                            (string) ($entreprise['nom'] ?? 'Prime Fleet'),
                            'Paiement refusé sur votre abonnement Prime Fleet',
                            [
                                'titre' => 'Paiement refusé sur votre abonnement Prime Fleet',
                                'couleur' => ModeleEmail::ROUGE,
                                'message' => 'Le dernier prélèvement de votre abonnement Prime Fleet a été refusé. Mettez à jour votre moyen de paiement sous 7 jours depuis Réglages > Abonnement.',
                            ],
                            MailerService::depuisConfig(),
                            'Mettre à jour le paiement'
                        );
                        $repo->enregistrerRappelEnvoye('paiement_refuse', $today);
                    } catch (\Throwable) {
                        // Ne jamais bloquer l'accusé de réception Stripe sur une erreur SMTP.
                    }
                }
            }
        }
    }

    AbonnementsRepository::marquerEvenementStripeTraite($pdo, $eventId, null);
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => true]);
} catch (\Throwable $e) {
    AbonnementsRepository::marquerEvenementStripeTraite($pdo, $eventId, $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Erreur interne']);
}
