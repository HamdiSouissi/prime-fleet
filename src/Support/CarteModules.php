<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Carte des modules JS (import map) : chaque module est demandé avec le numéro de version de la page.
 * Sans elle, un navigateur qui garde d'anciens modules en cache les mélange aux nouveaux et rien ne démarre.
 */
final class CarteModules
{
    /** JSON de la carte pour un dossier de public/assets/js ; `$exclure` : sous-dossier à ignorer. */
    public static function json(string $dossier, string $version, ?string $exclure = null): string
    {
        $base = dirname(__DIR__, 2) . '/public';
        $racine = $base . $dossier;
        $imports = [];
        $fichiers = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($racine, \FilesystemIterator::SKIP_DOTS)
        );
        foreach ($fichiers as $fichier) {
            if (!$fichier instanceof \SplFileInfo || $fichier->getExtension() !== 'js') {
                continue;
            }
            $relatif = str_replace('\\', '/', substr($fichier->getPathname(), strlen($racine)));
            if ($exclure !== null && str_starts_with($relatif, '/' . $exclure . '/')) {
                continue;
            }
            $url = $dossier . $relatif;
            $imports[$url] = $url . '?v=' . rawurlencode($version);
        }
        ksort($imports);

        return json_encode(['imports' => $imports], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
    }
}
