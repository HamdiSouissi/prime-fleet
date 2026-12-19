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
- `src/` : `Config.php`, `bootstrap.php`, `Http/`, `Security/`, `Repositories/`, `Services/`, `Support/`, `Api/`
- `database/migrations/` : migrations SQL numérotées (`001_socle.sql`, …)
- `scripts/migrate.php` : application des migrations (CLI uniquement)
- `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/maquettes/`, `docs/identite/` : références absolues de design
- `config/config.php` : secrets et base — NE JAMAIS lire, afficher ni commiter.

## Design (règle 0 bis — absolue)
1. Avant toute ligne d'interface, lire en entier `docs/DESIGN.md`, `docs/DESIGN-ECRANS.md`, `docs/DESIGN-ICONES.md`, `docs/maquettes/source/maquettes.html`, regarder les captures de `docs/maquettes/ecrans/` et utiliser l'icône de `docs/identite/`.
2. Ordre de priorité en cas d'écart : 1) capture de l'écran, 2) `maquettes.html`, 3) guides `DESIGN*.md`.
3. Reproduction 100 % à l'identique. Aucun élément, couleur, animation, icône, texte ou écran inventé.
4. Écran ou état non couvert par les maquettes : s'arrêter et poser UNE question courte à Hamdi avant de coder.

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
