<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

/**
 * Règles françaises pour les amendes :
 * - 45 jours à compter de la date de l'avis pour désigner le conducteur sur antai.gouv.fr ;
 * - montant minoré dans les délais indiqués sur l'avis (paiement sur amendes.gouv.fr).
 */
final class ReglesFrance implements ReglesPaysInterface
{
    public function codePays(): string
    {
        return 'FR';
    }

    public function delaiDesignationJours(): int
    {
        return 45;
    }

    public function calculerDateLimiteDesignation(string $dateAvis): string
    {
        $dt = new \DateTimeImmutable($dateAvis);

        return $dt->modify('+45 days')->format('Y-m-d');
    }

    public function calculerDateLimiteMinore(string $dateAvis, ?string $dateLue = null): ?string
    {
        if ($dateLue !== null && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateLue) === 1) {
            return $dateLue;
        }

        return null;
    }

    public function calculerMontantMinoreCentimes(int $forfaitaireCentimes, ?int $minoreLuCentimes = null): ?int
    {
        return $minoreLuCentimes;
    }

    public function urlDesignation(): string
    {
        return 'https://www.antai.gouv.fr';
    }

    public function libelleSiteDesignation(): string
    {
        return 'antai.gouv.fr';
    }

    public function urlPaiement(): string
    {
        return 'https://www.amendes.gouv.fr';
    }

    public function libelleSitePaiement(): string
    {
        return 'amendes.gouv.fr';
    }
}
