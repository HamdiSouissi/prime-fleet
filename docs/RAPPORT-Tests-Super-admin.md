# Rapport des tests — Espace super admin (`/admin/`)

Branche : `test/super-admin` (partie de `fix/admin-corrections`, commit `4f32f95`).  
Aucun fichier de l'application (`src/`, `public/`) n'a été modifié pendant cette phase.  
Base utilisée : `prime_fleet_test` uniquement (aucun appel à `prime_fleet`, aucun accès à `config/config.php`, aucun appel au vrai Stripe).

## 1. Commandes exécutées

```powershell
git checkout -b test/super-admin
$env:PRIME_FLEET_CONFIG = 'c:\laragon\www\prime-fleet\tests\support\config-test.php'
php scripts/migrate.php --name=prime_fleet_test
node scripts/tests-complets.mjs                      # passe initiale (25 suites : 4/25 OK)
php tests/IaBasculeTest.php                          # relance seule (ÉCHEC)
node scripts/tests-complets.mjs breakpoints          # relance seule (ÉCHEC)
# Vérifications comparatives en worktree temporaire (détachés puis supprimés) :
#   - main (086b014) : AuthTest.php (24/24 OK), IaBasculeTest.php (35/35 OK), breakpoints.test.mjs (OK)
#   - ce7f3be (PR #70, parent de docs/super-admin) : AuthTest.php (19/24 ÉCHEC), IaBasculeTest.php (ÉCHEC), breakpoints.test.mjs (OK)
php tests/SuperAdminTest.php                         # 68/68 OK
php tests/SuperAdminStripeTest.php                   # 11/11 OK
node scripts/tests-complets.mjs super-admin          # 3/6 tests OK, 3 échecs (défauts UI)
node scripts/tests-complets.mjs                      # passe finale complète (28 suites : 6/28 OK)
```

## 2. Résultats de la passe complète finale (`6/28` OK)

| Suite | Type | Statut | Durée | Résumé exact |
|---|---|---|---|---|
| `SuperAdminTest.php` | PHP | **OK** | 16.1 s | `68/68 assertions réussies (0 échec(s)).` |
| `SuperAdminStripeTest.php` | PHP | **OK** | 4.1 s | `11/11 assertions réussies (0 échec(s)).` |
| `LecturePhotoTest.php` | PHP | **OK** | 9.2 s | `57/57 assertions réussies (0 échec(s)).` |
| `MigrationsTest.php` | PHP | **OK** | 9.2 s | `40/40 assertions réussies (0 échec(s)).` |
| `conseils-anomalie.test.mjs` | JS | **OK** | 1.2 s | `fail 0` |
| `lecture-photo.test.mjs` | JS | **OK** | 172.7 s | `fail 0` |
| `super-admin.test.mjs` | JS | **ÉCHEC** | 23.1 s | `fail 3` (3/6 tests en échec — voir § 3) |
| `breakpoints.test.mjs` | JS | **ÉCHEC** | 0.2 s | `fail 1` — régression super admin (voir § 3) |
| `AffectationsTest.php` | PHP | ÉCHEC | 4.4 s | `1/19` — préexistant (`auth.signup` 200 `confirmation:true`) |
| `AuthTest.php` | PHP | ÉCHEC | 7.8 s | `19/24` — préexistant (`ce7f3be` : `19/24` ; `main` : `24/24`) |
| `CloisonnementPhase2Test.php` | PHP | ÉCHEC | 2.5 s | `0/27` — préexistant (`auth.signup`) |
| `CloisonnementTest.php` | PHP | ÉCHEC | 1.8 s | `0/17` — préexistant (`auth.signup`) |
| `CoutsTest.php` | PHP | ÉCHEC | 85.1 s | `2/74` — préexistant (`auth.signup`) |
| `DocumentsTest.php` | PHP | ÉCHEC | 6.5 s | `5/34` — préexistant (`auth.signup`) |
| `EcheancesTest.php` | PHP | ÉCHEC | 3.8 s | `3/40` — préexistant (`auth.signup`) |
| `EquipeTest.php` | PHP | ÉCHEC | 2.5 s | `3/20` — préexistant (`auth.signup`) |
| `IaBasculeTest.php` | PHP | ÉCHEC | 24.8 s | `Undefined array key "statut"` — préexistant (`ce7f3be` : même erreur ; `main` : `35/35`) |
| `MotDePasseTest.php` | PHP | ÉCHEC | 2.0 s | `Undefined array key "data"` — préexistant (`auth.signup`) |
| `PermissionsTest.php` | PHP | ÉCHEC | 2.8 s | `18/45` — préexistant (`auth.signup`) |
| `SessionsTest.php` | PHP | ÉCHEC | 1.5 s | `tests/SessionsTest.php:79` FK violation — préexistant (`auth.signup`) |
| `VehiculesTest.php` | PHP | ÉCHEC | 2.5 s | `0/22` — préexistant (`auth.signup`) |
| `animations.test.mjs` | JS | ÉCHEC | 1.9 s | `200 !== 201` sur `auth.signup` — préexistant |
| `deconnexion-releve.test.mjs` | JS | ÉCHEC | 3.8 s | `fail 2`, `200 !== 201` sur `auth.signup` — préexistant |
| `dock-fenetres.test.mjs` | JS | ÉCHEC | 2.3 s | `vehicules.create : UNAUTHENTICATED` — préexistant |
| `pwa.test.mjs` | JS | ÉCHEC | 47.7 s | `fail 3`, timeout `.pf-dockm:visible` — préexistant |
| `recette-phase-2.test.mjs` | JS | ÉCHEC | 2.4 s | `200 !== 201` sur `auth.signup` — préexistant |
| `recette-phase-3.test.mjs` | JS | ÉCHEC | 2.3 s | `200 !== 201` sur `auth.signup` — préexistant |
| `recette-phase-4.test.mjs` | JS | ÉCHEC | 2.4 s | `200 !== 201` sur `auth.signup` — préexistant |

> Cause des 20 échecs préexistants : depuis le commit `376392b` (`feat(auth): confirmer l'adresse e-mail à l'inscription et durcir l'accès aux comptes`, PR #65, antérieur à `docs/super-admin`), `auth.signup` renvoie `200 {"ok":true,"data":{"confirmation":true}}` au lieu de `201` avec session ouverte. Les anciennes suites PHP/JS n'ont pas été mises à jour lors de ce changement. `main` (`086b014`) précède la PR #65, ce qui explique pourquoi `AuthTest.php` et `IaBasculeTest.php` y passaient encore.

## 3. Messages d'échec exacts (liés au super admin)

### `tests/breakpoints.test.mjs`
```text
AssertionError [ERR_ASSERTION]: admin.css : @media (max-width: 820px) doit valoir 999px
820 !== 999
    at tests/breakpoints.test.mjs:25:14
```
Note : `breakpoints.test.mjs` passe sur `main` (`086b014`) ET sur `ce7f3be` (PR #70). C'est une régression introduite par `public/assets/css/admin.css:1090`.

### `tests/super-admin.test.mjs`
1. **Menu « Actions » coupé sur la dernière ligne** (onglet Comptes, écran 358) :
   ```text
   AssertionError [ERR_ASSERTION]: [dernière ligne] menu Actions rogné par un ancêtre : ad-table-wrap (menu bottom=828 > conteneur bottom=628, right=1379 > 1397) ; ad-card (menu bottom=828 > conteneur bottom=629, right=1379 > 1398)
   ```
2. **Bandeau et cadres collés sur la fiche entreprise** (écrans 342 / 346) :
   ```text
   AssertionError [ERR_ASSERTION]: Cadres ou bandeau collés sur la fiche 346 : bandeau→1er cadre: 0 px (< 12 px) ; cadre 2→cadre 3: 0 px (< 12 px)
   ```
3. **Débordement horizontal en mobile 390×844** (écran 341) :
   ```text
   AssertionError [ERR_ASSERTION]: Débordements horizontaux mobile : 341-mobile-liste-des-entreprises (33 px)
   ```

## 4. Défauts relevés, classés par gravité

### Bloquant
- Aucun défaut bloquant fonctionnel ou de sécurité trouvé par `SuperAdminTest.php` (68/68 OK) ni `SuperAdminStripeTest.php` (11/11 OK).

### Gênant
1. **Menu « Actions » coupé de 200 px sur la dernière ligne** — `public/assets/css/admin.css:570` (`.ad-table-wrap { overflow-x: auto; }` force `overflow-y: auto`) et `public/assets/css/admin.css:996` (`.ad-menu { position: absolute; top: calc(100% + 6px); }`). Les actions du bas (Désactiver, Supprimer) deviennent inaccessibles sans scroller dans le tableau.
2. **Cadres et bandeau collés (0 px) sur la fiche entreprise (342 / 346 / 347)** — `public/assets/js/admin/screens/entreprise-fiche.js:234` (`clear(container, bandeaux, el('div', { class: 'ad-two-col' }, ...), carteGestion)` sans conteneur vertical avec `gap: 16px` ni marge basse sur `.ad-alert` / `.ad-two-col`).
3. **Débordement horizontal mobile (+33 px) sur la liste des entreprises (341)** — `public/assets/css/admin.css:720` (`.ad-toolbar`) et `public/assets/css/admin.css:772` (`.ad-toolbar-right`) : en `390×844`, la recherche et le sélecteur « Tous les paiements » dépassent à droite.
4. **Régression sur `tests/breakpoints.test.mjs`** — `public/assets/css/admin.css:1090` utilise `@media (max-width: 820px)` au lieu de `@media (max-width: 999px)` (variable `--pf-bp-mobile-max`).

### Mineur
5. **Sélecteur « Toutes les années » trop large sur le registre des virements (357)** — `public/assets/css/admin.css:727` : en `1440×900`, le `<select>` s'étire sur toute la largeur restante de la ligne.
6. **Libellé de mois abrégé sur le tableau de bord (340)** — l'indicateur « depuis Nov. » est abrégé alors que la capture de référence `340-tableau-de-bord.png` affiche « depuis novembre ».
7. **20 suites existantes cassées avant le super admin** — les anciens tests s'attendent à `auth.signup` -> `201` avec session ouverte (comportement d'avant le commit `376392b` / PR #65).

## 5. Écarts constatés avec `docs/super-admin/captures/`

Captures produites dans `docs/captures/super-admin/` (non commitées) et comparées aux références de `docs/super-admin/captures/` :
- **342 / 346 (fiche aperçu et paiement refusé)** : absence d'espace vertical (`0 px` au lieu de `~16 px`) entre le bandeau jaune, la grille `Forfait`/`Coordonnées` et la carte `Gérer l'entreprise`.
- **358 (menu Actions sur un compte)** : le menu est rogné par `.ad-table-wrap` et `.ad-card` sur les lignes du bas, contrairement à la maquette où il se superpose proprement au bas du tableau.
- **357 (registre des virements)** : `<select>` « Toutes les années » étiré sur toute la largeur restante.
- **340 (tableau de bord)** : mois abrégé (« Nov. » vs « novembre »). Note : dans la fixture de test, `119000` (montant annuel) avait été inséré dans `revenus_mensuels`, ce qui crée une différence artificielle entre le graphique (`1 190 €`) et le KPI MRR (`99,17 € = 1 190 € / 12`) — pas un bug applicatif confirmé.
- **341 (mobile 390×844)** : débordement de `33 px` du filtre paiement et navigation haute rognée (`Vi...`).
- **365 (consultation seule ordinateur et téléphone)** : barre `.pf-consult-bar` visible, lisible, sans recouvrement, retour fonctionnel par « Quitter ».

## 6. Ce qui n'a pas été testé

- Appels réels à l'API Stripe et envois réels d'e-mails SMTP (simulé par faux serveur local / pilote `log`).
- Capture de l'écran `362-lien-envoye.png` (toast éphémère après envoi effectif du lien mot de passe).
- Comportement sous forte charge / concurrence réelle sur `/admin/` (non couvert par `php -S` sous Windows).
- Comparaison visuelle pixel à pixel de la totalité des 31 modales secondaires (`348`–`356`, `359`–`364`, `368`–`370`) : elles ont toutes été ouvertes, capturées et vérifiées sans erreur console/CSP ni débordement en `1440×900`, mais seules les captures principales (`340`, `341`, `342`, `346`, `357`, `358`, `365`, `366`, `341-mobile`) ont été inspectées visuellement côte à côte.
- Vérification des 20 suites préexistantes après adaptation à la confirmation d'e-mail (`auth.signup` `200 confirmation:true`) : hors périmètre de cette phase sans modification de code.

## 7. Suite du 28 décembre 2026 : tout corrigé (branche `fix/admin-affichage`)

Les 28 suites passent : 17 PHP et 11 navigateur. Elles ont été lancées par groupes, sur des copies du dépôt et des bases jetables, pas en une seule passe.

### Affichage de `/admin/`
- Menu « Actions » entier sur toutes les lignes ; il s'ouvre vers le haut s'il manque de place.
- Fiche : espaces entre bandeau et cadres, grande pastille, onglets gris, SIRET avec espaces, « Client depuis » et « Dernière connexion » comme la maquette.
- Listes : filtre d'état en un seul bloc, colonne « Comptes » à droite, dates « 17 janv. 2027 », jauges bleues.
- Virements : liste des années à sa taille, pastilles des entreprises, périodes « Année 2027 ».
- Tableau de bord : « depuis novembre ». Téléphone : plus de débordement sur la liste des entreprises.

### Tests adaptés, et pourquoi
| Suite | Changement voulu de l'application |
|---|---|
| Toutes celles qui créent un compte | L'inscription demande de confirmer l'e-mail : les outils de test confirment l'adresse puis se connectent |
| `breakpoints` | `admin.css` a son seuil de 820 px (`docs/super-admin/PROMPT.md`) : ce n'était pas une régression |
| `CloisonnementTest` | E-mail déjà pris : même réponse qu'une inscription, sans session ni entreprise créée |
| `EquipeTest` | Un gestionnaire ne réinitialise plus le mot de passe d'un autre gestionnaire (403) |
| `DocumentsTest` | Fichier refusé : code `INVALID_FILE` |
| `AffectationsTest` | Les prénoms avec un chiffre sont refusés : le jeu d'essai n'en contient plus |
| `deconnexion-releve`, `recette-phase-2` | Écrans 325, 327 et 330 de la lecture par photo, et message « La date ne peut pas être dans le futur. » |
| `super-admin` | Le contrôle du menu vérifie que chaque choix est visible et cliquable ; il échoue toujours sur l'ancien code |
