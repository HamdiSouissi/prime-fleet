// Écrans 7 (desktop Réglages Système) et M10 (mobile) : Réglages.

import { getEntreprise, logout, updateEntreprise } from '../api.js';
import { el, initialesEntreprise, roleLabel } from '../format.js';
import { iconBuilding, iconChevronLeft, iconChevronRight, iconLock } from '../icons.js';

export function renderReglagesDesktop(container, ctx) {
  const { user, entreprise, onEntrepriseUpdated, onLogout } = ctx;
  const isManager = user.role === 'gestionnaire';
  let activeSection = isManager ? 'entreprise' : 'securite';

  const sideEl = el('aside', { className: 'pf-sts' });
  const contentEl = el('div', { className: 'pf-stc' });

  const layout = el('div', { className: 'pf-settings' }, [sideEl, contentEl]);
  container.textContent = '';
  container.appendChild(layout);

  const sections = [
    ...(isManager ? [{ id: 'entreprise', label: 'Entreprise', sic: 'pf-sic-grey', icon: iconBuilding }] : []),
    { id: 'securite', label: 'Sécurité', sic: 'pf-sic-dark', icon: iconLock },
  ];

  function renderSidebar() {
    sideEl.textContent = '';
    sideEl.appendChild(el('div', { className: 'pf-acc' }, [
      el('div', { className: 'pf-accl', textContent: initialesEntreprise(entreprise.nom) }),
      el('div', {}, [
        el('b', { textContent: entreprise.nom }),
        el('span', { textContent: `${user.prenom} · ${roleLabel(user.role).toLowerCase()}` }),
      ]),
    ]));

    for (const s of sections) {
      sideEl.appendChild(el('button', {
        type: 'button',
        className: `pf-sti${activeSection === s.id ? ' is-active' : ''}`,
        onClick: () => {
          activeSection = s.id;
          renderSidebar();
          renderContent();
        },
      }, [
        el('span', { className: `pf-sic ${s.sic}` }, [s.icon()]),
        s.label,
      ]));
    }
  }

  function renderContent() {
    contentEl.textContent = '';
    const title = activeSection === 'entreprise' ? 'Entreprise' : 'Sécurité';
    contentEl.appendChild(el('div', { className: 'pf-sth' }, [
      el('h4', { textContent: title }),
    ]));

    if (activeSection === 'entreprise' && isManager) {
      const nomInput = el('input', {
        type: 'text',
        className: 'pf-inp',
        value: entreprise.nom,
        maxLength: '120',
        'aria-label': 'Nom de l’entreprise',
      });
      const feedback = el('div', { className: 'pf-feedback', role: 'status' });
      const saveBtn = el('button', {
        type: 'submit',
        className: 'pf-btn',
        textContent: 'Enregistrer',
      });

      const form = el('form', {
        className: 'pf-form-row',
        onSubmit: async (event) => {
          event.preventDefault();
          feedback.textContent = '';
          feedback.className = 'pf-feedback';
          saveBtn.disabled = true;
          try {
            const data = await updateEntreprise(nomInput.value);
            if (data?.entreprise) {
              Object.assign(entreprise, data.entreprise);
              onEntrepriseUpdated(data.entreprise);
              renderSidebar();
            }
            feedback.className = 'pf-feedback is-ok';
            feedback.textContent = 'Enregistré.';
          } catch (err) {
            feedback.className = 'pf-feedback is-err';
            feedback.textContent = err.message || 'Impossible d’enregistrer.';
          } finally {
            saveBtn.disabled = false;
          }
        },
      }, [nomInput, saveBtn]);

      contentEl.appendChild(el('div', { className: 'pf-grp2' }, [
        el('div', { className: 'pf-gr' }, [
          el('div', {}, [
            el('b', { textContent: 'Nom de l’entreprise' }),
            el('span', { textContent: 'Affiché dans la barre de menus et sur vos écrans' }),
          ]),
          form,
        ]),
        el('div', { className: 'pf-gr' }, [
          el('div', {}, [el('b', { textContent: 'Pays' })]),
          el('span', { textContent: entreprise.pays || 'FR' }),
        ]),
      ]));
      contentEl.appendChild(feedback);

      getEntreprise().then((data) => {
        if (data?.entreprise) {
          nomInput.value = data.entreprise.nom;
        }
      }).catch(() => {});
      return;
    }

    contentEl.appendChild(el('div', { className: 'pf-grp2' }, [
      el('div', { className: 'pf-gr' }, [
        el('div', {}, [
          el('b', { textContent: `${user.prenom} ${user.nom}` }),
          el('span', { textContent: user.email }),
        ]),
        el('span', { className: 'pf-chip', textContent: roleLabel(user.role) }),
      ]),
      el('div', { className: 'pf-gr' }, [
        el('div', {}, [
          el('b', { textContent: 'Session' }),
          el('span', { textContent: 'Fermer la session sur cet appareil' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn is-danger',
          textContent: 'Déconnexion',
          onClick: async () => {
            try {
              await logout();
            } finally {
              onLogout();
            }
          },
        }),
      ]),
    ]));
  }

  renderSidebar();
  renderContent();
}

export function renderReglagesMobile(container, ctx) {
  const { user, entreprise, onEntrepriseUpdated, onLogout } = ctx;
  const isManager = user.role === 'gestionnaire';
  let activeSection = null;

  function render() {
    container.textContent = '';

    if (activeSection === 'entreprise' && isManager) {
      const nomInput = el('input', {
        type: 'text',
        className: 'pf-minp',
        value: entreprise.nom,
        maxLength: '120',
        'aria-label': 'Nom de l’entreprise',
      });
      const feedback = el('div', { className: 'pf-mfeedback', role: 'status' });
      const saveBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Enregistrer' });

      const form = el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          feedback.textContent = '';
          saveBtn.disabled = true;
          try {
            const data = await updateEntreprise(nomInput.value);
            if (data?.entreprise) {
              Object.assign(entreprise, data.entreprise);
              onEntrepriseUpdated(data.entreprise);
            }
            feedback.className = 'pf-mfeedback is-ok';
            feedback.textContent = 'Enregistré.';
          } catch (err) {
            feedback.className = 'pf-mfeedback is-err';
            feedback.textContent = err.message || 'Impossible d’enregistrer.';
          } finally {
            saveBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-mgt', textContent: 'Nom de l’entreprise' }),
        nomInput,
        saveBtn,
        feedback,
      ]);

      container.appendChild(el('div', {}, [
        el('div', { className: 'pf-mnav' }, [
          el('button', {
            type: 'button',
            className: 'pf-back',
            onClick: () => { activeSection = null; render(); },
          }, [iconChevronLeft(), 'Réglages']),
        ]),
        el('header', { className: 'pf-mh' }, [el('h2', { textContent: 'Entreprise' })]),
        form,
      ]));
      return;
    }

    if (activeSection === 'securite') {
      container.appendChild(el('div', {}, [
        el('div', { className: 'pf-mnav' }, [
          el('button', {
            type: 'button',
            className: 'pf-back',
            onClick: () => { activeSection = null; render(); },
          }, [iconChevronLeft(), 'Réglages']),
        ]),
        el('header', { className: 'pf-mh' }, [el('h2', { textContent: 'Sécurité' })]),
        el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: `${user.prenom} ${user.nom}` }),
              el('span', { className: 'pf-mrow-sub', textContent: user.email }),
            ]),
          ]),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-mcta is-danger',
          textContent: 'Déconnexion',
          onClick: async () => {
            try {
              await logout();
            } finally {
              onLogout();
            }
          },
        }),
      ]));
      return;
    }

    container.appendChild(el('div', {}, [
      el('header', { className: 'pf-mh' }, [el('h2', { textContent: 'Réglages' })]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mav', textContent: initialesEntreprise(entreprise.nom) }),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: entreprise.nom }),
            el('span', { className: 'pf-mrow-sub', textContent: `${user.prenom} · ${roleLabel(user.role).toLowerCase()}` }),
          ]),
        ]),
      ]),
      el('div', { className: 'pf-mgt' }),
      el('div', { className: 'pf-mgrp' }, [
        isManager
          ? el('button', {
            type: 'button',
            className: 'pf-mrow',
            onClick: () => { activeSection = 'entreprise'; render(); },
          }, [
            el('span', { className: 'pf-mic pf-sic-grey' }, [iconBuilding()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Entreprise' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        el('button', {
          type: 'button',
          className: 'pf-mrow',
          onClick: () => { activeSection = 'securite'; render(); },
        }, [
          el('span', { className: 'pf-mic pf-sic-dark' }, [iconLock()]),
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Sécurité' })]),
          el('span', {}, [iconChevronRight()]),
        ]),
      ]),
    ]));
  }

  render();
}
