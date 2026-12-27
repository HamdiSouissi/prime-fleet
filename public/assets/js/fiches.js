// Pièces communes aux fenêtres à trois colonnes et aux fiches du téléphone (véhicules, conducteurs, échéances).
import { chargerPhotoVehicule } from './api.js';
import { boutonRond } from './poche.js';
import { dateDe, dessinVehicule, euros, h, hr, ico, isoJour, moisCourt, nombre, plaque } from './ui.js';

export const GROS = 'h-52 r-26 fs-16 fw-600 w100 fn jc';
export const FEUILLE_M = 'r-34-34-0-0 bg-F3F5F9 p-12-18-26 fx col gap-14 fs-15 sh-v16';
export const nomVehicule = (v) => (v ? `${v.marque} ${v.modele}`.trim() : 'Véhicule');
export const aujourdhuiIso = () => isoJour(new Date());
/** Jour décalé de n jours, au format AAAA-MM-JJ. */
export const jourPlus = (iso, n) => { const d = dateDe(iso); d.setDate(d.getDate() + n); return isoJour(d); };

// ------------------------------------------------------------------ Ordinateur

/** Colonne du milieu : titre, bouton, recherche, puis liste défilante. */
export const colonneListe = (titre, bouton, champRecherche, corps) => h('div abs x-228 w-338 y-0 bt-0 p-14-10-0 fx col',
  h('div fx ac jb p-0-6-0-9 mnh-36 fn', titre, bouton), champRecherche, corps);

/** Volet de droite de la fenêtre. */
export const volet = (...e) => h('div abs x-566 rt-0 y-0 bt-0 bg-F6F7FA sh-n1-0-0-n08 defile', ...e);
export const voletVide = (texte, classes = 'pb-40') => volet(h(`div h100 fx ac jc ${classes}`, h('div mut fs-14 mxw-300 tc', texte)));

/** Ligne de la liste. droite : [couleur, texte]. */
export const ligneListe = ({ id, actif, image, titre, sous, droite, onClick, onMenu = null, haut = 'h-66' }) => h(`button ${haut} fn r-16 p-0-12-0-9 fx ac gap-11 tl ${actif ? 'bg-DFEAFB' : 'bgt'}`,
  { 'aria-current': actif ? 'true' : null, data: { id }, onClick, onContextmenu: onMenu ? (e) => { e.preventDefault(); onMenu(e); } : null },
  image, h('span f1 mw0', h('b db fs-14 fw-650 nw ovh ell', titre), h('span mut fs-12 nw fx ac gap-6 mt-3', typeof sous === 'string' ? h('span ovh ell', sous) : sous)),
  droite ? h(`b ${droite[0]} fs-12 fw-600 nw`, droite[1]) : null);

/**
 * Photo du véhicule si v.photoId existe, sinon l'illustration dessinVehicule.
 * Les miniatures peuvent être chargées à l'approche de l'écran (lazy: true).
 */
export function imageVehicule(v, { miniature = false, classes = '', classesDessin = '', alt = '', lazy = false } = {}) {
  if (!v?.photoId) return dessinVehicule(v, classesDessin);
  const img = h(`img photo ${classes}`, { alt });
  img.addEventListener('image-indisponible', () => {
    img.replaceWith(dessinVehicule(v, classesDessin));
  }, { once: true });
  const lancer = () => chargerPhotoVehicule(img, v.id, v.photoId, miniature);
  if (lazy && typeof IntersectionObserver !== 'undefined') {
    const obs = new IntersectionObserver((entrees) => {
      if (entrees.some((e) => e.isIntersecting)) {
        obs.disconnect();
        lancer();
      }
    }, { rootMargin: '120px' });
    obs.observe(img);
  } else {
    lancer();
  }
  return img;
}

/** Vignette d'un véhicule dans une liste. */
export const vignette = (v, actif = false) => h(`span w-66 h-46 fn r-12 ovh ${actif ? 'bg-fff' : 'bg-EDF1F6'} fx ac jc`,
  imageVehicule(v, { miniature: true, classes: 'w100 h100', classesDessin: v.categorie === 'voiture' ? 'w-52' : 'w-56', alt: '', lazy: true }));

/** Flèches haut et bas dans une liste de boutons. */
export function flechesListe(corps) {
  corps.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const b = [...corps.querySelectorAll('button[data-id]')];
    const i = b.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const suivant = b[i + (e.key === 'ArrowDown' ? 1 : -1)];
    if (suivant) { suivant.focus(); suivant.click(); }
  });
  return corps;
}

/** Remplace le contenu d'une zone en gardant le focus sur le même élément (data-id ou aria-pressed). */
export function garderFocus(zone, peindre) {
  const a = document.activeElement;
  const dedans = a && zone.contains(a);
  const id = dedans ? a.dataset.id : null;
  const enfonce = dedans && a.getAttribute('aria-pressed') !== null;
  peindre();
  if (!dedans || zone.contains(document.activeElement)) return;
  (id ? zone.querySelector(`[data-id="${CSS.escape(id)}"]`) : enfonce ? zone.querySelector('[aria-pressed=true]') : null)?.focus({ preventScroll: true });
}

/** Grand visuel en haut d'une fiche de véhicule. */
export const heros = (v, { boutons, etat, titre, sous }) => h('div rel h-274 bg-scene ovh fn',
  v?.photoId
    ? h('div photo-cadre-fiche', imageVehicule(v, { miniature: false, classes: 'w100 h100', classesDessin: 'w100', alt: `Photo du ${nomVehicule(v)}` }))
    : dessinVehicule(v, 'abs rt-26 bt-16 w-440'),
  h('div abs rt-16 y-14 fx gap-10', boutons),
  h('div abs x-28 bt-26 w-330', etat ? h(`span ${etat[0]} fw-650`, etat[1]) : null, h('h1 fs-32 lh-1_08 fw-700 ls-n0_03em m-6-0-12', titre), plaque(v, 25), h('div mt-10 c-454850', sous)));

export const carte = (titre, bouton, lignes, { filets = true } = {}) => h('div bg-fff r-18 sh-carte p-13-16-5',
  h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre), bouton), lignes.map((l, i) => [i && filets ? hr() : null, l]));

/** Ligne d'une carte : élément à gauche, titre, détail, valeurs à droite. */
export const rangee = (haut, { gauche = null, titre, sous = null, droite = [], onClick = null }) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-12 ${haut}`, { onClick },
  gauche, h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', titre), sous ? h('span db mut fs-12 nw ovh ell', sous) : null), h('span fw-600 nw fx ac gap-10', droite));

export const kpi = (libelle, valeur, sous = null, ton = '') => h('div bg-fff r-18 sh-carte p-13-16', h('div mut', libelle), h(`div grand ${ton} fs-23 m-7-0-5 nw`, valeur), sous ? h('div mut fs-12', sous) : null);
export const vide = (texte) => h('p mut p-8-0-12', texte);

/** Petites barres : liste de { valeur, libelle, courant, titre }. haut : hauteur de la zone. */
export function barresFines(liste, { haut = 'h-58', max: hMax = 38, courant = 'bg-0A62E6', autre = 'bg-23262C' } = {}) {
  const max = Math.max(1, ...liste.map((x) => x.valeur));
  return h(`div fx gap-9 ae ${haut}`, { role: 'img', 'aria-label': liste.filter((x) => x.titre).map((x) => x.titre).join(', ') }, liste.map((x) => {
    const b = h(`div w100 r-6 ${x.courant ? courant : autre}`, { title: x.titre });
    b.style.setProperty('height', `${Math.max(3, Math.round((x.valeur / max) * hMax))}px`);
    return h('div f1 mw0 fx col ac gap-5', b, h('span mut fs-11_5 nw h-15', x.libelle || ''));
  }));
}

// ------------------------------------------------------------------ Documents et montants

export const badgeFichier = (mime) => { const pdf = mime === 'application/pdf'; return h(`span ${pdf ? 'bg-C31522' : 'bg-4B3FD0'} c-fff fs-10_5 fw-700 r-8 p-6-7 fn mnw-34 tc`, pdf ? 'PDF' : mime === 'image/png' ? 'PNG' : 'JPG'); };
export function poidsFichier(octets) {
  const n = Number(octets) || 0;
  if (n < 1024) return `${n}\u00a0o`;
  if (n < 1048576) return `${nombre(Math.round(n / 1024))}\u00a0Ko`;
  return `${(n / 1048576).toFixed(1).replace('.', ',').replace(',0', '')}\u00a0Mo`;
}
export const TYPES_DOCUMENT = {
  carte_grise: 'Carte grise', attestation_assurance: 'Assurance', controle_technique: 'Contrôle technique', constat: 'Constat',
  permis_recto: 'Permis recto', permis_verso: 'Permis verso', attestation_fco: 'Attestation FCO', carte_conducteur: 'Carte conducteur', autre: 'Autre',
};
export const montantLong = (centimes) => euros(centimes, true);
/** « 3 déc. », ou le mois seul quand la date a plus de deux mois. */
export function dateArchive(v) {
  const d = dateDe(v);
  if (!d) return '';
  const age = (Date.now() - d.getTime()) / 864e5;
  if (age < 62) return `${d.getDate()} ${moisCourt(d)}`;
  const mois = new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(d);
  return `${mois.charAt(0).toUpperCase()}${mois.slice(1)}${d.getFullYear() === new Date().getFullYear() ? '' : ` ${d.getFullYear()}`}`;
}

// ------------------------------------------------------------------ Téléphone

/** En-tête d'une feuille de téléphone : poignée, titre, croix (058 à 062). */
export const teteFeuilleM = (titre, sous = null) => [h('i w-40 h-5 r-3 bg-C2C7D1 sfc fn', { 'aria-hidden': 'true' }),
  h('div fx ac gap-12 p-0-2 fn', h('div f1 mw0', h('h1 fs-25 fw-700 ls-n0_03em lh-1_15', titre), sous ? h(`div mut fs-14 mt-2 ${sous instanceof Node ? '' : 'nw ovh ell'}`, sous) : null),
    h('button w-44 h-44 r-22 bg-E3E7EE fx ac jc fn', { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', 17, 2.6)))];

/** En-tête d'une feuille d'ordinateur. */
export const teteFeuille = (titre, sous = null, droite = null) => h('div p-24-28-0 fx as gap-16 fn', h('div f1 mw0', h('h1 fs-23 fw-700 ls-n0_028em', titre), sous ? h('div fs-14 mt-4 c-3B3E45', sous) : null), droite);
export const piedFeuille = (...e) => h('div bdt-1-solid-n08 p-16-28-20 fx ac gap-10 fn', ...e);
export const annuler = () => h('button b', { data: { fermer: '1' } }, 'Annuler');

/** En-tête d'une page intérieure : retour, titre centré, bouton à droite. */
export const tetePage = (titre, sous, retour, droite = null) => h('div fx ac rel jc mnh-44 fn', h('div abs x-0 y-0', boutonRond('chevron-gauche', 'Retour', retour)),
  h(`div tc ${droite ? 'mxw-200' : 'mxw-250'} mw0`, h('h1 fs-17 fw-650 nw ovh ell', titre), sous ? h('div mut fs-12_5 nw ovh ell', sous) : null), droite ? h('div abs rt-0 y-0', droite) : null);

/** Ligne d'une carte du téléphone (64 px). */
export const lignePage = ({ gauche, titre, sous, droite = null, onClick = null }) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-12 mnh-64`, { onClick },
  gauche, h('span f1 mw0', h('b fw-650 db nw ovh ell', titre), sous ? h('span mut fs-13 fx ac gap-7 nw mt-2 ovh', sous) : null), droite);
export const cartePage = (classes, lignes, filet = '') => h(`div wd r-26 bg-w95 fn ${classes}`, lignes.map((l, i) => [i ? hr(filet) : null, l]));
export const titreSection = (texte) => h('h2 fs-15 fw-650 p-0-6-7 c-10233F', texte);
export const chevron = () => h('b fw-650 fs-13 nw', h('span mut fx', ico('chevron-droite', 14, 2.4)));
/** Filtres en capsules du téléphone. options : [[valeur, libellé]]. */
export const capsules = (options, valeur, onChoix) => h('div fx gap-8 m-0-n16 p-0-16 defile-x fn', { role: 'group', 'aria-label': 'Filtres' }, options.map(([v, texte]) => h(`button h-40 r-20 p-0-15 fs-14 fw-600 nw fn ${v === valeur ? 'bg-16171A c-fff' : 'bg-w9 sh-v15'}`, { 'aria-pressed': String(v === valeur), onClick: () => onChoix(v) }, texte)));
/** Choix court dans une feuille ou une page de téléphone. */
export const CHOIX_M = (n) => ({ classes: 'bg-w62 h-46', bouton: 'r-10 fw-600 fs-14_5', colonnes: `repeat(${n}, minmax(0, 1fr))` });
