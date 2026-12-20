// Écrans Véhicules (phase 2, versions réduites validées) :
// Desktop : Q1 (vide), Q2 (nouveau), Q3 (modifier), Q4 (fiche réduite), Q5 (documents),
//           Q10 (changer de conducteur), Q13 (archiver).
// Mobile  : QM1 (vide), M2 (liste), QM2 (nouveau), QM3 (modifier), QM4 (fiche réduite),
//           QM5 (documents), QM9 (affecter/changer conducteur), QM12 (archiver iOS).

import {
  archiveVehicule,
  assignAffectation,
  createVehicule,
  endAffectation,
  getEcheancesCible,
  getVehicule,
  listEquipe,
  listVehicules,
  restoreVehicule,
  updateVehicule,
} from '../api.js';
import { chipEl, frequenceLibelle, heureCourte, jourMoisAnnee, jourMoisCourt, statutChip, titreEcheance } from '../echeances-ui.js';
import { openAddDocumentSheet, openDocumentPreviewSheet } from '../documents-ui.js';
import { ouvrirFeuilleForfaitDepasse } from './reglages-abonnement.js';
import { blocCoutsVehiculeMobile } from './couts-mobile.js';
import { renderOngletCoutsVehicule } from './couts.js';
import { renderOngletActiviteVehicule } from './activite-gestionnaire.js';
import {
  buildPlaque,
  categorieLabel,
  documentBadge,
  el,
  energieLabel,
  formatAffectationRange,
  formatDayMonth,
  formatFileSize,
  formatNumber,
  formatShortDate,
  initiales,
  permisShortLabel,
  previousDayIso,
  shortDriverName,
  statutVehiculeLabel,
  todayIso,
} from '../format.js';
import {
  iconAlert,
  iconArchive,
  iconChevronLeft,
  iconChevronRight,
  iconPencil,
  iconPlus,
  iconSearch,
  iconVanIllustration,
  iconVehicle,
  iconVehicleEmpty,
} from '../icons.js';

const CATEGORIES = [
  { value: 'utilitaire', label: 'Utilitaire' },
  { value: 'voiture', label: 'Voiture' },
  { value: 'poids_lourd', label: 'Poids lourd' },
];

const ENERGIES = [
  { value: 'diesel', label: 'Diesel' },
  { value: 'essence', label: 'Essence' },
  { value: 'electrique', label: 'Électrique' },
  { value: 'hybride', label: 'Hybride' },
];

const ENERGIES_MOBILE = [
  { value: 'diesel', label: 'Diesel' },
  { value: 'essence', label: 'Essence' },
  { value: 'electrique', label: 'Élec.' },
  { value: 'hybride', label: 'Hybride' },
];

const STATUTS = [
  { value: 'en_service', label: 'En service' },
  { value: 'en_atelier', label: 'En atelier' },
];

function dateLongueSansJour(iso) {
  const d = new Date(String(iso).replace(' ', 'T'));
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

/** « 10 décembre » (sans l'année) pour la phrase « ajouté le … ». */
function jourMoisLong(iso) {
  const d = new Date(String(iso).replace(' ', 'T'));
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(d);
}

/** Phrase R20 : « La plaque X est déjà utilisée par le Renault Kangoo E-Tech ajouté le 10 décembre. … » */
function phrasePlaqueReprise(vehicule, reprise) {
  const par = reprise
    ? `le ${reprise.marque} ${reprise.modele}${reprise.creeLe ? ` ajouté le ${jourMoisLong(reprise.creeLe)}` : ''}`
    : 'un autre véhicule de votre flotte';
  return `La plaque ${vehicule.plaque} est déjà utilisée par ${par}. Changez la plaque de ce véhicule ou archivez-le d’abord.`;
}

function formatArchiveLe(iso) {
  if (!iso) {
    return '';
  }
  const d = new Date(String(iso).replace(' ', 'T'));
  const jours = (Date.now() - d.getTime()) / 86400000;
  if (jours <= 120) {
    return `le ${formatDayMonth(iso)}`;
  }
  return `en ${new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(d)}`;
}

/** Texte coloré « prochaine échéance » de la liste des véhicules. */
function prochaineLabel(pe) {
  if (!pe) {
    return null;
  }
  const nom = pe.categorie === 'controle_technique' ? 'CT' : pe.type;
  if (pe.urgence === 'retard') {
    return { text: `${nom} dépassé`, tone: 'red' };
  }
  if (pe.urgence === 'bientot') {
    return { text: pe.mode === 'km' ? `${nom} dans ${formatNumber(pe.kmRestants)} km` : `${nom} dans ${pe.jours} j`, tone: 'amber' };
  }
  return { text: 'À jour', tone: 'grey' };
}

function formatKmInputValue(raw) {
  const digits = String(raw ?? '').replace(/[^\d]/g, '');
  if (digits === '') return '';
  return `${formatNumber(Number(digits))} km`;
}

function parseKmInputValue(raw) {
  const digits = String(raw ?? '').replace(/[^\d]/g, '');
  return digits === '' ? 0 : Number(digits);
}

function makeKmInput({ id, className = '', initial = 0 }) {
  const input = el('input', {
    id,
    type: 'text',
    inputMode: 'numeric',
    className,
    value: formatKmInputValue(initial),
    placeholder: '0 km',
  });
  input.addEventListener('blur', () => {
    input.value = formatKmInputValue(input.value);
  });
  return input;
}

function formatDriverPermis(driver) {
  if (!driver || !Array.isArray(driver.qualifications)) {
    return '';
  }
  const codes = driver.qualifications
    .map((q) => permisShortLabel(q.type))
    .filter(Boolean);
  return codes.length > 0 ? `permis ${codes.join(', ')}` : '';
}

function buildSegmented(options, current, onSelect, className = 'pf-seg') {
  const buttons = options.map((opt) => {
    const btn = el('button', {
      type: 'button',
      className: current === opt.value ? 'is-active' : '',
      textContent: opt.label,
      onClick: () => {
        for (const b of buttons) {
          b.classList.remove('is-active');
        }
        btn.classList.add('is-active');
        onSelect(opt.value);
      },
    });
    return btn;
  });
  return el('div', { className, role: 'group' }, buttons);
}

export function renderVehiculesDesktop(container, ctx) {
  const { signal } = ctx;
  let allVehicules = [];
  let compteurs = { tous: 0, en_service: 0, en_atelier: 0, sans_conducteur: 0, archives: 0, utilitaire: 0, voiture: 0, poids_lourd: 0 };
  let echData = null;
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let detailData = null;
  let activeTab = 'apercu';
  let sheetOverlay = null;
  let sheetOpener = null;
  let pendingOpenNew = Boolean(ctx.openNewVehicle);

  const sideEl = el('aside', { className: 'pf-side' });
  const midEl = el('div', { className: 'pf-mid' });
  const detEl = el('div', { className: 'pf-det' });
  const finderEl = el('div', { className: 'pf-finder' }, [sideEl, midEl, detEl]);

  container.textContent = '';
  container.appendChild(finderEl);

  const onSheetKeyDown = (event) => {
    if (event.key === 'Escape' && sheetOverlay) {
      event.preventDefault();
      event.stopPropagation();
      closeSheet();
    }
  };

  function closeSheet({ restoreFocus = true } = {}) {
    document.removeEventListener('keydown', onSheetKeyDown, true);
    if (sheetOverlay) {
      sheetOverlay.remove();
      sheetOverlay = null;
    }
    if (restoreFocus && sheetOpener && sheetOpener.isConnected) {
      sheetOpener.focus({ preventScroll: true });
    }
    if (restoreFocus) {
      sheetOpener = null;
    }
  }

  function mountSheet(overlay, { preserveOpener = false } = {}) {
    if (!preserveOpener) {
      sheetOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    closeSheet({ restoreFocus: false });
    sheetOverlay = overlay;
    container.appendChild(sheetOverlay);
    document.addEventListener('keydown', onSheetKeyDown, true);
  }

  function emitVehiculesChanged() {
    window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
  }

  async function loadDetail(id) {
    if (!id) {
      detailData = null;
      renderDetail();
      return;
    }
    try {
      const data = await getVehicule(id);
      if (signal?.aborted || selectedId !== id) {
        return;
      }
      detailData = data;
      echData = null;
      renderDetail();
    } catch {
      if (signal?.aborted) {
        return;
      }
      detailData = null;
      renderDetail();
    }
  }

  async function load() {
    try {
      const data = await listVehicules({ filtre, q: recherche });
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      allVehicules = Array.isArray(data?.vehicules) ? data.vehicules : [];
      compteurs = data?.compteurs ?? compteurs;

      if (selectedId !== null && !allVehicules.some((v) => v.id === selectedId)) {
        selectedId = allVehicules[0]?.id ?? null;
      } else if (selectedId === null && allVehicules.length > 0 && (filtre === 'tous' || filtre === 'archives') && recherche.trim() === '') {
        selectedId = allVehicules[0].id;
      }

      renderSidebar();
      renderList();
      if (selectedId !== null) {
        await loadDetail(selectedId);
      } else {
        detailData = null;
        renderDetail();
      }

      if (pendingOpenNew) {
        pendingOpenNew = false;
        openNewVehicleSheet();
      }
    } catch {
      if (signal?.aborted) {
        return;
      }
      renderSidebar();
      renderList();
      renderDetail();
    }
  }

  function openRestoreAlert(vehicule) {
    // La plaque est déjà reprise : on le dit tout de suite, sans demander de confirmer.
    if (vehicule.plaqueReprise) {
      openRestoreImpossible(vehicule, vehicule.plaqueReprise);
      return;
    }
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const confirmBtn = el('button', {
      type: 'button',
      className: 'pf-btn',
      textContent: 'Restaurer',
      onClick: async () => {
        confirmBtn.disabled = true;
        try {
          await restoreVehicule(vehicule.id);
          closeSheet();
          filtre = 'tous';
          selectedId = vehicule.id;
          activeTab = 'apercu';
          emitVehiculesChanged();
          await load();
        } catch (err) {
          closeSheet({ restoreFocus: false });
          if (err.code === 'PLAQUE_REUSED') {
            openRestoreImpossible(vehicule, err.details);
            return;
          }
          errEl.textContent = err.message || 'Impossible de restaurer ce véhicule.';
          errEl.hidden = false;
          confirmBtn.disabled = false;
        }
      },
    });
    mountSheet(el('div', { className: 'pf-sheet-backdrop', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': `Restaurer ${vehicule.marque} ${vehicule.modele}` }, [
      el('div', { className: 'pf-alr' }, [
        el('div', { className: 'pf-alic' }, [iconArchive()]),
        el('h4', { textContent: `Restaurer la ${vehicule.marque} ${vehicule.modele} ?` }),
        el('p', { textContent: 'Le véhicule revient dans la liste « En service », sans conducteur. Ses échéances reprennent et les rappels repartent.' }),
        errEl,
        el('div', { className: 'pf-alb' }, [
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
          confirmBtn,
        ]),
      ]),
    ]), { preserveOpener: true });
  }

  function openRestoreImpossible(vehicule, reprise = null) {
    mountSheet(el('div', { className: 'pf-sheet-backdrop', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Restauration impossible' }, [
      el('div', { className: 'pf-alr' }, [
        el('div', { className: 'pf-alic' }, [iconAlert()]),
        el('h4', { textContent: `Impossible de restaurer la ${vehicule.marque} ${vehicule.modele}` }),
        el('p', { textContent: phrasePlaqueReprise(vehicule, reprise) }),
        el('div', { className: 'pf-alb' }, [
          el('button', { type: 'button', className: 'pf-btn', textContent: 'Fermer', onClick: () => closeSheet() }),
        ]),
      ]),
    ]), { preserveOpener: true });
  }

  function openArchiveAlert(vehicule) {
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const hasDriver = Boolean(vehicule.conducteur);
    const driverText = hasDriver
      ? ` et l’affectation de ${shortDriverName(vehicule.conducteur.prenom, vehicule.conducteur.nom)} se termine aujourd’hui`
      : '';
    const confirmBtn = el('button', {
      type: 'button',
      className: 'pf-btn is-danger',
      textContent: 'Archiver',
      onClick: async () => {
        confirmBtn.disabled = true;
        errEl.hidden = true;
        try {
          if (vehicule.conducteur?.affectationId) {
            await endAffectation(vehicule.conducteur.affectationId, todayIso());
          }
          await archiveVehicule(vehicule.id);
          closeSheet();
          selectedId = null;
          emitVehiculesChanged();
          await load();
        } catch (err) {
          errEl.textContent = err.message || 'Impossible d’archiver ce véhicule.';
          errEl.hidden = false;
          confirmBtn.disabled = false;
        }
      },
    });

    const overlay = el('div', {
      className: 'pf-sheet-backdrop',
      role: 'alertdialog',
      'aria-modal': 'true',
      'aria-label': `Archiver ${vehicule.marque} ${vehicule.modele}`,
    }, [
      el('div', { className: 'pf-alr' }, [
        el('div', { className: 'pf-alic' }, [iconArchive()]),
        el('h4', { textContent: `Archiver la ${vehicule.marque} ${vehicule.modele} ?` }),
        el('p', {
          textContent: `Le véhicule disparaît des listes. Son historique et ses documents sont conservés${driverText}.`,
        }),
        errEl,
        el('div', { className: 'pf-alb' }, [
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
          confirmBtn,
        ]),
      ]),
    ]);
    mountSheet(overlay, { preserveOpener: true });
  }

  function openNewVehicleSheet() {
    let categorie = 'utilitaire';
    let energie = 'diesel';

    const plaqueInput = el('input', { id: 'pf-nv-plaque', type: 'text', className: 'pf-inp is-lg', maxLength: '15', required: true, placeholder: 'GC-221-LV' });
    const plaqueErrEl = el('div', { className: 'pf-field-err', role: 'alert', hidden: true });
    const marqueInput = el('input', { id: 'pf-nv-marque', type: 'text', className: 'pf-inp is-lg', maxLength: '60', required: true, placeholder: 'Toyota' });
    const modeleInput = el('input', { id: 'pf-nv-modele', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true, placeholder: 'Proace' });
    const versionInput = el('input', { id: 'pf-nv-version', type: 'text', className: 'pf-inp is-lg', maxLength: '80', placeholder: 'Long 2.0 D-4D 120 ch' });
    const anneeInput = el('input', { id: 'pf-nv-annee', type: 'number', className: 'pf-inp is-lg', min: '1950', max: String(new Date().getFullYear() + 1), placeholder: '2022' });
    const kmInput = makeKmInput({ id: 'pf-nv-km', className: 'pf-inp is-lg', initial: 0 });
    const vinInput = el('input', { id: 'pf-nv-vin', type: 'text', className: 'pf-inp is-lg', maxLength: '40', placeholder: 'Facultatif' });
    const driverSelect = el('select', { id: 'pf-nv-driver', className: 'pf-inp is-lg' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);

    listEquipe().then((data) => {
      if (signal?.aborted || !driverSelect.isConnected) {
        return;
      }
      const drivers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur');
      for (const d of drivers) {
        const suffix = d.vehiculeActuel ? ` (actuellement sur ${d.vehiculeActuel.marque} ${d.vehiculeActuel.modele})` : '';
        driverSelect.appendChild(el('option', { value: d.id, textContent: `${d.prenom} ${d.nom}${suffix}` }));
      }
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Ajouter le véhicule' });
    let plaqueArchivee = null;
    const archiveBox = el('div', { className: 'pf-ec-plate-warn', hidden: true });
    const normaliser = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
    let verifTimer = null;
    plaqueInput.addEventListener('input', () => {
      window.clearTimeout(verifTimer);
      verifTimer = window.setTimeout(async () => {
        const saisie = normaliser(plaqueInput.value);
        plaqueArchivee = null;
        archiveBox.hidden = true;
        if (saisie.length < 5) {
          return;
        }
        try {
          const data = await listVehicules({ filtre: 'archives', q: plaqueInput.value.trim() });
          const trouve = (data?.vehicules ?? []).find((x) => normaliser(x.plaque) === saisie);
          if (!trouve || signal?.aborted || !archiveBox.isConnected) {
            return;
          }
          plaqueArchivee = trouve;
          archiveBox.replaceChildren(
            el('div', {}, [
              el('b', { textContent: `Cette plaque est celle de la ${trouve.marque} ${trouve.modele}, archivée le ${dateLongueSansJour(trouve.archiveLe)}.` }),
              el('span', { textContent: 'S’il s’agit du même véhicule, restaurez-le : vous retrouverez son historique et ses documents. Sinon, continuez pour créer un nouveau véhicule avec cette plaque.' }),
            ]),
            el('button', { type: 'button', className: 'pf-btn is-small', textContent: `Restaurer la ${trouve.modele}`, onClick: () => { closeSheet({ restoreFocus: false }); openRestoreAlert(trouve); } }),
          );
          archiveBox.hidden = false;
        } catch {
          // La vérification est facultative : l'API refuse de toute façon une plaque archivée non confirmée.
        }
      }, 350);
    });

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        plaqueErrEl.hidden = true;
        submitBtn.disabled = true;
        try {
          const payload = {
            plaque: plaqueInput.value.trim(),
            marque: marqueInput.value.trim(),
            modele: modeleInput.value.trim(),
            version: versionInput.value.trim() || null,
            categorie,
            energie,
            annee: anneeInput.value.trim() === '' ? null : Number(anneeInput.value.trim()),
            kilometrage: parseKmInputValue(kmInput.value),
            numero_serie: vinInput.value.trim() || null,
          };
          if (plaqueArchivee) {
            payload.plaque_archivee_acceptee = true;
          }
          if (driverSelect.value !== '') {
            payload.conducteur_id = driverSelect.value;
          }
          const created = await createVehicule(payload);
          closeSheet();
          selectedId = created?.vehicule?.id ?? null;
          activeTab = 'apercu';
          emitVehiculesChanged();
          await load();
        } catch (err) {
          if (err.code === 'FORFAIT_DEPASSE' && err.details) {
            ouvrirFeuilleForfaitDepasse(err.details, { onUpgraded: () => form.requestSubmit() });
          } else if (err.code === 'PLAQUE_ARCHIVED' || err.code === 'PLAQUE_TAKEN') {
            plaqueErrEl.textContent = err.message;
            plaqueErrEl.hidden = false;
            plaqueInput.focus();
          } else {
            errEl.textContent = err.message || 'Impossible d’ajouter ce véhicule.';
            errEl.hidden = false;
          }
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      el('div', { className: 'pf-f3' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-plaque', textContent: 'Plaque d’immatriculation' }), plaqueInput, plaqueErrEl]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-marque', textContent: 'Marque' }), marqueInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-modele', textContent: 'Modèle' }), modeleInput]),
      ]),
      archiveBox,
      el('div', { className: 'pf-f3' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-version', textContent: 'Version (facultatif)' }), versionInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-annee', textContent: 'Année' }), anneeInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-km', textContent: 'Kilométrage actuel' }), kmInput]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Type' }), buildSegmented(CATEGORIES, categorie, (v) => { categorie = v; })]),
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Carburant' }), buildSegmented(ENERGIES, energie, (v) => { energie = v; })]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-vin', textContent: 'Numéro de série (facultatif)' }), vinInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nv-driver', textContent: 'Conducteur (facultatif)' }), driverSelect]),
      ]),
      el('p', { className: 'pf-hlp', textContent: 'Vous pourrez changer le conducteur plus tard : l’historique des affectations est conservé.' }),
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        el('span', { className: 'pf-spacer' }),
        submitBtn,
      ]),
    ]);

    const overlay = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nouveau véhicule' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Nouveau véhicule' })]),
        form,
      ]),
    ]);
    mountSheet(overlay);
    plaqueInput.focus();
  }

  function openEditVehicleSheet(vehicule) {
    let categorie = vehicule.categorie || 'utilitaire';
    let energie = vehicule.energie || 'diesel';
    let statut = vehicule.statut || 'en_service';
    let confirmKmDecrease = false;

    const plaqueInput = el('input', { id: 'pf-ev-plaque', type: 'text', className: 'pf-inp is-lg', maxLength: '15', required: true, value: vehicule.plaque });
    const plaqueErrEl = el('div', { className: 'pf-field-err', role: 'alert', hidden: true });
    const marqueInput = el('input', { id: 'pf-ev-marque', type: 'text', className: 'pf-inp is-lg', maxLength: '60', required: true, value: vehicule.marque });
    const modeleInput = el('input', { id: 'pf-ev-modele', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true, value: vehicule.modele });
    const versionInput = el('input', { id: 'pf-ev-version', type: 'text', className: 'pf-inp is-lg', maxLength: '80', value: vehicule.version || '' });
    const anneeInput = el('input', { id: 'pf-ev-annee', type: 'number', className: 'pf-inp is-lg', min: '1950', max: String(new Date().getFullYear() + 1), value: vehicule.annee ?? '' });
    const kmInput = makeKmInput({ id: 'pf-ev-km', className: 'pf-inp is-lg', initial: vehicule.kilometrage ?? 0 });
    const vinInput = el('input', { id: 'pf-ev-vin', type: 'text', className: 'pf-inp is-lg', maxLength: '40', value: vehicule.numeroSerie || '' });
    const currentDriverId = vehicule.conducteur?.id || '';
    const driverSelect = el('select', { id: 'pf-ev-driver', className: 'pf-inp is-lg' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);

    listEquipe().then((data) => {
      if (signal?.aborted || !driverSelect.isConnected) {
        return;
      }
      const drivers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur');
      for (const d of drivers) {
        const isCurrent = d.id === currentDriverId;
        const suffix = !isCurrent && d.vehiculeActuel ? ` (actuellement sur ${d.vehiculeActuel.marque} ${d.vehiculeActuel.modele})` : '';
        driverSelect.appendChild(el('option', {
          value: d.id,
          textContent: `${shortDriverName(d.prenom, d.nom)}${suffix}`,
          selected: isCurrent,
        }));
      }
      driverSelect.value = currentDriverId;
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Enregistrer' });

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        plaqueErrEl.hidden = true;
        submitBtn.disabled = true;
        try {
          await updateVehicule({
            id: vehicule.id,
            plaque: plaqueInput.value.trim(),
            marque: marqueInput.value.trim(),
            modele: modeleInput.value.trim(),
            version: versionInput.value.trim() || null,
            categorie,
            energie,
            statut,
            annee: anneeInput.value.trim() === '' ? null : Number(anneeInput.value.trim()),
            kilometrage: parseKmInputValue(kmInput.value),
            numero_serie: vinInput.value.trim() || null,
            confirmer_baisse_km: confirmKmDecrease,
          });
          const nextDriverId = driverSelect.value;
          if (nextDriverId !== currentDriverId) {
            if (nextDriverId !== '') {
              await assignAffectation({ vehicule_id: vehicule.id, conducteur_id: nextDriverId, debut: todayIso() });
            } else if (vehicule.conducteur?.affectationId) {
              await endAffectation(vehicule.conducteur.affectationId, todayIso());
            }
          }
          closeSheet();
          emitVehiculesChanged();
          await load();
        } catch (err) {
          if (err.code === 'FORFAIT_DEPASSE' && err.details) {
            ouvrirFeuilleForfaitDepasse(err.details, { onUpgraded: () => form.requestSubmit() });
          } else if (err.code === 'PLAQUE_ARCHIVED' || err.code === 'PLAQUE_TAKEN') {
            plaqueErrEl.textContent = err.message;
            plaqueErrEl.hidden = false;
            plaqueInput.focus();
          } else if (err.code === 'KM_DECREASE_CONFIRMATION_REQUIRED') {
            confirmKmDecrease = true;
            errEl.textContent = `${err.message} Cliquez à nouveau sur « Enregistrer » pour valider.`;
            errEl.hidden = false;
          } else {
            errEl.textContent = err.message || 'Impossible de modifier ce véhicule.';
            errEl.hidden = false;
          }
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      el('div', { className: 'pf-f3' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-plaque', textContent: 'Plaque d’immatriculation' }), plaqueInput, plaqueErrEl]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-marque', textContent: 'Marque' }), marqueInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-modele', textContent: 'Modèle' }), modeleInput]),
      ]),
      el('div', { className: 'pf-f3' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-version', textContent: 'Version (facultatif)' }), versionInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-annee', textContent: 'Année' }), anneeInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-km', textContent: 'Kilométrage actuel' }), kmInput]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Type' }), buildSegmented(CATEGORIES, categorie, (v) => { categorie = v; })]),
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Carburant' }), buildSegmented(ENERGIES, energie, (v) => { energie = v; })]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Statut' }), buildSegmented(STATUTS, statut, (v) => { statut = v; })]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-driver', textContent: 'Conducteur (facultatif)' }), driverSelect]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ev-vin', textContent: 'Numéro de série (facultatif)' }), vinInput]),
        el('div', { className: 'pf-fld' }),
      ]),
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', {
          type: 'button',
          className: 'pf-link-danger',
          textContent: 'Archiver le véhicule',
          onClick: () => openArchiveAlert(vehicule),
        }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        submitBtn,
      ]),
    ]);

    const overlay = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Modifier le véhicule' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Modifier le véhicule' })]),
        form,
      ]),
    ]);
    mountSheet(overlay);
  }

  function openAssignDriverSheet(vehicule, affectations) {
    const current = vehicule.conducteur;
    const driverSelect = el('select', { id: 'pf-ad-driver', className: 'pf-inp is-lg', required: true });
    const dateInput = el('input', { id: 'pf-ad-date', type: 'date', className: 'pf-inp is-lg', required: true, value: todayIso(), max: todayIso() });
    const infoEl = el('p', { className: 'pf-hlp' });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: current ? 'Changer de conducteur' : 'Affecter un conducteur' });

    let driversCache = [];
    const updateInfo = () => {
      const prevDay = formatShortDate(previousDayIso(dateInput.value || todayIso()));
      const picked = driversCache.find((d) => d.id === driverSelect.value);
      const parts = [];
      if (current) {
        parts.push(`L’affectation de ${shortDriverName(current.prenom, current.nom)} se terminera le ${prevDay}.`);
      }
      if (picked?.vehiculeActuel && picked.vehiculeActuel.id !== vehicule.id) {
        parts.push(`${shortDriverName(picked.prenom, picked.nom)} quitte ${picked.vehiculeActuel.marque} ${picked.vehiculeActuel.modele}, qui n’aura plus de conducteur.`);
      }
      infoEl.textContent = parts.join(' ');
    };

    driverSelect.addEventListener('change', updateInfo);
    dateInput.addEventListener('input', updateInfo);

    listEquipe().then((data) => {
      if (signal?.aborted || !driverSelect.isConnected) {
        return;
      }
      driversCache = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur' && (!current || u.id !== current.id));
      for (const d of driversCache) {
        const permis = formatDriverPermis(d);
        driverSelect.appendChild(el('option', {
          value: d.id,
          textContent: `${d.prenom} ${d.nom}${permis ? ` · ${permis}` : ''}`,
        }));
      }
      updateInfo();
    }).catch(() => {});

    const currentBox = current
      ? el('div', { className: 'pf-cur-driver' }, [
        el('div', { className: 'pf-av pf-av-0', textContent: initiales(current.prenom, current.nom) }),
        el('div', {}, [
          el('b', { textContent: `Conducteur actuel : ${shortDriverName(current.prenom, current.nom)}` }),
          el('small', { textContent: `Affecté depuis le ${formatShortDate(current.depuis)}` }),
        ]),
      ])
      : null;

    const historyBox = affectations.length > 0
      ? el('div', {}, [
        el('div', { className: 'pf-sg pf-sg-flush', textContent: 'Historique des affectations' }),
        el('div', { className: 'pf-hist-box' }, affectations.map((a) => (
          el('div', { className: 'pf-ln' }, [
            el('span', {}, [
              el('span', { className: `pf-aff-dot${a.fin === null ? ' is-on' : ''}` }),
              shortDriverName(a.prenom, a.nom),
            ]),
            el('span', { className: 'pf-mut2', textContent: formatAffectationRange(a.debut, a.fin) }),
          ])
        ))),
      ])
      : null;

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        if (!driverSelect.value) {
          return;
        }
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          await assignAffectation({
            vehicule_id: vehicule.id,
            conducteur_id: driverSelect.value,
            debut: dateInput.value,
          });
          closeSheet();
          emitVehiculesChanged();
          window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
          await load();
        } catch (err) {
          errEl.textContent = err.message || 'Impossible de modifier l’affectation.';
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      currentBox,
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ad-driver', textContent: 'Nouveau conducteur' }), driverSelect]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ad-date', textContent: 'À partir du' }), dateInput]),
      ]),
      infoEl,
      historyBox,
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        el('span', { className: 'pf-spacer' }),
        submitBtn,
      ]),
    ]);

    const overlay = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Changer de conducteur' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: current ? 'Changer de conducteur' : 'Affecter un conducteur' })]),
        form,
      ]),
    ]);
    mountSheet(overlay);
  }

  function renderSidebar() {
    sideEl.textContent = '';
    if (ctx.windowControls) {
      const dragBar = el('div', { className: 'pf-side-dots' }, [ctx.windowControls]);
      sideEl.appendChild(dragBar);
      if (typeof ctx.attachDragHandle === 'function') {
        ctx.attachDragHandle(dragBar);
      }
    }

    const items = [
      { id: 'tous', label: 'Tous les véhicules', count: compteurs.tous, dot: null },
      { id: 'en_service', label: 'En service', count: compteurs.en_service, dot: 'is-green' },
      { id: 'en_atelier', label: 'En atelier', count: compteurs.en_atelier, dot: 'is-amber' },
      { id: 'sans_conducteur', label: 'Sans conducteur', count: compteurs.sans_conducteur, dot: 'is-grey' },
    ];

    sideEl.appendChild(el('div', { className: 'pf-sg', textContent: 'Flotte' }));
    for (const item of items) {
      sideEl.appendChild(el('button', {
        type: 'button',
        className: `pf-si${filtre === item.id ? ' is-active' : ''}`,
        onClick: () => {
          filtre = item.id;
          load();
        },
      }, [
        item.dot ? el('span', { className: `pf-si-dot ${item.dot}` }) : null,
        el('span', { className: 'pf-si-label', textContent: item.label }),
        el('b', { textContent: String(item.count) }),
      ]));
    }

    sideEl.appendChild(el('div', { className: 'pf-sg', textContent: 'Archive' }));
    sideEl.appendChild(el('button', {
      type: 'button',
      className: `pf-si${filtre === 'archives' ? ' is-active' : ''}`,
      onClick: () => {
        filtre = 'archives';
        selectedId = null;
        activeTab = 'apercu';
        load();
      },
    }, [
      el('span', { className: 'pf-si-label', textContent: 'Archivés' }),
      el('b', { textContent: String(compteurs.archives ?? 0) }),
    ]));

    // Section « À surveiller » (S12) : anomalies ouvertes, km à vérifier, sans saisie depuis N j.
    const joursRappel = compteurs.rappel_km_jours ?? 3;
    const surveillerItems = [
      { id: 'anomalies_ouvertes', label: 'Anomalies ouvertes', count: compteurs.anomalies_ouvertes ?? 0 },
      { id: 'km_a_verifier', label: 'Kilométrage à vérifier', count: compteurs.km_a_verifier ?? 0 },
      { id: 'sans_saisie', label: `Sans saisie depuis ${joursRappel} j`, count: compteurs.sans_saisie ?? 0 },
    ];
    sideEl.appendChild(el('div', { className: 'pf-sg', textContent: 'À surveiller' }));
    surveillerItems.forEach((it) => {
      sideEl.appendChild(el('button', {
        type: 'button',
        className: `pf-si${filtre === it.id ? ' is-active' : ''}`,
        onClick: () => {
          filtre = it.id;
          selectedId = null;
          activeTab = 'activite';
          load();
        },
      }, [
        el('span', { className: 'pf-si-label', textContent: it.label }),
        el('b', { textContent: String(it.count) }),
      ]));
    });
  }

  function renderList() {
    midEl.textContent = '';
    const titleMap = {
      tous: 'Tous les véhicules',
      en_service: 'En service',
      en_atelier: 'En atelier',
      sans_conducteur: 'Sans conducteur',
      archives: 'Archivés',
      anomalies_ouvertes: 'Anomalies ouvertes',
      km_a_verifier: 'Kilométrage à vérifier',
      sans_saisie: 'Sans saisie',
    };

    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Plaque, modèle, conducteur…',
      'aria-label': 'Rechercher un véhicule',
      onInput: (event) => {
        recherche = event.target.value;
        load();
      },
    });

    midEl.appendChild(el('div', { className: 'pf-mt' }, [
      el('h3', { textContent: titleMap[filtre] || 'Tous les véhicules' }),
      filtre === 'archives' ? null : el('button', {
        type: 'button',
        className: 'pf-btn is-small',
        textContent: '＋ Véhicule',
        onClick: openNewVehicleSheet,
      }),
    ]));
    midEl.appendChild(el('div', { className: 'pf-srch' }, [iconSearch(), searchInput]));

    if (allVehicules.length === 0) {
      midEl.appendChild(el('div', { className: 'pf-emp' }, [
        el('div', { className: 'pf-eic' }, [iconVehicleEmpty()]),
        el('h4', { textContent: recherche.trim() !== '' ? 'Aucun résultat' : (filtre === 'archives' ? 'Aucun véhicule archivé' : 'Aucun véhicule') }),
        el('p', {
          textContent: recherche.trim() !== ''
            ? 'Essayez une autre plaque, marque ou nom de conducteur.'
            : 'Ajoutez votre premier véhicule : plaque, modèle, kilométrage. Vous pourrez ensuite l’affecter à un conducteur et y joindre ses documents.',
        }),
        recherche.trim() !== '' || filtre === 'archives' ? null : el('button', {
          type: 'button',
          className: 'pf-btn',
          textContent: '＋ Ajouter un véhicule',
          onClick: openNewVehicleSheet,
        }),
      ]));
      return;
    }

    const listEl = el('div', { className: 'pf-list' });
    for (const v of allVehicules) {
      const driverSub = filtre === 'archives'
        ? `archivé ${formatArchiveLe(v.archiveLe)}`
        : (v.conducteur ? shortDriverName(v.conducteur.prenom, v.conducteur.nom) : 'Sans conducteur');
      const next = prochaineLabel(v.prochaineEcheance);
      listEl.appendChild(el('button', {
        type: 'button',
        className: `pf-crow${selectedId === v.id ? ' is-active' : ''}`,
        onClick: () => {
          selectedId = v.id;
          const estSurveiller = filtre === 'anomalies_ouvertes' || filtre === 'km_a_verifier' || filtre === 'sans_saisie';
          activeTab = estSurveiller ? 'activite' : 'apercu';
          renderList();
          loadDetail(v.id);
        },
      }, [
        el('span', { className: 'pf-vicon' }, [iconVehicle()]),
        el('span', { className: 'pf-crow-main' }, [
          el('b', { textContent: `${v.marque} ${v.modele}` }),
          el('small', { textContent: `${v.plaque} · ${driverSub}` }),
        ]),
        next ? el('span', { className: `pf-ec-vnext is-${next.tone}`, textContent: next.text }) : null,
      ]));
    }
    midEl.appendChild(listEl);
  }

  function renderEcheancesTab(body, v, archive) {
    if (!echData || echData.id !== v.id) {
      body.appendChild(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
      getEcheancesCible('vehicule', v.id).then((d) => {
        if (signal?.aborted || selectedId !== v.id) {
          return;
        }
        echData = { id: v.id, ...d };
        renderDetail();
      }).catch(() => {});
      return;
    }
    body.appendChild(el('div', { className: 'pf-dhh' }, [
      el('h4', { textContent: 'Échéances du véhicule' }),
      archive ? null : el('button', {
        type: 'button',
        className: 'pf-btn is-small',
        textContent: '＋ Échéance',
        onClick: () => ctx.openApp?.('echeances', { openNewEcheance: true, preCible: { type: 'vehicule', id: v.id } }),
      }),
    ]));
    const ouvertes = echData.echeances.filter((e) => e.statut !== 'fait');
    body.appendChild(el('div', { className: 'pf-card' }, ouvertes.length > 0
      ? ouvertes.map((e) => el('div', { className: 'pf-ln pf-ec-vrow' }, [
        el('span', { className: 'pf-ec-vmain' }, [
          el('b', { textContent: titreEcheance(e) }),
          el('small', { textContent: [frequenceLibelle(e), e.statut === 'rdv_pris' && e.rdv ? `RDV le ${jourMoisCourt(String(e.rdv.le).slice(0, 10))} à ${heureCourte(e.rdv.le)}` : null].filter(Boolean).join(' · ') }),
        ]),
        el('span', { className: 'pf-ec-vdate', textContent: e.mode === 'km' ? `à ${formatNumber(e.kmEcheance)} km` : jourMoisAnnee(e.dateEcheance) }),
        chipEl(statutChip(e)),
      ]))
      : [el('p', { className: 'pf-mut2', textContent: 'Aucune échéance pour ce véhicule.' })]));
    if (echData.historique.length > 0) {
      const libelle = { fait: 'vérifié', report: 'reportée', annulation: 'annulée' };
      body.appendChild(el('h4', { className: 'pf-sec-title', textContent: 'Historique' }));
      body.appendChild(el('div', { className: 'pf-card' }, echData.historique
        .filter((h) => libelle[h.type])
        .slice(0, 6)
        .map((h) => el('div', { className: 'pf-ln' }, [
          el('span', { textContent: `${h.titre} · ${libelle[h.type]}${h.motif ? ` · ${h.motif}` : ''}` }),
          el('span', { className: 'pf-mut2', textContent: jourMoisAnnee(String(h.creeLe).slice(0, 10)) }),
        ]))));
    }
  }

  function renderDetail() {
    detEl.textContent = '';
    if (!detailData?.vehicule) {
      detEl.appendChild(el('div', { className: 'pf-emp is-right' }, [
        el('p', { textContent: 'La fiche d’un véhicule apparaîtra ici : conducteur, documents, historique.' }),
      ]));
      return;
    }

    const v = detailData.vehicule;
    const docs = Array.isArray(detailData.documents) ? detailData.documents : [];
    const affs = Array.isArray(detailData.affectations) ? detailData.affectations : [];
    const displayName = `${v.marque} ${v.modele}${v.version ? ` ${v.version}` : ''}`;
    const metaParts = [energieLabel(v.energie)];
    if (v.annee) {
      metaParts.push(String(v.annee));
    }
    if (v.puissanceCh) {
      metaParts.push(`${v.puissanceCh} ch`);
    }

    const archive = Boolean(v.archiveLe);
    const toolbar = el('div', { className: 'pf-dt' }, archive
      ? [
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-small', textContent: 'Restaurer', onClick: () => openRestoreAlert(v) }),
      ]
      : [
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Modifier', onClick: () => openEditVehicleSheet(v) }),
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary is-small',
          textContent: v.conducteur ? 'Changer de conducteur' : 'Affecter un conducteur',
          onClick: () => openAssignDriverSheet(v, affs),
        }),
      ]);

    const head = el('div', { className: 'pf-dh' }, [
      el('div', { className: 'pf-pic' }, [iconVanIllustration()]),
      el('div', { className: 'pf-dh-info' }, [
        el('h2', { textContent: displayName }),
        el('div', { className: 'pf-dh-meta' }, [
          buildPlaque(v.plaque, v.paysPlaque),
          el('span', { textContent: metaParts.join(' · ') }),
        ]),
        el('div', { className: 'pf-dh-chips' }, [
          el('span', { className: 'pf-chip', textContent: archive ? 'Archivé' : statutVehiculeLabel(v.statut) }),
        ]),
      ]),
    ]);

    const tabs = el('div', { className: 'pf-tabs' }, [
      { id: 'apercu', label: 'Aperçu' },
      { id: 'documents', label: 'Documents' },
      { id: 'echeances', label: 'Échéances' },
      { id: 'couts', label: 'Coûts' },
      { id: 'activite', label: 'Activité' },
      { id: 'affectations', label: 'Affectations' },
    ].map((t) => el('button', {
      type: 'button',
      className: `pf-tab${activeTab === t.id ? ' is-active' : ''}`,
      textContent: t.label,
      onClick: () => {
        activeTab = t.id;
        renderDetail();
      },
    })));

    const banner = archive
      ? el('p', { className: 'pf-ec-banner', textContent: `Archivé le ${dateLongueSansJour(v.archiveLe)}${v.archivePar ? ` par ${v.archivePar}` : ''}. Son historique, ses documents et ses échéances sont conservés ; les rappels sont arrêtés.` })
      : null;

    const body = el('div', { className: 'pf-det-pad' });

    if (activeTab === 'apercu') {
      const lastDocText = archive ? 'conservés' : (docs.length > 0 ? `dernier ajout le ${formatDayMonth(docs[0].creeLe)}` : 'aucun document');
      const kmSub = archive ? 'au moment de l’archivage' : (v.dateReleveKm ? `Mis à jour par le gestionnaire le ${formatDayMonth(v.dateReleveKm)}` : '—');

      body.appendChild(el('div', { className: 'pf-kgrid' }, [
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Kilométrage' }),
          el('div', { className: 'pf-kval pf-tabular', textContent: `${formatNumber(v.kilometrage)} km` }),
          el('div', { className: 'pf-ksub', textContent: kmSub }),
        ]),
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Conducteur' }),
          archive
            ? el('div', {}, [
              el('b', { textContent: 'Aucun' }),
              el('div', { className: 'pf-ksub', textContent: affs[0] ? `dernier : ${shortDriverName(affs[0].prenom, affs[0].nom)}${affs[0].fin ? `, jusqu’au ${formatDayMonth(affs[0].fin)}` : ''}` : 'Non affecté' }),
            ])
            : v.conducteur
            ? el('div', { className: 'pf-kdriver' }, [
              el('span', { className: 'pf-av pf-av-0', textContent: initiales(v.conducteur.prenom, v.conducteur.nom) }),
              el('div', {}, [
                el('b', { textContent: shortDriverName(v.conducteur.prenom, v.conducteur.nom) }),
                el('div', { className: 'pf-ksub', textContent: `depuis le ${formatShortDate(v.conducteur.depuis)}` }),
              ]),
            ])
            : el('div', {}, [
              el('b', { textContent: 'Aucun conducteur' }),
              el('div', { className: 'pf-ksub', textContent: 'Non affecté' }),
            ]),
        ]),
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Documents' }),
          el('div', { className: 'pf-kval pf-tabular', textContent: String(docs.length) }),
          el('div', { className: 'pf-ksub', textContent: lastDocText }),
        ]),
      ]));

      body.appendChild(el('div', { className: 'pf-two' }, [
        el('div', { className: 'pf-card' }, [
          el('h4', { textContent: 'Caractéristiques' }),
          el('div', { className: 'pf-ln' }, [el('span', { className: 'pf-mut2', textContent: 'Type' }), el('b', { textContent: categorieLabel(v.categorie) })]),
          el('div', { className: 'pf-ln' }, [el('span', { className: 'pf-mut2', textContent: 'Carburant' }), el('b', { textContent: energieLabel(v.energie) })]),
          el('div', { className: 'pf-ln' }, [el('span', { className: 'pf-mut2', textContent: 'Année' }), el('b', { textContent: v.annee ? String(v.annee) : '—' })]),
          el('div', { className: 'pf-ln' }, [el('span', { className: 'pf-mut2', textContent: 'Numéro de série' }), el('b', { textContent: v.numeroSerie || '—' })]),
        ]),
        el('div', { className: 'pf-card' }, [
          el('h4', { textContent: 'Affectations' }),
          ...(affs.length > 0
            ? affs.slice(0, 4).map((a) => el('div', { className: 'pf-ln' }, [
              el('span', {}, [
                el('span', { className: `pf-aff-dot${a.fin === null ? ' is-on' : ''}` }),
                shortDriverName(a.prenom, a.nom),
              ]),
              el('span', { className: 'pf-mut2', textContent: formatAffectationRange(a.debut, a.fin) }),
            ]))
            : [el('p', { className: 'pf-mut2', textContent: 'Aucune affectation enregistrée.' })]),
        ]),
      ]));

      const pills = el('div', { className: 'pf-doc-pills' }, [
        ...docs.map((d) => {
          const badge = documentBadge(d.mime);
          return el('button', {
            type: 'button',
            className: 'pf-doc-pill',
            onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: false, onDeleted: () => loadDetail(v.id) }),
          }, [
            el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
            el('span', { textContent: d.nomAffiche }),
          ]);
        }),
        archive ? null : el('button', {
          type: 'button',
          className: 'pf-btn is-secondary is-small',
          textContent: '＋ Ajouter',
          onClick: () => openAddDocumentSheet({ cibleType: 'vehicule', cibleId: v.id, isMobile: false, onAdded: () => loadDetail(v.id) }),
        }),
      ]);
      body.appendChild(el('div', {}, [
        el('h4', { className: 'pf-sec-title', textContent: 'Documents' }),
        pills,
      ]));
    } else if (activeTab === 'documents') {
      body.appendChild(el('div', { className: 'pf-dhh' }, [
        el('h4', { textContent: 'Documents du véhicule' }),
        archive ? null : el('button', {
          type: 'button',
          className: 'pf-btn is-small',
          textContent: '＋ Ajouter un document',
          onClick: () => openAddDocumentSheet({ cibleType: 'vehicule', cibleId: v.id, isMobile: false, onAdded: () => loadDetail(v.id) }),
        }),
      ]));

      if (docs.length === 0) {
        body.appendChild(el('div', { className: 'pf-card' }, [
          el('p', { className: 'pf-mut2', textContent: 'Aucun document joint à ce véhicule.' }),
        ]));
      } else {
        body.appendChild(el('div', { className: 'pf-card' }, docs.map((d) => {
          const badge = documentBadge(d.mime);
          return el('div', { className: 'pf-ln is-doc' }, [
            el('span', {}, [
              el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
              el('span', {}, [
                el('b', { textContent: d.nomAffiche }),
                el('small', { textContent: `Ajouté le ${formatShortDate(d.creeLe)} · ${formatFileSize(d.taille)}` }),
              ]),
            ]),
            el('button', {
              type: 'button',
              className: 'pf-alink',
              textContent: 'Ouvrir',
              onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: false, onDeleted: () => loadDetail(v.id) }),
            }),
          ]);
        })));
      }
      body.appendChild(el('p', {
        className: 'pf-hlp pf-mt-10',
        textContent: 'PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d’être conservées.',
      }));
    } else if (activeTab === 'echeances') {
      renderEcheancesTab(body, v, archive);
    } else if (activeTab === 'couts') {
      renderOngletCoutsVehicule(body, v, { archive, signal, container, apresChangement: () => { renderDetail(); } });
    } else if (activeTab === 'activite') {
      renderOngletActiviteVehicule(body, v.id, { signal, mobile: false, onChanged: () => { load(); loadDetail(v.id); } });
    } else {
      body.appendChild(el('div', { className: 'pf-dhh' }, [
        el('h4', { textContent: 'Historique des affectations' }),
        archive ? null : el('button', {
          type: 'button',
          className: 'pf-btn is-secondary is-small',
          textContent: v.conducteur ? 'Changer de conducteur' : 'Affecter un conducteur',
          onClick: () => openAssignDriverSheet(v, affs),
        }),
      ]));
      body.appendChild(el('div', { className: 'pf-card' }, affs.length > 0
        ? affs.map((a) => el('div', { className: 'pf-ln' }, [
          el('span', {}, [
            el('span', { className: `pf-aff-dot${a.fin === null ? ' is-on' : ''}` }),
            `${a.prenom} ${a.nom}`,
          ]),
          el('span', { className: 'pf-mut2', textContent: formatAffectationRange(a.debut, a.fin) }),
        ]))
        : [el('p', { className: 'pf-mut2', textContent: 'Aucune affectation enregistrée.' })]));
    }

    detEl.appendChild(toolbar);
    detEl.appendChild(head);
    if (banner) {
      detEl.appendChild(banner);
    }
    detEl.appendChild(tabs);
    detEl.appendChild(body);
  }

  renderSidebar();
  renderList();
  renderDetail();
  load();

  window.addEventListener('pf:equipe-changed', () => {
    if (!signal?.aborted && container.isConnected) {
      load();
    }
  }, signal ? { signal } : undefined);
}

export function renderVehiculesMobile(container, ctx) {
  const { signal } = ctx;
  let allVehicules = [];
  let compteurs = { tous: 0, en_service: 0, en_atelier: 0, sans_conducteur: 0, archives: 0 };
  let echMobile = null;
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let detailData = null;
  let subView = 'fiche'; // 'fiche' | 'documents'
  let sheetBackdrop = null;
  let sheetEl = null;
  let alertEl = null;
  let sheetOpener = null;
  let pendingOpenNew = Boolean(ctx.openNewVehicle);

  const onMobileKeyDown = (event) => {
    if (event.key === 'Escape' && (sheetEl || alertEl)) {
      event.preventDefault();
      event.stopPropagation();
      if (alertEl) {
        alertEl.remove();
        alertEl = null;
      } else {
        closeSheet();
      }
    }
  };

  function closeSheet({ restoreFocus = true } = {}) {
    document.removeEventListener('keydown', onMobileKeyDown, true);
    sheetBackdrop?.remove();
    sheetEl?.remove();
    alertEl?.remove();
    sheetBackdrop = null;
    sheetEl = null;
    alertEl = null;
    if (restoreFocus && sheetOpener && sheetOpener.isConnected) {
      sheetOpener.focus({ preventScroll: true });
      sheetOpener = null;
    }
  }

  function showSheet(title, children) {
    sheetOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeSheet({ restoreFocus: false });
    sheetBackdrop = el('div', { className: 'pf-sheetm-backdrop', onClick: () => closeSheet() });
    sheetEl = el('div', { className: 'pf-sheetm', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, [
      el('div', { className: 'pf-sheh' }, [
        el('button', { type: 'button', textContent: 'Annuler', onClick: () => closeSheet() }),
        el('b', { textContent: title }),
        el('span', { className: 'pf-sheh-sp' }),
      ]),
      ...children,
    ]);
    document.body.appendChild(sheetBackdrop);
    document.body.appendChild(sheetEl);
    document.addEventListener('keydown', onMobileKeyDown, true);
  }

  function emitVehiculesChanged() {
    window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
  }

  async function loadDetail(id) {
    try {
      const data = await getVehicule(id);
      if (signal?.aborted || selectedId !== id) {
        return;
      }
      detailData = data;
      echMobile = null;
      render();
    } catch {
      if (signal?.aborted) {
        return;
      }
      selectedId = null;
      detailData = null;
      render();
    }
  }

  async function load() {
    try {
      const data = await listVehicules({ filtre, q: recherche });
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      allVehicules = Array.isArray(data?.vehicules) ? data.vehicules : [];
      compteurs = data?.compteurs ?? compteurs;
      render();
      if (pendingOpenNew) {
        pendingOpenNew = false;
        openNewVehicleSheet();
      }
    } catch {
      if (!signal?.aborted) {
        render();
      }
    }
  }

  function openArchiveAlertMobile(vehicule) {
    alertEl?.remove();
    const hasDriver = Boolean(vehicule.conducteur);
    const driverText = hasDriver
      ? ` L’affectation de ${shortDriverName(vehicule.conducteur.prenom, vehicule.conducteur.nom)} se termine aujourd’hui.`
      : '';
    alertEl = el('div', { className: 'pf-ioscrim', role: 'alertdialog', 'aria-modal': 'true' }, [
      el('div', { className: 'pf-ioal' }, [
        el('b', { textContent: `Archiver la ${vehicule.marque} ${vehicule.modele} ?` }),
        el('p', { textContent: `Son historique et ses documents sont conservés.${driverText}` }),
        el('div', { className: 'pf-iob' }, [
          el('button', { type: 'button', textContent: 'Annuler', onClick: () => { alertEl?.remove(); alertEl = null; } }),
          el('button', {
            type: 'button',
            textContent: 'Archiver',
            onClick: async () => {
              try {
                if (vehicule.conducteur?.affectationId) {
                  await endAffectation(vehicule.conducteur.affectationId, todayIso());
                }
                await archiveVehicule(vehicule.id);
                closeSheet();
                selectedId = null;
                detailData = null;
                emitVehiculesChanged();
                await load();
              } catch {
                alertEl?.remove();
                alertEl = null;
              }
            },
          }),
        ]),
      ]),
    ]);
    document.body.appendChild(alertEl);
  }

  function alerteRestaurationImpossibleMobile(vehicule, reprise) {
    alertEl?.remove();
    alertEl = el('div', { className: 'pf-ioscrim', role: 'alertdialog', 'aria-modal': 'true' }, [
      el('div', { className: 'pf-ioal' }, [
        el('b', { textContent: `Impossible de restaurer la ${vehicule.marque} ${vehicule.modele}` }),
        el('p', { textContent: phrasePlaqueReprise(vehicule, reprise) }),
        el('div', { className: 'pf-iob' }, [el('button', { type: 'button', textContent: 'Fermer', onClick: () => { alertEl?.remove(); alertEl = null; } })]),
      ]),
    ]);
    document.body.appendChild(alertEl);
  }

  function openRestoreAlertMobile(vehicule) {
    if (vehicule.plaqueReprise) {
      alerteRestaurationImpossibleMobile(vehicule, vehicule.plaqueReprise);
      return;
    }
    alertEl?.remove();
    alertEl = el('div', { className: 'pf-ioscrim', role: 'alertdialog', 'aria-modal': 'true' }, [
      el('div', { className: 'pf-ioal' }, [
        el('b', { textContent: `Restaurer la ${vehicule.marque} ${vehicule.modele} ?` }),
        el('p', { textContent: 'Le véhicule revient dans la liste, sans conducteur. Ses échéances reprennent et les rappels repartent.' }),
        el('div', { className: 'pf-iob' }, [
          el('button', { type: 'button', textContent: 'Annuler', onClick: () => { alertEl?.remove(); alertEl = null; } }),
          el('button', {
            type: 'button',
            textContent: 'Restaurer',
            onClick: async () => {
              try {
                await restoreVehicule(vehicule.id);
                closeSheet();
                filtre = 'tous';
                selectedId = vehicule.id;
                emitVehiculesChanged();
                await load();
                await loadDetail(vehicule.id);
              } catch (err) {
                if (err.code === 'PLAQUE_REUSED') {
                  alerteRestaurationImpossibleMobile(vehicule, err.details);
                  return;
                }
                alertEl?.remove();
                alertEl = el('div', { className: 'pf-ioscrim', role: 'alertdialog', 'aria-modal': 'true' }, [
                  el('div', { className: 'pf-ioal' }, [
                    el('b', { textContent: `Impossible de restaurer la ${vehicule.marque} ${vehicule.modele}` }),
                    el('p', { textContent: err.message || 'Réessayez dans un instant.' }),
                    el('div', { className: 'pf-iob' }, [el('button', { type: 'button', textContent: 'Fermer', onClick: () => { alertEl?.remove(); alertEl = null; } })]),
                  ]),
                ]);
                document.body.appendChild(alertEl);
              }
            },
          }),
        ]),
      ]),
    ]);
    document.body.appendChild(alertEl);
  }

  function openNewVehicleSheet() {
    let categorie = 'utilitaire';
    let energie = 'diesel';
    const plaqueInput = el('input', { id: 'pf-nvm-plaque', type: 'text', maxLength: '15', required: true, placeholder: 'GC-221-LV' });
    const plaqueErrEl = el('div', { className: 'pf-field-err', role: 'alert', hidden: true });
    const marqueInput = el('input', { id: 'pf-nvm-marque', type: 'text', maxLength: '60', required: true, placeholder: 'Toyota' });
    const modeleInput = el('input', { id: 'pf-nvm-modele', type: 'text', maxLength: '80', required: true, placeholder: 'Proace' });
    const versionInput = el('input', { id: 'pf-nvm-version', type: 'text', maxLength: '80', placeholder: 'Long 2.0 D-4D 120 ch' });
    const anneeInput = el('input', { id: 'pf-nvm-annee', type: 'number', min: '1950', max: String(new Date().getFullYear() + 1), placeholder: '2022' });
    const kmInput = makeKmInput({ id: 'pf-nvm-km', initial: 0 });
    const driverSelect = el('select', { id: 'pf-nvm-driver' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);
    listEquipe().then((data) => {
      if (!driverSelect.isConnected) return;
      const drivers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur');
      for (const d of drivers) {
        const suffix = d.vehiculeActuel ? ` (${d.vehiculeActuel.marque} ${d.vehiculeActuel.modele})` : '';
        driverSelect.appendChild(el('option', { value: d.id, textContent: `${shortDriverName(d.prenom, d.nom)}${suffix}` }));
      }
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Ajouter le véhicule' });
    let plaqueArchivee = null;
    const archiveBox = el('div', { className: 'pf-ec-plate-warn is-mobile', hidden: true });
    const normaliser = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
    let verifTimer = null;
    plaqueInput.addEventListener('input', () => {
      window.clearTimeout(verifTimer);
      verifTimer = window.setTimeout(async () => {
        const saisie = normaliser(plaqueInput.value);
        plaqueArchivee = null;
        archiveBox.hidden = true;
        if (saisie.length < 5) {
          return;
        }
        try {
          const data = await listVehicules({ filtre: 'archives', q: plaqueInput.value.trim() });
          const trouve = (data?.vehicules ?? []).find((x) => normaliser(x.plaque) === saisie);
          if (!trouve || !archiveBox.isConnected) {
            return;
          }
          plaqueArchivee = trouve;
          archiveBox.replaceChildren(
            el('div', {}, [
              el('b', { textContent: `Plaque de la ${trouve.marque} ${trouve.modele}, archivée le ${dateLongueSansJour(trouve.archiveLe).replace(/ \d{4}$/, '')}.` }),
              el('span', { textContent: 'Même véhicule ? Restaurez-le pour retrouver son historique. Sinon, continuez.' }),
            ]),
            el('button', { type: 'button', className: 'pf-ec-plate-btn', textContent: `Restaurer la ${trouve.modele}`, onClick: () => { closeSheet({ restoreFocus: false }); openRestoreAlertMobile(trouve); } }),
          );
          archiveBox.hidden = false;
        } catch {
          // Vérification facultative : l'API refuse de toute façon une plaque archivée non confirmée.
        }
      }, 350);
    });
    const wrap = (id, label, input, extra = null) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
      extra,
    ]);

    showSheet('Nouveau véhicule', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          errEl.hidden = true;
          plaqueErrEl.hidden = true;
          submitBtn.disabled = true;
          try {
            const payload = {
              plaque: plaqueInput.value.trim(),
              marque: marqueInput.value.trim(),
              modele: modeleInput.value.trim(),
              version: versionInput.value.trim() || null,
              categorie,
              energie,
              annee: anneeInput.value.trim() === '' ? null : Number(anneeInput.value.trim()),
              kilometrage: parseKmInputValue(kmInput.value),
            };
            if (plaqueArchivee) {
              payload.plaque_archivee_acceptee = true;
            }
            if (driverSelect.value !== '') {
              payload.conducteur_id = driverSelect.value;
            }
            const data = await createVehicule(payload);
            closeSheet();
            selectedId = data?.vehicule?.id ?? null;
            emitVehiculesChanged();
            await load();
            if (selectedId) {
              await loadDetail(selectedId);
            }
          } catch (err) {
            if (err.code === 'FORFAIT_DEPASSE' && err.details) {
            ouvrirFeuilleForfaitDepasse(err.details, { onUpgraded: () => form.requestSubmit() });
          } else if (err.code === 'PLAQUE_ARCHIVED' || err.code === 'PLAQUE_TAKEN') {
              plaqueErrEl.textContent = err.message;
              plaqueErrEl.hidden = false;
            } else {
              errEl.textContent = err.message || 'Impossible d’ajouter ce véhicule.';
              errEl.hidden = false;
            }
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        wrap('pf-nvm-plaque', 'Plaque d’immatriculation', plaqueInput, plaqueErrEl),
        archiveBox,
        el('div', { className: 'pf-f2' }, [wrap('pf-nvm-marque', 'Marque', marqueInput), wrap('pf-nvm-modele', 'Modèle', modeleInput)]),
        wrap('pf-nvm-version', 'Version (facultatif)', versionInput),
        buildSegmented(CATEGORIES, categorie, (v) => { categorie = v; }, 'pf-mseg'),
        buildSegmented(ENERGIES_MOBILE, energie, (v) => { energie = v; }, 'pf-mseg'),
        el('div', { className: 'pf-f2' }, [wrap('pf-nvm-annee', 'Année', anneeInput), wrap('pf-nvm-km', 'Kilométrage', kmInput)]),
        wrap('pf-nvm-driver', 'Conducteur (facultatif)', driverSelect),
        errEl,
        submitBtn,
      ]),
    ]);
  }

  function openEditVehicleSheet(vehicule) {
    let categorie = vehicule.categorie || 'utilitaire';
    let energie = vehicule.energie || 'diesel';
    let statut = vehicule.statut || 'en_service';
    let confirmKm = false;
    const currentDriverId = vehicule.conducteur?.id || '';
    const plaqueInput = el('input', { id: 'pf-evm-plaque', type: 'text', maxLength: '15', required: true, value: vehicule.plaque });
    const plaqueErrEl = el('div', { className: 'pf-field-err', role: 'alert', hidden: true });
    const marqueInput = el('input', { id: 'pf-evm-marque', type: 'text', maxLength: '60', required: true, value: vehicule.marque });
    const modeleInput = el('input', { id: 'pf-evm-modele', type: 'text', maxLength: '80', required: true, value: vehicule.modele });
    const versionInput = el('input', { id: 'pf-evm-version', type: 'text', maxLength: '80', value: vehicule.version || '', placeholder: 'L2H2 135 ch' });
    const anneeInput = el('input', { id: 'pf-evm-annee', type: 'number', min: '1950', max: String(new Date().getFullYear() + 1), value: vehicule.annee ?? '' });
    const kmInput = makeKmInput({ id: 'pf-evm-km', initial: vehicule.kilometrage ?? 0 });
    const driverSelect = el('select', { id: 'pf-evm-driver' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);
    listEquipe().then((data) => {
      if (!driverSelect.isConnected) return;
      const drivers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur');
      for (const d of drivers) {
        const isCurrent = d.id === currentDriverId;
        const suffix = !isCurrent && d.vehiculeActuel ? ` (${d.vehiculeActuel.marque} ${d.vehiculeActuel.modele})` : '';
        driverSelect.appendChild(el('option', {
          value: d.id,
          textContent: `${shortDriverName(d.prenom, d.nom)}${suffix}`,
          selected: isCurrent,
        }));
      }
      driverSelect.value = currentDriverId;
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Enregistrer' });
    const wrap = (id, label, input, extra = null) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
      extra,
    ]);

    showSheet('Modifier le véhicule', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          errEl.hidden = true;
          plaqueErrEl.hidden = true;
          submitBtn.disabled = true;
          try {
            await updateVehicule({
              id: vehicule.id,
              plaque: plaqueInput.value.trim(),
              marque: marqueInput.value.trim(),
              modele: modeleInput.value.trim(),
              version: versionInput.value.trim() || null,
              categorie,
              energie,
              statut,
              annee: anneeInput.value.trim() === '' ? null : Number(anneeInput.value.trim()),
              kilometrage: parseKmInputValue(kmInput.value),
              numero_serie: vehicule.numeroSerie || null,
              confirmer_baisse_km: confirmKm,
            });
            const nextDriverId = driverSelect.value;
            if (nextDriverId !== currentDriverId) {
              if (nextDriverId !== '') {
                await assignAffectation({ vehicule_id: vehicule.id, conducteur_id: nextDriverId, debut: todayIso() });
              } else if (vehicule.conducteur?.affectationId) {
                await endAffectation(vehicule.conducteur.affectationId, todayIso());
              }
            }
            closeSheet();
            emitVehiculesChanged();
            await loadDetail(vehicule.id);
          } catch (err) {
            if (err.code === 'FORFAIT_DEPASSE' && err.details) {
            ouvrirFeuilleForfaitDepasse(err.details, { onUpgraded: () => form.requestSubmit() });
          } else if (err.code === 'PLAQUE_ARCHIVED' || err.code === 'PLAQUE_TAKEN') {
              plaqueErrEl.textContent = err.message;
              plaqueErrEl.hidden = false;
            } else if (err.code === 'KM_DECREASE_CONFIRMATION_REQUIRED') {
              confirmKm = true;
              errEl.textContent = `${err.message} Appuyez à nouveau sur « Enregistrer ».`;
              errEl.hidden = false;
            } else {
              errEl.textContent = err.message || 'Impossible de modifier ce véhicule.';
              errEl.hidden = false;
            }
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        wrap('pf-evm-plaque', 'Plaque d’immatriculation', plaqueInput, plaqueErrEl),
        el('div', { className: 'pf-f2' }, [wrap('pf-evm-marque', 'Marque', marqueInput), wrap('pf-evm-modele', 'Modèle', modeleInput)]),
        wrap('pf-evm-version', 'Version (facultatif)', versionInput),
        buildSegmented(CATEGORIES, categorie, (v) => { categorie = v; }, 'pf-mseg'),
        buildSegmented(ENERGIES_MOBILE, energie, (v) => { energie = v; }, 'pf-mseg'),
        el('div', { className: 'pf-mfi' }, [el('label', { textContent: 'Statut' }), buildSegmented(STATUTS, statut, (v) => { statut = v; }, 'pf-mseg')]),
        el('div', { className: 'pf-f2' }, [wrap('pf-evm-annee', 'Année', anneeInput), wrap('pf-evm-km', 'Kilométrage', kmInput)]),
        wrap('pf-evm-driver', 'Conducteur', driverSelect),
        errEl,
        submitBtn,
        el('button', {
          type: 'button',
          className: 'pf-link-danger-m',
          textContent: 'Archiver le véhicule',
          onClick: () => openArchiveAlertMobile(vehicule),
        }),
      ]),
    ]);
  }

  function openAssignDriverMobile(vehicule) {
    const driverSelect = el('select', { id: 'pf-adm-driver' });
    const dateInput = el('input', { id: 'pf-adm-date', type: 'date', value: todayIso(), max: todayIso(), required: true });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Affecter' });

    listEquipe().then((data) => {
      if (!driverSelect.isConnected) {
        return;
      }
      const drivers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.actif && u.role === 'conducteur' && (!vehicule.conducteur || u.id !== vehicule.conducteur.id));
      for (const d of drivers) {
        driverSelect.appendChild(el('option', { value: d.id, textContent: `${d.prenom} ${d.nom}` }));
      }
    }).catch(() => {});

    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);

    showSheet(vehicule.conducteur ? 'Changer de conducteur' : 'Affecter un conducteur', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          if (!driverSelect.value) {
            return;
          }
          errEl.hidden = true;
          submitBtn.disabled = true;
          try {
            await assignAffectation({ vehicule_id: vehicule.id, conducteur_id: driverSelect.value, debut: dateInput.value });
            closeSheet();
            emitVehiculesChanged();
            window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
            await loadDetail(vehicule.id);
          } catch (err) {
            errEl.textContent = err.message || 'Impossible de modifier l’affectation.';
            errEl.hidden = false;
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        wrap('pf-adm-driver', 'Conducteur', driverSelect),
        wrap('pf-adm-date', 'À partir du', dateInput),
        el('p', { className: 'pf-mfeedback', textContent: 'L’affectation précédente sera clôturée la veille.' }),
        errEl,
        submitBtn,
      ]),
    ]);
  }

  function echeancesGroupMobile(v) {
    const groupe = el('div', { className: 'pf-mgrp' });
    const remplir = (d) => {
      groupe.textContent = '';
      const ouvertes = (d?.echeances ?? []).filter((e) => e.statut !== 'fait').slice(0, 4);
      for (const e of ouvertes) {
        const chip = statutChip(e);
        groupe.appendChild(el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: titreEcheance(e) })]),
          el('span', { className: `pf-ec-vnext is-${chip.tone === 'red' ? 'red' : (chip.tone === 'amber' ? 'amber' : 'grey')}`, textContent: e.urgence === 'retard' && e.mode === 'date' ? `+${-e.jours} j` : chip.text }),
        ]));
      }
      if (ouvertes.length === 0) {
        groupe.appendChild(el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucune échéance pour ce véhicule.' })]));
      }
      groupe.appendChild(el('div', { className: 'pf-mrow' }, [
        el('button', { type: 'button', className: 'pf-mrow-btn', onClick: () => ctx.navigate?.('echeances') }, [
          el('span', { className: 'pf-mrow-k', textContent: 'Toutes les échéances et l’historique' }),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]),
      ]));
    };
    if (echMobile && echMobile.id === v.id) {
      remplir(echMobile);
    } else {
      getEcheancesCible('vehicule', v.id).then((d) => {
        echMobile = { id: v.id, ...d };
        if (groupe.isConnected) {
          remplir(echMobile);
        }
      }).catch(() => {});
    }
    return groupe;
  }

  function render() {
    container.textContent = '';

    if (selectedId !== null && detailData?.vehicule) {
      const v = detailData.vehicule;
      const docs = Array.isArray(detailData.documents) ? detailData.documents : [];
      const displayName = `${v.marque} ${v.modele}${v.version ? ` ${v.version}` : ''}`;

      if (subView === 'documents') {
        container.appendChild(el('div', {}, [
          el('div', { className: 'pf-mnav' }, [
            el('button', {
              type: 'button',
              className: 'pf-mnav-back',
              onClick: () => {
                subView = 'fiche';
                render();
              },
            }, [iconChevronLeft(), `${v.marque} ${v.modele}`]),
            v.archiveLe ? null : el('button', {
              type: 'button',
              className: 'pf-mnav-right',
              'aria-label': 'Ajouter un document',
              onClick: () => openAddDocumentSheet({ cibleType: 'vehicule', cibleId: v.id, isMobile: true, onAdded: () => loadDetail(v.id) }),
            }, [iconPlus()]),
          ]),
          el('h2', { className: 'pf-vhero-title', textContent: 'Documents' }),
          el('div', { className: 'pf-vhero-sub', textContent: `${docs.length} ${docs.length > 1 ? 'documents' : 'document'}` }),
          el('div', { className: 'pf-mgrp' }, docs.length > 0
            ? docs.map((d) => {
              const badge = documentBadge(d.mime);
              return el('div', { className: 'pf-mrow' }, [
                el('button', {
                  type: 'button',
                  className: 'pf-mrow-btn',
                  onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: true, onDeleted: () => loadDetail(v.id) }),
                }, [
                  el('i', { className: `pf-dx-m ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
                  el('span', { className: 'pf-mrow-body' }, [
                    el('b', { textContent: d.nomAffiche }),
                    el('span', { className: 'pf-mrow-sub', textContent: `Ajouté le ${formatShortDate(d.creeLe)} · ${formatFileSize(d.taille)}` }),
                  ]),
                  el('span', { className: 'pf-chev' }, [iconChevronRight()]),
                ]),
              ]);
            })
            : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document.' })])]),
          el('p', { className: 'pf-mhint', textContent: 'PDF, JPG ou PNG, 10 Mo maximum.' }),
        ]));
        return;
      }

      container.appendChild(el('div', {}, [
        el('div', { className: 'pf-mnav' }, [
          el('button', {
            type: 'button',
            className: 'pf-mnav-back',
            onClick: () => {
              selectedId = null;
              detailData = null;
              load();
            },
          }, [iconChevronLeft(), 'Véhicules']),
          v.archiveLe ? null : el('button', {
            type: 'button',
            className: 'pf-mnav-right',
            'aria-label': 'Modifier le véhicule',
            onClick: () => openEditVehicleSheet(v),
          }, [iconPencil()]),
        ]),
        el('div', { className: 'pf-vhero-pic' }, [iconVanIllustration()]),
        el('h2', { className: 'pf-vhero-title', textContent: displayName }),
        el('div', { className: 'pf-vhero-sub' }, [
          buildPlaque(v.plaque, v.paysPlaque),
          el('span', { textContent: `${energieLabel(v.energie)}${v.annee ? ` · ${v.annee}` : ''}` }),
        ]),
        v.archiveLe ? el('p', { className: 'pf-ec-banner is-mobile', textContent: `Archivé le ${dateLongueSansJour(v.archiveLe)}${v.archivePar ? ` par ${v.archivePar}` : ''}. Historique, documents et échéances conservés ; rappels arrêtés.` }) : null,
        v.archiveLe ? el('button', { type: 'button', className: 'pf-mcta', textContent: 'Restaurer', onClick: () => openRestoreAlertMobile(v) }) : null,
        el('div', { className: 'pf-k2' }, [
          el('div', {}, [el('small', { textContent: 'Kilométrage' }), el('b', { textContent: `${formatNumber(v.kilometrage)} km` })]),
          el('div', {}, [el('small', { textContent: 'Documents' }), el('b', { textContent: String(docs.length) })]),
        ]),
        v.archiveLe ? null : el('div', { className: 'pf-mgt', textContent: 'Échéances' }),
        v.archiveLe ? null : echeancesGroupMobile(v),
        v.archiveLe ? null : blocCoutsVehiculeMobile(v, ctx),
        v.archiveLe ? null : el('div', { className: 'pf-mgt', textContent: 'Activité' }),
        v.archiveLe ? null : (() => {
          const actHost = el('div');
          renderOngletActiviteVehicule(actHost, v.id, { signal, mobile: true, onChanged: () => loadDetail(v.id) });
          return actHost;
        })(),
        v.archiveLe ? null : el('div', { className: 'pf-mgt', textContent: 'Conducteur' }),
        v.archiveLe ? null : el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [
            el('button', {
              type: 'button',
              className: 'pf-mrow-btn',
              onClick: () => openAssignDriverMobile(v),
            }, [
              v.conducteur
                ? el('span', { className: 'pf-av-m pf-av-0', textContent: initiales(v.conducteur.prenom, v.conducteur.nom) })
                : el('span', { className: 'pf-vicon-m' }, [iconVehicle()]),
              el('span', { className: 'pf-mrow-body' }, [
                el('b', { textContent: v.conducteur ? shortDriverName(v.conducteur.prenom, v.conducteur.nom) : 'Aucun conducteur' }),
                el('span', { className: 'pf-mrow-sub', textContent: v.conducteur ? `depuis le ${formatShortDate(v.conducteur.depuis)}` : 'Appuyer pour affecter' }),
              ]),
              el('span', { className: 'pf-chev' }, [iconChevronRight()]),
            ]),
          ]),
        ]),
        el('div', { className: 'pf-mgt', textContent: 'Documents' }),
        el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [
            el('button', {
              type: 'button',
              className: 'pf-mrow-btn',
              onClick: () => {
                subView = 'documents';
                render();
              },
            }, [
              el('span', { className: 'pf-mrow-k', textContent: docs.length === 1 ? 'Voir le document' : (docs.length > 1 ? `Voir les ${docs.length} documents` : (v.archiveLe ? 'Aucun document' : 'Ajouter un document')) }),
              el('span', { className: 'pf-chev' }, [iconChevronRight()]),
            ]),
          ]),
        ]),
        v.archiveLe ? null : el('div', { className: 'pf-mgt', textContent: 'Caractéristiques' }),
        v.archiveLe ? null : el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-k', textContent: 'Type' }), el('span', { className: 'pf-mrow-v', textContent: categorieLabel(v.categorie) })]),
          el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-k', textContent: 'Numéro de série' }), el('span', { className: 'pf-mrow-v', textContent: v.numeroSerie || '—' })]),
        ]),
      ]));
      return;
    }

    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Plaque, modèle, conducteur',
      'aria-label': 'Rechercher un véhicule',
      onInput: (event) => {
        recherche = event.target.value;
        load();
      },
    });

    container.appendChild(el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Véhicules' }),
        el('span', { textContent: filtre === 'archives' ? `${compteurs.archives} ${compteurs.archives > 1 ? 'véhicules archivés' : 'véhicule archivé'}` : (compteurs.tous === 0 ? 'Aucun véhicule' : `${compteurs.tous} ${compteurs.tous > 1 ? 'véhicules' : 'véhicule'}`) }),
      ]),
      filtre === 'archives' ? null : el('button', { type: 'button', className: 'pf-rb is-dark', 'aria-label': 'Ajouter un véhicule', onClick: openNewVehicleSheet }, [iconPlus()]),
    ]));

    container.appendChild(el('div', { className: 'pf-msrch' }, [iconSearch(), searchInput]));

    if (compteurs.tous === 0 && recherche.trim() === '' && filtre !== 'archives' && (compteurs.archives ?? 0) === 0) {
      container.appendChild(el('div', { className: 'pf-memp' }, [
        el('div', { className: 'pf-eic' }, [iconVehicleEmpty()]),
        el('h3', { textContent: 'Aucun véhicule' }),
        el('p', { textContent: 'Ajoutez votre premier véhicule : plaque, modèle, kilométrage.' }),
        el('button', { type: 'button', className: 'pf-mcta is-compact', textContent: 'Ajouter un véhicule', onClick: openNewVehicleSheet }),
      ]));
      return;
    }
    container.appendChild(el('div', { className: 'pf-mchips' }, [
      { id: 'tous', label: `Tous ${compteurs.tous}` },
      { id: 'en_service', label: `En service ${compteurs.en_service}` },
      { id: 'en_atelier', label: `À l’atelier ${compteurs.en_atelier}` },
      { id: 'archives', label: `Archivés ${compteurs.archives ?? 0}` },
    ].map((c) => el('button', {
      type: 'button',
      className: `pf-mchip${filtre === c.id ? ' is-active' : ''}`,
      textContent: c.label,
      onClick: () => {
        filtre = c.id;
        load();
      },
    }))));

    container.appendChild(el('div', { className: 'pf-mgrp' }, allVehicules.length > 0
      ? allVehicules.map((v) => {
        const sub = filtre === 'archives' ? `archivé ${formatArchiveLe(v.archiveLe)}` : (v.conducteur ? shortDriverName(v.conducteur.prenom, v.conducteur.nom) : 'Sans conducteur');
        return el('div', { className: 'pf-mrow' }, [
          el('button', {
            type: 'button',
            className: 'pf-mrow-btn',
            onClick: () => {
              selectedId = v.id;
              subView = 'fiche';
              loadDetail(v.id);
            },
          }, [
            el('span', { className: 'pf-vicon-m' }, [iconVehicle()]),
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: `${v.marque} ${v.modele}` }),
              el('span', { className: 'pf-mrow-sub', textContent: `${v.plaque} · ${sub}` }),
            ]),
            el('span', { className: 'pf-chev' }, [iconChevronRight()]),
          ]),
        ]);
      })
      : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun véhicule trouvé.' })])]));
  }

  render();
  load();

  if (signal) {
    signal.addEventListener('abort', closeSheet, { once: true });
  }
}
