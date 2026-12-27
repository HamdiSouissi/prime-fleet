<?php
declare(strict_types=1);

/**
 * Crée l'espace de démonstration de Prime Fleet : un gestionnaire, des conducteurs, des données
 * fictives (donnees-demo.sql), des factures, et un abonnement gratuit sans expiration.
 *
 * Usage : php creer-demo.php <dossier de l'application> <e-mail du gestionnaire>
 *         php creer-demo.php <dossier de l'application> <e-mail du gestionnaire> --supprimer
 * Le fichier donnees-demo.sql doit être à côté de ce script.
 * Les mots de passe sont tirés au hasard et affichés une seule fois.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Accès refusé : script en ligne de commande uniquement.');
}

const NOM_DEMO = 'Transports Démo';
const EMAIL_CONDUCTEUR = 'karim.demo@example.com';

$app = rtrim((string) ($argv[1] ?? ''), '/\\');
$email = mb_strtolower(trim((string) ($argv[2] ?? '')), 'UTF-8');
$supprimer = ($argv[3] ?? '') === '--supprimer';
if (!is_file($app . '/src/bootstrap.php') || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    exit("Usage : php creer-demo.php <dossier de l'application> <e-mail du gestionnaire> [--supprimer]\n");
}

require $app . '/src/bootstrap.php';

use PrimeFleet\Config;
use PrimeFleet\Repositories\EntreprisesRepository;
use PrimeFleet\Repositories\Repository;
use PrimeFleet\Repositories\UtilisateursRepository;
use PrimeFleet\Security\Roles;
use PrimeFleet\Support\Database;

$pdo = Database::get(Config::all());

$lire = static function (string $sql, array $valeurs) use ($pdo): mixed {
    $requete = $pdo->prepare($sql);
    $requete->execute($valeurs);

    return $requete->fetchColumn();
};
$executer = static function (string $sql, array $valeurs) use ($pdo): void {
    $pdo->prepare($sql)->execute($valeurs);
};
$effacer = static function (string $entrepriseId) use ($app, $executer): void {
    $executer('DELETE FROM entreprises WHERE id = ? AND nom = ?', [$entrepriseId, NOM_DEMO]);
    $dossier = $app . '/storage/uploads/' . $entrepriseId;
    foreach (glob($dossier . '/*') ?: [] as $fichier) {
        unlink($fichier);
    }
    if (is_dir($dossier)) {
        rmdir($dossier);
    }
};

$existant = $lire('SELECT e.id FROM utilisateurs u JOIN entreprises e ON e.id = u.entreprise_id WHERE u.email = ? AND e.nom = ?', [$email, NOM_DEMO]);

if ($supprimer) {
    if ($existant === false) {
        exit("Aucun espace de démonstration pour cette adresse.\n");
    }
    $effacer((string) $existant);
    exit("Espace de démonstration supprimé.\n");
}

foreach ([$email, EMAIL_CONDUCTEUR] as $adresse) {
    if (UtilisateursRepository::emailExiste($pdo, $adresse)) {
        exit("L'adresse $adresse est déjà utilisée : rien n'a été créé.\n");
    }
}

$motDePasse = static fn (): string => 'Demo-' . bin2hex(random_bytes(5));
$mdpGestionnaire = $motDePasse();
$mdpConducteur = $motDePasse();

$entrepriseId = (string) EntreprisesRepository::creer($pdo, NOM_DEMO)['id'];

try {
    (new UtilisateursRepository($pdo, $entrepriseId))->create(
        Roles::GESTIONNAIRE,
        'Claire',
        'Martin',
        $email,
        password_hash($mdpGestionnaire, PASSWORD_DEFAULT),
        false,
        null
    );

    // Données fictives : le fichier SQL est exécuté instruction par instruction.
    $sql = (string) file_get_contents(__DIR__ . '/donnees-demo.sql');
    $sql = (string) preg_replace('/^--.*$/m', '', str_replace("\r", '', $sql));
    $sql = (string) preg_replace('/^SET @email\s*=.*$/m', 'SET @email = ' . $pdo->quote($email) . ';', $sql);
    foreach (preg_split('/;[ \t]*(?:--[^\n]*)?(?:\n|$)/', $sql) ?: [] as $instruction) {
        $instruction = trim($instruction);
        // Le dernier SELECT ne sert qu'à l'exécution manuelle du fichier.
        if ($instruction !== '' && !str_starts_with($instruction, 'SELECT')) {
            $pdo->exec($instruction);
        }
    }

    // Abonnement gratuit : « actif » sans client Stripe ni date de fin, donc jamais en lecture seule.
    $executer("UPDATE entreprises SET abonnement_statut = 'actif', forfait = 'flotte_30', essai_jusquau = NULL, periode_payee_fin = NULL WHERE id = ?", [$entrepriseId]);

    $executer('UPDATE utilisateurs SET password_hash = ?, doit_changer_mdp = 0 WHERE entreprise_id = ? AND email = ?', [password_hash($mdpConducteur, PASSWORD_DEFAULT), $entrepriseId, EMAIL_CONDUCTEUR]);

    // Factures : une image simple par facture, marquée « fictive ».
    $dossier = $app . '/storage/uploads/' . $entrepriseId;
    if (!is_dir($dossier) && !mkdir($dossier, 0750, true)) {
        throw new RuntimeException('Impossible de créer le dossier des factures.');
    }
    $gestionnaire = (string) $lire('SELECT id FROM utilisateurs WHERE entreprise_id = ? AND email = ?', [$entrepriseId, $email]);

    // [statut, fournisseur, plaque, catégorie, montant TTC, TVA, âge en jours, libellé de la dépense liée]
    $factures = [
        ['validee', 'Garage des Lilas', 'EF-903-QR', 'reparations', 94800, 15800, 33, 'Remplacement de l\'embrayage'],
        ['validee', 'Garage des Lilas', 'GH-562-MN', 'entretien', 28740, 4790, 63, 'Révision et vidange'],
        ['validee', 'Norauto Gennevilliers', 'FG-214-KL', 'entretien', 31200, 5200, 47, 'Deux pneus avant'],
        ['a_verifier', 'Carglass Saint-Denis', 'FG-214-KL', 'reparations', 42000, 7000, 3, null],
        ['a_verifier', 'Speedy Nanterre', 'GH-562-MN', 'entretien', 18960, 3160, 1, null],
    ];
    foreach ($factures as $i => [$statut, $fournisseur, $plaque, $categorie, $montant, $tva, $jours, $libelle]) {
        $date = date('Y-m-d', strtotime("-$jours days"));
        $id = Repository::uuid();
        $numero = 'F-DEMO-' . (101 + $i);

        $image = imagecreatetruecolor(600, 800);
        imagefill($image, 0, 0, (int) imagecolorallocate($image, 255, 255, 255));
        $noir = (int) imagecolorallocate($image, 30, 30, 30);
        $lignes = [
            'FACTURE FICTIVE - DEMONSTRATION', '', $fournisseur, "Facture $numero", 'Date : ' . date('d/m/Y', strtotime($date)),
            'Client : Transports Demo', "Vehicule : $plaque", '', 'Total HT  : ' . number_format(($montant - $tva) / 100, 2, ',', ' ') . ' EUR',
            'TVA 20 %  : ' . number_format($tva / 100, 2, ',', ' ') . ' EUR', 'Total TTC : ' . number_format($montant / 100, 2, ',', ' ') . ' EUR',
        ];
        foreach ($lignes as $n => $ligne) {
            imagestring($image, 5, 40, 40 + $n * 34, $ligne, $noir);
        }
        $miniature = imagescale($image, 300, 400);
        imagejpeg($image, "$dossier/$id.jpg", 85);
        imagejpeg($miniature, "$dossier/{$id}_mini.jpg", 80);

        $vehicule = $lire('SELECT id FROM vehicules WHERE entreprise_id = ? AND plaque = ?', [$entrepriseId, $plaque]);
        $depense = $libelle === null ? false : $lire('SELECT id FROM depenses WHERE entreprise_id = ? AND libelle = ? LIMIT 1', [$entrepriseId, $libelle]);
        $executer(
            'INSERT INTO factures (id, entreprise_id, statut, nom_affiche, chemin_stockage, chemin_miniature, mime, taille, sha256,
                fournisseur, date_facture, categorie, montant_centimes, tva_centimes, plaque_lue, vehicule_id, depense_id, cree_par, valide_par)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$id, $entrepriseId, $statut, "$numero.jpg", "$entrepriseId/$id.jpg", "$entrepriseId/{$id}_mini.jpg", 'image/jpeg',
                (int) filesize("$dossier/$id.jpg"), (string) hash_file('sha256', "$dossier/$id.jpg"), $fournisseur, $date, $categorie,
                $montant, $tva, $plaque, $vehicule ?: null, $depense ?: null, $gestionnaire, $statut === 'validee' ? $gestionnaire : null]
        );
        if ($depense !== false) {
            $executer('UPDATE depenses SET facture_id = ? WHERE entreprise_id = ? AND id = ?', [$id, $entrepriseId, $depense]);
        }
    }
} catch (Throwable $erreur) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $effacer($entrepriseId);
    fwrite(STDERR, 'Échec, rien n’a été conservé : ' . $erreur->getMessage() . "\n");
    exit(1);
}

echo "Espace « " . NOM_DEMO . " » créé (gratuit, sans expiration, jusqu'à 30 véhicules).\n\n";
echo "Gestionnaire : $email\n  mot de passe : $mdpGestionnaire\n\n";
echo 'Conducteur   : ' . EMAIL_CONDUCTEUR . "\n  mot de passe : $mdpConducteur\n\n";
echo "Notez ces mots de passe maintenant : ils ne seront plus affichés.\n";
