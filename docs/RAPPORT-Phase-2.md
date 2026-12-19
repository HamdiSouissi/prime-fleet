# Rapport de fin de phase — Prime Fleet, Phase 2 (véhicules et conducteurs)

Date : 19 décembre 2026

## 1. Résumé (5 lignes)
La phase 2 complète le socle avec les fiches véhicules (incluant `numero_serie`), les fiches conducteurs détaillées (disponibilité « En congé », permis, qualifications), l'affectation datée véhicule ↔ conducteur (avec clôture automatique la veille en transaction `SELECT … FOR UPDATE` et conservation de l'historique) et le coffre de documents sécurisés hors de `public/`.
Les 4 reprises de la phase 1 sont livrées (PM4 boutons sous le texte + étape 3 grisée, P4 hauteur 620 px sans vide sous le pied, seuil mobile 999 px centralisé dans `breakpoints.js`, feuille globale « Mot de passe temporaire » jamais perdue et sans stockage).
Les 29 nouvelles maquettes validées de la phase 2 (plus les 16 captures de phase 1 avec séparateur du dock avant « Réglages ») ont été ajoutées dans un commit `docs:` dédié puis reproduites dans l'interface (fiches véhicule et conducteur **réduites**, zone de dépôt + barre de progression XHR, erreurs taille/format, aperçu et téléchargement via `fetch()` + `Blob` URL).
Les 36 fichiers PHP passent `php -l` sans erreur, les migrations `003_vehicules_conducteurs.sql` et `004_vehicule_numero_serie.sql` sont idempotentes sur `prime_fleet`, `scripts/purge.php` s'exécute sans erreur et le contrôle statique OWASP Top 10 (y compris envois de fichiers) est propre.
**Limite de recette visuelle** : `http://prime-fleet.test/` a renvoyé `403 Forbidden` (vhost Apache Laragon) ; aucune capture de `docs/captures/phase-2/` n'a donc été comparée en rendu réel. Aucun écran n'est déclaré « identique » avant exécution de la recette visuelle sur un serveur pointant vers `public/` (ex. `php -S 127.0.0.1:8000 -t public`).

## 2. Ce qui a été fait, lot par lot
- **Lot 0 (`fix/reprises-phase-1`)** : `public/assets/js/breakpoints.js` (seuil unique `999px` renvoyant à `mobile.css` et `tokens.css`), `public/assets/js/temp-password-sheet.js` (feuille P8/PM8 montée sur `document.body` sans stockage), alignement P4 (620 px sans vide sous `.pf-wfoot`) et PM4 (boutons sous le texte, étape 3 grisée).
- **Lot 1 (`feature/vehicules-base`)** : migration `003_vehicules_conducteurs.sql` (`utilisateurs.disponibilite`, tables `vehicules`, `affectations`, `qualifications`, `documents`), dépôts `VehiculesRepository`, `AffectationsRepository`, `QualificationsRepository`, `DocumentsRepository`, mise à jour `UtilisateursRepository`.
- **Lot 2 (`feature/vehicules-api`)** : validateurs stricts dans `Validator` (`plaque`, `paysCode`, `enum`, `optionalYear`, `optionalPositiveInt`, `nonNegativeInt`, `date`, `optionalDate`), routes `vehicules.list|get|create|update|archive` (gestionnaire) et `vehicules.mine` (conducteur).
- **Lot 3 (`feature/affectations`)** : `equipe.list` enrichi, `equipe.create` avec `vehicule_id` facultatif, `equipe.update`, `equipe.disable` clôturant l'affectation ouverte, routes `qualifications.list|save|delete` et `affectations.assign|end|history`, sélecteur véhicule actif sur P7/PM7 et étapes P4/PM4 dynamiques.
- **Lot 4 (`feature/documents`)** : `OriginGuard::passesMultipart()`, `Roles::MULTIPART`, `DocumentStorageService` (`finfo`, 10 Mo max, GD + orientation + suppression EXIF/GPS + miniature 400 px, stockage hors `public/` sous nom UUID v4, SHA-256, anti path traversal), routes `documents.list|upload|download|delete`, rate-limit dédié `20/min`, signalement des orphelins dans `scripts/purge.php`.
- **Lot 5 (`feature/interface-phase-2`)** : commit `docs:` dédié des maquettes validées, migration `004_vehicule_numero_serie.sql` + `conducteur_id` facultatif sur `vehicules.create`, utilitaires `icons.js` / `format.js` / `documents-ui.js`, styles CSS phase 2 + séparateur de dock `.pf-dock-sep`, écrans `vehicules.js` (Q1–Q5, Q10, Q13, QM1–QM5, QM9, QM12), `conducteurs.js` (Q11–Q12, QM10–QM11, filtres `En congé` / `Sans véhicule` / `Permis`), `accueil-gestionnaire.js` (Q15/QM14), `accueil-conducteur.js` (Q14/QM13/M17), `app.js` (Véhicules + Mon véhicule + Mes documents + séparateur dock), `$assetVersion = '5'`.
- **Lot 6 (`docs/rapport-phase-2`)** : contrôle statique global, audit OWASP Top 10 ciblé, tentative de recette visuelle et rapport de fin de phase.

## 3. Fichiers créés ou modifiés
| Fichier | Rôle | Lot |
|---|---|---|
| `public/assets/js/breakpoints.js` | Source de vérité JS du seuil mobile `999px` | Lot 0 |
| `public/assets/js/temp-password-sheet.js` | Feuille globale P8/PM8 montée sur `document.body` (sans stockage) | Lot 0 |
| `database/migrations/003_vehicules_conducteurs.sql` | Tables `vehicules`, `affectations`, `qualifications`, `documents` + `utilisateurs.disponibilite` | Lot 1 |
| `database/migrations/004_vehicule_numero_serie.sql` | Colonne `vehicules.numero_serie` (VIN facultatif) | Lot 5 |
| `src/Repositories/VehiculesRepository.php` | CRUD, filtres, compteurs, sans conducteur, véhicule actif conducteur, `FOR UPDATE` | Lots 1, 5 |
| `src/Repositories/AffectationsRepository.php` | Affectation datée transactionnelle `FOR UPDATE`, clôture veille, anti-chevauchement, historique | Lot 1 |
| `src/Repositories/QualificationsRepository.php` | CRUD / upsert des permis et qualifications cloisonné par `entreprise_id` | Lot 1 |
| `src/Repositories/DocumentsRepository.php` | CRUD métadonnées documents + `listAllChemins` CLI pour la purge | Lot 1 |
| `src/Repositories/UtilisateursRepository.php` | Support `disponibilite` et `updateProfile` | Lot 1 |
| `src/Security/Validator.php` | Validateurs `plaque`, `paysCode`, `enum`, `optionalYear`, `optionalPositiveInt`, `nonNegativeInt`, `date`, `optionalDate` | Lot 2 |
| `src/Security/Roles.php` | Déclaration fail-closed des actions phase 2 et liste `MULTIPART` | Lots 2, 3, 4 |
| `src/Security/OriginGuard.php` | Factorisation + `passesMultipart()` pour `documents.upload` | Lot 4 |
| `src/Services/DocumentStorageService.php` | Validation `finfo`, taille max, recompression GD (suppression EXIF/GPS), miniature JPEG, `realpath`, UUID | Lot 4 |
| `src/Api/routes-vehicules.php` | Endpoints `vehicules.list|get|create|update|archive|mine` | Lots 2, 5 |
| `src/Api/routes-equipe.php` | `equipe.list` enrichi, `equipe.create` avec `vehicule_id`, `equipe.update`, `equipe.disable` clôturant l'affectation | Lot 3 |
| `src/Api/routes-affectations.php` | Endpoints `qualifications.*` et `affectations.*` | Lot 3 |
| `src/Api/routes-documents.php` | Endpoints `documents.list|upload|download|delete` avec contrôle d'accès par cible | Lot 4 |
| `public/api/index.php` | Branchement des nouvelles routes et garde `passesMultipart()` | Lots 2, 3, 4 |
| `config/config.example.php` | `uploads.max_bytes` (10 Mo) et `rate_limit.documents.upload` (20/min) | Lot 4 |
| `src/Support/PurgeService.php`, `scripts/purge.php` | Signalement des fichiers orphelins dans `storage/uploads/` | Lot 4 |
| `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/maquettes/` | 29 nouvelles captures phase 2 + 16 captures phase 1 (séparateur dock) | Lot 5 (`docs:`) |
| `public/assets/js/api.js` | Helpers véhicules/qualifications/affectations/documents, `query` GET, `getCsrf()` | Lots 3, 4, 5 |
| `public/assets/js/icons.js`, `public/assets/js/format.js` | Nouvelles icônes SVG exactes et helpers date/taille/libellés/plaque | Lot 5 |
| `public/assets/js/documents-ui.js` | Envoi XHR avec barre de progression, erreurs taille/format, aperçu/téléchargement `fetch()` + `Blob` URL | Lot 5 |
| `public/assets/js/screens/vehicules.js` | Écrans Véhicules ordinateur et mobile (versions réduites validées) | Lot 5 |
| `public/assets/js/screens/conducteurs.js` | Écrans Conducteurs complets (versions réduites validées, permis/qualifications/documents/affectations) | Lots 0, 3, 5 |
| `public/assets/js/screens/accueil-gestionnaire.js` | P4/PM4 et Q15/QM14 dynamiques | Lots 0, 3, 5 |
| `public/assets/js/screens/accueil-conducteur.js` | P6/PM6, Q14/QM13 (avec véhicule), M17 (Mon véhicule) et fenêtre compagnon Mes documents | Lot 5 |
| `public/assets/js/app.js`, `public/index.php` | Navigation Véhicules / Mon véhicule / Mes documents, séparateur `.pf-dock-sep`, `$assetVersion = '5'` | Lots 0, 3, 5 |
| `public/assets/css/desktop.css`, `public/assets/css/mobile.css` | Styles phase 2 fidèles à `maquettes.html` et `DESIGN.md §5.12 / §6.2` | Lots 0, 3, 5 |
| `docs/RAPPORT-Phase-2.md` | Rapport de fin de phase | Lot 6 |

## 4. Schéma de base (`003_vehicules_conducteurs.sql` + `004_vehicule_numero_serie.sql`)
Moteur `InnoDB`, encodage `utf8mb4_unicode_ci`, UUID v4 `CHAR(36)`, `entreprise_id` + clé étrangère sur chaque table.

| Table | Colonnes clés | Contraintes & index |
|---|---|---|
| `utilisateurs` (alter 003) | + `disponibilite ENUM('active','conge') DEFAULT 'active'` | Distinction entre congé et compte désactivé (`actif`) |
| `vehicules` (003 + 004) | `id`, `entreprise_id`, `marque`, `modele`, `version`, `numero_serie` (004), `plaque`, `pays_plaque`, `categorie`, `energie`, `annee`, `puissance_ch`, `kilometrage`, `date_releve_km`, `statut`, `archive_le`, dates | `UNIQUE (entreprise_id, plaque)`, `idx_vehicule_entreprise_statut`, `idx_vehicule_entreprise_categorie`, FK `entreprise_id` CASCADE |
| `affectations` (003) | `id`, `entreprise_id`, `vehicule_id`, `conducteur_id`, `debut`, `fin` (NULL = en cours), `cree_par`, dates | `idx_affectation_vehicule (entreprise_id, vehicule_id, fin, debut)`, `idx_affectation_conducteur (entreprise_id, conducteur_id, fin, debut)`, FK CASCADE/SET NULL |
| `qualifications` (003) | `id`, `entreprise_id`, `conducteur_id`, `type`, `date_obtention`, `date_expiration`, dates | `UNIQUE (entreprise_id, conducteur_id, type)`, `idx_qualification_expiration`, FK CASCADE |
| `documents` (003) | `id`, `entreprise_id`, `cible_type`, `cible_id`, `type`, `nom_affiche`, `chemin_stockage`, `chemin_miniature`, `mime`, `taille`, `sha256`, `date_expiration`, `cree_par`, dates | `UNIQUE (chemin_stockage)`, `idx_document_cible`, `idx_document_expiration`, FK CASCADE/SET NULL |

## 5. Actions API
Toutes déclarées dans `src/Security/Roles.php` (fail-closed).

| Action | Méthode | Rôles | Écriture / CSRF | Notes |
|---|---|---|---|---|
| `vehicules.list` | GET | `gestionnaire` | Non | Filtres `filtre`, `categorie`, `q` + compteurs |
| `vehicules.get` | GET | `gestionnaire` | Non | Véhicule + conducteur actuel + documents + historique |
| `vehicules.create` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | `numero_serie` et `conducteur_id` facultatifs ; `409 PLAQUE_TAKEN` |
| `vehicules.update` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | `409 KM_DECREASE_CONFIRMATION_REQUIRED` sans confirmation |
| `vehicules.archive` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Transaction + `FOR UPDATE`, refusé (`409 VEHICLE_ASSIGNED`) si affecté |
| `vehicules.mine` | GET | `conducteur` | Non | Uniquement son véhicule affecté, documents du véhicule, ses documents et qualifications |
| `equipe.update` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | `prenom`, `nom`, `telephone`, `disponibilite` (`active`/`conge`) |
| `qualifications.list` | GET | `gestionnaire` | Non | `?conducteur_id=` |
| `qualifications.save` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Upsert par `(entreprise_id, conducteur_id, type)` |
| `qualifications.delete` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Audit `qualification_suppression` |
| `affectations.assign` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Transaction + `FOR UPDATE`, clôture auto la veille |
| `affectations.end` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Vérifie `fin >= debut` et anti-chevauchement |
| `affectations.history` | GET | `gestionnaire` | Non | Par `vehicule_id` ou `conducteur_id` |
| `documents.list` | GET | `gestionnaire`, `conducteur` | Non | Contrôle entreprise + cible (conducteur limité à lui-même / son véhicule) |
| `documents.upload` | POST (multipart) | `gestionnaire` | Oui (`X-CSRF-Token`) | `OriginGuard::passesMultipart()`, `finfo`, 10 Mo max, débit `20/min`, GD EXIF strip |
| `documents.download` | GET | `gestionnaire`, `conducteur` | Non | En-têtes `Content-Type`, `Content-Disposition`, `nosniff`, `private, no-store` |
| `documents.delete` | POST | `gestionnaire` | Oui (`X-CSRF-Token`) | Supprime DB + audit puis fichiers disque |

## 6. Décisions prises et écarts
- **Migration `004_vehicule_numero_serie.sql`** : ajoutée pour coller fidèlement aux maquettes validées Q2/Q3/Q4/QM2/QM3/QM4 qui affichent le champ facultatif « Numéro de série ».
- **Archivage avec affectation ouverte** : l'API `vehicules.archive` refuse un véhicule encore affecté (`409 VEHICLE_ASSIGNED`) comme spécifié au lot 2 ; l'alerte UI Q13/QM12 clôt d'abord l'affectation ouverte à la date du jour via `affectations.end`, puis appelle `vehicules.archive` (message explicite conforme à la capture Q13).
- **Aperçu et téléchargement de documents** : `OriginGuard` impose `X-Requested-With: PrimeFleet` sur toutes les actions ; le front charge les images et téléchargements via `fetch()` + `Blob` URL (compatible CSP `img-src 'self' data: blob:`) et libère les URL avec `URL.revokeObjectURL`.
- **Barre de progression d'envoi (Q7/QM7)** : implémentée avec `XMLHttpRequest` (`upload.progress`) et les mêmes en-têtes `X-Requested-With` et `X-CSRF-Token`.
- **Prévisualisation PDF** : rendue avec le composant `.pf-pg1` de la maquette (compatible `object-src 'none'` de la CSP) et bouton « Télécharger » pour ouvrir le vrai PDF.
- **Écrans futurs non affichés** : aucun onglet ni carte d'échéances, entretiens, coûts, sinistres, amendes, carburant ou activité n'est affiché (fiches réduites Q4/Q11/QM4/QM10).

## 7. Contrôle de sécurité OWASP Top 10
| Point OWASP | Résultat | Preuve (fichier et ligne) |
|---|---|---|
| Contrôle d'accès & cloisonnement | OK | Table fail-closed `src/Security/Roles.php` ; `entreprise_id` de session imposé dans tous les dépôts (`src/Repositories/`) ; contrôle cible conducteur `$peutAccederCible` dans `src/Api/routes-documents.php` L59, L99, L141, L209 ; `vehicules.mine` réservé à `CONDUCTEUR` |
| Envoi de fichiers (MIME, taille, EXIF, stockage) | OK | `OriginGuard::passesMultipart()` (`src/Security/OriginGuard.php`) branché dans `public/api/index.php` L50-51 ; `finfo(FILEINFO_MIME_TYPE)` (`src/Services/DocumentStorageService.php` L159-160) ; plafond taille L62 ; protection anti-bombe pixel `40_000_000` L209 ; correction orientation `exif_read_data` L223-224 puis réencodage `imagejpeg`/`imagepng` L255, L260, L270 (supprime EXIF/GPS) ; stockage hors `public/` dans `storage/uploads/<entreprise_id>/<uuid>.<ext>` ; SHA-256 L89 |
| Path traversal & exposition | OK | `DocumentStorageService::resolvePath()` (`src/Services/DocumentStorageService.php` L125-129) impose regex UUID strict + `realpath()` dans le dossier entreprise ; lecture uniquement via `documents.download` avec `Content-Type` exact, `Content-Disposition`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store` (`src/Api/routes-documents.php` L253-256) |
| Injection SQL | OK | Requêtes préparées uniquement sur toutes les nouvelles routes et dépôts (`EMULATE_PREPARES => false`). Scan statique : seule requête `->query()` sans entrée utilisateur dans `src/Repositories/DocumentsRepository.php` L86 (script CLI `purge.php`). 0 `->exec()`, 0 `eval`/`shell_exec`/`unserialize` |
| XSS & CSP | OK | Scan statique sur `public/assets/js/*.js` et `screens/*.js` : 0 usage de `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` (hors commentaire `format.js` L277). Toutes les données dynamiques passent par `textContent` / `el()` |
| CSRF | OK | `X-CSRF-Token` vérifié avec `hash_equals` sur toutes les actions `ECRITURE` y compris `documents.upload` (`public/api/index.php` L90) et `documents.delete` ; envoyé en mémoire par `api.js` et `documents-ui.js` (`getCsrf()`) |
| Stockage navigateur (mot de passe temporaire) | OK | Scan statique `localStorage`/`sessionStorage` : aucun usage dans `temp-password-sheet.js` ni dans `conducteurs.js` (uniquement drapeaux de fermeture bannière PWA dans `public/assets/js/pwa.js` L76, L93, L100, L107) |
| Concurrence | OK | Transactions + `SELECT … FOR UPDATE` sur `vehicules`, `utilisateurs` et `affectations` dans `AffectationsRepository::assign` / `end` / `closeOpenForConducteur` et `vehicules.archive` |
| Limitation de débit | OK | `RateLimiter` (`public/api/index.php` L100-113) avec plafond dédié `rate_limit.documents.upload` (`20/min`) dans `config/config.example.php` |
| Audit | OK | Journalisation `document_ajout` (`src/Api/routes-documents.php` L177), `document_suppression` (L288), `vehicule_creation`, `vehicule_modification`, `vehicule_archivage`, `affectation_creation`, `affectation_cloture`, `qualification_enregistrement`, `qualification_suppression`, `compte_modification` |
| Secrets | OK | `git ls-files config/` retourne uniquement `config/config.example.php` |

## 8. Vérifications faites et conformité aux maquettes
### Vérifications techniques (sans test automatisé)
- `php -l` sur les **36 fichiers PHP** (`config/`, `src/`, `public/`, `scripts/`) : **0 erreur**.
- `php scripts/migrate.php` (double passage sur `prime_fleet`) :
  - `003_vehicules_conducteurs` : 5 instructions appliquées, puis `Base prime_fleet déjà à jour.`
  - `004_vehicule_numero_serie` : 1 instruction appliquée, puis `Base prime_fleet déjà à jour.`
- `php scripts/purge.php` : `Purge terminée : 0 tentative(s), 0 session(s) expirée(s), 0 fichier(s) rate-limit supprimé(s). Aucun fichier orphelin dans storage/uploads.`
- Scans statiques OWASP SQL / XSS / `localStorage` / `sessionStorage` / `config/` : conformes.

### Recette visuelle navigateur (`1440×900` et `390×844`)
- Tentative d'ouverture de `http://prime-fleet.test/` : le serveur Apache Laragon a répondu **`403 Forbidden`**.
- Aucune capture de `docs/captures/phase-2/` n'a donc pu être produite ni comparée aux maquettes de `docs/maquettes/ecrans/`. La conformité visuelle exacte reste à valider après correction du DocumentRoot du vhost Laragon (ou via `php -S 127.0.0.1:8000 -t public`).

## 9. Branches, commits et pull requests
| Branche | Commits clés | Pull Request |
|---|---|---|
| `main` | `6594e8d` (`v0.1.0-phase1`) | (base) |
| `fix/reprises-phase-1` | `53d062a`, `a72ee3f` | PR #11 (→ `main`) |
| `feature/vehicules-base` | `1ec2a80`, `5cf8113` | PR #12 (→ `fix/reprises-phase-1`) |
| `feature/vehicules-api` | `14ac2c6`, `e82bd58` | PR #13 (→ `feature/vehicules-base`) |
| `feature/affectations` | `b3b6296`, `cdea049` | PR #14 (→ `feature/vehicules-api`) |
| `feature/documents` | `2c33276`, `e952680`, `d8830f9` | PR #15 (→ `feature/affectations`) |
| `feature/interface-phase-2` | `9eddb69` (`docs:`), `f7e9323`, `8801fa4`, `450ecb5`, `c1c088b` | PR #16 (→ `feature/documents`) |
| `docs/rapport-phase-2` | rapport de phase 2 | PR #17 (→ `feature/interface-phase-2`) |

Ordre de fusion recommandé : **#11 → #12 → #13 → #14 → #15 → #16 → #17**.

## 10. Points ouverts et limites connues
- **Vhost Laragon `http://prime-fleet.test/` en `403 Forbidden`** : à faire pointer sur `c:\laragon\www\prime-fleet\public` pour exécuter la recette visuelle et sauvegarder les captures dans `docs/captures/phase-2/`.
- **Restauration d'un véhicule archivé** : l'API ne propose pas encore d'endpoint `vehicules.restore` ; le message de l'alerte d'archivage Q13/QM12 ne mentionne pas « Vous pourrez le restaurer » tant que la restauration n'est pas codée.
- **Édition des dates de permis sur Q12/QM11** : les puces permis activent/désactivent le type (`permis_B/C/CE/D`) ; la saisie des dates d'expiration des permis pourra être ajoutée au besoin lors des retours de recette.
- **Aperçu HEIC/HEIF** : non décodables nativement par GD dans cette build PHP 8.3 Windows ; les fichiers sont stockés et servis en `attachment` (`Content-Disposition: attachment`).

## 11. Priorités pour la phase de tests (`node scripts/tests-complets.mjs`)
1. **Cloisonnement multi-tenant phase 2** : deux entreprises A et B — vérifier `404`/`403` croisés sur `vehicules.*`, `qualifications.*`, `affectations.*`, `documents.list|upload|download|delete`.
2. **Envois de fichiers sécurisés** : faux PDF (extension `.pdf` avec contenu PHP/HTML) refusé par `finfo`, fichier > 10 Mo refusé, JPEG avec EXIF GPS nettoyé après recompression GD, path traversal bloqué sur `documents.download`, conducteur bloqué sur le véhicule d'un autre conducteur.
3. **Affectation datée & concurrence** : double affectation simultanée, clôture automatique la veille, refus de chevauchement, désactivation conducteur clôturant son affectation ouverte, refus d'archivage d'un véhicule affecté (`409 VEHICLE_ASSIGNED`).
4. **Validation véhicules** : doublon plaque (`409 PLAQUE_TAKEN`), normalisation majuscules, baisse de kilométrage refusée (`409 KM_DECREASE_CONFIRMATION_REQUIRED`) sans confirmation.
5. **Reprises phase 1** : feuille globale « Mot de passe temporaire » affichée même après changement d'écran pendant `equipe.create` / `equipe.reset_password`, P4 sans vide sous le pied, PM4 boutons sous le texte.
6. **Recette visuelle Playwright (`1440×900` et `390×844`)** : captures Q1–Q15 et QM1–QM14 comparées aux maquettes de `docs/maquettes/ecrans/`.
