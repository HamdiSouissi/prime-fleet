# Animations et grille de widgets — Prime Fleet (validé le 20/12/2026)

Référence jouable : onglets « Accueil v2 » et « Fenêtres de détail des widgets » de `docs/maquettes/source/maquettes.html` (ouvrir par un serveur web local). Écrans : section « Accueil v2 » de `DESIGN-ECRANS.md` (H1-H3, HM1-HM3, W1-W13, WM1-WM3).

## 1. Grille de widgets (ordinateur)

- Bureau de référence 1440 × 900. Fenêtre « Aujourd'hui » : x 28, y 46, 640 × 722 (conducteur : 640 × 592).
- Grille à droite : départ x 692, y 46 ; 4 colonnes de 170 px ; écart 14 px ; rangées de 170 px (conducteur : 188 px, pour finir à la même hauteur que sa fenêtre). Le bas de la grille tombe exactement sur le bas de la fenêtre.
- Trois tailles : petit 1 × 1 (170 × 170), moyen 2 × 1 (354 × 170), grand 2 × 2 (354 × 354). Rayon 22 px, verre dépoli comme les fenêtres, padding 12 × 14 px.
- En-tête de widget : pastille de couleur 20 × 20 (rayon 6) avec l'icône, titre 12 px 600 `#3A3A3C`, lien facultatif à droite.
- Placement gestionnaire (colonne, rangée) : Flotte (1,1) ; Conducteurs (2,1) ; Coût réel du mois (3-4,1) ; Rendez-vous pris (1-2,2) ; Kilomètres du mois (3,2) ; Factures à vérifier (4,2) ; Activité des conducteurs (1-2,3-4) ; Anomalies (3,3) ; Amendes et sinistres (4,3) ; Kilométrage non saisi (3,4) ; Abonnement (4,4).
- Placement conducteur : À faire (1-2,1-2) ; Mon véhicule (3,1) ; Mes kilomètres (4,1) ; Dernier plein (3,2) ; Mes factures (4,2) ; Message du gestionnaire (1-2,3) ; Mes anomalies (3,3) ; Mes amendes (4,3).
- La grille est une vraie CSS Grid (`grid-template-columns: repeat(4, 170px)`, `grid-auto-rows: 170px`, `gap: 14px`, `grid-column/grid-row: span …`), jamais des positions absolues widget par widget.
- Écran plus étroit que 1440 px (jusqu'au seuil mobile `--pf-bp-mobile-max`) : la fenêtre garde sa largeur, la grille passe à 2 colonnes (les moyens et grands gardent 2 colonnes) et défile verticalement dans sa zone ; jamais de chevauchement ni de débordement horizontal.
- Widget sans donnée : jamais caché, jamais de chiffre inventé ; une phrase (« Aucune dépense ce mois-ci »…) et, si utile, le bouton qui le remplit (écran H2).

## 2. Mobile

- Haut de l'accueil inchangé (titre, phrase du jour, urgent). Puis les widgets en grille de 2 colonnes : petit = carré (≈ 173 px de côté sur 390 px de large), moyen = pleine largeur × 163 px, grand = pleine largeur × 338 px ; écart 12 px ; rayon 22 px.

## 3. Catalogue des animations — ordinateur

| Geste | Ce qui se passe | Durée / courbe |
|---|---|---|
| Dock · survol | L'icône sous la souris grossit ×1,6 ; les voisines suivent une courbe cosinus sur ~150 px (≈ ×1,35 puis ×1,12) ; base alignée en bas ; le dock s'élargit (marges) au lieu de se chevaucher. Nom de l'app au-dessus (fondu 120 ms). Seulement avec `(hover: hover) and (pointer: fine)`. | suit la souris (rAF) ; retour 200 ms `cubic-bezier(.2,.8,.2,1)` |
| Dock · clic | Rebond de l'icône (deux sauts, −22 px puis −9 px) quand elle ouvre une fenêtre qui n'était pas ouverte ; point dessous. | 620 ms |
| Fenêtre · ouverture | Part de l'icône du dock (position et petite taille), grandit jusqu'à sa place, opaque dès le premier tiers. | 380 ms `cubic-bezier(.2,.8,.2,1)` |
| Fenêtre · fermeture (rouge) | Réduction à 88 % + fondu. | 220 ms `cubic-bezier(.4,0,1,1)` |
| Fenêtre · réduction (jaune) | Effet génie de macOS : le bas est aspiré par l'icône du dock, les côtés se courbent en entonnoir, le haut suit. Mouvement inverse à la réouverture ; un clic pendant l'animation repart de la position en cours. | 520 ms |
| Fenêtre · agrandir (vert) | S'étire jusqu'au bureau, puis revient. | 260 ms |
| Fenêtre · premier plan | Passe devant, ombre plus marquée. | 150 ms |
| Feuille (formulaire) | Descend de la barre de titre, fond assombri en fondu ; remonte à la fermeture. | 240 ms / 180 ms |
| Segments et onglets | La pastille glisse vers l'onglet choisi ; contenu en fondu croisé. | 200 ms / 160 ms |
| Survol | Lignes : fond en fondu. Widgets : −2 px + ombre plus forte. Boutons : légèrement plus clairs. | 120 à 160 ms |
| Clic | Boutons, widgets, lignes, icônes : échelle 0,97. | 90 ms |
| Notifications | Glissent depuis la droite avec léger rebond ; sortent vers la droite. | 320 ms |
| Menus de la barre des menus | Fondu + échelle 0,98 → 1. | 120 ms |
| Ouverture de l'accueil | Widgets un par un (30 ms d'écart, translateY 8 px → 0, échelle .98 → 1), une seule fois par session (`sessionStorage`). | 320 ms |

## 4. Catalogue des animations — téléphone

| Geste | Ce qui se passe | Durée |
|---|---|---|
| Toucher | Boutons, lignes, widgets, icônes du dock : échelle 0,97 puis retour. Pas de grossissement du dock. | 90 ms |
| Changer d'espace (dock) | Contenu en fondu ; petit rebond de l'icône touchée. | 200 ms |
| Page suivante | Arrive par la droite, la précédente recule de 30 % vers la gauche ; inverse au retour. | 300 ms |
| Feuille | Monte du bas avec léger ressort `cubic-bezier(.32,.72,0,1)` ; fond en fondu ; redescend. | 320 ms / 220 ms |
| Message de confirmation | Descend du haut, reste 2,5 s, remonte. | 260 ms |

## 5. Fenêtres de détail des widgets

- Clic (ou Entrée / Espace au clavier) sur un widget : le widget **devient** la fenêtre. Technique FLIP : la fenêtre est placée à sa position finale (centrée ; grande 820 × 600 à y 120, moyenne 660 × 500 à y 150 sur 1440 × 900), puis on lui applique au départ `translate(dx, dy) scale(largeurWidget / largeurFenêtre, hauteurWidget / hauteurFenêtre)` et un rayon de 22 px, et on anime vers `transform: none` et un rayon de 16 px. Le contenu (barre de titre, corps, pied) est invisible pendant la première moitié puis apparaît en fondu (160 ms). Le widget d'origine passe à `opacity: 0` tant que la fenêtre est ouverte.
- Le bureau derrière : voile `rgba(40,40,60,.28)` + fenêtres et widgets à `filter: brightness(.8) saturate(.92)` (transition 300 ms). Pas de `backdrop-filter` sur le voile (rendu cassé dans un parent transformé).
- Ouverture : 360 ms `cubic-bezier(.2,.9,.25,1)`. Fermeture (bouton rouge, Échap, clic sur le voile) : contenu effacé, puis la fenêtre revient exactement au rectangle **actuel** du widget (recalculé à la fermeture), 280 ms `cubic-bezier(.4,0,.6,1)` ; le widget réapparaît à la fin.
- Une seule fenêtre de détail ouverte à la fois ; un clic pendant l'animation est pris tout de suite (on part de l'état courant, jamais de blocage).
- Focus : à l'ouverture, sur le premier bouton d'action de la fenêtre ; Tab reste dans la fenêtre ; à la fermeture, le focus revient sur le widget. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` sur le titre. Widgets focalisables (`button` ou `tabindex="0"` + `role="button"`).
- Données : la fenêtre s'ouvre tout de suite avec ce que le widget connaît ; le détail se charge pendant l'animation (squelette discret), sans la retarder.
- Mobile : le widget s'agrandit jusqu'à l'écran entier (même technique, 340 ms) ; fermeture par la croix ou en tirant vers le bas (seuil 80 px ou vitesse), retour vers le widget en 260 ms.

## 6. Règles techniques

- `prefers-reduced-motion: reduce` : aucun grossissement du dock, aucun rebond, aucun déplacement ni changement d'échelle ; seulement des fondus de 120 ms au plus.
- Seuls `transform` et `opacity` (et `filter` pour le voile) sont animés ; jamais `width`, `height`, `top`, `left`, `margin` pendant une animation (le dock peut ajuster ses marges, c'est la seule exception, en rAF).
- `will-change` posé au début d'une animation et retiré à la fin.
- Aucune bibliothèque, aucune étape de construction : un module `public/assets/js/animations.js` (Web Animations API `element.animate()` + transitions CSS), des jetons de durée et de courbes dans `tokens.css`.
- Viser 60 images/s sur un téléphone d'entrée de gamme : pas de `backdrop-filter` sur un élément qui change d'échelle (on anime un conteneur, le verre reste fixe ou est remplacé par un fond opaque pendant l'animation).
