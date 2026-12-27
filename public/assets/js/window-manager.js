// Gestionnaire de fenêtres desktop réutilisable (façon macOS).
// Les applications s'y branchent avec { id, title, defaultBounds, render }. defaultBounds : objet ou fonction (largeur, hauteur).
// mac : true pour une fenêtre dessinée en entier par render(fenêtre), pastilles comprises (feux() de ui.js).

import { annulerAnimation, premierPlanFenetre, reduireVersDock, restaurerDepuisDock } from './animations.js';
import { Cadre, Forme, REGLAGES, coupIcone, optionsDepart, visible } from './mouvement.js';
import { h } from './ui.js';

/** Marge autour d'une fenêtre à l'ouverture. */
const MARGE = 12;
/** Hauteur de la barre de menus : aucune fenêtre ne passe dessous. */
const HAUT = 32;
/** Partie de la fenêtre qui reste saisissable après un déplacement : barre de titre et largeur. */
const BARRE = 60;
const LARGEUR_VISIBLE = 120;
/** Éléments qui gardent leur propre clic au lieu de déplacer la fenêtre. */
const INTERACTIF = 'button, a, input, select, textarea, label, [role="button"]';
/** Partie extérieure de l'ombre de .pf-win, redessinée pendant le mouvement. */
const OMBRE_FENETRE = '0 0 0 .5px rgba(8,16,36,.22),0 30px 80px rgba(10,24,54,.32),0 6px 18px rgba(10,24,54,.12)';
/** Rayon d'une fenêtre. */
const RAYON = 26;

export function createWindowManager(stageEl, { onStateChange, signal, getOriginRect, getIcone } = {}) {
  const apps = new Map();
  const instances = new Map();
  let zCounter = 10;
  let activeId = null;

  function notify() {
    if (typeof onStateChange === 'function') {
      onStateChange(getSnapshot());
    }
  }

  function getSnapshot() {
    const result = [];
    for (const [id, inst] of instances.entries()) {
      if (inst.closing) {
        continue;
      }
      result.push({ id, minimized: inst.minimized, active: activeId === id });
    }
    return result;
  }

  function originRectFor(id) {
    if (typeof getOriginRect !== 'function') {
      return null;
    }
    try {
      return getOriginRect(id) || null;
    } catch {
      return null;
    }
  }

  /** La fenêtre, son image de départ et son ombre gardent le même plan. */
  function empiler(inst, z) {
    inst.el.style.zIndex = String(z);
    [inst.forme.fantome, inst.forme.omb].forEach((n) => n?.style.setProperty('z-index', String(z)));
  }

  function register(appDef) {
    apps.set(appDef.id, appDef);
  }

  function syncFocusClasses() {
    for (const [id, inst] of instances.entries()) {
      inst.el.classList.toggle('is-focused', id === activeId && !inst.minimized && !inst.closing);
    }
  }

  function focus(id, { animateRestore = true, impulsion = true } = {}) {
    const inst = instances.get(id);
    if (!inst || inst.closing) {
      return;
    }
    const etaitMinimisee = inst.minimized;
    const etaitArrierePlan = activeId !== null && activeId !== id;

    inst.minimized = false;
    inst.el.classList.remove('is-hidden');
    annulerAnimation(inst.el);
    majRecouvrement(inst);

    zCounter += 1;
    empiler(inst, zCounter);
    activeId = id;
    syncFocusClasses();

    if (etaitMinimisee && animateRestore) {
      inst.el.classList.add('is-animating');
      restaurerDepuisDock(inst.el, originRectFor(id)).finally(() => {
        inst.el.classList.remove('is-animating');
      });
    } else if (etaitArrierePlan && impulsion && !inst.forme.bouge) {
      premierPlanFenetre(inst.el);
    }

    if (!inst.el.contains(document.activeElement)) {
      inst.el.focus({ preventScroll: true });
    }
    notify();
  }

  function finaliserFermeture(id, inst) {
    inst.controller.abort();
    inst.forme.detruire();
    inst.el.remove();
    if (instances.get(id) === inst) {
      instances.delete(id);
    }
    passerLaMain(id);
  }

  /** La fenêtre active s'en va : la suivante prend la main tout de suite. */
  function passerLaMain(id) {
    if (activeId === id) {
      activeId = null;
      const remaining = Array.from(instances.entries())
        .filter(([, item]) => !item.minimized && !item.closing)
        .map(([itemId]) => itemId);
      if (remaining.length > 0) {
        focus(remaining[remaining.length - 1], { animateRestore: false });
        return;
      }
    }
    syncFocusClasses();
    notify();
  }

  /** Ouverture depuis la place préparée ; à l'arrivée, l'élément de départ réapparaît. */
  async function deployer(id, inst, reglage) {
    await inst.forme.ouvrir(reglage);
    if (instances.get(id) === inst && !inst.closing && inst.forme.r.p === 1) inst.forme.liberer();
  }

  /** Termine tout de suite un agrandissement en cours. */
  function finirCadre(inst) {
    if (!inst.cadreBouge) return;
    inst.cadre.r.poser(inst.maximized ? 1 : 0);
    poserCadre(inst);
  }

  /** Fin d'un agrandissement ou d'un retour : le CSS reprend la main. */
  function poserCadre(inst) {
    inst.cadreBouge = false;
    inst.el.classList.toggle('is-maximized', inst.maximized);
    placer(inst);
    inst.el.style.removeProperty('border-radius');
  }

  function close(id, { immediate = false } = {}) {
    const inst = instances.get(id);
    if (!inst) {
      return;
    }
    if (inst.closing) {
      if (immediate) {
        annulerAnimation(inst.el);
        finaliserFermeture(id, inst);
      }
      return;
    }
    inst.closing = true;
    annulerAnimation(inst.el);

    if (immediate || inst.minimized) {
      finaliserFermeture(id, inst);
      return;
    }

    finirCadre(inst);
    const { forme } = inst;
    forme.rayon = inst.maximized ? 0 : RAYON;
    forme.rayonBas = forme.rayon;
    inst.el.style.pointerEvents = 'none';
    const dessus = Number(inst.el.style.zIndex);
    passerLaMain(id);
    // La fenêtre qui part reste au-dessus de celle qui reprend la main.
    if (dessus) empiler(inst, ++zCounter);

    const widget = inst.retour?.();
    let fin;
    if (visible(widget)) {
      forme.partir(inst.retour, optionsDepart(widget));
      fin = forme.fermer(REGLAGES.fenetreEnWidget);
      // Le widget, encore vide à l’écran, reprend tout de suite les clics.
      const cache = forme.source;
      if (cache) {
        cache.style.removeProperty('visibility');
        cache.style.opacity = '0';
        fin.then(() => cache.style.removeProperty('opacity'));
      }
    } else {
      fin = forme.fermerSurPlace();
    }
    fin.then((parti) => {
      if (parti && instances.get(id) === inst && inst.closing) {
        finaliserFermeture(id, inst);
      }
    });
  }

  function minimize(id) {
    const inst = instances.get(id);
    if (!inst || inst.closing || inst.minimized) {
      return;
    }
    finirCadre(inst);
    inst.forme.r.poser(1);
    inst.forme.liberer();
    inst.minimized = true;
    if (activeId === id) {
      activeId = null;
    }
    syncFocusClasses();
    notify();

    annulerAnimation(inst.el);
    inst.el.classList.add('is-animating');
    reduireVersDock(inst.el, originRectFor(id)).finally(() => {
      inst.el.classList.remove('is-animating');
      if (instances.get(id) === inst && inst.minimized && !inst.closing) {
        inst.el.classList.add('is-hidden');
        coupIcone(getIcone?.(id));
      }
    });
  }

  function toggleMaximize(id) {
    const inst = instances.get(id);
    if (!inst || inst.closing) {
      return;
    }
    focus(id, { animateRestore: false, impulsion: false });
    inst.forme.r.poser(1);
    inst.forme.liberer();
    const agrandir = !inst.maximized;
    inst.maximized = agrandir;
    inst.cadreBouge = true;
    inst.el.classList.remove('is-maximized');
    inst.el.style.setProperty('--pf-sous-dock', `${hauteurDock()}px`);
    const normal = clampBounds(inst.bounds, inst.deplacee);
    const entier = { left: 0, top: HAUT, width: stageEl.clientWidth, height: stageEl.clientHeight - HAUT };
    inst.cadre.vers(agrandir, normal, entier).then((arrive) => {
      if (arrive && instances.get(id) === inst && inst.cadreBouge && inst.maximized === agrandir) poserCadre(inst);
    });
  }

  function attachDrag(winEl, inst) {
    winEl.addEventListener('pointerdown', (event) => {
      if (event.target.closest(INTERACTIF) || inst.maximized || inst.cadreBouge || inst.forme.bouge) {
        return;
      }
      // Tout le bandeau du haut sert de poignée.
      if (event.clientY - winEl.getBoundingClientRect().top >= BARRE || event.target.closest('.pf-feux')) {
        return;
      }
      focus(inst.id, { impulsion: false });
      stageEl.classList.add('is-dragging');
      const startX = event.clientX;
      const startY = event.clientY;
      const rect = winEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const maxTop = limiteBasse();
      const offsetX = startX - rect.left;
      const offsetY = startY - rect.top;

      const onMove = (moveEvent) => {
        if (moveEvent.buttons === 0) {
          // Bouton relâché hors du navigateur.
          onUp();
          return;
        }
        const nextLeft = Math.max(0, Math.min(stageRect.width - LARGEUR_VISIBLE, moveEvent.clientX - stageRect.left - offsetX));
        const nextTop = Math.max(HAUT, Math.min(maxTop, moveEvent.clientY - stageRect.top - offsetY));
        if (!inst.deplacee) {
          inst.deplacee = true;
          inst.bounds = { width: winEl.offsetWidth, height: winEl.offsetHeight };
        }
        inst.bounds.left = Math.round(nextLeft);
        inst.bounds.top = Math.round(nextTop);
        winEl.style.left = `${inst.bounds.left}px`;
        winEl.style.top = `${inst.bounds.top}px`;
        majRecouvrement(inst);
      };

      const onUp = () => {
        stageEl.classList.remove('is-dragging');
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointercancel', onUp);
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    });
  }

  /** Hauteur du bas de l'écran occupée par le dock, posé par-dessus les fenêtres. */
  function hauteurDock() {
    return parseFloat(getComputedStyle(stageEl).getPropertyValue('--pf-dock-zone')) || 0;
  }

  /** Une fenêtre descend librement ; seule sa barre de titre reste au-dessus du dock pour pouvoir la reprendre. */
  function limiteBasse() {
    return Math.max(0, stageEl.clientHeight - hauteurDock() - BARRE);
  }

  /** Dimensions souhaitées ramenées à l'écran. Une fenêtre déplacée à la main garde sa position, même débordante. */
  function clampBounds(souhait, deplacee) {
    const largeur = stageEl.clientWidth;
    const hauteur = stageEl.clientHeight;
    const bounds = typeof souhait === 'function' ? souhait(largeur, hauteur) : souhait;
    const width = Math.min(bounds.width ?? 960, Math.max(360, largeur - 32));
    const height = Math.min(bounds.height ?? 680, Math.max(200, hauteur - HAUT - 2 * MARGE));
    if (deplacee) {
      return {
        left: Math.max(0, Math.min(bounds.left, largeur - LARGEUR_VISIBLE)),
        top: Math.max(HAUT, Math.min(bounds.top, limiteBasse())),
        width,
        height,
      };
    }
    const left = Math.max(MARGE, Math.min(bounds.left ?? Math.round((largeur - width) / 2), largeur - width - MARGE));
    const top = Math.max(HAUT + MARGE, Math.min(bounds.top ?? Math.round((hauteur - height) / 2), hauteur - height - MARGE));
    return { left, top, width, height };
  }

  /**
   * Indique au CSS la hauteur de fenêtre située plus bas que le haut du dock :
   * les zones défilantes s'allongent d'autant pour que leur fin remonte au-dessus.
   */
  function majRecouvrement(inst) {
    const bas = inst.el.offsetTop + inst.el.offsetHeight;
    const cache = Math.max(0, bas - (stageEl.clientHeight - hauteurDock()));
    inst.el.style.setProperty('--pf-sous-dock', `${cache}px`);
  }

  function placer(inst) {
    const { left, top, width, height } = clampBounds(inst.bounds, inst.deplacee);
    inst.el.style.left = `${left}px`;
    inst.el.style.top = `${top}px`;
    inst.el.style.width = `${width}px`;
    inst.el.style.height = `${height}px`;
    majRecouvrement(inst);
  }

  function open(id, options = {}) {
    const existing = instances.get(id);
    if (existing) {
      if (!existing.closing) {
        focus(id);
        return;
      }
      if (options.neuf) {
        annulerAnimation(existing.el);
        finaliserFermeture(id, existing);
      } else {
        // Rouverte pendant sa fermeture : elle repart d'où elle en est.
        existing.closing = false;
        existing.el.style.removeProperty('pointer-events');
        existing.forme.ouvert = true;
        focus(id, { animateRestore: false, impulsion: false });
        deployer(id, existing, options.reglage ?? REGLAGES.fenetreOuvrir);
        return;
      }
    }
    const appDef = apps.get(id);
    if (!appDef) {
      return;
    }

    const winEl = h('section win');
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', appDef.title);
    winEl.tabIndex = -1;
    winEl.addEventListener('pointerdown', () => {
      if (activeId !== id) {
        // Sans impulsion : l'échelle déplacerait le bouton visé entre l'appui et le relâchement, et le clic serait perdu.
        focus(id, { impulsion: false });
      }
    });
    winEl.addEventListener('click', (event) => {
      const feu = event.target.closest('[data-feu]')?.dataset.feu;
      if (feu === 'fermer') close(id);
      else if (feu === 'reduire') minimize(id);
      else if (feu === 'agrandir') toggleMaximize(id);
    });
    winEl.addEventListener('dblclick', (event) => {
      if (event.clientY - winEl.getBoundingClientRect().top < BARRE && !event.target.closest(INTERACTIF)) toggleMaximize(id);
    });

    const controller = new AbortController();
    const bounds = options.bounds ?? appDef.defaultBounds ?? {};
    const inst = { id, el: winEl, bounds, deplacee: false, controller, minimized: false, maximized: false, closing: false, retour: options.retour ?? null, cadreBouge: false };
    inst.cadre = new Cadre(winEl, RAYON);
    instances.set(id, inst);
    attachDrag(winEl, inst);
    stageEl.appendChild(winEl);
    placer(inst);
    inst.forme = new Forme(winEl, { rayon: RAYON, ombre: OMBRE_FENETRE });

    appDef.render(winEl, {
      close: () => close(id),
      openApp: (targetId, opts = {}) => open(targetId, opts),
      signal: controller.signal,
      /** Change la place d'une fenêtre que l'utilisateur n'a pas déplacée. */
      placerFenetre: (place) => {
        if (inst.deplacee) return;
        inst.bounds = place;
        placer(inst);
      },
    });
    focus(id, { animateRestore: false, impulsion: false });

    // Départ : l'élément donné, sinon l'icône du Dock. Préparé avant la première image.
    const donne = typeof options.depuis === 'function' ? options.depuis() : options.depuis;
    const source = visible(donne) ? options.depuis : getIcone?.(id);
    const noeud = typeof source === 'function' ? source() : source;
    if (noeud) inst.forme.partir(source, optionsDepart(noeud));
    deployer(id, inst, options.reglage ?? REGLAGES.fenetreOuvrir);
  }

  function closeActive() {
    if (activeId !== null) {
      close(activeId);
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeId !== null && !event.defaultPrevented) {
      // Laisser les feuilles/alertes modales et fenêtres de détail intercepter Échap en priorité.
      if (document.querySelector('.pf-voile:not(.is-sortie), .pf-couche:not(.is-sortie)')) {
        return;
      }
      close(activeId);
    }
  }, signal ? { signal } : undefined);

  // Écran rétréci ou agrandi : les fenêtres ouvertes se recalent.
  const observateurBureau = new ResizeObserver(() => {
    if (stageEl.clientWidth > 0) {
      instances.forEach((inst) => { if (!inst.cadreBouge) placer(inst); });
    }
  });
  observateurBureau.observe(stageEl);

  if (signal) {
    signal.addEventListener('abort', () => {
      observateurBureau.disconnect();
      for (const inst of instances.values()) {
        annulerAnimation(inst.el);
        inst.forme.detruire();
        inst.controller.abort();
      }
      instances.clear();
    }, { once: true });
  }

  return {
    register,
    open,
    close,
    minimize,
    focus,
    closeActive,
    isOpen: (id) => {
      const inst = instances.get(id);
      return Boolean(inst && !inst.closing);
    },
    getSnapshot,
  };
}
