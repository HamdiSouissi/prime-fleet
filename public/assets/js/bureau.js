// Bureau de l'ordinateur : barre de menus, zone des fenêtres, Dock (DESIGN-MACOS.md § 5).
import { attacherDockMagnification } from './animations.js';
import { ouvrirRecherche } from './recherche.js';
import { createWindowManager } from './window-manager.js';
import { depart, visible } from './mouvement.js';
import { JOURS_COURTS, NBSP, app, fermerCouche, h, heure, ico, majuscule, moisCourt, ouvrirMenuListe } from './ui.js';

/** « Sam. 19 déc.  13:02 ». */
export function horlogeMenu(d = new Date()) {
  return `${majuscule(JOURS_COURTS[d.getDay()])} ${d.getDate()} ${moisCourt(d)}${NBSP} ${heure(d)}`;
}

/** Fenêtre à trois colonnes : marges de 24, 44 et 112, au plus 1560 × 920. */
export function boundsPleines(l, ht) {
  const width = Math.min(1560, l - 48);
  const height = Math.min(920, ht - 156);
  return { left: Math.round((l - width) / 2), top: 44 + Math.round((ht - 156 - height) / 2), width, height };
}
/** Largeur de l'accueil : 628, puis 41 % de la place au-delà de 1596, au plus 980. Même formule que .pf-grille-widgets (mac.css). */
const largeurAccueil = (l) => Math.round(Math.min(980, Math.max(628, 628 + (l - 1596) * 0.41)));
/** Fenêtre d'accueil, à gauche. */
export const boundsAccueil = (l, ht) => ({ left: 24, top: 44, width: largeurAccueil(l), height: ht - 156 });
/** Fenêtre plus étroite, à la position des maquettes (x sur 1440). */
export const boundsLarges = (x, largeur, haut = 44, hauteur = null) => (l, ht) => {
  const width = Math.min(largeur, l - 48);
  return { left: Math.round(l <= 1440 ? Math.min(x, l - 24 - width) : (l - width) / 2 + (x - (1440 - largeur) / 2)), top: haut, width, height: Math.min(hauteur ?? 920, ht - haut - 112) };
};

/** Menu « Ajouter » (261). */
export function menuAjouter(ancre, aller) {
  ouvrirMenuListe(ancre, [
    { label: 'Un véhicule', raccourci: '⌘1', action: () => aller('vehicules', { nouveau: true }) },
    { label: 'Un conducteur', raccourci: '⌘2', action: () => aller('conducteurs', { nouveau: true }) },
    { label: 'Une échéance', raccourci: '⌘3', action: () => aller('echeances', { nouveau: true }) },
    { label: 'Une dépense', raccourci: '⌘4', action: () => aller('couts', { nouveau: true }) },
    { label: 'Une amende ou un sinistre', raccourci: '⌘5', action: () => aller('sinistres', { nouveau: true }) },
  ], { alignement: 'droite', label: 'Ajouter', ecart: 8 });
}

/** Barre de menus. menus : [{ label, action } | { label, entrees }] ; droite : textes ou éléments. */
export function barreDeMenus({ menus = [], droite = [], onLogo = null, onRecherche = null, onHeure = null, centre = null, signal = null }) {
  const horloge = onHeure ? h('button', { 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: 'Notifications', onClick: () => onHeure(horloge) }, horlogeMenu()) : h('span', horlogeMenu());
  const minuteur = setInterval(() => { horloge.textContent = horlogeMenu(); }, 10000);
  signal?.addEventListener('abort', () => clearInterval(minuteur), { once: true });
  const boutons = menus.map((m) => {
    if (!m.entrees) return h('button', { onClick: m.action }, m.label);
    const b = h('button', { 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, m.label);
    const ouvrir = () => {
      b.setAttribute('aria-expanded', 'true');
      ouvrirMenuListe(b, m.entrees, { label: m.label, x: Math.round(b.getBoundingClientRect().left) - 32, y: 34, fin: () => b.setAttribute('aria-expanded', 'false') });
    };
    b.addEventListener('click', ouvrir);
    return b;
  });
  const logo = [ico('logo-volant', 17), h('b ml-n10', 'Prime Fleet')];
  return h('header mb mac', onLogo ? h('button fx ac gap-20', { onClick: onLogo, 'aria-label': 'Prime Fleet, accueil' }, logo) : logo, boutons, centre, h('span mla'), droite,
    onRecherche ? h('button fx ac', { 'aria-label': 'Rechercher', onClick: onRecherche }, ico('loupe', 16, 2.3)) : ico('loupe', 16, 2.3), horloge);
}

/** Icône de Dock avec sa pastille. */
export function iconeDock(def, onClick) {
  const pastille = h('span n', { hidden: true });
  const b = h(`button app ${def.dock}`, { 'aria-label': def.title, onClick: () => onClick(b) }, ico(def.icone), pastille);
  b.pastille = (n, quoi) => {
    pastille.textContent = String(n);
    pastille.hidden = !n;
    b.setAttribute('aria-label', n ? `${def.title}, ${n} ${quoi}` : def.title);
  };
  return b;
}

/**
 * Monte le bureau. defs : applications { id, title, dock, icone, mac, defaultBounds, renderDesktop, trait, horsDock, ouvre }.
 * Renvoie { el, wm, aller, widgets, pastille }.
 */
export function creerBureau({ defs, menus, droite, centre = null, onHeure = null, ctx, signal, conducteur = false }) {
  const scene = h('main scene', { 'aria-label': 'Bureau' });
  const widgets = h('div widgets');
  scene.appendChild(widgets);
  const dock = h('nav dockm glass mac', { 'aria-label': 'Applications' });
  const nom = h('div dock-nom', { 'aria-hidden': 'true' });
  const icones = new Map();
  const options = new Map();
  const api = new Map();

  const wm = createWindowManager(scene, {
    signal,
    getOriginRect: (id) => (icones.get(id) ?? icones.get('accueil'))?.getBoundingClientRect() ?? null,
    getIcone: (id) => icones.get(id) ?? icones.get('accueil') ?? null,
    onStateChange: (etat) => {
      icones.forEach((b, id) => {
        const e = etat.find((x) => x.id === id);
        b.classList.toggle('pf-on', Boolean(e && (e.active || e.minimized)));
      });
    },
  });

  /** Ouvre une application, avec un but précis s'il y en a un. depuis, retour, reglage : le mouvement, hors du but. */
  function aller(id, opts = {}) {
    fermerCouche(false);
    const def = defs.find((d) => d.id === id);
    if (!def) return;
    if (def.ouvreBureau) { aller(def.ouvreBureau[0], def.ouvreBureau[1]); return; }
    if (def.ouvre) { aller(def.ouvre[0], def.ouvre[1]); return; }
    let { depuis, retour, reglage, ...but } = opts;
    // Ouverte depuis un widget : la fenêtre en naît et y retourne.
    const cle = depuis ? null : depart()?.closest('[data-widget]')?.dataset.widget;
    if (cle) depuis = retour = () => Array.from(document.querySelectorAll(`[data-widget="${cle}"]`)).find(visible) ?? null;
    const precis = Object.keys(but).length > 0;
    if (precis && wm.isOpen(id)) {
      if (api.get(id)?.ouvrir) { wm.focus(id); api.get(id).ouvrir(but); return; }
      wm.close(id, { immediate: true });
    }
    options.set(id, but);
    wm.open(id, { depuis, retour, reglage, neuf: precis });
    options.delete(id);
  }
  /** L'application est-elle déjà ouverte en fenêtre ? */
  aller.ouverte = (id) => { const d = defs.find((x) => x.id === id); return wm.isOpen((d?.ouvreBureau ?? d?.ouvre)?.[0] ?? id); };

  defs.forEach((def) => {
    if (!def.ouvre && !def.ouvreBureau) {
      wm.register({
        id: def.id, title: def.title, defaultBounds: def.defaultBounds,
        render: (corps, win) => {
          const but = options.get(def.id) || {};
          api.set(def.id, def.renderDesktop(corps, { ...ctx, ...win, options: but, aller, openApp: aller, ...ancien(but) }) || null);
        },
      });
    }
    if (def.horsDock) return;
    if (def.trait) dock.appendChild(h('span sep', { 'aria-hidden': 'true' }));
    const b = iconeDock(def, () => aller(def.id));
    icones.set(def.id, b);
    dock.appendChild(b);
  });
  signal.addEventListener('abort', attacherDockMagnification(dock, { selecteurItems: '.pf-app', tooltipEl: nom }), { once: true });

  const barre = barreDeMenus({ menus: menus(aller), droite, centre, onHeure, signal, onLogo: () => aller('accueil'), onRecherche: () => ouvrirRecherche(aller, { conducteur }) });
  return { el: h('div bureau mac', scene, barre, dock, nom), wm, aller, widgets, pastille: (id, n, quoi) => icones.get(id)?.pastille(n, quoi) };
}

/** Options des écrans pas encore refaits. */
export const ancien = (o) => ({
  openNewVehicle: Boolean(o.nouveau || o.openNewVehicle), openNewDriver: Boolean(o.nouveau || o.openNewDriver), openNewEcheance: Boolean(o.nouveau || o.openNewEcheance),
  selectEcheance: o.selectEcheance ?? (o.id ? { id: o.id, action: o.action } : null), section: o.section ?? null, preCible: o.preCible ?? null,
});
