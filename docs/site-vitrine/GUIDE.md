# Site vitrine Prime Fleet : guide de référence

Statut : **design validé par Hamdi le 25/12/2026** (version 6).
Maquette : https://claude.ai/artifact/8wYU6WcXraky9GwoEqcQN2 (page « Version 6, validée », notes 6A à 6I). Le canevas est privé : tout ce qu'il faut pour réaliser le site est dans ce dossier.

| Élément | Rôle |
|---|---|
| `demo/index.html`, `demo/site.css`, `demo/site.js` | **La référence.** Page complète, sans dépendance, contrôlée au pixel contre la maquette à 1440 et 390 px. À reprendre tel quel. |
| `demo/img/`, `demo/fonts/` | Images, icônes, logo, image de partage, police Inter et sa licence. |
| `captures/` | Rendus attendus : pages entières, étapes du hero, blocs, menu mobile. |
| `PROMPT.md` | Le message à donner à l'agent. |

En cas d'écart, l'ordre de priorité est : `demo/`, puis ce guide, puis `captures/`.

## 1. Règles

- Reproduction identique : aucun bloc, texte, couleur, icône, animation ou chiffre inventé, retiré ou reformulé.
- Aucune illustration ajoutée. Les seules images sont celles de `demo/img/`.
- Interface en français, commentaires en français.
- Aucun appel externe : ni police distante, ni bibliothèque, ni mesure d'audience, ni cookie.
- Aucun attribut `style` ni script dans le HTML. Les valeurs calculées passent par `element.style` dans `site.js`.

## 2. Matière

**Police** : Inter partout, fichier `inter-latin-opsz-normal.woff2`. Ne pas la remplacer par celle de l'application (`inter-latin-wght-normal`) : elle n'a pas l'axe optique, les grands titres deviennent environ 9 % plus larges et les coupures de ligne changent. Seul l'avis de contravention utilise la police à chasse fixe du système.

| Usage | Taille | Graisse | Interlettrage |
|---|---|---|---|
| Titre du hero | `clamp(43px, min(6.2vw, 10vh), 88px)` | 720 | -0,058em |
| Titres de bloc | `clamp(35px, 4.7vw, 64px)` | 700 | -0,045em |
| Titre final | `clamp(42px, 6.6vw, 92px)` | 700 | -0,045em |
| Titres de carte | 22px | 680 | -0,025em |
| Chapeau | `clamp(17px, 1.5vw, 20px)` | 400 | -0,011em |
| Texte | 17px, interligne 1,5 | 400 | -0,011em |
| Prix | 84px | 700 | -0,055em |

**Couleurs** : fond bleu `#8FB4DE` avec `fond-ordinateur.svg` et un voile blanc bleuté à 36 % ; fond clair `#F4F7FB` ; noir `#141414` et `#16171A` ; rouge `#D8152A` (`#E5202E` pour la pastille du forfait et les coches) ; bleu d'action `#0A62E6` ; texte secondaire `#4B505A`.

**Formes** : contenu large de 1180px maximum (en-tête 1240px), marges de 24px. Les blocs clairs ont des coins de 44px et recouvrent les blocs bleus de 44px (34px sur mobile). Cartes 34px, forfaits 36px, boutons en capsule.

**Seuils** : 1120px (menu replié), 1080px (colonnes resserrées), 899px (une colonne, « Se connecter » passe dans le menu).

## 3. Les blocs, dans l'ordre

Les textes exacts sont dans `demo/index.html`.

### 6I (haut). En-tête
Barre blanche fixe en haut, 84px puis 70px dès 10px de défilement (70px sur mobile). Logo, 6 liens (L'application `#journee`, Rappels `#rappels`, Conducteurs `#mobile`, Amendes `#amendes`, Tarifs `#tarifs`, Questions `#questions`), « Se connecter » en contour, « Essayer gratuitement » noir, rouge au survol. Sous 1120px : bouton à deux traits qui se croisent ; le menu se ferme au choix d'un lien, avec Échap ou au toucher en dehors.

### 6A. Hero : « Votre flotte, au doigt et à l'œil. »
Titre, chapeau et deux boutons centrés, puis un ordinateur portable et un téléphone dessinés en CSS, avec les vrais écrans de l'application.

*Ouverture, une seule fois* : textes en 0,9 s décalés de 0,1 s ; capot de -86° à 0° en 1,5 s ; écran qui s'allume à 0,75 s ; téléphone qui arrive à 1 s.

*Film*, en boucle, seulement quand la scène est visible. Il commence après 1,5 s et une fois les images chargées :

| Étape | Ordinateur | Téléphone | Durée | Effet |
|---|---|---|---|---|
| 1 | Accueil | Accueil conducteur | 2600 ms | |
| 2 | Accueil | Photo de la facture | 2000 ms | glisse de la droite |
| 3 | Accueil | Facture lue | 2600 ms | glisse |
| 4 | Accueil | Mes factures | 2600 ms | notification « Nouvelle facture » |
| 5 | Factures à vérifier | Mes factures | 3000 ms | la fenêtre s'ouvre depuis le widget |
| 6 | Toutes les factures | Accueil conducteur | 3200 ms | la fenêtre s'ouvre depuis le Dock |
| 7 | Accueil | Compteur | 2400 ms | fondu |
| 8 | Accueil | Relevé enregistré | 2600 ms | notification « Kilométrage saisi » |
| 9 | Kilomètres | Relevé enregistré | 3200 ms | la fenêtre s'ouvre depuis le widget |
| 10 | Échéances | Accueil conducteur | 3200 ms | la fenêtre s'ouvre depuis le Dock |

Au défilement, la scène s'incline jusqu'à 7° et grossit de 5 %. Sans animation, l'étape 4 reste affichée.

### 6B. « Le café est encore chaud, vous savez déjà tout. »
Mosaïque de 12 colonnes : Le mois entier (5), Le coût réel (4), Les kilomètres (3), Les papiers (4), Vos conducteurs, en direct (8).
Barres qui montent à l'apparition ; aiguille et total de 0 à 18 240 en 1,5 s ; papiers qui s'écartent au survol ; fil qui avance toutes les 3,2 s, 3 lignes visibles sur 4.

### 6C. « Elle insiste, pour que vous n'ayez pas à y penser. »
Quatre moments : 30 jours, 15 jours, 3 jours, Dépassé. La date et la pile de notifications changent ensemble. Au premier passage, défilement automatique toutes les 1,7 s ; il s'arrête dès que le visiteur choisit un moment.

### 6D. « Le conducteur a la sienne. »
Six téléphones en éventail. Avance toutes les 3,4 s quand le bloc est visible ; pause au survol, arrêt définitif au premier clic. Les flèches et le clic sur un téléphone changent l'écran, son nom et sa phrase.

### 6E. « Côté conducteur, quatre boutons. »
Kilométrage et Facture à gauche, Plein et Anomalie à droite, téléphone au centre. Un bouton ouvre son écran depuis son icône en 0,62 s ; un second appui le referme. Sur mobile, le téléphone passe au-dessus, les boutons en deux colonnes, sans leur phrase.

### 6F. « L'avis arrive sans nom. Il repart avec le bon. »
Un trait bleu descend sur l'avis en 2,6 s. Date à 0,9 s, plaque à 1,45 s, montant à 2,25 s : chaque information est surlignée et sa ligne apparaît à droite. « Désigner Pierre » devient « Pierre est désigné », « Relire l'avis » rejoue la lecture.

### 6G. « Un prix par taille de flotte. Tout est inclus. »

| Véhicules | Mensuel HT | Annuel HT |
|---|---|---|
| Jusqu'à 5 | 29 € | 290 € |
| Jusqu'à 15 | 59 € | 590 € |
| Jusqu'à 30 | 99 € | 990 € |

Curseur de 1 à 30, 12 au départ. Le forfait adapté devient noir, plus haut, avec la pastille « Pour vos N véhicules » et le coût par véhicule et par mois. Les plus petits affichent « Trop petit pour N véhicules », les plus grands « De la place pour grandir ». En annuel : « HT par an, au lieu de … € ». Pour un seul véhicule : « Pour votre véhicule ». Les montants sont écrits par le serveur, dans `data-mois` et `data-an`.

### 6H. « Demandez-lui. »
Champ de recherche façon Spotlight et 6 questions. La première est ouverte, une seule à la fois. La recherche ignore les accents et regarde la question, la réponse et les mots de `data-mots`. Sans résultat : « Pas de réponse toute prête. Écrivez-nous, une personne vous répondra. »

### 6I (bas). « Faites-lui une place dans votre Dock. »
Dock de verre de 5 icônes (3 sur mobile), l'icône Prime Fleet rebondit une fois en 1,5 s. Deux boutons, puis le pied de page : logo, Nous écrire, Mentions légales, Conditions de vente, Données personnelles, © Prime Vision Solutions.

## 4. Accessibilité et robustesse

- Mouvement réduit : ni animation, ni défilement automatique, tous les contenus visibles.
- Sans JavaScript : la page se lit en entier, toutes les réponses sont ouvertes, les prix mensuels affichés.
- Clavier : tout s'atteint, contour visible, lien « Aller au contenu ».
- Zones de toucher de 44px au minimum. Aucun défilement horizontal de 360 à 1920px.

## 5. Liens

| Lien de la démo | Destination du site |
|---|---|
| `#inscription` | `essai_url` de la configuration |
| `#connexion` | `app_url` de la configuration |
| `#mentions-legales`, `#conditions-de-vente`, `#donnees-personnelles` | `/mentions-legales`, `/conditions-de-vente`, `/donnees-personnelles` |
| Nous écrire, Demander une démonstration | `mailto:` avec `contact_email` |

L'application s'ouvre aujourd'hui sur la connexion, qui contient « Créer mon espace ». Aucune adresse n'ouvre directement l'inscription : `essai_url` mène donc d'abord à la connexion. Un lien direct demande une petite modification de l'application, sur une branche à part et avec l'accord de Hamdi.

## 6. Pages légales

Elles ne sont pas dans la maquette. Présentation : même en-tête (les ancres deviennent `/#tarifs`, etc.), fond clair, titre au style des titres de bloc, texte de 17px sur 720px au maximum, même pied de page. Rien d'autre.

Informations connues : PRIME VISION SOLUTIONS, SASU, 25 rue de Ponthieu, 75008 Paris ; SIRET 13049357000019 ; RCS Paris 130 493 570 ; TVA FR71130493570 ; directeur de la publication Ahmed Mokadem ; 01 88 31 89 12 ; contact@primevisionsolutions.fr. Hébergeur : IONOS SARL, 7 place de la Gare, 57200 Sarreguemines, 09 70 80 89 11.

À fournir par Hamdi, et à faire relire par un professionnel : capital social, conditions de vente, texte sur les données personnelles. Tant qu'un texte manque, la page affiche `[À COMPLÉTER]` et le site reste en `noindex`.

## 7. À confirmer avant la mise en ligne

- Nom de domaine du site et adresse de production de l'application.
- Chaque promesse du site doit être vraie dans l'application en production : rappels à 30, 15 et 3 jours puis chaque lundi, saisie hors ligne, lecture des factures et des avis, essai de 14 jours sans carte, lecture seule ensuite, données gardées 90 jours, exports.
- Paiement Stripe actif avec les trois forfaits (`docs/STRIPE.md` de l'application).
