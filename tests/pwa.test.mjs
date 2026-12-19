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

    // 3. Créer un ancien cache pf-shell-v0 AVANT tout enregistrement du SW (depuis /offline.html qui n'enregistre pas sw.js).
    await page.goto(`${APP_URL}offline.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => {
      await caches.open('pf-shell-v0');
    });

    // Chargement initial de / (Connexion) : déclenche la 1re installation et activation du SW.
    const isMobile = viewport.width < 1000;
    const prefix = isMobile ? '.pf-mobile' : '.pf-desktop';
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector(`${prefix} h2`, { timeout: 8000 });
    assert.equal(authMeCount, 1, `[${label}] un seul appel auth.me au chargement initial (reçu: ${authMeCount})`);

    const swActive = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active && reg.active.state === 'activated');
    });
    assert.equal(swActive, true, `[${label}] service worker enregistré et activé`);

    // Attendre la fin du gestionnaire `activate` (purge des anciens caches).
    const cacheKeysAfterActivate = await page.evaluate(async () => {
      const deadline = Date.now() + 4000;
      while (Date.now() < deadline) {
        const keys = await caches.keys();
        if (!keys.includes('pf-shell-v0')) return keys;
        await new Promise((r) => setTimeout(r, 100));
      }
      return caches.keys();
    });
    assert.equal(
      cacheKeysAfterActivate.includes('pf-shell-v0'),
      false,
      `[${label}] ancien cache pf-shell-v0 supprimé à l'activation (caches: ${cacheKeysAfterActivate.join(', ')})`
    );

    // 4. Parcours Inscription -> Accueil gestionnaire (et appels API).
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

    // Vérifier que les nouveaux modules de la phase 2 sont bien pré-cachés par le SW.
    for (const mod of [
      '/assets/js/screens/vehicules.js',
      '/assets/js/documents-ui.js',
      '/assets/js/breakpoints.js',
      '/assets/js/temp-password-sheet.js',
    ]) {
      assert.ok(
        cachedUrls.some((u) => u.includes(mod)),
        `[${label}] module ${mod} présent dans le cache du service worker`
      );
    }

    // Créer un véhicule + un document réel puis l'ouvrir via documents.download (200) : rien ne doit entrer en cache SW.
    const docCheck = await page.evaluate(async () => {
      const me = await fetch('/api/index.php?action=auth.me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'PrimeFleet' },
        body: '{}',
      }).then((r) => r.json());
      const csrf = me?.data?.csrf ?? '';
      const vRes = await fetch('/api/index.php?action=vehicules.create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'PrimeFleet',
          'X-CSRF-Token': csrf,
        },
        body: JSON.stringify({
          marque: 'Renault',
          modele: 'Kangoo',
          plaque: 'PW-' + String(Math.floor(100 + Math.random() * 899)) + '-AA',
          categorie: 'utilitaire',
          energie: 'diesel',
          annee: 2022,
          kilometrage: 10000,
        }),
      }).then((r) => r.json());
      const vehId = vRes?.data?.vehicule?.id;
      const fd = new FormData();
      fd.append('cible_type', 'vehicule');
      fd.append('cible_id', vehId ?? '');
      fd.append('type', 'autre');
      fd.append('nom_affiche', 'Doc PWA');
      fd.append('fichier', new Blob(['%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n'], { type: 'application/pdf' }), 'pwa.pdf');
      const upRes = await fetch('/api/index.php?action=documents.upload', {
        method: 'POST',
        headers: { 'X-Requested-With': 'PrimeFleet', 'X-CSRF-Token': csrf },
        body: fd,
      }).then((r) => r.json());
      const docId = upRes?.data?.document?.id;
      const dlStatus = docId
        ? await fetch(`/api/index.php?action=documents.download&id=${encodeURIComponent(docId)}`, {
            method: 'GET',
            headers: { 'X-Requested-With': 'PrimeFleet' },
          }).then((r) => r.status)
        : 0;
      // Nettoyer le document et archiver le véhicule temporaire pour laisser l'accueil propre.
      if (docId) {
        await fetch('/api/index.php?action=documents.delete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'PrimeFleet',
            'X-CSRF-Token': csrf,
          },
          body: JSON.stringify({ id: docId }),
        });
      }
      if (vehId) {
        await fetch('/api/index.php?action=vehicules.archive', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'PrimeFleet',
            'X-CSRF-Token': csrf,
          },
          body: JSON.stringify({ id: vehId }),
        });
      }
      const names = await caches.keys();
      const urls = [];
      for (const name of names) {
        const cache = await caches.open(name);
        const reqs = await cache.keys();
        for (const r of reqs) urls.push(r.url);
      }
      return {
        vOk: Boolean(vRes?.ok && vehId),
        upOk: Boolean(upRes?.ok && docId),
        upError: upRes?.error?.message ?? null,
        dlStatus,
        apiUrls: urls.filter((u) => u.includes('/api/')),
      };
    });
    assert.equal(docCheck.vOk, true, `[${label}] vehicules.create OK`);
    assert.equal(docCheck.upOk, true, `[${label}] documents.upload OK (${docCheck.upError ?? ''})`);
    assert.equal(docCheck.dlStatus, 200, `[${label}] documents.download renvoie 200`);
    assert.equal(docCheck.apiUrls.length, 0, `[${label}] aucune URL /api/ en cache après ouverture de document`);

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

    // 5. Vérifier absence de violation CSP et d'erreur console sur les écrans en ligne.
    const violations = await page.evaluate(() => window.__pfCspViolations || []);
    cspViolations.push(...violations);
    assert.equal(cspViolations.length, 0, `[${label}] violations CSP : ${cspViolations.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `[${label}] erreurs console : ${consoleErrors.join('; ')}`);

    // 6. Hors ligne : navigation vers / affiche offline.html.
    await context.setOffline(true);
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    const offlineText = await page.textContent('body');
    assert.ok((offlineText ?? '').includes('Connexion indisponible'), `[${label}] offline.html affiché hors ligne`);
    await context.setOffline(false);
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

test('Mobile 390x844 : feuille mot de passe stable et aucun écouteur empilé', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();

    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('.pf-mobile h2', { timeout: 8000 });

    // Inscription gestionnaire -> accueil mobile.
    await page.locator('.pf-mobile button:has-text("Créer le compte de mon entreprise")').click();
    await page.waitForSelector('.pf-mobile input[type="email"]');

    const unique = `reg-${Date.now()}`;
    await page.locator('.pf-mobile #pf-su-company-m').fill('Ent Mobile Fix');
    await page.locator('.pf-mobile #pf-su-first-m').fill('Alice');
    await page.locator('.pf-mobile #pf-su-last-m').fill('Fix');
    await page.locator('.pf-mobile #pf-su-email-m').fill(`mob.fix.${unique}@pftest.local`);
    await page.locator('.pf-mobile #pf-su-pw-m').fill('MobFix2026AA');
    await page.waitForTimeout(2300); // délai minimal anti-robot
    await page.locator('.pf-mobile button[type="submit"]').click();
    await page.waitForSelector('.pf-mobile h2:has-text("Bienvenue")', { timeout: 8000 });

    // 1. Créer un premier conducteur : la feuille du mot de passe temporaire reste affichée 3 s puis jusqu'à « Terminé ».
    await page.locator('.pf-mobile button:has-text("Ajouter un conducteur")').click();
    await page.fill('#pf-nd-first-m', 'Marc');
    await page.fill('#pf-nd-last-m', 'Un');
    await page.fill('#pf-nd-email-m', `marc.un.${unique}@pftest.local`);
    await page.locator('.pf-sheetm button[type="submit"]').click();
    await page.waitForSelector('.pf-pbox-m span', { timeout: 8000 });
    const initialPw = (await page.locator('.pf-pbox-m span').textContent() ?? '').replace(/\s+/g, '');
    assert.ok(initialPw.length >= 12, 'mot de passe temporaire initial affiché');

    await page.waitForTimeout(3000);
    assert.equal(await page.locator('.pf-sheetm').isVisible(), true, 'la feuille reste visible après 3 s');
    const pwAfter3s = (await page.locator('.pf-pbox-m span').textContent() ?? '').replace(/\s+/g, '');
    assert.equal(pwAfter3s, initialPw, 'le même mot de passe reste affiché après 3 s');

    await page.locator('.pf-sheetm button:has-text("Terminé")').click();
    await page.waitForSelector('.pf-sheetm', { state: 'detached', timeout: 5000 });

    // 2. Effectuer 5 allers-retours Accueil <-> Conducteurs via le dock mobile.
    for (let i = 0; i < 5; i += 1) {
      await page.locator('.pf-mdock button[aria-label="Prime Fleet"]').click();
      await page.waitForSelector('.pf-mobile h2:has-text("Bienvenue")', { timeout: 8000 });
      await page.locator('.pf-mdock button[aria-label="Conducteurs"]').click();
      await page.waitForSelector('.pf-mobile h2:has-text("Conducteurs")', { timeout: 8000 });
      await page.waitForSelector('.pf-mobile :text("Marc U.")', { timeout: 8000 });
    }

    // 3. Compter les requêtes equipe.list déclenchées lors de la création d'un 2e conducteur.
    let equipeListCount = 0;
    const onRequest = (req) => {
      if (req.url().includes('action=equipe.list')) {
        equipeListCount += 1;
      }
    };
    page.on('request', onRequest);

    await page.locator('.pf-mobile button[aria-label="Ajouter un conducteur"]').click();
    await page.fill('#pf-nd-first-m', 'Luc');
    await page.fill('#pf-nd-last-m', 'Deux');
    await page.fill('#pf-nd-email-m', `luc.deux.${unique}@pftest.local`);
    await page.locator('.pf-sheetm button[type="submit"]').click();
    await page.waitForSelector('.pf-pbox-m span', { timeout: 8000 });
    await page.waitForTimeout(1000);
    page.off('request', onRequest);

    assert.equal(equipeListCount, 1, `une seule requête equipe.list attendue après 5 allers-retours (reçu: ${equipeListCount})`);
    assert.equal(await page.locator('.pf-sheetm').isVisible(), true, 'la 2e feuille reste visible');
    await page.locator('.pf-sheetm button:has-text("Terminé")').click();
    await page.waitForSelector('.pf-sheetm', { state: 'detached', timeout: 5000 });
  } finally {
    await browser.close();
  }
});
