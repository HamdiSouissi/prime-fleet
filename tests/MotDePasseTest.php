<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require testProjectRoot() . '/src/bootstrap.php';

use PrimeFleet\Services\AuthService;

$port = 8103;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

try {
    $mgr = testSignup($baseUrl, 'Entreprise Mdp', 'Marc', 'Chef', 'marc@mdp.test', 'MarcFleet2026');
    check('Inscription gestionnaire OK (201)', $mgr['response']['status'] === 201);

    // Création d'un deuxième gestionnaire (pour vérifier le blocage sur equipe.* et entreprise.*).
    $newMgrRes = testApi($baseUrl, 'equipe.create', [
        'prenom' => 'Nina',
        'nom' => 'Temp',
        'email' => 'nina@mdp.test',
        'role' => 'gestionnaire',
    ], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $tempPw = (string) ($newMgrRes['json']['data']['mot_de_passe_temporaire'] ?? '');
    check('equipe.create renvoie doitChangerMdp = true', ($newMgrRes['json']['data']['utilisateur']['doitChangerMdp'] ?? false) === true);

    // Deux sessions ouvertes avec le mot de passe temporaire.
    $s1 = testLogin($baseUrl, 'nina@mdp.test', $tempPw);
    $s2 = testLogin($baseUrl, 'nina@mdp.test', $tempPw);
    check('Connexion avec mot de passe temporaire OK (2 sessions)', $s1['response']['status'] === 200 && $s2['response']['status'] === 200);
    // Le mot de passe temporaire est affiché par groupes de 4 : le saisir avec les espaces doit fonctionner.
    $avecEspaces = trim((string) preg_replace('/(.{4})(?=.)/', '$1 ', $tempPw));
    $s3 = testLogin($baseUrl, 'nina@mdp.test', $avecEspaces);
    check('Connexion avec le mot de passe temporaire saisi par groupes de 4 (avec espaces)', $s3['response']['status'] === 200, 'HTTP ' . $s3['response']['status']);
    check('auth.me accessible avec mdp temporaire', testApi($baseUrl, 'auth.me', [], ['cookie' => $s1['cookie']])['status'] === 200);

    // Toutes les autres actions refusées (403 PASSWORD_CHANGE_REQUIRED).
    foreach (['equipe.list', 'entreprise.get', 'entreprise.update'] as $blockedAction) {
        $payload = $blockedAction === 'entreprise.update' ? ['nom' => 'Interdit'] : [];
        $res = testApi($baseUrl, $blockedAction, $payload, ['cookie' => $s1['cookie'], 'csrf' => $s1['csrf']]);
        check(
            "Mot de passe temporaire bloque {$blockedAction} (403 PASSWORD_CHANGE_REQUIRED)",
            $res['status'] === 403 && testErrorCode($res) === 'PASSWORD_CHANGE_REQUIRED',
            'HTTP ' . $res['status'] . ' code=' . (string) testErrorCode($res)
        );
    }

    // Règle de mot de passe : cas refusés.
    $badCases = [
        ['moins de 12 caractères', $tempPw, 'Abc12345678'],
        ['sans lettre', $tempPw, '1234567890123'],
        ['sans chiffre', $tempPw, 'Abcdefghijklm'],
        ['plus de 72 octets', $tempPw, str_repeat('a1', 37)],
        ['mot de passe courant', $tempPw, 'primefleet123'],
        ['identique à l\'ancien', $tempPw, $tempPw],
        ['ancien mot de passe faux', 'FauxAncien2026', 'NouveauValid2026'],
    ];
    foreach ($badCases as [$label, $old, $new]) {
        $res = testApi($baseUrl, 'auth.password', [
            'current_password' => $old,
            'new_password' => $new,
        ], ['cookie' => $s1['cookie'], 'csrf' => $s1['csrf']]);
        check(
            "auth.password refuse : {$label}",
            $res['status'] === 400 && in_array(testErrorCode($res), ['INVALID_INPUT', 'DOMAIN_ERROR'], true),
            'HTTP ' . $res['status'] . ' code=' . (string) testErrorCode($res)
        );
    }

    // Changement valide (exactement 12 caractères avec lettre et chiffre).
    $okPw = testApi($baseUrl, 'auth.password', [
        'current_password' => $tempPw,
        'new_password' => 'FleetTest123',
    ], ['cookie' => $s1['cookie'], 'csrf' => $s1['csrf']]);
    $newCookie = $okPw['cookies']['pf_session']['value'] ?? '';
    $newCsrf = (string) ($okPw['json']['data']['csrf'] ?? '');
    check('auth.password accepte 12 caractères avec lettre et chiffre (200)', $okPw['status'] === 200);
    check('Cookie pf_session tourné après auth.password', $newCookie !== '' && $newCookie !== $s1['cookie']);
    check('Jeton CSRF renouvelé après auth.password', $newCsrf !== '' && $newCsrf !== $s1['csrf']);

    // Ancien cookie et autre session révoqués.
    check('Ancien cookie s1 révoqué (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $s1['cookie']])['status'] === 401);
    check('Autre session s2 révoquée (401)', testApi($baseUrl, 'auth.me', [], ['cookie' => $s2['cookie']])['status'] === 401);

    // Accès normal rétabli.
    $afterList = testApi($baseUrl, 'equipe.list', [], ['cookie' => $newCookie]);
    check('Accès normal rétabli après auth.password (200)', $afterList['status'] === 200);

    // auth.logout reste accessible avec mot de passe temporaire.
    $resetRes = testApi($baseUrl, 'equipe.reset_password', ['id' => (string) $newMgrRes['json']['data']['utilisateur']['id']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $s3 = testLogin($baseUrl, 'nina@mdp.test', (string) ($resetRes['json']['data']['mot_de_passe_temporaire'] ?? ''));
    $logoutRes = testApi($baseUrl, 'auth.logout', [], ['cookie' => $s3['cookie']]);
    check('auth.logout permis avec mot de passe temporaire (200)', $logoutRes['status'] === 200);

    // 200 tirages du générateur de mot de passe temporaire.
    $ambiguous = ['0', 'O', '1', 'l', 'I'];
    $allValid = true;
    $badSample = '';
    for ($i = 0; $i < 200; $i++) {
        $pw = AuthService::genererMotDePasseTemporaire();
        $okLen = strlen($pw) === 12;
        $okUpper = preg_match('/[A-Z]/', $pw) === 1;
        $okLower = preg_match('/[a-z]/', $pw) === 1;
        $okDigit = preg_match('/[0-9]/', $pw) === 1;
        $okNoAmb = true;
        foreach ($ambiguous as $ch) {
            if (str_contains($pw, $ch)) {
                $okNoAmb = false;
                break;
            }
        }
        if (!$okLen || !$okUpper || !$okLower || !$okDigit || !$okNoAmb) {
            $allValid = false;
            $badSample = $pw;
            break;
        }
    }
    check('200 tirages AuthService::genererMotDePasseTemporaire valides (12 car., maj/min/chiffre, sans ambiguïté)', $allValid, $badSample);
} finally {
    testServerStop($server);
}

testSummary('MotDePasseTest');
