// Écrans 3 / P5 / P7 / P8 (desktop) et M4 / M5 / PM5 / PM7 / PM8 (mobile) : Conducteurs.

import {
  createMembre,
  disableMembre,
  enableMembre,
  listEquipe,
  resetMembrePassword,
} from '../api.js';
import { el, formatShortDateTime, initiales, roleLabel } from '../format.js';
import {
  iconCheck,
  iconChevronLeft,
  iconChevronRight,
  iconCopy,
  iconPlus,
  iconSearch,
  iconTeamEmpty,
} from '../icons.js';

function avatarColorClass(index) {
  return `pf-av-${index % 7}`;
}

function formatTempPassword(raw) {
  return String(raw || '').replace(/(.{4})(?=.)/g, '$1 ').trim();
}

function filtrer(users, filtre, recherche) {
  const q = recherche.trim().toLowerCase();
  return users.filter((u) => {
    if (filtre === 'actifs' && !u.actif) return false;
    if (filtre === 'desactives' && u.actif) return false;
    if (q !== '') {
      const haystack = `${u.prenom} ${u.nom} ${u.email} ${u.role}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

async function copyText(text, btn, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copié';
    window.setTimeout(() => { btn.textContent = defaultLabel; }, 1600);
  } catch {
    btn.textContent = 'Sélectionnez le texte';
    window.setTimeout(() => { btn.textContent = defaultLabel; }, 2200);
  }
}

export function renderConducteursDesktop(container, ctx) {
  const { signal } = ctx;
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let feedbackMsg = '';
  let feedbackType = '';
  let sheetOverlay = null;

  const sideEl = el('aside', { className: 'pf-side' });
  const listEl = el('div', { className: 'pf-vl' });
  const midTitleEl = el('h4', { textContent: 'Tous les conducteurs' });
  const detEl = el('div', { className: 'pf-det' });

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Nom, prénom, e-mail',
    'aria-label': 'Rechercher un conducteur',
    onInput: (event) => {
      recherche = event.target.value;
      renderList();
    },
  });

  const addTopBtn = el('button', {
    type: 'button',
    className: 'pf-btn is-small',
    textContent: '＋ Conducteur',
    onClick: () => openNewDriverSheet(),
  });

  const finder = el('div', { className: 'pf-finder' }, [
    sideEl,
    el('div', { className: 'pf-mid' }, [
      el('div', { className: 'pf-mt' }, [midTitleEl, addTopBtn]),
      el('div', { className: 'pf-srch' }, [iconSearch(), searchInput]),
      listEl,
    ]),
    detEl,
  ]);

  container.textContent = '';
  container.appendChild(finder);

  function closeSheet() {
    if (sheetOverlay) {
      sheetOverlay.remove();
      sheetOverlay = null;
    }
  }

  function openTempPasswordSheet({ isReset, prenom, nom, email, password }) {
    closeSheet();
    const raw = String(password);
    const copyLabel = 'Copier';
    const copyBtn = el('button', {
      type: 'button',
      className: 'pf-btn is-secondary is-small',
      onClick: () => copyText(raw, copyBtn, copyLabel),
    }, [iconCopy(), copyLabel]);

    const sheetTitle = isReset ? 'Mot de passe réinitialisé' : 'Mot de passe temporaire';
    const heading = isReset ? `Nouveau mot de passe pour ${prenom} ${nom}` : `Compte créé pour ${prenom} ${nom}`;
    const desc = isReset
      ? 'L’ancien ne fonctionne plus. Voici le mot de passe temporaire :'
      : `Voici son mot de passe temporaire. Il se connectera avec ${email}.`;
    const warn = isReset
      ? `Transmettez-le maintenant. ${prenom} choisira son propre mot de passe à sa prochaine connexion.`
      : `Notez-le ou transmettez-le maintenant. ${prenom} devra choisir son propre mot de passe à sa première connexion. Si vous le perdez, vous pourrez en générer un nouveau depuis sa fiche.`;

    sheetOverlay = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': sheetTitle }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: sheetTitle })]),
        el('div', { className: 'pf-tpw' }, [
          el('div', { className: 'pf-tok' }, [iconCheck()]),
          el('h5', { textContent: heading }),
          el('p', { textContent: desc }),
          el('div', { className: 'pf-pbox' }, [
            el('span', { className: 'pf-pbox-code', textContent: formatTempPassword(raw) }),
            copyBtn,
          ]),
          el('div', { className: 'pf-dl45' }, [
            el('b', { textContent: 'Affiché une seule fois' }),
            el('span', { textContent: warn }),
          ]),
        ]),
        el('div', { className: 'pf-shf' }, [
          el('button', { type: 'button', className: 'pf-btn', textContent: 'Terminé', onClick: closeSheet }),
        ]),
      ]),
    ]);

    container.appendChild(sheetOverlay);
  }

  function openNewDriverSheet() {
    closeSheet();
    const firstInput = el('input', { id: 'pf-nd-first', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true });
    const lastInput = el('input', { id: 'pf-nd-last', type: 'text', className: 'pf-inp is-lg', maxLength: '80', required: true });
    const emailInput = el('input', { id: 'pf-nd-email', type: 'email', className: 'pf-inp is-lg', maxLength: '190', required: true });
    const phoneInput = el('input', { id: 'pf-nd-phone', type: 'tel', className: 'pf-inp is-lg', maxLength: '30' });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Créer le conducteur' });

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          const data = await createMembre({
            prenom: firstInput.value.trim(),
            nom: lastInput.value.trim(),
            email: emailInput.value.trim(),
            telephone: phoneInput.value.trim(),
            role: 'conducteur',
          });
          if (signal?.aborted) {
            return;
          }
          selectedId = data?.utilisateur?.id ?? null;
          await load();
          if (signal?.aborted) {
            return;
          }
          window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
          openTempPasswordSheet({
            isReset: false,
            prenom: data.utilisateur.prenom,
            nom: data.utilisateur.nom,
            email: data.utilisateur.email,
            password: data.mot_de_passe_temporaire,
          });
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
      el('p', { className: 'pf-hlp', textContent: 'Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l’étape suivante.' }),
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: closeSheet }),
        submitBtn,
      ]),
    ]);

    sheetOverlay = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nouveau conducteur' }, [
      el('div', { className: 'pf-sheet' }, [
        el('div', { className: 'pf-shh' }, [el('h4', { textContent: 'Nouveau conducteur' })]),
        form,
      ]),
    ]);

    container.appendChild(sheetOverlay);
    firstInput.focus();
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
    const countTous = allUsers.length;
    const countActifs = allUsers.filter((u) => u.actif).length;
    const countOff = allUsers.filter((u) => !u.actif).length;

    const items = [
      { id: 'tous', label: 'Tous les conducteurs', count: countTous, dot: null },
      { id: 'actifs', label: 'Actifs', count: countActifs, dot: 'is-green' },
      { id: 'desactives', label: 'Désactivés', count: countOff, dot: 'is-grey' },
    ];

    sideEl.appendChild(el('div', { className: 'pf-sg', textContent: 'Équipe' }));
    for (const item of items) {
      sideEl.appendChild(el('button', {
        type: 'button',
        className: `pf-si${filtre === item.id ? ' is-active' : ''}`,
        onClick: () => {
          filtre = item.id;
          midTitleEl.textContent = item.label;
          renderSidebar();
          renderList();
        },
      }, [
        el('span', { className: 'pf-si-label' }, [
          item.dot ? el('i', { className: `pf-status-dot ${item.dot}` }) : null,
          item.label,
        ]),
        el('b', { textContent: String(item.count) }),
      ]));
    }
  }

  function renderEmptyDetail() {
    detEl.textContent = '';
    detEl.appendChild(el('div', { className: 'pf-emp is-right' }, [
      el('p', { textContent: 'La fiche d’un conducteur apparaîtra ici : véhicule, permis, activité.' }),
    ]));
  }

  function renderList() {
    listEl.textContent = '';
    const visible = filtrer(allUsers, filtre, recherche);

    if (visible.length === 0) {
      selectedId = null;
      listEl.appendChild(el('div', { className: 'pf-emp' }, [
        el('div', { className: 'pf-eic' }, [iconTeamEmpty()]),
        el('h4', { textContent: 'Aucun conducteur' }),
        el('p', {
          textContent: 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l’application sur son téléphone.',
        }),
        el('button', {
          type: 'button',
          className: 'pf-btn',
          textContent: '＋ Ajouter un conducteur',
          onClick: () => openNewDriverSheet(),
        }),
      ]));
      renderEmptyDetail();
      return;
    }

    if (!visible.some((u) => u.id === selectedId)) {
      selectedId = visible[0].id;
    }

    visible.forEach((user, idx) => {
      const isSelected = user.id === selectedId;
      listEl.appendChild(el('button', {
        type: 'button',
        className: `pf-vr${isSelected ? ' is-active' : ''}`,
        onClick: () => {
          selectedId = user.id;
          feedbackMsg = '';
          renderList();
          renderDetail();
        },
      }, [
        el('span', { className: `pf-av ${avatarColorClass(idx)}`, textContent: initiales(user.prenom, user.nom) }),
        el('span', {}, [
          el('b', { textContent: `${user.prenom} ${user.nom}` }),
          el('span', { className: 'pf-vr-sub', textContent: `${roleLabel(user.role)} · ${user.email}` }),
        ]),
        el('span', {
          className: `pf-nx ${user.actif ? 'is-green' : 'is-grey'}`,
          textContent: user.actif ? 'Actif' : 'Désactivé',
        }),
      ]));
    });

    renderDetail();
  }

  async function toggleActif(user) {
    feedbackMsg = '';
    try {
      if (user.actif) {
        await disableMembre(user.id);
        feedbackMsg = 'Compte désactivé.';
      } else {
        await enableMembre(user.id);
        feedbackMsg = 'Compte réactivé.';
      }
      if (signal?.aborted) {
        return;
      }
      feedbackType = 'is-ok';
      await load();
      if (signal?.aborted) {
        return;
      }
      window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
    } catch (err) {
      if (signal?.aborted) {
        return;
      }
      feedbackMsg = err.message || 'Impossible de modifier ce compte.';
      feedbackType = 'is-err';
      renderDetail();
    }
  }

  async function handleResetPassword(user) {
    feedbackMsg = '';
    try {
      const data = await resetMembrePassword(user.id);
      if (signal?.aborted) {
        return;
      }
      await load();
      if (signal?.aborted) {
        return;
      }
      openTempPasswordSheet({
        isReset: true,
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        password: data.mot_de_passe_temporaire,
      });
    } catch (err) {
      if (signal?.aborted) {
        return;
      }
      feedbackMsg = err.message || 'Impossible de réinitialiser le mot de passe.';
      feedbackType = 'is-err';
      renderDetail();
    }
  }

  function renderDetail() {
    detEl.textContent = '';
    const user = allUsers.find((u) => u.id === selectedId);
    if (!user) {
      renderEmptyDetail();
      return;
    }

    const isSelf = user.id === currentUserId;
    const resetBtn = isSelf
      ? null
      : el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        textContent: 'Réinitialiser le mot de passe',
        onClick: () => handleResetPassword(user),
      });
    const actionBtn = isSelf
      ? null
      : el('button', {
        type: 'button',
        className: `pf-btn ${user.actif ? 'is-danger' : ''}`,
        textContent: user.actif ? 'Désactiver' : 'Réactiver',
        onClick: () => toggleActif(user),
      });

    detEl.appendChild(el('div', { className: 'pf-dt' }, [
      el('div', { className: 'pf-spacer' }),
      resetBtn,
      actionBtn,
    ]));

    detEl.appendChild(el('div', { className: 'pf-dh' }, [
      el('div', { className: 'pf-avbig', textContent: initiales(user.prenom, user.nom) }),
      el('div', {}, [
        el('h4', { className: 'pf-vn', textContent: `${user.prenom} ${user.nom}` }),
        el('div', { className: 'pf-vm' }, [
          user.telephone ? el('span', { textContent: user.telephone }) : null,
          el('span', { textContent: user.email }),
        ]),
        el('div', { className: 'pf-chips' }, [
          el('span', {
            className: `pf-chip ${user.actif ? 'is-green' : 'is-red'}`,
            textContent: user.actif ? 'Actif' : 'Désactivé',
          }),
          el('span', { className: 'pf-chip', textContent: roleLabel(user.role) }),
          user.doitChangerMdp ? el('span', { className: 'pf-chip is-amber', textContent: 'Mot de passe temporaire' }) : null,
        ]),
      ]),
    ]));

    detEl.appendChild(el('div', { className: 'pf-box' }, [
      el('h4', { textContent: 'Compte' }),
      el('div', { className: 'pf-ln' }, [
        el('span', { textContent: 'Rôle' }),
        el('span', { className: 'pf-ln-val', textContent: roleLabel(user.role) }),
      ]),
      el('div', { className: 'pf-ln' }, [
        el('span', { textContent: 'Dernière connexion' }),
        el('span', { className: 'pf-ln-val', textContent: formatShortDateTime(user.derniereConnexion) }),
      ]),
    ]));

    if (feedbackMsg !== '') {
      detEl.appendChild(el('div', {
        className: `pf-feedback ${feedbackType}`,
        role: 'status',
        textContent: feedbackMsg,
      }));
    }
  }

  async function load() {
    if (signal?.aborted) {
      return;
    }
    try {
      const data = await listEquipe();
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      // « Tous les conducteurs » ne liste que les comptes avec le rôle conducteur.
      allUsers = users.filter((u) => u.role === 'conducteur');
      renderSidebar();
      renderList();
      if (ctx.openNewDriver) {
        ctx.openNewDriver = false;
        openNewDriverSheet();
      }
    } catch (err) {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      detEl.textContent = '';
      detEl.appendChild(el('div', {
        className: 'pf-feedback is-err',
        role: 'alert',
        textContent: err.message || 'Impossible de charger la liste.',
      }));
    }
  }

  load();
}

export function renderConducteursMobile(container, ctx) {
  const { signal } = ctx;
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let feedbackMsg = '';
  let feedbackType = '';
  let sheetEls = [];

  function closeSheet() {
    for (const node of sheetEls) {
      node.remove();
    }
    sheetEls = [];
  }

  function showSheet(title, bodyNodes, { hideCancel = false } = {}) {
    closeSheet();
    const backdrop = el('div', { className: 'pf-sheetm-backdrop', onClick: hideCancel ? null : closeSheet });
    const sheet = el('div', { className: 'pf-sheetm', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, [
      el('div', { className: 'pf-sheh' }, [
        hideCancel
          ? el('span', { className: 'pf-sheh-sp' })
          : el('button', { type: 'button', textContent: 'Annuler', onClick: closeSheet }),
        el('b', { textContent: title }),
        el('span', { className: 'pf-sheh-sp' }),
      ]),
      ...bodyNodes,
    ]);
    sheetEls = [backdrop, sheet];
    container.appendChild(backdrop);
    container.appendChild(sheet);
  }

  function openTempPasswordSheet({ isReset, prenom, nom, email, password }) {
    const raw = String(password);
    const copyLabel = 'Copier le mot de passe';
    const copyBtn = el('button', {
      type: 'button',
      className: 'pf-mcta is-secondary',
      textContent: copyLabel,
      onClick: () => copyText(raw, copyBtn, copyLabel),
    });

    const title = isReset ? 'Mot de passe réinitialisé' : 'Mot de passe temporaire';
    const heading = isReset ? `Nouveau mot de passe pour ${prenom} ${nom}` : `Compte créé pour ${prenom} ${nom}`;
    const desc = isReset
      ? 'L’ancien ne fonctionne plus. Voici le mot de passe temporaire :'
      : `Voici son mot de passe temporaire (${email}).`;
    const warn = isReset
      ? `Transmettez-le maintenant. ${prenom} choisira son propre mot de passe à sa prochaine connexion.`
      : `Transmettez-le maintenant. ${prenom} devra choisir son propre mot de passe à sa première connexion.`;

    showSheet(title, [
      el('div', { className: 'pf-tpw-m' }, [
        el('div', { className: 'pf-tok-m' }, [iconCheck()]),
        el('h4', { textContent: heading }),
        el('p', { textContent: desc }),
        el('div', { className: 'pf-pbox-m' }, [el('span', { textContent: formatTempPassword(raw) })]),
        copyBtn,
        el('div', { className: 'pf-dl45m' }, [
          el('b', { textContent: 'Affiché une seule fois' }),
          el('span', { textContent: warn }),
        ]),
      ]),
      el('button', { type: 'button', className: 'pf-mcta', textContent: 'Terminé', onClick: closeSheet }),
    ], { hideCancel: true });
  }

  function openNewDriverSheet() {
    const firstInput = el('input', { id: 'pf-nd-first-m', type: 'text', maxLength: '80', required: true });
    const lastInput = el('input', { id: 'pf-nd-last-m', type: 'text', maxLength: '80', required: true });
    const emailInput = el('input', { id: 'pf-nd-email-m', type: 'email', maxLength: '190', required: true });
    const phoneInput = el('input', { id: 'pf-nd-phone-m', type: 'tel', maxLength: '30' });
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submitBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Créer le conducteur' });

    const wrap = (id, label, input) => el('div', { className: 'pf-mfi' }, [
      el('label', { for: id, textContent: label }),
      el('div', { className: 'pf-mfr' }, [input]),
    ]);

    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submitBtn.disabled = true;
        try {
          const data = await createMembre({
            prenom: firstInput.value.trim(),
            nom: lastInput.value.trim(),
            email: emailInput.value.trim(),
            telephone: phoneInput.value.trim(),
            role: 'conducteur',
          });
          if (signal?.aborted) {
            return;
          }
          selectedId = data?.utilisateur?.id ?? null;
          await load();
          if (signal?.aborted) {
            return;
          }
          window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
          openTempPasswordSheet({
            isReset: false,
            prenom: data.utilisateur.prenom,
            nom: data.utilisateur.nom,
            email: data.utilisateur.email,
            password: data.mot_de_passe_temporaire,
          });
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
        wrap('pf-nd-first-m', 'Prénom', firstInput),
        wrap('pf-nd-last-m', 'Nom', lastInput),
      ]),
      wrap('pf-nd-email-m', 'E-mail', emailInput),
      wrap('pf-nd-phone-m', 'Téléphone (facultatif)', phoneInput),
      el('p', {
        className: 'pf-mfeedback',
        textContent: 'Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l’étape suivante.',
      }),
      errEl,
      submitBtn,
    ]);

    showSheet('Nouveau conducteur', [form]);
  }

  function render() {
    closeSheet();
    container.textContent = '';

    if (selectedId !== null) {
      const user = allUsers.find((u) => u.id === selectedId);
      if (user) {
        renderFicheMobile(user);
        return;
      }
      selectedId = null;
    }

    const visible = filtrer(allUsers, filtre, recherche);
    const countActifs = allUsers.filter((u) => u.actif).length;
    const countOff = allUsers.filter((u) => !u.actif).length;

    const addBtn = el('button', {
      type: 'button',
      className: 'pf-rb',
      'aria-label': 'Ajouter un conducteur',
      onClick: openNewDriverSheet,
    }, [iconPlus()]);

    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Nom, prénom, e-mail',
      'aria-label': 'Rechercher un conducteur',
      onInput: (event) => {
        recherche = event.target.value;
        const caret = event.target.selectionStart;
        renderListRows(listGroup);
        event.target.focus();
        if (caret !== null) event.target.setSelectionRange(caret, caret);
      },
    });

    const listGroup = el('div', { className: 'pf-mgrp' });
    renderListRows(listGroup);

    const headerSub = allUsers.length === 0
      ? 'Aucun conducteur'
      : (allUsers.length === 1 ? '1 conducteur' : `${allUsers.length} conducteurs`);

    container.appendChild(el('div', {}, [
      el('header', { className: 'pf-mh' }, [
        el('div', {}, [
          el('h2', { textContent: 'Conducteurs' }),
          el('span', { textContent: headerSub }),
        ]),
        addBtn,
      ]),
      el('div', { className: 'pf-msrch' }, [iconSearch(), searchInput]),
      allUsers.length > 0
        ? el('div', { className: 'pf-mchips' }, [
          el('button', {
            type: 'button',
            className: filtre === 'tous' ? 'is-active' : '',
            textContent: `Tous ${allUsers.length}`,
            onClick: () => { filtre = 'tous'; render(); },
          }),
          el('button', {
            type: 'button',
            className: filtre === 'actifs' ? 'is-active' : '',
            textContent: `Actifs ${countActifs}`,
            onClick: () => { filtre = 'actifs'; render(); },
          }),
          el('button', {
            type: 'button',
            className: filtre === 'desactives' ? 'is-active' : '',
            textContent: `Désactivés ${countOff}`,
            onClick: () => { filtre = 'desactives'; render(); },
          }),
        ])
        : null,
      visible.length > 0
        ? listGroup
        : el('div', { className: 'pf-memp' }, [
          el('div', { className: 'pf-eic' }, [iconTeamEmpty()]),
          el('h3', { textContent: 'Aucun conducteur' }),
          el('p', { textContent: 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l’application.' }),
          el('button', {
            type: 'button',
            className: 'pf-mcta',
            textContent: 'Ajouter un conducteur',
            onClick: openNewDriverSheet,
          }),
        ]),
    ]));
  }

  function renderListRows(groupEl) {
    groupEl.textContent = '';
    const visible = filtrer(allUsers, filtre, recherche);
    visible.forEach((user, idx) => {
      groupEl.appendChild(el('button', {
        type: 'button',
        className: 'pf-mrow',
        onClick: () => {
          selectedId = user.id;
          feedbackMsg = '';
          render();
        },
      }, [
        el('span', { className: `pf-mav2 ${avatarColorClass(idx)}`, textContent: initiales(user.prenom, user.nom) }),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: `${user.prenom} ${user.nom}` }),
          el('span', { className: 'pf-mrow-sub', textContent: `${roleLabel(user.role)} · ${user.email}` }),
        ]),
        el('span', {
          className: `pf-mst ${user.actif ? 'is-green' : 'is-grey'}`,
          textContent: user.actif ? 'Actif' : 'Désactivé',
        }),
        el('span', {}, [iconChevronRight()]),
      ]));
    });
  }

  async function toggleActif(user) {
    feedbackMsg = '';
    try {
      if (user.actif) {
        await disableMembre(user.id);
        feedbackMsg = 'Compte désactivé.';
      } else {
        await enableMembre(user.id);
        feedbackMsg = 'Compte réactivé.';
      }
      if (signal?.aborted) {
        return;
      }
      feedbackType = 'is-ok';
      await load();
      if (signal?.aborted) {
        return;
      }
      window.dispatchEvent(new CustomEvent('pf:equipe-changed'));
    } catch (err) {
      if (signal?.aborted) {
        return;
      }
      feedbackMsg = err.message || 'Impossible de modifier ce compte.';
      feedbackType = 'is-err';
      render();
    }
  }

  async function handleResetPassword(user) {
    try {
      const data = await resetMembrePassword(user.id);
      if (signal?.aborted) {
        return;
      }
      await load();
      if (signal?.aborted) {
        return;
      }
      openTempPasswordSheet({
        isReset: true,
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        password: data.mot_de_passe_temporaire,
      });
    } catch (err) {
      if (signal?.aborted) {
        return;
      }
      feedbackMsg = err.message || 'Impossible de réinitialiser le mot de passe.';
      feedbackType = 'is-err';
      render();
    }
  }

  function renderFicheMobile(user) {
    const isSelf = user.id === currentUserId;
    container.appendChild(el('div', {}, [
      el('div', { className: 'pf-mnav' }, [
        el('button', {
          type: 'button',
          className: 'pf-back',
          onClick: () => {
            selectedId = null;
            feedbackMsg = '';
            render();
          },
        }, [iconChevronLeft(), 'Conducteurs']),
      ]),
      el('div', { className: 'pf-cid' }, [
        el('div', { className: 'pf-mav3', textContent: initiales(user.prenom, user.nom) }),
        el('h3', { textContent: `${user.prenom} ${user.nom}` }),
        el('span', { textContent: `${roleLabel(user.role)} · ${user.email}` }),
      ]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Statut' })]),
          el('span', {
            className: `pf-mst ${user.actif ? 'is-green' : 'is-grey'}`,
            textContent: user.actif ? 'Actif' : 'Désactivé',
          }),
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Téléphone' })]),
          el('span', { className: 'pf-mrow-sub', textContent: user.telephone || '—' }),
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Dernière connexion' })]),
          el('span', { className: 'pf-mrow-sub', textContent: formatShortDateTime(user.derniereConnexion) }),
        ]),
      ]),
      !isSelf
        ? el('button', {
          type: 'button',
          className: 'pf-mcta is-secondary',
          textContent: 'Réinitialiser le mot de passe',
          onClick: () => handleResetPassword(user),
        })
        : null,
      !isSelf
        ? el('button', {
          type: 'button',
          className: `pf-mcta ${user.actif ? 'is-danger' : ''}`,
          textContent: user.actif ? 'Désactiver le compte' : 'Réactiver le compte',
          onClick: () => toggleActif(user),
        })
        : null,
      feedbackMsg !== ''
        ? el('div', { className: `pf-mfeedback ${feedbackType}`, role: 'status', textContent: feedbackMsg })
        : null,
    ]));
  }

  async function load() {
    if (signal?.aborted) {
      return;
    }
    try {
      const data = await listEquipe();
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      allUsers = users.filter((u) => u.role === 'conducteur');
      render();
      if (ctx.openNewDriver) {
        ctx.openNewDriver = false;
        openNewDriverSheet();
      }
    } catch (err) {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      container.textContent = '';
      container.appendChild(el('div', {
        className: 'pf-mfeedback is-err',
        role: 'alert',
        textContent: err.message || 'Impossible de charger la liste.',
      }));
    }
  }

  load();
}
