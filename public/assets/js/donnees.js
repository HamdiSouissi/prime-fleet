// Listes partagées entre les écrans : une lecture par session, relue après chaque modification.
import { getAbonnement, getAccueilWidgets, getCouts, getRappels, listActivite, listAmendes, listEcheances, listEquipe, listFactures, listSinistres, listVehicules } from './api.js';

const caches = new Map();
const lire = (cle, charger) => async (frais = false) => {
  if (!frais && caches.has(cle)) return caches.get(cle);
  const p = charger();
  caches.set(cle, p);
  p.catch(() => caches.get(cle) === p && caches.delete(cle));
  return p;
};

export const donnees = {
  vehicules: lire('vehicules', async () => (await listVehicules()).vehicules || []),
  archives: lire('archives', async () => (await listVehicules({ filtre: 'archives' })).vehicules || []),
  coutsMois: lire('coutsMois', () => getCouts()),
  coutsAnnee: lire('coutsAnnee', () => getCouts({ periode: 'annee', annee: new Date().getFullYear() })),
  equipe: lire('equipe', async () => (await listEquipe()).utilisateurs || []),
  echeances: lire('echeances', () => listEcheances()),
  factures: lire('factures', () => listFactures()),
  amendes: lire('amendes', () => listAmendes()),
  sinistres: lire('sinistres', () => listSinistres()),
  abonnement: lire('abonnement', async () => (await getAbonnement()).abonnement || null),
  accueil: lire('accueil', () => getAccueilWidgets()),
  activite: lire('activite', () => listActivite()),
  rappels: lire('rappels', () => getRappels()),
  vider: (...cles) => (cles.length ? cles : [...caches.keys()]).forEach((c) => caches.delete(c)),
};

const SUITES = {
  'pf:vehicules-changed': ['vehicules', 'archives', 'coutsMois', 'coutsAnnee', 'equipe', 'echeances', 'abonnement', 'accueil', 'activite'],
  'pf:conducteurs-changed': ['equipe', 'vehicules', 'echeances', 'accueil', 'activite'],
  'pf:echeances-changed': ['echeances', 'vehicules', 'equipe', 'accueil'],
  'pf:couts-changed': ['coutsMois', 'coutsAnnee', 'factures', 'vehicules', 'accueil', 'activite'],
  'pf:sinistres-changed': ['amendes', 'sinistres', 'echeances', 'accueil'],
  'pf:activite-changed': ['coutsMois', 'coutsAnnee', 'activite', 'accueil', 'vehicules', 'echeances', 'factures'],
  'pf:rappels-changed': ['rappels'],
  'pf:abonnement-changed': ['abonnement', 'accueil'],
};
Object.entries(SUITES).forEach(([evt, cles]) => window.addEventListener(evt, () => donnees.vider(...cles)));

/** Signale une modification à tous les écrans ouverts : « vehicules », « conducteurs », « echeances », « couts », « sinistres », « activite », « rappels », « abonnement ». */
export function signaler(...sujets) {
  sujets.forEach((s) => window.dispatchEvent(new CustomEvent(`pf:${s}-changed`)));
}

/** Rappelle fn après chaque modification d'un des sujets, tant que l'écran existe. */
export function suivre(sujets, fn, signal) {
  let prevu = false;
  const relancer = () => {
    if (prevu) return;
    prevu = true;
    queueMicrotask(() => { prevu = false; if (!signal?.aborted) fn(); });
  };
  sujets.forEach((s) => window.addEventListener(`pf:${s}-changed`, relancer, { signal }));
}
