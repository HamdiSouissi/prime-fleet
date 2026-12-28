<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Repositories\PushRepository;
use PrimeFleet\Support\Database;

/**
 * Notifications sur l'écran du téléphone ou de l'ordinateur (021).
 * Mêmes événements que le centre de notifications des gestionnaires et que les e-mails des conducteurs, mêmes interrupteurs.
 * Un échec d'envoi n'interrompt jamais l'action en cours.
 */
final class NotificationsPushService
{
    /** Une notification plus ancienne n'est plus envoyée : elle attend dans le centre. */
    private const HEURES = 24;
    private const MAX_PAR_PERSONNE = 5;

    /** Prévient les gestionnaires de ce qui vient d'arriver, une fois la réponse partie. */
    public static function apresReponse(string $entrepriseId): void
    {
        if (WebPushService::depuisConfig() === null) {
            return;
        }
        register_shutdown_function(static function () use ($entrepriseId): void {
            if (function_exists('fastcgi_finish_request')) {
                fastcgi_finish_request();
            }
            self::prevenirGestionnaires(Database::get(\PrimeFleet\Config::all()), $entrepriseId);
        });
    }

    /** Crée les notifications manquantes des gestionnaires et les envoie à leurs appareils. */
    public static function prevenirGestionnaires(\PDO $pdo, string $entrepriseId): void
    {
        if (WebPushService::depuisConfig() === null || !self::entrepriseActive($pdo, $entrepriseId)) {
            return;
        }
        try {
            $parPersonne = [];
            $limite = date('Y-m-d H:i:s', time() - self::HEURES * 3600);
            foreach ((new NotificationsService($pdo, $entrepriseId))->synchroniser() as $n) {
                if ((string) $n['notification']['survenuLe'] >= $limite) {
                    $parPersonne[$n['utilisateurId']][] = self::composer($n['notification']);
                }
            }
            foreach ($parPersonne as $id => $messages) {
                usort($messages, static fn (array $a, array $b): int => $b['urgent'] <=> $a['urgent']);
                self::envoyer($pdo, $entrepriseId, (string) $id, array_slice($messages, 0, self::MAX_PAR_PERSONNE));
            }
        } catch (\Throwable $e) {
            error_log('[push] ' . $e->getMessage());
        }
    }

    /** Prévient un conducteur, avec le même objet que l'e-mail. */
    public static function prevenir(\PDO $pdo, string $entrepriseId, string $utilisateurId, string $titre, string $texte): void
    {
        if (!self::entrepriseActive($pdo, $entrepriseId)) {
            return;
        }
        self::envoyer($pdo, $entrepriseId, $utilisateurId, [['titre' => $titre, 'texte' => $texte, 'groupe' => null, 'nom' => null, 'urgent' => false]]);
    }

    private static function entrepriseActive(\PDO $pdo, string $entrepriseId): bool
    {
        $st = $pdo->prepare("SELECT 1 FROM entreprises WHERE id = ? AND statut = 'active' AND supprimee_le IS NULL LIMIT 1");
        $st->execute([$entrepriseId]);

        return $st->fetchColumn() !== false;
    }

    /** @param list<array<string, mixed>> $messages */
    private static function envoyer(\PDO $pdo, string $entrepriseId, string $utilisateurId, array $messages): void
    {
        $service = WebPushService::depuisConfig();
        if ($service === null || $utilisateurId === '') {
            return;
        }
        try {
            $repo = new PushRepository($pdo, $entrepriseId);
            $envois = [];
            foreach ($repo->appareils($utilisateurId) as $a) {
                foreach ($messages as $m) {
                    $m['titre'] = mb_substr((string) $m['titre'], 0, 120, 'UTF-8');
                    $m['texte'] = mb_substr((string) $m['texte'], 0, 300, 'UTF-8');
                    $envois[] = [
                        'id' => (string) $a['id'], 'adresse' => (string) $a['adresse'], 'cle_p256dh' => (string) $a['cle_p256dh'], 'cle_auth' => (string) $a['cle_auth'],
                        'message' => json_encode($m, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 'urgent' => (bool) $m['urgent'],
                    ];
                }
            }
            foreach (array_unique($envois === [] ? [] : $service->envoyer($envois)) as $id) {
                $repo->oublier($id);
            }
        } catch (\Throwable $e) {
            error_log('[push] ' . $e->getMessage());
        }
    }

    /** Titre et texte de l'écran verrouillé, à partir d'une notification du centre. @param array<string, mixed> $n @return array<string, mixed> */
    private static function composer(array $n): array
    {
        $d = is_array($n['donnees'] ?? null) ? $n['donnees'] : [];
        $titre = (string) $n['titre'];
        $texte = (string) ($n['texte'] ?? '');
        if ($n['type'] === 'facture') {
            $titre = 'Facture à vérifier';
            $texte = ($d['nom'] ?? '') . "\u{a0}: " . implode(', ', array_filter([$d['fournisseur'] ?? null, $d['montant'] ?? null])) . '.';
        } elseif ($n['type'] === 'echeance' && $n['urgent'] && ($d['categorie'] ?? '') === 'controle_technique') {
            $texte = 'Le ' . explode(',', $texte)[0] . ' ne doit plus circuler. Prenez rendez-vous.';
        }

        return [
            'titre' => $titre, 'texte' => $texte, 'urgent' => (bool) $n['urgent'],
            // Les kilométrages se regroupent sur l'appareil : « 3 kilométrages saisis ».
            'groupe' => $n['type'] === 'releve' ? 'releve' : null, 'nom' => $d['nom'] ?? null,
        ];
    }
}
