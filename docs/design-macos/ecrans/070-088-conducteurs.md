# Écrans 070 à 088 : Conducteurs

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : equipe.list, create, update, disable, enable, reset_password ; qualifications.list, save, delete ; affectations.* ; documents.* ; activite.conducteur ; sinistres_amendes.conducteur.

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
| 070 | Conducteurs, liste vide | Ordinateur | Aucun conducteur |
| 071 | Filtre En congé | Ordinateur | Filtre « En congé » |
| 072 | Modifier le conducteur | Ordinateur | « Modifier » de la fiche conducteur |
| 073 | Affecter un véhicule | Ordinateur | « Changer de véhicule » ou « Affecter » |
| 074 | Fiche, permis | Ordinateur | Onglet Permis |
| 075 | Fiche, documents | Ordinateur | Onglet Documents |
| 076 | Fiche, véhicules | Ordinateur | Onglet Véhicules |
| 077 | Fiche, amendes et sinistres | Ordinateur | Onglet Amendes et sinistres |
| 078 | Fiche, activité | Ordinateur | Onglet Activité |
| 079 | Mot de passe réinitialisé | Ordinateur | Compte créé ou mot de passe réinitialisé |
| 080 | Désactiver | Ordinateur | « Désactiver » |
| 081 | Conducteurs | Téléphone | Dock Conducteurs (téléphone) |
| 082 | Liste vide | Téléphone | Aucun conducteur |
| 083 | Filtre Permis | Téléphone | Filtre Permis |
| 084 | Nouveau conducteur | Téléphone | + de 081 |
| 085 | Mot de passe réinitialisé | Téléphone | Compte créé ou réinitialisé |
| 086 | Modifier | Téléphone | « Modifier » de 027 |
| 087 | Affecter un véhicule | Téléphone | Affecter |
| 088 | Fiche, activité | Téléphone | Onglet Activité de 027 |

## 070 · Conducteurs, liste vide

- Capture : `docs/maquettes/macos/ecrans/ordinateur-070-conducteurs-liste-vide.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-070`
- S'ouvre : Aucun conducteur
- Commandes : « Ajouter » → 025

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">0</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">0</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; "><span class="app a-con" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-conducteurs"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucun conducteur</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application sur son téléphone.</p>
   <div style="margin-top: 18px; display: flex; flex-direction: column; gap: 9px; align-items: center">
    <button class="go" style="height: 42px; border-radius: 21px; padding: 0 20px">Ajouter un conducteur</button></div></div></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="height: 100%; display: flex; align-items: center; justify-content: center; padding-bottom: 40px">
   <div class="mut" style="font-size: 14px; max-width: 300px; text-align: center">La fiche d'un conducteur apparaîtra ici : véhicule, permis, activité.</div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 071 · Filtre En congé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-071-filtre-en-conge.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-071`
- S'ouvre : Filtre « En congé »
- Commandes : Ligne : change la fiche

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">En congé</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Affecter un véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8D95A3,#555C69); box-shadow: 0 14px 30px rgba(60,66,78,.3), inset 0 1px 1px rgba(255,255,255,.5)">PR</span>
    <div><span class="amb" style="font-weight: 650">En congé jusqu'au 28 décembre</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Paul Rey</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 27 18</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="true">Aperçu</button>
     <button aria-pressed="false">Permis</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Véhicules</button>
     <button aria-pressed="false">Amendes et sinistres</button>
     <button aria-pressed="false">Activité</button></span></div>
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Véhicule</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">Aucun</div>
     <div class="mut" style="font-size: 12px">affecter à son retour</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Permis</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">B</div>
     <div class="mut" style="font-size: 12px">valide jusqu'en 2031</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Documents</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">3</div>
     <div class="mut" style="font-size: 12px">dernier ajout le 3 déc.</div></div></div>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Permis et qualifications</h2></div>
     <div style="display: flex; align-items: center; gap: 9px; height: 38px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span>Permis B<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">2031</b></div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Dernière affectation</h2></div>
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Toyota Proace<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">jusqu'au 11 déc.</b></div></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 072 · Modifier le conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-072-modifier-le-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-072`
- S'ouvre : « Modifier » de la fiche conducteur
- Commandes : Pastilles B, C, CE, D : ajout ou retrait du permis ; « Ajouter une qualification » → 268 ; « Désactiver ce conducteur » → 080 ; « Enregistrer »

```html
<ecran-derriere numero="024" nom="Conducteurs"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Modifier le conducteur" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Modifier le conducteur</h1></div><span class="av" style="background: #5346D6; width: 52px; height: 52px; font-size: 18px">SM</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Prénom
    <input value="Sara"></label>
   <label class="fl">Nom
    <input value="Martin"></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Adresse e-mail
    <input value="sara.martin@transports-martin.fr"></label>
   <div class="fl"><span>Téléphone</span>
    <div class="tel ">
     <button class="cc" aria-label="Pays : France"><dessin nom="drapeau-france" taille="20" style="border-radius: 3px; display: block"/>FR</button>
     <input type="tel" inputmode="tel" aria-label="Téléphone" value="06 39 98 12 34"></div></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Disponibilité<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Actif</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">En congé</button></span></div>
   <div>
    <div class="fl">Permis</div>
    <div style="height: 6px"></div>
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
     <button aria-pressed="true" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #16171A; color: #fff">B</button>
     <button aria-pressed="true" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #16171A; color: #fff">C</button>
     <button aria-pressed="false" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #E6E9EF; color: #4D5058">CE</button>
     <button aria-pressed="false" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #E6E9EF; color: #4D5058">D</button></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Qualifications</h2>
    <button class="soft">Ajouter une qualification</button></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Visite médicale (permis C)</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">6 janvier 2027</span>
     <button class="lk">Modifier</button>
     <button aria-label="Retirer" class="mut" style="display: flex"><dessin nom="croix" taille="14" trait="2.4"/></button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">FCO</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="">mai 2028</span>
     <button class="lk">Modifier</button>
     <button aria-label="Retirer" class="mut" style="display: flex"><dessin nom="croix" taille="14" trait="2.4"/></button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte conducteur</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="">sept. 2027</span>
     <button class="lk">Modifier</button>
     <button aria-label="Retirer" class="mut" style="display: flex"><dessin nom="croix" taille="14" trait="2.4"/></button></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="red" style="font-weight: 600; font-size: 14px">Désactiver ce conducteur</button><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 073 · Affecter un véhicule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-073-affecter-un-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-073`
- S'ouvre : « Changer de véhicule » ou « Affecter »
- Commandes : Valider ferme l'affectation précédente la veille

```html
<ecran-derriere numero="024" nom="Conducteurs"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Affecter un véhicule" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Affecter un véhicule</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Sara Martin · actuellement Ford Transit</div></div><span class="av" style="background: #5346D6; width: 52px; height: 52px; font-size: 18px">SM</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Nouveau véhicule
    <button class="sl "><span>Iveco Daily · EZ-668-MN</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <div class="fl">À partir du
    <button class="sl "><span>19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">L'affectation à la Ford Transit se terminera le 18 décembre. Elle n'aura plus de conducteur.</span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Historique des affectations</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Ford Transit</b><span class="mut" style="font-size: 12px">janv. 2024 → en cours</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">En cours</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Iveco Daily</b><span class="mut" style="font-size: 12px">sept. 2022 → déc. 2023</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Affecter le véhicule</button></div></section>
```

## 074 · Fiche, permis

- Capture : `docs/maquettes/macos/ecrans/ordinateur-074-fiche-permis.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-074`
- S'ouvre : Onglet Permis
- Commandes : Qualification → 268 ; « Prendre rendez-vous » → 011

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5346D6; width: 42px; height: 42px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Visite 6 janv.</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Amende</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0A63E8; width: 42px; height: 42px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #B4285F; width: 42px; height: 42px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Permis mars</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">MA</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Marc Aubry</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Disponible</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Sans véhicule</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Changer de véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8C80FF,#4B3FD0); box-shadow: 0 14px 30px rgba(75,63,208,.3), inset 0 1px 1px rgba(255,255,255,.5)">SM</span>
    <div><span class="amb" style="font-weight: 650">Visite médicale du permis C dans 18 jours</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Sara Martin</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 12 34</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="true">Permis</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Véhicules</button>
     <button aria-pressed="false">Amendes et sinistres</button>
     <button aria-pressed="false">Activité</button></span></div>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Permis</h2></div>
     <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis B</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">2033</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis C</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">2031</span></div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Qualifications</h2></div>
     <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Visite médicale (permis C)</b><span class="mut" style="font-size: 12px">Dans 18 jours</span></span><span class="amb" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">6 janv. 2027</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">FCO</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">mai 2028</span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte conducteur</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">sept. 2027</span></div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Visite médicale du permis C dans 18 jours</h2></div>
    <div style="display: flex; align-items: center; gap: 14px; padding-bottom: 10px">
     <p style="color: #3B3E45; line-height: 1.45; flex: 1">À faire avant le mercredi 6 janvier. Sara a reçu un rappel le 7 déc.</p>
     <button class="go">Prendre rendez-vous</button></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 075 · Fiche, documents

- Capture : `docs/maquettes/macos/ecrans/ordinateur-075-fiche-documents.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-075`
- S'ouvre : Onglet Documents
- Commandes : Mêmes feuilles que 048 à 051

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5346D6; width: 42px; height: 42px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Visite 6 janv.</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Amende</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0A63E8; width: 42px; height: 42px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #B4285F; width: 42px; height: 42px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Permis mars</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">MA</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Marc Aubry</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Disponible</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Sans véhicule</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Changer de véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8C80FF,#4B3FD0); box-shadow: 0 14px 30px rgba(75,63,208,.3), inset 0 1px 1px rgba(255,255,255,.5)">SM</span>
    <div><span class="amb" style="font-weight: 650">Visite médicale du permis C dans 18 jours</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Sara Martin</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 12 34</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Permis</button>
     <button aria-pressed="true">Documents</button>
     <button aria-pressed="false">Véhicules</button>
     <button aria-pressed="false">Amendes et sinistres</button>
     <button aria-pressed="false">Activité</button></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Documents de Sara</h2>
     <button class="go">Ajouter un document</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis recto</b><span class="mut" style="font-size: 12px">Ajouté le 4 janv. 2024</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis verso</b><span class="mut" style="font-size: 12px">Ajouté le 4 janv. 2024</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Attestation FCO</b><span class="mut" style="font-size: 12px">Valable jusqu'en mai 2028</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte conducteur</b><span class="mut" style="font-size: 12px">Valable jusqu'en sept. 2027</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Ouvrir</button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 076 · Fiche, véhicules

- Capture : `docs/maquettes/macos/ecrans/ordinateur-076-fiche-vehicules.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-076`
- S'ouvre : Onglet Véhicules
- Commandes : Historique des affectations

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5346D6; width: 42px; height: 42px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Visite 6 janv.</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Amende</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0A63E8; width: 42px; height: 42px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #B4285F; width: 42px; height: 42px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Permis mars</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">MA</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Marc Aubry</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Disponible</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Sans véhicule</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Changer de véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8C80FF,#4B3FD0); box-shadow: 0 14px 30px rgba(75,63,208,.3), inset 0 1px 1px rgba(255,255,255,.5)">SM</span>
    <div><span class="amb" style="font-weight: 650">Visite médicale du permis C dans 18 jours</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Sara Martin</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 12 34</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Permis</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="true">Véhicules</button>
     <button aria-pressed="false">Amendes et sinistres</button>
     <button aria-pressed="false">Activité</button></span></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Véhicules conduits</h2>
     <button class="go">Affecter un véhicule</button></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 66px"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Ford Transit</b><span class="mut" style="font-size: 12px">Janv. 2024 → en cours</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">En cours</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 66px"><span style="width: 66px; height: 46px; flex: none; border-radius: 12px; background: #EDF1F6; display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 56px"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Iveco Daily</b><span class="mut" style="font-size: 12px">Sept. 2022 → déc. 2023</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-n">Terminée</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 077 · Fiche, amendes et sinistres

- Capture : `docs/maquettes/macos/ecrans/ordinateur-077-fiche-amendes-et-sinistres.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-077`
- S'ouvre : Onglet Amendes et sinistres
- Commandes : Encadré « Pour désigner » → 269 ; Ligne → 128 ou 131

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5346D6; width: 42px; height: 42px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Visite 6 janv.</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Amende</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0A63E8; width: 42px; height: 42px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #B4285F; width: 42px; height: 42px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Permis mars</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">MA</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Marc Aubry</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Disponible</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Sans véhicule</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Changer de véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8C80FF,#4B3FD0); box-shadow: 0 14px 30px rgba(75,63,208,.3), inset 0 1px 1px rgba(255,255,255,.5)">SM</span>
    <div><span class="amb" style="font-weight: 650">Visite médicale du permis C dans 18 jours</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Sara Martin</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 12 34</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Permis</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Véhicules</button>
     <button aria-pressed="true">Amendes et sinistres</button>
     <button aria-pressed="false">Activité</button></span></div>
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Amendes cette année</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">2 · 203 €</div>
     <div class="mut" style="font-size: 12px">désignées à son nom</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Points retirés</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4</div>
     <div class="mut" style="font-size: 12px">estimation d'après les avis</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Sinistres</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">1</div>
     <div class="mut" style="font-size: 12px">non responsable</div></div></div>
   <div style="display: grid; grid-template-columns: 1.25fr 1fr; gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Dossiers de Sara</h2></div>
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Accrochage parking</b><span class="mut" style="font-size: 12px">3 nov. · Ford Transit</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span style="font-weight: 650">300 €</span><span class="pil k-b">Chez l'assureur</span></span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Excès de vitesse</b><span class="mut" style="font-size: 12px">18 oct. · 1 point</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span style="font-weight: 650">68 €</span><span class="pil k-g">Désignée</span></span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Téléphone au volant</b><span class="mut" style="font-size: 12px">2 sept. · 3 points</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span style="font-weight: 650">135 €</span><span class="pil k-g">Désignée</span></span></div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
     <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
      <h2 style="font-size: 14px; font-weight: 650; flex: 1">Pour désigner Sara</h2></div>
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">22/07/1991 · Montreuil (93)</b><span class="mut" style="font-size: 12px">Date et lieu de naissance</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">4 allée Verte, 93100 Montreuil</b><span class="mut" style="font-size: 12px">Adresse</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">910793204512</b><span class="mut" style="font-size: 12px">Permis délivré le 11/09/2010</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div></div></div>
   <div class="mut" style="font-size: 12.5px">Le solde de points officiel se consulte sur le site de l'ANTAI ; Prime Fleet n'en donne qu'une estimation.</div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 078 · Fiche, activité

- Capture : `docs/maquettes/macos/ecrans/ordinateur-078-fiche-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-078`
- S'ouvre : Onglet Activité
- Commandes : Saisies du conducteur

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 1392px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 206px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Équipe</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 650; background: rgba(255,255,255,.82)"><span style="flex: 1; white-space: nowrap">Tous les conducteurs</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span><span style="flex: 1; white-space: nowrap">Actifs</span><span class="mut">8</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">En congé</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #8B93A1; flex: none"></span><span style="flex: 1; white-space: nowrap">Sans véhicule</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Permis</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis B</span><span class="mut">9</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis C</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis CE</span><span class="mut">1</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Permis D</span><span class="mut">0</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">À surveiller</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #F09A0A; flex: none"></span><span style="flex: 1; white-space: nowrap">Permis et visites</span><span class="mut">2</span></button>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="width: 9px; height: 9px; border-radius: 50%; background: #D8152A; flex: none"></span><span style="flex: 1; white-space: nowrap">Amende à désigner</span><span class="mut">1</span></button>
  <h3 style="font-size: 11.5px; font-weight: 600; color: #545B68; padding: 12px 9px 5px">Archive</h3>
  <button style="height: 32px; border-radius: 11px; padding: 0 9px; display: flex; align-items: center; gap: 9px; text-align: left; font-weight: 500; background: transparent"><span style="flex: 1; white-space: nowrap">Désactivés</span><span class="mut">2</span></button></aside>
 <div style="position: absolute; left: 228px; width: 338px; top: 0; bottom: 0; padding: 14px 10px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 9px; min-height: 36px">
   <h2 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em">Conducteurs</h2>
   <button class="go">Ajouter</button></div>
  <label class="cap" style="margin: 12px 6px 10px; padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%"></label>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: #DFEAFB"><span class="av" style="background: #5346D6; width: 42px; height: 42px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Visite 6 janv.</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #E08500; width: 42px; height: 42px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-size: 12px; font-weight: 600; white-space: nowrap">Amende</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0A63E8; width: 42px; height: 42px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #B4285F; width: 42px; height: 42px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-size: 12px; font-weight: 600; white-space: nowrap">Permis mars</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #1B8A41; width: 42px; height: 42px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-size: 12px; font-weight: 600; white-space: nowrap">À jour</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">MA</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Marc Aubry</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Disponible</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">Sans véhicule</b></button>
  <button style="height: 62px; flex: none; border-radius: 16px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; background: transparent"><span class="av" style="background: #5F6673; width: 42px; height: 42px; font-size: 15px">PR</span><span style="flex: 1; min-width: 0"><b style="display: block; font-size: 14px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Paul Rey</b><span class="mut" style="font-size: 12px; white-space: nowrap; display: flex; align-items: center; gap: 6px; margin-top: 3px">Retour le 28 déc.</span></span><b class="mut" style="font-size: 12px; font-weight: 600; white-space: nowrap">En congé</b></button></div>
 <div style="position: absolute; left: 566px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); ">
  <div style="position: relative; height: 236px; background: linear-gradient(180deg,#DCE7F4,#EEF3FA)">
   <div style="position: absolute; right: 16px; top: 14px; display: flex; gap: 10px"><span class="cap">
     <button>Modifier</button></span>
    <button class="go">Changer de véhicule</button></div>
   <div style="position: absolute; left: 28px; bottom: 24px; display: flex; gap: 22px; align-items: center"><span class="av" style="width: 128px; height: 128px; font-size: 44px; font-weight: 600; background: linear-gradient(165deg,#8C80FF,#4B3FD0); box-shadow: 0 14px 30px rgba(75,63,208,.3), inset 0 1px 1px rgba(255,255,255,.5)">SM</span>
    <div><span class="amb" style="font-weight: 650">Visite médicale du permis C dans 18 jours</span>
     <h1 style="font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -.03em; margin: 3px 0 5px">Sara Martin</h1>
     <div style="font-size: 17px; font-weight: 600; letter-spacing: .01em">06 39 98 12 34</div>
     <div style="display: flex; gap: 8px; margin-top: 12px"><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="appeler" taille="16" trait="2"/>Appeler</a><a href="tel:+33639981234" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="message" taille="16" trait="2"/>Message</a><a href="mailto:sara.martin@transports-martin.fr" class="cap" style="padding: 0 16px; gap: 8px; font-weight: 600"><dessin nom="e-mail" taille="16" trait="2"/>E-mail</a></div></div></div></div>
  <div style="padding: 16px 28px 0; display: flex; flex-direction: column; gap: 13px">
   <div><span class="cap seg">
     <button aria-pressed="false">Aperçu</button>
     <button aria-pressed="false">Permis</button>
     <button aria-pressed="false">Documents</button>
     <button aria-pressed="false">Véhicules</button>
     <button aria-pressed="false">Amendes et sinistres</button>
     <button aria-pressed="true">Activité</button></span></div>
   <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Régularité</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">6 jours sur 7</div>
     <div class="mut" style="font-size: 12px">kilométrage saisi chaque soir</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Ce mois</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">22 relevés</div>
     <div class="mut" style="font-size: 12px">1 840 km · 6 pleins</div></div>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px">
     <div class="mut">Envois</div>
     <div class="big " style="font-size: 23px; margin: 7px 0 5px; white-space: nowrap">4 factures</div>
     <div class="mut" style="font-size: 12px">1 anomalie en cours</div></div></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
     <h2 style="font-size: 14px; font-weight: 650; flex: 1">Ce que Sara a envoyé</h2></div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Kilométrage · 65 012 km</b><span class="mut" style="font-size: 12px">Aujourd'hui 19:05 · Ford Transit</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">+107 km</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Anomalie · voyant pression des pneus</b><span class="mut" style="font-size: 12px">Aujourd'hui 13:20 · 2 photos</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="blu">Prise en charge</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Plein · 52,30 L · 94,92 €</b><span class="mut" style="font-size: 12px">Aujourd'hui 07:58 · Total Énergies, Bobigny</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">Facture à vérifier</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture · Total Énergies · 68,40 €</b><span class="mut" style="font-size: 12px">Hier 12:10 · lue automatiquement</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="grn">Validée</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture · Restaurant Le Relais · 16,50 €</b><span class="mut" style="font-size: 12px">16 déc. 12:40</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="red">Refusée</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages"/>
```

## 079 · Mot de passe réinitialisé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-079-mot-de-passe-reinitialise.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-079`
- S'ouvre : Compte créé ou mot de passe réinitialisé
- Commandes : Copier ; « Terminé » ferme. Le mot de passe n'est plus jamais affiché

```html
<ecran-derriere numero="024" nom="Conducteurs"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Nouveau mot de passe pour Sara M." style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 460px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-cadenas"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Nouveau mot de passe pour Sara M.</h2>
 <p style="margin-bottom: 8px">L'ancien ne fonctionne plus. Voici le mot de passe temporaire :</p>
 <div class="mono" style="margin: 6px 0 12px; height: 62px; border-radius: 18px; background: #fff; box-shadow: 0 0 0 1px rgba(12,20,40,.12); display: flex; align-items: center; justify-content: center; font-size: 25px; font-weight: 600">Kp7m Q4xR 2vWt</div>
 <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Affiché une seule fois</b>Transmettez-le maintenant. Sara choisira son propre mot de passe à sa prochaine connexion.</span></div>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Copier</button>
  <button class="b k">Terminé</button></div></section>
```

## 080 · Désactiver

- Capture : `docs/maquettes/macos/ecrans/ordinateur-080-desactiver.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-080`
- S'ouvre : « Désactiver »
- Commandes : Confirmer : accès coupé, historique gardé

```html
<ecran-derriere numero="024" nom="Conducteurs"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Désactiver Sara Martin ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="av" style="background: #5346D6; width: 60px; height: 60px; font-size: 21px">SM</span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Désactiver Sara Martin ?</h2>
 <p style="margin-bottom: 8px">Sara ne pourra plus se connecter. Son historique est conservé, et son affectation à la Ford Transit se termine aujourd'hui.</p>
 <p style="margin-bottom: 8px">Vous pourrez la réactiver depuis « Désactivés ».</p>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Annuler</button>
  <button class="b d">Désactiver</button></div></section>
```

## 081 · Conducteurs

- Capture : `docs/maquettes/macos/ecrans/mobile-081-conducteurs.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-081`
- S'ouvre : Dock Conducteurs (téléphone)
- Commandes : Ligne → 027 ; appui long → 283 ; + → 084

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Conducteurs</h1><span style="font-weight: 500; color: #24344C">9 conducteurs</span></div>
  <button class="go" aria-label="Ajouter un conducteur" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <label class="cap" style="height: 46px; border-radius: 23px; padding: 0 16px; gap: 10px; color: #5A5C63; flex: none"><dessin nom="loupe" taille="17" trait="2"/>
  <input aria-label="Rechercher" placeholder="Nom, plaque, téléphone" style="border: 0; background: none; outline: none; width: 100%; font-size: 16px"></label>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">Tous 9</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Actifs 8</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">En congé 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Sans véhicule 1</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Permis</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Désactivés 2</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 14px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #5346D6; width: 44px; height: 44px; font-size: 15px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="EK-115-QP" hauteur="17"/></span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">Visite 18 j</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #E08500; width: 44px; height: 44px; font-size: 15px">KB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Karim Benali</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GE-482-KL" hauteur="17"/></span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Amende</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #1B8A41; width: 44px; height: 44px; font-size: 15px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès Dubois</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="FT-219-RB" hauteur="17"/></span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #0A63E8; width: 44px; height: 44px; font-size: 15px">JP</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Julien Petit</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="HB-730-TZ" hauteur="17"/></span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #0E7F9A; width: 44px; height: 44px; font-size: 15px">YK</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis Kaci</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GN-904-AC" hauteur="17"/></span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #B4285F; width: 44px; height: 44px; font-size: 15px">LT</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Léa Tran</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="FV-377-HD" hauteur="17"/></span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">Permis mars</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #1B8A41; width: 44px; height: 44px; font-size: 15px">NB</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nora Bois</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px"><plaque texte="GB-512-SR" hauteur="17"/></span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">À jour</b></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Plus"/>
```

## 082 · Liste vide

- Capture : `docs/maquettes/macos/ecrans/mobile-082-liste-vide.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-082`
- S'ouvre : Aucun conducteur
- Commandes : → 084

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Conducteurs</h1><span style="font-weight: 500; color: #24344C">Aucun conducteur</span></div>
  <button class="go" aria-label="Ajouter un conducteur" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 26px 40px; padding: 40px 10px 30px"><span class="app a-con" style="width: 70px; height: 70px; border-radius: 21px"><dessin nom="app-conducteurs"/></span>
   <h3 style="font-size: 18px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Aucun conducteur</h3>
   <p style="color: #3B3E45; line-height: 1.45; max-width: 320px">Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application.</p></div>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin-bottom: 16px">Ajouter un conducteur</button></div></div>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Plus"/>
```

## 083 · Filtre Permis

- Capture : `docs/maquettes/macos/ecrans/mobile-083-filtre-permis.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-083`
- S'ouvre : Filtre Permis
- Commandes : Ligne → 027

```html
<ecran-derriere numero="081" nom="Conducteurs"/>
<div class="dim"></div>
<div style="position: absolute; left: 12px; right: 12px; bottom: 24px; display: flex; flex-direction: column; gap: 10px">
 <div class="wd" style="border-radius: 28px; background: rgba(255,255,255,.97); padding: 6px 18px">
  <button style="height: 56px; width: 100%; display: flex; align-items: center; font-size: 17px; font-weight: 650"><span style="flex: 1; text-align: left">Tous les permis</span><span class="blu"><dessin nom="coche" taille="20" trait="2.6"/></span></button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; display: flex; align-items: center; font-size: 17px; font-weight: 500"><span style="flex: 1; text-align: left">Permis B</span><span class="mut">9</span></button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; display: flex; align-items: center; font-size: 17px; font-weight: 500"><span style="flex: 1; text-align: left">Permis C</span><span class="mut">2</span></button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; display: flex; align-items: center; font-size: 17px; font-weight: 500"><span style="flex: 1; text-align: left">Permis CE</span><span class="mut">1</span></button>
  <hr class="hr">
  <button style="height: 56px; width: 100%; display: flex; align-items: center; font-size: 17px; font-weight: 500"><span style="flex: 1; text-align: left">Permis D</span><span class="mut">0</span></button></div>
 <button class="b" style="height: 56px; border-radius: 28px; font-size: 17px; background: #fff">Annuler</button></div>
```

## 084 · Nouveau conducteur

- Capture : `docs/maquettes/macos/ecrans/mobile-084-nouveau-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-084`
- S'ouvre : + de 081
- Commandes : Créer → 085

```html
<ecran-derriere numero="081" nom="Conducteurs"/>
<div class="dim"></div>
<section role="dialog" aria-label="Nouveau conducteur" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Nouveau conducteur</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Prénom
    <input value="Julien" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Nom
    <input value="Roche" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">E-mail
   <input value="julien.roche@transports-martin.fr" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div class="fl"><span>Téléphone (facultatif)</span>
   <div class="tel f" style="height: 50px; border-radius: 16px">
    <button class="cc" aria-label="Pays : France"><dessin nom="drapeau-france" taille="20" style="border-radius: 3px; display: block"/>FR</button>
    <input type="tel" inputmode="tel" aria-label="Téléphone" value="06 39 98 45 67"></div></div>
  <div class="fl">Véhicule affecté (facultatif)
   <button class="sl ph" style="height: 50px; border-radius: 16px; font-size: 16px"><span>Aucun pour l'instant</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="mut" style="font-size: 13.5px">Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l'étape suivante.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Créer le conducteur</button></section>
```

## 085 · Mot de passe réinitialisé

- Capture : `docs/maquettes/macos/ecrans/mobile-085-mot-de-passe-reinitialise.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-085`
- S'ouvre : Compte créé ou réinitialisé
- Commandes : Copier, partager, terminé

```html
<ecran-derriere numero="027" nom="Fiche conducteur"/>
<div class="dim"></div>
<section role="dialog" aria-label="Mot de passe réinitialisé" style="position: absolute; left: 0; right: 0; top: 150px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Mot de passe réinitialisé</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 14px 10px 4px"><span class="app a-cou" style="width: 68px; height: 68px; border-radius: 20px"><dessin nom="ico-cadenas"/></span>
   <h2 style="font-size: 21px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 6px">Nouveau mot de passe pour Sara M.</h2>
   <p style="color: #3B3E45; line-height: 1.45; ">L'ancien ne fonctionne plus. Voici le mot de passe temporaire :</p></div>
  <div class="mono" style="height: 66px; border-radius: 20px; background: #fff; box-shadow: 0 0 0 1px rgba(12,20,40,.12); display: flex; align-items: center; justify-content: center; font-size: 25px; font-weight: 600; flex: none">Kp7m Q4xR 2vWt</div>
  <button class="b" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Copier le mot de passe</button>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Affiché une seule fois</b>Transmettez-le maintenant. Sara choisira son propre mot de passe à sa prochaine connexion.</span></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Terminé</button></section>
```

## 086 · Modifier

- Capture : `docs/maquettes/macos/ecrans/mobile-086-modifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-086`
- S'ouvre : « Modifier » de 027
- Commandes : Comme 072

```html
<ecran-derriere numero="027" nom="Fiche conducteur"/>
<div class="dim"></div>
<section role="dialog" aria-label="Modifier le conducteur" style="position: absolute; left: 0; right: 0; top: 52px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Modifier le conducteur</h1></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Prénom
    <input value="Sara" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Nom
    <input value="Martin" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <label class="fl">E-mail
   <input value="sara.martin@transports-martin.fr" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div class="fl"><span>Téléphone</span>
   <div class="tel " style="height: 50px; border-radius: 16px">
    <button class="cc" aria-label="Pays : France"><dessin nom="drapeau-france" taille="20" style="border-radius: 3px; display: block"/>FR</button>
    <input type="tel" inputmode="tel" aria-label="Téléphone" value="06 39 98 12 34"></div></div>
  <div>
   <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Actif</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">En congé</button></span></div></div>
  <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><b style="font-weight: 650; flex: 1">Permis</b>
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
    <button aria-pressed="true" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #16171A; color: #fff">B</button>
    <button aria-pressed="true" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #16171A; color: #fff">C</button>
    <button aria-pressed="false" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #E6E9EF; color: #4D5058">CE</button>
    <button aria-pressed="false" style="height: 40px; min-width: 56px; border-radius: 20px; font-size: 14.5px; font-weight: 650; background: #E6E9EF; color: #4D5058">D</button></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 44px"><span style="flex: 1; min-width: 0">Visite médicale</span><b class="amb" style="font-weight: 600; white-space: nowrap; text-align: right">6 janv.</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 44px"><span style="flex: 1; min-width: 0">FCO</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">mai 2028</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 44px"><span style="flex: 1; min-width: 0">Carte conducteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">sept. 2027</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer</button>
 <button class="red" style="font-weight: 600; height: 28px">Désactiver ce conducteur</button></section>
```

## 087 · Affecter un véhicule

- Capture : `docs/maquettes/macos/ecrans/mobile-087-affecter-un-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-087`
- S'ouvre : Affecter
- Commandes : Comme 073

```html
<ecran-derriere numero="027" nom="Fiche conducteur"/>
<div class="dim"></div>
<section role="dialog" aria-label="Affecter un véhicule" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Affecter un véhicule</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Sara Martin · actuellement Ford Transit</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="fl">Nouveau véhicule
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>Iveco Daily · EZ-668-MN</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">À partir du
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">L'affectation à la Ford Transit se terminera le 18 décembre.</span></div><b style="font-weight: 650; padding: 4px 4px 0">Historique des affectations</b>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Ford Transit<span class="mut" style="display: block; font-size: 13px">Janv. 2024</span></span><b class="grn" style="font-weight: 600; white-space: nowrap; text-align: right">En cours</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Iveco Daily<span class="mut" style="display: block; font-size: 13px">Sept. 2022 → déc. 2023</span></span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Terminée</b></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Affecter le véhicule</button></section>
```

## 088 · Fiche, activité

- Capture : `docs/maquettes/macos/ecrans/mobile-088-fiche-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/070-088-conducteurs.html#ecran-088`
- S'ouvre : Onglet Activité de 027
- Commandes : Comme 078

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Sara Martin</h1></div>
  <div style="position: absolute; right: 0">
   <button class="cap" style="height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600">Modifier</button></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Aperçu</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Documents</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Activité</button></span></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Ce mois</div><span class="big" style="font-size: 25px; margin-top: 7px">1 840 km</span></div>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 16px; border-radius: 22px">
   <div class="mut" style="font-size: 13px">Régularité</div><span class="big" style="font-size: 25px; margin-top: 7px">6 sur 7</span></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Ce que Sara a envoyé</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">65 012 km</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Aujourd'hui 19:05</span></span><b class="mut" style="font-weight: 650; font-size: 13px; white-space: nowrap">+107 km</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Voyant pneus</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Aujourd'hui 13:20</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">Prise en charge</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-log" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-plein"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Plein · 94,92 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Aujourd'hui 07:58</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À vérifier</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total · 68,40 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Hier 12:10</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Validée</b></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Voir ses amendes et sinistres</button></div>
<dock elements="Accueil · Véhicules · Conducteurs [actif] · Échéances, 2 à traiter (2) · Plus"/>
```
