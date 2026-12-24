// Point d'entrée ES module de Prime Fleet (phase 1 complète).

import {
  createAnomalie,
  createPlein,
  createReleveKm,
  fetchMe,
  logout,
  saveConducteurReglages,
  setCsrf,
} from './api.js';
import { el, formatMenuClock, setLocale } from './format.js';
import { iconAlert, iconCalendar, iconCoins, iconInvoice, iconLogo, iconMiniLogo, iconSearch, iconSettings, iconUsers, iconVehicle } from './icons.js';
import { isStandalone, initPwa } from './pwa.js';
import { lireEtatLocal, sauverEtatLocal, synchroniserFileAttente } from './offline-conducteur.js';
import { renderEcheancesDesktop, renderEcheancesMobile } from './screens/echeances.js';
import { renderCoutsDesktop } from './screens/couts.js';
import { renderCoutsMobile } from './screens/couts-mobile.js';
import { renderSinistresDesktop } from './screens/sinistres.js';
import { renderSinistresMobile } from './screens/sinistres-mobile.js';
import { afficherModaleLectureSeule, afficherRetourPaiementC5 } from './screens/reglages-abonnement.js';
import { initI18n, t } from './i18n.js';
import { createSinistre, getAbonnement, getI18nDict, listAmendes, listEcheances, listSinistres } from './api.js';
import { createWindowManager } from './window-manager.js';
import {
  attacherDockMagnification,
  fonduCroise,
  ouvrirMenu,
  rebondIcone,
} from './animations.js';
import { renderAuthScreen, renderPasswordRequiredScreen } from './screens/auth.js';
import { renderAccueilGestionnaireDesktop, renderAccueilGestionnaireMobile } from './screens/accueil-gestionnaire.js';
import { renderConducteursDesktop, renderConducteursMobile } from './screens/conducteurs.js';
import { renderVehiculesDesktop, renderVehiculesMobile } from './screens/vehicules.js';
import { renderReglagesDesktop, renderReglagesMobile } from './screens/reglages.js';
import {
  renderAccueilConducteurDesktop,
  renderAccueilConducteurMobile,
  renderCeMoisConducteurDesktop,
  renderMesDocumentsDesktop,
  renderMonVehiculeMobile,
  renderAFaireDesktop,
} from './screens/accueil-conducteur.js';
import {
  renderHistoriqueConducteurDesktop,
  renderMesFacturesMobile,
  renderMonVehiculeDesktop,
  renderReglagesConducteurMobile,
} from './screens/conducteur-vues.js';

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

async function handleAuthenticated(data) {
  setCsrf(data.csrf);
  state.user = data.utilisateur;
  state.entreprise = data.entreprise;
  const langEff = data.i18n?.langue || data.utilisateur?.langueEffective || data.entreprise?.langue || 'fr';
  setLocale(langEff);
  if (data.i18n?.dict) {
    initI18n(langEff, data.i18n.dict);
  } else {
    try {
      const d = await getI18nDict(langEff);
      if (d?.dict) initI18n(d.langue, d.dict);
    } catch { /* ignore */ }
  }

  if (state.user?.role === 'conducteur') {
    sauverEtatLocal('sessionConducteur', { utilisateur: state.user, entreprise: state.entreprise }).catch(() => {});
  }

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
        defaultBounds: { left: 40, top: 20, width: 740, height: 640 },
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
        id: 'echeances',
        title: 'Échéances',
        dockClass: 'pf-icon-grad-deadlines',
        icon: iconCalendar,
        frameless: true,
        badge: true,
        defaultBounds: { left: 40, top: 20, width: 1360, height: 740 },
        renderDesktop: (body, winCtx) => renderEcheancesDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderEcheancesMobile(body, { ...ctx, ...navCtx }),
      },
      {
        id: 'couts',
        title: 'Coûts',
        dockClass: 'pf-icon-grad-costs',
        icon: iconCoins,
        frameless: true,
        defaultBounds: { left: 40, top: 20, width: 1360, height: 740 },
        renderDesktop: (body, winCtx) => renderCoutsDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderCoutsMobile(body, { ...ctx, ...navCtx }),
      },
      {
        id: 'sinistres',
        title: 'Sinistres et amendes',
        dockClass: 'pf-icon-grad-incidents',
        icon: iconAlert,
        frameless: true,
        badge: true,
        defaultBounds: { left: 40, top: 20, width: 1360, height: 740 },
        renderDesktop: (body, winCtx) => renderSinistresDesktop(body, { ...ctx, ...winCtx }),
        renderMobile: (body, navCtx) => renderSinistresMobile(body, { ...ctx, ...navCtx }),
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
      frameless: true,
      defaultBounds: { left: 70, top: 40, width: 900, height: 560 },
      renderDesktop: (body, winCtx) => renderMonVehiculeDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMonVehiculeMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'factures-conducteur',
      title: 'Mes factures',
      dockClass: 'pf-icon-grad-invoices',
      icon: iconInvoice,
      frameless: true,
      defaultBounds: { left: 70, top: 40, width: 1120, height: 680 },
      renderDesktop: (body, winCtx) => renderHistoriqueConducteurDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMesFacturesMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'historique',
      title: 'Mon historique',
      hideInDock: true,
      frameless: true,
      defaultBounds: { left: 70, top: 40, width: 1120, height: 680 },
      renderDesktop: (body, winCtx) => renderHistoriqueConducteurDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMesFacturesMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'a-faire',
      title: 'À faire',
      hideInDock: true,
      defaultBounds: { left: 860, top: 40, width: 380, height: 190 },
      renderDesktop: (body, winCtx) => renderAFaireDesktop(body, { ...ctx, ...winCtx }),
      renderMobile: (body, navCtx) => renderMonVehiculeMobile(body, { ...ctx, ...navCtx }),
    },
    {
      id: 'ce-mois',
      title: 'Ce mois',
      hideInDock: true,
      defaultBounds: { left: 860, top: 245, width: 380, height: 140 },
      renderDesktop: (body, winCtx) => renderCeMoisConducteurDesktop(body, { ...ctx, ...winCtx }),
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
      renderMobile: (body, navCtx) => renderReglagesConducteurMobile(body, { ...ctx, ...navCtx }),
    },
  ];
}

function mountShell() {
  clearShell();
  appRoot.textContent = '';

  state.shellController = new AbortController();
  const shellSignal = state.shellController.signal;

  const isManager = state.user.role === 'gestionnaire';

  // Pour un conducteur : marquer l'installation PWA si mode standalone + synchroniser la file hors ligne.
  if (!isManager) {
    if (isStandalone()) {
      saveConducteurReglages({ pwaInstallee: true }).catch(() => {});
    }
    const syncQueue = () => synchroniserFileAttente({
      preparer: async () => {
        const me = await fetchMe();
        if (me?.csrf) {
          setCsrf(me.csrf);
        }
      },
      kilometrage: (it) => createReleveKm(it.payload, it.fichiers?.[0] || null),
      plein: (it) => createPlein(it.payload),
      anomalie: (it) => createAnomalie(it.payload, it.fichiers || []),
      sinistre: (it) => {
        const fd = new FormData();
        Object.entries(it.payload || {}).forEach(([k, v]) => {
          if (v !== null && v !== undefined) fd.append(k, String(v));
        });
        for (const item of it.fichiers || []) {
          if (item && item.role === 'constat' && item.file) {
            fd.append('constat[]', item.file);
          } else if (item && item.file) {
            fd.append('photos[]', item.file);
          } else if (item instanceof Blob) {
            fd.append('photos[]', item);
          }
        }
        return createSinistre(fd);
      },
    }).catch(() => {});
    syncQueue();
    window.addEventListener('online', syncQueue, { signal: shellSignal });
  }
  const entrepriseNameEl = el('span', { className: 'pf-mb-meta', textContent: state.entreprise.nom });
  const aboPillEl = el('button', {
    type: 'button',
    className: 'pf-abo-pill',
    hidden: true,
    onClick: () => wm.open('reglages', { section: 'abonnement' }),
  });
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
    openNewEcheance: false,
    section: null,
    preCible: null,
  };

  const appDefs = buildAppDefs(isManager, ctx);

  // ---- Desktop (macOS) ----
  const stageEl = el('main', { className: 'pf-stage' });
  const dockEl = el('nav', { className: 'pf-dock', 'aria-label': 'Applications' });
  const dockLiveTipEl = el('div', { className: 'pf-dock-live-tip', 'aria-hidden': 'true' });
  const dockButtons = new Map();

  const wm = createWindowManager(stageEl, {
    signal: shellSignal,
    getOriginRect: (id) => dockButtons.get(id)?.getBoundingClientRect() ?? null,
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
        wm.close(id, { immediate: true });
      }
    }
    if (opts.openNewVehicle) {
      ctx.openNewVehicle = true;
      if (wm.isOpen(id)) {
        wm.close(id, { immediate: true });
      }
    }
    if (opts.openNewEcheance || opts.section || opts.selectEcheance) {
      ctx.openNewEcheance = Boolean(opts.openNewEcheance);
      ctx.selectEcheance = opts.selectEcheance ?? null;
      ctx.section = opts.section ?? null;
      ctx.preCible = opts.preCible ?? null;
      if (wm.isOpen(id)) {
        wm.close(id, { immediate: true });
      }
    }
    try {
      wm.open(id, { bounds: opts.bounds, originRect: opts.originRect });
    } finally {
      ctx.openNewDriver = false;
      ctx.openNewVehicle = false;
      ctx.openNewEcheance = false;
      ctx.selectEcheance = null;
      ctx.section = null;
      ctx.preCible = null;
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
      onClick: () => {
        if (!wm.isOpen(def.id)) {
          rebondIcone(dockBtn);
        }
        wm.open(def.id);
      },
    }, [
      def.icon(),
      el('span', { className: 'pf-dock-tip', textContent: def.title }),
    ]);

    if (def.badge) {
      dockBtn.appendChild(el('span', { className: 'pf-dock-badge', hidden: true }));
    }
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
        ouvrirMenu(panel);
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
      makeMenu(t('menu.fichier'), [
        { label: t('dock.accueil'), action: () => wm.open('accueil') },
        { label: t('menu.reglages'), action: () => wm.open('reglages') },
        'sep',
        { label: 'Déconnexion', action: doLogout },
      ]),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: t('menu.vehicules'), onClick: () => wm.open('vehicules') }),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: t('menu.conducteurs'), onClick: () => wm.open('conducteurs') }),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: t('menu.echeances'), onClick: () => wm.open('echeances') }),
      el('button', { type: 'button', className: 'pf-mb-item', textContent: t('menu.couts'), onClick: () => wm.open('couts') }),
      makeMenu(t('menu.aide'), [
        { label: 'Prime Fleet', action: () => wm.open('accueil') },
      ]),
      el('span', { className: 'pf-mb-spacer' }),
      aboPillEl,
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

  const desktopRoot = el('div', { className: 'pf-desktop' }, [menuBar, stageEl, dockEl, dockLiveTipEl]);
  const detachDockMag = attacherDockMagnification(dockEl, {
    selecteurItems: '.pf-dock-app',
    tooltipEl: dockLiveTipEl,
  });
  shellSignal.addEventListener('abort', detachDockMag, { once: true });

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
    if (!opts.initial) {
      fonduCroise(screenEl);
    }
    def.renderMobile(screenEl, {
      navigate: navigateMobile,
      signal: mobileController.signal,
      openNewDriver: Boolean(opts.openNewDriver),
      openNewVehicle: Boolean(opts.openNewVehicle),
      openNewEcheance: Boolean(opts.openNewEcheance),
      selectEcheance: opts.selectEcheance ?? null,
      ouvrirDepense: opts.ouvrirDepense ?? null,
      coutsVehicule: opts.coutsVehicule ?? null,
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
      onClick: () => {
        rebondIcone(mBtn, { mobile: true });
        navigateMobile(def.id);
      },
    }, [def.icon()]);
    if (def.badge) {
      mBtn.appendChild(el('span', { className: 'pf-mapp-badge', hidden: true }));
    }
    mobileButtons.set(def.id, mBtn);
    mobileDock.appendChild(mBtn);
  }

  const mobileRoot = el('div', { className: 'pf-mobile' }, [mobileContent, mobileDock]);

  appRoot.appendChild(desktopRoot);
  appRoot.appendChild(mobileRoot);

  // Pastilles rouges du dock : échéances urgentes + amendes à désigner / sinistres à déclarer.
  async function majBadges() {
    if (!isManager) {
      return;
    }
    try {
      const [data, aData, sData] = await Promise.all([
        listEcheances().catch(() => null),
        listAmendes().catch(() => null),
        listSinistres().catch(() => null),
      ]);
      // À traiter : en retard ou à faire sous 7 jours (sans rendez-vous déjà pris).
      const n = (Array.isArray(data?.echeances) ? data.echeances : []).filter((e) => e.statut === 'a_faire'
        && (e.urgence === 'retard' || (e.mode === 'date' && e.jours !== null && e.jours <= 7))).length;
      for (const btn of [dockButtons.get('echeances'), mobileButtons.get('echeances')]) {
        const badge = btn?.querySelector('.pf-dock-badge, .pf-mapp-badge');
        if (badge) {
          badge.textContent = String(n);
          badge.hidden = n === 0;
        }
      }
      const nSa = (aData?.compteurs?.a_designer ?? 0) + (sData?.compteurs?.declare ?? 0);
      for (const btn of [dockButtons.get('sinistres'), mobileButtons.get('sinistres')]) {
        const badge = btn?.querySelector('.pf-dock-badge, .pf-mapp-badge');
        if (badge) {
          badge.textContent = String(nSa);
          badge.hidden = nSa === 0;
        }
      }
    } catch {
      // Le badge est facultatif.
    }
  }
  window.addEventListener('pf:echeances-changed', majBadges, { signal: shellSignal });
  window.addEventListener('pf:vehicules-changed', majBadges, { signal: shellSignal });
  window.addEventListener('pf:sinistres-changed', majBadges, { signal: shellSignal });
  majBadges();

  wm.open('accueil', { animate: false });
  navigateMobile(state.mobileTab, { initial: true });

  // Commercialisation : pastille barre des menus (C2/C8/C9), retour Stripe (C5), lecture seule (C9/CM6).
  const qs = new URLSearchParams(window.location.search);
  if (isManager && qs.get('paiement') === 'ok') {
    afficherRetourPaiementC5();
    window.history.replaceState({}, '', window.location.pathname);
  }
  if (isManager) {
    getAbonnement().then((res) => {
      if (shellSignal.aborted) return;
      const abo = res?.abonnement;
      if (!abo) return;
      if (abo.statut === 'essai') {
        aboPillEl.textContent = abo.joursEssaiRestants === 1
          ? t('abo.essai_pastille_1')
          : t('abo.essai_pastille', { jours: abo.joursEssaiRestants ?? 0 });
        aboPillEl.className = 'pf-abo-pill';
        aboPillEl.hidden = false;
      } else if (abo.statut === 'impaye') {
        aboPillEl.textContent = t('abo.paiement_refuse');
        aboPillEl.className = 'pf-abo-pill is-danger';
        aboPillEl.hidden = false;
      } else if (abo.lectureSeule) {
        aboPillEl.textContent = t('abo.lecture_seule');
        aboPillEl.className = 'pf-abo-pill is-danger';
        aboPillEl.hidden = false;
        afficherModaleLectureSeule(abo, {
          onChoisirForfait: () => {
            wm.open('reglages', { section: 'abonnement' });
            navigateMobile('reglages');
          },
        });
      }
    }).catch(() => {});
  }
}

async function boot() {
  try {
    const data = await fetchMe();
    handleAuthenticated(data);
  } catch (err) {
    // Hors ligne : un conducteur déjà connecté peut rouvrir la coquille en cache et saisir.
    if (!navigator.onLine || typeof err?.status !== 'number') {
      const snap = await lireEtatLocal('sessionConducteur').catch(() => null);
      if (snap?.utilisateur?.role === 'conducteur' && snap?.entreprise) {
        handleAuthenticated({ csrf: '', utilisateur: snap.utilisateur, entreprise: snap.entreprise });
        return;
      }
    }
    renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated });
  }
}

initPwa();
boot();
