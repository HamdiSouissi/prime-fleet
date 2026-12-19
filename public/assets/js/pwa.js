// Enregistrement du service worker, proposition d'installation et mise à jour discrète.

import { el } from './format.js';

const DISMISS_INSTALL_KEY = 'pf_pwa_install_dismissed';
const DISMISS_IOS_KEY = 'pf_pwa_ios_dismissed';

let activeBanner = null;

function showBanner(text, primaryLabel = null, onPrimary = null, onClose = null) {
  if (activeBanner) {
    activeBanner.remove();
    activeBanner = null;
  }

  const closeBanner = () => {
    if (activeBanner) {
      activeBanner.remove();
      activeBanner = null;
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  activeBanner = el('aside', { className: 'pf-pwa-banner', role: 'status' }, [
    el('span', { className: 'pf-pwa-banner-text', textContent: text }),
    primaryLabel && onPrimary
      ? el('button', {
        type: 'button',
        className: 'pf-pwa-banner-btn',
        textContent: primaryLabel,
        onClick: async () => {
          await onPrimary();
          closeBanner();
        },
      })
      : null,
    el('button', {
      type: 'button',
      className: 'pf-pwa-banner-btn is-secondary',
      textContent: primaryLabel ? 'Plus tard' : 'Fermer',
      onClick: closeBanner,
    }),
  ]);

  document.body.appendChild(activeBanner);
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
}

function isIosSafari() {
  const ua = window.navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWebKit = /WebKit/i.test(ua);
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIos && isWebKit && !isOtherBrowser;
}

export function initPwa() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    if (isStandalone()) {
      return;
    }
    try {
      if (sessionStorage.getItem(DISMISS_INSTALL_KEY) === '1') {
        return;
      }
    } catch {
      // sessionStorage indisponible
    }
    deferredPrompt = event;
    showBanner(
      'Installer Prime Fleet sur cet appareil.',
      'Installer',
      async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
      },
      () => {
        try { sessionStorage.setItem(DISMISS_INSTALL_KEY, '1'); } catch {}
      }
    );
  });

  if (isIosSafari() && !isStandalone()) {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(DISMISS_IOS_KEY) === '1'; } catch {}
    if (!dismissed) {
      showBanner(
        'Installer sur l’écran d’accueil : touchez Partager, puis « Sur l’écran d’accueil ».',
        null,
        null,
        () => {
          try { sessionStorage.setItem(DISMISS_IOS_KEY, '1'); } catch {}
        }
      );
    }
  }

  let updateRequested = false;

  navigator.serviceWorker.register('/sw.js').then((registration) => {
    const promptUpdate = (worker) => {
      showBanner(
        'Une nouvelle version de Prime Fleet est disponible.',
        'Recharger',
        () => {
          updateRequested = true;
          worker.postMessage({ type: 'SKIP_WAITING' });
        }
      );
    };

    if (registration.waiting) {
      promptUpdate(registration.waiting);
    }

    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          promptUpdate(installing);
        }
      });
    });
  }).catch(() => {
    // Enregistrement ignoré (ex. contexte non sécurisé hors localhost).
  });

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Ne recharge pas lors de la première activation du service worker (évite le double auth.me).
    if (!updateRequested || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
