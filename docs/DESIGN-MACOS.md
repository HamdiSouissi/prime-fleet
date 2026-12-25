# Prime Fleet : guide de design macOS

Validé par Hamdi le 24 décembre 2026. **Ce guide remplace `DESIGN.md`, `DESIGN-ECRANS.md`, `DESIGN-ICONES.md` et `ANIMATIONS.md`**, qui décrivent l'ancienne charte et ne servent plus que d'archive.

**Règle n° 1 : l'application doit être identique aux maquettes, à 100 %.** Rien n'est inventé : ni écran, ni texte, ni couleur, ni icône, ni animation, ni bouton. Si une information manque ici et dans les maquettes, l'agent s'arrête et pose une question courte à Hamdi.

## 1. Les fichiers et leur priorité

| Fichier (dans `docs/`) | Contenu |
|---|---|
| `maquettes/macos/ecrans/` | Une capture par écran : 001 à 293. Ordinateur 1440 × 900, téléphone 390 × 844 en double densité |
| `maquettes/macos/source/` | HTML exact des écrans 01 à 39, et `pf.css`, la feuille de styles commune à tous les écrans |
| `maquettes/macos/planches/` | HTML exact des écrans 40 à 293, une page par section. S'ouvre dans un navigateur ; chaque écran a une ancre, par exemple `#ecran-093` |
| `design-macos/ecrans/` | Pour chaque écran : quand il s'ouvre, où mènent ses boutons, son contenu et ses textes exacts, son HTML allégé avec toutes les valeurs |
| `design-macos/ICONES.md` | Code SVG exact de chaque icône |
| `maquettes/macos/composants/` | Fichiers à copier : `icones.svg`, `plaque.js`, `fourgon.svg`, `voiture.svg`, `fond-ordinateur.svg`, `fond-mobile.svg`, compteurs, anneau de la flotte |
| `identite/logo-volant/` | Logo, symbole, icônes d'installation et favicons |

En cas d'écart : **1) la capture, 2) le HTML (source ou planche), 3) `design-macos/ecrans/`, 4) ce guide.** Signaler l'écart, ne pas choisir en silence.

Écrans 261 à 293 (« Compléments ») : dessinés le même jour, après la validation des 260 premiers, pour les gestes qui n'avaient pas d'écran. Même niveau d'autorité, sauf remarque de Hamdi.

Les données affichées (Transports Martin, Karim B., 4 236 €…) sont des exemples. Elles viennent toujours de la base. Un nombre n'est jamais inventé : sans donnée, on affiche l'état vide prévu.

## 2. L'esprit

- Un vrai bureau Mac : barre de menus, Dock, fenêtres, widgets, feuilles, notifications. Sur téléphone : les mêmes matières, avec les habitudes de l'iPhone.
- **Le verre est réservé** à la navigation (barre latérale, Dock), aux widgets, aux bannières, aux menus et à la carte de connexion. **Le contenu des fenêtres et des feuilles est opaque.**
- Une seule action principale par vue : le bouton noir.
- La couleur porte un sens : rouge = urgent ou destructif, ambre = bientôt ou à vérifier, vert = en règle, bleu = information ou lien. Jamais de couleur décorative dans un texte.
- Phrases courtes, en français, vouvoiement. Un état ne repose jamais sur la couleur seule : il a toujours un mot.

## 3. Jetons

À placer dans `public/assets/css/tokens.css` en remplaçant les anciennes valeurs. Garder `--pf-bp-mobile-max: 999`.

### 3.1 Couleurs

| Rôle | Valeur |
|---|---|
| Texte principal | `#16171A` |
| Texte secondaire (`.mut`) | `#5A5C63` |
| Texte courant d'une feuille ou d'une alerte | `#3B3E45` |
| Libellé de champ | `#4D5058` |
| Intertitre gris de barre latérale ou de liste | `#545B68` |
| Texte sur le fond d'écran (barre de menus) | `#0F1B2D` ; sous-titre mobile `#24344C` |
| Rouge texte / ambre texte / vert texte / bleu texte | `#C31522` / `#8F5200` / `#1B7036` / `#0058D6` |
| Rouge foncé sur fond rouge pâle | `#A80F1C` |
| Points de couleur | rouge `#D8152A`, ambre `#F09A0A`, vert `#2FB457`, indigo `#5346D6`, turquoise `#1498B4`, gris `#8B93A1`, bleu `#0A62E6` |
| Rouge de marque (route du logo, filet du fourgon) | `#E5202E` |
| Fond d'une fenêtre | `#FBFBFD` |
| Fond du panneau de détail et des réglages | `#F6F7FA` |
| Fond d'une feuille, ordinateur / téléphone | `#F7F8FB` / `#F3F5F9` |
| Carte dans une fenêtre | `#FFFFFF` |
| Ligne choisie | `#DFEAFB` |
| Séparateur | `rgba(12,20,40,.09)` |
| Contour d'un champ | `rgba(12,20,40,.14)` |
| Interrupteur allumé / éteint | `#1F9A48` / `#C9CDD6` |
| Barres d'un graphique | carburant `#23262C`, assurance `#A9B4C4`, entretien `#7A70E8`, réparations `#E0303C` ; autres mois `#C7D0DE` ; mois en cours : dégradé vert `#34C765 → #178A3C` |
| Voile derrière une feuille | `rgba(16,28,54,.34)` ; recherche : `.18` |

Encadrés (`.nb`) et pastilles (`.pil`) :

| Sens | Encadré | Pastille, fond / texte |
|---|---|---|
| Attention (`k-a`) | `#FFF1D8` | `#FFEBC7` / `#7A4600` |
| Erreur, urgent (`k-r`) | `#FCE9EA` | `#FBDDE0` / `#A80F1C` |
| Réussite (`k-g`) | `#E4F5E9` | `#DDF3E3` / `#17602F` |
| Information (`k-b`) | `#E6F0FE` | `#DCE9FD` / `#0B4DB0` |
| Neutre (`k-n`) | `#EDEFF4` | `#E7E9EE` / `#4D5058` |

### 3.2 Dégradés

| Élément | Valeur |
|---|---|
| Bouton noir | `linear-gradient(180deg,#2C2D31,#0E0F11)` |
| Bouton rouge | `linear-gradient(180deg,#E32638,#BE0F20)` |
| Widget noir, carte noire | `linear-gradient(165deg,#2B2D33,#0D0E11)` |
| Barre latérale | `linear-gradient(170deg,#E9F0F9,#DCE7F5)` |
| Scène derrière un véhicule | `linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%)` |
| Chargement (squelette) | `linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)` |

Icônes d'application (`170deg`) : véhicules `#5FC0FF → #0A63E8`, conducteurs `#A99BFF → #4B3FD0`, échéances `#FF7A73 → #CE1228`, coûts `#5BDB83 → #13803B`, factures `#FFD15C → #EE8A06`, sinistres `#FF9C66 → #DA4408`, réglages `#C4C9D2 → #6F7682`, pneus `#62D2E4 → #0E7F9A`, noire `#34363C → #08090A`, logo `#FFFFFF → #E9EDF2` (180deg).

Avatars (couleur fixe par personne, choisie d'après son identifiant) : `#E08500`, `#5346D6`, `#1B8A41`, `#0A62E6`, `#0E7F9A`, `#C2307A`, `#6B7280`, `#8A5A00`. Entreprise et gestionnaire : `#16171A`.

### 3.3 Arrondis

| Élément | Rayon |
|---|---|
| Fenêtre | 26 px |
| Feuille ordinateur / alerte / feuille téléphone | 28 px / 30 px / 34 px en haut seulement |
| Carte de connexion | 34 px |
| Widget ordinateur / carte téléphone | 28 px / 26 px |
| Carte dans une fenêtre | 18 px ; grande carte 22 px |
| Barre latérale | 18 px |
| Champ ordinateur / téléphone | 13 px / 16 px |
| Boutons et capsules | la moitié de leur hauteur |
| Menu | 20 px, ligne 13 px |
| Dock ordinateur / téléphone | 30 px / 34 px |
| Icône d'application | environ 30 % de son côté (58 px → 17 ; 38 px → 12) |

Les arrondis sont emboîtés : l'intérieur est toujours plus petit que l'extérieur.

### 3.4 Ombres

Copier les valeurs de `source/pf.css` (`.win`, `.sheet`, `.al`, `.wd`, `.nt`, `.mn`, `.glass`, `.cap`, `.go`, `.app`). Le reflet de bord du verre (`::after` avec masque) fait partie de la matière : le garder.

### 3.5 Texte

Police **Inter variable**, déjà dans `public/assets/fonts/`. Pas de police externe. Chiffres tabulaires partout (`font-variant-numeric: tabular-nums`), interlettrage de base `-.006em`.

| Usage | Taille / graisse / interlettrage |
|---|---|
| Base ordinateur / téléphone | 13 px, interligne 1,35 / 15 px |
| Très grand titre (accueil) | 30 à 34 px / 700 / `-.03em` à `-.035em` |
| Titre de page ordinateur | 20 à 24 px / 700 / `-.03em` |
| Titre d'une fiche | 30 px / 700 / `-.03em` |
| Titre de page téléphone | 34 px / 700 / `-.035em` ; page intérieure, centré : 17 px / 650 |
| Titre de feuille ordinateur / téléphone | 23 px / 25 px, 700 |
| Titre d'une carte | 14 px / 650 |
| Titre d'une alerte | 19 px / 700 / `-.022em` |
| Grand nombre (`.big`) | 36 px / 650 / `-.035em` ; tuile 23 px ; compteur 48 à 58 px / 700 |
| Ligne de liste | 13,5 à 14 px / 600 à 650, détail 12 à 12,5 px gris |
| Champ ordinateur / téléphone | 14,5 px / **16 px au moins** (sinon l'iPhone zoome) |
| Bouton ordinateur / téléphone | 13 à 14 px / 16 px, 600 |

## 4. Fond d'écran

`composants/fond-ordinateur.svg` et `fond-mobile.svg` : vagues bleues et blanches floutées, avec **une vague rouge**. C'est le fond de toute l'application, y compris la connexion et l'inscription. Fixe : il ne bouge pas quand on fait défiler.

Seule exception : le loader complet, vagues animées et **sans la vague rouge** (§ 11).

## 5. Ordinateur : la structure

Valeurs pour 1440 × 900.

| Élément | Position |
|---|---|
| Barre de menus | haut, hauteur 32, marges 20, sans fond : le texte est posé sur le fond d'écran |
| Fenêtre à trois colonnes | x 24, y 44, 1392 × 744 |
| Fenêtre d'accueil | x 24, y 44, 628 × 744 |
| Grille de widgets | x 672, y 44, 744 × 744 : 4 colonnes, 4 rangées, écart 16 |
| Fenêtre Réglages | x 200, y 44, 1040 × 744 |
| Fenêtres du conducteur | x 84, y 44, 1272 × 744 |
| Feuille | centrée horizontalement, milieu à y 418 |
| Bannières | x à 24 du bord droit, y 44, largeur 364, écart 12 |
| Dock | centré, à 12 du bas, hauteur 80 |

**Autres tailles d'écran** (à partir de 1000 px) : les marges ne changent pas (24 à gauche et à droite, 44 en haut, 112 en bas). La fenêtre s'étire, avec un maximum de 1560 × 920, puis reste centrée. L'accueil garde sa fenêtre de 628 ; la grille prend le reste, avec un maximum de 900. Sous 1280 px de large, la grille passe à 2 colonnes et défile dans sa zone. Une fenêtre trop courte fait défiler son contenu, jamais la page.

**Fenêtres** : le gestionnaire actuel (`window-manager.js`) est conservé, avec déplacement, réduction, agrandissement, premier plan. Pastilles rouge, jaune, verte : 13 px, écart 9 ; au survol du groupe, elles montrent ×, − et ↗.

**Fenêtre à trois colonnes** : barre latérale de verre (206 de large, à 10 des bords), liste (x 228, largeur 338), détail (à partir de x 566, fond `#F6F7FA`). Échéances et Coûts : barre latérale, contenu, panneau de droite de verre.

**Barre de menus** : logo 17 px et « Prime Fleet » en gras, puis Fichier, Véhicules, Conducteurs, Échéances, Coûts, Aide. À droite : nom de l'entreprise, loupe, date et heure (« Sam. 19 déc.  13:02 »). Conducteur : Fichier, Mon véhicule, Saisir, Aide ; son nom à droite. Avant la connexion : logo, loupe et heure seulement. Un clic sur l'heure ouvre les notifications (019), un clic sur la loupe ouvre la recherche (263).

**Dock du gestionnaire** : Accueil, Véhicules, Conducteurs, Échéances, Coûts, Factures, Sinistres et amendes, trait, Réglages. Icônes de 58 px, écart 12, point sous l'application ouverte, pastille rouge de 22 px. « Factures » ouvre Coûts sur « Toutes les factures » (105). Pastilles : échéances en retard ou sous 7 jours sans rendez-vous ; factures à vérifier ; amendes à désigner et sinistres à déclarer.
**Dock du conducteur** : Accueil, Mon véhicule, Factures, À faire, trait, Réglages.

**Widgets** : trois tailles, 1 × 1, 2 × 1 et 2 × 2 cases. Titre 12,5 px 650 en couleur, grand nombre, détail en bas. Un seul widget noir : les kilomètres. Un clic ouvre la fenêtre de détail (245 à 257).

**Dock et fenêtres** (décision de Hamdi, 24 décembre 2026) : position et taille d'ouverture identiques aux maquettes, puis déplacement et agrandissement libres sous le Dock, comme dans la PR 59. La barre de titre doit toujours rester attrapable.

**Menu « Aide »** (décision du 24 décembre 2026) : même aspect que 262, sans icône ni écran nouveau.

| Rôle | Entrées |
|---|---|
| Gestionnaire | « Rechercher » (263), « Application conducteur » (155), « Rappels et notifications » (151) |
| Conducteur | « Mon historique » (199), « Réglages » (202) |

## 6. Téléphone : la structure

- Marges de 16 px à gauche et à droite, premier élément à 52 px du haut (dans l'application installée : `env(safe-area-inset-top)` + 8 px), écart de 12 à 14 px entre les cartes. Largeur fluide de 320 à 999 px, contenu limité à 560 px et centré au-delà.
- **Dock** flottant à 16 px du bas (plus la zone de sécurité), rayon 34, cinq icônes. Gestionnaire : Accueil, Véhicules, Conducteurs, Échéances, Plus. Conducteur : Accueil, Mon véhicule, Factures, À faire, Réglages. Le contenu qui défile passe dessous ; prévoir 110 px de marge en bas.
- **Page principale** : grand titre à gauche, sous-titre, bouton rond noir de 44 px à droite. **Page intérieure** : bouton rond retour de 44 px à gauche, titre centré.
- **Feuille** : monte du bas, poignée de 40 × 5, titre de 25 px **à gauche**, croix ronde de 40 px **à droite**, bouton noir pleine largeur de 52 px en bas. Se ferme avec la croix, le voile ou un glissement vers le bas.
- **Feuille d'actions** : carte blanche avec les choix de 56 px, puis « Annuler » dans une carte séparée (118, 125, 282, 283).
- Rien de touchable sous 44 px. Aucun défilement horizontal de la page.

## 7. Formats français

### Plaque d'immatriculation

Toujours dessinée comme une vraie plaque, jamais en texte simple dans une pastille. Utiliser `composants/plaque.js`.

- Format 520 × 110, bandes bleues `#0A3FA8`, 12 étoiles et F à gauche, numéro du département et hexagone à droite, caractères noirs `#111214`.
- Hauteurs : 36 px en aperçu de saisie, 25 à 28 px sur une fiche ou dans l'en-tête d'une feuille, 16 à 22 px dans une liste.
- Le département vient du champ facultatif « Département » du véhicule. **Il ne se déduit jamais du numéro.** Sans valeur : bande bleue, sans numéro ni hexagone.
- Saisie : majuscules et tirets placés pendant la frappe (`AA-123-AA`). L'ancien format (`123 ABC 75`) reste accepté.
- Dans une phrase ou une liste déroulante, on écrit « Renault Master · GE-482-KL ».

### Téléphone

- Affichage partout : `06 39 98 12 34`, dix chiffres groupés par deux. Liens : `tel:+33639981234`, `sms:+33639981234`.
- Champ : capsule grise avec le drapeau et « FR », espaces placés pendant la frappe, clavier numérique (`inputmode="tel"`, `autocomplete="tel-national"`).
- Quatre états (026) : vide avec exemple grisé, en cours, rempli, erreur « Il manque 2 chiffres. ».
- Coller `+33 6…` ou `0033 6…` donne le format national. En base : `+33639981234`.

### Autres formats

- Montant : `4 236 €`, `68,40 €`. Distance : `86 420 km`. Coût : `0,23 €/km`. Consommation : `9,1 L/100 km`.
- Dates : `mercredi 23 décembre 2026` dans un formulaire, `23 déc.` dans une liste, année ajoutée si ce n'est pas l'année en cours. Heure : `13:02`.
- Espaces insécables dans les nombres, avant `€`, `km`, `%`, `:`, `;`, `?`, `!` et dans les guillemets « ».
- Personnes : « Karim B. » dans les listes, « Karim Benali » sur la fiche.

## 8. Composants

Les classes sont celles de `source/pf.css` ; dans l'application, les préfixer par `pf-`.

### 8.1 Boutons

| Bouton | Style | Emploi |
|---|---|---|
| `.go` | noir, 36 px (44 à 52 px sur téléphone) | action principale d'une page |
| `.b.k` | noir, 44 px | action principale d'une feuille ou d'une alerte |
| `.b` | gris `#E3E7EE`, 44 px | annuler, action secondaire |
| `.b.d` | rouge, 44 px | confirmer une action destructive |
| `.cap` | capsule blanche, 36 px | commandes flottantes, segments |
| `.soft` | gris clair, 30 px | petite action dans une ligne |
| `.lk` | texte bleu 600 | lien |

Un verbe dans chaque bouton. Jamais « OK », « Valider » seul ou « Soumettre ». Le bouton principal est à droite ; une action destructive secondaire est à gauche, en texte rouge.

États : survol, 4 % plus clair ; appui, échelle 0,97 ; focus clavier, contour bleu de 3 px à 2 px ; désactivé, `#E3E7EE` et texte `#5F626A`, sans ombre ; en cours, le texte reste, un cercle de 16 px le précède et le second clic est ignoré.

### 8.2 Formulaires

- Libellé **au-dessus** du champ, 12,5 px, écart 6. L'exemple grisé ne remplace jamais le libellé. « (facultatif) » dans le libellé.
- Champ de 42 px (50 px sur téléphone), blanc, contour d'un pixel. Focus : contour bleu `#0A6CFF` et halo de 5 px. Erreur : contour rouge et message rouge sous le champ. À vérifier : contour ambre et message ambre (108).
- Liste et date : bouton `.sl` avec un chevron. Ordinateur : liste 265, calendrier 264. Téléphone : sélecteur du système (`select` et `input type="date"` transparents posés sur le bouton).
- Deux à cinq choix courts : contrôle segmenté de 42 px, fond `#E6E9EF`, choix blanc.
- Oui ou non immédiat : interrupteur de 46 × 28, enregistré tout de suite. En cas d'échec, il revient et un message court le dit.
- Fichier : grande zone de dépôt (133, 190) ou ligne de dépôt (094) ; fichier choisi : ligne avec pastille PDF ou JPG, nom, taille, « Remplacer ». Refus : zone rouge pâle avec la raison (050).
- Vérification à la sortie du champ, puis à chaque frappe tant que l'erreur existe. À l'envoi : focus sur le premier champ en erreur. Le bouton d'envoi reste actif.
- Erreurs : dire ce qui ne va pas et quoi faire (« Adresse incomplète, par exemple nom@entreprise.fr. »).
- Quitter avec des changements : alerte « Quitter sans enregistrer ? » (014).

### 8.3 Feuilles et alertes

- Feuille : en-tête (titre, sous-titre, plaque ou avatar à droite), corps avec un écart de 16, pied séparé par un trait. Largeurs : 480 à 960 px, voir chaque écran. Plus haute que l'écran : seul le corps défile.
- Alerte : 430 px, icône d'application de 58 à 60 px, titre, une ou deux phrases, deux boutons au plus. Le titre est une question avec l'objet concerné ; le bouton dit l'action.
- Une seule feuille à la fois. Échap ferme ; Entrée valide le bouton noir, sauf pour une action destructive.
- Focus sur le premier champ, gardé dans la feuille, rendu à l'élément d'origine. `role="dialog"` ou `alertdialog`, `aria-modal="true"`, titre relié.

### 8.4 Listes, tuiles, frises, états vides

- Ligne de liste : 66 px avec image, 54 px avec icône, 46 à 52 px en texte. État à droite, coloré et écrit.
- Tuile : libellé gris, valeur de 23 px, précision de 12 px.
- Frise : pastille verte cochée (fait), bleue (en cours), cercle gris (à venir), trait `#D5DAE3`.
- État vide : icône de 70 px, titre de 18 px, une phrase, un bouton noir (040, 070, 091, 103, 132).
- Chargement au-delà de 300 ms : 278 et 293. Erreur de chargement : 279. Un widget en erreur garde son titre et affiche « Impossible de charger » avec « Réessayer ».

## 9. Notifications

### 9.1 Bannières (018)

Ordinateur, application ouverte. Verre, rayon 26, largeur 364. Icône de 42 px, catégorie colorée et heure, titre, phrase, deux boutons au plus. L'urgente a une teinte rosée et **reste** jusqu'à une action ; les autres partent après 8 secondes, sauf si la souris est dessus. Trois visibles au plus.

### 9.2 Centre de notifications (019, 022)

Clic sur l'heure, ou avatar sur téléphone. Filtres Toutes, Urgent, Conducteurs, Échéances ; groupes par jour ; « Tout marquer comme lu » ; « Régler les notifications » → 151.

**Décision du 24 décembre 2026 : les notifications sont à créer.**

| Lot | Contenu |
|---|---|
| 1 | Seulement les composants visuels (018, 019, 022) |
| 3 | Centre de notifications : table isolée par `entreprise_id` et par utilisateur, état lu / non lu, « Tout marquer comme lu », filtres de 019 |
| 11 | Notifications du téléphone (021) : Web Push natif, sans bibliothèque ni service payant |

- Autorisation demandée après un geste de l'utilisateur, jamais à l'ouverture.
- Clé privée dans `config/config.php` : l'agent donne la marche à suivre, Hamdi la place lui-même.
- Seuls événements : ceux qui envoient déjà un e-mail, plus ceux montrés dans 018, 019, 021 et 022.
- Les trois interrupteurs de 151 sont respectés.

### 9.3 Messages courts (020, 023, 211)

Une capsule noire à la fois. Ordinateur : centrée, sous la barre de menus. Téléphone : en haut.

| Type | Durée | Bouton |
|---|---|---|
| Réussite | 4 s | « Annuler » si l'action est réversible |
| En cours | jusqu'à la fin | aucun |
| Information | 4 s | aucun |
| Attention | 6 s | l'action utile |
| Erreur | jusqu'à une action | « Réessayer » |
| Hors ligne | jusqu'au retour du réseau | aucun |

`role="status"`, ou `role="alert"` pour une erreur.

### 9.4 E-mails (178 à 184, 280)

Fond `#F6F7FA`, carte blanche de 480 px, rayon 22, logo, titre coloré selon l'urgence, phrase, tableau d'informations, un seul bouton noir, précision grise, pied avec l'entreprise et la raison de l'envoi. HTML en tableaux avec styles en ligne (seul endroit où c'est permis), plaque et logo en images PNG hébergées avec un texte de remplacement, version texte toujours jointe.

**E-mails sans maquette** (décision du 24 décembre 2026) : réponse à un signalement, anomalie réglée, rappel du kilométrage, lien d'installation, sinistre à déclarer, fin d'essai (lecture seule). Gabarit de 178, textes actuels de l'application, mot pour mot.

## 10. Logo et icône d'installation

- Logo : **volant noir `#141414` traversé par une route rouge `#E5202E`**, nom « Prime Fleet » terminé par un point rouge rond. Ne jamais le redessiner, l'incliner, le recolorer.
- Fichiers : `prime-fleet-logo.svg`, `prime-fleet-logo-fond-sombre.svg`, `prime-fleet-symbole.svg`, `prime-fleet-symbole-petit.svg` (sous 24 px).
- Dans l'application : le symbole sur une icône blanche (`.a-pf`, dégradé `#FFFFFF → #E9EDF2`). L'ancien compteur reste seulement comme widget de kilométrage.

| Usage | Fichier (`identite/logo-volant/icones/`) |
|---|---|
| Manifest, `purpose: any` | `icone-192.png`, `icone-512.png` |
| Manifest, `purpose: maskable` | `icone-maskable-512.png` |
| iPhone | `apple-touch-icon-180.png` |
| Onglet | `favicon.svg`, `favicon-32.png`, `favicon-16.png` |

À copier dans `public/assets/icons/` et `public/assets/brand/`, puis à brancher dans `index.php`, `manifest.json` et `sw.js` à la place des fichiers `compteur-*`. Manifest : `background_color` `#8FB4DE`, `theme_color` `#8FB4DE`.

## 11. Loader

**Complet** (036, 038) : ouverture sans session. Vagues bleues et blanches animées, sans la rouge ; carte claire de 260 px au centre avec le volant de 112 px, « Prime Fleet » et « Chargement de votre flotte ».

- L'anneau du volant se remplit avec le vrai chargement (`stroke-dashoffset` de `.pfl-ring`, de 100 à 0). La route apparaît, ses tirets défilent.
- À 100 % : la branche se dessine, petit coup de volant (−20°, +10°, 0), « Tout est prêt », puis fondu de 200 ms vers la connexion.
- Pas de durée minimale. La boucle de 5 secondes des maquettes sert seulement à la démonstration.

**Rapide** (037, 039), version A : session déjà ouverte. L'application apparaît floutée et, au centre, un carré de verre transparent (`.lq`) de 96 px avec le volant de 65 px qui tourne doucement de −16° à +16° en 2,4 s. Il disparaît dès que l'écran est prêt. Ne pas l'afficher si le chargement dure moins de 150 ms.

Vagues : trois calques déplacés avec `transform` (`.wv1` à `.wv3`), jamais les tracés. Code exact : `source/ordinateur-36-loader-complet.html` et `ordinateur-37-loader-rapide.html`, styles `.pfl-*`, `.waves`, `.wv*` et `.lq` de `pf.css`.

## 12. Animations

Durées et courbes dans `tokens.css`, code dans `public/assets/js/animations.js` (déjà en place, à garder).

| Geste | Effet | Durée et courbe |
|---|---|---|
| Survol du Dock | l'icône grossit jusqu'à × 1,6, les voisines suivent ; nom au-dessus | suit la souris ; retour 200 ms `cubic-bezier(.2,.8,.2,1)` |
| Clic dans le Dock | rebond de l'icône si la fenêtre n'était pas ouverte | 620 ms |
| Ouvrir une fenêtre | part de l'icône du Dock | 380 ms `cubic-bezier(.2,.8,.2,1)` |
| Fermer / réduire / agrandir | réduction à 88 % et fondu / effet génie / étirement | 220 / 520 / 260 ms |
| Feuille ordinateur | descend de 24 px avec fondu, voile en fondu | 240 ms, sortie 180 ms |
| Alerte | échelle 0,96 → 1 et fondu | 200 ms |
| Menu, calendrier, liste | échelle 0,98 → 1 et fondu | 120 ms |
| Segment, onglet | la pastille glisse ; contenu en fondu croisé | 200 / 160 ms |
| Widget → fenêtre de détail | le widget devient la fenêtre, puis y retourne | 360 ms `cubic-bezier(.2,.9,.25,1)`, retour 280 ms |
| Bannière | glisse depuis la droite | 320 ms |
| Message court | descend de 12 px avec fondu | 260 ms |
| Appui | échelle 0,97 | 90 ms |
| Page suivante (téléphone) | arrive par la droite, la précédente recule de 30 % | 300 ms |
| Feuille (téléphone) | monte du bas | 320 ms `cubic-bezier(.32,.72,0,1)`, sortie 220 ms |
| Ouverture de l'accueil | widgets un par un, 30 ms d'écart, une fois par session | 320 ms |

Seuls `transform`, `opacity` et `filter` sont animés. Pas de `backdrop-filter` sur un élément qui change d'échelle : fond opaque pendant l'animation. Avec « Réduire les animations » : des fondus de 120 ms au plus, logo et vagues fixes.

## 13. Accessibilité et technique

- Contraste de 4,5:1 au moins pour tous les textes ; les couleurs de texte du § 3.1 le respectent.
- Tout est utilisable au clavier : flèches dans les listes et les menus, Échap pour fermer. Raccourcis affichés dans 015, 261, 262 et 270, actifs seulement hors d'un champ de texte. Ne pas bloquer un raccourci du navigateur.
- `aria-label` sur chaque bouton sans texte ; badge du Dock lu (« Échéances, 2 à traiter »).
- **CSP `style-src 'self'`** : les attributs `style` des maquettes deviennent des classes CSS avec les mêmes valeurs. Une valeur calculée (largeur d'une barre, position d'un menu) passe par `element.style.setProperty()`, qui reste autorisé.
- SVG créés avec `createElementNS`, ou `<use href="/assets/icons/icones.svg#nom">`. Jamais de `innerHTML` avec une donnée.
- Navigateurs sans `backdrop-filter` : fond blanc à 92 %.
- Fluidité : pas plus de 14 surfaces en verre visibles, `contain: layout paint` sur les widgets, `content-visibility: auto` sur les longues listes.
- Textes : garder l'apostrophe typographique « ’ » déjà utilisée dans l'application ; les maquettes montrent « ' ».

## 14. Responsabilités des écrans

| Écrans | Fichier détaillé (`design-macos/ecrans/`) | Code concerné (`public/assets/js/`) |
|---|---|---|
| 001 à 039 | `001-039-base.md` | `app.js`, `screens/accueil-*.js`, `screens/auth.js`, `window-manager.js` |
| 040 à 069 | `040-069-vehicules.md` | `screens/vehicules.js`, `documents-ui.js` |
| 070 à 088 | `070-088-conducteurs.md` | `screens/conducteurs.js`, `temp-password-sheet.js` |
| 089 à 102 | `089-102-echeances.md` | `screens/echeances.js`, `echeances-ui.js` |
| 103 à 127 | `103-127-couts-factures.md` | `screens/couts.js`, `screens/couts-mobile.js`, `couts-ui.js`, `couts-feuilles.js` |
| 128 à 148 | `128-148-sinistres-amendes.md` | `screens/sinistres.js`, `screens/sinistres-mobile.js` |
| 149 à 177 | `149-177-reglages-abonnement.md` | `screens/reglages*.js` |
| 178 à 184 | `178-184-e-mails.md` | `src/Services/RappelsService.php`, `RappelsSinistresAmendesService.php`, `NotificationsConducteurService.php`, `AbonnementService.php` |
| 185 à 229 | `185-229-espace-conducteur.md` | `screens/accueil-conducteur.js`, `screens/conducteur-vues.js`, `screens/sinistre-conducteur.js`, `conducteur-feuilles.js`, `offline-conducteur.js`, `pwa.js` |
| 230 à 244 | `230-244-accueil-essai.md` | `screens/accueil-gestionnaire.js`, `screens/activite-gestionnaire.js` |
| 245 à 260 | `245-260-detail-widgets.md` | `screens/accueil-v2-details.js`, `screens/accueil-v2-widgets.js` |
| 261 à 293 | `261-293-complements.md` | selon l'écran |

## 15. Ce qui demande du code serveur

Tout le reste existe déjà dans l'API et doit être réutilisé sans changement.

| Besoin | Écrans | À faire |
|---|---|---|
| Mot de passe oublié | 031, 275, 276, 280, 290, 291 | Table de jetons (empreinte SHA-256, une heure, usage unique), actions `auth.forgot` et `auth.reset`, limites de tentatives existantes, réponse identique que le compte existe ou non, sessions fermées après le changement, journal d'audit |
| Département de la plaque | 002, 012, 026, 041, 058, 059 | Colonne `vehicules.departement VARCHAR(3) NULL` ; valeurs 01 à 95 (2A, 2B), 971 à 976 |
| Numéros au format international | 025, 026, 027 | Normaliser à l'enregistrement ; migration des numéros français existants, les autres restent inchangés |
| Recherche | 263 | Filtre côté navigateur sur les listes déjà chargées ; action `recherche` seulement si nécessaire, limitée à l'entreprise |
| Motif de résiliation (facultatif) | 164 | Colonne `entreprises.resiliation_motif`, transmise par `abonnement.resilier` |
| Changer son mot de passe | 277, 292 | `auth.password` existe : brancher l'écran |

Avant de créer une action ou une colonne, vérifier dans `src/` et `database/migrations/` qu'elle n'existe pas déjà.

Ajoutés par décision de Hamdi (24 décembre 2026) :

| Besoin | Écrans | À faire |
|---|---|---|
| Centre de notifications | 018, 019, 022 | Table et actions (lot 3), voir § 9.2 |
| Notifications du téléphone | 021 | Web Push natif (lot 11), voir § 9.2 |

**Actions sans maquette** (même décision) : garder les textes actuels de l'application, mot pour mot, et réutiliser uniquement les composants des maquettes. L'API existe déjà.

| Action | Où | Lot |
|---|---|---|
| Réactiver un conducteur | Vue « Désactivés », liste comme 052, bouton « Réactiver » | 6 |
| Annuler une échéance | Lien rouge dans le détail, confirmation avec l'alerte du modèle 013 | 7 |
| Reprendre un abonnement résilié | 161, à la place de « Résilier » | 10 |
| Supprimer une qualification | « Supprimer » dans la feuille 268 en modification, confirmation avec l'alerte du modèle 013 | 6 |
| Retirer le conducteur sans le remplacer | « Aucun conducteur » en tête de la liste 265 (047, 073) | 5 |

## 16. Interdits

- Reprendre une couleur, une ombre, un arrondi, une icône ou un texte de l'ancienne charte.
- Du verre sur le contenu d'une fenêtre, des dégradés ou des ombres ajoutés, des emoji, des icônes d'une bibliothèque.
- Une bibliothèque, un framework, une étape de construction, une police ou un script externe.
- Une donnée d'exemple laissée dans le code.
- Un bouton qui ne fait rien. S'il manque une fonction, poser la question.
- Changer une règle métier, une action de l'API ou un droit d'accès pour simplifier l'interface.
