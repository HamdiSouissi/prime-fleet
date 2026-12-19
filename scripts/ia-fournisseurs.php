<?php
declare(strict_types=1);

/**
 * Suivi des fournisseurs d'IA gratuits utilisés pour lire les factures. Ligne de commande uniquement.
 *   php scripts/ia-fournisseurs.php                 état : ordre, autorisation, clé, pause, lectures des dernières 24 h
 *   php scripts/ia-fournisseurs.php --tester        envoie une petite facture texte de test à chaque fournisseur utilisable
 *   php scripts/ia-fournisseurs.php --reprendre=nom lève la pause d'un fournisseur (ex. après avoir changé sa clé)
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

$config = require __DIR__ . '/../src/bootstrap.php';

use PrimeFleet\Repositories\IaFournisseursRepository;
use PrimeFleet\Services\Ia\CatalogueIa;
use PrimeFleet\Services\Ia\ClientVisionIa;
use PrimeFleet\Services\Ia\IaIndisponibleException;
use PrimeFleet\Support\Database;

$pdo = Database::get($config);
$ia = is_array($config['ia'] ?? null) ? $config['ia'] : [];
$etat = new IaFournisseursRepository($pdo);
$client = new ClientVisionIa($pdo, $ia);

foreach (array_slice($argv, 1) as $arg) {
    if (preg_match('/^--reprendre=([a-z]+)$/', $arg, $m) === 1) {
        if (!isset(CatalogueIa::FOURNISSEURS[$m[1]])) {
            fwrite(STDERR, "Fournisseur inconnu : {$m[1]}\n");
            exit(1);
        }
        $etat->reprendre($m[1]);
        echo "Pause levée pour {$m[1]}.\n";
        exit(0);
    }
    if ($arg === '--tester') {
        $texte = "STATION TOTAL ENERGIES PARIS 15\nDate : 12/12/2026\nGazole 42,50 L x 1,749\nTOTAL TTC 74,33 EUR\nDont TVA 20% 12,39 EUR";
        $code = 0;
        foreach ($client->fournisseursUtilisables() as $f) {
            $seul = new ClientVisionIa($pdo, array_merge($ia, ['ordre' => [$f['id']]]));
            $debut = microtime(true);
            try {
                $r = $seul->lire('Lis cette facture de carburant.', $texte, null, null, static fn (array $d): bool => isset($d['montant_ttc']));
                $ok = $r !== null && $r['exploitable'];
                printf("%-11s %s (%s, %.1f s)\n", $f['id'], $ok ? 'OK montant ' . json_encode($r['donnees']['montant_ttc']) : 'répond mais lecture vide', $r['modele'] ?? '-', microtime(true) - $debut);
                $code = $ok ? $code : 1;
            } catch (IaIndisponibleException $e) {
                printf("%-11s ÉCHEC : %s (voir le journal PHP)\n", $f['id'], $e->tousEnPause ? 'en pause' : 'indisponible');
                $code = 1;
            }
        }
        exit($code);
    }
}

$etats = $etat->etats();
echo "Fournisseurs d'IA pour la lecture des factures (ordre de bascule) :\n";
foreach ($client->bilan() as $b) {
    $e = $etats[$b['id']] ?? null;
    $pause = $e !== null && $e['pause_jusqu_au'] !== null && strtotime($e['pause_jusqu_au']) > time()
        ? 'EN PAUSE jusqu\'au ' . $e['pause_jusqu_au'] . ' (' . $e['motif'] . ')' : '';
    $statut = $b['probleme'] !== null ? 'inactif : ' . $b['probleme'] : ($pause !== '' ? $pause : 'prêt');
    printf(
        "%s %-11s %-34s %s%s\n",
        $b['rang'] !== null ? str_pad((string) $b['rang'], 2, ' ', STR_PAD_LEFT) . '.' : ' - ',
        $b['id'],
        $statut,
        $b['entraine'] ? '[!] ' : '',
        implode(', ', $b['modeles'])
    );
}
echo "[!] = le palier gratuit peut réutiliser les factures envoyées ou l'interdit dans l'EEE : à n'autoriser qu'en connaissance de cause.\n";
$bilan = $etat->bilan24h();
if ($bilan !== []) {
    echo "\nLectures des dernières 24 h :\n";
    foreach ($bilan as $l) {
        printf("  %-11s %-17s %d\n", $l['fournisseur'], $l['resultat'], $l['nombre']);
    }
}
