// Écrans P4 (desktop) et PM4 (mobile) : accueil gestionnaire de démarrage.
// En phase 1 (aucun véhicule), reste sur P4/PM4 ; l'étape 2 passe à « fait » dès qu'un conducteur existe.

import { listEquipe } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { el, formatLongDate, initiales } from '../format.js';
import { iconCheck } from '../icons.js';

function renderOnboardingDesktop(container, ctx, conducteursCount) {
  const { user, entreprise, openApp } = ctx;
  const hasDriver = conducteursCount >= 1;
  const driverLabel = conducteursCount > 1 ? `${conducteursCount} conducteurs` : `${conducteursCount} conducteur`;

  const step2Badge = hasDriver
    ? el('div', { className: 'pf-sn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()])
    : el('div', { className: 'pf-sn is-on', textContent: '2' });

  const step2Action = hasDriver
    ? el('button', {
      type: 'button',
      className: 'pf-btn is-secondary',
      textContent: 'Voir les conducteurs',
      onClick: () => openApp('conducteurs'),
    })
    : el('button', {
      type: 'button',
      className: 'pf-btn',
      textContent: '＋ Ajouter un conducteur',
      onClick: () => openApp('conducteurs', { openNewDriver: true }),
    });

  const root = el('div', { className: 'pf-onboarding' }, [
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
        el('button', {
          type: 'button',
          className: 'pf-btn',
          disabled: true,
          textContent: '＋ Ajouter un véhicule',
        }),
      ]),
      el('div', { className: 'pf-stp' }, [
        step2Badge,
        el('div', {}, [
          el('b', { textContent: 'Ajoutez vos conducteurs' }),
          el('span', { className: 'pf-stp-desc', textContent: 'Chacun reçoit un mot de passe temporaire pour se connecter.' }),
        ]),
        step2Action,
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
      el('span', { textContent: `0 véhicule · ${driverLabel}` }),
      el('span', { className: 'pf-spacer' }),
      el('span', { textContent: 'Vous pouvez tout faire plus tard.' }),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilGestionnaireDesktop(container, ctx) {
  const { signal } = ctx;
  const refresh = () => {
    if (signal?.aborted) {
      return;
    }
    listEquipe().then((data) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
      renderOnboardingDesktop(container, ctx, conducteursCount);
    }).catch(() => {});
  };

  renderOnboardingDesktop(container, ctx, 0);
  refresh();

  const onEquipeChanged = () => {
    if (signal?.aborted || !container.isConnected || isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onEquipeChanged, signal ? { signal } : undefined);
}

function renderOnboardingMobile(container, ctx, conducteursCount) {
  const { user, entreprise, navigate } = ctx;
  const hasDriver = conducteursCount >= 1;

  const step2Badge = hasDriver
    ? el('span', { className: 'pf-msn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()])
    : el('span', { className: 'pf-msn is-on', textContent: '2' });

  const step2Action = hasDriver
    ? el('button', {
      type: 'button',
      className: 'pf-mbtn is-secondary',
      textContent: 'Voir',
      onClick: () => navigate('conducteurs'),
    })
    : el('button', {
      type: 'button',
      className: 'pf-mbtn',
      textContent: 'Ajouter un conducteur',
      onClick: () => navigate('conducteurs', { openNewDriver: true }),
    });

  const root = el('div', { className: 'pf-onboarding' }, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Bienvenue' }),
        el('span', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    el('div', { className: 'pf-mhero' }, [
      el('div', { className: 'pf-mbig' }, ['Trois gestes et vos échéances sont ', el('em', { textContent: 'suivies' })]),
      el('span', { textContent: 'Rien n’est encore enregistré : commencez par un véhicule.' }),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'Pour démarrer' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mstp' }, [
        el('span', { className: 'pf-msn', textContent: '1' }),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Ajoutez votre premier véhicule' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Plaque, modèle, kilométrage.' }),
          el('button', { type: 'button', className: 'pf-mbtn', disabled: true, textContent: 'Ajouter un véhicule' }),
        ]),
      ]),
      el('div', { className: 'pf-mstp' }, [
        step2Badge,
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: 'Ajoutez vos conducteurs' }),
          el('span', { className: 'pf-mrow-sub', textContent: 'Mot de passe temporaire pour chacun.' }),
          step2Action,
        ]),
      ]),
      el('div', { className: 'pf-mstp is-off' }, [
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
  const { signal } = ctx;
  const refresh = () => {
    if (signal?.aborted) {
      return;
    }
    listEquipe().then((data) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const users = Array.isArray(data?.utilisateurs) ? data.utilisateurs : [];
      const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
      renderOnboardingMobile(container, ctx, conducteursCount);
    }).catch(() => {});
  };

  renderOnboardingMobile(container, ctx, 0);
  refresh();

  const onEquipeChanged = () => {
    if (signal?.aborted || !container.isConnected || !isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onEquipeChanged, signal ? { signal } : undefined);
}
