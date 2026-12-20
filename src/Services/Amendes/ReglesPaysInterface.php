<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

/**
 * Règles légales d'un pays pour la gestion des amendes (délais de désignation, paiement minoré, sites officiels).
 */
interface ReglesPaysInterface
{
    public function codePays(): string;

    /** Nombre de jours pour désigner le conducteur à compter de la date de l'avis. */
    public function delaiDesignationJours(): int;

    /** Calcule la date limite de désignation (YYYY-MM-DD) à partir de la date de l'avis (YYYY-MM-DD). */
    public function calculerDateLimiteDesignation(string $dateAvis): string;

    /**
     * Calcule ou valide la date limite de paiement minoré (YYYY-MM-DD).
     * Si l'avis porte déjà une date explicite, celle-ci peut être conservée.
     */
    public function calculerDateLimiteMinore(string $dateAvis, ?string $dateLue = null): ?string;

    /**
     * Calcule le montant minoré (en centimes) à partir du forfaitaire si le pays applique un taux fixe,
     * sinon retourne null (le montant minoré est lu sur l'avis).
     */
    public function calculerMontantMinoreCentimes(int $forfaitaireCentimes, ?int $minoreLuCentimes = null): ?int;

    public function urlDesignation(): string;

    public function libelleSiteDesignation(): string;

    public function urlPaiement(): string;

    public function libelleSitePaiement(): string;
}
