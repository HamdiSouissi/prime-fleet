// Suite Playwright dédiée à la lecture par photo et aux photos du jour.
// Simule l'IA, les coupures réseau et l'expiration de session via page.route (aucune vraie IA).
// Formats vérifiés : 390×844 (téléphone) et 1440×900 (ordinateur).

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import {
  APP_URL, MINI_PDF, ROOT, apiCall, bouton, chromium, dossierCaptures, echapper, feuille,
  isoDans, nettoyer, ouvrirFenetre, ouvrirPage, pageM, recharger, sansDebordement,
  viderLimites,
} from './support/navigateur.mjs';

/** Surveillance identique à navigateur.mjs, en comptabilisant à part les coupures réseau volontairement simulées. */
function surveillanceLocale() {
  const erreurs = [];
  const orphelines = new Set();
  let coupuresSimulees = 0;
  return {
    async brancher(page) {
      await page.exposeFunction('__pfNoterCsp', (texte) => { erreurs.push(`CSP ${texte}`); });
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => window.__pfNoterCsp(`${e.violatedDirective}: ${e.blockedURI}`));
      });
      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const texte = msg.text();
        if (/Failed to load resource: the server responded with a status of (400|401|404|409)/.test(texte)) return;
        if (texte === 'Failed to load resource: net::ERR_INTERNET_DISCONNECTED') {
          coupuresSimulees++;
          return;
        }
        erreurs.push(texte);
      });
      page.on('pageerror', (err) => erreurs.push(err.message));
    },
    async classes(page) {
      const manques = await page.evaluate(() => {
        const definies = new Set();
        const lire = (rules) => {
          for (const rule of rules || []) {
            if (rule.selectorText) for (const m of rule.selectorText.matchAll(/\.(pf-[a-zA-Z0-9_-]+)/g)) definies.add(m[1]);
            if (rule.cssRules) lire(rule.cssRules);
          }
        };
        for (const sheet of document.styleSheets) {
          try { lire(sheet.cssRules); } catch { /* autre origine */ }
        }
        const vues = new Set();
        for (const el of document.querySelectorAll('*')) {
          if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
          for (const cls of el.classList) if (cls.startsWith('pf-')) vues.add(cls);
        }
        return [...vues].filter((c) => !definies.has(c));
      });
      for (const c of manques) orphelines.add(c);
    },
    conclure() {
      assert.deepEqual(erreurs, [], 'aucune erreur de console ni violation de CSP');
      assert.deepEqual([...orphelines].sort(), [], 'aucune classe pf-* sans règle CSS');
      assert.equal(coupuresSimulees, 6, `coupures réseau simulées attendues (6), reçues : ${coupuresSimulees}`);
    },
  };
}

const capture = dossierCaptures('tests-lecture-photo');
const PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);
const PNG_FILE = { name: 'photo.png', mimeType: 'image/png', buffer: PNG_BUFFER };
const PNG_FILE_2 = { name: 'photo-2.png', mimeType: 'image/png', buffer: PNG_BUFFER };
const PDF_FILE = { name: 'assurance.pdf', mimeType: 'application/pdf', buffer: MINI_PDF };

/** Confirme en base de test l'adresse e-mail d'un compte créé par auth.signup (migration 021). */
function viderInscriptionsTest() {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $pdo->exec("DELETE FROM journal_audit WHERE action = 'inscription'");
    $pdo->exec("DELETE FROM tentatives_connexion");
  `;
  execFileSync('php', ['-r', php]);
}

function confirmerEmail(email) {
  const php = `
    $cfg = require ${JSON.stringify(path.join(ROOT, 'tests', 'support', 'config-test.php'))};
    $pdo = new PDO("mysql:host={$cfg['db']['host']};port={$cfg['db']['port']};dbname={$cfg['db']['name']};charset=utf8mb4", $cfg['db']['user'], $cfg['db']['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $st = $pdo->prepare('SELECT id FROM utilisateurs WHERE email = ?');
    $st->execute([${JSON.stringify(email.toLowerCase())}]);
    $id = $st->fetchColumn();
    if ($id) {
      $pdo->prepare('UPDATE confirmations_email SET confirme_le = NOW() WHERE utilisateur_id = ?')->execute([$id]);
    }
  `;
  execFileSync('php', ['-r', php]);
}

/** Inscrit un gestionnaire, confirme son e-mail en base de test et ouvre sa session. */
async function inscrireEtConnecter(page, email, { entreprise = 'Transports Photo', prenom = 'Hamdi', nom = 'Photo', motDePasse = 'PasswordPhotoTest2026' } = {}) {
  const s = await apiCall(page, 'auth.signup', {
    body: {
      entreprise_nom: entreprise, prenom, nom, email, password: motDePasse,
      cgu_acceptees: true, form_opened_at: Math.floor(Date.now() / 1000) - 5,
    },
  });
  assert.equal(s.json?.ok, true, `inscription : ${JSON.stringify(s.json)}`);
  confirmerEmail(email);
  const l = await apiCall(page, 'auth.login', {
    body: { email, password: motDePasse, rester_connecte: true },
  });
  assert.equal(l.status, 200, `connexion : ${JSON.stringify(l.json)}`);
  return l.json.data.csrf;
}

/** Prépare une entreprise complète : gestionnaire, véhicule, conducteur actif affecté. */
async function preparerEntreprise(page, prefix) {
  const emailMgr = `${prefix}mgr@pftest.local`;
  const emailCond = `${prefix}cond@pftest.local`;
  const mdpCond = 'PasswordCondPhoto2026';

  const csrfMgr = await inscrireEtConnecter(page, emailMgr);
  const vRes = await apiCall(page, 'vehicules.create', {
    csrf: csrfMgr,
    body: { marque: 'Renault', modele: 'Master', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2022, kilometrage: 50000 },
  });
  assert.equal(vRes.status, 201, `véhicule : ${JSON.stringify(vRes.json)}`);
  const vehiculeId = vRes.json.data.vehicule.id;

  const cRes = await apiCall(page, 'equipe.create', {
    csrf: csrfMgr,
    body: { prenom: 'Karim', nom: 'Driver', email: emailCond, role: 'conducteur' },
  });
  assert.equal(cRes.status, 201, `conducteur : ${JSON.stringify(cRes.json)}`);
  const condId = cRes.json.data.utilisateur.id;
  const tmpPass = cRes.json.data.mot_de_passe_temporaire;

  await apiCall(page, 'affectations.assign', {
    csrf: csrfMgr,
    body: { vehicule_id: vehiculeId, conducteur_id: condId, date_debut: isoDans(-2) },
  });

  // Active le conducteur (changement de mot de passe temporaire).
  const lTmp = await apiCall(page, 'auth.login', {
    body: { email: emailCond, password: tmpPass, rester_connecte: true },
  });
  assert.equal(lTmp.status, 200, 'login conducteur temporaire');
  const pwRes = await apiCall(page, 'auth.password', {
    csrf: lTmp.json.data.csrf,
    body: { current_password: tmpPass, new_password: mdpCond },
  });
  assert.equal(pwRes.status, 200, 'changement mdp conducteur');
  await apiCall(page, 'auth.logout', { csrf: pwRes.json.data.csrf });

  return { emailMgr, mdpMgr: 'PasswordPhotoTest2026', emailCond, mdpCond, vehiculeId, condId };
}

/** Connecte un compte via l'API puis recharge l'interface. */
async function connecter(page, email, password) {
  const l = await apiCall(page, 'auth.login', { body: { email, password, rester_connecte: true } });
  assert.equal(l.status, 200, `login ${email} : ${JSON.stringify(l.json)}`);
  await recharger(page);
  return l.json.data.csrf;
}

/** Répond JSON en succès sur une route API interceptée. */
const repondreApi = (route, data, status = 200) => route.fulfill({
  status,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, data }),
});

/** Ouvre la page/feuille d'anomalie du conducteur selon la taille d'écran. */
async function ouvrirAnomalie(page, mobile) {
  if (mobile) {
    await page.getByText('Anomalie', { exact: true }).filter({ visible: true }).first().click();
    await pageM(page).getByText('Signaler une anomalie').waitFor();
    return pageM(page);
  }
  await page.getByText('Signaler une anomalie', { exact: true }).filter({ visible: true }).first().click();
  const f = feuille(page);
  await f.getByText('Signaler une anomalie').first().waitFor();
  return f;
}

/** Ouvre la page/feuille kilométrage du conducteur selon la taille d'écran. */
async function ouvrirKm(page, mobile) {
  if (mobile) {
    await page.getByText('Kilométrage', { exact: true }).filter({ visible: true }).first().click();
    await pageM(page).getByRole('button', { name: 'Enregistrer' }).waitFor();
    return pageM(page);
  }
  await page.getByText('Saisir le kilométrage', { exact: true }).filter({ visible: true }).first().click();
  const f = feuille(page);
  await f.getByText('Saisir le kilométrage').first().waitFor();
  return f;
}

/** Ouvre la feuille « Ajouter un document » du véhicule côté gestionnaire. */
async function ouvrirAjoutDocVehicule(page, mobile) {
  if (mobile) {
    await ouvrirPage(page, 'Véhicules');
    await pageM(page).getByText('Master').first().click();
    await pageM(page).getByText('Documents').first().waitFor();
    await pageM(page).getByText('Documents').first().click();
    await pageM(page).locator('button[aria-label="Ajouter un document"]').waitFor();
    await pageM(page).locator('button[aria-label="Ajouter un document"]').click();
    const f = feuille(page);
    await f.getByText('Importer une photo').waitFor();
    return f;
  }
  const win = await ouvrirFenetre(page, 'Véhicules');
  await win.getByText('Master').first().click();
  await win.getByText('Documents').first().waitFor();
  await win.getByText('Documents').first().click();
  await bouton(win, 'Ajouter un document').click();
  const f = feuille(page);
  await f.getByText('Importer une photo').waitFor();
  return f;
}

/** Ouvre la feuille « Ajouter un document » du conducteur côté gestionnaire. */
async function ouvrirAjoutDocConducteur(page, mobile) {
  if (mobile) {
    await ouvrirPage(page, 'Conducteurs');
    await pageM(page).getByText('Karim').first().click();
    await pageM(page).getByText('Documents').first().waitFor();
    await pageM(page).getByText('Documents').first().click();
    await pageM(page).locator('button[aria-label="Ajouter un document"]').waitFor();
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      pageM(page).locator('button[aria-label="Ajouter un document"]').click(),
    ]);
    await chooser.setFiles(PDF_FILE);
    const f = feuille(page);
    await f.getByText('Ajouter un document').first().waitFor();
    return f;
  }
  const win = await ouvrirFenetre(page, 'Conducteurs');
  await win.getByText('Karim').first().click();
  await win.getByText('Documents').first().waitFor();
  await win.getByText('Documents').first().click();
  await bouton(win, 'Ajouter un document').click();
  const f = feuille(page);
  await f.getByText('Ajouter un document').first().waitFor();
  return f;
}

/** Dépose un fichier via le bouton « Importer une photo » de la feuille document. */
async function importerPhotoDoc(page, f, fichier = PNG_FILE) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    f.getByText('Importer une photo').click(),
  ]);
  await chooser.setFiles(fichier);
}

/** Dépose une photo via le bouton `aria-label="Ajouter une photo"` (anomalie) ou le champ photo (compteur). */
async function deposerViaFileChooser(page, declencheur, fichier = PNG_FILE) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    declencheur.click(),
  ]);
  await chooser.setFiles(fichier);
}

const deposerPhotoAnomalie = async (page, zone, mobile, fichier = PNG_FILE) => {
  if (mobile) {
    await zone.getByText(/Décrire avec une photo|Reprendre/).first().click();
    const galerie = page.locator('div.pf-cam button[aria-label="Choisir une photo"]').first();
    await galerie.waitFor({ timeout: 4000 });
    await deposerViaFileChooser(page, galerie, fichier);
    return;
  }
  await deposerViaFileChooser(page, zone.getByText(/Décrire avec une photo|Reprendre/).first(), fichier);
};

const deposerPhotoKm = (page, zone, mobile, fichier = PNG_FILE) =>
  deposerViaFileChooser(
    page,
    mobile ? zone.getByRole('button', { name: 'Photo du compteur' }).first() : zone.getByRole('button', { name: 'Choisir', exact: true }).first(),
    fichier
  );

/** Ferme la confirmation « est au courant » sur ordinateur ou téléphone. */
async function fermerConfirmation(page) {
  await page.getByRole('button', { name: /Revenir à l’accueil/i }).first().click();
  await page.locator('.pf-dockm:visible').waitFor({ timeout: 4000 });
}

/** Vide l'écran / ferme toute feuille ou page ouverte pour repartir proprement. */
async function fermerTout(page, mobile = false) {
  for (let i = 0; i < 3; i++) {
    if (await page.locator('.pf-voile:visible').count()) {
      await echapper(page).catch(() => {});
      // Si une boîte "Quitter sans enregistrer ?" s'affiche.
      const quitter = page.getByRole('button', { name: /Quitter|Abandonner|Ne pas enregistrer/i }).first();
      if (await quitter.isVisible().catch(() => false)) await quitter.click();
    } else {
      break;
    }
  }
  if (mobile) {
    for (let i = 0; i < 3; i++) {
      if (await page.locator('.pf-dockm:visible').count()) break;
      const retour = pageM(page).locator('button[aria-label="Retour"], button:text-is("Annuler"), button:text-is("Fermer")').first();
      if (await retour.isVisible().catch(() => false)) await retour.click();
      else break;
      await page.waitForTimeout(150);
    }
  }
  // Si on n'est pas encore sur l'accueil (ex: fenêtre bureau ou page imbriquée), recharger.
  if (!(await page.locator('.pf-dockm:visible').count())) {
    await recharger(page);
  }
}

test('Lecture par photo : 9 scénarios navigateur en 390×844 et 1440×900', async () => {
  const prefix = `lp.${Date.now()}.`;
  viderLimites();
  viderInscriptionsTest();
  const browser = await chromium.launch({ headless: true });
  const suivi = surveillanceLocale();

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await suivi.brancher(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const donnees = await preparerEntreprise(page, prefix);

    for (const vp of [{ width: 390, height: 844, mobile: true, tag: '390' }, { width: 1440, height: 900, mobile: false, tag: '1440' }]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await ctx.clearCookies();
      await page.goto(APP_URL, { waitUntil: 'networkidle' });
      await connecter(page, donnees.emailCond, donnees.mdpCond);

      // Variable pilotable pour photos.jour par défaut.
      let pjEtat = { utilisees: 1, limite: 4, restantes: 3 };
      await page.route('**/api/index.php?action=photos.jour**', (route) => repondreApi(route, { photosJour: pjEtat }));

      // ---------------------------------------------------------------
      // 1. Gravité : « voyant huile » + photo non reconnue, puis choix manuel « Oui »
      // ---------------------------------------------------------------
      let derniereAnomalie = null;
      await page.route('**/api/index.php?action=anomalies.lire_photo**', (route) => repondreApi(route, {
        etat: 'non_reconnue', categorie: null, description: null, gravite: null, conseil: null, photosJour: pjEtat,
      }));
      await page.route('**/api/index.php?action=anomalies.create**', async (route) => {
        const post = route.request().postData() ?? '';
        derniereAnomalie = post;
        return repondreApi(route, {
          anomalie: {
            id: '00000000-0000-4000-8000-000000000001',
            categorie: 'voyant',
            gravite: 'non',
            description: 'voyant huile allumé',
            statut: 'nouvelle',
            conseilCode: 'huile',
            creeLe: new Date().toISOString(),
            photos: [],
            messages: [],
          },
        }, 201);
      });

      const an1 = await ouvrirAnomalie(page, vp.mobile);
      await an1.locator('textarea').fill('voyant huile allumé');
      await an1.getByText('Arrêtez-vous maintenant').waitFor({ timeout: 2500 });
      await deposerPhotoAnomalie(page, an1, vp.mobile, PNG_FILE);
      await an1.getByText(/Photo jointe|Photo lue|non reconnue/i).first().waitFor({ timeout: 3000 });
      await an1.getByText('Arrêtez-vous maintenant').waitFor();
      if (vp.mobile) await sansDebordement(page, `${vp.tag}-anomalie`);
      await capture(page, `${vp.tag}-anomalie-conseil`);
      await suivi.classes(page);
      // Envoi rapide avant 600 ms (scénario 2 testé aussi juste après).
      await an1.getByRole('button', { name: /Envoyer/ }).first().click();
      await page.getByText(/est au courant/i).waitFor({ timeout: 4000 });
      assert.match(derniereAnomalie ?? '', /name="gravite"\r?\n\r?\nnon/, `[${vp.tag}] gravité 'non' envoyée après voyant huile + photo non reconnue`);
      assert.match(derniereAnomalie ?? '', /name="conseil_code"\r?\n\r?\nhuile/, `[${vp.tag}] conseil_code 'huile' envoyé`);
      await fermerConfirmation(page);

      // Choix manuel « Oui » protégé.
      derniereAnomalie = null;
      const an2 = await ouvrirAnomalie(page, vp.mobile);
      await an2.locator('textarea').fill('voyant huile allumé');
      await an2.getByText('Arrêtez-vous maintenant').waitFor({ timeout: 2500 });
      await an2.locator('.pf-choix button:text-is("Oui")').first().click();
      await deposerPhotoAnomalie(page, an2, vp.mobile, PNG_FILE);
      await an2.getByText(/Photo jointe|non reconnue/i).first().waitFor({ timeout: 3000 });
      await an2.getByRole('button', { name: /Envoyer/ }).first().click();
      await page.getByText(/est au courant/i).waitFor({ timeout: 4000 });
      assert.match(derniereAnomalie ?? '', /name="gravite"\r?\n\r?\noui/, `[${vp.tag}] choix manuel 'Oui' conservé`);
      await fermerConfirmation(page);

      // 2. Envoi rapide (< 600 ms) sans attendre le debounce.
      derniereAnomalie = null;
      const anRap = await ouvrirAnomalie(page, vp.mobile);
      await anRap.locator('textarea').fill('voyant huile');
      await anRap.getByRole('button', { name: /Envoyer/ }).first().click();
      await page.getByText(/est au courant/i).waitFor({ timeout: 4000 });
      assert.match(derniereAnomalie ?? '', /name="gravite"\r?\n\r?\nnon/, `[${vp.tag}] envoi rapide applique gravité 'non'`);
      assert.match(derniereAnomalie ?? '', /name="conseil_code"\r?\n\r?\nhuile/, `[${vp.tag}] envoi rapide envoie conseil_code 'huile'`);
      await fermerConfirmation(page);

      // 3. Lecture en cours : « Envoyer » sans description affiche l'erreur et la lecture se termine.
      await page.unroute('**/api/index.php?action=anomalies.lire_photo**');
      let libererLectureAn = null;
      await page.route('**/api/index.php?action=anomalies.lire_photo**', async (route) => {
        await new Promise((res) => { libererLectureAn = res; });
        return repondreApi(route, {
          etat: 'lue', categorie: 'voyant', description: 'Voyant moteur orange allumé', gravite: 'a_voir_vite', conseil: 'moteur', photosJour: pjEtat,
        });
      });
      const anLect = await ouvrirAnomalie(page, vp.mobile);
      await deposerPhotoAnomalie(page, anLect, vp.mobile, PNG_FILE);
      await anLect.getByText(/Lecture de la photo/i).waitFor({ timeout: 3000 });
      await anLect.getByRole('button', { name: /Envoyer/ }).first().click();
      await anLect.getByText(/3 à 500 caractères/).waitFor({ timeout: 2000 });
      libererLectureAn?.();
      await anLect.getByText(/Photo lue/i).first().waitFor({ timeout: 4000 });
      await fermerTout(page, vp.mobile);
      await page.unroute('**/api/index.php?action=anomalies.lire_photo**');
      await page.unroute('**/api/index.php?action=anomalies.create**');

      // ---------------------------------------------------------------
      // 4. Compteur : lecture, chiffre tapé protégé, photo retirée, Corriger, écart, illisible
      // ---------------------------------------------------------------
      let reponseKm = { etat: 'lue', kilometrage: 50120, photosJour: pjEtat };
      let appelsKm = 0;
      await page.route('**/api/index.php?action=releves.lire_compteur**', async (route) => {
        appelsKm++;
        if (reponseKm === 'BLOQUER') {
          await new Promise((r) => setTimeout(r, 800));
          return repondreApi(route, { etat: 'lue', kilometrage: 50150, photosJour: pjEtat });
        }
        return repondreApi(route, reponseKm);
      });

      const km1 = await ouvrirKm(page, vp.mobile);
      if (vp.mobile) await sansDebordement(page, `${vp.tag}-km`);
      await deposerPhotoKm(page, km1, vp.mobile, PNG_FILE);
      await km1.getByText(/Vérifiez le chiffre/i).first().waitFor({ timeout: 4000 });
      assert.match((await km1.textContent())?.replace(/\s/g, ' ') ?? '', /50 ?120/, `[${vp.tag}] chiffre lu affiché`);
      await capture(page, `${vp.tag}-km-lu`);
      await suivi.classes(page);

      // Chiffre tapé avant une nouvelle photo n'est jamais écrasé.
      if (vp.mobile) {
        await km1.locator('button[aria-label="Effacer"]').click();
        await km1.locator('button[aria-label="Effacer"]').click();
        await km1.locator('button[aria-label="Effacer"]').click();
        await km1.locator('button[aria-label="Effacer"]').click();
        await km1.locator('button[aria-label="Effacer"]').click();
        for (const ch of ['5', '0', '9', '9', '9']) {
          await km1.locator(`button:text-is("${ch}")`).click();
        }
      } else {
        const inpKm = km1.locator('input').first();
        await inpKm.fill('50999');
        await inpKm.dispatchEvent('input');
      }
      reponseKm = { etat: 'lue', kilometrage: 51111, photosJour: pjEtat };
      // Sur mobile, photo ajoutée via input file du champ bas ; sur bureau, bouton Remplacer.
      if (vp.mobile) {
        // Quand une photo est déjà jointe, « Photo du compteur » ouvre le menu Choisir une photo / Retirer.
        await km1.getByRole('button', { name: /Photo du compteur/ }).first().click();
        await deposerViaFileChooser(page, feuille(page).getByText('Choisir une photo').first(), PNG_FILE_2);
      } else {
        await deposerViaFileChooser(page, km1.getByRole('button', { name: 'Remplacer' }), PNG_FILE_2);
      }
      await page.waitForTimeout(300);
      const txtKm = (vp.mobile ? await km1.textContent() : await km1.locator('input').first().inputValue())?.replace(/\s/g, '') ?? '';
      assert.ok(txtKm.includes('50999'), `[${vp.tag}] chiffre tapé 50999 conservé (reçu: ${txtKm})`);

      // Compteur illisible.
      await fermerTout(page, vp.mobile);
      reponseKm = { etat: 'illisible', kilometrage: null, photosJour: pjEtat };
      const kmIll = await ouvrirKm(page, vp.mobile);
      await deposerPhotoKm(page, kmIll, vp.mobile, PNG_FILE);
      await kmIll.getByText(/illisible/i).first().waitFor({ timeout: 4000 });
      await capture(page, `${vp.tag}-km-illisible`);
      await fermerTout(page, vp.mobile);

      // Alerte d'écart + Corriger + nouvelle photo.
      if (vp.mobile) {
        reponseKm = { etat: 'lue', kilometrage: 50220, photosJour: pjEtat };
        const kmEc = await ouvrirKm(page, true);
        for (const ch of ['9', '9', '9', '9', '9']) {
          await kmEc.locator(`button:text-is("${ch}")`).click();
        }
        await kmEc.getByRole('button', { name: 'Enregistrer' }).click();
        await kmEc.getByRole('button', { name: 'Corriger' }).waitFor({ timeout: 3000 });
        await kmEc.getByRole('button', { name: 'Corriger' }).click();
        await deposerPhotoKm(page, kmEc, true, PNG_FILE_2);
        await kmEc.getByText(/Vérifiez le chiffre/i).first().waitFor({ timeout: 4000 });
        assert.match((await kmEc.textContent())?.replace(/\s/g, ' ') ?? '', /50 ?220/, '[390] nouvelle photo après Corriger remplit le champ');
        await fermerTout(page, vp.mobile);
      }

      // 5. Limite atteinte : barre pleine, puis changement de compte -> photo repart au serveur.
      pjEtat = { utilisees: 4, limite: 4, restantes: 0 };
      const kmLim = await ouvrirKm(page, vp.mobile);
      await kmLim.getByText(/4\s*\/\s*4|plus de photo/i).first().waitFor({ timeout: 3000 });
      await capture(page, `${vp.tag}-photos-limite`);
      const appelsAvant = appelsKm;
      await deposerPhotoKm(page, kmLim, vp.mobile, PNG_FILE);
      await kmLim.getByText(/Photo jointe, non lue/i).first().waitFor({ timeout: 3000 });
      assert.equal(appelsKm, appelsAvant, `[${vp.tag}] limite confirmée bloque l'envoi`);
      await fermerTout(page, vp.mobile);

      // Hors ligne : sans état valable, la barre est masquée.
      await page.unroute('**/api/index.php?action=photos.jour**');
      await page.route('**/api/index.php?action=photos.jour**', (route) => route.abort('internetdisconnected'));
      await page.route('**/api/index.php?action=releves.lire_compteur**', (route) => route.abort('internetdisconnected'));
      await ctx.clearCookies();
      await page.goto(APP_URL, { waitUntil: 'networkidle' });
      await connecter(page, donnees.emailCond, donnees.mdpCond);
      const kmOff = await ouvrirKm(page, vp.mobile);
      await page.waitForTimeout(250);
      assert.equal(await kmOff.locator('.pf-pj:visible').count(), 0, `[${vp.tag}] barre masquée en erreur réseau sans état valable`);
      await fermerTout(page, vp.mobile);

      // 9. Session expirée (401) pendant la lecture : message clair, sans lecture bloquée.
      await page.unroute('**/api/index.php?action=photos.jour**');
      await page.unroute('**/api/index.php?action=releves.lire_compteur**');
      pjEtat = { utilisees: 0, limite: 4, restantes: 4 };
      await page.route('**/api/index.php?action=photos.jour**', (route) => repondreApi(route, { photosJour: pjEtat }));
      await page.route('**/api/index.php?action=releves.lire_compteur**', (route) => route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: { code: 'UNAUTHENTICATED', message: 'Connectez-vous pour continuer.' } }),
      }));
      const km401 = await ouvrirKm(page, vp.mobile);
      await deposerPhotoKm(page, km401, vp.mobile, PNG_FILE);
      await km401.getByText(/Lecture indisponible/i).first().waitFor({ timeout: 4000 });
      await page.getByText(/Connectez-vous pour continuer/i).first().waitFor({ timeout: 4000 });
      await fermerTout(page, vp.mobile);
      await page.unroute('**/api/index.php?action=releves.lire_compteur**');

      // 8. Facture à la limite côté conducteur (jamais « Lue automatiquement » ; saisie téléphone).
      pjEtat = { utilisees: 4, limite: 4, restantes: 0 };
      await page.route('**/api/index.php?action=factures.upload**', (route) => repondreApi(route, {
        facture: {
          id: '00000000-0000-4000-8000-000000000002',
          statut: 'a_verifier',
          categorie: 'carburant',
          fournisseur: null,
          date: null,
          montantCentimes: null,
          litres: null,
          km: null,
          nomAffiche: 'ticket.png',
        },
        lectureLimitee: true,
        photosJour: { utilisees: 4, limite: 4, restantes: 0 },
      }, 201));
      await page.route('**/api/index.php?action=factures.complete**', (route) => repondreApi(route, { ok: true }));
      if (vp.mobile) {
        await page.getByText('Facture', { exact: true }).filter({ visible: true }).first().click();
        await pageM(page).locator('button[aria-label="Choisir une photo"]').first().waitFor({ timeout: 4000 });
        await deposerViaFileChooser(page, pageM(page).locator('button[aria-label="Choisir une photo"]').first(), PNG_FILE);
        await pageM(page).getByText('Remplissez les champs. La photo est gardée.').waitFor({ timeout: 4000 });
        assert.doesNotMatch(await pageM(page).textContent() ?? '', /Lue automatiquement/, '[390] jamais Lue automatiquement à la limite');
        await pageM(page).getByText('Fournisseur').first().click();
        await feuille(page).locator('input').fill('Total Test');
        await feuille(page).getByRole('button', { name: /Enregistrer|Valider|OK/ }).first().click();
        await capture(page, '390-facture-limite');
        await fermerTout(page, vp.mobile);
      }
      await page.unroute('**/api/index.php?action=factures.upload**');
      await page.unroute('**/api/index.php?action=factures.complete**');

      // ---------------------------------------------------------------
      // Côté gestionnaire : 6. Documents véhicule & 7. Coupure réseau
      // ---------------------------------------------------------------
      pjEtat = { utilisees: 1, limite: 4, restantes: 3 };
      await ctx.clearCookies();
      await page.goto(APP_URL, { waitUntil: 'networkidle' });
      await connecter(page, donnees.emailMgr, donnees.mdpMgr);

      // 6. Document véhicule : 3 entrées, champs orange, autre plaque, échéance créée.
      await page.route('**/api/index.php?action=documents.lire**', (route) => repondreApi(route, {
        etat: 'lu',
        type: 'attestation_assurance',
        nom: 'Attestation d’assurance 2027',
        dateExpiration: isoDans(120),
        faitLe: isoDans(0),
        resultat: null,
        autrePlaque: 'ZZ-999-ZZ',
        echeances: {
          attestation_assurance: { nom: 'Assurance', ouverte: null },
        },
        photosJour: { utilisees: 1, limite: 4, restantes: 3 },
      }));
      const fDoc = await ouvrirAjoutDocVehicule(page, vp.mobile);
      assert.ok((await fDoc.textContent())?.includes('Scanner'), `[${vp.tag}] entrée Scanner présente`);
      assert.ok((await fDoc.textContent())?.includes('Importer une photo'), `[${vp.tag}] entrée Importer une photo présente`);
      assert.ok((await fDoc.textContent())?.includes('Importer un PDF'), `[${vp.tag}] entrée Importer un PDF présente`);
      if (vp.mobile) await sansDebordement(page, `${vp.tag}-doc-3entrees`);
      await capture(page, `${vp.tag}-doc-3entrees`);
      await suivi.classes(page);

      await importerPhotoDoc(page, fDoc, PNG_FILE);
      await fDoc.getByText('Ce document porte une autre plaque').waitFor({ timeout: 4000 });
      const htmlPlaque = await fDoc.innerHTML();
      assert.ok(htmlPlaque.includes('ZZ-999-ZZ'), `[${vp.tag}] plaque ZZ-999-ZZ affichée dans l’alerte`);
      await fDoc.getByText(/Créer l’échéance/).waitFor({ timeout: 4000 });
      assert.ok((await fDoc.locator('.pf-w').count()) >= 1, `[${vp.tag}] champs lus marqués en orange (.pf-w)`);
      await capture(page, `${vp.tag}-doc-lu-plaque`);
      await suivi.classes(page);

      // 7. Coupure réseau pendant l'envoi (véhicule) -> fichier & champs restent, message affiché, retry OK.
      let essaisDoc = 0;
      await page.route('**/api/index.php?action=documents.upload**', (route) => {
        essaisDoc++;
        if (essaisDoc === 1) return route.abort('internetdisconnected');
        return repondreApi(route, {
          document: { id: '00000000-0000-4000-8000-000000000003', nomAffiche: 'Attestation d’assurance 2027', type: 'attestation_assurance' },
          echeanceModifiee: false,
        }, 201);
      });
      await fDoc.getByRole('button', { name: 'Ajouter le document' }).click();
      await fDoc.getByText(/coupée|Impossible/i).waitFor({ timeout: 4000 });
      assert.ok((await fDoc.textContent())?.includes('photo.png'), `[${vp.tag}] fichier véhicule conservé après coupure`);
      await fDoc.getByRole('button', { name: 'Ajouter le document' }).click();
      await page.getByText('Document ajouté').waitFor({ timeout: 4000 });

      // Coupure réseau pendant l'envoi (conducteur) -> message affiché sous Nom affiché, fichier conservé.
      await page.unroute('**/api/index.php?action=documents.upload**');
      await page.route('**/api/index.php?action=documents.upload**', (route) => route.abort('internetdisconnected'));
      const fDocCond = await ouvrirAjoutDocConducteur(page, vp.mobile);
      if (!vp.mobile) {
        const [ch] = await Promise.all([
          page.waitForEvent('filechooser'),
          fDocCond.getByText('Choisir sur votre ordinateur').click(),
        ]);
        await ch.setFiles(PDF_FILE);
      }
      await fDocCond.getByText('assurance.pdf').waitFor({ timeout: 3000 });
      await fDocCond.getByRole('button', { name: 'Ajouter le document' }).click();
      await fDocCond.getByText(/coupée|Impossible/i).waitFor({ timeout: 4000 });
      assert.ok((await fDocCond.textContent())?.includes('assurance.pdf'), `[${vp.tag}] fichier conducteur conservé après coupure`);
      await capture(page, `${vp.tag}-doc-cond-erreur`);
      await fermerTout(page, vp.mobile);

      await page.unroute('**/api/index.php?action=documents.lire**');
      await page.unroute('**/api/index.php?action=documents.upload**');
      await page.unroute('**/api/index.php?action=photos.jour**');
    }

    suivi.conclure();
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
