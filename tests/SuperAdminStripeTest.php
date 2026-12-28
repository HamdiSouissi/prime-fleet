<?php
declare(strict_types=1);

/**
 * Suite PHP Stripe du super admin avec un faux serveur Stripe local (127.0.0.1:8124).
 *
 * Sécurité :
 * - Copie le projet dans un dossier temporaire HORS du dépôt, SANS config/config.php.
 * - Remplace UNIQUEMENT StripeClient::API_BASE par http://127.0.0.1:8124/v1/.
 * - Vérifie que l'URL est strictement locale avant tout appel, et supprime la copie dans finally.
 * - Cas testés : active, canceled, 404, 500 (sur virement et sur suppression).
 * - Webhooks signés avec un secret de test : ne cassent pas un forfait par virement en cours.
 */
require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

putenv('PRIME_FLEET_CONFIG=' . testConfigPath());
require testProjectRoot() . '/src/bootstrap.php';

use PrimeFleet\Admin\Coffre;
use PrimeFleet\Admin\Totp;
use PrimeFleet\Repositories\Repository;

$portApp = 8118;
$portStripe = 8124;
$baseUrl = 'http://127.0.0.1:' . $portApp;
$fakeStripeUrl = 'http://127.0.0.1:' . $portStripe . '/v1/';
$webhookSecret = 'whsec_test_faux_local_prime_fleet';

$pdo = testPdo();
testResetState($pdo, true);

/** Copie récursive en excluant .git, node_modules, storage, docs, tests/output et config/config.php. */
$copierProjet = static function (string $src, string $dst) use (&$copierProjet): void {
    @mkdir($dst, 0775, true);
    foreach (scandir($src) ?: [] as $item) {
        if ($item === '.' || $item === '..') {
            continue;
        }
        $from = $src . DIRECTORY_SEPARATOR . $item;
        $to = $dst . DIRECTORY_SEPARATOR . $item;
        $rel = str_replace('\\', '/', substr($from, strlen(testProjectRoot()) + 1));

        if ($rel === 'config/config.php' || in_array($rel, ['.git', 'node_modules', 'storage', 'docs', 'tests/output'], true)) {
            continue;
        }
        if (is_dir($from)) {
            $copierProjet($from, $to);
        } else {
            copy($from, $to);
        }
    }
};

$tmp = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pf-stripe-test-' . getmypid();
if (is_dir($tmp)) {
    testRemoveDir($tmp);
}
$etatFile = $tmp . DIRECTORY_SEPARATOR . 'stripe-etat.json';
$journalFile = $tmp . DIRECTORY_SEPARATOR . 'stripe-journal.log';

$serverApp = null;
$serverStripe = null;

try {
    $copierProjet(testProjectRoot(), $tmp);
    @mkdir($tmp . '/storage/cache/rate-limit', 0775, true);
    @mkdir($tmp . '/storage/uploads', 0775, true);
    @mkdir($tmp . '/storage/mail', 0775, true);

    // Garde-fou : aucun config/config.php dans la copie.
    if (file_exists($tmp . '/config/config.php')) {
        throw new RuntimeException('ARRÊT SÉCURITÉ : config/config.php ne doit jamais être copié.');
    }

    // Remplacer UNIQUEMENT API_BASE dans la copie temporaire.
    $stripeClientPath = $tmp . '/src/Services/Stripe/StripeClient.php';
    $original = (string) file_get_contents($stripeClientPath);
    $needle = "private const API_BASE = 'https://api.stripe.com/v1/';";
    if (!str_contains($original, $needle)) {
        throw new RuntimeException('ARRÊT SÉCURITÉ : constante API_BASE introuvable dans StripeClient.php.');
    }
    $patche = str_replace($needle, "private const API_BASE = '{$fakeStripeUrl}';", $original);
    file_put_contents($stripeClientPath, $patche);

    // Garde-fou : relire la constante et exiger un hôte local.
    $relu = (string) file_get_contents($stripeClientPath);
    if (preg_match("/private const API_BASE = '([^']+)'/", $relu, $m) !== 1) {
        throw new RuntimeException('ARRÊT SÉCURITÉ : impossible de relire API_BASE.');
    }
    $host = (string) (parse_url($m[1], PHP_URL_HOST) ?? '');
    if (!in_array($host, ['127.0.0.1', 'localhost'], true)) {
        throw new RuntimeException("ARRÊT SÉCURITÉ : API_BASE non locale ({$m[1]}).");
    }
    check('Copie temporaire sans config/config.php et API_BASE locale', !file_exists($tmp . '/config/config.php') && in_array($host, ['127.0.0.1', 'localhost'], true));

    // Config dédiée dans la copie temporaire (jamais dans le dépôt).
    $cfgTest = require testConfigPath();
    $cfgTest['abonnement'] = [
        'essai_jours' => 14,
        'conservation_jours' => 90,
        'tva_pourcent' => 20,
        'stripe' => [
            'secret_key' => 'sk_test_faux_local_only',
            'webhook_secret' => $webhookSecret,
            'timeout_secondes' => 5,
        ],
    ];
    $cfgTmpPath = $tmp . DIRECTORY_SEPARATOR . 'config-stripe-test.php';
    file_put_contents($cfgTmpPath, "<?php\ndeclare(strict_types=1);\nreturn " . var_export($cfgTest, true) . ";\n");

    $setStripeMode = static function (string $mode) use ($etatFile, $journalFile): void {
        file_put_contents($etatFile, json_encode(['mode' => $mode]));
        @unlink($journalFile);
    };
    $lireRequetesStripe = static function () use ($journalFile): array {
        if (!is_file($journalFile)) {
            return [];
        }

        return array_values(array_filter(array_map(
            static fn (string $l) => json_decode($l, true),
            file($journalFile, FILE_IGNORE_NEW_LINES) ?: []
        )));
    };

    $serverStripe = testServerStart($portStripe, ['-t', 'tests/support', 'tests/support/faux-stripe.php'], [
        'PF_FAUX_STRIPE_ETAT' => $etatFile,
        'PF_FAUX_STRIPE_JOURNAL' => $journalFile,
    ], testProjectRoot());
    $serverApp = testServerStart($portApp, ['-t', 'public'], [
        'PRIME_FLEET_CONFIG' => $cfgTmpPath,
    ], $tmp);

    // Créer un admin et ouvrir sa session
    $adminId = Repository::uuid();
    $secret = Totp::genererSecret();
    $pdo->prepare(
        'INSERT INTO administrateurs (id, email, prenom, nom, password_hash, totp_secret_chiffre, actif)
         VALUES (?, ?, ?, ?, ?, ?, 1)'
    )->execute([$adminId, 'stripe@prime-fleet.test', 'Admin', 'Stripe', password_hash('StripeAdmin2026!', PASSWORD_DEFAULT), Coffre::chiffrer($secret)]);

    $adminApi = static function (string $action, ?array $payload = null, array $opts = []) use ($baseUrl): array {
        $opts['cookie_name'] = 'pf_admin';
        return testHttp($baseUrl, '/admin/api.php?action=' . rawurlencode($action), $payload, $opts);
    };

    $r1 = $adminApi('admin.login', ['email' => 'stripe@prime-fleet.test', 'password' => 'StripeAdmin2026!']);
    $r2 = $adminApi('admin.verifier_code', ['code' => Totp::genererCode($secret, Totp::pasActuel())], ['cookie' => $r1['cookies']['pf_admin']['value'] ?? '']);
    $cookie = $r2['cookies']['pf_admin']['value'] ?? '';
    $csrf = (string) ($r2['json']['data']['csrf'] ?? '');
    check('Connexion admin sur copie temporaire OK', $r2['status'] === 200 && $cookie !== '' && $csrf !== '');

    $creerEntStripe = static function (string $nom, string $subId) use ($pdo): string {
        $id = Repository::uuid();
        $pdo->prepare(
            "INSERT INTO entreprises (id, nom, statut, abonnement_statut, forfait, periodicite, stripe_customer_id, stripe_subscription_id, periode_payee_fin)
             VALUES (?, ?, 'active', 'actif', 'flotte_5', 'mensuel', ?, ?, DATE_ADD(NOW(), INTERVAL 10 DAY))"
        )->execute([$id, $nom, 'cus_' . substr(md5($subId), 0, 10), $subId]);

        return $id;
    };

    $debutApresStripe = date('Y-m-d', strtotime('+11 days'));
    $finApresStripe = date('Y-m-d', strtotime('+40 days'));
    $today = date('Y-m-d');

    // =========================================================================
    // 1. VIREMENT : 4 cas (active, canceled, 404, 500)
    // =========================================================================
    foreach (['active', 'canceled', '404', '500'] as $mode) {
        $setStripeMode($mode);
        $entId = $creerEntStripe("Vir {$mode}", "sub_vir_{$mode}");
        $r = $adminApi('admin.virements.enregistrer', [
            'entrepriseId' => $entId,
            'forfait' => 'flotte_5',
            'periodicite' => 'mensuel',
            'reference' => "REF-{$mode}",
            'recuLe' => $today,
            'debut' => $debutApresStripe,
            'fin' => $finApresStripe,
        ], ['cookie' => $cookie, 'csrf' => $csrf]);

        $nbVir = (int) $pdo->query("SELECT COUNT(*) FROM virements WHERE entreprise_id = '{$entId}'")->fetchColumn();
        $reqs = $lireRequetesStripe();
        $nbMut = count(array_filter($reqs, static fn ($q) => in_array($q['method'] ?? '', ['POST', 'DELETE'], true)));
        $nbPost = count(array_filter($reqs, static fn ($q) => ($q['method'] ?? '') === 'POST'));

        if ($mode === '500') {
            check("Virement avec Stripe 500 : bloqué et base intacte", $r['status'] >= 500 && $nbVir === 0, "HTTP {$r['status']} nbVir={$nbVir}");
        } elseif ($mode === 'active') {
            check("Virement avec Stripe active : réussi et POST cancel_at_period_end appelé", $r['status'] === 201 && $nbVir === 1 && $nbPost === 1, "HTTP {$r['status']} post={$nbPost}");
        } elseif ($mode === 'canceled') {
            check("Virement avec Stripe canceled : réussi sans arrêt inutile", $r['status'] === 201 && $nbVir === 1 && $nbMut === 0, "HTTP {$r['status']} mut={$nbMut}");
        } else {
            check("Virement avec Stripe 404 : réussi sans arrêt inutile", $r['status'] === 201 && $nbVir === 1 && $nbMut === 0, "HTTP {$r['status']} mut={$nbMut}");
        }
    }

    // =========================================================================
    // 2. SUPPRESSION : 4 cas (active, canceled, 404, 500)
    // =========================================================================
    foreach (['active', 'canceled', '404', '500'] as $mode) {
        $setStripeMode($mode);
        $nom = "Sup {$mode}";
        $entId = $creerEntStripe($nom, "sub_sup_{$mode}");
        $r = $adminApi('admin.entreprises.supprimer', [
            'id' => $entId,
            'nomConfirme' => $nom,
        ], ['cookie' => $cookie, 'csrf' => $csrf]);

        $supLe = $pdo->query("SELECT supprimee_le FROM entreprises WHERE id = '{$entId}'")->fetchColumn();
        $reqs = $lireRequetesStripe();
        $nbDelete = count(array_filter($reqs, static fn ($q) => ($q['method'] ?? '') === 'DELETE'));

        if ($mode === '500') {
            check("Suppression avec Stripe 500 : bloquée et base intacte", $r['status'] >= 500 && $supLe === null, "HTTP {$r['status']} supLe=" . var_export($supLe, true));
        } elseif ($mode === 'active') {
            check("Suppression avec Stripe active : réussie et DELETE appelé", $r['status'] === 200 && is_string($supLe) && $nbDelete === 1, "HTTP {$r['status']} del={$nbDelete}");
        } elseif ($mode === 'canceled') {
            check("Suppression avec Stripe canceled : réussie sans DELETE inutile", $r['status'] === 200 && is_string($supLe) && $nbDelete === 0, "HTTP {$r['status']} del={$nbDelete}");
        } else {
            check("Suppression avec Stripe 404 : réussie sans DELETE inutile", $r['status'] === 200 && is_string($supLe) && $nbDelete === 0, "HTTP {$r['status']} del={$nbDelete}");
        }
    }

    // =========================================================================
    // 3. WEBHOOKS SIGNÉS : ne doivent pas casser un virement en cours
    // =========================================================================
    $entWhId = Repository::uuid();
    $whSubId = 'sub_wh_vir_actif';
    $whCusId = 'cus_wh_vir_actif';
    $pdo->prepare(
        "INSERT INTO entreprises (id, nom, statut, abonnement_statut, forfait, periodicite, stripe_customer_id, stripe_subscription_id)
         VALUES (?, 'Client Webhook Virement', 'active', 'actif', 'flotte_15', 'annuel', ?, ?)"
    )->execute([$entWhId, $whCusId, $whSubId]);
    $pdo->prepare(
        "INSERT INTO virements (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
         VALUES (?, ?, 'flotte_15', 15, 'annuel', 119000, 20, 142800, 'VIR-WH-OK', CURDATE(), DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 364 DAY))"
    )->execute([Repository::uuid(), $entWhId]);

    $envoyerWebhook = static function (string $id, string $type, array $obj) use ($baseUrl, $webhookSecret): array {
        $payload = json_encode(['id' => $id, 'type' => $type, 'data' => ['object' => $obj]], JSON_UNESCAPED_SLASHES);
        $ts = time();
        $sig = hash_hmac('sha256', $ts . '.' . $payload, $webhookSecret);

        return testHttp($baseUrl, '/api/stripe-webhook.php', null, [
            'method' => 'POST',
            'origin' => null,
            'requested_with' => null,
            'content_type' => 'application/json',
            'raw_body' => $payload,
            'headers' => ["Stripe-Signature: t={$ts},v1={$sig}"],
        ]);
    };

    $rWhUpd = $envoyerWebhook('evt_test_upd_1', 'customer.subscription.updated', [
        'id' => $whSubId, 'customer' => $whCusId, 'status' => 'canceled',
    ]);
    $rWhFail = $envoyerWebhook('evt_test_fail_1', 'invoice.payment_failed', [
        'id' => 'in_test_1', 'customer' => $whCusId, 'subscription' => $whSubId,
    ]);
    $rWhDel = $envoyerWebhook('evt_test_del_1', 'customer.subscription.deleted', [
        'id' => $whSubId, 'customer' => $whCusId, 'status' => 'canceled',
    ]);

    $rowWh = $pdo->query("SELECT abonnement_statut, lecture_seule_le, suppression_prevue_le, stripe_subscription_id FROM entreprises WHERE id = '{$entWhId}'")->fetch(PDO::FETCH_ASSOC);
    check(
        'Webhooks Stripe signés (updated/payment_failed/deleted) ne cassent pas un virement en cours',
        $rWhUpd['status'] === 200
            && $rWhFail['status'] === 200
            && $rWhDel['status'] === 200
            && is_array($rowWh)
            && $rowWh['abonnement_statut'] === 'actif'
            && $rowWh['lecture_seule_le'] === null
            && $rowWh['suppression_prevue_le'] === null,
        "wh={$rWhUpd['status']}/{$rWhFail['status']}/{$rWhDel['status']} row=" . json_encode($rowWh)
    );
} finally {
    if ($serverApp !== null) {
        testServerStop($serverApp);
    }
    if ($serverStripe !== null) {
        testServerStop($serverStripe);
    }
    testRemoveDir($tmp);
    testResetState($pdo, true);
}

testSummary('SuperAdminStripeTest');
