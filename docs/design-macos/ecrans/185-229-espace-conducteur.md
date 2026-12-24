# Écrans 185 à 229 : Espace conducteur

Complète `docs/DESIGN-MACOS.md`, à lire avant.

Actions de l'API déjà en place : vehicules.mine, echeances.mine, releves.create, pleins.create, factures.upload, factures.mine, anomalies.create, anomalies.get, historique.mine, sinistres.create, amendes.mine, conducteur.reglages.*, auth.password.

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
| 185 | Premier mot de passe | Ordinateur | Première connexion avec le mot de passe temporaire |
| 186 | Accueil sans véhicule | Ordinateur | Conducteur sans véhicule |
| 187 | Saisir le kilométrage | Ordinateur | Carte « Saisir le kilométrage » |
| 188 | Kilométrage à vérifier | Ordinateur | Valeur suspecte |
| 189 | Ajouter un plein | Ordinateur | Carte « Ajouter un plein » |
| 190 | Envoyer une facture | Ordinateur | Carte « Envoyer une facture » |
| 191 | Lecture en cours | Ordinateur | Lecture en cours |
| 192 | Facture lue | Ordinateur | Facture lue |
| 193 | Signaler une anomalie | Ordinateur | Carte « Signaler une anomalie » |
| 194 | Anomalie envoyée | Ordinateur | Anomalie envoyée |
| 195 | Déclarer un sinistre | Ordinateur | Menu « Saisir », « Déclarer un sinistre » |
| 196 | Sinistre, détails | Ordinateur | Type choisi |
| 197 | Sinistre envoyé | Ordinateur | Sinistre envoyé |
| 198 | Amende à votre nom | Ordinateur | Widget « Mes amendes » ou e-mail 182 |
| 199 | Mon historique | Ordinateur | « Mon historique » ; icône Factures du Dock avec le filtre Factures |
| 200 | Suivi d'une anomalie | Ordinateur | Anomalie choisie dans 199 |
| 201 | Mon véhicule | Ordinateur | Icône Mon véhicule du Dock |
| 202 | Réglages | Ordinateur | Icône Réglages du Dock (conducteur) |
| 203 | Premier mot de passe | Téléphone | Première connexion (téléphone) |
| 204 | Installer l'application | Téléphone | Première visite dans le navigateur du téléphone |
| 205 | Icône sur l'écran | Téléphone | Résultat attendu sur l'écran d'accueil du téléphone |
| 206 | Sans véhicule | Téléphone | Conducteur sans véhicule |
| 207 | Accueil, suite | Téléphone | Suite de 009 en faisant défiler |
| 208 | Hors ligne | Téléphone | Téléphone sans réseau |
| 209 | Saisies en pause | Téléphone | Espace de l'entreprise en lecture seule |
| 210 | Kilométrage à vérifier | Téléphone | Valeur suspecte dans 010 |
| 211 | Saisie enregistrée | Téléphone | Kilométrage enregistré |
| 212 | Plein | Téléphone | Carte Plein |
| 213 | Photographier | Téléphone | Carte Facture |
| 214 | Lecture en cours | Téléphone | Photo prise |
| 215 | Facture lue | Téléphone | Facture lue |
| 216 | Facture illisible | Téléphone | Photo floue |
| 217 | Anomalie | Téléphone | Carte Anomalie |
| 218 | Anomalie envoyée | Téléphone | Anomalie envoyée |
| 219 | Sinistre | Téléphone | « Déclarer un sinistre » |
| 220 | Sinistre, détails | Téléphone | Type choisi |
| 221 | Sinistre envoyé | Téléphone | Sinistre envoyé |
| 222 | Mon historique | Téléphone | Historique |
| 223 | Suivi | Téléphone | Anomalie de 222 |
| 224 | Mes factures | Téléphone | Icône Factures du Dock |
| 225 | Facture refusée | Téléphone | Facture refusée |
| 226 | Amende | Téléphone | Amende désignée |
| 227 | Mon véhicule | Téléphone | Icône Mon véhicule du Dock |
| 228 | À faire | Téléphone | Icône À faire du Dock |
| 229 | Réglages | Téléphone | Icône Réglages du Dock |

## 185 · Premier mot de passe

- Capture : `docs/maquettes/macos/ecrans/ordinateur-185-premier-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-185`
- S'ouvre : Première connexion avec le mot de passe temporaire
- Commandes : Écran bloquant. « Enregistrer et continuer » → 005

```html
<fond/>
<barre-de-menus texte="Prime Fleet Sam. 19 déc. 13:02"/>
<div class="gcard" style="left: 50%; top: calc(50% + 14px); width: 440px; transform: translate(-50%, -50%); padding: 28px 34px 22px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-fac" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-cadenas"/></span>
  <h1 style="font-size: 25px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Choisissez votre mot de passe</h1>
  <p style="font-size: 14px; line-height: 1.4; color: #3F4756; text-wrap: balance">Le mot de passe temporaire remis par votre gestionnaire ne sert qu'une fois. Choisissez le vôtre pour continuer.</p></div>
 <div class="gf">
  <label>Mot de passe temporaire</label><span style="position: relative; display: flex">
   <input aria-label="Mot de passe temporaire" type="password" value="abcdefghijkl"></span></div>
 <div class="gf">
  <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
   <button class="sh">Afficher</button></span></div>
 <div class="gf">
  <label>Confirmer le nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Confirmer le nouveau mot de passe" type="password" value="abcdefghijklmn"></span></div>
 <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; padding: 0 4px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>12 caractères minimum</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Au moins une lettre et un chiffre</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Différent du mot de passe temporaire</span></div></div>
 <button class="go" style="height: 50px; border-radius: 25px; font-size: 16px; justify-content: center">Enregistrer et continuer</button>
 <button class="lk" style="font-size: 14px">Se déconnecter</button></div>
```

## 186 · Accueil sans véhicule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-186-accueil-sans-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-186`
- S'ouvre : Conducteur sans véhicule
- Commandes : Cartes inactives

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Mon véhicule Saisir Aide Julien Roche Sam. 19 déc. 13:02"/>
<section class="win" style="left: 24px; top: 44px; width: 628px; height: 744px; display: flex; flex-direction: column">
 <div style="height: 60px; flex: none; padding: 0 16px 0 20px; display: flex; align-items: center; gap: 10px">
  <feux/><b style="font-size: 15px; margin-left: 10px; margin-right: auto">Prime Fleet</b></div>
 <div style="flex: 1; padding: 8px 28px 26px; display: flex; flex-direction: column; gap: 18px">
  <div>
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bonjour Julien</h1>
   <div class="mut" style="font-size: 14px; margin-top: 6px">Samedi 19 décembre.</div></div>
  <div style="height: 204px; border-radius: 22px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); padding: 20px 22px; position: relative; overflow: hidden">
   <div style="position: absolute; right: 14px; bottom: 12px; opacity: .3; filter: grayscale(1)"><dessin nom="fourgon" style="width: 238px"/></div>
   <div style="position: relative; max-width: 292px">
    <h2 style="font-size: 22px; font-weight: 700; letter-spacing: -.025em; margin-bottom: 7px">Aucun véhicule affecté</h2>
    <p style="color: #3B3E45; line-height: 1.45; ">Votre gestionnaire doit vous en affecter un. Vous pourrez alors saisir le kilométrage, les pleins et les factures.</p></div></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div style="opacity: .45">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 16px; display: flex; align-items: center; gap: 14px"><span class="app a-veh" style="width: 52px; height: 52px; border-radius: 16px"><dessin nom="ico-kilometrage"/></span><span><b style="display: block; font-size: 15px; font-weight: 650">Saisir le kilométrage</b><span class="mut"></span></span></div></div>
   <div style="opacity: .45">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 16px; display: flex; align-items: center; gap: 14px"><span class="app a-log" style="width: 52px; height: 52px; border-radius: 16px"><dessin nom="ico-plein"/></span><span><b style="display: block; font-size: 15px; font-weight: 650">Ajouter un plein</b><span class="mut"></span></span></div></div>
   <div style="opacity: .45">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 16px; display: flex; align-items: center; gap: 14px"><span class="app a-fac" style="width: 52px; height: 52px; border-radius: 16px"><dessin nom="app-factures"/></span><span><b style="display: block; font-size: 15px; font-weight: 650">Envoyer une facture</b><span class="mut"></span></span></div></div>
   <div style="opacity: .45">
    <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 22px; padding: 16px; display: flex; align-items: center; gap: 14px"><span class="app a-sin" style="width: 52px; height: 52px; border-radius: 16px"><dessin nom="app-sinistres"/></span><span><b style="display: block; font-size: 15px; font-weight: 650">Signaler une anomalie</b><span class="mut"></span></span></div></div></div>
  <div style="flex: 1; border-radius: 22px; background: #F0F4FA; box-shadow: inset 0 0 0 1.5px #D5DEEA; color: #5A5C63; display: flex; align-items: center; justify-content: center; font-size: 14px">Disponible dès qu'un véhicule vous est affecté.</div></div></section>
<div style="position: absolute; left: 672px; top: 44px; width: 744px; height: 744px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 16px">
 <div class="wd ink" style="grid-column: span 2; grid-row: span 2; padding: 20px 24px"><span class="wt" style="font-size: 14px">Mes kilomètres · décembre</span>
  <div style="width: 286px; margin: 14px auto 0; opacity: .45"><dessin nom="compteur-grand-vide" style="width: 100%"/></div>
  <div style="margin-top: auto; color: #C5C8CF; font-size: 15px">Pas encore de relevé</div></div>
 <div class="wd" style="grid-column: span 2; grid-row: span 2; padding: 20px"><span class="wt red" style="font-size: 14px">À faire</span>
  <div class="mut" style="flex: 1; display: flex; align-items: center; justify-content: center; font-size: 15px">Rien à faire pour le moment.</div></div>
 <div class="wd" style="grid-column: span 2"><span class="wt blu">Messages</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucun message</span></div>
 <div class="wd"><span class="wt blu">Mon véhicule</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucun véhicule</span></div>
 <div class="wd"><span class="wt ">Dernier plein</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucun plein</span></div>
 <div class="wd" style="grid-column: span 2"><span class="wt amb">Mes factures</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucune facture envoyée</span></div>
 <div class="wd"><span class="wt ">Mes anomalies</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucune en cours</span></div>
 <div class="wd"><span class="wt red">Mes amendes</span><span style="font-size: 20px; font-weight: 650; letter-spacing: -.02em; margin-top: auto; line-height: 1.15">Aucune amende</span></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire · | · Réglages"/>
```

## 187 · Saisir le kilométrage

- Capture : `docs/maquettes/macos/ecrans/ordinateur-187-saisir-le-kilometrage.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-187`
- S'ouvre : Carte « Saisir le kilométrage »
- Commandes : Valeur plus basse ou écart au-delà du seuil → 188

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Saisir le kilométrage" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 640px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Saisir le kilométrage</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="border-radius: 22px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 20px 24px; display: flex; align-items: center; gap: 24px">
   <div style="width: 168px; flex: none"><dessin nom="compteur-grand" style="width: 100%"/></div>
   <div style="flex: 1"><span style="color: #C5C8CF">Compteur du véhicule</span>
    <div style="display: flex; align-items: baseline; gap: 8px; margin: 5px 0 7px"><span class="big" style="font-size: 48px; font-weight: 700">65 012</span><span style="font-size: 19px; color: #C5C8CF">km</span></div><b style="font-weight: 650; display: block; color: #6FE093">+107 km depuis hier</b><span style="font-size: 12.5px; color: #C5C8CF">Dernière saisie : 64 905 km, hier à 18:42</span></div></div>
  <div class="fl">Date et heure
   <button class="sl "><span>Aujourd'hui, 19:05</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div>
  <div class="fl">Photo du compteur (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Glissez une photo</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div>
  <div class="mut">Claire voit le relevé tout de suite.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer</button></div></section>
```

## 188 · Kilométrage à vérifier

- Capture : `docs/maquettes/macos/ecrans/ordinateur-188-kilometrage-a-verifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-188`
- S'ouvre : Valeur suspecte
- Commandes : « Corriger » rend la main au champ ; « Envoyer quand même » enregistre « à vérifier »

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Kilométrage à vérifier" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 640px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Saisir le kilométrage</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="border-radius: 22px; background: linear-gradient(165deg,#2B2D33,#0D0E11); color: #fff; padding: 20px 24px; display: flex; align-items: center; gap: 24px">
   <div style="width: 168px; flex: none"><dessin nom="compteur-grand" style="width: 100%"/></div>
   <div style="flex: 1"><span style="color: #C5C8CF">Compteur du véhicule</span>
    <div style="display: flex; align-items: baseline; gap: 8px; margin: 5px 0 7px"><span class="big" style="font-size: 48px; font-weight: 700">56 012</span><span style="font-size: 19px; color: #C5C8CF">km</span></div><b style="font-weight: 650; display: block; color: #FFC45C">8 893 km de moins</b><span style="font-size: 12.5px; color: #C5C8CF">Dernière saisie : 64 905 km, hier à 18:42</span></div></div>
  <div class="nb k-a"><span style="color: #8F5200; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">C'est 8 893 km de moins que votre dernière saisie</b>Vérifiez le chiffre du compteur. Si le compteur a été changé, envoyez quand même : Claire vérifiera.</span></div>
  <div class="fl">Date et heure
   <button class="sl "><span>Aujourd'hui, 19:05</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b">Envoyer quand même</button>
  <button class="b k">Corriger</button></div></section>
```

## 189 · Ajouter un plein

- Capture : `docs/maquettes/macos/ecrans/ordinateur-189-ajouter-un-plein.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-189`
- S'ouvre : Carte « Ajouter un plein »
- Commandes : Consommation calculée en direct

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Ajouter un plein" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Ajouter un plein</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Carburant<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Gazole</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Essence</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Électrique</button></span></div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Litres
    <input value="52,30"></label>
   <label class="fl">Montant TTC
    <input value="94,92 €"></label>
   <label class="fl">Compteur (km)
    <input value="65 012"><small>Dernière saisie : 64 905 km</small></label></div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <label class="fl">Station
    <input value="Total Énergies, Bobigny"></label>
   <div class="fl">Date
    <button class="sl "><span>Aujourd'hui, 07:58</span><dessin nom="chevron-bas" taille="15" trait="2.2"/></button></div></div>
  <div class="fl">Facture (facultatif)
   <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Glissez la photo de la facture : elle est lue et jointe au plein.</span>
    <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div>
  <div class="nb k-g"><span style="color: #1B7036; display: flex; flex: none"><dessin nom="coche" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0">Consommation calculée : 9,1 L/100 km</span></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Enregistrer le plein</button></div></section>
```

## 190 · Envoyer une facture

- Capture : `docs/maquettes/macos/ecrans/ordinateur-190-envoyer-une-facture.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-190`
- S'ouvre : Carte « Envoyer une facture »
- Commandes : Fichier choisi → 191

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Envoyer une facture" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 640px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Envoyer une facture</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="dz" style="height: 230px"><span style="width: 46px; height: 46px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; color: #0A62E6; margin-bottom: 11px; box-shadow: 0 2px 8px rgba(14,28,56,.1)"><dessin nom="envoyer-fichier" taille="22" trait="2"/></span><b style="font-weight: 650; font-size: 15.5px; color: #16171A">Glissez votre facture</b><span style="margin-top: 4px; max-width: 420px">JPG, PNG, HEIC ou PDF, 10 Mo au plus.</span>
   <button class="soft" style="margin-top: 13px; height: 36px; border-radius: 18px; padding: 0 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(8,16,36,.14)">Choisir un fichier</button></div>
  <div class="mut">Fournisseur, date, montant et litres sont lus tout seuls. Votre gestionnaire vérifie avant de compter la dépense.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button></div></section>
```

## 191 · Lecture en cours

- Capture : `docs/maquettes/macos/ecrans/ordinateur-191-lecture-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-191`
- S'ouvre : Lecture en cours
- Commandes : Finie → 192 ; « Envoyer sans attendre » ferme

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Facture, lecture en cours" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Envoyer une facture</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 290px 1fr; gap: 24px">
   <div style="border-radius: 18px; background: #E6EBF3; display: flex; align-items: center; justify-content: center; min-height: 330px">
    <div style="width: 200px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
   <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0; ">
    <div style="display: flex; align-items: center; gap: 12px; min-width: 0; "><dessin nom="chargement" taille="22"/>
     <div><b style="font-weight: 650; display: block; font-size: 15px">Lecture de la facture…</b>
      <div class="mut">De quelques secondes à une minute. Les champs se remplissent tout seuls.</div></div></div>
    <div class="fl">Type de dépense<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
      <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Carburant</button>
      <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Entretien</button>
      <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
    <div class="fl">Fournisseur<span style="height: 42px; border-radius: 13px; display: block; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; ">
     <div class="fl">Date<span style="height: 42px; border-radius: 13px; display: block; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div>
     <div class="fl">Litres<span style="height: 42px; border-radius: 13px; display: block; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div>
     <div class="fl">Montant TTC<span style="height: 42px; border-radius: 13px; display: block; background: linear-gradient(90deg,#E6EAF1,#F0F3F8,#E6EAF1)"></span></div></div>
    <div class="mut">Claire vérifiera la lecture.</div></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b">Envoyer sans attendre</button>
  <button class="b" disabled style="color: #5F626A; background: #E3E7EE">Envoyer la facture</button></div></section>
```

## 192 · Facture lue

- Capture : `docs/maquettes/macos/ecrans/ordinateur-192-facture-lue.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-192`
- S'ouvre : Facture lue
- Commandes : « Envoyer la facture » → message court

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Facture lue" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 860px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Envoyer une facture</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: 290px 1fr; gap: 24px">
   <div style="border-radius: 18px; background: #E6EBF3; display: flex; align-items: center; justify-content: center; min-height: 330px">
    <div style="width: 200px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
     <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
   <div style="display: flex; flex-direction: column; gap: 14px; min-width: 0; "><span class="grn" style="font-weight: 650; font-size: 15px">Lue automatiquement</span>
    <div class="fl">Type de dépense<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
      <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Carburant</button>
      <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Entretien</button>
      <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
    <label class="fl">Fournisseur
     <input value="Total Énergies"></label>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; ">
     <label class="fl">Date
      <input value="18/12/2026"></label>
     <label class="fl">Litres
      <input value="37,58"></label>
     <label class="fl">Montant TTC
      <input value="68,40 €"></label></div>
    <div class="mut">Votre gestionnaire la vérifie, la photo est conservée.</div></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Envoyer la facture</button></div></section>
```

## 193 · Signaler une anomalie

- Capture : `docs/maquettes/macos/ecrans/ordinateur-193-signaler-une-anomalie.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-193`
- S'ouvre : Carte « Signaler une anomalie »
- Commandes : → 194

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Signaler une anomalie" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Signaler une anomalie</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="fl">Catégorie<span style="display: grid; grid-template-columns: repeat(5, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Voyant</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Carrosserie</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Pneus</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Mécanique</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Autre</button></span></div>
  <label class="fl">Ce que vous constatez
   <textarea aria-label="Ce que vous constatez" style="height: 70px">Voyant pression des pneus allumé depuis ce matin.</textarea></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; ">
   <div>
    <div class="fl" style="margin-bottom: 7px">Photos (jusqu'à 5)</div>
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span>
     <button aria-label="Ajouter une photo" style="width: 64px; height: 64px; border-radius: 16px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; color: #0A62E6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="plus" taille="22" trait="2.4"/></button></div></div>
   <div class="fl">Pouvez-vous rouler ?<span style="display: grid; grid-template-columns: repeat(3, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Oui</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">À voir vite</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Non</button></span></div></div>
  <label class="fl">Compteur (km)
   <input value="65 012"></label>
  <div class="mut">Claire, votre gestionnaire, est prévenue tout de suite.</div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button>
  <button class="b k">Envoyer à mon gestionnaire</button></div></section>
```

## 194 · Anomalie envoyée

- Capture : `docs/maquettes/macos/ecrans/ordinateur-194-anomalie-envoyee.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-194`
- S'ouvre : Anomalie envoyée
- Commandes : Encadré rouge seulement si la réponse est « Non »

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Claire est prévenue" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 460px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-valide"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Claire est prévenue</h2>
 <p style="margin-bottom: 8px">Votre signalement et ses 2 photos sont arrivés. Sa réponse s'affichera dans « Mon historique ».</p>
 <div class="nb k-r"><span style="color: #C31522; display: flex; flex: none"><dessin nom="attention" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Vous ne pouvez pas rouler</b>Laissez le véhicule à l'arrêt. Claire a aussi reçu un e-mail.</span></div>
 <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px; margin-top: 12px">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Anomalie<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Mécanique · fumée blanche</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Véhicule<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Renault Master</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 9px; height: 38px">Compteur<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">86 420 km</b></div></div>
 <div style="display: grid; grid-template-columns: repeat(1, 1fr); gap: 10px; margin-top: 16px">
  <button class="b k">Revenir à l'accueil</button></div></section>
```

## 195 · Déclarer un sinistre

- Capture : `docs/maquettes/macos/ecrans/ordinateur-195-declarer-un-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-195`
- S'ouvre : Menu « Saisir », « Déclarer un sinistre »
- Commandes : Numéros : liens tel: ; choix du type → 196

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Déclarer un sinistre" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 700px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Déclarer un sinistre</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="border-radius: 18px; background: #FCE9EA; padding: 15px 18px; display: flex; align-items: center; gap: 16px">
   <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px; color: #A80F1C">Tout le monde va bien ?</b>En cas de blessé, appelez les secours avant tout. Mettez votre gilet et le triangle.</div>
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><a class="b d" href="tel:112" style="height: 40px; border-radius: 20px; padding: 0 18px">112</a><a class="b d" href="tel:15" style="height: 40px; border-radius: 20px; padding: 0 18px">15</a><a class="b d" href="tel:17" style="height: 40px; border-radius: 20px; padding: 0 18px">17</a></div></div>
  <div>
   <div class="fl" style="margin-bottom: 9px">Que s'est-il passé ?</div>
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
    <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 18px; padding: 14px 16px; text-align: left; display: flex; align-items: center; gap: 13px"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Accrochage ou collision</b>
      <div class="mut">Avec ou sans autre véhicule</div></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button>
    <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 18px; padding: 14px 16px; text-align: left; display: flex; align-items: center; gap: 13px"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Bris de glace</b>
      <div class="mut">Pare-brise, vitre, rétroviseur</div></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button>
    <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 18px; padding: 14px 16px; text-align: left; display: flex; align-items: center; gap: 13px"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Vol</b>
      <div class="mut">Du véhicule ou de son contenu</div></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button>
    <button style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); border-radius: 18px; padding: 14px 16px; text-align: left; display: flex; align-items: center; gap: 13px"><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14.5px">Vandalisme ou autre</b>
      <div class="mut">Tout autre dommage</div></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Annuler</button></div></section>
```

## 196 · Sinistre, détails

- Capture : `docs/maquettes/macos/ecrans/ordinateur-196-sinistre-details.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-196`
- S'ouvre : Type choisi
- Commandes : « Envoyer à Claire » → 197

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Déclarer un sinistre, détails" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 720px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Accrochage</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Aujourd'hui · 10:40 · Ford Transit</div></div><plaque texte="EK-115-QP" hauteur="28"/></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; ">
   <div>
    <div class="fl" style="margin-bottom: 7px">Photos (jusqu'à 10)</div>
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span><span style="width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 55px"/></span>
     <button aria-label="Ajouter une photo" style="width: 64px; height: 64px; border-radius: 16px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; color: #0A62E6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="plus" taille="22" trait="2.4"/></button></div></div>
   <div class="fl">Constat amiable
    <div style="min-height: 48px; border-radius: 14px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; padding: 6px 7px 6px 14px; display: flex; align-items: center; gap: 12px; color: #3B3E45; font-weight: 500; font-size: 13.5px"><span style="flex: 1">Recto et verso</span>
     <button class="soft" style="background: #fff; height: 34px; border-radius: 17px">Choisir</button></div></div></div>
  <label class="fl">Lieu
   <input value="Parking Carrefour, Bobigny"></label>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
   <div class="fl">Autre véhicule<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Oui</button>
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Non</button></span></div>
   <div class="fl">Blessés<span style="display: grid; grid-template-columns: repeat(2, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
     <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Oui</button>
     <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Non</button></span></div></div>
  <label class="fl">Description
   <textarea aria-label="Description" style="height: 70px">En reculant, j'ai touché l'aile avant d'une 208 garée.</textarea></label></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px"><span style="flex: 1"></span>
  <button class="b">Retour</button>
  <button class="b k">Envoyer à Claire</button></div></section>
```

## 197 · Sinistre envoyé

- Capture : `docs/maquettes/macos/ecrans/ordinateur-197-sinistre-envoye.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-197`
- S'ouvre : Sinistre envoyé
- Commandes : → 005

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="al" role="alertdialog" aria-label="Claire est prévenue" style="position: absolute; left: 50%; top: 418px; transform: translate(-50%, -50%); width: 460px"><span class="app a-cou" style="width: 60px; height: 60px; border-radius: 18px"><dessin nom="ico-valide"/></span>
 <h2 style="margin: 18px 0 8px; font-size: 21px">Claire est prévenue</h2>
 <p style="margin-bottom: 8px">Votre déclaration, 2 photos et le constat sont arrivés. Elle s'occupe de l'assureur.</p>
 <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Gardez le constat original</b>Remettez-le à Claire dès que possible.</span></div>
 <div style="display: grid; grid-template-columns: repeat(1, 1fr); gap: 10px; margin-top: 16px">
  <button class="b k">Revenir à l'accueil</button></div></section>
```

## 198 · Amende à votre nom

- Capture : `docs/maquettes/macos/ecrans/ordinateur-198-amende-a-votre-nom.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-198`
- S'ouvre : Widget « Mes amendes » ou e-mail 182
- Commandes : « Écrire à Hamdi » : e-mail du gestionnaire

```html
<ecran-derriere numero="005" nom="Accueil conducteur"/>
<div class="dim"></div>
<section class="sheet" role="dialog" aria-label="Amende à votre nom" style="left: 50%; top: 418px; transform: translate(-50%, -50%); width: 600px">
 <div style="padding: 24px 28px 0; display: flex; align-items: flex-start; gap: 16px">
  <div style="flex: 1; min-width: 0">
   <h1 style="font-size: 23px; font-weight: 700; letter-spacing: -.028em">Amende à votre nom</h1>
   <div style="font-size: 14px; margin-top: 4px; color: #3B3E45">Désignée le 2 déc. par Transports Martin</div></div></div>
 <div style="padding: 18px 28px 22px; display: flex; flex-direction: column; gap: 16px">
  <div class="nb k-b"><span style="color: #0058D6; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Vous allez recevoir l'avis</b>À votre adresse, à votre nom. Le paiement et les points sont à votre charge.</span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Infraction<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Excès de vitesse &lt; 20 km/h</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Date<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">28 nov. · 16:20</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Lieu<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">N3 · Bondy</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Véhicule<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap"><plaque texte="EK-115-QP" hauteur="22"/></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Montant<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">68 € · minoré 45 €</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Points<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">1</b></div></div></div>
 <div style="border-top: 1px solid rgba(12,20,40,.08); padding: 16px 28px 20px; display: flex; align-items: center; gap: 10px">
  <button class="lk">Une question ? Écrire à Hamdi</button><span style="flex: 1"></span>
  <button class="b k">Fermer</button></div></section>
```

## 199 · Mon historique

- Capture : `docs/maquettes/macos/ecrans/ordinateur-199-mon-historique.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-199`
- S'ouvre : « Mon historique » ; icône Factures du Dock avec le filtre Factures
- Commandes : Ligne : détail à droite

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Mon véhicule Saisir Aide Sara Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 84px; top: 44px; width: 1272px; height: 744px">
 <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 560px; padding: 15px 18px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 14px; padding: 0 4px">
   <feux/>
   <h1 style="font-size: 20px; font-weight: 700; letter-spacing: -.025em; flex: 1">Mon historique</h1></div>
  <div style="margin: 14px 0 0"><span style="display: grid; grid-template-columns: repeat(5, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Tout</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Kilométrage</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Pleins</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Factures</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Anomalies</button></span></div>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Aujourd'hui</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-veh" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Kilométrage · 65 012 km</b><span class="mut" style="font-size: 12.5px">19:05 · +107 km</span></span></button>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-sin" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Anomalie · voyant pression des pneus</b><span class="mut" style="font-size: 12.5px">13:20 · 2 photos</span></span><span class="pil k-b">Prise en charge</span></button>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-log" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-plein"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Plein · 52,30 L · 94,92 €</b><span class="mut" style="font-size: 12.5px">07:58 · Total Énergies · facture lue</span></span><span class="pil k-a">À vérifier</span></button>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Hier</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-veh" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Kilométrage · 64 905 km</b><span class="mut" style="font-size: 12.5px">18:42 · +96 km</span></span></button>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-fac" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Facture · Total Énergies · 68,40 €</b><span class="mut" style="font-size: 12.5px">12:10 · lue automatiquement</span></span><span class="pil k-g">Validée</span></button>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Mercredi 16 décembre</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: #DFEAFB"><span class="app sm a-fac" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-factures"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Facture · Restaurant Le Relais · 16,50 €</b><span class="mut" style="font-size: 12.5px">12:40</span></span><span class="pil k-r">Refusée</span></button>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-veh" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Kilométrage · 64 702 km</b><span class="mut" style="font-size: 12.5px">18:30 · +118 km</span></span></button>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-sin" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Anomalie · rétroviseur fissuré</b><span class="mut" style="font-size: 12.5px">08:05 · 1 photo</span></span><span class="pil k-g">Réglée</span></button></div>
 <div style="position: absolute; left: 560px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); padding: 24px 30px 0; display: flex; flex-direction: column; gap: 14px">
  <div style="display: flex; align-items: flex-start; gap: 12px">
   <div style="flex: 1">
    <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em">Restaurant Le Relais · 16,50 €</h2>
    <div class="mut" style="font-size: 14px; margin-top: 4px">Envoyée le mercredi 16 décembre à 12:40</div></div><span class="pil k-r">Refusée</span></div>
  <div class="nb k-r"><span style="color: #C31522; display: flex; flex: none"><dessin nom="info" taille="20" trait="2"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block">Refusée par Claire le 16 déc.</b>Motif : pas une dépense de la flotte. Elle ne compte dans aucun coût.</span></div>
  <div style="height: 270px; border-radius: 20px; background: #E6EBF3; display: flex; align-items: center; justify-content: center">
   <div style="width: 200px; background: #FFFEFB; box-shadow: 0 10px 26px rgba(14,28,56,.2); padding: 18px; font: 11.5px/1.7 'SF Mono',Menlo,Consolas,monospace; transform: rotate(-2deg); border-radius: 3px"><b>LE RELAIS</b><br>Restaurant · Meaux<br>16/12/2026 12:31
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>MENU DU JOUR<br>CAFÉ
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 14px">TOTAL 16,50 €</b><br>TVA 10 % 1,50 €</div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Type de dépense<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Autre</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Véhicule<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Ford Transit</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Lue automatiquement<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">oui</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Envoyée à<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Claire</b></div></div>
  <div class="mut">Une erreur de photo ? Envoyez la bonne facture depuis l'accueil, elle repart en vérification.</div></div></section>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · | · Réglages"/>
```

## 200 · Suivi d'une anomalie

- Capture : `docs/maquettes/macos/ecrans/ordinateur-200-suivi-d-une-anomalie.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-200`
- S'ouvre : Anomalie choisie dans 199
- Commandes : Réponse du gestionnaire dans le suivi

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Mon véhicule Saisir Aide Sara Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 84px; top: 44px; width: 1272px; height: 744px">
 <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 560px; padding: 15px 18px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 14px; padding: 0 4px">
   <feux/>
   <h1 style="font-size: 20px; font-weight: 700; letter-spacing: -.025em; flex: 1">Mon historique</h1></div>
  <div style="margin: 14px 0 0"><span style="display: grid; grid-template-columns: repeat(5, auto); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 42px">
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Tout</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Kilométrage</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Pleins</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; color: #4D5058">Factures</button>
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 13.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Anomalies</button></span></div>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Aujourd'hui</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: #DFEAFB"><span class="app sm a-sin" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Anomalie · voyant pression des pneus</b><span class="mut" style="font-size: 12.5px">13:20 · 2 photos</span></span><span class="pil k-b">Prise en charge</span></button>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Mercredi 16 décembre</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-sin" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Anomalie · rétroviseur fissuré</b><span class="mut" style="font-size: 12.5px">08:05 · 1 photo</span></span><span class="pil k-g">Réglée</span></button>
  <h2 style="font-size: 12.5px; font-weight: 650; color: #545B68; padding: 10px 9px 4px">Novembre</h2>
  <button style="height: 54px; width: 100%; border-radius: 15px; padding: 0 12px 0 9px; display: flex; align-items: center; gap: 12px; text-align: left; background: transparent"><span class="app sm a-sin" style="width: 34px; height: 34px; border-radius: 11px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 14px; font-weight: 600">Anomalie · bruit au freinage</b><span class="mut" style="font-size: 12.5px">24 nov. · 1 photo</span></span><span class="pil k-g">Réglée</span></button></div>
 <div style="position: absolute; left: 560px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); padding: 24px 30px 0; display: flex; flex-direction: column; gap: 14px">
  <div style="display: flex; align-items: flex-start; gap: 12px">
   <div style="flex: 1">
    <h2 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em">Voyant pression des pneus</h2>
    <div class="mut" style="font-size: 14px; margin-top: 4px">Signalée aujourd'hui à 13:20 · Ford Transit · 65 012 km</div></div><span class="pil k-b">Prise en charge</span></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Votre signalement</h2></div>
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Catégorie<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Voyant</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Ce que vous constatez<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Voyant allumé depuis ce matin</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 9px; height: 38px">Pouvez-vous rouler ?<b class="" style="margin-left: auto; font-weight: 600; white-space: nowrap">Oui</b></div>
   <div style="padding: 10px 0 12px; display: flex; gap: 10px"><span style="width: 92px; height: 70px; border-radius: 14px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 78px"/></span><span style="width: 92px; height: 70px; border-radius: 14px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 78px"/></span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Suivi</h2></div>
   <div style="padding: 8px 0 12px">
    <div>
     <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Envoyée à Claire</b><span class="mut" style="font-size: 12.5px">Aujourd'hui à 13:20</span></span></div>
     <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Prise en charge par Claire</b><span class="mut" style="font-size: 12.5px">Aujourd'hui à 13:42
        <div style="border-radius: 6px 18px 18px 18px; background: #E8F1FE; padding: 11px 15px; margin-top: 8px; max-width: 420px; color: #16171A; font-size: 14px"><b style="font-weight: 650; display: block; font-size: 12.5px; color: #0058D6">Claire</b>Merci Sara. RDV mardi 9 h chez Norauto avec les pneus hiver, ils contrôleront la valve.</div></span></span></div>
     <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style=""></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Réglée</b><span class="mut" style="font-size: 12.5px">Claire la marquera réglée après le passage au garage</span></span></div></div></div></div></div></section>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · | · Réglages"/>
```

## 201 · Mon véhicule

- Capture : `docs/maquettes/macos/ecrans/ordinateur-201-mon-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-201`
- S'ouvre : Icône Mon véhicule du Dock
- Commandes : → 193, 187, 189 ; « Ouvrir » : document

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Mon véhicule Saisir Aide Sara Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 84px; top: 44px; width: 1272px; height: 744px">
 <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 560px; padding: 15px 18px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 14px; padding: 0 4px">
   <feux/>
   <h1 style="font-size: 20px; font-weight: 700; letter-spacing: -.025em; flex: 1">Mon véhicule</h1>
   <button class="soft">Signaler une anomalie</button></div>
  <div style="position: relative; height: 270px; border-radius: 22px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden; margin: 16px 0 14px; flex: none"><dessin nom="fourgon" style="position: absolute; right: 20px; bottom: 18px; width: 380px"/>
   <div style="position: absolute; left: 22px; top: 18px">
    <h2 style="font-size: 23px; font-weight: 700; letter-spacing: -.03em; margin-bottom: 8px">Ford Transit</h2><plaque texte="EK-115-QP" hauteur="28"/>
    <div style="margin-top: 9px"><b style="font-weight: 650; font-size: 15px">64 905 km</b></div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Échéances</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-cou" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Visite médicale du permis C</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span class="amb">avant le 6 janvier</span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-pne" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-pneu"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Pneus hiver</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">mardi 22 déc. à 9 h · Norauto</span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-fac" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Assurance</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">31 mars 2027</span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-ech" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">28 avril 2027</span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="app sm a-con" style="width: 32px; height: 32px; border-radius: 10px"><dessin nom="ico-entretien"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Vidange</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">à 66 145 km</span></div></div></div>
 <div style="position: absolute; left: 560px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); padding: 24px 30px 0; display: flex; flex-direction: column; gap: 14px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Documents du véhicule</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte grise</b><span class="mut" style="font-size: 12px">disponible hors ligne</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Ouvrir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Attestation d'assurance</b><span class="mut" style="font-size: 12px">valable jusqu'au 31 mars</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Ouvrir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Contrôle technique</b><span class="mut" style="font-size: 12px">valable jusqu'au 28 avril 2027</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Ouvrir</button></span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Mes documents</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Permis de conduire</b><span class="mut" style="font-size: 12px">B, C</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Ouvrir</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 50px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Carte conducteur</b><span class="mut" style="font-size: 12px">valable jusqu'en sept. 2027</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="lk">Ouvrir</button></span></div></div>
  <div class="mut">Les documents s'ouvrent même sans réseau : utile lors d'un contrôle.</div>
  <div style="margin-top: auto; padding-bottom: 24px; display: flex; gap: 10px">
   <button class="b k">Saisir le kilométrage</button>
   <button class="b">Ajouter un plein</button></div></div></section>
<dock elements="Accueil · Mon véhicule [actif] · Factures · À faire (1) · | · Réglages"/>
```

## 202 · Réglages

- Capture : `docs/maquettes/macos/ecrans/ordinateur-202-reglages.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-202`
- S'ouvre : Icône Réglages du Dock (conducteur)
- Commandes : Interrupteurs enregistrés tout de suite ; mot de passe « Changer » → 277

```html
<fond/>
<barre-de-menus texte="Prime Fleet Fichier Mon véhicule Saisir Aide Sara Martin Sam. 19 déc. 13:02"/>
<section class="win" style="left: 84px; top: 44px; width: 1272px; height: 744px">
 <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 560px; padding: 15px 18px 0; display: flex; flex-direction: column">
  <div style="display: flex; align-items: center; min-height: 36px; gap: 14px; padding: 0 4px">
   <feux/>
   <h1 style="font-size: 20px; font-weight: 700; letter-spacing: -.025em; flex: 1">Réglages</h1></div>
  <div style="padding: 26px 8px; display: flex; align-items: center; gap: 16px"><span class="av" style="background: #5346D6; width: 64px; height: 64px; font-size: 22px">SM</span>
   <div><b style="font-weight: 650; display: block; font-size: 20px">Sara Martin</b>
    <div class="mut" style="font-size: 14px">sara.martin@transports-martin.fr</div></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Mon gestionnaire</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 62px"><span class="av" style="background: #0E7F9A; width: 38px; height: 38px; font-size: 13px">CM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Claire</b><span class="mut" style="font-size: 12px">Transports Martin</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Appeler</button></span></div></div></div>
 <div style="position: absolute; left: 560px; right: 0; top: 0; bottom: 0; background: #F6F7FA; box-shadow: -1px 0 0 rgba(12,20,40,.08); padding: 24px 30px 0; display: flex; flex-direction: column; gap: 14px">
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">E-mails</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Rappel du kilométrage</b><span class="mut" style="font-size: 12px">Après 3 jours sans saisie</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Réponses à mes signalements</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 56px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Mes échéances</b><span class="mut" style="font-size: 12px">Permis, visite médicale</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></span></div></div>
  <div style="background: #fff; border-radius: 18px; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 1px 3px rgba(10,20,40,.05); padding: 13px 16px 5px; ">
   <div style="display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px">
    <h2 style="font-size: 14px; font-weight: 650; flex: 1">Compte</h2></div>
   <div style="display: flex; align-items: center; gap: 12px; min-height: 54px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Mot de passe</b></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="soft">Changer</button></span></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 60px"><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 13.5px">Session</b><span class="mut" style="font-size: 12px">Fermer la session sur cet appareil</span></span><span class="" style="font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 10px">
     <button class="b d" style="height: 36px; border-radius: 18px; font-size: 13.5px; padding: 0 16px">Se déconnecter</button></span></div></div></div></section>
<dock elements="Accueil · Mon véhicule · Factures · À faire (1) · | · Réglages"/>
```

## 203 · Premier mot de passe

- Capture : `docs/maquettes/macos/ecrans/mobile-203-premier-mot-de-passe.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-203`
- S'ouvre : Première connexion (téléphone)
- Commandes : Comme 185

```html
<fond/>
<div class="gcard" style="left: 14px; right: 14px; top: 50%; transform: translateY(-50%); padding: 26px 20px 20px">
 <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; margin-bottom: 6px"><span class="app a-fac" style="width: 64px; height: 64px; border-radius: 19px"><dessin nom="ico-cadenas"/></span>
  <h1 style="font-size: 25px; line-height: 1.15; font-weight: 700; letter-spacing: -.025em; margin-top: 11px">Choisissez votre mot de passe</h1>
  <p style="font-size: 14px; line-height: 1.4; color: #3F4756; text-wrap: balance">Le mot de passe temporaire remis par votre gestionnaire ne sert qu'une fois. Choisissez le vôtre pour continuer.</p></div>
 <div class="gf">
  <label>Mot de passe temporaire</label><span style="position: relative; display: flex">
   <input aria-label="Mot de passe temporaire" type="password" value="abcdefghijkl"></span></div>
 <div class="gf">
  <label>Nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Nouveau mot de passe" type="password" value="abcdefghijklmn">
   <button class="sh">Afficher</button></span></div>
 <div class="gf">
  <label>Confirmer le nouveau mot de passe</label><span style="position: relative; display: flex">
   <input aria-label="Confirmer le nouveau mot de passe" type="password" value="abcdefghijklmn"></span></div>
 <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; padding: 0 4px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>12 caractères minimum</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Au moins une lettre et un chiffre</span></div>
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="grn" style="display: flex"><dessin nom="coche" taille="15" trait="3"/></span><span>Différent du mot de passe temporaire</span></div></div>
 <button class="go" style="height: 50px; border-radius: 25px; font-size: 16px; justify-content: center">Enregistrer et continuer</button>
 <button class="lk" style="font-size: 14px">Se déconnecter</button></div>
```

## 204 · Installer l'application

- Capture : `docs/maquettes/macos/ecrans/mobile-204-installer-l-application.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-204`
- S'ouvre : Première visite dans le navigateur du téléphone
- Commandes : « Plus tard » → 009. Android : bouton « Installer » si le navigateur le propose

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bienvenue Sara</h1><span style="font-weight: 500; color: #24344C">Transports Martin</span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 24px 20px 20px">
  <div style="display: flex; flex-direction: column; align-items: center; text-align: center"><span class="app a-pf" style="width: 92px; height: 92px; border-radius: 27px"><dessin nom="logo-volant"/></span>
   <h2 style="font-size: 24px; font-weight: 700; letter-spacing: -.03em; margin: 16px 0 6px">Installez Prime Fleet</h2>
   <p style="color: #3B3E45; line-height: 1.45; ">Elle s'ouvrira comme une application, en plein écran, depuis votre écran d'accueil.</p></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 13px; min-height: 58px"><span class="ck k" style="width: 28px; height: 28px; font-weight: 700; font-size: 13.5px">1</span><span style="flex: 1; font-weight: 600; font-size: 15.5px">Touchez <span class="blu" style="display: inline-flex; vertical-align: -5px; margin: 0 3px"><dessin nom="partager-ios" taille="21" trait="2"/></span> en bas de l'écran</span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 13px; min-height: 58px"><span class="ck k" style="width: 28px; height: 28px; font-weight: 700; font-size: 13.5px">2</span><span style="flex: 1; font-weight: 600; font-size: 15.5px">Choisissez « Sur l'écran d'accueil »</span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 13px; min-height: 58px"><span class="ck k" style="width: 28px; height: 28px; font-weight: 700; font-size: 13.5px">3</span><span style="flex: 1; font-weight: 600; font-size: 15.5px">Touchez « Ajouter »</span></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Plus tard</button>
  <p style="font-size: 13px; text-align: center; color: #fff">Vous pourrez l'installer depuis les Réglages.</p></div></div>
```

## 205 · Icône sur l'écran

- Capture : `docs/maquettes/macos/ecrans/mobile-205-icone-sur-l-ecran.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-205`
- S'ouvre : Résultat attendu sur l'écran d'accueil du téléphone
- Commandes : Pas une page de l'application : montre l'icône installée

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 74px 26px 0; display: flex; flex-direction: column">
 <div style="display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 26px">
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.5); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.42); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.5); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.42); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.42); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.5); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.42); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px"><span style="width: 62px; height: 62px; border-radius: 17px; background: rgba(255,255,255,.5); display: block"></span><span style="width: 40px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.6)"></span></div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: #fff; text-shadow: 0 1px 3px rgba(0,20,60,.5)"><span class="app a-pf" style="width: 62px; height: 62px; border-radius: 17px"><dessin nom="logo-volant"/></span>Prime Fleet</div></div>
 <div style="margin: auto -10px 40px; border-radius: 26px; background: rgba(255,255,255,.95); padding: 17px 19px; box-shadow: 0 14px 34px rgba(14,28,56,.2)"><b style="font-weight: 650; display: block; font-size: 17px; margin-bottom: 4px">Ajoutée à l'écran d'accueil</b>
  <p style="color: #3B3E45; line-height: 1.45; font-size: 14.5px">Un appui ouvre Prime Fleet en plein écran, sans la barre de Safari. Sara reste connectée.</p></div></div>
```

## 206 · Sans véhicule

- Capture : `docs/maquettes/macos/ecrans/mobile-206-sans-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-206`
- S'ouvre : Conducteur sans véhicule
- Commandes : Cartes inactives

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bonjour Julien</h1><span style="font-weight: 500; color: #24344C">Samedi 19 décembre</span></div><span class="av" style="background: #0A62E6; width: 42px; height: 42px; font-size: 15px">JR</span></div>
 <div style="height: 210px; border-radius: 26px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); position: relative; overflow: hidden; padding: 18px">
  <div style="position: absolute; right: 10px; bottom: 6px; opacity: .25; filter: grayscale(1)"><dessin nom="fourgon" style="width: 250px"/></div>
  <div style="position: relative">
   <h2 style="font-size: 21px; font-weight: 700; letter-spacing: -.025em; margin-bottom: 5px">Aucun véhicule</h2>
   <p style="color: #3B3E45; line-height: 1.45; ">Votre gestionnaire doit vous en affecter un.</p></div></div>
 <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: none; opacity: .5"><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-veh" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-kilometrage"/></span><b style="font-weight: 650; font-size: 16px">Kilométrage</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-log" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-plein"/></span><b style="font-weight: 650; font-size: 16px">Plein</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-fac" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-factures"/></span><b style="font-weight: 650; font-size: 16px">Facture</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-sin" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-sinistres"/></span><b style="font-weight: 650; font-size: 16px">Anomalie</b></a></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div class="mut" style="min-height: 64px; display: flex; align-items: center; justify-content: center">Rien à faire pour le moment.</div></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire · Réglages"/>
```

## 207 · Accueil, suite

- Capture : `docs/maquettes/macos/ecrans/mobile-207-accueil-suite.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-207`
- S'ouvre : Suite de 009 en faisant défiler
- Commandes : « Déclarer un sinistre » → 219

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <h1 style="font-size: 22px; font-weight: 700; letter-spacing: -.03em; padding: 0 4px">Ce mois</h1>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd ink" style="border-radius: 26px; padding: 15px 16px; min-height: 132px"><span class="wt " style="font-size: 14px">Mes km · déc.</span><span class="big" style="font-size: 33px; margin-top: auto">1 840</span><span style="color: #C5C8CF; font-size: 13px; margin-top: 4px">Hier à 18:42</span></div>
  <div class="wd" style="border-radius: 26px; padding: 15px 16px; min-height: 132px"><span class="wt " style="font-size: 14px">Dernier plein</span><span class="big" style="font-size: 33px; margin-top: auto">52<span style="font-size: 17px; color: #5A5C63"> L</span></span>
   <div class="mut" style="font-size: 13px; margin-top: 4px">94,10 € · jeudi</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 4px 18px">
  <div style="display: flex; align-items: center; gap: 8px; min-width: 0; "><span class="wt blu" style="flex: 1; font-size: 14px; padding: 12px 0 2px">Mon véhicule</span></div>
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Vidange</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">dans 1 240 km</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Contrôle technique</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">28 avril</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Assurance</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">31 mars</b></div></div>
 <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; ">
  <div class="wd" style="border-radius: 26px; padding: 15px 16px; min-height: 132px"><span class="wt amb" style="font-size: 14px">Mes factures</span><span class="big" style="font-size: 33px; margin-top: 10px">4<span style="font-size: 14px; color: #5A5C63"> ce mois</span></span><span style="margin-top: auto; font-size: 13.5px">Total · 68,40 €<br><b class="amb" style="font-weight: 650">À vérifier</b></span></div>
  <div class="wd" style="border-radius: 26px; padding: 15px 16px; min-height: 132px"><span class="wt red" style="font-size: 14px">Mes amendes</span><span style="font-size: 21px; font-weight: 650; margin-top: auto">Aucune</span></div></div>
 <button class="wd" style="border-radius: 26px; padding: 13px 16px; flex-direction: row; align-items: center; gap: 13px; background: rgba(255,255,255,.95); flex: none"><span class="app sm a-sin" style="width: 44px; height: 44px; border-radius: 14px"><dessin nom="app-sinistres"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 16px">Déclarer un sinistre</b><span class="mut">Accident, vol, bris de glace</span></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 208 · Hors ligne

- Capture : `docs/maquettes/macos/ecrans/mobile-208-hors-ligne.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-208`
- S'ouvre : Téléphone sans réseau
- Commandes : Saisies gardées puis envoyées au retour du réseau

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bonjour Sara</h1><span style="font-weight: 500; color: #24344C">Samedi 19 décembre</span></div></div>
 <div style="border-radius: 24px; background: #16171A; color: #fff; padding: 14px 17px; display: flex; gap: 13px; align-items: center; flex: none"><dessin nom="hors-ligne" taille="26" trait="2"/>
  <div><b style="font-weight: 650; display: block; font-size: 16px">Pas de réseau</b><span style="color: #D3D6DC; font-size: 14px">Vos saisies restent sur le téléphone et partent dès le retour du réseau.</span></div></div>
 <div style="position: relative; height: 170px; border-radius: 26px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 14px 34px rgba(14,28,56,.2)"><dessin nom="fourgon" style="position: absolute; left: 88px; bottom: 9px; width: 252px"/>
  <div style="position: absolute; left: 18px; right: 18px; top: 14px; display: flex; justify-content: space-between; align-items: center"><b style="font-weight: 650; font-size: 19px">Ford Transit</b><plaque texte="EK-115-QP" hauteur="25"/></div></div>
 <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: none; "><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-veh" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-kilometrage"/></span><b style="font-weight: 650; font-size: 16px">Kilométrage</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-log" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-plein"/></span><b style="font-weight: 650; font-size: 16px">Plein</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-fac" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-factures"/></span><b style="font-weight: 650; font-size: 16px">Facture</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-sin" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-sinistres"/></span><b style="font-weight: 650; font-size: 16px">Anomalie</b></a></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">En attente d'envoi</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-log" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-plein"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Plein · 52,30 L · 94,92 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Enregistré à 07:58</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">1 en attente</b></div></div></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 209 · Saisies en pause

- Capture : `docs/maquettes/macos/ecrans/mobile-209-saisies-en-pause.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-209`
- S'ouvre : Espace de l'entreprise en lecture seule
- Commandes : Cartes inactives, documents lisibles

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Bonjour Sara</h1><span style="font-weight: 500; color: #24344C">Samedi 19 décembre</span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 17px 18px"><b style="font-weight: 650; font-size: 19px; display: block; margin-bottom: 5px">Saisies en pause</b>
  <p style="color: #3B3E45; line-height: 1.45; ">L'espace de Transports Martin est en pause. Claire, votre gestionnaire, est prévenue.</p></div>
 <div style="position: relative; height: 170px; border-radius: 26px; flex: none; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); overflow: hidden; box-shadow: 0 0 0 .5px rgba(10,20,40,.12), 0 14px 34px rgba(14,28,56,.2)"><dessin nom="fourgon" style="position: absolute; left: 88px; bottom: 9px; width: 252px"/>
  <div style="position: absolute; left: 18px; right: 18px; top: 14px; display: flex; justify-content: space-between; align-items: center"><b style="font-weight: 650; font-size: 19px">Ford Transit</b><plaque texte="EK-115-QP" hauteur="25"/></div></div>
 <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: none; opacity: .5"><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-veh" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-kilometrage"/></span><b style="font-weight: 650; font-size: 16px">Kilométrage</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-log" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="ico-plein"/></span><b style="font-weight: 650; font-size: 16px">Plein</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-fac" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-factures"/></span><b style="font-weight: 650; font-size: 16px">Facture</b></a><a href="M-Conducteur.dc.html" class="wd" style="border-radius: 26px; height: 104px; background: rgba(255,255,255,.93); padding: 15px; justify-content: space-between"><span class="app a-sin" style="width: 46px; height: 46px; border-radius: 15px"><dessin nom="app-sinistres"/></span><b style="font-weight: 650; font-size: 16px">Anomalie</b></a></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 0 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-vehicules"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Mon véhicule et mes documents</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Toujours disponibles</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 210 · Kilométrage à vérifier

- Capture : `docs/maquettes/macos/ecrans/mobile-210-kilometrage-a-verifier.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-210`
- S'ouvre : Valeur suspecte dans 010
- Commandes : Comme 188

```html
<div style="position: absolute; inset: 0">
 <fond/>
 <div style="position: absolute; inset: 0; padding: 52px 16px 0; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
  <div style="display: flex; align-items: center; position: relative; justify-content: center; height: 44px"><a href="M-Conducteur.dc.html" class="cap glass" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600">Annuler</a>
   <h1 style="font-size: 17px; font-weight: 650">Kilométrage</h1></div>
  <div class="wd ink" style="border-radius: 32px; padding: 22px 22px 20px; align-items: center">
   <div style="width: 268px"><dessin nom="compteur-grand" style="width: 100%"/></div>
   <div style="display: flex; align-items: baseline; gap: 8px; margin-top: 6px"><span class="big" style="font-size: 58px; font-weight: 700">56 012</span><span style="font-size: 20px; color: #C5C8CF">km</span></div><b style="color: #FFC45C; font-weight: 650; margin-top: 10px">8 893 km de moins qu'hier</b><span style="font-size: 13px; color: #C5C8CF; margin-top: 3px">Dernière saisie : 64 905 km. Vérifiez le compteur.</span></div>
  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-top: auto">
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">1</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">2</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">3</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">4</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">5</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">6</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">7</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">8</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">9</button><span></span>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500">0</button>
   <button class="cap" style="height: 56px; border-radius: 28px; background: #fff; justify-content: center; font-size: 25px; font-weight: 500" aria-label="Effacer"><dessin nom="effacer" taille="24" trait="2"/></button></div>
  <div style="margin-bottom: 24px; flex: none">
   <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; ">
    <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; font-size: 15px; padding: 0 6px">Envoyer quand même</button>
    <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Corriger</button></div></div></div></div>
```

## 211 · Saisie enregistrée

- Capture : `docs/maquettes/macos/ecrans/mobile-211-saisie-enregistree.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-211`
- S'ouvre : Kilométrage enregistré
- Commandes : Message en haut, 4 secondes

```html
<ecran-derriere numero="009" nom="Accueil conducteur"/> (non assombri)
<div class="ts" role="status" style="position: absolute; left: 14px; right: 14px; top: 50px; height: auto; min-height: 58px; border-radius: 29px; padding: 9px 18px 9px 10px"><span style="width: 34px; height: 34px; border-radius: 50%; background: #1F9A48; color: #fff; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="coche" taille="18" trait="3"/></span><span style="flex: 1; white-space: normal"><b style="display: block; font-weight: 650">Kilométrage enregistré</b><small>65 012 km · +107 km depuis hier</small></span></div>
```

## 212 · Plein

- Capture : `docs/maquettes/macos/ecrans/mobile-212-plein.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-212`
- S'ouvre : Carte Plein
- Commandes : Comme 189

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Plein</h1></div></div>
 <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
   <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Gazole</button>
   <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Essence</button>
   <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Électrique</button></span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; justify-content: space-between; min-height: 72px"><span style="font-weight: 600; font-size: 16px">Litres</span>
   <div style="display: flex; align-items: baseline; gap: 6px"><span class="big" style="font-size: 32px; font-weight: 700">52,30</span><span class="mut" style="font-size: 16px">L</span></div></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; justify-content: space-between; min-height: 72px"><span style="font-weight: 600; font-size: 16px">Montant TTC</span>
   <div style="display: flex; align-items: baseline; gap: 6px"><span class="big" style="font-size: 32px; font-weight: 700">94,92</span><span class="mut" style="font-size: 16px">€</span></div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">65 012 km</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0">Station</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Total Énergies</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 52px"><span style="flex: 1; min-width: 0"><b class="grn" style="font-weight: 650">Consommation calculée</b></span><b class="grn" style="font-weight: 600; white-space: nowrap; text-align: right">9,1 L/100 km</b></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; justify-content: center; gap: 10px; font-weight: 600; font-size: 16px; flex: none"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="20" trait="2"/></span>Ajouter la facture en photo</button>
 <div style="margin-top: auto">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Enregistrer le plein</button></div></div>
```

## 213 · Photographier

- Capture : `docs/maquettes/macos/ecrans/mobile-213-photographier.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-213`
- S'ouvre : Carte Facture
- Commandes : Appareil photo ; photothèque à gauche

```html
<div style="position: absolute; inset: 0; background: linear-gradient(170deg,#3A3E46,#15171B); color: #fff; padding: 52px 16px 34px; display: flex; flex-direction: column; gap: 18px">
 <div style="display: flex; align-items: center; justify-content: center; position: relative; height: 44px">
  <button class="glass" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; font-weight: 600; color: #fff; background: rgba(255,255,255,.18)">Annuler</button>
  <h1 style="font-size: 17px; font-weight: 650">Facture</h1>
  <button aria-label="Flash" style="position: absolute; right: 0; width: 44px; height: 44px; border-radius: 22px; background: rgba(255,255,255,.18); color: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="flash" taille="20" trait="2"/></button></div>
 <div style="flex: 1; border-radius: 30px; background: linear-gradient(160deg,#6E6256,#43392F); position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; color: #16171A">
  <div style="width: 230px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div><i style="position: absolute; width: 38px; height: 38px; left: 26px; top: 26px; border: solid #fff; border-width: 4px 0 0 4px; border-radius: 14px 0 0 0"></i><i style="position: absolute; width: 38px; height: 38px; right: 26px; top: 26px; border: solid #fff; border-width: 4px 4px 0 0; border-radius: 0 14px 0 0"></i><i style="position: absolute; width: 38px; height: 38px; left: 26px; bottom: 26px; border: solid #fff; border-width: 0 0 4px 4px; border-radius: 0 0 0 14px"></i><i style="position: absolute; width: 38px; height: 38px; right: 26px; bottom: 26px; border: solid #fff; border-width: 0 4px 4px 0; border-radius: 0 0 14px 0"></i></div>
 <p style="text-align: center; font-size: 15px; font-weight: 500">Posez la facture à plat, bien éclairée</p>
 <div style="display: flex; align-items: center; justify-content: center; gap: 46px">
  <button aria-label="Choisir une photo" style="width: 50px; height: 50px; border-radius: 16px; background: rgba(255,255,255,.18); color: #fff; display: flex; align-items: center; justify-content: center"><dessin nom="envoyer-fichier" taille="22" trait="2"/></button>
  <button aria-label="Prendre la photo" style="width: 78px; height: 78px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px #2A2D33, 0 0 0 7px #fff"></button><span style="width: 50px"></span></div></div>
```

## 214 · Lecture en cours

- Capture : `docs/maquettes/macos/ecrans/mobile-214-lecture-en-cours.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-214`
- S'ouvre : Photo prise
- Commandes : Comme 191

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture</h1>
   <div class="mut" style="font-size: 12.5px">Photo prise à l'instant</div></div></div>
 <div style="flex: 1; border-radius: 26px; background: rgba(255,255,255,.6); display: flex; align-items: center; justify-content: center">
  <div style="width: 220px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px">
  <div style="display: flex; align-items: center; gap: 13px; min-width: 0; "><dessin nom="chargement" taille="22"/>
   <div><b style="font-weight: 650; display: block; font-size: 16px">Lecture de la facture…</b>
    <div class="mut" style="font-size: 14px">De quelques secondes à une minute.</div></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Envoyer sans attendre</button>
 <p style="font-size: 13px; text-align: center; color: #fff; text-wrap: balance">Claire vérifiera la lecture. En attendant, vous pourrez vérifier vous-même.</p></div>
```

## 215 · Facture lue

- Capture : `docs/maquettes/macos/ecrans/mobile-215-facture-lue.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-215`
- S'ouvre : Facture lue
- Commandes : Comme 192

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Envoyer la facture</h1></div></div>
 <div style="height: 176px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 20px; flex: none">
  <div style="width: 200px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 15px 18px"><span class="grn" style="font-weight: 650; font-size: 14px">Lue automatiquement</span>
  <div class="big" style="font-size: 36px; font-weight: 700; margin: 5px 0 3px">68,40 €</div>
  <div class="mut" style="font-size: 14.5px">Total Énergies · 18 déc.</div></div>
 <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
   <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Carburant</button>
   <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Entretien</button>
   <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Autre</button></span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Ford Transit</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Litres</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">37,58 L</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">65 012 km</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Envoyer la facture</button>
  <p style="font-size: 13px; text-align: center; color: #fff">Votre gestionnaire la vérifie, la photo est conservée.</p></div></div>
```

## 216 · Facture illisible

- Capture : `docs/maquettes/macos/ecrans/mobile-216-facture-illisible.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-216`
- S'ouvre : Photo floue
- Commandes : Reprendre ou envoyer quand même

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture</h1></div></div>
 <div style="height: 300px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; padding-top: 24px; flex: none">
  <div style="filter: blur(5px); opacity: .85">
   <div style="width: 210px; background: #FFFEFA; border-radius: 6px; box-shadow: 0 10px 28px rgba(14,28,56,.2), 0 0 0 .5px rgba(10,20,40,.1); padding: 18px 20px; font: 12px/1.6 'SF Mono',Menlo,Consolas,monospace; letter-spacing: 0; transform: rotate(-1.5deg)"><b>TOTAL ÉNERGIES</b><br>Relais Pantin<br>18/12/2026 17:41
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>GAZOLE 37,58 L<br>1,820 €/L
    <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 15px">TOTAL 68,40 €</b><br>TVA 20 % 11,40 €</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 17px 18px"><b style="font-weight: 650; font-size: 19px; display: block; margin-bottom: 5px">Facture illisible</b>
  <p style="color: #3B3E45; line-height: 1.45; ">La photo est floue : le montant n'a pas pu être lu.</p></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Reprendre la photo</button>
  <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Envoyer quand même</button>
  <p style="font-size: 13px; text-align: center; color: #fff">Claire saisira la dépense à partir de la photo.</p></div></div>
```

## 217 · Anomalie

- Capture : `docs/maquettes/macos/ecrans/mobile-217-anomalie.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-217`
- S'ouvre : Carte Anomalie
- Commandes : → 218

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: flex-end; padding-right: 10px; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 17px; min-width: 44px; justify-content: center; font-weight: 600" >Annuler</button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Signaler une anomalie</h1></div></div>
 <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; ">
  <button style="height: 44px; border-radius: 22px; font-weight: 600; font-size: 14.5px; background: #16171A; color: #fff">Voyant</button>
  <button style="height: 44px; border-radius: 22px; font-weight: 600; font-size: 14.5px; background: rgba(255,255,255,.93); color: #16171A">Carrosserie</button>
  <button style="height: 44px; border-radius: 22px; font-weight: 600; font-size: 14.5px; background: rgba(255,255,255,.93); color: #16171A">Pneus</button>
  <button style="height: 44px; border-radius: 22px; font-weight: 600; font-size: 14.5px; background: rgba(255,255,255,.93); color: #16171A">Mécanique</button>
  <button style="height: 44px; border-radius: 22px; font-weight: 600; font-size: 14.5px; background: rgba(255,255,255,.93); color: #16171A">Autre</button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <textarea aria-label="Ce que vous constatez" style="height: 74px; border: 0; padding: 12px 0; background: none; box-shadow: none; font-size: 16px; width: 100%; resize: none">Voyant pression des pneus allumé depuis ce matin.</textarea></div>
 <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="width: 76px; height: 76px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 65px"/></span><span style="width: 76px; height: 76px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 65px"/></span>
  <button aria-label="Ajouter une photo" style="width: 76px; height: 76px; border-radius: 16px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; color: #0A62E6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="plus" taille="22" trait="2.4"/></button></div>
 <div>
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 8px; color: #10233F">Pouvez-vous rouler ?</h2>
  <div style="flex: none"><span style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #E6E9EF; border-radius: 13px; padding: 3px; height: 46px; background: rgba(255,255,255,.62)">
    <button aria-pressed="true" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; background: #fff; box-shadow: 0 1px 4px rgba(12,20,40,.18); color: #16171A">Oui</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">À voir vite</button>
    <button aria-pressed="false" style="border-radius: 10px; font-weight: 600; font-size: 14.5px; color: #4D5058">Non</button></span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Ford Transit</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">65 012 km</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Envoyer à mon gestionnaire</button>
  <p style="font-size: 13px; text-align: center; color: #fff">Claire, votre gestionnaire, est prévenue tout de suite.</p></div></div>
```

## 218 · Anomalie envoyée

- Capture : `docs/maquettes/macos/ecrans/mobile-218-anomalie-envoyee.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-218`
- S'ouvre : Anomalie envoyée
- Commandes : Comme 194

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 18px">
   <div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 14px 4px 8px"><span class="app a-cou" style="width: 72px; height: 72px; border-radius: 22px"><dessin nom="ico-valide"/></span>
    <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 16px 0 7px">Claire est prévenue</h1>
    <p style="color: #3B3E45; line-height: 1.45; ">Votre signalement et ses 2 photos sont arrivés. Sa réponse s'affichera dans « Mon historique ».</p></div></div>
  <div style="border-radius: 24px; background: #FCE9EA; padding: 15px 18px"><b style="font-weight: 650; display: block; font-size: 16px; color: #A80F1C">Vous ne pouvez pas rouler</b>Laissez le véhicule à l'arrêt. Claire a aussi reçu un e-mail.</div>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Anomalie</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Mécanique · fumée blanche</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Renault Master</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">86 420 km</b></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Revenir à l'accueil</button></div>
```

## 219 · Sinistre

- Capture : `docs/maquettes/macos/ecrans/mobile-219-sinistre.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-219`
- S'ouvre : « Déclarer un sinistre »
- Commandes : Comme 195

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Déclarer un sinistre</h1>
   <div class="mut" style="font-size: 12.5px">Ford Transit · EK-115-QP</div></div></div>
 <div style="border-radius: 26px; background: #C31522; color: #fff; padding: 18px; flex: none">
  <h2 style="font-size: 21px; font-weight: 700; letter-spacing: -.025em; margin-bottom: 5px">Tout le monde va bien ?</h2>
  <p style="line-height: 1.4">En cas de blessé, appelez les secours avant tout. Mettez votre gilet et le triangle.</p>
  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-top: 14px"><a href="tel:112" style="height: 48px; border-radius: 24px; background: #fff; color: #A80F1C; font-weight: 700; font-size: 18px; display: flex; align-items: center; justify-content: center">112</a><a href="tel:15" style="height: 48px; border-radius: 24px; background: #fff; color: #A80F1C; font-weight: 700; font-size: 18px; display: flex; align-items: center; justify-content: center">15</a><a href="tel:17" style="height: 48px; border-radius: 24px; background: #fff; color: #A80F1C; font-weight: 700; font-size: 18px; display: flex; align-items: center; justify-content: center">17</a></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Que s'est-il passé ?</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 60px">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Accrochage ou collision</b>
     <div class="mut" style="font-size: 13.5px">Avec ou sans autre véhicule</div></div><dessin nom="chevron-droite" taille="14" trait="2.4"/></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 60px">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Bris de glace</b>
     <div class="mut" style="font-size: 13.5px">Pare-brise, vitre, rétroviseur</div></div><dessin nom="chevron-droite" taille="14" trait="2.4"/></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 60px">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Vol</b>
     <div class="mut" style="font-size: 13.5px">Du véhicule ou de son contenu</div></div><dessin nom="chevron-droite" taille="14" trait="2.4"/></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 60px">
    <div style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Vandalisme ou autre</b></div><dessin nom="chevron-droite" taille="14" trait="2.4"/></div></div></div></div>
```

## 220 · Sinistre, détails

- Capture : `docs/maquettes/macos/ecrans/mobile-220-sinistre-details.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-220`
- S'ouvre : Type choisi
- Commandes : Comme 196

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Accrochage</h1>
   <div class="mut" style="font-size: 12.5px">Aujourd'hui · 10:40</div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 8px; color: #10233F">Photos</h2>
  <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="width: 80px; height: 80px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 69px"/></span><span style="width: 80px; height: 80px; border-radius: 16px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none"><dessin nom="fourgon" style="width: 69px"/></span>
   <button aria-label="Ajouter une photo" style="width: 80px; height: 80px; border-radius: 16px; background: #EDF3FC; box-shadow: inset 0 0 0 1.5px #B9CBE6; color: #0A62E6; display: flex; align-items: center; justify-content: center; flex: none"><dessin nom="plus" taille="22" trait="2.4"/></button></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Lieu</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Parking Carrefour, Bobigny</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Autre véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Oui</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 50px"><span style="flex: 1; min-width: 0">Blessés</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Non</b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div>
 <button class="wd" style="border-radius: 26px; padding: 13px 18px; flex-direction: row; align-items: center; gap: 13px; background: rgba(255,255,255,.95); flex: none"><span class="blu" style="display: flex"><dessin nom="appareil-photo" taille="24" trait="2"/></span><span style="flex: 1"><b style="font-weight: 650; display: block; font-size: 15.5px">Photographier le constat</b><span class="mut">recto et verso</span></span><dessin nom="chevron-droite" taille="14" trait="2.4"/></button>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <textarea aria-label="Description" style="height: 92px; border: 0; padding: 12px 0; background: none; box-shadow: none; font-size: 16px; width: 100%; resize: none">En reculant, j'ai touché l'aile avant d'une 208 garée.</textarea></div>
 <div style="margin-top: auto">
  <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Envoyer à Claire</button></div></div>
```

## 221 · Sinistre envoyé

- Capture : `docs/maquettes/macos/ecrans/mobile-221-sinistre-envoye.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-221`
- S'ouvre : Sinistre envoyé
- Commandes : Comme 197

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 24px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 14px 18px">
   <div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 14px 4px 8px"><span class="app a-cou" style="width: 72px; height: 72px; border-radius: 22px"><dessin nom="ico-valide"/></span>
    <h1 style="font-size: 25px; font-weight: 700; letter-spacing: -.03em; margin: 16px 0 7px">Claire est prévenue</h1>
    <p style="color: #3B3E45; line-height: 1.45; ">Votre déclaration, 2 photos et le constat sont arrivés. Elle s'occupe de l'assureur.</p></div></div>
  <div style="border-radius: 24px; background: #E5EFFD; padding: 15px 18px"><b style="font-weight: 650; display: block; font-size: 16px; color: #0A4DB0">Gardez le constat original</b>Remettez-le à Claire dès que possible.</div>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Sinistre</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Accrochage</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Ford Transit</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">65 012 km</b></div></div></div>
 <button class="go" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Revenir à l'accueil</button></div>
```

## 222 · Mon historique

- Capture : `docs/maquettes/macos/ecrans/mobile-222-mon-historique.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-222`
- S'ouvre : Historique
- Commandes : Ligne → détail (223, 225, 226)

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Mon historique</h1>
   <div class="mut" style="font-size: 12.5px">Ford Transit · EK-115-QP</div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Aujourd'hui</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">65 012 km</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">19:05 · +107 km</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-sin" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-sinistres"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Voyant pneus</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">13:20 · 2 photos</span></span><b class="blu" style="font-weight: 650; font-size: 13px; white-space: nowrap">Prise en charge</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-log" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-plein"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Plein · 94,92 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">07:58 · facture lue</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À vérifier</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Hier</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">64 905 km</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">18:42 · +96 km</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies · 68,40 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">12:10</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Validée</b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Mercredi 16 décembre</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Le Relais · 16,50 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">12:40</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Refusée</b></div></div></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 223 · Suivi

- Capture : `docs/maquettes/macos/ecrans/mobile-223-suivi.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-223`
- S'ouvre : Anomalie de 222
- Commandes : Réponse du gestionnaire

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Voyant pneus</h1>
   <div class="mut" style="font-size: 12.5px">Signalée aujourd'hui à 13:20</div></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 20px 18px">
  <div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Envoyée à Claire</b><span class="mut" style="font-size: 13.5px">13:20</span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck on" style="background: #1F9A48; box-shadow: none"><dessin nom="coche" taille="14" trait="3"/></span><i style="width: 2px; flex: 1; min-height: 12px; background: #D5DAE3; margin: 4px 0"></i></span><span style="padding: 2px 0 14px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Prise en charge</b><span class="mut" style="font-size: 13.5px">13:42
      <div style="border-radius: 6px 18px 18px 18px; background: #E8F1FE; padding: 11px 15px; margin-top: 8px; max-width: 420px; color: #16171A; font-size: 14px"><b style="font-weight: 650; display: block; font-size: 12.5px; color: #0058D6">Claire</b>Merci Sara. RDV mardi 9 h chez Norauto avec les pneus hiver, ils contrôleront la valve.</div></span></span></div>
   <div style="display: flex; gap: 13px"><span style="display: flex; flex-direction: column; align-items: center; flex: none"><span class="ck" style=""></span></span><span style="padding: 2px 0 0px; flex: 1"><b style="font-weight: 650; display: block; font-weight: 600; font-size: 15px">Réglée</b><span class="mut" style="font-size: 13.5px">après le passage au garage</span></span></div></div></div>
 <div style="display: flex; align-items: center; gap: 10px; min-width: 0; "><span style="flex: 1; height: 108px; border-radius: 24px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 130px"/></span><span style="flex: 1; height: 108px; border-radius: 24px; background: linear-gradient(180deg,#DCE7F4 0%,#EFF4FA 64%,#D3DDEA 64.4%,#EAEFF6 100%); display: flex; align-items: center; justify-content: center"><dessin nom="fourgon" style="width: 130px"/></span></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Peut rouler ?</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Oui</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Compteur</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">65 012 km</b></div></div></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 224 · Mes factures

- Capture : `docs/maquettes/macos/ecrans/mobile-224-mes-factures.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-224`
- S'ouvre : Icône Factures du Dock
- Commandes : + → 213 ; ligne refusée → 225

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Mes factures</h1><span style="font-weight: 500; color: #24344C">Décembre 2026</span></div>
  <button class="go" aria-label="Envoyer une facture" style="width: 44px; height: 44px; border-radius: 22px; padding: 0; justify-content: center; flex: none"><dessin nom="plus" taille="20" trait="2.5"/></button></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies · 94,92 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Aujourd'hui · lue automatiquement</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">À vérifier</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Total Énergies · 68,40 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">18 déc. · par Claire</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Validée</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Norauto · 214,90 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">17 déc. · par Claire</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Validée</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Le Relais · 16,50 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">16 déc. · par Claire</span></span><b class="red" style="font-weight: 650; font-size: 13px; white-space: nowrap">Refusée</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-factures"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Lavage Eurowash · 18 €</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">15 déc. · par Claire</span></span><b class="grn" style="font-weight: 650; font-size: 13px; white-space: nowrap">Validée</b></div></div></div>
<dock elements="Accueil · Mon véhicule · Factures [actif] · À faire (1) · Réglages"/>
```

## 225 · Facture refusée

- Capture : `docs/maquettes/macos/ecrans/mobile-225-facture-refusee.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-225`
- S'ouvre : Facture refusée
- Commandes : Retour

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Facture</h1></div></div>
 <div style="height: 210px; border-radius: 26px; background: rgba(255,255,255,.6); overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 18px; flex: none">
  <div style="width: 200px; background: #FFFEFB; box-shadow: 0 10px 26px rgba(14,28,56,.2); padding: 18px; font: 11.5px/1.7 'SF Mono',Menlo,Consolas,monospace; transform: rotate(-2deg); border-radius: 3px"><b>LE RELAIS</b><br>Restaurant · Meaux<br>16/12/2026 12:31
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div>MENU DU JOUR<br>CAFÉ
   <div style="border-top: 1px dashed #A9A9A0; margin: 8px 0"></div><b style="font-size: 14px">TOTAL 16,50 €</b><br>TVA 10 % 1,50 €</div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 16px 18px">
  <div class="big" style="font-size: 34px; font-weight: 700">16,50 €</div>
  <div class="mut" style="font-size: 14.5px; margin-top: 3px">Restaurant Le Relais · 16 déc.</div></div>
 <div style="border-radius: 24px; background: #FCE9EA; padding: 14px 18px; flex: none"><b style="font-weight: 650; display: block; font-size: 16px; color: #A80F1C">Refusée par Claire</b>Pas une dépense de la flotte. Elle ne compte dans aucun coût.</div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Envoyée</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">16 déc. à 12:40</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Type</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Autre</b></div></div></div>
<dock elements="Accueil · Mon véhicule · Factures [actif] · À faire (1) · Réglages"/>
```

## 226 · Amende

- Capture : `docs/maquettes/macos/ecrans/mobile-226-amende.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-226`
- S'ouvre : Amende désignée
- Commandes : Écrire au gestionnaire

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; position: relative; justify-content: center; min-height: 44px">
  <button class="cap" style="position: absolute; left: 0; height: 44px; border-radius: 22px; padding: 0 0; min-width: 44px; justify-content: center; font-weight: 600" aria-label="Retour"><dessin nom="chevron-gauche" taille="19" trait="2.4"/></button>
  <div style="text-align: center">
   <h1 style="font-size: 17px; font-weight: 650">Amende à votre nom</h1>
   <div class="mut" style="font-size: 12.5px">Désignée le 2 déc. par Transports Martin</div></div></div>
 <div style="border-radius: 24px; background: #E5EFFD; padding: 15px 18px; flex: none"><b style="font-weight: 650; display: block; font-size: 16px; color: #0A4DB0">Vous allez recevoir l'avis</b>À votre adresse, à votre nom. Le paiement et les points sont à votre charge.</div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; ">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Infraction</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Excès de vitesse &lt; 20 km/h</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Date</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">28 nov. · 16:20</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Lieu</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">N3 · Bondy</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Véhicule</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Ford Transit</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Montant</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">68 € · minoré 45 €</b></div>
  <hr class="hr">
  <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Points</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">1</b></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; ">Une question ? Écrire à Hamdi</button></div>
<dock elements="Accueil [actif] · Mon véhicule · Factures · À faire (1) · Réglages"/>
```

## 227 · Mon véhicule

- Capture : `docs/maquettes/macos/ecrans/mobile-227-mon-vehicule.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-227`
- S'ouvre : Icône Mon véhicule du Dock
- Commandes : Documents lisibles hors ligne

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Mon véhicule</h1><span style="font-weight: 500; color: #24344C">Ford Transit · EK-115-QP</span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 0 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-cou" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Visite médicale</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">avant le 6 janvier</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">18 jours</b></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Documents du véhicule</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Carte grise</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Disponible hors ligne</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Attestation d'assurance</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Valable jusqu'au 31 mars</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Contrôle technique</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Valable jusqu'au 28 avril 2027</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Mes documents</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #4B3FD0; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">JPG</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Permis de conduire</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">B, C</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span style="background: #C31522; color: #fff; font-size: 10.5px; font-weight: 700; border-radius: 8px; padding: 6px 7px; flex: none; min-width: 34px; text-align: center">PDF</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Carte conducteur</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Valable jusqu'en sept. 2027</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"><dessin nom="chevron-droite" taille="14" trait="2.4"/></b></div></div></div></div>
<dock elements="Accueil · Mon véhicule [actif] · Factures · À faire (1) · Réglages"/>
```

## 228 · À faire

- Capture : `docs/maquettes/macos/ecrans/mobile-228-a-faire.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-228`
- S'ouvre : Icône À faire du Dock
- Commandes : Ligne : détail ou saisie

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 14px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">À faire</h1><span style="font-weight: 500; color: #24344C">3 choses à prévoir</span></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-cou" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-permis"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Visite médicale</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Permis C</span></span><b class="amb" style="font-weight: 650; font-size: 13px; white-space: nowrap">6 janv.</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-pne" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-pneu"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Pneus hiver</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Norauto Bobigny</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">mar. 9:00</b></div>
  <hr class="hr" style="margin-left: 50px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-veh" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-kilometrage"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Kilométrage</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Compteur de ce soir</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">ce soir</b></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Ensuite</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-fac" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="ico-assurance"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Assurance</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ford Transit</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">31 mars</b></div>
   <hr class="hr" style="margin-left: 50px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="app sm a-ech" style="width: 38px; height: 38px; border-radius: 12px"><dessin nom="app-echeances"/></span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Contrôle technique</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">Ford Transit</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap">28 avril</b></div></div></div></div>
<dock elements="Accueil · Mon véhicule · Factures · À faire [actif] (1) · Réglages"/>
```

## 229 · Réglages

- Capture : `docs/maquettes/macos/ecrans/mobile-229-reglages.jpg`
- HTML complet : `docs/maquettes/macos/planches/185-229-espace-conducteur.html#ecran-229`
- S'ouvre : Icône Réglages du Dock
- Commandes : Comme 202

```html
<fond/>
<div style="position: absolute; inset: 0; padding: 52px 16px 0px; display: flex; flex-direction: column; gap: 12px; font-size: 15px">
 <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px">
  <div style="min-width: 0">
   <h1 style="font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.035em">Réglages</h1></div></div>
 <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
  <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #5346D6; width: 46px; height: 46px; font-size: 16px">SM</span><span style="flex: 1; min-width: 0"><b style="font-weight: 650; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Sara Martin</b><span class="mut" style="font-size: 13px; display: flex; align-items: center; gap: 7px; white-space: nowrap; margin-top: 2px">sara.martin@transports-martin.fr</span></span><b class="" style="font-weight: 650; font-size: 13px; white-space: nowrap"></b></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">Mon gestionnaire</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 12px; min-height: 64px"><span class="av" style="background: #0E7F9A; width: 40px; height: 40px; font-size: 14px">CM</span>
    <div style="flex: 1"><b style="font-weight: 650; display: block">Claire</b>
     <div class="mut" style="font-size: 13px">Transports Martin</div></div>
    <button class="soft" style="height: 38px; border-radius: 19px; padding: 0 16px">Appeler</button></div></div></div>
 <div style="flex: none">
  <h2 style="font-size: 15px; font-weight: 650; padding: 0 6px 7px; color: #10233F">E-mails</h2>
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Rappel du kilométrage<span class="mut" style="display: block; font-size: 13px">Après 3 jours sans saisie</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 48px"><span style="flex: 1; min-width: 0">Réponses à mes signalements</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 56px"><span style="flex: 1; min-width: 0">Mes échéances<span class="mut" style="display: block; font-size: 13px">Permis, visite médicale</span></span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"><span role="switch" aria-checked="true" style="width: 46px; height: 28px; border-radius: 14px; background: #1F9A48; padding: 3px; flex: none; display: flex; justify-content: flex-end"><i style="width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25)"></i></span></b></div></div></div>
 <div style="flex: none">
  <div class="wd" style="border-radius: 26px; padding: 4px 18px; background: rgba(255,255,255,.95); flex: none; padding: 2px 16px">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Application</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right">Installée</b></div>
   <hr class="hr">
   <div style="display: flex; align-items: center; gap: 10px; min-height: 46px"><span style="flex: 1; min-width: 0">Mot de passe</span><b class="" style="font-weight: 600; white-space: nowrap; text-align: right"></b><span class="mut" style="display: flex; margin-right: -4px"><dessin nom="chevron-droite" taille="14" trait="2.4"/></span></div></div></div>
 <button class="cap" style="height: 52px; border-radius: 26px; font-size: 16px; font-weight: 600; width: 100%; flex: none; justify-content: center; color: #A80F1C">Se déconnecter</button></div>
<dock elements="Accueil · Mon véhicule · Factures · À faire (1) · Réglages"/>
```
