// « Mon véhicule » du conducteur : fenêtre (201), page (227) et fenêtres de détail des widgets (256, 257, 260).
import { documentDownloadUrl, fetchBlobApi, getAccueilDetail } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { visible } from '../mouvement.js';
import { suivre } from '../donnees.js';
import { FEUILLE_M, GROS, badgeFichier, cartePage, chevron, lignePage, nomVehicule, teteFeuille, teteFeuilleM, titreSection } from '../fiches.js';
import { cacherDocumentHorsLigne, lireDocumentHorsLigne, listerIdsDocumentsHorsLigne } from '../offline-conducteur.js';
import { titrePage } from '../poche.js';
import {
  JOURS, MOIS, app, avecSquelette, dateCourte, dateDe, dateLongue, dessinVehicule, erreurChargement, feux, h, heure, hr, ico, joursEntre, km, majuscule, moisCourt, nombre, os, ouvrirVoile, plaque, remplir, toast, virgule,
} from '../ui.js';
import { contexteSaisie, listeAFaire, mes, moisDe, echeancesVehicule } from './conducteur-donnees.js';
import { saisirKm, saisirPlein, signalerAnomalie } from './conducteur-saisies.js';
import { ouvrirDocument, pageDocument } from './documents.js';

const NOMS = { attestation_assurance: 'Attestation d’assurance' };
const nomDocument = (d) => (/^permis_(recto|verso)$/.test(d.type) ? d.nomAffiche || 'Permis de conduire' : NOMS[d.type] || d.nomAffiche || 'Document');
const PERMIS = (q) => (q || []).filter((x) => x.type.startsWith('permis_')).map((x) => x.type.slice(7)).sort().join(', ');

/** « valable jusqu’au 31 mars », « B, C », « disponible hors ligne ». */
function sousDocument(d, fiche, gardes) {
  if (d.dateExpiration) {
    const e = dateDe(d.dateExpiration);
    if (joursEntre(new Date(), e) < 0) return `expiré depuis le ${dateLongue(e, { jour: false })}`;
    const loin = d.type === 'carte_conducteur';
    const memeAn = e.getFullYear() === new Date().getFullYear() || joursEntre(new Date(), e) < 105;
    return loin ? `valable jusqu’en ${moisCourt(e)} ${e.getFullYear()}` : `valable jusqu’au ${e.getDate()} ${MOIS[e.getMonth()]}${memeAn ? '' : ` ${e.getFullYear()}`}`;
  }
  if (d.type.startsWith('permis_') && PERMIS(fiche.qualifications)) return PERMIS(fiche.qualifications);
  return gardes.has(String(d.id)) ? 'disponible hors ligne' : '';
}
/** Garde chaque document sur l'appareil : lisible sans réseau, lors d'un contrôle. */
async function garder(fiche) {
  if (!navigator.onLine) return;
  const deja = await listerIdsDocumentsHorsLigne().catch(() => new Set());
  for (const d of [...(fiche.documentsVehicule || []), ...(fiche.mesDocuments || [])]) {
    if (deja.has(String(d.id))) continue;
    try { const { blob } = await fetchBlobApi(documentDownloadUrl(d.id)); await cacherDocumentHorsLigne(d.id, d, blob); } catch { /* nouvel essai à la prochaine ouverture */ }
  }
}
/** Ouvre un document : aperçu en ligne, copie gardée sur l'appareil sans réseau. */
async function voir(d, fiche, ctx) {
  if (navigator.onLine) {
    const v = fiche.vehicule;
    const cible = d.cibleType === 'conducteur' ? { type: 'conducteur', id: d.cibleId, nom: `${ctx.user?.prenom || ''} ${ctx.user?.nom || ''}`.trim() } : { type: 'vehicule', id: v?.id, nom: nomVehicule(v), plaque: v };
    if (isMobileViewport()) ctx.pousser((q, x) => pageDocument(q, x, d, cible, { suppression: false })); else ouvrirDocument(d, cible, { suppression: false });
    return;
  }
  const garde = await lireDocumentHorsLigne(d.id).catch(() => null);
  if (!garde?.blob) { toast('horsligne', 'Pas de réseau', 'Ce document n’est pas encore gardé sur cet appareil.'); return; }
  const url = URL.createObjectURL(garde.blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function lire(frais) {
  if (frais) mes.vider();
  const [a, contexte, gardes] = await Promise.all([listeAFaire(), contexteSaisie(), listerIdsDocumentsHorsLigne().catch(() => new Set())]);
  return { ...a, fiche: contexte.fiche, vehicule: contexte.vehicule, reglages: contexte.reglages, pause: Boolean(a.a.lectureSeule), gardes };
}

// ------------------------------------------------------------------ Ordinateur (201)

export function renderMonVehiculeDesktop(win, ctx) {
  const gauche = h('div abs x-0 y-0 bt-0 w-560 p-15-18-0 fx col');
  const droite = h('div abs x-560 rt-0 y-0 bt-0 bg-F6F7FA sh-n1-0-0-n08 p-24-30-0 fx col gap-14 defile-y defile');
  remplir(win, gauche, droite);
  const tete = (bouton) => h('div fx ac mnh-36 gap-14 p-0-4 fn', feux(''), h('h1 fs-20 fw-700 ls-n0_025em f1', 'Mon véhicule'), bouton);
  const carte = (titre, lignes, filet = '') => h('div bg-fff r-18 sh-carte p-13-16-5 fn', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre)), lignes.map((l, i) => [i ? hr(filet) : null, l]));
  function peindre(d) {
    const v = d.vehicule;
    const actif = v && !d.pause;
    const doc = (x) => { const s = sousDocument(x, d.fiche, d.gardes); return h('div fx ac gap-12 mnh-50', badgeFichier(x.mime), h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', nomDocument(x)), s ? h('span mut fs-12', s) : null), h('span fw-600 nw fx ac gap-10', h('button lk', { 'aria-label': `Ouvrir ${nomDocument(x)}`, onClick: () => voir(x, d.fiche, ctx) }, 'Ouvrir'))); };
    const ech = [...d.lignes.filter((l) => !l.km), ...d.ensuite].slice(0, 12);
    remplir(gauche, tete(actif && d.reglages.autoriserAnomalie !== false ? h('button soft', { onClick: () => signalerAnomalie(ctx) }, 'Signaler une anomalie') : null), h('div f1 mh0 defile pb-18',
      v ? h('div rel h-270 r-22 bg-scene ovh m-16-0-14 fn', dessinVehicule(v, 'abs rt-20 bt-18 w-380'), h('div abs x-22 y-18', h('h2 fs-23 fw-700 ls-n0_03em mb-8', nomVehicule(v)), plaque(v, 28), h('div mt-9', h('b fw-650 fs-15', km(v.kilometrage)))))
        : h('div rel h-270 r-22 bg-scene ovh m-16-0-14 fn p-20-22', h('div abs rt-14 bt-12 op-0_3 fil-v3', ico('fourgon', null, null, 'w-238')), h('div rel mxw-292', h('h2 fs-22 fw-700 ls-n0_025em mb-7', 'Aucun véhicule affecté'), h('p c-3B3E45 lh-1_45', 'Votre gestionnaire doit vous en affecter un.'))),
      ech.length ? carte('Échéances', ech.map((l) => h('div fx ac gap-12 mnh-52', app(`sm ${l.icone[0]} w-32 h-32 r-10`, l.icone[1]), h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', l.long)), h('span fw-600 nw fx ac gap-10', l.ton ? h(`span ${l.ton}`, l.fiche) : l.fiche)))) : null));
    const dv = d.fiche.documentsVehicule || [];
    const dm = d.fiche.mesDocuments || [];
    remplir(droite, v ? carte('Documents du véhicule', dv.length ? dv.map(doc) : [h('div mut mnh-50 fx ac', 'Aucun document')]) : null, carte('Mes documents', dm.length ? dm.map(doc) : [h('div mut mnh-50 fx ac', 'Aucun document')]),
      h('div mut fn', 'Les documents s’ouvrent même sans réseau : utile lors d’un contrôle.'),
      actif ? h('div mta pb-24 fx gap-10 fn', d.reglages.autoriserKm !== false ? h('button b k', { onClick: () => saisirKm(ctx) }, 'Saisir le kilométrage') : null, d.reglages.autoriserPlein !== false ? h('button b', { onClick: () => saisirPlein(ctx) }, 'Ajouter un plein') : null) : null);
  }
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(lire(frais), () => !gauche.childElementCount && (remplir(gauche, tete(null), os('h-270 r-22 m-16-0-14'), os('h-260 r-18')), remplir(droite, os('h-190 r-18'), os('h-190 r-18'))));
      if (ctx.signal.aborted) return;
      peindre(d);
      garder(d.fiche).then(async () => { if (!ctx.signal.aborted) { const g = await listerIdsDocumentsHorsLigne().catch(() => d.gardes); if (g.size !== d.gardes.size) peindre({ ...d, gardes: g }); } });
    } catch { if (!ctx.signal.aborted) { remplir(gauche, tete(null), erreurChargement('votre véhicule', () => charger(true), 'f1')); remplir(droite); } }
  }
  charger();
  suivre(['conducteur'], () => charger(), ctx.signal);
}

// ------------------------------------------------------------------ Téléphone (227)

export function renderMonVehiculeMobile(page, ctx) {
  page.classList.add('pf-gap-12');
  const haut = (v) => titrePage('Mon véhicule', v ? `${nomVehicule(v)} · ${v.plaque}` : null);
  function peindre(d) {
    const doc = (x) => { const s = sousDocument(x, d.fiche, d.gardes); return lignePage({ gauche: badgeFichier(x.mime), titre: nomDocument(x), sous: s ? majuscule(s) : null, droite: h('b fw-650 fs-13 nw', ico('chevron-droite', 14, 2.4)), onClick: () => voir(x, d.fiche, ctx) }); };
    const urgentes = d.toutes.filter((l) => l.retard || (l.e.urgence === 'bientot' && !l.e.rdv)).slice(0, 3);
    const groupe = (titre, l) => (l.length ? h('div fn', titreSection(titre), cartePage('p-2-16', l.map(doc), 'ml-50')) : null);
    remplir(page, haut(d.vehicule), d.vehicule ? null : h('div wd r-26 bg-w95 fn p-17-18', h('b fw-650 fs-19 db mb-5', 'Aucun véhicule'), h('p c-3B3E45 lh-1_45', 'Votre gestionnaire doit vous en affecter un.')),
      urgentes.length ? cartePage('p-0-16', urgentes.map((l) => lignePage({ gauche: app(`sm ${l.icone[0]} w-38 h-38 r-12`, l.icone[1]), titre: l.titre, sous: l.fiche, droite: h(`b ${l.ton || 'blu'} fw-650 fs-13 nw`, l.e.rdv ? l.court : l.delai.replace('Dans ', '')) })), 'ml-50') : null,
      groupe('Documents du véhicule', d.fiche.documentsVehicule || []), groupe('Mes documents', d.fiche.mesDocuments || []));
  }
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(lire(frais), () => !page.childElementCount && remplir(page, haut(null), os('h-64 r-26'), os('h-196 r-26'), os('h-130 r-26')));
      if (ctx.signal.aborted) return;
      peindre(d);
      garder(d.fiche).then(async () => { if (!ctx.signal.aborted) { const g = await listerIdsDocumentsHorsLigne().catch(() => d.gardes); if (g.size !== d.gardes.size) peindre({ ...d, gardes: g }); } });
    } catch { if (!ctx.signal.aborted) remplir(page, haut(null), erreurChargement('votre véhicule', () => charger(true), 'wd r-26 p-26')); }
  }
  charger();
  suivre(['conducteur'], () => charger(), ctx.signal);
}

// ------------------------------------------------------------------ Détails des widgets (256, 257, 260)

const croix = () => h('div fx ac gap-10 mw0', h('button soft w-34 h-34 r-17 p-0 fx ac jc', { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', 17, 2.4)));
const kpi = (libelle, valeur, noir = false) => h(`div r-18 p-13-16 ${noir ? 'bg-noir c-fff' : 'bg-fff sh-carte'}`, h(`div ${noir ? 'c-C5C8CF' : 'mut'}`, libelle), h('div grand fs-23 m-7-0-5 nw', valeur), h('div fs-12'));
const carteD = (titre, lignes) => h('div bg-fff r-18 sh-carte p-13-16-5', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre)), lignes.map((l, i) => [i ? hr() : null, l]));
const piedD = (texte, ...b) => h('div bdt-1-solid-n08 p-15-28-18 fx ac gap-10 fn', h('div mut f1 fs-12_5', texte), b);

/** Widget visible qui porte cette clé : le détail en naît et y retourne. */
const widget = (cle) => () => Array.from(document.querySelectorAll(`[data-widget="${cle}"]`)).find(visible) ?? null;

export async function ouvrirVehicule(ctx) {
  let d; let x;
  try { [d, x] = await Promise.all([getAccueilDetail('mon_vehicule').catch(() => null), lire()]); } catch (err) { toast('erreur', err?.message || 'Impossible de charger votre véhicule. Réessayez.'); return; }
  const v = x.vehicule;
  if (!v) { toast('info', 'Aucun véhicule affecté'); return; }
  const docs = (x.fiche.documentsVehicule || []).slice(0, 2);
  const ech = echeancesVehicule(x.toutes, isMobileViewport() ? 4 : 3);
  const o = {};
  const puis = (f) => () => { o.voile.fermer(); f(ctx); };
  const km1 = x.reglages.autoriserKm !== false && !x.pause;
  if (isMobileViewport()) {
    const l56 = (l) => { const s = l.e.rdv ? l.detail.replace(', ', ' · ').replace(/^\S+/, (j) => `${j.slice(0, 3)}.`) : l.e.mode === 'km' ? l.detail : l.e.note; return h(`div fx ac gap-10 ${s ? 'mnh-56' : 'mnh-48'}`, h('span f1 mw0 nw ovh ell', l.titre, s ? h('span mut db fs-13 nw ovh ell', s) : null), h(`b ${l.e.rdv ? 'blu' : l.ton} fw-600 nw tr`, droiteD(l).replace('Dans ', ''))); };
    o.voile = ouvrirVoile(h(`section feuille haute-694 ${FEUILLE_M}`, teteFeuilleM('Mon véhicule', `${nomVehicule(v)} · ${v.plaque} · ${km(v.kilometrage)}`), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6',
      ech.length ? h('div bg-fff r-18 sh-carte p-2-16 fn', ech.map((l, i) => [i ? hr() : null, l56(l)])) : null,
      docs.length ? [h('h2 fs-15 fw-650 p-0-4 mb-n8 fn', 'Documents'), h('div bg-fff r-18 sh-carte p-2-16 fn', docs.map((q, i) => [i ? hr() : null, h('button fx ac gap-10 mnh-48 w100 tl', { onClick: () => { o.voile.fermer(); voir(q, x.fiche, ctx); } }, h('span f1 mw0 nw ovh ell', nomDocument(q)), h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)))]))] : null),
    km1 ? h(`button go ${GROS}`, { onClick: puis(saisirKm) }, 'Saisir le kilométrage') : null), { label: 'Mon véhicule', focus: false, sorte: 'detail', depuis: widget('mon-vehicule') });
    return;
  }
  const conso = d?.vehicule?.consoL100;
  const depuis = d?.vehicule?.affecteDepuis ? dateDe(d.vehicule.affecteDepuis) : null;
  o.voile = ouvrirVoile(h('section feuille w-780', teteFeuille(`Mon véhicule · ${nomVehicule(v)}`, null, croix()), h('div p-18-28-22 fx col gap-16 corps',
    h('div gd gc-m3 gap-12', kpi('Compteur', km(v.kilometrage), true), kpi('Ce mois', km(d?.vehicule?.kmMois ?? x.a.widgets.mesKilometres?.totalKm ?? 0)), kpi('Consommation', conso ? `${virgule(conso)}\u00a0L/100` : '—')),
    ech.length ? carteD('Prochaines échéances', ech.map((l) => h('div fx ac gap-12 mnh-52', app(`sm ${l.icone[0]} w-34 h-34 r-11`, l.icone[1]), h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', l.titre), h('span mut fs-12 db nw ovh ell', l.e.rdv ? l.detail.replace(', ', ' · ').replace(/^\S+/, (j) => `${j.slice(0, 3)}.`) : l.e.mode === 'km' ? l.detail : l.e.note || '')),
      h('span fw-600 nw fx ac gap-10', h(`span ${l.e.rdv ? 'blu' : l.ton}`, droiteD(l)))))) : null,
    docs.length ? carteD('Documents', docs.map((q) => h('div fx ac gap-12 mnh-44', badgeFichier(q.mime), h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', nomDocument(q))), h('span fw-600 nw fx ac gap-10', h('button lk', { 'aria-label': `Voir ${nomDocument(q)}`, onClick: () => { o.voile.fermer(); voir(q, x.fiche, ctx); } }, 'Voir'))))) : null),
  piedD(depuis ? `Affecté depuis le ${depuis.getDate() === 1 ? '1er' : depuis.getDate()} ${MOIS[depuis.getMonth()]}${depuis.getFullYear() === new Date().getFullYear() ? '' : ` ${depuis.getFullYear()}`}.` : '',
    x.reglages.autoriserAnomalie !== false && !x.pause ? h('button b', { onClick: puis(signalerAnomalie) }, 'Signaler une anomalie') : null, km1 ? h('button b k', { onClick: puis(saisirKm) }, 'Saisir le kilométrage') : null)), { sorte: 'detail', depuis: widget('mon-vehicule'), focus: false });
}
/** « Dans 3 jours » pour un rendez-vous, « Dans 1 240 km », sinon la date. */
function droiteD(l) {
  if (l.e.rdv) { const j = joursEntre(new Date(), dateDe(l.e.rdv.le)); return j > 1 ? `Dans ${j} jours` : j === 1 ? 'Demain' : j === 0 ? 'Aujourd’hui' : dateCourte(l.e.rdv.le, { annee: false }); }
  return l.e.mode === 'km' || l.retard ? l.delai : l.date;
}

export async function ouvrirKilometres(ctx) {
  let d; let c;
  try { [d, c] = await Promise.all([getAccueilDetail('mes_kilometres'), contexteSaisie()]); } catch (err) { toast('erreur', err?.message || 'Impossible de charger vos kilomètres. Réessayez.'); return; }
  const pause = (await mes.accueil().catch(() => null))?.lectureSeule;
  const jour = (v) => { const q = dateDe(v); const j = joursEntre(q, new Date()); return `${j === 0 ? 'Aujourd’hui' : j === 1 ? 'Hier' : j < 7 ? `${majuscule(JOURS[q.getDay()])} ${q.getDate()}` : dateCourte(q, { annee: false })} à ${heure(q, true)}`; };
  const o = {};
  const bouton = c.vehicule && c.reglages.autoriserKm !== false && !pause ? (classes) => h(`button ${classes}`, { onClick: () => { o.voile.fermer(); saisirKm(ctx); } }, 'Saisir le kilométrage') : null;
  const titre = `Mes kilomètres · ${moisDe(d.mois)}`;
  const mobile = isMobileViewport();
  const releves = (d.releves || []).slice(0, mobile ? 10 : 6).map((r) => h(`div fx ac gap-12 ${mobile ? 'mnh-48' : 'mnh-44'}`, h('span f1 mw0', h(`b db fw-600 ${mobile ? 'fs-15' : 'fs-13_5'}`, jour(r.releveLe))), h('span fw-600 nw fx ac gap-10', r.delta !== null ? h('span grn', `+ ${km(r.delta)}`) : null, h('span w-84 tr', km(r.valeur)))));
  const liste = releves.length ? carteD('Derniers relevés', releves) : h('div mut', 'Pas encore de relevé');
  if (mobile) {
    o.voile = ouvrirVoile(h(`section feuille haute-694 ${FEUILLE_M}`, teteFeuilleM('Mes kilomètres', majuscule(moisDe(d.mois))), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6', h('div gd gc-m2 gap-12 fn', kpi('Ce mois', km(d.kmMois), true), kpi('Moyenne par jour', km(d.moyenneJour))), liste), bouton?.(`go ${GROS}`)), { label: 'Mes kilomètres', focus: false, sorte: 'detail', depuis: widget('mes-kilometres') });
    return;
  }
  o.voile = ouvrirVoile(h('section feuille w-700', teteFeuille(titre, null, croix()), h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-m3 gap-12', kpi('Ce mois', km(d.kmMois), true), kpi('Moyenne par jour', km(d.moyenneJour)), kpi('Pleins', nombre(d.pleinsMois))), liste),
    piedD('Saisi chaque soir depuis l’application.', bouton?.('b k'))), { focus: false, sorte: 'detail', depuis: widget('mes-kilometres') });
}
