<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\LecturesIaRepository;
use PrimeFleet\Repositories\Repository;

/**
 * Répartit chaque jour les photos lues par l'IA entre les comptes actifs de l'entreprise.
 * Un seul compteur commun à toutes les lectures (compteur, anomalie, document, facture, avis, véhicule).
 */
final class PhotosDuJourService
{
    public const DEFAUT_PAR_ENTREPRISE = 20;
    public const DEFAUT_TOUTES_ENTREPRISES = 150;

    private readonly LecturesIaRepository $repo;
    private readonly int $parEntreprise;
    private readonly int $toutesEntreprises;

    /** @param array<string, mixed> $configIa */
    public function __construct(
        private readonly \PDO $pdo,
        private readonly string $entrepriseId,
        array $configIa = []
    ) {
        $this->repo = new LecturesIaRepository($pdo, $entrepriseId);
        $photos = is_array($configIa['photos'] ?? null) ? $configIa['photos'] : [];
        $this->parEntreprise = max(1, (int) ($photos['par_entreprise'] ?? self::DEFAUT_PAR_ENTREPRISE));
        $this->toutesEntreprises = max(1, (int) ($photos['toutes_entreprises'] ?? self::DEFAUT_TOUTES_ENTREPRISES));
    }

    /**
     * Calcule la part de chaque compte actif selon son rôle (gestionnaire = 4, conducteur = 3).
     * Méthode statique et pure, sans accès à la base.
     *
     * @param list<array<string, mixed>> $comptes
     * @return array<string, array{limite: int, pourcentage: int}>
     */
    public static function parts(array $comptes, int $total): array
    {
        if ($comptes === []) {
            return [];
        }

        $total = max(0, $total);
        $sommePoids = 0;
        $items = [];

        foreach ($comptes as $compte) {
            $id = (string) ($compte['id'] ?? '');
            if ($id === '') {
                continue;
            }
            $estGestionnaire = ($compte['role'] ?? '') === 'gestionnaire';
            $poids = $estGestionnaire ? 4 : 3;
            $sommePoids += $poids;
            $items[] = [
                'id' => $id,
                'poids' => $poids,
                'estGestionnaire' => $estGestionnaire,
                'creeLe' => (string) ($compte['cree_le'] ?? ''),
            ];
        }

        if ($items === [] || $sommePoids <= 0) {
            return [];
        }

        // Si chaque compte doit avoir au moins 1 photo et que le nombre de comptes atteint ou dépasse le total.
        $nbComptes = count($items);
        $attributions = [];
        $restes = [];
        $sommeAttribuee = 0;

        foreach ($items as $index => $item) {
            $quotient = ($total * $item['poids']) / $sommePoids;
            $plancher = (int) floor($quotient);
            $attributions[$item['id']] = $plancher;
            $sommeAttribuee += $plancher;
            $restes[] = [
                'index' => $index,
                'id' => $item['id'],
                'reste' => $quotient - $plancher,
                'estGestionnaire' => $item['estGestionnaire'],
                'creeLe' => $item['creeLe'],
            ];
        }

        $restant = max(0, $total - $sommeAttribuee);
        if ($restant > 0) {
            usort($restes, static function (array $a, array $b): int {
                // Plus grand reste d'abord (tolérance flottante).
                $diff = $b['reste'] <=> $a['reste'];
                if (abs($b['reste'] - $a['reste']) > 1e-9) {
                    return $diff;
                }
                if ($a['estGestionnaire'] !== $b['estGestionnaire']) {
                    return $a['estGestionnaire'] ? -1 : 1;
                }
                $cmpDate = strcmp($a['creeLe'], $b['creeLe']);
                if ($cmpDate !== 0) {
                    return $cmpDate;
                }

                return strcmp($a['id'], $b['id']);
            });

            for ($i = 0; $i < $restant && $i < count($restes); $i++) {
                $attributions[$restes[$i]['id']]++;
            }
        }

        $resultat = [];
        $sommeFinale = 0;
        foreach ($items as $item) {
            $limite = max(1, $attributions[$item['id']]);
            $sommeFinale += $limite;
            $resultat[$item['id']] = [
                'limite' => $limite,
                'pourcentage' => (int) round(($item['poids'] / $sommePoids) * 100),
            ];
        }

        // Si le minimum de 1 par compte a dépassé $total, le pourcentage reste basé sur le poids.
        unset($sommeFinale, $nbComptes);

        return $resultat;
    }

    /**
     * Réserve une photo pour le compte donné dans une transaction courte avec verrou entreprise.
     * Retourne l'identifiant de la réservation, ou null si la part du compte est épuisée
     * (ou si le plafond global est atteint quand $verifierPlafondGlobal vaut true).
     */
    public function reserver(string $type, string $utilisateurId, bool $verifierPlafondGlobal = true): ?string
    {
        $motif = null;

        return $this->reserverAvecMotif($type, $utilisateurId, $motif, $verifierPlafondGlobal);
    }

    /**
     * Variante permettant de distinguer une part de compte épuisée ('limite')
     * d'un plafond global toutes entreprises atteint ('global').
     */
    public function reserverAvecMotif(
        string $type,
        string $utilisateurId,
        ?string &$motifRefus,
        bool $verifierPlafondGlobal = true
    ): ?string {
        $motifRefus = null;

        return Repository::enTransaction($this->pdo, function () use ($type, $utilisateurId, &$motifRefus, $verifierPlafondGlobal): ?string {
            $this->repo->verrouillerEntreprise();

            if ($verifierPlafondGlobal && LecturesIaRepository::compterJourGlobal($this->pdo) >= $this->toutesEntreprises) {
                $motifRefus = 'global';

                return null;
            }

            $comptes = $this->repo->listerComptesActifs();
            $parts = self::parts($comptes, $this->parEntreprise);
            $limite = $parts[$utilisateurId]['limite'] ?? 0;
            if ($limite <= 0) {
                $motifRefus = 'limite';

                return null;
            }

            $utilisees = $this->repo->compterJourCompte($utilisateurId);
            if ($utilisees >= $limite) {
                $motifRefus = 'limite';

                return null;
            }

            return $this->repo->inserer($utilisateurId, $type);
        });
    }

    /** Rend la photo réservée si aucune IA n'a pu répondre. */
    public function rendre(string $id): void
    {
        if ($id === '') {
            return;
        }
        $this->repo->supprimer($id);
    }

    /**
     * État courant des photos du jour pour un compte.
     *
     * @return array{utilisees: int, limite: int, restantes: int}
     */
    public function etat(string $utilisateurId): array
    {
        $comptes = $this->repo->listerComptesActifs();
        $parts = self::parts($comptes, $this->parEntreprise);
        $limite = $parts[$utilisateurId]['limite'] ?? 0;
        $utilisees = $this->repo->compterJourCompte($utilisateurId);

        return [
            'utilisees' => $utilisees,
            'limite' => $limite,
            'restantes' => max(0, $limite - $utilisees),
        ];
    }

    /**
     * Répartition complète de l'entreprise pour l'écran des réglages du gestionnaire.
     *
     * @return array{utilisees: int, limite: int, comptes: list<array{id: string, prenom: string, nom: string, role: string, pourcentage: int, utilisees: int, limite: int, restantes: int}>}
     */
    public function repartition(): array
    {
        $comptes = $this->repo->listerComptesActifs();
        $parts = self::parts($comptes, $this->parEntreprise);
        $usages = $this->repo->compterJourParCompte();
        $totalUtilisees = $this->repo->compterJourEntreprise();

        $liste = [];
        $totalLimite = 0;
        foreach ($comptes as $compte) {
            $id = (string) $compte['id'];
            $part = $parts[$id] ?? ['limite' => 1, 'pourcentage' => 0];
            $limite = $part['limite'];
            $utilisees = $usages[$id] ?? 0;
            $totalLimite += $limite;

            $liste[] = [
                'id' => $id,
                'prenom' => (string) ($compte['prenom'] ?? ''),
                'nom' => (string) ($compte['nom'] ?? ''),
                'role' => (string) ($compte['role'] ?? 'conducteur'),
                'pourcentage' => $part['pourcentage'],
                'utilisees' => $utilisees,
                'limite' => $limite,
                'restantes' => max(0, $limite - $utilisees),
            ];
        }

        // Gestionnaires d'abord, puis conducteurs, par ordre alphabétique (prénom, nom).
        usort($liste, static function (array $a, array $b): int {
            $ag = $a['role'] === 'gestionnaire';
            $bg = $b['role'] === 'gestionnaire';
            if ($ag !== $bg) {
                return $ag ? -1 : 1;
            }
            $cmpPrenom = strcasecmp($a['prenom'], $b['prenom']);
            if ($cmpPrenom !== 0) {
                return $cmpPrenom;
            }

            return strcasecmp($a['nom'], $b['nom']);
        });

        return [
            'utilisees' => $totalUtilisees,
            'limite' => $totalLimite,
            'comptes' => $liste,
        ];
    }
}
