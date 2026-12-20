// Écrans D1 (bureau) et M1 (mobile) de la phase 3 : accueil du gestionnaire avec les échéances.
// Affiché dès qu'au moins un véhicule, un conducteur et une échéance existent ; sinon l'accueil de démarrage reste.

import { completerAccueilCouts } from './accueil-couts.js';
import { completerAccueilCoutsMobile } from './couts-mobile.js';
import { getAbonnement, getRappels, listActivite } from '../api.js';
import {
  openAnomalieGestionnaireSheet,
  renderActiviteMobile,
  renderNotificationsPanel,
  renderVueActiviteDesktop,
  renderWidgetKmMois,
} from './activite-gestionnaire.js';
import {
  categorieInfo, jourCourt, heureCourte, nomCible, paliersTexte, statutChip, titreEcheance,
} from '../echeances-ui.js';
import { el, formatLongDate, initiales, formatNumber } from '../format.js';
import { iconPlus } from '../icons.js';

const ICONES = {
  controle_technique: '<path d="M9 11l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="4"/>',
  assurance: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  entretien: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  pneus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  permis: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M14 11h4M14 14h3"/>',
  equipements: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8"/>',
};

function iconeCategorie(code) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  // Contenu statique défini ci-dessus (aucune donnée externe).
  const gabarit = document.createElement('template');
  gabarit.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${ICONES[code] ?? ICONES.equipements}</svg>`;
  svg.append(...gabarit.content.firstChild.childNodes);
  return svg;
}

/** Barre de titre de la fenêtre d'accueil : « Aujourd'hui », segment « Échéances | Activité » et bouton « + Échéance ». */
export function ajusterBarreAccueil(container, { avecEcheances, openApp, vueActive = 'echeances', onSwitchVue = null }) {
  const barre = container.closest('.pf-window')?.querySelector('.pf-wbar');
  if (!barre) {
    return;
  }
  const titre = barre.querySelector('h3');
  if (titre) {
    titre.textContent = avecEcheances ? "Aujourd'hui" : 'Prime Fleet';
  }
  barre.querySelector('.pf-ah-new')?.remove();
  barre.querySelector('.pf-ah-seg')?.remove();
  if (avecEcheances) {
    if (typeof onSwitchVue === 'function') {
      const seg = el('div', { className: 'pf-seg pf-ah-seg' }, [
        el('button', {
          type: 'button',
          className: `pf-seg-item${vueActive === 'echeances' ? ' is-on' : ''}`,
          textContent: 'Échéances',
          onClick: () => onSwitchVue('echeances'),
        }),
        el('button', {
          type: 'button',
          className: `pf-seg-item${vueActive === 'activite' ? ' is-on' : ''}`,
          textContent: 'Activité',
          onClick: () => onSwitchVue('activite'),
        }),
      ]);
      barre.appendChild(seg);
    }
    barre.appendChild(el('button', {
      type: 'button', className: 'pf-ah-new', onClick: () => openApp('echeances', { openNewEcheance: true }),
    }, [iconPlus(), ' Échéance']));
  }
}

export function tuileCategorie(code) {
  const cat = categorieInfo(code);
  return el('span', { className: `pf-ah-ty pf-ec-bg-${cat.css}` }, [iconeCategorie(cat.code)]);
}

/** Échéances à traiter cette semaine : en retard ou à faire sous 7 jours, sans rendez-vous déjà pris. */
function aTraiter(e) {
  return e.statut === 'a_faire' && (e.urgence === 'retard' || (e.mode === 'date' && e.jours !== null && e.jours <= 7));
}

export function calculerAccueil(echeances, vehicules, users) {
  const ouvertes = echeances.filter((e) => e.statut !== 'fait');
  const urgentes = ouvertes.filter(aTraiter);
  const idsUrgentes = new Set(urgentes.map((e) => e.id));
  const moisCourant = ouvertes
    .filter((e) => !idsUrgentes.has(e.id) && (e.statut === 'rdv_pris' || e.urgence === 'bientot'))
    .sort((a, b) => (a.jours ?? 9999) - (b.jours ?? 9999));
  const rdv = ouvertes
    .filter((e) => e.statut === 'rdv_pris' && e.rdv)
    .sort((a, b) => String(a.rdv.le).localeCompare(String(b.rdv.le)));
  return {
    urgentes: urgentes.sort((a, b) => (a.jours ?? -9999) - (b.jours ?? -9999)),
    moisCourant,
    rdv,
    ouvertes,
    vehiculesSuivis: vehicules.filter((v) => !v.archiveLe).length,
    conducteursSuivis: users.filter((u) => u.role === 'conducteur' && u.actif !== false).length,
    enAtelier: vehicules.filter((v) => v.statut === 'en_atelier').length,
    sansConducteur: vehicules.filter((v) => !v.archiveLe && !v.conducteur).length,
  };
}

/** Action proposée sur la ligne : { libelle, action, primaire }. */
function actionLigne(e) {
  if (e.statut === 'rdv_pris') {
    return { libelle: 'Marquer fait', action: 'fait', primaire: false };
  }
  if (e.cibleType === 'conducteur' && e.conducteur) {
    return { libelle: `Prévenir ${e.conducteur.prenom}`, action: 'rdv', primaire: false };
  }
  if (e.urgence === 'retard') {
    return { libelle: 'Prendre RDV', action: 'rdv', primaire: true };
  }
  if (e.mode === 'km') {
    return { libelle: 'Planifier', action: 'rdv', primaire: false };
  }
  if (e.jours !== null && e.jours <= 7) {
    return { libelle: 'Marquer fait', action: 'fait', primaire: false };
  }
  return { libelle: 'Planifier', action: 'rdv', primaire: false };
}

function dateRdv(e) {
  const iso = String(e.rdv.le).slice(0, 10);
  return `${jourCourt(iso).toLowerCase()} à ${heureCourte(e.rdv.le)}`;
}

function sousTitre(e) {
  if (e.statut === 'rdv_pris' && e.rdv) {
    return `${e.vehicule?.plaque ?? ''} · rendez-vous ${dateRdv(e)}`.replace(/^ · /, '');
  }
  if (e.cibleType === 'conducteur') {
    return e.type.nom;
  }
  if (e.mode === 'km' && e.kmEcheance !== null && e.vehicule) {
    return `${e.vehicule.plaque} · à ${formatNumber(e.kmEcheance)} km, compteur ${formatNumber(e.vehicule.kilometrage)} km`;
  }
  return e.vehicule?.plaque ?? '';
}

function statutTexte(e) {
  const chip = statutChip(e);
  return chip.tone === 'blue' ? { ...chip, text: 'RDV pris' } : chip;
}

// ================================================================= BUREAU

function ligneBureau(e, onAction) {
  const act = actionLigne(e);
  return el('div', { className: 'pf-ah-row' }, [
    tuileCategorie(e.type.categorie),
    el('div', { className: 'pf-ah-main' }, [
      el('b', { textContent: `${titreEcheance(e)} · ${nomCible(e)}` }),
      el('span', { textContent: sousTitre(e) }),
    ]),
    el('span', { className: `pf-ah-due is-${statutTexte(e).tone}`, textContent: statutTexte(e).text }),
    el('button', {
      type: 'button',
      className: `pf-ah-btn${act.primaire ? ' is-primary' : ''}`,
      textContent: act.libelle,
      onClick: () => onAction(e, act.action),
    }),
  ]);
}

function widgets(donnees) {
  const total = donnees.vehiculesSuivis;
  const enAtelier = donnees.enAtelier;
  const libres = donnees.sansConducteur;
  const enService = Math.max(total - enAtelier, 0);
  const anneau = el('div', { className: 'pf-ah-ring', role: 'img', 'aria-label': `${total} véhicules` }, [
    el('b', { textContent: String(total) }),
    el('span', { textContent: total > 1 ? 'véhicules' : 'véhicule' }),
  ]);
  anneau.style.setProperty('--pf-ah-service', `${total ? Math.round((enService / total) * 100) : 0}%`);
  const flotte = el('section', { className: 'pf-ah-widget pf-ah-wflotte', 'aria-label': 'Flotte' }, [
    el('h3', { textContent: 'Flotte' }),
    anneau,
    el('p', { textContent: `${enService} en service · ${enAtelier} en atelier · ${libres} libre${libres > 1 ? 's' : ''}` }),
  ]);
  const rdv = donnees.rdv.length > 0 ? el('section', { className: 'pf-ah-widget pf-ah-wrdv', 'aria-label': 'Rendez-vous pris' }, [
    el('h3', { textContent: 'Rendez-vous pris' }),
    ...donnees.rdv.slice(0, 3).map((e) => el('div', { className: 'pf-ah-rdv' }, [
      el('span', { className: 'pf-ah-rdv-dot' }),
      el('div', {}, [
        el('b', { textContent: `${titreEcheance(e)} · ${nomCible(e)}` }),
        el('span', { textContent: `${dateRdv(e).replace(/^./, (c) => c.toUpperCase())}${e.rdv.lieu ? ` · ${e.rdv.lieu}` : ''}` }),
      ]),
    ])),
  ]) : null;
  return rdv ? [flotte, rdv] : [flotte];
}

export function renderHomeEcheancesDesktop(container, ctx, donnees, reponse, options = {}) {
  const { openApp } = ctx;
  const { actData: actDataInitiale = null, vueInitiale = 'echeances' } = options;
  const aAgir = (e, action) => openApp('echeances', { selectEcheance: { id: e.id, action } });
  const n = donnees.urgentes.length;
  const compteurs = reponse?.compteurs ?? {};
  const titre = el('div', { className: 'pf-big' }, n > 0
    ? [el('em', { textContent: `${n} échéance${n > 1 ? 's' : ''}` }), ` à traiter cette semaine`]
    : [el('em', { className: 'is-ok', textContent: 'Aucune échéance' }), ' à traiter cette semaine']);
  const suivis = `${donnees.vehiculesSuivis} véhicule${donnees.vehiculesSuivis > 1 ? 's' : ''} et ${donnees.conducteursSuivis} conducteur${donnees.conducteursSuivis > 1 ? 's' : ''} suivis.`;
  const rappelsEl = el('span', { textContent: 'Rappels envoyés par e-mail avant chaque échéance' });

  const groupe = (titreGroupe, liste) => (liste.length === 0 ? [] : [
    el('div', { className: 'pf-grp-title', textContent: titreGroupe }),
    ...liste.map((e) => ligneBureau(e, aAgir)),
  ]);
  const moisListe = donnees.moisCourant.slice(0, Math.max(6 - donnees.urgentes.slice(0, 3).length, 3));

  const subDesktop = el('div', {
    className: 'pf-sub',
    textContent: `${suivis} ${n === 0 ? 'Tout est à jour.' : 'Tout le reste est à jour.'}`,
  });

  const fenetre = el('div', { className: 'pf-ah' }, [
    el('div', { className: 'pf-home-hero' }, [
      titre,
      subDesktop,
    ]),
    el('div', { className: 'pf-kpis' }, [
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'En retard' }), el('b', { className: 'is-red', textContent: String(compteurs.retard ?? 0) })]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Sous 30 jours' }), el('b', { className: 'is-amber', textContent: String(compteurs.bientot ?? 0) })]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Véhicules en atelier' }), el('b', { textContent: String(compteurs.enAtelier ?? donnees.enAtelier) })]),
      el('div', { className: 'pf-kpi' }, [el('small', { textContent: 'Faites ce mois' }), el('b', { textContent: String(compteurs.faitesMois ?? 0) })]),
    ]),
    el('div', { className: 'pf-list' }, [
      ...groupe('Urgent', donnees.urgentes.slice(0, 3)),
      ...groupe('Ce mois-ci', moisListe),
    ]),
    el('div', { className: 'pf-wfoot' }, [
      rappelsEl,
      el('span', { className: 'pf-spacer' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        textContent: donnees.ouvertes.length > 0 ? `Voir les ${donnees.ouvertes.length} échéances` : 'Voir les échéances',
        onClick: () => openApp('echeances'),
      }),
    ]),
  ]);

  getRappels().then((r) => {
    const p = r?.reglages?.paliers ?? [];
    if (p.length && rappelsEl.isConnected) {
      rappelsEl.textContent = `Rappels envoyés par e-mail ${paliersTexte(p)} avant chaque échéance`;
    }
  }).catch(() => {});

  const monterActivite = (donneesPrechargees = null) => {
    const hostAct = el('div', { className: 'pf-ah' }, [el('p', { className: 'pf-mut2', textContent: 'Chargement de l’activité…' })]);
    container.replaceChildren(hostAct);
    ajusterBarreAccueil(container, { avecEcheances: true, openApp, vueActive: 'activite', onSwitchVue: basculerVue });
    const afficher = (actData) => {
      if (ctx.signal?.aborted || !hostAct.isConnected) return;
      renderVueActiviteDesktop(hostAct, {
        data: actData,
        onRefresh: () => monterActivite(null),
        onOpenCouts: () => openApp('couts'),
        onOpenVehicule: () => openApp('vehicules'),
        onOpenEcheance: () => openApp('echeances', { openNewEcheance: true }),
      });
    };
    if (donneesPrechargees) {
      afficher(donneesPrechargees);
      return;
    }
    listActivite().then(afficher).catch(() => {
      hostAct.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger l’activité.' }));
    });
  };

  const basculerVue = (vue) => {
    if (vue === 'activite') {
      monterActivite(null);
    } else {
      container.replaceChildren(fenetre);
      ajusterBarreAccueil(container, { avecEcheances: true, openApp, vueActive: 'echeances', onSwitchVue: basculerVue });
    }
  };

  if (vueInitiale === 'activite') {
    monterActivite(actDataInitiale);
  } else {
    container.textContent = '';
    container.appendChild(fenetre);
    ajusterBarreAccueil(container, { avecEcheances: true, openApp, vueActive: 'echeances', onSwitchVue: basculerVue });
  }

  // Widgets posés sur le bureau, à droite de la fenêtre (retirés avec elle).
  const scene = container.closest('.pf-stage');
  scene?.querySelectorAll('.pf-ah-widget, .pf-c5-notifs-wrap').forEach((w) => w.remove());
  if (scene) {
    const lot = widgets(donnees);
    const widgetKm = el('section', { className: 'pf-ah-widget pf-ah-wkm', 'aria-label': 'Ce mois · kilomètres', hidden: true });
    const notifsWrap = el('div', { className: 'pf-c5-notifs pf-c5-notifs-wrap' });
    lot.push(widgetKm, notifsWrap);
    scene.append(...lot);

    const appliquerActWidgets = (actData) => {
      if (!actData || ctx.signal?.aborted || !widgetKm.isConnected) return;
      if (n === 0) {
        const nbCritiques = (actData.aTraiter?.anomalies || []).filter((a) => a.gravite === 'non').length;
        if (nbCritiques > 0) {
          subDesktop.textContent = `${suivis} ${nbCritiques} anomalie${nbCritiques > 1 ? 's' : ''} « Ne roule pas » à traiter.`;
        }
      }
      renderWidgetKmMois(widgetKm, actData.ceMoisKm);
      renderNotificationsPanel(notifsWrap, actData.notifications, {
        onOpenAnomalie: (id) => openAnomalieGestionnaireSheet(id, { onChanged: () => basculerVue('activite') }),
        onOpenCouts: () => openApp('couts'),
        onOpenVehicule: () => openApp('vehicules'),
        onOpenSinistres: () => openApp('sinistres'),
      });
      // Carte de notification « Essai gratuit » / « Paiement refusé » à droite (C2).
      getAbonnement().then((aboRes) => {
        if (ctx.signal?.aborted || !notifsWrap.isConnected) return;
        const abo = aboRes?.abonnement;
        if (!abo || (abo.statut !== 'essai' && abo.statut !== 'impaye')) return;
        const estImpaye = abo.statut === 'impaye';
        const carteEssai = el('button', {
          type: 'button',
          className: 'pf-c5-nf',
          onClick: () => openApp('reglages', { section: 'abonnement' }),
        }, [
          el('div', { className: 'pf-c5-nf-h' }, [el('span', { textContent: estImpaye ? 'Paiement refusé' : 'Essai gratuit' })]),
          el('b', { textContent: estImpaye ? 'Prélèvement refusé' : `Plus que ${abo.joursEssaiRestants ?? 0} jours d’essai` }),
          el('span', { textContent: estImpaye ? 'Mettez à jour votre moyen de paiement.' : 'Choisissez votre forfait pour continuer sans coupure.' }),
          el('span', { className: `pf-c5-nf-ia${estImpaye ? ' is-r' : ''}`, textContent: estImpaye ? 'Régler' : 'Choisir un forfait' }),
        ]);
        notifsWrap.prepend(carteEssai);
      }).catch(() => {});
    };
    if (actDataInitiale) {
      appliquerActWidgets(actDataInitiale);
    } else {
      listActivite().then(appliquerActWidgets).catch(() => {});
    }

    const nettoyer = () => lot.forEach((w) => w.remove());
    ctx.signal?.addEventListener('abort', nettoyer, { once: true });
    new MutationObserver((_, obs) => {
      if (!container.isConnected) {
        nettoyer();
        obs.disconnect();
      }
    }).observe(scene, { childList: true, subtree: true });
  }
  completerAccueilCouts(container, scene, ctx);
}

// ================================================================= MOBILE

function ligneMobile(e, onAction) {
  const act = actionLigne(e);
  const mobileSub = e.statut === 'rdv_pris' && e.rdv
    ? `${e.cibleType === 'vehicule' ? nomCible(e) : nomCible(e)} · ${dateRdv(e)}`
    : `${nomCible(e)} · ${statutTexte(e).text.replace(/^Dép/, 'dép').replace(/^Dans/, 'dans')}`;
  return el('div', { className: 'pf-mrow pf-ah-mrow' }, [
    tuileCategorie(e.type.categorie),
    el('span', { className: 'pf-mrow-body' }, [
      el('b', { textContent: titreEcheance(e) }),
      el('span', { className: 'pf-mrow-sub', textContent: mobileSub }),
    ]),
    el('button', {
      type: 'button',
      className: 'pf-mbtn',
      textContent: act.libelle,
      onClick: () => onAction(e, act.action),
    }),
  ]);
}

export function renderHomeEcheancesMobile(container, ctx, donnees, reponse, options = {}) {
  const { user, entreprise, navigate } = ctx;
  const { actData: actDataInitiale = null } = options;
  const aAgir = (e, action) => navigate('echeances', { selectEcheance: { id: e.id, action } });
  const n = donnees.urgentes.length;
  const compteurs = reponse?.compteurs ?? {};
  const rdvListe = donnees.rdv.slice(0, 3);
  const titre = n > 0
    ? [el('em', { textContent: `${n} échéance${n > 1 ? 's' : ''}` }), ' à traiter cette semaine']
    : [el('em', { className: 'is-ok', textContent: 'Aucune échéance' }), ' à traiter cette semaine'];
  const suivis = `${donnees.vehiculesSuivis} véhicule${donnees.vehiculesSuivis > 1 ? 's' : ''} et ${donnees.conducteursSuivis} conducteur${donnees.conducteursSuivis > 1 ? 's' : ''} suivis.`;

  const subMobile = el('span', {
    textContent: `${suivis} ${n === 0 ? 'Tout est à jour.' : 'Tout le reste est à jour.'}`,
  });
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
        el('h2', { textContent: "Aujourd'hui" }),
        el('span', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    bandeauAboMobile,
    el('div', { className: 'pf-mhero' }, [
      el('div', { className: 'pf-mbig' }, titre),
      subMobile,
    ]),
    el('div', { className: 'pf-mk3' }, [
      el('div', {}, [el('small', { textContent: 'En retard' }), el('b', { className: 'is-red', textContent: String(compteurs.retard ?? 0) })]),
      el('div', {}, [el('small', { textContent: 'Sous 30 jours' }), el('b', { className: 'is-amber', textContent: String(compteurs.bientot ?? 0) })]),
      el('div', {}, [el('small', { textContent: 'Faites ce mois' }), el('b', { textContent: String(compteurs.faitesMois ?? 0) })]),
    ]),
    ...(n > 0 ? [
      el('div', { className: 'pf-mgt', textContent: 'Urgent' }),
      el('div', { className: 'pf-mgrp' }, donnees.urgentes.slice(0, 3).map((e) => ligneMobile(e, aAgir))),
    ] : []),
    ...(rdvListe.length > 0 ? [
      el('div', { className: 'pf-mgt', textContent: 'Rendez-vous pris' }),
      el('div', { className: 'pf-mgrp' }, rdvListe.map((e) => el('div', { className: 'pf-mrow pf-ah-mrow' }, [
        tuileCategorie(e.type.categorie),
        el('span', { className: 'pf-mrow-body' }, [
          el('b', { textContent: titreEcheance(e) }),
          el('span', { className: 'pf-mrow-sub', textContent: `${nomCible(e)} · ${dateRdv(e)}` }),
        ]),
      ]))),
    ] : []),
  ]);
  container.textContent = '';
  container.appendChild(root);
  completerAccueilCoutsMobile(root, ctx);

  // Carte « Activité des conducteurs » sur l'accueil mobile (M1 -> SM14).
  const carteAct = el('div', { className: 'pf-mgrp' });
  const afficherCarteAct = (actData) => {
    if (!actData || ctx.signal?.aborted || !root.isConnected) return;
    const c = actData.compteurs;
    const totalTraiter = (c.anomaliesOuvertes || 0) + (c.aVerifier || 0);
    const anomaliesCritiques = (actData.aTraiter?.anomalies || []).filter((a) => a.gravite === 'non');
    const anomalieCritique = anomaliesCritiques[0] || null;
    if (n === 0 && anomaliesCritiques.length > 0) {
      subMobile.textContent = `${suivis} ${anomaliesCritiques.length} anomalie${anomaliesCritiques.length > 1 ? 's' : ''} « Ne roule pas » à traiter.`;
    }
    const badge = anomalieCritique
      ? el('span', { className: 'pf-c5-pill is-r', textContent: 'Ne roule pas' })
      : (totalTraiter > 0 ? el('span', { className: 'pf-c5-pill is-a', textContent: `${totalTraiter} à traiter` }) : null);
    carteAct.replaceChildren(el('button', {
      type: 'button',
      className: 'pf-mrow pf-mrow-btn',
      onClick: () => renderActiviteMobile(container, {
        signal: ctx.signal,
        onBack: () => renderHomeEcheancesMobile(container, ctx, donnees, reponse),
        onOpenCouts: () => navigate('couts'),
      }),
    }, [
      el('div', { className: 'pf-mrow-txt' }, [
        el('b', { textContent: 'Activité des conducteurs' }),
        el('span', {
          textContent: anomalieCritique
            ? `${anomalieCritique.vehicule?.modele || 'Véhicule'} · ${anomalieCritique.description}`
            : `${c.kmSaisisAujourdhui}/${c.conducteursActifs} km aujourd’hui · ${c.anomaliesOuvertes} anomalie${c.anomaliesOuvertes > 1 ? 's' : ''}`,
        }),
      ]),
      badge,
    ]));
    const titreSection = el('div', { className: 'pf-mgt', textContent: 'Activité des conducteurs' });
    const kpiBar = root.querySelector('.pf-mk3');
    if ((anomalieCritique || donnees.ouvertes.length === 0) && kpiBar) {
      kpiBar.after(titreSection, carteAct);
    } else {
      root.append(titreSection, carteAct);
    }
  };
  if (actDataInitiale) {
    afficherCarteAct(actDataInitiale);
  } else {
    listActivite().then(afficherCarteAct).catch(() => {});
  }
}
