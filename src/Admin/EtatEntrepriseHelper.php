<?php
declare(strict_types=1);

namespace PrimeFleet\Admin;

/**
 * Calcul unique de l'état affiché d'une entreprise (ordre exact de CONCEPTION.md).
 * Partagé entre le tableau de bord, la liste et la fiche entreprise.
 */
final class EtatEntrepriseHelper
{
    /**
     * @param array<string, mixed> $entreprise Ligne SQL entreprises (statut, gelee_le, etc.)
     * @param array<string, mixed> $etatAbo Résultat de AbonnementService::etat()
     * @return array{code: string, libelle: string, couleur: string, compteActive: bool, aRenouveler: bool}
     */
    public static function calculer(array $entreprise, array $etatAbo, ?\DateTimeImmutable $maintenant = null): array
    {
        $maintenant ??= new \DateTimeImmutable('now', new \DateTimeZone('Europe/Paris'));
        $statutEnt = (string) ($entreprise['statut'] ?? 'active');
        $statutAbo = (string) ($etatAbo['statut'] ?? 'essai');
        $paiement = (string) ($etatAbo['paiement'] ?? 'aucun');

        if ($statutEnt === 'suspendue') {
            return [
                'code' => 'gelee',
                'libelle' => 'Gelée',
                'couleur' => 'gray',
                'compteActive' => false,
                'aRenouveler' => false,
            ];
        }

        if ($statutAbo === 'impaye') {
            return [
                'code' => 'impayee',
                'libelle' => 'Impayée',
                'couleur' => 'red',
                'compteActive' => false,
                'aRenouveler' => false,
            ];
        }

        if (in_array($statutAbo, ['lecture_seule', 'resilie'], true)) {
            return [
                'code' => 'lecture_seule',
                'libelle' => 'Lecture seule',
                'couleur' => 'gray',
                'compteActive' => false,
                'aRenouveler' => false,
            ];
        }

        if ($statutAbo === 'essai') {
            return [
                'code' => 'essai',
                'libelle' => 'En essai',
                'couleur' => 'blue',
                'compteActive' => false,
                'aRenouveler' => false,
            ];
        }

        // Virement qui finit dans 30 jours ou moins, sans suite enregistrée.
        $aRenouveler = false;
        if ($paiement === 'virement' && !empty($etatAbo['periodePayeeFin'])) {
            $today = $maintenant->setTime(0, 0);
            $finStr = substr((string) $etatAbo['periodePayeeFin'], 0, 10);
            $fin = \DateTimeImmutable::createFromFormat('Y-m-d', $finStr, new \DateTimeZone('Europe/Paris'));
            if ($fin !== false) {
                $jours = (int) $today->diff($fin->setTime(0, 0))->format('%r%a');
                if ($jours >= 0 && $jours <= 30) {
                    $aRenouveler = true;
                }
            }
        }

        if ($aRenouveler) {
            return [
                'code' => 'a_renouveler',
                'libelle' => 'À renouveler',
                'couleur' => 'orange',
                'compteActive' => true,
                'aRenouveler' => true,
            ];
        }

        return [
            'code' => 'active',
            'libelle' => 'Active',
            'couleur' => 'green',
            'compteActive' => true,
            'aRenouveler' => false,
        ];
    }
}
