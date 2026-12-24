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
