<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Security\LoginThrottle;

/**
 * Authentification en deux étapes du super admin :
 *  1) e-mail + mot de passe -> session etape='code' (5 minutes) ;
 *  2) code TOTP (ou code de secours à usage unique) -> nouveau jeton etape='ouverte'.
 */
final class AuthAdminService
{
    private const HASH_FACTICE = '$2y$12$eImiTXuWVxfM37uY4JANjQ==';
    private const DUREE_ETAPE_CODE_MINUTES = 5;
    private const MAX_ESSAIS_CODE = 5;

    private string $hashFactice;

    public function __construct(
        private readonly \PDO $pdo,
        private readonly string $userAgent = ''
    ) {
        // Hash bcrypt valide calculé une fois par instance pour garder un temps de réponse constant.
        $this->hashFactice = password_hash('prime-fleet-admin-factice-' . self::HASH_FACTICE, PASSWORD_BCRYPT);
    }

    public static function nomCookie(): string
    {
        $nom = Config::get('admin.cookie', 'pf_admin');

        return is_string($nom) && $nom !== '' ? $nom : 'pf_admin';
    }

    public static function poserCookie(string $token): void
    {
        setcookie(self::nomCookie(), $token, [
            'expires' => 0,
            'path' => '/admin',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
    }

    public static function effacerCookie(): void
    {
        setcookie(self::nomCookie(), '', [
            'expires' => time() - 3600,
            'path' => '/admin',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
    }

    /**
     * Étape 1 : vérifie l'e-mail et le mot de passe.
     *
     * @return array{etape: string, expireDansSecondes: int}
     */
    public function login(string $email, string $password, string $ip): array
    {
        $emailNorm = mb_strtolower(trim($email), 'UTF-8');
        $throttleKey = 'admin:' . $emailNorm;
        $throttle = new LoginThrottle($this->pdo);
        $throttle->verifier($throttleKey, $ip);

        $stmt = $this->pdo->prepare(
            'SELECT id, email, prenom, nom, password_hash, actif
             FROM administrateurs
             WHERE email = ?
             LIMIT 1'
        );
        $stmt->execute([$emailNorm]);
        $admin = $stmt->fetch(\PDO::FETCH_ASSOC);

        $hash = is_array($admin) ? (string) $admin['password_hash'] : $this->hashFactice;
        $ok = password_verify($password, $hash) && is_array($admin) && (int) $admin['actif'] === 1;

        if (!$ok) {
            $throttle->enregistrer($throttleKey, $ip, false);
            JournalAdminRepository::ajouter(
                $this->pdo,
                is_array($admin) ? (string) $admin['id'] : null,
                is_array($admin) ? trim($admin['prenom'] . ' ' . $admin['nom']) : $emailNorm,
                null,
                null,
                'connexion_refusee',
                'Identifiants refusés',
                $ip
            );
            throw new \DomainException('Adresse e-mail ou mot de passe incorrect.');
        }

        $token = bin2hex(random_bytes(32));
        $csrf = bin2hex(random_bytes(32));
        $sessionId = Repository::uuid();
        $ua = mb_substr($this->userAgent, 0, 255, 'UTF-8');

        $ins = $this->pdo->prepare(
            "INSERT INTO sessions_admin
                (id, token_hash, administrateur_id, csrf_token, etape, essais_code, user_agent, derniere_activite, expire_le)
             VALUES (?, ?, ?, ?, 'code', 0, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? MINUTE))"
        );
        $ins->execute([
            $sessionId,
            hash('sha256', $token),
            (string) $admin['id'],
            $csrf,
            $ua,
            self::DUREE_ETAPE_CODE_MINUTES,
        ]);

        self::poserCookie($token);

        return [
            'etape' => 'code',
            'expireDansSecondes' => self::DUREE_ETAPE_CODE_MINUTES * 60,
        ];
    }

    /**
     * Étape 2 : vérifie le code TOTP ou un code de secours à usage unique.
     *
     * @return array{csrf: string, administrateur: array<string, mixed>, codeSecoursRestants?: int}
     */
    public function verifierCode(?string $tokenBrut, string $code, bool $secours, string $ip): array
    {
        if (!is_string($tokenBrut) || $tokenBrut === '') {
            throw new \DomainException('Votre session a expiré. Reconnectez-vous.', 401);
        }

        $tokenHash = hash('sha256', $tokenBrut);
        $stmt = $this->pdo->prepare(
            "SELECT s.id AS session_id, s.essais_code, s.expire_le,
                    a.id AS admin_id, a.email, a.prenom, a.nom, a.totp_secret_chiffre, a.totp_dernier_pas, a.actif
             FROM sessions_admin s
             INNER JOIN administrateurs a ON a.id = s.administrateur_id
             WHERE s.token_hash = ? AND s.etape = 'code' AND s.expire_le > NOW()
             LIMIT 1"
        );
        $stmt->execute([$tokenHash]);
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);

        if ($row === false || (int) $row['actif'] !== 1) {
            self::effacerCookie();
            throw new \DomainException('Votre session a expiré. Reconnectez-vous.', 401);
        }

        $sessionId = (string) $row['session_id'];
        $adminId = (string) $row['admin_id'];
        $adminNom = trim((string) $row['prenom'] . ' ' . (string) $row['nom']);
        $throttleKey = 'admin:' . mb_strtolower((string) $row['email'], 'UTF-8');
        $throttle = new LoginThrottle($this->pdo);
        $throttle->verifier($throttleKey, $ip);
        $valide = false;

        if ($secours) {
            $codeNorm = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $code) ?? '');
            if ($codeNorm !== '') {
                $valide = Repository::enTransaction($this->pdo, function () use ($adminId, $codeNorm): bool {
                    $st = $this->pdo->prepare(
                        'SELECT id, code_hash FROM administrateurs_codes_secours
                         WHERE administrateur_id = ? AND utilise_le IS NULL FOR UPDATE'
                    );
                    $st->execute([$adminId]);
                    foreach ($st->fetchAll(\PDO::FETCH_ASSOC) ?: [] as $c) {
                        if (password_verify($codeNorm, (string) $c['code_hash'])) {
                            $upd = $this->pdo->prepare(
                                'UPDATE administrateurs_codes_secours SET utilise_le = NOW() WHERE id = ? AND utilise_le IS NULL'
                            );
                            $upd->execute([(string) $c['id']]);

                            return $upd->rowCount() === 1;
                        }
                    }

                    return false;
                });
            }
        } else {
            $secret = Coffre::dechiffrer((string) $row['totp_secret_chiffre']);
            $dernierPas = $row['totp_dernier_pas'] !== null ? (int) $row['totp_dernier_pas'] : null;
            $pasAccepte = Totp::verifier($secret, $code, $dernierPas);
            if ($pasAccepte !== null) {
                $upd = $this->pdo->prepare(
                    'UPDATE administrateurs SET totp_dernier_pas = ? WHERE id = ? AND (totp_dernier_pas IS NULL OR totp_dernier_pas < ?)'
                );
                $upd->execute([$pasAccepte, $adminId, $pasAccepte]);
                $valide = $upd->rowCount() === 1;
            }
        }

        if (!$valide) {
            $essais = (int) $row['essais_code'] + 1;
            $throttle->enregistrer($throttleKey, $ip, false);
            JournalAdminRepository::ajouter(
                $this->pdo,
                $adminId,
                $adminNom,
                null,
                null,
                'code_refuse',
                $secours ? 'Code de secours invalide ou déjà utilisé' : 'Code de sécurité invalide ou déjà utilisé',
                $ip
            );
            if ($essais >= self::MAX_ESSAIS_CODE) {
                $this->pdo->prepare('DELETE FROM sessions_admin WHERE id = ?')->execute([$sessionId]);
                self::effacerCookie();
                throw new \DomainException('Trop de codes incorrects. Reconnectez-vous.', 401);
            }
            $this->pdo->prepare('UPDATE sessions_admin SET essais_code = ? WHERE id = ?')->execute([$essais, $sessionId]);
            $restants = self::MAX_ESSAIS_CODE - $essais;
            throw new \DomainException(sprintf('Code incorrect (%d essai%s restant%s).', $restants, $restants > 1 ? 's' : '', $restants > 1 ? 's' : ''), 400);
        }

        // Régénération complète du jeton et du CSRF à l'ouverture de session.
        $nouveauToken = bin2hex(random_bytes(32));
        $nouveauCsrf = bin2hex(random_bytes(32));
        $dureeHeures = max(1, (int) Config::get('admin.duree_heures', 8));

        Repository::enTransaction($this->pdo, function () use ($sessionId, $nouveauToken, $nouveauCsrf, $dureeHeures, $adminId, $adminNom, $ip, $secours): void {
            $this->pdo->prepare(
                "UPDATE sessions_admin
                 SET token_hash = ?, csrf_token = ?, etape = 'ouverte', essais_code = 0,
                     derniere_activite = NOW(), expire_le = DATE_ADD(NOW(), INTERVAL ? HOUR)
                 WHERE id = ?"
            )->execute([hash('sha256', $nouveauToken), $nouveauCsrf, $dureeHeures, $sessionId]);

            $this->pdo->prepare('UPDATE administrateurs SET derniere_connexion = NOW() WHERE id = ?')->execute([$adminId]);
            (new LoginThrottle($this->pdo))->effacerEchecs('admin:' . $this->emailParId($adminId));

            JournalAdminRepository::ajouter(
                $this->pdo,
                $adminId,
                $adminNom,
                null,
                null,
                'connexion_reussie',
                $secours ? 'Connexion avec un code de secours' : 'Connexion super admin',
                $ip
            );
        });

        self::poserCookie($nouveauToken);

        $result = [
            'csrf' => $nouveauCsrf,
            'administrateur' => [
                'id' => $adminId,
                'email' => (string) $row['email'],
                'prenom' => (string) $row['prenom'],
                'nom' => (string) $row['nom'],
            ],
        ];
        if ($secours) {
            $stRestants = $this->pdo->prepare(
                'SELECT COUNT(*) FROM administrateurs_codes_secours WHERE administrateur_id = ? AND utilise_le IS NULL'
            );
            $stRestants->execute([$adminId]);
            $result['codeSecoursRestants'] = (int) $stRestants->fetchColumn();
        }

        return $result;
    }

    /**
     * Résout une session ouverte et vérifie l'inactivité (30 min) et la durée maximale (8 h).
     *
     * @return array{session: array<string, mixed>|null, expiree: bool}
     */
    public function resoudre(?string $tokenBrut): array
    {
        if (!is_string($tokenBrut) || $tokenBrut === '') {
            return ['session' => null, 'expiree' => false];
        }

        $stmt = $this->pdo->prepare(
            "SELECT s.id AS session_id, s.csrf_token, s.etape, s.derniere_activite, s.expire_le, s.cree_le,
                    a.id AS admin_id, a.email, a.prenom, a.nom, a.actif
             FROM sessions_admin s
             INNER JOIN administrateurs a ON a.id = s.administrateur_id
             WHERE s.token_hash = ?
             LIMIT 1"
        );
        $stmt->execute([hash('sha256', $tokenBrut)]);
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);

        if ($row === false) {
            self::effacerCookie();

            return ['session' => null, 'expiree' => false];
        }

        if ((string) $row['etape'] !== 'ouverte' || (int) $row['actif'] !== 1) {
            return ['session' => null, 'expiree' => false];
        }

        $inactiviteMin = max(1, (int) Config::get('admin.inactivite_minutes', 30));
        $dureeHeures = max(1, (int) Config::get('admin.duree_heures', 8));
        $now = time();
        $expireLe = strtotime((string) $row['expire_le']) ?: 0;
        $derniereActivite = strtotime((string) $row['derniere_activite']) ?: 0;
        $creeLe = strtotime((string) $row['cree_le']) ?: 0;

        if ($expireLe <= $now || ($now - $derniereActivite) > ($inactiviteMin * 60) || ($now - $creeLe) > ($dureeHeures * 3600)) {
            $this->pdo->prepare('DELETE FROM sessions_admin WHERE id = ?')->execute([(string) $row['session_id']]);
            self::effacerCookie();

            return ['session' => null, 'expiree' => true];
        }

        $this->pdo->prepare('UPDATE sessions_admin SET derniere_activite = NOW() WHERE id = ?')
            ->execute([(string) $row['session_id']]);

        return [
            'expiree' => false,
            'session' => [
                'id' => (string) $row['session_id'],
                'csrf' => (string) $row['csrf_token'],
                'administrateur' => [
                    'id' => (string) $row['admin_id'],
                    'email' => (string) $row['email'],
                    'prenom' => (string) $row['prenom'],
                    'nom' => (string) $row['nom'],
                    'nomComplet' => trim((string) $row['prenom'] . ' ' . (string) $row['nom']),
                ],
            ],
        ];
    }

    /** Déconnexion volontaire : supprime la session, ferme les consultations ouvertes et journalise. */
    public function deconnecter(?string $tokenBrut, string $ip): void
    {
        if (is_string($tokenBrut) && $tokenBrut !== '') {
            $stmt = $this->pdo->prepare(
                'SELECT s.id AS session_id, a.id AS admin_id, a.prenom, a.nom
                 FROM sessions_admin s
                 INNER JOIN administrateurs a ON a.id = s.administrateur_id
                 WHERE s.token_hash = ? LIMIT 1'
            );
            $stmt->execute([hash('sha256', $tokenBrut)]);
            $row = $stmt->fetch(\PDO::FETCH_ASSOC);
            if ($row !== false) {
                $adminId = (string) $row['admin_id'];
                $adminNom = trim((string) $row['prenom'] . ' ' . (string) $row['nom']);
                $this->pdo->prepare('DELETE FROM sessions_admin WHERE id = ?')->execute([(string) $row['session_id']]);
                // Ferme volontairement et journalise (avec durée) les consultations en cours de cet administrateur.
                ConsultationService::fermerOuvertes($this->pdo, 'administrateur_id', $adminId, $ip, 'Déconnexion');
                JournalAdminRepository::ajouter($this->pdo, $adminId, $adminNom, null, null, 'deconnexion', 'Déconnexion super admin', $ip);
            }
        }
        self::effacerCookie();
    }

    private function emailParId(string $adminId): string
    {
        $st = $this->pdo->prepare('SELECT email FROM administrateurs WHERE id = ? LIMIT 1');
        $st->execute([$adminId]);
        $val = $st->fetchColumn();

        return is_string($val) ? $val : '';
    }
}
