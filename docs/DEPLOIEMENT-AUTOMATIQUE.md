# Déploiement automatique de Prime Fleet (GitHub Actions → IONOS)

Même méthode que Prime Logistics. À chaque push sur `main` (donc à chaque fusion de pull request) : contrôle du code → sauvegarde de la base → archive du code actuel (`~/sauvegardes-code-fleet`, 5 gardées) → rsync → migration → `check-server`. Si une étape échoue, la suivante ne part pas.

Fichier du workflow : `.github/workflows/deploiement.yml`. Dossier sur le serveur : `~/app-prime-fleet`.

Tant que les secrets ne sont pas saisis, le déploiement s'arrête avant toute écriture.

## Mise en route (une seule fois)

### 1. Avant de fusionner dans `main`
GitHub → dépôt `prime-fleet` → Settings → Environments → New environment, nom `production` → cocher **Required reviewers** et vous ajouter. Chaque déploiement attendra votre clic.

### 2. Chez IONOS
1. Créer une base MariaDB pour Prime Fleet (noter hôte, nom, utilisateur, mot de passe).
2. PHP 8.5 pour le domaine de l'application.
3. Créer le sous-domaine de l'application, dossier **`/app-prime-fleet/public`**, et activer le certificat SSL.

### 3. Sur le serveur (SSH)
```bash
which rsync
mkdir -p ~/app-prime-fleet/{config,public,storage/{logs,cache,uploads,mail}}
nano ~/app-prime-fleet/config/config.php
```
Copier le contenu de `config/config.example.php` et remplir :
- `app.env` = `prod`, `app.public_url` = l'adresse en `https://`, `app.allowed_origins` = la même adresse ;
- `db` = la base créée à l'étape 2 ;
- `mail` = un envoi réel (`smtp`) ;
- `abonnement.stripe` = clé secrète, signature du webhook, taux de TVA et identifiants de prix **réels** ;
- `backup.key` = 32 caractères ou plus (chiffre les sauvegardes).

### 4. Clé SSH et GitHub
```powershell
ssh-keygen -t ed25519 -f prime-deploy-fleet -N '""'
```
```powershell
Get-Content prime-deploy-fleet.pub
```
```powershell
ssh-keyscan -p 22 HOTE_IONOS
```
La ligne publique va dans `~/.ssh/authorized_keys` sur le serveur. Puis dans GitHub → Settings → Secrets and variables → Actions :

| Type | Nom | Contenu |
|---|---|---|
| Secret | `IONOS_SSH_HOST` | adresse SSH |
| Secret | `IONOS_SSH_PORT` | `22` |
| Secret | `IONOS_SSH_USER` | identifiant SSH |
| Secret | `IONOS_SSH_KEY` | tout le fichier `prime-deploy-fleet` |
| Secret | `IONOS_KNOWN_HOSTS` | lignes de `ssh-keyscan` sans `#` |
| Variable | `URL_SITE` | adresse de l'application, sans `/` final |

Supprimer ensuite le fichier de la clé privée de votre PC.

### 5. Essai à blanc
Actions → Déploiement → Run workflow → branche `main`, case **essai** cochée. Lire la liste des fichiers **supprimés** : rien n'est modifié en mode essai.

## Après le premier déploiement

### Tâches planifiées (cron IONOS)
| Fréquence | Commande (dans `~/app-prime-fleet`) |
|---|---|
| chaque minute | `php8.5 scripts/lecture-factures.php` |
| toutes les 15 minutes | `php8.5 scripts/rappels.php` |
| chaque jour | `php8.5 scripts/purge.php` |
| chaque jour | `php8.5 scripts/purge-comptes.php` |
| chaque jour | `php8.5 scripts/backup-db.php` |

Si `purge.php` ou les notifications demandent autre chose, l'en-tête de chaque script l'indique. Les clés des notifications se créent avec `php8.5 scripts/cles-push.php`.

### Stripe
Créer le webhook en mode réel : `URL_SITE/api/stripe-webhook.php`, puis copier sa signature dans la configuration.

## Revenir en arrière
```bash
ls -1t ~/sauvegardes-code-fleet/
cd ~/app-prime-fleet
tar -xzf ~/sauvegardes-code-fleet/code-AAAAMMJJ-HHMM.tar.gz
ls -1t storage/backups/ | head
php8.5 scripts/restore-db.php storage/backups/<fichier> --oui
```
La base ne contient pas les documents envoyés : ils sont dans `storage/uploads`, jamais touché par le déploiement. Pensez à les copier régulièrement.
