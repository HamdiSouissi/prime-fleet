<?php
declare(strict_types=1);

use PrimeFleet\Http\Response;
use PrimeFleet\Support\CarteModules;

require __DIR__ . '/../../src/bootstrap.php';

$adminAssetVersion = '5';
$carteModules = CarteModules::json('/assets/js/admin', $adminAssetVersion);
Response::applySecurityHeaders($carteModules);
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

$e = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$v = rawurlencode($adminAssetVersion);
?>
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Prime Fleet Administration</title>
  <link rel="icon" href="/assets/brand/favicon.svg?v=<?= $v ?>" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/css/admin.css?v=<?= $v ?>">
</head>
<body class="pfa-body">
  <div id="pfa-app"></div>
  <script type="importmap"><?= $carteModules ?></script>
  <script type="module" src="/assets/js/admin/app.js?v=<?= $v ?>"></script>
</body>
</html>
