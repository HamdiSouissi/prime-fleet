<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Config;

/**
 * Chiffrement AES-256-GCM des secrets TOTP de l'administration via `admin.cle_secrets` (32 octets en base64).
 */
final class Coffre
{
    public static function estConfigure(): bool
    {
        return self::cle() !== null;
    }

    public static function chiffrer(string $clair): string
    {
        $cle = self::cle();
        if ($cle === null) {
            throw new \RuntimeException("L'administration n'est pas encore configurée.");
        }

        $iv = random_bytes(12);
        $tag = '';
        $chiffre = openssl_encrypt($clair, 'aes-256-gcm', $cle, OPENSSL_RAW_DATA, $iv, $tag, '', 16);
        if (!is_string($chiffre) || strlen($tag) !== 16) {
            throw new \RuntimeException('Impossible de chiffrer le secret.');
        }

        return 'v1:' . base64_encode($iv) . ':' . base64_encode($tag) . ':' . base64_encode($chiffre);
    }

    public static function dechiffrer(string $donnees): string
    {
        $cle = self::cle();
        if ($cle === null) {
            throw new \RuntimeException("L'administration n'est pas encore configurée.");
        }

        $parts = explode(':', $donnees);
        if (count($parts) !== 4 || $parts[0] !== 'v1') {
            throw new \RuntimeException('Format de secret chiffré invalide.');
        }

        $iv = base64_decode($parts[1], true);
        $tag = base64_decode($parts[2], true);
        $chiffre = base64_decode($parts[3], true);
        if (!is_string($iv) || strlen($iv) !== 12 || !is_string($tag) || strlen($tag) !== 16 || !is_string($chiffre)) {
            throw new \RuntimeException('Secret chiffré corrompu.');
        }

        $clair = openssl_decrypt($chiffre, 'aes-256-gcm', $cle, OPENSSL_RAW_DATA, $iv, $tag);
        if (!is_string($clair)) {
            throw new \RuntimeException('Impossible de déchiffrer le secret.');
        }

        return $clair;
    }

    private static function cle(): ?string
    {
        $raw = Config::get('admin.cle_secrets', '');
        if (!is_string($raw) || trim($raw) === '') {
            return null;
        }
        $decoded = base64_decode(trim($raw), true);
        if (!is_string($decoded) || strlen($decoded) !== 32) {
            return null;
        }

        return $decoded;
    }
}
