<?php
declare(strict_types=1);

/**
 * Faux fournisseurs d'IA pour les tests (php -S ... faux-ia-api.php).
 * Le 1er segment de l'adresse désigne le fournisseur : /groq/v1/chat/completions, /cloudflare/<compte>/v1/chat/completions,
 * /ollama/api/chat (format Ollama). Réponses pilotées par le fichier JSON PF_FAUX_IA_REPONSES :
 *   {"groq": {"statut": 429, "entetes": {"Retry-After": "120"}}, "cloudflare|modele-b": {"contenu": "..."}, "*": {"lu": {...}}}
 * La clé « fournisseur|modèle » l'emporte sur « fournisseur », puis sur « * ». Chaque appel est consigné dans PF_FAUX_IA_JOURNAL.
 */
$reponses = getenv('PF_FAUX_IA_REPONSES') ?: sys_get_temp_dir() . '/pf-faux-ia-reponses.json';
$journal = getenv('PF_FAUX_IA_JOURNAL') ?: sys_get_temp_dir() . '/pf-faux-ia-journal.log';
$uri = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', $uri)));
$fournisseur = $segments[0] ?? '';
$corps = json_decode((string) file_get_contents('php://input'), true);
$corps = is_array($corps) ? $corps : [];
$modele = (string) ($corps['model'] ?? '');
$contenu = $corps['messages'][0]['content'] ?? null;
$image = null;
$imageBytes = null;
if (is_array($contenu)) {
    foreach ($contenu as $p) {
        if (($p['type'] ?? '') === 'image_url') {
            $image = is_string($p['image_url'] ?? null) ? 'texte' : (is_string($p['image_url']['url'] ?? null) ? 'objet' : 'autre');
            $debutUrl = is_string($p['image_url'] ?? null) ? $p['image_url'] : (string) ($p['image_url']['url'] ?? '');
            $image .= str_starts_with($debutUrl, 'data:image/') ? ':data' : ':autre';
            if (preg_match('/^data:image\/[^;]+;base64,(.+)$/s', $debutUrl, $m)) {
                $imageBytes = base64_decode($m[1], true) ?: null;
            }
        }
    }
} elseif (!empty($corps['messages'][0]['images'])) {
    $image = 'ollama';
    $b64 = $corps['messages'][0]['images'][0] ?? '';
    if (is_string($b64) && $b64 !== '') {
        $imageBytes = base64_decode($b64, true) ?: null;
    }
}
$sauverImage = getenv('PF_FAUX_IA_SAUVER_IMAGE');
if (is_string($sauverImage) && $sauverImage !== '' && $imageBytes !== null) {
    file_put_contents($sauverImage, $imageBytes);
}
file_put_contents($journal, json_encode([
    'fournisseur' => $fournisseur,
    'uri' => $uri,
    'modele' => $modele,
    'auth' => $_SERVER['HTTP_AUTHORIZATION'] ?? null,
    'image' => $image,
    'json' => $corps['response_format']['type'] ?? (isset($corps['format']) ? 'schema' : null),
], JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND);

$cfg = is_file($reponses) ? json_decode((string) file_get_contents($reponses), true) : [];
$cfg = is_array($cfg) ? $cfg : [];
$r = $cfg[$fournisseur . '|' . $modele] ?? $cfg[$fournisseur] ?? $cfg['*'] ?? [];
$statut = (int) ($r['statut'] ?? 200);
if (isset($r['attente'])) {
    sleep((int) $r['attente']);
}
http_response_code($statut);
header('Content-Type: application/json');
foreach (($r['entetes'] ?? []) as $nom => $valeur) {
    header($nom . ': ' . $valeur);
}
if ($statut !== 200) {
    echo is_string($r['corps'] ?? null) ? $r['corps'] : json_encode(['error' => ['message' => 'erreur simulée']]);
    exit;
}
$texte = is_string($r['contenu'] ?? null) ? $r['contenu'] : json_encode($r['lu'] ?? [], JSON_UNESCAPED_UNICODE);
if ($fournisseur === 'ollama') {
    echo json_encode(['message' => ['role' => 'assistant', 'content' => $texte]]);
} else {
    echo json_encode(['choices' => [['index' => 0, 'message' => ['role' => 'assistant', 'content' => $texte]]]]);
}
