<?php
declare(strict_types=1);

use PrimeFleet\Http\Response;

require __DIR__ . '/../src/bootstrap.php';

Response::applySecurityHeaders();

$assetVersion = '1';
$e = static fn (string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0A0A0A">
  <title>Prime Fleet</title>
  <meta name="pf-asset-version" content="<?= $e($assetVersion) ?>">
</head>
<body>
  <div id="app"></div>
</body>
</html>
