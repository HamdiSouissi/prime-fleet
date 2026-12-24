# Écrans 089 à 102 : Échéances

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : echeances.list, get, create, rdv, done, postpone, cancel, types.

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
| 089 | Vue Liste | Ordinateur | Segment Liste |
| 090 | Vue Année | Ordinateur | Segment Année |
| 091 | Aucune échéance | Ordinateur | Aucune échéance |
| 092 | Rendez-vous pris | Ordinateur | Échéance avec rendez-vous |
| 093 | Nouvelle échéance | Ordinateur | « Ajouter » |
| 094 | Marquer comme fait | Ordinateur | « Marquer fait » |
| 095 | Reporter | Ordinateur | « Reporter » |
| 096 | Liste | Téléphone | Segment Liste (téléphone) |
| 097 | Mois | Téléphone | Segment Mois (téléphone) |
| 098 | Aucune échéance | Téléphone | Aucune échéance |
| 099 | Détail | Téléphone | Ligne d'une échéance |
| 100 | Marquer comme fait | Téléphone | « Marquer fait » |
| 101 | Reporter | Téléphone | « Reporter » |
| 102 | Nouvelle échéance | Téléphone | + |

## 089 · Vue Liste

- Capture : `docs/maquettes/macos/ecrans/ordinateur-089-vue-liste.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-089`
- S'ouvre : Segment Liste
- Commandes : Ligne : détail à droite

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Types</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Contrôle technique</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">18</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #1498B4; flex: none"></span><span style="flex: 1; white-space: nowrap">Pneus</span><span class="mut">6</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Équipements</span><span class="mut">5</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Statut</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">En retard</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Faites ce mois</span><span class="mut">3</span></button>
  <div style="margin-top: auto; background: rgba(255,255,255,.72); border-radius: 12px; padding: 12px"><b style="font-weight: 650">Rappels par e-mail</b>
   <p class="mut" style="font-size: 12px; margin: 3px 0 6px">30, 15 et 3 jours avant, au gestionnaire et au conducteur.</p>
   <button class="blu" style="font-weight: 600">Modifier</button></div></aside>
 <div style="position: absolute; left: 234px; right: 360px; top: 0; bottom: 0; display: flex; flex-direction: column">
  <div style="height: 64px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">Toutes les échéances</h1><span class="cap seg">
    <button aria-pressed="true">Liste</button>
    <button aria-pressed="false">Mois</button>
    <button aria-pressed="false">Année</button></span>
   <button class="go">Ajouter</button></div>
  <div style="flex: 1; padding-right: 4px">
   <h3 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 7px 8px 2px">En retard</h3>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: #DFEAFB"><span class="app sm a-ech" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Contrôle technique · Renault Master</b><span class="mut" style="font-size: 12px">GE-482-KL · Karim B.</span></span><span class="mut" style="width: 104px">jeu. 17 déc.</span><b class="red" style="width: 108px; text-align: right; font-weight: 600">Dépassé de 2 j</b></button>
   <h3 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 7px 8px 2px">Cette semaine</h3>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-pne" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-pneu"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Pneus hiver · Ford Transit</b><span class="mut" style="font-size: 12px">EK-115-QP · Sara M.</span></span><span class="mut" style="width: 104px">mar. 22 déc.</span><b class="blu" style="width: 108px; text-align: right; font-weight: 600">RDV à 9:00</b></button>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-fac" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Assurance · Peugeot Partner</b><span class="mut" style="font-size: 12px">FT-219-RB · contrat AXA Pro</span></span><span class="mut" style="width: 104px">mer. 23 déc.</span><b class="amb" style="width: 108px; text-align: right; font-weight: 600">Dans 4 jours</b></button>
   <h3 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 7px 8px 2px">Ce mois-ci et janvier</h3>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-con" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Vidange (estimée) · Citroën Jumpy</b><span class="mut" style="font-size: 12px">HB-730-TZ · à 30 000 km, compteur 29 410 km</span></span><span class="mut" style="width: 104px">vers le 30 déc.</span><b class="amb" style="width: 108px; text-align: right; font-weight: 600">Dans 590 km</b></button>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-con" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Révision · Iveco Daily</b><span class="mut" style="font-size: 12px">EZ-668-MN</span></span><span class="mut" style="width: 104px">lun. 4 janv.</span><b class="blu" style="width: 108px; text-align: right; font-weight: 600">RDV à 14:00</b></button>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-cou" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Visite médicale · Sara M.</b><span class="mut" style="font-size: 12px">Permis C</span></span><span class="mut" style="width: 104px">mer. 6 janv.</span><b class="amb" style="width: 108px; text-align: right; font-weight: 600">Dans 18 jours</b></button>
   <h3 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 7px 8px 2px">Faites ce mois</h3>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-reg" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-valide"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Extincteur · Citroën Jumpy</b><span class="mut" style="font-size: 12px">HB-730-TZ</span></span><span class="mut" style="width: 104px">15 déc.</span><b class="grn" style="width: 108px; text-align: right; font-weight: 600">Fait</b></button>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-reg" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-valide"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Pneus · Renault Trafic</b><span class="mut" style="font-size: 12px">GN-904-AC</span></span><span class="mut" style="width: 104px">11 déc.</span><b class="grn" style="width: 108px; text-align: right; font-weight: 600">Fait</b></button>
   <button style="display: flex; align-items: center; gap: 12px; height: 51px; width: 100%; border-radius: 14px; padding: 0 12px 0 8px; text-align: left; background: transparent"><span class="app sm a-reg" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-valide"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-size: 13.5px">Révision · Renault Clio</b><span class="mut" style="font-size: 12px">FV-377-HD</span></span><span class="mut" style="width: 104px">9 déc.</span><b class="grn" style="width: 108px; text-align: right; font-weight: 600">Fait</b></button></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 332px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); overflow: hidden; display: flex; flex-direction: column">
  <div style="position: relative; height: 164px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%)"><dessin nom="fourgon" style="position: absolute; left: 30px; bottom: 8px; width: 272px"/></div>
  <div style="padding: 16px 18px 18px; flex: 1; display: flex; flex-direction: column; gap: 14px">
   <div><span class="red" style="font-weight: 650">Dépassé depuis 2 jours</span>
    <h2 style="font-size: 22px; font-weight: 700; letter-spacing: -.025em; margin: 2px 0 9px">Contrôle technique</h2>
    <div style="display: flex; align-items: center; gap: 9px"><plaque texte="GE-482-KL" hauteur="25"/><span>Master · Karim B.</span></div></div>
   <p style="color: #3B3E45">Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.</p>
   <div style="display: flex; flex-direction: column; gap: 8px">
    <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Prendre rendez-vous</button>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
     <button class="cap" style="justify-content: center; font-weight: 600">Marquer fait</button>
     <button class="cap" style="justify-content: center; font-weight: 600">Reporter</button></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 12px 15px 4px">
    <h3 style="font-size: 13.5px; font-weight: 650">Rappels envoyés</h3>
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>30 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">17 nov.</b></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>15 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">2 déc.</b></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>3 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">14 déc.</b></div></div>
   <button class="cap" style="margin-top: auto; border-radius: 14px; height: 44px; padding: 0 14px 0 8px; gap: 10px; font-weight: 550"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px">PDF</span>PV du contrôle 2024<span style="margin-left: auto; display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 090 · Vue Année

- Capture : `docs/maquettes/macos/ecrans/ordinateur-090-vue-annee.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-090`
- S'ouvre : Segment Année
- Commandes : Jour coloré : détail à droite ; clic sur un mois → 003 sur ce mois

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Types</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Contrôle technique</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">18</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #1498B4; flex: none"></span><span style="flex: 1; white-space: nowrap">Pneus</span><span class="mut">6</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Équipements</span><span class="mut">5</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Statut</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">En retard</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Faites ce mois</span><span class="mut">3</span></button>
  <div style="margin-top: auto; background: rgba(255,255,255,.72); border-radius: 12px; padding: 12px"><b style="font-weight: 650">Rappels par e-mail</b>
   <p class="mut" style="font-size: 12px; margin: 3px 0 6px">30, 15 et 3 jours avant, au gestionnaire et au conducteur.</p>
   <button class="blu" style="font-weight: 600">Modifier</button></div></aside>
 <div style="position: absolute; left: 234px; right: 360px; top: 0; bottom: 0; display: flex; flex-direction: column">
  <div style="height: 64px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">2027</h1><span class="cap seg">
    <button aria-pressed="false">Liste</button>
    <button aria-pressed="false">Mois</button>
    <button aria-pressed="true">Année</button></span><span class="cap">
    <button class="ic" aria-label="Précédent"><dessin nom="chevron-gauche" taille="15" trait="2.4"/></button>
    <button style="padding: 0 6px">Aujourd'hui</button>
    <button class="ic" aria-label="Suivant"><dessin nom="chevron-droite" taille="14" trait="2.4"/></button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 11px; align-content: start">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 9px 11px 7px; min-width: 0">
    <div style="display: flex; align-items: center; gap: 6px; min-width: 0; margin-bottom: 4px"><b style="font-weight: 650; flex: 1; font-size: 13px">Janvier</b>
     <div class="mut" style="font-size: 11px">4 échéances</div></div>
    <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; text-align: center"><span class="mut" style="font-size: 10px">L</span><span class="mut" style="font-size: 10px">M</span><span class="mut" style="font-size: 10px">M</span><span class="mut" style="font-size: 10px">J</span><span class="mut" style="font-size: 10px">V</span><span class="mut" style="font-size: 10px">S</span><span class="mut" style="font-size: 10px">D</span><span></span><span></span><span></span><span></span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">1</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">2</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">3</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #5346D6; color: #fff">4</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">5</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #2FB457; color: #fff">6</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">7</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">8</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">9</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">10</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">11</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #F09A0A; color: #fff">12</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">13</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">14</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">15</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">16</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">17</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">18</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">19</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #5346D6; color: #fff">20</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">21</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">22</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">23</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">24</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">25</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">26</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">27</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">28</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">29</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">30</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">31</span></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 9px 11px 7px; min-width: 0">
    <div style="display: flex; align-items: center; gap: 6px; min-width: 0; margin-bottom: 4px"><b style="font-weight: 650; flex: 1; font-size: 13px">Février</b>
     <div class="mut" style="font-size: 11px">1 échéance</div></div>
    <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; text-align: center"><span class="mut" style="font-size: 10px">L</span><span class="mut" style="font-size: 10px">M</span><span class="mut" style="font-size: 10px">M</span><span class="mut" style="font-size: 10px">J</span><span class="mut" style="font-size: 10px">V</span><span class="mut" style="font-size: 10px">S</span><span class="mut" style="font-size: 10px">D</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">1</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">2</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">3</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">4</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">5</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">6</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">7</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">8</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">9</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">10</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">11</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">12</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">13</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #F09A0A; color: #fff">14</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">15</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">16</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">17</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">18</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">19</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">20</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">21</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">22</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">23</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">24</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">25</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">26</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">27</span><span style="height: 19px; border-radius: 7px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center; color: #3B3E45">28</span></div></div>
   <p>MARS À DÉCEMBRE : même carte de mois que janvier et février (voir la capture).</p>
   <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 332px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); overflow: hidden; display: flex; flex-direction: column">
    <div style="position: relative; height: 164px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%)"><dessin nom="fourgon" style="position: absolute; left: 30px; bottom: 8px; width: 272px"/></div>
    <div style="padding: 16px 18px 18px; flex: 1; display: flex; flex-direction: column; gap: 14px">
     <div><span class="red" style="font-weight: 650">Dépassé depuis 2 jours</span>
      <h2 style="font-size: 22px; font-weight: 700; letter-spacing: -.025em; margin: 2px 0 9px">Contrôle technique</h2>
      <div style="display: flex; align-items: center; gap: 9px"><plaque texte="GE-482-KL" hauteur="25"/><span>Master · Karim B.</span></div></div>
     <p style="color: #3B3E45">Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.</p>
     <div style="display: flex; flex-direction: column; gap: 8px">
      <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Prendre rendez-vous</button>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
       <button class="cap" style="justify-content: center; font-weight: 600">Marquer fait</button>
       <button class="cap" style="justify-content: center; font-weight: 600">Reporter</button></div></div>
     <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 12px 15px 4px">
      <h3 style="font-size: 13.5px; font-weight: 650">Rappels envoyés</h3>
      <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>30 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">17 nov.</b></div>
      <hr class="hr">
      <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>15 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">2 déc.</b></div>
      <hr class="hr">
      <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>3 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">14 déc.</b></div></div>
     <button class="cap" style="margin-top: auto; border-radius: 14px; height: 44px; padding: 0 14px 0 8px; gap: 10px; font-weight: 550"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px">PDF</span>PV du contrôle 2024<span style="margin-left: auto; display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button></div></aside></section>
  <dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 091 · Aucune échéance

- Capture : `docs/maquettes/macos/ecrans/ordinateur-091-aucune-echeance.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-091`
- S'ouvre : Aucune échéance
- Commandes : → 093

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Types</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Contrôle technique</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #1498B4; flex: none"></span><span style="flex: 1; white-space: nowrap">Pneus</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Équipements</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Statut</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">En retard</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Faites ce mois</span><span class="mut">0</span></button>
  <div style="margin-top: auto; background: rgba(255,255,255,.72); border-radius: 12px; padding: 12px"><b style="font-weight: 650">Rappels par e-mail</b>
   <p class="mut" style="font-size: 12px; margin: 3px 0 6px">30, 15 et 3 jours avant, au gestionnaire et au conducteur.</p>
   <button class="blu" style="font-weight: 600">Modifier</button></div></aside>
 <div style="position: absolute; left: 234px; right: 360px; top: 0; bottom: 0; display: flex; flex-direction: column">
  <div style="height: 64px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">Décembre 2026</h1><span class="cap seg">
    <button aria-pressed="false">Liste</button>
    <button aria-pressed="true">Mois</button>
    <button aria-pressed="false">Année</button></span><span class="cap">
    <button class="ic" aria-label="Précédent"><dessin nom="chevron-gauche" taille="15" trait="2.4"/></button>
    <button style="padding: 0 6px">Aujourd'hui</button>
    <button class="ic" aria-label="Suivant"><dessin nom="chevron-droite" taille="14" trait="2.4"/></button></span>
   <button class="go">Ajouter</button></div>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span class="app a-ech" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-echeances"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucune échéance</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez le contrôle technique, l'assurance ou l'entretien d'un véhicule, ou le permis d'un conducteur. Les rappels partiront tout seuls.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Ajouter une échéance</button></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 332px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 40px"><span class="mut" style="font-size: 14px">Le détail d'une échéance apparaîtra ici : rappels, historique, justificatif.</span></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 092 · Rendez-vous pris

- Capture : `docs/maquettes/macos/ecrans/ordinateur-092-rendez-vous-pris.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-092`
- S'ouvre : Échéance avec rendez-vous
- Commandes : « Marquer comme fait » → 094 ; « Modifier le RDV » → 011 prérempli ; « Reporter » → 095

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Types</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Contrôle technique</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #5346D6; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">18</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #1498B4; flex: none"></span><span style="flex: 1; white-space: nowrap">Pneus</span><span class="mut">6</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Équipements</span><span class="mut">5</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Statut</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">En retard</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">5</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Faites ce mois</span><span class="mut">3</span></button>
  <div style="margin-top: auto; background: rgba(255,255,255,.72); border-radius: 12px; padding: 12px"><b style="font-weight: 650">Rappels par e-mail</b>
   <p class="mut" style="font-size: 12px; margin: 3px 0 6px">30, 15 et 3 jours avant, au gestionnaire et au conducteur.</p>
   <button class="blu" style="font-weight: 600">Modifier</button></div></aside>
 <div style="position: absolute; left: 234px; right: 360px; top: 0; bottom: 0; display: flex; flex-direction: column">
  <div style="height: 64px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">Décembre 2026</h1><span class="cap seg">
    <button aria-pressed="false">Liste</button>
    <button aria-pressed="true">Mois</button>
    <button aria-pressed="false">Année</button></span><span class="cap">
    <button class="ic" aria-label="Mois précédent"><dessin nom="chevron-gauche" taille="15" trait="2.4"/></button>
    <button style="padding: 0 6px">Aujourd'hui</button>
    <button class="ic" aria-label="Mois suivant"><dessin nom="chevron-droite" taille="14" trait="2.4"/></button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); height: 28px; flex: none" class="mut"><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Lun.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Mar.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Mer.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Jeu.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Ven.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Sam.</span><span style="padding-left: 11px; font-weight: 600; font-size: 12px">Dim.</span></div>
  <div style="flex: 1; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-template-rows: repeat(5, minmax(0, 1fr)); padding-bottom: 10px">
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">7</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">8</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">9</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #ECEEF2; color: #5F626A; text-decoration: line-through">Révision<span style="display: block; font-weight: 500">Clio</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">10</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">11</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #ECEEF2; color: #5F626A; text-decoration: line-through">Pneus<span style="display: block; font-weight: 500">Trafic</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">12</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">13</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">14</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">15</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #ECEEF2; color: #5F626A; text-decoration: line-through">Extincteur<span style="display: block; font-weight: 500">Jumpy</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">16</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">17</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; background: #FBDDE0; color: #A80F1C">Contrôle<span style="display: block; font-weight: 500">Dépassé</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">18</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; background: #D8152A; color: #fff">19</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">20</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">21</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: linear-gradient(180deg,#2F7DF6,#0A56CF); color: #fff; box-shadow: 0 4px 12px rgba(10,86,207,.35), inset 0 1px 0 rgba(255,255,255,.35)">14:00 CT<span style="display: block; font-weight: 500">Master</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">22</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #DDF2F6; color: #0B6479">Pneus hiver<span style="display: block; font-weight: 500">Transit</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">23</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #FFEBC7; color: #7A4600">Assurance<span style="display: block; font-weight: 500">Partner</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">24</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">25</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">26</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">27</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">28</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #E6E3FC; color: #4236B8">Révision<span style="display: block; font-weight: 500">Trafic</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">29</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">30</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #fff; color: #4B3FD0; box-shadow: inset 0 0 0 1.5px #A79FEF">Vidange<span style="display: block; font-weight: 500">Jumpy</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; ">31</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">1</span> <span class="mut" style="font-size: 12px">janvier</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">2</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">3</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">4</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">5</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">6</span></div>
    <button style="display: block; width: 100%; height: 46px; border-radius: 12px; padding: 0 10px; line-height: 1.35; font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #DDF3E3; color: #1B7036">Visite<span style="display: block; font-weight: 500">Sara M.</span></button></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">7</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">8</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">9</span></div></div>
   <div style="border-top: 1px solid rgba(12,20,40,.09); padding: 6px 5px; min-width: 0; display: flex; flex-direction: column; gap: 6px">
    <div style="display: flex; align-items: center; gap: 2px"><span style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 500; color: #6A6D75">10</span></div></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 332px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); overflow: hidden; display: flex; flex-direction: column">
  <div style="position: relative; height: 164px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%)"><dessin nom="fourgon" style="position: absolute; left: 30px; bottom: 8px; width: 272px"/></div>
  <div style="padding: 12px 18px 12px; flex: 1; display: flex; flex-direction: column; gap: 10px">
   <div><span class="blu" style="font-weight: 650">Rendez-vous lundi 21 décembre à 14:00</span>
    <h2 style="font-size: 22px; font-weight: 700; letter-spacing: -.025em; margin: 2px 0 8px">Contrôle technique</h2>
    <div style="display: flex; align-items: center; gap: 9px; min-width: 0; "><plaque texte="GE-482-KL" hauteur="25"/><span>Master · Karim B.</span></div></div>
   <p style="color: #3B3E45; line-height: 1.45; ">Autosur Pantin, pris par Hamdi le 19 déc. Le véhicule ne doit pas circuler d'ici là.</p>
   <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0; ">
    <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Marquer comme fait</button>
    <div style="display: grid; grid-template-columns: 1.25fr 1fr; gap: 8px">
     <button class="cap" style="justify-content: center; font-weight: 600">Modifier le RDV</button>
     <button class="cap" style="justify-content: center; font-weight: 600">Reporter</button></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Rappels</h2></div>
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>3 jours avant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">14 déc.</b></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #0A62E6; flex: none"></span>Veille du rendez-vous<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">20 déc. à 7:30</b></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span>Relance du lundi<b class="mut" style="margin-left: auto; font-weight: 600; white-space: nowrap">suspendue</b></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; padding: 4px 16px">
    <div style="display: flex; align-items: center; gap: 9px; height: 38px">Dernier contrôle, favorable<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">17 déc. 2024</b></div></div></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 093 · Nouvelle échéance

- Capture : `docs/maquettes/macos/ecrans/ordinateur-093-nouvelle-echeance.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-093`
- S'ouvre : « Ajouter »
- Commandes : Champs selon « véhicule / conducteur » et « date / kilométrage »

```html
<ecran-derriere numero="003" nom="Échéances"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouvelle échéance" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouvelle échéance</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Pour<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Un véhicule</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Un conducteur</button></span></div>
   <div class="fl">Véhicule
    <button class="sl "><span>Renault Master · GE-482-KL</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type
    <button class="sl "><span>Contrôle technique</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Échéance<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">À une date</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">À un kilométrage</button></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date
    <button class="sl "><span>Vendredi 17 décembre 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Se répète
    <button class="sl "><span>Tous les 2 ans</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <label class="fl">Note (facultatif)
   <input value="Centre habituel : Autosur Pantin"></label>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">Les rappels partiront 30, 15 et 3 jours avant, aux gestionnaires et à Karim B.</span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter l'échéance</button></div></section>
```

## 094 · Marquer comme fait

- Capture : `docs/maquettes/macos/ecrans/ordinateur-094-marquer-comme-fait.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-094`
- S'ouvre : « Marquer fait »
- Commandes : Crée la prochaine échéance selon la fréquence du type

```html
<ecran-derriere numero="003" nom="Échéances"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Marquer comme fait" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Marquer comme fait</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Contrôle technique · Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Fait le
    <button class="sl "><span>Lundi 21 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Kilométrage
    <input value="86 610 km"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Lieu
    <input value="Autosur Pantin"></label>
   <div class="fl">Résultat<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Favorable</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Contre-visite</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Défavorable</button></span></div></div>
  <div class="fl">Justificatif
   <div style="height: 52px; border-radius: 14px; background: #fff; box-shadow: 0 0 0 1px rgba(12,20,40,.14); padding: 0 9px 0 10px; display: flex; align-items: center; gap: 11px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; color: #16171A; font-size: 14px"><b style="font-weight: 650; font-weight: 600">pv-controle-2026.pdf</b> <span class="mut" style="font-weight: 500">412 Ko</span></span>
    <button class="soft">Remplacer</button></div></div>
  <div class="nb k-g"><span style="color: #1B7036; display: flex; flex: none"><dessin nom="horloge" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Prochaine échéance : 21 décembre 2028</b>Dans 2 ans, comme le prévoit le type.</span>
   <button class="soft" style="background: #fff">Modifier</button></div>
  <div class="mut">Le PV rejoint les documents du véhicule. Les rappels de cette échéance s'arrêtent.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Marquer comme fait</button></div></section>
```

## 095 · Reporter

- Capture : `docs/maquettes/macos/ecrans/ordinateur-095-reporter.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-095`
- S'ouvre : « Reporter »
- Commandes : Motif obligatoire

```html
<ecran-derriere numero="003" nom="Échéances"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Reporter l'échéance" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 680px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Reporter l'échéance</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Assurance · Peugeot Partner, prévue le mercredi 23 décembre</div></div><plaque texte="FT-219-RB" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Nouvelle date
   <button class="sl "><span>Dimanche 31 janvier 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Motif (obligatoire)
   <textarea aria-label="Motif (obligatoire)" style="height: 74px">L'assureur prolonge la couverture par avenant jusqu'à fin janvier, la nouvelle attestation arrive à ce moment-là.</textarea></label>
  <div class="fl">Justificatif (facultatif)
   <div style="height: 52px; border-radius: 14px; background: #fff; box-shadow: 0 0 0 1px rgba(12,20,40,.14); padding: 0 9px 0 10px; display: flex; align-items: center; gap: 11px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; color: #16171A; font-size: 14px"><b style="font-weight: 650; font-weight: 600">avenant-axa-pro.pdf</b> <span class="mut" style="font-weight: 500">186 Ko</span></span>
    <button class="soft">Remplacer</button></div></div>
  <div class="mut">Le report est noté dans l'historique avec son motif. Les rappels repartent d'après la nouvelle date.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Reporter au 31 janvier</button></div></section>
```

## 096 · Liste

- Capture : `docs/maquettes/macos/ecrans/mobile-096-liste.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-096`
- S'ouvre : Segment Liste (téléphone)
- Commandes : Ligne → 099

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Échéances</h1><span style="font-weight: 500; color: #24344C">23 échéances</span></div>
  <button class="go" aria-label="Ajouter une échéance" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Liste</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Semaine</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Mois</button></span></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">En retard</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-ech" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Contrôle technique</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Renault Master</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">2 jours</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Cette semaine</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-pne" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-pneu"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Pneus hiver</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ford Transit</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">RDV 9:00</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Assurance</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Peugeot Partner</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">mer. 23</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Ensuite</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-con" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Vidange estimée</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Citroën Jumpy</span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">30 déc.</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-cou" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Visite médicale</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Sara M., permis C</span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">6 janv.</b></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Plus"/>
```

## 097 · Mois

- Capture : `docs/maquettes/macos/ecrans/mobile-097-mois.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-097`
- S'ouvre : Segment Mois (téléphone)
- Commandes : Jour → liste sous le calendrier

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Échéances</h1><span style="font-weight: 500; color: #24344C">Décembre 2026</span></div>
  <button class="go" aria-label="Ajouter une échéance" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Liste</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Semaine</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Mois</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 12px 10px">
  <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px; text-align: center"><span class="mut" style="font-size: 12.5px">L</span><span class="mut" style="font-size: 12.5px">M</span><span class="mut" style="font-size: 12.5px">M</span><span class="mut" style="font-size: 12.5px">J</span><span class="mut" style="font-size: 12.5px">V</span><span class="mut" style="font-size: 12.5px">S</span><span class="mut" style="font-size: 12.5px">D</span><span></span>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">1<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">2<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">3<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">4<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">5<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">6<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">7<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">8<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">9<i style="width: 5px; height: 5px; border-radius: 50%; background: #5346D6"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">10<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">11<i style="width: 5px; height: 5px; border-radius: 50%; background: #1498B4"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">12<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">13<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">14<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">15<i style="width: 5px; height: 5px; border-radius: 50%; background: #8B93A1"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">16<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; background: #16171A; color: #fff; font-weight: 650">17<i style="width: 5px; height: 5px; border-radius: 50%; background: #D8152A"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">18<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: #D8152A; font-weight: 700">19<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">20<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">21<i style="width: 5px; height: 5px; border-radius: 50%; background: #0A62E6"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">22<i style="width: 5px; height: 5px; border-radius: 50%; background: #1498B4"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">23<i style="width: 5px; height: 5px; border-radius: 50%; background: #F09A0A"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">24<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">25<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">26<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">27<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">28<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">29<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">30<i style="width: 5px; height: 5px; border-radius: 50%; background: #5346D6"></i></button>
   <button style="height: 41px; border-radius: 14px; font-size: 16px; font-weight: 500; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; ">31<i style="width: 5px; height: 5px; border-radius: 50%; background: transparent"></i></button></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Jeudi 17 décembre</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-ech" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Contrôle technique</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Renault Master · Karim B.</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">2 jours</b></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Plus"/>
```

## 098 · Aucune échéance

- Capture : `docs/maquettes/macos/ecrans/mobile-098-aucune-echeance.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-098`
- S'ouvre : Aucune échéance
- Commandes : → 102

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Échéances</h1><span style="font-weight: 500; color: #24344C">Aucune échéance</span></div>
  <button class="go" aria-label="Ajouter une échéance" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Liste</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Semaine</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Mois</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; padding: 36px 10px 28px"><span class="app a-ech" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-echeances"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucune échéance</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez le contrôle technique, l'assurance ou l'entretien d'un véhicule, ou le permis d'un conducteur.</p></div>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin-bottom: 16px">Ajouter une échéance</button></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Plus"/>
```

## 099 · Détail

- Capture : `docs/maquettes/macos/ecrans/mobile-099-detail.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-099`
- S'ouvre : Ligne d'une échéance
- Commandes : → 016, 100, 101

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Échéance</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px"><span class="red" style="font-weight: 650; font-size: 14px">Dépassé depuis 2 jours</span>
  <h2 style="font-size: 26px; font-weight: 700; letter-spacing: -.03em; margin: 2px 0 10px">Contrôle technique</h2>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><plaque texte="GE-482-KL" hauteur="28"/><span>Master · Karim B.</span></div>
  <p style="color: #3B3E45; line-height: 1.45; margin: 12px 0 14px">Le véhicule ne doit plus circuler sans contrôle valide.</p>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Prendre rendez-vous</button>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 10px">
   <button class="b" style="height: 48px; border-radius: 24px">Marquer fait</button>
   <button class="b" style="height: 48px; border-radius: 24px">Reporter</button></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Rappels envoyés<span class="mut" style="display: block; font-size: 13px">30, 15 et 3 jours avant</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">3</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Relance</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">chaque lundi</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Dernier contrôle<span class="mut" style="display: block; font-size: 13px">Favorable · Autosur Pantin</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">17 déc. 2024</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">PV du contrôle 2024</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter [actif] (2) · Plus"/>
```

## 100 · Marquer comme fait

- Capture : `docs/maquettes/macos/ecrans/mobile-100-marquer-comme-fait.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-100`
- S'ouvre : « Marquer fait »
- Commandes : Comme 094

```html
<ecran-derriere numero="099" nom="Détail"/>
<div class="dim"></div>
<section role="dialog" aria-label="Marquer comme fait" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Marquer comme fait</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Contrôle technique · Renault Master</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Fait le
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Lun. 21 déc.</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Kilométrage
    <input value="86 610 km" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">Lieu
   <input value="Autosur Pantin" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Favorable</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Contre-visite</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Défavorable</button></span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 0 14px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">
     <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span>pv-controle-2026.pdf</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span class="mut" style="font-weight: 500">412 Ko</span></b></div></div>
  <div class="nb k-g"><span style="color: #1B7036; display: flex; flex: none"><dessin nom="horloge" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Prochaine échéance : 21 décembre 2028</b>Dans 2 ans, comme le prévoit le type.</span>
   <button class="lk">Modifier</button></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Marquer comme fait</button></section>
```

## 101 · Reporter

- Capture : `docs/maquettes/macos/ecrans/mobile-101-reporter.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-101`
- S'ouvre : « Reporter »
- Commandes : Comme 095

```html
<ecran-derriere numero="096" nom="Liste"/>
<div class="dim"></div>
<section role="dialog" aria-label="Reporter" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Reporter</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Assurance · Peugeot Partner, prévue le 23 décembre</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="fl">Nouvelle date
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Dim. 31 janvier 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Motif (obligatoire)
   <textarea aria-label="Motif (obligatoire)" style="height: 92px">L'assureur prolonge la couverture par avenant jusqu'à fin janvier.</textarea></label>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 0 14px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">
     <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span>avenant-axa-pro.pdf</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span class="mut" style="font-weight: 500">186 Ko</span></b></div></div>
  <div class="mut" style="font-size: 13.5px; padding: 0 4px">Le report est noté dans l'historique avec son motif.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Reporter au 31 janvier</button></section>
```

## 102 · Nouvelle échéance

- Capture : `docs/maquettes/macos/ecrans/mobile-102-nouvelle-echeance.jpg`
- HTML complet : `docs/maquettes/macos/planches/089-102-echeances.html#ecran-102`
- S'ouvre : +
- Commandes : Comme 093

```html
<ecran-derriere numero="096" nom="Liste"/>
<div class="dim"></div>
<section role="dialog" aria-label="Nouvelle échéance" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Nouvelle échéance</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Un véhicule</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Un conducteur</button></span></div></div>
  <div class="fl">Véhicule
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Renault Master · GE-482-KL</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">Type
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Contrôle technique</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">À une date</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">À un kilométrage</button></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Date
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>17 déc. 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Se répète
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Tous les 2 ans</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="mut" style="font-size: 13.5px; padding: 0 4px">Les rappels partiront 30, 15 et 3 jours avant, aux gestionnaires et à Karim B.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter l'échéance</button></section>
```
