// Feuilles de saisie conducteur (ordinateur S1–S5 et mobile SM3–SM8, M12–M16).
// Aucun attribut style en ligne (CSP), données externes via textContent, support hors ligne via IndexedDB.

import {
  createAnomalie,
  createPlein,
  createReleveKm,
  factureFichierUrl,
  getFacture,
  uploadFacture,
} from './api.js';
import { el, formatNumber } from './format.js';
import { iconAlert, iconCamera, iconCheck } from './icons.js';
import { ajouterEnAttente, genererClientId } from './offline-conducteur.js';

const CATEGORIES_ANOMALIE = [
  { value: 'voyant', label: 'Voyant' },
  { value: 'carrosserie', label: 'Carrosserie' },
  { value: 'pneus', label: 'Pneus' },
  { value: 'mecanique', label: 'Mécanique' },
  { value: 'autre', label: 'Autre' },
];

const GRAVITES = [
  { value: 'oui', label: 'Oui' },
  { value: 'a_voir_vite', label: 'À voir vite' },
  { value: 'non', label: 'Non' },
];

const CARBURANTS = [
  { value: 'gazole', label: 'Gazole' },
  { value: 'essence', label: 'Essence' },
  { value: 'electrique', label: 'Électrique' },
];

function nowLocalInput() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatEuros(centimes) {
  return `${(centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

export function showToastMobile(titre, sous = '') {
  const prev = document.querySelector('.pf-c5-toast');
  if (prev) prev.remove();
  const toast = el('div', { className: 'pf-c5-toast', role: 'status' }, [
    el('span', { className: 'pf-c5-toast-ck' }, [iconCheck()]),
    el('div', {}, [el('b', { textContent: titre }), sous ? el('span', { textContent: sous }) : null]),
  ]);
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

function mountOverlay(content, { mobile = false, onClose } = {}) {
  const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const backdrop = el('div', {
    className: mobile ? 'pf-sheet-backdrop is-mobile' : 'pf-sheet-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
  }, [content]);

  const fermer = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (typeof onClose === 'function') onClose();
    if (trigger && trigger.isConnected) trigger.focus();
  };

  const onKey = (ev) => {
    if (ev.key === 'Escape') {
      ev.stopPropagation();
      fermer();
    }
  };
  document.addEventListener('keydown', onKey);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) fermer();
  });

  document.body.appendChild(backdrop);
  return { fermer, backdrop };
}

function buildSegmented(options, initial, onChange) {
  let courant = initial;
  const btns = [];
  const wrap = el('div', { className: 'pf-segs', role: 'radiogroup' });
  options.forEach((opt) => {
    const b = el('button', {
      type: 'button',
      className: `pf-seg-btn${opt.value === courant ? ' is-on' : ''}`,
      textContent: opt.label,
      onClick: () => {
        courant = opt.value;
        btns.forEach((x) => x.classList.toggle('is-on', x === b));
        onChange(courant);
      },
    });
    btns.push(b);
    wrap.appendChild(b);
  });
  return wrap;
}

// ------------------------------------------------ S1 / S2 / SM3 : Kilométrage

export function openReleveKmSheet({ vehicule, gestionnaire, mobile = false, seuilEcartKm = 1500, onSaved }) {
  const dernierKm = Number(vehicule?.kilometrage ?? 0);
  const prenomGest = gestionnaire?.prenom || 'Votre gestionnaire';
  let valeurStr = '';
  let photoFile = null;
  let enAlerte = false;

  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const warnBox = el('div', { className: 'pf-c5-warn', hidden: true });
  const diffPill = el('span', { className: 'pf-c5-pill', hidden: true });
  const bigWrap = el('div', { className: 'pf-c5-big is-focus' });
  const kmInput = el('input', {
    type: 'text',
    inputMode: 'numeric',
    placeholder: formatNumber(dernierKm),
    'aria-label': 'Compteur du véhicule',
  });
  bigWrap.append(kmInput, el('small', { textContent: 'km' }));

  const dateInput = el('input', {
    type: 'datetime-local',
    className: 'pf-inp pf-c5-date-native',
    value: nowLocalInput(),
    hidden: true,
    'aria-label': 'Date et heure',
  });
  const formatDateFr = (isoLocal) => {
    if (!isoLocal) return 'Aujourd’hui';
    const [dPart, tPart] = String(isoLocal).split('T');
    const today = new Date().toISOString().slice(0, 10);
    const hier = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const h = (tPart || '').slice(0, 5);
    if (dPart === today) return `Aujourd’hui, ${h}`;
    if (dPart === hier) return `Hier, ${h}`;
    const [y, m, d] = dPart.split('-');
    return `${d}/${m}/${y}, ${h}`;
  };
  const dateText = el('span', { textContent: formatDateFr(dateInput.value) });
  const dateBtn = el('button', {
    type: 'button',
    className: 'pf-c5-date-btn',
    onClick: () => {
      if (typeof dateInput.showPicker === 'function') {
        dateInput.hidden = false;
        try { dateInput.showPicker(); } catch { dateInput.focus(); }
      } else {
        dateInput.hidden = !dateInput.hidden;
        if (!dateInput.hidden) dateInput.focus();
      }
    },
  }, [dateText, el('span', { className: 'pf-c5-date-chev', textContent: '⌄' })]);
  dateInput.addEventListener('change', () => {
    dateText.textContent = formatDateFr(dateInput.value);
    dateInput.hidden = true;
  });
  dateInput.addEventListener('blur', () => { dateInput.hidden = true; });

  const photoInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic', hidden: true });
  const photoLabel = el('span', { textContent: 'Glissez une photo' });
  photoInput.addEventListener('change', () => {
    photoFile = photoInput.files?.[0] || null;
    photoLabel.textContent = photoFile ? photoFile.name : 'Glissez une photo';
  });

  const btnEnvoyer = el('button', { type: 'button', className: 'pf-btn', textContent: 'Enregistrer' });
  const btnForcer = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Envoyer quand même', hidden: true });
  const btnAnnuler = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });
  const piedNote = el('span', { className: 'pf-mut2', textContent: `${prenomGest} voit le relevé tout de suite.` });

  const actualiserApercu = () => {
    const digits = kmInput.value.replace(/\D/g, '');
    valeurStr = digits;
    const val = digits === '' ? null : Number(digits);
    enAlerte = false;
    bigWrap.classList.remove('is-warn');
    warnBox.hidden = true;
    btnForcer.hidden = true;
    piedNote.hidden = false;
    btnEnvoyer.textContent = 'Enregistrer';

    if (val === null) {
      diffPill.hidden = true;
      return;
    }
    const ecart = val - dernierKm;
    if (ecart < 0) {
      enAlerte = true;
      bigWrap.classList.add('is-warn');
      diffPill.hidden = true;
      piedNote.hidden = true;
      warnBox.hidden = false;
      warnBox.replaceChildren(
        iconAlert(),
        el('div', {}, [
          el('b', { textContent: `C’est ${formatNumber(Math.abs(ecart))} km de moins que votre dernière saisie` }),
          el('span', { textContent: `Dernière saisie : ${formatNumber(dernierKm)} km. Vérifiez le chiffre du compteur. Si le compteur a été changé, envoyez quand même : ${prenomGest} vérifiera.` }),
        ])
      );
      btnForcer.hidden = false;
      btnEnvoyer.textContent = 'Corriger';
    } else if (ecart > seuilEcartKm) {
      enAlerte = true;
      bigWrap.classList.add('is-warn');
      diffPill.hidden = true;
      piedNote.hidden = true;
      warnBox.hidden = false;
      warnBox.replaceChildren(
        iconAlert(),
        el('div', {}, [
          el('b', { textContent: `+${formatNumber(ecart)} km d’un coup` }),
          el('span', { textContent: `Dernière saisie : ${formatNumber(dernierKm)} km. Vérifiez le chiffre ou envoyez quand même pour vérification.` }),
        ])
      );
      btnForcer.hidden = false;
      btnEnvoyer.textContent = 'Corriger';
    } else {
      diffPill.hidden = false;
      diffPill.textContent = `+${formatNumber(ecart)} km depuis la dernière saisie`;
    }
  };

  kmInput.addEventListener('input', actualiserApercu);

  const envoyer = async (forcer) => {
    const val = valeurStr === '' ? NaN : Number(valeurStr);
    if (!Number.isFinite(val) || val < 0) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = 'Indiquez un kilométrage valide.';
      return;
    }
    if (enAlerte && !forcer) {
      kmInput.focus();
      kmInput.select();
      return;
    }
    const payload = {
      valeur: val,
      releve_le: dateInput.value ? dateInput.value.replace('T', ' ') : undefined,
      forcer: Boolean(forcer),
      client_id: genererClientId(),
    };
    btnEnvoyer.disabled = true;
    btnForcer.disabled = true;

    if (!navigator.onLine) {
      await ajouterEnAttente({
        type: 'kilometrage',
        payload,
        fichiers: photoFile ? [photoFile] : [],
        resume: `Kilométrage · ${formatNumber(val)} km`,
      });
      fermer();
      if (mobile) showToastMobile('Enregistré hors ligne', `${formatNumber(val)} km · partira au retour du réseau`);
      if (typeof onSaved === 'function') onSaved({ horsLigne: true, valeur: val });
      return;
    }

    try {
      const data = await createReleveKm(payload, photoFile);
      fermer();
      const ecart = val - dernierKm;
      if (mobile) {
        showToastMobile(
          forcer ? 'Relevé envoyé pour vérification' : 'Kilométrage enregistré',
          `${formatNumber(val)} km${ecart >= 0 && !forcer ? ` · +${formatNumber(ecart)} km` : ''}`
        );
      }
      if (typeof onSaved === 'function') onSaved(data);
    } catch (err) {
      btnEnvoyer.disabled = false;
      btnForcer.disabled = false;
      if (err?.code === 'KM_A_VERIFIER') {
        enAlerte = true;
        actualiserApercu();
        return;
      }
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible d’enregistrer le relevé.';
    }
  };

  btnEnvoyer.addEventListener('click', () => envoyer(false));
  btnForcer.addEventListener('click', () => envoyer(true));

  const keypad = mobile ? el('div', { className: 'pf-c5-keypad' }, [
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => {
      if (k === '') return el('span', { className: 'pf-c5-key is-empty' });
      return el('button', {
        type: 'button',
        className: 'pf-c5-key',
        textContent: k,
        onClick: () => {
          kmInput.value = k === '⌫' ? kmInput.value.slice(0, -1) : `${kmInput.value}${k}`;
          actualiserApercu();
        },
      });
    }),
  ]) : null;

  const sheet = el('div', { className: mobile ? 'pf-sheet-m is-fullscreen' : 'pf-sheet pf-glass' }, [
    mobile
      ? el('div', { className: 'pf-sheh' }, [
        btnAnnuler,
        el('b', { textContent: 'Kilométrage' }),
        el('span', { textContent: '' }),
      ])
      : el('div', { className: 'pf-shh' }, [
        el('h3', { textContent: 'Saisir le kilométrage' }),
        el('span', { className: 'pf-mut2', textContent: `${vehicule.marque} ${vehicule.modele} · ${vehicule.plaque}` }),
      ]),
    el('div', { className: 'pf-fld' }, [
      !mobile ? el('label', { textContent: 'Compteur du véhicule' }) : null,
      bigWrap,
    ]),
    el('div', { className: 'pf-c5-center' }, [diffPill]),
    el('p', { className: 'pf-hlp pf-c5-center', textContent: `Dernière saisie : ${formatNumber(dernierKm)} km` }),
    warnBox,
    !mobile ? el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date et heure' }), dateBtn, dateInput]),
      el('div', { className: 'pf-fld' }, [
        el('label', { textContent: 'Photo du compteur (facultatif)' }),
        el('div', { className: 'pf-drop2' }, [
          photoLabel,
          photoInput,
          el('button', { type: 'button', className: 'pf-link-btn', textContent: 'Choisir', onClick: () => photoInput.click() }),
        ]),
      ]),
    ]) : null,
    mobile ? el('div', { className: 'pf-shf2' }, [btnForcer, btnEnvoyer]) : null,
    keypad,
    feedback,
    !mobile ? el('div', { className: 'pf-shf2' }, [
      piedNote,
      el('span', { className: 'pf-sp' }),
      btnAnnuler,
      btnForcer,
      btnEnvoyer,
    ]) : null,
  ]);

  const { fermer } = mountOverlay(sheet, { mobile });
  btnAnnuler.addEventListener('click', fermer);
  kmInput.focus();
}

// --------------------------------------------------- S3 / M13 : Ajouter un plein

export function openPleinSheet({ vehicule, mobile = false, onSaved }) {
  const dernierKm = Number(vehicule?.kilometrage ?? 0);
  let carburant = 'gazole';
  let factureId = null;

  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const litresInput = el('input', { type: 'text', inputMode: 'decimal', className: 'pf-inp', placeholder: '52,30' });
  const montantInput = el('input', { type: 'text', inputMode: 'decimal', className: 'pf-inp', placeholder: '94,92' });
  const kmInput = el('input', { type: 'number', min: '0', max: '5000000', className: 'pf-inp', placeholder: String(dernierKm) });
  const stationInput = el('input', { type: 'text', maxLength: '120', className: 'pf-inp', placeholder: 'Total Énergies, Bobigny' });
  const dateInput = el('input', { type: 'datetime-local', className: 'pf-inp pf-c5-date-native', value: nowLocalInput(), hidden: true });
  const formatDatePlein = (isoLocal) => {
    if (!isoLocal) return 'Aujourd’hui';
    const [dPart, tPart] = String(isoLocal).split('T');
    const today = new Date().toISOString().slice(0, 10);
    const hier = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const h = (tPart || '').slice(0, 5);
    if (dPart === today) return `Aujourd’hui, ${h}`;
    if (dPart === hier) return `Hier, ${h}`;
    const [y, m, d] = dPart.split('-');
    return `${d}/${m}/${y}, ${h}`;
  };
  const datePleinText = el('span', { textContent: formatDatePlein(dateInput.value) });
  const datePleinBtn = el('button', {
    type: 'button',
    className: 'pf-c5-date-btn',
    onClick: () => {
      if (typeof dateInput.showPicker === 'function') {
        dateInput.hidden = false;
        try { dateInput.showPicker(); } catch { dateInput.focus(); }
      } else {
        dateInput.hidden = !dateInput.hidden;
        if (!dateInput.hidden) dateInput.focus();
      }
    },
  }, [datePleinText, el('span', { className: 'pf-c5-date-chev', textContent: '⌄' })]);
  dateInput.addEventListener('change', () => { datePleinText.textContent = formatDatePlein(dateInput.value); dateInput.hidden = true; });
  dateInput.addEventListener('blur', () => { dateInput.hidden = true; });

  const consoNote = el('span', { className: 'pf-mut2', textContent: 'Consommation calculée avec le compteur' });

  const majConso = () => {
    const l = Number(litresInput.value.replace(',', '.'));
    const k = Number(kmInput.value);
    if (l > 0 && k > dernierKm && dernierKm > 0) {
      const c = (l / (k - dernierKm)) * 100;
      if (c > 0 && c < 100) {
        consoNote.textContent = `Consommation calculée : ${c.toFixed(1).replace('.', ',')} L/100 km`;
        return;
      }
    }
    consoNote.textContent = 'Consommation calculée avec le compteur';
  };
  litresInput.addEventListener('input', majConso);
  kmInput.addEventListener('input', majConso);

  const factInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,application/pdf', hidden: true });
  const factStatus = el('span', { textContent: 'Glissez la photo de la facture : elle est lue et jointe au plein.' });
  factInput.addEventListener('change', async () => {
    const f = factInput.files?.[0];
    if (!f) return;
    if (!navigator.onLine) {
      factStatus.textContent = 'Facture disponible dès le retour du réseau.';
      return;
    }
    factStatus.textContent = 'Envoi et lecture de la facture…';
    try {
      const res = await uploadFacture(f, { lire: true });
      factureId = res?.facture?.id || null;
      factStatus.textContent = `Facture jointe : ${f.name}`;
    } catch (err) {
      factStatus.textContent = err?.message || 'Impossible de joindre cette facture.';
    }
  });

  const btnSave = el('button', { type: 'button', className: 'pf-btn', textContent: 'Enregistrer le plein' });
  const btnCancel = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });

  btnSave.addEventListener('click', async () => {
    const litres = Number(litresInput.value.replace(',', '.'));
    const montant = Number(montantInput.value.replace(',', '.'));
    if (!Number.isFinite(litres) || litres <= 0) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = 'Indiquez une quantité valide.';
      return;
    }
    if (!Number.isFinite(montant) || montant <= 0) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = 'Indiquez un montant TTC valide.';
      return;
    }
    const montantCentimes = Math.round(montant * 100);
    const payload = {
      carburant,
      litres: Number(litres.toFixed(2)),
      montant_centimes: montantCentimes,
      compteur: kmInput.value.trim() !== '' ? Number(kmInput.value) : null,
      station: stationInput.value.trim() || null,
      plein_le: dateInput.value ? dateInput.value.replace('T', ' ') : undefined,
      facture_id: factureId,
      client_id: genererClientId(),
    };
    btnSave.disabled = true;

    if (!navigator.onLine) {
      await ajouterEnAttente({
        type: 'plein',
        payload,
        resume: `Plein · ${litres.toFixed(2).replace('.', ',')} L · ${formatEuros(montantCentimes)}`,
      });
      fermer();
      if (mobile) showToastMobile('Plein enregistré hors ligne', `${formatEuros(montantCentimes)} · partira au retour du réseau`);
      if (typeof onSaved === 'function') onSaved({ horsLigne: true });
      return;
    }

    try {
      const data = await createPlein(payload);
      fermer();
      if (mobile) showToastMobile('Plein enregistré', `${litres.toFixed(2).replace('.', ',')} L · ${formatEuros(montantCentimes)}`);
      if (typeof onSaved === 'function') onSaved(data);
    } catch (err) {
      btnSave.disabled = false;
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible d’enregistrer le plein.';
    }
  });

  const sheet = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass' }, [
    el('div', { className: 'pf-shh' }, [
      el('h3', { textContent: 'Ajouter un plein' }),
      el('span', { className: 'pf-mut2', textContent: `${vehicule.marque} ${vehicule.modele} · ${vehicule.plaque}` }),
    ]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Carburant' }),
      buildSegmented(CARBURANTS, carburant, (v) => { carburant = v; }),
    ]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Litres' }), litresInput]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Montant TTC' }), montantInput]),
    ]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [
        el('label', { textContent: 'Compteur' }),
        el('div', { className: 'pf-c5-km-inp' }, [kmInput, el('span', { textContent: 'km' })]),
        el('small', { className: 'pf-hlp', textContent: `Dernière saisie : ${formatNumber(dernierKm)} km` }),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Station' }), stationInput]),
    ]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date' }), datePleinBtn, dateInput]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Facture (facultatif)' }),
      el('div', { className: 'pf-drop2' }, [
        factStatus,
        factInput,
        el('button', { type: 'button', className: 'pf-link-btn', textContent: 'Choisir', onClick: () => factInput.click() }),
      ]),
    ]),
    feedback,
    el('div', { className: 'pf-shf2' }, [consoNote, el('span', { className: 'pf-sp' }), btnCancel, btnSave]),
  ]);

  const { fermer } = mountOverlay(sheet, { mobile });
  btnCancel.addEventListener('click', fermer);
  litresInput.focus();
}

// ------------------------------------------- S4 / M15 / SM8 : Signaler une anomalie

export function openAnomalieSheet({ vehicule, gestionnaire, mobile = false, onSaved }) {
  const prenomGest = gestionnaire?.prenom || 'Votre gestionnaire';
  let categorie = 'voyant';
  let gravite = 'oui';
  const photos = [];

  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const descInput = el('textarea', {
    className: 'pf-inp',
    rows: '3',
    maxLength: '500',
    placeholder: 'Voyant pression des pneus allumé depuis ce matin.',
  });
  const kmInput = el('input', {
    type: 'number',
    min: '0',
    max: '5000000',
    className: 'pf-inp',
    value: String(vehicule.kilometrage ?? 0),
  });

  const fileInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic', multiple: true, hidden: true });
  const thumbs = el('div', { className: 'pf-c5-ths' });

  const renderThumbs = () => {
    thumbs.replaceChildren();
    photos.forEach((f, idx) => {
      const url = URL.createObjectURL(f);
      const box = el('span', { className: 'pf-c5-th' }, [
        el('img', { src: url, alt: f.name, onLoad: () => URL.revokeObjectURL(url) }),
        el('button', {
          type: 'button',
          className: 'pf-c5-th-del',
          textContent: '×',
          'aria-label': 'Retirer cette photo',
          onClick: () => { photos.splice(idx, 1); renderThumbs(); },
        }),
      ]);
      thumbs.appendChild(box);
    });
    if (photos.length < 5) {
      thumbs.appendChild(el('button', {
        type: 'button',
        className: 'pf-c5-th is-add',
        onClick: () => fileInput.click(),
      }, [iconCamera(), el('span', { textContent: 'Ajouter' })]));
    }
  };
  fileInput.addEventListener('change', () => {
    Array.from(fileInput.files || []).forEach((f) => {
      if (photos.length < 5) photos.push(f);
    });
    fileInput.value = '';
    renderThumbs();
  });
  renderThumbs();

  const btnSend = el('button', { type: 'button', className: 'pf-btn', textContent: 'Envoyer à mon gestionnaire' });
  const btnCancel = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });

  const afficherConfirmationMobile = (anomalie) => {
    const catLib = CATEGORIES_ANOMALIE.find((c) => c.value === anomalie.categorie)?.label || 'Anomalie';
    const done = el('div', { className: 'pf-sheet-m' }, [
      el('div', { className: 'pf-c5-done' }, [
        el('span', { className: 'pf-c5-done-ck' }, [iconCheck()]),
        el('h3', { textContent: `${prenomGest} est prévenue` }),
        el('p', { textContent: `Votre signalement${anomalie.nbPhotos > 0 ? ` et ses ${anomalie.nbPhotos} photo${anomalie.nbPhotos > 1 ? 's' : ''}` : ''} sont arrivés. Sa réponse s’affichera dans « Mon historique ».` }),
        anomalie.gravite === 'non' ? el('div', { className: 'pf-c5-warn is-r' }, [
          iconAlert(),
          el('div', {}, [
            el('b', { textContent: 'Vous ne pouvez pas rouler' }),
            el('span', { textContent: `Laissez le véhicule à l’arrêt. ${prenomGest} a aussi reçu un e-mail.` }),
          ]),
        ]) : null,
        el('div', { className: 'pf-box' }, [
          el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Anomalie' }), el('span', { textContent: `${catLib} · ${anomalie.description}` })]),
          el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Véhicule' }), el('span', { textContent: `${vehicule.marque} ${vehicule.modele}` })]),
          el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Compteur' }), el('span', { textContent: `${formatNumber(anomalie.compteur ?? vehicule.kilometrage)} km` })]),
        ]),
        el('button', { type: 'button', className: 'pf-mcta', textContent: 'Revenir à l’accueil', onClick: () => fermerDone() }),
      ]),
    ]);
    const { fermer: fermerDone } = mountOverlay(done, { mobile: true });
  };

  btnSend.addEventListener('click', async () => {
    const description = descInput.value.trim();
    if (description.length < 3) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = 'Décrivez brièvement ce que vous constatez.';
      return;
    }
    const payload = {
      categorie,
      description,
      gravite,
      compteur: kmInput.value.trim() !== '' ? Number(kmInput.value) : vehicule.kilometrage,
      client_id: genererClientId(),
    };
    btnSend.disabled = true;

    if (!navigator.onLine) {
      await ajouterEnAttente({
        type: 'anomalie',
        payload,
        fichiers: [...photos],
        resume: `Anomalie · ${description.slice(0, 42)}`,
      });
      fermer();
      if (mobile) showToastMobile('Anomalie enregistrée hors ligne', 'Partira automatiquement au retour du réseau');
      if (typeof onSaved === 'function') onSaved({ horsLigne: true });
      return;
    }

    try {
      const data = await createAnomalie(payload, photos);
      fermer();
      if (mobile && data?.anomalie) {
        afficherConfirmationMobile(data.anomalie);
      }
      if (typeof onSaved === 'function') onSaved(data);
    } catch (err) {
      btnSend.disabled = false;
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible d’envoyer le signalement.';
    }
  });

  const sheet = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass' }, [
    el('div', { className: 'pf-shh' }, [
      el('h3', { textContent: 'Signaler une anomalie' }),
      el('span', { className: 'pf-mut2', textContent: `${vehicule.marque} ${vehicule.modele} · ${vehicule.plaque}` }),
    ]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Catégorie' }),
      buildSegmented(CATEGORIES_ANOMALIE, categorie, (v) => { categorie = v; }),
    ]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Ce que vous constatez' }), descInput]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Photos (jusqu’à 5)' }), thumbs, fileInput]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Pouvez-vous rouler ?' }),
      buildSegmented(GRAVITES, gravite, (v) => { gravite = v; }),
    ]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [
        el('label', { textContent: 'Véhicule' }),
        el('div', { className: 'pf-inp is-static', textContent: `${vehicule.marque} ${vehicule.modele} · ${vehicule.plaque}` }),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Compteur' }), kmInput]),
    ]),
    feedback,
    el('div', { className: 'pf-shf2' }, [
      el('span', { className: 'pf-mut2', textContent: `${prenomGest}, votre gestionnaire, est prévenue tout de suite.` }),
      btnCancel,
      btnSend,
    ]),
  ]);

  const { fermer } = mountOverlay(sheet, { mobile });
  btnCancel.addEventListener('click', fermer);
  descInput.focus();
}

// ----------------------------------------- S5 / SM6 / SM7 : Envoyer une facture

export function openFactureConducteurSheet({ gestionnaire, mobile = false, initialFile = null, onSaved }) {
  const prenomGest = gestionnaire?.prenom || 'Votre gestionnaire';
  let timer = null;
  let factureCourante = null;

  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const preview = el('div', { className: 'pf-fld' });
  const etatBox = el('div', { className: 'pf-box' });
  const fileInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,application/pdf', hidden: true });
  const btnChanger = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: mobile ? 'Reprendre la photo' : 'Changer de photo', onClick: () => fileInput.click() });
  const btnSansAttendre = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Envoyer sans attendre', hidden: true });
  const btnTerminer = el('button', { type: 'button', className: 'pf-btn', textContent: 'Envoyer la facture', disabled: true });
  const btnAnnuler = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });

  const arreterSondage = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const afficherChampsGrises = (f = null) => el('div', { className: 'pf-box' }, [
    el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Type de dépense' }), el('span', { className: 'pf-mut2', textContent: f?.categorie || '—' })]),
    el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Fournisseur' }), el('span', { className: 'pf-mut2', textContent: f?.fournisseur || '—' })]),
    el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Date' }), el('span', { className: 'pf-mut2', textContent: f?.dateFacture || '—' })]),
    el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Litres' }), el('span', { className: 'pf-mut2', textContent: f?.litres != null ? `${String(f.litres).replace('.', ',')} L` : '—' })]),
    el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Montant TTC' }), el('span', { className: 'pf-mut2', textContent: f?.montantCentimes != null ? formatEuros(f.montantCentimes) : '—' })]),
  ]);

  const afficherEtat = (f) => {
    factureCourante = f;
    if (f.statut === 'en_lecture') {
      etatBox.replaceChildren(
        el('div', { className: 'pf-c5-read-box' }, [
          el('b', { textContent: 'Lecture de la facture…' }),
          el('span', { textContent: 'De quelques secondes à une minute. Les champs se remplissent tout seuls.' }),
        ]),
        afficherChampsGrises(null)
      );
      btnSansAttendre.hidden = false;
      btnTerminer.disabled = true;
    } else if (f.statut === 'illisible') {
      etatBox.replaceChildren(
        el('div', { className: 'pf-c5-warn' }, [
          iconAlert(),
          el('div', {}, [
            el('b', { textContent: 'Facture illisible' }),
            el('span', { textContent: `La photo est floue : le montant n’a pas pu être lu. ${prenomGest} saisira la dépense à partir de la photo.` }),
          ]),
        ]),
        afficherChampsGrises(f)
      );
      btnSansAttendre.hidden = true;
      btnTerminer.textContent = 'Envoyer quand même';
      btnTerminer.disabled = false;
    } else {
      etatBox.replaceChildren(afficherChampsGrises(f));
      btnSansAttendre.hidden = true;
      btnTerminer.textContent = 'Envoyer la facture';
      btnTerminer.disabled = false;
    }
  };

  const envoyerFichier = async (file) => {
    arreterSondage();
    feedback.textContent = '';
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      preview.replaceChildren(el('img', { className: 'pf-c5-fact-img', src: url, alt: file.name, onLoad: () => URL.revokeObjectURL(url) }), btnChanger);
    } else {
      preview.replaceChildren(el('div', { className: 'pf-box', textContent: file.name }), btnChanger);
    }
    afficherEtat({ statut: 'en_lecture' });
    try {
      const res = await uploadFacture(file, { lire: true });
      const f = res?.facture;
      if (!f) return;
      afficherEtat(f);
      if (f.statut === 'en_lecture') {
        timer = window.setInterval(async () => {
          try {
            const maj = await getFacture(f.id);
            if (maj?.facture && maj.facture.statut !== 'en_lecture') {
              arreterSondage();
              afficherEtat(maj.facture);
            }
          } catch {
            arreterSondage();
          }
        }, 2500);
      }
    } catch (err) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible d’envoyer cette facture.';
    }
  };

  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (f) envoyerFichier(f);
  });

  const finir = () => {
    arreterSondage();
    fermer();
    if (mobile) showToastMobile('Facture envoyée', `${prenomGest} vérifiera la lecture.`);
    if (typeof onSaved === 'function') onSaved(factureCourante);
  };
  btnSansAttendre.addEventListener('click', finir);
  btnTerminer.addEventListener('click', finir);

  const bodyGrid = mobile
    ? el('div', {}, [preview, etatBox])
    : el('div', { className: 'pf-c5-fact-grid' }, [preview, etatBox]);

  const sheet = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass is-wide' }, [
    el('div', { className: 'pf-shh' }, [
      el('h3', { textContent: mobile ? 'Facture' : 'Envoyer une facture' }),
    ]),
    fileInput,
    bodyGrid,
    feedback,
    el('div', { className: 'pf-shf2' }, [
      el('span', { className: 'pf-mut2', textContent: `${prenomGest} vérifiera la lecture.` }),
      el('span', { className: 'pf-sp' }),
      btnAnnuler,
      btnSansAttendre,
      btnTerminer,
    ]),
  ]);

  const { fermer } = mountOverlay(sheet, { mobile, onClose: arreterSondage });
  btnAnnuler.addEventListener('click', fermer);

  if (initialFile) {
    envoyerFichier(initialFile);
  } else {
    preview.replaceChildren(
      el('button', {
        type: 'button',
        className: 'pf-c5-fact-drop',
        onClick: () => fileInput.click(),
      }, [
        iconCamera(),
        el('b', { textContent: 'Photo ou fichier PDF' }),
        el('span', { textContent: '10 Mo max · JPG, PNG, HEIC, PDF' }),
      ])
    );
    etatBox.replaceChildren(
      el('div', { className: 'pf-c5-read-box' }, [
        el('b', { textContent: 'Lecture de la facture…' }),
        el('span', { textContent: 'De quelques secondes à une minute. Les champs se remplissent tout seuls.' }),
      ]),
      afficherChampsGrises(null)
    );
  }
}
