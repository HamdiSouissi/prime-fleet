// Utilitaires UI partagés pour l'envoi, l'aperçu et le téléchargement des documents.
// Lecture et aperçu passent exclusivement par fetch() + X-Requested-With + Blob URL
// (compatible OriginGuard strict et CSP img-src blob:), avec libération URL.revokeObjectURL.

import { ApiError, deleteDocument, documentDownloadUrl, getCsrf } from './api.js';
import {
  documentBadge,
  documentTypeLabel,
  el,
  formatFileSize,
  formatShortDate,
} from './format.js';
import {
  iconAlertDanger,
  iconClose,
  iconDownload,
  iconTrash,
  iconUpload,
} from './icons.js';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/heic',
  'image/heif',
]);
const ALLOWED_EXT = /\.(pdf|jpe?g|png|heic|heif)$/i;

const DOC_TYPES_VEHICULE = [
  { value: 'carte_grise', label: 'Carte grise' },
  { value: 'attestation_assurance', label: 'Assurance' },
  { value: 'controle_technique', label: 'Contrôle technique' },
  { value: 'constat', label: 'Constat' },
  { value: 'autre', label: 'Autre' },
];

const DOC_TYPES_CONDUCTEUR = [
  { value: 'permis_recto', label: 'Permis recto' },
  { value: 'permis_verso', label: 'Permis verso' },
  { value: 'attestation_fco', label: 'Attestation FCO' },
  { value: 'carte_conducteur', label: 'Carte conducteur' },
  { value: 'autre', label: 'Autre' },
];

/** Télécharge un document via fetch() avec en-tête PrimeFleet et retourne le Blob. */
export async function fetchDocumentBlob(id, { miniature = false, telecharger = false } = {}) {
  const url = documentDownloadUrl(id, { miniature, telecharger });
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'PrimeFleet' },
  });
  if (!response.ok) {
    let msg = 'Impossible d’ouvrir ce document.';
    try {
      const payload = await response.json();
      if (payload?.error?.message) {
        msg = payload.error.message;
      }
    } catch {
      // Réponse non JSON.
    }
    throw new ApiError('DOWNLOAD_FAILED', msg, response.status);
  }
  return response.blob();
}

/** Déclenche le téléchargement local d'un document via Blob URL temporaire. */
export async function downloadDocumentBlob(doc) {
  const blob = await fetchDocumentBlob(doc.id, { telecharger: true });
  const ext = doc.mime === 'application/pdf'
    ? 'pdf'
    : (doc.mime === 'image/png' ? 'png' : (doc.mime === 'image/heic' ? 'heic' : (doc.mime === 'image/heif' ? 'heif' : 'jpg')));
  const safeName = String(doc.nomAffiche || 'document').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^[-._]+|[-._]+$/g, '') || 'document';
  const objectUrl = URL.createObjectURL(blob);
  const link = el('a', { href: objectUrl, download: `${safeName}.${ext}` });
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function validateFileClient(file) {
  if (!file) {
    return { ok: false, title: 'Aucun fichier sélectionné', detail: 'Choisissez un fichier PDF, JPG ou PNG.' };
  }
  const typeOk = ALLOWED_MIME.has(String(file.type || '').toLowerCase()) || ALLOWED_EXT.test(String(file.name || ''));
  if (!typeOk) {
    return {
      ok: false,
      title: 'Format non accepté',
      detail: 'Seuls les formats PDF, JPG, PNG ou HEIC sont acceptés.',
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      title: 'Fichier trop lourd',
      detail: `« ${file.name} » fait ${formatFileSize(file.size)}. La limite est de 10 Mo par fichier.`,
    };
  }
  return { ok: true };
}

function uploadWithProgress(formData, onProgress, onXhr) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    if (typeof onXhr === 'function') {
      onXhr(xhr);
    }
    xhr.open('POST', '/api/index.php?action=documents.upload', true);
    xhr.withCredentials = true;
    xhr.setRequestHeader('X-Requested-With', 'PrimeFleet');
    const csrf = getCsrf();
    if (csrf !== '') {
      xhr.setRequestHeader('X-CSRF-Token', csrf);
    }
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    });
    xhr.addEventListener('load', () => {
      let payload = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        reject(new ApiError('INVALID_RESPONSE', 'Réponse serveur invalide.', xhr.status));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload?.ok === true) {
        resolve(payload.data);
      } else {
        reject(new ApiError(
          payload?.error?.code ?? 'REQUEST_FAILED',
          payload?.error?.message ?? 'Impossible d’envoyer le document.',
          xhr.status
        ));
      }
    });
    xhr.addEventListener('abort', () => {
      reject(new ApiError('ABORTED', 'Envoi annulé.', 0));
    });
    xhr.addEventListener('error', () => {
      reject(new ApiError('NETWORK_ERROR', 'Erreur réseau pendant l’envoi du document.', 0));
    });
    xhr.send(formData);
  });
}

/** Feuille « Ajouter un document » (Q6 / Q7 / Q8 desktop et QM6 / QM7 mobile). */
export function openAddDocumentSheet({ cibleType, cibleId, isMobile = false, onAdded }) {
  const types = cibleType === 'conducteur' ? DOC_TYPES_CONDUCTEUR : DOC_TYPES_VEHICULE;
  let selectedFile = null;
  let fileError = null;
  let uploading = false;
  let progress = 0;
  let currentXhr = null;

  let backdrop = null;
  let sheet = null;
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  const close = () => {
    if (currentXhr) {
      currentXhr.abort();
      currentXhr = null;
    }
    document.removeEventListener('keydown', onKeyDown, true);
    backdrop?.remove();
    sheet?.remove();
    if (opener && opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
  };

  document.addEventListener('keydown', onKeyDown, true);

  const fileInput = el('input', {
    type: 'file',
    accept: '.pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic,image/heif',
    hidden: true,
    onChange: () => {
      const f = fileInput.files?.[0] ?? null;
      handlePickedFile(f);
    },
  });

  const typeSelect = el('select', { className: isMobile ? '' : 'pf-inp is-lg', id: 'pf-doc-type' },
    types.map((t) => el('option', { value: t.value, textContent: t.label }))
  );
  const expInput = el('input', {
    type: 'date',
    id: 'pf-doc-exp',
    className: isMobile ? '' : 'pf-inp is-lg',
  });
  const nomInput = el('input', {
    type: 'text',
    id: 'pf-doc-nom',
    className: isMobile ? '' : 'pf-inp is-lg',
    maxLength: '120',
    placeholder: 'Ex. Attestation d’assurance 2027',
  });

  const zoneEl = el('div');
  const submitBtn = el('button', {
    type: 'submit',
    className: isMobile ? 'pf-mcta' : 'pf-btn',
    textContent: 'Ajouter le document',
  });

  function updateSubmitState() {
    const blocked = uploading || !selectedFile || Boolean(fileError);
    submitBtn.disabled = blocked;
    submitBtn.classList.toggle('is-off', blocked);
    submitBtn.textContent = uploading ? 'Envoi…' : 'Ajouter le document';
  }

  function renderZone() {
    zoneEl.textContent = '';

    if (fileError) {
      if (isMobile) {
        zoneEl.className = 'pf-mdz is-err';
        zoneEl.appendChild(el('span', { className: 'pf-eic-dng' }, [iconAlertDanger()]));
        zoneEl.appendChild(el('b', { textContent: fileError.title }));
        zoneEl.appendChild(el('span', { textContent: fileError.detail }));
        zoneEl.appendChild(el('button', {
          type: 'button',
          className: 'pf-alink-ink',
          textContent: 'Choisir un autre fichier',
          onClick: () => fileInput.click(),
        }));
      } else {
        zoneEl.className = 'pf-dz is-err';
        zoneEl.appendChild(el('span', { className: 'pf-eic-dng' }, [iconAlertDanger()]));
        zoneEl.appendChild(el('b', { textContent: fileError.title }));
        zoneEl.appendChild(el('span', { textContent: fileError.detail }));
        zoneEl.appendChild(el('button', {
          type: 'button',
          className: 'pf-alink-ink',
          textContent: 'Choisir un autre fichier',
          onClick: () => fileInput.click(),
        }));
      }
      updateSubmitState();
      return;
    }

    if (selectedFile) {
      const badge = documentBadge(selectedFile.type || (/\.pdf$/i.test(selectedFile.name) ? 'application/pdf' : 'image/jpeg'));
      const statusText = uploading
        ? `${formatFileSize(selectedFile.size)} · envoi en cours, ${progress} %`
        : formatFileSize(selectedFile.size);
      const cls = isMobile ? 'pf-mdz' : 'pf-dz is-file';
      zoneEl.className = cls;
      zoneEl.appendChild(el('div', { className: 'pf-fr2' }, [
        el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
        el('div', {}, [
          el('b', { textContent: selectedFile.name }),
          el('small', { textContent: statusText }),
        ]),
        uploading
          ? el('button', {
            type: 'button',
            className: 'pf-icon-btn pf-upload-cancel',
            'aria-label': 'Annuler l’envoi',
            onClick: () => {
              if (currentXhr) {
                currentXhr.abort();
                currentXhr = null;
              }
            },
          }, [iconClose()])
          : el('button', {
            type: 'button',
            className: 'pf-alink',
            textContent: 'Changer',
            onClick: () => fileInput.click(),
          }),
      ]));
      if (uploading) {
        const barFill = el('i');
        barFill.style.width = `${progress}%`;
        zoneEl.appendChild(el('div', { className: 'pf-pbar' }, [barFill]));
      }
      updateSubmitState();
      return;
    }

    if (isMobile) {
      zoneEl.className = 'pf-mdz is-pick';
      zoneEl.appendChild(el('span', { className: 'pf-eic-up' }, [iconUpload()]));
      zoneEl.appendChild(el('b', { textContent: 'Choisir un fichier' }));
      zoneEl.appendChild(el('small', { textContent: 'PDF, JPG ou PNG · 10 Mo maximum' }));
      zoneEl.onclick = () => fileInput.click();
    } else {
      zoneEl.className = 'pf-dz';
      zoneEl.appendChild(el('span', { className: 'pf-eic-up' }, [iconUpload()]));
      zoneEl.appendChild(el('b', { textContent: 'Glissez un fichier ici' }));
      zoneEl.appendChild(el('span', {}, [
        'ou ',
        el('button', {
          type: 'button',
          className: 'pf-alink-ink',
          textContent: 'choisissez-le sur votre ordinateur',
          onClick: () => fileInput.click(),
        }),
      ]));
      zoneEl.appendChild(el('small', { textContent: 'PDF, JPG ou PNG · 10 Mo maximum' }));
    }
    updateSubmitState();
  }

  function handlePickedFile(file) {
    const check = validateFileClient(file);
    if (!check.ok) {
      selectedFile = null;
      fileError = check;
    } else {
      selectedFile = file;
      fileError = null;
      if (nomInput.value.trim() === '') {
        nomInput.value = file.name.replace(/\.[^.]+$/, '').slice(0, 120);
      }
    }
    zoneEl.onclick = null;
    renderZone();
  }

  if (!isMobile) {
    zoneEl.addEventListener('dragover', (event) => {
      event.preventDefault();
      zoneEl.classList.add('is-drag');
    });
    zoneEl.addEventListener('dragleave', () => zoneEl.classList.remove('is-drag'));
    zoneEl.addEventListener('drop', (event) => {
      event.preventDefault();
      zoneEl.classList.remove('is-drag');
      const f = event.dataTransfer?.files?.[0] ?? null;
      if (f) {
        handlePickedFile(f);
      }
    });
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile || fileError || uploading) {
      return;
    }
    uploading = true;
    progress = 5;
    renderZone();

    const fd = new FormData();
    fd.append('cible_type', cibleType);
    fd.append('cible_id', cibleId);
    fd.append('type', typeSelect.value);
    fd.append('nom_affiche', nomInput.value.trim() || selectedFile.name.replace(/\.[^.]+$/, '').slice(0, 120));
    if (expInput.value.trim() !== '') {
      fd.append('date_expiration', expInput.value.trim());
    }
    fd.append('fichier', selectedFile);

    try {
      const data = await uploadWithProgress(fd, (pct) => {
        progress = Math.max(5, pct);
        renderZone();
      }, (xhr) => {
        currentXhr = xhr;
      });
      currentXhr = null;
      close();
      if (typeof onAdded === 'function') {
        onAdded(data?.document ?? null);
      }
    } catch (err) {
      currentXhr = null;
      uploading = false;
      progress = 0;
      if (err.code === 'ABORTED') {
        if (sheet?.isConnected) {
          renderZone();
        }
        return;
      }
      fileError = {
        title: 'Envoi refusé',
        detail: err.message || 'Impossible d’enregistrer ce document.',
      };
      renderZone();
    }
  };

  renderZone();

  if (isMobile) {
    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);
    const form = el('form', { onSubmit: handleSubmit }, [
      fileInput,
      zoneEl,
      wrap('pf-doc-type', 'Type de document', typeSelect),
      wrap('pf-doc-exp', 'Date d’expiration (facultative)', expInput),
      wrap('pf-doc-nom', 'Nom affiché', nomInput),
      submitBtn,
    ]);
    backdrop = el('div', { className: 'pf-sheetm-backdrop is-global', onClick: close });
    sheet = el('div', {
      className: 'pf-sheetm is-global',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Ajouter un document',
    }, [
      el('div', { className: 'pf-sheh' }, [
        el('button', { type: 'button', textContent: 'Annuler', onClick: close }),
        el('b', { textContent: 'Ajouter un document' }),
        el('span', { className: 'pf-sheh-sp' }),
      ]),
      form,
    ]);
    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    return;
  }

  const form = el('form', { onSubmit: handleSubmit }, [
    fileInput,
    zoneEl,
    el('div', { className: 'pf-f2 pf-mt-14' }, [
      el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-doc-type', textContent: 'Type de document' }), typeSelect]),
      el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-doc-exp', textContent: 'Date d’expiration (facultative)' }), expInput]),
    ]),
    el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-doc-nom', textContent: 'Nom affiché' }), nomInput]),
    el('div', { className: 'pf-shf' }, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: close }),
      el('span', { className: 'pf-spacer' }),
      submitBtn,
    ]),
  ]);

  backdrop = el('div', {
    className: 'pf-sheet-backdrop is-global',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Ajouter un document',
  }, [
    el('div', { className: 'pf-sheet' }, [
      el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Ajouter un document' })]),
      form,
    ]),
  ]);
  document.body.appendChild(backdrop);
}

/** Feuille « Aperçu du document » (Q9 desktop / QM8 mobile). */
export function openDocumentPreviewSheet({ doc, canDelete = false, isMobile = false, onDeleted }) {
  let blobUrl = null;
  let backdrop = null;
  let sheet = null;
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  const close = () => {
    document.removeEventListener('keydown', onKeyDown, true);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
    backdrop?.remove();
    sheet?.remove();
    if (opener && opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
  };

  document.addEventListener('keydown', onKeyDown, true);

  const badge = documentBadge(doc.mime);
  const previewBox = el('div', { className: isMobile ? 'pf-mprev' : 'pf-prev' }, [
    el('div', { className: 'pf-pg1' }, [
      el('div', { className: 'pf-pgh', textContent: documentTypeLabel(doc.type).toUpperCase() }),
      el('div', { className: 'pf-pgl2' }),
      el('div', { className: 'pf-pgl2 s' }),
      el('div', { className: 'pf-pgl2' }),
      el('div', { className: 'pf-pgl2 s' }),
    ]),
  ]);

  if (doc.mime === 'image/jpeg' || doc.mime === 'image/png') {
    fetchDocumentBlob(doc.id, { miniature: false }).then((blob) => {
      if (!previewBox.isConnected) {
        return;
      }
      blobUrl = URL.createObjectURL(blob);
      const img = el('img', {
        src: blobUrl,
        alt: doc.nomAffiche,
        className: 'pf-prev-img',
      });
      previewBox.replaceChildren(img);
    }).catch(() => {});
  }

  const handleDownload = async () => {
    errEl.hidden = true;
    try {
      await downloadDocumentBlob(doc);
    } catch (err) {
      errEl.textContent = err.message || 'Impossible de télécharger ce document.';
      errEl.hidden = false;
    }
  };

  const handleDelete = async () => {
    errEl.hidden = true;
    try {
      await deleteDocument(doc.id);
      close();
      if (typeof onDeleted === 'function') {
        onDeleted(doc);
      }
    } catch (err) {
      errEl.textContent = err.message || 'Impossible de supprimer ce document.';
      errEl.hidden = false;
    }
  };

  const rows = [
    ['Type', documentTypeLabel(doc.type)],
    ['Format', `${badge.label} · ${formatFileSize(doc.taille)}`],
    ['Ajouté le', formatShortDate(doc.creeLe)],
    ['Ajouté par', doc.ajoutePar || '—'],
    ['Expiration', doc.dateExpiration ? formatShortDate(doc.dateExpiration) : '—'],
  ];

  if (isMobile) {
    const metaGroup = el('div', { className: 'pf-mgrp' }, rows.map(([k, v]) => (
      el('div', { className: 'pf-mrow' }, [
        el('span', { className: 'pf-mrow-k', textContent: k }),
        el('span', { className: 'pf-mrow-v', textContent: v }),
      ])
    )));
    const actions = [
      el('button', { type: 'button', className: 'pf-mcta', textContent: 'Télécharger', onClick: handleDownload }),
    ];
    if (canDelete) {
      actions.push(el('button', {
        type: 'button',
        className: 'pf-link-danger-m',
        textContent: 'Supprimer',
        onClick: handleDelete,
      }));
    }
    backdrop = el('div', { className: 'pf-sheetm-backdrop is-global', onClick: close });
    sheet = el('div', {
      className: 'pf-sheetm is-global',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': doc.nomAffiche,
    }, [
      el('div', { className: 'pf-sheh' }, [
        el('span', { className: 'pf-sheh-sp' }),
        el('b', { textContent: doc.nomAffiche }),
        el('button', { type: 'button', textContent: 'Fermer', onClick: close }),
      ]),
      previewBox,
      metaGroup,
      errEl,
      el('div', { className: 'pf-mstack' }, actions),
    ]);
    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    return;
  }

  const infoCard = el('div', { className: 'pf-card pf-pvb-info' }, [
    el('h5', { textContent: doc.nomAffiche }),
    ...rows.map(([k, v]) => el('div', { className: 'pf-ln' }, [
      el('span', { className: 'pf-mut2', textContent: k }),
      el('b', { textContent: v }),
    ])),
  ]);

  const actionBtns = [
    el('button', { type: 'button', className: 'pf-btn', onClick: handleDownload }, [iconDownload(), 'Télécharger']),
  ];
  if (canDelete) {
    actionBtns.push(el('button', {
      type: 'button',
      className: 'pf-btn is-secondary is-danger-text',
      onClick: handleDelete,
    }, [iconTrash(), 'Supprimer']));
  }

  backdrop = el('div', {
    className: 'pf-sheet-backdrop is-global',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Aperçu du document',
  }, [
    el('div', { className: 'pf-sheet' }, [
      el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Aperçu du document' })]),
      el('div', { className: 'pf-pvb' }, [
        previewBox,
        el('div', { className: 'pf-pvb-side' }, [
          infoCard,
          el('div', { className: 'pf-pva' }, actionBtns),
          errEl,
        ]),
      ]),
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn', textContent: 'Fermer', onClick: close }),
      ]),
    ]),
  ]);

  document.body.appendChild(backdrop);
}
