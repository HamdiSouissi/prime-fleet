<?php
declare(strict_types=1);

use PrimeFleet\Config;
use PrimeFleet\Http\Request;
use PrimeFleet\Http\Response;
use PrimeFleet\Repositories\AffectationsRepository;
use PrimeFleet\Repositories\DocumentsRepository;
use PrimeFleet\Repositories\EcheancesRepository;
use PrimeFleet\Repositories\JournalAuditRepository;
use PrimeFleet\Repositories\QualificationsRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Repositories\VehiculesRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Security\Validator;
use PrimeFleet\Services\MailerService;
use PrimeFleet\Services\RappelsService;
use PrimeFleet\Support\Database;

/**
 * Routes API : échéances (véhicules et conducteurs), types d'échéances et réglages de rappels.
 * Inclus par public/api/index.php.
 */

$categoriesType = ['controle_technique', 'assurance', 'entretien', 'pneus', 'permis', 'equipements'];
$resultatsEcheance = ['favorable', 'contre_visite', 'defavorable'];

$formatType = static function (array $row): array {
    return [
        'id' => (string) $row['id'],
        'code' => $row['code'] !== null ? (string) $row['code'] : null,
        'categorie' => (string) $row['categorie'],
        'nom' => (string) $row['nom'],
        'description' => $row['description'] !== null ? (string) $row['description'] : null,
        'cible' => (string) $row['cible'],
        'frequenceMois' => $row['frequence_mois'] !== null ? (int) $row['frequence_mois'] : null,
        'frequenceKm' => $row['frequence_km'] !== null ? (int) $row['frequence_km'] : null,
        'actif' => (int) $row['actif'] === 1,
        'systeme' => (int) $row['systeme'] === 1,
        'ajoutePar' => (int) $row['systeme'] === 1 ? null : ($row['ajoute_par'] ?? null),
    ];
};

$formatEcheance = static function (array $row, DateTimeImmutable $aujourdhui): array {
    $calcul = EcheancesRepository::calculer($row, $aujourdhui);
    $vehicule = $row['vehicule_id'] !== null ? [
        'id' => (string) $row['vehicule_id'],
        'marque' => (string) $row['v_marque'],
        'modele' => (string) $row['v_modele'],
        'plaque' => (string) $row['v_plaque'],
        'kilometrage' => (int) $row['v_km'],
    ] : null;
    $conducteur = $row['c_id'] !== null ? [
        'id' => (string) $row['c_id'],
        'prenom' => (string) $row['c_prenom'],
        'nom' => (string) $row['c_nom'],
    ] : null;

    return [
        'id' => (string) $row['id'],
        'type' => [
            'id' => (string) $row['type_id'],
            'nom' => (string) $row['type_nom'],
            'categorie' => (string) $row['type_categorie'],
            'code' => $row['type_code'] !== null ? (string) $row['type_code'] : null,
        ],
        'titre' => $row['titre'] !== null ? (string) $row['titre'] : (string) $row['type_nom'],
        'cibleType' => (string) $row['cible_type'],
        'vehicule' => $vehicule,
        'conducteur' => $conducteur,
        'qualificationId' => $row['qualification_id'] !== null ? (string) $row['qualification_id'] : null,
        'mode' => (string) $row['mode'],
        'dateEcheance' => $row['date_echeance'] !== null ? (string) $row['date_echeance'] : null,
        'kmEcheance' => $row['km_echeance'] !== null ? (int) $row['km_echeance'] : null,
        'repetitionMois' => $row['repetition_mois'] !== null ? (int) $row['repetition_mois'] : null,
        'repetitionKm' => $row['repetition_km'] !== null ? (int) $row['repetition_km'] : null,
        'statut' => (string) $row['statut'],
        'urgence' => $calcul['urgence'],
        'jours' => $calcul['jours'],
        'kmRestants' => $calcul['kmRestants'],
        'dateEstimee' => $calcul['dateEstimee'],
        'rdv' => $row['rdv_le'] !== null ? [
            'le' => (string) $row['rdv_le'],
            'lieu' => $row['rdv_lieu'] !== null ? (string) $row['rdv_lieu'] : null,
            'note' => $row['rdv_note'] !== null ? (string) $row['rdv_note'] : null,
            'prevenirConducteur' => (int) $row['rdv_prevenir'] === 1,
        ] : null,
        'note' => $row['note'] !== null ? (string) $row['note'] : null,
        'faitLe' => $row['fait_le'] !== null ? (string) $row['fait_le'] : null,
        'faitKm' => $row['fait_km'] !== null ? (int) $row['fait_km'] : null,
        'faitLieu' => $row['fait_lieu'] !== null ? (string) $row['fait_lieu'] : null,
        'resultat' => $row['resultat'] !== null ? (string) $row['resultat'] : null,
        'dernierRappel' => ($row['dernier_rappel'] ?? null) !== null ? (string) $row['dernier_rappel'] : null,
    ];
};

/** Compteurs de la barre latérale et des indicateurs d'accueil (calculés sur toutes les échéances). */
$compteursEcheances = static function (array $formatees, DateTimeImmutable $aujourdhui): array {
    $parType = [];
    $retard = 0;
    $bientot = 0;
    $faitesMois = 0;
    $rdv = 0;
    $debutMois = $aujourdhui->format('Y-m-01');
    foreach ($formatees as $e) {
        if ($e['urgence'] === 'fait') {
            if ($e['faitLe'] !== null && $e['faitLe'] >= $debutMois) {
                $faitesMois++;
            }
            continue;
        }
        $parType[$e['type']['id']] = ($parType[$e['type']['id']] ?? 0) + 1;
        $retard += $e['urgence'] === 'retard' ? 1 : 0;
        $bientot += $e['urgence'] === 'bientot' ? 1 : 0;
        $rdv += $e['statut'] === 'rdv_pris' ? 1 : 0;
    }

    return ['parType' => $parType, 'retard' => $retard, 'bientot' => $bientot, 'faitesMois' => $faitesMois, 'rdvPris' => $rdv];
};

/** Vérifie qu'un justificatif appartient à la cible de l'échéance. */
$verifierJustificatif = static function (DocumentsRepository $docs, mixed $brut, array $echeance): ?string {
    if ($brut === null || $brut === '') {
        return null;
    }
    $id = Validator::uuid($brut, 'L’identifiant du justificatif');
    $doc = $docs->findById($id);
    $cibleId = (string) ($echeance['cible_type'] === 'vehicule' ? $echeance['vehicule_id'] : $echeance['conducteur_id']);
    if ($doc === null || (string) $doc['cible_type'] !== (string) $echeance['cible_type'] || (string) $doc['cible_id'] !== $cibleId) {
        throw new InvalidArgumentException('Le justificatif doit être un document du même véhicule ou conducteur.');
    }

    return $id;
};

$router->register('echeances.list', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance,
    $formatType,
    $compteursEcheances
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $aujourdhui = new DateTimeImmutable('today');

    $toutes = array_map(static fn (array $r): array => $formatEcheance($r, $aujourdhui), $repo->liste());
    $compteurs = $compteursEcheances($toutes, $aujourdhui);

    $filtreType = $request->query('type');
    $filtreVehicule = $request->query('vehicule_id');
    $filtreConducteur = $request->query('conducteur_id');
    $resultat = array_values(array_filter($toutes, static function (array $e) use ($filtreType, $filtreVehicule, $filtreConducteur): bool {
        if (is_string($filtreType) && $filtreType !== '' && $e['type']['id'] !== $filtreType) {
            return false;
        }
        if (is_string($filtreVehicule) && $filtreVehicule !== '' && ($e['vehicule']['id'] ?? '') !== $filtreVehicule) {
            return false;
        }
        if (is_string($filtreConducteur) && $filtreConducteur !== '' && ($e['conducteur']['id'] ?? '') !== $filtreConducteur) {
            return false;
        }

        return true;
    }));

    $vehicules = new VehiculesRepository($pdo, $entrepriseId);
    $comptes = $vehicules->counts();
    $conducteurs = (new UtilisateursRepository($pdo, $entrepriseId))->listAll();
    $nbConducteurs = count(array_filter(
        $conducteurs,
        static fn (array $u): bool => (string) $u['role'] === Roles::CONDUCTEUR && (int) $u['actif'] === 1
    ));
    $compteurs['enAtelier'] = $comptes['en_atelier'];
    $compteurs['vehicules'] = $comptes['tous'];
    $compteurs['conducteurs'] = $nbConducteurs;

    Response::success([
        'echeances' => $resultat,
        'types' => array_map($formatType, $repo->listTypes(true)),
        'compteurs' => $compteurs,
        'aujourdhui' => $aujourdhui->format('Y-m-d'),
    ]);
}, ['GET']);

$router->register('echeances.get', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $id = Validator::uuid($request->query('id'), 'L’identifiant de l’échéance');
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $row = $repo->find($id);
    if ($row === null) {
        Response::error('NOT_FOUND', 'Échéance introuvable.', 404);
    }
    $aujourdhui = new DateTimeImmutable('today');
    $echeance = $formatEcheance($row, $aujourdhui);

    $reglages = $repo->reglagesRappels();
    $envoyes = [];
    foreach ($repo->rappelsEnvoyes($id) as $r) {
        if ($r['statut'] === 'envoye') {
            $envoyes[(string) $r['palier'] . '|' . (string) $r['cle']] ??= (string) $r['envoye_le'];
        }
    }
    $rappels = [];
    if ($row['mode'] === 'date' && $row['date_echeance'] !== null) {
        $date = (string) $row['date_echeance'];
        foreach ($reglages['paliers'] as $p) {
            $cle = 'j' . $p;
            $envoye = $envoyes[$cle . '|' . $date] ?? null;
            $prevu = (new DateTimeImmutable($date))->modify('-' . $p . ' days')->format('Y-m-d');
            $rappels[] = [
                'palier' => $cle,
                'libelle' => $p . ' jours avant',
                'date' => $envoye !== null ? substr($envoye, 0, 10) : $prevu,
                'etat' => $envoye !== null ? 'envoye' : 'prevu',
            ];
        }
        $relances = array_filter(array_keys($envoyes), static fn (string $k): bool => str_starts_with($k, 'relance|') || str_starts_with($k, 'retard|'));
        if ($echeance['urgence'] === 'retard' || $relances !== []) {
            $rappels[] = [
                'palier' => 'relance',
                'libelle' => 'Relance chaque lundi',
                'date' => null,
                'etat' => $echeance['statut'] === 'rdv_pris' ? 'suspendu' : ($reglages['relanceLundi'] ? 'actif' : 'inactif'),
            ];
        }
        if ($echeance['rdv'] !== null && $reglages['veilleRdv']) {
            $veille = (new DateTimeImmutable(substr((string) $echeance['rdv']['le'], 0, 10)))->modify('-1 day')->format('Y-m-d');
            $envoyeVeille = $envoyes['veille|' . substr((string) $echeance['rdv']['le'], 0, 10)] ?? null;
            $rappels[] = [
                'palier' => 'veille',
                'libelle' => 'Veille du rendez-vous',
                'date' => $envoyeVeille !== null ? substr($envoyeVeille, 0, 10) : $veille,
                'etat' => $envoyeVeille !== null ? 'envoye' : 'prevu',
            ];
        }
    }

    $documents = new DocumentsRepository($pdo, $entrepriseId);
    $historique = array_map(static fn (array $e): array => [
        'id' => (string) $e['id'],
        'type' => (string) $e['type'],
        'dateAvant' => $e['date_avant'] !== null ? (string) $e['date_avant'] : null,
        'dateApres' => $e['date_apres'] !== null ? (string) $e['date_apres'] : null,
        'motif' => $e['motif'] !== null ? (string) $e['motif'] : null,
        'detail' => $e['detail'] !== null ? (string) $e['detail'] : null,
        'acteur' => $e['acteur_prenom'] !== null ? (string) $e['acteur_prenom'] : null,
        'documentId' => $e['document_id'] !== null ? (string) $e['document_id'] : null,
        'documentNom' => $e['document_nom'] !== null ? (string) $e['document_nom'] : null,
        'creeLe' => (string) $e['cree_le'],
    ], $repo->historique($id));

    $dernier = $repo->dernierFait((string) $row['type_id'], $row['vehicule_id'] !== null ? (string) $row['vehicule_id'] : null, $row['conducteur_id'] !== null ? (string) $row['conducteur_id'] : null, $id);
    $cibleType = (string) $row['cible_type'];
    $cibleId = (string) ($cibleType === 'vehicule' ? $row['vehicule_id'] : $row['conducteur_id']);
    $docs = array_map(static fn (array $d): array => [
        'id' => (string) $d['id'],
        'type' => (string) $d['type'],
        'nomAffiche' => (string) $d['nom_affiche'],
        'mime' => (string) $d['mime'],
        'taille' => (int) $d['taille'],
        'aMiniature' => !empty($d['a_miniature']),
        'creeLe' => (string) $d['cree_le'],
    ], array_slice($documents->listForCible($cibleType, $cibleId), 0, 6));

    Response::success([
        'echeance' => $echeance,
        'rappels' => $rappels,
        'historique' => $historique,
        'dernierFait' => $dernier !== null ? [
            'faitLe' => (string) $dernier['fait_le'],
            'lieu' => $dernier['fait_lieu'] !== null ? (string) $dernier['fait_lieu'] : null,
            'resultat' => $dernier['resultat'] !== null ? (string) $dernier['resultat'] : null,
        ] : null,
        'documents' => $docs,
    ]);
}, ['GET']);

$router->register('echeances.cible', static function (Request $request) use (&$sessionCourante, $formatEcheance): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $cibleType = Validator::enum($request->query('cible_type'), ['vehicule', 'conducteur'], 'La cible');
    $id = Validator::uuid($request->query('id'), 'L’identifiant');
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $aujourdhui = new DateTimeImmutable('today');

    // Cible d'une autre entreprise (ou inexistante) : 404, comme les autres actions.
    $cible = $cibleType === 'vehicule'
        ? (new VehiculesRepository($pdo, $entrepriseId))->findById($id)
        : (new UtilisateursRepository($pdo, $entrepriseId))->findById($id);
    if ($cible === null || ($cibleType === 'conducteur' && (string) $cible['role'] !== Roles::CONDUCTEUR)) {
        Response::error('NOT_FOUND', 'Véhicule ou conducteur introuvable.', 404);
    }

    $filtre = $cibleType === 'vehicule' ? ['vehicule' => $id] : ['conducteur' => $id];
    $lignes = array_map(static fn (array $r): array => $formatEcheance($r, $aujourdhui), $repo->liste($filtre));
    if ($cibleType === 'conducteur') {
        // Seules les échéances propres au conducteur (pas celles du véhicule qu'il conduit) figurent sur sa fiche.
        $lignes = array_values(array_filter($lignes, static fn (array $e): bool => $e['cibleType'] === 'conducteur'));
    }
    $historique = array_map(static fn (array $e): array => [
        'type' => (string) $e['type'],
        'titre' => $e['titre'] !== null ? (string) $e['titre'] : (string) $e['type_nom'],
        'dateAvant' => $e['date_avant'] !== null ? (string) $e['date_avant'] : null,
        'dateApres' => $e['date_apres'] !== null ? (string) $e['date_apres'] : null,
        'motif' => $e['motif'] !== null ? (string) $e['motif'] : null,
        'documentId' => $e['document_id'] !== null ? (string) $e['document_id'] : null,
        'documentNom' => $e['document_nom'] !== null ? (string) $e['document_nom'] : null,
        'creeLe' => (string) $e['cree_le'],
    ], $repo->historiqueCible($cibleType, $id));

    Response::success(['echeances' => $lignes, 'historique' => $historique]);
}, ['GET']);

$router->register('echeances.mine', static function () use (&$sessionCourante, $formatEcheance): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $conducteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $aujourdhui = new DateTimeImmutable('today');
    $lignes = array_map(static fn (array $r): array => $formatEcheance($r, $aujourdhui), $repo->listePourConducteur($conducteurId));

    Response::success(['echeances' => $lignes]);
}, ['GET']);

$router->register('echeances.create', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);

    $cibleType = Validator::enum($payload['cible_type'] ?? null, ['vehicule', 'conducteur'], 'La cible');
    if (($payload['type_id'] ?? '') === '') {
        throw new InvalidArgumentException('Choisissez un type d’échéance.');
    }
    $type = $repo->findType(Validator::uuid($payload['type_id'], 'Le type d’échéance'));
    if ($type === null || (int) $type['actif'] !== 1) {
        Response::error('NOT_FOUND', 'Type d’échéance introuvable ou désactivé.', 404);
    }
    if ((string) $type['cible'] !== $cibleType) {
        throw new InvalidArgumentException('Ce type d’échéance ne s’applique pas à cette cible.');
    }

    $data = ['type_id' => (string) $type['id'], 'cible_type' => $cibleType];
    if ($cibleType === 'vehicule') {
        $vehicule = (new VehiculesRepository($pdo, $entrepriseId))->findById(Validator::uuid($payload['vehicule_id'] ?? null, 'Le véhicule'));
        if ($vehicule === null || $vehicule['archive_le'] !== null) {
            Response::error('NOT_FOUND', 'Véhicule introuvable ou archivé.', 404);
        }
        $data['vehicule_id'] = (string) $vehicule['id'];
    } else {
        $conducteur = (new UtilisateursRepository($pdo, $entrepriseId))->findById(Validator::uuid($payload['conducteur_id'] ?? null, 'Le conducteur'));
        if ($conducteur === null || (string) $conducteur['role'] !== Roles::CONDUCTEUR || (int) $conducteur['actif'] !== 1) {
            Response::error('NOT_FOUND', 'Conducteur introuvable ou désactivé.', 404);
        }
        $data['conducteur_id'] = (string) $conducteur['id'];
    }

    $mode = Validator::enum($payload['mode'] ?? 'date', ['date', 'km'], 'Le mode d’échéance', 'mode');
    if ($mode === 'km' && $cibleType !== 'vehicule') {
        Validator::fail('Une échéance au kilométrage concerne un véhicule.', 'mode');
    }
    $data['mode'] = $mode;
    $dateMaxEcheance = (new DateTimeImmutable('today'))->modify('+10 years')->format('Y-m-d');
    if ($mode === 'date') {
        $dateEcheance = Validator::date($payload['date_echeance'] ?? null, 'La date d’échéance', 'date_echeance');
        if ($dateEcheance < '2000-01-01' || $dateEcheance > $dateMaxEcheance) {
            Validator::fail('Vérifiez la date de l’échéance.', 'date_echeance');
        }
        $data['date_echeance'] = $dateEcheance;
    } else {
        $data['km_echeance'] = Validator::kilometrage($payload['km_echeance'] ?? null, true, 'km_echeance');
    }
    $data['repetition_mois'] = array_key_exists('repetition_mois', $payload)
        ? Validator::optionalPositiveInt($payload['repetition_mois'], 'La répétition (mois)', 240, 'repetition_mois')
        : ($type['frequence_mois'] !== null ? (int) $type['frequence_mois'] : null);
    $data['repetition_km'] = array_key_exists('repetition_km', $payload)
        ? Validator::optionalPositiveInt($payload['repetition_km'], 'La répétition (km)', 1000000, 'repetition_km')
        : ($type['frequence_km'] !== null ? (int) $type['frequence_km'] : null);
    $data['note'] = Validator::optionalText($payload['note'] ?? null, 'La note', 200, 'note');
    $data['titre'] = Validator::optionalText($payload['titre'] ?? null, 'Le titre', 120, 'titre');

    $id = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $data, $request): string {
        $r = new EcheancesRepository($pdo, $entrepriseId);
        $id = $r->creer($data, $acteurId);
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'echeance_creation', 'echeance', $id, $request->ip());

        return $id;
    });

    Response::success(['echeance' => $formatEcheance($repo->find($id) ?? [], new DateTimeImmutable('today'))], 201);
});

/** Charge et verrouille une échéance ouverte, ou répond par une erreur. */
$chargerOuverte = static function (EcheancesRepository $repo, mixed $brutId): array {
    $id = Validator::uuid($brutId, 'L’identifiant de l’échéance');
    $row = $repo->findPourMiseAJour($id);
    if ($row === null) {
        return ['erreur' => ['NOT_FOUND', 'Échéance introuvable.', 404]];
    }
    if (!in_array((string) $row['statut'], ['a_faire', 'rdv_pris'], true)) {
        return ['erreur' => ['ECHEANCE_CLOSED', 'Cette échéance est déjà traitée.', 409]];
    }

    return ['row' => $row];
};

$router->register('echeances.rdv', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance,
    $chargerOuverte
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());
    $annuler = !empty($payload['annuler']);

    $rdv = null;
    if (!$annuler) {
        $date = Validator::date($payload['date'] ?? null, 'La date du rendez-vous', 'date');
        $heure = $payload['heure'] ?? '09:00';
        if (!is_string($heure) || preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $heure) !== 1) {
            Validator::fail('L’heure du rendez-vous doit être au format HH:MM.', 'heure');
        }
        if ($date < date('Y-m-d')) {
            Validator::fail('Le rendez-vous ne peut pas être dans le passé.', 'date');
        }
        $rdv = [
            'rdv_le' => $date . ' ' . $heure . ':00',
            'lieu' => Validator::optionalText($payload['lieu'] ?? null, 'Le lieu', 120, 'lieu'),
            'note' => Validator::optionalText($payload['note'] ?? null, 'La note', 200, 'note'),
            'prevenir' => !empty($payload['prevenir_conducteur']),
        ];
    }

    $erreur = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $payload, $rdv, $annuler, $chargerOuverte, $request): ?array {
        $repo = new EcheancesRepository($pdo, $entrepriseId);
        $res = $chargerOuverte($repo, $payload['id'] ?? null);
        if (isset($res['erreur'])) {
            return $res['erreur'];
        }
        $row = $res['row'];
        $id = (string) $row['id'];
        if ($annuler) {
            if ($row['rdv_le'] === null) {
                return ['NO_APPOINTMENT', 'Aucun rendez-vous à annuler.', 409];
            }
            $repo->annulerRdv($id);
            $repo->evenement($id, 'rdv_annule', $acteurId, null, null, null, 'Rendez-vous annulé');
        } else {
            $repo->enregistrerRdv($id, $rdv);
            $detail = substr((string) $rdv['rdv_le'], 0, 16) . ($rdv['lieu'] !== null ? ' · ' . $rdv['lieu'] : '');
            $repo->evenement($id, $row['rdv_le'] === null ? 'rdv' : 'rdv_modifie', $acteurId, null, null, null, $detail);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'echeance_rdv', 'echeance', $id, $request->ip());

        return null;
    });
    if ($erreur !== null) {
        Response::error($erreur[0], $erreur[1], $erreur[2], $erreur[3] ?? []);
    }

    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $row = $repo->find((string) Validator::uuid($payload['id'] ?? null)) ?? [];
    // E-mail immédiat au conducteur ; un échec d'envoi n'annule pas le rendez-vous.
    $prevenu = null;
    if ($rdv !== null && $rdv['prevenir']) {
        try {
            $prevenu = (new RappelsService($pdo, MailerService::depuisConfig()))->prevenirRendezVous($entrepriseId, $row);
        } catch (Throwable) {
            $prevenu = false;
        }
    }
    Response::success(['echeance' => $formatEcheance($row, new DateTimeImmutable('today')), 'conducteurPrevenu' => $prevenu]);
});

$router->register('echeances.done', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance,
    $chargerOuverte,
    $verifierJustificatif,
    $resultatsEcheance
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());

    $faitLe = Validator::optionalDate($payload['fait_le'] ?? null, 'La date de réalisation', 'fait_le') ?? date('Y-m-d');
    if ($faitLe > date('Y-m-d')) {
        Validator::fail('La date ne peut pas être dans le futur.', 'fait_le');
    }
    $faitKm = array_key_exists('fait_km', $payload) && $payload['fait_km'] !== null && $payload['fait_km'] !== ''
        ? Validator::kilometrage($payload['fait_km'], false, 'fait_km')
        : null;
    $lieu = Validator::optionalText($payload['lieu'] ?? null, 'Le lieu', 120, 'lieu');
    $resultat = ($payload['resultat'] ?? null) !== null && $payload['resultat'] !== ''
        ? Validator::enum($payload['resultat'], $resultatsEcheance, 'Le résultat', 'resultat')
        : null;
    $prochaineDate = Validator::optionalDate($payload['prochaine_date'] ?? null, 'La prochaine échéance', 'prochaine_date');
    $dateMaxEcheance = (new DateTimeImmutable('today'))->modify('+10 years')->format('Y-m-d');
    if ($prochaineDate !== null && ($prochaineDate < '2000-01-01' || $prochaineDate > $dateMaxEcheance)) {
        Validator::fail('Vérifiez la date de l’échéance.', 'prochaine_date');
    }
    $prochainKm = array_key_exists('prochain_km', $payload) && $payload['prochain_km'] !== null && $payload['prochain_km'] !== ''
        ? Validator::kilometrage($payload['prochain_km'], false, 'prochain_km')
        : null;

    $erreur = Repository::enTransaction($pdo, static function () use (
        $pdo, $entrepriseId, $acteurId, $payload, $faitLe, $faitKm, $lieu, $resultat, $prochaineDate, $prochainKm,
        $chargerOuverte, $verifierJustificatif, $request
    ): ?array {
        $repo = new EcheancesRepository($pdo, $entrepriseId);
        $res = $chargerOuverte($repo, $payload['id'] ?? null);
        if (isset($res['erreur'])) {
            return $res['erreur'];
        }
        $row = $res['row'];
        $id = (string) $row['id'];
        $documentId = $verifierJustificatif(new DocumentsRepository($pdo, $entrepriseId), $payload['document_id'] ?? null, $row);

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
                'type_id' => (string) $row['type_id'], 'cible_type' => (string) $row['cible_type'],
                'vehicule_id' => $row['vehicule_id'], 'conducteur_id' => $row['conducteur_id'], 'titre' => $row['titre'],
                'mode' => 'date', 'date_echeance' => $prochaineDate, 'repetition_mois' => $row['repetition_mois'],
                'repetition_km' => $row['repetition_km'], 'precedente_id' => $id,
            ], $acteurId);
        } elseif ((string) $row['mode'] === 'km' && $prochainKm !== null) {
            $repo->creer([
                'type_id' => (string) $row['type_id'], 'cible_type' => 'vehicule', 'vehicule_id' => $row['vehicule_id'],
                'titre' => $row['titre'], 'mode' => 'km', 'km_echeance' => $prochainKm,
                'repetition_mois' => $row['repetition_mois'], 'repetition_km' => $row['repetition_km'], 'precedente_id' => $id,
            ], $acteurId);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'echeance_fait', 'echeance', $id, $request->ip());

        return null;
    });
    if ($erreur !== null) {
        Response::error($erreur[0], $erreur[1], $erreur[2], $erreur[3] ?? []);
    }

    $repo = new EcheancesRepository($pdo, $entrepriseId);
    Response::success(['echeance' => $formatEcheance($repo->find(Validator::uuid($payload['id'] ?? null)) ?? [], new DateTimeImmutable('today'))]);
});

$router->register('echeances.postpone', static function (Request $request) use (
    &$sessionCourante,
    $formatEcheance,
    $chargerOuverte,
    $verifierJustificatif
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());
    $motif = Validator::text($payload['motif'] ?? null, 'Le motif', 300, 3, 'motif');
    $dateMaxEcheance = (new DateTimeImmutable('today'))->modify('+10 years')->format('Y-m-d');

    $erreur = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $payload, $motif, $dateMaxEcheance, $chargerOuverte, $verifierJustificatif, $request): ?array {
        $repo = new EcheancesRepository($pdo, $entrepriseId);
        $res = $chargerOuverte($repo, $payload['id'] ?? null);
        if (isset($res['erreur'])) {
            return $res['erreur'];
        }
        $row = $res['row'];
        $id = (string) $row['id'];
        $documentId = $verifierJustificatif(new DocumentsRepository($pdo, $entrepriseId), $payload['document_id'] ?? null, $row);

        if ((string) $row['mode'] === 'km') {
            $nouveauKm = (int) Validator::kilometrage($payload['nouveau_km'] ?? null, true, 'nouveau_km');
            $repo->reporter($id, null, $nouveauKm);
            $repo->evenement($id, 'report', $acteurId, null, null, $motif, ((int) $row['km_echeance']) . ' km → ' . $nouveauKm . ' km', $documentId);
        } else {
            $nouvelle = Validator::date($payload['nouvelle_date'] ?? null, 'La nouvelle date', 'nouvelle_date');
            if ($nouvelle < '2000-01-01' || $nouvelle > $dateMaxEcheance) {
                return ['INVALID_INPUT', 'Vérifiez la date de l’échéance.', 400, ['champ' => 'nouvelle_date']];
            }
            if ($nouvelle === (string) $row['date_echeance']) {
                return ['INVALID_INPUT', 'La nouvelle date est identique à la date actuelle.', 400, ['champ' => 'nouvelle_date']];
            }
            $repo->reporter($id, $nouvelle, null);
            $repo->evenement($id, 'report', $acteurId, (string) $row['date_echeance'], $nouvelle, $motif, null, $documentId);
        }
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'echeance_report', 'echeance', $id, $request->ip());

        return null;
    });
    if ($erreur !== null) {
        Response::error($erreur[0], $erreur[1], $erreur[2], $erreur[3] ?? []);
    }

    $repo = new EcheancesRepository($pdo, $entrepriseId);
    Response::success(['echeance' => $formatEcheance($repo->find(Validator::uuid($payload['id'] ?? null)) ?? [], new DateTimeImmutable('today'))]);
});

$router->register('echeances.cancel', static function (Request $request) use (&$sessionCourante, $chargerOuverte): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());

    $erreur = Repository::enTransaction($pdo, static function () use ($pdo, $entrepriseId, $acteurId, $payload, $chargerOuverte, $request): ?array {
        $repo = new EcheancesRepository($pdo, $entrepriseId);
        $res = $chargerOuverte($repo, $payload['id'] ?? null);
        if (isset($res['erreur'])) {
            return $res['erreur'];
        }
        $id = (string) $res['row']['id'];
        $repo->annuler($id);
        $repo->evenement($id, 'annulation', $acteurId);
        (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'echeance_annulation', 'echeance', $id, $request->ip());

        return null;
    });
    if ($erreur !== null) {
        Response::error($erreur[0], $erreur[1], $erreur[2], $erreur[3] ?? []);
    }

    Response::success(['id' => Validator::uuid($payload['id'] ?? null), 'annulee' => true]);
});

$router->register('echeances.types', static function () use (&$sessionCourante, $formatType): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $repo = new EcheancesRepository(Database::get(Config::all()), $entrepriseId);

    Response::success(['types' => array_map($formatType, $repo->listTypes())]);
}, ['GET']);

$router->register('echeances.type_save', static function (Request $request) use (
    &$sessionCourante,
    $formatType,
    $categoriesType
): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);

    $mois = Validator::optionalPositiveInt($payload['frequence_mois'] ?? null, 'La fréquence (mois)', 240);
    $km = Validator::optionalPositiveInt($payload['frequence_km'] ?? null, 'La fréquence (km)', 1000000);

    $idBrut = $payload['id'] ?? null;
    try {
        if ($idBrut === null || $idBrut === '') {
            $cible = Validator::enum($payload['cible'] ?? 'vehicule', ['vehicule', 'conducteur'], 'La cible');
            $id = $repo->creerType([
                'nom' => Validator::text($payload['nom'] ?? null, 'Le nom du type', 60, 2),
                'categorie' => Validator::enum($payload['categorie'] ?? 'equipements', $categoriesType, 'La catégorie'),
                'description' => Validator::optionalText($payload['description'] ?? null, 'La description', 200),
                'cible' => $cible,
                'frequence_mois' => $mois,
                'frequence_km' => $cible === 'vehicule' ? $km : null,
            ]);
        } else {
            $id = Validator::uuid($idBrut, 'Le type d’échéance');
            $type = $repo->findType($id);
            if ($type === null) {
                Response::error('NOT_FOUND', 'Type d’échéance introuvable.', 404);
            }
            $repo->modifierType($id, [
                'frequence_mois' => $mois,
                'frequence_km' => (string) $type['cible'] === 'vehicule' ? $km : null,
                'actif' => array_key_exists('actif', $payload) ? !empty($payload['actif']) : (int) $type['actif'] === 1,
                'nom' => (int) $type['systeme'] === 1 ? (string) $type['nom'] : Validator::text($payload['nom'] ?? $type['nom'], 'Le nom du type', 60, 2),
            ]);
        }
    } catch (PDOException $error) {
        if ($error->getCode() === '23000') {
            Response::error('TYPE_EXISTS', 'Un type d’échéance porte déjà ce nom.', 409);
        }
        throw $error;
    }
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'type_echeance_enregistrement', 'type_echeance', $id, $request->ip());

    Response::success(['type' => $formatType($repo->findType($id) ?? [])]);
});

// ------------------------------------------------------------------ rappels

$router->register('rappels.get', static function () use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $gestionnaires = array_values(array_filter(
        (new UtilisateursRepository($pdo, $entrepriseId))->listAll(),
        static fn (array $u): bool => (string) $u['role'] === Roles::GESTIONNAIRE && (int) $u['actif'] === 1
    ));
    $derniers = $pdo->prepare(
        "SELECT MAX(envoye_le) AS dernier, COUNT(*) AS n FROM rappels_envoyes
         WHERE entreprise_id = ? AND statut = 'envoye' AND DATE(envoye_le) = (
            SELECT DATE(MAX(envoye_le)) FROM rappels_envoyes WHERE entreprise_id = ? AND statut = 'envoye')"
    );
    $derniers->execute([$entrepriseId, $entrepriseId]);
    $dernier = $derniers->fetch(PDO::FETCH_ASSOC) ?: [];

    Response::success([
        'reglages' => $repo->reglagesRappels(),
        'gestionnaires' => array_map(static fn (array $u): string => (string) $u['prenom'], $gestionnaires),
        'dernierEnvoi' => ($dernier['dernier'] ?? null) !== null ? ['le' => (string) $dernier['dernier'], 'nombre' => (int) $dernier['n']] : null,
    ]);
}, ['GET']);

$router->register('rappels.save', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $payload = $request->json();
    $pdo = Database::get(Config::all());
    $repo = new EcheancesRepository($pdo, $entrepriseId);
    $actuels = $repo->reglagesRappels();

    $bool = static fn (string $cle, bool $defaut): bool => array_key_exists($cle, $payload) ? !empty($payload[$cle]) : $defaut;

    $paliers = $actuels['paliers'];
    if (array_key_exists('paliers', $payload)) {
        if (!is_array($payload['paliers']) || count($payload['paliers']) > 5) {
            throw new InvalidArgumentException('Indiquez de 0 à 5 délais de rappel.');
        }
        $paliers = [];
        foreach ($payload['paliers'] as $p) {
            $paliers[] = Validator::optionalPositiveInt($p, 'Un délai de rappel', 365) ?? throw new InvalidArgumentException('Un délai de rappel est invalide.');
        }
        $paliers = array_values(array_unique($paliers));
        rsort($paliers);
    }

    $heure = $payload['heure_envoi'] ?? $actuels['heureEnvoi'];
    if (!is_string($heure) || preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $heure) !== 1) {
        throw new InvalidArgumentException('L’heure d’envoi doit être au format HH:MM.');
    }
    $adresse = array_key_exists('adresse_supplementaire', $payload)
        ? (($payload['adresse_supplementaire'] === null || $payload['adresse_supplementaire'] === '') ? null : Validator::email($payload['adresse_supplementaire'], 'L’adresse e-mail', 190, 'adresse_supplementaire'))
        : $actuels['adresseSupplementaire'];

    $repo->enregistrerReglagesRappels([
        'actif' => $bool('actif', $actuels['actif']),
        'paliers' => $paliers,
        'heure_envoi' => $heure,
        'relance_lundi' => $bool('relance_lundi', $actuels['relanceLundi']),
        'veille_rdv' => $bool('veille_rdv', $actuels['veilleRdv']),
        'dest_gestionnaires' => $bool('dest_gestionnaires', $actuels['destGestionnaires']),
        'dest_conducteur' => $bool('dest_conducteur', $actuels['destConducteur']),
        'adresse_supplementaire' => $adresse,
        'notif_facture_conducteur' => $bool('notif_facture_conducteur', $actuels['notifFactureConducteur']),
        'notif_anomalie' => $bool('notif_anomalie', $actuels['notifAnomalie']),
        'notif_km_absent' => $bool('notif_km_absent', $actuels['notifKmAbsent']),
    ]);
    (new JournalAuditRepository($pdo, $entrepriseId))->enregistrer($acteurId, 'rappels_reglages', 'entreprise', $entrepriseId, $request->ip());

    Response::success(['reglages' => $repo->reglagesRappels()]);
});

$router->register('rappels.test', static function (Request $request) use (&$sessionCourante): void {
    $entrepriseId = (string) $sessionCourante['utilisateur']['entrepriseId'];
    $acteurId = (string) $sessionCourante['utilisateur']['id'];
    $pdo = Database::get(Config::all());
    $utilisateur = (new UtilisateursRepository($pdo, $entrepriseId))->findById($acteurId);
    if ($utilisateur === null) {
        Response::error('NOT_FOUND', 'Utilisateur introuvable.', 404);
    }
    $service = new RappelsService($pdo, MailerService::depuisConfig());
    $ok = $service->envoyerEssai($entrepriseId, (string) $utilisateur['email'], (string) $utilisateur['prenom']);
    if (!$ok) {
        Response::error('MAIL_FAILED', 'L’e-mail d’essai n’a pas pu être envoyé. Vérifiez la configuration de l’envoi des e-mails.', 502);
    }

    Response::success(['envoye' => true, 'destinataire' => (string) $utilisateur['email']]);
});
