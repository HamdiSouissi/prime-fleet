// État partagé de la barre « Mes photos du jour » (écrans 330 à 339).
import { apiGet } from './api.js';
import { h, ico } from './ui.js';

const formatJourParis = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const jourParis = () => formatJourParis.format(new Date());

let etatCourant = null; // { utilisees, limite, restantes } | null
let jourEtat = null; // 'AAAA-MM-JJ' (Europe/Paris)
let confirmePourEcran = false; // vrai seulement après une réponse du serveur sur l'écran courant
let generationSession = 0; // incrémenté à la connexion/déconnexion pour ignorer les réponses obsolètes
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

function etatValable() {
  if (!etatCourant || !jourEtat) return null;
  if (jourEtat !== jourParis()) {
    etatCourant = null;
    jourEtat = null;
    confirmePourEcran = false;
    return null;
  }
  return etatCourant;
}

/** Vide l'état partagé à la connexion et à la déconnexion. */
export function reinitialiserPhotosJour() {
  generationSession += 1;
  etatCourant = null;
  jourEtat = null;
  confirmePourEcran = false;
  chargementEnCours = null;
  for (const maj of abonnes) maj(null, false);
}

/** Indique si la limite est atteinte selon une réponse du serveur du jour confirmée pour l'écran ouvert. */
export function limitePhotosAtteinte() {
  const e = etatValable();
  return e !== null && confirmePourEcran && e.restantes <= 0;
}

/** Met à jour l'état partagé et toutes les barres affichées. */
export function majPhotos(photosJour) {
  const n = normaliserEtat(photosJour);
  if (!n) return;
  etatCourant = n;
  jourEtat = jourParis();
  confirmePourEcran = true;
  for (const maj of abonnes) maj(n, true);
}

/** Recharge l'état depuis `photos.jour` (jamais bloquant, silencieux hors ligne ou en erreur). */
export async function chargerPhotosJour({ forcer = true } = {}) {
  const actuel = etatValable();
  if (!navigator.onLine) {
    if (!actuel) confirmePourEcran = false;
    return actuel;
  }
  if (actuel && !forcer) return actuel;
  if (chargementEnCours && !forcer) return chargementEnCours;

  const gen = generationSession;
  const promesse = apiGet('photos.jour')
    .then((data) => {
      if (gen !== generationSession) return null;
      if (data?.photosJour) majPhotos(data.photosJour);
      return etatValable();
    })
    .catch(() => {
      if (gen !== generationSession) return null;
      if (!etatValable()) confirmePourEcran = false;
      return etatValable();
    })
    .finally(() => {
      if (chargementEnCours === promesse) chargementEnCours = null;
    });

  chargementEnCours = promesse;
  return promesse;
}

function peindreBarre(refs, etat, { reserver = false, phrase = '' } = {}) {
  if (!etat) {
    refs.bloc.hidden = true;
    refs.bloc.setAttribute('aria-hidden', 'true');
    refs.reserve.hidden = !reserver;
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
}

/**
 * Crée une barre « Mes photos du jour » synchronisée avec l'état global.
 * Recharge `photos.jour` à chaque ouverture en gardant l'ancienne valeur du jour affichée.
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
  let detache = false;

  const appliquer = (etat, enCours = false) => {
    if (detache) return;
    if (seulementSiLimite && (!etat || etat.restantes > 0)) {
      bloc.hidden = true;
      bloc.setAttribute('aria-hidden', 'true');
      reserve.hidden = true;
      return;
    }
    peindreBarre(refs, etat, { reserver: reserverHauteur && !seulementSiLimite && enCours && navigator.onLine, phrase });
  };

  abonnes.add(appliquer);

  // À chaque ouverture d'écran : l'ancienne valeur du jour reste affichée pendant le rechargement,
  // mais elle n'est pas considérée comme confirmée tant que la réponse serveur n'est pas arrivée.
  const existant = etatValable();
  confirmePourEcran = false;
  appliquer(existant, !existant);

  const gen = generationSession;
  chargerPhotosJour({ forcer: true }).then((frais) => {
    if (detache || gen !== generationSession) return;
    appliquer(frais, false);
  });

  conteneur.detacher = () => {
    detache = true;
    abonnes.delete(appliquer);
  };
  conteneur.majPhrase = (nouvellePhrase) => {
    if (!refs.phrase) return;
    phrase = nouvellePhrase;
    const actuel = etatValable();
    if (actuel) peindreBarre(refs, actuel, { reserver: false, phrase });
  };

  return conteneur;
}
