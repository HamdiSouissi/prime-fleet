// Suite Playwright : recette visuelle phase 2 sur les écrans macOS (véhicules, conducteurs,
// documents, affectations), clavier Échap/focus, classes CSS, aucun débordement à 390 px,
// et mot de passe temporaire toujours affiché même si l'écran a changé.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_URL, MINI_PDF, apiCall, bouton, champDe, chromium, deposer, dossierCaptures, echapper, feuille, inscrire,
  nettoyer, ouvrirFenetre, ouvrirPage, pageM, ralentir, recharger, sansDebordement, surveillance, viderLimites,
} from './support/navigateur.mjs';

const capture = dossierCaptures('tests-phase-2');
const pdf = (name) => ({ name, mimeType: 'application/pdf', buffer: MINI_PDF });

test('Recette visuelle phase 2 : véhicules, conducteurs, documents, clavier et mot de passe temporaire', async () => {
  const prefix = `rec2.${Date.now()}.`;
  viderLimites();
  const browser = await chromium.launch({ headless: true });
  const suivi = surveillance();

  try {
    // ================= ORDINATEUR 1440x900 =================
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await suivi.brancher(page);
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const csrf = await inscrire(page, `${prefix}hamdi@pftest.local`);
    await recharger(page);
    await page.getByText('Bienvenue, Hamdi').filter({ visible: true }).waitFor();

    // Véhicules, liste vide.
    let win = await ouvrirFenetre(page, 'Véhicules');
    assert.match(await win.textContent(), /véhicule/i);
    await capture(page, 'ordinateur-gestionnaire-vehicules-vide');
    await suivi.classes(page);

    // Nouveau véhicule : Échap ferme la feuille, pas la fenêtre, et rend le focus au bouton.
    const fenetres = await page.locator('.pf-win').count();
    const ajouter = win.locator('.pf-go:visible').first();
    await ajouter.focus();
    await ajouter.click();
    let f = feuille(page);
    await champDe(f, 'Plaque').fill('GC-221-LV');
    await champDe(f, 'Marque').fill('Toyota');
    await champDe(f, 'Modèle').fill('Proace');
    await capture(page, 'ordinateur-nouveau-vehicule');
    await echapperSaisie(page);
    assert.equal(await page.locator('.pf-win').count(), fenetres, 'Échap ne ferme pas la fenêtre');
    assert.ok(await ajouter.evaluate((b) => b === document.activeElement), 'Échap rend le focus au bouton Ajouter');

    // Données réalistes par l'API (le Renault Master en premier).
    const creer = async (action, body, cle) => {
      const r = await apiCall(page, action, { csrf, body });
      assert.ok(r.status < 300, `${action} : ${JSON.stringify(r.json)}`);
      return cle ? r.json.data[cle] : r.json.data;
    };
    const v1 = (await creer('vehicules.create', { marque: 'Renault', modele: 'Master', version: 'L2H2', plaque: 'GE-482-KL', categorie: 'utilitaire', energie: 'diesel', annee: 2021, puissance_ch: 135, kilometrage: 86420 }, 'vehicule')).id;
    await page.waitForTimeout(1050);
    const v2 = (await creer('vehicules.create', { marque: 'Ford', modele: 'Transit', plaque: 'EK-115-QP', categorie: 'utilitaire', energie: 'diesel', annee: 2022, kilometrage: 64905 }, 'vehicule')).id;
    const karim = await creer('equipe.create', { prenom: 'Karim', nom: 'Benali', email: `${prefix}karim@pftest.local`, telephone: '06 12 34 56 78', role: 'conducteur' });
    const sara = await creer('equipe.create', { prenom: 'Sara', nom: 'Martin', email: `${prefix}sara@pftest.local`, telephone: '06 98 76 54 32', role: 'conducteur' });
    await creer('affectations.assign', { vehicule_id: v1, conducteur_id: karim.utilisateur.id, debut: '2025-03-04' });
    await creer('affectations.assign', { vehicule_id: v2, conducteur_id: sara.utilisateur.id, debut: '2024-01-12' });

    // Accueil de démarrage, étapes 1 et 2 faites.
    await recharger(page);
    await page.getByText('Votre flotte prend forme').filter({ visible: true }).waitFor();
    assert.match(await page.locator('.pf-win').first().textContent(), /Renault Master/, 'le premier véhicule est rappelé');
    await capture(page, 'ordinateur-gestionnaire-accueil-etapes-faites');
    await suivi.classes(page);

    // Une qualification crée une échéance : elles sont enregistrées après l'accueil de démarrage.
    for (const [type, date] of [['permis_B', '2033-05-01'], ['permis_C', '2031-08-01'], ['fco', '2028-05-01']]) {
      await creer('qualifications.save', { conducteur_id: sara.utilisateur.id, type, date_expiration: date });
    }

    // Fiche véhicule, modifier, archiver.
    win = await ouvrirFenetre(page, 'Véhicules');
    await win.locator('button[data-id]:has-text("Renault Master")').click();
    await page.waitForTimeout(700);
    await capture(page, 'ordinateur-fiche-vehicule-reduite');
    await suivi.classes(page);
    await bouton(win, 'Modifier').click();
    await capture(page, 'ordinateur-modifier-vehicule');
    await bouton(feuille(page), 'Archiver le véhicule').click();
    await page.getByText(/Archiver la Renault Master/).waitFor();
    await capture(page, 'ordinateur-archiver-vehicule');
    await echapper(page);
    while (await page.locator('.pf-voile').count()) await echapper(page);

    // Changer de conducteur.
    await bouton(win, 'Changer de conducteur').click();
    await page.waitForTimeout(400);
    await capture(page, 'ordinateur-changer-conducteur');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.pf-voile, .pf-couche').filter({ visible: true }).count(), 0, 'Échap ferme le choix du conducteur');

    // Documents : fichier refusé, envoi en cours, liste, aperçu.
    await win.locator('button[data-v]:text-is("Documents")').click();
    await bouton(win, 'Ajouter un document').click();
    await capture(page, 'ordinateur-ajouter-document');
    // Trois entrées depuis la lecture par photo (325) : Scanner, Importer une photo, Importer un PDF.
    const choisir = () => feuille(page).locator('button:visible', { hasText: 'Importer un PDF' }).first();
    await deposer(page, choisir(), { name: 'scan-lourd.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(11 * 1024 * 1024, 65) });
    assert.match(await feuille(page).textContent(), /10\s*Mo/, 'la limite de 10 Mo est rappelée');
    await capture(page, 'ordinateur-ajouter-document-erreur');
    await deposer(page, feuille(page).locator('button:visible', { hasText: /^Choisir/ }).first(), pdf('carte-grise.pdf'));
    let retablir = await ralentir(page, 'documents.upload', 900);
    await bouton(feuille(page), 'Ajouter le document').click();
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.pf-voile').count(), 1, 'la feuille reste ouverte pendant l’envoi');
    await capture(page, 'ordinateur-ajouter-document-envoi');
    await page.locator('.pf-voile').waitFor({ state: 'detached', timeout: 8000 });
    await retablir();
    await bouton(win, 'Ouvrir').waitFor();
    await capture(page, 'ordinateur-fiche-vehicule-documents');
    await bouton(win, 'Ouvrir').click();
    await page.waitForTimeout(600);
    await capture(page, 'ordinateur-apercu-document');
    await echapper(page);

    // Conducteurs : fiche et modification.
    win = await ouvrirFenetre(page, 'Conducteurs');
    await win.locator('button[data-id]:has-text("Sara")').click();
    await page.waitForTimeout(700);
    await capture(page, 'ordinateur-fiche-conducteur-reduite');
    await suivi.classes(page);
    await bouton(win, 'Modifier').click();
    await page.waitForTimeout(300);
    await capture(page, 'ordinateur-modifier-conducteur');
    await echapper(page);

    // Mot de passe temporaire toujours affiché si la fenêtre se ferme pendant la réinitialisation.
    retablir = await ralentir(page, 'equipe.reset_password', 900);
    await win.locator('button[data-id]:has-text("Sara")').click({ button: 'right' });
    await page.getByText('Réinitialiser le mot de passe', { exact: true }).filter({ visible: true }).first().click();
    await bouton(feuille(page), 'Réinitialiser').click();
    await win.locator('[data-feu="fermer"]').click({ force: true, timeout: 3000 }).catch(() => {});
    const code = page.locator('[aria-label="Mot de passe temporaire"]');
    await code.waitFor({ timeout: 8000 });
    assert.ok((await code.textContent()).replace(/\s/g, '').length >= 12, 'mot de passe temporaire affiché');
    await bouton(feuille(page), 'Terminé').click();
    await retablir();

    // ================= TÉLÉPHONE 390x844 =================
    await page.setViewportSize({ width: 390, height: 844 });
    await recharger(page);
    await page.waitForTimeout(500);
    await sansDebordement(page, 'accueil');
    await capture(page, 'mobile-gestionnaire-accueil-etapes-faites');
    await suivi.classes(page);

    await ouvrirPage(page, 'Véhicules');
    await sansDebordement(page, 'véhicules');
    await pageM(page).getByText('Renault Master').first().click();
    await bouton(pageM(page), 'Modifier').waitFor();
    await page.waitForTimeout(500);
    await sansDebordement(page, 'fiche véhicule');
    await capture(page, 'mobile-fiche-vehicule-reduite');
    await suivi.classes(page);

    // Documents du véhicule.
    await pageM(page).getByText('Documents', { exact: true }).first().click();
    const plus = page.locator('button[aria-label="Ajouter un document"]:visible');
    await plus.waitFor();
    await page.waitForTimeout(500);
    await sansDebordement(page, 'documents');
    await capture(page, 'mobile-documents-vehicule');
    await plus.click();
    await capture(page, 'mobile-ajouter-document');
    await deposer(page, page.locator('.pf-doc-choix-mob:visible', { hasText: 'Importer un PDF' }), { name: 'bad.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZfake') });
    await page.getByText(/Format non accepté/).filter({ visible: true }).first().waitFor();
    await capture(page, 'mobile-ajouter-document-format-refuse');
    await deposer(page, bouton(page, 'Choisir un autre fichier'), pdf('assurance.pdf'));
    retablir = await ralentir(page, 'documents.upload', 900);
    await bouton(feuille(page), 'Ajouter le document').click();
    await page.waitForTimeout(300);
    await capture(page, 'mobile-ajouter-document-envoi');
    await page.locator('.pf-voile').waitFor({ state: 'detached', timeout: 8000 });
    await retablir();
    await pageM(page).locator('.pf-wd button').first().click();
    await page.waitForTimeout(600);
    await capture(page, 'mobile-apercu-document');

    // Modifier, archiver, nouveau véhicule.
    await recharger(page);
    await ouvrirPage(page, 'Véhicules');
    await pageM(page).getByText('Renault Master').first().click();
    await bouton(pageM(page), 'Modifier').click();
    await page.waitForTimeout(400);
    await capture(page, 'mobile-modifier-vehicule');
    await bouton(feuille(page), 'Archiver le véhicule').click();
    await page.getByText(/Archiver la Renault Master/).waitFor();
    await capture(page, 'mobile-archiver-vehicule');
    await recharger(page);
    await ouvrirPage(page, 'Véhicules');
    await page.locator('button[aria-label="Ajouter un véhicule"]:visible').click();
    await page.waitForTimeout(400);
    await sansDebordement(page, 'nouveau véhicule');
    await capture(page, 'mobile-nouveau-vehicule');
    await echapper(page);

    // Conducteurs.
    await ouvrirPage(page, 'Conducteurs');
    await pageM(page).getByText('Sara Martin').first().click();
    await bouton(pageM(page), 'Modifier').waitFor();
    await page.waitForTimeout(500);
    await sansDebordement(page, 'fiche conducteur');
    await capture(page, 'mobile-fiche-conducteur-reduite');
    await suivi.classes(page);
    await bouton(pageM(page), 'Modifier').click();
    await page.waitForTimeout(400);
    await capture(page, 'mobile-modifier-conducteur');
    await echapper(page);
    await pageM(page).getByText('Changer de véhicule', { exact: true }).click();
    await page.waitForTimeout(400);
    await capture(page, 'mobile-affecter-vehicule');
    await echapper(page);

    // ================= CONDUCTEUR =================
    await apiCall(page, 'auth.logout', { csrf });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    const provisoire = karim.mot_de_passe_temporaire;
    const session = await apiCall(page, 'auth.login', { body: { email: `${prefix}karim@pftest.local`, password: provisoire, rester_connecte: false } });
    const change = await apiCall(page, 'auth.password', { csrf: session.json.data.csrf, body: { current_password: provisoire, new_password: 'KarimRecette2026' } });
    assert.ok(change.status < 300, `mot de passe du conducteur : ${JSON.stringify(change.json)}`);
    await recharger(page);
    await page.getByText(/Renault Master/).filter({ visible: true }).first().waitFor();
    await page.waitForTimeout(500);
    await capture(page, 'ordinateur-conducteur-accueil-avec-vehicule');
    await suivi.classes(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await recharger(page);
    await page.getByText('Bonjour Karim').filter({ visible: true }).waitFor();
    await sansDebordement(page, 'accueil conducteur');
    await capture(page, 'mobile-conducteur-accueil-avec-vehicule');
    await suivi.classes(page);

    // ================= ENTREPRISE VIDE =================
    const ctxVide = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const vide = await ctxVide.newPage();
    await suivi.brancher(vide);
    await vide.goto(APP_URL, { waitUntil: 'networkidle' });
    viderLimites();
    await inscrire(vide, `${prefix}vide@pftest.local`, { entreprise: 'Vide Test', prenom: 'Nora', nom: 'Vide' });
    await recharger(vide);
    const etape = vide.getByText('Ajoutez votre premier véhicule').filter({ visible: true });
    await etape.waitFor();
    // Le bouton de l'étape reste sous son texte.
    const action = await vide.getByRole('button', { name: 'Ajouter un véhicule' }).filter({ visible: true }).first().boundingBox();
    const titre = await etape.boundingBox();
    assert.ok(action.y >= titre.y + titre.height, 'le bouton est placé sous le texte de l’étape');
    await ouvrirPage(vide, 'Véhicules');
    await sansDebordement(vide, 'véhicules vide');
    await capture(vide, 'mobile-vehicules-vide');
    await suivi.classes(vide);

    suivi.conclure();
  } finally {
    await browser.close();
    nettoyer(prefix);
  }
});

/** Une saisie commencée peut demander confirmation avant d'être abandonnée. */
async function echapperSaisie(page) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const quitter = bouton(page.locator('.pf-voile'), 'Quitter');
  if (await quitter.count()) await quitter.click();
  await page.locator('.pf-voile').first().waitFor({ state: 'detached', timeout: 5000 });
}
