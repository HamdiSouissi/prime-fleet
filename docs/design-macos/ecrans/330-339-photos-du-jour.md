# Écrans 330 à 339 : les photos du jour, une part par compte

Validés par Hamdi le 27 décembre 2026. Complète `306-329-lecture-photo.md`, à lire avant.
Règle de calcul et comportement : `docs/PROMPT-LECTURE-PHOTO.md`, § 4.2.

| Source | Contenu |
|---|---|
| `docs/maquettes/macos/ecrans/` | Une capture par écran, noms ci-dessous |
| `docs/maquettes/macos/planches/330-339-photos-du-jour.html` | HTML exact des 10 écrans |
| `docs/maquettes/macos/canevas-lecture/Limite*.dc.html` | Sources du canevas, lignes « D » |

Les noms, plaques et nombres sont des exemples : une entreprise d'un gestionnaire et deux conducteurs, 20 photos par jour, donc 8, 6 et 6.

| N° | Capture | Quand | Barre |
|---|---|---|---|
| 330 | `mobile-330-compteur-de-photos-saisie-du-kilometrage.jpg` | Saisie du kilométrage (010, 306) | Entre la carte noire et le clavier |
| 331 | `mobile-331-compteur-de-photos-appareil-photo.jpg` | Appareil photo (307, et tous les autres qui servent à une lecture) | Au-dessus du déclencheur, version sombre |
| 332 | `mobile-332-limite-atteinte-kilometrage.jpg` | Photo prise, limite atteinte | Pleine, orange |
| 333 | `mobile-333-compteur-de-photos-anomalie.jpg` | Anomalie (217, 312), une photo restante | Sous la bande, orange |
| 334 | `mobile-334-limite-atteinte-anomalie.jpg` | Photo jointe, limite atteinte | Pleine, orange |
| 335 | `mobile-335-compteur-de-photos-document.jpg` | Ajouter un document (327) | Sous les trois choix |
| 336 | `ordinateur-336-compteur-de-photos-document.jpg` | Ajouter un document (325) | Dans le cadre de dépôt, sous la phrase |
| 337 | `ordinateur-337-limite-atteinte-document.jpg` | Fichier joint, limite atteinte | Sous le fichier, avec une phrase |
| 338 | `ordinateur-338-reglages-part-de-chaque-compte.jpg` | Réglages, « Lecture des factures » (154) | Total, puis une ligne par compte |
| 339 | `mobile-339-reglages-un-compte-a-sa-limite.jpg` | Même réglage sur téléphone (171) | Total, puis une ligne par compte |

## La barre

« Mes photos du jour **2 / 6** » à gauche, le reste à droite, la jauge dessous. Elle se remplit avec les photos **utilisées**.

| Reste | Jauge et icône | Texte à droite |
|---|---|---|
| 2 ou plus | bleu `#0A62E6`, blanc sur l'appareil photo | « 4 restantes » |
| 1 | orange `#D98200`, `#FFB020` sur l'appareil photo | « 1 restante » |
| 0 | orange, pleine | « Limite atteinte » |

Sur l'écran du kilométrage, les touches du clavier passent de 56 à 50 px pour lui laisser la place.

## Écrans existants qui reçoivent la même barre, sans capture propre

| Écran | Place |
|---|---|
| 306 à 310 | Comme 330, dans tous les états |
| 311, kilométrage sur ordinateur | Sous le champ « Photo du compteur » |
| 312 à 317, 329, anomalie | Sous la bande. Avec un conseil affiché, sous le bloc de conseils : le conseil passe toujours en premier |
| 213, appareil photo du conducteur, pour une facture | Comme 331. Pas pour un plein : sa photo n'est pas lue |
| 190, envoyer une facture | Sous le cadre de dépôt |
| 107, 192, 214, lecture d'une facture | Sous « Lecture de la facture… » |
| 133, ajouter une amende | Sous le cadre de dépôt |
| 294, 302, photo d'un véhicule | Appareil photo : comme 331. Ordinateur : sous « Remplir avec une photo » |
| 313, 328, 326, appareils photo | Comme 331 ; sur ordinateur, entre l'image et les boutons |

Documents : une fois le fichier choisi, la barre ne s'affiche que si la limite est atteinte (337).

## Textes quand la limite est atteinte

| Écran | Texte |
|---|---|
| Kilométrage | « Photo jointe, non lue » / « Tapez le chiffre du compteur. » |
| Anomalie | « Photo jointe » / « Décrivez ce que vous constatez. » |
| Document | « joint, non lu », puis « Remplissez les champs. Le fichier est gardé comme justificatif. » |
| Facture (sans capture) | « Remplissez les champs. La photo est gardée. » |
| Avis d'amende (sans capture) | « Remplissez les champs. L'avis est gardé. » |
| Photo d'un véhicule (sans capture) | « Remplissez les champs. La photo est gardée. » |

Dans les réglages : « Chaque part dépend du nombre de comptes actifs. Remise à zéro à minuit. » Le rôle s'écrit « Gestionnaire » ou « Conducteur », suivi du pourcentage arrondi.

L'écran 339 est montré en 980 px de haut : il défile sur le téléphone.
