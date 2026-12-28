// Outils communs aux suites navigateur : ouverture des écrans macOS, appels d'API, contrôles
// de console, de CSP, de classes CSS et de débordement, nettoyage de la base de test.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const { chromium } = createRequire(import.meta.url)('playwright');
export const APP_URL = `${(process.env.PF_APP_URL ?? 'http://127.0.0.1:8110/').replace(/\/$/, '')}/`;
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MINI_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\ntrailer<< /Root 1 0 R >>\n%%EOF\n',
  'utf8'
);

/** Dossier des captures d'une suite : docs/captures/<nom>. */
export function dossierCaptures(nom) {
  const dossier = path.join(ROOT, 'docs', 'captures', nom);
  fs.mkdirSync(dossier, { recursive: true });
  return (page, fichier) => page.screenshot({ path: path.join(dossier, `${fichier}.png`) });
}

/** Supprime les entreprises de test créées avec ce préfixe d'e-mail, et leurs fichiers. */
export function nettoyer(prefix) {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $st = $pdo->prepare('SELECT DISTINCT entreprise_id FROM utilisateurs WHERE email LIKE ?');
    $st->execute([${JSON.stringify(`${prefix}%`)}]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $eid) {
      $pdo->prepare('DELETE FROM entreprises WHERE id = ?')->execute([$eid]);
      $dir = ${JSON.stringify(path.join(ROOT, 'storage', 'uploads'))} . DIRECTORY_SEPARATOR . $eid;
      if (is_dir($dir)) {
        foreach (glob($dir . '/*') as $f) @unlink($f);
        @rmdir($dir);
      }
    }
    $pdo->prepare('DELETE FROM tentatives_connexion WHERE email LIKE ?')->execute([${JSON.stringify(`${prefix}%`)}]);
  `;
  execFileSync('php', ['-r', php], { stdio: 'inherit' });
}

export function viderLimites() {
  const dir = path.join(ROOT, 'storage', 'cache', 'rate-limit');
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.json')) {
      try { fs.unlinkSync(path.join(dir, f)); } catch { /* déjà supprimé */ }
    }
  }
}

export async function apiCall(page, action, { method = 'POST', body = null, query = null, csrf = '' } = {}) {
  return page.evaluate(async ({ action, method, body, query, csrf }) => {
    const params = new URLSearchParams({ action });
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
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

/** Confirme en base de test l'adresse d'un compte tout juste inscrit (migration 021). */
export function confirmerEmail(email) {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $pdo->prepare('UPDATE confirmations_email c INNER JOIN utilisateurs u ON u.id = c.utilisateur_id SET c.confirme_le = NOW() WHERE u.email = ? AND c.confirme_le IS NULL')->execute([${JSON.stringify(email.toLowerCase())}]);
  `;
  execFileSync('php', ['-r', php], { stdio: 'inherit' });
}

/** Crée une entreprise et son gestionnaire, confirme l'adresse et ouvre la session ; renvoie le jeton CSRF. */
export async function inscrire(page, email, { entreprise = 'Transports Martin', prenom = 'Hamdi', nom = 'Martin', motDePasse = 'PasswordRecette2026' } = {}) {
  const r = await apiCall(page, 'auth.signup', {
    body: {
      entreprise_nom: entreprise, prenom, nom, email, password: motDePasse,
      cgu_acceptees: true, form_opened_at: Math.floor(Date.now() / 1000) - 5,
    },
  });
  assert.deepEqual(r.json?.data, { confirmation: true }, `inscription : ${JSON.stringify(r.json)}`);
  confirmerEmail(email);
  const connexion = await apiCall(page, 'auth.login', { body: { email, password: motDePasse, rester_connecte: true } });
  assert.equal(connexion.status, 200, `connexion : ${JSON.stringify(connexion.json)}`);
  return connexion.json.data.csrf;
}

/** Suit les erreurs de console, les violations de CSP et les classes pf-* sans règle CSS. */
export function surveillance() {
  const erreurs = [];
  const orphelines = new Set();
  return {
    async brancher(page) {
      await page.exposeFunction('__pfNoterCsp', (texte) => { erreurs.push(`CSP ${texte}`); });
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => window.__pfNoterCsp(`${e.violatedDirective}: ${e.blockedURI}`));
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error' && !/Failed to load resource: the server responded with a status of (400|401|404|409)/.test(msg.text())) erreurs.push(msg.text());
      });
      page.on('pageerror', (err) => erreurs.push(err.message));
    },
    async classes(page) {
      for (const c of await classesOrphelines(page)) orphelines.add(c);
    },
    conclure() {
      assert.deepEqual(erreurs, [], 'aucune erreur de console ni violation de CSP');
      assert.deepEqual([...orphelines].sort(), [], 'aucune classe pf-* sans règle CSS');
    },
  };
}

async function classesOrphelines(page) {
  return page.evaluate(() => {
    const definies = new Set();
    const lire = (rules) => {
      for (const rule of rules || []) {
        if (rule.selectorText) for (const m of rule.selectorText.matchAll(/\.(pf-[a-zA-Z0-9_-]+)/g)) definies.add(m[1]);
        if (rule.cssRules) lire(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try { lire(sheet.cssRules); } catch { /* feuille d'une autre origine */ }
    }
    const vues = new Set();
    for (const el of document.querySelectorAll('*')) {
      if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      for (const cls of el.classList) if (cls.startsWith('pf-')) vues.add(cls);
    }
    return [...vues].filter((c) => !definies.has(c));
  });
}

export async function sansDebordement(page, etape) {
  const trop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(trop <= 1, `[${etape}] débordement horizontal (${trop} px)`);
}

/** Recharge et attend que le bureau (ou la poche) soit affiché. */
export async function recharger(page) {
  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('.pf-dockm:visible').waitFor();
}

/** Icône du dock : son libellé peut être suivi du nombre de la pastille. */
export const iconeDock = (page, nom) => page.locator(`.pf-dockm:visible :is(button[aria-label="${nom}"], button[aria-label^="${nom}, "])`);

/** Ouvre une application de l'ordinateur et renvoie sa fenêtre. */
export async function ouvrirFenetre(page, nom) {
  await iconeDock(page, nom).click();
  const fenetre = page.locator(`.pf-win[aria-label="${nom}"]`);
  await fenetre.waitFor();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  return fenetre;
}

/** Ouvre une application du téléphone, par le dock ou par « Plus ». Renvoie la page affichée. */
export async function ouvrirPage(page, nom) {
  if (await iconeDock(page, nom).count()) await iconeDock(page, nom).click();
  else {
    await iconeDock(page, 'Plus').click();
    await page.waitForTimeout(400);
    await page.getByText(nom, { exact: true }).filter({ visible: true }).first().click();
  }
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  return pageM(page);
}
export const pageM = (page) => page.locator('.pf-page').last();

/** Bouton d'après son texte exact, dans une zone. */
export const bouton = (zone, texte) => zone.locator(`button:text-is("${texte}")`).filter({ visible: true }).first();

/** Feuille ou alerte affichée au premier plan. */
export const feuille = (page) => page.locator('.pf-voile').last();
export const champDe = (zone, libelle) => zone.locator(`.pf-fl:has-text("${libelle}") input`).first();

/**
 * Échap ferme la feuille du dessus, et elle seule. Deux attentes distinctes : la prise en compte
 * (la feuille passe en .is-sortie), puis son retrait à la fin de l'animation, lent sur une machine chargée.
 */
export async function echapper(page) {
  const avant = await page.locator('.pf-voile:not(.is-sortie)').count();
  await page.keyboard.press('Escape');
  await page.waitForFunction((n) => document.querySelectorAll('.pf-voile:not(.is-sortie)').length === n - 1, avant, { timeout: 5000 });
  await page.waitForFunction(() => !document.querySelector('.pf-voile.is-sortie'), null, { timeout: 30000 });
}

export async function deposer(page, declencheur, fichier) {
  const [choix] = await Promise.all([page.waitForEvent('filechooser'), declencheur.click()]);
  await choix.setFiles(fichier);
  await page.waitForTimeout(300);
}

/** Retarde une action de l'API ; renvoie la fonction qui rétablit le débit normal. */
export async function ralentir(page, action, ms) {
  const motif = `**/api/index.php?action=${action}`;
  await page.route(motif, async (route) => {
    await new Promise((r) => { setTimeout(r, ms); });
    await route.continue();
  });
  return () => page.unroute(motif);
}

export function isoDans(jours) {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
