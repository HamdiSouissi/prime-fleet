# Refonte macOS : avancement

Ce fichier est la mémoire de la mission. Il est relu au début de chaque lot et après chaque résumé de la conversation.

## Règles de la mission (message de Hamdi, 24 décembre 2026)

LOTS À FAIRE : 1 à 13, à la suite, sans t'arrêter.

Lis docs/PROMPT-MACOS.md en entier. Il s'applique à la lettre, sauf ces points, que je remplace pour cette mission :

- « Un seul lot par conversation » : tu enchaînes tous les lots.
- « Arrête-toi et attends Hamdi » en fin de lot : tu passes au lot suivant.
- « Pose UNE question courte » (PROMPT-MACOS.md et AGENTS.md) : tu suis la règle « Si une information manque » ci-dessous.

### Départ

1. git fetch, puis fusionne origin/main dans feature/design-macos avec un commit de fusion. Ni rebase, ni push --force. Si la PR 59 n'est pas dans main, note-le et continue.
2. Crée docs/design-macos/AVANCEMENT.md. Recopie en haut les règles de ce message, puis un tableau des lots et un tableau des écrans : numéro, conforme oui / non, écart restant. Ce fichier est ta mémoire : relis-le au début de chaque lot et après chaque résumé de la conversation.

### Pour chaque lot, dans l'ordre

1. Crée feature/design-macos-lot-N à partir de feature/design-macos.
2. Lis la fiche des écrans du lot et ouvre CHAQUE capture avant de coder. Ne lis pas les fiches des autres lots.
3. Code en suivant le § 5 de PROMPT-MACOS.md et réutilise les composants du lot 1.
4. Ouvre chaque écran dans le navigateur, compare-le avec sa capture et corrige jusqu'à 2 px d'écart au plus. Un écran que tu n'as pas pu comparer est noté « non vérifié », jamais « conforme ».
5. Vérifie que les écrans des lots précédents et les fonctions actuelles marchent toujours, sans erreur dans la console, y compris de CSP.
6. php -l, commits en français, mise à jour d'AVANCEMENT.md.
7. Fusionne la branche du lot dans feature/design-macos, en local, puis passe au lot suivant.

### Si une information manque

- Cherche dans cet ordre : capture, HTML, fiche, DESIGN-MACOS.md, ECARTS-LOT-0.md, puis comportement et textes actuels de l'application.
- Toujours rien : prends le composant existant le plus proche. N'invente aucun texte, icône, couleur, animation ou écran.
- Écris ton choix dans docs/design-macos/QUESTIONS.md (écran, problème, choix fait, fichier concerné) et continue.

### Limites à ne jamais franchir

- Aucune fusion dans main, aucun push --force. Si le push t'est interdit, travaille en local et donne-moi la commande à la fin.
- Ne lis, n'affiche et ne modifie jamais config/config.php. Pour les clés des notifications, écris le code et la marche à suivre dans QUESTIONS.md : je place les clés moi-même.
- Migrations : ajouts seulement, sur la base locale. Aucune suppression de table, de colonne ou de données. Ne lance aucun paiement réel et n'envoie aucun e-mail à une vraie adresse.
- Droits, isolation par entreprise_id, CSP et sécurité restent en place.
- Aucun test créé, modifié, lancé ou supprimé avant le lot 13.
- Aucune fonction actuelle ne disparaît.

### Blocage

Si un point est impossible, note-le dans QUESTIONS.md, laisse l'application en état de marche et continue avec le reste. Arrête tout seulement si continuer risque de perdre des données ou de franchir une limite ci-dessus.

### Lot 13

Applique le § 6 de PROMPT-MACOS.md : nettoyage, contrôle des 293 écrans, mise à jour des tests existants, passe complète, puis docs/RAPPORT-Design-macOS.md.

### Fin

Ne dis « terminé » que si les 293 écrans figurent dans AVANCEMENT.md avec leur vrai résultat. Donne-moi ensuite, et rien d'autre :

- le nombre d'écrans conformes, avec écart et non vérifiés ;
- le résultat des tests ;
- la liste de QUESTIONS.md ;
- la commande de push ;
- ce que je dois ouvrir pour vérifier, étape par étape.

## État du départ

- `origin/main` (a8b9d80) était déjà contenu dans `feature/design-macos` : `git merge --no-ff origin/main` a répondu « Already up to date », aucun commit de fusion n'était possible.
- La PR 59 (`claude/project-thread-k24wnv`) n'est pas dans `main`. Ses commits sont dans `feature/design-macos`, qui en part.

## Lots

| Lot | Contenu | Branche | Statut |
|---|---|---|---|
| 1 | Socle | `feature/design-macos-lot-1` | terminé le 24 décembre 2026 ; composants vérifiés avec les données réelles dans les lots suivants |
| 2 | Identité et accès | `feature/design-macos-lot-2` | à faire |
| 3 | Accueils du gestionnaire, activité, essai, page Plus | `feature/design-macos-lot-3` | à faire |
| 4 | Fenêtres de détail des widgets | `feature/design-macos-lot-4` | à faire |
| 5 | Véhicules | `feature/design-macos-lot-5` | à faire |
| 6 | Conducteurs | `feature/design-macos-lot-6` | à faire |
| 7 | Échéances | `feature/design-macos-lot-7` | à faire |
| 8 | Coûts et factures | `feature/design-macos-lot-8` | à faire |
| 9 | Sinistres et amendes | `feature/design-macos-lot-9` | à faire |
| 10 | Réglages et abonnement | `feature/design-macos-lot-10` | à faire |
| 11 | Espace conducteur, hors ligne, installation | `feature/design-macos-lot-11` | à faire |
| 12 | E-mails | `feature/design-macos-lot-12` | à faire |
| 13 | Nettoyage et contrôle final | `feature/design-macos-lot-13` | à faire |

## Écrans

« Conforme » : `oui` (comparé à la capture, 2 px d'écart au plus), `non` (écart décrit) ou `non vérifié`.

| N° | Écran | Support | Lot | Conforme | Écart restant |
|---|---|---|---|---|---|
| 001 | Accueil gestionnaire | Ordinateur | 3 | non vérifié | à faire |
| 002 | Véhicules | Ordinateur | 5 | non vérifié | à faire |
| 003 | Échéances | Ordinateur | 7 | non vérifié | à faire |
| 004 | Coûts | Ordinateur | 8 | non vérifié | à faire |
| 005 | Accueil conducteur | Ordinateur | 11 | non vérifié | à faire |
| 006 | Accueil | Téléphone | 3 | non vérifié | à faire |
| 007 | Fiche véhicule | Téléphone | 5 | non vérifié | à faire |
| 008 | Échéances | Téléphone | 7 | non vérifié | à faire |
| 009 | Accueil conducteur | Téléphone | 11 | non vérifié | à faire |
| 010 | Kilométrage | Téléphone | 11 | non vérifié | à faire |
| 011 | Feuille, prendre rendez-vous | Ordinateur | 1, 7 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 012 | Feuille, nouveau véhicule | Ordinateur | 1, 5 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 013 | Alerte, archiver | Ordinateur | 1, 5 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 014 | Les autres alertes | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 015 | Menu contextuel et panneau | Ordinateur | 1, 5 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 016 | Feuille mobile | Téléphone | 1, 7 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 017 | Alerte mobile | Téléphone | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 018 | Bannières | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 019 | Centre de notifications | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 020 | Messages courts | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 021 | Écran verrouillé | Téléphone | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 022 | Notifications | Téléphone | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 023 | Message court | Téléphone | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 024 | Conducteurs | Ordinateur | 6 | non vérifié | à faire |
| 025 | Feuille, nouveau conducteur | Ordinateur | 6 | non vérifié | à faire |
| 026 | Plaque et téléphone | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 027 | Fiche conducteur | Téléphone | 6 | non vérifié | à faire |
| 028 | Connexion | Ordinateur | 2 | non vérifié | à faire |
| 029 | Inscription | Ordinateur | 2 | non vérifié | à faire |
| 030 | Connexion, erreur | Ordinateur | 2 | non vérifié | à faire |
| 031 | Mot de passe oublié | Ordinateur | 2 | non vérifié | à faire |
| 032 | Connexion mobile | Téléphone | 2 | non vérifié | à faire |
| 033 | Inscription mobile | Téléphone | 2 | non vérifié | à faire |
| 034 | Logo retenu | Ordinateur | 2 | non vérifié | à faire |
| 035 | Icône d'installation | Ordinateur | 2 | non vérifié | à faire |
| 036 | Loader complet | Ordinateur | 2 | non vérifié | à faire |
| 037 | Loader rapide | Ordinateur | 2 | non vérifié | à faire |
| 038 | Loader complet, mobile | Téléphone | 2 | non vérifié | à faire |
| 039 | Loader rapide, mobile | Téléphone | 2 | non vérifié | à faire |
| 040 | Véhicules, liste vide | Ordinateur | 5 | non vérifié | à faire |
| 041 | Modifier le véhicule | Ordinateur | 5 | non vérifié | à faire |
| 042 | Fiche, échéances | Ordinateur | 5 | non vérifié | à faire |
| 043 | Fiche, documents | Ordinateur | 5 | non vérifié | à faire |
| 044 | Fiche, coûts | Ordinateur | 5 | non vérifié | à faire |
| 045 | Fiche, activité | Ordinateur | 5 | non vérifié | à faire |
| 046 | Fiche, affectations | Ordinateur | 5 | non vérifié | à faire |
| 047 | Changer de conducteur | Ordinateur | 5 | non vérifié | à faire |
| 048 | Ajouter un document | Ordinateur | 5 | non vérifié | à faire |
| 049 | Document, envoi en cours | Ordinateur | 5 | non vérifié | à faire |
| 050 | Document, fichier refusé | Ordinateur | 5 | non vérifié | à faire |
| 051 | Aperçu d'un document | Ordinateur | 5 | non vérifié | à faire |
| 052 | Véhicules archivés | Ordinateur | 5 | non vérifié | à faire |
| 053 | Restaurer | Ordinateur | 5 | non vérifié | à faire |
| 054 | Restauration impossible | Ordinateur | 5 | non vérifié | à faire |
| 055 | Plaque déjà archivée | Ordinateur | 5 | non vérifié | à faire |
| 056 | Véhicules | Téléphone | 5 | non vérifié | à faire |
| 057 | Liste vide | Téléphone | 5 | non vérifié | à faire |
| 058 | Nouveau véhicule | Téléphone | 5 | non vérifié | à faire |
| 059 | Modifier | Téléphone | 5 | non vérifié | à faire |
| 060 | Documents | Téléphone | 5 | non vérifié | à faire |
| 061 | Format refusé | Téléphone | 5 | non vérifié | à faire |
| 062 | Envoi en cours | Téléphone | 5 | non vérifié | à faire |
| 063 | Aperçu | Téléphone | 5 | non vérifié | à faire |
| 064 | Fiche, coûts | Téléphone | 5 | non vérifié | à faire |
| 065 | Fiche, activité | Téléphone | 5 | non vérifié | à faire |
| 066 | Archivés | Téléphone | 5 | non vérifié | à faire |
| 067 | Fiche archivée | Téléphone | 5 | non vérifié | à faire |
| 068 | Restaurer | Téléphone | 5 | non vérifié | à faire |
| 069 | Plaque déjà archivée | Téléphone | 5 | non vérifié | à faire |
| 070 | Conducteurs, liste vide | Ordinateur | 6 | non vérifié | à faire |
| 071 | Filtre En congé | Ordinateur | 6 | non vérifié | à faire |
| 072 | Modifier le conducteur | Ordinateur | 6 | non vérifié | à faire |
| 073 | Affecter un véhicule | Ordinateur | 6 | non vérifié | à faire |
| 074 | Fiche, permis | Ordinateur | 6 | non vérifié | à faire |
| 075 | Fiche, documents | Ordinateur | 6 | non vérifié | à faire |
| 076 | Fiche, véhicules | Ordinateur | 6 | non vérifié | à faire |
| 077 | Fiche, amendes et sinistres | Ordinateur | 6 | non vérifié | à faire |
| 078 | Fiche, activité | Ordinateur | 6 | non vérifié | à faire |
| 079 | Mot de passe réinitialisé | Ordinateur | 6 | non vérifié | à faire |
| 080 | Désactiver | Ordinateur | 6 | non vérifié | à faire |
| 081 | Conducteurs | Téléphone | 6 | non vérifié | à faire |
| 082 | Liste vide | Téléphone | 6 | non vérifié | à faire |
| 083 | Filtre Permis | Téléphone | 6 | non vérifié | à faire |
| 084 | Nouveau conducteur | Téléphone | 6 | non vérifié | à faire |
| 085 | Mot de passe réinitialisé | Téléphone | 6 | non vérifié | à faire |
| 086 | Modifier | Téléphone | 6 | non vérifié | à faire |
| 087 | Affecter un véhicule | Téléphone | 6 | non vérifié | à faire |
| 088 | Fiche, activité | Téléphone | 6 | non vérifié | à faire |
| 089 | Vue Liste | Ordinateur | 7 | non vérifié | à faire |
| 090 | Vue Année | Ordinateur | 7 | non vérifié | à faire |
| 091 | Aucune échéance | Ordinateur | 7 | non vérifié | à faire |
| 092 | Rendez-vous pris | Ordinateur | 7 | non vérifié | à faire |
| 093 | Nouvelle échéance | Ordinateur | 7 | non vérifié | à faire |
| 094 | Marquer comme fait | Ordinateur | 7 | non vérifié | à faire |
| 095 | Reporter | Ordinateur | 7 | non vérifié | à faire |
| 096 | Liste | Téléphone | 7 | non vérifié | à faire |
| 097 | Mois | Téléphone | 7 | non vérifié | à faire |
| 098 | Aucune échéance | Téléphone | 7 | non vérifié | à faire |
| 099 | Détail | Téléphone | 7 | non vérifié | à faire |
| 100 | Marquer comme fait | Téléphone | 7 | non vérifié | à faire |
| 101 | Reporter | Téléphone | 7 | non vérifié | à faire |
| 102 | Nouvelle échéance | Téléphone | 7 | non vérifié | à faire |
| 103 | Aucune dépense | Ordinateur | 8 | non vérifié | à faire |
| 104 | Par conducteur | Ordinateur | 8 | non vérifié | à faire |
| 105 | Toutes les factures | Ordinateur | 8 | non vérifié | à faire |
| 106 | Nouvelle dépense | Ordinateur | 8 | non vérifié | à faire |
| 107 | Lecture en cours | Ordinateur | 8 | non vérifié | à faire |
| 108 | Corriger une facture | Ordinateur | 8 | non vérifié | à faire |
| 109 | Facture illisible | Ordinateur | 8 | non vérifié | à faire |
| 110 | Doublon possible | Ordinateur | 8 | non vérifié | à faire |
| 111 | Refuser une facture | Ordinateur | 8 | non vérifié | à faire |
| 112 | Détail d'une dépense | Ordinateur | 8 | non vérifié | à faire |
| 113 | Supprimer une dépense | Ordinateur | 8 | non vérifié | à faire |
| 114 | Exporter | Ordinateur | 8 | non vérifié | à faire |
| 115 | Coûts du mois | Téléphone | 8 | non vérifié | à faire |
| 116 | Coûts de l'année | Téléphone | 8 | non vérifié | à faire |
| 117 | Aucune dépense | Téléphone | 8 | non vérifié | à faire |
| 118 | Ajouter, menu | Téléphone | 8 | non vérifié | à faire |
| 119 | Lecture en cours | Téléphone | 8 | non vérifié | à faire |
| 120 | À vérifier | Téléphone | 8 | non vérifié | à faire |
| 121 | Vérifier une facture | Téléphone | 8 | non vérifié | à faire |
| 122 | Corriger | Téléphone | 8 | non vérifié | à faire |
| 123 | Illisible | Téléphone | 8 | non vérifié | à faire |
| 124 | Doublon | Téléphone | 8 | non vérifié | à faire |
| 125 | Refuser | Téléphone | 8 | non vérifié | à faire |
| 126 | Nouvelle dépense | Téléphone | 8 | non vérifié | à faire |
| 127 | Détail | Téléphone | 8 | non vérifié | à faire |
| 128 | Amende à désigner | Ordinateur | 9 | non vérifié | à faire |
| 129 | Conducteur à choisir | Ordinateur | 9 | non vérifié | à faire |
| 130 | Amende désignée | Ordinateur | 9 | non vérifié | à faire |
| 131 | Sinistre en cours | Ordinateur | 9 | non vérifié | à faire |
| 132 | Aucun dossier | Ordinateur | 9 | non vérifié | à faire |
| 133 | Ajouter | Ordinateur | 9 | non vérifié | à faire |
| 134 | Avis lu, à vérifier | Ordinateur | 9 | non vérifié | à faire |
| 135 | Désigner le conducteur | Ordinateur | 9 | non vérifié | à faire |
| 136 | Payer | Ordinateur | 9 | non vérifié | à faire |
| 137 | Contester | Ordinateur | 9 | non vérifié | à faire |
| 138 | Déclarer un sinistre | Ordinateur | 9 | non vérifié | à faire |
| 139 | Clore le sinistre | Ordinateur | 9 | non vérifié | à faire |
| 140 | Amendes | Téléphone | 9 | non vérifié | à faire |
| 141 | Sinistres | Téléphone | 9 | non vérifié | à faire |
| 142 | Amende | Téléphone | 9 | non vérifié | à faire |
| 143 | Avis lu | Téléphone | 9 | non vérifié | à faire |
| 144 | Désigner | Téléphone | 9 | non vérifié | à faire |
| 145 | Amende désignée | Téléphone | 9 | non vérifié | à faire |
| 146 | Payer | Téléphone | 9 | non vérifié | à faire |
| 147 | Sinistre en cours | Téléphone | 9 | non vérifié | à faire |
| 148 | Sinistre à déclarer | Téléphone | 9 | non vérifié | à faire |
| 149 | Entreprise | Ordinateur | 10 | non vérifié | à faire |
| 150 | Utilisateurs | Ordinateur | 10 | non vérifié | à faire |
| 151 | Rappels et notifications | Ordinateur | 10 | non vérifié | à faire |
| 152 | Types d'échéances | Ordinateur | 10 | non vérifié | à faire |
| 153 | Catégories de dépenses | Ordinateur | 10 | non vérifié | à faire |
| 154 | Lecture des factures | Ordinateur | 10 | non vérifié | à faire |
| 155 | Application conducteur | Ordinateur | 10 | non vérifié | à faire |
| 156 | Amendes et sinistres | Ordinateur | 10 | non vérifié | à faire |
| 157 | Sécurité | Ordinateur | 10 | non vérifié | à faire |
| 158 | Abonnement, essai | Ordinateur | 10 | non vérifié | à faire |
| 159 | Récapitulatif | Ordinateur | 10 | non vérifié | à faire |
| 160 | Forfait activé | Ordinateur | 10 | non vérifié | à faire |
| 161 | Abonnement actif | Ordinateur | 10 | non vérifié | à faire |
| 162 | Paiement refusé | Ordinateur | 10 | non vérifié | à faire |
| 163 | Forfait supérieur | Ordinateur | 10 | non vérifié | à faire |
| 164 | Résilier | Ordinateur | 10 | non vérifié | à faire |
| 165 | Réglages | Téléphone | 10 | non vérifié | à faire |
| 166 | Entreprise | Téléphone | 10 | non vérifié | à faire |
| 167 | Utilisateurs | Téléphone | 10 | non vérifié | à faire |
| 168 | Rappels | Téléphone | 10 | non vérifié | à faire |
| 169 | Types d'échéances | Téléphone | 10 | non vérifié | à faire |
| 170 | Catégories | Téléphone | 10 | non vérifié | à faire |
| 171 | Lecture des factures | Téléphone | 10 | non vérifié | à faire |
| 172 | Application conducteur | Téléphone | 10 | non vérifié | à faire |
| 173 | Amendes et sinistres | Téléphone | 10 | non vérifié | à faire |
| 174 | Sécurité | Téléphone | 10 | non vérifié | à faire |
| 175 | Choisir un forfait | Téléphone | 10 | non vérifié | à faire |
| 176 | Récapitulatif | Téléphone | 10 | non vérifié | à faire |
| 177 | Abonnement | Téléphone | 10 | non vérifié | à faire |
| 178 | Rappel avant échéance | Ordinateur | 12 | non vérifié | à faire |
| 179 | Échéance dépassée | Ordinateur | 12 | non vérifié | à faire |
| 180 | Ne doit pas rouler | Ordinateur | 12 | non vérifié | à faire |
| 181 | Amendes à désigner | Ordinateur | 12 | non vérifié | à faire |
| 182 | Conducteur désigné | Ordinateur | 12 | non vérifié | à faire |
| 183 | Fin de l'essai | Ordinateur | 12 | non vérifié | à faire |
| 184 | Rappel au conducteur | Téléphone | 12 | non vérifié | à faire |
| 185 | Premier mot de passe | Ordinateur | 2 | non vérifié | à faire |
| 186 | Accueil sans véhicule | Ordinateur | 11 | non vérifié | à faire |
| 187 | Saisir le kilométrage | Ordinateur | 11 | non vérifié | à faire |
| 188 | Kilométrage à vérifier | Ordinateur | 11 | non vérifié | à faire |
| 189 | Ajouter un plein | Ordinateur | 11 | non vérifié | à faire |
| 190 | Envoyer une facture | Ordinateur | 11 | non vérifié | à faire |
| 191 | Lecture en cours | Ordinateur | 11 | non vérifié | à faire |
| 192 | Facture lue | Ordinateur | 11 | non vérifié | à faire |
| 193 | Signaler une anomalie | Ordinateur | 11 | non vérifié | à faire |
| 194 | Anomalie envoyée | Ordinateur | 11 | non vérifié | à faire |
| 195 | Déclarer un sinistre | Ordinateur | 11 | non vérifié | à faire |
| 196 | Sinistre, détails | Ordinateur | 11 | non vérifié | à faire |
| 197 | Sinistre envoyé | Ordinateur | 11 | non vérifié | à faire |
| 198 | Amende à votre nom | Ordinateur | 11 | non vérifié | à faire |
| 199 | Mon historique | Ordinateur | 11 | non vérifié | à faire |
| 200 | Suivi d'une anomalie | Ordinateur | 11 | non vérifié | à faire |
| 201 | Mon véhicule | Ordinateur | 11 | non vérifié | à faire |
| 202 | Réglages | Ordinateur | 11 | non vérifié | à faire |
| 203 | Premier mot de passe | Téléphone | 2 | non vérifié | à faire |
| 204 | Installer l'application | Téléphone | 11 | non vérifié | à faire |
| 205 | Icône sur l'écran | Téléphone | 11 | non vérifié | à faire |
| 206 | Sans véhicule | Téléphone | 11 | non vérifié | à faire |
| 207 | Accueil, suite | Téléphone | 11 | non vérifié | à faire |
| 208 | Hors ligne | Téléphone | 11 | non vérifié | à faire |
| 209 | Saisies en pause | Téléphone | 11 | non vérifié | à faire |
| 210 | Kilométrage à vérifier | Téléphone | 11 | non vérifié | à faire |
| 211 | Saisie enregistrée | Téléphone | 11 | non vérifié | à faire |
| 212 | Plein | Téléphone | 11 | non vérifié | à faire |
| 213 | Photographier | Téléphone | 11 | non vérifié | à faire |
| 214 | Lecture en cours | Téléphone | 11 | non vérifié | à faire |
| 215 | Facture lue | Téléphone | 11 | non vérifié | à faire |
| 216 | Facture illisible | Téléphone | 11 | non vérifié | à faire |
| 217 | Anomalie | Téléphone | 11 | non vérifié | à faire |
| 218 | Anomalie envoyée | Téléphone | 11 | non vérifié | à faire |
| 219 | Sinistre | Téléphone | 11 | non vérifié | à faire |
| 220 | Sinistre, détails | Téléphone | 11 | non vérifié | à faire |
| 221 | Sinistre envoyé | Téléphone | 11 | non vérifié | à faire |
| 222 | Mon historique | Téléphone | 11 | non vérifié | à faire |
| 223 | Suivi | Téléphone | 11 | non vérifié | à faire |
| 224 | Mes factures | Téléphone | 11 | non vérifié | à faire |
| 225 | Facture refusée | Téléphone | 11 | non vérifié | à faire |
| 226 | Amende | Téléphone | 11 | non vérifié | à faire |
| 227 | Mon véhicule | Téléphone | 11 | non vérifié | à faire |
| 228 | À faire | Téléphone | 11 | non vérifié | à faire |
| 229 | Réglages | Téléphone | 11 | non vérifié | à faire |
| 230 | Bienvenue, espace vide | Ordinateur | 3 | non vérifié | à faire |
| 231 | Premières étapes faites | Ordinateur | 3 | non vérifié | à faire |
| 232 | Accueil au début | Ordinateur | 3 | non vérifié | à faire |
| 233 | Vue Activité | Ordinateur | 3 | non vérifié | à faire |
| 234 | Anomalie reçue | Ordinateur | 3 | non vérifié | à faire |
| 235 | Marquer réglée | Ordinateur | 3 | non vérifié | à faire |
| 236 | Essai terminé | Ordinateur | 3 | non vérifié | à faire |
| 237 | Lecture seule | Ordinateur | 3 | non vérifié | à faire |
| 238 | Bienvenue | Téléphone | 3 | non vérifié | à faire |
| 239 | Pendant l'essai | Téléphone | 3 | non vérifié | à faire |
| 240 | Accueil, suite | Téléphone | 3 | non vérifié | à faire |
| 241 | Essai terminé | Téléphone | 3 | non vérifié | à faire |
| 242 | Activité | Téléphone | 3 | non vérifié | à faire |
| 243 | Anomalie reçue | Téléphone | 3 | non vérifié | à faire |
| 244 | Marquer réglée | Téléphone | 3 | non vérifié | à faire |
| 245 | Flotte | Ordinateur | 4 | non vérifié | à faire |
| 246 | Conducteurs | Ordinateur | 4 | non vérifié | à faire |
| 247 | Coût réel | Ordinateur | 4 | non vérifié | à faire |
| 248 | Rendez-vous pris | Ordinateur | 4 | non vérifié | à faire |
| 249 | Kilomètres | Ordinateur | 4 | non vérifié | à faire |
| 250 | Factures à vérifier | Ordinateur | 4 | non vérifié | à faire |
| 251 | Activité | Ordinateur | 4 | non vérifié | à faire |
| 252 | Anomalies | Ordinateur | 4 | non vérifié | à faire |
| 253 | Amendes et sinistres | Ordinateur | 4 | non vérifié | à faire |
| 254 | Kilométrage non saisi | Ordinateur | 4 | non vérifié | à faire |
| 255 | Abonnement | Ordinateur | 4 | non vérifié | à faire |
| 256 | Conducteur, mon véhicule | Ordinateur | 11 | non vérifié | à faire |
| 257 | Conducteur, mes kilomètres | Ordinateur | 11 | non vérifié | à faire |
| 258 | Coût du mois | Téléphone | 4 | non vérifié | à faire |
| 259 | Anomalies | Téléphone | 4 | non vérifié | à faire |
| 260 | Conducteur, mon véhicule | Téléphone | 11 | non vérifié | à faire |
| 261 | Menu Ajouter | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 262 | Menu Fichier | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 263 | Recherche | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 264 | Choix d'une date | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 265 | Liste ouverte | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 266 | Ajouter une étape | Ordinateur | 9 | non vérifié | à faire |
| 267 | Déclaré à l'assureur | Ordinateur | 9 | non vérifié | à faire |
| 268 | Ajouter une qualification | Ordinateur | 6 | non vérifié | à faire |
| 269 | Informations pour désigner | Ordinateur | 6 | non vérifié | à faire |
| 270 | Menu contextuel, conducteur | Ordinateur | 6 | non vérifié | à faire |
| 271 | Réinitialiser le mot de passe | Ordinateur | 6 | non vérifié | à faire |
| 272 | Nouveau type d'échéance | Ordinateur | 10 | non vérifié | à faire |
| 273 | Nouvelle catégorie | Ordinateur | 10 | non vérifié | à faire |
| 274 | Vérifier le kilométrage | Ordinateur | 3 | non vérifié | à faire |
| 275 | Lien envoyé | Ordinateur | 2 | non vérifié | à faire |
| 276 | Nouveau mot de passe | Ordinateur | 2 | non vérifié | à faire |
| 277 | Changer mon mot de passe | Ordinateur | 11 | non vérifié | à faire |
| 278 | Chargement d'une page | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 279 | Page impossible à charger | Ordinateur | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
| 280 | E-mail, nouveau mot de passe | Ordinateur | 2, 12 | non vérifié | à faire |
| 281 | Plus | Téléphone | 3 | oui |  |
| 282 | Ajouter une amende ou un sinistre | Téléphone | 9 | non vérifié | à faire |
| 283 | Actions sur un conducteur | Téléphone | 6 | non vérifié | à faire |
| 284 | Déclarer un sinistre | Téléphone | 9 | non vérifié | à faire |
| 285 | Ajouter une étape | Téléphone | 9 | non vérifié | à faire |
| 286 | Clore le sinistre | Téléphone | 9 | non vérifié | à faire |
| 287 | Contester l'amende | Téléphone | 9 | non vérifié | à faire |
| 288 | Vérifier le kilométrage | Téléphone | 3 | non vérifié | à faire |
| 289 | Modifier un réglage | Téléphone | 10 | non vérifié | à faire |
| 290 | Lien envoyé | Téléphone | 2 | non vérifié | à faire |
| 291 | Nouveau mot de passe | Téléphone | 2 | non vérifié | à faire |
| 292 | Changer mon mot de passe | Téléphone | 11 | non vérifié | à faire |
| 293 | Chargement | Téléphone | 1 | non vérifié | composant prêt, comparé avec ses données réelles dans le lot de son écran |
