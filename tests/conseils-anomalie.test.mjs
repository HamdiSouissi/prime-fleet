// Suite de texte : détection locale des conseils au conducteur (public/assets/js/conseils-anomalie.js)
// et concordance des codes avec src/Support/ConseilsAnomalie.php.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { APP_URL, ROOT, chromium } from './support/navigateur.mjs';

test('conseils-anomalie : 12 codes, accords, négations, conflits et parité PHP', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    const resultat = await page.evaluate(async () => {
      const { CONSEILS, conseilSelonTexte } = await import('/assets/js/conseils-anomalie.js');
      const cas = [
        // 12 codes (au moins une phrase par conseil)
        ['voyant huile rouge', 'huile'],
        ['niveau huile bas', 'huile'],
        ['moteur en surchauffe', 'surchauffe'],
        ['voyant de temperature haute', 'surchauffe'],
        ['voyant frein allume', 'freins'],
        ['pedale de frein molle', 'freins'],
        ['voyant batterie allume', 'charge'],
        ['pneu avant droit a plat', 'pneu_a_plat'],
        ['fuite de liquide sous le moteur', 'fuite'],
        ['pression pneu basse', 'pression_pneus'],
        ['voyant moteur allume', 'moteur'],
        ['message adblue 400 km', 'antipollution'],
        ['lave-glace vide', 'lave_glace'],
        ['ampoule avant grillee', 'eclairage'],
        ['portiere rayee sur le parking', 'carrosserie'],

        // Accords (féminin / pluriel)
        ['roue crevée', 'pneu_a_plat'],
        ['roue éclatée', 'pneu_a_plat'],
        ['roue déchirée', 'pneu_a_plat'],
        ['ampoule cassée', 'eclairage'],
        ['ampoule grillée', 'eclairage'],
        ['aile rayée', 'carrosserie'],
        ['portière enfoncée', 'carrosserie'],
        ['feux arrière cassés', 'eclairage'],
        ['pare-choc enfoncé', 'carrosserie'],
        ['pédale de frein molle', 'freins'],

        // Négations
        ['pas de voyant huile', null],
        ['pas de frein mou', null],
        ['aucune fuite de gasoil', null],
        ['sans voyant moteur', null],
        ['jamais de surchauffe', null],

        // Mots entiers
        ['bruit dans la voiture', null],
        ['huileuse sur le pare-brise', null],
        ['mouchoir sous le siege', null],
        ['feuille collee sur la portiere', null],

        // Priorité : fuite d'huile donne fuite, pas huile
        ['fuite d’huile au sol et manque huile', 'fuite'],
        ['voyant huile et fuite huile', 'fuite'],

        // Deux conseils en conflit
        ['voyant moteur et pression pneu', null], // deux orange
        ['voyant huile et voyant batterie', null], // deux rouges
        ['voyant huile et portiere rayee', 'huile'], // un seul rouge + un orange -> rouge gardé
        ['fuite de carburant et ampoule grillee', 'fuite'], // un seul rouge + un orange -> rouge gardé

        // Voyant orange écarte les voyants rouges
        ['voyant huile orange', null],
        ['voyant frein orange', null],
        ['voyant batterie orange', null],
        ['voyant temperature orange', null],
        ['voyant moteur orange', 'moteur'],

        // Texte vide / trop court
        ['', null],
        ['ok', null],
      ];

      const echecs = [];
      for (const [texte, attendu] of cas) {
        const recu = conseilSelonTexte(texte);
        if (recu !== attendu) {
          echecs.push({ texte, attendu, recu });
        }
      }

      const codesJs = Object.keys(CONSEILS).sort();
      const niveauxJs = Object.fromEntries(codesJs.map((c) => [c, CONSEILS[c].niveau]));
      const gravitesJs = Object.fromEntries(codesJs.map((c) => [c, CONSEILS[c].gravite]));
      return { echecs, codesJs, niveauxJs, gravitesJs };
    });

    assert.deepEqual(resultat.echecs, [], `Échecs de détection : ${JSON.stringify(resultat.echecs, null, 2)}`);
    assert.equal(resultat.codesJs.length, 12, 'Le catalogue JS doit contenir exactement 12 codes');

    // Parité exacte des codes, niveaux et gravités entre JS et PHP.
    const phpOut = execFileSync('php', [
      '-r',
      `require ${JSON.stringify(path.join(ROOT, 'src', 'Support', 'ConseilsAnomalie.php'))};
       use PrimeFleet\\Support\\ConseilsAnomalie;
       $codes = array_keys(ConseilsAnomalie::NIVEAUX);
       sort($codes);
       $niveaux = [];
       $gravites = [];
       foreach ($codes as $c) {
         $niveaux[$c] = ConseilsAnomalie::niveau($c);
         $gravites[$c] = ConseilsAnomalie::gravite($c);
       }
       echo json_encode(['codes' => $codes, 'niveaux' => $niveaux, 'gravites' => $gravites]);`,
    ], { encoding: 'utf8' });
    const php = JSON.parse(phpOut);

    assert.deepEqual(resultat.codesJs, php.codes, 'Les codes JS et PHP doivent être identiques');
    assert.deepEqual(resultat.niveauxJs, php.niveaux, 'Les niveaux JS et PHP doivent être identiques');
    assert.deepEqual(resultat.gravitesJs, php.gravites, 'Les gravités JS et PHP doivent être identiques');
  } finally {
    await browser.close();
  }
});
