# Prime Fleet : appliquer les animations validées, prompt de réalisation

Tu appliques à toute l'application Prime Fleet (`C:\laragon\www\prime-fleet`) les animations d'ouverture, de fermeture, de réduction et d'agrandissement validées par Hamdi. **Tu ne changes que le mouvement.** À l'arrêt, chaque écran reste identique au pixel près.

## 1. Lecture obligatoire, dans cet ordre

1. `AGENTS.md`
2. `docs/animations-macos/GUIDE.md`, en entier
3. `docs/animations-macos/mouvement.js`, en entier
4. `docs/animations-macos/demo-ordinateur.html` et `demo-telephone.html`, ouverts dans le navigateur : joue chaque bouton à vraie vitesse puis « 8 fois plus lent »
5. Les images de `docs/animations-macos/images/`
6. Le code actuel : `window-manager.js`, `bureau.js`, `poche.js`, `animations.js`, et dans `ui.js` les parties « Couches » et « Feuilles et alertes »

## 2. Interdits

- Aucun écran, texte, bouton, icône, couleur, ombre, taille, espacement ou comportement nouveau. Rien de supprimé, sauf ce que le § 4 cite.
- Aucune autre animation que celles du guide. Aucune durée ni courbe hors de `REGLAGES`.
- Ne modifie pas les calculs de `mouvement.js`. Un défaut dedans : corrige-le au minimum et signale-le.
- Ni API, ni SQL, ni règle métier, ni droits, ni CSP, ni bibliothèque. Aucun attribut `style` dans le HTML : seulement `element.style`.
- Une animation ne retarde jamais une action : enregistrement, navigation, `onFermer`, focus et fermeture logique ont lieu tout de suite, comme aujourd'hui. Seul le retrait de l'élément attend la fin du mouvement.
- Un cas n'est décrit nulle part : applique le mouvement du même type d'élément (fenêtre, widget, formulaire, alerte, menu, page, feuille) et note-le dans le rapport. S'il n'entre dans aucun type, laisse-le comme aujourd'hui et note-le. N'invente rien.

## 3. Préparation

1. `git status`. Seuls `docs/animations-macos/` et `docs/DESIGN-MACOS.md` peuvent être nouveaux ou modifiés. Autre chose : arrête-toi et demande.
2. Crée `feature/animations-macos` depuis `feature/design-macos` si elle n'est pas fusionnée dans `main`, sinon depuis `main` à jour.
3. Premier commit : `docs: ajoute les animations macOS et iPhone validées`.
4. Prends une capture de chaque application, détail, formulaire, alerte, menu et page, en 1440 × 900 et 390 × 844. Elles servent à prouver que rien n'a changé à l'arrêt.

## 4. Travail, étape par étape

Un commit par étape. Après chaque étape, l'application marche.

### Étape 1 : le moteur

1. Copie `docs/animations-macos/mouvement.js` vers `public/assets/js/mouvement.js`. Ajoute-le à la liste de `public/sw.js`.
2. Ajoute à `mac.css` la règle `.pf-en-mouvement` du guide § 8.
3. Appelle `suivreDepart()` une seule fois, au démarrage, dans `app.js`.

### Étape 2 : les fenêtres (`window-manager.js`, `bureau.js`)

1. **Une `Forme` par fenêtre**, créée dans `open` après `placer(inst)` et `appDef.render`, avec `rayon: 26` et `ombre` égale à la partie extérieure de l'ombre de `.pf-win` : `0 0 0 .5px rgba(8,16,36,.22),0 30px 80px rgba(10,24,54,.32),0 6px 18px rgba(10,24,54,.12)`. `detruire()` dans `finaliserFermeture`.
2. **Ouvrir** : `partir(source, …)` puis `ouvrir(REGLAGES.fenetreOuvrir)`. `source` est `options.depuis` s'il est donné, sinon l'icône du Dock (ajoute `getIcone(id)` à côté de `getOriginRect`, avec le même repli sur « accueil »). La fenêtre ne doit jamais apparaître à sa taille finale avant la première image : prépare le mouvement dans le même passage que l'ajout à la page.
3. **Nouvelles options de `aller(id, …)`** : `depuis` (élément de départ), `retour` (fonction qui retrouve le widget) et `reglage`. Elles ne font pas partie du but : retire-les de `but` comme `originRect`, qui disparaît.
4. **Fermer** : si `inst.retour?.()` est visible, `partir(inst.retour, …)` en gardant la position en cours, puis `fermer(REGLAGES.fenetreEnWidget)`. Sinon `fermerSurPlace()`. Fenêtre agrandie : `rayon` et `rayonBas` à 0 avant de fermer.
5. **Réduire et rouvrir** : garde `reduireVersDock` et `restaurerDepuisDock` tels quels. Avant de réduire, termine la `Forme` (`forme.r.poser(1)` puis `liberer()`). À l'arrivée d'une réduction non interrompue : `coupIcone(icone)`.
6. **Agrandir et revenir** : un `Cadre` par fenêtre. De la place normale `{ left, top, width, height }` à `{ left: 0, top: 32, width: largeur du bureau, height: hauteur du bureau − 32 }`. `is-maximized` contient des `!important` : retire la classe avant tout mouvement, remets-la seulement à l'arrivée d'un agrandissement, puis `placer(inst)`. À l'arrivée d'un retour, `placer(inst)` et retire le rayon en ligne. `inst.maximized` change tout de suite. Le `ResizeObserver` du bureau ignore une fenêtre dont le `Cadre` bouge. Une fenêtre en mouvement ne se déplace pas à la souris.
7. **Dock** : retire l'appel à `rebondIcone` à l'ouverture. Garde la loupe.
8. `focus`, ordre des fenêtres, `premierPlanFenetre`, `--pf-sous-dock`, Échap et `onStateChange` ne changent pas.

### Étape 3 : les pop-up (`ui.js`)

**`ouvrirVoile`** reçoit deux options : `depuis` (élément ou fonction) et `sorte` (`'detail'` pour un détail de widget). Le mouvement dépend du nœud :

| Nœud | Ordinateur | Téléphone |
|---|---|---|
| `.pf-al` | `Bulle`, `de: 0.9`, `REGLAGES.alerte` | `Bulle`, `de: 1.12`, `REGLAGES.alerteM`, sortie `alerteFermerM` |
| `.pf-feuille` | `Forme` depuis `depart(depuis)`, réglages `formulaire…` | `FeuilleBasse` |
| `.pf-feuille` avec `sorte: 'detail'` | `Forme` depuis le widget, réglages `widgetOuvrir` et `widgetFermer` | `Forme` depuis le widget, réglages `…M` |
| `.pf-visionneuse` | `Forme` depuis la vignette, réglages `formulaire…` | identique |
| `.pf-actions-m`, `.pf-ecran-plein` | sans objet | `FeuilleBasse` |

1. Calcule `depart(depuis)` **avant** de poser le voile. Aucun départ visible sur ordinateur : `Bulle` avec `de: 0.9`.
2. `rayon` et `rayonBas` viennent du style calculé du nœud. `ombre` est la partie extérieure de l'ombre de `.pf-feuille` : `0 0 0 .5px rgba(8,16,36,.3),0 40px 100px rgba(8,18,42,.42),0 8px 24px rgba(8,18,42,.16)`. Téléphone : `0 -10px 40px rgba(8,18,42,.3)`.
3. L'opacité de `.pf-dim` suit le mouvement (`voir`), à la place des deux `dim.animate`. Elle s'applique par `element.style.opacity`, par-dessus la couleur actuelle.
4. **Arrière-plan** : `transform: scale(1 − 0.018 × p)` sur `.pf-scene` pour un formulaire d'ordinateur, `scale(1 − 0.06 × p)` sur la page visible pour une feuille ou un détail de téléphone. Origine : 50 % et 46 % **de l'écran**, pas de la page qui défile. Pas de recul pour une alerte, un détail d'ordinateur, ou si un autre voile est déjà ouvert. Passe cet élément en `recule` à `Forme`. À zéro, retire la propriété.
5. **Fermeture** : la logique actuelle s'exécute tout de suite. Le voile reçoit `is-sortie` et `pointer-events: none`, puis disparaît à la fin. `fermer()` renvoie la promesse de fin, et accepte `{ immediat: true }`.
6. `is-sortie` ne compte plus comme ouvert : remplace partout `.pf-voile` par `.pf-voile:not(.is-sortie)` et `.pf-couche` par `.pf-couche:not(.is-sortie)` dans les recherches JavaScript (`ui.js`, `window-manager.js`, et les autres trouvées avec `rg`).
7. **Doigt** : remplace `glisserPourFermer` par `glisser`, avec les mêmes refus (champ de saisie, contenu déjà défilé). Vers le bas : `tirer`, puis fermeture au-delà de 120 px ou de 0,6 px/ms par `o.demander()`, avec la vitesse du geste ; sinon retour. Si `demander()` affiche « Quitter sans enregistrer ? », la feuille revient à sa place pendant la question.

**`poserCouche`** : `Bulle` avec `de: 0.82`. Origine : le centre de l'ancre, ramené dans la largeur du panneau ; en haut si le panneau est dessous, en bas s'il est dessus ; le point cliqué pour un clic droit. Nouvelle option `de` : `0.55` pour « Changer de conducteur » (`vehicules-feuilles.js`), `0.9` au centre pour la recherche. **`fermerCouche`** : sortie de 140 ms, retrait à la fin ; retrait immédiat si une autre couche s'ouvre. Changer de mois dans le calendrier ne rejoue rien.

**`ouvrirMenuListe`** : au choix d'une ligne, appelle `noterDepart(ancre)` avant l'action quand l'ancre est un élément. Le formulaire naît alors du bouton du menu, ou de la ligne du clic droit. Même chose pour `ouvrirActions`, avec l'élément qui a ouvert les actions.

**`ouvrirCentre`** (`notifications.js`) : `Bulle` avec `de: 0.82`, origine en haut à droite, voile qui suit, sortie 140 ms.

### Étape 4 : les widgets (`accueil-widgets.js`, `accueil.js`, `details.js`, `conducteur-accueil.js`, `conducteur-vehicule.js`)

1. Donne à chaque widget un attribut `data-widget` avec sa clé. C'est le seul attribut ajouté, invisible à l'écran.
2. `ouvrirDetail(cle, { …, depuis })` : passe `sorte: 'detail'` et `depuis: () => document.querySelector(…)` qui retrouve le widget **visible**, même redessiné. Même chose pour les détails du conducteur (« Mon véhicule », « Mes kilomètres »).
3. **Bouton du détail vers une application** (`vers`) : application fermée, appelle `aller(id, { …, depuis: feuille, retour, reglage: REGLAGES.widgetEnFenetre })` puis `voile.fermer({ immediat: true })`, le voile gris s'effaçant en 220 ms. Application déjà ouverte : ferme le détail dans son widget, puis `aller`.
4. `ouvrirAnomalie` depuis un détail : attends la fin de la fermeture, puis ouvre la feuille avec `depuis` égal au widget.
5. **Widget qui ouvre directement une fenêtre ou une page** : passe `depuis` et `retour` à `aller`.
6. `poser` dans `details.js` : si la feuille est ouverte et que rien ne bouge, passe le changement par `changerHauteur(n, …)` (`bas: true` sur téléphone). Si elle bouge encore, change le contenu directement : `Forme` suit seule.

### Étape 5 : les champs qui se déplient (`echeances-feuilles.js`)

1. « Note (facultatif) » de « Prendre rendez-vous » : le champ va dans un `Pli`. Le lien **reste visible**, comme dans la démonstration, avec `aria-expanded`. Premier clic : déplie et place le curseur. Second clic : replie, seulement si le champ est vide. Une note déjà enregistrée s'affiche dépliée, comme aujourd'hui.
2. Téléphone : tirer la feuille vers le haut déplie la note en suivant le doigt (`Pli.tirer`), tirer vers le bas la replie d'abord, puis tire la feuille.
3. Cherche avec `rg -n "hidden = false"` et `rg -n "remplir\(" public/assets/js/screens` les autres pop-up dont la hauteur change à cause d'un clic de l'utilisateur ou de données qui arrivent (lecture d'une facture, choix d'une période…). Enveloppe ces changements dans `changerHauteur`. N'y touche pas pour un message d'erreur sous un champ.

### Étape 6 : les pages du téléphone (`poche.js`)

1. **Cadre** : chaque `main.pf-page` vit en permanence dans un `div.pf-page-cadre`. Ne déplace jamais une page d'un parent à un autre : la caméra et les champs perdraient leur état.

```css
.pf-page-cadre.is-vol { position: fixed; inset: 0; overflow: hidden; z-index: 1; background: #8FB4DE url("/assets/icons/fond-mobile.svg") center / cover no-repeat; }
.pf-page-cadre.is-dessous { position: fixed; inset: 0; overflow: hidden; z-index: 0; }
```

   Pendant le vol, la page garde sa position de défilement par un décalage vers le haut. Corrige le sélecteur `.pf-poche:has(.pf-page-pleine:last-child)` en `.pf-poche:has(.pf-page-cadre:last-child > .pf-page-pleine)`. Vérifie tout autre sélecteur qui suppose que `.pf-page` est enfant direct de `.pf-pages`.
2. **Onglet** : `Forme` sur le cadre, `rayon: 0`, depuis l'icône du Dock, `pageOuvrir`. L'ancienne page reste dessous (`is-dessous`) et recule à 93 %, puis elle est détruite à l'arrivée. Toucher l'onglet déjà ouvert garde le comportement actuel.
3. **Retour à l'accueil par le Dock** : pose d'abord l'accueil dessous, puis la page rentre dans son icône avec `pageFermer`, et l'accueil revient de 93 à 100 %.
4. **`pousser`** : `Forme` depuis `depart()`, `ligneOuvrir`. La page de dessous recule à 95 %. Garde la source dans la page empilée. Sans départ visible : icône de l'application en cours, `pageOuvrir`.
5. **`retour`** : la page rentre dans sa source avec `ligneFermer`. Source absente ou hors de l'écran : dans l'icône de l'application. Remets la position de défilement avant de mesurer la source.
6. **Page venue d'un widget** : `depuis` et `retour` comme à l'étape 4, réglages `widgetEnPage` et `pageEnWidget`.
7. **Enchaînements** : une nouvelle page pendant un mouvement termine d'abord celui-ci tout de suite. `retour()` renvoie une promesse. Les deux `setTimeout(…, 420)` après `ctx.retour()` (`sinistres.js`, `couts.js`) attendent cette promesse.
8. Le Dock reste au-dessus des pages, sans bouger. Retire `rebondIcone(b, { mobile: true })`.
9. À l'arrivée, le cadre redevient normal : plus aucun style en ligne, défilement de la fenêtre comme aujourd'hui.

### Étape 7 : nettoyage

Retire de `animations.js` les fonctions que plus rien n'utilise, après une recherche qui le prouve : `ouvrirDepuisRect`, `fermerVersRect` si le génie ne s'en sert plus en mouvement réduit, `fermerFenetre`, `agrandirFenetre`, `ouvrirFeuille`, `fermerFeuille`, `ouvrirMenu`, `transitionPageMobile`, `rebondIcone`. Garde les autres. Augmente `$assetVersion` et la version de `sw.js`.

## 5. Inventaire à cocher

Recopie ce tableau dans `docs/animations-macos/RAPPORT.md` et remplis-le, un essai réel par ligne : ouvert, fermé, interrompu, identique à l'arrêt.

| Famille | À vérifier |
|---|---|
| Fenêtres | Accueil, Véhicules, Conducteurs, Échéances, Coûts, Factures, Sinistres et amendes, Réglages ; côté conducteur : Accueil, Mon véhicule, Historique, Réglages. Pour chacune : ouvrir, fermer, réduire, rouvrir, agrandir, revenir |
| Widgets du gestionnaire | Flotte, Conducteurs, Coût réel, Rendez-vous, Kilomètres, Factures, Activité, Anomalies, Amendes, Sans relevé, Abonnement, sur ordinateur et téléphone |
| Widgets du conducteur | Mon véhicule, Mes kilomètres, Dernier plein et les autres tuiles |
| Formulaires | Véhicules : nouveau, modifier, affecter. Conducteurs : nouveau, modifier, qualification, désignation, véhicule, mot de passe. Échéances : rendez-vous, nouvelle, fait, reporter. Coûts : dépense, facture, lecture, corriger, refuser, détail, exporter. Sinistres et amendes : tous. Documents : ajouter, aperçu. Anomalies : répondre, régler, détail. Abonnement : récapitulatif, résilier. Conducteur : kilométrage, plein, facture, anomalie, sinistre, amende |
| Alertes | Tous les appels de `confirmer`, « Quitter sans enregistrer ? », essai terminé, envoi réussi |
| Menus et panneaux | Barre de menus, Ajouter, clic droit véhicule et conducteur, jour du calendrier, listes, calendriers, « Changer de conducteur », recherche, centre de notifications |
| Téléphone | Chaque onglet, Plus, chaque page intérieure, actions du bas, choix du bas, photo, appareil photo, installation |

Complète avec `rg -n "ouvrirVoile\(|confirmer\(|ouvrirActions\(|ouvrirChoixBas\(|poserCouche\(|ouvrirMenuListe\(|ouvrirListe\(|ouvrirCalendrier\(|pousser\(|ouvrirDetail\(" public/assets/js` : chaque appel doit être dans le tableau.

## 6. Contrôle

1. **Comparaison** : mets la démonstration et l'application côte à côte. Compare à 40, 100, 180 et 300 ms avec les images clés. Pour ralentir l'application : panneau « Animations » de Chrome ne suffit pas, car le moteur utilise `requestAnimationFrame` ; ajoute en local, sans le commiter, un diviseur du temps dans `battre`.
2. **Aucun saut** : enregistre le rectangle visible à chaque image pour une fenêtre, un détail, un formulaire et une page. L'ombre et l'élément ont le même rectangle à 1 px près, et le dernier pas fait moins de 1 px.
3. **Interruption** : rouvre pendant une fermeture, ferme pendant une ouverture, réduis pendant une ouverture, change d'onglet pendant une ouverture. Aucun saut, aucun élément resté caché, aucun calque resté dans la page.
4. **À l'arrêt** : compare avec les captures du § 3. Aucune différence. Aucun `transform`, `clip-path`, `opacity`, `visibility`, `scale` ni `will-change` en ligne ne reste sur un élément au repos.
5. **Clavier et lecteur d'écran** : focus rendu au même élément qu'aujourd'hui, Tab, Échap, Entrée, `aria-hidden` sur les copies.
6. **Fluidité** : profil de performance sur une fenêtre Véhicules pleine et un téléphone ralenti 4 fois. Aucune tâche de plus de 50 ms pendant le mouvement, après la première image. Sinon, explique ce qui coûte dans le rapport.
7. **Tailles** : 1280 × 800, 1440 × 900, 1920 × 1080, 360 × 740, 390 × 844, 768 × 1024. Aucune erreur de console, y compris de CSP.
8. **« Réduire les animations »** : seulement des fondus de 120 ms.
9. **Tests**, seulement quand tout le reste est fini : adapte ceux qui attendaient un retrait immédiat, ajoute `tests/animations.test.mjs` (ouvrir, fermer, interrompre, agrandir, détail vers fenêtre et retour, page et retour, mouvement réduit, aucun style resté en ligne), puis lance la passe complète. N'affaiblis aucune vérification existante.

## 7. Fin

Commits en français. Aucune fusion dans `main`, aucun `push --force`. Réponds avec, et rien d'autre :

- l'inventaire : nombre de lignes conformes, avec écart, non vérifiées ;
- les cas non décrits et le mouvement appliqué ;
- le résultat des tests ;
- la commande de push ;
- ce qu'Hamdi doit ouvrir pour vérifier, étape par étape.

Ne dis jamais qu'un mouvement est conforme sans l'avoir comparé à la démonstration.
