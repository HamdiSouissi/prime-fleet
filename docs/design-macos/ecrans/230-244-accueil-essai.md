# Écrans 230 à 244 : Accueil et essai

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : accueil.widgets, activite.list, activite.relancer_km, anomalies.*, abonnement.get, abonnement.export.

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
| 230 | Bienvenue, espace vide | Ordinateur | Gestionnaire, aucun véhicule ni conducteur |
| 231 | Premières étapes faites | Ordinateur | Au moins un véhicule et un conducteur, aucune échéance |
| 232 | Accueil au début | Ordinateur | Au moins une échéance ou étapes passées, données encore rares |
| 233 | Vue Activité | Ordinateur | Segment « Activité » de 001 |
| 234 | Anomalie reçue | Ordinateur | Anomalie |
| 235 | Marquer réglée | Ordinateur | « Marquer réglée » |
| 236 | Essai terminé | Ordinateur | Essai terminé sans forfait |
| 237 | Lecture seule | Ordinateur | « Consulter en lecture seule » |
| 238 | Bienvenue | Téléphone | Aucun véhicule (téléphone) |
| 239 | Pendant l'essai | Téléphone | Pendant l'essai (téléphone) |
| 240 | Accueil, suite | Téléphone | Suite de 006 en faisant défiler |
| 241 | Essai terminé | Téléphone | Essai terminé (téléphone) |
| 242 | Activité | Téléphone | « Tout voir » de 240 |
| 243 | Anomalie reçue | Téléphone | Anomalie (téléphone) |
| 244 | Marquer réglée | Téléphone | « Marquer réglée » |

## 230 · Bienvenue, espace vide

- Capture : `docs/maquettes/macos/ecrans/ordinateur-230-bienvenue-espace-vide.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-230`
- S'ouvre : Gestionnaire, aucun véhicule ni conducteur
- Commandes : → 012, 025

```html
<div style="position: absolute; inset: 0">
 <fond/>
 <barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
 <section class="win" style="left: 330px; top: 92px; width: 780px; height: 600px; padding: 20px 34px 0; display: flex; flex-direction: column">
  <feux/>
  <h1 style="font-size: 34px; font-weight: 700; letter-spacing: -.035em; margin-top: 26px">Bienvenue, Hamdi</h1>
  <p style="font-size: 15px; color: #3B3E45; margin: 8px 0 24px">L'espace de Transports Martin est prêt. Trois gestes et plus aucune échéance ne vous échappe.</p>
  <div style="display: flex; flex-direction: column; gap: 13px">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; "><span class="ck k" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; ">1</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Ajoutez votre premier véhicule</b>
     <div class="mut" style="font-size: 13.5px">Plaque, modèle, kilométrage : une minute.</div></div>
    <button class="go">Ajouter un véhicule</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; "><span class="ck k" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; ">2</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Ajoutez vos conducteurs</b>
     <div class="mut" style="font-size: 13.5px">Chacun reçoit un mot de passe temporaire pour se connecter.</div></div>
    <button class="soft">Ajouter un conducteur</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; background: #F3F5F9"><span class="ck k" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; background: #D5DAE3; color: #4D5058">3</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Renseignez les échéances</b>
     <div class="mut" style="font-size: 13.5px">Contrôle technique, assurance, entretien : les rappels partent tout seuls.</div></div><span class="pil k-n">Après le premier véhicule</span></div></div>
  <div style="margin-top: auto; height: 74px; border-top: 1px solid rgba(12,20,40,.08); display: flex; align-items: center; justify-content: space-between"><span class="mut">0 véhicule · 0 conducteur</span></div></section>
 <dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter · Coûts · Factures, 3 à vérifier · Sinistres et amendes · | · Réglages"/></div>
```

## 231 · Premières étapes faites

- Capture : `docs/maquettes/macos/ecrans/ordinateur-231-premieres-etapes-faites.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-231`
- S'ouvre : Au moins un véhicule et un conducteur, aucune échéance
- Commandes : → 093

```html
<div style="position: absolute; inset: 0">
 <fond/>
 <barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
 <section class="win" style="left: 330px; top: 92px; width: 780px; height: 600px; padding: 20px 34px 0; display: flex; flex-direction: column">
  <feux/>
  <h1 style="font-size: 34px; font-weight: 700; letter-spacing: -.035em; margin-top: 26px">Votre flotte prend forme</h1>
  <p style="font-size: 15px; color: #3B3E45; margin: 8px 0 24px">Il ne manque plus que les échéances pour que rien ne vous échappe.</p>
  <div style="display: flex; flex-direction: column; gap: 13px">
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; "><span class="ck on" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; "><dessin nom="coche" taille="19" trait="3"/></span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Premier véhicule ajouté</b>
     <div class="mut" style="font-size: 13.5px">Renault Master · GE-482-KL</div></div>
    <button class="lk">Voir les véhicules</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; "><span class="ck on" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; "><dessin nom="coche" taille="19" trait="3"/></span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Premier conducteur ajouté</b>
     <div class="mut" style="font-size: 13.5px">Karim B. · mot de passe temporaire remis</div></div>
    <button class="lk">Voir les conducteurs</button></div>
   <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 17px 18px; display: flex; align-items: center; gap: 15px; "><span class="ck k" style="width: 36px; height: 36px; font-weight: 700; font-size: 15px; ">3</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Renseignez les échéances</b>
     <div class="mut" style="font-size: 13.5px">Contrôle technique, assurance, entretien : les rappels partent tout seuls.</div></div>
    <button class="go">Ajouter une échéance</button></div></div>
  <div style="margin-top: auto; height: 74px; border-top: 1px solid rgba(12,20,40,.08); display: flex; align-items: center; justify-content: space-between"><span class="mut">1 véhicule · 1 conducteur</span>
   <button class="soft">Ajouter un véhicule</button></div></section>
 <dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter · Coûts · Factures, 3 à vérifier · Sinistres et amendes · | · Réglages"/></div>
```

## 232 · Accueil au début

- Capture : `docs/maquettes/macos/ecrans/ordinateur-232-accueil-au-debut.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-232`
- S'ouvre : Au moins une échéance ou étapes passées, données encore rares
- Commandes : Widgets vides avec leur phrase ; jamais de chiffre inventé

```html
<div style="position: absolute; inset: 0">
 <fond/>
 <barre-de-menus texte="Prime Fleet Fichier Véhicules Conducteurs Échéances Coûts Aide Transports Martin Sam. 19 déc. 13:02"/>
 <section class="win" style="left: 24px; top: 44px; width: 628px; height: 744px; display: flex; flex-direction: column">
  <div style="height: 60px; flex: none; padding: 0 16px 0 20px; display: flex; align-items: center; gap: 10px">
   <feux/><b style="font-size: 15px; margin-left: 10px; margin-right: auto">Aujourd'hui</b><span class="pil k-b">Essai · 14 jours</span>
   <button class="go">Ajouter</button></div>
  <div style="flex: 1; padding: 10px 28px 0; display: flex; flex-direction: column; gap: 14px; min-height: 0">
   <div>
    <h1 style="font-size: 30px; line-height: 1.12; font-weight: 700; letter-spacing: -.03em">Aucune échéance à traiter cette semaine</h1>
    <div class="mut" style="font-size: 14px; margin-top: 6px">1 véhicule et 1 conducteur suivis. Il reste 3 dates à compléter.</div></div>
   <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; ">
    <div>
     <div class="big " style="font-size: 27px; font-weight: 700">0</div>
     <div class="mut" style="margin-top: 3px">En retard</div></div>
    <div>
     <div class="big " style="font-size: 27px; font-weight: 700">0</div>
     <div class="mut" style="margin-top: 3px">Sous 30 jours</div></div>
    <div>
     <div class="big " style="font-size: 27px; font-weight: 700">0</div>
     <div class="mut" style="margin-top: 3px">Véhicules en atelier</div></div>
    <div>
     <div class="big " style="font-size: 27px; font-weight: 700">0</div>
     <div class="mut" style="margin-top: 3px">Factures à vérifier</div></div></div>
   <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">À compléter</h2>
   <div>
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="app sm a-ech" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique · Renault Master</b><span class="mut" style="font-size: 12px">GE-482-KL · aucune date enregistrée</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Ajouter</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="app sm a-fac" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance · Renault Master</b><span class="mut" style="font-size: 12px">GE-482-KL · aucune date enregistrée</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Ajouter</button></span></div>
    <hr class="hr">
    <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="app sm a-cou" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis · Karim B.</b><span class="mut" style="font-size: 12px">Date de fin de validité non renseignée</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
      <button class="soft">Ajouter</button></span></div></div>
   <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Les rappels partent tout seuls</b>Dès qu'une date est enregistrée, Prime Fleet prévient par e-mail 30, 15 et 3 jours avant.</span></div></div>
  <div style="height: 58px; border-top: 1px solid rgba(12,20,40,.08); margin: 0 28px; display: flex; align-items: center; justify-content: space-between; flex: none"><span class="mut">Rappels envoyés par e-mail 30, 15 et 3 jours avant</span>
   <button class="lk">Voir les échéances</button></div></section>
 <div style="position: absolute; left: 672px; top: 44px; width: 744px; height: 744px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 16px">
  <div class="wd" style="; padding: 15px 17px"><span class="wt blu">Flotte</span><span class="big" style="margin-top: 8px; font-size: 44px">1</span>
   <div class="mut">véhicule</div>
   <div style="margin-top: auto; font-weight: 600"><span style="width: 9px; height: 9px; border-radius: 50%; background: #2FB457; flex: none"></span> 1 en service</div></div>
  <div class="wd" style="; padding: 15px 17px"><span class="wt ">Conducteurs</span><span class="big" style="margin-top: 8px; font-size: 44px">1</span>
   <div class="mut">actif</div>
   <div style="margin-top: auto; display: flex; justify-content: space-between; align-items: center"><span class="av" style="background: #E08500; width: 32px; height: 32px; font-size: 11px">KB</span>
    <button class="soft">Ajouter</button></div></div>
  <div class="wd" style="grid-column: span 2; padding: 15px 17px"><span class="wt grn">Coût réel · décembre</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: 10px; line-height: 1.2">Aucune dépense ce mois-ci</span>
   <div class="mut" style="margin-top: 5px; line-height: 1.4">Photographiez une facture : elle est lue automatiquement et le coût au km se calcule tout seul.</div>
   <div style="margin-top: auto">
    <button class="soft">Ajouter une facture</button></div></div>
  <div class="wd" style="grid-column: span 2; padding: 15px 17px"><span class="wt red">Rendez-vous pris</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: 10px; line-height: 1.2">Aucun rendez-vous pris</span>
   <div class="mut" style="margin-top: 5px; line-height: 1.4">Les rendez-vous enregistrés sur une échéance apparaissent ici.</div></div>
  <div class="wd ink" style="; padding: 15px 17px"><span class="wt ">Kilomètres · déc.</span><span style="font-size: 18px; font-weight: 650; margin-top: 10px; line-height: 1.2">Pas encore de relevé</span><span style="color: #C5C8CF; margin-top: 6px; font-size: 12.5px">Saisis par les conducteurs.</span></div>
  <div class="wd" style="; padding: 15px 17px"><span class="wt amb">Factures à vérifier</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Rien à vérifier</span></div>
  <div class="wd" style="grid-column: span 2; padding: 15px 17px"><span class="wt blu">Activité des conducteurs</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: 10px; line-height: 1.2">Les saisies de vos conducteurs arriveront ici</span>
   <div class="mut" style="margin-top: 5px; line-height: 1.4">Kilométrage, pleins, factures et anomalies, depuis leur téléphone.</div>
   <div style="margin-top: auto">
    <button class="soft">Inviter les conducteurs</button></div></div>
  <div class="wd" style="; padding: 15px 17px"><span class="wt ">Anomalies</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucune anomalie ouverte</span></div>
  <div class="wd" style="; padding: 15px 17px"><span class="wt red">Amendes et sinistres</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Rien à désigner</span></div>
  <div class="wd" style="grid-column: span 2; padding: 15px 17px"><span class="wt ">Kilométrage non saisi</span><span style="font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Tout le monde est à jour</span></div>
  <div class="wd" style="grid-column: span 2; padding: 15px 17px"><span class="wt blu">Abonnement</span>
   <div style="display: flex; align-items: baseline; gap: 7px; margin-top: 7px"><span class="big" style="font-size: 34px">14</span>jours d'essai</div>
   <div class="mut" style="margin-top: 3px">Toutes les fonctions, sans carte bancaire, jusqu'au 3 janvier.</div>
   <div style="margin-top: auto">
    <button class="soft">Choisir un forfait</button></div></div></div>
 <dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter · Coûts · Factures, 3 à vérifier · Sinistres et amendes · | · Réglages"/></div>
```

## 233 · Vue Activité

- Capture : `docs/maquettes/macos/ecrans/ordinateur-233-vue-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-233`
- S'ouvre : Segment « Activité » de 001
- Commandes : « Ouvrir » → 234 ; « Vérifier » → 274 ou 108 ; « Relancer » → message court

```html
<fond/> <barre-de-menus/> (gestionnaire)
<section class="win" style="left: 24px; top: 44px; width: 628px; height: 744px; display: flex; flex-direction: column">
 <div style="height: 60px; flex: none; padding: 0 16px 0 20px; display: flex; align-items: center; gap: 10px">
  <feux/><b style="font-size: 15px; margin-left: 10px; margin-right: auto">Aujourd'hui</b><span class="cap seg">
   <button aria-pressed="false">Échéances</button>
   <button aria-pressed="true">Activité</button></span>
  <button class="go">Ajouter</button></div>
 <div style="flex: 1; padding: 10px 28px 0; display: flex; flex-direction: column; gap: 14px; min-height: 0">
  <div>
   <h1 style="font-size: 30px; line-height: 1.12; font-weight: 700; letter-spacing: -.03em">2 anomalies signalées aujourd'hui</h1>
   <div class="mut" style="font-size: 14px; margin-top: 6px">7 conducteurs sur 9 ont saisi leur kilométrage. 4 factures envoyées cette semaine.</div></div>
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; ">
   <div>
    <div class="big red" style="font-size: 27px; font-weight: 700">2</div>
    <div class="mut" style="margin-top: 3px">Anomalies ouvertes</div></div>
   <div>
    <div class="big amb" style="font-size: 27px; font-weight: 700">4</div>
    <div class="mut" style="margin-top: 3px">À vérifier</div></div>
   <div>
    <div class="big " style="font-size: 27px; font-weight: 700">7 / 9</div>
    <div class="mut" style="margin-top: 3px">Kilométrage du jour</div></div>
   <div>
    <div class="big " style="font-size: 27px; font-weight: 700">12</div>
    <div class="mut" style="margin-top: 3px">Pleins cette semaine</div></div></div>
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">À traiter</h2>
  <div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="app sm a-sin" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Anomalie · Renault Master</b><span class="mut" style="font-size: 12px">Fumée blanche au démarrage · Karim B. · 2 photos · <b class="red" style="font-weight: 650">Ne roule pas</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Ouvrir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="app sm a-sin" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Anomalie · Citroën Jumpy</b><span class="mut" style="font-size: 12px">Voyant pression des pneus · Julien P. · <b class="amb" style="font-weight: 650">À voir vite</b></span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Ouvrir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="app sm a-veh" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Kilométrage · Renault Master</b><span class="mut" style="font-size: 12px">68 402 km, soit 18 018 km de moins que la veille</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Vérifier</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 58px"><span class="app sm a-fac" style="width: 36px; height: 36px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Facture · Total Énergies · 68,40 €</b><span class="mut" style="font-size: 12px">Envoyée par Karim B. · lue automatiquement</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Vérifier</button></span></div></div>
  <h2 style="font-size: 13px; font-weight: 650; color: #545B68; margin-bottom: -10px">Aujourd'hui</h2>
  <div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="av" style="background: #1B8A41; width: 34px; height: 34px; font-size: 12px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Inès D. a saisi son kilométrage</b><span class="mut" style="font-size: 12px">Peugeot Partner · 41 288 km (+212 km)</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">08:12</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="av" style="background: #5346D6; width: 34px; height: 34px; font-size: 12px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Sara M. a ajouté un plein</b><span class="mut" style="font-size: 12px">Ford Transit · 52,30 L · 94,92 €</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="mut">07:58</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="av" style="background: #0E7F9A; width: 34px; height: 34px; font-size: 12px">YK</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Pas de saisie depuis 3 jours</b><span class="mut" style="font-size: 12px">Yanis K. · Renault Trafic</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Relancer</button></span></div></div></div></section>
<p>GRILLE DE WIDGETS ET DOCK : identiques à l'écran 001.</p>
```

## 234 · Anomalie reçue

- Capture : `docs/maquettes/macos/ecrans/ordinateur-234-anomalie-recue.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-234`
- S'ouvre : Anomalie
- Commandes : « Prendre en charge », rendez-vous 011, « Marquer réglée » → 235

```html
<ecran-derriere numero="233" nom="Vue Activité"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Anomalie reçue" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 820px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Anomalie · Citroën Jumpy</h1></div><span class="pil k-a">À voir vite</span></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 250px 1fr; gap: 22px">
   <div style="display: flex; flex-direction: column; gap: 10px; min-width: 0; "><span style="height: 148px; border-radius: 18px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 190px"/></span><span style="height: 148px; border-radius: 18px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 190px"/></span></div>
   <div style="display: flex; flex-direction: column; gap: 13px; min-width: 0; ">
    <p style="color: #3B3E45; line-height: 1.45; font-size: 16px; font-weight: 500; color: #16171A">« Voyant pression des pneus allumé depuis ce matin, le pneu arrière droit paraît dégonflé. »</p>
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Signalée par<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Julien P. · aujourd'hui à 12:10</b></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Véhicule<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap"><plaque texte="HB-730-TZ" hauteur="22"/></b></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Compteur<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">29 640 km</b></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Catégorie<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Voyant</b></div>
     <hr class="hr">
     <div style="display: flex; align-items: center; gap: 9px; height: 38px">Peut rouler ?<b class="amb" style="margin-left: auto; font-weight: 600; white-space: nowrap">À voir vite</b></div></div>
    <label class="fl">Répondre à Julien
     <textarea aria-label="Répondre à Julien" style="height: 60px" placeholder="Par exemple : passe chez Speedy demain matin, c'est réservé."></textarea></label>
    <div class="mut">Julien voit votre réponse et le statut dans son application.</div></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; gap: 10px">
  <button class="b">Marquer réglée</button>
  <button class="b">Prendre rendez-vous</button><span style="flex: 1"></span>
  <button class="b">Fermer</button>
  <button class="b k">Prendre en charge</button></div></section>
```

## 235 · Marquer réglée

- Capture : `docs/maquettes/macos/ecrans/ordinateur-235-marquer-reglee.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-235`
- S'ouvre : « Marquer réglée »
- Commandes : Crée la dépense si un coût est saisi

```html
<ecran-derriere numero="233" nom="Vue Activité"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Marquer l'anomalie réglée" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 680px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Marquer l'anomalie réglée</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Citroën Jumpy · voyant pression des pneus</div></div><plaque texte="HB-730-TZ" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Date
    <button class="sl "><span>Samedi 19 décembre 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
   <label class="fl">Kilométrage (facultatif)
    <input value="29 702 km"></label></div>
  <label class="fl">Ce qui a été fait
   <textarea aria-label="Ce qui a été fait" style="height: 60px">Valve du pneu arrière droit changée, pressions refaites</textarea></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Coût TTC (facultatif)
    <input value="24,90 €"></label>
   <label class="fl">Fournisseur
    <input value="Speedy Bobigny"></label></div>
  <div class="fl">Justificatif (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Glissez la facture : elle est lue et jointe à la dépense.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div>
  <div class="mut" style="margin-top: -6px">Avec un coût, une dépense « Réparations » est ajoutée au Citroën Jumpy.</div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Prévenir Julien</b><span class="mut">Il voit « Réglée » et votre note dans son application</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Marquer réglée</button></div></section>
```

## 236 · Essai terminé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-236-essai-termine.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-236`
- S'ouvre : Essai terminé sans forfait
- Commandes : → 158 ou 237

```html
<ecran-derriere numero="001" nom="Accueil gestionnaire"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Votre essai est terminé" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 520px"><span class="app a-con" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-carte"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Votre essai est terminé</h2>
 <p style="margin-bottom: 8px">Vos 12 véhicules, vos conducteurs et vos documents sont gardés. Choisissez un forfait pour reprendre là où vous en étiez : rappels, saisies des conducteurs et lecture des factures repartent aussitôt.</p>
 <div class="mut" style="margin-top: 6px">Sans forfait, les données sont supprimées le 29 mars 2027. 
  <button class="lk" style="font-size: inherit">Exporter mes données</button></div>
 <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 16px">
  <button class="b ">Consulter en lecture seule</button>
  <button class="b k">Choisir un forfait</button></div></section>
```

## 237 · Lecture seule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-237-lecture-seule.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-237`
- S'ouvre : « Consulter en lecture seule »
- Commandes : Toute action d'écriture ouvre 236

```html
<p>IDENTIQUE À L'ÉCRAN 001, avec deux différences :</p>
<button class="go">Choisir un forfait</button>
<p>à la place du bouton « Ajouter », et dans la barre de menus :</p><span style="position: absolute; left: 50%; top: 3px; transform: translateX(-50%); height: 24px; border-radius: 12px; background: #16171A; color: #fff; display: flex; align-items: center; padding: 0 13px; font-size: 12.5px; font-weight: 600; white-space: nowrap; z-index: 5">Lecture seule</span>
```

## 238 · Bienvenue

- Capture : `docs/maquettes/macos/ecrans/mobile-238-bienvenue.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-238`
- S'ouvre : Aucun véhicule (téléphone)
- Commandes : → 058, 084

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bienvenue</h1><span style="font-weight: 500; color: #24344C">Samedi 19 décembre · Transports Martin</span></div><span class="av" style="background: #16171A; width: 42px; height: 42px; font-size: 15px">H</span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 18px">
  <h2 style="font-size: 22px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15; margin-bottom: 5px">Trois gestes et vos échéances sont suivies</h2>
  <p style="color: #3B3E45; line-height: 1.45; ">Rien n'est encore enregistré : commencez par un véhicule.</p></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Pour démarrer</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="padding: 14px 0; display: flex; gap: 13px; align-items: flex-start"><span class="ck k" style="width: 30px; height: 30px; font-weight: 700; ">1</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Ajoutez votre premier véhicule</b>
     <div class="mut" style="font-size: 14px">Plaque, modèle, kilométrage.</div>
     <div style="margin-top: 11px">
      <button class="go" style="height: 42px; border-radius: 21px; padding: 0 18px; font-size: 15px">Ajouter un véhicule</button></div></div></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="padding: 14px 0; display: flex; gap: 13px; align-items: flex-start"><span class="ck k" style="width: 30px; height: 30px; font-weight: 700; ">2</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Ajoutez vos conducteurs</b>
     <div class="mut" style="font-size: 14px">Mot de passe temporaire pour chacun.</div>
     <div style="margin-top: 11px">
      <button class="soft" style="height: 42px; border-radius: 21px; padding: 0 18px; font-size: 15px">Ajouter un conducteur</button></div></div></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="padding: 14px 0; display: flex; gap: 13px; align-items: flex-start"><span class="ck k" style="width: 30px; height: 30px; font-weight: 700; background: #D5DAE3; color: #4D5058">3</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Renseignez les échéances</b>
     <div class="mut" style="font-size: 14px">Disponible après le premier véhicule.</div></div></div></div></div></div>
<dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter · Plus"/>
```

## 239 · Pendant l'essai

- Capture : `docs/maquettes/macos/ecrans/mobile-239-pendant-l-essai.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-239`
- S'ouvre : Pendant l'essai (téléphone)
- Commandes : « Choisir » → 175

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Aujourd'hui</h1><span style="font-weight: 500; color: #24344C">Samedi 19 décembre</span></div><span class="av" style="background: #16171A; width: 42px; height: 42px; font-size: 15px">H</span></div>
 <button style="border-radius: 24px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 14px 16px 14px 18px; display: flex; align-items: center; gap: 12px; text-align: left; flex: none"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Essai · 9 jours restants</b><span style="color: #C5C8CF; font-size: 14px">Choisissez votre forfait</span></span><span class="cap" style="height: 38px; border-radius: 19px; padding: 0 16px; font-weight: 650; background: #fff; color: #16171A">Choisir</span></button>
 <div style="border-radius: 26px; overflow: hidden; background: rgba(255,255,255,.95); box-shadow: 0 14px 34px rgba(14,28,56,.2); flex: none">
  <div style="height: 112px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; justify-content: center; align-items: flex-end; padding-bottom: 6px"><dessin nom="fourgon" style="width: 200px"/></div>
  <div style="padding: 14px 18px 18px"><span class="red" style="font-weight: 650; font-size: 14px">Dépassé de 2 jours</span>
   <h2 style="font-size: 23px; font-weight: 700; letter-spacing: -.03em; margin: 1px 0 3px">Contrôle technique</h2>
   <div class="mut" style="font-size: 14.5px; margin-bottom: 13px">Renault Master · Karim B.</div>
   <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Prendre rendez-vous</button></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 0 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Assurance</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Peugeot Partner</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">4 jours</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-con" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Vidange</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Citroën Jumpy</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">590 km</b></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 72px">
   <div style="flex: 1"><span class="wt grn" style="font-size: 14px">Coût · déc.</span>
    <div class="big" style="font-size: 24px; font-weight: 700; margin-top: 3px">4 236 €</div></div>
   <div class="mut" style="font-size: 13.5px">0,23 €/km · 12 véhicules</div></div></div></div>
<dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 240 · Accueil, suite

- Capture : `docs/maquettes/macos/ecrans/mobile-240-accueil-suite.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-240`
- S'ouvre : Suite de 006 en faisant défiler
- Commandes : Widgets → 258, 259 et les pages concernées

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; "><span class="wt red" style="font-size: 14px; padding: 11px 0 3px; display: block">Rendez-vous pris · 3 à venir</span>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Pneus · Ford Transit<span class="mut" style="display: block; font-size: 13px">Mar. 22 déc. · Norauto</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">9:00</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Révision · Trafic<span class="mut" style="display: block; font-size: 13px">Lun. 28 déc. · Garage Durand</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">14:00</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Visite médicale · Sara M.<span class="mut" style="display: block; font-size: 13px">Mer. 6 janv.</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">10:30</b></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="wt blu" style="font-size: 14px; flex: 1; padding: 11px 0 3px">Activité des conducteurs</span>
   <button class="lk" style="font-size: 14px">Tout voir</button></div>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Karim B. · facture<span class="mut" style="display: block; font-size: 13px">Total Énergies · 68,40 €</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">4 min</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Anomalie · Jumpy<span class="mut" style="display: block; font-size: 13px">Voyant pression des pneus</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1 h</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Inès D. · kilométrage<span class="mut" style="display: block; font-size: 13px">Partner · 41 288 km</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">8:12</b></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd" style="border-radius: 26px; padding: 14px 16px; min-height: 118px"><span class="wt " style="font-size: 14px; white-space: nowrap">Anomalies</span><span class="big" style="font-size: 30px; margin-top: auto; white-space: nowrap">2<span style="font-size: 14px; font-weight: 500; letter-spacing: 0; opacity: .75"> ouvertes</span></span><span class="mut" style="font-size: 13px; margin-top: 3px; font-weight: 600">Jumpy, Master</span></div>
  <div class="wd" style="border-radius: 26px; padding: 14px 16px; min-height: 118px"><span class="wt red" style="font-size: 14px; white-space: nowrap">Amendes</span><span class="big" style="font-size: 30px; margin-top: auto; white-space: nowrap">2<span style="font-size: 14px; font-weight: 500; letter-spacing: 0; opacity: .75"> à désigner</span></span><span class="amb" style="font-size: 13px; margin-top: 3px; font-weight: 600">Avant le 26 janv.</span></div>
  <div class="wd ink" style="border-radius: 26px; padding: 14px 16px; min-height: 118px"><span class="wt " style="font-size: 14px; white-space: nowrap">Kilomètres · déc.</span><span class="big" style="font-size: 30px; margin-top: auto; white-space: nowrap">18 240<span style="font-size: 14px; font-weight: 500; letter-spacing: 0; opacity: .75"> km</span></span><span class="mut" style="font-size: 13px; margin-top: 3px; font-weight: 600"><span style="color: #6FE093">+6 %</span></span></div>
  <div class="wd" style="border-radius: 26px; padding: 14px 16px; min-height: 118px"><span class="wt amb" style="font-size: 14px; white-space: nowrap">Km non saisi</span><span class="big" style="font-size: 30px; margin-top: auto; white-space: nowrap">2<span style="font-size: 14px; font-weight: 500; letter-spacing: 0; opacity: .75"> conducteurs</span></span><span class="blu" style="font-size: 13px; margin-top: 3px; font-weight: 600">Relancer</span></div></div></div>
<dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 241 · Essai terminé

- Capture : `docs/maquettes/macos/ecrans/mobile-241-essai-termine.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-241`
- S'ouvre : Essai terminé (téléphone)
- Commandes : → 175 ou consultation

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="flex: 1; display: flex; flex-direction: column; justify-content: center">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 28px 22px 26px">
   <div style="display: flex; flex-direction: column; align-items: center; text-align: center"><span class="app a-con" style="width: 72px; height: 72px; border-radius: 22px"><dessin nom="ico-carte"/></span>
    <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 17px 0 7px">Votre essai est terminé</h1>
    <p style="color: #3B3E45; line-height: 1.45; ">Vos véhicules, conducteurs et documents sont gardés. Choisissez un forfait pour tout reprendre.</p></div></div></div>
 <div style="display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Choisir un forfait</button>
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Consulter en lecture seule</button>
  <p style="font-size: 13px; text-align: center; text-wrap: balance; color: #fff">Sans forfait, les données sont supprimées le 29 mars 2027.</p></div></div>
```

## 242 · Activité

- Capture : `docs/maquettes/macos/ecrans/mobile-242-activite.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-242`
- S'ouvre : « Tout voir » de 240
- Commandes : Ligne → 243

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Activité</h1>
   <div class="mut" style="font-size: 12.5px">Samedi 19 décembre</div></div></div>
 <div style="display: flex; gap: 8px; margin: 0 -16px; padding: 0 16px; overflow: hidden; flex: none">
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: #16171A; color: #fff">Tout</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">À traiter 4</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Kilométrage</button>
  <button style="height: 40px; border-radius: 20px; padding: 0 15px; font-size: 14px; font-weight: 600; white-space: nowrap; flex: none; background: rgba(255,255,255,.9); box-shadow: 0 0 0 .5px rgba(8,16,36,.12)">Anomalies</button></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">À traiter</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Renault Master</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Fumée blanche · Karim B.</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Ne roule pas</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Citroën Jumpy</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Voyant pneus · Julien P.</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À voir vite</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">68 402 km · Master</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">18 018 km de moins</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À vérifier</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Aujourd'hui</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #1B8A41; width: 38px; height: 38px; font-size: 13px">ID</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Inès D. · 41 288 km</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Peugeot Partner</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">08:12</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #5346D6; width: 38px; height: 38px; font-size: 13px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara M. · plein 94,92 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ford Transit</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">07:58</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #0E7F9A; width: 38px; height: 38px; font-size: 13px">YK</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Yanis K.</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Pas de saisie depuis 3 jours</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">Relancer</b></div></div></div></div>
<dock elements="Accueil [actif] · Véhicules · Conducteurs · Échéances, 2 à traiter (2) · Plus"/>
```

## 243 · Anomalie reçue

- Capture : `docs/maquettes/macos/ecrans/mobile-243-anomalie-recue.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-243`
- S'ouvre : Anomalie (téléphone)
- Commandes : → 016, 244

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Voyant pneus</h1>
   <div class="mut" style="font-size: 12.5px">Citroën Jumpy · Julien P. · 12:10</div></div></div>
 <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="flex: 1; height: 130px; border-radius: 24px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 144px"/></span><span style="flex: 1; height: 130px; border-radius: 24px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 144px"/></span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px">
  <p style="color: #3B3E45; line-height: 1.45; font-size: 16px; color: #16171A">Voyant pression des pneus allumé depuis ce matin, le pneu arrière droit paraît dégonflé.</p></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Peut rouler ?</span><b class="amb" style="font-weight: 600; white-space: nowrap; text-align: right">À voir vite</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">29 640 km</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Plaque</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><plaque texte="HB-730-TZ" hauteur="24"/></b></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Prendre en charge</button>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Prendre RDV</button>
   <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Marquer réglée</button></div></div></div>
```

## 244 · Marquer réglée

- Capture : `docs/maquettes/macos/ecrans/mobile-244-marquer-reglee.jpg`
- HTML complet : `docs/maquettes/macos/planches/230-244-accueil-essai.html#ecran-244`
- S'ouvre : « Marquer réglée »
- Commandes : Comme 235

```html
<ecran-derriere numero="243" nom="Anomalie reçue"/>
<div class="dim"></div>
<section role="dialog" aria-label="Anomalie réglée" style="position: absolute; left: 0; right: 0; top: 140px; bottom: 0; border-radius: 34px 34px 0 0; background: #F3F5F9; padding: 12px 18px 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15px; box-shadow: 0 -10px 40px rgba(8,18,42,.3)"><i style="width: 40px; height: 5px; border-radius: 3px; background: #C2C7D1; align-self: center; flex: none"></i>
 <div style="display: flex; align-items: center; gap: 12px; padding: 0 2px; flex: none">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; line-height: 1.15">Anomalie réglée</h1>
   <div class="mut" style="font-size: 14px; margin-top: 2px">Citroën Jumpy · voyant pneus</div></div>
  <button aria-label="Fermer" style="width: 44px; height: 44px; border-radius: 22px; background: #E3E7EE; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="croix" taille="17" trait="2.6"/></button></div>
 <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 13px">
  <div class="fl">Date
   <button class="sl " style="height: 50px; border-radius: 16px; font-size: 16px"><span>19 déc. 2026</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <label class="fl">Ce qui a été fait
   <input value="Valve changée, pressions refaites" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
   <label class="fl">Coût TTC
    <input value="24,90 €" style="height: 50px; border-radius: 16px; font-size: 16px"></label>
   <label class="fl">Fournisseur
    <input value="Speedy" style="height: 50px; border-radius: 16px; font-size: 16px"></label></div>
  <button class="sl" style="height: 52px; border-radius: 16px; font-size: 16px; justify-content: flex-start"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span><span style="flex: 1">Joindre la facture</span><span class="mut">Facultatif</span></button>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; "><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px">Prévenir Julien</b><span class="mut">Il voit « Réglée » et votre note</span></span><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Marquer réglée</button></section>
```
