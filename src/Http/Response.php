<?php
declare(strict_types=1);

namespace PrimeFleet\Http;

/** Réponses JSON homogènes et en-têtes de sécurité applicables à toute requête. */
final class Response
{
    /** Pose les en-têtes de sécurité HTTP et la politique CSP stricte. */
    public static function applySecurityHeaders(): void
    {
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: same-origin');
        header('Permissions-Policy: camera=(self), microphone=(), geolocation=()');
        header_remove('X-Powered-By');

        $policy = implode('; ', [
            "default-src 'self'",
            "base-uri 'self'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self'",
            "worker-src 'self'",
            "style-src 'self'",
            "font-src 'self'",
            "img-src 'self' data: blob:",
            "connect-src 'self'",
        ]);
        header('Content-Security-Policy: ' . $policy);

        if (Request::estHttps()) {
            header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
        }
    }

    /** Réponse JSON de succès : {"ok": true, "data": ...}. */
    public static function success(mixed $data = null, int $status = 200): never
    {
        self::sendJson([
            'ok' => true,
            'data' => $data,
        ], $status);
    }

    /** Réponse JSON d'erreur contrôlée : {"ok": false, "error": {"code", "message"}}. */
    public static function error(string $code, string $message, int $status = 400, array $details = []): never
    {
        $erreur = [
            'code' => $code,
            'message' => $message,
        ];
        if ($details !== []) {
            $erreur['details'] = $details;
        }
        self::sendJson([
            'ok' => false,
            'error' => $erreur,
        ], $status);
    }

    /** @param array<string, mixed> $payload */
    private static function sendJson(array $payload, int $status): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
}
