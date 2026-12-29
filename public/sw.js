/* Prime Fleet — Service worker (coquille versionnée, API jamais mise en cache). */
const ASSET_VERSION = '64'; // À changer en même temps que $assetVersion dans index.php.
const CACHE_NAME = `pf-shell-v${ASSET_VERSION}`;

const SHELL_ASSETS = [
  '/',
  '/offline.html',
  '/assets/css/hors-ligne.css',
  '/manifest.json',
  `/assets/css/tokens.css?v=${ASSET_VERSION}`,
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
  `/assets/js/animations.js?v=${ASSET_VERSION}`,
  `/assets/js/mouvement.js?v=${ASSET_VERSION}`,
  `/assets/js/api.js?v=${ASSET_VERSION}`,
  `/assets/js/breakpoints.js?v=${ASSET_VERSION}`,
  `/assets/js/bureau.js?v=${ASSET_VERSION}`,
  `/assets/js/chargement.js?v=${ASSET_VERSION}`,
  `/assets/js/donnees.js?v=${ASSET_VERSION}`,
  `/assets/js/plaque.js?v=${ASSET_VERSION}`,
  `/assets/js/photo-vehicule.js?v=${ASSET_VERSION}`,
  `/assets/js/lecture-photo.js?v=${ASSET_VERSION}`,
  `/assets/js/photos-jour.js?v=${ASSET_VERSION}`,
  `/assets/js/conseils-anomalie.js?v=${ASSET_VERSION}`,
  `/assets/js/poche.js?v=${ASSET_VERSION}`,
  `/assets/js/recherche.js?v=${ASSET_VERSION}`,
  `/assets/js/ui.js?v=${ASSET_VERSION}`,
  `/assets/js/echeances-textes.js?v=${ASSET_VERSION}`,
  `/assets/js/pwa.js?v=${ASSET_VERSION}`,
  `/assets/js/notifications-push.js?v=${ASSET_VERSION}`,
  `/assets/js/offline-conducteur.js?v=${ASSET_VERSION}`,
  `/assets/js/window-manager.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/auth.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/accueil.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/accueil-widgets.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/activite.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/details.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/essai.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/notifications.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-accueil.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-donnees.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-historique.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-reglages.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-saisies.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteur-vehicule.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteurs.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/conducteurs-feuilles.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/echeances-feuilles.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/vehicules.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/vehicules-feuilles.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/documents.js?v=${ASSET_VERSION}`,
  `/assets/js/fiches.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/plus.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/reglages.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/reglages-outils.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/reglages-sections.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/echeances.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/couts.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/couts-feuilles.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/sinistres.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/sinistres-feuilles.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/sinistres-textes.js?v=${ASSET_VERSION}`,
  `/assets/js/screens/reglages-abonnement.js?v=${ASSET_VERSION}`,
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

  // L'API, l'espace super admin et toute donnée personnelle ne sont jamais mis en cache.
  if (
    url.pathname.startsWith('/api/')
    || url.pathname === '/admin'
    || url.pathname.startsWith('/admin/')
    || url.pathname.startsWith('/assets/js/admin/')
    || url.pathname === '/assets/css/admin.css'
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/').then((shell) => shell || caches.match('/offline.html')))
    );
    return;
  }

  // Module demandé sans version (navigateur sans carte des modules) : le réseau d'abord, pour ne pas mélanger deux versions.
  if (url.pathname.startsWith('/assets/js/') && !url.searchParams.has('v')) {
    event.respondWith(fetch(request).catch(() => caches.match(request, { ignoreSearch: true })));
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
