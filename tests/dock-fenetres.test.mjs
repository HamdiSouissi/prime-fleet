// Suite Playwright : les fenêtres occupent tout l'écran, le dock passe par-dessus, et la fin de
// chaque contenu peut défiler jusqu'au-dessus du dock.
// Gestionnaire puis conducteur, toutes les applications du dock, plusieurs hauteurs d'écran.

import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_URL, apiCall, chromium, echapper, iconeDock, nettoyer } from './support/navigateur.mjs';

const TAILLES = [[1440, 1080], [1440, 900], [1920, 800], [1536, 700], [1280, 640], [1024, 560]];

async function api(page, action, body, csrf = '') {
  const r = await apiCall(page, action, { body, csrf });
  assert.ok(r.status < 300, `${action} : ${JSON.stringify(r.json)}`);
  return r.json.data;
}

const fenetreDe = (page, nom) => page.locator(`.pf-win[aria-label="${nom}"]`);

/** Laisse finir les mouvements : plus rien de marqué, et fenêtres et feuilles immobiles. */
async function stabiliser(page) {
  await page.waitForTimeout(100);
  // Repartir de zéro, puis laisser passer deux images (recalage au redimensionnement).
  await page.evaluate(() => new Promise((ok) => { window.pfVu = undefined; window.pfFige = 0; requestAnimationFrame(() => requestAnimationFrame(ok)); }));
  await page.waitForFunction(() => {
    const vu = [...document.querySelectorAll('.pf-win, .pf-voile .pf-feuille')]
      .map((n) => { const r = n.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].join(); }).join('|');
    window.pfFige = vu === window.pfVu ? (window.pfFige ?? 0) + 1 : 0;
    window.pfVu = vu;
    return window.pfFige >= 6 && !document.querySelector('.pf-win.is-animating, .pf-win[style*="border-radius"], .pf-en-mouvement, .is-sortie');
  }, null, { polling: 'raf' });
}

/** Relève tout ce qui serait coupé, ou caché sans recours par le dock. */
async function defauts(page) {
  return page.evaluate(() => {
    const res = [];
    const dockHaut = document.querySelector('.pf-dockm').getBoundingClientRect().top;
    const scene = document.querySelector('.pf-scene').getBoundingClientRect();
    if (Math.abs(scene.bottom - window.innerHeight) > 1) {
      res.push(`bande derrière le dock : le bureau s'arrête à ${scene.bottom} px sur ${window.innerHeight}`);
    }
    for (const w of document.querySelectorAll('.pf-win:not(.is-hidden)')) {
      const nom = w.getAttribute('aria-label');
      const r = w.getBoundingClientRect();
      if (r.top < 32) res.push(`${nom} : barre de titre sous la barre de menus (${r.top} px)`);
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
    const grille = document.querySelector('.pf-grille-widgets');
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
    await iconeDock(page, nom).click();
    const fenetre = fenetreDe(page, nom);
    await fenetre.waitFor();
    await page.waitForLoadState('networkidle');
    await controler(nom);
    await glisser(page, fenetre, 60, height);
    await controler(`${nom} glissée en bas`);
    const { y } = await fenetre.boundingBox();
    // Il reste toujours un bandeau (60 px) entre le haut de la fenêtre et la zone du dock.
    const zoneDock = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.pf-scene')).getPropertyValue('--pf-dock-zone')));
    if (Math.abs(y - (height - zoneDock - 60)) > 1) {
      erreurs.push(`[${width}×${height} ${nom}] ne descend pas librement (haut à ${y} px)`);
    }
    const agrandir = fenetre.locator('[data-feu="agrandir"]');
    await agrandir.click();
    await controler(`${nom} agrandie`);
    const plein = await fenetre.boundingBox();
    if (plein.y !== 32 || plein.height !== height - 32 || plein.width !== width) erreurs.push(`[${width}×${height} ${nom}] agrandie sans remplir l'écran`);
    await agrandir.click();
    await stabiliser(page);
    if (nom !== 'Accueil') await fenetre.locator('[data-feu="fermer"]').click();
    await page.waitForTimeout(220);
  }
  return erreurs;
}

async function verifierRedimensionnement(page, applications) {
  // Fenêtres déjà ouvertes quand l'écran rétrécit puis s'agrandit.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload({ waitUntil: 'networkidle' });
  await iconeDock(page, applications[1]).click();
  await stabiliser(page);
  const fenetre = fenetreDe(page, applications[1]);
  const avant = await fenetre.boundingBox();
  await page.setViewportSize({ width: 1100, height: 600 });
  await stabiliser(page);
  const erreurs = (await defauts(page)).map((d) => `[écran rétréci] ${d}`);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await stabiliser(page);
  assert.deepEqual(await fenetre.boundingBox(), avant, 'la fenêtre retrouve sa taille quand l’écran s’agrandit');
  return erreurs;
}

/** Formulaire sur un écran bas : la feuille tient dans l'écran et ses boutons restent atteignables. */
async function verifierFormulaire(page) {
  await page.setViewportSize({ width: 1280, height: 640 });
  await page.reload({ waitUntil: 'networkidle' });
  await iconeDock(page, 'Véhicules').click();
  const fenetre = fenetreDe(page, 'Véhicules');
  await fenetre.locator('button:text-is("Modifier")').first().click();
  const feuille = page.locator('.pf-voile').last();
  const enregistrer = feuille.locator('[data-principal]').last();
  await enregistrer.waitFor();
  await stabiliser(page);
  // Molette et non défilement par script : une zone `overflow: hidden` ne compterait pas.
  await page.mouse.move(640, 300);
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(300);
  const b = await enregistrer.boundingBox();
  assert.ok(b.y >= 0 && b.y + b.height <= 640, 'les boutons du formulaire restent atteignables');
  // La feuille est par-dessus le dock : le bouton reçoit bien le clic.
  await enregistrer.click({ trial: true, timeout: 3000 });
  await echapper(page);
}

/**
 * Après un clic sur « fermer » ou « réduire » : la prise en compte, puis la disparition de la fenêtre
 * à la fin de l'animation, lente sur une machine chargée.
 */
async function attendreSortie(page, nom, feu) {
  await page.waitForFunction(([n, f]) => {
    const w = document.querySelector(`.pf-win[aria-label="${n}"]`);
    return !w || (f === 'fermer' ? w.style.pointerEvents === 'none' : w.matches('.is-animating, .is-hidden'));
  }, [nom, feu], { timeout: 5000 });
  await fenetreDe(page, nom).waitFor({ state: 'hidden', timeout: 30000 });
}

/** Plusieurs fenêtres ouvertes : chacune se ferme et se réduit d'un seul clic, même en arrière-plan. */
async function verifierPlusieursFenetres(page, applications) {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.reload({ waitUntil: 'networkidle' });
  const [, premiere, deuxieme] = applications;
  await iconeDock(page, premiere).click();
  await page.waitForLoadState('networkidle');
  await stabiliser(page);
  await glisser(page, fenetreDe(page, premiere), 40, 500);
  await iconeDock(page, deuxieme).click();
  await page.waitForLoadState('networkidle');
  await stabiliser(page);

  // Un contenu situé sous l'écran prend le focus : le bureau ne doit pas défiler.
  await fenetreDe(page, premiere).evaluate((w) => {
    const cible = document.createElement('button');
    cible.style.cssText = 'position:absolute;bottom:0;left:0';
    w.append(cible);
    cible.scrollIntoView();
    cible.focus();
    cible.remove();
  });
  assert.equal(await page.evaluate(() => document.querySelector('.pf-scene').scrollTop), 0, 'le bureau ne défile pas');

  // Clic lent, à 1 px du bord du bouton, sur la fenêtre d'arrière-plan.
  const cliquer = async (nom, feu) => {
    const b = await fenetreDe(page, nom).locator(`[data-feu="${feu}"]`).boundingBox();
    await page.mouse.move(b.x + 1.5, b.y + 6);
    await page.mouse.down();
    await page.waitForTimeout(80);
    await page.mouse.up();
    await attendreSortie(page, nom, feu);
  };
  await glisser(page, fenetreDe(page, deuxieme), 200, 100);
  await fenetreDe(page, 'Accueil').click({ position: { x: 300, y: 5 } });
  await glisser(page, fenetreDe(page, 'Accueil'), 700, 300);
  await cliquer(deuxieme, 'reduire');
  await cliquer(premiere, 'fermer');
  assert.equal(await fenetreDe(page, premiere).count(), 0, `${premiere} se ferme`);
  assert.equal(await fenetreDe(page, deuxieme).count(), 1, `${deuxieme} est réduite, pas fermée`);

  // Rouverte depuis le dock, une fenêtre réduite revient entière et reste visible.
  await iconeDock(page, deuxieme).click();
  await stabiliser(page);
  await page.waitForTimeout(300);
  const revenue = await fenetreDe(page, deuxieme).evaluate((w) => ({
    largeur: Math.round(w.getBoundingClientRect().width), voulue: w.offsetWidth, opacite: getComputedStyle(w).opacity,
  }));
  // Réduire puis rouvrir avant la fin : le génie repart en sens inverse, sans laisser de copie.
  await fenetreDe(page, deuxieme).locator('[data-feu="reduire"]').click();
  assert.equal(await page.locator('.pf-genie').count(), 1, 'effet génie en cours');
  await page.waitForTimeout(150);
  await iconeDock(page, deuxieme).click();
  await stabiliser(page);
  assert.equal(await page.locator('.pf-genie').count(), 0, 'copie retirée');
  assert.equal(await fenetreDe(page, deuxieme).evaluate((w) => getComputedStyle(w).opacity), '1', `${deuxieme} revient après interruption`);

  // Animations réduites par le système : simple fondu, aucun génie.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fenetreDe(page, deuxieme).locator('[data-feu="reduire"]').click();
  assert.equal(await page.locator('.pf-genie').count(), 0, 'pas de génie en animations réduites');
  await attendreSortie(page, deuxieme, 'reduire');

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
      'Accueil', 'Véhicules', 'Conducteurs', 'Échéances', 'Coûts', 'Sinistres et amendes', 'Réglages',
    ], [verifierFormulaire]));

    await api(page, 'auth.logout', {}, csrf);
    const temporaire = cree.mot_de_passe_temporaire;
    const session = await api(page, 'auth.login', { email: mail, password: temporaire, rester_connecte: false });
    await api(page, 'auth.password', { current_password: temporaire, new_password: 'KarimDock2026x' }, session.csrf);
    await t.test('conducteur', () => verifierRole(page, [
      'Accueil', 'Mon véhicule', 'Réglages',
    ]));
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
