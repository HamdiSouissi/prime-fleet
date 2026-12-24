<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Textes de l'interface (lang/fr.php), partagés entre PHP et JavaScript.
 */
final class I18n
{
    /** @var array<string, string>|null */
    private static ?array $dictionnaire = null;

    /** @return array<string, string> */
    public static function dictionnaire(): array
    {
        if (self::$dictionnaire === null) {
            /** @var array<string, string> $textes */
            $textes = require dirname(__DIR__, 2) . '/lang/fr.php';
            self::$dictionnaire = $textes;
        }

        return self::$dictionnaire;
    }
}
