<?php
declare(strict_types=1);

namespace PrimeFleet\Http;

/** Réponses JSON homogènes et en-têtes de sécurité applicables à toute requête. */
final class Response
{
    /**
     * Pose les en-têtes de sécurité HTTP et la politique CSP stricte.
     * `$scriptEnLigne` : seul contenu en ligne permis (carte des modules), autorisé par son empreinte exacte.
     */
    public static function applySecurityHeaders(?string $scriptEnLigne = null): void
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
            "script-src 'self'" . ($scriptEnLigne === null ? '' : " 'sha256-" . base64_encode(hash('sha256', $scriptEnLigne, true)) . "'"),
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

    /**
     * Réponse JSON envoyée tout de suite, puis tâche exécutée sans faire attendre le navigateur
     * (la durée de la réponse ne révèle donc pas le travail effectué).
     */
    public static function successPuis(mixed $data, callable $suite): never
    {
        ignore_user_abort(true);
        $json = (string) json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        http_response_code(200);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('Content-Length: ' . strlen($json));
        header('Connection: close');
        while (ob_get_level() > 0) {
            ob_end_clean();
        }
        echo $json;
        flush();
        if (function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        }
        try {
            $suite();
        } catch (\Throwable $error) {
            error_log('Tâche après réponse : ' . $error->getMessage());
        }
        exit;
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
