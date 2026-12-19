// Écrans 3 (desktop Finder 3 colonnes), M4 (mobile liste) et M5 (mobile fiche) : Conducteurs.

import { disableMembre, enableMembre, listEquipe } from '../api.js';
import { el, formatShortDateTime, initiales, roleLabel } from '../format.js';
import { iconChevronLeft, iconChevronRight, iconSearch } from '../icons.js';

function avatarColorClass(index) {
  return `pf-av-${index % 7}`;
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

export function renderConducteursDesktop(container, ctx) {
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let feedbackMsg = '';
  let feedbackType = '';

  const sideEl = el('aside', { className: 'pf-side' });
  const listEl = el('div', { className: 'pf-vl' });
  const midTitleEl = el('h4', { textContent: 'Tous les conducteurs' });
  const detEl = el('div', { className: 'pf-det' });

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Nom, e-mail, rôle…',
    'aria-label': 'Rechercher un compte',
    onInput: (event) => {
      recherche = event.target.value;
      renderList();
    },
  });

  const finder = el('div', { className: 'pf-finder' }, [
    sideEl,
    el('div', { className: 'pf-mid' }, [
      el('div', { className: 'pf-mt' }, [midTitleEl]),
      el('div', { className: 'pf-srch' }, [iconSearch(), searchInput]),
      listEl,
    ]),
    detEl,
  ]);

  container.textContent = '';
  container.appendChild(finder);

  function renderSidebar() {
    sideEl.textContent = '';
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

  function renderList() {
    listEl.textContent = '';
    const visible = filtrer(allUsers, filtre, recherche);

    if (visible.length > 0 && !visible.some((u) => u.id === selectedId)) {
      selectedId = visible[0].id;
    } else if (visible.length === 0) {
      selectedId = null;
    }

    visible.forEach((user, idx) => {
      const isSelected = user.id === selectedId;
      const btn = el('button', {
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
      ]);
      listEl.appendChild(btn);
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
      feedbackType = 'is-ok';
      await load();
    } catch (err) {
      feedbackMsg = err.message || 'Impossible de modifier ce compte.';
      feedbackType = 'is-err';
      renderDetail();
    }
  }

  function renderDetail() {
    detEl.textContent = '';
    const user = allUsers.find((u) => u.id === selectedId);
    if (!user) {
      return;
    }

    const isSelf = user.id === currentUserId;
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
    try {
      const data = await listEquipe();
      allUsers = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      renderSidebar();
      renderList();
    } catch (err) {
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
  const currentUserId = ctx.user.id;
  let allUsers = [];
  let filtre = 'tous';
  let recherche = '';
  let selectedId = null;
  let feedbackMsg = '';
  let feedbackType = '';

  function render() {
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

    const searchInput = el('input', {
      type: 'search',
      value: recherche,
      placeholder: 'Nom, e-mail, rôle',
      'aria-label': 'Rechercher un compte',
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

    container.appendChild(el('div', {}, [
      el('header', { className: 'pf-mh' }, [
        el('div', {}, [
          el('h2', { textContent: 'Conducteurs' }),
          el('span', { textContent: `${allUsers.length} comptes` }),
        ]),
      ]),
      el('div', { className: 'pf-msrch' }, [iconSearch(), searchInput]),
      el('div', { className: 'pf-mchips' }, [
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
      ]),
      visible.length > 0 ? listGroup : null,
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
      feedbackType = 'is-ok';
      await load();
    } catch (err) {
      feedbackMsg = err.message || 'Impossible de modifier ce compte.';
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
    try {
      const data = await listEquipe();
      allUsers = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      render();
    } catch (err) {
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
