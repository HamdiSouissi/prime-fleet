// Écrans 1 / P4 (desktop) et M1 / PM4 (mobile) : Accueil gestionnaire (normal et état vide).

import { listEquipe } from '../api.js';
import { el, formatLongDate, initiales, roleLabel } from '../format.js';
import { iconSettings, iconUsers } from '../icons.js';

function renderEmptyDesktop(container, ctx) {
  const { user, entreprise, openApp } = ctx;
  const root = el('div', {}, [
    el('div', { className: 'pf-home-hero' }, [
      el('div', { className: 'pf-big', textContent: `Bienvenue, ${user.prenom}` }),
      el('div', {
        className: 'pf-sub',
        textContent: `L’espace de ${entreprise.nom} est prêt. Trois gestes et plus aucune échéance ne vous échappe.`,
      }),
    ]),
    el('div', { className: 'pf-stps' }, [
      el('div', { className: 'pf-stp is-off' }, [
        el('div', { className: 'pf-sn', textContent: '1' }),
        el('div', {}, [
          el('b', { textContent: 'Ajoutez votre premier véhicule' }),
          el('span', { className: 'pf-stp-desc', textContent: 'Plaque, modèle, kilométrage : une minute.' }),
        ]),
        el('span', { className: 'pf-stp-desc', textContent: 'Disponible en phase 2' }),
      ]),
      el('div', { className: 'pf-stp' }, [
        el('div', { className: 'pf-sn is-on', textContent: '2' }),
        el('div', {}, [
          el('b', { textContent: 'Ajoutez vos conducteurs' }),
          el('span', { className: 'pf-stp-desc', textContent: 'Chacun reçoit un mot de passe temporaire pour se connecter.' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn',
          textContent: '＋ Ajouter un conducteur',
          onClick: () => openApp('conducteurs', { openNewDriver: true }),
        }),
      ]),
      el('div', { className: 'pf-stp is-off' }, [
        el('div', { className: 'pf-sn', textContent: '3' }),
        el('div', {}, [
          el('b', { textContent: 'Renseignez les échéances' }),
          el('span', { className: 'pf-stp-desc', textContent: 'Contrôle technique, assurance, entretien : les rappels partent tout seuls.' }),
        ]),
        el('span', { className: 'pf-stp-desc', textContent: 'Après le premier véhicule' }),
      ]),
    ]),
    el('div', { className: 'pf-wfoot' }, [
      el('span', { textContent: '0 véhicule · 0 conducteur' }),
      el('span', { className: 'pf-spacer' }),
      el('span', { textContent: 'Vous pouvez tout faire plus tard.' }),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilGestionnaireDesktop(container, ctx) {
  const { entreprise, openApp } = ctx;

  listEquipe().then((data) => {
    const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
    const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
    if (conducteursCount === 0) {
      renderEmptyDesktop(container, ctx);
      return;
    }

    const total = String(users.length);
    const actifs = String(users.filter((u) => u.actif).length);
    const gestionnaires = String(users.filter((u) => u.role === 'gestionnaire').length);

    const root = el('div', {}, [
      el('div', { className: 'pf-home-hero' }, [
        el('div', { className: 'pf-big', textContent: 'Aujourd’hui' }),
        el('div', { className: 'pf-sub', textContent: `${entreprise.nom} · ${formatLongDate()}` }),
      ]),
      el('div', { className: 'pf-kpis' }, [
        el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Comptes' }), el('b', { className: 'pf-tabular', textContent: total })]),
        el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Actifs' }), el('b', { className: 'pf-tabular', textContent: actifs })]),
        el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Conducteurs' }), el('b', { className: 'pf-tabular', textContent: String(conducteursCount) })]),
        el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Gestionnaires' }), el('b', { className: 'pf-tabular', textContent: gestionnaires })]),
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
  }).catch(() => {
    renderEmptyDesktop(container, ctx);
  });
}

function renderEmptyMobile(container, ctx) {
  const { user, entreprise, navigate } = ctx;
  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Bienvenue' }),
        el('span', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    el('div', { className: 'pf-mhero' }, [
      el('div', { className: 'pf-mbig' }, ['Trois gestes et vos échéances sont ', el('em', { textContent: 'suivies' })]),
      el('span', { textContent: 'Rien n’est encore enregistré : commencez par ajouter votre équipe.' }),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'Pour démarrer' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mstp' }, [
        el('span', { className: 'pf-msn', textContent: '1' }),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Ajoutez votre premier véhicule' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Plaque, modèle, kilométrage.' }),
        ]),
        el('button', { type: 'button', className: 'pf-mbtn is-secondary', disabled: true, textContent: 'Phase 2' }),
      ]),
      el('div', { className: 'pf-mstp' }, [
        el('span', { className: 'pf-msn is-on', textContent: '2' }),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Ajoutez vos conducteurs' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Mot de passe temporaire pour chacun.' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-mbtn',
          textContent: 'Ajouter',
          onClick: () => navigate('conducteurs', { openNewDriver: true }),
        }),
      ]),
      el('div', { className: 'pf-mstp' }, [
        el('span', { className: 'pf-msn', textContent: '3' }),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Renseignez les échéances' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Disponible après le premier véhicule.' }),
        ]),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilGestionnaireMobile(container, ctx) {
  const { user, entreprise, navigate } = ctx;

  listEquipe().then((data) => {
    const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
    const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
    if (conducteursCount === 0) {
      renderEmptyMobile(container, ctx);
      return;
    }

    const total = String(users.length);
    const actifs = String(users.filter((u) => u.actif).length);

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
        el('div', {}, [el('small', { textContent: 'Comptes' }), el('b', { textContent: total })]),
        el('div', {}, [el('small', { textContent: 'Actifs' }), el('b', { textContent: actifs })]),
        el('div', {}, [el('small', { textContent: 'Conducteurs' }), el('b', { textContent: String(conducteursCount) })]),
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
  }).catch(() => {
    renderEmptyMobile(container, ctx);
  });
}
