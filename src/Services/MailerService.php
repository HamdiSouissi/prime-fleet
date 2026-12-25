<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;

/**
 * Envoi d'e-mails texte + HTML. Pilotes (config `mail.driver`) :
 * - `log`  : écrit un fichier .eml dans storage/mail (développement et tests) ;
 * - `mail` : fonction mail() de PHP ;
 * - `smtp` : SMTP natif (STARTTLS ou TLS implicite, AUTH LOGIN), sans dépendance.
 */
final class MailerService
{
    /** @param array<string, mixed> $config */
    public function __construct(private readonly array $config, private readonly string $dossierLog)
    {
    }

    public static function depuisConfig(): self
    {
        $mail = Config::get('mail', []);

        return new self(is_array($mail) ? $mail : [], dirname(__DIR__, 2) . '/storage/mail');
    }

    public function expediteur(): string
    {
        return (string) ($this->config['from'] ?? 'no-reply@prime-fleet.test');
    }

    public function nomExpediteur(): string
    {
        return (string) ($this->config['from_name'] ?? 'Prime Fleet');
    }

    public function envoyer(string $destinataire, string $sujet, string $texte, string $html): bool
    {
        if (filter_var($destinataire, FILTER_VALIDATE_EMAIL) === false) {
            return false;
        }
        $message = $this->construire($destinataire, $sujet, $texte, $html);
        $driver = (string) ($this->config['driver'] ?? 'log');

        try {
            return match ($driver) {
                'smtp' => $this->smtp($destinataire, $message),
                'mail' => $this->mailNatif($destinataire, $sujet, $message),
                default => $this->journaliser($destinataire, $message),
            };
        } catch (\Throwable) {
            return false;
        }
    }

    /** @return array{entetes: string, corps: string} */
    private function construire(string $destinataire, string $sujet, string $texte, string $html): array
    {
        $frontiere = 'pf_' . bin2hex(random_bytes(12));
        $nom = $this->nettoyerEntete($this->nomExpediteur());
        $entetes = [
            'Date: ' . date('r'),
            'From: =?UTF-8?B?' . base64_encode($nom) . '?= <' . $this->nettoyerEntete($this->expediteur()) . '>',
            'To: ' . $this->nettoyerEntete($destinataire),
            'Subject: =?UTF-8?B?' . base64_encode($sujet) . '?=',
            'Message-ID: <' . bin2hex(random_bytes(10)) . '@prime-fleet>',
            'MIME-Version: 1.0',
            'Content-Type: multipart/alternative; boundary="' . $frontiere . '"',
        ];
        $partieHtml = "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($html));
        // Symbole et plaques joints au message : affichés sans charger d'image distante.
        $images = ModeleEmail::images($html);
        if ($images !== []) {
            $lot = $frontiere . '_l';
            $partieHtml = 'Content-Type: multipart/related; boundary="' . $lot . "\"\r\n\r\n--$lot\r\n" . $partieHtml;
            foreach ($images as $id => $png) {
                $nom = str_starts_with($id, 'symbole') ? 'prime-fleet.png' : 'plaque.png';
                $partieHtml .= "--$lot\r\nContent-Type: image/png\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <$id>\r\n"
                    . "Content-Disposition: inline; filename=\"$nom\"\r\n\r\n" . chunk_split(base64_encode($png));
            }
            $partieHtml .= "--$lot--\r\n";
        }
        $corps = "--$frontiere\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($texte))
            . "--$frontiere\r\n" . $partieHtml
            . "--$frontiere--\r\n";

        return ['entetes' => implode("\r\n", $entetes), 'corps' => $corps];
    }

    /** Empêche toute injection d'en-têtes. */
    private function nettoyerEntete(string $valeur): string
    {
        return trim(str_replace(["\r", "\n"], '', $valeur));
    }

    /** @param array{entetes: string, corps: string} $message */
    private function journaliser(string $destinataire, array $message): bool
    {
        if (!is_dir($this->dossierLog) && !@mkdir($this->dossierLog, 0775, true) && !is_dir($this->dossierLog)) {
            return false;
        }
        $fichier = $this->dossierLog . '/' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.eml';

        return file_put_contents($fichier, $message['entetes'] . "\r\n\r\n" . $message['corps'], LOCK_EX) !== false;
    }

    /** @param array{entetes: string, corps: string} $message */
    private function mailNatif(string $destinataire, string $sujet, array $message): bool
    {
        $entetes = preg_replace('/^(To|Subject): .*\r\n/mi', '', $message['entetes'] . "\r\n") ?? '';

        return mail($destinataire, '=?UTF-8?B?' . base64_encode($sujet) . '?=', $message['corps'], trim($entetes));
    }

    /** @param array{entetes: string, corps: string} $message */
    private function smtp(string $destinataire, array $message): bool
    {
        $hote = (string) ($this->config['host'] ?? '');
        $port = (int) ($this->config['port'] ?? 587);
        $chiffrement = (string) ($this->config['encryption'] ?? 'tls');
        if ($hote === '') {
            return false;
        }
        $flux = @stream_socket_client(
            ($chiffrement === 'ssl' ? 'ssl://' : 'tcp://') . $hote . ':' . $port,
            $errno,
            $errstr,
            15
        );
        if ($flux === false) {
            return false;
        }
        stream_set_timeout($flux, 15);
        $lire = static function () use ($flux): string {
            $reponse = '';
            while (($ligne = fgets($flux, 515)) !== false) {
                $reponse .= $ligne;
                if (strlen($ligne) < 4 || $ligne[3] === ' ') {
                    break;
                }
            }

            return $reponse;
        };
        $commande = static function (string $ligne, string $attendu) use ($flux, $lire): bool {
            fwrite($flux, $ligne . "\r\n");

            return str_starts_with($lire(), $attendu);
        };

        try {
            if (!str_starts_with($lire(), '220')) {
                return false;
            }
            $nomHote = 'prime-fleet';
            if (!$commande('EHLO ' . $nomHote, '250')) {
                return false;
            }
            if ($chiffrement === 'tls') {
                if (!$commande('STARTTLS', '220') || !stream_socket_enable_crypto($flux, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    return false;
                }
                if (!$commande('EHLO ' . $nomHote, '250')) {
                    return false;
                }
            }
            $utilisateur = (string) ($this->config['username'] ?? '');
            if ($utilisateur !== '') {
                if (!$commande('AUTH LOGIN', '334') || !$commande(base64_encode($utilisateur), '334')
                    || !$commande(base64_encode((string) ($this->config['password'] ?? '')), '235')) {
                    return false;
                }
            }
            if (!$commande('MAIL FROM:<' . $this->nettoyerEntete($this->expediteur()) . '>', '250')
                || !$commande('RCPT TO:<' . $this->nettoyerEntete($destinataire) . '>', '25')
                || !$commande('DATA', '354')) {
                return false;
            }
            $donnees = preg_replace('/^\./m', '..', $message['entetes'] . "\r\n\r\n" . $message['corps']) ?? '';
            fwrite($flux, $donnees . "\r\n.\r\n");
            $ok = str_starts_with($lire(), '250');
            fwrite($flux, "QUIT\r\n");

            return $ok;
        } finally {
            fclose($flux);
        }
    }
}
