// Gestionnaire de fenêtres desktop réutilisable (façon macOS).
// Les futures applications s'y branchent avec { id, title, defaultBounds, render }.

import { el } from './format.js';

export function createWindowManager(stageEl, { onStateChange, signal } = {}) {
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
      result.push({ id, minimized: inst.minimized, active: activeId === id });
    }
    return result;
  }

  function register(appDef) {
    apps.set(appDef.id, appDef);
  }

  function focus(id) {
    const inst = instances.get(id);
    if (!inst) {
      return;
    }
    inst.minimized = false;
    inst.el.classList.remove('is-hidden');
    zCounter += 1;
    inst.el.style.zIndex = String(zCounter);
    activeId = id;
    if (!inst.el.contains(document.activeElement)) {
      inst.el.focus({ preventScroll: true });
    }
    notify();
  }

  function close(id) {
    const inst = instances.get(id);
    if (!inst) {
      return;
    }
    inst.controller.abort();
    inst.el.remove();
    instances.delete(id);
    if (activeId === id) {
      activeId = null;
      const remaining = Array.from(instances.keys());
      if (remaining.length > 0) {
        focus(remaining[remaining.length - 1]);
        return;
      }
    }
    notify();
  }

  function minimize(id) {
    const inst = instances.get(id);
    if (!inst) {
      return;
    }
    inst.minimized = true;
    inst.el.classList.add('is-hidden');
    if (activeId === id) {
      activeId = null;
    }
    notify();
  }

  function toggleMaximize(id) {
    const inst = instances.get(id);
    if (!inst) {
      return;
    }
    inst.maximized = !inst.maximized;
    inst.el.classList.toggle('is-maximized', inst.maximized);
    focus(id);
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
      const offsetX = startX - rect.left;
      const offsetY = startY - rect.top;

      const onMove = (moveEvent) => {
        const nextLeft = Math.max(0, Math.min(stageRect.width - 120, moveEvent.clientX - stageRect.left - offsetX));
        const nextTop = Math.max(0, Math.min(stageRect.height - 60, moveEvent.clientY - stageRect.top - offsetY));
        winEl.style.left = `${Math.round(nextLeft)}px`;
        winEl.style.top = `${Math.round(nextTop)}px`;
      };

      const onUp = () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });
  }

  function clampBounds(bounds) {
    const stageRect = stageEl.getBoundingClientRect();
    const maxW = Math.max(360, stageRect.width - 32);
    const maxH = Math.max(320, stageRect.height - 24);
    const width = Math.min(bounds.width ?? 960, maxW);
    const height = Math.min(bounds.height ?? 680, maxH);
    const left = Math.max(12, Math.min(bounds.left ?? Math.round((stageRect.width - width) / 2), stageRect.width - width - 12));
    const top = Math.max(12, Math.min(bounds.top ?? Math.round((stageRect.height - height) / 2), stageRect.height - height - 12));
    return { left, top, width, height };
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
    if (instances.has(id)) {
      focus(id);
      return;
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

    const bounds = clampBounds({ ...(appDef.defaultBounds ?? {}), ...(options.bounds ?? {}) });
    winEl.style.left = `${bounds.left}px`;
    winEl.style.top = `${bounds.top}px`;
    winEl.style.width = `${bounds.width}px`;
    winEl.style.height = `${bounds.height}px`;

    const controller = new AbortController();
    const inst = { id, el: winEl, controller, minimized: false, maximized: false };
    instances.set(id, inst);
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
    focus(id);
  }

  function closeActive() {
    if (activeId !== null) {
      close(activeId);
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeId !== null) {
      // Laisser les feuilles/alertes modales ouvertes intercepter Échap en priorité.
      if (document.querySelector('.pf-sheet-backdrop, .pf-sheetm, .pf-ioscrim')) {
        return;
      }
      close(activeId);
    }
  }, signal ? { signal } : undefined);

  if (signal) {
    signal.addEventListener('abort', () => {
      for (const inst of instances.values()) {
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
    isOpen: (id) => instances.has(id),
    getSnapshot,
  };
}
