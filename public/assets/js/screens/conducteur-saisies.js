// Saisies du conducteur : feuilles de l'ordinateur (187 à 197) et pages du téléphone (010, 210 à 221).
import { annulerFacture, completerFacture, getFacture } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { signaler } from '../donnees.js';
import { CHOIX_M, GROS, annuler, nomVehicule, piedFeuille, poidsFichier, teteFeuille } from '../fiches.js';
import { blocConseils, conseilSelonTexte, CONSEILS } from '../conseils-anomalie.js';
import { creerControleLecture, leverAVerifier, lire as lirePhoto, marquerAVerifier } from '../lecture-photo.js';
import { choisirPhotoVehicule, ouvrirCamera } from '../photo-vehicule.js';
import { barrePhotos, limitePhotosAtteinte } from '../photos-jour.js';
import { boutonRond } from '../poche.js';
import {
  afficherErreurServeur, app, champ, champDate, champDateHeure, champNombre, choix, dateCourte, erreurKm, erreurLitres, euros, factureNonPartie, h, hr, ico, km, lireNombre, nombre, occuper, os, ouvrirActions, ouvrirMenuListe, ouvrirVoile, pluriel, plaque, remplir, serveurMuet, toast, toutValide, verifier, enDouceur
} from '../ui.js';
import {
  CARBURANTS, CATEGORIES_ANOMALIE, GRAVITES, TYPES_SINISTRE, carburantDe, champNu, consoTexte, consommation, contexteSaisie, deposerFacture, derniereSaisie, ecartSuspect, encadre, envoyerAnomalie, envoyerKm, envoyerPlein,
  envoyerSinistre, lignesFiche, lireUrl, litresTexte, maintenant, nomCategorieAnomalie, prenomGestionnaire, progression, quand, titreSinistre,
} from './conducteur-donnees.js';
import { champDecimal, dateChiffres, direErreur, enseigne, recu, zoneErreur } from './couts-feuilles.js';
import { choisirFichier, refus } from './documents.js';
import { brancherDepot, feuille, pieces } from './sinistres-feuilles.js';

const montant = (c) => euros(c, true);
const centimes = (n) => Math.round(n * 100);
const PHOTOS = /^image\/(jpeg|png|heic|heif)$/i;
const HORS_LIGNE = 'Enregistré hors ligne';
const estPhoto = (f) => PHOTOS.test(f.type || '') || /\.(jpe?g|png|heic|heif)$/i.test(f.name);

/** Lit le contexte d'une saisie ; un message court dit pourquoi elle ne peut pas s'ouvrir. */
async function preparer(reglage) {
  let c;
  try { c = await contexteSaisie(); } catch (err) { toast('erreur', err?.message || 'Impossible de charger vos informations. Réessayez.'); return null; }
  if (!c.vehicule) { toast('info', 'Disponible dès qu’un véhicule vous est affecté.'); return null; }
  if (reglage && c.reglages[reglage] === false) { toast('info', 'Cette saisie n’est pas activée par votre entreprise.'); return null; }
  c.plaque = () => plaque(c.vehicule, 28);
  c.nom = nomVehicule(c.vehicule);
  c.prenom = prenomGestionnaire(c.gestionnaire);
  return c;
}

// ------------------------------------------------------------------ Pièces du téléphone

/** Haut d'une page de saisie : « Annuler » et le titre au centre. */
const teteSaisie = (titre, sous, retour, { classes = 'jc' } = {}) => h(`div fx ac rel ${classes} mnh-44 fn`, h('button cap abs x-0 h-44 r-22 p-0-17 mnw-44 jc fw-600', { onClick: retour }, 'Annuler'),
  h('div tc', h('h1 fs-17 fw-650', titre), sous ? h('div mut fs-12_5', sous) : null));
const carteM = (...e) => h('div wd r-26 p-4-18 bg-w95 fn', ...e);
/** Ligne libellé et valeur, modifiable quand onClick est donné. */
function ligneM(haut, libelle, valeur, onClick = null) {
  const v = h('b fw-600 nw tr ovh ell', valeur);
  const n = h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 ${haut}`, { onClick }, h('span f1 nw', libelle), v, onClick ? h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)) : null);
  n.definir = (x) => { v.textContent = x; };
  return n;
}
/** Feuille d'un seul champ, ouverte depuis une ligne. */
function modifierLigne({ titre, controle, lire, regle = null, suite }) {
  const c = regle ? verifier(champ(titre, controle), regle, { lire }) : champ(titre, controle);
  feuille({ titre, haute: 'haute-324', corps: [c], action: 'Enregistrer', focus: true, enregistrer: { lire: () => (toutValide([c]) ? {} : null), envoyer: async () => suite(lire()) } });
}
const modifierCompteur = (valeur, suite, regle = (v) => erreurKm(v, { obligatoire: false })) => { const i = champNombre(valeur, { suffixe: '\u00a0km', classes: 'h-50 r-16 fs-16' }); modifierLigne({ titre: 'Compteur', controle: i, lire: () => i.lire(), regle, suite }); };
const modifierTexte = (titre, valeur, max, suite) => { const i = h('input h-50 r-16 fs-16', { value: valeur || '', maxlength: String(max), autocomplete: 'off' }); modifierLigne({ titre, controle: i, lire: () => i.value.trim(), suite }); };
const sousLePied = (texte) => h('p fs-13 tc c-fff bal', texte);

/** Photos jointes : vignettes et bouton d'ajout. */
function vignettes({ max, taille, marge }) {
  const n = h(`div fx ac ${marge} mw0 wrap`);
  n.fichiers = [];
  const ajouter = (l) => {
    for (const f of l) {
      if (n.fichiers.length >= max) { toast('info', `${max} photos au plus.`); break; }
      const r = estPhoto(f) ? refus(f, isMobileViewport()) : ['Format non accepté', `« ${f.name} » n’est pas pris en charge. Utilisez une photo JPG ou PNG.`];
      if (r) toast('erreur', r[0], r[1]); else n.fichiers.push(f);
    }
    peindre();
  };
  const choisir = () => { const i = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic' }); i.multiple = true; i.addEventListener('change', () => ajouter([...i.files])); i.click(); };
  const retirer = (i, ancre) => {
    const fait = () => { n.fichiers.splice(i, 1); peindre(); };
    if (isMobileViewport()) ouvrirActions('Photo', [{ icone: 'croix', label: 'Retirer cette photo', danger: true, action: fait }]);
    else ouvrirMenuListe(ancre, [{ label: 'Retirer cette photo', action: fait }]);
  };
  function peindre() {
    remplir(n, n.fichiers.map((f, i) => {
      const b = h(`button ${taille} r-16 bg-scene fx ac jc ovh fn`, { 'aria-label': `Photo ${i + 1}`, 'aria-haspopup': 'menu', onClick: () => retirer(i, b) });
      lireUrl(b, f, 'w100 h100 photo', '').addEventListener('error', () => remplir(b, ico('appareil-photo', 22, 2)));
      return b;
    }), n.fichiers.length < max ? h(`button ${taille} r-16 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 c-0A62E6 fx ac jc fn`, { 'aria-label': 'Ajouter une photo', onClick: choisir }, ico('plus', 22, 2.4)) : null);
  }
  brancherDepot(n, ajouter);
  n.peindre = peindre;
  peindre();
  return n;
}

/** « Aujourd’hui, 19:05 » : un appui ouvre la saisie de la date et de l'heure. */
function champQuand(valeur, label) {
  const n = h('div');
  n.valeur = valeur;
  const montrer = () => remplir(n, h('button sl', { 'aria-label': `${label} : ${quand(n.valeur)}`, onClick: modifier }, h('span', quand(n.valeur)), ico('chevron-bas', 15, 2.2)));
  function modifier() {
    const i = champDateHeure(n.valeur, (v) => { n.valeur = v; }, { label, max: maintenant() });
    i.setAttribute('aria-label', label);
    remplir(n, i);
    i.focus();
    i.addEventListener('blur', () => { const v = i.lire(); if (typeof v === 'string' && v <= maintenant()) { n.valeur = v; montrer(); } else i.setAttribute('aria-invalid', 'true'); });
  }
  n.lire = () => { const i = n.querySelector('input'); if (!i) return n.valeur; const v = i.lire(); return typeof v === 'string' && v <= maintenant() ? v : null; };
  montrer();
  return n;
}
const enregistreKm = (r, valeur, base) => {
  if (r.attente) toast('info', HORS_LIGNE, 'Le relevé partira au retour du réseau.');
  else if (r.releve?.statut === 'a_verifier') toast('info', 'Relevé envoyé pour vérification');
  else toast('reussite', 'Kilométrage enregistré', `${km(valeur)}${base.valeur > 0 && valeur >= base.valeur ? ` · ${progression(valeur, base)}` : ''}`, { compact: true });
};

// ------------------------------------------------------------------ Kilométrage (187, 188, 010, 210)

export async function saisirKm(ctx) {
  const c = await preparer('autoriserKm');
  if (!c) return;
  if (isMobileViewport()) ctx.pousser((page, p) => pageKm(page, p, c)); else feuilleKm(c);
}

function feuilleKm(c) {
  const zone = zoneErreur();
  const nu = champNu('grand fs-48 fw-700 c-fff', { inputmode: 'numeric', 'aria-label': 'Compteur du véhicule', placeholder: nombre(c.base.valeur), maxlength: '9', data: { focus: '1' } });
  const lire = () => { const n = lireNombre(nu.input.value); return n === null || Number.isNaN(n) ? null : Math.round(n); };
  const info = h('b fw-650 db c-6FE093');
  const sous = h('span fs-12_5 c-C5C8CF', derniereSaisie(c.base));
  const date = champQuand(maintenant(), 'Date et heure');
  const photo = pieces({ texte: 'Glissez une photo', max: 1, photo: true });
  const barre = barrePhotos({ reserverHauteur: false });
  const corps = h('div p-18-28-22 fx col gap-16 corps');
  const pied = piedFeuille();
  const dessinWrap = h('div w-168 fn', ico('compteur-grand', null, null, 'w100'));
  const ecran = h('div r-22 bg-noir c-fff p-20-24 fx ac gap-24 ink-saisie', { onPointerdown: (e) => { if (e.target !== nu.input) { e.preventDefault(); nu.input.focus(); } } }, dessinWrap,
    h('div f1', h('span c-C5C8CF', 'Compteur du véhicule'), h('div fx abl gap-8 m-5-0-7', nu, h('span fs-19 c-C5C8CF', 'km')), info, sous));
  const blocDate = h('div fl', 'Date et heure ', date);
  const ctrl = creerControleLecture();
  let alerte = null;
  let photoUrl = null;
  let photoFichier = null;
  let etatLecture = 'aucune'; // aucune | lecture | lue | illisible | indisponible | limite
  let champTouche = false;
  let valeurDeIa = false;

  const libererPhotoUrl = () => { if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; } };
  const majVisuelCompteur = () => {
    if (photoUrl) {
      const img = h('img', { src: photoUrl, alt: 'Photo du compteur' });
      const cadre = h('div km-photo-cadre-ord', img, etatLecture === 'lecture' ? h('span rayon') : null);
      remplir(dessinWrap, cadre);
    } else {
      remplir(dessinWrap, ico('compteur-grand', null, null, 'w100'));
    }
  };
  const majInfo = () => {
    const v = lire();
    if (etatLecture === 'lecture') {
      info.className = 'pf-km-status-ord pf-c-fff';
      remplir(info, ico('chargement', 14, null, 'tourne'), 'Lecture du compteur…');
      sous.className = 'pf-fs-12_5 pf-c-C5C8CF';
      sous.textContent = 'Vous pouvez taper le chiffre sans attendre.';
      return;
    }
    info.className = `pf-fw-650 pf-db pf-${alerte ? 'c-FFC45C' : 'c-6FE093'}`;
    info.textContent = alerte ? alerte.texte : v !== null && c.base.valeur > 0 && v >= c.base.valeur ? progression(v, c.base) : '\u00a0';
    if (valeurDeIa && !alerte) {
      sous.className = 'pf-km-lu-txt';
      sous.textContent = 'Lu sur la photo. Vérifiez le chiffre.';
    } else if (etatLecture === 'illisible' && !alerte) {
      sous.className = 'pf-km-lu-txt';
      sous.textContent = 'Compteur illisible. Tapez le chiffre.';
    } else if (etatLecture === 'indisponible' && !alerte) {
      sous.className = 'pf-km-lu-txt';
      sous.textContent = 'Lecture indisponible. Tapez le chiffre, la photo est gardée.';
    } else if (etatLecture === 'limite' && !alerte) {
      sous.className = 'pf-km-lu-txt';
      sous.textContent = 'Photo jointe, non lue. Tapez le chiffre du compteur.';
    } else {
      sous.className = 'pf-fs-12_5 pf-c-C5C8CF';
      sous.textContent = derniereSaisie(c.base);
    }
  };

  const lancerLecture = async (fichier) => {
    ctrl.annuler();
    libererPhotoUrl();
    photoFichier = fichier;
    photoUrl = URL.createObjectURL(fichier);
    if (valeurDeIa) {
      nu.input.value = '';
      nu.ajuster();
      alerte = null;
      valeurDeIa = false;
      champTouche = false;
    }
    if (limitePhotosAtteinte()) {
      etatLecture = 'limite';
      majVisuelCompteur();
      peindre(true);
      return;
    }
    etatLecture = 'lecture';
    majVisuelCompteur();
    peindre(true);
    const { id, signal } = ctrl.demarrer();
    let res;
    try {
      res = await lirePhoto('releves.lire_compteur', 'photo', fichier, { signal });
    } catch (err) {
      if (!ctrl.estActuelle(id)) return;
      ctrl.terminer(id);
      etatLecture = 'indisponible';
      toast('erreur', err?.message || 'Connectez-vous pour continuer.');
      majVisuelCompteur();
      peindre(true);
      return;
    }
    if (!ctrl.estActuelle(id) || res.etat === 'annule') return;
    ctrl.terminer(id);
    if (res.etat === 'lue' && typeof res.kilometrage === 'number') {
      etatLecture = 'lue';
      if (!champTouche && nu.input.value.trim() === '') {
        nu.input.value = nombre(res.kilometrage);
        nu.ajuster();
        valeurDeIa = true;
        alerte = ecartSuspect(res.kilometrage, c.base, c.reglages.seuilEcartKm);
      }
    } else if (res.etat === 'limite') {
      etatLecture = 'limite';
    } else if (res.etat === 'illisible') {
      etatLecture = 'illisible';
    } else {
      etatLecture = 'indisponible';
    }
    majVisuelCompteur();
    peindre(true);
  };

  // Surveille l'ajout / retrait dans le composant `pieces`.
  const observerPhoto = () => {
    const f = photo.fichiers[0] || null;
    if (f && f !== photoFichier) lancerLecture(f);
    else if (!f && photoFichier) {
      ctrl.annuler();
      libererPhotoUrl();
      photoFichier = null;
      etatLecture = 'aucune';
      if (valeurDeIa) {
        nu.input.value = '';
        nu.ajuster();
        alerte = null;
        champTouche = false;
      }
      valeurDeIa = false;
      majVisuelCompteur();
      peindre(true);
    }
  };
  const mo = new MutationObserver(observerPhoto);
  mo.observe(photo, { childList: true, subtree: true });

  const carteFichier = () => {
    if (!photoFichier || !photoUrl) return null;
    return h('div km-fichier-ord',
      h('span km-fichier-vig', h('img', { src: photoUrl, alt: '' })),
      h('div f1 mw0', h('b fw-650 db fs-13_5 ell', photoFichier.name), h('span mut fs-12_5', `${poidsFichier(photoFichier.size)} · jointe au relevé`)),
      h('button soft', { onClick: () => choisirPhotoVehicule((f) => { photo.fichiers.splice(0, photo.fichiers.length, f); lancerLecture(f); }) }, 'Remplacer'));
  };

  nu.input.addEventListener('blur', () => {
    const v = lire();
    if (v !== null) {
      const e = erreurKm(v, { obligatoire: false });
      ecran.classList.toggle('pf-e-zone', Boolean(e));
      if (e) direErreur(zone, null, e);
    }
  });
  nu.input.addEventListener('input', () => {
    const n = lire();
    champTouche = n !== null;
    valeurDeIa = false;
    const fin = nu.input.value.length - nu.input.selectionStart;
    nu.input.value = n === null ? '' : nombre(n);
    const pos = Math.max(0, nu.input.value.length - fin);
    nu.input.setSelectionRange(pos, pos);
    nu.ajuster();
    if (alerte) { alerte = null; peindre(true); nu.input.focus(); nu.input.setSelectionRange(pos, pos); }
    ecran.classList.remove('pf-e-zone');
    remplir(zone);
    majInfo();
  });
  const envoyer = (bouton, forcer) => occuper(bouton, async () => {
    const valeur = lire();
    const le = date.lire();
    const eKm = erreurKm(valeur, { obligatoire: true });
    if (eKm) { ecran.classList.add('pf-e-zone'); remplir(zone, h('p red fw-500', { role: 'alert' }, eKm)); toast('erreur', eKm); nu.input.focus(); return; }
    if (!le || le > maintenant()) { const m = !le ? 'Indiquez une date et une heure valides.' : 'La date ne peut pas être dans le futur.'; remplir(zone, h('p red fw-500', { role: 'alert' }, m)); toast('erreur', m); return; }
    if (etatLecture === 'lecture') {
      ctrl.annuler();
      etatLecture = 'aucune';
      majVisuelCompteur();
    }
    if (!forcer) { alerte = ecartSuspect(valeur, c.base, c.reglages.seuilEcartKm); if (alerte) { peindre(); return; } }
    try {
      const r = await envoyerKm({ valeur, le, photo: photoFichier || photo.fichiers[0] || null, forcer });
      o.fermer();
      enregistreKm(r, valeur, c.base);
    } catch (err) {
      if (err?.code === 'KM_A_VERIFIER') {
        c.base = { ...c.base, valeur: err.details?.dernierKm ?? c.base.valeur };
        alerte = ecartSuspect(valeur, c.base, err.details?.seuilEcartKm ?? c.reglages.seuilEcartKm);
        if (alerte) { peindre(); return; }
      }
      if (err?.details?.champ === 'valeur') { ecran.classList.add('pf-e-zone'); nu.input.focus(); }
      afficherErreurServeur(err, {}, { zone, defaut: 'Impossible d’enregistrer le relevé.' });
    }
  });
  function peindre(garder = false) {
    majInfo();
    remplir(corps, ecran, alerte ? encadre('k-a', 'attention', h('b fw-650 db', alerte.titre), `Vérifiez le chiffre du compteur. Si le compteur a été changé, envoyez quand même : ${c.prenom} vérifiera.`) : null, blocDate,
      alerte ? null : [h('div fl', 'Photo du compteur (facultatif) ', photoFichier ? carteFichier() : photo, barre), h('div mut', `${c.prenom} voit le relevé tout de suite.`)], zone);
    remplir(pied, h('span f1'), annuler(), alerte ? [h('button b', { onClick: (e) => envoyer(e.currentTarget, true) }, 'Envoyer quand même'), h('button b k', { data: { principal: '1' }, onClick: () => { alerte = null; peindre(); nu.input.focus(); nu.input.select(); } }, 'Corriger')]
      : h('button b k', { data: { principal: '1' }, onClick: (e) => envoyer(e.currentTarget, false) }, 'Enregistrer'));
    o?.noeud.setAttribute('aria-label', alerte ? 'Kilométrage à vérifier' : 'Saisir le kilométrage');
    if (alerte && !garder) pied.lastChild.focus({ preventScroll: true });
    nu.ajuster();
  }
  let o = null;
  peindre();
  o = ouvrirVoile(h('section feuille w-640', teteFeuille('Saisir le kilométrage', c.nom, c.plaque()), corps, pied), {
    label: 'Saisir le kilométrage',
    modifie: () => lire() !== null || Boolean(photoFichier) || photo.fichiers.length > 0,
    objet: 'ce relevé',
    onFermer: () => { ctrl.annuler(); mo.disconnect(); libererPhotoUrl(); barre.detacher?.(); },
  });
}

function pageKm(page, p, c) {
  page.classList.add('pf-page-pleine');
  let texte = '';
  let photoFichier = null;
  let photoUrl = null;
  let photoLoupe = null;
  let etatLecture = 'aucune'; // aucune | lecture | lue | illisible | indisponible | limite
  let valeurDeIa = false;
  let champTouche = false;
  let alerte = null;
  const ctrl = creerControleLecture();

  const valeur = () => (texte === '' ? null : Number(texte));
  const chiffre = h('span grand fs-58 fw-700', { role: 'status', 'aria-label': 'Compteur' });
  const info = h('b');
  const sous = h('span fs-13 c-C5C8CF mt-3');
  const pied = h('div mb-0 fn');
  const dire = (v) => { date.querySelector('span').textContent = quand(v); };
  const date = champDateHeure(maintenant(), dire, { label: 'Date et heure', max: maintenant(), classes: 'h-52 r-16 fs-16' });
  dire(date.lire());
  const photo = pieces({ bouton: 'Photo du compteur', max: 1, photo: true });
  const barre = barrePhotos({ reserverHauteur: true });
  const visuel = h('div km-dessin-wrap');
  const carteCompteur = h('div wd ink r-32 p-22-22-20 ac km-card-m', visuel, h('div fx abl gap-8 mt-6', chiffre, h('span fs-20 c-C5C8CF', 'km')), info, sous);
  const msgKm = h('span red fs-12_5 fw-500 tc', { role: 'alert', hidden: true });
  const statusAnnonce = h('span', { role: 'status', class: 'pf-lecteur' });

  const libererPhotoUrl = () => { if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; } };

  const peindreVisuel = () => {
    if (!photoUrl) {
      visuel.className = 'pf-km-dessin-wrap';
      remplir(visuel, ico('compteur-grand', null, null, 'w100'));
      return;
    }
    const img = h('img', { src: photoUrl, alt: 'Photo du compteur' });
    const btn = etatLecture === 'lecture'
      ? h('button km-photo-btn', { onClick: () => { ctrl.annuler(); etatLecture = 'aucune'; peindre(); } }, 'Annuler')
      : h('button km-photo-btn', { onClick: () => ouvrirAppareil() }, 'Reprendre');
    const cadre = h('div km-photo-cadre', img, etatLecture === 'lecture' ? h('span rayon') : null, btn);
    visuel.className = 'pf-km-photo-cadre';
    remplir(visuel, ...cadre.childNodes);
    if (photoLoupe) {
      img.classList.add('pf-km-photo-zoom');
      queueMicrotask(() => {
        const lw = visuel.clientWidth || 306;
        const lh = visuel.clientHeight || 184;
        const echelle = Math.max(lw / photoLoupe.wPhoto, lh / photoLoupe.hPhoto);
        img.style.setProperty('width', `${Math.round(photoLoupe.wImg * echelle)}px`);
        img.style.setProperty('height', `${Math.round(photoLoupe.hImg * echelle)}px`);
        img.style.setProperty('left', `${Math.round(lw / 2 - (photoLoupe.xPhoto + photoLoupe.wPhoto / 2) * echelle)}px`);
        img.style.setProperty('top', `${Math.round(lh / 2 - (photoLoupe.yPhoto + photoLoupe.hPhoto / 2) * echelle)}px`);
      });
    }
  };

  const synchroniserChampPhoto = () => {
    photo.fichiers.splice(0, photo.fichiers.length);
    if (photoFichier) photo.fichiers.push(photoFichier);
    const ev = new Event('change');
    photo.dispatchEvent(ev);
  };

  const recevoirPhoto = async (fichier, { loupe = null } = {}) => {
    ctrl.annuler();
    libererPhotoUrl();
    photoFichier = fichier;
    photoLoupe = loupe;
    photoUrl = URL.createObjectURL(fichier);
    photo.fichiers.splice(0, photo.fichiers.length, fichier);
    photo.peindre?.();
    if (valeurDeIa) {
      texte = '';
      alerte = null;
      valeurDeIa = false;
      champTouche = false;
    }
    if (limitePhotosAtteinte()) {
      etatLecture = 'limite';
      peindre();
      return;
    }
    etatLecture = 'lecture';
    peindre();

    const { id, signal } = ctrl.demarrer();
    let res;
    try {
      res = await lirePhoto('releves.lire_compteur', 'photo', fichier, { signal });
    } catch (err) {
      if (!ctrl.estActuelle(id)) return;
      ctrl.terminer(id);
      etatLecture = 'indisponible';
      toast('erreur', err?.message || 'Connectez-vous pour continuer.');
      statusAnnonce.textContent = 'Lecture indisponible. Tapez le chiffre, la photo est gardée.';
      peindre();
      return;
    }
    if (!ctrl.estActuelle(id) || res.etat === 'annule') return;
    ctrl.terminer(id);

    if (res.etat === 'lue' && typeof res.kilometrage === 'number') {
      etatLecture = 'lue';
      if (!champTouche && texte === '') {
        texte = String(res.kilometrage);
        valeurDeIa = true;
        alerte = ecartSuspect(res.kilometrage, c.base, c.reglages.seuilEcartKm);
        statusAnnonce.textContent = `Compteur lu : ${km(res.kilometrage)}. Vérifiez le chiffre.`;
      }
    } else if (res.etat === 'limite') {
      etatLecture = 'limite';
      statusAnnonce.textContent = 'Limite de photos atteinte. Tapez le chiffre du compteur.';
    } else if (res.etat === 'illisible') {
      etatLecture = 'illisible';
      statusAnnonce.textContent = 'Compteur illisible. Reprenez la photo ou tapez le chiffre.';
    } else {
      etatLecture = 'indisponible';
      statusAnnonce.textContent = 'Lecture indisponible. Tapez le chiffre, la photo est gardée.';
    }
    peindre();
  };

  const ouvrirAppareil = () => ouvrirCamera({
    titre: 'Compteur',
    consigne: 'Cadrez le total, pas le trajet',
    repere: 'Total en km',
    onPhoto: (f, meta) => recevoirPhoto(f, meta || {}),
  });

  // Synchronise aussi lorsqu'une photo est ajoutée ou retirée depuis le champ « Photo du compteur (facultatif) ».
  const mo = new MutationObserver(() => {
    const f = photo.fichiers[0] || null;
    if (f && f !== photoFichier) recevoirPhoto(f, { loupe: null });
    else if (!f && photoFichier) {
      ctrl.annuler();
      libererPhotoUrl();
      photoFichier = null;
      photoLoupe = null;
      etatLecture = 'aucune';
      if (valeurDeIa) {
        texte = '';
        alerte = null;
        champTouche = false;
      }
      valeurDeIa = false;
      peindre();
    }
  });
  mo.observe(photo, { childList: true, subtree: true });

  const envoyer = (bouton, forcer) => occuper(bouton, async () => {
    const v = valeur();
    const le = date.lire();
    const eKm = erreurKm(v, { obligatoire: true });
    if (eKm) { carteCompteur.classList.add('pf-e-zone'); msgKm.textContent = eKm; msgKm.hidden = false; toast('erreur', eKm); return; }
    carteCompteur.classList.remove('pf-e-zone'); msgKm.hidden = true;
    if (!le || le > maintenant()) { const m = !le ? 'Indiquez une date et une heure valides.' : 'La date ne peut pas être dans le futur.'; toast('erreur', m); return; }
    if (etatLecture === 'lecture') {
      ctrl.annuler();
      etatLecture = 'aucune';
    }
    if (!forcer) { alerte = ecartSuspect(v, c.base, c.reglages.seuilEcartKm); if (alerte) { peindre(); return; } }
    try {
      const r = await envoyerKm({ valeur: v, le, photo: photoFichier || photo.fichiers[0] || null, forcer });
      p.retour();
      enregistreKm(r, v, c.base);
    } catch (err) {
      if (err?.code === 'KM_A_VERIFIER') { c.base = { ...c.base, valeur: err.details?.dernierKm ?? c.base.valeur }; alerte = ecartSuspect(v, c.base, err.details?.seuilEcartKm ?? c.reglages.seuilEcartKm); if (alerte) { peindre(); return; } }
      const m = err?.message || 'Impossible d’enregistrer le relevé.';
      if (err?.details?.champ === 'valeur') { carteCompteur.classList.add('pf-e-zone'); msgKm.textContent = m; msgKm.hidden = false; }
      toast('erreur', m);
    }
  });
  const comparer = () => {
    const e = valeur() - c.base.valeur;
    const court = c.base.le ? progression(0, c.base).split('km')[1].replace(' depuis hier', ' qu’hier') : '';
    return e < 0 ? `${km(-e)} de moins${/qu’hier/.test(court) ? court : ''}` : `+${km(e)}${/qu’hier/.test(court) ? ' depuis hier' : court}`;
  };
  function peindre() {
    peindreVisuel();
    const v = valeur();
    chiffre.textContent = nombre(v ?? c.base.valeur);
    chiffre.classList.toggle('pf-op-0_45', v === null);

    if (etatLecture === 'lecture') {
      info.className = 'pf-km-status pf-c-fff pf-fw-650 pf-mt-10';
      remplir(info, ico('chargement', 14, null, 'tourne'), 'Lecture du compteur…');
      sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
      sous.textContent = 'Vous pouvez taper le chiffre sans attendre.';
    } else if (alerte) {
      info.className = 'pf-c-FFC45C pf-fw-650 pf-mt-10';
      info.textContent = comparer();
      sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
      sous.textContent = `Dernière saisie : ${km(c.base.valeur)}. Vérifiez le compteur.`;
    } else if (etatLecture === 'illisible' && v === null) {
      info.className = 'pf-c-FFC45C pf-fw-650 pf-mt-10';
      info.textContent = 'Compteur illisible';
      sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
      sous.textContent = 'Reprenez la photo ou tapez le chiffre.';
    } else if (etatLecture === 'indisponible' && v === null) {
      info.className = 'pf-c-FFC45C pf-fw-650 pf-mt-10';
      info.textContent = 'Lecture indisponible';
      sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
      sous.textContent = 'Tapez le chiffre, la photo est gardée.';
    } else if (etatLecture === 'limite' && v === null) {
      info.className = 'pf-c-FFC45C pf-fw-650 pf-mt-10';
      info.textContent = 'Photo jointe, non lue';
      sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
      sous.textContent = 'Tapez le chiffre du compteur.';
    } else {
      info.className = 'pf-c-6FE093 pf-fw-650 pf-mt-10';
      info.textContent = v !== null && c.base.valeur > 0 && v >= c.base.valeur ? progression(v, c.base) : '\u00a0';
      if (valeurDeIa) {
        sous.className = 'pf-km-lu-txt';
        sous.textContent = 'Lu sur la photo. Vérifiez le chiffre.';
      } else {
        sous.className = 'pf-fs-13 pf-c-C5C8CF pf-mt-3';
        sous.textContent = derniereSaisie(c.base);
      }
    }

    remplir(pied, alerte ? h('div gd gc-m2 gap-10', h('button cap h-52 r-26 fw-600 w100 fn jc fs-15 p-0-6', { onClick: (e) => envoyer(e.currentTarget, true) }, 'Envoyer quand même'), h(`button go ${GROS}`, { onClick: () => { alerte = null; valeurDeIa = false; champTouche = false; texte = ''; peindre(); } }, 'Corriger'))
      : h('button go fs-16 h-52 r-26 w100 jc', { onClick: (e) => envoyer(e.currentTarget, false) }, 'Enregistrer'));
  }
  const taper = (x) => {
    valeurDeIa = false;
    alerte = null;
    carteCompteur.classList.remove('pf-e-zone');
    msgKm.hidden = true;
    texte = x === null ? texte.slice(0, -1) : `${texte}${x}`.replace(/^0+(?=\d)/, '').slice(0, 7);
    champTouche = texte !== '';
    peindre();
  };
  const touche = (x) => h('button cap h-50 r-25 bg-fff jc fs-25 fw-500', { onClick: () => taper(x) }, x);
  const touchePhoto = h('button cap h-50 r-25 bg-fff jc km-touche-photo', { 'aria-label': 'Photographier le compteur', onClick: () => ouvrirAppareil() }, h('span blu fx', ico('appareil-photo', 22, 2)), 'Photo');
  // La première vue garde la hauteur de l'écran (306, 330) ; la date et la photo (187) viennent dessous, au défilement.
  page.append(h('div vue-pleine', teteSaisie('Kilométrage', null, p.retour),
    carteCompteur, msgKm, statusAnnonce, barre,
    h('div gd gc-x3 gap-9 mta', ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(touche), touchePhoto, touche('0'), h('button cap h-50 r-25 bg-fff jc fs-25 fw-500', { 'aria-label': 'Effacer', onClick: () => taper(null) }, ico('effacer', 24, 2))), pied),
  h('div wd r-26 bg-w95 fn p-16-18 fx col gap-16', h('div fl', 'Date et heure ', date), h('div fl', 'Photo du compteur (facultatif) ', photo), h('div mut', `${c.prenom} voit le relevé tout de suite.`)));
  document.addEventListener('keydown', (e) => {
    if (!isMobileViewport() || page.hidden || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return;
    if (/^\d$/.test(e.key)) taper(e.key);
    else if (e.key === 'Backspace') taper(null);
  }, { signal: p.signal });
  p.signal.addEventListener('abort', () => { ctrl.annuler(); mo.disconnect(); libererPhotoUrl(); barre.detacher?.(); }, { once: true });
  void synchroniserChampPhoto;
  peindre();
}

// ------------------------------------------------------------------ Plein (189, 212)

export async function saisirPlein(ctx) {
  const c = await preparer('autoriserPlein');
  if (!c) return;
  if (isMobileViewport()) ctx.pousser((page, p) => pagePlein(page, p, c)); else feuillePlein(c);
}
const regleMontantPlein = (n) => {
  if (n === null || Number.isNaN(n) || n <= 0) return 'Indiquez un montant TTC valide.';
  if (Math.round(n * 100) > 500000) return 'Le montant ne doit pas dépasser 5 000\u00a0€.';
  return null;
};
const regleNombre = (message) => (n) => (n === null || Number.isNaN(n) || n <= 0 ? message : null);
const LITRES = 'Indiquez une quantité valide.';
const MONTANT = 'Indiquez un montant TTC valide.';
const pleinEnregistre = (r, p) => (r.attente ? toast('info', HORS_LIGNE, 'Le plein partira au retour du réseau.') : toast('reussite', 'Plein enregistré', `${litresTexte(p.litres, p.carburant)} · ${montant(p.montant_centimes)}`, { compact: true }));

function feuillePlein(c) {
  let carburant = carburantDe(c.vehicule);
  const litres = champDecimal(null, { attrs: { data: { focus: '1' } } });
  const total = champDecimal(null, { suffixe: '\u00a0€' });
  const compteur = champNombre(null);
  const station = h('input', { maxlength: '120', autocomplete: 'off' });
  const date = champQuand(maintenant(), 'Date');
  const facture = pieces({ texte: 'Glissez la photo de la facture : elle est lue et jointe au plein.', max: 1 });
  const conso = h('div vide-cache');
  const titreLitres = h('span', 'Litres');
  const cL = verifier(champ(titreLitres, litres), (v) => erreurLitres(v, { obligatoire: true }), { lire: () => litres.lire() });
  const cM = verifier(champ('Montant TTC', total), regleMontantPlein, { lire: () => total.lire() });
  const cK = verifier(champ('Compteur (km)', compteur, { aide: `Dernière saisie : ${km(c.base.valeur)}` }), (v) => erreurKm(v, { obligatoire: false }), { lire: () => compteur.lire() });
  const cS = champ('Station', station);
  const maj = () => {
    const n = consommation(litres.lire(), compteur.lire(), c);
    remplir(conso, n ? encadre('k-g', 'coche', `Consommation calculée : ${consoTexte(n, carburant)}`) : null);
    titreLitres.textContent = carburant === 'electrique' ? 'kWh' : 'Litres';
  };
  [litres, compteur, total].forEach((i) => i.addEventListener('input', maj));
  maj();
  feuille({
    titre: 'Ajouter un plein', sous: c.nom, droite: c.plaque(), largeur: 'w-720', action: 'Enregistrer le plein', focus: true, objet: 'ce plein',
    champs: { litres: cL, montant_centimes: cM, compteur: cK, station: cS },
    modifie: () => [litres, total, compteur, station].some((i) => i.value !== '') || facture.fichiers.length > 0, defaut: 'Impossible d’enregistrer le plein.',
    corps: [h('div fl', 'Carburant', choix(CARBURANTS, carburant, (v) => { carburant = v; maj(); }, { colonnes: 'repeat(3, auto)', label: 'Carburant' })), h('div gd gc-m3 gap-12', cL, cM, cK),
      h('div gd gc-m2 gap-12', cS, h('div fl', 'Date ', date)), h('div fl', 'Facture (facultatif) ', facture), conso],
    enregistrer: {
      lire: () => {
        if (!toutValide([cL, cM, cK])) return null;
        const le = date.lire();
        if (!le || le > maintenant()) { toast('erreur', !le ? 'Indiquez une date valide.' : 'La date ne peut pas être dans le futur.'); return null; }
        return { carburant, litres: litres.lire(), montant_centimes: centimes(total.lire()), compteur: compteur.lire(), station: station.value.trim() || null, plein_le: le };
      },
      envoyer: async (p) => { p.reponse = await envoyerPlein(p, facture.fichiers[0] || null); }, apres: (p) => pleinEnregistre(p.reponse, p),
    },
  });
}

function pagePlein(page, p, c) {
  page.classList.add('pf-page-pleine');
  let carburant = carburantDe(c.vehicule);
  let compteur = null;
  let station = '';
  let facture = null;
  const decimal = (label) => { const n = champNu('grand fs-32 fw-700 tr', { inputmode: 'decimal', 'aria-label': label, placeholder: '0,00', maxlength: '9' }); n.lire = () => { const t = n.input.value.trim(); return /^\d+([.,]\d{1,3})?$/.test(t) ? lireNombre(t) : t ? NaN : null; }; n.input.addEventListener('blur', () => { const v = n.lire(); if (v && !Number.isNaN(v)) n.input.value = v.toFixed(2).replace('.', ','); }); return n; };
  const litres = decimal('Litres');
  const total = decimal('Montant TTC');
  const unite = h('span mut fs-16', 'L');
  const titreLitres = h('span fw-600 fs-16', 'Litres');
  const errL = h('span red fs-12_5 fw-500 db pb-8', { role: 'alert', hidden: true });
  const errM = h('span red fs-12_5 fw-500 db pb-8', { role: 'alert', hidden: true });
  const grande = (titre, saisie, u, errEl) => {
    const row = h('label fx ac jb mnh-72', titre, h('div fx abl gap-6', saisie, u));
    return h('div', row, errEl);
  };
  const setErr = (el, zone, msg) => {
    el.textContent = msg || '';
    el.hidden = !msg;
    zone.classList.toggle('pf-e-zone', Boolean(msg));
  };
  litres.input.addEventListener('blur', () => { if (litres.input.value.trim() !== '') setErr(errL, litres, erreurLitres(litres.lire(), { obligatoire: true })); });
  litres.input.addEventListener('input', () => { if (!errL.hidden) setErr(errL, litres, erreurLitres(litres.lire(), { obligatoire: true })); });
  total.input.addEventListener('blur', () => { if (total.input.value.trim() !== '') setErr(errM, total, regleMontantPlein(total.lire())); });
  total.input.addEventListener('input', () => { if (!errM.hidden) setErr(errM, total, regleMontantPlein(total.lire())); });
  const conso = h('div contenu');
  const lCompteur = ligneM('mnh-52', 'Compteur', '—', () => modifierCompteur(compteur ?? c.base.valeur, (v) => { compteur = v; lCompteur.definir(v === null ? '—' : km(v)); maj(); }, (v) => erreurKm(v, { obligatoire: false })));
  const lStation = ligneM('mnh-52', 'Station', '—', () => modifierTexte('Station', station, 120, (v) => { station = v; lStation.definir(enseigne(v) || '—'); }));
  const bPhoto = h('button cap h-52 r-26 jc gap-10 fw-600 fs-16 fn', { onClick: () => (facture ? ouvrirActions('Facture', [{ icone: 'appareil-photo', label: 'Reprendre la photo', action: photographier }, { icone: 'croix', label: 'Retirer', danger: true, action: () => { facture = null; majPhoto(); } }]) : photographier()) });
  const photographier = () => p.pousser((q, x) => pagePhoto(q, x, (f) => { x.retour(); facture = f; majPhoto(); }));
  const majPhoto = () => remplir(bPhoto, h('span blu fx', ico(facture ? 'coche' : 'appareil-photo', 20, 2)), facture ? 'Facture jointe' : 'Ajouter la facture en photo');
  function maj() {
    const n = consommation(litres.lire(), compteur, c);
    remplir(conso, n ? [hr(), h('div fx ac gap-10 mnh-52', h('span f1 mw0', h('b grn fw-650', 'Consommation calculée')), h('b grn fw-600 nw tr', consoTexte(n, carburant)))] : null);
    unite.textContent = titreLitres.textContent = carburant === 'electrique' ? 'kWh' : '';
    if (carburant !== 'electrique') { unite.textContent = 'L'; titreLitres.textContent = 'Litres'; }
  }
  litres.input.addEventListener('input', maj);
  const envoyer = (e) => occuper(e.currentTarget, async () => {
    const [l, m] = [litres.lire(), total.lire()];
    const eL = erreurLitres(l, { obligatoire: true });
    const eM = regleMontantPlein(m);
    setErr(errL, litres, eL);
    setErr(errM, total, eM);
    const manque = eL ? [eL, litres] : eM ? [eM, total] : null;
    if (manque) { toast('erreur', manque[0]); manque[1].input.focus(); return; }
    const donnees = { carburant, litres: l, montant_centimes: centimes(m), compteur, station: station || null, plein_le: maintenant() };
    try { const r = await envoyerPlein(donnees, facture); p.retour(); pleinEnregistre(r, donnees); } catch (err) {
      const msg = err?.message || 'Impossible d’enregistrer le plein.';
      if (err?.details?.champ === 'litres') { setErr(errL, litres, msg); litres.input.focus(); }
      else if (err?.details?.champ === 'montant_centimes') { setErr(errM, total, msg); total.input.focus(); }
      toast('erreur', msg);
    }
  });
  majPhoto();
  maj();
  page.append(teteSaisie('Plein', null, p.retour), h('div fn', choix(CARBURANTS, carburant, (v) => { carburant = v; maj(); }, { ...CHOIX_M(3), label: 'Carburant' })),
    carteM(grande(titreLitres, litres, unite, errL), hr(), grande(h('span fw-600 fs-16', 'Montant TTC'), total, h('span mut fs-16', '€'), errM)), carteM(lCompteur, hr(), lStation, conso), bPhoto,
    h('div mta', h(`button go ${GROS}`, { onClick: envoyer }, 'Enregistrer le plein')));
}

// ------------------------------------------------------------------ Facture (190 à 192, 213 à 216)

/** fichier : déjà choisi ou déposé sur l'accueil. */
export async function saisirFacture(ctx, { fichier = null } = {}) {
  const c = await preparer('autoriserFacture');
  if (!c) return;
  if (!isMobileViewport()) { if (fichier) lireFacture(c, fichier); else feuilleFacture(c); return; }
  const ouvrir = (f) => ctx.pousser((page, p) => pageLecture(page, p, c, f));
  if (fichier) ouvrir(fichier); else ctx.pousser((page, p) => pagePhoto(page, p, (f) => { p.retour(); ouvrir(f); }, { lire: c.reglages?.lectureAuto !== false }));
}
const verifie = (f) => { const r = refus(f, isMobileViewport()); if (r) toast('erreur', r[0], r[1]); return !r; };
const envoyee = (c) => toast('reussite', 'Facture envoyée', `${c.prenom} vérifiera la lecture.`, { compact: true });

function feuilleFacture(c) {
  const barre = c.reglages?.lectureAuto !== false ? barrePhotos({ reserverHauteur: false }) : null;
  const poser = (f) => { if (!verifie(f)) return; o.fermer(); lireFacture(c, f); };
  const o = ouvrirVoile(h('section feuille w-640', teteFeuille('Envoyer une facture', c.nom, c.plaque()), h('div p-18-28-22 fx col gap-16 corps',
    brancherDepot(h('div depot h-230', h('span w-46 h-46 rond bg-fff fx ac jc c-0A62E6 mb-11 sh-v12', ico('envoyer-fichier', 22, 2)), h('b fw-650 fs-15_5 c-16171A', 'Glissez votre facture'), h('span mt-4 mxw-420', 'JPG, PNG, HEIC ou PDF, 10 Mo au plus.'),
      h('button soft mt-13 h-36 r-18 p-0-16 bg-fff sh-v13', { data: { focus: '1' }, onClick: () => choisirFichier(poser) }, 'Choisir un fichier')), ([f]) => poser(f)),
    barre,
    h('div mut', 'Fournisseur, date, montant et litres sont lus tout seuls. Votre gestionnaire vérifie avant de compter la dépense.')), piedFeuille(h('span f1'), annuler())), { onFermer: () => barre?.detacher?.() });
}

const GENRES = [['carburant', 'Carburant'], ['entretien', 'Entretien'], ['autre', 'Autre']];
const genreDe = (cat) => ({ carburant: 'carburant', entretien: 'entretien', reparations: 'entretien' })[cat] ?? 'autre';

/** Envoi impossible : hors ligne la facture attend le réseau, sinon le conducteur peut la renvoyer sans la reprendre (014). */
async function envoiRefuse(err, renvoyer) {
  if (!err) toast('info', HORS_LIGNE, 'La facture partira au retour du réseau.');
  else if (!serveurMuet(err)) toast('erreur', err.message || 'Impossible d’envoyer la facture. Réessayez.');
  else if (await factureNonPartie()) renvoyer();
}

/** Envoie le fichier puis suit sa lecture. change(facture) est appelé à chaque état ; .arreter() cesse le suivi. */
function suivreLecture(fichier, change, refuse) {
  let f = null;
  let minuteur = 0;
  let actif = true;
  const boucle = () => { minuteur = setTimeout(async () => {
    try { ({ facture: f } = await getFacture(f.id)); } catch { /* nouvel essai au prochain passage */ }
    if (!actif) return;
    if (f.statut === 'en_lecture') boucle(); else { signaler('conducteur'); change(f); }
  }, 2500); };
  deposerFacture(fichier).then((r) => {
    if (r.attente) { if (actif) refuse(null); return; }
    f = r.lectureLimitee ? { ...r.facture, lectureLimitee: true } : r.facture;
    if (!actif) { if (suivi.annulee) annulerFacture(f.id).then(() => signaler('conducteur'), () => {}); return; }
    if (f.statut === 'en_lecture') boucle(); else change(f);
  }, (err) => { if (actif) refuse(err); });
  const suivi = {
    annulee: false,
    arreter() { actif = false; clearTimeout(minuteur); },
    /** « Annuler » : l'envoi est retiré, même s'il est encore en route. */
    async annuler(options) { suivi.annulee = true; suivi.arreter(); if (f) { await annulerFacture(f.id, options).catch(() => {}); signaler('conducteur'); } },
  };
  return suivi;
}
/** Valeurs corrigées par le conducteur, envoyées seulement si elles diffèrent de la lecture. */
async function completer(f, x) {
  const p = { id: f.id, categorie: x.genre && x.genre !== genreDe(f.categorie) ? x.genre : f.categorie || x.genre || 'autre', fournisseur: x.fournisseur || null, date: x.date || null, montant_centimes: x.montant, litres: x.litres, km: x.km };
  const avant = { id: f.id, categorie: f.categorie, fournisseur: f.fournisseur, date: f.date, montant_centimes: f.montantCentimes, litres: f.litres, km: f.km };
  if (Object.keys(p).some((k) => (p[k] ?? null) !== (avant[k] ?? null))) await completerFacture(p);
}
/** Le document envoyé : la photo elle-même, sinon la feuille dessinée. */
const papier = (fichier, f, classes) => {
  if (!estPhoto(fichier)) return recu(f || { nomAffiche: fichier.name }, classes);
  const n = h(`div bg-FFFEFA r-6 sh-v4 recu ${classes}`);
  lireUrl(n, fichier, '', 'Facture').addEventListener('error', () => n.replaceWith(recu(f || { nomAffiche: fichier.name }, classes)));
  return n;
};

function lireFacture(c, fichier) {
  if (!verifie(fichier)) return;
  let f = null;
  let lire = () => ({});
  const zone = zoneErreur();
  const gauche = h('div r-18 bg-E6EBF3 fx ac jc mnh-330 ovh', papier(fichier, null, 'w-200 tf-v7'));
  const droite = h('div fx col gap-14 mw0');
  const pied = piedFeuille();
  const vide = (libelle) => h('div fl', libelle, os('h-42 r-13'));
  let genre = 'carburant';
  let touche = false;
  const genres = () => h('div fl', 'Type de dépense', choix(GENRES, genre, (v) => { genre = v; touche = true; }, { colonnes: 'repeat(3, auto)', label: 'Type de dépense' }));
  const bAnnuler = () => h('button b', { onClick: (e) => occuper(e.currentTarget, async () => { await suivi.annuler(); o.fermer(); }) }, 'Annuler');
  const fini = () => { o.fermer(); envoyee(c); };
  let barreLecture = null;
  function enLecture() {
    barreLecture?.detacher?.();
    barreLecture = c.reglages?.lectureAuto !== false ? barrePhotos({ reserverHauteur: false }) : null;
    remplir(droite, h('div fx ac gap-12 mw0', { role: 'status' }, ico('chargement', 22, null, 'tourne'), h('div', h('b fw-650 db fs-15', 'Lecture de la facture…'), h('div mut', 'De quelques secondes à une minute. Les champs se remplissent tout seuls.'))), barreLecture, genres(),
      vide('Fournisseur'), h('div gd gc-m3 gap-10', vide('Date'), vide('Litres'), vide('Montant TTC')), h('div mut', `${c.prenom} vérifiera la lecture.`));
    remplir(pied, h('span f1'), bAnnuler(), h('button b', { onClick: () => { suivi.arreter(); fini(); } }, 'Envoyer sans attendre'), h('button b c-5F626A bg-E3E7EE', { disabled: true }, 'Envoyer la facture'));
  }
  function lue(x) {
    enDouceur(droite, () => montrerLecture(x));
  }
  function montrerLecture(x) {
    f = x;
    if (!touche) genre = genreDe(f.categorie);
    if (f.statut === 'illisible') {
      remplir(gauche, h('div fil-v2 op-0_85', papier(fichier, f, 'w-200 tf-v7')));
      remplir(droite, encadre('k-r', 'attention', h('b fw-650 db', 'Facture illisible'), 'La photo est floue : le montant n’a pas pu être lu.'), h('div mut', `${c.prenom} saisira la dépense à partir de la photo.`));
      remplir(pied, h('span f1'), bAnnuler(), h('button b', { onClick: fini }, 'Envoyer quand même'), h('button b k', { data: { principal: '1' }, onClick: () => choisirFichier(async (n) => { if (!verifie(n)) return; await suivi.annuler({ remplacee: true }); o.fermer(); lireFacture(c, n); }) }, 'Reprendre la photo'));
      return;
    }
    const fournisseur = h('input', { value: f.fournisseur || '', maxlength: '120', autocomplete: 'off' });
    const cF = champ('Fournisseur', fournisseur);
    const date = champDate(f.date, null, { label: 'Date', format: dateChiffres, chevron: 0, max: maintenant().slice(0, 10) });
    const cD = verifier(champ('Date', date), (v) => {
      if (!v) return null;
      if (v < '2000-01-01') return 'La date doit être postérieure au 1er janvier 2000.';
      if (v > maintenant().slice(0, 10)) return 'La date ne peut pas être dans le futur.';
      return null;
    });
    const litres = champDecimal(f.litres);
    const cL = verifier(champ('Litres', litres), (v) => erreurLitres(v, { obligatoire: false }), { lire: () => litres.lire() });
    const total = champDecimal(f.montantCentimes === null ? null : f.montantCentimes / 100, { suffixe: '\u00a0€' });
    const cM = verifier(champ('Montant TTC', total), (v) => {
      if (v === null || Number.isNaN(v) || v <= 0) return MONTANT;
      if (Math.round(v * 100) > 99999999) return 'Le montant ne doit pas dépasser 999 999,99\u00a0€.';
      return null;
    }, { lire: () => total.lire() });
    lire = () => (toutValide([cD, cL, cM]) ? { genre, fournisseur: fournisseur.value.trim(), date: date.lire(), litres: Number.isNaN(litres.lire()) ? null : litres.lire(), montant: centimes(total.lire()), km: f.km } : null);
    if (!estPhoto(fichier)) remplir(gauche, recu(f, 'w-200 tf-v7'));
    let entete = h('span grn fw-650 fs-15', { role: 'status' }, 'Lue automatiquement');
    if (f.lectureLimitee) {
      barreLecture?.detacher?.();
      barreLecture = barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. La photo est gardée.' });
      entete = barreLecture;
    }
    remplir(droite, entete, genres(), cF, h('div gd gc-m3 gap-10', cD, cL, cM), h('div mut', 'Votre gestionnaire la vérifie, la photo est conservée.'), zone);
    remplir(pied, h('span f1'), bAnnuler(), h('button b k', { data: { principal: '1' }, onClick: (e) => { const v = lire(); if (v) occuper(e.currentTarget, async () => { try { await completer(f, v); fini(); } catch (err) { direErreur(zone, err, 'Impossible d’envoyer la facture. Réessayez.', { fournisseur: cF, date: cD, litres: cL, montant_centimes: cM }); } }); } }, 'Envoyer la facture'));
  }
  enLecture();
  const o = ouvrirVoile(h('section feuille w-860', teteFeuille('Envoyer une facture', c.nom, c.plaque()), h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-290-1fr gap-24', gauche, droite)), pied), { label: 'Envoyer une facture', focus: false, onFermer: () => { suivi.arreter(); barreLecture?.detacher?.(); } });
  const suivi = suivreLecture(fichier, lue, (err) => { o.fermer(); envoiRefuse(err, () => lireFacture(c, fichier)); });
}

/** Appareil photo dans la page (213). Sans accès à la caméra, le bouton ouvre l'appareil du téléphone. */
export function pagePhoto(page, p, suite, { lire = false } = {}) {
  page.classList.add('pf-page-pleine', 'pf-page-photo');
  const zone = h('div f1 r-30 bg-v18 rel fx ac jc ovh c-16171A mnh-300');
  const coins = [['x-26 y-26', 'border-4-0-0-4 r-14-0-0-0'], ['rt-26 y-26', 'border-4-4-0-0 r-0-14-0-0'], ['x-26 bt-26', 'border-0-0-4-4 r-0-0-0-14'], ['rt-26 bt-26', 'border-0-4-4-0 r-0-0-14-0']].map(([a, b]) => h(`i abs w-38 h-38 ${a} bd-solid-fff ${b}`));
  const barre = lire ? barrePhotos({ sombre: true, reserverHauteur: true }) : null;
  let flux = null;
  let video = null;
  let allume = false;
  const garder = (f) => { if (verifie(f)) { arreter(); suite(f); } };
  const arreter = () => { flux?.getTracks().forEach((t) => t.stop()); flux = null; barre?.detacher?.(); };
  p.signal.addEventListener('abort', arreter, { once: true });
  const flash = h('button abs rt-0 w-44 h-44 r-22 bg-w18 c-fff fx ac jc', { 'aria-label': 'Flash', 'aria-pressed': 'false', hidden: true, onClick: async () => {
    try { await flux.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: !allume }] }); allume = !allume; flash.setAttribute('aria-pressed', String(allume)); } catch { flash.hidden = true; }
  } }, ico('flash', 20, 2));
  const prendre = () => {
    if (!video?.videoWidth) { choisirFichier(garder, { photo: true }); return; }
    const c = document.createElement('canvas');
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    c.getContext('2d').drawImage(video, 0, 0);
    c.toBlob((b) => b && garder(new File([b], `facture-${maintenant().replace(/[ :]/g, '-')}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.9);
  };
  remplir(zone, coins);
  page.append(h('div fx ac jc rel h-44 fn', h('button glass abs x-0 h-44 r-22 p-0-17 fs-13 fw-600 c-fff bg-w18', { onClick: p.retour }, 'Annuler'), h('h1 fs-17 fw-650', 'Facture'), flash), zone,
    h('p tc fs-15 fw-500', 'Posez la facture à plat, bien éclairée'), barre,
    h('div fx ac jc gap-46', h('button w-50 h-50 r-16 bg-w18 c-fff fx ac jc', { 'aria-label': 'Choisir une photo', onClick: () => choisirFichier(garder) }, ico('envoyer-fichier', 22, 2)),
      h('button w-78 h-78 rond bg-fff sh-0-0-0-4-2A2D33-0-0-0-7-fff', { 'aria-label': 'Prendre la photo', onClick: prendre }), h('span w-50')));
  navigator.mediaDevices?.getUserMedia?.({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false }).then((s) => {
    flux = s;
    if (p.signal.aborted) { arreter(); return; }
    video = h('video viseur', { playsinline: true, 'aria-hidden': 'true' });
    video.muted = true;
    video.srcObject = s;
    zone.prepend(video);
    video.play().catch(() => {});
    flash.hidden = !s.getVideoTracks()[0]?.getCapabilities?.().torch;
  }).catch(() => { /* accès refusé : l'appareil du téléphone prend le relais */ });
}

function pageLecture(page, p, c, fichier) {
  page.classList.add('pf-page-pleine');
  const quitter = () => { suivi.annuler(); p.retour(); };
  const fini = () => { p.retour(); envoyee(c); };
  const haut = (titre, sous = null) => teteSaisie(titre, sous, quitter);
  let barreLecture = null;
  function enLecture() {
    barreLecture?.detacher?.();
    barreLecture = c.reglages?.lectureAuto !== false ? barrePhotos({ reserverHauteur: false }) : null;
    remplir(page, haut('Facture', 'Photo prise à l’instant'), h('div f1 r-26 bg-w6 fx ac jc ovh mnh-300', papier(fichier, null, 'w-220 tf-v7')),
      h('div wd r-26 bg-w95 fn p-16-18', { role: 'status' }, h('div fx ac gap-13 mw0', ico('chargement', 22, null, 'tourne'), h('div', h('b fw-650 db fs-16', 'Lecture de la facture…'), h('div mut fs-14', 'De quelques secondes à une minute.')))), barreLecture,
      h(`button cap ${GROS}`, { onClick: () => { suivi.arreter(); fini(); } }, 'Envoyer sans attendre'), sousLePied(`${c.prenom} vérifiera la lecture. En attendant, vous pourrez vérifier vous-même.`));
  }
  function lue(f) {
    window.scrollTo(0, 0);
    if (f.statut === 'illisible') {
      remplir(page, haut('Facture'), h('div h-300 r-26 bg-w6 ovh fx jc pt-24 fn', h('div fil-v2 op-0_85', papier(fichier, f, 'w-210 tf-v7'))),
        h('div wd r-26 bg-w95 fn p-17-18', h('b fw-650 fs-19 db mb-5', 'Facture illisible'), h('p c-3B3E45 lh-1_45', 'La photo est floue : le montant n’a pas pu être lu.')),
        h('div mta fx col gap-10', h(`button go ${GROS}`, { onClick: () => { const { pousser } = p; suivi.annuler({ remplacee: true }); p.retour(); pousser((q, x) => pagePhoto(q, x, (n) => { x.retour(); pousser((r, y) => pageLecture(r, y, c, n)); }, { lire: c.reglages?.lectureAuto !== false })); } }, 'Reprendre la photo'),
          h(`button cap ${GROS}`, { onClick: fini }, 'Envoyer quand même'), h('p fs-13 tc c-fff', `${c.prenom} saisira la dépense à partir de la photo.`)));
      return;
    }
    let genre = genreDe(f.categorie);
    let { fournisseur, date, montantCentimes, litres, km: compteur } = f;
    const estLimitee = Boolean(f.lectureLimitee);
    const lFournisseur = ligneM('mnh-46', 'Fournisseur', fournisseur ? enseigne(fournisseur) : '—', () => modifierTexte('Fournisseur', fournisseur, 120, (v) => { fournisseur = v || null; lFournisseur.definir(v ? enseigne(v) : '—'); majResume(); }));
    const lDate = ligneM('mnh-46', 'Date', date ? dateCourte(date) : '—', () => { const i = champDate(date, () => {}, { label: 'Date', max: maintenant().slice(0, 10), classes: 'h-50 r-16 fs-16' }); modifierLigne({ titre: 'Date', controle: i, lire: () => i.lire(), suite: (v) => { date = v || null; lDate.definir(v ? dateCourte(v) : '—'); majResume(); } }); });
    const lMontant = ligneM('mnh-46', 'Montant TTC', montantCentimes !== null && montantCentimes !== undefined ? montant(montantCentimes) : '—', () => { const i = champDecimal(montantCentimes === null || montantCentimes === undefined ? null : montantCentimes / 100, { suffixe: '\u00a0€', classes: 'h-50 r-16 fs-16' }); modifierLigne({ titre: 'Montant TTC', controle: i, lire: () => i.lire(), regle: (n) => (n === null || Number.isNaN(n) || n <= 0 ? MONTANT : null), suite: (v) => { montantCentimes = centimes(v); lMontant.definir(montant(montantCentimes)); majResume(); } }); });
    const lLitres = ligneM('mnh-46', 'Litres', litres ? litresTexte(litres) : '—', () => { const i = champDecimal(litres, { suffixe: '\u00a0L', classes: 'h-50 r-16 fs-16' }); modifierLigne({ titre: 'Litres', controle: i, lire: () => i.lire(), regle: (n) => (Number.isNaN(n) ? LITRES : null), suite: (v) => { litres = v; lLitres.definir(v ? litresTexte(v) : '—'); } }); });
    const lKm = ligneM('mnh-46', 'Compteur', compteur ? km(compteur) : '—', () => modifierCompteur(compteur ?? c.base.valeur, (v) => { compteur = v; lKm.definir(v === null ? '—' : km(v)); }));

    const grandMontant = h('div grand fs-36 fw-700 m-5-0-3', montantCentimes === null || montantCentimes === undefined ? '—' : montant(montantCentimes));
    const sousResume = h('div mut fs-14_5', [enseigne(fournisseur), date ? dateCourte(date) : null].filter(Boolean).join(' · ') || '\u00a0');
    const majResume = () => {
      grandMontant.textContent = montantCentimes === null || montantCentimes === undefined ? '—' : montant(montantCentimes);
      sousResume.textContent = [enseigne(fournisseur), date ? dateCourte(date) : null].filter(Boolean).join(' · ') || '\u00a0';
    };

    let blocHaut = h('div wd r-26 bg-w95 fn p-15-18', { role: 'status' }, h('span grn fw-650 fs-14', 'Lue automatiquement'), grandMontant, sousResume);
    if (estLimitee) {
      barreLecture?.detacher?.();
      barreLecture = barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. La photo est gardée.' });
      blocHaut = barreLecture;
    }

    const carteChamps = estLimitee
      ? carteM(ligneM('mnh-46', 'Véhicule', c.nom), hr(), lFournisseur, hr(), lDate, hr(), lMontant, hr(), lLitres, hr(), lKm)
      : carteM(ligneM('mnh-46', 'Véhicule', c.nom), hr(), lLitres, hr(), lKm);

    remplir(page, haut('Envoyer la facture'), h('div h-176 r-26 bg-w6 ovh fx jc as pt-20 fn', papier(fichier, f, 'w-200 tf-v7')),
      blocHaut,
      h('div fn', choix(GENRES, genre, (v) => { genre = v; }, { ...CHOIX_M(3), label: 'Type de dépense' })), carteChamps,
      h('div mta fx col gap-10', h(`button go ${GROS}`, { onClick: (e) => occuper(e.currentTarget, async () => { try { await completer(f, { genre, fournisseur, date, montant: montantCentimes, litres, km: compteur }); signaler('conducteur'); fini(); } catch (err) { toast('erreur', err?.message || 'Impossible d’envoyer la facture. Réessayez.'); } }) }, 'Envoyer la facture'),
        h('p fs-13 tc c-fff', 'Votre gestionnaire la vérifie, la photo est conservée.')));
  }
  enLecture();
  const suivi = suivreLecture(fichier, lue, (err) => { const { pousser } = p; p.retour(); envoiRefuse(err, () => pousser((q, x) => pageLecture(q, x, c, fichier))); });
  p.signal.addEventListener('abort', () => { suivi.arreter(); barreLecture?.detacher?.(); }, { once: true });
}

// ------------------------------------------------------------------ Anomalie (193, 194, 217, 218)

export async function signalerAnomalie(ctx) {
  const c = await preparer('autoriserAnomalie');
  if (!c) return;
  if (isMobileViewport()) ctx.pousser((page, p) => pageAnomalie(page, p, c)); else feuilleAnomalie(c);
}
const VIDE = 'Décrivez en 3 à 500 caractères.';
const regleAnomalie = (v) => { const l = Array.from(String(v ?? '').trim()).length; return l < 3 || l > 500 ? VIDE : null; };
const arrivee = (n) => (n ? `Votre signalement et ${n > 1 ? `ses ${n} photos` : 'sa photo'} sont arrivés.` : 'Votre signalement est arrivé.');
const resumeAnomalie = (p) => `${nomCategorieAnomalie(p.categorie)} · ${p.description.replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase())}`;
const compteurTexte = (n) => (n === null || n === undefined ? '—' : km(n));

function feuilleAnomalie(c) {
  let categorie = 'voyant';
  let gravite = 'oui';
  let gravitePhoto = null;
  let conseilPhoto = null;
  let conseilTexte = null;
  let photoLueFichier = null;
  let photoLueUrl = null;
  let etatLecture = 'aucune'; // aucune | lecture | lue | non_reconnue | indisponible | limite
  let catTouchee = false;
  let descTouchee = false;
  let gravTouchee = false;
  let graviteProposee = false;
  let timerTexte = 0;
  let champsOranges = new Set();
  const ctrl = creerControleLecture();

  const conseilActif = () => (photoLueFichier && conseilPhoto ? conseilPhoto : conseilTexte);
  const libererUrl = () => { if (photoLueUrl) { URL.revokeObjectURL(photoLueUrl); photoLueUrl = null; } };

  const calculerGraviteProposee = () => {
    if (gravTouchee) return;
    const code = conseilActif();
    const gPhoto = photoLueFichier && gravitePhoto && gravitePhoto !== 'oui' ? gravitePhoto : null;
    const gConseil = code && CONSEILS[code]?.gravite ? CONSEILS[code].gravite : null;
    const cible = gPhoto || gConseil;
    if (cible) {
      gravite = cible;
      graviteProposee = true;
      champsOranges.add('gravite');
    } else {
      gravite = 'oui';
      graviteProposee = false;
      champsOranges.delete('gravite');
    }
  };

  const texte = h('textarea h-70', { 'aria-label': 'Ce que vous constatez', maxlength: '500', data: { focus: '1' } });
  const cT = verifier(champ('Ce que vous constatez', texte), regleAnomalie);
  const photos = vignettes({ max: 5, taille: 'w-64 h-64', marge: 'gap-8' });
  const compteur = champNombre(c.base.valeur || null);
  const cK = verifier(champ('Compteur (km)', compteur), (v) => erreurKm(v, { obligatoire: false }), { lire: () => compteur.lire() });
  const catWrap = h('div');
  const gravWrap = h('div');
  const bandeZone = h('div');
  const barre = barrePhotos({ reserverHauteur: false });
  const colDroite = h('div', { hidden: true });
  const zoneLayout = h('div');
  const annonce = h('span', { role: 'status', class: 'pf-lecteur' });

  const peindreCats = () => {
    const seg = choix(CATEGORIES_ANOMALIE, categorie, (v) => {
      categorie = v;
      catTouchee = true;
      champsOranges.delete('categorie');
      leverAVerifier(seg);
      majBande();
    }, { label: 'Catégorie' });
    remplir(catWrap, seg);
    if (champsOranges.has('categorie')) marquerAVerifier(seg, catWrap);
  };
  const segGrav = choix(GRAVITES, gravite, (v) => {
    gravite = v;
    gravTouchee = true;
    graviteProposee = false;
    champsOranges.delete('gravite');
    leverAVerifier(segGrav);
    majBande();
  }, { colonnes: 'repeat(3, auto)', label: 'Pouvez-vous rouler\u00a0?' });
  remplir(gravWrap, segGrav);
  const peindreGrav = () => {
    segGrav.choisir(gravite);
    if (champsOranges.has('gravite')) marquerAVerifier(segGrav, gravWrap);
    else leverAVerifier(segGrav);
  };

  const majConseil = () => {
    const code = conseilActif();
    const bloc = blocConseils(code, {
      gestionnaire: c.gestionnaire,
      mobile: false,
      role: code && CONSEILS[code]?.niveau === 'rouge' ? 'alert' : 'status',
    });
    if (bloc) {
      remplir(colDroite, bloc);
      colDroite.hidden = false;
      zoneLayout.className = 'pf-an-grid-2';
      o?.noeud.classList.remove('pf-w-720');
      o?.noeud.classList.add('pf-w-980');
    } else {
      remplir(colDroite);
      colDroite.hidden = true;
      zoneLayout.className = '';
      o?.noeud.classList.remove('pf-w-980');
      o?.noeud.classList.add('pf-w-720');
    }
  };

  const majBande = () => {
    if (!photoLueFichier) {
      remplir(bandeZone, h('button bande', { onClick: () => choisirPhoto() },
        h('span vig vig-bleu', ico('appareil-photo', 23, 2)),
        h('span f1 mw0', h('b fw-650 db fs-14_5', 'Décrire avec une photo'), h('span mut db fs-12_5', 'Voyant, pneu ou choc')),
        h('span mut fx', ico('chevron-droite', 16, 2.2))));
      return;
    }
    const vig = h('span vig', photoLueUrl ? h('img', { src: photoLueUrl, alt: '' }) : ico('appareil-photo', 20, 2), etatLecture === 'lecture' ? h('span rayon') : null);
    let titre = 'Photo jointe';
    let sous = 'Elle part avec le signalement.';
    let action = h('button soft', { onClick: () => choisirPhoto() }, 'Reprendre');
    if (etatLecture === 'lecture') {
      titre = 'Lecture de la photo…';
      sous = 'La saisie reste possible.';
      action = h('button soft', { onClick: () => { ctrl.annuler(); etatLecture = 'non_reconnue'; majBande(); } }, 'Annuler');
    } else if (etatLecture === 'lue' && champsOranges.size > 0) {
      titre = 'Photo lue';
      sous = 'Vérifiez ce qui est en orange.';
    } else if (etatLecture === 'non_reconnue' || etatLecture === 'limite') {
      titre = 'Photo jointe';
      sous = 'Décrivez ce que vous constatez.';
    } else if (etatLecture === 'indisponible') {
      titre = 'Lecture indisponible';
      sous = 'Décrivez l’anomalie, la photo est gardée.';
    }
    remplir(bandeZone, h('div bande', { role: 'status' }, vig, h('span f1 mw0', h('b fw-650 db fs-14_5', titre), h('span mut db fs-12_5', sous)), action));
  };

  const appliquerDetectionTexte = () => {
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreGrav();
    majConseil();
  };

  texte.addEventListener('focus', () => {
    if (champsOranges.delete('description')) {
      leverAVerifier(texte);
      majBande();
    }
  });
  texte.addEventListener('input', () => {
    descTouchee = true;
    if (champsOranges.delete('description')) {
      leverAVerifier(texte);
      majBande();
    }
    clearTimeout(timerTexte);
    timerTexte = setTimeout(appliquerDetectionTexte, 600);
  });
  texte.addEventListener('blur', () => {
    clearTimeout(timerTexte);
    appliquerDetectionTexte();
  });

  const viderChampsOranges = () => {
    if (champsOranges.has('categorie') && !catTouchee) categorie = 'voyant';
    if (champsOranges.has('description') && !descTouchee) texte.value = '';
    champsOranges.delete('categorie');
    champsOranges.delete('description');
    leverAVerifier(texte);
    peindreCats();
  };

  const traiterPhoto = async (f) => {
    if (photos.fichiers.length >= 5 && !photoLueFichier) {
      toast('info', '5 photos au plus.');
      return;
    }
    ctrl.annuler();
    viderChampsOranges();
    libererUrl();
    if (photoLueFichier) {
      const idx = photos.fichiers.indexOf(photoLueFichier);
      if (idx >= 0) photos.fichiers[idx] = f;
      else photos.fichiers.unshift(f);
    } else {
      photos.fichiers.unshift(f);
    }
    photoLueFichier = f;
    photoLueUrl = URL.createObjectURL(f);
    conseilPhoto = null;
    gravitePhoto = null;
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreGrav();
    photos.peindre?.();
    if (limitePhotosAtteinte()) {
      etatLecture = 'limite';
      majBande();
      majConseil();
      return;
    }
    etatLecture = 'lecture';
    majBande();
    majConseil();
    const { id, signal } = ctrl.demarrer();
    let res;
    try {
      res = await lirePhoto('anomalies.lire_photo', 'photo', f, { signal });
    } catch (err) {
      if (!ctrl.estActuelle(id)) return;
      ctrl.terminer(id);
      etatLecture = 'indisponible';
      toast('erreur', err?.message || 'Connectez-vous pour continuer.');
      conseilTexte = conseilSelonTexte(texte.value);
      calculerGraviteProposee();
      peindreGrav();
      majBande();
      majConseil();
      return;
    }
    if (!ctrl.estActuelle(id) || res.etat === 'annule') return;
    ctrl.terminer(id);
    if (res.etat === 'lue') {
      etatLecture = 'lue';
      conseilPhoto = res.conseil || null;
      gravitePhoto = res.gravite && res.gravite !== 'oui' ? res.gravite : null;
      if (res.categorie && !catTouchee) {
        categorie = res.categorie;
        champsOranges.add('categorie');
      }
      if (res.description && !descTouchee) {
        texte.value = res.description;
        champsOranges.add('description');
        marquerAVerifier(texte, cT);
      }
      annonce.textContent = 'Photo lue. Vérifiez ce qui est en orange.';
    } else if (res.etat === 'limite') {
      etatLecture = 'limite';
      annonce.textContent = 'Limite de photos atteinte.';
    } else if (res.etat === 'non_reconnue') {
      etatLecture = 'non_reconnue';
      annonce.textContent = 'Photo jointe. Décrivez ce que vous constatez.';
    } else {
      etatLecture = 'indisponible';
      annonce.textContent = 'Lecture indisponible. Décrivez l’anomalie.';
    }
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreCats();
    peindreGrav();
    majBande();
    majConseil();
  };

  const choisirPhoto = () => choisirPhotoVehicule(traiterPhoto, { mobile: false });

  const mo = new MutationObserver(() => {
    if (photoLueFichier && !photos.fichiers.includes(photoLueFichier)) {
      ctrl.annuler();
      libererUrl();
      photoLueFichier = null;
      conseilPhoto = null;
      gravitePhoto = null;
      etatLecture = 'aucune';
      viderChampsOranges();
      conseilTexte = conseilSelonTexte(texte.value);
      calculerGraviteProposee();
      peindreGrav();
      majBande();
      majConseil();
    }
  });
  mo.observe(photos, { childList: true, subtree: true });

  peindreCats();
  peindreGrav();
  majBande();

  const colGauche = h('div fx col gap-16 mw0',
    bandeZone,
    barre,
    h('div fl', 'Catégorie', catWrap),
    cT,
    h('div gd gc-m2 gap-18', h('div', h('div fl mb-7', 'Photos (jusqu’à 5)'), photos), h('div fl', 'Pouvez-vous rouler\u00a0?', gravWrap)),
    cK,
    h('div mut', `${c.gestionnaire ? `${c.prenom}, votre gestionnaire,` : c.prenom} reçoit le message tout de suite.`),
    annonce);

  remplir(zoneLayout, colGauche, colDroite);

  const o = feuille({
    titre: 'Signaler une anomalie',
    sous: c.nom,
    droite: c.plaque(),
    largeur: 'w-720',
    action: 'Envoyer à mon gestionnaire',
    focus: true,
    objet: 'ce signalement',
    modifie: () => texte.value.trim() !== '' || photos.fichiers.length > 0,
    onFermer: () => { ctrl.annuler(); mo.disconnect(); libererUrl(); barre.detacher?.(); clearTimeout(timerTexte); },
    defaut: 'Impossible d’envoyer le signalement.',
    champs: { description: cT, compteur: cK },
    corps: [zoneLayout],
    enregistrer: {
      lire: () => {
        if (!toutValide([cT, cK])) return null;
        clearTimeout(timerTexte);
        conseilTexte = conseilSelonTexte(texte.value);
        calculerGraviteProposee();
        peindreGrav();
        majConseil();
        if (etatLecture === 'lecture') {
          ctrl.annuler();
          etatLecture = 'non_reconnue';
          majBande();
        }
        return { categorie, gravite, description: texte.value.trim(), compteur: compteur.lire(), conseil_code: conseilActif() || null };
      },
      envoyer: async (p) => { p.reponse = await envoyerAnomalie({ categorie: p.categorie, gravite: p.gravite, description: p.description, compteur: p.compteur, conseil_code: p.conseil_code }, photos.fichiers); },
      apres: (p) => {
        ctrl.annuler(); mo.disconnect(); libererUrl(); barre.detacher?.(); clearTimeout(timerTexte);
        if (p.reponse.attente) toast('info', HORS_LIGNE, 'L’anomalie partira au retour du réseau.');
        else anomalieEnvoyee(c, p, photos.fichiers.length);
      },
    },
  });
}
function alerteEnvoi(c, texte, ...e) {
  ouvrirVoile(h('section al w-460', app('a-cou w-60 h-60 r-18', 'ico-valide'), h('h2 m-18-0-8 fs-21', `${c.prenom} est au courant`), h('p mb-8', texte), e, h('div gd gc-x1 gap-10 mt-16', h('button b k', { data: { fermer: '1', focus: '1', principal: '1' } }, 'Revenir à l’accueil'))), { role: 'alertdialog' });
}
const anomalieEnvoyee = (c, p, n) => {
  const fiche = lignesFiche([['Anomalie', resumeAnomalie(p)], ['Véhicule', c.nom], ['Compteur', compteurTexte(p.compteur)]]);
  fiche.classList.add('pf-mt-12');
  const bloc = p.conseil_code ? blocConseils(p.conseil_code, { gestionnaire: c.gestionnaire, mobile: false }) : null;
  const noteConseils = p.conseil_code ? ' Les conseils restent dans « Mon historique ».' : '';
  alerteEnvoi(c, `${arrivee(n)} Sa réponse s’affichera dans « Mon historique ».${noteConseils}`, bloc || (p.gravite === 'non' ? encadre('k-r', 'attention', h('b fw-650 db', 'Vous ne pouvez pas rouler'), `Laissez le véhicule à l’arrêt. ${c.prenom} a aussi reçu un e-mail.`) : null), fiche);
};
/** Page de confirmation du téléphone (218, 221, 324). */
function pageEnvoyee(page, p, c, texte, encart, lignes) {
  page.classList.add('pf-page-pleine');
  page.append(h('div f1 fx col jc gap-14', h('div wd r-26 bg-w95 fn p-14-18', h('div fx col ac tc p-14-4-8', app('a-cou w-72 h-72 r-22', 'ico-valide'), h('h1 fs-25 fw-700 ls-n0_03em m-16-0-7', `${c.prenom} est au courant`), h('p c-3B3E45 lh-1_45', texte))),
    encart, carteM(lignes.map(([l, v], i) => [i ? hr() : null, ligneM('mnh-46', l, v)]))), h(`button go ${GROS}`, { onClick: () => p.aller('accueil') }, 'Revenir à l’accueil'));
}

function pageAnomalie(page, p, c) {
  page.classList.add('pf-page-pleine');
  let categorie = 'voyant';
  let gravite = 'oui';
  let gravitePhoto = null;
  let compteur = c.base.valeur || null;
  let photoLueFichier = null;
  let photoLueUrl = null;
  let etatLecture = 'aucune';
  let conseilPhoto = null;
  let conseilTexte = null;
  let catTouchee = false;
  let descTouchee = false;
  let gravTouchee = false;
  let graviteProposee = false;
  let timerTexte = 0;
  const champsOranges = new Set();
  const ctrl = creerControleLecture();

  const conseilActif = () => (photoLueFichier && conseilPhoto ? conseilPhoto : conseilTexte);
  const libererUrl = () => { if (photoLueUrl) { URL.revokeObjectURL(photoLueUrl); photoLueUrl = null; } };

  const calculerGraviteProposee = () => {
    if (gravTouchee) return;
    const code = conseilActif();
    const gPhoto = photoLueFichier && gravitePhoto && gravitePhoto !== 'oui' ? gravitePhoto : null;
    const gConseil = code && CONSEILS[code]?.gravite ? CONSEILS[code].gravite : null;
    const cible = gPhoto || gConseil;
    if (cible) {
      gravite = cible;
      graviteProposee = true;
      champsOranges.add('gravite');
    } else {
      gravite = 'oui';
      graviteProposee = false;
      champsOranges.delete('gravite');
    }
  };

  const bandeZone = h('div fn');
  const barre = barrePhotos({ reserverHauteur: true });
  const blocConseilPhoto = h('div fn', { hidden: true });
  const blocConseilTexte = h('div fn', { hidden: true });
  const annonce = h('span', { role: 'status', class: 'pf-lecteur' });

  const texte = h('textarea h-74 b0 p-12-0 bgn sh-none fs-16 w100 resize-none', { 'aria-label': 'Ce que vous constatez', placeholder: 'Ce que vous constatez', maxlength: '500' });
  const msgDesc = h('span red fs-12_5 fw-500 db pb-8', { role: 'alert', hidden: true });
  const msgDescW = h('span an-w-txt', { hidden: true }, 'À vérifier');
  const carteDesc = carteM(texte, msgDescW, msgDesc);
  const setDescErr = (m) => { msgDesc.textContent = m || ''; msgDesc.hidden = !m; carteDesc.classList.toggle('pf-e-zone', Boolean(m)); };

  const photos = vignettes({ max: 5, taille: 'w-76 h-76', marge: 'gap-10' });
  const cats = h('div gd gc-m3 gap-9', { role: 'group', 'aria-label': 'Catégorie' });
  const gravWrap = h('div fn');

  const peindreCats = () => {
    cats.classList.toggle('pf-an-cats-w', champsOranges.has('categorie'));
    cats.replaceChildren(...CATEGORIES_ANOMALIE.map(([v, l]) => h(`button h-44 r-22 fw-600 fs-14_5 ${v === categorie ? 'bg-16171A c-fff' : 'bg-w93'}`, {
      'aria-pressed': String(v === categorie),
      onClick: () => {
        categorie = v;
        catTouchee = true;
        champsOranges.delete('categorie');
        peindreCats();
        majBande();
        cats.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      },
    }, l)));
  };

  const segGrav = choix(GRAVITES, gravite, (v) => {
    gravite = v;
    gravTouchee = true;
    graviteProposee = false;
    champsOranges.delete('gravite');
    segGrav.classList.remove('pf-an-desc-w');
    majBande();
  }, { ...CHOIX_M(3), label: 'Pouvez-vous rouler\u00a0?' });
  remplir(gravWrap, segGrav);
  const peindreGrav = () => {
    segGrav.choisir(gravite);
    segGrav.classList.toggle('pf-an-desc-w', champsOranges.has('gravite'));
  };

  const majConseils = () => {
    const codePhoto = photoLueFichier ? conseilPhoto : null;
    const codeTexte = !codePhoto ? conseilTexte : null;

    if (codePhoto) {
      remplir(blocConseilPhoto, blocConseils(codePhoto, {
        gestionnaire: c.gestionnaire,
        mobile: true,
        role: CONSEILS[codePhoto]?.niveau === 'rouge' ? 'alert' : 'status',
      }));
      blocConseilPhoto.hidden = false;
      remplir(blocConseilTexte);
      blocConseilTexte.hidden = true;
      // Sécurité d'abord : avec un conseil affiché, la barre passe sous le bloc de conseils.
      blocConseilPhoto.after(barre);
    } else if (codeTexte) {
      remplir(blocConseilPhoto);
      blocConseilPhoto.hidden = true;
      remplir(blocConseilTexte, blocConseils(codeTexte, {
        gestionnaire: c.gestionnaire,
        mobile: true,
        role: CONSEILS[codeTexte]?.niveau === 'rouge' ? 'alert' : 'status',
      }));
      blocConseilTexte.hidden = false;
      blocConseilTexte.after(barre);
    } else {
      remplir(blocConseilPhoto);
      blocConseilPhoto.hidden = true;
      remplir(blocConseilTexte);
      blocConseilTexte.hidden = true;
      bandeZone.after(barre);
    }
  };

  const majBande = () => {
    if (!photoLueFichier) {
      remplir(bandeZone, h('button bande', { onClick: () => ouvrirAppareil() },
        h('span vig vig-bleu', ico('appareil-photo', 23, 2)),
        h('span f1 mw0', h('b fw-650 db fs-15', 'Décrire avec une photo'), h('span mut db fs-13', 'Voyant, pneu ou choc')),
        h('span mut fx', ico('chevron-droite', 17, 2.2))));
      return;
    }
    const vig = h('span vig', photoLueUrl ? h('img', { src: photoLueUrl, alt: '' }) : ico('appareil-photo', 20, 2), etatLecture === 'lecture' ? h('span rayon') : null);
    let titre = 'Photo jointe';
    let sous = 'Elle part avec le signalement.';
    let btn = h('button soft h-44 r-22 fs-14 p-0-15', { onClick: () => ouvrirAppareil() }, 'Reprendre');
    if (etatLecture === 'lecture') {
      titre = 'Lecture de la photo…';
      sous = 'La saisie reste possible.';
      btn = h('button soft h-44 r-22 fs-14 p-0-15', { onClick: () => { ctrl.annuler(); etatLecture = 'non_reconnue'; majBande(); } }, 'Annuler');
    } else if (etatLecture === 'lue' && champsOranges.size > 0) {
      titre = 'Photo lue';
      sous = 'Vérifiez ce qui est en orange.';
    } else if (etatLecture === 'non_reconnue' || etatLecture === 'limite') {
      titre = 'Photo jointe';
      sous = 'Décrivez ce que vous constatez.';
    } else if (etatLecture === 'indisponible') {
      titre = 'Lecture indisponible';
      sous = 'Décrivez l’anomalie, la photo est gardée.';
    }
    remplir(bandeZone, h('div bande', { role: 'status' }, vig, h('span f1 mw0', h('b fw-650 db fs-15', titre), h('span mut db fs-13', sous)), btn));
  };

  const viderChampsOranges = () => {
    if (champsOranges.has('categorie') && !catTouchee) categorie = 'voyant';
    if (champsOranges.has('description') && !descTouchee) texte.value = '';
    champsOranges.delete('categorie');
    champsOranges.delete('description');
    carteDesc.classList.remove('pf-an-desc-w');
    msgDescW.hidden = true;
    peindreCats();
  };

  const appliquerDetectionTexte = () => {
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreGrav();
    majConseils();
  };

  texte.addEventListener('focus', () => {
    if (champsOranges.delete('description')) {
      carteDesc.classList.remove('pf-an-desc-w');
      msgDescW.hidden = true;
      majBande();
    }
  });
  texte.addEventListener('blur', () => {
    if (texte.value.trim() !== '') setDescErr(regleAnomalie(texte.value));
    clearTimeout(timerTexte);
    appliquerDetectionTexte();
  });
  texte.addEventListener('input', () => {
    descTouchee = true;
    if (champsOranges.delete('description')) {
      carteDesc.classList.remove('pf-an-desc-w');
      msgDescW.hidden = true;
      majBande();
    }
    if (!msgDesc.hidden) setDescErr(regleAnomalie(texte.value));
    clearTimeout(timerTexte);
    timerTexte = setTimeout(appliquerDetectionTexte, 600);
  });

  const recevoirPhoto = async (fichier) => {
    if (photos.fichiers.length >= 5 && !photoLueFichier) {
      toast('info', '5 photos au plus.');
      return;
    }
    ctrl.annuler();
    viderChampsOranges();
    libererUrl();
    if (photoLueFichier) {
      const idx = photos.fichiers.indexOf(photoLueFichier);
      if (idx >= 0) photos.fichiers[idx] = fichier;
      else photos.fichiers.unshift(fichier);
    } else {
      photos.fichiers.unshift(fichier);
    }
    photoLueFichier = fichier;
    photoLueUrl = URL.createObjectURL(fichier);
    conseilPhoto = null;
    gravitePhoto = null;
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreGrav();
    // Rafraîchit la vignette de première photo.
    photos.peindre?.();
    if (limitePhotosAtteinte()) {
      etatLecture = 'limite';
      majBande();
      majConseils();
      return;
    }
    etatLecture = 'lecture';
    majBande();
    majConseils();
    const { id, signal } = ctrl.demarrer();
    let res;
    try {
      res = await lirePhoto('anomalies.lire_photo', 'photo', fichier, { signal });
    } catch (err) {
      if (!ctrl.estActuelle(id)) return;
      ctrl.terminer(id);
      etatLecture = 'indisponible';
      toast('erreur', err?.message || 'Connectez-vous pour continuer.');
      conseilTexte = conseilSelonTexte(texte.value);
      calculerGraviteProposee();
      peindreGrav();
      majBande();
      majConseils();
      return;
    }
    if (!ctrl.estActuelle(id) || res.etat === 'annule') return;
    ctrl.terminer(id);
    if (res.etat === 'lue') {
      etatLecture = 'lue';
      conseilPhoto = res.conseil || null;
      gravitePhoto = res.gravite && res.gravite !== 'oui' ? res.gravite : null;
      if (res.categorie && !catTouchee) {
        categorie = res.categorie;
        champsOranges.add('categorie');
      }
      if (res.description && !descTouchee) {
        texte.value = res.description;
        champsOranges.add('description');
        carteDesc.classList.add('pf-an-desc-w');
        msgDescW.hidden = false;
      }
      annonce.textContent = 'Photo lue. Vérifiez ce qui est en orange.';
    } else if (res.etat === 'limite') {
      etatLecture = 'limite';
      annonce.textContent = 'Limite de photos atteinte.';
    } else if (res.etat === 'non_reconnue') {
      etatLecture = 'non_reconnue';
      annonce.textContent = 'Photo jointe. Décrivez ce que vous constatez.';
    } else {
      etatLecture = 'indisponible';
      annonce.textContent = 'Lecture indisponible. Décrivez l’anomalie.';
    }
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreCats();
    peindreGrav();
    majBande();
    majConseils();
  };

  const ouvrirAppareil = () => ouvrirCamera({
    titre: 'Anomalie',
    consigne: 'Montrez le voyant, le pneu ou le choc',
    repere: null,
    onPhoto: (f) => recevoirPhoto(f),
  });

  const mo = new MutationObserver(() => {
    if (photoLueFichier && !photos.fichiers.includes(photoLueFichier)) {
      ctrl.annuler();
      libererUrl();
      photoLueFichier = null;
      conseilPhoto = null;
      gravitePhoto = null;
      etatLecture = 'aucune';
      viderChampsOranges();
      conseilTexte = conseilSelonTexte(texte.value);
      calculerGraviteProposee();
      peindreGrav();
      majBande();
      majConseils();
    }
  });
  mo.observe(photos, { childList: true, subtree: true });

  peindreCats();
  peindreGrav();
  majBande();

  const lKm = ligneM('mnh-46', 'Compteur', compteurTexte(compteur), () => modifierCompteur(compteur, (v) => { compteur = v; lKm.definir(compteurTexte(v)); }, (v) => erreurKm(v, { obligatoire: false })));
  const envoyer = (e) => occuper(e.currentTarget, async () => {
    const err = regleAnomalie(texte.value);
    setDescErr(err);
    if (err) { toast('erreur', err); texte.focus(); return; }
    clearTimeout(timerTexte);
    conseilTexte = conseilSelonTexte(texte.value);
    calculerGraviteProposee();
    peindreGrav();
    majConseils();
    if (etatLecture === 'lecture') {
      ctrl.annuler();
      etatLecture = 'non_reconnue';
      majBande();
    }
    const code = conseilActif() || null;
    const d = { categorie, gravite, description: texte.value.trim(), compteur, conseil_code: code };
    try {
      const r = await envoyerAnomalie(d, photos.fichiers);
      const { pousser } = p;
      p.retour();
      if (r.attente) {
        if (code && CONSEILS[code]?.niveau === 'rouge') {
          pousser((q, x) => pageEnvoyee(q, x, c, 'Votre signalement partira au retour du réseau.',
            blocConseils(code, { gestionnaire: c.gestionnaire, mobile: true, role: 'alert' }),
            [['Anomalie', resumeAnomalie(d)], ['Véhicule', c.nom], ['Compteur', compteurTexte(compteur)]]));
        } else {
          toast('info', HORS_LIGNE, 'L’anomalie partira au retour du réseau.');
        }
        return;
      }
      const encart = code
        ? blocConseils(code, { gestionnaire: c.gestionnaire, mobile: true })
        : (gravite === 'non' ? h('div r-24 bg-FCE9EA p-15-18', h('b fw-650 db fs-16 c-A80F1C', 'Vous ne pouvez pas rouler'), `Laissez le véhicule à l’arrêt. ${c.prenom} a aussi reçu un e-mail.`) : null);
      const noteConseils = code ? ' Les conseils restent dans « Mon historique ».' : '';
      pousser((q, x) => pageEnvoyee(q, x, c, `${arrivee(photos.fichiers.length)} Sa réponse s’affichera dans « Mon historique ».${noteConseils}`,
        encart, [['Anomalie', resumeAnomalie(d)], ['Véhicule', c.nom], ['Compteur', compteurTexte(compteur)]]));
    } catch (err2) {
      const m = err2?.message || 'Impossible d’envoyer le signalement.';
      if (err2?.details?.champ === 'description') { setDescErr(m); texte.focus(); }
      toast('erreur', m);
    }
  });
  page.append(
    teteSaisie('Signaler une anomalie', null, p.retour, { classes: 'je pr-10' }),
    bandeZone,
    blocConseilPhoto,
    barre,
    annonce,
    cats,
    carteDesc,
    blocConseilTexte,
    photos,
    h('div', h('h2 fs-15 fw-650 p-0-6-8 c-10233F', 'Pouvez-vous rouler\u00a0?'), gravWrap),
    carteM(ligneM('mnh-46', 'Véhicule', c.nom), hr(), lKm),
    h('div mta fx col gap-10', h(`button go ${GROS}`, { onClick: envoyer }, 'Envoyer à mon gestionnaire'), h('p fs-13 tc c-fff', `${c.gestionnaire ? `${c.prenom}, votre gestionnaire,` : c.prenom} reçoit le message tout de suite.`))
  );
  p.signal.addEventListener('abort', () => { ctrl.annuler(); mo.disconnect(); libererUrl(); barre.detacher?.(); clearTimeout(timerTexte); }, { once: true });
}

// ------------------------------------------------------------------ Sinistre (195 à 197, 219 à 221)

export async function declarerSinistre(ctx) {
  const c = await preparer(null);
  if (!c) return;
  if (isMobileViewport()) ctx.pousser((page, p) => pageSinistre(page, p, c)); else feuilleSinistre(c);
}
const SECOURS = ['112', '15', '17'];
const CONSEIL = 'En cas de blessé, appelez les secours avant tout. Mettez votre gilet et le triangle.';
const pieceTexte = (prenom, n, constat) => {
  const l = ['Votre déclaration', n ? pluriel(n, 'photo') : null, constat ? 'le constat' : null].filter(Boolean);
  return `${l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)} sont arrivés` : `${l[0]} est arrivée`}. ${prenom} s’occupe de l’assureur.`;
};
const sinistreHorsLigne = () => toast('info', 'Déclaration enregistrée hors ligne', 'Elle partira automatiquement dès que le réseau reviendra.');
const donneesSinistre = (c, type, le, x) => ({ type, titre: titreSinistre(type), date_sinistre: le, lieu: x.lieu, autre_vehicule: x.autre === 'oui' ? '1' : '0', blesses: x.blesses === 'oui' ? '1' : '0', description: x.description, compteur: c.base.valeur || null });
const OUI_NON = [['oui', 'Oui'], ['non', 'Non']];

function feuilleSinistre(c) {
  const o = ouvrirVoile(h('section feuille w-700', teteFeuille('Déclarer un sinistre', c.nom, c.plaque()), h('div p-18-28-22 fx col gap-16 corps',
    h('div r-18 bg-FCE9EA p-15-18 fx ac gap-16', h('div f1', h('b fw-650 db fs-15_5 c-A80F1C', 'Tout le monde va bien\u00a0?'), CONSEIL), h('div fx ac gap-8 mw0', SECOURS.map((n) => h('a b d h-40 r-20 p-0-18', { href: `tel:${n}` }, n)))),
    h('div', h('div fl mb-9', 'Que s’est-il passé\u00a0?'), h('div gd gc-m2 gap-10', TYPES_SINISTRE.map(([t, titre, sous], i) => h('button bg-fff sh-carte r-18 p-14-16 tl fx ac gap-13', { data: i ? {} : { focus: '1' }, onClick: () => { o.fermer(); detailsSinistre(c, t); } }, h('span f1', h('b fw-650 db fs-14_5', titre), h('div mut', sous)), ico('chevron-droite', 14, 2.4)))))),
  piedFeuille(h('span f1'), annuler())));
}
function detailsSinistre(c, type) {
  const le = maintenant();
  const x = { autre: type === 'accrochage' ? 'oui' : 'non', blesses: 'non' };
  const photos = vignettes({ max: 10, taille: 'w-64 h-64', marge: 'gap-8' });
  const constat = pieces({ texte: 'Recto et verso', max: 2 });
  const lieu = h('input', { maxlength: '180', autocomplete: 'off', data: { focus: '1' } });
  const texte = h('textarea h-70', { 'aria-label': 'Description', maxlength: '1000' });
  const o = feuille({
    titre: titreSinistre(type), sous: `Aujourd’hui · ${le.slice(11)} · ${c.nom}`, droite: c.plaque(), largeur: 'w-720', action: `Envoyer à ${c.prenom}`, focus: true, objet: 'cette déclaration', plusTard: 'Retour',
    modifie: () => lieu.value.trim() !== '' || texte.value.trim() !== '' || photos.fichiers.length > 0 || constat.fichiers.length > 0, defaut: 'Impossible d’envoyer la déclaration.',
    corps: [h('div gd gc-m2 gap-18', h('div', h('div fl mb-7', 'Photos (jusqu’à 10)'), photos), h('div fl', 'Constat amiable ', constat)), champ('Lieu', lieu),
      h('div gd gc-m2 gap-12', h('div fl', 'Autre véhicule', choix(OUI_NON, x.autre, (v) => { x.autre = v; }, { colonnes: 'repeat(2, auto)', label: 'Autre véhicule' })), h('div fl', 'Blessés', choix(OUI_NON, x.blesses, (v) => { x.blesses = v; }, { colonnes: 'repeat(2, auto)', label: 'Blessés' }))), champ('Description', texte)],
    enregistrer: {
      envoyer: async (p) => { p.r = await envoyerSinistre(donneesSinistre(c, type, le, { ...x, lieu: lieu.value.trim(), description: texte.value.trim() }), photos.fichiers, constat.fichiers); },
      apres: (p) => {
        if (p.r.attente) { sinistreHorsLigne(); return; }
        const n = constat.fichiers.length;
        alerteEnvoi(c, pieceTexte(c.prenom, photos.fichiers.length, n), n ? encadre('k-b', 'info', h('b fw-650 db', 'Gardez le constat original'), `Remettez-le à ${c.prenom} dès que possible.`) : null);
      },
    },
  });
  // « Retour » revient au choix du type, après confirmation si une saisie a commencé.
  [...o.noeud.querySelectorAll('[data-fermer]')].at(-1)?.addEventListener('click', () => { const revenir = () => (o.voile.isConnected && !o.voile.style.pointerEvents ? null : feuilleSinistre(c)); setTimeout(revenir, 0); });
}

function pageSinistre(page, p, c) {
  page.classList.add('pf-page-pleine');
  page.append(teteRetour('Déclarer un sinistre', `${c.nom} · ${c.vehicule.plaque}`, p.retour),
    h('div r-26 bg-C31522 c-fff p-18 fn', h('h2 fs-21 fw-700 ls-n0_025em mb-5', 'Tout le monde va bien\u00a0?'), h('p lh-1_4', CONSEIL), h('div gd gc-x3 gap-9 mt-14', SECOURS.map((n) => h('a h-48 r-24 bg-fff c-A80F1C fw-700 fs-18 fx ac jc', { href: `tel:${n}` }, n)))),
    h('div fn', h('h2 fs-15 fw-650 p-0-6-7 c-10233F', 'Que s’est-il passé\u00a0?'), carteM(TYPES_SINISTRE.map(([t, titre, sous], i) => [i ? hr() : null, h('button w100 tl fx ac gap-10 mnh-60', { onClick: () => p.pousser((q, x) => pageDetails(q, x, c, t)) }, h('div f1', h('b fw-650 db fs-15_5', titre), t === 'vandalisme' ? null : h('div mut fs-13_5', sous)), ico('chevron-droite', 14, 2.4))]))));
}
const teteRetour = (titre, sous, retour) => h('div fx ac rel jc mnh-44 fn', h('div abs x-0 y-0', boutonRond('chevron-gauche', 'Retour', retour)), h('div tc', h('h1 fs-17 fw-650', titre), h('div mut fs-12_5', sous)));

function pageDetails(page, p, c, type) {
  page.classList.add('pf-page-pleine');
  const le = maintenant();
  const x = { autre: type === 'accrochage' ? 'oui' : 'non', blesses: 'non', lieu: '' };
  const oui = (v) => (v === 'oui' ? 'Oui' : 'Non');
  let constat = [];
  const photos = vignettes({ max: 10, taille: 'w-80 h-80', marge: 'gap-10' });
  const texte = h('textarea h-92 b0 p-12-0 bgn sh-none fs-16 w100 resize-none', { 'aria-label': 'Description', placeholder: 'Description', maxlength: '1000' });
  const lLieu = ligneM('mnh-50', 'Lieu', '—', () => modifierTexte('Lieu', x.lieu, 180, (v) => { x.lieu = v; lLieu.definir(v || '—'); }));
  const lOui = (libelle, cle) => { const l = ligneM('mnh-50', libelle, oui(x[cle]), () => { x[cle] = x[cle] === 'oui' ? 'non' : 'oui'; l.definir(oui(x[cle])); }); return l; };
  const sousConstat = h('span mut', 'recto et verso');
  const majConstat = () => { sousConstat.textContent = constat.length ? pluriel(constat.length, 'photo') : 'recto et verso'; };
  const prendre = () => choisirFichier((f) => { if (verifie(f)) { constat = [...constat, f].slice(-2); majConstat(); } }, { photo: true });
  const bConstat = h('button wd r-26 p-13-18 flexdi-row ac gap-13 bg-w95 fn tl', { onClick: () => (constat.length ? ouvrirActions('Constat', [constat.length < 2 ? { icone: 'appareil-photo', label: 'Ajouter une photo', action: prendre } : null, { icone: 'croix', label: 'Retirer', danger: true, action: () => { constat = []; majConstat(); } }]) : prendre()) },
    h('span blu fx', ico('appareil-photo', 24, 2)), h('span f1', h('b fw-650 db fs-15_5', 'Photographier le constat'), sousConstat), ico('chevron-droite', 14, 2.4));
  const envoyer = (e) => occuper(e.currentTarget, async () => {
    try {
      const r = await envoyerSinistre(donneesSinistre(c, type, le, { ...x, description: texte.value.trim() }), photos.fichiers, constat);
      const { pousser } = p;
      if (r.attente) { p.aller('accueil'); sinistreHorsLigne(); return; }
      p.retour();
      pousser((q, y) => pageEnvoyee(q, y, c, pieceTexte(c.prenom, photos.fichiers.length, constat.length), constat.length ? h('div r-24 bg-E5EFFD p-15-18', h('b fw-650 db fs-16 c-0A4DB0', 'Gardez le constat original'), `Remettez-le à ${c.prenom} dès que possible.`) : null,
        [['Sinistre', titreSinistre(type)], ['Véhicule', c.nom], ['Compteur', compteurTexte(c.base.valeur || null)]]));
    } catch (err) { toast('erreur', err?.message || 'Impossible d’envoyer la déclaration.'); }
  });
  page.append(teteRetour(titreSinistre(type), `Aujourd’hui · ${le.slice(11)}`, p.retour), h('div fn', h('h2 fs-15 fw-650 p-0-6-8 c-10233F', 'Photos'), photos),
    carteM(lLieu, hr(), lOui('Autre véhicule', 'autre'), hr(), lOui('Blessés', 'blesses')), bConstat, carteM(texte), h('div mta', h(`button go ${GROS}`, { onClick: envoyer }, `Envoyer à ${c.prenom}`)));
}
