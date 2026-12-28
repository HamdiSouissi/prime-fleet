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
            'flotte_5' => ['max_vehicules' => 5, 'prix_mensuel_ht_centimes' => 4900, 'prix_annuel_ht_centimes' => 49000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
            'flotte_15' => ['max_vehicules' => 15, 'prix_mensuel_ht_centimes' => 11900, 'prix_annuel_ht_centimes' => 119000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
            'flotte_30' => ['max_vehicules' => 30, 'prix_mensuel_ht_centimes' => 21900, 'prix_annuel_ht_centimes' => 219000, 'stripe_price_mensuel' => '', 'stripe_price_annuel' => ''],
        ];
        $f = $this->cfg['forfaits'] ?? null;

        return is_array($f) && $f !== [] ? $f : $defaut;
    }

    /** Message de refus si la flotte dépasse le forfait demandé, sinon null. */
    public function refusCapacite(string $entrepriseId, string $code): ?string
    {
        $forfait = $this->forfaits()[$code] ?? null;
        if ($forfait === null) {
            return 'Forfait inconnu.';
        }
        $max = (int) $forfait['max_vehicules'];
        $actifs = (int) ($this->etat($entrepriseId)['vehiculesActifs'] ?? 0);

        return $actifs > $max
            ? sprintf('Ce forfait couvre %d véhicules et vous en avez %d. Choisissez un forfait plus grand.', $max, $actifs)
            : null;
    }

    /** Vrai si l'entreprise a un virement non retiré en cours ou à venir. */
    public function aVirementActifOuAVenir(string $entrepriseId, ?\DateTimeImmutable $maintenant = null): bool
    {
        $maintenant ??= new \DateTimeImmutable('now', new \DateTimeZone('Europe/Paris'));
        $today = $maintenant->format('Y-m-d');
        $st = $this->pdo->prepare(
            'SELECT 1 FROM virements WHERE entreprise_id = ? AND retire_le IS NULL AND fin >= ? LIMIT 1'
        );
        $st->execute([$entrepriseId, $today]);

        return $st->fetchColumn() !== false;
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
            return ['statut' => 'lecture_seule', 'lectureSeule' => true, 'paiement' => 'aucun'];
        }

        $stVir = $this->pdo->prepare(
            'SELECT * FROM virements WHERE entreprise_id = ? AND retire_le IS NULL ORDER BY debut ASC'
        );
        $stVir->execute([$entrepriseId]);
        $virements = $stVir->fetchAll(\PDO::FETCH_ASSOC) ?: [];
        $nbVehicules = (new VehiculesRepository($this->pdo, $entrepriseId))->countActive();

        return $this->etatDepuisDonnees($ent, $nbVehicules, $virements);
    }

    /**
     * Même calcul que etat(), mais à partir de données déjà chargées (pour la liste sans N+1).
     *
     * Ordre sur les virements non retirés (dates incluses, heure de Paris) :
     *  1) un virement couvre aujourd'hui -> actif, paiement=virement ;
     *  2) sinon abonnement Stripe en cours -> règles actuelles, paiement=stripe ;
     *  3) sinon essai en cours -> règles actuelles, paiement=aucun ;
     *  4) sinon dernier virement fini -> impaye pendant grace_impaye_jours puis lecture_seule ;
     *  5) sinon règles actuelles.
     *
     * @param array<string, mixed> $ent
     * @param list<array<string, mixed>> $virementsNonRetires
     * @return array<string, mixed>
     */
    public function etatDepuisDonnees(array $ent, int $nbVehicules, array $virementsNonRetires, ?\DateTimeImmutable $maintenant = null): array
    {
        $tz = new \DateTimeZone('Europe/Paris');
        $now = $maintenant !== null ? $maintenant->setTimezone($tz) : new \DateTimeImmutable('now', $tz);
        $today = $now->format('Y-m-d');
        $statut = (string) ($ent['abonnement_statut'] ?? 'essai');
        $essaiFin = !empty($ent['essai_jusquau']) ? new \DateTimeImmutable((string) $ent['essai_jusquau'], $tz) : null;
        $impayeDepuis = !empty($ent['impaye_depuis']) ? new \DateTimeImmutable((string) $ent['impaye_depuis'], $tz) : null;
        $graceJours = (int) ($this->cfg['grace_impaye_jours'] ?? 7);
        $conservationJours = (int) ($this->cfg['conservation_jours'] ?? 90);
        $forfaits = $this->forfaits();

        // Filtrage de sécurité : virements non retirés triés par debut croissant.
        $virements = array_values(array_filter(
            $virementsNonRetires,
            static fn (array $v): bool => empty($v['retire_le'])
        ));
        usort($virements, static fn (array $a, array $b): int => strcmp((string) $a['debut'], (string) $b['debut']));

        $virementActif = null;
        foreach ($virements as $v) {
            if ((string) $v['debut'] <= $today && $today <= (string) $v['fin']) {
                $virementActif = $v;
                break;
            }
        }

        $dernierVirementFini = null;
        foreach ($virements as $v) {
            if ((string) $v['fin'] < $today) {
                $dernierVirementFini = $v;
            }
        }

        $stripeActif = !empty($ent['stripe_subscription_id']) && in_array($statut, ['actif', 'impaye'], true);
        $essaiEnCours = $statut === 'essai' && $essaiFin !== null && $now <= $essaiFin;

        $paiement = !empty($ent['stripe_subscription_id']) ? 'stripe' : 'aucun';
        $codeForfait = isset($ent['forfait']) && is_string($ent['forfait']) && ($ent['forfait'] === 'sur_mesure' || isset($forfaits[$ent['forfait']]))
            ? $ent['forfait']
            : null;
        $periodicite = (string) ($ent['periodicite'] ?? 'mensuel');
        $periodePayeeFin = $ent['periode_payee_fin'] !== null ? (string) $ent['periode_payee_fin'] : null;
        $maxVehicules = 0;
        $prixHtCentimes = null;
        $joursEssaiRestants = null;
        $graceFin = null;
        $suiteVirement = false;

        if ($virementActif !== null) {
            // 1) Virement couvrant aujourd'hui.
            $statut = 'actif';
            $paiement = 'virement';
            $codeForfait = (string) $virementActif['forfait'];
            $maxVehicules = (int) $virementActif['max_vehicules'];
            $periodicite = (string) $virementActif['periodicite'];
            $prixHtCentimes = (int) $virementActif['prix_ht_centimes'];
            $impayeDepuis = null;

            // Fin affichée = bout des périodes qui se suivent sans trou.
            $finChaine = (string) $virementActif['fin'];
            foreach ($virements as $v) {
                if ((string) $v['debut'] <= $finChaine) {
                    if ((string) $v['fin'] > $finChaine) {
                        $finChaine = (string) $v['fin'];
                        $suiteVirement = true;
                    }
                    continue;
                }
                $lendemain = (new \DateTimeImmutable($finChaine, $tz))->modify('+1 day')->format('Y-m-d');
                if ((string) $v['debut'] === $lendemain) {
                    $finChaine = (string) $v['fin'];
                    $suiteVirement = true;
                }
            }
            $periodePayeeFin = $finChaine;
        } elseif ($stripeActif) {
            // 2) Abonnement Stripe en cours.
            $paiement = 'stripe';
            if ($statut === 'impaye' && $impayeDepuis !== null) {
                $graceFin = $impayeDepuis->modify('+' . $graceJours . ' days');
                if ($now > $graceFin) {
                    $statut = 'lecture_seule';
                }
            }
            $maxVehicules = ($codeForfait !== null && isset($forfaits[$codeForfait])) ? (int) $forfaits[$codeForfait]['max_vehicules'] : 0;
            if ($codeForfait !== null && isset($forfaits[$codeForfait])) {
                $prixHtCentimes = (int) ($periodicite === 'annuel'
                    ? $forfaits[$codeForfait]['prix_annuel_ht_centimes']
                    : $forfaits[$codeForfait]['prix_mensuel_ht_centimes']);
            }
        } elseif ($essaiEnCours) {
            // 3) Essai en cours.
            $paiement = 'aucun';
            $diff = (int) $now->setTime(0, 0)->diff($essaiFin->setTime(0, 0))->format('%r%a');
            $joursEssaiRestants = max(0, $diff);
            $maxVehicules = (int) ($this->cfg['essai_max_vehicules'] ?? 30);
        } elseif ($dernierVirementFini !== null) {
            // 4) Dernier virement fini (et non retiré).
            $paiement = 'virement';
            $codeForfait = (string) $dernierVirementFini['forfait'];
            $maxVehicules = (int) $dernierVirementFini['max_vehicules'];
            $periodicite = (string) $dernierVirementFini['periodicite'];
            $prixHtCentimes = (int) $dernierVirementFini['prix_ht_centimes'];
            $periodePayeeFin = (string) $dernierVirementFini['fin'];
            // Un forfait retiré volontairement passe en lecture seule immédiatement (sans période de grâce).
            $retireVolontaire = ($ent['abonnement_statut'] ?? '') === 'lecture_seule'
                && !empty($ent['lecture_seule_le'])
                && empty($ent['impaye_depuis'])
                && substr((string) $ent['lecture_seule_le'], 0, 10) >= (string) $dernierVirementFini['fin'];
            if ($retireVolontaire) {
                $statut = 'lecture_seule';
                $impayeDepuis = null;
                $graceFin = null;
            } else {
                $lendemainFin = (new \DateTimeImmutable((string) $dernierVirementFini['fin'], $tz))->modify('+1 day');
                $impayeDepuis = $lendemainFin;
                $graceFin = $lendemainFin->modify('+' . ($graceJours - 1) . ' days');
                if ($now->setTime(0, 0) <= $graceFin->setTime(0, 0)) {
                    $statut = 'impaye';
                } else {
                    $statut = 'lecture_seule';
                }
            }
        } else {
            // 5) Règles actuelles.
            if ($statut === 'essai' && $essaiFin !== null) {
                $diff = (int) $now->setTime(0, 0)->diff($essaiFin->setTime(0, 0))->format('%r%a');
                $joursEssaiRestants = max(0, $diff);
                if ($now > $essaiFin) {
                    $statut = 'lecture_seule';
                }
            }
            if ($statut === 'impaye' && $impayeDepuis !== null) {
                $graceFin = $impayeDepuis->modify('+' . $graceJours . ' days');
                if ($now > $graceFin) {
                    $statut = 'lecture_seule';
                }
            }
            $maxVehicules = $statut === 'essai'
                ? (int) ($this->cfg['essai_max_vehicules'] ?? 30)
                : (($codeForfait !== null && isset($forfaits[$codeForfait])) ? (int) $forfaits[$codeForfait]['max_vehicules'] : 0);
        }

        $lectureSeule = in_array($statut, ['lecture_seule', 'resilie'], true);

        // Forfait conseillé selon la flotte actuelle.
        $conseille = 'flotte_5';
        foreach ($forfaits as $code => $f) {
            if ($nbVehicules <= (int) $f['max_vehicules']) {
                $conseille = $code;
                break;
            }
            $conseille = $code;
        }

        $tauxTva = $this->tauxTvaPourcent();
        $suppressionPrevue = $ent['suppression_prevue_le'] !== null
            ? (string) $ent['suppression_prevue_le']
            : ($lectureSeule ? $now->modify('+' . $conservationJours . ' days')->format('Y-m-d') : null);

        return [
            'statut' => $statut,
            'lectureSeule' => $lectureSeule,
            'paiement' => $paiement,
            'suiteVirement' => $suiteVirement,
            'forfait' => $codeForfait,
            'periodicite' => $periodicite,
            'prixHtCentimes' => $prixHtCentimes,
            'essaiJusquau' => $ent['essai_jusquau'] !== null ? (string) $ent['essai_jusquau'] : null,
            'joursEssaiRestants' => $joursEssaiRestants,
            'periodePayeeFin' => $periodePayeeFin,
            'resiliationPour' => $ent['resiliation_pour'] !== null ? (string) $ent['resiliation_pour'] : null,
            'impayeDepuis' => $impayeDepuis?->format('Y-m-d'),
            'graceJusquau' => $graceFin?->format('Y-m-d'),
            'suppressionPrevueLe' => $suppressionPrevue,
            'vehiculesActifs' => $nbVehicules,
            'maxVehicules' => $maxVehicules,
            'forfaitConseille' => $conseille,
            'tauxTvaPourcent' => $tauxTva,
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

    public function tauxTvaPourcent(): int
    {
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
        \PrimeFleet\Support\PurgeService::purgerExports($exportDir);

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
                $messageLs = ($etat['paiement'] ?? '') === 'virement'
                    ? 'Votre période payée par virement est terminée. Vos données sont conservées ' . $conservationJours . ' jours et vous pouvez exporter vos données ou nous contacter pour renouveler.'
                    : 'Votre période d’essai ou de régularisation est terminée. Vos données sont conservées ' . $conservationJours . ' jours et vous pouvez choisir un forfait ou exporter vos données à tout moment.';
                $ok = $this->envoyerEmailGestionnaires(
                    $entrepriseId,
                    $nomEntreprise,
                    'Votre espace Prime Fleet est passé en lecture seule',
                    ['titre' => 'Votre espace Prime Fleet est passé en lecture seule', 'message' => $messageLs],
                    $mailer
                );
                if ($ok) {
                    $repo->enregistrerRappelEnvoye('lecture_seule', $aujourdhui);
                    $stats['envoyes']++;
                }
            }

            return $stats;
        }

        // Relances automatiques de virement à partir de 8 h (heure locale de l'entreprise).
        if (($etat['paiement'] ?? '') === 'virement' && !empty($etat['periodePayeeFin']) && (int) $maintenant->format('G') >= 8) {
            $finStr = substr((string) $etat['periodePayeeFin'], 0, 10);
            $finDate = \DateTimeImmutable::createFromFormat('Y-m-d', $finStr, $maintenant->getTimezone());
            if ($finDate !== false) {
                $jours = (int) $maintenant->setTime(0, 0)->diff($finDate->setTime(0, 0))->format('%r%a');
                $typeVir = match ($jours) {
                    30 => 'virement_30j',
                    15 => 'virement_15j',
                    3 => 'virement_3j',
                    -1 => 'virement_fini',
                    default => null,
                };
                if ($typeVir !== null && !$repo->rappelDejaEnvoye($typeVir, $aujourdhui)) {
                    $contact = (string) ($this->cfg['contact_sur_devis'] ?? 'contact@primevisionsolutions.fr');
                    $ht = (int) ($etat['prixHtCentimes'] ?? 0);
                    $tva = (int) ($etat['tauxTvaPourcent'] ?? 20);
                    $ttc = (int) round($ht * (100 + $tva) / 100);
                    $montantTxt = str_replace(',00', '', number_format($ttc / 100, 2, ',', ' '));
                    $dateFinTxt = ModeleEmail::dateLongue($finStr, false, false);

                    if ($typeVir === 'virement_fini') {
                        $sujet = 'Votre forfait Prime Fleet est fini';
                        $graceFinTxt = !empty($etat['graceJusquau']) ? ModeleEmail::dateLongue((string) $etat['graceJusquau'], false, false) : $dateFinTxt;
                        $msgEmail = ['titre' => $sujet, 'message' => "Sans virement avant le {$graceFinTxt}, votre espace passe en lecture seule. Vos données sont gardées."];
                    } else {
                        $sujet = "Votre forfait Prime Fleet finit le {$dateFinTxt}";
                        $msgEmail = ['titre' => $sujet, 'message' => "Pour continuer sans coupure, faites votre virement de {$montantTxt} € TTC avant cette date. Une question ? Écrivez à {$contact}."];
                    }

                    if ($this->envoyerEmailVirement($entrepriseId, $nomEntreprise, (string) ($ent['email_facturation'] ?? ''), $sujet, $msgEmail, $mailer)) {
                        $repo->enregistrerRappelEnvoye($typeVir, $aujourdhui);
                        $stats['envoyes']++;
                    } else {
                        $stats['echecs']++;
                    }
                }
            }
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
                $email = [
                    'titre' => "Votre essai se termine dans {$j} jour" . ($j > 1 ? 's' : ''),
                    'message' => 'Choisissez un forfait avant le ' . ModeleEmail::dateLongue((string) $etat['essaiJusquau'], false, false) . ' pour que les rappels et les saisies de vos conducteurs continuent sans coupure.',
                    'infos' => $this->bilanEssai($entrepriseId, $etat, $maintenant),
                    'note' => "Sans forfait, l’espace passe en lecture seule. Vos données sont gardées {$conservationJours} jours.",
                ];
                if ($this->envoyerEmailGestionnaires($entrepriseId, $nomEntreprise, $sujet, $email, $mailer)) {
                    $repo->enregistrerRappelEnvoye($type, $aujourdhui);
                    $stats['envoyes']++;
                } else {
                    $stats['echecs']++;
                }
            }
        }

        return $stats;
    }

    /**
     * Tableau de l'e-mail de fin d'essai (183).
     *
     * @param array<string, mixed> $etat
     * @return list<array{0: string, 1: string}>
     */
    private function bilanEssai(string $entrepriseId, array $etat, \DateTimeImmutable $maintenant): array
    {
        $compter = function (string $sql, array $params) use ($entrepriseId): int {
            $st = $this->pdo->prepare($sql);
            $st->execute([$entrepriseId, ...$params]);

            return (int) $st->fetchColumn();
        };
        $debut = $maintenant->format('Y-m-01 00:00:00');
        $conducteurs = $compter("SELECT COUNT(*) FROM utilisateurs WHERE entreprise_id = ? AND role = 'conducteur' AND actif = 1", []);
        $rappelees = $compter("SELECT COUNT(DISTINCT echeance_id) FROM rappels_envoyes WHERE entreprise_id = ? AND statut = 'envoye' AND envoye_le >= ?", [$debut]);
        $lues = $compter('SELECT COUNT(*) FROM factures WHERE entreprise_id = ? AND lecture_fin IS NOT NULL AND cree_le >= ?', [$debut]);
        $vehicules = (int) $etat['vehiculesActifs'];
        $forfait = $this->forfaits()[$etat['forfaitConseille']];
        $max = (int) $forfait['max_vehicules'];
        $s = static fn (int $n): string => $n > 1 ? 's' : '';

        return [
            ['Votre flotte', "{$vehicules}\u{a0}véhicule{$s($vehicules)} · {$conducteurs}\u{a0}conducteur{$s($conducteurs)}"],
            ['Forfait conseillé', $vehicules > $max
                ? 'Plus de ' . $max . "\u{a0}véhicules" . ' · sur devis'
                : 'Jusqu’à ' . $max . "\u{a0}véhicules" . ' · ' . str_replace(',00', '', number_format((int) $forfait['prix_mensuel_ht_centimes'] / 100, 2, ',', ' ')) . "\u{a0}€\u{a0}HT/mois"],
            ['Ce mois-ci', "{$rappelees}\u{a0}échéance{$s($rappelees)} rappelée{$s($rappelees)} · {$lues}\u{a0}facture{$s($lues)} lue{$s($lues)}"],
        ];
    }

    /**
     * E-mail de virement aux gestionnaires actifs et à email_facturation, sans doublon.
     *
     * @param array{titre: string, message: string, infos?: list<array{0: string, 1: string}>, note?: string} $email
     */
    public function envoyerEmailVirement(
        string $entrepriseId,
        string $nomEntreprise,
        string $emailFacturation,
        string $sujet,
        array $email,
        MailerService $mailer
    ): bool {
        $st = $this->pdo->prepare(
            "SELECT email FROM utilisateurs WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1"
        );
        $st->execute([$entrepriseId]);
        $destinataires = [];
        foreach ($st->fetchAll(\PDO::FETCH_COLUMN) as $adr) {
            $norm = mb_strtolower(trim((string) $adr), 'UTF-8');
            if ($norm !== '') {
                $destinataires[$norm] = trim((string) $adr);
            }
        }
        $factNorm = mb_strtolower(trim($emailFacturation), 'UTF-8');
        if ($factNorm !== '' && filter_var($factNorm, FILTER_VALIDATE_EMAIL) !== false) {
            $destinataires[$factNorm] = trim($emailFacturation);
        }
        if ($destinataires === []) {
            return false;
        }

        [$texte, $html] = ModeleEmail::composer($email + [
            'pied' => $nomEntreprise . '. Vous recevez cet e-mail pour le suivi de votre forfait Prime Fleet.',
        ]);
        $ok = false;
        foreach ($destinataires as $adresse) {
            if ($mailer->envoyer($adresse, $sujet, $texte, $html)) {
                $ok = true;
            }
        }

        return $ok;
    }

    /**
     * E-mail d'abonnement aux gestionnaires actifs : bouton « Choisir mon forfait » et pied communs.
     *
     * @param array{titre: string, message: string, infos?: list<array{0: string, 1: string}>, note?: string} $email
     */
    public function envoyerEmailGestionnaires(
        string $entrepriseId,
        string $nomEntreprise,
        string $sujet,
        array $email,
        MailerService $mailer,
        string $bouton = 'Choisir mon forfait'
    ): bool {
        $st = $this->pdo->prepare(
            "SELECT email FROM utilisateurs WHERE entreprise_id = ? AND role = 'gestionnaire' AND actif = 1"
        );
        $st->execute([$entrepriseId]);
        [$texte, $html] = ModeleEmail::composer($email + [
            'bouton' => ['texte' => $bouton, 'lien' => ModeleEmail::lien('abonnement')],
            'pied' => $nomEntreprise . '. Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.',
        ]);
        $ok = false;
        foreach ($st->fetchAll(\PDO::FETCH_COLUMN) as $adresse) {
            if (!empty($adresse) && $mailer->envoyer((string) $adresse, $sujet, $texte, $html)) {
                $ok = true;
            }
        }

        return $ok;
    }
}
