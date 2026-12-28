# Prime Fleet : espace super admin, prompt de réalisation

À réaliser en une seule fois : les 6 lots, dans l'ordre, sans validation intermédiaire et **sans aucun test**.

Tu travailles dans `C:\laragon\www\prime-fleet`. Tu construis un espace d'administration séparé, à l'adresse `/admin/`, réservé à un super admin : entreprises, forfaits par virement, comptes, consultation d'un espace client, journal.

## 1. Lecture obligatoire, dans cet ordre

1. `AGENTS.md`
2. `docs/super-admin/CONCEPTION.md` : règles métier et liste des écrans 340 à 370
3. **Chaque capture** de `docs/super-admin/captures/` avant de coder l'écran, puis le HTML du même nom dans `docs/super-admin/maquettes/` pour les mesures
4. Le code à réutiliser : `public/api/index.php`, `src/Security/Roles.php`, `src/Services/AuthService.php`, `src/Services/AbonnementService.php`, `src/Services/RappelsService.php`, `src/Api/routes-equipe.php`, `public/api/stripe-webhook.php`, `scripts/purge-comptes.php`

Priorité en cas d'écart : 1) ce prompt, 2) `CONCEPTION.md`, 3) capture, 4) HTML de la maquette. Les noms de fonctions datent du commit `ce7f3be` : cherche-les avec `rg`.

## 2. Règles absolues

- **Style** : la charte macOS (règle 0 bis d'`AGENTS.md`) ne s'applique **pas** à `/admin/`. Reproduis les captures 340 à 370 à l'identique, sans rien inventer. N'importe ni `mac.css`, ni les classes `pf-`, ni les modules de l'application cliente.
- **Aucun test** : n'en crée, modifie, lance ni supprime aucun. Permis : `php -l`, `node --check`, `php scripts/migrate.php` sur la base locale, contrôle dans le navigateur. Si un test existant devra changer, dis-le dans le rapport.
- **Aucun essai destructeur** : ne supprime, n'efface et ne gèle que des entreprises que tu as créées toi-même pour l'essai. Ne lance jamais `purge-comptes.php --executer`. Aucun appel à Stripe en mode réel.
- PHP 8.3 natif (la production est en 8.5), `declare(strict_types=1);`, types partout, requêtes préparées. Aucun framework, Composer, npm ni build.
- JS en modules ES natifs, `textContent` pour toute donnée, jamais `innerHTML`. Aucun attribut `style=""` ni script dans le HTML : la CSP l'interdit. Valeur calculée : `element.style.setProperty()`.
- Ne lis jamais `config/config.php`, `storage/`, `node_modules/`, `vendor/`, les `.zip` ni les `.log`. N'affiche jamais un secret.
- Information manquante : prends la solution la plus simple et la plus proche de l'existant, et note-la au rapport. Arrête-toi seulement si continuer risque de détruire des données ou d'enfreindre une règle.
- Git : pars de `origin/main` à jour, ou de la branche `docs/super-admin` si elle n’y est pas encore fusionnée. Branches du § 3, Conventional Commits en français, commits locaux seulement : ni push, ni fusion, ni déploiement. Pas de `git add -A`, `git stash`, `git reset --hard` ni `git checkout .`. Ne touche pas aux changements qui ne sont pas les tiens.

## 3. Les lots

| Lot | Branche | Contenu | Écrans |
|---|---|---|---|
| 1 | `feature/admin-socle` | base, connexion, coquille, journal en écriture | 369, 370 |
| 2 | `feature/admin-entreprises` | liste, fiche, ajout, gel, corbeille | 341, 342, 345 à 351, 356, 367, 368 |
| 3 | `feature/admin-virements` | forfaits et registre | 343, 352 à 355, 357 |
| 4 | `feature/admin-comptes` | comptes et liens | 344, 358 à 363 |
| 5 | `feature/admin-consultation` | voir en tant que | 364, 365 |
| 6 | `feature/admin-tableau-journal` | tableau de bord, journal, documentation | 340, 366 |

Chaque branche part de la précédente. Pour chaque lot : regarde les captures, code, contrôle la syntaxe, vérifie les points « Fini quand », commite, écris deux lignes de bilan, passe au suivant.

Premier commit du lot 1 : ajoute `docs/super-admin/` s'il n'est pas suivi (`docs(super-admin): ajouter la conception et les maquettes`). Deuxième commit : dans `AGENTS.md`, une ligne sous « Design » (« Exception : `/admin/` suit `docs/super-admin/`, pas la charte macOS ») et l'ajout de `/admin/` à la carte du dépôt.

## 4. Lot 1 : le socle

### 4.1 Une zone séparée

| Fichier | Rôle |
|---|---|
| `public/admin/index.php` | coquille HTML, `noindex`, sa propre version des fichiers |
| `public/admin/api.php` | point d'entrée JSON de l'administration, garde à part |
| `src/Admin/` | `Garde.php`, `AuthAdminService.php`, `Totp.php`, `Coffre.php`, services et dépôts de l'administration |
| `src/Api/Admin/routes-*.php` | actions, une famille par fichier |
| `public/assets/js/admin/`, `public/assets/css/admin.css` | interface, classes `ad-` |

- `Roles.php` ne reçoit **pas** de rôle super admin, `utilisateurs.role` ne change pas. Aucune action d'administration n'est joignable par `/api/index.php`, et l'inverse non plus.
- Les dépôts existants sont liés à une entreprise. Pour agir sur une entreprise, vérifie que l'identifiant existe, puis réutilise-les avec cet identifiant. Les requêtes sur toutes les entreprises vivent **uniquement** dans `src/Admin/`, avec un commentaire.
- **Toutes les actions de l'administration sont en POST**, lectures comprises. Raison : `public/sw.js` garde en cache les réponses GET qui ne commencent pas par `/api/`. En plus, fais ignorer par `sw.js` les chemins `/admin`, `/assets/js/admin/` et `/assets/css/admin.css`, puis augmente **ensemble** `$assetVersion` (`public/index.php`) et `ASSET_VERSION` (`public/sw.js`).

### 4.2 Base : `database/migrations/025_super_admin.sql`

Vérifie que 025 est libre. Compatible MySQL et MariaDB, sans déclencheur. Tables en InnoDB `utf8mb4_unicode_ci`, identifiants `CHAR(36)`.

- `administrateurs` : `email` unique, `prenom`, `nom`, `password_hash`, `totp_secret_chiffre`, `totp_dernier_pas BIGINT NULL`, `actif`, `derniere_connexion`, dates.
- `administrateurs_codes_secours` : `administrateur_id` (CASCADE), `code_hash`, `utilise_le`.
- `sessions_admin` : `token_hash` unique, `administrateur_id` (CASCADE), `csrf_token`, `etape ENUM('code','ouverte')`, `essais_code`, `user_agent`, `derniere_activite`, `expire_le`, `cree_le`.
- `consultations_admin` : `token_hash` unique, `csrf_token`, `administrateur_id`, `utilisateur_id`, `entreprise_id` (les trois en CASCADE), `expire_le`, `terminee_le`, `cree_le`.
- `virements` : `entreprise_id` (CASCADE), `forfait` (code du tarif ou `sur_mesure`), `max_vehicules`, `periodicite ENUM('mensuel','annuel')`, `prix_ht_centimes`, `tva_pourcent`, `montant_ttc_centimes`, `reference VARCHAR(80)`, `recu_le DATE`, `debut DATE`, `fin DATE`, `retire_le DATETIME NULL`, dates. Index `(entreprise_id, debut, fin)` et `(recu_le)`.
- `journal_admin` : `id BIGINT AUTO_INCREMENT`, `administrateur_id`, `administrateur_nom`, `entreprise_id`, `entreprise_nom`, `action`, `detail VARCHAR(255)`, `ip`, `cree_le`. **Sans clé étrangère** : les lignes survivent à une suppression définitive.
- `revenus_mensuels` : `mois DATE` clé primaire, `revenu_ht_centimes`, `mis_a_jour_le`.
- `entreprises` : ajoute `gelee_le`, `gel_motif VARCHAR(255)`, `supprimee_le` (tous NULL), index sur `supprimee_le`. Une entreprise gelée garde `statut = 'suspendue'`, déjà prévu et déjà refusé à la connexion.
- `rappels_abonnement_envoyes.type` : ajoute `virement_30j`, `virement_15j`, `virement_3j`, `virement_fini`, `virement_relance`, en gardant les valeurs actuelles.

### 4.3 Connexion

1. **370** : e-mail et mot de passe. Même travail et même message que le compte existe ou non (hash factice, comme `AuthService::login`). `LoginThrottle` avec l'e-mail préfixé par `admin:`. Mot de passe juste : session `etape = 'code'`, 5 minutes.
2. **369** : code TOTP (RFC 6238, SHA-1, 6 chiffres, 30 s, un pas de tolérance de chaque côté), comparé avec `hash_equals`. Un pas déjà accepté est refusé : mets `totp_dernier_pas` à jour par un `UPDATE` conditionnel, pour que deux envois simultanés ne passent pas. 5 essais, puis retour à 370. « Utiliser un code de secours » remplace le champ par un champ texte dans la même carte ; chaque code sert une fois.
3. Code juste : **nouveau jeton** et nouveau CSRF, `etape = 'ouverte'`.

- Cookie `pf_admin` : `HttpOnly`, `SameSite=Strict`, `Secure` en HTTPS, `Path=/admin`, sans durée. Seule l'empreinte SHA-256 est en base.
- Session : 30 minutes sans activité, 8 heures au plus, contrôlées par le serveur. Expirée : retour à 370 avec « Votre session est terminée. Reconnectez-vous. »
- `Coffre.php` chiffre le secret TOTP en AES-256-GCM (`openssl`) avec `admin.cle_secrets`, 32 octets en base64. Clé absente ou invalide : l'administration répond 503 « L'administration n'est pas encore configurée. » et rien d'autre ne casse.
- `config/config.example.php` : bloc `admin` avec `cle_secrets` vide, `cookie`, `inactivite_minutes`, `duree_heures`. Ne crée ni ne modifie `config.php`.
- `scripts/check-server.php` : signale la clé vide avec `$avis`, **jamais** avec `$point`, sinon le déploiement échouerait.

`scripts/super-admin.php`, ligne de commande seulement :
- `--cle` affiche une clé neuve à copier dans `config.php` ;
- `--creer` demande e-mail, prénom, nom et mot de passe (12 caractères au moins, sans jamais le passer en argument), puis affiche **une seule fois** la clé TOTP, l'adresse `otpauth://` et 10 codes de secours ;
- `--reinitialiser` refait mot de passe, TOTP et codes, et ferme les sessions. Il n'y a pas de « mot de passe oublié » dans l'administration.

### 4.4 La garde de `public/admin/api.php`

Même ordre que `public/api/index.php`, tout refusé par défaut : `OriginGuard`, action déclarée et méthode POST, session `ouverte`, CSRF sur **toutes** les actions sauf la connexion et `admin.moi` (qui rend le jeton), limitation de débit, puis action. Mêmes réponses JSON (`Response`), messages en français, aucune trace technique.

### 4.5 Le journal

`JournalAdminRepository` n'a que deux méthodes : ajouter et lire. Toute écriture ajoute une ligne **dans la même transaction**. Le journal ne contient ni mot de passe, ni jeton, ni code. Note aussi les connexions réussies, refusées et les déconnexions.

### 4.6 L'interface

- Police Geist, hébergée dans `public/assets/fonts/` : `geist-latin-wght-normal.woff2` et `geist-latin-ext-wght-normal.woff2`, prises sur `https://cdn.jsdelivr.net/npm/@fontsource-variable/geist/files/`, avec la licence OFL. `font-weight: 100 900`, `font-display: swap`. Aucun appel externe à l'exécution.
- Couleurs, rayons, tailles : relève-les dans les maquettes et mets-les en variables `--ad-`.
- Navigation par ancre : `#/`, `#/entreprises`, `#/entreprises/<id>/<onglet>`, `#/virements`, `#/journal`, `#/corbeille`. Retour du navigateur, rechargement et filtres fonctionnent.
- Fenêtres et panneaux latéraux en `<dialog>` avec `showModal()` : Échap ferme, le focus revient au bouton d'origine, une saisie en cours n'est pas perdue par un clic à côté. Menu « Actions » utilisable au clavier. Focus toujours visible.
- Erreur de champ sous le champ, reliée par `aria-describedby` ; erreur générale dans la fenêtre. Réussite : message flottant du modèle 362. Bouton désactivé pendant l'envoi : aucun double enregistrement.
- Tableaux : 20 lignes par page, pagination du modèle 344, cachée s'il n'y a qu'une page. Recherche après 250 ms ; une réponse en retard est ignorée. Vide : une phrase dans le cadre du tableau (« Aucune entreprise », « Aucun résultat »).
- Les initiales prennent une des 6 teintes de la maquette, choisie par le nom.
- Dates et heures en français, heure de Paris. Prix sans décimales inutiles.
- Sous 820 px : le menu passe en haut, les tableaux défilent dans leur cadre, un panneau prend toute la largeur. Rien d'autre n'est dessiné pour le téléphone.

**Fini quand** : on ouvre et on ferme une session avec mot de passe et code ; un code déjà utilisé est refusé ; un gestionnaire connecté à l'application n'obtient rien de `/admin/api.php` ; l'application cliente marche comme avant.

## 5. Lot 2 : les entreprises

- **Liste (341)** : une requête groupée, pas une requête par entreprise. États et priorités de `CONCEPTION.md`, calculés par **une seule** fonction partagée avec la fiche et le tableau de bord. Jauge orange au-dessus de 90 %. Recherche par nom, SIRET ou e-mail d'un compte. Les entreprises à la corbeille n'apparaissent pas.
- **Fiche (342, 346, 347)** : gestionnaire affiché = le plus ancien gestionnaire actif. Dernière connexion = la plus récente de tous les comptes. « Réactiver » agit tout de suite, puis message flottant.
- **Historique (345)** : réunit `journal_admin`, `journal_audit` (création, désactivation, réactivation, suppression de compte, inscription) et `rappels_abonnement_envoyes`. Colonne « Par » : « Super admin », nom de la personne ou « Automatique ».
- **Ajouter (348)** : `EntreprisesRepository::creer`, essai de `abonnement.essai_jours`, premier gestionnaire, lien pour choisir le mot de passe (§ 7). Le tout dans une transaction, l'e-mail après. « Forfait par virement » : ouvre ensuite 352. E-mail déjà pris : erreur sous le champ.
- **Modifier (349)** : `nom`, `raison_sociale`, `siret`, `numero_tva`, `adresse_facturation`, `email_facturation`, avec les règles de `Validator`. Client Stripe existant : `mettreAJourClient`, sans bloquer l'enregistrement si Stripe ne répond pas.
- **Prolonger (356)** : ajoute 7, 14 ou 30 jours à partir de la fin de l'essai, ou d'aujourd'hui si elle est passée. Une entreprise passée en lecture seule après son essai redevient `essai`, avec `lecture_seule_le` et `suppression_prevue_le` vidés. Refusé si elle a déjà eu un forfait payé.
- **Geler (350)** : `statut = 'suspendue'`, `gelee_le`, motif, suppression des sessions, fin des consultations.
- **Supprimer (351)** : nom retapé et revérifié par le serveur. Si un abonnement Stripe existe : ferme les paiements ouverts et annule l'abonnement tout de suite. **Stripe d'abord** ; s'il échoue, rien n'est supprimé et le message le dit. Puis `supprimee_le`, `statut = 'suspendue'`, sessions fermées.
- **Restaurer (367)** : vide `supprimee_le`. Si `gelee_le` est rempli, elle reste gelée. Un ancien client Stripe revient en lecture seule avec 90 jours de conservation.
- **Effacer (368)** : `SuppressionEntrepriseService::effacer()`, qui reprend le code de `purge-comptes.php` (base, `storage/uploads/<id>`, exports). Le script l'utilise aussi.

`StripeClient::request()` ne sait faire que GET et POST : ajoute `DELETE` pour `annulerAbonnement()`.

**Le gel arrête vraiment tout.** Aujourd'hui, `RappelsService::envoyerTout` traite toutes les entreprises. Exclus celles dont le `statut` n'est pas `active` : rappels, notifications push, lecture des factures (`scripts/lecture-factures.php`) et e-mail de paiement refusé du webhook. Le webhook continue de tenir à jour l'état de l'abonnement.

**`scripts/purge-comptes.php`** efface désormais : 1) les entreprises à la corbeille depuis 30 jours ; 2) celles d'aujourd'hui (`suppression_prevue_le` dépassée), **sauf** si elles sont gelées ou si `etat()` dit qu'elles ne sont plus en lecture seule. La simulation reste le mode par défaut.

**Fini quand** : une entreprise gelée ne se connecte plus et n'est plus dans les rappels ; une entreprise supprimée puis restaurée retrouve ses données ; un nom mal retapé est refusé par le serveur.

## 6. Lot 3 : forfaits et virements

### 6.1 Le calcul, dans `AbonnementService::etat()`

`etat()` reste la seule source de vérité. Aujourd'hui, elle ne regarde jamais `periode_payee_fin` : un forfait sans Stripe ne finirait jamais. Ordre à suivre, sur les virements non retirés, dates incluses, heure de Paris :

1. **Un virement couvre aujourd'hui** : `actif`. Forfait, nombre de véhicules, périodicité et prix viennent de cette ligne. La fin affichée est celle des périodes qui se suivent sans trou.
2. Sinon, un abonnement Stripe est en cours : règles actuelles.
3. Sinon, un essai est en cours : règles actuelles.
4. Sinon, le dernier virement est fini : `impaye` pendant 7 jours (`grace_impaye_jours`), puis `lecture_seule`.
5. Sinon : règles actuelles.

`etat()` ajoute `paiement` (`stripe`, `virement` ou `aucun`). Pour un forfait sur mesure, `forfait` vaut `sur_mesure`. Vérifie chaque appel de `forfaits()[...]`, `forfaits.find(...)` et `verifierCapaciteVehicule` : aucun ne doit échouer sur ce code. Côté liste, charge les virements en une seule requête.

### 6.2 Enregistrer (352, 353, 354)

- Périodes qui se chevauchent : refusées, avec les dates en cause. Contrôle dans une transaction qui verrouille la ligne de l'entreprise.
- Début proposé : lendemain de la dernière période, sinon lendemain de la fin payée chez Stripe, sinon aujourd'hui. Fin proposée : un mois ou un an moins un jour. Attention aux fins de mois (31 janvier plus un mois).
- Montant TTC proposé : prix HT plus TVA, arrondi au centime. Un montant reçu différent est accepté et signalé en orange dans la fenêtre. 0 € accepté.
- Forfait trop petit pour la flotte : refusé, comme `refusCapacite`.
- Enregistrer vide toujours `impaye_depuis`, `lecture_seule_le` et `suppression_prevue_le`. Si la période couvre aujourd'hui, mets aussi à jour `abonnement_statut`, `forfait` (`sur_mesure` compris), `periodicite` et `periode_payee_fin`.
- **Client Stripe** : 354 n'arrête rien, il explique et ouvre 352. À l'enregistrement, `cancel_at_period_end` est posé chez Stripe **avant** l'écriture en base ; si la base échoue, il est retiré. Le début ne peut pas précéder la fin déjà payée.
- « Modifier » (343) rouvre 352 rempli avec la période en cours et modifie cette ligne. « Enregistrer un virement » crée une nouvelle période. Depuis 357, le bouton du haut demande d'abord l'entreprise, avec un champ en haut du même panneau.

### 6.3 Les pièges Stripe, à traiter dans ce lot

- **`customer.subscription.deleted`** écrit aujourd'hui `resilie` et une date de suppression à 90 jours. Après un passage au virement, le client qui paie serait **effacé** par la purge. S'il existe un virement en cours ou à venir : vide `stripe_subscription_id`, `resiliation_pour` et `suppression_prevue_le`, et ne passe pas en `resilie`.
- `customer.subscription.updated` et `invoice.payment_failed` ne doivent ni remplacer un forfait par virement en cours, ni envoyer d'e-mail à son sujet.
- `abonnement.checkout`, `changer`, `resilier`, `reprendre` et `reessayer` répondent 409 quand un virement est en cours ou à venir : « Votre forfait est payé par virement. Écrivez-nous pour le modifier. »

### 6.4 Retirer (355), registre (357), relances

- Retirer : `retire_le` sur les périodes en cours et à venir, puis `lecture_seule` tout de suite, sans grâce, avec `suppression_prevue_le` à 90 jours. L'étape 4 du calcul ne s'applique pas à un forfait retiré. Les lignes restent au registre.
- « Virements attendus » : périodes qui finissent dans 30 jours ou moins, ou finies depuis 7 jours au plus, sans suite. « Relancer » envoie l'e-mail tout de suite, une fois par jour au plus.
- « Exporter » (357 et 366) : CSV UTF-8 avec BOM, point-virgule. Une cellule qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour est précédée d'une apostrophe.
- Relances automatiques dans `traiterCycleEntreprise`, à partir de 8 h : 30, 15 et 3 jours avant la fin, puis le lendemain. Jamais deux fois : `rappels_abonnement_envoyes`. Destinataires : gestionnaires actifs et `email_facturation`, sans doublon. Gabarit `ModeleEmail`.
  - Avant : « Votre forfait Prime Fleet finit le {date} » / « Pour continuer sans coupure, faites votre virement de {montant} € TTC avant cette date. Une question ? Écrivez à {contact_sur_devis}. »
  - Après : « Votre forfait Prime Fleet est fini » / « Sans virement avant le {date de fin de grâce}, votre espace passe en lecture seule. Vos données sont gardées. »
- L'e-mail de passage en lecture seule parle d'« essai ou de régularisation » : adapte la phrase pour un virement fini.

### 6.5 Chez le client

Dans Réglages > Abonnement et le détail du forfait, si `paiement` vaut `virement` : forfait, prix et date de fin réels, « Payé par virement » à la place de « Facturation gérée par Stripe », boutons Stripe cachés. Aucun autre changement d'aspect.

**Fini quand** : un virement enregistré à l'avance prend la suite le bon jour ; un client passé de la carte au virement n'est jamais sans forfait, jamais prélevé deux fois et jamais dans la liste de la purge ; après la fin, 7 jours de grâce puis lecture seule.

## 7. Lot 4 : les comptes

- Réutilise les règles de `routes-equipe.php`. Sors le code commun dans un service plutôt que de le recopier, sans changer les réponses de `equipe.*`.
- **Ajouter (359)** : mot de passe aléatoire jamais affiché, `doit_changer_mdp = 0`, puis lien pour en choisir un. E-mail déjà pris : 409 sous le champ.
- **Modifier (360)** : e-mail modifiable aussi pour un gestionnaire. S'il change : liens et sessions fermés. L'avis orange n'apparaît que si l'e-mail a changé. Passer conducteur le dernier gestionnaire actif : refusé.
- **Désactiver, réactiver** : effet immédiat, mêmes règles qu'aujourd'hui (sessions fermées, affectation close). Le menu propose « Réactiver » pour un compte désactivé.
- **Supprimer (363)** : refusé pour le dernier gestionnaire actif. Ferme l'affectation, puis supprime. 11 tables suivent en cascade, dont `affectations`, `qualifications`, `echeances` et `anomalies` : supprime aussi les fichiers de leurs photos.
- **Lien (361, 362)** : `DemandesMotDePasseRepository`, 1 heure, usage unique. Texte : « Bonjour {prénom}, voici un lien pour choisir un nouveau mot de passe Prime Fleet. Il est valable 1 heure et ne sert qu'une fois. » Refusé pour un compte désactivé ou une entreprise gelée. N'affiche « Lien envoyé » que si l'envoi a réussi.
- **Invitation** (348, 359) : même lien, valable **72 heures**, avec « Votre espace Prime Fleet est prêt. Choisissez votre mot de passe pour l'ouvrir. » `PurgeService::purgerBase` efface les demandes un jour après leur création : base-toi sur `expire_le`, sinon l'invitation meurt avant.
- Le jeton est toujours après `#` dans l'adresse, comme aujourd'hui. Le lien part de `app.public_url`, jamais de l'en-tête `Host`.

**Fini quand** : une personne invitée choisit son mot de passe et se connecte ; il reste toujours un gestionnaire actif.

## 8. Lot 5 : voir en tant que

### 8.1 Le serveur

- `/admin/api.php` crée une ligne dans `consultations_admin` et pose le cookie `pf_consultation` : `HttpOnly`, `SameSite=Strict`, `Path=/`, sans durée. 30 minutes, **jamais prolongées**. Le cookie `pf_session` n'est ni lu ni modifié : le super admin peut être connecté à sa propre entreprise.
- `public/api/index.php` : si `pf_consultation` est présent, il est **prioritaire**. Valide : la session est celle du compte consulté. Expiré ou fermé : efface le cookie et réponds 401 `CONSULTATION_TERMINEE`, sans retomber en silence sur `pf_session`.
- Contrôle à chaque requête : super admin actif, session d'administration non fermée volontairement, entreprise active, compte actif.
- **Liste blanche** : `Roles::CONSULTATION` énumère les actions de lecture permises. Tout le reste répond 403 `CONSULTATION_SEULE` « Consultation seule : rien n'est modifié. » Contrôle placé **avant** les actions publiques, sinon `auth.*` passerait. Ne déduis pas la liste d'`ECRITURE` : `abonnement.export_download` est un GET qui consomme un jeton. À exclure aussi : toute écriture, `auth.*` sauf `auth.me`, `push.*`.
- Une lecture ne doit rien écrire : `notifications.list` appelle `synchroniser()`, saute cet appel en consultation. Ne mets à jour ni `derniere_connexion`, ni `derniere_activite`. Aucun `poserCookie`.
- Un mot de passe temporaire ne bloque pas la consultation : contourne `PASSWORD_CHANGE_REQUIRED` et renvoie `doitChangerMdp: false`.
- `auth.me` ajoute `consultation: { prenom, nom, entreprise, expireLe }`.
- `consultation.quitter`, dans `/api/index.php`, avec le CSRF de la consultation : ferme la ligne, efface le cookie, écrit la durée au journal. Elle marche même si la session d'administration a expiré. Une consultation expirée est aussi journalisée, une seule fois.

### 8.2 L'application cliente

- Barre de 52 px (365), toujours visible, sur ordinateur et téléphone. Elle décale l'application, ne recouvre rien (`position: fixed` et `100dvh` de `mac.css` compris) et reste au-dessus des fenêtres. Sur téléphone, le bouton devient « Quitter ».
- « Quitter et revenir à l'administration » ouvre `/admin/#/entreprises/<id>`. `CONSULTATION_TERMINEE` fait de même.
- En consultation : aucune donnée hors ligne, aucune file d'attente envoyée, aucun abonnement aux notifications, aucun `localStorage` modifié. Vérifie `offline-conducteur.js`, `notifications-push.js`, `donnees.js` et les écrans du conducteur. Les données du client ne restent pas sur l'appareil après « Quitter ».
- Une écriture refusée montre le message du serveur dans le message court habituel.
- Augmente ensemble `$assetVersion` et `ASSET_VERSION`.

**Fini quand** : gestionnaire et conducteur s'affichent ; tout enregistrement est refusé par le serveur, même appelé à la main ; après « Quitter », l'ancienne session du super admin est intacte.

## 9. Lot 6 : tableau de bord, journal, documentation

- **À traiter (340)** : virements attendus (orange), paiements refusés (rouge), essais qui finissent dans 14 jours ou moins (orange à 3 jours ou moins, gris au-delà). Triés par date.
- **Revenu** : règle de `CONCEPTION.md`. `scripts/purge.php` enregistre chaque jour le mois en cours dans `revenus_mensuels`. La courbe montre 6 mois au plus et seulement les mois mesurés ; un seul mois : un point. Sans mois précédent, la ligne « +41 € depuis novembre » disparaît. La courbe est un SVG créé avec `createElementNS`, lisible par un lecteur d'écran.
- **Journal (366)** : filtres par entreprise ou compte, type d'action et période, faits par le serveur. Aucune action pour modifier ou effacer.
- `docs/super-admin/MISE-EN-SERVICE.md` : créer la clé, la copier dans `config.php`, créer le super admin en local et sur le serveur (`php8.5`), garder les codes de secours, vérifier que `purge-comptes.php` et `purge.php` sont planifiés, régénérer l'accès en cas de perte.
- `docs/RAPPORT-Super-admin.md` : fait, non vu à l'écran, choix pris seul, tests existants à adapter, points à vérifier par Hamdi.
- Relecture finale contre l'OWASP Top 10 : accès par action, identifiants d'une autre entreprise, CSRF, injection, XSS, secrets, journal.

## 10. Réponse finale

En français, courte : les 6 branches et leurs commits, ce qui a été vu dans le navigateur, ce qui ne l'a pas été, les écarts, et les commandes que Hamdi doit lancer lui-même.
