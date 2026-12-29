// Point d'entrée de Prime Fleet : session, puis bureau (ordinateur) et pages (téléphone).

import { createAnomalie, createReleveKm, fetchMe, logout, quitterConsultation, saveConducteurReglages, setCsrf } from './api.js';
import { reinitialiserPhotosJour } from './photos-jour.js';
import { boundsAccueil, boundsLarges, boundsPleines, creerBureau } from './bureau.js';
import { donnees, suivre } from './donnees.js';
import { isMobileViewport } from './breakpoints.js';
import { lireEtatLocal, sauverEtatLocal, synchroniserFileAttente } from './offline-conducteur.js';
import { finirVersApplication, finirVersConnexion, image, suivreChargement } from './chargement.js';
import { suivreDepart } from './mouvement.js';
import { creerPoche } from './poche.js';
import { initPwa, isStandalone, proposerInstallation } from './pwa.js';
import { h } from './ui.js';
import { renderAuthScreen, renderPasswordRequiredScreen } from './screens/auth.js';
import { renderAccueilDesktop, renderAccueilMobile } from './screens/accueil.js';
import { monterWidgets } from './screens/accueil-widgets.js';
import { renderConducteursDesktop, renderConducteursMobile } from './screens/conducteurs.js';
import { renderCoutsDesktop, renderCoutsMobile } from './screens/couts.js';
import { renderEcheancesDesktop, renderEcheancesMobile } from './screens/echeances.js';
import { renderPlusMobile } from './screens/plus.js';
import { renderReglagesDesktop, renderReglagesMobile } from './screens/reglages.js';
import { ouvrirEssaiTermine } from './screens/essai.js';
import { ouvrirAnomalie } from './screens/activite.js';
import { ouvrirCentre, surveillerNotifications } from './screens/notifications.js';
import { afficherRetourPaiementC5 } from './screens/reglages-abonnement.js';
import { renderSinistresDesktop, renderSinistresMobile } from './screens/sinistres.js';
import { renderVehiculesDesktop, renderVehiculesMobile } from './screens/vehicules.js';
import { monterWidgetsConducteur, renderAFaireMobile, renderAccueilConducteurDesktop, renderAccueilConducteurMobile } from './screens/conducteur-accueil.js';
import { creerPlein, creerSinistre } from './screens/conducteur-donnees.js';
import { ouvrirAmende, pageHistorique, renderHistoriqueConducteurDesktop, renderMesFacturesMobile } from './screens/conducteur-historique.js';
import { renderReglagesConducteurDesktop, renderReglagesConducteurMobile } from './screens/conducteur-reglages.js';
import { declarerSinistre, saisirFacture, saisirKm, saisirPlein, signalerAnomalie } from './screens/conducteur-saisies.js';
import { renderMonVehiculeDesktop, renderMonVehiculeMobile } from './screens/conducteur-vehicule.js';
import { envoyerFacture } from './screens/couts-feuilles.js';
import { abonnerAppareil, detacherAppareil, preparerNotifications } from './notifications-push.js';

// Zoom bloqué sur téléphone : Safari sur iOS ignore « user-scalable=no », il faut annuler le pincement.
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

const appRoot = document.getElementById('app');
const state = {
  user: null,
  entreprise: null,
  consultation: null,
  shellController: null,
};

/** Fin de consultation : ferme cet onglet et rend la main à l'administration, ou y retourne si elle a été fermée. */
function revenirAdministration(entrepriseId) {
  if (window.opener && !window.opener.closed) {
    window.opener.focus();
    window.close();
    return;
  }
  window.location.href = entrepriseId ? `/admin/#/entreprises/${encodeURIComponent(entrepriseId)}` : '/admin/';
}

function afficherBarreConsultation(info) {
  const existante = document.getElementById('pf-consult-bar');
  if (existante) existante.remove();
  if (!info) {
    document.body.classList.remove('pf-consultation');
    return;
  }
  document.body.classList.add('pf-consultation');
  const nom = `${info.prenom || ''} ${info.nom || ''}`.trim();
  const btn = h('button consult-btn', {
    type: 'button',
    onClick: async () => {
      btn.disabled = true;
      try {
        const res = await quitterConsultation();
        revenirAdministration(res?.entrepriseId || info.entrepriseId);
      } catch {
        revenirAdministration(info.entrepriseId);
      }
    },
  }, h('span consult-label-full', 'Quitter et revenir à l’administration'), h('span consult-label-short', 'Quitter'));
  const barre = h('div consult-bar', { id: 'pf-consult-bar', role: 'status' },
    h('span consult-text', 'Vous voyez l’espace de ', h('b', nom), `, ${info.entreprise || ''}. Consultation seule.`),
    btn);
  document.body.prepend(barre);
}

function clearShell() {
  if (state.shellController !== null) {
    state.shellController.abort();
    state.shellController = null;
  }
}

async function handleAuthenticated(data) {
  setCsrf(data.csrf);
  donnees.vider();
  reinitialiserPhotosJour();
  state.user = data.utilisateur;
  state.entreprise = data.entreprise;
  state.consultation = data.consultation || null;
  afficherBarreConsultation(state.consultation);
  if (state.user?.role === 'conducteur' && !state.consultation) {
    sauverEtatLocal('sessionConducteur', { utilisateur: state.user, entreprise: state.entreprise }).catch(() => {});
  }

  if (state.user.doitChangerMdp && !state.consultation) {
    renderPasswordRequired();
    return;
  }

  mountShell();
}

function handleLogout() {
  clearShell();
  setCsrf('');
  reinitialiserPhotosJour();
  state.user = null;
  state.entreprise = null;
  renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated });
}

/** Seul chemin de déconnexion : l'appareil quitte les notifications du compte avant la fin de la session. */
async function seDeconnecter() {
  if (state.consultation) {
    const res = await quitterConsultation().catch(() => ({}));
    revenirAdministration(res?.entrepriseId || state.consultation.entrepriseId);
    return;
  }
  try {
    await detacherAppareil();
    await logout();
  } finally {
    handleLogout();
  }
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
    seDeconnecter,
  });
}

/** Applications du gestionnaire. dock : couleur de l'icône ; horsPoche : absente du Dock du téléphone. */
function appsGestionnaire() {
  return [
    { id: 'accueil', title: 'Accueil', dock: 'a-pf', icone: 'logo-volant', defaultBounds: boundsAccueil, renderDesktop: renderAccueilDesktop, renderMobile: renderAccueilMobile },
    { id: 'vehicules', title: 'Véhicules', dock: 'a-veh', icone: 'app-vehicules', defaultBounds: boundsPleines, renderDesktop: renderVehiculesDesktop, renderMobile: renderVehiculesMobile },
    { id: 'conducteurs', title: 'Conducteurs', dock: 'a-con', icone: 'app-conducteurs', defaultBounds: boundsPleines, renderDesktop: renderConducteursDesktop, renderMobile: renderConducteursMobile },
    { id: 'echeances', title: 'Échéances', dock: 'a-ech', icone: 'app-echeances', defaultBounds: boundsPleines, renderDesktop: renderEcheancesDesktop, renderMobile: renderEcheancesMobile },
    { id: 'couts', title: 'Coûts', dock: 'a-cou', icone: 'app-couts', defaultBounds: boundsPleines, horsPoche: true, parent: 'plus', renderDesktop: renderCoutsDesktop, renderMobile: renderCoutsMobile },
    { id: 'factures', title: 'Factures', dock: 'a-fac', icone: 'app-factures', ouvre: ['couts', { vue: 'factures' }], horsPoche: true },
    { id: 'sinistres', title: 'Sinistres et amendes', dock: 'a-sin', icone: 'app-sinistres', defaultBounds: boundsPleines, horsPoche: true, parent: 'plus', renderDesktop: renderSinistresDesktop, renderMobile: renderSinistresMobile },
    { id: 'reglages', title: 'Réglages', dock: 'a-reg', icone: 'app-reglages', trait: true, defaultBounds: boundsLarges(200, 1040), horsPoche: true, parent: 'plus', renderDesktop: renderReglagesDesktop, renderMobile: renderReglagesMobile },
    { id: 'plus', title: 'Plus', dock: 'a-reg', icone: 'app-plus-mobile', horsDock: true, pocheSeule: true, renderMobile: renderPlusMobile },
  ];
}

/** Applications du conducteur. */
function appsConducteur() {
  const large = boundsLarges(84, 1272);
  return [
    { id: 'accueil', title: 'Accueil', dock: 'a-pf', icone: 'logo-volant', defaultBounds: boundsAccueil, renderDesktop: renderAccueilConducteurDesktop, renderMobile: renderAccueilConducteurMobile },
    { id: 'mon-vehicule', title: 'Mon véhicule', dock: 'a-veh', icone: 'app-vehicules', defaultBounds: large, renderDesktop: renderMonVehiculeDesktop, renderMobile: renderMonVehiculeMobile },
    { id: 'factures-conducteur', title: 'Factures', dock: 'a-fac', icone: 'app-factures', ouvreBureau: ['historique', { filtre: 'factures' }], renderMobile: renderMesFacturesMobile },
    { id: 'historique', title: 'Mon historique', horsDock: true, horsPoche: true, defaultBounds: large, renderDesktop: renderHistoriqueConducteurDesktop, renderMobile: renderMesFacturesMobile },
    { id: 'a-faire', title: 'À faire', dock: 'a-ech', icone: 'app-echeances', ouvreBureau: ['mon-vehicule', {}], renderMobile: renderAFaireMobile },
    { id: 'reglages', title: 'Réglages', dock: 'a-reg', icone: 'app-reglages', trait: true, defaultBounds: large, renderDesktop: renderReglagesConducteurDesktop, renderMobile: renderReglagesConducteurMobile },
  ];
}

/** Envoie les saisies faites hors ligne, à l'ouverture puis à chaque retour du réseau. */
function synchroniser(signal) {
  const envoyer = () => synchroniserFileAttente({
    preparer: async () => {
      const me = await fetchMe();
      if (me?.csrf) setCsrf(me.csrf);
    },
    kilometrage: (it) => createReleveKm(it.payload, it.fichiers?.[0] || null),
    plein: creerPlein,
    facture: (it) => envoyerFacture(it.fichiers[0]),
    anomalie: (it) => createAnomalie(it.payload, it.fichiers || []),
    sinistre: creerSinistre,
  }).catch(() => {});
  envoyer();
  window.addEventListener('online', envoyer, { signal });
}

function mountShell() {
  clearShell();
  appRoot.textContent = '';
  state.shellController = new AbortController();
  const signal = state.shellController.signal;
  const gestionnaire = state.user.role === 'gestionnaire';

  if (!gestionnaire) {
    if (isStandalone()) saveConducteurReglages({ pwaInstallee: true }).catch(() => {});
    synchroniser(signal);
  }

  const nomEl = h('span', gestionnaire ? state.entreprise.nom : `${state.user.prenom} ${state.user.nom}`);
  const lectureEl = h('span abs x-50pc y-3 tf-centre h-24 r-12 bg-16171A c-fff fx ac p-0-13 fs-12_5 fw-600 nw z-5', { hidden: true }, 'Lecture seule');
  const ctx = {
    user: state.user,
    entreprise: state.entreprise,
    onEntrepriseUpdated: (e) => {
      state.entreprise = e;
      ctx.entreprise = e;
      if (gestionnaire) nomEl.textContent = e.nom;
    },
    seDeconnecter,
  };

  const defs = gestionnaire ? appsGestionnaire() : appsConducteur();
  const menus = (aller) => (gestionnaire ? [
    { label: 'Fichier', entrees: [{ label: 'Aujourd’hui', action: () => aller('accueil') }, { label: 'Réglages', raccourci: '⌘,', action: () => aller('reglages') }, 'sep', { label: 'Se déconnecter', action: seDeconnecter }] },
    { label: 'Véhicules', action: () => aller('vehicules') },
    { label: 'Conducteurs', action: () => aller('conducteurs') },
    { label: 'Échéances', action: () => aller('echeances') },
    { label: 'Coûts', action: () => aller('couts') },
    { label: 'Aide', entrees: [{ label: 'Rechercher', action: () => import('./recherche.js').then((m) => m.ouvrirRecherche(aller)) }, { label: 'Application conducteur', action: () => aller('reglages', { section: 'application' }) }, { label: 'Rappels et notifications', action: () => aller('reglages', { section: 'rappels' }) }] },
  ] : [
    { label: 'Fichier', entrees: [{ label: 'Accueil', action: () => aller('accueil') }, { label: 'Réglages', raccourci: '⌘,', action: () => aller('reglages') }, 'sep', { label: 'Se déconnecter', action: seDeconnecter }] },
    { label: 'Mon véhicule', action: () => aller('mon-vehicule') },
    { label: 'Saisir', entrees: [['Saisir le kilométrage', saisirKm], ['Ajouter un plein', saisirPlein], ['Envoyer une facture', saisirFacture], ['Signaler une anomalie', signalerAnomalie], ['Déclarer un sinistre', declarerSinistre]].map(([label, ouvrir]) => ({ label, action: () => ouvrir({ ...ctx, aller, signal }) })) },
    { label: 'Aide', entrees: [{ label: 'Mon historique', action: () => aller('historique') }, { label: 'Réglages', action: () => aller('reglages') }] },
  ]);

  const enConsultation = Boolean(state.consultation);
  const bureau = creerBureau({ defs: defs.filter((d) => !d.pocheSeule), menus, droite: [nomEl], centre: gestionnaire ? lectureEl : null, onHeure: gestionnaire ? (b) => { if (!enConsultation) abonnerAppareil(); ouvrirCentre(b, bureau.aller); } : null, ctx, signal, conducteur: !gestionnaire });
  const poche = creerPoche({ defs, ctx, signal });
  appRoot.append(h('div fond', { 'aria-hidden': 'true' }), bureau.el, poche.el);

  // Ctrl+, ou ⌘, : Réglages, hors d'un champ de texte.
  document.addEventListener('keydown', (e) => {
    if (e.key === ',' && (e.ctrlKey || e.metaKey) && !e.target.closest('input, textarea, select')) {
      e.preventDefault();
      bureau.aller('reglages');
    }
  }, { signal });

  /** Pastilles rouges du Dock. */
  async function majBadges() {
    const [e, f, a, s] = await Promise.all([donnees.echeances(), donnees.factures(), donnees.amendes(), donnees.sinistres()].map((p) => p.catch(() => null)));
    if (signal.aborted) return;
    // En retard ou à faire sous 7 jours, sans rendez-vous déjà pris.
    const urgentes = (e?.echeances || []).filter((x) => x.statut === 'a_faire' && !x.rdv && (x.urgence === 'retard' || (x.mode === 'date' && x.jours !== null && x.jours <= 7))).length;
    const aTraiter = (a?.compteurs?.a_designer ?? 0) + (s?.compteurs?.declare ?? 0);
    for (const lieu of [bureau, poche]) {
      lieu.pastille('echeances', urgentes, 'à traiter');
      lieu.pastille('factures', f?.compteurs?.aVerifier ?? 0, 'à vérifier');
      lieu.pastille('sinistres', aTraiter, 'à traiter');
    }
  }
  if (gestionnaire) {
    suivre(['echeances', 'vehicules', 'couts', 'sinistres', 'activite'], majBadges, signal);
    majBadges();
  }

  bureau.aller('accueil');
  poche.aller('accueil', { initial: true });
  const allerIci = Object.assign((id, o) => (isMobileViewport() ? poche : bureau).aller(id, o), { pousser: poche.pousser });
  if (gestionnaire) {
    monterWidgets(bureau.widgets, { aller: bureau.aller, signal });
    if (!enConsultation) {
      suivreAbonnement({ bureau, poche, lectureEl, signal });
      surveillerNotifications(allerIci, signal);
      proposerInstallation();
      window.addEventListener('pf:pwa-install-available', proposerInstallation, { signal });
    }
  } else {
    monterWidgetsConducteur(bureau.widgets, { aller: bureau.aller, signal, ctx, badge: (n) => [bureau, poche].forEach((l) => l.pastille('a-faire', n, 'à faire')) });
    if (!enConsultation) {
      poche.dock.querySelector('[aria-label^="À faire"]')?.addEventListener('click', abonnerAppareil, { signal });
    }
  }
  if (!enConsultation) {
    preparerNotifications();
  }
  const ouvrirLien = () => suivreLien({ ...ctx, signal, aller: allerIci, pousser: poche.pousser });
  ouvrirLien();
  window.addEventListener('hashchange', ouvrirLien, { signal });
}

/** Essai, paiement refusé, lecture seule et retour de Stripe. */
function suivreAbonnement({ bureau, poche, lectureEl, signal }) {
  const qs = new URLSearchParams(window.location.search);
  const aller = (id, o) => (isMobileViewport() ? poche : bureau).aller(id, o);
  if (qs.get('paiement') === 'ok') {
    aller('reglages', { section: 'abonnement' });
    afficherRetourPaiementC5(signal);
    window.history.replaceState({}, '', window.location.pathname);
  }
  let abo = null;
  const maj = () => donnees.abonnement().then((a) => {
    if (signal.aborted) return;
    abo = a;
    lectureEl.hidden = !a?.lectureSeule;
  }).catch(() => {});
  const essaiTermine = () => ouvrirEssaiTermine(abo, () => (isMobileViewport() ? poche : bureau).aller('reglages', { section: 'abonnement' }));
  maj().then(() => { if (abo?.lectureSeule && abo.statut !== 'impaye') essaiTermine(); });
  window.addEventListener('pf:lecture-seule', () => { donnees.vider('abonnement'); maj().then(essaiTermine); }, { signal });
  suivre(['vehicules', 'abonnement'], maj, signal);
}

/** Écrans ouverts par les boutons des e-mails (178 à 184) : l'adresse finit par « #echeance=… ». */
const LIENS = {
  gestionnaire: {
    echeance: (c, id) => c.aller('echeances', { id }),
    'rendez-vous': (c, id) => c.aller('echeances', { id, action: 'rdv' }),
    anomalie: (c, id) => ouvrirAnomalie(id, c),
    amendes: (c) => c.aller('sinistres'),
    amende: (c, amendeId) => c.aller('sinistres', { amendeId }),
    sinistre: (c, sinistreId) => c.aller('sinistres', { sinistreId }),
    abonnement: (c) => c.aller('reglages', { section: 'abonnement' }),
    rappels: (c) => c.aller('reglages', { section: 'rappels' }),
  },
  conducteur: {
    kilometrage: (c) => saisirKm(c),
    'mon-anomalie': (c, id) => (isMobileViewport() ? c.pousser((p, x) => pageHistorique(p, x, 'anomalies')) : c.aller('historique', { filtre: 'anomalies', id })),
    'mon-amende': (c, id) => ouvrirAmende(c, id),
  },
};

/** Ouvre l'écran demandé par l'adresse, une fois connecté ; un lien inconnu ou d'un autre rôle est ignoré. */
function suivreLien(ctx) {
  const [, cle, id = ''] = /^#([a-z-]+)(?:=([0-9a-f-]{36}))?$/i.exec(location.hash) || [];
  const ouvrir = cle && Object.hasOwn(LIENS[ctx.user.role] || {}, cle) ? LIENS[ctx.user.role][cle] : null;
  if (!ouvrir) return;
  history.replaceState(null, '', location.pathname + location.search);
  ouvrir(ctx, id);
}

/** Lien « Choisir mon mot de passe » de l'e-mail 280 ; retiré aussitôt de la barre d'adresse. */
function lireLienMotDePasse() {
  const m = /^#nouveau-mot-de-passe=([0-9a-f]{64})$/i.exec(location.hash);
  if (!m) return null;
  history.replaceState(null, '', location.pathname + location.search);
  return m[1];
}

/** Lien « Confirmer mon adresse » envoyé à l'inscription ; retiré aussitôt de la barre d'adresse. */
function lireLienConfirmation() {
  const m = /^#confirmer-adresse=([0-9a-f]{64})$/i.exec(location.hash);
  if (!m) return null;
  history.replaceState(null, '', location.pathname + location.search);
  return m[1];
}

/** Lien reçu par e-mail présent dans l'adresse : écran à ouvrir et jeton. */
function lireLienCourriel() {
  const motDePasse = lireLienMotDePasse();
  if (motDePasse) return { mode: 'reset', jeton: motDePasse };
  const confirmation = lireLienConfirmation();
  return confirmation ? { mode: 'confirm', jeton: confirmation } : null;
}

async function boot() {
  const lienRecu = lireLienCourriel();
  const jeton = lienRecu?.jeton;
  const session = jeton ? Promise.reject(new Error('lien')) : fetchMe();
  suivreChargement([
    document.fonts?.ready,
    image('/assets/brand/prime-fleet-symbole.svg'),
    image('/assets/icons/icones.svg'),
    image(matchMedia('(max-width: 999px)').matches ? '/assets/icons/fond-mobile.svg' : '/assets/icons/fond-ordinateur.svg'),
    session,
  ]);
  try {
    await handleAuthenticated(await session);
    finirVersApplication();
  } catch (err) {
    // Hors ligne : un conducteur déjà connecté peut rouvrir la coquille en cache et saisir.
    if (!jeton && (!navigator.onLine || typeof err?.status !== 'number')) {
      const snap = await lireEtatLocal('sessionConducteur').catch(() => null);
      if (snap?.utilisateur?.role === 'conducteur' && snap?.entreprise) {
        await handleAuthenticated({ csrf: '', utilisateur: snap.utilisateur, entreprise: snap.entreprise });
        finirVersApplication();
        return;
      }
    }
    await renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated, initialMode: lienRecu?.mode ?? 'login', jeton });
    finirVersConnexion();
  }
}

window.addEventListener('hashchange', () => {
  const lienRecu = lireLienCourriel();
  if (!lienRecu) return;
  clearShell();
  renderAuthScreen(appRoot, { onAuthenticated: handleAuthenticated, initialMode: lienRecu.mode, jeton: lienRecu.jeton });
});

initPwa();
suivreDepart();
boot();
