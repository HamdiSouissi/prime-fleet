<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/** Validations serveur avec messages lisibles en français. */
final class Validator
{
    private const MDP_MIN_CARACTERES = 12;
    private const MDP_MAX_OCTETS = 72;
    public const KM_MAX = 5000000;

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

    /** Lève une erreur de validation rattachée à un champ API optionnel. */
    public static function fail(string $message, ?string $champ = null): never
    {
        throw new ValidationException($message, $champ);
    }

    /** Indique si une donnée entrante est identique à une ancienne valeur non vide (règle de non-blocage). */
    public static function estInchange(mixed $entrant, mixed $existant, bool $ignorerSeparateurs = false): bool
    {
        if ($existant === null) {
            return false;
        }
        $ancien = trim((string) $existant);
        if ($ancien === '') {
            return false;
        }
        if (!is_string($entrant) && !is_int($entrant) && !is_float($entrant)) {
            return false;
        }
        $nouveau = trim((string) $entrant);
        if ($ignorerSeparateurs) {
            $norm = static fn (string $s): string => mb_strtoupper((string) preg_replace('/[\s.\-()\x{00A0}\x{202F}]/u', '', $s), 'UTF-8');

            return $norm($nouveau) === $norm($ancien);
        }

        return $nouveau === $ancien;
    }

    /** Texte obligatoire borné en longueur. */
    public static function text(mixed $value, string $field, int $maxLength, int $minLength = 1, ?string $champ = null): string
    {
        if (!is_string($value)) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }

        $value = trim($value);
        $length = mb_strlen($value, 'UTF-8');

        if ($length < $minLength) {
            self::fail(
                $minLength === 1
                    ? sprintf('%s ne peut pas être vide.', $field)
                    : sprintf('%s doit contenir au moins %d caractères.', $field, $minLength),
                $champ
            );
        }
        if ($length > $maxLength) {
            self::fail(
                sprintf('%s ne doit pas dépasser %d caractères.', $field, $maxLength),
                $champ
            );
        }

        return $value;
    }

    /** Nom, prénom ou lieu de naissance : lettres, espaces, tirets et apostrophes uniquement. */
    public static function nomPersonne(
        mixed $value,
        string $field,
        int $maxLength = 80,
        bool $obligatoire = true,
        ?string $champ = null
    ): ?string {
        if ($value === null || (is_string($value) && trim($value) === '')) {
            if ($obligatoire) {
                self::fail(sprintf('%s ne peut pas être vide.', $field), $champ);
            }
            return null;
        }
        $texte = self::text($value, $field, $maxLength, 1, $champ);
        if (preg_match('/^[\p{L}\s\'\-\x{2019}]+$/u', $texte) !== 1) {
            self::fail(sprintf('%s ne doit pas contenir de chiffres.', $field), $champ);
        }

        return $texte;
    }

    /** Téléphone facultatif : France uniquement (+33 ou 10 chiffres commençant par 0) ou 4 chiffres si autorisé (assureur). */
    public static function telephone(
        mixed $value,
        string $field = 'Le téléphone',
        ?string $champ = 'telephone',
        bool $courtAutorise = false
    ): ?string {
        $texte = self::optionalText($value, $field, 30, $champ);
        if ($texte === null) {
            return null;
        }
        $compact = (string) preg_replace('/[\s.\-()\x{00A0}\x{202F}]/u', '', $texte);

        if ($courtAutorise && preg_match('/^\d{4}$/', $compact) === 1) {
            return $compact;
        }
        if (preg_match('/^(?:\+33|0033|0)([1-9]\d{8})$/', $compact, $m) === 1) {
            return '+33' . $m[1];
        }

        self::fail('Numéro incorrect, par exemple 06 39 98 12 34.', $champ);
    }

    /** Texte facultatif : null si absent ou vide. */
    public static function optionalText(mixed $value, string $field, int $maxLength, ?string $champ = null): ?string
    {
        if ($value === null) {
            return null;
        }
        if (!is_string($value)) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }
        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }
        return self::text($trimmed, $field, $maxLength, 1, $champ);
    }

    /** Adresse e-mail normalisée en minuscules. */
    public static function email(
        mixed $value,
        string $field = 'L’adresse e-mail',
        int $maxLength = 190,
        ?string $champ = 'email'
    ): string {
        if (!is_string($value)) {
            self::fail('Indiquez l’adresse e-mail.', $champ);
        }
        $trimmed = trim($value);
        if ($trimmed === '') {
            self::fail('Indiquez l’adresse e-mail.', $champ);
        }
        if (mb_strlen($trimmed, 'UTF-8') > $maxLength) {
            self::fail(sprintf('%s ne doit pas dépasser %d caractères.', $field, $maxLength), $champ);
        }
        $email = mb_strtolower($trimmed, 'UTF-8');
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            self::fail('Adresse incomplète, par exemple nom@entreprise.fr.', $champ);
        }

        return $email;
    }

    /** Identifiant UUID (versions 1 à 8 : certains identifiants viennent de la base, d’autres de PHP). */
    public static function uuid(mixed $value, string $field = 'L’identifiant', ?string $champ = null): string
    {
        if (!is_string($value)
            || preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $value) !== 1
        ) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }

        return strtolower($value);
    }

    /** Valide un nouveau mot de passe (12 caractères min, lettre + chiffre, 72 octets max, hors liste courante). */
    public static function password(mixed $value, ?string $champ = 'password'): string
    {
        if (!is_string($value)) {
            self::fail('Le mot de passe est invalide.', $champ);
        }

        if (mb_strlen($value, 'UTF-8') < self::MDP_MIN_CARACTERES) {
            self::fail('Le mot de passe doit contenir au moins 12 caractères.', $champ);
        }

        if (strlen($value) > self::MDP_MAX_OCTETS) {
            self::fail('Le mot de passe est trop long.', $champ);
        }

        if (preg_match('/\p{L}/u', $value) !== 1 || preg_match('/\d/', $value) !== 1) {
            self::fail('Le mot de passe doit contenir au moins une lettre et un chiffre.', $champ);
        }

        $lower = mb_strtolower($value, 'UTF-8');
        if (in_array($lower, self::MOTS_DE_PASSE_COURANTS, true) || preg_match('/^(.)\1+$/u', $value) === 1) {
            self::fail('Ce mot de passe est trop courant. Choisissez-en un plus sûr.', $champ);
        }

        return $value;
    }

    /** Valide un rôle utilisateur Prime Fleet. */
    public static function role(mixed $value, ?string $champ = 'role'): string
    {
        if (!is_string($value) || !in_array($value, [Roles::GESTIONNAIRE, Roles::CONDUCTEUR], true)) {
            self::fail('Le rôle sélectionné est invalide.', $champ);
        }

        return $value;
    }

    /** Plaque d'immatriculation normalisée (AA-123-AA, 2 à 15 car.). */
    public static function plaque(mixed $value, ?string $champ = 'plaque'): string
    {
        if (!is_string($value)) {
            self::fail('La plaque d’immatriculation est invalide.', $champ);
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
            self::fail('La plaque doit contenir entre 2 et 15 caractères (lettres, chiffres, espaces et tirets).', $champ);
        }

        return $normalized;
    }

    /** Forme canonique d'une plaque (majuscules sans espace ni tiret) pour la comparaison et l'indexation. */
    public static function plaqueCanonique(string $plaque): string
    {
        return strtoupper(preg_replace('/[^A-Z0-9]/i', '', $plaque) ?? '');
    }

    /** Numéro de série véhicule (VIN) facultatif : 17 caractères alphanumériques hors I, O et Q. */
    public static function numeroSerie(mixed $value, ?string $champ = 'numero_serie'): ?string
    {
        if ($value === null) {
            return null;
        }
        if (!is_string($value)) {
            self::fail('Le numéro de série compte 17 caractères, sans I, O ni Q.', $champ);
        }
        $vin = strtoupper(trim($value));
        if ($vin === '') {
            return null;
        }
        if (preg_match('/^[A-HJ-NPR-Z0-9]{17}$/', $vin) !== 1) {
            self::fail('Le numéro de série compte 17 caractères, sans I, O ni Q.', $champ);
        }

        return $vin;
    }

    /** Département facultatif de la plaque : 01 à 95, 2A, 2B, 971 à 976. */
    public static function departement(mixed $value, ?string $champ = 'departement'): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        $code = is_string($value) || is_int($value) ? strtoupper(trim((string) $value)) : '';
        if (preg_match('/^[1-9]$/', $code) === 1) {
            $code = '0' . $code;
        }
        if (preg_match('/^(0[1-9]|[1-8]\d|9[0-5]|2[AB]|97[1-6])$/', $code) !== 1 || $code === '20') {
            self::fail('Le département est incorrect, par exemple 93.', $champ);
        }

        return $code;
    }

    /** Code pays ISO 3166-1 alpha-2 en majuscules. */
    public static function paysCode(mixed $value, string $default = 'FR', ?string $champ = 'pays_plaque'): string
    {
        if ($value === null || $value === '') {
            return $default;
        }
        if (!is_string($value)) {
            self::fail('Le pays de la plaque est invalide.', $champ);
        }
        $code = strtoupper(trim($value));
        if (preg_match('/^[A-Z]{2}$/', $code) !== 1) {
            self::fail('Le code pays doit comporter 2 lettres.', $champ);
        }

        return $code;
    }

    /**
     * Valide une valeur appartenant à une énumération fermée.
     *
     * @param list<string> $allowed
     */
    public static function enum(mixed $value, array $allowed, string $field, ?string $champ = null): string
    {
        if (!is_string($value) || !in_array($value, $allowed, true)) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }

        return $value;
    }

    /** Année facultative plausible (1950 à année en cours). */
    public static function optionalYear(mixed $value, string $field = 'L’année', ?string $champ = 'annee'): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_int($value)) {
            $year = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $year = (int) trim($value);
        } else {
            $max = (int) date('Y');
            self::fail(sprintf('%s doit être comprise entre 1950 et %d.', $field, $max), $champ);
        }

        $max = (int) date('Y');
        if ($year < 1950 || $year > $max) {
            self::fail(sprintf('%s doit être comprise entre 1950 et %d.', $field, $max), $champ);
        }

        return $year;
    }

    /** Entier positif facultatif borné. */
    public static function optionalPositiveInt(mixed $value, string $field, int $max = 10000, ?string $champ = null): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_int($value)) {
            $int = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $int = (int) trim($value);
        } else {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }

        if ($int < 1 || $int > $max) {
            self::fail(sprintf('%s doit être compris entre 1 et %d.', $field, $max), $champ);
        }

        return $int;
    }

    /** Entier positif ou nul borné. */
    public static function nonNegativeInt(mixed $value, string $field, int $max = self::KM_MAX, ?string $champ = null): int
    {
        if (is_int($value)) {
            $int = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $int = (int) trim($value);
        } else {
            self::fail(sprintf('%s doit être un nombre entier positif.', $field), $champ);
        }

        if ($int < 0 || $int > $max) {
            self::fail(sprintf('%s doit être compris entre 0 et %d.', $field, $max), $champ);
        }

        return $int;
    }

    /** Montant en centimes borné, avec message lisible en euros. */
    public static function montantCentimes(
        mixed $value,
        int $maxCentimes,
        string $libelle = 'Le montant',
        ?string $champ = null,
        bool $positifStrict = false
    ): int {
        if (is_int($value)) {
            $int = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $int = (int) trim($value);
        } else {
            self::fail('Montant invalide.', $champ);
        }

        if ($int < 0) {
            self::fail('Montant invalide.', $champ);
        }
        if ($positifStrict && $int <= 0) {
            self::fail(sprintf('%s doit être supérieur à 0 €.', $libelle), $champ);
        }
        if ($int > $maxCentimes) {
            $euros = $maxCentimes / 100;
            $decimales = ($maxCentimes % 100 === 0) ? 0 : 2;
            $maxTexte = number_format($euros, $decimales, ',', ' ');
            self::fail(sprintf('%s ne doit pas dépasser %s €.', $libelle, $maxTexte), $champ);
        }

        return $int;
    }

    /** Kilométrage entre 0 et 5 000 000 km. */
    public static function kilometrage(mixed $value, bool $obligatoire = true, ?string $champ = 'kilometrage'): ?int
    {
        if ($value === null || $value === '') {
            if ($obligatoire) {
                self::fail('Le kilométrage doit être un nombre entier positif.', $champ);
            }
            return null;
        }
        if (is_int($value)) {
            $km = $value;
        } elseif (is_string($value) && ctype_digit(trim($value))) {
            $km = (int) trim($value);
        } else {
            self::fail('Le kilométrage doit être un nombre entier positif.', $champ);
        }

        if ($km < 0) {
            self::fail('Le kilométrage doit être un nombre entier positif.', $champ);
        }
        if ($km > self::KM_MAX) {
            self::fail('Le kilométrage ne doit pas dépasser 5 000 000 km.', $champ);
        }

        return $km;
    }

    /** Date obligatoire au format YYYY-MM-DD vérifiée par checkdate. */
    public static function date(mixed $value, string $field = 'La date', ?string $champ = null): string
    {
        if (!is_string($value)) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }
        $trimmed = trim($value);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $trimmed, $m) !== 1) {
            self::fail(sprintf('%s doit être au format AAAA-MM-JJ.', $field), $champ);
        }
        if (!checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
            self::fail(sprintf('%s n’existe pas dans le calendrier.', $field), $champ);
        }

        return $trimmed;
    }

    /** Date facultative au format YYYY-MM-DD (null si absente ou vide). */
    public static function optionalDate(mixed $value, string $field = 'La date', ?string $champ = null): ?string
    {
        if ($value === null) {
            return null;
        }
        if (!is_string($value)) {
            self::fail(sprintf('%s est invalide.', $field), $champ);
        }
        if (trim($value) === '') {
            return null;
        }

        return self::date($value, $field, $champ);
    }

    /** Date de naissance facultative : âge compris entre 16 et 100 ans. */
    public static function dateNaissance(mixed $value, ?string $champ = 'date_naissance'): ?string
    {
        $date = self::optionalDate($value, 'La date de naissance', $champ);
        if ($date === null) {
            return null;
        }
        $min = (new \DateTimeImmutable('today'))->modify('-100 years')->format('Y-m-d');
        $max = (new \DateTimeImmutable('today'))->modify('-16 years')->format('Y-m-d');
        if ($date < $min || $date > $max) {
            self::fail('Vérifiez la date de naissance.', $champ);
        }

        return $date;
    }

    /** Date de délivrance du permis facultative : pas dans le futur et après la date de naissance. */
    public static function dateDelivrancePermis(
        mixed $value,
        ?string $dateNaissance = null,
        ?string $champ = 'permis_delivre_le'
    ): ?string {
        $date = self::optionalDate($value, 'La date de délivrance', $champ);
        if ($date === null) {
            return null;
        }
        $aujourdhui = date('Y-m-d');
        if ($date > $aujourdhui || ($dateNaissance !== null && $date <= $dateNaissance)) {
            self::fail('Vérifiez la date de délivrance.', $champ);
        }

        return $date;
    }

    /** SIRET facultatif : 14 chiffres. */
    public static function siret(mixed $value, ?string $champ = 'siret'): ?string
    {
        $texte = self::optionalText($value, 'Le SIRET', 30, $champ);
        if ($texte === null) {
            return null;
        }
        $compact = (string) preg_replace('/\s+/u', '', $texte);
        if (preg_match('/^\d{14}$/', $compact) !== 1) {
            self::fail('Le SIRET compte 14 chiffres.', $champ);
        }

        return $compact;
    }

    /** Numéro de TVA intracommunautaire facultatif : FR + 2 caractères alphanumériques + 9 chiffres. */
    public static function numeroTva(mixed $value, ?string $champ = 'numero_tva'): ?string
    {
        $texte = self::optionalText($value, 'Le numéro de TVA', 32, $champ);
        if ($texte === null) {
            return null;
        }
        $compact = strtoupper((string) preg_replace('/\s+/u', '', $texte));
        if (preg_match('/^FR[0-9A-Z]{2}\d{9}$/', $compact) !== 1) {
            self::fail('Numéro incorrect, par exemple FR 12 345678901.', $champ);
        }

        return $compact;
    }
}
