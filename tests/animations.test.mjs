// Suite Playwright : les mouvements s'ouvrent, se ferment, s'interrompent et ne laissent rien derrière eux.

import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_URL, apiCall, chromium, iconeDock, inscrire, nettoyer, recharger, viderLimites } from './support/navigateur.mjs';

const PREFIXE = `animations.${Date.now()}.`;

/** Attend la fin de tous les mouvements : plus de ressort en cours ni de voile qui s'en va. */
async function auRepos(page) {
  await page.waitForTimeout(150);
  // Plus rien de marqué, et fenêtres et feuilles immobiles pendant plusieurs images.
  // Le compteur repart de zéro à chaque attente : un fondu, qui ne déplace rien, a le temps de finir.
  await page.evaluate(() => new Promise((ok) => { window.pfVu = undefined; window.pfFige = 0; requestAnimationFrame(() => requestAnimationFrame(ok)); }));
  await page.waitForFunction(() => {
    const vu = [...document.querySelectorAll('.pf-win, .pf-voile .pf-feuille, .pf-page-cadre')]
      .map((n) => { const r = n.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].join(); }).join('|');
    window.pfFige = vu === window.pfVu ? (window.pfFige ?? 0) + 1 : 0;
    window.pfVu = vu;
    return window.pfFige >= 6 && !document.querySelector('.pf-en-mouvement, .is-sortie, .pf-page-cadre.is-vol, .pf-win.is-animating, .pf-win[style*="border-radius"]');
  }, null, { polling: 'raf', timeout: 8000 });
  await page.waitForTimeout(250);
}

/** Ce qu'un mouvement aurait oublié : styles en ligne, calques, éléments restés masqués. */
const restes = (page) => page.evaluate(() => ({
  styles: [...document.querySelectorAll('[style]')]
    .filter((n) => !n.closest('.pf-dockm'))
    .filter((n) => /(^|; )(transform|clip-path|opacity|visibility|scale|will-change)\s*:/.test(n.getAttribute('style')))
    .map((n) => `${n.tagName}.${n.className} {${n.getAttribute('style')}}`),
  calques: document.querySelectorAll('body div[aria-hidden="true"][style*="position: fixed"]').length,
}));

const net = async (page, etape) => {
  await auRepos(page);
  assert.deepEqual(await restes(page), { styles: [], calques: 0 }, etape);
};

const visibles = (page, selecteur) => page.locator(selecteur).filter({ visible: true });

/** Clique un bouton d'un pop-up qui en ouvre un autre, et suit le second image par image. */
async function enchainer(page, bouton) {
  await page.evaluate(() => {
    document.querySelectorAll('.pf-voile').forEach((v) => { v.dataset.avant = '1'; });
    window.pfSuite = new Promise((ok) => {
      const images = []; const reculs = []; let debut = null; let tours = 0;
      const lire = () => setTimeout(() => {
        const n = [...document.querySelectorAll('.pf-voile:not(.is-sortie):not([data-avant]) .pf-feuille')].pop();
        document.querySelectorAll('.pf-scene, .pf-page, .pf-page-cadre').forEach((e) => {
          const echelle = e.style.transform.match(/^scale\(([\d.]+)/);
          if (echelle) reculs.push(Number(echelle[1]));
        });
        if (n) {
          debut ??= performance.now();
          const r = n.getBoundingClientRect();
          images.push([r.x, r.y, r.width, r.height, n.style.clipPath, n.style.opacity].join());
        }
        tours += 1;
        if (tours < 600 && (debut === null || performance.now() - debut < 1500)) requestAnimationFrame(lire);
        else ok({ images, reculs });
      }, 0);
      requestAnimationFrame(lire);
    });
  });
  await bouton.click();
  return page.evaluate(() => window.pfSuite);
}

/** Le second pop-up bouge dès ses premières images. */
function bouge({ images }, etape) {
  assert.ok(images.length > 10, `${etape} : second pop-up absent`);
  assert.ok(new Set(images.slice(0, 6)).size >= 4, `${etape} : second pop-up apparu d’un coup`);
  assert.notEqual(images[0], images.at(-1), etape);
}

async function preparer(browser, options) {
  const contexte = await browser.newContext(options);
  await contexte.addInitScript(() => {
    sessionStorage.setItem('pf_accueil_v2_vu', '1');
    localStorage.setItem('pf-installation-vue', '1');
  });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erreurs.push(m.text()); });
  await page.goto(APP_URL);
  return { contexte, page, erreurs };
}

test('animations : ouvrir, fermer, interrompre, sans rien laisser', { timeout: 200000 }, async (t) => {
  viderLimites();
  const browser = await chromium.launch();
  const email = `${PREFIXE}hamdi@pftest.local`;
  const motDePasse = 'PasswordRecette2026';
  t.after(async () => { await browser.close(); nettoyer(PREFIXE); });

  const bureau = await preparer(browser, { viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  const { page } = bureau;
  const csrf = await inscrire(page, email, { motDePasse });
  const vehicule = await apiCall(page, 'vehicules.create', {
    csrf,
    body: { marque: 'Renault', modele: 'Master', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: 86420 },
  });
  assert.ok(vehicule.status < 300, JSON.stringify(vehicule.json));
  // La grille de widgets demande au moins un véhicule et un conducteur.
  const conducteur = await apiCall(page, 'equipe.create', { csrf, body: { prenom: 'Sara', nom: 'Martin', email: `${PREFIXE}sara@pftest.local`, role: 'conducteur' } });
  assert.ok(conducteur.status < 300, JSON.stringify(conducteur.json));
  await recharger(page);
  await net(page, 'accueil');

  const fenetre = page.locator('.pf-win[aria-label="Véhicules"]');
  const feu = (nom) => fenetre.locator(`[data-feu="${nom}"]`);
  const dock = () => iconeDock(page, 'Véhicules').first();

  await t.test('fenêtre : ouvrir, agrandir, réduire, revenir, fermer', async () => {
    await dock().click();
    await net(page, 'ouverte');
    const depart = await fenetre.boundingBox();
    await feu('agrandir').click();
    await net(page, 'agrandie');
    await feu('agrandir').click();
    await net(page, 'restaurée');
    assert.deepEqual(await fenetre.boundingBox(), depart);
    await feu('reduire').click();
    await net(page, 'réduite');
    await dock().click();
    await net(page, 'revenue');
    await feu('fermer').click();
    await net(page, 'fermée');
    assert.equal(await visibles(page, '.pf-win[aria-label="Véhicules"]').count(), 0);
  });

  await t.test('fenêtre : rouvrir pendant la fermeture, fermer pendant l’ouverture', async () => {
    await dock().click();
    await auRepos(page);
    await feu('fermer').click();
    await page.waitForTimeout(80);
    await dock().click();
    await net(page, 'rouverte pendant la fermeture');
    assert.equal(await visibles(page, '.pf-win[aria-label="Véhicules"]').count(), 1);
    await feu('fermer').click();
    await net(page, 'fermée');
    await dock().click();
    await page.waitForTimeout(100);
    await feu('fermer').click();
    await net(page, 'fermée pendant l’ouverture');
    assert.equal(await visibles(page, '.pf-win[aria-label="Véhicules"]').count(), 0);
  });

  await t.test('formulaire : naît du bouton et lui rend le focus', async () => {
    await dock().click();
    await auRepos(page);
    const ajouter = fenetre.locator('button:text-is("Ajouter")').first();
    await ajouter.focus();
    await page.keyboard.press('Enter');
    await page.locator('.pf-voile .pf-feuille').waitFor();
    await auRepos(page);
    await page.keyboard.press('Escape');
    await net(page, 'formulaire fermé');
    assert.equal(await page.locator('.pf-voile').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Ajouter');
    await ajouter.click();
    await page.waitForTimeout(100);
    await page.keyboard.press('Escape');
    await net(page, 'formulaire fermé pendant l’ouverture');
    assert.equal(await page.locator('.pf-voile').count(), 0);
    await feu('fermer').click();
    await net(page, 'fenêtre fermée');
  });

  await t.test('détail d’un widget : ouvrir, passer en fenêtre, revenir dans le widget', async () => {
    // Un compte neuf s'ouvre sur la fenêtre Accueil : la fermer découvre les widgets.
    const bienvenue = page.locator('.pf-win[aria-label="Accueil"] [data-feu="fermer"]');
    if (await bienvenue.isVisible()) await bienvenue.click();
    await net(page, 'bureau découvert');
    const widget = visibles(page, '.pf-grille-widgets [data-widget="flotte"]').first();
    await widget.click();
    await page.locator('.pf-voile .pf-feuille').waitFor();
    await auRepos(page);
    await page.keyboard.press('Escape');
    await net(page, 'détail fermé');
    await widget.click();
    await page.locator('.pf-voile .pf-feuille').waitFor();
    await auRepos(page);
    await page.locator('.pf-voile .pf-feuille button').filter({ hasText: /^Ouvrir/ }).last().click();
    await net(page, 'détail passé en fenêtre');
    assert.equal(await page.locator('.pf-voile').count(), 0);
    const ouverte = page.locator('.pf-win[aria-label="Véhicules"]');
    await ouverte.locator('[data-feu="fermer"]').click();
    await net(page, 'fenêtre revenue dans le widget');
    assert.equal(await visibles(page, '.pf-win[aria-label="Véhicules"]').count(), 0);
  });

  await t.test('téléphone : page puis retour', async () => {
    const poche = await preparer(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    const p = poche.page;
    await apiCall(p, 'auth.login', { body: { email, password: motDePasse, rester_connecte: false } });
    await recharger(p);
    await net(p, 'accueil du téléphone');
    await iconeDock(p, 'Véhicules').first().click();
    await net(p, 'onglet ouvert');
    await visibles(p, '.pf-pages main button:has-text("Master")').first().click();
    await net(p, 'fiche ouverte');
    await visibles(p, '.pf-pages main button[aria-label^="Retour"]').last().click();
    await net(p, 'retour à la liste');
    await visibles(p, '.pf-pages main button:has-text("Master")').first().click();
    await p.waitForTimeout(250);
    await visibles(p, '.pf-pages main button[aria-label^="Retour"]').last().click();
    await net(p, 'retour pendant l’ouverture');
    await iconeDock(p, 'Accueil').first().click();
    await net(p, 'retour à l’accueil');
    assert.equal(await p.locator('.pf-page-cadre').count(), 1);
    assert.deepEqual(poche.erreurs, []);
    await poche.contexte.close();
  });

  await t.test('un pop-up qui en ouvre un autre : le second bouge, ordinateur et téléphone', async () => {
    const ordi = await preparer(browser, { viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    const o = ordi.page;
    await apiCall(o, 'auth.login', { body: { email, password: motDePasse, rester_connecte: false } });
    await recharger(o);
    await iconeDock(o, 'Sinistres et amendes').first().click();
    await net(o, 'fenêtre Sinistres');
    await visibles(o, '.pf-win[aria-label="Sinistres et amendes"] button:text-is("Ajouter")').first().click();
    await auRepos(o);
    const surOrdi = await enchainer(o, visibles(o, '.pf-voile button:text-is("Un sinistre")').first());
    bouge(surOrdi, 'amende puis sinistre');
    // L'arrière-plan reste reculé : il ne revient pas pour repartir.
    assert.ok(Math.max(...surOrdi.reculs) < 0.983, `recul : ${Math.max(...surOrdi.reculs)}`);
    assert.deepEqual(ordi.erreurs, []);
    await ordi.contexte.close();

    const poche = await preparer(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    const p = poche.page;
    await apiCall(p, 'auth.login', { body: { email, password: motDePasse, rester_connecte: false } });
    await recharger(p);
    await iconeDock(p, 'Conducteurs').first().click();
    await net(p, 'onglet Conducteurs');
    await visibles(p, '.pf-pages main button:has-text("Sara")').first().click({ button: 'right' });
    await auRepos(p);
    const surTel = await enchainer(p, visibles(p, '.pf-voile button:has-text("Modifier")').first());
    bouge(surTel, 'actions puis Modifier');
    assert.ok(Math.max(...surTel.reculs) < 0.945, `recul : ${Math.max(...surTel.reculs)}`);
    assert.deepEqual(poche.erreurs, []);
    await poche.contexte.close();
  });

  await t.test('mouvement réduit : des fondus seulement', async () => {
    const reduit = await preparer(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    const p = reduit.page;
    await apiCall(p, 'auth.login', { body: { email, password: motDePasse, rester_connecte: false } });
    await recharger(p);
    await p.evaluate(() => {
      window.pfFormes = [];
      const noter = () => {
        for (const n of document.querySelectorAll('[style]')) {
          if (!n.closest('.pf-dockm') && /clip-path: inset|transform: (translate|scale|matrix)/.test(n.getAttribute('style'))) window.pfFormes.push(n.className);
        }
        requestAnimationFrame(noter);
      };
      noter();
    });
    await iconeDock(p, 'Véhicules').first().click();
    await net(p, 'fenêtre ouverte sans mouvement');
    await p.locator('.pf-win[aria-label="Véhicules"] [data-feu="fermer"]').click();
    await net(p, 'fenêtre fermée sans mouvement');
    assert.deepEqual(await p.evaluate(() => [...new Set(window.pfFormes)]), []);
    assert.deepEqual(reduit.erreurs, []);
    await reduit.contexte.close();
  });

  assert.deepEqual(bureau.erreurs, []);
});
