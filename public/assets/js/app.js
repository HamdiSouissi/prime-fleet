// Point d'entrée ES module de Prime Fleet (phase 1 complète).

import { fetchMe, logout, setCsrf } from './api.js';
import { el, formatMenuClock, setLocale } from './format.js';
import { iconLogo, iconMiniLogo, iconSearch, iconSettings, iconUsers, iconVehicle } from './icons.js';
import { createWindowManager } from './window-manager.js';
import { initPwa } from './pwa.js';
import { renderAuthScreen, renderPasswordRequiredScreen } from './screens/auth.js';
import { renderAccueilGestionnaireDesktop, renderAccueilGestionnaireMobile } from './screens/accueil-gestionnaire.js';
import { renderConducteursDesktop, renderConducteursMobile } from './screens/conducteurs.js';
import { renderVehiculesDesktop, renderVehiculesMobile } from './screens/vehicules.js';
import { renderReglagesDesktop, renderReglagesMobile } from './screens/reglages.js';
import {
  renderAccueilConducteurDesktop,
  renderAccueilConducteurMobile,
  renderMesDocumentsDesktop,
  renderMonVehiculeMobile,
} from './screens/accueil-conducteur.js';

const appRoot = document.getElementById('app');
const state = {
  user: null,
  entreprise: null,
  clockTimer: null,
  shellController: null,
  mobileTab: 'accueil',
};

function clearClock() {
  if (state.clockTimer !== null) {
    window.clearInterval(state.clockTimer);
    state.clockTimer = null;
  }
}

function clearShell() {
  if (state.shellController !== null) {
    state.shellController.abort();
    state.shellController = null;
  }
  clearClock();
}

function handleAuthenticated(data) {
  setCsrf(data.csrf);
  state.user = data.utilisateur;
  state.entreprise = data.entreprise;
  setLocale(data.entreprise?.langue || 'fr');

  if (state.user.doitChangerMdp) {
    renderPasswordRequired();
    return;
  }

  mountShell();
}

function handleLogout() {
  clearShell();
  setCsrf('');
  state.user = null;
  state.entreprise = null;
  state.mobileTab = 'accueil';
  renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated });
}

function renderPasswordRequired() {
  clearShell();
  renderPasswordRequiredScreen(appRoot, {
    user: state.user,
    onPasswordChanged: (data) => {
      if (data?.csrf) {
        setCsrf(data.csrf);
      }
      state.user.doitChangerMdp = false;
      mountShell();
    },
    onLogout: handleLogout,
  });
}

function buildAppDefs(isManager, ctx) {
  if (isManager) {
    return [
      {
        id: 'accueil',
        title: 'Prime Fleet',
        dockClass: 'is-logo',
        icon: iconLogo,
        defaultBounds: { left: 330, top: 62, width: 780, height: 620 },
        renderDesktop: (body, winCtx) => renderAccueilGestionnaireDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderAccueilGestionnaireMobile(body, { ...ctx, ...navCtx }),
      },
      {
        id: 'vehicules',
        title: 'Véhicules',
        dockClass: 'pf-icon-grad-vehicles',
        icon: iconVehicle,
        frameless: true,
        defaultBounds: { left: 40, top: 20, width: 1360, height: 740 },
        renderDesktop: (body, winCtx) => renderVehiculesDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderVehiculesMobile(body, { ...ctx, ...navCtx }),
      },
      {
        id: 'conducteurs',
        title: 'Conducteurs',
        dockClass: 'pf-icon-grad-drivers',
        icon: iconUsers,
        frameless: true,
        defaultBounds: { left: 40, top: 20, width: 1220, height: 680 },
        renderDesktop: (body, winCtx) => renderConducteursDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderConducteursMobile(body, { ...ctx, ...navCtx }),
      },
      {
        id: 'reglages',
        title: 'Réglages',
        dockClass: 'pf-icon-grad-settings',
        icon: iconSettings,
        frameless: true,
        dockSeparatorBefore: true,
        defaultBounds: { left: 200, top: 26, width: 920, height: 560 },
        renderDesktop: (body, winCtx) => renderReglagesDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderReglagesMobile(body, { ...ctx, ...navCtx }),
      },
    ];
  }

  return [
    {
      id: 'accueil',
      title: 'Prime Fleet',
      dockClass: 'is-logo',
      icon: iconLogo,
      defaultBounds: { left: 70, top: 40, width: 760, height: 560 },
      renderDesktop: (body, winCtx) => renderAccueilConducteurDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderAccueilConducteurMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'mon-vehicule',
      title: 'Mon véhicule',
      dockClass: 'pf-icon-grad-vehicles',
      icon: iconVehicle,
      defaultBounds: { left: 70, top: 40, width: 760, height: 560 },
      renderDesktop: (body, winCtx) => renderAccueilConducteurDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMonVehiculeMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'mes-documents',
      title: 'Mes documents',
      hideInDock: true,
      defaultBounds: { left: 860, top: 40, width: 380, height: 280 },
      renderDesktop: (body, winCtx) => renderMesDocumentsDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMonVehiculeMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'reglages',
      title: 'Réglages',
      dockClass: 'pf-icon-grad-settings',
      icon: iconSettings,
      frameless: true,
      dockSeparatorBefore: true,
      defaultBounds: { left: 200, top: 40, width: 820, height: 420 },
      renderDesktop: (body, winCtx) => renderReglagesDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderReglagesMobile(body, { ...ctx, ...navCtx }),
    },
  ];
}

function mountShell() {
  clearShell();
  appRoot.textContent = '';

  state.shellController = new AbortController();
  const shellSignal = state.shellController.signal;

  const isManager = state.user.role === 'gestionnaire';
  const entrepriseNameEl = el('span', { className: 'pf-mb-meta', textContent: state.entreprise.nom });
  const clockEl = el('span', { className: 'pf-mb-meta pf-tabular', textContent: formatMenuClock() });

  state.clockTimer = window.setInterval(() => {
    clockEl.textContent = formatMenuClock();
  }, 30000);

  const onEntrepriseUpdated = (updated) => {
    state.entreprise = updated;
    entrepriseNameEl.textContent = updated.nom;
  };

  const ctx = {
    user: state.user,
    entreprise: state.entreprise,
    onEntrepriseUpdated,
    onLogout: handleLogout,
    openNewDriver: false,
    openNewVehicle: false,
  };

  const appDefs = buildAppDefs(isManager, ctx);

  // ---- Desktop (macOS) ----
  const stageEl = el('main', { className: 'pf-stage' });
  const dockEl = el('nav', { className: 'pf-dock', 'aria-label': 'Applications' });
  const dockButtons = new Map();

  const wm = createWindowManager(stageEl, {
    signal: shellSignal,
    onStateChange: (snapshot) => {
      const openIds = new Set(snapshot.map((s) => s.id));
      for (const [id, btn] of dockButtons.entries()) {
        btn.classList.toggle('is-open', openIds.has(id));
      }
    },
  });

  function openAppWithOpts(id, opts = {}) {
    if (opts.openNewDriver) {
      ctx.openNewDriver = true;
      if (wm.isOpen(id)) {
        wm.close(id);
      }
    }
    if (opts.openNewVehicle) {
      ctx.openNewVehicle = true;
      if (wm.isOpen(id)) {
        wm.close(id);
      }
    }
    try {
      wm.open(id);
    } finally {
      ctx.openNewDriver = false;
      ctx.openNewVehicle = false;
    }
  }

  for (const def of appDefs) {
    wm.register({
      id: def.id,
      title: def.title,
      frameless: Boolean(def.frameless),
      defaultBounds: def.defaultBounds,
      render: (body, winCtx) => def.renderDesktop(body, { ...winCtx, openApp: openAppWithOpts }),
    });

    if (def.hideInDock) {
      continue;
    }

    if (def.dockSeparatorBefore) {
      dockEl.appendChild(el('div', { className: 'pf-dock-sep', 'aria-hidden': 'true' }));
    }

    const dockBtn = el('button', {
      type: 'button',
      className: `pf-dock-app ${def.dockClass}`,
      'aria-label': def.title,
      onClick: () => wm.open(def.id),
    }, [
      def.icon(),
      el('span', { className: 'pf-dock-tip', textContent: def.title }),
    ]);

    dockButtons.set(def.id, dockBtn);
    dockEl.appendChild(dockBtn);
  }

  let openMenu = null;
  function closeMenus() {
    if (openMenu) {
      openMenu.btn.setAttribute('aria-expanded', 'false');
      openMenu.panel.remove();
      openMenu = null;
    }
  }

  function makeMenu(label, entries, alignRight = false) {
    const wrap = el('div', { className: 'pf-mb-item-wrap' });
    const btn = el('button', {
      type: 'button',
      className: 'pf-mb-item',
      'aria-expanded': 'false',
      textContent: label,
      onClick: (event) => {
        event.stopPropagation();
        if (openMenu && openMenu.btn === btn) {
          closeMenus();
          return;
        }
        closeMenus();
        const panel = el('div', {
          className: `pf-mb-dropdown${alignRight ? ' align-right' : ''}`,
          role: 'menu',
        });
        for (const entry of entries) {
          if (entry === 'sep') {
            panel.appendChild(el('div', { className: 'pf-mb-drop-sep' }));
            continue;
          }
          panel.appendChild(el('button', {
            type: 'button',
            className: 'pf-mb-drop-btn',
            role: 'menuitem',
            textContent: entry.label,
            onClick: () => {
              closeMenus();
              entry.action();
            },
          }));
        }
        wrap.appendChild(panel);
        btn.setAttribute('aria-expanded', 'true');
        openMenu = { btn, panel };
      },
    });
    wrap.appendChild(btn);
    return wrap;
  }

  document.addEventListener('click', closeMenus, { signal: shellSignal });

  const doLogout = async () => {
    try {
      await logout();
    } finally {
      handleLogout();
    }
  };

  const menuBarItems = isManager
    ? [
      makeMenu('Fichier', [
        { label: 'Accueil', action: () => wm.open('accueil') },
        { label: 'Réglages', action: () => wm.open('reglages') },
        'sep',
        { label: 'Déconnexion', action: doLogout },
      ]),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: 'Véhicules', onClick: () => wm.open('vehicules') }),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: 'Conducteurs', onClick: () => wm.open('conducteurs') }),
      el('button', { type: 'button', className: 'pf-mb-item', disabled: true, textContent: 'Échéances' }),
      el('button', { type: 'button', className: 'pf-mb-item', disabled: true, textContent: 'Coûts' }),
      makeMenu('Aide', [
        { label: 'Prime Fleet', action: () => wm.open('accueil') },
      ]),
      el('span', { className: 'pf-mb-spacer' }),
      entrepriseNameEl,
      el('span', { className: 'pf-mb-meta', 'aria-hidden': 'true' }, [iconSearch()]),
      clockEl,
    ]
    : [
      makeMenu('Fichier', [
        { label: 'Accueil', action: () => wm.open('accueil') },
        { label: 'Réglages', action: () => wm.open('reglages') },
        'sep',
        { label: 'Déconnexion', action: doLogout },
      ]),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: 'Mon véhicule', onClick: () => wm.open('mon-vehicule') }),
      el('button', { type: 'button', className: 'pf-mb-item', disabled: true, textContent: 'Saisir' }),
      makeMenu('Aide', [
        { label: 'Prime Fleet', action: () => wm.open('accueil') },
      ]),
      el('span', { className: 'pf-mb-spacer' }),
      el('span', { className: 'pf-mb-meta', textContent: `${state.user.prenom} ${state.user.nom}` }),
      el('span', { className: 'pf-mb-meta', 'aria-hidden': 'true' }, [iconSearch()]),
      clockEl,
    ];

  const menuBar = el('header', { className: 'pf-menubar' }, [
    el('button', {
      type: 'button',
      className: 'pf-mb-brand',
      onClick: () => wm.open('accueil'),
    }, [iconMiniLogo(), el('b', { textContent: 'Prime Fleet' })]),
    ...menuBarItems,
  ]);

  const desktopRoot = el('div', { className: 'pf-desktop' }, [menuBar, stageEl, dockEl]);

  // ---- Mobile (iOS) ----
  const mobileContent = el('main', { className: 'pf-mobile-content' });
  const mobileDock = el('nav', { className: 'pf-mdock', 'aria-label': 'Navigation' });
  const mobileButtons = new Map();

  let mobileController = null;
  shellSignal.addEventListener('abort', () => {
    mobileController?.abort();
    mobileController = null;
  }, { once: true });

  function navigateMobile(tabId, opts = {}) {
    mobileController?.abort();
    mobileController = new AbortController();
    const def = appDefs.find((d) => d.id === tabId) ?? appDefs[0];
    state.mobileTab = def.id;
    for (const [id, btn] of mobileButtons.entries()) {
      btn.classList.toggle('is-active', id === def.id);
    }
    const screenEl = el('div', { className: 'pf-mobile-screen' });
    mobileContent.replaceChildren(screenEl);
    def.renderMobile(screenEl, {
      navigate: navigateMobile,
      signal: mobileController.signal,
      openNewDriver: Boolean(opts.openNewDriver),
      openNewVehicle: Boolean(opts.openNewVehicle),
    });
  }

  for (const def of appDefs) {
    if (def.hideInDock) {
      continue;
    }
    const mBtn = el('button', {
      type: 'button',
      className: `pf-mapp ${def.dockClass}`,
      'aria-label': def.title,
      onClick: () => navigateMobile(def.id),
    }, [def.icon()]);
    mobileButtons.set(def.id, mBtn);
    mobileDock.appendChild(mBtn);
  }

  const mobileRoot = el('div', { className: 'pf-mobile' }, [mobileContent, mobileDock]);

  appRoot.appendChild(desktopRoot);
  appRoot.appendChild(mobileRoot);

  wm.open('accueil');
  navigateMobile(state.mobileTab);
}

async function boot() {
  try {
    const data = await fetchMe();
    handleAuthenticated(data);
  } catch {
    renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated });
  }
}

initPwa();
boot();
