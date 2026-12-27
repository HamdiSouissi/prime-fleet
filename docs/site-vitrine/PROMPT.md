# Prompt : réaliser le site vitrine Prime Fleet

Tu réalises le site vitrine de Prime Fleet. Le design est validé. Ton travail : le reproduire à l'identique, en faire un vrai site PHP, sans rien inventer.

## Avant de commencer
1. Lis en entier `C:\laragon\www\prime-fleet\docs\site-vitrine\GUIDE.md`.
2. Ouvre `C:\laragon\www\prime-fleet\docs\site-vitrine\demo\index.html` dans le navigateur, sur ordinateur puis en 390 px, et parcours toute la page. Lis ensuite `demo/index.html`, `demo/site.css` et `demo/site.js`.
3. Regarde les captures de `docs\site-vitrine\captures\`.

## Règles absolues
- Le site est un **nouveau projet** : `C:\laragon\www\prime-fleet-website`, avec son propre dépôt Git local. Si ce dossier existe déjà et n'est pas vide, arrête-toi et demande.
- Tu ne modifies **rien** dans `C:\laragon\www\prime-fleet`. Tu y lis seulement `docs/site-vitrine/`, `docs/STRIPE.md` et `public/assets/icons/`. N'ouvre jamais `config/config.php`, `storage/`, `vendor/`, `node_modules/`, un `.zip` ou un `.log`.
- Reproduction 100 % à l'identique : aucun bloc, texte, couleur, icône, animation, chiffre, avis client ou logo de client ajouté, retiré ou reformulé.
- `demo/site.css`, `demo/site.js`, `demo/img/` et `demo/fonts/` sont repris tels quels. Ne les réécris pas « en mieux ». Seules adaptations permises : les chemins des fichiers et ce que demande ce prompt.
- PHP 8.3 natif, `declare(strict_types=1);` et types partout. Aucun framework, Composer, npm, bundler ni base de données.
- Aucun appel externe, aucun cookie, aucune mesure d'audience, aucun secret dans le code.
- Aucun attribut `style=""`, aucun script ou style dans le HTML, aucun `innerHTML`.
- Commentaires et interface en français.
- Aucun test automatisé à écrire. Contrôles permis : `php -l` et le navigateur.
- Doute sur une règle métier, un prix ou un texte : pose UNE question courte, ne devine pas. Pour le reste, avance sans t'arrêter.

## Structure
```
prime-fleet-website/
  public/                 seul dossier servi
    index.php             point d'entrée unique
    .htaccess             réécriture vers index.php, HTTPS en production, cache, compression
    assets/css/site.css   assets/js/site.js   assets/img/   assets/fonts/   assets/icons/
  src/                    configuration, routeur, rendu, échappement
  partials/               tete.php, en-tete.php, appel-final.php, pied.php
  partials/blocs/         hero, journee, rappels, mobile, conducteurs, amendes, tarifs, questions
  pages/                  accueil, mentions-legales, conditions-de-vente, donnees-personnelles, erreur-404
  donnees/                forfaits.php, questions.php
  config/config.example.php
  docs/MISE-EN-LIGNE.md
  README.md  .gitignore
```
`config/config.php` est ignoré par Git. S'il manque, le site fonctionne avec les valeurs de l'exemple. Clés : `site_url`, `app_url`, `essai_url`, `contact_email`, `indexable` (`false` par défaut), `editeur` (informations du guide, section 6). En local : `site_url` = `http://prime-fleet-website.test`, `app_url` et `essai_url` = `http://prime-fleet.test/`.

Avec Laragon, la racine du site doit être `public/`. Ajoute aussi à la racine un `.htaccess` qui renvoie vers `public/` et interdit l'accès aux autres dossiers.

## Lots, dans l'ordre
Un lot = une branche (`feature/...`) et des commits Conventional Commits en français. Fusionne chaque lot dans `main` en local, sans jamais pousser : c'est Hamdi qui décidera du dépôt distant.

**Lot 1. Socle.** Structure, configuration, routeur (`/`, les 3 pages légales, 404 avec le bon code), fonction d'échappement utilisée partout, en-têtes de sécurité : CSP `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. HSTS en production seulement.

**Lot 2. Page d'accueil.** Découpe `demo/index.html` en partials, dans l'ordre exact. Les prix viennent de `donnees/forfaits.php` et les questions de `donnees/questions.php` : un seul endroit à modifier. Vérifie que les prix sont ceux de `docs/STRIPE.md` ; en cas d'écart, arrête-toi et demande. Le premier affichage (12 véhicules, mensuel) est calculé par PHP avec les mêmes textes que `site.js`. Branche les liens selon la section 5 du guide.

**Lot 3. Pages légales et 404.** Section 6 du guide. N'invente aucun texte juridique : `[À COMPLÉTER]` là où l'information manque. La page 404 garde la même présentation, avec « Cette page n'existe pas. » et un bouton « Revenir à l'accueil ».

**Lot 4. Référencement et performances.** Titre, description et adresse canonique par page ; Open Graph et Twitter avec `img/partage.jpg` (1200 × 630) ; `robots.txt` et `sitemap.xml` produits par PHP ; favicons copiés de `prime-fleet/public/assets/icons/` (`favicon-16.png`, `favicon-32.png`, `apple-touch-icon-180.png`). `noindex` sur tout le site tant que `indexable` est `false`, et toujours sur une page contenant `[À COMPLÉTER]`. Images sous la ligne de flottaison en `loading="lazy"`, avec largeur et hauteur ; CSS et JS avec un numéro de version tiré de la date du fichier ; cache long sur les fichiers statiques.

**Lot 5. Contrôle et livraison.** Contrôle complet ci-dessous, corrections, puis `README.md` et `docs/MISE-EN-LIGNE.md` (IONOS : racine sur `public/`, PHP 8.3, configuration, HTTPS, passage à `indexable`, liste de ce que Hamdi doit fournir).

## Contrôle à faire dans le navigateur
Compare la démo et le site côte à côte à 1440, 1280, 1920, 1000, 768, 390 et 360 px.
- [ ] Hauteurs, coupures de titres, espacements et couleurs identiques ; aucun défilement horizontal.
- [ ] Hero : le capot s'ouvre, l'écran s'allume, le téléphone arrive, puis les 10 étapes s'enchaînent sans écran vide ni saut.
- [ ] Fil en direct, compteur, rappels (automatique puis au clic), six téléphones (automatique, pause au survol, arrêt au clic, flèches).
- [ ] Quatre boutons : chaque écran s'ouvre et se referme.
- [ ] Avis : lecture, « Désigner Pierre », « Relire l'avis ».
- [ ] Prix : 1, 5, 6, 15, 16 et 30 véhicules, en mensuel et en annuel. Repères : 12 en mensuel = 4,92 € ; 22 en annuel = 3,75 €.
- [ ] Questions : « reseau » trouve « Ça marche sans réseau ? » ; « zzz » affiche le message sans résultat.
- [ ] Menu mobile : ouverture, lien, Échap, toucher en dehors.
- [ ] Mouvement réduit : aucune animation, tout est visible. JavaScript coupé : tout est lisible.
- [ ] Parcours complet au clavier, contour toujours visible.
- [ ] Console sans erreur ni blocage CSP, aucun fichier en 404, aucun appel vers un autre domaine.
- [ ] `config/`, `src/`, `donnees/` et `.git/` inaccessibles depuis le navigateur.
- [ ] `php -l` sans erreur sur tous les fichiers.

## Rapport final
Écris `docs/RAPPORT.md` et donne-moi un résumé court : ce qui est fait par lot, le résultat de chaque ligne du contrôle, chaque écart avec la démo (même petit), et ce que Hamdi doit fournir. Ne déclare rien vérifié que tu n'as pas réellement vu.
