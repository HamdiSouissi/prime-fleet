# Écrans 040 à 069 : Véhicules

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : vehicules.list, get, create, update, archive, restore ; documents.list, upload, download, delete ; affectations.assign, end, history ; echeances.cible ; activite.vehicule ; releves.corriger.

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
| 040 | Véhicules, liste vide | Ordinateur | Aucun véhicule dans l'entreprise |
| 041 | Modifier le véhicule | Ordinateur | « Modifier » de la fiche |
| 042 | Fiche, échéances | Ordinateur | Onglet Échéances de la fiche |
| 043 | Fiche, documents | Ordinateur | Onglet Documents |
| 044 | Fiche, coûts | Ordinateur | Onglet Coûts |
| 045 | Fiche, activité | Ordinateur | Onglet Activité |
| 046 | Fiche, affectations | Ordinateur | Onglet Affectations |
| 047 | Changer de conducteur | Ordinateur | « Changer de conducteur » |
| 048 | Ajouter un document | Ordinateur | « Ajouter un document » |
| 049 | Document, envoi en cours | Ordinateur | Envoi en cours |
| 050 | Document, fichier refusé | Ordinateur | Format ou taille refusés |
| 051 | Aperçu d'un document | Ordinateur | Clic sur un document |
| 052 | Véhicules archivés | Ordinateur | « Archivés » dans la barre latérale |
| 053 | Restaurer | Ordinateur | « Restaurer » |
| 054 | Restauration impossible | Ordinateur | Plaque déjà utilisée par un véhicule actif |
| 055 | Plaque déjà archivée | Ordinateur | Création avec la plaque d'un véhicule archivé |
| 056 | Véhicules | Téléphone | Dock Véhicules (téléphone) |
| 057 | Liste vide | Téléphone | Aucun véhicule |
| 058 | Nouveau véhicule | Téléphone | + de 056 |
| 059 | Modifier | Téléphone | « Modifier » de 007 |
| 060 | Documents | Téléphone | Onglet Documents de 007 |
| 061 | Format refusé | Téléphone | Format refusé |
| 062 | Envoi en cours | Téléphone | Envoi en cours |
| 063 | Aperçu | Téléphone | Ligne de 060 |
| 064 | Fiche, coûts | Téléphone | Onglet Coûts de 007 |
| 065 | Fiche, activité | Téléphone | Onglet Activité de 007 |
| 066 | Archivés | Téléphone | Filtre Archivés |
| 067 | Fiche archivée | Téléphone | Ligne de 066 |
| 068 | Restaurer | Téléphone | Restaurer |
| 069 | Plaque déjà archivée | Téléphone | Plaque déjà archivée |

## 040 · Véhicules, liste vide

- Capture : `docs/maquettes/macos/ecrans/ordinateur-040-vehicules-liste-vide.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-040`
- S'ouvre : Aucun véhicule dans l'entreprise
- Commandes : « Ajouter » → 012

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">0</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span style="width: 78px; height: 78px; border-radius: 26px; background: #E6EDF7; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 62px"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucun véhicule</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez votre premier véhicule : plaque, modèle, kilométrage. Vous pourrez ensuite l'affecter à un conducteur et y joindre ses documents.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Ajouter un véhicule</button></div></div></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="height: 100%; display: flex; align-items: center; justify-content: center; padding-bottom: 40px">
   <div class="mut" style="font-size: 14px; max-width: 300px; text-align: center">La fiche d'un véhicule apparaîtra ici : conducteur, documents, historique.</div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 041 · Modifier le véhicule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-041-modifier-le-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-041`
- S'ouvre : « Modifier » de la fiche
- Commandes : « Enregistrer » ferme et met la fiche à jour ; « Archiver » → 013 ; fermeture avec changements → alerte « Quitter sans enregistrer ? » (014)

```html
<ecran-derriere numero="002" nom="Véhicules"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Modifier le véhicule" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Modifier le véhicule</h1></div><dessin nom="fourgon" style="width: 150px; margin-top: -8px"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; row-gap: 16px">
   <label class="fl">Plaque d'immatriculation
    <input value="GE-482-KL"></label>
   <div class="fl">Département (facultatif)
    <button class="sl "><span>93</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Kilométrage actuel
    <input value="86 420 km"></label>
   <label class="fl">Marque
    <input value="Renault"></label>
   <label class="fl">Modèle
    <input value="Master"></label>
   <label class="fl">Année
    <input value="2021"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Utilitaire</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Voiture</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Poids lourd</button></span></div>
   <div class="fl">Carburant<span style="display: grid; grid-template-columns: repeat(4, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Diesel</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Essence</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Élec.</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Hybride</button></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Statut<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">En service</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">En atelier</button></span></div>
   <div class="fl">Conducteur (facultatif)
    <button class="sl "><span>Karim B.</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Version (facultatif)
    <input value="L2H2 135 ch"></label>
   <label class="fl">Numéro de série (facultatif)
    <input value="VF1MAFVL6M1234567"></label></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="red" style="font-weight: 600; font-size: 14px">Archiver le véhicule</button><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 042 · Fiche, échéances

- Capture : `docs/maquettes/macos/ecrans/ordinateur-042-fiche-echeances.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-042`
- S'ouvre : Onglet Échéances de la fiche
- Commandes : Ligne → échéance dans 003 ; ajout → 093 avec le véhicule déjà choisi

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Dépassé</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">4 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">590 km</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">27 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Iveco Daily 35S</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EZ-668-MN" hauteur="17"/>Libre</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En mars</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button>
     <button>Changer de conducteur</button></span>
    <button class="go">Ajouter une dépense</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="red" style="font-weight: 650">Contrôle technique dépassé de 2 jours</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Master L2H2</h1><plaque texte="GE-482-KL" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2021 · 135 ch · En service</div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="true">Échéances</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Coûts</button>
     <button aria-pressed="false">Activité</button>
     <button aria-pressed="false">Affectations</button></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Échéances du véhicule</h2>
     <button class="soft">Ajouter une échéance</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 43px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique</b><span class="mut" style="font-size: 12px">Tous les 2 ans · rendez-vous le 21 déc. à 14:00</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">17 déc. 2026</span><span class="red" style="min-width: 112px; text-align: right">Dépassé de 2 j</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 43px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Vidange</b><span class="mut" style="font-size: 12px">Tous les 30 000 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">à 90 000 km</span><span class="" style="min-width: 112px; text-align: right">Dans 3 580 km</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 43px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance</b><span class="mut" style="font-size: 12px">AXA Pro · tous les ans</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">31 mars 2027</span><span class="" style="min-width: 112px; text-align: right">Dans 3 mois</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 43px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Révision</b><span class="mut" style="font-size: 12px">Tous les ans</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">juin 2027</span><span class="" style="min-width: 112px; text-align: right">Dans 6 mois</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 43px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Extincteur</b><span class="mut" style="font-size: 12px">Tous les ans</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">15 déc. 2027</span><span class="grn" style="min-width: 112px; text-align: right">À jour</span></span></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Historique</h2></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 36px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Extincteur vérifié · Sicli</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">15 déc. 2026</span><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 36px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance reportée · avenant AXA</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">2 avr. 2026</span><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 043 · Fiche, documents

- Capture : `docs/maquettes/macos/ecrans/ordinateur-043-fiche-documents.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-043`
- S'ouvre : Onglet Documents
- Commandes : Ajouter → 048 ; clic sur un document → 051

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Dépassé</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">4 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">590 km</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">27 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Iveco Daily 35S</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EZ-668-MN" hauteur="17"/>Libre</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En mars</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button>
     <button>Changer de conducteur</button></span>
    <button class="go">Ajouter une dépense</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="red" style="font-weight: 650">Contrôle technique dépassé de 2 jours</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Master L2H2</h1><plaque texte="GE-482-KL" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2021 · 135 ch · En service</div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Échéances</button>
     <button aria-pressed="true">Documents</button>
     <button aria-pressed="false">Coûts</button>
     <button aria-pressed="false">Activité</button>
     <button aria-pressed="false">Affectations</button></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Documents du véhicule</h2>
     <button class="go">Ajouter un document</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte grise</b><span class="mut" style="font-size: 12px">Ajouté le 4 mars 2025 · 214 Ko</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Attestation d'assurance</b><span class="mut" style="font-size: 12px">Ajouté le 12 déc. 2026 · 1,4 Mo</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique 2024</b><span class="mut" style="font-size: 12px">Ajouté le 9 déc. 2026 · 860 Ko</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Constat du 3 nov.</b><span class="mut" style="font-size: 12px">Ajouté le 3 nov. 2026 · 2,1 Mo</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div></div>
   <div class="mut" style="font-size: 12.5px">PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.</div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 044 · Fiche, coûts

- Capture : `docs/maquettes/macos/ecrans/ordinateur-044-fiche-couts.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-044`
- S'ouvre : Onglet Coûts
- Commandes : Ligne → 112 ; ajout → 106

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Dépassé</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">4 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">590 km</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">27 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Iveco Daily 35S</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EZ-668-MN" hauteur="17"/>Libre</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En mars</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button>
     <button>Changer de conducteur</button></span>
    <button class="go">Ajouter une dépense</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="red" style="font-weight: 650">Contrôle technique dépassé de 2 jours</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Master L2H2</h1><plaque texte="GE-482-KL" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2021 · 135 ch · En service</div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Échéances</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="true">Coûts</button>
     <button aria-pressed="false">Activité</button>
     <button aria-pressed="false">Affectations</button></span></div>
   <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1.6fr; gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Coût en 2026</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4 812 €</div>
     <div class="mut" style="font-size: 12px">dont 1 180 € en décembre</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Coût au km</div>
     <div class="big red" style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">0,41 €</div>
     <div class="mut" style="font-size: 12px">flotte 0,23 €</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Km en 2026</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">11 740</div>
     <div class="mut" style="font-size: 12px">compteur 86 420 km</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 11px 14px 6px">
     <div class="mut" style="margin-bottom: 4px">Par mois</div>
     <div style="display: flex; gap: 9px; align-items: flex-end; height: 58px">
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 10px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 8px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">f</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 11px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">m</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 9px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">a</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 14px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">m</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 12px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 10px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">j</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 8px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">a</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 12px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">s</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 11px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">o</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 26px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">n</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 38px; border-radius: 6px; background: linear-gradient(180deg,#F0505C,#C31522)"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">d</span></div></div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Dépenses</h2>
     <button class="soft">Ajouter une dépense</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carburant · 37,58 L</b><span class="mut" style="font-size: 12px">18 déc. · Total Énergies, Pantin</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb" style="font-weight: 600">À vérifier</span><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="min-width: 70px; text-align: right">68,40 €</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Disques et plaquettes avant</b><span class="mut" style="font-size: 12px">16 déc. · Garage Renault Pantin · 86 310 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="" style="font-weight: 600"></span><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="min-width: 70px; text-align: right">512,00 €</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carburant · 39,10 L</b><span class="mut" style="font-size: 12px">9 déc. · Total Énergies, Pantin</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="" style="font-weight: 600"></span><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="min-width: 70px; text-align: right">71,20 €</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Embrayage</b><span class="mut" style="font-size: 12px">28 nov. · Garage Renault Pantin · 85 120 km</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="" style="font-weight: 600"></span><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="min-width: 70px; text-align: right">520,00 €</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 045 · Fiche, activité

- Capture : `docs/maquettes/macos/ecrans/ordinateur-045-fiche-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-045`
- S'ouvre : Onglet Activité
- Commandes : Relevé à vérifier → 274 ; relevés et pleins du véhicule

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Dépassé</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">4 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">590 km</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">27 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Iveco Daily 35S</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EZ-668-MN" hauteur="17"/>Libre</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En mars</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button>
     <button>Changer de conducteur</button></span>
    <button class="go">Ajouter une dépense</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="red" style="font-weight: 650">Contrôle technique dépassé de 2 jours</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Master L2H2</h1><plaque texte="GE-482-KL" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2021 · 135 ch · En service</div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Échéances</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Coûts</button>
     <button aria-pressed="true">Activité</button>
     <button aria-pressed="false">Affectations</button></span></div>
   <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Kilométrage à vérifier : 68 402 km saisis ce matin par Karim B.</b>C'est 18 018 km de moins que la veille. Chiffres inversés ? La valeur probable est 86 402 km.</span><span style="display: flex; flex-direction: column; gap: 6px">
     <button class="go" style="height: 32px">Corriger en 86 402 km</button><span style="display: flex; gap: 6px">
      <button class="soft" style="background: #fff">Autre valeur</button>
      <button class="soft" style="background: #fff">Compteur changé</button></span></span></div>
   <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1.6fr; gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Compteur</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">86 420</div>
     <div class="mut" style="font-size: 12px">saisi hier à 18:12</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Ce mois</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1 912 km</div>
     <div class="mut" style="font-size: 12px">17 relevés · 4 pleins</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Consommation</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">10,8 L</div>
     <div class="mut" style="font-size: 12px">flotte 8,9 L aux 100</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 11px 14px 6px">
     <div class="mut" style="margin-bottom: 4px">Kilomètres par jour · 14 jours</div>
     <div style="display: flex; gap: 9px; align-items: flex-end; height: 58px">
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 28px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">6 déc.</span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 32px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 21px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 0px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 36px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 30px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 33px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 38px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 25px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 0px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 34px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 32px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 32px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
       <div style="width: 100%; height: 38px; border-radius: 6px; background: #0A62E6"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">hier</span></div></div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Relevés et signalements</h2></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">68 402 km</b><span class="mut" style="font-size: 12px">19 déc. 07:40 · Karim B.</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">À vérifier</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">86 420 km</b><span class="mut" style="font-size: 12px">18 déc. 18:12 · Karim B.</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">+110 km</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 39px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Plein · 37,58 L · 68,40 €</b><span class="mut" style="font-size: 12px">18 déc. 12:30 · Total Énergies, Pantin</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">Facture à vérifier</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 046 · Fiche, affectations

- Capture : `docs/maquettes/macos/ecrans/ordinateur-046-fiche-affectations.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-046`
- S'ouvre : Onglet Affectations
- Commandes : Changer → 047

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Véhicules</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Dépassé</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">4 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">590 km</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">27 jours</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Iveco Daily 35S</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EZ-668-MN" hauteur="17"/>Libre</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En mars</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button>
     <button>Changer de conducteur</button></span>
    <button class="go">Ajouter une dépense</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="red" style="font-weight: 650">Contrôle technique dépassé de 2 jours</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Master L2H2</h1><plaque texte="GE-482-KL" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2021 · 135 ch · En service</div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Échéances</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Coûts</button>
     <button aria-pressed="false">Activité</button>
     <button aria-pressed="true">Affectations</button></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Affectations</h2>
     <button class="go">Changer de conducteur</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #E08500; width: 34px; height: 34px; font-size: 12px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Karim B.</b><span class="mut" style="font-size: 12px">4 mars 2025 → en cours</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">En cours</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #1B8A41; width: 34px; height: 34px; font-size: 12px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Inès D.</b><span class="mut" style="font-size: 12px">12 janv. 2024 → 3 mars 2025</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #5346D6; width: 34px; height: 34px; font-size: 12px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Sara M.</b><span class="mut" style="font-size: 12px">2 sept. 2022 → 11 janv. 2024</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div></div>
   <div class="mut" style="font-size: 12.5px">Chaque dépense et chaque amende est rattachée au conducteur affecté au véhicule ce jour-là.</div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 047 · Changer de conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-047-changer-de-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-047`
- S'ouvre : « Changer de conducteur »
- Commandes : Valider termine l'affectation en cours la veille et crée la nouvelle

```html
<ecran-derriere numero="002" nom="Véhicules"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Changer de conducteur" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Changer de conducteur</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 12px 16px; display: flex; align-items: center; gap: 12px"><span class="av" style="background: #E08500; width: 44px; height: 44px; font-size: 15px">KB</span>
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Karim B.</b>
    <div class="mut">Conducteur actuel depuis le 4 mars 2025 · permis B et C</div></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Nouveau conducteur
    <button class="sl "><span>Sara Martin · permis B, C</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">À partir du
    <button class="sl "><span>19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">L'affectation de Karim B. se terminera le 18 décembre. Sara M. quitte la Ford Transit, qui n'aura plus de conducteur.</span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Historique des affectations</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span class="av" style="background: #E08500; width: 34px; height: 34px; font-size: 12px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Karim B.</b><span class="mut" style="font-size: 12px">4 mars 2025 → en cours</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">En cours</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span class="av" style="background: #1B8A41; width: 34px; height: 34px; font-size: 12px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Inès D.</b><span class="mut" style="font-size: 12px">12 janv. 2024 → 3 mars 2025</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span class="av" style="background: #5346D6; width: 34px; height: 34px; font-size: 12px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Sara M.</b><span class="mut" style="font-size: 12px">2 sept. 2022 → 11 janv. 2024</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Changer de conducteur</button></div></section>
```

## 048 · Ajouter un document

- Capture : `docs/maquettes/macos/ecrans/ordinateur-048-ajouter-un-document.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-048`
- S'ouvre : « Ajouter un document »
- Commandes : Fichier choisi → 049 ; fichier refusé → 050

```html
<ecran-derriere numero="043" nom="Fiche, documents"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter un document" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter un document</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="dz" style="height: 196px"><span style="width: 46px; height: 46px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; color: #0A62E6; margin-bottom: 11px; box-shadow: 0 2px 8px rgba(14,28,56,.1)"><dessin nom="envoyer-fichier" taille="22" trait="2"/></span><b style="font-weight: 650; font-size: 15.5px; color: #16171A">Glissez un fichier ici</b><span style="margin-top: 4px; max-width: 420px">PDF, JPG ou PNG, 10 Mo maximum</span>
   <button class="soft" style="margin-top: 13px; height: 36px; border-radius: 18px; padding: 0 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(8,16,36,.14)">Choisir sur votre ordinateur</button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type de document
    <button class="sl "><span>Assurance</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Date d'expiration (facultative)
    <button class="sl "><span>31 mars 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <label class="fl">Nom affiché
   <input value="Attestation d'assurance 2027"></label></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter le document</button></div></section>
```

## 049 · Document, envoi en cours

- Capture : `docs/maquettes/macos/ecrans/ordinateur-049-document-envoi-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-049`
- S'ouvre : Envoi en cours
- Commandes : Fini : la feuille se ferme, message court

```html
<ecran-derriere numero="043" nom="Fiche, documents"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter un document, envoi" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter un document</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 18px; display: flex; flex-direction: column; gap: 14px">
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">assurance-2027.pdf</b>
     <div class="mut">1,4 Mo · envoi en cours, 62 %</div></div>
    <button aria-label="Annuler l'envoi" class="soft" style="width: 32px; padding: 0; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center"><dessin nom="croix" taille="14" trait="2.6"/></button></div>
   <div role="progressbar" aria-valuenow="62" style="height: 7px; border-radius: 4px; background: #DDE3EC"><span style="display: block; height: 7px; width: 62%; border-radius: 4px; background: #0A62E6"></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type de document
    <button class="sl "><span>Assurance</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Date d'expiration (facultative)
    <button class="sl "><span>31 mars 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <label class="fl">Nom affiché
   <input value="Attestation d'assurance 2027"></label></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b" disabled style="color: #5F626A; background: #E3E7EE">Envoi…</button></div></section>
```

## 050 · Document, fichier refusé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-050-document-fichier-refuse.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-050`
- S'ouvre : Format ou taille refusés
- Commandes : Choisir un autre fichier

```html
<ecran-derriere numero="043" nom="Fiche, documents"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter un document, erreur" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter un document</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master</div></div><plaque texte="GE-482-KL" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="dz e" style="height: 196px"><span style="width: 46px; height: 46px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; color: #C31522; margin-bottom: 11px; box-shadow: 0 2px 8px rgba(14,28,56,.1)"><dessin nom="attention" taille="22" trait="2"/></span><b style="font-weight: 650; font-size: 15.5px; color: #A80F1C">Fichier trop lourd</b><span style="margin-top: 4px; max-width: 420px">« assurance-scan.pdf » fait 14,2 Mo. La limite est de 10 Mo par fichier.</span>
   <button class="soft" style="margin-top: 13px; height: 36px; border-radius: 18px; padding: 0 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(8,16,36,.14)">Choisir un autre fichier</button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type de document
    <button class="sl "><span>Assurance</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">Date d'expiration (facultative)
    <button class="sl "><span>31 mars 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <label class="fl">Nom affiché
   <input value="Attestation d'assurance 2027"></label></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b" disabled style="color: #5F626A; background: #E3E7EE">Ajouter le document</button></div></section>
```

## 051 · Aperçu d'un document

- Capture : `docs/maquettes/macos/ecrans/ordinateur-051-apercu-d-un-document.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-051`
- S'ouvre : Clic sur un document
- Commandes : Télécharger, supprimer (alerte), fermer

```html
<ecran-derriere numero="043" nom="Fiche, documents"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Aperçu d'un document" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Carte grise</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Renault Master · GE-482-KL</div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 330px 1fr; gap: 22px">
   <div style="border-radius: 18px; background: #E6EBF3; display: flex; align-items: center; justify-content: center; height: 390px">
    <div style="width: 230px; height: 310px; background: #fff; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2); padding: 22px 20px; display: flex; flex-direction: column; gap: 10px"><b style="font-size: 12px; letter-spacing: .02em">CERTIFICAT D'IMMATRICULATION</b>
     <div class="mut" style="font-size: 11.5px">Renault Master</div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 92%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 76%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 84%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 60%"></div>
     <div style="height: 12px"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 88%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 70%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 80%"></div>
     <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 52%"></div></div></div>
   <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 4px 16px">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Type</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Carte grise</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Format</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">PDF · 214 Ko</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Ajouté le</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">4 mars 2025</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Ajouté par</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Hamdi</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px"><span class="mut" style="font-weight: 500">Expiration</span></b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">Aucune</span></div></div>
    <button class="b k">Télécharger</button>
    <button class="b" style="color: #A80F1C">Supprimer</button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Fermer</button></div></section>
```

## 052 · Véhicules archivés

- Capture : `docs/maquettes/macos/ecrans/ordinateur-052-vehicules-archives.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-052`
- S'ouvre : « Archivés » dans la barre latérale
- Commandes : « Restaurer » → 053

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Flotte</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Tous les véhicules</span><span class="mut">12</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">En service</span><span class="mut">10</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En atelier</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans conducteur</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Catégories</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Utilitaires</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Voitures</span><span class="mut">3</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Poids lourds</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Échéance dépassée</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Sous 30 jours</span><span class="mut">4</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Coût au km élevé</span><span class="mut">2</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Archivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Archivés</h2></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Kangoo</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="DS-104-AA" hauteur="17"/></span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">3 déc.</b></button>
  <button style="height: 66px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Expert</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="CX-552-PL" hauteur="17"/></span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Juin</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 274px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden"><dessin nom="fourgon" style="position: absolute; right: 26px; bottom: 16px; width: 440px"/>
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px">
    <button class="go">Restaurer</button></div>
   <div style="position: absolute; left: 28px; bottom: 26px; width: 330px"><span class="mut" style="font-weight: 650">Archivé le 3 décembre 2026 par Hamdi</span>
    <h1 style="font-size: 32px; line-height: 1.08; font-weight: 700; letter-spacing: -.03em; margin: 6px 0 12px">Renault Kangoo Van</h1><plaque texte="DS-104-AA" hauteur="25"/>
    <div style="margin-top: 10px; color: #454850">Diesel · 2018 · 95 ch</div></div></div>
  <div style="padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px">
   <div class="nb k-n"><span style="color: #4D5058; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">Son historique, ses documents et ses échéances sont conservés. Les rappels sont arrêtés.</span></div>
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Kilométrage</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">182 300 km</div>
     <div class="mut" style="font-size: 12px">au moment de l'archivage</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Conducteur</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">Aucun</div>
     <div class="mut" style="font-size: 12px">dernier : Marc A., jusqu'au 3 déc.</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Documents</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">3</div>
     <div class="mut" style="font-size: 12px">conservés</div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Documents</h2></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte grise</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Attestation d'assurance 2026</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Certificat de cession</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 053 · Restaurer

- Capture : `docs/maquettes/macos/ecrans/ordinateur-053-restaurer.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-053`
- S'ouvre : « Restaurer »
- Commandes : Confirmer → 002 ; plaque reprise par un autre véhicule → 054

```html
<ecran-derriere numero="052" nom="Véhicules archivés"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Restaurer la Renault Kangoo ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-restaurer"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Restaurer la Renault Kangoo ?</h2>
 <p style="margin-bottom: 8px">Le véhicule revient dans la liste « En service », sans conducteur. Ses échéances reprennent et les rappels repartent.</p>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Annuler</button>
  <button class="b k">Restaurer</button></div></section>
```

## 054 · Restauration impossible

- Capture : `docs/maquettes/macos/ecrans/ordinateur-054-restauration-impossible.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-054`
- S'ouvre : Plaque déjà utilisée par un véhicule actif
- Commandes : « Fermer »

```html
<ecran-derriere numero="052" nom="Véhicules archivés"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Impossible de restaurer la Renault Kangoo" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="app a-sin" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="app-sinistres"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Impossible de restaurer la Renault Kangoo</h2>
 <p style="margin-bottom: 8px">La plaque DS-104-AA est déjà utilisée par le Renault Kangoo E-Tech ajouté le 10 décembre.</p>
 <p style="margin-bottom: 8px">Changez la plaque de ce véhicule ou archivez-le d'abord.</p>
 <div style="display: grid; grid-template-columns: repeat(1, 1fr); gap: 10px; margin-top: 16px">
  <button class="b k">Fermer</button></div></section>
```

## 055 · Plaque déjà archivée

- Capture : `docs/maquettes/macos/ecrans/ordinateur-055-plaque-deja-archivee.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-055`
- S'ouvre : Création avec la plaque d'un véhicule archivé
- Commandes : Restaurer l'ancien ou corriger la plaque

```html
<ecran-derriere numero="002" nom="Véhicules"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Nouveau véhicule, plaque déjà archivée" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 780px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Nouveau véhicule</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Plaque d'immatriculation
    <input class="f" value="DS-104-AA"></label>
   <label class="fl">Marque
    <input placeholder="Marque"></label>
   <label class="fl">Modèle
    <input placeholder="Modèle"></label></div>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Cette plaque est celle de la Renault Kangoo Van, archivée le 3 décembre 2026.</b>S'il s'agit du même véhicule, restaurez-le : vous retrouvez son historique et ses documents. Sinon, continuez.</span>
   <button class="go">Restaurer la Kangoo</button></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Département (facultatif)
    <button class="sl ph"><span>Choisir</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Année
    <input placeholder="2024"></label>
   <label class="fl">Kilométrage actuel
    <input placeholder="0 km"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Type<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Utilitaire</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Voiture</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Poids lourd</button></span></div>
   <div class="fl">Carburant<span style="display: grid; grid-template-columns: repeat(4, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Diesel</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Essence</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Élec.</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Hybride</button></span></div></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Version (facultatif)
    <input placeholder="Facultatif"></label>
   <label class="fl">Numéro de série (facultatif)
    <input placeholder="17 caractères"></label>
   <div class="fl">Conducteur (facultatif)
    <button class="sl ph"><span>Aucun pour l'instant</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Ajouter le véhicule</button></div></section>
```

## 056 · Véhicules

- Capture : `docs/maquettes/macos/ecrans/mobile-056-vehicules.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-056`
- S'ouvre : Dock Véhicules (téléphone)
- Commandes : Ligne → 007 ; + → 058

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Véhicules</h1><span style="font-weight: 500; color: #24344C">12 véhicules</span></div>
  <button class="go" aria-label="Ajouter un véhicule" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <label class="cap" style="height: 46px; border-radius: 23px; padding: 0 16px; gap: 10px; color: #5A5C63; flex: none"><dessin nom="loupe" taille="17" trait="2"/>
  <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%; font-size: 16px"></label>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">Tous 12</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">À traiter 2</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">En atelier 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Archivés 2</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 14px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GE-482-KL" hauteur="17"/>Karim B.</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Dépassé</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Partner</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="FT-219-RB" hauteur="17"/>Inès D.</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">4 jours</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="HB-730-TZ" hauteur="17"/>Julien P.</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">590 km</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ford Transit</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="EK-115-QP" hauteur="17"/>Sara M.</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">27 jours</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Trafic</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GN-904-AC" hauteur="17"/>Yanis K.</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Clio</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="FV-377-HD" hauteur="17"/>Léa T.</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="voiture" style="width: 52px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot 208</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GB-512-SR" hauteur="17"/>Nora B.</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div></div></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 057 · Liste vide

- Capture : `docs/maquettes/macos/ecrans/mobile-057-liste-vide.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-057`
- S'ouvre : Aucun véhicule
- Commandes : → 058

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Véhicules</h1><span style="font-weight: 500; color: #24344C">Aucun véhicule</span></div>
  <button class="go" aria-label="Ajouter un véhicule" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; padding: 40px 10px 30px"><span style="width: 78px; height: 78px; border-radius: 26px; background: #E6EDF7; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 62px"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucun véhicule</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez votre premier véhicule : plaque, modèle, kilométrage.</p></div>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin-bottom: 16px">Ajouter un véhicule</button></div></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 058 · Nouveau véhicule

- Capture : `docs/maquettes/macos/ecrans/mobile-058-nouveau-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-058`
- S'ouvre : + de 056
- Commandes : Comme 012

```html
<ecran-derriere numero="056" nom="Véhicules"/>
<div class="dim"></div>
<section role="dialog" aria-label="Nouveau véhicule" style="position: absolute; left: 0; right: 0; top: 52px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Nouveau véhicule</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; ">
   <label class="fl">Plaque d'immatriculation
    <input class="f" value="GC-221-LV" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <div class="fl">Département
    <button class="sl" style="height: 50px; border-radius: 16px"><span>93</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Marque
    <input value="Toyota" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Modèle
    <input value="Proace" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Année
    <input value="2022" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Kilométrage
    <input value="48 300 km" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">Version (facultatif)
   <input value="Long 2.0 D-4D 120 ch" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Utilitaire</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Voiture</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Poids lourd</button></span></div></div>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Diesel</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Essence</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Élec.</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Hybride</button></span></div></div>
  <div class="fl">Conducteur (facultatif)
   <button class="sl ph" style="height: 50px; border-radius: 16px; font-size: 16px"><span>Aucun pour l'instant</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter le véhicule</button></section>
```

## 059 · Modifier

- Capture : `docs/maquettes/macos/ecrans/mobile-059-modifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-059`
- S'ouvre : « Modifier » de 007
- Commandes : Comme 041

```html
<ecran-derriere numero="007" nom="Fiche véhicule"/>
<div class="dim"></div>
<section role="dialog" aria-label="Modifier le véhicule" style="position: absolute; left: 0; right: 0; top: 52px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Modifier le véhicule</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; ">
   <label class="fl">Plaque d'immatriculation
    <input value="GE-482-KL" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <div class="fl">Département
    <button class="sl" style="height: 50px; border-radius: 16px"><span>93</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Marque
    <input value="Renault" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Modèle
    <input value="Master" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Année
    <input value="2021" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Kilométrage
    <input value="86 420 km" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">Version (facultatif)
   <input value="L2H2 135 ch" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">En service</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">En atelier</button></span></div></div>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Diesel</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Essence</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Élec.</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Hybride</button></span></div></div>
  <div class="fl">Conducteur
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Karim B.</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button>
 <button class="red" style="font-weight: 600; height: 30px">Archiver le véhicule</button></section>
```

## 060 · Documents

- Capture : `docs/maquettes/macos/ecrans/mobile-060-documents.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-060`
- S'ouvre : Onglet Documents de 007
- Commandes : + : appareil photo, photothèque, fichiers ; ligne → 063

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Documents</h1>
   <div class="mut" style="font-size: 12.5px">Renault Master</div></div>
  <div style="position: absolute; right: 0">
   <button class="go" aria-label="Ajouter un document" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Carte grise</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ajouté le 4 mars 2025 · 214 Ko</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Attestation d'assurance</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ajouté le 12 déc. · 1,4 Mo</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Contrôle technique 2024</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ajouté le 9 déc. · 860 Ko</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Constat du 3 nov.</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ajouté le 3 nov. · 2,1 Mo</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><span class="mut" style="display: flex"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></b></div></div>
 <p class="mut" style="font-size: 13px; text-align: center; color: #24344C">PDF, JPG ou PNG, 10 Mo maximum.</p></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 061 · Format refusé

- Capture : `docs/maquettes/macos/ecrans/mobile-061-format-refuse.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-061`
- S'ouvre : Format refusé
- Commandes : Comme 050

```html
<ecran-derriere numero="060" nom="Documents"/>
<div class="dim"></div>
<section role="dialog" aria-label="Ajouter un document" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Ajouter un document</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="dz e" style="height: 220px; flex: none"><span style="width: 46px; height: 46px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; color: #C31522; margin-bottom: 11px; box-shadow: 0 2px 8px rgba(14,28,56,.1)"><dessin nom="attention" taille="22" trait="2"/></span><b style="font-weight: 650; font-size: 15.5px; color: #A80F1C">Format non accepté</b><span style="margin-top: 4px; max-width: 420px">« scan.heic » n'est pas pris en charge. Utilisez un PDF, une photo JPG ou PNG.</span>
   <button class="soft" style="margin-top: 13px; height: 36px; border-radius: 18px; padding: 0 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(8,16,36,.14)">Choisir un autre fichier</button></div>
  <div class="fl">Type de document
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Assurance</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">Date d'expiration (facultative)
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>31 mars 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Nom affiché
   <input value="Attestation d'assurance 2027" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; opacity: .45">Ajouter le document</button></section>
```

## 062 · Envoi en cours

- Capture : `docs/maquettes/macos/ecrans/mobile-062-envoi-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-062`
- S'ouvre : Envoi en cours
- Commandes : Comme 049

```html
<ecran-derriere numero="060" nom="Documents"/>
<div class="dim"></div>
<section role="dialog" aria-label="Ajouter un document" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Ajouter un document</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px; gap: 14px">
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block">assurance-2027.pdf</b>
     <div class="mut" style="font-size: 13px">1,4 Mo · envoi, 62 %</div></div></div>
   <div role="progressbar" aria-valuenow="62" style="height: 7px; border-radius: 4px; background: #DDE3EC"><span style="display: block; height: 7px; width: 62%; border-radius: 4px; background: #0A62E6"></span></div></div>
  <div class="fl">Type de document
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Assurance</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">Date d'expiration (facultative)
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>31 mars 2027</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Nom affiché
   <input value="Attestation d'assurance 2027" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; opacity: .45">Envoi…</button></section>
```

## 063 · Aperçu

- Capture : `docs/maquettes/macos/ecrans/mobile-063-apercu.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-063`
- S'ouvre : Ligne de 060
- Commandes : Partager, supprimer, retour

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Fermer</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Carte grise</h1></div></div>
 <div style="flex: 1; border-radius: 26px; background: rgba(255,255,255,.6); display: flex; align-items: center; justify-content: center">
  <div style="width: 272px; height: 372px; background: #fff; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2); padding: 22px 20px; display: flex; flex-direction: column; gap: 10px"><b style="font-size: 12px; letter-spacing: .02em">CERTIFICAT D'IMMATRICULATION</b>
   <div class="mut" style="font-size: 11.5px">Renault Master</div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 92%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 76%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 84%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 60%"></div>
   <div style="height: 12px"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 88%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 70%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 80%"></div>
   <div style="height: 7px; border-radius: 4px; background: #E4E8EE; width: 52%"></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Télécharger</button>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; color: #A80F1C">Supprimer</button></div>
```

## 064 · Fiche, coûts

- Capture : `docs/maquettes/macos/ecrans/mobile-064-fiche-couts.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-064`
- S'ouvre : Onglet Coûts de 007
- Commandes : Ligne → 127

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Renault Master</h1></div>
  <div style="position: absolute; right: 0">
   <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600">Modifier</button></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Aperçu</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Coûts</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Activité</button></span></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Coût en 2026</div><span class="big" style="font-size: 27px; margin-top: 7px">4 812 €</span></div>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Coût au km</div><span class="big red" style="font-size: 27px; margin-top: 7px">0,41 €</span></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Dépenses</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Carburant · Total Énergies</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">18 déc. · à vérifier</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">68,40 €</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Disques et plaquettes</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">16 déc.</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">512,00 €</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Carburant · Total Énergies</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">9 déc.</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">71,20 €</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Embrayage</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">28 nov.</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">520,00 €</b></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Toutes les dépenses</button></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 065 · Fiche, activité

- Capture : `docs/maquettes/macos/ecrans/mobile-065-fiche-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-065`
- S'ouvre : Onglet Activité de 007
- Commandes : Relevé à vérifier → 288

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Renault Master</h1></div>
  <div style="position: absolute; right: 0">
   <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600">Modifier</button></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Aperçu</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Coûts</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Activité</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px; background: #FFF6E6"><b style="font-weight: 650; display: block; color: #8F5200; font-size: 16px">68 402 km à vérifier</b><span style="font-size: 14px; margin-top: 3px">18 018 km de moins que la veille. Probable : 86 402 km.</span>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 13px">
   <button class="go" style="height: 44px; border-radius: 22px">Corriger</button>
   <button class="b">Autre valeur</button></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px 10px">
  <div class="mut" style="font-size: 13px; margin-bottom: 8px">Kilomètres par jour</div>
  <div style="display: flex; gap: 9px; align-items: flex-end; height: 84px">
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 47px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">6 déc.</span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 54px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 35px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 0px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 61px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 51px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 56px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 64px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 42px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 0px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 58px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 54px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 54px; border-radius: 6px; background: #23262C"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px"></span></div>
   <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px">
    <div style="width: 100%; height: 64px; border-radius: 6px; background: #0A62E6"></div><span class="mut" style="font-size: 11.5px; white-space: nowrap; height: 15px">hier</span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Relevés</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">86 420 km</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Hier 18:12 · Karim B.</span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">+110 km</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-log" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-plein"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Plein · 68,40 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">18 déc. · 37,58 L</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À vérifier</b></div></div></div></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 066 · Archivés

- Capture : `docs/maquettes/macos/ecrans/mobile-066-archives.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-066`
- S'ouvre : Filtre Archivés
- Commandes : Ligne → 067

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Véhicules</h1><span style="font-weight: 500; color: #24344C">2 véhicules archivés</span></div></div>
 <label class="cap" style="height: 46px; border-radius: 23px; padding: 0 16px; gap: 10px; color: #5A5C63; flex: none"><dessin nom="loupe" taille="17" trait="2"/>
  <input aria-label="Rechercher" placeholder="Plaque, modèle, conducteur" style="border: 0; background: none; outline: none; width: 100%; font-size: 16px"></label>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Tous 12</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">À traiter 2</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">En atelier 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">Archivés 2</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 14px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Kangoo</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="DS-104-AA" hauteur="17"/></span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">3 déc.</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="width: 58px; height: 42px; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="fourgon" style="width: 48px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Peugeot Expert</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="CX-552-PL" hauteur="17"/></span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">Juin</b></div></div></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 067 · Fiche archivée

- Capture : `docs/maquettes/macos/ecrans/mobile-067-fiche-archivee.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-067`
- S'ouvre : Ligne de 066
- Commandes : Restaurer → 068 ; lecture seule

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Renault Kangoo Van</h1></div></div>
 <div style="height: 190px; border-radius: 26px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); position: relative; flex: none"><dessin nom="fourgon" style="position: absolute; left: 44px; bottom: 10px; width: 270px"/>
  <div style="position: absolute; left: 18px; top: 16px"><plaque texte="DS-104-AA" hauteur="30"/></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <p style="color: #3B3E45; line-height: 1.45; ">Archivé le 3 décembre 2026 par Hamdi. Historique, documents et échéances conservés ; rappels arrêtés.</p>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin-top: 14px">Restaurer</button></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Kilométrage</div><span class="big" style="font-size: 24px; margin-top: 7px">182 300</span></div>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Documents</div><span class="big" style="font-size: 24px; margin-top: 7px">3</span></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Voir les 3 documents</button></div>
<dock elements="Accueil · Véhicules [actif] · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 068 · Restaurer

- Capture : `docs/maquettes/macos/ecrans/mobile-068-restaurer.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-068`
- S'ouvre : Restaurer
- Commandes : Comme 053

```html
<ecran-derriere numero="067" nom="Fiche archivée"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Restaurer la Renault Kangoo ?" style="position: absolute; left: 24px; right: 24px; top: 270px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-restaurer"/></span>
 <h2 style="margin: 16px 0 7px; font-size: 21px">Restaurer la Renault Kangoo ?</h2>
 <p style="font-size: 15px">Le véhicule revient dans la liste, sans conducteur. Ses échéances reprennent et les rappels repartent.</p>
 <div style="display: grid; grid-template-columns: 1fr 1fr ; gap: 10px; margin-top: 20px">
  <button class="b " style="height: 50px; border-radius: 25px; font-size: 15.5px">Annuler</button>
  <button class="b k" style="height: 50px; border-radius: 25px; font-size: 15.5px">Restaurer</button></div></section>
```

## 069 · Plaque déjà archivée

- Capture : `docs/maquettes/macos/ecrans/mobile-069-plaque-deja-archivee.jpg`
- HTML complet : `docs/maquettes/macos/planches/040-069-vehicules.html#ecran-069`
- S'ouvre : Plaque déjà archivée
- Commandes : Comme 055

```html
<ecran-derriere numero="056" nom="Véhicules"/>
<div class="dim"></div>
<section role="dialog" aria-label="Nouveau véhicule" style="position: absolute; left: 0; right: 0; top: 52px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Nouveau véhicule</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; ">
   <label class="fl">Plaque d'immatriculation
    <input class="f" value="DS-104-AA" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <div class="fl">Département
    <button class="sl ph" style="height: 50px; border-radius: 16px; font-size: 16px"><span>Choisir</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div style="border-radius: 18px; background: #FFF1D8; padding: 15px 16px; display: flex; flex-direction: column; gap: 11px"><span><b style="font-weight: 650; display: block">Plaque de la Renault Kangoo Van, archivée le 3 décembre.</b>Même véhicule ? Restaurez-le pour retrouver son historique. Sinon, continuez.</span>
   <button class="go" style="height: 44px; border-radius: 22px">Restaurer la Kangoo</button></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Marque
    <input placeholder="Marque" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Modèle
    <input placeholder="Modèle" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Année
    <input placeholder="2024" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Kilométrage
    <input placeholder="0 km" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Utilitaire</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Voiture</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Poids lourd</button></span></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter le véhicule</button></section>
```
