# Espace super admin (`/admin/`) : mise en service

Guide opérationnel pour activer et maintenir l'espace super admin de Prime Fleet.

## 1. Générer la clé de chiffrement

La clé `admin.cle_secrets` (32 octets en base64) chiffre les secrets TOTP en AES-256-GCM.
Elle ne doit jamais être commitée ni partagée.

En local (PowerShell / Laragon) :
```powershell
php scripts/super-admin.php --cle
```

Sur le serveur de production (PHP 8.5) :
```bash
php8.5 scripts/super-admin.php --cle
```

Copier la ligne affichée dans le bloc `'admin'` de `config/config.php` :
```php
'admin' => [
    'cle_secrets' => 'COLLER_LA_CLE_ICI',
    'cookie' => 'pf_admin',
    'inactivite_minutes' => 30,
    'duree_heures' => 8,
],
```

> Tant que `cle_secrets` est vide ou invalide, `/admin/api.php` répond `503` (« L'administration n'est pas encore configurée. ») et le reste de Prime Fleet continue de fonctionner normalement.

## 2. Appliquer la migration

```bash
php scripts/migrate.php       # local
php8.5 scripts/migrate.php    # production
```

Cela applique `database/migrations/025_super_admin.sql`.

## 3. Créer le compte super admin

Le compte ne peut être créé qu'en ligne de commande, jamais depuis le web.

En local :
```powershell
php scripts/super-admin.php --creer
```

En production :
```bash
php8.5 scripts/super-admin.php --creer
```

Le script demande :
- l'adresse e-mail,
- le prénom et le nom,
- le mot de passe (12 caractères minimum, saisie masquée, jamais passé en argument).

À la fin, il affiche **une seule fois** :
- la clé TOTP (à saisir ou scanner via l'URI `otpauth://` dans votre application d'authentification),
- les **10 codes de secours** à usage unique.

Conservez ces codes de secours hors ligne dans un gestionnaire de mots de passe sécurisé.

## 4. Vérifier les tâches planifiées (crons)

Deux scripts doivent être planifiés chaque jour :
- `scripts/purge.php` : purge technique quotidienne + enregistrement du **revenu mensuel HT** dans `revenus_mensuels` (alimente la courbe du tableau de bord).
- `scripts/purge-comptes.php --executer` : effacement définitif des entreprises à la corbeille depuis 30 jours et des entreprises en lecture seule échues depuis 90 jours (hors gelées).

Pour contrôler sans rien effacer :
```bash
php8.5 scripts/purge-comptes.php
```

Vérification serveur complète :
```bash
php8.5 scripts/check-server.php --url=https://votre-domaine.fr
```

## 5. Réinitialiser l'accès en cas de perte

Si vous perdez le mot de passe, le téléphone TOTP ou tous les codes de secours :

```bash
php8.5 scripts/super-admin.php --reinitialiser
```

Cette commande :
- change le mot de passe,
- génère un nouveau secret TOTP et 10 nouveaux codes de secours,
- ferme immédiatement toutes les sessions et consultations d'administration ouvertes.
