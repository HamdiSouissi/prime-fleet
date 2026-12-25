// Libellés, icônes et phrases des amendes et des sinistres, communs aux listes, aux dossiers et aux feuilles.
import { dateCourte, dateDe, dateLongue, euros, heure, h, nomCourt, virgule } from '../ui.js';
import { nomVehicule } from '../fiches.js';

export const TYPES_SINISTRE = [['accrochage', 'Accrochage'], ['collision', 'Collision'], ['bris_de_glace', 'Bris de glace'], ['vol', 'Vol'], ['vandalisme', 'Vandalisme'], ['autre', 'Autre']];
export const RESPONSABILITES = [['a_determiner', 'À déterminer'], ['non_responsable', 'Non responsable'], ['partagee', 'Partagée'], ['responsable', 'Responsable']];
export const MOTIFS_CONTESTATION = [['plaque_usurpee', 'Plaque usurpée', 'Usurpée'], ['vehicule_vendu', 'Véhicule vendu', 'Vendu'], ['vehicule_vole', 'Véhicule volé', 'Volé'], ['autre', 'Autre', 'Autre']];
export const INFRACTIONS = ['Excès de vitesse inférieur à 20 km/h', 'Stationnement gênant', 'Feu rouge franchi', 'Téléphone au volant'];
export const CARTE = 'Carte bancaire de l’entreprise';

export const nomResponsabilite = (cle) => RESPONSABILITES.find(([c]) => c === cle)?.[1] ?? '—';
export const nomMotif = (cle) => MOTIFS_CONTESTATION.find(([c]) => c === cle)?.[1] ?? 'Autre';
export const montant = (c) => euros(c);

/** « Excès de vitesse » : l'infraction sans son seuil. */
export const sansSeuil = (t) => String(t || '').replace(/ (inférieur|supérieur).*$/i, '');
/** « Stationnement », « Feu rouge » : libellé court des listes. */
export const court = (t) => String(t || '').replace(/ (inférieur|supérieur|dangereux|gênant|très gênant|franchi).*$/i, '');
/** Classe et icône d'une infraction. */
export function iconeInfraction(t) {
  if (/vitesse/i.test(t)) return ['a-ech', 'ico-kilometrage'];
  if (/stationnement/i.test(t)) return ['a-veh', 'ico-stationnement'];
  if (/feu/i.test(t)) return ['a-ech', 'ico-feu-rouge'];
  if (/téléphone/i.test(t)) return ['a-con', 'ico-telephone-volant'];
  return ['a-sin', 'app-sinistres'];
}
export const leJour = (v) => dateLongue(v, { jour: false, annee: dateDe(v)?.getFullYear() !== new Date().getFullYear() && Math.abs(dateDe(v) - Date.now()) > 180 * 864e5 });
export const jourHeure = (v) => `${dateCourte(v)} à ${heure(v, true)}`;
export const personne = (c) => (c ? { ...c, id: c.id || c.conducteurId } : null);
/** Conducteur retenu pour une amende : celui du dossier, le conducteur proposé ou le seul candidat. */
export function conducteurRetenu(a, rap) {
  return personne(a.conducteur || rap?.propose || (rap?.candidats?.length ? null : a.conducteurPropose));
}

/** « 7 h », « 12 h 30 ». */
const enHeures = (t) => { const [x, m] = t.split(':'); return `${Number(x)}\u00a0h${m === '00' ? '' : `\u00a0${m}`}`; };
/** « de 7 h à 17 h », « toute la journée ». */
export function creneau(c) {
  const t = String(c?.creneau || '');
  if (/toute la journée/i.test(t)) return 'toute la journée';
  return t ? t.charAt(0).toLowerCase() + t.slice(1).replace(/\d\d:\d\d/g, enHeures) : '';
}
/** « De 13 h à 18 h, saisie de kilométrage à 17:52 ». */
export function raisonCandidat(c) {
  const l = String(c.raison || '').split(' · ').filter(Boolean);
  const autres = l.filter((x) => x !== c.creneau && !/affectation/i.test(x));
  const t = creneau(c);
  return [t ? (t === 'toute la journée' ? 'Affecté toute la journée' : t.charAt(0).toUpperCase() + t.slice(1)) : null, autres.length ? autres.join(', ') : t ? 'd’après l’affectation' : null].filter(Boolean).join(', ').replace(/^./, (x) => x.toUpperCase());
}
/** « Affecté au Renault Master le 12 décembre de 7 h à 17 h, d’après le planning et sa saisie de kilométrage. » */
export function phraseConducteur(c, vehicule, date, { sources = true } = {}) {
  if (!c?.raison) return null;
  const t = creneau(c);
  const saisie = /kilométrage/i.test(c.raison) ? 'sa saisie de kilométrage' : /plein/i.test(c.raison) ? 'son plein' : null;
  if (!t) return `${raisonCandidat(c)}.`;
  const d = [/affectation/i.test(c.raison) ? 'le planning' : null, saisie].filter(Boolean).join(' et ');
  return `Affecté au ${nomVehicule(vehicule)} le ${dateLongue(date, { jour: false, annee: false })} ${t}${sources && d ? `, d’après ${d}` : ''}.`;
}
/** « Affecté de 7 h à 17 h ». */
export const phraseCourte = (c) => (c?.raison ? (creneau(c) ? `Affecté ${creneau(c)}` : raisonCandidat(c)) : null);

/** Tiers saisi en une ligne : « Peugeot 208, AB-512-QL, assuré MAAF ». */
export function lireTiers(t) {
  const l = String(t || '').split(/\s*[,·]\s*/).filter(Boolean);
  const i = l.findIndex((x) => /^[A-Z]{2}[- ]?\d{3}[- ]?[A-Z]{2}$/i.test(x));
  const plaque = i >= 0 ? l.splice(i, 1)[0].toUpperCase() : null;
  const [nom = null, ...reste] = l;
  const sous = reste.join(', ');
  return { nom, plaque, sous: sous ? sous.charAt(0).toUpperCase() + sous.slice(1) : null };
}
export const garage = (etapes) => (etapes || []).map((e) => e.libelle.match(/^Réparation,\s*(.+)$/i)?.[1]).find(Boolean) ?? null;

const chiffres = (v) => { const d = dateDe(v); return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''; };
export const dateChiffres = chiffres;
export const dateHeureChiffres = (v) => `${chiffres(v)} à ${heure(v, true)}`;

/** Avis de contravention dessiné avec les informations du dossier. */
export function avisPapier(a, classes = 'tf-v7') {
  const trait = () => h('div bdt-1-dashed-A9A9A0 m-8-0');
  const pl = a.vehicule?.plaque || a.plaqueLue || a.plaque;
  const l = [a.dateInfraction ? `Le ${dateHeureChiffres(a.dateInfraction)}` : null, a.lieu, a.vitesse || sansSeuil(a.infraction), pl ? `Véhicule ${pl}` : null].filter(Boolean);
  return h(`div w-232 bg-fff r-6 bdt-6-solid-1F4BB8 sh-v19 p-16-18-18 fnt-v3 ls-0 ${classes}`, h('b', 'AVIS DE CONTRAVENTION'), a.numeroAvis ? [h('br'), `N° ${a.numeroAvis}`] : null, trait(),
    l.map((x, i) => [i ? h('br') : null, h('span', x)]), trait(), 'Amende forfaitaire', h('br'), h('b fs-15', a.montantForfaitaireCentimes ? montant(a.montantForfaitaireCentimes) : '—'));
}
/** Constat amiable dessiné. */
export function constatPapier(classes = 'tf-v7') {
  const cote = (nom, fond) => h(`div r-6 p-8 ${fond} fx col gap-6`, h('b fs-11', nom), [1, 2, 3, 4, 5].map(() => h('div h-5 r-3 bg-v16')));
  return h(`div w-236 bg-fff r-6 sh-v19 p-16-18 ${classes}`, { 'aria-hidden': 'true' }, h('b fs-12', 'CONSTAT AMIABLE'), h('div mut fs-11', 'Accident automobile'),
    h('div gd gc-1fr-1fr gap-8 mt-12', cote('Véhicule A', 'bg-E6F0FE'), cote('Véhicule B', 'bg-FFF6D8')), h('div h-52 mt-9 r-6 bd-1-solid-DDE3EC'));
}

/** Texte de droite d'une ligne : [couleur, texte]. */
export function etatAmende(a) {
  if (a.statut === 'a_designer') return [a.dateLimiteDesignation && a.dateLimiteDesignation < new Date().toISOString().slice(0, 10) ? 'red' : 'amb', a.dateLimiteDesignation ? dateCourte(a.dateLimiteDesignation, { annee: false }) : 'À désigner'];
  return { designee: ['grn', 'Désignée'], payee: ['grn', 'Payée'], contestee: ['amb', 'Contestée'] }[a.statut] || ['mut', 'Classée'];
}
export function etatSinistre(s) {
  if (s.statut === 'clos') return ['grn', s.resteAChargeCentimes ? `Clos · ${montant(s.resteAChargeCentimes)}` : 'Clos'];
  return s.statut === 'declare' ? ['red', 'À déclarer'] : ['blu', 'Assureur'];
}
/** État écrit au-dessus du titre d'un dossier : [couleur, texte]. */
export function etatLong(a, mobile = false) {
  if (a.statut === 'a_designer') return [etatAmende(a)[0], a.dateLimiteDesignation ? `À désigner avant le ${leJour(a.dateLimiteDesignation)}` : 'À désigner'];
  if (a.statut === 'designee') return ['grn', `${mobile && a.conducteur ? `${nomCourt(a.conducteur)} désigné` : 'Désignée'} le ${dateCourte(a.designeeLe)}`];
  if (a.statut === 'payee') return ['grn', `Payée le ${dateCourte(a.payeeLe)}`];
  return etatAmende(a);
}

/** Étapes d'un suivi. etapes : { libelle, sous, etat: 'fait' | 'cours' | 'attente' }. */
export function frise(etapes, { mobile = false, coche }) {
  return h('div', { role: 'list' }, etapes.map((e, i) => {
    const fin = i === etapes.length - 1;
    const rond = e.etat === 'fait' ? h('span ck on bg-1F9A48 sh-none', coche()) : h(`span ck ${e.etat === 'cours' ? 'bg-0A62E6 sh-none' : ''}`);
    return h('div fx gap-13', { role: 'listitem' }, h('span fx col ac fn', rond, fin ? null : h('i w-2 f1 mnh-12 bg-D5DAE3 m-4-0')),
      h(`span ${fin ? 'p-2-0-0' : 'p-2-0-14'} f1 mw0`, h(`b db fw-600 ${mobile ? 'fs-15' : 'fs-13_5'}`, e.libelle), h(`span mut ${mobile ? 'fs-13_5' : 'fs-12_5'}`, e.sous || ''), e.pieces || null));
  }));
}
export function etapesAmende(a, evenements, mobile) {
  const l = (evenements || []).map((e) => {
    const notif = /^notification/.test(e.type);
    const d = e.type === 'designation';
    const libelle = mobile && d ? e.libelle.replace(/^.*? désigné/, 'Désigné') : e.libelle;
    const detail = notif && mobile ? null : e.detail;
    return { libelle, sous: [dateCourte(e.date), detail].filter(Boolean).join(d && !mobile ? ' ' : ', '), etat: 'fait' };
  });
  if (a.statut === 'designee' && a.conducteur && !mobile) l.push({ libelle: `${a.conducteur.prenom} reçoit l’avis à son nom`, sous: 'Le paiement et les points sont à sa charge', etat: 'cours' });
  return l;
}
export function etapesSinistre(s, etapes, mobile) {
  let cours = false;
  const l = (etapes || []).map((e) => {
    const fait = e.statut === 'fait';
    const etat = fait ? 'fait' : cours ? 'attente' : 'cours';
    if (!fait) cours = true;
    return { id: e.id, libelle: mobile ? e.libelle.replace(' depuis son téléphone', '') : e.libelle, sous: fait || !e.note ? [e.date ? dateCourte(e.date) : null, e.note].filter(Boolean).join(', ') : e.note, etat };
  });
  if (s.statut !== 'clos') l.push({ libelle: 'Indemnisation et clôture', sous: '', etat: 'attente' });
  return l;
}

// Formats encore utilisés par l'ancien espace conducteur.
export const formatEuros = (c) => (c === null || c === undefined ? '—' : `${virgule(c / 100, c % 100 === 0 ? 0 : 2)} €`);
export const formatDateCourte = (v) => dateCourte(v, { annee: false });
export const formatDateHeure = (v) => (dateDe(v) ? jourHeure(v) : '—');
