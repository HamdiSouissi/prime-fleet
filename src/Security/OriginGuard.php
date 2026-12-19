<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

use PrimeFleet\Http\Request;

/** Refuse les appels API qui ne viennent pas d'une origine autorisée. */
final class OriginGuard
{
    /** @param list<string> $allowedOrigins */
    public function __construct(
        private readonly array $allowedOrigins
    ) {
    }

    /** Vérifie le type de contenu JSON (hors GET), l'en-tête applicatif et l'origine. */
    public function passes(Request $request): bool
    {
        if ($request->method() !== 'GET') {
            $contentType = strtolower((string) $request->header('Content-Type'));
            if (!str_starts_with($contentType, 'application/json')) {
                return false;
            }
        }

        return $this->passesOriginAndHeader($request);
    }

    /** Vérifie un envoi multipart/form-data avec les mêmes contrôles d'origine et d'en-tête. */
    public function passesMultipart(Request $request): bool
    {
        if ($request->method() !== 'POST') {
            return false;
        }

        $contentType = strtolower((string) $request->header('Content-Type'));
        if (!str_starts_with($contentType, 'multipart/form-data')) {
            return false;
        }

        return $this->passesOriginAndHeader($request);
    }

    /** Vérifie un envoi POST JSON ou multipart/form-data (ex. relevé km avec photo facultative). */
    public function passesJsonOrMultipart(Request $request): bool
    {
        if ($request->method() !== 'POST') {
            return false;
        }

        $contentType = strtolower((string) $request->header('Content-Type'));
        if (!str_starts_with($contentType, 'application/json') && !str_starts_with($contentType, 'multipart/form-data')) {
            return false;
        }

        return $this->passesOriginAndHeader($request);
    }

    private function passesOriginAndHeader(Request $request): bool
    {
        if ($request->header('X-Requested-With') !== 'PrimeFleet') {
            return false;
        }

        $rawOrigin = $request->header('Origin') ?? $request->header('Referer');
        if ($rawOrigin === null || $rawOrigin === '') {
            return false;
        }

        $origin = self::normalizeOrigin($rawOrigin);
        if ($origin === null) {
            return false;
        }

        foreach ($this->allowedOrigins as $allowed) {
            $normalizedAllowed = self::normalizeOrigin((string) $allowed);
            if ($normalizedAllowed !== null && hash_equals($normalizedAllowed, $origin)) {
                return true;
            }
        }

        return false;
    }

    /** Normalise une URL en « schéma://hôte[:port] » en minuscules. */
    private static function normalizeOrigin(string $url): ?string
    {
        $parts = parse_url(trim($url));
        if (!is_array($parts) || !isset($parts['scheme'], $parts['host'])) {
            return null;
        }

        $scheme = strtolower((string) $parts['scheme']);
        if (!in_array($scheme, ['http', 'https'], true)) {
            return null;
        }

        $host = strtolower((string) $parts['host']);
        $port = isset($parts['port']) ? (int) $parts['port'] : null;
        $defaultPort = $scheme === 'https' ? 443 : 80;

        if ($port !== null && $port !== $defaultPort) {
            return sprintf('%s://%s:%d', $scheme, $host, $port);
        }

        return sprintf('%s://%s', $scheme, $host);
    }
}
