# Écrans 294 à 305 : ajouter un véhicule par photo

Validés par Hamdi le 27 décembre 2026. Complète `docs/DESIGN-MACOS.md`, à lire avant.
Prompt de réalisation : `docs/PROMPT-PHOTO-VEHICULE.md`.

| Source | Contenu |
|---|---|
| `docs/maquettes/macos/ecrans/` | Une capture par écran, noms ci-dessous |
| `docs/maquettes/macos/planches/294-305-photo-vehicule.html` | HTML exact des 12 écrans, à ouvrir dans un navigateur |
| `docs/maquettes/macos/source/photo.css` | Mesures et animations (`ph-…`) propres à ces écrans, en complément de `pf.css` |
| `docs/maquettes/macos/canevas-photo/` | Sources du canevas animé. `Main.dc.html` (téléphone) et `Ordinateur.dc.html` donnent les durées et l'enchaînement. Les adresses `/_blob/…` ne marchent que dans le canevas |
| `docs/maquettes/macos/composants/photo-fourgon.svg` | Fausse photo de démonstration. **Ne jamais la copier dans `public/`** |

Les noms, la plaque et les nombres sont des exemples. Les textes sont exacts.

## Téléphone (390 × 844)

| N° | Capture | Quand | Commandes |
|---|---|---|---|
| — | bande « Remplir avec une photo », sous-titre « Plaque, marque, modèle et type » | En haut de « Nouveau véhicule » (058), sans photo. Visible dans `Main.dc.html`, état `debut` | La bande → 294 |
| 294 | `mobile-294-cadrer.jpg` | Appareil photo ouvert | Annuler → formulaire ; éclair ; déclencheur → 295 ; choisir une photo |
| 295 | `mobile-295-verifier-la-photo.jpg` | Photo prise | Reprendre → 294 ; Utiliser la photo → 296 |
| 296 | `mobile-296-lecture-de-la-photo.jpg` | Lecture en cours, saisie possible | Annuler → formulaire sans photo |
| 297 | `mobile-297-champs-a-verifier.jpg` | Lecture réussie | Reprendre → 294 |
| 298 | `mobile-298-plaque-illisible.jpg` | La plaque n'a pas été lue | Reprendre → 294 |
| 299 | `mobile-299-plaque-deja-enregistree.jpg` | La plaque lue existe déjà | Corriger la plaque |
| 300 | `mobile-300-liste-avec-photo.jpg` | Liste 056, véhicule avec photo | Ligne → 301 |
| 301 | `mobile-301-fiche-avec-photo.jpg` | Fiche 007, véhicule avec photo | Identiques à 007 |

Une fois tous les champs vérifiés, la bande dit « Photo du véhicule » et « Elle illustre le véhicule. ».

## Ordinateur

| N° | Capture | Quand | Commandes |
|---|---|---|---|
| 302 | `ordinateur-302-nouveau-vehicule-photo.jpg` | « Nouveau véhicule » (012), sans photo | « Remplir avec une photo » → choix d'un fichier |
| 303 | `ordinateur-303-lecture-de-la-photo.jpg` | Lecture en cours | Annuler → 302 |
| 304 | `ordinateur-304-champs-a-verifier.jpg` | Lecture réussie | Reprendre → choix d'un fichier |
| 305 | `ordinateur-305-liste-et-fiche-avec-photo.jpg` | Liste et fiche 002, véhicule avec photo | Identiques à 002 |

La fenêtre 302 à 304 garde les 900 px de large de l'écran 012 ; la maquette est montrée sur un fond de 1060 × 760.

## Accueil sur grand écran

`ordinateur-001-accueil-large-1920.jpg`, `…-2560.jpg` et `…-3440.jpg` montrent l'écran 001 après la correction de largeur. Seules les largeurs changent : contenus, tailles de texte et écarts sont ceux de 001.
