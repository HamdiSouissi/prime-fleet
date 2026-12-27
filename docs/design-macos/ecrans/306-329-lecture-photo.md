# Écrans 306 à 329 : compteur, anomalie et documents lus en photo

Validés par Hamdi le 27 décembre 2026. Complète `docs/DESIGN-MACOS.md`, à lire avant.
Prompt de réalisation : `docs/PROMPT-LECTURE-PHOTO.md`. Plan : `docs/PLAN-LECTURE-PHOTO.md`.

| Source | Contenu |
|---|---|
| `docs/maquettes/macos/ecrans/` | Une capture par écran, noms ci-dessous |
| `docs/maquettes/macos/planches/306-329-lecture-photo.html` | HTML exact des 24 écrans, à ouvrir dans un navigateur |
| `docs/maquettes/macos/source/pf.css` et `photo.css` | Feuilles existantes. Aucune nouvelle feuille : le reste est en `style` dans la planche |
| `docs/maquettes/macos/canevas-lecture/` | Sources du canevas https://claude.ai/artifact/KeSf7SRnLYBTNVyUj3hs2G. Les adresses `/_blob/…` ne marchent que dans le canevas |
| `docs/maquettes/macos/composants/exemples-lecture/` | Fausses photos et plaques d'exemple. **Ne jamais les copier dans `public/`** |

**Ces écrans ont été dessinés avant la barre « Mes photos du jour ».** Sa place est dans `330-339-photos-du-jour.md`, qui l'emporte pour ce point.

Les noms, plaques, dates, nombres et fichiers sont des exemples. Le prénom « Claire » est celui du gestionnaire de l'entreprise.
Les captures de plus de 844 px de haut montrent la page entière : elle défile sur le téléphone.

## A. Compteur

| N° | Capture | Quand | Commandes |
|---|---|---|---|
| 306 | `mobile-306-touche-photo-du-clavier.jpg` | Écran 010, touche « Photo » dans la case vide à gauche du 0 | Photo → 307 |
| 307 | `mobile-307-cadrer-le-compteur.jpg` | Appareil photo ouvert | Annuler → 306 ; éclair ; choisir une photo ; déclencheur → 308 |
| 308 | `mobile-308-lecture-du-compteur.jpg` | Lecture en cours, clavier utilisable | Annuler → 306 sans photo |
| 309 | `mobile-309-compteur-lu.jpg` | Nombre lu | Reprendre → 307 ; Enregistrer |
| 310 | `mobile-310-compteur-illisible.jpg` | L'IA a répondu, sans nombre sûr | Reprendre → 307 ; clavier |
| 311 | `ordinateur-311-saisir-le-kilometrage-compteur-lu.jpg` | Fenêtre 187, photo déposée et lue | Remplacer → choix d'un fichier |

## B. Anomalie

| N° | Capture | Quand | Commandes |
|---|---|---|---|
| 312 | `mobile-312-bande-decrire-avec-une-photo.jpg` | Écran 217, bande en haut | Bande → 313 |
| 313 | `mobile-313-photographier-l-anomalie.jpg` | Appareil photo ouvert, sans petit repère | Annuler → 312 ; déclencheur → 314 |
| 314 | `mobile-314-lecture-de-la-photo.jpg` | Lecture en cours, photo déjà jointe | Annuler : lecture arrêtée, photo gardée |
| 315 | `mobile-315-conseils-et-proposition.jpg` | Photo lue, conseil orange | Reprendre → 313 |
| 316 | `mobile-316-voyant-rouge-conseils.jpg` | Photo lue, conseil rouge | Appeler ; Reprendre → 313 |
| 329 | `mobile-329-sans-photo-conseils-selon-le-texte.jpg` | Sans photo, conseil trouvé dans la description | Appeler |
| 324 | `mobile-324-anomalie-envoyee-conseils-gardes.jpg` | Après l'envoi (218), avec un conseil | Appeler ; Revenir à l'accueil |
| 317 | `ordinateur-317-signaler-une-anomalie-conseils-et-proposition.jpg` | Fenêtre 193, 980 px, conseils à droite | Reprendre → choix d'un fichier |

## C. Documents d'un véhicule

| N° | Capture | Quand | Commandes |
|---|---|---|---|
| 325 | `ordinateur-325-ajouter-un-document-trois-facons.jpg` | Fenêtre 048 sans fichier | Scanner → 326 ; photo ; PDF ; glisser un fichier |
| 326 | `ordinateur-326-scanner-avec-la-camera.jpg` | Webcam ouverte | Annuler → 325 ; Prendre la photo → 318 |
| 318 | `ordinateur-318-lecture-du-document.jpg` | Lecture en cours, champs utilisables | Annuler : lecture arrêtée, fichier gardé |
| 319 | `ordinateur-319-assurance-lue-echeance-a-creer.jpg` | Assurance, aucune échéance ouverte | Interrupteur ; Ajouter le document |
| 320 | `ordinateur-320-controle-technique-lu-echeance-a-renouveler.jpg` | Une échéance ouverte plus ancienne | Interrupteur ; Ajouter le document |
| 321 | `ordinateur-321-le-document-porte-une-autre-plaque.jpg` | Plaque lue différente de celle du véhicule | Interrupteur éteint au départ |
| 327 | `mobile-327-ajouter-un-document-trois-facons.jpg` | Feuille 060 sans fichier | Scanner → 328 ; photo ; PDF |
| 328 | `mobile-328-scanner-le-document.jpg` | Appareil photo ouvert, sans petit repère | Annuler → 327 ; déclencheur → lecture |
| 322 | `mobile-322-document-lu-echeance-proposee.jpg` | Document lu | Interrupteur ; Ajouter le document |
| 323 | `mobile-323-document-illisible.jpg` | L'IA a répondu sans rien d'utile | Saisie à la main |

La lecture en cours sur téléphone (sans capture) reprend la carte du fichier de 322 avec le rond de 318, « Lecture du document… » et le bouton « Annuler ».

## Textes des états sans capture

Ils reprennent la forme de l'état voisin. Aucun autre texte n'est à inventer.

| Situation | Texte |
|---|---|
| Compteur, lecture indisponible | « Lecture indisponible » / « Tapez le chiffre, la photo est gardée. » (à la place des deux lignes de 310) |
| Anomalie, rien de reconnu | Bande « Photo jointe » / « Décrivez ce que vous constatez. », Reprendre |
| Anomalie, lecture indisponible | Bande « Lecture indisponible » / « Décrivez l'anomalie, la photo est gardée. » |
| Anomalie, tout vérifié | Bande « Photo jointe » / « Elle part avec le signalement. », Reprendre |
| Document, lecture indisponible | « Lecture indisponible. Remplissez les champs, le fichier est gardé. » (à la place du texte de 323) |
| Échéance déjà enregistrée à cette date | Carte de l'échéance sans interrupteur : « Échéance déjà enregistrée » / « Assurance, le 31 mars 2027. » |
| Date lue déjà passée | Interrupteur éteint, sous-titre « Ce document est expiré depuis le 31 mars 2026. » |
| Contre-visite | Sous-titre « Contre-visite à faire avant le 17 février 2027. » |

## Écart voulu avec les captures

L'application dit « Claire est au courant » et « Claire reçoit le message tout de suite », sans accord au féminin ou au masculin. Les captures 312 à 329 montrent l'ancienne formule « est prévenue ». **Garder les textes actuels de l'application.**
