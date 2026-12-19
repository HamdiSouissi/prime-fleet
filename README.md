# Prime Fleet

SaaS de gestion de flotte de véhicules pour TPE et PME (transport, livraison, artisans, services, commerciaux itinérants). Édité par **Prime Vision Solutions** (`primevisionsolutions.fr`).

> « Plus aucune échéance ratée, et le coût réel de chaque véhicule sous les yeux. »

## Prérequis

- PHP 8.3 (sans framework, sans Composer, sans étape de build)
- MySQL ou MariaDB (`utf8mb4`, PDO)
- Apache (Laragon sous Windows)

## Installation locale (Laragon)

1. Configurer un hôte virtuel Apache `prime-fleet.test` dont la racine (`DocumentRoot`) pointe vers :
   ```text
   C:\laragon\www\prime-fleet\public
   ```
   (Ajouter l'entrée `127.0.0.1 prime-fleet.test` dans `C:\Windows\System32\drivers\etc\hosts` si Laragon ne la crée pas automatiquement.)
2. Copier le modèle de configuration sans jamais versionner la copie :
   ```powershell
   Copy-Item config/config.example.php config/config.php
   ```
   Renseigner les paramètres de connexion MySQL dans le bloc `db` de `config/config.php`.
3. Créer les tables et appliquer les migrations (ligne de commande uniquement) :
   ```powershell
   php scripts/migrate.php
   ```
   Pour cibler une autre base :
   ```powershell
   php scripts/migrate.php --name=prime_fleet_test
   ```
4. Ouvrir `http://prime-fleet.test` dans le navigateur.

## Structure du dépôt

- `public/` : seul dossier servi par Apache (`index.php`, `api/index.php`, `offline.html`, `assets/`).
- `src/` : code PHP (`PrimeFleet\`), hors de la racine web (`Http`, `Security`, `Repositories`, `Services`, `Support`, `Api`).
- `config/` : `config.example.php` (versionné) et `config.php` (local, jamais versionné ni lu par l'agent).
- `database/migrations/` : migrations SQL numérotées et rejouables.
- `scripts/` : scripts CLI uniquement (dont `migrate.php`).
- `storage/` : journaux (`logs/`), cache (`cache/`), fichiers envoyés (`uploads/`), jamais servi par le web.
- `docs/` : documentation, charte de design (`DESIGN*.md`), identité visuelle et maquettes.
