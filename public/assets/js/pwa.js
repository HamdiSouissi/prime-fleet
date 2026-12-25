// Enregistrement du service worker, proposition d'installation et mise à jour discrète.

import { toast } from './ui.js';

const DISMISS_INSTALL_KEY = 'pf_pwa_install_dismissed';
const DISMISS_IOS_KEY = 'pf_pwa_ios_dismissed';

let deferredInstallPrompt = null;

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
}

export function isIosSafari() {
  const ua = window.navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWebKit = /WebKit/i.test(ua);
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIos && isWebKit && !isOtherBrowser;
}

export function canInstallAndroid() {
  return deferredInstallPrompt !== null && !isStandalone();
}

export async function triggerAndroidInstall() {
  if (!deferredInstallPrompt) {
    return false;
  }
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  return choice?.outcome === 'accepted';
}

export function isInstallGuideDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_IOS_KEY) === '1' || sessionStorage.getItem(DISMISS_INSTALL_KEY) === '1';
  } catch {
    return false;
  }
}

export function dismissInstallGuide() {
  try {
    sessionStorage.setItem(DISMISS_IOS_KEY, '1');
    sessionStorage.setItem(DISMISS_INSTALL_KEY, '1');
  } catch {
    // sessionStorage indisponible
  }
}

/** Propose l'installation au gestionnaire, une fois par session (le conducteur a sa page 204). */
export function proposerInstallation() {
  if (isStandalone() || isInstallGuideDismissed()) return;
  if (deferredInstallPrompt) {
    dismissInstallGuide();
    toast('info', 'Installer Prime Fleet sur cet appareil.', null, { action: 'Installer', onAction: triggerAndroidInstall });
  } else if (isIosSafari()) {
    dismissInstallGuide();
    toast('info', 'Installer sur l’écran d’accueil : touchez Partager, puis « Sur l’écran d’accueil ».');
  }
}

export function initPwa() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    if (isStandalone()) {
      return;
    }
    deferredInstallPrompt = event;
    window.dispatchEvent(new CustomEvent('pf:pwa-install-available'));
  });

  let updateRequested = false;

  navigator.serviceWorker.register('/sw.js').then((registration) => {
    const promptUpdate = (worker) => {
      toast('info', 'Une nouvelle version de Prime Fleet est disponible.', null, {
        dure: true,
        action: 'Recharger',
        onAction: () => { updateRequested = true; worker.postMessage({ type: 'SKIP_WAITING' }); },
      });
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
