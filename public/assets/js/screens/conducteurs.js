// Écrans Conducteurs (phase 2, versions réduites validées) :
// Desktop : P5 (vide), P7 (nouveau), P8 (mot de passe temp global), Q11 (fiche réduite 4 onglets),
//           Q12 (modifier + permis/qualifications), affecter un véhicule, documents.
// Mobile  : PM5 (vide), PM7 (nouveau), PM8 (mot de passe temp global), M4 (liste),
//           QM10 (fiche réduite), QM11 (modifier), QM9 (affecter véhicule), documents.

import {
  assignAffectation,
  createMembre,
  deleteQualification,
  disableMembre,
  enableMembre,
  getSinistresAmendesConducteur,
  historyAffectations,
  listDocuments,
  listEcheances,
  listEquipe,
  listVehicules,
  resetMembrePassword,
  saveQualification,
  updateMembre,
} from '../api.js';
import { openAddDocumentSheet, openDocumentPreviewSheet } from '../documents-ui.js';
import { renderOngletActiviteConducteur } from './activite-gestionnaire.js';
import { formatDateCourte, formatEuros, statutAmendeInfo, statutSinistreInfo } from './sinistres.js';
import { jourLong, jourMoisAnnee } from '../echeances-ui.js';
import {
  buildPlaque,
  documentBadge,
  el,
  formatAffectationRange,
  formatDayMonth,
  formatFileSize,
  formatMonthYear,
  formatShortDate,
  formatYear,
  initiales,
  permisShortLabel,
  previousDayIso,
  qualificationLabel,
  roleLabel,
  shortDriverName,
  todayIso,
} from '../format.js';
import {
  iconChevronLeft,
  iconChevronRight,
  iconClose,
  iconDocument,
  iconPencil,
  iconPhone,
  iconPlus,
  iconSearch,
  iconTeamEmpty,
  iconUsers,
  iconVehicle,
} from '../icons.js';
import { showGlobalTempPasswordSheet } from '../temp-password-sheet.js';

const PERMIS_TYPES = ['permis_B', 'permis_C', 'permis_CE', 'permis_D'];
const OTHER_QUAL_TYPES = [
  { value: 'visite_medicale', label: 'Visite médicale' },
  { value: 'fco', label: 'FCO (formation continue)' },
  { value: 'carte_conducteur', label: 'Carte conducteur' },
  { value: 'adr', label: 'ADR' },
  { value: 'caces', label: 'CACES' },
];

function avatarColorClass(index) {
  return `pf-av-${index % 7}`;
}

function driverPermisCodes(user) {
  return (Array.isArray(user.qualifications) ? user.qualifications : [])
    .map((q) => permisShortLabel(q.type))
    .filter(Boolean);
}

function hasQualType(user, type) {
  return (Array.isArray(user.qualifications) ? user.qualifications : []).some((q) => q.type === type);
}

function filtrer(users, filtre, recherche) {
  const q = recherche.trim().toLowerCase();
  return users.filter((u) => {
    if (filtre === 'actifs' && (!u.actif || u.disponibilite === 'conge')) return false;
    if (filtre === 'conge' && (!u.actif || u.disponibilite !== 'conge')) return false;
    if (filtre === 'sans_vehicule' && (!u.actif || u.vehiculeActuel)) return false;
    if (filtre === 'desactives' && u.actif) return false;
    if (filtre === 'permis_B' && !hasQualType(u, 'permis_B')) return false;
    if (filtre === 'permis_C' && !hasQualType(u, 'permis_C')) return false;
    if (filtre === 'permis_CE' && !hasQualType(u, 'permis_CE')) return false;
    if (filtre === 'permis_D' && !hasQualType(u, 'permis_D')) return false;
    if (q !== '') {
      const veh = u.vehiculeActuel ? `${u.vehiculeActuel.marque} ${u.vehiculeActuel.modele} ${u.vehiculeActuel.plaque}` : '';
      const permis = driverPermisCodes(u).join(' ');
      const haystack = `${u.prenom} ${u.nom} ${u.email} ${u.role} ${veh} ${permis}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function qualDateText(q) {
  if (!q.dateExpiration) {
    return 'Valide';
  }
  if (q.type.startsWith('permis_')) {
    return `valide jusqu’en ${formatYear(q.dateExpiration)}`;
  }
  return formatMonthYear(q.dateExpiration);
}

/** Échéances ouvertes d'un conducteur, la plus urgente d'abord (nécessite la liste complète). */
function echeancesOuvertes(echeances, conducteurId) {
  return echeances
    .filter((e) => e.cibleType === 'conducteur' && e.conducteur?.id === conducteurId && e.statut !== 'fait')
    .sort((a, b) => String(a.dateEcheance ?? '9999').localeCompare(String(b.dateEcheance ?? '9999')));
}

function urgente(e) {
  return e && (e.urgence === 'retard' || e.urgence === 'bientot');
}

function nbJours(e) {
  const j = e.jours ?? 0;
  return j < 0 ? `dépassée de ${-j} jour${-j > 1 ? 's' : ''}` : `dans ${j} jour${j > 1 ? 's' : ''}`;
}

function phraseAlerteConducteur(e, prenom) {
  const base = `À faire avant le ${jourLong(e.dateEcheance)}.`;
  return e.dernierRappel ? `${base} ${prenom} a reçu un rappel le ${formatDayMonth(e.dernierRappel)}.` : base;
}

function emitEquipeChanged() {
  window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
}

export function renderConducteursDesktop(container, ctx) {
  const { signal } = ctx;
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let activeTab = 'apercu';
  let driverDocs = [];
  let driverAffs = [];
  let toutesEcheances = [];
  let feedbackMsg = '';
  let feedbackType = 'is-ok';
  let sheetOverlay = null;
  let sheetOpener = null;
  let pendingOpenNew = Boolean(ctx.openNewDriver);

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
      sheetOpener = null;
    }
  }

  function mountSheet(overlay) {
    sheetOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeSheet({ restoreFocus: false });
    sheetOverlay = overlay;
    container.appendChild(sheetOverlay);
    document.addEventListener('keydown', onSheetKeyDown, true);
  }

  async function loadDriverExtras(userId) {
    if (!userId) {
      driverDocs = [];
      driverAffs = [];
      renderDetail();
      return;
    }
    try {
      const [docsRes, affsRes] = await Promise.all([
        listDocuments('conducteur', userId).catch(() => ({ documents: [] })),
        historyAffectations({ conducteur_id: userId }).catch(() => ({ affectations: [] })),
      ]);
      if (signal?.aborted || selectedId !== userId) {
        return;
      }
      driverDocs = Array.isArray(docsRes?.documents) ? docsRes.documents : [];
      driverAffs = Array.isArray(affsRes?.affectations) ? affsRes.affectations : [];
      renderDetail();
    } catch {
      if (!signal?.aborted) {
        renderDetail();
      }
    }
  }

  async function load() {
    try {
      const [data, ecData] = await Promise.all([
        listEquipe(),
        listEcheances().catch(() => ({ echeances: [] })),
      ]);
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      toutesEcheances = Array.isArray(ecData?.echeances) ? ecData.echeances : [];
      allUsers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.role === 'conducteur');
      const visible = filtrer(allUsers, filtre, recherche);
      if (selectedId !== null && !visible.some((u) => u.id === selectedId)) {
        selectedId = visible[0]?.id ?? null;
      } else if (selectedId === null && visible.length > 0) {
        selectedId = visible[0].id;
      }
      renderSidebar();
      renderList();
      if (selectedId !== null) {
        await loadDriverExtras(selectedId);
      } else {
        driverDocs = [];
        driverAffs = [];
        renderDetail();
      }
      if (pendingOpenNew) {
        pendingOpenNew = false;
        openNewDriverSheet();
      }
    } catch {
      if (!signal?.aborted) {
        renderSidebar();
        renderList();
        renderDetail();
      }
    }
  }

  function openNewDriverSheet() {
    closeSheet();
    const firstInput = el('input', { id: 'pf-nd-first', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true });
    const lastInput = el('input', { id: 'pf-nd-last', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true });
    const emailInput = el('input', { id: 'pf-nd-email', type: 'email', className: 'pf-inp is-lg', maxLength: '190', required: true });
    const phoneInput = el('input', { id: 'pf-nd-phone', type: 'tel', className: 'pf-inp is-lg', maxLength: '30' });
    const vehicleSelect = el('select', { id: 'pf-nd-vehicle', className: 'pf-inp is-lg' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);

    listVehicules({ filtre: 'sans_conducteur' }).then((data) => {
      if (signal?.aborted || !vehicleSelect.isConnected) {
        return;
      }
      for (const v of (Array.isArray(data?.vehicules) ? data.vehicules : [])) {
        vehicleSelect.appendChild(el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}` }));
      }
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Créer le conducteur' });

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          const payload = {
            prenom: firstInput.value.trim(),
            nom: lastInput.value.trim(),
            email: emailInput.value.trim(),
            telephone: phoneInput.value.trim(),
            role: 'conducteur',
          };
          if (vehicleSelect.value !== '') {
            payload.vehicule_id = vehicleSelect.value;
          }
          const data = await createMembre(payload);
          emitEquipeChanged();
          window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
          showGlobalTempPasswordSheet({
            isReset: false,
            prenom: data.utilisateur.prenom,
            nom: data.utilisateur.nom,
            email: data.utilisateur.email,
            password: data.mot_de_passe_temporaire,
          });
          if (signal?.aborted) {
            return;
          }
          closeSheet();
          selectedId = data?.utilisateur?.id ?? null;
          await load();
        } catch (err) {
          if (signal?.aborted) {
            return;
          }
          errEl.textContent = err.message || 'Impossible de créer le conducteur.';
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nd-first', textContent: 'Prénom' }), firstInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nd-last', textContent: 'Nom' }), lastInput]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nd-email', textContent: 'Adresse e-mail' }), emailInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nd-phone', textContent: 'Téléphone (facultatif)' }), phoneInput]),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-nd-vehicle', textContent: 'Véhicule affecté (facultatif)' }), vehicleSelect]),
      el('p', { className: 'pf-hlp', textContent: 'Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l’étape suivante.' }),
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        el('span', { className: 'pf-spacer' }),
        submitBtn,
      ]),
    ]);

    mountSheet(el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nouveau conducteur' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Nouveau conducteur' })]),
        form,
      ]),
    ]));
    firstInput.focus();
  }

  function openAssignVehicleSheet(user) {
    const vehSelect = el('select', { id: 'pf-av-veh', className: 'pf-inp is-lg', required: true });
    const dateInput = el('input', { id: 'pf-av-date', type: 'date', className: 'pf-inp is-lg', required: true, value: todayIso(), max: todayIso() });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Affecter le véhicule' });

    listVehicules().then((data) => {
      if (signal?.aborted || !vehSelect.isConnected) {
        return;
      }
      const list = (Array.isArray(data?.vehicules) ? data.vehicules : [])
        .filter((v) => !user.vehiculeActuel || v.id !== user.vehiculeActuel.id);
      for (const v of list) {
        const sub = v.conducteur ? ` (actuellement ${shortDriverName(v.conducteur.prenom, v.conducteur.nom)})` : '';
        vehSelect.appendChild(el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}${sub}` }));
      }
    }).catch(() => {});

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        if (!vehSelect.value) {
          return;
        }
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          await assignAffectation({ vehicule_id: vehSelect.value, conducteur_id: user.id, debut: dateInput.value });
          closeSheet();
          emitEquipeChanged();
          window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
          await load();
        } catch (err) {
          errEl.textContent = err.message || 'Impossible d’affecter ce véhicule.';
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-av-veh', textContent: 'Véhicule' }), vehSelect]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-av-date', textContent: 'À partir du' }), dateInput]),
      ]),
      el('p', { className: 'pf-hlp', textContent: 'L’affectation précédente du conducteur et du véhicule sera clôturée la veille.' }),
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        el('span', { className: 'pf-spacer' }),
        submitBtn,
      ]),
    ]);

    mountSheet(el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Affecter un véhicule' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: `Affecter un véhicule à ${user.prenom}` })]),
        form,
      ]),
    ]));
  }

  function openEditDriverSheet(user) {
    const isSelf = user.id === currentUserId;
    const firstInput = el('input', { id: 'pf-ed-first', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true, value: user.prenom });
    const lastInput = el('input', { id: 'pf-ed-last', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true, value: user.nom });
    const emailInput = el('input', { id: 'pf-ed-email', type: 'email', className: 'pf-inp is-lg', value: user.email, disabled: true });
    const phoneInput = el('input', { id: 'pf-ed-phone', type: 'tel', className: 'pf-inp is-lg', maxLength: '30', value: user.telephone || '' });
    let dispo = user.disponibilite === 'conge' ? 'conge' : 'active';
    let localQuals = Array.isArray(user.qualifications) ? [...user.qualifications] : [];

    const dispoSeg = el('div', { className: 'pf-seg' }, [
      { value: 'active', label: 'Actif' },
      { value: 'conge', label: 'En congé' },
    ].map((opt) => el('button', {
      type: 'button',
      className: dispo === opt.value ? 'is-active' : '',
      textContent: opt.label,
      onClick: (event) => {
        dispo = opt.value;
        for (const b of event.currentTarget.parentElement.querySelectorAll('button')) {
          b.classList.remove('is-active');
        }
        event.currentTarget.classList.add('is-active');
      },
    })));

    const permisChipsBox = el('div', { className: 'pf-pchips' });
    const qualsListBox = el('div', { className: 'pf-hist-box' });
    const addQualRow = el('div', { className: 'pf-f3 pf-mt-8', hidden: true });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });

    const newQualType = el('select', { className: 'pf-inp is-lg' },
      OTHER_QUAL_TYPES.map((t) => el('option', { value: t.value, textContent: t.label }))
    );
    const newQualExp = el('input', { type: 'date', className: 'pf-inp is-lg' });
    const addQualBtn = el('button', {
      type: 'button',
      className: 'pf-btn is-small',
      textContent: 'Ajouter',
      onClick: async () => {
        errEl.hidden = true;
        try {
          await saveQualification({
            conducteur_id: user.id,
            type: newQualType.value,
            date_expiration: newQualExp.value || null,
          });
          const refreshed = await listEquipe();
          const u = (refreshed?.utilisateurs || []).find((x) => x.id === user.id);
          localQuals = u?.qualifications ?? localQuals;
          addQualRow.hidden = true;
          renderQualsEditor();
          emitEquipeChanged();
        } catch (err) {
          errEl.textContent = err.message || 'Impossible d’enregistrer la qualification.';
          errEl.hidden = false;
        }
      },
    });
    addQualRow.appendChild(newQualType);
    addQualRow.appendChild(newQualExp);
    addQualRow.appendChild(addQualBtn);

    function renderQualsEditor() {
      permisChipsBox.textContent = '';
      for (const pType of PERMIS_TYPES) {
        const existing = localQuals.find((q) => q.type === pType);
        permisChipsBox.appendChild(el('button', {
          type: 'button',
          className: `pf-pchip${existing ? ' is-active' : ''}`,
          textContent: permisShortLabel(pType),
          onClick: async () => {
            errEl.hidden = true;
            try {
              if (existing) {
                await deleteQualification(existing.id);
                localQuals = localQuals.filter((q) => q.id !== existing.id);
              } else {
                const res = await saveQualification({ conducteur_id: user.id, type: pType });
                if (res?.qualification) {
                  localQuals.push(res.qualification);
                }
              }
              renderQualsEditor();
              emitEquipeChanged();
            } catch (err) {
              errEl.textContent = err.message || 'Impossible de modifier ce permis.';
              errEl.hidden = false;
            }
          },
        }));
      }

      const others = localQuals.filter((q) => !q.type.startsWith('permis_'));
      qualsListBox.textContent = '';
      for (const q of others) {
        qualsListBox.appendChild(el('div', { className: 'pf-ln' }, [
          el('span', { textContent: qualificationLabel(q.type) }),
          el('span', { className: 'pf-qe' }, [
            el('span', { className: 'pf-mut2', textContent: q.dateExpiration ? formatMonthYear(q.dateExpiration) : '—' }),
            el('button', {
              type: 'button',
              className: 'pf-icon-btn',
              'aria-label': `Modifier ${qualificationLabel(q.type)}`,
              onClick: () => {
                newQualType.value = q.type;
                newQualExp.value = q.dateExpiration || '';
                addQualRow.hidden = false;
              },
            }, [iconPencil()]),
            el('button', {
              type: 'button',
              className: 'pf-icon-btn',
              'aria-label': `Supprimer ${qualificationLabel(q.type)}`,
              onClick: async () => {
                try {
                  await deleteQualification(q.id);
                  localQuals = localQuals.filter((x) => x.id !== q.id);
                  renderQualsEditor();
                  emitEquipeChanged();
                } catch (err) {
                  errEl.textContent = err.message || 'Impossible de supprimer.';
                  errEl.hidden = false;
                }
              },
            }, [iconClose()]),
          ]),
        ]));
      }
      qualsListBox.appendChild(el('div', { className: 'pf-ln' }, [
        el('button', {
          type: 'button',
          className: 'pf-alink',
          textContent: '＋ Ajouter une qualification',
          onClick: () => { addQualRow.hidden = !addQualRow.hidden; },
        }),
      ]));
    }

    renderQualsEditor();

    const dateNaissInput = el('input', { id: 'pf-ed-dnaiss', className: 'pf-input', type: 'date' });
    const lieuNaissInput = el('input', { id: 'pf-ed-lnaiss', className: 'pf-input', type: 'text', placeholder: 'Bobigny (93)' });
    const adresseInput = el('input', { id: 'pf-ed-adr', className: 'pf-input', type: 'text', placeholder: '12 rue des Lilas, 93000 Bobigny' });
    const permisNumInput = el('input', { id: 'pf-ed-pnum', className: 'pf-input', type: 'text', placeholder: '880393201447' });
    const permisDelivInput = el('input', { id: 'pf-ed-pdeliv', className: 'pf-input', type: 'date' });
    const permisAutInput = el('input', { id: 'pf-ed-paut', className: 'pf-input', type: 'text', placeholder: 'Préfecture 93' });

    getSinistresAmendesConducteur(user.id).then((d) => {
      const inf = d?.infosDesignation || {};
      if (inf.dateNaissance) dateNaissInput.value = inf.dateNaissance;
      if (inf.lieuNaissance) lieuNaissInput.value = inf.lieuNaissance;
      if (inf.adressePostale) adresseInput.value = inf.adressePostale;
      if (inf.permisNumero) permisNumInput.value = inf.permisNumero;
      if (inf.permisDelivreLe) permisDelivInput.value = inf.permisDelivreLe;
      if (inf.permisAutorite) permisAutInput.value = inf.permisAutorite;
    }).catch(() => {});

    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Enregistrer' });
    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          await updateMembre({
            id: user.id,
            prenom: firstInput.value.trim(),
            nom: lastInput.value.trim(),
            telephone: phoneInput.value.trim(),
            disponibilite: dispo,
            date_naissance: dateNaissInput.value || null,
            lieu_naissance: lieuNaissInput.value.trim() || null,
            adresse_postale: adresseInput.value.trim() || null,
            permis_numero: permisNumInput.value.trim() || null,
            permis_delivre_le: permisDelivInput.value || null,
            permis_autorite: permisAutInput.value.trim() || null,
          });
          closeSheet();
          emitEquipeChanged();
          await load();
        } catch (err) {
          errEl.textContent = err.message || 'Impossible de modifier ce conducteur.';
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
        }
      },
    }, [
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-first', textContent: 'Prénom' }), firstInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-last', textContent: 'Nom' }), lastInput]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-email', textContent: 'Adresse e-mail' }), emailInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-phone', textContent: 'Téléphone' }), phoneInput]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Disponibilité' }), dispoSeg]),
        el('div', { className: 'pf-fld' }),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Permis' }), permisChipsBox]),
      el('div', { className: 'pf-fld' }, [
        el('label', { textContent: 'Qualifications' }),
        qualsListBox,
        addQualRow,
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-dnaiss', textContent: 'Date de naissance' }), dateNaissInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-lnaiss', textContent: 'Lieu de naissance' }), lieuNaissInput]),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-adr', textContent: 'Adresse postale' }), adresseInput]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-pnum', textContent: 'N° de permis' }), permisNumInput]),
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-pdeliv', textContent: 'Permis délivré le' }), permisDelivInput]),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-ed-paut', textContent: 'Autorité de délivrance' }), permisAutInput]),
      errEl,
      el('div', { className: 'pf-shf' }, [
        isSelf ? null : el('button', {
          type: 'button',
          className: 'pf-link-danger',
          textContent: user.actif ? 'Désactiver ce conducteur' : 'Réactiver ce conducteur',
          onClick: async () => {
            closeSheet();
            await handleToggleActif(user);
          },
        }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => closeSheet() }),
        submitBtn,
      ]),
    ]);

    mountSheet(el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Modifier le conducteur' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Modifier le conducteur' })]),
        form,
      ]),
    ]));
  }

  async function handleToggleActif(user) {
    feedbackMsg = '';
    try {
      if (user.actif) {
        await disableMembre(user.id);
        feedbackMsg = 'Compte désactivé.';
      } else {
        await enableMembre(user.id);
        feedbackMsg = 'Compte réactivé.';
      }
      if (signal?.aborted) return;
      feedbackType = 'is-ok';
      emitEquipeChanged();
      window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
      await load();
    } catch (err) {
      if (signal?.aborted) return;
      feedbackMsg = err.message || 'Impossible de modifier ce compte.';
      feedbackType = 'is-err';
      renderDetail();
    }
  }

  async function handleResetPassword(user) {
    feedbackMsg = '';
    try {
      const data = await resetMembrePassword(user.id);
      showGlobalTempPasswordSheet({
        isReset: true,
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        password: data.mot_de_passe_temporaire,
      });
      if (signal?.aborted) return;
      await load();
    } catch (err) {
      if (signal?.aborted) return;
      feedbackMsg = err.message || 'Impossible de réinitialiser le mot de passe.';
      feedbackType = 'is-err';
      renderDetail();
    }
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

    const renderGroup = (title, groupItems) => {
      sideEl.appendChild(el('div', { className: 'pf-sg', textContent: title }));
      for (const item of groupItems) {
        sideEl.appendChild(el('button', {
          type: 'button',
          className: `pf-si${filtre === item.id ? ' is-active' : ''}`,
          onClick: () => {
            filtre = item.id;
            const visible = filtrer(allUsers, filtre, recherche);
            selectedId = visible[0]?.id ?? null;
            renderSidebar();
            renderList();
            loadDriverExtras(selectedId);
          },
        }, [
          item.dot ? el('span', { className: `pf-si-dot ${item.dot}` }) : null,
          el('span', { className: 'pf-si-label', textContent: item.label }),
          el('b', { textContent: String(item.count) }),
        ]));
      }
    };

    renderGroup('Équipe', [
      { id: 'tous', label: 'Tous les conducteurs', count: allUsers.length, dot: null },
      { id: 'actifs', label: 'Actifs', count: allUsers.filter((u) => u.actif && u.disponibilite !== 'conge').length, dot: null },
      { id: 'conge', label: 'En congé', count: allUsers.filter((u) => u.actif && u.disponibilite === 'conge').length, dot: 'is-amber' },
      { id: 'sans_vehicule', label: 'Sans véhicule', count: allUsers.filter((u) => u.actif && !u.vehiculeActuel).length, dot: 'is-grey' },
    ]);

    renderGroup('Permis', [
      { id: 'permis_B', label: 'Permis B', count: allUsers.filter((u) => hasQualType(u, 'permis_B')).length, dot: null },
      { id: 'permis_C', label: 'Permis C', count: allUsers.filter((u) => hasQualType(u, 'permis_C')).length, dot: null },
      { id: 'permis_CE', label: 'Permis CE', count: allUsers.filter((u) => hasQualType(u, 'permis_CE')).length, dot: null },
      { id: 'permis_D', label: 'Permis D', count: allUsers.filter((u) => hasQualType(u, 'permis_D')).length, dot: null },
    ]);

    renderGroup('Archive', [
      { id: 'desactives', label: 'Désactivés', count: allUsers.filter((u) => !u.actif).length, dot: null },
    ]);
  }

  function renderList() {
    midEl.textContent = '';
    const titleMap = {
      tous: 'Tous les conducteurs',
      actifs: 'Actifs',
      conge: 'En congé',
      sans_vehicule: 'Sans véhicule',
      desactives: 'Désactivés',
      permis_B: 'Permis B',
      permis_C: 'Permis C',
      permis_CE: 'Permis CE',
      permis_D: 'Permis D',
    };

    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Nom, véhicule, permis…',
      'aria-label': 'Rechercher un conducteur',
      onInput: (event) => {
        recherche = event.target.value;
        const visible = filtrer(allUsers, filtre, recherche);
        if (!visible.some((u) => u.id === selectedId)) {
          selectedId = visible[0]?.id ?? null;
        }
        renderList();
        renderDetail();
      },
    });

    midEl.appendChild(el('div', { className: 'pf-mt' }, [
      el('h3', { textContent: titleMap[filtre] || 'Tous les conducteurs' }),
      el('button', { type: 'button', className: 'pf-btn is-small', textContent: '＋ Conducteur', onClick: openNewDriverSheet }),
    ]));
    midEl.appendChild(el('div', { className: 'pf-srch' }, [iconSearch(), searchInput]));

    const visible = filtrer(allUsers, filtre, recherche);
    if (visible.length === 0) {
      midEl.appendChild(el('div', { className: 'pf-emp' }, [
        el('div', { className: 'pf-eic' }, [iconTeamEmpty()]),
        el('h4', { textContent: allUsers.length === 0 ? 'Aucun conducteur' : 'Aucun résultat' }),
        el('p', {
          textContent: allUsers.length === 0
            ? 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l’application sur son téléphone.'
            : 'Aucun membre ne correspond à ce filtre.',
        }),
        allUsers.length === 0
          ? el('button', { type: 'button', className: 'pf-btn', textContent: '＋ Ajouter un conducteur', onClick: openNewDriverSheet })
          : null,
      ]));
      return;
    }

    const listEl = el('div', { className: 'pf-list' });
    visible.forEach((user, idx) => {
      const vehPart = user.vehiculeActuel ? `${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}` : 'Sans véhicule';
      const permisCodes = driverPermisCodes(user);
      const subParts = [vehPart];
      if (permisCodes.length > 0) {
        subParts.push(permisCodes.join(', '));
      }
      const isConge = user.actif && user.disponibilite === 'conge';
      const badge = !user.actif ? 'Désactivé' : (isConge ? 'En congé' : '');
      const prochaine = echeancesOuvertes(toutesEcheances, user.id).find(urgente);

      listEl.appendChild(el('button', {
        type: 'button',
        className: `pf-crow${selectedId === user.id ? ' is-active' : ''}`,
        onClick: () => {
          selectedId = user.id;
          activeTab = 'apercu';
          feedbackMsg = '';
          renderList();
          loadDriverExtras(user.id);
        },
      }, [
        el('span', { className: `pf-av ${avatarColorClass(idx)}`, textContent: initiales(user.prenom, user.nom) }),
        el('span', { className: 'pf-crow-main' }, [
          el('b', { textContent: shortDriverName(user.prenom, user.nom) }),
          el('small', { textContent: subParts.join(' · ') }),
        ]),
        isConge
          ? el('span', { className: 'pf-nx-a', textContent: 'En congé' })
          : (badge ? el('span', { className: 'pf-badge is-grey', textContent: badge }) : (prochaine
            ? el('span', { className: 'pf-nx-a', textContent: `${String(prochaine.titre ?? prochaine.type.nom).split(' ')[0]} ${prochaine.jours !== null && prochaine.jours < 0 ? `en retard de ${-prochaine.jours} j` : `dans ${prochaine.jours ?? 0} j`}` })
            : null)),
      ]));
    });
    midEl.appendChild(listEl);
  }

  function renderDetail() {
    detEl.textContent = '';
    const user = allUsers.find((u) => u.id === selectedId) ?? null;
    if (!user) {
      detEl.appendChild(el('div', { className: 'pf-emp is-right' }, [
        el('p', { textContent: 'La fiche d’un conducteur apparaîtra ici : véhicule, permis, documents.' }),
      ]));
      return;
    }

    const isSelf = user.id === currentUserId;
    const quals = Array.isArray(user.qualifications) ? user.qualifications : [];
    const permisCodes = driverPermisCodes(user);

    detEl.appendChild(el('div', { className: 'pf-dt' }, [
      el('span', { className: 'pf-spacer' }),
      el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Modifier', onClick: () => openEditDriverSheet(user) }),
      isSelf ? null : el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Réinitialiser le mot de passe', onClick: () => handleResetPassword(user) }),
      el('button', { type: 'button', className: 'pf-btn is-small', textContent: 'Affecter un véhicule', onClick: () => openAssignVehicleSheet(user) }),
    ]));

    if (feedbackMsg) {
      detEl.appendChild(el('div', {
        className: `pf-feedback ${feedbackType} pf-feedback-det`,
        role: 'status',
        textContent: feedbackMsg,
      }));
    }

    detEl.appendChild(el('div', { className: 'pf-dh' }, [
      el('div', { className: 'pf-avbig', textContent: initiales(user.prenom, user.nom) }),
      el('div', { className: 'pf-dh-info' }, [
        el('h2', { textContent: `${user.prenom} ${user.nom}` }),
        el('p', { className: 'pf-dh-sub', textContent: [user.telephone, user.email].filter(Boolean).join(' · ') }),
        el('div', { className: 'pf-dh-chips' }, [
          el('span', { className: 'pf-chip', textContent: roleLabel(user.role) }),
          el('span', {
            className: `pf-chip${!user.actif ? '' : (user.disponibilite === 'conge' ? ' is-amber' : ' is-green')}`,
            textContent: !user.actif ? 'Compte désactivé' : (user.disponibilite === 'conge' ? 'En congé' : `Actif depuis ${formatYear(user.creeLe)}`),
          }),
          user.doitChangerMdp ? el('span', { className: 'pf-chip is-amber', textContent: 'Mot de passe temporaire' }) : null,
        ]),
      ]),
    ]));

    detEl.appendChild(el('div', { className: 'pf-tabs' }, [
      { id: 'apercu', label: 'Aperçu' },
      { id: 'permis', label: 'Permis et qualifications' },
      { id: 'documents', label: 'Documents' },
      { id: 'affectations', label: 'Affectations' },
      { id: 'sinistres_amendes', label: 'Amendes et sinistres' },
      ...(user.role === 'conducteur' ? [{ id: 'activite', label: 'Activité' }] : []),
    ].map((t) => el('button', {
      type: 'button',
      className: `pf-tab${activeTab === t.id ? ' is-active' : ''}`,
      textContent: t.label,
      onClick: () => {
        activeTab = t.id;
        renderDetail();
      },
    }))));

    const body = el('div', { className: 'pf-det-pad' });

    const echeancesDuConducteur = echeancesOuvertes(toutesEcheances, user.id);
    const alerteEcheance = echeancesDuConducteur.find(urgente) ?? null;
    const echeanceDeQualif = (q) => echeancesDuConducteur.find((e) => e.qualificationId === q.id) ?? null;
    const ligneQualif = (q) => {
      const e = echeanceDeQualif(q);
      if (e && urgente(e)) {
        const j = e.jours ?? 0;
        return el('div', { className: 'pf-ln' }, [
          el('span', {}, [
            el('span', { className: `pf-aff-dot ${e.urgence === 'retard' ? 'is-red' : 'is-amber'}` }),
            qualificationLabel(q.type),
          ]),
          el('b', {
            className: `pf-ec-qdue ${e.urgence === 'retard' ? 'is-red' : 'is-amber'}`,
            textContent: `${jourMoisAnnee(e.dateEcheance)} · ${j < 0 ? `en retard de ${-j} j` : `dans ${j} j`}`,
          }),
        ]);
      }
      return el('div', { className: 'pf-ln' }, [
        el('span', { textContent: qualificationLabel(q.type) }),
        el('span', { className: 'pf-mut2', textContent: qualDateText(q) }),
      ]);
    };

    if (activeTab === 'apercu') {
      if (alerteEcheance) {
        body.appendChild(el('div', { className: `pf-ec-alert has-action ${alerteEcheance.urgence === 'retard' ? 'is-red' : 'is-amber'}` }, [
          el('div', {}, [
            el('b', { textContent: `${alerteEcheance.titre ?? alerteEcheance.type.nom} ${nbJours(alerteEcheance)}` }),
            el('span', { textContent: phraseAlerteConducteur(alerteEcheance, user.prenom) }),
          ]),
          el('button', {
            type: 'button',
            className: 'pf-btn is-secondary is-small',
            textContent: 'Prendre rendez-vous',
            onClick: () => ctx.openApp('echeances', { selectEcheance: { id: alerteEcheance.id, action: 'rdv' } }),
          }),
        ]));
      }
      const lastDocText = driverDocs.length > 0 ? `dernier ajout le ${formatDayMonth(driverDocs[0].creeLe)}` : 'aucun document';
      body.appendChild(el('div', { className: 'pf-kgrid' }, [
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Véhicule affecté' }),
          user.vehiculeActuel
            ? el('div', {}, [
              el('b', { className: 'pf-kval-sm', textContent: `${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}` }),
              el('div', { className: 'pf-krow' }, [
                buildPlaque(user.vehiculeActuel.plaque, user.vehiculeActuel.paysPlaque),
                el('span', { className: 'pf-ksub', textContent: `depuis ${formatMonthYear(user.vehiculeActuel.depuis)}` }),
              ]),
            ])
            : el('div', {}, [
              el('b', { textContent: 'Aucun véhicule' }),
              el('div', { className: 'pf-ksub', textContent: 'Non affecté' }),
            ]),
        ]),
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Permis' }),
          el('div', { className: 'pf-kval', textContent: permisCodes.length > 0 ? permisCodes.join(' · ') : '—' }),
          el('div', { className: 'pf-ksub', textContent: permisCodes.length > 0 ? 'valides' : 'non renseignés' }),
        ]),
        el('div', { className: 'pf-kcard' }, [
          el('div', { className: 'pf-klbl', textContent: 'Documents' }),
          el('div', { className: 'pf-kval pf-tabular', textContent: String(driverDocs.length) }),
          el('div', { className: 'pf-ksub', textContent: lastDocText }),
        ]),
      ]));

      body.appendChild(el('div', { className: 'pf-two' }, [
        el('div', { className: 'pf-card' }, [
          el('h4', { textContent: 'Permis et qualifications' }),
          ...(quals.length > 0
            ? quals.map(ligneQualif)
            : [el('p', { className: 'pf-mut2', textContent: 'Aucun permis ou qualification renseigné.' })]),
        ]),
        el('div', { className: 'pf-card' }, [
          el('h4', { textContent: 'Affectations' }),
          ...(driverAffs.length > 0
            ? driverAffs.slice(0, 4).map((a) => el('div', { className: 'pf-ln' }, [
              el('span', {}, [
                el('span', { className: `pf-aff-dot${a.fin === null ? ' is-on' : ''}` }),
                `${a.marque} ${a.modele}`,
              ]),
              el('span', { className: 'pf-mut2', textContent: formatAffectationRange(a.debut, a.fin) }),
            ]))
            : [el('p', { className: 'pf-mut2', textContent: 'Aucune affectation enregistrée.' })]),
        ]),
      ]));

      body.appendChild(el('div', {}, [
        el('h4', { className: 'pf-sec-title', textContent: 'Documents' }),
        el('div', { className: 'pf-doc-pills' }, [
          ...driverDocs.map((d) => {
            const badge = documentBadge(d.mime);
            return el('button', {
              type: 'button',
              className: 'pf-doc-pill',
              onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: false, onDeleted: () => loadDriverExtras(user.id) }),
            }, [
              el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
              el('span', { textContent: d.nomAffiche }),
            ]);
          }),
          el('button', {
            type: 'button',
            className: 'pf-btn is-secondary is-small',
            textContent: '＋ Ajouter',
            onClick: () => openAddDocumentSheet({ cibleType: 'conducteur', cibleId: user.id, isMobile: false, onAdded: () => loadDriverExtras(user.id) }),
          }),
        ]),
      ]));
    } else if (activeTab === 'permis') {
      body.appendChild(el('div', { className: 'pf-dhh' }, [
        el('h4', { textContent: 'Permis et qualifications' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Modifier', onClick: () => openEditDriverSheet(user) }),
      ]));
      body.appendChild(el('div', { className: 'pf-card' }, quals.length > 0
        ? quals.map(ligneQualif)
        : [el('p', { className: 'pf-mut2', textContent: 'Aucun permis ou qualification renseigné.' })]));
    } else if (activeTab === 'documents') {
      body.appendChild(el('div', { className: 'pf-dhh' }, [
        el('h4', { textContent: 'Documents du conducteur' }),
        el('button', {
          type: 'button',
          className: 'pf-btn is-small',
          textContent: '＋ Ajouter un document',
          onClick: () => openAddDocumentSheet({ cibleType: 'conducteur', cibleId: user.id, isMobile: false, onAdded: () => loadDriverExtras(user.id) }),
        }),
      ]));
      body.appendChild(el('div', { className: 'pf-card' }, driverDocs.length > 0
        ? driverDocs.map((d) => {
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
              onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: false, onDeleted: () => loadDriverExtras(user.id) }),
            }),
          ]);
        })
        : [el('p', { className: 'pf-mut2', textContent: 'Aucun document joint à ce conducteur.' })]));
    } else if (activeTab === 'sinistres_amendes') {
      const hostSa = el('div', {}, [el('p', { className: 'pf-mut2', textContent: 'Chargement…' })]);
      body.appendChild(hostSa);
      getSinistresAmendesConducteur(user.id).then((d) => {
        if (signal?.aborted || !hostSa.isConnected) return;
        const st = d.stats || {};
        const inf = d.infosDesignation || {};
        const dossiers = [
          ...(d.sinistres || []).map((s) => ({
            date: s.dateSinistre,
            titre: s.titre,
            sous: `${s.vehicule.marque} ${s.vehicule.modele}`,
            montant: formatEuros(s.resteAChargeCentimes ?? s.devisCentimes),
            badge: statutSinistreInfo(s.statut),
          })),
          ...(d.amendes || []).map((a) => ({
            date: a.dateInfraction,
            titre: a.infraction,
            sous: `${a.vehicule || ''}${a.points ? ` · ${a.points} point${a.points > 1 ? 's' : ''}` : ''}`,
            montant: formatEuros(a.montantForfaitaireCentimes),
            badge: statutAmendeInfo(a.statut),
          })),
        ].sort((x, y) => String(y.date).localeCompare(String(x.date)));

        hostSa.replaceChildren(
          el('div', { className: 'pf-sa-kpis3' }, [
            el('div', {}, [
              el('small', { textContent: 'Amendes cette année' }),
              el('b', { textContent: `${st.amendesAnneeNb ?? 0} · ${formatEuros(st.amendesAnneeMontantCentimes ?? 0)}` }),
              el('small', { textContent: 'désignées à son nom' }),
            ]),
            el('div', {}, [
              el('small', { textContent: 'Points retirés' }),
              el('b', { textContent: String(st.pointsRetiresEstimation ?? 0) }),
              el('small', { textContent: 'estimation d’après les avis' }),
            ]),
            el('div', {}, [
              el('small', { textContent: 'Sinistres' }),
              el('b', { textContent: String(st.sinistresNb ?? 0) }),
            ]),
          ]),
          el('h4', { textContent: `Dossiers de ${user.prenom}` }),
          el('div', { className: 'pf-card' }, dossiers.length > 0
            ? dossiers.map((it) => el('div', { className: 'pf-ln' }, [
              el('span', { textContent: `${formatDateCourte(it.date)} · ${it.titre}${it.sous ? ` (${it.sous})` : ''}` }),
              el('span', {}, [
                el('b', { textContent: it.montant }),
                ' ',
                el('span', { className: `pf-pill ${it.badge.cls}`, textContent: it.badge.label }),
              ]),
            ]))
            : [el('p', { className: 'pf-mut2', textContent: 'Aucune amende ni sinistre.' })]),
          el('h4', { textContent: `Pour désigner ${user.prenom}` }),
          el('div', { className: 'pf-card' }, [
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Date et lieu de naissance' }), el('b', { textContent: [inf.dateNaissance, inf.lieuNaissance].filter(Boolean).join(' · ') || 'Non renseigné' })]),
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Adresse' }), el('b', { textContent: inf.adressePostale || 'Non renseignée' })]),
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'N° de permis' }), el('b', { textContent: [inf.permisNumero, inf.permisDelivreLe ? `délivré le ${inf.permisDelivreLe}` : null].filter(Boolean).join(' · ') || 'Non renseigné' })]),
          ]),
          el('p', { className: 'pf-sa-small', textContent: 'Le solde de points officiel se consulte sur le site de l’ANTAI ; Prime Fleet n’en donne qu’une estimation.' }),
        );
      }).catch(() => {
        hostSa.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger les amendes et sinistres.' }));
      });
    } else if (activeTab === 'activite') {
      renderOngletActiviteConducteur(body, user, { signal });
    } else {
      body.appendChild(el('div', { className: 'pf-dhh' }, [
        el('h4', { textContent: 'Historique des affectations' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Affecter un véhicule', onClick: () => openAssignVehicleSheet(user) }),
      ]));
      body.appendChild(el('div', { className: 'pf-card' }, driverAffs.length > 0
        ? driverAffs.map((a) => el('div', { className: 'pf-ln' }, [
          el('span', {}, [
            el('span', { className: `pf-aff-dot${a.fin === null ? ' is-on' : ''}` }),
            `${a.marque} ${a.modele} · ${a.plaque}`,
          ]),
          el('span', { className: 'pf-mut2', textContent: formatAffectationRange(a.debut, a.fin) }),
        ]))
        : [el('p', { className: 'pf-mut2', textContent: 'Aucune affectation enregistrée.' })]));
    }

    detEl.appendChild(body);
  }

  renderSidebar();
  renderList();
  renderDetail();
  load();

  window.addEventListener('pf:vehicules-changed', () => {
    if (!signal?.aborted && container.isConnected) {
      load();
    }
  }, signal ? { signal } : undefined);
}

export function renderConducteursMobile(container, ctx) {
  const { signal } = ctx;
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let subView = 'fiche'; // 'fiche' | 'documents'
  let driverDocs = [];
  let sheetBackdrop = null;
  let sheetEl = null;
  let sheetOpener = null;
  let pendingOpenNew = Boolean(ctx.openNewDriver);

  const onMobileKeyDown = (event) => {
    if (event.key === 'Escape' && sheetEl) {
      event.preventDefault();
      event.stopPropagation();
      closeSheet();
    }
  };

  function closeSheet({ restoreFocus = true } = {}) {
    document.removeEventListener('keydown', onMobileKeyDown, true);
    sheetBackdrop?.remove();
    sheetEl?.remove();
    sheetBackdrop = null;
    sheetEl = null;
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

  async function loadDriverDocs(userId) {
    try {
      const res = await listDocuments('conducteur', userId);
      if (signal?.aborted || selectedId !== userId) return;
      driverDocs = Array.isArray(res?.documents) ? res.documents : [];
      render();
    } catch {
      if (!signal?.aborted) render();
    }
  }

  let echeancesMobile = [];

  async function load() {
    try {
      const [data, ecData] = await Promise.all([
        listEquipe(),
        listEcheances().catch(() => ({ echeances: [] })),
      ]);
      if (signal?.aborted || !container.isConnected) return;
      echeancesMobile = Array.isArray(ecData?.echeances) ? ecData.echeances : [];
      allUsers = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
        .filter((u) => u.role === 'conducteur');
      render();
      if (pendingOpenNew) {
        pendingOpenNew = false;
        openNewDriverSheet();
      }
    } catch {
      if (!signal?.aborted) render();
    }
  }

  function openNewDriverSheet() {
    const firstInput = el('input', { id: 'pf-nd-first-m', type: 'text', maxLength: '80', required: true });
    const lastInput = el('input', { id: 'pf-nd-last-m', type: 'text', maxLength: '80', required: true });
    const emailInput = el('input', { id: 'pf-nd-email-m', type: 'email', maxLength: '190', required: true });
    const phoneInput = el('input', { id: 'pf-nd-phone-m', type: 'tel', maxLength: '30' });
    const vehicleSelect = el('select', { id: 'pf-nd-vehicle-m' }, [
      el('option', { value: '', textContent: 'Aucun pour l’instant' }),
    ]);
    listVehicules({ filtre: 'sans_conducteur' }).then((data) => {
      if (!vehicleSelect.isConnected) return;
      for (const v of (Array.isArray(data?.vehicules) ? data.vehicules : [])) {
        vehicleSelect.appendChild(el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}` }));
      }
    }).catch(() => {});

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Créer le conducteur' });
    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);

    showSheet('Nouveau conducteur', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          errEl.hidden = true;
          submitBtn.disabled = true;
          try {
            const payload = {
              prenom: firstInput.value.trim(),
              nom: lastInput.value.trim(),
              email: emailInput.value.trim(),
              telephone: phoneInput.value.trim(),
              role: 'conducteur',
            };
            if (vehicleSelect.value !== '') {
              payload.vehicule_id = vehicleSelect.value;
            }
            const data = await createMembre(payload);
            emitEquipeChanged();
            window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
            showGlobalTempPasswordSheet({
              isReset: false,
              prenom: data.utilisateur.prenom,
              nom: data.utilisateur.nom,
              email: data.utilisateur.email,
              password: data.mot_de_passe_temporaire,
            });
            if (signal?.aborted) return;
            closeSheet();
            selectedId = data?.utilisateur?.id ?? null;
            await load();
          } catch (err) {
            errEl.textContent = err.message || 'Impossible de créer le conducteur.';
            errEl.hidden = false;
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-f2' }, [wrap('pf-nd-first-m', 'Prénom', firstInput), wrap('pf-nd-last-m', 'Nom', lastInput)]),
        wrap('pf-nd-email-m', 'E-mail', emailInput),
        wrap('pf-nd-phone-m', 'Téléphone (facultatif)', phoneInput),
        wrap('pf-nd-vehicle-m', 'Véhicule affecté (facultatif)', vehicleSelect),
        el('p', { className: 'pf-mfeedback', textContent: 'Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l’étape suivante.' }),
        errEl,
        submitBtn,
      ]),
    ]);
  }

  function openEditDriverMobile(user) {
    const isSelf = user.id === currentUserId;
    const firstInput = el('input', { id: 'pf-edm-first', type: 'text', maxLength: '80', required: true, value: user.prenom });
    const lastInput = el('input', { id: 'pf-edm-last', type: 'text', maxLength: '80', required: true, value: user.nom });
    const phoneInput = el('input', { id: 'pf-edm-phone', type: 'tel', maxLength: '30', value: user.telephone || '' });
    let dispo = user.disponibilite === 'conge' ? 'conge' : 'active';
    let localQuals = Array.isArray(user.qualifications) ? [...user.qualifications] : [];
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Enregistrer' });

    const dispoSeg = el('div', { className: 'pf-mseg' }, [
      { value: 'active', label: 'Actif' },
      { value: 'conge', label: 'En congé' },
    ].map((opt) => el('button', {
      type: 'button',
      className: dispo === opt.value ? 'is-active' : '',
      textContent: opt.label,
      onClick: (event) => {
        dispo = opt.value;
        for (const b of event.currentTarget.parentElement.querySelectorAll('button')) {
          b.classList.remove('is-active');
        }
        event.currentTarget.classList.add('is-active');
      },
    })));

    const permisBox = el('div', { className: 'pf-pchips-m' });
    function renderPermis() {
      permisBox.textContent = '';
      for (const pType of PERMIS_TYPES) {
        const existing = localQuals.find((q) => q.type === pType);
        permisBox.appendChild(el('button', {
          type: 'button',
          className: `pf-pchip-m${existing ? ' is-active' : ''}`,
          textContent: permisShortLabel(pType),
          onClick: async () => {
            try {
              if (existing) {
                await deleteQualification(existing.id);
                localQuals = localQuals.filter((q) => q.id !== existing.id);
              } else {
                const res = await saveQualification({ conducteur_id: user.id, type: pType });
                if (res?.qualification) localQuals.push(res.qualification);
              }
              renderPermis();
              emitEquipeChanged();
            } catch (err) {
              errEl.textContent = err.message || 'Impossible de modifier ce permis.';
              errEl.hidden = false;
            }
          },
        }));
      }
    }
    renderPermis();

    let emailInput;
    emailInput = el('input', { id: 'pf-edm-email', type: 'email', value: user.email || '', disabled: true });
    const qualsBox = el('div', { className: 'pf-mgrp' });
    const renderMobileQuals = () => {
      qualsBox.textContent = '';
      const others = localQuals.filter((q) => !q.type.startsWith('permis_'));
      if (others.length === 0) {
        qualsBox.appendChild(el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-sub', textContent: 'Aucune qualification.' }),
        ]));
        return;
      }
      for (const q of others) {
        qualsBox.appendChild(el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-k', textContent: q.type === 'fco' ? 'FCO' : qualificationLabel(q.type) }),
          el('span', { className: 'pf-mrow-v', textContent: q.dateExpiration ? formatMonthYear(q.dateExpiration) : '—' }),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]));
      }
    };
    renderMobileQuals();

    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);

    showSheet('Modifier le conducteur', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          errEl.hidden = true;
          submitBtn.disabled = true;
          try {
            await updateMembre({
              id: user.id,
              prenom: firstInput.value.trim(),
              nom: lastInput.value.trim(),
              telephone: phoneInput.value.trim(),
              disponibilite: dispo,
            });
            closeSheet();
            emitEquipeChanged();
            await load();
          } catch (err) {
            errEl.textContent = err.message || 'Impossible de modifier ce conducteur.';
            errEl.hidden = false;
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-f2' }, [wrap('pf-edm-first', 'Prénom', firstInput), wrap('pf-edm-last', 'Nom', lastInput)]),
        wrap('pf-edm-email', 'E-mail', emailInput),
        wrap('pf-edm-phone', 'Téléphone', phoneInput),
        el('div', { className: 'pf-mfi' }, [el('label', { textContent: 'Disponibilité' }), dispoSeg]),
        el('div', { className: 'pf-mfi' }, [el('label', { textContent: 'Permis' }), permisBox]),
        el('div', { className: 'pf-mfi' }, [el('label', { textContent: 'Qualifications' }), qualsBox]),
        errEl,
        submitBtn,
        isSelf ? null : el('button', {
          type: 'button',
          className: 'pf-link-danger-m',
          textContent: user.actif ? 'Désactiver ce conducteur' : 'Réactiver ce conducteur',
          onClick: async () => {
            closeSheet();
            if (user.actif) {
              await disableMembre(user.id);
            } else {
              await enableMembre(user.id);
            }
            emitEquipeChanged();
            window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
            await load();
          },
        }),
      ]),
    ]);
  }

  function openAssignVehicleMobile(user) {
    const vehSelect = el('select', { id: 'pf-avm-veh' });
    const dateInput = el('input', { id: 'pf-avm-date', type: 'date', value: todayIso(), max: todayIso(), required: true });
    const hintEl = el('p', { className: 'pf-mfeedback' });
    const histBox = el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Chargement…' })]),
    ]);
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Affecter le véhicule' });

    const updateHint = () => {
      if (user.vehiculeActuel && dateInput.value) {
        const prev = formatDayMonth(previousDayIso(dateInput.value)).replace(/\.$/, '');
        hintEl.textContent = `L’affectation à la ${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele} se terminera le ${prev}.`;
      } else {
        hintEl.textContent = 'Cette affectation apparaîtra dans l’historique du conducteur.';
      }
    };
    updateHint();
    dateInput.addEventListener('change', updateHint);
    dateInput.addEventListener('input', updateHint);

    listVehicules().then((data) => {
      if (!vehSelect.isConnected) return;
      for (const v of (Array.isArray(data?.vehicules) ? data.vehicules : [])) {
        if (!user.vehiculeActuel || v.id !== user.vehiculeActuel.id) {
          vehSelect.appendChild(el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}` }));
        }
      }
    }).catch(() => {});

    historyAffectations({ conducteur_id: user.id }).then((data) => {
      if (!histBox.isConnected) return;
      const items = Array.isArray(data?.affectations) ? data.affectations : [];
      histBox.textContent = '';
      if (items.length === 0) {
        histBox.appendChild(el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-sub', textContent: 'Aucune affectation enregistrée.' }),
        ]));
        return;
      }
      for (const h of items) {
        const isCurrent = !h.fin;
        const vLabel = h.marque ? `${h.marque} ${h.modele || ''}`.trim() : 'Véhicule';
        histBox.appendChild(el('div', { className: 'pf-mrow' }, [
          el('span', { className: `pf-aff-dot${isCurrent ? ' is-on' : ''}` }),
          el('span', { className: 'pf-mrow-k', textContent: vLabel }),
          el('span', { className: 'pf-mrow-v', textContent: formatAffectationRange(h.debut, h.fin) }),
        ]));
      }
    }).catch(() => {
      if (!histBox.isConnected) return;
      histBox.textContent = '';
      histBox.appendChild(el('div', { className: 'pf-mrow' }, [
        el('span', { className: 'pf-mrow-sub', textContent: 'Historique indisponible.' }),
      ]));
    });

    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);

    const currentVehSub = user.vehiculeActuel
      ? `Véhicule actuel : ${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}`
      : 'Véhicule actuel : Aucun';

    showSheet('Affecter un véhicule', [
      el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          if (!vehSelect.value) return;
          errEl.hidden = true;
          submitBtn.disabled = true;
          try {
            await assignAffectation({ vehicule_id: vehSelect.value, conducteur_id: user.id, debut: dateInput.value });
            closeSheet();
            emitEquipeChanged();
            window.dispatchEvent(new CustomEvent('pf:vehicules-changed'));
            await load();
          } catch (err) {
            errEl.textContent = err.message || 'Impossible d’affecter ce véhicule.';
            errEl.hidden = false;
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [
            el('span', { className: 'pf-av-m pf-av-0', textContent: initiales(user.prenom, user.nom) }),
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: `${user.prenom} ${user.nom}` }),
              el('span', { className: 'pf-mrow-sub', textContent: currentVehSub }),
            ]),
          ]),
        ]),
        wrap('pf-avm-veh', 'Nouveau véhicule', vehSelect),
        wrap('pf-avm-date', 'À partir du', dateInput),
        hintEl,
        el('div', { className: 'pf-mgt', textContent: 'Historique des affectations' }),
        histBox,
        errEl,
        submitBtn,
      ]),
    ]);
  }

  function render() {
    container.textContent = '';

    if (selectedId !== null) {
      const user = allUsers.find((u) => u.id === selectedId);
      if (user) {
        const quals = Array.isArray(user.qualifications) ? user.qualifications : [];
        if (subView === 'documents') {
          container.appendChild(el('div', {}, [
            el('div', { className: 'pf-mnav' }, [
              el('button', { type: 'button', className: 'pf-mnav-back', onClick: () => { subView = 'fiche'; render(); } }, [iconChevronLeft(), shortDriverName(user.prenom, user.nom)]),
              el('button', {
                type: 'button',
                className: 'pf-mnav-right',
                'aria-label': 'Ajouter un document',
                onClick: () => openAddDocumentSheet({ cibleType: 'conducteur', cibleId: user.id, isMobile: true, onAdded: () => loadDriverDocs(user.id) }),
              }, [iconPlus()]),
            ]),
            el('h2', { className: 'pf-vhero-title', textContent: 'Documents' }),
            el('div', { className: 'pf-mgrp' }, driverDocs.length > 0
              ? driverDocs.map((d) => {
                const badge = documentBadge(d.mime);
                return el('div', { className: 'pf-mrow' }, [
                  el('button', {
                    type: 'button',
                    className: 'pf-mrow-btn',
                    onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: true, isMobile: true, onDeleted: () => loadDriverDocs(user.id) }),
                  }, [
                    el('i', { className: `pf-dx-m ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
                    el('span', { className: 'pf-mrow-body' }, [
                      el('b', { textContent: d.nomAffiche }),
                      el('span', { className: 'pf-mrow-sub', textContent: `${formatShortDate(d.creeLe)} · ${formatFileSize(d.taille)}` }),
                    ]),
                    el('span', { className: 'pf-chev' }, [iconChevronRight()]),
                  ]),
                ]);
              })
              : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document.' })])]),
          ]));
          return;
        }

        const isSelf = user.id === currentUserId;
        const alerteMobile = (u) => {
          const e = echeancesOuvertes(echeancesMobile, u.id).find(urgente);
          return e
            ? el('div', { className: `pf-ec-alert ${e.urgence === 'retard' ? 'is-red' : 'is-amber'}` }, [
              el('b', { textContent: `${e.titre ?? e.type.nom} ${nbJours(e)}` }),
              el('span', { textContent: phraseAlerteConducteur(e, u.prenom) }),
            ])
            : null;
        };
        const subText = [
          user.vehiculeActuel ? `${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}` : 'Sans véhicule',
          !user.actif ? 'désactivé' : (user.disponibilite === 'conge' ? 'en congé' : `actif depuis ${formatYear(user.creeLe)}`),
        ].join(' · ');

        container.appendChild(el('div', {}, [
          el('div', { className: 'pf-mnav' }, [
            el('button', { type: 'button', className: 'pf-mnav-back', onClick: () => { selectedId = null; render(); } }, [iconChevronLeft(), 'Conducteurs']),
            el('button', { type: 'button', className: 'pf-mnav-right', 'aria-label': 'Modifier', onClick: () => openEditDriverMobile(user) }, [iconPencil()]),
          ]),
          el('div', { className: 'pf-mfiche-head' }, [
            el('div', { className: 'pf-avbig-m', textContent: initiales(user.prenom, user.nom) }),
            el('h2', { textContent: `${user.prenom} ${user.nom}` }),
            el('span', { textContent: subText }),
          ]),
          alerteMobile(user),
          el('div', { className: 'pf-mactions-row' }, [
            user.telephone
              ? el('a', { className: 'pf-maction-circle', href: `tel:${user.telephone}` }, [el('span', {}, [iconPhone()]), 'Appeler'])
              : el('button', { type: 'button', className: 'pf-maction-circle is-off', disabled: true }, [el('span', {}, [iconPhone()]), 'Appeler']),
            user.telephone
              ? el('a', { className: 'pf-maction-circle', href: `sms:${user.telephone}` }, [el('span', {}, [iconDocument()]), 'Message'])
              : el('button', { type: 'button', className: 'pf-maction-circle is-off', disabled: true }, [el('span', {}, [iconDocument()]), 'Message']),
            el('button', { type: 'button', className: 'pf-maction-circle', onClick: () => openAssignVehicleMobile(user) }, [el('span', {}, [iconVehicle()]), 'Véhicule']),
          ]),
          el('div', { className: 'pf-mgt', textContent: 'Permis et qualifications' }),
          el('div', { className: 'pf-mgrp' }, quals.length > 0
            ? quals.map((q) => el('div', { className: 'pf-mrow' }, [
              el('span', { className: 'pf-mrow-k', textContent: q.type === 'fco' ? 'FCO' : qualificationLabel(q.type) }),
              el('span', { className: 'pf-mrow-v', textContent: q.dateExpiration ? (q.type.startsWith('permis_') ? formatYear(q.dateExpiration) : formatMonthYear(q.dateExpiration)) : 'Valide' }),
            ]))
            : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun permis renseigné.' })])]),
          el('div', { className: 'pf-mgt', textContent: 'Véhicule' }),
          el('div', { className: 'pf-mgrp' }, [
            el('div', { className: 'pf-mrow' }, [
              el('button', { type: 'button', className: 'pf-mrow-btn', onClick: () => openAssignVehicleMobile(user) }, [
                el('span', { className: 'pf-vicon-m' }, [iconVehicle()]),
                el('span', { className: 'pf-mrow-body' }, [
                  el('b', { textContent: user.vehiculeActuel ? `${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}` : 'Aucun véhicule' }),
                  el('span', { className: 'pf-mrow-sub', textContent: user.vehiculeActuel ? `${user.vehiculeActuel.plaque} · depuis ${formatMonthYear(user.vehiculeActuel.depuis)}` : 'Appuyer pour affecter' }),
                ]),
                el('span', { className: 'pf-chev' }, [iconChevronRight()]),
              ]),
            ]),
          ]),
          el('div', { className: 'pf-mgt', textContent: 'Documents' }),
          el('div', { className: 'pf-mgrp' }, [
            el('div', { className: 'pf-mrow' }, [
              el('button', { type: 'button', className: 'pf-mrow-btn', onClick: () => { subView = 'documents'; loadDriverDocs(user.id); } }, [
                el('span', { className: 'pf-mrow-k', textContent: driverDocs.length === 1 ? 'Voir le document' : (driverDocs.length > 1 ? `Voir les ${driverDocs.length} documents` : 'Voir les documents') }),
                el('span', { className: 'pf-chev' }, [iconChevronRight()]),
              ]),
            ]),
          ]),
          isSelf ? null : el('div', { className: 'pf-mstack' }, [
            el('button', {
              type: 'button',
              className: 'pf-mcta is-secondary',
              textContent: 'Réinitialiser le mot de passe',
              onClick: async () => {
                const data = await resetMembrePassword(user.id);
                showGlobalTempPasswordSheet({ isReset: true, prenom: user.prenom, nom: user.nom, email: user.email, password: data.mot_de_passe_temporaire });
              },
            }),
          ]),
        ]));
        return;
      }
      selectedId = null;
    }

    const visible = filtrer(allUsers, filtre, recherche);
    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Nom, véhicule, permis',
      'aria-label': 'Rechercher un conducteur',
      onInput: (event) => { recherche = event.target.value; render(); },
    });

    let permisSheetEl = null;
    const closePermisSheet = () => {
      document.removeEventListener('keydown', onPermisEsc, true);
      permisSheetEl?.remove();
      permisSheetEl = null;
    };
    const onPermisEsc = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closePermisSheet();
      }
    };
    const openPermisSheet = () => {
      closePermisSheet();
      const options = [
        { id: 'tous', label: 'Tous les permis', count: null },
        { id: 'permis_B', label: 'Permis B', count: allUsers.filter((u) => hasQualType(u, 'permis_B')).length },
        { id: 'permis_C', label: 'Permis C', count: allUsers.filter((u) => hasQualType(u, 'permis_C')).length },
        { id: 'permis_CE', label: 'Permis CE', count: allUsers.filter((u) => hasQualType(u, 'permis_CE')).length },
        { id: 'permis_D', label: 'Permis D', count: allUsers.filter((u) => hasQualType(u, 'permis_D')).length },
      ];
      permisSheetEl = el('div', {
        className: 'pf-ioscrim is-sheetbot',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Filtrer par permis',
        onClick: (event) => {
          if (event.target === permisSheetEl) closePermisSheet();
        },
      }, [
        el('div', { className: 'pf-ioas-wrap' }, [
          el('div', { className: 'pf-ioas' }, [
            el('div', { className: 'pf-ioh', textContent: 'Permis' }),
            ...options.map((opt) => {
              const isOn = opt.id === 'tous' ? !filtre.startsWith('permis_') : filtre === opt.id;
              return el('button', {
                type: 'button',
                className: `pf-ior${isOn ? ' is-on' : ''}`,
                onClick: () => {
                  filtre = opt.id;
                  closePermisSheet();
                  render();
                },
              }, [
                el('span', { className: 'pf-ior-lbl', textContent: opt.label }),
                el('span', { textContent: opt.id === 'tous' ? (isOn ? '✓' : '') : String(opt.count) }),
              ]);
            }),
          ]),
          el('div', { className: 'pf-ioas' }, [
            el('button', {
              type: 'button',
              className: 'pf-ior is-cancel',
              textContent: 'Annuler',
              onClick: closePermisSheet,
            }),
          ]),
        ]),
      ]);
      document.body.appendChild(permisSheetEl);
      document.addEventListener('keydown', onPermisEsc, true);
    };

    const subtitleText = () => {
      if (allUsers.length === 0) return 'Aucun conducteur';
      const n = visible.length;
      if (filtre === 'conge') return `${n} ${n > 1 ? 'conducteurs en congé' : 'conducteur en congé'}`;
      if (filtre === 'actifs') return `${n} ${n > 1 ? 'actifs' : 'actif'}`;
      if (filtre === 'sans_vehicule') return `${n} sans véhicule`;
      if (filtre === 'desactives') return `${n} ${n > 1 ? 'désactivés' : 'désactivé'}`;
      if (filtre.startsWith('permis_')) return `${n} · ${filtre.replace('_', ' ').replace('permis', 'Permis')}`;
      return `${allUsers.length} ${allUsers.length > 1 ? 'conducteurs' : 'conducteur'}`;
    };

    container.appendChild(el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Conducteurs' }),
        el('span', { textContent: subtitleText() }),
      ]),
      el('button', { type: 'button', className: 'pf-rb is-dark', 'aria-label': 'Ajouter un conducteur', onClick: openNewDriverSheet }, [iconPlus()]),
    ]));

    if (allUsers.length === 0) {
      container.appendChild(el('div', { className: 'pf-memp' }, [
        el('div', { className: 'pf-eic' }, [iconTeamEmpty()]),
        el('h3', { textContent: 'Aucun conducteur' }),
        el('p', { textContent: 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire.' }),
        el('button', { type: 'button', className: 'pf-mcta', textContent: 'Ajouter un conducteur', onClick: openNewDriverSheet }),
      ]));
      return;
    }

    const activePermisLabel = filtre.startsWith('permis_')
      ? `${filtre.replace('_', ' ').replace('permis', 'Permis')} ⌄`
      : 'Permis ⌄';

    container.appendChild(el('div', { className: 'pf-msrch' }, [iconSearch(), searchInput]));
    container.appendChild(el('div', { className: 'pf-mchips is-scroll' }, [
      { id: 'tous', label: `Tous ${allUsers.length}` },
      { id: 'actifs', label: `Actifs ${allUsers.filter((u) => u.actif && u.disponibilite !== 'conge').length}` },
      { id: 'conge', label: `En congé ${allUsers.filter((u) => u.actif && u.disponibilite === 'conge').length}` },
      { id: 'sans_vehicule', label: `Sans véhicule ${allUsers.filter((u) => u.actif && !u.vehiculeActuel).length}` },
      { id: 'permis_menu', label: activePermisLabel, isPermis: true },
      { id: 'desactives', label: `Désactivés ${allUsers.filter((u) => !u.actif).length}` },
    ].map((c) => el('button', {
      type: 'button',
      className: `pf-mchip${(c.isPermis ? filtre.startsWith('permis_') : filtre === c.id) ? ' is-active' : ''}`,
      textContent: c.label,
      onClick: () => {
        if (c.isPermis) {
          openPermisSheet();
        } else {
          filtre = c.id;
          render();
        }
      },
    }))));

    container.appendChild(el('div', { className: 'pf-mgrp' }, visible.map((user, idx) => {
      const veh = user.vehiculeActuel ? `${user.vehiculeActuel.marque} ${user.vehiculeActuel.modele}` : 'Sans véhicule';
      const permis = driverPermisCodes(user).join(', ');
      const isConge = user.actif && user.disponibilite === 'conge';
      return el('div', { className: 'pf-mrow' }, [
        el('button', {
          type: 'button',
          className: 'pf-mrow-btn',
          onClick: () => { selectedId = user.id; subView = 'fiche'; loadDriverDocs(user.id); },
        }, [
          el('span', { className: `pf-av-m ${avatarColorClass(idx)}`, textContent: initiales(user.prenom, user.nom) }),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: shortDriverName(user.prenom, user.nom) }),
            el('span', { className: 'pf-mrow-sub', textContent: permis ? `${veh} · ${permis}` : veh }),
          ]),
          isConge
            ? el('span', { className: 'pf-mst-a', textContent: 'En congé' })
            : (!user.actif ? el('span', { className: 'pf-badge is-grey', textContent: 'Désactivé' }) : null),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]),
      ]);
    })));
  }

  render();
  load();

  if (signal) {
    signal.addEventListener('abort', closeSheet, { once: true });
  }
}
