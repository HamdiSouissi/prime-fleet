// Suite Playwright : les fenêtres occupent tout l'écran, le dock passe par-dessus, et la fin de
// chaque contenu peut défiler jusqu'au-dessus du dock.
// Gestionnaire puis conducteur, toutes les applications du dock, plusieurs hauteurs d'écran.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const APP_URL = process.env.PF_APP_URL ?? 'http://127.0.0.1:8110/';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1')), '..');
const TAILLES = [[1440, 1080], [1440, 900], [1920, 800], [1536, 700], [1280, 640], [1024, 560]];

function nettoyer(prefix) {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $st = $pdo->prepare('SELECT DISTINCT entreprise_id FROM utilisateurs WHERE email LIKE ?');
    $st->execute([${JSON.stringify(`${prefix}%`)}]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $id) {
      $pdo->prepare('DELETE FROM entreprises WHERE id = ?')->execute([$id]);
    }
  `;
  execFileSync('php', ['-r', php], { stdio: 'inherit' });
}

async function api(page, action, body, csrf = '') {
  const r = await page.evaluate(async ({ action, body, csrf }) => {
    const res = await fetch(`/api/index.php?action=${action}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'X-Requested-With': 'PrimeFleet',
        'Content-Type': 'application/json',
        ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      },
      body: JSON.stringify(body),
    });
    return { status: res.status, json: await res.json() };
  }, { action, body, csrf });
  assert.ok(r.status < 300, `${action} : ${JSON.stringify(r.json)}`);
  return r.json.data;
}

/** Laisse finir les animations d'ouverture et le recalage au redimensionnement. */
async function stabiliser(page) {
  await page.waitForFunction(() => !document.querySelector('.pf-window.is-animating'));
  await page.evaluate(async () => {
    const deuxImages = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await deuxImages();
    await Promise.allSettled([...document.querySelectorAll('.pf-window')].flatMap((w) => w.getAnimations().map((a) => a.finished)));
    await deuxImages();
  });
}

/** Relève tout ce qui serait coupé, ou caché sans recours par le dock. */
async function defauts(page) {
  return page.evaluate(() => {
    const res = [];
    const dockHaut = document.querySelector('.pf-dock').getBoundingClientRect().top;
    const scene = document.querySelector('.pf-stage').getBoundingClientRect();
    if (Math.abs(scene.bottom - window.innerHeight) > 1) {
      res.push(`bande derrière le dock : le bureau s'arrête à ${scene.bottom} px sur ${window.innerHeight}`);
    }
    for (const w of document.querySelectorAll('.pf-window:not(.is-hidden)')) {
      const nom = w.getAttribute('aria-label');
      const r = w.getBoundingClientRect();
      if (r.top < 30) res.push(`${nom} : barre de titre sous la barre de menus (${r.top} px)`);
      if (r.top + 40 > dockHaut) res.push(`${nom} : barre de titre cachée par le dock`);
      // Défilé jusqu'au bout, le dernier élément de chaque zone doit être visible au-dessus du dock.
      const defile = (n) => /auto|scroll/.test(getComputedStyle(n).overflowY);
      const zoneDe = (n) => { let p = n.parentElement; while (p !== w && !defile(p)) p = p.parentElement; return p; };
      for (const e of w.querySelectorAll('*')) {
        if (!defile(e) || e.clientHeight === 0) continue;
        if (e.getBoundingClientRect().top + 60 > dockHaut) continue;
        const avant = e.scrollTop;
        e.scrollTop = e.scrollHeight;
        const feuilles = [...e.querySelectorAll('*')].filter((f) => f.children.length === 0 && f.textContent.trim() && f.offsetParent !== null && zoneDe(f) === e);
        const bas = Math.max(0, ...feuilles.map((f) => f.getBoundingClientRect().bottom));
        if (bas > dockHaut + 1) res.push(`${nom} : fin de .${e.className} cachée par le dock (${bas} > ${dockHaut})`);
        e.scrollTop = avant;
      }
    }
    const grille = document.querySelector('.pf-v2-grid');
    if (grille) {
      grille.scrollTop = grille.scrollHeight;
      const bas = Math.max(...[...grille.children].map((c) => c.getBoundingClientRect().bottom));
      if (bas > dockHaut) res.push(`widgets : la dernière rangée reste cachée (${bas} > ${dockHaut})`);
      grille.scrollTop = 0;
    }
    return res;
  });
}

async function glisser(page, fenetre, dx, dy) {
  const b = await fenetre.boundingBox();
  // Zone libre du bandeau, juste au-dessus du contenu.
  const x = b.x + 80;
  const y = b.y + 5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 4 });
  await page.mouse.up();
}

async function verifierTaille(page, [width, height], applications) {
  const erreurs = [];
  const controler = async (etape) => {
    await stabiliser(page);
    erreurs.push(...(await defauts(page)).map((d) => `[${width}×${height} ${etape}] ${d}`));
  };
  await page.setViewportSize({ width, height });
  await page.reload({ waitUntil: 'networkidle' });
  await controler('accueil');
  for (const nom of applications) {
    await page.click(`.pf-dock-app[aria-label="${nom}"]`);
    const fenetre = page.locator(`.pf-window[aria-label="${nom}"]`);
    await fenetre.waitFor();
    await page.waitForLoadState('networkidle');
    await controler(nom);
    await glisser(page, fenetre, 60, height);
    await controler(`${nom} glissée en bas`);
    const { y } = await fenetre.boundingBox();
    if (Math.abs(y - (height - 96 - 46)) > 1) {
      erreurs.push(`[${width}×${height} ${nom}] ne descend pas librement (haut à ${y} px)`);
    }
    const agrandir = fenetre.locator('.pf-dot-btn.is-max');
    await agrandir.click();
    await controler(`${nom} agrandie`);
    const plein = await fenetre.boundingBox();
    if (plein.y !== 30 || plein.height !== height - 30 || plein.width !== width) erreurs.push(`[${width}×${height} ${nom}] agrandie sans remplir l'écran`);
    await agrandir.click();
    await stabiliser(page);
    if (nom !== 'Prime Fleet') await fenetre.locator('.pf-dot-btn').first().click();
    await page.waitForTimeout(220);
  }
  return erreurs;
}

async function verifierRedimensionnement(page, applications) {
  // Fenêtres déjà ouvertes quand l'écran rétrécit puis s'agrandit.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.click(`.pf-dock-app[aria-label="${applications[1]}"]`);
  await stabiliser(page);
  const fenetre = page.locator(`.pf-window[aria-label="${applications[1]}"]`);
  const avant = await fenetre.boundingBox();
  await page.setViewportSize({ width: 1100, height: 600 });
  await stabiliser(page);
  const erreurs = (await defauts(page)).map((d) => `[écran rétréci] ${d}`);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await stabiliser(page);
  assert.deepEqual(await fenetre.boundingBox(), avant, 'la fenêtre retrouve sa taille quand l’écran s’agrandit');
  return erreurs;
}

/** Formulaire plus haut que la fenêtre : il doit défiler jusqu'à ses boutons. */
async function verifierFormulaire(page) {
  await page.setViewportSize({ width: 1280, height: 640 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.click('.pf-dock-app[aria-label="Véhicules"]');
  const fenetre = page.locator('.pf-window[aria-label="Véhicules"]');
  await fenetre.locator('button.pf-btn', { hasText: /^Modifier/ }).first().click();
  await fenetre.locator('.pf-dot-btn.is-min').click({ trial: true, timeout: 3000 });
  const bouton = fenetre.locator('.pf-sheet .pf-shf button').last();
  await bouton.waitFor();
  await stabiliser(page);
  // Molette et non défilement par script : une zone `overflow: hidden` ne compterait pas.
  await fenetre.locator('.pf-sheet').hover({ position: { x: 100, y: 20 } });
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(300);
  const b = await bouton.boundingBox();
  const dock = await page.locator('.pf-dock').boundingBox();
  assert.ok(b.y + b.height <= dock.y, 'les boutons du formulaire restent atteignables');
}

/** Plusieurs fenêtres ouvertes : chacune se ferme et se réduit d'un seul clic, même en arrière-plan. */
async function verifierPlusieursFenetres(page, applications) {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.reload({ waitUntil: 'networkidle' });
  const fenetreDe = (nom) => page.locator(`.pf-window[aria-label="${nom}"]`);
  const [, premiere, deuxieme] = applications;
  await page.click(`.pf-dock-app[aria-label="${premiere}"]`);
  await page.waitForLoadState('networkidle');
  await stabiliser(page);
  await glisser(page, fenetreDe(premiere), 40, 500);
  await page.click(`.pf-dock-app[aria-label="${deuxieme}"]`);
  await page.waitForLoadState('networkidle');
  await stabiliser(page);

  // Un contenu situé sous l'écran prend le focus : le bureau ne doit pas défiler.
  await fenetreDe(premiere).evaluate((w) => {
    const cible = document.createElement('button');
    cible.style.cssText = 'position:absolute;bottom:0;left:0';
    w.append(cible);
    cible.scrollIntoView();
    cible.focus();
    cible.remove();
  });
  assert.equal(await page.evaluate(() => document.querySelector('.pf-stage').scrollTop), 0, 'le bureau ne défile pas');

  // Clic lent, à 1 px du bord du bouton, sur la fenêtre d'arrière-plan.
  const cliquer = async (nom, classe) => {
    const b = await fenetreDe(nom).locator(`.pf-dot-btn${classe}`).first().boundingBox();
    await page.mouse.move(b.x + 1.5, b.y + 6);
    await page.mouse.down();
    await page.waitForTimeout(80);
    await page.mouse.up();
    await fenetreDe(nom).waitFor({ state: 'hidden', timeout: 5000 });
  };
  await glisser(page, fenetreDe(deuxieme), 200, 100);
  await fenetreDe('Prime Fleet').locator('.pf-wbar h3').click();
  await glisser(page, fenetreDe('Prime Fleet'), 700, 300);
  await cliquer(deuxieme, '.is-min');
  await cliquer(premiere, '');
  assert.equal(await fenetreDe(premiere).count(), 0, `${premiere} se ferme`);
  assert.equal(await fenetreDe(deuxieme).count(), 1, `${deuxieme} est réduite, pas fermée`);

  // Rouverte depuis le dock, une fenêtre réduite revient entière et reste visible.
  await page.click(`.pf-dock-app[aria-label="${deuxieme}"]`);
  await stabiliser(page);
  await page.waitForTimeout(300);
  const revenue = await fenetreDe(deuxieme).evaluate((w) => ({
    largeur: Math.round(w.getBoundingClientRect().width), voulue: w.offsetWidth, opacite: getComputedStyle(w).opacity,
  }));
  // Réduire puis rouvrir avant la fin : le génie repart en sens inverse, sans laisser de copie.
  await fenetreDe(deuxieme).locator('.pf-dot-btn.is-min').click();
  assert.equal(await page.locator('.pf-genie').count(), 1, 'effet génie en cours');
  await page.waitForTimeout(150);
  await page.click(`.pf-dock-app[aria-label="${deuxieme}"]`);
  await stabiliser(page);
  assert.equal(await page.locator('.pf-genie').count(), 0, 'copie retirée');
  assert.equal(await fenetreDe(deuxieme).evaluate((w) => getComputedStyle(w).opacity), '1', `${deuxieme} revient après interruption`);

  // Animations réduites par le système : simple fondu, aucun génie.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fenetreDe(deuxieme).locator('.pf-dot-btn.is-min').click();
  assert.equal(await page.locator('.pf-genie').count(), 0, 'pas de génie en animations réduites');
  await fenetreDe(deuxieme).waitFor({ state: 'hidden', timeout: 5000 });

  assert.deepEqual(revenue, { largeur: revenue.voulue, voulue: revenue.voulue, opacite: '1' }, `${deuxieme} revient du dock`);
}

/** Une page par taille, en parallèle, dans la session déjà ouverte de `page`. */
async function verifierRole(page, applications, autres = []) {
  const enPage = async (verifier) => {
    const p = await page.context().newPage();
    await p.goto(APP_URL, { waitUntil: 'networkidle' });
    try { return await verifier(p); } finally { await p.close(); }
  };
  const resultats = await Promise.all([
    ...TAILLES.map((taille) => enPage((p) => verifierTaille(p, taille, applications))),
    enPage((p) => verifierRedimensionnement(p, applications)),
    enPage((p) => verifierPlusieursFenetres(p, applications)).then(() => []),
    ...autres.map(async (verifier) => { await enPage(verifier); return []; }),
  ]);
  assert.deepEqual(resultats.flat(), []);
}

test('Dock par-dessus les fenêtres : tout l’écran et tout le contenu accessibles, gestionnaire et conducteur', async (t) => {
  const prefix = `dock.${Date.now()}.`;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const { csrf } = await api(page, 'auth.signup', {
      entreprise_nom: 'Transports Martin', prenom: 'Hamdi', nom: 'Martin', email: `${prefix}g@pftest.local`,
      password: 'PasswordDock2026', cgu_acceptees: true, form_opened_at: Math.floor(Date.now() / 1000) - 5,
    });
    const vehicules = [];
    for (let i = 0; i < 14; i += 1) {
      const v = await api(page, 'vehicules.create', {
        marque: 'Renault', modele: `Master ${i + 1}`, plaque: `GE-${482 + i}-KL`, categorie: 'utilitaire',
        energie: 'diesel', annee: 2021, kilometrage: 86420 + i,
      }, csrf);
      vehicules.push(v.vehicule.id);
    }
    const mail = `${prefix}c@pftest.local`;
    const cree = await api(page, 'equipe.create', { prenom: 'Karim', nom: 'Benali', email: mail, permis_categories: ['B'] }, csrf);
    await api(page, 'affectations.assign', { vehicule_id: vehicules[0], conducteur_id: cree.utilisateur.id, debut: '2025-03-04' }, csrf);

    await t.test('gestionnaire', () => verifierRole(page, [
      'Prime Fleet', 'Véhicules', 'Conducteurs', 'Échéances', 'Coûts', 'Sinistres et amendes', 'Réglages',
    ], [verifierFormulaire]));

    await api(page, 'auth.logout', {}, csrf);
    const temporaire = cree.mot_de_passe_temporaire;
    const session = await api(page, 'auth.login', { email: mail, password: temporaire, rester_connecte: false });
    await api(page, 'auth.password', { current_password: temporaire, new_password: 'KarimDock2026x' }, session.csrf);
    await t.test('conducteur', () => verifierRole(page, [
      'Prime Fleet', 'Mon véhicule', 'Mes factures', 'Réglages',
    ]));
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
