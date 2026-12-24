# Écrans 245 à 260 : Fenêtres de détail des widgets

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : accueil.detail, saisies.relancer.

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
| 245 | Flotte | Ordinateur | Widget Flotte |
| 246 | Conducteurs | Ordinateur | Widget Conducteurs |
| 247 | Coût réel | Ordinateur | Widget Coût réel |
| 248 | Rendez-vous pris | Ordinateur | Widget du calendrier |
| 249 | Kilomètres | Ordinateur | Widget Kilomètres |
| 250 | Factures à vérifier | Ordinateur | Widget Factures |
| 251 | Activité | Ordinateur | Widget Activité, « Tout voir » |
| 252 | Anomalies | Ordinateur | Widget Anomalies |
| 253 | Amendes et sinistres | Ordinateur | Widget Amendes |
| 254 | Kilométrage non saisi | Ordinateur | Widget Sans relevé |
| 255 | Abonnement | Ordinateur | Widget Abonnement |
| 256 | Conducteur, mon véhicule | Ordinateur | Widget Mon véhicule (conducteur) |
| 257 | Conducteur, mes kilomètres | Ordinateur | Widget Mes kilomètres (conducteur) |
| 258 | Coût du mois | Téléphone | Widget Coût (téléphone) |
| 259 | Anomalies | Téléphone | Widget Anomalies (téléphone) |
| 260 | Conducteur, mon véhicule | Téléphone | Widget Mon véhicule (téléphone) |

## 245 · Flotte

- Capture : `docs/maquettes/macos/ecrans/ordinateur-245-flotte.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-245`
- S'ouvre : Widget Flotte
- Commandes : « Affecter » → 047 ; « Ouvrir Véhicules » → 002

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Flotte · 12 véhicules" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 940px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Flotte · 12 véhicules</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">En service</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">10</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">En atelier</div>
    <div class="big amb" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Libre</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Kilométrage moyen</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">48 600 km</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 18px">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 34px">
    <div class="mut" style="font-size: 12px">Véhicule</div>
    <div class="mut" style="font-size: 12px">Plaque</div>
    <div class="mut" style="font-size: 12px">Conducteur</div>
    <div class="mut" style="font-size: 12px">Compteur</div>
    <div class="mut" style="font-size: 12px">À surveiller</div></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Renault Master</b></div><plaque texte="GE-482-KL" hauteur="20"/><span>Karim B.</span><span>86 420 km</span><span class="red" style="font-weight: 600; text-align: right">CT dépassé de 2 j</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Peugeot Partner</b></div><plaque texte="FT-219-RB" hauteur="20"/><span>Inès D.</span><span>41 288 km</span><span class="amb" style="font-weight: 600; text-align: right">Assurance dans 4 j</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Citroën Jumpy</b></div><plaque texte="HB-730-TZ" hauteur="20"/><span>Julien P.</span><span>29 410 km</span><span class="amb" style="font-weight: 600; text-align: right">Vidange dans 590 km</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Ford Transit</b></div><plaque texte="EK-115-QP" hauteur="20"/><span>Sara M.</span><span>64 905 km</span><span class="blu" style="font-weight: 600; text-align: right">Pneus mar. 22 déc.</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Renault Clio</b></div><plaque texte="FV-377-HD" hauteur="20"/><span>Léa T.</span><span>22 140 km</span><span class="grn" style="font-weight: 600; text-align: right">À jour</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Toyota Proace</b></div><plaque texte="GC-221-LV" hauteur="20"/><span>Garage Martin, depuis le 16 déc.</span><span>97 020 km</span><span class="amb" style="font-weight: 600; text-align: right">En atelier</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 118px 1.3fr .9fr 1.3fr; gap: 14px; align-items: center; min-height: 46px">
    <div><b style="font-weight: 650; display: block; font-size: 14px">Iveco Daily 35S</b></div><plaque texte="EZ-668-MN" hauteur="20"/><span>Sans conducteur</span><span>12 304 km</span><span class="" style="font-weight: 600; text-align: right">
     <button class="lk">Affecter</button></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Classés par état, puis par échéance la plus proche. 5 autres véhicules à jour.</div>
  <button class="b ">Ajouter un véhicule</button>
  <button class="b k">Ouvrir Véhicules</button></div></section>
```

## 246 · Conducteurs

- Capture : `docs/maquettes/macos/ecrans/ordinateur-246-conducteurs.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-246`
- S'ouvre : Widget Conducteurs
- Commandes : → 025, 024

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Conducteurs · 9" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 940px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Conducteurs · 9</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 18px">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 34px">
    <div class="mut" style="font-size: 12px">Nom</div>
    <div class="mut" style="font-size: 12px">Véhicule</div>
    <div class="mut" style="font-size: 12px">Permis</div>
    <div class="mut" style="font-size: 12px">Dernier relevé</div>
    <div class="mut" style="font-size: 12px">À surveiller</div></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #E08500; width: 32px; height: 32px; font-size: 11px">KB</span><b style="font-weight: 650; font-size: 14px">Karim B.</b></div><span>Renault Master</span><span>C, CE</span><span>Ce matin 7:58</span><span class="grn" style="font-weight: 600; text-align: right">À jour</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #5346D6; width: 32px; height: 32px; font-size: 11px">SM</span><b style="font-weight: 650; font-size: 14px">Sara M.</b></div><span>Ford Transit</span><span>B, C</span><span>Hier 18:42</span><span class="amb" style="font-weight: 600; text-align: right">Visite médicale avant le 6 janv.</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #1B8A41; width: 32px; height: 32px; font-size: 11px">ID</span><b style="font-weight: 650; font-size: 14px">Inès D.</b></div><span>Peugeot Partner</span><span>B</span><span>Ce matin 8:12</span><span class="grn" style="font-weight: 600; text-align: right">À jour</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #0A62E6; width: 32px; height: 32px; font-size: 11px">JP</span><b style="font-weight: 650; font-size: 14px">Julien P.</b></div><span>Citroën Jumpy</span><span>B</span><span>Hier 18:20</span><span class="grn" style="font-weight: 600; text-align: right">À jour</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #C2307A; width: 32px; height: 32px; font-size: 11px">LT</span><b style="font-weight: 650; font-size: 14px">Léa T.</b></div><span>Renault Clio</span><span>B</span><span>Lundi 18:05</span><span class="red" style="font-weight: 600; text-align: right">Pas de relevé depuis 5 jours</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #6B7280; width: 32px; height: 32px; font-size: 11px">PR</span><b style="font-weight: 650; font-size: 14px">Paul Rey</b></div><span>Sans véhicule</span><span>B</span><span></span><span class="" style="font-weight: 600; text-align: right">En congé, retour le 28 déc.</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.1fr 1.1fr .5fr 1fr 1.7fr; gap: 14px; align-items: center; min-height: 50px">
    <div style="display: flex; align-items: center; gap: 11px; min-width: 0; "><span class="av" style="background: #8A5A00; width: 32px; height: 32px; font-size: 11px">MA</span><b style="font-weight: 650; font-size: 14px">Marc Aubry</b></div><span>Sans véhicule</span><span>B</span><span></span><span class="" style="font-weight: 600; text-align: right">
     <button class="lk">Affecter un véhicule</button></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Dernier relevé de kilométrage envoyé depuis l'application conducteur.</div>
  <button class="b ">Ajouter un conducteur</button>
  <button class="b k">Ouvrir Conducteurs</button></div></section>
```

## 247 · Coût réel

- Capture : `docs/maquettes/macos/ecrans/ordinateur-247-cout-reel.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-247`
- S'ouvre : Widget Coût réel
- Commandes : → 114, 004

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Coût réel · décembre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 960px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Coût réel · décembre</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span class="cap seg">
    <button aria-pressed="true">Mois</button>
    <button aria-pressed="false">Année</button></span>
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Total du mois</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4 236 €</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Coût moyen</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">0,23 €/km</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Par rapport à novembre</div>
    <div class="big grn" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">−4 %</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Factures lues ce mois</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">27</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 12px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; padding-bottom: 12px">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Six derniers mois</h2></div>
    <div style="display: flex; align-items: flex-end; gap: 10px; height: 138px">
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">3 920 €</span>
      <div style="width: 100%; height: 70px; border-radius: 9px; background: #C7D0DE"></div>
      <div class="mut" style="font-size: 12px">juil.</div></div>
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 410 €</span>
      <div style="width: 100%; height: 88px; border-radius: 9px; background: #C7D0DE"></div>
      <div class="mut" style="font-size: 12px">août</div></div>
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">3 870 €</span>
      <div style="width: 100%; height: 68px; border-radius: 9px; background: #C7D0DE"></div>
      <div class="mut" style="font-size: 12px">sept.</div></div>
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 520 €</span>
      <div style="width: 100%; height: 92px; border-radius: 9px; background: #C7D0DE"></div>
      <div class="mut" style="font-size: 12px">oct.</div></div>
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 410 €</span>
      <div style="width: 100%; height: 88px; border-radius: 9px; background: #C7D0DE"></div>
      <div class="mut" style="font-size: 12px">nov.</div></div>
     <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 236 €</span>
      <div style="width: 100%; height: 81px; border-radius: 9px; background: linear-gradient(180deg,#34C765,#178A3C)"></div>
      <div class="mut" style="font-size: 12px">déc.</div></div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Par catégorie</h2></div>
    <div style="padding: 6px 0">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1">Carburant</span><b style="font-weight: 650; ">2 412 €</b>
      <div class="mut" style="width: 40px; text-align: right">57 %</div></div>
     <div style="height: 7px; border-radius: 4px; background: #E6EAF1; margin-top: 6px">
      <div style="height: 7px; border-radius: 4px; width: 57%; background: #23262C"></div></div></div>
    <div style="padding: 6px 0">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1">Assurance</span><b style="font-weight: 650; ">508 €</b>
      <div class="mut" style="width: 40px; text-align: right">12 %</div></div>
     <div style="height: 7px; border-radius: 4px; background: #E6EAF1; margin-top: 6px">
      <div style="height: 7px; border-radius: 4px; width: 12%; background: #A9B4C4"></div></div></div>
    <div style="padding: 6px 0">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1">Entretien</span><b style="font-weight: 650; ">551 €</b>
      <div class="mut" style="width: 40px; text-align: right">13 %</div></div>
     <div style="height: 7px; border-radius: 4px; background: #E6EAF1; margin-top: 6px">
      <div style="height: 7px; border-radius: 4px; width: 13%; background: #7A70E8"></div></div></div>
    <div style="padding: 6px 0">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1">Réparations</span><b style="font-weight: 650; ">765 €</b>
      <div class="mut" style="width: 40px; text-align: right">18 %</div></div>
     <div style="height: 7px; border-radius: 4px; background: #E6EAF1; margin-top: 6px">
      <div style="height: 7px; border-radius: 4px; width: 18%; background: #E0303C"></div></div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 18px">
   <div style="display: grid; grid-template-columns: 1.4fr 110px 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 30px">
    <div class="mut" style="font-size: 12px">Véhicule</div><span></span>
    <div class="mut" style="font-size: 12px; text-align: right">Kilomètres</div>
    <div class="mut" style="font-size: 12px; text-align: right">Coût</div>
    <div class="mut" style="font-size: 12px; text-align: right">€/km</div></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.4fr 110px 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Renault Master</b><plaque texte="GE-482-KL" hauteur="19"/><span class="" style="font-weight: 600; text-align: right">2 880 km</span><span class="" style="font-weight: 600; text-align: right">1 180 €</span><span class="red" style="font-weight: 600; text-align: right">0,41</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.4fr 110px 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Ford Transit</b><plaque texte="EK-115-QP" hauteur="19"/><span class="" style="font-weight: 600; text-align: right">2 470 km</span><span class="" style="font-weight: 600; text-align: right">642 €</span><span class="" style="font-weight: 600; text-align: right">0,26</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.4fr 110px 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Citroën Jumpy</b><plaque texte="HB-730-TZ" hauteur="19"/><span class="" style="font-weight: 600; text-align: right">2 510 km</span><span class="" style="font-weight: 600; text-align: right">528 €</span><span class="" style="font-weight: 600; text-align: right">0,21</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.4fr 110px 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">9 autres</b><span></span><span class="" style="font-weight: 600; text-align: right">10 380 km</span><span class="" style="font-weight: 600; text-align: right">1 886 €</span><span class="" style="font-weight: 600; text-align: right">0,18</span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Montants TTC des factures validées et des dépenses saisies.</div>
  <button class="b ">Exporter</button>
  <button class="b k">Ouvrir Coûts</button></div></section>
```

## 248 · Rendez-vous pris

- Capture : `docs/maquettes/macos/ecrans/ordinateur-248-rendez-vous-pris.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-248`
- S'ouvre : Widget du calendrier
- Commandes : → 011, 094, 003

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Rendez-vous pris · 3" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 800px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Rendez-vous pris · 3</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; flex-direction: column; gap: 10px; min-width: 0; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px; display: flex; align-items: center; gap: 15px">
    <div style="width: 58px; height: 60px; border-radius: 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 3px 8px rgba(14,28,56,.08); text-align: center; overflow: hidden; flex: none">
     <div style="background: #D8152A; color: #fff; font-size: 11px; font-weight: 700; padding: 2px 0">MAR.</div>
     <div class="big" style="font-size: 25px; margin-top: 4px">22</div></div>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Pneus hiver · Ford Transit</b>
     <div class="mut" style="font-size: 13.5px">À 9:00 · Norauto Bobigny · Sara M. prévenue</div><span class="blu" style="font-weight: 600; font-size: 13px">Dans 3 jours</span></div>
    <button class="soft">Modifier</button>
    <button class="soft">Marquer fait</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px; display: flex; align-items: center; gap: 15px">
    <div style="width: 58px; height: 60px; border-radius: 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 3px 8px rgba(14,28,56,.08); text-align: center; overflow: hidden; flex: none">
     <div style="background: #D8152A; color: #fff; font-size: 11px; font-weight: 700; padding: 2px 0">LUN.</div>
     <div class="big" style="font-size: 25px; margin-top: 4px">28</div></div>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Révision · Renault Trafic</b>
     <div class="mut" style="font-size: 13.5px">À 14:00 · Garage Durand · Yanis K. prévenu</div><span class="blu" style="font-weight: 600; font-size: 13px">Dans 9 jours</span></div>
    <button class="soft">Modifier</button>
    <button class="soft">Marquer fait</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px; display: flex; align-items: center; gap: 15px">
    <div style="width: 58px; height: 60px; border-radius: 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 3px 8px rgba(14,28,56,.08); text-align: center; overflow: hidden; flex: none">
     <div style="background: #D8152A; color: #fff; font-size: 11px; font-weight: 700; padding: 2px 0">MER.</div>
     <div class="big" style="font-size: 25px; margin-top: 4px">6</div></div>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Visite médicale · Sara M.</b>
     <div class="mut" style="font-size: 13.5px">À 10:30 · Centre agréé Bobigny · permis C</div><span class="blu" style="font-weight: 600; font-size: 13px">Dans 18 jours</span></div>
    <button class="soft">Modifier</button>
    <button class="soft">Marquer fait</button></div></div>
  <div class="mut">Le conducteur concerné est prévenu par e-mail et dans son application, et reçoit un rappel la veille du rendez-vous.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Rendez-vous enregistrés sur les échéances.</div>
  <button class="b k">Ouvrir Échéances</button></div></section>
```

## 249 · Kilomètres

- Capture : `docs/maquettes/macos/ecrans/ordinateur-249-kilometres.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-249`
- S'ouvre : Widget Kilomètres
- Commandes : « Vérifier » → 274 ; → 002

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Kilomètres · décembre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Kilomètres · décembre</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <div style="border-radius: 18px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 13px 16px">
    <div style="color: #C5C8CF">Parcourus</div>
    <div class="big" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">18 240 km</div>
    <div style="font-size: 12px; color: #C5C8CF; white-space: nowrap"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Par rapport à novembre</div>
    <div class="big grn" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">+6 %</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Consommation moyenne</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">8,9 L/100</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; padding-bottom: 12px">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Par semaine</h2></div>
   <div style="display: flex; align-items: flex-end; gap: 16px; height: 138px">
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 12px; font-weight: 600">3 900</span>
     <div style="width: 100%; height: 68px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">S49</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 12px; font-weight: 600">4 620</span>
     <div style="width: 100%; height: 81px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">S50</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 12px; font-weight: 600">5 010</span>
     <div style="width: 100%; height: 90px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">S51</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 12px; font-weight: 600">4 710</span>
     <div style="width: 100%; height: 84px; border-radius: 9px; background: linear-gradient(180deg,#3C94FF,#0A5BDB)"></div>
     <div class="mut" style="font-size: 12px">S52</div></div></div></div>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">1 relevé à vérifier</b>Renault Clio : 22 140 km, soit 1 620 km en un jour.</span>
   <button class="soft">Vérifier</button></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 18px">
   <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Renault Master</b>
    <div class="mut">Karim B.</div><span class="" style="font-weight: 600; text-align: right">2 880 km</span><span class="" style="font-weight: 600; text-align: right">11,2 L</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Citroën Jumpy</b>
    <div class="mut">Julien P.</div><span class="" style="font-weight: 600; text-align: right">2 510 km</span><span class="" style="font-weight: 600; text-align: right">8,1 L</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">Ford Transit</b>
    <div class="mut">Sara M.</div><span class="" style="font-weight: 600; text-align: right">2 470 km</span><span class="" style="font-weight: 600; text-align: right">9,4 L</span></div>
   <hr class="hr">
   <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr .8fr; gap: 14px; align-items: center; min-height: 42px"><b style="font-weight: 650; font-size: 13.5px">9 autres</b>
    <div class="mut"></div><span class="" style="font-weight: 600; text-align: right">10 380 km</span><span class="" style="font-weight: 600; text-align: right">8,3 L</span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">D'après les relevés et les pleins saisis par les conducteurs.</div>
  <button class="b k">Ouvrir Véhicules</button></div></section>
```

## 250 · Factures à vérifier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-250-factures-a-verifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-250`
- S'ouvre : Widget Factures
- Commandes : → 108, valider, 105

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Factures à vérifier · 3" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 800px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Factures à vérifier · 3</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 78px"><span class="app sm a-fac" style="width: 40px; height: 40px; border-radius: 13px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Total Énergies</b><span class="mut" style="font-size: 12px">Carburant · Renault Master · 18 déc.<br>Karim B. · il y a 4 min · <b class="grn" style="font-weight: 650">Lue automatiquement</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="big" style="font-size: 19px; margin-right: 6px">68,40 €</span>
     <button class="soft">Corriger</button>
     <button class="go">Valider</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 78px"><span class="app sm a-fac" style="width: 40px; height: 40px; border-radius: 13px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Norauto Bobigny</b><span class="mut" style="font-size: 12px">Entretien · Ford Transit · 17 déc.<br>Sara M. · hier · <b class="grn" style="font-weight: 650">Lue automatiquement</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="big" style="font-size: 19px; margin-right: 6px">214,90 €</span>
     <button class="soft">Corriger</button>
     <button class="go">Valider</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 78px"><span class="app sm a-fac" style="width: 40px; height: 40px; border-radius: 13px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Intermarché</b><span class="mut" style="font-size: 12px">Carburant · Peugeot Partner · 18 déc.<br>Inès D. · hier · <b class="grn" style="font-weight: 650">Lue automatiquement</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="big" style="font-size: 19px; margin-right: 6px">54,12 €</span>
     <button class="soft">Corriger</button>
     <button class="go">Valider</button></span></div></div>
  <div class="mut">Une facture validée compte tout de suite dans le coût réel du véhicule. La photo reste jointe comme pièce justificative.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Lues automatiquement, à vérifier avant de compter.</div>
  <button class="b ">Tout valider</button>
  <button class="b k">Ouvrir les factures</button></div></section>
```

## 251 · Activité

- Capture : `docs/maquettes/macos/ecrans/ordinateur-251-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-251`
- S'ouvre : Widget Activité, « Tout voir »
- Commandes : → 233

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Activité des conducteurs" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 800px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Activité des conducteurs</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span class="cap seg">
    <button aria-pressed="true">Tout</button>
    <button aria-pressed="false">Kilométrage</button>
    <button aria-pressed="false">Pleins</button>
    <button aria-pressed="false">Factures</button>
    <button aria-pressed="false">Anomalies</button></span>
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">Aujourd'hui</h2>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #E08500; width: 36px; height: 36px; font-size: 13px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Karim B. a envoyé une facture</b><span class="mut" style="font-size: 12px">Total Énergies · 68,40 € · Renault Master</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">12:58</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #0A62E6; width: 36px; height: 36px; font-size: 13px">JP</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Julien P. a signalé une anomalie</b><span class="mut" style="font-size: 12px">Citroën Jumpy · voyant pression des pneus · 2 photos · « À voir vite »</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">12:02</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #1B8A41; width: 36px; height: 36px; font-size: 13px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Inès D. a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Peugeot Partner · 41 288 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">8:12</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #E08500; width: 36px; height: 36px; font-size: 13px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Karim B. a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Renault Master · 86 420 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">7:58</span></span></div></div>
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">Hier</h2>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #5346D6; width: 36px; height: 36px; font-size: 13px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Sara M. a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Ford Transit · 64 905 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">18:42</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="av" style="background: #0A62E6; width: 36px; height: 36px; font-size: 13px">JP</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Julien P. a ajouté un plein</b><span class="mut" style="font-size: 12px">Citroën Jumpy · 52 L · 94,10 €</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">18:20</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="app sm a-reg" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="ico-valide"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Anomalie réglée</b><span class="mut" style="font-size: 12px">Renault Master · rétroviseur · 85 € ajoutés aux réparations</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">11:05</span></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Saisies envoyées depuis l'application conducteur.</div>
  <button class="b k">Ouvrir l'activité</button></div></section>
```

## 252 · Anomalies

- Capture : `docs/maquettes/macos/ecrans/ordinateur-252-anomalies.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-252`
- S'ouvre : Widget Anomalies
- Commandes : → 234, 235, 233

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Anomalies ouvertes · 2" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 800px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Anomalies ouvertes · 2</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 74px"><span class="app sm a-sin" style="width: 40px; height: 40px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Citroën Jumpy · voyant pression des pneus</b><span class="mut" style="font-size: 12px">Julien P. · aujourd'hui 12:02 · <b class="amb" style="font-weight: 650">À voir vite</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Envoyée</span>
     <button class="go">Prendre en charge</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 74px"><span class="app sm a-sin" style="width: 40px; height: 40px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Renault Master · bruit au freinage</b><span class="mut" style="font-size: 12px">Karim B. · 16 déc. · <b class="amb" style="font-weight: 650">À voir vite</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-b">Prise en charge</span>
     <button class="soft">Marquer réglée</button></span></div></div>
  <div class="mut">Le conducteur suit l'avancement dans son application : Envoyée, Prise en charge, Réglée. Une réparation peut être ajoutée au coût en marquant l'anomalie réglée.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Réglées ce mois : 3</div>
  <button class="b k">Ouvrir l'activité</button></div></section>
```

## 253 · Amendes et sinistres

- Capture : `docs/maquettes/macos/ecrans/ordinateur-253-amendes-et-sinistres.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-253`
- S'ouvre : Widget Amendes
- Commandes : → 135, 129, 131, 128

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Amendes et sinistres" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Amendes et sinistres</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">Amendes à désigner · 2</h2>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="padding: 13px 0; display: flex; align-items: center; gap: 13px"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Excès de vitesse · Renault Master</b>
     <div class="mut">12 déc. à 8:47 · conducteur : Karim B. d'après l'affectation</div><span class="amb" style="font-weight: 600; font-size: 12.5px">Avant le 26 janv.</span></div><span class="big" style="font-size: 20px; margin-right: 6px">135 €</span>
    <button class="go">Désigner Karim B.</button></div>
   <hr class="hr">
   <div style="padding: 13px 0; display: flex; align-items: center; gap: 13px"><span class="app sm a-veh" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-stationnement"/></span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Stationnement · Peugeot Partner</b>
     <div class="mut">9 déc. à 14:20 · deux conducteurs ce jour-là</div><span class="amb" style="font-weight: 600; font-size: 12.5px">Avant le 23 janv.</span></div><span class="big" style="font-size: 20px; margin-right: 6px">35 €</span>
    <button class="go">Choisir le conducteur</button></div></div>
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">Sinistres en cours · 1</h2>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 68px"><span class="app sm a-sin" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Accrochage parking · Ford Transit</b><span class="mut" style="font-size: 12px">3 nov. · Sara M. · constat amiable envoyé à AXA Entreprises</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-b">Chez l'assureur · étape 4 sur 5</span>
     <button class="soft">Ouvrir</button></span></div></div>
  <div class="mut">La désignation se fait sur antai.gouv.fr : Prime Fleet prépare les informations à recopier et garde la trace une fois la désignation faite.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">45 jours pour désigner à partir de l'avis.</div>
  <button class="b k">Ouvrir Sinistres et amendes</button></div></section>
```

## 254 · Kilométrage non saisi

- Capture : `docs/maquettes/macos/ecrans/ordinateur-254-kilometrage-non-saisi.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-254`
- S'ouvre : Widget Sans relevé
- Commandes : « Relancer » → message court

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Kilométrage non saisi · 2" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 740px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Kilométrage non saisi · 2</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 70px"><span class="av" style="background: #C2307A; width: 40px; height: 40px; font-size: 14px">LT</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Léa T. · Renault Clio</b><span class="mut" style="font-size: 12px">Dernier relevé lundi 14 déc. à 18:05 · 22 140 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="red">Depuis 5 jours</span>
     <button class="soft">Relancer</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 70px"><span class="av" style="background: #0E7F9A; width: 40px; height: 40px; font-size: 14px">YK</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Yanis K. · Renault Trafic</b><span class="mut" style="font-size: 12px">Dernier relevé mercredi 16 déc. à 17:30 · 58 730 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">Depuis 3 jours</span>
     <button class="soft">Relancer</button></span></div></div>
  <div class="mut">Un rappel automatique part par e-mail après 3 jours sans relevé (Réglages, Application conducteur). « Relancer » en envoie un tout de suite.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Le dernier rappel automatique est parti ce matin à 8:00.</div>
  <button class="b k">Relancer les 2</button></div></section>
```

## 255 · Abonnement

- Capture : `docs/maquettes/macos/ecrans/ordinateur-255-abonnement.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-255`
- S'ouvre : Widget Abonnement
- Commandes : → 161

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Abonnement" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 740px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Abonnement</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Forfait</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">15 véhicules</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Utilisés</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">12 sur 15</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Prochain prélèvement</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">29 déc.</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px">
   <div role="progressbar" aria-valuenow="80" style="height: 7px; border-radius: 4px; background: #DDE3EC"><span style="display: block; height: 7px; width: 80%; border-radius: 4px; background: #16171A"></span></div>
   <div class="mut" style="margin-top: 10px">Au 16e véhicule, Prime Fleet propose le forfait jusqu'à 30 véhicules, au prorata.</div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Dernières factures</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0412</b><span class="mut" style="font-size: 12px">29 nov. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
     <button class="lk">PDF</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0378</b><span class="mut" style="font-size: 12px">29 oct. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
     <button class="lk">PDF</button></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Prélèvement SEPA · FR76 •••• 4521</div>
  <button class="b ">Changer de forfait</button>
  <button class="b k">Ouvrir Réglages</button></div></section>
```

## 256 · Conducteur, mon véhicule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-256-conducteur-mon-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-256`
- S'ouvre : Widget Mon véhicule (conducteur)
- Commandes : → 193, 187

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Mon véhicule · Ford Transit" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Mon véhicule · Ford Transit</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <div style="border-radius: 18px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 13px 16px">
    <div style="color: #C5C8CF">Compteur</div>
    <div class="big" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">64 905 km</div>
    <div style="font-size: 12px; color: #C5C8CF; white-space: nowrap"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Ce mois</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1 840 km</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Consommation</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">9,4 L/100</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Prochaines échéances</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-pne" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-pneu"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Pneus hiver</b><span class="mut" style="font-size: 12px">Mar. 22 déc. à 9:00 · Norauto Bobigny</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="blu">Dans 3 jours</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-con" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Vidange</b><span class="mut" style="font-size: 12px">À 66 145 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Dans 1 240 km</span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-ech" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique</b><span class="mut" style="font-size: 12px">Dernier le 28 avril 2025</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">28 avril</span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Documents</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte grise</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Voir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Attestation d'assurance</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Voir</button></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Affecté depuis le 1er septembre.</div>
  <button class="b ">Signaler une anomalie</button>
  <button class="b k">Saisir le kilométrage</button></div></section>
```

## 257 · Conducteur, mes kilomètres

- Capture : `docs/maquettes/macos/ecrans/ordinateur-257-conducteur-mes-kilometres.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-257`
- S'ouvre : Widget Mes kilomètres (conducteur)
- Commandes : → 187

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Mes kilomètres · décembre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Mes kilomètres · décembre</h1></div>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; ">
   <button class="soft" aria-label="Fermer" style="width: 34px; height: 34px; border-radius: 17px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="17" trait="2.4"/></button></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <div style="border-radius: 18px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 13px 16px">
    <div style="color: #C5C8CF">Ce mois</div>
    <div class="big" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1 840 km</div>
    <div style="font-size: 12px; color: #C5C8CF; white-space: nowrap"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Moyenne par jour</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">97 km</div>
    <div class="mut" style="font-size: 12px"></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Pleins</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">6</div>
    <div class="mut" style="font-size: 12px"></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Derniers relevés</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Hier à 18:42</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="grn">+ 112 km</span><span style="width: 84px; text-align: right">64 905 km</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Jeudi 17 à 18:30</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="grn">+ 96 km</span><span style="width: 84px; text-align: right">64 793 km</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Mercredi 16 à 18:12</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="grn">+ 104 km</span><span style="width: 84px; text-align: right">64 697 km</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Mardi 15 à 18:40</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="grn">+ 88 km</span><span style="width: 84px; text-align: right">64 593 km</span></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 15px 28px 18px; display: flex; align-items: center; gap: 10px">
  <div class="mut" style="flex: 1; font-size: 12.5px">Saisi chaque soir depuis l'application.</div>
  <button class="b k">Saisir le kilométrage</button></div></section>
```

## 258 · Coût du mois

- Capture : `docs/maquettes/macos/ecrans/mobile-258-cout-du-mois.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-258`
- S'ouvre : Widget Coût (téléphone)
- Commandes : → 115

```html
<ecran-derriere numero="006" nom="Accueil"/>
<div class="dim"></div>
<section role="dialog" aria-label="Coût · décembre" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Coût · décembre</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Total</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4 236 €</div>
    <div class="mut" style="font-size: 12px">−4 % sur novembre</div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
    <div class="mut">Coût moyen</div>
    <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">0,23 €/km</div>
    <div class="mut" style="font-size: 12px">27 factures lues</div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px 12px">
   <div style="display: flex; align-items: flex-end; gap: 10px; height: 138px">
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">3 920 €</span>
     <div style="width: 100%; height: 70px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">juil.</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 410 €</span>
     <div style="width: 100%; height: 88px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">août</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">3 870 €</span>
     <div style="width: 100%; height: 68px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">sept.</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 520 €</span>
     <div style="width: 100%; height: 92px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">oct.</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 410 €</span>
     <div style="width: 100%; height: 88px; border-radius: 9px; background: #C7D0DE"></div>
     <div class="mut" style="font-size: 12px">nov.</div></div>
    <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; justify-content: flex-end"><span style="font-size: 11.5px; font-weight: 600; white-space: nowrap">4 236 €</span>
     <div style="width: 100%; height: 81px; border-radius: 9px; background: linear-gradient(180deg,#34C765,#178A3C)"></div>
     <div class="mut" style="font-size: 12px">déc.</div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">Renault Master<span class="mut" style="display: block; font-size: 13px">2 880 km · 0,41 €/km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 180 €</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">Ford Transit<span class="mut" style="display: block; font-size: 13px">2 470 km · 0,26 €/km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">642 €</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">Citroën Jumpy<span class="mut" style="display: block; font-size: 13px">2 510 km · 0,21 €/km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">528 €</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">Peugeot Partner<span class="mut" style="display: block; font-size: 13px">2 230 km · 0,18 €/km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">401 €</b></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ouvrir Coûts</button></section>
```

## 259 · Anomalies

- Capture : `docs/maquettes/macos/ecrans/mobile-259-anomalies.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-259`
- S'ouvre : Widget Anomalies (téléphone)
- Commandes : → 243, 242

```html
<ecran-derriere numero="006" nom="Accueil"/>
<div class="dim"></div>
<section role="dialog" aria-label="Anomalies · 2" style="position: absolute; left: 0; right: 0; top: 330px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Anomalies · 2</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 4px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Jumpy · voyant pneus</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Julien P. · « À voir vite »</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">Envoyée</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Master · freins</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Karim B. · 16 déc.</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">Prise en charge</b></div></div>
  <div class="mut" style="padding: 0 4px; font-size: 13.5px">Le conducteur suit l'avancement dans son application.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Prendre en charge</button>
 <button class="lk" style="font-size: 15px; height: 40px; width: 100%; margin-top: 8px">Ouvrir l'activité</button></section>
```

## 260 · Conducteur, mon véhicule

- Capture : `docs/maquettes/macos/ecrans/mobile-260-conducteur-mon-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/245-260-detail-widgets.html#ecran-260`
- S'ouvre : Widget Mon véhicule (téléphone)
- Commandes : → 010

```html
<ecran-derriere numero="009" nom="Accueil conducteur"/>
<div class="dim"></div>
<section role="dialog" aria-label="Mon véhicule" style="position: absolute; left: 0; right: 0; top: 150px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Mon véhicule</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Ford Transit · EK-115-QP · 64 905 km</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Pneus hiver<span class="mut" style="display: block; font-size: 13px">Mar. 22 déc. à 9:00 · Norauto</span></span><b class="blu" style="font-weight: 600; white-space: nowrap; text-align: right">3 jours</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Vidange<span class="mut" style="display: block; font-size: 13px">À 66 145 km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 240 km</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Assurance<span class="mut" style="display: block; font-size: 13px">AXA Pro</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">31 mars</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Contrôle technique</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">28 avril</b></div></div>
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 4px; margin-bottom: -8px">Documents</h2>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Carte grise</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Attestation d'assurance</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Saisir le kilométrage</button></section>
```
