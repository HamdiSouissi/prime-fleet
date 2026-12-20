# Prime Fleet — Rapport de fin de phase 6 (Sinistres et amendes)

Date : 20 décembre 2026

## 1. Résumé
La phase 6 implémente la gestion complète des **amendes** et des **sinistres** côté base de données, API, rappels/e-mails et interface (bureau et mobile, gestionnaire et conducteur), ainsi que les 3 reprises du lot 0 issues de la PR #34.
Conformément aux règles, aucun test n'a été créé, modifié, lancé ni supprimé pendant cette phase.

## 2. Réalisé lot par lot

- **Lot 0 (`fix/reprises-phase-6`, PR #36)** :
  - Sous-titre accueil mobile et bureau (`public/assets/js/screens/accueil-echeances.js`) : affiche « N anomalie(s) « Ne roule pas » à traiter. » au lieu de « Tout est à jour. » dès qu'aucune échéance urgente n'est ouverte mais au moins une anomalie de gravité `non` est ouverte.
  - Pastille « Ne roule pas » colorée en rouge (`.pf-c5-nf-ia.is-r`) et « À voir vite » en ambre (`.pf-c5-nf-ia.is-a`) dans les cartes de notification.
  - Respect strict de l'interrupteur `notif_anomalie` dans `src/Api/routes-activite.php` (l'e-mail immédiat « ne doit pas rouler » reste indépendant).
- **Lot 1 (`feature/sinistres-amendes-base`, PR #37)** :
  - Migration `database/migrations/011_sinistres_amendes.sql` (testée deux fois par `php scripts/migrate.php`, 2e passage : déjà à jour).
  - Dépôts `AmendesRepository`, `SinistresRepository`, `SinistresAmendesReglagesRepository`, méthodes d'accès protégées aux données de désignation dans `UtilisateursRepository`, `assurerCategoriePerso` dans `DepensesRepository`.
- **Lot 2 (`feature/amendes-api`, PR #38)** :
  - `ReglesPaysInterface`, `ReglesFrance` (45 jours à compter de la date de l'avis, montant minoré selon l'avis, liens `antai.gouv.fr` / `amendes.gouv.fr`), `ReglesPaysFactory`.
  - `RapprochementConducteurService` : croise affectations du jour, relevés km et pleins (aucune désignation automatique).
  - `LectureAvisService` : bascule d'IA gratuites existante (`ClientVisionIa`) avec schéma JSON dédié.
  - Routes `src/Api/routes-amendes.php`, e-mail conducteur désigné (A15) dans `NotificationsConducteurService::envoyerAmendeDesignee`, édition des champs personnels dans `equipe.update`, lecture personnelle par le conducteur dans `conducteur.reglages.get`.
- **Lot 3 (`feature/sinistres-api`, PR #39)** :
  - Routes `src/Api/routes-sinistres.php` : déclaration gestionnaire et conducteur (cloisonné sur son véhicule affecté, jusqu'à 10 photos + constat recto/verso, idempotence `client_id` hors ligne), délai assureur 5 jours ouvrés (2 pour un vol), étapes, déclaration assureur, clôture avec reste à charge et dépense « Sinistres », onglet A12 (`sinistres_amendes.conducteur`).
  - Intégration dans `historique.mine` des sinistres du conducteur (sans aucun montant) et des amendes désignées à son nom.
- **Lot 4 (`feature/sinistres-rappels`, PR #40)** :
  - `RappelsSinistresAmendesService` branché dans `RappelsService::envoyerTout` (exécuté par `scripts/rappels.php`) : rappels amendes à J-30 et J-10 (gabarit A14) et sinistres non déclarés à J+1, selon les interrupteurs A13, au plus un e-mail par sujet et par jour.
  - Notifications et compteurs amendes/sinistres dans `activite.list`.
- **Lot 5 (`feature/interface-sinistres-amendes`, PR #41)** :
  - Application « Sinistres et amendes » bureau (`public/assets/js/screens/sinistres.js`, A1–A11 + maquette 6) et mobile (`public/assets/js/screens/sinistres-mobile.js`, AM1–AM7 + écran mobile « Amende »), activée dans le dock avec pastille rouge dynamique.
  - Réglages › Amendes et sinistres (`public/assets/js/screens/reglages-sinistres.js`, A13).
  - Onglet « Amendes et sinistres » (A12) et champs personnels de désignation dans « Modifier le conducteur » (`conducteurs.js`).
  - Espace conducteur : ligne rouge AM8 « Déclarer un sinistre », parcours AM9–AM11 avec file hors ligne (`sinistre-conducteur.js`), suivi sinistres sans montants et écran AM12 « Amende à votre nom » dans « Mon historique ».

## 3. Fichiers créés et modifiés
- Base & dépôts : `database/migrations/011_sinistres_amendes.sql`, `src/Repositories/AmendesRepository.php`, `src/Repositories/SinistresRepository.php`, `src/Repositories/SinistresAmendesReglagesRepository.php`, `src/Repositories/DepensesRepository.php`, `src/Repositories/UtilisateursRepository.php`.
- Services & API : `src/Services/Amendes/ReglesPaysInterface.php`, `ReglesFrance.php`, `ReglesPaysFactory.php`, `RapprochementConducteurService.php`, `LectureAvisService.php`, `src/Services/RappelsSinistresAmendesService.php`, `src/Services/RappelsService.php`, `src/Services/NotificationsConducteurService.php`, `src/Api/routes-amendes.php`, `src/Api/routes-sinistres.php`, `src/Api/routes-activite.php`, `src/Api/routes-conducteur.php`, `src/Api/routes-equipe.php`, `src/Security/Roles.php`, `public/api/index.php`, `config/config.example.php`.
- Interface : `public/index.php`, `public/assets/css/sinistres.css`, `public/assets/css/conducteur.css`, `public/assets/js/api.js`, `public/assets/js/app.js`, `public/assets/js/screens/sinistres.js`, `sinistres-mobile.js`, `sinistre-conducteur.js`, `reglages-sinistres.js`, `reglages.js`, `conducteurs.js`, `accueil-echeances.js`, `activite-gestionnaire.js`, `accueil-conducteur.js`, `conducteur-vues.js`.

## 4. Schéma (migration `011_sinistres_amendes.sql`)
- `utilisateurs` : ajout de `date_naissance`, `lieu_naissance`, `adresse_postale`, `permis_numero`, `permis_delivre_le`, `permis_autorite`.
- `amendes` (`UNIQUE (entreprise_id, numero_avis)`), `amende_pieces`, `amende_evenements`.
- `sinistres` (`UNIQUE (entreprise_id, client_id)`), `sinistre_etapes`, `sinistre_fichiers`.
- `sinistres_amendes_reglages`, `rappels_sinistres_amendes_envoyes` (`UNIQUE (entreprise_id, sujet_type, sujet_id, date_envoi)`).
- Insertion des catégories de dépenses `Amendes` et `Sinistres` pour chaque entreprise existante si absentes.

## 5. Actions API ajoutées

| Action | Méthode | Rôles | CSRF | Multipart |
|---|---|---|---|---|
| `amendes.upload` | POST | gestionnaire | Oui | Oui |
| `amendes.create` | POST | gestionnaire | Oui | Non |
| `amendes.list` | GET | gestionnaire | Non | Non |
| `amendes.get` | GET | gestionnaire | Non | Non |
| `amendes.fichier` | GET | gestionnaire | Non | Non |
| `amendes.choisir_conducteur` | POST | gestionnaire | Oui | Non |
| `amendes.designation.preparer` | GET | gestionnaire | Non | Non |
| `amendes.designer` | POST | gestionnaire | Oui | Non |
| `amendes.payer` | POST | gestionnaire | Oui | Optionnel |
| `amendes.contester` | POST | gestionnaire | Oui | Optionnel |
| `amendes.mine` | GET | conducteur | Non | Non |
| `amendes.reglages.get` | GET | gestionnaire | Non | Non |
| `amendes.reglages.save` | POST | gestionnaire | Oui | Non |
| `sinistres.proposer_conducteur` | GET | gestionnaire | Non | Non |
| `sinistres.create` | POST | tous | Oui | Optionnel |
| `sinistres.list` | GET | gestionnaire | Non | Non |
| `sinistres.get` | GET | tous | Non | Non |
| `sinistres.fichier` | GET | tous | Non | Non |
| `sinistres.declarer_assureur` | POST | gestionnaire | Oui | Non |
| `sinistres.etapes.add` | POST | gestionnaire | Oui | Optionnel |
| `sinistres.clore` | POST | gestionnaire | Oui | Optionnel |
| `sinistres_amendes.conducteur` | GET | gestionnaire | Non | Non |

## 6. Décisions et écarts
- **« Envoyer par e-mail » à l'assureur (AM7 / A10)** : lien `mailto:` prérempli côté client (sujet, n° de contrat, véhicule, date, lieu, description) choisi comme solution la plus simple et fiable sans dépendance à la taille des pièces jointes SMTP.
- **Aucune refacturation au conducteur** : aucune fonction de retenue sur salaire ou de refacturation n'a été créée ; mention légale affichée en A7/AM5.
- **Aucune désignation automatique** : le conducteur est proposé, le gestionnaire désigne sur `antai.gouv.fr` puis confirme dans Prime Fleet.

## 7. Contrôle OWASP Top 10
- **A01 Broken Access Control (cloisonnement multi-entreprise et conducteur)** :
  - `entreprise_id` imposé depuis la session sur toutes les requêtes (`src/Repositories/AmendesRepository.php` L29–L420, `src/Repositories/SinistresRepository.php` L29–L345).
  - Rôles fail-closed dans `src/Security/Roles.php` L115–L145 (`amendes.designation.preparer` réservé à `GESTION`, `amendes.mine` réservé à `CONDUCTEUR`).
  - `amendes.mine` renvoie uniquement `statut = 'designee' AND conducteur_id = session.user.id` (`src/Repositories/AmendesRepository.php` L88–L96).
  - `sinistres.create` côté conducteur impose le véhicule actuellement affecté (`src/Api/routes-sinistres.php` L183–L192).
  - `sinistres.get` et `sinistres.fichier` vérifient `conducteur_id === $userId || declare_par === $userId` côté conducteur et omettent tous les montants (`src/Api/routes-sinistres.php` L325–L327, L373–L377, L89–L96).
- **A02 Cryptographic / Sensitive Data Exposure (données personnelles de désignation)** :
  - Absentes des `SELECT` généraux de `src/Repositories/UtilisateursRepository.php` L16–L35 ; accessibles uniquement via `findInfosDesignation` (L161–L180).
  - Jamais écrites dans `journal_audit` (`src/Api/routes-equipe.php` L270, `src/Api/routes-amendes.php` L484–L490).
  - Chaque consultation de `amendes.designation.preparer` est tracée dans `journal_audit` (`amende.designation_consultee`, `src/Api/routes-amendes.php` L484–L490).
- **A03 Injection / XSS / CSP** :
  - Requêtes préparées PDO uniquement ; aucun `innerHTML` ni attribut `style` en ligne dans les nouveaux scripts JS (vérifié par `git grep`).
- **A04 / A05 Upload & Fichiers** :
  - Validation `finfo`, taille 10 Mo, recompression GD avec suppression EXIF/GPS et stockage hors `public/` via `DocumentStorageService` (`src/Api/routes-amendes.php` L156, `src/Api/routes-sinistres.php` L214–L235).
  - Vérification d'appartenance stricte via `resolvePath($entrepriseId, ...)` avant tout enregistrement ou lecture (`src/Api/routes-amendes.php` L280–L283, L407 ; `src/Api/routes-sinistres.php` L383).
  - En-tête `X-Content-Type-Options: nosniff` sur `amendes.fichier` et `sinistres.fichier`.
- **A07 / Rate limit & CSRF** :
  - CSRF imposé sur toutes les actions d'écriture (`src/Security/Roles.php` L180–L195) et limites de débit dédiées sur `amendes.upload`, `amendes.payer`, `amendes.contester`, `sinistres.create` (`config/config.example.php` L47–L54).

## 8. Vérifications effectuées
- `php -l` sur tous les fichiers PHP de `src/`, `public/` et `scripts/` : aucune erreur de syntaxe.
- `php scripts/migrate.php` exécuté deux fois : migration `011_sinistres_amendes.sql` appliquée (11 instructions), 2e passage « Base `prime_fleet` déjà à jour. ».
- Contrôle `git grep` CSP/XSS : 0 `innerHTML`, 0 `.style.` dans les nouveaux modules JS.
- Recette visuelle navigateur (1440×900 et 390×844) et captures comparatives `docs/captures/phase-6/` : à exécuter en recette interactive avant fusion finale (aucune mention « identique » n'est revendiquée sans comparaison visuelle effective).

## 9. Mise en route
1. Appliquer la migration : `php scripts/migrate.php`.
2. Vérifier la tâche cron `scripts/rappels.php` (elle exécute désormais aussi les rappels amendes 30j/10j et sinistres J+1).
3. Renseigner les coordonnées de l'assureur dans **Réglages › Amendes et sinistres**.

## 10. Branches, commits et PR
- Lot 0 : `fix/reprises-phase-6` → PR #36 (base `main`)
- Lot 1 : `feature/sinistres-amendes-base` → PR #37 (base `fix/reprises-phase-6`)
- Lot 2 : `feature/amendes-api` → PR #38 (base `feature/sinistres-amendes-base`)
- Lot 3 : `feature/sinistres-api` → PR #39 (base `feature/amendes-api`)
- Lot 4 : `feature/sinistres-rappels` → PR #40 (base `feature/sinistres-api`)
- Lot 5 : `feature/interface-sinistres-amendes` → PR #41 (base `feature/sinistres-rappels`)
- Lot 6 : `docs/rapport-phase-6` → PR #42 (base `feature/interface-sinistres-amendes`)

## 11. Points ouverts et priorités pour la phase de tests
- Captures comparatives navigateur 1440×900 et 390×844 dans `docs/captures/phase-6/`.
- Tests unitaires/API à écrire en phase de tests :
  1. Cloisonnement conducteur (`amendes.mine`, `sinistres.get` sans montants, refus d'accès à `amendes.designation.preparer`).
  2. Rapprochement conducteur (`RapprochementConducteurService` : 0, 1 et 2+ candidats).
  3. Idempotence `client_id` hors ligne sur `sinistres.create` et rappels cron (`rappels_sinistres_amendes_envoyes`).
  4. Création automatique des dépenses « Amendes » (paiement) et « Sinistres » (clôture avec calcul du reste à charge).
