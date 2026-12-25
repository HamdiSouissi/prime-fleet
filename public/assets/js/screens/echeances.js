// Échéances : fenêtre Liste, Mois et Année (003, 089 à 092) et pages du téléphone (008, 096 à 099).
import { getEcheance, listDocuments } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { cibleEcheance, delaiEcheance, iconeEcheance, paliersRappel, rangEcheance, titreEcheance } from '../echeances-textes.js';
import { CHOIX_M, GROS, aujourdhuiIso, badgeFichier, cartePage, flechesListe, garderFocus, jourPlus, lignePage, nomVehicule, tetePage, titreSection } from '../fiches.js';
import { boutonRond, titrePage } from '../poche.js';
import {
  JOURS_COURTS, MOIS, app, avatar, avecSquelette, barreLaterale, carteOs, casesMois, choix, dateCourte, dateDe, dateLongue, dessinVehicule, erreurChargement, h, heure, hr, ico, isoJour, km, ligneOs, majuscule, nomCourt, nombre, ouvrirChoixBas, ouvrirMenuListe, plaque, pluriel, remplir, segment,
} from '../ui.js';
import { grandAvatar, nomComplet } from './conducteurs-feuilles.js';
import { ouvrirAjoutDocument, ouvrirDocument } from './documents.js';
import { annulerUneEcheance, ouvrirFait, ouvrirNouvelleEcheance, ouvrirRdv, ouvrirReport } from './echeances-feuilles.js';

/** Catégories : couleur pleine et couleurs claires du calendrier. */
const CATEGORIES = [
  ['controle_technique', 'Contrôle technique', '#D8152A', 'bg-D8152A', 'bg-FBDDE0 c-A80F1C'], ['assurance', 'Assurance', '#F09A0A', 'bg-F09A0A', 'bg-FFEBC7 c-7A4600'],
  ['entretien', 'Entretien', '#5346D6', 'bg-5346D6', 'bg-E6E3FC c-4236B8'], ['pneus', 'Pneus', '#1498B4', 'bg-1498B4', 'bg-DDF2F6 c-0B6479'],
  ['permis', 'Permis et visites', '#2FB457', 'bg-2FB457', 'bg-DDF3E3 c-1B7036'], ['equipements', 'Équipements', '#8B93A1', 'bg-8B93A1', 'bg-ECEEF2 c-3B3E45'],
];
const categorie = (e) => CATEGORIES.find(([c]) => c === e.type.categorie) || CATEGORIES[5];
const fait = (e) => e.statut === 'fait';
const enRdv = (e) => e.statut === 'rdv_pris' && Boolean(e.rdv);
const jourRdv = (e) => String(e.rdv.le).slice(0, 10);
const RESULTATS = { favorable: 'favorable', contre_visite: 'contre-visite', defavorable: 'défavorable' };
const estControle = (e) => e.type.categorie === 'controle_technique';

/** Jour où l'échéance apparaît : réalisation, rendez-vous, date prévue ou date estimée. */
function jourDe(e) {
  if (fait(e)) return e.faitLe;
  if (enRdv(e)) return jourRdv(e);
  return e.mode === 'km' ? e.dateEstimee : e.dateEcheance;
}
const parDate = (a, b) => String(jourDe(a) ?? '9999').localeCompare(String(jourDe(b) ?? '9999')) || rangEcheance(a) - rangEcheance(b);

async function lireTout() {
  const [ec, vehicules, abo, rappels] = await Promise.all([donnees.echeances(), donnees.vehicules().catch(() => []), donnees.abonnement().catch(() => null), donnees.rappels().catch(() => null)]);
  const v = new Map(vehicules.map((x) => [x.id, x]));
  return {
    liste: (ec.echeances || []).map((e) => (e.vehicule && v.has(e.vehicule.id) ? { ...e, vehicule: { ...v.get(e.vehicule.id), ...e.vehicule } } : e)),
    compteurs: ec.compteurs || {}, lecture: Boolean(abo?.lectureSeule), reglages: rappels?.reglages || null,
  };
}
const debutMois = () => `${aujourdhuiIso().slice(0, 7)}-01`;
/** Échéances ouvertes et faites ce mois. */
const visible = (e) => !fait(e) || (e.faitLe ?? '') >= debutMois();

/** Groupes de la liste : en retard, semaine, deux mois, mois suivants, faites. */
function grouper(liste) {
  const auj = aujourdhuiIso();
  const semaine = jourPlus(auj, 7);
  const suivant = dateDe(`${auj.slice(0, 7)}-01`);
  suivant.setMonth(suivant.getMonth() + 1);
  const groupes = new Map();
  const poser = (cle, titre, e) => { if (!groupes.has(cle)) groupes.set(cle, { cle, titre, lignes: [] }); groupes.get(cle).lignes.push(e); };
  for (const e of liste.filter((x) => !fait(x)).sort(parDate)) {
    const d = jourDe(e);
    if (e.urgence === 'retard') poser('0', 'En retard', e);
    else if (!d) poser('4', 'Au kilométrage', e);
    else if (d <= semaine) poser('1', 'Cette semaine', e);
    else if (d.slice(0, 7) <= isoJour(suivant).slice(0, 7)) poser('2', `Ce mois-ci et ${MOIS[suivant.getMonth()]}`, e);
    else poser(`3-${d.slice(0, 7)}`, `${majuscule(MOIS[dateDe(d).getMonth()])} ${d.slice(0, 4)}`, e);
  }
  for (const e of liste.filter(fait).sort((a, b) => String(b.faitLe).localeCompare(String(a.faitLe)))) poser('9', 'Faites ce mois', e);
  return [...groupes.values()].sort((a, b) => a.cle.localeCompare(b.cle));
}

const ton = (e) => (fait(e) ? 'grn' : enRdv(e) ? 'blu' : e.urgence === 'retard' ? 'red' : e.urgence === 'bientot' ? 'amb' : 'mut');
const estimee = (e) => e.mode === 'km' && !fait(e);
const compteur = (e) => `à ${km(e.kmEcheance)}, compteur ${km(e.vehicule?.kilometrage)}`;
const icone = (e, classes) => { const [c, i] = fait(e) ? ['a-reg', 'ico-valide'] : iconeEcheance(e.type.categorie); return app(`sm ${c} ${classes}`, i); };
const minuscule = (s) => (/^.[a-zà-ÿ’ ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s || '');

// ------------------------------------------------------------------ Détail : textes communs aux deux supports

/** [couleur, état, phrases] d'une échéance. */
function resume(d, mobile = false) {
  const e = d.echeance;
  const fin = e.note ? [/[.!?]$/.test(e.note) ? e.note : `${e.note}.`] : [];
  if (fait(e)) return ['grn', `Fait le ${dateLongue(e.faitLe, { annee: dateDe(e.faitLe).getFullYear() !== new Date().getFullYear() })}`, [[e.faitLieu, e.resultat ? RESULTATS[e.resultat] : null].filter(Boolean).join(', ')].filter(Boolean).map((x) => `${majuscule(x)}.`).concat(fin)];
  if (enRdv(e)) {
    const pris = [...(d.historique || [])].filter((x) => x.type === 'rdv' || x.type === 'rdv_modifie').sort((a, b) => String(a.creeLe).localeCompare(String(b.creeLe))).pop();
    const qui = pris ? `pris${pris.acteur ? ` par ${pris.acteur}` : ''} le ${dateCourte(pris.creeLe).replace(/\.$/, '')}` : '';
    const lieu = [e.rdv.lieu, qui].filter(Boolean).join(', ');
    return ['blu', `Rendez-vous ${dateLongue(e.rdv.le, { annee: false })} à ${heure(e.rdv.le)}`, [lieu ? `${majuscule(lieu)}.` : null, e.rdv.note ? `${e.rdv.note.replace(/\.$/, '')}.` : null, e.urgence === 'retard' && estControle(e) ? 'Le véhicule ne doit pas circuler d’ici là.' : null].filter(Boolean).concat(fin)];
  }
  if (e.mode === 'km') {
    const cible = `${km(e.kmEcheance)}${e.dateEstimee && (e.kmRestants ?? 0) > 0 ? `, vers le ${dateCourte(e.dateEstimee).replace(/\.$/, '')}` : ''}.`;
    return (e.kmRestants ?? 0) < 0 ? ['red', delaiEcheance(e), [`Prévu à ${cible}`, ...fin]] : [ton(e), delaiEcheance(e), [`À faire à ${cible}`, ...fin]];
  }
  if (e.urgence === 'retard') {
    const regle = estControle(e) ? 'Le véhicule ne doit plus circuler sans contrôle valide.' : null;
    return ['red', `Dépassé depuis ${pluriel(-e.jours, 'jour')}`, [mobile && regle ? null : `Prévu le ${dateLongue(e.dateEcheance, { annee: false })}.`, regle].filter(Boolean).concat(fin)];
  }
  return [ton(e), delaiEcheance(e), [`À faire avant le ${dateLongue(e.dateEcheance, { annee: dateDe(e.dateEcheance).getFullYear() !== new Date().getFullYear() })}.`, ...fin]];
}
const nomDernier = (e) => `Dernier ${estControle(e) ? 'contrôle' : 'passage'}`;

/** Lignes de l'historique : reports, rendez-vous annulé et réalisation. */
function evenements(d) {
  const NOMS = { report: 'Reportée', rdv_annule: 'Rendez-vous annulé' };
  return (d.historique || []).filter((x) => NOMS[x.type]).sort((a, b) => String(b.creeLe).localeCompare(String(a.creeLe))).slice(0, 5)
    .map((x) => [NOMS[x.type], x.type === 'report' ? x.motif : null, dateCourte(x.creeLe), x.type === 'report' && x.dateApres ? `au ${dateCourte(x.dateApres)}` : null]);
}

/** Lit le détail et le justificatif à montrer. */
async function lireDetail(e) {
  const vehicule = Boolean(e.vehicule);
  const [d, docs] = await Promise.all([getEcheance(e.id), listDocuments(vehicule ? 'vehicule' : 'conducteur', vehicule ? e.vehicule.id : e.conducteur.id).then((r) => r.documents || []).catch(() => [])]);
  const x = { ...d, echeance: { ...d.echeance, vehicule: e.vehicule ? { ...e.vehicule, ...d.echeance.vehicule } : null } };
  const lies = (d.historique || []).map((y) => y.documentId).filter(Boolean);
  const type = { controle_technique: 'controle_technique', assurance: 'attestation_assurance' }[e.type.categorie];
  x.doc = docs.find((y) => lies.includes(y.id)) || docs.find((y) => type && y.type === type) || null;
  return x;
}
const cibleDoc = (e) => (e.vehicule ? { type: 'vehicule', id: e.vehicule.id, nom: nomVehicule(e.vehicule), plaque: e.vehicule } : { type: 'conducteur', id: e.conducteur.id, nom: nomComplet(e.conducteur), plaque: null });
const joindre = (e) => ouvrirAjoutDocument(cibleDoc(e));
const AGIR = { rdv: ouvrirRdv, fait: ouvrirFait, reporter: ouvrirReport };

// ------------------------------------------------------------------ Ordinateur

const VUES = [['liste', 'Liste'], ['mois', 'Mois'], ['annee', 'Année']];
const VIDE_DETAIL = 'Le détail d’une échéance apparaîtra ici\u00a0: rappels, historique, justificatif.';
const CLASSE_PASTILLE = 'db w100 r-12 p-0-10 fs-12 fw-600 tl nw ovh ell fn';

export function renderEcheancesDesktop(win, ctx) {
  const { signal } = ctx;
  let but = ctx.options;
  let vue = 'mois';
  let cat = null;
  let statut = null;
  let id = but.id || null;
  let d = null;
  let detail = null;
  let tour = 0;
  const auj0 = dateDe(aujourdhuiIso());
  let mois = null; // premier jour du mois affiché ; null : les cinq semaines autour d'aujourd'hui
  let annee = auj0.getFullYear();

  const cote = h('div contenu');
  const centre = h('div abs x-234 rt-360 y-0 bt-0 fx col');
  const panneau = h('aside glass abs rt-12 y-12 bt-12 w-332 r-20 bg-v3 sh-v2 ovh fx col panneau', { 'aria-label': 'Détail de l’échéance' });
  win.append(cote, centre, panneau);

  const nouvelle = () => ouvrirNouvelleEcheance({ proposee: detail?.echeance || null, apres: (nid) => { cat = null; statut = null; if (nid) id = nid; } });
  const ouvrirJour = (iso) => { const x = dateDe(iso); mois = iso >= debutCinq() && iso <= jourPlus(debutCinq(), 34) ? null : new Date(x.getFullYear(), x.getMonth(), 1); };
  const lundi = (iso) => jourPlus(iso, -((dateDe(iso).getDay() + 6) % 7));
  const debutCinq = () => jourPlus(lundi(aujourdhuiIso()), -7);
  const STATUTS = { retard: (e) => !fait(e) && e.urgence === 'retard', bientot: (e) => !fait(e) && e.urgence === 'bientot', faites: fait };
  const filtrees = () => d.liste.filter((e) => visible(e) && (!cat || e.type.categorie === cat) && (!statut || STATUTS[statut](e)));
  /** Calendrier : toutes les réalisations connues, pas seulement celles du mois. */
  const pourCalendrier = () => d.liste.filter((e) => (!cat || e.type.categorie === cat) && (!statut || (STATUTS[statut](e) && visible(e))));

  function peindreCote() {
    const ouvertes = d.liste.filter((e) => !fait(e));
    const basculer = (quoi, v) => () => { if (quoi === 'cat') cat = cat === v ? null : v; else statut = statut === v ? null : v; peindreCote(); peindreCentre(); };
    const p = d.reglages;
    const paliers = p ? paliersRappel(p.paliers) : '30, 15 et 3 jours avant';
    const dest = [p?.destGestionnaires === false ? null : 'au gestionnaire', p?.destConducteur === false ? null : 'au conducteur'].filter(Boolean).join(' et ');
    const texte = p?.actif === false || !paliers ? 'Les rappels par e-mail sont désactivés dans les réglages.' : `${paliers}${dest ? `, ${dest}` : ''}.`;
    garderFocus(cote, () => remplir(cote, barreLaterale([
      { titre: 'Types', lignes: CATEGORIES.map(([c, nom, couleur]) => ({ id: c, label: nom, point: couleur, nombre: ouvertes.filter((e) => e.type.categorie === c).length, action: basculer('cat', c) })) },
      { titre: 'Statut', lignes: [['retard', 'En retard'], ['bientot', 'Sous 30 jours'], ['faites', 'Faites ce mois']].map(([s, nom]) => ({ id: s, label: nom, nombre: d.liste.filter((e) => visible(e) && STATUTS[s](e)).length, action: basculer('statut', s) })) },
    ], [cat, statut], { bas: h('div mta bg-w72 r-12 p-12 fn', h('b fw-650', 'Rappels par e-mail'), h('p mut fs-12 m-3-0-6', texte), h('button blu fw-600', { onClick: () => ctx.aller('reglages', { section: 'rappels' }) }, 'Modifier')) })));
  }

  // ---- Centre
  function deplacer(sens) {
    if (vue === 'annee') { annee += sens; peindreCentre(); return; }
    const auj = dateDe(aujourdhuiIso());
    if (mois === null) mois = sens < 0 && dateDe(debutCinq()).getMonth() === auj.getMonth() && dateDe(debutCinq()).getDate() > 1 ? new Date(auj.getFullYear(), auj.getMonth(), 1) : new Date(auj.getFullYear(), auj.getMonth() + sens, 1);
    else mois = new Date(mois.getFullYear(), mois.getMonth() + sens, 1);
    peindreCentre();
  }
  function entete() {
    const x = mois || dateDe(aujourdhuiIso());
    const titre = vue === 'liste' ? 'Toutes les échéances' : vue === 'mois' ? `${majuscule(MOIS[x.getMonth()])} ${x.getFullYear()}` : String(annee);
    const m = vue === 'mois' ? ' mois' : '';
    return h('div h-64 fx ac gap-10 fn',
      h('h1 fs-24 fw-700 ls-n0_03em mra nw', { 'aria-live': 'polite' }, titre),
      segment(VUES, vue, (v) => { vue = v; peindreCentre(); centre.querySelector('.pf-segm [aria-pressed=true]')?.focus(); }, { label: 'Affichage' }),
      vue === 'liste' ? null : h('span cap', h('button ic', { 'aria-label': m ? 'Mois précédent' : 'Précédent', data: { id: 'avant' }, onClick: () => deplacer(-1) }, ico('chevron-gauche', 15, 2.4)),
        h('button p-0-6', { data: { id: 'auj' }, onClick: () => { mois = null; annee = new Date().getFullYear(); peindreCentre(); } }, 'Aujourd’hui'), h('button ic', { 'aria-label': m ? 'Mois suivant' : 'Suivant', data: { id: 'apres' }, onClick: () => deplacer(1) }, ico('chevron-droite', 14, 2.4))),
      h('button go', { disabled: d.lecture, onClick: nouvelle }, 'Ajouter'));
  }
  function peindreCentre() {
    if (!d) return;
    const defile = centre.querySelector('.pf-defile')?.scrollTop ?? 0;
    garderFocus(centre, () => remplir(centre, entete(), !d.liste.length ? vueVide() : vue === 'liste' ? vueListe() : vue === 'mois' ? vueMois() : vueAnnee()));
    const z = centre.querySelector('.pf-defile');
    if (z) z.scrollTop = defile;
  }
  const vueVide = () => h('div f1 fx col ac jc tc p-0-26-40', app('a-ech w-70 h-70 r-21', 'app-echeances'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucune échéance'),
    h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez le contrôle technique, l’assurance ou l’entretien d’un véhicule, ou le permis d’un conducteur. Les rappels partiront tout seuls.'),
    h('div mt-18 fx col gap-9 ac', h('button go h-42 r-21 p-0-20', { disabled: d.lecture, onClick: nouvelle }, 'Ajouter une échéance')));

  function ligne(e) {
    const v = e.vehicule;
    const sous = v ? `${v.plaque}${e.mode === 'km' && !fait(e) ? ` · ${compteur(e)}` : fait(e) ? '' : e.note ? ` · ${minuscule(e.note)}` : e.conducteur ? ` · ${nomCourt(e.conducteur)}` : ''}` : e.note || e.type.nom;
    const j = jourDe(e);
    const date = !j ? '' : fait(e) ? dateCourte(j, { annee: false }) : e.mode === 'km' ? `vers le ${dateCourte(j, { annee: false })}` : dateCourte(j, { jour: true, annee: false });
    const etat = fait(e) ? 'Fait' : enRdv(e) ? `RDV à ${heure(e.rdv.le)}` : delaiEcheance(e).replace(/\sjours?$/, (x) => (e.urgence === 'retard' ? '\u00a0j' : x));
    return h(`button fx ac gap-12 h-51 w100 r-14 p-0-12-0-8 tl fn ${e.id === id ? 'bg-DFEAFB' : 'bgt'}`, { 'aria-current': e.id === id ? 'true' : null, data: { id: e.id }, onClick: () => choisir(e.id) },
      icone(e, 'w-34 h-34 r-11'), h('span f1 mw0', h('b fw-650 db fs-13_5 nw ovh ell', `${titreEcheance(e)}${estimee(e) ? ' (estimée)' : ''} · ${cibleEcheance(e)}`), h('span mut fs-12 db nw ovh ell', sous)), h('span mut w-104 fn', date), h(`b ${ton(e)} w-108 tr fw-600 fn nw`, etat));
  }
  function vueListe() {
    const l = filtrees();
    if (!l.length) return h('p mut p-7-8-2', 'Aucune échéance pour ce filtre.');
    return flechesListe(h('div f1 pr-4 mnh-0 defile', grouper(l).map((g) => [h('h3 fs-12_5 fw-650 c-545B68 p-7-8-2', g.titre), g.lignes.map(ligne)])));
  }

  /** Échéances par jour ; une échéance dépassée avec rendez-vous reste aussi à sa date. */
  function parJour(l) {
    const m = new Map();
    const poser = (iso, e, depasse) => { if (!iso) return; if (!m.has(iso)) m.set(iso, []); m.get(iso).push({ e, depasse }); };
    l.slice().sort(parDate).forEach((e) => { if (enRdv(e) && e.urgence === 'retard' && e.dateEcheance && e.dateEcheance !== jourRdv(e)) poser(e.dateEcheance, e, true); poser(jourDe(e), e, false); });
    return m;
  }
  function pastille({ e, depasse }, simple) {
    const on = e.id === id && !depasse;
    const [, , , plein, clair] = categorie(e);
    const court = estControle(e) ? 'Contrôle' : /^visite/i.test(titreEcheance(e)) ? 'Visite' : titreEcheance(e);
    const texte = on && enRdv(e) ? `${heure(e.rdv.le)} ${estControle(e) ? 'CT' : court}` : court;
    const sous = depasse ? 'Dépassé' : e.vehicule ? e.vehicule.modele : cibleEcheance(e);
    const couleurs = fait(e) ? 'bg-ECEEF2 c-5F626A textde-line-through' : on && enRdv(e) ? 'bg-v15 c-fff sh-v18' : on && e.urgence === 'retard' ? 'bg-v2 c-fff sh-v1' : on ? `${plein} c-fff` : e.mode === 'km' ? 'bg-fff c-4B3FD0 sh-inset-0-0-0-1_5-A79FEF' : clair;
    return h(`button ${CLASSE_PASTILLE} ${simple ? 'h-24 r-8' : 'h-46 lh-1_35'} ${couleurs}`, { data: { id: `${e.id}${depasse ? '-d' : ''}` }, 'aria-current': on ? 'true' : null, 'aria-label': `${titreEcheance(e)}, ${cibleEcheance(e)}${depasse ? ', dépassé' : ''}`, onClick: () => choisir(e.id) },
      simple ? `${texte} ${sous}` : [texte, h('span db fw-500 ovh ell', sous)]);
  }
  function vueMois() {
    const auj = aujourdhuiIso();
    const ref = mois || dateDe(auj);
    const debut = mois ? lundi(isoJour(mois)) : debutCinq();
    const n = mois ? Math.ceil((casesMois(mois.getFullYear(), mois.getMonth()).decalage + casesMois(mois.getFullYear(), mois.getMonth()).nbJours) / 7) : 5;
    const jours = parJour(pourCalendrier());
    const haut = (win.clientHeight - 102) / n - 45;
    const max = Math.max(1, Math.floor((haut + 4) / 28));
    const cases = Array.from({ length: n * 7 }, (_, i) => {
      const iso = jourPlus(debut, i);
      const x = dateDe(iso);
      const autre = x.getMonth() !== ref.getMonth();
      const gris = autre || x.getDay() === 0 || x.getDay() === 6;
      const l = jours.get(iso) || [];
      const simple = l.length > 1 || haut < 46;
      const montres = l.length > max ? l.slice(0, Math.max(0, max - 1)) : l;
      const reste = l.length - montres.length;
      return h('div bdt-1-solid-n09 p-6-5 mw0 fx col gap-6 ovh',
        h('div fx ac gap-2 fn', h(`span w-28 h-28 rond fx ac jc fs-14 ${iso === auj ? 'fw-700 bg-D8152A c-fff' : `fw-500 ${gris ? 'c-6A6D75' : ''}`}`, { 'aria-current': iso === auj ? 'date' : null }, String(x.getDate())), x.getDate() === 1 && autre ? h('span mut fs-12', MOIS[x.getMonth()]) : null),
        l.length ? h(`div fx col ${simple ? 'gap-4' : ''}`, montres.map((y) => pastille(y, simple)), reste ? h(`button ${CLASSE_PASTILLE} h-24 r-8 bg-ECEEF2 c-3B3E45`, { data: { id: `plus-${iso}` }, 'aria-haspopup': 'menu', 'aria-label': `${pluriel(reste, 'autre échéance', 'autres échéances')}, ${dateLongue(iso)}`, onClick: (ev) => menuJour(ev.currentTarget, l) }, `+${nombre(reste)}`) : null) : null);
    });
    return [h('div mut gd gc-m7 h-28 fn', ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'].map((j) => h('span pl-11 fw-600 fs-12', j))), h(`div f1 mnh-0 gd gc-m7 gr-m${n} pb-10`, cases)];
  }
  const menuJour = (ancre, l) => ouvrirMenuListe(ancre, [...new Map(l.map((x) => [x.e.id, x.e])).values()].map((e) => ({ label: `${titreEcheance(e)} · ${cibleEcheance(e)}`, action: () => choisir(e.id) })), { largeur: 290, label: 'Échéances du jour' });

  function vueAnnee() {
    const jours = parJour(pourCalendrier());
    return h('div gd gc-m4 gap-11 acs pb-10 mnh-0 defile annee-echeances', MOIS.map((nom, m) => {
      const { decalage, nbJours } = casesMois(annee, m);
      let total = 0;
      const cellules = Array.from({ length: nbJours }, (_, i) => {
        const iso = isoJour(new Date(annee, m, i + 1));
        const l = jours.get(iso) || [];
        total += l.filter((x) => !x.depasse).length;
        if (!l.length) return h('span h-19 r-7 fs-11 fw-500 fx ac jc c-3B3E45', String(i + 1));
        const premiere = (l.find((x) => x.depasse || x.e.urgence === 'retard') || l.find((x) => !fait(x.e)) || l[0]).e;
        return h(`button h-19 r-7 fs-11 fw-700 fx ac jc ${fait(premiere) ? 'bg-DDE1E8 c-3B3E45' : `${categorie(premiere)[3]} c-fff`}`, { data: { id: `j-${iso}` }, 'aria-label': `${dateLongue(iso)} : ${l.map((x) => `${titreEcheance(x.e)}, ${cibleEcheance(x.e)}`).join(' ; ')}`, onClick: (ev) => { ev.stopPropagation(); if (l.length > 1) menuJour(ev.currentTarget, l); else choisir(premiere.id); } }, String(i + 1));
      });
      const ouvrir = () => { vue = 'mois'; mois = new Date(annee, m, 1); peindreCentre(); };
      return h('div bg-fff sh-carte r-16 p-9-11-7 mw0 mois-annee', { onClick: ouvrir },
        h('div fx ac gap-6 mw0 mb-4', h('button fw-650 f1 fs-13 tl', { onClick: (ev) => { ev.stopPropagation(); ouvrir(); } }, majuscule(nom)), h('div mut fs-11', total ? pluriel(total, 'échéance') : 'Aucune')),
        h('div gd gc-m7 gap-1 tc', ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => h('span mut fs-10', j)), Array.from({ length: decalage }, () => h('span')), cellules));
    }));
  }

  // ---- Panneau de droite
  function choisir(nid) {
    if (id !== nid) { id = nid; detail = null; }
    peindreCentre();
    chargerDetail();
  }
  async function chargerDetail() {
    const e = d.liste.find((x) => x.id === id);
    tour += 1;
    const t = tour;
    if (!e) { detail = null; peindreVide(); return; }
    try {
      const x = await avecSquelette(lireDetail(e), () => { if (t === tour && !detail) remplir(panneau, h('div h-164 fn bg-scene'), h('div p-16-18-18', { 'aria-busy': 'true' }, ligneOs(), ligneOs(), ligneOs())); });
      if (signal.aborted || t !== tour) return;
      detail = x;
      peindreDetail();
    } catch {
      if (!signal.aborted && t === tour && !detail) remplir(panneau, erreurChargement('cette échéance', chargerDetail));
    }
  }
  const peindreVide = () => remplir(panneau, h('div f1 fx ac jc tc p-0-40', h('div mut fs-14', VIDE_DETAIL)));
  function peindreDetail() {
    const e = detail.echeance;
    const [couleur, etat, phrases] = resume(detail);
    const rdv = enRdv(e);
    const ouverte = !fait(e);
    const agir = (quoi) => () => AGIR[quoi](e, { detail });
    const dernier = detail.dernierFait;
    const b = (texte, quoi) => h('button cap jc fw-600', { disabled: d.lecture, onClick: agir(quoi) }, texte);
    const c = e.conducteur;
    const serre = rdv ? ['p-12-18-12', 'gap-10', 'm-2-0-8', 'p-13-16-5'] : ['p-16-18-18', 'gap-14', 'm-2-0-9', 'p-12-15-4'];
    const defile = panneau.querySelector('.pf-defile')?.scrollTop ?? 0;
    garderFocus(panneau, () => remplir(panneau,
      h('div rel h-164 fn bg-scene', e.vehicule ? dessinVehicule(e.vehicule, 'abs x-30 bt-8 w-272') : h('div abs in0 fx ac jc', grandAvatar(c, 'w-96 h-96 fs-34'))),
      h(`div ${serre[0]} f1 mnh-0 fx col ${serre[1]} defile`,
        h('div fn', h(`span ${couleur} fw-650`, etat), h(`h2 fs-22 fw-700 ls-n0_025em ${serre[2]}`, `${titreEcheance(e)}${estimee(e) ? ' (estimée)' : ''}`),
          e.vehicule ? h('div fx ac gap-9 mw0', plaque(e.vehicule, 25), h('span mw0 nw ovh ell', [e.vehicule.modele, c ? nomCourt(c) : null].filter(Boolean).join(' · '))) : h('div fx ac gap-9', nomComplet(c))),
        phrases.length ? h(`p c-3B3E45 fn ${rdv ? 'lh-1_45' : ''}`, phrases.join(' ')) : null,
        ouverte ? h('div fx col gap-8 mw0 fn', rdv
          ? [h('button go h-42 r-21 fs-14', { disabled: d.lecture, onClick: agir('fait') }, 'Marquer comme fait'), h('div gd gc-1_25fr-1fr gap-8', b('Modifier le RDV', 'rdv'), b('Reporter', 'reporter'))]
          : [h('button go h-42 r-21 fs-14', { disabled: d.lecture, onClick: agir('rdv') }, 'Prendre rendez-vous'), h('div gd gc-m2 gap-8', b('Marquer fait', 'fait'), b('Reporter', 'reporter'))]) : null,
        carteRappels(e, serre[3]), carteHistorique(),
        dernier && (rdv || !detail.doc) ? h('div bg-fff r-18 sh-carte p-4-16 fn', h('div fx ac gap-9 h-38', `${nomDernier(e)}${dernier.resultat ? `, ${RESULTATS[dernier.resultat]}` : ''}`, h('b mla fw-600 nw', dateCourte(dernier.faitLe)))) : null,
        h('div mta fx col gap-8 fn vide-cache', ouverte ? h('button red fw-600 h-28', { disabled: d.lecture, onClick: () => annulerUneEcheance(e, { apres: () => { id = null; detail = null; } }) }, 'Annuler l’échéance') : null,
          detail.doc && !rdv ? h('button cap r-14 h-44 p-0-14-0-8 gap-10 fw-550', { onClick: () => ouvrirDocument(detail.doc, cibleDoc(e)) }, badgeFichier(detail.doc.mime), h('span nw ovh ell', detail.doc.nomAffiche), h('span mla fx', ico('chevron-droite', 14, 2.4)))
            : ouverte && !detail.doc ? h('button cap r-14 h-44 p-0-14 gap-10 fw-550', { disabled: d.lecture, onClick: () => joindre(e) }, 'Joindre un justificatif', h('span mla fx', ico('chevron-droite', 14, 2.4))) : null))));
    const z = panneau.querySelector('.pf-defile');
    if (z) z.scrollTop = defile;
  }
  function carteRappels(e, marge) {
    let l = detail.rappels || [];
    if (!l.length || fait(e)) return null;
    const rdv = enRdv(e);
    const paliers = l.filter((r) => /^j\d/.test(r.palier));
    const tous = paliers.every((r) => r.etat === 'envoye');
    // Avec un rendez-vous : le dernier rappel parti, la veille et la relance suspendue (092). Sinon les délais réglés (003).
    if (rdv) l = [paliers.filter((r) => r.etat === 'envoye').pop(), l.find((r) => r.palier === 'veille'), l.find((r) => r.palier === 'relance')].filter(Boolean);
    else if (tous) l = paliers;
    if (!l.length) return null;
    const vue1 = (r) => {
      if (r.palier === 'relance') return ['bg-8B93A1', 'Relance du lundi', h('b mut mla fw-600 nw', r.etat === 'suspendu' ? 'suspendue' : r.etat === 'actif' ? 'chaque lundi' : 'désactivée')];
      if (r.palier === 'veille') return [r.etat === 'envoye' ? 'bg-2FB457' : 'bg-0A62E6', r.libelle, h('b mla fw-600 nw', `${dateCourte(r.date)} à ${heure(`2000-01-01 ${d.reglages?.heureEnvoi || '07:30'}`)}`)];
      return [r.etat === 'envoye' ? 'bg-2FB457' : 'bg-8B93A1', r.libelle, h('b mla fw-600 nw', dateCourte(r.date))];
    };
    const titre = tous && !rdv ? 'Rappels envoyés' : 'Rappels';
    return h(`div bg-fff r-18 sh-carte ${marge} fn`, rdv ? h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre)) : h('h3 fs-13_5 fw-650', titre),
      l.map((r, i) => { const [p, nom, droite] = vue1(r); return [i ? hr() : null, h('div fx ac gap-9 h-38', h(`span w-9 h-9 rond ${p} fn`), nom, droite)]; }));
  }
  function carteHistorique() {
    const l = evenements(detail);
    return l.length ? h('div bg-fff r-18 sh-carte p-12-15-4 fn', h('h3 fs-13_5 fw-650', 'Historique'), l.map(([nom, motif, date], i) => [i ? hr() : null, h('div fx ac gap-9 mnh-38 p-6-0', h('span f1 mw0', nom, motif ? h('span db mut fs-12', motif) : null), h('b fw-600 nw', date))])) : null;
  }

  // ---- Chargement
  async function charger() {
    try {
      const x = await avecSquelette(lireTout(), () => { if (!d) remplir(centre, h('div h-64 fn'), h('div f1', { 'aria-busy': 'true' }, Array.from({ length: 7 }, () => ligneOs()))); });
      if (signal.aborted) return;
      d = x;
      if (id && !d.liste.some((e) => e.id === id)) { id = null; detail = null; }
      if (!id) id = grouper(filtrees())[0]?.lignes[0]?.id ?? null;
      montrerBut();
      peindreCote();
      peindreCentre();
      chargerDetail();
      agirBut();
    } catch {
      if (!signal.aborted && !d) {
        remplir(centre, erreurChargement('les échéances', charger));
        remplir(cote, barreLaterale([{ titre: 'Types', lignes: CATEGORIES.map(([c, nom, couleur]) => ({ id: c, label: nom, point: couleur, nombre: null, action: () => {} })) }], null));
        peindreVide();
      }
    }
  }
  /** Montre le mois de l'échéance demandée par un autre écran. */
  function montrerBut() {
    if (!but.id || vue !== 'mois') return;
    const e = d.liste.find((x) => x.id === but.id);
    if (e && jourDe(e)) ouvrirJour(jourDe(e));
  }
  function agirBut() {
    const o = but;
    but = {};
    if (o.nouveau) { ouvrirNouvelleEcheance({ preCible: o.preCible || null, apres: (nid) => { if (nid) id = nid; } }); return; }
    const e = o.action && d.liste.find((x) => x.id === o.id);
    if (e && !fait(e)) AGIR[o.action]?.(e);
  }
  charger();
  suivre(['echeances', 'vehicules', 'conducteurs', 'rappels', 'abonnement'], charger, signal);
  let attente = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => { if (vue === 'mois') peindreCentre(); }); }, { signal });
  return {
    ouvrir(o) {
      but = o;
      if (!d) { if (o.id) id = o.id; return; }
      if (o.id) {
        cat = null; statut = null;
        if (id !== o.id) { id = o.id; detail = null; }
        montrerBut();
        peindreCote();
        peindreCentre();
        chargerDetail();
      }
      agirBut();
    },
  };
}

// ------------------------------------------------------------------ Téléphone

export function renderEcheancesMobile(page, ctx) {
  if (ctx.options.id) { pageDetail(page, ctx, ctx.options.id, ctx.options.action); return; }
  pageEcheances(page, ctx);
}

/** Balayage horizontal : sens -1 ou 1. */
function balayer(noeud, action) {
  let x = 0;
  let y = 0;
  noeud.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  noeud.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x; const dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) action(dx < 0 ? 1 : -1); }, { passive: true });
  return noeud;
}

let vueMobile = 'semaine';

/** Semaine (008), Liste (096), Mois (097) et liste vide (098). */
function pageEcheances(page, ctx) {
  let d = null;
  let ancre = aujourdhuiIso();
  let jour = null; // jour choisi
  const haut = h('div');
  const corps = h('div fx col gap-14');
  const nouvelle = () => ouvrirNouvelleEcheance();
  const lundi = (iso) => jourPlus(iso, -((dateDe(iso).getDay() + 6) % 7));
  const plus = () => { const b = boutonRond('plus', 'Ajouter une échéance', nouvelle, { taille: 20, trait: 2.5, noir: true }); b.disabled = Boolean(d?.lecture); return b; };
  const titreMois = () => `${majuscule(MOIS[dateDe(ancre).getMonth()])} ${dateDe(ancre).getFullYear()}`;
  const choisirMois = () => {
    const x = dateDe(aujourdhuiIso());
    const options = Array.from({ length: 13 }, (_, i) => { const m = new Date(x.getFullYear(), x.getMonth() + i, 1); return [isoJour(m), `${majuscule(MOIS[m.getMonth()])} ${m.getFullYear()}`]; });
    ouvrirChoixBas('Mois', options, `${ancre.slice(0, 7)}-01`, (v) => { ancre = v.slice(0, 7) === aujourdhuiIso().slice(0, 7) ? aujourdhuiIso() : v; jour = null; peindre(); });
  };

  /** Ligne d'une échéance. genre : liste, semaine ou jour. */
  function ligne(e, genre) {
    const j = jourDe(e);
    const v = e.vehicule;
    const permis = !v && e.note && /permis/i.test(e.note) ? minuscule(e.note) : null;
    let sous = v ? nomVehicule(v) : [cibleEcheance(e), permis].filter(Boolean).join(', ');
    if (genre === 'semaine' && enRdv(e)) sous = `${v ? v.modele : cibleEcheance(e)}, ${heure(e.rdv.le)}${e.rdv.lieu ? ` ${e.rdv.lieu}` : ''}`;
    if (genre === 'jour' && v && e.conducteur) sous = `${sous} · ${nomCourt(e.conducteur)}`;
    const proche = j && j <= jourPlus(aujourdhuiIso(), 7);
    const jourCourt = () => { const x = dateDe(j); return `${JOURS_COURTS[x.getDay()]} ${x.getDate()}`; };
    let droite = !j ? delaiEcheance(e, { court: true }) : proche && !fait(e) ? jourCourt() : dateCourte(j, { annee: false });
    if (e.urgence === 'retard' && !fait(e) && !enRdv(e)) droite = e.mode === 'km' ? km(-e.kmRestants) : pluriel(-e.jours, 'jour');
    else if (genre !== 'semaine' && enRdv(e)) droite = proche || genre === 'jour' ? `RDV ${heure(e.rdv.le)}` : droite;
    else if (genre === 'jour' && !fait(e)) droite = delaiEcheance(e, { court: true });
    const couleur = fait(e) ? 'grn' : e.urgence === 'retard' && !enRdv(e) ? 'red' : enRdv(e) ? (genre === 'semaine' ? 'mut' : 'blu') : proche ? 'amb' : 'mut';
    return lignePage({ gauche: icone(e, genre === 'semaine' ? '' : 'w-38 h-38 r-12'), titre: `${titreEcheance(e)}${estimee(e) ? ' estimée' : ''}`, sous, droite: h(`b ${couleur} fw-650 fs-13 nw`, droite), onClick: () => ctx.pousser((p, c) => pageDetail(p, c, e.id)) });
  }
  const bloc = (titre, l, genre) => (l.length ? h('div fn', titreSection(titre), cartePage(`p-2-16 ${genre === 'semaine' ? 'bg-w93' : ''}`, l.map((e) => ligne(e, genre)), 'ml-50')) : null);
  const rien = (titre, texte) => h('div fn', titreSection(titre), h('div wd r-26 bg-w95 p-18', h('p c-3B3E45', texte)));
  function groupes(genre) {
    const g = grouper(d.liste.filter(visible));
    const de = (...cles) => g.filter((x) => cles.some((c) => x.cle.startsWith(c))).flatMap((x) => x.lignes);
    return [bloc('En retard', de('0'), genre), bloc('Cette semaine', de('1'), genre), bloc('Ensuite', de('2', '3', '4'), genre), bloc('Faites ce mois', de('9'), genre)];
  }
  const duJour = (iso) => d.liste.filter((e) => jourDe(e) === iso).sort(parDate);
  const titreJour = (iso) => majuscule(dateLongue(iso, { annee: dateDe(iso).getFullYear() !== new Date().getFullYear() }));
  const couleurJour = (l) => { const e = l.find((x) => !fait(x) && x.urgence === 'retard') || l.find((x) => !fait(x)) || l[0]; return !e ? 'bgt' : enRdv(e) && e.urgence === 'retard' ? 'bg-0A62E6' : categorie(e)[3]; };

  function semaine() {
    const debut = lundi(ancre);
    const courante = debut === lundi(aujourdhuiIso());
    const jours = Array.from({ length: 7 }, (_, i) => jourPlus(debut, i));
    const bande = balayer(h('div wd r-26 flexdi-row p-8-6 fn', { role: 'group', 'aria-label': 'Semaine' }, jours.map((iso) => {
      const x = dateDe(iso);
      const l = duJour(iso);
      const auj = iso === aujourdhuiIso();
      return h(`button f1 h-62 r-18 fx col ac jc gap-3 ${iso === jour ? 'bg-16171A c-fff' : auj ? 'bg-v2 c-fff' : ''}`, { data: { id: iso }, 'aria-label': `${dateLongue(iso)}${l.length ? `, ${pluriel(l.length, 'échéance')}` : ''}`, 'aria-pressed': String(iso === jour), onClick: () => { jour = jour === iso ? null : iso; peindre(); } },
        h('span fs-12 fw-500', JOURS_COURTS[x.getDay()]), h('b fs-18 fw-650', String(x.getDate())), h(`i w-5 h-5 rond ${auj && iso !== jour && l.some((e) => !fait(e)) ? 'bg-fff' : couleurJour(l.filter((e) => !fait(e)))}`));
    })), (sens) => { ancre = jourPlus(debut, sens * 7); jour = null; peindre(); });
    if (jour) { const l = duJour(jour); return [bande, l.length ? bloc(titreJour(jour), l, 'jour') : rien(titreJour(jour), 'Rien de prévu ce jour-là.')]; }
    if (courante) return [bande, ...groupes('semaine')];
    const l = jours.filter((iso) => duJour(iso).length);
    return [bande, ...(l.length ? l.map((iso) => bloc(titreJour(iso), duJour(iso), 'jour')) : [h('div wd r-26 bg-w95 p-18 fn', h('p c-3B3E45', 'Rien de prévu cette semaine.'))])];
  }
  function moisVue() {
    const x = dateDe(ancre);
    const a = x.getFullYear();
    const m = x.getMonth();
    const { decalage, nbJours } = casesMois(a, m);
    const auj = aujourdhuiIso();
    const tous = Array.from({ length: nbJours }, (_, i) => isoJour(new Date(a, m, i + 1)));
    if (!jour || jour.slice(0, 7) !== ancre.slice(0, 7)) jour = tous.find((iso) => duJour(iso).some((e) => !fait(e) && e.urgence === 'retard')) || (auj.slice(0, 7) === ancre.slice(0, 7) ? auj : tous.find((iso) => duJour(iso).length) || tous[0]);
    const carte = balayer(h('div wd r-26 bg-w95 fn p-14-12-10', { role: 'group', 'aria-label': titreMois() }, h('div gd gc-m7 gap-3 tc', ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => h('span mut fs-12_5', j)), Array.from({ length: decalage }, () => h('span')), tous.map((iso, i) => {
      const l = duJour(iso);
      return h(`button h-41 r-14 fs-16 fx col ac jc gap-2 ${iso === jour ? 'bg-16171A c-fff fw-650' : iso === auj ? 'c-D8152A fw-700' : 'fw-500'}`, { data: { id: iso }, 'aria-label': `${dateLongue(iso)}${l.length ? `, ${pluriel(l.length, 'échéance')}` : ''}`, 'aria-pressed': String(iso === jour), onClick: () => { jour = iso; peindre(); } }, String(i + 1), h(`i w-5 h-5 rond ${couleurJour(l)}`));
    }))), (sens) => { const y = new Date(a, m + sens, 1); ancre = isoJour(y).slice(0, 7) === auj.slice(0, 7) ? auj : isoJour(y); jour = null; peindre(); });
    const l = duJour(jour);
    return [carte, l.length ? bloc(titreJour(jour), l, 'jour') : rien(titreJour(jour), 'Rien de prévu ce jour-là.')];
  }
  function peindre() {
    const plein = d.liste.length > 0;
    page.classList.toggle('pf-gap-12', plein && vueMobile !== 'semaine');
    corps.classList.toggle('pf-gap-12', plein && vueMobile !== 'semaine');
    corps.classList.toggle('pf-gap-14', !plein || vueMobile === 'semaine');
    const ouvertes = d.liste.filter((e) => !fait(e)).length;
    remplir(haut, titrePage('Échéances', !plein ? 'Aucune échéance' : vueMobile === 'liste' ? pluriel(ouvertes, 'échéance') : h('button b0 fw-500 c-24344C', { 'aria-haspopup': 'dialog', onClick: choisirMois }, titreMois()), plus()));
    const seg = h('div fn', choix([['liste', 'Liste'], ['semaine', 'Semaine'], ['mois', 'Mois']], plein ? vueMobile : 'liste', (v) => { vueMobile = v; ancre = aujourdhuiIso(); jour = null; peindre(); corps.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }, { label: 'Affichage', ...CHOIX_M(3) }));
    garderFocus(corps, () => remplir(corps, seg, !plein
      ? h('div wd r-26 p-4-18 bg-w95 fn', h('div fx col ac jc tc p-36-10-28', app('a-ech w-70 h-70 r-21', 'app-echeances'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucune échéance'), h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez le contrôle technique, l’assurance ou l’entretien d’un véhicule, ou le permis d’un conducteur.')),
        h(`button go ${GROS} mb-16`, { disabled: d.lecture, onClick: nouvelle }, 'Ajouter une échéance'))
      : vueMobile === 'liste' ? groupes('liste') : vueMobile === 'semaine' ? semaine() : moisVue()));
  }
  async function charger() {
    try {
      const x = await avecSquelette(lireTout(), () => { if (!d) remplir(corps, carteOs(6)); });
      if (ctx.signal.aborted) return;
      d = x;
      peindre();
      if (ctx.options.nouveau) { ctx.options.nouveau = false; ouvrirNouvelleEcheance({ preCible: ctx.options.preCible || null }); }
    } catch {
      if (!ctx.signal.aborted && !d) remplir(corps, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('les échéances', charger, '')));
    }
  }
  remplir(haut, titrePage('Échéances', '\u00a0', plus()));
  page.append(haut, corps);
  charger();
  suivre(['echeances', 'vehicules', 'conducteurs', 'abonnement'], charger, ctx.signal);
}

/** Détail d'une échéance (099). */
function pageDetail(page, ctx, id, action = null) {
  let d = null;
  let f = null;
  const zone = h('div fx col gap-14');
  const carte = (lignes) => { const l = lignes.filter(Boolean); return l.length ? h('div wd r-26 p-4-18 bg-w95 fn', l.map((x, i) => [i ? hr() : null, x])) : null; };
  const info = (titre, sous, valeur, onClick = null, haut = 'mnh-46') => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 ${haut}`, { onClick }, h('span f1 mw0', titre, sous ? h('span mut db fs-13', sous) : null), h('b fw-600 nw tr', valeur), onClick ? h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)) : null);
  function peindre() {
    const e = f.echeance;
    const [couleur, etat, phrases] = resume(f, true);
    const rdv = enRdv(e);
    const ouverte = !fait(e);
    const c = e.conducteur;
    const agir = (quoi) => () => AGIR[quoi](e, { detail: f });
    const bouton = (texte, quoi) => h('button b h-48 r-24', { disabled: d.lecture, onClick: agir(quoi) }, texte);
    const paliers = (f.rappels || []).filter((r) => /^j\d/.test(r.palier));
    const relance = (f.rappels || []).find((r) => r.palier === 'relance');
    const veille = (f.rappels || []).find((r) => r.palier === 'veille');
    const dernier = f.dernierFait;
    const voirDoc = f.doc ? () => ouvrirDocument(f.doc, cibleDoc(e)) : null;
    const reglage = paliersRappel(paliers.map((r) => Number(r.palier.slice(1))));
    remplir(zone,
      h('div wd r-26 bg-w95 fn p-18', h(`span ${couleur} fw-650 fs-14`, etat), h('h2 fs-26 fw-700 ls-n0_03em m-2-0-10', `${titreEcheance(e)}${estimee(e) ? ' estimée' : ''}`),
        e.vehicule ? h('div fx ac gap-10 mw0', plaque(e.vehicule, 28), h('span mw0 nw ovh ell', [e.vehicule.modele, c ? nomCourt(c) : null].filter(Boolean).join(' · '))) : h('div fx ac gap-10 mw0', avatar(c, 'w-28 h-28 fs-11'), h('span', nomComplet(c))),
        phrases.length ? h(`p c-3B3E45 lh-1_45 ${ouverte ? 'm-12-0-14' : 'mt-12'}`, phrases.join(' ')) : h('div h-14'),
        ouverte ? [h(`button go ${GROS}`, { disabled: d.lecture, onClick: agir(rdv ? 'fait' : 'rdv') }, rdv ? 'Marquer comme fait' : 'Prendre rendez-vous'),
          h('div gd gc-m2 gap-10 mt-10', rdv ? bouton('Modifier le RDV', 'rdv') : bouton('Marquer fait', 'fait'), bouton('Reporter', 'reporter'))] : null),
      carte([
        ouverte && paliers.length ? info('Rappels envoyés', reglage, nombre(paliers.filter((r) => r.etat === 'envoye').length)) : null,
        ouverte && veille ? info(veille.libelle, null, dateCourte(veille.date)) : null,
        ouverte && relance ? info('Relance', null, relance.etat === 'suspendu' ? 'suspendue' : relance.etat === 'actif' ? 'chaque lundi' : 'désactivée') : null,
        dernier ? info(nomDernier(e), [dernier.resultat ? majuscule(RESULTATS[dernier.resultat]) : null, dernier.lieu].filter(Boolean).join(' · ') || null, dateCourte(dernier.faitLe), voirDoc) : null,
        ...evenements(f).map(([nom, motif, date]) => info(nom, motif, date)),
      ]),
      f.doc ? carte([info(f.doc.nomAffiche, null, badgeFichier(f.doc.mime), voirDoc, 'mnh-54')]) : ouverte ? carte([h('button w100 tl fx ac gap-10 mnh-54', { disabled: d.lecture, onClick: () => joindre(e) }, h('span f1 mw0', 'Joindre un justificatif'), h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)))]) : null,
      ouverte ? h('button red fw-600 h-44 fn', { disabled: d.lecture, onClick: () => annulerUneEcheance(e, { apres: () => ctx.retour() }) }, 'Annuler l’échéance') : null);
  }
  async function charger() {
    try {
      const x = await avecSquelette((async () => { const t = await lireTout(); const e = t.liste.find((y) => y.id === id); return [t, e ? await lireDetail(e) : null]; })(), () => { if (!f) remplir(zone, carteOs(4)); });
      if (ctx.signal.aborted) return;
      if (!x[1]) { if (!f) remplir(zone, h('div wd r-26 bg-w95 p-18 fn', h('p c-3B3E45', 'Échéance introuvable.'))); return; }
      [d, f] = x;
      peindre();
      if (action && !fait(f.echeance)) { const a = action; action = null; AGIR[a]?.(f.echeance, { detail: f }); }
    } catch {
      if (!ctx.signal.aborted && !f) remplir(zone, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('cette échéance', charger, '')));
    }
  }
  page.append(tetePage('Échéance', null, () => ctx.retour()), zone);
  charger();
  suivre(['echeances', 'vehicules', 'conducteurs', 'abonnement'], charger, ctx.signal);
}
