# Lot 0 : écarts entre l'application actuelle et les 293 écrans

Relevé le 24 décembre 2026. Comparaison faite sur les textes des planches et des fiches, les actions de l'API et les appels des écrans actuels. Rien n'a été codé pour combler ces écarts.

**Tous les points ont été tranchés par Hamdi le 24 décembre 2026** : les décisions sont dans `DESIGN-MACOS.md` § 5, § 9 et § 15.

## 1. Fonctions actuelles sans écran

**Tranché** : F1 à F6, propositions acceptées. Textes actuels mot pour mot, composants des maquettes uniquement. F2 et F4 demandent une confirmation (alerte du modèle 013). F6 : gabarit de 178.

| # | Fonction | Où elle est aujourd'hui | Ce que montrent les maquettes | Proposition | Lot |
|---|---|---|---|---|---|
| F1 | Réactiver un conducteur désactivé | `equipe.enable`, `conducteurs.js` | 080 renvoie à « Désactivés », mais aucun écran ne montre cette vue ni le bouton | Liste comme 052 (archivés), bouton « Réactiver » | 6 |
| F2 | Annuler une échéance | `echeances.cancel`, `echeances.js` | 092 et 099 : fait, modifier le RDV, reporter. Rien pour annuler | Lien rouge dans le détail | 7 |
| F3 | Reprendre un abonnement résilié | `abonnement.reprendre`, `reglages-abonnement.js` | 161 et 164 : changer, résilier. Aucun état « résilié » avec « Reprendre » | Bouton dans 161 à la place de « Résilier » | 10 |
| F4 | Supprimer une qualification | `qualifications.delete`, `conducteurs.js` | 072 et 268 : ajouter et modifier seulement | « Supprimer » dans la feuille 268 en modification | 6 |
| F5 | Retirer le conducteur sans le remplacer | `affectations.end`, `vehicules.js` | 047 et 073 : choix d'un remplaçant. Le choix « Aucun » n'est pas dessiné dans la liste | « Aucun conducteur » en tête de la liste 265 | 5 |
| F6 | E-mails sans maquette : réponse à un signalement, anomalie réglée, rappel du kilométrage, lien d'installation, sinistre à déclarer, fin d'essai (lecture seule) | `src/Services/` | 178 à 184 et 280 ne les couvrent pas | Même gabarit que 178, textes actuels | 12 |

`factures.relancer` existe côté serveur mais aucun écran actuel ne l'appelle : rien à reprendre.

## 2. Écrans sans fonction

### Prévus par `DESIGN-MACOS.md` § 15 (travail serveur accepté)

| Écrans | Fonction à créer | Lot |
|---|---|---|
| 031, 275, 276, 280, 290, 291 | Mot de passe oublié | 2, 12 |
| 002, 012, 026, 041, 058, 059 | Département de la plaque | 1, 5 |
| 025, 026, 027 | Téléphone au format international | 6 |
| 263 | Recherche globale | 1 |
| 164 | Motif de résiliation | 10 |
| 277, 292 | Changer son mot de passe (action existante, écran à brancher) | 11 |

### Absents du § 15 et sans code aujourd'hui

**Tranché** : E1 et E2 sont à créer (composants au lot 1, centre au lot 3, téléphone au lot 11). E3 : « Aide » a le même aspect que 262 ; gestionnaire « Rechercher », « Application conducteur », « Rappels et notifications » ; conducteur « Mon historique », « Réglages ».

| # | Écrans | Manque | Lot |
|---|---|---|---|
| E1 | 021 | Notifications du téléphone : ni abonnement push, ni envoi, ni code dans `sw.js` | 11 |
| E2 | 018, 019, 022 | Centre de notifications : aucune liste de notifications ni état « lu » (« Tout marquer comme lu »). Les trois interrupteurs de 151 sont déjà enregistrés en base | 1, 3 |
| E3 | 262 | Menu « Aide » : son contenu n'est pas dessiné (la fiche dit seulement « Même aspect pour « Aide » (Prime Fleet) ») | 1 |

## 3. Le Dock (tranché)

Les maquettes arrêtent la fenêtre à 112 px du bas, au-dessus du Dock (`DESIGN-MACOS.md` § 5). La PR 59, demandée le 24 décembre, laisse les fenêtres descendre sur tout l'écran, le Dock en verre passant par-dessus. Le guide conserve `window-manager.js` « avec déplacement », sans dire jusqu'où.

**Tranché** : position et taille d'ouverture identiques aux maquettes, puis déplacement et agrandissement libres sous le Dock comme dans la PR 59. La barre de titre doit toujours rester attrapable.
