// Interface du téléphone : pages empilées et Dock de cinq icônes (DESIGN-MACOS.md § 6).
import { estMouvementReduit, fonduCroise } from './animations.js';
import { ancien, iconeDock } from './bureau.js';
import { nbEcritures } from './api.js';
import { Forme, REGLAGES, borne, depart, optionsDepart, visible } from './mouvement.js';
import { fermerCouche, h, ico } from './ui.js';

/** Bouton rond de 44 px : retour, réglages… */
export const boutonRond = (icone, label, onClick, { taille = 19, trait = 2.4, noir = false, classes = '' } = {}) => h(
  noir ? `button go w-44 h-44 r-22 p-0 fn ${classes}` : `button cap w-44 h-44 r-22 jc fn ${classes}`,
  { 'aria-label': label, onClick }, ico(icone, taille, trait));

/** Haut d'une page principale : grand titre, sous-titre, élément à droite. */
export const titrePage = (titre, sous, droite = null) => h('div fx ac jb p-0-4', h('div mw0', h('h1 fs-34 lh-1_1 fw-700 ls-n0_035em', titre), sous ? h('span fw-500 c-24344C', sous) : null), droite);

/** Ombre d'une page en vol. */
const OMBRE_PAGE = '0 -10px 40px rgba(8,18,42,.3)';

/** La page de dessous recule pendant que l'autre la recouvre. */
const reculer = (cadre, facteur) => (p) => {
  if (p > 0.001 && !estMouvementReduit()) cadre.style.transform = `scale(${1 - facteur * borne(p)})`;
  else cadre.style.removeProperty('transform');
};

/**
 * defs : { id, title, dock, icone, renderMobile, horsPoche }.
 * Contexte donné aux pages : aller(id, options), pousser(fn), retour(), signal, options.
 */
export function creerPoche({ defs, ctx, signal, accueil = 'accueil', onChange = null }) {
  const zone = h('div pages');
  const dock = h('nav dockm glass dock-poche', { 'aria-label': 'Navigation' });
  const icones = new Map();
  let pile = [];
  let actif = accueil;

  let vol = null;
  const detruire = (p) => { p.controller.abort(); p.cadre.remove(); };
  signal.addEventListener('abort', () => { pile.forEach((p) => p.controller.abort()); pile = []; }, { once: true });

  /** Chaque page vit dans son cadre : c'est lui qui vole, la page ne change jamais de parent. */
  function creer(rendre, options) {
    const controller = new AbortController();
    const el = h('main page');
    const page = { el, cadre: h('div page-cadre', el), controller, scroll: 0, source: null, widget: false, ecritures: nbEcritures() };
    const contexte = {
      ...ctx, signal: controller.signal, options, aller, navigate: aller, pousser, retour, ...ancien(options),
      ouvrirDepense: options.ouvrirDepense ?? null, coutsVehicule: options.coutsVehicule ?? null,
      /** Redessine la page en place. */
      redessiner: () => { el.textContent = ''; rendre(el, contexte); },
    };
    page.montrer = () => rendre(el, contexte);
    return page;
  }

  /** Met une page en vol ou dessous, fixée à l'écran, à la place où son défilement la montre. */
  function fixer(page, classe, defilement) {
    page.cadre.hidden = false;
    page.cadre.classList.remove('is-vol', 'is-dessous');
    page.cadre.classList.add(classe);
    page.el.style.setProperty('top', `${-defilement}px`);
  }

  /** La page du dessus : c'est elle qui décide de montrer le Dock. */
  const marquerHaut = () => pile.forEach((p) => p.cadre.classList.toggle('is-haut', p === pile[pile.length - 1]));

  /** La page reprend sa place normale dans le document. */
  function poser(page) {
    page.cadre.classList.remove('is-vol', 'is-dessous');
    ['transform', 'clip-path', 'opacity', 'transform-origin', 'will-change'].forEach((n) => page.cadre.style.removeProperty(n));
    page.cadre.classList.remove('pf-en-mouvement');
    page.el.style.removeProperty('top');
  }

  /** Termine tout de suite le mouvement en cours. */
  function finirVol() {
    const v = vol;
    if (!v) return;
    v.forme.r.poser(v.forme.r.cible);
    v.fin();
  }

  /** Lance un mouvement de page. fin() range l'écran, une seule fois. */
  function voler(forme, page, sens, ranger, mouvement) {
    let fini = false;
    let resoudre;
    const promesse = new Promise((ok) => { resoudre = ok; });
    const v = {
      forme, page, sens, promesse,
      fin() {
        if (fini) return;
        fini = true;
        if (vol === v) vol = null;
        ranger();
        forme.detruire();
        resoudre();
      },
      abandonner() { fini = true; resoudre(); },
    };
    vol = v;
    mouvement().then(() => v.fin());
    return promesse;
  }

  const iconeDe = (id) => icones.get(id) ?? icones.get(defs.find((d) => d.id === id)?.parent) ?? icones.get(accueil) ?? null;

  /** La page naît de sa source et recouvre celle de dessous. */
  function monter(page, dessous, { source, reglage, recul }) {
    page.cadre.classList.add('is-vol');
    zone.appendChild(page.cadre);
    page.montrer();
    window.scrollTo(0, 0);
    const forme = new Forme(page.cadre, { rayon: 0, ombre: OMBRE_PAGE, recule: dessous.cadre, voir: reculer(dessous.cadre, recul) });
    const noeud = typeof source === 'function' ? source() : source;
    if (noeud) forme.partir(source, optionsDepart(noeud));
    return { forme, reglage };
  }

  function afficher(page, sens, depuisWidget = {}) {
    fermerCouche(false);
    finirVol();
    const avant = pile[pile.length - 1];
    const { depuis = null, retour: versWidget = null } = depuisWidget;

    if (sens === 'avant' && avant) {
      avant.scroll = window.scrollY;
      // Départ : le widget, sinon l'élément touché, sinon l'icône de l'application en cours.
      const donne = typeof depuis === 'function' ? depuis() : depuis;
      let source = visible(donne) ? depuis : depart();
      let reglage = versWidget ? REGLAGES.widgetEnPage : REGLAGES.ligneOuvrir;
      if (!source) { source = iconeDe(actif); reglage = REGLAGES.pageOuvrir; }
      page.widget = Boolean(versWidget);
      page.source = versWidget ?? (typeof source === 'function' ? source : () => source);
      pile.push(page);
      avant.cadre.classList.remove('is-haut');
      marquerHaut();
      fixer(avant, 'is-dessous', avant.scroll);
      const { forme } = monter(page, avant, { source, reglage, recul: 0.05 });
      voler(forme, page, 'avant', () => {
        forme.liberer();
        poser(page);
        poser(avant);
        avant.cadre.hidden = true;
      }, () => forme.ouvrir(reglage));
      return;
    }

    const anciennes = pile;
    pile = [page];
    anciennes.forEach((p) => p.cadre.classList.remove('is-haut'));
    marquerHaut();

    // Retour à l'accueil par le Dock : la page rentre dans son icône, l'accueil est déjà dessous.
    if (sens === 'accueil' && avant) {
      anciennes.slice(0, -1).forEach(detruire);
      avant.controller.abort();
      fixer(avant, 'is-vol', window.scrollY);
      page.cadre.classList.add('is-dessous');
      zone.insertBefore(page.cadre, avant.cadre);
      page.montrer();
      window.scrollTo(0, 0);
      const forme = new Forme(avant.cadre, { rayon: 0, ombre: OMBRE_PAGE, recule: page.cadre, voir: reculer(page.cadre, 0.07) });
      const icone = iconeDe(avant.onglet);
      forme.partir(icone, optionsDepart(icone));
      forme.ouvert = true;
      forme.r.poser(1);
      voler(forme, page, 'fermer', () => { forme.liberer(); avant.cadre.remove(); poser(page); }, () => forme.fermer(REGLAGES.pageFermer));
      return;
    }

    // Onglet : la nouvelle page naît de son icône, l'ancienne recule dessous.
    if (sens === 'onglet' && avant) {
      anciennes.slice(0, -1).forEach(detruire);
      avant.controller.abort();
      fixer(avant, 'is-dessous', window.scrollY);
      const source = depuis ?? iconeDe(page.onglet);
      const reglage = versWidget ? REGLAGES.widgetEnPage : REGLAGES.pageOuvrir;
      const { forme } = monter(page, avant, { source, reglage, recul: 0.07 });
      voler(forme, page, 'avant', () => { forme.liberer(); poser(page); avant.cadre.remove(); }, () => forme.ouvrir(reglage));
      return;
    }

    anciennes.forEach(detruire);
    zone.appendChild(page.cadre);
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

  /** Widget qui contient l'élément touché : la page en naît et y retourne. */
  function widgetTouche() {
    const cle = depart()?.closest('[data-widget]')?.dataset.widget;
    return cle ? () => Array.from(document.querySelectorAll(`[data-widget="${cle}"]`)).find(visible) ?? null : null;
  }

  /** Ouvre un onglet du Dock, ou empile l'écran d'une autre application quand un but est donné. */
  function aller(id, opts = {}) {
    const def = defs.find((d) => d.id === id);
    if (!def) return;
    if (def.ouvre) { aller(def.ouvre[0], { ...opts, ...def.ouvre[1] }); return; }
    let { initial = false, depuis = null, retour: versWidget = null, reglage, ...options } = opts;
    const w = depuis ? null : widgetTouche();
    if (w) depuis = versWidget = w;
    const page = creer(def.renderMobile, options);
    const empiler = !initial && pile.length > 0 && (Object.keys(options).length > 0 || !icones.has(id));
    const ancien_ = actif;
    // Page née d'un widget de l'accueil et rien n'a été enregistré : l'accueil gardé dessous est à jour, on y revient.
    if (id === accueil && !initial && pile.length === 2 && pile[1].widget && pile[0].onglet === accueil && pile[0].ecritures === nbEcritures() && !Object.keys(options).length) {
      page.controller.abort();
      marquer(id);
      retour();
      return;
    }
    if (!empiler) marquer(id);
    page.onglet = empiler ? ancien_ : id;
    // L'onglet déjà ouvert se recharge en fondu ; les autres volent depuis ou vers le Dock.
    const sens = empiler ? 'avant' : initial ? 'debut' : id === accueil && (pile.length > 1 || ancien_ !== accueil) ? 'accueil' : id === ancien_ ? 'fondu' : 'onglet';
    afficher(page, sens, { depuis, retour: versWidget });
  }

  /** Empile une page intérieure : rendre(page, contexte). */
  function pousser(rendre, options = {}) {
    const page = creer(rendre, options);
    page.onglet = actif;
    const w = widgetTouche();
    afficher(page, 'avant', { depuis: w, retour: w });
  }

  /** La page rentre dans sa source. La promesse se résout à l'arrivée. */
  function retour() {
    if (pile.length < 2) { aller(icones.has(actif) ? actif : accueil); return vol?.promesse ?? Promise.resolve(); }
    fermerCouche(false);
    // Retour pendant l'ouverture : le même mouvement repart en arrière, sans saut.
    const enCours = vol && vol.sens === 'avant' && vol.page === pile[pile.length - 1] ? vol : null;
    if (enCours) { enCours.abandonner(); vol = null; } else finirVol();
    const sortante = pile.pop();
    const entrante = pile[pile.length - 1];
    sortante.cadre.classList.remove('is-haut');
    marquerHaut();
    sortante.controller.abort();
    fixer(sortante, 'is-vol', enCours ? 0 : window.scrollY);
    fixer(entrante, 'is-dessous', entrante.scroll);
    window.scrollTo(0, 0);
    let source = sortante.source;
    if (!visible(source?.())) source = () => iconeDe(sortante.onglet);
    const reglage = sortante.widget ? REGLAGES.pageEnWidget : REGLAGES.ligneFermer;
    let forme = enCours?.forme;
    if (!forme) {
      forme = new Forme(sortante.cadre, { rayon: 0, ombre: OMBRE_PAGE, recule: entrante.cadre, voir: reculer(entrante.cadre, 0.05) });
      forme.partir(source, optionsDepart(source()));
      forme.ouvert = true;
      forme.r.poser(1);
    }
    return voler(forme, sortante, 'fermer', () => {
      forme.liberer();
      sortante.cadre.remove();
      poser(entrante);
      window.scrollTo(0, entrante.scroll);
    }, () => forme.fermer(reglage));
  }

  defs.filter((d) => !d.horsPoche).forEach((def) => {
    const b = iconeDock(def, () => aller(def.id));
    icones.set(def.id, b);
    dock.appendChild(b);
  });
  return { el: h('div poche mac', zone, dock), aller, pousser, retour, dock, pastille: (id, n, quoi) => icones.get(id)?.pastille(n, quoi), get actif() { return actif; } };
}
