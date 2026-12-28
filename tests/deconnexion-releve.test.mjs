// Suite navigateur : la déconnexion détache l'appareil des notifications (tous les boutons,
// ordinateur et téléphone), et le relevé du téléphone part avec sa date et sa photo, même hors ligne.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createECDH, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  APP_URL, ROOT, apiCall, bouton, chromium, iconeDock, inscrire, nettoyer, ouvrirPage, pageM, sansDebordement, surveillance, viderLimites,
} from './support/navigateur.mjs';

const ORDINATEUR = { width: 1440, height: 900 };
const TELEPHONE = { width: 390, height: 844 };
const MOT_DE_PASSE = 'PasswordRecette2026';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

/** Lit la base de test : une requête, ses paramètres, les lignes en JSON. */
function lire(sql, params = []) {
  const php = `$cfg = require $argv[1]; $d = $cfg['db'];
    $pdo = new PDO("mysql:host={$d['host']};port={$d['port']};dbname={$d['name']};charset=utf8mb4", $d['user'], $d['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $st = $pdo->prepare(base64_decode($argv[2])); $st->execute(json_decode(base64_decode($argv[3]), true)); echo json_encode($st->fetchAll());`;
  const b64 = (x) => Buffer.from(x).toString('base64');
  return JSON.parse(execFileSync('php', ['-r', php, path.join(ROOT, 'tests', 'support', 'config-test.php'), b64(sql), b64(JSON.stringify(params))]).toString());
}

/** Remplace le service de notifications du navigateur par un abonnement factice, jamais contacté. */
const fauxAbonnement = (adresse) => {
  Object.defineProperty(Notification, 'permission', { configurable: true, get: () => 'granted' });
  const abonnement = { endpoint: adresse, options: {}, unsubscribe: async () => { sessionStorage.setItem('pf-test-coupe', '1'); return true; } };
  PushManager.prototype.getSubscription = async () => (sessionStorage.getItem('pf-test-coupe') ? null : abonnement);
};

const connecter = async (page, email, password) => {
  const r = await apiCall(page, 'auth.login', { body: { email, password, rester_connecte: false } });
  assert.equal(r.status, 200, `connexion de ${email}`);
  return r.json.data.csrf;
};

/** Entreprise de test : un gestionnaire, un conducteur affecté, un conducteur au mot de passe temporaire. */
async function preparer(page, prefix) {
  const emails = { gestionnaire: `${prefix}g@pftest.local`, conducteur: `${prefix}c@pftest.local`, temporaire: `${prefix}t@pftest.local` };
  let csrf = await inscrire(page, emails.gestionnaire, { prenom: 'Claire', motDePasse: MOT_DE_PASSE });
  const v = await apiCall(page, 'vehicules.create', { csrf, body: { marque: 'Ford', modele: 'Transit', plaque: 'EK-115-QP', categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: 64905 } });
  const creer = async (prenom, email) => (await apiCall(page, 'equipe.create', { csrf, body: { prenom, nom: 'Benali', email, permis_categories: ['B'] } })).json.data;
  const c = await creer('Karim', emails.conducteur);
  const t = await creer('Lina', emails.temporaire);
  await apiCall(page, 'affectations.assign', { csrf, body: { vehicule_id: v.json.data.vehicule.id, conducteur_id: c.utilisateur.id, debut: '2025-03-04' } });
  await apiCall(page, 'auth.logout', { csrf });
  csrf = await connecter(page, emails.conducteur, c.mot_de_passe_temporaire);
  await apiCall(page, 'auth.password', { csrf, body: { current_password: c.mot_de_passe_temporaire, new_password: MOT_DE_PASSE } });
  return { emails, temporaire: t.mot_de_passe_temporaire, temporaireId: t.utilisateur.id };
}

const parReglages = async (page) => {
  if (page.viewportSize().width < 1000) await ouvrirPage(page, 'Réglages'); else await iconeDock(page, 'Réglages').click();
  const securite = page.getByText('Sécurité', { exact: true }).filter({ visible: true }).first();
  await page.waitForTimeout(700);
  if (await securite.count()) await securite.click();
  await bouton(page, 'Se déconnecter').click();
};
const parMenu = async (page) => {
  await page.getByText('Fichier', { exact: true }).filter({ visible: true }).first().click();
  await page.getByText('Se déconnecter', { exact: true }).filter({ visible: true }).first().click();
};
const parEcranMotDePasse = (page) => bouton(page, 'Se déconnecter').click();

test('Déconnexion : l’appareil quitte les notifications par tous les boutons', async (t) => {
  const prefix = `deco.${Date.now()}.`;
  viderLimites();
  const browser = await chromium.launch({ headless: true });
  try {
    const prep = await (await browser.newContext()).newPage();
    await prep.goto(APP_URL, { waitUntil: 'networkidle' });
    const compte = await preparer(prep, prefix);
    const cas = [
      ['gestionnaire, Réglages, ordinateur', 'gestionnaire', ORDINATEUR, parReglages],
      ['gestionnaire, Réglages, téléphone', 'gestionnaire', TELEPHONE, parReglages],
      ['gestionnaire, menu Fichier', 'gestionnaire', ORDINATEUR, parMenu],
      ['conducteur, Réglages, ordinateur', 'conducteur', ORDINATEUR, parReglages],
      ['conducteur, Réglages, téléphone', 'conducteur', TELEPHONE, parReglages],
      ['conducteur, menu Fichier', 'conducteur', ORDINATEUR, parMenu],
      ['mot de passe temporaire, téléphone', 'temporaire', TELEPHONE, parEcranMotDePasse],
    ];
    for (const [i, [nom, role, viewport, sortir]] of cas.entries()) {
      await t.test(nom, async () => {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        const suivi = surveillance();
        await suivi.brancher(page);
        const adresse = `https://fcm.googleapis.com/fcm/send/pf-test-${prefix}${i}`;
        await page.addInitScript(fauxAbonnement, adresse);
        await page.goto(APP_URL, { waitUntil: 'networkidle' });
        await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
        const csrf = await connecter(page, compte.emails[role], role === 'temporaire' ? compte.temporaire : MOT_DE_PASSE);
        const nav = createECDH('prime256v1');
        nav.generateKeys();
        if (role === 'temporaire') {
          // Appareil abonné avant la remise du mot de passe temporaire : la route refuse un nouvel abonnement.
          lire("INSERT INTO push_abonnements (id, entreprise_id, utilisateur_id, adresse, adresse_sha256, cle_p256dh, cle_auth) SELECT UUID(), entreprise_id, id, ?, SHA2(?, 256), 'x', 'x' FROM utilisateurs WHERE id = ?", [adresse, adresse, compte.temporaireId]);
        } else {
          const r = await apiCall(page, 'push.abonner', { csrf, body: { adresse, p256dh: nav.getPublicKey('base64url'), auth: randomBytes(16).toString('base64url') } });
          assert.equal(r.status, 200, `abonnement : ${JSON.stringify(r.json)}`);
        }
        const nombre = () => lire('SELECT id FROM push_abonnements WHERE adresse = ?', [adresse]).length;
        assert.equal(nombre(), 1, 'appareil abonné');
        const appels = [];
        page.on('request', (q) => { const m = q.url().match(/action=(push\.desabonner|auth\.logout)/); if (m) appels.push(m[1]); });
        await page.reload({ waitUntil: 'networkidle' });
        await sortir(page);
        await page.locator('input[name="email"]').waitFor({ timeout: 10000 });
        assert.deepEqual(appels, ['push.desabonner', 'auth.logout'], 'l’appareil est détaché avant la fin de la session');
        assert.equal(nombre(), 0, 'abonnement effacé côté serveur');
        assert.equal(await page.evaluate(() => sessionStorage.getItem('pf-test-coupe')), '1', 'abonnement coupé dans le navigateur');
        suivi.conclure();
        await context.close();
      });
    }
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});

test('Relevé du téléphone : date et photo, en ligne et hors ligne', async (t) => {
  const prefix = `releve.${Date.now()}.`;
  viderLimites();
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: TELEPHONE });
    const page = await context.newPage();
    const suivi = surveillance();
    await suivi.brancher(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const compte = await preparer(page, prefix);
    await page.reload({ waitUntil: 'networkidle' });
    const releves = () => lire('SELECT r.valeur, r.releve_le, r.photo_chemin FROM releves_km r JOIN utilisateurs u ON u.id = r.conducteur_id WHERE u.email = ? ORDER BY r.valeur', [compte.emails.conducteur]);

    const ouvrir = async () => {
      await page.getByText('Kilométrage', { exact: true }).filter({ visible: true }).first().click();
      await pageM(page).getByRole('heading', { name: 'Kilométrage' }).waitFor();
      await page.waitForTimeout(700);
    };
    const taper = async (n) => { for (const x of n) await pageM(page).locator(`button:text-is("${x}")`).click(); };
    const dater = (v) => pageM(page).locator('input[type="datetime-local"]').fill(v);
    const joindre = async (fichier) => {
      const attente = page.waitForEvent('filechooser');
      await pageM(page).locator('button:has-text("Photo du compteur")').click();
      await (await attente).setFiles(fichier);
    };
    const veille = (() => { const d = new Date(Date.now() - 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();

    await t.test('la première vue reste celle de l’écran 330 (010 avec les photos du jour)', async () => {
      await ouvrir();
      const vue = await page.evaluate(() => {
        const p = [...document.querySelectorAll('.pf-page')].at(-1);
        const b = [...p.querySelectorAll('button')].find((x) => x.textContent === 'Enregistrer').getBoundingClientRect();
        const d = p.querySelector('input[type="datetime-local"]').closest('.pf-wd').getBoundingClientRect();
        return { basBouton: b.bottom, hautDate: d.top, hauteur: innerHeight, defile: scrollY };
      });
      assert.equal(vue.defile, 0);
      // Capture 330 : la barre des photos du jour descend le bouton jusqu'à 831 px sur 844.
      assert.ok(vue.basBouton <= vue.hauteur - 13, `bouton entier dans la première vue (bas à ${vue.basBouton} px)`);
      assert.ok(vue.hautDate >= vue.hauteur, 'date et photo sous la première vue');
      await sansDebordement(page, 'kilométrage');
      await suivi.classes(page);
    });

    await t.test('en ligne, avec une date passée et une photo', async () => {
      await joindre({ name: 'note.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
      await page.getByText('Format non accepté').first().waitFor();
      await joindre({ name: 'compteur.png', mimeType: 'image/png', buffer: PNG });
      await dater(`${veille}T08:15`);
      await taper('65012');
      await bouton(pageM(page), 'Enregistrer').click();
      await page.getByText('Kilométrage enregistré').first().waitFor();
      const [r] = releves();
      assert.equal(Number(r.valeur), 65012);
      assert.equal(r.releve_le, `${veille} 08:15:00`);
      assert.ok(r.photo_chemin, 'photo du compteur gardée');
      await page.waitForTimeout(700);
    });

    await t.test('une date à venir est refusée', async () => {
      await ouvrir();
      await dater('2099-01-01T08:00');
      await taper('65020');
      await bouton(pageM(page), 'Enregistrer').click();
      await page.getByText('La date ne peut pas être dans le futur.').first().waitFor();
      assert.equal(releves().length, 1);
      await bouton(pageM(page), 'Annuler').click();
      await page.waitForTimeout(700);
    });

    await t.test('hors ligne : tout part au retour du réseau', async () => {
      await context.setOffline(true);
      await ouvrir();
      await joindre({ name: 'compteur.png', mimeType: 'image/png', buffer: PNG });
      await dater(`${veille}T18:40`);
      await taper('65100');
      await bouton(pageM(page), 'Enregistrer').click();
      await page.getByText('Enregistré hors ligne').first().waitFor();
      assert.equal(releves().length, 1, 'rien n’est parti');
      await context.setOffline(false);
      for (let i = 0; i < 40 && releves().length < 2; i += 1) await page.waitForTimeout(250);
      const r = releves()[1];
      assert.equal(Number(r?.valeur), 65100);
      assert.equal(r.releve_le, `${veille} 18:40:00`);
      assert.ok(r.photo_chemin, 'photo envoyée au retour du réseau');
    });
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
