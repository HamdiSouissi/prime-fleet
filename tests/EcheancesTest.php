<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';

$port = 8113;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$mailDir = testProjectRoot() . '/storage/mail';
$server = testServerStart($port, ['-t', 'public'], ['PRIME_FLEET_CONFIG' => testConfigPath()], testProjectRoot());

function mailsCount(string $dir): int
{
    return count(glob($dir . '/*.eml') ?: []);
}

function mailsContenant(string $dir, string $texte): int
{
    $n = 0;
    foreach (glob($dir . '/*.eml') ?: [] as $f) {
        $contenu = (string) file_get_contents($f);
        $decode = $contenu;
        if (preg_match_all('/Content-Transfer-Encoding: base64\r?\n\r?\n([A-Za-z0-9+\/=\r\n]+)/', $contenu, $m)) {
            foreach ($m[1] as $bloc) {
                $decode .= "\n" . base64_decode($bloc);
            }
        }
        if (str_contains($decode, $texte)) {
            $n++;
        }
    }

    return $n;
}

try {
    $mgr = testSignup($baseUrl, 'Flotte Echeances', 'Hamdi', 'Test', 'ech.mgr@pftest.local', 'PasswordEch2026');
    $auth = ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']];
    $entId = (string) $pdo->query("SELECT id FROM entreprises LIMIT 1")->fetchColumn();
    check('Inscription OK et types par défaut créés (6)', $mgr['response']['status'] === 201
        && (int) $pdo->query("SELECT COUNT(*) FROM types_echeance WHERE entreprise_id = " . $pdo->quote($entId))->fetchColumn() === 6);

    $veh = testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Master', 'plaque' => 'AB-123-CD', 'kilometrage' => 50000], $auth);
    $vehId = (string) ($veh['json']['data']['vehicule']['id'] ?? '');
    $types = testApiGet($baseUrl, 'echeances.types', [], $auth);
    $ct = null;
    foreach ($types['json']['data']['types'] ?? [] as $t) {
        if (($t['code'] ?? '') === 'controle_technique') {
            $ct = $t;
        }
    }
    check('Types listés, contrôle technique présent', $types['status'] === 200 && $ct !== null);
    $typeId = (string) ($ct['id'] ?? '');

    // Création + calcul d'urgence.
    $dans10 = date('Y-m-d', strtotime('+10 days'));
    $c = testApi($baseUrl, 'echeances.create', ['cible_type' => 'vehicule', 'vehicule_id' => $vehId, 'type_id' => $typeId, 'date_echeance' => $dans10], $auth);
    $eId = (string) ($c['json']['data']['echeance']['id'] ?? '');
    check('Création échéance → 201, urgence « bientot », 10 jours', $c['status'] === 201
        && ($c['json']['data']['echeance']['urgence'] ?? '') === 'bientot'
        && ($c['json']['data']['echeance']['jours'] ?? null) === 10, json_encode($c['json']));

    $sansType = testApi($baseUrl, 'echeances.create', ['cible_type' => 'vehicule', 'vehicule_id' => $vehId, 'date_echeance' => $dans10], $auth);
    check('Type d’échéance absent : message clair (400)', $sansType['status'] === 400 && str_contains((string) ($sansType['json']['error']['message'] ?? ''), 'Choisissez un type'), json_encode($sansType['json']));
    $typeInconnu = testApi($baseUrl, 'echeances.create', ['cible_type' => 'vehicule', 'vehicule_id' => $vehId, 'type_id' => '4e74b9be-fbda-11f1-8559-02fc00000001', 'date_echeance' => $dans10], $auth);
    check('Type d’échéance inconnu (même au format UUID v1) : 404 « introuvable », pas « invalide »', $typeInconnu['status'] === 404, json_encode($typeInconnu['json']));
    $dupType = testApi($baseUrl, 'echeances.create', ['cible_type' => 'conducteur', 'conducteur_id' => $vehId, 'type_id' => $typeId, 'date_echeance' => $dans10], $auth);
    check('Type véhicule sur cible conducteur refusé (400)', $dupType['status'] === 400);

    $list = testApiGet($baseUrl, 'echeances.list', [], $auth);
    check('Liste : 1 échéance et compteur « bientot »', $list['status'] === 200
        && count($list['json']['data']['echeances'] ?? []) === 1
        && ($list['json']['data']['compteurs']['bientot'] ?? 0) === 1, json_encode($list['json']['data']['compteurs'] ?? null));

    // RDV.
    $rdvDate = date('Y-m-d', strtotime('+1 day'));
    $rdv = testApi($baseUrl, 'echeances.rdv', ['id' => $eId, 'date' => $rdvDate, 'heure' => '09:30', 'lieu' => 'Dekra Paris 15'], $auth);
    check('RDV pris → statut rdv_pris', $rdv['status'] === 200 && ($rdv['json']['data']['echeance']['statut'] ?? '') === 'rdv_pris', json_encode($rdv['json']));
    $rdvPasse = testApi($baseUrl, 'echeances.rdv', ['id' => $eId, 'date' => '2020-01-01'], $auth);
    check('RDV dans le passé refusé (400)', $rdvPasse['status'] === 400);

    // Rappels : veille de RDV + J-15 (palier le plus proche ≥ 10 j) envoyés une seule fois.
    foreach (glob($mailDir . '/*.eml') ?: [] as $f) {
        unlink($f);
    }
    $run = static function () use ($server): string {
        return (string) shell_exec('PRIME_FLEET_CONFIG=' . escapeshellarg(testConfigPath()) . ' php ' . escapeshellarg(testProjectRoot() . '/scripts/rappels.php') . ' --heure=23:59 2>&1');
    };
    $out1 = $run();
    $n1 = mailsCount($mailDir);
    check('Rappels : J-15 + veille de RDV envoyés', $n1 >= 2 && str_contains($out1, 'envoyé'), $out1 . " mails=$n1");
    $out2 = $run();
    check('Rappels : relancer le script ne renvoie rien (idempotent)', mailsCount($mailDir) === $n1, $out2);

    // Reporter : motif obligatoire.
    $reporterSansMotif = testApi($baseUrl, 'echeances.postpone', ['id' => $eId, 'nouvelle_date' => date('Y-m-d', strtotime('+40 days'))], $auth);
    check('Report sans motif refusé (400)', $reporterSansMotif['status'] === 400);
    $reporter = testApi($baseUrl, 'echeances.postpone', ['id' => $eId, 'nouvelle_date' => date('Y-m-d', strtotime('+40 days')), 'motif' => 'Garage complet'], $auth);
    check('Report avec motif OK', $reporter['status'] === 200);

    // Fait : crée la suivante, met le km du véhicule à jour.
    $suivante = date('Y-m-d', strtotime('+2 years'));
    $fait = testApi($baseUrl, 'echeances.done', ['id' => $eId, 'fait_km' => 52000, 'lieu' => 'Dekra', 'resultat' => 'favorable', 'prochaine_date' => $suivante], $auth);
    check('Marquer fait → statut fait', $fait['status'] === 200 && ($fait['json']['data']['echeance']['statut'] ?? '') === 'fait', json_encode($fait['json']));
    $reFait = testApi($baseUrl, 'echeances.done', ['id' => $eId], $auth);
    check('Déjà traitée → 409 ECHEANCE_CLOSED', $reFait['status'] === 409 && testErrorCode($reFait) === 'ECHEANCE_CLOSED');
    $km = (int) $pdo->query("SELECT kilometrage FROM vehicules WHERE id = " . $pdo->quote($vehId))->fetchColumn();
    check('Kilométrage du véhicule mis à jour (52000)', $km === 52000);
    $ouvertes = (int) $pdo->query("SELECT COUNT(*) FROM echeances WHERE vehicule_id = " . $pdo->quote($vehId) . " AND statut = 'a_faire' AND date_echeance = " . $pdo->quote($suivante))->fetchColumn();
    check('Échéance suivante créée à la date proposée', $ouvertes === 1);
    $get = testApiGet($baseUrl, 'echeances.get', ['id' => $eId], $auth);
    check('Détail : historique (création/rdv/report/fait ≥ 3 événements)', $get['status'] === 200 && count($get['json']['data']['historique'] ?? []) >= 3);

    // Qualification → échéance « permis » synchronisée ; « fait » met à jour la date d'expiration.
    $cond = testApi($baseUrl, 'equipe.create', ['prenom' => 'Karim', 'nom' => 'Benali', 'email' => 'karim@ech.test', 'role' => 'conducteur'], $auth);
    $condId = (string) ($cond['json']['data']['utilisateur']['id'] ?? '');
    $exp = date('Y-m-d', strtotime('+20 days'));
    $q = testApi($baseUrl, 'qualifications.save', ['conducteur_id' => $condId, 'type' => 'permis_B', 'date_expiration' => $exp], $auth);
    $qId = (string) ($q['json']['data']['qualification']['id'] ?? '');
    $eq = $pdo->query("SELECT id, date_echeance FROM echeances WHERE qualification_id = " . $pdo->quote($qId))->fetch(PDO::FETCH_ASSOC);
    check('Qualification → échéance liée créée à la date d’expiration', is_array($eq) && $eq['date_echeance'] === $exp, json_encode($q['json']));
    $nouvelle = date('Y-m-d', strtotime('+10 years'));
    $sansDate = testApi($baseUrl, 'echeances.done', ['id' => $eq['id']], $auth);
    check('Échéance de qualification : nouvelle date d’expiration obligatoire (400)', $sansDate['status'] === 400);
    $okQ = testApi($baseUrl, 'echeances.done', ['id' => $eq['id'], 'prochaine_date' => $nouvelle], $auth);
    $dateQ = (string) $pdo->query("SELECT date_expiration FROM qualifications WHERE id = " . $pdo->quote($qId))->fetchColumn();
    check('Fait → date d’expiration de la qualification mise à jour', $okQ['status'] === 200 && $dateQ === $nouvelle, json_encode($okQ['json']));

    // Réglages de rappels.
    $rs = testApi($baseUrl, 'rappels.save', ['paliers' => [7, 30], 'heure_envoi' => '08:00', 'relance_lundi' => false, 'adresse_supplementaire' => 'compta@ech.test'], $auth);
    check('Réglages enregistrés (paliers triés 30,7)', $rs['status'] === 200 && ($rs['json']['data']['reglages']['paliers'] ?? []) === [30, 7], json_encode($rs['json']));
    $rsBad = testApi($baseUrl, 'rappels.save', ['heure_envoi' => '25:00'], $auth);
    check('Heure invalide refusée (400)', $rsBad['status'] === 400);
    $essai = testApi($baseUrl, 'rappels.test', [], $auth);
    check('E-mail d’essai envoyé (pilote log)', $essai['status'] === 200);

    // Archivage / restauration + réutilisation de plaque.
    testApi($baseUrl, 'vehicules.archive', ['id' => $vehId], $auth);
    $listeArch = testApiGet($baseUrl, 'echeances.list', [], $auth);
    $encore = array_filter($listeArch['json']['data']['echeances'] ?? [], static fn (array $e): bool => ($e['vehicule']['id'] ?? '') === $vehId);
    check('Véhicule archivé : ses échéances disparaissent de la liste', $encore === []);
    $restore = testApi($baseUrl, 'vehicules.restore', ['id' => $vehId], $auth);
    check('Restauration → 200, véhicule en service', $restore['status'] === 200, json_encode($restore['json']));
    $listeRest = testApiGet($baseUrl, 'echeances.list', [], $auth);
    $retour = array_filter($listeRest['json']['data']['echeances'] ?? [], static fn (array $e): bool => ($e['vehicule']['id'] ?? '') === $vehId);
    check('Après restauration, ses échéances reviennent', count($retour) >= 1);

    testApi($baseUrl, 'vehicules.archive', ['id' => $vehId], $auth);
    $reuse = testApi($baseUrl, 'vehicules.create', ['marque' => 'Peugeot', 'modele' => 'Boxer', 'plaque' => 'AB-123-CD'], $auth);
    check('Plaque archivée : 409 PLAQUE_ARCHIVED avec détails', $reuse['status'] === 409 && testErrorCode($reuse) === 'PLAQUE_ARCHIVED'
        && ($reuse['json']['error']['details']['vehiculeId'] ?? '') === $vehId, json_encode($reuse['json']));
    $reuse2 = testApi($baseUrl, 'vehicules.create', ['marque' => 'Peugeot', 'modele' => 'Boxer', 'plaque' => 'AB-123-CD', 'plaque_archivee_acceptee' => true], $auth);
    check('Création confirmée sur plaque archivée → 201', $reuse2['status'] === 201, json_encode($reuse2['json']));
    $restore2 = testApi($baseUrl, 'vehicules.restore', ['id' => $vehId], $auth);
    check('Restauration impossible si la plaque est reprise → 409 PLAQUE_REUSED', $restore2['status'] === 409 && testErrorCode($restore2) === 'PLAQUE_REUSED'
        && ($restore2['json']['error']['details']['modele'] ?? '') === 'Boxer'
        && ($restore2['json']['error']['details']['creeLe'] ?? '') !== '', json_encode($restore2['json']));
    $getArch = testApiGet($baseUrl, 'vehicules.get', ['id' => $vehId], $auth);
    check('Fiche archivée : plaqueReprise nomme le véhicule qui porte la plaque', ($getArch['json']['data']['vehicule']['plaqueReprise']['modele'] ?? '') === 'Boxer', json_encode($getArch['json']['data']['vehicule'] ?? null));

    // Retard : le lundi du premier e-mail de retard, pas de relance le même jour (revue phase 3).
    testApi($baseUrl, 'rappels.save', ['paliers' => [30, 15, 3], 'heure_envoi' => '07:30', 'relance_lundi' => true], $auth);
    $trafic = testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Trafic', 'plaque' => 'ZZ-111-ZZ', 'kilometrage' => 1000], $auth);
    $traficId = (string) ($trafic['json']['data']['vehicule']['id'] ?? '');
    $retardCree = testApi($baseUrl, 'echeances.create', ['cible_type' => 'vehicule', 'vehicule_id' => $traficId, 'type_id' => $typeId, 'date_echeance' => '2026-12-17'], $auth);
    check('Échéance dépassée créée', $retardCree['status'] === 201, json_encode($retardCree['json']));
    foreach (glob($mailDir . '/*.eml') ?: [] as $f) {
        unlink($f);
    }
    $lancer = static function (string $date, string $heure) use ($entId): string {
        return (string) shell_exec('PRIME_FLEET_CONFIG=' . escapeshellarg(testConfigPath()) . ' php ' . escapeshellarg(testProjectRoot() . '/scripts/rappels.php')
            . ' --entreprise=' . escapeshellarg($entId) . ' --date=' . $date . ' --heure=' . $heure . ' 2>&1');
    };
    $lancer('2026-12-21', '07:30');
    $apres1 = mailsContenant($mailDir, 'Renault Trafic');
    check('Lundi 07:30 : e-mail de retard envoyé', $apres1 >= 1, (string) $apres1);
    $lancer('2026-12-21', '08:30');
    check('Lundi 08:30 : pas de relance le jour du premier e-mail', mailsContenant($mailDir, 'Renault Trafic') === $apres1);
    $lancer('2026-12-28', '07:30');
    check('Lundi suivant : la relance part', mailsContenant($mailDir, 'Renault Trafic') > $apres1);
    $liste = testApiGet($baseUrl, 'echeances.list', [], $auth);
    $dernier = null;
    foreach ($liste['json']['data']['echeances'] ?? [] as $ligne) {
        if (($ligne['id'] ?? '') === ($retardCree['json']['data']['echeance']['id'] ?? '#')) {
            $dernier = $ligne['dernierRappel'] ?? null;
        }
    }
    check('echeances.list expose dernierRappel (phrase « a reçu un rappel le… »)', is_string($dernier) && str_starts_with($dernier, '2026-12-28'), json_encode($dernier));

    // Cloisonnement : un autre gestionnaire ne voit rien.
    $autre = testSignup($baseUrl, 'Autre Flotte', 'Eve', 'Autre', 'ech.autre@pftest.local', 'PasswordAutre2026');
    $authB = ['cookie' => $autre['cookie'], 'csrf' => $autre['csrf']];
    $vu = testApiGet($baseUrl, 'echeances.get', ['id' => $eId], $authB);
    check('Cloisonnement : échéance d’une autre entreprise → 404', $vu['status'] === 404);
    $actB = testApi($baseUrl, 'echeances.done', ['id' => $eId], $authB);
    check('Cloisonnement : action sur échéance d’une autre entreprise → 404', $actB['status'] === 404);
    $cibleB = testApiGet($baseUrl, 'echeances.cible', ['cible_type' => 'vehicule', 'id' => $vehId], $authB);
    check('Cloisonnement : echeances.cible sur un véhicule d’une autre entreprise → 404', $cibleB['status'] === 404);
    $listB = testApiGet($baseUrl, 'echeances.list', [], $authB);
    check('Cloisonnement : liste vide pour l’autre entreprise', ($listB['json']['data']['echeances'] ?? null) === []);
} finally {
    testServerStop($server);
}

testSummary('EcheancesTest');
