// Appareil photo et sélection de photo (véhicule 294-295, compteur 307, anomalie 313, document 328).
import { poidsFichier } from './fiches.js';
import { barrePhotos } from './photos-jour.js';
import { h, ico, remplir, toast } from './ui.js';

const LIMITE_OCTETS = 10 * 1024 * 1024;
const calme = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Motif de refus d'une photo de véhicule : [titre, détail], ou null. */
export function refusPhotoVehicule(f, mobile = false) {
  if (!/^image\/(jpeg|png)$/i.test(f?.type || '') && !/\.(jpe?g|png)$/i.test(f?.name || '')) {
    return ['Format non accepté', 'Utilisez une photo JPG ou PNG.'];
  }
  if ((f?.size ?? 0) > LIMITE_OCTETS) {
    return ['Fichier trop lourd', `« ${f.name} » fait ${poidsFichier(f.size)}. La limite est de 10 Mo${mobile ? '.' : ' par fichier.'}`];
  }
  return null;
}

/** Ouvre le sélecteur natif JPG/PNG (ou l'appareil du téléphone avec capture=true). */
export function choisirPhotoVehicule(onPhoto, { capture = false, mobile = false } = {}) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/jpeg,image/png';
  if (capture) input.setAttribute('capture', 'environment');
  input.addEventListener('change', () => {
    const f = input.files?.[0];
    if (!f) return;
    const err = refusPhotoVehicule(f, mobile);
    if (err) {
      toast('erreur', err[0], err[1]);
      return;
    }
    onPhoto(f, { origine: 'galerie' });
  });
  input.click();
}

/**
 * Appareil photo commun plein écran sans étape de vérification (compteur 307, anomalie 313, document 328).
 * Se pose au-dessus de l'écran d'origine sans perdre la saisie. Retour immédiat après déclenchement ou galerie.
 */
export function ouvrirCamera({
  titre = 'Photo',
  consigne = '',
  repere = null,
  onPhoto,
  onFermer = null,
  afficherBarre = true,
  nomFichier = null,
} = {}) {
  let flux = null;
  let video = null;
  let allume = false;
  let ferme = false;
  let demande = false;
  let barre = null;

  const zone = h('div cam-zone');
  const coins = ['c1', 'c2', 'c3', 'c4'].map((c) => h(`i coin ${c}`));
  const repereEl = repere ? h('span repere repere-bas') : null;
  const nomRepEl = repere ? h('span nomrep nomrep-bas apparait', repere) : null;

  const flash = h('button cam-flash', {
    'aria-label': 'Flash',
    'aria-pressed': 'false',
    hidden: true,
    onClick: async () => {
      try {
        await flux.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: !allume }] });
        allume = !allume;
        flash.setAttribute('aria-pressed', String(allume));
      } catch {
        flash.hidden = true;
      }
    },
  }, ico('flash', 20, 2));

  const elConsigne = consigne ? h('p cam-consigne', consigne) : null;
  const decl = h('button decl', { 'aria-label': 'Prendre la photo' });

  const livrerPhoto = (fichier, meta = { origine: 'galerie', loupe: null }) => {
    if (ferme) return;
    nettoyer(false);
    onPhoto?.(fichier, meta);
  };

  const pied = h('div cam-pied',
    h('button cam-galerie', {
      'aria-label': 'Choisir une photo',
      onClick: () => choisirPhotoVehicule((f) => livrerPhoto(f, { origine: 'galerie', loupe: null }), { mobile: true }),
    }, ico('envoyer-fichier', 22, 2)),
    decl,
    h('span cam-espace'));

  if (afficherBarre) {
    barre = barrePhotos({ sombre: true, reserverHauteur: true });
  }

  const annuler = h('button cam-annuler glass', { onClick: () => fermer() }, 'Annuler');
  const tete = h('div cam-tete', annuler, h('h2', titre), flash);
  const enfantsEcran = [tete, zone, elConsigne, barre, pied].filter(Boolean);
  const ecran = h('div cam ouvre', {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': titre,
    tabindex: '-1',
  }, ...enfantsEcran);

  function arreterFlux() {
    flux?.getTracks().forEach((t) => t.stop());
    flux = null;
    video?.remove();
    video = null;
  }

  function nettoyer(appelerCallback = true) {
    if (ferme) return;
    ferme = true;
    arreterFlux();
    barre?.detacher?.();
    document.removeEventListener('keydown', surTouche, true);
    document.removeEventListener('visibilitychange', surVisibilite);
    ecran.remove();
    if (appelerCallback) onFermer?.();
  }

  function fermer() {
    nettoyer(true);
  }

  function surTouche(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      fermer();
    }
  }

  function surVisibilite() {
    if (document.hidden) arreterFlux();
    else demarrerCamera();
  }

  function prendre() {
    decl.classList.add('pf-appui');
    setTimeout(() => decl.classList.remove('pf-appui'), 110);

    if (!video?.videoWidth || !video?.videoHeight) {
      choisirPhotoVehicule((f) => livrerPhoto(f, { origine: 'camera', loupe: null }), { capture: true, mobile: true });
      return;
    }

    const wVid = video.videoWidth;
    const hVid = video.videoHeight;
    let loupe = null;
    if (repereEl) {
      const zRect = zone.getBoundingClientRect();
      const rRect = repereEl.getBoundingClientRect();
      const s = Math.max(zRect.width / wVid, zRect.height / hVid);
      const offX = (zRect.width - wVid * s) / 2;
      const offY = (zRect.height - hVid * s) / 2;
      const rx = rRect.left - zRect.left;
      const ry = rRect.top - zRect.top;
      loupe = {
        xPhoto: (rx - offX) / s,
        yPhoto: (ry - offY) / s,
        wPhoto: rRect.width / s,
        hPhoto: rRect.height / s,
        wImg: wVid,
        hImg: hVid,
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = wVid;
    canvas.height = hVid;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob || ferme) return;
      const nom = typeof nomFichier === 'function' ? nomFichier() : (nomFichier || `photo-${Date.now()}.jpg`);
      const fichier = new File([blob], nom, { type: 'image/jpeg' });
      livrerPhoto(fichier, { origine: 'camera', loupe });
    }, 'image/jpeg', 0.9);
  }

  function demarrerCamera() {
    if (flux || demande || !navigator.mediaDevices?.getUserMedia) return;
    demande = true;
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } },
      audio: false,
    }).then((stream) => {
      demande = false;
      if (ferme || document.hidden) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      flux = stream;
      video = h('video cam-vue', { playsinline: true, 'aria-hidden': 'true' });
      video.muted = true;
      video.srcObject = stream;
      zone.prepend(video);
      video.play().catch(() => {});
      allume = false;
      flash.setAttribute('aria-pressed', 'false');
      flash.hidden = !stream.getVideoTracks()[0]?.getCapabilities?.().torch;
    }).catch(() => {
      demande = false;
    });
  }

  decl.addEventListener('click', prendre);
  document.addEventListener('keydown', surTouche, true);
  document.addEventListener('visibilitychange', surVisibilite);

  remplir(zone, [...coins, repereEl, nomRepEl].filter(Boolean));
  document.body.append(ecran);
  ecran.focus({ preventScroll: true });
  demarrerCamera();

  return { fermer };
}

/**
 * Ouvre l'appareil photo plein écran au-dessus du formulaire (téléphone : 294, 295).
 * Sans accès à la caméra (refus ou HTTP non-localhost), le déclencheur ouvre l'appareil du téléphone.
 */
export function ouvrirCameraVehicule({ onPhoto, onFermer = null, cibleBande = null } = {}) {
  let flux = null;
  let video = null;
  let allume = false;
  let ferme = false;
  let demande = false; // autorisation ou démarrage en cours
  let photoCourante = null; // { fichier, url, origine, loupeStyle }

  const zone = h('div cam-zone');
  const coins = ['c1', 'c2', 'c3', 'c4'].map((c) => h(`i coin ${c}`));
  const repere = h('span repere');
  const nomRep = h('span nomrep apparait', 'Plaque');
  const flash = h('button cam-flash', {
    'aria-label': 'Flash',
    'aria-pressed': 'false',
    hidden: true,
    onClick: async () => {
      try {
        await flux.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: !allume }] });
        allume = !allume;
        flash.setAttribute('aria-pressed', String(allume));
      } catch {
        flash.hidden = true;
      }
    },
  }, ico('flash', 20, 2));

  const consigne = h('p cam-consigne', 'Cadrez l’avant, la plaque dans le repère');
  const decl = h('button decl', { 'aria-label': 'Prendre la photo' });
  const piedVise = h('div cam-pied',
    h('button cam-galerie', { 'aria-label': 'Choisir une photo', onClick: () => choisirPhotoVehicule(afficherApercu, { mobile: true }) }, ico('envoyer-fichier', 22, 2)),
    decl,
    h('span cam-espace'));
  const piedVerif = h('div cam-actions glisse',
    h('button cam-btn-s', { onClick: () => reprendre() }, 'Reprendre'),
    h('button cam-btn-p', { onClick: () => utiliser() }, 'Utiliser la photo'));

  const annuler = h('button cam-annuler glass', { onClick: () => fermer() }, 'Annuler');
  const barreCam = barrePhotos({ sombre: true, reserverHauteur: true });
  const tete = h('div cam-tete', annuler, h('h2', 'Véhicule'), flash);
  const ecran = h('div cam ouvre', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Prendre une photo du véhicule', tabindex: '-1' },
    tete, zone, consigne, barreCam, piedVise);

  function arreterFlux() {
    flux?.getTracks().forEach((t) => t.stop());
    flux = null;
    video?.remove();
    video = null;
  }

  function libererApercu() {
    if (photoCourante?.url) URL.revokeObjectURL(photoCourante.url);
    photoCourante = null;
  }

  function nettoyer(appelerCallback = true) {
    if (ferme) return;
    ferme = true;
    arreterFlux();
    barreCam?.detacher?.();
    document.removeEventListener('keydown', surTouche, true);
    document.removeEventListener('visibilitychange', surVisibilite);
    ecran.remove();
    if (appelerCallback) onFermer?.();
  }

  function fermer() {
    libererApercu();
    nettoyer(true);
  }

  function surTouche(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      fermer();
    }
  }

  function surVisibilite() {
    if (document.hidden) arreterFlux();
    else if (!photoCourante) demarrerCamera();
  }

  function afficherViseur() {
    libererApercu();
    flash.hidden = !flux?.getVideoTracks?.()[0]?.getCapabilities?.().torch;
    remplir(zone, video ? [video, ...coins, repere, nomRep] : [...coins, repere, nomRep]);
    consigne.textContent = 'Cadrez l’avant, la plaque dans le repère';
    consigne.classList.remove('pf-apparait');
    piedVerif.replaceWith(piedVise);
    if (!ecran.contains(piedVise)) ecran.append(piedVise);
    video?.play?.().catch(() => {});
  }

  function reprendre() {
    afficherViseur();
    demarrerCamera();
  }

  function afficherApercu(fichier, { origine = 'galerie', loupe = null } = {}) {
    libererApercu();
    const url = URL.createObjectURL(fichier);
    photoCourante = { fichier, url, origine, loupe };
    arreterFlux();
    flash.hidden = true;

    const img = h('img', {
      class: `pf-cam-vue${origine === 'galerie' ? ' pf-cam-vue-galerie' : ''}`,
      src: url,
      alt: 'Photo du véhicule',
    });

    const enfants = [img];
    if (loupe) {
      const lImg = h('img', { src: url, alt: 'Zone de la plaque agrandie' });
      const cadreLoupe = h('div loupe', lImg);
      enfants.push(cadreLoupe);
      enfants.push(h('i eclair'));
      queueMicrotask(() => {
        if (ferme) return;
        const lw = cadreLoupe.clientWidth || 306;
        const lh = cadreLoupe.clientHeight || 94;
        const echelle = Math.max(lw / loupe.wPhoto, lh / loupe.hPhoto);
        lImg.style.setProperty('width', `${Math.round(loupe.wImg * echelle)}px`);
        lImg.style.setProperty('height', `${Math.round(loupe.hImg * echelle)}px`);
        lImg.style.setProperty('left', `${Math.round(lw / 2 - (loupe.xPhoto + loupe.wPhoto / 2) * echelle)}px`);
        lImg.style.setProperty('top', `${Math.round(lh / 2 - (loupe.yPhoto + loupe.hPhoto / 2) * echelle)}px`);
      });
    }

    remplir(zone, enfants);
    consigne.textContent = 'La plaque est-elle bien lisible ?';
    consigne.classList.add('pf-apparait');
    piedVise.replaceWith(piedVerif);
  }

  function prendre() {
    decl.classList.add('pf-appui');
    setTimeout(() => decl.classList.remove('pf-appui'), 110);

    if (!video?.videoWidth || !video?.videoHeight) {
      choisirPhotoVehicule(afficherApercu, { capture: true, mobile: true });
      return;
    }

    // Calcul du cadrage exact du repère dans la vraie photo (object-fit: cover).
    const zRect = zone.getBoundingClientRect();
    const rRect = repere.getBoundingClientRect();
    const wVid = video.videoWidth;
    const hVid = video.videoHeight;
    const s = Math.max(zRect.width / wVid, zRect.height / hVid);
    const offX = (zRect.width - wVid * s) / 2;
    const offY = (zRect.height - hVid * s) / 2;
    const rx = rRect.left - zRect.left;
    const ry = rRect.top - zRect.top;
    const loupe = {
      xPhoto: (rx - offX) / s,
      yPhoto: (ry - offY) / s,
      wPhoto: rRect.width / s,
      hPhoto: rRect.height / s,
      wImg: wVid,
      hImg: hVid,
    };

    const canvas = document.createElement('canvas');
    canvas.width = wVid;
    canvas.height = hVid;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob || ferme) return;
      const fichier = new File([blob], `vehicule-${Date.now()}.jpg`, { type: 'image/jpeg' });
      afficherApercu(fichier, { origine: 'camera', loupe });
    }, 'image/jpeg', 0.9);
  }

  function utiliser() {
    if (!photoCourante) return;
    const { fichier, url } = photoCourante;
    const cible = typeof cibleBande === 'function' ? cibleBande() : cibleBande;
    const zRect = zone.getBoundingClientRect();
    const cRect = cible?.getBoundingClientRect?.();

    if (calme() || !cRect || !cRect.width || !cRect.height) {
      photoCourante = null;
      nettoyer(false);
      onPhoto(fichier, url);
      return;
    }

    // Vol de la photo vers la vignette de la bande.
    const vol = h('div vol', h('img', { src: url, alt: '' }));
    vol.style.setProperty('left', `${Math.round(zRect.left)}px`);
    vol.style.setProperty('top', `${Math.round(zRect.top)}px`);
    vol.style.setProperty('width', `${Math.round(zRect.width)}px`);
    vol.style.setProperty('height', `${Math.round(zRect.height)}px`);
    document.body.append(vol);

    ecran.classList.add('pf-part');
    requestAnimationFrame(() => {
      const sx = cRect.width / zRect.width;
      const sy = cRect.height / zRect.height;
      vol.style.setProperty('transform', `translate(${Math.round(cRect.left - zRect.left)}px, ${Math.round(cRect.top - zRect.top)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`);
      vol.style.setProperty('border-radius', `${Math.round(12 / Math.max(0.05, Math.min(sx, sy)))}px`);
    });

    photoCourante = null;
    setTimeout(() => {
      vol.remove();
      nettoyer(false);
      onPhoto(fichier, url);
    }, 480);
  }

  function demarrerCamera() {
    if (flux || demande || !navigator.mediaDevices?.getUserMedia) return;
    demande = true;
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } },
      audio: false,
    }).then((stream) => {
      demande = false;
      if (ferme || photoCourante || document.hidden) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      flux = stream;
      video = h('video cam-vue', { playsinline: true, 'aria-hidden': 'true' });
      video.muted = true;
      video.srcObject = stream;
      zone.prepend(video);
      video.play().catch(() => {});
      allume = false;
      flash.setAttribute('aria-pressed', 'false');
      flash.hidden = !stream.getVideoTracks()[0]?.getCapabilities?.().torch;
    }).catch(() => {
      demande = false;
      // Accès refusé ou HTTP non-localhost : le déclencheur ouvrira l'appareil du téléphone.
    });
  }

  decl.addEventListener('click', prendre);
  document.addEventListener('keydown', surTouche, true);
  document.addEventListener('visibilitychange', surVisibilite);

  remplir(zone, [...coins, repere, nomRep]);
  document.body.append(ecran);
  ecran.focus({ preventScroll: true });
  demarrerCamera();

  return { fermer };
}
