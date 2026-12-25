// Espace conducteur : lectures gardées pour le hors ligne, saisies envoyées ou mises en attente, textes communs.
import {
  createAnomalie, createPlein, createReleveKm, createSinistre, getAccueilWidgetsConducteur, getConducteurReglages, getMonVehicule, listFacturesMine, listHistoriqueMine, listMesAmendes, listMesEcheances,
} from '../api.js';
import { signaler } from '../donnees.js';
import { delaiEcheance, iconeEcheance, rangEcheance, titreEcheance, tonEcheance } from '../echeances-textes.js';
import { nomVehicule } from '../fiches.js';
import { ajouterEnAttente, genererClientId, lireEtatLocal, sauverEtatLocal } from '../offline-conducteur.js';
import { JOURS, JOURS_COURTS, MOIS, dateCourte, dateDe, majuscule, euros, h, heure, ico, isoJour, joursEntre, km, nombre, remplir, virgule } from '../ui.js';
import { nomQualification } from './conducteurs-feuilles.js';
import { envoyerFacture } from './couts-feuilles.js';

const montant = (c) => euros(c, true);
/** Sans réseau, ou serveur injoignable. */
export const sansReseau = (err) => !navigator.onLine || typeof err?.status !== 'number';

const caches = new Map();
/** Une lecture par session ; la dernière réponse sert quand le réseau manque. */
const lire = (cle, charger) => (frais = false) => {
  if (!frais && caches.has(cle)) return caches.get(cle);
  const p = charger().then((r) => { sauverEtatLocal(cle, r).catch(() => {}); return r; }, async (err) => {
    caches.delete(cle);
    if (!sansReseau(err)) throw err;
    const garde = await lireEtatLocal(cle).catch(() => null);
    if (!garde) throw err;
    return garde;
  });
  caches.set(cle, p);
  return p;
};
export const mes = {
  accueil: lire('accueilConducteur', () => getAccueilWidgetsConducteur()),
  vehicule: lire('monVehicule', () => getMonVehicule()),
  echeances: lire('mesEcheances', () => listMesEcheances()),
  historique: lire('historiqueMine', () => listHistoriqueMine('tout')),
  factures: lire('mesFactures', () => listFacturesMine()),
  amendes: lire('mesAmendes', () => listMesAmendes()),
  reglages: lire('mesReglages', () => getConducteurReglages()),
  vider: () => caches.clear(),
};
window.addEventListener('pf:conducteur-changed', mes.vider);
window.addEventListener('pf:offline-sync', () => signaler('conducteur'));
window.addEventListener('online', () => signaler('conducteur'));

/** Véhicule affecté, gestionnaire, dernier relevé et réglages : ce qu'il faut à chaque saisie. */
export async function contexteSaisie() {
  const [v, x] = await Promise.all([mes.vehicule(), mes.historique()]);
  const vehicule = v.vehicule || null;
  const dernier = x.dernierReleve || null;
  // Le compteur du véhicule fait foi : c'est lui que le serveur compare.
  const base = vehicule ? { valeur: vehicule.kilometrage || 0, le: dernier && dernier.valeur === vehicule.kilometrage ? dernier.releveLe : null } : null;
  const plein = (x.entrees || []).filter((e) => e.type === 'plein' && e.donnees.compteur && e.donnees.vehiculeId === vehicule?.id)[0]?.donnees || null;
  return { vehicule, gestionnaire: x.gestionnaire || null, reglages: x.reglages || {}, base, dernierPlein: plein, historique: x, fiche: v };
}

// ------------------------------------------------------------------ Textes

export const prenomGestionnaire = (g) => g?.prenom || 'Votre gestionnaire';
/** « aujourd’hui », « hier », « jeudi 17 », « 3 déc. ». */
export function jourDit(v) {
  const d = dateDe(v);
  if (!d) return '';
  const j = joursEntre(d, new Date());
  if (j === 0) return 'aujourd’hui';
  if (j === 1) return 'hier';
  if (j > 1 && j < 7) return `${JOURS[d.getDay()]} ${d.getDate()}`;
  return dateCourte(d).replace(/\.$/, '');
}
export const jourHeure = (v) => `${jourDit(v)} à ${heure(v)}`;
/** « Aujourd’hui, 19:05 » */
export const quand = (v) => { const j = jourDit(v); return `${j.charAt(0).toUpperCase()}${j.slice(1)}, ${heure(v, true)}`; };
export const derniereSaisie = (base) => `Dernière saisie : ${km(base.valeur)}${base.le ? `, ${jourHeure(base.le)}` : ''}`;
const depuis = (base) => { if (!base.le) return ''; const j = joursEntre(dateDe(base.le), new Date()); return j === 0 ? ` depuis ${heure(base.le)}` : j === 1 ? ' depuis hier' : ` depuis le ${dateCourte(base.le)}`; };
/** « +107 km depuis hier » */
export const progression = (valeur, base) => `+${km(valeur - base.valeur)}${depuis(base)}`;
/** Écart anormal : { bas, texte, titre }, ou null. */
export function ecartSuspect(valeur, base, seuil) {
  const e = valeur - base.valeur;
  if (e >= 0 && !(base.valeur > 0 && seuil && e > seuil)) return null;
  const quoi = `${km(Math.abs(e))} de ${e < 0 ? 'moins' : 'plus'}`;
  return { ecart: e, texte: quoi, titre: `C’est ${quoi} que votre dernière saisie` };
}
export const moisDe = (ym) => MOIS[Number(String(ym || isoJour(new Date())).slice(5, 7)) - 1];
export const maintenant = () => { const d = new Date(); return `${isoJour(d)} ${heure(d, true)}`; };
export const litresTexte = (n, carburant = null) => `${virgule(n, 2)}\u00a0${carburant === 'electrique' ? 'kWh' : 'L'}`;
/** Consommation depuis le dernier plein (ou le dernier compteur connu), comme le calcule le serveur. */
export function consommation(litres, compteur, ctx) {
  const base = ctx.dernierPlein?.compteur ?? (ctx.base?.valeur || null);
  if (!litres || !compteur || base === null || compteur <= base) return null;
  const c = (litres / (compteur - base)) * 100;
  return c > 0 && c < 100 ? c : null;
}
export const consoTexte = (c, carburant = null) => `${virgule(c)}\u00a0${carburant === 'electrique' ? 'kWh' : 'L'}/100\u00a0km`;

export const CATEGORIES_ANOMALIE = [['voyant', 'Voyant'], ['carrosserie', 'Carrosserie'], ['pneus', 'Pneus'], ['mecanique', 'Mécanique'], ['autre', 'Autre']];
export const nomCategorieAnomalie = (c) => CATEGORIES_ANOMALIE.find(([v]) => v === c)?.[1] ?? 'Autre';
export const GRAVITES = [['oui', 'Oui'], ['a_voir_vite', 'À voir vite'], ['non', 'Non']];
export const CARBURANTS = [['gazole', 'Gazole'], ['essence', 'Essence'], ['electrique', 'Électrique']];
export const carburantDe = (v) => ({ essence: 'essence', hybride: 'essence', electrique: 'electrique' })[v?.energie] ?? 'gazole';
export const TYPES_SINISTRE = [['accrochage', 'Accrochage ou collision', 'Avec ou sans autre véhicule'], ['bris_de_glace', 'Bris de glace', 'Pare-brise, vitre, rétroviseur'], ['vol', 'Vol', 'Du véhicule ou de son contenu'], ['vandalisme', 'Vandalisme ou autre', 'Tout autre dommage']];
export const titreSinistre = (type) => (TYPES_SINISTRE.find(([t]) => t === type)?.[1] ?? 'Sinistre').split(' ou ')[0];
export const STATUTS = {
  facture: { en_lecture: ['mut', 'En lecture'], a_verifier: ['amb', 'À vérifier'], illisible: ['amb', 'À vérifier'], validee: ['grn', 'Validée'], refusee: ['red', 'Refusée'] },
  anomalie: { envoyee: ['mut', 'Envoyée'], prise_en_charge: ['blu', 'Prise en charge'], reglee: ['grn', 'Réglée'] },
};
export const REFUS = { doublon: 'Facture déjà enregistrée', hors_flotte: 'Pas une dépense de la flotte', autre: 'Autre motif' };

/** Échéances du véhicule : rendez-vous et urgences, puis celles au kilométrage, puis les dates. */
export const echeancesVehicule = (l, n) => {
  const rang = (x) => (x.e.rdv || x.ton ? 0 : x.e.mode === 'km' ? 1 : 2);
  return l.filter((x) => x.e.cibleType === 'vehicule').sort((p, q) => rang(p) - rang(q)).slice(0, n);
};
/** Une échéance prête à afficher, en version longue (ordinateur) et courte (téléphone). */
export function ligneEcheance(e, fiche) {
  const q = e.qualificationId ? (fiche?.qualifications || []).find((x) => x.id === e.qualificationId) : null;
  const titre = titreEcheance(e);
  const visite = q?.type === 'visite_medicale' || /visite/i.test(titre) ? nomQualification('visite_medicale', fiche, 'phrase') : null;
  const permis = visite?.includes(' du ') ? visite.split(' du ')[1].replace(/^p/, 'P') : q ? nomQualification(q.type, fiche) : '';
  const rdv = e.rdv ? dateDe(e.rdv.le) : null;
  const proche = rdv && joursEntre(new Date(), rdv) >= 0 && joursEntre(new Date(), rdv) < 7;
  const retard = e.urgence === 'retard' && !rdv;
  const jour = e.dateEcheance ? dateDe(e.dateEcheance) : null;
  const memeAnnee = jour && jour.getFullYear() === new Date().getFullYear();
  const loin = jour && joursEntre(new Date(), jour) > 60;
  const date = jour ? `${jour.getDate()} ${MOIS[jour.getMonth()]}` : '';
  return {
    id: e.id, e, icone: iconeEcheance(e.type?.categorie), titre, long: permis && !titre.toLowerCase().includes(permis.toLowerCase()) ? `${titre} du ${permis.charAt(0).toLowerCase()}${permis.slice(1)}` : titre,
    sous: rdv ? e.rdv.lieu || (e.vehicule ? nomVehicule(e.vehicule) : permis) : permis || (e.vehicule ? nomVehicule(e.vehicule) : ''),
    detail: rdv ? `${majuscule(JOURS[rdv.getDay()])} ${dateCourte(rdv, { annee: false })} à ${heure(rdv)}${e.rdv.lieu ? `, ${e.rdv.lieu}` : ''}` : retard ? delaiEcheance(e) : e.mode === 'km' ? `À ${km(e.kmEcheance)}` : `Avant le ${date}`,
    court: rdv ? (proche ? `${JOURS_COURTS[rdv.getDay()]} ${heure(rdv)}` : dateCourte(rdv, { annee: false })) : retard ? delaiEcheance(e) : e.mode === 'km' ? delaiEcheance(e, { court: true }) : dateCourte(jour, { annee: false }).replace('avr.', 'avril'),
    fiche: rdv ? `${JOURS[rdv.getDay()]} ${dateCourte(rdv, { annee: false })} à ${heure(rdv, true).replace(/^0/, '').replace(':00', '\u00a0h').replace(':', '\u00a0h\u00a0')}${e.rdv.lieu ? ` · ${e.rdv.lieu.split(/[ ,]/)[0]}` : ''}`
      : retard ? delaiEcheance(e) : e.mode === 'km' ? `à ${km(e.kmEcheance)}` : e.urgence === 'bientot' ? `avant le ${date}` : `${date}${memeAnnee ? '' : ` ${jour.getFullYear()}`}`,
    date, loin, delai: delaiEcheance(e), ton: rdv ? '' : tonEcheance(e) === 'mut' ? '' : tonEcheance(e), retard,
  };
}
/** À faire maintenant, puis ensuite. badge : ce qui attend sans rendez-vous. */
export async function listeAFaire(frais = false) {
  const [a, ech, fiche] = await Promise.all([mes.accueil(frais), mes.echeances(frais), mes.vehicule(frais)]);
  const toutes = (ech.echeances || []).filter((e) => e.statut !== 'fait').sort((x, y) => rangEcheance(x) - rangEcheance(y));
  const parId = new Map(toutes.map((e) => [e.id, e]));
  const items = a.widgets.aFaire?.items || [];
  const maintenantFaire = items.map((i) => (i.type === 'km_jour' ? { km: true, icone: ['a-veh', 'ico-kilometrage'], titre: 'Kilométrage', long: 'Saisir le kilométrage', sous: 'Compteur de ce soir', detail: 'Ce soir, comme chaque jour', court: 'ce soir', ton: '' }
    : parId.has(i.id) ? ligneEcheance(parId.get(i.id), fiche) : null)).filter(Boolean);
  const pris = new Set(maintenantFaire.map((l) => l.id));
  return { a, fiche, toutes: toutes.map((e) => ligneEcheance(e, fiche)), lignes: maintenantFaire, ensuite: toutes.filter((e) => !pris.has(e.id)).map((e) => ligneEcheance(e, fiche)), regles: a.widgets.aFaire?.reglesRecemment || [], badge: maintenantFaire.filter((l) => l.e && !l.e.rdv).length };
}

// ------------------------------------------------------------------ Envois

/**
 * Envoie une saisie, ou la garde en attente sans réseau. Renvoie { attente: true } ou la réponse du serveur.
 * fichiers : ceux de la file hors ligne ; envoyer(payload) fait l'appel.
 */
async function envoyer({ type, payload, fichiers = [], resume, appel }) {
  const p = { ...payload, client_id: payload.client_id || genererClientId() };
  try {
    if (!navigator.onLine) throw new TypeError('hors ligne');
    const r = await appel(p);
    signaler('conducteur');
    return r;
  } catch (err) {
    if (!sansReseau(err)) throw err;
    await ajouterEnAttente({ type, payload: p, fichiers, resume });
    signaler('conducteur');
    return { attente: true };
  }
}
export const envoyerKm = ({ valeur, le, photo = null, forcer = false }) => envoyer({
  type: 'kilometrage', payload: { valeur, releve_le: le, forcer }, fichiers: photo ? [photo] : [], resume: `Kilométrage · ${km(valeur)}`, appel: (p) => createReleveKm(p, photo),
});
export const envoyerPlein = (payload, facture = null) => envoyer({
  type: 'plein', payload, fichiers: facture ? [facture] : [], resume: `Plein · ${litresTexte(payload.litres, payload.carburant)} · ${montant(payload.montant_centimes)}`, appel: (p) => creerPlein({ payload: p, fichiers: facture ? [facture] : [] }),
});
export async function deposerFacture(fichier) {
  try {
    if (!navigator.onLine) throw new TypeError('hors ligne');
    const facture = await envoyerFacture(fichier);
    signaler('conducteur');
    return { facture };
  } catch (err) {
    if (!sansReseau(err)) throw err;
    await ajouterEnAttente({ type: 'facture', payload: {}, fichiers: [fichier], resume: 'Facture' });
    signaler('conducteur');
    return { attente: true };
  }
}
/** Plein avec sa facture : la facture part d'abord et n'est jamais envoyée deux fois. */
export async function creerPlein(item) {
  if (item.fichiers?.[0] && !item.payload.facture_id) {
    item.payload.facture_id = (await envoyerFacture(item.fichiers[0])).id;
    item.fichiers = [];
  }
  return createPlein(item.payload);
}
export const envoyerAnomalie = (payload, photos) => envoyer({ type: 'anomalie', payload, fichiers: photos, resume: `Anomalie · ${payload.description}`, appel: (p) => createAnomalie(p, photos) });
export const envoyerSinistre = (payload, photos, constat) => {
  const fichiers = [...photos.map((file) => ({ role: 'photo', file })), ...constat.map((file) => ({ role: 'constat', file }))];
  return envoyer({ type: 'sinistre', payload, fichiers, resume: `Sinistre · ${payload.titre}`, appel: (p) => creerSinistre({ payload: p, fichiers }) });
};
export function creerSinistre(item) {
  const d = new FormData();
  Object.entries(item.payload || {}).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') d.append(k, String(v)); });
  for (const f of item.fichiers || []) {
    if (f?.role === 'constat' && f.file) d.append('constat[]', f.file);
    else if (f?.file) d.append('photos[]', f.file);
    else if (f instanceof Blob) d.append('photos[]', f);
  }
  return createSinistre(d);
}

// ------------------------------------------------------------------ Pièces d'interface

/** Champ sans cadre dont la largeur suit le texte (compteur de 187, litres de 212). */
export function champNu(classes, attrs = {}) {
  const mesure = h(`span ${classes} mesure`, { 'aria-hidden': 'true' });
  const i = h(`input ${classes} champ-nu`, { autocomplete: 'off', ...attrs });
  const n = h('span rel ifx', mesure, i);
  // Largeur de mise en page : le rectangle à l'écran serait faux pendant que la feuille grandit.
  n.ajuster = () => { mesure.textContent = i.value || i.placeholder || '0'; i.style.setProperty('width', `${Math.ceil(parseFloat(getComputedStyle(mesure).width) || mesure.offsetWidth) + 2}px`); };
  i.addEventListener('input', n.ajuster);
  i.addEventListener('blur', () => requestAnimationFrame(n.ajuster));
  document.fonts?.ready.then(n.ajuster);
  requestAnimationFrame(n.ajuster);
  n.input = i;
  return n;
}
export const signeNombre = (n) => `${n > 0 ? '+' : ''}${nombre(n)}`;
/** Encadré : ton k-a, k-r, k-g ou k-b. */
export const encadre = (ton, icone, ...e) => h(`div nb ${ton}`, h(`span ${{ 'k-a': 'c-8F5200', 'k-r': 'c-C31522', 'k-g': 'c-1B7036', 'k-b': 'c-0058D6' }[ton]} fx fn`, ico(icone, 20, 2)), h('span f1 mw0', ...e));
export const lignesFiche = (lignes) => h('div bg-fff r-18 sh-carte p-2-16', lignes.filter(Boolean).map(([l, v], i) => [i ? h('hr hr') : null, h('div fx ac gap-9 h-38', l, h('b mla fw-600 nw ovh ell', v))]));
export const lireUrl = (zone, fichier, classes, alt) => { const img = h(`img ${classes}`, { alt }); const u = URL.createObjectURL(fichier); img.addEventListener('load', () => URL.revokeObjectURL(u), { once: true }); img.src = u; remplir(zone, img); return img; };
