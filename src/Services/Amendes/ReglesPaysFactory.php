<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

/**
 * Fabrique des règles pays pour les amendes (France par défaut ; Italie ajoutée en phase 7).
 */
final class ReglesPaysFactory
{
    public static function pourPays(?string $codePays): ReglesPaysInterface
    {
        $code = strtoupper(trim((string) $codePays));
        if ($code === 'IT' && class_exists(ReglesItalie::class)) {
            /** @var ReglesPaysInterface $it */
            $it = new ReglesItalie();

            return $it;
        }

        return new ReglesFrance();
    }
}
