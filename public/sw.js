/* Prime Fleet — Service worker (coquille versionnée, API jamais mise en cache). */
const ASSET_VERSION = '36';
const CACHE_NAME = `pf-shell-v${ASSET_VERSION}`;

const SHELL_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.json',
  `/assets/css/tokens.css?v=${ASSET_VERSION}`,
  `/assets/css/desktop.css?v=${ASSET_VERSION}`,
  `/assets/css/mobile.css?v=${ASSET_VERSION}`,
  `/assets/css/echeances.css?v=${ASSET_VERSION}`,
  `/assets/css/couts.css?v=${ASSET_VERSION}`,
  `/assets/css/conducteur.css?v=${ASSET_VERSION}`,
  `/assets/css/sinistres.css?v=${ASSET_VERSION}`,
  `/assets/css/commercialisation.css?v=${ASSET_VERSION}`,
  `/assets/css/accueil-v2.css?v=${ASSET_VERSION}`,
  `/assets/css/composants.css?v=${ASSET_VERSION}`,
  `/assets/css/mac.css?v=${ASSET_VERSION}`,
  `/assets/css/utilitaires.css?v=${ASSET_VERSION}`,
  '/assets/icons/icones.svg',
  '/assets/icons/fourgon.svg',
  '/assets/icons/voiture.svg',
  '/assets/icons/fond-ordinateur.svg',
  '/assets/icons/fond-mobile.svg',
  '/assets/brand/prime-fleet-symbole.svg',
  '/assets/brand/prime-fleet-symbole-petit.svg',
  '/assets/fonts/inter-latin-wght-normal.woff2',
  '/assets/fonts/inter-latin-ext-wght-normal.woff2',
  `/assets/js/app.js?v=${ASSET_VERSION}`,
  `/assets/js/animations.js`,
  `/assets/js/api.js`,
  `/assets/js/breakpoints.js`,
  `/assets/js/bureau.js`,
  `/assets/js/chargement.js`,
  `/assets/js/donnees.js`,
  `/assets/js/plaque.js`,
  `/assets/js/poche.js`,
  `/assets/js/recherche.js`,
  `/assets/js/ui.js`,
  `/assets/js/echeances-textes.js`,
  `/assets/js/documents-ui.js`,
  `/assets/js/echeances-ui.js`,
  `/assets/js/couts-ui.js`,
  `/assets/js/couts-feuilles.js`,
  `/assets/js/format.js`,
  `/assets/js/i18n.js`,
  `/assets/js/icons.js`,
  `/assets/js/pwa.js`,
  `/assets/js/notifications-push.js`,
  `/assets/js/offline-conducteur.js`,
  `/assets/js/window-manager.js`,
  `/assets/js/screens/auth.js`,
  `/assets/js/screens/accueil.js`,
  `/assets/js/screens/accueil-widgets.js`,
  `/assets/js/screens/activite.js`,
  `/assets/js/screens/details.js`,
  `/assets/js/screens/essai.js`,
  `/assets/js/screens/notifications.js`,
  `/assets/js/screens/conducteur-accueil.js`,
  `/assets/js/screens/conducteur-donnees.js`,
  `/assets/js/screens/conducteur-historique.js`,
  `/assets/js/screens/conducteur-reglages.js`,
  `/assets/js/screens/conducteur-saisies.js`,
  `/assets/js/screens/conducteur-vehicule.js`,
  `/assets/js/screens/activite-gestionnaire.js`,
  `/assets/js/screens/conducteurs.js`,
  `/assets/js/screens/conducteurs-feuilles.js`,
  `/assets/js/screens/echeances-feuilles.js`,
  `/assets/js/screens/vehicules.js`,
  `/assets/js/screens/vehicules-feuilles.js`,
  `/assets/js/screens/documents.js`,
  `/assets/js/fiches.js`,
  `/assets/js/screens/plus.js`,
  `/assets/js/screens/reglages.js`,
  `/assets/js/screens/reglages-outils.js`,
  `/assets/js/screens/reglages-sections.js`,
  `/assets/js/screens/reglages-echeances.js`,
  `/assets/js/screens/echeances.js`,
  `/assets/js/screens/couts.js`,
  `/assets/js/screens/couts-feuilles.js`,
  `/assets/js/screens/accueil-couts.js`,
  `/assets/js/screens/reglages-couts.js`,
  `/assets/js/screens/couts-mobile.js`,
  `/assets/js/screens/accueil-echeances.js`,
  `/assets/js/screens/accueil-v2-widgets.js`,
  `/assets/js/screens/accueil-v2-details.js`,
  `/assets/js/screens/sinistres.js`,
  `/assets/js/screens/sinistres-feuilles.js`,
  `/assets/js/screens/sinistres-textes.js`,
  `/assets/js/screens/reglages-sinistres.js`,
  `/assets/js/screens/reglages-abonnement.js`,
  `/assets/brand/favicon.svg?v=${ASSET_VERSION}`,
  `/assets/icons/apple-touch-icon-180.png?v=${ASSET_VERSION}`,
  '/assets/icons/icone-192.png',
  '/assets/icons/icone-512.png',
  '/assets/icons/icone-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // L'API et toute donnée personnelle ne sont jamais mises en cache.
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/').then((shell) => shell || caches.match('/offline.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});

/** « Sara M., Inès D. et Yanis K. » */
const enumerer = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0] || '');

/** Affiche une notification (021). Les kilométrages du jour se regroupent en une seule. */
async function notifier(m) {
  let { titre, texte } = m;
  let noms = [];
  if (m.groupe) {
    const [ouverte] = await self.registration.getNotifications({ tag: m.groupe });
    const avant = ouverte?.data || {};
    noms = avant.jour === new Date().toDateString() ? avant.noms || [] : [];
    if (m.nom && !noms.includes(m.nom)) noms = [...noms, m.nom];
    if (noms.length > 1) { titre = `${noms.length} kilométrages saisis`; texte = enumerer(noms); }
  }
  await self.registration.showNotification(titre || 'Prime Fleet', {
    body: texte || '', icon: '/assets/icons/icone-192.png', badge: '/assets/icons/icone-192.png', lang: 'fr',
    ...(m.groupe ? { tag: m.groupe } : {}), requireInteraction: Boolean(m.urgent), data: { noms, jour: new Date().toDateString() },
  });
}

self.addEventListener('push', (event) => {
  let message = {};
  try { message = event.data?.json() || {}; } catch { /* message illisible : titre par défaut */ }
  event.waitUntil(notifier(message));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('/'))));
});
