# Rapport de fin de phase — Prime Fleet, Phase 1 (le socle)

Date : 19 décembre 2026

## 1. Résumé (5 lignes)
Le socle complet de Prime Fleet est en place : backend PHP 8.3 natif sans framework ni build, schéma MySQL `utf8mb4` multi-tenant cloisonné par `entreprise_id`, authentification sécurisée (inscription libre, connexion temps constant + SEC-10, sessions SHA-256, CSRF, mot de passe temporaire bloquant), gestion d'équipe et réglages entreprise réservés au gestionnaire.
Côté interface, tous les écrans de phase 1 couverts par les maquettes validées (24 vues bureau + mobile, incluant les 16 maquettes ajoutées : P1–P8 et PM1–PM8) sont livrés à l'identique des jetons et composants de `docs/DESIGN.md`, avec la règle de mot de passe (12 caractères min, lettre + chiffre) appliquée côté serveur et côté interface.
Le lien web installable (PWA : `manifest.json`, `sw.js` sans mise en cache de l'API, bandeau d'installation Android/iOS et rechargement lors d'une mise à jour, page `offline.html`) est livré.
Les 26 fichiers PHP passent `php -l` sans erreur, `scripts/migrate.php` est idempotent sur `prime_fleet`, et aucune faille critique n'a été relevée au contrôle statique OWASP Top 10.
Il reste hors périmètre phase 1 (volontairement non codé) : véhicules, fiches détaillées conducteurs (permis/qualifications), échéances, e-mails, coûts, IA, factures, sinistres, abonnements et traduction italienne ; ainsi que le parcours manuel complet dans le navigateur sur `http://prime-fleet.test` (à effectuer une fois le VirtualHost Laragon et `config/config.php` locaux configurés) et la phase de tests automatisés.

## 2. Ce qui a été fait, lot par lot
- **Initialisation (`main`)** : dépôt Git relié à `HamdiSouissi/prime-fleet`, `.gitignore`, `.htaccess` racine, `.antigravityignore`, `AGENTS.md`, `README.md`, versionnement de `docs/` (guides et maquettes d'origine).
- **Lot 1 (`feature/socle-technique`)** : `config/config.example.php`, autoloader maison `PrimeFleet\`, `Config`, couche HTTP (`Request`, `Response` + CSP stricte et en-têtes de sécurité, `Router`), Support (`Database`, `Logger` avec masquage, `ErrorHandler`), Sécurité (`OriginGuard`, `RateLimiter`, `LoginThrottle` SEC-10, `Validator`, `Roles`), points d'entrée `public/` (`.htaccess`, `.user.ini`, `offline.html`, `index.php`, `api/index.php`).
- **Lot 2 (`feature/base-de-donnees`)** : migration `001_socle.sql` (5 tables InnoDB `utf8mb4_unicode_ci`, UUID v4), script CLI `scripts/migrate.php` (`--name=`), dépôts `Repository` (transactions réentrantes + `entreprise_id` imposé), `EntreprisesRepository`, `UtilisateursRepository`, `SessionsRepository`, `JournalAuditRepository`.
- **Lot 3 (`feature/authentification`)** : `AuthService` (inscription transactionnelle, connexion temps constant avec hash bcrypt factice valide, rotation du jeton au changement de mot de passe, cookie `pf_session` glissant 30 j), `routes-compte.php` (`ping`, `auth.signup` anti-robot honeypot + délai minimal + CGU, `auth.login`, `auth.logout`, `auth.me`, `auth.password`), garde unique complète dans `public/api/index.php`.
- **Lot 4 (`feature/equipe-et-reglages`)** : `routes-equipe.php` (`equipe.list`, `equipe.create`, `equipe.disable`, `equipe.enable`, `equipe.reset_password` avec protection du dernier gestionnaire actif et révocation des sessions), `routes-entreprise.php` (`entreprise.get`, `entreprise.update`), audit systématique.
- **Lot 5 (`feature/interface-bureau-et-mobile`)** : copie des icônes officielles `docs/identite/`, commit `docs:` dédié des 16 nouvelles maquettes validées, règle mot de passe renforcée (12 car. + lettre + chiffre) côté serveur et UI, mot de passe temporaire 12 car. (3 groupes de 4), jetons/CSS exacts (`tokens.css`, `desktop.css`, `mobile.css`), modules ES (`api.js`, `format.js`, `icons.js`, `window-manager.js`, `app.js`), tous les écrans phase 1 : Accueil gestionnaire (1/P4 & M1/PM4), Conducteurs (3/P5/P7/P8 & M4/M5/PM5/PM7/PM8), Réglages (7 & M10), Accueil conducteur sans véhicule (P6 & PM6), Connexion (P1 & PM1), Inscription (P2 & PM2), Mot de passe obligatoire (P3 & PM3).
- **Lot 6 (`feature/pwa`)** : `public/manifest.json`, `public/sw.js` (`ASSET_VERSION = '1'` aligné sur `$assetVersion = '1'`, exclusion stricte `/api/`), `public/assets/js/pwa.js` (installation Android/desktop, guide iOS Safari, mise à jour avec rechargement), `public/offline.html` stylée sans script/style en ligne.
- **Lot 7 (`docs/rapport-phase-1`)** : vérifications finales (`php -l`, `migrate.php`, scan statique OWASP) et rédaction du présent rapport.

## 3. Fichiers créés ou modifiés
| Fichier | Rôle | Lot |
|---|---|---|
| `README.md`, `.gitignore`, `.htaccess`, `AGENTS.md`, `.antigravityignore` | Documentation, règles Git/Apache racine et règles agent | Init |
| `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/maquettes/source/maquettes.html`, `docs/maquettes/ecrans/*.png` | Références de design (42 captures dont 16 ajoutées phase 1) | Init / Lot 5 |
| `config/config.example.php` | Modèle de configuration (sans secret) | Lot 1 |
| `src/Config.php`, `src/bootstrap.php` | Config par clé pointée, autoloader `PrimeFleet\`, fuseau, gestion d'erreurs | Lot 1 |
| `src/Http/Request.php`, `src/Http/Response.php`, `src/Http/Router.php` | Requête normalisée, réponses JSON + CSP/en-têtes, routeur POST par défaut | Lot 1 |
| `src/Support/Database.php`, `src/Support/Logger.php`, `src/Support/ErrorHandler.php` | PDO unique obligatoire, journal avec masquage, erreurs génériques | Lot 1 |
| `src/Security/OriginGuard.php`, `RateLimiter.php`, `LoginThrottle.php`, `Validator.php`, `Roles.php` | Origine/en-têtes, débit, blocage SEC-10, validation (mdp 12+ lettre+chiffre), RBAC fail-closed | Lots 1, 3, 4, 5 |
| `public/.htaccess`, `public/.user.ini` | Sécurité Apache, `-Indexes`, `no-store` API, cache assets versionnés | Lot 1 |
| `public/index.php` | Coquille HTML + CSP + `$assetVersion = '1'` + lien manifest | Lots 1, 5, 6 |
| `public/api/index.php` | Point d'entrée JSON unique et garde de sécurité | Lots 1, 3, 4 |
| `database/migrations/001_socle.sql` | Schéma initial 5 tables (`utf8mb4_unicode_ci`) | Lot 2 |
| `scripts/migrate.php` | Migration CLI uniquement (`--name=`, `schema_migrations`) | Lot 2 |
| `src/Repositories/Repository.php`, `EntreprisesRepository.php`, `UtilisateursRepository.php`, `SessionsRepository.php`, `JournalAuditRepository.php` | Dépôts PDO cloisonnés par `entreprise_id` de session | Lot 2 |
| `src/Services/AuthService.php` | Signup transactionnel, login temps constant, sessions SHA-256, rotation, mdp temporaire 12 car. | Lots 3, 5 |
| `src/Api/routes-compte.php` | Routes `ping` et `auth.*` | Lot 3 |
| `src/Api/routes-equipe.php` | Routes `equipe.*` (gestionnaire) | Lots 4, 5 |
| `src/Api/routes-entreprise.php` | Routes `entreprise.*` (gestionnaire) | Lot 4 |
| `public/assets/brand/*`, `public/assets/icons/*` | Icônes et logos officiels copiés depuis `docs/identite/` | Lot 5 |
| `public/assets/css/tokens.css`, `desktop.css`, `mobile.css` | Jetons exacts `DESIGN.md`, styles desktop macOS et mobile iOS | Lots 5, 6 |
| `public/assets/js/api.js`, `format.js`, `icons.js`, `window-manager.js`, `app.js` | Client API (CSRF mémoire), formatage `Intl`, SVG exacts, gestionnaire de fenêtres, orchestrateur | Lots 5, 6 |
| `public/assets/js/screens/auth.js` | Connexion (P1/PM1), Inscription (P2/PM2), Mot de passe obligatoire (P3/PM3) | Lot 5 |
| `public/assets/js/screens/accueil-gestionnaire.js` | Accueil gestionnaire (1/M1) et état vide (P4/PM4) | Lot 5 |
| `public/assets/js/screens/conducteurs.js` | Conducteurs (3/M4/M5), état vide (P5/PM5), feuilles Nouveau conducteur (P7/PM7) et Mot de passe temporaire (P8/PM8) | Lot 5 |
| `public/assets/js/screens/accueil-conducteur.js` | Accueil conducteur sans véhicule (P6/PM6) | Lot 5 |
| `public/assets/js/screens/reglages.js` | Réglages Entreprise & Sécurité (7/M10) | Lot 5 |
| `public/manifest.json`, `public/sw.js`, `public/assets/js/pwa.js`, `public/offline.html` | Support PWA complet et secours hors ligne | Lot 6 |
| `docs/RAPPORT-Phase-1.md` | Rapport de fin de phase | Lot 7 |

## 4. Schéma de base (`database/migrations/001_socle.sql`)
Moteur `InnoDB`, encodage `utf8mb4_unicode_ci`, identifiants exposés en UUID v4 (`CHAR(36)`).

| Table | Colonnes clés | Contraintes & index |
|---|---|---|
| `entreprises` | `id`, `nom`, `siret` (null), `pays` (`FR`), `langue` (`fr`), `fuseau`, `statut` (`active`/`suspendue`), dates | PK `(id)`, `idx_entreprise_statut (statut)` |
| `utilisateurs` | `id`, `entreprise_id`, `role` (`gestionnaire`/`conducteur`), `prenom`, `nom`, `email`, `telephone`, `password_hash`, `doit_changer_mdp`, `actif`, `derniere_connexion`, dates | PK `(id)`, `UNIQUE uq_utilisateur_email (email)`, `idx_utilisateur_entreprise_role (entreprise_id, role, actif)`, FK `entreprise_id` CASCADE |
| `sessions` | `id`, `token_hash` (SHA-256), `utilisateur_id`, `entreprise_id`, `csrf_token`, `user_agent`, `expire_le`, `derniere_activite`, `cree_le` | PK `(id)`, `UNIQUE uq_session_token`, `idx_session_utilisateur`, `idx_session_entreprise`, `idx_session_expiration`, FK CASCADE |
| `tentatives_connexion` | `id` (BIGINT), `email`, `ip`, `reussie`, `cree_le` | PK `(id)`, `idx_tentative_email`, `idx_tentative_ip`, `idx_tentative_couple (ip, email, cree_le)` |
| `journal_audit` | `id` (BIGINT), `entreprise_id`, `utilisateur_id`, `action`, `cible_type`, `cible_id`, `ip`, `cree_le` | PK `(id)`, `idx_audit_entreprise_date`, `idx_audit_action`, FK SET NULL |
| `schema_migrations` | `version` (VARCHAR 100), `applique_le` | PK `(version)` (créée par `scripts/migrate.php`) |

## 5. Actions API
Toutes déclarées dans `src/Security/Roles.php` (politique fail-closed : toute action absente est refusée).

| Action | Méthode | Rôles autorisés | Session | Écriture / CSRF |
|---|---|---|---|---|
| `ping` | GET, POST | Public | Non | Non |
| `auth.signup` | POST | Public | Non | Non (honeypot + délai >= 2 s + CGU + débit IP) |
| `auth.login` | POST | Public | Non | Non (SEC-10 + débit IP et couple IP/e-mail) |
| `auth.logout` | POST | Public | Non | Non |
| `auth.me` | POST | `gestionnaire`, `conducteur` | Oui | Non |
| `auth.password` | POST | `gestionnaire`, `conducteur` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.list` | POST | `gestionnaire` | Oui | Non |
| `equipe.create` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.disable` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.enable` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `equipe.reset_password` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |
| `entreprise.get` | POST | `gestionnaire` | Oui | Non |
| `entreprise.update` | POST | `gestionnaire` | Oui | Oui (`X-CSRF-Token`) |

## 6. Décisions prises et écarts
- **Verrouillage SEC-10** (validé par Hamdi) : 5 échecs / 15 min par couple `(IP, e-mail)`, 20 par IP, 50 par e-mail (`src/Security/LoginThrottle.php`).
- **E-mail unique globalement** (validé par Hamdi) : connexion par e-mail seul sans sélecteur d'entreprise.
- **Mot de passe temporaire bloquant** conservé dans la garde API ; mode « Voir en tant que » retiré.
- **Base de données obligatoire** : aucun mode sans base (contrairement à Prime Logistics V1.1).
- **Règle de mot de passe** (validée avec les 16 maquettes) : 12 caractères min, au moins une lettre et un chiffre, hors liste locale courante, différent du mot de passe temporaire. Mot de passe temporaire généré sur **12 caractères** (3 groupes de 4, sans ambiguïté, garantissant majuscule + minuscule + chiffre) pour correspondre exactement à P8/PM8.
- **Dock Phase 1** : affiche uniquement les applications disponibles en phase 1 (Accueil, Conducteurs, Réglages pour gestionnaire ; Accueil, Réglages pour conducteur), sans icône vide pour les phases 2–6.
- **Ordre dans `public/api/index.php`** : `OriginGuard` → action déclarée & méthode → session → mot de passe temporaire → rôle → CSRF → limitation de débit (vérifier l'existence de l'action avant sa méthode permet de répondre 400 sur action inconnue et 405 sur méthode refusée pour une action déclarée).
- **Identité Git locale** : `Prime Fleet <dev@localhost>` (aucune identité globale n'était configurée sur la machine).

## 7. Contrôle de sécurité OWASP Top 10
| Point OWASP | Résultat | Preuve (fichier et ligne) |
|---|---|---|
| Contrôle d'accès & cloisonnement | OK | Table fail-closed `src/Security/Roles.php` L30-44 ; vérification rôle `public/api/index.php` L77-79 ; `entreprise_id` de session imposé dans `src/Repositories/Repository.php` L14-24, `UtilisateursRepository.php` L15,27,48,79,88,97, `EntreprisesRepository.php` L15,23, `SessionsRepository.php` L26,48,60,68,78,89 |
| Injection SQL | OK | PDO `ATTR_EMULATE_PREPARES => false` (`src/Support/Database.php` L35). Scan statique sur `src/` : 0 concaténation SQL, 0 `->query()`/`->exec()` |
| XSS & CSP | OK | Scan statique sur `public/assets/js/*.js` : 0 usage de `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` (hors commentaire `format.js` L82). 0 script/style en ligne dans `index.php` et `offline.html`. CSP stricte `default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'` (`src/Http/Response.php` L19-32) |
| CSRF | OK | Jeton aléatoire 32 octets lié à la session, comparé avec `hash_equals` sur `X-CSRF-Token` (`public/api/index.php` L81-89), conservé uniquement en mémoire JS (`public/assets/js/api.js` L3-8) + `OriginGuard` (`src/Security/OriginGuard.php`) |
| Authentification & sessions | OK | Cookie `pf_session` aléatoire 32 octets (`src/Services/AuthService.php` L109,201), seul hash SHA-256 stocké (`AuthService.php` L61-63), `HttpOnly`, `SameSite=Lax`, `Secure` en HTTPS (`AuthService.php` L385-387,397-399), comparaison temps constant avec `HASH_FACTICE` (`AuthService.php` L29,167), rotation au changement de mot de passe (`AuthService.php` L323-346), blocage SEC-10 (`src/Security/LoginThrottle.php`) |
| Mots de passe | OK | `PASSWORD_DEFAULT` + `password_needs_rehash` (`AuthService.php` L84,196), 12 car. min + lettre + chiffre + liste courante + max 72 octets (`src/Security/Validator.php` L100-124) |
| Configuration & durcissement | OK | `.htaccess` racine bloque tout hors `public/` ; `public/.htaccess` (`Options -Indexes -MultiViews`, `no-store` API, refus fichiers sensibles) ; `public/.user.ini` (`display_errors = Off`) ; erreurs génériques (`src/Support/ErrorHandler.php` L48-50,67-69) |
| Secrets | OK | `git ls-files config/` retourne uniquement `config/config.example.php`. `config/config.php` jamais lu ni commité |
| Journaux | OK | `src/Support/Logger.php` L9 masque `key|token|secret|password|authorization|cookie|csrf|mdp` par `[REDACTED]` ; aucun mot de passe ni jeton transmis à `JournalAuditRepository` |
| Dépendances | OK | 0 dépendance PHP ou JS externe (pas de `composer.json`, pas de `package.json`, pas de CDN) |

## 8. Vérifications faites et conformité aux maquettes
### Vérifications techniques (sans test automatisé)
- `php -l` sur les **26 fichiers PHP** (`config/`, `src/`, `public/`, `scripts/`) : **0 erreur**.
- `php scripts/migrate.php --name=prime_fleet` : 1re exécution OK (`1 migration(s) appliquée(s) sur prime_fleet`), 2e exécution OK (`Base prime_fleet déjà à jour`).
- `public/manifest.json` : JSON valide (4 icônes officielles).
- `ASSET_VERSION` (`public/sw.js` L2) === `$assetVersion` (`public/index.php` L10) === `'1'`.
- Scan statique JS (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`) et HTML/PHP (script/style inline) : **0 violation**.

### Conformité aux maquettes (écran par écran)
*Note : le parcours navigateur réel avec captures comparatives n'a pas encore été exécuté dans ce tour (VirtualHost `prime-fleet.test` et `config/config.php` local à configurer sur Laragon). Les valeurs CSS, structures et SVG ont été recopiés exactement de `docs/maquettes/source/maquettes.html`, `docs/DESIGN.md` et `docs/DESIGN-ICONES.md`.*

| Écran | Référence | État | Écarts / notes |
|---|---|---|---|
| Connexion (P1 / PM1) | `ordinateur-connexion.png`, `mobile-connexion.png` | Implémenté | Capture navigateur à faire |
| Inscription (P2 / PM2) | `ordinateur-inscription.png`, `mobile-inscription.png` | Implémenté | Capture navigateur à faire |
| Mot de passe obligatoire (P3 / PM3) | `ordinateur-mot-de-passe-obligatoire.png`, `mobile-mot-de-passe-obligatoire.png` | Implémenté | Capture navigateur à faire |
| Accueil gestionnaire vide (P4 / PM4) | `ordinateur-gestionnaire-accueil-vide.png`, `mobile-gestionnaire-accueil-vide.png` | Implémenté | Étapes 1 et 3 grisées « Disponible en phase 2 » / « Après le premier véhicule » (cohérent périmètre phase 1) |
| Accueil gestionnaire (1 / M1) | `ordinateur-gestionnaire-accueil.png`, `mobile-gestionnaire-accueil.png` | Implémenté (périmètre phase 1) | KPI et raccourcis limités aux données phase 1 (comptes/conducteurs/réglages) |
| Conducteurs vide (P5 / PM5) | `ordinateur-gestionnaire-conducteurs-vide.png`, `mobile-gestionnaire-conducteurs-vide.png` | Implémenté | Compteurs à 0, état vide fidèle |
| Conducteurs liste & fiche (3 / M4 / M5) | `ordinateur-gestionnaire-conducteurs.png`, `mobile-gestionnaire-conducteurs.png`, `mobile-gestionnaire-fiche-conducteur.png` | Implémenté (périmètre phase 1) | Actions disponibles : Créer, Désactiver/Réactiver, Réinitialiser le mot de passe. Permis/véhicule/amendes arrivent en phases 2 et 6 |
| Nouveau conducteur (P7 / PM7) | `ordinateur-gestionnaire-nouveau-conducteur.png`, `mobile-gestionnaire-nouveau-conducteur.png` | Implémenté | Champ « Véhicule affecté » volontairement omis en phase 1 (véhicules en phase 2) |
| Mot de passe temporaire (P8 / PM8) | `ordinateur-mot-de-passe-temporaire.png`, `mobile-mot-de-passe-temporaire.png` | Implémenté | 12 caractères en 3 groupes de 4, copie presse-papiers, encart orange unique |
| Réglages (7 / M10) | `ordinateur-gestionnaire-reglages.png`, `mobile-gestionnaire-reglages.png` | Implémenté (sections phase 1) | Sections livrées : Entreprise (modification du nom) et Sécurité (déconnexion). Autres sections en phases suivantes |
| Accueil conducteur sans véhicule (P6 / PM6) | `ordinateur-conducteur-accueil-sans-vehicule.png`, `mobile-conducteur-accueil-sans-vehicule.png` | Implémenté | 4 actions à opacité `.45` avec libellé exact |

## 9. Branches, commits et pull requests
| Branche | Dernier commit | Pull Request |
|---|---|---|
| `main` | `7b30014` — `chore: initialisation du dépôt Prime Fleet` | (base) |
| `feature/socle-technique` | `7d1804e` — `feat: ajoute le socle technique PHP et API` | PR #1 (→ `main`) |
| `feature/base-de-donnees` | `d6ec545` — `feat: ajoute le schéma SQL, migrate.php et les dépôts` | PR #2 (→ `feature/socle-technique`) |
| `feature/authentification` | `71e0fbf` — `feat: implémente l'authentification, les sessions et le CSRF` | PR #3 (→ `feature/base-de-donnees`) |
| `feature/equipe-et-reglages` | `ee5a5d8` — `feat: ajoute la gestion d'équipe et des réglages entreprise` | PR #4 (→ `feature/authentification`) |
| `feature/interface-bureau-et-mobile` | `dde16bc`, `48e995b` (`docs:`), `b071f44` (`feat:`) | PR #5 (→ `feature/equipe-et-reglages`) |
| `feature/pwa` | `0785649` — `feat: ajoute le manifeste PWA, le service worker et le bandeau d'installation` | PR #6 (→ `feature/interface-bureau-et-mobile`) |
| `docs/rapport-phase-1` | commit du présent rapport | PR #7 (→ `feature/pwa`) |

Ordre de fusion recommandé : **#1 → #2 → #3 → #4 → #5 → #6 → #7**.

## 10. Points ouverts, limites connues et questions pour Hamdi
1. **Recette visuelle dans le navigateur** : à faire une fois `http://prime-fleet.test` configuré dans Laragon et `config/config.php` créé localement (captures comparatives écran par écran avec `docs/maquettes/ecrans/`).
2. **Police Inter en local** : la pile utilise `-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui, sans-serif` sans CDN ; les fichiers `.woff2` Inter ne sont pas encore dans `public/assets/fonts/` (repli système hors Apple). À ajouter si souhaité pour rendu identique sous Windows/Android.
3. **Code de retour `LoginThrottle`** : `DomainException` renvoie actuellement `401 LOGIN_REFUSED` avec le message « Trop de tentatives. Réessayez dans 15 minutes. » — confirmer si tu préfères un `429 RATE_LIMITED` dédié.
4. **Hôte local et HTTPS** : le service worker et l'installation PWA nécessitent HTTPS (hors `localhost`/`127.0.0.1`) ; en recette sur téléphone, utiliser `localhost` (port-forwarding) ou un tunnel HTTPS temporaire.

## 11. Priorités pour la phase de tests
1. **Cloisonnement multi-tenant** : deux entreprises A et B ; vérifier que A ne peut jamais lire, désactiver, réactiver ou réinitialiser un UUID de B (`404 NOT_FOUND`), et que les e-mails sont uniques globalement (`409 EMAIL_TAKEN` sur `equipe.create`, message neutre sur `auth.signup`).
2. **RBAC & CSRF** : vérifier qu'un `conducteur` reçoit `403 FORBIDDEN` sur toutes les actions `equipe.*` et `entreprise.*`, qu'une écriture sans ou avec mauvais `X-CSRF-Token` reçoit `403 CSRF_INVALID`, et qu'une action absente de `Roles` reçoit `400 UNKNOWN_ACTION`.
3. **Mot de passe temporaire bloquant** : un compte avec `doit_changer_mdp = 1` est bloqué (`403 PASSWORD_CHANGE_REQUIRED`) sur tout sauf `auth.me`, `auth.password`, `auth.logout`. Vérifier la règle 12 car. + lettre + chiffre (serveur et UI), et le rejet du mot de passe temporaire identique.
4. **Règles d'équipe** : interdiction de se désactiver ou de réinitialiser son propre mot de passe, interdiction de désactiver le dernier gestionnaire actif, révocation immédiate des sessions lors de `equipe.disable` et `equipe.reset_password`.
5. **Anti-brute force & anti-robot** : blocage SEC-10 (5 échecs couple IP/e-mail, 20 IP, 50 e-mail en 15 min), rejet du champ piège `website` et du délai < 2 s sur `auth.signup`, rejet sans CGU.
6. **PWA** : vérifier que `/api/` n'entre jamais dans le cache du service worker, que `offline.html` s'affiche hors ligne, et que le changement de `ASSET_VERSION` purge bien l'ancien cache.
