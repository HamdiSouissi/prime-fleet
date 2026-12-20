<?php
declare(strict_types=1);

namespace PrimeFleet\Services;

use PrimeFleet\Config;
use PrimeFleet\Repositories\AbonnementsRepository;
use PrimeFleet\Repositories\AmendesRepository;
use PrimeFleet\Repositories\DepensesRepository;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\SinistresRepository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Services\Stripe\StripeClient;

/**
 * Cycle de vie de l'abonnement : essai 14j, forfaits, TVA, dépassement, lecture seule,
 * export ZIP à usage unique et rappels e-mail.
 */
final class AbonnementService
{
    /** @var array<string, mixed> */
    private readonly array $cfg;

    public function __construct(private readonly \PDO $pdo)
    {
        $raw = Config::get('abonnement', []);
        $this->cfg = is_array($raw) ? $raw : [];
    }

    public function stripe(): StripeClient
    {
        $s = is_array($this->cfg['stripe'] ?? null) ? $this->cfg['stripe'] : [];

        return new StripeClient(
            (string) ($s['secret_key'] ?? ''),
            (int) ($s['timeout_secondes'] ?? 20)
        );
    }

    /** @return array<string, array<string, mixed>> */
    public function forfaits(): array
    {
        $defaut = [
            'flotte_5' => ['max_vehicules' => 5, 'prix_mensuel_ht_centimes' => 2900, 'prix_annuel_ht_centimes' => 29000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
            'flotte_15' => ['max_vehicules' => 15, 'prix_mensuel_ht_centimes' => 5900, 'prix_annuel_ht_centimes' => 59000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
            'flotte_30' => ['max_vehicules' => 30, 'prix_mensuel_ht_centimes' => 9900, 'prix_annuel_ht_centimes' => 99000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
        ];
        $f = $this->cfg['forfaits'] ?? null;

        return is_array($f) && $f !== [] ? $f : $defaut;
    }

    /**
     * Calcule l'état effectif d'abonnement d'une entreprise (sans écrire en base).
     *
     * @return array<string, mixed>
     */
    public function etat(string $entrepriseId): array
    {
        $repo = new AbonnementsRepository($this->pdo, $entrepriseId);
        $ent = $repo->getEntreprise();
        if ($ent === null) {
            return ['statut' => 'lecture_seule', 'lectureSeule' => true];
        }

        $now = new \DateTimeImmutable('now');
        $statut = (string) ($ent['abonnement_statut'] ?? 'essai');
        $essaiFin = !empty($ent['essai_jusquau']) ? new \DateTimeImmutable((string) $ent['essai_jusquau']) : null;
        $impayeDepuis = !empty($ent['impaye_depuis']) ? new \DateTimeImmutable((string) $ent['impaye_depuis']) : null;
        $graceJours = (int) ($this->cfg['grace_impaye_jours'] ?? 7);
        $conservationJours = (int) ($this->cfg['conservation_jours'] ?? 90);

        $joursEssaiRestants = null;
        if ($statut === 'essai' && $essaiFin !== null) {
            $diff = (int) $now->setTime(0, 0)->diff($essaiFin->setTime(0, 0))->format('%r%a');
            $joursEssaiRestants = max(0, $diff);
            if ($now > $essaiFin) {
                $statut = 'lecture_seule';
            }
        }

        $graceFin = null;
        if ($statut === 'impaye' && $impayeDepuis !== null) {
            $graceFin = $impayeDepuis->modify('+' . $graceJours . ' days');
            if ($now > $graceFin) {
                $statut = 'lecture_seule';
            }
        }

        $lectureSeule = in_array($statut, ['lecture_seule', 'resilie'], true);
        $forfaits = $this->forfaits();
        $codeForfait = isset($ent['forfait']) && is_string($ent['forfait']) && isset($forfaits[$ent['forfait']])
            ? $ent['forfait']
            : null;
        $maxVehicules = $statut === 'essai'
            ? (int) ($this->cfg['essai_max_vehicules'] ?? 30)
            : ($codeForfait !== null ? (int) $forfaits[$codeForfait]['max_vehicules'] : 0);

        $nbVehicules = (new VehiculesRepository($this->pdo, $entrepriseId))->countActive();

        // Forfait conseillé selon la flotte actuelle.
        $conseille = 'flotte_5';
        foreach ($forfaits as $code => $f) {
            if ($nbVehicules <= (int) $f['max_vehicules']) {
                $conseille = $code;
                break;
            }
            $conseille = $code;
        }

        $tauxTva = $this->tauxTvaPourcent((string) ($ent['pays'] ?? 'FR'), $ent['numero_tva'] !== null ? (string) $ent['numero_tva'] : null);
        $suppressionPrevue = $ent['suppression_prevue_le'] !== null
            ? (string) $ent['suppression_prevue_le']
            : ($lectureSeule ? $now->modify('+' . $conservationJours . ' days')->format('Y-m-d') : null);

        return [
            'statut' => $statut,
            'lectureSeule' => $lectureSeule,
            'forfait' => $codeForfait,
            'periodicite' => (string) ($ent['periodicite'] ?? 'mensuel'),
            'essaiJusquau' => $ent['essai_jusquau'] !== null ? (string) $ent['essai_jusquau'] : null,
            'joursEssaiRestants' => $joursEssaiRestants,
            'periodePayeeFin' => $ent['periode_payee_fin'] !== null ? (string) $ent['periode_payee_fin'] : null,
            'resiliationPour' => $ent['resiliation_pour'] !== null ? (string) $ent['resiliation_pour'] : null,
            'impayeDepuis' => $ent['impaye_depuis'] !== null ? (string) $ent['impaye_depuis'] : null,
            'graceJusquau' => $graceFin?->format('Y-m-d'),
            'suppressionPrevueLe' => $suppressionPrevue,
            'vehiculesActifs' => $nbVehicules,
            'maxVehicules' => $maxVehicules,
            'forfaitConseille' => $conseille,
            'tauxTvaPourcent' => $tauxTva,
            'autoliquidation' => $tauxTva === 0 && strtoupper((string) ($ent['pays'] ?? 'FR')) !== 'FR',
            'stripeConfigure' => $this->stripe()->estConfigure(),
            'contactSurDevis' => (string) ($this->cfg['contact_sur_devis'] ?? 'contact@primevisionsolutions.fr'),
            'urlCgu' => (string) ($this->cfg['url_cgu'] ?? ''),
            'urlConfidentialite' => (string) ($this->cfg['url_confidentialite'] ?? ''),
        ];
    }

    public static function estEnLectureSeule(\PDO $pdo, string $entrepriseId): bool
    {
        return (bool) (new self($pdo))->etat($entrepriseId)['lectureSeule'];
    }

    /**
     * Vérifie si l'entreprise peut ajouter ou restaurer un véhicule.
     * Retourne null si autorisé, sinon les informations de dépassement (C7).
     *
     * @return array<string, mixed>|null
     */
    public function verifierCapaciteVehicule(string $entrepriseId): ?array
    {
        $etat = $this->etat($entrepriseId);
        $nb = (int) $etat['vehiculesActifs'];
        $max = (int) $etat['maxVehicules'];
        if ($nb < $max) {
            return null;
        }

        $forfaits = $this->forfaits();
        $suivantCode = null;
        $suivant = null;
        foreach ($forfaits as $code => $f) {
            if ((int) $f['max_vehicules'] > $max) {
                $suivantCode = $code;
                $suivant = $f;
                break;
            }
        }

        $periodicite = (string) ($etat['periodicite'] ?? 'mensuel');
        $prixHt = $suivant !== null
            ? (int) ($periodicite === 'annuel' ? $suivant['prix_annuel_ht_centimes'] : $suivant['prix_mensuel_ht_centimes'])
            : null;
        $tva = (int) $etat['tauxTvaPourcent'];
        $prixTtc = $prixHt !== null ? (int) round($prixHt * (100 + $tva) / 100) : null;

        return [
            'vehiculesActifs' => $nb,
            'maxActuel' => $max,
            'forfaitActuel' => $etat['forfait'],
            'forfaitSuivant' => $suivantCode,
            'maxSuivant' => $suivant !== null ? (int) $suivant['max_vehicules'] : null,
            'periodicite' => $periodicite,
            'prixHtCentimes' => $prixHt,
            'prixTtcCentimes' => $prixTtc,
            'surDevis' => $suivant === null,
            'contactSurDevis' => $etat['contactSurDevis'],
        ];
    }

    public function tauxTvaPourcent(string $pays, ?string $numeroTva): int
    {
        $p = strtoupper(trim($pays));
        if ($p !== 'FR' && $numeroTva !== null && preg_match('/^[A-Z]{2}[A-Z0-9]{8,14}$/', strtoupper(preg_replace('/\s+/', '', $numeroTva) ?? '')) === 1) {
            return 0; // Autoliquidation intracommunautaire B2B UE hors France.
        }

        return (int) ($this->cfg['tva_fr_pourcent'] ?? 20);
    }

    public function trouverForfaitParPriceId(string $priceId): ?array
    {
        foreach ($this->forfaits() as $code => $f) {
            if (($f['stripe_price_mensuel'] ?? '') === $priceId) {
                return ['forfait' => $code, 'periodicite' => 'mensuel'];
            }
            if (($f['stripe_price_annuel'] ?? '') === $priceId) {
                return ['forfait' => $code, 'periodicite' => 'annuel'];
            }
        }

        return null;
    }

    /**
     * Génère un ZIP complet des données et documents de l'entreprise et retourne le jeton à usage unique.
     */
    public function genererExportZip(string $entrepriseId, ?string $acteurId): string
    {
        $exportDir = dirname(__DIR__, 2) . '/storage/exports';
        if (!is_dir($exportDir)) {
            mkdir($exportDir, 0750, true);
        }

        $nomFichier = 'export-' . $entrepriseId . '-' . date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.zip';
        $cheminAbsolu = $exportDir . '/' . $nomFichier;

        $zip = new \ZipArchive();
        if ($zip->open($cheminAbsolu, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== true) {
            throw new \RuntimeException('Impossible de créer l’archive d’export.');
        }

        $json = static fn (mixed $v): string => (string) json_encode($v, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

        $aboRepo = new AbonnementsRepository($this->pdo, $entrepriseId);
        $zip->addFromString('entreprise.json', $json($aboRepo->getEntreprise()));
        $zip->addFromString('vehicules.json', $json((new VehiculesRepository($this->pdo, $entrepriseId))->listFiltered()));
        $zip->addFromString('utilisateurs.json', $json((new UtilisateursRepository($this->pdo, $entrepriseId))->listAll()));
        $zip->addFromString('echeances.json', $json((new EcheancesRepository($this->pdo, $entrepriseId))->liste()));
        $zip->addFromString('depenses.json', $json((new DepensesRepository($this->pdo, $entrepriseId))->liste([])));
        $zip->addFromString('amendes.json', $json((new AmendesRepository($this->pdo, $entrepriseId))->list()));
        $zip->addFromString('sinistres.json', $json((new SinistresRepository($this->pdo, $entrepriseId))->list()));

        // Ajout des documents stockés de l'entreprise.
        $uploadsDir = dirname(__DIR__, 2) . '/storage/uploads/' . $entrepriseId;
        if (is_dir($uploadsDir)) {
            $iter = new \RecursiveIteratorIterator(
                new \RecursiveDirectoryIterator($uploadsDir, \FilesystemIterator::SKIP_DOTS)
            );
            foreach ($iter as $file) {
                if ($file->isFile()) {
                    $rel = substr($file->getPathname(), strlen($uploadsDir) + 1);
                    $zip->addFile($file->getPathname(), 'documents/' . str_replace('\\', '/', $rel));
                }
            }
        }
        $zip->close();

        $token = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $token);
        $expireLe = (new \DateTimeImmutable('+15 minutes'))->format('Y-m-d H:i:s');
        $aboRepo->creerExportToken($tokenHash, $acteurId, $nomFichier, $expireLe);

        return $token;
    }

    /**
     * Rappels d'essai (7j, 3j, 1j), passage en lecture seule et notification.
     *
     * @return array{envoyes: int, echecs: int}
     */
    public function traiterCycleEntreprise(string $entrepriseId, string $nomEntreprise, \DateTimeImmutable $maintenant, MailerService $mailer): array
    {
        $stats = ['envoyes' => 0, 'echecs' => 0];
        $repo = new AbonnementsRepository($this->pdo, $entrepriseId);
        $ent = $repo->getEntreprise();
        if ($ent === null) {
            return $stats;
        }

        $etat = $this->etat($entrepriseId);
        $aujourdhui = $maintenant->format('Y-m-d');
        $conservationJours = (int) ($this->cfg['conservation_jours'] ?? 90);

        // Bascule en base vers lecture_seule si essai ou délai de grâce expiré.
        if ($etat['lectureSeule'] && (string) $ent['abonnement_statut'] !== 'lecture_seule' && (string) $ent['abonnement_statut'] !== 'resilie') {
            $repo->updateEtatAbonnement([
                'abonnement_statut' => 'lecture_seule',
                'lecture_seule_le' => $maintenant->format('Y-m-d H:i:s'),
                'suppression_prevue_le' => $maintenant->modify('+' . $conservationJours . ' days')->format('Y-m-d'),
            ]);
            if (!$repo->rappelDejaEnvoye('lecture_seule', $aujourdhui)) {
                $ok = $this->envoyerEmailGestionnaires(
                    $entrepriseId,
                    $nomEntreprise,
                    'Votre espace Prime Fleet est passé en lecture seule',
                    'Votre période d’essai ou de régularisation est terminée. Vos données sont conservées ' . $conservationJours . ' jours et vous pouvez choisir un forfait ou exporter vos données à tout moment.',
                    $mailer
                );
                if ($ok) {
                    $repo->enregistrerRappelEnvoye('lecture_seule', $aujourdhui);
                    $stats['envoyes']++;
                }
            }

            return $stats;
        }

        // Rappels de fin d'essai à 7, 3 et 1 jour (C13).
        if ($etat['statut'] === 'essai' && $etat['joursEssaiRestants'] !== null) {
            $j = (int) $etat['joursEssaiRestants'];
            $type = match ($j) {
                7 => 'essai_7j',
                3 => 'essai_3j',
                1 => 'essai_1j',
                default => null,
            };
            if ($type !== null && !$repo->rappelDejaEnvoye($type, $aujourdhui)) {
                $sujet = $j === 1 ? 'Plus que 1 jour d’essai' : "Plus que {$j} jours d’essai";
                $corps = "Votre essai gratuit de Prime Fleet se termine dans {$j} jour" . ($j > 1 ? 's' : '')
                    . ". Choisissez un forfait pour que les rappels et les saisies de vos conducteurs continuent sans coupure. Sans forfait, l’espace passe en lecture seule et vos données sont gardées {$conservationJours} jours.";
                if ($this->envoyerEmailGestionnaires($entrepriseId, $nomEntreprise, $sujet, $corps, $mailer)) {
                    $repo->enregistrerRappelEnvoye($type, $aujourdhui);
                    $stats['envoyes']++;
                } else {
                    $stats['echecs']++;
                }
            }
        }

        return $stats;
    }

    private function envoyerEmailGestionnaires(
        string $entrepriseId,
        string $nomEntreprise,
        string $sujet,
        string $corps,
        MailerService $mailer
    ): bool {
        $st = $this->pdo->prepare(
            "SELECT email, prenom FROM utilisateurs WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1"
        );
        $st->execute([$entrepriseId]);
        $ok = false;
        $lien = rtrim((string) Config::get('app.url', 'http://localhost/prime-fleet/public/'), '/') . '/';
        foreach ($st->fetchAll(\PDO::FETCH_ASSOC) as $g) {
            if (empty($g['email'])) {
                continue;
            }
            $texte = "Bonjour {$g['prenom']},\n\n{$corps}\n\n{$lien}\n\n{$nomEntreprise} · Prime Fleet\n";
            $e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
            $html = '<!doctype html><html lang="fr"><body style="margin:0;padding:24px;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">'
                . '<div style="max-width:540px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:28px;border:1px solid #E5E5EA;">'
                . '<div style="font-size:13px;font-weight:600;color:#007AFF;margin-bottom:8px;">Prime Fleet</div>'
                . '<h1 style="margin:0 0 10px;font-size:20px;color:#1D1D1F;">' . $e($sujet) . '</h1>'
                . '<p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#3A3A3C;">' . $e($corps) . '</p>'
                . '<a href="' . $e($lien) . '" style="display:inline-block;background:#007AFF;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600;">Choisir mon forfait</a>'
                . '<p style="margin:24px 0 0;padding-top:14px;border-top:1px solid #E5E5EA;font-size:12px;color:#8E8E93;">' . $e($nomEntreprise) . ' · Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.</p>'
                . '</div></body></html>';
            if ($mailer->envoyer((string) $g['email'], $sujet, $texte, $html)) {
                $ok = true;
            }
        }

        return $ok;
    }
}
