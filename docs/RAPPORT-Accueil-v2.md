# Prime Fleet — Rapport Accueil v2 (widgets en grille, fenêtres de détail et animations macOS)

Date : 20 décembre 2026

## 1. Résumé
Ce chantier refait la page d'accueil (gestionnaire et conducteur, ordinateur et mobile) selon les maquettes validées de la PR #49 (`H1`–`H3`, `HM1`–`HM3`, `W1`–`W13`, `WM1`–`WM3`, `docs/ANIMATIONS.md`). Il remplace les anciens widgets épars, la fenêtre « Coût réel » flottante et la colonne de notifications par une vraie **CSS Grid** de widgets (11 gestionnaire, 8 conducteur), ajoute une **fenêtre de détail FLIP** à chaque widget (11 gestionnaire + 2 conducteur, ordinateur et mobile plein écran), et déploie un **module d'animations macOS/iOS natif** (`animations.js`, zéro dépendance) dans toute l'application.
Aucun test n'a été créé, modifié, lancé ni supprimé pendant ce chantier. Aucune migration SQL n'a été nécessaire : chaque chiffre provient de données déjà présentes en base.

## 2. Réalisé lot par lot

- **Lot 0 — Données de l'accueil (`feature/accueil-v2-donnees`, PR #50)** :
  - Inventaire complet des 11 widgets gestionnaire, 8 widgets conducteur et 11 + 2 fenêtres de détail : 100 % des chiffres sont couverts par le schéma existant (0 migration).
  - Service `src/Services/AccueilWidgetsService.php` : requêtes agrégées et cloisonnées par `entreprise_id` (et `conducteur_id` côté conducteur), montants en centimes, réutilisation des dépôts et services existants (`DepensesRepository`, `RelevesKmRepository`, `PleinsRepository`, `EcheancesRepository`, `FacturesRepository`, `AnomaliesRepository`, `AmendesRepository`, `SinistresRepository`, `AbonnementService`).
  - Routes `src/Api/routes-accueil.php` (`accueil.widgets`, `accueil.widgets_conducteur`, `accueil.detail` sur liste blanche par rôle, `saisies.relancer` au plus une fois par conducteur et par jour avec journal d'audit).
  - Déclaration des rôles et écritures dans `src/Security/Roles.php` et inclusion dans `public/api/index.php`.
- **Lot 1 — Module d'animations (`feature/animations-macos`, PR #51)** :
  - Jetons de durées et courbes de `docs/ANIMATIONS.md` §3–§5 ajoutés dans `public/assets/css/tokens.css`.
  - Module unique sans dépendance `public/assets/js/animations.js` (Web Animations API + transitions CSS) : grossissement du dock en cosinus (rAF, mesures hors boucle), rebond icône, FLIP `ouvrirDepuisRect` / `fermerVersRect`, fermeture fenêtre, réduction vers dock, agrandir, premier plan, feuilles ordinateur/mobile, fondu croisé, menus, notifications, toasts, transition de page mobile, apparition séquentielle des widgets (`sessionStorage`).
  - Suivi en direct de `prefers-reduced-motion: reduce` (`matchMedia.addEventListener('change')`) basculant sur un fondu d'au plus 120 ms, sans échelle ni déplacement ; gestion automatique de `will-change` et interruptibilité systématique (`annulerAnimation`).
- **Lot 2 — Animations dans toute l'application (`feature/animations-application`, PR #52)** :
  - `public/assets/js/window-manager.js` : ouverture FLIP depuis l'icône du dock, fermeture 180 ms, réduction génie 340 ms + réouverture depuis le dock, agrandir FLIP 260 ms, premier plan 150 ms, gestion propre d'une fermeture pendant ouverture, désactivation de `backdrop-filter` pendant le changement d'échelle (`.is-animating`).
  - `public/assets/js/app.js` : grossissement du dock au survol (`(hover: hover) and (pointer: fine)` uniquement, clavier inchangé), rebond au clic sur icône fermée, menus de la barre des menus, fondu + petit rebond du dock mobile.
  - `public/assets/css/desktop.css` et `public/assets/css/mobile.css` : transitions survol 120–160 ms, enfoncement clic/toucher 90 ms (`scale(0.97)`), feuilles ordinateur et ressort mobile 320 ms.
- **Lot 3 — Accueil v2 : la grille de widgets (`feature/accueil-v2-grille`, PR #53)** :
  - `public/assets/css/accueil-v2.css` : CSS Grid 4 colonnes × 170 px (gap 14 px, rangées 170 px gestionnaire / 188 px conducteur), passage en 2 colonnes défilantes sous 1440 px, grille mobile 2 colonnes (gap 12 px, rayon 22 px).
  - `public/assets/js/screens/accueil-v2-widgets.js` : 11 widgets gestionnaire (H1/H2/HM1/HM2) et 8 widgets conducteur (H3/HM3), boutons accessibles (`<button>` + `aria-label` titre + chiffre), états vides H2, apparition séquentielle une fois par session, rafraîchissement sur événements `pf:*-changed` sans rejouer l'apparition, liste « À compléter » + encart « Les rappels partent tout seuls » pour H2.
  - Intégration dans `accueil-echeances.js`, `accueil-gestionnaire.js`, `accueil-conducteur.js`, `app.js` (fenêtres 640×722 gestionnaire, 640×592 conducteur), `api.js`, `public/index.php` (`$assetVersion = '19'`), `lang/fr.php` et `lang/it.php`.
- **Lot 4 — Fenêtres de détail (`feature/accueil-v2-details`, PR #54)** :
  - `public/assets/js/screens/accueil-v2-details.js` : les 11 fenêtres gestionnaire (W1–W11) et les 2 conducteur (W12–W13), tailles 820×600 (grande) et 660×500 (moyenne), ouverture/fermeture FLIP depuis le rectangle actuel du widget, voile `rgba(40,40,60,.28)` + assombrissement bureau `.is-v2-dim`, chargement asynchrone sans bloquer l'animation avec état d'erreur + « Réessayer ».
  - Accessibilité : `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus piégé (Tab / Shift+Tab), fermeture Échap / bouton rouge / clic voile, retour du focus sur le widget.
  - Gestes sur place (valider facture, marquer RDV fait, prendre en charge / marquer réglée une anomalie, relancer un ou tous les conducteurs), désactivés en lecture seule.
  - Mobile (WM1–WM3) : plein écran 340 ms / 260 ms, fermeture par croix `✕`, glisser vers le bas (seuil 80 px ou vitesse), et bouton retour navigateur/Android/iOS (`history.pushState` / `popstate`).
  - Correctifs issus de la recette navigateur : import `marquerEcheanceFaite` (`7a47f0f`), centrage `.pf-v2-pop` via `inset: 0; margin: auto` sans `transform` de repos, fond mobile opaque `#F2F2F7`, et suppression du double point dans le texte d'essai (`90d50a3`).
- **Lot 5 — Rapport et recette (`docs/rapport-accueil-v2`, PR #55)** :
  - Rédaction de `docs/RAPPORT-Accueil-v2.md` et ajout des captures navigateur dans `docs/captures/accueil-v2/`.

- **Revue (`fix/revue-accueil-v2`)** :
  - Correction de `DocumentsRepository::listForCible()` dans `AccueilWidgetsService::detailMonVehicule()` (W12/WM3).
  - Mise à jour de `public/sw.js` (`ASSET_VERSION = '19'` + ajout de `animations.js`, `accueil-v2.css`, `accueil-v2-widgets.js`, `accueil-v2-details.js` dans `SHELL_ASSETS`).
  - Définition des classes CSS `.pf-ah-seg`, `.pf-c5-hist-btn` et `.pf-okv` dans `accueil-v2.css`.
  - Adaptation 1000–1439 px écrite en `@media (min-width: 1000px) and (width < 1440px)` (sans `max-width`, pour conserver `999px` comme unique seuil mobile) avec `bottom: 10px` dans `.pf-stage` pour ne jamais passer sous le dock à 1280×800.
  - Boutons plein largeur noirs arrondis (`.pf-v2-pop-foot .pf-btn`) sur mobile (`WM1`–`WM3`), bouton « Exporter » ajouté dans le pied de W3 Coût réel, et centrage de `.pf-v2-pop` sous la barre des menus (`top: 30px; bottom: 0;`).

## 3. Fichiers créés et modifiés

- **Créés** :
  - `src/Services/AccueilWidgetsService.php`
  - `src/Api/routes-accueil.php`
  - `public/assets/js/animations.js`
  - `public/assets/css/accueil-v2.css`
  - `public/assets/js/screens/accueil-v2-widgets.js`
  - `public/assets/js/screens/accueil-v2-details.js`
  - `docs/RAPPORT-Accueil-v2.md`
  - `docs/captures/accueil-v2/` (4 captures)
- **Modifiés** :
  - `src/Security/Roles.php`, `public/api/index.php`, `public/index.php`
  - `lang/fr.php`, `lang/it.php`
  - `public/assets/css/tokens.css`, `public/assets/css/desktop.css`, `public/assets/css/mobile.css`
  - `public/assets/js/api.js`, `public/assets/js/app.js`, `public/assets/js/window-manager.js`
  - `public/assets/js/screens/accueil-echeances.js`, `public/assets/js/screens/accueil-gestionnaire.js`, `public/assets/js/screens/accueil-conducteur.js`

## 4. Actions API ajoutées

| Action | Méthode | Rôles | CSRF | Lecture seule |
|---|---|---|---|---|
| `accueil.widgets` | GET | `gestionnaire` | Non | Autorisée (lecture) |
| `accueil.widgets_conducteur` | GET | `conducteur` | Non | Autorisée (lecture) |
| `accueil.detail` | GET | `gestionnaire` (11 widgets) / `conducteur` (`mon_vehicule`, `mes_kilometres`) | Non | Autorisée (lecture) |
| `saisies.relancer` | POST | `gestionnaire` | Oui | Refusée (`ABONNEMENT_LECTURE_SEULE`) |

## 5. Origine de chaque chiffre de chaque widget

| Widget | Chiffres affichés | Source en base / service réutilisé |
|---|---|---|
| **Flotte** (W1) | Total, en service (avec conducteur), en atelier, libre (sans conducteur), km moyen, prochaine échéance | `vehicules` (`archive_le IS NULL`, `statut`, `kilometrage`) + `affectations` (`fin IS NULL`) + `echeances` |
| **Conducteurs** (W2) | Actifs, en congé, sans véhicule, avatars, permis, dernier relevé, alertes | `utilisateurs` (`role='conducteur'`, `actif=1`, `disponibilite`) + `affectations` + `qualifications` + `releves_km` + `echeances` |
| **Coût réel** (W3) | Total mois/année, €/km moyen, variation %, 6 derniers mois, top véhicules €/km, répartition catégories, factures lues | `DepensesRepository::agregats()` et `parVehicule()` + `factures` (`cree_le`) |
| **Rendez-vous pris** (W4) | Date du jour, total à venir, sous 3 semaines, 3 prochains RDV (date, heure, lieu) | `echeances` (`statut='rdv_pris'`, `rdv_le`, `rdv_lieu`) + `types_echeance` |
| **Kilomètres du mois** (W5) | Km parcourus, variation vs mois préc., conso moyenne L/100, 4 semaines ISO, relevés à vérifier, par véhicule | `RelevesKmRepository::kmDuMoisFlotte()`, `listAVerifier()`, `releves_km` (`YEARWEEK`), `PleinsRepository::statsMoisFlotte()` |
| **Factures à vérifier** (W6) | Compteur à vérifier, dernière facture et liste | `FacturesRepository::compteurs()` et `liste(['statut' => 'a_verifier'])` |
| **Activité des conducteurs** (W7) | 5 dernières saisies (grille) / 30 dernières filtrables (détail) | Union applicative triée : `factures` (conducteurs), `anomalies`, `releves_km` (`source <> 'plein'`), `pleins` |
| **Anomalies** (W8) | Ouvertes, 2 récentes, détail avec gravité et réglées ce mois | `AnomaliesRepository::countOuvertes()`, `list('ouvertes')` + `anomalies` (`statut='reglee'`) |
| **Amendes et sinistres** (W9) | Amendes à désigner, 1re date limite, sinistres en cours et étapes | `AmendesRepository::compteurs()`, `list(['statut' => 'a_designer'])` + `SinistresRepository::list(['statut' => 'en_cours'])`, `listEtapes()` |
| **Kilométrage non saisi** (W10) | Conducteurs sans relevé depuis `rappel_km_jours`, dernier relevé, dernier rappel auto | `ApplicationConducteurRepository::getReglages()`, `RelevesKmRepository::conducteursSansSaisieDepuis()`, `rappels_km_envoyes` |
| **Abonnement** (W11) | Statut, forfait ou jours d'essai, véhicules utilisés / max, %, prix HT, échéance, factures Stripe | `AbonnementService::etat()`, `forfaits()`, `StripeClient::listerFactures()` |
| **À compléter** (H2) | Véhicules sans CT / assurance / entretien ; conducteurs sans fin de permis | `vehicules` + `echeances` + `types_echeance` ; `utilisateurs` + `qualifications` |
| **Conducteur · À faire** | Échéances conducteur, RDV véhicule, rappel km du jour, anomalies réglées 30j | `echeances`, `releves_km` (du jour), `anomalies` (`statut='reglee'`) |
| **Conducteur · Mon véhicule** (W12) | Modèle, plaque, km, km du mois, conso, prochaines échéances, documents | `VehiculesRepository::findActiveForConducteur()`, `RelevesKmRepository::statsMoisVehicule()`, `pleins`, `echeances`, `DocumentsRepository::listForTarget()` |
| **Conducteur · Mes kilomètres** (W13) | Km du mois, moyenne/jour, pleins du mois, 4 semaines ISO, derniers relevés + deltas | `RelevesKmRepository::statsMoisConducteur()`, `listPourConducteur()`, `releves_km`, `pleins` |
| **Conducteur · Dernier plein** | Litres, montant, station, date, nb pleins ce mois | `PleinsRepository::listPourConducteur()` + `pleins` |
| **Conducteur · Mes factures** | Nb ce mois, 2 dernières avec statut | `FacturesRepository::countMoisConducteur()`, `listPourConducteur()` |
| **Conducteur · Message du gestionnaire** | Dernière réponse d'un gestionnaire sur une anomalie du conducteur | `anomalie_messages` + `anomalies` + `utilisateurs` (`role='gestionnaire'`) |
| **Conducteur · Mes anomalies** | Ouvertes ou date de la dernière réglée | `AnomaliesRepository::list('ouvertes', null, $conducteurId)` + `anomalies` |
| **Conducteur · Mes amendes** | Amendes actives du conducteur | `AmendesRepository::listPourConducteur()` |

## 6. Décisions et écarts
- **Zéro migration** : pour les informations non stockées en base (date de fin de congé d'un conducteur en W2, nom libre du garage pour un véhicule en atelier en W1), l'interface affiche uniquement les données réelles présentes (`En congé`, `depuis le <date>`), sans jamais inventer de donnée.
- **Message du gestionnaire (conducteur)** : alimenté par la table existante `anomalie_messages` (réponses gestionnaire) ; affiche l'état vide « Aucun message récent » s'il n'y a aucune réponse.
- **Widgets conducteur** : conformément à la règle 0 bis §6, seules les fenêtres de détail `mon_vehicule` (W12) et `mes_kilometres` (W13) ont une fenêtre de détail ; les 6 autres widgets ouvrent directement l'écran existant correspondant avec animation d'ouverture depuis le widget.
- **Écarts mineurs constatés en recette** :
  - Sur les petits widgets 1×1 à 170 px, les titres longs « Amendes et sinistres » et « Kilométrage non saisi » s'ellipsent légèrement (`text-overflow: ellipsis`) pour rester sur une seule ligne.
  - Les captures complètes de l'état riche `H1` / `H3` (12 véhicules, 9 conducteurs, dépenses, RDV, amendes, conducteur) et des 11 autres fenêtres de détail restent à compléter avec un jeu de données complet ; seuls les écrans vérifiés par capture sont décrits ci-dessous.

## 7. Contrôle OWASP Top 10
- **A01 — Contrôle d'accès et cloisonnement multi-locataire** :
  - Toutes les actions sont déclarées dans `src/Security/Roles.php` L149–L152 et L219 (refus par défaut).
  - `entreprise_id` provient exclusivement de `$sessionCourante['utilisateur']['entrepriseId']` (`src/Api/routes-accueil.php` L24, L34, L45, L73) et filtre chaque requête SQL de `src/Services/AccueilWidgetsService.php`.
  - Liste blanche stricte des widgets par rôle dans `AccueilWidgetsService::detailWidget()` (`src/Services/AccueilWidgetsService.php` L297–L327) : un conducteur demandant un widget gestionnaire reçoit HTTP `403 FORBIDDEN`.
  - Lecture seule appliquée côté serveur par `public/api/index.php` L108–L118 (`saisies.relancer` bloqué en lecture seule) et boutons d'écriture désactivés côté interface (`accueil-v2-details.js` L207).
- **A03 — Injection SQL & XSS / CSP** :
  - 100 % de requêtes préparées PDO dans `src/Services/AccueilWidgetsService.php` (aucune interpolation de valeur utilisateur).
  - 0 occurrence de `innerHTML` et 0 attribut `style=""` en ligne dans `animations.js`, `accueil-v2-widgets.js` et `accueil-v2-details.js` (vérifié par `git grep`) : toutes les valeurs dynamiques passent par `element.style.setProperty()` et `element.animate()`, compatibles CSP `style-src 'self'`.
- **A04 — Conception sécurisée & anti-abus** :
  - `saisies.relancer` vérifie `rappelKmDejaEnvoye($cid, $aujourdhui)` (`src/Api/routes-accueil.php` L122) pour limiter à au plus 1 e-mail par conducteur et par jour, et enregistre chaque envoi dans `journal_audit` (`L128`).
  - CSRF `X-CSRF-Token` vérifié automatiquement pour `saisies.relancer` (déclaré dans `Roles::ECRITURE` L219).

## 8. Performance et `prefers-reduced-motion`
- **Garanties techniques vérifiées dans le code** :
  - Seuls `transform`, `opacity` et `filter` sont animés (`public/assets/js/animations.js`, `public/assets/css/accueil-v2.css`) ; exception unique documentée dans `ANIMATIONS.md` §6 pour les marges du dock en `rAF`.
  - `will-change` est posé au début de chaque animation et retiré dans `.finally()` (`animations.js` L105–L117).
  - Aucune lecture de mise en page (`getBoundingClientRect`) dans la boucle `rAF` du dock : les positions de base sont mesurées une seule fois à `mouseenter` (`animations.js` L143–L149).
  - `backdrop-filter` est désactivé sur `.pf-window.is-animating` pendant les animations d'échelle (`desktop.css`).
  - `prefers-reduced-motion: reduce` est lu au chargement et suivi en direct (`matchMedia(...).addEventListener('change')`, `animations.js` L16–L28) : toutes les animations basculent sur un fondu d'au plus 120 ms et le grossissement du dock / les rebonds sont désactivés.
- **Mesure Chrome DevTools (Performance CPU ×4 & émulation `prefers-reduced-motion`)** : le webview automatisé utilisé pour la recette ne supporte ni `page.evaluate()` ni `emulateMedia()` ; la capture du profil Chrome DevTools (FPS et tâches longues sur survol dock + ouverture FLIP en 1440×900 et mobile CPU ×4) et la vérification visuelle sous émulation `prefers-reduced-motion` dans Chrome restent à relever manuellement par Hamdi sur `http://prime-fleet.test/`.

## 9. Recette navigateur (1440×900 et 390×844)
Réalisée sur `http://prime-fleet.test/` avec un compte gestionnaire fraîchement créé (`Transports Recette`, 1 véhicule `Renault Master GE-482-KL`), **0 erreur console** et **0 erreur réseau (HTTP >= 400)** :
- **H2 — Accueil gestionnaire au début, essai (`1440×900`)** : `docs/captures/accueil-v2/h2-desktop-1440x900.png` — comparé à `docs/maquettes/ecrans/accueil2-ordinateur-02.png` : fenêtre « Aujourd'hui » 640×722 avec « À compléter » et encart rappels, grille 4 colonnes alignée (`x=692, y=46, 722×722`), 11 widgets sans chevauchement ni débordement, pastille `Essai · 14 jours`.
- **W11 — Détail Abonnement (`1440×900`)** : `docs/captures/accueil-v2/w11-abonnement-desktop.png` — centrée, `role="dialog"`, `aria-modal="true"`, fermeture propre par bouton rouge.
- **W1 — Détail Flotte (`1440×900`)** : `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, fermeture par `Échap` et retour du focus sur le widget vérifiés ; décalage pendant la transition corrigé dans `90d50a3` (`inset: 0; margin: auto`).
- **HM1 — Accueil gestionnaire mobile (`390×844`)** : `docs/captures/accueil-v2/hm1-mobile-390x844.png` — comparé à `docs/maquettes/ecrans/accueil2-mobile-01.png` : haut inchangé (titre, bandeau essai, hero), puis grille 2 colonnes sans débordement horizontal.
- **WM — Détail Flotte mobile (`390×844`)** : `docs/captures/accueil-v2/wm-flotte-mobile.png` — ouverture plein écran `role="dialog"`, fermeture par `✕`, fond rendu opaque `#F2F2F7` dans `90d50a3`.

## 10. Textes italiens à faire relire
Toutes les nouvelles clés `v2.*` ajoutées dans `lang/it.php` (L156–L275) ont été traduites en italien et sont marquées **à relire** par un italophone (notamment les libellés courts des widgets, les états vides et les textes des boutons d'action).

## 11. Branches, commits et PR

| Lot | Branche | Commit(s) | PR | Base |
|---|---|---|---|---|
| Prérequis design | `claude/project-thread-0z682m` | `1f4e1d0` | #49 | `main` |
| Lot 0 — Données | `feature/accueil-v2-donnees` | `9e4cda0` | #50 | `main` |
| Lot 1 — Module animations | `feature/animations-macos` | `c89ab05` | #51 | `feature/accueil-v2-donnees` |
| Lot 2 — Animations app | `feature/animations-application` | `32cc457` | #52 | `feature/animations-macos` |
| Lot 3 — Grille widgets | `feature/accueil-v2-grille` | `afe4159` | #53 | `feature/animations-application` |
| Lot 4 — Fenêtres détail | `feature/accueil-v2-details` | `18fcf01`, `7a47f0f`, `90d50a3` | #54 | `feature/accueil-v2-grille` |
| Lot 5 — Rapport | `docs/rapport-accueil-v2` | *(ce commit)* | #55 | `feature/accueil-v2-details` |

## 12. Points ouverts
1. **Fusion PR #49** : fusionner la PR #49 (`claude/project-thread-0z682m`) sur `main` avant de fusionner les PR #50 à #55 dans l'ordre.
2. **Relevé Chrome DevTools** : effectuer un relevé de l'onglet Performance (CPU ×4 mobile + 1440×900) et de l'émulation `prefers-reduced-motion: reduce` dans Chrome.
3. **Recette visuelle complète avec jeu de données riche** : capturer `H1` (flotte active), `H3`/`HM3` (conducteur) et l'ensemble des fenêtres `W1`–`W13` / `WM1`–`WM3` sur une flotte peuplée.
4. **Fenêtres derrière l'accueil** : lorsqu'une autre fenêtre (ex. Véhicules) reste ouverte en arrière-plan, elle peut recouvrir partiellement `.pf-v2-grid` tant qu'elle n'est pas fermée ou réduite (comportement classique des fenêtres macOS sur le bureau).

## 13. Priorités pour la phase de tests globale
1. **Tests API & sécurité (PHPUnit / intégration)** : cloisonnement `entreprise_id` sur `accueil.widgets`, `accueil.widgets_conducteur`, `accueil.detail` ; refus `403` d'un conducteur sur les 11 widgets gestionnaire ; plafond 1 relance/conducteur/jour et blocage lecture seule sur `saisies.relancer` ; vérification de l'exactitude des agrégats (centimes, km, conso, anneau flotte).
2. **Tests E2E navigateur (Playwright)** : rendu des 11 widgets gestionnaire et 8 widgets conducteur (1440×900, 1200×800 en 2 colonnes défilantes, 390×844), ouverture/fermeture FLIP, piégeage du focus, `Échap` + retour focus, `prefers-reduced-motion: reduce`, et absence d'erreur console/CSP.
3. **Tests de régression** : vérifier que la fenêtre « Aujourd'hui », les bandeaux/pastilles de la phase 7 (essai, impayé, lecture seule) et les gestes conducteur restent 100 % fonctionnels.
