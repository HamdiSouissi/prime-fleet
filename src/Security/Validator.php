<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

use InvalidArgumentException;

/** Validations serveur avec messages lisibles en français. */
final class Validator
{
    private const MDP_MIN_CARACTERES = 12;
    private const MDP_MAX_OCTETS = 72;

    /** Petite liste locale de mots de passe trop courants (normalisés en minuscules). */
    private const MOTS_DE_PASSE_COURANTS = [
        '123456789012',
        '1234567890123',
        'password1234',
        'password12345',
        'motdepasse12',
        'motdepasse123',
        'azertyuiop12',
        'azerty123456',
        'qwerty123456',
        'qwertyuiop12',
        'primefleet12',
        'primefleet123',
        'administrateur',
        'bienvenue123',
        'soleil123456',
    ];

    /** Texte obligatoire borné en longueur. */
    public static function text(mixed $value, string $field, int $maxLength, int $minLength = 1): string
    {
        if (!is_string($value)) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }

        $value = trim($value);
        $length = mb_strlen($value, 'UTF-8');

        if ($length < $minLength) {
            throw new InvalidArgumentException(
                $minLength === 1
                    ? sprintf('%s ne peut pas être vide.', $field)
                    : sprintf('%s doit contenir au moins %d caractères.', $field, $minLength)
            );
        }
        if ($length > $maxLength) {
            throw new InvalidArgumentException(sprintf(
                '%s ne doit pas dépasser %d caractères.',
                $field,
                $maxLength
            ));
        }

        return $value;
    }

    /** Texte facultatif : null si absent ou vide. */
    public static function optionalText(mixed $value, string $field, int $maxLength): ?string
    {
        if ($value === null) {
            return null;
        }
        if (!is_string($value)) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }
        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }
        return self::text($trimmed, $field, $maxLength, 1);
    }

    /** Adresse e-mail normalisée en minuscules. */
    public static function email(mixed $value, string $field = 'L’adresse e-mail'): string
    {
        $email = mb_strtolower(self::text($value, $field, 190, 3), 'UTF-8');
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidArgumentException(sprintf('%s n’est pas valide.', $field));
        }

        return $email;
    }

    /** Identifiant UUID v4. */
    public static function uuid(mixed $value, string $field = 'L’identifiant'): string
    {
        if (!is_string($value)
            || preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $value) !== 1
        ) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }

        return strtolower($value);
    }

    /** Valide un nouveau mot de passe (12 caractères min, lettre + chiffre, 72 octets max, hors liste courante). */
    public static function password(mixed $value): string
    {
        if (!is_string($value)) {
            throw new InvalidArgumentException('Le mot de passe est invalide.');
        }

        if (mb_strlen($value, 'UTF-8') < self::MDP_MIN_CARACTERES) {
            throw new InvalidArgumentException('Le mot de passe doit contenir au moins 12 caractères.');
        }

        if (strlen($value) > self::MDP_MAX_OCTETS) {
            throw new InvalidArgumentException('Le mot de passe est trop long.');
        }

        if (preg_match('/\p{L}/u', $value) !== 1 || preg_match('/\d/', $value) !== 1) {
            throw new InvalidArgumentException('Le mot de passe doit contenir au moins une lettre et un chiffre.');
        }

        $lower = mb_strtolower($value, 'UTF-8');
        if (in_array($lower, self::MOTS_DE_PASSE_COURANTS, true) || preg_match('/^(.)\1+$/u', $value) === 1) {
            throw new InvalidArgumentException('Ce mot de passe est trop courant. Choisissez-en un plus sûr.');
        }

        return $value;
    }

    /** Valide un rôle utilisateur Prime Fleet. */
    public static function role(mixed $value): string
    {
        if (!is_string($value) || !in_array($value, [Roles::GESTIONNAIRE, Roles::CONDUCTEUR], true)) {
            throw new InvalidArgumentException('Le rôle sélectionné est invalide.');
        }

        return $value;
    }
}
