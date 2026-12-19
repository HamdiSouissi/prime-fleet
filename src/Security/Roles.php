<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/**
 * Droits d'accès par action API (fail-closed : toute action absente de ACTIONS est refusée).
 */
final class Roles
{
    public const GESTIONNAIRE = 'gestionnaire';
    public const CONDUCTEUR = 'conducteur';

    private const TOUS = [self::GESTIONNAIRE, self::CONDUCTEUR];

    /** @var list<string> Actions accessibles sans session active. */
    private const PUBLIQUES = [
        'ping',
        'auth.signup',
        'auth.login',
        'auth.logout',
    ];

    /**
     * Table action => rôles autorisés.
     *
     * @var array<string, list<string>>
     */
    private const ACTIONS = [
        'ping' => self::TOUS,
        'auth.signup' => self::TOUS,
        'auth.login' => self::TOUS,
        'auth.logout' => self::TOUS,
        'auth.me' => self::TOUS,
        'auth.password' => self::TOUS,
    ];

    /** @var list<string> Actions modifiant l'état serveur (exigent X-CSRF-Token si authentifiées). */
    private const ECRITURE = [
        'auth.password',
    ];

    public static function estPublique(string $action): bool
    {
        return in_array($action, self::PUBLIQUES, true);
    }

    public static function connue(string $action): bool
    {
        return array_key_exists($action, self::ACTIONS);
    }

    public static function permis(string $action, string $role): bool
    {
        $autorises = self::ACTIONS[$action] ?? [];

        return in_array($role, $autorises, true);
    }

    public static function ecrit(string $action): bool
    {
        return in_array($action, self::ECRITURE, true);
    }
}
