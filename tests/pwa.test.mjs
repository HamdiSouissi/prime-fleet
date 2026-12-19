// Suite navigateur PWA et contrôles d'écran (Playwright Chromium + node:test).
// Formats vérifiés : 1440×900 (ordinateur) et 390×844 (mobile).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APP_URL = (process.env.PF_APP_URL ?? 'http://127.0.0.1:8110/').replace(/\/$/, '') + '/';

function extraireVersions() {
  const sw = readFileSync(join(RACINE, 'public', 'sw.js'), 'utf8');
  const idx = readFileSync(join(RACINE, 'public', 'index.php'), 'utf8');
  const mSw = sw.match(/ASSET_VERSION\s*=\s*'([^']+)'/);
  const mIdx = idx.match(/\$assetVersion\s*=\s*'([^']+)'/);
  return { swVersion: mSw?.[1] ?? null, indexVersion: mIdx?.[1] ?? null };
}

async function executerScenario(viewport) {
  const browser = await chromium.launch({ headless: true });
  const label = `${viewport.width}x${viewport.height}`;
  try {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();

    const consoleErrors = [];
    const cspViolations = [];
    let authMeCount = 0;

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Le 401 attendu de auth.me avant connexion est journalisé par Chromium comme ressource 401.
        if (!text.includes('401 (Unauthorized)')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('request', (req) => {
      if (req.url().includes('/api/index.php?action=auth.me')) {
        authMeCount++;
      }
    });

    await page.addInitScript(() => {
      window.__pfCspViolations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        window.__pfCspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
      });
    });

    // 1. manifest.json valide et 4 icônes HTTP 200.
    const manifestRes = await page.request.get(`${APP_URL}manifest.json`);
    assert.equal(manifestRes.status(), 200, `[${label}] manifest.json HTTP 200`);
    const manifest = await manifestRes.json();
    assert.equal(manifest.name, 'Prime Fleet', `[${label}] manifest.name`);
    assert.equal(manifest.start_url, '/', `[${label}] manifest.start_url`);
    assert.equal(manifest.display, 'standalone', `[${label}] manifest.display`);
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length === 4, `[${label}] 4 icônes dans manifest.json`);
    for (const icon of manifest.icons) {
      const iconRes = await page.request.get(`${APP_URL}${icon.src.replace(/^\//, '')}`);
      assert.equal(iconRes.status(), 200, `[${label}] icône ${icon.src} répond en 200`);
    }

    // 2. Concordance ASSET_VERSION (sw.js) === $assetVersion (index.php).
    const { swVersion, indexVersion } = extraireVersions();
    assert.ok(swVersion && indexVersion, `[${label}] versions trouvées`);
    assert.equal(swVersion, indexVersion, `[${label}] ASSET_VERSION === $assetVersion`);

    // 3. Chargement initial (Connexion) + création d'un ancien cache pf-shell-v0 avant contrôle.
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('h2', { timeout: 8000 });
    assert.equal(authMeCount, 1, `[${label}] un seul appel auth.me au chargement initial (reçu: ${authMeCount})`);

    // Créer un ancien cache pf-shell-v0 et forcer une ré-activation propre du SW pour vérifier sa purge.
    const swActive = await page.evaluate(async () => {
      await caches.open('pf-shell-v0');
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active && reg.active.state === 'activated');
    });
    assert.equal(swActive, true, `[${label}] service worker enregistré et activé`);

    // Vérifier qu'un ancien cache pf-shell-v0 est supprimé lors d'une nouvelle activation de sw.js.
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.unregister();
      }
      await caches.open('pf-shell-v0');
      const newReg = await navigator.serviceWorker.register('/sw.js');
      await new Promise((resolveDone) => {
        if (newReg.active && newReg.active.state === 'activated') {
          resolveDone();
          return;
        }
        const worker = newReg.installing || newReg.waiting || newReg.active;
        if (!worker) {
          resolveDone();
          return;
        }
        worker.addEventListener('statechange', () => {
          if (worker.state === 'activated') {
            resolveDone();
          }
        });
      });
    });
    const cacheKeysAfterActivate = await page.evaluate(() => caches.keys());
    assert.equal(
      cacheKeysAfterActivate.includes('pf-shell-v0'),
      false,
      `[${label}] ancien cache pf-shell-v0 supprimé à l'activation (caches: ${cacheKeysAfterActivate.join(', ')})`
    );

    // 4. Parcours Inscription -> Accueil gestionnaire (et appels API).
    const isMobile = viewport.width < 1000;
    const prefix = isMobile ? '.pf-mobile' : '.pf-desktop';
    await page.locator(`${prefix} button:has-text("Créer le compte de mon entreprise")`).click();
    await page.waitForSelector(`${prefix} input[type="email"]`);

    const unique = `${viewport.width}-${Date.now()}`;
    const mgrEmail = `pwa.mgr.${unique}@pftest.local`;
    await page.locator(`${prefix} #pf-su-company-${isMobile ? 'm' : 'd'}`).fill('Ent PWA Test');
    await page.locator(`${prefix} #pf-su-first-${isMobile ? 'm' : 'd'}`).fill('Alice');
    await page.locator(`${prefix} #pf-su-last-${isMobile ? 'm' : 'd'}`).fill('Pwa');
    await page.locator(`${prefix} #pf-su-email-${isMobile ? 'm' : 'd'}`).fill(mgrEmail);
    await page.locator(`${prefix} #pf-su-pw-${isMobile ? 'm' : 'd'}`).fill('PwaFleet2026');
    await page.waitForTimeout(2300); // délai minimal anti-robot
    await page.locator(`${prefix} button[type="submit"]`).click();
    await page.waitForSelector(isMobile ? `${prefix} h2:has-text("Bienvenue")` : `${prefix} .pf-big:has-text("Bienvenue")`, { timeout: 8000 });

    // Vérifier aussi plusieurs appels API puis l'absence totale d'/api/ dans les caches.
    await page.evaluate(async () => {
      await fetch('/api/index.php?action=ping', {
        method: 'POST',
        headers: { 'X-Requested-With': 'PrimeFleet', 'Content-Type': 'application/json' },
        body: '{}',
      });
    });

    const cachedUrls = await page.evaluate(async () => {
      const names = await caches.keys();
      const urls = [];
      for (const name of names) {
        const cache = await caches.open(name);
        const reqs = await cache.keys();
        for (const r of reqs) urls.push(r.url);
      }
      return urls;
    });
    const apiInCache = cachedUrls.filter((u) => u.includes('/api/'));
    assert.equal(apiInCache.length, 0, `[${label}] aucune URL /api/ dans les caches (${apiInCache.join(', ')})`);

    // Vérifier création d'un conducteur + connexion conducteur (accueil sans véhicule).
    await page.locator(isMobile ? `${prefix} button:has-text("Ajouter un conducteur")` : `${prefix} button:has-text("＋ Ajouter un conducteur")`).click();
    const drvEmail = `pwa.drv.${unique}@pftest.local`;
    if (isMobile) {
      await page.fill('#pf-nd-first-m', 'Bob');
      await page.fill('#pf-nd-last-m', 'Driver');
      await page.fill('#pf-nd-email-m', drvEmail);
      await page.locator('.pf-sheetm button[type="submit"]').click();
      await page.waitForSelector('.pf-pbox-m span', { timeout: 8000 });
    } else {
      await page.fill('#pf-nd-first', 'Bob');
      await page.fill('#pf-nd-last', 'Driver');
      await page.fill('#pf-nd-email', drvEmail);
      await page.locator('.pf-sheet button[type="submit"]').click();
      await page.waitForSelector('.pf-pbox-code', { timeout: 8000 });
    }
    const tempPw = (await page.locator(isMobile ? '.pf-pbox-m span' : '.pf-pbox-code').textContent() ?? '').replace(/\s+/g, '');
    await page.locator(isMobile ? '.pf-sheetm button:has-text("Terminé")' : '.pf-sheet button:has-text("Terminé")').click();

    // Déconnexion via Réglages -> Sécurité -> Déconnexion.
    await page.locator(isMobile ? '.pf-mdock button[aria-label="Réglages"]' : '.pf-dock button[aria-label="Réglages"]').click();
    await page.locator(`${prefix} button:has-text("Sécurité")`).click();
    await page.locator(`${prefix} button:has-text("Déconnexion")`).click();
    await page.waitForSelector(`${prefix} h2:has-text("Bienvenue sur Prime Fleet")`, { timeout: 8000 });

    // Connexion conducteur -> changement mdp obligatoire -> Accueil conducteur sans véhicule.
    await page.fill(`#pf-login-email-${isMobile ? 'm' : 'd'}`, drvEmail);
    await page.fill(`#pf-login-pw-${isMobile ? 'm' : 'd'}`, tempPw);
    await page.locator(`${prefix} button[type="submit"]`).click();
    await page.waitForSelector(`${prefix} h2:has-text("Choisissez votre mot de passe")`, { timeout: 8000 });
    await page.fill(`#pf-pw-old-${isMobile ? 'm' : 'd'}`, tempPw);
    await page.fill(`#pf-pw-new-${isMobile ? 'm' : 'd'}`, 'DriverPwa2026');
    await page.fill(`#pf-pw-cfm-${isMobile ? 'm' : 'd'}`, 'DriverPwa2026');
    await page.locator(`${prefix} button[type="submit"]`).click();
    await page.waitForSelector(`${prefix} h2:has-text("Bonjour Bob")`, { timeout: 8000 });

    // 5. Hors ligne : navigation vers / affiche offline.html.
    await context.setOffline(true);
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    const offlineText = await page.textContent('body');
    assert.ok((offlineText ?? '').includes('Connexion indisponible'), `[${label}] offline.html affiché hors ligne`);
    await context.setOffline(false);

    // 6. Vérifier absence de violation CSP et d'erreur console.
    const violations = await page.evaluate(() => window.__pfCspViolations || []);
    cspViolations.push(...violations);
    assert.equal(cspViolations.length, 0, `[${label}] violations CSP : ${cspViolations.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `[${label}] erreurs console : ${consoleErrors.join('; ')}`);
  } finally {
    await browser.close();
  }
}

test('PWA et écrans principaux en desktop 1440x900', async () => {
  await executerScenario({ width: 1440, height: 900 });
});

test('PWA et écrans principaux en mobile 390x844', async () => {
  await executerScenario({ width: 390, height: 844 });
});
