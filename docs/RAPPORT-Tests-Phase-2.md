# Rapport — Phase de tests de la phase 2 (Prime Fleet)

## 1. Résumé (5 lignes)
- **Suites exécutées** : 13 suites (`11` PHP + `2` Playwright JS), base `prime_fleet_test` uniquement (aucun fichier applicatif modifié).
- **Assertions / tests** : `276/276` assertions PHP réussies (`0` échec) et `3/4` tests Playwright réussis (`1` échec).
- **Résultat global** : **12/13 suites OK**, **1 suite en échec** (`recette-phase-2.test.mjs`, classes CSS orphelines).
- **Sécurité & API** : cloisonnement multi-tenant, envois/téléchargements, nettoyage EXIF/GPS + orientation 6, limitation de débit (21e envoi = `429`), validations véhicules et règles d'affectation sont **100 % verts**.
- **Interface** : 29 captures générées (Q1–Q15 et QM1–QM14) et comparées côte à côte aux maquettes ; quelques écarts mineurs et 2 écarts moyens (QM9, QM12) sont listés ci-dessous, ainsi que 2 classes CSS sans règle (`pf-mobile-content`, `pf-mobile-screen`).

## 2. Résultats par suite (`tests/output/tests-complets.txt`)

| Suite | Commande | Assertions / Tests | Résultat | Durée |
|---|---|---|---|---|
| `AffectationsTest.php` | `php tests/AffectationsTest.php` | 19/19 assertions | OK | 5.1 s |
| `AuthTest.php` | `php tests/AuthTest.php` | 24/24 assertions | OK | 6.0 s |
| `CloisonnementPhase2Test.php` | `php tests/CloisonnementPhase2Test.php` | 27/27 assertions | OK | 2.5 s |
| `CloisonnementTest.php` | `php tests/CloisonnementTest.php` | 17/17 assertions | OK | 1.6 s |
| `DocumentsTest.php` | `php tests/DocumentsTest.php` | 34/34 assertions | OK | 7.0 s |
| `EquipeTest.php` | `php tests/EquipeTest.php` | 20/20 assertions | OK | 2.6 s |
| `MigrationsTest.php` | `php tests/MigrationsTest.php` | 24/24 assertions | OK | 3.2 s |
| `MotDePasseTest.php` | `php tests/MotDePasseTest.php` | 22/22 assertions | OK | 2.8 s |
| `PermissionsTest.php` | `php tests/PermissionsTest.php` | 45/45 assertions | OK | 2.4 s |
| `SessionsTest.php` | `php tests/SessionsTest.php` | 22/22 assertions | OK | 2.5 s |
| `VehiculesTest.php` | `php tests/VehiculesTest.php` | 22/22 assertions | OK | 2.7 s |
| `pwa.test.mjs` | `node --test tests/pwa.test.mjs` | 3/3 tests | OK | 24.3 s |
| `recette-phase-2.test.mjs` | `node --test tests/recette-phase-2.test.mjs` | 0/1 test | **ÉCHEC** | 31.8 s |

**Total** : `12/13` suites OK — `276/276` assertions PHP, `3/4` tests JS.

> Note d'exécution : aucune régression sur les 8 suites de la phase 1 (`AuthTest`, `CloisonnementTest`, `EquipeTest`, `MigrationsTest`, `MotDePasseTest`, `PermissionsTest`, `SessionsTest`, `pwa.test.mjs`).

## 3. Échecs et bugs constatés (non corrigés)

### Bug 1 — Classes CSS `pf-*` utilisées sans règle (`recette-phase-2.test.mjs`)
- **Gravité** : Mineur
- **Fichier et lignes** :
  - `public/assets/js/app.js:379` (`pf-mobile-content`)
  - `public/assets/js/app.js:397` (`pf-mobile-screen`)
- **Reproduction** : lancer `node scripts/tests-complets.mjs recette-phase-2` (inspection de toutes les classes `pf-*` présentes dans le DOM mobile vs règles déclarées dans `document.styleSheets`).
- **Attendu** : aucune classe `pf-*` présente dans le DOM sans règle CSS correspondante.
- **Obtenu** : `AssertionError [ERR_ASSERTION]: Classes CSS pf-* sans règle : pf-mobile-content, pf-mobile-screen` (`2 !== 0`).
- **Correctif proposé (non appliqué)** : soit ajouter les règles minimales de mise en page associées dans `public/assets/css/mobile.css` (si utiles pour le scroll/padding mobile), soit renommer/retirer ces deux classes si elles ne servent que de crochets structurels.

*(Les écarts visuels ci-dessous n'ont pas bloqué de test automatique, mais sont documentés pour décision de Hamdi.)*

### Points d'attention visuels notables (QM9 et QM12)
- **QM9 (`mobile-affecter-vehicule.png`)** — Gravité : Mineur/Moyen. La feuille mobile « Affecter un véhicule » omet la carte du conducteur/véhicule actuel en haut, l'aperçu daté de la veille (« L'affectation à la Ford Transit se terminera le 18 décembre. ») et le bloc « Historique des affectations » (présents sur la maquette et sur ordinateur Q10).
- **QM12 (`mobile-modifier-conducteur.png`)** — Gravité : Moyen. La feuille mobile « Modifier le conducteur » omet le champ `E-mail` et toute la section « Qualifications » (liste + `+ Ajouter une qualification`), présents sur la maquette et sur ordinateur Q13.
- **Dossiers vides après `documents.delete`** — Gravité : Mineur (hygiène disque). Après suppression de la ligne et des fichiers (original + miniature), le sous-dossier vide `storage/uploads/<entreprise_id>/` reste sur disque. Les dossiers vides laissés pendant la passe de test ont été supprimés manuellement.

## 4. Recette visuelle côte à côte (Q1–Q15 et QM1–QM14)

Toutes les paires `docs/maquettes/ecrans/<nom>.png` / `docs/captures/tests-phase-2/<nom>.png` ont été ouvertes et comparées visuellement côte à côte.

### Ordinateur (`1440×900`)

| Écran | Capture | Comparaison vs maquette |
|---|---|---|
| Q1 | `ordinateur-gestionnaire-vehicules-vide.png` | **Identique** (dock réduit aux modules actifs phase 2 : Accueil, Véhicules, Conducteurs \| Réglages ; infobulle de survol « Véhicules » capturée après clic). |
| Q2 | `ordinateur-nouveau-vehicule.png` | Écart mineur : champ « Kilométrage actuel » (`type="number"`) affiche `48300` sans espace ni `km` (maquette : `48 300 km`). |
| Q3 | `ordinateur-fiche-vehicule-reduite.png` | Écart mineur : 0 document au lieu de 4 (ordre du jeu de test) ; sous-texte « Mis à jour le 19 déc. » vs « Mis à jour par le gestionnaire le 18 déc. ». Mise en page, plaque bleue F et cartes identiques. |
| Q4 | `ordinateur-modifier-vehicule.png` | Écart mineur : sépare « Modèle » (`Master`) et « Version (facultatif) » (`L2H2`) + ajoute le sélecteur « Statut » (`En service` / `En atelier`) ; omet « Conducteur (facultatif) » ; kilométrage `86420`. |
| Q5 | `ordinateur-fiche-vehicule-documents.png` | **Identique** (mise en page, pastille PDF, lien `Ouvrir`, note de pied exacte ; 1 document dans le jeu de test vs 4). |
| Q6 | `ordinateur-ajouter-document.png` | Écarts mineurs : `Annuler` bien à gauche ; lien « choisissez-le sur votre ordinateur » souligné (maquette : non souligné) ; bouton `Ajouter le document` grisé sans fichier ; `<input type="date">` affiché `mm/dd/yyyy` (locale EN de Chromium). |
| Q7 | `ordinateur-ajouter-document-erreur.png` | Écarts mineurs : lien « Choisir un autre fichier » bleu (maquette : gris foncé/noir) ; texte « Ce fichier fait 11 Mo. » (maquette : « « nom » fait X Mo. »). |
| Q8 | `ordinateur-ajouter-document-envoi.png` | Écarts mineurs : manque la croix `×` d'annulation à droite et la taille avant « Envoi en cours » ; bouton `Envoi en cours...` (maquette : `Envoi...`). |
| Q9 | `ordinateur-apercu-document.png` | Écart mineur : ligne « Ajouté par » absente dans la carte d'informations à droite. |
| Q10 | `ordinateur-changer-conducteur.png` | **Identique** (bascule et texte « L'affectation de Karim B. se terminera le 18 déc. 2026. Sara M. quitte Ford Transit, qui n'aura plus de conducteur. » et historique ; date `12/19/2026` due à la locale EN). |
| Q11 | `ordinateur-archiver-vehicule.png` | Écart mineur : titre « Archiver Renault Master ? » (maquette : « Archiver la Renault Master ? ») ; phrase « Vous pourrez le restaurer. » volontairement absente (pas de restauration en phase 2). |
| Q12 | `ordinateur-fiche-conducteur-reduite.png` | Écarts mineurs : barre latérale inclut pastilles colorées + « Désactivés » + section « Permis » (B/C/CE) ; en-tête ajoute « Réinitialiser le mot de passe » et badges `Conducteur` / `Mot de passe temporaire` ; `Hamdi M.` listé dans « Tous les conducteurs » ; fenêtre Véhicules visible en arrière-plan ; 0 doc au lieu de 4. |
| Q13 | `ordinateur-modifier-conducteur.png` | Écart mineur : ajoute le sélecteur « Disponibilité » (`Actif` / `En congé`) et laisse visible la ligne d'ajout de qualification (`Visite médicale` + date + `Ajouter`). |
| Q14 | `ordinateur-conducteur-accueil-avec-vehicule.png` | Écarts mineurs : petite fenêtre « Mes documents » absente (le conducteur n'avait pas de document personnel dans le jeu de test) ; menu `Saisir` grisé présent dans la barre de menus ; bordure noire sur la fenêtre active. |
| Q15 | `ordinateur-gestionnaire-accueil-etapes-faites.png` | **Identique** (« Renault Master · GE-482-KL » et « Karim B. · mot de passe temporaire remis », pied de fenêtre sans vide ; bordure noire de focus de fenêtre active). |

### Mobile (`390×844`)

| Écran | Capture | Comparaison vs maquette |
|---|---|---|
| QM1 | `mobile-vehicules-vide.png` | Écarts mineurs : bouton `+` rond blanc (maquette : noir) ; barre de recherche absente en état vide ; texte « Ajoutez votre premier véhicule pour commencer à suivre votre flotte. » ; CTA pleine largeur. |
| QM2 | `mobile-nouveau-vehicule.png` | Écarts mineurs : `Marque` / `Modèle` empilés (maquette : côte à côte) ; libellé `Plaque` (maquette : `Plaque d'immatriculation`) ; `Électrique` (maquette : `Élec.`) ; ajoute `Numéro de série (facultatif)` ; omet `Conducteur (facultatif)`. |
| QM3 | `mobile-fiche-vehicule-reduite.png` | Écarts mineurs : plaque bleue F, cartes et avatar conformes ; manque chevrons `>` sur Conducteur et Documents ; numéro de série affiché en entier ; avatar violet (maquette : orange). |
| QM4 | `mobile-modifier-vehicule.png` | Écarts mineurs : `Marque` / `Modèle` empilés ; ajoute `Statut` et `Numéro de série` ; omet `Conducteur`. |
| QM5 | `mobile-documents-vehicule.png` | Écart mineur : manque chevron `>` sur la ligne document (1 doc de test vs 4). |
| QM6 | `mobile-ajouter-document-format-refuse.png` | Écarts mineurs : texte accepte HEIC (« Seuls les formats PDF, JPG, PNG ou HEIC sont acceptés. » — aligné sur le serveur) ; lien « Choisir un autre fichier » bleu (maquette : gris foncé). |
| QM7 | `mobile-ajouter-document-envoi.png` | Écarts mineurs : bouton `Envoi en cours...` (maquette : `Envoi...`) ; taille absente avant « Envoi en cours ». |
| QM8 | `mobile-apercu-document.png` | Écarts mineurs : `Fermer` à gauche (maquette : droite) ; ajoute `Type` et `Expiration`, omet `Ajouté par` ; bouton `Supprimer` en pilule blanche au lieu de lien texte rouge. |
| QM9 | `mobile-affecter-vehicule.png` | **Écart moyen** : omet la carte conducteur/véhicule actuel en haut, l'aperçu daté de la veille et le bloc « Historique des affectations » ; libellé `Affecter` (maquette : `Affecter le véhicule`). |
| QM10 | `mobile-archiver-vehicule.png` | Écart mineur : titre « Archiver Renault Master ? » ; phrase « Vous pourrez le restaurer. » volontairement absente (pas de restauration en phase 2). |
| QM11 | `mobile-fiche-conducteur-reduite.png` | Écarts mineurs : bouton central `Documents` (maquette : `Message`) ; manque chevrons `>` ; ajoute `Réinitialiser le mot de passe` en bas ; `FCO (formation continue)` et `actif` (maquette : `FCO`, `active`). |
| QM12 | `mobile-modifier-conducteur.png` | **Écart moyen** : omet le champ `E-mail` et toute la section « Qualifications » (liste + `+ Ajouter une qualification`) ; ajoute le sélecteur `Disponibilité` (`Actif` / `En congé`). |
| QM13 | `mobile-conducteur-accueil-avec-vehicule.png` | Écarts mineurs : manque chevrons `>` sur les documents ; « Aucun document personnel. » (jeu de test) ; dock réduit à 3 icônes (phases futures masquées). |
| QM14 | `mobile-gestionnaire-accueil-etapes-faites.png` | **Identique** (étapes 1 et 2 cochées vertes avec « Renault Master · GE-482-KL » et « Karim B. », étape 3 grisée ; avatar `HM` vs `H`). |

### Contrôles automatiques de `recette-phase-2.test.mjs` (hors bug `pf-mobile-*`)
- Erreurs console : `0`
- Violations CSP : `0`
- Débordement horizontal à 390 px : `0`
- Clavier : `Échap` ferme la feuille « Nouveau véhicule » sans fermer la fenêtre parente et rend le focus au bouton `+ Véhicule`.
- Reprises phase 1 (§3.8) :
  - Feuille « Mot de passe temporaire » affichée au premier plan après fermeture de l'écran Conducteurs pendant `equipe.create` et `equipe.reset_password` : OK.
  - Accueil P4 : pied de fenêtre sans vide (écart ≤ 4 px) : OK.
  - Accueil PM4 : boutons sous le texte de chaque étape : OK.

## 5. Tests mis à jour et justification
- `tests/pwa.test.mjs` :
  - `Marc Un` → `Marc U.` (ligne de test mobile « feuille mot de passe stable ») : depuis la phase 2, la liste mobile des conducteurs affiche volontairement le nom abrégé (`Marc U.`) pour reproduire `mobile-gestionnaire-conducteurs.png`. Ce n'est pas un bug applicatif.
  - Ajouts : vérification que le cache SW contient `vehicules.js`, `documents-ui.js`, `breakpoints.js` et `temp-password-sheet.js` ; création d'un véhicule + upload PDF réel + `documents.download` (`200`) puis vérification qu'aucune URL `/api/` n'entre dans les caches SW (et nettoyage du document/archivage du véhicule).
- `tests/MigrationsTest.php` : étendu aux migrations `003` et `004`, vérification des tables, colonnes (`utilisateurs.disponibilite`, `vehicules.numero_serie`), index uniques (`uq_vehicule_entreprise_plaque`, `uq_qualification_conducteur_type`) et clés étrangères vers `entreprises`.
- `tests/DocumentsTest.php` : ajout de `clearstatcache(true, ...)` avant de re-vérifier l'absence des fichiers supprimés par le processus serveur HTTP.
- `tests/recette-phase-2.test.mjs` : ajustement de la vérification `Échap` pour comparer `windowCountBefore` / `windowCountAfter` (car Accueil + Véhicules sont ouverts), et envoi d'`Échap` avant fermeture de la fenêtre Conducteurs lors de `equipe.create` retardé.
- `scripts/tests-complets.mjs` : lancement du serveur JS avec `-d upload_max_filesize=12M -d post_max_size=14M`.
- `tests/support/config-test.php`, `tests/support/harness.php`, `tests/support/fixtures-documents.php` : support phase 2 (`uploads.max_bytes`, `rate_limit.documents.upload`, `testApiGet`, `testHttpMultipart`, `testCleanupTestUploads`, générateur procédural de fixtures).

## 6. Limites de l'environnement de test
- **`PHP_CLI_SERVER_WORKERS=8` sous Windows** : `AffectationsTest.php` passe bien `PHP_CLI_SERVER_WORKERS=8` dans `proc_open`, mais PHP 8.3.36 sur Windows est compilé sans `pcntl_fork` (`pcntl=no`) : le serveur CLI intégré ignore `PHP_CLI_SERVER_WORKERS` et traite les requêtes séquentiellement. Les tests de concurrence devront être rejoués sous Linux/WSL2 ou derrière Apache/PHP-FPM pour prouver le vrai parallélisme.
- **Apache Laragon (`http://prime-fleet.test/`)** : non testé car le vhost local pointait sur la racine du dépôt (`403 Forbidden`) au lieu de `public/`. Les suites utilisent `php -S 127.0.0.1:<port> -t public` avec `-d upload_max_filesize=12M -d post_max_size=14M` (car `php -S` ignore `public/.user.ini`).
- **HEIC réel** : seul un stub minimal `ftyp` a été testé (vérifie l'acceptation et le `Content-Disposition: attachment`), faute d'encodeur HEIC dans GD / PHP standard.
- **Locale Chromium** : les champs `<input type="date">` s'affichent au format `mm/dd/yyyy` sous Chromium headless en locale anglaise par défaut.

## 7. Vérification d'hygiène Git et stockage
- Aucun fichier modifié dans `src/`, `public/`, `database/`, `config/config.example.php`, `scripts/migrate.php`, `scripts/purge.php`.
- `tests/output/` et `node_modules/` restent ignorés par `.gitignore`.
- `storage/uploads/` ne contient plus que `.gitkeep` (dossiers de test vides supprimés).
- Aucun script temporaire commité ; seules les 29 captures citées par ce rapport sont ajoutées dans `docs/captures/tests-phase-2/`.
- `git status` vérifié propre avant push et ouverture de la PR `test/phase-2` → `main`.
