<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Catalogue des codes de conseils de sécurité pour les anomalies.
 * Les textes affichés vivent dans public/assets/js/conseils-anomalie.js (hors ligne).
 * Les deux fichiers doivent conserver exactement la même liste de codes.
 */
final class ConseilsAnomalie
{
    /** @var array<string, 'rouge'|'orange'> */
    public const NIVEAUX = [
        // Rouges
        'huile' => 'rouge',
        'surchauffe' => 'rouge',
        'freins' => 'rouge',
        'charge' => 'rouge',
        'pneu_a_plat' => 'rouge',
        'fuite' => 'rouge',
        // Orange
        'pression_pneus' => 'orange',
        'moteur' => 'orange',
        'antipollution' => 'orange',
        'lave_glace' => 'orange',
        'eclairage' => 'orange',
        'carrosserie' => 'orange',
    ];

    /** Codes correspondant à un voyant rouge (invalidés si l'IA voit un voyant orange). */
    public const VOYANTS_ROUGES = ['huile', 'surchauffe', 'freins', 'charge'];

    /** Codes orange qui ne proposent pas de gravité automatique. */
    public const SANS_GRAVITE = ['lave_glace', 'carrosserie'];

    /** Retourne le code s'il est connu, sinon null. */
    public static function valider(mixed $code): ?string
    {
        if (!is_string($code)) {
            return null;
        }
        $propre = strtolower(trim($code));

        return array_key_exists($propre, self::NIVEAUX) ? $propre : null;
    }

    /** Retourne 'rouge', 'orange' ou null si le code est inconnu. */
    public static function niveau(?string $code): ?string
    {
        if ($code === null) {
            return null;
        }

        return self::NIVEAUX[$code] ?? null;
    }

    /**
     * Gravité déduite côté serveur à partir du code. Ne renvoie jamais 'oui'.
     *
     * @return 'non'|'a_voir_vite'|null
     */
    public static function gravite(?string $code): ?string
    {
        $niveau = self::niveau($code);
        if ($niveau === 'rouge') {
            return 'non';
        }
        if ($niveau === 'orange') {
            return in_array($code, self::SANS_GRAVITE, true) ? null : 'a_voir_vite';
        }

        return null;
    }
}
