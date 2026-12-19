# Rapport de fin de phase 3 : échéances et alertes

Branche `claude/project-thread-xf51xo`, pull request vers `main`. Phase codée par Claude (choix de Hamdi), sur la base des maquettes validées le 19/12/2026 (onglet « Phase 3 » : 20 écrans ordinateur, 18 mobile).

## 1. Ce qui est livré

**Base de données** (`database/migrations/005_echeances_rappels.sql`) : colonne virtuelle `plaque_active` et clé unique `uq_vehicule_entreprise_plaque_active` (une plaque peut être reprise quand l'ancien véhicule est archivé), `km_initial` / `date_km_initial`, tables `types_echeance`, `echeances`, `echeance_evenements` (historique), `rappels_reglages`, `rappels_envoyes` (idempotence des envois). Six types par défaut semés pour chaque entreprise (contrôle technique, assurance, entretien, pneus, permis et visites, équipements).

**API** (`src/Api/routes-echeances.php`, table de rôles fail-closed `Roles.php`) : `echeances.list/get/create/rdv/done/postpone/cancel/cible/mine`, `echeances.types/type_save`, `rappels.get/save/test`, `vehicules.restore`. Les qualifications d'un conducteur (permis, visite médicale, FCO, carte conducteur) sont matérialisées en échéances et restent synchronisées dans les deux sens. Statuts calculés côté serveur : en retard, à venir (30 jours, 1 500 km), à jour, fait.

**Rappels e-mail** : `MailerService` (pilotes `log`, `mail`, `smtp`), `RappelsService` (paliers J-30/15/3 réglables, premier e-mail de retard le lendemain puis relance chaque lundi, suspendue quand un rendez-vous est pris, rappel la veille du rendez-vous, rappel kilométrique). Tâche planifiée : `0,15,30,45 * * * * php /chemin/prime-fleet/scripts/rappels.php`. Réglages dans Réglages > Rappels et notifications.

**Interface** (identique aux maquettes, ordinateur et mobile) : application Échéances (liste, mois/semaine, année, détail avec alerte, rappels envoyés et historique, feuilles Nouvelle échéance / Prendre rendez-vous / Marquer fait avec justificatif / Reporter avec motif), Réglages Rappels et Types d'échéances, onglet Échéances de la fiche véhicule, prochaine échéance colorée dans la liste des véhicules, véhicules archivés en lecture seule avec « Restaurer », avertissement de réutilisation de plaque (restaurer ou créer un nouveau véhicule), accueil du gestionnaire avec les échéances (D1 / M1, widgets Flotte et Rendez-vous pris), fiche conducteur avec alerte et échéances (D11), accueil du conducteur avec « À faire » (D16 / M14), badge sur l'icône Échéances.

**Restes des phases précédentes** : seuil 999 px à source unique (`--pf-bp-mobile-max` dans `tokens.css`, lu par `breakpoints.js`, concordance contrôlée par `tests/breakpoints.test.mjs`) ; mot de passe temporaire jamais perdu quand le gestionnaire change d'écran pendant la création (feuille globale montée sur `body`, déjà couverte par la recette phase 2, vérifiée de nouveau).

## 2. Écarts et décisions à connaître

- Aucune maquette ne montre la fiche conducteur mobile avec une alerte, ni le champ « titre libre » d'une échéance : rien n'a été inventé, le titre d'une échéance est le nom de son type (ou le libellé de la qualification).
- L'accueil de démarrage reste affiché tant qu'aucune échéance n'existe (l'étape 3 y est désormais active et mène à « Nouvelle échéance »). Comme une qualification crée une échéance, l'accueil bascule dès qu'un conducteur a un permis daté.
- La phrase « Sara a reçu un rappel le 7 déc. » (D11, D16) n'est pas affichée : l'information n'est pas fournie à ces écrans. À confirmer avec Hamdi si elle doit l'être.
- Le titre de la fenêtre d'accueil reste « Prime Fleet » (la maquette affiche « Aujourd'hui »).
- Les résumés hebdomadaires, notifications de factures et d'anomalies sont laissés aux phases 4 et 5, comme validé.
- Fichier `tests/EcheancesTest.php` écrit pendant la phase (au lieu de la fin) pour sécuriser le moteur de rappels : la règle « tests en fin de phase » n'a pas été suivie sur ce point.
- Le test `recette-phase-2` a été adapté (les qualifications sont maintenant créées après la capture Q15 ; l'accueil mobile devient M1).

## 3. Contrôle sécurité (OWASP)

Requêtes préparées partout avec `entreprise_id` pris dans la session (A01/A03), rôles fail-closed pour chaque nouvelle action (A01), justificatifs vérifiés comme appartenant à la même cible (A01), aucune donnée externe injectée en HTML (`textContent`, icônes statiques), aucun attribut `style` en ligne (CSP `style-src 'self'`), e-mails de rappel construits sans entrée libre non échappée, envoi idempotent (pas de double e-mail), journal d'audit sur restauration et changements d'échéance, tâche planifiée refusée hors CLI.

## 4. Tests

Voir `docs/TESTS.md`. Résultat final de `node scripts/tests-complets.mjs` : 12 suites PHP et 4 suites JS, toutes vertes (EcheancesTest 31/31, MigrationsTest 29/29, VehiculesTest 22/22, recette phase 3, breakpoints, pwa, recette phase 2). Captures de la recette dans `docs/captures/tests-phase-3/`.

## 5. À faire par Hamdi

1. Relire et fusionner la pull request (merge commit).
2. Planifier la tâche `scripts/rappels.php` (cron ou Planificateur de tâches Windows) et renseigner le bloc `mail` de `config/config.php` (pilote `smtp` ou `mail`) ; en développement, les e-mails sont écrits dans `storage/mail/`.
3. Jouer `php scripts/migrate.php` pour appliquer la migration 005.
