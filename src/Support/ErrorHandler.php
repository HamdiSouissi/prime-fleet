<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

use ErrorException;
use PrimeFleet\Http\Response;
use Throwable;

/** Convertit les erreurs PHP en exceptions et journalise sans rien divulguer au client. */
final class ErrorHandler
{
    public function __construct(private readonly Logger $logger)
    {
    }

    /** Installe les gestionnaires globaux d'erreurs et d'exceptions. */
    public function register(): void
    {
        error_reporting(E_ALL);
        // Les détails vont uniquement dans storage/logs/, y compris en développement.
        ini_set('display_errors', '0');
        ini_set('log_errors', '0');

        set_error_handler(function (int $severity, string $message, string $file, int $line): bool {
            if ((error_reporting() & $severity) === 0) {
                return false;
            }
            if (in_array($severity, [E_DEPRECATED, E_USER_DEPRECATED], true)) {
                return true;
            }
            throw new ErrorException($message, 0, $severity, $file, $line);
        });

        set_exception_handler(function (Throwable $error): void {
            $this->logger->log('error', $error->getMessage(), [
                'action' => (string) ($_GET['action'] ?? ''),
                'type' => get_class($error),
                'file' => $error->getFile(),
                'line' => $error->getLine(),
            ]);

            if (PHP_SAPI === 'cli') {
                fwrite(STDERR, 'Erreur : ' . $error->getMessage() . PHP_EOL);
                exit(1);
            }

            if (!headers_sent()) {
                Response::error('SERVER_ERROR', 'Une erreur interne est survenue. Réessayez.', 500);
            }
        });

        register_shutdown_function(function (): void {
            $lastError = error_get_last();
            if ($lastError === null) {
                return;
            }
            if (!in_array($lastError['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
                return;
            }

            $this->logger->log('fatal', $lastError['message'], [
                'action' => (string) ($_GET['action'] ?? ''),
                'file' => $lastError['file'],
                'line' => $lastError['line'],
            ]);

            if (PHP_SAPI !== 'cli' && !headers_sent()) {
                Response::error('SERVER_ERROR', 'Une erreur interne est survenue. Réessayez.', 500);
            }
        });
    }
}
