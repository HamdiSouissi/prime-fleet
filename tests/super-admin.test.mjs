// Suite Playwright de l'espace super admin (/admin/) — écrans 340 à 370 (1440×900 et 390×844).
// Vérifie aussi :
// - aucune erreur console, pageerror ni violation CSP
// - aucun débordement horizontal
// - lisibilité du texte des boutons (contraste texte / fond)
// - menu « Actions » entièrement visible sur la 1re ET la dernière ligne
// - espacement >= 12 px entre les cadres de la fiche et entre le bandeau et les cadres (défaut connu : échoue si collés)
// - barre de consultation (écran 365) sur ordinateur et téléphone + retour par « Quitter »
// - navigation clavier, Échap et retour du focus dans les fenêtres <dialog>

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { APP_URL, chromium, ROOT, viderLimites } from './support/navigateur.mjs';

const ADMIN_URL = `${APP_URL}admin/`;
const CAPTURES = path.join(ROOT, 'docs', 'captures', 'super-admin');
const CONFIG_TEST = path.join(ROOT, 'tests', 'support', 'config-test.php');

fs.mkdirSync(CAPTURES, { recursive: true });

let fixture = null;
let browser = null;
let sharedCtx = null;
let sharedPage = null;
const erreursConsole = [];

function phpEval(code, env = {}) {
  return execFileSync('php', ['-r', code], {
    cwd: ROOT,
    env: { ...process.env, PRIME_FLEET_CONFIG: CONFIG_TEST, ...env },
    encoding: 'utf8',
  }).trim();
}

function preparerDonnees() {
  viderLimites();
  const out = phpEval(`
    require 'tests/support/harness.php';
    putenv('PRIME_FLEET_CONFIG=' . testConfigPath());
    require 'src/bootstrap.php';
    use PrimeFleet\\Admin\\Coffre;
    use PrimeFleet\\Admin\\Totp;
    use PrimeFleet\\Repositories\\Repository;

    $pdo = testPdo();
    testResetState($pdo, true);

    $adminId = Repository::uuid();
    $secret = Totp::genererSecret();
    $email = 'ui-admin@prime-fleet.test';
    $mdp = 'AdminUiPass2026!';
    $pdo->prepare('INSERT INTO administrateurs (id, email, prenom, nom, password_hash, totp_secret_chiffre, actif) VALUES (?, ?, ?, ?, ?, ?, 1)')
      ->execute([$adminId, $email, 'Hamdi', 'Admin', password_hash($mdp, PASSWORD_DEFAULT), Coffre::chiffrer($secret)]);

    // Entreprise 1 : Active avec virement, 1 gestionnaire + 5 conducteurs (pour tester 1re ET dernière ligne du menu Actions)
    $entActive = Repository::uuid();
    $pdo->prepare("INSERT INTO entreprises (id, nom, raison_sociale, siret, statut, abonnement_statut, forfait, periodicite, email_facturation)
      VALUES (?, 'Transports Martin', 'Transports Martin SAS', '12345678900012', 'active', 'actif', 'flotte_15', 'annuel', 'compta@martin.test')")
      ->execute([$entActive]);
    $gestActive = Repository::uuid();
    $pdo->prepare("INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, telephone, password_hash, actif)
      VALUES (?, ?, 'gestionnaire', 'Claire', 'Martin', 'claire@martin.test', '0601020304', ?, 1)")
      ->execute([$gestActive, $entActive, password_hash('ClientUi2026!', PASSWORD_DEFAULT)]);
    for ($i = 1; $i <= 5; $i++) {
      $pdo->prepare("INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, telephone, password_hash, actif)
        VALUES (?, ?, 'conducteur', ?, ?, ?, ?, ?, 1)")
        ->execute([Repository::uuid(), $entActive, "Luc{$i}", 'Driver', "luc{$i}@martin.test", "060000000{$i}", password_hash('ClientUi2026!', PASSWORD_DEFAULT)]);
    }
    $pdo->prepare("INSERT INTO virements (id, entreprise_id, forfait, max_vehicules, periodicite, prix_ht_centimes, tva_pourcent, montant_ttc_centimes, reference, recu_le, debut, fin)
      VALUES (?, ?, 'flotte_15', 15, 'annuel', 119000, 20, 142800, 'VIR-2026-001', CURDATE(), DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 355 DAY))")
      ->execute([Repository::uuid(), $entActive]);
    $pdo->prepare("INSERT INTO revenus_mensuels (mois, revenu_ht_centimes) VALUES (DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01'), 98000), (DATE_FORMAT(CURDATE(), '%Y-%m-01'), 119000)")->execute();

    // Entreprise 2 : En essai
    $entEssai = Repository::uuid();
    $pdo->prepare("INSERT INTO entreprises (id, nom, statut, abonnement_statut, essai_jusquau) VALUES (?, 'Logistique Nord', 'active', 'essai', DATE_ADD(NOW(), INTERVAL 9 DAY))")
      ->execute([$entEssai]);
    $pdo->prepare("INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, password_hash, actif) VALUES (?, ?, 'gestionnaire', 'Nadia', 'Nord', 'nadia@nord.test', ?, 1)")
      ->execute([Repository::uuid(), $entEssai, password_hash('ClientUi2026!', PASSWORD_DEFAULT)]);

    // Entreprise 3 : Impayée / paiement refusé (capture 346)
    $entImpayee = Repository::uuid();
    $pdo->prepare("INSERT INTO entreprises (id, nom, statut, abonnement_statut, forfait, periodicite, stripe_customer_id, stripe_subscription_id, impaye_depuis, lecture_seule_le)
      VALUES (?, 'Livraisons Sud', 'active', 'impaye', 'flotte_5', 'mensuel', 'cus_ui_sud', 'sub_ui_sud', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY))")
      ->execute([$entImpayee]);
    $pdo->prepare("INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, password_hash, actif) VALUES (?, ?, 'gestionnaire', 'Marc', 'Sud', 'marc@sud.test', ?, 1)")
      ->execute([Repository::uuid(), $entImpayee, password_hash('ClientUi2026!', PASSWORD_DEFAULT)]);

    // Entreprise 4 : Gelée (capture 347)
    $entGelee = Repository::uuid();
    $pdo->prepare("INSERT INTO entreprises (id, nom, statut, gelee_le, gel_motif, abonnement_statut) VALUES (?, 'Atelier Ouest', 'suspendue', NOW(), 'Vérification facture', 'essai')")
      ->execute([$entGelee]);
    $pdo->prepare("INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, password_hash, actif) VALUES (?, ?, 'gestionnaire', 'Paul', 'Ouest', 'paul@ouest.test', ?, 1)")
      ->execute([Repository::uuid(), $entGelee, password_hash('ClientUi2026!', PASSWORD_DEFAULT)]);

    // Entreprise 5 : Corbeille (capture 367)
    $entCorbeille = Repository::uuid();
    $pdo->prepare("INSERT INTO entreprises (id, nom, statut, supprimee_le, abonnement_statut) VALUES (?, 'Ancienne Flotte', 'suspendue', DATE_SUB(NOW(), INTERVAL 3 DAY), 'resilie')")
      ->execute([$entCorbeille]);

    // Quelques lignes de journal (capture 366)
    $pdo->prepare("INSERT INTO journal_admin (administrateur_id, administrateur_nom, entreprise_id, entreprise_nom, action, detail, ip) VALUES
      (?, 'Hamdi Admin', ?, 'Transports Martin', 'virement_enregistre', '15 véhicules, annuel', '127.0.0.1'),
      (?, 'Hamdi Admin', ?, 'Atelier Ouest', 'entreprise_gelee', 'Vérification facture', '127.0.0.1')")
      ->execute([$adminId, $entActive, $adminId, $entGelee]);

    echo json_encode([
      'email' => $email,
      'password' => $mdp,
      'secret' => $secret,
      'entActive' => $entActive,
      'entEssai' => $entEssai,
      'entImpayee' => $entImpayee,
      'entGelee' => $entGelee,
      'entCorbeille' => $entCorbeille,
      'gestActive' => $gestActive,
    ]);
  `);
  return JSON.parse(out);
}

function nettoyerDonnees() {
  try {
    phpEval(`
      require 'tests/support/harness.php';
      $pdo = testPdo();
      testResetState($pdo, true);
    `);
  } catch { /* nettoyage best-effort */ }
}

function decoderBase32(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = str.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function genererTotp(secret) {
  const key = decoderBase32(secret);
  const step = Math.floor(Date.now() / 30000);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = h[19] & 0x0f;
  const bin = ((h[offset] & 0x7f) << 24) | ((h[offset + 1] & 0xff) << 16) | ((h[offset + 2] & 0xff) << 8) | (h[offset + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, '0');
}

function brancherSurveillance(page) {
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !/Failed to load resource: the server responded with a status of (401|403|404)/.test(msg.text())) {
      erreursConsole.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => erreursConsole.push(`pageerror: ${err.message}`));
}

async function sansDebordement(page, nom) {
  const trop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(trop <= 1, `[${nom}] débordement horizontal de ${trop} px`);
}

async function verifierBoutonsLisibles(page, nom) {
  const illisibles = await page.evaluate(() => {
    const parseRgb = (s) => {
      const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
    };
    const lum = ({ r, g, b }) => {
      const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const fondEffectif = (el) => {
      let cur = el;
      while (cur) {
        const bg = parseRgb(getComputedStyle(cur).backgroundColor);
        if (bg && bg.a > 0.5) return bg;
        cur = cur.parentElement;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    };
    const bad = [];
    for (const btn of document.querySelectorAll('button')) {
      if (btn.offsetParent === null) continue;
      const txt = (btn.textContent || '').trim();
      if (!txt) continue;
      const fg = parseRgb(getComputedStyle(btn).color);
      const bg = fondEffectif(btn);
      if (!fg || !bg) continue;
      const l1 = lum(fg);
      const l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      if (ratio < 3) bad.push(`${txt} (ratio ${ratio.toFixed(2)})`);
    }
    return bad;
  });
  assert.deepEqual(illisibles, [], `[${nom}] boutons peu lisibles`);
}

async function capturer(page, fichier) {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(CAPTURES, `${fichier}.png`) });
}

before(async () => {
  fixture = preparerDonnees();
  browser = await chromium.launch({ headless: true });
  sharedCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  sharedPage = await sharedCtx.newPage();
  await sharedPage.exposeFunction('__pfNoterCspAdmin', (txt) => erreursConsole.push(`CSP: ${txt}`));
  await sharedPage.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => window.__pfNoterCspAdmin(`${e.violatedDirective}: ${e.blockedURI}`));
  });
  brancherSurveillance(sharedPage);
});

after(async () => {
  await sharedCtx?.close();
  await browser?.close();
  nettoyerDonnees();
});

test('aucun nom en « ad-… » : les bloqueurs de publicité masqueraient la page', () => {
  const dossier = path.join(ROOT, 'public', 'assets', 'js', 'admin');
  const fichiers = [
    path.join(ROOT, 'public', 'admin', 'index.php'),
    path.join(ROOT, 'public', 'assets', 'css', 'admin.css'),
    ...fs.readdirSync(dossier, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join(dossier, f)),
  ];
  assert.ok(fichiers.length > 10, 'fichiers de l’administration trouvés');
  const interdits = fichiers.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/(?<![\w-])ads?-[a-z][\w-]*/g)].map((m) => `${path.basename(f)} : ${m[0]}`));
  assert.deepEqual([...new Set(interdits)], []);
});

test('écrans 370, 369 et 340 à 368 en 1440×900 + captures + lisibilité', async () => {
  const page = sharedPage;

  // 370 connexion e-mail et mot de passe
  await page.goto(ADMIN_URL, { waitUntil: 'networkidle' });
  await page.locator('input[type="email"]').waitFor();
  await capturer(page, '370-connexion-e-mail-et-mot-de-passe');
  await sansDebordement(page, '370');
  await verifierBoutonsLisibles(page, '370');

  // 369 code de sécurité
  await page.locator('input[type="email"]').fill(fixture.email);
  await page.locator('input[type="password"]').fill(fixture.password);
  await page.locator('button[type="submit"]').click();
  await page.locator('input[inputmode="numeric"], input[autocomplete="one-time-code"], input[type="text"]').first().waitFor();
  await capturer(page, '369-connexion-code-de-securite');
  await sansDebordement(page, '369');

  // 340 tableau de bord
  await page.locator('input[inputmode="numeric"], input[autocomplete="one-time-code"], input[type="text"]').first().fill(genererTotp(fixture.secret));
  await page.locator('button[type="submit"]').click();
  await page.locator('.pfa-nav').waitFor();
  await capturer(page, '340-tableau-de-bord');
  await sansDebordement(page, '340');
  await verifierBoutonsLisibles(page, '340');

  // 341 liste des entreprises
  await page.goto(`${ADMIN_URL}#/entreprises`, { waitUntil: 'networkidle' });
  await page.locator('table').first().waitFor();
  await capturer(page, '341-liste-des-entreprises');
  await sansDebordement(page, '341');
  await verifierBoutonsLisibles(page, '341');

  // 348 ajouter une entreprise (dialog)
  await page.getByRole('button', { name: /Ajouter une entreprise/i }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '348-ajouter-une-entreprise');
  await page.keyboard.press('Escape');

  // 342 fiche aperçu
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/apercu`, { waitUntil: 'networkidle' });
  await page.locator('.pfa-card').first().waitFor();
  await capturer(page, '342-fiche-apercu');
  await sansDebordement(page, '342');
  await verifierBoutonsLisibles(page, '342');

  // 349 modifier entreprise
  await page.getByRole('button', { name: 'Modifier', exact: true }).first().click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '349-modifier-une-entreprise');
  await page.keyboard.press('Escape');

  // 350 geler
  await page.getByRole('button', { name: 'Geler', exact: true }).first().click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '350-geler-une-entreprise');
  await page.keyboard.press('Escape');

  // 351 supprimer
  await page.getByRole('button', { name: 'Supprimer', exact: true }).first().click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '351-supprimer-une-entreprise');
  await page.keyboard.press('Escape');

  // 352 enregistrer virement
  await page.getByRole('button', { name: 'Enregistrer un virement' }).first().click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '352-enregistrer-un-virement');
  await page.keyboard.press('Escape');

  // 364 voir en tant que (choisir un compte)
  await page.getByRole('button', { name: 'Voir en tant que' }).first().click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '364-voir-en-tant-que-choisir-un-compte');
  await page.keyboard.press('Escape');

  // 343 forfait et virements + 355 retirer
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/forfait`, { waitUntil: 'networkidle' });
  await capturer(page, '343-fiche-forfait-et-virements');
  await sansDebordement(page, '343');
  const btnRetirer = page.getByRole('button', { name: /Retirer le forfait/i });
  if (await btnRetirer.count()) {
    await btnRetirer.first().click();
    await page.locator('dialog[open]').waitFor();
    await capturer(page, '355-retirer-un-forfait');
    await page.keyboard.press('Escape');
  }

  // 344 comptes + 359 ajouter + 358 menu actions + 360 modifier + 361 lien mdp + 363 supprimer
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/comptes`, { waitUntil: 'networkidle' });
  await page.locator('table tbody tr').first().waitFor();
  await capturer(page, '344-fiche-comptes');
  await sansDebordement(page, '344');

  await page.getByRole('button', { name: /Ajouter un compte/i }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '359-ajouter-un-compte');
  await page.keyboard.press('Escape');

  // Ouvrir menu Actions sur 1re ligne
  await page.locator('table tbody tr').first().locator('button[aria-haspopup="menu"]').click();
  await page.locator('.pfa-menu').waitFor();
  await capturer(page, '358-actions-sur-un-compte');
  await page.getByRole('menuitem', { name: 'Modifier' }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '360-modifier-un-compte');
  await page.keyboard.press('Escape');

  // 361 lien mot de passe
  await page.locator('table tbody tr').nth(1).locator('button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: /Envoyer un lien de mot de passe/i }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '361-envoyer-un-lien-de-mot-de-passe');
  await page.keyboard.press('Escape');

  // 363 supprimer compte
  await page.locator('table tbody tr').nth(1).locator('button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Supprimer' }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '363-supprimer-un-compte');
  await page.keyboard.press('Escape');

  // 345 historique
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/historique`, { waitUntil: 'networkidle' });
  await capturer(page, '345-fiche-historique');
  await sansDebordement(page, '345');

  // 346 paiement refusé + 354 passer carte -> virement
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entImpayee}/apercu`, { waitUntil: 'networkidle' });
  await capturer(page, '346-fiche-paiement-refuse');
  const btnPasser = page.getByRole('button', { name: 'Passer au virement' });
  if (await btnPasser.count()) {
    await btnPasser.click();
    await page.locator('dialog[open]').waitFor();
    await capturer(page, '354-passer-de-la-carte-au-virement');
    await page.keyboard.press('Escape');
  }

  // 347 entreprise gelée
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entGelee}/apercu`, { waitUntil: 'networkidle' });
  await capturer(page, '347-fiche-entreprise-gelee');

  // 356 prolonger un essai
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entEssai}/apercu`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Prolonger l’essai/i }).click();
  await page.locator('dialog[open]').waitFor();
  await capturer(page, '356-prolonger-un-essai');
  await page.keyboard.press('Escape');

  // 357 registre des virements
  await page.goto(`${ADMIN_URL}#/virements`, { waitUntil: 'networkidle' });
  await capturer(page, '357-registre-des-virements');
  await sansDebordement(page, '357');

  // 366 journal des actions
  await page.goto(`${ADMIN_URL}#/journal`, { waitUntil: 'networkidle' });
  await capturer(page, '366-journal-des-actions');
  await sansDebordement(page, '366');

  // 367 corbeille + 368 effacer pour toujours
  await page.goto(`${ADMIN_URL}#/corbeille`, { waitUntil: 'networkidle' });
  await capturer(page, '367-corbeille');
  await sansDebordement(page, '367');
  const btnEff = page.getByRole('button', { name: /Effacer/i });
  if (await btnEff.count()) {
    await btnEff.first().click();
    await page.locator('dialog[open]').waitFor();
    await capturer(page, '368-effacer-pour-toujours');
    await page.keyboard.press('Escape');
  }

  assert.deepEqual(erreursConsole, [], `Erreurs console/CSP : ${erreursConsole.join(' | ')}`);
});

test('menu « Actions » entièrement visible sur la 1re ET la dernière ligne (onglet Comptes)', async () => {
  const page = sharedPage;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/comptes`, { waitUntil: 'networkidle' });
  await page.locator('table tbody tr button[aria-haspopup="menu"]').first().waitFor();
  const rows = page.locator('table tbody tr');
  const total = await rows.count();
  assert.ok(total >= 2, `au moins 2 comptes attendus, reçu ${total}`);

  const verifierMenu = async (idx, libelle) => {
    await rows.nth(idx).locator('button[aria-haspopup="menu"]').click();
    const menu = page.locator('.pfa-menu');
    await menu.waitFor();
    const res = await menu.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const clipped = [];
      // Chaque choix du menu doit être au premier plan en haut, au centre et en bas : rien ne le coupe ni ne le couvre.
      for (const choix of el.querySelectorAll('[role="menuitem"]')) {
        const c = choix.getBoundingClientRect();
        for (const y of [c.top + 2, (c.top + c.bottom) / 2, c.bottom - 2]) {
          if (!choix.contains(document.elementFromPoint((c.left + c.right) / 2, y))) clipped.push(`« ${choix.textContent} » à y=${Math.round(y)}`);
        }
      }
      const horsEcran = r.bottom > window.innerHeight || r.right > window.innerWidth || r.top < 0 || r.left < 0;
      return { rect: { top: r.top, bottom: r.bottom, left: r.left, right: r.right }, vh: window.innerHeight, vw: window.innerWidth, clipped, horsEcran };
    });
    await page.keyboard.press('Escape');
    assert.equal(res.clipped.length, 0, `[${libelle}] menu Actions coupé ou couvert : ${res.clipped.join(' ; ')}`);
    assert.equal(res.horsEcran, false, `[${libelle}] menu Actions hors viewport : ${JSON.stringify(res)}`);
  };

  await verifierMenu(0, '1re ligne');
  await verifierMenu(total - 1, 'dernière ligne');
});

test('espacement entre les cadres de la fiche et entre le bandeau et les cadres (342 / 346)', async () => {
  const page = sharedPage;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entImpayee}/apercu`, { waitUntil: 'networkidle' });
  await page.locator('.pfa-alert').waitFor();
  await page.locator('.pfa-card').nth(2).waitFor();

  const gaps = await page.evaluate(() => {
    const alert = document.querySelector('.pfa-alert');
    const cards = Array.from(document.querySelectorAll('.pfa-card'));
    const issues = [];
    if (alert && cards.length > 0) {
      const a = alert.getBoundingClientRect();
      const c0 = cards[0].getBoundingClientRect();
      const gapBandeau = Math.round(c0.top - a.bottom);
      if (gapBandeau < 12) issues.push(`bandeau→1er cadre: ${gapBandeau} px (< 12 px)`);
    }
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        const r1 = cards[i].getBoundingClientRect();
        const r2 = cards[j].getBoundingClientRect();
        // Même colonne (chevauchement horizontal)
        const overlapX = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left) > 10;
        if (overlapX) {
          const gapV = Math.round(Math.max(r2.top - r1.bottom, r1.top - r2.bottom));
          if (gapV < 12) issues.push(`cadre ${i + 1}→cadre ${j + 1}: ${gapV} px (< 12 px)`);
        }
        // Même ligne (chevauchement vertical)
        const overlapY = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top) > 10;
        if (overlapY) {
          const gapH = Math.round(Math.max(r2.left - r1.right, r1.left - r2.right));
          if (gapH < 12) issues.push(`cadre ${i + 1}↔cadre ${j + 1}: ${gapH} px (< 12 px)`);
        }
      }
    }
    return issues;
  });

  assert.deepEqual(gaps, [], `Cadres ou bandeau collés sur la fiche 346 : ${gaps.join(' ; ')}`);
});

test('navigation clavier, Échap et retour du focus dans les fenêtres <dialog>', async () => {
  const page = sharedPage;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/apercu`, { waitUntil: 'networkidle' });

  const declencheur = page.getByRole('button', { name: 'Modifier', exact: true }).first();
  await declencheur.focus();
  await declencheur.click();
  const dlg = page.locator('dialog[open]');
  await dlg.waitFor();

  // Tab reste dans la fenêtre
  await page.keyboard.press('Tab');
  const dansDialog = await page.evaluate(() => Boolean(document.activeElement?.closest('dialog[open]')));
  assert.equal(dansDialog, true, 'le focus après Tab doit être dans le dialog ouvert');

  // Escape ferme la fenêtre et rend le focus au déclencheur
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
  const focusRetourne = await declencheur.evaluate((el) => document.activeElement === el);
  assert.equal(focusRetourne, true, 'le focus doit revenir sur le bouton déclencheur après Échap');
});

test('barre de consultation (365) dans un nouvel onglet, sur ordinateur et téléphone + retour par « Quitter »', async () => {
  const admin = sharedPage;
  await admin.setViewportSize({ width: 1440, height: 900 });
  await admin.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/apercu`, { waitUntil: 'networkidle' });

  // Fenêtre « Voir en tant que » : l'espace s'ouvre à côté, l'administration reste en place.
  const ouvrir = async () => {
    await admin.getByRole('button', { name: 'Voir en tant que' }).first().click();
    await admin.locator('dialog[open]').waitFor();
    const [onglet] = await Promise.all([sharedCtx.waitForEvent('page'), admin.locator('dialog[open] button.pfa-btn-primary').click()]);
    brancherSurveillance(onglet);
    await onglet.waitForURL((u) => u.pathname === '/');
    await onglet.locator('.pf-consult-bar').waitFor({ state: 'visible' });
    await onglet.locator('#chargement').waitFor({ state: 'detached' });
    assert.ok(admin.url().includes('/admin/'), 'l’administration reste dans son onglet');
    assert.equal(await admin.locator('dialog[open]').count(), 0, 'la fenêtre de choix se ferme');
    return onglet;
  };
  let page = await ouvrir();
  await capturer(page, '365-espace-du-client-consultation-seule');
  await sansDebordement(page, '365-desktop');

  // Téléphone 390×844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await capturer(page, '365-mobile-consultation-seule');
  await sansDebordement(page, '365-mobile');

  // « Quitter » ferme l'onglet du client.
  await Promise.all([page.waitForEvent('close'), page.getByRole('button', { name: /Quitter/i }).click()]);
  await admin.locator('.pfa-nav').waitFor();

  // Menu « Actions » d'un compte : nouvel onglet aussi ; une seconde consultation réutilise le même.
  await admin.goto(`${ADMIN_URL}#/entreprises/${fixture.entActive}/comptes`, { waitUntil: 'networkidle' });
  const choisir = async (rang) => {
    await admin.locator('table tbody tr').nth(rang).locator('button[aria-haspopup="menu"]').click();
    await admin.getByRole('menuitem', { name: /Voir en tant que/ }).click();
  };
  [page] = await Promise.all([sharedCtx.waitForEvent('page'), choisir(0)]);
  await page.locator('.pf-consult-bar b').waitFor();
  const premier = await page.locator('.pf-consult-bar b').textContent();
  await choisir(1);
  await page.waitForFunction((nom) => { const b = document.querySelector('.pf-consult-bar b'); return b && b.textContent !== nom; }, premier);
  assert.equal(sharedCtx.pages().length, 2, 'un seul onglet de consultation');

  // Administration fermée entre-temps : « Quitter » y retourne dans l'onglet restant.
  await page.evaluate(() => { window.opener = null; });
  await page.getByRole('button', { name: /Quitter/i }).click();
  await page.waitForURL((u) => u.pathname.startsWith('/admin'));
  await page.locator('.pfa-nav').waitFor();
  await page.close();
});

test('écrans principaux en mobile 390×844 + captures + sans débordement', async () => {
  const page = sharedPage;
  await page.setViewportSize({ width: 390, height: 844 });
  const debordements = [];

  for (const [nom, hash] of [
    ['340-mobile-tableau-de-bord', '#/'],
    ['341-mobile-liste-des-entreprises', '#/entreprises'],
    ['342-mobile-fiche-apercu', `#/entreprises/${fixture.entActive}/apercu`],
    ['357-mobile-registre-des-virements', '#/virements'],
    ['366-mobile-journal-des-actions', '#/journal'],
    ['367-mobile-corbeille', '#/corbeille'],
  ]) {
    await page.goto(`${ADMIN_URL}${hash}`, { waitUntil: 'networkidle' });
    await capturer(page, nom);
    const trop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (trop > 1) debordements.push(`${nom} (${trop} px)`);
  }
  assert.deepEqual(debordements, [], `Débordements horizontaux mobile : ${debordements.join(', ')}`);
});
