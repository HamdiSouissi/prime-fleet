# Refonte macOS : questions et choix faits

Une ligne par information manquante ou point bloqué pendant les lots 1 à 13. Hamdi tranche à la fin.

| # | Lot | Écran | Problème | Choix fait | Fichier concerné |
|---|---|---|---|---|---|
| 1 | 1 | 261, 262, 015 | Les raccourcis ⌘1 à ⌘5, ⌘D et ⌘R sont déjà pris par le navigateur (onglets, favoris, recharger). | Affichés comme sur la maquette ; la touche seule (1, 2, D, R…) agit quand le menu est ouvert. Ctrl + , ouvre Réglages partout. | public/assets/js/ui.js |
| 2 | 1 | 002, 001 | Le point sous une icône du Dock : la maquette ne marque que l’application au premier plan. | Point sous l’application au premier plan et sous une fenêtre réduite, pour la retrouver. | public/assets/js/bureau.js |
