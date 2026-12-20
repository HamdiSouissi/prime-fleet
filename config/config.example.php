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
        'amendes' => [
            'upload' => 20,
            'payer' => 20,
            'contester' => 20,
        ],
        'sinistres' => [
            'create' => 20,
        ],
        'factures' => [
            'upload' => 20,
        ],
        'releves' => [
            'create' => 30,
        ],
        'pleins' => [
            'create' => 20,
        ],
        'anomalies' => [
            'create' => 10,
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
        // Lecture des factures par IA, 100 % gratuite. Les fournisseurs sont essayés dans cet ordre ; dès qu'un service
        // est en panne, à court de quota (429/402) ou refuse la clé, la lecture bascule sur le suivant. Ollama (local) en dernier
        // recours, puis saisie à la main. Un fournisseur sans clé est ignoré. Suivi : php scripts/ia-fournisseurs.php
        'ordre' => ['groq', 'cloudflare', 'openrouter', 'nvidia', 'mistral', 'gemini', 'ollama'],
        // CONFIDENTIALITÉ : seuls ces fournisseurs reçoivent des factures. Par défaut, ceux qui n'entraînent pas sur les données.
        // À ajouter en connaissance de cause (voir docs/IA-GRATUITES.md) :
        //   'openrouter' : modèles :free, l'hébergeur peut conserver ou entraîner ;
        //   'nvidia'     : crédits d'essai, prévus pour l'évaluation et pas la production ;
        //   'mistral'    : plan Experiment gratuit, les requêtes peuvent entraîner les modèles ;
        //   'gemini'     : palier gratuit interdit par Google pour une application servant des utilisateurs de l'EEE.
        'autorises' => ['groq', 'cloudflare', 'ollama'],
        'fournisseurs' => [
            // Clés gratuites. 'modeles' (facultatif) remplace la liste par défaut, essayée dans l'ordre.
            'groq' => ['cle' => ''],                        // https://console.groq.com/keys
            'cloudflare' => ['cle' => '', 'compte' => ''],  // jeton « Workers AI » + Account ID, https://dash.cloudflare.com
            'openrouter' => ['cle' => ''],                  // https://openrouter.ai/settings/keys
            'nvidia' => ['cle' => ''],                      // nvapi-..., https://build.nvidia.com
            'mistral' => ['cle' => ''],                     // https://console.mistral.ai/api-keys
            'gemini' => ['cle' => ''],                      // https://aistudio.google.com/apikey
        ],
        // Pauses après un échec (minutes) : quota épuisé (si le service ne donne pas l'heure de reprise), clé refusée, panne.
        'pause_quota_minutes' => 60,
        'pause_cle_minutes' => 1440,
        'pause_panne_minutes' => 5,
        'delai_api_secondes' => 60,
        // Côté maximal des photos envoyées (pixels) : les grandes photos sont réduites avant l'envoi.
        'image_cote_max' => 2000,
        // Ollama local (dernier recours gratuit, aucune facture ne sort du serveur).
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
