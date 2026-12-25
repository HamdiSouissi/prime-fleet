// Textes, couleurs et icônes des échéances, communs à l'accueil, à la liste, au calendrier et aux fiches.
import { dateCourte, dateLongue, heure, km, nomCourt, nombre, pluriel } from './ui.js';

const ICONES = {
  controle_technique: ['a-ech', 'app-echeances'], assurance: ['a-fac', 'ico-assurance'], entretien: ['a-con', 'ico-entretien'],
  pneus: ['a-pne', 'ico-pneu'], permis: ['a-cou', 'ico-permis'], equipements: ['a-reg', 'ico-valide'],
};
/** [couleur de l'application, icône] d'une catégorie d'échéance. */
export const iconeEcheance = (categorie) => ICONES[categorie] || ICONES.equipements;

export const titreEcheance = (e) => e.titre || e.type?.nom || 'Échéance';
export const nomVehicule = (v) => (v ? `${v.marque} ${v.modele}`.trim() : '');
/** « Renault Master » ou « Sara M. ». */
export const cibleEcheance = (e) => (e.cibleType === 'vehicule' ? nomVehicule(e.vehicule) : nomCourt(e.conducteur));

/** « Dans 4 jours », « Dépassé de 2 jours », « Dans 590 km ». court : « 4 jours », « 590 km ». */
export function delaiEcheance(e, { court = false } = {}) {
  if (e.mode === 'km') {
    if (e.kmRestants === null || e.kmRestants === undefined) return '';
    if (e.kmRestants < 0) return `Dépassé de ${km(-e.kmRestants)}`;
    return court ? km(e.kmRestants) : `Dans ${km(e.kmRestants)}`;
  }
  const j = e.jours;
  if (j === null || j === undefined) return '';
  if (j < 0) return `Dépassé de ${pluriel(-j, 'jour')}`;
  if (j === 0) return 'Aujourd’hui';
  if (j === 1) return 'Demain';
  return court ? pluriel(j, 'jour') : `Dans ${pluriel(j, 'jour')}`;
}

/** Couleur du délai : rouge en retard, vert avec rendez-vous, orange bientôt, sinon gris. */
export function tonEcheance(e) {
  if (e.statut === 'fait') return 'grn';
  if (e.urgence === 'retard') return 'red';
  if (e.statut === 'rdv_pris') return 'grn';
  return e.urgence === 'bientot' ? 'amb' : 'mut';
}

/** Ligne de détail : compteur, note, rendez-vous ou date. */
export function detailEcheance(e) {
  if (e.mode === 'km') return `À ${km(e.kmEcheance)}, compteur ${km(e.vehicule?.kilometrage)}`;
  if (e.note) return e.note;
  if (e.rdv) return `Rendez-vous le ${dateCourte(e.rdv.le)} à ${heure(e.rdv.le)}${e.rdv.lieu ? `, ${e.rdv.lieu}` : ''}`;
  return e.dateEcheance ? `Le ${dateLongue(e.dateEcheance, { jour: false })}` : '';
}

/** En retard ou à faire sous 7 jours, sans rendez-vous déjà pris. */
export const estATraiter = (e) => e.statut === 'a_faire' && (e.urgence === 'retard' || (e.mode === 'date' && e.jours !== null && e.jours <= 7));

/** Rang d'une échéance dans une liste : la plus proche d'abord, au kilométrage selon la date estimée. */
export function rangEcheance(e) {
  if (e.mode !== 'km') return e.jours ?? 9999;
  if (e.kmRestants < 0) return -1;
  return e.urgence === 'bientot' ? 8 : 9000 + (e.kmRestants ?? 0) / 1000;
}

/** « 30, 15 et 3 jours avant ». */
export function paliersRappel(paliers) {
  const l = [...(paliers || [])].sort((a, b) => b - a).map(nombre);
  if (!l.length) return null;
  return `${l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0]} jours avant`;
}
