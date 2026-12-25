<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;

/**
 * Envoi d'une notification à un navigateur (Web Push), sans bibliothèque ni service payant :
 * message chiffré selon la RFC 8291 (aes128gcm) et expéditeur identifié selon la RFC 8292 (VAPID).
 */
final class WebPushService
{
    /** Services de notification des navigateurs : aucune autre adresse n'est jamais appelée. */
    private const HOTES = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'];
    private const SUFFIXES = ['.push.services.mozilla.com', '.push.apple.com', '.notify.windows.com'];
    private const PREFIXE_SPKI = '3059301306072a8648ce3d020106082a8648ce3d030107034200';

    private function __construct(private readonly string $publique, private readonly string $privee, private readonly string $contact)
    {
    }

    /** Null tant que les clés ne sont pas dans la configuration : les notifications restent alors dans l'application. */
    public static function depuisConfig(): ?self
    {
        $c = Config::get('push', []);
        $publique = self::decoder((string) ($c['cle_publique'] ?? ''));
        $privee = self::decoder((string) ($c['cle_privee'] ?? ''));
        if (strlen($publique) !== 65 || $publique[0] !== "\x04" || strlen($privee) !== 32) {
            return null;
        }
        $contact = (string) ($c['contact'] ?? '');
        if ($contact === '') {
            $contact = (string) Config::get('mail.from', '');
        }

        return new self($publique, $privee, str_starts_with($contact, 'https://') ? $contact : 'mailto:' . $contact);
    }

    public function clePublique(): string
    {
        return self::encoder($this->publique);
    }

    public static function adresseAcceptee(string $adresse): bool
    {
        $u = parse_url($adresse);
        if (!is_array($u) || ($u['scheme'] ?? '') !== 'https' || isset($u['user']) || isset($u['pass']) || (isset($u['port']) && $u['port'] !== 443)) {
            return false;
        }
        $hote = strtolower((string) ($u['host'] ?? ''));
        if (in_array($hote, self::HOTES, true)) {
            return true;
        }
        foreach (self::SUFFIXES as $s) {
            if (str_ends_with($hote, $s)) {
                return true;
            }
        }

        return false;
    }

    /** Clés d'un navigateur : point P-256 de 65 octets et secret de 16 octets. */
    public static function clesAcceptees(string $p256dh, string $auth): bool
    {
        $p = self::decoder($p256dh);

        return strlen($p) === 65 && $p[0] === "\x04" && strlen(self::decoder($auth)) === 16;
    }

    /**
     * Envoie un message à plusieurs appareils en même temps.
     *
     * @param list<array{id: string, adresse: string, cle_p256dh: string, cle_auth: string, message: string, urgent: bool}> $envois
     * @return list<string> identifiants des appareils à oublier (abonnement expiré)
     */
    public function envoyer(array $envois): array
    {
        $multi = curl_multi_init();
        $requetes = [];
        foreach ($envois as $e) {
            if (!self::adresseAcceptee($e['adresse'])) {
                continue;
            }
            $corps = $this->chiffrer($e['message'], self::decoder($e['cle_p256dh']), self::decoder($e['cle_auth']));
            if ($corps === null) {
                continue;
            }
            $c = curl_init($e['adresse']);
            curl_setopt_array($c, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $corps,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
                CURLOPT_CONNECTTIMEOUT => 4,
                CURLOPT_TIMEOUT => 8,
                CURLOPT_HTTPHEADER => [
                    'Content-Type: application/octet-stream',
                    'Content-Encoding: aes128gcm',
                    'TTL: 86400',
                    'Urgency: ' . ($e['urgent'] ? 'high' : 'normal'),
                    'Authorization: vapid t=' . $this->jeton($e['adresse']) . ', k=' . $this->clePublique(),
                ],
            ]);
            curl_multi_add_handle($multi, $c);
            $requetes[] = [$e['id'], $c];
        }
        do {
            $etat = curl_multi_exec($multi, $actives);
            if ($actives > 0) {
                curl_multi_select($multi, 0.5);
            }
        } while ($actives > 0 && $etat === CURLM_OK);

        $perdus = [];
        foreach ($requetes as [$id, $c]) {
            $code = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
            if ($code === 404 || $code === 410) {
                $perdus[] = $id;
            } elseif ($code < 200 || $code > 299) {
                error_log('[push] envoi refusé, code ' . $code);
            }
            curl_multi_remove_handle($multi, $c);
        }
        curl_multi_close($multi);

        return $perdus;
    }

    /** Message chiffré pour un seul navigateur (RFC 8291, un seul enregistrement). */
    public function chiffrer(string $message, string $cleNavigateur, string $secret): ?string
    {
        $ephemere = self::nouvelleCle();
        $distante = openssl_pkey_get_public(self::pemPublic($cleNavigateur));
        if ($ephemere === null || $distante === false) {
            return null;
        }
        $partage = openssl_pkey_derive($distante, $ephemere['cle'], 32);
        if ($partage === false) {
            return null;
        }
        $sel = random_bytes(16);
        $graine = hash_hkdf('sha256', $partage, 32, "WebPush: info\0" . $cleNavigateur . $ephemere['publique'], $secret);
        $cle = hash_hkdf('sha256', $graine, 16, "Content-Encoding: aes128gcm\0", $sel);
        $nonce = hash_hkdf('sha256', $graine, 12, "Content-Encoding: nonce\0", $sel);
        $marque = '';
        $chiffre = openssl_encrypt($message . "\x02", 'aes-128-gcm', $cle, OPENSSL_RAW_DATA, $nonce, $marque, '', 16);
        if ($chiffre === false) {
            return null;
        }

        return $sel . pack('N', 4096) . chr(65) . $ephemere['publique'] . $chiffre . $marque;
    }

    /** Jeton signé par notre clé privée, valable douze heures pour ce service de notifications. */
    private function jeton(string $adresse): string
    {
        $u = parse_url($adresse);
        $tete = self::encoder('{"typ":"JWT","alg":"ES256"}');
        $corps = self::encoder(json_encode(['aud' => 'https://' . $u['host'], 'exp' => time() + 43200, 'sub' => $this->contact], JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
        $der = hex2bin('30770201010420') . $this->privee . hex2bin('a00a06082a8648ce3d030107a144034200') . $this->publique;
        $pem = "-----BEGIN EC PRIVATE KEY-----\n" . chunk_split(base64_encode($der), 64, "\n") . "-----END EC PRIVATE KEY-----\n";
        openssl_sign($tete . '.' . $corps, $signature, $pem, OPENSSL_ALGO_SHA256);

        return $tete . '.' . $corps . '.' . self::encoder(self::signatureBrute($signature));
    }

    /** Signature DER d'OpenSSL → 64 octets attendus par le jeton. */
    private static function signatureBrute(string $der): string
    {
        $r = substr($der, 4, ord($der[3]));
        $s = substr($der, 6 + ord($der[3]), ord($der[5 + ord($der[3])]));

        return str_pad(ltrim($r, "\0"), 32, "\0", STR_PAD_LEFT) . str_pad(ltrim($s, "\0"), 32, "\0", STR_PAD_LEFT);
    }

    /** @return array{cle: \OpenSSLAsymmetricKey, publique: string, privee: string}|null */
    public static function nouvelleCle(): ?array
    {
        $options = ['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1', 'private_key_bits' => 2048];
        try {
            $cle = @openssl_pkey_new($options);
        } catch (\Throwable) {
            $cle = false;
        }
        if ($cle === false) {
            // Sous Windows, OpenSSL peut chercher un fichier de configuration absent : un fichier vide suffit.
            $vide = tempnam(sys_get_temp_dir(), 'pfssl');
            if ($vide === false) {
                return null;
            }
            $cle = openssl_pkey_new($options + ['config' => $vide]);
            @unlink($vide);
        }
        $d = $cle !== false ? (openssl_pkey_get_details($cle)['ec'] ?? null) : null;
        if (!is_array($d)) {
            return null;
        }

        return [
            'cle' => $cle,
            'publique' => "\x04" . str_pad($d['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['y'], 32, "\0", STR_PAD_LEFT),
            'privee' => str_pad($d['d'], 32, "\0", STR_PAD_LEFT),
        ];
    }

    private static function pemPublic(string $point): string
    {
        return "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode(hex2bin(self::PREFIXE_SPKI) . $point), 64, "\n") . "-----END PUBLIC KEY-----\n";
    }

    public static function encoder(string $octets): string
    {
        return rtrim(strtr(base64_encode($octets), '+/', '-_'), '=');
    }

    public static function decoder(string $texte): string
    {
        $r = base64_decode(strtr(trim($texte), '-_', '+/'), true);

        return $r === false ? '' : $r;
    }
}
