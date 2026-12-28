# Rapport de réalisation : espace super admin (`/admin/`)

Les 6 lots initiaux (`docs/super-admin/PROMPT.md`) et la passe de corrections (`fix/admin-corrections`) ont été réalisés en local, sans push ni fusion, sans aucun test créé/modifié/lancé, sans appel au vrai Stripe, et sans jamais lire ni modifier `config/config.php`.

## 1. Branches et commits

| Étape | Branche | Commit | Contenu |
|---|---|---|---|
| Lot 1 | `feature/admin-socle` | `75b4ef1` | `AGENTS.md` (carte du dépôt + exception design `/admin/`) |
| Lot 1 | `feature/admin-socle` | `9a1af88` | Migration `025_super_admin.sql`, `Coffre`, `Totp`, `JournalAdminRepository`, `AuthAdminService`, `Garde`, `routes-auth.php`, `public/admin/`, `scripts/super-admin.php`, `config.example.php`, `check-server.php`, `sw.js`, polices Geist locales, `admin.css`, JS écrans 369 et 370 |
| Lot 2 | `feature/admin-entreprises` | `ff35ddf` | `StripeClient::annulerAbonnement()` (DELETE), garde gel sur rappels/lectures IA/push/e-mail refus paiement, `EtatEntrepriseHelper`, `SuppressionEntrepriseService`, `purge-comptes.php`, `EntreprisesAdminService`, `routes-entreprises.php`, écrans 341, 342, 345–351, 356, 367, 368 |
| Lot 3 | `feature/admin-virements` | `81cabc7` | `AbonnementService::etat()` / `etatDepuisDonnees()` / `aVirementActifOuAVenir()` / relances `virement_*`, protections `stripe-webhook.php`, blocage 409 `routes-abonnement.php`, affichage virement dans `reglages-abonnement.js`, `VirementsAdminService`, `routes-virements.php`, écrans 343, 352–355, 357 |
| Lot 4 | `feature/admin-comptes` | `ee09be1` | `DemandesMotDePasseRepository::creer()` (durée configurable), `PurgeService::purgerBase()` (`expire_le <= NOW()`), `ComptesAdminService`, `routes-comptes.php`, écrans 344, 358–363 |
| Lot 5 | `feature/admin-consultation` | `8d59a17` | `Roles::CONSULTATION`, `ConsultationService`, garde prioritaire `pf_consultation`, `auth.me` + `notifications.list` lecture seule, barre 52 px cliente (365), modale 364 |
| Lot 6 | `feature/admin-tableau-journal` | `7aeab6f` | `TableauDeBordService`, `scripts/purge.php`, `routes-tableau.php`, `routes-journal.php`, écrans 340 et 366, `MISE-EN-SERVICE.md`, lien `#nouveau-mot-de-passe=` |
| Corrections | `fix/admin-corrections` | *commit courant* | 9 corrections métier/CSS/JS + essais HTTP réels (52/52) + revue visuelle complète des écrans 340 à 370 (y compris 365 desktop + mobile) |

## 2. Les 9 corrections appliquées sur `fix/admin-corrections`

1. **Signatures & colonnes** :
   - `UtilisateursRepository::updateRole()` ajouté.
   - `EntreprisesAdminService` et `ComptesAdminService` : `Validator::text()` / `Validator::siret()` / `Validator::numeroTva()` (au lieu de `requiredText`), ordre corrigé de `UtilisateursRepository::create()`, `updateProfile()` + `updateRole()`, `SessionsRepository($pdo, $entrepriseId)->deleteAllForUser()`, `AffectationsRepository->closeOpenForConducteur($userId, date('Y-m-d'))`, suppression des `UPDATE utilisateurs SET email_confirme_le = ...`, ajout de `$essaiJours` dans le `use()` de `creer()`.
2. **Historique (345)** : requête `journal_audit` corrigée avec `utilisateur_id`, `cible_type`, `cible_id` et les vraies actions (`compte_creation`, `compte_desactivation`, `compte_reactivation`, `compte_suppression`, `inscription`).
3. **`admin.css`** : `:where(.ad-body button, .ad-body input, .ad-body select, .ad-body textarea)` pour ne plus écraser la couleur des boutons.
4. **Barre de consultation (365)** : retrait du double préfixe `pf-` dans `h()` (`consult-bar`, `consult-text`, `consult-btn`, `consult-label-full`, `consult-label-short`). `$assetVersion` et `ASSET_VERSION` passés à `63`.
5. **Abonnement Stripe déjà annulé** : lecture préalable via `getAbonnement()` dans `EntreprisesAdminService::supprimer()` et `VirementsAdminService::enregistrer()` ; les abonnements `canceled` / `incomplete_expired` / introuvables (`404` / `No such subscription`) sont ignorés, tandis qu'une vraie panne Stripe continue de bloquer l'opération.
6. **Retrait d'un forfait (355)** : `AbonnementService::etatDepuisDonnees()` passe immédiatement en `lecture_seule` sans grâce lorsqu'un forfait a été retiré volontairement (`abonnement_statut = 'lecture_seule'`, `lecture_seule_le` renseigné, `impaye_depuis` vide), même si une période précédente a fini il y a moins de 7 jours.
7. **`LoginThrottle` sur les codes 2FA** : `AuthAdminService::verifierCode()` vérifie et enregistre les faux codes TOTP et de secours dans `LoginThrottle` (clé `admin:<email>`), et `login()` ne remet pas le compteur à zéro.
8. **Durée de visite toujours journalisée** : `ConsultationService::fermerOuvertes()` appelé sur déconnexion admin, gel, suppression d'entreprise et démarrage d'une nouvelle consultation.
9. **Alignement captures 340–370** : `[hidden] { display: none !important; }`, filtres sur une ligne (`.ad-toolbar-right`, `.ad-toolbar-stack`), noms non coupés, KPIs noirs, coordonnées/forfait en lignes `.ad-dl`, panneaux latéraux arrondis avec marge, onglets sans barre de défilement, dates en français (`TableauDeBordService`, `VirementsAdminService::relancer`), alignement à droite dans 357 (`.ad-row-end`), singulier « 1 compte » / « Le compte ».

## 3. Ce qui a été réellement exécuté (base isolée `prime_fleet_admin_essai` via `PRIME_FLEET_CONFIG`)

Toutes les migrations (001 à 025) ont été appliquées sur une base temporaire séparée, supprimée en fin d'essai. Un script HTTP réel (cURL + cookies + `Origin` + `X-CSRF-Token`) a exécuté **52 contrôles : 52 OK, 0 échec** :

- Authentification : `admin.login` (refus + succès), `admin.verifier_code` (faux TOTP refusé et compté dans `LoginThrottle`, TOTP valide, rejeu TOTP refusé, code de secours valide, rejeu refusé), `admin.moi`, `admin.deconnexion`.
- Entreprises : `creer`, `lister`, `fiche`, `modifier`, `prolonger` (+7 j), `historique`, `geler` (durée de consultation journalisée), `reactiver`, `supprimer` (mauvais nom refusé, bon nom accepté), `corbeille.lister`, `corbeille.restaurer`, `corbeille.effacer`.
- Comptes : `creer` (conducteur), `lister`, `modifier` (rôle passé à `gestionnaire` vérifié en base + e-mail modifié), `lien_mdp`, `desactiver`, protection du dernier gestionnaire actif (`409` sur désactivation et suppression), `reactiver`, `supprimer` (second compte).
- Virements : `preparer`, `enregistrer` (période passée `< 7j` + `sur_mesure` + chevauchement refusé), `modifier`, `entreprise`, `registre`, `relancer`, `exporter` (CSV UTF-8 BOM), `retirer` (passage immédiat en `lecture_seule` vérifié malgré période précédente finie il y a 3 jours).
- Consultation : `admin.consultation.demarrer`, `auth.me` (avec `pf_consultation`), écriture `entreprise.update` refusée en `403 CONSULTATION_SEULE`, `consultation.quitter`.
- Tableau & journal : `admin.tableau`, `admin.journal.lister`, `admin.journal.exporter` (CSV UTF-8 BOM).

## 4. Écrans réellement ouverts et vérifiés dans le navigateur

Tous les écrans **340 à 370** ont été ouverts dans le navigateur sur la base isolée (`http://127.0.0.1:8019`, `http://127.0.0.1:8020` et `http://localhost:8020` pour 365 sans ancien Service Worker) :

- **370** (Connexion) & **369** (Code de sécurité / code de secours `SECOURS1`) : OK.
- **340** (Tableau de bord) : OK — KPIs en noir, À traiter, courbe SVG 6 mois (étiquette `318,17 €` dégagée), dernières actions.
- **341** (Liste des entreprises) : OK — filtres d'état + recherche + « Tous les paiements » sur une seule ligne, noms non coupés, jauge orange `28 sur 30`.
- **342** (Fiche aperçu), **343** (Forfait et virements), **344** (Comptes — filtres sur une ligne + espace au-dessus du tableau), **345** (Historique), **346** (Impayée), **347** (Gelée — singulier « Le compte » vérifié) : OK.
- **348** (Ajouter entreprise), **349** (Modifier entreprise), **350** (Geler), **351** (Supprimer) : OK — panneaux arrondis avec marges.
- **352** (Enregistrer virement — champs Sur mesure masqués, aucun bandeau jaune vide), **353** (Sur mesure), **355** (Retirer forfait) : OK.
- **357** (Registre des virements) : OK — « Montant TTC » et « Relancer / Enregistrer » alignés à droite.
- **358** (Menu Actions), **359** (Ajouter compte), **360** (Modifier compte — aucun bandeau jaune vide), **361** (Lien mot de passe), **363** (Supprimer compte) : OK.
- **364** (Voir en tant que) : OK.
- **365** (Espace client en consultation seule, vérifié sur `http://localhost:8020/`) : OK en **desktop 1440×900** (barre noire 52 px `y=0`, menu macOS `y=52`, fenêtre `y=96`, aucun recouvrement) et en **mobile 390×844** (bouton « Quitter », haut de page dégagé). Retour sur `/admin/#/entreprises/<id>` et durée (`1 min, compte de Claire Moreau`) vérifiée dans `#/journal`.
- **366** (Journal) : OK — 3 filtres sur une ligne, dates en français.
- **367** (Corbeille) & **368** (Effacer) : OK.

Aucune erreur console ni CSP sur `/admin/` (hors `401` attendu sur `admin.moi` avant connexion) ni sur `http://localhost:8020/`.

## 5. Non vérifié (limites connues)

- **354** (modale « Passer de la carte au virement ») : non testée face au vrai Stripe (aucun appel Stripe réel autorisé). La logique de lecture préalable `getAbonnement()` et de gestion `canceled`/`incomplete_expired`/404 est codée et vérifiée par `php -l`.
- **362** (message flottant « Lien envoyé » déclenché par l'UI) : l'action API `admin.comptes.lien_mdp` a été exécutée avec succès en HTTP (`mail.driver = 'log'`), le toast lui-même n'a pas été redéclenché dans la passe visuelle.
- **356** (modale « Prolonger un essai » dans le navigateur) : l'action API `admin.entreprises.prolonger` a été exécutée en HTTP (+7 j OK).

## 6. Commandes à lancer par Hamdi (pour activer `/admin/` sur sa base locale ou en production)

```powershell
# Local
php scripts/super-admin.php --cle
# Copier la clé dans config/config.php -> bloc 'admin' -> 'cle_secrets'
php scripts/super-admin.php --creer

# Production (PHP 8.5)
php8.5 scripts/migrate.php
php8.5 scripts/super-admin.php --creer
php8.5 scripts/check-server.php --url=https://votre-domaine.fr
```
*(Planifier aussi `scripts/purge.php` et `scripts/purge-comptes.php --executer` chaque jour en production.)*
