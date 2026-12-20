<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Chargement des dictionnaires lang/fr.php et lang/it.php (sans dépendance externe).
 */
final class I18n
{
    /** @var array<string, array<string, string>> */
    private static array $cache = [];

    public static function normaliserLangue(?string $lang): string
    {
        $l = strtolower(trim((string) $lang));

        return $l === 'it' ? 'it' : 'fr';
    }

    /** @return array<string, string> */
    public static function dictionnaire(?string $lang): array
    {
        $l = self::normaliserLangue($lang);
        if (!isset(self::$cache[$l])) {
            $path = dirname(__DIR__, 2) . '/lang/' . $l . '.php';
            /** @var array<string, string> $loaded */
            $loaded = is_file($path) ? require $path : [];
            self::$cache[$l] = $loaded;
        }

        return self::$cache[$l];
    }

    /** @param array<string, string|int|float> $vars */
    public static function t(string $cle, array $vars = [], ?string $lang = 'fr'): string
    {
        $dict = self::dictionnaire($lang);
        $texte = $dict[$cle] ?? (self::dictionnaire('fr')[$cle] ?? $cle);
        foreach ($vars as $k => $v) {
            $texte = str_replace('{' . $k . '}', (string) $v, $texte);
        }

        return $texte;
    }

    public static function formaterEuros(int $centimes, ?string $lang = 'fr'): string
    {
        $euros = $centimes / 100;
        $dec = ($centimes % 100 === 0) ? 0 : 2;
        if (self::normaliserLangue($lang) === 'it') {
            return number_format($euros, $dec, ',', '.') . ' €';
        }

        return number_format($euros, $dec, ',', ' ') . ' €';
    }
}
