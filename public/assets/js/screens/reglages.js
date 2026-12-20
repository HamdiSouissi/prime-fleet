// Écrans 7 (desktop Réglages Système) et M10 (mobile) : Réglages.

import { getEntreprise, listEquipe, logout, updateEntreprise } from '../api.js';
import { el, initiales, initialesEntreprise, roleLabel } from '../format.js';
import { iconAlert, iconBuilding, iconCalendar, iconCoins, iconInvoice, iconChevronLeft, iconChevronRight, iconLock, iconPhone, iconTeam } from '../icons.js';
import { renderSectionRappels, renderSectionTypes } from './reglages-echeances.js';
import { renderSectionCategories, renderSectionLecture } from './reglages-couts.js';
import { renderSectionApplicationConducteur } from './activite-gestionnaire.js';
import { renderSectionSinistresAmendes } from './reglages-sinistres.js';
import { renderSectionAbonnement, renderSectionLangue } from './reglages-abonnement.js';

// Rubriques des Réglages rendues par un module dédié : [titre, fonction de rendu].
const RUBRIQUES = {
  rappels: ['Rappels et notifications', renderSectionRappels],
  types: ['Types d’échéances', renderSectionTypes],
  categories: ['Catégories de dépenses', renderSectionCategories],
  lecture: ['Lecture des factures', renderSectionLecture],
  sinistres_amendes: ['Amendes et sinistres', renderSectionSinistresAmendes],
  application: ['Application conducteur', renderSectionApplicationConducteur],
  abonnement: ['Abonnement', renderSectionAbonnement],
  langue: ['Langue', renderSectionLangue],
};

export function renderReglagesDesktop(container, ctx) {
  const { user, entreprise, onEntrepriseUpdated, onLogout, signal } = ctx;
  const isManager = user.role === 'gestionnaire';
  let activeSection = isManager ? (ctx.section || 'entreprise') : 'securite';

  const sideEl = el('aside', { className: 'pf-sts' });
  const contentEl = el('div', { className: 'pf-stc' });

  const layout = el('div', { className: 'pf-settings' }, [sideEl, contentEl]);
  container.textContent = '';
  container.appendChild(layout);

  const sections = [
    ...(isManager ? [
      { id: 'entreprise', label: 'Entreprise', sic: 'pf-sic-grey', icon: iconBuilding },
      { id: 'utilisateurs', label: 'Utilisateurs', sic: 'pf-sic-blue', icon: iconTeam },
      { id: 'rappels', label: 'Rappels et notifications', sic: 'pf-sic-red', icon: iconCalendar },
      { id: 'types', label: 'Types d’échéances', sic: 'pf-sic-indigo', icon: iconCalendar },
      { id: 'categories', label: 'Catégories de dépenses', sic: 'pf-sic-green', icon: iconCoins },
      { id: 'lecture', label: 'Lecture des factures', sic: 'pf-sic-amber', icon: iconInvoice },
      { id: 'sinistres_amendes', label: 'Amendes et sinistres', sic: 'pf-sic-red', icon: iconAlert },
      { id: 'application', label: 'Application conducteur', sic: 'pf-sic-blue', icon: iconPhone },
      { id: 'abonnement', label: 'Abonnement', sic: 'pf-sic-indigo', icon: iconCoins },
    ] : []),
    { id: 'langue', label: 'Langue', sic: 'pf-sic-blue', icon: iconBuilding },
    { id: 'securite', label: 'Sécurité', sic: 'pf-sic-dark', icon: iconLock },
  ];

  function renderSidebar() {
    sideEl.textContent = '';
    if (ctx.windowControls) {
      const dragBar = el('div', { className: 'pf-side-dots' }, [ctx.windowControls]);
      sideEl.appendChild(dragBar);
      if (typeof ctx.attachDragHandle === 'function') {
        ctx.attachDragHandle(dragBar);
      }
    }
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
    const titleMap = { entreprise: 'Entreprise', utilisateurs: 'Utilisateurs', securite: 'Sécurité', ...Object.fromEntries(Object.entries(RUBRIQUES).map(([id, [titre]]) => [id, titre])) };
    contentEl.appendChild(el('div', { className: 'pf-sth' }, [
      el('h4', { textContent: titleMap[activeSection] || 'Réglages' }),
    ]));

    if (RUBRIQUES[activeSection] && (isManager || activeSection === 'langue')) {
      const host = el('div', { className: 'pf-rg' });
      contentEl.appendChild(host);
      RUBRIQUES[activeSection][1](host, { signal, onLangueChanged: () => window.location.reload() });
      return;
    }

    if (activeSection === 'utilisateurs' && isManager) {
      const listBox = el('div', { className: 'pf-grp2' });
      contentEl.appendChild(listBox);
      listEquipe().then((data) => {
        if (signal?.aborted || !listBox.isConnected) {
          return;
        }
        const users = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
          .filter((u) => u.role === 'gestionnaire');
        listBox.textContent = '';
        users.forEach((m, idx) => {
          listBox.appendChild(el('div', { className: 'pf-gr' }, [
            el('div', { className: 'pf-si-label' }, [
              el('span', { className: `pf-av pf-av-${idx % 7}`, textContent: initiales(m.prenom, m.nom) }),
              el('div', {}, [
                el('b', { textContent: `${m.prenom} ${m.nom}` }),
                el('span', { textContent: m.email }),
              ]),
            ]),
            el('span', { className: `pf-chip ${m.actif ? 'is-green' : 'is-red'}`, textContent: m.actif ? 'Actif' : 'Désactivé' }),
          ]));
        });
      }).catch(() => {});
      return;
    }

    if (activeSection === 'entreprise' && isManager) {
      const nomInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.nom, maxLength: '120', 'aria-label': 'Nom affiché' });
      const paysSel = el('select', { className: 'pf-inp' }, [
        el('option', { value: 'FR', textContent: 'France', selected: (entreprise.pays || 'FR') === 'FR' }),
        el('option', { value: 'IT', textContent: 'Italie', selected: entreprise.pays === 'IT' }),
      ]);
      const langSel = el('select', { className: 'pf-inp' }, [
        el('option', { value: 'fr', textContent: 'Français', selected: (entreprise.langue || 'fr') === 'fr' }),
        el('option', { value: 'it', textContent: 'Italiano', selected: entreprise.langue === 'it' }),
      ]);
      const fuseauInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.fuseau || 'Europe/Paris' });
      const raisonInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.raisonSociale || '' });
      const siretLabel = el('label', { textContent: entreprise.pays === 'IT' ? 'Partita IVA' : 'SIRET' });
      const siretInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.siret || '' });
      const cfField = el('div', { className: 'pf-field', hidden: entreprise.pays !== 'IT' });
      const cfInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.codiceFiscale || '' });
      cfField.append(el('label', { textContent: 'Codice fiscale' }), cfInput);
      const tvaInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.numeroTva || '' });
      const adrInput = el('input', { type: 'text', className: 'pf-inp', value: entreprise.adresseFacturation || '' });
      const emailFactInput = el('input', { type: 'email', className: 'pf-inp', value: entreprise.emailFacturation || '' });

      paysSel.addEventListener('change', () => {
        const it = paysSel.value === 'IT';
        siretLabel.textContent = it ? 'Partita IVA' : 'SIRET';
        cfField.hidden = !it;
      });

      getEntreprise().then((d) => {
        const e = d?.entreprise;
        if (!e || signal?.aborted) return;
        nomInput.value = e.nom || '';
        paysSel.value = e.pays || 'FR';
        langSel.value = e.langue || 'fr';
        fuseauInput.value = e.fuseau || 'Europe/Paris';
        raisonInput.value = e.raisonSociale || '';
        siretInput.value = e.siret || '';
        cfInput.value = e.codiceFiscale || '';
        tvaInput.value = e.numeroTva || '';
        adrInput.value = e.adresseFacturation || '';
        emailFactInput.value = e.emailFacturation || '';
        siretLabel.textContent = e.pays === 'IT' ? 'Partita IVA' : 'SIRET';
        cfField.hidden = e.pays !== 'IT';
      }).catch(() => {});

      const feedback = el('div', { className: 'pf-feedback', role: 'status' });
      const saveBtn = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Enregistrer' });

      const form = el('form', {
        className: 'pf-rg-card',
        onSubmit: async (event) => {
          event.preventDefault();
          feedback.textContent = '';
          feedback.className = 'pf-feedback';
          saveBtn.disabled = true;
          try {
            const data = await updateEntreprise({
              nom: nomInput.value.trim(),
              pays: paysSel.value,
              langue: langSel.value,
              fuseau: fuseauInput.value.trim() || 'Europe/Paris',
              raison_sociale: raisonInput.value.trim() || null,
              siret: siretInput.value.trim() || null,
              codice_fiscale: paysSel.value === 'IT' ? (cfInput.value.trim() || null) : null,
              numero_tva: tvaInput.value.trim() || null,
              adresse_facturation: adrInput.value.trim() || null,
              email_facturation: emailFactInput.value.trim() || null,
            });
            if (signal?.aborted || !feedback.isConnected) return;
            if (data?.entreprise) {
              Object.assign(entreprise, data.entreprise);
              onEntrepriseUpdated(data.entreprise);
              renderSidebar();
            }
            feedback.className = 'pf-feedback is-ok';
            feedback.textContent = 'Enregistré.';
          } catch (err) {
            if (signal?.aborted || !feedback.isConnected) return;
            feedback.className = 'pf-feedback is-err';
            feedback.textContent = err.message || 'Impossible d’enregistrer.';
          } finally {
            saveBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Nom affiché' }), nomInput]),
        el('div', { className: 'pf-f2' }, [
          el('div', { className: 'pf-field' }, [el('label', { textContent: 'Pays' }), paysSel]),
          el('div', { className: 'pf-field' }, [el('label', { textContent: 'Langue par défaut' }), langSel]),
        ]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Fuseau horaire' }), fuseauInput]),
        el('div', { className: 'pf-rg-sub', textContent: 'Facturation' }),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Raison sociale' }), raisonInput]),
        el('div', { className: 'pf-f2' }, [
          el('div', { className: 'pf-field' }, [siretLabel, siretInput]),
          el('div', { className: 'pf-field' }, [el('label', { textContent: 'N° de TVA intracommunautaire' }), tvaInput]),
        ]),
        cfField,
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Adresse' }), adrInput]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'E-mail pour les factures' }), emailFactInput]),
        el('div', { className: 'pf-form-actions' }, [saveBtn]),
        feedback,
        el('p', { className: 'pf-sa-small', textContent: 'Chaque utilisateur peut choisir sa propre langue dans son profil : Français ou Italiano.' }),
      ]);
      contentEl.appendChild(form);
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
  const { user, entreprise, onEntrepriseUpdated, onLogout, signal } = ctx;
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
            if (signal?.aborted || !feedback.isConnected) {
              return;
            }
            if (data?.entreprise) {
              Object.assign(entreprise, data.entreprise);
              onEntrepriseUpdated(data.entreprise);
            }
            feedback.className = 'pf-mfeedback is-ok';
            feedback.textContent = 'Enregistré.';
          } catch (err) {
            if (signal?.aborted || !feedback.isConnected) {
              return;
            }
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

    if (activeSection === 'utilisateurs' && isManager) {
      const listGroup = el('div', { className: 'pf-mgrp' });
      container.appendChild(el('div', {}, [
        el('div', { className: 'pf-mnav' }, [
          el('button', {
            type: 'button',
            className: 'pf-back',
            onClick: () => { activeSection = null; render(); },
          }, [iconChevronLeft(), 'Réglages']),
        ]),
        el('header', { className: 'pf-mh' }, [el('h2', { textContent: 'Utilisateurs' })]),
        listGroup,
      ]));
      listEquipe().then((data) => {
        if (signal?.aborted || !listGroup.isConnected) {
          return;
        }
        const users = (Array.isArray(data?.utilisateurs) ? data.utilisateurs : [])
          .filter((u) => u.role === 'gestionnaire');
        listGroup.textContent = '';
        users.forEach((m, idx) => {
          listGroup.appendChild(el('div', { className: 'pf-mrow' }, [
            el('span', { className: `pf-mav2 pf-av-${idx % 7}`, textContent: initiales(m.prenom, m.nom) }),
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: `${m.prenom} ${m.nom}` }),
              el('span', { className: 'pf-mrow-sub', textContent: m.email }),
            ]),
            el('span', { className: `pf-mst ${m.actif ? 'is-green' : 'is-grey'}`, textContent: m.actif ? 'Actif' : 'Désactivé' }),
          ]));
        });
      }).catch(() => {});
      return;
    }

    if (RUBRIQUES[activeSection] && isManager) {
      const host = el('div', { className: 'pf-rg is-mobile' });
      container.appendChild(el('div', {}, [
        el('div', { className: 'pf-mnav' }, [
          el('button', { type: 'button', className: 'pf-back', onClick: () => { activeSection = null; render(); } }, [iconChevronLeft(), 'Réglages']),
        ]),
        el('header', { className: 'pf-mh' }, [el('h2', { textContent: RUBRIQUES[activeSection][0] })]),
        host,
      ]));
      RUBRIQUES[activeSection][1](host, { signal, mobile: true });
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
        isManager
          ? el('button', {
            type: 'button',
            className: 'pf-mrow',
            onClick: () => { activeSection = 'utilisateurs'; render(); },
          }, [
            el('span', { className: 'pf-mic pf-sic-blue' }, [iconTeam()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Utilisateurs' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'rappels'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-red' }, [iconCalendar()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Rappels et notifications' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'types'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-indigo' }, [iconCalendar()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Types d’échéances' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'categories'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-green' }, [iconCoins()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Catégories de dépenses' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'lecture'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-amber' }, [iconInvoice()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Lecture des factures' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'sinistres_amendes'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-red' }, [iconAlert()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Amendes et sinistres' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'application'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-blue' }, [iconPhone()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Application conducteur' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        isManager
          ? el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'abonnement'; render(); } }, [
            el('span', { className: 'pf-mic pf-sic-indigo' }, [iconCoins()]),
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Abonnement' })]),
            el('span', {}, [iconChevronRight()]),
          ])
          : null,
        el('button', { type: 'button', className: 'pf-mrow', onClick: () => { activeSection = 'langue'; render(); } }, [
          el('span', { className: 'pf-mic pf-sic-blue' }, [iconBuilding()]),
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Langue' })]),
          el('span', {}, [iconChevronRight()]),
        ]),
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
