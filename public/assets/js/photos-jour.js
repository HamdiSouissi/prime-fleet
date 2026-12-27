// État partagé de la barre « Mes photos du jour » (écrans 330 à 339).
import { apiGet } from './api.js';
import { h, ico } from './ui.js';

let etatCourant = null; // { utilisees, limite, restantes } | null
let chargementEnCours = null;
const abonnes = new Set();

function normaliserEtat(brut) {
  if (!brut || typeof brut !== 'object') return null;
  const utilisees = Math.max(0, Number.parseInt(String(brut.utilisees ?? 0), 10) || 0);
  const limite = Math.max(0, Number.parseInt(String(brut.limite ?? 0), 10) || 0);
  if (limite <= 0) return null;
  const restantes = Number.isFinite(Number(brut.restantes))
    ? Math.max(0, Number.parseInt(String(brut.restantes), 10) || 0)
    : Math.max(0, limite - utilisees);
  return { utilisees, limite, restantes };
}

/** Retourne le dernier état connu (ou null s'il n'est pas encore chargé). */
export function etatPhotosJour() {
  return etatCourant;
}

/** Indique si la dernière réponse connue montre 0 photo restante. */
export function limitePhotosAtteinte() {
  return etatCourant !== null && etatCourant.restantes <= 0;
}

/** Met à jour l'état partagé et toutes les barres affichées. */
export function majPhotos(photosJour) {
  const n = normaliserEtat(photosJour);
  if (!n) return;
  etatCourant = n;
  for (const maj of abonnes) maj(n);
}

/** Charge l'état depuis `photos.jour` (jamais bloquant, silencieux hors ligne ou en erreur). */
export async function chargerPhotosJour({ forcer = false } = {}) {
  if (!navigator.onLine) return etatCourant;
  if (etatCourant && !forcer) return etatCourant;
  if (chargementEnCours && !forcer) return chargementEnCours;

  chargementEnCours = apiGet('photos.jour')
    .then((data) => {
      if (data?.photosJour) majPhotos(data.photosJour);
      return etatCourant;
    })
    .catch(() => etatCourant)
    .finally(() => {
      chargementEnCours = null;
    });

  return chargementEnCours;
}

function peindreBarre(refs, etat, { sombre = false, phrase = '' } = {}) {
  if (!etat) {
    refs.bloc.hidden = true;
    refs.bloc.setAttribute('aria-hidden', 'true');
    refs.reserve.hidden = false;
    return;
  }

  const { utilisees, limite, restantes } = etat;
  const pct = Math.max(0, Math.min(100, Math.round((utilisees / Math.max(1, limite)) * 100)));
  const classeSeuil = restantes <= 0 ? 'pf-pj-plein' : restantes === 1 ? 'pf-pj-un' : 'pf-pj-ok';
  const texteDroite = restantes <= 0
    ? 'Limite atteinte'
    : restantes === 1
      ? '1 restante'
      : `${restantes} restantes`;

  refs.reserve.hidden = true;
  refs.bloc.hidden = false;
  refs.bloc.removeAttribute('aria-hidden');
  refs.bloc.classList.remove('pf-pj-ok', 'pf-pj-un', 'pf-pj-plein');
  refs.bloc.classList.add(classeSeuil);
  refs.compte.textContent = `${utilisees} / ${limite}`;
  refs.droite.textContent = texteDroite;
  refs.jauge.setAttribute('aria-valuemin', '0');
  refs.jauge.setAttribute('aria-valuemax', String(limite));
  refs.jauge.setAttribute('aria-valuenow', String(Math.min(utilisees, limite)));
  refs.fill.style.setProperty('width', `${pct}%`);

  if (refs.phrase) {
    const txt = restantes <= 0 ? phrase : '';
    refs.phrase.textContent = txt;
    refs.phrase.hidden = !txt;
  }

  void sombre;
}

/**
 * Crée une barre « Mes photos du jour » synchronisée avec l'état global.
 * Réserve sa hauteur tant que la première réponse n'est pas arrivée pour éviter tout décalage.
 */
export function barrePhotos({ sombre = false, phrase = '', reserverHauteur = true, seulementSiLimite = false } = {}) {
  const icone = h('span pj-ico', ico('appareil-photo', 17, 2));
  const compte = h('b pj-compte', '');
  const droite = h('b pj-droite', { role: 'status' }, '');
  const ligne = h('div pj-ligne', icone, h('span', 'Mes photos du jour'), compte, droite);
  const fill = h('i pj-fill');
  const jauge = h('div pj-jauge', {
    role: 'progressbar',
    'aria-label': 'Photos utilisées aujourd’hui',
    'aria-valuemin': '0',
    'aria-valuemax': '1',
    'aria-valuenow': '0',
  }, fill);
  const pPhrase = phrase ? h('p pj-phrase', { hidden: true }, phrase) : null;

  const bloc = h(`div pj${sombre ? ' pj-sombre' : ''}`, {
    role: 'group',
    'aria-label': 'Mes photos du jour',
    hidden: true,
  }, ligne, jauge, pPhrase);

  const reserve = h(`div pj-reserve${sombre ? ' pj-reserve-sombre' : ''}${reserverHauteur ? '' : ' pf-pj-reserve-off'}`, {
    'aria-hidden': 'true',
  });

  const conteneur = h('div pj-wrap', bloc, reserve);
  const refs = { bloc, reserve, compte, droite, jauge, fill, phrase: pPhrase };

  const appliquer = (etat) => {
    if (!conteneur.isConnected && !conteneur._pjActif) {
      // Garde l'abonnement tant que le nœud peut être monté juste après création.
    }
    if (seulementSiLimite && (!etat || etat.restantes > 0)) {
      bloc.hidden = true;
      bloc.setAttribute('aria-hidden', 'true');
      reserve.hidden = true;
      return;
    }
    peindreBarre(refs, etat, { sombre, phrase });
  };

  conteneur._pjActif = true;
  abonnes.add(appliquer);

  if (etatCourant) {
    appliquer(etatCourant);
  } else {
    chargerPhotosJour().then(() => {
      if (etatCourant) appliquer(etatCourant);
      else if (!reserverHauteur || seulementSiLimite) reserve.hidden = true;
    });
  }

  conteneur.detacher = () => {
    conteneur._pjActif = false;
    abonnes.delete(appliquer);
  };
  conteneur.majPhrase = (nouvellePhrase) => {
    if (!refs.phrase) return;
    phrase = nouvellePhrase;
    if (etatCourant) peindreBarre(refs, etatCourant, { sombre, phrase });
  };

  return conteneur;
}

/** Nettoie les abonnements des barres retirées du DOM (appel léger périodique si besoin). */
export function actualiserBarresPhotos() {
  if (!etatCourant) return;
  for (const maj of abonnes) maj(etatCourant);
}
