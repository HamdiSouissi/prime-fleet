<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Ia;

/**
 * Fournisseurs d'IA gratuits connus pour lire une facture (modèle de vision).
 * Les adresses et modèles par défaut viennent de la documentation officielle de chaque service (vérifiée le 19/12/2026) ;
 * tout peut être remplacé dans le bloc `ia.fournisseurs.<nom>` de config/config.php sans toucher au code.
 *
 * `entraine` : true si le palier gratuit autorise le service à réutiliser les factures envoyées (entraînement, relecture humaine)
 * ou l'interdit pour des clients de l'EEE. Ces fournisseurs ne sont jamais autorisés par défaut.
 */
final class CatalogueIa
{
    /** Ordre par défaut : les plus rapides et les plus respectueux d'abord, le modèle local en dernier recours. */
    public const ORDRE_DEFAUT = ['groq', 'cloudflare', 'openrouter', 'nvidia', 'mistral', 'gemini', 'ollama'];

    /** Autorisés par défaut : aucun entraînement sur les factures envoyées. */
    public const AUTORISES_DEFAUT = ['groq', 'cloudflare', 'ollama'];

    /**
     * @var array<string, array{nom: string, type: string, url: string, modeles: list<string>, json: bool, image_url_texte: bool, entraine: bool, note: string}>
     */
    public const FOURNISSEURS = [
        'groq' => [
            'nom' => 'Groq',
            'type' => 'openai',
            'url' => 'https://api.groq.com/openai/v1',
            'modeles' => ['qwen/qwen3.8-27b'],
            'json' => true,
            'image_url_texte' => false,
            'entraine' => false,
            'note' => "Palier gratuit sans carte. Pas de conservation des requêtes par défaut (journaux d'abus 30 jours max, désactivables). Serveurs aux États-Unis.",
        ],
        'cloudflare' => [
            'nom' => 'Cloudflare Workers AI',
            'type' => 'openai',
            'url' => 'https://api.cloudflare.com/client/v4/accounts/{compte}/ai/v1',
            'modeles' => ['@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-4-scout-17b-16e-instruct'],
            'json' => false,
            'image_url_texte' => false,
            'entraine' => false,
            'note' => "10 000 neurones gratuits par jour (environ 300 à 400 factures). Pas d'entraînement sur les données clients.",
        ],
        'openrouter' => [
            'nom' => 'OpenRouter (modèles :free)',
            'type' => 'openai',
            'url' => 'https://openrouter.ai/api/v1',
            'modeles' => ['nvidia/nemotron-3.5-super-vl:free', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'],
            'json' => false,
            'image_url_texte' => false,
            'entraine' => true,
            'note' => "50 lectures gratuites par jour. Les modèles :free peuvent conserver ou entraîner sur les requêtes selon l'hébergeur.",
        ],
        'nvidia' => [
            'nom' => 'NVIDIA build.nvidia.com',
            'type' => 'openai',
            'url' => 'https://integrate.api.nvidia.com/v1',
            'modeles' => ['meta/llama-3.2-11b-vision-instruct'],
            'json' => false,
            'image_url_texte' => false,
            'entraine' => true,
            'note' => "Crédits d'essai gratuits (API Trial). Prévu pour l'essai, pas pour la production.",
        ],
        'mistral' => [
            'nom' => 'Mistral (plan Experiment)',
            'type' => 'openai',
            'url' => 'https://api.mistral.ai/v1',
            'modeles' => ['mistral-small-latest'],
            'json' => true,
            'image_url_texte' => true,
            'entraine' => true,
            'note' => 'Gratuit, société française, mais les requêtes du plan Experiment peuvent servir à entraîner les modèles de Mistral.',
        ],
        'gemini' => [
            'nom' => 'Google Gemini (palier gratuit)',
            'type' => 'openai',
            'url' => 'https://generativelanguage.googleapis.com/v1beta/openai',
            'modeles' => ['gemini-flash-lite-latest', 'gemini-flash-latest'],
            'json' => true,
            'image_url_texte' => false,
            'entraine' => true,
            'note' => "Les conditions Gemini interdisent le palier gratuit pour une application proposée à des utilisateurs de l'EEE, de Suisse ou du Royaume-Uni, et Google peut relire et entraîner sur les données gratuites.",
        ],
        'ollama' => [
            'nom' => 'Ollama sur notre serveur',
            'type' => 'ollama',
            'url' => 'http://127.0.0.1:11434',
            'modeles' => ['qwen3-vl:8b'],
            'json' => true,
            'image_url_texte' => false,
            'entraine' => false,
            'note' => 'Modèle open source installé sur notre serveur : aucune facture ne sort, mais lecture plus lente.',
        ],
    ];
}
