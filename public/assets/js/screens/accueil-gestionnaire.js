// Écrans P4 / Q15 (desktop) et PM4 / QM14 (mobile) : accueil gestionnaire.
// P4/PM4 : démarrage. Q15/QM14 : dès qu'au moins 1 véhicule et 1 conducteur existent.

import { getAbonnement, listActivite, listEcheances, listEquipe, listVehicules } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { el, formatLongDate, initiales, shortDriverName } from '../format.js';
import { iconCheck } from '../icons.js';
import { ajusterBarreAccueil, calculerAccueil, renderHomeEcheancesDesktop, renderHomeEcheancesMobile } from './accueil-echeances.js';

function byOldestCreated(a, b) {
  const ta = String(a?.creeLe || '');
  const tb = String(b?.creeLe || '');
  return ta.localeCompare(tb);
}

function renderOnboardingDesktop(container, ctx, vehicules, users) {
  const { user, entreprise, openApp } = ctx;
  const sortedVehicules = [...vehicules].sort(byOldestCreated);
  const conducteurs = users.filter((u) => u.role === 'conducteur').sort(byOldestCreated);
  const vehiculesCount = sortedVehicules.length;
  const conducteursCount = conducteurs.length;
  const hasVehicle = vehiculesCount >= 1;
  const hasDriver = conducteursCount >= 1;
  const bothDone = hasVehicle && hasDriver;
  const vehicleLabel = vehiculesCount > 1 ? `${vehiculesCount} véhicules` : `${vehiculesCount} véhicule`;
  const driverLabel = conducteursCount > 1 ? `${conducteursCount} conducteurs` : `${conducteursCount} conducteur`;

  const step1 = hasVehicle
    ? el('div', { className: 'pf-stp is-done' }, [
      el('div', { className: 'pf-sn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()]),
      el('div', {}, [
        el('b', { textContent: 'Premier véhicule ajouté' }),
        el('span', { className: 'pf-stp-desc', textContent: `${sortedVehicules[0].marque} ${sortedVehicules[0].modele} · ${sortedVehicules[0].plaque}` }),
      ]),
      el('button', { type: 'button', className: 'pf-alink', textContent: 'Voir les véhicules', onClick: () => openApp('vehicules') }),
    ])
    : el('div', { className: 'pf-stp' }, [
      el('div', { className: 'pf-sn is-on', textContent: '1' }),
      el('div', {}, [
        el('b', { textContent: 'Ajoutez votre premier véhicule' }),
        el('span', { className: 'pf-stp-desc', textContent: 'Plaque, modèle, kilométrage : une minute.' }),
      ]),
      el('button', {
        type: 'button',
        className: 'pf-btn',
        textContent: '＋ Ajouter un véhicule',
        onClick: () => openApp('vehicules', { openNewVehicle: true }),
      }),
    ]);

  const step2 = hasDriver
    ? el('div', { className: 'pf-stp is-done' }, [
      el('div', { className: 'pf-sn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()]),
      el('div', {}, [
        el('b', { textContent: 'Premier conducteur ajouté' }),
        el('span', { className: 'pf-stp-desc', textContent: `${shortDriverName(conducteurs[0].prenom, conducteurs[0].nom)} · mot de passe temporaire remis` }),
      ]),
      el('button', { type: 'button', className: 'pf-alink', textContent: 'Voir les conducteurs', onClick: () => openApp('conducteurs') }),
    ])
    : el('div', { className: 'pf-stp' }, [
      el('div', { className: 'pf-sn is-on', textContent: '2' }),
      el('div', {}, [
        el('b', { textContent: 'Ajoutez vos conducteurs' }),
        el('span', { className: 'pf-stp-desc', textContent: 'Chacun reçoit un mot de passe temporaire pour se connecter.' }),
      ]),
      el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        textContent: '＋ Ajouter un conducteur',
        onClick: () => openApp('conducteurs', { openNewDriver: true }),
      }),
    ]);

  const step3 = bothDone || hasVehicle
    ? el('div', { className: 'pf-stp' }, [
      el('div', { className: 'pf-sn is-on', textContent: '3' }),
      el('div', {}, [
        el('b', { textContent: 'Renseignez les échéances' }),
        el('span', { className: 'pf-stp-desc', textContent: 'Contrôle technique, assurance, entretien : les rappels partent tout seuls.' }),
      ]),
      el('button', {
        type: 'button',
        className: bothDone ? 'pf-btn' : 'pf-btn is-secondary',
        textContent: '＋ Ajouter une échéance',
        onClick: () => openApp('echeances', { openNewEcheance: true }),
      }),
    ])
    : el('div', { className: 'pf-stp is-off' }, [
      el('div', { className: 'pf-sn', textContent: '3' }),
      el('div', {}, [
        el('b', { textContent: 'Renseignez les échéances' }),
        el('span', { className: 'pf-stp-desc', textContent: 'Contrôle technique, assurance, entretien : les rappels partent tout seuls.' }),
      ]),
      el('span', { className: 'pf-stp-desc', textContent: 'Après le premier véhicule' }),
    ]);

  const footerRight = bothDone
    ? el('button', {
      type: 'button',
      className: 'pf-btn',
      textContent: '＋ Ajouter un véhicule',
      onClick: () => openApp('vehicules', { openNewVehicle: true }),
    })
    : el('span', { textContent: 'Vous pouvez tout faire plus tard.' });

  const root = el('div', { className: 'pf-onboarding' }, [
    el('div', { className: 'pf-home-hero' }, [
      el('div', { className: 'pf-big', textContent: bothDone ? 'Votre flotte prend forme' : `Bienvenue, ${user.prenom}` }),
      el('div', {
        className: 'pf-sub',
        textContent: bothDone
          ? 'Il ne manque plus que les échéances pour que rien ne vous échappe.'
          : `L’espace de ${entreprise.nom} est prêt. Trois gestes et plus aucune échéance ne vous échappe.`,
      }),
    ]),
    el('div', { className: 'pf-stps' }, [step1, step2, step3]),
    el('div', { className: 'pf-wfoot' }, [
      el('span', { textContent: `${vehicleLabel} · ${driverLabel}` }),
      el('span', { className: 'pf-spacer' }),
      footerRight,
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
  ajusterBarreAccueil(container, { avecEcheances: false, openApp });
}

export function renderAccueilGestionnaireDesktop(container, ctx) {
  const { signal } = ctx;
  const refresh = () => {
    if (signal?.aborted) {
      return;
    }
    Promise.all([
      listVehicules().catch(() => ({ vehicules: [] })),
      listEquipe().catch(() => ({ utilisateurs: [] })),
      listEcheances().catch(() => ({ echeances: [] })),
      listActivite().catch(() => null),
    ]).then(([vehData, eqData, ecData, actData]) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const vehicules = Array.isArray(vehData?.vehicules) ? vehData.vehicules : [];
      const users = Array.isArray(eqData?.utilisateurs) ? eqData.utilisateurs : [];
      const echeances = Array.isArray(ecData?.echeances) ? ecData.echeances : [];
      const aEcheances = echeances.length > 0 && vehicules.length > 0 && users.some((u) => u.role === 'conducteur');
      const aDeLActivite = Boolean(actData?.aDeLActivite);
      const aFlotteOuEquipe = vehicules.length > 0 || users.some((u) => u.role === 'conducteur');
      if (aEcheances || aDeLActivite || aFlotteOuEquipe) {
        renderHomeEcheancesDesktop(container, ctx, calculerAccueil(echeances, vehicules, users), ecData, {
          actData,
          vueInitiale: (!aEcheances && aDeLActivite) ? 'activite' : 'echeances',
        });
        return;
      }
      renderOnboardingDesktop(container, ctx, vehicules, users);
    });
  };

  renderOnboardingDesktop(container, ctx, [], []);
  refresh();

  const onChanged = () => {
    if (signal?.aborted || !container.isConnected || isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:vehicules-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:echeances-changed', onChanged, signal ? { signal } : undefined);
}

function renderOnboardingMobile(container, ctx, vehicules, users) {
  const { user, entreprise, navigate } = ctx;
  const sortedVehicules = [...vehicules].sort(byOldestCreated);
  const conducteurs = users.filter((u) => u.role === 'conducteur').sort(byOldestCreated);
  const hasVehicle = sortedVehicules.length >= 1;
  const hasDriver = conducteurs.length >= 1;
  const bothDone = hasVehicle && hasDriver;
  const vLabel = sortedVehicules.length > 1 ? `${sortedVehicules.length} véhicules` : `${sortedVehicules.length} véhicule`;
  const cLabel = conducteurs.length > 1 ? `${conducteurs.length} conducteurs` : `${conducteurs.length} conducteur`;

  const step1Body = hasVehicle
    ? el('span', { className: 'pf-mrow-body' }, [
      el('b', { textContent: 'Premier véhicule ajouté' }),
      el('span', { className: 'pf-mrow-sub', textContent: `${sortedVehicules[0].marque} ${sortedVehicules[0].modele} · ${sortedVehicules[0].plaque}` }),
    ])
    : el('span', { className: 'pf-mrow-body' }, [
      el('b', { textContent: 'Ajoutez votre premier véhicule' }),
      el('span', { className: 'pf-mrow-sub', textContent: 'Plaque, modèle, kilométrage.' }),
      el('button', { type: 'button', className: 'pf-mbtn', textContent: 'Ajouter un véhicule', onClick: () => navigate('vehicules', { openNewVehicle: true }) }),
    ]);

  const step2Body = hasDriver
    ? el('span', { className: 'pf-mrow-body' }, [
      el('b', { textContent: 'Premier conducteur ajouté' }),
      el('span', { className: 'pf-mrow-sub', textContent: shortDriverName(conducteurs[0].prenom, conducteurs[0].nom) }),
    ])
    : el('span', { className: 'pf-mrow-body' }, [
      el('b', { textContent: 'Ajoutez vos conducteurs' }),
      el('span', { className: 'pf-mrow-sub', textContent: 'Mot de passe temporaire pour chacun.' }),
      el('button', { type: 'button', className: 'pf-mbtn is-secondary', textContent: 'Ajouter un conducteur', onClick: () => navigate('conducteurs', { openNewDriver: true }) }),
    ]);

  const heroTitle = bothDone
    ? ['Votre flotte prend ', el('em', { textContent: 'forme' })]
    : ['Trois gestes et vos échéances sont ', el('em', { textContent: 'suivies' })];
  const heroSub = bothDone
    ? `${vLabel} et ${cLabel}. Il ne manque plus que les échéances.`
    : 'Rien n’est encore enregistré : commencez par un véhicule.';

  const bandeauAboMobile = el('div');
  getAbonnement().then((aboRes) => {
    if (ctx.signal?.aborted || !bandeauAboMobile.isConnected) return;
    const abo = aboRes?.abonnement;
    if (!abo || (abo.statut !== 'essai' && abo.statut !== 'impaye')) return;
    const estImpaye = abo.statut === 'impaye';
    bandeauAboMobile.replaceChildren(el('div', { className: `pf-mban${estImpaye ? ' is-danger' : ''}` }, [
      el('div', {}, [
        el('b', { textContent: estImpaye ? 'Paiement refusé' : `Essai · ${abo.joursEssaiRestants ?? 0} jours restants` }),
        estImpaye ? 'À régulariser sous 7 jours' : 'Choisissez votre forfait',
      ]),
      el('button', {
        type: 'button',
        className: 'pf-mbtn',
        textContent: estImpaye ? 'Régler' : 'Choisir',
        onClick: () => navigate('reglages', { section: 'abonnement' }),
      }),
    ]));
  }).catch(() => {});

  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Bienvenue' }),
        el('span', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    bandeauAboMobile,
    el('div', { className: 'pf-mhero' }, [
      el('div', { className: 'pf-mbig' }, heroTitle),
      el('span', { textContent: heroSub }),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'Pour démarrer' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mstp' }, [
        hasVehicle ? el('span', { className: 'pf-msn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()]) : el('span', { className: 'pf-msn is-on', textContent: '1' }),
        step1Body,
      ]),
      el('div', { className: 'pf-mstp' }, [
        hasDriver ? el('span', { className: 'pf-msn is-done', 'aria-label': 'Étape terminée' }, [iconCheck()]) : el('span', { className: 'pf-msn is-on', textContent: '2' }),
        step2Body,
      ]),
      hasVehicle
        ? el('div', { className: 'pf-mstp' }, [
          el('span', { className: 'pf-msn is-on', textContent: '3' }),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: 'Renseignez les échéances' }),
            el('span', { className: 'pf-mrow-sub', textContent: 'Contrôle technique, assurance, entretien.' }),
            el('button', { type: 'button', className: 'pf-mbtn', textContent: 'Ajouter une échéance', onClick: () => navigate('echeances', { openNewEcheance: true }) }),
          ]),
        ])
        : el('div', { className: 'pf-mstp is-off' }, [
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
      listVehicules().catch(() => ({ vehicules: [] })),
      listEquipe().catch(() => ({ utilisateurs: [] })),
      listEcheances().catch(() => ({ echeances: [] })),
      listActivite().catch(() => null),
    ]).then(([vehData, eqData, ecData, actData]) => {
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      const vehicules = Array.isArray(vehData?.vehicules) ? vehData.vehicules : [];
      const users = Array.isArray(eqData?.utilisateurs) ? eqData.utilisateurs : [];
      const echeances = Array.isArray(ecData?.echeances) ? ecData.echeances : [];
      const aEcheances = echeances.length > 0 && vehicules.length > 0 && users.some((u) => u.role === 'conducteur');
      const aDeLActivite = Boolean(actData?.aDeLActivite);
      const aFlotteOuEquipe = vehicules.length > 0 || users.some((u) => u.role === 'conducteur');
      if (aEcheances || aDeLActivite || aFlotteOuEquipe) {
        renderHomeEcheancesMobile(container, ctx, calculerAccueil(echeances, vehicules, users), ecData, { actData });
        return;
      }
      renderOnboardingMobile(container, ctx, vehicules, users);
    });
  };

  renderOnboardingMobile(container, ctx, [], []);
  refresh();

  const onChanged = () => {
    if (signal?.aborted || !container.isConnected || !isMobileViewport()) {
      return;
    }
    refresh();
  };
  window.addEventListener('pf:equipe-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:vehicules-changed', onChanged, signal ? { signal } : undefined);
  window.addEventListener('pf:echeances-changed', onChanged, signal ? { signal } : undefined);
}
