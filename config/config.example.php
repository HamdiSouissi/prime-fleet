<?php
declare(strict_types=1);

/**
 * Modèle de configuration Prime Fleet.
 * Copier vers config/config.php et adapter localement (ne jamais commiter config/config.php).
 */
return [
    'app' => [
        // 'dev' en local, 'prod' en production.
        'env' => 'dev',
        // Origines exactes (schéma + hôte + port) autorisées à appeler l'API.
        'allowed_origins' => [
            'http://prime-fleet.test',
            'https://prime-fleet.test',
            'http://localhost:8000',
            'http://127.0.0.1:8000',
        ],
        // URL publique HTTPS en production (sans slash final). Vide en dev.
        'public_url' => '',
        'timezone' => 'Europe/Paris',
        // À activer uniquement derrière un reverse proxy de confiance (TLS terminé au proxy).
        'trust_proxy_headers' => false,
    ],
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'name' => 'prime_fleet',
        'user' => 'root',
        'password' => '',
    ],
    'session' => [
        'cookie' => 'pf_session',
        'duree_jours' => 30,
        'duree_courte_heures' => 12,
    ],
    'uploads' => [
        // Taille maximale d'un document envoyé (en octets) : 10 Mo par défaut.
        'max_bytes' => 10485760,
    ],
    'rate_limit' => [
        'default_read' => 240,
        'default_write' => 60,
        'documents' => [
            'upload' => 20,
        ],
        'factures' => [
            'upload' => 20,
        ],
        'auth' => [
            'login' => 120,
            'login_compte' => 20,
            'signup' => 10,
            'logout' => 30,
        ],
    ],
    // Lecture automatique des factures : IA open source gratuite, installée sur votre serveur (Ollama).
    // Installation : https://ollama.com puis `ollama pull qwen3-vl:8b` (ou qwen3-vl:4b sur un petit serveur).
    'ia' => [
        'url' => 'http://127.0.0.1:11434',
        'modele' => 'qwen3-vl:8b',
        'delai_secondes' => 180,
        // Commande PHP en ligne de commande pour la lecture en arrière-plan (chemin complet sous Windows si besoin).
        'php_cli' => 'php',
        // false : pas de lancement automatique, la lecture se fait via le cron `scripts/lecture-factures.php`.
        'lancement_auto' => true,
    ],
    'mail' => [
        // 'log' (écrit un .eml dans storage/mail, développement), 'mail' (fonction PHP) ou 'smtp'.
        'driver' => 'log',
        'from' => 'no-reply@prime-fleet.test',
        'from_name' => 'Prime Fleet',
        // Pilote smtp uniquement : encryption 'tls' (STARTTLS, port 587) ou 'ssl' (port 465).
        'host' => '',
        'port' => 587,
        'encryption' => 'tls',
        'username' => '',
        'password' => '',
    ],
];
