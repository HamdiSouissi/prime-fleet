// Écrans conducteur dédiés :
// - S6 / S7 : Mon historique (ordinateur), détail facture refusée et suivi anomalie
// - S8 : Mon véhicule (ordinateur)
// - SM1 : Guide d'installation (iPhone / Android)
// - SM9 / SM10 : Mon historique et suivi d'une anomalie (mobile)
// - SM11 / SM12 : Mes factures et facture refusée (mobile)
// - SM13 : Réglages du conducteur (mobile)

import {
  anomaliePhotoUrl,
  documentDownloadUrl,
  factureFichierUrl,
  fetchBlobApi,
  getAnomalie,
  getConducteurReglages,
  getMonVehicule,
  listFacturesMine,
  listHistoriqueMine,
  listMesEcheances,
  logout,
  saveConducteurReglages,
} from '../api.js';
import { openAnomalieSheet, openFactureConducteurSheet } from '../conducteur-feuilles.js';
import { openDocumentPreviewSheet } from '../documents-ui.js';
import { heureCourte, jourLong, moisNom, parseIso, titreEcheance } from '../echeances-ui.js';
import {
  buildPlaque,
  documentBadge,
  el,
  formatDayMonth,
  formatNumber,
  formatShortDate,
  initiales,
} from '../format.js';
import {
  iconAlert,
  iconFuel,
  iconInvoice,
  iconLogo,
  iconShare,
  iconSpeedometer,
  iconVanIllustration,
} from '../icons.js';
import {
  cacherDocumentHorsLigne,
  lireDocumentHorsLigne,
  listerIdsDocumentsHorsLigne,
} from '../offline-conducteur.js';
import {
  canInstallAndroid,
  dismissInstallGuide,
  isStandalone,
  triggerAndroidInstall,
} from '../pwa.js';
import { interrupteur } from './reglages-echeances.js';
import { openAmendeConducteurModal } from './sinistre-conducteur.js';

const CAT_ANOMALIE = {
  voyant: 'Voyant',
  carrosserie: 'Carrosserie',
  pneus: 'Pneus',
  mecanique: 'Mécanique',
  autre: 'Autre',
};

const GRAVITE_LIB = {
  oui: 'Oui',
  a_voir_vite: 'À voir vite',
  non: 'Non',
};

const MOTIF_REFUS = {
  doublon: 'Facture déjà enregistrée',
  hors_flotte: 'Pas une dépense de la flotte',
  autre: 'Autre motif',
};

const STATUT_FACTURE = {
  en_lecture: { label: 'En lecture', cls: 'is-a' },
  a_verifier: { label: 'À vérifier', cls: 'is-a' },
  illisible: { label: 'À vérifier', cls: 'is-a' },
  validee: { label: 'Validée', cls: '' },
  refusee: { label: 'Refusée', cls: 'is-r' },
};

const STATUT_ANOMALIE = {
  envoyee: { label: 'Envoyée', cls: 'is-a' },
  prise_en_charge: { label: 'Prise en charge', cls: 'is-b' },
  reglee: { label: 'Réglée', cls: '' },
};

function euros(centimes) {
  if (centimes == null) return '—';
  return `${(centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

function groupeJour(iso) {
  const datePart = String(iso || '').slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const hier = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (datePart === today) return 'Aujourd’hui';
  if (datePart === hier) return 'Hier';
  if (!datePart) return 'Autre';
  const j = jourLong(datePart);
  return j ? `${j.charAt(0).toUpperCase()}${j.slice(1)}` : datePart;
}

function iconeType(type) {
  if (type === 'kilometrage') return el('span', { className: 'pf-c5-ic is-km' }, [iconSpeedometer()]);
  if (type === 'plein') return el('span', { className: 'pf-c5-ic is-plein' }, [iconFuel()]);
  if (type === 'facture') return el('span', { className: 'pf-c5-ic is-facture' }, [iconInvoice()]);
  return el('span', { className: 'pf-c5-ic is-anomalie' }, [iconAlert()]);
}

function resumeEntree(e) {
  const d = e.donnees;
  const h = String(e.date || '').slice(11, 5);
  if (e.type === 'kilometrage') {
    const ecart = d.ecart != null ? ` · ${d.ecart >= 0 ? '+' : ''}${formatNumber(d.ecart)} km` : '';
    const pill = d.statut === 'a_verifier' ? { label: 'À vérifier', cls: 'is-a' } : null;
    return { titre: `Kilométrage · ${formatNumber(d.valeurEffective)} km`, sous: `${h}${ecart}`, pill };
  }
  if (e.type === 'plein') {
    const l = `${String(d.litres).replace('.', ',')} L`;
    const pill = d.factureStatut && STATUT_FACTURE[d.factureStatut] ? STATUT_FACTURE[d.factureStatut] : null;
    return { titre: `Plein · ${l} · ${euros(d.montantCentimes)}`, sous: `${h}${d.station ? ` · ${d.station}` : ''}`, pill };
  }
  if (e.type === 'facture') {
    const pill = STATUT_FACTURE[d.statut] || { label: 'À vérifier', cls: 'is-a' };
    return { titre: `Facture · ${d.fournisseur || 'Facture'} · ${euros(d.montantCentimes)}`, sous: h, pill };
  }
  if (e.type === 'sinistre') {
    const label = d.statut === 'clos' ? 'Clos' : (d.statut === 'chez_assureur' ? 'Chez l’assureur' : 'Déclaré');
    return {
      titre: `Sinistre · ${d.titre || d.type}`,
      sous: `${h}${d.lieu ? ` · ${d.lieu}` : ''}`,
      pill: { label, cls: d.statut === 'clos' ? '' : 'is-a' },
    };
  }
  if (e.type === 'amende') {
    return {
      titre: `Amende · ${d.infraction}`,
      sous: `${h}${d.lieu ? ` · ${d.lieu}` : ''}`,
      pill: { label: 'À votre nom', cls: 'is-r' },
    };
  }
  const pill = STATUT_ANOMALIE[d.statut] || { label: 'Envoyée', cls: 'is-a' };
  return {
    titre: `Anomalie · ${d.description}`,
    sous: `${h}${d.nbPhotos > 0 ? ` · ${d.nbPhotos} photo${d.nbPhotos > 1 ? 's' : ''}` : ''}`,
    pill,
  };
}

function buildTimelineAnomalie(a, gestionnaire) {
  const prenomGest = a.prisEnChargePar || gestionnaire?.prenom || 'votre gestionnaire';
  const tl = el('div', { className: 'pf-c5-tl' });

  tl.appendChild(el('div', { className: 'is-g' }, [
    el('b', { textContent: `Envoyée à ${prenomGest}` }),
    el('span', { textContent: `${formatShortDate(a.creeLe)} à ${String(a.creeLe).slice(11, 16)}` }),
  ]));

  const pecDone = a.statut === 'prise_en_charge' || a.statut === 'reglee';
  const pecNode = el('div', { className: pecDone ? 'is-b' : 'is-o' }, [
    el('b', { textContent: pecDone ? `Prise en charge par ${a.prisEnChargePar || prenomGest}` : 'Prise en charge' }),
    el('span', { textContent: a.prisEnChargeLe ? `${formatShortDate(a.prisEnChargeLe)} à ${String(a.prisEnChargeLe).slice(11, 16)}` : 'En attente de lecture par votre gestionnaire' }),
  ]);
  (a.messages || []).forEach((m) => {
    pecNode.appendChild(el('div', { className: 'pf-c5-msg' }, [
      el('small', { textContent: m.auteurPrenom || prenomGest }),
      el('span', { textContent: m.message }),
    ]));
  });
  tl.appendChild(pecNode);

  const reglee = a.statut === 'reglee';
  tl.appendChild(el('div', { className: reglee ? 'is-g' : 'is-o' }, [
    el('b', { textContent: 'Réglée' }),
    el('span', { textContent: reglee ? (a.noteReglement || `Marquée réglée le ${formatShortDate(a.regleeLe)}`) : `${prenomGest} la marquera réglée après le passage au garage` }),
  ]));
  return tl;
}

// ----------------------------------------- S6 / S7 : Mon historique (ordinateur)

export function renderHistoriqueConducteurDesktop(container, ctx) {
  const { signal } = ctx;
  let filtre = 'tout';
  let selection = null;
  let gestionnaire = null;

  const listEl = el('div', { className: 'pf-c5-list' });
  const detEl = el('div', { className: 'pf-c5-det' });
  const filtres = [
    { v: 'tout', l: 'Tout' },
    { v: 'kilometrage', l: 'Kilométrage' },
    { v: 'pleins', l: 'Pleins' },
    { v: 'factures', l: 'Factures' },
    { v: 'anomalies', l: 'Anomalies' },
  ];
  const segBtns = [];
  const seg = el('div', { className: 'pf-seg' }, filtres.map((f) => {
    const b = el('button', {
      type: 'button',
      className: `pf-seg-item${f.v === filtre ? ' is-on' : ''}`,
      textContent: f.l,
      onClick: () => {
        filtre = f.v;
        segBtns.forEach((x) => x.classList.toggle('is-on', x === b));
        charger();
      },
    });
    segBtns.push(b);
    return b;
  }));

  const header = el('div', { className: 'pf-wbar' }, [
    el('div', { className: 'pf-dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]),
    el('h3', { textContent: 'Mon historique' }),
    el('span', { className: 'pf-sp' }),
    seg,
  ]);

  container.replaceChildren(header, el('div', { className: 'pf-c5-split' }, [listEl, detEl]));

  const afficherDetail = async (entree) => {
    selection = entree;
    if (!entree) {
      detEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Sélectionnez une saisie pour voir son détail.' }));
      return;
    }
    const d = entree.donnees;
    if (entree.type === 'anomalie') {
      detEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement du suivi…' }));
      try {
        const res = await getAnomalie(d.id);
        const a = res?.anomalie || d;
        const photosEl = a.photos?.length
          ? el('div', { className: 'pf-c5-ths' }, a.photos.map((ph) => el('span', { className: 'pf-c5-th is-lg' }, [
            el('img', { src: anomaliePhotoUrl(ph.id, { miniature: ph.aMiniature }), alt: ph.nomAffiche }),
          ])))
          : null;
        detEl.replaceChildren(
          el('h2', { textContent: a.description }),
          el('div', { className: 'pf-c5-det-sub', textContent: `Signalée le ${formatShortDate(a.creeLe)} à ${String(a.creeLe).slice(11, 16)} · ${a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : ''}${a.compteur != null ? ` · ${formatNumber(a.compteur)} km` : ''}` }),
          el('div', { className: 'pf-c5-det-grid' }, [
            el('div', {}, [
              photosEl,
              el('div', { className: 'pf-box' }, [
                el('h4', { textContent: 'Votre signalement' }),
                el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Catégorie' }), el('span', { textContent: CAT_ANOMALIE[a.categorie] || a.categorie })]),
                el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Ce que vous constatez' }), el('span', { textContent: a.description })]),
                el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Pouvez-vous rouler ?' }), el('span', { textContent: GRAVITE_LIB[a.gravite] || a.gravite })]),
              ]),
            ]),
            el('div', {}, [
              el('h4', { textContent: 'Suivi' }),
              buildTimelineAnomalie(a, gestionnaire),
            ]),
          ])
        );
      } catch {
        detEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger cette anomalie.' }));
      }
      return;
    }

    if (entree.type === 'facture') {
      const prenomGest = d.validePar || gestionnaire?.prenom || 'votre gestionnaire';
      const motif = d.precisionRefus || MOTIF_REFUS[d.motifRefus] || 'Facture refusée';
      detEl.replaceChildren(
        el('h2', { textContent: `${d.fournisseur || 'Facture'} · ${euros(d.montantCentimes)}` }),
        el('div', { className: 'pf-c5-det-sub', textContent: `Envoyée le ${formatShortDate(d.creeLe)} à ${String(d.creeLe).slice(11, 16)}` }),
        d.statut === 'refusee' ? el('div', { className: 'pf-c5-warn is-r' }, [
          iconAlert(),
          el('div', {}, [
            el('b', { textContent: `Refusée par ${prenomGest} le ${formatDayMonth(d.misAJourLe)}` }),
            el('span', { textContent: `Motif : ${motif}. Elle ne compte dans aucun coût.` }),
          ]),
        ]) : null,
        el('div', { className: 'pf-c5-det-grid' }, [
          el('div', {}, [
            el('img', { className: 'pf-c5-fact-img', src: factureFichierUrl(d.id, { miniature: d.aMiniature }), alt: d.fournisseur || 'Facture' }),
          ]),
          el('div', { className: 'pf-box' }, [
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Statut' }), el('span', { textContent: STATUT_FACTURE[d.statut]?.label || d.statut })]),
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Véhicule' }), el('span', { textContent: d.vehicule ? `${d.vehicule.marque} ${d.vehicule.modele}` : '—' })]),
            el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Envoyée à' }), el('span', { textContent: gestionnaire?.prenom || 'Votre gestionnaire' })]),
          ]),
        ]),
        d.statut === 'refusee' ? el('p', { className: 'pf-hlp', textContent: 'Une erreur de photo ? Envoyez la bonne facture depuis l’accueil, elle repart en vérification.' }) : null
      );
      return;
    }

    if (entree.type === 'plein') {
      detEl.replaceChildren(
        el('h2', { textContent: `Plein · ${euros(d.montantCentimes)}` }),
        el('div', { className: 'pf-c5-det-sub', textContent: `${formatShortDate(d.pleinLe)} à ${String(d.pleinLe).slice(11, 16)}` }),
        el('div', { className: 'pf-box' }, [
          el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Quantité' }), el('span', { textContent: `${String(d.litres).replace('.', ',')} L` })]),
          el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Montant TTC' }), el('span', { textContent: euros(d.montantCentimes) })]),
          d.station ? el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Station' }), el('span', { textContent: d.station })]) : null,
          d.compteur != null ? el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Compteur' }), el('span', { textContent: `${formatNumber(d.compteur)} km` })]) : null,
          d.consoL100 != null ? el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Consommation' }), el('span', { textContent: `${String(d.consoL100).replace('.', ',')} L/100 km` })]) : null,
        ])
      );
      return;
    }

    detEl.replaceChildren(
      el('h2', { textContent: `Kilométrage · ${formatNumber(d.valeurEffective)} km` }),
      el('div', { className: 'pf-c5-det-sub', textContent: `${formatShortDate(d.releveLe)} à ${String(d.releveLe).slice(11, 16)}` }),
      el('div', { className: 'pf-box' }, [
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Compteur saisi' }), el('span', { textContent: `${formatNumber(d.valeur)} km` })]),
        d.ecart != null ? el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Écart' }), el('span', { textContent: `${d.ecart >= 0 ? '+' : ''}${formatNumber(d.ecart)} km` })]) : null,
        el('div', { className: 'pf-ln' }, [el('span', { textContent: 'Statut' }), el('span', { textContent: d.statut === 'a_verifier' ? 'À vérifier' : 'Validé' })]),
      ])
    );
  };

  const charger = () => {
    listEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    listHistoriqueMine(filtre).then((data) => {
      if (signal?.aborted) return;
      gestionnaire = data.gestionnaire || null;
      const entrees = data.entrees || [];
      if (entrees.length === 0) {
        listEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Aucune saisie dans cette catégorie.' }));
        afficherDetail(null);
        return;
      }
      listEl.replaceChildren();
      let dernierGroupe = '';
      const btns = [];
      entrees.forEach((e, idx) => {
        const g = groupeJour(e.date);
        if (g !== dernierGroupe) {
          dernierGroupe = g;
          listEl.appendChild(el('div', { className: 'pf-c5-group', textContent: g }));
        }
        const r = resumeEntree(e);
        const btn = el('button', {
          type: 'button',
          className: `pf-c5-it${idx === 0 ? ' is-on' : ''}`,
          onClick: () => {
            btns.forEach((x) => x.classList.toggle('is-on', x === btn));
            afficherDetail(e);
          },
        }, [
          iconeType(e.type),
          el('div', {}, [el('b', { textContent: r.titre }), el('span', { className: 'pf-c5-m', textContent: r.sous })]),
          r.pill ? el('span', { className: `pf-c5-pill ${r.pill.cls}`, textContent: r.pill.label }) : el('span'),
        ]);
        btns.push(btn);
        listEl.appendChild(btn);
      });
      afficherDetail(entrees[0]);
    }).catch(() => {
      listEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger votre historique.' }));
    });
  };
  charger();
}

// ----------------------------------------- S8 : Mon véhicule (ordinateur)

export function renderMonVehiculeDesktop(container, ctx) {
  const { signal } = ctx;
  const body = el('div', { className: 'pf-cwb' }, [el('p', { className: 'pf-mut2', textContent: 'Chargement…' })]);
  const btnAnomalie = el('button', { type: 'button', className: 'pf-btn is-quiet', textContent: 'Signaler une anomalie', hidden: true });
  const header = el('div', { className: 'pf-wbar' }, [
    el('div', { className: 'pf-dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]),
    el('h3', { textContent: 'Mon véhicule' }),
    el('span', { className: 'pf-sp' }),
    btnAnomalie,
  ]);
  container.replaceChildren(header, body);

  Promise.all([getMonVehicule(), listMesEcheances().catch(() => ({ echeances: [] })), listerIdsDocumentsHorsLigne()]).then(([data, echData, offlineIds]) => {
    if (signal?.aborted) return;
    const v = data?.vehicule;
    if (!v) {
      body.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Aucun véhicule ne vous est affecté.' }));
      return;
    }
    btnAnomalie.hidden = false;
    btnAnomalie.onclick = () => openAnomalieSheet({ vehicule: v, mobile: false });

    const ouvrirDoc = async (doc) => {
      if (!navigator.onLine) {
        const local = await lireDocumentHorsLigne(doc.id);
        if (local?.blob) {
          const url = URL.createObjectURL(local.blob);
          window.open(url, '_blank', 'noopener');
          window.setTimeout(() => URL.revokeObjectURL(url), 60000);
          return;
        }
      }
      openDocumentPreviewSheet(doc);
      // Mise en cache locale en arrière-plan pour la prochaine ouverture hors ligne.
      fetchBlobApi(documentDownloadUrl(doc.id)).then(({ blob }) => cacherDocumentHorsLigne(doc.id, doc, blob)).catch(() => {});
    };

    const echeances = (echData?.echeances || []).filter((e) => e.statut !== 'fait').slice(0, 6);
    const ligneDoc = (doc) => {
      const badge = documentBadge(doc.mime);
      const dispo = offlineIds.has(doc.id) ? 'disponible hors ligne' : (doc.dateExpiration ? `valable jusqu’au ${formatShortDate(doc.dateExpiration)}` : formatShortDate(doc.creeLe));
      return el('button', { type: 'button', className: 'pf-ln pf-ln-btn', onClick: () => ouvrirDoc(doc) }, [
        el('span', {}, [el('span', { className: `pf-doc-tag ${badge.css}`, textContent: badge.label }), ' ', doc.nomAffiche]),
        el('span', { className: 'pf-mut2', textContent: dispo }),
      ]);
    };

    body.replaceChildren(
      el('div', { className: 'pf-myv' }, [
        el('div', { className: 'pf-pic' }, [iconVanIllustration()]),
        el('div', {}, [
          el('b', { textContent: `${v.marque} ${v.modele}` }),
          el('div', { className: 'pf-vm' }, [buildPlaque(v.plaque, v.paysPlaque)]),
          el('span', { className: 'pf-mut2', textContent: `${formatNumber(v.kilometrage)} km` }),
        ]),
        el('span', { className: 'pf-okv', textContent: v.statut === 'en_atelier' ? 'En atelier' : 'Véhicule en règle' }),
      ]),
      el('div', { className: 'pf-two' }, [
        el('div', { className: 'pf-box' }, [
          el('h4', { textContent: 'Échéances' }),
          ...(echeances.length
            ? echeances.map((e) => el('div', { className: 'pf-ln' }, [
              el('span', { textContent: titreEcheance(e) }),
              el('span', { className: 'pf-mut2', textContent: e.dateEcheance ? formatShortDate(e.dateEcheance) : (e.kmEcheance ? `à ${formatNumber(e.kmEcheance)} km` : '—') }),
            ]))
            : [el('p', { className: 'pf-mut2', textContent: 'Aucune échéance à venir.' })]),
        ]),
        el('div', { className: 'pf-box' }, [
          el('h4', { textContent: 'Documents du véhicule' }),
          ...(data.documentsVehicule?.length ? data.documentsVehicule.map(ligneDoc) : [el('p', { className: 'pf-mut2', textContent: 'Aucun document.' })]),
          el('h4', { textContent: 'Mes documents' }),
          ...(data.mesDocuments?.length ? data.mesDocuments.map(ligneDoc) : [el('p', { className: 'pf-mut2', textContent: 'Aucun document.' })]),
        ]),
      ]),
      el('p', { className: 'pf-hlp', textContent: 'Les documents s’ouvrent même sans réseau : utile lors d’un contrôle.' })
    );
  }).catch(() => {
    body.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger les informations du véhicule.' }));
  });
}

// ----------------------------------------- SM9 / SM10 : Mon historique (mobile)

export function renderHistoriqueConducteurMobile(container, ctx) {
  const { signal, onBack } = ctx;
  let filtre = 'tout';
  let gestionnaire = null;

  const listHost = el('div');
  const chips = [
    { v: 'tout', l: 'Tout' },
    { v: 'kilometrage', l: 'Kilométrage' },
    { v: 'pleins', l: 'Pleins' },
    { v: 'factures', l: 'Factures' },
    { v: 'anomalies', l: 'Anomalies' },
  ];
  const chipBtns = [];
  const barChips = el('div', { className: 'pf-c5-chips' }, chips.map((c) => {
    const b = el('button', {
      type: 'button',
      className: `pf-c5-chip${c.v === filtre ? ' is-on' : ''}`,
      textContent: c.l,
      onClick: () => {
        filtre = c.v;
        chipBtns.forEach((x) => x.classList.toggle('is-on', x === b));
        charger();
      },
    });
    chipBtns.push(b);
    return b;
  }));

  const afficherSuiviAnomalie = async (anomalieId) => {
    container.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    try {
      const res = await getAnomalie(anomalieId);
      const a = res.anomalie;
      container.replaceChildren(
        el('div', { className: 'pf-mhead' }, [
          el('button', { type: 'button', className: 'pf-mback', textContent: '‹ Historique', onClick: () => renderListe() }),
          el('h2', { textContent: a.description }),
          el('p', { textContent: `Signalée le ${formatShortDate(a.creeLe)} à ${String(a.creeLe).slice(11, 16)}` }),
        ]),
        el('div', { className: 'pf-mgrp' }, [el('div', { className: 'pf-mpad' }, [buildTimelineAnomalie(a, gestionnaire)])]),
        el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [el('span', { textContent: 'Peut rouler ?' }), el('b', { textContent: GRAVITE_LIB[a.gravite] || a.gravite })]),
          a.compteur != null ? el('div', { className: 'pf-mrow' }, [el('span', { textContent: 'Compteur' }), el('b', { textContent: `${formatNumber(a.compteur)} km` })]) : null,
        ])
      );
    } catch {
      renderListe();
    }
  };

  const renderListe = () => {
    container.replaceChildren(
      el('div', { className: 'pf-mhead' }, [
        onBack ? el('button', { type: 'button', className: 'pf-mback', textContent: '‹ Accueil', onClick: onBack }) : null,
        el('h2', { textContent: 'Mon historique' }),
      ]),
      barChips,
      listHost
    );
    charger();
  };

  const charger = () => {
    listHost.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    listHistoriqueMine(filtre).then((data) => {
      if (signal?.aborted) return;
      gestionnaire = data.gestionnaire || null;
      const entrees = data.entrees || [];
      if (entrees.length === 0) {
        listHost.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Aucune saisie pour le moment.' }));
        return;
      }
      listHost.replaceChildren();
      let gActuel = '';
      let grp = null;
      entrees.forEach((e) => {
        const g = groupeJour(e.date);
        if (g !== gActuel) {
          gActuel = g;
          listHost.appendChild(el('div', { className: 'pf-mgrp-title', textContent: g }));
          grp = el('div', { className: 'pf-mgrp' });
          listHost.appendChild(grp);
        }
        const r = resumeEntree(e);
        const row = el('button', {
          type: 'button',
          className: 'pf-mrow pf-mrow-btn',
          onClick: () => {
            if (e.type === 'anomalie') afficherSuiviAnomalie(e.donnees.id);
            else if (e.type === 'amende') openAmendeConducteurModal(e.donnees, ctx?.entreprise?.nom, gestionnaire);
          },
        }, [
          iconeType(e.type),
          el('div', { className: 'pf-mrow-txt' }, [el('b', { textContent: r.titre }), el('span', { textContent: r.sous })]),
          r.pill ? el('span', { className: `pf-c5-pill ${r.pill.cls}`, textContent: r.pill.label }) : null,
        ]);
        grp.appendChild(row);
      });
    }).catch(() => {
      listHost.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger votre historique.' }));
    });
  };

  renderListe();
}

// ----------------------------------------- SM11 / SM12 : Mes factures (mobile)

export function renderMesFacturesMobile(container, ctx) {
  const { signal } = ctx;
  let gestionnaire = null;

  const afficherDetailFacture = (f) => {
    const prenomGest = f.validePar || gestionnaire?.prenom || 'votre gestionnaire';
    const motif = f.precisionRefus || MOTIF_REFUS[f.motifRefus] || 'Facture refusée';
    container.replaceChildren(
      el('div', { className: 'pf-mhead' }, [
        el('button', { type: 'button', className: 'pf-mback', textContent: '‹ Mes factures', onClick: () => charger() }),
        el('h2', { textContent: euros(f.montantCentimes) }),
        el('p', { textContent: `${f.fournisseur || 'Facture'} · ${formatDayMonth(f.creeLe)}` }),
      ]),
      f.statut === 'refusee' ? el('div', { className: 'pf-c5-warn is-r' }, [
        iconAlert(),
        el('div', {}, [
          el('b', { textContent: `Refusée par ${prenomGest}` }),
          el('span', { textContent: motif }),
        ]),
      ]) : null,
      el('div', { className: 'pf-mpad' }, [
        el('img', { className: 'pf-c5-fact-img', src: factureFichierUrl(f.id, { miniature: f.aMiniature }), alt: f.fournisseur || 'Facture' }),
      ]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [el('span', { textContent: 'Envoyée' }), el('b', { textContent: `${formatDayMonth(f.creeLe)} à ${String(f.creeLe).slice(11, 16)}` })]),
        el('div', { className: 'pf-mrow' }, [el('span', { textContent: 'Statut' }), el('b', { textContent: STATUT_FACTURE[f.statut]?.label || f.statut })]),
      ]),
      f.statut === 'refusee' ? el('p', { className: 'pf-hlp pf-c5-center', textContent: 'Elle ne compte dans aucun coût.' }) : null
    );
  };

  const charger = () => {
    container.replaceChildren(
      el('div', { className: 'pf-mhead pf-mhead-row' }, [
        el('div', {}, [el('h2', { textContent: 'Mes factures' })]),
        el('button', {
          type: 'button',
          className: 'pf-mbtn',
          textContent: '＋',
          'aria-label': 'Envoyer une facture',
          onClick: () => openFactureConducteurSheet({ gestionnaire, mobile: true, onSaved: charger }),
        }),
      ]),
      el('p', { className: 'pf-mut2', textContent: 'Chargement…' })
    );

    listFacturesMine().then((data) => {
      if (signal?.aborted) return;
      gestionnaire = data.gestionnaire || null;
      const factures = data.factures || [];
      const grp = el('div', { className: 'pf-mgrp' }, factures.length
        ? factures.map((f) => {
          const st = STATUT_FACTURE[f.statut] || { label: 'À vérifier', cls: 'is-a' };
          return el('button', {
            type: 'button',
            className: 'pf-mrow pf-mrow-btn',
            onClick: () => afficherDetailFacture(f),
          }, [
            el('div', { className: 'pf-mrow-txt' }, [
              el('b', { textContent: `${f.fournisseur || 'Facture'} · ${euros(f.montantCentimes)}` }),
              el('span', { textContent: `${formatDayMonth(f.creeLe)}${f.validePar ? ` · par ${f.validePar}` : ' · lue automatiquement'}` }),
            ]),
            el('span', { className: `pf-c5-pill ${st.cls}`, textContent: st.label }),
          ]);
        })
        : [el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mut2', textContent: 'Aucune facture envoyée.' })])]);

      container.replaceChildren(
        el('div', { className: 'pf-mhead pf-mhead-row' }, [
          el('div', {}, [el('h2', { textContent: 'Mes factures' })]),
          el('button', {
            type: 'button',
            className: 'pf-mbtn',
            textContent: '＋',
            'aria-label': 'Envoyer une facture',
            onClick: () => openFactureConducteurSheet({ gestionnaire, mobile: true, onSaved: charger }),
          }),
        ]),
        grp
      );
    }).catch(() => {
      container.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger vos factures.' }));
    });
  };
  charger();
}

// ----------------------------------------- SM1 : Guide d'installation (mobile)

export function renderGuideInstallationMobile(container, { user, entreprise, onDone }) {
  const android = canInstallAndroid();
  container.replaceChildren(
    el('div', { className: 'pf-mhead' }, [
      el('h2', { textContent: `Bienvenue ${user.prenom}` }),
      el('p', { textContent: entreprise?.nom || 'Prime Fleet' }),
    ]),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mpad' }, [
        el('div', { className: 'pf-c5-inst' }, [
          iconLogo(),
          el('div', {}, [
            el('b', { textContent: 'Installez Prime Fleet' }),
            el('span', { textContent: 'Elle s’ouvrira comme une application, en plein écran, depuis votre écran d’accueil.' }),
          ]),
        ]),
        android
          ? el('button', {
            type: 'button',
            className: 'pf-mcta',
            textContent: 'Installer',
            onClick: async () => { await triggerAndroidInstall(); dismissInstallGuide(); onDone(); },
          })
          : el('div', {}, [
            el('div', { className: 'pf-c5-st' }, [el('i', { textContent: '1' }), el('span', {}, ['Touchez ', iconShare(), ' en bas de l’écran'])]),
            el('div', { className: 'pf-c5-st' }, [el('i', { textContent: '2' }), el('span', { textContent: 'Choisissez « Sur l’écran d’accueil »' })]),
            el('div', { className: 'pf-c5-st' }, [el('i', { textContent: '3' }), el('span', { textContent: 'Touchez « Ajouter »' })]),
          ]),
      ]),
    ]),
    el('button', {
      type: 'button',
      className: 'pf-btn is-quiet',
      textContent: 'Plus tard',
      onClick: () => { dismissInstallGuide(); onDone(); },
    }),
    el('p', { className: 'pf-hlp pf-c5-center', textContent: 'Vous pourrez l’installer depuis les Réglages.' })
  );
}

// ----------------------------------------- SM13 : Réglages du conducteur (mobile)

export function renderReglagesConducteurMobile(container, ctx) {
  const { user, entreprise, signal, onLogout } = ctx;
  container.replaceChildren(
    el('div', { className: 'pf-mhead' }, [el('h2', { textContent: 'Réglages' })]),
    el('p', { className: 'pf-mut2', textContent: 'Chargement…' })
  );

  getConducteurReglages().then(({ preferences, reglagesEntreprise, gestionnaire }) => {
    if (signal?.aborted) return;
    const etat = { ...preferences };
    const feedback = el('div', { className: 'pf-feedback', role: 'status' });
    const sauver = async () => {
      try {
        await saveConducteurReglages(etat);
        feedback.className = 'pf-feedback is-ok';
        feedback.textContent = 'Enregistré.';
      } catch (err) {
        feedback.className = 'pf-feedback is-err';
        feedback.textContent = err?.message || 'Impossible d’enregistrer.';
      }
    };

    const jours = reglagesEntreprise?.rappelKmJours ?? 3;
    const installee = isStandalone() || Boolean(preferences?.pwaInstalleeLe);

    container.replaceChildren(
      el('div', { className: 'pf-mhead' }, [el('h2', { textContent: 'Réglages' })]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-avatar', textContent: initiales(user.prenom, user.nom) }),
          el('div', { className: 'pf-mrow-txt' }, [
            el('b', { textContent: `${user.prenom} ${user.nom}` }),
            el('span', { textContent: user.email }),
          ]),
        ]),
      ]),
      el('div', { className: 'pf-mgrp-title', textContent: 'Mon gestionnaire' }),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('div', { className: 'pf-mrow-txt' }, [
            el('b', { textContent: gestionnaire?.prenom || 'Gestionnaire' }),
            el('span', { textContent: gestionnaire?.entrepriseNom || entreprise?.nom || '' }),
          ]),
          el('a', {
            className: 'pf-mbtn',
            href: gestionnaire?.telephone ? `tel:${gestionnaire.telephone}` : (gestionnaire?.email ? `mailto:${gestionnaire.email}` : '#'),
            textContent: 'Appeler',
          }),
        ]),
      ]),
      el('div', { className: 'pf-mgrp-title', textContent: 'E-mails' }),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('div', { className: 'pf-mrow-txt' }, [
            el('b', { textContent: 'Rappel du kilométrage' }),
            el('span', { textContent: `Après ${jours} jour${jours > 1 ? 's' : ''} sans saisie` }),
          ]),
          interrupteur(etat.emailRappelKm, (v) => { etat.emailRappelKm = v; sauver(); }, 'Rappel du kilométrage'),
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('div', { className: 'pf-mrow-txt' }, [el('b', { textContent: 'Réponses à mes signalements' })]),
          interrupteur(etat.emailReponsesAnomalies, (v) => { etat.emailReponsesAnomalies = v; sauver(); }, 'Réponses à mes signalements'),
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('div', { className: 'pf-mrow-txt' }, [
            el('b', { textContent: 'Mes échéances' }),
            el('span', { textContent: 'Permis, visite médicale' }),
          ]),
          interrupteur(etat.emailEcheances, (v) => { etat.emailEcheances = v; sauver(); }, 'Mes échéances'),
        ]),
      ]),
      el('div', { className: 'pf-mgrp-title', textContent: 'Application' }),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { textContent: installee ? 'Installée sur cet iPhone' : 'Installer sur l’écran d’accueil' }),
          !installee ? el('button', {
            type: 'button',
            className: 'pf-mbtn',
            textContent: 'Installer',
            onClick: () => renderGuideInstallationMobile(container, { user, entreprise, onDone: () => renderReglagesConducteurMobile(container, ctx) }),
          }) : null,
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('span', { textContent: 'Mot de passe' }),
          el('span', { className: 'pf-mut2', textContent: '••••••••' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-mrow pf-mrow-btn is-danger',
          textContent: 'Se déconnecter',
          onClick: async () => { await logout(); onLogout(); },
        }),
      ]),
      feedback
    );
  }).catch(() => {
    container.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Impossible de charger vos réglages.' }));
  });
}
