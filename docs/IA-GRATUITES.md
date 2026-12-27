# Lecture des factures et documents : IA gratuites avec bascule automatique

Prime Fleet lit les factures, les avis d'amende, les photos de véhicules (plaque, marque, modèle et type lors de l'ajout), ainsi que les photos de **compteur kilométrique**, d'**anomalie** (catégorie, description, code de conseil fixe) et de **documents de véhicule** (assurance, contrôle technique, carte grise, constat) avec plusieurs services d'IA **gratuits**. Ils sont essayés dans l'ordre du réglage `ia.ordre` ;
dès qu'un service est en panne, à court de quota ou refuse la clé, la lecture passe au suivant. En dernier recours :
Ollama sur notre serveur, puis la saisie à la main. Aucun service payant n'est utilisé.

## 0. Photos du jour et capacité

Toutes les lectures IA (compteur, anomalie, document, facture, avis, véhicule) puisent dans un seul compteur quotidien par compte, stocké dans `lectures_ia` (aucune image ni réponse IA stockée) et remis à zéro à minuit heure de Paris.

Réglage dans `ia` :

```php
// 150 = Groq et Cloudflare réunis ; mettre 70 avec Groq seul.
'photos' => ['par_entreprise' => 20, 'toutes_entreprises' => 150],
```

Règle des parts : poids **4** pour un gestionnaire actif, **3** pour un conducteur actif, arrondi inférieur puis distribution aux plus grands restes (gestionnaire d'abord, puis compte le plus ancien, puis identifiant). Chaque compte actif a **au moins 1 photo**. Exemple sur 20 photos avec 1 gestionnaire et 2 conducteurs : 8 (40 %), 6 (30 %) et 6 (30 %). La part est recalculée à chaque lecture ; une panne IA rend la photo réservée.

Capacité estimée (vérifiée le 27/12/2026, voir `docs/PLAN-LECTURE-PHOTO.md` § 12) :
- Groq `qwen/qwen3.8-27b` : environ 70 lectures/jour pour toutes les entreprises réunies (~2 900 jetons/lecture).
- Groq + Cloudflare Workers AI : environ 150 lectures/jour (estimation non mesurée ; à confirmer sur de vraies photos).
- NVIDIA (essai), Mistral gratuit (402), Gemini gratuit (interdit EEE/Suisse/RU) : non utilisés en production.

## 1. Fournisseurs et confidentialité (vérifié le 19/12/2026)

| Ordre | Fournisseur | Modèle de vision par défaut | Gratuit | Que deviennent les factures ? | Autorisé par défaut |
|---|---|---|---|---|---|
| 1 | Groq | `qwen/qwen3.8-27b` | palier gratuit, sans carte | pas conservées par défaut (journaux d'abus 30 jours max, désactivables : « Zero Data Retention » dans Data Controls), serveurs aux États-Unis | **oui** |
| 2 | Cloudflare Workers AI | `@cf/mistralai/mistral-small-3.1-24b-instruct`, puis `@cf/meta/llama-4-scout-17b-16e-instruct` | 10 000 neurones par jour (environ 300 à 400 factures) | pas d'entraînement sur les données clients | **oui** |
| 3 | OpenRouter, modèles `:free` | `nvidia/nemotron-3.5-super-vl:free`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | 50 requêtes par jour, 20 par minute | l'hébergeur d'un modèle gratuit peut conserver ou entraîner sur les requêtes | non |
| 4 | NVIDIA build.nvidia.com | `meta/llama-3.2-11b-vision-instruct` | crédits d'essai (API Trial), environ 40 requêtes par minute | utilisées seulement pour rendre le service, mais l'offre est un **essai**, pas prévue pour la production | non |
| 5 | Mistral (plan Experiment) | `mistral-small-latest` | gratuit avec vérification du téléphone | les requêtes du plan gratuit **peuvent entraîner** les modèles de Mistral | non |
| 6 | Google Gemini (palier gratuit) | `gemini-flash-lite-latest`, puis `gemini-flash-latest` | quotas gratuits par minute et par jour | Google **interdit** le palier gratuit pour une application proposée à des utilisateurs de l'EEE, de Suisse ou du Royaume-Uni ; il peut relire et entraîner sur les données | non |
| 7 | Ollama (notre serveur) | `qwen3-vl:8b` | gratuit (open source) | ne quittent pas le serveur | **oui** |

Le réglage `ia.autorises` décide qui reçoit des factures. Par défaut : `groq`, `cloudflare`, `ollama`.
Ajouter `openrouter`, `nvidia`, `mistral` ou `gemini` seulement en connaissance de cause (factures de clients, données de
l'entreprise). Pour Gemini, l'usage gratuit avec des clients français est contraire à ses conditions.

Les noms de modèles changent souvent : chaque liste se remplace dans `ia.fournisseurs.<nom>.modeles` sans toucher au code.

## 2. Mise en route

1. `php scripts/migrate.php` (applique la migration 008 : état des fournisseurs et journal des lectures).
2. Créer les clés gratuites voulues et les mettre dans le bloc `ia` de `config/config.php` (modèle : `config/config.example.php`) :
   - Groq : https://console.groq.com/keys
   - Cloudflare : jeton d'API avec le droit « Workers AI » + Account ID (`compte`), https://dash.cloudflare.com
   - OpenRouter : https://openrouter.ai/settings/keys (et autoriser les modèles gratuits dans les réglages de confidentialité OpenRouter)
   - NVIDIA : clé `nvapi-...` sur https://build.nvidia.com
   - Mistral : https://console.mistral.ai/api-keys
   - Gemini : https://aistudio.google.com/apikey
3. Vérifier : `php scripts/ia-fournisseurs.php` (ordre, clés, autorisations, pauses), puis `php scripts/ia-fournisseurs.php --tester`
   (envoie une petite facture texte de test à chaque fournisseur utilisable ; consomme une requête de quota chacun).
4. Garder Ollama installé si possible (`ollama pull qwen3-vl:8b`) : c'est le dernier recours quand tous les quotas sont épuisés.
5. Le cron `scripts/lecture-factures.php` (toutes les 5 minutes) reste nécessaire ; `scripts/purge.php` efface le journal de plus de 90 jours.

## 3. Règles de bascule

| Réponse du service | Effet |
|---|---|
| 429 ou 402 (quota, crédits épuisés) | pause jusqu'à l'heure donnée par le service (`Retry-After`, `X-RateLimit-Reset` d'OpenRouter, `retryDelay` de Gemini), sinon `pause_quota_minutes` (60) ; fournisseur suivant |
| 401 ou 403 (clé refusée) | pause de `pause_cle_minutes` (24 h) ; fournisseur suivant |
| 5xx, délai dépassé, réseau | pause de `pause_panne_minutes` (5) ; fournisseur suivant |
| 400, 404, 413, 422 (modèle absent, image refusée) | modèle suivant, sans pause |
| Réponse sans JSON ou sans montant ni fournisseur | modèle suivant, sans pause |

- Ollama local n'est jamais mis en pause.
- Si tous les fournisseurs sont en pause, la facture attend leur retour sans perdre d'essai (3 essais avant « illisible »).
- Les grandes photos sont réduites à 2000 px (`image_cote_max`) avant l'envoi.
- `php scripts/ia-fournisseurs.php --reprendre=groq` lève une pause (par exemple après avoir changé une clé).
- Journal : table `ia_lectures_journal` (fournisseur, modèle, résultat, code HTTP, durée, identifiant de facture), jamais le contenu.
  Le fournisseur et le modèle qui ont lu chaque facture sont dans `factures.lecture_fournisseur` et `factures.lecture_modele`.
- Les clés ne sont jamais envoyées au navigateur ni écrites dans les journaux.

## 4. Sources

- Gemini, compatibilité OpenAI : https://ai.google.dev/gemini-api/docs/openai ; conditions : https://ai.google.dev/gemini-api/terms
- Groq, vision : https://console.groq.com/docs/vision ; données : https://console.groq.com/docs/your-data
- OpenRouter, modèles gratuits : https://openrouter.ai/collections/free-models ; limites : https://openrouter.ai/pricing
- NVIDIA : https://docs.api.nvidia.com/nim/reference/meta-llama-3_2-11b-vision-instruct-infer
- Mistral, vision : https://docs.mistral.ai/capabilities/vision ; plan gratuit : https://help.mistral.ai/en/articles/455206-how-can-i-try-the-api-for-free-with-the-experiment-plan
- Cloudflare : https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility ; tarifs : https://developers.cloudflare.com/workers-ai/platform/pricing/
