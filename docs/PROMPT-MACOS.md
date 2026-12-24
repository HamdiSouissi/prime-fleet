# Prime Fleet : refonte macOS, prompt de réalisation

LOT À FAIRE : 0

Tu refais l'interface de Prime Fleet (`C:\laragon\www\prime-fleet`) pour qu'elle soit IDENTIQUE À 100 % aux maquettes validées par Hamdi. Tu n'inventes rien. Tout est écrit dans les documents ci-dessous.

## 1. Lecture obligatoire, dans cet ordre

1. `AGENTS.md`
2. `docs/DESIGN-MACOS.md`, en entier
3. `docs/design-macos/ecrans/<section du lot>.md`, en entier
4. Chaque capture du lot dans `docs/maquettes/macos/ecrans/` : ouvre l'image et regarde-la avant de coder l'écran
5. `docs/maquettes/macos/source/pf.css`
6. `docs/design-macos/ICONES.md` pour les icônes du lot

Ne lis pas les sections des autres lots. N'utilise plus `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/ANIMATIONS.md` ni `docs/maquettes/ecrans/` : c'est l'ancienne charte.

Priorité en cas d'écart : 1) capture, 2) HTML (`source/` ou `planches/`), 3) fiche de l'écran, 4) `DESIGN-MACOS.md`. Signale chaque écart dans ton rapport.

## 2. Règles absolues

- Aucun écran, texte, bouton, icône, couleur, ombre, arrondi ou animation qui ne soit pas dans les documents.
- Les textes sont copiés mot pour mot. Les noms et les nombres des maquettes sont des exemples : les vrais viennent de la base.
- Il manque une information, ou deux documents se contredisent sans que la priorité règle le cas : ARRÊTE-TOI et pose UNE question courte à Hamdi.
- Tu changes l'interface, pas les règles métier. Les actions de l'API, les droits, l'isolation par `entreprise_id`, la CSP et la sécurité restent en place. Seules les nouveautés du § 15 de `DESIGN-MACOS.md` touchent au serveur.
- Aucune fonction existante ne disparaît. Si une fonction actuelle n'a pas de place dans les maquettes, dis-le au lieu de la supprimer.
- CSP `style-src 'self'` : les attributs `style` des maquettes deviennent des classes CSS préfixées `pf-`, avec exactement les mêmes valeurs. Valeur calculée : `element.style.setProperty()`.
- PHP 8.3, CSS et JavaScript natifs. Ni framework, ni bibliothèque, ni étape de construction, ni police externe.
- `textContent` pour toute donnée, jamais `innerHTML`. Requêtes SQL préparées.
- Ne jamais lire `config/config.php`, `node_modules/`, `vendor/`, `storage/`, les `.zip` et les `.log`.
- Ne crée, ne modifie, ne lance et ne supprime aucun test avant le lot 13. Autorisés : `php -l`, `php scripts/migrate.php` et le navigateur.

## 3. Les lots

Un seul lot par conversation. Tu fais uniquement le lot écrit en haut, puis tu t'arrêtes.

| Lot | Contenu | Écrans |
|---|---|---|
| 0 | Préparation : voir § 4 | aucun |
| 1 | Socle : jetons, fond, barre de menus, Dock, fenêtres, widgets vides, feuilles, alertes, menus, champs, boutons, notifications, plaque, téléphone, icônes, animations | 011 à 023, 026, 261 à 265, 278, 279, 293 |
| 2 | Identité et accès : logo, icônes d'installation, loader, connexion, inscription, mots de passe | 028 à 039, 185, 203, 275, 276, 280, 290, 291 |
| 3 | Accueils du gestionnaire, activité, essai, lecture seule, page Plus | 001, 006, 230 à 244, 274, 281, 288 |
| 4 | Fenêtres de détail des widgets du gestionnaire | 245 à 255, 258, 259 |
| 5 | Véhicules | 002, 007, 012, 013, 015, 040 à 069 |
| 6 | Conducteurs | 024, 025, 027, 070 à 088, 268 à 271, 283 |
| 7 | Échéances | 003, 008, 011, 016, 089 à 102 |
| 8 | Coûts et factures | 004, 103 à 127 |
| 9 | Sinistres et amendes | 128 à 148, 266, 267, 282, 284 à 287 |
| 10 | Réglages et abonnement | 149 à 177, 272, 273, 289 |
| 11 | Espace conducteur, hors ligne, installation | 005, 009, 010, 186 à 202, 204 à 229, 256, 257, 260, 277, 292 |
| 12 | E-mails | 178 à 184, 280 |
| 13 | Nettoyage et contrôle final : voir § 6 | tous |

Un écran cité dans deux lots : le composant est construit au premier, branché aux vraies données au second.

## 4. Lot 0 : préparation

1. Lance `git status`. Les fichiers nouveaux ou modifiés dans `docs/DESIGN-MACOS.md`, `docs/PROMPT-MACOS.md`, `docs/design-macos/`, `docs/maquettes/macos/` et `docs/identite/logo-volant/` sont normaux : ce sont les références de cette refonte. S'il y a d'autres changements non commités, arrête-toi et demande.
2. Crée la branche `feature/design-macos` et commite d'abord ces références : `docs: ajoute les références du design macOS`. Tous les lots partent d'elle, une sous-branche par lot : `feature/design-macos-lot-1`, etc.
3. Avec `git mv`, déplace `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md` et `docs/ANIMATIONS.md` dans `docs/archive-charte-1/`. Ne supprime rien.
4. Dans `AGENTS.md`, remplace la ligne de la carte du dépôt qui cite `docs/DESIGN.md` et toute la section « Design (règle 0 bis — absolue) » par ceci :

   - `docs/DESIGN-MACOS.md`, `docs/design-macos/`, `docs/maquettes/macos/`, `docs/identite/logo-volant/` : références absolues de design

   ## Design (règle 0 bis — absolue)
   1. Avant toute ligne d'interface, lire `docs/DESIGN-MACOS.md`, la fiche des écrans concernés dans `docs/design-macos/ecrans/` et regarder leurs captures.
   2. Priorité : 1) capture, 2) HTML de `docs/maquettes/macos/source/` ou `planches/`, 3) fiche de l'écran, 4) `DESIGN-MACOS.md`.
   3. Reproduction 100 % à l'identique. Aucun élément, couleur, animation, icône, texte ou écran inventé.
   4. Écran ou état non couvert : s'arrêter et poser UNE question courte à Hamdi avant de coder.
   5. `docs/archive-charte-1/` et `docs/maquettes/ecrans/` : ancienne charte, ne plus s'en servir.

5. Copie, sans les modifier : `composants/icones.svg`, `fourgon.svg`, `voiture.svg`, `fond-*.svg`, les compteurs et l'anneau vers `public/assets/icons/` ; `composants/plaque.js` vers `public/assets/js/plaque.js` ; les fichiers de `docs/identite/logo-volant/` vers `public/assets/brand/` et `public/assets/icons/`.
6. Dresse le tableau des écarts entre les fonctions actuelles de l'application et les 293 écrans : fonction sans écran, écran sans fonction. Ne code rien pour les combler : pose tes questions dans le rapport.

## 5. Méthode pour les lots 1 à 12

1. Cherche le code actuel avec `rg -n`. Lis seulement les plages utiles.
2. Annonce en dix lignes au plus : fichiers touchés, composants réutilisés, questions éventuelles.
3. Construis les écrans un par un, dans l'ordre des numéros, ordinateur puis téléphone. Réutilise les composants du lot 1 : aucune copie de style.
4. Branche les vraies données et tous les états de la fiche : vide, chargement, erreur, refus, lecture seule.
5. Augmente `$assetVersion` dans `public/index.php` et la version de `public/sw.js` ; ajoute les nouveaux fichiers à la liste du service worker.
6. Compare CHAQUE écran avec sa capture : navigateur à 1440 × 900 pour l'ordinateur, 390 × 844 pour le téléphone. Vérifie position, taille, espacement, arrondi, couleur, graisse, texte, icône. Écart de plus de 2 px ou texte différent : corrige.
7. Vérifie aussi à 1280 × 800, 1920 × 1080, 360 × 740 et 768 × 1024, au clavier seul, avec « Réduire les animations » activé, et une console sans erreur, y compris de CSP.
8. `php -l` sur chaque fichier PHP modifié.
9. Commits en français, Conventional Commits, un changement logique par commit. Pas de fusion dans `main`, pas de `push --force`.

## 6. Lot 13 : contrôle final

1. Supprime le CSS, les icônes et le code de l'ancienne charte qui ne servent plus, après une recherche qui prouve qu'ils ne sont plus utilisés. Parmi eux, l'ancien logo : `compteur-icone*`, `compteur-logo*` et `compteur-apple-touch*` dans `public/assets/brand/` et `public/assets/icons/`. Garde `compteur-grand.svg`, `compteur-grand-vide.svg`, `compteur-petit.svg` et `compteur-widget.svg` : ce sont les compteurs de kilométrage de la nouvelle charte.
2. Repasse les 293 écrans, un par un, contre les captures.
3. Mets à jour les tests existants touchés par la refonte et lance la passe complète.
4. Rapport final dans `docs/RAPPORT-Design-macOS.md`.

## 7. Fin de lot

Réponds avec, et rien d'autre :

- un tableau : numéro d'écran, conforme oui ou non, écart restant ;
- les fichiers modifiés ;
- les questions à Hamdi ;
- ce qu'Hamdi doit ouvrir pour vérifier, étape par étape.

Ne dis jamais qu'un écran est conforme sans l'avoir comparé à sa capture. Puis arrête-toi : le lot suivant commence seulement quand Hamdi a validé celui-ci.
