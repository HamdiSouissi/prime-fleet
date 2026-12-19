# Tests — Prime Fleet (Windows / Laragon / PowerShell)

1. Prérequis : PHP 8.3 (`curl`, `pdo_mysql`), MySQL/MariaDB démarré, Node.js, `npm install` (Playwright).
2. Base dédiée uniquement : `prime_fleet_test` (jamais `prime_fleet`).
3. Préparer la base : `php scripts/migrate.php --name=prime_fleet_test`.
4. Passe complète (PHP + JS) : `node scripts/tests-complets.mjs`.
5. Résumé généré dans `tests/output/tests-complets.txt` (logs par suite dans `tests/output/`).
6. Suites PHP seules : `node scripts/tests-complets.mjs --php`.
7. Suites JS seules : `node scripts/tests-complets.mjs --js`.
8. Une seule suite : `php tests/CloisonnementTest.php` ou `node scripts/tests-complets.mjs Cloisonnement`.
9. Surcharger la base de test : `$env:PF_TEST_DB_HOST`, `$env:PF_TEST_DB_PORT`, `$env:PF_TEST_DB_USER`, `$env:PF_TEST_DB_PASSWORD`.
10. Chaque suite PHP démarre son propre `php -S 127.0.0.1:<port> -t public` avec `tests/support/config-test.php` (ne lit jamais `config/config.php`).

## Suites disponibles

| Suite | Type | Port | Domaine couvert |
|---|---|---|---|
| `tests/CloisonnementTest.php` | PHP | 8101 | Cloisonnement multi-tenant A/B, usurpation `entreprise_id`, unicité globale e-mail |
| `tests/PermissionsTest.php` | PHP | 8102 | RBAC conducteur/gestionnaire, CSRF, `OriginGuard`, 400/401/405, en-têtes & CSP |
| `tests/MotDePasseTest.php` | PHP | 8103 | `doit_changer_mdp` bloquant, rotation session/CSRF, règle 12 car. + lettre + chiffre, 200 tirages temporaires |
| `tests/EquipeTest.php` | PHP | 8104 | Auto-désactivation/réinitialisation, dernier gestionnaire en parallèle, révocation sessions, 8 créations parallèles, `journal_audit` |
| `tests/AuthTest.php` | PHP | 8105 | Connexion, temps constant, SEC-10 (5/20/50), rate-limit 429, anti-robot, entreprise suspendue / compte inactif |
| `tests/SessionsTest.php` | PHP | 8106 | Attributs cookie `pf_session`, hash SHA-256, `sessions.persistante`, expiration, `purge.php`, config absente (503) |
| `tests/MigrationsTest.php` | PHP | 8107 | `migrate.php` sur base neuve `prime_fleet_test_migr`, idempotence, refus `--name` invalide, refus web (403) |
| `tests/pwa.test.mjs` | JS (Playwright) | 8110 | `manifest.json`, SW, `ASSET_VERSION`, purge `pf-shell-v0`, zéro `/api/` en cache, `offline.html`, 0 erreur console/CSP, 1 seul `auth.me` (1440×900 & 390×844) |
