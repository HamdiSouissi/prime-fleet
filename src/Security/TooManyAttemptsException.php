<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/** Exception levée lorsque le seuil de tentatives de connexion est atteint (HTTP 429). */
final class TooManyAttemptsException extends \DomainException
{
    public function __construct(
        string $message = 'Trop de tentatives. Réessayez dans 15 minutes.',
        private readonly int $retryAfterSeconds = 900
    ) {
        parent::__construct($message);
    }

    public function retryAfterSeconds(): int
    {
        return max(1, $this->retryAfterSeconds);
    }
}
