# Animations macOS et iPhone : guide de référence

Validé par Hamdi le 25 décembre 2026. Maquette : `demo-ordinateur.html` et `demo-telephone.html` (double-clic pour ouvrir, choisir « 8 fois plus lent » pour comparer). Images clés : `images/`. Moteur prêt à l'emploi : `mouvement.js`.

En cas d'écart, l'ordre est : 1) démonstration, 2) ce guide, 3) images, 4) `docs/DESIGN-MACOS.md` § 12.

## 1. Règles

1. **Chaque élément part d'un endroit et y retourne** : icône du Dock, widget, ligne, bouton.
2. **Rien ne s'étire.** La forme grandit, le contenu garde ses proportions (une seule échelle, le surplus est rogné).
3. **Tout s'interrompt.** Un clic pendant un mouvement repart de la position et de la vitesse exactes. Aucun clic n'est bloqué par une animation.
4. **Rien ne change au repos.** Avant et après le mouvement, l'écran est identique au pixel près à aujourd'hui : textes, tailles, couleurs, places, boutons.
5. **« Réduire les animations »** : fondu de 120 ms, sans déplacement ni changement d'échelle.

## 2. Réglages

Écrits une seule fois, dans `REGLAGES` de `mouvement.js`. Un ressort s'écrit [vivacité en ms, amorti].

| Mouvement | Ordinateur | Téléphone | Clé |
|---|---|---|---|
| Ouvrir une fenêtre, une page | 420 / 0,86 | 440 / 0,86 | `fenetreOuvrir`, `pageOuvrir` |
| Fermer une fenêtre | recul à 94 % et fondu, 200 ms | la page rentre dans son icône, 400 / 0,88 | `fenetreFermer`, `pageFermer` |
| Réduire, rouvrir | génie, 520 ms | sans objet | `fenetreGenie` |
| Coup de l'icône à l'arrivée du génie | 260 / 0,45 | sans objet | `iconeCoup` |
| Agrandir, revenir | 380 / 0,90 | sans objet | `fenetreAgrandir` |
| Ligne vers fiche, retour | sans objet | 420 / 0,88, retour 380 / 0,90 | `ligneOuvrir`, `ligneFermer` |
| Widget vers détail | 420 / 0,82 | 420 / 0,84 | `widgetOuvrir`, `widgetOuvrirM` |
| Détail vers widget | 360 / 0,84 | 360 / 0,86 ou vitesse du doigt | `widgetFermer`, `widgetFermerM` |
| Détail vers fenêtre ou page | 420 / 0,86 | 420 / 0,86 | `widgetEnFenetre`, `widgetEnPage` |
| Fenêtre ou page vers widget | 400 / 0,86 | 400 / 0,88 | `fenetreEnWidget`, `pageEnWidget` |
| Formulaire | 380 / 0,84, fermeture 340 / 0,90 | monte du bas 400 / 0,90, fermeture 340 / 1 | `formulaire…`, `feuille…` |
| Pop-up qui grandit ou se réduit | 340 / 0,88 | 360 / 0,86 | `formulaireHauteur`, `feuilleCran` |
| Alerte | de 90 à 100 %, 300 / 0,78, sortie 140 ms | de 112 à 100 %, 300 / 0,86, sortie 160 ms | `alerte`, `alerteM` |
| Menu, liste, calendrier | de 82 à 100 %, 300 / 0,78, sortie 140 ms | identique | `menu`, `bulleFermer` |
| Panneau « Changer de conducteur » | de 55 à 100 %, 300 / 0,78, sortie 140 ms | sans objet | `menu` |
| Recul de l'arrière-plan | formulaire : 98,2 % | page 93 %, feuille et détail 94 %, liste derrière une fiche 95 % | |

## 3. Fenêtres de l'ordinateur

| Geste | Mouvement |
|---|---|
| Ouvrir par le Dock, un menu, la recherche, un lien ou une notification | La fenêtre naît de l'icône de son application dans le Dock. L'icône reste en place. Son image s'efface dans le premier tiers. |
| Ouvrir par le détail d'un widget | Le détail continue de grandir jusqu'à la fenêtre. Le voile s'efface en 220 ms. |
| Ouvrir directement par un widget sans détail | La fenêtre naît du widget. |
| Pastille rouge, Échap | La fenêtre recule à 94 % et s'efface. Venue d'un widget encore visible, elle rentre dedans. Encore en train de s'ouvrir, elle repart d'où elle vient. |
| Pastille jaune | Effet génie actuel, puis petit coup de l'icône. |
| Icône d'une fenêtre réduite | Génie inverse actuel. |
| Pastille verte, double-clic sur la barre | Les bords s'écartent image par image, la mise en page suit. Rayon de 26 à 0. Retour : l'inverse. |

Images : `images/fenetre-*.webp`.

## 4. Widgets

- Le widget cliqué devient son détail. **Sa place reste vide** pendant que le détail est ouvert.
- Fermer (croix, voile, Échap, doigt) : le détail reprend la place du widget et se pose avec un léger rebond.
- Un bouton du détail qui ouvre une application (« Ouvrir Coûts »…) : le détail devient la fenêtre ou la page. Fermée, elle rentre dans le widget.
- Si cette fenêtre est déjà ouverte : le détail rentre dans son widget et la fenêtre passe devant.
- Tous les widgets sont concernés, gestionnaire et conducteur, ordinateur et téléphone, y compris ceux qui ouvrent une page ou une fenêtre sans détail.

Images : `images/widget-*.webp`, `images/tel-widget-*.webp`.

## 5. Pop-up de l'ordinateur

- **Formulaire et feuille** (`.pf-feuille`) : naissent du bouton ou de la ligne cliqué, y rentrent à la fermeture. Le texte d'un petit bouton ne grossit pas. L'arrière-plan recule à 98,2 %.
- **Ouvert depuis un menu** : naît du bouton qui a ouvert le menu.
- **Sans départ visible** (ouverture automatique, notification, clavier) : même apparition que l'alerte, de 90 à 100 %.
- **Champ qui se déplie** (« Note (facultatif) ») : le haut ne bouge pas, le bas descend, les boutons suivent. Second clic : le champ se replie s'il est vide.
- **Alerte** (`.pf-al`), **menu**, **liste**, **calendrier**, **recherche**, **centre de notifications** : § 2.
- **Photo en grand** : naît de la vignette, y retourne.

Images : `images/popup-*.webp`.

## 6. Téléphone

- **Onglet du Dock** : la page naît de son icône et passe sous le Dock. La page de derrière recule à 93 %.
- **Retour à l'accueil** : la page rentre dans son icône, l'accueil revient à 100 %.
- **D'un onglet à un autre** : la nouvelle page naît de son icône par-dessus l'ancienne.
- **Page intérieure** : naît de la ligne, de la tuile ou du bouton touché. Retour : elle rentre dedans. Sans départ visible : depuis l'icône de son application.
- **Feuille** (`.pf-feuille`, `.pf-actions-m`) : monte du bas, suit le doigt, se ferme au-delà de 120 px ou d'un geste de plus de 0,6 px/ms, sinon revient.
- **Détail de widget** : même mouvement que sur ordinateur, suit le doigt vers le bas, mêmes seuils.
- **Tirer vers le haut** : ouvre le champ « Note » quand il existe, en suivant le doigt. Sinon la feuille résiste (6 fois moins) et revient.

Images : `images/tel-*.webp`.

## 7. Ce qui ne change pas

Loupe du Dock, impulsion d'une fenêtre qui passe devant, loader complet et rapide, onglets et segments, squelettes de chargement, messages courts, bannières, entrée des widgets à la première ouverture, appui à 97 %, photo du ticket, plaque. Ces animations restent exactement comme aujourd'hui.

**Une seule animation disparaît** : le rebond de l'icône du Dock à l'ouverture, remplacé par l'icône qui devient la fenêtre.

## 8. Le moteur `mouvement.js`

À copier dans `public/assets/js/mouvement.js` **sans modifier ses calculs ni ses réglages**. Il est testé sous la CSP de l'application (`style-src 'self'`).

| Export | Rôle |
|---|---|
| `REGLAGES` | Toutes les valeurs |
| `Forme` | Un élément naît d'un autre et y retourne : fenêtre, page, détail, formulaire, photo |
| `Bulle` | Apparition sur place : alerte, menu, liste, panneau |
| `FeuilleBasse` | Feuille du téléphone |
| `glisser` | Geste du doigt |
| `Pli` | Champ replié |
| `changerHauteur` | Pop-up dont le contenu change de taille |
| `Cadre` | Agrandir et revenir |
| `coupIcone` | Coup de l'icône du Dock |
| `suivreDepart`, `noterDepart`, `depart`, `optionsDepart` | Élément d'où part le mouvement |

`Forme`, dans l'ordre : `new Forme(el, options)`, `partir(source, optionsDepart(source))`, `ouvrir(reglage)`, `fermer(reglage)`, `detruire()`. `source` peut être une fonction, pour retrouver un widget redessiné entre-temps. `el` doit déjà être dans la page, à sa place finale, avant `partir`.

CSS à ajouter dans `mac.css`, et rien d'autre que ce que le prompt demande :

```css
/* Le verre coûte cher : coupé seulement pendant le mouvement. */
.pf-en-mouvement .pf-glass, .pf-en-mouvement .pf-wd, .pf-en-mouvement .pf-cap { -webkit-backdrop-filter: none; backdrop-filter: none; }
```

## 9. Images clés

| Fichier | Geste |
|---|---|
| `images/fenetre-ouvrir.webp` | Ouvrir : L'icône du Dock devient la fenêtre. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/fenetre-agrandir.webp` | Agrandir : Les bords s'écartent, les textes restent nets. Instants : 40 ms, 90 ms, 150 ms, 240 ms, Arrivée |
| `images/fenetre-revenir.webp` | Revenir : Même mouvement en sens inverse. Instants : 40 ms, 90 ms, 150 ms, 240 ms, Arrivée |
| `images/fenetre-reduire.webp` | Réduire : Aspirée par le Dock, le bas d'abord. Instants : 100 ms, 200 ms, 300 ms, 400 ms, Arrivée |
| `images/fenetre-rouvrir.webp` | Rouvrir : Génie inverse. Instants : 60 ms, 160 ms, 260 ms, 380 ms, Arrivée |
| `images/fenetre-fermer.webp` | Fermer : Recul à 94 % et fondu. Instants : 60 ms, 110 ms, 150 ms, 180 ms, Arrivée |
| `images/widget-ouvrir.webp` | Ouvrir : Le widget devient son détail. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/widget-agrandir.webp` | Agrandir : Le détail devient la fenêtre Coûts. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/widget-reduire.webp` | Réduire : La fenêtre rentre dans le widget. Instants : 40 ms, 90 ms, 150 ms, 220 ms, Arrivée |
| `images/widget-fermer.webp` | Fermer : Le détail rentre dans le widget. Instants : 40 ms, 90 ms, 140 ms, 200 ms, Arrivée |
| `images/popup-ouvrir.webp` | Ouvrir : Le formulaire sort du bouton. Instants : 40 ms, 100 ms, 170 ms, 280 ms, Arrivée |
| `images/popup-agrandir.webp` | Agrandir : Le champ Note apparaît, le bas descend. Instants : 40 ms, 80 ms, 130 ms, 200 ms, Arrivée |
| `images/popup-reduire.webp` | Réduire : Le champ se replie. Instants : 40 ms, 80 ms, 130 ms, 200 ms, Arrivée |
| `images/popup-fermer.webp` | Fermer : Il rentre dans le bouton. Instants : 40 ms, 90 ms, 140 ms, 200 ms, Arrivée |
| `images/popup-alerte.webp` | Alerte : De 90 à 100 %. Instants : 20 ms, 50 ms, 90 ms, 150 ms, Arrivée |
| `images/tel-page-ouvrir.webp` | Téléphone, Ouvrir : L'icône grandit jusqu'au plein écran. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/tel-page-fiche.webp` | Téléphone, Ouvrir une fiche : La ligne devient la fiche. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/tel-page-revenir.webp` | Téléphone, Revenir : La fiche rentre dans sa ligne. Instants : 40 ms, 90 ms, 150 ms, 220 ms, Arrivée |
| `images/tel-page-fermer.webp` | Téléphone, Fermer : La page rentre dans l'icône. Instants : 40 ms, 90 ms, 140 ms, 200 ms, Arrivée |
| `images/tel-widget-ouvrir.webp` | Téléphone, Ouvrir : Le widget devient son détail. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/tel-widget-agrandir.webp` | Téléphone, Agrandir : Le détail devient la page Coûts. Instants : 40 ms, 100 ms, 180 ms, 300 ms, Arrivée |
| `images/tel-widget-reduire.webp` | Téléphone, Réduire : La page rentre dans le widget. Instants : 40 ms, 90 ms, 150 ms, 220 ms, Arrivée |
| `images/tel-widget-fermer.webp` | Téléphone, Fermer : Bouton ou glissement vers le bas. Instants : 40 ms, 90 ms, 140 ms, 200 ms, Arrivée |
| `images/tel-popup-ouvrir.webp` | Téléphone, Ouvrir : La feuille monte du bas. Instants : 50 ms, 100 ms, 170 ms, 280 ms, Arrivée |
| `images/tel-popup-agrandir.webp` | Téléphone, Agrandir : Poignée tirée vers le haut. Instants : 40 ms, 80 ms, 130 ms, 200 ms, Arrivée |
| `images/tel-popup-fermer.webp` | Téléphone, Fermer : La feuille redescend. Instants : 50 ms, 100 ms, 150 ms, 220 ms, Arrivée |
| `images/tel-popup-alerte.webp` | Téléphone, Alerte : De 112 à 100 %. Instants : 20 ms, 50 ms, 90 ms, 150 ms, Arrivée |
