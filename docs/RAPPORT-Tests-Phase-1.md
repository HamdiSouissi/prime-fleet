# Rapport de tests — Phase 1 (le socle)

## Résumé
- **8 suites exécutées** (7 suites PHP + 1 suite navigateur Playwright) via `node scripts/tests-complets.mjs`.
- **8/8 suites OK** après correction du bug mobile (commits `9003cd0` et `d3b8bcd`) : **162/162 assertions PHP réussies** et **3/3 scénarios Playwright réussis** (0 échec).
- **Bug 1 (majeur) détecté lors de la passe initiale puis corrigé** sur la branche `fix/accueil-mobile-ecouteur` : cycle de vie `AbortController` + conteneur dédié `.pf-mobile-screen` par onglet, et écouteurs `window` désabonnés à la navigation / fermeture.
- **Défaut connexe corrigé (`d3b8bcd`)** : le drapeau `ctx.openNewDriver` restait vrai après la copie superficielle `{ ...ctx, ...navCtx }` et rouvrait la feuille « Nouveau conducteur » à chaque retour sur Conducteurs mobile.
- **Écart de temps de réponse login** (10 essais initiaux) : e-mail inconnu `107,2 ms`, mauvais mot de passe `109,1 ms` (écart moyen : **`1,9 ms`**).

## Justification de l’outillage
Zéro dépendance PHP (pas de Composer ni PHPUnit), même méthode que Prime Logistics : suites PHP maison appelant une vraie instance `php -S` via cURL et `node:test` + Playwright Chromium pour la PWA et les parcours écran de bout en bout.

## Résultats par suite

Passe complète exécutée sur la branche `fix/accueil-mobile-ecouteur` (commit `d3b8bcd`), base dédiée `prime_fleet_test` migrée deux fois (`001_socle`, `002_sessions_persistante` ; 2e passage : déjà à jour). Résumé brut conservé localement dans `tests/output/tests-complets.txt` (ignoré par Git).

| Suite | Commande | Assertions / scénarios | Résultat | Durée |
| --- | --- | --- | --- | --- |
| Authentification, SEC-10 et anti-robot | `php tests/AuthTest.php` | 24/24 assertions | **OK** | 5,2 s |
| Cloisonnement entre entreprises | `php tests/CloisonnementTest.php` | 17/17 assertions | **OK** | 1,6 s |
| Équipe, concurrence et journal d’audit | `php tests/EquipeTest.php` | 20/20 assertions | **OK** | 2,3 s |
| Migrations SQL | `php tests/MigrationsTest.php` | 12/12 assertions | **OK** | 1,8 s |
| Mot de passe et mot de passe temporaire | `php tests/MotDePasseTest.php` | 22/22 assertions | **OK** | 2,7 s |
| Permissions, CSRF et garde API | `php tests/PermissionsTest.php` | 45/45 assertions | **OK** | 2,5 s |
| Sessions, config absente et purge | `php tests/SessionsTest.php` | 22/22 assertions | **OK** | 2,3 s |
| PWA et parcours navigateur (desktop + mobile + non-régression) | `node --test tests/pwa.test.mjs` | 3/3 scénarios | **OK** | 22,1 s |

### Points clés vérifiés dans les suites vertes
- **Cloisonnement** : accès inter-entreprise par UUID refusé (`404 NOT_FOUND`) sans modification en base ; `entreprise_id`/`id` injecté dans le corps ignoré ; e-mail unique globalement (`409 EMAIL_TAKEN` sur `equipe.create`, message neutre sur `auth.signup`).
- **Garde API et sécurité** : `403 FORBIDDEN` conducteur sur `equipe.*` / `entreprise.*` ; `403 CSRF_INVALID` (absent, faux, autre session) ; `403 ORIGIN_REFUSED` ; `400 UNKNOWN_ACTION` ; `405` avec `Allow` ; `401 UNAUTHENTICATED` ; en-têtes CSP sans `unsafe-inline`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store`.
- **Mots de passe** : `doitChangerMdp = true` bloque tout sauf `auth.me` / `auth.password` / `auth.logout` (`403 PASSWORD_CHANGE_REQUIRED`) ; rotation de session et de CSRF après `auth.password` ; 200 tirages conformes de `AuthService::genererMotDePasseTemporaire()`.
- **Concurrence** : 8 `equipe.create` simultanés sur le même e-mail → `1 × 201`, `7 × 409`, `0 × 500` ; désactivation mutuelle simultanée de deux gestionnaires → au moins un gestionnaire actif conservé.
- **Anti-brute force / débit** : blocage SEC-10 (5 échecs couple IP/e-mail, 20 IP, 50 e-mail) → `429 RATE_LIMITED` avec `Retry-After` ; 11e `auth.signup` en 1 min → `429` ; 21e `auth.login` par couple (IP, e-mail) → `429` ; écart de temps de réponse moyen login inconnu vs mauvais mdp : `1,9 ms`.
- **Sessions, purge et config absente** : `HttpOnly`, `SameSite=Lax`, `Path=/`, SHA-256 seul en base ; `persistante = 1` (~30 j) vs session courte (`12 h`) maintenue après vieillissement de `derniere_activite` ; `scripts/purge.php` purge tentatives > 24 h et sessions expirées ; `PRIME_FLEET_CONFIG` inexistant (copie temporaire hors dépôt) → `503` générique.
- **Migrations** : base temporaire `prime_fleet_test_migr` créée, migrée (`001_socle`, `002_sessions_persistante`), 2e passage idempotent, `--name` invalide refusé, exécution web refusée (`403`), puis base supprimée.
- **PWA desktop (`1440×900`)** : `manifest.json` valide, 4 icônes en `200`, `ASSET_VERSION` (`sw.js`) === `$assetVersion` (`index.php`), ancien cache `pf-shell-v0` supprimé à l’activation, 0 URL `/api/` en cache, 0 erreur console, 0 violation CSP, 1 seul appel `auth.me` au chargement, `offline.html` servi hors ligne.

## Bugs détectés et corrigés

### Bug 1 — Perte de l’écran Conducteurs et de la feuille « Mot de passe temporaire » sur mobile après création d’un conducteur (**Corrigé**)
- **Statut** : **Corrigé** sur `fix/accueil-mobile-ecouteur` (commit `9003cd0` ; test de non-régression `c623eef` ; défaut connexe `openNewDriver` corrigé en `d3b8bcd`).
- **Suite initialement en échec** : `tests/pwa.test.mjs` — scénario `PWA et écrans principaux en mobile 390x844` (timeout 30 s à la ligne 162 sur `.pf-pbox-m span`, après que `waitForSelector('.pf-pbox-m span')` ligne 154 ait brièvement réussi).
- **Sortie d’erreur** :
  ```text
  locator.textContent: Timeout 30000ms exceeded.
    - waiting for locator('.pf-pbox-m span')
      at executerScenario (C:\laragon\www\prime-fleet\tests\pwa.test.mjs:162:88)
  ```
- **Fichiers et lignes** :
  - `public/assets/js/screens/accueil-gestionnaire.js` lignes `169–189` (et `165–166` où `container.textContent = ''` vide le conteneur partagé).
  - `public/assets/js/app.js` lignes `311` et `324` (`mobileContent` est un unique `<main class="pf-mobile-content">` partagé entre tous les onglets mobiles).
  - Déclencheur : `public/assets/js/screens/conducteurs.js` lignes `551–558` (`window.dispatchEvent(new CustomEvent('pf:equipe-changed'))` juste avant `openTempPasswordSheet(...)`, laquelle monte la feuille dans `container`, lignes `484–485`).
- **Cause racine** :
  `renderAccueilGestionnaireMobile(container, ctx)` enregistre un écouteur `onEquipeChanged` sur `window` qui vérifie `if (!container.isConnected)` pour se désabonner. Sur mobile, `container` est `mobileContent`, qui reste toujours connecté au DOM même après navigation vers l’onglet Conducteurs. Lorsque `conducteurs.js` émet `pf:equipe-changed` à la création d’un conducteur, l’écouteur resté actif de l’Accueil appelle `refresh()` → `listEquipe()` → `renderOnboardingMobile(container, ...)`, qui exécute `container.textContent = ''` et **détruit l’écran Conducteurs ainsi que la feuille affichant le mot de passe temporaire affiché une seule fois**. De plus, revenir sur Accueil mobile empile un nouvel écouteur à chaque visite (fuite d’écouteurs).
- **Étapes de reproduction** :
  1. Ouvrir Prime Fleet en largeur mobile (`390×844`) et se connecter en tant que gestionnaire (l’accueil mobile est affiché en premier).
  2. Cliquer sur **« Ajouter un conducteur »** (navigation vers Conducteurs dans `mobileContent`).
  3. Remplir Prénom, Nom, E-mail et soumettre le formulaire.
- **Attendu** : la feuille « Mot de passe temporaire » reste affichée avec le mot de passe unique lisible jusqu’au clic sur **« Terminé »**.
- **Obtenu** : la feuille apparaît brièvement puis disparaît immédiatement lorsque `listEquipe()` de l’écouteur zombie résout ; l’écran est remplacé par l’accueil mobile et le gestionnaire perd l’accès au mot de passe temporaire généré.
- **Gravité** : **Majeur** (perte immédiate d’un mot de passe temporaire affiché une seule fois sur mobile + fuite d’écouteurs à chaque retour sur l’accueil).
- **Correctif appliqué (`9003cd0`, `d3b8bcd`)** :
  - `public/assets/js/app.js` : `navigateMobile` crée désormais un conteneur neuf `div.pf-mobile-screen` inséré par `mobileContent.replaceChildren(screenEl)`, gère un `AbortController` annulé à chaque navigation (et un `shellController` annulé à la déconnexion / remontage du shell), et ne laisse plus persister `openNewDriver` entre navigations (consommé en une fois sur desktop, passé en valeur locale sur mobile).
  - `public/assets/js/window-manager.js` : `AbortController` créé par fenêtre et annulé à la fermeture (`close`) ou à l’annulation du signal parent ; écouteur `keydown` attaché avec `{ signal }`.
  - `public/assets/js/screens/accueil-gestionnaire.js`, `conducteurs.js`, `reglages.js` : écouteurs `pf:equipe-changed` enregistrés avec `{ signal }`, filtrés selon le format actif (`matchMedia('(max-width: 999px)')`) pour éviter les doubles requêtes, et garde-fous `signal?.aborted || !container.isConnected` avant toute écriture DOM après appel asynchrone.
- **Vérifications après correction** :
  - Nouveau test dans `tests/pwa.test.mjs` (`c623eef`) : la feuille « Mot de passe temporaire » reste affichée 3 s puis jusqu’au clic sur « Terminé » ; après 5 allers-retours Accueil ↔ Conducteurs, **1 seule requête `equipe.list`** part lors de la création d’un conducteur.
  - Passe complète `node scripts/tests-complets.mjs` : **8/8 suites OK** (`pwa.test.mjs` : 3/3 scénarios passés en `22,1 s`).
  - Contrôle manuel `390×844` : accueil, création conducteur, feuille mot de passe stable après 3 s (12 caractères, sans débordement `scrollWidth === 390`), retour accueil avec étape 2 passée à `is-done` / bouton « Voir ».

## Limites de l’environnement de test
- **IP unique (`127.0.0.1`)** : toutes les requêtes partagent la même adresse IP ; les suites vident `tentatives_connexion`, `sessions` et `storage/cache/rate-limit/` avant chaque scénario sensible au débit.
- **Serveur intégré `php -S`** : mono-processus et ne lit pas `.htaccess` (uniquement `public/api/index.php` et `public/index.php`). Les appels parallèles (`curl_multi`) restent représentatifs pour les verrous MySQL (`SELECT ... FOR UPDATE`, contrainte `UNIQUE`) mais ne simulent pas la concurrence multi-workers d’Apache/PHP-FPM.
- **Protocole HTTP local** : absence de TLS sur `http://127.0.0.1:<port>`.
- **Horloge locale** : la simulation de vieillissement de session et de purge passe par des `UPDATE`/`INSERT` ciblés en base `prime_fleet_test` uniquement.

## Ce qui n’a pas pu être testé et pourquoi
- **Drapeau cookie `Secure` et en-tête `HSTS`** : non observables en HTTP local (`127.0.0.1`). À vérifier en préproduction HTTPS.
- **Règles Apache `.htaccess`** (refus hors `public/`, désactivation du listing de dossiers, en-tête `Cache-Control: no-cache` sur `.js`/`.css` non versionnés) : `php -S` ignore `.htaccess`. À vérifier sur Apache/Laragon ou en préproduction.
- **Invite réelle d’installation PWA** (Chrome Android `beforeinstallprompt` et parcours iOS Safari « Sur l’écran d’accueil ») : non automatisable fidèlement dans Chromium headless.
