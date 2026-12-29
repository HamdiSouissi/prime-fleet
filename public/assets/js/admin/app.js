// Point d'entrée de l'espace super admin (/admin/).

import { apiAdmin, setCsrfToken, setOnAuthLost } from './api.js';
import { parseRoute } from './router.js';
import { renderComptesTab } from './screens/comptes.js';
import { demarrerConsultation, ouvrirVoirEnTantQue } from './screens/consultation.js';
import { renderConnexion } from './screens/connexion.js';
import { renderCorbeille } from './screens/corbeille.js';
import { renderEntrepriseFiche } from './screens/entreprise-fiche.js';
import { renderEntreprises } from './screens/entreprises.js';
import { renderJournal } from './screens/journal.js';
import { renderTableauDeBord } from './screens/tableau-de-bord.js';
import { ouvrirEnregistrerVirement, renderForfaitTab, renderVirements } from './screens/virements.js';
import { avatar, clear, el, icon, logoVolant } from './ui.js';

const root = document.getElementById('pfa-app');
const state = {
  admin: null,
  compteurs: { entreprises: 0, corbeille: 0 },
  shellMounted: false,
  mainEl: null,
  navLinks: [],
  routeController: null,
};

setOnAuthLost((message) => {
  state.admin = null;
  state.shellMounted = false;
  setCsrfToken('');
  renderConnexion(root, { message, onConnected: handleConnected });
});

async function rafraichirCompteurs() {
  try {
    const me = await apiAdmin('admin.moi');
    state.compteurs = me.compteurs || state.compteurs;
    mettreAJourBadges();
  } catch { /* géré par onAuthLost */ }
}

function mettreAJourBadges() {
  const cEnt = document.getElementById('pfa-nav-count-entreprises');
  const cCor = document.getElementById('pfa-nav-count-corbeille');
  if (cEnt) cEnt.textContent = String(state.compteurs.entreprises ?? 0);
  if (cCor) cCor.textContent = String(state.compteurs.corbeille ?? 0);
}

function renderShell() {
  const adminNom = state.admin?.nomComplet || `${state.admin?.prenom || ''} ${state.admin?.nom || ''}`.trim() || 'Admin';

  const makeLink = (href, key, icone, label, countId = null) => el(
    'a',
    { href, dataset: { navKey: key } },
    icon(icone, 18),
    el('span', { class: 'pfa-nav-label' }, label),
    countId ? el('span', { id: countId, class: 'pfa-nav-count' }, '0') : null
  );

  const nav = el(
    'nav',
    { class: 'pfa-nav', 'aria-label': 'Menu principal' },
    makeLink('#/', 'tableau', 'dashboard', 'Tableau de bord'),
    makeLink('#/entreprises', 'entreprises', 'building', 'Entreprises', 'pfa-nav-count-entreprises'),
    makeLink('#/virements', 'virements', 'card', 'Virements'),
    makeLink('#/journal', 'journal', 'clock', 'Journal'),
    makeLink('#/corbeille', 'corbeille', 'trash', 'Corbeille', 'pfa-nav-count-corbeille')
  );
  state.navLinks = Array.from(nav.querySelectorAll('a'));

  const logoutBtn = el(
    'button',
    {
      type: 'button',
      class: 'pfa-logout-btn',
      onClick: async () => {
        try {
          await apiAdmin('admin.deconnexion', {}, { skipAuthRedirect: true });
        } finally {
          state.admin = null;
          state.shellMounted = false;
          setCsrfToken('');
          renderConnexion(root, { message: null, onConnected: handleConnected });
        }
      },
    },
    'Se déconnecter'
  );

  const sidebar = el(
    'aside',
    { class: 'pfa-sidebar' },
    el('div', { class: 'pfa-brand' }, logoVolant(28), el('div', {}, el('b', {}, 'Prime Fleet'), el('span', {}, 'Administration'))),
    nav,
    el(
      'div',
      { class: 'pfa-sidebar-foot' },
      avatar(adminNom, { round: true }),
      el('div', { class: 'pfa-sidebar-user' }, el('b', {}, adminNom), logoutBtn)
    )
  );

  const mainEl = el('main', { class: 'pfa-main', id: 'pfa-main' });
  state.mainEl = mainEl;
  state.shellMounted = true;

  clear(root, el('div', { class: 'pfa-shell' }, sidebar, mainEl));
  mettreAJourBadges();
}

function updateActiveNav(routeName) {
  const activeKey = routeName === 'entreprise' ? 'entreprises' : routeName;
  for (const a of state.navLinks) {
    if (a.dataset.navKey === activeKey) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

async function renderCurrentRoute() {
  if (!state.shellMounted || !state.mainEl) return;
  if (state.routeController) state.routeController.abort();
  state.routeController = new AbortController();
  const signal = state.routeController.signal;

  const route = parseRoute();
  updateActiveNav(route.name);

  if (route.name === 'tableau') {
    renderTableauDeBord(state.mainEl, { signal, onRefreshCounts: rafraichirCompteurs });
    return;
  }
  if (route.name === 'entreprises') {
    renderEntreprises(state.mainEl, {
      signal,
      onCountChange: (n) => { state.compteurs.entreprises = n; mettreAJourBadges(); },
    });
    return;
  }
  if (route.name === 'entreprise') {
    renderEntrepriseFiche(state.mainEl, {
      id: route.params.id,
      onglet: route.params.onglet,
      signal,
      onRefreshCounts: rafraichirCompteurs,
      hooks: {
        renderForfaitTab,
        ouvrirEnregistrerVirement,
        renderComptesTab: (container, fiche, opts) => renderComptesTab(container, fiche, { ...opts, demarrerConsultation }),
        ouvrirVoirEnTantQue,
      },
    });
    return;
  }
  if (route.name === 'virements') {
    renderVirements(state.mainEl, { signal });
    return;
  }
  if (route.name === 'journal') {
    renderJournal(state.mainEl, { signal });
    return;
  }
  if (route.name === 'corbeille') {
    renderCorbeille(state.mainEl, {
      signal,
      onCountChange: (n) => { state.compteurs.corbeille = n; mettreAJourBadges(); },
    });
    return;
  }
}

async function handleConnected(data) {
  state.admin = data.administrateur;
  renderShell();
  await rafraichirCompteurs();
  renderCurrentRoute();
}

window.addEventListener('hashchange', () => {
  if (state.shellMounted) renderCurrentRoute();
});

async function boot() {
  try {
    const me = await apiAdmin('admin.moi', {}, { skipAuthRedirect: true });
    setCsrfToken(me.csrf);
    state.admin = me.administrateur;
    state.compteurs = me.compteurs || state.compteurs;
    renderShell();
    renderCurrentRoute();
  } catch (err) {
    if (err.status === 503) {
      clear(
        root,
        el(
          'main',
          { class: 'pfa-auth-page' },
          el(
            'section',
            { class: 'pfa-auth-card' },
            el('div', { class: 'pfa-auth-brand' }, logoVolant(30), el('b', {}, 'Prime Fleet Administration')),
            el('h1', { class: 'pfa-auth-title' }, 'Configuration requise'),
            el('div', { class: 'pfa-alert pfa-alert-warning' }, el('div', { class: 'pfa-alert-body' }, err.message))
          )
        )
      );
      return;
    }
    renderConnexion(root, { message: null, onConnected: handleConnected });
  }
}

boot();
