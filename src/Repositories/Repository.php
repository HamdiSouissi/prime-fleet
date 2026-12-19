<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Base des dépôts : chaque dépôt reçoit l'identifiant d'entreprise issu de la session
 * et l'impose dans chaque requête (cloisonnement garanti côté code, jamais déduit
 * d'une donnée envoyée par le navigateur).
 */
abstract class Repository
{
    public function __construct(
        protected readonly \PDO $pdo,
        protected readonly string $entrepriseId
    ) {
    }

    /** Identifiant d'entreprise issu de la session courante. */
    protected function entreprise(): string
    {
        return $this->entrepriseId;
    }

    /** @param list<mixed> $params */
    protected function run(string $sql, array $params = []): \PDOStatement
    {
        $statement = $this->pdo->prepare($sql);
        $statement->execute($params);

        return $statement;
    }

    /**
     * @param list<mixed> $params
     * @return array<string, mixed>|null
     */
    protected function fetchOne(string $sql, array $params = []): ?array
    {
        $row = $this->run($sql, $params)->fetch(\PDO::FETCH_ASSOC);

        return $row === false ? null : $row;
    }

    /**
     * @param list<mixed> $params
     * @return list<array<string, mixed>>
     */
    protected function fetchAll(string $sql, array $params = []): array
    {
        /** @var list<array<string, mixed>> $rows */
        $rows = $this->run($sql, $params)->fetchAll(\PDO::FETCH_ASSOC);

        return $rows;
    }

    /**
     * Exécute $travail dans une transaction PDO réentrante (commit ou rollBack).
     *
     * @template T
     * @param callable(): T $travail
     * @return T
     */
    public static function enTransaction(\PDO $pdo, callable $travail): mixed
    {
        if ($pdo->inTransaction()) {
            return $travail();
        }
        $pdo->beginTransaction();
        try {
            $resultat = $travail();
            $pdo->commit();

            return $resultat;
        } catch (\Throwable $erreur) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $erreur;
        }
    }

    /** Génère un identifiant UUID v4 cryptographiquement sûr. */
    public static function uuid(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);

        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
    }
}
