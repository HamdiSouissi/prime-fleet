<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

use PrimeFleet\Services\Ia\ClientVisionIa;
use PrimeFleet\Services\LectureFactureService;

/**
 * Lecture automatique d'un avis de contravention via la bascule d'IA gratuites existante.
 * Renvoie uniquement une proposition structurée que le gestionnaire vérifie avant enregistrement.
 */
final class LectureAvisService
{
    private const SCHEMA = [
        'type' => 'object',
        'properties' => [
            'numero_avis' => ['type' => ['string', 'null']],
            'date_infraction' => ['type' => ['string', 'null']],
            'date_avis' => ['type' => ['string', 'null']],
            'lieu' => ['type' => ['string', 'null']],
            'infraction' => ['type' => ['string', 'null']],
            'vitesse' => ['type' => ['string', 'null']],
            'montant_forfaitaire_euros' => ['type' => ['number', 'null']],
            'montant_minore_euros' => ['type' => ['number', 'null']],
            'montant_majore_euros' => ['type' => ['number', 'null']],
            'date_limite_minore' => ['type' => ['string', 'null']],
            'points' => ['type' => ['integer', 'null']],
            'plaque' => ['type' => ['string', 'null']],
        ],
        'required' => [
            'numero_avis',
            'date_infraction',
            'date_avis',
            'lieu',
            'infraction',
            'vitesse',
            'montant_forfaitaire_euros',
            'montant_minore_euros',
            'montant_majore_euros',
            'date_limite_minore',
            'points',
            'plaque',
        ],
    ];

    private const CONSIGNE = <<<'TXT'
Tu lis un avis de contravention routière français.
Réponds UNIQUEMENT par un objet JSON valide sans texte autour, avec exactement ces clés (null si absent ou illisible) :
{
  "numero_avis": string|null,
  "date_infraction": "YYYY-MM-DD HH:MM"|null,
  "date_avis": "YYYY-MM-DD"|null,
  "lieu": string|null,
  "infraction": string|null,
  "vitesse": string|null,
  "montant_forfaitaire_euros": number|null,
  "montant_minore_euros": number|null,
  "montant_majore_euros": number|null,
  "date_limite_minore": "YYYY-MM-DD"|null,
  "points": integer|null,
  "plaque": string|null
}
Règles :
- Les montants sont en euros (nombre décimal, ex. 135 ou 90.00).
- "vitesse" ne concerne que les excès de vitesse, au format "87 km/h, limite 70" (vitesse retenue puis limite).
- "points" est un entier entre 0 et 12 (ou null si inconnu).
- "plaque" est l'immatriculation du véhicule (ex. "GE-482-KL").
- N'invente jamais une information absente du document.
TXT;

    /** @param array<string, mixed> $configIa */
    public function __construct(
        private readonly \PDO $pdo,
        private readonly array $configIa
    ) {
    }

    /**
     * Analyse un avis stocké sur disque et retourne les champs normalisés, ou null si illisible/IA indisponible.
     *
     * @return array<string, mixed>|null
     */
    public function analyser(string $cheminAbsolu, string $mime, string $entrepriseId): ?array
    {
        if (!is_file($cheminAbsolu)) {
            return null;
        }

        $client = new ClientVisionIa($this->pdo, $this->configIa);
        if ($client->fournisseursUtilisables() === []) {
            return null;
        }

        $texte = null;
        $image = null;
        $mimeImage = null;

        if ($mime === 'application/pdf') {
            $texte = $this->texteDuPdf($cheminAbsolu);
            if ($texte === null || mb_strlen($texte, 'UTF-8') < 40) {
                $png = $this->premierePageEnImage($cheminAbsolu);
                if ($png !== null) {
                    [$image, $mimeImage] = LectureFactureService::preparerImage($png);
                }
            }
        } else {
            $raw = file_get_contents($cheminAbsolu);
            if ($raw === false) {
                return null;
            }
            [$image, $mimeImage] = LectureFactureService::preparerImage($raw);
        }

        if ($texte === null && $image === null) {
            return null;
        }

        $accepter = static function (array $r): bool {
            return !empty($r['numero_avis'])
                || !empty($r['infraction'])
                || !empty($r['plaque'])
                || isset($r['montant_forfaitaire_euros']);
        };

        try {
            $brut = $client->lire(self::CONSIGNE, $texte, $image, $mimeImage, $accepter, null, $entrepriseId, self::SCHEMA, '');
        } catch (\Throwable) {
            return null;
        }

        if ($brut === null || empty($brut['exploitable'])) {
            return null;
        }

        return self::normaliser($brut['donnees']);
    }

    /**
     * @param array<string, mixed> $r
     * @return array<string, mixed>
     */
    public static function normaliser(array $r): array
    {
        $eurosEnCentimes = static function (mixed $v): ?int {
            if ($v === null || $v === '') {
                return null;
            }
            if (is_string($v)) {
                $v = str_replace([' ', '€', ','], ['', '', '.'], $v);
            }
            if (!is_numeric($v)) {
                return null;
            }
            $f = (float) $v;
            if ($f < 0 || $f > 50000) {
                return null;
            }

            return (int) round($f * 100);
        };

        $texte = static function (mixed $v, int $max): ?string {
            if (!is_string($v)) {
                return null;
            }
            $s = trim(preg_replace('/\s+/', ' ', $v) ?? '');

            return $s === '' ? null : mb_substr($s, 0, $max, 'UTF-8');
        };

        $dateYmd = static function (mixed $v): ?string {
            if (!is_string($v)) {
                return null;
            }
            $s = trim($v);
            if (preg_match('/^(\d{4}-\d{2}-\d{2})/', $s, $m) === 1) {
                return $m[1];
            }

            return null;
        };

        $dateHeure = static function (mixed $v): ?string {
            if (!is_string($v)) {
                return null;
            }
            $s = trim($v);
            if (preg_match('/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/', $s, $m) === 1) {
                return $m[1] . ' ' . $m[2] . ':00';
            }
            if (preg_match('/^(\d{4}-\d{2}-\d{2})$/', $s, $m) === 1) {
                return $m[1] . ' 00:00:00';
            }

            return null;
        };

        $points = null;
        if (isset($r['points']) && is_numeric($r['points'])) {
            $p = (int) $r['points'];
            if ($p >= 0 && $p <= 12) {
                $points = $p;
            }
        }

        $plaque = $texte($r['plaque'] ?? null, 20);
        if ($plaque !== null) {
            $plaque = strtoupper($plaque);
        }

        return [
            'numeroAvis' => $texte($r['numero_avis'] ?? null, 40),
            'dateInfraction' => $dateHeure($r['date_infraction'] ?? null),
            'dateAvis' => $dateYmd($r['date_avis'] ?? null),
            'lieu' => $texte($r['lieu'] ?? null, 180),
            'infraction' => $texte($r['infraction'] ?? null, 160),
            'vitesse' => $texte($r['vitesse'] ?? null, 40),
            'montantForfaitaireCentimes' => $eurosEnCentimes($r['montant_forfaitaire_euros'] ?? null),
            'montantMinoreCentimes' => $eurosEnCentimes($r['montant_minore_euros'] ?? null),
            'montantMajoreCentimes' => $eurosEnCentimes($r['montant_majore_euros'] ?? null),
            'dateLimiteMinore' => $dateYmd($r['date_limite_minore'] ?? null),
            'points' => $points,
            'plaque' => $plaque,
        ];
    }

    /** Fichier « rien » du système : « NUL » créerait un vrai fichier sous Linux. */
    private static function sansSortie(): string
    {
        return PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null';
    }

    private function texteDuPdf(string $chemin): ?string
    {
        $bin = (string) ($this->configIa['pdftotext'] ?? 'pdftotext');
        $cmd = escapeshellcmd($bin) . ' -layout -enc UTF-8 ' . escapeshellarg($chemin) . ' - 2>' . self::sansSortie();
        $out = @shell_exec($cmd);
        if (!is_string($out)) {
            return null;
        }
        $t = trim($out);

        return $t === '' ? null : mb_substr($t, 0, 12000, 'UTF-8');
    }

    private function premierePageEnImage(string $chemin): ?string
    {
        $bin = (string) ($this->configIa['pdftoppm'] ?? 'pdftoppm');
        $prefix = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pf_avis_' . bin2hex(random_bytes(6));
        $cmd = escapeshellcmd($bin) . ' -png -r 150 -f 1 -l 1 -singlefile ' . escapeshellarg($chemin) . ' ' . escapeshellarg($prefix) . ' 2>' . self::sansSortie();
        @shell_exec($cmd);
        $png = $prefix . '.png';
        if (!is_file($png)) {
            return null;
        }
        $data = file_get_contents($png);
        @unlink($png);

        return is_string($data) ? $data : null;
    }
}
