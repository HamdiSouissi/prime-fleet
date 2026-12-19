// Suite Playwright : recette visuelle phase 4 (coûts et factures), ordinateur 1440×900 puis mobile 390×844.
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
const CAP_DIR = path.join(ROOT, 'docs', 'captures', 'tests-phase-4');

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



test('Recette visuelle phase 4 : coûts, factures, fiche véhicule, mobile', async () => {
  const prefix = `rec4.${Date.now()}.`;
  const email = `${prefix}hamdi@pftest.local`;
  clearRateLimits();
  const browser = await chromium.launch({ headless: true });
  const erreursConsole = [];
  const violationsCsp = [];
  const orphelines = new Set();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__pfCsp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__pfCsp.push(`${e.violatedDirective}: ${e.blockedURI}`));
    });
    page.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource: the server responded with a status of (400|401|404|409)/.test(m.text())) erreursConsole.push(m.text());
    });
    page.on('pageerror', (e) => erreursConsole.push(e.message));
    await page.goto(APP_URL, { waitUntil: 'networkidle' });

    // Données : un compte, deux véhicules, des dépenses, une facture à vérifier.
    const insc = await apiCall(page, 'auth.signup', { body: { entreprise_nom: 'Transports Martin', prenom: 'Hamdi', nom: 'Martin', email, password: 'PasswordCouts2026', cgu_acceptees: true, form_opened_at: Math.floor(Date.now() / 1000) - 5 } });
    assert.equal(insc.status, 201, `inscription : ${JSON.stringify(insc.json)}`);
    const csrf = insc.json.data.csrf;
    const veh = async (marque, modele, plaque, km) => (await apiCall(page, 'vehicules.create', { csrf, body: { marque, modele, plaque, categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: km } })).json.data.vehicule.id;
    const v1 = await veh('Renault', 'Master', 'GE-482-KL', 86420);
    const v2 = await veh('Ford', 'Transit', 'EK-115-QP', 52000);
    const aujourdhui = new Date().toISOString().slice(0, 10);
    for (const b of [
      { vehicule_id: v1, categorie: 'carburant', date: aujourdhui, montant_centimes: 6840, litres: 37.5, km: 86420, fournisseur: 'Total Énergies' },
      { vehicule_id: v1, categorie: 'reparations', date: aujourdhui, montant_centimes: 51200, km: 86100, fournisseur: 'Garage Renault' },
      { vehicule_id: v2, categorie: 'entretien', date: aujourdhui, montant_centimes: 21490, km: 52100, fournisseur: 'Norauto' },
    ]) {
      const r = await apiCall(page, 'depenses.create', { csrf, body: b });
      assert.equal(r.status, 201, `dépense : ${JSON.stringify(r.json)}`);
    }
    await apiCall(page, 'lecture.save', { csrf, body: { lectureAuto: false, vehiculePropose: 'automatique' } });
    const envoi = await page.evaluate(async ({ csrf }) => {
      const fd = new FormData();
      fd.append('fichier', new Blob([Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))], { type: 'image/png' }), 'facture.png');
      fd.append('lire', '1');
      const res = await fetch('/api/index.php?action=factures.upload', { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'PrimeFleet', 'X-CSRF-Token': csrf }, body: fd });
      return res.status;
    }, { csrf });
    assert.equal(envoi, 201, 'F : envoi d\u2019une facture');

    // --- Ordinateur ---
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.pf-mb-item', { hasText: 'Coûts' }).click();
    await page.waitForSelector('.pf-ct-finder');
    await page.waitForTimeout(1500);
    const texte = await page.textContent('.pf-ct-finder');
    assert.ok(texte.includes('à vérifier'), 'D2 : panneau des factures à vérifier');
    assert.ok(/\d/.test(texte) && texte.includes('€'), 'D2 : montants affichés');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-couts.png') });
    for (const cls of await findOrphanPfClasses(page)) orphelines.add(cls);

    await page.locator('.pf-btn', { hasText: 'Nouvelle dépense' }).first().click().catch(() => {});
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-nouvelle-depense.png') });
    await page.keyboard.press('Escape');

    // --- Mobile ---
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.pf-mdock .pf-mapp[aria-label="Coûts"]').click();
    await page.waitForSelector('.pf-ctm-card');
    const mob = await page.textContent('.pf-ctm');
    assert.ok(mob.includes('Coût au km par véhicule') || mob.includes('Coût par véhicule'), 'M1 : classement des véhicules');
    assert.ok(mob.includes('à vérifier'), 'M1 : carte des factures à vérifier');
    await checkNoHorizontalOverflow(page, 'M1');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-couts.png') });
    await page.locator('.pf-mseg button', { hasText: 'Année' }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-couts-annee.png') });
    await page.locator('.pf-ecm-add').click();
    assert.equal(await page.locator('.pf-ior').count(), 4, 'M2 : menu Ajouter une dépense (3 choix + Annuler)');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-ajouter.png') });
    await page.locator('.pf-ior', { hasText: 'Saisir à la main' }).click();
    await page.waitForSelector('.pf-ctm-sheet');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-saisie.png') });
    await page.keyboard.press('Escape');
    await page.locator('.pf-ctm-alert').first().click();
    await page.waitForSelector('.pf-ctm-row');
    await checkNoHorizontalOverflow(page, 'M3');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-a-verifier.png') });
    for (const cls of await findOrphanPfClasses(page)) orphelines.add(cls);

    const csp = await page.evaluate(() => window.__pfCsp ?? []);
    violationsCsp.push(...csp);
    assert.deepEqual(violationsCsp, [], 'aucune violation CSP');
    assert.deepEqual(erreursConsole, [], 'aucune erreur console');
    assert.equal([...orphelines].length, 0, `Classes CSS pf-* sans règle : ${[...orphelines].join(', ')}`);
  } finally {
    await browser.close();
    cleanupByEmailPrefix(prefix);
  }
});
