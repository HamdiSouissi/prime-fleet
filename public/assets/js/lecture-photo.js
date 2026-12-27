// Module commun de lecture par photo (compteur, anomalie, documents).
import { ApiError, getCsrf } from './api.js';
import { majPhotos } from './photos-jour.js';
import { h } from './ui.js';

const DELAI_LECTURE_MS = 30_000;
const COTE_MAX_LECTURE = 2000;
const QUALITE_JPEG = 0.85;

let compteurMsg = 0;

/**
 * Réduit une photo JPEG/PNG à 2000 px max (qualité 0,85) pour l'envoi de lecture uniquement.
 * En cas d'échec ou de fichier non-image (ex: PDF), renvoie le fichier d'origine.
 */
export async function reduirePhoto(fichier) {
  if (!fichier || !/^image\/(jpeg|png)$/i.test(fichier.type || '')) {
    return fichier;
  }
  if (typeof createImageBitmap !== 'function') {
    return fichier;
  }

  let bitmap = null;
  try {
    bitmap = await createImageBitmap(fichier, { imageOrientation: 'from-image' });
    const w = bitmap.width;
    const hImg = bitmap.height;
    if (!w || !hImg) return fichier;

    const plusGrand = Math.max(w, hImg);
    const echelle = plusGrand > COTE_MAX_LECTURE ? COTE_MAX_LECTURE / plusGrand : 1;
    const nw = Math.max(1, Math.round(w * echelle));
    const nh = Math.max(1, Math.round(hImg * echelle));

    const canvas = document.createElement('canvas');
    canvas.width = nw;
    canvas.height = nh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return fichier;
    ctx.drawImage(bitmap, 0, 0, nw, nh);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITE_JPEG));
    if (!blob) return fichier;

    const base = (fichier.name || 'photo').replace(/\.[^.]+$/, '');
    return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
  } catch {
    return fichier;
  } finally {
    bitmap?.close?.();
  }
}

/**
 * Envoie un fichier pour lecture IA immédiate (timeout 30 s, sans jamais bloquer hors ligne).
 * Retourne `{ etat: 'indisponible' }` sur erreur réseau/délai/429/5xx, ou `{ etat: 'annule' }` sur annulation volontaire.
 * Une erreur 401 lève une ApiError comme api.js.
 */
export async function lire(action, champ, fichier, { champs = null, signal = undefined } = {}) {
  if (!navigator.onLine) {
    return { etat: 'indisponible' };
  }

  const fichierAEnvoyer = await reduirePhoto(fichier);
  if (signal?.aborted) {
    return { etat: 'annule' };
  }

  const formData = new FormData();
  formData.append(champ, fichierAEnvoyer, fichierAEnvoyer?.name || 'fichier');
  if (champs && typeof champs === 'object') {
    for (const [k, v] of Object.entries(champs)) {
      if (v !== undefined && v !== null && v !== '') {
        formData.append(k, String(v));
      }
    }
  }

  const ctrl = new AbortController();
  let expire = false;
  const timer = setTimeout(() => {
    expire = true;
    ctrl.abort();
  }, DELAI_LECTURE_MS);

  const surAbortExterne = () => ctrl.abort();
  if (signal) signal.addEventListener('abort', surAbortExterne, { once: true });

  const headers = { 'X-Requested-With': 'PrimeFleet' };
  const csrf = getCsrf();
  if (csrf) headers['X-CSRF-Token'] = csrf;

  try {
    const response = await fetch(`/api/index.php?action=${encodeURIComponent(action)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: formData,
      signal: ctrl.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (response.status === 401) {
      throw new ApiError(
        payload?.error?.code ?? 'UNAUTHENTICATED',
        payload?.error?.message ?? 'Connectez-vous pour continuer.',
        401,
        payload?.error?.details ?? null
      );
    }

    if (!response.ok || !payload || payload.ok !== true || !payload.data) {
      return { etat: 'indisponible' };
    }

    if (payload.data.photosJour) {
      majPhotos(payload.data.photosJour);
    }

    return payload.data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      throw err;
    }
    if (err?.name === 'AbortError' && !expire) {
      return { etat: 'annule' };
    }
    return { etat: 'indisponible' };
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', surAbortExterne);
  }
}

/** Crée un contrôleur de numéro de demande pour ignorer toute réponse tardive. */
export function creerControleLecture() {
  let gen = 0;
  let ctrl = null;

  return {
    demarrer() {
      this.annuler();
      gen += 1;
      ctrl = new AbortController();
      return { id: gen, signal: ctrl.signal };
    },
    estActuelle(id) {
      return id === gen;
    },
    terminer(id) {
      if (id === gen) ctrl = null;
    },
    annuler() {
      gen += 1;
      ctrl?.abort();
      ctrl = null;
    },
  };
}

/**
 * Marque un champ (input, textarea, bouton segmenté...) en orange « À vérifier »,
 * relié par aria-describedby (sans jamais utiliser aria-invalid).
 */
export function marquerAVerifier(champ, conteneur = null, texte = 'À vérifier') {
  if (!champ) return;
  const parent = conteneur || champ.parentNode;
  if (!parent) return;

  champ.classList.add('pf-w');
  if (champ._pfAvMsg?.isConnected) {
    champ._pfAvMsg.textContent = texte;
    return;
  }

  compteurMsg += 1;
  const id = `pf-av-lp-${compteurMsg}`;
  const msg = h('span msg amb', { id }, texte);
  parent.appendChild(msg);
  champ._pfAvMsg = msg;

  const existant = champ.getAttribute('aria-describedby') || '';
  const ids = existant.split(/\s+/).filter(Boolean);
  if (!ids.includes(id)) {
    ids.push(id);
    champ.setAttribute('aria-describedby', ids.join(' '));
  }
}

/** Retire l'orange « À vérifier » d'un champ. */
export function leverAVerifier(champ) {
  if (!champ) return;
  champ.classList.remove('pf-w');
  const msg = champ._pfAvMsg;
  if (!msg) return;

  const id = msg.id;
  msg.remove();
  champ._pfAvMsg = null;

  const existant = champ.getAttribute('aria-describedby') || '';
  const ids = existant.split(/\s+/).filter((x) => x && x !== id);
  if (ids.length) champ.setAttribute('aria-describedby', ids.join(' '));
  else champ.removeAttribute('aria-describedby');
}
