// Interface du téléphone : pages empilées et Dock de cinq icônes (DESIGN-MACOS.md § 6).
import { fonduCroise, rebondIcone, transitionPageMobile } from './animations.js';
import { ancien, iconeDock } from './bureau.js';
import { fermerCouche, h, ico } from './ui.js';

/** Bouton rond de 44 px : retour, réglages… */
export const boutonRond = (icone, label, onClick, { taille = 19, trait = 2.4, noir = false, classes = '' } = {}) => h(
  noir ? `button go w-44 h-44 r-22 p-0 fn ${classes}` : `button cap w-44 h-44 r-22 jc fn ${classes}`,
  { 'aria-label': label, onClick }, ico(icone, taille, trait));

/** Haut d'une page principale : grand titre, sous-titre, élément à droite. */
export const titrePage = (titre, sous, droite = null) => h('div fx ac jb p-0-4', h('div mw0', h('h1 fs-34 lh-1_1 fw-700 ls-n0_035em', titre), sous ? h('span fw-500 c-24344C', sous) : null), droite);

/**
 * defs : { id, title, dock, icone, renderMobile, mac, horsPoche }.
 * Contexte donné aux pages : aller(id, options), pousser(fn), retour(), signal, options.
 */
export function creerPoche({ defs, ctx, signal, accueil = 'accueil', onChange = null }) {
  const zone = h('div pages');
  const dock = h('nav dockm glass dock-poche', { 'aria-label': 'Navigation' });
  const icones = new Map();
  let pile = [];
  let actif = accueil;

  const detruire = (p) => { p.controller.abort(); p.el.remove(); };
  signal.addEventListener('abort', () => { pile.forEach((p) => p.controller.abort()); pile = []; }, { once: true });

  function creer(rendre, options, mac) {
    const controller = new AbortController();
    const el = h(mac ? 'main page' : 'main page is-ancienne');
    const page = { el, controller, scroll: 0 };
    const contexte = {
      ...ctx, signal: controller.signal, options, aller, navigate: aller, pousser, retour, ...ancien(options),
      ouvrirDepense: options.ouvrirDepense ?? null, coutsVehicule: options.coutsVehicule ?? null,
      /** Redessine la page en place. */
      redessiner: () => { el.textContent = ''; rendre(el, contexte); },
    };
    page.montrer = () => rendre(el, contexte);
    return page;
  }

  function afficher(page, sens) {
    fermerCouche(false);
    const avant = pile[pile.length - 1];
    if (sens === 'avant' && avant) {
      avant.scroll = window.scrollY;
      pile.push(page);
      zone.appendChild(page.el);
      page.montrer();
      avant.el.style.setProperty('top', `${-avant.scroll}px`);
      avant.el.classList.add('pf-page-sort');
      window.scrollTo(0, 0);
      transitionPageMobile(page.el, avant.el, 'avant').finally(() => { if (pile[pile.length - 1] !== avant) avant.el.hidden = true; avant.el.classList.remove('pf-page-sort'); avant.el.style.removeProperty('top'); page.el.style.removeProperty('transform'); });
      return;
    }
    pile.forEach(detruire);
    pile = [page];
    zone.appendChild(page.el);
    page.montrer();
    window.scrollTo(0, 0);
    if (sens !== 'debut') fonduCroise(page.el);
  }

  function marquer(id) {
    actif = id;
    const def = defs.find((d) => d.id === id);
    icones.forEach((b, cle) => b.classList.toggle('pf-on', cle === (icones.has(id) ? id : def?.parent)));
    onChange?.(id);
  }

  /** Ouvre un onglet du Dock, ou empile l'écran d'une autre application quand un but est donné. */
  function aller(id, opts = {}) {
    const def = defs.find((d) => d.id === id);
    if (!def) return;
    if (def.ouvre) { aller(def.ouvre[0], def.ouvre[1]); return; }
    const { initial = false, ...options } = opts;
    const page = creer(def.renderMobile, options, def.mac);
    const empiler = !initial && pile.length > 0 && (Object.keys(options).length > 0 || !icones.has(id));
    if (!empiler) marquer(id);
    afficher(page, empiler ? 'avant' : initial ? 'debut' : 'onglet');
  }

  /** Empile une page intérieure : rendre(page, contexte). */
  function pousser(rendre, options = {}) { afficher(creer(rendre, options, true), 'avant'); }

  function retour() {
    if (pile.length < 2) { aller(icones.has(actif) ? actif : accueil); return; }
    fermerCouche(false);
    const sortante = pile.pop();
    const entrante = pile[pile.length - 1];
    entrante.el.hidden = false;
    sortante.el.style.setProperty('top', `${-window.scrollY}px`);
    sortante.el.classList.add('pf-page-sort');
    window.scrollTo(0, entrante.scroll);
    sortante.controller.abort();
    transitionPageMobile(entrante.el, sortante.el, 'retour').finally(() => { sortante.el.remove(); entrante.el.style.removeProperty('transform'); });
  }

  defs.filter((d) => !d.horsPoche).forEach((def) => {
    const b = iconeDock(def, () => { rebondIcone(b, { mobile: true }); aller(def.id); });
    icones.set(def.id, b);
    dock.appendChild(b);
  });
  return { el: h('div poche mac', zone, dock), aller, pousser, retour, dock, pastille: (id, n, quoi) => icones.get(id)?.pastille(n, quoi), get actif() { return actif; } };
}
