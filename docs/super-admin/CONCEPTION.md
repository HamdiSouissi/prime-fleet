# Espace super admin : conception

Périmètre et design validés par Hamdi le 28 décembre 2026. Réalisation : [PROMPT.md](PROMPT.md).

## But

Une personne, le super admin, gère toutes les entreprises clientes de Prime Fleet : comptes, forfaits payés par virement, gel, suppression, et consultation d'un espace client pour aider.

**Hors V1** : notes internes, export d'un client, annonces, facture PDF d'un virement, plusieurs super admins, suivi de l'IA et des tâches planifiées, version téléphone dédiée.

## Design

- `captures/` : aspect de référence. `maquettes/` : HTML pour les mesures, ouvrable sans connexion (sauf la police).
- **Exception à la règle 0 bis d'`AGENTS.md`** : l'espace super admin ne suit pas la charte macOS. Hamdi a demandé un dashboard classique et moderne. Le reste de l'application garde la charte macOS.
- Seul l'écran 365 montre le style macOS : c'est l'application du client, avec une barre en plus.

| N° | Écran | N° | Écran |
|---|---|---|---|
| 340 | Tableau de bord | 356 | Prolonger un essai |
| 341 | Liste des entreprises | 357 | Registre des virements |
| 342 | Fiche, aperçu | 358 | Actions sur un compte |
| 343 | Fiche, forfait et virements | 359 | Ajouter un compte |
| 344 | Fiche, comptes | 360 | Modifier un compte |
| 345 | Fiche, historique | 361 | Envoyer un lien de mot de passe |
| 346 | Fiche, paiement refusé | 362 | Lien envoyé |
| 347 | Fiche, entreprise gelée | 363 | Supprimer un compte |
| 348 | Ajouter une entreprise | 364 | Voir en tant que, choix du compte |
| 349 | Modifier une entreprise | 365 | Espace du client, consultation seule |
| 350 | Geler | 366 | Journal des actions |
| 351 | Supprimer | 367 | Corbeille |
| 352 | Enregistrer un virement | 368 | Effacer pour toujours |
| 353 | Forfait sur mesure | 369 | Connexion, code de sécurité |
| 354 | Passer de la carte au virement | 370 | Connexion, e-mail et mot de passe |
| 355 | Retirer un forfait | | |

L'écran 370 et le texte de l'écran 363 ont été ajoutés après la validation, pour combler un manque et dire exactement ce qui est effacé.

## Approches étudiées

| Approche | Avis |
|---|---|
| Troisième rôle dans `utilisateurs` | Écartée : chaque compte doit appartenir à une entreprise, et une erreur de droit ouvrirait toutes les entreprises. |
| **Espace séparé dans le même projet (`/admin/`)** | **Retenue** : comptes, sessions et point d'entrée à part, services existants réutilisés. |
| Application séparée | Écartée : deux déploiements et des règles d'abonnement en double. |

## Règles métier

### États affichés, dans cet ordre de priorité

| État | Condition | Couleur |
|---|---|---|
| Gelée | `entreprises.statut = 'suspendue'` | gris |
| Impayée | état calculé `impaye` (carte refusée, ou virement échu depuis 7 jours au plus) | rouge |
| Lecture seule | état calculé `lecture_seule` ou `resilie` | gris |
| En essai | état calculé `essai` | bleu |
| À renouveler | virement qui finit dans 30 jours ou moins, sans suite enregistrée | orange |
| Active | tout le reste | vert |

« À renouveler » compte dans les actives. « Lecture seule » n'a pas de filtre à elle : ces entreprises apparaissent dans « Toutes ».

### Virement
- Une ligne du registre donne droit à un forfait du jour de début au jour de fin **inclus**. Le renouvellement s'enregistre à l'avance.
- Le lendemain de la fin, sans suite : 7 jours de grâce (« Impayée »), puis lecture seule, puis données gardées 90 jours.
- Relances par e-mail aux gestionnaires et à l'adresse de facturation : 30, 15 et 3 jours avant la fin, puis le lendemain de la fin.
- Forfaits du tarif, ou sur mesure (nombre de véhicules et prix libres). TVA 20 %. Montant 0 € accepté : période offerte.
- Carte vers virement : l'abonnement Stripe s'arrête à la fin de la période déjà payée, et **seulement** quand le virement est enregistré.
- Retirer un forfait : lecture seule tout de suite. Les virements restent au registre.

### Gel, suppression
- Gel : connexions coupées, rappels et notifications arrêtés, données gardées. **Le prélèvement Stripe continue.**
- Suppression : 30 jours de corbeille, Stripe arrêté tout de suite, nom à retaper. Restaurer rend l'espace, pas l'abonnement Stripe.
- Compte : le désactiver garde tout. Le supprimer efface aussi ses affectations, qualifications, échéances et anomalies. Le dernier gestionnaire actif ne peut être ni désactivé, ni supprimé, ni passé conducteur.

### Voir en tant que
Consultation seule, 30 minutes au plus, barre toujours visible, visite et durée notées au journal. Impossible pour une entreprise gelée ou un compte désactivé.

### Revenu mensuel HT
Somme des entreprises payantes en règle : mensuel tel quel, annuel divisé par 12. Exclut essais, impayées, gelées et lecture seule. Aucun historique n'existe avant la mise en service : la courbe commence au premier mois mesuré.

### Sécurité
Mot de passe et code à 6 chiffres (TOTP), 10 codes de secours à usage unique, session de 30 minutes sans activité et 8 heures au plus. Le compte se crée en ligne de commande, jamais depuis le web. Chaque action est notée au journal, que rien dans l'application ne permet de modifier.
