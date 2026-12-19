<?php
declare(strict_types=1);

/**
 * Envoi des rappels d'échéances par e-mail. À planifier une fois par jour (ou toutes les 15 minutes :
 * chaque entreprise n'est traitée qu'après l'heure d'envoi qu'elle a choisie, et jamais deux fois).
 *
 * Usage : php scripts/rappels.php [--date=AAAA-MM-JJ] [--heure=HH:MM] [--entreprise=ID]
 * Cron  : 0,15,30,45 * * * * php /chemin/prime-fleet/scripts/rappels.php
 *         (toutes les 15 minutes : l'envoi part dans le quart d'heure qui suit l'heure choisie, jamais deux fois).
 * --date et --heure sont lus comme l'heure locale de chaque entreprise (fuseau de l'entreprise).
 */

use PrimeFleet\Config;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\RappelsService;
use PrimeFleet\Support\Database;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

require __DIR__ . '/../src/bootstrap.php';

$options = getopt('', ['date::', 'heure::', 'entreprise::']);
$date = isset($options['date']) && is_string($options['date']) ? $options['date'] : date('Y-m-d');
$heure = isset($options['heure']) && is_string($options['heure']) ? $options['heure'] : date('H:i');
if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) !== 1 || preg_match('/^\d{2}:\d{2}$/', $heure) !== 1) {
    fwrite(STDERR, "Format attendu : --date=AAAA-MM-JJ --heure=HH:MM\n");
    exit(2);
}
$entreprise = isset($options['entreprise']) && is_string($options['entreprise']) ? $options['entreprise'] : null;

$service = new RappelsService(Database::get(Config::all()), MailerService::depuisConfig());
$stats = $service->envoyerTout(new DateTimeImmutable($date . ' ' . $heure . ':00'), $entreprise, isset($options['date']) || isset($options['heure']));
echo sprintf("Rappels : %d envoyé(s), %d échec(s).\n", $stats['envoyes'], $stats['echecs']);
exit($stats['echecs'] > 0 ? 1 : 0);
