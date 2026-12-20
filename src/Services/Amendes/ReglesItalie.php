<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

/**
 * Règles italiennes pour les amendes (Codice della Strada, C12) :
 * - communication des données du conducteur sous 60 jours à compter de la notification ;
 * - montant réduit de 30 % s'il est payé sous 5 jours à compter de la notification.
 */
final class ReglesItalie implements ReglesPaysInterface
{
    public function codePays(): string
    {
        return 'IT';
    }

    public function delaiDesignationJours(): int
    {
        return 60;
    }

    public function calculerDateLimiteDesignation(string $dateAvis): string
    {
        $dt = new \DateTimeImmutable($dateAvis);

        return $dt->modify('+60 days')->format('Y-m-d');
    }

    public function calculerDateLimiteMinore(string $dateAvis, ?string $dateLue = null): ?string
    {
        if ($dateLue !== null && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateLue) === 1) {
            return $dateLue;
        }
        $dt = new \DateTimeImmutable($dateAvis);

        return $dt->modify('+5 days')->format('Y-m-d');
    }

    public function calculerMontantMinoreCentimes(int $forfaitaireCentimes, ?int $minoreLuCentimes = null): ?int
    {
        if ($minoreLuCentimes !== null) {
            return $minoreLuCentimes;
        }

        // Réduction légale de 30 % si paiement sous 5 jours (C12 : 173 € -> 121,10 €).
        return (int) round($forfaitaireCentimes * 0.70);
    }

    public function urlDesignation(): string
    {
        return 'https://www.ilportaledellautomobilista.it';
    }

    public function libelleSiteDesignation(): string
    {
        return 'ilportaledellautomobilista.it';
    }

    public function urlPaiement(): string
    {
        return 'https://www.pagopa.gov.it';
    }

    public function libelleSitePaiement(): string
    {
        return 'pagoPA';
    }
}
