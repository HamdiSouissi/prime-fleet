// Gestionnaire de fenêtres desktop réutilisable (façon macOS).
// Les applications s'y branchent avec { id, title, defaultBounds, render }. defaultBounds : objet ou fonction (largeur, hauteur).
// mac : true pour une fenêtre dessinée en entier par render(fenêtre), pastilles comprises (feux() de ui.js).

import {
  agrandirFenetre,
  annulerAnimation,
  fermerFenetre,
  ouvrirDepuisRect,
  premierPlanFenetre,
  reduireVersDock,
  restaurerDepuisDock,
} from './animations.js';
import { el } from './format.js';
import { h } from './ui.js';

/** Marge autour d'une fenêtre à l'ouverture. */
const MARGE = 12;
/** Hauteur de la barre de menus : aucune fenêtre ne passe dessous. */
const HAUT = 32;
/** Partie de la fenêtre qui reste saisissable après un déplacement : barre de titre et largeur. */
const BARRE = 60;
const LARGEUR_VISIBLE = 120;
/** Éléments qui gardent leur propre clic au lieu de déplacer la fenêtre. */
const INTERACTIF = 'button, a, input, select, textarea, label, [role="button"], .pf-sheet';

export function createWindowManager(stageEl, { onStateChange, signal, getOriginRect } = {}) {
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
    inst.el.style.zIndex = String(zCounter);
    activeId = id;
    syncFocusClasses();

    if (etaitMinimisee && animateRestore) {
      inst.el.classList.add('is-animating');
      restaurerDepuisDock(inst.el, originRectFor(id)).finally(() => {
        inst.el.classList.remove('is-animating');
      });
    } else if (etaitArrierePlan && impulsion) {
      premierPlanFenetre(inst.el);
    }

    if (!inst.el.contains(document.activeElement)) {
      inst.el.focus({ preventScroll: true });
    }
    notify();
  }

  function finaliserFermeture(id, inst) {
    inst.controller.abort();
    inst.el.remove();
    if (instances.get(id) === inst) {
      instances.delete(id);
    }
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

    inst.el.classList.add('is-animating');
    fermerFenetre(inst.el).finally(() => {
      inst.el.classList.remove('is-animating');
      if (instances.get(id) === inst && inst.closing) {
        finaliserFermeture(id, inst);
      }
    });
  }

  function minimize(id) {
    const inst = instances.get(id);
    if (!inst || inst.closing || inst.minimized) {
      return;
    }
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
      }
    });
  }

  function toggleMaximize(id) {
    const inst = instances.get(id);
    if (!inst || inst.closing) {
      return;
    }
    const avantRect = inst.el.getBoundingClientRect();
    inst.maximized = !inst.maximized;
    inst.el.classList.toggle('is-maximized', inst.maximized);
    majRecouvrement(inst);
    focus(id, { animateRestore: false });
    inst.el.classList.add('is-animating');
    agrandirFenetre(inst.el, avantRect).finally(() => {
      inst.el.classList.remove('is-animating');
    });
  }

  function attachDrag(winEl, barEl, inst) {
    barEl.addEventListener('pointerdown', (event) => {
      if (event.target.closest(INTERACTIF) || inst.maximized) {
        return;
      }
      if (barEl === winEl) {
        // Fenêtre sans barre de titre : tout le bandeau du haut sert de poignée.
        const dansBandeau = event.clientY - winEl.getBoundingClientRect().top < BARRE;
        if (!dansBandeau || event.target.closest('.pf-side-dots, .pf-feux')) {
          return;
        }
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
    const { width: largeur, height: hauteur } = stageEl.getBoundingClientRect();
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

  function makeWindowDots(appDef) {
    return el('div', { className: 'pf-dots' }, [
      el('button', {
        type: 'button',
        className: 'pf-dot-btn',
        'aria-label': `Fermer ${appDef.title}`,
        onClick: () => close(appDef.id),
      }),
      el('button', {
        type: 'button',
        className: 'pf-dot-btn is-min',
        'aria-label': `Réduire ${appDef.title}`,
        onClick: () => minimize(appDef.id),
      }),
      el('button', {
        type: 'button',
        className: 'pf-dot-btn is-max',
        'aria-label': `Agrandir ${appDef.title}`,
        onClick: () => toggleMaximize(appDef.id),
      }),
    ]);
  }

  function open(id, options = {}) {
    const existing = instances.get(id);
    if (existing) {
      if (existing.closing) {
        annulerAnimation(existing.el);
        finaliserFermeture(id, existing);
      } else {
        focus(id);
        return;
      }
    }
    const appDef = apps.get(id);
    if (!appDef) {
      return;
    }

    const dotsEl = makeWindowDots(appDef);
    const bodyEl = el('div', { className: 'pf-wbody' });
    const barEl = appDef.mac || appDef.frameless
      ? null
      : el('header', { className: 'pf-wbar' }, [
        dotsEl,
        el('h3', { textContent: appDef.title }),
        el('div', { className: 'pf-wbar-spacer' }),
      ]);

    const winEl = appDef.mac
      ? h('section win')
      : el('section', { className: `pf-window${appDef.frameless ? ' is-frameless' : ''}` }, barEl ? [barEl, bodyEl] : [bodyEl]);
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
      if (appDef.mac && event.clientY - winEl.getBoundingClientRect().top < BARRE && !event.target.closest(INTERACTIF)) toggleMaximize(id);
    });

    const controller = new AbortController();
    const bounds = options.bounds ?? appDef.defaultBounds ?? {};
    const inst = { id, el: winEl, bounds, deplacee: false, controller, minimized: false, maximized: false, closing: false };
    instances.set(id, inst);
    attachDrag(winEl, barEl ?? winEl, inst);
    stageEl.appendChild(winEl);
    placer(inst);

    appDef.render(appDef.mac ? winEl : bodyEl, {
      close: () => close(id),
      openApp: (targetId, opts = {}) => open(targetId, opts),
      signal: controller.signal,
      /** Change la place d'une fenêtre que l'utilisateur n'a pas déplacée. */
      placerFenetre: (place) => {
        if (inst.deplacee) return;
        inst.bounds = place;
        placer(inst);
      },
      windowControls: appDef.frameless ? dotsEl : null,
      attachDragHandle: (handleEl) => {
        if (handleEl) {
          attachDrag(winEl, handleEl, inst);
        }
      },
    });
    focus(id, { animateRestore: false });

    if (options.animate !== false) {
      const origin = options.originRect || originRectFor(id);
      if (origin) {
        winEl.classList.add('is-animating');
        ouvrirDepuisRect(winEl, origin).finally(() => {
          winEl.classList.remove('is-animating');
        });
      }
    }
  }

  function closeActive() {
    if (activeId !== null) {
      close(activeId);
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeId !== null && !event.defaultPrevented && !document.querySelector('.pf-voile')) {
      // Laisser les feuilles/alertes modales et fenêtres de détail intercepter Échap en priorité.
      if (document.querySelector('.pf-voile, .pf-couche, .pf-sheet-backdrop, .pf-sheetm, .pf-ioscrim, .pf-v2-detail-overlay')) {
        return;
      }
      close(activeId);
    }
  }, signal ? { signal } : undefined);

  // Écran rétréci ou agrandi : les fenêtres ouvertes se recalent.
  const observateurBureau = new ResizeObserver(() => {
    if (stageEl.clientWidth > 0) {
      instances.forEach(placer);
    }
  });
  observateurBureau.observe(stageEl);

  if (signal) {
    signal.addEventListener('abort', () => {
      observateurBureau.disconnect();
      for (const inst of instances.values()) {
        annulerAnimation(inst.el);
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
