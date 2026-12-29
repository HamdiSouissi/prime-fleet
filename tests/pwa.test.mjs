// Suite navigateur PWA et contrôles d'écran (Playwright Chromium + node:test).
// Formats vérifiés : 1440×900 (ordinateur) et 390×844 (mobile).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { bouton, champDe, chromium, confirmerEmail, feuille, iconeDock, nettoyer, ouvrirPage, pageM } from './support/navigateur.mjs';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PREFIXE = `pwa.${Date.now()}.`;
const APP_URL = (process.env.PF_APP_URL ?? 'http://127.0.0.1:8110/').replace(/\/$/, '') + '/';

function extraireVersions() {
  const sw = readFileSync(join(RACINE, 'public', 'sw.js'), 'utf8');
  const idx = readFileSync(join(RACINE, 'public', 'index.php'), 'utf8');
  const mSw = sw.match(/ASSET_VERSION\s*=\s*'([^']+)'/);
  const mIdx = idx.match(/\$assetVersion\s*=\s*'([^']+)'/);
  return { swVersion: mSw?.[1] ?? null, indexVersion: mIdx?.[1] ?? null };
}

/** Remplit « Créer mon espace », confirme l'adresse, se connecte et attend l'accueil du gestionnaire. */
async function creerEspace(page, { entreprise, prenom, nom, email, motDePasse }) {
  await page.getByText('Créer mon espace', { exact: true }).click();
  await page.locator('input[name="organization"]').fill(entreprise);
  await page.locator('input[name="given-name"]').fill(prenom);
  await page.locator('input[name="family-name"]').fill(nom);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="new-password"]').fill(motDePasse);
  await page.waitForTimeout(2300); // délai minimal anti-robot
  await bouton(page, 'Commencer l’essai gratuit').click();
  await page.getByText(email).filter({ visible: true }).first().waitFor({ timeout: 8000 });
  confirmerEmail(email);
  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(motDePasse);
  await bouton(page, 'Se connecter').click();
  await page.locator('.pf-dockm:visible').waitFor({ timeout: 10000 });
  await page.getByText('Ajoutez votre premier véhicule').filter({ visible: true }).first().waitFor({ timeout: 10000 });
}

/** Crée un conducteur depuis la feuille ouverte ; renvoie son mot de passe temporaire. */
async function creerConducteur(page, prenom, nom, email) {
  const f = feuille(page);
  await champDe(f, 'Prénom').fill(prenom);
  await f.locator('.pf-fl input').nth(1).fill(nom);
  await champDe(f, 'E-mail').fill(email);
  await bouton(f, 'Créer le conducteur').click();
  return lireMotDePasse(page);
}

async function lireMotDePasse(page) {
  const zone = page.locator('[aria-label="Mot de passe temporaire"]').filter({ visible: true }).last();
  await zone.waitFor({ timeout: 8000 });
  return ((await zone.textContent()) ?? '').replace(/\s+/g, '');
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

    // 1. manifest.json valide et 3 icônes HTTP 200.
    const manifestRes = await page.request.get(`${APP_URL}manifest.json`);
    assert.equal(manifestRes.status(), 200, `[${label}] manifest.json HTTP 200`);
    const manifest = await manifestRes.json();
    assert.equal(manifest.name, 'Prime Fleet', `[${label}] manifest.name`);
    assert.equal(manifest.start_url, '/', `[${label}] manifest.start_url`);
    assert.equal(manifest.display, 'standalone', `[${label}] manifest.display`);
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length === 3, `[${label}] 3 icônes dans manifest.json`);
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
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.locator('.pf-gcard').waitFor({ timeout: 8000 });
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
    const unique = `${viewport.width}-${Date.now()}`;
    await creerEspace(page, {
      entreprise: 'Ent PWA Test', prenom: 'Alice', nom: 'Pwa', email: `${PREFIXE}mgr.${unique}@pftest.local`, motDePasse: 'PwaFleet2026',
    });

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

    // Vérifier que les modules de l'interface sont bien pré-cachés par le SW.
    for (const mod of [
      '/assets/js/screens/vehicules.js',
      '/assets/js/ui.js',
      '/assets/js/breakpoints.js',
      '/assets/js/window-manager.js',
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
    await bouton(page, 'Ajouter un conducteur').click();
    const drvEmail = `${PREFIXE}drv.${unique}@pftest.local`;
    const tempPw = await creerConducteur(page, 'Bob', 'Driver', drvEmail);
    await bouton(feuille(page), 'Terminé').click();
    await page.waitForFunction(() => !document.querySelector('.pf-voile'));

    // Déconnexion par Réglages, Sécurité, « Se déconnecter ».
    if (isMobile) await ouvrirPage(page, 'Réglages');
    else await iconeDock(page, 'Réglages').click();
    await page.getByText('Sécurité', { exact: true }).filter({ visible: true }).first().click();
    await bouton(page, 'Se déconnecter').click();
    await page.locator('.pf-gcard').waitFor({ timeout: 8000 });

    // Connexion du conducteur, changement de mot de passe obligatoire, accueil sans véhicule.
    await page.locator('input[name="email"]').fill(drvEmail);
    await page.locator('input[name="password"]').fill(tempPw);
    await bouton(page, 'Se connecter').click();
    await page.getByText('Choisissez votre mot de passe', { exact: true }).waitFor({ timeout: 8000 });
    await page.locator('input[name="password"]').fill(tempPw);
    await page.locator('input[name="new-password"]').fill('DriverPwa2026');
    await page.locator('input[name="confirm-password"]').fill('DriverPwa2026');
    await bouton(page, 'Enregistrer et continuer').click();
    await page.getByText('Bonjour Bob').filter({ visible: true }).waitFor({ timeout: 8000 });

    // 5. Vérifier absence de violation CSP et d'erreur console sur les écrans en ligne.
    const violations = await page.evaluate(() => window.__pfCspViolations || []);
    cspViolations.push(...violations);
    assert.equal(cspViolations.length, 0, `[${label}] violations CSP : ${cspViolations.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `[${label}] erreurs console : ${consoleErrors.join('; ')}`);

    // 6. Hors ligne : l'application s'ouvre depuis le cache ; sans elle, offline.html prend le relais.
    await context.setOffline(true);
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#app').count(), 1, `[${label}] l'application s'ouvre hors ligne`);
    await page.evaluate(async () => {
      for (const nom of await caches.keys()) await (await caches.open(nom)).delete('/');
    });
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    assert.ok(((await page.textContent('body')) ?? '').includes('Connexion indisponible'), `[${label}] offline.html affiché hors ligne`);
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
    await page.locator('.pf-gcard').waitFor({ timeout: 8000 });

    // Inscription gestionnaire, puis accueil mobile.
    const unique = `reg-${Date.now()}`;
    await creerEspace(page, {
      entreprise: 'Ent Mobile Fix', prenom: 'Alice', nom: 'Fix', email: `${PREFIXE}fix.${unique}@pftest.local`, motDePasse: 'MobFix2026AA',
    });

    // 1. Premier conducteur : la feuille du mot de passe temporaire reste affichée jusqu'à « Terminé ».
    await bouton(page, 'Ajouter un conducteur').click();
    const initialPw = await creerConducteur(page, 'Marc', 'Un', `${PREFIXE}marc.${unique}@pftest.local`);
    assert.ok(initialPw.length >= 12, 'mot de passe temporaire initial affiché');
    await page.waitForTimeout(3000);
    assert.equal(await lireMotDePasse(page), initialPw, 'le même mot de passe reste affiché après 3 s');
    await bouton(feuille(page), 'Terminé').click();
    await page.waitForFunction(() => !document.querySelector('.pf-voile'));

    // 2. Cinq allers-retours entre l'accueil et Conducteurs par le dock.
    for (let i = 0; i < 5; i += 1) {
      await ouvrirPage(page, 'Accueil');
      await ouvrirPage(page, 'Conducteurs');
      await pageM(page).getByText('Marc Un').first().waitFor({ timeout: 8000 });
    }

    // 3. Compter les requêtes equipe.list déclenchées par la création d'un 2e conducteur.
    let equipeListCount = 0;
    const onRequest = (req) => {
      if (req.url().includes('action=equipe.list')) equipeListCount += 1;
    };
    page.on('request', onRequest);
    await page.locator('button[aria-label="Ajouter un conducteur"]:visible').click();
    await creerConducteur(page, 'Luc', 'Deux', `${PREFIXE}luc.${unique}@pftest.local`);
    await page.waitForTimeout(1000);
    page.off('request', onRequest);

    assert.equal(equipeListCount, 1, `une seule requête equipe.list attendue après 5 allers-retours (reçu : ${equipeListCount})`);
    assert.equal(await feuille(page).isVisible(), true, 'la 2e feuille reste visible');
    await bouton(feuille(page), 'Terminé').click();
    await page.waitForFunction(() => !document.querySelector('.pf-voile'));
  } finally {
    await browser.close();
  }
});

after(() => nettoyer(PREFIXE));

test('Mise à jour : d’anciens modules restés en cache ne bloquent pas le démarrage', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext()).newPage();
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      // Même état qu'après une mise en ligne : adresses sans version, contenu d'une version précédente.
      const cache = await caches.open((await caches.keys())[0]);
      for (const f of ['api.js', 'ui.js', 'screens/auth.js']) {
        await cache.put(`/assets/js/${f}`, new Response('export const ancien = 1;', { headers: { 'Content-Type': 'text/javascript' } }));
      }
    });
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.locator('.pf-gcard').waitFor({ timeout: 8000 });
    await page.locator('#chargement').waitFor({ state: 'detached', timeout: 8000 });
    const sansVersion = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /\/assets\/js\/[^?]*$/.test(n)));
    assert.deepEqual(sansVersion, [], 'tous les modules sont demandés avec leur version');
  } finally {
    await browser.close();
  }
});
