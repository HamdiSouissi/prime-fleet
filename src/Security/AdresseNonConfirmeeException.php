<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/** Identifiants corrects, mais l'adresse e-mail n'est pas encore confirmée. */
final class AdresseNonConfirmeeException extends \RuntimeException
{
    /** @param array<string, mixed> $compte */
    public function __construct(public readonly array $compte)
    {
        parent::__construct('Confirmez votre adresse : ouvrez le lien reçu par e-mail (valable 1 heure).');
    }
}
