<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

use InvalidArgumentException;

/** Erreur de validation portant le nom du champ API en cause. */
final class ValidationException extends InvalidArgumentException
{
    public function __construct(
        string $message,
        private readonly ?string $champ = null
    ) {
        parent::__construct($message);
    }

    public function champ(): ?string
    {
        return $this->champ;
    }
}
