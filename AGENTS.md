# Prime Fleet — règles de l'agent (toujours actives)

## Projet
SaaS de gestion de flotte pour TPE et PME (Prime Vision Solutions).
Stack : PHP 8.3 natif + MySQL/MariaDB via PDO + HTML/CSS/JS natifs en modules ES.
Aucun framework, aucun Composer, aucun bundler ni étape de build.
Environnement : Windows, Laragon, PowerShell. Espace de noms PHP : `PrimeFleet\`.
Deux rôles : `gestionnaire` (desktop façon macOS + mobile) et `conducteur` (PWA mobile + accueil desktop simplifié).

## Carte du dépôt
- `public/index.php` : coquille HTML + CSP + `$assetVersion`
- `public/api/index.php` : point d'entrée JSON unique (`?action=`), garde unique
- `public/admin/` : espace super admin séparé (`index.php`, `api.php`)
- `src/` : `Config.php`, `bootstrap.php`, `Http/`, `Security/`, `Repositories/`, `Services/`, `Support/`, `Api/`, `Admin/`, `Api/Admin/`
- `database/migrations/` : migrations SQL numérotées (`001_socle.sql`, …)
- `scripts/migrate.php` : application des migrations (CLI uniquement)
- `docs/DESIGN-MACOS.md`, `docs/design-macos/`, `docs/maquettes/macos/`, `docs/identite/logo-volant/` : références absolues de design
- `config/config.php` : secrets et base — NE JAMAIS lire, afficher ni commiter.

## Design (règle 0 bis — absolue)
1. Avant toute ligne d'interface, lire `docs/DESIGN-MACOS.md`, la fiche des écrans concernés dans `docs/design-macos/ecrans/` et regarder leurs captures.
2. Priorité : 1) capture, 2) HTML de `docs/maquettes/macos/source/` ou `planches/`, 3) fiche de l'écran, 4) `DESIGN-MACOS.md`.
3. Reproduction 100 % à l'identique. Aucun élément, couleur, animation, icône, texte ou écran inventé.
4. Écran ou état non couvert : s'arrêter et poser UNE question courte à Hamdi avant de coder.
5. `docs/archive-charte-1/` et `docs/maquettes/ecrans/` : ancienne charte, ne plus s'en servir.
6. Exception : `/admin/` suit `docs/super-admin/`, pas la charte macOS.

## Économie de tokens
1. Chercher (`rg -n`) avant de lire ; lire des plages de lignes, jamais un fichier > 300 lignes en entier (hors documents de design requis avant le lot d'interface).
2. Ne jamais ouvrir : `node_modules/`, `vendor/`, `storage/`, `.zip`, `.log`, `config/config.php`.
3. Modifier par remplacements ciblés. Ne pas relire un fichier juste modifié ; vérifier avec `php -l`.
4. Réponses courtes et directes en français.

## Règles de développement
- `declare(strict_types=1);` et types partout dans chaque fichier PHP.
- SQL : requêtes préparées uniquement, `utf8mb4`, `entreprise_id` imposé depuis la session dans chaque dépôt.
- JS : `textContent` pour toute donnée externe, jamais `innerHTML` avec donnée externe.
- Commentaires en français, interface 100 % en français, messages d'erreur API en français sans trace technique.
- Tests : pendant une phase, ne créer, modifier, lancer ni supprimer AUCUN test (seuls `php -l`, `php scripts/migrate.php` et le contrôle visuel dans le navigateur sont permis).
- Sécurité : vérifier chaque livraison contre l'OWASP Top 10 ; aucun secret ni clé côté navigateur ; services externes gratuits uniquement.
- Git : une branche par lot (`feature/...`, `fix/...`, `docs/...`), Conventional Commits en français, un commit = un changement logique. Jamais de push direct sur `main` sans l'accord de Hamdi ; jamais de `push --force`.
- Doute métier : s'arrêter et poser UNE question courte au lieu de deviner.
