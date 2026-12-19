<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

$port = 8114;
$portIa = 8119;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$reponseIa = sys_get_temp_dir() . '/pf-faux-ollama-reponse-' . getmypid() . '.json';
$journalIa = sys_get_temp_dir() . '/pf-faux-ollama-journal-' . getmypid() . '.log';
@unlink($journalIa);
$envIa = ['PF_FAUX_OLLAMA_REPONSE' => $reponseIa, 'PF_FAUX_OLLAMA_JOURNAL' => $journalIa];
$ia = testServerStart($portIa, ['-t', 'tests/support', 'tests/support/faux-ollama.php'], $envIa, testProjectRoot());
$server = testServerStart($port, ['-t', 'public', '-d', 'upload_max_filesize=12M', '-d', 'post_max_size=14M'], [
    'PRIME_FLEET_CONFIG' => testConfigPath(), 'PF_TEST_IA_URL' => 'http://127.0.0.1:' . $portIa,
] + $envIa, testProjectRoot());
$fixtures = testCreateTempFixtureDir();

$iaRepond = static function (?array $lu, int $statut = 200) use ($reponseIa): void {
    file_put_contents($reponseIa, json_encode(['statut' => $statut, 'lu' => $lu]));
};
$lancerScript = static function () use ($envIa): string {
    $env = 'PRIME_FLEET_CONFIG=' . escapeshellarg(testConfigPath()) . ' PF_TEST_IA_URL=' . escapeshellarg('http://127.0.0.1:8119')
        . ' PF_FAUX_OLLAMA_REPONSE=' . escapeshellarg($envIa['PF_FAUX_OLLAMA_REPONSE']);

    return (string) shell_exec($env . ' php ' . escapeshellarg(testProjectRoot() . '/scripts/lecture-factures.php') . ' 2>&1');
};
$attendre = static function (callable $cond, int $secondes = 15): bool {
    for ($i = 0; $i < $secondes * 5; $i++) {
        if ($cond()) {
            return true;
        }
        usleep(200000);
    }

    return false;
};
$uploadFacture = static function (string $chemin, string $mime, array $auth, array $champs = []) use ($baseUrl): array {
    return testHttpMultipart($baseUrl, 'factures.upload', $champs, ['fichier' => ['path' => $chemin, 'mime' => $mime]], $auth);
};
$statutFacture = static function (string $id) use ($pdo): string {
    return (string) $pdo->query('SELECT statut FROM factures WHERE id = ' . $pdo->quote($id))->fetchColumn();
};

try {
    $mgr = testSignup($baseUrl, 'Flotte Couts', 'Hamdi', 'Test', 'couts.mgr@pftest.local', 'PasswordCouts2026');
    $auth = ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']];
    $entId = (string) $pdo->query('SELECT id FROM entreprises LIMIT 1')->fetchColumn();

    $v1 = testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Master', 'plaque' => 'AB-123-CD', 'kilometrage' => 10000], $auth);
    $veh = (string) ($v1['json']['data']['vehicule']['id'] ?? '');
    $v2 = testApi($baseUrl, 'vehicules.create', ['marque' => 'Ford', 'modele' => 'Transit', 'plaque' => 'EF-456-GH', 'kilometrage' => 20000], $auth);
    $veh2 = (string) ($v2['json']['data']['vehicule']['id'] ?? '');
    $c1 = testApi($baseUrl, 'equipe.create', ['prenom' => 'Karim', 'nom' => 'Benali', 'email' => 'karim@couts.test', 'role' => 'conducteur'], $auth);
    $condId = (string) ($c1['json']['data']['utilisateur']['id'] ?? '');
    $debutAff = date('Y-m-d', strtotime('-200 days'));
    $pdo->prepare('UPDATE vehicules SET date_km_initial = ?, km_initial = 10000, date_releve_km = ?, kilometrage = 10000 WHERE id = ?')
        ->execute([date('Y-m-d', strtotime('-300 days')), date('Y-m-d', strtotime('-300 days')), $veh]);
    $aff = testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $veh, 'conducteur_id' => $condId, 'debut' => $debutAff], $auth);
    check('Préparation : 2 véhicules, 1 conducteur affecté', $veh !== '' && $veh2 !== '' && $condId !== '' && in_array($aff['status'], [200, 201], true), json_encode($aff['json']));

    // ---------------------------------------------------------- dépenses
    $hier = date('Y-m-d', strtotime('-1 day'));
    $base = ['vehicule_id' => $veh, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 9492, 'fournisseur' => 'Total Énergies', 'litres' => 52.3, 'km' => 12000];
    $d0 = testApi($baseUrl, 'depenses.create', array_merge($base, ['montant_centimes' => 0]), $auth);
    check('Dépense à 0 € refusée (400)', $d0['status'] === 400);
    $dFutur = testApi($baseUrl, 'depenses.create', array_merge($base, ['date' => date('Y-m-d', strtotime('+3 days'))]), $auth);
    check('Dépense datée dans le futur refusée (400)', $dFutur['status'] === 400);
    $dFlotte = testApi($baseUrl, 'depenses.create', array_merge($base, ['vehicule_id' => null, 'flotte' => true]), $auth);
    check('Carburant « toute la flotte » refusé (400)', $dFlotte['status'] === 400);
    $dSansVeh = testApi($baseUrl, 'depenses.create', array_merge($base, ['vehicule_id' => null]), $auth);
    check('Dépense sans véhicule ni flotte refusée (400)', $dSansVeh['status'] === 400);
    $dFloat = testApi($baseUrl, 'depenses.create', array_merge($base, ['montant_centimes' => 12.5]), $auth);
    check('Montant non entier refusé (400)', $dFloat['status'] === 400);

    $d1 = testApi($baseUrl, 'depenses.create', $base, $auth);
    $dep1 = (string) ($d1['json']['data']['depense']['id'] ?? '');
    check('Dépense carburant créée (201) avec le conducteur affecté ce jour-là', $d1['status'] === 201
        && ($d1['json']['data']['depense']['conducteur']['prenom'] ?? '') === 'Karim'
        && ($d1['json']['data']['depense']['montantCentimes'] ?? 0) === 9492, json_encode($d1['json']));
    $d2 = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh, 'categorie' => 'reparations', 'date' => date('Y-m-d', strtotime('-10 days')), 'montant_centimes' => 51200, 'km' => 11500], $auth);
    $d3 = testApi($baseUrl, 'depenses.create', ['flotte' => true, 'categorie' => 'assurance', 'date' => date('Y-m-d', strtotime('-20 days')), 'montant_centimes' => 124000], $auth);
    $d4 = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh2, 'categorie' => 'entretien', 'date' => date('Y-m-d', strtotime('-5 days')), 'montant_centimes' => 18650], $auth);
    check('Dépenses réparations, assurance flotte et entretien créées', $d2['status'] === 201 && $d3['status'] === 201 && $d4['status'] === 201, json_encode([$d2['json'], $d3['json'], $d4['json']]));
    check('Assurance flotte : pas de véhicule', ($d3['json']['data']['depense']['flotte'] ?? false) === true && $d3['json']['data']['depense']['vehicule'] === null);

    $cat = testApi($baseUrl, 'categories.save', ['nom' => 'Péages et parking'], $auth);
    $catId = (string) ($cat['json']['data']['id'] ?? '');
    $catDup = testApi($baseUrl, 'categories.save', ['nom' => 'péages et parking'], $auth);
    $catRes = testApi($baseUrl, 'categories.save', ['nom' => 'Carburant'], $auth);
    check('Catégorie personnelle créée, doublon et nom réservé refusés', $cat['status'] === 201 && $catDup['status'] === 400 && $catRes['status'] === 400);
    $dPerso = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh, 'categorie' => 'autre', 'categorie_perso_id' => $catId, 'date' => $hier, 'montant_centimes' => 1250], $auth);
    $dPersoMauvaise = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh, 'categorie' => 'carburant', 'categorie_perso_id' => $catId, 'date' => $hier, 'montant_centimes' => 1250], $auth);
    check('Catégorie personnelle sous « Autre » seulement', $dPerso['status'] === 201 && $dPersoMauvaise['status'] === 400);

    $upd = testApi($baseUrl, 'depenses.update', array_merge($base, ['id' => $dep1, 'montant_centimes' => 9500]), $auth);
    check('Modification de dépense', $upd['status'] === 200 && ($upd['json']['data']['depense']['montantCentimes'] ?? 0) === 9500, json_encode($upd['json']));
    $upd = testApi($baseUrl, 'depenses.update', array_merge($base, ['id' => $dep1, 'montant_centimes' => 9492]), $auth);

    $liste = testApiGet($baseUrl, 'depenses.list', ['vehicule_id' => $veh], $auth);
    check('Liste des dépenses d’un véhicule (3 : carburant, réparations, perso)', $liste['status'] === 200 && count($liste['json']['data']['depenses'] ?? []) === 3, json_encode($liste['json']));

    // ------------------------------------------------------------ résumé
    $res = testApiGet($baseUrl, 'couts.resume', ['periode' => 'annee'], $auth);
    $data = $res['json']['data'] ?? [];
    $totalAttendu = 9492 + 51200 + 124000 + 18650 + 1250;
    check('Résumé annuel : total = somme des dépenses (centimes)', $res['status'] === 200 && ($data['totalCentimes'] ?? 0) === $totalAttendu, json_encode($data['totalCentimes'] ?? null));
    $pc = array_sum(array_column($data['categories'] ?? [], 'pourcent'));
    check('Résumé : 5 catégories dont les pourcentages font ≈ 100', count($data['categories'] ?? []) === 5 && $pc >= 99 && $pc <= 101, (string) $pc);
    check('Résumé : mois en cours présent avec son total', in_array(date('Y-m'), array_column($data['mois'] ?? [], 'mois'), true));
    $parVeh = [];
    foreach ($data['vehicules'] ?? [] as $v) {
        $parVeh[$v['plaque']] = $v;
    }
    $partFlotte = intdiv(124000, 2);
    check('Coût par véhicule : assurance de flotte répartie à parts égales', ($parVeh['AB-123-CD']['coutCentimes'] ?? 0) === 9492 + 51200 + 1250 + $partFlotte
        && ($parVeh['EF-456-GH']['coutCentimes'] ?? 0) === 18650 + $partFlotte, json_encode($parVeh));
    // Km parcourus Master : relevés 10000 (il y a 300 j) → 12000 (hier) = 2000 km sur l'année.
    check('Kilomètres parcourus d’après les relevés (Master 2000 km) et coût au km', ($parVeh['AB-123-CD']['km'] ?? 0) === 2000
        && abs(($parVeh['AB-123-CD']['coutKmCentimes'] ?? 0) - (($parVeh['AB-123-CD']['coutCentimes'] ?? 0) / 2000)) < 0.001, json_encode($parVeh['AB-123-CD'] ?? null));
    check('Véhicule sans relevés : coût au km inconnu (null), jamais 0', array_key_exists('coutKmCentimes', $parVeh['EF-456-GH'] ?? []) && $parVeh['EF-456-GH']['coutKmCentimes'] === null, json_encode($parVeh['EF-456-GH'] ?? null));
    check('« Le plus cher » = premier coût au km connu', ($data['plusCher']['plaque'] ?? '') === 'AB-123-CD');
    $parCond = $data['conducteurs'][0] ?? [];
    check('Par conducteur : Karim, coût de son véhicule pendant son affectation', ($parCond['prenom'] ?? '') === 'Karim' && ($parCond['coutCentimes'] ?? 0) === 9492 + 51200 + 1250, json_encode($data['conducteurs'] ?? null));
    $moisRes = testApiGet($baseUrl, 'couts.resume', ['periode' => 'mois'], $auth);
    check('Résumé du mois : se limite au mois courant', $moisRes['status'] === 200 && ($moisRes['json']['data']['periode']['periode'] ?? '') === 'mois');
    $periodeKo = testApiGet($baseUrl, 'couts.resume', ['periode' => 'siecle', 'annee' => 'abc'], $auth);
    check('Période invalide : repli sur l’année (pas d’erreur)', $periodeKo['status'] === 200 && ($periodeKo['json']['data']['periode']['periode'] ?? '') === 'annee');

    // ----------------------------------------------------------- factures
    $png = testMakePng($fixtures, 300, 400, 'ticket.png');
    $lu1 = ['fournisseur' => 'Total Énergies, Pantin', 'date' => $hier, 'montant_ttc' => 68.40, 'tva' => 11.40, 'categorie' => 'carburant', 'litres' => 37.58, 'kilometrage' => 12100, 'plaque' => 'ab123cd'];
    $iaRepond($lu1);
    $up = $uploadFacture($png, 'image/png', $auth);
    $fId = (string) ($up['json']['data']['facture']['id'] ?? '');
    check('Envoi d’une facture → 201, en lecture', $up['status'] === 201 && ($up['json']['data']['facture']['statut'] ?? '') === 'en_lecture', json_encode($up['json']));
    $ok = $attendre(static fn (): bool => $statutFacture($fId) === 'a_verifier');
    check('La lecture en arrière-plan passe la facture à « à vérifier »', $ok, $statutFacture($fId));
    $g = testApiGet($baseUrl, 'factures.get', ['id' => $fId], $auth);
    $fa = $g['json']['data']['facture'] ?? [];
    check('Champs lus : fournisseur, montant 68,40 €, TVA, litres, km', ($fa['fournisseur'] ?? '') === 'Total Énergies, Pantin' && ($fa['montantCentimes'] ?? 0) === 6840
        && ($fa['tvaCentimes'] ?? 0) === 1140 && ($fa['litres'] ?? 0) === 37.58 && ($fa['km'] ?? 0) === 12100 && ($fa['categorie'] ?? '') === 'carburant', json_encode($fa));
    check('Véhicule proposé d’après la plaque lue (AB-123-CD)', ($fa['vehicule']['plaque'] ?? '') === 'AB-123-CD' && ($fa['plaqueLue'] ?? '') === 'AB-123-CD');
    $appel = json_decode((string) (file($journalIa, FILE_IGNORE_NEW_LINES)[0] ?? '{}'), true);
    check('Appel à l’IA : modèle, image jointe, schéma JSON imposé, aucun autre service', ($appel['modele'] ?? '') === 'qwen3-vl:8b' && ($appel['avecImage'] ?? false) === true && ($appel['avecFormat'] ?? false) === true && ($appel['uri'] ?? '') === '/api/chat', json_encode($appel));
    $liste = testApiGet($baseUrl, 'factures.list', ['statut' => 'a_verifier'], $auth);
    check('Liste « à vérifier » : 1 facture, compteurs', ($liste['json']['data']['compteurs']['aVerifier'] ?? 0) === 1 && count($liste['json']['data']['factures'] ?? []) === 1);
    $fichier = testHttp($baseUrl, '/api/index.php?action=factures.fichier&id=' . $fId, null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Fichier de la facture servi (image/png, nosniff, no-store)', $fichier['status'] === 200 && str_contains((string) testHeader($fichier, 'Content-Type'), 'image/png')
        && testHeader($fichier, 'X-Content-Type-Options') === 'nosniff' && str_contains((string) testHeader($fichier, 'Cache-Control'), 'no-store'));

    $valSans = testApi($baseUrl, 'factures.valider', ['id' => $fId, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 6840], $auth);
    check('Valider sans véhicule refusé (400)', $valSans['status'] === 400);
    $val = testApi($baseUrl, 'factures.valider', ['id' => $fId, 'vehicule_id' => $veh, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 6850,
        'tva_centimes' => 1140, 'fournisseur' => 'Total Énergies, Pantin', 'litres' => 37.58, 'km' => 12100], $auth);
    check('Valider (avec correction du montant) crée la dépense et garde la photo', $val['status'] === 200 && ($val['json']['data']['depense']['montantCentimes'] ?? 0) === 6850
        && ($val['json']['data']['depense']['factureId'] ?? '') === $fId && $statutFacture($fId) === 'validee', json_encode($val['json']));
    $revalide = testApi($baseUrl, 'factures.valider', ['id' => $fId, 'vehicule_id' => $veh, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 6850], $auth);
    check('Valider deux fois → 409 (une seule dépense)', $revalide['status'] === 409
        && (int) $pdo->query('SELECT COUNT(*) FROM depenses WHERE facture_id = ' . $pdo->quote($fId))->fetchColumn() === 1);

    // Doublon : même fournisseur, date, montant que la dépense validée.
    $lu2 = array_merge($lu1, ['montant_ttc' => 68.50, 'plaque' => null]);
    $iaRepond($lu2);
    $up2 = $uploadFacture($png, 'image/png', $auth);
    $f2 = (string) ($up2['json']['data']['facture']['id'] ?? '');
    $attendre(static fn (): bool => $statutFacture($f2) === 'a_verifier');
    $g2 = testApiGet($baseUrl, 'factures.get', ['id' => $f2], $auth);
    check('Doublon repéré : même fournisseur, date et montant qu’une dépense validée', ($g2['json']['data']['facture']['doublon']['type'] ?? '') === 'depense'
        && ($g2['json']['data']['facture']['doublon']['montantCentimes'] ?? 0) === 6850, json_encode($g2['json']['data']['facture'] ?? null));
    check('Sans plaque lue ni conducteur : aucun véhicule proposé', array_key_exists('vehicule', $g2['json']['data']['facture'] ?? []) && $g2['json']['data']['facture']['vehicule'] === null, json_encode($g2['json']['data']['facture'] ?? null));
    $refus = testApi($baseUrl, 'factures.refuser', ['id' => $f2, 'motif' => 'doublon'], $auth);
    $refusMotif = testApi($baseUrl, 'factures.refuser', ['id' => $f2, 'motif' => 'nimporte'], $auth);
    check('Refus avec motif « doublon » ; motif inconnu refusé (400)', $refus['status'] === 200 && $statutFacture($f2) === 'refusee' && $refusMotif['status'] === 400);
    $refus2 = testApi($baseUrl, 'factures.refuser', ['id' => $f2, 'motif' => 'autre'], $auth);
    check('Refuser une facture déjà refusée → 409', $refus2['status'] === 409);
    $totalApresRefus = testApiGet($baseUrl, 'couts.resume', [], $auth)['json']['data']['totalCentimes'] ?? 0;
    check('Une facture refusée ne compte dans aucun coût', $totalApresRefus === $totalAttendu + 6850, (string) $totalApresRefus);

    // Illisible, puis relancer.
    $iaRepond(['fournisseur' => null, 'date' => null, 'montant_ttc' => null, 'tva' => null, 'categorie' => 'autre', 'litres' => null, 'kilometrage' => null, 'plaque' => null]);
    $up3 = $uploadFacture($png, 'image/png', $auth);
    $f3 = (string) ($up3['json']['data']['facture']['id'] ?? '');
    $ok3 = $attendre(static fn (): bool => $statutFacture($f3) === 'illisible');
    check('Rien de lisible → statut « illisible »', $ok3, $statutFacture($f3));
    $valIllisible = testApi($baseUrl, 'factures.valider', ['id' => $f3, 'vehicule_id' => $veh, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 100], $auth);
    check('Une facture illisible ne se valide pas directement (409)', $valIllisible['status'] === 409);
    $iaRepond($lu1 + []);
    $rel = testApi($baseUrl, 'factures.relancer', ['id' => $f3], $auth);
    $ok3b = $attendre(static fn (): bool => $statutFacture($f3) === 'a_verifier');
    check('Relancer la lecture d’une facture illisible', $rel['status'] === 200 && $ok3b, $statutFacture($f3));
    // « Saisir à la main » avec cette facture comme justificatif.
    $iaRepond($lu1);
    $main = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh2, 'categorie' => 'entretien', 'date' => $hier, 'montant_centimes' => 7000, 'facture_id' => $f3], $auth);
    check('Dépense saisie à la main avec la facture lue comme justificatif', $main['status'] === 201 && $statutFacture($f3) === 'validee', json_encode($main['json']));
    $joint2 = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh2, 'categorie' => 'entretien', 'date' => $hier, 'montant_centimes' => 7000, 'facture_id' => $f3], $auth);
    check('Un justificatif déjà utilisé ne se joint pas deux fois (400)', $joint2['status'] === 400);

    // IA indisponible : la facture reste en lecture, puis devient illisible après 3 essais.
    $iaRepond(null, 503);
    $up4 = $uploadFacture($png, 'image/png', $auth);
    $f4 = (string) ($up4['json']['data']['facture']['id'] ?? '');
    $attendre(static fn (): bool => (int) $pdo->query('SELECT lecture_essais FROM factures WHERE id = ' . $pdo->quote($f4))->fetchColumn() >= 1);
    check('IA indisponible : la facture reste « en lecture » (nouvel essai plus tard)', $statutFacture($f4) === 'en_lecture');
    for ($i = 0; $i < 3; $i++) {
        $pdo->exec("UPDATE factures SET lecture_debut = NOW() - INTERVAL 10 MINUTE WHERE id = " . $pdo->quote($f4));
        $lancerScript();
    }
    check('Après 3 essais sans réponse : « illisible », rien n’est perdu', $statutFacture($f4) === 'illisible', $statutFacture($f4));

    // Mode « lecture automatique » coupée.
    $save = testApi($baseUrl, 'lecture.save', ['lectureAuto' => false, 'vehiculePropose' => 'plaque'], $auth);
    $nbAppelsAvant = count(file($journalIa) ?: []);
    $up5 = $uploadFacture($png, 'image/png', $auth);
    $f5 = (string) ($up5['json']['data']['facture']['id'] ?? '');
    check('Lecture automatique coupée : la facture attend la saisie sans appeler l’IA', $save['status'] === 200 && ($up5['json']['data']['facture']['statut'] ?? '') === 'a_verifier'
        && count(file($journalIa) ?: []) === $nbAppelsAvant);
    $lec = testApiGet($baseUrl, 'lecture.get', [], $auth);
    check('Réglages de lecture relus', ($lec['json']['data']['lecture']['lectureAuto'] ?? true) === false && ($lec['json']['data']['lecture']['vehiculePropose'] ?? '') === 'plaque');
    testApi($baseUrl, 'lecture.save', ['lectureAuto' => true, 'vehiculePropose' => 'automatique'], $auth);
    $saveKo = testApi($baseUrl, 'lecture.save', ['vehiculePropose' => 'inconnu'], $auth);
    check('Réglage de véhicule proposé invalide refusé (400)', $saveKo['status'] === 400);

    // Justificatif seul (lire=0) + formats refusés.
    $pdf = testMakePdf($fixtures, 'garage.pdf');
    $upJ = $uploadFacture($pdf, 'application/pdf', $auth, ['lire' => '0']);
    check('Justificatif seul (sans lecture) accepté, statut « justificatif »', $upJ['status'] === 201 && ($upJ['json']['data']['facture']['statut'] ?? '') === 'justificatif');
    $piege = testMakeFakePdfPhp($fixtures);
    $upPiege = $uploadFacture($piege, 'application/pdf', $auth);
    $svg = testMakeSvgScript($fixtures);
    $upSvg = $uploadFacture($svg, 'image/svg+xml', $auth);
    $vide = testMakeEmptyFile($fixtures);
    $upVide = $uploadFacture($vide, 'application/pdf', $auth);
    check('Faux PDF (PHP), SVG et fichier vide refusés (400)', $upPiege['status'] === 400 && $upSvg['status'] === 400 && $upVide['status'] === 400);
    $upSansFichier = testHttpMultipart($baseUrl, 'factures.upload', ['lire' => '1'], [], $auth);
    check('Envoi sans fichier refusé (400)', $upSansFichier['status'] === 400);
    $upVehInconnu = $uploadFacture($png, 'image/png', $auth, ['vehicule_id' => '11111111-1111-4111-8111-111111111111']);
    check('Véhicule inconnu à l’envoi → 404', $upVehInconnu['status'] === 404);

    // PDF avec texte : l'IA reçoit le texte extrait (pdftotext), sans image.
    $iaRepond($lu1);
    $nbAvantPdf = count(file($journalIa) ?: []);
    $factureTexte = $uploadFacture($pdf, 'application/pdf', $auth);
    $fPdf = (string) ($factureTexte['json']['data']['facture']['id'] ?? '');
    $attendre(static fn (): bool => $statutFacture($fPdf) !== 'en_lecture');
    check('PDF : la lecture aboutit (texte extrait ou page convertie)', in_array($statutFacture($fPdf), ['a_verifier', 'illisible'], true), $statutFacture($fPdf));

    // ------------------------------------------------- liste, recherche
    $toutes = testApiGet($baseUrl, 'factures.list', [], $auth);
    $ids = array_column($toutes['json']['data']['factures'] ?? [], 'id');
    check('Toutes les factures : sans les justificatifs seuls', $toutes['status'] === 200 && !in_array($upJ['json']['data']['facture']['id'] ?? '', $ids, true) && in_array($fId, $ids, true));
    $rech = testApiGet($baseUrl, 'factures.list', ['q' => 'Total'], $auth);
    check('Recherche par fournisseur', count($rech['json']['data']['factures'] ?? []) >= 1);
    $rechInj = testApiGet($baseUrl, 'factures.list', ['q' => "' OR 1=1 -- "], $auth);
    check('Recherche : injection SQL neutralisée (aucun résultat)', $rechInj['status'] === 200 && count($rechInj['json']['data']['factures'] ?? []) === 0);
    $refusees = testApiGet($baseUrl, 'factures.list', ['statut' => 'refusee'], $auth);
    check('Filtre « refusées »', count($refusees['json']['data']['factures'] ?? []) === 1);

    // ------------------------------------------------------------ export
    $csv = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=depenses&format=csv&periode=annee', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Export CSV : séparateur « ; », BOM UTF-8, en-têtes et lignes', $csv['status'] === 200 && str_starts_with($csv['body'], "\xEF\xBB\xBF\"Date\";\"Véhicule\"") && str_contains($csv['body'], '"Total Énergies, Pantin"')
        && str_contains($csv['body'], '"68,50"') && str_contains((string) testHeader($csv, 'Content-Disposition'), '.csv'), substr($csv['body'], 0, 300));
    $dForm = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $veh, 'categorie' => 'autre', 'date' => $hier, 'montant_centimes' => 100, 'fournisseur' => '=HYPERLINK("http://x")'], $auth);
    $csv2 = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=depenses&format=csv&periode=annee', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Export CSV : injection de formule neutralisée', $dForm['status'] === 201 && str_contains($csv2['body'], "\"'=HYPERLINK") && !str_contains($csv2['body'], ';"=HYPERLINK'));
    $csvV = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=vehicules&format=csv&periode=annee', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Export par véhicule : coût au km', str_contains($csvV['body'], 'AB-123-CD') && str_contains($csvV['body'], 'Coût au km'));
    $pdfX = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=conducteurs&format=pdf&periode=annee', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Export PDF valide (par conducteur)', $pdfX['status'] === 200 && str_starts_with($pdfX['body'], '%PDF-1.4') && str_ends_with(trim($pdfX['body']), '%%EOF'));
    $zipX = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=depenses&format=csv&periode=annee&justificatifs=1', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    $zipFile = tempnam(sys_get_temp_dir(), 'pfz');
    file_put_contents($zipFile, $zipX['body']);
    $za = new ZipArchive();
    $zipOk = $za->open($zipFile) === true;
    $noms = [];
    for ($i = 0; $zipOk && $i < $za->numFiles; $i++) {
        $noms[] = (string) $za->getNameIndex($i);
    }
    check('Export avec justificatifs : ZIP contenant le CSV et les photos', $zipOk && count(array_filter($noms, static fn (string $n): bool => str_ends_with($n, '.csv'))) === 1
        && count(array_filter($noms, static fn (string $n): bool => str_starts_with($n, 'justificatifs/'))) >= 2, json_encode($noms));
    $badFmt = testHttp($baseUrl, '/api/index.php?action=couts.export&contenu=x&format=csv', null, ['method' => 'GET', 'cookie' => $mgr['cookie']]);
    check('Export : contenu inconnu refusé (400)', $badFmt['status'] === 400);

    // ----------------------------------------------------- suppression
    $cheminValide = (string) $pdo->query('SELECT chemin_stockage FROM factures WHERE id = ' . $pdo->quote($fId))->fetchColumn();
    $fichierDisque = testProjectRoot() . '/storage/uploads/' . $cheminValide;
    check('Avant suppression : le justificatif est sur le disque', is_file($fichierDisque));
    $del = testApi($baseUrl, 'depenses.delete', ['id' => (string) ($val['json']['data']['depense']['id'] ?? '')], $auth);
    clearstatcache();
    check('Suppression de la dépense : facture et fichier supprimés', $del['status'] === 200 && !is_file($fichierDisque)
        && (int) $pdo->query('SELECT COUNT(*) FROM factures WHERE id = ' . $pdo->quote($fId))->fetchColumn() === 0, json_encode([$del['status'], $del['json'], $fichierDisque, is_file($fichierDisque), (int) $pdo->query('SELECT COUNT(*) FROM factures WHERE id = ' . $pdo->quote($fId))->fetchColumn(), $cheminValide]));
    $del2 = testApi($baseUrl, 'depenses.delete', ['id' => (string) ($val['json']['data']['depense']['id'] ?? '')], $auth);
    check('Supprimer deux fois → 404', $del2['status'] === 404);
    $audit = (int) $pdo->query("SELECT COUNT(*) FROM journal_audit WHERE action IN ('depense_ajout','facture_validation','depense_suppression','facture_refus','facture_ajout')")->fetchColumn();
    check('Journal d’audit : ajouts, validation, refus, suppression', $audit >= 8, (string) $audit);

    // -------------------------------------------- sécurité et cloisonnement
    $csrfKo = testApi($baseUrl, 'depenses.create', $base, ['cookie' => $mgr['cookie'], 'csrf' => 'mauvais']);
    check('Écriture sans jeton CSRF valide → 403', $csrfKo['status'] === 403);
    $pdoAutre = testSignup($baseUrl, 'Autre Flotte', 'Eve', 'Intruse', 'couts.eve@pftest.local', 'PasswordEve2026');
    $autre = ['cookie' => $pdoAutre['cookie'], 'csrf' => $pdoAutre['csrf']];
    $vEve = testApi($baseUrl, 'vehicules.create', ['marque' => 'Fiat', 'modele' => 'Ducato', 'plaque' => 'ZZ-999-ZZ', 'kilometrage' => 1], $autre);
    $vEveId = (string) ($vEve['json']['data']['vehicule']['id'] ?? '');
    $depA = (string) ($d2['json']['data']['depense']['id'] ?? '');
    $r1 = testApiGet($baseUrl, 'depenses.get', ['id' => $depA], $autre);
    $r2 = testApi($baseUrl, 'depenses.update', array_merge($base, ['id' => $depA, 'vehicule_id' => $vEveId]), $autre);
    $r3 = testApi($baseUrl, 'depenses.delete', ['id' => $depA], $autre);
    $r4 = testApiGet($baseUrl, 'factures.get', ['id' => $f3], $autre);
    $r5 = testHttp($baseUrl, '/api/index.php?action=factures.fichier&id=' . $f3, null, ['method' => 'GET', 'cookie' => $pdoAutre['cookie']]);
    $r6 = testApi($baseUrl, 'factures.valider', ['id' => $f5, 'vehicule_id' => $vEveId, 'categorie' => 'carburant', 'date' => $hier, 'montant_centimes' => 100], $autre);
    $r7 = testApi($baseUrl, 'factures.refuser', ['id' => $f5, 'motif' => 'autre'], $autre);
    $r8 = testApi($baseUrl, 'depenses.create', array_merge($base, ['vehicule_id' => $veh]), $autre);
    $r9 = testApi($baseUrl, 'depenses.create', ['vehicule_id' => $vEveId, 'categorie' => 'autre', 'categorie_perso_id' => $catId, 'date' => $hier, 'montant_centimes' => 100], $autre);
    check('Cloisonnement : dépense, facture et fichier d’une autre entreprise → 404', $r1['status'] === 404 && $r2['status'] === 404 && $r3['status'] === 404 && $r4['status'] === 404 && $r5['status'] === 404 && $r6['status'] === 404 && $r7['status'] === 404,
        json_encode([$r1['status'], $r2['status'], $r3['status'], $r4['status'], $r5['status'], $r6['status'], $r7['status']]));
    check('Cloisonnement : véhicule ou catégorie d’une autre entreprise refusés (400)', $r8['status'] === 400 && $r9['status'] === 400);
    $resEve = testApiGet($baseUrl, 'couts.resume', [], $autre);
    check('Cloisonnement : le résumé de l’autre entreprise est vide', ($resEve['json']['data']['totalCentimes'] ?? -1) === 0 && ($resEve['json']['data']['aucuneDepense'] ?? false) === true && ($resEve['json']['data']['factures']['toutes'] ?? -1) === 0);
    $listeEve = testApiGet($baseUrl, 'factures.list', [], $autre);
    $catsEve = testApiGet($baseUrl, 'categories.list', [], $autre);
    check('Cloisonnement : listes de factures et de catégories vides', count($listeEve['json']['data']['factures'] ?? []) === 0 && count($catsEve['json']['data']['categories'] ?? []) === 0);

    // Conducteur : aucune action de coûts.
    $tmpMdp = (string) ($c1['json']['data']['mot_de_passe_temporaire'] ?? '');
    $loginC = testLogin($baseUrl, 'karim@couts.test', $tmpMdp !== '' ? $tmpMdp : 'x');
    $interdit = 0;
    $totalActions = 0;
    if ($loginC['cookie'] !== null) {
        $authC = ['cookie' => $loginC['cookie'], 'csrf' => $loginC['csrf']];
        foreach (['couts.resume', 'depenses.list', 'factures.list', 'categories.list', 'lecture.get', 'couts.export'] as $a) {
            $totalActions++;
            $interdit += testApiGet($baseUrl, $a, [], $authC)['status'] === 403 ? 1 : 0;
        }
        foreach (['depenses.create', 'depenses.update', 'depenses.delete', 'factures.valider', 'factures.refuser', 'factures.relancer', 'categories.save', 'lecture.save'] as $a) {
            $totalActions++;
            $interdit += testApi($baseUrl, $a, [], $authC)['status'] === 403 ? 1 : 0;
        }
        $totalActions++;
        $interdit += testHttpMultipart($baseUrl, 'factures.upload', [], ['fichier' => ['path' => $png, 'mime' => 'image/png']], $authC)['status'] === 403 ? 1 : 0;
    }
    check('Rôle conducteur : toutes les actions de coûts refusées (403)', $totalActions === 15 && $interdit === 15, "$interdit/$totalActions");
    $anonyme = testApiGet($baseUrl, 'couts.resume', []);
    check('Sans session : 401', $anonyme['status'] === 401);
} finally {
    testServerStop($server);
    testServerStop($ia);
    testRemoveDir($fixtures);
    @unlink($reponseIa);
    @unlink($journalIa);
}

testSummary('CoutsTest');
