# Prime Fleet — Guide de design (référence unique pour le développement)

> **Règle n°1 : l'application doit être identique aux maquettes validées par Hamdi, à 100 %.**
> Ce guide est tiré du code exact des maquettes **validées** (étape 0, validées le 19 décembre 2026). Il ne décrit **aucune** variante refusée.
> **N'invente rien** : ni couleur, ni arrondi, ni icône, ni ombre, ni libellé, ni composant, ni animation, ni page. Si une valeur manque, **demande à Hamdi** au lieu de la deviner.

## 0. Fichiers de référence (dans `docs/`)

| Fichier | Rôle | Autorité |
|---|---|---|
| `docs/DESIGN.md` (ce fichier) | Valeurs (tokens), composants, règles, structure des écrans | Référence écrite |
| `docs/DESIGN-ECRANS.md` | Pour chaque écran : disposition et **tous les textes exacts** dans l'ordre | Référence des libellés |
| `docs/DESIGN-ICONES.md` | **Code SVG exact** de chaque icône et illustration | Référence des icônes |
| `docs/maquettes/ecrans/*.png` | Une capture propre par écran (76 captures : 34 ordinateur 1440×900 et 42 mobile 410×864) | **Référence visuelle : ce qu'on voit doit être ce qu'on obtient** |
| `docs/maquettes/source/maquettes.html` | Le code HTML/CSS/JS complet des maquettes (une seule page, tout en ligne) | **Source de vérité ultime** pour une valeur ou un balisage |
| `docs/maquettes/*.png` | Anciennes captures avec cadre de page (ordre de grandeur uniquement) | Secondaire |
| `docs/identite/` | Logo et icônes PWA (SVG + PNG 180/192/512/maskable) | Fichiers officiels de l'identité |

Ordre de priorité en cas de doute : **capture PNG > source `maquettes.html` > ce guide**. En cas d'écart entre ce guide et la capture, la capture gagne et on le signale.

### Comment utiliser la source
- Ouvrir `docs/maquettes/source/maquettes.html` dans un navigateur : le menu en haut permet de passer d'une page à l'autre (`#accueil`, `#vehicules`, `#conducteurs`, `#echeances`, `#couts`, `#sinistres`, `#reglages`, `#c-accueil`, `#c-facture`, `#m-accueil`, `#m-toutes`).
- **Recopier les valeurs CSS et le balisage des composants**. Les **noms de classes de la maquette ne sont pas normatifs** (ex. `.cb` y désigne deux choses différentes) : l'application a sa propre convention (BEM ou autre), mais **les valeurs doivent être identiques**.
- L'en-tête de page, le menu de navigation entre maquettes, les encadrés « Ce qu'on voit sur cette page », « Validée », la mise à l'échelle JS (`transform: scale`) et les bulles `.co` **ne font pas partie de l'application** : ce sont des outils de présentation.
- Les **données** (Transports Martin, Renault Master GE-482-KL, Karim B., 48 916 €…) sont des **exemples**. Les **libellés fixes** (titres, boutons, légendes, textes d'aide) sont à reprendre mot pour mot.

## 1. Esprit du design

Prime Fleet doit donner l'impression **d'utiliser macOS** (ordinateur) et **iOS** (mobile) : barre de menus, dock, fenêtres en verre dépoli, feuilles modales, listes groupées. Ce n'est **pas** un tableau de bord classique, et c'est volontairement différent de Prime Logistics (fond dégradé clair, pas de carte).

Principes validés par Hamdi :
- **Pages aérées, uniquement l'essentiel visible.** Pas de surcharge de graphiques, jetons, badges.
- **La couleur n'apparaît que quand une action est nécessaire** (rouge = en retard/urgent, orange = bientôt, vert = en règle, gris = neutre).
- Boutons principaux **noirs** `#0A0A0A` ; le rouge de marque `#E5202E` sert d'accent (aiguille du logo, pastille du jour, badges, plus gros coût).
- Les gestes courants tiennent en **deux appuis** (conducteur).
- Style des fenêtres : « verre dépoli » classique (flou + fond blanc translucide). **Le style Liquid Glass chargé et la version minimaliste testés pour Véhicules ont été refusés : ne pas les utiliser.**

## 2. Tokens de design (à définir comme variables CSS)

```css
:root{
  /* Marque et états */
  --pf-red:#E5202E;          /* marque, pastille du jour, badges, barre « plus cher » */
  --pf-danger:#D11F2B;       /* texte rouge d'alerte (desktop) */
  --pf-danger-m:#C2312B;     /* texte rouge d'alerte (mobile) */
  --pf-danger-deep:#B0221B;  /* texte sur fond rouge pâle */
  --pf-danger-bg:#FDECEA;    /* fond d'alerte desktop */
  --pf-danger-bg-m:rgba(255,226,226,.92); /* fond d'alerte mobile */
  --pf-amber:#F5A623;        /* orange (pastilles, barres, icônes) */
  --pf-amber-text:#B26A00;   /* texte orange desktop */
  --pf-amber-text-m:#9A5B00; /* texte orange mobile */
  --pf-amber-bg:#FFF1D6;
  --pf-amber-bg-soft:#FFF6E5;/* bloc délai 45 jours */
  --pf-amber-ink:#7A4A00;    /* texte sur ce fond */
  --pf-green:#34C759;        /* interrupteur actif, pastille « ok » */
  --pf-green-text:#248A3D;   /* texte vert desktop */
  --pf-green-text-m:#1F7A35; /* texte vert mobile */
  --pf-green-deep:#1E6B32;   /* texte des pastilles « lue automatiquement » */
  --pf-green-bg:#E6F4EA;     /* fond des pastilles vertes */
  --pf-blue:#0A84FF;         /* liens, focus, élément actif des Réglages, « Annuler » */
  --pf-indigo:#5E5CE6;       /* conducteurs (avatars), entretien */
  --pf-teal:#30B0C7;         /* pneus */
  --pf-plate-blue:#1F4BB8;   /* bandeau bleu des plaques et filet des avis d'amende */
  /* Encres et gris */
  --pf-ink:#0A0A0A;          /* boutons principaux, élément sélectionné */
  --pf-text:#1D1D1F;         /* texte courant */
  --pf-grey:#6C6C70;         /* texte secondaire */
  --pf-grey-2:#8E8E93;       /* légendes, désactivé */
  --pf-grey-3:#AEAEB2;       /* jours hors mois, assurance (barres) */
  --pf-grey-4:#C7C7CC;       /* chevrons, contours pointillés */
  --pf-hair:rgba(0,0,0,.07); /* filets */
  --pf-fill:rgba(0,0,0,.06); /* fond des champs, segments, puces neutres */
  /* Verre */
  --pf-glass:rgba(255,255,255,.78);
  --pf-card:rgba(255,255,255,.85);
  --pf-blur:blur(30px) saturate(180%);
}
```

> Les maquettes sont **en thème clair uniquement** (`color-scheme:light` sur `.mac` et `.phone`). Ne pas créer de mode sombre.

### 2.1 Couleurs par **sens** (règles à respecter partout)

| Sens | Couleur | Utilisation exacte |
|---|---|---|
| En retard / urgent / refus | `#D11F2B` (texte desktop), `#C2312B` (texte mobile), fond `#FDECEA` / `rgba(255,226,226,.92)` | échéance dépassée, alerte, « plus cher », montant dépassé |
| Bientôt (≤ 30 jours) | `#B26A00` desktop / `#9A5B00` mobile, fond `#FFF1D6`, barre/pastille `#F5A623` | échéance proche, facture à vérifier |
| En règle / fait / lu par l'IA | `#248A3D` desktop / `#1F7A35` mobile ; pastille `#1E6B32` sur `#E6F4EA` | à jour, « Lue automatiquement » |
| Neutre / sans échéance | `#8E8E93` | rien à faire |
| Action principale | fond `#0A0A0A` texte blanc | bouton, ligne sélectionnée |
| Lien / focus / sélection de réglage | `#0A84FF` | « Annuler », « Ajouter », focus d'un champ |

**Couleurs des types d'échéance** (carrés `13px` de filtre, pastilles du calendrier, pastilles d'icône) :
- Contrôle technique `#E5202E` (en liste d'accueil : `#D11F2B`)
- Assurance `#F5A623`
- Entretien `#5E5CE6`
- Pneus `#30B0C7`
- Permis `#34C759`
- Document / autre `#8E8E93`

**Couleurs des catégories de coût** (barres empilées) : Carburant `#1D1D1F` (carte accueil : `#0A0A0A`), Assurance `#AEAEB2` (accueil : `#8E8E93`), Entretien `#5E5CE6`, Réparations `#E5202E`.

### 2.2 Fond (fond d'écran) — exact

Ordinateur (`.mac`, 1440×900) :
```css
background:
 radial-gradient(1200px 700px at 78% 18%,#F7D9C4 0%,transparent 60%),
 radial-gradient(900px 700px at 10% 90%,#C9D6EA 0%,transparent 65%),
 linear-gradient(160deg,#DCE3EE,#EFE4DA);
```
Mobile (`.phone`) :
```css
background:
 radial-gradient(500px 360px at 85% 8%,#F7D9C4 0%,transparent 60%),
 radial-gradient(500px 420px at 0% 100%,#C9D6EA 0%,transparent 65%),
 linear-gradient(160deg,#E4E9F2,#F3EAE2);
```
Sur **une vraie fenêtre de navigateur**, le fond ordinateur couvre toute la page (`min-height:100vh`, `background-attachment:fixed`) ; les positions absolues en pixels des maquettes sont des **maquettes de 1440×900** : voir §8 pour l'adaptation.

## 3. Typographie

Pile unique : `font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;`
Reçus et avis d'amende : `font-family:"SF Mono",Menlo,monospace;`
Inter sert de repli hors Apple. **Aucune autre police.** Chiffres des montants et classements : `font-variant-numeric:tabular-nums`.

| Usage | Taille / graisse / interligne / espacement |
|---|---|
| Base ordinateur | 13px / 400 / 1.4 |
| Base mobile | 15px / 400 / 1.35 |
| Grand titre desktop (accueil) | 30px / 700 / 1.1 / −.02em |
| Titre fiche (`.vn`) | 26px / 700 / 1.1 / −.02em |
| Titre calendrier | 20px / 700 / −.01em |
| Titre de fenêtre (`.wbar h3`) | 15px / 700 |
| Titre de carte / section | 13–16px / 700 |
| Chiffres clés (KPI) | 22px / 700 / −.01em |
| Légendes KPI | 12px / 400 / `#6C6C70` |
| Libellé de groupe | 12px (mobile 13px) / 600 / `#6C6C70` |
| Petites légendes | 11–11.5px |
| Texte de ligne principal | 13.5–14px / 600–700 |
| Texte secondaire de ligne | 12px / `#6C6C70` |
| Mobile grand titre (`.mh h2`) | 34px / 700 / −.02em / 1.1 |
| Mobile titre de carte | 24px / 700 |
| Mobile chiffre géant (kilométrage) | 58px / 700 / −.03em, unité 22px `#8E8E93` / 500 |
| Mobile boutons principaux | 16px / 600 |

## 4. Espacements, rayons, ombres, flous

### Rayons (valeurs exactes)
- Fenêtre en verre `.glass` : **14px** ; widget : **20px** ; dock : **24px** ; icône de dock desktop **14px** (58×58) ; icône dock mobile **15px** (54×54) ; dock mobile **30px**.
- Carte blanche `.cd`, `.box`, `.chart`, `.rank`, `.kpi`, `.grp2` : **12px** ; encart (`.late`, `.dl45`, `.who2`) : **12px** ; bouton `.btn` : **8px** ; champ `.inp` : **7px** ; segment : **8px** (item **6px**) ; puce/pastille : **999px** ; pastille du calendrier : **6px** ; carré type : **4px** ; plaque : **5px** ; icône de type `.ty` 36px : **10px** ; avatar : **50 %**.
- Mobile : carte hero **24px**, groupe `.mgrp` **20px**, KPI **16px**, bouton `.mbtn` **15px** (hauteur 30px), gros bouton `.mcta` **26px** (hauteur 52px), feuille `.sheetm` **30px 30px 0 0**, cadre du téléphone **56px**, île dynamique **16px**.

### Ombres (valeurs exactes)
- Fenêtre `.glass` : `0 0 0 .5px rgba(0,0,0,.12), 0 22px 60px rgba(30,30,50,.22)`
- Dock desktop : `0 0 0 .5px rgba(0,0,0,.12), 0 12px 40px rgba(0,0,0,.18)`
- Dock mobile : `inset 0 1px 1px rgba(255,255,255,.9), 0 0 0 .5px rgba(0,0,0,.12), 0 12px 36px rgba(0,0,0,.2)`
- Carte blanche : `0 0 0 .5px rgba(0,0,0,.08)` (liseré, pas d'ombre portée) ; gros bouton conducteur : `0 0 0 .5px rgba(0,0,0,.08), 0 4px 14px rgba(0,0,0,.05)`
- Icône d'app : `inset 0 0 0 .5px rgba(0,0,0,.1), 0 3px 8px rgba(0,0,0,.15)`
- Segment actif : `0 1px 2px rgba(0,0,0,.12)` ; interrupteur : `0 1px 3px rgba(0,0,0,.25)`
- Reçu photographié : `0 6px 16px rgba(0,0,0,.15)` ; avis d'amende : `0 8px 20px rgba(0,0,0,.14)`
- Feuille desktop `.sheet` : `0 0 0 .5px rgba(0,0,0,.12), 0 30px 70px rgba(0,0,0,.3)` ; feuille mobile : `0 -10px 40px rgba(0,0,0,.2)`
- Gros bouton `.mcta` : `0 8px 20px rgba(0,0,0,.22)`

### Flous
- Fenêtres : `backdrop-filter: blur(30px) saturate(180%)` ; barre de menus : `blur(24px) saturate(180%)` ; notifications mobiles : `blur(20px)`.

### Espacements récurrents
Padding de fenêtre 22–26px ; entre cartes 8–12px ; lignes de liste `9px 10px` (desktop) / `12px 14px` (mobile) ; filets de 1px `rgba(0,0,0,.07)` (mobile : `.5px rgba(0,0,0,.1)`). Hauteur des lignes de réglage : padding `11px 14px`. Tout l'espacement des maquettes est dans la source : **recopier, ne pas arrondir à une échelle maison**.

## 5. Composants ordinateur (valeurs exactes)

### 5.1 Barre de menus `.mb`
Hauteur **30px**, `gap:18px`, padding `0 16px`, fond `rgba(246,246,248,.6)`, flou 24px, filet bas `0 .5px 0 rgba(0,0,0,.12)`. À gauche : logo mini `16px` + « **Prime Fleet** » en gras + menus (Fichier, Véhicules, Conducteurs, Échéances, Coûts, Aide — « Aide » à la fin ; la page conducteur a ses propres menus, voir DESIGN-ECRANS.md). À droite : nom de l'entreprise, loupe, date/heure (« Sam. 19 déc. 13:12 »). **Date et heure réelles dans l'app.**

### 5.2 Fenêtre en verre `.glass` + barre de titre `.wbar`
Fond `rgba(255,255,255,.78)`, flou 30px, rayon 14px, ombre §4. Barre de titre : hauteur **46px**, padding `0 16px`, `gap:12px`, filet bas `1px rgba(0,0,0,.07)`, **trois feux** `.dots` 12×12px, `gap:8px` : `#FF5F57`, `#FEBC2E`, `#28C840`, titre 15px/700. Les feux sont décoratifs (ne ferment pas la page).

### 5.3 Dock `.dock`
Centré en bas (`bottom:14px`), `gap:10px`, padding `9px 12px`, rayon 24px, fond `rgba(255,255,255,.5)`, flou 30px. Icônes `58×58`, rayon 14px, glyphe 28px blanc, **la 1ʳᵉ est le logo** (58px, sans fond). Pastille de notification `.bd` : fond `#E5202E`, texte blanc 11px/700, min 20×20px, rayon 10px, anneau blanc `0 0 0 2px rgba(255,255,255,.9)`, décalée `top/right:-5px`. Indicateur de page ouverte : point 4px `#1D1D1F` à `bottom:-7px`. Séparateur 1px `rgba(0,0,0,.15)`. Infobulle `.tip` : fond `rgba(30,30,30,.82)`, 12px, rayon 6px.
**Dégradés exacts des icônes (`linear-gradient(haut,bas)`)**, glyphe blanc 28px, de gauche à droite :
- Dock **gestionnaire ordinateur** (8 icônes, séparateur `.sep` éventuel comme dans la capture) : 1 Accueil = logo (sans fond) · 2 Véhicules `#5AC8FA→#007AFF` · 3 Conducteurs `#A28BFF→#5E5CE6` · 4 Échéances `#FF6B6B→#D11F2B` badge « 2 » · 5 Coûts `#4CD964→#248A3D` · 6 Factures `#FFD36B→#F5A623` badge « 3 » · 7 Sinistres et amendes `#FF9F7A→#E8590C` · 8 Réglages `#C7C7CC→#8E8E93`. L'icône de la page courante porte le point `.cur`.
- Dock **conducteur ordinateur** (5 icônes) : logo · `#5AC8FA→#007AFF` · `#FFD36B→#F5A623` · `#FF6B6B→#D11F2B` badge « 1 » · `#C7C7CC→#8E8E93` (glyphes et ordre : voir la capture `ordinateur-conducteur-accueil.png`).
- Les badges chiffrés sont des **exemples** : en production ils reflètent les vrais compteurs.
- Menu du conducteur : « Prime Fleet · Fichier · Mon véhicule · Saisir · Aide » ; nom à droite « Sara Martin ».

### 5.4 Boutons
- `.btn` : hauteur 28px, padding `0 12px`, rayon 8px, fond `#0A0A0A`, texte blanc 600. `.btn.q` (secondaire) : fond `rgba(0,0,0,.06)`, texte `#1D1D1F`. Dans une ligne de liste : hauteur 26px, 12px.
- Contrôle segmenté `.seg` : fond `rgba(0,0,0,.06)`, rayon 8px, padding 2px ; item `3px 10px` rayon 6px ; actif fond blanc + ombre 1px, texte 600 noir.
- Onglets `.tabs` : item `8px 12px`, gris `#6C6C70`/500 ; actif noir/700 avec soulignement `inset 0 -2px 0 #0A0A0A`.

### 5.5 Pastilles, puces, plaque, avatar
- Puce `.chip` : 12px/600, `3px 10px`, rayon 999px, fond `rgba(0,0,0,.06)` ; variante rouge `#FDECEA`/`#B0221B` ; orange `#FFF1D6`/`#8A5300`.
- Pastille IA `.ai` / `.ia` : 11px (10.5px en liste)/600, `#1E6B32` sur `#E6F4EA`, rayon 999px : « Lue automatiquement ».
- Badge numérique `.bdg2` : fond `#F5A623`, blanc, 11px/700, rayon 9px, padding `1px 7px`.
- Point d'état `.dot` 8px : vert `#34C759`, orange `#F5A623`, rouge `#E5202E`, gris `#AEAEB2`.
- Plaque d'immatriculation `.plate` : bord `1.5px #1D1D1F`, rayon 5px, 13px/700, espacement .04em ; bandeau gauche bleu `#1F4BB8`, texte blanc 10px, padding `2px 4px` ; padding droit 6px, `gap:6px`.
- Avatar rond : 36px (liste) / 40px (compte) / 96px (fiche). Initiales blanches 700. Couleur unie par conducteur (indigo `#5E5CE6` par défaut) ; fiche : dégradé `#8E8CFF→#5E5CE6` + ombre `0 8px 20px rgba(94,92,230,.3)` ; compte gestionnaire : dégradé `#3A3A3C→#0A0A0A`.

### 5.6 Listes et lignes
- Ligne de l'accueil `.row` : grille `40px | flexible | 120px | 110px`, `gap:12px`, padding `9px 10px`, rayon 10px ; lignes impaires fond `rgba(255,255,255,.55)` ; icône de type `.ty` 36px rayon 10px, glyphe 20px blanc, couleur du type (§2.1) ; échéance `.due` 13px/600 (rouge/orange/vert).
- Ligne Finder `.vr` : grille `34px | flexible | auto`, `gap:10px`, padding `9px 8px`, rayon 10px ; icône `.vi` 34px (fond `rgba(0,0,0,.06)`, glyphe 19px `#3A3A3C`) ; sélectionnée : fond `#0A0A0A`, texte blanc, secondaire `rgba(255,255,255,.7)`, icône `rgba(255,255,255,.14)`, rouge `#FF8A8A`.
- Colonne latérale `.side` : fond `rgba(240,240,245,.55)`, filet droit ; titre de section `.sg` 11px/600 `#8E8E93` ; item `.si` padding `6px 8px`, rayon 7px ; actif fond `rgba(0,0,0,.08)` 600.
- Colonne centrale `.mid` : fond `rgba(255,255,255,.4)` ; détail `.det` : fond `rgba(255,255,255,.6)`.
- Recherche `.srch` : hauteur 30px, rayon 8px, fond `rgba(0,0,0,.06)`, loupe 14px `#8E8E93`.

### 5.7 Illustrations
- Véhicule `.pic` : 180×110 (conducteur : 150×90), rayon 16px, fond `linear-gradient(160deg,#EEF1F6,#E3E7EE)`, camionnette/voiture en SVG (voir DESIGN-ICONES.md : les illustrations de véhicule y figurent) à 150px de large.
- **Reçu** `.rcpt` : fond `#FFFEF8`, `"SF Mono"`, 9.5px, rayon 4px, rotation −2°, filet pointillé `1px dashed #bbb`.
- **Avis d'amende** `.avis` : blanc, mono 10px, rotation −1.5°, filet haut `6px solid #1F4BB8`.

### 5.8 Calendrier (Échéances)
Grille 7×5, bordures `1px rgba(0,0,0,.07)`, numéro de jour 24×24 rond aligné à droite ; **aujourd'hui = rond `#E5202E`, chiffre blanc 700** ; week-end `rgba(0,0,0,.02)` ; hors mois `#AEAEB2` ; pastille d'échéance 11px/600 blanc, `3px 7px`, rayon 6px, couleur du type ; **fait** : fond `rgba(0,0,0,.07)`, gris, barré ; **prévue/estimée** : fond blanc, texte `#5E5CE6`, contour **pointillé** 1.5px `#5E5CE6` ; **sélectionnée** : double anneau `0 0 0 2px #fff, 0 0 0 4px #E5202E`.

### 5.9 Réglages (style Réglages Système)
Colonne gauche `.sts` fond `rgba(240,240,245,.6)`, items 13px, pastille d'icône 22px rayon 6px (glyphe 14px) ; actif `#0A84FF` texte blanc. Groupes `.grp2` blancs rayon 12 ; titre de groupe `.gt` 12px/600 `#6C6C70` ; ligne `.gr` : libellé 13px/500 + aide 11.5px `#8E8E93` ; **interrupteur** 38×22px rayon 11px, éteint `#E3E3E8`, allumé `#34C759`, bouton rond 18px blanc (décalé de 2px / 18px).

### 5.10 Feuille modale desktop (Envoyer une facture)
`.sheet` posée sur la fenêtre atténuée : voir DESIGN-ECRANS.md (écran 9). Champ `.inp` : hauteur 30px, rayon 7px, fond blanc, liseré `0 0 0 .5px rgba(0,0,0,.18)` ; **focus** : `0 0 0 3px rgba(10,132,255,.35), 0 0 0 1px #0A84FF`, curseur bleu 1.5px ; placeholder `#AEAEB2`.

### 5.11 Connexion, formulaires et états vides (phase 1, validés)
- **Fenêtre d'authentification** `.auth` (connexion 440px, inscription 560px, mot de passe 460px) : fenêtre en verre §5.2 posée sur le fond, barre de menus réduite à « Prime Fleet » + date, **pas de dock** avant la connexion. Contenu centré (connexion, mot de passe) ou aligné à gauche (inscription), padding `30px 38px 26px`.
- **Champ de formulaire** `.fld` : étiquette 11.5px/500 `#6C6C70` au-dessus ; champ `.inp.l` hauteur **38px**, rayon 9px, 14px ; focus bleu §5.10 ; mot de passe en points noirs (`letter-spacing:2px`) ; lien « Afficher » en `#0A84FF` 13px/600 à droite.
- **Bouton plein** `.btn.big` : hauteur 42px, pleine largeur, rayon 10px, 14px/600, noir.
- **Règles de mot de passe** `.rules` : ligne 12.5px ; pastille 16px ; remplie = fond `#34C759` + coche blanche, texte `#1E6B32` ; non remplie = cercle bordé 1.5px `#C7C7CC`, texte `#6C6C70`. **Règle validée : 12 caractères minimum, au moins une lettre et un chiffre, différent du mot de passe temporaire.**
- **Pastille d'icône d'écran** `.aic` : 60×60, rayon 17, dégradé `#FFD36B→#F5A623`, ombre `0 6px 14px rgba(245,166,35,.35)`, icône blanche 28px.
- **Étapes de démarrage** `.stp` : carte `rgba(255,255,255,.85)` rayon 14, rond numéroté 34px (actif noir/blanc, sinon `rgba(0,0,0,.07)`), bouton à droite ; étape non disponible : fond `rgba(255,255,255,.5)`, contenu à .7.
- **État vide** `.emp` / `.memp` : rond gris `rgba(0,0,0,.06)` 64px avec icône 30–34px `#8E8E93`, titre 17–20px/700, texte 13–14px `#6C6C70` (max 290px), bouton noir. **Actions indisponibles = opacité .45** (jamais masquées) avec la raison écrite en clair.
- **Mot de passe temporaire** : pastille de succès verte `#34C759` 48px (coche blanche), boîte `.pbox` blanche rayon 12 (liseré `0 0 0 .5px rgba(0,0,0,.14)`), `"SF Mono"` 26px/600 (23px sur mobile), 12 caractères en 3 groupes de 4 ; encart orange `.dl45` (mobile `.dl45m`) « Affiché une seule fois ». Même feuille pour la création et la réinitialisation.
- Icônes ajoutées (même style, voir DESIGN-ICONES.md) : cadenas, coche, copier, équipe, retour (chevron), kilomètre (jauge), carburant.

### 5.12 Véhicules, documents, affectations (phase 2, validés)
- **Fiches réduites** : en phase 2, la fiche véhicule n'a que 3 onglets (Aperçu · Documents · Affectations) et la fiche conducteur 4 (Aperçu · Permis et qualifications · Documents · Affectations). Pas de cartes ni d'encadrés d'échéances, coûts, entretiens, sinistres, activité. Ils se rajoutent avec leur phase.
- **Ligne de document** `.ln.dr` : pastille de format `.dx` (10px/700 blanc, rayon 6, `padding:5px 6px`, min 34px ; PDF `#E5202E`, JPG/PNG `#5E5CE6`), nom 13.5px/700, métadonnées 11.5px `#8E8E93`, lien « Ouvrir » `#0A84FF`.
- **Zone de dépôt** `.dz` : bord pointillé 2px `rgba(0,0,0,.18)`, rayon 14, fond `rgba(255,255,255,.6)`, centré. États : **envoi** (`.dz.fl` : carte avec pastille, nom, progression, barre `.pbar` 6px `#0A84FF` sur `rgba(0,0,0,.08)`) ; **erreur** (`.dz.er` : bord `#D11F2B`, fond `#FDECEA`, titre `#B0221B`, lien de sortie). Bouton principal indisponible `.btn.off` : fond `rgba(0,0,0,.12)`, texte `#8E8E93`. Messages : « Fichier trop lourd » (limite 10 Mo) ; « Format non accepté » (PDF, JPG ou PNG).
- **Aperçu de document** : page blanche sur fond `rgba(0,0,0,.05)`, ombre `0 6px 16px rgba(0,0,0,.15)`, métadonnées, « Télécharger » (noir) et « Supprimer » (texte rouge).
- **Puces de permis** `.pchip` : hauteur 30, min 44px, rayon 15, 13px/600 ; actif `#0A0A0A` texte blanc ; inactif `rgba(0,0,0,.06)`.
- **Action destructive** : lien rouge `#D11F2B` 13px/600 en bas à gauche de la feuille (Archiver le véhicule, Désactiver ce conducteur). **Confirmation** : alerte `.alr` (400px, rayon 16, `rgba(252,252,254,.96)`, pastille ambre 52px, titre 16px, texte 12.5px, boutons égaux « Annuler » + bouton plein rouge `.btn.dng` `#D11F2B`). Le bouton rouge plein n'existe **que** dans cette alerte.
- **Étape faite** `.stp.done` : rond vert `#34C759` 34px, coche blanche ; étape non disponible grisée avec « Bientôt disponible ».
- **Affectations** : point vert = en cours, point gris `#AEAEB2` = terminée ; dates au format `4 mars 2025 → en cours`. Date de début obligatoire, l'affectation précédente est clôturée la veille.
- **Statut du véhicule** : contrôle segmenté `.segs` « En service / En atelier » dans « Modifier le véhicule » (le nouveau véhicule est En service par défaut). **Version** : champ facultatif séparé du modèle (« Master » + « L2H2 135 ch »). **Disponibilité du conducteur** : contrôle segmenté « Actif / En congé » dans « Modifier le conducteur » ; un conducteur en congé porte la puce orange `.chip.a2` « En congé » dans sa fiche et le texte orange « En congé » (`#B26A00`) dans la liste.
- **Filtres de la liste Conducteurs** (ordinateur) : barre latérale en 3 groupes — Équipe (Tous les conducteurs, Actifs, En congé, Sans véhicule), Permis (Permis B, C, CE, D), Archive (Désactivés) — chaque item avec son compteur ; un clic filtre la colonne centrale dont le titre devient celui du filtre. **Mobile** : pastilles `.mchips` défilantes horizontalement (Tous, Actifs, En congé, Sans véhicule, Permis ⌄, Désactivés) ; « Permis ⌄ » ouvre un menu iOS (Tous les permis, B, C, CE, D avec compteurs, bouton « Annuler »).
- Icônes ajoutées : archive, envoi, téléchargement, crayon, croix, corbeille (DESIGN-ICONES.md).

## 6. Composants mobile (iPhone)

- **Cadre** : 410×864 incluant 10px de cadre noir `#0B0B0C`, rayon 56px → écran utile **390×844**. **En production, l'application remplit simplement l'écran du téléphone : le cadre noir, l'île dynamique, la barre d'état et l'indicateur d'accueil sont ceux du vrai iPhone, ils ne sont pas à dessiner.** Il faut en revanche respecter les marges (zones sûres : haut 58px, bas jusqu'au-dessus du dock).
- **Écrans d'authentification mobiles** `.mauth` : padding `48px 6px 0`, logo 76px, titre 30px/700 (26px pour « Choisissez votre mot de passe »), champs `.mfi` (blanc, rayon 14, padding `8px 14px`, étiquette 11.5px, valeur 16px, marge 10px), gros bouton `.mcta`, pied 13px `#6C6C70`. Pas de dock avant la connexion.
- **Contenu** `.scr` : padding `58px 16px 0`.
- **Barre d'état** (maquette seulement) : 15px, heure en gras.
- **Titre large** `.mh` : marge `8px 4px 14px` ; titre 34px/700 ; sous-titre 13px `#6C6C70` ; avatar rond 38px à droite (dégradé noir).
- **Barre de navigation d'écran** `.mnav` : retour bleu `#0A84FF` (chevron 22px + libellé) et action ronde `.rb` 34px à droite.
- **Carte** `rgba(255,255,255,.8)` (hero) ou `.85` (autres), rayon 20–24px ; **KPI** `.mk3` 3 colonnes `gap:8px`, rayon 16px, valeur 22px/700.
- **Groupe de lignes** `.mgrp` : fond `rgba(255,255,255,.85)`, rayon 20px ; ligne `.mrow` `12px 14px`, `gap:12px`, filet `.5px rgba(0,0,0,.1)` ; pastille d'icône `.mic` 36px rayon 10px glyphe 20px ; bouton d'action `.mbtn` (30px, 12.5px/600, noir).
- **Statuts** `.mst` 12px/600 : rouge `#C2312B`, orange `#9A5B00`, vert `#1F7A35`, gris `#8E8E93`.
- **Chips de filtre** `.mchips` : hauteur 30px, rayon 15px, `rgba(255,255,255,.75)` ; actif noir blanc. **Segmenté** `.mseg` : fond `rgba(120,120,128,.16)`, rayon 10px.
- **Recherche** `.msrch` : hauteur 36px, rayon 12px, `rgba(120,120,128,.14)`.
- **Dock** `.mdock` : 5 icônes 54×54 (rayon 15px), `left/right:16px`, `bottom:26px`, hauteur 76px, rayon 30px, fond `rgba(255,255,255,.55)` flou 30px ; ordre **gestionnaire** : Accueil (logo) · Véhicules `#5AC8FA→#007AFF` · Conducteurs `#A28BFF→#5E5CE6` · Échéances `#FF6B6B→#D11F2B` (badge) · Plus `#C7C7CC→#8E8E93` ; **conducteur** : voir la capture `mobile-conducteur-accueil.png` et la source. Glyphes : DESIGN-ICONES.md. Pastilles rouges identiques au desktop.
- **Feuille** `.sheetm` : fond **opaque `#F6F6FA`**, rayon `30px 30px 0 0`, de `top:52px` au bas ; en-tête `.sheh` (Annuler bleu | titre 17px/700 | action) ; champs blancs rayon 14px.
- **Clavier numérique** `.kp` 3 colonnes `gap:8px`, touches hauteur 54px, rayon 12px, blanc, chiffre 24px, ombre `0 1px 0 rgba(0,0,0,.22)`.
- **Visée photo** (`.phone.dk`) : fond noir, cadre de visée `.vfw` hauteur 540px rayon 20px `linear-gradient(#2B2B2D,#1A1A1C)`, 4 coins jaunes `#FFD60A` de 34px (trait 4px, rayon 10px), déclencheur `.shutter` 72px (anneau blanc 4px + disque 58px).
- **Alerte d'archivage iOS** (§ 6.2) : voile `rgba(0,0,0,.3)`, boîte 270px rayon 16 fond `rgba(248,248,250,.97)`, titre 17px/700, texte 13px `#3A3A3C`, deux actions séparées par un filet `.5px` : « Annuler » en bleu `#0A84FF`, « Archiver » en rouge `#D11F2B` 600.
- **Zone de dépôt mobile** `.mdz` : carte blanche rayon 16 ; erreur : bord `1.5px #D11F2B`, fond `#FDECEA`, centrée. Bouton indisponible `.mcta.off`. Liste de documents : lignes `.mrow` avec pastille de format 36px (PDF `#E5202E`, JPG `#5E5CE6`) et chevron `#C7C7CC`.
- **Gros bouton** `.mcta` : hauteur 52px, rayon 26px, fond noir, 16px/600 ; variante `.q` : fond `rgba(255,255,255,.85)` texte `#1D1D1F`, sans ombre.
- **Gros boutons conducteur** `.c4` : grille 2×2, `gap:10px`, carte `rgba(255,255,255,.88)` rayon 20px, icône 44px rayon 13px.

## 7. Icônes et logo

- **Logo** (fichiers officiels dans `docs/identite/`) : « Le compteur ». SVG 100×100 : carré noir `#0A0A0A` rayon **23**, arc blanc `M30.2 73.8 A28 28 0 1 1 69.8 73.8` trait **9** bouts ronds, aiguille rouge `#E5202E` `M50 54 L64 38` trait **7**, pivot rouge cercle (50,54) r **7**, trois graduations blanches `M34 54 H38 M50 38 V42 M62 54 H66` trait **5**. Mot-symbole : « Prime » en gras (point du i en rouge) + « Fleet » en medium, police Inter Display.
- **Icônes d'interface** : SVG en ligne, trait 2px, bouts ronds ; code exact dans `docs/DESIGN-ICONES.md` (**les copier ; ne pas utiliser de bibliothèque d'icônes**).
- Icônes PWA : `docs/identite/compteur-icone-192.png`, `-512.png`, `-maskable-512.png`, `compteur-apple-touch-180.png`, `compteur-icone.svg`, `compteur-icone-maskable.svg`.

## 8. Adaptation au navigateur (ce qui change, rien d'autre)

- **Ordinateur** : la maquette est un plateau de **1440×900** avec des fenêtres positionnées en pixels. En production, reproduire la **même composition** (barre de menus 30px en haut, fenêtres en verre aux mêmes tailles relatives, dock en bas) ; pour les écrans plus petits ou plus grands, garder **les largeurs de colonnes fixes** (200/360/flexible, 190/flexible/340, 180/flexible/400, 250/flexible) et laisser les colonnes flexibles s'étirer. Au-dessous de ~1000px de large, **passer à la version mobile** (le gestionnaire sur téléphone voit les écrans mobiles).
- **Mobile** : remplir l'écran (largeur 390 de référence), jamais de cadre de téléphone.
- Le gestionnaire utilise les écrans ordinateur **et** mobile selon la largeur ; le conducteur est surtout sur mobile (PWA installée).
- Tout état non montré dans les maquettes (chargement, vide, erreur) : **demander** à Hamdi ou réutiliser le motif le plus proche (carte blanche, texte `#6C6C70`, pas de nouvel élément graphique).

## 9. Écrans (liste et correspondance avec les captures)

Les détails (disposition + textes exacts) sont dans **`docs/DESIGN-ECRANS.md`**.

### Ordinateur (1440×900)
| # | Écran | Rôle | Capture |
|---|---|---|---|
| 1 | Accueil | gestionnaire | `ordinateur-gestionnaire-accueil.png` |
| 2 | Véhicules (Finder 3 colonnes) | gestionnaire | `ordinateur-gestionnaire-vehicules.png` |
| 3 | Conducteurs | gestionnaire | `ordinateur-gestionnaire-conducteurs.png` |
| 4 | Échéances (calendrier) | gestionnaire | `ordinateur-gestionnaire-echeances.png` |
| 5 | Coûts | gestionnaire | `ordinateur-gestionnaire-couts.png` |
| 6 | Sinistres et amendes | gestionnaire | `ordinateur-gestionnaire-sinistres.png` |
| 7 | Réglages | gestionnaire | `ordinateur-gestionnaire-reglages.png` |
| 8 | Accueil | conducteur | `ordinateur-conducteur-accueil.png` |
| 9 | Envoyer une facture (feuille) | conducteur | `ordinateur-conducteur-facture.png` |

### Mobile (410×864)
| # | Écran | Rôle | Capture |
|---|---|---|---|
| M1 | Accueil | gestionnaire | `mobile-gestionnaire-accueil.png` |
| M2 | Véhicules | gestionnaire | `mobile-gestionnaire-vehicules.png` |
| M3 | Fiche véhicule | gestionnaire | `mobile-gestionnaire-fiche-vehicule.png` |
| M4 | Conducteurs | gestionnaire | `mobile-gestionnaire-conducteurs.png` |
| M5 | Fiche conducteur | gestionnaire | `mobile-gestionnaire-fiche-conducteur.png` |
| M6 | Échéances | gestionnaire | `mobile-gestionnaire-echeances.png` |
| M7 | Coûts | gestionnaire | `mobile-gestionnaire-couts.png` |
| M8 | Facture à vérifier | gestionnaire | `mobile-gestionnaire-facture-a-verifier.png` |
| M9 | Amende | gestionnaire | `mobile-gestionnaire-amende.png` |
| M10 | Réglages | gestionnaire | `mobile-gestionnaire-reglages.png` |
| M11 | Accueil | conducteur | `mobile-conducteur-accueil.png` |
| M12 | Kilométrage | conducteur | `mobile-conducteur-kilometrage.png` |
| M13 | Ajouter un plein | conducteur | `mobile-conducteur-plein.png` |
| M14 | Photographier une facture | conducteur | `mobile-conducteur-photo-facture.png` |
| M15 | Facture lue | conducteur | `mobile-conducteur-facture-lue.png` |
| M16 | Signaler une anomalie | conducteur | `mobile-conducteur-anomalie.png` |
| M17 | Mon véhicule et mes documents | conducteur | `mobile-conducteur-mon-vehicule.png` |

> Numérotation : dans `DESIGN-ECRANS.md` les écrans mobiles sont numérotés M1 à M17 dans cet ordre.

### Phase 1 — écrans ajoutés (validés le 19 décembre 2026)
| # | Écran | Capture ordinateur | Capture mobile |
|---|---|---|---|
| P1 | Connexion | `ordinateur-connexion.png` | `mobile-connexion.png` |
| P2 | Inscription (entreprise + premier gestionnaire) | `ordinateur-inscription.png` | `mobile-inscription.png` |
| P3 | Changement de mot de passe obligatoire | `ordinateur-mot-de-passe-obligatoire.png` | `mobile-mot-de-passe-obligatoire.png` |
| P4 | Accueil gestionnaire, espace vide | `ordinateur-gestionnaire-accueil-vide.png` | `mobile-gestionnaire-accueil-vide.png` |
| P5 | Conducteurs, liste vide | `ordinateur-gestionnaire-conducteurs-vide.png` | `mobile-gestionnaire-conducteurs-vide.png` |
| P6 | Accueil conducteur, sans véhicule | `ordinateur-conducteur-accueil-sans-vehicule.png` | `mobile-conducteur-accueil-sans-vehicule.png` |
| P7 | Nouveau conducteur (feuille) | `ordinateur-gestionnaire-nouveau-conducteur.png` | `mobile-gestionnaire-nouveau-conducteur.png` |
| P8 | Mot de passe temporaire affiché une fois (création et réinitialisation) | `ordinateur-mot-de-passe-temporaire.png` | `mobile-mot-de-passe-temporaire.png` |

Détail et textes exacts : section « Phase 1 » de `DESIGN-ECRANS.md`.

### Phase 2 — écrans et états ajoutés (validés le 19 décembre 2026)
Détail et textes exacts : section « Phase 2 » de `DESIGN-ECRANS.md` (écrans Q1 à Q15 ordinateur, QM1 à QM14 mobile). Captures : même dossier, noms `ordinateur-*` et `mobile-*` ci-dessous.
| Écran | Ordinateur | Mobile |
|---|---|---|
| Véhicules, liste vide | `ordinateur-gestionnaire-vehicules-vide` | `mobile-vehicules-vide` |
| Nouveau véhicule | `ordinateur-nouveau-vehicule` | `mobile-nouveau-vehicule` |
| Modifier le véhicule | `ordinateur-modifier-vehicule` | `mobile-modifier-vehicule` |
| Fiche véhicule réduite | `ordinateur-fiche-vehicule-reduite` | `mobile-fiche-vehicule-reduite` |
| Documents du véhicule | `ordinateur-fiche-vehicule-documents` | `mobile-documents-vehicule` |
| Ajouter un document | `ordinateur-ajouter-document` | — |
| Envoi en cours | `ordinateur-ajouter-document-envoi` | `mobile-ajouter-document-envoi` |
| Erreur d'envoi | `ordinateur-ajouter-document-erreur` (trop lourd) | `mobile-ajouter-document-format-refuse` |
| Aperçu d'un document | `ordinateur-apercu-document` | `mobile-apercu-document` |
| Changer de conducteur / Affecter un véhicule | `ordinateur-changer-conducteur` | `mobile-affecter-vehicule` |
| Fiche conducteur réduite | `ordinateur-fiche-conducteur-reduite` | `mobile-fiche-conducteur-reduite` |
| Modifier le conducteur | `ordinateur-modifier-conducteur` | `mobile-modifier-conducteur` |
| Archiver le véhicule | `ordinateur-archiver-vehicule` | `mobile-archiver-vehicule` |
| Accueil conducteur avec véhicule | `ordinateur-conducteur-accueil-avec-vehicule` | `mobile-conducteur-accueil-avec-vehicule` |
| Accueil gestionnaire, étapes 1 et 2 faites | `ordinateur-gestionnaire-accueil-etapes-faites` | `mobile-gestionnaire-accueil-etapes-faites` |

**Ajouts validés le 19 décembre 2026 (statut, version, disponibilité, filtres)** : les captures `ordinateur-nouveau-vehicule`, `ordinateur-modifier-vehicule`, `ordinateur-modifier-conducteur`, `mobile-nouveau-vehicule`, `mobile-modifier-vehicule` et `mobile-modifier-conducteur` **remplacent** les versions précédentes (mêmes noms de fichiers). Nouvelles captures : `ordinateur-conducteurs-filtres`, `ordinateur-conducteurs-filtre-conge`, `mobile-conducteurs-filtres`, `mobile-conducteurs-filtre-conge`, `mobile-conducteurs-filtre-permis`.

Rappel : le séparateur du dock avant « Réglages » est présent partout (les captures de phase 1 ont été refaites).

### Phase 5 — espace conducteur (validée le 19 décembre 2026)
Détail et textes exacts : section « Phase 5 » de `DESIGN-ECRANS.md` (S1 à S15 ordinateur, SM1 à SM18 mobile). Source : `maquettes/source/maquettes.html`, onglet « Phase 5 » (fichier `phase5.html` chargé par la page, à ouvrir par un serveur web local). Les écrans conducteur des sections 8, 9 et M11 à M17 restent la référence pour ce qu'ils montrent.
| N° | Écran | Capture |
|---|---|---|
| S1 | Saisir le kilométrage, en feuille | `phase5-ordinateur-01` |
| S2 | Kilométrage à vérifier | `phase5-ordinateur-02` |
| S3 | Ajouter un plein, en feuille | `phase5-ordinateur-03` |
| S4 | Signaler une anomalie, en feuille | `phase5-ordinateur-04` |
| S5 | Facture déposée, lecture en cours | `phase5-ordinateur-05` |
| S6 | Mon historique | `phase5-ordinateur-06` |
| S7 | Mon historique, suivi d'une anomalie | `phase5-ordinateur-07` |
| S8 | Mon véhicule | `phase5-ordinateur-08` |
| S9 | Accueil du gestionnaire, vue « Activité » | `phase5-ordinateur-09` |
| S10 | Anomalie reçue | `phase5-ordinateur-10` |
| S11 | Marquer une anomalie réglée | `phase5-ordinateur-11` |
| S12 | Fiche véhicule, onglet Activité | `phase5-ordinateur-12` |
| S13 | Fiche conducteur, onglet Activité | `phase5-ordinateur-13` |
| S14 | Réglages, Application conducteur | `phase5-ordinateur-14` |
| S15 | E-mail « ne doit pas rouler » (vu dans Mail) | `phase5-ordinateur-15` |
| SM1 | Installer l'application (iPhone) | `phase5-mobile-01` |
| SM2 | L'icône sur l'écran d'accueil | `phase5-mobile-02` |
| SM3 | Kilométrage à vérifier | `phase5-mobile-03` |
| SM4 | Saisie enregistrée | `phase5-mobile-04` |
| SM5 | Hors ligne | `phase5-mobile-05` |
| SM6 | Facture, lecture en cours | `phase5-mobile-06` |
| SM7 | Facture illisible | `phase5-mobile-07` |
| SM8 | Anomalie envoyée | `phase5-mobile-08` |
| SM9 | Mon historique | `phase5-mobile-09` |
| SM10 | Suivi d'une anomalie | `phase5-mobile-10` |
| SM11 | Mes factures | `phase5-mobile-11` |
| SM12 | Facture refusée | `phase5-mobile-12` |
| SM13 | Réglages du conducteur | `phase5-mobile-13` |
| SM14 | Activité des conducteurs | `phase5-mobile-14` |
| SM15 | Anomalie reçue | `phase5-mobile-15` |
| SM16 | Marquer réglée | `phase5-mobile-16` |
| SM17 | Fiche véhicule, activité | `phase5-mobile-17` |
| SM18 | Réglages, Application conducteur | `phase5-mobile-18` |

## 10. Comportements montrés par les maquettes (à implémenter tels quels)

- **Échéances** : rappels à 30, 15 et 3 jours, relance chaque lundi tant qu'une échéance dépassée n'est pas régularisée, résumé hebdomadaire (réglages éditables).
- **Factures** : une photo est lue automatiquement (IA gratuite), les champs sont pré-remplis, la pastille « Lue automatiquement · à vérifier » s'affiche, le gestionnaire choisit **Valider la dépense / Corriger / Refuser**, la photo est conservée comme justificatif.
- **Amendes** : le conducteur est retrouvé tout seul d'après l'affectation à la date et l'heure ; compte à rebours de **45 jours** pour désigner ; bouton « Désigner … » en un clic.
- **Mot de passe temporaire** : affiché une seule fois à la création d'un conducteur et à la réinitialisation ; le conducteur doit en choisir un nouveau à sa première connexion.
- **Kilométrage** : gros chiffre + clavier numérique + différence avec la veille ; seul le compteur est à saisir sur une facture lue.
- **Couleur seulement quand il y a une action** (voir §2.1).

## 11. Interdits (résumé)

1. Ne rien inventer : pas de nouvelle couleur, police, ombre, icône, composant ni libellé. En cas d'absence → demander.
2. Ne pas utiliser les designs refusés (Liquid Glass chargé, version minimaliste de Véhicules, logos en lettres).
3. Pas de bibliothèque d'icônes, de framework CSS ni d'étape de build : CSS natif + SVG en ligne (contrainte du projet : PHP natif, sans compilateur).
4. Pas de mode sombre, pas de dégradés ou d'arrondis « maison ».
5. Les noms de classes des maquettes ne sont pas à reprendre obligatoirement ; **les valeurs, si**.
6. Après chaque page développée, la comparer à sa capture PNG (mêmes marges, mêmes tailles, mêmes couleurs) avant de la déclarer terminée.

### Phase 6 — sinistres et amendes (validée le 20 décembre 2026)
Détail et textes exacts : section « Phase 6 » de `DESIGN-ECRANS.md` (A1 à A15 ordinateur, AM1 à AM12 mobile). Source : `maquettes/source/maquettes.html`, onglet « Phase 6 » (fichier `phase6.html` chargé par la page, à ouvrir par un serveur web local).
| N° | Écran | Capture |
|---|---|---|
| A1 | Sinistres et amendes, état vide | `phase6-ordinateur-01` |
| A2 | Ajouter, en feuille | `phase6-ordinateur-02` |
| A3 | Avis lu, à vérifier | `phase6-ordinateur-03` |
| A4 | Conducteur à choisir | `phase6-ordinateur-04` |
| A5 | Désigner le conducteur | `phase6-ordinateur-05` |
| A6 | Amende désignée | `phase6-ordinateur-06` |
| A7 | Payer une amende | `phase6-ordinateur-07` |
| A8 | Contester une amende | `phase6-ordinateur-08` |
| A9 | Déclarer un sinistre | `phase6-ordinateur-09` |
| A10 | Sinistre en cours | `phase6-ordinateur-10` |
| A11 | Clore le sinistre | `phase6-ordinateur-11` |
| A12 | Fiche conducteur, onglet Amendes et sinistres | `phase6-ordinateur-12` |
| A13 | Réglages › Amendes et sinistres | `phase6-ordinateur-13` |
| A14 | E-mail « amendes à désigner » (vu dans Mail) | `phase6-ordinateur-14` |
| A15 | E-mail au conducteur désigné (vu dans Mail) | `phase6-ordinateur-15` |
| AM1 | Amendes et sinistres | `phase6-mobile-01` |
| AM2 | Avis photographié et lu | `phase6-mobile-02` |
| AM3 | Désigner, en feuille | `phase6-mobile-03` |
| AM4 | Amende désignée | `phase6-mobile-04` |
| AM5 | Payer, en feuille | `phase6-mobile-05` |
| AM6 | Sinistre en cours | `phase6-mobile-06` |
| AM7 | Sinistre à déclarer | `phase6-mobile-07` |
| AM8 | Accueil conducteur avec « Sinistre » | `phase6-mobile-08` |
| AM9 | Sinistre, étape 1 | `phase6-mobile-09` |
| AM10 | Sinistre, étape 2 | `phase6-mobile-10` |
| AM11 | Sinistre envoyé | `phase6-mobile-11` |
| AM12 | Amende désignée, côté conducteur | `phase6-mobile-12` |

### Phase 7 — commercialisation et italien (validée le 20 décembre 2026)
Détail et textes exacts : section « Phase 7 » de `DESIGN-ECRANS.md` (C1 à C13 ordinateur, CM1 à CM9 mobile). Source : `maquettes/source/maquettes.html`, onglet « Phase 7 » (fichier `phase7.html` chargé par la page, à ouvrir par un serveur web local).
| N° | Écran | Capture |
|---|---|---|
| C1 | Inscription avec l'essai gratuit | `phase7-ordinateur-01` |
| C2 | Accueil pendant l'essai | `phase7-ordinateur-02` |
| C3 | Réglages › Abonnement, pendant l'essai | `phase7-ordinateur-03` |
| C4 | Récapitulatif avant paiement | `phase7-ordinateur-04` |
| C5 | Retour après le paiement | `phase7-ordinateur-05` |
| C6 | Réglages › Abonnement, forfait actif | `phase7-ordinateur-06` |
| C7 | 16e véhicule : forfait supérieur | `phase7-ordinateur-07` |
| C8 | Paiement refusé | `phase7-ordinateur-08` |
| C9 | Essai terminé, lecture seule | `phase7-ordinateur-09` |
| C10 | Résilier | `phase7-ordinateur-10` |
| C11 | Réglages › Entreprise : pays, langue, facturation | `phase7-ordinateur-11` |
| C12 | L'application en italien : Multe e sinistri | `phase7-ordinateur-12` |
| C13 | E-mail « fin de l'essai » (vu dans Mail) | `phase7-ordinateur-13` |
| CM1 | Accueil pendant l'essai | `phase7-mobile-01` |
| CM2 | Choisir un forfait | `phase7-mobile-02` |
| CM3 | Récapitulatif | `phase7-mobile-03` |
| CM4 | Forfait actif | `phase7-mobile-04` |
| CM5 | Paiement refusé | `phase7-mobile-05` |
| CM6 | Lecture seule, gestionnaire | `phase7-mobile-06` |
| CM7 | Espace en pause, conducteur | `phase7-mobile-07` |
| CM8 | Accueil conducteur en italien | `phase7-mobile-08` |
| CM9 | Choisir sa langue | `phase7-mobile-09` |

### Accueil v2 — widgets, fenêtres de détail et animations (validée le 20 décembre 2026)
Détail et textes exacts : section « Accueil v2 » de `DESIGN-ECRANS.md` (H1 à H3 et HM1 à HM3 pour l'accueil, W1 à W13 et WM1 à WM3 pour les fenêtres de détail). Animations : `ANIMATIONS.md`. Source : onglets « Accueil v2 » et « Fenêtres de détail des widgets » (fichiers `accueilv2.html` et `accueilv2b.html`).
| N° | Écran | Capture |
|---|---|---|
| H1 | Gestionnaire · Accueil, flotte en activité | `accueil2-ordinateur-01` |
| H2 | Gestionnaire · Accueil au début, pendant l'essai | `accueil2-ordinateur-02` |
| H3 | Conducteur · Accueil | `accueil2-ordinateur-03` |
| HM1 | Haut de page | `accueil2-mobile-01` |
| HM2 | En faisant défiler | `accueil2-mobile-02` |
| HM3 | Conducteur · accueil | `accueil2-mobile-03` |
| W1 | Détail · Flotte | `details-ordinateur-01` |
| W2 | Détail · Conducteurs | `details-ordinateur-02` |
| W3 | Détail · Coût réel du mois | `details-ordinateur-03` |
| W4 | Détail · Rendez-vous pris | `details-ordinateur-04` |
| W5 | Détail · Kilomètres du mois | `details-ordinateur-05` |
| W6 | Détail · Factures à vérifier | `details-ordinateur-06` |
| W7 | Détail · Activité des conducteurs | `details-ordinateur-07` |
| W8 | Détail · Anomalies | `details-ordinateur-08` |
| W9 | Détail · Amendes et sinistres | `details-ordinateur-09` |
| W10 | Détail · Kilométrage non saisi | `details-ordinateur-10` |
| W11 | Détail · Abonnement | `details-ordinateur-11` |
| W12 | Conducteur · Détail de « Mon véhicule » | `details-ordinateur-12` |
| W13 | Conducteur · Détail de « Mes kilomètres » | `details-ordinateur-13` |
| WM1 | Gestionnaire · Coût du mois | `details-mobile-01` |
| WM2 | Gestionnaire · Anomalies | `details-mobile-02` |
| WM3 | Conducteur · Mon véhicule | `details-mobile-03` |
