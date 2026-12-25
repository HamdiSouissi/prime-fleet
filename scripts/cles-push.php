<?php
declare(strict_types=1);

/**
 * Crée la paire de clés des notifications (à faire une seule fois) et affiche le bloc à copier dans config/config.php.
 * Rien n'est enregistré. Changer les clés plus tard oblige chaque appareil à accepter de nouveau les notifications.
 *
 * Usage : php scripts/cles-push.php
 */

use PrimeFleet\Services\WebPushService;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

require __DIR__ . '/../src/bootstrap.php';

$cle = WebPushService::nouvelleCle();
if ($cle === null) {
    fwrite(STDERR, "OpenSSL ne peut pas créer de clé sur cette machine.\n");
    exit(1);
}
echo "Copiez ce bloc dans config/config.php. La clé privée ne doit jamais être publiée.\n\n";
echo "    'push' => [\n";
echo "        'cle_publique' => '" . WebPushService::encoder($cle['publique']) . "',\n";
echo "        'cle_privee' => '" . WebPushService::encoder($cle['privee']) . "',\n";
echo "        'contact' => '',\n";
echo "    ],\n";
