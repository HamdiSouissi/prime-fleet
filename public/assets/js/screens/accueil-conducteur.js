// Écrans conducteur :
// - P6 / PM6 : sans véhicule affecté
// - Q14 / QM13 : avec véhicule affecté (version réduite phase 2)
// - M17 : Mon véhicule et mes documents

import {
  documentDownloadUrl,
  fetchBlobApi,
  getMonVehicule,
  listHistoriqueMine,
  listMesEcheances,
} from '../api.js';
import { openSinistreConducteurFlow } from './sinistre-conducteur.js';
import { getAbonnement } from '../api.js';
import { t } from '../i18n.js';
import {
  openAnomalieSheet,
  openFactureConducteurSheet,
  openPleinSheet,
  openReleveKmSheet,
} from '../conducteur-feuilles.js';
import {
  cacherDocumentHorsLigne,
  lireDocumentHorsLigne,
  lireEtatLocal,
  listerEnAttente,
  sauverEtatLocal,
  supprimerEnAttente,
} from '../offline-conducteur.js';
import { isInstallGuideDismissed, isIosSafari, isStandalone } from '../pwa.js';
import { renderGuideInstallationMobile, renderHistoriqueConducteurMobile } from './conducteur-vues.js';
import { heureCourte, jourLong, moisNom, parseIso, titreEcheance } from '../echeances-ui.js';
import { tuileCategorie } from './accueil-echeances.js';
import {
  mountGrilleConducteurDesktop,
  renderGrilleConducteurMobile,
} from './accueil-v2-widgets.js';
import { ouvrirDetailWidget } from './accueil-v2-details.js';
import { openDocumentPreviewSheet } from '../documents-ui.js';
import {
  buildPlaque,
  documentBadge,
  el,
  formatDayMonth,
  formatLongDate,
  formatMonthYear,
  formatNumber,
  formatShortDate,
  initiales,
  permisShortLabel,
} from '../format.js';
import {
  iconAlert,
  iconChevronRight,
  iconDocument,
  iconFuel,
  iconInvoice,
  iconShield,
  iconSpeedometer,
  iconUsers,
  iconVanIllustration,
  iconVanOutline,
  iconWifiOff,
} from '../icons.js';

function renderSansVehiculeDesktop(container, user) {
  const root = el('div', { className: 'pf-cwb' }, [
    el('div', { className: 'pf-hello' }, [
      el('h2', { textContent: `Bonjour ${user.prenom}` }),
      el('p', { textContent: `${formatLongDate()}.` }),
    ]),
    el('div', { className: 'pf-myv' }, [
      el('div', { className: 'pf-pic is-empty' }, [iconVanOutline()]),
      el('div', {}, [
        el('b', { textContent: 'Aucun véhicule affecté' }),
        el('div', {
          className: 'pf-mut2',
          textContent: 'Votre gestionnaire doit vous en affecter un. Vous pourrez alors saisir le kilométrage, les pleins et les factures.',
        }),
      ]),
    ]),
    el('div', { className: 'pf-qa2 pf-offq' }, [
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-vehicles' }, [iconSpeedometer()]),
        el('b', { textContent: 'Saisir le kilométrage' }),
        el('span', { textContent: 'Compteur de ce soir' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-sic-dark' }, [iconFuel()]),
        el('b', { textContent: 'Ajouter un plein' }),
        el('span', { textContent: 'Litres et montant' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-invoices' }, [iconInvoice()]),
        el('b', { textContent: 'Envoyer une facture' }),
        el('span', { textContent: 'Photo ou fichier PDF' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-incidents' }, [iconAlert()]),
        el('b', { textContent: 'Signaler une anomalie' }),
        el('span', { textContent: 'Avec des photos' }),
      ]),
    ]),
    el('div', { className: 'pf-drop', textContent: 'Disponible dès qu’un véhicule vous est affecté.' }),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

function docSubText(doc, fallback) {
  if (doc.dateExpiration) {
    return `Valable jusqu’au ${formatShortDate(doc.dateExpiration)}`;
  }
  return fallback || `Ajouté le ${formatShortDate(doc.creeLe)}`;
}

/** Échéances restant à traiter pour le conducteur (lecture seule), les plus proches d'abord. */
function chargerAFaire() {
  return listMesEcheances().then((data) => (Array.isArray(data?.echeances) ? data.echeances : [])
    .filter((e) => e.statut !== 'fait')
    .sort((a, b) => String(a.rdv?.le ?? a.dateEcheance ?? '9999').localeCompare(String(b.rdv?.le ?? b.dateEcheance ?? '9999'))))
    .catch(() => []);
}

function libelleAFaire(e, avecVehicule) {
  const cible = e.cibleType === 'vehicule' && e.vehicule && avecVehicule ? ` du ${e.vehicule.marque} ${e.vehicule.modele}` : '';
  return `${titreEcheance(e)}${cible}`;
}

function detailAFaire(e) {
  if (e.statut === 'rdv_pris' && e.rdv) {
    const jour = jourLong(String(e.rdv.le).slice(0, 10));
    return `${jour.charAt(0).toUpperCase()}${jour.slice(1)} à ${heureCourte(e.rdv.le)}${e.rdv.lieu ? ` · ${e.rdv.lieu}` : ''}`;
  }
  if (e.mode === 'km' && e.kmEcheance !== null) {
    return `À ${formatNumber(e.kmEcheance)} km`;
  }
  if (!e.dateEcheance) {
    return '';
  }
  const d = parseIso(e.dateEcheance);
  const avant = `Avant le ${d.getDate() === 1 ? '1er' : d.getDate()} ${moisNom(d.getMonth())}`;
  return e.dernierRappel ? `${avant} · un rappel vous a été envoyé` : avant;
}

export function renderAFaireDesktop(container, ctx) {
  const { signal } = ctx;
  const body = el('div', { className: 'pf-af' });
  container.textContent = '';
  container.appendChild(body);
  chargerAFaire().then((liste) => {
    if (signal?.aborted || !body.isConnected) {
      return;
    }
    for (const e of liste) {
      body.appendChild(el('div', { className: 'pf-af-row' }, [
        el('span', { className: `pf-af-dot${e.statut === 'rdv_pris' ? ' is-blue' : ''}`, 'aria-hidden': 'true' }),
        el('div', {}, [
          el('b', { textContent: libelleAFaire(e, true) }),
          el('span', { textContent: detailAFaire(e) }),
        ]),
      ]));
    }
  });
}

function groupeAFaireMobile(liste) {
  if (liste.length === 0) {
    return [];
  }
  return [
    el('div', { className: 'pf-mgt', textContent: 'À faire' }),
    el('div', { className: 'pf-mgrp' }, liste.map((e) => el('div', { className: 'pf-mrow pf-ah-mrow' }, [
      tuileCategorie(e.type.categorie),
      el('span', { className: 'pf-mrow-body' }, [
        el('b', { textContent: libelleAFaire(e, false) }),
        el('span', { className: 'pf-mrow-sub', textContent: detailAFaire(e) }),
      ]),
    ]))),
  ];
}

export function renderCeMoisConducteurDesktop(container, ctx) {
  const { signal } = ctx;
  const body = el('div', { className: 'pf-mm' }, [
    el('div', {}, [el('small', { textContent: 'Kilomètres' }), el('b', { textContent: '—' })]),
    el('div', {}, [el('small', { textContent: 'Pleins' }), el('b', { textContent: '—' })]),
    el('div', {}, [el('small', { textContent: 'Factures envoyées' }), el('b', { textContent: '—' })]),
  ]);
  container.replaceChildren(body);
  listHistoriqueMine('tout').then((data) => {
    if (signal?.aborted || !body.isConnected) return;
    const cm = data?.ceMois || { km: 0, nbPleins: 0, nbFactures: 0 };
    body.replaceChildren(
      el('div', {}, [el('small', { textContent: 'Kilomètres' }), el('b', { textContent: `${formatNumber(cm.km)} km` })]),
      el('div', {}, [el('small', { textContent: 'Pleins' }), el('b', { textContent: String(cm.nbPleins) })]),
      el('div', {}, [el('small', { textContent: 'Factures envoyées' }), el('b', { textContent: String(cm.nbFactures) })])
    );
  }).catch(() => {});
}

export function renderAccueilConducteurDesktop(container, ctx) {
  const { user, signal, openApp } = ctx;
  renderSansVehiculeDesktop(container, user);

  const charger = () => {
    const aFaire = chargerAFaire();
    Promise.all([
      getMonVehicule().then((d) => { sauverEtatLocal('monVehicule', d).catch(() => {}); return d; })
        .catch(() => lireEtatLocal('monVehicule')),
      listHistoriqueMine('tout').then((h) => { sauverEtatLocal('historiqueMine', h).catch(() => {}); return h; })
        .catch(() => lireEtatLocal('historiqueMine')),
      listerEnAttente(),
    ]).then(async ([data, histData, attente]) => {
      if (signal?.aborted || !container.isConnected) return;
      const v = data?.vehicule ?? null;
      if (!v) return;

      const gestionnaire = histData?.gestionnaire || null;
      const reglages = histData?.reglages || { autoriserKm: true, autoriserPlein: true, autoriserFacture: true, autoriserAnomalie: true, seuilEcartKm: 1500 };
      const dernier = histData?.dernierReleve;
      const kmSub = dernier
        ? `${formatNumber(v.kilometrage)} km · dernière saisie le ${formatDayMonth(dernier.releveLe)} à ${String(dernier.releveLe).slice(11, 16)}`
        : `${formatNumber(v.kilometrage)} km${v.dateReleveKm ? ` · mis à jour le ${formatDayMonth(v.dateReleveKm)}` : ''}`;

      // Bouton « Mon historique » dans la barre de titre de la fenêtre.
      const wbar = container.closest('.pf-window')?.querySelector('.pf-wbar');
      if (wbar && !wbar.querySelector('.pf-c5-hist-btn')) {
        wbar.appendChild(el('button', {
          type: 'button',
          className: 'pf-btn is-quiet is-small pf-c5-hist-btn',
          textContent: 'Mon historique',
          onClick: () => openApp && openApp('historique'),
        }));
      }

      const dropZone = el('div', {
        className: 'pf-drop',
        textContent: 'Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.',
      });
      if (reglages.autoriserFacture) {
        dropZone.addEventListener('dragover', (ev) => { ev.preventDefault(); dropZone.classList.add('is-over'); });
        dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-over'));
        dropZone.addEventListener('drop', (ev) => {
          ev.preventDefault();
          dropZone.classList.remove('is-over');
          const file = ev.dataTransfer?.files?.[0];
          if (file) openFactureConducteurSheet({ gestionnaire, mobile: false, initialFile: file, onSaved: charger });
        });
      }

      const carteAction = (cls, ic, titre, sous, actif, onClick) => el('button', {
        type: 'button',
        className: `pf-qc${actif ? '' : ' is-disabled'}`,
        disabled: !actif,
        onClick,
      }, [
        el('span', { className: `pf-qi ${cls}` }, [ic]),
        el('b', { textContent: titre }),
        el('span', { textContent: sous }),
      ]);

      const root = el('div', { className: 'pf-cwb' }, [
        !navigator.onLine ? el('div', { className: 'pf-c5-off' }, [
          iconWifiOff(),
          el('div', {}, [
            el('b', { textContent: 'Pas de réseau' }),
            el('span', { textContent: 'Vos saisies restent sur l’appareil et partent dès le retour du réseau.' }),
          ]),
        ]) : null,
        el('div', { className: 'pf-hello' }, [
          el('h2', { textContent: `Bonjour ${user.prenom}` }),
          el('p', { textContent: `${formatLongDate()}.` }),
        ]),
        el('div', { className: 'pf-myv' }, [
          el('div', { className: 'pf-pic' }, [iconVanIllustration()]),
          el('div', {}, [
            el('b', { textContent: `${v.marque} ${v.modele}` }),
            el('div', { className: 'pf-vm' }, [buildPlaque(v.plaque, v.paysPlaque)]),
            el('span', { className: 'pf-mut2', textContent: kmSub }),
          ]),
          el('span', { className: 'pf-okv', textContent: v.statut === 'en_atelier' ? 'En atelier' : 'Véhicule en règle' }),
        ]),
        el('div', { className: 'pf-qa2' }, [
          carteAction('pf-icon-grad-vehicles', iconSpeedometer(), 'Saisir le kilométrage', 'Compteur de ce soir', reglages.autoriserKm, () => openReleveKmSheet({
            vehicule: v, gestionnaire, mobile: false, seuilEcartKm: reglages.seuilEcartKm, onSaved: charger,
          })),
          carteAction('pf-sic-dark', iconFuel(), 'Ajouter un plein', 'Litres et montant', reglages.autoriserPlein, () => openPleinSheet({
            vehicule: v, mobile: false, onSaved: charger,
          })),
          carteAction('pf-icon-grad-invoices', iconInvoice(), 'Envoyer une facture', 'Photo ou fichier PDF', reglages.autoriserFacture, () => openFactureConducteurSheet({
            gestionnaire, mobile: false, onSaved: charger,
          })),
          carteAction('pf-icon-grad-incidents', iconAlert(), 'Signaler une anomalie', 'Avec des photos', reglages.autoriserAnomalie, () => openAnomalieSheet({
            vehicule: v, gestionnaire, mobile: false, onSaved: charger,
          })),
        ]),
        reglages.autoriserFacture ? dropZone : null,
        attente.length > 0 ? el('div', { className: 'pf-box' }, [
          el('h4', { textContent: `En attente d’envoi (${attente.length})` }),
          ...attente.map((it) => el('div', { className: 'pf-ln' }, [
            el('span', { textContent: it.erreur ? `${it.resume} — Refusé : ${it.erreur}` : it.resume }),
            it.erreur
              ? el('button', { type: 'button', className: 'pf-btn is-quiet is-small', textContent: 'Retirer', onClick: async () => { await supprimerEnAttente(it.clientId); charger(); } })
              : el('span', { className: 'pf-mut2', textContent: String(it.creeLe).slice(11, 16) }),
          ])),
        ]) : null,
      ]);

      container.replaceChildren(root);

      // Grille de widgets conducteur Accueil v2 (H3) sur le bureau, à droite de la fenêtre.
      const scene = container.closest('.pf-stage');
      if (scene) {
        const nettoyerGrille = mountGrilleConducteurDesktop(scene, ctx, {
          onSelectWidget: (widgetKey, btnEl) => {
            if (widgetKey === 'mon_vehicule' || widgetKey === 'mes_kilometres') {
              ouvrirDetailWidget(widgetKey, btnEl, { openApp });
              return;
            }
            const originRect = btnEl?.getBoundingClientRect?.() ?? null;
            if (widgetKey === 'mes_factures') {
              openApp?.('factures-conducteur', { originRect });
            } else {
              openApp?.('historique', { originRect });
            }
          },
        });
        new MutationObserver((_, obs) => {
          if (!container.isConnected) {
            nettoyerGrille();
            obs.disconnect();
          }
        }).observe(scene, { childList: true, subtree: true });
      }
    }).catch(() => {});
  };

  charger();
  window.addEventListener('pf:offline-sync', charger, signal ? { signal } : undefined);
  window.addEventListener('pf:offline-queue', charger, signal ? { signal } : undefined);
  window.addEventListener('online', charger, signal ? { signal } : undefined);
  window.addEventListener('offline', charger, signal ? { signal } : undefined);
}

export function renderMesDocumentsDesktop(container, ctx) {
  const { signal } = ctx;
  const body = el('div', { className: 'pf-det-pad pf-pt-12' });
  container.textContent = '';
  container.appendChild(body);

  getMonVehicule().then((data) => {
    if (signal?.aborted || !body.isConnected) {
      return;
    }
    const docs = Array.isArray(data?.mesDocuments) ? data.mesDocuments : [];
    body.textContent = '';
    if (docs.length === 0) {
      body.appendChild(el('p', { className: 'pf-mut2', textContent: 'Aucun document personnel enregistré.' }));
      return;
    }
    for (const d of docs) {
      const badge = documentBadge(d.mime);
      body.appendChild(el('div', { className: 'pf-ln is-doc' }, [
        el('span', {}, [
          el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
          el('b', { textContent: d.nomAffiche }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-alink',
          textContent: 'Ouvrir',
          onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: false, isMobile: false }),
        }),
      ]));
    }
  }).catch(() => {});
}

function renderSansVehiculeMobile(container, user) {
  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: `Bonjour ${user.prenom}` }),
        el('span', { textContent: formatLongDate() }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    el('div', { className: 'pf-mvc' }, [
      el('div', { className: 'pf-mvc-pic is-empty' }, [iconVanOutline()]),
      el('div', {}, [
        el('b', { textContent: 'Aucun véhicule' }),
        el('small', { textContent: 'Votre gestionnaire doit vous en affecter un.' }),
      ]),
    ]),
    el('div', { className: 'pf-c4' }, [
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-vehicles' }, [iconSpeedometer()]),
        el('b', { textContent: 'Kilométrage' }),
        el('small', { textContent: 'Ce soir' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-sic-dark' }, [iconFuel()]),
        el('b', { textContent: 'Plein' }),
        el('small', { textContent: 'Litres et montant' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-invoices' }, [iconInvoice()]),
        el('b', { textContent: 'Facture' }),
        el('small', { textContent: 'Photo ou PDF' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-incidents' }, [iconAlert()]),
        el('b', { textContent: 'Anomalie' }),
        el('small', { textContent: 'Avec photos' }),
      ]),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'À faire' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mrow' }, [
        el('span', { className: 'pf-mrow-sub', textContent: 'Rien à faire pour le moment.' }),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilConducteurMobile(container, ctx) {
  const { user, entreprise, signal } = ctx;

  // SM1 : sur Safari iOS hors mode standalone, proposer l'installation une fois par session.
  if (isIosSafari() && !isStandalone() && !isInstallGuideDismissed()) {
    renderGuideInstallationMobile(container, {
      user,
      entreprise,
      onDone: () => renderAccueilConducteurMobile(container, ctx),
    });
    return;
  }

  renderSansVehiculeMobile(container, user);

  const charger = () => {
    const aFaire = chargerAFaire();
    Promise.all([
      getMonVehicule().then((d) => { sauverEtatLocal('monVehicule', d).catch(() => {}); return d; })
        .catch(() => lireEtatLocal('monVehicule')),
      listHistoriqueMine('tout').then((h) => { sauverEtatLocal('historiqueMine', h).catch(() => {}); return h; })
        .catch(() => lireEtatLocal('historiqueMine')),
      listerEnAttente(),
    ]).then(async ([data, histData, attente]) => {
      if (signal?.aborted || !container.isConnected) return;
      const v = data?.vehicule ?? null;
      if (!v) return;
      const aFaireListe = await aFaire;
      if (signal?.aborted || !container.isConnected) return;

      const gestionnaire = histData?.gestionnaire || null;
      const reglages = histData?.reglages || { autoriserKm: true, autoriserPlein: true, autoriserFacture: true, autoriserAnomalie: true, seuilEcartKm: 1500 };
      const dernier = histData?.dernierReleve;
      const formatSaisieMobile = (iso) => {
        if (!iso) return '';
        const datePart = String(iso).slice(0, 10);
        const h = String(iso).slice(11, 16);
        const today = new Date().toISOString().slice(0, 10);
        const hier = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        if (datePart === today) return `saisi aujourd’hui à ${h}`;
        if (datePart === hier) return `saisi hier à ${h}`;
        return `saisi le ${formatDayMonth(datePart)} à ${h}`;
      };
      const kmSubMobile = dernier?.releveLe
        ? `${formatNumber(v.kilometrage)} km · ${formatSaisieMobile(dernier.releveLe)}`
        : `${formatNumber(v.kilometrage)} km${v.dateReleveKm ? ` · saisi le ${formatDayMonth(v.dateReleveKm)}` : ''}`;

      const tile = (cls, ic, titre, sous, actif, onClick) => el('button', {
        type: 'button',
        className: `pf-c4-btn${actif ? '' : ' is-disabled'}`,
        disabled: !actif,
        onClick,
      }, [
        el('span', { className: cls }, [ic]),
        el('b', { textContent: titre }),
        el('small', { textContent: sous }),
      ]);

      const pauseSlot = el('div');
      const gridActions = el('div', { className: 'pf-c4' }, [
        tile('pf-icon-grad-vehicles', iconSpeedometer(), t('cond.kilometrage'), t('cond.ce_soir'), reglages.autoriserKm, () => openReleveKmSheet({
          vehicule: v, gestionnaire, mobile: true, seuilEcartKm: reglages.seuilEcartKm, onSaved: charger,
        })),
        tile('pf-sic-dark', iconFuel(), t('cond.plein'), t('cond.litres_montant'), reglages.autoriserPlein, () => openPleinSheet({
          vehicule: v, mobile: true, onSaved: charger,
        })),
        tile('pf-icon-grad-invoices', iconInvoice(), t('cond.facture'), t('cond.photo_pdf'), reglages.autoriserFacture, () => openFactureConducteurSheet({
          gestionnaire, mobile: true, onSaved: charger,
        })),
        tile('pf-icon-grad-incidents', iconAlert(), t('cond.anomalie'), t('cond.avec_photos'), reglages.autoriserAnomalie, () => openAnomalieSheet({
          vehicule: v, gestionnaire, mobile: true, onSaved: charger,
        })),
      ]);
      const btnSinistre = el('button', {
        type: 'button',
        className: 'pf-sa-acc',
        onClick: () => openSinistreConducteurFlow({ vehicule: v, gestionnaire, onDone: charger }),
      }, [
        el('span', { className: 'pf-mic pf-icon-grad-incidents' }, [iconAlert()]),
        el('div', {}, [
          el('b', { textContent: t('cond.declarer_sinistre') }),
          el('span', { textContent: t('cond.sinistre_sous') }),
        ]),
      ]);

      getAbonnement().then((aboRes) => {
        if (aboRes?.lectureSeule && pauseSlot.isConnected) {
          pauseSlot.replaceChildren(el('div', { className: 'pf-pause-card' }, [
            el('b', { textContent: t('abo.saisies_en_pause') }),
            t('abo.saisies_en_pause_desc', {
              entreprise: entreprise?.nom || 'Prime Fleet',
              gestionnaire: gestionnaire?.prenom || 'Votre gestionnaire',
            }),
          ]));
          gridActions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          btnSinistre.disabled = true;
        }
      }).catch(() => {});

      const widgetsMobileSlot = el('div');
      const root = el('div', {}, [
        el('header', { className: 'pf-mh' }, [
          el('div', {}, [
            el('h2', { textContent: t('cond.bonjour', { prenom: user.prenom }) }),
            el('span', { textContent: formatLongDate() }),
          ]),
          el('button', {
            type: 'button',
            className: 'pf-mav',
            textContent: initiales(user.prenom, user.nom),
            'aria-label': 'Mon historique',
            onClick: () => renderHistoriqueConducteurMobile(container, {
              ...ctx,
              onBack: () => renderAccueilConducteurMobile(container, ctx),
            }),
          }),
        ]),
        !navigator.onLine ? el('div', { className: 'pf-c5-off' }, [
          iconWifiOff(),
          el('div', {}, [
            el('b', { textContent: 'Pas de réseau' }),
            el('span', { textContent: 'Vos saisies restent sur le téléphone et partent dès le retour du réseau.' }),
          ]),
        ]) : null,
        el('div', { className: 'pf-mvc' }, [
          el('div', { className: 'pf-mvc-pic' }, [iconVanIllustration()]),
          el('div', {}, [
            el('b', { textContent: `${v.marque} ${v.modele}` }),
            buildPlaque(v.plaque, v.paysPlaque),
            el('small', { textContent: kmSubMobile }),
          ]),
        ]),
        pauseSlot,
        gridActions,
        btnSinistre,
        attente.length > 0 ? el('div', { className: 'pf-mgt', textContent: 'En attente d’envoi' }) : null,
        attente.length > 0 ? el('div', { className: 'pf-mgrp' }, attente.map((it) => el('div', { className: 'pf-mrow' }, [
          el('div', { className: 'pf-mrow-txt' }, [
            el('b', { textContent: it.resume }),
            el('span', { textContent: it.erreur ? `Refusé : ${it.erreur}` : `Enregistré à ${String(it.creeLe).slice(11, 16)}` }),
          ]),
          it.erreur
            ? el('button', { type: 'button', className: 'pf-mbtn', textContent: 'Retirer', onClick: async () => { await supprimerEnAttente(it.clientId); charger(); } })
            : el('span', { className: 'pf-c5-pill is-a', textContent: `${attente.length} en attente` }),
        ]))) : null,
        ...groupeAFaireMobile(aFaireListe),
        el('div', { className: 'pf-mgt', textContent: 'Ce mois' }),
        widgetsMobileSlot,
      ]);

      container.replaceChildren(root);
      renderGrilleConducteurMobile(widgetsMobileSlot, ctx, {
        onSelectWidget: (widgetKey, btnEl) => {
          if (widgetKey === 'mon_vehicule' || widgetKey === 'mes_kilometres') {
            ouvrirDetailWidget(widgetKey, btnEl, { navigate: ctx.navigate });
            return;
          }
          if (widgetKey === 'mes_factures') {
            ctx.navigate?.('factures-conducteur');
          } else {
            renderHistoriqueConducteurMobile(container, {
              ...ctx,
              onBack: () => renderAccueilConducteurMobile(container, ctx),
            });
          }
        },
      });
    }).catch(() => {});
  };

  charger();
  window.addEventListener('pf:offline-sync', charger, signal ? { signal } : undefined);
  window.addEventListener('pf:offline-queue', charger, signal ? { signal } : undefined);
  window.addEventListener('online', charger, signal ? { signal } : undefined);
  window.addEventListener('offline', charger, signal ? { signal } : undefined);
}

/** M17 — Conducteur : « Mon véhicule et mes documents ». */
export function renderMonVehiculeMobile(container, ctx) {
  const { signal } = ctx;
  const wrap = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Mon véhicule' }),
        el('span', { textContent: 'Chargement…' }),
      ]),
    ]),
  ]);
  container.textContent = '';
  container.appendChild(wrap);

  getMonVehicule().then((data) => {
    if (signal?.aborted || !container.isConnected) {
      return;
    }
    const v = data?.vehicule ?? null;
    const docsVeh = Array.isArray(data?.documentsVehicule) ? data.documentsVehicule : [];
    const mesDocs = Array.isArray(data?.mesDocuments) ? data.mesDocuments : [];
    const quals = Array.isArray(data?.qualifications) ? data.qualifications : [];
    const permisCodes = quals.map((q) => permisShortLabel(q.type)).filter(Boolean).join(', ');

    const iconForType = (type) => {
      if (type === 'attestation_assurance') return { cls: 'pf-icon-grad-invoices', icon: iconShield };
      if (type === 'controle_technique') return { cls: 'pf-sic-green', icon: iconDocument };
      if (type === 'permis_recto' || type === 'permis_verso') return { cls: 'pf-icon-grad-drivers', icon: iconUsers };
      if (type === 'carte_conducteur') return { cls: 'pf-icon-grad-settings', icon: iconDocument };
      return { cls: 'pf-sic-red', icon: iconDocument };
    };

    const rowDoc = (d) => {
      const cfg = iconForType(d.type);
      return el('div', { className: 'pf-mrow' }, [
        el('button', {
          type: 'button',
          className: 'pf-mrow-btn',
          onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: false, isMobile: true }),
        }, [
          el('span', { className: `pf-sic ${cfg.cls}` }, [cfg.icon()]),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: d.nomAffiche }),
            el('span', { className: 'pf-mrow-sub', textContent: docSubText(d, '') }),
          ]),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]),
      ]);
    };

    const root = el('div', {}, [
      el('header', { className: 'pf-mh' }, [
        el('div', {}, [
          el('h2', { textContent: 'Mon véhicule' }),
          el('span', { textContent: v ? `${v.marque} ${v.modele} · ${v.plaque}` : 'Aucun véhicule affecté' }),
        ]),
      ]),
      el('div', { className: 'pf-mgt', textContent: 'Documents du véhicule' }),
      el('div', { className: 'pf-mgrp' }, docsVeh.length > 0
        ? docsVeh.map(rowDoc)
        : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document disponible.' })])]),
      el('div', { className: 'pf-mgt', textContent: 'Mes documents' }),
      el('div', { className: 'pf-mgrp' }, [
        ...(permisCodes ? [el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-sic pf-icon-grad-drivers' }, [iconUsers()]),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: 'Permis de conduire' }),
            el('span', { className: 'pf-mrow-sub', textContent: permisCodes }),
          ]),
        ])] : []),
        ...mesDocs.map(rowDoc),
        ...(!permisCodes && mesDocs.length === 0 ? [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document personnel.' })])] : []),
      ]),
    ]);

    container.textContent = '';
    container.appendChild(root);
  }).catch(() => {});
}
