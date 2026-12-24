# Refonte macOS : questions et choix faits

Une ligne par information manquante ou point bloqué pendant les lots 1 à 13. Hamdi tranche à la fin.

| # | Lot | Écran | Problème | Choix fait | Fichier concerné |
|---|---|---|---|---|---|
| 1 | 1 | 261, 262, 015 | Les raccourcis ⌘1 à ⌘5, ⌘D et ⌘R sont déjà pris par le navigateur (onglets, favoris, recharger). | Affichés comme sur la maquette ; la touche seule (1, 2, D, R…) agit quand le menu est ouvert. Ctrl + , ouvre Réglages partout. | public/assets/js/ui.js |
| 2 | 1 | 002, 001 | Le point sous une icône du Dock : la maquette ne marque que l’application au premier plan. | Point sous l’application au premier plan et sous une fenêtre réduite, pour la retrouver. | public/assets/js/bureau.js |
| 3 | 2 | 029, 033 | Aucune maquette de champ manquant à l'inscription | Message rouge sous le champ (classe .er de la maquette), textes au plus près de l'existant ; le bandeau rouge de 030 sert aux refus du serveur | public/assets/js/screens/auth.js |
| 4 | 2 | 276, 291 | Lien expiré : écran d'arrivée non dessiné | Écran 031 avec le bandeau rouge de 030 et le texte de la fiche | public/assets/js/screens/auth.js |
| 5 | 2 | 280 | Le logo de l'e-mail ne peut pas être un SVG dans les messageries | Même symbole exporté en PNG et joint au message | public/assets/brand/symbole-email.png, src/Services/ModeleEmail.php |
| 6 | 2 | 280 | Adresse du lien : app.public_url peut être vide en local | Le lien utilise app.public_url, sinon l'adresse de la page qui a fait la demande (origine déjà contrôlée). Renseigner app.public_url en production | src/Api/routes-compte.php |
| 7 | 3 | 230 à 232 | La maquette ne dit pas quand on passe d’un accueil à l’autre | Pas de véhicule ou pas de conducteur : 230. Les deux mais aucune échéance ni activité : 231. Sinon 001 ou 232 | public/assets/js/screens/accueil.js |
| 8 | 3 | 006 | La fiche ouvre 165 avec l’avatar, DESIGN-MACOS § 9.2 et 022 ouvrent les notifications | L’avatar ouvre les notifications (022) ; Réglages reste dans « Plus » | public/assets/js/screens/accueil.js |
| 9 | 3 | 019, 022 | Pas de dessin pour une notification lue | La carte lue est légèrement estompée | public/assets/css/mac.css |
| 10 | 3 | 019, 022 | Date limite de conservation non précisée | Les notifications qui ne concernent pas une échéance sont effacées après 90 jours | src/Support/PurgeService.php |
| 11 | 3 | 235, 244 | Une facture jointe sans coût ne peut pas devenir une dépense | Le coût est demandé quand un fichier est joint | public/assets/js/screens/activite.js |
| 12 | 3 | 243 | Une fois l’anomalie prise en charge, le bouton principal du téléphone n’est pas dessiné | « Répondre à (prénom) » ouvre une feuille avec le champ de 234 | public/assets/js/screens/activite.js |
| 13 | 3 | 234, 243 | Agrandissement d’une photo non dessiné | Photo en grand sur voile sombre, boutons existants Fermer, précédente, suivante | public/assets/js/screens/activite.js |
| 14 | 3 | 001 | Entre 1 000 et 1 360 px de large, les 4 colonnes de widgets sont trop étroites et coupent les textes | Deux colonnes avec défilement jusqu’à 1 359 px (DESIGN-MACOS prévoyait 1 279 px) | public/assets/css/mac.css |
| 15 | 3 | 236, 237 | Un compte dont le paiement est refusé est aussi en lecture seule | Pastille « Lecture seule » affichée, mais la feuille « Votre essai est terminé » ne s’ouvre pas toute seule | public/assets/js/app.js |
| 16 | 3 | 001 | Écran 114 (exporter) prévu au lot 8 | Le bouton partager ouvre Coûts en attendant le lot 8 | public/assets/js/screens/accueil.js |
| 17 | 4 | 245, 247, 249 | Plus de lignes que la maquette dans une vraie flotte | Toutes les alertes, l’atelier et les véhicules libres sont listés, puis « N autres » ; la feuille défile | public/assets/js/screens/details.js |
| 18 | 4 | 248 | « Sara M. prévenue » demande le genre du conducteur, inconnu | « conducteur prévenu » pour tout le monde | public/assets/js/screens/details.js |
| 19 | 4 | 245 à 257 au téléphone | Seuls Coût et Anomalies sont dessinés au téléphone | Même feuille pour Kilomètres, Amendes et sinistres, Kilométrage non saisi | public/assets/js/screens/details.js |
| 20 | 4 | 254 | Les rappels de kilométrage ne trouvaient personne : la requête cherchait « actif » au lieu de « active » | Requête corrigée, les rappels automatiques prévus dans les réglages partent donc vraiment | src/Repositories/RelevesKmRepository.php, VehiculesRepository.php |
| 21 | 5 | 002 | Trois filtres actuels (anomalies ouvertes, kilométrage à vérifier, sans saisie) ne figurent pas dans la barre latérale de la maquette. | Barre de la maquette reprise à l’identique. Ces informations restent accessibles par l’accueil (widgets et Activité) et par l’onglet Activité de chaque véhicule. | public/assets/js/screens/vehicules.js |
| 22 | 5 | 002, 015, 047 | Deux façons de changer de conducteur : panneau rapide et grande feuille. | Le bouton du haut de la fiche ouvre le panneau 015 ; le menu du clic droit et l’onglet Affectations ouvrent la feuille 047. Sans conducteur, le bouton dit « Affecter un conducteur » (texte actuel). | public/assets/js/screens/vehicules-feuilles.js |
| 23 | 5 | 007 | La maquette ne montre pas où ouvrir les documents, les coûts, l’activité et les caractéristiques. | Deux cartes ajoutées sous les échéances, sous la partie visible, avec les mêmes lignes que la carte des échéances. | public/assets/js/screens/vehicules.js |
| 24 | 5 | 058, 059 | Le type (059) et le numéro de série (058, 059) manquent sur le téléphone alors que l’application les permet. | Champs gardés en bas de la feuille, visibles en faisant défiler. | public/assets/js/screens/vehicules-feuilles.js |
| 25 | 5 | 061 | La maquette refuse un fichier HEIC, mais l’application accepte les photos HEIC des iPhone. | Fonction actuelle gardée : le HEIC reste accepté, le message de refus s’affiche pour les autres formats. | public/assets/js/screens/documents.js |
| 26 | 5 | 013 | « Annuler » après un archivage doit rendre son conducteur au véhicule. | La restauration rouvre l’affectation terminée le jour même si le conducteur est toujours libre. | src/Api/routes-vehicules.php |
| 27 | 5 | 015 | Le menu affiche des raccourcis ⌘D, ⌘R et ⌘E déjà pris par les navigateurs. | Affichés comme sur la maquette, sans être branchés, pour ne pas bloquer ceux du navigateur. | public/assets/js/screens/vehicules.js |
| 28 | 5 | 044, 064 | Les feuilles de dépense (106 et suivantes) sont prévues au lot 8. | Les feuilles actuelles s’ouvrent en attendant. | public/assets/js/screens/vehicules.js |
