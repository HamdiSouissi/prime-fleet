# Prime Fleet — Rapport de fin de phase 5 : espace conducteur

## 1. Résumé

La phase 5 livre l'espace complet du conducteur (ordinateur et mobile), le lien web installable (PWA) avec mode hors ligne IndexedDB et déduplication côté client, ainsi que les vues et notifications côté gestionnaire (activité, anomalies, relevés kilométriques à vérifier, réglages « Application conducteur »). Elle inclut aussi les deux reprises du lot 0 (forme canonique des plaques et texte de confidentialité IA dynamique).

L'ensemble est découpé en 7 lots sur des branches empilées (`fix/reprises-phase-5` → `docs/rapport-phase-5`), avec une PR par lot vers `main` (PR #26 à #32). Aucun test n'a été créé, modifié ou lancé pendant la phase (règle 2).

## 2. Ce qui a été fait lot par lot

- **Lot 0 (`fix/reprises-phase-5`, PR #26)** :
  - Forme canonique des plaques (`plaque_canonique` STORED + `plaque_active` VIRTUAL) en migration `009_plaque_canonique.sql`, garde-fou doublons dans `scripts/migrate.php`, normalisation SIV dans `Validator::plaque()` et comparaison canonique dans `VehiculesRepository` (unicité, archivés, recherche, rapprochement facture).
  - Texte de confidentialité de Réglages > Lecture des factures aligné sur la configuration réelle (`ClientVisionIa::resumeConfidentialite()`, `lecture.get`, `reglages-couts.js`), avec les 3 cas validés par Hamdi.
- **Lot 1 (`feature/conducteur-base`, PR #27)** :
  - Migration `010_espace_conducteur.sql` (8 nouvelles tables + 3 colonnes dans `rappels_reglages` + index `idx_facture_cree_par`).
  - Dépôts `RelevesKmRepository`, `PleinsRepository`, `AnomaliesRepository`, `ApplicationConducteurRepository` (tous cloisonnés par `entreprise_id`).
- **Lot 2 (`feature/conducteur-api`, PR #28)** :
  - `OriginGuard::passesJsonOrMultipart()`, `Roles` mis à jour (fail-closed), limites de débit dédiées dans `config/config.example.php`.
  - Routes conducteur dans `src/Api/routes-conducteur.php` (`releves.create`, `pleins.create`, `anomalies.create|get|photo`, `historique.mine`, `factures.mine`, `conducteur.reglages.get|save`).
  - `factures.upload|get|fichier` ouverts au conducteur pour son véhicule affecté et ses propres factures uniquement ; `factures.valider` évite toute double dépense lorsqu'un plein conducteur est déjà lié.
- **Lot 3 (`feature/activite-gestionnaire`, PR #29)** :
  - `NotificationsConducteurService` : alerte e-mail immédiate « ne doit pas rouler » (S15) aux gestionnaires, réponses/règlement d'anomalie au conducteur (selon préférences), rappel km quotidien (branché dans `RappelsService` / `scripts/rappels.php`), envoi du lien d'installation.
  - Routes gestionnaire dans `src/Api/routes-activite.php` (`activite.list|vehicule|conducteur|relancer_km`, `anomalies.list|prendre_en_charge|repondre|regler`, `releves.corriger`, `application_conducteur.get|save|envoyer_lien`).
  - Filtres « À surveiller » (`anomalies_ouvertes`, `km_a_verifier`, `sans_saisie`) dans `VehiculesRepository` et `routes-vehicules.php`, et 3 interrupteurs dans `rappels.get|save`.
- **Lot 4 (`feature/pwa-conducteur`, PR #30)** :
  - `manifest.json` (`short_name: "Prime Fleet"`, `display: "standalone"`), balises Apple Web App dans `public/index.php`.
  - `offline-conducteur.js` : IndexedDB (`file_attente` avec `client_id` UUID v4 sans doublon, `documents_hors_ligne`, `etat_conducteur`), synchronisation au retour du réseau, effacement intégral dans `logout()`.
  - `pwa.js` : détection `standalone`, Safari iOS, `beforeinstallprompt` Android. `ASSET_VERSION` aligné dans `index.php` et `sw.js`.
- **Lot 5 (`feature/interface-conducteur`, PR #31)** :
  - `public/assets/css/conducteur.css` (styles exacts de `phase5.html`, zéro attribut `style` en ligne).
  - Conducteur bureau & mobile : `conducteur-feuilles.js` (S1–S5, SM3–SM8), `screens/conducteur-vues.js` (S6–S8, SM1, SM9–SM13), `screens/accueil-conducteur.js`, `app.js`.
  - Gestionnaire bureau & mobile : `screens/activite-gestionnaire.js` (S9–S14, SM14–SM18), `screens/accueil-echeances.js` (segment Activité, widget km, notifications, carte mobile M1), `screens/vehicules.js`, `screens/conducteurs.js`, `screens/reglages.js`, `screens/reglages-echeances.js`.
- **Lot 6 (`docs/rapport-phase-5`, PR #32)** : ce rapport.

## 3. Fichiers créés et modifiés

- **Migrations** : `database/migrations/009_plaque_canonique.sql`, `database/migrations/010_espace_conducteur.sql`, `scripts/migrate.php`.
- **Backend PHP** :
  - `src/Security/Validator.php`, `src/Security/OriginGuard.php`, `src/Security/Roles.php`
  - `src/Repositories/VehiculesRepository.php`, `DepensesRepository.php`, `FacturesRepository.php`, `EcheancesRepository.php`, `RelevesKmRepository.php`, `PleinsRepository.php`, `AnomaliesRepository.php`, `ApplicationConducteurRepository.php`
  - `src/Services/Ia/ClientVisionIa.php`, `src/Services/RappelsService.php`, `src/Services/NotificationsConducteurService.php`
  - `src/Api/routes-vehicules.php`, `routes-couts.php`, `routes-echeances.php`, `routes-conducteur.php`, `routes-activite.php`
  - `public/api/index.php`, `config/config.example.php`
- **Frontend & PWA** :
  - `public/index.php`, `public/manifest.json`, `public/sw.js`, `public/assets/css/conducteur.css`
  - `public/assets/js/api.js`, `app.js`, `icons.js`, `pwa.js`, `offline-conducteur.js`, `conducteur-feuilles.js`
  - `public/assets/js/screens/reglages-couts.js`, `reglages-echeances.js`, `reglages.js`, `accueil-conducteur.js`, `conducteur-vues.js`, `activite-gestionnaire.js`, `accueil-echeances.js`, `vehicules.js`, `conducteurs.js`

## 4. Schéma (migrations 009 et 010)

- **`009_plaque_canonique.sql`** : ajoute `plaque_canonique` (`GENERATED ALWAYS AS (...) STORED`) sur `vehicules`, déplace `plaque_active` et `uq_vehicule_entreprise_plaque_active` dessus, ajoute `idx_vehicule_entreprise_plaque_canonique`.
- **`010_espace_conducteur.sql`** :
  - `releves_km` (`statut` : `ok|a_verifier|corrige|compteur_change`, `source` : `conducteur|gestionnaire|plein|facture`, photo facultative, `uq_releve_client`) ;
  - `pleins` (`carburant` : `gazole|essence|electrique`, `montant_centimes`, `conso_l_100`, liens `facture_id`, `depense_id`, `releve_km_id`, `uq_plein_client`) ;
  - `anomalies` (`categorie`, `gravite` : `oui|a_voir_vite|non`, `statut` : `envoyee|prise_en_charge|reglee`, `depense_id`, `uq_anomalie_client`), `anomalie_photos` (max 5), `anomalie_messages` ;
  - `application_conducteur_reglages`, `conducteur_preferences`, `rappels_km_envoyes` (`uq_rappel_km_jour`) ;
  - `rappels_reglages` (`notif_facture_conducteur`, `notif_anomalie`, `notif_km_absent`) ; `factures` (`idx_facture_cree_par`).

## 5. Actions API ajoutées ou étendues

| Action | Méthode | Rôles | CSRF | Objet |
|---|---|---|---|---|
| `releves.create` | POST (JSON/multipart) | `conducteur` | Oui | Relevé km (+ photo compteur facultative, `KM_A_VERIFIER`) |
| `pleins.create` | POST (JSON) | `conducteur` | Oui | Plein + dépense Carburant unique + relevé km si compteur |
| `anomalies.create` | POST (multipart) | `conducteur` | Oui | Anomalie + 0 à 5 photos + alerte e-mail immédiate si `non` |
| `anomalies.get` | GET | `gestionnaire`, `conducteur` (siennes) | Non | Détail anomalie, photos, messages |
| `anomalies.photo` | GET | `gestionnaire`, `conducteur` (siennes) | Non | Téléchargement sécurisé d'une photo d'anomalie |
| `historique.mine` | GET | `conducteur` | Non | Historique filtré, `ceMois`, `dernierReleve`, `reglages` |
| `factures.mine` | GET | `conducteur` | Non | Factures envoyées par ce conducteur uniquement |
| `factures.upload` | POST (multipart) | `gestionnaire`, `conducteur` (véhicule affecté) | Oui | Envoi facture + lecture IA asynchrone |
| `factures.get` / `factures.fichier` | GET | `gestionnaire`, `conducteur` (siennes) | Non | Détail / image de sa propre facture |
| `conducteur.reglages.get` / `save` | GET / POST | `conducteur` | Non / Oui | Préférences e-mail + suivi installation PWA |
| `activite.list` | GET | `gestionnaire` | Non | Vue Activité (À traiter, Aujourd'hui, sans saisie, km mois, notifs) |
| `activite.vehicule` / `activite.conducteur` | GET | `gestionnaire` | Non | Onglets Activité fiche véhicule / fiche conducteur |
| `activite.relancer_km` | POST | `gestionnaire` | Oui | Relance manuelle e-mail km (max 1/jour) |
| `anomalies.list` | GET | `gestionnaire` | Non | Liste filtrable des anomalies |
| `anomalies.prendre_en_charge` / `repondre` / `regler` | POST | `gestionnaire` | Oui | Traitement d'une anomalie (+ dépense Réparations si coût) |
| `releves.corriger` | POST | `gestionnaire` | Oui | Correction d'un relevé à vérifier ou compteur changé |
| `application_conducteur.get` / `save` / `envoyer_lien` | GET / POST | `gestionnaire` | Non / Oui | Réglages Application conducteur et envoi du lien |

## 6. Décisions et écarts

- Les éléments liés à la phase 6 (amendes, sinistres) restent masqués, sans libellé de phase.
- Le QR code de S14/SM18 est généré en SVG local sans service externe ni bibliothèque tierce ; le lien complet et le bouton Copier/Partager restent l'action principale.
- Les barres du graphique 14 jours (S12/SM17) utilisent des classes CSS discrètes (`pf-c5-h-0` à `pf-c5-h-100`) pour respecter strictement la CSP `style-src 'self'` (aucun attribut `style` en ligne).

## 7. Contrôle OWASP Top 10

- **A01 — Contrôle d'accès (cloisonnement conducteur et multi-tenant)** :
  - Table `Roles::ACTIONS` fail-closed (`src/Security/Roles.php#L30-L115`) ; `entreprise_id` forcé depuis la session dans tous les dépôts (`RelevesKmRepository`, `PleinsRepository`, `AnomaliesRepository`, `ApplicationConducteurRepository`).
  - Conducteur restreint à son véhicule affecté du jour (`src/Api/routes-conducteur.php#L59-L66`, `src/Api/routes-couts.php#L440-L448`) et à ses propres factures/anomalies/photos (`src/Api/routes-couts.php#L516-L518`, `src/Api/routes-couts.php#L533-L535`, `src/Api/routes-conducteur.php#L483-L485`, `src/Api/routes-conducteur.php#L507-L509`).
- **A03 — Injection & XSS** :
  - Requêtes PDO préparées uniquement (`Repository::run`).
  - Aucune donnée externe dans `innerHTML` : tout le DOM phase 5 utilise `el(..., { textContent })`.
  - Échappement HTML systématique dans les e-mails (`src/Services/NotificationsConducteurService.php#L276-L279`).
- **A04 / A05 — Photos, uploads et hors ligne** :
  - Photos compteur et anomalies traitées par `DocumentStorageService::storeUploadedFile()` (`finfo` réel, plafond 10 Mo, recompression GD retirant EXIF et GPS, stockage hors `public/` sous nom UUID aléatoire, filtre MIME strict `image/*` dans `src/Api/routes-conducteur.php#L277-L282` et `#L423-L428`).
  - Téléchargement `anomalies.photo` avec `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, `attachment` pour HEIC (`src/Api/routes-conducteur.php#L525-L533`).
  - Hors ligne : aucune URL `/api/` mise en cache par `public/sw.js#L84-L86` ; données locales IndexedDB intégralement effacées dans `logout()` (`public/assets/js/api.js#L97-L103` → `offline-conducteur.js#L168-L176`).
- **A07 / A09 — CSRF, origine, débit et audit** :
  - `OriginGuard::passesJsonOrMultipart()` vérifie `X-Requested-With: PrimeFleet` et `Origin` (`src/Security/OriginGuard.php#L45-L58`), CSRF exigé sur chaque écriture (`src/Security/Roles.php#L118-L162`), limites de débit dédiées dans `config/config.example.php#L50-L58`, journal d'audit sur chaque création, correction, règlement et relance.

## 8. Vérifications faites

- `php -l` : OK sans erreur sur tous les fichiers PHP créés ou modifiés (lots 0 à 5).
- `node --check` : OK sans erreur sur tous les modules ES créés ou modifiés (`public/sw.js`, `api.js`, `app.js`, `icons.js`, `pwa.js`, `offline-conducteur.js`, `conducteur-feuilles.js`, `screens/*.js`).
- `php scripts/migrate.php` : double passage OK sur `prime_fleet` (`009_plaque_canonique` et `010_espace_conducteur` appliquées, 2e passage « déjà à jour »).
- **Recette visuelle navigateur (1440×900 et 390×844)** : non encore exécutée dans cette branche (la PR #25 des captures de référence `docs/maquettes/ecrans/phase5-*.png` étant en attente de fusion sur `main`). Aucun écran n'est marqué « identique » sans comparaison préalable ; les captures `docs/captures/phase-5/` seront produites et comparées une fois la PR #25 fusionnée.

## 9. Mise en route

1. `php scripts/migrate.php` (applique `009_plaque_canonique` puis `010_espace_conducteur`).
2. Vérifier que le cron `scripts/rappels.php` tourne (toutes les 15 minutes ou quotidiennement) : il déclenche désormais aussi les rappels de kilométrage aux conducteurs (au plus 1/jour).
3. Vérifier `config/config.php` : copier les nouvelles limites de débit `rate_limit.releves.create`, `rate_limit.pleins.create`, `rate_limit.anomalies.create` depuis `config/config.example.php` si nécessaire.

## 10. Branches, commits et PR

| Lot | Branche | PR |
|---|---|---|
| Lot 0 — Reprises | `fix/reprises-phase-5` | PR #26 |
| Lot 1 — Base & dépôts | `feature/conducteur-base` | PR #27 |
| Lot 2 — API conducteur | `feature/conducteur-api` | PR #28 |
| Lot 3 — API gestionnaire & notifs | `feature/activite-gestionnaire` | PR #29 |
| Lot 4 — PWA & hors ligne | `feature/pwa-conducteur` | PR #30 |
| Lot 5 — Interface | `feature/interface-conducteur` | PR #31 |
| Lot 6 — Rapport phase 5 | `docs/rapport-phase-5` | PR #32 |

## 11. Points ouverts et priorités pour la phase de tests

- **Recette visuelle complète** : capturer et comparer côte à côte S1–S15 (1440×900) et SM1–SM18 (390×844) après fusion de la PR #25.
- **Cloisonnement conducteur** : vérifier `403`/`404` sur `anomalies.get`, `anomalies.photo`, `factures.get`, `factures.fichier` d'un autre conducteur ou d'une autre entreprise, et refus de `releves.create` / `pleins.create` / `anomalies.create` / `factures.upload` sans véhicule affecté ou quand le droit est désactivé dans `application_conducteur_reglages`.
- **Photos et uploads** : vérifier le rejet de PDF/SVG sur `anomalies.create` et `releves.create`, la limite de 5 photos, le retrait EXIF/GPS et le nettoyage disque en cas d'échec transactionnel.
- **Idempotence hors ligne** : vérifier que deux envois avec le même `client_id` ne créent aucun doublon (relevé, plein, anomalie), et que `logout()` vide IndexedDB.
- **Absence de double dépense** : vérifier qu'un plein avec facture puis validation de cette facture par le gestionnaire ne laisse qu'une seule ligne dans `depenses`.
- **Migration 009** : vérifier le garde-fou doublons de `migrate.php` quand deux véhicules actifs ont `AB-123-CD` et `AB123CD`.
