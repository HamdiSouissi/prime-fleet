// Historique du conducteur (199, 200, 222), détail d'une saisie (223, 225), factures (224) et amende à son nom (198, 226).
import { anomaliePhotoUrl, getAnomalie, listHistoriqueMine } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { suivre } from '../donnees.js';
import { GROS, cartePage, lignePage, nomVehicule, teteFeuille, tetePage, titreSection } from '../fiches.js';
import { titrePage } from '../poche.js';
import {
  MOIS, app, avecSquelette, choix, dateCourte, dateDe, dateLongue, erreurChargement, euros, feux, h, heure, hr, ico, joursEntre, km, majuscule, os, ouvrirVoile, plaque, pluriel, remplir, toast,
} from '../ui.js';
import { GRAVITES, REFUS, STATUTS, consoTexte, encadre, lignesFiche, litresTexte, mes, nomCategorieAnomalie, prenomGestionnaire, sansReseau, signeNombre } from './conducteur-donnees.js';
import { blocConseils } from '../conseils-anomalie.js';
import { saisirFacture } from './conducteur-saisies.js';
import { enseigne, nomCategorie, ouvrirJustificatif, recu } from './couts-feuilles.js';
import { imageApi } from './sinistres-feuilles.js';
import { frise } from './sinistres-textes.js';

const montant = (c) => euros(c, true);
const FILTRES = [['tout', 'Tout'], ['kilometrage', 'Kilométrage'], ['pleins', 'Pleins'], ['factures', 'Factures'], ['anomalies', 'Anomalies']];
const TYPE_FILTRE = { kilometrage: 'kilometrage', plein: 'pleins', facture: 'factures', anomalie: 'anomalies' };
const NOM_CARBURANT = { gazole: 'Gazole', essence: 'Essence', electrique: 'Électrique' };
const coche = () => ico('coche', 14, 3);
const sansPoint = (t) => String(t || '').replace(/[\s.]+$/, '');
const mini = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : '');
const lue = (f) => (f.fournisseur || f.montantCentimes !== null) && !['en_lecture', 'illisible'].includes(f.statut);
const motif = (f) => [f.motifRefus === 'autre' && f.precisionRefus ? f.precisionRefus : REFUS[f.motifRefus] || 'Autre motif', f.motifRefus !== 'autre' ? f.precisionRefus : null].filter(Boolean).join('. ');
/** « aujourd’hui à 13:20 », « le mercredi 16 décembre à 12:40 » */
const leJour = (v) => { const j = joursEntre(dateDe(v), new Date()); return `${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `le ${dateLongue(v, { annee: false })}`} à ${heure(v, true)}`; };

/** Textes d'une saisie, en version longue (ordinateur) et courte (téléphone). */
function decrire({ type, date, donnees: x }) {
  const hr2 = heure(date, true);
  const pil = (t) => { const [ton, texte] = STATUTS[t]?.[x.statut] || ['mut', '']; return texte ? { ton, texte } : null; };
  if (type === 'kilometrage') {
    const e = x.ecart !== null && x.ecart !== undefined ? `${signeNombre(x.ecart)}\u00a0km` : null;
    return { icone: ['a-veh', 'ico-kilometrage'], titre: `Kilométrage · ${km(x.valeurEffective)}`, court: km(x.valeurEffective), sous: [hr2, e].filter(Boolean).join(' · '), etat: x.statut === 'a_verifier' ? { ton: 'amb', texte: 'À vérifier' } : null };
  }
  if (type === 'plein') {
    const f = x.factureId ? 'facture lue' : null;
    return { icone: ['a-log', 'ico-plein'], titre: `Plein · ${litresTexte(x.litres, x.carburant)} · ${montant(x.montantCentimes)}`, court: `Plein · ${montant(x.montantCentimes)}`, sous: [hr2, enseigne(x.station), f].filter(Boolean).join(' · '), sousCourt: [hr2, f || enseigne(x.station)].filter(Boolean).join(' · '),
      etat: x.factureStatut && STATUTS.facture[x.factureStatut] ? { ton: STATUTS.facture[x.factureStatut][0], texte: STATUTS.facture[x.factureStatut][1] } : null };
  }
  if (type === 'facture') {
    const m = [enseigne(x.fournisseur) || x.nomAffiche || 'Facture', x.montantCentimes !== null ? euros(x.montantCentimes, x.montantCentimes % 100 !== 0) : null].filter(Boolean).join(' · ');
    return { icone: ['a-fac', 'app-factures'], titre: /^facture/i.test(m) ? m : `Facture · ${m}`, court: m, sous: [hr2, lue(x) && x.statut !== 'refusee' ? 'lue automatiquement' : null].filter(Boolean).join(' · '), sousCourt: hr2, etat: pil('facture') };
  }
  if (type === 'anomalie') return { icone: ['a-sin', 'app-sinistres'], titre: `Anomalie · ${mini(sansPoint(x.description))}`, court: sansPoint(x.description), sous: [hr2, x.nbPhotos ? pluriel(x.nbPhotos, 'photo') : null].filter(Boolean).join(' · '), etat: pil('anomalie') };
  if (type === 'sinistre') return { icone: ['a-sin', 'app-sinistres'], titre: `Sinistre · ${mini(x.titre)}`, court: x.titre, sous: [hr2, x.lieu, x.nbPhotos ? pluriel(x.nbPhotos, 'photo') : null].filter(Boolean).join(' · '), etat: null };
  return { icone: ['a-sin', 'app-sinistres'], titre: `Amende · ${mini(x.infraction)}`, court: x.infraction, sous: [x.lieu, euros(x.montantForfaitaireCentimes)].filter(Boolean).join(' · '), etat: null };
}

/** Groupes : aujourd'hui, hier, un jour, puis un mois au-delà de deux semaines. */
function grouper(entrees) {
  const groupes = [];
  for (const e of entrees) {
    const d = dateDe(e.date);
    const j = joursEntre(d, new Date());
    const nom = j === 0 ? 'Aujourd’hui' : j === 1 ? 'Hier' : j < 15 ? majuscule(dateLongue(d, { annee: false })) : majuscule(MOIS[d.getMonth()]) + (d.getFullYear() === new Date().getFullYear() ? '' : ` ${d.getFullYear()}`);
    const t = decrire(e);
    if (j >= 15) { const jour = `${dateCourte(d, { annee: false })}`; t.sous = t.sous.replace(/^\d\d:\d\d/, jour); if (t.sousCourt) t.sousCourt = t.sousCourt.replace(/^\d\d:\d\d/, jour); }
    if (groupes.at(-1)?.nom !== nom) groupes.push({ nom, lignes: [] });
    groupes.at(-1).lignes.push({ ...e, t });
  }
  return groupes;
}
/** Un filtre demande sa propre liste au serveur ; sans réseau, on trie celle déjà gardée. */
async function lire(filtre, frais) {
  const tout = await mes.historique(frais);
  if (filtre === 'tout') return tout;
  try { return { ...tout, entrees: (await listHistoriqueMine(filtre)).entrees }; } catch (err) {
    if (!sansReseau(err)) throw err;
    return { ...tout, entrees: tout.entrees.filter((e) => TYPE_FILTRE[e.type] === filtre) };
  }
}
const cle = (e) => `${e.type}:${e.donnees.id}`;

// ------------------------------------------------------------------ Suivi d'une anomalie

function etapesAnomalie(a, prenom, mobile) {
  const messages = (a.messages || []).map((m) => h('div r-6-18-18-18 bg-E8F1FE p-11-15 mt-8 mxw-420 c-16171A fs-14', h('b fw-650 db fs-12_5 c-0058D6', m.auteurPrenom || prenom), m.message));
  const q = (v) => (mobile ? (joursEntre(dateDe(v), new Date()) === 0 ? heure(v, true) : `${dateCourte(v, { annee: false })} à ${heure(v, true)}`) : majuscule(leJour(v)));
  const pris = a.prisEnChargeLe || (a.statut !== 'envoyee' && a.messages?.[0]?.creeLe) || null;
  const reglee = a.statut === 'reglee';
  const qui = a.prisEnChargePar || prenom;
  return [
    { libelle: `Envoyée à ${prenom}`, sous: q(a.creeLe), etat: 'fait', pieces: pris ? null : messages },
    { libelle: mobile ? 'Prise en charge' : `Prise en charge par ${qui}`, sous: pris ? q(pris) : '', etat: pris || reglee ? 'fait' : 'attente', pieces: pris ? messages : null },
    { libelle: reglee && a.regleePar && !mobile ? `Réglée par ${a.regleePar}` : 'Réglée', sous: reglee ? [a.regleeLe ? q(a.regleeLe) : null, a.noteReglement].filter(Boolean).join(' · ') : mobile ? 'après le passage au garage' : `${qui} la marquera réglée après le passage au garage`, etat: reglee ? 'fait' : 'attente' },
  ];
}
const photoAnomalie = (p, classes, i) => h(`button ${classes} bg-scene fx ac jc ovh`, { 'aria-label': `Photo ${i + 1}`, onClick: () => ouvrirVoile(h('section feuille w-780', teteFeuille('Photo', null, h('button soft w-34 h-34 r-17 p-0 fx ac jc', { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', 17, 2.4))), h('div p-18-28-22 corps fx jc', imageApi(anomaliePhotoUrl(p.id), 'photo-entiere', `Photo ${i + 1}`))), {}) },
  imageApi(anomaliePhotoUrl(p.id, { miniature: true }), 'w100 h100', ''));
const gravite = (a) => GRAVITES.find(([v]) => v === a.gravite)?.[1] ?? 'Oui';

// ------------------------------------------------------------------ Volet de l'ordinateur

const pilule = (etat) => (etat ? h(`span pil ${{ amb: 'k-a', grn: 'k-g', red: 'k-r', blu: 'k-b' }[etat.ton] || 'k-n'}`, etat.texte) : null);
const teteVolet = (titre, sous, etat) => h('div fx as gap-12', h('div f1 mw0', h('h2 fs-25 fw-700 ls-n0_03em', titre), h('div mut fs-14 mt-4', sous)), pilule(etat));
const carteV = (titre, ...e) => h('div bg-fff r-18 sh-carte p-13-16-5', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre)), e);
const l38 = (l, v) => h('div fx ac gap-9 h-38', h('span nw', l), h('b mla fw-600 nw ovh ell', { title: typeof v === 'string' ? v : null }, v));

async function detail(e, x) {
  const { t, donnees: d } = e;
  const prenom = prenomGestionnaire(x.gestionnaire);
  const v = nomVehicule(d.vehicule);
  if (e.type === 'facture') {
    const refusee = d.statut === 'refusee';
    const [ton, icone, titre, texte] = refusee ? ['k-r', 'info', `Refusée${d.validePar ? ` par ${d.validePar}` : ''} le ${dateCourte(d.misAJourLe, { annee: false })}`, `Motif : ${mini(sansPoint(motif(d)))}. Elle ne compte dans aucun coût.`]
      : d.statut === 'validee' ? ['k-g', 'coche', `Validée${d.validePar ? ` par ${d.validePar}` : ''} le ${dateCourte(d.misAJourLe, { annee: false })}`, null] : ['k-b', 'info', d.statut === 'en_lecture' ? 'Lecture de la facture…' : `${prenom} vérifiera la lecture.`, null];
    return [teteVolet(t.court, `Envoyée ${leJour(d.creeLe)}`, t.etat), encadre(ton, icone, texte ? h('b fw-650 db', titre) : h('b fw-650', titre), texte),
      h('button h-270 r-20 bg-E6EBF3 fx ac jc ovh fn', { 'aria-label': 'Ouvrir la facture', onClick: ouvrirJustificatif(d.id) }, recu({ ...d, date: d.dateFacture }, 'w-200 tf-v8')),
      lignesFiche([['Type de dépense', d.categorie ? nomCategorie(d.categorie) : '—'], ['Véhicule', v || '—'], ['Lue automatiquement', lue(d) ? 'oui' : 'non'], ['Envoyée à', prenom]]),
      refusee ? h('div mut', 'Une erreur de photo ? Envoyez la bonne facture depuis l’accueil, elle repart en vérification.') : null];
  }
  if (e.type === 'anomalie') {
    const { anomalie: a } = await getAnomalie(d.id);
    const conseils = a.statut !== 'reglee' && a.conseilCode ? blocConseils(a.conseilCode, { gestionnaire: x.gestionnaire, mobile: false }) : null;
    return [teteVolet(sansPoint(a.description), ['Signalée ' + leJour(a.creeLe), v, a.compteur ? km(a.compteur) : null].filter(Boolean).join(' · '), t.etat),
      conseils,
      carteV('Votre signalement', l38('Catégorie', nomCategorieAnomalie(a.categorie)), hr(), l38('Ce que vous constatez', a.description), hr(), l38('Pouvez-vous rouler\u00a0?', gravite(a)), a.photos?.length ? h('div p-10-0-12 fx gap-10 wrap', a.photos.map((p, i) => photoAnomalie(p, 'w-92 h-70 r-14', i))) : null),
      carteV('Suivi', h('div p-8-0-12', frise(etapesAnomalie(a, prenom, false), { coche })))];
  }
  if (e.type === 'amende') return [teteVolet('Amende à votre nom', designee(d, x), null), contenuAmende(d)];
  const lignes = { kilometrage: () => [['Compteur', km(d.valeurEffective)], d.valeurCorrigee !== null ? ['Valeur saisie', km(d.valeur)] : null, d.ecart !== null ? ['Depuis la saisie précédente', `${signeNombre(d.ecart)}\u00a0km`] : null, ['Véhicule', v]],
    plein: () => [['Carburant', NOM_CARBURANT[d.carburant] || 'Gazole'], [d.carburant === 'electrique' ? 'kWh' : 'Litres', litresTexte(d.litres, d.carburant)], ['Montant TTC', montant(d.montantCentimes)], d.compteur ? ['Compteur', km(d.compteur)] : null, d.station ? ['Station', d.station] : null, d.consoL100 ? ['Consommation calculée', consoTexte(d.consoL100, d.carburant)] : null, ['Véhicule', v]],
    sinistre: () => [['Lieu', d.lieu || '—'], ['Photos', String(d.nbPhotos || 0)], ['Constat amiable', d.nbConstat ? 'oui' : 'non'], ['Véhicule', v]] }[e.type]();
  return [teteVolet(e.type === 'sinistre' ? d.titre : t.titre.replace(/^Plein · /, 'Plein · '), majuscule(leJour(e.date)), t.etat), lignesFiche(lignes)];
}

// ------------------------------------------------------------------ Ordinateur (199, 200)

export function renderHistoriqueConducteurDesktop(win, ctx) {
  let filtre = ctx.options.filtre || 'tout';
  let choisi = ctx.options.id || null;
  let x = null;
  let tour = 0;
  const seg = h('div m-14-0-0 fn');
  const liste = h('div f1 mh0 defile pb-14');
  const droite = h('div abs x-560 rt-0 y-0 bt-0 bg-F6F7FA sh-n1-0-0-n08 p-24-30-0 fx col gap-14 defile panneau');
  remplir(win, h('div abs x-0 y-0 bt-0 w-560 p-15-18-0 fx col', h('div fx ac mnh-36 gap-14 p-0-4 fn', feux(''), h('h1 fs-20 fw-700 ls-n0_025em f1', 'Mon historique')), seg, liste), droite);
  const peindreSeg = () => remplir(seg, choix(FILTRES, filtre, (v) => { filtre = v; choisi = null; charger(); }, { colonnes: 'repeat(5, auto)', label: 'Type de saisie' }));

  async function montrer(e) {
    choisi = e ? e.donnees.id : null;
    liste.querySelectorAll('[data-id]').forEach((b) => { const on = b.dataset.id === choisi; b.classList.toggle('pf-bg-DFEAFB', on); b.classList.toggle('pf-bgt', !on); b.setAttribute('aria-pressed', String(on)); });
    if (!e) { remplir(droite); return; }
    const c = cle(e);
    droite.dataset.cle = c;
    try {
      const n = await avecSquelette(detail(e, x), () => remplir(droite, os('h-60 w-300'), os('h-170 r-18'), os('h-220 r-18')));
      if (droite.dataset.cle === c) { remplir(droite, n); droite.scrollTop = 0; }
    } catch (err) { if (droite.dataset.cle === c) remplir(droite, h('p mut', err?.message || 'Impossible de charger cette saisie. Réessayez.')); }
  }
  function peindre() {
    const g = grouper(x.entrees);
    remplir(liste, g.length ? g.map((s) => [h('h2 fs-12_5 fw-650 c-545B68 p-10-9-4', s.nom), s.lignes.map((e) => h('button h-54 w100 r-15 p-0-12-0-9 fx ac gap-12 tl bgt', { data: { id: e.donnees.id }, 'aria-pressed': 'false', onClick: () => montrer(e) },
      app(`sm ${e.t.icone[0]} w-34 h-34 r-11`, e.t.icone[1]), h('span f1 mw0', h('b db fs-14 fw-600 nw ovh ell', e.t.titre), h('span mut fs-12_5 db nw ovh ell', e.t.sous)), pilule(e.t.etat)))]) : h('p mut tc p-40-20', 'Aucune saisie pour ce filtre.'));
    const lignes = g.flatMap((s) => s.lignes);
    montrer(lignes.find((e) => e.donnees.id === choisi) || lignes[0] || null);
  }
  async function charger(frais = false) {
    const n = ++tour;
    if (seg.firstChild?.valeur !== filtre) peindreSeg();
    try {
      const r = await avecSquelette(lire(filtre, frais), () => remplir(liste, [0, 1, 2, 3, 4, 5].map(() => os('h-46 r-13 mt-10'))));
      if (n !== tour || ctx.signal.aborted) return;
      x = r;
      peindre();
    } catch { if (n === tour && !ctx.signal.aborted) remplir(liste, erreurChargement('vos saisies', () => charger(true))); }
  }
  charger();
  suivre(['conducteur'], () => charger(), ctx.signal);
  return { ouvrir(o) { filtre = o.filtre || 'tout'; choisi = o.id || null; charger(); } };
}

// ------------------------------------------------------------------ Téléphone

const tonPoche = (e) => (e.t.etat ? h(`b ${e.t.etat.ton} fw-650 fs-13 nw`, e.t.etat.texte) : null);
const lignePoche = (e, ctx, sous = null) => lignePage({ gauche: app(`sm ${e.t.icone[0]} w-38 h-38 r-12`, e.t.icone[1]), titre: e.t.court, sous: sous || e.t.sousCourt || e.t.sous, droite: tonPoche(e), onClick: () => ctx.pousser((q, y) => pageSaisie(q, y, e)) });

/** « Mon historique » (222). */
export function pageHistorique(page, ctx, filtre = 'tout') {
  const haut = (v = null) => tetePage('Mon historique', v ? `${nomVehicule(v)} · ${v.plaque}` : null, ctx.retour);
  page.classList.add('pf-gap-12');
  async function charger(frais = false) {
    try {
      const [x, f] = await avecSquelette(Promise.all([lire(filtre, frais), mes.vehicule()]), () => !page.childElementCount && remplir(page, haut(), os('h-200 r-26'), os('h-140 r-26')));
      if (ctx.signal.aborted) return;
      const g = grouper(x.entrees);
      remplir(page, haut(f.vehicule), g.length ? g.map((s) => h('div fn', titreSection(s.nom), cartePage('p-2-16', s.lignes.map((e) => lignePoche(e, ctx)), 'ml-50'))) : h('div wd r-26 p-4-18 bg-w95 fn', h('div mut mnh-64 fx ac jc', 'Aucune saisie pour l’instant.')));
    } catch { if (!ctx.signal.aborted) remplir(page, haut(), erreurChargement('vos saisies', () => charger(true), 'wd r-26 p-26')); }
  }
  charger();
  suivre(['conducteur'], () => charger(), ctx.signal);
}

/** Détail d'une saisie : anomalie (223), facture (225), amende (226) et les autres sur le même modèle. */
async function pageSaisie(page, ctx, e) {
  const { t, donnees: d } = e;
  const v = nomVehicule(d.vehicule);
  const l46 = (l) => cartePage('p-4-18', l.filter(Boolean).map(([a, b]) => h('div fx ac gap-10 mnh-46', h('span f1 nw', a), h('b fw-600 nw tr ovh ell', b))));
  if (e.type === 'amende') { pageAmende(page, ctx, d); return; }
  if (e.type === 'facture') {
    const x = await mes.historique().catch(() => ({}));
    const refusee = d.statut === 'refusee';
    remplir(page, tetePage('Facture', null, ctx.retour), h('button h-210 r-26 bg-w6 ovh fx jc as pt-18 fn', { 'aria-label': 'Ouvrir la facture', onClick: ouvrirJustificatif(d.id) }, recu({ ...d, date: d.dateFacture }, 'w-200 tf-v8')),
      h('div wd r-26 bg-w95 fn p-16-18', h('div grand fs-34 fw-700', d.montantCentimes === null ? '—' : montant(d.montantCentimes)), h('div mut fs-14_5 mt-3', [d.fournisseur ? d.fournisseur.split(',')[0] : null, dateCourte(d.dateFacture || d.creeLe, { annee: false })].filter(Boolean).join(' · '))),
      refusee ? h('div r-24 bg-FCE9EA p-14-18 fn', h('b fw-650 db fs-16 c-A80F1C', `Refusée${d.validePar ? ` par ${d.validePar}` : ''}`), `${sansPoint(motif(d))}. Elle ne compte dans aucun coût.`)
        : d.statut === 'validee' ? null : h('div r-24 bg-E5EFFD p-14-18 fn', h('b fw-650 db fs-16 c-0A4DB0', t.etat.texte), `${prenomGestionnaire(x.gestionnaire)} vérifiera la lecture.`),
      l46([['Envoyée', `${dateCourte(d.creeLe, { annee: false })} à ${heure(d.creeLe, true)}`], d.statut === 'validee' && d.validePar ? ['Validée par', d.validePar] : null, ['Type', d.categorie ? nomCategorie(d.categorie) : '—']]));
    return;
  }
  if (e.type === 'anomalie') {
    const haut = tetePage(t.court, `Signalée ${leJour(d.creeLe)}`, ctx.retour);
    const charger = async () => {
      try {
        const [{ anomalie: a }, x] = await avecSquelette(Promise.all([getAnomalie(d.id), mes.historique()]), () => remplir(page, haut, os('h-240 r-26'), os('h-100 r-26')));
        if (ctx.signal.aborted) return;
        const conseils = a.statut !== 'reglee' && a.conseilCode ? blocConseils(a.conseilCode, { gestionnaire: x.gestionnaire, mobile: true }) : null;
        remplir(page, haut, conseils, h('div wd r-26 bg-w95 fn p-20-18', frise(etapesAnomalie(a, prenomGestionnaire(x.gestionnaire), true), { mobile: true, coche })),
          a.photos?.length ? h('div fx ac gap-10 mw0 wrap fn', a.photos.map((p, i) => photoAnomalie(p, 'f1 h-108 r-24 mnw-100', i))) : null, l46([['Peut rouler\u00a0?', gravite(a)], a.compteur ? ['Compteur', km(a.compteur)] : null]));
      } catch { if (!ctx.signal.aborted) remplir(page, haut, erreurChargement('ce signalement', charger, 'wd r-26 p-26')); }
    };
    charger();
    return;
  }
  const lignes = { kilometrage: () => [['Compteur', km(d.valeurEffective)], d.ecart !== null ? ['Depuis la saisie précédente', `${signeNombre(d.ecart)}\u00a0km`] : null, ['Véhicule', v]],
    plein: () => [['Carburant', NOM_CARBURANT[d.carburant] || 'Gazole'], [d.carburant === 'electrique' ? 'kWh' : 'Litres', litresTexte(d.litres, d.carburant)], ['Montant TTC', montant(d.montantCentimes)], d.compteur ? ['Compteur', km(d.compteur)] : null, d.station ? ['Station', enseigne(d.station)] : null, d.consoL100 ? ['Consommation calculée', consoTexte(d.consoL100, d.carburant)] : null],
    sinistre: () => [['Lieu', d.lieu || '—'], ['Photos', String(d.nbPhotos || 0)], ['Constat', d.nbConstat ? 'oui' : 'non'], ['Véhicule', v]] }[e.type]();
  remplir(page, tetePage({ kilometrage: 'Kilométrage', plein: 'Plein', sinistre: 'Sinistre' }[e.type], majuscule(leJour(e.date)), ctx.retour), l46(lignes));
}

/** « Mes factures » (224). */
export function renderMesFacturesMobile(page, ctx) {
  const mois = () => { const m = new Date(); return `${majuscule(MOIS[m.getMonth()])} ${m.getFullYear()}`; };
  const haut = (ajout) => titrePage('Mes factures', mois(), ajout ? h('button go w-44 h-44 r-22 p-0 jc fn', { 'aria-label': 'Envoyer une facture', onClick: () => saisirFacture(ctx) }, ico('plus', 20, 2.5)) : null);
  async function charger(frais = false) {
    try {
      const [f, x, a] = await avecSquelette(Promise.all([mes.factures(frais), mes.historique(), mes.accueil()]), () => !page.childElementCount && remplir(page, haut(false), os('h-320 r-26')));
      if (ctx.signal.aborted) return;
      const l = f.factures || f.entrees?.map((e) => e.donnees) || [];
      const jour = (d) => { const j = joursEntre(dateDe(d.creeLe), new Date()); return j === 0 ? 'Aujourd’hui' : dateCourte(d.creeLe, { annee: false }); };
      remplir(page, haut(x.reglages?.autoriserFacture !== false && !a.lectureSeule), l.length ? cartePage('p-2-16', l.map((d) => { const e = { type: 'facture', date: d.creeLe, donnees: d }; e.t = decrire(e); return lignePoche(e, ctx, [jour(d), d.validePar ? `par ${d.validePar}` : lue(d) ? 'lue automatiquement' : null].filter(Boolean).join(' · ')); }), 'ml-50')
        : h('div wd r-26 p-4-18 bg-w95 fn', h('div mut mnh-64 fx ac jc', 'Aucune facture envoyée')));
    } catch { if (!ctx.signal.aborted) remplir(page, haut(false), erreurChargement('vos factures', () => charger(true), 'wd r-26 p-26')); }
  }
  charger();
  suivre(['conducteur'], () => charger(), ctx.signal);
}

// ------------------------------------------------------------------ Amende à son nom (198, 226)

const designee = (a, x) => (a.designeeLe ? `Désignée le ${dateCourte(a.designeeLe, { annee: false })}${x.gestionnaire?.entrepriseNom ? ` par ${x.gestionnaire.entrepriseNom}` : ''}` : null);
const infosAmende = (a, mobile) => [['Infraction', a.infraction], ['Date', a.dateInfraction ? `${dateCourte(a.dateInfraction, { annee: false })} · ${heure(a.dateInfraction, true)}` : '—'], ['Lieu', (a.lieu || '—').replace(/, /, ' · ')], ['Véhicule', mobile ? nomVehicule(a.vehicule) : plaque(a.vehicule, 22)],
  ['Montant', [euros(a.montantForfaitaireCentimes), a.montantMinoreCentimes ? `minoré ${euros(a.montantMinoreCentimes)}` : null].filter(Boolean).join(' · ')], ['Points', String(a.points ?? 0)]];
const contenuAmende = (a) => [encadre('k-b', 'info', h('b fw-650 db', 'Vous allez recevoir l’avis'), 'À votre adresse, à votre nom. Le paiement et les points sont à votre charge.'), lignesFiche(infosAmende(a, false))];
const ecrire = (g) => (g?.email ? { href: `mailto:${g.email}` } : null);

function pageAmende(page, ctx, a) {
  mes.historique().then((x) => {
    if (ctx.signal.aborted) return;
    remplir(page, tetePage('Amende à votre nom', designee(a, x), ctx.retour), h('div r-24 bg-E5EFFD p-15-18 fn', h('b fw-650 db fs-16 c-0A4DB0', 'Vous allez recevoir l’avis'), 'À votre adresse, à votre nom. Le paiement et les points sont à votre charge.'),
      cartePage('p-4-18', infosAmende(a, true).map(([l, v]) => h('div fx ac gap-10 mnh-46', h('span f1 nw', l), h('b fw-600 nw tr ovh ell', v)))), ecrire(x.gestionnaire) ? h(`a cap ${GROS}`, ecrire(x.gestionnaire), `Une question ? Écrire à ${prenomGestionnaire(x.gestionnaire)}`) : null);
  }).catch(() => toast('erreur', 'Impossible de charger cette amende. Réessayez.'));
}
export async function ouvrirAmende(ctx, id) {
  try {
    const [{ amendes }, x] = await Promise.all([mes.amendes(), mes.historique()]);
    const a = amendes.find((n) => n.id === id) || amendes[0];
    if (!a) return;
    if (isMobileViewport()) { ctx.pousser((q, y) => pageAmende(q, y, a)); return; }
    const g = x.gestionnaire;
    ouvrirVoile(h('section feuille w-600', teteFeuille('Amende à votre nom', designee(a, x)), h('div p-18-28-22 fx col gap-16 corps', contenuAmende(a)),
      h('div bdt-1-solid-n08 p-16-28-20 fx ac gap-10 fn', ecrire(g) ? h('a lk', ecrire(g), `Une question ? Écrire à ${prenomGestionnaire(g)}`) : null, h('span f1'), h('button b k', { data: { fermer: '1', principal: '1', focus: '1' } }, 'Fermer'))));
  } catch (err) { toast('erreur', err?.message || 'Impossible de charger cette amende. Réessayez.'); }
}
