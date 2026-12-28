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
    // Administration (/admin/) : clé AES-256-GCM en base64 (32 octets) à générer avec `php scripts/super-admin.php --cle`.
    'admin' => [
        'cle_secrets' => '',
        'cookie' => 'pf_admin',
        'inactivite_minutes' => 30,
        'duree_heures' => 8,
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
        'vehicules' => [
            'envoyer_photo' => 10,
            'lire_photo' => 10,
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
            // Espaces ouverts au plus par adresse IP sur 24 heures.
            'signup_jour' => 10,
            'logout' => 30,
            'forgot' => 5,
            'reset' => 15,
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
        // Photos lues par l'IA chaque jour. 150 = Groq et Cloudflare réunis ; mettre 70 avec Groq seul (voir docs/IA-GRATUITES.md).
        'photos' => ['par_entreprise' => 20, 'toutes_entreprises' => 150],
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
    // Notifications sur l'écran des téléphones et des ordinateurs (Web Push, gratuit, sans compte à créer).
    // Clés à créer une seule fois avec `php scripts/cles-push.php`. Vides : les notifications restent dans l'application.
    'push' => [
        'cle_publique' => '',
        'cle_privee' => '',
        // Adresse de contact donnée aux services de notification ; vide : l'expéditeur du bloc mail.
        'contact' => '',
    ],
    // Commercialisation : essai gratuit, forfaits, TVA et clés Stripe (jamais dans le code ni versionnées).
    'abonnement' => [
        'essai_jours' => 14,
        'essai_max_vehicules' => 30,
        'grace_impaye_jours' => 7,
        'conservation_jours' => 90,
        'contact_sur_devis' => 'contact@primevisionsolutions.fr',
        // Liens vers les documents juridiques (textes fournis par Hamdi).
        'url_cgu' => 'https://prime-fleet.fr/conditions-de-vente',
        'url_confidentialite' => 'https://prime-fleet.fr/donnees-personnelles',
        'url_mentions' => 'https://prime-fleet.fr/mentions-legales',
        // TVA : taux français, 20 %.
        'tva_fr_pourcent' => 20,
        'stripe_tax_actif' => false,
        // Clés Stripe (laisser vide dans config.example.php ; remplir dans config/config.php).
        'stripe' => [
            'secret_key' => '',        // sk_test_... ou sk_live_...
            'webhook_secret' => '',    // whsec_...
            'taux_tva_id' => '',       // txr_... (TVA 20 %, hors taxe) ; obligatoire sans Stripe Tax
            'timeout_secondes' => 20,
        ],
        // Forfaits affichés et identifiants de prix Stripe (annuel = 10 mois = 2 mois offerts).
        'forfaits' => [
            'flotte_5' => [
                'max_vehicules' => 5,
                'prix_mensuel_ht_centimes' => 4900,
                'prix_annuel_ht_centimes' => 49000,
                'stripe_price_mensuel' => '',  // price_...
                'stripe_price_annuel' => '',   // price_...
            ],
            'flotte_15' => [
                'max_vehicules' => 15,
                'prix_mensuel_ht_centimes' => 11900,
                'prix_annuel_ht_centimes' => 119000,
                'stripe_price_mensuel' => '',  // price_...
                'stripe_price_annuel' => '',   // price_...
            ],
            'flotte_30' => [
                'max_vehicules' => 30,
                'prix_mensuel_ht_centimes' => 21900,
                'prix_annuel_ht_centimes' => 219000,
                'stripe_price_mensuel' => '',  // price_...
                'stripe_price_annuel' => '',   // price_...
            ],
        ],
    ],
];
