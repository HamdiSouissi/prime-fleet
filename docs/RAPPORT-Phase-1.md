# Rapport de fin de phase — Prime Fleet, Phase 1 (le socle)

Date : 19 décembre 2026

## 1. Résumé (5 lignes)
Le socle complet de Prime Fleet est en place : backend PHP 8.3 natif sans framework ni build, schéma MySQL `utf8mb4` multi-tenant cloisonné par `entreprise_id`, authentification sécurisée (inscription libre, connexion temps constant + SEC-10 en `429`, sessions SHA-256 respectant `sessions.persistante`, CSRF, mot de passe temporaire bloquant), gestion d'équipe et réglages entreprise réservés au gestionnaire.
Les 13 points de la revue Claude ont été corrigés sur `fix/revue-phase-1` (un commit par point) : clés imbriquées `rate_limit.auth.*` vérifiées en HTTP (`429 Retry-After: 57` à la 11e inscription), migration `002_sessions_persistante.sql`, refus du fallback `config.example.php` en web, concurrence (`SQLSTATE 23000` + `SELECT ... FOR UPDATE`), purge (`PurgeService` + `scripts/purge.php`), cache `no-cache` des assets non versionnés, police Inter locale `.woff2` (OFL), suppression de l'écran d'accueil inventé (P4/PM4 conservé) et alignement visuel sur les captures.
La recette navigateur (desktop `1440×900` + mobile `390×844`) a été exécutée : 0 erreur console JS, 1 seul appel `auth.me` au chargement initial, parcours inscription → création conducteur → mot de passe temporaire → déconnexion → mot de passe obligatoire conducteur → accueil sans véhicule validé.
Les 29 fichiers PHP passent `php -l` sans erreur, `scripts/migrate.php` est idempotent sur `prime_fleet`, et aucune faille critique n'a été relevée au contrôle statique OWASP Top 10.
Hors périmètre phase 1 : véhicules, fiches détaillées conducteurs (permis/qualifications), échéances, e-mails, coûts, IA, factures, sinistres, abonnements et traduction italienne. La suite attend la validation de Hamdi pour fusion et phase de tests automatisés.

## 2. Ce qui a été fait, lot par lot
- **Initialisation (`main`)** : dépôt Git relié à `HamdiSouissi/prime-fleet`, `.gitignore`, `.htaccess` racine, `.antigravityignore`, `AGENTS.md`, `README.md`, versionnement de `docs/`.
- **Lot 1 (`feature/socle-technique`)** : `config/config.example.php`, autoloader maison `PrimeFleet\`, `Config`, couche HTTP (`Request`, `Response` + CSP stricte, `Router`), Support (`Database`, `Logger`, `ErrorHandler`), Sécurité (`OriginGuard`, `RateLimiter`, `LoginThrottle`, `Validator`, `Roles`), points d'entrée `public/`.
- **Lot 2 (`feature/base-de-donnees`)** : migration `001_socle.sql` (5 tables InnoDB `utf8mb4_unicode_ci`, UUID v4), script CLI `scripts/migrate.php`, dépôts cloisonnés par `entreprise_id`.
- **Lot 3 (`feature/authentification`)** : `AuthService`, `routes-compte.php`, garde unique complète dans `public/api/index.php`.
- **Lot 4 (`feature/equipe-et-reglages`)** : `routes-equipe.php`, `routes-entreprise.php`, journalisation d'audit systématique.
- **Lot 5 (`feature/interface-bureau-et-mobile`)** : icônes officielles `docs/identite/`, commit `docs:` des 16 nouvelles maquettes validées, règle mot de passe (12 car. + lettre + chiffre) serveur et UI, mot de passe temporaire 12 car. (3 groupes de 4), jetons/CSS et modules ES natifs, écrans P1–P8, PM1–PM8, Réglages (7/M10), Conducteurs (3/M4/M5).
- **Lot 6 (`feature/pwa`)** : `public/manifest.json`, `public/sw.js` (`ASSET_VERSION` aligné sur `$assetVersion`, API jamais mise en cache), `public/assets/js/pwa.js`, `public/offline.html`.
- **Lot 7 (`docs/rapport-phase-1`)** : vérifications initiales et rapport.
- **Revue (`fix/revue-phase-1`)** : correction des 13 points de la revue Claude (un commit par point) + correction des 2 écarts trouvés en recette navigateur (rafraîchissement direct de l'étape 2 via événement `pf:equipe-changed` et singulier `1 conducteur` sur mobile).

## 3. Fichiers créés ou modifiés
| Fichier | Rôle | Lot |
|---|---|---|
| `README.md`, `.gitignore`, `.htaccess`, `AGENTS.md`, `.antigravityignore` | Documentation, règles Git/Apache racine et règles agent | Init |
| `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/maquettes/source/maquettes.html`, `docs/maquettes/ecrans/*.png` | Références de design (42 captures dont 16 ajoutées phase 1) | Init / Lot 5 |
| `config/config.example.php` | Modèle de configuration (`rate_limit.auth.*` imbriqué) | Lot 1 / Revue |
| `src/Config.php`, `src/bootstrap.php` | Config par clé pointée, autoloader `PrimeFleet\`, refus fallback `config.example.php` en web (503) | Lot 1 / Revue |
| `src/Http/Request.php`, `src/Http/Response.php`, `src/Http/Router.php` | Requête normalisée, réponses JSON + CSP/en-têtes, routeur POST par défaut | Lot 1 |
| `src/Support/Database.php`, `Logger.php`, `ErrorHandler.php`, `PurgeService.php` | PDO unique, journal avec masquage, erreurs génériques, purge tentatives/sessions/rate-limit | Lot 1 / Revue |
| `src/Security/OriginGuard.php`, `RateLimiter.php`, `LoginThrottle.php`, `TooManyAttemptsException.php`, `Validator.php`, `Roles.php` | Sécurité, débit, SEC-10 (`429` + `Retry-After` + `INTERVAL ? MINUTE`), validation, RBAC fail-closed | Lots 1, 3–5 / Revue |
| `public/.htaccess`, `public/.user.ini` | Sécurité Apache, `no-store` API, `no-cache` CSS/JS non versionnés, cache long `?v=` | Lot 1 / Revue |
| `public/index.php` | Coquille HTML + CSP + `$assetVersion = '2'` + lien manifest | Lots 1, 5, 6 / Revue |
| `public/api/index.php` | Point d'entrée JSON unique et garde de sécurité | Lots 1, 3, 4 / Revue |
| `database/migrations/001_socle.sql`, `002_sessions_persistante.sql` | Schéma initial 5 tables + colonne `sessions.persistante` | Lot 2 / Revue |
| `scripts/migrate.php`, `scripts/purge.php` | Scripts CLI de migration et de purge | Lot 2 / Revue |
| `src/Repositories/Repository.php`, `EntreprisesRepository.php`, `UtilisateursRepository.php`, `SessionsRepository.php`, `JournalAuditRepository.php` | Dépôts PDO cloisonnés (`FOR UPDATE`, `touchHeures`, `persistante`) | Lot 2 / Revue |
| `src/Services/AuthService.php` | Signup transactionnel (SQLSTATE 23000), login temps constant, sessions persistante/courte, purge 1/50, mdp temporaire 12 car. | Lots 3, 5 / Revue |
| `src/Api/routes-compte.php`, `routes-equipe.php`, `routes-entreprise.php` | Routes API compte, équipe (`SQLSTATE 23000`, `FOR UPDATE`), entreprise | Lots 3–5 / Revue |
| `public/assets/brand/*`, `public/assets/icons/*` | Icônes et logos officiels copiés depuis `docs/identite/` | Lot 5 |
| `public/assets/fonts/inter-latin-wght-normal.woff2`, `inter-latin-ext-wght-normal.woff2`, `OFL.txt` | Police Inter variable locale (licence SIL OFL 1.1) | Revue |
| `public/assets/css/tokens.css`, `desktop.css`, `mobile.css` | `@font-face` Inter, jetons `DESIGN.md`, styles desktop macOS et mobile iOS | Lots 5, 6 / Revue |
| `public/assets/js/api.js`, `format.js`, `icons.js`, `window-manager.js`, `app.js`, `pwa.js` | Client API, formatage `Intl`, SVG exacts, fenêtres `frameless`, barre de menus conforme, PWA sans reload parasite | Lots 5, 6 / Revue |
| `public/assets/js/screens/auth.js`, `accueil-gestionnaire.js`, `conducteurs.js`, `accueil-conducteur.js`, `reglages.js` | Écrans P1–P8, PM1–PM8, Réglages (Entreprise, Utilisateurs, Sécurité) | Lot 5 / Revue |
| `public/manifest.json`, `public/sw.js`, `public/offline.html` | Support PWA (`ASSET_VERSION = '2'`) et secours hors ligne | Lot 6 / Revue |
| `docs/captures/phase-1/*.png` | 12 captures de recette navigateur | Revue |
| `docs/RAPPORT-Phase-1.md` | Rapport de fin de phase mis à jour | Lot 7 / Revue |

## 4. Schéma de base (`001_socle.sql` + `002_sessions_persistante.sql`)
Moteur `InnoDB`, encodage `utf8mb4_unicode_ci`, identifiants exposés en UUID v4 (`CHAR(36)`).

| Table | Colonnes clés | Contraintes & index |
|---|---|---|
| `entreprises` | `id`, `nom`, `siret` (null), `pays` (`FR`), `langue` (`fr`), `fuseau`, `statut` (`active`/`suspendue`), dates | PK `(id)`, `idx_entreprise_statut (statut)` |
| `utilisateurs` | `id`, `entreprise_id`, `role` (`gestionnaire`/`conducteur`), `prenom`, `nom`, `email`, `telephone`, `password_hash`, `doit_changer_mdp`, `actif`, `derniere_connexion`, dates | PK `(id)`, `UNIQUE uq_utilisateur_email (email)`, `idx_utilisateur_entreprise_role (entreprise_id, role, actif)`, FK `entreprise_id` CASCADE |
| `sessions` | `id`, `token_hash` (SHA-256), `utilisateur_id`, `entreprise_id`, `csrf_token`, **`persistante`** (`TINYINT(1)`), `user_agent`, `expire_le`, `derniere_activite`, `cree_le` | PK `(id)`, `UNIQUE uq_session_token`, `idx_session_utilisateur`, `idx_session_entreprise`, `idx_session_expiration`, FK CASCADE |
| `tentatives_connexion` | `id` (BIGINT), `email`, `ip`, `reussie`, `cree_le` | PK `(id)`, `idx_tentative_email`, `idx_tentative_ip`, `idx_tentative_couple (ip, email, cree_le)` |
| `journal_audit` | `id` (BIGINT), `entreprise_id`, `utilisateur_id`, `action`, `cible_type`, `cible_id`, `ip`, `cree_le` | PK `(id)`, `idx_audit_entreprise_date`, `idx_audit_action`, FK SET NULL |
| `schema_migrations` | `version` (VARCHAR 100), `applique_le` | PK `(version)` (créée par `scripts/migrate.php`) |

## 5. Actions API
Toutes déclarées dans `src/Security/Roles.php` (fail-closed : toute action absente est refusée).

| Action | Méthode | Rôles autorisés | Session | Écriture / CSRF |
|---|---|---|---|---|
| `ping` | GET, POST | Public | Non | Non |
| `auth.signup` | POST | Public | Non | Non (honeypot + délai >= 2 s + CGU + débit `10/min` IP) |
| `auth.login` | POST | Public | Non | Non (SEC-10 `429` + débit `120/min` IP et `20/min` couple IP/e-mail) |
| `auth.logout` | POST | Public | Non | Non |
| `auth.me` | POST | `gestionnaire`, `conducteur` | Oui | Non |
| `auth.password` | POST | `gestionnaire`, `conducteur` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.list` | POST | `gestionnaire` | Oui | Non |
| `equipe.create` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`, `409 EMAIL_TAKEN` sur doublon) |
| `equipe.disable` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`, verrou `FOR UPDATE`) |
| `equipe.enable` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.reset_password` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `entreprise.get` | POST | `gestionnaire` | Oui | Non |
| `entreprise.update` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |

## 6. Décisions prises et écarts
- **Verrouillage SEC-10** : 5 échecs / 15 min par couple `(IP, e-mail)`, 20 par IP, 50 par e-mail ; lève désormais `TooManyAttemptsException` et renvoie **HTTP `429 RATE_LIMITED`** avec `Retry-After: 900`.
- **Sessions `persistante`** : une session courte (« Rester connecté » décoché) reste en durée courte (12 h glissantes, cookie de session) même après rafraîchissement ou changement de mot de passe.
- **Accueil gestionnaire phase 1** : l'écran « Aujourd'hui » inventé a été supprimé ; P4/PM4 reste affiché tant qu'aucun véhicule n'existe, et l'étape 2 passe à l'état « fait » dès qu'au moins un conducteur existe.
- **Conducteurs vs Gestionnaires** : « Tous les conducteurs » ne filtre que sur `role === 'conducteur'` ; les gestionnaires sont consultables dans `Réglages → Utilisateurs`.
- **Absence de textes internes** : toutes les mentions « phase 1 » / « phase 2 » visibles ont été retirées de l'interface.
- **Identité Git** : configurée localement à `Hamdi Souissi <85841080+HamdiSouissi@users.noreply.github.com>` pour tous les nouveaux commits (historique antérieur non réécrit).

## 7. Contrôle de sécurité OWASP Top 10
| Point OWASP | Résultat | Preuve (fichier et ligne) |
|---|---|---|
| Contrôle d'accès & cloisonnement | OK | Table fail-closed `src/Security/Roles.php` L30-44 ; vérification rôle `public/api/index.php` ; `entreprise_id` de session imposé dans chaque dépôt (`src/Repositories/`) |
| Injection SQL | OK | PDO `ATTR_EMULATE_PREPARES => false` (`src/Support/Database.php`). Correction de `src/Security/LoginThrottle.php` (qui concaténait auparavant la constante `self::FENETRE_MINUTES`) : utilise désormais un paramètre préparé `INTERVAL ? MINUTE`. Scan statique sur `src/` : 0 concaténation SQL, 0 `->query()`/`->exec()`. |
| XSS & CSP | OK | Scan statique sur `public/assets/js/*.js` : 0 usage de `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` (hors commentaire `format.js` L82). 0 script/style en ligne dans `index.php` et `offline.html`. CSP stricte (`src/Http/Response.php`). |
| CSRF | OK | Jeton aléatoire 32 octets lié à la session, comparé avec `hash_equals` sur `X-CSRF-Token`, conservé uniquement en mémoire JS (`public/assets/js/api.js`) + `OriginGuard`. |
| Authentification & sessions | OK | Cookie `pf_session` aléatoire 32 octets, hash SHA-256 seul en base, `HttpOnly`, `SameSite=Lax`, `Secure` en HTTPS, durée persistante (30 j) ou courte (12 h) via `sessions.persistante`, comparaison temps constant (`HASH_FACTICE`), rotation au changement de mot de passe, blocage SEC-10 `429`. |
| Concurrence & disponibilité | OK | `SQLSTATE 23000` intercepté (`auth.signup` neutre, `equipe.create` `409`), `SELECT ... FOR UPDATE` dans `equipe.disable`, clés `rate_limit.auth.*` imbriquées vérifiées en HTTP (`429 Retry-After: 57`), `PurgeService` + `scripts/purge.php`. |
| Mots de passe | OK | `PASSWORD_DEFAULT` + `password_needs_rehash`, 12 car. min + lettre + chiffre + liste courante + max 72 octets (`src/Security/Validator.php`). |
| Configuration & durcissement | OK | `src/bootstrap.php` refuse tout fallback `config.example.php` en mode web (`503` + journalisation) ; `.htaccess` racine et `public/.htaccess` (`no-store` API, `no-cache` CSS/JS non versionnés) ; `display_errors = Off`. |
| Secrets | OK | `git ls-files config/` retourne uniquement `config/config.example.php`. `config/config.php` jamais créé, lu ni commité. |
| Journaux | OK | `src/Support/Logger.php` masque `key|token|secret|password|authorization|cookie|csrf|mdp`. |
| Dépendances | OK | 0 dépendance PHP ou JS externe ; police Inter servie localement en `.woff2` (licence OFL 1.1). |

## 8. Vérifications faites et conformité aux maquettes
### Vérifications techniques (sans test automatisé)
- `php -l` sur les **29 fichiers PHP** (`config/`, `src/`, `public/`, `scripts/`) : **0 erreur**.
- `php scripts/migrate.php --name=prime_fleet` : `002_sessions_persistante` appliquée puis rejeu idempotent (`Base prime_fleet déjà à jour`).
- `php scripts/purge.php` : exécuté sans erreur.
- Vérification `rate_limit.auth.signup` en HTTP réel sur `http://127.0.0.1:8000` : requêtes 1 à 10 → `400`, requête 11 → **`429 Retry-After: 57`**.
- Vérification `LoginThrottle` sous MySQL (`EMULATE_PREPARES => false`) avec `INTERVAL ? MINUTE` : OK.
- Parcours navigateur complet (`1440×900` et `390×844`) : 0 erreur console JS, **1 seul appel `auth.me`** au chargement initial.
- Nettoyage effectué après recette : entreprise de test `Transports Recette`, tentatives `@primefleet.test`, fichiers `rate-limit` et fichier de configuration temporaire hors dépôt supprimés.

### Conformité aux maquettes (captures réelles vs références)
| Écran | Maquette de référence | Capture réelle | Écarts constatés / notes |
|---|---|---|---|
| Connexion (P1) | `docs/maquettes/ecrans/ordinateur-connexion.png` | `docs/captures/phase-1/ordinateur-connexion.png` | Conforme : une seule bordure sur le mot de passe, barre réduite avec loupe, sans dock, bon centrage. |
| Accueil gestionnaire vide (P4) | `docs/maquettes/ecrans/ordinateur-gestionnaire-accueil-vide.png` | `docs/captures/phase-1/ordinateur-gestionnaire-accueil-vide.png` | Conforme (aucun texte de phase, bouton étape 1 désactivé, barre de menus conforme). Écart mineur : fenêtre décalée légèrement à gauche (`left: 260px` vs `330px` dans la maquette). |
| Accueil gestionnaire étape 2 faite | `docs/maquettes/ecrans/ordinateur-gestionnaire-accueil-vide.png` | `docs/captures/phase-1/ordinateur-gestionnaire-accueil-etape2-faite.png` | Étape 2 en pastille verte + coche + bouton `Voir les conducteurs`. Rafraîchissement direct sans réouverture ajouté ensuite (`65d6b81`). |
| Conducteurs vide (P5) | `docs/maquettes/ecrans/ordinateur-gestionnaire-conducteurs-vide.png` | `docs/captures/phase-1/ordinateur-gestionnaire-conducteurs-vide.png` | Conforme : sans barre de titre horizontale, pastilles dans la barre latérale, placeholder `Nom, prénom, e-mail`. |
| Mot de passe temporaire (P8) | `docs/maquettes/ecrans/ordinateur-mot-de-passe-temporaire.png` | `docs/captures/phase-1/ordinateur-mot-de-passe-temporaire.png` | Conforme : 3 groupes de 4, bouton `Copier`, encart orange `Affiché une seule fois`, bouton `Terminé`. |
| Conducteurs liste & fiche (3) | `docs/maquettes/ecrans/ordinateur-gestionnaire-conducteurs.png` | `docs/captures/phase-1/ordinateur-gestionnaire-conducteurs.png` | Conforme au périmètre phase 1 (`role === 'conducteur'` uniquement ; le gestionnaire n'apparaît pas). |
| Réglages Utilisateurs & Entreprise (7) | `docs/maquettes/ecrans/ordinateur-gestionnaire-reglages.png` | `docs/captures/phase-1/ordinateur-gestionnaire-reglages-utilisateurs.png`, `ordinateur-gestionnaire-reglages-entreprise.png` | Conforme au périmètre phase 1 : pastilles dans la barre latérale, gestionnaires visibles dans `Utilisateurs`. |
| Accueil gestionnaire mobile (PM4) | `docs/maquettes/ecrans/mobile-gestionnaire-accueil-vide.png` | `docs/captures/phase-1/mobile-gestionnaire-accueil.png` | Textes exacts PM4 rétablis. Écart fonctionnel de rafraîchissement étape 2 constaté pendant la recette et corrigé dans `65d6b81`. |
| Conducteurs mobile (M4) | `docs/maquettes/ecrans/mobile-gestionnaire-conducteurs.png` | `docs/captures/phase-1/mobile-gestionnaire-conducteurs.png` | Accord singulier `1 comptes` constaté pendant la recette et corrigé dans `65d6b81` (`1 conducteur`). |
| Mot de passe obligatoire (P3) | `docs/maquettes/ecrans/ordinateur-mot-de-passe-obligatoire.png` | `docs/captures/phase-1/ordinateur-mot-de-passe-obligatoire.png` | Conforme : écran bloquant sans dock, 3 règles en direct, lien `Se déconnecter`. |
| Accueil conducteur sans véhicule (P6) | `docs/maquettes/ecrans/ordinateur-conducteur-accueil-sans-vehicule.png` | `docs/captures/phase-1/ordinateur-conducteur-accueil-sans-vehicule.png` | Conforme : 4 tuiles grisées, barre de menus conducteur avec nom et loupe, dock simplifié. |

## 9. Branches, commits et pull requests
| Branche | Commits clés | Pull Request |
|---|---|---|
| `main` | `7b30014` | (base) |
| `feature/socle-technique` | `7d1804e` | PR #1 (→ `main`) |
| `feature/base-de-donnees` | `d6ec545` | PR #2 (→ `feature/socle-technique`) |
| `feature/authentification` | `71e0fbf` | PR #3 (→ `feature/base-de-donnees`) |
| `feature/equipe-et-reglages` | `ee5a5d8` | PR #4 (→ `feature/authentification`) |
| `feature/interface-bureau-et-mobile` | `dde16bc`, `48e995b`, `b071f44` | PR #5 (→ `feature/equipe-et-reglages`) |
| `feature/pwa` | `0785649` | PR #6 (→ `feature/interface-bureau-et-mobile`) |
| `docs/rapport-phase-1` | `f63fd9c` | PR #7 (→ `feature/pwa`) |
| `fix/revue-phase-1` | `6190ff4` (pt 1), `e1a97b0` (pt 2), `0c58fb7` (pt 6), `c919586` (pt 7), `05d841d` (pt 10), `856604c` (pt 8), `d8e4f0b` (pt 9), `6ad2853` (pt 11), `1f23f52` (pt 3), `c75ecc3` (pt 4), `c8a54c8` (pt 5), `65d6b81` (recette), commit rapport | PR #8 (→ `docs/rapport-phase-1`) |

Ordre de fusion recommandé : **#1 → #2 → #3 → #4 → #5 → #6 → #7 → #8**.

## 10. Points ouverts et limites connues
- **Recette mobile PM4 après `65d6b81`** : le rafraîchissement direct de l'étape 2 (« fait ») et le singulier `1 conducteur` sont corrigés mais à revalider visuellement lors de la phase de tests.
- **Écart de placement mineur sur P4 desktop** : `left: 260px` vs `330px` dans la maquette (`1440×900`).
- **Captures restantes** : Inscription (P2), PM1–PM3, PM5–PM8 et PM4/M4 post-correctif `65d6b81` peuvent être ajoutées lors de la phase de tests Playwright.
- **HTTPS pour installation PWA réelle** : à vérifier sur mobile via tunnel HTTPS ou domaine de pré-production.

## 11. Priorités pour la phase de tests
1. **Cloisonnement multi-tenant** : deux entreprises A et B ; vérifier que A ne peut jamais lire, désactiver, réactiver ou réinitialiser un UUID de B (`404 NOT_FOUND`), unicité globale e-mail y compris en concurrence (`SQLSTATE 23000`).
2. **RBAC, CSRF & `doit_changer_mdp`** : `conducteur` bloqué (`403`) sur `equipe.*`/`entreprise.*`, écriture sans CSRF refusée (`403`), compte avec `doit_changer_mdp = 1` bloqué partout sauf `auth.me`/`auth.password`/`auth.logout`.
3. **Sessions `persistante`** : vérifier qu'une session courte (`rester_connecte: false`) conserve `persistante = 0` et une expiration en heures après `resoudre()` et après `auth.password`.
4. **Concurrence dernier gestionnaire** : deux `equipe.disable` simultanés sur les deux derniers gestionnaires actifs — un seul réussit grâce à `SELECT ... FOR UPDATE`.
5. **Limitation de débit & SEC-10** : 11e `auth.signup` en 1 min → `429 Retry-After` ; 5 échecs `auth.login` → `429 RATE_LIMITED` avec `Retry-After: 900`.
6. **PWA** : `/api/` jamais mis en cache, `offline.html` hors ligne, purge de l'ancien cache au changement de `ASSET_VERSION`, un seul appel `auth.me` à la première installation.
