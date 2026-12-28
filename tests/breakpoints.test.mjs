// Contrôle statique : le seuil mobile / ordinateur a une seule source (--pf-bp-mobile-max dans tokens.css)
// et toutes les requêtes @media de largeur du CSS en sont la traduction exacte.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CSS = join(RACINE, 'public', 'assets', 'css');

test('seuil mobile unique entre CSS et JS', () => {
  const tokens = readFileSync(join(CSS, 'tokens.css'), 'utf8');
  const seuil = Number(tokens.match(/--pf-bp-mobile-max:\s*(\d+)/)?.[1]);
  assert.ok(seuil > 0, 'la variable --pf-bp-mobile-max est déclarée dans tokens.css');

  for (const fichier of readdirSync(CSS).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(join(CSS, fichier), 'utf8');
    // L'espace /admin/ a son propre seuil, 820 px (docs/super-admin/PROMPT.md).
    const max = fichier === 'admin.css' ? 820 : seuil;
    for (const m of css.matchAll(/@media\s*\(\s*(max|min)-width:\s*(\d+)px\s*\)/g)) {
      const attendu = m[1] === 'max' ? max : max + 1;
      const largeur = Number(m[2]);
      // Très petits téléphones (mac.css) : resserrement d'un écran, pas un changement d'interface.
      if (largeur === 359) continue;
      assert.equal(largeur, attendu, `${fichier} : @media (${m[1]}-width: ${largeur}px) doit valoir ${attendu}px`);
    }
  }

  const js = readFileSync(join(RACINE, 'public', 'assets', 'js', 'breakpoints.js'), 'utf8');
  assert.match(js, /--pf-bp-mobile-max/, 'breakpoints.js lit la variable CSS');
  assert.doesNotMatch(js, /MOBILE_MAX_WIDTH\s*=\s*\d+/, 'aucune valeur en dur dans breakpoints.js');
});
