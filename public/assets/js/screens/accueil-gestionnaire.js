// Écrans P4 (desktop) et PM4 (mobile) : accueil gestionnaire de démarrage.
// Tant que les échéances ne sont pas en place (phase 3), reste sur P4/PM4 ;
// les étapes 1 et 2 passent à « fait » dès qu'un véhicule ou un conducteur existe.

import { listEquipe, listVehicules } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { el, formatLongDate, initiales } from '../format.js';
import { iconCheck } from '../icons.js';

function renderOnboardingDesktop(container, ctx, vehiculesCount, conducteursCount) {
  const { user, entreprise, openApp } = ctx;
  const hasVehicle = vehiculesCount >= 1;
  const hasDriver = conducteursCount >= 1;
  const vehicleLabel = vehiculesCount > 1 ? `${vehiculesCount} véhicules` : `${vehiculesCount} véhicule`;
  const driverLabel = conducteursCount > 1 ? `${conducteursCount} conducteurs` : `${conducteursCount} conducteur`;

  const step1Badge = hasVehicle
    ? el('div', { className: 'pf-sn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()])
    : el('div', { className: 'pf-sn is-on', textContent: '1' });

  const step1Action = hasVehicle
    ? el('span', { className: 'pf-stp-desc', textContent: vehicleLabel })
    : el('button', {
      type: 'button',
      className: 'pf-btn',
      textContent: '＋ Ajouter un véhicule',
      disabled: true,
    });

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
      className: 'pf-btn is-secondary',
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
      el('div', { className: 'pf-stp' }, [
        step1Badge,
        el('div', {}, [
          el('b', { textContent: 'Ajoutez votre premier véhicule' }),
          el('span', { className: 'pf-stp-desc', textContent: 'Plaque, modèle, kilométrage : une minute.' }),
        ]),
        step1Action,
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
      el('span', { textContent: `${vehicleLabel} · ${driverLabel}` }),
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
    Promise.all([
      listVehicules().catch(() => ({ compteurs: { tous: 0 } })),
      listEquipe().catch(() => ({ utilisateurs: [] })),
    ]).then(([vehData, eqData]) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const vehiculesCount = Number(vehData?.compteurs?.tous ?? (Array.isArray(vehData?.vehicules) ? vehData.vehicules.length : 0));
      const users = Array.isArray(eqData?.utilisateurs) ? eqData.utilisateurs : [];
      const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
      renderOnboardingDesktop(container, ctx, vehiculesCount, conducteursCount);
    });
  };

  renderOnboardingDesktop(container, ctx, 0, 0);
  refresh();

  const onChanged = () => {
    if (signal?.aborted || !container.isConnected || isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:vehicules-changed', onChanged, signal ? { signal } : undefined);
}

function renderOnboardingMobile(container, ctx, vehiculesCount, conducteursCount) {
  const { user, entreprise, navigate } = ctx;
  const hasVehicle = vehiculesCount >= 1;
  const hasDriver = conducteursCount >= 1;

  const step1Badge = hasVehicle
    ? el('span', { className: 'pf-msn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()])
    : el('span', { className: 'pf-msn is-on', textContent: '1' });

  const step1Action = hasVehicle
    ? null
    : el('button', { type: 'button', className: 'pf-mbtn', disabled: true, textContent: 'Ajouter un véhicule' });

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
      className: 'pf-mbtn is-secondary',
      textContent: 'Ajouter un conducteur',
      onClick: () => navigate('conducteurs', { openNewDriver: true }),
    });

  const step1BodyChildren = [
    el('b', { textContent: 'Ajoutez votre premier véhicule' }),
    el('span', { className: 'pf-mrow-sub', textContent: 'Plaque, modèle, kilométrage.' }),
  ];
  if (step1Action) {
    step1BodyChildren.push(step1Action);
  }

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
      el('span', { textContent: 'Rien n’est encore enregistré : commencez par un véhicule.' }),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'Pour démarrer' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mstp' }, [
        step1Badge,
        el('span', { className: 'pf-mrow-body' }, step1BodyChildren),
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
    Promise.all([
      listVehicules().catch(() => ({ compteurs: { tous: 0 } })),
      listEquipe().catch(() => ({ utilisateurs: [] })),
    ]).then(([vehData, eqData]) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const vehiculesCount = Number(vehData?.compteurs?.tous ?? (Array.isArray(vehData?.vehicules) ? vehData.vehicules.length : 0));
      const users = Array.isArray(eqData?.utilisateurs) ? eqData.utilisateurs : [];
      const conducteursCount = users.filter((u) => u.role === 'conducteur').length;
      renderOnboardingMobile(container, ctx, vehiculesCount, conducteursCount);
    });
  };

  renderOnboardingMobile(container, ctx, 0, 0);
  refresh();

  const onChanged = () => {
    if (signal?.aborted || !container.isConnected || !isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:vehicules-changed', onChanged, signal ? { signal } : undefined);
}
