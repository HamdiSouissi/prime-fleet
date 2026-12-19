<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Ia;

/** Aucun fournisseur d'IA n'a pu répondre (pannes, quotas, clés) : la lecture sera retentée plus tard. */
final class IaIndisponibleException extends \RuntimeException
{
    /** @param bool $tousEnPause true : tous les fournisseurs utilisables sont en pause, aucun essai n'a été fait */
    public function __construct(string $message, public readonly bool $tousEnPause = false)
    {
        parent::__construct($message);
    }
}
