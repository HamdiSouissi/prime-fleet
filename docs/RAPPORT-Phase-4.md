# Rapport de fin de phase 4 : coûts et factures

Branche `claude/project-thread-ue2sv8`, à fusionner dans `main` par Hamdi.

## 1. Ce qui est livré

- **Base** : migration `007_couts_factures.sql` (catégories de dépenses, factures, dépenses, réglages de lecture). Les montants sont en centimes.
- **API** (`src/Api/routes-couts.php`) : `couts.resume`, `couts.export` (CSV, PDF, ZIP avec justificatifs), `depenses.*`, `factures.*` (envoi, liste, valider, refuser, relancer, fichier), `categories.*`, `lecture.*`. Rôles fail-closed, `entreprise_id` imposé par la session.
- **Lecture automatique des factures** : IA gratuite et auto-hébergée (Ollama + Qwen3-VL), appelée en arrière-plan par `scripts/lecture-factures.php`, sortie JSON contrainte par un schéma, température 0. Détection de doublons (fournisseur, date, montant). Le gestionnaire vérifie toujours avant validation ; saisie à la main possible partout.
- **Ordinateur** : fenêtre Coûts, onglet Coûts de la fiche véhicule, accueil (Coût réel, compteur Factures à vérifier), Réglages (Catégories, Lecture des factures).
- **Mobile** : Coûts (Mois/Année, classement), menu Ajouter, saisie à la main, lecture en cours, À vérifier, Corriger, illisible, doublon, refus, détail et suppression, bloc coûts de la fiche véhicule, carte « Ce mois » de l'accueil.

## 2. Mise en route

1. `php scripts/migrate.php` (applique 007 ; la phase 3 corrigée apporte 006, à fusionner avant).
2. Installer Ollama sur le serveur puis `ollama pull qwen3-vl:8b` (environ 16 Go de RAM ; `qwen3-vl:4b` sur un petit serveur). Copier le bloc `ia` de `config/config.example.php` dans `config/config.php`.
3. Planifier `scripts/lecture-factures.php` (balayage de secours, toutes les 5 minutes).
4. Depuis la migration 008 : plusieurs API gratuites avec bascule automatique avant Ollama, voir `docs/IA-GRATUITES.md`.

## 3. Écarts et points à connaître

- La note éditoriale sous le graphique (« Novembre : embrayage… ») n'est pas produite : elle dépend de données que l'application ne possède pas.
- Libellés choisis par moi dans Réglages > Lecture, option « Véhicule proposé » (automatique, par plaque, par conducteur) ; sur mobile, l'option « Autre motif… » du refus ouvre une petite feuille de saisie du motif (non dessinée).
- Les temps de lecture (30 à 90 s sur processeur) et la fiabilité des montants dépendent du modèle : toujours vérifier.
- Le test `recette-phase-3` attend désormais 3 widgets à l'accueil (le Coût réel s'ajoute). `CoutsTest` a été écrit pendant la phase.
- Conflits possibles à la fusion avec la branche `fix/revue-phase-3` (PR #22) : `accueil-echeances.js`, `echeances.css`, `vehicules.js`, `api.js`, `app.js`, `sw.js`, `index.php`, `MigrationsTest.php`.

## 4. Sécurité (OWASP)

Requêtes préparées partout, `entreprise_id` forcé, rôles fail-closed (A01), envois validés (type MIME réel, taille, nom stocké aléatoire, hors dossier public) (A04/A05), aucun HTML construit avec des données externes (`textContent`), aucun attribut `style` en ligne (CSP), justificatifs servis uniquement après contrôle de session et en-tête `X-Requested-With`, limitation de débit sur les envois, journal d'audit sur validation, refus et suppression, appels IA uniquement vers `localhost` (aucune donnée envoyée à un tiers).

## 5. Tests

`node scripts/tests-complets.mjs` : 18 suites sur 18 vertes (13 PHP dont CoutsTest 74/74 et MigrationsTest 33/33, 5 JS dont `recette-phase-4`). Détail dans `docs/TESTS.md`, captures dans `docs/captures/tests-phase-4/`.
