# Écrans 128 à 148 : Sinistres et amendes

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : amendes.* ; sinistres.*.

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
| 128 | Amende à désigner | Ordinateur | Dock Sinistres, dossier « À désigner » |
| 129 | Conducteur à choisir | Ordinateur | Plusieurs conducteurs possibles |
| 130 | Amende désignée | Ordinateur | Dossier désigné |
| 131 | Sinistre en cours | Ordinateur | Dossier de sinistre |
| 132 | Aucun dossier | Ordinateur | Aucun dossier |
| 133 | Ajouter | Ordinateur | « Ajouter » |
| 134 | Avis lu, à vérifier | Ordinateur | Avis lu |
| 135 | Désigner le conducteur | Ordinateur | « Désigner » |
| 136 | Payer | Ordinateur | « Payer » |
| 137 | Contester | Ordinateur | « Contester » |
| 138 | Déclarer un sinistre | Ordinateur | « Un sinistre » ou « Déclarer un sinistre » |
| 139 | Clore le sinistre | Ordinateur | « Clore le sinistre » |
| 140 | Amendes | Téléphone | 281, Amendes et sinistres |
| 141 | Sinistres | Téléphone | Segment Sinistres |
| 142 | Amende | Téléphone | Ligne d'une amende |
| 143 | Avis lu | Téléphone | Avis photographié |
| 144 | Désigner | Téléphone | « Désigner » |
| 145 | Amende désignée | Téléphone | Amende désignée |
| 146 | Payer | Téléphone | « Payer » |
| 147 | Sinistre en cours | Téléphone | Ligne d'un sinistre |
| 148 | Sinistre à déclarer | Téléphone | Sinistre pas encore déclaré à l'assureur |

## 128 · Amende à désigner

- Capture : `docs/maquettes/macos/ecrans/ordinateur-128-amende-a-designer.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-128`
- S'ouvre : Dock Sinistres, dossier « À désigner »
- Commandes : « Désigner Karim B. » → 135 ; « Choisir un autre conducteur » → 129 ; « Payer » → 136 ; « Contester » → 137

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Amendes</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À désigner</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Désignées</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Payées</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Contestées</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Sinistres</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span><span style="flex: 1; white-space: nowrap">En cours</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Clos</span><span class="mut">3</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Cette année</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Amendes</span><span class="mut">1 245 €</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sinistres</span><span class="mut">2 180 €</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Amendes à désigner</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, conducteur, n° d'avis" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Excès de vitesse · 135 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Renault Master · 12 déc.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">26 janv.</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="app sm a-veh" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-stationnement"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Stationnement · 35 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Peugeot Partner · 9 déc.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">23 janv.</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 286px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA); overflow: hidden">
   <div style="position: absolute; right: 34px; top: 66px">
    <div style="width: 232px; background: #fff; border-radius: 6px; border-top: 6px solid #1F4BB8; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px 18px; font: 11.5px/1.65 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>AVIS DE CONTRAVENTION</b><br>N° 2026 1234 5678
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Le 12/12/2026 à 08:47<br>A86 · Nanterre, ext.<br>87 km/h, limite 70<br>Véhicule GE-482-KL
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Amende forfaitaire<br><b style="font-size: 15px">135 €</b></div></div>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Contester</button></span><span class="cap">
     <button>Payer</button></span></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 430px"><span class="amb" style="font-weight: 650">À désigner avant le 26 janvier</span>
    <h1 style="font-size: 30px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 5px 0 12px">Excès de vitesse inférieur à 20 km/h</h1>
    <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="GE-482-KL" hauteur="25"/><span style="color: #454850">Master · 12 déc. à 08:47</span></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Montant</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">135 €</div>
     <div class="mut" style="font-size: 12px">amende forfaitaire</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Minoré si payé vite</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">90 €</div>
     <div class="mut" style="font-size: 12px">jusqu'au 27 décembre</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Points</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1</div>
     <div class="mut" style="font-size: 12px">sur le permis du conducteur</div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 16px; display: flex; align-items: center; gap: 14px"><span class="av" style="background: #E08500; width: 46px; height: 46px; font-size: 16px">KB</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Karim B. conduisait ce véhicule</b>
     <div class="mut">Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.</div></div></div>
   <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="horloge" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Délai de 45 jours</b>L'entreprise doit désigner le conducteur, sinon une amende pour non-désignation s'ajoute.</span><span style="width: 130px; height: 8px; border-radius: 4px; background: #F6DDB0; overflow: hidden"><i style="display: block; width: 16%; height: 8px; background: #E08500"></i></span></div>
   <div style="display: grid; grid-template-columns: 1fr auto; gap: 10px; ">
    <button class="go" style="height: 44px; border-radius: 22px; font-size: 14.5px">Désigner Karim B.</button>
    <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 18px; font-weight: 600">Choisir un autre conducteur</button></div>
   <div class="mut" style="font-size: 12.5px">Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.</div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes [actif] · | · Réglages"/>
```

## 129 · Conducteur à choisir

- Capture : `docs/maquettes/macos/ecrans/ordinateur-129-conducteur-a-choisir.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-129`
- S'ouvre : Plusieurs conducteurs possibles
- Commandes : Choisir, puis 135

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Amendes</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À désigner</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Désignées</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Payées</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Contestées</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Sinistres</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span><span style="flex: 1; white-space: nowrap">En cours</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Clos</span><span class="mut">3</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Cette année</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Amendes</span><span class="mut">1 245 €</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sinistres</span><span class="mut">2 180 €</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Amendes à désigner</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, conducteur, n° d'avis" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Excès de vitesse · 135 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Renault Master · 12 déc.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">26 janv.</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="app sm a-veh" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-stationnement"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Stationnement · 35 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Peugeot Partner · 9 déc.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">23 janv.</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 286px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA); overflow: hidden">
   <div style="position: absolute; right: 34px; top: 66px">
    <div style="width: 232px; background: #fff; border-radius: 6px; border-top: 6px solid #1F4BB8; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px 18px; font: 11.5px/1.65 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>AVIS DE CONTRAVENTION</b><br>N° 2026 8812 0447
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Le 09/12/2026 à 14:20<br>Rue de Paris, Meaux<br>Stationnement gênant<br>Véhicule FT-219-RB
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Amende forfaitaire<br><b style="font-size: 15px">35 €</b></div></div>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Contester</button></span><span class="cap">
     <button>Payer</button></span></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 430px"><span class="amb" style="font-weight: 650">À désigner avant le 23 janvier</span>
    <h1 style="font-size: 30px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 5px 0 12px">Stationnement gênant</h1>
    <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="FT-219-RB" hauteur="25"/><span style="color: #454850">Partner · 9 déc. à 14:20</span></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Montant</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">35 €</div>
     <div class="mut" style="font-size: 12px">amende forfaitaire</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Minoré si payé vite</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">22 €</div>
     <div class="mut" style="font-size: 12px">jusqu'au 24 décembre</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Points</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">0</div>
     <div class="mut" style="font-size: 12px">aucun retrait</div></div></div>
   <div><b style="font-weight: 650; display: block; font-size: 15px">Deux conducteurs ont utilisé ce véhicule ce jour-là</b>
    <div class="mut">Choisissez celui qui conduisait à 14:20. Prime Fleet propose celui dont le créneau contient l'heure de l'avis.</div></div>
   <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 13px; text-align: left; width: 100%; "><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Inès D.</b><span class="mut">De 7 h à 12 h 30, d'après l'affectation</span></span><span class="ck"></span></button>
   <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 13px; text-align: left; width: 100%; box-shadow: 0 0 0 2px #0A6CFF"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Yanis K.</b><span class="mut">De 13 h à 18 h, saisie de kilométrage à 17:52</span></span><span class="pil k-b">Proposé</span><span class="ck k"><i style="width: 9px; height: 9px; border-radius: 50%; background: #fff"></i></span></button>
   <div style="display: grid; grid-template-columns: 1fr auto; gap: 10px; ">
    <button class="go" style="height: 44px; border-radius: 22px; font-size: 14.5px">Désigner Yanis K.</button>
    <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 18px; font-weight: 600">Personne de la liste</button></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes [actif] · | · Réglages"/>
```

## 130 · Amende désignée

- Capture : `docs/maquettes/macos/ecrans/ordinateur-130-amende-designee.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-130`
- S'ouvre : Dossier désigné
- Commandes : « Voir la fiche de Julien » → 077

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Amendes</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À désigner</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Désignées</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Payées</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Contestées</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Sinistres</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span><span style="flex: 1; white-space: nowrap">En cours</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Clos</span><span class="mut">3</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Cette année</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Amendes</span><span class="mut">1 245 €</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sinistres</span><span class="mut">2 180 €</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Amendes désignées</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, conducteur, n° d'avis" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-feu-rouge"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Feu rouge · 135 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Citroën Jumpy · Julien P.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">Désignée</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Excès de vitesse · 68 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Ford Transit · Sara M.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">Désignée</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="app sm a-con" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-telephone-volant"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Téléphone au volant · 135 €</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Renault Master · Karim B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">Désignée</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 286px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA); overflow: hidden">
   <div style="position: absolute; right: 34px; top: 66px">
    <div style="width: 232px; background: #fff; border-radius: 6px; border-top: 6px solid #1F4BB8; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px 18px; font: 11.5px/1.65 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>AVIS DE CONTRAVENTION</b><br>N° 2026 7710 3321
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Le 02/12/2026 à 18:05<br>Bd Gallieni, Noisy<br>Feu rouge franchi<br>Véhicule HB-730-TZ
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Amende forfaitaire<br><b style="font-size: 15px">135 €</b></div></div>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Voir la fiche de Julien</button></span></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 430px"><span class="grn" style="font-weight: 650">Désignée le 4 déc.</span>
    <h1 style="font-size: 30px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 5px 0 12px">Feu rouge franchi</h1>
    <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="HB-730-TZ" hauteur="25"/><span style="color: #454850">Jumpy · 2 déc. à 18:05</span></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Montant</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">135 €</div>
     <div class="mut" style="font-size: 12px">à la charge du conducteur</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Payé par</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">Julien P.</div>
     <div class="mut" style="font-size: 12px">avis reçu à son nom</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Points</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4</div>
     <div class="mut" style="font-size: 12px">sur son permis</div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Suivi</h2></div>
    <div style="padding: 6px 0 10px">
     <div>
      <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Avis reçu et lu</b><span class="mut" style="font-size: 12.5px">3 déc.</span></span></div>
      <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Julien P. désigné sur antai.gouv.fr</b><span class="mut" style="font-size: 12.5px">4 déc. par Hamdi</span></span></div>
      <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Julien prévenu</b><span class="mut" style="font-size: 12.5px">4 déc., dans l'application et par e-mail</span></span></div>
      <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style="background: #0A62E6; box-shadow: none"></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Julien reçoit l'avis à son nom</b><span class="mut" style="font-size: 12.5px">Le paiement et les points sont à sa charge</span></span></div></div></div></div>
   <div class="mut" style="font-size: 12.5px">Une amende désignée ne compte pas dans les coûts de l'entreprise.</div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes [actif] · | · Réglages"/>
```

## 131 · Sinistre en cours

- Capture : `docs/maquettes/macos/ecrans/ordinateur-131-sinistre-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-131`
- S'ouvre : Dossier de sinistre
- Commandes : « Ajouter une étape » → 266 ; « Clore le sinistre » → 139

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Amendes</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À désigner</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Désignées</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Payées</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Contestées</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Sinistres</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span><span style="flex: 1; white-space: nowrap">En cours</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Clos</span><span class="mut">3</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Cette année</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Amendes</span><span class="mut">1 245 €</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sinistres</span><span class="mut">2 180 €</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Sinistres en cours</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, conducteur, n° d'avis" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="app sm a-sin" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Accrochage parking</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Ford Transit · Sara M. · 3 nov.</span></span><b class="blu" style="font-size: 12px; font-weight: 600; white-space: nowrap">Assureur</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 286px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA); overflow: hidden">
   <div style="position: absolute; right: 34px; top: 66px">
    <div style="width: 236px; background: #fff; border-radius: 6px; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px; transform: rotate(-1.5deg)"><b style="font-size: 12px">CONSTAT AMIABLE</b>
     <div class="mut" style="font-size: 11px">Accident automobile</div>
     <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px">
      <div style="border-radius: 6px; padding: 8px; background: #E6F0FE; display: flex; flex-direction: column; gap: 6px"><b style="font-size: 11px">Véhicule A</b>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div></div>
      <div style="border-radius: 6px; padding: 8px; background: #FFF6D8; display: flex; flex-direction: column; gap: 6px"><b style="font-size: 11px">Véhicule B</b>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div>
       <div style="height: 5px; border-radius: 3px; background: rgba(20,30,60,.14)"></div></div></div>
     <div style="height: 52px; margin-top: 9px; border-radius: 6px; border: 1px solid #DDE3EC"></div></div></div>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Ajouter une étape</button></span>
    <button class="go">Clore le sinistre</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 430px"><span class="blu" style="font-weight: 650">Chez l'assureur</span>
    <h1 style="font-size: 30px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 5px 0 12px">Accrochage parking</h1>
    <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="EK-115-QP" hauteur="25"/><span style="color: #454850">Transit · Sara M. · 3 nov. à 10:40</span></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Responsabilité</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">Non responsable</div>
     <div class="mut" style="font-size: 12px">constat signé des deux parties</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Franchise</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">300 €</div>
     <div class="mut" style="font-size: 12px">avancée par l'entreprise</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Devis du garage</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1 240 €</div>
     <div class="mut" style="font-size: 12px">Carrosserie Martin</div></div></div>
   <div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Suivi</h2></div>
     <div style="padding: 6px 0 8px">
      <div>
       <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Déclaré par Sara depuis son téléphone</b><span class="mut" style="font-size: 12.5px">3 nov., 4 photos et le constat</span></span></div>
       <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Déclaré à AXA Entreprises</b><span class="mut" style="font-size: 12.5px">4 nov., dossier AX-2611-0042</span></span></div>
       <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Expertise</b><span class="mut" style="font-size: 12.5px">12 nov., expert M. Leroy</span></span></div>
       <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style="background: #0A62E6; box-shadow: none"></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Réparation, Carrosserie Martin</b><span class="mut" style="font-size: 12.5px">du 21 au 23 décembre</span></span></div>
       <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style=""></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Indemnisation et clôture</b><span class="mut" style="font-size: 12.5px"></span></span></div></div></div></div>
    <div style="display: flex; flex-direction: column; gap: 12px; min-width: 0; ">
     <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
      <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
       <h2 style="font-size: 14px; font-weight: 650; flex: 1">Assureur</h2></div>
      <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">AXA Entreprises</b><span class="mut" style="font-size: 12px">Contrat FL-88213</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div>
      <hr class="hr">
      <div style="display: flex; align-items: center; gap: 12px; min-height: 40px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">01 55 92 00 00</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
        <button class="lk">Appeler</button></span></div></div>
     <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
      <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
       <h2 style="font-size: 14px; font-weight: 650; flex: 1">Tiers</h2></div>
      <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Peugeot 208</b><span class="mut" style="font-size: 12px">Assuré MAAF</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><plaque texte="AB-512-QL" hauteur="20"/></span></div></div></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes [actif] · | · Réglages"/>
```

## 132 · Aucun dossier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-132-aucun-dossier.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-132`
- S'ouvre : Aucun dossier
- Commandes : → 133

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Amendes</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À désigner</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Désignées</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Payées</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Contestées</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Sinistres</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span><span style="flex: 1; white-space: nowrap">En cours</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Clos</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Cette année</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Amendes</span><span class="mut">0 €</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sinistres</span><span class="mut">0 €</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Amendes à désigner</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, conducteur, n° d'avis" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span class="app a-sin" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-sinistres"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucune amende ni sinistre</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Photographiez ou glissez un avis de contravention : il est lu tout seul et le conducteur est retrouvé. Pour un accident, déclarez un sinistre.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Ajouter une amende</button>
    <button class="lk" style="height: 32px">Déclarer un sinistre</button></div></div></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="height: 100%; display: flex; align-items: center; justify-content: center; padding-bottom: 40px">
   <div class="mut" style="font-size: 14px; max-width: 300px; text-align: center">Le dossier choisi apparaîtra ici : l'avis ou le constat, le conducteur, les délais.</div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes [actif] · | · Réglages"/>
```

## 133 · Ajouter

- Capture : `docs/maquettes/macos/ecrans/ordinateur-133-ajouter.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-133`
- S'ouvre : « Ajouter »
- Commandes : Segment « Un sinistre » → 138 ; fichier → 134 ; « Saisir à la main » → 134 avec champs vides

```html
<ecran-derriere numero="128" nom="Amende à désigner"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 640px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div><span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Une amende</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Un sinistre</button></span></div>
  <div class="dz" style="height: 210px"><span style="width: 46px; height: 46px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; color: #0A62E6; margin-bottom: 11px; box-shadow: 0 2px 8px rgba(14,28,56,.1)"><dessin nom="envoyer-fichier" taille="22" trait="2"/></span><b style="font-weight: 650; font-size: 15.5px; color: #16171A">Glissez l'avis de contravention</b><span style="margin-top: 4px; max-width: 420px">Photo ou scan, recto. JPG, PNG ou PDF, 10 Mo au plus.</span>
   <button class="soft" style="margin-top: 13px; height: 36px; border-radius: 18px; padding: 0 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(8,16,36,.14)">Choisir un fichier</button></div>
  <div class="mut">Date, lieu, infraction, montant et plaque sont lus tout seuls. Vous vérifiez avant d'enregistrer.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b ">Saisir à la main</button></div></section>
```

## 134 · Avis lu, à vérifier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-134-avis-lu-a-verifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-134`
- S'ouvre : Avis lu
- Commandes : « Enregistrer l'amende » → 128

```html
<ecran-derriere numero="128" nom="Amende à désigner"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouvelle amende" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 900px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouvelle amende</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45"><span class="grn" style="font-weight: 650">Avis lu automatiquement, vérifiez avant d'enregistrer</span></div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 270px 1fr; gap: 24px">
   <div style="border-radius: 18px; background: #E6EBF3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px">
    <div style="width: 232px; background: #fff; border-radius: 6px; border-top: 6px solid #1F4BB8; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px 18px; font: 11.5px/1.65 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>AVIS DE CONTRAVENTION</b><br>N° 2026 1234 5678
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Le 12/12/2026 à 08:47<br>A86 · Nanterre, ext.<br>87 km/h, limite 70<br>Véhicule GE-482-KL
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Amende forfaitaire<br><b style="font-size: 15px">135 €</b></div>
    <button class="soft" style="background: #fff">Changer de fichier</button></div>
   <div style="display: flex; flex-direction: column; gap: 13px; min-width: 0; ">
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">N° de l'avis
      <input value="2026 1234 5678"></label>
     <label class="fl">Date et heure
      <input value="12 déc. 2026, 08:47"></label></div>
    <div class="fl">Infraction
     <button class="sl "><span>Excès de vitesse inférieur à 20 km/h</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
    <label class="fl">Lieu
     <input value="A86 · Nanterre, sens extérieur"></label>
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; ">
     <label class="fl">Montant
      <input value="135 €"></label>
     <label class="fl">Minoré
      <input value="90 €"></label>
     <label class="fl">Majoré
      <input value="375 €"></label>
     <label class="fl">Points
      <input value="1"></label></div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <div>
      <div class="fl" style="margin-bottom: 6px">Plaque</div>
      <div style="display: flex; align-items: center; gap: 10px; min-width: 0; height: 42px"><plaque texte="GE-482-KL" hauteur="32"/><b class="grn" style="font-weight: 650">Renault Master trouvé</b></div></div>
     <label class="fl">Date de l'avis
      <input value="12 déc. 2026"><small>Désignation possible jusqu'au 26 janvier</small></label></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 11px 14px; display: flex; align-items: center; gap: 12px"><span class="av" style="background: #E08500; width: 38px; height: 38px; font-size: 13px">KB</span>
     <div><b style="font-weight: 650; display: block">Karim B. conduisait ce véhicule</b>
      <div class="mut">Affecté au Renault Master le 12 décembre de 7 h à 17 h.</div></div></div></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer l'amende</button></div></section>
```

## 135 · Désigner le conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-135-designer-le-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-135`
- S'ouvre : « Désigner »
- Commandes : Copier, ouvrir antai.gouv.fr dans un nouvel onglet, confirmer → 130

```html
<ecran-derriere numero="128" nom="Amende à désigner"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Désigner Karim B." style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 800px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Désigner Karim B.</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Excès de vitesse · avis n° 2026 1234 5678</div></div><span class="av" style="background: #E08500; width: 46px; height: 46px; font-size: 16px">KB</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: flex; align-items: center; gap: 0px; min-width: 0; "><span style="display: flex; align-items: center; gap: 9px; flex: 1"><span class="ck on" style="font-size: 12px; font-weight: 700; "><dessin nom="coche" taille="14" trait="3"/></span><b style="font-weight: 650; font-size: 13.5px; ">Vérifier</b></span><span style="display: flex; align-items: center; gap: 9px; flex: 1"><span class="ck k" style="font-size: 12px; font-weight: 700; ">2</span><b style="font-weight: 650; font-size: 13.5px; ">Désigner sur antai.gouv.fr</b></span><span style="display: flex; align-items: center; gap: 9px; flex: 1"><span class="ck" style="font-size: 12px; font-weight: 700; color: #5A5C63">3</span><b style="font-weight: 650; font-size: 13.5px; color: #5A5C63; font-weight: 500">Confirmer ici</b></span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 4px 16px; display: grid; grid-template-columns: 1fr 1fr; column-gap: 34px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">2026 1234 5678</b><span class="mut" style="font-size: 12px">N° de l'avis</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">12/12/2026 à 08:47</b><span class="mut" style="font-size: 12px">Date de l'infraction</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">BENALI Karim</b><span class="mut" style="font-size: 12px">Nom et prénom</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">14/03/1988 · Bobigny (93)</b><span class="mut" style="font-size: 12px">Date et lieu de naissance</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">12 rue des Lilas, 93000 Bobigny</b><span class="mut" style="font-size: 12px">Adresse</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">880393201447</b><span class="mut" style="font-size: 12px">N° de permis</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">B, C · 02/06/2008 · Préfecture 93</b><span class="mut" style="font-size: 12px">Catégorie et délivrance</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft" style="display: flex; align-items: center; gap: 6px"><dessin nom="copier" taille="14" trait="2"/>Copier</button></span></div>
   <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px">
    <button class="soft">Tout copier</button>
    <button class="go">Ouvrir antai.gouv.fr</button></div></div>
  <div class="mut" style="font-size: 12.5px">Ces données viennent de la fiche de Karim. Elles ne sont visibles que par les gestionnaires, et Karim les voit dans ses réglages.</div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">J'ai désigné Karim B. sur antai.gouv.fr</b><span class="mut">Le 15 décembre 2026</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Prévenir Karim</b><span class="mut">Dans son application et par e-mail</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Plus tard</button>
  <button class="b k">Confirmer la désignation</button></div></section>
```

## 136 · Payer

- Capture : `docs/maquettes/macos/ecrans/ordinateur-136-payer.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-136`
- S'ouvre : « Payer »
- Commandes : Enregistre le paiement et, si demandé, la dépense

```html
<ecran-derriere numero="129" nom="Conducteur à choisir"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Enregistrer le paiement" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 680px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Enregistrer le paiement</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Stationnement gênant · Peugeot Partner</div></div><plaque texte="FT-219-RB" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Montant payé<span style="display: grid; grid-template-columns: repeat(4, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Minoré · 22 €</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Forfaitaire · 35 €</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Majoré · 75 €</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
  <div class="mut" style="margin-top: -8px">Le montant minoré s'applique jusqu'au 24 décembre.</div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date du paiement
    <button class="sl "><span>Samedi 19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Moyen
    <button class="sl "><span>Carte bancaire de l'entreprise</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="fl">Justificatif (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Glissez la confirmation de paiement.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Ajouter aux coûts du Peugeot Partner</b><span class="mut">Catégorie « Amendes »</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">À savoir</b>En France, une amende ne peut pas être retenue sur le salaire du conducteur.</span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="lk">Ouvrir amendes.gouv.fr</button><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 137 · Contester

- Capture : `docs/maquettes/macos/ecrans/ordinateur-137-contester.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-137`
- S'ouvre : « Contester »
- Commandes : Dossier classé dans « Contestées »

```html
<ecran-derriere numero="128" nom="Amende à désigner"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Contester l'amende" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 680px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Contester l'amende</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Excès de vitesse · avis n° 2026 1234 5678</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Motif<span style="display: grid; grid-template-columns: repeat(4, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Plaque usurpée</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Véhicule vendu</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Véhicule volé</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Autre</button></span></div>
  <label class="fl">Explication
   <textarea aria-label="Explication" style="height: 72px">Le Renault Master était au garage Norauto ce jour-là, facture de passage jointe.</textarea></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Envoyée le
    <button class="sl "><span>Samedi 19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Référence de la contestation
    <input value="CT-2026-449102"></label></div>
  <div class="fl">Pièces envoyées (facultatif)
   <div style="height: 52px; border-radius: 14px; background: #fff; box-shadow: 0 0 0 1px rgba(12,20,40,.14); padding: 0 9px 0 10px; display: flex; align-items: center; gap: 11px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; color: #16171A; font-size: 14px"><b style="font-weight: 650; font-weight: 600">facture-norauto-12-12.pdf</b> <span class="mut" style="font-weight: 500">214 Ko</span></span>
    <button class="soft">Ajouter</button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="lk">Ouvrir antai.gouv.fr</button><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer la contestation</button></div></section>
```

## 138 · Déclarer un sinistre

- Capture : `docs/maquettes/macos/ecrans/ordinateur-138-declarer-un-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-138`
- S'ouvre : « Un sinistre » ou « Déclarer un sinistre »
- Commandes : → 131 ; pas encore déclaré à l'assureur → 267

```html
<ecran-derriere numero="131" nom="Sinistre en cours"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Déclarer un sinistre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Déclarer un sinistre</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Type<span style="display: grid; grid-template-columns: repeat(6, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Accrochage</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Collision</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Bris de glace</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Vol</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Vandalisme</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Date et heure
    <input value="3 nov. 2026, 10:40"></label>
   <label class="fl">Lieu
    <input value="Parking Carrefour, Bobigny"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Véhicule
    <button class="sl "><span>Ford Transit · EK-115-QP</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Conducteur
    <button class="sl "><span>Sara M.</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button><small>D'après l'affectation du 3 novembre</small></div></div>
  <div style="display: grid; grid-template-columns: 1fr 1fr 2.6fr; gap: 12px; ">
   <div class="fl">Autre véhicule<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Oui</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Non</button></span></div>
   <div class="fl">Des blessés<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Oui</button>
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Non</button></span></div>
   <div class="fl">Responsabilité<span style="display: grid; grid-template-columns: repeat(4, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">À déterminer</button>
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Non responsable</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Partagée</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Responsable</button></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; ">
   <div>
    <div class="fl" style="margin-bottom: 7px">Photos (jusqu'à 10)</div>
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span>
     <button aria-label="Ajouter une photo" style="width: 64px; height: 64px; border-radius: 16px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; color: #0A62E6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="plus" taille="22" trait="2.4"/></button></div></div>
   <div class="fl">Constat amiable
    <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Photo ou scan du constat, recto et verso.</span>
     <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div></div>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="horloge" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">À déclarer à l'assureur sous 5 jours ouvrés (2 pour un vol).</span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Déclarer</button></div></section>
```

## 139 · Clore le sinistre

- Capture : `docs/maquettes/macos/ecrans/ordinateur-139-clore-le-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-139`
- S'ouvre : « Clore le sinistre »
- Commandes : Reste à charge = réparations − remboursement ; dépense si demandé

```html
<ecran-derriere numero="131" nom="Sinistre en cours"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Clore le sinistre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 680px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Clore le sinistre</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Accrochage parking · Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Coût total des réparations
    <input value="1 240,00 €"></label>
   <label class="fl">Remboursé par l'assureur
    <input value="940,00 €"></label>
   <label class="fl">Franchise payée
    <input value="300,00 €"></label></div>
  <div class="fl">Date de clôture
   <button class="sl "><span>Mercredi 23 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 14px 18px; display: grid; grid-template-columns: repeat(3, 1fr)">
   <div>
    <div class="mut">Réparations</div>
    <div class="big" style="font-size: 23px; margin-top: 6px">1 240 €</div></div>
   <div>
    <div class="mut">Assureur</div>
    <div class="big" style="font-size: 23px; margin-top: 6px">− 940 €</div></div>
   <div>
    <div class="mut">Reste à charge</div>
    <div class="big red" style="font-size: 23px; margin-top: 6px">300 €</div></div></div>
  <div class="fl">Factures et courrier de l'assureur (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Glissez les documents : la facture est lue comme les autres.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Ajouter 300 € aux coûts du Ford Transit</b><span class="mut">Catégorie « Sinistres »</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Clore le sinistre</button></div></section>
```

## 140 · Amendes

- Capture : `docs/maquettes/macos/ecrans/mobile-140-amendes.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-140`
- S'ouvre : 281, Amendes et sinistres
- Commandes : Ligne → 142 ; + → 282

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amendes et sinistres</h1>
   <div class="mut" style="font-size: 12.5px">17 amendes, 4 sinistres en 2026</div></div>
  <div style="position: absolute; right: 0">
   <button class="go" aria-label="Ajouter" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Amendes</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Sinistres</button></span></div></div>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">À désigner 2</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Désignées</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Payées</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Contestées</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-ech" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Excès de vitesse · 135 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Renault Master · Karim B.</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">26 janv.</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="ico-stationnement"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Stationnement · 35 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Peugeot Partner · à choisir</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">23 janv.</b></div></div>
 <p style="font-size: 13px; padding: 0 6px; color: #24344C">La date est la fin du délai de 45 jours pour désigner.</p></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 141 · Sinistres

- Capture : `docs/maquettes/macos/ecrans/mobile-141-sinistres.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-141`
- S'ouvre : Segment Sinistres
- Commandes : Ligne → 147 ou 148

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amendes et sinistres</h1>
   <div class="mut" style="font-size: 12.5px">17 amendes, 4 sinistres en 2026</div></div>
  <div style="position: absolute; right: 0">
   <button class="go" aria-label="Ajouter" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Amendes</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Sinistres</button></span></div></div>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">En cours 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">À déclarer 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Clos 3</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Bris de glace</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Renault Clio · Léa T.</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">À déclarer</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 42px; height: 42px; border-radius: 13px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Accrochage parking</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ford Transit · Sara M.</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">Assureur</b></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 142 · Amende

- Capture : `docs/maquettes/macos/ecrans/mobile-142-amende.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-142`
- S'ouvre : Ligne d'une amende
- Commandes : → 144, 146, 287

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amende</h1>
   <div class="mut" style="font-size: 12.5px">Avis du 12 déc.</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px"><span class="amb" style="font-weight: 650; font-size: 14px">À désigner avant le 26 janvier</span>
  <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 2px 0 10px">Excès de vitesse</h2>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="GE-482-KL" hauteur="28"/><span>12 déc. à 08:47</span></div>
  <div style="height: 14px"></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; ">
   <div>
    <div class="mut" style="font-size: 13px">Montant</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">135 €</div></div>
   <div>
    <div class="mut" style="font-size: 13px">Minoré</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">90 €</div></div>
   <div>
    <div class="mut" style="font-size: 13px">Points</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">1</div></div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #E08500; width: 44px; height: 44px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim B. conduisait</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Affecté de 7 h à 17 h</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Lieu</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">A86 · Nanterre</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Vitesse</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">87 km/h, limite 70</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Avis</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">2026 1234 5678</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Désigner Karim B.</button>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Payer</button>
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Contester</button></div></div></div>
```

## 143 · Avis lu

- Capture : `docs/maquettes/macos/ecrans/mobile-143-avis-lu.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-143`
- S'ouvre : Avis photographié
- Commandes : « Enregistrer » → 142

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Nouvelle amende</h1></div></div>
 <div style="height: 214px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 20px; flex: none">
  <div style="width: 232px; background: #fff; border-radius: 6px; border-top: 6px solid #1F4BB8; box-shadow: 0 12px 30px rgba(14,28,56,.2); padding: 16px 18px 18px; font: 11.5px/1.65 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>AVIS DE CONTRAVENTION</b><br>N° 2026 1234 5678
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Le 12/12/2026 à 08:47<br>A86 · Nanterre, ext.<br>87 km/h, limite 70<br>Véhicule GE-482-KL
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>Amende forfaitaire<br><b style="font-size: 15px">135 €</b></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="font-weight: 650; font-size: 14px; flex: 1; padding: 10px 0 4px">Avis lu automatiquement</span></div>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 43px"><span style="flex: 1; min-width: 0">Infraction</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Excès de vitesse</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 43px"><span style="flex: 1; min-width: 0">Date</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">12 déc. · 08:47</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 43px"><span style="flex: 1; min-width: 0">Montant</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">135 €, minoré 90 €</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 43px"><span style="flex: 1; min-width: 0">Points</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 43px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><plaque texte="GE-482-KL" hauteur="22"/></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 0 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim B. conduisait</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Affecté de 7 h à 17 h</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div></div>
 <div style="margin-top: auto">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button></div></div>
```

## 144 · Désigner

- Capture : `docs/maquettes/macos/ecrans/mobile-144-designer.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-144`
- S'ouvre : « Désigner »
- Commandes : « C'est fait » → 145

```html
<ecran-derriere numero="142" nom="Amende"/>
<div class="dim"></div>
<section role="dialog" aria-label="Désigner Karim B." style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Désigner Karim B.</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Excès de vitesse · avis du 12 déc.</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">N° de l'avis</span><b style="font-weight: 600">2026 1234 5678</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">Nom</span><b style="font-weight: 600">BENALI Karim</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">Naissance</span><b style="font-weight: 600">14/03/1988 · Bobigny</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">Adresse</span><b style="font-weight: 600">12 rue des Lilas, Bobigny</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">N° de permis</span><b style="font-weight: 600">880393201447</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 53px"><span style="flex: 1; min-width: 0"><span class="mut" style="font-size: 13px; display: block">Délivré le</span><b style="font-weight: 600">02/06/2008</b></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">
     <button aria-label="Copier" class="blu" style="display: flex"><dessin nom="copier" taille="20" trait="2"/></button></b></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="b" style="height: 48px; border-radius: 24px">Tout copier</button>
   <button class="b" style="height: 48px; border-radius: 24px">antai.gouv.fr</button></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Prévenir Karim</b><span class="mut">Application et e-mail</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">C'est fait, je l'ai désigné</button></section>
```

## 145 · Amende désignée

- Capture : `docs/maquettes/macos/ecrans/mobile-145-amende-designee.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-145`
- S'ouvre : Amende désignée
- Commandes : Retour

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amende</h1>
   <div class="mut" style="font-size: 12.5px">Avis du 2 déc.</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px"><span class="grn" style="font-weight: 650; font-size: 14px">Julien P. désigné le 4 déc.</span>
  <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 2px 0 6px">Feu rouge franchi</h2>
  <p style="color: #3B3E45; line-height: 1.45; ">Il reçoit l'avis à son nom. Il a été prévenu.</p>
  <div style="height: 12px"></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; ">
   <div>
    <div class="mut" style="font-size: 13px">Montant</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">135 €</div></div>
   <div>
    <div class="mut" style="font-size: 13px">Points</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">4</div></div>
   <div>
    <div class="mut" style="font-size: 13px">Entreprise</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">0 €</div></div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Avis reçu et lu</b><span class="mut" style="font-size: 13.5px">3 déc.</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Désigné sur antai.gouv.fr</b><span class="mut" style="font-size: 13.5px">4 déc., par Hamdi</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Julien prévenu</b><span class="mut" style="font-size: 13.5px">4 déc.</span></span></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 146 · Payer

- Capture : `docs/maquettes/macos/ecrans/mobile-146-payer.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-146`
- S'ouvre : « Payer »
- Commandes : Comme 136

```html
<ecran-derriere numero="140" nom="Amendes"/>
<div class="dim"></div>
<section role="dialog" aria-label="Paiement" style="position: absolute; left: 0; right: 0; top: 180px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Paiement</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Stationnement · Peugeot Partner</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Minoré 22 €</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">35 €</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Majoré</button></span></div></div>
  <div class="fl">Date
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>19 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre la confirmation</span><span class="mut">Facultatif</span></button>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Ajouter aux coûts</b><span class="mut">Catégorie « Amendes »</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">Une amende ne peut pas être retenue sur le salaire.</span></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button></section>
```

## 147 · Sinistre en cours

- Capture : `docs/maquettes/macos/ecrans/mobile-147-sinistre-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-147`
- S'ouvre : Ligne d'un sinistre
- Commandes : → 285, 286

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Sinistre</h1>
   <div class="mut" style="font-size: 12.5px">3 nov.</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px"><span class="blu" style="font-weight: 650; font-size: 14px">Chez l'assureur</span>
  <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 2px 0 10px">Accrochage parking</h2>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="EK-115-QP" hauteur="28"/><span>Transit · Sara M.</span></div>
  <div style="height: 14px"></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; ">
   <div>
    <div class="mut" style="font-size: 13px">Franchise</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">300 €</div></div>
   <div>
    <div class="mut" style="font-size: 13px">Devis</div>
    <div class="big" style="font-size: 22px; margin-top: 5px">1 240 €</div></div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Déclaré par Sara</b><span class="mut" style="font-size: 13.5px">3 nov., 4 photos et le constat</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Déclaré à AXA</b><span class="mut" style="font-size: 13.5px">4 nov., AX-2611-0042</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Expertise</b><span class="mut" style="font-size: 13.5px">12 nov.</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style="background: #0A62E6; box-shadow: none"></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Réparation</b><span class="mut" style="font-size: 13.5px">21 au 23 déc., Carrosserie Martin</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style=""></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Indemnisation et clôture</b><span class="mut" style="font-size: 13.5px"></span></span></div></div></div>
 <div style="margin-top: auto; flex: none">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter une étape</button>
   <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Clore</button></div></div></div>
```

## 148 · Sinistre à déclarer

- Capture : `docs/maquettes/macos/ecrans/mobile-148-sinistre-a-declarer.jpg`
- HTML complet : `docs/maquettes/macos/planches/128-148-sinistres-amendes.html#ecran-148`
- S'ouvre : Sinistre pas encore déclaré à l'assureur
- Commandes : Appeler, écrire, « C'est déclaré » → 147

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Sinistre</h1>
   <div class="mut" style="font-size: 12.5px">Aujourd'hui, 08:15</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 0 0 10px">Bris de glace</h2>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="FV-377-HD" hauteur="28"/><span>Clio · Léa T.</span></div>
  <div style="border-radius: 18px; background: #FCE9EA; padding: 13px 15px; margin-top: 14px"><b style="font-weight: 650; display: block; color: #A80F1C">À déclarer à l'assureur avant mercredi</b><span style="font-size: 14px">5 jours ouvrés après le sinistre (2 pour un vol).</span></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Assureur de la flotte</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Assureur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">AXA Entreprises</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Contrat</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">FL-88213</b></div></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Appeler</button>
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Écrire</button></div>
 <p style="font-size: 13px; padding: 0 6px; color: #24344C">« Écrire » prépare un e-mail avec les photos et le constat.</p>
 <div style="margin-top: auto">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">C'est déclaré</button></div></div>
```
