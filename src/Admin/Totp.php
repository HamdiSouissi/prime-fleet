<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

/**
 * TOTP conforme RFC 6238 (SHA-1, 6 chiffres, pas de 30 secondes, tolérance ±1 pas).
 */
final class Totp
{
    private const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    public const PAS_SECONDES = 30;
    public const CHIFFRES = 6;

    public static function genererSecret(int $octets = 20): string
    {
        return self::encoderBase32(random_bytes($octets));
    }

    public static function pasActuel(?int $timestamp = null): int
    {
        return intdiv($timestamp ?? time(), self::PAS_SECONDES);
    }

    public static function genererCode(string $secretBase32, int $pas): string
    {
        $cle = self::decoderBase32($secretBase32);
        $compteur = pack('J', $pas);
        $hash = hash_hmac('sha1', $compteur, $cle, true);
        $offset = ord($hash[19]) & 0x0F;
        $binaire = ((ord($hash[$offset]) & 0x7F) << 24)
            | ((ord($hash[$offset + 1]) & 0xFF) << 16)
            | ((ord($hash[$offset + 2]) & 0xFF) << 8)
            | (ord($hash[$offset + 3]) & 0xFF);

        $modulo = 10 ** self::CHIFFRES;

        return str_pad((string) ($binaire % $modulo), self::CHIFFRES, '0', STR_PAD_LEFT);
    }

    /**
     * Vérifie un code à 6 chiffres (tolérance ±1 pas) et refuse tout pas déjà accepté.
     * Retourne le numéro de pas accepté, ou null si invalide / rejoué.
     */
    public static function verifier(string $secretBase32, string $code, ?int $dernierPas, ?int $timestamp = null): ?int
    {
        $codePropre = preg_replace('/\s+/', '', $code) ?? '';
        if (preg_match('/^\d{6}$/', $codePropre) !== 1) {
            return null;
        }

        $pasCourant = self::pasActuel($timestamp);
        $pasAccepte = null;
        foreach ([$pasCourant - 1, $pasCourant, $pasCourant + 1] as $pas) {
            $attendu = self::genererCode($secretBase32, $pas);
            if (hash_equals($attendu, $codePropre)) {
                $pasAccepte = $pas;
            }
        }

        if ($pasAccepte === null) {
            return null;
        }
        if ($dernierPas !== null && $pasAccepte <= $dernierPas) {
            return null;
        }

        return $pasAccepte;
    }

    public static function otpauthUri(string $email, string $secretBase32, string $issuer = 'Prime Fleet Admin'): string
    {
        $label = rawurlencode($issuer . ':' . $email);
        $query = http_build_query([
            'secret' => $secretBase32,
            'issuer' => $issuer,
            'algorithm' => 'SHA1',
            'digits' => self::CHIFFRES,
            'period' => self::PAS_SECONDES,
        ], '', '&', PHP_QUERY_RFC3986);

        return 'otpauth://totp/' . $label . '?' . $query;
    }

    public static function encoderBase32(string $data): string
    {
        $bits = '';
        $len = strlen($data);
        for ($i = 0; $i < $len; $i++) {
            $bits .= str_pad(decbin(ord($data[$i])), 8, '0', STR_PAD_LEFT);
        }

        $out = '';
        $chunks = str_split($bits, 5);
        foreach ($chunks as $chunk) {
            if (strlen($chunk) < 5) {
                $chunk = str_pad($chunk, 5, '0', STR_PAD_RIGHT);
            }
            $out .= self::ALPHABET[bindec($chunk)];
        }

        return $out;
    }

    public static function decoderBase32(string $base32): string
    {
        $clean = strtoupper(preg_replace('/[\s=]+/', '', $base32) ?? '');
        if ($clean === '') {
            throw new \InvalidArgumentException('Secret TOTP vide.');
        }

        $bits = '';
        $len = strlen($clean);
        for ($i = 0; $i < $len; $i++) {
            $pos = strpos(self::ALPHABET, $clean[$i]);
            if ($pos === false) {
                throw new \InvalidArgumentException('Secret TOTP invalide.');
            }
            $bits .= str_pad(decbin($pos), 5, '0', STR_PAD_LEFT);
        }

        $out = '';
        $bytes = str_split($bits, 8);
        foreach ($bytes as $byte) {
            if (strlen($byte) === 8) {
                $out .= chr(bindec($byte));
            }
        }

        return $out;
    }
}
