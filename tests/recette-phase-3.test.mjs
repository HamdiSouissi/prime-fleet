// Suite Playwright : recette visuelle phase 3 sur les écrans macOS (accueil, échéances et
// leurs actions, réglages des rappels, véhicules archivés), ordinateur et téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_URL, apiCall, bouton, chromium, dossierCaptures, echapper, feuille, inscrire, isoDans,
  nettoyer, ouvrirFenetre, ouvrirPage, recharger, sansDebordement, surveillance, viderLimites,
} from './support/navigateur.mjs';

const capture = dossierCaptures('tests-phase-3');

test('Recette visuelle phase 3 : accueils, échéances, actions, réglages, archivés', async () => {
  const prefix = `rec3.${Date.now()}.`;
  const email = `${prefix}hamdi@pftest.local`;
  viderLimites();
  const browser = await chromium.launch({ headless: true });
  const suivi = surveillance();

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await suivi.brancher(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const csrf = await inscrire(page, email);
    const creer = async (action, body, statut = 201) => {
      const r = await apiCall(page, action, { csrf, body });
      assert.equal(r.status, statut, `${action} : ${JSON.stringify(r.json)}`);
      return r.json.data;
    };
    const v1 = (await creer('vehicules.create', { marque: 'Renault', modele: 'Master', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2021, kilometrage: 86420 })).vehicule.id;
    await page.waitForTimeout(1050);
    const v2 = (await creer('vehicules.create', { marque: 'Ford', modele: 'Transit', plaque: 'EK-115-QP', categorie: 'utilitaire', energie: 'diesel', annee: 2022, kilometrage: 64905 })).vehicule.id;
    const sara = (await creer('equipe.create', { prenom: 'Sara', nom: 'Martin', email: `${prefix}sara@pftest.local`, role: 'conducteur' })).utilisateur.id;
    await apiCall(page, 'affectations.assign', { csrf, body: { vehicule_id: v1, conducteur_id: sara, debut: '2025-03-04' } });

    // Accueil de démarrage : l'étape 3 est active.
    await recharger(page);
    await page.getByText('Votre flotte prend forme').filter({ visible: true }).waitFor();
    assert.ok(await bouton(page.locator('.pf-win'), 'Ajouter une échéance').count(), 'bouton Ajouter une échéance');

    const { types } = (await apiCall(page, 'echeances.types', { method: 'GET', csrf })).json.data;
    const type = (categorie) => types.find((t) => t.categorie === categorie).id;
    await creer('echeances.create', { cible_type: 'vehicule', vehicule_id: v1, type_id: type('controle_technique'), date_echeance: isoDans(-2) });
    await creer('echeances.create', { cible_type: 'vehicule', vehicule_id: v2, type_id: type('assurance'), date_echeance: isoDans(4) });
    const pneus = (await creer('echeances.create', { cible_type: 'vehicule', vehicule_id: v2, type_id: type('pneus'), date_echeance: isoDans(20) })).echeance.id;
    await creer('echeances.rdv', { id: pneus, date: isoDans(3), heure: '09:00', lieu: 'Norauto Bobigny', prevenir_conducteur: false }, 200);

    // Accueil du gestionnaire avec les échéances et les widgets.
    await recharger(page);
    const accueil = page.locator('.pf-win').first();
    await accueil.getByText(/échéances à traiter cette semaine/).waitFor();
    const texte = await accueil.textContent();
    assert.match(texte, /2 échéances à traiter cette semaine/);
    assert.match(texte, /Contrôle technique/);
    assert.match(texte, /Renault Master/);
    assert.match(texte, /Assurance · Ford Transit/);
    const widgets = await page.locator('.pf-grille-widgets').textContent();
    for (const nom of ['Flotte', 'Conducteurs', 'rendez-vous', 'Coût réel']) assert.ok(widgets.includes(nom), `widget ${nom}`);
    await capture(page, 'ordinateur-accueil-gestionnaire');
    await suivi.classes(page);

    // « Prendre rendez-vous » depuis l'accueil ouvre la feuille ; Échap la ferme.
    await bouton(accueil, 'Prendre rendez-vous').click();
    await feuille(page).getByText('Prendre rendez-vous').first().waitFor();
    await page.waitForTimeout(500);
    await echapper(page);

    // Échéances : semaine, mois, année, liste.
    const win = await ouvrirFenetre(page, 'Échéances');
    for (const vue of ['Mois', 'Année', 'Liste']) {
      await win.locator(`.pf-segm button:text-is("${vue}")`).click();
      await page.waitForTimeout(400);
      await suivi.classes(page);
    }
    assert.match(await win.textContent(), /Contrôle technique/);
    await capture(page, 'ordinateur-echeances-liste');

    // Réglages : rappels et types.
    const reglages = await ouvrirFenetre(page, 'Réglages');
    await reglages.getByText('Rappels', { exact: false }).first().click();
    await reglages.getByText(/Heure d’envoi/).first().waitFor();
    await capture(page, 'ordinateur-reglages-rappels');
    await suivi.classes(page);
    await reglages.getByText('Types d’échéances').first().click();
    await page.waitForTimeout(600);
    await suivi.classes(page);

    // Véhicule archivé, visible sous « Archivés », puis restauré.
    await creer('vehicules.archive', { id: v2 }, 200);
    await recharger(page);
    const vehicules = await ouvrirFenetre(page, 'Véhicules');
    await vehicules.getByText('Archivés', { exact: true }).first().click();
    await bouton(vehicules, 'Restaurer').waitFor();
    await capture(page, 'ordinateur-vehicules-archives');
    await suivi.classes(page);
    await creer('vehicules.restore', { id: v2 }, 200);
    await ctx.close();

    // Téléphone : accueil des échéances, puis liste.
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mobile = await mctx.newPage();
    await suivi.brancher(mobile);
    await mobile.goto(APP_URL, { waitUntil: 'networkidle' });
    await apiCall(mobile, 'auth.login', { body: { email, password: 'PasswordRecette2026' } });
    await recharger(mobile);
    await mobile.getByText(/Contrôle technique/).filter({ visible: true }).first().waitFor();
    await sansDebordement(mobile, 'accueil');
    assert.match(await mobile.locator('.pf-page').last().textContent(), /Renault Master/);
    await capture(mobile, 'mobile-accueil-gestionnaire');
    await suivi.classes(mobile);
    const liste = await ouvrirPage(mobile, 'Échéances');
    await liste.locator('.pf-choix button:text-is("Liste")').click();
    await liste.getByText(/Contrôle technique/).first().waitFor();
    await sansDebordement(mobile, 'échéances');
    await capture(mobile, 'mobile-echeances-liste');
    await suivi.classes(mobile);
    await mctx.close();

    suivi.conclure();
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});
