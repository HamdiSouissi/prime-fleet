<?php
declare(strict_types=1);

/**
 * Outil en ligne de commande pour gérer l'accès super admin (/admin/).
 *
 * Usage :
 *   php scripts/super-admin.php --cle            Génère une nouvelle clé admin.cle_secrets
 *   php scripts/super-admin.php --creer          Crée un compte super admin (saisie interactive)
 *   php scripts/super-admin.php --reinitialiser  Réinitialise mot de passe, TOTP et codes de secours
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Admin\Coffre;
use PrimeFleet\Admin\JournalAdminRepository;
use PrimeFleet\Admin\Totp;
use PrimeFleet\Config;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Support\Database;

$args = array_slice($argv, 1);
$mode = null;
foreach (['--cle', '--creer', '--reinitialiser'] as $opt) {
    if (in_array($opt, $args, true)) {
        $mode = $opt;
        break;
    }
}

if ($mode === null) {
    fwrite(STDERR, "Usage : php scripts/super-admin.php --cle | --creer | --reinitialiser\n");
    exit(1);
}

if ($mode === '--cle') {
    $cle = base64_encode(random_bytes(32));
    echo "Ajoutez cette ligne dans le bloc 'admin' de config/config.php :\n\n";
    echo "    'cle_secrets' => '{$cle}',\n\n";
    echo "Conservez cette clé en lieu sûr. Si elle change, les secrets TOTP existants devront être réinitialisés.\n";
    exit(0);
}

if (!Coffre::estConfigure()) {
    fwrite(STDERR, "Erreur : admin.cle_secrets est absente ou invalide dans config/config.php.\n");
    fwrite(STDERR, "Lancez d'abord : php scripts/super-admin.php --cle\n");
    exit(1);
}

$lireLigne = static function (string $invite): string {
    echo $invite;
    $ligne = fgets(STDIN);

    return $ligne === false ? '' : trim($ligne);
};

$lireMotDePasse = static function (string $invite): string {
    if (DIRECTORY_SEPARATOR === '\\') {
        echo $invite;
        $ps = 'powershell -NoProfile -Command "$p = Read-Host -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p))"';
        $val = @shell_exec($ps);
        echo "\n";
        if (is_string($val)) {
            return rtrim($val, "\r\n");
        }
        $ligne = fgets(STDIN);

        return $ligne === false ? '' : rtrim($ligne, "\r\n");
    }
    echo $invite;
    @shell_exec('stty -echo');
    $ligne = fgets(STDIN);
    @shell_exec('stty echo');
    echo "\n";

    return $ligne === false ? '' : rtrim($ligne, "\r\n");
};

$genererCodesSecours = static function (int $nombre = 10): array {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $codes = [];
    for ($i = 0; $i < $nombre; $i++) {
        $brut = '';
        for ($j = 0; $j < 8; $j++) {
            $brut .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }
        $codes[] = [
            'brut' => $brut,
            'affiche' => substr($brut, 0, 4) . '-' . substr($brut, 4, 4),
        ];
    }

    return $codes;
};

$pdo = Database::get(Config::all());

if ($mode === '--creer') {
    $email = mb_strtolower($lireLigne('Adresse e-mail : '), 'UTF-8');
    if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        fwrite(STDERR, "Adresse e-mail invalide.\n");
        exit(1);
    }
    $prenom = $lireLigne('Prénom : ');
    $nom = $lireLigne('Nom : ');
    if ($prenom === '' || $nom === '') {
        fwrite(STDERR, "Prénom et nom requis.\n");
        exit(1);
    }
    $mdp = $lireMotDePasse('Mot de passe (12 caractères minimum) : ');
    if (mb_strlen($mdp, 'UTF-8') < 12) {
        fwrite(STDERR, "Le mot de passe doit contenir au moins 12 caractères.\n");
        exit(1);
    }
    $mdpConfirm = $lireMotDePasse('Confirmer le mot de passe : ');
    if (!hash_equals($mdp, $mdpConfirm)) {
        fwrite(STDERR, "Les mots de passe ne correspondent pas.\n");
        exit(1);
    }

    $secret = Totp::genererSecret();
    $secretChiffre = Coffre::chiffrer($secret);
    $codes = $genererCodesSecours(10);
    $adminId = Repository::uuid();
    $hash = password_hash($mdp, PASSWORD_DEFAULT);

    try {
        Repository::enTransaction($pdo, static function () use ($pdo, $adminId, $email, $prenom, $nom, $hash, $secretChiffre, $codes): void {
            $pdo->prepare(
                'INSERT INTO administrateurs (id, email, prenom, nom, password_hash, totp_secret_chiffre, actif)
                 VALUES (?, ?, ?, ?, ?, ?, 1)'
            )->execute([$adminId, $email, $prenom, $nom, $hash, $secretChiffre]);

            $insCode = $pdo->prepare(
                'INSERT INTO administrateurs_codes_secours (id, administrateur_id, code_hash) VALUES (?, ?, ?)'
            );
            foreach ($codes as $c) {
                $insCode->execute([Repository::uuid(), $adminId, password_hash($c['brut'], PASSWORD_DEFAULT)]);
            }

            JournalAdminRepository::ajouter($pdo, $adminId, trim($prenom . ' ' . $nom), null, null, 'admin_cree', 'Création CLI du compte super admin', 'cli');
        });
    } catch (\PDOException $e) {
        if ((string) $e->getCode() === '23000') {
            fwrite(STDERR, "Un administrateur avec cette adresse e-mail existe déjà.\n");
            exit(1);
        }
        throw $e;
    }

    echo "\nCompte super admin créé. NOTEZ CES INFORMATIONS MAINTENANT (affichées une seule fois) :\n\n";
    echo "Clé TOTP : {$secret}\n";
    echo 'URI otpauth : ' . Totp::otpauthUri($email, $secret) . "\n\n";
    echo "Codes de secours (usage unique) :\n";
    foreach ($codes as $c) {
        echo '  ' . $c['affiche'] . "\n";
    }
    echo "\n";
    exit(0);
}

// Mode --reinitialiser
$email = mb_strtolower($lireLigne('Adresse e-mail du compte à réinitialiser : '), 'UTF-8');
$stmt = $pdo->prepare('SELECT id, prenom, nom FROM administrateurs WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$admin = $stmt->fetch(\PDO::FETCH_ASSOC);
if ($admin === false) {
    fwrite(STDERR, "Aucun compte administrateur trouvé pour cette adresse.\n");
    exit(1);
}

$mdp = $lireMotDePasse('Nouveau mot de passe (12 caractères minimum) : ');
if (mb_strlen($mdp, 'UTF-8') < 12) {
    fwrite(STDERR, "Le mot de passe doit contenir au moins 12 caractères.\n");
    exit(1);
}
$mdpConfirm = $lireMotDePasse('Confirmer le mot de passe : ');
if (!hash_equals($mdp, $mdpConfirm)) {
    fwrite(STDERR, "Les mots de passe ne correspondent pas.\n");
    exit(1);
}

$adminId = (string) $admin['id'];
$adminNom = trim((string) $admin['prenom'] . ' ' . (string) $admin['nom']);
$secret = Totp::genererSecret();
$secretChiffre = Coffre::chiffrer($secret);
$codes = $genererCodesSecours(10);
$hash = password_hash($mdp, PASSWORD_DEFAULT);

Repository::enTransaction($pdo, static function () use ($pdo, $adminId, $adminNom, $hash, $secretChiffre, $codes): void {
    $pdo->prepare(
        'UPDATE administrateurs SET password_hash = ?, totp_secret_chiffre = ?, totp_dernier_pas = NULL, actif = 1 WHERE id = ?'
    )->execute([$hash, $secretChiffre, $adminId]);

    $pdo->prepare('DELETE FROM administrateurs_codes_secours WHERE administrateur_id = ?')->execute([$adminId]);
    $insCode = $pdo->prepare(
        'INSERT INTO administrateurs_codes_secours (id, administrateur_id, code_hash) VALUES (?, ?, ?)'
    );
    foreach ($codes as $c) {
        $insCode->execute([Repository::uuid(), $adminId, password_hash($c['brut'], PASSWORD_DEFAULT)]);
    }

    $pdo->prepare('DELETE FROM sessions_admin WHERE administrateur_id = ?')->execute([$adminId]);
    $pdo->prepare('UPDATE consultations_admin SET terminee_le = NOW() WHERE administrateur_id = ? AND terminee_le IS NULL')->execute([$adminId]);

    JournalAdminRepository::ajouter($pdo, $adminId, $adminNom, null, null, 'admin_reinitialise', 'Réinitialisation CLI de l’accès super admin', 'cli');
});

echo "\nAccès super admin réinitialisé. NOTEZ CES INFORMATIONS MAINTENANT (affichées une seule fois) :\n\n";
echo "Clé TOTP : {$secret}\n";
echo 'URI otpauth : ' . Totp::otpauthUri($email, $secret) . "\n\n";
echo "Codes de secours (usage unique) :\n";
foreach ($codes as $c) {
    echo '  ' . $c['affiche'] . "\n";
}
echo "\n";
exit(0);
