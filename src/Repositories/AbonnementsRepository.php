<?php
declare(strict_types=1);

namespace PrimeFleet\Repositories;

/**
 * État d'abonnement, facturation entreprise, idempotence Stripe et jetons d'export ZIP.
 */
final class AbonnementsRepository extends Repository
{
    /** @return array<string, mixed>|null */
    public function getEntreprise(): ?array
    {
        return $this->fetchOne(
            'SELECT id, nom, siret, pays, langue, fuseau, statut,
                    essai_jusquau, abonnement_statut, forfait, periodicite,
                    periode_payee_fin, resiliation_pour, impaye_depuis,
                    lecture_seule_le, suppression_prevue_le,
                    stripe_customer_id, stripe_subscription_id,
                    raison_sociale, codice_fiscale, numero_tva, adresse_facturation, email_facturation
             FROM entreprises
             WHERE id = ?',
            [$this->entreprise()]
        );
    }

    /** @param array<string, mixed> $data */
    public function updateFacturation(array $data): void
    {
        $this->run(
            'UPDATE entreprises
             SET nom = COALESCE(?, nom),
                 pays = COALESCE(?, pays),
                 langue = COALESCE(?, langue),
                 fuseau = COALESCE(?, fuseau),
                 siret = ?,
                 raison_sociale = ?,
                 codice_fiscale = ?,
                 numero_tva = ?,
                 adresse_facturation = ?,
                 email_facturation = ?
             WHERE id = ?',
            [
                $data['nom'] ?? null,
                $data['pays'] ?? null,
                $data['langue'] ?? null,
                $data['fuseau'] ?? null,
                $data['siret'] ?? null,
                $data['raison_sociale'] ?? null,
                $data['codice_fiscale'] ?? null,
                $data['numero_tva'] ?? null,
                $data['adresse_facturation'] ?? null,
                $data['email_facturation'] ?? null,
                $this->entreprise(),
            ]
        );
    }

    public function setStripeCustomerId(string $customerId): void
    {
        $this->run(
            'UPDATE entreprises SET stripe_customer_id = ? WHERE id = ?',
            [$customerId, $this->entreprise()]
        );
    }

    /** @param array<string, mixed> $fields */
    public function updateEtatAbonnement(array $fields): void
    {
        $colonnes = [
            'abonnement_statut',
            'forfait',
            'periodicite',
            'periode_payee_fin',
            'resiliation_pour',
            'impaye_depuis',
            'lecture_seule_le',
            'suppression_prevue_le',
            'stripe_customer_id',
            'stripe_subscription_id',
        ];
        $sets = [];
        $params = [];
        foreach ($colonnes as $c) {
            if (array_key_exists($c, $fields)) {
                $sets[] = $c . ' = ?';
                $params[] = $fields[$c];
            }
        }
        if ($sets === []) {
            return;
        }
        $params[] = $this->entreprise();
        $this->run('UPDATE entreprises SET ' . implode(', ', $sets) . ' WHERE id = ?', $params);
    }

    public function creerExportToken(string $tokenHash, ?string $creePar, string $cheminRelatif, string $expireLe): void
    {
        $this->run(
            'INSERT INTO export_tokens (token_hash, entreprise_id, cree_par, chemin_fichier, expire_le)
             VALUES (?, ?, ?, ?, ?)',
            [$tokenHash, $this->entreprise(), $creePar, $cheminRelatif, $expireLe]
        );
    }

    /** @return array<string, mixed>|null */
    public function consommerExportToken(string $tokenHash): ?array
    {
        $row = $this->fetchOne(
            'SELECT * FROM export_tokens
             WHERE token_hash = ? AND entreprise_id = ? AND utilise_le IS NULL AND expire_le >= NOW()
             LIMIT 1',
            [$tokenHash, $this->entreprise()]
        );
        if ($row === null) {
            return null;
        }
        $this->run(
            'UPDATE export_tokens SET utilise_le = NOW() WHERE token_hash = ? AND utilise_le IS NULL',
            [$tokenHash]
        );

        return $row;
    }

    public function rappelDejaEnvoye(string $type, string $dateYmd): bool
    {
        return $this->fetchOne(
            'SELECT 1 FROM rappels_abonnement_envoyes WHERE entreprise_id = ? AND type = ? AND date_envoi = ? LIMIT 1',
            [$this->entreprise(), $type, $dateYmd]
        ) !== null;
    }

    public function enregistrerRappelEnvoye(string $type, string $dateYmd): void
    {
        $this->run(
            'INSERT IGNORE INTO rappels_abonnement_envoyes (id, entreprise_id, type, date_envoi) VALUES (?, ?, ?, ?)',
            [Repository::uuid(), $this->entreprise(), $type, $dateYmd]
        );
    }

    /** @return array<string, mixed>|null */
    public static function findEntrepriseParStripe(\PDO $pdo, ?string $customerId, ?string $subscriptionId): ?array
    {
        if ($subscriptionId !== null && $subscriptionId !== '') {
            $st = $pdo->prepare('SELECT * FROM entreprises WHERE stripe_subscription_id = ? LIMIT 1');
            $st->execute([$subscriptionId]);
            $r = $st->fetch(\PDO::FETCH_ASSOC);
            if ($r !== false) {
                return $r;
            }
        }
        if ($customerId !== null && $customerId !== '') {
            $st = $pdo->prepare('SELECT * FROM entreprises WHERE stripe_customer_id = ? LIMIT 1');
            $st->execute([$customerId]);
            $r = $st->fetch(\PDO::FETCH_ASSOC);
            if ($r !== false) {
                return $r;
            }
        }

        return null;
    }

    /**
     * Enregistre l'événement Stripe de façon idempotente.
     * Retourne false uniquement si l'événement a déjà été traité AVEC SUCCÈS (traite_le IS NOT NULL AND erreur IS NULL).
     * Un événement précédemment en erreur est réinitialisé et retraité lors du retry de Stripe.
     */
    public static function enregistrerEvenementStripe(\PDO $pdo, string $eventId, string $type): bool
    {
        $st = $pdo->prepare('SELECT traite_le, erreur FROM stripe_evenements WHERE id = ? LIMIT 1');
        $st->execute([$eventId]);
        $existant = $st->fetch(\PDO::FETCH_ASSOC);
        if ($existant !== false) {
            if ($existant['traite_le'] !== null && $existant['erreur'] === null) {
                return false;
            }
            $upd = $pdo->prepare('UPDATE stripe_evenements SET traite_le = NULL, erreur = NULL WHERE id = ?');
            $upd->execute([$eventId]);

            return true;
        }
        $ins = $pdo->prepare('INSERT IGNORE INTO stripe_evenements (id, type) VALUES (?, ?)');
        $ins->execute([$eventId, $type]);

        return $ins->rowCount() > 0;
    }

    public static function marquerEvenementStripeTraite(\PDO $pdo, string $eventId, ?string $erreur = null): void
    {
        $st = $pdo->prepare('UPDATE stripe_evenements SET traite_le = NOW(), erreur = ? WHERE id = ?');
        $st->execute([$erreur !== null ? mb_substr($erreur, 0, 500, 'UTF-8') : null, $eventId]);
    }
}
