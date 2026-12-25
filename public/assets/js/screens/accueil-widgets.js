// Widgets de l'accueil : grille du bureau (001, 232) et widgets du téléphone (006, 239, 240).
import { relancerSaisies } from '../api.js';
import { entreeWidgets } from '../animations.js';
import { donnees, signaler, suivre } from '../donnees.js';
import {
  JOURS, JOURS_COURTS, MOIS, NBSP, anneau, avatar, avecSquelette, dateCourte, dateDe, euroKm, euros, h, heure, hr, ico, ilYa, km, majuscule, moisCourt, nombre, occuper, os, pluriel, point, remplir, toast,
} from '../ui.js';
import { ouvrirDetail } from './details.js';

const VIDE = 'fs-18 fw-650 ls-n0_02em';
const mois = (ym) => MOIS[Number(String(ym).slice(5, 7)) - 1] || '';
const moisC = (ym) => moisCourt(new Date(2026, Number(String(ym).slice(5, 7)) - 1, 1));
const variation = (n) => (n === null || n === undefined ? null : `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}${NBSP}%`);
const minuscule = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
const CATEGORIES = { voyant: 'voyant', carrosserie: 'carrosserie', pneus: 'pneus', mecanique: 'mécanique', autre: 'autre' };
/** « Total Énergies, Pantin » → « Total Énergies ». */
const enseigne = (f) => (f ? f.split(',')[0].trim() : 'Facture');

/** Relance par e-mail un conducteur sans relevé, puis met à jour les écrans ouverts. */
export async function relancerConducteur(bouton, conducteurId, nom) {
  await occuper(bouton, async () => {
    try {
      await relancerSaisies({ conducteurId });
      toast('info', `${nom} est prévenu`, 'par e-mail');
      signaler('activite');
    } catch (err) {
      toast('erreur', err?.message || 'Relance impossible.');
    }
  });
}

/** Titre, détail et heure d'une saisie de conducteur. */
export function texteActivite(i) {
  const prenom = i.personne?.prenom || 'Conducteur';
  const ou = i.modele || i.vehicule || '';
  switch (i.type) {
    case 'facture': return [`${prenom} a envoyé une facture`, [enseigne(i.fournisseur), i.montantCentimes !== null ? euros(i.montantCentimes) : null].filter(Boolean).join(', ')];
    case 'anomalie': return [`${prenom} signale une anomalie`, [ou, minuscule(i.description)].filter(Boolean).join(', ')];
    case 'anomalie_reglee': return ['Anomalie réglée', [ou, minuscule(i.description)].filter(Boolean).join(', ')];
    case 'plein': return [`${prenom} a ajouté un plein`, `${ou}, ${nombre(Math.round(i.litres || 0))}${NBSP}L pour ${euros(i.montantCentimes)}`];
    default: return [`${prenom} a saisi son kilométrage`, `${ou}, ${km(i.km)}`];
  }
}

const barres = (six, haut, classe) => six.map((m) => {
  const n = h(`span ${classe} ${m.courant ? 'bg-barre' : ''}`);
  n.style.setProperty('height', `${Math.max(m.totalCentimes > 0 ? 4 : 2, Math.round((m.pct / 100) * haut))}px`);
  return n;
});

/** Pastille de date d'un rendez-vous : jour de la semaine ce mois-ci, sinon le mois. */
const FONDS_RDV = { pneus: 'bg-DDF2F6 c-0B6479', entretien: 'bg-E6E3FC c-4236B8', permis: 'bg-DDF3E3 c-1B7036', controle_technique: 'bg-FCE9EA c-C31522', assurance: 'bg-FFF1D8 c-8F5200' };
function jourRdv(r) {
  const d = dateDe(r.rdvLe);
  const auj = new Date();
  return h(`span w-40 h-40 r-12 fn ${FONDS_RDV[r.categorie] || 'bg-EDEFF4 c-3B3E45'} fx col ac jc lh-1_1 fw-700 fs-15`,
    h('span fs-10_5 fw-600', d.getMonth() === auj.getMonth() ? JOURS_COURTS[d.getDay()] : moisCourt(d)), String(d.getDate()));
}

/** Construit les widgets du bureau. debut : espace encore presque vide (232). */
function widgetsBureau(data, actions) {
  const w = data.widgets;
  const debut = w.cout.vide && w.activite.items.length === 0;
  const { detail, aller } = actions;
  const petit = debut ? 'p-15-17' : '';
  const carte = (cle, classes, titre, ...enfants) => h(`button wd ${classes}`, { 'aria-label': titre, data: { widget: cle }, onClick: (e) => detail(cle, e.currentTarget) }, enfants);
  const vide = (cle, classes, couleur, titre, phrase, sous = null, bouton = null) => h(`${bouton ? 'div' : 'button'} wd p-15-17 ${classes}`, { data: { widget: cle }, onClick: bouton ? null : (e) => detail(cle, e.currentTarget) },
    h(`span wt ${couleur}`, titre), h(`span ${VIDE} ${sous ? 'mt-10 lh-1_2' : 'mta lh-1_15'}`, phrase), sous ? h('span db mut mt-5 lh-1_4', sous) : null, bouton ? h('div mta', bouton) : null);

  const f = w.flotte;
  const c = w.conducteurs;
  const flotte = debut
    ? carte('flotte', petit, 'Flotte', h('span wt blu', 'Flotte'), h('span grand mt-8 fs-44', nombre(f.total)), h('span db mut', f.total > 1 ? 'véhicules' : 'véhicule'),
      h('span db mta fw-600', f.enService ? [point('#2FB457'), ` ${f.enService} en service`] : `${f.libre} ${f.libre > 1 ? 'libres' : 'libre'}`))
    : carte('flotte', '', 'Flotte', h('span wt blu', 'Flotte'),
      h('span rel db m-2-auto-0 w-84 h-84', anneau([[f.enService, '#2FB457'], [f.enAtelier, '#F09A0A'], [f.libre, '#8B93A1']], 84, 'tf-v1'), h('span grand abs in0 fx ac jc fs-32', nombre(f.total))),
      h('span mta fs-12 lh-1_35 fw-500 tc', `${f.enService} en service`, h('br'), h('span mut', [f.enAtelier ? `${f.enAtelier} en atelier` : null, f.libre ? `${f.libre} ${f.libre > 1 ? 'libres' : 'libre'}` : null].filter(Boolean).join(' · ') || NBSP)));

  const actifs = c.actifs > 1 ? 'actifs' : 'actif';
  const conducteurs = debut
    ? h(`div wd ${petit}`, { data: { widget: 'conducteurs' } }, h('span wt', 'Conducteurs'), h('span grand mt-8 fs-44', nombre(c.actifs)), h('div mut', actifs),
      h('div mta fx jb ac', h('span fx', c.avatars.slice(0, 2).map((a, i) => avatar(a, `w-32 h-32 fs-11 ${i ? 'ml-n8' : ''}`))), h('button soft', { onClick: () => aller('conducteurs', { nouveau: true }) }, 'Ajouter')))
    : carte('conducteurs', '', 'Conducteurs', h('span wt c-4B3FD0', 'Conducteurs'), h('span mt-12', h('span grand', nombre(c.actifs)), h('span mut', NBSP, actifs)),
      h('span fx mta', c.avatars.slice(0, 4).map((a, i) => avatar(a, `w-32 h-32 fs-11_5 ${i ? 'ml-n8' : ''}`)),
        c.autres + Math.max(0, c.avatars.length - 4) > 0 ? h('span avatar bg-E0E3EA c-3A3C42 w-32 h-32 fs-11_5 ml-n8', `+${c.autres + Math.max(0, c.avatars.length - 4)}`) : null),
      h('span mt-9 fs-12 fw-500', c.enConge ? `${c.enConge} en congé` : c.sansVehicule ? `${c.sansVehicule} sans véhicule` : 'Tous ont un véhicule'));

  const $ = w.cout;
  const top = $.topVehicules[0];
  const cout = $.vide
    ? vide('cout', 'gcol-span-2', 'grn', `Coût réel · ${mois($.mois)}`, 'Aucune dépense ce mois-ci', 'Photographiez une facture : elle est lue automatiquement et le coût au km se calcule tout seul.', h('button soft', { onClick: () => aller('couts', { vue: 'factures', nouveau: true }) }, 'Ajouter une facture'))
    : carte('cout', 'gcol-span-2', 'Coût réel', h('span wt grn', `Coût réel · ${mois($.mois)}`),
      h('span fx jb mt-8',
        h('span', h('span grand db', euros($.totalCentimes, false)), h('span db mt-7', $.coutKmMoyenCentimes !== null ? `${euroKm($.coutKmMoyenCentimes)} ` : null, variation($.variationPct) ? h(`b ${$.variationPct > 0 ? 'amb' : 'grn'} fw-650`, variation($.variationPct)) : null)),
        top ? h('span mut fs-12 tr lh-1_6', 'Le plus cher', h('br'), h('b c-16171A fs-13', `${top.nom} · ${euroKm(top.coutKmCentimes)}`)) : null),
      h('span fx ae gap-9 mta', barres($.sixMois, 38, 'db r-8 bg-C9D3E0 mb-4').map((b, i) => h(`span f1 tc fs-11 ${$.sixMois[i].courant ? 'fw-650' : 'c-5A5C63'}`, b, moisC($.sixMois[i].mois)))));

  const r = w.rendezVous;
  const auj = new Date();
  const rdv = !r.items.length
    ? vide('rendez_vous', 'gcol-span-2', 'red', 'Rendez-vous pris', 'Aucun rendez-vous pris', 'Les rendez-vous enregistrés sur une échéance apparaissent ici.')
    : carte('rendez_vous', 'gcol-span-2 flexdi-row gap-18', 'Rendez-vous pris',
      h('span w-92 fx col fn', h('span wt red', majuscule(JOURS[auj.getDay()])), h('span fs-62 lh-1 fw-300 ls-n0_05em mt-4', String(auj.getDate())), h('span mut mta fs-12', `${r.dans3Semaines} rendez-vous sous 3 semaines`)),
      h('span f1 mw0 fx col jb', r.items.map((i) => h('span fx gap-11 ac', jourRdv(i),
        h('span mw0', h('b fw-650 db nw ovh ell', `${i.titre} · ${i.cibleCourte || i.cible}`), h('span db mut fs-12 nw ovh ell', [heure(i.rdvLe), i.lieu].filter(Boolean).join(', ')))))));

  const k = w.kilometres;
  const kilometres = k.vide
    ? carte('kilometres', 'ink p-15-17', 'Kilomètres', h('span wt', `Kilomètres · ${moisC(k.mois)}`), h('span fs-18 fw-650 mt-10 lh-1_2', 'Pas encore de relevé'), h('span c-C5C8CF mt-6 fs-12_5', 'Saisis par les conducteurs.'))
    : carte('kilometres', 'ink', 'Kilomètres', h('span wt', 'Kilomètres'), ico('compteur-widget', null, null, 'w-142 m-4-0-0'), h('span fx jb abl mta', h('span grand fs-25', nombre(k.totalKm)), variation(k.variationPct) ? h('b c-6FE093 fs-12', variation(k.variationPct)) : null));

  const x = w.factures;
  const factures = !x.aVerifier
    ? vide('factures', '', 'amb', 'Factures à vérifier', 'Rien à vérifier')
    : carte('factures', '', 'Factures à vérifier', h('span wt amb', 'Factures'), h('span grand mt-12', nombre(x.aVerifier)), h('span mut mt-3', 'à vérifier'),
      x.derniere ? h('span mta mw0', h('b fw-650 db nw ovh ell', [x.derniere.fournisseur ? enseigne(x.derniere.fournisseur).split(' ')[0] : 'Facture', x.derniere.montantCentimes !== null ? euros(x.derniere.montantCentimes) : null].filter(Boolean).join(' · ')),
        h('span db mut fs-12 nw ovh ell', [x.derniere.creePar, depuis(x.derniere.creeLe)].filter(Boolean).join(', '))) : null);

  const a = w.activite.items;
  const activite = !a.length
    ? vide('activite', 'gcol-span-2', 'blu', 'Activité des conducteurs', 'Les saisies de vos conducteurs arriveront ici', 'Kilométrage, pleins, factures et anomalies, depuis leur téléphone.', h('button soft', { onClick: () => aller('reglages', { section: 'application' }) }, 'Inviter les conducteurs'))
    : h('div wd gcol-span-2 grow-span-2 p-16-18-8', { data: { widget: 'activite' }, onClick: (e) => detail('activite', e.currentTarget) },
      h('span fx jb', h('span wt', 'Activité des conducteurs'), h('button blu fw-600 fs-12_5', { onClick: (e) => { e.stopPropagation(); aller('accueil', { vue: 'activite' }); } }, 'Tout voir')),
      h('div f1 fx col justif-space-around mt-6', a.slice(0, 5).map((i, n) => {
        const [titre, sous] = texteActivite(i);
        return [n ? hr('ml-48') : null, h('div fx gap-12 ac', avatar(i.personne), h('span f1 mw0', h('b fw-650 db nw ovh ell', titre), h('span db mut fs-12 nw ovh ell', sous)), h('span mut fs-12 fn', ilYa(i.date)))];
      })));

  const n = w.anomalies;
  const anomalies = !n.ouvertes
    ? vide('anomalies', '', debut ? '' : 'c-B33A06', 'Anomalies', 'Aucune anomalie ouverte')
    : carte('anomalies', '', 'Anomalies', h('span wt c-B33A06', 'Anomalies'), h('span grand mt-12', nombre(n.ouvertes)), h('span mut mt-3', n.ouvertes > 1 ? 'ouvertes' : 'ouverte'),
      h('span mta lh-1_5', n.items.slice(0, 2).map((i, q) => [q ? h('br') : null, h('b fw-650', i.vehiculeModele), ` ${CATEGORIES[i.categorie] || ''}`])));

  const m = w.amendesSinistres;
  const enCours = m.sinistresEnCours ? pluriel(m.sinistresEnCours, 'sinistre en cours', 'sinistres en cours') : null;
  const amendes = !m.amendesADesigner
    ? vide('amendes_sinistres', '', 'red', 'Amendes et sinistres', enCours ? majuscule(enCours) : 'Rien à désigner')
    : carte('amendes_sinistres', '', 'Amendes et sinistres', h('span wt red', 'Amendes'), h('span grand mt-12', nombre(m.amendesADesigner)), h('span mut mt-3', 'à désigner'),
      h('span mta lh-1_5', m.premiereDateLimite ? h('b amb fw-650', `Avant le ${dateCourte(m.premiereDateLimite, { annee: false })}`) : null, h('br'), enCours || 'Aucun sinistre'));

  const s = w.saisies;
  const saisies = !s.nbConducteurs
    ? vide('saisies', debut ? 'gcol-span-2' : '', debut ? '' : 'blu', 'Kilométrage non saisi', 'Tout le monde est à jour')
    : h('button wd', { data: { widget: 'saisies' }, onClick: (e) => { const lien = e.target.closest('[data-relancer]'); if (lien) relancerConducteur(lien, s.premier.conducteurId, s.premier.nom); else detail('saisies', e.currentTarget); } },
      h('span wt blu', 'Sans relevé'), h('span grand mt-12', nombre(s.nbConducteurs)), h('span mut mt-3', `depuis ${pluriel(s.seuilJours, 'jour')}`),
      h('span mta', h('b fw-650 db nw ovh ell', `${s.premier.nom} · ${s.premier.vehiculeModele}`), s.premier.relanceAujourdhui ? h('span mut fw-600', 'Relancé') : h('span blu fw-600', { data: { relancer: '1' } }, 'Relancer')));

  return [flotte, conducteurs, cout, rdv, kilometres, factures, activite, anomalies, amendes, saisies, abonnementBureau(w.abonnement, { large: !a.length, carte, vide, aller, vehicules: f.total })];
}

const depuis = (v) => { const t = ilYa(v); return /min$/.test(t) || t === '1 h' ? `il y a ${t}` : t; };

function abonnementBureau(b, { large, carte, vide, aller, vehicules }) {
  if (!b) return null;
  const span = large ? 'gcol-span-2' : '';
  const choisir = () => h('button soft', { onClick: () => aller('reglages', { section: 'abonnement' }) }, 'Choisir un forfait');
  if (b.lectureSeule) return vide('abonnement', span, 'blu', 'Abonnement', 'Lecture seule', large ? 'Vos données sont gardées. Choisissez un forfait pour tout reprendre.' : null, large ? choisir() : null);
  if (b.statut === 'impaye') return vide('abonnement', span, 'red', 'Abonnement', 'Paiement refusé');
  if (b.statut === 'essai') {
    const j = b.joursEssaiRestants ?? 0;
    const fin = b.essaiJusquau ? dateCourte(b.essaiJusquau) : null;
    if (large) {
      return h('div wd gcol-span-2 p-15-17', { data: { widget: 'abonnement' } }, h('span wt blu', 'Abonnement'), h('div fx abl gap-7 mt-7', h('span grand fs-34', nombre(j)), j > 1 ? 'jours d’essai' : 'jour d’essai'),
        h('div mut mt-3', `Toutes les fonctions, sans carte bancaire${fin ? `, jusqu’au ${dateLongueSansAnnee(b.essaiJusquau)}` : ''}.`), h('div mta', choisir()));
    }
    return carte('abonnement', '', 'Abonnement', h('span wt', 'Abonnement'), h('span grand mt-12 fs-30', nombre(j)), h('span mut mt-4', j > 1 ? 'jours d’essai' : 'jour d’essai'), h('span fs-12 mta fw-500', fin ? `Jusqu’au ${fin}` : null));
  }
  const barre = h('span db h100 r-4 bg-16171A');
  barre.style.setProperty('width', `${Math.min(100, b.pourcent ?? 0)}%`);
  return carte('abonnement', span, 'Abonnement', h('span wt', 'Abonnement'),
    h('span grand mt-12 fs-30', nombre(b.vehiculesActifs ?? vehicules), b.maxVehicules ? h('span fs-18 c-5A5C63', ` / ${b.maxVehicules}`) : null), h('span mut mt-4', 'véhicules'),
    h('span db h-8 r-4 bg-n12 mta ovh', barre),
    h('span fs-12 mt-8 fw-500', b.prixHtCentimes && b.periodePayeeFin ? `${euros(b.prixHtCentimes, false)} HT le ${dateCourte(b.periodePayeeFin)}` : NBSP));
}
const dateLongueSansAnnee = (v) => { const d = dateDe(v); return `${d.getDate()} ${MOIS[d.getMonth()]}`; };

/** Grille de widgets posée sur le bureau, à droite de l'accueil. */
export function monterWidgets(hote, { aller, signal }) {
  const grille = h('div grille-widgets');
  hote.appendChild(grille);
  const detail = (cle) => ouvrirDetail(cle, { aller });
  const squelette = () => remplir(grille, ['', '', 'gcol-span-2', 'gcol-span-2', '', '', 'gcol-span-2 grow-span-2', '', '', '', ''].map((c) => h(`div wd ${c}`, { 'aria-hidden': 'true' }, os('w-62pc h-12 r-6'), os('w-44pc h-10 r-6 mt-12'))));
  const erreur = () => remplir(grille, [['Flotte', 'blu', ''], ['Conducteurs', 'c-4B3FD0', ''], ['Coût réel', 'grn', 'gcol-span-2']].map(([t, c, s]) => h(`div wd ${s}`, h(`span wt ${c}`, t), h('span mut mt-12', 'Impossible de charger'), h('div mta', h('button soft', { onClick: () => charger(true) }, 'Réessayer')))));
  async function charger(frais = false) {
    try {
      const data = await avecSquelette(donnees.accueil(frais), () => { if (!grille.childElementCount) squelette(); });
      if (signal.aborted) return;
      const w = data.widgets;
      // Espace vide ou premières étapes : la fenêtre de bienvenue est seule sur le bureau (230, 231).
      grille.hidden = !w.flotte.total || !w.conducteurs.total;
      remplir(grille, widgetsBureau(data, { detail, aller }));
      if (!grille.hidden) entreeWidgets(grille.children);
    } catch {
      if (!signal.aborted) erreur();
    }
  }
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'sinistres', 'activite', 'abonnement'], () => charger(), signal);
}

// ------------------------------------------------------------------ Téléphone

/** Kilomètres et coût, côte à côte (006). */
export function duoPoche(w, detail) {
  const k = w.kilometres;
  const $ = w.cout;
  return h('div gd gc-1fr-1fr gap-14 h-156 fn',
    h('button wd ink r-26', { data: { widget: 'kilometres' }, onClick: (e) => detail('kilometres', e.currentTarget) }, h('span wt fs-14', 'Kilomètres'), k.vide
      ? [h('span fs-18 fw-650 mt-10 lh-1_2', 'Pas encore de relevé'), h('span c-C5C8CF mt-6 fs-12_5', 'Saisis par les conducteurs.')]
      : [ico('compteur-petit', null, null, 'w-112 mxa'), h('span fx jb abl mta', h('span grand fs-24', nombre(k.totalKm)), variation(k.variationPct) ? h('b c-6FE093 fs-13', variation(k.variationPct)) : null)]),
    h('button wd r-26', { data: { widget: 'cout' }, onClick: (e) => detail('cout', e.currentTarget) }, h('span wt grn fs-14', `Coût · ${moisC($.mois)}`), $.vide
      ? h(`span ${VIDE} mta lh-1_15`, 'Aucune dépense ce mois-ci')
      : [h('span grand fs-30 mt-10', euros($.totalCentimes, false)), h('span fs-13 mt-5', $.coutKmMoyenCentimes !== null ? `${euroKm($.coutKmMoyenCentimes)} ` : null, variation($.variationPct) ? h(`b ${$.variationPct > 0 ? 'amb' : 'grn'} fw-650`, variation($.variationPct)) : null),
        h('span fx gap-6 ae mta', barres($.sixMois, 34, 'f1 r-6 bg-C3CFDE'))]));
}

/** Coût sur une ligne, pendant l'essai (239). */
export const coutLigne = (w, detail) => h('button wd r-26 p-4-18 bg-w95 fn', { data: { widget: 'cout' }, onClick: (e) => detail('cout', e.currentTarget) },
  h('span fx ac gap-8 mw0 mnh-72 w100', h('span f1', h('span wt grn fs-14', `Coût · ${moisC(w.cout.mois)}`), h('span db grand fs-24 fw-700 mt-3', w.cout.vide ? '—' : euros(w.cout.totalCentimes, false))),
    h('span mut fs-13_5', [w.cout.coutKmMoyenCentimes !== null && !w.cout.vide ? euroKm(w.cout.coutKmMoyenCentimes) : null, pluriel(w.flotte.total, 'véhicule')].filter(Boolean).join(' · '))));

const lignePoche = (titre, sous, droite, onClick) => h('button fx ac gap-10 mnh-52 w100 tl', { onClick }, h('span f1 mw0 nw ovh ell', titre, h('span mut db fs-13 nw ovh ell', sous)), h('b fw-600 nw tr', droite));

/** Suite de l'accueil en faisant défiler (240). */
export function suitePoche(w, { detail, aller, activite }) {
  const r = w.rendezVous;
  const jourR = (v) => { const d = dateDe(v); return `${majuscule(JOURS_COURTS[d.getDay()])} ${dateCourte(v)}`; };
  const a = w.activite.items;
  const titreA = (i) => ({ facture: [`${i.conducteur} · facture`, [enseigne(i.fournisseur), i.montantCentimes !== null ? euros(i.montantCentimes) : null].filter(Boolean).join(' · ')], anomalie: [`Anomalie · ${i.modele}`, i.description],
    anomalie_reglee: [`Anomalie réglée · ${i.modele}`, i.description], plein: [`${i.conducteur} · plein`, `${i.modele} · ${euros(i.montantCentimes)}`] }[i.type] || [`${i.conducteur || i.modele} · kilométrage`, `${i.modele} · ${km(i.km)}`]);
  const tuile = (cle, noir, couleur, titre, valeur, unite, bas, basTon) => h(`button wd ${noir ? 'ink' : ''} r-26 p-14-16 mnh-118`, { data: { widget: cle }, onClick: (e) => { if (e.target.closest('[data-relancer]')) relancerConducteur(e.target.closest('[data-relancer]'), w.saisies.premier.conducteurId, w.saisies.premier.nom); else detail(cle, e.currentTarget); } },
    h(`span wt ${couleur} fs-14 nw`, titre), h('span grand fs-30 mta nw', valeur, h('span fs-14 fw-500 ls-0 op-0_75', ` ${unite}`)), h(`span ${basTon} fs-13 mt-3 fw-600 nw ovh ell`, bas));
  const n = w.anomalies;
  const m = w.amendesSinistres;
  const s = w.saisies;
  return [
    h('div wd r-26 p-4-18 bg-w95 fn', { data: { widget: 'rendez_vous' } }, h('span wt red fs-14 p-11-0-3 db', r.items.length ? `Rendez-vous pris · ${r.totalProchains} à venir` : 'Rendez-vous pris'),
      r.items.length ? r.items.map((i, q) => [q ? hr() : null, lignePoche(`${i.titre} · ${i.cible}`, [jourR(i.rdvLe), i.lieu].filter(Boolean).join(' · '), heure(i.rdvLe), () => aller('echeances', { id: i.id }))])
        : h('div mut fs-14 pb-14', 'Aucun rendez-vous pris')),
    h('div wd r-26 p-4-18 bg-w95 fn', { data: { widget: 'activite' } }, h('div fx ac gap-8 mw0', h('span wt blu fs-14 f1 p-11-0-3', 'Activité des conducteurs'), h('button lk fs-14', { onClick: activite }, 'Tout voir')),
      a.length ? a.slice(0, 3).map((i, q) => { const [t, d] = titreA(i); return [q ? hr() : null, lignePoche(t, d, ilYa(i.date), activite)]; }) : h('div mut fs-14 pb-14', 'Les saisies de vos conducteurs arriveront ici')),
    h('div gd gc-m2 gap-12 fn',
      tuile('anomalies', false, '', 'Anomalies', nombre(n.ouvertes), n.ouvertes > 1 ? 'ouvertes' : 'ouverte', n.items.map((i) => i.vehiculeModele).join(', ') || NBSP, 'mut'),
      tuile('amendes_sinistres', false, 'red', 'Amendes', nombre(m.amendesADesigner), 'à désigner', m.amendesADesigner && m.premiereDateLimite ? `Avant le ${dateCourte(m.premiereDateLimite, { annee: false })}` : NBSP, 'amb'),
      tuile('kilometres', true, '', `Kilomètres · ${moisC(w.kilometres.mois)}`, nombre(w.kilometres.totalKm ?? 0), 'km', variation(w.kilometres.variationPct) ? h('span c-6FE093', variation(w.kilometres.variationPct)) : NBSP, 'mut'),
      tuile('saisies', false, 'amb', 'Km non saisi', nombre(s.nbConducteurs), s.nbConducteurs > 1 ? 'conducteurs' : 'conducteur', s.nbConducteurs ? (s.premier.relanceAujourdhui ? 'Relancé' : h('span', { data: { relancer: '1' } }, 'Relancer')) : NBSP, 'blu')),
  ];
}
