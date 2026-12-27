// Documents d'un véhicule ou d'un conducteur : ajout (048 à 050, 061, 062), aperçu (051, 063) et liste du téléphone (060).
import { ApiError, chargerImageApi, deleteDocument, documentDownloadUrl, getCsrf, telechargerApi } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { signaler } from '../donnees.js';
import { FEUILLE_M, GROS, TYPES_DOCUMENT, annuler, badgeFichier, cartePage, chevron, lignePage, piedFeuille, poidsFichier, teteFeuille, teteFeuilleM, tetePage } from '../fiches.js';
import { creerControleLecture, leverAVerifier, lire as lirePhoto, marquerAVerifier } from '../lecture-photo.js';
import { ouvrirCamera } from '../photo-vehicule.js';
import { barrePhotos, limitePhotosAtteinte } from '../photos-jour.js';
import { boutonRond } from '../poche.js';
import { app, champ, champDate, confirmer, dateCourte, dateDe, dateLongue, h, hr, ico, isoJour, liste, occuper, ouvrirVoile, plaque, remplir, toast } from '../ui.js';

const LIMITE = 10 * 1024 * 1024;
const ACCEPTES = '.pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic,image/heif';
const TYPES = {
  vehicule: ['carte_grise', 'attestation_assurance', 'controle_technique', 'constat', 'autre'],
  conducteur: ['permis_recto', 'permis_verso', 'attestation_fco', 'carte_conducteur', 'autre'],
};
const sansExtension = (nom) => String(nom).replace(/\.[^.]+$/, '').slice(0, 120);
const mimeDe = (f) => f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg');

/** Motif de refus d'un fichier : [titre, détail], ou null. */
export function refus(f, mobile) {
  if (!/^(application\/pdf|image\/(jpeg|png|heic|heif))$/i.test(f.type || '') && !/\.(pdf|jpe?g|png|heic|heif)$/i.test(f.name)) {
    return ['Format non accepté', `« ${f.name} » n’est pas pris en charge. Utilisez un PDF, une photo JPG ou PNG.`];
  }
  if (f.size > LIMITE) return ['Fichier trop lourd', `« ${f.name} » fait ${poidsFichier(f.size)}. La limite est de 10 Mo${mobile ? '.' : ' par fichier.'}`];
  return null;
}

function envoyer(donnees, onProgres, onXhr) {
  return new Promise((resoudre, rejeter) => {
    const xhr = new XMLHttpRequest();
    onXhr(xhr);
    xhr.open('POST', '/api/index.php?action=documents.upload', true);
    xhr.setRequestHeader('X-Requested-With', 'PrimeFleet');
    if (getCsrf()) xhr.setRequestHeader('X-CSRF-Token', getCsrf());
    xhr.upload.addEventListener('progress', (e) => { if (e.lengthComputable) onProgres(Math.min(100, Math.round((e.loaded / e.total) * 100))); });
    xhr.addEventListener('load', () => {
      let r = null;
      try { r = JSON.parse(xhr.responseText); } catch { /* réponse illisible : message général */ }
      if (xhr.status >= 200 && xhr.status < 300 && r?.ok === true) resoudre(r.data);
      else rejeter(new ApiError(r?.error?.code ?? 'REQUEST_FAILED', r?.error?.message ?? 'Impossible d’envoyer le document.', xhr.status, r?.error?.details ?? null));
    });
    xhr.addEventListener('abort', () => rejeter(new ApiError('ABORTED', 'Envoi annulé.', 0)));
    xhr.addEventListener('error', () => rejeter(new ApiError('NETWORK_ERROR', 'La connexion a été coupée pendant l’envoi.', 0)));
    xhr.send(donnees);
  });
}

/** Envoie un document sans passer par la feuille d'ajout. */
export function envoyerDocument(cible, { type, nom, expire = null, fichier }) {
  const d = new FormData();
  d.append('cible_type', cible.type);
  d.append('cible_id', cible.id);
  d.append('type', type);
  d.append('nom_affiche', nom);
  if (expire) d.append('date_expiration', expire);
  d.append('fichier', fichier);
  return envoyer(d, () => {}, () => {});
}

/** Choix d'un fichier par le système : appareil photo, photothèque ou fichiers sur un téléphone. */
export function choisirFichier(suite, { photo = false, plusieurs = false } = {}) {
  const i = h('input', photo ? { type: 'file', accept: 'image/*', capture: 'environment' } : { type: 'file', accept: ACCEPTES });
  i.multiple = plusieurs;
  i.addEventListener('change', () => { if (plusieurs) { if (i.files?.length) suite([...i.files]); } else if (i.files?.[0]) suite(i.files[0]); });
  i.click();
}

function nomScan() {
  return `scan-${isoJour(new Date())}.jpg`;
}

/** Webcam sombre sur ordinateur (326). Repli vers le choix d'une photo si refus / sans caméra / sans HTTPS. */
function ouvrirScanOrdinateur({ onPhoto, onRepli }) {
  if (!navigator.mediaDevices?.getUserMedia) {
    onRepli();
    return;
  }
  let flux = null;
  let ferme = false;
  const video = h('video', { playsinline: true, 'aria-hidden': 'true' });
  video.muted = true;
  const coins = ['c1', 'c2', 'c3', 'c4'].map((c) => h(`i coin ${c}`));
  const zone = h('div doc-scan-zone', video, ...coins);
  const barre = barrePhotos({ sombre: true, reserverHauteur: false });

  const arreter = () => {
    flux?.getTracks().forEach((t) => t.stop());
    flux = null;
  };
  const fermer = () => {
    if (ferme) return;
    ferme = true;
    arreter();
    barre.detacher?.();
    document.removeEventListener('keydown', surTouche, true);
    voile.remove();
  };
  const surTouche = (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      fermer();
    }
  };
  const prendre = () => {
    if (!video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob || ferme) return;
      const fichier = new File([blob], nomScan(), { type: 'image/jpeg' });
      fermer();
      onPhoto(fichier);
    }, 'image/jpeg', 0.9);
  };

  const fenetre = h('section doc-scan-fenetre', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Scanner un document' },
    h('div', h('h2 fs-20 fw-700', 'Scanner un document'), h('p fs-13_5 c-C5C8CF mt-3', 'Montrez le document entier, bien éclairé.')),
    zone,
    barre,
    h('div doc-scan-pied',
      h('button b doc-scan-ann', { onClick: fermer }, 'Annuler'),
      h('button b doc-scan-go', { onClick: prendre }, 'Prendre la photo')));
  const voile = h('div doc-scan-voile', fenetre);
  document.addEventListener('keydown', surTouche, true);
  document.body.append(voile);

  navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
    .then((stream) => {
      if (ferme) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      flux = stream;
      video.srcObject = stream;
      video.play().catch(() => {});
    })
    .catch(() => {
      fermer();
      onRepli();
    });
}

function choisirAvecAccept(accept, suite) {
  const i = h('input', { type: 'file', accept });
  i.addEventListener('change', () => { if (i.files?.[0]) suite(i.files[0]); });
  i.click();
}

/** Ajoute un document. cible : { type, id, nom, plaque } ; fichier : déjà choisi sur le téléphone. */
export function ouvrirAjoutDocument(cible, { fichier = null, apres = null } = {}) {
  const mobile = isMobileViewport();
  const estVehicule = cible.type === 'vehicule';
  const champM = mobile ? 'h-50 r-16 fs-16' : '';
  let f = null;
  let erreur = null;
  let progres = null;
  let xhr = null;
  let nomTouche = false;
  let typeTouche = false;
  let dateTouchee = false;
  let etatLecture = 'aucune'; // aucune | lecture | lu | illisible | indisponible | limite
  let lectureData = null; // réponse de documents.lire
  let switchTouche = false;
  let switchActif = false;
  let echeanceCourante = null; // { action: 'creer'|'renouveler'|'deja', id?, nom, date, ouverteDate?, faitLe?, resultat? }
  let erreurEcheance = null;
  const champsOranges = new Set();
  const valeursAvantIa = { type: null, date: null, nom: '' };
  const ctrl = creerControleLecture();

  const zone = h('div fn');
  const zonePlaque = h('div fn', { hidden: true });
  const zoneEcheance = h('div fn', { hidden: true });
  const zoneErreurEch = h('div fn', { hidden: true });
  const barreAvant = estVehicule ? barrePhotos({ reserverHauteur: false }) : null;
  const barreLimite = estVehicule
    ? barrePhotos({
      reserverHauteur: false,
      seulementSiLimite: true,
      phrase: 'Remplissez les champs. Le fichier est gardé comme justificatif.',
    })
    : null;
  const annonce = h('span', { role: 'status', class: 'pf-lecteur' });

  const type = liste(TYPES[cible.type].map((t) => [t, TYPES_DOCUMENT[t]]), TYPES[cible.type][0], () => {
    typeTouche = true;
    if (champsOranges.delete('type')) leverAVerifier(type);
    recalculerEcheance();
    peindreStatutFichier();
  }, { label: 'Type de document', classes: champM });
  type.addEventListener('focusin', () => {
    if (champsOranges.delete('type')) leverAVerifier(type);
  });

  const expire = champDate(null, () => {
    dateTouchee = true;
    if (champsOranges.delete('date')) leverAVerifier(expire);
    recalculerEcheance();
    peindreStatutFichier();
  }, { label: 'Date d’expiration', format: (v) => (mobile ? dateCourte(v, { annee: true }) : dateLongue(v, { jour: false })), classes: champM, effacable: true });
  expire.addEventListener('focusin', () => {
    if (champsOranges.delete('date')) leverAVerifier(expire);
  });

  const nom = h(`input ${champM}`, { maxlength: '120', autocomplete: 'off' });
  nom.addEventListener('focus', () => {
    if (champsOranges.delete('nom')) leverAVerifier(nom);
  });
  nom.addEventListener('input', () => {
    nomTouche = true;
    cNom.erreur(null);
    if (champsOranges.delete('nom')) leverAVerifier(nom);
  });
  const cNom = champ('Nom affiché', nom);
  const cType = champ('Type de document', type);
  const cDate = champ('Date d’expiration (facultative)', expire);
  const bEnvoi = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => valider() });

  const viderOranges = () => {
    if (champsOranges.has('type') && !typeTouche && valeursAvantIa.type !== null) {
      type.definir(valeursAvantIa.type);
      const selNatif = type.querySelector('select');
      if (selNatif) selNatif.value = valeursAvantIa.type;
    }
    if (champsOranges.has('date') && !dateTouchee) {
      expire.definir(valeursAvantIa.date);
      const inpDate = expire.querySelector('input[type="date"]');
      if (inpDate) inpDate.value = valeursAvantIa.date || '';
    }
    if (champsOranges.has('nom') && !nomTouche) {
      nom.value = valeursAvantIa.nom || '';
    }
    champsOranges.clear();
    leverAVerifier(type);
    leverAVerifier(expire);
    leverAVerifier(nom);
  };

  function recalculerEcheance() {
    if (!estVehicule || !lectureData || etatLecture !== 'lu' || !f) {
      echeanceCourante = null;
      remplir(zoneEcheance);
      zoneEcheance.hidden = true;
      return;
    }

    const t = type.lire();
    const dExp = expire.lire();
    const info = lectureData.echeances?.[t];
    if (!info || !dExp) {
      echeanceCourante = null;
      remplir(zoneEcheance);
      zoneEcheance.hidden = true;
      return;
    }

    const today = isoJour(new Date());
    const expiree = dExp < today;
    const ouverte = info.ouverte;
    let action = 'creer';
    if (ouverte?.date) {
      if (dExp === ouverte.date) action = 'deja';
      else if (dExp < ouverte.date) {
        echeanceCourante = null;
        remplir(zoneEcheance);
        zoneEcheance.hidden = true;
        return;
      } else action = 'renouveler';
    }

    if (action !== 'deja' && !switchTouche) {
      switchActif = !expiree && !lectureData.autrePlaque;
    }

    echeanceCourante = {
      action,
      id: ouverte?.id || null,
      nom: info.nom,
      date: dExp,
      ouverteDate: ouverte?.date || null,
      faitLe: lectureData.faitLe || today,
      resultat: lectureData.resultat || null,
      expiree,
    };

    const libelleDate = dateLongue(dExp, { jour: false });
    const estContreVisite = echeanceCourante.resultat === 'contre_visite';
    if (action === 'deja') {
      remplir(zoneEcheance, h('div doc-ech-carte',
        h('div doc-ech-tete',
          app('a-ech w-38 h-38 r-11', 'app-echeances'),
          h('div f1 mw0',
            h('b fw-650 db fs-14', 'Échéance déjà enregistrée'),
            h('span mut fs-12_5', `${info.nom}, le ${libelleDate}.`)))));
      zoneEcheance.hidden = false;
      return;
    }

    const titreCarte = action === 'creer' ? 'Créer l’échéance' : 'Renouveler l’échéance';
    let sousCarte = '';
    if (expiree) {
      sousCarte = `Ce document est expiré depuis le ${libelleDate}.`;
    } else if (estContreVisite) {
      sousCarte = `Contre-visite à faire avant le ${libelleDate}.`;
    } else if (action === 'creer') {
      sousCarte = `${info.nom}, le ${libelleDate}.${switchActif ? ' Vous serez prévenu avant.' : ''}`;
    } else {
      const txtRes = echeanceCourante.resultat === 'favorable'
        ? 'favorable '
        : echeanceCourante.resultat === 'defavorable'
          ? 'défavorable '
          : '';
      sousCarte = `${info.nom} ${txtRes}du ${dateLongue(echeanceCourante.faitLe, { jour: false })}.`;
    }

    const btnSwitch = h('button doc-switch', {
      type: 'button',
      role: 'switch',
      'aria-checked': String(switchActif),
      'aria-label': titreCarte,
      onClick: () => {
        switchTouche = true;
        switchActif = !switchActif;
        recalculerEcheance();
      },
    });

    const lignes = [];
    if (action === 'renouveler' && switchActif) {
      lignes.push(h('div doc-ech-ligne',
        h('span doc-ech-puce doc-ech-puce-fait', ico('coche', 11, 3)),
        h('span f1', `Échéance du ${dateLongue(ouverte.date, { jour: false })}`),
        h('b fw-600 nw', 'Marquée comme faite')));
      lignes.push(h('div doc-ech-ligne',
        h('span doc-ech-puce doc-ech-puce-vide'),
        h('span f1', 'Prochaine échéance'),
        h('b fw-600 nw', libelleDate)));
    }
    if (switchActif) {
      lignes.push(h('div doc-ech-ligne',
        h('span mut fx', ico('importer-pdf', 14, 2)),
        h('span f1 mut', 'Justificatif'),
        h('b fw-600 nw ovh ell mxw-220', f.name)));
    }

    remplir(zoneEcheance, h('div doc-ech-carte',
      h('div doc-ech-tete',
        app('a-ech w-38 h-38 r-11', 'app-echeances'),
        h('div f1 mw0', h('b fw-650 db fs-14', titreCarte), h('span mut fs-12_5', sousCarte)),
        btnSwitch),
      lignes.length ? h('div doc-ech-lignes', lignes) : null));
    zoneEcheance.hidden = false;
  }

  function peindrePlaque() {
    if (!estVehicule || !lectureData?.autrePlaque || !f) {
      remplir(zonePlaque);
      zonePlaque.hidden = true;
      return;
    }
    remplir(zonePlaque, h('div doc-plaque-alerte', { role: 'status' },
      h('span c-8F5200 fx fn', ico('attention', 20, 2.2)),
      h('div f1 mw0',
        h('b fw-650 db fs-13_5', 'Ce document porte une autre plaque'),
        h('span fs-12_5 c-3B3E45', 'Vérifiez que vous l’ajoutez au bon véhicule.')),
      plaque({ plaque: lectureData.autrePlaque, departement: '' }, 24)));
    zonePlaque.hidden = false;
  }

  function texteStatutFichier() {
    if (!f) return '';
    if (progres !== null) return `${poidsFichier(f.size)} · envoi${mobile ? '' : ' en cours'}, ${progres} %`;
    if (etatLecture === 'lecture') return 'Lecture du document… La saisie reste possible.';
    if (etatLecture === 'lu') return `${poidsFichier(f.size)} · lu${champsOranges.size ? ', vérifiez ce qui est en orange' : ''}`;
    if (etatLecture === 'illisible') return 'Document illisible. Remplissez les champs, le fichier est gardé.';
    if (etatLecture === 'indisponible') return 'Lecture indisponible. Remplissez les champs, le fichier est gardé.';
    if (etatLecture === 'limite') return `${poidsFichier(f.size)} · joint, non lu`;
    return poidsFichier(f.size);
  }

  function peindreStatutFichier() {
    const el = zone.querySelector('[data-doc-statut]');
    if (!el || !f) return;
    el.className = `pf-${etatLecture === 'illisible' || etatLecture === 'indisponible' ? 'amb fw-500' : 'mut'} ${mobile ? 'pf-fs-13' : ''}`;
    if (etatLecture === 'lecture' && progres === null) {
      remplir(el, h('span fx ac gap-7', ico('chargement', 13, null, 'tourne'), 'Lecture du document… La saisie reste possible.'));
    } else {
      el.textContent = texteStatutFichier();
    }
  }

  async function lancerLecture(nouveau) {
    if (!estVehicule) return;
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
      res = await lirePhoto('documents.lire', 'fichier', nouveau, {
        champs: { cible_type: 'vehicule', cible_id: cible.id },
        signal,
      });
    } catch (err) {
      if (!ctrl.estActuelle(id)) return;
      ctrl.terminer(id);
      etatLecture = 'indisponible';
      toast('erreur', err?.message || 'Connectez-vous pour continuer.');
      peindre();
      return;
    }
    if (!ctrl.estActuelle(id) || res.etat === 'annule') return;
    ctrl.terminer(id);
    lectureData = res;

    if (res.etat === 'lu') {
      etatLecture = 'lu';
      valeursAvantIa.type = type.lire();
      valeursAvantIa.date = expire.lire();
      valeursAvantIa.nom = nom.value;
      if (res.type && !typeTouche && TYPES.vehicule.includes(res.type)) {
        type.definir(res.type);
        const selNatif = type.querySelector('select');
        if (selNatif) selNatif.value = res.type;
        champsOranges.add('type');
        marquerAVerifier(type, cType);
      }
      if (res.dateExpiration && !dateTouchee) {
        expire.definir(res.dateExpiration);
        const inpDate = expire.querySelector('input[type="date"]');
        if (inpDate) inpDate.value = res.dateExpiration;
        champsOranges.add('date');
        marquerAVerifier(expire, cDate);
      }
      if (res.nom && !nomTouche) {
        nom.value = res.nom;
        champsOranges.add('nom');
        marquerAVerifier(nom, cNom);
      }
      annonce.textContent = 'Document lu. Vérifiez ce qui est en orange.';
    } else if (res.etat === 'limite') {
      etatLecture = 'limite';
      annonce.textContent = 'Limite de photos atteinte. Remplissez les champs.';
    } else if (res.etat === 'illisible') {
      etatLecture = 'illisible';
      annonce.textContent = 'Document illisible. Remplissez les champs.';
    } else {
      etatLecture = 'indisponible';
      annonce.textContent = 'Lecture indisponible. Remplissez les champs.';
    }
    peindrePlaque();
    recalculerEcheance();
    peindre();
  }

  function poser(nouveau) {
    ctrl.annuler();
    viderOranges();
    erreurEcheance = null;
    remplir(zoneErreurEch);
    zoneErreurEch.hidden = true;
    lectureData = null;
    echeanceCourante = null;
    switchTouche = false;
    switchActif = false;

    erreur = refus(nouveau, mobile);
    f = erreur ? null : nouveau;
    etatLecture = 'aucune';
    if (f && !nomTouche) {
      nom.value = sansExtension(f.name);
      valeursAvantIa.nom = nom.value;
    }
    peindrePlaque();
    recalculerEcheance();
    peindre();
    if (f && estVehicule) lancerLecture(f);
  }

  const retirerFichier = () => {
    ctrl.annuler();
    f = null;
    erreur = null;
    erreurEcheance = null;
    remplir(zoneErreurEch);
    zoneErreurEch.hidden = true;
    lectureData = null;
    echeanceCourante = null;
    etatLecture = 'aucune';
    switchTouche = false;
    switchActif = false;
    viderOranges();
    peindrePlaque();
    recalculerEcheance();
    peindre();
  };

  const choisir = () => choisirFichier(poser);
  const choisirPhoto = () => choisirAvecAccept('image/jpeg,image/png', poser);
  const choisirPdf = () => choisirAvecAccept('application/pdf', poser);
  const lancerScan = () => {
    if (mobile) {
      ouvrirCamera({
        titre: 'Scanner',
        consigne: 'Posez le document à plat, bien éclairé',
        repere: null,
        nomFichier: nomScan,
        onPhoto: (file) => poser(file),
      });
    } else {
      ouvrirScanOrdinateur({
        onPhoto: (file) => poser(file),
        onRepli: choisirPhoto,
      });
    }
  };

  function peindre() {
    const envoi = progres !== null;
    if (f) {
      const btnDroit = envoi
        ? h('button soft w-32 p-0 h-32 r-16 fx ac jc fn', { 'aria-label': 'Annuler l’envoi', onClick: () => xhr?.abort() }, ico('croix', 14, 2.6))
        : etatLecture === 'lecture'
          ? h('button soft', { onClick: () => { ctrl.annuler(); etatLecture = 'aucune'; peindre(); } }, 'Annuler')
          : h('button soft w-32 p-0 h-32 r-16 fx ac jc fn', { 'aria-label': 'Retirer le fichier', onClick: retirerFichier }, ico('croix', 14, 2.6));
      const barreProg = h('span db h-7 r-4 bg-0A62E6');
      barreProg.style.setProperty('width', `${progres ?? 0}%`);
      const statut = h('div mut', { data: { docStatut: '1' }, 'aria-live': 'polite' });
      remplir(zone, h(mobile ? 'div wd r-26 bg-w95 p-18 fx col gap-14' : 'div bg-fff r-18 sh-carte p-18 fx col gap-14',
        h('div fx ac gap-12 mw0', badgeFichier(mimeDe(f)), h('div f1 mw0', h(`b fw-650 db nw ovh ell ${mobile ? '' : 'fs-14_5'}`, f.name), statut), btnDroit),
        envoi ? h('div h-7 r-4 bg-DDE3EC ovh', { role: 'progressbar', 'aria-valuenow': String(progres), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Envoi du document' }, barreProg) : null));
      peindreStatutFichier();
    } else if (estVehicule && !erreur) {
      if (mobile) {
        const entree = (ic, titre, sous, onClick) => h('button doc-choix-mob', { onClick },
          h('span doc-choix-ico', ico(ic, 25, 2)),
          h('span f1 mw0', h('b db fs-16 fw-650', titre), h('span mut fs-13_5', sous)),
          h('span mut fx', ico('chevron-droite', 17, 2.2)));
        remplir(zone, h('div fx col gap-12',
          entree('appareil-photo', 'Scanner avec la caméra', 'Carte grise, assurance, contrôle…', lancerScan),
          entree('importer-photo', 'Importer une photo', 'JPG ou PNG, depuis le téléphone', choisirPhoto),
          entree('importer-pdf', 'Importer un PDF', '10 Mo au plus', choisirPdf),
          barreAvant,
          h('p fs-13_5 lh-1_4 c-3B3E45 p-0-4', 'Le fichier est lu pour remplir les champs, puis gardé comme justificatif.')));
      } else {
        const entree = (ic, titre, sous, onClick) => h('button doc-choix-ord', { onClick },
          h('span doc-choix-ico', ico(ic, 25, 2)),
          h('b fs-14_5 fw-650', titre),
          h('span mut fs-12_5', sous));
        const depot = h('div depot p-22',
          h('b fw-650 fs-15_5 c-16171A', 'Glissez un fichier ici, ou choisissez'),
          h('div doc-3-ord',
            entree('appareil-photo', 'Scanner', 'Avec la caméra', lancerScan),
            entree('importer-photo', 'Importer une photo', 'JPG ou PNG', choisirPhoto),
            entree('importer-pdf', 'Importer un PDF', '10 Mo au plus', choisirPdf)),
          h('span db fs-13 mb-14', 'Le fichier est lu pour remplir les champs, puis gardé comme justificatif.'),
          barreAvant);
        depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('pf-survol'); });
        depot.addEventListener('dragleave', () => depot.classList.remove('pf-survol'));
        depot.addEventListener('drop', (e) => { e.preventDefault(); const x = e.dataTransfer?.files?.[0]; if (x) poser(x); else depot.classList.remove('pf-survol'); });
        remplir(zone, depot);
      }
    } else {
      const depot = h(`div depot ${erreur ? 'e' : ''} ${mobile ? 'h-220' : 'h-196'}`, { role: erreur ? 'alert' : null },
        h(`span w-46 h-46 rond bg-fff fx ac jc mb-11 sh-v12 ${erreur ? 'c-C31522' : 'c-0A62E6'}`, ico(erreur ? 'attention' : 'envoyer-fichier', 22, 2)),
        h(`b fw-650 fs-15_5 ${erreur ? 'c-A80F1C' : 'c-16171A'}`, erreur ? erreur[0] : mobile ? 'Choisir un fichier' : 'Glissez un fichier ici'),
        h('span mt-4 mxw-420', erreur ? erreur[1] : 'PDF, JPG ou PNG, 10 Mo maximum'),
        h('button soft mt-13 h-36 r-18 p-0-16 bg-fff sh-v13', { onClick: choisir }, erreur ? 'Choisir un autre fichier' : mobile ? 'Choisir un fichier' : 'Choisir sur votre ordinateur'));
      if (!mobile) {
        depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('pf-survol'); });
        depot.addEventListener('dragleave', () => depot.classList.remove('pf-survol'));
        depot.addEventListener('drop', (e) => { e.preventDefault(); const x = e.dataTransfer?.files?.[0]; if (x) poser(x); else depot.classList.remove('pf-survol'); });
      }
      remplir(zone, depot);
    }

    const afficherChamps = !estVehicule || Boolean(f);
    cType.hidden = !afficherChamps;
    cDate.hidden = !afficherChamps;
    cNom.hidden = !afficherChamps;
    if (barreLimite) barreLimite.hidden = !f;
    if (!f && zoneErreurEch) { zoneErreurEch.hidden = true; }

    bEnvoi.disabled = envoi || Boolean(erreur) || (estVehicule && !f);
    bEnvoi.textContent = envoi ? 'Envoi…' : 'Ajouter le document';
  }

  async function valider() {
    if (progres !== null) return;
    if (!f) { choisir(); return; }
    if (!nom.value.trim()) { cNom.erreur('Donnez un nom à ce document.'); cNom.focaliser(); toast('erreur', 'Donnez un nom à ce document.'); return; }

    // « Ajouter le document » pendant la lecture annule la lecture et enregistre sans échéance.
    const enLecture = etatLecture === 'lecture';
    if (enLecture) {
      ctrl.annuler();
      etatLecture = 'aucune';
    }

    progres = 0;
    erreurEcheance = null;
    remplir(zoneErreurEch);
    zoneErreurEch.hidden = true;
    peindre();
    const d = new FormData();
    d.append('cible_type', cible.type);
    d.append('cible_id', cible.id);
    d.append('type', type.lire());
    d.append('nom_affiche', nom.value.trim());
    if (expire.lire()) d.append('date_expiration', expire.lire());
    d.append('fichier', f);

    if (!enLecture && estVehicule && echeanceCourante && switchActif && echeanceCourante.action !== 'deja') {
      d.append('echeance_action', echeanceCourante.action);
      if (echeanceCourante.action === 'renouveler' && echeanceCourante.id) {
        d.append('echeance_id', echeanceCourante.id);
        if (echeanceCourante.faitLe) d.append('echeance_fait_le', echeanceCourante.faitLe);
        if (echeanceCourante.resultat) d.append('echeance_resultat', echeanceCourante.resultat);
      }
    }

    try {
      const r = await envoyer(d, (p) => { progres = p; peindreStatutFichier(); const b = zone.querySelector('[role="progressbar"] > span'); if (b) b.style.setProperty('width', `${p}%`); }, (x) => { xhr = x; });
      xhr = null;
      o.fermer();
      toast('reussite', 'Document ajouté', nom.value.trim());
      signaler(cible.type === 'vehicule' ? 'vehicules' : 'conducteurs');
      if (r?.echeanceModifiee) signaler('echeances');
      apres?.(r?.document ?? null);
    } catch (e) {
      xhr = null;
      progres = null;
      if (e.code !== 'ABORTED') {
        const estErreurEcheance = e.details?.champ === 'echeance'
          || e.code === 'ECHEANCE_EXISTS'
          || e.code === 'ECHEANCE_CLOSED'
          || e.code === 'NEXT_DATE_REQUIRED';
        const estRefusFichier = e.code === 'INVALID_FILE' || e.details?.champ === 'fichier';

        if (estRefusFichier) {
          f = null;
          erreur = ['Envoi refusé', e.message || 'Impossible d’enregistrer ce document.'];
        } else {
          // Coupure réseau, erreur serveur ou erreur d'échéance : le fichier et les champs restent.
          erreurEcheance = e.message || 'Impossible d’enregistrer ce document.';
          if (estErreurEcheance) {
            switchActif = false;
            switchTouche = true;
            recalculerEcheance();
          }
          remplir(zoneErreurEch, h('div nb k-r', { role: 'alert' }, h('span c-C31522 fx fn', ico('attention', 18, 2.2)), h('span f1 mw0', erreurEcheance)));
          zoneErreurEch.hidden = false;
        }
      }
      peindre();
    }
  }

  const corps = estVehicule
    ? [zone, barreLimite, zonePlaque, mobile ? cType : h('div gd gc-m2 gap-12', cType, cDate), mobile ? cDate : null, cNom, zoneEcheance, zoneErreurEch, annonce]
    : [zone, mobile ? cType : h('div gd gc-m2 gap-12', cType, cDate), mobile ? cDate : null, cNom, zoneErreurEch];

  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Ajouter un document'), h('div f1 mh0 fx col gap-13 corps', corps), bEnvoi)
    : h('section feuille w-700', teteFeuille('Ajouter un document', cible.nom, cible.plaque ? plaque(cible.plaque, 28) : null),
      h('div p-18-28-22 fx col gap-16 corps', corps), piedFeuille(h('span f1'), annuler(), bEnvoi));
  if (fichier) poser(fichier); else peindre();
  const o = ouvrirVoile(n, {
    focus: false,
    modifie: () => Boolean(f),
    objet: 'ce document',
    onFermer: () => { ctrl.annuler(); xhr?.abort(); barreAvant?.detacher?.(); barreLimite?.detacher?.(); },
  });
}

const telecharger = (d) => (e) => occuper(e.currentTarget, async () => {
  const ext = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif' }[d.mime] || 'jpg';
  try { await telechargerApi(documentDownloadUrl(d.id, { telecharger: true }), `${d.nomAffiche || 'document'}.${ext}`); } catch (err) { toast('erreur', err?.message || 'Impossible de télécharger ce document.'); }
});
async function supprimer(d, cible) {
  if (!(await confirmer({ icone: ['a-sin', 'ico-supprimer'], titre: `Supprimer « ${d.nomAffiche} »\u00a0?`, texte: 'Le document est effacé définitivement.', action: 'Supprimer', danger: true }))) return false;
  try {
    await deleteDocument(d.id);
    toast('reussite', 'Document supprimé', d.nomAffiche);
    signaler(cible.type === 'vehicule' ? 'vehicules' : 'conducteurs');
    return true;
  } catch (err) { toast('erreur', err?.message || 'Impossible de supprimer ce document.'); return false; }
}

/** Aperçu : la photo elle-même, ou une page dessinée pour un PDF. */
function apercu(d, cible, taille) {
  const traits = (l) => l.map((w) => h(`div h-7 r-4 bg-E4E8EE ${w}`));
  const page = h(`div ${taille} bg-fff r-6 sh-v14 p-22-20 fx col gap-10`, h('b fs-12 ls-0_02em', d.type === 'carte_grise' ? 'CERTIFICAT D’IMMATRICULATION' : TYPES_DOCUMENT[d.type]?.toUpperCase() ?? 'DOCUMENT'), h('div mut fs-11_5', cible.nom),
    traits(['w-92pc', 'w-76pc', 'w-84pc', 'w-60pc']), h('div h-12'), traits(['w-88pc', 'w-70pc', 'w-80pc', 'w-52pc']));
  if (d.mime !== 'image/jpeg' && d.mime !== 'image/png') return page;
  const boite = h('div fx ac jc w100 h100 p-16 mw0 mh0', page);
  const img = h('img photo-entiere r-6 sh-v14', { alt: d.nomAffiche });
  img.addEventListener('load', () => remplir(boite, img), { once: true });
  chargerImageApi(img, documentDownloadUrl(d.id));
  return boite;
}

/** Aperçu d'un document sur l'ordinateur (051). */
export function ouvrirDocument(d, cible, { suppression = true } = {}) {
  const ligne = (libelle, valeur) => h('div fx ac gap-12 mnh-44', h('span f1 mw0 mut fw-500 fs-13_5', libelle), h('span fw-600 nw', valeur));
  const infos = [ligne('Type', TYPES_DOCUMENT[d.type] ?? 'Document'), ligne('Format', `${badgeFichier(d.mime).textContent} · ${poidsFichier(d.taille)}`), ligne('Ajouté le', dateLongue(d.creeLe, { jour: false })),
    ligne('Ajouté par', d.ajoutePar || '—'), ligne('Expiration', d.dateExpiration ? dateLongue(d.dateExpiration, { jour: false }) : 'Aucune')];
  const o = ouvrirVoile(h('section feuille w-780', teteFeuille(d.nomAffiche, [cible.nom, cible.plaque?.plaque].filter(Boolean).join(' · ')),
    h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-330-1fr gap-22',
      h('div r-18 bg-E6EBF3 fx ac jc h-390 ovh', apercu(d, cible, 'w-230 h-310')),
      h('div fx col gap-14 mw0', h('div bg-fff r-18 sh-carte p-4-16', infos.map((x, i) => [i ? hr() : null, x])),
        h('button b k', { onClick: telecharger(d) }, 'Télécharger'),
        suppression ? h('button b c-A80F1C', { onClick: async () => { if (await supprimer(d, cible)) o.fermer(); } }, 'Supprimer') : null))),
    piedFeuille(h('span f1'), h('button b', { data: { fermer: '1' } }, 'Fermer'))));
}

// ------------------------------------------------------------------ Téléphone

/** Aperçu d'un document (063). */
export function pageDocument(page, ctx, d, cible, { suppression = true } = {}) {
  page.classList.add('pf-page-pleine');
  page.append(h('div fx ac rel jc mnh-44 fn', h('button cap abs x-0 h-44 r-22 p-0-17 mnw-44 jc fw-600', { onClick: ctx.retour }, 'Fermer'), h('h1 fs-17 fw-650 mxw-200 nw ovh ell', d.nomAffiche)),
    h('div f1 r-26 bg-w6 fx ac jc mnh-420 ovh', apercu(d, cible, 'w-272 h-372')),
    h(`button go ${GROS}`, { onClick: telecharger(d) }, 'Télécharger'),
    suppression ? h(`button cap ${GROS} c-A80F1C`, { onClick: async () => { if (await supprimer(d, cible)) ctx.retour(); } }, 'Supprimer') : '');
}

/** Liste des documents (060). charger() renvoie les documents à jour. */
export function pageDocuments(page, ctx, cible, charger, { lecture = false } = {}) {
  const corps = h('div fx col gap-14');
  const ajoute = (d) => { const x = dateDe(d.creeLe); return `Ajouté le ${dateCourte(x, { annee: x.getFullYear() !== new Date().getFullYear() })} · ${poidsFichier(d.taille)}`; };
  const peindre = async () => {
    let docs;
    try { docs = await charger(); } catch { return; }
    if (ctx.signal.aborted) return;
    remplir(corps, docs.length
      ? cartePage('p-4-18', docs.map((d) => lignePage({ gauche: badgeFichier(d.mime), titre: d.nomAffiche, sous: ajoute(d), droite: chevron(), onClick: () => ctx.pousser((p, c) => pageDocument(p, c, d, cible, { suppression: !lecture })) })))
      : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', cible.type === 'vehicule' ? 'Aucun document joint à ce véhicule.' : 'Aucun document joint à ce conducteur.')),
    h('p fs-13 tc c-24344C', 'PDF, JPG ou PNG, 10 Mo maximum.'));
  };
  page.append(tetePage('Documents', cible.nom, ctx.retour, lecture ? null : boutonRond('plus', 'Ajouter un document', () => (cible.type === 'vehicule' ? ouvrirAjoutDocument(cible, { apres: peindre }) : choisirFichier((f) => ouvrirAjoutDocument(cible, { fichier: f, apres: peindre }))), { taille: 20, trait: 2.5, noir: true })), corps);
  peindre();
  ctx.signal && window.addEventListener(cible.type === 'vehicule' ? 'pf:vehicules-changed' : 'pf:conducteurs-changed', peindre, { signal: ctx.signal });
}
