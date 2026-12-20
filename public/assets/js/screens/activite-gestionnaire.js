// Écrans gestionnaire Phase 5 :
// - S9 : Vue « Activité » de l'accueil, widget « Ce mois · kilomètres » et notifications
// - S10 / SM15 : Anomalie reçue (photos, réponse, prise en charge, RDV, régler)
// - S11 / SM16 : Marquer une anomalie réglée (avec coût -> dépense Réparations)
// - S12 / SM17 : Fiche véhicule, onglet Activité (relevé à vérifier, 14 jours km, événements)
// - S13 : Fiche conducteur, onglet Activité (régularité, envois)
// - S14 / SM18 : Réglages, Application conducteur (lien, droits, kilométrage, installations)
// - SM14 : Activité des conducteurs (mobile)

import {
  anomaliePhotoUrl,
  corrigerReleveKm,
  envoyerLienApplication,
  getActiviteConducteur,
  getActiviteVehicule,
  getAnomalie,
  getApplicationConducteur,
  listActivite,
  prendreEnChargeAnomalie,
  reglerAnomalie,
  relancerKmConducteur,
  repondreAnomalie,
  saveApplicationConducteur,
  uploadFacture,
} from '../api.js';
import { el, formatDayMonth, formatNumber, formatShortDate } from '../format.js';
import { iconAlert, iconClock, iconFuel, iconInvoice, iconSpeedometer } from '../icons.js';
import { interrupteur } from './reglages-echeances.js';

const CAT_ANOMALIE = {
  voyant: 'Voyant',
  carrosserie: 'Carrosserie',
  pneus: 'Pneus',
  mecanique: 'Mécanique',
  autre: 'Autre',
};

const GRAVITE_BADGE = {
  non: { label: 'Ne roule pas', cls: 'is-r' },
  a_voir_vite: { label: 'À voir vite', cls: 'is-a' },
  oui: { label: 'Peut rouler', cls: 'is-n' },
};

function euros(centimes) {
  if (centimes == null) return '—';
  return `${(centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

function nomCourt(u) {
  if (!u) return 'Conducteur';
  const n = (u.nom || '').trim();
  return n ? `${u.prenom} ${n[0].toUpperCase()}.` : u.prenom;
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
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) fermer(); });
  document.body.appendChild(backdrop);
  return { fermer };
}

function hauteurClasse(val, maxVal) {
  if (maxVal <= 0 || val <= 0) return 'pf-c5-h-0';
  const pct = Math.min(100, Math.round((val / maxVal) * 100));
  const step = Math.round(pct / 10) * 10;
  return `pf-c5-h-${step}`;
}

function buildQrVisual(texte) {
  // Motif matriciel déterministe 9x9 en SVG pur (aucun service externe, aucune lib tierce).
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 21 21');
  svg.setAttribute('class', 'pf-c5-qr-svg');
  svg.setAttribute('aria-hidden', 'true');
  let hash = 2166136261;
  for (let i = 0; i < texte.length; i++) {
    hash ^= texte.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rect = (x, y, w = 1, h = 1) => {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', String(x));
    r.setAttribute('y', String(y));
    r.setAttribute('width', String(w));
    r.setAttribute('height', String(h));
    r.setAttribute('fill', '#0A0A0A');
    svg.appendChild(r);
  };
  // 3 coins repères façon QR.
  [[0, 0], [14, 0], [0, 14]].forEach(([ox, oy]) => {
    rect(ox, oy, 7, 1); rect(ox, oy + 6, 7, 1);
    rect(ox, oy, 1, 7); rect(ox + 6, oy, 1, 7);
    rect(ox + 2, oy + 2, 3, 3);
  });
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const inCorner = (x < 8 && y < 8) || (x >= 13 && y < 8) || (x < 8 && y >= 13);
      if (inCorner) continue;
      const bit = ((hash >>> ((x * 5 + y * 3) % 24)) ^ (x * 7 + y * 11)) & 1;
      if (bit === 1) rect(x, y, 1, 1);
    }
  }
  return svg;
}

// ----------------------------------------- S12 / S9 : Correction d'un relevé km

export function openCorrigerReleveModal(releve, { mobile = false, onSaved }) {
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const input = el('input', {
    type: 'number',
    min: '0',
    max: '5000000',
    className: 'pf-inp',
    value: String(releve.valeurProbable ?? releve.valeurPrecedente ?? releve.valeur),
  });
  const btnValider = el('button', { type: 'button', className: 'pf-btn', textContent: 'Enregistrer la valeur' });
  const btnCompteur = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Le compteur a été changé' });
  const btnAnnuler = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });

  const soumettre = async (mode) => {
    btnValider.disabled = true;
    btnCompteur.disabled = true;
    try {
      await corrigerReleveKm({
        id: releve.id,
        mode,
        valeur: mode === 'corriger' ? Number(input.value) : undefined,
      });
      fermer();
      if (typeof onSaved === 'function') onSaved();
    } catch (err) {
      btnValider.disabled = false;
      btnCompteur.disabled = false;
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible de corriger ce relevé.';
    }
  };
  btnValider.addEventListener('click', () => soumettre('corriger'));
  btnCompteur.addEventListener('click', () => soumettre('compteur_change'));

  const sheet = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass' }, [
    el('div', { className: 'pf-shh' }, [
      el('h3', { textContent: 'Vérifier le kilométrage' }),
      el('span', { className: 'pf-mut2', textContent: `${formatNumber(releve.valeur)} km saisis` }),
    ]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Valeur corrigée (km)' }),
      input,
      releve.valeurPrecedente != null
        ? el('small', { className: 'pf-hlp', textContent: `Dernière saisie valide : ${formatNumber(releve.valeurPrecedente)} km` })
        : null,
    ]),
    feedback,
    el('div', { className: 'pf-shf2' }, [btnCompteur, btnAnnuler, btnValider]),
  ]);

  const { fermer } = mountOverlay(sheet, { mobile });
  btnAnnuler.addEventListener('click', fermer);
  input.focus();
}

// ----------------------------------------- S11 / SM16 : Marquer une anomalie réglée

export function openReglerAnomalieSheet(anomalie, { mobile = false, onSaved }) {
  let factureId = null;
  let prevenir = true;

  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  const dateInput = el('input', { type: 'date', className: 'pf-inp', value: new Date().toISOString().slice(0, 10) });
  const kmInput = el('input', { type: 'number', min: '0', max: '5000000', className: 'pf-inp', value: anomalie.compteur != null ? String(anomalie.compteur) : '' });
  const noteInput = el('textarea', { className: 'pf-inp', rows: '2', maxLength: '500', placeholder: 'Valve du pneu arrière droit changée, pressions refaites' });
  const coutInput = el('input', { type: 'text', inputMode: 'decimal', className: 'pf-inp', placeholder: '24,90' });
  const fournInput = el('input', { type: 'text', maxLength: '120', className: 'pf-inp', placeholder: 'Speedy Bobigny' });

  const fileInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,application/pdf', hidden: true });
  const fileLabel = el('span', { textContent: 'Glissez la facture : elle est lue et jointe à la dépense.' });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    fileLabel.textContent = 'Envoi du justificatif…';
    try {
      const res = await uploadFacture(f, { lire: false, vehiculeId: anomalie.vehiculeId });
      factureId = res?.facture?.id || null;
      fileLabel.textContent = `Justificatif joint : ${f.name}`;
    } catch (err) {
      fileLabel.textContent = err?.message || 'Impossible de joindre ce justificatif.';
    }
  });

  const btnSave = el('button', { type: 'button', className: 'pf-btn', textContent: 'Marquer réglée' });
  const btnCancel = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Annuler' });

  btnSave.addEventListener('click', async () => {
    const coutNum = coutInput.value.trim() !== '' ? Number(coutInput.value.replace(',', '.')) : null;
    if (coutNum !== null && (!Number.isFinite(coutNum) || coutNum < 0)) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = 'Indiquez un coût TTC valide.';
      return;
    }
    btnSave.disabled = true;
    try {
      await reglerAnomalie({
        id: anomalie.id,
        date_reglement: dateInput.value || undefined,
        km_reglement: kmInput.value.trim() !== '' ? Number(kmInput.value) : null,
        note: noteInput.value.trim() || null,
        montant_centimes: coutNum !== null ? Math.round(coutNum * 100) : null,
        fournisseur: fournInput.value.trim() || null,
        facture_id: factureId,
        prevenir_conducteur: prevenir,
      });
      fermer();
      if (typeof onSaved === 'function') onSaved();
    } catch (err) {
      btnSave.disabled = false;
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err?.message || 'Impossible de marquer cette anomalie réglée.';
    }
  });

  const prenomCond = anomalie.conducteur?.prenom || 'le conducteur';
  const nomVeh = anomalie.vehicule ? `${anomalie.vehicule.marque} ${anomalie.vehicule.modele}` : 'le véhicule';

  const sheet = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass' }, [
    mobile
      ? el('div', { className: 'pf-sheh' }, [
        btnCancel,
        el('b', { textContent: 'Anomalie réglée' }),
        el('button', { type: 'button', textContent: 'OK', onClick: () => btnSave.click() }),
      ])
      : el('div', { className: 'pf-shh' }, [
        el('h3', { textContent: 'Marquer l’anomalie réglée' }),
        el('span', { className: 'pf-mut2', textContent: `${nomVeh} · ${anomalie.description.slice(0, 40)}` }),
      ]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date' }), dateInput]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Kilométrage (facultatif)' }), kmInput]),
    ]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Ce qui a été fait' }), noteInput]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Coût TTC (facultatif)' }), coutInput]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Fournisseur' }), fournInput]),
    ]),
    el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Justificatif (facultatif)' }),
      el('div', { className: 'pf-drop2' }, [
        fileLabel,
        fileInput,
        el('button', { type: 'button', className: 'pf-link-btn', textContent: 'Choisir', onClick: () => fileInput.click() }),
      ]),
      el('small', { className: 'pf-hlp', textContent: `Avec un coût, une dépense « Réparations » est ajoutée au ${nomVeh}.` }),
    ]),
    el('div', { className: 'pf-rg-row' }, [
      el('div', { className: 'pf-rg-txt' }, [
        el('b', { textContent: `Prévenir ${prenomCond}` }),
        el('span', { textContent: 'Il voit « Réglée » et votre note dans son application' }),
      ]),
      interrupteur(prevenir, (v) => { prevenir = v; }, `Prévenir ${prenomCond}`),
    ]),
    feedback,
    el('div', { className: 'pf-shf2' }, [btnCancel, btnSave]),
  ]);

  const { fermer } = mountOverlay(sheet, { mobile });
  btnCancel.addEventListener('click', fermer);
  noteInput.focus();
}

// ----------------------------------------- S10 / SM15 : Anomalie reçue

export function openAnomalieGestionnaireSheet(anomalieId, { mobile = false, onChanged, onOpenEcheance }) {
  const host = el('div', { className: mobile ? 'pf-sheet-m' : 'pf-sheet pf-glass is-wide' }, [
    el('p', { className: 'pf-mut2', textContent: 'Chargement de l’anomalie…' }),
  ]);
  const { fermer } = mountOverlay(host, { mobile });

  getAnomalie(anomalieId).then(({ anomalie: a }) => {
    const grav = GRAVITE_BADGE[a.gravite] || GRAVITE_BADGE.oui;
    const nomVeh = a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : 'Véhicule';
    const prenomCond = a.conducteur?.prenom || 'le conducteur';
    const feedback = el('div', { className: 'pf-feedback', role: 'status' });
    const msgInput = el('textarea', {
      className: 'pf-inp',
      rows: '2',
      maxLength: '500',
      placeholder: 'Par exemple : passe chez Speedy demain matin, c’est réservé.',
    });

    // Galerie photos
    const mainPhoto = el('div', { className: 'pf-c5-ph' });
    const thumbBar = el('div', { className: 'pf-c5-ph2' });
    const afficherPhoto = (ph) => {
      if (!ph) {
        mainPhoto.replaceChildren(iconAlert());
        return;
      }
      mainPhoto.replaceChildren(el('img', { src: anomaliePhotoUrl(ph.id), alt: ph.nomAffiche }));
    };
    if (a.photos?.length) {
      afficherPhoto(a.photos[0]);
      const pBtns = [];
      a.photos.forEach((ph, idx) => {
        const b = el('button', {
          type: 'button',
          className: `pf-c5-ph2-btn${idx === 0 ? ' is-on' : ''}`,
          onClick: () => {
            pBtns.forEach((x) => x.classList.toggle('is-on', x === b));
            afficherPhoto(ph);
          },
        }, [el('img', { src: anomaliePhotoUrl(ph.id, { miniature: ph.aMiniature }), alt: ph.nomAffiche })]);
        pBtns.push(b);
        thumbBar.appendChild(b);
      });
    } else {
      afficherPhoto(null);
    }

    const btnPec = el('button', {
      type: 'button',
      className: 'pf-btn',
      textContent: a.statut === 'envoyee' ? 'Prendre en charge' : 'Envoyer la réponse',
      onClick: async () => {
        btnPec.disabled = true;
        try {
          const msg = msgInput.value.trim();
          if (a.statut === 'envoyee') {
            await prendreEnChargeAnomalie(a.id, msg || null);
          } else if (msg !== '') {
            await repondreAnomalie(a.id, msg);
          }
          fermer();
          if (typeof onChanged === 'function') onChanged();
        } catch (err) {
          btnPec.disabled = false;
          feedback.className = 'pf-feedback is-err';
          feedback.textContent = err?.message || 'Action impossible.';
        }
      },
    });

    const btnRegler = el('button', {
      type: 'button',
      className: 'pf-btn is-quiet',
      textContent: 'Marquer réglée',
      onClick: () => {
        fermer();
        openReglerAnomalieSheet(a, { mobile, onSaved: onChanged });
      },
    });

    const btnRdv = onOpenEcheance
      ? el('button', {
        type: 'button',
        className: 'pf-btn is-quiet',
        textContent: mobile ? 'Prendre RDV' : 'Prendre rendez-vous',
        onClick: () => { fermer(); onOpenEcheance(a.vehiculeId); },
      })
      : null;

    const btnFermer = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Fermer', onClick: fermer });

    const infos = el('div', {}, [
      el('p', { textContent: `« ${a.description} »` }),
      el('div', { className: 'pf-box' }, [
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Signalée par' }), el('span', { textContent: `${nomCourt(a.conducteur)} · ${formatDayMonth(a.creeLe)} à ${String(a.creeLe).slice(11, 16)}` })]),
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Véhicule' }), el('span', { textContent: `${nomVeh}${a.vehicule?.plaque ? ` · ${a.vehicule.plaque}` : ''}` })]),
        a.compteur != null ? el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Compteur' }), el('span', { textContent: `${formatNumber(a.compteur)} km` })]) : null,
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Catégorie' }), el('span', { textContent: CAT_ANOMALIE[a.categorie] || a.categorie })]),
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Peut rouler ?' }), el('span', { textContent: grav.label })]),
      ]),
      a.statut !== 'reglee' ? el('div', { className: 'pf-fld' }, [
        el('label', { textContent: `Répondre à ${prenomCond}` }),
        msgInput,
        el('small', { className: 'pf-hlp', textContent: `${prenomCond} voit votre réponse et le statut dans son application.` }),
      ]) : null,
    ]);

    host.replaceChildren(
      el('div', { className: 'pf-shh' }, [
        el('h3', { textContent: `Anomalie · ${nomVeh}` }),
        el('span', { className: `pf-c5-pill ${grav.cls}`, textContent: grav.label }),
      ]),
      mobile
        ? el('div', {}, [mainPhoto, a.photos?.length > 1 ? thumbBar : null, infos])
        : el('div', { className: 'pf-c5-an-grid' }, [el('div', {}, [mainPhoto, thumbBar]), infos]),
      feedback,
      mobile
        ? el('div', { className: 'pf-mstack' }, [
          a.statut !== 'reglee' ? btnPec : null,
          btnRdv,
          a.statut !== 'reglee' ? btnRegler : null,
          btnFermer,
        ])
        : el('div', { className: 'pf-shf2' }, [
          a.statut !== 'reglee' ? btnRegler : null,
          btnRdv,
          el('span', { className: 'pf-sp' }),
          btnFermer,
          a.statut !== 'reglee' ? btnPec : null,
        ])
    );
  }).catch(() => {
    host.replaceChildren(
      el('p', { className: 'pf-mut2', textContent: 'Impossible de charger cette anomalie.' }),
      el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Fermer', onClick: fermer })
    );
  });
}

// ----------------------------------------- S9 : Vue Activité accueil gestionnaire

export function renderVueActiviteDesktop(host, { data, onRefresh, onOpenCouts, onOpenVehicule, onOpenEcheance }) {
  const c = data.compteurs;
  const aTraiter = data.aTraiter;
  const aujourdhui = data.aujourdhui || [];
  const sansSaisie = data.sansSaisie || [];

  const heroBig = el('div', { className: 'pf-big' }, [
    el('em', { textContent: `${c.anomaliesOuvertes} anomalie${c.anomaliesOuvertes > 1 ? 's' : ''}` }),
    ` ouverte${c.anomaliesOuvertes > 1 ? 's' : ''}`,
  ]);
  const heroSub = el('div', {
    className: 'pf-sub',
    textContent: `${c.kmSaisisAujourdhui} conducteur${c.kmSaisisAujourdhui > 1 ? 's' : ''} sur ${c.conducteursActifs} ont saisi leur kilométrage. ${c.facturesSemaine} facture${c.facturesSemaine > 1 ? 's' : ''} envoyée${c.facturesSemaine > 1 ? 's' : ''} cette semaine.`,
  });

  const kpis = el('div', { className: 'pf-kpis' }, [
    el('div', { className: `pf-kpi${c.anomaliesOuvertes > 0 ? ' is-r' : ''}` }, [el('small', { textContent: 'Anomalies ouvertes' }), el('b', { textContent: String(c.anomaliesOuvertes) })]),
    el('div', { className: `pf-kpi${c.aVerifier > 0 ? ' is-a' : ''}` }, [el('small', { textContent: 'À vérifier' }), el('b', { textContent: String(c.aVerifier) })]),
    el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Kilométrage du jour' }), el('b', { textContent: `${c.kmSaisisAujourdhui} / ${c.conducteursActifs}` })]),
    el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Pleins cette semaine' }), el('b', { textContent: String(c.pleinsSemaine) })]),
  ]);

  const list = el('div', { className: 'pf-list' });
  const aTraiterItems = [];

  (aTraiter.anomalies || []).forEach((a) => {
    const grav = GRAVITE_BADGE[a.gravite] || GRAVITE_BADGE.oui;
    const nomVeh = a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : 'Véhicule';
    aTraiterItems.push(el('div', { className: 'pf-row' }, [
      el('div', { className: `pf-ty ${a.gravite === 'non' ? 'pf-c5-ic is-urgent' : 'pf-c5-ic is-anomalie'}` }, [iconAlert()]),
      el('div', {}, [
        el('b', { textContent: `Anomalie · ${nomVeh}` }),
        el('span', { className: 'pf-m', textContent: `${a.description} · ${nomCourt(a.conducteur)}${a.nbPhotos > 0 ? ` · ${a.nbPhotos} photo${a.nbPhotos > 1 ? 's' : ''}` : ''}` }),
      ]),
      el('span', { className: `pf-c5-pill ${grav.cls}`, textContent: grav.label }),
      el('button', {
        type: 'button',
        className: `pf-btn${a.gravite === 'non' ? '' : ' is-quiet'}`,
        textContent: 'Ouvrir',
        onClick: () => openAnomalieGestionnaireSheet(a.id, { onChanged: onRefresh, onOpenEcheance }),
      }),
    ]));
  });

  (aTraiter.releves || []).forEach((r) => {
    const nomVeh = r.vehicule ? `${r.vehicule.marque} ${r.vehicule.modele}` : 'Véhicule';
    const ecartTxt = r.ecart != null && r.ecart < 0
      ? `${formatNumber(r.valeur)} km, soit ${formatNumber(Math.abs(r.ecart))} km de moins que la veille`
      : `${formatNumber(r.valeur)} km (+${formatNumber(r.ecart ?? 0)} km d’un coup)`;
    aTraiterItems.push(el('div', { className: 'pf-row' }, [
      el('div', { className: 'pf-ty pf-c5-ic is-km' }, [iconSpeedometer()]),
      el('div', {}, [
        el('b', { textContent: `Kilométrage à vérifier · ${nomVeh}` }),
        el('span', { className: 'pf-m', textContent: ecartTxt }),
      ]),
      el('span', { className: 'pf-c5-pill is-a', textContent: 'À vérifier' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-quiet',
        textContent: 'Vérifier',
        onClick: () => openCorrigerReleveModal(r, { onSaved: onRefresh }),
      }),
    ]));
  });

  (aTraiter.factures || []).slice(0, 5).forEach((f) => {
    aTraiterItems.push(el('div', { className: 'pf-row' }, [
      el('div', { className: 'pf-ty pf-c5-ic is-facture' }, [iconInvoice()]),
      el('div', {}, [
        el('b', { textContent: `Facture · ${f.fournisseur || 'À lire'} · ${euros(f.montantCentimes)}` }),
        el('span', { className: 'pf-m', textContent: `${f.creeParPrenom ? `Envoyée par ${f.creeParPrenom}` : 'Facture'}${f.statut === 'en_lecture' ? ' · lecture en cours' : ' · lue automatiquement'}` }),
      ]),
      el('span', { className: 'pf-c5-pill is-a', textContent: 'À vérifier' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-quiet',
        textContent: 'Vérifier',
        onClick: () => onOpenCouts && onOpenCouts(),
      }),
    ]));
  });

  if (aTraiterItems.length > 0) {
    list.appendChild(el('div', { className: 'pf-grp', textContent: 'À traiter' }));
    aTraiterItems.forEach((it) => list.appendChild(it));
  }

  list.appendChild(el('div', { className: 'pf-grp', textContent: 'Aujourd’hui' }));
  if (aujourdhui.length === 0 && sansSaisie.length === 0) {
    list.appendChild(el('p', { className: 'pf-mut2', textContent: 'Aucune saisie conducteur aujourd’hui.' }));
  }
  aujourdhui.slice(0, 8).forEach((s) => {
    const d = s.donnees;
    const h = String(s.date).slice(11, 16);
    if (s.type === 'kilometrage') {
      list.appendChild(el('div', { className: 'pf-row' }, [
        el('div', { className: 'pf-ty pf-c5-ic is-km' }, [iconSpeedometer()]),
        el('div', {}, [
          el('b', { textContent: `${nomCourt(d.conducteur)} a saisi son kilométrage` }),
          el('span', { className: 'pf-m', textContent: `${d.vehicule ? `${d.vehicule.marque} ${d.vehicule.modele}` : ''} · ${formatNumber(d.valeurEffective)} km${d.ecart != null ? ` (${d.ecart >= 0 ? '+' : ''}${formatNumber(d.ecart)} km)` : ''}` }),
        ]),
        el('span', { className: 'pf-m', textContent: h }),
        el('span'),
      ]));
    } else {
      list.appendChild(el('div', { className: 'pf-row' }, [
        el('div', { className: 'pf-ty pf-c5-ic is-plein' }, [iconFuel()]),
        el('div', {}, [
          el('b', { textContent: `${nomCourt(d.conducteur)} a ajouté un plein` }),
          el('span', { className: 'pf-m', textContent: `${d.vehicule ? `${d.vehicule.marque} ${d.vehicule.modele}` : ''} · ${String(d.litres).replace('.', ',')} L · ${euros(d.montantCentimes)}${d.consoL100 != null ? ` · ${String(d.consoL100).replace('.', ',')} L/100 km` : ''}` }),
        ]),
        el('span', { className: 'pf-m', textContent: h }),
        el('span'),
      ]));
    }
  });

  sansSaisie.slice(0, 5).forEach((s) => {
    const btnRelancer = el('button', {
      type: 'button',
      className: 'pf-btn is-quiet',
      textContent: s.relanceAujourdhui ? 'Relancé' : 'Relancer',
      disabled: s.relanceAujourdhui,
      onClick: async () => {
        btnRelancer.disabled = true;
        try {
          await relancerKmConducteur(s.conducteurId);
          btnRelancer.textContent = 'Relancé';
        } catch {
          btnRelancer.disabled = false;
        }
      },
    });
    list.appendChild(el('div', { className: 'pf-row' }, [
      el('div', { className: 'pf-ty pf-c5-ic is-gris' }, [iconClock()]),
      el('div', {}, [
        el('b', { textContent: `Pas de saisie depuis ${c.rappelKmJours} jours` }),
        el('span', { className: 'pf-m', textContent: `${nomCourt(s)} · ${s.marque} ${s.modele}` }),
      ]),
      el('span'),
      btnRelancer,
    ]));
  });

  host.replaceChildren(
    el('div', { className: 'pf-home-hero' }, [heroBig, heroSub]),
    kpis,
    list,
    el('div', { className: 'pf-wfoot' }, [
      el('span', { textContent: 'Envoyé depuis l’application des conducteurs' }),
      el('span', { className: 'pf-sp' }),
      onOpenVehicule ? el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Voir les véhicules', onClick: () => onOpenVehicule() }) : null,
    ])
  );
}

// ----------------------------------------- Widget Ce mois · kilomètres & Notifications

export function renderWidgetKmMois(host, ceMoisKm) {
  if (!ceMoisKm) {
    host.hidden = true;
    return;
  }
  host.hidden = false;
  const evo = ceMoisKm.evolutionPct;
  const evoTxt = evo === null ? 'Ce mois-ci' : `${evo >= 0 ? '+' : ''}${evo} % par rapport au mois dernier`;
  host.replaceChildren(
    el('h4', { textContent: 'Ce mois · kilomètres' }),
    el('div', { className: 'pf-wg-km-val', textContent: `${formatNumber(ceMoisKm.km)} km` }),
    el('div', { className: `pf-wg-km-evo${evo !== null && evo < 0 ? ' is-neg' : ''}`, textContent: evoTxt }),
    el('div', { className: 'pf-wg-km-fl' }, [
      el('div', {}, [el('span', { textContent: 'Carburant' }), el('b', { textContent: euros(ceMoisKm.carburantCentimes) })]),
      el('div', {}, [el('span', { textContent: 'Pleins saisis' }), el('b', { textContent: String(ceMoisKm.pleinsSaisis) })]),
      el('div', {}, [el('span', { textContent: 'Conso. moyenne' }), el('b', { textContent: ceMoisKm.consoMoyenne != null ? `${String(ceMoisKm.consoMoyenne).replace('.', ',')} L` : '—' })]),
    ])
  );
}

export function renderNotificationsPanel(host, notifications, { onOpenAnomalie, onOpenCouts, onOpenVehicule, onOpenSinistres }) {
  if (!Array.isArray(notifications) || notifications.length === 0) {
    host.replaceChildren();
    return;
  }
  host.replaceChildren(...notifications.map((n) => {
    const ic = n.type === 'facture' ? iconInvoice() : (n.type === 'anomalie' || n.type === 'sinistre' || n.type === 'amende' ? iconAlert() : iconSpeedometer());
    return el('button', {
      type: 'button',
      className: 'pf-c5-nf',
      onClick: () => {
        if (n.type === 'anomalie' && onOpenAnomalie) onOpenAnomalie(n.id);
        else if (n.type === 'facture' && onOpenCouts) onOpenCouts();
        else if (n.type === 'kilometrage' && onOpenVehicule) onOpenVehicule(n.vehiculeId);
        else if ((n.type === 'amende' || n.type === 'sinistre') && onOpenSinistres) onOpenSinistres();
      },
    }, [
      el('div', { className: 'pf-c5-nf-h' }, [ic, el('span', { textContent: String(n.date || '').slice(11, 16) })]),
      el('b', { textContent: n.titre }),
      el('span', { textContent: n.detail }),
      n.sous ? el('span', {
        className: `pf-c5-nf-ia${n.gravite === 'non' ? ' is-r' : (n.gravite === 'a_voir_vite' ? ' is-a' : '')}`,
        textContent: n.sous,
      }) : null,
    ]);
  }));
}

// ----------------------------------------- SM14 : Activité des conducteurs (mobile)

export function renderActiviteMobile(container, { signal, onBack, onOpenCouts }) {
  let filtre = 'tout';
  const listHost = el('div');

  const chips = [
    { v: 'tout', l: 'Tout' },
    { v: 'a_traiter', l: 'À traiter' },
    { v: 'kilometrage', l: 'Kilométrage' },
    { v: 'anomalies', l: 'Anomalies' },
  ];
  const chipBtns = [];
  const bar = el('div', { className: 'pf-c5-chips' }, chips.map((c) => {
    const b = el('button', {
      type: 'button',
      className: `pf-c5-chip${c.v === filtre ? ' is-on' : ''}`,
      textContent: c.l,
      onClick: () => {
        filtre = c.v;
        chipBtns.forEach((x) => x.classList.toggle('is-on', x === b));
        charger();
      },
    });
    chipBtns.push(b);
    return b;
  }));

  const charger = () => {
    listHost.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    listActivite().then((data) => {
      if (signal?.aborted) return;
      listHost.replaceChildren();
      const aTraiter = data.aTraiter;
      const grpTraiter = el('div', { className: 'pf-mgrp' });
      let nbTraiter = 0;

      if (filtre === 'tout' || filtre === 'a_traiter' || filtre === 'anomalies') {
        (aTraiter.anomalies || []).forEach((a) => {
          nbTraiter++;
          const grav = GRAVITE_BADGE[a.gravite] || GRAVITE_BADGE.oui;
          grpTraiter.appendChild(el('button', {
            type: 'button',
            className: 'pf-mrow pf-mrow-btn',
            onClick: () => openAnomalieGestionnaireSheet(a.id, { mobile: true, onChanged: charger }),
          }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : 'Véhicule' }),
              el('span', { textContent: `${a.description} · ${nomCourt(a.conducteur)}` }),
            ]),
            el('span', { className: `pf-c5-pill ${grav.cls}`, textContent: grav.label }),
          ]));
        });
      }
      if (filtre === 'tout' || filtre === 'a_traiter' || filtre === 'kilometrage') {
        (aTraiter.releves || []).forEach((r) => {
          nbTraiter++;
          grpTraiter.appendChild(el('button', {
            type: 'button',
            className: 'pf-mrow pf-mrow-btn',
            onClick: () => openCorrigerReleveModal(r, { mobile: true, onSaved: charger }),
          }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: `${formatNumber(r.valeur)} km · ${r.vehicule?.modele || ''}` }),
              el('span', { textContent: `${formatNumber(Math.abs(r.ecart ?? 0))} km d’écart` }),
            ]),
            el('span', { className: 'pf-c5-pill is-a', textContent: 'À vérifier' }),
          ]));
        });
      }
      if ((filtre === 'tout' || filtre === 'a_traiter') && (aTraiter.factures || []).length > 0 && onOpenCouts) {
        (aTraiter.factures || []).slice(0, 3).forEach((f) => {
          nbTraiter++;
          grpTraiter.appendChild(el('button', {
            type: 'button',
            className: 'pf-mrow pf-mrow-btn',
            onClick: () => onOpenCouts(),
          }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: `Facture · ${f.fournisseur || 'À vérifier'} · ${euros(f.montantCentimes)}` }),
              el('span', { textContent: f.creeParPrenom ? `Par ${f.creeParPrenom}` : 'À vérifier' }),
            ]),
            el('span', { className: 'pf-c5-pill is-a', textContent: 'À vérifier' }),
          ]));
        });
      }

      if (nbTraiter > 0) {
        listHost.append(el('div', { className: 'pf-mgrp-title', textContent: 'À traiter' }), grpTraiter);
      }

      if (filtre === 'tout' || filtre === 'kilometrage') {
        const grpJour = el('div', { className: 'pf-mgrp' });
        (data.aujourdhui || []).forEach((s) => {
          const d = s.donnees;
          grpJour.appendChild(el('div', { className: 'pf-mrow' }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: s.type === 'kilometrage' ? `${nomCourt(d.conducteur)} · ${formatNumber(d.valeurEffective)} km` : `${nomCourt(d.conducteur)} · plein ${euros(d.montantCentimes)}` }),
              el('span', { textContent: `${d.vehicule ? `${d.vehicule.marque} ${d.vehicule.modele}` : ''} · ${String(s.date).slice(11, 16)}` }),
            ]),
          ]));
        });
        (data.sansSaisie || []).forEach((s) => {
          const btn = el('button', {
            type: 'button',
            className: 'pf-mbtn',
            textContent: s.relanceAujourdhui ? 'Relancé' : 'Relancer',
            disabled: s.relanceAujourdhui,
            onClick: async () => {
              btn.disabled = true;
              try { await relancerKmConducteur(s.conducteurId); btn.textContent = 'Relancé'; } catch { btn.disabled = false; }
            },
          });
          grpJour.appendChild(el('div', { className: 'pf-mrow' }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: nomCourt(s) }),
              el('span', { textContent: `Pas de saisie depuis ${data.compteurs.rappelKmJours} jours` }),
            ]),
            btn,
          ]));
        });
        if (grpJour.children.length > 0) {
          listHost.append(el('div', { className: 'pf-mgrp-title', textContent: 'Aujourd’hui' }), grpJour);
        }
      }

      if (listHost.children.length === 0) {
        listHost.appendChild(el('p', { className: 'pf-mut2', textContent: 'Rien à signaler pour le moment.' }));
      }
    }).catch(() => {
      listHost.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger l’activité.' }));
    });
  };

  container.replaceChildren(
    el('div', { className: 'pf-mhead' }, [
      onBack ? el('button', { type: 'button', className: 'pf-mback', textContent: '‹ Aujourd’hui', onClick: onBack }) : null,
      el('h2', { textContent: 'Activité' }),
    ]),
    bar,
    listHost
  );
  charger();
}

// ----------------------------------------- S12 / SM17 : Onglet Activité véhicule

export function renderOngletActiviteVehicule(host, vehiculeId, { signal, mobile = false, onChanged }) {
  host.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement de l’activité…' }));

  const charger = () => {
    getActiviteVehicule(vehiculeId).then((data) => {
      if (signal?.aborted || !host.isConnected) return;
      const parts = [];

      if (!mobile) {
        parts.push(el('div', { className: 'pf-c5-kpi3' }, [
          el('div', {}, [
            el('small', { textContent: 'Compteur' }),
            el('b', { textContent: `${formatNumber(data.compteur.km)} km` }),
            el('span', { textContent: data.compteur.conducteur ? `saisi par ${nomCourt(data.compteur.conducteur)}` : 'Dernier compteur connu' }),
          ]),
          el('div', {}, [
            el('small', { textContent: 'Ce mois' }),
            el('b', { textContent: `${formatNumber(data.ceMois.km)} km` }),
            el('span', { textContent: `${data.ceMois.nbReleves} relevé${data.ceMois.nbReleves > 1 ? 's' : ''} · ${data.ceMois.nbPleins} plein${data.ceMois.nbPleins > 1 ? 's' : ''}` }),
          ]),
          el('div', {}, [
            el('small', { textContent: 'Consommation' }),
            el('b', { textContent: data.consommation.vehicule != null ? `${String(data.consommation.vehicule).replace('.', ',')} L/100` : '—' }),
            el('span', { textContent: data.consommation.moyenneFlotte != null ? `moyenne flotte ${String(data.consommation.moyenneFlotte).replace('.', ',')} L` : 'Aucun plein calculé' }),
          ]),
        ]));
      }

      if (data.aVerifier) {
        const av = data.aVerifier;
        const prob = av.valeurProbable;
        const btnProb = prob != null ? el('button', {
          type: 'button',
          className: 'pf-btn is-small',
          textContent: mobile ? 'Corriger' : `Corriger en ${formatNumber(prob)} km`,
          onClick: async () => {
            await corrigerReleveKm({ id: av.id, mode: 'corriger', valeur: prob });
            charger();
            if (typeof onChanged === 'function') onChanged();
          },
        }) : null;
        parts.push(el('div', { className: 'pf-c5-warn' }, [
          iconAlert(),
          el('div', {}, [
            el('b', { textContent: `Kilométrage à vérifier : ${formatNumber(av.valeur)} km saisis par ${nomCourt(av.conducteur)}` }),
            el('span', { textContent: `${av.ecart != null && av.ecart < 0 ? `C’est ${formatNumber(Math.abs(av.ecart))} km de moins que la veille.` : `+${formatNumber(av.ecart ?? 0)} km d’un coup.`}${prob != null ? ` Chiffres inversés ? La valeur probable est ${formatNumber(prob)} km.` : ''}` }),
            el('div', { className: 'pf-c5-warn-acts' }, [
              btnProb,
              el('button', {
                type: 'button',
                className: 'pf-btn is-small is-quiet',
                textContent: 'Autre valeur',
                onClick: () => openCorrigerReleveModal(av, { mobile, onSaved: () => { charger(); if (onChanged) onChanged(); } }),
              }),
              !mobile ? el('button', {
                type: 'button',
                className: 'pf-btn is-small is-quiet',
                textContent: 'Le compteur a été changé',
                onClick: async () => {
                  await corrigerReleveKm({ id: av.id, mode: 'compteur_change' });
                  charger();
                  if (typeof onChanged === 'function') onChanged();
                },
              }) : null,
            ]),
          ]),
        ]));
      }

      // Graphique 14 derniers jours
      const jours = data.kmParJour || [];
      const maxKm = Math.max(1, ...jours.map((j) => j.km));
      parts.push(el('div', { className: 'pf-box' }, [
        el('h4', { textContent: mobile ? 'Kilomètres par jour' : 'Kilomètres par jour · 14 derniers jours' }),
        el('div', { className: 'pf-c5-bars' }, jours.map((j, idx) => el('i', {
          className: `pf-c5-bar ${hauteurClasse(j.km, maxKm)}${idx === jours.length - 1 ? ' is-cur' : ''}`,
          title: `${formatDayMonth(j.jour)} : ${formatNumber(j.km)} km`,
        }))),
        jours.length >= 2 ? el('div', { className: 'pf-c5-bl' }, [
          el('span', { textContent: formatDayMonth(jours[0].jour) }),
          el('span', { textContent: 'aujourd’hui' }),
        ]) : null,
      ]));

      // Relevés et signalements
      const evBox = el('div', { className: 'pf-box' }, [
        el('h4', { textContent: mobile ? 'Relevés' : 'Relevés et signalements' }),
      ]);
      const evs = data.evenements || [];
      if (evs.length === 0) {
        evBox.appendChild(el('p', { className: 'pf-mut2', textContent: 'Aucune activité enregistrée pour ce véhicule.' }));
      } else {
        evs.slice(0, 30).forEach((e) => {
          const d = e.donnees;
          const dateTxt = `${formatDayMonth(e.date)} ${String(e.date).slice(11, 16)}`;
          if (e.type === 'kilometrage') {
            evBox.appendChild(el('div', { className: `pf-c5-ev${d.statut === 'a_verifier' ? ' is-fl' : ''}` }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-km' }, [iconSpeedometer()]),
              el('div', {}, [el('b', { textContent: 'Kilométrage' }), el('span', { className: 'pf-c5-ev-m', textContent: nomCourt(d.conducteur) })]),
              el('span', { className: 'pf-c5-ev-v', textContent: `${formatNumber(d.valeurEffective)} km` }),
              d.statut === 'a_verifier'
                ? el('span', { className: 'pf-c5-pill is-a', textContent: 'À vérifier' })
                : el('span', { className: 'pf-c5-ev-m', textContent: d.ecart != null ? `${d.ecart >= 0 ? '+' : ''}${formatNumber(d.ecart)} km` : '' }),
            ]));
          } else if (e.type === 'plein') {
            evBox.appendChild(el('div', { className: 'pf-c5-ev' }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-plein' }, [iconFuel()]),
              el('div', {}, [el('b', { textContent: `Plein · ${String(d.litres).replace('.', ',')} L` }), el('span', { className: 'pf-c5-ev-m', textContent: d.station || nomCourt(d.conducteur) })]),
              el('span', { className: 'pf-c5-ev-v', textContent: euros(d.montantCentimes) }),
              d.factureStatut === 'a_verifier' ? el('span', { className: 'pf-c5-pill is-a', textContent: 'Facture à vérifier' }) : el('span'),
            ]));
          } else {
            const st = d.statut === 'reglee' ? { label: `Réglée le ${formatDayMonth(d.regleeLe)}`, cls: '' } : (GRAVITE_BADGE[d.gravite] || GRAVITE_BADGE.oui);
            evBox.appendChild(el('div', {
              className: 'pf-c5-ev pf-c5-ev-click',
              onClick: () => openAnomalieGestionnaireSheet(d.id, { mobile, onChanged: charger }),
            }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-anomalie' }, [iconAlert()]),
              el('div', {}, [el('b', { textContent: `Anomalie · ${d.description}` }), el('span', { className: 'pf-c5-ev-m', textContent: `${d.nbPhotos} photo${d.nbPhotos > 1 ? 's' : ''}` })]),
              el('span'),
              el('span', { className: `pf-c5-pill ${st.cls}`, textContent: st.label }),
            ]));
          }
        });
      }
      parts.push(evBox);
      host.replaceChildren(...parts);
    }).catch(() => {
      host.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger l’activité du véhicule.' }));
    });
  };
  charger();
}

// ----------------------------------------- S13 : Onglet Activité conducteur

export function renderOngletActiviteConducteur(host, conducteur, { signal }) {
  host.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement de l’activité…' }));

  const charger = () => {
    getActiviteConducteur(conducteur.id).then((data) => {
      if (signal?.aborted || !host.isConnected) return;
      const kpis = el('div', { className: 'pf-c5-kpi3' }, [
        el('div', {}, [
          el('small', { textContent: 'Régularité' }),
          el('b', { textContent: `${data.regularite.joursSur7} jour${data.regularite.joursSur7 > 1 ? 's' : ''} sur 7` }),
          el('span', { textContent: data.pwaInstallee ? 'Application installée' : 'Application non installée' }),
        ]),
        el('div', {}, [
          el('small', { textContent: 'Ce mois' }),
          el('b', { textContent: `${data.ceMois.nbReleves} relevé${data.ceMois.nbReleves > 1 ? 's' : ''}` }),
          el('span', { textContent: `${formatNumber(data.ceMois.km)} km · ${data.ceMois.nbPleins} plein${data.ceMois.nbPleins > 1 ? 's' : ''}` }),
        ]),
        el('div', {}, [
          el('small', { textContent: 'Envois' }),
          el('b', { textContent: `${data.ceMois.nbFactures} facture${data.ceMois.nbFactures > 1 ? 's' : ''}` }),
          el('span', { textContent: `${data.ceMois.anomaliesEnCours} anomalie${data.ceMois.anomaliesEnCours > 1 ? 's' : ''} en cours` }),
        ]),
      ]);

      const box = el('div', { className: 'pf-box' }, [
        el('h4', { textContent: `Ce que ${conducteur.prenom} a envoyé` }),
      ]);
      const evs = data.evenements || [];
      if (evs.length === 0) {
        box.appendChild(el('p', { className: 'pf-mut2', textContent: 'Aucune saisie pour ce conducteur.' }));
      } else {
        evs.slice(0, 30).forEach((e) => {
          const d = e.donnees;
          const dateTxt = `${formatDayMonth(e.date)} ${String(e.date).slice(11, 16)}`;
          if (e.type === 'kilometrage') {
            box.appendChild(el('div', { className: 'pf-c5-ev' }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-km' }, [iconSpeedometer()]),
              el('div', {}, [el('b', { textContent: 'Kilométrage' }), el('span', { className: 'pf-c5-ev-m', textContent: d.vehicule ? `${d.vehicule.marque} ${d.vehicule.modele}` : '' })]),
              el('span', { className: 'pf-c5-ev-v', textContent: `${formatNumber(d.valeurEffective)} km` }),
              el('span', { className: 'pf-c5-ev-m', textContent: d.ecart != null ? `${d.ecart >= 0 ? '+' : ''}${formatNumber(d.ecart)} km` : '' }),
            ]));
          } else if (e.type === 'plein') {
            box.appendChild(el('div', { className: 'pf-c5-ev' }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-plein' }, [iconFuel()]),
              el('div', {}, [el('b', { textContent: `Plein · ${String(d.litres).replace('.', ',')} L` }), el('span', { className: 'pf-c5-ev-m', textContent: d.station || '' })]),
              el('span', { className: 'pf-c5-ev-v', textContent: euros(d.montantCentimes) }),
              el('span'),
            ]));
          } else if (e.type === 'facture') {
            const pillCls = d.statut === 'validee' ? '' : (d.statut === 'refusee' ? 'is-r' : 'is-a');
            const pillLbl = d.statut === 'validee' ? 'Validée' : (d.statut === 'refusee' ? 'Refusée' : 'À vérifier');
            box.appendChild(el('div', { className: 'pf-c5-ev' }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-facture' }, [iconInvoice()]),
              el('div', {}, [el('b', { textContent: `Facture · ${d.fournisseur || 'Facture'}` })]),
              el('span', { className: 'pf-c5-ev-v', textContent: euros(d.montantCentimes) }),
              el('span', { className: `pf-c5-pill ${pillCls}`, textContent: pillLbl }),
            ]));
          } else {
            const pillCls = d.statut === 'reglee' ? '' : (d.statut === 'prise_en_charge' ? 'is-b' : 'is-a');
            const pillLbl = d.statut === 'reglee' ? 'Réglée' : (d.statut === 'prise_en_charge' ? 'Prise en charge' : 'Envoyée');
            box.appendChild(el('div', {
              className: 'pf-c5-ev pf-c5-ev-click',
              onClick: () => openAnomalieGestionnaireSheet(d.id, { onChanged: charger }),
            }, [
              el('span', { className: 'pf-c5-ev-d', textContent: dateTxt }),
              el('span', { className: 'pf-c5-ev-ic pf-c5-ic is-anomalie' }, [iconAlert()]),
              el('div', {}, [el('b', { textContent: `Anomalie · ${d.description}` }), el('span', { className: 'pf-c5-ev-m', textContent: `${d.nbPhotos} photo${d.nbPhotos > 1 ? 's' : ''}` })]),
              el('span'),
              el('span', { className: `pf-c5-pill ${pillCls}`, textContent: pillLbl }),
            ]));
          }
        });
      }
      host.replaceChildren(kpis, box);
    }).catch(() => {
      host.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger l’activité de ce conducteur.' }));
    });
  };
  charger();
}

// ----------------------------------------- S14 / SM18 : Réglages Application conducteur

export function renderSectionApplicationConducteur(host, { signal, mobile = false }) {
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });

  getApplicationConducteur().then(({ reglages, installation, lienInstallation }) => {
    if (signal?.aborted || !host.isConnected) return;
    const etat = { ...reglages };
    const sauver = async () => {
      try {
        await saveApplicationConducteur(etat);
        feedback.className = 'pf-feedback is-ok';
        feedback.textContent = 'Enregistré.';
      } catch (err) {
        feedback.className = 'pf-feedback is-err';
        feedback.textContent = err?.message || 'Impossible d’enregistrer.';
      }
    };

    const seuilSelect = el('select', { className: 'pf-inp', 'aria-label': 'Seuil d’écart kilométrique' }, [
      500, 1000, 1500, 2000, 3000, 5000,
    ].map((v) => el('option', { value: String(v), textContent: `${formatNumber(v)} km d’un coup` })));
    seuilSelect.value = String(etat.seuilEcartKm);
    seuilSelect.addEventListener('change', () => { etat.seuilEcartKm = Number(seuilSelect.value); sauver(); });

    const btnCopier = el('button', {
      type: 'button',
      className: 'pf-btn is-small is-quiet',
      textContent: mobile ? 'Partager le lien' : 'Copier le lien',
      onClick: async () => {
        if (mobile && navigator.share) {
          try { await navigator.share({ title: 'Prime Fleet', url: lienInstallation }); return; } catch {}
        }
        try {
          await navigator.clipboard.writeText(lienInstallation);
          feedback.className = 'pf-feedback is-ok';
          feedback.textContent = 'Lien copié.';
        } catch {
          feedback.className = 'pf-feedback is-ok';
          feedback.textContent = lienInstallation;
        }
      },
    });

    const nbRestants = installation.nonInstalles?.length || 0;
    const btnEnvoyer = nbRestants > 0 ? el('button', {
      type: 'button',
      className: 'pf-btn is-small is-quiet',
      textContent: 'Envoyer',
      onClick: async () => {
        btnEnvoyer.disabled = true;
        try {
          const r = await envoyerLienApplication();
          feedback.className = 'pf-feedback is-ok';
          feedback.textContent = `Lien envoyé à ${r.envoyes} conducteur${r.envoyes > 1 ? 's' : ''}.`;
        } catch (err) {
          btnEnvoyer.disabled = false;
          feedback.className = 'pf-feedback is-err';
          feedback.textContent = err?.message || 'Impossible d’envoyer le lien.';
        }
      },
    }) : null;

    const nomsInstalles = (installation.installes || []).slice(0, 3).map(nomCourt).join(', ');
    const resteInstalles = Math.max(0, (installation.installes?.length || 0) - 3);
    const detailInstall = `${nomsInstalles ? `${nomsInstalles}${resteInstalles > 0 ? ` et ${resteInstalles} autre${resteInstalles > 1 ? 's' : ''}` : ''}` : 'Aucun conducteur'}${nbRestants > 0 ? ` · envoyer le lien aux ${nbRestants} autre${nbRestants > 1 ? 's' : ''} par e-mail` : ''}`;

    host.replaceChildren(
      el('div', { className: 'pf-rg-title', textContent: 'Lien d’installation' }),
      el('div', { className: 'pf-rg-group' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-c5-qr' }, [
            buildQrVisual(lienInstallation),
            el('div', {}, [
              el('div', { className: 'pf-c5-qr-url', textContent: lienInstallation }),
              el('span', { className: 'pf-mut2', textContent: 'Le conducteur ouvre ce lien sur son téléphone, se connecte, puis ajoute Prime Fleet à son écran d’accueil. Aucune application à télécharger.' }),
            ]),
            btnCopier,
          ]),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: `Installée par ${installation.nbInstalles} conducteur${installation.nbInstalles > 1 ? 's' : ''} sur ${installation.nbTotal}` }),
            el('span', { textContent: detailInstall }),
          ]),
          btnEnvoyer,
        ]),
      ]),
      el('div', { className: 'pf-rg-title', textContent: mobile ? 'Les conducteurs peuvent' : 'Ce que les conducteurs peuvent faire' }),
      el('div', { className: 'pf-rg-group' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: 'Saisir le kilométrage' })]),
          interrupteur(etat.autoriserKm, (v) => { etat.autoriserKm = v; sauver(); }, 'Saisir le kilométrage'),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: 'Ajouter un plein' })]),
          interrupteur(etat.autoriserPlein, (v) => { etat.autoriserPlein = v; sauver(); }, 'Ajouter un plein'),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: 'Envoyer une facture' }),
            el('span', { textContent: 'Toujours vérifiée par un gestionnaire avant de compter dans les coûts' }),
          ]),
          interrupteur(etat.autoriserFacture, (v) => { etat.autoriserFacture = v; sauver(); }, 'Envoyer une facture'),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: 'Signaler une anomalie' })]),
          interrupteur(etat.autoriserAnomalie, (v) => { etat.autoriserAnomalie = v; sauver(); }, 'Signaler une anomalie'),
        ]),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Kilométrage' }),
      el('div', { className: 'pf-rg-group' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: mobile ? 'Rappel par e-mail' : 'Rappeler au conducteur de saisir son kilométrage' }),
            el('span', { textContent: `Par e-mail, après ${etat.rappelKmJours} jours sans saisie` }),
          ]),
          interrupteur(etat.rappelKmActif, (v) => { etat.rappelKmActif = v; sauver(); }, 'Rappeler au conducteur de saisir son kilométrage'),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: mobile ? 'À vérifier au-delà de' : 'Relevé à vérifier au-delà de' }),
            el('span', { textContent: 'Un relevé inférieur au précédent est toujours à vérifier' }),
          ]),
          seuilSelect,
        ]),
      ]),
      feedback
    );
  }).catch(() => {
    host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Impossible de charger ces réglages.' }));
  });
}
