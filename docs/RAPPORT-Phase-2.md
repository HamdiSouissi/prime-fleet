# Rapport de fin de phase — Prime Fleet, Phase 2 (véhicules et conducteurs)

Date : 19 décembre 2026

## 1. Résumé (5 lignes)
La phase 2 complète le socle avec les fiches véhicules (incluant `numero_serie`), les fiches conducteurs détaillées (disponibilité « En congé », permis, qualifications), l'affectation datée véhicule ↔ conducteur (avec clôture automatique la veille en transaction `SELECT … FOR UPDATE` et conservation de l'historique) et le coffre de documents sécurisés hors de `public/`.
Les 4 reprises de la phase 1 sont livrées (PM4 boutons sous le texte + étape 3 grisée, P4 hauteur 620 px sans vide sous le pied, seuil mobile 999 px centralisé dans `breakpoints.js`, feuille globale « Mot de passe temporaire » jamais perdue et sans stockage).
Les 29 nouvelles maquettes validées de la phase 2 (plus les 16 captures de phase 1 avec séparateur du dock avant « Réglages ») ont été ajoutées dans un commit `docs:` dédié puis reproduites dans l'interface (fiches véhicule et conducteur **réduites**, zone de dépôt + barre de progression XHR, erreurs taille/format, aperçu et téléchargement via `fetch()` + `Blob` URL).
Les 36 fichiers PHP passent `php -l` sans erreur, les migrations `003_vehicules_conducteurs.sql` et `004_vehicule_numero_serie.sql` sont idempotentes sur `prime_fleet`, `scripts/purge.php` s'exécute sans erreur et le contrôle statique OWASP Top 10 (y compris envois de fichiers) est propre.
**Recette visuelle (`php -S 127.0.0.1:8000 -t public`)** : exécutée via Playwright sur `1440×900` et `390×844` après les corrections de revue (`fix/revue-phase-2`). Bilan : **11/11 OK, 0 erreur console JS, 0 violation CSP**, 24 captures enregistrées dans `docs/captures/phase-2/`.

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

### Recette visuelle navigateur (`1440×900` et `390×844`) — `php -S 127.0.0.1:8000 -t public`
Exécutée après les corrections de revue (`fix/revue-phase-2`) : **11/11 vérifications OK**, **0 erreur console JS**, **0 violation CSP** (`style-src 'self'`). 24 captures dans `docs/captures/phase-2/`.

| Écran | Maquette de référence | Capture réelle | Statut / écart restant |
|---|---|---|---|
| Q1 — Véhicules vide (desktop) | `ordinateur-gestionnaire-vehicules-vide.png` | `ordinateur-gestionnaire-vehicules-vide.png` | Non relu visuellement (capturé) |
| Q2 — Nouveau véhicule (desktop) | `ordinateur-nouveau-vehicule.png` | `ordinateur-nouveau-vehicule.png` | Bouton `Annuler` à gauche, Échap + focus vérifiés (`PASS`) |
| Q3 — Modifier le véhicule (desktop) | `ordinateur-modifier-vehicule.png` | `ordinateur-modifier-vehicule.png` | Capturé |
| Q4 — Fiche véhicule réduite (desktop) | `ordinateur-fiche-vehicule-reduite.png` | `ordinateur-fiche-vehicule-reduite.png` | Identique sur la structure : 3 colonnes, pastilles latérales, sélection noire, plaque `F`, 3 onglets, cartes Kilométrage/Conducteur/Documents, Caractéristiques/Affectations. Écart mineur : ordre de liste alphabétique par marque (`Ford`, `Peugeot`, `Renault`) et 0 document avant l'upload |
| Q5 — Fiche véhicule, Documents (desktop) | `ordinateur-fiche-vehicule-documents.png` | `ordinateur-fiche-vehicule-documents.png` | Upload PDF réel validé |
| Q6 — Ajouter un document (desktop) | `ordinateur-ajouter-document.png` | `ordinateur-ajouter-document.png` | Identique : zone pointillée bleue, `Annuler` à gauche, `Ajouter le document` désactivé à droite |
| Q8 — Ajouter un document, trop lourd (desktop) | `ordinateur-ajouter-document-erreur.png` | `ordinateur-ajouter-document-erreur.png` | Identique : bandeau rouge pointillé `Fichier trop lourd` (`11 Mo`, limite `10 Mo`), bouton désactivé |
| Q9 — Aperçu d'un document (desktop) | `ordinateur-apercu-document.png` | `ordinateur-apercu-document.png` | Identique : page blanche `.pf-pg1`, métadonnées, `Télécharger` (noir) et `Supprimer` (rouge) |
| Q10 — Changer de conducteur (desktop) | `ordinateur-changer-conducteur.png` | `ordinateur-changer-conducteur.png` | Date `max` = aujourd'hui, `Annuler` à gauche |
| Q11 — Fiche conducteur réduite (desktop) | `ordinateur-fiche-conducteur-reduite.png` | `ordinateur-fiche-conducteur-reduite.png` | Identique sur la structure (pastilles latérales, filtres Équipe + Permis, 4 onglets, cartes). Écart mineur : le gestionnaire apparaît aussi dans la liste `Tous les conducteurs` (comportement `equipe.list`) |
| Q12 — Modifier le conducteur (desktop) | `ordinateur-modifier-conducteur.png` | `ordinateur-modifier-conducteur.png` | Capturé |
| Q13 — Archiver le véhicule (desktop) | `ordinateur-archiver-vehicule.png` | `ordinateur-archiver-vehicule.png` | Identique : alerte ambre centrée, `Annuler` / `Archiver` rouge plein (mention restauration retirée tant que `vehicules.restore` n'existe pas) |
| Q14 — Accueil conducteur avec véhicule (desktop) | `ordinateur-conducteur-accueil-avec-vehicule.png` | `ordinateur-conducteur-accueil-avec-vehicule.png` | Capturé |
| Q15 — Accueil gestionnaire étapes 1 & 2 faites (desktop) | `ordinateur-gestionnaire-accueil-etapes-faites.png` | `ordinateur-gestionnaire-accueil-etapes-faites.png` | Identique : `Renault Master · GE-482-KL` (plus ancien par `cree_le`), `Sara M.`, coches vertes, séparateur dock avant Réglages |
| QM3 — Modifier le véhicule (mobile) | `mobile-modifier-vehicule.png` | `mobile-modifier-vehicule.png` | Capturé |
| QM4 — Fiche véhicule réduite (mobile) | `mobile-fiche-vehicule-reduite.png` | `mobile-fiche-vehicule-reduite.png` | Identique : retour bleu `‹ Véhicules`, illustration, plaque `F`, tuiles Kilométrage/Documents, avatar rond `SM`, singulier `Voir le document` corrigé |
| QM5 — Documents du véhicule (mobile) | `mobile-documents-vehicule.png` | `mobile-documents-vehicule.png` | Capturé |
| QM6 — Format refusé (mobile) | `mobile-ajouter-document-format-refuse.png` | `mobile-ajouter-document-format-refuse.png` | Identique : carte rouge `Format non accepté`, lien bleu `Choisir un autre fichier`, bouton désactivé |
| QM8 — Aperçu document (mobile) | `mobile-apercu-document.png` | `mobile-apercu-document.png` | Capturé |
| QM10 — Fiche conducteur réduite (mobile) | `mobile-fiche-conducteur-reduite.png` | `mobile-fiche-conducteur-reduite.png` | Identique : retour bleu `‹ Conducteurs`, avatar 84 px `SM`, actions rondes, permis/qualifications, véhicule, documents |
| QM11 — Modifier le conducteur (mobile) | `mobile-modifier-conducteur.png` | `mobile-modifier-conducteur.png` | Capturé |
| QM12 — Archiver le véhicule (mobile) | `mobile-archiver-vehicule.png` | `mobile-archiver-vehicule.png` | Identique : alerte iOS 270 px, `Annuler` bleu / `Archiver` rouge |
| QM13 — Accueil conducteur avec véhicule (mobile) | `mobile-conducteur-accueil-avec-vehicule.png` | `mobile-conducteur-accueil-avec-vehicule.png` | Identique : véhicule + plaque `F`, Documents du véhicule, Mes documents |
| QM14 — Accueil gestionnaire étapes 1 & 2 faites (mobile) | `mobile-gestionnaire-accueil-etapes-faites.png` | `mobile-gestionnaire-accueil-etapes-faites.png` | Capturé |

*Non capturés dans ce passage (état transitoire ou hors parcours principal) : Q7/QM7 (progression instantanée en local), QM1, QM2, QM9.*

## 9. Corrections de revue (`fix/revue-phase-2`)
| Point | Correction appliquée | Fichier et ligne | Vérification navigateur / HTTP |
|---|---|---|---|
| 1. Version cache `sw.js` | `ASSET_VERSION` passé de `'2'` à `'5'` et ajout de `breakpoints.js`, `temp-password-sheet.js`, `documents-ui.js`, `screens/vehicules.js` à `SHELL_ASSETS` | `public/sw.js` L2-3, L15-26 | `PASS` : `sw.js ASSET_VERSION === $assetVersion ('5')` |
| 2. Styles manquants desktop & mobile | Ajout de `.pf-list`, `.pf-crow*`, `.pf-mt h3`, `.pf-si-dot` (+ `.is-green`/`.is-grey`), `.pf-card`, `.pf-dh-info`, `.pf-dh-sub`, `.pf-field-err` (desktop) ; `.pf-mnav-back`, `.pf-av-m`, `.pf-avbig-m`, `.pf-mfiche-head`, `.pf-mchip`, `.pf-plaque`, `.pf-field-err` (mobile) ; suppression des doubles paddings `.pf-tabs`/`.pf-det-pad` | `public/assets/css/desktop.css` L531-565, L630-740, L1742-1875 ; `public/assets/css/mobile.css` L980, L1091-1180 | Captures Q4, Q11, QM4, QM10 relues visuellement : listes noires, pastilles, liens retour bleus iOS, avatars ronds et plaque `F` conformes |
| 3. Touche Échap, focus & `Annuler` à gauche | `window-manager.js` ignore `Escape` quand une feuille/alerte est ouverte ; fermeture `Escape` + retour du focus sur `opener` dans toutes les feuilles/alertes ; `pf-spacer` entre `Annuler` (gauche) et le bouton principal sur Q2, Q6, Q10 | `public/assets/js/window-manager.js` L221 ; `documents-ui.js` ; `screens/vehicules.js` ; `screens/conducteurs.js` | `PASS` : `Annuler` à gauche (Q2 & Q6), Échap ferme la feuille et rend le focus au bouton déclencheur (`gone=true, focus=true`) |
| 4. Gestionnaire pouvant recevoir un véhicule / qualification | Vérification `role === 'conducteur'` et `actif === 1` dans `AffectationsRepository::assign` et `qualifications.list`/`qualifications.save` | `src/Repositories/AffectationsRepository.php` L114 ; `src/Api/routes-affectations.php` L41, L80 | `PASS` : `assign=400`, `qualifications.save=404`, `qualifications.list=404` sur l'UUID du gestionnaire |
| 5. Affectation datée dans le futur | Refus `$debut > date('Y-m-d')` côté serveur (`DomainException`) + attribut `max` = aujourd'hui côté UI | `src/Repositories/AffectationsRepository.php` L97 ; `screens/vehicules.js` ; `screens/conducteurs.js` | `PASS` : `affectations.assign` avec demain → HTTP `400` « La date de début d’affectation ne peut pas être dans le futur. » |
| 6. Mauvais « premier véhicule » sur Q15/QM14 | Tri croissant par `creeLe` (`byOldestCreated`) avant sélection du premier véhicule et du premier conducteur | `public/assets/js/screens/accueil-gestionnaire.js` L9, L17-18, L147-148 | `PASS` : Q15 affiche `Renault Master · GE-482-KL` (créé avant `Peugeot Partner`) |
| 7. Plaque bloquée d'un véhicule archivé | `VehiculesRepository::findByPlaque()` + réponse `409 PLAQUE_ARCHIVED` dans `vehicules.create`/`update` + message affiché sous le champ plaque (`.pf-field-err`) | `src/Repositories/VehiculesRepository.php` L112 ; `src/Api/routes-vehicules.php` L230, L339 ; `screens/vehicules.js` | `PASS` : API `409 PLAQUE_ARCHIVED`, message « Cette plaque appartient à un véhicule archivé. » visible sous le champ plaque |
| 8. Limite d'envoi PHP | Ajout de `upload_max_filesize = 10M` et `post_max_size = 12M` + note Laragon Apache (`php.ini`) dans `README.md` | `public/.user.ini` L4-5 ; `README.md` L35 | Vérifié en lecture ; envoi d'un PDF réel validé en local |
| Bonus (CSP & singulier) | Remplacement des attributs `style` en ligne bloqués par la CSP (`style-src 'self'`) par des classes CSS ; accord singulier `Voir le document` sur mobile | `desktop.css` L1862-1875 ; `documents-ui.js` ; `accueil-conducteur.js` ; `conducteurs.js` ; `vehicules.js` | `PASS` : **0 erreur console JS, 0 violation CSP**, singulier vérifié sur QM4 |

## 10. Branches, commits et pull requests
| Branche | Commits clés | Pull Request |
|---|---|---|
| `main` | `6594e8d` (`v0.1.0-phase1`) | (base) |
| `fix/reprises-phase-1` | `53d062a`, `a72ee3f` | PR #11 (→ `main`) |
| `feature/vehicules-base` | `1ec2a80`, `5cf8113` | PR #12 (→ `fix/reprises-phase-1`) |
| `feature/vehicules-api` | `14ac2c6`, `e82bd58` | PR #13 (→ `feature/vehicules-base`) |
| `feature/affectations` | `b3b6296`, `cdea049` | PR #14 (→ `feature/vehicules-api`) |
| `feature/documents` | `2c33276`, `e952680`, `d8830f9` | PR #15 (→ `feature/affectations`) |
| `feature/interface-phase-2` | `9eddb69` (`docs:`), `f7e9323`, `8801fa4`, `450ecb5`, `c1c088b` | PR #16 (→ `feature/documents`) |
| `docs/rapport-phase-2` | `74a782b` | PR #17 (→ `feature/interface-phase-2`) |
| `fix/revue-phase-2` | corrections points 1–8, CSP, captures & rapport | PR #18 (→ `docs/rapport-phase-2`) |

Ordre de fusion recommandé : **#11 → #12 → #13 → #14 → #15 → #16 → #17 → #18**.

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

## 12. Écarts corrigés (PR #20 — `fix/ecarts-phase-2`)

Tous les écarts relevés lors de la revue de la PR #20 ont été corrigés et vérifiés visuellement. Captures avant/après rangées dans `docs/captures/phase-2/ecarts/`.

| Point | Fichiers modifiés | Correction | Avant / Après |
|---|---|---|---|
| **QM9** Affecter un véhicule | `public/assets/js/screens/conducteurs.js` (`openAssignVehicleMobile`) | Carte conducteur en haut (avatar, nom, « Véhicule actuel : … »), champ « Nouveau véhicule », aperçu daté de la veille (sans double point), bloc « Historique des affectations » (`historyAffectations` avec `h.marque`/`h.modele`), bouton « Affecter le véhicule ». | `avant-mobile-affecter-vehicule.png` / `apres-mobile-affecter-vehicule.png` |
| **Q12 / QM10** Liste « Tous les conducteurs » | `public/assets/js/screens/conducteurs.js` (`load` desktop & mobile) | Filtrage `.filter((u) => u.role === 'conducteur')` : le gestionnaire (« HM ») n'apparaît plus et n'est plus compté dans les totaux. | `avant-ordinateur-fiche-conducteur-reduite.png` / `apres-ordinateur-fiche-conducteur-reduite.png` |
| **Q9 / QM8** Aperçu document | `src/Repositories/DocumentsRepository.php`, `src/Api/routes-documents.php`, `src/Api/routes-vehicules.php`, `public/assets/js/documents-ui.js` | `ajoutePar` (`u.prenom`) exposé par l'API ; ligne « Ajouté par » ajoutée sur ordinateur et mobile ; sur mobile : « Fermer » à droite et « Supprimer » en lien texte rouge `.pf-link-danger-m`. | `avant-ordinateur-apercu-document.png` / `apres-ordinateur-apercu-document.png`, `avant-mobile-apercu-document.png` / `apres-mobile-apercu-document.png` |
| **Q8 / QM7** Envoi en cours | `public/assets/js/documents-ui.js`, `public/assets/css/desktop.css` | `xhr.abort()` câblé sur la croix `×` (`.pf-upload-cancel`), `Annuler` et `Échap` ; taille affichée avant `· envoi en cours, X %` ; bouton `Envoi…`. | `avant-ordinateur-ajouter-document-envoi.png` / `apres-ordinateur-ajouter-document-envoi.png`, `avant-mobile-ajouter-document-envoi.png` / `apres-mobile-ajouter-document-envoi.png` |
| **Q6 / Q7 / QM6** Ajouter un document | `public/assets/js/documents-ui.js`, `public/assets/css/desktop.css` | Lien « choisissez-le sur votre ordinateur » non souligné (`.pf-alink-ink`) ; « Choisir un autre fichier » en gris foncé/encre ; message trop lourd `« nom du fichier » fait X Mo. La limite est de 10 Mo par fichier.` | `avant-ordinateur-ajouter-document.png` / `apres-ordinateur-ajouter-document.png`, `avant-ordinateur-ajouter-document-erreur.png` / `apres-ordinateur-ajouter-document-erreur.png` |
| **Q11 / QM10** Archiver | `public/assets/js/screens/vehicules.js` (`openArchiveAlert` / `openArchiveAlertMobile`) | Titre `Archiver la ${marque} ${modele} ?`. | `avant-ordinateur-archiver-vehicule.png` / `apres-ordinateur-archiver-vehicule.png`, `avant-mobile-archiver-vehicule.png` / `apres-mobile-archiver-vehicule.png` |
| **QM11** Fiche conducteur mobile | `public/assets/js/screens/conducteurs.js`, `public/assets/css/mobile.css` | Boutons `Appeler`, `Message` (`sms:` grisé si sans téléphone), `Véhicule` ; libellé `FCO` sur mobile (fiche et édition). | `avant-mobile-fiche-conducteur-reduite.png` / `apres-mobile-fiche-conducteur-reduite.png` |
| **QM1** Véhicules vide | `public/assets/js/screens/vehicules.js`, `public/assets/css/mobile.css` | Bouton `+` rond noir (`.pf-rb.is-dark`), barre de recherche visible en état vide, texte exact « Ajoutez votre premier véhicule : plaque, modèle, kilométrage. », bouton compact centré (`.pf-mcta.is-compact`). | `avant-mobile-vehicules-vide.png` / `apres-mobile-vehicules-vide.png` |
| **Chevrons ›** | `public/assets/css/mobile.css` | `.pf-mrow .pf-chev svg` dimensionné (`18×18`) pour toutes les lignes cliquables (QM3, QM5, QM10, QM11, QM13). | `apres-mobile-fiche-conducteur-reduite.png` |
| **Kilométrage** | `public/assets/js/screens/vehicules.js`, `public/assets/js/screens/accueil-conducteur.js` | Champs kilométrage formatés en `86 420 km` (`type="text"`, `inputmode="numeric"`, reformatage au `blur`, parsing numérique à l'envoi) ; sous-texte `Mis à jour par le gestionnaire le …` (et `mis à jour par votre gestionnaire le …` côté conducteur). | `avant-ordinateur-modifier-vehicule.png` / `apres-ordinateur-modifier-vehicule.png`, `avant-ordinateur-fiche-vehicule-reduite.png` / `apres-ordinateur-fiche-vehicule-reduite.png` |
| **Recette `pf-mobile-*`** | `public/assets/css/mobile.css` | Règles ajoutées pour `.pf-mobile-content` et `.pf-mobile-screen` (utilisées par `public/assets/js/app.js:379` et `:397`). | `node scripts/tests-complets.mjs` |
| **Cache PWA** | `public/index.php`, `public/sw.js` | `$assetVersion = '7'` et `ASSET_VERSION = '7'`. | — |
