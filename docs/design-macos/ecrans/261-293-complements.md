# Écrans 261 à 293 : Compléments

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : selon l'écran.

## Comment lire ce fichier

Chaque écran donne : sa capture, quand il s'ouvre, où mènent ses commandes, puis son HTML allégé. Les textes et les valeurs `style` sont exacts. Les attributs `style` deviennent des classes CSS dans l'application (CSP). Les nombres et les noms sont des exemples.

| Balise | Signification |
|---|---|
| `<dessin nom="…" taille="…" trait="…"/>` | Icône ou illustration de `design-macos/ICONES.md` |
| `<plaque texte="…" hauteur="…"/>` | Plaque dessinée par `composants/plaque.js` |
| `<fond/>` | Fond d'écran de l'application |
| `<feux/>` | Pastilles rouge, jaune, verte de la fenêtre |
| `<barre-de-menus/>`, `<dock/>` | Éléments communs, voir `DESIGN-MACOS.md` § 5 et § 6 |
| `<ecran-derriere numero="…"/>` | L'écran visible derrière, assombri par `.dim` |

Un numéro après → est un numéro d'écran.

## Liste

| N° | Écran | Support | S'ouvre |
|---|---|---|---|
| 261 | Menu Ajouter | Ordinateur | « Ajouter » de 001 |
| 262 | Menu Fichier | Ordinateur | « Fichier » dans la barre de menus |
| 263 | Recherche | Ordinateur | Loupe de la barre de menus |
| 264 | Choix d'une date | Ordinateur | Clic sur un champ de date (ordinateur) |
| 265 | Liste ouverte | Ordinateur | Clic sur un champ à liste (ordinateur) |
| 266 | Ajouter une étape | Ordinateur | « Ajouter une étape » de 131 |
| 267 | Déclaré à l'assureur | Ordinateur | Dossier pas encore déclaré |
| 268 | Ajouter une qualification | Ordinateur | « Ajouter une qualification », ou « Modifier » |
| 269 | Informations pour désigner | Ordinateur | Encadré « Pour désigner » de 077 ; menu 270 |
| 270 | Menu contextuel, conducteur | Ordinateur | Clic droit sur un conducteur |
| 271 | Réinitialiser le mot de passe | Ordinateur | « Réinitialiser le mot de passe » |
| 272 | Nouveau type d'échéance | Ordinateur | « Ajouter un type » de 152 |
| 273 | Nouvelle catégorie | Ordinateur | « Ajouter une catégorie » de 153 |
| 274 | Vérifier le kilométrage | Ordinateur | « Vérifier » un relevé |
| 275 | Lien envoyé | Ordinateur | « Envoyer le lien » de 031 |
| 276 | Nouveau mot de passe | Ordinateur | Lien de l'e-mail 280 |
| 277 | Changer mon mot de passe | Ordinateur | « Changer » de 202 |
| 278 | Chargement d'une page | Ordinateur | Page dont les données tardent plus de 300 ms |
| 279 | Page impossible à charger | Ordinateur | Données impossibles à charger |
| 280 | E-mail, nouveau mot de passe | Ordinateur | Demande de nouveau mot de passe |
| 281 | Plus | Téléphone | Icône Plus du Dock (téléphone) |
| 282 | Ajouter une amende ou un sinistre | Téléphone | + de 140 |
| 283 | Actions sur un conducteur | Téléphone | Appui long sur un conducteur |
| 284 | Déclarer un sinistre | Téléphone | « Déclarer un sinistre » |
| 285 | Ajouter une étape | Téléphone | « Ajouter une étape » de 147 |
| 286 | Clore le sinistre | Téléphone | « Clore » de 147 |
| 287 | Contester l'amende | Téléphone | « Contester » de 142 |
| 288 | Vérifier le kilométrage | Téléphone | Relevé à vérifier (téléphone) |
| 289 | Modifier un réglage | Téléphone | Ligne de 166 ou de 173 |
| 290 | Lien envoyé | Téléphone | Lien demandé (téléphone) |
| 291 | Nouveau mot de passe | Téléphone | Lien ouvert sur le téléphone |
| 292 | Changer mon mot de passe | Téléphone | « Mot de passe » de 229 |
| 293 | Chargement | Téléphone | Page qui charge (téléphone) |

## 261 · Menu Ajouter

- Capture : `docs/maquettes/macos/ecrans/ordinateur-261-menu-ajouter.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-261`
- S'ouvre : « Ajouter » de 001
- Commandes : → 012, 025, 093, 106, 133

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/> (non assombri)
<div class="mn" role="menu" style="left: 402px; top: 108px; width: 236px">
 <button class="h"><span>Un véhicule</span><span class="">⌘1</span></button>
 <button><span>Un conducteur</span><span class="mut">⌘2</span></button>
 <button><span>Une échéance</span><span class="mut">⌘3</span></button>
 <button><span>Une dépense</span><span class="mut">⌘4</span></button>
 <button><span>Une amende ou un sinistre</span><span class="mut">⌘5</span></button></div>
```

## 262 · Menu Fichier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-262-menu-fichier.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-262`
- S'ouvre : « Fichier » dans la barre de menus
- Commandes : Aujourd'hui, Réglages, Se déconnecter. Même aspect pour « Aide » (Prime Fleet) ; « Saisir » du conducteur : Kilométrage, Plein, Facture, Anomalie, Déclarer un sinistre

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/> (non assombri)
<div class="mn" role="menu" style="left: 106px; top: 34px; width: 236px">
 <button class="h"><span>Aujourd'hui</span><span class=""></span></button>
 <button><span>Réglages</span><span class="mut">⌘,</span></button>
 <hr class="hr" style="margin: 6px 11px">
 <button><span>Se déconnecter</span><span class="mut"></span></button></div>
```

## 263 · Recherche

- Capture : `docs/maquettes/macos/ecrans/ordinateur-263-recherche.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-263`
- S'ouvre : Loupe de la barre de menus
- Commandes : Résultats pendant la frappe ; ↑ ↓ et ⏎ ; Échap ferme

```html
<div style="position: absolute; inset: 0">
 <fond/>
 <barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
 <section class="win" style="left: 24px; top: 44px; width: 628px; height: 744px; display: flex; flex-direction: column">
  <div style="height: 60px; flex: none; padding: 0 16px 0 20px; display: flex; align-items: center; gap: 10px">
   <feux/><b style="font-size: 15px; margin-left: 10px; margin-right: auto">Aujourd'hui</b><span class="cap seg">
    <button aria-pressed="true">Échéances</button>
    <button aria-pressed="false">Activité</button></span><span class="cap">
    <button class="ic" aria-label="Exporter"><dessin nom="exporter" taille="17" trait="2"/></button></span>
   <button class="go">Ajouter</button></div>
  <div style="flex: 1; padding: 10px 28px 0; display: flex; flex-direction: column; gap: 16px">
   <div>
    <h1 style="font-size: 30px; line-height: 1.12; font-weight: 700; letter-spacing: -.03em">2 échéances à traiter cette semaine</h1>
    <p class="mut" style="font-size: 14px; margin-top: 6px">12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.</p></div>
   <div style="position: relative; height: 188px; border-radius: 22px; overflow: hidden; background: linear-gradient(180deg,#E3EBF5 0%,#F1F5FA 66%,#D9E1EC 66.5%,#EDF1F6 100%); padding: 18px 20px; display: flex; flex-direction: column"><dessin nom="fourgon" style="position: absolute; right: 12px; bottom: 14px; width: 318px"/><span class="red" style="font-weight: 650; position: relative">Dépassé de 2 jours</span>
    <h2 style="font-size: 21px; font-weight: 700; letter-spacing: -.02em; margin-top: 2px; position: relative">Contrôle technique</h2><span style="margin-top: 4px; position: relative">Renault Master · Karim B.</span><span style="margin-top: 9px; position: relative"><plaque texte="GE-482-KL" hauteur="25"/></span>
    <button class="go" style="margin-top: auto; align-self: flex-start; position: relative">Prendre rendez-vous</button></div>
   <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0">
    <div>
     <div class="big red" style="font-size: 26px">1</div>
     <div class="mut" style="margin-top: 5px">En retard</div></div>
    <div>
     <div class="big amb" style="font-size: 26px">5</div>
     <div class="mut" style="margin-top: 5px">Sous 30 jours</div></div>
    <div>
     <div class="big" style="font-size: 26px">1</div>
     <div class="mut" style="margin-top: 5px">Véhicule immobilisé</div></div>
    <div>
     <div class="big" style="font-size: 26px">3</div>
     <div class="mut" style="margin-top: 5px">Factures à vérifier</div></div></div>
   <div style="display: flex; flex-direction: column">
    <div style="display: flex; align-items: center; gap: 13px; height: 57px"><span class="app sm a-fac"><dessin nom="ico-assurance"/></span>
     <div style="flex: 1"><b style="font-size: 14px; font-weight: 650">Assurance · Peugeot Partner</b>
      <div class="mut" style="display: flex; align-items: center; gap: 7px; margin-top: 2px"><plaque texte="FT-219-RB" hauteur="17"/>Contrat AXA Pro</div></div><b class="amb" style="font-weight: 650">Dans 4 jours</b>
     <button class="soft" style="width: 96px">Renouveler</button></div>
    <hr class="hr" style="margin-left: 51px">
    <div style="display: flex; align-items: center; gap: 13px; height: 57px"><span class="app sm a-con"><dessin nom="ico-entretien"/></span>
     <div style="flex: 1"><b style="font-size: 14px; font-weight: 650">Vidange · Citroën Jumpy</b>
      <div class="mut">À 30 000 km, compteur 29 410 km</div></div><b class="amb" style="font-weight: 650">Dans 590 km</b>
     <button class="soft" style="width: 96px">Planifier</button></div>
    <hr class="hr" style="margin-left: 51px">
    <div style="display: flex; align-items: center; gap: 13px; height: 57px"><span class="app sm a-cou"><dessin nom="ico-permis"/></span>
     <div style="flex: 1"><b style="font-size: 14px; font-weight: 650">Permis C · Sara M.</b>
      <div class="mut">Visite médicale obligatoire</div></div><b class="amb" style="font-weight: 650">Dans 18 jours</b>
     <button class="soft" style="width: 96px">Prévenir</button></div>
    <hr class="hr" style="margin-left: 51px">
    <div style="display: flex; align-items: center; gap: 13px; height: 57px"><span class="app sm a-pne"><dessin nom="ico-pneu"/></span>
     <div style="flex: 1"><b style="font-size: 14px; font-weight: 650">Pneus hiver · Ford Transit</b>
      <div class="mut">Montage avant le 15 janvier</div></div><b class="grn" style="font-weight: 650">Dans 27 jours</b>
     <button class="soft" style="width: 96px">Planifier</button></div></div></div>
  <div style="height: 56px; flex: none; border-top: 1px solid rgba(12,20,40,.08); padding: 0 20px 0 28px; display: flex; align-items: center; justify-content: space-between"><span class="mut">Rappels par e-mail 30, 15 et 3 jours avant</span>
   <button class="soft">Voir les 23 échéances</button></div></section>
 <div style="position: absolute; left: 672px; top: 44px; width: 744px; height: 744px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 16px">
  <button class="wd"><span class="wt blu">Flotte</span><span style="position: relative; display: block; margin: 2px auto 0; width: 84px; height: 84px"><dessin nom="anneau-flotte" taille="84" style="transform: rotate(-90deg)"/><span class="big" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 32px">12</span></span><span style="margin-top: auto; font-size: 12px; line-height: 1.35; font-weight: 500; text-align: center">10 en service<br><span class="mut">1 en atelier · 1 libre</span></span></button>
  <button class="wd"><span class="wt" style="color: #4B3FD0">Conducteurs</span><span style="margin-top: 12px"><span class="big">9</span> <span class="mut">actifs</span></span><span style="display: flex; margin-top: auto"><span class="av" style="background: #E08500; width: 32px; height: 32px; font-size: 11.5px">KB</span><span class="av" style="background: #5346D6; width: 32px; height: 32px; font-size: 11.5px; margin-left: -8px; outline: 2px solid #F2F5FA">SM</span><span class="av" style="background: #1B8A41; width: 32px; height: 32px; font-size: 11.5px; margin-left: -8px; outline: 2px solid #F2F5FA">ID</span><span class="av" style="background: #0A63E8; width: 32px; height: 32px; font-size: 11.5px; margin-left: -8px; outline: 2px solid #F2F5FA">JP</span><span class="av" style="background: #E0E3EA; color: #3A3C42; width: 32px; height: 32px; font-size: 11.5px; margin-left: -8px; outline: 2px solid #F2F5FA">+5</span></span><span style="margin-top: 9px; font-size: 12px; font-weight: 500">1 en congé</span></button>
  <button class="wd" style="grid-column: span 2"><span class="wt grn">Coût réel · décembre</span><span style="display: flex; justify-content: space-between; margin-top: 8px"><span><span class="big" style="display: block">4 236 €</span><span style="display: block; margin-top: 7px">0,23 €/km <b class="grn" style="font-weight: 650">−4 %</b></span></span><span class="mut" style="font-size: 12px; text-align: right; line-height: 1.6">Le plus cher<br><b style="color: #16171A; font-size: 13px">Master · 0,41 €/km</b></span></span><span style="display: flex; align-items: flex-end; gap: 9px; margin-top: auto"><span style="flex: 1; text-align: center; font-size: 11px; color: #5A5C63"><span style="display: block; height: 27px; border-radius: 8px; background: #C9D3E0; margin-bottom: 4px"></span>juil.</span><span style="flex: 1; text-align: center; font-size: 11px; color: #5A5C63"><span style="display: block; height: 32px; border-radius: 8px; background: #C9D3E0; margin-bottom: 4px"></span>août</span><span style="flex: 1; text-align: center; font-size: 11px; color: #5A5C63"><span style="display: block; height: 26px; border-radius: 8px; background: #C9D3E0; margin-bottom: 4px"></span>sept.</span><span style="flex: 1; text-align: center; font-size: 11px; color: #5A5C63"><span style="display: block; height: 33px; border-radius: 8px; background: #C9D3E0; margin-bottom: 4px"></span>oct.</span><span style="flex: 1; text-align: center; font-size: 11px; color: #5A5C63"><span style="display: block; height: 38px; border-radius: 8px; background: #C9D3E0; margin-bottom: 4px"></span>nov.</span><span style="flex: 1; text-align: center; font-size: 11px; font-weight: 650"><span style="display: block; height: 36px; border-radius: 8px; background: linear-gradient(180deg,#3FC46C,#13803B); margin-bottom: 4px"></span>déc.</span></span></button>
  <button class="wd" style="grid-column: span 2; flex-direction: row; gap: 18px"><span style="width: 92px; display: flex; flex-direction: column"><span class="wt red">Samedi</span><span style="font-size: 62px; line-height: 1; font-weight: 300; letter-spacing: -.05em; margin-top: 4px">19</span><span class="mut" style="margin-top: auto; font-size: 12px">3 rendez-vous sous 3 semaines</span></span><span style="flex: 1; display: flex; flex-direction: column; justify-content: space-between"><span style="display: flex; gap: 11px; align-items: center"><span style="width: 40px; height: 40px; border-radius: 12px; background: #DDF2F6; color: #0B6479; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; font-weight: 700; font-size: 15px"><span style="font-size: 10.5px; font-weight: 600">mar.</span>22</span><span><b style="font-weight: 650; display: block">Pneus hiver · Transit</b><span class="mut" style="font-size: 12px">9:00, Norauto Bobigny</span></span></span><span style="display: flex; gap: 11px; align-items: center"><span style="width: 40px; height: 40px; border-radius: 12px; background: #E6E3FC; color: #4236B8; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; font-weight: 700; font-size: 15px"><span style="font-size: 10.5px; font-weight: 600">lun.</span>28</span><span><b style="font-weight: 650; display: block">Révision · Trafic</b><span class="mut" style="font-size: 12px">14:00, Garage Durand</span></span></span><span style="display: flex; gap: 11px; align-items: center"><span style="width: 40px; height: 40px; border-radius: 12px; background: #DDF3E3; color: #1B7036; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; font-weight: 700; font-size: 15px"><span style="font-size: 10.5px; font-weight: 600">janv.</span>6</span><span><b style="font-weight: 650; display: block">Visite médicale · Sara M.</b><span class="mut" style="font-size: 12px">10:30</span></span></span></span></button>
  <button class="wd ink"><span class="wt">Kilomètres</span><dessin nom="compteur-widget" style="width: 142px; margin: 4px 0 0"/><span style="display: flex; justify-content: space-between; align-items: baseline; margin-top: auto"><span class="big" style="font-size: 25px">18 240</span><b style="color: #6FE093; font-size: 12px">+6 %</b></span></button>
  <button class="wd"><span class="wt amb">Factures</span><span class="big" style="margin-top: 12px">3</span><span class="mut" style="margin-top: 3px">à vérifier</span><span style="margin-top: auto"><b style="font-weight: 650; display: block">Total · 68,40 €</b><span class="mut" style="font-size: 12px">Karim B., il y a 4 min</span></span></button>
  <div class="wd" style="grid-column: span 2; grid-row: span 2; padding: 16px 18px 8px"><span style="display: flex; justify-content: space-between"><span class="wt">Activité des conducteurs</span>
    <button class="blu" style="font-weight: 600; font-size: 12.5px">Tout voir</button></span>
   <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-around; margin-top: 6px">
    <div style="display: flex; gap: 12px; align-items: center"><span class="av" style="background: #E08500">KB</span><span style="flex: 1"><b style="font-weight: 650; display: block">Karim a envoyé une facture</b><span class="mut" style="font-size: 12px">Total Énergies, 68,40 €</span></span><span class="mut" style="font-size: 12px">4 min</span></div>
    <hr class="hr" style="margin-left: 48px">
    <div style="display: flex; gap: 12px; align-items: center"><span class="av" style="background: #0A63E8">JP</span><span style="flex: 1"><b style="font-weight: 650; display: block">Julien signale une anomalie</b><span class="mut" style="font-size: 12px">Jumpy, voyant pression des pneus</span></span><span class="mut" style="font-size: 12px">1 h</span></div>
    <hr class="hr" style="margin-left: 48px">
    <div style="display: flex; gap: 12px; align-items: center"><span class="av" style="background: #1B8A41">ID</span><span style="flex: 1"><b style="font-weight: 650; display: block">Inès a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Partner, 41 288 km</span></span><span class="mut" style="font-size: 12px">8:12</span></div>
    <hr class="hr" style="margin-left: 48px">
    <div style="display: flex; gap: 12px; align-items: center"><span class="av" style="background: #0A63E8">JP</span><span style="flex: 1"><b style="font-weight: 650; display: block">Julien a ajouté un plein</b><span class="mut" style="font-size: 12px">Jumpy, 52 L pour 94,10 €</span></span><span class="mut" style="font-size: 12px">hier</span></div>
    <hr class="hr" style="margin-left: 48px">
    <div style="display: flex; gap: 12px; align-items: center"><span class="av" style="background: #5346D6">SM</span><span style="flex: 1"><b style="font-weight: 650; display: block">Sara a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Transit, 64 905 km</span></span><span class="mut" style="font-size: 12px">hier</span></div></div></div>
  <button class="wd"><span class="wt" style="color: #B33A06">Anomalies</span><span class="big" style="margin-top: 12px">2</span><span class="mut" style="margin-top: 3px">ouvertes</span><span style="margin-top: auto; line-height: 1.5"><b style="font-weight: 650">Jumpy</b> pneus<br><b style="font-weight: 650">Master</b> freins</span></button>
  <button class="wd"><span class="wt red">Amendes</span><span class="big" style="margin-top: 12px">2</span><span class="mut" style="margin-top: 3px">à désigner</span><span style="margin-top: auto; line-height: 1.5"><b class="amb" style="font-weight: 650">Avant le 26 janv.</b><br>1 sinistre en cours</span></button>
  <button class="wd"><span class="wt blu">Sans relevé</span><span class="big" style="margin-top: 12px">2</span><span class="mut" style="margin-top: 3px">depuis 3 jours</span><span style="margin-top: auto"><b style="font-weight: 650; display: block">Léa T. · Clio</b><span class="blu" style="font-weight: 600">Relancer</span></span></button>
  <button class="wd"><span class="wt">Abonnement</span><span class="big" style="margin-top: 12px; font-size: 30px">12<span style="font-size: 18px; color: #5A5C63"> / 15</span></span><span class="mut" style="margin-top: 4px">véhicules</span><span style="display: block; height: 8px; border-radius: 4px; background: rgba(12,20,40,.12); margin-top: auto; overflow: hidden"><span style="display: block; width: 80%; height: 100%; border-radius: 4px; background: #16171A"></span></span><span style="font-size: 12px; margin-top: 8px; font-weight: 500">59 € HT le 29 déc.</span></button></div>
 <dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/></div>
<div class="dim" style="background: rgba(16,28,54,.18)"></div>
<div class="mn" style="left: 400px; top: 150px; width: 640px; padding: 12px; border-radius: 28px">
 <label style="display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 12px"><span class="mut" style="display: flex"><dessin nom="loupe" taille="22" trait="2"/></span>
  <input aria-label="Rechercher" value="Karim" style="border: 0; background: none; outline: none; width: 100%; font-size: 21px; font-weight: 500"></label>
 <hr class="hr" style="margin: 6px 11px">
 <h2 style="font-size: 12px; font-weight: 650; color: #545B68; padding: 6px 9px 3px">Conducteurs</h2>
 <button style="height: 54px; width: 100%; border-radius: 14px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: #DFEAFB"><span class="av" style="background: #E08500; width: 36px; height: 36px; font-size: 13px">KB</span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px; font-weight: 600">Karim Benali</b><span class="mut">Renault Master · GE-482-KL</span></span><span class="mut">⏎</span></button>
 <h2 style="font-size: 12px; font-weight: 650; color: #545B68; padding: 8px 9px 3px">Véhicules</h2>
 <button style="height: 54px; width: 100%; border-radius: 14px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; "><span class="app sm a-veh" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-vehicules"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px; font-weight: 600">Renault Master</b><span class="mut">GE-482-KL · Karim B.</span></span></button>
 <h2 style="font-size: 12px; font-weight: 650; color: #545B68; padding: 8px 9px 3px">Factures</h2>
 <button style="height: 54px; width: 100%; border-radius: 14px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; "><span class="app sm a-fac" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px; font-weight: 600">Total Énergies · 68,40 €</b><span class="mut">Envoyée par Karim B. le 18 déc.</span></span></button>
 <button style="height: 54px; width: 100%; border-radius: 14px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; "><span class="app sm a-fac" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px; font-weight: 600">Total Énergies · 71,20 €</b><span class="mut">Envoyée par Karim B. le 9 déc.</span></span></button></div>
```

## 264 · Choix d'une date

- Capture : `docs/maquettes/macos/ecrans/ordinateur-264-choix-d-une-date.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-264`
- S'ouvre : Clic sur un champ de date (ordinateur)
- Commandes : Choix d'un jour ferme le calendrier. Téléphone : sélecteur du système

```html
<ecran-derriere numero="093" nom="Nouvelle échéance"/> (non assombri)
<div class="mn" style="left: 388px; top: 460px; width: 290px; padding: 12px; border-radius: 24px">
 <div style="display: flex; align-items: center; gap: 6px; min-width: 0; "><b style="font-weight: 650; flex: 1; font-size: 15px; padding-left: 8px">Décembre 2027</b>
  <button aria-label="Mois précédent" class="soft" style="width: 32px; height: 32px; border-radius: 16px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="chevron-gauche" taille="15" trait="2.4"/></button>
  <button aria-label="Mois suivant" class="soft" style="width: 32px; height: 32px; border-radius: 16px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="chevron-droite" taille="15" trait="2.4"/></button></div>
 <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; justify-items: center; align-items: center; padding: 8px 4px 4px"><span class="mut" style="font-size: 11.5px; font-weight: 600">L</span><span class="mut" style="font-size: 11.5px; font-weight: 600">M</span><span class="mut" style="font-size: 11.5px; font-weight: 600">M</span><span class="mut" style="font-size: 11.5px; font-weight: 600">J</span><span class="mut" style="font-size: 11.5px; font-weight: 600">V</span><span class="mut" style="font-size: 11.5px; font-weight: 600">S</span><span class="mut" style="font-size: 11.5px; font-weight: 600">D</span><span></span><span></span>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">1</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">2</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">3</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">4</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">5</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">6</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">7</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">8</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">9</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">10</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">11</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">12</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">13</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">14</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">15</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">16</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; background: #16171A; color: #fff; font-weight: 700">17</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">18</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">19</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">20</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">21</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">22</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">23</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">24</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">25</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">26</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">27</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">28</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">29</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">30</button>
  <button style="width: 34px; height: 34px; border-radius: 17px; font-size: 13.5px; font-weight: 500; ">31</button></div></div>
```

## 265 · Liste ouverte

- Capture : `docs/maquettes/macos/ecrans/ordinateur-265-liste-ouverte.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-265`
- S'ouvre : Clic sur un champ à liste (ordinateur)
- Commandes : Choix ferme la liste. Téléphone : sélecteur du système

```html
<ecran-derriere numero="093" nom="Nouvelle échéance"/> (non assombri)
<div class="mn" role="menu" style="left: 388px; top: 378px; width: 326px">
 <button class="h"><span>Contrôle technique</span><span class=""><dessin nom="coche" taille="15" trait="2.6"/></span></button>
 <button><span>Assurance</span><span class="mut"></span></button>
 <button><span>Entretien</span><span class="mut"></span></button>
 <button><span>Pneus</span><span class="mut"></span></button>
 <button><span>Équipements</span><span class="mut"></span></button>
 <button><span>Lavage intérieur</span><span class="mut"></span></button></div>
```

## 266 · Ajouter une étape

- Capture : `docs/maquettes/macos/ecrans/ordinateur-266-ajouter-une-etape.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-266`
- S'ouvre : « Ajouter une étape » de 131
- Commandes : L'étape s'ajoute au suivi

```html
<ecran-derriere numero="131" nom="Sinistre en cours"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter une étape" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 560px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter une étape</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Accrochage parking · Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <label class="fl">Étape
   <input value="Expertise"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date
    <button class="sl "><span>Mercredi 23 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Note (facultatif)
    <input value="Expert M. Leroy"></label></div>
  <div class="fl">Pièces (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Courrier, devis, facture. 5 fichiers au plus.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter l'étape</button></div></section>
```

## 267 · Déclaré à l'assureur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-267-declare-a-l-assureur.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-267`
- S'ouvre : Dossier pas encore déclaré
- Commandes : Passe le dossier à « Chez l'assureur »

```html
<ecran-derriere numero="131" nom="Sinistre en cours"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Déclaré à l'assureur" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 560px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Déclaré à l'assureur</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Accrochage parking · Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="mut" style="font-size: 14px; margin-top: -4px">Assureur : AXA Entreprises · contrat FL-88213</div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date de déclaration
    <button class="sl "><span>Mercredi 4 novembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">N° de dossier (facultatif)
    <input value="AX-2611-0042"></label></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">C'est déclaré</button></div></section>
```

## 268 · Ajouter une qualification

- Capture : `docs/maquettes/macos/ecrans/ordinateur-268-ajouter-une-qualification.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-268`
- S'ouvre : « Ajouter une qualification », ou « Modifier »
- Commandes : Crée l'échéance liée

```html
<ecran-derriere numero="074" nom="Fiche, permis"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter une qualification" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 560px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter une qualification</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Sara Martin</div></div><span class="av" style="background: #5346D6; width: 44px; height: 44px; font-size: 15px">SM</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Type
   <button class="sl "><span>Visite médicale</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Obtenue le (facultatif)
    <button class="sl "><span>6 janvier 2022</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Valable jusqu'au
    <button class="sl "><span>6 janvier 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="fl">Document (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Certificat ou attestation.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter</button></div></section>
```

## 269 · Informations pour désigner

- Capture : `docs/maquettes/macos/ecrans/ordinateur-269-informations-pour-designer.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-269`
- S'ouvre : Encadré « Pour désigner » de 077 ; menu 270
- Commandes : Champs repris dans 135

```html
<ecran-derriere numero="077" nom="Fiche, amendes et sinistres"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Informations pour désigner" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 640px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Informations pour désigner</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Sara Martin</div></div><span class="av" style="background: #5346D6; width: 44px; height: 44px; font-size: 15px">SM</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="mut" style="font-size: 14px; margin-top: -4px">Demandées par antai.gouv.fr pour désigner Sara comme conductrice. Visibles seulement par les gestionnaires et par elle.</div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date de naissance
    <button class="sl "><span>22 mai 1991</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Lieu de naissance
    <input value="Montreuil (93)"></label></div>
  <label class="fl">Adresse
   <input value="4 rue Victor Hugo, 93100 Montreuil"></label>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">N° de permis
    <input value="110593101284"></label>
   <div class="fl">Délivré le
    <button class="sl "><span>18 juin 2010</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Par
    <input value="Préfecture 93"></label></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 270 · Menu contextuel, conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-270-menu-contextuel-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-270`
- S'ouvre : Clic droit sur un conducteur
- Commandes : → 073, 072, 269, 271, 080

```html
<ecran-derriere numero="024" nom="Conducteurs"/> (non assombri)
<div class="mn" role="menu" style="left: 392px; top: 176px; width: 262px">
 <button class="h"><span>Ouvrir la fiche</span><span class="">⏎</span></button>
 <button><span>Affecter un véhicule</span><span class="mut">›</span></button>
 <button><span>Envoyer le lien d'installation</span><span class="mut"></span></button>
 <hr class="hr" style="margin: 6px 11px">
 <button><span>Modifier</span><span class="mut">⌘E</span></button>
 <button><span>Informations pour désigner</span><span class="mut"></span></button>
 <button><span>Réinitialiser le mot de passe</span><span class="mut"></span></button>
 <button class="red"><span>Désactiver…</span><span class="mut"></span></button></div>
```

## 271 · Réinitialiser le mot de passe

- Capture : `docs/maquettes/macos/ecrans/ordinateur-271-reinitialiser-le-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-271`
- S'ouvre : « Réinitialiser le mot de passe »
- Commandes : « Réinitialiser » → 079

```html
<ecran-derriere numero="024" nom="Conducteurs"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Réinitialiser le mot de passe de Sara ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="app a-fac" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-cadenas"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Réinitialiser le mot de passe de Sara ?</h2>
 <p style="margin-bottom: 8px">Son mot de passe actuel ne fonctionnera plus. Un mot de passe temporaire s'affichera une seule fois.</p>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Annuler</button>
  <button class="b k">Réinitialiser</button></div></section>
```

## 272 · Nouveau type d'échéance

- Capture : `docs/maquettes/macos/ecrans/ordinateur-272-nouveau-type-d-echeance.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-272`
- S'ouvre : « Ajouter un type » de 152
- Commandes : Ajouté dans « Vos types »

```html
<ecran-derriere numero="152" nom="Types d'échéances"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouveau type d'échéance" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 560px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouveau type d'échéance</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Pour<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Un véhicule</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Un conducteur</button></span></div>
  <label class="fl">Nom
   <input value="Lavage intérieur"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Revient
    <button class="sl "><span>Tous les 3 mois</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Ou tous les (km, facultatif)
    <input value=""></label></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter le type</button></div></section>
```

## 273 · Nouvelle catégorie

- Capture : `docs/maquettes/macos/ecrans/ordinateur-273-nouvelle-categorie.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-273`
- S'ouvre : « Ajouter une catégorie » de 153
- Commandes : Ajoutée dans « Vos catégories »

```html
<ecran-derriere numero="153" nom="Catégories de dépenses"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouvelle catégorie" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 480px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouvelle catégorie</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <label class="fl">Nom
   <input value="Péages et parking"></label>
  <div class="mut">Regroupée sous « Autre » dans le graphique, détaillée dans l'export.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter la catégorie</button></div></section>
```

## 274 · Vérifier le kilométrage

- Capture : `docs/maquettes/macos/ecrans/ordinateur-274-verifier-le-kilometrage.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-274`
- S'ouvre : « Vérifier » un relevé
- Commandes : Corriger, ou noter un changement de compteur

```html
<ecran-derriere numero="233" nom="Vue Activité"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Vérifier le kilométrage" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 560px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Vérifier le kilométrage</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">68 402 km saisis, soit 18 018 km de moins que la veille</b>Karim B., Renault Master, ce matin à 7:58.</span></div>
  <label class="fl">Valeur corrigée (km)
   <input value="86 402"><small>Dernière saisie valide : 86 420 km</small></label></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b">Le compteur a été changé</button>
  <button class="b k">Enregistrer la valeur</button></div></section>
```

## 275 · Lien envoyé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-275-lien-envoye.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-275`
- S'ouvre : « Envoyer le lien » de 031
- Commandes : Même message que le compte existe ou non ; « Renvoyer le lien » actif après 60 secondes

```html
<fond/>
<barre-de-menus texte="Prime Fleet Sam. 19 déc. 13:02"/>
<div class="gcard" style="left: 50%; top: calc(50% + 14px); width: 420px; transform: translate(-50%, -50%); padding: 34px 34px 26px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-cou" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-valide"/></span>
  <h1 style="font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Lien envoyé</h1>
  <p style="font-size: 14.5px; line-height: 1.4; color: #3F4756; text-wrap: balance">Si un compte existe pour hamdi@transports-martin.fr, un lien vient de partir. Il est valable 1 heure.</p></div>
 <button class="cta">Revenir à la connexion</button>
 <button class="lk" style="font-size: 14px">Renvoyer le lien</button></div>
```

## 276 · Nouveau mot de passe

- Capture : `docs/maquettes/macos/ecrans/ordinateur-276-nouveau-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-276`
- S'ouvre : Lien de l'e-mail 280
- Commandes : Lien expiré : message rouge de 030 avec « Ce lien n'est plus valable. Demandez-en un nouveau. »

```html
<fond/>
<barre-de-menus texte="Prime Fleet Sam. 19 déc. 13:02"/>
<div class="gcard" style="left: 50%; top: calc(50% + 14px); width: 420px; transform: translate(-50%, -50%); padding: 34px 34px 26px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-fac" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-cadenas"/></span>
  <h1 style="font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Nouveau mot de passe</h1>
  <p style="font-size: 14.5px; line-height: 1.4; color: #3F4756; text-wrap: balance">Choisissez un nouveau mot de passe pour hamdi@transports-martin.fr.</p></div>
 <div class="gf">
  <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
   <button class="sh">Afficher</button></span></div>
 <div class="gf">
  <label>Confirmer le nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Confirmer le nouveau mot de passe" type="password" value="abcdefghijklmn"></span></div>
 <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; padding: 0 4px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>12 caractères minimum</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Au moins une lettre et un chiffre</span></div></div>
 <button class="cta">Enregistrer et me connecter</button></div>
```

## 277 · Changer mon mot de passe

- Capture : `docs/maquettes/macos/ecrans/ordinateur-277-changer-mon-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-277`
- S'ouvre : « Changer » de 202
- Commandes : Message court « Mot de passe enregistré »

```html
<ecran-derriere numero="202" nom="Réglages"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Changer mon mot de passe" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 480px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Changer mon mot de passe</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 14px">
   <div class="gf">
    <label>Mot de passe actuel</label><span style="position: relative; display: flex">
     <input aria-label="Mot de passe actuel" type="password" value="abcdefghijkl"></span></div>
   <div class="gf">
    <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
     <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
     <button class="sh">Afficher</button></span></div>
   <div class="gf">
    <label>Confirmer le nouveau mot de passe</label><span style="position: relative; display: flex">
     <input aria-label="Confirmer le nouveau mot de passe" type="password" value="abcdefghijklmn"></span></div></div>
  <div class="mut">12 caractères minimum, avec une lettre et un chiffre.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 278 · Chargement d'une page

- Capture : `docs/maquettes/macos/ecrans/ordinateur-278-chargement-d-une-page.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-278`
- S'ouvre : Page dont les données tardent plus de 300 ms
- Commandes : Remplacé par le contenu, sans saut de mise en page

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut"></span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <div style="height: 66px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="height: 250px; background: #E9EEF6"></div>
  <div style="padding: 20px 28px; display: flex; flex-direction: column; gap: 14px"><span style="display: block; width: 46%; height: 26px; border-radius: 9px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 30%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; "><span style="display: block; width: 100%; height: 96px; border-radius: 18px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 100%; height: 96px; border-radius: 18px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 100%; height: 96px; border-radius: 18px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; "><span style="display: block; width: 100%; height: 190px; border-radius: 18px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 100%; height: 190px; border-radius: 18px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 279 · Page impossible à charger

- Capture : `docs/maquettes/macos/ecrans/ordinateur-279-page-impossible-a-charger.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-279`
- S'ouvre : Données impossibles à charger
- Commandes : « Réessayer »

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut"></span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span class="app a-sin" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="ico-nuage"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Impossible de charger les véhicules</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Le serveur ne répond pas. Rien n'est perdu.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Réessayer</button></div></div></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="height: 100%; display: flex; align-items: center; justify-content: center">
   <div class="mut" style="font-size: 14px">La fiche choisie apparaîtra ici.</div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 280 · E-mail, nouveau mot de passe

- Capture : `docs/maquettes/macos/ecrans/ordinateur-280-e-mail-nouveau-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-280`
- S'ouvre : Demande de nouveau mot de passe
- Commandes : → 276

```html
<fond/>
<barre-de-menus texte="Mail Fichier Édition Présentation Boîte aux lettres Message Fenêtre Aide Sam. 19 déc. 13:40"/>
<section class="win" style="left: 120px; top: 44px; width: 1200px; height: 820px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 330px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px">
  <feux/>
  <h2 style="font-size: 17px; font-weight: 700; padding: 2px 11px 10px">Boîte de réception</h2>
  <button style="width: 100%; border-radius: 14px; padding: 11px 13px; text-align: left; background: #DFEAFB"><span style="display: flex; justify-content: space-between"><b style="font-weight: 650; ">Prime Fleet</b><span class="mut" style="font-size: 12px">13:38</span></span><span style="display: block; font-size: 12.5px; margin-top: 2px; line-height: 1.35">Choisissez un nouveau mot de passe</span></button>
  <button style="width: 100%; border-radius: 14px; padding: 11px 13px; text-align: left; background: transparent"><span style="display: flex; justify-content: space-between"><b style="font-weight: 650; ">Prime Fleet</b><span class="mut" style="font-size: 12px">ven. 18 déc.</span></span><span style="display: block; font-size: 12.5px; margin-top: 2px; line-height: 1.35">Contrôle technique dépassé · Renault Master</span></button>
  <button style="width: 100%; border-radius: 14px; padding: 11px 13px; text-align: left; background: transparent"><span style="display: flex; justify-content: space-between"><b style="font-weight: 650; ">Prime Fleet</b><span class="mut" style="font-size: 12px">14 déc.</span></span><span style="display: block; font-size: 12.5px; margin-top: 2px; line-height: 1.35">Contrôle technique du Renault Master dans 3 jours</span></button>
  <button style="width: 100%; border-radius: 14px; padding: 11px 13px; text-align: left; background: transparent"><span style="display: flex; justify-content: space-between"><b style="font-weight: 650; ">Prime Fleet</b><span class="mut" style="font-size: 12px">8 déc.</span></span><span style="display: block; font-size: 12.5px; margin-top: 2px; line-height: 1.35">Assurance du Peugeot Partner dans 15 jours</span></button>
  <button style="width: 100%; border-radius: 14px; padding: 11px 13px; text-align: left; background: transparent"><span style="display: flex; justify-content: space-between"><b style="font-weight: 650; ">Prime Fleet</b><span class="mut" style="font-size: 12px">2 déc.</span></span><span style="display: block; font-size: 12.5px; margin-top: 2px; line-height: 1.35">Contrôle technique du Renault Master dans 15 jours</span></button></aside>
 <div style="position: absolute; left: 350px; right: 0; top: 0; bottom: 0; background: #F6F7FA; display: flex; flex-direction: column">
  <div style="padding: 20px 30px 16px; border-bottom: 1px solid rgba(12,20,40,.08); display: flex; gap: 13px; align-items: center"><span class="app a-pf" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="logo-volant"/></span>
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Prime Fleet</b><span class="mut">À : Hamdi</span></div><span class="mut">19 déc. 2026 à 13:38</span></div>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; padding: 26px 30px 0">
   <div style="width: 480px; max-width: 100%; background: #fff; border-radius: 22px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 10px 30px rgba(14,28,56,.1); padding: 28px 30px; font-size: 14.5px; line-height: 1.5">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><dessin nom="logo-volant" taille="34"/><b style="font-weight: 650; font-size: 17px; letter-spacing: -.02em">Prime Fleet</b></div>
    <h2 style="font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -.03em; margin: 22px 0 9px; color: #16171A">Choisissez un nouveau mot de passe</h2>
    <p style="color: #3B3E45">Bonjour Hamdi, vous avez demandé un nouveau mot de passe pour Prime Fleet. Le lien est valable 1 heure et ne sert qu'une fois.</p>
    <div style="height: 16px"></div>
    <button class="b k" style="height: 46px; border-radius: 23px; font-size: 15px">Choisir mon mot de passe</button>
    <div class="mut" style="font-size: 13px; margin-top: 16px">Vous n'avez rien demandé ? Ignorez cet e-mail, votre mot de passe ne change pas.</div></div>
   <div style="width: 480px; max-width: 100%; text-align: center; margin-top: 14px">
    <div class="mut" style="font-size: 12px">Transports Martin. Vous recevez cet e-mail parce qu'une demande a été faite avec votre adresse.</div></div></div></div></section>
```

## 281 · Plus

- Capture : `docs/maquettes/macos/ecrans/mobile-281-plus.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-281`
- S'ouvre : Icône Plus du Dock (téléphone)
- Commandes : → 115, 120, 140, 242, 165

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Plus</h1><span style="font-weight: 500; color: #24344C">Transports Martin</span></div><span class="av" style="background: #16171A; width: 42px; height: 42px; font-size: 15px">H</span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <button style="display: flex; align-items: center; gap: 13px; min-height: 66px; width: 100%; text-align: left"><span class="app sm a-cou" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-couts"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Coûts</b><span class="mut" style="font-size: 13.5px">4 236 € ce mois</span></span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
  <hr class="hr" style="margin-left: 55px">
  <button style="display: flex; align-items: center; gap: 13px; min-height: 66px; width: 100%; text-align: left"><span class="app sm a-fac" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Factures</b><span class="mut" style="font-size: 13.5px">À vérifier</span></span><span class="pil k-r">3</span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
  <hr class="hr" style="margin-left: 55px">
  <button style="display: flex; align-items: center; gap: 13px; min-height: 66px; width: 100%; text-align: left"><span class="app sm a-sin" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Amendes et sinistres</b><span class="mut" style="font-size: 13.5px">2 à désigner, 1 en cours</span></span><span class="pil k-r">2</span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
  <hr class="hr" style="margin-left: 55px">
  <button style="display: flex; align-items: center; gap: 13px; min-height: 66px; width: 100%; text-align: left"><span class="app sm a-veh" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Activité des conducteurs</b><span class="mut" style="font-size: 13.5px">2 anomalies ouvertes</span></span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
  <hr class="hr" style="margin-left: 55px">
  <button style="display: flex; align-items: center; gap: 13px; min-height: 66px; width: 100%; text-align: left"><span class="app sm a-reg" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-reglages"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Réglages</b><span class="mut" style="font-size: 13.5px">Entreprise, rappels, abonnement</span></span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 282 · Ajouter une amende ou un sinistre

- Capture : `docs/maquettes/macos/ecrans/mobile-282-ajouter-une-amende-ou-un-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-282`
- S'ouvre : + de 140
- Commandes : → 143, saisie manuelle, 284

```html
<ecran-derriere numero="140" nom="Amendes"/>
<div class="dim"></div>
<div style="position: absolute; left: 12px; right: 12px; bottom: 24px; display: flex; flex-direction: column; gap: 10px">
 <div style="border-radius: 28px; background: rgba(255,255,255,.97); padding: 4px 18px; box-shadow: 0 14px 40px rgba(8,18,42,.3)">
  <div class="mut" style="text-align: center; padding: 12px 0; font-size: 13.5px; font-weight: 600">Ajouter</div>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="21" trait="2"/></span>Photographier l'avis</button>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="envoyer-fichier" taille="21" trait="2"/></span>Choisir une photo ou un PDF</button>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="crayon" taille="21" trait="2"/></span>Saisir l'amende à la main</button>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="attention" taille="21" trait="2"/></span>Déclarer un sinistre</button></div>
 <button style="height: 54px; border-radius: 27px; background: #fff; font-size: 16.5px; font-weight: 650">Annuler</button></div>
```

## 283 · Actions sur un conducteur

- Capture : `docs/maquettes/macos/ecrans/mobile-283-actions-sur-un-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-283`
- S'ouvre : Appui long sur un conducteur
- Commandes : → 086, 087, 271, 080

```html
<ecran-derriere numero="081" nom="Conducteurs"/>
<div class="dim"></div>
<div style="position: absolute; left: 12px; right: 12px; bottom: 24px; display: flex; flex-direction: column; gap: 10px">
 <div style="border-radius: 28px; background: rgba(255,255,255,.97); padding: 4px 18px; box-shadow: 0 14px 40px rgba(8,18,42,.3)">
  <div class="mut" style="text-align: center; padding: 12px 0; font-size: 13.5px; font-weight: 600">Sara Martin</div>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="crayon" taille="21" trait="2"/></span>Modifier</button>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="affecter" taille="21" trait="2"/></span>Affecter un véhicule</button>
  <hr class="hr">
  <button class="" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="blu" style="display: flex"><dessin nom="cadenas" taille="21" trait="2"/></span>Réinitialiser le mot de passe</button>
  <hr class="hr">
  <button class="red" style="height: 56px; width: 100%; display: flex; align-items: center; gap: 15px; font-size: 16.5px; font-weight: 550"><span class="red" style="display: flex"><dessin nom="desactiver" taille="21" trait="2"/></span>Désactiver</button></div>
 <button style="height: 54px; border-radius: 27px; background: #fff; font-size: 16.5px; font-weight: 650">Annuler</button></div>
```

## 284 · Déclarer un sinistre

- Capture : `docs/maquettes/macos/ecrans/mobile-284-declarer-un-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-284`
- S'ouvre : « Déclarer un sinistre »
- Commandes : → 147

```html
<ecran-derriere numero="141" nom="Sinistres"/>
<div class="dim"></div>
<section role="dialog" aria-label="Déclarer un sinistre" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Déclarer un sinistre</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="fl">Type
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Accrochage</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Véhicule
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Ford Transit</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Conducteur
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Sara M.</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Date
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>3 nov., 10:40</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Lieu
    <input value="Bobigny" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div class="fl">Responsabilité
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Non responsable</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Autre véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Des blessés</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="false" style="width: 46px; height: 28px; border-radius: 14px; background: #C9CDD6; padding: 3px; flex: none; display: flex; justify-content: flex-start"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Photos et constat</span><span class="mut">Facultatif</span></button></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Déclarer</button></section>
```

## 285 · Ajouter une étape

- Capture : `docs/maquettes/macos/ecrans/mobile-285-ajouter-une-etape.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-285`
- S'ouvre : « Ajouter une étape » de 147
- Commandes : Comme 266

```html
<ecran-derriere numero="147" nom="Sinistre en cours"/>
<div class="dim"></div>
<section role="dialog" aria-label="Ajouter une étape" style="position: absolute; left: 0; right: 0; top: 200px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Ajouter une étape</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Accrochage parking · Ford Transit</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <label class="fl">Étape
   <input value="Expertise" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div class="fl">Date
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>23 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Note (facultatif)
   <input value="Expert M. Leroy" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre une pièce</span><span class="mut">Facultatif</span></button></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter l'étape</button></section>
```

## 286 · Clore le sinistre

- Capture : `docs/maquettes/macos/ecrans/mobile-286-clore-le-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-286`
- S'ouvre : « Clore » de 147
- Commandes : Comme 139

```html
<ecran-derriere numero="147" nom="Sinistre en cours"/>
<div class="dim"></div>
<section role="dialog" aria-label="Clore le sinistre" style="position: absolute; left: 0; right: 0; top: 120px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Clore le sinistre</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Accrochage parking · Ford Transit</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Réparations
    <input value="1 240 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Remboursé
    <input value="940 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Franchise payée
    <input value="300 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <div class="fl">Clos le
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>23 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 58px"><span style="flex: 1; min-width: 0">Reste à charge</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span class="big" style="font-size: 22px">300 €</span></b></div></div>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre la facture</span><span class="mut">Facultatif</span></button>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Ajouter 300 € aux coûts</b><span class="mut">Catégorie « Sinistres »</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Clore le sinistre</button></section>
```

## 287 · Contester l'amende

- Capture : `docs/maquettes/macos/ecrans/mobile-287-contester-l-amende.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-287`
- S'ouvre : « Contester » de 142
- Commandes : Comme 137

```html
<ecran-derriere numero="142" nom="Amende"/>
<div class="dim"></div>
<section role="dialog" aria-label="Contester l'amende" style="position: absolute; left: 0; right: 0; top: 120px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Contester l'amende</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Excès de vitesse · avis du 12 déc.</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Usurpée</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Vendu</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Volé</button>
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Autre</button></span></div></div>
  <label class="fl">Explication
   <textarea aria-label="Explication" style="height: 92px; font-size: 16px">Le Renault Master était au garage Norauto ce jour-là.</textarea></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Envoyée le
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>19 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Référence
    <input value="CT-2026-449102" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre une pièce</span><span class="mut">Facultatif</span></button>
  <button class="lk" style="font-size: 15px; height: 30px">Ouvrir antai.gouv.fr</button></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer la contestation</button></section>
```

## 288 · Vérifier le kilométrage

- Capture : `docs/maquettes/macos/ecrans/mobile-288-verifier-le-kilometrage.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-288`
- S'ouvre : Relevé à vérifier (téléphone)
- Commandes : Comme 274

```html
<ecran-derriere numero="242" nom="Activité"/>
<div class="dim"></div>
<section role="dialog" aria-label="Vérifier le kilométrage" style="position: absolute; left: 0; right: 0; top: 330px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Vérifier le kilométrage</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Renault Master · GE-482-KL</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">18 018 km de moins que la veille</b>68 402 km saisis par Karim B. à 7:58.</span></div>
  <label class="fl">Valeur corrigée (km)
   <input value="86 402" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer la valeur</button>
 <button class="lk" style="font-size: 15px; height: 42px; width: 100%; margin-top: 8px">Le compteur a été changé</button></section>
```

## 289 · Modifier un réglage

- Capture : `docs/maquettes/macos/ecrans/mobile-289-modifier-un-reglage.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-289`
- S'ouvre : Ligne de 166 ou de 173
- Commandes : Un champ, son nom, « Enregistrer » ; le titre reste « Modifier un réglage »

```html
<ecran-derriere numero="166" nom="Entreprise"/>
<div class="dim"></div>
<section role="dialog" aria-label="Modifier un réglage" style="position: absolute; left: 0; right: 0; top: 520px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Modifier un réglage</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <label class="fl">Raison sociale
   <input value="Transports Martin SAS" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button></section>
```

## 290 · Lien envoyé

- Capture : `docs/maquettes/macos/ecrans/mobile-290-lien-envoye.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-290`
- S'ouvre : Lien demandé (téléphone)
- Commandes : Comme 275

```html
<fond/>
<div class="gcard" style="left: 14px; right: 14px; top: 50%; transform: translateY(-50%); padding: 28px 20px 22px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-cou" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-valide"/></span>
  <h1 style="font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Lien envoyé</h1>
  <p style="font-size: 14.5px; line-height: 1.4; color: #3F4756; text-wrap: balance">Si un compte existe pour hamdi@transports-martin.fr, un lien vient de partir. Il est valable 1 heure.</p></div>
 <button class="cta">Revenir à la connexion</button>
 <button class="lk" style="font-size: 14px">Renvoyer le lien</button></div>
```

## 291 · Nouveau mot de passe

- Capture : `docs/maquettes/macos/ecrans/mobile-291-nouveau-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-291`
- S'ouvre : Lien ouvert sur le téléphone
- Commandes : Comme 276

```html
<fond/>
<div class="gcard" style="left: 14px; right: 14px; top: 50%; transform: translateY(-50%); padding: 28px 20px 22px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-fac" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-cadenas"/></span>
  <h1 style="font-size: 26px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Nouveau mot de passe</h1>
  <p style="font-size: 14.5px; line-height: 1.4; color: #3F4756; text-wrap: balance">Choisissez un nouveau mot de passe pour hamdi@transports-martin.fr.</p></div>
 <div class="gf">
  <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
   <button class="sh">Afficher</button></span></div>
 <div class="gf">
  <label>Confirmer le nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Confirmer le nouveau mot de passe" type="password" value="abcdefghijklmn"></span></div>
 <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; padding: 0 4px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>12 caractères minimum</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Au moins une lettre et un chiffre</span></div></div>
 <button class="cta">Enregistrer et me connecter</button></div>
```

## 292 · Changer mon mot de passe

- Capture : `docs/maquettes/macos/ecrans/mobile-292-changer-mon-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-292`
- S'ouvre : « Mot de passe » de 229
- Commandes : Comme 277

```html
<ecran-derriere numero="229" nom="Réglages"/>
<div class="dim"></div>
<section role="dialog" aria-label="Changer mon mot de passe" style="position: absolute; left: 0; right: 0; top: 230px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Changer mon mot de passe</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: flex; flex-direction: column; gap: 14px">
   <div class="gf">
    <label>Mot de passe actuel</label><span style="position: relative; display: flex">
     <input aria-label="Mot de passe actuel" type="password" value="abcdefghijkl"></span></div>
   <div class="gf">
    <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
     <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
     <button class="sh">Afficher</button></span></div>
   <div class="gf">
    <label>Confirmer</label><span style="position: relative; display: flex">
     <input aria-label="Confirmer" type="password" value="abcdefghijklmn"></span></div></div>
  <div class="mut" style="font-size: 13.5px">12 caractères minimum, avec une lettre et un chiffre.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button></section>
```

## 293 · Chargement

- Capture : `docs/maquettes/macos/ecrans/mobile-293-chargement.jpg`
- HTML complet : `docs/maquettes/macos/planches/261-293-complements.html#ecran-293`
- S'ouvre : Page qui charge (téléphone)
- Commandes : Comme 278

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Véhicules</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <hr class="hr">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <hr class="hr">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <hr class="hr">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <hr class="hr">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
  <hr class="hr">
  <div style="height: 72px; display: flex; align-items: center; gap: 12px"><span style="display: block; width: 66px; height: 46px; border-radius: 12px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span>
   <div style="flex: 1; display: flex; flex-direction: column; gap: 9px"><span style="display: block; width: 62%; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span><span style="display: block; width: 44%; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div></div></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```
