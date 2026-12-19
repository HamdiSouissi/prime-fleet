<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * Réglages « Application conducteur » par entreprise, préférences e-mail par conducteur
 * et suivi des rappels kilométriques quotidiens.
 */
final class ApplicationConducteurRepository extends Repository
{
    /**
     * @return array{
     *   autoriserKm: bool,
     *   autoriserPlein: bool,
     *   autoriserFacture: bool,
     *   autoriserAnomalie: bool,
     *   rappelKmActif: bool,
     *   rappelKmJours: int,
     *   seuilEcartKm: int
     * }
     */
    public function getReglages(): array
    {
        $r = $this->fetchOne(
            'SELECT autoriser_km, autoriser_plein, autoriser_facture, autoriser_anomalie,
                    rappel_km_actif, rappel_km_jours, seuil_ecart_km
             FROM application_conducteur_reglages
             WHERE entreprise_id = ?',
            [$this->entreprise()]
        );

        if ($r === null) {
            return [
                'autoriserKm' => true,
                'autoriserPlein' => true,
                'autoriserFacture' => true,
                'autoriserAnomalie' => true,
                'rappelKmActif' => true,
                'rappelKmJours' => 3,
                'seuilEcartKm' => 1500,
            ];
        }

        return [
            'autoriserKm' => (int) $r['autoriser_km'] === 1,
            'autoriserPlein' => (int) $r['autoriser_plein'] === 1,
            'autoriserFacture' => (int) $r['autoriser_facture'] === 1,
            'autoriserAnomalie' => (int) $r['autoriser_anomalie'] === 1,
            'rappelKmActif' => (int) $r['rappel_km_actif'] === 1,
            'rappelKmJours' => max(1, (int) $r['rappel_km_jours']),
            'seuilEcartKm' => max(100, (int) $r['seuil_ecart_km']),
        ];
    }

    /**
     * @param array<string, mixed> $data
     * @return array{
     *   autoriserKm: bool,
     *   autoriserPlein: bool,
     *   autoriserFacture: bool,
     *   autoriserAnomalie: bool,
     *   rappelKmActif: bool,
     *   rappelKmJours: int,
     *   seuilEcartKm: int
     * }
     */
    public function saveReglages(array $data): array
    {
        $this->run(
            'INSERT INTO application_conducteur_reglages (
                entreprise_id, autoriser_km, autoriser_plein, autoriser_facture, autoriser_anomalie,
                rappel_km_actif, rappel_km_jours, seuil_ecart_km
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                autoriser_km = VALUES(autoriser_km),
                autoriser_plein = VALUES(autoriser_plein),
                autoriser_facture = VALUES(autoriser_facture),
                autoriser_anomalie = VALUES(autoriser_anomalie),
                rappel_km_actif = VALUES(rappel_km_actif),
                rappel_km_jours = VALUES(rappel_km_jours),
                seuil_ecart_km = VALUES(seuil_ecart_km)',
            [
                $this->entreprise(),
                !empty($data['autoriserKm']) ? 1 : 0,
                !empty($data['autoriserPlein']) ? 1 : 0,
                !empty($data['autoriserFacture']) ? 1 : 0,
                !empty($data['autoriserAnomalie']) ? 1 : 0,
                !empty($data['rappelKmActif']) ? 1 : 0,
                max(1, min(30, (int) ($data['rappelKmJours'] ?? 3))),
                max(100, min(50000, (int) ($data['seuilEcartKm'] ?? 1500))),
            ]
        );

        return $this->getReglages();
    }

    /**
     * @return array{emailRappelKm: bool, emailReponsesAnomalies: bool, emailEcheances: bool, pwaInstalleeLe: ?string}
     */
    public function getPreferencesConducteur(string $utilisateurId): array
    {
        $r = $this->fetchOne(
            'SELECT email_rappel_km, email_reponses_anomalies, email_echeances, pwa_installee_le
             FROM conducteur_preferences
             WHERE entreprise_id = ? AND utilisateur_id = ?',
            [$this->entreprise(), $utilisateurId]
        );

        if ($r === null) {
            return [
                'emailRappelKm' => true,
                'emailReponsesAnomalies' => true,
                'emailEcheances' => true,
                'pwaInstalleeLe' => null,
            ];
        }

        return [
            'emailRappelKm' => (int) $r['email_rappel_km'] === 1,
            'emailReponsesAnomalies' => (int) $r['email_reponses_anomalies'] === 1,
            'emailEcheances' => (int) $r['email_echeances'] === 1,
            'pwaInstalleeLe' => $r['pwa_installee_le'] !== null ? (string) $r['pwa_installee_le'] : null,
        ];
    }

    /**
     * @param array<string, mixed> $data
     * @return array{emailRappelKm: bool, emailReponsesAnomalies: bool, emailEcheances: bool, pwaInstalleeLe: ?string}
     */
    public function savePreferencesConducteur(string $utilisateurId, array $data): array
    {
        $this->run(
            'INSERT INTO conducteur_preferences (
                utilisateur_id, entreprise_id, email_rappel_km, email_reponses_anomalies, email_echeances
             ) VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                email_rappel_km = VALUES(email_rappel_km),
                email_reponses_anomalies = VALUES(email_reponses_anomalies),
                email_echeances = VALUES(email_echeances)',
            [
                $utilisateurId,
                $this->entreprise(),
                !empty($data['emailRappelKm']) ? 1 : 0,
                !empty($data['emailReponsesAnomalies']) ? 1 : 0,
                !empty($data['emailEcheances']) ? 1 : 0,
            ]
        );

        return $this->getPreferencesConducteur($utilisateurId);
    }

    /** Enregistre que le conducteur utilise l'application installée (mode standalone). */
    public function marquerPwaInstallee(string $utilisateurId): void
    {
        $this->run(
            'INSERT INTO conducteur_preferences (utilisateur_id, entreprise_id, pwa_installee_le)
             VALUES (?, ?, NOW())
             ON DUPLICATE KEY UPDATE pwa_installee_le = COALESCE(pwa_installee_le, NOW())',
            [$utilisateurId, $this->entreprise()]
        );
    }

    /**
     * Statistiques d'installation PWA des conducteurs actifs (S14 / SM18).
     *
     * @return array{
     *   nbInstalles: int,
     *   nbTotal: int,
     *   installes: list<array{id: string, prenom: string, nom: string}>,
     *   nonInstalles: list<array{id: string, prenom: string, nom: string, email: string}>
     * }
     */
    public function statsInstallation(): array
    {
        $rows = $this->fetchAll(
            "SELECT u.id, u.prenom, u.nom, u.email, cp.pwa_installee_le
             FROM utilisateurs u
             LEFT JOIN conducteur_preferences cp
               ON cp.utilisateur_id = u.id AND cp.entreprise_id = u.entreprise_id
             WHERE u.entreprise_id = ? AND u.role = 'conducteur' AND u.actif = 1
             ORDER BY u.prenom ASC, u.nom ASC",
            [$this->entreprise()]
        );

        $installes = [];
        $nonInstalles = [];
        foreach ($rows as $r) {
            if ($r['pwa_installee_le'] !== null) {
                $installes[] = [
                    'id' => (string) $r['id'],
                    'prenom' => (string) $r['prenom'],
                    'nom' => (string) $r['nom'],
                ];
            } else {
                $nonInstalles[] = [
                    'id' => (string) $r['id'],
                    'prenom' => (string) $r['prenom'],
                    'nom' => (string) $r['nom'],
                    'email' => (string) $r['email'],
                ];
            }
        }

        return [
            'nbInstalles' => count($installes),
            'nbTotal' => count($rows),
            'installes' => $installes,
            'nonInstalles' => $nonInstalles,
        ];
    }

    public function rappelKmDejaEnvoye(string $conducteurId, string $dateYmd): bool
    {
        $r = $this->fetchOne(
            'SELECT id FROM rappels_km_envoyes WHERE entreprise_id = ? AND conducteur_id = ? AND date_envoi = ? LIMIT 1',
            [$this->entreprise(), $conducteurId, $dateYmd]
        );

        return $r !== null;
    }

    public function enregistrerRappelKm(string $conducteurId, string $dateYmd, string $mode = 'auto'): void
    {
        $this->run(
            'INSERT IGNORE INTO rappels_km_envoyes (id, entreprise_id, conducteur_id, date_envoi, mode)
             VALUES (?, ?, ?, ?, ?)',
            [Repository::uuid(), $this->entreprise(), $conducteurId, $dateYmd, $mode]
        );
    }
}
