<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;

/**
 * Logique commune de clôture d'une échéance (partagée entre echeances.done et documents.upload).
 * Doit être appelée à l'intérieur d'une transaction PDO.
 */
final class ClotureEcheanceService
{
    public const RESULTATS = ['favorable', 'contre_visite', 'defavorable'];

    /**
     * Clôture une échéance ouverte (verrou FOR UPDATE), enregistre l'événement et le justificatif,
     * met à jour le kilométrage si plus récent, crée l'échéance suivante si demandée et journalise l'audit.
     *
     * @param array{
     *   id: string,
     *   fait_le: string,
     *   fait_km: ?int,
     *   lieu: ?string,
     *   resultat: ?string,
     *   prochaine_date: ?string,
     *   prochain_km: ?int,
     *   document_id: ?string,
     *   ip: ?string
     * } $params
     * @return array{0: string, 1: string, 2: int, 3?: array<string, mixed>}|null Erreur API ou null en cas de succès.
     */
    public static function cloturer(
        \PDO $pdo,
        string $entrepriseId,
        string $acteurId,
        array $params
    ): ?array {
        $repo = new EcheancesRepository($pdo, $entrepriseId);
        $row = $repo->findPourMiseAJour($params['id']);
        if ($row === null) {
            return ['NOT_FOUND', 'Échéance introuvable.', 404];
        }
        if (!in_array((string) $row['statut'], ['a_faire', 'rdv_pris'], true)) {
            return ['ALREADY_DONE', 'Cette échéance a déjà été traitée.', 409];
        }

        $id = (string) $row['id'];
        $faitLe = $params['fait_le'];
        $faitKm = $params['fait_km'];
        $lieu = $params['lieu'];
        $resultat = $params['resultat'];
        $prochaineDate = $params['prochaine_date'];
        $prochainKm = $params['prochain_km'];
        $documentId = $params['document_id'];

        if ($documentId !== null) {
            $doc = (new DocumentsRepository($pdo, $entrepriseId))->findById($documentId);
            if ($doc === null) {
                return ['INVALID_INPUT', 'Justificatif introuvable.', 400];
            }
            $cibleType = (string) $row['cible_type'];
            $cibleId = $cibleType === 'vehicule' ? (string) $row['vehicule_id'] : (string) $row['conducteur_id'];
            if ((string) $doc['cible_type'] !== $cibleType || (string) $doc['cible_id'] !== $cibleId) {
                return ['INVALID_INPUT', 'Ce justificatif n’appartient pas au même véhicule ou conducteur.', 400];
            }
        }

        $qualificationId = $row['qualification_id'] !== null ? (string) $row['qualification_id'] : null;
        if ($qualificationId !== null && $prochaineDate === null) {
            return ['NEXT_DATE_REQUIRED', 'Indiquez la nouvelle date d’expiration pour mettre à jour le dossier du conducteur.', 400];
        }
        if ($prochaineDate !== null && $prochaineDate <= $faitLe) {
            return ['INVALID_INPUT', 'La nouvelle date doit suivre la date de réalisation.', 400, ['champ' => 'prochaine_date']];
        }

        $repo->marquerFait($id, ['fait_le' => $faitLe, 'fait_km' => $faitKm, 'lieu' => $lieu, 'resultat' => $resultat]);
        $repo->evenement($id, 'fait', $acteurId, (string) $row['date_echeance'] ?: null, $faitLe, null, $resultat, $documentId);

        // Le relevé saisi à la réalisation met à jour le kilométrage du véhicule s'il est plus récent.
        if ($faitKm !== null && $row['vehicule_id'] !== null) {
            $pdo->prepare(
                'UPDATE vehicules SET kilometrage = ?, date_releve_km = ? WHERE entreprise_id = ? AND id = ? AND kilometrage < ?'
            )->execute([$faitKm, $faitLe, $entrepriseId, (string) $row['vehicule_id'], $faitKm]);
        }

        if ($qualificationId !== null) {
            $qualifications = new QualificationsRepository($pdo, $entrepriseId);
            $q = $qualifications->findById($qualificationId);
            if ($q !== null) {
                $qualifications->save((string) $q['conducteur_id'], (string) $q['type'], $faitLe, $prochaineDate);
                $repo->synchroniserQualification($qualificationId, $acteurId);
            }
        } elseif ((string) $row['mode'] === 'date' && $prochaineDate !== null) {
            $repo->creer([
                'type_id' => (string) $row['type_id'],
                'cible_type' => (string) $row['cible_type'],
                'vehicule_id' => $row['vehicule_id'],
                'conducteur_id' => $row['conducteur_id'],
                'titre' => $row['titre'],
                'mode' => 'date',
                'date_echeance' => $prochaineDate,
                'repetition_mois' => $row['repetition_mois'],
                'repetition_km' => $row['repetition_km'],
                'precedente_id' => $id,
            ], $acteurId);
        } elseif ((string) $row['mode'] === 'km' && $prochainKm !== null) {
            $repo->creer([
                'type_id' => (string) $row['type_id'],
                'cible_type' => 'vehicule',
                'vehicule_id' => $row['vehicule_id'],
                'titre' => $row['titre'],
                'mode' => 'km',
                'km_echeance' => $prochainKm,
                'repetition_mois' => $row['repetition_mois'],
                'repetition_km' => $row['repetition_km'],
                'precedente_id' => $id,
            ], $acteurId);
        }

        (new JournalAuditRepository($pdo, $entrepriseId))
            ->enregistrer($acteurId, 'echeance_fait', 'echeance', $id, $params['ip']);

        return null;
    }
}
