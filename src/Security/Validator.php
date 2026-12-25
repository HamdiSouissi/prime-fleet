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

    /** Téléphone facultatif : un numéro français est enregistré au format +33, un autre reste tel quel. */
    public static function telephone(mixed $value, string $field = 'Le téléphone'): ?string
    {
        $texte = self::optionalText($value, $field, 30);
        if ($texte === null) {
            return null;
        }
        $compact = (string) preg_replace('/[\s.\-()\x{00A0}\x{202F}]/u', '', $texte);

        return preg_match('/^(?:\+33|0033|0)([1-9]\d{8})$/', $compact, $m) === 1 ? '+33' . $m[1] : $texte;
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

    /** Identifiant UUID (versions 1 à 8 : certains identifiants viennent de la base, d’autres de PHP). */
    public static function uuid(mixed $value, string $field = 'L’identifiant'): string
    {
        if (!is_string($value)
            || preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $value) !== 1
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

    /** Plaque d'immatriculation normalisée (AA-123-AA, 2 à 15 car.). */
    public static function plaque(mixed $value): string
    {
        if (!is_string($value)) {
            throw new InvalidArgumentException('La plaque d’immatriculation est invalide.');
        }
        $normalized = strtoupper(trim($value));
        $normalized = preg_replace('/[\s-]+/', '-', $normalized) ?? $normalized;
        $normalized = trim($normalized, '-');
        if (preg_match('/^([A-Z]{2})-?(\d{3})-?([A-Z]{2})$/', $normalized, $m) === 1) {
            $normalized = $m[1] . '-' . $m[2] . '-' . $m[3];
        }
        $canonique = self::plaqueCanonique($normalized);
        if (
            strlen($normalized) < 2
            || strlen($normalized) > 15
            || strlen($canonique) < 2
            || preg_match('/^[A-Z0-9 -]+$/', $normalized) !== 1
        ) {
            throw new InvalidArgumentException('La plaque doit contenir entre 2 et 15 caractères (lettres, chiffres, espaces et tirets).');
        }

        return $normalized;
    }

    /** Forme canonique d'une plaque (majuscules sans espace ni tiret) pour la comparaison et l'indexation. */
    public static function plaqueCanonique(string $plaque): string
    {
        return strtoupper(preg_replace('/[^A-Z0-9]/i', '', $plaque) ?? '');
    }

    /** Département facultatif de la plaque : 01 à 95, 2A, 2B, 971 à 976. */
    public static function departement(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        $code = is_string($value) || is_int($value) ? strtoupper(trim((string) $value)) : '';
        if (preg_match('/^[1-9]$/', $code) === 1) {
            $code = '0' . $code;
        }
        if (preg_match('/^(0[1-9]|[1-8]\d|9[0-5]|2[AB]|97[1-6])$/', $code) !== 1 || $code === '20') {
            throw new InvalidArgumentException('Le département est incorrect, par exemple 93.');
        }

        return $code;
    }

    /** Code pays ISO 3166-1 alpha-2 en majuscules. */
    public static function paysCode(mixed $value, string $default = 'FR'): string
    {
        if ($value === null || $value === '') {
            return $default;
        }
        if (!is_string($value)) {
            throw new InvalidArgumentException('Le pays de la plaque est invalide.');
        }
        $code = strtoupper(trim($value));
        if (preg_match('/^[A-Z]{2}$/', $code) !== 1) {
            throw new InvalidArgumentException('Le code pays doit comporter 2 lettres.');
        }

        return $code;
    }

    /**
     * Valide une valeur appartenant à une énumération fermée.
     *
     * @param list<string> $allowed
     */
    public static function enum(mixed $value, array $allowed, string $field): string
    {
        if (!is_string($value) || !in_array($value, $allowed, true)) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }

        return $value;
    }

    /** Année facultative plausible (1950 à année courante + 1). */
    public static function optionalYear(mixed $value, string $field = 'L’année'): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_int($value)) {
            $year = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $year = (int) trim($value);
        } else {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }

        $max = (int) date('Y') + 1;
        if ($year < 1950 || $year > $max) {
            throw new InvalidArgumentException(sprintf('%s doit être comprise entre 1950 et %d.', $field, $max));
        }

        return $year;
    }

    /** Entier positif facultatif borné. */
    public static function optionalPositiveInt(mixed $value, string $field, int $max = 10000): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_int($value)) {
            $int = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $int = (int) trim($value);
        } else {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }

        if ($int < 1 || $int > $max) {
            throw new InvalidArgumentException(sprintf('%s doit être compris entre 1 et %d.', $field, $max));
        }

        return $int;
    }

    /** Entier positif ou nul borné. */
    public static function nonNegativeInt(mixed $value, string $field, int $max = 9999999): int
    {
        if (is_int($value)) {
            $int = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $int = (int) trim($value);
        } else {
            throw new InvalidArgumentException(sprintf('%s doit être un nombre entier positif.', $field));
        }

        if ($int < 0 || $int > $max) {
            throw new InvalidArgumentException(sprintf('%s doit être compris entre 0 et %d.', $field, $max));
        }

        return $int;
    }

    /** Date obligatoire au format YYYY-MM-DD vérifiée par checkdate. */
    public static function date(mixed $value, string $field = 'La date'): string
    {
        if (!is_string($value)) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }
        $trimmed = trim($value);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $trimmed, $m) !== 1) {
            throw new InvalidArgumentException(sprintf('%s doit être au format AAAA-MM-JJ.', $field));
        }
        if (!checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
            throw new InvalidArgumentException(sprintf('%s n’existe pas dans le calendrier.', $field));
        }

        return $trimmed;
    }

    /** Date facultative au format YYYY-MM-DD (null si absente ou vide). */
    public static function optionalDate(mixed $value, string $field = 'La date'): ?string
    {
        if ($value === null) {
            return null;
        }
        if (!is_string($value)) {
            throw new InvalidArgumentException(sprintf('%s est invalide.', $field));
        }
        if (trim($value) === '') {
            return null;
        }

        return self::date($value, $field);
    }
}
