// Suite Playwright : recette visuelle complète phase 2 (Q1–Q15, QM1–QM14),
// contrôle des classes CSS orphelines, zéro débordement à 390 px, clavier Échap/focus,
// et reprises de phase 1 (mot de passe temporaire persistant, P4, PM4).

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
const CAP_DIR = path.join(ROOT, 'docs', 'captures', 'tests-phase-2');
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

test('Recette visuelle phase 2 : Q1–Q15, QM1–QM14, CSS, clavier et reprises phase 1', async () => {
  const prefix = `rec2.${Date.now()}.`;
  const mgrEmail = `${prefix}hamdi@pftest.local`;
  const drv1Email = `${prefix}karim@pftest.local`;
  const drv2Email = `${prefix}sara@pftest.local`;
  const tmpPdf = path.join(ROOT, 'storage', 'cache', `${prefix}carte-grise.pdf`);
  fs.writeFileSync(tmpPdf, MINI_PDF);

  clearRateLimits();
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const cspViolations = [];
  const orphanClasses = new Set();

  const wireObservers = async (page) => {
    await page.addInitScript(() => {
      window.__pfCsp = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        window.__pfCsp.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!/Failed to load resource: the server responded with a status of (400|401|404|409)/.test(txt)) {
          consoleErrors.push(txt);
        }
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
  };

  const trackCss = async (page) => {
    for (const cls of await findOrphanPfClasses(page)) {
      orphanClasses.add(cls);
    }
  };

  try {
    // ================= DESKTOP 1440x900 =================
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await wireObservers(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });

    const signup = await apiCall(page, 'auth.signup', {
      body: {
        entreprise_nom: 'Transports Martin',
        prenom: 'Hamdi',
        nom: 'Martin',
        email: mgrEmail,
        password: 'PasswordRecette2026',
        cgu_acceptees: true,
        form_opened_at: Math.floor(Date.now() / 1000) - 5,
      },
    });
    assert.equal(signup.status, 201, 'inscription gestionnaire OK');
    const csrf = signup.json.data.csrf;

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-onboarding');

    // Reprise phase 1 : P4 sans vide sous le pied.
    const p4Gap = await page.evaluate(() => {
      const win = document.querySelector('.pf-window')?.getBoundingClientRect();
      const foot = document.querySelector('.pf-wfoot')?.getBoundingClientRect();
      return win && foot ? Math.abs(win.bottom - foot.bottom) : 999;
    });
    assert.ok(p4Gap <= 4, `P4 : pied de page collé au bas de la fenêtre (écart=${p4Gap}px)`);

    // Q1 : Véhicules, liste vide.
    await page.click('.pf-dock-app.pf-icon-grad-vehicles');
    await page.waitForSelector('.pf-finder');
    await page.waitForTimeout(200);
    assert.ok((await page.textContent('.pf-finder')).includes('Aucun véhicule'));
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-gestionnaire-vehicules-vide.png') });
    await trackCss(page);

    // Q2 : Nouveau véhicule + clavier Échap / focus.
    const winCountBeforeQ2 = await page.locator('.pf-window').count();
    const addVehBtn = page.locator('.pf-mt button:has-text("Véhicule")');
    await addVehBtn.focus();
    await addVehBtn.click();
    await page.waitForSelector('.pf-sheet');
    await page.fill('#pf-nv-plaque', 'GC-221-LV');
    await page.fill('#pf-nv-marque', 'Toyota');
    await page.fill('#pf-nv-modele', 'Proace');
    await page.fill('#pf-nv-annee', '2022');
    await page.fill('#pf-nv-km', '48300');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-nouveau-vehicule.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    assert.equal(await page.locator('.pf-sheet').count(), 0, 'Échap ferme Nouveau véhicule');
    assert.equal(await page.locator('.pf-window').count(), winCountBeforeQ2, 'Échap ne ferme pas la fenêtre parente');
    const focusBackQ2 = await page.evaluate(() => document.activeElement?.textContent?.includes('Véhicule'));
    assert.ok(focusBackQ2, 'Échap rend le focus au bouton + Véhicule');

    // Créer les données réalistes via l'API (Renault Master GE-482-KL en 1er).
    const v1 = await apiCall(page, 'vehicules.create', {
      csrf,
      body: { marque: 'Renault', modele: 'Master', version: 'L2H2', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2021, puissance_ch: 135, kilometrage: 86420, numero_serie: 'VF1MAFVL6M1234567' },
    });
    const v1Id = v1.json.data.vehicule.id;
    await page.waitForTimeout(1050);
    const v2 = await apiCall(page, 'vehicules.create', {
      csrf,
      body: { marque: 'Ford', modele: 'Transit', plaque: 'EK-115-QP', categorie: 'utilitaire', energie: 'diesel', annee: 2022, kilometrage: 64905 },
    });
    const v2Id = v2.json.data.vehicule.id;

    // Mobile QM1 (avant d'avoir des véhicules ? déjà créés -> on le capture sur une 2e entreprise rapide plus bas).
    const d1 = await apiCall(page, 'equipe.create', {
      csrf,
      body: { prenom: 'Karim', nom: 'Benali', email: drv1Email, telephone: '06 12 34 56 78', role: 'conducteur' },
    });
    const d1Id = d1.json.data.utilisateur.id;
    const d1Tmp = d1.json.data.mot_de_passe_temporaire;

    const d2 = await apiCall(page, 'equipe.create', {
      csrf,
      body: { prenom: 'Sara', nom: 'Martin', email: drv2Email, telephone: '06 98 76 54 32', role: 'conducteur' },
    });
    const d2Id = d2.json.data.utilisateur.id;

    await apiCall(page, 'affectations.assign', { csrf, body: { vehicule_id: v1Id, conducteur_id: d1Id, debut: '2025-03-04' } });
    await apiCall(page, 'affectations.assign', { csrf, body: { vehicule_id: v2Id, conducteur_id: d2Id, debut: '2024-01-12' } });

    // Q15 : Accueil gestionnaire étapes 1 et 2 faites.
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-stp.is-done');
    const q15Text = await page.textContent('.pf-window');
    assert.ok(q15Text.includes('Votre flotte prend forme'), 'Q15 titre présent');
    assert.ok(q15Text.includes('Renault Master · GE-482-KL'), 'Q15 affiche bien le 1er véhicule');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-gestionnaire-accueil-etapes-faites.png') });
    await trackCss(page);

    // Phase 3 : une qualification crée une échéance, donc l'accueil de démarrage laisse la place à l'accueil des échéances.
    // Les qualifications sont donc enregistrées après la capture Q15.
    await apiCall(page, 'qualifications.save', { csrf, body: { conducteur_id: d2Id, type: 'permis_B', date_expiration: '2033-05-01' } });
    await apiCall(page, 'qualifications.save', { csrf, body: { conducteur_id: d2Id, type: 'permis_C', date_expiration: '2031-08-01' } });
    await apiCall(page, 'qualifications.save', { csrf, body: { conducteur_id: d2Id, type: 'fco', date_expiration: '2028-05-01' } });

    // Q4 : Fiche véhicule réduite.
    await page.click('.pf-dock-app.pf-icon-grad-vehicles');
    await page.waitForSelector('.pf-crow');
    await page.locator('.pf-crow:has-text("Renault Master")').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-fiche-vehicule-reduite.png') });
    await trackCss(page);

    // Q3 : Modifier le véhicule + Q13 : Archiver.
    await page.locator('.pf-dt button:has-text("Modifier")').click();
    await page.waitForSelector('.pf-sheet');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-modifier-vehicule.png') });
    await page.locator('.pf-sheet button:has-text("Archiver le véhicule")').click();
    await page.waitForSelector('.pf-alr');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-archiver-vehicule.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // Q10 : Changer de conducteur.
    await page.locator('.pf-dt button:has-text("Changer de conducteur")').click();
    await page.waitForSelector('.pf-sheet');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-changer-conducteur.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // Q5 / Q6 / Q7 / Q8 / Q9 : Documents.
    await page.locator('.pf-tab:has-text("Documents")').click();
    await page.waitForTimeout(200);
    await page.locator('button:has-text("Ajouter un document")').click();
    await page.waitForSelector('.pf-sheet');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-ajouter-document.png') });

    // Q8 : erreur > 10 Mo.
    await page.setInputFiles('.pf-sheet input[type="file"]', {
      name: 'scan-lourd.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(11 * 1024 * 1024, 65),
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-ajouter-document-erreur.png') });

    // Q7 : upload ralenti via page.route pour capturer l'état « envoi en cours ».
    await page.setInputFiles('.pf-sheet input[type="file"]', tmpPdf);
    await page.fill('#pf-doc-nom', 'Carte grise');
    await page.selectOption('#pf-doc-type', 'carte_grise');
    let releaseUpload;
    await page.route('**/api/index.php?action=documents.upload', async (route) => {
      await new Promise((r) => { releaseUpload = r; setTimeout(r, 900); });
      await route.continue();
    });
    await page.click('.pf-sheet button[type="submit"]');
    await page.waitForSelector('.pf-pbar', { timeout: 5000 });
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-ajouter-document-envoi.png') });
    if (releaseUpload) releaseUpload();
    await page.waitForSelector('.pf-sheet', { state: 'detached', timeout: 8000 });
    await page.unroute('**/api/index.php?action=documents.upload');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-fiche-vehicule-documents.png') });

    // Q9 : Aperçu.
    await page.locator('.pf-ln.is-doc button:has-text("Ouvrir")').first().click();
    await page.waitForSelector('.pf-pvb');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-apercu-document.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // Q11 / Q12 : Conducteurs réduits.
    await page.click('.pf-dock-app.pf-icon-grad-drivers');
    await page.waitForSelector('.pf-window:has-text("Tous les conducteurs") .pf-crow');
    await page.locator('.pf-window:has-text("Tous les conducteurs") .pf-crow:has-text("Sara")').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-fiche-conducteur-reduite.png') });
    await trackCss(page);

    await page.locator('.pf-window:has-text("Tous les conducteurs") .pf-dt button:has-text("Modifier")').click();
    await page.waitForSelector('.pf-sheet');
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-modifier-conducteur.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // Reprise phase 1 §3.8 : feuille « Mot de passe temporaire » toujours affichée si changement d'écran pendant equipe.create.
    await page.route('**/api/index.php?action=equipe.create', async (route) => {
      await new Promise((r) => setTimeout(r, 700));
      await route.continue();
    });
    await page.locator('.pf-window:has-text("Tous les conducteurs") .pf-mt button:has-text("Conducteur")').click();
    await page.fill('#pf-nd-first', 'Jean');
    await page.fill('#pf-nd-last', 'Retard');
    await page.fill('#pf-nd-email', `${prefix}jean@pftest.local`);
    await page.click('.pf-sheet button[type="submit"]');
    // Fermer la feuille puis l'écran Conducteurs pendant que la requête est en vol.
    await page.keyboard.press('Escape');
    await page.click('.pf-window:has-text("Tous les conducteurs") .pf-dot-btn');
    await page.waitForSelector('.pf-sheet-backdrop.is-global .pf-pbox-code', { timeout: 8000 });
    await page.locator('.pf-sheet-backdrop.is-global button:has-text("Terminé")').click();
    await page.unroute('**/api/index.php?action=equipe.create');

    // Reprise phase 1 §3.8 : même vérification sur equipe.reset_password.
    await page.click('.pf-dock-app.pf-icon-grad-drivers');
    await page.waitForSelector('.pf-window:has-text("Tous les conducteurs") .pf-crow:has-text("Sara")');
    await page.locator('.pf-window:has-text("Tous les conducteurs") .pf-crow:has-text("Sara")').click();
    await page.waitForTimeout(200);
    await page.route('**/api/index.php?action=equipe.reset_password', async (route) => {
      await new Promise((r) => setTimeout(r, 700));
      await route.continue();
    });
    await page.locator('.pf-window:has-text("Tous les conducteurs") .pf-dt button:has-text("Réinitialiser le mot de passe")').click();
    await page.click('.pf-window:has-text("Tous les conducteurs") .pf-dot-btn');
    await page.waitForSelector('.pf-sheet-backdrop.is-global .pf-pbox-code', { timeout: 8000 });
    await page.locator('.pf-sheet-backdrop.is-global button:has-text("Terminé")').click();
    await page.unroute('**/api/index.php?action=equipe.reset_password');

    // ================= MOBILE 390x844 =================
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'networkidle' });
    // Phase 3 : avec des qualifications (donc des échéances), l'accueil mobile devient l'accueil des échéances (M1).
    await page.waitForSelector('.pf-mhero');
    await page.waitForTimeout(250);
    await checkNoHorizontalOverflow(page, 'QM14');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-gestionnaire-accueil-etapes-faites.png') });
    await trackCss(page);

    // QM4 / QM5 / QM6 / QM7 / QM8 / QM2 / QM3 / QM12.
    await page.click('.pf-mapp.pf-icon-grad-vehicles');
    await page.waitForSelector('.pf-mchip');
    await checkNoHorizontalOverflow(page, 'M2');
    await page.locator('.pf-mrow-btn:has-text("Renault Master")').click();
    await page.waitForSelector('.pf-vhero-pic');
    await checkNoHorizontalOverflow(page, 'QM4');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-fiche-vehicule-reduite.png') });
    await trackCss(page);

    await page.locator('.pf-mrow-btn:has-text("Voir le")').click();
    await page.waitForTimeout(250);
    await checkNoHorizontalOverflow(page, 'QM5');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-documents-vehicule.png') });

    await page.locator('.pf-mnav-right[aria-label="Ajouter un document"]').click();
    await page.waitForSelector('.pf-sheetm');
    await page.setInputFiles('.pf-sheetm input[type="file"]', {
      name: 'bad.exe',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('MZfake'),
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-ajouter-document-format-refuse.png') });

    await page.setInputFiles('.pf-sheetm input[type="file"]', tmpPdf);
    await page.fill('#pf-doc-nom', 'Assurance');
    await page.route('**/api/index.php?action=documents.upload', async (route) => {
      await new Promise((r) => setTimeout(r, 900));
      await route.continue();
    });
    await page.click('.pf-sheetm button[type="submit"]');
    await page.waitForSelector('.pf-pbar', { timeout: 5000 });
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-ajouter-document-envoi.png') });
    await page.waitForSelector('.pf-sheetm', { state: 'detached', timeout: 8000 });
    await page.unroute('**/api/index.php?action=documents.upload');

    await page.locator('.pf-mrow-btn:has-text("Carte grise")').click();
    await page.waitForSelector('.pf-mprev');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-apercu-document.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    await page.locator('.pf-mnav-back').click();
    await page.waitForTimeout(200);
    await page.locator('.pf-mnav-right[aria-label="Modifier le véhicule"]').click();
    await page.waitForSelector('.pf-sheetm');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-modifier-vehicule.png') });
    await page.locator('.pf-link-danger-m').click();
    await page.waitForSelector('.pf-ioal');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-archiver-vehicule.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // QM2 : Nouveau véhicule mobile.
    await page.locator('.pf-mnav-back').click();
    await page.waitForTimeout(200);
    await page.locator('.pf-rb[aria-label="Ajouter un véhicule"]').click();
    await page.waitForSelector('.pf-sheetm');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-nouveau-vehicule.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // QM10 / QM11 / QM9 : Conducteurs mobile.
    await page.click('.pf-mapp.pf-icon-grad-drivers');
    await page.waitForSelector('.pf-av-m');
    await page.locator('.pf-mrow-btn:has-text("Sara")').click();
    await page.waitForSelector('.pf-avbig-m');
    await checkNoHorizontalOverflow(page, 'QM10');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-fiche-conducteur-reduite.png') });
    await trackCss(page);

    await page.locator('.pf-mnav-right[aria-label="Modifier"]').click();
    await page.waitForSelector('.pf-sheetm');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-modifier-conducteur.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    await page.locator('.pf-maction-circle:has-text("Véhicule")').click();
    await page.waitForSelector('.pf-sheetm');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-affecter-vehicule.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // ================= CONDUCTEUR Q14 / QM13 =================
    await apiCall(page, 'auth.logout', { body: {} });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    const lDrv = await apiCall(page, 'auth.login', { body: { email: drv1Email, password: d1Tmp, rester_connecte: false } });
    await apiCall(page, 'auth.password', { csrf: lDrv.json.data.csrf, body: { current_password: d1Tmp, new_password: 'KarimRecette2026' } });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-myv-ok');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(CAP_DIR, 'ordinateur-conducteur-accueil-avec-vehicule.png') });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-mvc-pic');
    await checkNoHorizontalOverflow(page, 'QM13');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-conducteur-accueil-avec-vehicule.png') });

    // ================= ENTREPRISE VIDE : QM1 et reprise PM4 =================
    await apiCall(page, 'auth.logout', { body: {} });
    clearRateLimits();
    await page.reload({ waitUntil: 'networkidle' });
    await apiCall(page, 'auth.signup', {
      body: {
        entreprise_nom: 'Vide Test',
        prenom: 'Nora',
        nom: 'Vide',
        email: `${prefix}vide@pftest.local`,
        password: 'PasswordVide2026',
        cgu_acceptees: true,
        form_opened_at: Math.floor(Date.now() / 1000) - 5,
      },
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-mstp');
    // Reprise phase 1 §3.8 : PM4 boutons SOUS le texte de chaque étape.
    const pm4Stacked = await page.evaluate(() => {
      const steps = Array.from(document.querySelectorAll('.pf-mstp')).slice(0, 2);
      return steps.every((stp) => {
        const title = stp.querySelector('b')?.getBoundingClientRect();
        const btn = stp.querySelector('.pf-mbtn')?.getBoundingClientRect();
        return title && btn && btn.top >= title.bottom;
      });
    });
    assert.ok(pm4Stacked, 'PM4 : boutons placés SOUS le texte de chaque étape');

    await page.click('.pf-mapp.pf-icon-grad-vehicles');
    await page.waitForSelector('.pf-memp');
    await checkNoHorizontalOverflow(page, 'QM1');
    await page.screenshot({ path: path.join(CAP_DIR, 'mobile-vehicules-vide.png') });

    cspViolations.push(...(await page.evaluate(() => window.__pfCsp || [])));
    await ctx.close();

    assert.equal(consoleErrors.length, 0, `Erreurs console JS : ${consoleErrors.join(' | ')}`);
    assert.equal(cspViolations.length, 0, `Violations CSP : ${cspViolations.join(' | ')}`);
    assert.equal(orphanClasses.size, 0, `Classes CSS pf-* sans règle : ${[...orphanClasses].join(', ')}`);
  } finally {
    await browser.close();
    if (fs.existsSync(tmpPdf)) fs.unlinkSync(tmpPdf);
    cleanupByEmailPrefix(prefix);
  }
});
