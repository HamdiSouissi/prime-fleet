<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use DomainException;
use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Repositories\ConfirmationsEmailRepository;
use PrimeFleet\Repositories\DemandesMotDePasseRepository;
use PrimeFleet\Repositories\EntreprisesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\SessionsRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Security\LoginThrottle;
use PrimeFleet\Security\AdresseNonConfirmeeException;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\TooManyAttemptsException;
use PrimeFleet\Security\Validator;
use PrimeFleet\Support\PurgeService;

/**
 * Authentification, inscription libre, sessions glissantes et jeton CSRF.
 * Seul le hash SHA-256 du jeton de session est stocké en base.
 */
final class AuthService
{
    public const DUREE_JOURS_DEFAUT = 30;
    public const DUREE_COURTE_HEURES_DEFAUT = 12;
    public const MDP_MAX_OCTETS = 72;
    private const LIENS_MDP_PAR_HEURE = 5;
    private const INSCRIPTIONS_PAR_JOUR = 10;

    /** Hash bcrypt factice (comparaison en temps constant quand l'e-mail est absent). */
    private const HASH_FACTICE = '$2y$10$iQ0pO7.yqOp5DESReVh4..AmD6BRM8LZxZNWRc3WqWcKO3pkPpaLW';

    private readonly LoginThrottle $throttle;

    public function __construct(
        private readonly \PDO $pdo,
        private readonly string $userAgent = ''
    ) {
        $this->throttle = new LoginThrottle($pdo);
    }

    public static function nomCookie(): string
    {
        $nom = (string) Config::get('session.cookie', 'pf_session');

        return $nom !== '' ? $nom : 'pf_session';
    }

    public static function dureeJours(): int
    {
        $jours = (int) Config::get('session.duree_jours', self::DUREE_JOURS_DEFAUT);

        return $jours > 0 ? $jours : self::DUREE_JOURS_DEFAUT;
    }

    public static function dureeCourteHeures(): int
    {
        $heures = (int) Config::get('session.duree_courte_heures', self::DUREE_COURTE_HEURES_DEFAUT);

        return $heures > 0 ? $heures : self::DUREE_COURTE_HEURES_DEFAUT;
    }

    public static function hashToken(string $token): string
    {
        return hash('sha256', $token);
    }

    /**
     * Inscription libre d'une entreprise et de son premier gestionnaire dans une seule transaction.
     * Aucune session n'est ouverte : l'adresse doit d'abord être confirmée par le lien envoyé.
     *
     * @return array{jeton: string, utilisateur: array<string, mixed>, entreprise: array<string, mixed>}|null
     *         null : l'adresse a déjà un compte, rien n'est créé.
     */
    public function signup(
        string $nomEntreprise,
        string $prenom,
        string $nom,
        string $email,
        string $password,
        string $ip
    ): ?array {
        // Plafond d'espaces ouverts par adresse IP sur 24 heures (contre les inscriptions en série).
        $plafond = (int) Config::get('rate_limit.auth.signup_jour', self::INSCRIPTIONS_PAR_JOUR);
        if (JournalAuditRepository::compterInscriptions($this->pdo, $ip) >= $plafond) {
            throw new TooManyAttemptsException('Trop de tentatives. Réessayez demain.', 86400);
        }

        $normalizedEmail = mb_strtolower(trim($email), 'UTF-8');
        // Calculé dans les deux cas : la durée de réponse ne dit pas si l'adresse existe.
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        if (UtilisateursRepository::emailExiste($this->pdo, $normalizedEmail)) {
            // Compte dans le plafond d'inscriptions, pour que l'essai d'adresses reste lent.
            JournalAuditRepository::enregistrerHorsSession($this->pdo, null, null, 'inscription', null, null, $ip);

            return null;
        }

        try {
            return Repository::enTransaction($this->pdo, function () use (
                $nomEntreprise,
                $prenom,
                $nom,
                $normalizedEmail,
                $passwordHash,
                $ip
            ): array {
                $entreprise = EntreprisesRepository::creer($this->pdo, $nomEntreprise);
                $entrepriseId = (string) $entreprise['id'];

                $users = new UtilisateursRepository($this->pdo, $entrepriseId);
                $user = $users->create(
                    Roles::GESTIONNAIRE,
                    $prenom,
                    $nom,
                    $normalizedEmail,
                    $passwordHash,
                    false,
                    null
                );

                $jeton = bin2hex(random_bytes(32));
                (new ConfirmationsEmailRepository($this->pdo, $entrepriseId))
                    ->creer((string) $user['id'], self::hashToken($jeton));

                $audit = new JournalAuditRepository($this->pdo, $entrepriseId);
                $audit->enregistrer((string) $user['id'], 'inscription', 'entreprise', $entrepriseId, $ip);

                return [
                    'jeton' => $jeton,
                    'utilisateur' => self::formaterUtilisateur($user),
                    'entreprise' => self::formaterEntreprise($entreprise),
                ];
            });
        } catch (\PDOException $error) {
            if ($error->getCode() === '23000') {
                throw new DomainException('Impossible de finaliser l’inscription avec ces informations.');
            }
            throw $error;
        }
    }

    /**
     * Établit une nouvelle session après vérification des identifiants.
     *
     * @return array{token: string, csrf: string, utilisateur: array<string, mixed>, entreprise: array<string, mixed>}
     */
    public function login(string $email, string $password, string $ip, bool $resterConnecte = true): array
    {
        $normalizedEmail = mb_strtolower(trim($email), 'UTF-8');
        $this->throttle->verifier($normalizedEmail, $ip);

        $statement = $this->pdo->prepare(
            'SELECT
                u.id,
                u.entreprise_id,
                u.role,
                u.prenom,
                u.nom,
                u.email,
                u.telephone,
                u.password_hash,
                u.doit_changer_mdp,
                u.actif,
                e.nom AS entreprise_nom,
                e.siret AS entreprise_siret,
                e.pays AS entreprise_pays,
                e.langue AS entreprise_langue,
                e.fuseau AS entreprise_fuseau,
                e.statut AS entreprise_statut
             FROM utilisateurs u
             INNER JOIN entreprises e ON e.id = u.entreprise_id
             WHERE u.email = ?
             LIMIT 1'
        );
        $statement->execute([$normalizedEmail]);
        $row = $statement->fetch(\PDO::FETCH_ASSOC);

        $hash = is_array($row) ? (string) $row['password_hash'] : self::HASH_FACTICE;
        // Un mot de passe temporaire est affiché par groupes de 4 caractères : on ignore les espaces saisis ou copiés
        // (il n'en contient jamais). Une seule vérification dans tous les cas, donc aucun écart de durée.
        if (is_array($row) && (int) $row['doit_changer_mdp'] === 1) {
            $password = (string) preg_replace('/\s+/u', '', $password);
        }
        $motDePasseOk = strlen($password) <= self::MDP_MAX_OCTETS && password_verify($password, $hash);

        $compteValide = is_array($row)
            && $motDePasseOk
            && (int) $row['actif'] === 1
            && (string) $row['entreprise_statut'] === 'active';

        if (!$compteValide) {
            $this->throttle->enregistrer($normalizedEmail, $ip, false);
            JournalAuditRepository::enregistrerHorsSession(
                $this->pdo,
                is_array($row) ? (string) $row['entreprise_id'] : null,
                is_array($row) ? (string) $row['id'] : null,
                'connexion_echec',
                'utilisateur',
                is_array($row) ? (string) $row['id'] : null,
                $ip
            );
            throw new DomainException('E-mail ou mot de passe incorrect.');
        }

        $this->throttle->enregistrer($normalizedEmail, $ip, true);

        $entrepriseId = (string) $row['entreprise_id'];
        $userId = (string) $row['id'];

        if ((new ConfirmationsEmailRepository($this->pdo, $entrepriseId))->enAttente($userId)) {
            throw new AdresseNonConfirmeeException($row);
        }

        if (password_needs_rehash((string) $row['password_hash'], PASSWORD_DEFAULT)) {
            $users = new UtilisateursRepository($this->pdo, $entrepriseId);
            $users->updatePassword($userId, password_hash($password, PASSWORD_DEFAULT), (bool) $row['doit_changer_mdp']);
        }

        $token = bin2hex(random_bytes(32));
        $csrf = bin2hex(random_bytes(32));
        $sessions = new SessionsRepository($this->pdo, $entrepriseId);

        if ($resterConnecte) {
            $sessions->create(self::hashToken($token), $userId, $csrf, self::dureeJours(), $this->userAgent);
        } else {
            $sessions->createHeures(
                self::hashToken($token),
                $userId,
                $csrf,
                self::dureeCourteHeures(),
                $this->userAgent
            );
        }

        $this->pdo->prepare('UPDATE utilisateurs SET derniere_connexion = NOW() WHERE entreprise_id = ? AND id = ?')
            ->execute([$entrepriseId, $userId]);

        $audit = new JournalAuditRepository($this->pdo, $entrepriseId);
        $audit->enregistrer($userId, 'connexion', 'utilisateur', $userId, $ip);

        // Nettoyage occasionnel des données techniques expirées (1 connexion sur 50).
        if (random_int(1, 50) === 1) {
            try {
                PurgeService::purgerBase($this->pdo, 24);
                PurgeService::purgerRateLimit(dirname(__DIR__, 2) . '/storage/cache/rate-limit', 3600);
            } catch (\Throwable) {
                // La purge ne doit jamais bloquer une connexion.
            }
        }

        return [
            'token' => $token,
            'csrf' => $csrf,
            'utilisateur' => self::formaterUtilisateur($row),
            'entreprise' => [
                'id' => $entrepriseId,
                'nom' => (string) $row['entreprise_nom'],
                'siret' => $row['entreprise_siret'] ?? null,
                'pays' => (string) $row['entreprise_pays'],
                'langue' => (string) $row['entreprise_langue'],
                'fuseau' => (string) $row['entreprise_fuseau'],
                'statut' => (string) $row['entreprise_statut'],
            ],
        ];
    }

    /**
     * Résout une session à partir du jeton de cookie brut.
     *
     * @return array<string, mixed>|null
     */
    public function resoudre(?string $token): ?array
    {
        if ($token === null || strlen($token) !== 64 || !ctype_xdigit($token)) {
            return null;
        }

        $tokenHash = self::hashToken($token);
        $row = SessionsRepository::findActiveByTokenHash($this->pdo, $tokenHash);
        if ($row === null) {
            return null;
        }

        $persistante = (int) ($row['persistante'] ?? 1) === 1;
        $refreshCookie = false;
        $lastActivity = strtotime((string) $row['derniere_activite']);
        if ($lastActivity === false || (time() - $lastActivity) >= 3600) {
            $sessions = new SessionsRepository($this->pdo, (string) $row['entreprise_id']);
            if ($persistante) {
                $sessions->touch((string) $row['session_id'], self::dureeJours());
                $refreshCookie = true;
            } else {
                $sessions->touchHeures((string) $row['session_id'], self::dureeCourteHeures());
            }
        }

        return [
            'id' => (string) $row['session_id'],
            'token' => $token,
            'tokenHash' => $tokenHash,
            'csrf' => (string) $row['csrf_token'],
            'persistante' => $persistante,
            'refreshCookie' => $refreshCookie,
            'utilisateur' => [
                'id' => (string) $row['user_id'],
                'entrepriseId' => (string) $row['entreprise_id'],
                'role' => (string) $row['role'],
                'prenom' => (string) $row['prenom'],
                'nom' => (string) $row['nom'],
                'email' => (string) $row['email'],
                'telephone' => $row['telephone'] ?? null,
                'doitChangerMdp' => (int) $row['doit_changer_mdp'] === 1,
                'actif' => true,
            ],
            'entreprise' => [
                'id' => (string) $row['entreprise_id'],
                'nom' => (string) $row['entreprise_nom'],
                'siret' => $row['entreprise_siret'] ?? null,
                'pays' => (string) $row['entreprise_pays'],
                'langue' => (string) $row['entreprise_langue'],
                'fuseau' => (string) $row['entreprise_fuseau'],
                'statut' => (string) $row['entreprise_statut'],
            ],
        ];
    }

    /**
     * Change le mot de passe, révoque toutes les autres sessions et fait tourner le jeton courant.
     *
     * @param array<string, mixed> $session
     * @return array{token: string, csrf: string, persistante: bool}
     */
    public function changerMotDePasse(array $session, string $ancienMdp, string $nouveauMdp, string $ip): array
    {
        $entrepriseId = (string) $session['utilisateur']['entrepriseId'];
        $userId = (string) $session['utilisateur']['id'];
        $persistante = !empty($session['persistante']);

        $statement = $this->pdo->prepare(
            'SELECT password_hash FROM utilisateurs WHERE entreprise_id = ? AND id = ? LIMIT 1'
        );
        $statement->execute([$entrepriseId, $userId]);
        $currentHash = $statement->fetchColumn();

        if (!is_string($currentHash)
            || strlen($ancienMdp) > self::MDP_MAX_OCTETS
            || !password_verify($ancienMdp, $currentHash)
        ) {
            throw new DomainException('Le mot de passe actuel est incorrect.');
        }

        Validator::password($nouveauMdp);
        if (hash_equals($ancienMdp, $nouveauMdp)) {
            throw new DomainException('Le nouveau mot de passe doit être différent de l’ancien.');
        }

        $newHash = password_hash($nouveauMdp, PASSWORD_DEFAULT);
        $newToken = bin2hex(random_bytes(32));
        $newCsrf = bin2hex(random_bytes(32));

        Repository::enTransaction($this->pdo, function () use (
            $entrepriseId,
            $userId,
            $newHash,
            $session,
            $newToken,
            $newCsrf,
            $persistante,
            $ip
        ): void {
            $users = new UtilisateursRepository($this->pdo, $entrepriseId);
            $users->updatePassword($userId, $newHash, false);

            $sessions = new SessionsRepository($this->pdo, $entrepriseId);
            $sessions->deleteOtherForUser($userId, (string) $session['tokenHash']);
            $sessions->rotateToken(
                (string) $session['id'],
                self::hashToken($newToken),
                $newCsrf,
                $persistante,
                self::dureeJours(),
                self::dureeCourteHeures()
            );

            $audit = new JournalAuditRepository($this->pdo, $entrepriseId);
            $audit->enregistrer($userId, 'changement_mot_de_passe', 'utilisateur', $userId, $ip);
        });

        return [
            'token' => $newToken,
            'csrf' => $newCsrf,
            'persistante' => $persistante,
        ];
    }

    /** Envoie le lien de confirmation d'adresse (même gabarit que l'e-mail 280). */
    public function envoyerConfirmation(
        string $email,
        string $prenom,
        string $nomEntreprise,
        string $jeton,
        string $adresseApplication,
        MailerService $mailer
    ): void {
        if ($adresseApplication === '') {
            return;
        }

        // Le jeton est placé après « # » : il n'apparaît ni dans les journaux du serveur ni dans l'en-tête Referer.
        $bouton = ['texte' => 'Confirmer mon adresse', 'lien' => $adresseApplication . '/#confirmer-adresse=' . $jeton];
        $titre = 'Confirmez votre adresse e-mail';
        $message = 'Bonjour ' . $prenom . ', confirmez votre adresse pour ouvrir votre espace Prime Fleet. Le lien est valable 1 heure et ne sert qu’une fois.';
        $note = 'Vous n’avez rien demandé ? Ignorez cet e-mail.';
        $pied = $nomEntreprise . '. Vous recevez cet e-mail parce qu’un espace a été créé avec votre adresse.';
        [$texte, $html] = ModeleEmail::composer(['titre' => $titre, 'message' => $message, 'bouton' => $bouton, 'note' => $note, 'pied' => $pied]);
        $mailer->envoyer($email, $titre, $texte, $html);
    }

    /**
     * Nouveau lien pour un compte en attente (connexion avec le bon mot de passe).
     *
     * @param array<string, mixed> $compte
     */
    public function renvoyerConfirmation(array $compte, string $adresseApplication, MailerService $mailer): void
    {
        $jeton = bin2hex(random_bytes(32));
        $confirmations = new ConfirmationsEmailRepository($this->pdo, (string) $compte['entreprise_id']);
        if ($confirmations->renouveler((string) $compte['id'], self::hashToken($jeton))) {
            $this->envoyerConfirmation(
                (string) $compte['email'],
                (string) $compte['prenom'],
                (string) $compte['entreprise_nom'],
                $jeton,
                $adresseApplication,
                $mailer
            );
        }
    }

    /** Marque l'adresse comme confirmée et la renvoie. */
    public function confirmerAdresse(string $jeton, string $ip): string
    {
        $compte = strlen($jeton) === 64 && ctype_xdigit($jeton)
            ? ConfirmationsEmailRepository::trouverValide($this->pdo, self::hashToken($jeton))
            : null;
        if ($compte === null) {
            throw new DomainException('Ce lien n’est plus valable. Connectez-vous pour en recevoir un nouveau.');
        }

        $entrepriseId = (string) $compte['entreprise_id'];
        $userId = (string) $compte['id'];
        (new ConfirmationsEmailRepository($this->pdo, $entrepriseId))->confirmer($userId);
        (new JournalAuditRepository($this->pdo, $entrepriseId))
            ->enregistrer($userId, 'adresse_confirmee', 'utilisateur', $userId, $ip);

        return (string) $compte['email'];
    }

    /**
     * Envoie un lien de nouveau mot de passe si le compte existe et est actif (e-mail 280).
     * Ne renvoie rien : l'appelant répond la même chose dans tous les cas.
     */
    public function demanderNouveauMotDePasse(string $email, string $adresseApplication, string $ip, MailerService $mailer): void
    {
        $statement = $this->pdo->prepare(
            "SELECT u.id, u.entreprise_id, u.prenom, u.email, e.nom AS entreprise_nom
             FROM utilisateurs u
             INNER JOIN entreprises e ON e.id = u.entreprise_id
             WHERE u.email = ? AND u.actif = 1 AND e.statut = 'active'
             LIMIT 1"
        );
        $statement->execute([mb_strtolower(trim($email), 'UTF-8')]);
        $compte = $statement->fetch(\PDO::FETCH_ASSOC);
        if (!is_array($compte) || $adresseApplication === '') {
            return;
        }

        $entrepriseId = (string) $compte['entreprise_id'];
        $userId = (string) $compte['id'];
        $demandes = new DemandesMotDePasseRepository($this->pdo, $entrepriseId);
        if ($demandes->compterRecentes($userId) >= self::LIENS_MDP_PAR_HEURE) {
            return;
        }

        $jeton = bin2hex(random_bytes(32));
        $demandes->creer($userId, self::hashToken($jeton));
        (new JournalAuditRepository($this->pdo, $entrepriseId))
            ->enregistrer($userId, 'mot_de_passe_oublie', 'utilisateur', $userId, $ip);

        // Le jeton est placé après « # » : il n'apparaît ni dans les journaux du serveur ni dans l'en-tête Referer.
        $bouton = ['texte' => 'Choisir mon mot de passe', 'lien' => $adresseApplication . '/#nouveau-mot-de-passe=' . $jeton];
        $titre = 'Choisissez un nouveau mot de passe';
        $message = 'Bonjour ' . $compte['prenom'] . ', vous avez demandé un nouveau mot de passe pour Prime Fleet. Le lien est valable 1 heure et ne sert qu’une fois.';
        $note = 'Vous n’avez rien demandé ? Ignorez cet e-mail, votre mot de passe ne change pas.';
        $pied = $compte['entreprise_nom'] . '. Vous recevez cet e-mail parce qu’une demande a été faite avec votre adresse.';
        [$texte, $html] = ModeleEmail::composer(['titre' => $titre, 'message' => $message, 'bouton' => $bouton, 'note' => $note, 'pied' => $pied]);
        $mailer->envoyer((string) $compte['email'], $titre, $texte, $html);
    }

    /** Adresse e-mail du compte lié à un lien encore valable. */
    public function lireLienMotDePasse(string $jeton): string
    {
        return (string) $this->demandeValide($jeton)['email'];
    }

    /** Remplace le mot de passe, ferme toutes les sessions et invalide tous les liens du compte. */
    public function reinitialiserMotDePasse(string $jeton, string $nouveauMdp, string $ip): string
    {
        $this->demandeValide($jeton);
        Validator::password($nouveauMdp);
        $hash = password_hash($nouveauMdp, PASSWORD_DEFAULT);

        return Repository::enTransaction($this->pdo, function () use ($jeton, $hash, $ip): string {
            $compte = $this->demandeValide($jeton, true);
            $entrepriseId = (string) $compte['entreprise_id'];
            $userId = (string) $compte['id'];

            (new UtilisateursRepository($this->pdo, $entrepriseId))->updatePassword($userId, $hash, false);
            (new DemandesMotDePasseRepository($this->pdo, $entrepriseId))->fermerToutes($userId);
            // Débloque un compte qu'un tiers aurait fait bloquer à force d'essais.
            $this->throttle->effacerEchecs((string) $compte['email']);
            // Le lien reçu par e-mail prouve aussi que l'adresse appartient à la personne.
            (new ConfirmationsEmailRepository($this->pdo, $entrepriseId))->confirmer($userId);
            (new SessionsRepository($this->pdo, $entrepriseId))->deleteAllForUser($userId);
            (new JournalAuditRepository($this->pdo, $entrepriseId))
                ->enregistrer($userId, 'mot_de_passe_reinitialise', 'utilisateur', $userId, $ip);

            return (string) $compte['email'];
        });
    }

    /** @return array<string, mixed> */
    private function demandeValide(string $jeton, bool $verrouiller = false): array
    {
        $demande = strlen($jeton) === 64 && ctype_xdigit($jeton)
            ? DemandesMotDePasseRepository::trouverValide($this->pdo, self::hashToken($jeton), $verrouiller)
            : null;
        if ($demande === null) {
            throw new DomainException('Ce lien n’est plus valable. Demandez-en un nouveau.');
        }

        return $demande;
    }

    /** Supprime la session courante en base et écrit l'événement d'audit. */
    public function deconnexion(?string $token, string $ip): void
    {
        if ($token === null || strlen($token) !== 64 || !ctype_xdigit($token)) {
            return;
        }

        $tokenHash = self::hashToken($token);
        $row = SessionsRepository::findActiveByTokenHash($this->pdo, $tokenHash);
        SessionsRepository::deleteByTokenHash($this->pdo, $tokenHash);

        if ($row !== null) {
            $audit = new JournalAuditRepository($this->pdo, (string) $row['entreprise_id']);
            $audit->enregistrer(
                (string) $row['user_id'],
                'deconnexion',
                'utilisateur',
                (string) $row['user_id'],
                $ip
            );
        }
    }

    public static function poserCookie(string $token, bool $persistant = true): void
    {
        $options = [
            'expires' => $persistant ? time() + (self::dureeJours() * 86400) : 0,
            'path' => '/',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ];
        setcookie(self::nomCookie(), $token, $options);
    }

    public static function effacerCookie(): void
    {
        setcookie(self::nomCookie(), '', [
            'expires' => time() - 3600,
            'path' => '/',
            'secure' => Request::estHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    /**
     * Génère un mot de passe temporaire lisible (12 caractères = 3 groupes de 4,
     * sans caractères ambigus, contenant au moins une majuscule, une minuscule et un chiffre).
     */
    public static function genererMotDePasseTemporaire(int $longueur = 12): string
    {
        $maj = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        $min = 'abcdefghijkmnopqrstuvwxyz';
        $num = '23456789';
        $all = $maj . $min . $num;

        $longueur = max(12, $longueur);
        $chars = [
            $maj[random_int(0, strlen($maj) - 1)],
            $min[random_int(0, strlen($min) - 1)],
            $num[random_int(0, strlen($num) - 1)],
        ];
        $maxAll = strlen($all) - 1;
        while (count($chars) < $longueur) {
            $chars[] = $all[random_int(0, $maxAll)];
        }

        // Mélange Fisher-Yates cryptographiquement sûr.
        for ($i = count($chars) - 1; $i > 0; $i--) {
            $j = random_int(0, $i);
            [$chars[$i], $chars[$j]] = [$chars[$j], $chars[$i]];
        }

        return implode('', $chars);
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function formaterUtilisateur(array $row): array
    {
        return [
            'id' => (string) $row['id'],
            'role' => (string) $row['role'],
            'prenom' => (string) $row['prenom'],
            'nom' => (string) $row['nom'],
            'email' => (string) $row['email'],
            'telephone' => $row['telephone'] ?? null,
            'doitChangerMdp' => !empty($row['doit_changer_mdp']),
            'actif' => true,
        ];
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function formaterEntreprise(array $row): array
    {
        return [
            'id' => (string) $row['id'],
            'nom' => (string) $row['nom'],
            'siret' => $row['siret'] ?? null,
            'pays' => (string) ($row['pays'] ?? 'FR'),
            'langue' => (string) ($row['langue'] ?? 'fr'),
            'fuseau' => (string) ($row['fuseau'] ?? 'Europe/Paris'),
            'statut' => (string) ($row['statut'] ?? 'active'),
        ];
    }
}
