<?php
declare(strict_types=1);

/**
 * Suite PHP de l'espace super admin (/admin/) :
 * - Connexion TOTP, codes de secours, blocage après 5 codes faux, expiration, CSRF, GET refusé
 * - Séparation stricte session client <-> session admin
 * - Entreprises (créer, modifier, prolonger, geler, réactiver, supprimer, restaurer, effacer)
 * - Comptes (créer, modifier, rôle, désactiver, réactiver, supprimer, lien mdp, dernier gestionnaire)
 * - Virements (enregistrer, modifier, chevauchement, période suivante, sur mesure, retrait immédiat,
 *   délai 7 j fin normale, relance 1/jour, blocage Stripe client en virement, export CSV sans formule)
 * - Consultation gestionnaire + conducteur (liste blanche stricte, aucune écriture sur lectures,
 *   durée journalisée sur quitter / déconnexion / gel / suppression / nouvelle visite)
 * - Scripts CLI (purge.php -> revenus_mensuels, purge-comptes.php simulation et --executer)
 */
require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

putenv('PRIME_FLEET_CONFIG=' . testConfigPath());
require testProjectRoot() . '/src/bootstrap.php';

use PrimeFleet\Admin\Coffre;
use PrimeFleet\Admin\Totp;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Security\Roles;

$port = 8117;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

/** Appel vers /admin/api.php avec cookie pf_admin. */
$adminApi = static function (string $action, ?array $payload = null, array $opts = []) use ($baseUrl): array {
    $opts['cookie_name'] = 'pf_admin';
    return testHttp($baseUrl, '/admin/api.php?action=' . rawurlencode($action), $payload, $opts);
};

/** Appel vers /api/index.php avec cookie pf_session. */
$clientApi = static function (string $action, ?array $payload = null, array $opts = []) use ($baseUrl): array {
    $opts['cookie_name'] = 'pf_session';
    return testHttp($baseUrl, '/api/index.php?action=' . rawurlencode($action), $payload, $opts);
};

/** Appel vers /api/index.php avec cookie pf_consultation. */
$consultApi = static function (string $action, ?array $payload = null, array $opts = []) use ($baseUrl): array {
    $opts['cookie_name'] = 'pf_consultation';
    return testHttp($baseUrl, '/api/index.php?action=' . rawurlencode($action), $payload, $opts);
};

/** Crée un administrateur avec secret TOTP connu et 2 codes de secours. */
$creerAdmin = static function (string $email, string $mdp) use ($pdo): array {
    $id = Repository::uuid();
    $secret = Totp::genererSecret();
    $codes = ['AAAA-BBBB', 'CCCC-DDDD'];
    $pdo->prepare(
        'INSERT INTO administrateurs (id, email, prenom, nom, password_hash, totp_secret_chiffre, actif)
         VALUES (?, ?, ?, ?, ?, ?, 1)'
    )->execute([$id, $email, 'Admin', 'Test', password_hash($mdp, PASSWORD_DEFAULT), Coffre::chiffrer($secret)]);
    foreach ($codes as $c) {
        $norm = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $c) ?? '');
        $pdo->prepare(
            'INSERT INTO administrateurs_codes_secours (id, administrateur_id, code_hash) VALUES (?, ?, ?)'
        )->execute([Repository::uuid(), $id, password_hash($norm, PASSWORD_DEFAULT)]);
    }

    return ['id' => $id, 'email' => $email, 'password' => $mdp, 'secret' => $secret, 'codes' => $codes];
};

/** Connexion complète super admin avec un pas TOTP explicite pour éviter les collisions de test. */
$connecterAdmin = static function (array $admin, ?int $pasForce = null) use ($adminApi, $pdo): array {
    if ($pasForce !== null) {
        $pdo->prepare('UPDATE administrateurs SET totp_dernier_pas = NULL WHERE id = ?')->execute([$admin['id']]);
    }
    $r1 = $adminApi('admin.login', ['email' => $admin['email'], 'password' => $admin['password']]);
    $cookie1 = $r1['cookies']['pf_admin']['value'] ?? '';
    $pas = $pasForce ?? Totp::pasActuel();
    $code = Totp::genererCode($admin['secret'], $pas);
    $r2 = $adminApi('admin.verifier_code', ['code' => $code], ['cookie' => $cookie1]);

    return [
        'r1' => $r1,
        'r2' => $r2,
        'cookie' => $r2['cookies']['pf_admin']['value'] ?? '',
        'csrf' => (string) ($r2['json']['data']['csrf'] ?? ''),
        'code' => $code,
    ];
};

/** Compte les lignes des tables métier pour vérifier l'absence de modification en consultation. */
$snapshotMetier = static function () use ($pdo): array {
    $tables = ['entreprises', 'utilisateurs', 'vehicules', 'affectations', 'documents', 'echeances', 'depenses', 'factures', 'virements'];
    $out = [];
    foreach ($tables as $t) {
        $out[$t] = (int) $pdo->query("SELECT COUNT(*) FROM {$t}")->fetchColumn();
    }

    return $out;
};

/** Dernière entrée journal_admin pour une action donnée. */
$dernierJournal = static function (string $action, ?string $entrepriseId = null) use ($pdo): ?array {
    if ($entrepriseId !== null) {
        $st = $pdo->prepare('SELECT * FROM journal_admin WHERE action = ? AND entreprise_id = ? ORDER BY id DESC LIMIT 1');
        $st->execute([$action, $entrepriseId]);
    } else {
        $st = $pdo->prepare('SELECT * FROM journal_admin WHERE action = ? ORDER BY id DESC LIMIT 1');
        $st->execute([$action]);
    }
    $r = $st->fetch(PDO::FETCH_ASSOC);

    return $r === false ? null : $r;
};

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());
try {
    $admin = $creerAdmin('super@prime-fleet.test', 'SuperAdmin2026!');

    // =========================================================================
    // 1. CONNEXION, TOTP, SECOURS, BLOCAGE, EXPIRATION, CSRF, GET REFUSÉ
    // =========================================================================
    $rGet = $adminApi('admin.moi', null, ['method' => 'GET']);
    check('GET refusé sur /admin/api.php (405)', $rGet['status'] === 405, 'HTTP ' . $rGet['status']);

    $rBadPwd = $adminApi('admin.login', ['email' => $admin['email'], 'password' => 'MauvaisMdp!']);
    check('Mauvais mot de passe refusé (401)', $rBadPwd['status'] === 401, 'HTTP ' . $rBadPwd['status']);

    $rStep1 = $adminApi('admin.login', ['email' => $admin['email'], 'password' => $admin['password']]);
    $cookieCode = $rStep1['cookies']['pf_admin']['value'] ?? '';
    check('Étape 1 connexion admin OK (etape=code)', $rStep1['status'] === 200 && ($rStep1['json']['data']['etape'] ?? '') === 'code' && $cookieCode !== '');

    $rBeforeTotp = $adminApi('admin.tableau', [], ['cookie' => $cookieCode]);
    check('Accès refusé avant validation du code TOTP (401)', $rBeforeTotp['status'] === 401, 'HTTP ' . $rBeforeTotp['status']);

    // Code TOTP valide (pas courant)
    $pasCourant = Totp::pasActuel();
    $codeValide = Totp::genererCode($admin['secret'], $pasCourant);
    $rStep2 = $adminApi('admin.verifier_code', ['code' => $codeValide], ['cookie' => $cookieCode]);
    $adminCookie = $rStep2['cookies']['pf_admin']['value'] ?? '';
    $adminCsrf = (string) ($rStep2['json']['data']['csrf'] ?? '');
    check('Code TOTP valide ouvre la session admin (200)', $rStep2['status'] === 200 && $adminCookie !== '' && $adminCsrf !== '', 'HTTP ' . $rStep2['status']);

    // Rejeu du même code TOTP sur une nouvelle session
    $rReplay1 = $adminApi('admin.login', ['email' => $admin['email'], 'password' => $admin['password']]);
    $cookieReplay = $rReplay1['cookies']['pf_admin']['value'] ?? '';
    $rReplay2 = $adminApi('admin.verifier_code', ['code' => $codeValide], ['cookie' => $cookieReplay]);
    check('Code TOTP rejoué refusé', $rReplay2['status'] === 400 || $rReplay2['status'] === 401, 'HTTP ' . $rReplay2['status']);

    // Code de secours à usage unique
    $rSecoursOk = $adminApi('admin.verifier_code', ['code' => $admin['codes'][0], 'secours' => true], ['cookie' => $cookieReplay]);
    check('Code de secours accepté (1er usage)', $rSecoursOk['status'] === 200, 'HTTP ' . $rSecoursOk['status']);
    $rSecoursRejoue1 = $adminApi('admin.login', ['email' => $admin['email'], 'password' => $admin['password']]);
    $cookieSecours2 = $rSecoursRejoue1['cookies']['pf_admin']['value'] ?? '';
    $rSecoursRejoue2 = $adminApi('admin.verifier_code', ['code' => $admin['codes'][0], 'secours' => true], ['cookie' => $cookieSecours2]);
    check('Code de secours rejoué refusé (2e usage)', $rSecoursRejoue2['status'] === 400 || $rSecoursRejoue2['status'] === 401, 'HTTP ' . $rSecoursRejoue2['status']);

    // CSRF absent / faux refusé (403)
    $rNoCsrf = $adminApi('admin.tableau', [], ['cookie' => $adminCookie]);
    check('CSRF absent refusé (403)', $rNoCsrf['status'] === 403, 'HTTP ' . $rNoCsrf['status']);
    $rBadCsrf = $adminApi('admin.tableau', [], ['cookie' => $adminCookie, 'csrf' => str_repeat('a', 64)]);
    check('CSRF faux refusé (403)', $rBadCsrf['status'] === 403, 'HTTP ' . $rBadCsrf['status']);

    // Blocage après 5 codes faux même après un nouveau mot de passe juste
    $adminBloque = $creerAdmin('bloque@prime-fleet.test', 'SuperAdmin2026!');
    $rb1 = $adminApi('admin.login', ['email' => $adminBloque['email'], 'password' => $adminBloque['password']]);
    $cb = $rb1['cookies']['pf_admin']['value'] ?? '';
    for ($i = 1; $i <= 5; $i++) {
        $adminApi('admin.verifier_code', ['code' => '000000'], ['cookie' => $cb]);
    }
    $rbRelogin = $adminApi('admin.login', ['email' => $adminBloque['email'], 'password' => $adminBloque['password']]);
    check('Blocage après 5 codes faux même avec bon mot de passe (429)', $rbRelogin['status'] === 429, 'HTTP ' . $rbRelogin['status'] . ' ' . ($rbRelogin['body'] ?? ''));

    // Expiration de session (expire_le et inactivité)
    $hashAdmin = hash('sha256', $adminCookie);
    $pdo->prepare('UPDATE sessions_admin SET expire_le = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE token_hash = ?')->execute([$hashAdmin]);
    $rExp = $adminApi('admin.tableau', [], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Session admin expirée (expire_le) refusée (401)', $rExp['status'] === 401, 'HTTP ' . $rExp['status']);

    $connInact = $connecterAdmin($admin, Totp::pasActuel() + 1);
    $hashInact = hash('sha256', $connInact['cookie']);
    $pdo->prepare('UPDATE sessions_admin SET derniere_activite = DATE_SUB(NOW(), INTERVAL 45 MINUTE) WHERE token_hash = ?')->execute([$hashInact]);
    $rInact = $adminApi('admin.tableau', [], ['cookie' => $connInact['cookie'], 'csrf' => $connInact['csrf']]);
    check('Session admin inactive (>30 min) refusée (401)', $rInact['status'] === 401, 'HTTP ' . $rInact['status']);

    // Ouvrir une session fraîche pour la suite
    testResetState($pdo, false);
    $session = $connecterAdmin($admin, Totp::pasActuel());
    $adminCookie = $session['cookie'];
    $adminCsrf = $session['csrf'];
    check('Session admin fraîche ouverte', $adminCookie !== '' && $adminCsrf !== '');

    // =========================================================================
    // 2. ENTREPRISES : créer, modifier, prolonger, geler, réactiver, supprimer, restaurer, effacer
    // =========================================================================
    $rEntA = $adminApi('admin.entreprises.creer', [
        'nom' => 'Transports Alpha',
        'siret' => '12345678900012',
        'prenom' => 'Alice',
        'nomGestionnaire' => 'Dupont',
        'email' => 'alice@alpha.test',
        'telephone' => '0601020304',
        'mode' => 'essai',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Entreprise Alpha créée (201)', $rEntA['status'] === 201, 'HTTP ' . $rEntA['status'] . ' ' . $rEntA['body']);
    $entAId = (string) ($rEntA['json']['data']['id'] ?? $rEntA['json']['data']['entrepriseId'] ?? '');
    $userAId = (string) ($pdo->query("SELECT id FROM utilisateurs WHERE email = 'alice@alpha.test'")->fetchColumn() ?: '');

    $rEntB = $adminApi('admin.entreprises.creer', [
        'nom' => 'Transports Beta',
        'siret' => '98765432100021',
        'prenom' => 'Bob',
        'nomGestionnaire' => 'Martin',
        'email' => 'bob@beta.test',
        'mode' => 'essai',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Entreprise Beta (voisine) créée (201)', $rEntB['status'] === 201, 'HTTP ' . $rEntB['status']);
    $entBId = (string) ($rEntB['json']['data']['id'] ?? $rEntB['json']['data']['entrepriseId'] ?? '');

    // Donner un mot de passe connu à Alice et ouvrir une vraie session client pour tester la séparation + gel
    $mdpAlice = 'AlicePass2026!';
    $pdo->prepare('UPDATE utilisateurs SET password_hash = ? WHERE id = ?')->execute([password_hash($mdpAlice, PASSWORD_DEFAULT), $userAId]);
    $rClientLogin = $clientApi('auth.login', ['email' => 'alice@alpha.test', 'password' => $mdpAlice, 'rester_connecte' => true]);
    $clientCookie = $rClientLogin['cookies']['pf_session']['value'] ?? '';
    $clientCsrf = (string) ($rClientLogin['json']['data']['csrf'] ?? '');
    check('Connexion client Alice OK', $rClientLogin['status'] === 200 && $clientCookie !== '', 'HTTP ' . $rClientLogin['status'] . ' ' . $rClientLogin['body']);

    // Séparation stricte client <-> admin
    $rClientToAdmin = $adminApi('admin.tableau', [], ['cookie' => $clientCookie, 'cookie_name' => 'pf_admin']);
    check('Session client refusée sur /admin/api.php (401)', $rClientToAdmin['status'] === 401, 'HTTP ' . $rClientToAdmin['status']);
    $rAdminToClient = $clientApi('auth.me', [], ['cookie' => $adminCookie, 'cookie_name' => 'pf_session']);
    check('Session admin refusée sur /api/index.php (401)', $rAdminToClient['status'] === 401, 'HTTP ' . $rAdminToClient['status']);

    // Modifier Alpha
    $rModA = $adminApi('admin.entreprises.modifier', [
        'id' => $entAId,
        'nom' => 'Transports Alpha Mod',
        'raisonSociale' => 'Alpha SAS',
        'siret' => '12345678900012',
        'numeroTva' => 'FR12123456789',
        'adresseFacturation' => '1 rue de la Flotte, 75001 Paris',
        'emailFacturation' => 'factures@alpha.test',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Entreprise Alpha modifiée (200)', $rModA['status'] === 200, 'HTTP ' . $rModA['status'] . ' ' . $rModA['body']);

    // Prolonger essai
    $essaiAvant = (string) $pdo->query("SELECT essai_jusquau FROM entreprises WHERE id = '{$entAId}'")->fetchColumn();
    $rProl = $adminApi('admin.entreprises.prolonger', ['id' => $entAId, 'jours' => 7, 'prevenir' => false], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $essaiApres = (string) $pdo->query("SELECT essai_jusquau FROM entreprises WHERE id = '{$entAId}'")->fetchColumn();
    check('Prolongation essai +7 jours OK', $rProl['status'] === 200 && $essaiApres > $essaiAvant, "{$essaiAvant} -> {$essaiApres}");

    // Geler Alpha : sessions coupées + connexion refusée + Beta intacte
    $rGel = $adminApi('admin.entreprises.geler', ['id' => $entAId, 'motif' => 'Impayé test'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Gel entreprise Alpha OK (200)', $rGel['status'] === 200, 'HTTP ' . $rGel['status']);
    $rAliceAfterGel = $clientApi('auth.me', [], ['cookie' => $clientCookie, 'csrf' => $clientCsrf]);
    check('Session client coupée après gel (401)', $rAliceAfterGel['status'] === 401, 'HTTP ' . $rAliceAfterGel['status']);
    $rAliceLoginGel = $clientApi('auth.login', ['email' => 'alice@alpha.test', 'password' => $mdpAlice]);
    check('Connexion client refusée après gel (401)', $rAliceLoginGel['status'] === 401, 'HTTP ' . $rAliceLoginGel['status']);

    // Réactiver Alpha
    $rReact = $adminApi('admin.entreprises.reactiver', ['id' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Réactivation entreprise Alpha OK (200)', $rReact['status'] === 200, 'HTTP ' . $rReact['status']);
    $rAliceLoginOk = $clientApi('auth.login', ['email' => 'alice@alpha.test', 'password' => $mdpAlice]);
    check('Connexion client rétablie après réactivation (200)', $rAliceLoginOk['status'] === 200, 'HTTP ' . $rAliceLoginOk['status']);

    // Supprimer : refus sans nom exact, succès avec nom exact -> corbeille
    $rSupFaux = $adminApi('admin.entreprises.supprimer', ['id' => $entAId, 'nomConfirme' => 'Mauvais Nom'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Suppression refusée si nom inexact', $rSupFaux['status'] === 400 || $rSupFaux['status'] === 409, 'HTTP ' . $rSupFaux['status']);
    $rSupOk = $adminApi('admin.entreprises.supprimer', ['id' => $entAId, 'nomConfirme' => 'Transports Alpha Mod'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Suppression avec nom exact met en corbeille (200)', $rSupOk['status'] === 200, 'HTTP ' . $rSupOk['status'] . ' ' . $rSupOk['body']);
    $supLe = $pdo->query("SELECT supprimee_le FROM entreprises WHERE id = '{$entAId}'")->fetchColumn();
    check('supprimee_le renseignée en base', is_string($supLe) && $supLe !== '');

    // Restaurer Alpha
    $rRest = $adminApi('admin.corbeille.restaurer', ['id' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Restauration depuis corbeille OK (200)', $rRest['status'] === 200, 'HTTP ' . $rRest['status']);

    // Créer une entreprise éphémère à effacer définitivement
    $rEntTmp = $adminApi('admin.entreprises.creer', [
        'nom' => 'Entreprise Jetable',
        'prenom' => 'Jean',
        'nomGestionnaire' => 'Tmp',
        'email' => 'jean@jetable.test',
        'mode' => 'essai',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $entTmpId = (string) ($rEntTmp['json']['data']['id'] ?? $rEntTmp['json']['data']['entrepriseId'] ?? '');
    $adminApi('admin.entreprises.supprimer', ['id' => $entTmpId, 'nomConfirme' => 'Entreprise Jetable'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $rEff = $adminApi('admin.corbeille.effacer', ['id' => $entTmpId, 'nomConfirme' => 'Entreprise Jetable'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $existeTmp = (int) $pdo->query("SELECT COUNT(*) FROM entreprises WHERE id = '{$entTmpId}'")->fetchColumn();
    check('Effacement définitif supprime l’entreprise', $rEff['status'] === 200 && $existeTmp === 0, 'HTTP ' . $rEff['status']);

    // Vérifier que Beta est intacte
    $betaRow = $pdo->query("SELECT nom, statut, supprimee_le, gelee_le FROM entreprises WHERE id = '{$entBId}'")->fetch(PDO::FETCH_ASSOC);
    check('Entreprise voisine Beta intacte', is_array($betaRow) && $betaRow['nom'] === 'Transports Beta' && $betaRow['statut'] === 'active' && $betaRow['supprimee_le'] === null && $betaRow['gelee_le'] === null);

    // =========================================================================
    // 3. COMPTES : créer, modifier, rôle, désactiver, réactiver, supprimer, lien mdp, dernier gestionnaire
    // =========================================================================
    // Dernier gestionnaire protégé (Alice est seule gestionnaire d'Alpha)
    $rDemoteLast = $adminApi('admin.comptes.modifier', [
        'entrepriseId' => $entAId, 'id' => $userAId, 'role' => 'conducteur',
        'prenom' => 'Alice', 'nom' => 'Dupont', 'email' => 'alice@alpha.test',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Dernier gestionnaire : changement de rôle refusé', $rDemoteLast['status'] === 409, 'HTTP ' . $rDemoteLast['status'] . ' ' . $rDemoteLast['body']);
    $rDisLast = $adminApi('admin.comptes.desactiver', ['entrepriseId' => $entAId, 'id' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Dernier gestionnaire : désactivation refusée', $rDisLast['status'] === 409, 'HTTP ' . $rDisLast['status']);
    $rDelLast = $adminApi('admin.comptes.supprimer', ['entrepriseId' => $entAId, 'id' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Dernier gestionnaire : suppression refusée', $rDelLast['status'] === 409, 'HTTP ' . $rDelLast['status']);

    // Créer un conducteur
    $rCond = $adminApi('admin.comptes.creer', [
        'entrepriseId' => $entAId,
        'role' => 'conducteur',
        'prenom' => 'Luc',
        'nom' => 'Conducteur',
        'email' => 'luc@alpha.test',
        'telephone' => '0611223344',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Création compte conducteur OK (201)', $rCond['status'] === 201, 'HTTP ' . $rCond['status'] . ' ' . $rCond['body']);
    $condId = (string) ($rCond['json']['data']['id'] ?? '');

    // Modifier + promouvoir gestionnaire
    $rModCond = $adminApi('admin.comptes.modifier', [
        'entrepriseId' => $entAId, 'id' => $condId, 'role' => 'gestionnaire',
        'prenom' => 'Luc', 'nom' => 'Promu', 'email' => 'luc@alpha.test',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $roleLuc = (string) $pdo->query("SELECT role FROM utilisateurs WHERE id = '{$condId}'")->fetchColumn();
    check('Modification compte et changement de rôle OK', $rModCond['status'] === 200 && $roleLuc === 'gestionnaire', 'HTTP ' . $rModCond['status'] . " role={$roleLuc}");

    // Repasser en conducteur
    $adminApi('admin.comptes.modifier', [
        'entrepriseId' => $entAId, 'id' => $condId, 'role' => 'conducteur',
        'prenom' => 'Luc', 'nom' => 'Conducteur', 'email' => 'luc@alpha.test',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);

    // Désactiver / réactiver
    $rDes = $adminApi('admin.comptes.desactiver', ['entrepriseId' => $entAId, 'id' => $condId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $actifOff = (int) $pdo->query("SELECT actif FROM utilisateurs WHERE id = '{$condId}'")->fetchColumn();
    check('Désactivation compte OK', $rDes['status'] === 200 && $actifOff === 0);
    $rRea = $adminApi('admin.comptes.reactiver', ['entrepriseId' => $entAId, 'id' => $condId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $actifOn = (int) $pdo->query("SELECT actif FROM utilisateurs WHERE id = '{$condId}'")->fetchColumn();
    check('Réactivation compte OK', $rRea['status'] === 200 && $actifOn === 1);

    // Lien de mot de passe : usage unique + expiré
    $rLien = $adminApi('admin.comptes.lien_mdp', ['entrepriseId' => $entAId, 'id' => $condId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Envoi lien mot de passe OK (200)', $rLien['status'] === 200, 'HTTP ' . $rLien['status'] . ' ' . $rLien['body']);

    // Insérer un jeton connu pour vérifier usage unique et expiration
    $jetonOk = bin2hex(random_bytes(32));
    $pdo->prepare('DELETE FROM demandes_mot_de_passe WHERE utilisateur_id = ?')->execute([$condId]);
    $pdo->prepare('INSERT INTO demandes_mot_de_passe (id, entreprise_id, utilisateur_id, jeton_hash, expire_le) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 60 MINUTE))')
        ->execute([Repository::uuid(), $entAId, $condId, hash('sha256', $jetonOk)]);
    $rReset1 = $clientApi('auth.reset', ['jeton' => $jetonOk, 'password' => 'NouveauMdp2026!']);
    check('Lien mot de passe accepté (1er usage)', $rReset1['status'] === 200, 'HTTP ' . $rReset1['status'] . ' ' . $rReset1['body']);
    $rReset2 = $clientApi('auth.reset', ['jeton' => $jetonOk, 'password' => 'EncoreAutre2026!']);
    check('Lien mot de passe refusé (2e usage)', $rReset2['status'] === 400 || $rReset2['status'] === 404 || $rReset2['status'] === 410, 'HTTP ' . $rReset2['status']);

    $jetonExp = bin2hex(random_bytes(32));
    $pdo->prepare('INSERT INTO demandes_mot_de_passe (id, entreprise_id, utilisateur_id, jeton_hash, expire_le) VALUES (?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL 10 MINUTE))')
        ->execute([Repository::uuid(), $entAId, $condId, hash('sha256', $jetonExp)]);
    $rResetExp = $clientApi('auth.reset', ['jeton' => $jetonExp]);
    check('Lien mot de passe expiré refusé', $rResetExp['status'] >= 400, 'HTTP ' . $rResetExp['status']);

    // Supprimer un compte secondaire (créé pour la suppression pour garder Luc pour la consultation)
    $rTmpUser = $adminApi('admin.comptes.creer', [
        'entrepriseId' => $entAId, 'role' => 'conducteur', 'prenom' => 'Tmp', 'nom' => 'User', 'email' => 'tmpuser@alpha.test',
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $tmpUserId = (string) ($rTmpUser['json']['data']['id'] ?? '');
    $rDelUser = $adminApi('admin.comptes.supprimer', ['entrepriseId' => $entAId, 'id' => $tmpUserId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $existeUser = (int) $pdo->query("SELECT COUNT(*) FROM utilisateurs WHERE id = '{$tmpUserId}'")->fetchColumn();
    check('Suppression compte secondaire OK', $rDelUser['status'] === 200 && $existeUser === 0, 'HTTP ' . $rDelUser['status']);

    // =========================================================================
    // 4. VIREMENTS
    // =========================================================================
    $today = date('Y-m-d');
    $in30 = date('Y-m-d', strtotime('+30 days'));
    $in31 = date('Y-m-d', strtotime('+31 days'));
    $in60 = date('Y-m-d', strtotime('+60 days'));

    $rV1 = $adminApi('admin.virements.enregistrer', [
        'entrepriseId' => $entAId,
        'forfait' => 'flotte_5',
        'periodicite' => 'mensuel',
        'reference' => '=SUM(1+1)',
        'recuLe' => $today,
        'debut' => $today,
        'fin' => $in30,
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Enregistrement virement OK (201)', $rV1['status'] === 201, 'HTTP ' . $rV1['status'] . ' ' . $rV1['body']);
    $v1Id = (string) ($rV1['json']['data']['id'] ?? '');

    // Modifier virement
    $rVMod = $adminApi('admin.virements.modifier', [
        'id' => $v1Id,
        'entrepriseId' => $entAId,
        'forfait' => 'flotte_15',
        'periodicite' => 'mensuel',
        'reference' => '=HYPERLINK("http://x")',
        'recuLe' => $today,
        'debut' => $today,
        'fin' => $in30,
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Modification virement OK (200)', $rVMod['status'] === 200, 'HTTP ' . $rVMod['status'] . ' ' . $rVMod['body']);

    // Chevauchement refusé
    $rVChev = $adminApi('admin.virements.enregistrer', [
        'entrepriseId' => $entAId,
        'forfait' => 'flotte_5',
        'periodicite' => 'mensuel',
        'reference' => 'CHEV-1',
        'recuLe' => $today,
        'debut' => date('Y-m-d', strtotime('+10 days')),
        'fin' => $in60,
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Chevauchement de virement refusé (400/409)', $rVChev['status'] === 400 || $rVChev['status'] === 409, 'HTTP ' . $rVChev['status']);

    // Période suivante acceptée + forfait sur mesure
    $rVNext = $adminApi('admin.virements.enregistrer', [
        'entrepriseId' => $entAId,
        'forfait' => 'sur_mesure',
        'maxVehicules' => 42,
        'prixHtCentimes' => 25000,
        'periodicite' => 'mensuel',
        'reference' => 'SURMESURE-2',
        'recuLe' => $today,
        'debut' => $in31,
        'fin' => $in60,
    ], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Période suivante et forfait sur mesure OK (201)', $rVNext['status'] === 201, 'HTTP ' . $rVNext['status'] . ' ' . $rVNext['body']);

    // Paiement carte refusé au client en virement
    $rAliceLoginVir = $clientApi('auth.login', ['email' => 'alice@alpha.test', 'password' => $mdpAlice]);
    $aliceCookie = $rAliceLoginVir['cookies']['pf_session']['value'] ?? '';
    $aliceCsrf = (string) ($rAliceLoginVir['json']['data']['csrf'] ?? '');
    $rCheckout = $clientApi('abonnement.checkout', ['forfait' => 'flotte_5', 'periodicite' => 'mensuel'], ['cookie' => $aliceCookie, 'csrf' => $aliceCsrf]);
    check('Paiement par carte refusé au client en virement (409)', $rCheckout['status'] === 409, 'HTTP ' . $rCheckout['status'] . ' ' . $rCheckout['body']);

    // Export CSV sans formule active
    $rCsv = $adminApi('admin.virements.exporter', [], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('Export CSV neutralise les formules (=HYPERLINK)', $rCsv['status'] === 200 && str_contains($rCsv['body'], "'=HYPERLINK") && !str_contains($rCsv['body'], ";=HYPERLINK"), substr($rCsv['body'], 0, 200));

    // Une seule relance par jour
    $rRel1 = $adminApi('admin.virements.relancer', ['entrepriseId' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $rRel2 = $adminApi('admin.virements.relancer', ['entrepriseId' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    check('1re relance OK et 2e relance du même jour refusée', $rRel1['status'] === 200 && ($rRel2['status'] === 409 || $rRel2['status'] === 429), "r1={$rRel1['status']} r2={$rRel2['status']}");

    // Délai de 7 jours après fin normale (sur Beta) : fin il y a 3 j -> pas en lecture seule ; fin il y a 10 j -> lecture seule
    $pdo->prepare("UPDATE entreprises SET abonnement_statut = 'actif', essai_jusquau = NULL WHERE id = ?")->execute([$entBId]);
    $vBetaId = Repository::uuid();
    $pdo->prepare(
        "INSERT INTO virements (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
         VALUES (?, ?, 'flotte_5', 5, 'mensuel', 4900, 20, 5880, 'FIN-3J', DATE_SUB(CURDATE(), INTERVAL 33 DAY), DATE_SUB(CURDATE(), INTERVAL 33 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY))"
    )->execute([$vBetaId, $entBId]);
    $aboBeta = new \PrimeFleet\Services\AbonnementService($pdo);
    $etat3j = $aboBeta->etat($entBId);
    check('Fin normale il y a 3 j : pas encore en lecture seule (délai 7 j)', empty($etat3j['lectureSeule']), json_encode($etat3j));

    $pdo->prepare('UPDATE virements SET fin = DATE_SUB(CURDATE(), INTERVAL 10 DAY) WHERE id = ?')->execute([$vBetaId]);
    $etat10j = $aboBeta->etat($entBId);
    check('Fin normale il y a 10 j : lecture seule', !empty($etat10j['lectureSeule']), json_encode($etat10j));

    // Retrait immédiat même si une période précédente a fini il y a 3 jours
    $vRetraitId = Repository::uuid();
    $pdo->prepare(
        "INSERT INTO virements (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
         VALUES (?, ?, 'flotte_5', 5, 'mensuel', 4900, 20, 5880, 'RETRAIT-IMM', DATE_SUB(CURDATE(), INTERVAL 33 DAY), DATE_SUB(CURDATE(), INTERVAL 33 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY))"
    )->execute([$vRetraitId, $entAId]);
    $rRetrait = $adminApi('admin.virements.retirer', ['entrepriseId' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $etatApresRetrait = $aboBeta->etat($entAId);
    check('Retrait forfait : lecture seule immédiate même avec fin il y a 3 j', $rRetrait['status'] === 200 && !empty($etatApresRetrait['lectureSeule']), 'HTTP ' . $rRetrait['status'] . ' ' . json_encode($etatApresRetrait));

    // =========================================================================
    // 5. CONSULTATION (gestionnaire puis conducteur, liste blanche, durée sur 5 fins)
    // =========================================================================
    // Réactiver essai sur Alpha pour pouvoir consulter
    $pdo->prepare("UPDATE entreprises SET abonnement_statut = 'essai', essai_jusquau = DATE_ADD(NOW(), INTERVAL 10 DAY) WHERE id = ?")->execute([$entAId]);

    $rConsGest = $adminApi('admin.consultation.demarrer', ['entrepriseId' => $entAId, 'utilisateurId' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $consCookie = $rConsGest['cookies']['pf_consultation']['value'] ?? '';
    check('Consultation gestionnaire démarrée', $rConsGest['status'] === 200 && $consCookie !== '', 'HTTP ' . $rConsGest['status'] . ' ' . $rConsGest['body']);

    $rConsMe = $consultApi('auth.me', [], ['cookie' => $consCookie]);
    $consCsrf = (string) ($rConsMe['json']['data']['csrf'] ?? '');
    check('auth.me accessible en consultation gestionnaire', $rConsMe['status'] === 200 && $consCsrf !== '', 'HTTP ' . $rConsMe['status']);

    // Lectures ne modifient aucune table métier
    $avantSnap = $snapshotMetier();
    foreach (['vehicules.list', 'equipe.list', 'documents.list', 'echeances.list', 'factures.list', 'abonnement.get'] as $aLect) {
        $consultApi($aLect, [], ['cookie' => $consCookie, 'csrf' => $consCsrf]);
    }
    $apresSnap = $snapshotMetier();
    check('Lectures en consultation ne modifient aucune table métier', $avantSnap === $apresSnap, json_encode($apresSnap));

    // Toute action absente de Roles::CONSULTATION est refusée
    $actionsConnues = (new \ReflectionClass(Roles::class))->getConstant('ACTIONS');
    $actionsInterdites = array_values(array_diff(array_keys(is_array($actionsConnues) ? $actionsConnues : []), Roles::CONSULTATION));
    $refusOk = true;
    $premiereFail = '';
    foreach ($actionsInterdites as $aMut) {
        // Ne pas envoyer auth.login/signup/logout/reset/confirm ici si publiques
        if (Roles::estPublique($aMut)) {
            continue;
        }
        $rm = $consultApi($aMut, [], ['cookie' => $consCookie, 'csrf' => $consCsrf]);
        if ($rm['status'] !== 403 && $rm['status'] !== 401) {
            $refusOk = false;
            $premiereFail = "{$aMut} -> HTTP {$rm['status']}";
            break;
        }
    }
    check('Toutes les actions hors Roles::CONSULTATION refusées (gestionnaire)', $refusOk, $premiereFail);

    // Fin 1 : quitter
    $rQuit = $consultApi('consultation.quitter', [], ['cookie' => $consCookie, 'csrf' => $consCsrf]);
    $jQuit = $dernierJournal('consultation_fin', $entAId);
    check('Durée journalisée au départ par Quitter', $rQuit['status'] === 200 && $jQuit !== null && str_contains((string) $jQuit['detail'], 'min'), json_encode($jQuit));

    // Fin 2 : nouvelle visite (consultation conducteur pendant qu'une consultation est ouverte)
    $rCons1 = $adminApi('admin.consultation.demarrer', ['entrepriseId' => $entAId, 'utilisateurId' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $idBeforeNew = (int) ($dernierJournal('consultation_fin', $entAId)['id'] ?? 0);
    $rConsCond = $adminApi('admin.consultation.demarrer', ['entrepriseId' => $entAId, 'utilisateurId' => $condId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $consCondCookie = $rConsCond['cookies']['pf_consultation']['value'] ?? '';
    $jNew = $dernierJournal('consultation_fin', $entAId);
    check('Durée journalisée à l’ouverture d’une nouvelle visite', $rConsCond['status'] === 200 && $jNew !== null && (int) $jNew['id'] > $idBeforeNew && str_contains((string) $jNew['detail'], 'min'), json_encode($jNew));

    // Vérifier aussi une mutation en consultation conducteur
    $rCondMe = $consultApi('auth.me', [], ['cookie' => $consCondCookie]);
    $condCsrf = (string) ($rCondMe['json']['data']['csrf'] ?? '');
    $rCondMut = $consultApi('releves.create', ['kilometrage' => 99999], ['cookie' => $consCondCookie, 'csrf' => $condCsrf]);
    check('Mutation refusée en consultation conducteur (403)', $rCondMut['status'] === 403, 'HTTP ' . $rCondMut['status']);

    // Fin 3 : déconnexion admin
    $idBeforeLogout = (int) ($dernierJournal('consultation_fin', $entAId)['id'] ?? 0);
    $adminApi('admin.deconnexion', [], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $jLogout = $dernierJournal('consultation_fin', $entAId);
    check('Durée journalisée à la déconnexion admin', $jLogout !== null && (int) $jLogout['id'] > $idBeforeLogout && str_contains((string) $jLogout['detail'], 'min'), json_encode($jLogout));

    // Reconnecter admin (pas +1, dans la tolérance ±1 pas RFC 6238)
    $session2 = $connecterAdmin($admin, Totp::pasActuel() + 1);
    $adminCookie = $session2['cookie'];
    $adminCsrf = $session2['csrf'];
    check('Reconnexion admin OK avant gel/suppression', $adminCookie !== '' && $adminCsrf !== '', 'HTTP ' . $session2['r2']['status'] . ' ' . $session2['r2']['body']);

    // Fin 4 : gel de l'entreprise consultée
    $adminApi('admin.consultation.demarrer', ['entrepriseId' => $entAId, 'utilisateurId' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $idBeforeGel = (int) ($dernierJournal('consultation_fin', $entAId)['id'] ?? 0);
    $adminApi('admin.entreprises.geler', ['id' => $entAId, 'motif' => 'Gel pendant visite'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $jGel = $dernierJournal('consultation_fin', $entAId);
    check('Durée journalisée au gel de l’entreprise', $jGel !== null && (int) $jGel['id'] > $idBeforeGel && str_contains((string) $jGel['detail'], 'min'), json_encode($jGel));
    $adminApi('admin.entreprises.reactiver', ['id' => $entAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);

    // Fin 5 : suppression de l'entreprise consultée
    $adminApi('admin.consultation.demarrer', ['entrepriseId' => $entAId, 'utilisateurId' => $userAId], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $idBeforeSup = (int) ($dernierJournal('consultation_fin', $entAId)['id'] ?? 0);
    $adminApi('admin.entreprises.supprimer', ['id' => $entAId, 'nomConfirme' => 'Transports Alpha Mod'], ['cookie' => $adminCookie, 'csrf' => $adminCsrf]);
    $jSup = $dernierJournal('consultation_fin', $entAId);
    check('Durée journalisée à la suppression de l’entreprise', $jSup !== null && (int) $jSup['id'] > $idBeforeSup && str_contains((string) $jSup['detail'], 'min'), json_encode($jSup));

    // =========================================================================
    // 6. SCRIPTS CLI : purge.php et purge-comptes.php
    // =========================================================================
    // Donner un virement actif à Beta pour que le revenu mensuel soit > 0
    $pdo->prepare("DELETE FROM virements WHERE entreprise_id = ?")->execute([$entBId]);
    $pdo->prepare(
        "INSERT INTO virements (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
         VALUES (?, ?, 'flotte_15', 15, 'mensuel', 11900, 20, 14280, 'REV-TEST', CURDATE(), DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 29 DAY))"
    )->execute([Repository::uuid(), $entBId]);

    $outPurge = testLancerScript('purge.php');
    $revMois = $pdo->query("SELECT revenu_ht_centimes FROM revenus_mensuels WHERE mois = DATE_FORMAT(CURDATE(), '%Y-%m-01')")->fetchColumn();
    check('purge.php enregistre le revenu du mois dans revenus_mensuels', $revMois !== false && (int) $revMois === 11900, "rev=" . var_export($revMois, true) . " out=" . substr($outPurge, 0, 200));

    // Préparer 2 entreprises en lecture seule : 1 échue (suppression_prevue_le passée), 1 non échue
    $entEchueId = Repository::uuid();
    $entRecenteId = Repository::uuid();
    $pdo->prepare(
        "INSERT INTO entreprises (id, nom, statut, abonnement_statut, suppression_prevue_le)
         VALUES (?, 'Echue 90j', 'active', 'lecture_seule', DATE_SUB(CURDATE(), INTERVAL 2 DAY))"
    )->execute([$entEchueId]);
    $pdo->prepare(
        "INSERT INTO entreprises (id, nom, statut, abonnement_statut, suppression_prevue_le)
         VALUES (?, 'Recente 10j', 'active', 'lecture_seule', DATE_ADD(CURDATE(), INTERVAL 80 DAY))"
    )->execute([$entRecenteId]);

    $outSimu = testLancerScript('purge-comptes.php');
    $cntEchueSimu = (int) $pdo->query("SELECT COUNT(*) FROM entreprises WHERE id = '{$entEchueId}'")->fetchColumn();
    check('purge-comptes.php sans --executer simule sans rien effacer', str_contains($outSimu, 'SIMULATION') && $cntEchueSimu === 1, substr($outSimu, 0, 200));

    $outExec = testLancerScript('purge-comptes.php', ['--executer']);
    $cntEchueExec = (int) $pdo->query("SELECT COUNT(*) FROM entreprises WHERE id = '{$entEchueId}'")->fetchColumn();
    $cntRecenteExec = (int) $pdo->query("SELECT COUNT(*) FROM entreprises WHERE id = '{$entRecenteId}'")->fetchColumn();
    check('purge-comptes.php --executer efface seulement ce qui est échu', $cntEchueExec === 0 && $cntRecenteExec === 1, "echue={$cntEchueExec} recente={$cntRecenteExec} out=" . substr($outExec, 0, 200));
} finally {
    testServerStop($server);
    testResetState($pdo, true);
}

testSummary('SuperAdminTest');
