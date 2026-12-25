<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Response;
use PrimeFleet\Services\AuthService;

require __DIR__ . '/../src/bootstrap.php';

Response::applySecurityHeaders();

$assetVersion = '37';
// Simple indice d'affichage : la session est toujours vérifiée par l'API.
$rapide = isset($_COOKIE[AuthService::nomCookie()]);
$e = static fn (string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$v = rawurlencode($assetVersion);
?>
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#8FB4DE">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="Prime Fleet">
  <meta name="pf-asset-version" content="<?= $e($assetVersion) ?>">
  <title>Prime Fleet</title>
  <link rel="manifest" href="/manifest.json">
  <link rel="icon" href="/assets/brand/favicon.svg?v=<?= $v ?>" type="image/svg+xml">
  <link rel="icon" href="/assets/icons/favicon-32.png?v=<?= $v ?>" sizes="32x32" type="image/png">
  <link rel="icon" href="/assets/icons/favicon-16.png?v=<?= $v ?>" sizes="16x16" type="image/png">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon-180.png?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/tokens.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/desktop.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/mobile.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/echeances.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/couts.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/conducteur.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/sinistres.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/commercialisation.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/accueil-v2.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/composants.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/mac.css?v=<?= $v ?>">
  <link rel="stylesheet" href="/assets/css/utilitaires.css?v=<?= $v ?>">
</head>
<body>
  <div id="app" data-cgu="<?= $e((string) Config::get('abonnement.url_cgu', '')) ?>" data-confidentialite="<?= $e((string) Config::get('abonnement.url_confidentialite', '')) ?>"></div>
<?php require __DIR__ . '/../src/Vues/chargement.php'; ?>
  <script type="module" src="/assets/js/app.js?v=<?= $v ?>"></script>
</body>
</html>
