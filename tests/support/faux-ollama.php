<?php
declare(strict_types=1);

/**
 * Faux service Ollama pour les tests (php -S ... faux-ollama.php).
 * La réponse est pilotée par le fichier JSON désigné par PF_FAUX_OLLAMA_REPONSE :
 *   {"statut": 200, "lu": {...champs lus...}}  ou  {"statut": 503}
 * Chaque appel reçu est consigné (une ligne JSON) dans PF_FAUX_OLLAMA_JOURNAL.
 */
$fichier = getenv('PF_FAUX_OLLAMA_REPONSE') ?: sys_get_temp_dir() . '/pf-faux-ollama-reponse.json';
$journal = getenv('PF_FAUX_OLLAMA_JOURNAL') ?: sys_get_temp_dir() . '/pf-faux-ollama-journal.log';
$corps = json_decode((string) file_get_contents('php://input'), true);
$msg = is_array($corps) ? ($corps['messages'][0] ?? []) : [];
file_put_contents($journal, json_encode([
    'uri' => $_SERVER['REQUEST_URI'] ?? '',
    'modele' => $corps['model'] ?? null,
    'avecImage' => !empty($msg['images']),
    'avecFormat' => isset($corps['format']['properties']['montant_ttc']),
    'texte' => mb_substr((string) ($msg['content'] ?? ''), -120),
]) . "\n", FILE_APPEND);

$cfg = is_file($fichier) ? json_decode((string) file_get_contents($fichier), true) : null;
$statut = is_array($cfg) ? (int) ($cfg['statut'] ?? 200) : 200;
http_response_code($statut);
header('Content-Type: application/json');
if ($statut !== 200) {
    echo json_encode(['error' => 'indisponible']);
    exit;
}
echo json_encode(['message' => ['role' => 'assistant', 'content' => json_encode($cfg['lu'] ?? [], JSON_UNESCAPED_UNICODE)]]);
