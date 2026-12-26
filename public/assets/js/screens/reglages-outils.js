// Lignes, cartes et feuilles des réglages, communes à l'ordinateur (149 à 164) et au téléphone (165 à 177, 289).
import { isMobileViewport } from '../breakpoints.js';
import { cartePage, titreSection } from '../fiches.js';
import { champ, h, hr, ico, interrupteur, ouvrirChoixBas, ouvrirListe, toast, toutValide, verifier } from '../ui.js';
import { feuille } from './sinistres-feuilles.js';

export const M = 'h-50 r-16 fs-16';
export const taille = () => (isMobileViewport() ? M : '');
export const enregistre = () => toast('reussite', 'Enregistré');

// ------------------------------------------------------------------ Ordinateur

export const groupe = (titre, ...contenu) => h('div fn', titre ? h('h2 fs-13 fw-650 c-545B68 p-0-4-7', titre) : null, contenu);
export const carteLignes = (lignes) => h('div bg-fff r-18 sh-carte p-2-16', lignes.filter(Boolean).map((l, i) => [i ? hr() : null, l]));
export const carteChamps = (...contenu) => h('div bg-fff r-18 sh-carte p-16 fx col gap-14', contenu);
export const deux = (...e) => h('div gd gc-m2 gap-12', e);
export const texteIntro = (t) => h('p c-3B3E45 lh-1_45 fn', t);
export const ligne = (haut, titre, sous = null, droite = null, gauche = null) => h(`div fx ac gap-12 ${haut}`, gauche,
  h('span f1 mw0', h('b db fw-600 fs-13_5', titre), sous ? h('span mut fs-12', sous) : null), h('span fw-600 nw fx ac gap-10', droite));

/** Bouton gris avec chevron qui ouvre une liste de choix. */
export function menuDoux(options, valeur, onChoix, { label, desactive = false, largeur = 210 }) {
  const texte = h('span', options.find(([v]) => v === valeur)?.[1] ?? '');
  const b = h('button soft fx ac gap-8', { 'aria-haspopup': 'listbox', 'aria-label': `${label} : ${texte.textContent}`, disabled: desactive,
    onClick: () => ouvrirListe(b, options, valeur, (v) => { if (v !== valeur) onChoix(v); }, { largeur }) }, texte, ico('chevron-bas', 15, 2.2));
  return b;
}

// ------------------------------------------------------------------ Téléphone

export const groupeM = (titre, ...contenu) => h('div fn', titre ? titreSection(titre) : null, contenu);
export const carteM = (lignes) => cartePage('p-2-16', lignes.filter(Boolean));
export const ligneM = (haut, titre, { sous = null, valeur = null, ton = '', onClick = null } = {}) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 ${haut}`, { onClick },
  h('span f1 mw0', titre, sous ? h('span mut db fs-13', sous) : null), h(`b ${ton} fw-600 nw tr`, valeur), onClick ? h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)) : null);
/** Ligne de choix : ouvre la liste du bas (083). */
export const choixM = (haut, titre, options, valeur, onChoix, { desactive = false, court = null } = {}) => ligneM(haut, titre, {
  valeur: court ?? options.find(([v]) => v === valeur)?.[1] ?? '', onClick: desactive ? null : () => ouvrirChoixBas(titre, options, valeur, (v) => { if (v !== valeur) onChoix(v); }) });
export const noteM = (texte, classes = 'p-0-6') => h(`p fs-13 ${classes} c-24344C`, texte);

// ------------------------------------------------------------------ Communs

/** Interrupteur enregistré tout de suite ; il revient si l'enregistrement échoue. */
export const bascule = (label, actif, envoyer, desactive = false) => interrupteur(actif, envoyer, label, { desactive });

/** « Modifier un réglage » (289) : une feuille par champ. controle(valeur) peut fournir un champ spécial avec .lire(). */
export function modifierReglage({ nom, valeur = '', attrs = {}, regle = null, controle = null, champApi = null, initial = undefined, normaliser = undefined, titre = 'Modifier un réglage', enregistrer }) {
  const saisie = controle ? controle(valeur) : h(`input ${taille()}`, { value: valeur ?? '', autocomplete: 'off', ...attrs });
  const cBase = champ(nom, saisie);
  const lire = () => (saisie.lire ? saisie.lire() : saisie.value.trim());
  const c = regle ? verifier(cBase, regle, { lire, initial, normaliser }) : cBase;
  const depart = saisie.value;
  return feuille({ titre, largeur: 'w-480', haute: 'haute-324', corps: [c], action: 'Enregistrer', focus: true, modifie: () => saisie.value !== depart,
    champs: champApi ? { [champApi]: c } : {},
    defaut: 'Impossible d’enregistrer.', enregistrer: { lire: () => (toutValide([c]) ? { v: lire() } : null), envoyer: ({ v }) => enregistrer(v), apres: enregistre } });
}
