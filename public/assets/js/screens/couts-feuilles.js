// Feuilles des coûts : nouvelle dépense (106, 126), lecture (107), refus (111, 125), détail (112), suppression (113), export (114) et formulaire de correction (108, 122).
import {
  chargerImageApi, createDepense, deleteDepense, exportCoutsUrl, factureFichierUrl, getDepense, getFacture, listCategoriesDepense, ouvrirApi, refuserFacture, telechargerApi, updateDepense, uploadFacture, validerFacture,
} from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler } from '../donnees.js';
import { barrePhotos, majPhotos } from '../photos-jour.js';
import { FEUILLE_M, GROS, annuler, aujourdhuiIso, nomVehicule, piedFeuille, poidsFichier, teteFeuille, teteFeuilleM } from '../fiches.js';
import {
  afficherErreurServeur, champ, champDate, champNombre, choix, confirmer, erreurKm, erreurLitres, factureNonPartie, serveurMuet, dateCourte, dateDe, dateLongue, euros, h, hr, ico, interrupteur, km, liste, lireNombre, majuscule, nomCourt, occuper, os, ouvrirVoile, remplir, toast, virgule, enDouceur,
} from '../ui.js';
import { choisirFichier, refus } from './documents.js';

const M = 'h-50 r-16 fs-16';
export const CATEGORIES = [
  ['carburant', 'Carburant', '#23262C', 'bg-23262C'], ['assurance', 'Assurance', '#A9B4C4', 'bg-A9B4C4'], ['entretien', 'Entretien', '#7A70E8', 'bg-7A70E8'],
  ['reparations', 'Réparations', '#E0303C', 'bg-E0303C'], ['autre', 'Autre', '#8B93A1', 'bg-8B93A1'],
];
export const nomCategorie = (cle) => CATEGORIES.find(([c]) => c === cle)?.[1] ?? 'Autre';
export const MOTIFS = [['doublon', 'C’est un doublon'], ['hors_flotte', 'Ce n’est pas une dépense de la flotte'], ['autre', 'Autre motif']];
const FLOTTE = '__flotte';
const montant = (c) => euros(c, true);
export const enseigne = (f) => String(f || '').split(',')[0];
export const litres = (l) => `${virgule(l, 2)}\u00a0L`;
/** « Carburant · 37,58 L ». */
export const categorieLongue = (x) => [x.categoriePerso?.nom || (x.categorie ? nomCategorie(x.categorie) : '—'), x.categorie === 'carburant' && x.litres ? litres(x.litres) : null].filter(Boolean).join(' · ');
export const titreDepense = (d) => d.libelle || d.note || categorieLongue(d);
/** Nom court d'une personne dont l'API donne « Prénom Nom ». */
export const quiCourt = (nom) => { const [prenom, ...reste] = String(nom || '').trim().split(/\s+/); return prenom ? nomCourt({ prenom, nom: reste.join(' ') }) : ''; };
/** Le gestionnaire par son prénom, un conducteur par « Karim B. ». */
export const auteur = (f) => (f.ajouteParRole === 'conducteur' ? quiCourt(f.ajouteParNom) : f.ajoutePar) || '—';

// ------------------------------------------------------------------ Justificatif

/** Feuille de papier du justificatif : la photo, ou les informations lues quand le fichier n'a pas d'image. */
export function recu(f, classes) {
  const n = h(`div bg-FFFEFA r-6 sh-v4 recu ${classes}`);
  const trait = () => h('div bdt-1-dashed-A9A9A0 m-8-0');
  const page = () => {
    const [nom, ...lieu] = String(f.fournisseur || '').split(',');
    n.classList.add('pf-recu-texte');
    remplir(n, h('b', (nom || f.nomAffiche || 'Facture').toUpperCase()), lieu.length ? [h('br'), lieu.join(',').trim()] : null, f.date ? [h('br'), dateChiffres(f.date)] : null, trait(),
      f.litres ? [`CARBURANT ${litres(f.litres)}`, trait()] : null,
      f.montantCentimes !== null && f.montantCentimes !== undefined ? h('b', `TOTAL TTC ${montant(f.montantCentimes)}`) : null, f.tvaCentimes ? [h('br'), `TVA ${montant(f.tvaCentimes)}`] : null);
  };
  if (!f.aMiniature && !/^image\/(jpeg|png)$/.test(f.mime || '')) { page(); return n; }
  const img = h('img', { alt: 'Justificatif' });
  img.addEventListener('image-indisponible', page, { once: true });
  chargerImageApi(img, factureFichierUrl(f.id, { miniature: f.aMiniature }));
  n.append(img);
  return n;
}
export const dateChiffres = (iso) => { const d = dateDe(iso); return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''; };
export const ouvrirJustificatif = (id) => (e) => occuper(e.currentTarget, async () => { try { await ouvrirApi(factureFichierUrl(id)); } catch (err) { toast('erreur', err?.message || 'Impossible d’ouvrir ce fichier.'); } });
export const telechargerJustificatif = (f) => (e) => occuper(e.currentTarget, async () => {
  try { await telechargerApi(factureFichierUrl(f.id, { telecharger: true }), `${f.nomAffiche || 'facture'}.pdf`); } catch (err) { toast('erreur', err?.message || 'Impossible de télécharger ce document.'); }
});

/** « Ajoutée par Hamdi le 16 déc., lue automatiquement, validée par Hamdi. » */
export function provenance(x, facture = null) {
  const t = [`Ajoutée par ${facture ? auteur(facture) : x.ajoutePar || '—'} le ${dateCourte(x.creeLe)}`, facture?.statut === 'validee' ? 'lue automatiquement' : null, facture?.statut === 'validee' && facture.validePar ? `validée par ${facture.validePar}` : null].filter(Boolean).join(', ');
  return t.endsWith('.') ? t : `${t}.`;
}

// ------------------------------------------------------------------ Envoi et validation

/** Envoie un fichier : lu automatiquement, ou gardé comme simple justificatif. */
export async function envoyerFacture(fichier, { lire = true, vehiculeId = null } = {}) {
  const d = new FormData();
  d.append('fichier', fichier);
  d.append('lire', lire ? '1' : '0');
  if (vehiculeId) d.append('vehicule_id', vehiculeId);
  const r = await uploadFacture(d);
  if (r?.photosJour) majPhotos(r.photosJour);
  if (lire) signaler('couts');
  return r?.lectureLimitee ? { ...r.facture, lectureLimitee: true } : r.facture;
}
/** Vérifie puis envoie un fichier à lire ; le refus est affiché en message court. */
export async function deposer(fichier, options) {
  const r = refus(fichier, isMobileViewport());
  if (r) { toast('erreur', r[0], r[1]); return null; }
  try { return await envoyerFacture(fichier, options); } catch (err) {
    if (serveurMuet(err)) return (await factureNonPartie()) ? deposer(fichier, options) : null;
    toast('erreur', err?.message || 'Impossible d’envoyer la facture. Réessayez.');
    return null;
  }
}
export async function remplacerPhoto(f, fichier) {
  const nouvelle = await deposer(fichier);
  if (!nouvelle) return null;
  await refuserFacture({ id: f.id, motif: 'autre', precision: 'Photo remplacée' }).catch(() => null);
  signaler('couts');
  return nouvelle;
}

/** Une facture prête à être validée sans correction. */
export const complete = (f) => Boolean(f.vehicule && f.montantCentimes && f.date && f.categorie);
const cibleTexte = (p, vehicules) => { const v = vehicules.find((x) => x.id === p.vehicule_id); return v ? nomVehicule(v) : 'Toute la flotte'; };
function validee(centimes, cible) {
  toast('reussite', 'Dépense validée', isMobileViewport() ? montant(centimes) : `${montant(centimes)}, ${cible}`);
  signaler('couts', 'activite');
}
/** Valide une facture telle qu'elle a été lue. */
export async function validerLue(bouton, f) {
  let ok = false;
  const agir = async () => {
    try {
      await validerFacture({ id: f.id, categorie: f.categorie, vehicule_id: f.vehicule.id, date: f.date, montant_centimes: f.montantCentimes, tva_centimes: f.tvaCentimes, km: f.km, litres: f.litres, fournisseur: f.fournisseur });
      ok = true;
      validee(f.montantCentimes, nomVehicule(f.vehicule));
    } catch (err) { toast('erreur', err?.message || 'Impossible de valider la dépense.'); }
  };
  if (bouton) await occuper(bouton, agir); else await agir();
  return ok;
}
/** Enregistre la correction d'une facture. Une facture illisible devient le justificatif d'une dépense saisie. */
export async function validerCorrigee(f, payload, vehicules) {
  if (f.statut === 'illisible') await createDepense({ ...payload, facture_id: f.id });
  else await validerFacture({ id: f.id, ...payload });
  validee(payload.montant_centimes, cibleTexte(payload, vehicules));
}

// ------------------------------------------------------------------ Formulaire

/** Véhicules et catégories proposés dans les formulaires. */
export async function references(vehicule = null) {
  const [vehicules, cat] = await Promise.all([donnees.vehicules(), listCategoriesDepense().catch(() => ({ categories: [] }))]);
  const l = [...vehicules];
  if (vehicule && !l.some((v) => v.id === vehicule.id)) l.push(vehicule);
  return { vehicules: l, perso: cat.categories || [] };
}

/** Saisie d'un montant ou d'une quantité à deux décimales. */
export function champDecimal(valeur, { suffixe = '', classes = '', attrs = {}, rond = false } = {}) {
  const texte = (n) => (n === null || Number.isNaN(n) ? '' : suffixe === '\u00a0€' ? euros(Math.round(n * 100), rond ? null : true) : `${virgule(n, 2)}${suffixe}`);
  const i = h(`input ${classes}`, { inputmode: 'decimal', autocomplete: 'off', value: texte(valeur ?? null), ...attrs });
  i.addEventListener('focus', () => { const n = lireNombre(i.value); i.value = n === null || Number.isNaN(n) ? '' : virgule(n, 2); i.select(); });
  i.addEventListener('blur', () => { const n = lireNombre(i.value); if (n !== null && !Number.isNaN(n)) i.value = texte(n); });
  /** null : vide ; NaN : saisie illisible. */
  i.lire = () => (i.value.trim() === '' ? null : /^\d+([.,]\d{1,2})?$/.test(i.value.replace(/[\s\u00a0\u202f€L]/g, '')) ? lireNombre(i.value) : NaN);
  return i;
}

/**
 * Champs d'une dépense. forme : « feuille » (106), « volet » (108), « mobile » (126) ou « correction » (122).
 * signalerManques : entoure en ambre ce que la lecture n'a pas trouvé.
 */
export function formulaire(refs, valeurs = {}, forme = 'feuille', { signalerManques = false } = {}) {
  const mobile = forme === 'mobile' || forme === 'correction';
  const c = mobile ? M : '';
  const petit = mobile ? { classes: '' } : {};
  let categorie = valeurs.categorie ?? 'entretien';
  const optionsV = () => [...refs.vehicules.map((v) => [v.id, `${nomVehicule(v)} · ${v.plaque}`]), ...(categorie === 'assurance' ? [[FLOTTE, 'Toute la flotte']] : [])];
  const aucun = !valeurs.vehicule && !valeurs.flotte;
  const v = liste(optionsV, valeurs.flotte ? FLOTTE : valeurs.vehicule?.id ?? null, () => { v.classList.remove('pf-w'); cV.erreur(null); aideV.textContent = ''; }, { label: 'Véhicule', vide: 'Choisir un véhicule', classes: c });
  const aideV = h('small vide-cache');
  const cV = champ('Véhicule', v, { ...petit, aide: aideV });
  const manque = signalerManques && aucun;
  if (manque) { v.classList.add('pf-w'); aideV.append(h('span amb', valeurs.plaqueLue ? `Plaque lue : ${valeurs.plaqueLue}, véhicule inconnu` : 'Aucune plaque sur la facture')); }
  const auj = aujourdhuiIso();
  const date = champDate(valeurs.date ?? auj, () => cD.erreur(null), { label: 'Date', max: auj, classes: c, chevron: forme === 'volet' ? 0 : 15, format: mobile ? (x) => dateCourte(x, { annee: true }) : forme === 'volet' ? dateChiffres : undefined });
  const cD = champ('Date', date, petit);
  const m = champDecimal(valeurs.montantCentimes ? valeurs.montantCentimes / 100 : null, { suffixe: '\u00a0€', classes: c, attrs: { placeholder: '0,00\u00a0€' } });
  const cM = champ('Montant TTC', m, petit);
  const tva = champDecimal(valeurs.tvaCentimes ? valeurs.tvaCentimes / 100 : null, { suffixe: '\u00a0€', classes: c });
  const cT = champ('Dont TVA (facultatif)', tva, petit);
  const k = champNombre(valeurs.km ?? null, { suffixe: '\u00a0km', classes: c, attrs: forme === 'correction' ? { placeholder: 'Facultatif' } : {} });
  const cK = champ(mobile ? 'Kilométrage' : 'Kilométrage (facultatif)', k, petit);
  const l = champDecimal(valeurs.litres ?? null, { suffixe: forme === 'volet' ? '' : '\u00a0L', classes: c });
  const cL = champ('Litres', l, petit);
  const four = h(`input ${c}`, { value: valeurs.fournisseur ?? '', maxlength: '120', autocomplete: 'off' });
  const cF = champ('Fournisseur', four, petit);
  const note = h(`input ${c}`, { value: valeurs.note ?? valeurs.libelle ?? '', maxlength: '200', autocomplete: 'off' });
  const cN = champ('Note (facultatif)', note, petit);
  const actives = refs.perso.filter((x) => x.actif || x.id === valeurs.categoriePerso?.id);
  const perso = liste([['', 'Aucune (Autre)'], ...actives.map((x) => [x.id, x.nom])], valeurs.categoriePerso?.id ?? '', () => {}, { label: 'Catégorie personnalisée', classes: c });
  const cP = champ('Catégorie personnalisée', perso, petit);
  const options = CATEGORIES.map(([cle, nom]) => [cle, nom]);
  const cat = forme === 'feuille' ? choix(options, categorie, (x) => { categorie = x; disposer(); }, { colonnes: 'repeat(5, auto)', label: 'Catégorie' }) : liste(options, categorie, (x) => { categorie = x; disposer(); }, { label: 'Catégorie', classes: c });
  const cC = champ('Catégorie', cat, { ...petit, bloc: true });
  if (signalerManques) {
    for (const [i, cx, absent, texte] of [[m, cM, !valeurs.montantCentimes, 'Montant non trouvé'], [four, cF, !valeurs.fournisseur, 'Fournisseur non trouvé']]) {
      if (!absent) continue;
      const mot = h('small', h('span amb', texte));
      i.classList.add('pf-w');
      cx.append(mot);
      i.addEventListener('input', () => { i.classList.remove('pf-w'); mot.remove(); }, { once: true });
    }
  }
  const regleDate = () => {
    const d = date.lire();
    if (!d) return 'Indiquez la date de la dépense.';
    if (d < '2000-01-01') return 'La date doit être postérieure au 1er janvier 2000.';
    if (d > auj) return 'La date ne peut pas être dans le futur.';
    return null;
  };
  const regleMontant = () => {
    const total = m.lire();
    if (total === null || Number.isNaN(total) || total <= 0) return 'Saisissez un montant supérieur à 0\u00a0€.';
    if (Math.round(total * 100) > 99999999) return 'Le montant ne doit pas dépasser 999 999,99\u00a0€.';
    return null;
  };
  const regleTva = () => {
    if (tva.value.trim() === '') return null;
    const t = tva.lire();
    const total = m.lire();
    const cTot = total !== null && !Number.isNaN(total) ? Math.round(total * 100) : null;
    if (t === null || Number.isNaN(t) || t < 0) return 'La TVA doit être comprise entre 0 et le montant TTC.';
    if (cTot !== null && Math.round(t * 100) > cTot) return 'La TVA doit être comprise entre 0 et le montant TTC.';
    return null;
  };
  const regleKm = () => (k.value.trim() === '' ? null : erreurKm(k.lire(), { obligatoire: false }));
  const regleLitres = () => (categorie !== 'carburant' || l.value.trim() === '' ? null : erreurLitres(l.lire(), { obligatoire: false }));
  const brancherBlur = (input, cx, regle) => {
    input.addEventListener('blur', () => { if (input.value.trim() !== '') cx.erreur(regle()); });
    input.addEventListener('input', () => { if (cx.cible.getAttribute('aria-invalid') === 'true') cx.erreur(regle()); else cx.erreur(null); });
  };
  brancherBlur(m, cM, regleMontant);
  brancherBlur(tva, cT, regleTva);
  brancherBlur(k, cK, regleKm);
  brancherBlur(l, cL, regleLitres);

  const deux = (gap, ...e) => h(`div gd gc-m2 ${gap}`, ...e);
  const node = h(`div fx col ${forme === 'feuille' ? 'gap-16' : forme === 'volet' ? 'gap-12' : 'gap-13'}`);
  function disposer() {
    enDouceur(node, rangerChamps);
  }
  function rangerChamps() {
    const actif = document.activeElement;
    if (v.lire() === FLOTTE && categorie !== 'assurance') v.definir(null);
    const plein = categorie === 'carburant';
    const p = categorie === 'autre' && actives.length ? cP : null;
    if (forme === 'feuille') {
      remplir(node, deux('gap-12', cV, cD), cC, p, h(`div gd ${plein ? 'gc-m4' : 'gc-m3'} gap-12`, cM, cT, cK, plein ? cL : null), deux('gap-12', cF, cN),
        h('div mut', 'Pour le carburant, un champ «\u00a0Litres\u00a0» s’ajoute. «\u00a0Autre\u00a0» regroupe vos catégories des Réglages.'));
    } else if (forme === 'volet') {
      remplir(node, cF, deux('gap-10', cD, cM), plein ? deux('gap-10', cC, cL) : p ? deux('gap-10', cC, cP) : cC, cV);
    } else if (forme === 'correction') {
      remplir(node, cF, deux('gap-10', cD, cM), cC, p, plein ? deux('gap-10', cL, cK) : cK, cV);
    } else {
      remplir(node, cV, deux('gap-10', cC, cD), p, deux('gap-10', cM, cK), plein ? cL : null, cF, cN);
    }
    // Le réaménagement des champs ne doit pas faire perdre le focus.
    if (node.contains(actif)) actif.focus({ preventScroll: true });
  }
  disposer();
  const visible = (x) => node.contains(x);
  const depart = () => JSON.stringify([v.lire(), date.lire(), m.value, tva.value, k.value, l.value, four.value, note.value, categorie, perso.lire()]);
  const initial = depart();

  /** Champs prêts pour l'API, ou null après avoir signalé la première erreur. */
  function lire() {
    const erreurs = [];
    const non = (cx, texte) => { cx.erreur(texte); erreurs.push(cx); };
    [cV, cD, cM, cT, cK, cL].forEach((x) => x.erreur(null));
    if (!v.lire()) non(cV, 'Choisissez le véhicule concerné.');
    const eDate = regleDate();
    if (eDate) non(cD, eDate);
    const eMontant = regleMontant();
    if (eMontant) non(cM, eMontant);
    const total = m.lire();
    const centimes = total && !Number.isNaN(total) ? Math.round(total * 100) : 0;
    let t = tva.lire();
    if (t !== null && !Number.isNaN(t)) t = Math.round(t * 100);
    const eTva = regleTva();
    if (eTva) { if (visible(cT)) non(cT, eTva); else t = null; }
    const compteur = k.lire();
    const eKm = visible(cK) ? regleKm() : null;
    if (eKm) non(cK, eKm);
    const q = categorie === 'carburant' ? l.lire() : null;
    const eLitres = visible(cL) ? regleLitres() : null;
    if (eLitres) non(cL, eLitres);
    if (erreurs.length) {
      erreurs[0].focaliser();
      if (erreurs[0].messageErreur) toast('erreur', erreurs[0].messageErreur);
      return null;
    }
    const p = { categorie, date: date.lire(), montant_centimes: centimes, tva_centimes: t, km: compteur === null ? null : compteur, litres: q, fournisseur: four.value.trim() || null, note: note.value.trim() || null };
    if (v.lire() === FLOTTE) p.flotte = true; else p.vehicule_id = v.lire();
    if (categorie === 'autre' && perso.lire()) p.categorie_perso_id = perso.lire();
    if (valeurs.libelle && (p.note === valeurs.libelle || p.note === valeurs.note)) p.libelle = valeurs.libelle;
    return p;
  }
  const map = { vehicule_id: cV, date: cD, montant_centimes: cM, tva_centimes: cT, km: cK, litres: cL, fournisseur: cF, note: cN, categorie: cC, categorie_perso_id: cP };
  return { node, lire, map, modifie: () => depart() !== initial, montant: m, focaliser: () => (manque ? v : m).focus({ preventScroll: true }) };
}

export const zoneErreur = () => h('div vide-cache');
export const direErreur = (zone, err, defaut, champsMap = {}) => afficherErreurServeur(err, champsMap, { zone, defaut });

// ------------------------------------------------------------------ Nouvelle dépense, modification

async function feuilleDepense({ titre, action, valeurs, enregistrer, nouvelle = false, apresDepot = null }) {
  const mobile = isMobileViewport();
  let refs;
  try { refs = await references(valeurs.vehicule); } catch { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
  const trouve = refs.vehicules.find((v) => v.id === valeurs.vehicule?.id);
  const form = formulaire(refs, { ...valeurs, vehicule: trouve || valeurs.vehicule }, mobile ? 'mobile' : 'feuille');
  const zone = zoneErreur();
  let justificatif = null;
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: (e) => {
    const p = form.lire();
    if (p) occuper(e.currentTarget, async () => { try { await enregistrer(p, justificatif, refs.vehicules); o.fermer(); } catch (err) { direErreur(zone, err, nouvelle ? 'Impossible d’ajouter la dépense.' : 'Impossible d’enregistrer la dépense.', form.map); } });
  } }, action);
  let n;
  if (mobile) {
    const nom = h('span mut nw ovh ell mxw-160', 'Facultatif');
    const joindre = nouvelle ? h('button sl h-52 r-16 fs-16 js fn', { onClick: () => choisirFichier((f) => {
      const r = refus(f, true);
      if (r) { toast('erreur', r[0], r[1]); return; }
      justificatif = f;
      nom.textContent = `${f.name} · ${poidsFichier(f.size)}`;
    }) }, h('span blu fx', ico('appareil-photo', 20, 2)), h('span f1', 'Joindre le justificatif'), nom) : null;
    n = h(`section feuille haute-792 ${FEUILLE_M}`, teteFeuilleM(titre), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6', form.node, joindre), zone, bouton);
  } else {
    const deposerIci = async (f) => { const x = await deposer(f, { vehiculeId: null }); if (x) { o.fermer(); ouvrirLecture(x, f); apresDepot?.(x); } };
    const depot = nouvelle ? h('div mnh-48 r-14 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 p-6-7-6-14 fx ac gap-12 c-3B3E45 fw-500 fs-13_5 depot-ligne',
      h('span f1', h('b fw-650 c-16171A', 'Déposez la facture ici'), '\u00a0: elle est lue automatiquement, vous vérifiez avant d’enregistrer.'),
      h('button soft bg-fff h-34 r-17', { onClick: () => choisirFichier(deposerIci) }, 'Choisir un fichier')) : null;
    if (depot) {
      depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('pf-survol'); });
      depot.addEventListener('dragleave', () => depot.classList.remove('pf-survol'));
      depot.addEventListener('drop', (e) => { e.preventDefault(); depot.classList.remove('pf-survol'); const f = e.dataTransfer?.files?.[0]; if (f) deposerIci(f); });
    }
    n = h('section feuille w-760', teteFeuille(titre), h('div p-18-28-22 fx col gap-16 corps', depot ? h('div fl', 'Facture', depot) : null, form.node, zone), piedFeuille(h('span f1'), annuler(), bouton));
  }
  const o = ouvrirVoile(n, { focus: false, modifie: () => form.modifie() || Boolean(justificatif), objet: 'cette dépense' });
  if (!mobile) form.focaliser();
}

/** Nouvelle dépense saisie à la main, ou facture déposée (ordinateur). */
export const ouvrirNouvelleDepense = ({ vehiculeId = null, apresDepot = null } = {}) => feuilleDepense({
  titre: 'Nouvelle dépense', action: 'Ajouter la dépense', nouvelle: true, valeurs: { vehicule: vehiculeId ? { id: vehiculeId } : null }, apresDepot,
  enregistrer: async (p, fichier, vehicules) => {
    if (fichier) p.facture_id = (await envoyerFacture(fichier, { lire: false })).id;
    await createDepense(p);
    toast('reussite', 'Dépense ajoutée', `${montant(p.montant_centimes)}, ${cibleTexte(p, vehicules)}`);
    signaler('couts');
  },
});
export const ouvrirModification = (d, apres = null) => feuilleDepense({
  titre: 'Modifier la dépense', action: 'Enregistrer', valeurs: d,
  enregistrer: async (p) => { await updateDepense({ id: d.id, ...p }); toast('reussite', 'Dépense enregistrée', montant(p.montant_centimes)); signaler('couts'); apres?.(); },
});

/** Correction d'une facture sur le téléphone (122). */
export async function ouvrirCorrection(f, apres = null) {
  let refs;
  try { refs = await references(f.vehicule); } catch { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
  const main = f.statut === 'illisible';
  const form = formulaire(refs, main ? { vehicule: f.vehicule } : f, 'correction', { signalerManques: !main });
  const zone = zoneErreur();
  const o = ouvrirVoile(h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM(main ? 'Saisir à la main' : 'Corriger', ['Facture', enseigne(f.fournisseur), '· photo jointe'].filter(Boolean).join(' ')),
    h('div f1 mh0 corps m-0-n6 p-0-6', form.node), zone, h(`button go ${GROS}`, { data: { principal: '1' }, onClick: (e) => {
      const p = form.lire();
      if (p) occuper(e.currentTarget, async () => { try { await validerCorrigee(f, p, refs.vehicules); o.fermer(); apres?.(); } catch (err) { direErreur(zone, err, 'Impossible de valider la dépense.', form.map); } });
    } }, 'Enregistrer et valider')), { focus: false, modifie: form.modifie, objet: 'cette facture' });
}

// ------------------------------------------------------------------ Lecture en cours (107)

export function ouvrirLecture(facture, fichier) {
  let f = facture;
  let minuteur = 0;
  let form = null;
  let refs = null;
  const attente = (libelle) => h('div fl', libelle, os('h-42 r-13'));
  const droite = h('div fx col gap-14 mw0');
  const gauche = h('div h-330 r-18 bg-E6EBF3 fx ac jc ovh');
  const zone = zoneErreur();
  const pied = piedFeuille();
  const bAnnuler = (texte) => h('button red fw-600 fs-14', { onClick: (e) => occuper(e.currentTarget, async () => {
    try { await refuserFacture({ id: f.id, motif: 'autre', precision: 'Envoi annulé' }); signaler('couts'); o.fermer(); } catch (err) { direErreur(zone, err, 'Impossible d’annuler l’envoi.'); }
  }) }, texte);
  const fermer = (k = false) => h(`button b ${k ? 'k' : ''}`, { data: { fermer: '1' } }, 'Fermer');
  function saisir(main) {
    enDouceur(droite, () => montrerSaisie(main));
  }
  let barreLecture = null;
  let barreLim = null;
  function montrerSaisie(main) {
    barreLecture?.detacher?.();
    barreLecture = null;
    barreLim?.detacher?.();
    barreLim = f.lectureLimitee ? barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. La photo est gardée.' }) : null;
    form = formulaire(refs, main ? { vehicule: f.vehicule } : f, 'volet', { signalerManques: !main });
    remplir(droite, barreLim, form.node, zone);
    remplir(pied, bAnnuler('Annuler l’envoi'), h('span f1'), fermer(), h('button b k', { data: { principal: '1' }, onClick: (e) => {
      const p = form.lire();
      if (p) occuper(e.currentTarget, async () => { try { await validerCorrigee(f, p, refs.vehicules); o.fermer(); } catch (err) { direErreur(zone, err, 'Impossible de valider la dépense.'); } });
    } }, 'Enregistrer et valider'));
    form.focaliser();
  }
  async function peindre() {
    remplir(gauche, f.statut === 'illisible' ? h('div fil-v2 op-0_75', recu(f, 'w-226 tf-v7')) : recu(f, 'w-226 tf-v7'));
    if (f.statut === 'en_lecture') {
      barreLecture?.detacher?.();
      barreLecture = barrePhotos({ reserverHauteur: false });
      remplir(droite, h('div fx ac gap-12 mw0', { role: 'status' }, ico('chargement', 22, null, 'tourne'), h('div', h('b fw-650 db fs-15', 'Lecture de la facture…'), h('div mut', 'En général moins d’une minute.'))), barreLecture,
        attente('Fournisseur'), h('div gd gc-m2 gap-12', attente('Date'), attente('Montant TTC')), attente('Véhicule'), h('p c-3B3E45 lh-1_45', 'Vous pouvez fermer\u00a0: elle vous attendra dans «\u00a0Factures à vérifier\u00a0».'), zone);
      remplir(pied, bAnnuler('Annuler l’envoi'), h('span f1'), fermer(true));
      return;
    }
    refs = refs || await references(f.vehicule).catch(() => null);
    if (!refs) return;
    if (f.statut === 'illisible') {
      enDouceur(droite, () => {
        remplir(droite, noticeIllisible(), zone);
        remplir(pied, bAnnuler('Annuler l’envoi'), h('span f1'), fermer(), h('button b k', { onClick: () => saisir(true) }, 'Saisir à la main'));
      });
    } else saisir(false);
  }
  const o = ouvrirVoile(h('section feuille w-780', teteFeuille('Nouvelle dépense', `${fichier.name} · ${poidsFichier(fichier.size)}`), h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-300-1fr gap-24', gauche, droite)), pied),
    { label: 'Facture déposée, lecture en cours', modifie: () => Boolean(form?.modifie()), objet: 'cette facture', onFermer: () => { clearTimeout(minuteur); barreLecture?.detacher?.(); barreLim?.detacher?.(); } });
  const suivre = () => { minuteur = setTimeout(async () => {
    try { ({ facture: f } = await getFacture(f.id)); } catch { /* nouvel essai au prochain passage */ }
    if (!gauche.isConnected) return;
    if (f.statut === 'en_lecture') suivre(); else { signaler('couts'); peindre(); }
  }, 4000); };
  peindre();
  if (f.statut === 'en_lecture') suivre();
}
export const noticeIllisible = () => h('div nb k-r', { role: 'status' }, h('span c-C31522 fx fn', ico('attention', 20, 2)),
  h('span f1 mw0', h('b fw-650 db', 'Nous n’avons pas pu lire cette facture'), 'La photo est floue ou coupée. Reprenez-la à plat et bien éclairée, ou saisissez la dépense à la main\u00a0: la photo restera jointe.'));

// ------------------------------------------------------------------ Refuser (111, 125)

async function refuser(f, motif, precision, apres) {
  try {
    await refuserFacture({ id: f.id, motif, precision: precision || null });
    toast('reussite', 'Facture refusée', enseigne(f.fournisseur) || null);
    signaler('couts', 'activite');
    apres?.();
    return true;
  } catch (err) { toast('erreur', err?.message || 'Impossible de refuser la facture.'); return false; }
}
const champPrecision = (c = '') => h(`input ${c}`, { maxlength: '200', autocomplete: 'off', placeholder: 'Un mot pour le conducteur' });

export async function ouvrirRefus(f, apres = null, motifInitial = 'doublon') {
  if (isMobileViewport()) {
    actionsBas('Refuser cette facture\u00a0?', 'Elle ne compte dans aucun coût et reste visible avec le motif.', [['doublon', 'C’est un doublon'], ['hors_flotte', 'Pas une dépense de la flotte'], ['autre', 'Autre motif']].map(([m, label]) => ({
      label, action: () => (m === 'autre' ? autreMotif(f, apres) : refuser(f, m, null, apres)),
    })));
    return;
  }
  let motif = motifInitial;
  const precision = champPrecision();
  const radios = h('div bg-fff r-18 sh-carte p-2-14', { role: 'radiogroup', 'aria-label': 'Motif du refus' });
  const boutons = MOTIFS.map(([m, texte]) => h('button h-46 w100 fx ac gap-12 fs-14 fw-550 tl', { role: 'radio', data: m === motifInitial ? { focus: '1' } : {}, onClick: () => { motif = m; peindre(); } }, h('span ck'), texte));
  const peindre = () => boutons.forEach((b, i) => { const on = MOTIFS[i][0] === motif; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; b.firstChild.replaceWith(h(`span ck ${on ? 'k' : ''}`, on ? h('i w-9 h-9 rond bg-fff') : null)); });
  radios.addEventListener('keydown', (e) => {
    const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!s) return;
    e.preventDefault();
    const i = (MOTIFS.findIndex(([m]) => m === motif) + s + MOTIFS.length) % MOTIFS.length;
    [motif] = MOTIFS[i];
    peindre();
    boutons[i].focus();
  });
  radios.append(...boutons.flatMap((b, i) => (i ? [hr(), b] : [b])));
  peindre();
  await confirmer({ icone: ['a-fac', 'app-factures'], titre: 'Refuser cette facture\u00a0?', texte: 'Elle ne compte dans aucun coût. Elle reste visible dans «\u00a0Toutes les factures\u00a0» avec le motif.', classes: 'w-460', action: 'Refuser', danger: true,
    contenu: h('div m-14-0-0 fx col gap-12', radios, champ('Précisez (facultatif)', precision)), verifier: (b) => occuper(b, () => refuser(f, motif, precision.value.trim(), apres)) });
}
function autreMotif(f, apres) {
  const precision = champPrecision(M);
  const o = ouvrirVoile(h(`section feuille ${FEUILLE_M}`, teteFeuilleM('Autre motif'), h('div corps', champ('Précisez (facultatif)', precision)),
    h(`button b d ${GROS}`, { data: { principal: '1' }, onClick: (e) => occuper(e.currentTarget, async () => { if (await refuser(f, 'autre', precision.value.trim(), apres)) o.fermer(); }) }, 'Refuser')), { focus: false });
}

/** Actions au bas du téléphone : ajout (118, avec icônes) ou refus (125, en rouge). */
export function actionsBas(titre, texte, entrees) {
  const o = ouvrirVoile(h('div actions-m fx col gap-10', h('div wd r-28 bg-w97 p-6-18',
    texte ? h('div tc p-13-8-11 fs-14 c-3B3E45', h('b fw-650 db c-16171A fs-16', titre), texte) : h('span mut tc p-11-0-9 fw-600', titre),
    entrees.map((e) => [hr(), h(e.icone ? 'button h-58 w100 fx ac gap-14 fs-17 fw-600' : 'button red h-56 w100 tc fs-17 fw-600', { onClick: () => { o.fermer(); e.action(); } }, e.icone ? h('span blu fx', ico(e.icone, 23, 2)) : null, e.label)])),
  h('button b h-56 r-28 fs-17 bg-fff', { data: { fermer: '1' } }, 'Annuler')), { label: titre });
}

// ------------------------------------------------------------------ Détail d'une dépense (112), suppression (113)

/** Lit une dépense et son justificatif. */
export async function lireDepense(id) {
  const { depense } = await getDepense(id);
  const facture = depense.factureId ? await getFacture(depense.factureId).then((r) => r.facture).catch(() => null) : null;
  return { d: depense, facture };
}

export async function ouvrirDepense(id, { lecture = false } = {}) {
  let x;
  try { x = await lireDepense(id); } catch (err) { toast('erreur', err?.message || 'Dépense introuvable.'); return; }
  const { d, facture } = x;
  const ligne = (libelle, valeur) => h('div fx ac gap-12 mnh-39', h('span f1 mw0 mut fw-500 fs-13_5', libelle), h('span fw-600 tr mw0', valeur));
  const lignes = [ligne('Véhicule', d.vehicule ? `${nomVehicule(d.vehicule)} · ${d.vehicule.plaque}` : 'Toute la flotte'), ligne('Date', majuscule(dateLongue(d.date))), d.tvaCentimes ? ligne('Dont TVA', montant(d.tvaCentimes)) : null,
    d.fournisseur ? ligne('Fournisseur', d.fournisseur) : null, d.litres ? ligne('Litres', litres(d.litres)) : null, d.km ? ligne('Kilométrage', km(d.km)) : null, d.conducteur ? ligne('Conducteur à cette date', nomCourt(d.conducteur)) : null].filter(Boolean);
  const titre = titreDepense(d);
  const cat = d.categoriePerso?.nom || nomCategorie(d.categorie);
  const o = ouvrirVoile(h('section feuille w-780', teteFeuille(titre, titre.startsWith(cat) ? null : cat),
    h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-300-1fr gap-22',
      h('div h-350 r-18 bg-E6EBF3 fx col ac jc gap-18 ovh', facture ? [recu(facture, 'w-214 tf-v7'), h('button soft bg-fff', { onClick: ouvrirJustificatif(facture.id) }, facture.mime === 'application/pdf' ? 'Ouvrir le PDF' : 'Ouvrir la photo')] : h('div mut', 'Aucun justificatif joint')),
      h('div fx col gap-14 mw0', h('div grand fs-38 fw-700', montant(d.montantCentimes)), h('div bg-fff r-18 sh-carte p-4-16', lignes.map((l, i) => [i ? hr() : null, l])), h('div mut fs-12_5', provenance(d, facture))))),
    piedFeuille(lecture ? null : h('button red fw-600 fs-14', { onClick: async () => { if (await supprimerDepense(d)) o.fermer(); } }, 'Supprimer'), h('span f1'),
      lecture ? null : h('button b', { onClick: () => { o.fermer(); ouvrirModification(d); } }, 'Modifier'), h('button b k', { data: { fermer: '1' } }, 'Fermer'))));
}

export function supprimerDepense(d) {
  const cat = d.categoriePerso?.nom ?? nomCategorie(d.categorie);
  return confirmer({ icone: ['a-ech', 'ico-supprimer'], titre: 'Supprimer cette dépense\u00a0?', action: 'Supprimer', danger: true, classes: 'w-430',
    texte: [`${montant(d.montantCentimes)} ${/^[aeiouéh]/i.test(cat) ? 'd’' : 'de '}${cat.charAt(0).toLowerCase()}${cat.slice(1)} disparaissent ${d.vehicule ? `des coûts du ${nomVehicule(d.vehicule)}` : 'des coûts de la flotte'}${d.factureId ? ', et le justificatif est supprimé' : ''}.`, 'Cette action est définitive.'],
    verifier: (b) => occuper(b, async () => {
      try { await deleteDepense(d.id); toast('reussite', 'Dépense supprimée', montant(d.montantCentimes)); signaler('couts'); return true; } catch (err) { toast('erreur', err?.message || 'Impossible de supprimer la dépense.'); return false; }
    }) });
}

// ------------------------------------------------------------------ Export (114)

export function ouvrirExport({ periode = 'annee' } = {}) {
  const a = new Date().getFullYear();
  let contenu = 'depenses';
  let format = 'csv';
  let joindre = false;
  const p = liste([['annee', `Année ${a}`], ['3mois', '3 derniers mois'], ['mois', 'Ce mois']], periode, () => {}, { label: 'Période' });
  const aide = h('div mut', { 'aria-live': 'polite' });
  const dire = () => { aide.textContent = format === 'csv' ? 'Le CSV s’ouvre dans Excel ou Numbers\u00a0; il est prêt pour votre comptable.' : 'Le PDF se lit et s’imprime tel quel.'; };
  const zone = zoneErreur();
  dire();
  const o = ouvrirVoile(h('section feuille w-600', teteFeuille('Exporter les coûts'), h('div p-18-28-22 fx col gap-16 corps', champ('Période', p),
    champ('Contenu', choix([['depenses', 'Toutes les dépenses'], ['vehicules', 'Par véhicule'], ['conducteurs', 'Par conducteur']], contenu, (v) => { contenu = v; }, { label: 'Contenu' }), { bloc: true }),
    champ('Format', choix([['csv', 'Tableur (CSV)'], ['pdf', 'PDF']], format, (v) => { format = v; dire(); }, { label: 'Format' }), { bloc: true }),
    h('div bg-fff sh-carte r-16 p-12-14 fx ac gap-12', h('span f1', h('b fw-650 db fs-14', 'Joindre les justificatifs'), h('span mut', 'Un fichier ZIP avec les photos et PDF, nommés par date')), interrupteur(false, (v) => { joindre = v; }, 'Joindre les justificatifs')),
    aide, zone),
  piedFeuille(h('span f1'), annuler(), h('button b k', { data: { principal: '1' }, onClick: (e) => occuper(e.currentTarget, async () => {
    const x = p.lire();
    try {
      await telechargerApi(exportCoutsUrl({ periode: x, annee: x === 'annee' ? a : null, mois: x === 'annee' ? null : aujourdhuiIso().slice(0, 7), contenu, format, justificatifs: joindre }), joindre ? 'export-couts.zip' : `export-couts.${format}`);
      o.fermer();
      toast('reussite', 'Export téléchargé');
    } catch (err) { direErreur(zone, err, 'Impossible de produire l’export.'); }
  }) }, 'Exporter'))), { focus: false });
}
