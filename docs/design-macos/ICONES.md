# Icônes et illustrations

Code exact des dessins validés. Tout est aussi dans `docs/maquettes/macos/composants/icones.svg` : `<svg><use href="/assets/icons/icones.svg#nom"></use></svg>`. Aucune icône d'une autre bibliothèque.

## 1. Règles

- **Icônes sur fond coloré** (`app-…`, `ico-…`) : repère de 58, dessin blanc, posées dans un carré `.app` avec le dégradé du sens (`DESIGN-MACOS.md` § 3.2). Tailles : Dock 58, alerte 60, liste 38, petite 26 à 34.
- **Icônes au trait** : repère de 24, `fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"`, épaisseur 2 par défaut. La taille et l'épaisseur sont données par `taille` et `trait` dans chaque écran.
- Une icône seule dans un bouton a toujours un `aria-label`. Une icône à côté d'un texte a `aria-hidden="true"`.

| Dégradé | Emploi |
|---|---|
| `.a-veh` bleu | véhicules, kilométrage, stationnement, application conducteur |
| `.a-con` violet | conducteurs, entretien, abonnement |
| `.a-ech` rouge | échéances, contrôle technique, excès de vitesse, rappels |
| `.a-cou` vert | coûts, permis et visites, réussite |
| `.a-fac` orange | factures, assurance, mot de passe |
| `.a-sin` orange foncé | sinistres, anomalies, erreurs |
| `.a-reg` gris | réglages, éléments terminés |
| `.a-pne` turquoise | pneus |
| `.a-log` noir | plein de carburant, sécurité |
| `.a-pf` blanc | logo Prime Fleet |

## 2. Icônes sur fond coloré

### app-conducteurs

Écrans : 001, 002, 003, 004, 006, 007 …

```svg
<svg viewBox="0 0 58 58"><g fill="rgba(255,255,255,.55)"><circle cx="38.500" cy="22" r="6"></circle><path d="M34 42c0-7-1.500-9.500-3-11 9-3.500 18 1 18 9.500 0 1-.6 1.500-1.500 1.500z"></path></g><g fill="#fff"><circle cx="24" cy="21" r="7.500"></circle><path d="M10 41.500C10 34 16 30.500 24 30.500S38 34 38 41.500c0 1.300-.8 2-2 2H12c-1.200 0-2-.7-2-2z"></path></g></svg>
```

### app-couts

Écrans : 001, 002, 003, 004, 011, 012 …

```svg
<svg viewBox="0 0 58 58"><g fill="#fff"><rect x="12" y="31" width="9" height="15" rx="3" fill-opacity=".6"></rect><rect x="24.500" y="22" width="9" height="24" rx="3" fill-opacity=".8"></rect><rect x="37" y="12" width="9" height="34" rx="3"></rect></g></svg>
```

### app-echeances

Écrans : 001, 002, 003, 004, 005, 006 …

```svg
<svg viewBox="0 0 58 58"><path d="M19 11v6M39 11v6" stroke="#fff" stroke-width="3.600" stroke-linecap="round"></path><path d="M12 20a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v3.500H12z" fill="rgba(255,255,255,.68)"></path><path d="M12 25.500h34V41a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z" fill="#fff"></path><path d="M22.500 35.500l4.500 4.500 8.500-8.500" fill="none" stroke="#D8152A" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

### app-factures

Écrans : 001, 002, 003, 004, 005, 009 …

```svg
<svg viewBox="0 0 58 58"><path d="M16 14a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v32l-4.300-3-4.400 3-4.300-3-4.300 3-4.400-3-4.300 3z" fill="#fff"></path><path d="M22 20h14M22 27h14M22 34h8" stroke="#D97B00" stroke-width="3" stroke-linecap="round"></path></svg>
```

### app-plus-mobile

Écrans : 006, 007, 008, 016, 017, 022 …

```svg
<svg viewBox="0 0 58 58"><g fill="#fff"><rect x="14" y="14" width="13" height="13" rx="4.500"></rect><rect x="31" y="31" width="13" height="13" rx="4.500"></rect></g><g fill="rgba(255,255,255,.65)"><rect x="31" y="14" width="13" height="13" rx="4.500"></rect><rect x="14" y="31" width="13" height="13" rx="4.500"></rect></g></svg>
```

### app-reglages

Écrans : 001, 002, 003, 004, 005, 009 …

```svg
<svg viewBox="0 0 58 58"><g stroke="rgba(255,255,255,.62)" stroke-width="4" stroke-linecap="round"><path d="M13 20h32M13 38h32"></path></g><circle cx="36" cy="20" r="6.500" fill="#fff"></circle><circle cx="22" cy="38" r="6.500" fill="#fff"></circle></svg>
```

### app-sinistres

Écrans : 001, 002, 003, 004, 005, 009 …

```svg
<svg viewBox="0 0 58 58"><path d="M25.200 14.200a4.400 4.400 0 0 1 7.600 0l14 24.200a4.400 4.400 0 0 1-3.800 6.600H15a4.400 4.400 0 0 1-3.800-6.600z" fill="#fff"></path><path d="M29 23v9M29 38h.01" stroke="#DA4408" stroke-width="4" stroke-linecap="round"></path></svg>
```

### app-vehicules

Écrans : 001, 002, 003, 004, 005, 006 …

```svg
<svg viewBox="0 0 58 58"><path d="M10 20.500A3.500 3.500 0 0 1 13.500 17H33v21H13.500A3.500 3.500 0 0 1 10 34.500z" fill="#fff"></path><path d="M34.500 22H41a4 4 0 0 1 3.200 1.600l3.500 4.700a4 4 0 0 1 .8 2.400V35a3 3 0 0 1-3 3h-11z" fill="rgba(255,255,255,.72)"></path><g fill="#fff" stroke="#1B74EE" stroke-width="2.600"><circle cx="20" cy="39" r="5"></circle><circle cx="39.500" cy="39" r="5"></circle></g></svg>
```

### ico-archiver

Écrans : 013, 017

```svg
<svg viewBox="0 0 58 58"><rect x="12" y="14" width="34" height="9" rx="3.500" fill="#fff"></rect><path d="M14.500 26h29v14a5 5 0 0 1-5 5h-19a5 5 0 0 1-5-5z" fill="rgba(255,255,255,.82)"></path><path d="M24.500 32h9" stroke="#C96F00" stroke-width="3.600" stroke-linecap="round"></path></svg>
```

### ico-assurance

Écrans : 001, 006, 008, 016, 018, 019 …

```svg
<svg viewBox="0 0 58 58"><path d="M29 13l14 5v10c0 9-6 14.500-14 17-8-2.500-14-8-14-17V18z" fill="#fff"></path></svg>
```

### ico-cadenas

Écrans : 014, 079, 085, 149, 150, 151 …

```svg
<svg viewBox="0 0 58 58"><rect x="15" y="27" width="28" height="20" rx="6" fill="#fff"></rect><path d="M21 27v-6a8 8 0 0 1 16 0v6" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="4.500"></path><circle cx="29" cy="37" r="3.500" fill="#13803B"></circle></svg>
```

### ico-carte

Écrans : 014, 149, 150, 151, 152, 153 …

```svg
<svg viewBox="0 0 58 58"><rect x="10" y="16" width="38" height="27" rx="6" fill="#fff"></rect><path d="M10 25h38" stroke="#4B3FD0" stroke-width="5"></path><path d="M17 35h9" stroke="#4B3FD0" stroke-width="3.400" stroke-linecap="round"></path></svg>
```

### ico-cloche

Écrans : 149, 150, 151, 152, 153, 154 …

```svg
<svg viewBox="0 0 58 58"><g transform="translate(13 13) scale(1.34)" fill="none" stroke="#fff" stroke-width="2.24" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"></path></g></svg>
```

### ico-entreprise

Écrans : 149, 150, 151, 152, 153, 154 …

```svg
<svg viewBox="0 0 58 58"><g transform="translate(13 13) scale(1.34)" fill="none" stroke="#fff" stroke-width="2.24" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M16 10h2a2 2 0 0 1 2 2v8M3 20h19M9 8.500h3M9 12.500h3"></path></g></svg>
```

### ico-entretien

Écrans : 001, 006, 008, 016, 018, 019 …

```svg
<svg viewBox="0 0 58 58"><path d="M41 14a11 11 0 0 0-14 14L14 41a4.200 4.200 0 0 0 6 6l13-13a11 11 0 0 0 14-14l-7 7-6-1.500L32.500 20z" fill="#fff"></path></svg>
```

### ico-feu-rouge

Écrans : 130

```svg
<svg viewBox="0 0 58 58"><rect x="20" y="11" width="18" height="36" rx="8" fill="#fff"></rect><circle cx="29" cy="19.500" r="4" fill="#D8152A"></circle><circle cx="29" cy="29" r="4" fill="#C9CED8"></circle><circle cx="29" cy="38.500" r="4" fill="#C9CED8"></circle></svg>
```

### ico-kilometrage

Écrans : 005, 009, 018, 019, 023, 065 …

```svg
<svg viewBox="0 0 58 58"><path d="M16 42a18 18 0 1 1 26 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"></path><path d="M29 31l8-9" stroke="#fff" stroke-width="4.500" stroke-linecap="round"></path><circle cx="29" cy="31" r="4.500" fill="#fff"></circle></svg>
```

### ico-nuage

Écrans : 014, 279

```svg
<svg viewBox="0 0 58 58"><path d="M19 43a9 9 0 0 1-1-18 12 12 0 0 1 23-1.500A9.800 9.800 0 0 1 40 43z" fill="#fff"></path><path d="M29 28v6M29 38.500h.01" stroke="#DA4408" stroke-width="3.600" stroke-linecap="round"></path></svg>
```

### ico-permis

Écrans : 001, 005, 008, 009, 016, 018 …

```svg
<svg viewBox="0 0 58 58"><rect x="11" y="17" width="36" height="25" rx="5" fill="#fff"></rect><circle cx="21" cy="27" r="4" fill="#13803B"></circle><path d="M15.500 37c.8-3.500 2.800-5 5.500-5s4.700 1.500 5.500 5zM31 25h11M31 32h8" stroke="#13803B" stroke-width="2.500" fill="#13803B" stroke-linecap="round"></path></svg>
```

### ico-plein

Écrans : 005, 009, 023, 065, 088, 186 …

```svg
<svg viewBox="0 0 58 58"><path d="M15 16a4 4 0 0 1 4-4h13a4 4 0 0 1 4 4v29H15z" fill="#fff"></path><rect x="19.500" y="17" width="12" height="9" rx="2" fill="#24272D"></rect><path d="M36 30h3a3 3 0 0 1 3 3v5a3 3 0 0 0 6 0V24l-6-6" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

### ico-pneu

Écrans : 001, 005, 008, 009, 016, 018 …

```svg
<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="15" fill="none" stroke="#fff" stroke-width="7"></circle><circle cx="29" cy="29" r="4.500" fill="#fff"></circle></svg>
```

### ico-restaurer

Écrans : 053, 068

```svg
<svg viewBox="0 0 58 58"><path d="M17 22v-7M17 22h7M17.500 21.500A14 14 0 1 1 15 31" fill="none" stroke="#fff" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

### ico-stationnement

Écrans : 128, 129, 133, 134, 135, 136 …

```svg
<svg viewBox="0 0 58 58"><path d="M23 44V15h9a9 9 0 0 1 0 18h-9" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

### ico-supprimer

Écrans : 113

```svg
<svg viewBox="0 0 58 58"><path d="M16 20h26M25 20v-3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M19 20l1.500 20a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3L39 20M26 27v9M32 27v9" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

### ico-telephone-app

Écrans : 149, 150, 151, 152, 153, 154 …

```svg
<svg viewBox="0 0 58 58"><g transform="translate(13 13) scale(1.34)" fill="none" stroke="#fff" stroke-width="2.24" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.500" width="10" height="19" rx="2.500"></rect><path d="M11 18.500h2"></path></g></svg>
```

### ico-telephone-volant

Écrans : 130

```svg
<svg viewBox="0 0 58 58"><rect x="19" y="11" width="20" height="36" rx="5" fill="#fff"></rect><path d="M27 42h4" stroke="#4B3FD0" stroke-width="3" stroke-linecap="round"></path></svg>
```

### ico-valide

Écrans : 005, 089, 160, 187, 188, 189 …

```svg
<svg viewBox="0 0 58 58"><path d="M17 30l8.500 8.500L42 21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"></path></svg>
```

## 3. Icônes au trait

### affecter

Écrans : 283

```svg
<svg viewBox="0 0 24 24"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"></path></svg>
```

### appareil-photo

Écrans : 118, 126, 146, 212, 220, 244 …

```svg
<svg viewBox="0 0 24 24"><path d="M4 8.500a2 2 0 0 1 2-2h2l1.500-2.500h5L16 6.500h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"></path><circle cx="12" cy="12.500" r="3.600"></circle></svg>
```

### appeler

Écrans : 024, 025, 027, 071, 072, 073 …

```svg
<svg viewBox="0 0 24 24"><path d="M7 3.500l3 5-2 2.500c1 2.500 2.500 4 5 5l2.500-2 5 3c0 2.500-1.500 4-4 4C9.500 20.500 3.500 14.500 3 7.500 3 5 4.500 3.500 7 3.500z"></path></svg>
```

### attention

Écrans : 045, 050, 061, 079, 085, 109 …

```svg
<svg viewBox="0 0 24 24"><path d="M12 4l9 15.500H3zM12 10v4M12 16.800h.01"></path></svg>
```

### attention-message

Écrans : 020

```svg
<svg viewBox="0 0 24 24"><path d="M12 7v6M12 17h.01"></path></svg>
```

### cadenas

Écrans : 283

```svg
<svg viewBox="0 0 24 24"><rect x="5" y="10.500" width="14" height="9.500" rx="2.500"></rect><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"></path></svg>
```

### chargement

Écrans : 107, 119, 191, 214

```svg
<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#D5DCE7" stroke-width="3"></circle><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="#0A62E6" stroke-width="3" stroke-linecap="round"></path></svg>
```

### chargement-message

Écrans : 020

```svg
<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3.500"></circle><path d="M15 3a12 12 0 0 1 11.400 15.700" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"></path></svg>
```

### chevron-bas

Écrans : 041, 047, 048, 049, 050, 055 …

```svg
<svg viewBox="0 0 24 24"><path d="M6 9.500l6 6 6-6"></path></svg>
```

### chevron-droite

Écrans : 003, 011, 060, 061, 062, 086 …

```svg
<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"></path></svg>
```

### chevron-gauche

Écrans : 003, 007, 011, 017, 027, 059 …

```svg
<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"></path></svg>
```

### coche

Écrans : 015, 020, 023, 083, 130, 131 …

```svg
<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"></path></svg>
```

### copier

Écrans : 135, 144

```svg
<svg viewBox="0 0 24 24"><rect x="8.500" y="8.500" width="11" height="11" rx="2.500"></rect><path d="M15.500 5.500a2 2 0 0 0-2-2h-7a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"></path></svg>
```

### crayon

Écrans : 118, 282, 283

```svg
<svg viewBox="0 0 24 24"><path d="M5 19l1-4L16.500 4.500l3 3L9 18z"></path></svg>
```

### croix

Écrans : 016, 020, 022, 049, 058, 059 …

```svg
<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"></path></svg>
```

### desactiver

Écrans : 283

```svg
<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"></circle><path d="M6.500 6.500l11 11"></path></svg>
```

### drapeau-france

Écrans : 024, 025, 026, 072, 073, 079 …

```svg
<svg viewBox="0 0 20 14"><path d="M0 0h7v14H0z" fill="#0A3FA8"></path><path d="M7 0h6v14H7z" fill="#fff"></path><path d="M13 0h7v14h-7z" fill="#E1000F"></path><rect x=".25" y=".25" width="19.500" height="13.500" rx="2.750" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".5"></rect></svg>
```

### e-mail

Écrans : 024, 025, 027, 071, 072, 073 …

```svg
<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"></rect><path d="M4 7.500l8 6 8-6"></path></svg>
```

### effacer

Écrans : 010, 210

```svg
<svg viewBox="0 0 24 24"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"></path></svg>
```

### envoyer-fichier

Écrans : 048, 118, 133, 190, 213, 282

```svg
<svg viewBox="0 0 24 24"><path d="M12 15.500V4M7.500 8.500L12 4l4.500 4.500M4 15.500V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.500"></path></svg>
```

### exporter

Écrans : 001, 018, 019, 037, 236, 237 …

```svg
<svg viewBox="0 0 24 24"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"></path></svg>
```

### flash

Écrans : 213

```svg
<svg viewBox="0 0 24 24"><path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"></path></svg>
```

### horloge

Écrans : 094, 100, 128, 133, 134, 135 …

```svg
<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"></circle><path d="M12 7v5l3.500 2"></path></svg>
```

### hors-ligne

Écrans : 208

```svg
<svg viewBox="0 0 24 24"><path d="M3 3l18 18M8.500 15.500a5 5 0 0 1 7 0M5 12a10 10 0 0 1 4.500-2.600M19 12a10 10 0 0 0-5.500-2.800M12 19.200h.01"></path></svg>
```

### info

Écrans : 047, 052, 053, 054, 055, 073 …

```svg
<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"></circle><path d="M12 11v5M12 8h.01"></path></svg>
```

### info-message

Écrans : 020

```svg
<svg viewBox="0 0 24 24"><path d="M12 11v6M12 7h.01"></path></svg>
```

### loupe

Écrans : 001, 002, 003, 004, 005, 011 …

```svg
<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="M20.5 20.5L16 16"></path></svg>
```

### message

Écrans : 024, 025, 027, 071, 072, 073 …

```svg
<svg viewBox="0 0 24 24"><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4a2 2 0 0 1-2-2z"></path></svg>
```

### partager-ios

Écrans : 204

```svg
<svg viewBox="0 0 24 24"><path d="M12 15V3M7.500 7.500L12 3l4.500 4.500M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"></path></svg>
```

### plus

Écrans : 008, 016, 056, 057, 058, 060 …

```svg
<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg>
```

### reseau

Écrans : 020

```svg
<svg viewBox="0 0 24 24"><path d="M4 9a12 12 0 0 1 16 0M7.500 13a7 7 0 0 1 9 0M12 17.500h.01M4 4l16 16"></path></svg>
```

## 4. Illustrations

Fichiers dans `docs/maquettes/macos/composants/`. Les identifiants de dégradés du fourgon doivent rester uniques dans la page : charger le fichier avec `<img>`, ou préfixer les identifiants.

| Nom | Fichier | Emploi |
|---|---|---|
| fourgon | `fourgon.svg` | utilitaire et poids lourd |
| voiture | `voiture.svg` | voiture |
| compteur-grand | `compteur-grand.svg` | kilométrage (005, 010, 187) |
| compteur-grand-vide | `compteur-grand-vide.svg` | aucun relevé (186) |
| compteur-widget | `compteur-widget.svg` | widget Kilomètres (001) |
| compteur-petit | `compteur-petit.svg` | widget Kilomètres (006), fiche conducteur (024) |
| anneau-flotte | `anneau-flotte.svg` | widget Flotte (001) |
| logo-volant, logo-volant-petit | `docs/identite/logo-volant/` | logo |

Compteurs : le dessin est fixe, seul le nombre change. Anneau : la longueur des arcs suit la répartition réelle, en service vert `#2FB457`, en atelier ambre `#F09A0A`, libre gris `#8B93A1`.
