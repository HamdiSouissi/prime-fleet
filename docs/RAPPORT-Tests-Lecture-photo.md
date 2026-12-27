# Rapport de tests — Lecture par photo et photos du jour

Branche : `test/lecture-photo` (créée depuis `fix/lecture-photo` `1bf333f`).
Base dédiée : `prime_fleet_test` (migrée avec `php scripts/migrate.php --name=prime_fleet_test`, incluant `021_confirmation_email`, `022_vehicules_photos`, `023_vehicules_photos_lecture` et `024_lectures_ia`).
Aucun appel à une vraie IA (faux fournisseurs `tests/support/faux-ia-api.php` côté PHP, `page.route` côté Playwright). Aucune lecture de `config/config.php`.

## 1. Résultats des suites lancées

### Suites vertes (lecture par photo et migration 024)

| Suite | Commande | Contrôles | Résultat | Durée |
|---|---|---|---|---|
| `tests/MigrationsTest.php` | `node scripts/tests-complets.mjs MigrationsTest LecturePhotoTest conseils-anomalie.test.mjs lecture-photo.test.mjs` | 40/40 assertions | **OK** | 7,6 s |
| `tests/LecturePhotoTest.php` | *(idem)* | 57/57 assertions | **OK** | 8,4 s |
| `tests/conseils-anomalie.test.mjs` | *(idem)* | 1 test (48 cas + parité PHP/JS des 12 codes/niveaux/gravités) | **OK** (`fail 0`) | 1,6 s |
| `tests/lecture-photo.test.mjs` (passage 1) | `node scripts/tests-complets.mjs lecture-photo.test.mjs` | 9 scénarios en `390×844` et `1440×900`, console/CSP, classes `pf-*`, débordements | **OK** (`fail 0`) | 164,9 s |
| `tests/lecture-photo.test.mjs` (passage 2, stabilité) | `node scripts/tests-complets.mjs lecture-photo.test.mjs` | *(idem)* | **OK** (`fail 0`) | 163,6 s |

### Suites existantes en échec déjà présent sur `origin/main`

Lancées d'abord sans modification sur `test/lecture-photo`, puis relancées à l'identique dans un worktree temporaire sur `origin/main` (`9719a82`, retiré ensuite).

| Suite | Résultat `test/lecture-photo` | Durée | Preuve `origin/main` (`9719a82`) | Durée `origin/main` |
|---|---|---|---|---|
| `tests/CoutsTest.php` | ÉCHEC — `2/74 assertions réussies (72 échec(s))` (`UNAUTHENTICATED` après `auth.signup`) | 84,9 s | ÉCHEC — `2/74 assertions réussies (72 échec(s))` | 85,1 s |
| `tests/DocumentsTest.php` | ÉCHEC — `5/34 assertions réussies (29 échec(s))` (`UNAUTHENTICATED`) | 5,7 s | ÉCHEC — `5/34 assertions réussies (29 échec(s))` | 6,0 s |
| `tests/EcheancesTest.php` | ÉCHEC — `3/40 assertions réussies (37 échec(s))` (`UNAUTHENTICATED`) | 3,5 s | ÉCHEC — `3/40 assertions réussies (37 échec(s))` | 3,6 s |
| `tests/IaBasculeTest.php` | ÉCHEC — 30/30 OK puis `De bout en bout` + `Erreur : Undefined array key "statut"` | 24,4 s | ÉCHEC — `Erreur : Undefined array key "statut"` | 24,5 s |
| `tests/PermissionsTest.php` | ÉCHEC — `18/45 assertions réussies (27 échec(s))` (`UNAUTHENTICATED`) | 2,5 s | ÉCHEC — `18/45 assertions réussies (27 échec(s))` | 2,7 s |
| `tests/VehiculesTest.php` | ÉCHEC — `0/22 assertions réussies (22 échec(s))` (`UNAUTHENTICATED`) | 2,1 s | ÉCHEC — `0/22 assertions réussies (22 échec(s))` | 2,3 s |
| `tests/pwa.test.mjs` | ÉCHEC — `fail 3` (timeout `.pf-dockm:visible` après `creerEspace`) | 49,0 s | ÉCHEC — `fail 3` | 47,6 s |

**Cause commune prouvée** : la migration `021_confirmation_email` (déjà sur `origin/main` `9719a82`). `AuthService::signup()` crée un compte en attente dans `confirmations_email` sans ouvrir de session (`{"ok":true,"data":{"confirmation":true}}`), alors que `tests/support/harness.php` (`testSignup`) et `tests/pwa.test.mjs` (`creerEspace`) attendent une session immédiate. Conformément à la consigne (§ 3), ces suites existantes n'ont pas été modifiées.

## 2. Bugs trouvés et corrigés pendant la phase de test

1. **`da58b76` — `fix(anomalies): conserver le sélecteur de gravité lors de la perte de focus`**
   - Trouvé par `tests/lecture-photo.test.mjs` (scénario 1, `390×844` : choix manuel « Oui » après « voyant huile »).
   - Cause : dans `pageAnomalie` et `feuilleAnomalie` (`public/assets/js/screens/conducteur-saisies.js`), `peindreGrav()` détruisait et recréait tout le `<span class="pf-choix">` à chaque appel. Quand le conducteur cliquait sur « Oui » alors que le champ texte avait le focus, le `blur` déclenchait `appliquerDetectionTexte()` → `peindreGrav()`, remplaçant le bouton entre `mousedown` et `mouseup` et empêchant l'événement `click`.
   - Correction : instance unique `segGrav` mise à jour via `segGrav.choisir(gravite)` et bascule de la classe orange.
2. **`a219f1f` — `fix(photos): ajouter la règle CSS manquante pf-pj-ok`**
   - Trouvé par le contrôle des classes `pf-*` sans règle CSS dans `tests/lecture-photo.test.mjs`.
   - Cause : `public/assets/js/photos-jour.js` applique `pf-pj-ok` lorsque `restantes >= 2`, mais aucune règle CSS `.pf-pj-ok` n'existait dans `public/assets/css/mac.css`.
   - Correction : ajout de `.pf-pj-ok .pf-pj-ico { color: #0058D6; }`.
3. **`238e2ae` — `chore(assets): passer la version des ressources à 60`**
   - `$assetVersion` (`public/index.php`) et `ASSET_VERSION` (`public/sw.js`) passés ensemble de `59` à `60` une seule fois.

## 3. Tests adaptés et ajouts

- **`defe984` — `tests/MigrationsTest.php`** : ajout de la vérification de `024_lectures_ia` (mention dans la sortie, table `lectures_ia`, colonne `anomalies.conseil_code`, clé étrangère `entreprise_id -> entreprises`, inscription unique après un second passage).
- **`12326a5` — `tests/conseils-anomalie.test.mjs`** : 12 codes, accords demandés, négations, mots entiers, `fuite` > `huile`, conflits, voyant orange et parité exacte des codes, niveaux et gravités avec `src/Support/ConseilsAnomalie.php`.
- **`80f8395` — `tests/LecturePhotoTest.php`** (+ port `8116` dans `tests/support/config-test.php` et option `PF_FAUX_IA_SAUVER_IMAGE` dans `tests/support/faux-ia-api.php`) : quota, répartition § 4.2, `photos.jour`/`lecture.get`, épuisement sans appel IA, panne rendue / illisible comptée, remise à zéro le lendemain (Europe/Paris), concurrence sur la dernière photo (2 processus PHP CLI), `normaliser()` des 3 services, RBAC/CSRF/origine/cloisonnement/fichiers pièges/EXIF-GPS retirés même sur petite image, `conseil_code` inconnu, `documents.upload` transactionnel (`champ: 'echeance'`, `INVALID_FILE`, `ECHEANCE_CLOSED`), factures et amendes.
- **`tests/lecture-photo.test.mjs`** : 9 parcours navigateur en `390×844` et `1440×900` avec `page.route` (aucune vraie IA), surveillance console/CSP/CSS locale (`surveillanceLocale()` comptabilisant exactement les 6 coupures réseau volontairement simulées `net::ERR_INTERNET_DISCONNECTED`), captures dans `docs/captures/tests-lecture-photo/`.

## 4. Points non couverts et remarques

- **La lecture de vraies photos par la vraie IA n'est pas testée ici** (compteur numérique et à aiguilles, voyants rouges et oranges, attestations d'assurance, contrôles techniques, cartes grises, PDF réels).
- **Remarque `amendes.upload` / `LectureAvisService`** : `src/Api/routes-amendes.php` ne rappelle pas `$photosService->rendre($reservationId)` lorsque `LectureAvisService::analyser()` renvoie `null` sur une panne IA (le service ne distingue pas encore `illisible` et `indisponible`). Non modifié ici.
- **Comparaison visuelle humaine** : 15 captures ont été enregistrées dans `docs/captures/tests-lecture-photo/` (`390-*.png` et `1440-*.png`), mais n'ont pas été inspectées pixel par pixel face aux maquettes 306–339.
- **Scénario 8 côté ordinateur (`1440×900`)** : la saisie manuelle fournisseur/date/montant a été jouée sur `390×844` ; la variante bureau n'est pas automatisée dans ce fichier.
- **Déclaration `pf-pj-reserve-sombre`** : présente en JS dans `photos-jour.js` uniquement lors de l'ouverture de la caméra sombre (non ouverte pendant le contrôle `pf-*` sur `pageKm`, non signalée par la suite).
- **Tests existants bloqués par `021_confirmation_email`** : `tests/support/harness.php` et `tests/pwa.test.mjs` devront être adaptés dans un lot dédié pour confirmer l'e-mail avant `auth.login`.

## 5. Fichiers tiers préexistants non touchés

`tests/dock-fenetres.test.mjs`, `tests/support/navigateur.mjs`, `docs/demo/`, `docs/site-vitrine/` n'ont pas été modifiés ni commités.
