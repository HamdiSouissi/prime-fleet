<?php
declare(strict_types=1);

namespace PrimeFleet\Http;

use InvalidArgumentException;
use PrimeFleet\Config;

/** Accès normalisé à la requête HTTP entrante. */
final class Request
{
    /** @var array<string, mixed>|null */
    private ?array $parsedJson = null;

    public function method(): string
    {
        return strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
    }

    public function query(string $key, mixed $default = null): mixed
    {
        return $_GET[$key] ?? $default;
    }

    /** Lit un cookie sous forme de chaîne non vide, sinon null. */
    public function cookie(string $name): ?string
    {
        $value = $_COOKIE[$name] ?? null;

        return is_string($value) && $value !== '' ? $value : null;
    }

    /** Lit un en-tête quelle que soit la façon dont PHP l'expose. */
    public function header(string $name): ?string
    {
        $normalized = strtoupper(str_replace('-', '_', $name));

        if (function_exists('getallheaders')) {
            foreach (getallheaders() as $key => $value) {
                if (strtoupper(str_replace('-', '_', (string) $key)) === $normalized) {
                    return (string) $value;
                }
            }
        }

        $serverKey = in_array($normalized, ['CONTENT_TYPE', 'CONTENT_LENGTH'], true)
            ? $normalized
            : 'HTTP_' . $normalized;
        $value = $_SERVER[$serverKey] ?? null;

        return is_string($value) ? $value : null;
    }

    /**
     * Décode le corps JSON de la requête.
     *
     * @return array<string, mixed>
     */
    public function json(): array
    {
        if ($this->parsedJson !== null) {
            return $this->parsedJson;
        }

        $raw = file_get_contents('php://input');
        if (!is_string($raw) || trim($raw) === '') {
            $this->parsedJson = [];
            return $this->parsedJson;
        }

        $decoded = json_decode($raw, true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
            throw new InvalidArgumentException('Le corps JSON de la requête est invalide.');
        }

        $this->parsedJson = $decoded;
        return $this->parsedJson;
    }

    public function userAgent(): string
    {
        return mb_substr((string) ($this->header('User-Agent') ?? ''), 0, 180, 'UTF-8');
    }

    /** La requête arrive-t-elle d'un proxy local ? */
    public static function depuisProxyLocal(): bool
    {
        $remote = trim((string) ($_SERVER['REMOTE_ADDR'] ?? ''));

        return $remote === '127.0.0.1' || $remote === '::1';
    }

    /**
     * Détermine si le client communique en HTTPS (Apache ou reverse proxy de confiance).
     */
    public static function estHttps(): bool
    {
        if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
            return true;
        }
        if (!self::depuisProxyLocal() && !(bool) Config::get('app.trust_proxy_headers', false)) {
            return false;
        }
        $proto = strtolower(trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0]));
        $visitor = (string) ($_SERVER['HTTP_CF_VISITOR'] ?? '');

        return $proto === 'https' || str_contains($visitor, '"https"');
    }

    /**
     * IP du client. Ne lit X-Forwarded-For que derrière un proxy de confiance.
     */
    public function ip(): string
    {
        $remote = trim((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'));
        $trustProxy = (bool) Config::get('app.trust_proxy_headers', false);

        if ($trustProxy) {
            $forwarded = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
            if ($forwarded !== '') {
                $parts = array_filter(array_map('trim', explode(',', $forwarded)));
                if ($parts !== []) {
                    $candidate = end($parts);
                    if (is_string($candidate) && filter_var($candidate, FILTER_VALIDATE_IP) !== false) {
                        return $candidate;
                    }
                }
            }
        }

        return filter_var($remote, FILTER_VALIDATE_IP) !== false ? $remote : '0.0.0.0';
    }
}
