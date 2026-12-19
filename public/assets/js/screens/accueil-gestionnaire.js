// Écrans 1 (desktop) et M1 (mobile) : Accueil gestionnaire.
// Utilise uniquement les données disponibles en phase 1 (session + équipe).

import { listEquipe } from '../api.js';
import { el, formatLongDate, initiales, roleLabel } from '../format.js';
import { iconUsers, iconSettings } from '../icons.js';

export function renderAccueilGestionnaireDesktop(container, ctx) {
  const { entreprise, openApp } = ctx;

  const totalEl = el('b', { className: 'pf-tabular', textContent: '—' });
  const actifsEl = el('b', { className: 'pf-tabular', textContent: '—' });
  const conducteursEl = el('b', { className: 'pf-tabular', textContent: '—' });
  const gestionnairesEl = el('b', { className: 'pf-tabular', textContent: '—' });
  const subEl = el('div', { className: 'pf-sub', textContent: `${entreprise.nom} · ${formatLongDate()}` });

  const root = el('div', {}, [
    el('div', { className: 'pf-home-hero' }, [
      el('div', { className: 'pf-big', textContent: 'Aujourd’hui' }),
      subEl,
    ]),
    el('div', { className: 'pf-kpis' }, [
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Comptes' }), totalEl]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Actifs' }), actifsEl]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Conducteurs' }), conducteursEl]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Gestionnaires' }), gestionnairesEl]),
    ]),
    el('div', { className: 'pf-list' }, [
      el('div', { className: 'pf-grp-title', textContent: 'Équipe' }),
      el('div', { className: 'pf-row' }, [
        el('div', { className: 'pf-ty pf-icon-grad-drivers' }, [iconUsers()]),
        el('div', {}, [
          el('b', { textContent: 'Conducteurs' }),
          el('span', { className: 'pf-m', textContent: 'Comptes actifs et désactivés de l’entreprise' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn is-small',
          textContent: 'Ouvrir',
          onClick: () => openApp('conducteurs'),
        }),
      ]),
      el('div', { className: 'pf-row' }, [
        el('div', { className: 'pf-ty pf-icon-grad-settings' }, [iconSettings()]),
        el('div', {}, [
          el('b', { textContent: 'Réglages' }),
          el('span', { className: 'pf-m', textContent: 'Entreprise et sécurité du compte' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary is-small',
          textContent: 'Ouvrir',
          onClick: () => openApp('reglages'),
        }),
      ]),
    ]),
    el('div', { className: 'pf-wfoot' }, [
      el('span', { textContent: entreprise.nom }),
      el('span', { className: 'pf-spacer' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-secondary is-small',
        textContent: 'Voir les conducteurs',
        onClick: () => openApp('conducteurs'),
      }),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);

  listEquipe().then((data) => {
    const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
    totalEl.textContent = String(users.length);
    actifsEl.textContent = String(users.filter((u) => u.actif).length);
    conducteursEl.textContent = String(users.filter((u) => u.role === 'conducteur').length);
    gestionnairesEl.textContent = String(users.filter((u) => u.role === 'gestionnaire').length);
  }).catch(() => {
    totalEl.textContent = '0';
    actifsEl.textContent = '0';
    conducteursEl.textContent = '0';
    gestionnairesEl.textContent = '0';
  });
}

export function renderAccueilGestionnaireMobile(container, ctx) {
  const { user, entreprise, navigate } = ctx;
  const totalEl = el('b', { textContent: '—' });
  const actifsEl = el('b', { textContent: '—' });
  const conducteursEl = el('b', { textContent: '—' });

  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Aujourd’hui' }),
        el('span', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    el('div', { className: 'pf-mhero' }, [
      el('div', { className: 'pf-mbig', textContent: entreprise.nom }),
      el('span', { textContent: `${user.prenom} ${user.nom} · ${roleLabel(user.role)}` }),
    ]),
    el('div', { className: 'pf-mk3' }, [
      el('div', {}, [el('small', { textContent: 'Comptes' }), totalEl]),
      el('div', {}, [el('small', { textContent: 'Actifs' }), actifsEl]),
      el('div', {}, [el('small', { textContent: 'Conducteurs' }), conducteursEl]),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'Équipe' }),
    el('div', { className: 'pf-mgrp' }, [
      el('button', {
        type: 'button',
        className: 'pf-mrow',
        onClick: () => navigate('conducteurs'),
      }, [
        el('span', { className: 'pf-mic pf-icon-grad-drivers' }, [iconUsers()]),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Conducteurs' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Liste et statuts des comptes' }),
        ]),
      ]),
      el('button', {
        type: 'button',
        className: 'pf-mrow',
        onClick: () => navigate('reglages'),
      }, [
        el('span', { className: 'pf-mic pf-icon-grad-settings' }, [iconSettings()]),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Réglages' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Entreprise et sécurité' }),
        ]),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);

  listEquipe().then((data) => {
    const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
    totalEl.textContent = String(users.length);
    actifsEl.textContent = String(users.filter((u) => u.actif).length);
    conducteursEl.textContent = String(users.filter((u) => u.role === 'conducteur').length);
  }).catch(() => {
    totalEl.textContent = '0';
    actifsEl.textContent = '0';
    conducteursEl.textContent = '0';
  });
}
