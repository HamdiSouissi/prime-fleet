// Composants communs de l'interface macOS (docs/DESIGN-MACOS.md § 8).
// h('button go fs-14', { onClick }, 'Ajouter') crée <button class="pf-go pf-fs-14">.
import { plaqueSvg } from './plaque.js';
import { isMobileViewport } from './breakpoints.js';
import { animerToast, estMouvementReduit, fermerNotification, glisserNotification } from './animations.js';
import { Bulle, FeuilleBasse, Forme, REGLAGES, borne, changerHauteur, depart, durer, glisser, noterDepart, optionsDepart, visible } from './mouvement.js';

const NS = 'http://www.w3.org/2000/svg';
const SPRITE = '/assets/icons/icones.svg';
const IMAGES = {
  fourgon: ['/assets/icons/fourgon.svg', 530 / 236],
  voiture: ['/assets/icons/voiture.svg', 530 / 236],
  'anneau-flotte': ['/assets/icons/anneau-flotte.svg', 1],
  'compteur-petit': ['/assets/icons/compteur-petit.svg', 140 / 92],
  'compteur-widget': ['/assets/icons/compteur-widget.svg', 140 / 92],
  'compteur-grand': ['/assets/icons/compteur-grand.svg', 320 / 220],
  'compteur-grand-vide': ['/assets/icons/compteur-grand-vide.svg', 320 / 220],
};

/** Liste de classes sans préfixe → attribut class. */
export function cls(liste) {
  return String(liste).split(/\s+/).filter(Boolean).map((c) => `pf-${c}`).join(' ');
}

function ajouter(parent, enfant) {
  if (enfant === null || enfant === undefined || enfant === false || enfant === '') return;
  if (Array.isArray(enfant)) {
    enfant.forEach((e) => ajouter(parent, e));
    return;
  }
  parent.appendChild(enfant instanceof Node ? enfant : document.createTextNode(String(enfant)));
}

/** Crée un élément : balise et classes sans préfixe, attributs facultatifs, enfants. Aucune insertion de HTML. */
export function h(sel, ...reste) {
  const [balise, ...classes] = sel.trim().split(/\s+/);
  const n = document.createElement(balise);
  if (classes.length) n.className = classes.map((c) => `pf-${c}`).join(' ');
  if (balise === 'button') n.type = 'button';
  let enfants = reste;
  const a = reste[0];
  if (a && typeof a === 'object' && !(a instanceof Node) && !Array.isArray(a)) {
    enfants = reste.slice(1);
    for (const [cle, v] of Object.entries(a)) {
      if (v === null || v === undefined || v === false) continue;
      if (cle.startsWith('on') && typeof v === 'function') n.addEventListener(cle.slice(2).toLowerCase(), v);
      else if (cle === 'css') Object.entries(v).forEach(([p, x]) => n.style.setProperty(p, x));
      else if (cle === 'data') Object.assign(n.dataset, v);
      else if (cle === 'value') n.value = v;
      else n.setAttribute(cle, v === true ? '' : String(v));
    }
  }
  ajouter(n, enfants);
  return n;
}

/** Remplace le contenu d'un élément. */
export function remplir(parent, ...enfants) {
  parent.textContent = '';
  ajouter(parent, enfants);
  return parent;
}

function svg(balise, attrs = {}, enfants = []) {
  const n = document.createElementNS(NS, balise);
  Object.entries(attrs).forEach(([k, v]) => v !== null && v !== undefined && n.setAttribute(k, String(v)));
  enfants.forEach((e) => n.appendChild(e));
  return n;
}

/** Icône du jeu dessiné (icones.svg), image de véhicule ou symbole de la marque. */
export function ico(nom, taille = null, trait = null, classes = '') {
  const c = classes ? cls(classes) : null;
  if (nom === 'logo-volant') {
    const petit = taille !== null && Number(taille) < 24;
    const fichier = `/assets/brand/prime-fleet-symbole${petit ? '-petit' : ''}.svg`;
    const cote = taille === null ? 166 : 116;
    const marge = taille === null ? 25 : 0;
    return svg('svg', { viewBox: `${-marge} ${-marge} ${cote} ${cote}`, width: taille, height: taille, class: c, 'aria-hidden': 'true' },
      [svg('image', { href: fichier, width: 116, height: 116 })]);
  }
  if (IMAGES[nom]) {
    const img = document.createElement('img');
    img.src = IMAGES[nom][0];
    img.alt = '';
    if (c) img.className = c;
    img.style.setProperty('aspect-ratio', String(IMAGES[nom][1]));
    if (taille) img.style.setProperty('width', `${taille}px`);
    return img;
  }
  return svg('svg', { width: taille, height: nom === 'drapeau-france' ? taille * 0.7 : taille, 'stroke-width': trait, class: c, 'aria-hidden': 'true' },
    [svg('use', { href: `${SPRITE}#${nom}` })]);
}

/** Icône d'application colorée : app('sm a-ech', 'app-echeances'). */
export function app(classes, icone) {
  return h(`span app ${classes}`, ico(icone));
}

const COULEURS_AVATAR = ['E08500', '5346D6', '1B8A41', '0A62E6', '0E7F9A', 'C2307A', '6B7280', '8A5A00'];
let tableCrc = null;
function crc32(texte) {
  if (!tableCrc) {
    tableCrc = Array.from({ length: 256 }, (_, n) => {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c >>> 0;
    });
  }
  let crc = 0xffffffff;
  for (const o of new TextEncoder().encode(texte)) crc = tableCrc[(crc ^ o) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Couleur fixe d'une personne, d'après son identifiant (même calcul que le serveur). */
export function couleurPersonne(id) {
  return `#${COULEURS_AVATAR[crc32(String(id || '')) % COULEURS_AVATAR.length]}`;
}

export function initialesDe(prenom = '', nom = '') {
  return `${String(prenom).trim().charAt(0)}${String(nom).trim().charAt(0)}`.toUpperCase();
}

/** Rond avec les initiales. personne : { id, prenom, nom } ; gestionnaire en noir. */
export function avatar(personne, classes = '') {
  const n = h(`span avatar ${classes}`, { 'aria-hidden': 'true' }, personne?.initiales || initialesDe(personne?.prenom, personne?.nom) || '–');
  const couleur = personne?.couleur || (personne?.role === 'gestionnaire' ? '#16171A' : personne?.id ? couleurPersonne(personne.id) : '#8B93A1');
  n.style.setProperty('background', couleur);
  return n;
}

/** Plaque d'immatriculation dessinée. v : texte ou { plaque, departement }. */
export function plaque(v, hauteur = 17) {
  const texte = typeof v === 'object' && v !== null ? v.plaque : v;
  const dep = typeof v === 'object' && v !== null ? v.departement : null;
  if (!texte) return null;
  const n = plaqueSvg(texte, { hauteur, departement: dep || undefined });
  n.classList.add('pf-plq');
  return n;
}

/** Image du véhicule selon sa catégorie. */
export function dessinVehicule(v, classes = '') {
  return ico(v?.categorie === 'voiture' ? 'voiture' : 'fourgon', null, null, classes);
}

export const hr = (classes = '') => h(`hr hr ${classes}`);
export const point = (couleur, classes = '') => {
  const n = h(`span w-9 h-9 rond fn ${classes}`);
  n.style.setProperty('background', couleur);
  return n;
};

/** Pastilles fermer, réduire, agrandir ; branchées par le gestionnaire de fenêtres. */
export function feux(classes = 'p-0-7-12') {
  const trait = (d) => svg('svg', { viewBox: '0 0 13 13', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-linecap': 'round', 'aria-hidden': 'true' }, [svg('path', { d })]);
  return h(`span feux ${classes}`,
    h('button', { 'aria-label': 'Fermer la fenêtre', data: { feu: 'fermer' } }, trait('M4.2 4.2l4.6 4.6M8.8 4.2L4.2 8.8')),
    h('button', { 'aria-label': 'Réduire la fenêtre', data: { feu: 'reduire' } }, trait('M3.6 6.5h5.8')),
    h('button', { 'aria-label': 'Agrandir la fenêtre', data: { feu: 'agrandir' } }, trait('M4.2 8.8l4.6-4.6M5.4 4.2h3.4v3.4')));
}

// ------------------------------------------------------------------ Formats

export const NBSP = '\u00a0';
const fmtEntier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const nb = (s) => s.replace(/[\u202f ]/g, NBSP);
export const nombre = (n) => (n === null || n === undefined ? '—' : nb(fmtEntier.format(n)).replace('-', '−'));
export const km = (n) => (n === null || n === undefined ? '—' : `${nombre(n)}${NBSP}km`);
/** Montant en centimes : « 4 236 € », « 68,40 € ». decimales : true pour toujours deux décimales. */
export function euros(centimes, decimales = null) {
  if (centimes === null || centimes === undefined) return '—';
  const d = decimales === null ? (centimes % 100 === 0 ? 0 : 2) : (decimales ? 2 : 0);
  return `${nb(new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(centimes / 100)).replace('-', '−')}${NBSP}€`;
}
export const euroKm = (centimes, unite = true) => (centimes === null || centimes === undefined ? '—' : `${(centimes / 100).toFixed(2).replace('.', ',')}${NBSP}€${unite ? '/km' : ''}`);
export const pluriel = (n, un, plusieurs = `${un}s`) => `${nombre(n)}${NBSP}${n > 1 ? plusieurs : un}`;
export const virgule = (n, d = 1) => Number(n).toFixed(d).replace('.', ',');

export function dateDe(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  const s = String(v);
  const d = new Date(s.length === 10 ? `${s}T00:00:00` : s.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? null : d;
}
export const isoJour = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const joursEntre = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const majuscule = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const JOURS_COURTS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
export const moisCourt = (d) => COURTS[d.getMonth()];
const premier = (n) => (n === 1 ? '1er' : String(n));
/** « 23 déc. », année ajoutée si ce n'est pas l'année en cours. annee : true, false ou null (automatique). */
export function dateCourte(v, { annee = null, jour = false } = {}) {
  const d = dateDe(v);
  if (!d) return '—';
  const a = annee === null ? d.getFullYear() !== new Date().getFullYear() : annee;
  return `${jour ? `${JOURS_COURTS[d.getDay()]} ` : ''}${premier(d.getDate())}${NBSP}${COURTS[d.getMonth()]}${a ? ` ${d.getFullYear()}` : ''}`;
}
/** « mercredi 23 décembre 2026 ». */
export function dateLongue(v, { jour = true, annee = true } = {}) {
  const d = dateDe(v);
  if (!d) return '—';
  return `${jour ? `${JOURS[d.getDay()]} ` : ''}${premier(d.getDate())} ${MOIS[d.getMonth()]}${annee ? ` ${d.getFullYear()}` : ''}`;
}
export function heure(v, zero = false) {
  const d = dateDe(v);
  return d ? `${zero ? String(d.getHours()).padStart(2, '0') : d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` : '';
}
/** « 4 min », « 1 h », « 8:12 », « hier », « 16 déc. ». */
export function ilYa(v) {
  const d = dateDe(v);
  if (!d) return '';
  const min = Math.floor((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'maintenant';
  if (min < 60) return `${min} min`;
  const j = joursEntre(d, new Date());
  if (j === 0) return min < 120 ? '1 h' : heure(d);
  if (j === 1) return 'hier';
  return dateCourte(d);
}
export const nomCourt = (p) => (p ? `${String(p.prenom || '').trim()}${p.nom ? ` ${String(p.nom).trim().charAt(0).toUpperCase()}.` : ''}` : '');

/** Numéro français : « 06 39 98 12 34 ». Un numéro court à 4 chiffres reste tel quel. */
export function telAffiche(v) {
  const s = String(v || '').replace(/[\s.\-()]/g, '');
  if (/^\d{4}$/.test(s)) return s;
  const m = s.match(/^(?:\+33|0033|0)([1-9]\d{8})$/);
  return m ? `0${m[1]}`.replace(/(\d\d)(?=\d)/g, `$1${NBSP}`) : String(v || '');
}
export function telInternational(v, { court = false } = {}) {
  const s = String(v || '').replace(/[\s.\-()]/g, '');
  if (court && /^\d{4}$/.test(s)) return s;
  const m = s.match(/^(?:\+33|0033|0)([1-9]\d{8})$/);
  return m ? `+33${m[1]}` : s;
}

// ------------------------------------------------------------------ Boutons, choix, interrupteurs

/** Exécute une action en gardant le bouton occupé : cercle de 16 px, second clic ignoré. */
export async function occuper(bouton, action) {
  if (bouton.getAttribute('aria-busy') === 'true') return undefined;
  bouton.setAttribute('aria-busy', 'true');
  const roue = h('span roue');
  bouton.prepend(roue);
  try {
    return await action();
  } finally {
    roue.remove();
    bouton.removeAttribute('aria-busy');
  }
}

function flechesGroupe(groupe) {
  groupe.addEventListener('keydown', (e) => {
    const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!pas) return;
    const b = Array.from(groupe.querySelectorAll('button:not(:disabled)'));
    const i = b.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    b[(i + pas + b.length) % b.length].focus();
  });
}

/** Capsule segmentée (.cap.seg). options : [[valeur, libellé]]. Renvoie l'élément avec .choisir(valeur). */
export function segment(options, valeur, onChange, { classes = '', bouton = '', label = null } = {}) {
  const g = h(`span cap segm ${classes}`, { role: 'group', 'aria-label': label });
  const boutons = options.map(([v, texte]) => h(`button ${bouton}`, { 'aria-pressed': String(v === valeur), data: { v: String(v) }, onClick: () => { if (g.valeur === v) return; g.choisir(v); onChange?.(v); } }, texte));
  g.valeur = valeur;
  g.choisir = (v) => { g.valeur = v; boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === v))); };
  g.append(...boutons);
  flechesGroupe(g);
  return g;
}

/** Choix court dans un formulaire : fond gris, choix blanc (012). */
export function choix(options, valeur, onChange, { classes = 'bg-E6E9EF h-42', colonnes = null, bouton = 'r-10 fw-600 fs-13_5', label = null } = {}) {
  const g = h(`span choix gd r-13 p-3 ${classes}`, { role: 'group', 'aria-label': label });
  g.style.setProperty('grid-template-columns', colonnes || `repeat(${options.length}, auto)`);
  const peindre = (b, on) => { b.className = cls(`${bouton} ${on ? 'bg-fff sh-0-1-4-n18 c-16171A' : 'c-4D5058'}`); b.setAttribute('aria-pressed', String(on)); };
  const boutons = options.map(([v, texte]) => h('button', { onClick: () => { if (g.valeur === v) return; g.choisir(v); onChange?.(v); } }, texte));
  g.choisir = (v) => { g.valeur = v; boutons.forEach((b, i) => peindre(b, options[i][0] === v)); };
  g.append(...boutons);
  g.choisir(valeur);
  flechesGroupe(g);
  return g;
}

/** Interrupteur 46 × 28. onChange peut renvoyer une promesse : en cas d'échec il revient et un message le dit. */
export function interrupteur(actif, onChange, label, { desactive = false } = {}) {
  const b = h('button inter', { role: 'switch', 'aria-checked': String(Boolean(actif)), 'aria-label': label, disabled: desactive }, h('i'));
  b.addEventListener('click', async () => {
    const v = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(v));
    try {
      await onChange?.(v);
    } catch (err) {
      b.setAttribute('aria-checked', String(!v));
      toast('erreur', err?.message || 'Enregistrement impossible');
    }
  });
  b.definir = (v) => b.setAttribute('aria-checked', String(Boolean(v)));
  return b;
}

// ------------------------------------------------------------------ Champs

let numeroChamp = 0;
/** Champ avec libellé au-dessus. controle : input, textarea, liste, segments. */
export function champ(libelle, controle, { aide = null, classes = '', bloc = false } = {}) {
  const cible = controle.matches?.('input, textarea, select') ? controle : controle.querySelector?.('input, textarea, select, button.pf-sl') || controle;
  const estEtiquette = !bloc && cible.matches?.('input, textarea, select');
  const n = h(`${estEtiquette ? 'label' : 'div'} fl ${classes}`, libelle, controle, aide ? (aide instanceof Node ? aide : h('small', aide)) : null);
  if (!estEtiquette && cible.matches?.('button') && !cible.getAttribute('aria-label') && typeof libelle === 'string') cible.dataset.libelle = libelle;
  let msg = null;
  n.erreur = (texte, ton = 'red') => {
    msg?.remove();
    msg = null;
    n.messageErreur = texte || null;
    const estConteneur = controle.classList?.contains('pf-tel')
      || controle.classList?.contains('pf-depot')
      || controle.classList?.contains('pf-depot-ligne')
      || !cible.matches?.('input, textarea, select, button.pf-sl');
    if (!texte) {
      cible.removeAttribute('aria-invalid');
      cible.removeAttribute('aria-describedby');
      controle.classList?.remove('pf-e', 'pf-e-zone');
      return;
    }
    numeroChamp += 1;
    msg = h(`span ${ton} fs-12_5 fw-500`, { id: `pf-err-${numeroChamp}`, role: 'alert' }, texte);
    n.appendChild(msg);
    if (estConteneur) {
      controle.classList?.add(controle.classList?.contains('pf-tel') || controle.classList?.contains('pf-depot') || controle.classList?.contains('pf-depot-ligne') ? 'pf-e' : 'pf-e-zone');
    } else {
      cible.setAttribute('aria-invalid', 'true');
    }
    cible.setAttribute('aria-describedby', msg.id);
  };
  n.messageErreur = null;
  n.controle = controle;
  n.cible = cible;
  n.focaliser = () => { cible.focus?.(); n.scrollIntoView?.({ block: 'nearest' }); };
  return n;
}

const normaliserComparaison = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');

/** Vérifie à la sortie du champ (sans popup), puis à chaque frappe tant que l'erreur existe.
    initial : valeur d'origine non vide à ne pas bloquer si elle n'a pas été modifiée (règle 3). */
export function verifier(champEl, regle, { lire = null, initial = undefined, normaliser = normaliserComparaison } = {}) {
  const lireValeur = lire || (() => (typeof champEl.controle?.lire === 'function' ? champEl.controle.lire() : champEl.cible.value));
  const ref = initial !== undefined && initial !== null && String(initial).trim() !== '' ? normaliser(initial) : null;
  champEl.valide = () => {
    const val = lireValeur();
    if (ref !== null && normaliser(val) === ref) { champEl.erreur(null); return true; }
    const e = regle(val);
    champEl.erreur(e);
    return !e;
  };
  const aErreur = () => Boolean(champEl.cible.getAttribute('aria-invalid') || champEl.controle.classList?.contains('pf-e') || champEl.controle.classList?.contains('pf-e-zone'));
  champEl.cible.addEventListener('blur', (ev) => {
    if (ev.relatedTarget?.matches?.('button[data-principal], button[type="submit"], button.pf-go, button.pf-b.pf-k, button.pf-cta')) return;
    const val = lireValeur();
    if ((val !== '' && val !== null && val !== undefined) || champEl.touche) champEl.valide();
  });
  champEl.cible.addEventListener('input', () => { champEl.touche = true; if (aErreur()) champEl.valide(); });
  champEl.cible.addEventListener('change', () => { champEl.touche = true; if (aErreur()) champEl.valide(); });
  return champEl;
}

/** Valide une liste de champs, met le focus sur le premier en erreur et affiche une seule popup. */
export function toutValide(champs) {
  const faux = champs.filter((c) => c?.isConnected && c.valide && !c.valide());
  if (faux.length) {
    faux[0].focaliser();
    if (faux[0].messageErreur) toast('erreur', faux[0].messageErreur);
  }
  return faux.length === 0;
}

/** Affiche une erreur API sur son champ si err.details.champ est présent, sinon dans la zone, plus une popup toast. */
export function afficherErreurServeur(err, champsMap = {}, { zone = null, defaut = 'Une erreur est survenue.' } = {}) {
  const msg = err?.message || defaut;
  const cle = err?.details?.champ;
  const cible = cle && champsMap?.[cle];
  if (cible) {
    if (typeof cible.erreur === 'function') cible.erreur(msg);
    if (typeof cible.focaliser === 'function') cible.focaliser();
    else cible.input?.focus?.();
  } else if (zone) {
    remplir(zone, h('p red fw-500', { role: 'alert' }, msg));
    zone.scrollIntoView?.({ block: 'nearest' });
  }
  toast('erreur', msg);
  return Boolean(cible);
}

/** Champ téléphone français (026). court=true autorise aussi un numéro court à 4 chiffres (assureur). */
export function champTel(valeur = '', { label = 'Téléphone', court = false, desactive = false } = {}) {
  const grouper = (s) => {
    let c = String(s || '').replace(/[^\d+]/g, '');
    if (c.startsWith('+33')) c = `0${c.slice(3)}`;
    else if (c.startsWith('0033')) c = `0${c.slice(4)}`;
    else if (c.startsWith('+')) return c.slice(0, 30);
    return c.slice(0, 10).replace(/(\d\d)(?=\d)/g, '$1 ');
  };
  const input = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel-national', 'aria-label': label, placeholder: court ? '01 23 45 67 89' : '06 00 00 00 00', value: grouper(valeur), disabled: desactive });
  input.addEventListener('input', () => {
    const avant = input.value.slice(0, input.selectionStart).replace(/\D/g, '').length;
    const fin = input.selectionStart === input.value.length;
    input.value = grouper(input.value);
    if (!fin) {
      let i = 0;
      let vus = 0;
      while (i < input.value.length && vus < avant) { if (/\d/.test(input.value[i])) vus += 1; i += 1; }
      input.setSelectionRange(i, i);
    }
  });
  const n = h('div tel', h('span cc', { 'aria-label': 'Pays : France' }, ico('drapeau-france', 20, null, 'r-3 db'), 'FR'), input);
  n.lire = () => telInternational(input.value, { court });
  n.input = input;
  return n;
}
export function erreurTel(v, { court = false } = {}) {
  const brut = String(v || '').trim();
  if (!brut) return null;
  const s = brut.replace(/[\s.\-()\u00a0\u202f]/g, '');
  if (court && /^\d{4}$/.test(s)) return null;
  if (/^(?:\+33|0033|0)[1-9]\d{8}$/.test(s)) return null;
  return 'Numéro incorrect, par exemple 06 39 98 12 34.';
}
export function erreurEmail(v, { max = 190, obligatoire = true } = {}) {
  const s = String(v || '').trim();
  if (!s) return obligatoire ? 'Indiquez l’adresse e-mail.' : null;
  if (Array.from(s).length > max) return `L’adresse ne doit pas dépasser ${max} caractères.`;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? null : 'Adresse incomplète, par exemple nom@entreprise.fr.';
}
export const KM_MAX = 5000000;
export function erreurKm(v, { obligatoire = false } = {}) {
  if (v === null || v === undefined || String(v).trim() === '') return obligatoire ? 'Indiquez un kilométrage valide.' : null;
  const n = typeof v === 'number' ? v : lireNombre(v);
  if (n === null || Number.isNaN(n) || n < 0 || !Number.isInteger(Math.round(n))) return 'Indiquez un kilométrage valide.';
  if (n > KM_MAX) return 'Le kilométrage ne doit pas dépasser 5 000 000 km.';
  return null;
}
export function erreurAnnee(v) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const max = new Date().getFullYear();
  if (!/^\d{4}$/.test(s)) return `L’année doit être comprise entre 1950 et ${max}.`;
  const n = Number(s);
  return n >= 1950 && n <= max ? null : `L’année doit être comprise entre 1950 et ${max}.`;
}
export function erreurVin(v) {
  const s = String(v ?? '').trim().toUpperCase();
  if (!s) return null;
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(s) ? null : 'Le numéro de série compte 17 caractères, sans I, O ni Q.';
}
export function erreurNomPersonne(v, { libelle = 'Le nom', obligatoire = true, max = 80 } = {}) {
  const s = String(v ?? '').trim();
  if (!s) return obligatoire ? `${libelle} ne peut pas être vide.` : null;
  if (Array.from(s).length > max) return `${libelle} ne doit pas dépasser ${max} caractères.`;
  return /^[\p{L}\s'\u2019-]+$/u.test(s) ? null : `${libelle} ne doit pas contenir de chiffres.`;
}
export function erreurDateNaissance(v) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return 'Vérifiez la date de naissance.';
  const now = new Date();
  const min = new Date(now.getFullYear() - 100, now.getMonth(), now.getDate());
  const max = new Date(now.getFullYear() - 16, now.getMonth(), now.getDate());
  const isoMin = isoJour(min);
  const isoMax = isoJour(max);
  return s >= isoMin && s <= isoMax ? null : 'Vérifiez la date de naissance.';
}
export function erreurPermisDelivre(v, dateNaissance = null) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const auj = isoJour(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s > auj) return 'Vérifiez la date de délivrance.';
  if (dateNaissance && s <= dateNaissance) return 'Vérifiez la date de délivrance.';
  return null;
}
export function erreurSiret(v) {
  const s = String(v ?? '').replace(/\s/g, '');
  if (!s) return null;
  return /^\d{14}$/.test(s) ? null : 'Le SIRET compte 14 chiffres.';
}
export function erreurTva(v) {
  const s = String(v ?? '').replace(/\s/g, '').toUpperCase();
  if (!s) return null;
  return /^FR[0-9A-Z]{2}\d{9}$/.test(s) ? null : 'Numéro incorrect, par exemple FR 12 345678901.';
}
export function erreurLitres(v, { obligatoire = false } = {}) {
  if (v === null || v === undefined || String(v).trim() === '') return obligatoire ? 'Le nombre de litres doit être supérieur à 0.' : null;
  const n = typeof v === 'number' ? v : lireNombre(v);
  if (n === null || Number.isNaN(n) || n <= 0) return 'Le nombre de litres doit être supérieur à 0.';
  if (n > 2000) return 'Le nombre de litres ne doit pas dépasser 2 000.';
  return null;
}
export function erreurDateEcheance(v, { obligatoire = true } = {}) {
  const s = String(v ?? '').trim();
  if (!s) return obligatoire ? 'Choisissez une date.' : null;
  const now = new Date();
  const max = isoJour(new Date(now.getFullYear() + 10, now.getMonth(), now.getDate()));
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= '2000-01-01' && s <= max ? null : 'Vérifiez la date de l’échéance.';
}

/** Champ plaque : majuscules et tirets placés pendant la frappe. */
export function brancherPlaque(input) {
  const formater = (s) => {
    const c = String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (/^\d/.test(c)) return String(s).toUpperCase().replace(/[^A-Z0-9 ]/g, '');
    if (/^[A-Z]{2}\d{0,3}[A-Z]{0,2}$/.test(c)) return [c.slice(0, 2), c.slice(2, 5), c.slice(5, 7)].filter(Boolean).join('-');
    return String(s).toUpperCase().replace(/[^A-Z0-9 -]/g, '');
  };
  input.addEventListener('input', () => { const fin = input.selectionStart === input.value.length; const v = formater(input.value); if (fin && v !== input.value) input.value = v; });
  input.addEventListener('blur', () => { input.value = formater(input.value); });
  return input;
}

/** Zone de texte cliquable pour un champ kilométrique ou monétaire : chiffres seulement. */
export const lireNombre = (v) => { const s = String(v ?? '').replace(/[^\d,.-]/g, '').replace(',', '.'); return s === '' ? null : Number(s); };
export function champNombre(valeur, { suffixe = '', classes = '', attrs = {} } = {}) {
  const f = (v) => { const n = lireNombre(v); return n === null || Number.isNaN(n) ? '' : `${nombre(Math.round(n))}${suffixe}`; };
  const i = h(`input ${classes}`, { inputmode: 'numeric', autocomplete: 'off', value: f(valeur), ...attrs });
  i.addEventListener('focus', () => { const n = lireNombre(i.value); i.value = n === null ? '' : String(n); i.select(); });
  i.addEventListener('blur', () => { i.value = f(i.value); });
  i.lire = () => { const n = lireNombre(i.value); return n === null || Number.isNaN(n) ? null : Math.round(n); };
  return i;
}

/** Liste déroulante : .sl avec menu 265 sur ordinateur, sélecteur du système sur téléphone.
    options : [[valeur, libellé]] ou fonction qui les renvoie. */
export function liste(options, valeur, onChange, { label = null, vide = 'Choisir', classes = '', chevron = 15 } = {}) {
  const lireOptions = () => (typeof options === 'function' ? options() : options);
  const texte = h('span');
  const b = h(`button sl ${classes}`, { 'aria-haspopup': 'listbox', 'aria-label': label }, texte, chevron ? ico('chevron-bas', chevron, 2.2) : null);
  const peindre = () => {
    const o = lireOptions().find(([v]) => v === b.valeur);
    texte.textContent = o ? o[1] : vide;
    b.classList.toggle('pf-ph', !o || (o[1] === vide && isMobileViewport()));
    if (label) b.setAttribute('aria-label', `${label} : ${texte.textContent}`);
  };
  b.definir = (v) => { b.valeur = v; peindre(); };
  const choisir = (v) => { const change = v !== b.valeur; b.definir(v); if (change) onChange?.(v); };
  b.addEventListener('click', () => {
    if (isMobileViewport()) return;
    ouvrirListe(b, lireOptions(), b.valeur, choisir);
  });
  if (isMobileViewport()) {
    const s = h('select natif', { 'aria-label': label });
    const remplirNatif = () => {
      const opts = lireOptions();
      remplir(s, opts.some(([v]) => v === b.valeur) ? null : h('option', { value: '' }, vide), opts.map(([v, t]) => h('option', { value: String(v) }, t)));
      s.value = String(b.valeur ?? '');
    };
    remplirNatif();
    s.addEventListener('focus', remplirNatif);
    s.addEventListener('change', () => { const o = lireOptions().find(([v]) => String(v) === s.value); if (o) choisir(o[0]); });
    b.appendChild(s);
  }
  b.definir(valeur);
  b.lire = () => b.valeur;
  return b;
}

/** Champ de date : .sl avec calendrier 264 sur ordinateur, sélecteur du système sur téléphone. */
export function champDate(valeur, onChange, { label = null, vide = 'Choisir une date', format = (v) => majuscule(dateLongue(v)), min = null, max = null, classes = '', chevron = 15, effacable = false } = {}) {
  const texte = h('span');
  const b = h(`button sl ${classes}`, { 'aria-haspopup': 'dialog', 'aria-label': label }, texte, chevron ? ico('chevron-bas', chevron, 2.2) : null);
  b.definir = (v) => {
    b.valeur = v || null;
    texte.textContent = v ? format(v) : vide;
    b.classList.toggle('pf-ph', !v);
    if (label) b.setAttribute('aria-label', `${label} : ${texte.textContent}`);
  };
  const choisir = (v) => { b.definir(v); onChange?.(v); };
  b.addEventListener('click', () => { if (!isMobileViewport()) ouvrirCalendrier(b, b.valeur, choisir, { min, max }); });
  if (isMobileViewport()) {
    const i = h('input natif', { type: 'date', 'aria-label': label, min, max, value: valeur || '' });
    i.addEventListener('change', () => { if (i.value || effacable) choisir(i.value || null); });
    i.addEventListener('click', () => { try { i.showPicker?.(); } catch { /* le navigateur ouvre lui-même son sélecteur */ } });
    b.appendChild(i);
  }
  b.definir(valeur);
  b.lire = () => b.valeur;
  return b;
}

const DATE_HEURE = /^(\d{1,2})(?:er)?[\s/.-]+(\d{1,2}|[a-z]{3,9})\.?(?:[\s/.-]+(\d{4}))?[\s,]*(?:a\s*)?(\d{1,2})\s*[:h]\s*(\d{2})?$/;
/** Date et heure saisies au clavier (« 12 déc. 2026, 08:47 », « 12/12/2026 8h47 »), ou par le sélecteur du téléphone. Valeur : AAAA-MM-JJ HH:MM. */
export function champDateHeure(valeur, onChange, { label = null, max = null, classes = '' } = {}) {
  const court = (v) => String(v || '').replace('T', ' ').slice(0, 16);
  if (isMobileViewport()) {
    const texte = h('span nw ovh ell');
    const i = h('input natif', { type: 'datetime-local', 'aria-label': label, max: max ? court(max).replace(' ', 'T') : null, value: court(valeur).replace(' ', 'T') });
    const b = h(`button sl ${classes}`, { 'aria-label': label }, texte, ico('chevron-bas', 15, 2.2), i);
    b.definir = (v) => { b.valeur = court(v) || null; texte.textContent = b.valeur ? `${dateCourte(b.valeur)}, ${heure(b.valeur, true)}` : 'Choisir une date'; b.classList.toggle('pf-ph', !b.valeur); };
    i.addEventListener('change', () => { if (i.value) { b.definir(i.value); onChange?.(b.valeur); } });
    i.addEventListener('click', () => { try { i.showPicker?.(); } catch { /* le navigateur ouvre lui-même son sélecteur */ } });
    b.lire = () => b.valeur;
    b.definir(valeur);
    return b;
  }
  const affiche = (v) => (v ? `${dateCourte(v, { annee: true })}, ${heure(v, true)}` : '');
  const i = h(`input ${classes}`, { autocomplete: 'off', placeholder: 'jj/mm/aaaa hh:mm' });
  /** null : vide ; NaN : saisie illisible. */
  i.lire = () => {
    const t = simplifier(i.value).replace(/[\u00a0\u202f]/g, ' ').trim();
    if (!t) return null;
    const m = t.match(DATE_HEURE);
    if (!m) return NaN;
    const mois = /^\d/.test(m[2]) ? Number(m[2]) : MOIS.findIndex((x) => simplifier(x).startsWith(m[2])) + 1;
    const d = new Date(Number(m[3] || new Date().getFullYear()), mois - 1, Number(m[1]), Number(m[4]), Number(m[5] || 0));
    if (!mois || d.getMonth() !== mois - 1 || d.getDate() !== Number(m[1]) || Number(m[4]) > 23 || Number(m[5] || 0) > 59) return NaN;
    return `${isoJour(d)} ${heure(d, true)}`;
  };
  i.definir = (v) => { i.value = affiche(v); };
  i.addEventListener('focus', () => i.select());
  i.addEventListener('blur', () => { const v = i.lire(); if (typeof v === 'string') i.value = affiche(v); });
  i.addEventListener('change', () => { const v = i.lire(); if (typeof v === 'string') onChange?.(v); });
  i.definir(court(valeur));
  return i;
}

// ------------------------------------------------------------------ Couches : menus, listes, calendrier

const racine = () => document.getElementById('app') || document.body;
let couche = null;

export function fermerCouche(rendreFocus = true, { immediat = false } = {}) {
  if (immediat) document.querySelectorAll('.pf-couche.is-sortie').forEach((n) => n.remove());
  if (!couche) return;
  const { el, retour, fin, bulle } = couche;
  couche = null;
  if (immediat) el.remove();
  else {
    el.classList.add('is-sortie');
    el.style.pointerEvents = 'none';
    el.inert = true;
    bulle.fermer().then(() => el.remove());
  }
  fin?.();
  if (rendreFocus && retour?.isConnected) retour.focus({ preventScroll: true });
}

/** Pose un panneau .mn près d'une ancre (élément, rectangle ou point) et le ferme au clic dehors ou avec Échap. */
export function poserCouche(panneau, ancre, { alignement = 'gauche', ecart = 6, teinte = false, x = null, y = null, fin = null, focus = true, de = 0.82, origine = null } = {}) {
  fermerCouche(false, { immediat: true });
  const retour = document.activeElement;
  const el = h(`div couche mac`, panneau);
  if (teinte) el.classList.add('is-teinte');
  el.addEventListener('pointerdown', (e) => { if (e.target === el) { e.preventDefault(); fermerCouche(); } });
  el.addEventListener('contextmenu', (e) => { if (e.target === el) { e.preventDefault(); fermerCouche(); } });
  racine().appendChild(el);
  couche = { el, retour, fin };
  const r = ancre instanceof Element ? ancre.getBoundingClientRect() : ancre;
  const { offsetWidth: l, offsetHeight: ht } = panneau;
  let gauche = x ?? (alignement === 'droite' ? r.right - l : alignement === 'centre' ? r.left + (r.width - l) / 2 : r.left);
  let haut = y ?? r.bottom + ecart;
  if (y === null && haut + ht > window.innerHeight - 8 && r.top - ecart - ht > 8) haut = r.top - ecart - ht;
  gauche = Math.max(8, Math.min(gauche, window.innerWidth - l - 8));
  haut = Math.max(8, Math.min(haut, window.innerHeight - ht - 8));
  panneau.style.setProperty('left', `${Math.round(gauche)}px`);
  panneau.style.setProperty('top', `${Math.round(haut)}px`);
  // Le panneau naît de son ancre : centre ramené dans sa largeur, ou point cliqué.
  const borner = (v, max) => Math.round(borne(v, 0, max));
  const ax = x ?? (r.left ?? r.x ?? 0) + (r.width ?? 0) / 2;
  const ay = r.height ? r.top + r.height / 2 : (y ?? r.top ?? r.y ?? 0);
  const oy = r.height ? (haut + ht / 2 >= ay ? 0 : ht) : ay - haut;
  couche.bulle = new Bulle(panneau, { de, origine: origine ?? `${borner(ax - gauche, l)}px ${borner(oy, ht)}px` });
  couche.bulle.ouvrir(REGLAGES.menu);
  if (focus) (panneau.querySelector('[data-focus], input') || panneau).focus?.({ preventScroll: true });
  return el;
}

document.addEventListener('keydown', (e) => {
  if (!couche) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    fermerCouche();
    return;
  }
  if (e.key === 'Tab') {
    e.stopImmediatePropagation();
    boucleTab(e, couche.el);
    return;
  }
  const pas = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  const items = Array.from(couche.el.querySelectorAll('[role^=menuitem], [role=option]')).filter((b) => !b.disabled && b.offsetParent);
  if (!items.length) return;
  if (pas) {
    e.preventDefault();
    const i = items.indexOf(document.activeElement);
    items[i < 0 ? (pas > 0 ? 0 : items.length - 1) : (i + pas + items.length) % items.length].focus();
    return;
  }
  // Raccourcis affichés dans le menu ouvert : la touche seule suffit, sans bloquer ceux du navigateur.
  if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input, textarea')) {
    const b = items.find((x) => x.dataset.touche && x.dataset.touche === e.key.toLowerCase());
    if (b) { e.preventDefault(); b.click(); }
  }
}, true);

/** Menu (015, 261, 262, 270). entrees : { label, raccourci, action, danger, desactive } ou 'sep'. */
export function ouvrirMenuListe(ancre, entrees, { largeur = 236, label = null, ...pos } = {}) {
  const m = h('div mn', { role: 'menu', 'aria-label': label, tabindex: '-1', css: { width: `${largeur}px` } });
  entrees.filter(Boolean).forEach((e) => {
    if (e === 'sep') { m.appendChild(hr('m-6-11')); return; }
    const touche = e.raccourci?.match(/^⌘(.)$/)?.[1]?.toLowerCase();
    m.appendChild(h(`button ${e.danger ? 'red' : ''}`, {
      role: 'menuitem', disabled: e.desactive, data: touche ? { touche } : {}, onClick: () => { fermerCouche(); if (ancre instanceof Element) noterDepart(ancre); e.action?.(); },
    }, h('span', e.label), h('span mut', e.raccourci || '')));
  });
  const premierBouton = m.querySelector('button:not(:disabled)');
  premierBouton?.classList.add('pf-h');
  poserCouche(m, ancre, pos);
  m.addEventListener('keydown', (e) => { if (e.key === 'Enter' && document.activeElement === m) premierBouton?.click(); });
  return m;
}

/** Liste ouverte sous un champ (265). */
export function ouvrirListe(ancre, options, valeur, onChoix, { largeur = 0 } = {}) {
  const r = ancre.getBoundingClientRect();
  const m = h('div mn', { role: 'listbox', tabindex: '-1', css: { width: `${Math.max(largeur, Math.round(r.width))}px` } });
  options.forEach(([v, texte]) => {
    const on = v === valeur;
    const b = h(`button ${on ? 'h' : ''}`, { role: 'option', 'aria-selected': String(on), onClick: () => { fermerCouche(); onChoix(v); } },
      h('span ovh ell', texte), h('span', on ? ico('coche', 15, 2.6) : null));
    if (on) b.dataset.focus = '1';
    m.appendChild(b);
  });
  poserCouche(m, ancre, { ecart: 13, focus: false, alignement: largeur > r.width ? 'droite' : 'gauche' });
  m.focus({ preventScroll: true });
  m.querySelector('[data-focus]')?.scrollIntoView({ block: 'nearest' });
  let tampon = '';
  let minuteur = 0;
  m.addEventListener('keydown', (e) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
    tampon += e.key.toLowerCase();
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { tampon = ''; }, 700);
    Array.from(m.children).find((b) => b.textContent.toLowerCase().startsWith(tampon))?.focus();
  });
}

/** Mois du calendrier : cases des jours avec lundi en premier. */
export function casesMois(annee, mois) {
  const decalage = (new Date(annee, mois, 1).getDay() + 6) % 7;
  const nbJours = new Date(annee, mois + 1, 0).getDate();
  return { decalage, nbJours };
}

/** Calendrier (264). */
export function ouvrirCalendrier(ancre, valeur, onChoix, { min = null, max = null } = {}) {
  const base = dateDe(valeur) || dateDe(min && isoJour(new Date()) < min ? min : isoJour(new Date()));
  let a = base.getFullYear();
  let m = base.getMonth();
  const p = h('div mn menu-calendrier w-290 p-12 r-24', { role: 'dialog', 'aria-label': 'Choisir une date', tabindex: '-1' });
  const peindre = (focusJour = null) => {
    const { decalage, nbJours } = casesMois(a, m);
    const aller = (d) => { const x = new Date(a, m + d, 1); a = x.getFullYear(); m = x.getMonth(); peindre(); };
    remplir(p,
      h('div fx ac gap-6',
        h('b fw-650 f1 fs-15 pl-8', { 'aria-live': 'polite' }, `${majuscule(MOIS[m])} ${a}`),
        h('button soft w-32 h-32 r-16 p-0 fx ac jc', { 'aria-label': 'Mois précédent', onClick: () => aller(-1) }, ico('chevron-gauche', 15, 2.4)),
        h('button soft w-32 h-32 r-16 p-0 fx ac jc', { 'aria-label': 'Mois suivant', onClick: () => aller(1) }, ico('chevron-droite', 15, 2.4))),
      h('div gd gc-x7 gap-3 jic ac p-8-4-4',
        ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => h('span mut fs-11_5 fw-600', j)),
        Array.from({ length: decalage }, () => h('span')),
        Array.from({ length: nbJours }, (_, i) => {
          const iso = isoJour(new Date(a, m, i + 1));
          const on = iso === valeur;
          const interdit = (min && iso < min) || (max && iso > max);
          return h(`button w-34 h-34 r-17 fs-13_5 ${on ? 'fw-700 bg-16171A c-fff' : 'fw-500'} ${interdit ? 'c-A5A9B2' : ''}`, {
            disabled: interdit, data: { iso }, 'aria-label': dateLongue(iso), 'aria-pressed': on ? 'true' : null,
            onClick: () => { fermerCouche(); onChoix(iso); },
          }, String(i + 1));
        })));
    if (focusJour) p.querySelector(`[data-iso="${focusJour}"]`)?.focus();
  };
  peindre();
  p.addEventListener('keydown', (e) => {
    const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!pas) return;
    e.preventDefault();
    const d = dateDe(document.activeElement?.dataset?.iso || valeur || isoJour(new Date()));
    d.setDate(d.getDate() + (document.activeElement?.dataset?.iso ? pas : 0));
    a = d.getFullYear();
    m = d.getMonth();
    peindre(isoJour(d));
  });
  poserCouche(p, ancre, { ecart: 14 });
}

// ------------------------------------------------------------------ Feuilles et alertes

const FOCUSABLES = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
function boucleTab(e, zone) {
  const f = Array.from(zone.querySelectorAll(FOCUSABLES)).filter((x) => x.offsetParent !== null || x === document.activeElement);
  if (!f.length) { e.preventDefault(); return; }
  const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
}

const feuilles = [];
/** Feuille du dessus : { modifie } vrai s'il faut confirmer avant de quitter. */
export const feuilleOuverte = () => feuilles[feuilles.length - 1] || null;

const OMBRE_FEUILLE = '0 0 0 .5px rgba(8,16,36,.3),0 40px 100px rgba(8,18,42,.42),0 8px 24px rgba(8,18,42,.16)';
const OMBRE_FEUILLE_M = '0 -10px 40px rgba(8,18,42,.3)';
/** Pop-up en train de se fermer, et voir() de celui qui fait reculer l'arrière-plan. */
const sortants = new Set();
const ouverts = new WeakMap();
let reculDe = null;
/** Recul affiché en ce moment, de 0 à 1 : un pop-up qui en suit un autre le garde. */
let reculActuel = 0;

/** Arrière-plan qui recule : la scène sur ordinateur, la page visible sur téléphone. Origine : 50 % et 46 % de l'écran. */
function preparerRecul(mobile, facteur) {
  const el = mobile ? Array.from(document.querySelectorAll('.pf-pages .pf-page')).filter(visible).at(-1) : document.querySelector('.pf-scene');
  if (!el) return null;
  const rect = () => { const t = el.style.transform; el.style.transform = 'none'; const r = el.getBoundingClientRect(); el.style.transform = t; return r; };
  const r = rect();
  const origine = `${window.innerWidth / 2 - r.left}px ${window.innerHeight * 0.46 - r.top}px`;
  const poser = (p) => {
    reculActuel = p;
    if (p > 0.001 && !estMouvementReduit()) {
      el.style.transformOrigin = origine;
      el.style.transform = `scale(${1 - facteur * borne(p)})`;
    } else {
      el.style.removeProperty('transform');
      el.style.removeProperty('transform-origin');
    }
  };
  return { el, poser };
}

/**
 * Mouvement d'un pop-up selon son type (docs/animations-macos/PROMPT.md, étape 3).
 * Renvoie { r, forme, ouvrir(), fermer(vitesse), tirer(dy), revenir(vitesse), voir(p) }.
 */
function mouvementVoile(noeud, dim, { mobile, source, sorte, premier }) {
  const al = noeud.classList.contains('pf-al');
  const vignette = noeud.classList.contains('pf-visionneuse');
  const detail = sorte === 'detail';
  const bas = mobile && !al && !vignette && !(detail && source);
  const enForme = !al && !bas && Boolean(source) && (vignette || noeud.classList.contains('pf-feuille'));
  let facteur = 0;
  if (premier && !al && !vignette && !noeud.classList.contains('pf-ecran-plein')) facteur = mobile ? 0.06 : (detail ? 0 : 0.018);
  const recul = facteur ? preparerRecul(mobile, facteur) : null;
  // Un autre pop-up vient de reculer l'arrière-plan : il reste où il est au lieu de revenir puis de repartir.
  let garde = reculDe ? reculActuel : 0;
  let rapport = 1;
  const voir = (p) => {
    if (p >= 1) { garde = 0; rapport = 1; }
    if (p >= 1) dim.style.removeProperty('opacity'); else dim.style.opacity = String(p);
    if (recul && reculDe === voir) recul.poser(borne(garde ? garde + (1 - garde) * p : p * rapport));
  };
  if (recul) reculDe = voir;
  // Fermé avant la fin de l'ouverture : le recul repart de sa valeur affichée et finit à zéro.
  const lacherRecul = (p) => { if (garde && p > 0) { const total = garde + (1 - garde) * p; garde = 0; rapport = total / p; } };

  if (enForme) {
    const style = getComputedStyle(noeud);
    const forme = new Forme(noeud, {
      rayon: parseFloat(style.borderTopLeftRadius) || 0, rayonBas: parseFloat(style.borderBottomLeftRadius) || 0,
      ombre: mobile ? OMBRE_FEUILLE_M : OMBRE_FEUILLE, voir, recule: recul?.el ?? null,
    });
    const noeudSource = typeof source === 'function' ? source() : source;
    forme.partir(source, optionsDepart(noeudSource));
    const suffixe = mobile && detail ? 'M' : '';
    const famille = detail ? 'widget' : 'formulaire';
    return {
      r: forme.r, forme, voir, lacherRecul,
      ouvrir: () => forme.ouvrir(REGLAGES[`${famille}Ouvrir${suffixe}`]),
      fermer: (v) => forme.fermer(REGLAGES[`${famille}Fermer${suffixe}`], v ? -borne(v, 0, 2) / 700 : null),
      tirer: (dy) => forme.tirer(dy),
      revenir: (v) => forme.relacher(v),
    };
  }
  if (bas) {
    const f = new FeuilleBasse(noeud, { voir });
    return {
      r: f.r, voir, lacherRecul,
      // Reprise d'une fermeture : la feuille repart d'où elle en est.
      ouvrir: () => (f.r.p > 0 ? (f.rendre(f.r.p), f.r.vers(1, REGLAGES.feuilleOuvrir)) : f.ouvrir()),
      fermer: (v) => f.fermer(v),
      tirer: (dy) => f.tirer(dy),
      revenir: () => f.revenir(),
    };
  }
  const b = new Bulle(noeud, { de: al && mobile ? 1.12 : 0.9, voir });
  return {
    r: b.r, voir, lacherRecul,
    ouvrir: () => b.ouvrir(al && mobile ? REGLAGES.alerteM : REGLAGES.alerte),
    fermer: () => b.fermer(al && mobile ? REGLAGES.alerteFermerM : REGLAGES.bulleFermer),
    tirer: (dy) => noeud.style.setProperty('transform', `translateY(${dy}px)`),
    revenir: () => noeud.style.removeProperty('transform'),
  };
}

/**
 * Le contenu d'un pop-up ouvert change de hauteur (clic ou données qui arrivent) : le bas suit sur un ressort.
 * dans : un nœud du pop-up. Pop-up fermé ou encore en mouvement : le changement est immédiat.
 */
export function enDouceur(dans, modifier) {
  const feuille = dans.closest?.('.pf-feuille');
  const o = feuille && ouverts.get(feuille);
  if (!o || !feuille.isConnected || o.bouge) { modifier(); return; }
  changerHauteur(feuille, modifier, { bas: o.mobile });
}

/**
 * Affiche une feuille ou une alerte (nœud .feuille ou .al) sur un voile.
 * Options : label, onFermer, modifie() → true pour demander « Quitter sans enregistrer ? », focus, fermable,
 * depuis (élément, ou fonction qui le retrouve) d'où le pop-up naît, sorte: 'detail' pour le détail d'un widget.
 */
export function ouvrirVoile(noeud, { label = null, onFermer = null, modifie = null, focus = true, fermable = true, role = null, objet = null, signal = null, depuis = null, sorte = null } = {}) {
  // Le départ se mesure avant de poser le voile.
  const source = typeof depuis === 'function' && visible(depuis()) ? depuis : depart(depuis);
  const premier = !document.querySelector('.pf-voile:not(.is-sortie)');
  fermerCouche(false);
  const mobile = isMobileViewport();
  const retour = document.activeElement;
  const dim = h('div dim');
  const voile = h('div voile mac', { data: { voile: '1' } }, dim, noeud);
  noeud.setAttribute('role', role || (noeud.classList.contains('pf-al') ? 'alertdialog' : 'dialog'));
  noeud.setAttribute('aria-modal', 'true');
  noeud.tabIndex = -1;
  if (label) noeud.setAttribute('aria-label', label);
  else {
    const titre = noeud.querySelector('h1, h2');
    if (titre) { numeroChamp += 1; titre.id = titre.id || `pf-titre-${numeroChamp}`; noeud.setAttribute('aria-labelledby', titre.id); }
  }
  let ferme = false;
  let fin = null;
  let vitesse = null;
  let cache = null;
  let mouvement = null;
  let base = 0;
  const nom = noeud.getAttribute('aria-label') || noeud.querySelector('h1, h2')?.textContent || '';
  const sortant = { nom, retour, voile, source: typeof source === 'function' ? source() : source, r: null, terminer: null };
  const o = {
    noeud, voile, mobile,
    /** Vrai tant que le pop-up bouge. */
    get bouge() { return mouvement ? (mouvement.forme ? mouvement.forme.bouge : mouvement.r.p !== 1 || mouvement.r.cible !== 1) : true; },
    /** Ferme tout de suite pour la logique ; l'écran suit. Renvoie la promesse de la fin du mouvement. */
    fermer(valeur) {
      if (ferme) return fin;
      ferme = true;
      const immediat = valeur?.immediat === true;
      const i = feuilles.indexOf(o);
      if (i >= 0) feuilles.splice(i, 1);
      voile.classList.add('is-sortie');
      voile.style.setProperty('pointer-events', 'none');
      const { forme, voir } = mouvement;
      mouvement.lacherRecul(mouvement.r.p);
      const retirer = () => {
        if (reculDe === voir) { voir(0); reculDe = null; }
        forme?.detruire();
        cache?.style.removeProperty('opacity');
        voile.remove();
        sortants.delete(sortant);
      };
      sortant.r = mouvement.r;
      sortant.terminer = () => { mouvement.r.poser(0); retirer(); };
      sortants.add(sortant);
      if (immediat) {
        // La suite (une fenêtre) reprend la forme : seul le voile s'efface encore.
        forme?.liberer();
        noeud.remove();
        fin = durer(estMouvementReduit() ? REGLAGES.reduit : 220, (q) => voir(1 - q)).then(retirer);
      } else {
        fin = Promise.resolve(mouvement.fermer(vitesse)).then(retirer);
      }
      voile.inert = true;
      // Le bouton de départ, encore vide à l’écran, reprend tout de suite les clics et le focus.
      cache = immediat ? null : forme?.source ?? null;
      if (cache) { cache.style.removeProperty('visibility'); cache.style.opacity = '0'; }
      // Une fenêtre reprend la forme (immédiat) : elle prend aussi le focus.
      if (!immediat && retour?.isConnected) {
        retour.focus({ preventScroll: true });
      }
      onFermer?.(immediat ? undefined : valeur);
      return fin;
    },
    async demander() {
      if (!fermable) return;
      if (modifie?.() && !(await confirmer({
        icone: ['a-fac', 'app-factures'], titre: 'Quitter sans enregistrer\u00a0?',
        texte: objet ? `Les modifications de ${objet} seront perdues.` : 'Les modifications seront perdues.', annuler: 'Quitter', action: 'Continuer la saisie', inverse: true,
      }))) return;
      o.fermer();
    },
  };
  dim.addEventListener('pointerdown', (e) => { e.preventDefault(); if (mobile || !modifie) o.demander(); });
  // Le focus peut retomber sur la page quand un bouton de la feuille est remplacé : Échap et Tab restent à la feuille.
  const secours = (e) => {
    if (!voile.isConnected) { document.removeEventListener('keydown', secours, true); return; }
    if (e.target !== document.body || [...document.querySelectorAll('.pf-voile:not(.is-sortie)')].at(-1) !== voile) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); o.demander(); } else if (e.key === 'Tab') { e.preventDefault(); noeud.focus({ preventScroll: true }); }
  };
  document.addEventListener('keydown', secours, true);
  voile.addEventListener('keydown', (e) => {
    if (feuilleOuverte() !== o || couche) return;
    if (e.key === 'Tab') boucleTab(e, noeud);
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); o.demander(); } else if (e.key === 'Enter' && !e.target.matches('textarea, button, a, select')) {
      const b = noeud.querySelector('[data-principal]');
      if (b && !b.classList.contains('pf-d')) { e.preventDefault(); b.click(); }
    }
  });
  noeud.addEventListener('click', (e) => { if (e.target.closest('[data-fermer]')) o.demander(); });
  if (mobile) {
    glisser(noeud, {
      refuser: (e) => {
        const corps = e.target.closest('.pf-corps');
        return Boolean((corps && corps.scrollTop > 0) || e.target.closest('input, textarea, select'));
      },
      debut: () => { base = o.pli?.r.p ?? 0; },
      // Vers le haut, le champ replié se déplie sous le doigt ; vers le bas, il se replie avant que la feuille parte.
      bouger: (dy) => mouvement.tirer(o.pli ? o.pli.tirer(dy, base) : Math.max(0, dy)),
      lacher: (dy, v) => {
        let tire = dy;
        if (o.pli) {
          tire = dy - base * o.pli.hauteur();
          if (tire <= 0) {
            mouvement.revenir(v);
            const ouvert = v < -0.4 || (v <= 0.4 && o.pli.r.p > 0.5);
            o.pli.vers(ouvert, true, -v / o.pli.hauteur());
            o.surPli?.(ouvert);
            return;
          }
          o.pli.vers(false, true);
          o.surPli?.(false);
        }
        const partir = fermable && (tire > 120 || v > 0.6);
        // Pendant « Quitter sans enregistrer ? », la feuille revient à sa place.
        if (!partir || modifie?.()) mouvement.revenir(v); else vitesse = v;
        if (partir) o.demander();
      },
    });
  }
  // Rouvert pendant sa fermeture : le pop-up repart d'où l'ancien en est.
  const noeudSource = typeof source === 'function' ? source() : source;
  const reprise = Array.from(sortants).find((s) => s.nom === nom && s.r.p < 1 && ((retour !== document.body && s.retour === retour) || (noeudSource && s.source === noeudSource)));
  const elan = reprise ? { p: reprise.r.p, v: reprise.r.v } : null;
  reprise?.terminer();
  racine().appendChild(voile);
  feuilles.push(o);
  ouverts.set(noeud, o);
  mouvement = mouvementVoile(noeud, dim, { mobile, source, sorte, premier });
  if (elan) { mouvement.r.p = borne(elan.p); mouvement.r.v = elan.v; }
  mouvement.ouvrir();
  const cible = focus && !mobile ? noeud.querySelector('[data-focus], input:not([type=hidden], .pf-natif), textarea') : null;
  (cible || noeud).focus({ preventScroll: true });
  signal?.addEventListener('abort', () => o.fermer(), { once: true });
  return o;
}

/** Alerte (013, 014, 017). Renvoie une promesse : true si l'action est confirmée. */
export function confirmer({ icone = ['a-sin', 'app-sinistres'], titre, texte, note = null, contenu = null, annuler = 'Annuler', action, danger = false, inverse = false, pile = false, classes = '', compact = false, verifier: verif = null, personne = null }) {
  return new Promise((resoudre) => {
    const mobile = isMobileViewport();
    const gros = mobile ? `h-50 r-25 ${compact ? 'fs-15_5' : 'fs-16'}` : '';
    let o = null;
    let reponse = inverse ? true : false;
    const finir = (v) => { reponse = v; o.fermer(); };
    const bAnnuler = annuler ? h(`button b ${gros}`, { onClick: () => finir(inverse) }, annuler) : null;
    const bAction = h(`button b ${danger ? 'd' : 'k'} ${gros}`, { data: { principal: '1' }, onClick: async () => { if (verif && !(await verif(bAction))) return; finir(!inverse); } }, action);
    const al = h(`section al ${mobile ? (compact ? 'r-30 mt-12' : 'r-34 mb-78') : classes}`,
      personne ? avatar(personne, 'w-60 h-60 fs-21') : app('w-60 h-60 r-18 '.concat(icone[0]), icone[1]),
      h(`h2 ${mobile ? 'm-16-0-8' : 'm-18-0-8'} fs-21`, titre),
      (Array.isArray(texte) ? texte : [texte]).filter(Boolean).map((t, i) => h(`p ${i ? 'mt-8' : ''} ${mobile ? 'fs-15' : ''}`, t)),
      note ? h('p mut mt-8 fs-13', note) : null,
      contenu,
      pile ? h('div mt-22 fx col gap-9', bAction, bAnnuler) : h(`div gd ${bAnnuler ? 'gc-1fr-1fr' : ''} gap-10 ${mobile ? 'mt-20' : 'mt-22'}`, bAnnuler, bAction));
    if (inverse) reponse = false;
    o = ouvrirVoile(al, { focus: Boolean(contenu), onFermer: () => resoudre(reponse) });
    if (!contenu) (danger ? bAnnuler || bAction : bAction).focus({ preventScroll: true });
  });
}

/** Actions au bas du téléphone (283, 282, 118, 125). entrees : { icone, label, danger, desactive, action }. */
export function ouvrirActions(titre, entrees) {
  const ouvreur = depart();
  const o = ouvrirVoile(h('div actions-m fx col gap-10',
    h('div r-28 bg-w97 p-4-18 sh-v26', h('div mut tc p-12-0 fs-13_5 fw-600', titre), entrees.filter(Boolean).map((e) => [hr(), h(`button ${e.danger ? 'red' : ''} h-56 w100 fx ac gap-15 fs-16_5 fw-550`,
      { disabled: e.desactive, onClick: () => { o.fermer(); noterDepart(ouvreur); e.action(); } }, h(`span ${e.danger ? 'red' : 'blu'} fx`, ico(e.icone, 21, 2)), e.label)])),
    h('button h-54 r-27 bg-fff fs-16_5 fw-650', { data: { fermer: '1' } }, 'Annuler')), { label: titre });
  return o;
}

/** Choix au bas du téléphone (083). options : [[valeur, libellé, nombre]]. */
export function ouvrirChoixBas(label, options, valeur, onChoix) {
  const o = ouvrirVoile(h('div actions-m fx col gap-10',
    h('div wd r-28 bg-w97 p-6-18', { role: 'group', 'aria-label': label }, options.map(([v, texte, n], i) => [i ? hr() : null, h(`button h-56 w100 fx ac fs-17 ${v === valeur ? 'fw-650' : 'fw-500'}`,
      { 'aria-pressed': String(v === valeur), onClick: () => { o.fermer(); onChoix(v); } }, h('span f1 tl', texte), v === valeur ? h('span blu', ico('coche', 20, 2.6)) : n === null || n === undefined ? null : h('span mut', nombre(n)))])),
    h('button b h-56 r-28 fs-17 bg-fff', { data: { fermer: '1' } }, 'Annuler')), { label });
  return o;
}

/** Appui long sur une ligne du téléphone : ouvre ses actions sans déclencher le toucher simple. */
export function appuiLong(noeud, action) {
  let minuteur = 0;
  let fait = false;
  let depart = null;
  const arreter = () => { clearTimeout(minuteur); minuteur = 0; };
  const lancer = () => { arreter(); if (fait) return; fait = true; navigator.vibrate?.(10); action(); };
  noeud.addEventListener('pointerdown', (e) => { fait = false; depart = [e.clientX, e.clientY]; arreter(); if (e.button === 0) minuteur = setTimeout(lancer, 500); });
  noeud.addEventListener('pointermove', (e) => { if (depart && Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) > 10) arreter(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => noeud.addEventListener(t, arreter));
  noeud.addEventListener('contextmenu', (e) => { e.preventDefault(); lancer(); });
  noeud.addEventListener('click', (e) => { if (fait) { fait = false; e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true });
  noeud.classList.add('pf-appui-long');
  return noeud;
}

/** « La facture n'est pas partie » (014) : le serveur ne répond pas, la photo reste prête à renvoyer. */
export const serveurMuet = (err) => !err?.status || err.status >= 500;
export const factureNonPartie = () => confirmer({ icone: ['a-sin', 'ico-nuage'], titre: 'La facture n’est pas partie', texte: 'Le serveur ne répond pas. La photo est gardée\u00a0: vous pouvez réessayer sans la reprendre.', annuler: 'Plus tard', action: 'Réessayer' });

// ------------------------------------------------------------------ Messages courts (020, 023) et bannières (018)

const TOASTS = {
  reussite: ['bg-1F9A48', 'coche', 4000], encours: ['', 'chargement-message', 0], info: ['bg-0A62E6', 'info-message', 4000],
  attention: ['bg-B86A00', 'attention-message', 6000], erreur: ['bg-D8152A', 'croix', 0], horsligne: ['bg-5F6673', 'reseau', 0],
};
let toastActif = null;

/** Une seule capsule à la fois. type : reussite, encours, info, attention, erreur, horsligne. */
export function toast(type, titre, detail = null, { action = null, onAction = null, dure = false, compact = false } = {}) {
  toastActif?.retirer(true);
  const [fond, icone, duree] = TOASTS[type];
  const mobile = isMobileViewport();
  const rond = h(`span r ${fond} ${mobile ? 'w-44 h-44' : ''}`, type === 'encours' ? ico(icone, mobile ? 34 : 30, null, 'tourne') : ico(icone, mobile ? 23 : 19, mobile ? 2.8 : 2.6));
  const bouton = action ? h('button', { onClick: () => { t.retirer(); onAction?.(); } }, action) : null;
  const n = mobile && compact
    ? h('div ts ts-court h-auto mnh-58 r-29 p-9-18-9-10', h(`span w-34 h-34 rond ${fond} c-fff fx ac jc fn`, ico(icone, 18, 3)), h('span f1 wn', h('b db fw-650', titre), detail ? h('small', detail) : null), bouton)
    : mobile
    ? h('div ts w100 h-auto mnh-72 r-35 p-10-20-10-13 gap-13', rond, h('span f1 lh-1_3 fs-16 wn', titre, detail ? h('small db fs-14', detail) : null), bouton)
    : h(`div ts ${bouton ? '' : 'pr-22'}`, rond, h('span', titre, detail ? ' ' : null, detail ? h('small', `${NBSP}${detail}`) : null), bouton);
  const hote = racine().querySelector('.pf-toasts') || racine().appendChild(h('div toasts mac'));
  n.setAttribute('role', type === 'erreur' ? 'alert' : 'status');
  hote.replaceChildren(n);
  animerToast(n);
  let minuteur = 0;
  const t = {
    el: n,
    retirer(immediat = false) {
      clearTimeout(minuteur);
      if (toastActif === t) toastActif = null;
      if (immediat) n.remove(); else Promise.resolve(animerToast(n, { sortir: true })).finally(() => n.remove());
    },
  };
  toastActif = t;
  if (type === 'erreur' && !action) n.addEventListener('click', () => t.retirer());
  const d = dure ? 0 : type === 'erreur' && !action ? 8000 : duree;
  if (d) minuteur = setTimeout(() => t.retirer(), d);
  return t;
}

/** Carte de notification, commune aux bannières et au centre (018, 019, 022). */
export function carteNotification(n, { banniere = false, mobile = false } = {}) {
  const taille = mobile ? 'h-44 r-22' : 'h-34 r-17';
  const style = banniere ? (n.urgent ? 'bg-v6' : 'bg-v7') : mobile ? 'r-24 bg-w93' : 'bg-w9 backdr-none sh-v6 r-22 p-12';
  const boutons = (n.actions || []).slice(0, 2).map((a, i) => h(`button b ${i === 0 ? 'k' : ''} ${taille} fs-13 p-0-14`, { onClick: (e) => { e.stopPropagation(); a.action(); } }, a.label));
  return h(`article nt ${style}`, { onClick: n.ouvrir ? () => n.ouvrir() : null },
    app(`sm ${n.icone[0]}`, n.icone[1]),
    h('div f1 mw0',
      h('div fx jb gap-8', h(`span ${n.ton || 'blu'} fs-12_5 fw-600`, n.categorie), h('span mut fs-12_5', n.heure)),
      h('b db fs-14_5 lh-1_3 mt-1', n.titre),
      n.texte ? h('div fs-13_5 c-3B3E45 lh-1_38 mt-1', n.texte) : null,
      boutons.length ? h('div fx gap-8 mt-11', boutons) : null));
}

/** Bannière en haut à droite : trois au plus, l'urgente en haut et permanente, les autres 8 secondes. */
export function banniere(n) {
  const hote = racine().querySelector('.pf-bannieres') || racine().appendChild(h('div bannieres mac', { 'aria-live': 'polite' }));
  let minuteur = 0;
  const retirer = () => { clearTimeout(minuteur); Promise.resolve(fermerNotification(carte)).finally(() => carte.remove()); };
  const entourer = (f) => () => { retirer(); f?.(); };
  const carte = carteNotification({ ...n, ouvrir: entourer(n.ouvrir), actions: (n.actions || []).map((a) => ({ ...a, action: entourer(a.action) })) }, { banniere: true });
  if (n.urgent) hote.prepend(carte); else hote.appendChild(carte);
  while (hote.children.length > 3) hote.lastElementChild.remove();
  glisserNotification(carte);
  if (!n.urgent) {
    const armer = () => { clearTimeout(minuteur); minuteur = setTimeout(retirer, 8000); };
    carte.addEventListener('mouseenter', () => clearTimeout(minuteur));
    carte.addEventListener('mouseleave', armer);
    armer();
  }
  return { retirer };
}

// ------------------------------------------------------------------ Chargement, erreur, état vide

export const os = (classes) => h(`span db bg-os os-vie ${classes}`, { 'aria-hidden': 'true' });
export const ligneOs = (haut = 'h-66 p-0-12-0-9 gap-11') => h(`div ${haut} fx ac`, os('w-66 h-46 r-12 fn'), h('div f1 fx col gap-9', os('w-62pc h-12 r-6'), os('w-44pc h-10 r-6')));

/** Liste en chargement sur téléphone (293). */
export const carteOs = (n = 6) => h('div wd r-26 p-2-16 bg-w95 fn', { 'aria-busy': 'true' }, Array.from({ length: n }, (_, i) => [i ? hr() : null, ligneOs('h-72 gap-12')]));

/** Détail en chargement (278). */
export const detailOs = () => [
  h('div h-250 bg-E9EEF6'),
  h('div p-20-28 fx col gap-14', { 'aria-busy': 'true' }, os('w-46pc h-26 r-9'), os('w-30pc h-12 r-6'),
    h('div gd gc-m3 gap-12', os('w100 h-96 r-18'), os('w100 h-96 r-18'), os('w100 h-96 r-18')),
    h('div gd gc-m2 gap-12', os('w100 h-190 r-18'), os('w100 h-190 r-18'))),
];

/** Bloc central : état vide ou erreur (040, 279). */
export function etatCentral({ icone = ['a-sin', 'ico-nuage'], titre, texte, bouton = null, onClick = null, lien = null, onLien = null, classes = 'p-0-26-40' }) {
  return h(`div f1 fx col ac jc tc ${classes}`,
    app(`${icone[0]} w-70 h-70 r-21`, icone[1]),
    h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', titre),
    texte ? h('p c-3B3E45 lh-1_45 mxw-320', texte) : null,
    bouton || lien ? h('div mt-18 fx col gap-9 ac', bouton ? h('button go h-42 r-21 p-0-20', { onClick }, bouton) : null, lien ? h('button lk', { onClick: onLien }, lien) : null) : null);
}
export const erreurChargement = (quoi, reessayer, classes) => etatCentral({ titre: `Impossible de charger ${quoi}`, texte: 'Le serveur ne répond pas. Rien n’est perdu.', bouton: 'Réessayer', onClick: reessayer, classes });

/** Attend une promesse ; au-delà de 300 ms seulement, affiche le squelette. */
export async function avecSquelette(promesse, afficher) {
  const minuteur = setTimeout(afficher, 300);
  try {
    return await promesse;
  } finally {
    clearTimeout(minuteur);
  }
}

// ------------------------------------------------------------------ Fenêtre à trois colonnes

/** Barre latérale de verre. sections : [{ titre, lignes: [{ id, label, nombre, point, action }] }]. */
export function barreLaterale(sections, actif, { bas = null, classes = '' } = {}) {
  const choisi = (id) => (Array.isArray(actif) ? actif.includes(id) : id === actif);
  return h(`aside glass abs x-10 y-10 bt-10 w-206 r-18 bg-cote p-17-10-10 fx col ${classes}`, { 'aria-label': 'Filtres' },
    feux('p-0-7-12'),
    h('div f1 mnh-0 fx col defile m-0-n10 p-0-10', sections.filter(Boolean).map((s) => [
      s.titre ? h('h3 fs-11_5 fw-600 c-545B68 p-12-9-5', s.titre) : null,
      s.lignes.map((l) => h(`${l.total ? 'div' : 'button'} h-32 r-11 p-0-9 fx ac gap-9 tl fn ${choisi(l.id) ? 'fw-650 bg-w82' : 'fw-500 bgt'}`, l.total ? {} : { 'aria-pressed': String(choisi(l.id)), onClick: l.action },
        l.point ? point(l.point) : null, h('span f1 nw', l.label), h('span mut', l.total ?? (l.nombre === null || l.nombre === undefined ? '' : nombre(l.nombre))))),
    ])),
    bas);
}

/** Champ de recherche en capsule. */
export function recherche(placeholder, onSaisie, { label = 'Rechercher', classes = 'm-12-6-10 p-0-12 gap-8 c-5A5C63', valeur = '' } = {}) {
  const i = h('input b0 bgn on0 w100', { type: 'search', 'aria-label': label, placeholder, value: valeur, autocomplete: 'off' });
  i.addEventListener('input', () => onSaisie(i.value));
  const n = h(`label cap ${classes}`, ico('loupe', 15, 2), i);
  n.input = i;
  return n;
}

/** Texte comparable : sans accents, en minuscules. */
export const simplifier = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// ------------------------------------------------------------------ Dessins chiffrés

/** Anneau de répartition de la flotte. parts : [[valeur, couleur]]. */
export function anneau(parts, taille = 84, classes = '') {
  const total = parts.reduce((s, [v]) => s + v, 0);
  const tour = 2 * Math.PI * 39;
  const vus = parts.filter(([v]) => v > 0);
  const ecart = vus.length > 1 ? 14 : 0;
  let debut = 0;
  const arcs = total === 0 ? [svg('circle', { cx: 46, cy: 46, r: 39, stroke: '#DDE3EC' })] : vus.map(([v, couleur]) => {
    const l = Math.max(.1, (v / total) * tour - ecart);
    const c = svg('circle', { cx: 46, cy: 46, r: 39, stroke: couleur, 'stroke-dasharray': `${l.toFixed(1)} ${(tour - l).toFixed(1)}`, 'stroke-dashoffset': (-debut - ecart / 2).toFixed(1) });
    debut += (v / total) * tour;
    return c;
  });
  return svg('svg', { viewBox: '0 0 92 92', width: taille, height: taille, fill: 'none', 'stroke-width': 11, 'stroke-linecap': 'round', class: classes ? cls(classes) : null, 'aria-hidden': 'true' }, arcs);
}
export { svg };
