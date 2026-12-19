// Suite Playwright : recette visuelle phase 3 (échéances et alertes), ordinateur 1440×900 et mobile 390×844.
// Données créées par l'API ; contrôle console, CSP, classes CSS orphelines et débordement horizontal.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const APP_URL = process.env.PF_APP_URL ?? 'http://127.0.0.1:8110/';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1')), '..');
const CAP_DIR = path.join(ROOT, 'docs', 'captures', 'tests-phase-3');
const MINI_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\ntrailer<< /Root 1 0 R >>\n%%EOF\n',
  'utf8'
);

fs.mkdirSync(CAP_DIR, { recursive: true });

function cleanupByEmailPrefix(prefix) {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $st = $pdo->prepare('SELECT DISTINCT entreprise_id FROM utilisateurs WHERE email LIKE ?');
    $st->execute([${JSON.stringify(prefix + '%')}]);
    $ids = $st->fetchAll(PDO::FETCH_COLUMN);
    foreach ($ids as $eid) {
      $pdo->prepare('DELETE FROM entreprises WHERE id = ?')->execute([$eid]);
      $dir = ${JSON.stringify(path.join(ROOT, 'storage', 'uploads'))} . DIRECTORY_SEPARATOR . $eid;
      if (is_dir($dir)) {
        foreach (glob($dir . '/*') as $f) @unlink($f);
        @rmdir($dir);
      }
    }
    $pdo->prepare('DELETE FROM tentatives_connexion WHERE email LIKE ?')->execute([${JSON.stringify(prefix + '%')}]);
  `;
  execFileSync('php', ['-r', php], { stdio: 'inherit' });
}

function clearRateLimits() {
  const dir = path.join(ROOT, 'storage', 'cache', 'rate-limit');
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.json')) {
      try { fs.unlinkSync(path.join(dir, f)); } catch {}
    }
  }
}

async function apiCall(page, action, { method = 'POST', body = null, query = null, csrf = '' } = {}) {
  return page.evaluate(async ({ action, method, body, query, csrf }) => {
    const params = new URLSearchParams({ action });
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
      }
    }
    const headers = { 'X-Requested-With': 'PrimeFleet' };
    if (method !== 'GET') headers['Content-Type'] = 'application/json';
    if (csrf) headers['X-CSRF-Token'] = csrf;
    const res = await fetch(`/api/index.php?${params.toString()}`, {
      method,
      credentials: 'same-origin',
      headers,
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    });
    const json = await res.json().catch(() => null);
    return { status: res.status, json };
  }, { action, method, body, query, csrf });
}

/** Vérifie qu'aucune classe pf-* visible dans le DOM n'est orpheline (sans règle CSS chargée). */
async function findOrphanPfClasses(page) {
  return page.evaluate(() => {
    const defined = new Set();
    const visitRules = (rules) => {
      for (const rule of rules || []) {
        if (rule.selectorText) {
          for (const m of rule.selectorText.matchAll(/\.(pf-[a-zA-Z0-9_-]+)/g)) {
            defined.add(m[1]);
          }
        }
        if (rule.cssRules) visitRules(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try { visitRules(sheet.cssRules); } catch {}
    }

    const used = new Set();
    for (const el of document.querySelectorAll('*')) {
      if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      for (const cls of el.classList) {
        if (cls.startsWith('pf-')) used.add(cls);
      }
    }
    return [...used].filter((c) => !defined.has(c)).sort();
  });
}

async function checkNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `[${label}] débordement horizontal détecté (${overflow} px)`);
}


function isoDans(jours) {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

test('Recette visuelle phase 3 : accueils, échéances, actions, réglages, archivés', async () => {
  const prefix = `rec3.${Date.now()}.`;
  const mgrEmail = `${prefix}hamdi@pftest.local`;
  clearRateLimits();
  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const cspViolations = [];
  const orphanClasses = new Set();

  const wire = async (page) => {
    await page.addInitScript(() => {
      window.__pfCsp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__pfCsp.push(`${e.violatedDirective}: ${e.blockedURI}`));
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !/Failed to load resource: the server responded with a status of (400|401|404|409)/.test(msg.text())) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
  };
  const trackCss = async (page) => {
    for (const cls of await findOrphanPfClasses(page)) orphanClasses.add(cls);
  };

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await wire(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });

    const signup = await apiCall(page, 'auth.signup', {
      body: {
        entreprise_nom: 'Transports Martin', prenom: 'Hamdi', nom: 'Martin', email: mgrEmail,
        password: 'PasswordRecette2026', cgu_acceptees: true, form_opened_at: Math.floor(Date.now() / 1000) - 5,
      },
    });
    assert.equal(signup.status, 201, 'inscription gestionnaire OK');
    const csrf = signup.json.data.csrf;

    const v1 = await apiCall(page, 'vehicules.create', {
      csrf, body: { marque: 'Renault', modele: 'Master', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: 86420 },
    });
    const v1Id = v1.json.data.vehicule.id;
    await page.waitForTimeout(1050);
    const v2 = await apiCall(page, 'vehicules.create', {
      csrf, body: { marque: 'Ford', modele: 'Transit', plaque: 'EK-115-QP', categorie: 'utilitaire', energie: 'diesel', annee: 2022, kilometrage: 64905 },
    });
    const v2Id = v2.json.data.vehicule.id;
    const d1 = await apiCall(page, 'equipe.create', {
      csrf, body: { prenom: 'Sara', nom: 'Martin', email: `${prefix}sara@pftest.local`, role: 'conducteur' },
    });
    const d1Id = d1.json.data.utilisateur.id;
    await apiCall(page, 'affectations.assign', { csrf, body: { vehicule_id: v1Id, conducteur_id: d1Id, debut: '2025-03-04' } });

    // Onboarding : l'étape 3 devient active (plus de « Bientôt disponible »).
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-onboarding');
    assert.equal(await page.locator('.pf-onboarding').getByText('Bientôt disponible').count(), 0, 'étape 3 active');
    assert.equal(await page.locator('.pf-onboarding button:has-text("Ajouter une échéance")').count(), 1, 'bouton Ajouter une échéance');

    const types = await apiCall(page, 'echeances.types', { method: 'GET', csrf });
    const typeCt = types.json.data.types.find((t) => t.categorie === 'controle_technique');
    const typeAs = types.json.data.types.find((t) => t.categorie === 'assurance');
    const typePn = types.json.data.types.find((t) => t.categorie === 'pneus');
    const ct = await apiCall(page, 'echeances.create', { csrf, body: { cible_type: 'vehicule', vehicule_id: v1Id, type_id: typeCt.id, date_echeance: isoDans(-2) } });
    assert.equal(ct.status, 201, 'échéance CT en retard créée');
    const as = await apiCall(page, 'echeances.create', { csrf, body: { cible_type: 'vehicule', vehicule_id: v2Id, type_id: typeAs.id, date_echeance: isoDans(4) } });
    assert.equal(as.status, 201, 'échéance assurance créée');
    const pn = await apiCall(page, 'echeances.create', { csrf, body: { cible_type: 'vehicule', vehicule_id: v2Id, type_id: typePn.id, date_echeance: isoDans(20) } });
    const pnId = pn.json.data.echeance.id;
    const rdv = await apiCall(page, 'echeances.rdv', { csrf, body: { id: pnId, date: isoDans(3), heure: '09:00', lieu: 'Norauto Bobigny', prevenir_conducteur: false } });
    assert.equal(rdv.status, 200, 'rendez-vous pris');

    // D1 : accueil du gestionnaire avec les échéances.
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-ah');
    const home = await page.textContent('.pf-ah');
    assert.ok(home.includes('2 échéances') && home.includes('à traiter cette semaine'), 'D1 : 2 échéances à traiter');
    assert.ok(home.includes('Contrôle technique · Renault Master') && home.includes('Prendre RDV'), 'D1 : CT en retard avec Prendre RDV');
    assert.ok(home.includes('Assurance · Ford Transit') && home.includes('Marquer fait'), 'D1 : assurance avec Marquer fait');
    assert.ok(home.includes('RDV pris'), 'D1 : rendez-vous pris');
    assert.equal(await page.locator('.pf-ah-widget').count(), 3, 'D1 : widgets Flotte, Rendez-vous pris et Coût réel (phase 4)');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-accueil-gestionnaire.png') });
    await trackCss(page);

    // Action « Prendre RDV » depuis l'accueil : ouvre Échéances avec la feuille.
    await page.locator('.pf-ah-btn:has-text("Prendre RDV")').click();
    await page.waitForSelector('.pf-sheet');
    assert.ok((await page.textContent('.pf-sheet')).includes('Prendre rendez-vous'), 'feuille Prendre rendez-vous');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    assert.equal(await page.locator('.pf-sheet').count(), 0, 'Échap ferme la feuille');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-echeances-liste.png') });
    await trackCss(page);

    // Vue Année et Mois.
    for (const vue of ['Mois', 'Année']) {
      await page.locator(`.pf-ec-finder button:has-text("${vue}")`).first().click();
      await page.waitForTimeout(250);
      await trackCss(page);
    }

    // Réglages : Rappels et Types.
    await page.keyboard.press('Escape');
    await page.click('.pf-dock-app.pf-icon-grad-settings');
    await page.waitForSelector('text=Rappels et notifications');
    await page.locator('text=Rappels et notifications').first().click();
    await page.waitForSelector('text=Heure d’envoi');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-reglages-rappels.png') });
    await trackCss(page);
    await page.locator('text=Types d’échéances').first().click();
    await page.waitForTimeout(300);
    await trackCss(page);

    // Véhicule archivé : archiver puis restaurer via l'API et voir le filtre Archivés.
    const arch = await apiCall(page, 'vehicules.archive', { csrf, body: { id: v2Id } });
    assert.equal(arch.status, 200, 'véhicule archivé');
    await page.click('.pf-dock-app.pf-icon-grad-vehicles');
    await page.waitForSelector('.pf-window:has-text("Tous les véhicules")');
    await page.locator('.pf-window:has-text("Tous les véhicules") :text("Archivés")').first().click();
    await page.waitForSelector('.pf-window:has-text("Restaurer")');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-vehicules-archives.png') });
    await trackCss(page);
    const rest = await apiCall(page, 'vehicules.restore', { csrf, body: { id: v2Id } });
    assert.equal(rest.status, 200, 'véhicule restauré');

    cspViolations.push(...(await page.evaluate(() => window.__pfCsp || [])));
    await ctx.close();

    // Mobile : M1 accueil des échéances, liste, fiche conducteur inchangée.
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mpage = await mctx.newPage();
    await wire(mpage);
    await mpage.goto(APP_URL, { waitUntil: 'networkidle' });
    await apiCall(mpage, 'auth.login', { body: { email: mgrEmail, password: 'PasswordRecette2026' } });
    await mpage.reload({ waitUntil: 'networkidle' });
    await mpage.waitForSelector('.pf-mhero');
    await checkNoHorizontalOverflow(mpage, 'M1');
    const mhome = await mpage.textContent('#app');
    assert.ok(mhome.includes('à traiter cette semaine') && mhome.includes('Urgent') && mhome.includes('Rendez-vous pris'), 'M1 : hero, Urgent, Rendez-vous pris');
    await mpage.screenshot({ path: path.join(CAP_DIR, 'mobile-accueil-gestionnaire.png') });
    await trackCss(mpage);
    await mpage.click('.pf-mapp.pf-icon-grad-deadlines');
    await mpage.waitForSelector('.pf-ec-m, .pf-mseg, .pf-ecm-seg, .pf-mrow');
    await checkNoHorizontalOverflow(mpage, 'M2');
    await mpage.screenshot({ path: path.join(CAP_DIR, 'mobile-echeances-liste.png') });
    await trackCss(mpage);
    cspViolations.push(...(await mpage.evaluate(() => window.__pfCsp || [])));
    await mctx.close();

    assert.equal(consoleErrors.length, 0, `Erreurs console JS : ${consoleErrors.join(' | ')}`);
    assert.equal(cspViolations.length, 0, `Violations CSP : ${cspViolations.join(' | ')}`);
    assert.equal(orphanClasses.size, 0, `Classes CSS pf-* sans règle : ${[...orphanClasses].join(', ')}`);
  } finally {
    await browser.close();
    cleanupByEmailPrefix(prefix);
  }
});
