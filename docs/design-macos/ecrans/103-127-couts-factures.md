# Écrans 103 à 127 : Coûts et factures

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : couts.resume, couts.export ; depenses.* ; factures.upload, list, get, fichier, valider, refuser, relancer ; categories.list.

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
| 103 | Aucune dépense | Ordinateur | Aucune dépense |
| 104 | Par conducteur | Ordinateur | Segment « Par conducteur » |
| 105 | Toutes les factures | Ordinateur | « Toutes les factures » ou icône Factures du Dock |
| 106 | Nouvelle dépense | Ordinateur | « Ajouter » |
| 107 | Lecture en cours | Ordinateur | Facture déposée |
| 108 | Corriger une facture | Ordinateur | « Corriger » |
| 109 | Facture illisible | Ordinateur | Lecture impossible |
| 110 | Doublon possible | Ordinateur | Facture ressemblant à une dépense existante |
| 111 | Refuser une facture | Ordinateur | « Refuser » |
| 112 | Détail d'une dépense | Ordinateur | Ligne d'une dépense |
| 113 | Supprimer une dépense | Ordinateur | « Supprimer » |
| 114 | Exporter | Ordinateur | « Exporter » |
| 115 | Coûts du mois | Téléphone | 281, Coûts |
| 116 | Coûts de l'année | Téléphone | Segment Année |
| 117 | Aucune dépense | Téléphone | Aucune dépense |
| 118 | Ajouter, menu | Téléphone | + |
| 119 | Lecture en cours | Téléphone | Photo prise ou fichier choisi |
| 120 | À vérifier | Téléphone | « Factures à vérifier » |
| 121 | Vérifier une facture | Téléphone | Ligne de 120 |
| 122 | Corriger | Téléphone | « Corriger » |
| 123 | Illisible | Téléphone | Facture illisible |
| 124 | Doublon | Téléphone | Doublon |
| 125 | Refuser | Téléphone | « Refuser » |
| 126 | Nouvelle dépense | Téléphone | « Saisir à la main » |
| 127 | Détail | Téléphone | Ligne d'une dépense |

## 103 · Aucune dépense

- Capture : `docs/maquettes/macos/ecrans/ordinateur-103-aucune-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-103`
- S'ouvre : Aucune dépense
- Commandes : « Ajouter une facture » → 107 après choix du fichier ; « Saisir une dépense » → 106

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">0 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">0 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">0 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">0 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">0</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">Coût réel 2026</h1><span class="cap seg">
    <button aria-pressed="true">Par véhicule</button>
    <button aria-pressed="false">Par conducteur</button></span><span class="cap">
    <button>Exporter</button></span>
   <button class="go">Ajouter</button></div>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span class="app a-cou" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-couts"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucune dépense pour l'instant</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Déposez une facture : elle est lue automatiquement et vous n'avez plus qu'à vérifier. Vous pouvez aussi saisir une dépense à la main.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Ajouter une facture</button>
    <button class="lk" style="height: 32px">Saisir une dépense</button></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px; display: flex; flex-direction: column; gap: 12px; align-items: center; justify-content: center; text-align: center">
  <h2 style="font-size: 17px; font-weight: 700">Factures à vérifier</h2>
  <div class="mut" style="font-size: 14px; max-width: 230px">Les factures lues automatiquement attendent ici votre vérification.</div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 104 · Par conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-104-par-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-104`
- S'ouvre : Segment « Par conducteur »
- Commandes : Même page que 004

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">62 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">15 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">14 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">9 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">412</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto">Coût réel 2026</h1><span class="cap seg">
    <button aria-pressed="false">Par véhicule</button>
    <button aria-pressed="true">Par conducteur</button></span><span class="cap">
    <button>Exporter</button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: flex; align-items: flex-end; justify-content: space-between">
   <div>
    <div class="big" style="font-size: 52px; font-weight: 700">48 916 €</div>
    <div class="mut" style="margin-top: 7px; font-size: 14px">Total de l'année pour 12 véhicules</div></div>
   <div style="display: flex; gap: 30px; padding-right: 4px">
    <div>
     <div class="big" style="font-size: 22px">0,23 €</div>
     <div class="mut" style="margin-top: 6px">par km</div></div>
    <div>
     <div class="big" style="font-size: 22px">214 600</div>
     <div class="mut" style="margin-top: 6px">km parcourus</div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px 18px 12px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 12px">
    <h2 style="font-size: 14px; font-weight: 650">Par mois</h2><span style="display: flex; gap: 14px; font-size: 12px; color: #3B3E45"><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span>Carburant</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span>Assurance</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span>Entretien</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span>Réparations</span></span></div>
   <div style="height: 200px; display: flex; align-items: flex-end; gap: 13px">
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">janv.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 68px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">févr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 86px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mars</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 76px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">avr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 26px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mai</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juin</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 73px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juil.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 58px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">août</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 11px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">sept.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 94px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">oct.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 39px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 89px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">nov.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 19px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 700; color: #16171A">déc.</span></div></div>
   <p class="mut" style="font-size: 12px; margin-top: 10px">Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €).</p></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 18px 8px">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 3px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Coût au km par conducteur</h2>
    <div class="mut" style="font-size: 12px">Chaque dépense compte pour le conducteur affecté ce jour-là</div></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><span class="av" style="background: #E08500; width: 32px; height: 32px; font-size: 11px">KB</span><span style="width: 132px; line-height: 1.25"><b style="font-weight: 650; display: block">Karim B.</b><span class="mut" style="font-size: 12px">Renault Master</span></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="width: 48px; text-align: right; font-weight: 650">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><span class="av" style="background: #5346D6; width: 32px; height: 32px; font-size: 11px">SM</span><span style="width: 132px; line-height: 1.25"><b style="font-weight: 650; display: block">Sara M.</b><span class="mut" style="font-size: 12px">Ford Transit</span></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><span class="av" style="background: #0A63E8; width: 32px; height: 32px; font-size: 11px">JP</span><span style="width: 132px; line-height: 1.25"><b style="font-weight: 650; display: block">Julien P.</b><span class="mut" style="font-size: 12px">Citroën Jumpy</span></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,21 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><span class="av" style="background: #1B8A41; width: 32px; height: 32px; font-size: 11px">ID</span><span style="width: 132px; line-height: 1.25"><b style="font-weight: 650; display: block">Inès D.</b><span class="mut" style="font-size: 12px">Peugeot Partner</span></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 44%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,18 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><span class="av" style="background: #8B93A1; width: 32px; height: 32px; font-size: 11px">–</span><span style="width: 132px; line-height: 1.25"><b style="font-weight: 650; display: block">Sans conducteur</b><span class="mut" style="font-size: 12px">Iveco Daily</span></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,29 €</b></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px 16px; display: flex; flex-direction: column; gap: 12px">
  <div style="display: flex; align-items: center; justify-content: space-between">
   <h2 style="font-size: 17px; font-weight: 700; letter-spacing: -.02em">Factures à vérifier</h2><span class="mut" style="font-weight: 600">1 sur 3</span></div>
  <div style="position: relative; height: 252px; flex: none">
   <div style="position: absolute; left: 60px; right: 34px; top: 10px; height: 226px; border-radius: 6px; background: #fff; transform: rotate(5deg); box-shadow: 0 4px 14px rgba(14,28,56,.12)"></div>
   <div style="position: absolute; left: 48px; right: 46px; top: 6px; height: 232px; border-radius: 6px; background: #fff; transform: rotate(-3deg); box-shadow: 0 4px 14px rgba(14,28,56,.12)"></div>
   <div style="position: absolute; left: 50px; right: 50px; top: 4px; height: 240px; border-radius: 6px; background: #FFFEFA; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
  <div style="display: flex; align-items: center; justify-content: space-between"><span class="big" style="font-size: 30px">68,40 €</span><span class="grn" style="font-weight: 650">Lue automatiquement</span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 3px 15px">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Fournisseur</span><b style="font-weight: 600">Total Énergies, Pantin</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Date</span><b style="font-weight: 600">18 décembre 2026</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Catégorie</span><b style="font-weight: 600">Carburant · 37,58 L</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Véhicule</span><b style="font-weight: 600"><span style="display: flex; align-items: center; gap: 8px">Master <plaque texte="GE-482-KL" hauteur="20"/></span></b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Envoyée par</span><b style="font-weight: 600">Karim B.</b></div></div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
   <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Valider la dépense</button>
   <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
    <button class="cap" style="justify-content: center; font-weight: 600">Corriger</button>
    <button class="cap red" style="justify-content: center; font-weight: 600">Refuser</button></div></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 105 · Toutes les factures

- Capture : `docs/maquettes/macos/ecrans/ordinateur-105-toutes-les-factures.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-105`
- S'ouvre : « Toutes les factures » ou icône Factures du Dock
- Commandes : Ligne : détail à droite ; filtres par statut

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">62 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">15 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">14 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">9 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">412</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; white-space: nowrap">Toutes les factures</h1><span class="cap seg">
    <button aria-pressed="true">Toutes</button>
    <button aria-pressed="false">Validées</button>
    <button aria-pressed="false">À vérifier</button>
    <button aria-pressed="false">Refusées</button></span>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="padding: 0 14px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Fournisseur, véhicule, montant" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 6px 8px">
   <div style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 34px; padding: 0 10px; font-size: 12px; font-weight: 600">
    <div class="mut">Date</div>
    <div class="mut">Fournisseur</div>
    <div class="mut">Véhicule</div>
    <div class="mut">Catégorie</div>
    <div class="mut" style="text-align: right">Montant</div>
    <div class="mut">Statut</div></div>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">19 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies</b><span class="mut" style="font-size: 12px">Karim B. · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</span><span>Carburant</span><b style="text-align: right; font-weight: 650; white-space: nowrap">68,40 €</b><span><span class="pil k-a">À vérifier</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">18 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Norauto</b><span class="mut" style="font-size: 12px">Sara M. · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</span><span>Entretien</span><b style="text-align: right; font-weight: 650; white-space: nowrap">214,90 €</b><span><span class="pil k-a">À vérifier</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">17 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Speedy Bobigny</b><span class="mut" style="font-size: 12px">Hamdi · saisie</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</span><span>Entretien</span><b style="text-align: right; font-weight: 650; white-space: nowrap">186,50 €</b><span><span class="pil k-g">Validée</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; background: #DFEAFB"><span class="mut">16 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Garage Renault Pantin</b><span class="mut" style="font-size: 12px">Hamdi · PDF</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</span><span>Réparations</span><b style="text-align: right; font-weight: 650; white-space: nowrap">512,00 €</b><span><span class="pil k-g">Validée</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">15 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Facture illisible</b><span class="mut" style="font-size: 12px">Hamdi · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">—</span><span>—</span><b style="text-align: right; font-weight: 650; white-space: nowrap">—</b><span><span class="pil k-r">Illisible</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">14 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies</b><span class="mut" style="font-size: 12px">Inès D. · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</span><span>Carburant</span><b style="text-align: right; font-weight: 650; white-space: nowrap">61,75 €</b><span><span class="pil k-n">Refusée</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">12 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">AXA Pro</b><span class="mut" style="font-size: 12px">Hamdi · PDF</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Toute la flotte</span><span>Assurance</span><b style="text-align: right; font-weight: 650; white-space: nowrap">1 240,00 €</b><span><span class="pil k-g">Validée</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">11 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Esso Rosny</b><span class="mut" style="font-size: 12px">Yanis K. · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</span><span>Carburant</span><b style="text-align: right; font-weight: 650; white-space: nowrap">72,10 €</b><span><span class="pil k-g">Validée</span></span></button>
   <hr class="hr">
   <button style="display: grid; grid-template-columns: 58px minmax(0,1.35fr) minmax(0,1fr) 84px 80px 92px; gap: 10px; align-items: center; height: 57px; width: 100%; padding: 0 10px; text-align: left; border-radius: 14px; "><span class="mut">9 déc.</span><span style="min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies</b><span class="mut" style="font-size: 12px">Karim B. · photo</span></span><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</span><span>Carburant</span><b style="text-align: right; font-weight: 650; white-space: nowrap">71,20 €</b><span><span class="pil k-g">Validée</span></span></button></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px; display: flex; flex-direction: column; gap: 12px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <h2 style="font-size: 17px; font-weight: 700; letter-spacing: -.02em; flex: 1">Garage Renault Pantin</h2><span class="pil k-g">Validée</span></div>
  <div style="height: 262px; border-radius: 16px; background: #E1E8F2; display: flex; justify-content: center; align-items: center; flex: none">
   <div style="width: 214px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>GARAGE RENAULT</b><br>Pantin<br>16/12/2026
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>DISQUES AV x2<br>PLAQUETTES AV<br>MAIN D'OEUVRE 1,5 H
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b>TOTAL TTC 512,00 €</b><br>TVA 20 % 85,33 €</div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 3px 15px">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Catégorie</span><b style="font-weight: 600">Réparations</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Montant TTC</span><b style="font-weight: 600">512,00 €</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Dont TVA</span><b style="font-weight: 600">85,33 €</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Véhicule</span><b style="font-weight: 600"><plaque texte="GE-482-KL" hauteur="20"/></b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Kilométrage</span><b style="font-weight: 600">86 310 km</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Note</span><b style="font-weight: 600">Disques et plaquettes avant</b></div></div>
  <div class="mut" style="font-size: 12.5px">Ajoutée par Hamdi le 16 déc., lue automatiquement, validée par Hamdi.</div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
   <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Ouvrir la dépense</button>
   <button class="cap" style="justify-content: center; font-weight: 600">Télécharger le PDF</button></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 106 · Nouvelle dépense

- Capture : `docs/maquettes/macos/ecrans/ordinateur-106-nouvelle-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-106`
- S'ouvre : « Ajouter »
- Commandes : Facture déposée → 107 ; « Ajouter la dépense » enregistre

```html
<ecran-derriere numero="004" nom="Coûts"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouvelle dépense" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 760px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouvelle dépense</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Facture
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1"><b style="font-weight: 650; color: #16171A">Déposez la facture ici</b> : elle est lue automatiquement, vous vérifiez avant d'enregistrer.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir un fichier</button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Véhicule
    <button class="sl "><span>Citroën Jumpy · HB-730-TZ</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Date
    <button class="sl "><span>Jeudi 17 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="fl">Catégorie<span style="display: grid; grid-template-columns: repeat(5, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Carburant</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Assurance</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Entretien</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Réparations</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Montant TTC
    <input class="f" value="186,50 €"></label>
   <label class="fl">Dont TVA (facultatif)
    <input value="31,08 €"></label>
   <label class="fl">Kilométrage (facultatif)
    <input value="29 640 km"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Fournisseur
    <input value="Speedy Bobigny"></label>
   <label class="fl">Note (facultatif)
    <input value="Vidange et filtres"></label></div>
  <div class="mut">Pour le carburant, un champ « Litres » s'ajoute. « Autre » regroupe vos catégories des Réglages.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter la dépense</button></div></section>
```

## 107 · Lecture en cours

- Capture : `docs/maquettes/macos/ecrans/ordinateur-107-lecture-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-107`
- S'ouvre : Facture déposée
- Commandes : Lecture finie : champs remplis à vérifier ; fermer laisse la facture dans « À vérifier »

```html
<ecran-derriere numero="004" nom="Coûts"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Facture déposée, lecture en cours" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouvelle dépense</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">facture-total-pantin.jpg · 2,1 Mo</div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 300px 1fr; gap: 24px">
   <div style="height: 330px; border-radius: 18px; background: #E6EBF3; display: flex; align-items: center; justify-content: center">
    <div style="width: 226px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
   <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0; ">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><dessin nom="chargement" taille="22"/>
     <div><b style="font-weight: 650; display: block; font-size: 15px">Lecture de la facture…</b>
      <div class="mut">En général moins d'une minute.</div></div></div>
    <div class="fl">Fournisseur
     <div style="height: 42px; border-radius: 13px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></div></div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <div class="fl">Date
      <div style="height: 42px; border-radius: 13px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></div></div>
     <div class="fl">Montant TTC
      <div style="height: 42px; border-radius: 13px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></div></div></div>
    <div class="fl">Véhicule
     <div style="height: 42px; border-radius: 13px; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></div></div>
    <p style="color: #3B3E45; line-height: 1.45; ">Vous pouvez fermer : elle vous attendra dans « Factures à vérifier ».</p></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="red" style="font-weight: 600; font-size: 14px">Annuler l'envoi</button><span style="flex: 1"></span>
  <button class='b k'>Fermer</button></div></section>
```

## 108 · Corriger une facture

- Capture : `docs/maquettes/macos/ecrans/ordinateur-108-corriger-une-facture.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-108`
- S'ouvre : « Corriger »
- Commandes : « Enregistrer et valider » passe à la facture suivante

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">62 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">15 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">14 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">9 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">412</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto">Coût réel 2026</h1><span class="cap seg">
    <button aria-pressed="true">Par véhicule</button>
    <button aria-pressed="false">Par conducteur</button></span><span class="cap">
    <button>Exporter</button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: flex; align-items: flex-end; justify-content: space-between">
   <div>
    <div class="big" style="font-size: 52px; font-weight: 700">48 916 €</div>
    <div class="mut" style="margin-top: 7px; font-size: 14px">Total de l'année pour 12 véhicules</div></div>
   <div style="display: flex; gap: 30px; padding-right: 4px">
    <div>
     <div class="big" style="font-size: 22px">0,23 €</div>
     <div class="mut" style="margin-top: 6px">par km</div></div>
    <div>
     <div class="big" style="font-size: 22px">214 600</div>
     <div class="mut" style="margin-top: 6px">km parcourus</div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px 18px 12px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 12px">
    <h2 style="font-size: 14px; font-weight: 650">Par mois</h2><span style="display: flex; gap: 14px; font-size: 12px; color: #3B3E45"><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span>Carburant</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span>Assurance</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span>Entretien</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span>Réparations</span></span></div>
   <div style="height: 200px; display: flex; align-items: flex-end; gap: 13px">
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">janv.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 68px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">févr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 86px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mars</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 76px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">avr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 26px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mai</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juin</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 73px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juil.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 58px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">août</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 11px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">sept.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 94px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">oct.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 39px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 89px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">nov.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 19px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 700; color: #16171A">déc.</span></div></div>
   <p class="mut" style="font-size: 12px; margin-top: 10px">Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €).</p></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 18px 8px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 3px">
    <h2 style="font-size: 14px; font-weight: 650">Coût au km par véhicule</h2><span class="mut" style="font-size: 12px">Moyenne de la flotte : 0,23 €</span></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Renault Master</b><plaque texte="GE-482-KL" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="width: 48px; text-align: right; font-weight: 650">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Iveco Daily</b><plaque texte="EZ-668-MN" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,29 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Ford Transit</b><plaque texte="EK-115-QP" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Toyota Proace</b><plaque texte="GC-221-LV" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 54%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,22 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Citroën Jumpy</b><plaque texte="HB-730-TZ" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,21 €</b></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px; display: flex; flex-direction: column; gap: 12px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <h2 style="font-size: 17px; font-weight: 700; letter-spacing: -.02em; flex: 1">Corriger la facture</h2>
   <div class="mut" style="font-weight: 600">1 sur 3</div></div>
  <div style="height: 128px; border-radius: 16px; background: #E1E8F2; overflow: hidden; display: flex; justify-content: center; padding-top: 14px; flex: none">
   <div style="width: 200px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
  <label class="fl">Fournisseur
   <input value="Total Énergies, Pantin"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Date
    <input value="18/12/2026"></label>
   <label class="fl">Montant TTC
    <input value="68,40 €"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Catégorie
    <button class="sl "><span>Carburant</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Litres
    <input value="37,58"></label></div>
  <div class="fl">Véhicule
   <button class="sl ph w"><span>Choisir un véhicule</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button><small><span class="amb">Aucune plaque sur la facture</span></small></div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
   <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Enregistrer et valider</button>
   <div style="display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 8px; ">
    <button class="cap" style="justify-content: center; font-weight: 600">Annuler</button></div></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 109 · Facture illisible

- Capture : `docs/maquettes/macos/ecrans/ordinateur-109-facture-illisible.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-109`
- S'ouvre : Lecture impossible
- Commandes : Saisir à la main, remplacer la photo, refuser

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">62 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">15 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">14 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">9 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">412</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto">Coût réel 2026</h1><span class="cap seg">
    <button aria-pressed="true">Par véhicule</button>
    <button aria-pressed="false">Par conducteur</button></span><span class="cap">
    <button>Exporter</button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: flex; align-items: flex-end; justify-content: space-between">
   <div>
    <div class="big" style="font-size: 52px; font-weight: 700">48 916 €</div>
    <div class="mut" style="margin-top: 7px; font-size: 14px">Total de l'année pour 12 véhicules</div></div>
   <div style="display: flex; gap: 30px; padding-right: 4px">
    <div>
     <div class="big" style="font-size: 22px">0,23 €</div>
     <div class="mut" style="margin-top: 6px">par km</div></div>
    <div>
     <div class="big" style="font-size: 22px">214 600</div>
     <div class="mut" style="margin-top: 6px">km parcourus</div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px 18px 12px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 12px">
    <h2 style="font-size: 14px; font-weight: 650">Par mois</h2><span style="display: flex; gap: 14px; font-size: 12px; color: #3B3E45"><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span>Carburant</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span>Assurance</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span>Entretien</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span>Réparations</span></span></div>
   <div style="height: 200px; display: flex; align-items: flex-end; gap: 13px">
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">janv.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 68px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">févr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 86px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mars</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 76px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">avr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 26px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mai</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juin</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 73px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juil.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 58px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">août</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 11px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">sept.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 94px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">oct.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 39px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 89px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">nov.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 19px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 700; color: #16171A">déc.</span></div></div>
   <p class="mut" style="font-size: 12px; margin-top: 10px">Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €).</p></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 18px 8px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 3px">
    <h2 style="font-size: 14px; font-weight: 650">Coût au km par véhicule</h2><span class="mut" style="font-size: 12px">Moyenne de la flotte : 0,23 €</span></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Renault Master</b><plaque texte="GE-482-KL" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="width: 48px; text-align: right; font-weight: 650">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Iveco Daily</b><plaque texte="EZ-668-MN" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,29 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Ford Transit</b><plaque texte="EK-115-QP" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Toyota Proace</b><plaque texte="GC-221-LV" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 54%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,22 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Citroën Jumpy</b><plaque texte="HB-730-TZ" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,21 €</b></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px; display: flex; flex-direction: column; gap: 12px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <h2 style="font-size: 17px; font-weight: 700; letter-spacing: -.02em; flex: 1">Factures à vérifier</h2>
   <div class="mut" style="font-weight: 600">1 sur 4</div></div>
  <div style="height: 210px; border-radius: 16px; background: #E1E8F2; overflow: hidden; display: flex; justify-content: center; align-items: center; flex: none; position: relative">
   <div style="filter: blur(5px); opacity: .75">
    <div style="width: 190px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Facture illisible</b>
    <div class="mut">Ajoutée par Hamdi, il y a 2 min</div></div><span class="pil k-r">Illisible</span></div>
  <div class="nb k-r"><span style="color: #C31522; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Nous n'avons pas pu lire cette facture</b>La photo est floue ou coupée. Reprenez-la à plat et bien éclairée, ou saisissez la dépense à la main : la photo restera jointe.</span></div>
  <div class="mut" style="font-size: 12.5px">JPG, PNG, HEIC ou PDF, 10 Mo maximum.</div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
   <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Saisir à la main</button>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; ">
    <button class="cap" style="justify-content: center; font-weight: 600">Remplacer la photo</button>
    <button class="cap red" style="justify-content: center; font-weight: 600">Refuser</button></div></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 110 · Doublon possible

- Capture : `docs/maquettes/macos/ecrans/ordinateur-110-doublon-possible.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-110`
- S'ouvre : Facture ressemblant à une dépense existante
- Commandes : « Voir » ouvre la dépense ; refuser ou valider quand même

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Période</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Ce mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">3 derniers mois</span><span class="mut"></span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Année 2026</span><span class="mut"></span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; white-space: nowrap">Carburant</span><span class="mut">62 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; white-space: nowrap">Assurance</span><span class="mut">15 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; white-space: nowrap">Entretien</span><span class="mut">14 %</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; white-space: nowrap">Réparations</span><span class="mut">9 %</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Factures</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">À vérifier</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Toutes les factures</span><span class="mut">412</span></button></aside>
 <div style="position: absolute; left: 238px; right: 374px; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="height: 50px; margin-top: 7px; display: flex; align-items: center; gap: 10px; flex: none">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin-right: auto">Coût réel 2026</h1><span class="cap seg">
    <button aria-pressed="true">Par véhicule</button>
    <button aria-pressed="false">Par conducteur</button></span><span class="cap">
    <button>Exporter</button></span>
   <button class="go">Ajouter</button></div>
  <div style="display: flex; align-items: flex-end; justify-content: space-between">
   <div>
    <div class="big" style="font-size: 52px; font-weight: 700">48 916 €</div>
    <div class="mut" style="margin-top: 7px; font-size: 14px">Total de l'année pour 12 véhicules</div></div>
   <div style="display: flex; gap: 30px; padding-right: 4px">
    <div>
     <div class="big" style="font-size: 22px">0,23 €</div>
     <div class="mut" style="margin-top: 6px">par km</div></div>
    <div>
     <div class="big" style="font-size: 22px">214 600</div>
     <div class="mut" style="margin-top: 6px">km parcourus</div></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px 18px 12px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 12px">
    <h2 style="font-size: 14px; font-weight: 650">Par mois</h2><span style="display: flex; gap: 14px; font-size: 12px; color: #3B3E45"><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span>Carburant</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span>Assurance</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span>Entretien</span><span style="display: flex; align-items: center; gap: 6px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span>Réparations</span></span></div>
   <div style="height: 200px; display: flex; align-items: flex-end; gap: 13px">
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">janv.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 68px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">févr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 86px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mars</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 76px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">avr.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 26px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">mai</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juin</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 73px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">juil.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 58px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">août</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 11px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 83px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">sept.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 8px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 94px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">oct.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 39px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 89px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 500; color: #5A5C63">nov.</span></div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: stretch"><span style="height: 19px; border-radius: 8px 8px 3px 3px; background: #E0303C"></span><span style="height: 21px; border-radius: 3px; background: #7A70E8"></span><span style="height: 19px; border-radius: 3px; background: #A9B4C4"></span><span style="height: 79px; border-radius: 3px 3px 8px 8px; background: #23262C"></span><span style="text-align: center; font-size: 12px; margin-top: 6px; font-weight: 700; color: #16171A">déc.</span></div></div>
   <p class="mut" style="font-size: 12px; margin-top: 10px">Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €).</p></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 18px 8px">
   <div style="display: flex; justify-content: space-between; margin-bottom: 3px">
    <h2 style="font-size: 14px; font-weight: 650">Coût au km par véhicule</h2><span class="mut" style="font-size: 12px">Moyenne de la flotte : 0,23 €</span></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Renault Master</b><plaque texte="GE-482-KL" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="width: 48px; text-align: right; font-weight: 650">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Iveco Daily</b><plaque texte="EZ-668-MN" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,29 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Ford Transit</b><plaque texte="EK-115-QP" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Toyota Proace</b><plaque texte="GC-221-LV" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 54%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,22 €</b></div>
   <div style="display: flex; align-items: center; gap: 14px; height: 43px"><dessin nom="fourgon" style="width: 50px; flex: none"/><span style="width: 118px; line-height: 1.25"><b style="font-weight: 650; display: block; white-space: nowrap">Citroën Jumpy</b><plaque texte="HB-730-TZ" hauteur="16"/></span><span style="flex: 1; height: 10px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 10px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="width: 48px; text-align: right; font-weight: 650">0,21 €</b></div></div></div>
 <aside class="glass" style="position: absolute; right: 12px; top: 12px; bottom: 12px; width: 342px; border-radius: 20px; background: linear-gradient(170deg,rgba(247,250,254,.97),rgba(235,241,249,.95)); box-shadow: 0 0 0 .5px rgba(10,20,40,.14), 0 16px 44px rgba(14,28,56,.2); padding: 16px; display: flex; flex-direction: column; gap: 12px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <h2 style="font-size: 17px; font-weight: 700; letter-spacing: -.02em; flex: 1">Factures à vérifier</h2>
   <div class="mut" style="font-weight: 600">1 sur 3</div></div>
  <div style="height: 196px; border-radius: 16px; background: #E1E8F2; overflow: hidden; display: flex; justify-content: center; padding-top: 16px; flex: none">
   <div style="width: 200px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="big" style="font-size: 30px; flex: 1">68,40 €</span><span class="pil k-a">Doublon possible</span></div>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Cette facture ressemble à une dépense déjà enregistrée</b>Total Énergies, 68,40 €, le 18 déc., Renault Master, validée hier par Claire.</span>
   <button class="lk">Voir</button></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 3px 15px">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Date</span><b style="font-weight: 600">18 décembre 2026</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Catégorie</span><b style="font-weight: 600">Carburant · 37,58 L</b></div>
   <hr class="hr">
   <div style="display: flex; justify-content: space-between; height: 34px; align-items: center"><span class="mut">Véhicule</span><b style="font-weight: 600">Renault Master</b></div></div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
   <button class="go" style="height: 42px; border-radius: 21px; font-size: 14px">Refuser le doublon</button>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; ">
    <button class="cap" style="justify-content: center; font-weight: 600">Corriger</button>
    <button class="cap" style="justify-content: center; font-weight: 600">Valider quand même</button></div></div></aside></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts [actif] · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 111 · Refuser une facture

- Capture : `docs/maquettes/macos/ecrans/ordinateur-111-refuser-une-facture.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-111`
- S'ouvre : « Refuser »
- Commandes : Motif obligatoire, précision facultative

```html
<ecran-derriere numero="004" nom="Coûts"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Refuser cette facture ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 460px"><span class="app a-fac" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="app-factures"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Refuser cette facture ?</h2>
 <p style="margin-bottom: 8px">Elle ne compte dans aucun coût. Elle reste visible dans « Toutes les factures » avec le motif.</p>
 <div style="margin: 6px 0 4px; display: flex; flex-direction: column; gap: 12px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 14px">
   <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck k"><i style="width: 9px; height: 9px; border-radius: 50%; background: #fff"></i></span>C'est un doublon</button>
   <hr class="hr">
   <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Ce n'est pas une dépense de la flotte</button>
   <hr class="hr">
   <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Autre motif</button></div>
  <label class="fl">Précisez (facultatif)
   <input placeholder="Un mot pour le conducteur"></label></div>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Annuler</button>
  <button class="b d">Refuser</button></div></section>
```

## 112 · Détail d'une dépense

- Capture : `docs/maquettes/macos/ecrans/ordinateur-112-detail-d-une-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-112`
- S'ouvre : Ligne d'une dépense
- Commandes : Modifier → 106 prérempli ; supprimer → 113

```html
<ecran-derriere numero="044" nom="Fiche, coûts"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Détail d'une dépense" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Disques et plaquettes avant</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Réparations</div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 300px 1fr; gap: 22px">
   <div style="height: 350px; border-radius: 18px; background: #E6EBF3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px">
    <div style="width: 214px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>GARAGE RENAULT</b><br>Pantin<br>16/12/2026
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>DISQUES AV x2<br>PLAQUETTES AV<br>MAIN D'OEUVRE 1,5 H
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b>TOTAL TTC 512,00 €</b><br>TVA 20 % 85,33 €</div>
    <button class="soft" style="background: #fff">Ouvrir le PDF</button></div>
   <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0; ">
    <div class="big" style="font-size: 38px; font-weight: 700">512,00 €</div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 4px 16px">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Véhicule</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Renault Master · GE-482-KL</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Date</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Mercredi 16 décembre 2026</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Dont TVA</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">85,33 €</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Fournisseur</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Garage Renault Pantin</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Kilométrage</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">86 310 km</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Conducteur à cette date</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Karim B.</span></div></div>
    <div class="mut" style="font-size: 12.5px">Ajoutée par Hamdi le 16 déc., lue automatiquement, validée par Hamdi.</div></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="red" style="font-weight: 600; font-size: 14px">Supprimer</button><span style="flex: 1"></span>
  <button class="b">Modifier</button>
  <button class='b k'>Fermer</button></div></section>
```

## 113 · Supprimer une dépense

- Capture : `docs/maquettes/macos/ecrans/ordinateur-113-supprimer-une-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-113`
- S'ouvre : « Supprimer »
- Commandes : Confirmer retire la dépense des coûts

```html
<ecran-derriere numero="044" nom="Fiche, coûts"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Supprimer cette dépense ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="app a-ech" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-supprimer"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Supprimer cette dépense ?</h2>
 <p style="margin-bottom: 8px">512,00 € de réparations disparaissent des coûts du Renault Master, et le justificatif est supprimé.</p>
 <p style="margin-bottom: 8px">Cette action est définitive.</p>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Annuler</button>
  <button class="b d">Supprimer</button></div></section>
```

## 114 · Exporter

- Capture : `docs/maquettes/macos/ecrans/ordinateur-114-exporter.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-114`
- S'ouvre : « Exporter »
- Commandes : Télécharge le fichier, message court

```html
<ecran-derriere numero="004" nom="Coûts"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Exporter les coûts" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 600px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Exporter les coûts</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Période
   <button class="sl "><span>Année 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">Contenu<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Toutes les dépenses</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Par véhicule</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Par conducteur</button></span></div>
  <div class="fl">Format<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Tableur (CSV)</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">PDF</button></span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Joindre les justificatifs</b><span class="mut">Un fichier ZIP avec les photos et PDF, nommés par date</span></span><span role="switch" aria-checked="false" style="width: 46px; height: 28px; border-radius: 14px; background: #C9CDD6; padding: 3px; flex: none; display: flex; justify-content: flex-start"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div>
  <div class="mut">Le CSV s'ouvre dans Excel ou Numbers ; il est prêt pour votre comptable.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Exporter</button></div></section>
```

## 115 · Coûts du mois

- Capture : `docs/maquettes/macos/ecrans/mobile-115-couts-du-mois.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-115`
- S'ouvre : 281, Coûts
- Commandes : + → 118 ; « 3 factures à vérifier » → 120

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Coûts</h1><span style="font-weight: 500; color: #24344C">Décembre 2026</span></div>
  <button class="go" aria-label="Ajouter une dépense" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Mois</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Année</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px 18px 10px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="big" style="font-size: 38px; font-weight: 700; flex: 1">4 236 €</span>
   <div class="mut" style="font-size: 14px; text-align: right">0,23 €/km<br>−4 %</div></div>
  <div style="height: 12px"></div>
  <div style="display: flex; gap: 9px; align-items: flex-end; height: 92px">
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 62px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">juil.</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 70px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">août</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 62px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">sept.</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 72px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">oct.</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 70px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">nov.</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 67px; border-radius: 6px; background: linear-gradient(180deg,#3FC46C,#13803B)"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">déc.</span></div></div></div>
 <button class="wd" style="border-radius: 22px; background: #FFF4DE; padding: 13px 16px; flex-direction: row; align-items: center; gap: 12px; flex: none"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block">3 factures à vérifier</b><span class="mut" style="font-size: 13px">Lues automatiquement</span></span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Coût au km par véhicule</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 8px 18px">
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Master</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="font-weight: 650; width: 50px; text-align: right">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Iveco</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,29 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Transit</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Jumpy</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,21 €</b></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 116 · Coûts de l'année

- Capture : `docs/maquettes/macos/ecrans/mobile-116-couts-de-l-annee.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-116`
- S'ouvre : Segment Année
- Commandes : Comme 115

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Coûts</h1><span style="font-weight: 500; color: #24344C">Année 2026</span></div>
  <button class="go" aria-label="Ajouter une dépense" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Mois</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Année</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px 18px 10px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="big" style="font-size: 38px; font-weight: 700; flex: 1">48 916 €</span>
   <div class="mut" style="font-size: 14px; text-align: right">0,23 €/km<br>214 600 km</div></div>
  <div style="height: 12px"></div>
  <div style="display: flex; gap: 9px; align-items: flex-end; height: 92px">
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 55px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 50px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">f</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 57px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">m</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 53px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">a</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 62px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">m</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 56px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 52px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 46px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">a</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 57px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">s</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 61px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">o</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 72px; border-radius: 6px; background: #C3CFDE"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">n</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 60px; border-radius: 6px; background: linear-gradient(180deg,#3FC46C,#13803B)"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">d</span></div></div></div>
 <button class="wd" style="border-radius: 22px; background: #FFF4DE; padding: 13px 16px; flex-direction: row; align-items: center; gap: 12px; flex: none"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block">3 factures à vérifier</b><span class="mut" style="font-size: 13px">Lues automatiquement</span></span><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></button>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Coût au km par véhicule</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 8px 18px">
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Master</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 100%; border-radius: 5px; background: linear-gradient(90deg,#FF6A5C,#D8152A)"></span></span><b class="red" style="font-weight: 650; width: 50px; text-align: right">0,41 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Iveco</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 71%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,29 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Transit</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 63%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,26 €</b></div>
   <div style="display: flex; align-items: center; gap: 12px; height: 39px"><span style="width: 62px">Jumpy</span><span style="flex: 1; height: 9px; border-radius: 5px; background: #E8EBF0"><span style="display: block; height: 9px; width: 51%; border-radius: 5px; background: #2C3038"></span></span><b class="" style="font-weight: 650; width: 50px; text-align: right">0,21 €</b></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 117 · Aucune dépense

- Capture : `docs/maquettes/macos/ecrans/mobile-117-aucune-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-117`
- S'ouvre : Aucune dépense
- Commandes : Photo → 119 ; « Saisir à la main » → 126

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Coûts</h1><span style="font-weight: 500; color: #24344C">Décembre 2026</span></div>
  <button class="go" aria-label="Ajouter une dépense" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; padding: 36px 10px 28px"><span class="app a-cou" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-couts"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucune dépense</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Photographiez une facture : elle est lue automatiquement, vous n'avez plus qu'à vérifier.</p></div>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Photographier une facture</button>
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin: 10px 0 16px">Saisir à la main</button></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 118 · Ajouter, menu

- Capture : `docs/maquettes/macos/ecrans/mobile-118-ajouter-menu.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-118`
- S'ouvre : +
- Commandes : Trois choix, « Annuler »

```html
<ecran-derriere numero="115" nom="Coûts du mois"/>
<div class="dim"></div>
<div style="position: absolute; left: 12px; right: 12px; bottom: 24px; display: flex; flex-direction: column; gap: 10px">
 <div class="wd" style="border-radius: 28px; background: rgba(255,255,255,.97); padding: 6px 18px"><span class="mut" style="text-align: center; padding: 11px 0 9px; font-weight: 600">Ajouter une dépense</span>
  <hr class="hr">
  <button style="height: 58px; width: 100%; display: flex; align-items: center; gap: 14px; font-size: 17px; font-weight: 600"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="23" trait="2"/></span>Photographier une facture</button>
  <hr class="hr">
  <button style="height: 58px; width: 100%; display: flex; align-items: center; gap: 14px; font-size: 17px; font-weight: 600"><span class="blu" style="display: flex"><dessin nom="envoyer-fichier" taille="23" trait="2"/></span>Choisir une photo ou un PDF</button>
  <hr class="hr">
  <button style="height: 58px; width: 100%; display: flex; align-items: center; gap: 14px; font-size: 17px; font-weight: 600"><span class="blu" style="display: flex"><dessin nom="crayon" taille="23" trait="2"/></span>Saisir à la main</button></div>
 <button class="b" style="height: 56px; border-radius: 28px; font-size: 17px; background: #fff">Annuler</button></div>
```

## 119 · Lecture en cours

- Capture : `docs/maquettes/macos/ecrans/mobile-119-lecture-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-119`
- S'ouvre : Photo prise ou fichier choisi
- Commandes : « Revenir aux coûts » : la lecture continue

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Nouvelle facture</h1>
   <div class="mut" style="font-size: 12.5px">Ajoutée à l'instant</div></div></div>
 <div style="flex: 1; border-radius: 26px; background: rgba(255,255,255,.55); display: flex; align-items: center; justify-content: center">
  <div style="width: 240px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Bobigny<br>19/12/2026 07:58
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 52,30 L<br>1,815 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 94,92 €</b><br>TVA 20 % 15,82 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px">
  <div style="display: flex; align-items: center; gap: 13px; min-width: 0; "><dessin nom="chargement" taille="22"/>
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Lecture de la facture…</b>
    <div class="mut" style="font-size: 13.5px">En général moins d'une minute. Vous pouvez quitter cet écran.</div></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Revenir aux coûts</button>
 <p style="font-size: 13px; text-align: center; color: #24344C">Elle vous attendra dans « Factures à vérifier ».</p></div>
```

## 120 · À vérifier

- Capture : `docs/maquettes/macos/ecrans/mobile-120-a-verifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-120`
- S'ouvre : « Factures à vérifier »
- Commandes : Ligne → 121

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">À vérifier</h1>
   <div class="mut" style="font-size: 12.5px">3 factures lues automatiquement</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Karim B. · il y a 4 min</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">68,40 €</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Norauto</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Sara M. · hier</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">214,90 €</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Intermarché</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Inès D. · hier</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">54,12 €</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-reg" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Facture illisible</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Hamdi · il y a 2 min</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Illisible</b></div></div>
 <p style="font-size: 13px; padding: 0 6px; color: #24344C">Une facture validée devient une dépense ; la photo reste jointe.</p></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 121 · Vérifier une facture

- Capture : `docs/maquettes/macos/ecrans/mobile-121-verifier-une-facture.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-121`
- S'ouvre : Ligne de 120
- Commandes : Valider, → 122, → 125

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture de Karim B.</h1>
   <div class="mut" style="font-size: 12.5px">Total Énergies · il y a 4 min</div></div></div>
 <div style="height: 210px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 18px; flex: none">
  <div style="width: 220px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px 4px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="big" style="font-size: 32px; font-weight: 700; flex: 1">68,40 €</span><span class="grn" style="font-weight: 650; font-size: 14px">Lue automatiquement</span></div>
  <div style="height: 6px"></div>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Fournisseur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Total Énergies</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Date</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">18 déc. 2026</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Catégorie</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Carburant · 37,58 L</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><plaque texte="GE-482-KL" hauteur="22"/></b></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Valider la dépense</button>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Corriger</button>
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; color: #A80F1C">Refuser</button></div></div></div>
```

## 122 · Corriger

- Capture : `docs/maquettes/macos/ecrans/mobile-122-corriger.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-122`
- S'ouvre : « Corriger »
- Commandes : Comme 108

```html
<ecran-derriere numero="121" nom="Vérifier une facture"/>
<div class="dim"></div>
<section role="dialog" aria-label="Corriger" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Corriger</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Facture Total Énergies · photo jointe</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <label class="fl">Fournisseur
   <input value="Total Énergies, Bobigny" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Date
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>19 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Montant TTC
    <input value="94,92 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div class="fl">Catégorie
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Carburant</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Litres
    <input value="52,30 L" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Kilométrage
    <input placeholder="Facultatif" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div class="fl">Véhicule
   <button class="sl ph w" style="height: 50px; border-radius: 16px; font-size: 16px"><span>Choisir un véhicule</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button><small><span class="amb">Aucune plaque sur la facture</span></small></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer et valider</button></section>
```

## 123 · Illisible

- Capture : `docs/maquettes/macos/ecrans/mobile-123-illisible.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-123`
- S'ouvre : Facture illisible
- Commandes : Reprendre, saisir, refuser

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture illisible</h1>
   <div class="mut" style="font-size: 12.5px">Ajoutée par Hamdi · il y a 2 min</div></div></div>
 <div style="height: 250px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: center; flex: none">
  <div style="filter: blur(5px); opacity: .75">
   <div style="width: 220px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px"><b style="font-weight: 650; font-size: 19px; display: block; margin-bottom: 4px">Nous n'avons pas pu la lire</b>
  <p style="color: #3B3E45; line-height: 1.45; ">Photo floue ou coupée. Reprenez-la à plat, bien éclairée.</p></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Reprendre la photo</button>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Saisir à la main</button>
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; color: #A80F1C">Refuser</button></div></div></div>
```

## 124 · Doublon

- Capture : `docs/maquettes/macos/ecrans/mobile-124-doublon.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-124`
- S'ouvre : Doublon
- Commandes : Comme 110

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture de Karim B.</h1>
   <div class="mut" style="font-size: 12.5px">Total Énergies · il y a 4 min</div></div></div>
 <div class="nb k-a" style="border-radius: 22px; font-size: 14.5px; flex: none"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Doublon possible</b>Même facture validée hier par Claire : 68,40 €, Renault Master.</span>
  <button class="lk">Voir</button></div>
 <div style="height: 300px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 18px; flex: none">
  <div style="width: 240px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Refuser le doublon</button>
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Valider quand même</button></div></div>
```

## 125 · Refuser

- Capture : `docs/maquettes/macos/ecrans/mobile-125-refuser.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-125`
- S'ouvre : « Refuser »
- Commandes : Feuille d'actions

```html
<ecran-derriere numero="121" nom="Vérifier une facture"/>
<div class="dim"></div>
<div style="position: absolute; left: 12px; right: 12px; bottom: 24px; display: flex; flex-direction: column; gap: 10px">
 <div class="wd" style="border-radius: 28px; background: rgba(255,255,255,.97); padding: 6px 18px">
  <div style="text-align: center; padding: 13px 8px 11px; font-size: 14px; color: #3B3E45"><b style="font-weight: 650; display: block; color: #16171A; font-size: 16px">Refuser cette facture ?</b>Elle ne compte dans aucun coût et reste visible avec le motif.</div>
  <hr class="hr">
  <button style="height: 56px; width: 100%; text-align: center; font-size: 17px; font-weight: 600" class="red">C'est un doublon</button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; text-align: center; font-size: 17px; font-weight: 600" class="red">Pas une dépense de la flotte</button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; text-align: center; font-size: 17px; font-weight: 600" class="red">Autre motif</button></div>
 <button class="b" style="height: 56px; border-radius: 28px; font-size: 17px; background: #fff">Annuler</button></div>
```

## 126 · Nouvelle dépense

- Capture : `docs/maquettes/macos/ecrans/mobile-126-nouvelle-depense.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-126`
- S'ouvre : « Saisir à la main »
- Commandes : Comme 106

```html
<ecran-derriere numero="115" nom="Coûts du mois"/>
<div class="dim"></div>
<section role="dialog" aria-label="Nouvelle dépense" style="position: absolute; left: 0; right: 0; top: 52px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Nouvelle dépense</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="fl">Véhicule
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Citroën Jumpy · HB-730-TZ</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <div class="fl">Catégorie
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Entretien</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Date
    <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>17 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Montant TTC
    <input class="f" value="186,50 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Kilométrage
    <input value="29 640 km" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">Fournisseur
   <input value="Speedy Bobigny" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <label class="fl">Note (facultatif)
   <input value="Vidange" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre le justificatif</span><span class="mut">Facultatif</span></button></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter la dépense</button></section>
```

## 127 · Détail

- Capture : `docs/maquettes/macos/ecrans/mobile-127-detail.jpg`
- HTML complet : `docs/maquettes/macos/planches/103-127-couts-factures.html#ecran-127`
- S'ouvre : Ligne d'une dépense
- Commandes : Modifier, supprimer (alerte)

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Dépense</h1></div>
  <div style="position: absolute; right: 0">
   <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600">Modifier</button></div></div>
 <div style="height: 226px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; padding-top: 18px; flex: none">
  <div style="width: 214px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>GARAGE RENAULT</b><br>Pantin<br>16/12/2026
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>DISQUES AV x2<br>PLAQUETTES AV<br>MAIN D'OEUVRE 1,5 H
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b>TOTAL TTC 512,00 €</b><br>TVA 20 % 85,33 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px 4px"><span class="big" style="font-size: 34px; font-weight: 700">512,00 €</span>
  <div class="mut" style="margin: 5px 0 6px">Réparations · disques et plaquettes</div>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><plaque texte="GE-482-KL" hauteur="22"/></b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Date</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">16 déc. 2026</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Fournisseur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Garage Renault Pantin</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Conducteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Karim B.</b></div></div>
 <p class="mut" style="font-size: 13px; text-align: center; color: #24344C">Ajoutée par Hamdi, validée le 16 déc.</p>
 <button class="red" style="font-weight: 650; height: 44px; font-size: 16px; margin-top: auto; background: rgba(255,255,255,.9); border-radius: 22px">Supprimer la dépense</button></div>
```
