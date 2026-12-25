<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

use DateTimeImmutable;
use DomainException;

/**
 * Accès à la table affectations (toujours cloisonné par entreprise_id issu de la session).
 * Garantit en transaction : au plus une affectation ouverte par véhicule et par conducteur,
 * conservation de l'historique et absence de chevauchement de dates.
 */
final class AffectationsRepository extends Repository
{
    /** @return array<string, mixed>|null */
    public function findById(string $id): ?array
    {
        return $this->fetchOne(
            'SELECT a.id, a.entreprise_id, a.vehicule_id, a.conducteur_id, a.debut, a.fin, a.cree_par, a.cree_le
             FROM affectations a
             WHERE a.entreprise_id = ? AND a.id = ?',
            [$this->entreprise(), $id]
        );
    }

    /** @return array<string, mixed>|null */
    public function findOpenForVehicule(string $vehiculeId): ?array
    {
        return $this->fetchOne(
            'SELECT a.id, a.vehicule_id, a.conducteur_id, a.debut, a.fin,
                    u.prenom AS conducteur_prenom, u.nom AS conducteur_nom, u.email AS conducteur_email,
                    u.disponibilite AS conducteur_disponibilite
             FROM affectations a
             INNER JOIN utilisateurs u
                ON u.entreprise_id = a.entreprise_id
               AND u.id = a.conducteur_id
             WHERE a.entreprise_id = ? AND a.vehicule_id = ? AND a.fin IS NULL
             LIMIT 1',
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** @return array<string, mixed>|null */
    public function findOpenForConducteur(string $conducteurId): ?array
    {
        return $this->fetchOne(
            'SELECT a.id, a.vehicule_id, a.conducteur_id, a.debut, a.fin,
                    v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.version AS vehicule_version,
                    v.plaque AS vehicule_plaque, v.pays_plaque AS vehicule_pays_plaque, v.departement AS vehicule_departement, v.categorie AS vehicule_categorie
             FROM affectations a
             INNER JOIN vehicules v
                ON v.entreprise_id = a.entreprise_id
               AND v.id = a.vehicule_id
             WHERE a.entreprise_id = ? AND a.conducteur_id = ? AND a.fin IS NULL
             LIMIT 1',
            [$this->entreprise(), $conducteurId]
        );
    }

    /**
     * Liste les affectations ouvertes de l'entreprise indexées par conducteur_id.
     *
     * @return array<string, array<string, mixed>>
     */
    public function mapOpenByConducteur(): array
    {
        $rows = $this->fetchAll(
            'SELECT a.id AS affectation_id, a.conducteur_id, a.vehicule_id, a.debut,
                    v.marque, v.modele, v.version, v.plaque, v.pays_plaque, v.departement, v.categorie, v.statut
             FROM affectations a
             INNER JOIN vehicules v
                ON v.entreprise_id = a.entreprise_id
               AND v.id = a.vehicule_id
             WHERE a.entreprise_id = ? AND a.fin IS NULL AND v.archive_le IS NULL',
            [$this->entreprise()]
        );

        $map = [];
        foreach ($rows as $row) {
            $map[(string) $row['conducteur_id']] = $row;
        }

        return $map;
    }

    /**
     * Affecte un véhicule à un conducteur à partir de $debut.
     * Clôt automatiquement l'affectation ouverte du véhicule et celle du conducteur
     * la veille de $debut dans la même transaction.
     *
     * @return array{affectation: array<string, mixed>, cloturees: list<string>}
     */
    public function assign(string $vehiculeId, string $conducteurId, string $debut, string $creePar): array
    {
        if ($debut > date('Y-m-d')) {
            throw new DomainException('La date de début d’affectation ne peut pas être dans le futur.');
        }

        return Repository::enTransaction($this->pdo, function () use ($vehiculeId, $conducteurId, $debut, $creePar): array {
            // Verrouillage des lignes parentes pour sérialiser les affectations concurrentes.
            $vehicule = $this->fetchOne(
                'SELECT id, archive_le FROM vehicules WHERE entreprise_id = ? AND id = ? FOR UPDATE',
                [$this->entreprise(), $vehiculeId]
            );
            if ($vehicule === null || $vehicule['archive_le'] !== null) {
                throw new DomainException('Véhicule introuvable ou archivé.');
            }

            $conducteur = $this->fetchOne(
                'SELECT id, role, actif FROM utilisateurs WHERE entreprise_id = ? AND id = ? FOR UPDATE',
                [$this->entreprise(), $conducteurId]
            );
            if ($conducteur === null || (string) $conducteur['role'] !== 'conducteur' || (int) $conducteur['actif'] !== 1) {
                throw new DomainException('Conducteur introuvable ou désactivé.');
            }

            $openVehicule = $this->fetchOne(
                'SELECT id, conducteur_id, debut FROM affectations
                 WHERE entreprise_id = ? AND vehicule_id = ? AND fin IS NULL
                 FOR UPDATE',
                [$this->entreprise(), $vehiculeId]
            );
            $openConducteur = $this->fetchOne(
                'SELECT id, vehicule_id, debut FROM affectations
                 WHERE entreprise_id = ? AND conducteur_id = ? AND fin IS NULL
                 FOR UPDATE',
                [$this->entreprise(), $conducteurId]
            );

            // Déjà affectés l'un à l'autre.
            if ($openVehicule !== null && (string) $openVehicule['conducteur_id'] === $conducteurId) {
                throw new DomainException('Ce véhicule est déjà affecté à ce conducteur.');
            }

            // Vérification de la veille pour clore les affectations ouvertes sans date incohérente.
            if ($openVehicule !== null && $debut <= (string) $openVehicule['debut']) {
                throw new DomainException('La date de début doit être postérieure à l’affectation en cours sur ce véhicule.');
            }
            if ($openConducteur !== null && $debut <= (string) $openConducteur['debut']) {
                throw new DomainException('La date de début doit être postérieure à l’affectation en cours de ce conducteur.');
            }

            // Pas de chevauchement avec l'historique déjà clos du véhicule ou du conducteur.
            $overlapVehicule = $this->fetchOne(
                'SELECT 1 FROM affectations
                 WHERE entreprise_id = ? AND vehicule_id = ? AND fin IS NOT NULL AND fin >= ?
                 LIMIT 1 FOR UPDATE',
                [$this->entreprise(), $vehiculeId, $debut]
            );
            if ($overlapVehicule !== null) {
                throw new DomainException('Cette date chevauche une affectation passée sur ce véhicule.');
            }

            $overlapConducteur = $this->fetchOne(
                'SELECT 1 FROM affectations
                 WHERE entreprise_id = ? AND conducteur_id = ? AND fin IS NOT NULL AND fin >= ?
                 LIMIT 1 FOR UPDATE',
                [$this->entreprise(), $conducteurId, $debut]
            );
            if ($overlapConducteur !== null) {
                throw new DomainException('Cette date chevauche une affectation passée de ce conducteur.');
            }

            $veille = (new DateTimeImmutable($debut))->modify('-1 day')->format('Y-m-d');
            $cloturees = [];

            if ($openVehicule !== null) {
                $idClose = (string) $openVehicule['id'];
                $this->run(
                    'UPDATE affectations SET fin = ? WHERE entreprise_id = ? AND id = ?',
                    [$veille, $this->entreprise(), $idClose]
                );
                $cloturees[] = $idClose;
            }

            if ($openConducteur !== null && ($openVehicule === null || (string) $openConducteur['id'] !== (string) $openVehicule['id'])) {
                $idClose = (string) $openConducteur['id'];
                $this->run(
                    'UPDATE affectations SET fin = ? WHERE entreprise_id = ? AND id = ?',
                    [$veille, $this->entreprise(), $idClose]
                );
                $cloturees[] = $idClose;
            }

            $id = Repository::uuid();
            $this->run(
                'INSERT INTO affectations (id, entreprise_id, vehicule_id, conducteur_id, debut, fin, cree_par)
                 VALUES (?, ?, ?, ?, ?, NULL, ?)',
                [$id, $this->entreprise(), $vehiculeId, $conducteurId, $debut, $creePar]
            );

            return [
                'affectation' => [
                    'id' => $id,
                    'vehicule_id' => $vehiculeId,
                    'conducteur_id' => $conducteurId,
                    'debut' => $debut,
                    'fin' => null,
                ],
                'cloturees' => $cloturees,
            ];
        });
    }

    /**
     * Clôt une affectation ouverte à la date $fin.
     *
     * @return array<string, mixed>
     */
    public function end(string $affectationId, string $fin): array
    {
        return Repository::enTransaction($this->pdo, function () use ($affectationId, $fin): array {
            $row = $this->fetchOne(
                'SELECT id, vehicule_id, conducteur_id, debut, fin
                 FROM affectations
                 WHERE entreprise_id = ? AND id = ?
                 FOR UPDATE',
                [$this->entreprise(), $affectationId]
            );
            if ($row === null) {
                throw new DomainException('Affectation introuvable.');
            }
            if ($row['fin'] !== null) {
                throw new DomainException('Cette affectation est déjà close.');
            }
            $debut = (string) $row['debut'];
            if ($fin < $debut) {
                throw new DomainException('La date de fin ne peut pas précéder la date de début.');
            }

            $overlap = $this->fetchOne(
                'SELECT 1 FROM affectations
                 WHERE entreprise_id = ?
                   AND id <> ?
                   AND (vehicule_id = ? OR conducteur_id = ?)
                   AND debut <= ?
                   AND (fin IS NULL OR fin >= ?)
                 LIMIT 1 FOR UPDATE',
                [
                    $this->entreprise(),
                    $affectationId,
                    (string) $row['vehicule_id'],
                    (string) $row['conducteur_id'],
                    $fin,
                    $debut,
                ]
            );
            if ($overlap !== null) {
                throw new DomainException('Cette date de fin chevauche une autre affectation.');
            }

            $this->run(
                'UPDATE affectations SET fin = ? WHERE entreprise_id = ? AND id = ?',
                [$fin, $this->entreprise(), $affectationId]
            );

            $row['fin'] = $fin;

            return $row;
        });
    }

    /**
     * Clôt l'affectation ouverte d'un conducteur (ex. lors de la désactivation de son compte).
     *
     * @return array<string, mixed>|null
     */
    public function closeOpenForConducteur(string $conducteurId, string $dateFin): ?array
    {
        $row = $this->fetchOne(
            'SELECT id, vehicule_id, conducteur_id, debut
             FROM affectations
             WHERE entreprise_id = ? AND conducteur_id = ? AND fin IS NULL
             FOR UPDATE',
            [$this->entreprise(), $conducteurId]
        );
        if ($row === null) {
            return null;
        }

        $debut = (string) $row['debut'];
        $fin = $dateFin < $debut ? $debut : $dateFin;
        $this->run(
            'UPDATE affectations SET fin = ? WHERE entreprise_id = ? AND id = ?',
            [$fin, $this->entreprise(), (string) $row['id']]
        );

        $row['fin'] = $fin;

        return $row;
    }

    /** @return list<array<string, mixed>> */
    public function historyByVehicule(string $vehiculeId): array
    {
        return $this->fetchAll(
            'SELECT a.id, a.vehicule_id, a.conducteur_id, a.debut, a.fin, a.cree_le,
                    u.prenom AS conducteur_prenom, u.nom AS conducteur_nom, u.email AS conducteur_email
             FROM affectations a
             INNER JOIN utilisateurs u
                ON u.entreprise_id = a.entreprise_id
               AND u.id = a.conducteur_id
             WHERE a.entreprise_id = ? AND a.vehicule_id = ?
             ORDER BY a.fin IS NULL DESC, a.debut DESC, a.cree_le DESC',
            [$this->entreprise(), $vehiculeId]
        );
    }

    /** @return list<array<string, mixed>> */
    public function historyByConducteur(string $conducteurId): array
    {
        return $this->fetchAll(
            'SELECT a.id, a.vehicule_id, a.conducteur_id, a.debut, a.fin, a.cree_le,
                    v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.version AS vehicule_version,
                    v.plaque AS vehicule_plaque, v.pays_plaque AS vehicule_pays_plaque, v.departement AS vehicule_departement, v.categorie AS vehicule_categorie
             FROM affectations a
             INNER JOIN vehicules v
                ON v.entreprise_id = a.entreprise_id
               AND v.id = a.vehicule_id
             WHERE a.entreprise_id = ? AND a.conducteur_id = ?
             ORDER BY a.fin IS NULL DESC, a.debut DESC, a.cree_le DESC',
            [$this->entreprise(), $conducteurId]
        );
    }

    /** Rouvre l'affectation d'un véhicule terminée aujourd'hui, si le conducteur est toujours libre. */
    public function rouvrir(string $id, string $vehiculeId): bool
    {
        $affectation = $this->fetchOne(
            'SELECT a.conducteur_id FROM affectations a
             INNER JOIN utilisateurs u ON u.entreprise_id = a.entreprise_id AND u.id = a.conducteur_id AND u.actif = 1
             WHERE a.entreprise_id = ? AND a.id = ? AND a.vehicule_id = ? AND a.fin = CURDATE()
             FOR UPDATE',
            [$this->entreprise(), $id, $vehiculeId]
        );
        if ($affectation === null
            || $this->findOpenForVehicule($vehiculeId) !== null
            || $this->findOpenForConducteur((string) $affectation['conducteur_id']) !== null) {
            return false;
        }
        $this->run(
            'UPDATE affectations SET fin = NULL WHERE entreprise_id = ? AND id = ?',
            [$this->entreprise(), $id]
        );

        return true;
    }
}
