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
11. `DocumentsTest.php` et le serveur JS de `scripts/tests-complets.mjs` passent `-d upload_max_filesize=12M -d post_max_size=14M` (car `php -S` ne lit pas `public/.user.ini`).
12. `AffectationsTest.php` passe `PHP_CLI_SERVER_WORKERS=8` dans l'environnement du serveur de test pour tester la concurrence (pris en charge sur Linux/macOS ; ignoré par PHP CLI server sous Windows où `pcntl_fork` n'existe pas).
13. `tests/support/fixtures-documents.php` génère dynamiquement les fichiers de test (PDF valide, faux PDF PHP, SVG XSS, fichier vide, PDF > 10 Mo, PNG valide, bombe PNG 20 000 × 20 000 px, JPEG corrompu, stub HEIC, JPEG avec EXIF GPS + Orientation 6).

## Suites disponibles

| Suite | Type | Port | Domaine couvert |
|---|---|---|---|
| `tests/CloisonnementTest.php` | PHP | 8101 | Cloisonnement multi-tenant A/B, usurpation `entreprise_id`, unicité globale e-mail |
| `tests/PermissionsTest.php` | PHP | 8102 | RBAC conducteur/gestionnaire, CSRF, `OriginGuard`, 400/401/405, en-têtes & CSP |
| `tests/MotDePasseTest.php` | PHP | 8103 | `doit_changer_mdp` bloquant, rotation session/CSRF, règle 12 car. + lettre + chiffre, 200 tirages temporaires |
| `tests/EquipeTest.php` | PHP | 8104 | Auto-désactivation/réinitialisation, dernier gestionnaire en parallèle, révocation sessions, 8 créations parallèles, `journal_audit` |
| `tests/AuthTest.php` | PHP | 8105 | Connexion, temps constant, SEC-10 (5/20/50), rate-limit 429, anti-robot, entreprise suspendue / compte inactif |
| `tests/SessionsTest.php` | PHP | 8106 | Attributs cookie `pf_session`, hash SHA-256, `sessions.persistante`, expiration, `purge.php`, config absente (503) |
| `tests/MigrationsTest.php` | PHP | 8107 | `migrate.php` sur base neuve `prime_fleet_test_migr` (001 à 004), idempotence, contraintes uniques et clés étrangères, refus `--name` invalide, refus web (403) |
| `tests/CloisonnementPhase2Test.php` | PHP | 8108 | Cloisonnement multi-tenant A/B sur toutes les actions phase 2 (véhicules, affectations, qualifications, documents, `equipe.update`) |
| `tests/DocumentsTest.php` | PHP | 8109 | Envois/lectures fichiers, formats refusés, > 10 Mo, bombe PNG, nettoyage EXIF/GPS + Orientation 6, miniature, permissions conducteur, CSRF/Origin, rate-limit 21e envoi, suppression disque + DB |
| `tests/AffectationsTest.php` | PHP | 8111 | Concurrence 8× `affectations.assign` et `assign` vs `archive`, réaffectation la veille, refus futur/chevauchement, refus gestionnaire, clôture à `equipe.disable`, `journal_audit` |
| `tests/VehiculesTest.php` | PHP | 8112 | Normalisation plaque, `PLAQUE_TAKEN`/`PLAQUE_ARCHIVED`, baisse km avec/sans confirmation, `VEHICLE_ARCHIVED`, bornes invalides, `vehicules.mine` |
| `tests/EcheancesTest.php` | PHP | 8113 | Échéances (création, RDV, fait avec prochaine échéance, reporter avec motif, annulation), qualifications synchronisées, types, réglages de rappels, rappels e-mail idempotents (paliers, retard, relance du lundi, veille de RDV), restauration des véhicules archivés et réutilisation de la plaque, cloisonnement A/B |
| `tests/CoutsTest.php` | PHP | 8114 | Coûts et factures : dépenses (catégories, flotte, conducteur auto-attribué), totaux, coût au km (null sans relevés), classement, exports CSV/PDF/ZIP, envoi de facture (formats, taille), lecture IA simulée (Ollama factice), validation, correction, refus, doublons, cloisonnement A/B, rôles |
| `tests/IaBasculeTest.php` | PHP | 8115 (+ 8122 faux fournisseurs) | Lecture des factures par plusieurs IA gratuites : ordre et autorisations (confidentialité), bascule sur 429/402/401/5xx/404, pauses mémorisées (Retry-After, OpenRouter, Gemini), réponses sans JSON ou vides, Ollama jamais en pause, réduction des photos, journal, de bout en bout (envoi → lecture par le 2e fournisseur), tous en pause sans perte d'essai, commande `ia-fournisseurs.php` |
| `tests/LecturePhotoTest.php` | PHP | 8116 (+ 8123 faux fournisseurs) | Lecture par photo et photos du jour : parts (§ 4.2 + min 1/compte), `photos.jour`, répartition réservée au gestionnaire (`lecture.get`), épuisement sans appel IA, panne rendue / illisible comptée, remise à zéro lendemain (Europe/Paris), concurrence 2 processus PHP CLI, `normaliser()` compteur/anomalie/document, RBAC/CSRF/origine/cloisonnement/fichiers pièges/EXIF-GPS retirés, `conseil_code` inconnu, `documents.upload` + échéances (`champ: 'echeance'`, `INVALID_FILE`, `ECHEANCE_CLOSED`), factures & amendes (`lectureLimitee`, HEIC, plafond global, lecture auto désactivée) |
| `tests/conseils-anomalie.test.mjs` | JS (Playwright) | 8110 | Détection locale des 12 codes de conseils (`conseils-anomalie.js`), accords (féminin/pluriel, `molle`, `feux`, `pare-choc`), négations, mots entiers, `fuite` > `huile`, conflits, voyant orange et parité exacte des codes/niveaux/gravités avec `ConseilsAnomalie.php` |
| `tests/lecture-photo.test.mjs` | JS (Playwright) | 8110 | 9 parcours lecture par photo en 390×844 et 1440×900 (gravité/conseil, envoi rapide, validation pendant lecture, compteur lu/tapé/retiré/Corriger/écart/illisible, limite et hors ligne, document véhicule + autre plaque + échéance, coupure réseau véhicule/conducteur, facture limite conducteur, 401 pendant lecture), 0 erreur console/CSP, 0 classe `pf-*` sans règle CSS, 0 débordement, captures dans `docs/captures/tests-lecture-photo/` |
| `tests/recette-phase-4.test.mjs` | JS (Playwright) | 8110 | Recette phase 4 : fenêtre Coûts (ordinateur 1440×900), puis Coûts mobile 390×844 (Mois/Année, menu Ajouter, saisie à la main, À vérifier), 0 erreur console/CSP, 0 classe `pf-*` sans règle CSS, 0 débordement. Captures dans `docs/captures/tests-phase-4/` |
| `tests/deconnexion-releve.test.mjs` | JS (Playwright) | 8110 | Déconnexion par tous les boutons (gestionnaire, conducteur, mot de passe temporaire) : appareil détaché des notifications. Relevé du téléphone : première vue 010 inchangée, date et photo, en ligne et hors ligne |
| `tests/dock-fenetres.test.mjs` | JS (Playwright) | 8110 | Fenêtres et dock dans six tailles d’écran, gestionnaire et conducteur : fin des contenus au-dessus du dock, glisser, agrandir, réduire, feuilles atteignables |
| `tests/breakpoints.test.mjs` | JS (statique) | — | Seuil mobile unique : `--pf-bp-mobile-max` (tokens.css) = toutes les requêtes `@media` de largeur, aucune valeur en dur dans `breakpoints.js` |
| `tests/recette-phase-3.test.mjs` | JS (Playwright) | 8110 | Recette phase 3 : accueil gestionnaire, étape 3 de l'accueil de démarrage, action « Prendre RDV » depuis l'accueil, vues Liste/Mois/Année, Réglages Rappels et Types, véhicules archivés et restauration, 0 erreur console/CSP, 0 classe `pf-*` sans règle CSS, 0 débordement 390 px. Captures dans `docs/captures/tests-phase-3/` |
| `tests/pwa.test.mjs` | JS (Playwright) | 8110 | `manifest.json`, SW, `ASSET_VERSION`, purge `pf-shell-v0`, modules de l'interface pré-cachés, zéro `/api/` en cache (y compris après `documents.download`), `offline.html`, 0 erreur console/CSP, 1 seul `auth.me`, feuille du mot de passe temporaire stable (1440×900 & 390×844) |
| `tests/recette-phase-2.test.mjs` | JS (Playwright) | 8110 | Véhicules, conducteurs et documents sur les écrans macOS (1440×900 et 390×844), captures dans `docs/captures/tests-phase-2/`, 0 erreur console/CSP, 0 classe `pf-*` sans règle CSS, 0 débordement 390 px, clavier `Échap` + focus, reprises phase 1 (P4, PM4, mot de passe temporaire persistant) |
