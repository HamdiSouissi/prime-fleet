# Écrans 149 à 177 : Réglages et abonnement

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : entreprise.get, update ; rappels.get, save, test ; echeances.types, type_save ; categories.list, save ; lecture.get, save ; application_conducteur.* ; amendes.reglages.* ; abonnement.*.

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
| 149 | Entreprise | Ordinateur | Dock Réglages, Entreprise |
| 150 | Utilisateurs | Ordinateur | Utilisateurs |
| 151 | Rappels et notifications | Ordinateur | Rappels et notifications |
| 152 | Types d'échéances | Ordinateur | Types d'échéances |
| 153 | Catégories de dépenses | Ordinateur | Catégories de dépenses |
| 154 | Lecture des factures | Ordinateur | Lecture des factures |
| 155 | Application conducteur | Ordinateur | Application conducteur |
| 156 | Amendes et sinistres | Ordinateur | Amendes et sinistres |
| 157 | Sécurité | Ordinateur | Sécurité |
| 158 | Abonnement, essai | Ordinateur | Abonnement pendant l'essai |
| 159 | Récapitulatif | Ordinateur | « Choisir ce forfait » |
| 160 | Forfait activé | Ordinateur | Retour de Stripe après paiement |
| 161 | Abonnement actif | Ordinateur | Abonnement actif |
| 162 | Paiement refusé | Ordinateur | Prélèvement refusé |
| 163 | Forfait supérieur | Ordinateur | Ajout ou restauration qui dépasse le forfait |
| 164 | Résilier | Ordinateur | « Résilier » |
| 165 | Réglages | Téléphone | 281, Réglages |
| 166 | Entreprise | Téléphone | Entreprise |
| 167 | Utilisateurs | Téléphone | Utilisateurs |
| 168 | Rappels | Téléphone | Rappels |
| 169 | Types d'échéances | Téléphone | Types d'échéances |
| 170 | Catégories | Téléphone | Catégories |
| 171 | Lecture des factures | Téléphone | Lecture des factures |
| 172 | Application conducteur | Téléphone | Application conducteur |
| 173 | Amendes et sinistres | Téléphone | Amendes et sinistres |
| 174 | Sécurité | Téléphone | Sécurité |
| 175 | Choisir un forfait | Téléphone | Abonnement pendant l'essai |
| 176 | Récapitulatif | Téléphone | « Choisir » |
| 177 | Abonnement | Téléphone | Abonnement actif |

## 149 · Entreprise

- Capture : `docs/maquettes/macos/ecrans/ordinateur-149-entreprise.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-149`
- S'ouvre : Dock Réglages, Entreprise
- Commandes : « Enregistrer » → message court

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Entreprise</h1>
   <button class="go">Enregistrer</button></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Identité</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px">
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">Nom affiché
      <input value="Transports Martin"></label>
     <div class="fl">Fuseau horaire
      <button class="sl "><span>Europe/Paris</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Facturation</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">Raison sociale
      <input value="Transports Martin SAS"></label>
     <label class="fl">SIRET
      <input value="812 345 678 00021"></label></div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">N° de TVA intracommunautaire
      <input value="FR 42 812345678"></label>
     <label class="fl">E-mail pour les factures
      <input value="compta@transports-martin.fr"></label></div>
    <label class="fl">Adresse
     <input value="18 avenue Jean Jaurès, 93000 Bobigny"></label></div></div>
  <div class="mut" style="font-size: 12.5px">Ces informations apparaissent sur vos factures Prime Fleet.</div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 150 · Utilisateurs

- Capture : `docs/maquettes/macos/ecrans/ordinateur-150-utilisateurs.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-150`
- S'ouvre : Utilisateurs
- Commandes : Lecture seule

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Utilisateurs</h1></div>
  <p style="color: #3B3E45; line-height: 1.45; ">Les gestionnaires voient toute la flotte. Les conducteurs se gèrent dans la page Conducteurs.</p>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Gestionnaires</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #16171A; width: 38px; height: 38px; font-size: 13px">HS</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Hamdi Souissi</b><span class="mut" style="font-size: 12px">hamdi@transports-martin.fr</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">Actif</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #0E7F9A; width: 38px; height: 38px; font-size: 13px">CM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Claire Moreau</b><span class="mut" style="font-size: 12px">claire@transports-martin.fr</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-g">Actif</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 151 · Rappels et notifications

- Capture : `docs/maquettes/macos/ecrans/ordinateur-151-rappels-et-notifications.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-151`
- S'ouvre : Rappels et notifications
- Commandes : Interrupteurs enregistrés tout de suite ; « M'envoyer un e-mail d'essai » → message court

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Rappels et notifications</h1>
   <button class="soft">M'envoyer un e-mail d'essai</button></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappels par e-mail</b><span class="mut" style="font-size: 12px">Contrôle technique, assurance, entretien, permis</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Quand prévenir</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <div style="display: flex; align-items: center; gap: 6px; min-width: 0; "><span class="pil k-n">30 jours avant</span><span class="pil k-n">15 jours avant</span><span class="pil k-n">3 jours avant</span>
       <button aria-label="Ajouter un délai" class="soft" style="width: 30px; padding: 0; display: flex; align-items: center; justify-content: center"><dessin nom="plus" taille="14" trait="2.6"/></button></div></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Heure d'envoi</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">7:30<dessin nom="chevron-bas" taille="15" trait="2.2"/></button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Relancer chaque lundi</b><span class="mut" style="font-size: 12px">Tant qu'une échéance dépassée n'est pas régularisée</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappel la veille d'un rendez-vous</b><span class="mut" style="font-size: 12px">Quand un rendez-vous a été pris pour l'échéance</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Qui reçoit les rappels</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 42px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Les gestionnaires</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Hamdi, Claire</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Le conducteur concerné</b><span class="mut" style="font-size: 12px">Pour son permis, sa visite médicale et son véhicule</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Une adresse en plus</b><span class="mut" style="font-size: 12px">compta@transports-martin.fr</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Modifier</button></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Notifications</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 42px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture envoyée par un conducteur</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 42px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Anomalie signalée</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 42px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Kilométrage non saisi depuis 3 jours</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 152 · Types d'échéances

- Capture : `docs/maquettes/macos/ecrans/ordinateur-152-types-d-echeances.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-152`
- S'ouvre : Types d'échéances
- Commandes : « Ajouter un type » → 272

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Types d'échéances</h1>
   <button class="go">Ajouter un type</button></div>
  <p style="color: #3B3E45; line-height: 1.45; ">La fréquence propose la prochaine échéance quand vous en marquez une comme faite. Un type désactivé disparaît du calendrier et des rappels.</p>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Véhicules</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique</b><span class="mut" style="font-size: 12px">Obligatoire, le véhicule ne doit pas circuler sans</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Tous les 2 ans<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance</b><span class="mut" style="font-size: 12px">Renouvellement du contrat</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Tous les ans<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Entretien</b><span class="mut" style="font-size: 12px">Vidange, révision : selon la date ou le kilométrage</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">30 000 km ou 1 an<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Pneus</b><span class="mut" style="font-size: 12px">Montage été et hiver</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Deux fois par an<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Équipements</b><span class="mut" style="font-size: 12px">Extincteur, trousse de secours, chronotachygraphe</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Tous les ans<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Conducteurs</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis et visites</b><span class="mut" style="font-size: 12px">Visite médicale, FCO, carte conducteur</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Selon le document<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Vos types</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Lavage intérieur</b><span class="mut" style="font-size: 12px">Ajouté par Hamdi</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Tous les 3 mois<dessin nom="chevron-bas" taille="15" trait="2.2"/></button><span role="switch" aria-checked="false" style="width: 46px; height: 28px; border-radius: 14px; background: #C9CDD6; padding: 3px; flex: none; display: flex; justify-content: flex-start"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 153 · Catégories de dépenses

- Capture : `docs/maquettes/macos/ecrans/ordinateur-153-categories-de-depenses.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-153`
- S'ouvre : Catégories de dépenses
- Commandes : « Ajouter une catégorie » → 273 ; « Renommer » → 273 prérempli, bouton « Enregistrer » ; ✕ : alerte de suppression (modèle 113)

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Catégories de dépenses</h1>
   <button class="go">Ajouter une catégorie</button></div>
  <p style="color: #3B3E45; line-height: 1.45; ">Les quatre catégories du graphique ne se suppriment pas. Les vôtres sont regroupées sous « Autre » dans le graphique et détaillées dans l'export.</p>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Catégories du graphique</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carburant</b><span class="mut" style="font-size: 12px">Pleins, AdBlue, recharge électrique</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Fixe</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance</b><span class="mut" style="font-size: 12px">Contrats et franchises</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Fixe</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Entretien</b><span class="mut" style="font-size: 12px">Vidange, révision, pneus, contrôle technique</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Fixe</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Réparations</b><span class="mut" style="font-size: 12px">Pannes, carrosserie, pare-brise</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Fixe</span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Vos catégories, dans « Autre »</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Péages et parking</b><span class="mut" style="font-size: 12px">Ajoutée par Hamdi · 14 dépenses</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Renommer</button>
      <button aria-label="Supprimer" class="mut" style="display: flex"><dessin nom="croix" taille="15" trait="2.4"/></button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Lavage</b><span class="mut" style="font-size: 12px">Ajoutée par Hamdi · 3 dépenses</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Renommer</button>
      <button aria-label="Supprimer" class="mut" style="display: flex"><dessin nom="croix" taille="15" trait="2.4"/></button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 154 · Lecture des factures

- Capture : `docs/maquettes/macos/ecrans/ordinateur-154-lecture-des-factures.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-154`
- S'ouvre : Lecture des factures
- Commandes : Interrupteur et menu enregistrés tout de suite

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Lecture des factures</h1></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Lire automatiquement les factures</b><span class="mut" style="font-size: 12px">Fournisseur, date, montant, TVA, litres et plaque sont remplis pour vous</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Toujours vérifier avant d'enregistrer</b><span class="mut" style="font-size: 12px">Une facture lue attend votre validation dans « Factures à vérifier »</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Toujours</span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Véhicule proposé</b><span class="mut" style="font-size: 12px">D'après la plaque sur la facture, sinon le véhicule du conducteur</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">Automatique<dessin nom="chevron-bas" taille="15" trait="2.2"/></button></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Confidentialité</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Lue par des services d'IA gratuits</b><span class="mut" style="font-size: 12px">Certains de ces services peuvent conserver ou réutiliser les données selon leurs conditions.</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Photos conservées</b><span class="mut" style="font-size: 12px">Tant que la dépense existe. La localisation est retirée des photos.</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Formats</b><span class="mut" style="font-size: 12px">10 Mo maximum. Une facture par photo ; un PDF de plusieurs pages est lu en entier.</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">JPG, PNG, HEIC, PDF</span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 155 · Application conducteur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-155-application-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-155`
- S'ouvre : Application conducteur
- Commandes : « Copier le lien » et « Envoyer » → message court

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Application conducteur</h1></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 18px; display: flex; gap: 18px; align-items: center"><span class="app a-pf" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="logo-volant"/></span>
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15px">Lien d'installation</b>
    <div class="mut">Le conducteur ouvre ce lien sur son téléphone, se connecte, puis ajoute Prime Fleet à son écran d'accueil. Aucune application à télécharger.</div></div>
   <button class="go">Copier le lien</button></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Installée par 6 conducteurs sur 9</b><span class="mut" style="font-size: 12px">Envoyer le lien aux 3 autres par e-mail</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Envoyer</button></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Ce que les conducteurs peuvent faire</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Saisir le kilométrage</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Ajouter un plein</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Envoyer une facture</b><span class="mut" style="font-size: 12px">Toujours vérifiée par un gestionnaire avant de compter dans les coûts</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 44px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Signaler une anomalie</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Kilométrage</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappeler au conducteur de saisir son kilométrage</b><span class="mut" style="font-size: 12px">Par e-mail, après 3 jours sans saisie</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Relevé à vérifier au-delà de</b><span class="mut" style="font-size: 12px">Un relevé inférieur au précédent est toujours à vérifier</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft" style="display: flex; align-items: center; gap: 8px">1 500 km d'un coup<dessin nom="chevron-bas" taille="15" trait="2.2"/></button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 156 · Amendes et sinistres

- Capture : `docs/maquettes/macos/ecrans/ordinateur-156-amendes-et-sinistres.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-156`
- S'ouvre : Amendes et sinistres
- Commandes : « Enregistrer » pour les champs de l'assureur

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Amendes et sinistres</h1>
   <button class="go">Enregistrer</button></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappeler les amendes à désigner</b><span class="mut" style="font-size: 12px">Aux gestionnaires, 30 puis 10 jours avant la fin du délai de 45 jours</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappeler les sinistres à déclarer</b><span class="mut" style="font-size: 12px">Le lendemain s'il n'est pas encore déclaré à l'assureur</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Prévenir le conducteur désigné</b><span class="mut" style="font-size: 12px">Dans son application et par e-mail</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Assureur de la flotte</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 16px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">Assureur
      <input value="AXA Entreprises"></label>
     <label class="fl">N° de contrat
      <input value="FL-88213"></label></div>
    <div style="display: grid; grid-template-columns: 1fr 1.3fr .8fr; gap: 12px; ">
     <label class="fl">Téléphone sinistres
      <input value="01 55 92 00 00"></label>
     <label class="fl">E-mail sinistres
      <input value="sinistres@axa-entreprises.fr"></label>
     <label class="fl">Franchise habituelle
      <input value="300 €"></label></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Lecture des avis</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Lire les avis de contravention automatiquement</b><span class="mut" style="font-size: 12px">Avec les mêmes services que les factures</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 157 · Sécurité

- Capture : `docs/maquettes/macos/ecrans/ordinateur-157-securite.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-157`
- S'ouvre : Sécurité
- Commandes : « Se déconnecter » → 028

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Sécurité</h1></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Votre compte</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #16171A; width: 38px; height: 38px; font-size: 13px">HS</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Hamdi Souissi</b><span class="mut" style="font-size: 12px">hamdi@transports-martin.fr</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut" style="font-weight: 500">Gestionnaire</span></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Session</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Se déconnecter</b><span class="mut" style="font-size: 12px">Fermer la session sur cet appareil</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="b d" style="height: 36px; border-radius: 18px; font-size: 13.5px; padding: 0 16px">Se déconnecter</button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 158 · Abonnement, essai

- Capture : `docs/maquettes/macos/ecrans/ordinateur-158-abonnement-essai.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-158`
- S'ouvre : Abonnement pendant l'essai
- Commandes : Choix d'un forfait → 159

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Abonnement</h1></div>
  <div style="border-radius: 22px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 20px 22px; display: flex; align-items: center; gap: 20px">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 18px">Essai gratuit</b><span style="color: #C5C8CF">Jusqu'au mardi 29 décembre</span></div>
   <div style="text-align: right"><span class="big" style="font-size: 34px">9</span><span style="color: #C5C8CF; margin-left: 7px">jours restants</span></div></div>
  <div style="display: flex; align-items: center; gap: 12px"><b style="font-weight: 650; font-size: 16px; flex: 1">Choisir un forfait</b><span class="cap seg">
    <button aria-pressed="true">Mensuel</button>
    <button aria-pressed="false">Annuel, 2 mois offerts</button></span></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 20px 18px; text-align: left; "><span style="display: flex; justify-content: space-between; align-items: center"><b style="font-weight: 650; font-size: 14px">Jusqu'à 5 véhicules</b><span class="ck"></span></span><span class="big" style="display: block; font-size: 38px; font-weight: 700; margin: 16px 0 5px">29 €</span><span class="mut">HT par mois</span><span style="display: block; margin-top: 13px; font-weight: 600; min-height: 18px" class="grn"></span></button>
   <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 20px 18px; text-align: left; box-shadow: 0 0 0 2.5px #16171A, 0 10px 26px rgba(14,28,56,.14)"><span style="display: flex; justify-content: space-between; align-items: center"><b style="font-weight: 650; font-size: 14px">Jusqu'à 15 véhicules</b><span class="ck k"><dessin nom="coche" taille="14" trait="3"/></span></span><span class="big" style="display: block; font-size: 38px; font-weight: 700; margin: 16px 0 5px">59 €</span><span class="mut">HT par mois</span><span style="display: block; margin-top: 13px; font-weight: 600; min-height: 18px" class="grn">Votre flotte : 12 véhicules</span></button>
   <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 20px 18px; text-align: left; "><span style="display: flex; justify-content: space-between; align-items: center"><b style="font-weight: 650; font-size: 14px">Jusqu'à 30 véhicules</b><span class="ck"></span></span><span class="big" style="display: block; font-size: 38px; font-weight: 700; margin: 16px 0 5px">99 €</span><span class="mut">HT par mois</span><span style="display: block; margin-top: 13px; font-weight: 600; min-height: 18px" class="grn"></span></button></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Plus de 30 véhicules</b><span class="mut" style="font-size: 12px">Sur devis</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Nous contacter</button></span></div></div></div>
  <div class="mut">Toutes les fonctions dans chaque forfait : échéances, coûts, lecture des factures, application conducteur, sinistres et amendes. Prix hors taxes.</div>
  <div style="margin-top: auto; margin-bottom: 22px; display: flex; align-items: center; gap: 14px">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Jusqu'à 15 véhicules, mensuel</b>
    <div class="mut">59 € HT, soit 70,80 € TTC par mois. Sans engagement.</div></div>
   <button class="b k">Choisir ce forfait</button></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 159 · Récapitulatif

- Capture : `docs/maquettes/macos/ecrans/ordinateur-159-recapitulatif.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-159`
- S'ouvre : « Choisir ce forfait »
- Commandes : « Continuer vers le paiement » → page Stripe

```html
<ecran-derriere numero="158" nom="Abonnement, essai"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Récapitulatif avant paiement" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Récapitulatif</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Forfait jusqu'à 15 véhicules, mensuel, sans engagement</div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 1fr 270px; gap: 20px">
   <div style="display: flex; flex-direction: column; gap: 13px; min-width: 0; ">
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">Raison sociale
      <input value="Transports Martin SAS"></label>
     <label class="fl">SIRET
      <input value="812 345 678 00021"></label></div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
     <label class="fl">N° de TVA
      <input value="FR 42 812345678"></label>
     <label class="fl">E-mail pour les factures
      <input value="compta@transports-martin.fr"></label></div>
    <label class="fl">Adresse de facturation
     <input value="18 avenue Jean Jaurès, 93000 Bobigny"></label></div>
   <div style="border-radius: 20px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 18px 20px; display: flex; flex-direction: column; gap: 11px">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="flex: 1; color: #C5C8CF">Forfait mensuel</span><b style="font-weight: 650; ">59,00 € HT</b></div>
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="flex: 1; color: #C5C8CF">TVA 20 %</span><b style="font-weight: 650; ">11,80 €</b></div>
    <div style="height: 1px; background: rgba(255,255,255,.16)"></div><span style="color: #C5C8CF">Total par mois</span><span class="big" style="font-size: 32px; font-weight: 700">70,80 €</span><span style="color: #C5C8CF">TTC</span></div></div>
  <div class="mut">Premier prélèvement le 29 décembre, à la fin de l'essai.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Continuer vers le paiement</button></div></section>
```

## 160 · Forfait activé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-160-forfait-active.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-160`
- S'ouvre : Retour de Stripe après paiement
- Commandes : « Continuer » → 161

```html
<ecran-derriere numero="158" nom="Abonnement, essai"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Votre forfait est actif" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 430px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-valide"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Votre forfait est actif</h2>
 <p style="margin-bottom: 8px">Jusqu'à 15 véhicules, 59 € HT par mois. Le premier prélèvement aura lieu le 29 décembre, à la fin de l'essai.</p>
 <p style="margin-bottom: 8px">La facture sera envoyée à compta@transports-martin.fr.</p>
 <div style="display: grid; grid-template-columns: repeat(1, 1fr); gap: 10px; margin-top: 16px">
  <button class="b k">Continuer</button></div></section>
```

## 161 · Abonnement actif

- Capture : `docs/maquettes/macos/ecrans/ordinateur-161-abonnement-actif.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-161`
- S'ouvre : Abonnement actif
- Commandes : Changer → grille de 158 ; résilier → 164 ; PDF : télécharge ; « Modifier » (paiement) → portail Stripe

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Abonnement</h1></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 20px 22px">
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; ">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 18px">Forfait jusqu'à 15 véhicules</b>
     <div class="mut">59 € HT par mois</div></div><span class="pil k-g">Actif</span></div>
   <div style="height: 14px"></div>
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; ">
    <div style="flex: 1; height: 9px; border-radius: 5px; background: #E3E8EF">
     <div style="height: 9px; width: 80%; border-radius: 5px; background: #16171A"></div></div><b style="font-weight: 650; ">12 véhicules sur 15</b></div></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Prochain prélèvement</b><span class="mut" style="font-size: 12px">Mardi 29 décembre</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">70,80 € TTC</span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Moyen de paiement</b><span class="mut" style="font-size: 12px">Prélèvement SEPA · FR76 •••• 4521</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="lk">Modifier</button></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Factures</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0412</b><span class="mut" style="font-size: 12px">29 nov. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
      <button class="lk">PDF</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0378</b><span class="mut" style="font-size: 12px">29 oct. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
      <button class="lk">PDF</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0301</b><span class="mut" style="font-size: 12px">29 sept. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>35,80 €</span>
      <button class="lk">PDF</button></span></div></div></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Changer de forfait</b><span class="mut" style="font-size: 12px">Le changement compte au prorata, dès aujourd'hui</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Changer</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Passer en annuel</b><span class="mut" style="font-size: 12px">2 mois offerts : 590 € HT par an</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Passer en annuel</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Résilier l'abonnement</b><span class="mut" style="font-size: 12px">Effet à la fin du mois payé</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft red">Résilier</button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 162 · Paiement refusé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-162-paiement-refuse.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-162`
- S'ouvre : Prélèvement refusé
- Commandes : → portail Stripe ; « Réessayer »

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 200px; top: 44px; width: 1040px; height: 744px">
 <aside class="glass" style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 264px; border-radius: 18px; background: linear-gradient(170deg,#E9F0F9,#DCE7F5); padding: 17px 10px 10px; display: flex; flex-direction: column">
  <feux/>
  <label class="cap" style="padding: 0 12px; gap: 8px; color: #5A5C63"><dessin nom="loupe" taille="15" trait="2"/>
   <input aria-label="Rechercher un réglage" placeholder="Rechercher" style="border: 0; background: none; outline: none; width: 100%"></label>
  <div style="display: flex; align-items: center; gap: 11px; padding: 14px 8px 12px"><span class="av" style="background: #16171A; width: 40px; height: 40px; font-size: 14px">TM</span><span><b style="font-weight: 650; display: block; font-size: 14px">Transports Martin</b><span class="mut">Hamdi, gestionnaire</span></span></div>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-reg" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-entreprise"/></span>Entreprise</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-conducteurs"/></span>Utilisateurs</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cloche"/></span>Rappels et notifications</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-ech" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-echeances"/></span>Types d'échéances</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-cou" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-couts"/></span>Catégories de dépenses</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-fac" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-factures"/></span>Lecture des factures</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-veh" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-telephone-app"/></span>Application conducteur</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-sin" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="app-sinistres"/></span>Amendes et sinistres</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 650; background: rgba(255,255,255,.86)"><span class="app sm a-con" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-carte"/></span>Abonnement</button>
  <button style="height: 40px; width: 100%; border-radius: 13px; padding: 0 9px; display: flex; align-items: center; gap: 11px; text-align: left; font-size: 13.5px; font-weight: 500; background: transparent"><span class="app sm a-log" style="width: 26px; height: 26px; border-radius: 8px"><dessin nom="ico-cadenas"/></span>Sécurité</button></aside>
 <div style="position: absolute; left: 284px; right: 0; top: 0; bottom: 0; padding: 20px 28px 0; display: flex; flex-direction: column; gap: 14px; background: #F6F7FA; border-left: 1px solid rgba(12,20,40,.06)">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 10px">
   <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; flex: 1">Abonnement</h1></div>
  <div style="border-radius: 22px; background: #FCE9EA; padding: 18px 20px; display: flex; gap: 14px"><span class="red" style="display: flex"><dessin nom="attention" taille="24" trait="2"/></span>
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Le prélèvement du 29 décembre a été refusé</b>
    <p style="color: #3B3E45; line-height: 1.45; margin: 4px 0 13px">Mettez à jour votre moyen de paiement avant le 5 janvier. Après, l'espace passe en lecture seule ; aucune donnée n'est perdue.</p>
    <div style="display: flex; align-items: center; gap: 9px; min-width: 0; ">
     <button class="go">Mettre à jour le paiement</button>
     <button class="soft" style="height: 36px; border-radius: 18px; background: #fff">Réessayer le prélèvement</button></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 20px 22px">
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; ">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 18px">Forfait jusqu'à 15 véhicules</b>
     <div class="mut">59 € HT par mois</div></div><span class="pil k-a">Paiement en attente</span></div>
   <div style="height: 14px"></div>
   <div style="display: flex; align-items: center; gap: 12px; min-width: 0; ">
    <div style="flex: 1; height: 9px; border-radius: 5px; background: #E3E8EF">
     <div style="height: 9px; width: 80%; border-radius: 5px; background: #16171A"></div></div><b style="font-weight: 650; ">12 véhicules sur 15</b></div></div>
  <div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Moyen de paiement</b><span class="mut" style="font-size: 12px">Prélèvement SEPA · FR76 •••• 4521</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="red">Refusé</span>
      <button class="lk">Modifier</button></span></div></div></div>
  <div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; padding: 0 4px 7px">Factures</h2>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0455</b><span class="mut" style="font-size: 12px">29 déc. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="pil k-r">Impayée</span><span>70,80 €</span>
      <button class="lk">PDF</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0412</b><span class="mut" style="font-size: 12px">29 nov. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
      <button class="lk">PDF</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 46px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture PF-2026-0378</b><span class="mut" style="font-size: 12px">29 oct. 2026</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span>70,80 €</span>
      <button class="lk">PDF</button></span></div></div></div></div></section>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Coûts · Factures, 3 à vérifier (3) · Sinistres et amendes · | · Réglages [actif]"/>
```

## 163 · Forfait supérieur

- Capture : `docs/maquettes/macos/ecrans/ordinateur-163-forfait-superieur.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-163`
- S'ouvre : Ajout ou restauration qui dépasse le forfait
- Commandes : Confirmer change le forfait puis ajoute

```html
<ecran-derriere numero="002" nom="Véhicules"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Passer au forfait 30 véhicules ?" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 500px"><span class="app a-con" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-carte"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Passer au forfait 30 véhicules ?</h2>
 <p style="margin-bottom: 8px">Le Renault Trafic serait votre 16e véhicule. Votre forfait actuel en compte 15.</p>
 <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px; margin: 6px 0 4px">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Nouveau forfait<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">99 € HT par mois</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Ce mois-ci, au prorata<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">+ 13,33 € HT</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Puis chaque mois<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">118,80 € TTC</b></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Ne pas ajouter</button>
  <button class="b k">Passer au forfait et ajouter</button></div></section>
```

## 164 · Résilier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-164-resilier.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-164`
- S'ouvre : « Résilier »
- Commandes : Le bouton noir garde l'abonnement

```html
<ecran-derriere numero="161" nom="Abonnement actif"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Résilier l'abonnement" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 620px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Résilier l'abonnement</h1></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <p style="color: #3B3E45; line-height: 1.45; font-size: 14px">Votre forfait reste actif jusqu'au 28 janvier 2027, fin du mois payé. Ensuite l'espace passe en lecture seule, puis les données sont supprimées 90 jours plus tard.</p>
  <div>
   <div class="fl" style="margin-bottom: 7px">Pourquoi partez-vous ? (facultatif)</div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 14px">
    <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Trop cher</button>
    <hr class="hr">
    <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Pas assez utilisé</button>
    <hr class="hr">
    <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Il manque une fonction</button>
    <hr class="hr">
    <button style="height: 46px; width: 100%; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 550"><span class="ck"></span>Autre</button></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Exporter mes données</b>
    <div class="mut">Véhicules, conducteurs, échéances, coûts et documents (ZIP)</div></div>
   <button class="soft">Exporter</button></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b" style="color: #A80F1C">Résilier au 28 janvier</button>
  <button class="b k">Garder mon abonnement</button></div></section>
```

## 165 · Réglages

- Capture : `docs/maquettes/macos/ecrans/mobile-165-reglages.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-165`
- S'ouvre : 281, Réglages
- Commandes : Chaque ligne → 166 à 177

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Réglages</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 66px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="av" style="background: #16171A; width: 46px; height: 46px; font-size: 16px">TM</span>
     <div><b style="font-weight: 650; display: block; font-size: 17px">Transports Martin</b>
      <div class="mut" style="font-size: 13.5px">Hamdi, gestionnaire</div></div></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 3px 16px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-reg" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-entreprise"/></span><span>Entreprise</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-veh" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-conducteurs"/></span><span>Utilisateurs</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-ech" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-cloche"/></span><span>Rappels et notifications</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-ech" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-echeances"/></span><span>Types d'échéances</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-cou" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-couts"/></span><span>Catégories de dépenses</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-fac" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-factures"/></span><span>Lecture des factures</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-veh" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-telephone-app"/></span><span>Application conducteur</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-sin" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-sinistres"/></span><span>Amendes et sinistres</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-con" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-carte"/></span><span>Abonnement</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr" style="margin-left: 44px">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><span class="app sm a-log" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-cadenas"/></span><span>Sécurité</span></div></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 166 · Entreprise

- Capture : `docs/maquettes/macos/ecrans/mobile-166-entreprise.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-166`
- S'ouvre : Entreprise
- Commandes : Ligne → 289 (une feuille par champ)

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Entreprise</h1></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Identité</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Nom affiché</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Transports Martin</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Fuseau horaire</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Europe/Paris</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Facturation</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Raison sociale</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Transports Martin SAS</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">SIRET</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">812 345 678 00021</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">N° de TVA</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">FR 42 812345678</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 58px"><span style="flex: 1; min-width: 0">Adresse<span class="mut" style="display: block; font-size: 13px">18 avenue Jean Jaurès, 93000 Bobigny</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 58px"><span style="flex: 1; min-width: 0">E-mail pour les factures<span class="mut" style="display: block; font-size: 13px">compta@transports-martin.fr</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 167 · Utilisateurs

- Capture : `docs/maquettes/macos/ecrans/mobile-167-utilisateurs.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-167`
- S'ouvre : Utilisateurs
- Commandes : Lecture seule

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Utilisateurs</h1></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Gestionnaires</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #16171A; width: 42px; height: 42px; font-size: 15px">HS</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Hamdi Souissi</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">hamdi@transports-martin.fr</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Actif</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #0E7F9A; width: 42px; height: 42px; font-size: 15px">CM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Claire Moreau</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">claire@transports-martin.fr</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Actif</b></div></div></div>
 <p style="font-size: 13px; padding: 0 6px; color: #24344C">Les conducteurs se gèrent dans la page Conducteurs.</p></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 168 · Rappels

- Capture : `docs/maquettes/macos/ecrans/mobile-168-rappels.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-168`
- S'ouvre : Rappels
- Commandes : Comme 151

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Rappels et notifications</h1></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Rappels par e-mail</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Quand prévenir</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">30, 15, 3 j</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Heure d'envoi</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">7:30</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Relancer chaque lundi</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Rappel la veille d'un rendez-vous</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Qui reçoit les rappels</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Les gestionnaires</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Hamdi, Claire</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Le conducteur concerné</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">Une adresse en plus<span class="mut" style="display: block; font-size: 13px">compta@transports-martin.fr</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">M'envoyer un e-mail d'essai</button></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 169 · Types d'échéances

- Capture : `docs/maquettes/macos/ecrans/mobile-169-types-d-echeances.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-169`
- S'ouvre : Types d'échéances
- Commandes : Comme 152

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Types d'échéances</h1></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Véhicules</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Contrôle technique</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">2 ans</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Assurance</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 an</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Entretien</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">30 000 km</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Pneus</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">2 fois par an</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Équipements</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 an</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Conducteurs</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Permis et visites</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Selon le document</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Vos types</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 45px"><span style="flex: 1; min-width: 0">Lavage intérieur</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Désactivé</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter un type</button></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 170 · Catégories

- Capture : `docs/maquettes/macos/ecrans/mobile-170-categories.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-170`
- S'ouvre : Catégories
- Commandes : Comme 153

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Catégories de dépenses</h1></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #23262C; flex: none"></span><span style="flex: 1; min-width: 0">Carburant</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Fixe</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #A9B4C4; flex: none"></span><span style="flex: 1; min-width: 0">Assurance</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Fixe</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #7A70E8; flex: none"></span><span style="flex: 1; min-width: 0">Entretien</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Fixe</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="width: 9px; height: 9px; border-radius: 50%; background: #E0303C; flex: none"></span><span style="flex: 1; min-width: 0">Réparations</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">Fixe</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Vos catégories, dans « Autre »</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Péages et parking</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">14 dépenses</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Lavage</span><b class="mut" style="font-weight: 600; white-space: nowrap; text-align: right">3 dépenses</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Ajouter une catégorie</button></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 171 · Lecture des factures

- Capture : `docs/maquettes/macos/ecrans/mobile-171-lecture-des-factures.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-171`
- S'ouvre : Lecture des factures
- Commandes : Comme 154

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Lecture des factures</h1></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 76px"><span style="flex: 1; min-width: 0">Lire automatiquement<span class="mut" style="display: block; font-size: 13px">Fournisseur, date, montant, TVA, litres et plaque</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Véhicule proposé</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Automatique</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Confidentialité</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 76px"><span style="flex: 1; min-width: 0">Lue par des services d'IA gratuits<span class="mut" style="display: block; font-size: 13px">Certains peuvent conserver ou réutiliser les données selon leurs conditions.</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 60px"><span style="flex: 1; min-width: 0">Photos conservées<span class="mut" style="display: block; font-size: 13px">Tant que la dépense existe, sans localisation.</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b></div></div></div>
 <p style="font-size: 13px; text-align: center; color: #24344C">JPG, PNG, HEIC ou PDF, 10 Mo maximum</p></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 172 · Application conducteur

- Capture : `docs/maquettes/macos/ecrans/mobile-172-application-conducteur.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-172`
- S'ouvre : Application conducteur
- Commandes : « Partager le lien » : partage du téléphone

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Application conducteur</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px">
  <div style="display: flex; align-items: center; gap: 14px; min-width: 0; "><span class="app a-pf" style="width: 54px; height: 54px; border-radius: 16px"><dessin nom="logo-volant"/></span>
   <div><b style="font-weight: 650; display: block; font-size: 16px">Lien d'installation</b>
    <div class="mut" style="font-size: 13.5px">À ouvrir sur le téléphone du conducteur. Installée par 6 sur 9.</div></div></div>
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; margin-top: 14px">Partager le lien</button></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Les conducteurs peuvent</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Saisir le kilométrage</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Ajouter un plein</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Envoyer une facture</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Signaler une anomalie</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Kilométrage</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Rappel après 3 jours sans saisie</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">À vérifier au-delà de</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 500 km</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 173 · Amendes et sinistres

- Capture : `docs/maquettes/macos/ecrans/mobile-173-amendes-et-sinistres.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-173`
- S'ouvre : Amendes et sinistres
- Commandes : Comme 156

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amendes et sinistres</h1></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Rappeler les amendes à désigner</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Rappeler les sinistres à déclarer</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Prévenir le conducteur désigné</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Assureur de la flotte</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Assureur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">AXA Entreprises</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Contrat</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">FL-88213</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Téléphone</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">01 55 92 00 00</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">E-mail</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">sinistres@axa-…</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Franchise</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">300 €</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Lire les avis automatiquement</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div></div></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 174 · Sécurité

- Capture : `docs/maquettes/macos/ecrans/mobile-174-securite.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-174`
- S'ouvre : Sécurité
- Commandes : Comme 157

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Sécurité</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 4px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #16171A; width: 46px; height: 46px; font-size: 16px">HS</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Hamdi Souissi</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">hamdi@transports-martin.fr</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; color: #A80F1C">Se déconnecter</button></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```

## 175 · Choisir un forfait

- Capture : `docs/maquettes/macos/ecrans/mobile-175-choisir-un-forfait.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-175`
- S'ouvre : Abonnement pendant l'essai
- Commandes : → 176

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Abonnement</h1>
   <div class="mut" style="font-size: 12.5px">Essai gratuit jusqu'au 29 déc.</div></div></div>
 <div>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Mensuel</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Annuel, 2 mois offerts</button></span></div></div>
 <div style="display: flex; flex-direction: column; gap: 10px; flex: none">
  <button class="wd" style="border-radius: 24px; background: rgba(255,255,255,.95); padding: 15px 18px; flex-direction: row; align-items: center; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Jusqu'à 5 véhicules</b><span class="mut" style="font-size: 13.5px; font-weight: 400">HT par mois</span></span><span class="big" style="font-size: 27px; font-weight: 700">29 €</span></button>
  <button class="wd" style="border-radius: 24px; background: rgba(255,255,255,.95); padding: 15px 18px; flex-direction: row; align-items: center; box-shadow: 0 0 0 2.5px #16171A, 0 12px 28px rgba(14,28,56,.2)"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Jusqu'à 15 véhicules</b><span class="grn" style="font-size: 13.5px; font-weight: 600">Votre flotte : 12 véhicules</span></span><span class="big" style="font-size: 27px; font-weight: 700">59 €</span></button>
  <button class="wd" style="border-radius: 24px; background: rgba(255,255,255,.95); padding: 15px 18px; flex-direction: row; align-items: center; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Jusqu'à 30 véhicules</b><span class="mut" style="font-size: 13.5px; font-weight: 400">HT par mois</span></span><span class="big" style="font-size: 27px; font-weight: 700">99 €</span></button>
  <button class="wd" style="border-radius: 24px; background: rgba(255,255,255,.95); padding: 15px 18px; flex-direction: row; align-items: center"><span style="flex: 1"><b style="font-weight: 650; font-size: 16px">Plus de 30 véhicules</b></span><span class="lk">Sur devis</span></button></div>
 <p style="font-size: 13px; text-align: center; color: #24344C">Toutes les fonctions dans chaque forfait. Prix par mois.</p>
 <div style="margin-top: auto">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Choisir · 70,80 € TTC par mois</button></div></div>
```

## 176 · Récapitulatif

- Capture : `docs/maquettes/macos/ecrans/mobile-176-recapitulatif.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-176`
- S'ouvre : « Choisir »
- Commandes : → Stripe

```html
<ecran-derriere numero="175" nom="Choisir un forfait"/>
<div class="dim"></div>
<section role="dialog" aria-label="Récapitulatif" style="position: absolute; left: 0; right: 0; top: 64px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Récapitulatif</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Jusqu'à 15 véhicules, mensuel</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div style="border-radius: 22px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 17px 18px; display: flex; flex-direction: column; gap: 9px; flex: none">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="flex: 1; color: #C5C8CF">Forfait mensuel</span><b style="font-weight: 650; ">59,00 € HT</b></div>
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="flex: 1; color: #C5C8CF">TVA 20 %</span><b style="font-weight: 650; ">11,80 €</b></div>
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="flex: 1; font-weight: 650">Total par mois</span><span class="big" style="font-size: 25px">70,80 €</span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Raison sociale</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Transports Martin SAS</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">SIRET</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">812 345 678 00021</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 58px"><span style="flex: 1; min-width: 0">E-mail<span class="mut" style="display: block; font-size: 13px">compta@transports-martin.fr</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
  <div class="mut" style="font-size: 13.5px; padding: 0 4px">Carte bancaire ou prélèvement SEPA, sur la page sécurisée de Stripe. Premier prélèvement le 29 décembre.</div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Continuer vers le paiement</button></section>
```

## 177 · Abonnement

- Capture : `docs/maquettes/macos/ecrans/mobile-177-abonnement.jpg`
- HTML complet : `docs/maquettes/macos/planches/149-177-reglages-abonnement.html#ecran-177`
- S'ouvre : Abonnement actif
- Commandes : Comme 161

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 13px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Abonnement</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; ">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 18px">Jusqu'à 15 véhicules</b>
    <div class="mut" style="font-size: 14px">59 € HT par mois</div></div><span class="pil k-g">Actif</span></div>
  <div style="height: 13px"></div>
  <div role="progressbar" aria-valuenow="80" style="height: 7px; border-radius: 4px; background: #DDE3EC"><span style="display: block; height: 7px; width: 80%; border-radius: 4px; background: #16171A"></span></div>
  <div class="mut" style="font-size: 13.5px; margin-top: 7px">12 véhicules sur 15</div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Prochain prélèvement</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">29 déc. · 70,80 €</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Paiement</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">SEPA •••• 4521</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Factures</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">PF-2026-0412<span class="mut" style="display: block; font-size: 13px">29 nov.</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">70,80 €</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 54px"><span style="flex: 1; min-width: 0">PF-2026-0378<span class="mut" style="display: block; font-size: 13px">29 oct.</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">70,80 €</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Changer de forfait</button>
 <button class="red" style="font-weight: 600; height: 32px; font-size: 15px">Résilier</button></div>
<dock elements="Accueil · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus [actif]"/>
```
