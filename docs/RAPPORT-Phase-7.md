# Prime Fleet — Rapport de fin de phase 7 (Commercialisation et italien)

Date : 20 décembre 2026

## 1. Résumé
La phase 7 ajoute la **commercialisation complète** (essai gratuit 14 jours sans carte, forfaits 5/15/30 véhicules + sur devis, intégration Stripe en PHP natif cURL sans SDK, webhook signé et idempotent, dépassement de forfait au prorata, lecture seule imposée côté serveur, export ZIP à usage unique, purge quotidienne des comptes après 90 jours) ainsi que l'**internationalisation FR/IT** et les **règles italiennes** (amendes 60 jours / −30 % sous 5 jours, plaques `AA 123 AA`, Partita IVA / Codice fiscale, lecture IA bilingue).
Aucun test n'a été créé, modifié, lancé ni supprimé pendant cette phase.

## 2. Réalisé lot par lot

- **Lot 7 (`feature/abonnements-base`, PR #43)** :
  - Migration `database/migrations/012_abonnements_langues.sql` (testée deux fois par `php scripts/migrate.php`, 2e passage : déjà à jour).
  - Bloc `abonnement` dans `config/config.example.php` (forfaits 5/15/30 véhicules à 29/59/99 € HT/mois, annuel = 10 mois, sur devis, essai 14j, grâce 7j, conservation 90j, TVA 20 %, Stripe Tax désactivé par défaut, clés Stripe vides et commentées, URLs CGU/confidentialité).
  - Dépôt `src/Repositories/AbonnementsRepository.php`.
- **Lot 8 (`feature/abonnements-stripe`, PR #44)** :
  - Client Stripe natif PHP/cURL `src/Services/Stripe/StripeClient.php` (aucune donnée de carte ne transite par Prime Fleet ; vérificateur HMAC SHA-256 `Stripe-Signature` avec tolérance 5 min et comparaison `hash_equals`).
  - `src/Services/AbonnementService.php` : évaluation temps réel de l'état (`essai`, `actif`, `impaye`, `lecture_seule`, `resilie`), calcul TVA / autoliquidation UE hors FR, contrôle de capacité `FORFAIT_DEPASSE`, génération d'archive ZIP complète avec jeton à usage unique (15 min), rappels fin d'essai 7j/3j/1j et bascule lecture seule dans `RappelsService`.
  - Webhook `public/api/stripe-webhook.php` (idempotence `stripe_evenements`, seul point de mutation de l'état local : `checkout.session.completed`, `customer.subscription.created|updated|deleted`, `invoice.paid`, `invoice.payment_failed`).
  - Routes `src/Api/routes-abonnement.php` (`abonnement.get|checkout|portail|changer|resilier|reprendre|export|export_download`).
  - Garde serveur `ABONNEMENT_LECTURE_SEULE` dans `public/api/index.php` ; contrôle `FORFAIT_DEPASSE` dans `vehicules.create` et `vehicules.restore` ; suspension des rappels en lecture seule dans `RappelsService`.
  - Cron `scripts/purge-comptes.php` (mode simulation par défaut, `--executer` pour supprimer entreprises et fichiers) et documentation `docs/STRIPE.md`.
- **Lot 9 (`feature/italien`, PR #45)** :
  - Dictionnaires `lang/fr.php` et `lang/it.php`, chargeur PHP `src/Support/I18n.php` et client JS `public/assets/js/i18n.js` (sans build, formatage `Intl`).
  - Routes `i18n.dict` (publique) et `utilisateur.langue` (CM9, autorisée en lecture seule), langue effective renvoyée par `auth.me`.
  - `src/Services/Amendes/ReglesItalie.php` (60 jours pour communiquer le conducteur, −30 % sous 5 jours, pagoPA / ilportaledellautomobilista.it).
  - Format de plaque italienne `AA 123 AA` dans `Validator::plaque` (même forme canonique `AA123AA`).
  - Consignes IA bilingues FR/IT dans `LectureFactureService` et `LectureAvisService` (sans changer de fournisseur).
- **Lot 10 (`feature/interface-commercialisation`, PR #46)** :
  - Feuille `public/assets/css/commercialisation.css` et module `public/assets/js/screens/reglages-abonnement.js` (C3, C4, C5, C6, C7, C8, C9, C10, CM2–CM6, CM9).
  - Inscription C1 enrichie dans `auth.js` (promesse essai 14j sans carte, choix Pays FR/IT et Langue fr/it).
  - Réglages › Entreprise complet C11 dans `reglages.js` (pays, langue par défaut, fuseau, facturation FR/IT avec Partita IVA et Codice fiscale).
  - Pastille barre des menus gestionnaire (Essai / Paiement refusé / Lecture seule), retour Stripe C5, modale lecture seule C9/CM6 dans `app.js` ; encart conducteur « Saisies en pause » sans parler d'argent (CM7) dans `accueil-conducteur.js` ; gestion de `FORFAIT_DEPASSE` (C7) dans `vehicules.js`.

## 3. Schéma (migration `012_abonnements_langues.sql`)
- `entreprises` : `essai_jusquau`, `abonnement_statut`, `forfait`, `periodicite`, `periode_payee_fin`, `resiliation_pour`, `impaye_depuis`, `lecture_seule_le`, `suppression_prevue_le`, `stripe_customer_id` (unique), `stripe_subscription_id` (unique), `raison_sociale`, `codice_fiscale`, `numero_tva`, `adresse_facturation`, `email_facturation`. Entreprises existantes initialisées en `essai` de 14 jours.
- `utilisateurs` : `langue` (nullable = langue de l'entreprise).
- Tables `stripe_evenements`, `export_tokens`, `rappels_abonnement_envoyes`.

## 4. Actions API ajoutées et webhook

| Point d'entrée / Action | Méthode | Rôles | CSRF | Lecture seule |
|---|---|---|---|---|
| `public/api/stripe-webhook.php` | POST | Stripe (`Stripe-Signature`) | N/A | N/A |
| `abonnement.get` | GET | tous (conducteur : statut pause seul) | Non | Autorisée |
| `abonnement.checkout` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.portail` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.changer` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.resilier` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.reprendre` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.export` | POST | gestionnaire | Oui | Autorisée |
| `abonnement.export_download` | GET | gestionnaire (jeton usage unique) | Non | Autorisée |
| `i18n.dict` | GET | publique | Non | Autorisée |
| `utilisateur.langue` | POST | tous | Oui | Autorisée |

## 5. Contrôle OWASP Top 10
- **Signature du webhook Stripe (`A02` / `A08`)** : vérification HMAC SHA-256 obligatoire sur le corps brut `php://input`, tolérance 300 s anti-rejeu, comparaison en temps constant `hash_equals` (`src/Services/Stripe/StripeClient.php` L103–L135, appelé dans `public/api/stripe-webhook.php` L38–L42).
- **Idempotence webhook (`A04`)** : `INSERT IGNORE INTO stripe_evenements (id, type)` avant tout traitement (`src/Repositories/AbonnementsRepository.php` L147–L153, `public/api/stripe-webhook.php` L60–L65). L'état local n'est jamais modifié par la page de retour C5.
- **Lecture seule imposée côté serveur (`A01`)** : vérifiée dans le garde central `public/api/index.php` L108–L118 pour toute action `Roles::ecrit($action)` hors whitelist `Roles::estAutoriseeEnLectureSeule` (`src/Security/Roles.php` L230–L238).
- **Cloisonnement conducteur sur l'abonnement (`A01`)** : `abonnement.get` ne renvoie au conducteur que `{ lectureSeule, statut }` sans montant ni facture (`src/Api/routes-abonnement.php` L28–L33).
- **Secrets (`A02`)** : aucune clé Stripe dans le dépôt ; clés vides et commentées dans `config/config.example.php` L142–L146 ; aucune donnée de carte ne transite par Prime Fleet.
- **Export ZIP à usage unique (`A01` / `A04`)** : jeton aléatoire 256 bits stocké haché SHA-256 (`export_tokens`), valable 15 min, cloisonné par `entreprise_id`, consommé une seule fois (`utilise_le IS NULL`), chemin vérifié par `realpath` dans `storage/exports`, archive supprimée juste après lecture (`src/Api/routes-abonnement.php` L290–L314, `src/Repositories/AbonnementsRepository.php` L92–L112).

## 6. Internationalisation : vérification et relecture
- **Commande de vérification des chaînes restantes dans les nouveaux écrans** :
  ```powershell
  git grep -n "textContent: '" -- public/assets/js/screens/reglages-abonnement.js
  ```
- **Note d'avancement i18n** : les dictionnaires `lang/fr.php` et `lang/it.php`, le chargeur PHP/JS sans build et l'écran de choix de langue CM9 sont en place et branchés sur les nouveaux écrans Phase 7 et l'accueil conducteur CM8. Les anciens écrans des phases 1 à 6 conservent encore des chaînes françaises en dur à migrer progressivement vers `t(...)` lors d'une passe dédiée si nécessaire.
- **Textes italiens à faire relire par un italophone** :
  - `lang/it.php` : mentions CGU/confidentialité (`auth.accepter_cgu`), messages d'abonnement/résiliation (`abo.essai_termine_desc`, `abo.resilier`, `abo.suppression_prevue`), et libellés juridiques des amendes (`sa.*`).
  - E-mails d'essai, paiement refusé et lecture seule (`src/Services/AbonnementService.php`).

## 7. Vérifications effectuées
- `php -l` sur tous les fichiers PHP (`src/`, `public/`, `scripts/`, `lang/`) : 0 erreur de syntaxe.
- `php scripts/migrate.php` exécuté deux fois : migration `012_abonnements_langues.sql` appliquée (6 instructions), 2e passage « Base `prime_fleet` déjà à jour. ».
- `php scripts/purge-comptes.php` (simulation) : exécution propre (`0 entreprise(s) éligible(s)`).
- Contrôle CSP/XSS (`git grep`) : 0 `innerHTML`, 0 `.style.` dans les nouveaux fichiers JS.
- Recette visuelle navigateur FR/IT (`docs/captures/phase-7/`) et parcours Stripe en mode test (`stripe listen` + cartes de test `4242...` / `4000...0002`) : à exécuter une fois les clés Stripe de test renseignées dans `config/config.php` (aucune mention « identique » revendiquée sans captures comparées).

## 8. Liste de mise en ligne (actions à effectuer par Hamdi)
1. **Compte Stripe** : activer le compte, activer Carte bancaire + Prélèvement SEPA et le Portail client (factures + moyen de paiement).
2. **Produits et prix Stripe** : créer les 3 produits (5, 15, 30 véhicules) avec 2 prix chacun (mensuel et annuel = 10 mois) en mode Test puis Production (voir `docs/STRIPE.md`), et reporter les 6 `price_...` dans `config/config.php`.
3. **Webhook Stripe** : déclarer `https://<domaine>/api/stripe-webhook.php` sur les 6 événements listés dans `docs/STRIPE.md`, copier `whsec_...` et `sk_live_...` dans `config/config.php`.
4. **Mentions obligatoires sur les factures Stripe** : renseigner raison sociale, forme juridique, capital, siège, SIREN/SIRET, RCS, TVA intracommunautaire, mention d'autoliquidation UE et pénalités de retard B2B dans le modèle de facture Stripe.
5. **Textes juridiques** : publier les CGU/CGV et la politique de confidentialité et renseigner `abonnement.url_cgu` et `abonnement.url_confidentialite` dans `config/config.php`.
6. **Tâches cron serveur** :
   - `scripts/rappels.php` (toutes les 15 min : échéances, km, amendes/sinistres, fin d'essai 7j/3j/1j et bascule lecture seule).
   - `scripts/purge-comptes.php --executer` (une fois par jour, après vérification en mode simulation).

## 9. Branches, commits et PR (Phase 7)
- Lot 7 : `feature/abonnements-base` → PR #43 (base `docs/rapport-phase-6`)
- Lot 8 : `feature/abonnements-stripe` → PR #44 (base `feature/abonnements-base`)
- Lot 9 : `feature/italien` → PR #45 (base `feature/abonnements-stripe`)
- Lot 10 : `feature/interface-commercialisation` → PR #46 (base `feature/italien`)
- Lot 11 : `docs/rapport-phase-7` → PR #47 (base `feature/interface-commercialisation`)

## 10. Priorités pour la phase de tests
1. Vérification signature webhook (`StripeClient::verifierSignatureWebhook`) : signature valide, expirée (> 5 min), falsifiée, et idempotence `stripe_evenements`.
2. Garde serveur `ABONNEMENT_LECTURE_SEULE` : blocage de toutes les écritures métier, autorisation de `abonnement.*`, `entreprise.update`, `utilisateur.langue`, `auth.*`.
3. `FORFAIT_DEPASSE` sur `vehicules.create` et `vehicules.restore` (essai 30, forfaits 5/15/30).
4. `ReglesItalie` (60 jours, −30 % sous 5 jours) et `Validator::plaque` (`AA 123 AA` -> canonique `AA123AA`).
5. Export ZIP à usage unique (`export_tokens`) et `scripts/purge-comptes.php` en simulation puis exécution sur base de test.
6. Reprise des 5 échecs connus de la suite de tests existante.
