<?php
declare(strict_types=1);

/**
 * Serveurs PHP de test (`php -S`), fiables sous Windows comme sous Linux.
 * Commande passée en tableau à proc_open, sorties dans un fichier journal temporaire,
 * arrêt garanti en fin de script et erreur immédiate si le port est déjà occupé.
 */

function testServerPortBusy(int $port): bool
{
    $socket = @fsockopen('127.0.0.1', $port, $errno, $errstr, 0.2);
    if (is_resource($socket)) {
        fclose($socket);
        return true;
    }

    return false;
}

/**
 * @param list<string> $args Arguments après `127.0.0.1:$port` (ex. ['-t', 'public'])
 * @param array<string, string> $env Variables ajoutées à l'environnement
 * @return array{process: resource, port: int, log: string, stopped: bool}
 */
function testServerStart(int $port, array $args, array $env = [], ?string $cwd = null): array
{
    if (testServerPortBusy($port)) {
        throw new RuntimeException(sprintf(
            'Port %d déjà occupé — arrêtez le processus existant (Windows : netstat -ano | findstr :%d puis taskkill /F /PID <pid>).',
            $port,
            $port
        ));
    }

    $log = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'prime-fleet-test-' . $port . '-' . getmypid() . '.log';
    $command = [PHP_BINARY, '-S', '127.0.0.1:' . $port, ...$args];
    $descriptors = [
        0 => PHP_OS_FAMILY === 'Windows' ? ['file', 'NUL', 'r'] : ['file', '/dev/null', 'r'],
        1 => ['file', $log, 'w'],
        2 => ['file', $log, 'a'],
    ];

    $baseEnv = getenv();
    $mergedEnv = is_array($baseEnv) ? [...$baseEnv, ...$env] : $env;
    $process = proc_open($command, $descriptors, $pipes, $cwd, $mergedEnv);
    if (!is_resource($process)) {
        throw new RuntimeException('Démarrage impossible du serveur de test sur le port ' . $port);
    }

    $server = ['process' => $process, 'port' => $port, 'log' => $log, 'stopped' => false];
    register_shutdown_function(static function () use (&$server): void {
        if (is_array($server)) {
            testServerStop($server);
        }
    });

    if (!testServerWait($server)) {
        $detail = is_file($log) ? trim((string) file_get_contents($log)) : '';
        testServerStop($server);
        throw new RuntimeException('Le serveur de test ne répond pas sur le port ' . $port . ($detail !== '' ? " : {$detail}" : ''));
    }

    return $server;
}

/** @param array{process: resource, port: int, log: string, stopped: bool} $server */
function testServerWait(array $server, int $timeoutMs = 8000): bool
{
    $deadline = microtime(true) + ($timeoutMs / 1000);
    while (microtime(true) < $deadline) {
        if (testServerPortBusy($server['port'])) {
            return true;
        }
        $status = proc_get_status($server['process']);
        if (!$status['running']) {
            return false;
        }
        usleep(100_000);
    }

    return false;
}

/** @param array{process: resource, port: int, log: string, stopped: bool} $server */
function testServerStop(array &$server): void
{
    if (!empty($server['stopped']) || !isset($server['process']) || !is_resource($server['process'])) {
        return;
    }
    $server['stopped'] = true;

    $status = proc_get_status($server['process']);
    if ($status['running']) {
        if (PHP_OS_FAMILY === 'Windows') {
            $pid = (int) $status['pid'];
            exec('taskkill /PID ' . $pid . ' /T /F >NUL 2>&1');
        } else {
            proc_terminate($server['process']);
        }
    }
    @proc_close($server['process']);
}
