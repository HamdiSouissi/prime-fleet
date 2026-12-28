<?php
declare(strict_types=1);

/**
 * Contrôle du serveur après un déploiement. N'affiche jamais de clé ni de mot de passe.
 *
 * Usage : php scripts/check-server.php [--url=https://adresse-de-l-application]
 * La dernière ligne est « Tout est OK » (lue par le déploiement) ou le nombre de points à corriger.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Config;
use PrimeFleet\Support\Database;

$url = '';
foreach (array_slice($argv, 1) as $arg) {
    if (str_starts_with($arg, '--url=')) {
        $url = rtrim(substr($arg, 6), '/');
    }
}

$echecs = 0;
$point = static function (string $libelle, bool $ok, string $aide = '') use (&$echecs): void {
    printf("%-9s %s%s\n", $ok ? 'OK' : 'ÉCHEC', $libelle, $ok || $aide === '' ? '' : ' : ' . $aide);
    $echecs += $ok ? 0 : 1;
};
$avis = static function (string $libelle, bool $rempli): void {
    printf("%-9s %s\n", $rempli ? 'OK' : 'À REMPLIR', $libelle);
};
$racine = dirname(__DIR__);

$point('PHP ' . PHP_VERSION, PHP_VERSION_ID >= 80300, '8.3 minimum');
foreach (['pdo_mysql', 'curl', 'mbstring', 'openssl', 'fileinfo', 'gd', 'zip', 'zlib'] as $extension) {
    $point("Extension {$extension}", extension_loaded($extension), 'absente');
}

$point('config/config.php présent', is_file($racine . '/config/config.php') || getenv('PRIME_FLEET_CONFIG') !== false, 'à créer depuis config.example.php');
$publique = rtrim((string) Config::get('app.public_url', ''), '/');
$point('app.env = prod', Config::get('app.env') === 'prod', 'mettre « prod »');
$point('app.public_url en HTTPS', str_starts_with($publique, 'https://'), 'adresse publique manquante');
$point('app.allowed_origins contient cette adresse', in_array($publique, (array) Config::get('app.allowed_origins', []), true), 'à ajouter');

foreach (['logs', 'cache', 'uploads', 'mail'] as $dossier) {
    $chemin = $racine . '/storage/' . $dossier;
    if (!is_dir($chemin)) {
        @mkdir($chemin, 0750, true);
    }
    $point("storage/{$dossier} accessible en écriture", is_dir($chemin) && is_writable($chemin), 'droits à corriger');
}

try {
    $pdo = Database::get(Config::all());
    $point('Connexion à la base', true);
    $faites = $pdo->query('SELECT version FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);
    $manquantes = array_filter(
        glob($racine . '/database/migrations/*.sql') ?: [],
        static fn (string $f): bool => !in_array(basename($f), $faites, true) && !in_array(basename($f, '.sql'), $faites, true)
    );
    $point('Migrations appliquées', $manquantes === [], count($manquantes) . ' manquante(s), lancer scripts/migrate.php');
} catch (Throwable) {
    $point('Connexion à la base', false, 'vérifier le bloc db de la configuration');
}

// Réglages attendus avant d'ouvrir au public : signalés sans faire échouer le déploiement.
$avis('E-mail réel (mail.driver différent de « log »)', (string) Config::get('mail.driver', 'log') !== 'log');
$avis('Clé secrète Stripe', (string) Config::get('abonnement.stripe.secret_key', '') !== '');
$avis('Signature du webhook Stripe', (string) Config::get('abonnement.stripe.webhook_secret', '') !== '');
$cleAdminRaw = base64_decode((string) Config::get('admin.cle_secrets', ''), true);
$avis('Clé de chiffrement super admin (admin.cle_secrets)', is_string($cleAdminRaw) && strlen($cleAdminRaw) === 32);

if ($url !== '') {
    $statut = static function (string $adresse): int {
        $c = curl_init($adresse);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15]);
        curl_exec($c);

        return (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    };
    $point('La page d’accueil répond', $statut($url . '/') === 200, 'vérifier le domaine et le dossier /public');
    foreach (['/config/config.php', '/src/bootstrap.php', '/storage/logs/'] as $interdit) {
        $point("{$interdit} non servi", in_array($statut($url . $interdit), [403, 404], true), 'le domaine doit pointer sur public/');
    }
}

echo $echecs === 0 ? "Tout est OK\n" : "{$echecs} point(s) à corriger\n";
exit($echecs === 0 ? 0 : 1);
