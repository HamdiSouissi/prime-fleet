// Écrans conducteur :
// - P6 / PM6 : sans véhicule affecté
// - Q14 / QM13 : avec véhicule affecté (version réduite phase 2)
// - M17 : Mon véhicule et mes documents

import { getMonVehicule, listMesEcheances } from '../api.js';
import { heureCourte, jourLong, moisNom, parseIso, titreEcheance } from '../echeances-ui.js';
import { tuileCategorie } from './accueil-echeances.js';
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

export function renderAccueilConducteurDesktop(container, ctx) {
  const { user, signal } = ctx;
  renderSansVehiculeDesktop(container, user);

  const aFaire = chargerAFaire();

  getMonVehicule().then(async (data) => {
    if (signal?.aborted || !container.isConnected) {
      return;
    }
    const v = data?.vehicule ?? null;
    if (!v) {
      return;
    }
    const docsVeh = Array.isArray(data?.documentsVehicule) ? data.documentsVehicule : [];
    const root = el('div', { className: 'pf-cwb' }, [
      el('div', { className: 'pf-hello' }, [
        el('h2', { textContent: `Bonjour ${user.prenom}` }),
        el('p', { textContent: `${formatLongDate()}.` }),
      ]),
      el('div', { className: 'pf-myv-ok' }, [
        el('div', { className: 'pf-pic' }, [iconVanIllustration()]),
        el('div', {}, [
          el('b', { textContent: `${v.marque} ${v.modele}` }),
          buildPlaque(v.plaque, v.paysPlaque),
          el('div', {
            className: 'pf-mut2 pf-mt-6 pf-fs-12',
            textContent: `${formatNumber(v.kilometrage)} km${v.dateReleveKm ? ` · mis à jour par votre gestionnaire le ${formatDayMonth(v.dateReleveKm)}` : ''}`,
          }),
        ]),
        el('span', { className: 'pf-chip', textContent: `Affecté depuis ${formatMonthYear(v.depuis)}` }),
      ]),
      el('div', { className: 'pf-doc-card' }, [
        el('h4', { textContent: 'Documents du véhicule' }),
        ...(docsVeh.length > 0
          ? docsVeh.map((d) => {
            const badge = documentBadge(d.mime);
            return el('div', { className: 'pf-ln is-doc' }, [
              el('span', {}, [
                el('i', { className: `pf-dx ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
                el('span', {}, [
                  el('b', { textContent: d.nomAffiche }),
                  el('div', { className: 'pf-mut2 pf-fs-11', textContent: docSubText(d, `${v.marque} ${v.modele}`) }),
                ]),
              ]),
              el('button', {
                type: 'button',
                className: 'pf-alink',
                textContent: 'Ouvrir',
                onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: false, isMobile: false }),
              }),
            ]);
          })
          : [el('p', { className: 'pf-mut2', textContent: 'Aucun document disponible.' })]),
      ]),
    ]);

    container.textContent = '';
    container.appendChild(root);

    // Ouvre les fenêtres compagnons « À faire » (D16) puis « Mes documents » (Q14).
    const aFaireListe = await aFaire;
    if (typeof ctx.openApp === 'function' && aFaireListe.length > 0) {
      ctx.openApp('a-faire');
    }
    if (typeof ctx.openApp === 'function' && Array.isArray(data?.mesDocuments) && data.mesDocuments.length > 0) {
      ctx.openApp('mes-documents', aFaireListe.length > 0 ? { bounds: { top: 236 } } : {});
    }
  }).catch(() => {});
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
  const { user, signal } = ctx;
  renderSansVehiculeMobile(container, user);

  const aFaire = chargerAFaire();

  getMonVehicule().then(async (data) => {
    if (signal?.aborted || !container.isConnected) {
      return;
    }
    const v = data?.vehicule ?? null;
    if (!v) {
      return;
    }
    const docsVeh = Array.isArray(data?.documentsVehicule) ? data.documentsVehicule : [];
    const mesDocs = Array.isArray(data?.mesDocuments) ? data.mesDocuments : [];
    const aFaireListe = await aFaire;
    if (signal?.aborted || !container.isConnected) {
      return;
    }

    const buildDocRow = (d, fallback) => {
      const badge = documentBadge(d.mime);
      return el('div', { className: 'pf-mrow' }, [
        el('button', {
          type: 'button',
          className: 'pf-mrow-btn',
          onClick: () => openDocumentPreviewSheet({ doc: d, canDelete: false, isMobile: true }),
        }, [
          el('i', { className: `pf-dx-m ${badge.isPdf ? 'is-pdf' : 'is-img'}`, textContent: badge.label }),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: d.nomAffiche }),
            el('span', { className: 'pf-mrow-sub', textContent: docSubText(d, fallback) }),
          ]),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]),
      ]);
    };

    const root = el('div', {}, [
      el('header', { className: 'pf-mh' }, [
        el('div', {}, [
          el('h2', { textContent: `Bonjour ${user.prenom}` }),
          el('span', { textContent: formatLongDate() }),
        ]),
        el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
      ]),
      el('div', { className: 'pf-mvc' }, [
        el('div', { className: 'pf-mvc-pic' }, [iconVanIllustration()]),
        el('div', {}, [
          el('b', { textContent: `${v.marque} ${v.modele}` }),
          buildPlaque(v.plaque, v.paysPlaque),
          el('small', {
            textContent: `${formatNumber(v.kilometrage)} km${v.dateReleveKm ? ` · mis à jour par votre gestionnaire le ${formatDayMonth(v.dateReleveKm)}` : ''}`,
          }),
        ]),
      ]),
      ...groupeAFaireMobile(aFaireListe),
      el('div', { className: 'pf-mgt', textContent: 'Documents du véhicule' }),
      el('div', { className: 'pf-mgrp' }, docsVeh.length > 0
        ? docsVeh.map((d) => buildDocRow(d, `${v.marque} ${v.modele}`))
        : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document.' })])]),
      el('div', { className: 'pf-mgt', textContent: 'Mes documents' }),
      el('div', { className: 'pf-mgrp' }, mesDocs.length > 0
        ? mesDocs.map((d) => buildDocRow(d, 'Document personnel'))
        : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucun document personnel.' })])]),
    ]);

    container.textContent = '';
    container.appendChild(root);
  }).catch(() => {});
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
