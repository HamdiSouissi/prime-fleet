// Suite Playwright : recette visuelle phase 4 sur les écrans macOS (coûts, factures à
// vérifier, nouvelle dépense), ordinateur et téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_URL, apiCall, bouton, chromium, dossierCaptures, echapper, feuille, inscrire, isoDans, nettoyer,
  ouvrirFenetre, ouvrirPage, pageM, recharger, sansDebordement, surveillance, viderLimites,
} from './support/navigateur.mjs';

const capture = dossierCaptures('tests-phase-4');
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test('Recette visuelle phase 4 : coûts, factures, nouvelle dépense, téléphone', async () => {
  const prefix = `rec4.${Date.now()}.`;
  viderLimites();
  const browser = await chromium.launch({ headless: true });
  const suivi = surveillance();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await suivi.brancher(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });

    // Données : un compte, deux véhicules, des dépenses, une facture à vérifier.
    const csrf = await inscrire(page, `${prefix}hamdi@pftest.local`);
    const veh = async (marque, modele, plaque, km) => (await apiCall(page, 'vehicules.create', { csrf, body: { marque, modele, plaque, categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: km } })).json.data.vehicule.id;
    const v1 = await veh('Renault', 'Master', 'GE-482-KL', 86420);
    const v2 = await veh('Ford', 'Transit', 'EK-115-QP', 52000);
    const date = isoDans(0);
    for (const body of [
      { vehicule_id: v1, categorie: 'carburant', date, montant_centimes: 6840, litres: 37.5, km: 86420, fournisseur: 'Total Énergies' },
      { vehicule_id: v1, categorie: 'reparations', date, montant_centimes: 51200, km: 86100, fournisseur: 'Garage Renault' },
      { vehicule_id: v2, categorie: 'entretien', date, montant_centimes: 21490, km: 52100, fournisseur: 'Norauto' },
    ]) {
      const r = await apiCall(page, 'depenses.create', { csrf, body });
      assert.equal(r.status, 201, `dépense : ${JSON.stringify(r.json)}`);
    }
    await apiCall(page, 'lecture.save', { csrf, body: { lectureAuto: false, vehiculePropose: 'automatique' } });
    const envoi = await page.evaluate(async ({ csrf, png }) => {
      const fd = new FormData();
      fd.append('fichier', new Blob([Uint8Array.from(atob(png), (c) => c.charCodeAt(0))], { type: 'image/png' }), 'facture.png');
      fd.append('lire', '1');
      const res = await fetch('/api/index.php?action=factures.upload', { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'PrimeFleet', 'X-CSRF-Token': csrf }, body: fd });
      return res.status;
    }, { csrf, png: PNG });
    assert.equal(envoi, 201, 'envoi d’une facture');

    // --- Ordinateur ---
    await recharger(page);
    const win = await ouvrirFenetre(page, 'Coûts');
    await win.getByText('Coût réel', { exact: false }).first().waitFor();
    await page.waitForTimeout(800);
    const texte = await win.textContent();
    assert.match(texte, /à vérifier/i, 'factures à vérifier');
    assert.match(texte.replace(/\s/g, ' '), /795/, 'le total des dépenses est affiché');
    await capture(page, 'ordinateur-couts');
    await suivi.classes(page);
    await bouton(win, 'Ajouter').click();
    await feuille(page).getByText('Nouvelle dépense').waitFor();
    await page.waitForTimeout(400);
    await capture(page, 'ordinateur-nouvelle-depense');
    await suivi.classes(page);
    await echapper(page);

    // --- Téléphone ---
    await page.setViewportSize({ width: 390, height: 844 });
    await recharger(page);
    await ouvrirPage(page, 'Coûts');
    await page.waitForTimeout(800);
    const mob = await pageM(page).textContent();
    assert.match(mob, /Master/, 'classement des véhicules');
    assert.match(mob, /à vérifier/i, 'factures à vérifier');
    await sansDebordement(page, 'coûts');
    await capture(page, 'mobile-couts');
    await suivi.classes(page);
    await pageM(page).locator('.pf-choix button:text-is("Année")').click();
    await page.waitForTimeout(700);
    await capture(page, 'mobile-couts-annee');
    await page.locator('button[aria-label="Ajouter une dépense"]:visible').click();
    await page.waitForTimeout(400);
    const choix = await feuille(page).textContent();
    for (const nom of ['Photographier une facture', 'Saisir à la main']) assert.ok(choix.includes(nom), `menu : ${nom}`);
    await capture(page, 'mobile-ajouter');
    await feuille(page).getByText('Saisir à la main').click();
    await page.waitForTimeout(600);
    await sansDebordement(page, 'saisie');
    await capture(page, 'mobile-saisie');
    await recharger(page);
    await ouvrirPage(page, 'Coûts');
    await pageM(page).getByText(/à vérifier/i).first().click();
    await page.waitForTimeout(1000);
    await sansDebordement(page, 'à vérifier');
    await capture(page, 'mobile-a-verifier');
    await suivi.classes(page);

    suivi.conclure();
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
