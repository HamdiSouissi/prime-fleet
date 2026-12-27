// Coûts et factures : fenêtre à trois colonnes (004, 103 à 105, 108 à 110) et pages du téléphone (115 à 124, 127).
import { getCouts, getFacture, listDepenses } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { barrePhotos } from '../photos-jour.js';
import { CHOIX_M, GROS, aujourdhuiIso, badgeFichier, barresFines, cartePage, garderFocus, lignePage, nomVehicule, tetePage, titreSection } from '../fiches.js';
import { boutonRond, titrePage } from '../poche.js';
import {
  MOIS, app, avatar, avecSquelette, barreLaterale, carteOs, choix, dateCourte, dateDe, dateLongue, dessinVehicule, detailOs, erreurChargement, euroKm, euros, h, hr, ico, ilYa, km, ligneOs, majuscule, moisCourt, nomCourt, nombre, occuper, os, plaque, pluriel, point, recherche, remplir, segment, simplifier, toast,
} from '../ui.js';
import {
  CATEGORIES, MOTIFS, actionsBas, auteur, categorieLongue, complete, deposer, enseigne, formulaire, lireDepense, nomCategorie, noticeIllisible, ouvrirCorrection, ouvrirDepense, ouvrirExport, ouvrirJustificatif, ouvrirLecture, ouvrirModification, ouvrirNouvelleDepense, ouvrirRefus, provenance, recu,
  references, remplacerPhoto, supprimerDepense, telechargerJustificatif, titreDepense, validerCorrigee, validerLue,
} from './couts-feuilles.js';
import { choisirFichier } from './documents.js';

const montant = (c) => (c === null || c === undefined ? '—' : euros(c, true));
const annee = () => new Date().getFullYear();
const PERIODES = [['mois', 'Ce mois'], ['3mois', '3 derniers mois'], ['annee', null]];
const STATUTS = { en_lecture: ['k-b', 'En lecture'], a_verifier: ['k-a', 'À vérifier'], illisible: ['k-r', 'Illisible'], validee: ['k-g', 'Validée'], justificatif: ['k-g', 'Validée'], refusee: ['k-n', 'Refusée'] };
const GROUPES = { validee: ['validee', 'justificatif'], a_verifier: ['a_verifier', 'illisible', 'en_lecture'], refusee: ['refusee'] };
const pastille = (f) => h(`span pil ${STATUTS[f.statut][0]}`, STATUTS[f.statut][1]);
const nomFacture = (f) => (f.statut === 'illisible' ? 'Facture illisible' : f.statut === 'en_lecture' ? 'Lecture en cours…' : enseigne(f.fournisseur) || f.nomAffiche || 'Facture');
const minuscule = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const largeur = (n, pct) => { n.style.setProperty('width', `${pct}%`); return n; };
const depuisQuand = (v) => { const t = minuscule(ilYa(v) || ''); return / (min|h)$/.test(t) ? `il y a ${t}` : t === 'maintenant' ? 'à l’instant' : t; };

/** Facture ressemblant à une dépense : « Total Énergies, 68,40 €, le 18 déc., Renault Master, validée hier par Claire. » */
function phraseDoublon(x, court = false) {
  const j = depuisQuand(x.creeLe);
  const qui = `${x.type === 'depense' ? 'validée' : 'envoyée'} ${/^\d/.test(j) ? `le ${j}` : j}${x.ajoutePar ? ` par ${x.ajoutePar}` : ''}`;
  if (court) return `Même facture ${qui}\u00a0: ${[montant(x.montantCentimes), x.vehicule].filter(Boolean).join(', ')}.`;
  return `${[enseigne(x.fournisseur) || 'Fournisseur inconnu', montant(x.montantCentimes), x.date ? `le ${dateCourte(x.date)}` : null, x.vehicule, qui].filter(Boolean).join(', ')}.`;
}

/** « Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €). » : les plus grosses réparations du mois le plus chargé. */
function noteReparations(resume, depenses) {
  const l = resume.mois.filter((m) => m.parCategorie.reparations > 0).sort((a, b) => b.parCategorie.reparations - a.parCategorie.reparations);
  for (const m of l) {
    const d = depenses.filter((x) => x.categorie === 'reparations' && x.vehicule && (x.libelle || x.note) && x.date.startsWith(m.mois)).sort((a, b) => b.montantCentimes - a.montantCentimes).slice(0, 2);
    if (d.length) return `${majuscule(MOIS[Number(m.mois.slice(5)) - 1])}\u00a0: ${d.map((x) => `${minuscule(x.libelle || x.note)} du ${x.vehicule.modele} (${euros(x.montantCentimes, x.montantCentimes % 100 !== 0)})`).join(' et ')}.`;
  }
  return null;
}

/** Interroge l'API tant qu'une facture est en lecture. */
function surveiller(signal) {
  let minuteur = 0;
  signal.addEventListener('abort', () => clearTimeout(minuteur), { once: true });
  return (enCours, fn) => { clearTimeout(minuteur); if (enCours && !signal.aborted) minuteur = setTimeout(fn, 4000); };
}

// ------------------------------------------------------------------ Ordinateur

export function renderCoutsDesktop(win, ctx) {
  const { signal } = ctx;
  let periode = 'annee';
  let par = 'vehicules';
  let mode = 'couts';
  let filtre = 'toutes';
  let q = '';
  let id = null;
  let resume = null;
  let factures = [];
  let saisies = [];
  let depenses = [];
  let vehicules = new Map();
  let lecture = false;
  let correction = null; // facture en cours de correction : { id, form, refs }
  let but = {};
  let tour = 0;
  let tourVolet = 0;
  const suivreLecture = surveiller(signal);

  const cote = h('div contenu');
  const centre = h('div abs x-238 rt-374 y-0 bt-0 fx col gap-14');
  const panneau = h('aside glass abs rt-12 y-12 bt-12 w-342 r-20 bg-v3 sh-v2 ovh fx col panneau', { 'aria-label': 'Facture' });
  win.append(cote, centre, panneau);

  const aVerifier = () => factures.filter((f) => GROUPES.a_verifier.includes(f.statut));
  const lignes = () => {
    const mots = simplifier(q).trim();
    const brut = mots.replace(/[\s-]/g, '');
    return [...factures, ...saisies].filter((f) => filtre === 'toutes' || GROUPES[filtre].includes(f.statut))
      .filter((f) => !mots || simplifier([f.fournisseur, nomFacture(f), f.vehicule ? nomVehicule(f.vehicule) : 'Toute la flotte', f.ajouteParNom, f.montantCentimes !== null ? montant(f.montantCentimes).replace(/[\u00a0\u202f]/g, ' ') : ''].join(' ')).includes(mots) || (brut && simplifier(`${f.vehicule?.plaque ?? ''} ${f.montantCentimes !== null ? montant(f.montantCentimes) : ''}`).replace(/[\s\u00a0\u202f-]/g, '').includes(brut)))
      .sort((a, b) => jour(b).localeCompare(jour(a)) || b.creeLe.localeCompare(a.creeLe));
  };
  const jour = (f) => (f.saisie ? f.date : f.creeLe.slice(0, 10));

  const nouvelle = () => ouvrirNouvelleDepense({ apresDepot: (f) => { mode = 'couts'; id = f.id; } });
  const allerFactures = (x) => { mode = 'factures'; filtre = x; id = null; correction = null; peindre(); };

  function peindreCote() {
    const cats = resume.categories.filter((c) => c.cle !== 'autre' || c.centimes > 0);
    garderFocus(cote, () => {
      const barre = barreLaterale([
        { titre: 'Période', lignes: PERIODES.map(([p, nom]) => ({ id: p, label: nom || `Année ${annee()}`, action: () => { mode = 'couts'; if (periode !== p) { periode = p; charger(); } else peindre(); } })) },
        { titre: 'Catégories', lignes: [] },
        { titre: 'Factures', lignes: [{ id: 'a_verifier', label: 'À vérifier', point: '#F09A0A', nombre: resume.factures.aVerifier, action: () => allerFactures('a_verifier') }, { id: 'toutes', label: 'Toutes les factures', nombre: factures.length + saisies.length, action: () => allerFactures('toutes') }] },
      ], periode);
      const titreCat = [...barre.querySelectorAll('h3')][1];
      titreCat.after(...cats.map((c) => h('div h-32 r-11 p-0-9 fx ac gap-9 fw-500 fn', point(CATEGORIES.find(([x]) => x === c.cle)[2]), h('span f1 nw', nomCategorie(c.cle)), h('span mut', `${c.pourcent}\u00a0%`))));
      remplir(cote, barre);
    });
  }

  // ---- Centre : coût réel
  const bAjouter = () => h('button go', { disabled: lecture, onClick: nouvelle }, 'Ajouter');
  const enteteCouts = (vide) => h('div mnh-50 mt-7 fx ac gap-10 fn couts-tete',
    h('h1 fs-24 fw-700 ls-n0_03em mra nw', periode === 'annee' ? `Coût réel ${annee()}` : periode === 'mois' ? `Coût réel · ${MOIS[new Date().getMonth()]}` : 'Coût réel · 3 derniers mois'),
    segment([['vehicules', 'Par véhicule'], ['conducteurs', 'Par conducteur']], par, (v) => { par = v; peindreCentre(); centre.querySelector('.pf-segm [aria-pressed=true]')?.focus(); }, { label: 'Classement' }),
    h('span cap', h('button', { disabled: vide, onClick: () => ouvrirExport({ periode }) }, 'Exporter')), bAjouter());

  function graphique() {
    const l = resume.mois;
    const max = Math.max(1, ...l.map((m) => m.totalCentimes));
    const ici = aujourdhuiIso().slice(0, 7);
    const presentes = CATEGORIES.filter(([c]) => c !== 'autre' || l.some((m) => m.parCategorie.autre > 0));
    const note = noteReparations(resume, depenses);
    return h('div bg-fff r-18 sh-carte p-16-18-12 fn',
      h('div fx jb mb-12', h('h2 fs-14 fw-650', 'Par mois'), h('span fx gap-14 fs-12 c-3B3E45', presentes.map(([, nom, couleur]) => h('span fx ac gap-6', point(couleur), nom)))),
      h('div h-200 fx ae gap-13', l.map((m) => {
        const parts = [...presentes].reverse().filter(([c]) => m.parCategorie[c] > 0);
        return h('div f1 fx col gap-2 ax mw0', { role: 'img', 'aria-label': `${MOIS[Number(m.mois.slice(5)) - 1]}\u00a0: ${euros(m.totalCentimes, false)}`, title: `${majuscule(MOIS[Number(m.mois.slice(5)) - 1])}\u00a0: ${euros(m.totalCentimes, false)}` },
          parts.map(([c, , , fond], i) => { const b = h(`span ${fond} ${parts.length === 1 ? 'r-8' : i === 0 ? 'r-8-8-3-3' : i === parts.length - 1 ? 'r-3-3-8-8' : 'r-3'}`); b.style.setProperty('height', `${Math.max(3, Math.round((m.parCategorie[c] / max) * 168))}px`); return b; }),
          h(`span tc fs-12 mt-6 ${m.mois === ici ? 'fw-700 c-16171A' : 'fw-500 c-5A5C63'}`, moisCourt(dateDe(`${m.mois}-01`))));
      })),
      note ? h('p mut fs-12 mt-10', note) : null);
  }

  function classement() {
    const v = par === 'vehicules';
    const l = v ? resume.vehicules : [...resume.conducteurs].sort((a, b) => (a.conducteurId ? 0 : 1) - (b.conducteurId ? 0 : 1));
    const max = Math.max(0, ...l.map((x) => x.coutKmCentimes ?? 0));
    const premier = l.filter((x) => x.coutKmCentimes !== null).length > 1 ? l.find((x) => x.coutKmCentimes === max) : null;
    return h('div bg-fff r-18 sh-carte p-13-18-8 fn', h('div fx jb gap-8 mb-3', h('h2 fs-14 fw-650', v ? 'Coût au km par véhicule' : 'Coût au km par conducteur'),
      h('span mut fs-12', v ? (resume.coutKmMoyenCentimes !== null ? `Moyenne de la flotte\u00a0: ${euroKm(resume.coutKmMoyenCentimes, false)}` : '') : 'Chaque dépense compte pour le conducteur affecté ce jour-là')),
    l.length ? l.map((x) => {
      const c = x.coutKmCentimes;
      const rouge = x === premier;
      const veh = v ? { ...(vehicules.get(x.vehiculeId) || {}), ...x } : null;
      return h('div fx ac gap-14 h-43', v ? dessinVehicule(veh, 'w-50 fn') : x.conducteurId ? avatar({ ...x, id: x.conducteurId }, 'w-32 h-32 fs-11') : h('span avatar bg-8B93A1 w-32 h-32 fs-11', '–'),
        h(`span ${v ? 'w-118' : 'w-132'} lh-1_25 mw0`, h('b fw-650 db nw ovh ell', v ? nomVehicule(x) : x.conducteurId ? nomCourt(x) : 'Sans conducteur'), v ? plaque(x, 16) : h('span mut fs-12 db nw ovh ell', x.vehicule || '')),
        h('span f1 h-10 r-5 bg-E8EBF0', c !== null && max > 0 ? largeur(h(`span db h-10 r-5 ${rouge ? 'bg-v4' : 'bg-2C3038'}`), Math.max(2, Math.round((c / max) * 100))) : null),
        h(`b ${rouge ? 'red' : ''} w-48 tr fw-650`, c !== null ? euroKm(c, false) : '—'));
    }) : h('p mut p-8-0-12', 'Aucune dépense sur cette période.'));
  }

  function peindreCouts() {
    if (resume.aucuneDepense) {
      remplir(centre, enteteCouts(true), h('div f1 fx col ac jc tc p-0-26-40', app('a-cou w-70 h-70 r-21', 'app-couts'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucune dépense pour l’instant'),
        h('p c-3B3E45 lh-1_45 mxw-320', 'Déposez une facture\u00a0: elle est lue automatiquement et vous n’avez plus qu’à vérifier. Vous pouvez aussi saisir une dépense à la main.'),
        h('div mt-18 fx col gap-9 ac', h('button go h-42 r-21 p-0-20', { disabled: lecture, onClick: () => choisirFichier(async (f) => { const x = await deposer(f); if (x) { id = x.id; ouvrirLecture(x, f); } }) }, 'Ajouter une facture'), h('button lk h-32', { disabled: lecture, onClick: nouvelle }, 'Saisir une dépense'))));
      return;
    }
    const defilement = centre.querySelector('.pf-defile')?.scrollTop ?? 0;
    const zone = h('div f1 mh0 defile fx col gap-14 m-0-n10 p-0-10-14', h('div fx ae jb fn', h('div', h('div grand fs-52 fw-700', euros(resume.totalCentimes, false)), h('div mut mt-7 fs-14', `${periode === 'annee' ? 'Total de l’année' : periode === 'mois' ? 'Total du mois' : 'Total sur 3 mois'} pour ${pluriel(resume.nbVehicules, 'véhicule')}`)),
      h('div fx gap-30 pr-4', h('div', h('div grand fs-22', resume.coutKmMoyenCentimes !== null ? euroKm(resume.coutKmMoyenCentimes, false) : '—'), h('div mut mt-6', 'par km')), h('div', h('div grand fs-22', resume.km > 0 ? nombre(resume.km) : '—'), h('div mut mt-6', 'km parcourus')))),
    graphique(), classement());
    remplir(centre, enteteCouts(false), zone);
    zone.scrollTop = defilement;
  }

  // ---- Centre : toutes les factures (105)
  const GRILLE = 'gd gc-58-mm1_35-mm1-84-80-92 gap-10 ac w100 p-0-10';
  function peindreTable(zone) {
    const l = lignes();
    garderFocus(zone, () => remplir(zone, h('div bg-fff r-18 sh-carte p-6-8 fn', h(`div ${GRILLE} h-34 fs-12 fw-600`, ['Date', 'Fournisseur', 'Véhicule', 'Catégorie', 'Montant', 'Statut'].map((t) => h(`div mut ${t === 'Montant' ? 'tr' : ''}`, t))),
      l.length ? l.slice(0, 300).map((f) => [hr(), h(`button ${GRILLE} h-57 tl r-14 ${f.id === id ? 'bg-DFEAFB' : ''}`, { data: { id: f.id }, 'aria-current': f.id === id ? 'true' : null, onClick: () => { id = f.id; correction = null; peindreTable(zone); peindreVolet(); } },
        h('span mut nw', dateCourte(jour(f))), h('span mw0', h('b fw-650 db nw ovh ell', nomFacture(f)), h('span mut fs-12 db nw ovh ell', `${auteur(f)} · ${f.saisie ? 'saisie' : f.mime === 'application/pdf' ? 'PDF' : 'photo'}`)),
        h('span nw ovh ell', f.vehicule ? nomVehicule(f.vehicule) : f.flotte ? 'Toute la flotte' : '—'), h('span nw ovh ell', f.categorie ? nomCategorie(f.categorie) : '—'), h('b tr fw-650 nw', montant(f.montantCentimes)), h('span', pastille(f)))])
        : [hr(), h('p mut p-18-10', q ? 'Aucune facture ne correspond à cette recherche.' : 'Aucune facture pour ce filtre.')])));
  }
  function peindreFactures() {
    const zone = h('div f1 mh0 defile m-0-n10 p-0-10-14');
    const champQ = recherche('Fournisseur, véhicule, montant', (v) => { q = v; peindreTable(zone); }, { classes: 'p-0-14 gap-8 c-5A5C63 fn', label: 'Rechercher une facture', valeur: q });
    const defilement = centre.querySelector('.pf-defile')?.scrollTop ?? 0;
    remplir(centre, h('div mnh-50 mt-7 fx ac gap-10 fn couts-tete', h('h1 fs-24 fw-700 ls-n0_03em mra nw', 'Toutes les factures'),
      segment([['toutes', 'Toutes'], ['validee', 'Validées'], ['a_verifier', 'À vérifier'], ['refusee', 'Refusées']], filtre, (v) => { filtre = v; id = lignes()[0]?.id ?? null; correction = null; peindreCote(); peindreTable(zone); peindreVolet(); }, { label: 'Statut' }), bAjouter()), champQ, zone);
    peindreTable(zone);
    zone.scrollTop = defilement;
    zone.addEventListener('keydown', (e) => {
      const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      const b = [...zone.querySelectorAll('button[data-id]')];
      const suivant = s && b[b.indexOf(document.activeElement) + s];
      if (suivant && b.includes(document.activeElement)) { e.preventDefault(); suivant.focus(); suivant.click(); }
    });
  }
  function peindreCentre() {
    const saisie = document.activeElement?.type === 'search' && centre.contains(document.activeElement);
    garderFocus(centre, () => (mode === 'factures' ? peindreFactures() : peindreCouts()));
    if (saisie) { const i = centre.querySelector('input[type=search]'); i?.focus(); i?.setSelectionRange(q.length, q.length); }
  }

  // ---- Volet de droite
  const infos = (l) => h('div bg-fff r-18 sh-carte p-3-15 fn', l.filter(Boolean).map(([libelle, valeur], i) => [i ? hr() : null, h('div fx jb h-34 ac gap-10', h('span mut fn', libelle), h('b fw-600 mw0 nw ovh ell', valeur))]));
  const vehiculeInfo = (f, nom) => (f.vehicule ? (nom ? h('span fx ac gap-8', nom, plaque(f.vehicule, 20)) : plaque(f.vehicule, 20)) : f.flotte ? 'Toute la flotte' : '—');
  const poser = (contenu, bas) => remplir(panneau, h('div f1 mh0 defile fx col gap-12 p-16-16-12', contenu), bas ? h('div fn p-0-16-16 fx col gap-8', bas) : null);
  const gros = (texte, onClick) => h('button go h-42 r-21 fs-14', { disabled: lecture, onClick }, texte);
  const petit = (texte, onClick, rouge = false, libre = false) => h(`button cap jc fw-600 ${rouge ? 'red' : ''}`, { disabled: lecture && !libre, onClick }, texte);
  const deux = (...e) => h('div gd gc-m2 gap-8', ...e);

  /** Facture suivante parmi celles à vérifier. */
  function suivante() {
    const l = aVerifier();
    id = l[(l.findIndex((f) => f.id === id) + 1) % l.length]?.id ?? null;
    correction = null;
    peindreVolet();
  }
  function rang(f) {
    const l = aVerifier();
    const i = l.findIndex((x) => x.id === f.id);
    const t = `${i + 1} sur ${l.length}`;
    return l.length > 1 ? h('button mut fw-600 fn', { 'aria-label': `Facture ${t}, voir la suivante`, onClick: suivante }, t) : h('span mut fw-600 fn', t);
  }
  async function corriger(f) {
    const refs = await references(f.vehicule).catch(() => null);
    if (!refs) { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
    const main = f.statut === 'illisible';
    correction = { id: f.id, refs, form: formulaire(refs, main ? { vehicule: f.vehicule } : f, 'volet', { signalerManques: !main }) };
    peindreVolet();
    correction.form.focaliser();
  }
  const valider = (f) => async (e) => { if (!complete(f)) { corriger(f); return; } const l = [...aVerifier()]; if (await validerLue(e?.currentTarget ?? null, f)) passer(f, l); };
  /** Après une décision : la facture suivante dans « Coûts », la même ligne dans « Toutes les factures ». */
  function passer(f, l = aVerifier()) {
    correction = null;
    if (mode === 'factures') return;
    const i = l.findIndex((x) => x.id === f.id);
    id = (l[i + 1] || l[i - 1])?.id ?? null;
  }
  const refuser = (f) => { const l = [...aVerifier()]; ouvrirRefus(f, () => passer(f, l)); };
  const remplacer = (f) => choisirFichier(async (x) => { const n = await remplacerPhoto(f, x); if (n) id = n.id; charger(); });

  /** Factures à vérifier : prête (004), illisible (109), doublon (110) ou en lecture. */
  function voletVerifier(f) {
    const tete = mode === 'factures' ? h('div fx ac gap-8 mw0 fn', h('h2 fs-17 fw-700 ls-n0_02em f1 mw0 nw ovh ell', nomFacture(f)), pastille(f)) : h('div fx ac jb fn', h('h2 fs-17 fw-700 ls-n0_02em', 'Factures à vérifier'), rang(f));
    if (f.statut === 'illisible') {
      poser([tete, h('div h-210 r-16 bg-E1E8F2 ovh fx jc ac fn rel', h('div fil-v2 op-0_75', recu(f, 'w-190 tf-v7'))),
        mode === 'factures' ? h('div mut fn', `Ajoutée par ${auteur(f)}, ${depuisQuand(f.creeLe)}`) : h('div fx ac gap-8 mw0 fn', h('div f1', h('b fw-650 db fs-15', 'Facture illisible'), h('div mut', `Ajoutée par ${auteur(f)}, ${depuisQuand(f.creeLe)}`)), pastille(f)), noticeIllisible(), h('div mut fs-12_5 fn', 'JPG, PNG, HEIC ou PDF, 10 Mo maximum.')],
      [gros('Saisir à la main', () => corriger(f)), deux(petit('Remplacer la photo', () => remplacer(f)), petit('Refuser', () => refuser(f), true))]);
      return;
    }
    const doublon = f.doublon;
    if (doublon) {
      poser([tete, h('div h-196 r-16 bg-E1E8F2 ovh fx jc pt-16 fn', recu(f, 'w-200 tf-v7 sfs')), h('div fx ac gap-8 mw0 fn', h('span grand fs-30 f1', montant(f.montantCentimes)), h('span pil k-a', 'Doublon possible')),
        h('div nb k-a fn', { role: 'status' }, h('span c-8F5200 fx fn', ico('attention', 20, 2)), h('span f1 mw0', h('b fw-650 db', 'Cette facture ressemble à une dépense déjà enregistrée'), phraseDoublon(doublon)),
          h('button lk', { onClick: () => (doublon.type === 'depense' ? ouvrirDepense(doublon.id, { lecture }) : (allerFactures('toutes'), id = doublon.id, peindre())) }, 'Voir')),
        infos([['Date', f.date ? dateLongue(f.date, { jour: false }) : '—'], ['Catégorie', categorieLongue(f)], ['Véhicule', f.vehicule ? nomVehicule(f.vehicule) : '—']])],
      [gros('Refuser le doublon', () => refuser(f)), deux(petit('Corriger', () => corriger(f)), petit('Valider quand même', valider(f)))]);
      return;
    }
    const pile = mode === 'couts' ? aVerifier().length : 1;
    const feuille = h('div abs x-50 rt-50 y-4 h-240 r-6 ovh bg-FFFEFA sh-v4 fx', recu(f, 'w100 recu-nu'));
    const scene = mode === 'factures' ? h('div h-262 r-16 bg-E1E8F2 fx jc ac ovh fn', recu(f, 'w-214 tf-v7'))
      : h(`${pile > 1 ? 'button' : 'div'} rel h-252 fn w100 tl`, pile > 1 ? { 'aria-label': 'Voir la facture suivante', onClick: suivante } : {}, pile > 1 ? h('div abs x-60 rt-34 y-10 h-226 r-6 bg-fff tf-v2 sh-v3') : null, pile > 2 ? h('div abs x-48 rt-46 y-6 h-232 r-6 bg-fff tf-v3 sh-v3') : null, feuille);
    if (f.statut === 'en_lecture') {
      barreLecture = barrePhotos({ reserverHauteur: false });
      poser([tete, scene, h('div fx ac gap-12 mw0 fn', { role: 'status' }, ico('chargement', 22, null, 'tourne'), h('div', h('b fw-650 db fs-15', 'Lecture de la facture…'), h('div mut', 'En général moins d’une minute.'))), barreLecture, os('h-42 r-13 fn'), os('h-42 r-13 fn'), os('h-42 r-13 fn')], [petit('Refuser', () => refuser(f), true)]);
      return;
    }
    poser([tete, scene, h('div fx ac jb fn', h('span grand fs-30', montant(f.montantCentimes)), complete(f) ? h('span grn fw-650', 'Lue automatiquement') : h('span amb fw-650', 'À compléter')),
      infos([['Fournisseur', f.fournisseur || '—'], ['Date', f.date ? dateLongue(f.date, { jour: false }) : '—'], ['Catégorie', categorieLongue(f)], ['Véhicule', vehiculeInfo(f, f.vehicule?.modele)], ['Envoyée par', auteur(f)]])],
    [gros(complete(f) ? 'Valider la dépense' : 'Compléter et valider', valider(f)), deux(petit('Corriger', () => corriger(f)), petit('Refuser', () => refuser(f), true))]);
  }

  function voletCorrection(f) {
    const { form, refs } = correction;
    const zone = h('div vide-cache fn');
    poser([h('div fx ac gap-8 mw0 fn', h('h2 fs-17 fw-700 ls-n0_02em f1', f.statut === 'illisible' ? 'Saisir à la main' : 'Corriger la facture'), rang(f)), h('div h-128 r-16 bg-E1E8F2 ovh fx jc pt-14 fn', recu(f, 'w-200 tf-v7 sfs')), form.node, zone],
      [gros('Enregistrer et valider', (e) => {
        const p = form.lire();
        const l = [...aVerifier()];
        if (p) occuper(e.currentTarget, async () => { try { await validerCorrigee(f, p, refs.vehicules); passer(f, l); } catch (err) { remplir(zone, h('p red fw-500', { role: 'alert' }, err?.message || 'Impossible de valider la dépense.')); } });
      }), h('div gd gc-m1', petit('Annuler', () => { correction = null; peindreVolet(); }))]);
  }

  /** Facture traitée ou dépense saisie (105). */
  function voletTraitee(f, x) {
    const d = x?.d;
    const motif = f.statut === 'refusee' ? MOTIFS.find(([m]) => m === f.motifRefus)?.[1] ?? 'Autre motif' : null;
    const pdf = f.mime === 'application/pdf';
    poser([h('div fx ac gap-8 mw0 fn', h('h2 fs-17 fw-700 ls-n0_02em f1 mw0 nw ovh ell', nomFacture(f)), pastille(f)),
      h('div h-262 r-16 bg-E1E8F2 fx jc ac ovh fn', f.saisie && !f.factureId ? h('div mut', 'Aucun justificatif joint') : recu(f.saisie ? { ...f, id: f.factureId } : f, 'w-214 tf-v7')),
      infos([['Catégorie', categorieLongue(d || f)], ['Montant TTC', montant(f.montantCentimes)], (d || f).tvaCentimes ? ['Dont TVA', montant((d || f).tvaCentimes)] : null, ['Véhicule', vehiculeInfo(f)], (d || f).km ? ['Kilométrage', km((d || f).km)] : null, d && (d.note || d.libelle) ? ['Note', d.note || d.libelle] : null]),
      motif ? h('div nb k-a fn', h('span f1 mw0', h('b fw-650 db', 'Motif du refus'), [motif, f.precisionRefus].filter(Boolean).join(' · '))) : null, h('div mut fs-12_5 fn', provenance(f.saisie ? d || f : f, f.saisie ? null : f))],
    [f.depenseId ? h('button go h-42 r-21 fs-14', { onClick: () => ouvrirDepense(f.depenseId, { lecture }) }, 'Ouvrir la dépense') : null, f.saisie && !f.factureId ? null : petit(pdf ? 'Télécharger le PDF' : 'Ouvrir la photo', pdf ? telechargerJustificatif({ ...f, id: f.factureId || f.id }) : ouvrirJustificatif(f.factureId || f.id), false, true)]);
  }

  let barreLecture = null;
  ctx.signal?.addEventListener('abort', () => { barreLecture?.detacher?.(); }, { once: true });
  async function peindreVolet() {
    barreLecture?.detacher?.();
    barreLecture = null;
    const moi = tourVolet += 1;
    const l = aVerifier();
    if (mode === 'couts' && !l.some((f) => f.id === id)) id = l[0]?.id ?? null;
    const f = mode === 'couts' ? l.find((x) => x.id === id) : [...factures, ...saisies].find((x) => x.id === id) || null;
    if (!f) {
      remplir(panneau, h('div f1 p-16 fx col gap-12 ac jc tc', h('h2 fs-17 fw-700', mode === 'couts' ? 'Factures à vérifier' : 'Toutes les factures'), h('div mut fs-14 mxw-230', mode === 'couts' ? 'Les factures lues automatiquement attendent ici votre vérification.' : 'Choisissez une facture pour voir son justificatif.')));
      return;
    }
    if (correction?.id === f.id) { voletCorrection(f); return; }
    correction = null;
    if (GROUPES.a_verifier.includes(f.statut)) { voletVerifier(f); return; }
    const x = f.depenseId ? await lireDepense(f.depenseId).catch(() => null) : null;
    if (moi === tourVolet && !signal.aborted) voletTraitee(f, x);
  }

  function peindre() {
    if (mode === 'factures' && !id) id = lignes()[0]?.id ?? null;
    peindreCote();
    peindreCentre();
    peindreVolet();
  }
  async function charger() {
    const moi = tour += 1;
    try {
      const a = annee();
      const tout = await avecSquelette(Promise.all([getCouts({ periode, annee: a }), donnees.factures(), listDepenses({ limite: 1000 }), donnees.vehicules().catch(() => []), donnees.abonnement().catch(() => null)]), () => {
        if (resume || moi !== tour) return;
        remplir(cote, barreLaterale([{ titre: 'Période', lignes: PERIODES.map(([p, nom]) => ({ id: p, label: nom || `Année ${a}` })) }], periode));
        remplir(centre, h('div mt-7 h-50 fx ac', os('w-190 h-24 r-8')), detailOs());
      });
      if (signal.aborted || moi !== tour) return;
      const [r, f, d, v, abo] = tout;
      resume = r;
      factures = f.factures || [];
      depenses = d.depenses || [];
      saisies = depenses.filter((x) => !x.factureId || x.factureStatut === 'justificatif').map((x) => ({ ...x, id: x.id, saisie: true, depenseId: x.id, statut: 'justificatif', mime: x.factureMime, nomAffiche: titreDepense(x), fournisseur: x.fournisseur || titreDepense(x) }));
      vehicules = new Map(v.map((x) => [x.id, x]));
      lecture = Boolean(abo?.lectureSeule);
      // Une correction en cours n'est jamais effacée par une actualisation.
      if (correction && factures.some((x) => x.id === correction.id && ['a_verifier', 'illisible'].includes(x.statut))) { peindreCote(); peindreCentre(); } else { correction = null; peindre(); }
      agir();
      suivreLecture(factures.some((x) => x.statut === 'en_lecture'), () => { donnees.vider('factures'); charger(); });
    } catch {
      if (!signal.aborted && moi === tour && !resume) remplir(centre, h('div h100 fx', erreurChargement('les coûts', charger)));
    }
  }

  /** Exécute ce que l'écran d'origine a demandé, une fois les données lues. */
  function agir() {
    const o = but;
    but = {};
    const f = o.factureId ? factures.find((x) => x.id === o.factureId) : null;
    if (o.valider && f?.statut === 'a_verifier') valider(f)();
    if (o.nouveau) nouvelle();
    if (o.exporter) ouvrirExport({ periode });
    if (o.depenseId || o.ouvrirDepense) ouvrirDepense(o.depenseId || o.ouvrirDepense, { lecture });
  }
  function ouvrir(o = {}) {
    but = o;
    if (o.vue === 'factures' || o.factureId || o.coutsVehicule) {
      mode = 'factures';
      filtre = 'toutes';
      q = o.coutsVehicule ? o.coutsVehicule.nom : '';
      id = o.factureId || null;
      correction = null;
    }
    if (resume) { peindre(); agir(); }
  }
  ouvrir(ctx.options || {});
  suivre(['couts', 'vehicules', 'conducteurs', 'activite', 'abonnement'], charger, signal);
  charger();
  return { ouvrir };
}

// ------------------------------------------------------------------ Téléphone

export function renderCoutsMobile(page, ctx) {
  const o = ctx.options;
  if (o.factureId) pageFacture(page, ctx, o.factureId, { valider: o.valider });
  else if (o.depenseId || o.ouvrirDepense) pageDepense(page, ctx, o.depenseId || o.ouvrirDepense);
  else if (o.vue === 'factures') pageVerifier(page, ctx);
  else if (o.coutsVehicule) pageDepenses(page, ctx, o.coutsVehicule);
  else pageCouts(page, ctx);
}

/** Envoie une photo ou un fichier, puis ouvre la page de lecture (119). */
async function deposerMobile(fichier, ctx) {
  const f = await deposer(fichier);
  if (f) ctx.pousser((p, c) => pageFacture(p, c, f.id, { nouvelle: true, lectureLimitee: Boolean(f.lectureLimitee) }));
}
const photographier = (ctx) => choisirFichier((f) => deposerMobile(f, ctx), { photo: true });
const saisirMain = () => ouvrirNouvelleDepense();
const menuAjout = (ctx) => actionsBas('Ajouter une dépense', null, [
  { icone: 'appareil-photo', label: 'Photographier une facture', action: () => photographier(ctx) },
  { icone: 'envoyer-fichier', label: 'Choisir une photo ou un PDF', action: () => choisirFichier((f) => deposerMobile(f, ctx)) },
  { icone: 'crayon', label: 'Saisir à la main', action: saisirMain },
]);

let periodeMobile = 'mois';

/** Coûts du mois et de l'année (115, 116), aucune dépense (117). */
function pageCouts(page, ctx) {
  const haut = h('div');
  const corps = h('div fx col gap-12');
  page.append(haut, corps);
  let lecture = false;
  const entete = () => {
    const b = boutonRond('plus', 'Ajouter une dépense', () => menuAjout(ctx), { taille: 20, trait: 2.5, noir: true });
    b.disabled = lecture;
    const d = new Date();
    remplir(haut, titrePage('Coûts', periodeMobile === 'annee' ? `Année ${d.getFullYear()}` : `${majuscule(MOIS[d.getMonth()])} ${d.getFullYear()}`, b));
  };
  async function charger() {
    entete();
    const p = periodeMobile;
    let r;
    let abo;
    try { [r, abo] = await avecSquelette(Promise.all([getCouts({ periode: p, annee: annee() }), donnees.abonnement().catch(() => null)]), () => { if (!corps.firstChild) remplir(corps, carteOs(6)); }); } catch {
      if (!ctx.signal.aborted) remplir(corps, h('div wd r-26 bg-w95 fn', erreurChargement('les coûts', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted || p !== periodeMobile) return;
    lecture = Boolean(abo?.lectureSeule);
    entete();
    page.classList.toggle('pf-couts-page', !r.aucuneDepense);
    if (r.aucuneDepense) {
      remplir(corps, h('div wd r-26 p-4-18 bg-w95 fn', h('div fx col ac jc tc p-36-10-28', app('a-cou w-70 h-70 r-21', 'app-couts'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucune dépense'),
        h('p c-3B3E45 lh-1_45 mxw-320', 'Photographiez une facture\u00a0: elle est lue automatiquement, vous n’avez plus qu’à vérifier.')),
      h(`button go ${GROS}`, { disabled: lecture, onClick: () => photographier(ctx) }, 'Photographier une facture'), h(`button cap ${GROS} m-10-0-16`, { disabled: lecture, onClick: saisirMain }, 'Saisir à la main')));
      return;
    }
    const an = p === 'annee';
    const ici = aujourdhuiIso().slice(0, 7);
    const n = r.mois.findIndex((m) => m.mois === ici);
    const avant = n > 0 ? r.mois[n - 1].totalCentimes : 0;
    const pct = avant ? Math.round((r.mois[n].totalCentimes / avant - 1) * 100) : null;
    const moyen = r.coutKmMoyenCentimes !== null ? `${euroKm(r.coutKmMoyenCentimes, false)}/km` : 'Coût au km\u00a0: —';
    const sous = an ? (r.km > 0 ? km(r.km) : null) : pct === null ? null : `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct)}\u00a0%`;
    const avecKm = r.vehicules.filter((v) => v.coutKmCentimes !== null);
    const l = (avecKm.length ? avecKm : r.vehicules.filter((v) => v.coutCentimes > 0)).slice(0, 6);
    const val = (v) => (avecKm.length ? v.coutKmCentimes : v.coutCentimes);
    const max = Math.max(1, ...l.map(val));
    garderFocus(corps, () => remplir(corps, h('div fn', choix([['mois', 'Mois'], ['annee', 'Année']], p, (v) => { periodeMobile = v; charger(); }, { ...CHOIX_M(2), label: 'Période' })),
      h('div wd r-26 bg-w95 fn p-18-18-10', h('div fx ac gap-8 mw0', h('span grand fs-38 fw-700 f1', euros(r.totalCentimes, false)), h('div mut fs-14 tr', moyen, sous ? [h('br'), sous] : null)), h('div h-12'),
        barresFines(r.mois.map((m) => { const x = Number(m.mois.slice(5)) - 1; return { valeur: m.totalCentimes, courant: m.mois === ici, libelle: an ? MOIS[x][0] : moisCourt(dateDe(`${m.mois}-01`)), titre: `${MOIS[x]}\u00a0: ${euros(m.totalCentimes, false)}` }; }), { haut: 'h-92', max: 72, courant: 'bg-barre', autre: 'bg-C3CFDE' })),
      r.factures.aVerifier ? h('button wd r-22 bg-FFF4DE p-13-16 flexdi-row ac gap-12 fn w100 tl', { onClick: () => ctx.pousser(pageVerifier) }, app('sm a-fac w-38 h-38 r-12', 'app-factures'), h('span f1', h('b fw-650 db', `${pluriel(r.factures.aVerifier, 'facture')} à vérifier`), h('span mut fs-13', 'Lues automatiquement')), h('span mut fx', ico('chevron-droite', 14, 2.4))) : null,
      l.length ? h('div fn', titreSection(avecKm.length ? 'Coût au km par véhicule' : 'Coût par véhicule'), h('div wd r-26 bg-w95 fn p-8-18', l.map((v, i) => { const rouge = i === 0 && l.length > 1; return h('div fx ac gap-12 h-39', h('span w-62 nw ovh ell', v.modele),
        h('span f1 h-9 r-5 bg-E8EBF0', largeur(h(`span db h-9 r-5 ${rouge ? 'bg-v4' : 'bg-2C3038'}`), Math.max(3, Math.round((val(v) / max) * 100)))), h(`b ${rouge ? 'red' : ''} fw-650 mnw-50 tr nw`, avecKm.length ? euroKm(val(v), false) : euros(val(v), false))); }))) : null));
  }
  charger();
  suivre(['couts', 'vehicules', 'activite'], charger, ctx.signal);
}

/** Factures à vérifier (120). */
function pageVerifier(page, ctx) {
  const sous = h('span');
  const corps = h('div fx col gap-14');
  const suivreLecture = surveiller(ctx.signal);
  page.append(tetePage('À vérifier', sous, ctx.retour), corps);
  async function charger() {
    let l;
    try { l = ((await avecSquelette(donnees.factures(), () => { if (!corps.firstChild) remplir(corps, carteOs(4)); })).factures || []).filter((f) => GROUPES.a_verifier.includes(f.statut)); } catch {
      if (!ctx.signal.aborted) remplir(corps, h('div wd r-26 bg-w95 fn', erreurChargement('les factures', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted) return;
    l.sort((a, b) => (a.statut === 'illisible') - (b.statut === 'illisible'));
    const lues = l.filter((f) => f.statut === 'a_verifier').length;
    sous.textContent = lues ? pluriel(lues, 'facture lue automatiquement', 'factures lues automatiquement') : l.length ? pluriel(l.length, 'facture') : 'Rien à vérifier';
    remplir(corps, l.length ? cartePage('p-2-16', l.map((f) => {
      const [ton, texte] = f.statut === 'illisible' ? ['red', 'Illisible'] : f.statut === 'en_lecture' ? ['mut', ''] : f.doublon ? ['amb', 'Doublon\u00a0?'] : f.montantCentimes === null ? ['amb', 'À compléter'] : ['', montant(f.montantCentimes)];
      return lignePage({ gauche: app(`sm ${f.statut === 'illisible' ? 'a-reg' : 'a-fac'} w-38 h-38 r-12`, 'app-factures'), titre: nomFacture(f), sous: `${auteur(f)} · ${depuisQuand(f.creeLe)}`, droite: texte ? h(`b ${ton} fw-650 fs-13 nw`, texte) : null, onClick: () => ctx.pousser((p, c) => pageFacture(p, c, f.id)) });
    }), 'ml-50') : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', 'Toutes les factures sont traitées.')), h('p fs-13 p-0-6 c-24344C', 'Une facture validée devient une dépense\u00a0; la photo reste jointe.'));
    suivreLecture(l.some((f) => f.statut === 'en_lecture'), () => { donnees.vider('factures'); charger(); });
  }
  charger();
  suivre(['couts', 'activite'], charger, ctx.signal);
}

/** Une facture : lecture (119), vérification (121), illisible (123), doublon (124) ou déjà traitée. */
function pageFacture(page, ctx, id, { nouvelle = false, valider = false, lectureLimitee = false } = {}) {
  const suivreLecture = surveiller(ctx.signal);
  let aValider = valider;
  let ferme = false;
  let barrePage = null;
  const detacherBarre = () => { barrePage?.detacher?.(); barrePage = null; };
  ctx.signal?.addEventListener('abort', detacherBarre, { once: true });
  page.classList.add('pf-page-pleine');
  const fin = () => { ferme = true; detacherBarre(); ctx.retour(); };
  const ligne = (libelle, valeur) => h('div fx ac gap-10 mnh-46', h('span f1 mw0', libelle), h('b fw-600 nw tr ovh ell mxw-200', valeur));
  const carte = (classes, ...e) => h(`div wd r-26 bg-w95 fn ${classes}`, ...e);
  const filets = (l) => l.filter(Boolean).map((x, i) => [i ? hr() : null, x]);
  const bouton = (classe, texte, onClick, lecture = false) => h(`button ${classe} ${GROS}`, { disabled: lecture, onClick }, texte);
  async function charger() {
    detacherBarre();
    let f;
    let abo;
    try { [{ facture: f }, abo] = await avecSquelette(Promise.all([getFacture(id), donnees.abonnement().catch(() => null)]), () => { if (!page.firstChild) page.append(tetePage('Facture', null, ctx.retour), carteOs(5)); }); } catch (err) {
      if (!ctx.signal.aborted && !ferme) remplir(page, tetePage('Facture', null, ctx.retour), err?.code === 'NOT_FOUND' ? carte('p-28-22-26 tc', h('p c-3B3E45', 'Facture introuvable.')) : carte('', erreurChargement('cette facture', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted || ferme) return;
    const lecture = Boolean(abo?.lectureSeule);
    const quand = depuisQuand(f.creeLe);
    const scene = (haut, w, bas = 'as pt-18') => h(`div ${haut} r-26 bg-w6 ovh fx jc ${bas} fn`, recu(f, `${w} tf-v7`));
    const corriger = () => ouvrirCorrection(f, fin);
    const refuser = () => ouvrirRefus(f, fin);
    const validerF = async (e) => { if (!complete(f)) { corriger(); return; } if (await validerLue(e?.currentTarget ?? null, f)) fin(); };
    if (f.statut === 'en_lecture') {
      barrePage = barrePhotos({ reserverHauteur: false });
      remplir(page, tetePage('Nouvelle facture', nouvelle ? 'Ajoutée à l’instant' : `${auteur(f)} · ${quand}`, ctx.retour), h('div f1 mnh-300 r-26 bg-w55 fx ac jc ovh', recu(f, 'w-240 tf-v7')),
        carte('p-16-18', h('div fx ac gap-13 mw0', { role: 'status' }, ico('chargement', 22, null, 'tourne'), h('div f1', h('b fw-650 db fs-16', 'Lecture de la facture…'), h('div mut fs-13_5', 'En général moins d’une minute. Vous pouvez quitter cet écran.')))), barrePage,
        bouton('go', 'Revenir aux coûts', ctx.retour), h('p fs-13 tc c-24344C', 'Elle vous attendra dans «\u00a0Factures à vérifier\u00a0».'));
      suivreLecture(true, async () => { await charger(); donnees.vider('factures'); });
      return;
    }
    const titre = `Facture de ${auteur(f)}`;
    const sous = [enseigne(f.fournisseur) || 'Fournisseur inconnu', quand].join(' · ');
    if (f.statut === 'illisible') {
      remplir(page, tetePage('Facture illisible', `Ajoutée par ${auteur(f)} · ${quand}`, ctx.retour), h('div h-250 r-26 bg-w6 ovh fx jc ac fn', h('div fil-v2 op-0_75', recu(f, 'w-220 tf-v7'))),
        carte('p-18', h('b fw-650 fs-19 db mb-4', 'Nous n’avons pas pu la lire'), h('p c-3B3E45 lh-1_45', 'Photo floue ou coupée. Reprenez-la à plat, bien éclairée.')),
        h('div mta fx col gap-10', bouton('go', 'Reprendre la photo', () => choisirFichier(async (x) => { const n = await remplacerPhoto(f, x); if (n) { await ctx.retour(); ctx.pousser((p, c) => pageFacture(p, c, n.id, { nouvelle: true, lectureLimitee: Boolean(n.lectureLimitee) })); } }, { photo: true }), lecture),
          h('div gd gc-m2 gap-10', bouton('cap', 'Saisir à la main', corriger, lecture), bouton('cap c-A80F1C', 'Refuser', refuser, lecture))));
      return;
    }
    if (f.statut === 'a_verifier' && f.doublon) {
      const x = f.doublon;
      remplir(page, tetePage(titre, sous, ctx.retour), h('div nb k-a r-22 fs-14_5 fn', { role: 'status' }, h('span c-8F5200 fx fn', ico('attention', 20, 2)), h('span f1 mw0', h('b fw-650 db', 'Doublon possible'), phraseDoublon(x, true)),
        h('button lk', { onClick: () => ctx.pousser((p, c) => (x.type === 'depense' ? pageDepense(p, c, x.id) : pageFacture(p, c, x.id))) }, 'Voir')), scene('h-300', 'w-240'),
      h('div mta fx col gap-10', bouton('go', 'Refuser le doublon', refuser, lecture), bouton('cap', 'Valider quand même', validerF, lecture)));
      return;
    }
    const av = f.statut === 'a_verifier';
    const motif = f.statut === 'refusee' ? MOTIFS.find(([m]) => m === f.motifRefus)?.[1] ?? 'Autre motif' : null;
    if (av && lectureLimitee) {
      barrePage = barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. La photo est gardée.' });
    }
    remplir(page, tetePage(av ? titre : nomFacture(f), av ? sous : f.statut === 'refusee' ? 'Facture refusée' : 'Facture validée', ctx.retour), scene('h-210', 'w-220'),
      barrePage,
      carte('p-16-18-4', h('div fx ac gap-8 mw0', h('span grand fs-32 fw-700 f1', montant(f.montantCentimes)), av ? (complete(f) && !lectureLimitee ? h('span grn fw-650 fs-14', 'Lue automatiquement') : h('span amb fw-650 fs-14', 'À compléter')) : pastille(f)), h('div h-6'),
        filets([ligne('Fournisseur', enseigne(f.fournisseur) || '—'), ligne('Date', f.date ? dateCourte(f.date, { annee: true }) : '—'), ligne('Catégorie', categorieLongue(f)), ligne('Véhicule', f.vehicule ? plaque(f.vehicule, 22) : '—')])),
      motif ? h('div nb k-a r-22 fs-14_5 fn', h('span f1 mw0', h('b fw-650 db', 'Motif du refus'), [motif, f.precisionRefus].filter(Boolean).join(' · '))) : null,
      av ? h('div mta fx col gap-10', bouton('go', complete(f) ? 'Valider la dépense' : 'Compléter et valider', validerF, lecture), h('div gd gc-m2 gap-10', bouton('cap', 'Corriger', corriger, lecture), bouton('cap c-A80F1C', 'Refuser', refuser, lecture)))
        : h('div mta fx col gap-10', f.depenseId ? bouton('go', 'Ouvrir la dépense', () => ctx.pousser((p, c) => pageDepense(p, c, f.depenseId))) : null, bouton('cap', f.mime === 'application/pdf' ? 'Ouvrir le PDF' : 'Ouvrir la photo', ouvrirJustificatif(f.id))));
    if (aValider && av && !lecture) { aValider = false; validerF(); }
  }
  charger();
}

/** Détail d'une dépense (127). */
function pageDepense(page, ctx, id) {
  let ferme = false;
  page.classList.add('pf-page-pleine');
  const ligne = (libelle, valeur) => h('div fx ac gap-10 mnh-46', h('span f1 mw0 nw', libelle), h('b fw-600 nw tr ovh ell mxw-240', valeur));
  async function charger() {
    let x;
    let abo;
    try { [x, abo] = await avecSquelette(Promise.all([lireDepense(id), donnees.abonnement().catch(() => null)]), () => { if (!page.firstChild) page.append(tetePage('Dépense', null, ctx.retour), carteOs(5)); }); } catch (err) {
      if (!ctx.signal.aborted && !ferme) remplir(page, tetePage('Dépense', null, ctx.retour), h('div wd r-26 bg-w95 fn', err?.code === 'NOT_FOUND' ? h('p c-3B3E45 tc p-28-22-26', 'Dépense introuvable.') : erreurChargement('cette dépense', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted || ferme) return;
    const { d, facture } = x;
    const lecture = Boolean(abo?.lectureSeule);
    const note = d.libelle || d.note;
    const l = [ligne('Véhicule', d.vehicule ? plaque(d.vehicule, 22) : 'Toute la flotte'), ligne('Date', dateCourte(d.date, { annee: true })), d.fournisseur ? ligne('Fournisseur', d.fournisseur) : null, d.conducteur ? ligne('Conducteur', nomCourt(d.conducteur)) : null].filter(Boolean);
    const qui = facture?.validePar ? `Ajoutée par ${auteur(facture)}, validée le ${dateCourte(d.creeLe)}` : `Ajoutée par ${d.ajoutePar || '—'} le ${dateCourte(d.creeLe)}`;
    remplir(page, tetePage('Dépense', null, ctx.retour, lecture ? null : h('button cap h-44 r-22 p-0-17 fw-600', { onClick: () => ouvrirModification(d, charger) }, 'Modifier')),
      facture ? h('button h-226 r-26 bg-w6 ovh fx jc as pt-18 fn', { 'aria-label': facture.mime === 'application/pdf' ? 'Ouvrir le PDF' : 'Ouvrir la photo', onClick: ouvrirJustificatif(facture.id) }, recu(facture, 'w-214 tf-v7')) : h('div h-226 r-26 bg-w6 fx jc ac fn mut', 'Aucun justificatif joint'),
      h('div wd r-26 bg-w95 fn p-16-18-4', h('span grand fs-34 fw-700', montant(d.montantCentimes)), h('div mut m-5-0-6', [categorieLongue(d), note ? minuscule(note) : null].filter(Boolean).join(' · ')), l.map((y, i) => [i ? hr() : null, y])),
      h('p fs-13 tc c-24344C', qui.endsWith('.') ? qui : `${qui}.`),
      lecture ? null : h('button red fw-650 h-44 fs-16 mta bg-w9 r-22 fn', { onClick: async () => { if (await supprimerDepense(d)) { ferme = true; ctx.retour(); } } }, 'Supprimer la dépense'));
  }
  charger();
}

/** Toutes les dépenses d'un véhicule, année en cours. */
function pageDepenses(page, ctx, v) {
  const a = annee();
  const corps = h('div fx col gap-14');
  const plus = boutonRond('plus', 'Ajouter une dépense', () => ouvrirNouvelleDepense({ vehiculeId: v.id }), { taille: 20, trait: 2.5, noir: true });
  page.append(tetePage('Dépenses', `${v.nom} · ${a}`, ctx.retour, plus), corps);
  async function charger() {
    let l;
    try { ({ depenses: l } = await avecSquelette(listDepenses({ vehicule_id: v.id, du: `${a}-01-01`, au: `${a}-12-31`, limite: 200 }), () => { if (!corps.firstChild) remplir(corps, carteOs(6)); })); } catch {
      if (!ctx.signal.aborted) remplir(corps, h('div wd r-26 bg-w95 fn', erreurChargement('les dépenses', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted) return;
    donnees.abonnement().then((abo) => { plus.disabled = Boolean(abo?.lectureSeule); }).catch(() => {});
    remplir(corps, l.length ? cartePage('p-2-16', l.map((d) => lignePage({ gauche: d.factureMime ? badgeFichier(d.factureMime) : h('span mnw-34 fn'), titre: d.categorie === 'carburant' ? ['Carburant', enseigne(d.fournisseur)].filter(Boolean).join(' · ') : titreDepense(d),
      sous: `${dateCourte(d.date)}${d.factureStatut === 'a_verifier' ? ' · à vérifier' : ''}`, droite: h('b fw-650 fs-13 nw', montant(d.montantCentimes)), onClick: () => ctx.pousser((p, c) => pageDepense(p, c, d.id)) })), 'ml-50')
      : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', `Aucune dépense en ${a} pour ce véhicule.`)));
  }
  charger();
  suivre(['couts'], charger, ctx.signal);
}
