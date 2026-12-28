<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Stripe;

/**
 * Client Stripe minimal en PHP natif (cURL), sans SDK ni dépendance externe.
 * Aucune donnée de carte bancaire ne transite par Prime Fleet (Stripe Checkout + Customer Portal).
 */
final class StripeClient
{
    private const API_BASE = 'https://api.stripe.com/v1/';

    public function __construct(
        private readonly string $secretKey,
        private readonly int $timeoutSecondes = 20
    ) {
    }

    public function estConfigure(): bool
    {
        return trim($this->secretKey) !== '';
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    public function creerClient(array $params): array
    {
        return $this->request('POST', 'customers', $params);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    public function mettreAJourClient(string $customerId, array $params): array
    {
        return $this->request('POST', 'customers/' . rawurlencode($customerId), $params);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    public function creerSessionCheckout(array $params): array
    {
        return $this->request('POST', 'checkout/sessions', $params);
    }

    /** @return array<string, mixed> */
    public function creerSessionPortail(string $customerId, string $returnUrl, string $locale = 'fr'): array
    {
        return $this->request('POST', 'billing_portal/sessions', [
            'customer' => $customerId,
            'return_url' => $returnUrl,
            'locale' => $locale,
        ]);
    }

    /** Le client a-t-il un abonnement qui prélève ou réclame encore un paiement ? */
    public function aUnAbonnementEnCours(string $customerId): bool
    {
        // Sans filtre de statut, Stripe écarte déjà les abonnements résiliés.
        $res = $this->request('GET', 'subscriptions', ['customer' => $customerId, 'limit' => 20]);
        foreach ($res['data'] ?? [] as $abonnement) {
            if (in_array($abonnement['status'] ?? '', ['active', 'trialing', 'past_due', 'unpaid', 'paused'], true)) {
                return true;
            }
        }

        return false;
    }

    /** Rend inutilisables les pages de paiement encore ouvertes du client. */
    public function fermerSessionsCheckoutOuvertes(string $customerId): void
    {
        $res = $this->request('GET', 'checkout/sessions', ['customer' => $customerId, 'status' => 'open', 'limit' => 20]);
        foreach ($res['data'] ?? [] as $session) {
            if (is_string($session['id'] ?? null)) {
                $this->request('POST', 'checkout/sessions/' . rawurlencode($session['id']) . '/expire');
            }
        }
    }

    /** Annule immédiatement un abonnement Stripe. @return array<string, mixed> */
    public function annulerAbonnement(string $subscriptionId): array
    {
        return $this->request('DELETE', 'subscriptions/' . rawurlencode($subscriptionId));
    }

    /** @return array<string, mixed> */
    public function getAbonnement(string $subscriptionId): array
    {
        return $this->request('GET', 'subscriptions/' . rawurlencode($subscriptionId));
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    public function modifierAbonnement(string $subscriptionId, array $params): array
    {
        return $this->request('POST', 'subscriptions/' . rawurlencode($subscriptionId), $params);
    }

    /** @return array<string, mixed> */
    public function apercuProchaineFacture(string $customerId, string $subscriptionId, string $itemId, string $newPriceId): array
    {
        return $this->request('GET', 'invoices/upcoming', [
            'customer' => $customerId,
            'subscription' => $subscriptionId,
            'subscription_items' => [
                ['id' => $itemId, 'price' => $newPriceId],
            ],
            'subscription_proration_behavior' => 'create_prorations',
        ]);
    }

    /** @return list<array<string, mixed>> */
    public function listerFactures(string $customerId, int $limit = 12): array
    {
        $res = $this->request('GET', 'invoices', [
            'customer' => $customerId,
            'limit' => $limit,
        ]);

        return isset($res['data']) && is_array($res['data']) ? $res['data'] : [];
    }

    /** Montant TTC que Stripe prélèvera à la prochaine échéance, prorata d'un changement de forfait compris. */
    public function prochainPrelevement(string $subscriptionId): ?int
    {
        $apercu = $this->request('POST', 'invoices/create_preview', ['subscription' => $subscriptionId]);

        return isset($apercu['amount_due']) ? (int) $apercu['amount_due'] : null;
    }

    /**
     * Moyen de paiement de l'abonnement, sinon le premier du client.
     *
     * @return array{type: string, pays: ?string, fin: string}|null
     */
    public function moyenPaiement(string $customerId, string $subscriptionId): ?array
    {
        $sub = $this->request('GET', 'subscriptions/' . rawurlencode($subscriptionId), ['expand' => ['default_payment_method']]);
        $moyen = $sub['default_payment_method'] ?? null;
        if (!is_array($moyen)) {
            $res = $this->request('GET', 'customers/' . rawurlencode($customerId) . '/payment_methods', ['limit' => 1]);
            $moyen = $res['data'][0] ?? null;
        }
        if (!is_array($moyen)) {
            return null;
        }
        $type = (string) ($moyen['type'] ?? '');
        $detail = $moyen[$type] ?? null;
        if (!in_array($type, ['card', 'sepa_debit'], true) || !is_array($detail) || empty($detail['last4'])) {
            return null;
        }

        return [
            'type' => $type,
            'pays' => $type === 'sepa_debit' && !empty($detail['country']) ? (string) $detail['country'] : null,
            'fin' => (string) $detail['last4'],
        ];
    }

    /**
     * Relance le paiement d'une facture ouverte.
     *
     * @return array<string, mixed>
     */
    public function payerFacture(string $invoiceId): array
    {
        return $this->request('POST', 'invoices/' . rawurlencode($invoiceId) . '/pay');
    }

    /**
     * Vérifie l'en-tête Stripe-Signature (HMAC SHA-256, tolérance 5 min, comparaison en temps constant).
     */
    public static function verifierSignatureWebhook(
        string $payload,
        string $signatureHeader,
        string $webhookSecret,
        int $toleranceSecondes = 300
    ): bool {
        if ($webhookSecret === '' || $signatureHeader === '') {
            return false;
        }
        $timestamp = null;
        $signatures = [];
        foreach (explode(',', $signatureHeader) as $part) {
            $kv = explode('=', trim($part), 2);
            if (count($kv) !== 2) {
                continue;
            }
            if ($kv[0] === 't' && ctype_digit($kv[1])) {
                $timestamp = (int) $kv[1];
            } elseif ($kv[0] === 'v1' && $kv[1] !== '') {
                $signatures[] = $kv[1];
            }
        }
        if ($timestamp === null || $signatures === []) {
            return false;
        }
        if (abs(time() - $timestamp) > $toleranceSecondes) {
            return false;
        }
        $expected = hash_hmac('sha256', $timestamp . '.' . $payload, $webhookSecret);
        foreach ($signatures as $sig) {
            if (hash_equals($expected, $sig)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    private function request(string $method, string $path, array $params = []): array
    {
        if (!$this->estConfigure()) {
            throw new \RuntimeException('Stripe n’est pas configuré.');
        }

        $url = self::API_BASE . ltrim($path, '/');
        if ($method === 'GET' && $params !== []) {
            $url .= '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986);
        }

        $ch = curl_init($url);
        if ($ch === false) {
            throw new \RuntimeException('Impossible d’initialiser la requête Stripe.');
        }

        $headers = [
            'Authorization: Bearer ' . $this->secretKey,
            'Stripe-Version: 2024-06-20',
        ];
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeoutSecondes,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_HTTPHEADER => $headers,
        ];
        if ($method === 'POST') {
            $opts[CURLOPT_POST] = true;
            $opts[CURLOPT_POSTFIELDS] = http_build_query($params, '', '&', PHP_QUERY_RFC3986);
        } elseif ($method === 'DELETE') {
            $opts[CURLOPT_CUSTOMREQUEST] = 'DELETE';
        }

        curl_setopt_array($ch, $opts);
        $raw = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);

        if (!is_string($raw)) {
            throw new \RuntimeException('Erreur réseau lors de l’appel Stripe : ' . $err);
        }

        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            throw new \RuntimeException('Réponse Stripe invalide (HTTP ' . $httpCode . ').');
        }
        if ($httpCode >= 400) {
            $msg = isset($decoded['error']['message']) && is_string($decoded['error']['message'])
                ? $decoded['error']['message']
                : 'Erreur Stripe (HTTP ' . $httpCode . ').';
            throw new \RuntimeException($msg, $httpCode);
        }

        return $decoded;
    }
}
