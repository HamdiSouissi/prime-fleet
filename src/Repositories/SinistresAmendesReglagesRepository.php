<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Réglages « Amendes et sinistres » (A13) et suivi d'idempotence des rappels par jour.
 */
final class SinistresAmendesReglagesRepository extends Repository
{
    /**
     * @return array{
     *   rappelerAmendes: bool,
     *   rappelerSinistres: bool,
     *   prevenirConducteur: bool,
     *   assureurNom: ?string,
     *   assureurContrat: ?string,
     *   assureurTelephone: ?string,
     *   assureurEmail: ?string,
     *   franchiseCentimes: ?int,
     *   lectureAutoAvis: bool
     * }
     */
    public function get(): array
    {
        $r = $this->fetchOne(
            'SELECT * FROM sinistres_amendes_reglages WHERE entreprise_id = ?',
            [$this->entreprise()]
        );

        if ($r === null) {
            return [
                'rappelerAmendes' => true,
                'rappelerSinistres' => true,
                'prevenirConducteur' => true,
                'assureurNom' => null,
                'assureurContrat' => null,
                'assureurTelephone' => null,
                'assureurEmail' => null,
                'franchiseCentimes' => null,
                'lectureAutoAvis' => true,
            ];
        }

        return [
            'rappelerAmendes' => (int) $r['rappeler_amendes'] === 1,
            'rappelerSinistres' => (int) $r['rappeler_sinistres'] === 1,
            'prevenirConducteur' => (int) $r['prevenir_conducteur'] === 1,
            'assureurNom' => $r['assureur_nom'] !== null ? (string) $r['assureur_nom'] : null,
            'assureurContrat' => $r['assureur_contrat'] !== null ? (string) $r['assureur_contrat'] : null,
            'assureurTelephone' => $r['assureur_telephone'] !== null ? (string) $r['assureur_telephone'] : null,
            'assureurEmail' => $r['assureur_email'] !== null ? (string) $r['assureur_email'] : null,
            'franchiseCentimes' => $r['franchise_centimes'] !== null ? (int) $r['franchise_centimes'] : null,
            'lectureAutoAvis' => (int) $r['lecture_auto_avis'] === 1,
        ];
    }

    /** @param array<string, mixed> $data */
    public function save(array $data): void
    {
        $this->run(
            'INSERT INTO sinistres_amendes_reglages (
                entreprise_id, rappeler_amendes, rappeler_sinistres, prevenir_conducteur,
                assureur_nom, assureur_contrat, assureur_telephone, assureur_email,
                franchise_centimes, lecture_auto_avis
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                rappeler_amendes = VALUES(rappeler_amendes),
                rappeler_sinistres = VALUES(rappeler_sinistres),
                prevenir_conducteur = VALUES(prevenir_conducteur),
                assureur_nom = VALUES(assureur_nom),
                assureur_contrat = VALUES(assureur_contrat),
                assureur_telephone = VALUES(assureur_telephone),
                assureur_email = VALUES(assureur_email),
                franchise_centimes = VALUES(franchise_centimes),
                lecture_auto_avis = VALUES(lecture_auto_avis)',
            [
                $this->entreprise(),
                !empty($data['rappeler_amendes']) ? 1 : 0,
                !empty($data['rappeler_sinistres']) ? 1 : 0,
                !empty($data['prevenir_conducteur']) ? 1 : 0,
                $data['assureur_nom'] ?? null,
                $data['assureur_contrat'] ?? null,
                $data['assureur_telephone'] ?? null,
                $data['assureur_email'] ?? null,
                isset($data['franchise_centimes']) && $data['franchise_centimes'] !== null ? (int) $data['franchise_centimes'] : null,
                !empty($data['lecture_auto_avis']) ? 1 : 0,
            ]
        );
    }

    public function rappelDejaEnvoye(string $sujetType, string $sujetId, string $date): bool
    {
        return $this->fetchOne(
            'SELECT 1 FROM rappels_sinistres_amendes_envoyes
             WHERE entreprise_id = ? AND sujet_type = ? AND sujet_id = ? AND date_envoi = ? LIMIT 1',
            [$this->entreprise(), $sujetType, $sujetId, $date]
        ) !== null;
    }

    public function enregistrerRappelEnvoye(string $sujetType, string $sujetId, string $date): void
    {
        $this->run(
            'INSERT IGNORE INTO rappels_sinistres_amendes_envoyes (id, entreprise_id, sujet_type, sujet_id, date_envoi)
             VALUES (?, ?, ?, ?, ?)',
            [Repository::uuid(), $this->entreprise(), $sujetType, $sujetId, $date]
        );
    }
}
