// Prime Fleet : moteur des mouvements de fenêtres, widgets, pages et pop-up (docs/animations-macos/GUIDE.md).
// Un ressort par élément. Interrompu, il repart de sa position et de sa vitesse exactes.
// Seul fichier à calculer un mouvement de ce type. Aucune valeur de réglage ailleurs que dans REGLAGES.
import { estMouvementReduit } from './animations.js';

/** Réglages validés. [vivacité en ms, amorti] pour un ressort, nombre pour une durée en ms. */
export const REGLAGES = Object.freeze({
  fenetreOuvrir: [420, 0.86], fenetreFermer: 200, fenetreAgrandir: [380, 0.9], fenetreGenie: 520, iconeCoup: [260, 0.45],
  widgetOuvrir: [420, 0.82], widgetFermer: [360, 0.84], widgetEnFenetre: [420, 0.86], fenetreEnWidget: [400, 0.86],
  formulaireOuvrir: [380, 0.84], formulaireFermer: [340, 0.9], formulaireHauteur: [340, 0.88],
  alerte: [300, 0.78], menu: [300, 0.78], bulleFermer: 140,
  pageOuvrir: [440, 0.86], pageFermer: [400, 0.88], ligneOuvrir: [420, 0.88], ligneFermer: [380, 0.9],
  widgetOuvrirM: [420, 0.84], widgetFermerM: [360, 0.86], widgetEnPage: [420, 0.86], pageEnWidget: [400, 0.88],
  feuilleOuvrir: [400, 0.9], feuilleFermer: [340, 1], feuilleCran: [360, 0.86], tirageRetour: [320, 0.8],
  alerteM: [300, 0.86], alerteFermerM: 160, reduit: 120,
});

export const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const doux = (t) => { const x = borne(t); return x * x * (3 - 2 * x); };

// ------------------------------------------------------------------ Horloge commune

const actifs = new Set();
let image = 0;
let avant = null;
function battre(t) {
  const dt = avant === null ? 0 : Math.min(48, t - avant);
  avant = t;
  [...actifs].forEach((a) => { if (actifs.has(a) && a.pas(dt)) { actifs.delete(a); a.fin(); } });
  image = actifs.size ? requestAnimationFrame(battre) : 0;
}
function lancer(a) { actifs.add(a); if (!image) { avant = null; image = requestAnimationFrame(battre); } }

/** Ressort amorti. rendu(p) est appelé à chaque image ; p peut dépasser légèrement sa cible. */
export class Ressort {
  constructor(rendu, p = 0) { this.rendu = rendu; this.p = p; this.v = 0; this.cible = p; this.suite = null; }

  /** Va vers la cible. La promesse se résout à l'arrivée, ou dès qu'un autre mouvement prend la suite. */
  vers(cible, [vif, amorti], v = null) {
    this.cible = cible;
    const w = (2 * Math.PI) / vif;
    this.k = w * w;
    this.c = 2 * amorti * w;
    if (v !== null) this.v = v;
    const ancienne = this.suite;
    this.suite = null;
    ancienne?.();
    return new Promise((ok) => { this.suite = ok; lancer(this); });
  }

  pas(dt) {
    for (let r = dt; r > 0; r -= 2) {
      const h = Math.min(2, r);
      this.v += (-this.k * (this.p - this.cible) - this.c * this.v) * h;
      this.p += this.v * h;
    }
    const arrive = Math.abs(this.p - this.cible) < 0.0006 && Math.abs(this.v) < 0.00002;
    if (arrive) { this.p = this.cible; this.v = 0; }
    this.rendu(this.p);
    return arrive;
  }

  poser(p) { actifs.delete(this); this.p = p; this.v = 0; this.cible = p; this.rendu(p); this.fin(); }

  fin() { const s = this.suite; this.suite = null; s?.(); }
}

/** Mouvement à durée fixe : rendu(q) avec q de 0 à 1. */
export function durer(ms, rendu) {
  return new Promise((ok) => { let t = 0; lancer({ pas(dt) { t += dt; const q = borne(t / ms); rendu(q); return q >= 1; }, fin: ok }); });
}

// ------------------------------------------------------------------ Point de départ

let dernier = null;
const DECLENCHEUR = 'button, a, summary, [role="button"], .pf-wd, .pf-nt';
/** À appeler une fois au démarrage : retient l'élément touché en dernier. */
export function suivreDepart(signal = undefined) {
  const noter = (e) => { const n = e.target instanceof Element ? e.target.closest(DECLENCHEUR) : null; if (n) dernier = { n, t: performance.now() }; };
  ['click', 'contextmenu'].forEach((t) => document.addEventListener(t, noter, { capture: true, signal }));
}
/** Remplace le dernier élément touché : utilisé par un menu, dont la ligne disparaît au profit du bouton qui l'a ouvert. */
export const noterDepart = (n) => { if (n instanceof Element) dernier = { n, t: performance.now() }; };
export const visible = (n) => { if (!(n instanceof Element) || !n.isConnected) return false; const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth; };
/** Élément d'où part le mouvement : celui donné, sinon le dernier touché depuis moins de 4 secondes, sinon null. */
export function depart(depuis = null) {
  const n = typeof depuis === 'function' ? depuis() : depuis;
  if (visible(n)) return n;
  return dernier && performance.now() - dernier.t < 4000 && visible(dernier.n) ? dernier.n : null;
}

// ------------------------------------------------------------------ Transformation d'un élément en un autre

const rectDe = (n) => { const r = n.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };

/** Pose un élément de taille W × H dans le rectangle R sans l'étirer : une seule échelle, le surplus est rogné. (ox, oy) : place naturelle. */
function poserDans(el, W, H, R, r, rb, couvrir, ox, oy) {
  const s = Math.max(R.w / W, couvrir ? R.h / H : 0, 0.001);
  const mx = Math.max(0, (W - R.w / s) / 2);
  const my = Math.max(0, H - R.h / s);
  el.style.transformOrigin = '0 0';
  el.style.transform = `translate(${R.x - mx * s - ox}px, ${R.y - oy}px) scale(${s})`;
  el.style.clipPath = `inset(0px ${mx}px ${my}px ${mx}px round ${r / s}px ${r / s}px ${rb / s}px ${rb / s}px)`;
}

const PROPRES = ['transform', 'clip-path', 'opacity', 'transform-origin', 'will-change'];

/**
 * Fenêtre, page, détail ou formulaire qui naît d'un élément (icône, widget, ligne, bouton) et y retourne.
 * Options : rayon et rayonBas à l'arrivée, ombre (valeur box-shadow de l'élément), voir(p) pour le voile, recule (élément de derrière).
 */
export class Forme {
  constructor(el, { rayon = 26, rayonBas = rayon, ombre = 'none', voir = null, recule = null } = {}) {
    Object.assign(this, { el, rayon, rayonBas, ombre, voir, recule });
    this.S = null; this.source = null; this.trouver = null; this.fantome = null; this.omb = null; this.d = 0; this.ouvert = false;
    this.r = new Ressort((p) => this.rendre(p));
    this.tirage = new Ressort((d) => { this.d = d; this.rendre(this.r.p); });
    // La mise en page peut changer pendant le mouvement (données qui arrivent) : la cible suit.
    this.ecart = null;
    this.suivi = new Ressort((e) => { this.poids = e; if (e === 0) this.ecart = null; this.rendre(this.r.p); });
    this.obs = new ResizeObserver(() => this.resuivre());
    this.obs.observe(el);
  }

  mesurer() {
    const { transform, clipPath } = this.el.style;
    this.el.style.transform = 'none'; this.el.style.clipPath = 'none';
    this.F = rectDe(this.el);
    this.el.style.transform = transform; this.el.style.clipPath = clipPath;
  }

  /** Taille changée pendant le mouvement : la nouvelle cible est rejointe en douceur, sans saut. */
  resuivre() {
    const a = this.F;
    if (!a) return;
    this.mesurer();
    const b = this.F;
    if (!this.ouvert || estMouvementReduit() || (this.r.p === 1 && this.r.cible === 1 && !this.ecart) || Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 1) return;
    const e = this.ecart; const k = this.poids || 0;
    this.ecart = Object.fromEntries(['x', 'y', 'w', 'h'].map((n) => [n, a[n] - b[n] + (e ? e[n] * k : 0)]));
    this.poids = 1; this.suivi.p = 1; this.suivi.v = 0;
    this.suivi.vers(0, REGLAGES.formulaireHauteur);
    this.rendre(this.r.p);
  }

  /** Vrai tant que l'élément bouge. */
  get bouge() { return !(this.r.p === 1 && this.r.cible === 1) || Boolean(this.ecart); }

  mesurerSource(n) {
    if (!this.recule) return rectDe(n);
    const t = this.recule.style.transform;
    this.recule.style.transform = 'none';
    const r = rectDe(n);
    this.recule.style.transform = t;
    return r;
  }

  /**
   * Prépare le départ. source : élément, ou fonction qui le retrouve (widget redessiné entre-temps).
   * cacher : la place reste vide pendant l'ouverture (false pour une icône du Dock). muet : le texte de départ ne grossit pas (bouton).
   */
  partir(source, { cacher = true, muet = false, rayon = null, rect = null } = {}) {
    this.liberer();
    this.trouver = typeof source === 'function' ? source : () => source;
    const n = this.trouver();
    if (!n && !rect) { this.S = null; return false; }
    this.options = { cacher, muet, rayon };
    this.S = rect || this.mesurerSource(n);
    this.rs = rayon ?? (parseFloat(getComputedStyle(n).borderTopLeftRadius) || 0);
    this.rs = Math.min(this.rs, this.S.h / 2);
    const z = getComputedStyle(this.el).zIndex;
    const g = document.createElement('div');
    g.setAttribute('aria-hidden', 'true'); g.inert = true;
    Object.assign(g.style, { position: 'fixed', left: '0', top: '0', width: `${this.S.w}px`, height: `${this.S.h}px`, pointerEvents: 'none', zIndex: z });
    if (n) {
      const c = n.cloneNode(true);
      c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
      Object.assign(c.style, { position: 'absolute', left: '0', top: '0', right: 'auto', bottom: 'auto', margin: '0', transform: 'none', transition: 'none', clipPath: 'none', visibility: 'visible', opacity: '1', boxShadow: 'none', backdropFilter: 'none', width: `${this.S.w}px`, height: `${this.S.h}px`, maxWidth: 'none', maxHeight: 'none' });
      if (muet) c.style.color = 'transparent';
      g.append(c);
    }
    const o = document.createElement('div');
    o.setAttribute('aria-hidden', 'true');
    Object.assign(o.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', zIndex: z, boxShadow: this.ombre, opacity: '0' });
    this.el.before(o); this.el.after(g);
    this.fantome = g; this.omb = o; this.couvrir = muet || !cacher;
    if (cacher && n) { this.source = n; n.style.setProperty('visibility', 'hidden'); }
    return true;
  }

  liberer() {
    this.fantome?.remove(); this.omb?.remove(); this.fantome = null; this.omb = null;
    this.source?.style.removeProperty('visibility'); this.source = null;
  }

  nettoyer() { this.el.classList.remove('pf-en-mouvement'); PROPRES.forEach((n) => this.el.style.removeProperty(n)); }

  rendre(p) {
    this.reculer(this.d > 0 ? p * (1 - borne(this.d / 900)) : p);
    if (p === 1 && this.r.cible === 1 && !this.d && !this.ecart) {
      this.nettoyer();
      if (this.fantome) this.fantome.style.opacity = '0';
      if (this.omb) this.omb.style.opacity = '0';
      return;
    }
    if (!this.S || !this.F) return;
    const { F, S } = this;
    const t = 1 - Math.max(0, this.d) / 2600;
    const A = { x: F.x + (F.w * (1 - t)) / 2, y: F.y + this.d, w: F.w * t, h: F.h * t };
    if (this.ecart) ['x', 'y', 'w', 'h'].forEach((n) => { A[n] += this.ecart[n] * this.poids; });
    const R = { x: mix(S.x, A.x, p), y: mix(S.y, A.y, p), w: Math.max(4, mix(S.w, A.w, p)), h: Math.max(4, mix(S.h, A.h, p)) };
    const r = Math.max(0, mix(this.rs, this.rayon, p));
    const rb = Math.max(0, mix(this.rs, this.rayonBas, p));
    this.el.classList.add('pf-en-mouvement');
    this.el.style.willChange = 'transform, clip-path, opacity';
    poserDans(this.el, F.w, F.h, R, r, rb, !this.ecart, F.x, F.y);
    this.el.style.opacity = String(doux(p / 0.22));
    if (this.fantome) { poserDans(this.fantome, S.w, S.h, R, r, rb, this.couvrir, 0, 0); this.fantome.style.opacity = String(1 - doux((p - 0.04) / 0.34)); }
    if (this.omb) Object.assign(this.omb.style, { transform: `translate(${R.x}px, ${R.y}px)`, width: `${R.w}px`, height: `${R.h}px`, borderRadius: `${r}px ${r}px ${rb}px ${rb}px`, opacity: String(borne(p)) });
  }

  reculer(p) { this.voir?.(borne(p)); }

  /** Ouvre depuis le départ préparé par partir(). */
  async ouvrir(reglage) {
    this.ouvert = true;
    this.d = 0;
    // Rouverte pendant son effacement : elle revient sur place, sans saut.
    if (this.efface) return this.revenirSurPlace();
    this.mesurer();
    if (estMouvementReduit() || !this.S) { this.liberer(); this.S = null; this.r.p = 1; this.r.cible = 1; this.r.v = 0; this.el.style.opacity = '0'; await this.fondre(0, 1); if (this.ouvert) this.nettoyer(); return; }
    this.rendre(this.r.p);
    await this.r.vers(1, reglage);
  }

  /** Referme vers le départ, s'il est encore visible. Renvoie false si l'ouverture a repris entre-temps. */
  async fermer(reglage, vitesse = null) {
    this.ouvert = false;
    const n = this.trouver?.();
    if (estMouvementReduit()) { this.liberer(); await this.fondre(1, 0); return !this.ouvert; }
    if (!this.S || !visible(n)) { await this.effacer(); return !this.ouvert; }
    if (!this.fantome || (this.source && this.source !== n)) { const { p, v } = this.r; this.partir(this.trouver, this.options); this.r.p = p; this.r.v = v; } else this.S = this.mesurerSource(n);
    this.mesurer();
    await this.r.vers(0, reglage, vitesse);
    if (this.ouvert) return false;
    this.d = 0;
    this.liberer();
    return true;
  }

  /** Pastille rouge d'une fenêtre venue du Dock : elle recule sur place. Encore en train de s'ouvrir, elle repart d'où elle vient. */
  async fermerSurPlace() {
    if (this.S && this.r.p < 0.98) return this.fermer(REGLAGES.fenetreEnWidget);
    this.ouvert = false;
    if (estMouvementReduit()) { await this.fondre(1, 0); return !this.ouvert; }
    await this.effacer();
    return !this.ouvert;
  }

  /** Fermeture sans point de retour : recul à 94 % et fondu, 200 ms. */
  async effacer() {
    this.liberer();
    actifs.delete(this.r);
    const s = this.el.style;
    s.transformOrigin = '50% 50%'; s.clipPath = '';
    await durer(REGLAGES.fenetreFermer, (q) => { if (this.ouvert) return; this.efface = q; const x = q * q; s.transform = `scale(${1 - 0.06 * x})`; s.opacity = String(1 - x); this.reculer(1 - q); });
    if (!this.ouvert) this.efface = 0;
  }

  async revenirSurPlace() {
    const de = this.efface;
    const s = this.el.style;
    this.efface = 0;
    await durer(REGLAGES.fenetreFermer * de, (r) => { if (!this.ouvert) return; const q = de * (1 - r); const x = q * q; s.transform = `scale(${1 - 0.06 * x})`; s.opacity = String(1 - x); this.reculer(1 - q); });
    if (this.ouvert) this.nettoyer();
  }

  fondre(a, b) { return durer(REGLAGES.reduit, (q) => { const o = mix(a, b, q); this.el.style.opacity = String(o); this.voir?.(o); }); }

  /** Le détail tiré par le doigt. dy en px ; vers le haut, il résiste. */
  tirer(dy) { this.tirage.poser(dy < 0 ? dy / 6 : dy); }

  relacher(v) { return this.tirage.vers(0, REGLAGES.tirageRetour, v); }

  detruire() { [this.r, this.tirage, this.suivi].forEach((x) => actifs.delete(x)); this.obs.disconnect(); this.liberer(); }
}

// ------------------------------------------------------------------ Alerte, menu, panneau

/** Apparition sur place. de : échelle de départ. origine : transform-origin CSS. */
export class Bulle {
  constructor(el, { de = 0.9, origine = '50% 50%', voir = null } = {}) { Object.assign(this, { el, de, origine, voir }); this.ouvert = false; this.r = new Ressort((p) => this.rendre(p)); }

  rendre(p) {
    const s = this.el.style;
    if (p === 1 && this.r.cible === 1) { ['transform', 'opacity', 'transform-origin'].forEach((n) => s.removeProperty(n)); } else { s.transformOrigin = this.origine; s.transform = `scale(${mix(this.de, 1, p)})`; s.opacity = String(borne(p * 1.8)); }
    this.voir?.(borne(p));
  }

  async ouvrir(reglage) {
    this.ouvert = true;
    if (estMouvementReduit()) { this.el.style.opacity = '0'; await durer(REGLAGES.reduit, (q) => { this.el.style.opacity = String(q); this.voir?.(q); }); this.el.style.removeProperty('opacity'); return; }
    this.rendre(this.r.p);
    await this.r.vers(1, reglage);
  }

  async fermer(ms = REGLAGES.bulleFermer) {
    this.ouvert = false;
    const p0 = estMouvementReduit() ? 1 : borne(this.r.p);
    actifs.delete(this.r);
    const s = this.el.style;
    s.transformOrigin = this.origine;
    await durer(estMouvementReduit() ? REGLAGES.reduit : ms, (q) => { if (!estMouvementReduit()) s.transform = `scale(${mix(mix(this.de, 1, p0), mix(this.de, 1, 0.6), q)})`; s.opacity = String(p0 * (1 - q)); this.voir?.(p0 * (1 - q)); });
  }
}

// ------------------------------------------------------------------ Feuille du téléphone

/** Feuille qui monte du bas et suit le doigt. */
export class FeuilleBasse {
  constructor(el, { voir = null } = {}) { Object.assign(this, { el, voir }); this.r = new Ressort((p) => this.rendre(p)); }

  course() { const r = this.el.offsetHeight; return r + 34; }

  rendre(p) { if (p === 1 && this.r.cible === 1) this.el.style.removeProperty('transform'); else this.el.style.transform = `translateY(${(1 - p) * this.course()}px)`; this.voir?.(borne(p)); }

  async ouvrir() {
    if (estMouvementReduit()) { this.el.style.opacity = '0'; await durer(REGLAGES.reduit, (q) => { this.el.style.opacity = String(q); this.voir?.(q); }); this.el.style.removeProperty('opacity'); this.r.p = 1; this.r.cible = 1; return; }
    this.rendre(0);
    await this.r.vers(1, REGLAGES.feuilleOuvrir);
  }

  async fermer(v = null) {
    if (estMouvementReduit()) { await durer(REGLAGES.reduit, (q) => { this.el.style.opacity = String(1 - q); this.voir?.(1 - q); }); return; }
    await this.r.vers(0, REGLAGES.feuilleFermer, v === null ? null : -borne(v, 0, 3) / this.course());
  }

  /** dy en px depuis le début du geste. Vers le haut, sans second cran, elle résiste. */
  tirer(dy) { if (dy < 0) { actifs.delete(this.r); this.r.p = 1; this.r.cible = 0.999; this.el.style.transform = `translateY(${dy / 6}px)`; } else this.r.poser(1 - dy / this.course()); }

  revenir() { const t = new Ressort((y) => { if (y === 0) { this.r.cible = 1; this.r.poser(1); } else this.el.style.transform = `translateY(${y}px)`; }, new DOMMatrix(getComputedStyle(this.el).transform).m42); actifs.delete(this.r); return t.vers(0, REGLAGES.feuilleCran); }
}

/** Glissement vertical au doigt. bouger(dy), lacher(dy, vitesse en px/ms). refuser(e) vrai : le geste est laissé au contenu. */
export function glisser(el, { debut = null, bouger, lacher, refuser = null }) {
  let y0 = null; let y = 0; let t = 0; let v = 0; let actif = false;
  const arret = (e) => { if (y0 === null) return; const dy = y - y0; y0 = null; if (actif) lacher(dy, e.timeStamp - t > 80 ? 0 : v); };
  el.addEventListener('touchstart', (e) => { if (e.touches.length > 1 || refuser?.(e)) { y0 = null; return; } y0 = e.touches[0].clientY; y = y0; t = e.timeStamp; v = 0; actif = false; }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (y0 === null) return;
    const n = e.touches[0].clientY;
    if (!actif && Math.abs(n - y0) < 6) return;
    if (!actif) { actif = true; debut?.(); }
    v = mix(v, (n - y) / Math.max(1, e.timeStamp - t), 0.5); y = n; t = e.timeStamp;
    bouger(n - y0);
  }, { passive: true });
  el.addEventListener('touchend', arret); el.addEventListener('touchcancel', arret);
}

/** Champ replié d'un pop-up (« Note ») : sa hauteur suit le doigt ou un ressort. pli : élément qui contient le champ. */
export class Pli {
  constructor(pli) { this.pli = pli; this.r = new Ressort((p) => this.rendre(p)); this.rendre(0); }

  hauteur() { return this.pli.firstElementChild.offsetHeight; }

  rendre(p) {
    const s = this.pli.style; const x = borne(p); const ecart = parseFloat(getComputedStyle(this.pli.parentElement).rowGap) || 0;
    s.overflow = 'hidden'; s.height = `${Math.max(0, this.hauteur() * p)}px`; s.marginTop = `${-ecart * (1 - x)}px`; s.opacity = String(doux((x - 0.25) / 0.6)); s.visibility = x > 0.01 ? 'visible' : 'hidden';
    if (p === 1 && this.r.cible === 1) ['overflow', 'height', 'margin-top', 'opacity', 'visibility'].forEach((n) => s.removeProperty(n));
  }

  /** ouvert : vrai ou faux. mobile : réglage du cran, sinon celui du formulaire. */
  vers(ouvert, mobile = false, v = null) { if (estMouvementReduit()) { this.r.poser(ouvert ? 1 : 0); return Promise.resolve(); } return this.r.vers(ouvert ? 1 : 0, mobile ? REGLAGES.feuilleCran : REGLAGES.formulaireHauteur, v); }

  /** dy depuis le début du geste, base : valeur de r.p à ce moment. Renvoie la partie du geste vers le bas à donner à la feuille. */
  tirer(dy, base) { const p = base - dy / this.hauteur(); if (p < 0) { this.r.poser(0); return -p * this.hauteur(); } this.r.poser(p > 1 ? 1 + (p - 1) / 6 : p); return 0; }
}

/** Options de partir() selon l'élément touché : icône du Dock et titre de la barre de menus laissés en place, texte d'un petit bouton masqué. */
export const optionsDepart = (n) => (n.closest('.pf-dockm, .pf-mb') ? { cacher: false } : n.matches('.pf-wd, .pf-nt') || n.offsetHeight > 46 ? {} : { muet: true });

// ------------------------------------------------------------------ Changement de taille

const hauteurs = new WeakMap();
/**
 * Un pop-up ouvert change de hauteur : modifier() change son contenu, le bas suit avec un ressort.
 * Sur ordinateur le haut ne bouge pas, sauf s'il n'y a plus la place dessous. Sur téléphone le bas ne bouge pas.
 */
export async function changerHauteur(el, modifier, { bas = false, marge = 84, apparait = null } = {}) {
  const h0 = el.getBoundingClientRect().height; const y0 = el.getBoundingClientRect().top;
  hauteurs.get(el)?.();
  el.style.removeProperty('height'); el.style.removeProperty('overflow'); el.style.removeProperty('top');
  modifier();
  const r = el.getBoundingClientRect(); const h1 = r.height; const n1 = r.top;
  const yT = bas ? n1 : Math.max(20, Math.min(y0, window.innerHeight - marge - h1));
  const finir = () => { hauteurs.delete(el); el.style.removeProperty('height'); el.style.removeProperty('overflow'); apparait?.style.removeProperty('opacity'); if (bas || Math.abs(yT - n1) < 0.5) el.style.removeProperty('top'); else el.style.top = `${yT - n1}px`; };
  if (Math.abs(h1 - h0) < 0.5 && Math.abs(yT - y0) < 0.5) { finir(); return; }
  if (estMouvementReduit()) { finir(); return; }
  el.style.overflow = 'hidden';
  const ressort = new Ressort((p) => {
    const h = mix(h0, h1, p);
    el.style.height = `${h}px`;
    if (!bas) el.style.top = `${mix(y0, yT, p) - (n1 + (h1 - h) / 2)}px`;
    if (apparait) apparait.style.opacity = String(doux((p - 0.25) / 0.6));
  });
  let coupe = false;
  hauteurs.set(el, () => { coupe = true; actifs.delete(ressort); ressort.fin(); });
  ressort.rendu(0);
  await ressort.vers(1, REGLAGES.formulaireHauteur);
  if (!coupe) finir();
}

/** Fenêtre agrandie ou ramenée : les bords bougent et la mise en page suit, aucun texte étiré. de, a : { left, top, width, height } en px. */
export class Cadre {
  constructor(el, rayon = 26) { this.el = el; this.rayon = rayon; this.r = new Ressort((p) => this.rendre(p)); }

  rendre(p) {
    const { el, N, X } = this; if (!N) return;
    ['left', 'top', 'width', 'height'].forEach((n) => el.style.setProperty(n, `${mix(N[n], X[n], p)}px`));
    el.style.setProperty('border-radius', `${Math.max(0, mix(this.rayon, 0, borne(p)))}px`);
  }

  /** agrandir : true vers l'écran entier. Appeler finir() à l'arrivée pour rendre la main au CSS. */
  async vers(agrandir, normal, entier) {
    this.N = normal; this.X = entier;
    if (estMouvementReduit()) { this.r.poser(agrandir ? 1 : 0); return true; }
    this.rendre(this.r.p);
    await this.r.vers(agrandir ? 1 : 0, REGLAGES.fenetreAgrandir);
    return this.r.p === (agrandir ? 1 : 0);
  }
}

/** Petit coup de l'icône du Dock quand une fenêtre y est aspirée. */
export function coupIcone(icone) {
  if (!icone || estMouvementReduit()) return;
  const r = new Ressort((p) => { if (p === 0) icone.style.removeProperty('scale'); else icone.style.scale = String(1 + 0.14 * p); });
  r.vers(0, REGLAGES.iconeCoup, 0.016);
}
