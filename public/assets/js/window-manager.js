// Gestionnaire de fenêtres desktop réutilisable (façon macOS).
// Les applications s'y branchent avec { id, title, defaultBounds, render }.

import {
  agrandirFenetre,
  annulerAnimation,
  fermerFenetre,
  ouvrirDepuisRect,
  premierPlanFenetre,
  reduireVersDock,
} from './animations.js';
import { el } from './format.js';

/** Marge minimale autour d'une fenêtre (bords de l'écran, barre de menus, dock). */
const MARGE = 12;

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

  function focus(id, { animateRestore = true } = {}) {
    const inst = instances.get(id);
    if (!inst || inst.closing) {
      return;
    }
    const etaitMinimisee = inst.minimized;
    const etaitArrierePlan = activeId !== null && activeId !== id;

    inst.minimized = false;
    inst.el.classList.remove('is-hidden');
    annulerAnimation(inst.el);

    zCounter += 1;
    inst.el.style.zIndex = String(zCounter);
    activeId = id;
    syncFocusClasses();

    if (etaitMinimisee && animateRestore) {
      inst.el.classList.add('is-animating');
      ouvrirDepuisRect(inst.el, originRectFor(id)).finally(() => {
        inst.el.classList.remove('is-animating');
      });
    } else if (etaitArrierePlan) {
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
    focus(id, { animateRestore: false });
    inst.el.classList.add('is-animating');
    agrandirFenetre(inst.el, avantRect).finally(() => {
      inst.el.classList.remove('is-animating');
    });
  }

  function attachDrag(winEl, barEl, inst) {
    barEl.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button') || inst.maximized) {
        return;
      }
      focus(inst.id);
      const startX = event.clientX;
      const startY = event.clientY;
      const rect = winEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const maxTop = Math.max(0, zoneUtile().height - rect.height - MARGE);
      const offsetX = startX - rect.left;
      const offsetY = startY - rect.top;

      const onMove = (moveEvent) => {
        const nextLeft = Math.max(0, Math.min(stageRect.width - 120, moveEvent.clientX - stageRect.left - offsetX));
        const nextTop = Math.max(0, Math.min(maxTop, moveEvent.clientY - stageRect.top - offsetY));
        inst.bounds.left = Math.round(nextLeft);
        inst.bounds.top = Math.round(nextTop);
        winEl.style.left = `${inst.bounds.left}px`;
        winEl.style.top = `${inst.bounds.top}px`;
      };

      const onUp = () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });
  }

  /** Place offerte aux fenêtres : le bureau moins la hauteur réservée au dock. */
  function zoneUtile() {
    const { width, height } = stageEl.getBoundingClientRect();
    const dock = parseFloat(getComputedStyle(stageEl).getPropertyValue('--pf-dock-zone')) || 0;
    return { width, height: height - dock };
  }

  function clampBounds(bounds) {
    const zone = zoneUtile();
    const maxW = Math.max(360, zone.width - 32);
    const maxH = Math.max(200, zone.height - 2 * MARGE);
    const width = Math.min(bounds.width ?? 960, maxW);
    const height = Math.min(bounds.height ?? 680, maxH);
    const left = Math.max(MARGE, Math.min(bounds.left ?? Math.round((zone.width - width) / 2), zone.width - width - MARGE));
    const top = Math.max(MARGE, Math.min(bounds.top ?? Math.round((zone.height - height) / 2), zone.height - height - MARGE));
    return { left, top, width, height };
  }

  /** Place une fenêtre selon les dimensions souhaitées, ramenées à la zone utile du moment. */
  function placer(inst) {
    const { left, top, width, height } = clampBounds(inst.bounds);
    inst.el.style.left = `${left}px`;
    inst.el.style.top = `${top}px`;
    inst.el.style.width = `${width}px`;
    inst.el.style.height = `${height}px`;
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
    const barEl = appDef.frameless
      ? null
      : el('header', { className: 'pf-wbar' }, [
        dotsEl,
        el('h3', { textContent: appDef.title }),
        el('div', { className: 'pf-wbar-spacer' }),
      ]);

    const winEl = el('section', {
      className: `pf-window${appDef.frameless ? ' is-frameless' : ''}`,
      role: 'dialog',
      'aria-label': appDef.title,
      tabIndex: '-1',
      onPointerDown: () => {
        if (activeId !== id) {
          focus(id);
        }
      },
    }, barEl ? [barEl, bodyEl] : [bodyEl]);

    const controller = new AbortController();
    const bounds = { ...(appDef.defaultBounds ?? {}), ...(options.bounds ?? {}) };
    const inst = { id, el: winEl, bounds, controller, minimized: false, maximized: false, closing: false };
    instances.set(id, inst);
    placer(inst);
    if (barEl) {
      attachDrag(winEl, barEl, inst);
    }
    stageEl.appendChild(winEl);

    appDef.render(bodyEl, {
      close: () => close(id),
      openApp: (targetId, opts = {}) => open(targetId, opts),
      signal: controller.signal,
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
    if (event.key === 'Escape' && activeId !== null) {
      // Laisser les feuilles/alertes modales et fenêtres de détail intercepter Échap en priorité.
      if (document.querySelector('.pf-sheet-backdrop, .pf-sheetm, .pf-ioscrim, .pf-v2-detail-overlay')) {
        return;
      }
      close(activeId);
    }
  }, signal ? { signal } : undefined);

  // Écran rétréci ou agrandi : les fenêtres ouvertes restent entières au-dessus du dock.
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
