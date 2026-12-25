<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/** Appareils abonnés aux notifications d'une entreprise. */
final class PushRepository extends Repository
{
    /** Un navigateur n'appartient qu'à la dernière personne qui s'y est connectée. */
    public function abonner(string $utilisateurId, string $adresse, string $p256dh, string $auth): void
    {
        $this->run(
            'INSERT INTO push_abonnements (id, entreprise_id, utilisateur_id, adresse, adresse_sha256, cle_p256dh, cle_auth)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE entreprise_id = VALUES(entreprise_id), utilisateur_id = VALUES(utilisateur_id),
               cle_p256dh = VALUES(cle_p256dh), cle_auth = VALUES(cle_auth)',
            [Repository::uuid(), $this->entreprise(), $utilisateurId, $adresse, hash('sha256', $adresse), $p256dh, $auth]
        );
        // Dix appareils au plus par personne : les plus anciens sont oubliés.
        $anciens = array_slice(array_column($this->fetchAll(
            'SELECT id FROM push_abonnements WHERE entreprise_id = ? AND utilisateur_id = ? ORDER BY cree_le DESC, id',
            [$this->entreprise(), $utilisateurId]
        ), 'id'), 10);
        foreach ($anciens as $id) {
            $this->oublier((string) $id);
        }
    }

    public function desabonner(string $utilisateurId, string $adresse): void
    {
        $this->run(
            'DELETE FROM push_abonnements WHERE entreprise_id = ? AND utilisateur_id = ? AND adresse_sha256 = ?',
            [$this->entreprise(), $utilisateurId, hash('sha256', $adresse)]
        );
    }

    /** Oublie un appareil que le service de notifications ne connaît plus. */
    public function oublier(string $id): void
    {
        $this->run('DELETE FROM push_abonnements WHERE entreprise_id = ? AND id = ?', [$this->entreprise(), $id]);
    }

    /** @return list<array<string, mixed>> */
    public function appareils(string $utilisateurId): array
    {
        return $this->fetchAll(
            'SELECT p.id, p.adresse, p.cle_p256dh, p.cle_auth
             FROM push_abonnements p
             INNER JOIN utilisateurs u ON u.id = p.utilisateur_id AND u.entreprise_id = p.entreprise_id AND u.actif = 1
             WHERE p.entreprise_id = ? AND p.utilisateur_id = ?',
            [$this->entreprise(), $utilisateurId]
        );
    }
}
