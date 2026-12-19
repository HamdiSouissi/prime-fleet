<?php
declare(strict_types=1);

require __DIR__ . '/support/test-server.php';
require __DIR__ . '/support/harness.php';
require __DIR__ . '/support/fixtures-documents.php';

$port = 8109;
$baseUrl = 'http://127.0.0.1:' . $port;
$pdo = testPdo();
testResetState($pdo, true);

$fixtureDir = testCreateTempFixtureDir();
// IMPORTANT : php -S ne lit pas public/.user.ini, on passe donc -d upload_max_filesize / post_max_size.
$server = testServerStart(
    $port,
    ['-d', 'upload_max_filesize=12M', '-d', 'post_max_size=14M', '-t', 'public'],
    ['PRIME_FLEET_CONFIG' => testConfigPath()],
    testProjectRoot()
);

try {
    $mgr = testSignup($baseUrl, 'Docs Fleet', 'Hamdi', 'Doc', 'doc.mgr@pftest.local', 'PasswordDoc2026');
    $entrepriseId = (string) ($mgr['entreprise']['id'] ?? '');
    check('Inscription gestionnaire OK', $mgr['response']['status'] === 201 && $entrepriseId !== '');

    $v1 = testApi($baseUrl, 'vehicules.create', ['marque' => 'Renault', 'modele' => 'Master', 'plaque' => 'DC-100-AA'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $v2 = testApi($baseUrl, 'vehicules.create', ['marque' => 'Ford', 'modele' => 'Transit', 'plaque' => 'DC-200-BB'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $v1Id = (string) ($v1['json']['data']['vehicule']['id'] ?? '');
    $v2Id = (string) ($v2['json']['data']['vehicule']['id'] ?? '');

    $d1Res = testApi($baseUrl, 'equipe.create', ['prenom' => 'Karim', 'nom' => 'Un', 'email' => 'karim.doc@pftest.local', 'role' => 'conducteur'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $d2Res = testApi($baseUrl, 'equipe.create', ['prenom' => 'Sara', 'nom' => 'Deux', 'email' => 'sara.doc@pftest.local', 'role' => 'conducteur'], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $d1Id = (string) ($d1Res['json']['data']['utilisateur']['id'] ?? '');
    $d2Id = (string) ($d2Res['json']['data']['utilisateur']['id'] ?? '');
    $d1Tmp = (string) ($d1Res['json']['data']['mot_de_passe_temporaire'] ?? '');

    // Affecter Karim au véhicule 1.
    testApi($baseUrl, 'affectations.assign', ['vehicule_id' => $v1Id, 'conducteur_id' => $d1Id, 'debut' => date('Y-m-d')], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);

    // 1. Fichiers piégés refusés avec message clair.
    $refuses = [
        ['faux PDF contenant du PHP', testMakeFakePdfPhp($fixtureDir), 'application/pdf', 'fake.pdf'],
        ['SVG avec script', testMakeSvgScript($fixtureDir), 'image/svg+xml', 'evil.svg'],
        ['fichier vide', testMakeEmptyFile($fixtureDir), 'application/pdf', 'vide.pdf'],
        ['fichier > 10 Mo', testMakeOversizedPdf($fixtureDir), 'application/pdf', 'gros.pdf'],
        ['PNG bombe 20 000 × 20 000 px', testMakePngPixelBomb($fixtureDir), 'image/png', 'bombe.png'],
        ['JPEG corrompu', testMakeCorruptJpeg($fixtureDir), 'image/jpeg', 'corrompu.jpg'],
    ];
    foreach ($refuses as [$label, $path, $mime, $name]) {
        $res = testHttpMultipart($baseUrl, 'documents.upload', [
            'cible_type' => 'vehicule',
            'cible_id' => $v1Id,
            'type' => 'autre',
            'nom_affiche' => $label,
        ], ['fichier' => ['path' => $path, 'mime' => $mime, 'name' => $name]], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        check(
            "Upload refusé ({$label}) → 400 INVALID_INPUT avec message français",
            $res['status'] === 400 && testErrorCode($res) === 'INVALID_INPUT' && (testErrorMessage($res) ?? '') !== '',
            "HTTP {$res['status']} " . (testErrorCode($res) ?? 'null') . ' ' . (testErrorMessage($res) ?? '')
        );
    }

    // 2. JPEG avec EXIF GPS et Orientation = 6 : accepté, EXIF/GPS retirés, largeur/hauteur échangées, miniature présente.
    $exifPath = testMakeJpegWithExifGpsAndOrientation6($fixtureDir, 180, 100);
    $srcExif = function_exists('exif_read_data') ? @exif_read_data($exifPath) : false;
    check('Fixture JPEG contient bien Orientation=6 et GPS avant upload', is_array($srcExif) && (int) ($srcExif['Orientation'] ?? 0) === 6 && isset($srcExif['GPSLatitude']));

    $upJpg = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $v1Id,
        'type' => 'constat',
        'nom_affiche' => 'Constat EXIF',
    ], ['fichier' => ['path' => $exifPath, 'mime' => 'image/jpeg', 'name' => 'constat.jpg']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $jpgId = (string) ($upJpg['json']['data']['document']['id'] ?? '');
    check('Upload JPEG EXIF accepté (201) avec miniature', $upJpg['status'] === 201 && $jpgId !== '' && !empty($upJpg['json']['data']['document']['aMiniature']));

    $dlJpg = testApiGet($baseUrl, 'documents.download', ['id' => $jpgId], ['cookie' => $mgr['cookie']]);
    $dlJpgPath = $fixtureDir . DIRECTORY_SEPARATOR . 'dl.jpg';
    file_put_contents($dlJpgPath, $dlJpg['body']);
    $dim = @getimagesize($dlJpgPath);
    $afterExif = function_exists('exif_read_data') ? @exif_read_data($dlJpgPath) : false;
    check(
        'Téléchargement JPEG inline + Content-Type + nosniff + private, no-store',
        $dlJpg['status'] === 200
            && testHeader($dlJpg, 'Content-Type') === 'image/jpeg'
            && testHeader($dlJpg, 'X-Content-Type-Options') === 'nosniff'
            && str_contains((string) testHeader($dlJpg, 'Cache-Control'), 'private')
            && str_contains((string) testHeader($dlJpg, 'Cache-Control'), 'no-store')
            && str_starts_with((string) testHeader($dlJpg, 'Content-Disposition'), 'inline;')
    );
    check(
        'EXIF et GPS supprimés après recompression GD',
        !is_array($afterExif) || (!isset($afterExif['GPSLatitude']) && !isset($afterExif['GPSLongitude']) && !isset($afterExif['Orientation'])),
        json_encode($afterExif)
    );
    check(
        'Orientation 6 appliquée (dimensions échangées 180×100 → 100×180)',
        is_array($dim) && $dim[0] === 100 && $dim[1] === 180,
        is_array($dim) ? "{$dim[0]}x{$dim[1]}" : 'illisible'
    );

    $dlThumb = testApiGet($baseUrl, 'documents.download', ['id' => $jpgId, 'miniature' => '1'], ['cookie' => $mgr['cookie']]);
    check('Miniature JPEG téléchargeable (200 image/jpeg)', $dlThumb['status'] === 200 && testHeader($dlThumb, 'Content-Type') === 'image/jpeg');

    $dlAttach = testApiGet($baseUrl, 'documents.download', ['id' => $jpgId, 'telecharger' => '1'], ['cookie' => $mgr['cookie']]);
    check('telecharger=1 force Content-Disposition: attachment', $dlAttach['status'] === 200 && str_starts_with((string) testHeader($dlAttach, 'Content-Disposition'), 'attachment;'));

    // 3. HEIC stub -> attachment automatique.
    $heicPath = testMakeHeicStub($fixtureDir);
    $upHeic = testHttpMultipart($baseUrl, 'documents.upload', [
        'cible_type' => 'vehicule',
        'cible_id' => $v1Id,
        'type' => 'autre',
        'nom_affiche' => 'Photo HEIC',
    ], ['fichier' => ['path' => $heicPath, 'mime' => 'image/heic', 'name' => 'photo.heic']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $heicId = (string) ($upHeic['json']['data']['document']['id'] ?? '');
    check('Upload HEIC stub accepté (201)', $upHeic['status'] === 201 && $heicId !== '', "HTTP {$upHeic['status']}");
    $dlHeic = testApiGet($baseUrl, 'documents.download', ['id' => $heicId], ['cookie' => $mgr['cookie']]);
    check('HEIC servi en Content-Disposition: attachment', $dlHeic['status'] === 200 && str_starts_with((string) testHeader($dlHeic, 'Content-Disposition'), 'attachment;'));

    // 4. ID invalide / path traversal -> 400.
    foreach (['non-uuid', '../etc/passwd', '../../config/config.php'] as $badId) {
        $badDl = testApiGet($baseUrl, 'documents.download', ['id' => $badId], ['cookie' => $mgr['cookie']]);
        check("documents.download id invalide ({$badId}) → 400 INVALID_INPUT", $badDl['status'] === 400 && testErrorCode($badDl) === 'INVALID_INPUT');
    }

    // 5. Permissions conducteur (own doc, assigned vehicle doc, other driver/vehicle, upload/delete, après clôture).
    $pdfPath = testMakePdf($fixtureDir);
    $upV2 = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $v2Id, 'type' => 'carte_grise', 'nom_affiche' => 'CG V2'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'v2.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $docV2Id = (string) ($upV2['json']['data']['document']['id'] ?? '');
    $upD1 = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'conducteur', 'cible_id' => $d1Id, 'type' => 'permis_recto', 'nom_affiche' => 'Permis D1'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'd1.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $docD1Id = (string) ($upD1['json']['data']['document']['id'] ?? '');
    $upD2 = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'conducteur', 'cible_id' => $d2Id, 'type' => 'permis_recto', 'nom_affiche' => 'Permis D2'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'd2.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $docD2Id = (string) ($upD2['json']['data']['document']['id'] ?? '');

    $d1Login = testLogin($baseUrl, 'karim.doc@pftest.local', $d1Tmp, false);
    $d1Chg = testApi($baseUrl, 'auth.password', ['current_password' => $d1Tmp, 'new_password' => 'KarimPass2026'], ['cookie' => $d1Login['cookie'], 'csrf' => $d1Login['csrf']]);
    $d1Cookie = $d1Chg['cookies']['pf_session']['value'] ?? $d1Login['cookie'];
    $d1Csrf = (string) ($d1Chg['json']['data']['csrf'] ?? $d1Login['csrf']);

    check('Conducteur lit son propre document (200)', testApiGet($baseUrl, 'documents.download', ['id' => $docD1Id], ['cookie' => $d1Cookie])['status'] === 200);
    check('Conducteur lit document de son véhicule affecté (200)', testApiGet($baseUrl, 'documents.download', ['id' => $jpgId], ['cookie' => $d1Cookie])['status'] === 200);
    $rOtherDrv = testApiGet($baseUrl, 'documents.download', ['id' => $docD2Id], ['cookie' => $d1Cookie]);
    check('Conducteur refusé sur document autre conducteur (403 FORBIDDEN)', $rOtherDrv['status'] === 403 && testErrorCode($rOtherDrv) === 'FORBIDDEN');
    $rOtherVeh = testApiGet($baseUrl, 'documents.download', ['id' => $docV2Id], ['cookie' => $d1Cookie]);
    check('Conducteur refusé sur document autre véhicule (403 FORBIDDEN)', $rOtherVeh['status'] === 403 && testErrorCode($rOtherVeh) === 'FORBIDDEN');
    $rDrvUp = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'conducteur', 'cible_id' => $d1Id, 'type' => 'autre', 'nom_affiche' => 'Test'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 't.pdf']], ['cookie' => $d1Cookie, 'csrf' => $d1Csrf]);
    check('Conducteur refusé sur documents.upload (403 FORBIDDEN)', $rDrvUp['status'] === 403 && testErrorCode($rDrvUp) === 'FORBIDDEN');
    $rDrvDel = testApi($baseUrl, 'documents.delete', ['id' => $docD1Id], ['cookie' => $d1Cookie, 'csrf' => $d1Csrf]);
    check('Conducteur refusé sur documents.delete (403 FORBIDDEN)', $rDrvDel['status'] === 403 && testErrorCode($rDrvDel) === 'FORBIDDEN');

    // Clôturer l'affectation -> le conducteur ne voit plus les documents de l'ancien véhicule.
    $openAff = $pdo->prepare('SELECT id FROM affectations WHERE entreprise_id = ? AND vehicule_id = ? AND fin IS NULL');
    $openAff->execute([$entrepriseId, $v1Id]);
    $affId = (string) $openAff->fetchColumn();
    testApi($baseUrl, 'affectations.end', ['id' => $affId, 'fin' => date('Y-m-d')], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    $rAfterEnd = testApiGet($baseUrl, 'documents.download', ['id' => $jpgId], ['cookie' => $d1Cookie]);
    check('Après clôture affectation, conducteur bloqué sur ancien véhicule (403 FORBIDDEN)', $rAfterEnd['status'] === 403 && testErrorCode($rAfterEnd) === 'FORBIDDEN');

    // 6. Garde : sans CSRF -> 403 CSRF_INVALID ; origine étrangère ou JSON -> 403 ORIGIN_REFUSED.
    $noCsrf = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $v1Id, 'type' => 'autre', 'nom_affiche' => 'X'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'x.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => null]);
    check('documents.upload sans CSRF → 403 CSRF_INVALID', $noCsrf['status'] === 403 && testErrorCode($noCsrf) === 'CSRF_INVALID');

    $badOrigin = testHttpMultipart($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $v1Id, 'type' => 'autre', 'nom_affiche' => 'X'], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => 'x.pdf']], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf'], 'origin' => 'https://evil.example']);
    check('documents.upload origine étrangère → 403 ORIGIN_REFUSED', $badOrigin['status'] === 403 && testErrorCode($badOrigin) === 'ORIGIN_REFUSED');

    $jsonInstead = testApi($baseUrl, 'documents.upload', ['cible_type' => 'vehicule', 'cible_id' => $v1Id], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('documents.upload en JSON au lieu de multipart → 403 ORIGIN_REFUSED', $jsonInstead['status'] === 403 && testErrorCode($jsonInstead) === 'ORIGIN_REFUSED');

    // 7. Suppression DB + fichiers disque (original et miniature).
    $stRow = $pdo->prepare('SELECT chemin_stockage, chemin_miniature FROM documents WHERE id = ?');
    $stRow->execute([$jpgId]);
    $rowPaths = $stRow->fetch();
    $origFull = testProjectRoot() . '/storage/uploads/' . str_replace('/', DIRECTORY_SEPARATOR, (string) $rowPaths['chemin_stockage']);
    $thumbFull = testProjectRoot() . '/storage/uploads/' . str_replace('/', DIRECTORY_SEPARATOR, (string) $rowPaths['chemin_miniature']);
    check('Fichiers original et miniature existent sur disque avant suppression', is_file($origFull) && is_file($thumbFull));

    $delRes = testApi($baseUrl, 'documents.delete', ['id' => $jpgId], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
    check('documents.delete réussit (200)', $delRes['status'] === 200);
    clearstatcache(true, $origFull);
    clearstatcache(true, $thumbFull);
    $stCheck = $pdo->prepare('SELECT COUNT(*) FROM documents WHERE id = ?');
    $stCheck->execute([$jpgId]);
    $dbCount = (int) $stCheck->fetchColumn();
    check(
        'Ligne DB et fichiers disque (original + miniature) supprimés',
        $dbCount === 0 && !is_file($origFull) && !is_file($thumbFull),
        "db={$dbCount} orig=" . (is_file($origFull) ? 'present' : 'absent') . ' thumb=' . (is_file($thumbFull) ? 'present' : 'absent')
    );

    // 8. Limiteur dédié : le 21e envoi en 1 min -> 429 RATE_LIMITED.
    testClearRateLimits();
    $status21 = 0;
    $code21 = null;
    $allFirst20Ok = true;
    for ($i = 1; $i <= 21; $i++) {
        $r = testHttpMultipart($baseUrl, 'documents.upload', [
            'cible_type' => 'vehicule',
            'cible_id' => $v1Id,
            'type' => 'autre',
            'nom_affiche' => 'Doc ' . $i,
        ], ['fichier' => ['path' => $pdfPath, 'mime' => 'application/pdf', 'name' => "d{$i}.pdf"]], ['cookie' => $mgr['cookie'], 'csrf' => $mgr['csrf']]);
        if ($i <= 20 && $r['status'] !== 201) {
            $allFirst20Ok = false;
        }
        if ($i === 21) {
            $status21 = $r['status'];
            $code21 = testErrorCode($r);
        }
    }
    check('20 premiers uploads acceptés (201)', $allFirst20Ok);
    check('21e upload en 1 min → 429 RATE_LIMITED', $status21 === 429 && $code21 === 'RATE_LIMITED', "HTTP {$status21} " . ($code21 ?? 'null'));
} finally {
    testServerStop($server);
    testRemoveDir($fixtureDir);
    testResetState($pdo, true);
}

testSummary('DocumentsTest');
