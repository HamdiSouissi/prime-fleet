<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Accès à la table entreprises (cloisonné sur l'entreprise de la session). */
final class EntreprisesRepository extends Repository
{
    /** @return array<string, mixed>|null */
    public function find(): ?array
    {
        return $this->fetchOne(
            'SELECT id, nom, siret, pays, langue, fuseau, statut, cree_le, mis_a_jour_le
             FROM entreprises
             WHERE id = ?',
            [$this->entreprise()]
        );
    }

    public function updateNom(string $nom): void
    {
        $this->run(
            'UPDATE entreprises SET nom = ? WHERE id = ?',
            [$nom, $this->entreprise()]
        );
    }

    /**
     * Crée une nouvelle entreprise lors de l'inscription libre (hors session).
     *
     * @return array<string, mixed>
     */
    public static function creer(
        \PDO $pdo,
        string $nom,
        string $pays = 'FR',
        string $langue = 'fr',
        string $fuseau = 'Europe/Paris'
    ): array {
        $id = Repository::uuid();
        $statement = $pdo->prepare(
            'INSERT INTO entreprises (id, nom, pays, langue, fuseau, statut)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $statement->execute([$id, $nom, $pays, $langue, $fuseau, 'active']);
        EcheancesRepository::creerTypesParDefaut($pdo, $id);

        return [
            'id' => $id,
            'nom' => $nom,
            'siret' => null,
            'pays' => $pays,
            'langue' => $langue,
            'fuseau' => $fuseau,
            'statut' => 'active',
        ];
    }
}
