/* Prime Fleet — Accueil v2 : fenêtres de détail des widgets (W1–W13, WM1–WM3).
 * Animation FLIP depuis le rectangle du widget (360 ms / 280 ms ordinateur, 340 ms / 260 ms mobile),
 * piégeage du focus, chargement asynchrone sans bloquer l'animation, gestes sur place. */

import {
  documentDownloadUrl,
  exportCoutsUrl,
  getAccueilDetail,
  marquerEcheanceFaite,
  prendreEnChargeAnomalie,
  reglerAnomalie,
  relancerSaisies,
  telechargerApi,
  validerFacture,
} from '../api.js';
import {
  annulerAnimation,
  estMouvementReduit,
  fermerVersRect,
  fonduCroise,
  ouvrirDepuisRect,
} from '../animations.js';
import { isMobileViewport } from '../breakpoints.js';
import { buildPlaque, el, formatNumber } from '../format.js';
import { t } from '../i18n.js';
import {
  iconAlert,
  iconCalendar,
  iconCoins,
  iconInvoice,
  iconShield,
  iconSpeedometer,
  iconUsers,
  iconVehicle,
} from '../icons.js';
import {
  formatDateCourteFr,
  formatDateRdvFr,
  formatEurosDec,
  formatEurosEntiers,
  formatRelatifFr,
} from './accueil-v2-widgets.js';

const GRANDS_WIDGETS = new Set(['flotte', 'conducteurs', 'cout', 'kilometres', 'activite']);

const META_WIDGETS = {
  flotte: { titre: () => t('v2.flotte'), ic: iconVehicle, cls: 'is-blue', app: 'vehicules', btnOuvrir: () => t('v2.ouvrir_vehicules') },
  conducteurs: { titre: () => t('v2.conducteurs'), ic: iconUsers, cls: 'is-indigo', app: 'conducteurs', btnOuvrir: () => t('v2.ouvrir_conducteurs') },
  cout: { titre: () => t('v2.cout_reel', { mois: '' }).replace(/\s*·\s*$/, ''), ic: iconCoins, cls: 'is-green', app: 'couts', btnOuvrir: () => t('v2.ouvrir_couts') },
  rendez_vous: { titre: () => t('v2.rdv_pris'), ic: iconCalendar, cls: 'is-red', app: 'echeances', btnOuvrir: () => t('v2.ouvrir_echeances') },
  kilometres: { titre: () => t('v2.km_mois', { mois: '' }).replace(/\s*·\s*$/, ''), ic: iconSpeedometer, cls: 'is-teal', app: 'vehicules', btnOuvrir: () => t('v2.ouvrir_vehicules') },
  factures: { titre: () => t('v2.factures_a_verifier'), ic: iconInvoice, cls: 'is-amber', app: 'couts', btnOuvrir: () => t('v2.ouvrir_factures') },
  activite: { titre: () => t('v2.activite_conducteurs'), ic: iconAlert, cls: 'is-dark', app: 'accueil', btnOuvrir: () => t('v2.ouvrir_activite') },
  anomalies: { titre: () => t('v2.anomalies'), ic: iconAlert, cls: 'is-orange', app: 'accueil', btnOuvrir: () => t('v2.ouvrir_activite') },
  amendes_sinistres: { titre: () => t('v2.amendes_sinistres'), ic: iconShield, cls: 'is-pink', app: 'sinistres', btnOuvrir: () => t('v2.ouvrir_sinistres') },
  saisies: { titre: () => t('v2.km_non_saisi'), ic: iconSpeedometer, cls: 'is-blue', app: 'conducteurs', btnOuvrir: () => t('v2.ouvrir_conducteurs') },
  abonnement: { titre: () => t('v2.abonnement'), ic: iconCoins, cls: 'is-blue', app: 'reglages', btnOuvrir: () => t('v2.ouvrir_reglages') },
  mon_vehicule: { titre: () => t('v2.mon_vehicule'), ic: iconVehicle, cls: 'is-blue', app: 'mon-vehicule', btnOuvrir: () => t('v2.saisir_km') },
  mes_kilometres: { titre: () => t('v2.mes_km', { mois: '' }).replace(/\s*·\s*$/, ''), ic: iconSpeedometer, cls: 'is-teal', app: 'historique', btnOuvrir: () => t('v2.saisir_km') },
};

const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_MINI = ['janv', 'fév', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
const JOURS_COURTS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

function moisLong(ym) {
  const m = Number.parseInt(String(ym || '').slice(5, 7), 10) - 1;
  return MOIS_LONGS[m] ?? '';
}

function moisMini(ym) {
  const m = Number.parseInt(String(ym || '').slice(5, 7), 10) - 1;
  return MOIS_MINI[m] ?? '';
}

function emettreChangement(nom) {
  window.dispatchEvent(new CustomEvent(nom));
}

let instanceActive = null;

export function fermerDetailWidget({ immediate = false, depuisPopstate = false } = {}) {
  if (!instanceActive) return Promise.resolve();
  const inst = instanceActive;
  instanceActive = null;

  inst.controller.abort();
  const { overlay, pop, sourceBtn, stageEl, mobile, historyPushed } = inst;

  if (historyPushed && !depuisPopstate && window.history.state?.pfV2Detail) {
    try {
      window.history.back();
    } catch {
      // Ignore si l'historique ne peut pas reculer.
    }
  }

  overlay.classList.remove('is-open');
  stageEl?.classList.remove('is-v2-dim');
  pop.classList.add('is-ghost');

  const nettoyer = () => {
    annulerAnimation(pop);
    overlay.remove();
    pop.remove();
    sourceBtn?.classList.remove('is-detail-source');
    if (sourceBtn && sourceBtn.isConnected) {
      sourceBtn.focus({ preventScroll: true });
    }
  };

  if (immediate) {
    nettoyer();
    return Promise.resolve();
  }

  // Recalcule le rectangle actuel du widget au moment de la fermeture (ANIMATIONS.md §5).
  const targetRect = sourceBtn && sourceBtn.isConnected ? sourceBtn.getBoundingClientRect() : null;
  return fermerVersRect(pop, targetRect, {
    dureeVar: mobile ? '--pf-dur-zoom' : '--pf-dur-flip-out',
    dureeSecours: mobile ? 260 : 280,
    courbeVar: '--pf-ease-flip-out',
    courbeSecours: 'cubic-bezier(.4, 0, .6, 1)',
  }).finally(nettoyer);
}

function attacherPiegeFocus(dialogEl, signal) {
  dialogEl.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Tab') return;
    const focusables = Array.from(dialogEl.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((n) => n.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }, { signal });
}

function attacherGlisserFermetureMobile(pop, onFermer, signal) {
  let startY = null;
  let startTime = 0;
  let deltaY = 0;

  pop.addEventListener('touchstart', (ev) => {
    const body = pop.querySelector('.pf-v2-pop-body');
    if (body && body.scrollTop > 0) return;
    startY = ev.touches[0]?.clientY ?? null;
    startTime = performance.now();
    deltaY = 0;
  }, { passive: true, signal });

  pop.addEventListener('touchmove', (ev) => {
    if (startY === null) return;
    const y = ev.touches[0]?.clientY ?? startY;
    deltaY = Math.max(0, y - startY);
    if (deltaY > 4) {
      pop.style.setProperty('transform', `translateY(${Math.round(deltaY)}px)`);
    }
  }, { passive: true, signal });

  pop.addEventListener('touchend', () => {
    if (startY === null) return;
    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = deltaY / elapsed;
    startY = null;
    pop.style.removeProperty('transform');
    if (deltaY >= 80 || velocity >= 0.65) {
      onFermer();
    }
  }, { passive: true, signal });
}

function kpiCard(label, val, cls = '') {
  return el('div', { className: `pf-v2-k-card ${cls}` }, [
    el('small', { textContent: label }),
    el('b', { textContent: String(val) }),
  ]);
}

function squeletteChargement() {
  const mk = (w) => {
    const d = el('div', { className: 'pf-v2-skel' });
    d.style.setProperty('--v2-w', w);
    return d;
  };
  return el('div', {}, [mk('45%'), mk('100%'), mk('92%'), mk('85%'), mk('70%')]);
}

// ============================================================================
// Rendu du contenu de chacune des 11 + 2 fenêtres de détail
// ============================================================================

function renderDetailContenu(widget, data, { bodyEl, headExtraEl, footEl, titleEl, actions }) {
  const ro = Boolean(data.lectureSeule);
  const { fermerPuisOuvrir, recharger } = actions;

  headExtraEl.textContent = '';

  const btnOuvrir = (label, appId, opts = {}) => el('button', {
    type: 'button',
    className: 'pf-btn',
    textContent: label,
    onClick: () => fermerPuisOuvrir(appId, opts),
  });

  // --- W1 : Flotte ---
  if (widget === 'flotte') {
    titleEl.textContent = `${t('v2.flotte')} · ${data.total} ${data.total > 1 ? t('v2.vehicules') : t('v2.vehicule')}`;
    const children = [
      el('div', { className: 'pf-v2-k' }, [
        kpiCard('En service', data.enService.length, 'is-g'),
        kpiCard('En atelier', data.enAtelier.length, 'is-a'),
        kpiCard('Libre', data.libres.length),
        kpiCard('Kilométrage moyen', `${formatNumber(data.kmMoyen)} km`),
      ]),
    ];
    if (data.enService.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `En service · ${data.enService.length}` }));
      for (const v of data.enService.slice(0, 6)) {
        const ech = v.prochaineEcheance;
        const badgeTxt = ech ? (ech.rdvLe ? `${ech.nom} ${formatDateCourteFr(ech.rdvLe)}` : `${ech.nom}${ech.dateEcheance ? ` ${formatDateCourteFr(ech.dateEcheance)}` : ''}`) : 'À jour';
        children.push(el('div', { className: 'pf-v2-r' }, [
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: `${v.marque} ${v.modele}` }), el('span', { className: 'pf-v2-r-sub', textContent: v.conducteur || '' })]),
          buildPlaque(v.plaque, v.paysPlaque),
          el('span', { className: 'pf-v2-r-num', textContent: `${formatNumber(v.kilometrage)} km` }),
          el('span', { className: `pf-v2-pill-tag${ech ? ' is-a' : ''}`, textContent: badgeTxt }),
        ]));
      }
      if (data.enService.length > 6) {
        children.push(el('div', { className: 'pf-v2-r' }, [el('span', { className: 'pf-v2-r-sub', textContent: `+ ${data.enService.length - 6} autres véhicules en service` })]));
      }
    }
    if (data.enAtelier.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `En atelier · ${data.enAtelier.length}` }));
      for (const v of data.enAtelier) {
        children.push(el('div', { className: 'pf-v2-r' }, [
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: `${v.marque} ${v.modele}` }), el('span', { className: 'pf-v2-r-sub', textContent: `depuis le ${formatDateCourteFr(v.depuisLe)}` })]),
          buildPlaque(v.plaque, v.paysPlaque),
          el('span', { className: 'pf-v2-r-num', textContent: `${formatNumber(v.kilometrage)} km` }),
          el('span', { className: 'pf-v2-pill-tag is-a', textContent: v.anomalieCategorie || 'Atelier' }),
        ]));
      }
    }
    if (data.libres.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `Libre · ${data.libres.length}` }));
      for (const v of data.libres) {
        children.push(el('div', { className: 'pf-v2-r' }, [
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: `${v.marque} ${v.modele}` }), el('span', { className: 'pf-v2-r-sub', textContent: 'Sans conducteur' })]),
          buildPlaque(v.plaque, v.paysPlaque),
          el('span', { className: 'pf-v2-r-num', textContent: `${formatNumber(v.kilometrage)} km` }),
          el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: t('v2.affecter'), onClick: () => fermerPuisOuvrir('vehicules') }),
        ]));
      }
    }
    bodyEl.replaceChildren(...children);
    footEl.replaceChildren(
      el('span', { textContent: 'Classés par état, puis par échéance la plus proche' }),
      el('span', { className: 'pf-v2-sp' }),
      el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: '＋ Véhicule', onClick: () => fermerPuisOuvrir('vehicules', { openNewVehicle: true }) }),
      btnOuvrir(t('v2.ouvrir_vehicules'), 'vehicules'),
    );
    return;
  }

  // --- W2 : Conducteurs ---
  if (widget === 'conducteurs') {
    titleEl.textContent = `${t('v2.conducteurs')} · ${data.total}`;
    const av = (c) => {
      const i = el('i', { className: 'pf-v2-av-item', textContent: c.initiales });
      i.style.setProperty('--v2-bg', c.couleur);
      return i;
    };
    const children = [];
    if (data.actifs.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `Actifs · ${data.actifs.length}` }));
      for (const c of data.actifs.slice(0, 6)) {
        const alerteTxt = c.alerte
          ? (c.alerte.type === 'echeance' ? `${c.alerte.nom} avant le ${formatDateCourteFr(c.alerte.date)}` : `Pas de relevé depuis ${c.alerte.jours} jours`)
          : '—';
        children.push(el('div', { className: 'pf-v2-r' }, [
          av(c),
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: c.nom }), el('span', { className: 'pf-v2-r-sub', textContent: `${c.vehicule || ''}${c.permis ? ` · Permis ${c.permis}` : ''}` })]),
          el('span', { className: 'pf-v2-r-sub', textContent: c.dernierReleve ? formatRelatifFr(c.dernierReleve) : '—' }),
          el('span', { className: `pf-v2-r-num${c.alerte ? ' is-a' : ''}`, textContent: alerteTxt }),
        ]));
      }
      if (data.actifs.length > 6) {
        children.push(el('div', { className: 'pf-v2-r' }, [el('span', { className: 'pf-v2-r-sub', textContent: `+ ${data.actifs.length - 6} autres conducteurs actifs` })]));
      }
    }
    if (data.enConge.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `En congé · ${data.enConge.length}` }));
      for (const c of data.enConge) {
        children.push(el('div', { className: 'pf-v2-r' }, [
          av(c),
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: c.nom }), el('span', { className: 'pf-v2-r-sub', textContent: c.vehicule ? `${c.vehicule}${c.vehiculeStatut === 'en_atelier' ? ' en atelier' : ''}` : 'En congé' })]),
        ]));
      }
    }
    if (data.sansVehicule.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `Sans véhicule · ${data.sansVehicule.length}` }));
      for (const c of data.sansVehicule) {
        children.push(el('div', { className: 'pf-v2-r' }, [
          av(c),
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: c.nom }), el('span', { className: 'pf-v2-r-sub', textContent: c.permis ? `Permis ${c.permis}` : 'Actif' })]),
          el('button', {
            type: 'button',
            className: 'pf-btn is-secondary',
            disabled: ro,
            textContent: data.vehiculeLibreSuggere ? `Affecter ${data.vehiculeLibreSuggere.nom}` : t('v2.affecter'),
            onClick: () => fermerPuisOuvrir('conducteurs'),
          }),
        ]));
      }
    }
    bodyEl.replaceChildren(...children);
    footEl.replaceChildren(
      el('span', { textContent: 'Dernier relevé de kilométrage envoyé depuis l’application conducteur' }),
      el('span', { className: 'pf-v2-sp' }),
      el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: '＋ Conducteur', onClick: () => fermerPuisOuvrir('conducteurs', { openNewDriver: true }) }),
      btnOuvrir(t('v2.ouvrir_conducteurs'), 'conducteurs'),
    );
    return;
  }

  // --- W3 : Coût réel du mois / année ---
  if (widget === 'cout') {
    const estAnnee = data.periode === 'annee';
    titleEl.textContent = estAnnee ? `Coût réel · ${data.annee}` : `Coût réel · ${moisLong(data.mois)}`;
    headExtraEl.appendChild(el('div', { className: 'pf-v2-seg' }, [
      el('button', { type: 'button', className: estAnnee ? '' : 'is-on', textContent: 'Mois', onClick: () => recharger('mois') }),
      el('button', { type: 'button', className: estAnnee ? 'is-on' : '', textContent: 'Année', onClick: () => recharger('annee') }),
    ]));

    const varTxt = data.variationPct !== null ? `${data.variationPct > 0 ? '+' : ''}${data.variationPct} %` : '—';
    const barCols = (data.barres || []).map((b) => {
      const bar = el('i', { className: 'pf-v2-big-bar' });
      bar.style.setProperty('--v2-h', `${b.pct || 8}%`);
      return el('div', { className: `pf-v2-big-col${b.courant ? ' is-cur' : ''}` }, [
        el('b', { textContent: formatEurosEntiers(b.totalCentimes) }),
        bar,
        el('em', { textContent: moisMini(b.mois) }),
      ]);
    });

    const catLabels = { carburant: [t('v2.carburant'), 'is-carb'], assurance: [t('v2.assurance'), 'is-assu'], entretien: [t('v2.entretien'), 'is-entr'], reparations: [t('v2.reparations'), 'is-repa'] };
    const catRows = (data.categories || []).map((c) => {
      const [lbl, cls] = catLabels[c.cle] || [c.cle, 'is-carb'];
      return el('div', { className: 'pf-v2-r' }, [
        el('i', { className: `pf-v2-cl-dot ${cls}` }),
        el('div', { className: 'pf-v2-r-main' }, [el('span', { textContent: lbl })]),
        el('span', { className: 'pf-v2-r-num', textContent: formatEurosEntiers(c.centimes) }),
        el('span', { className: 'pf-v2-r-sub', textContent: `${c.pourcent} %` }),
      ]);
    });

    const vehRows = (data.vehicules || []).slice(0, 6).map((v) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: v.nom }), el('span', { className: 'pf-v2-r-sub', textContent: v.plaque })]),
      el('span', { className: 'pf-v2-r-sub', textContent: v.km !== null ? `${formatNumber(v.km)} km` : '—' }),
      el('span', { className: 'pf-v2-r-num', textContent: formatEurosEntiers(v.coutCentimes) }),
      el('span', { className: 'pf-v2-r-num', textContent: v.coutKmCentimes !== null ? formatEurosDec(v.coutKmCentimes) : '—' }),
    ]));

    bodyEl.replaceChildren(
      el('div', { className: 'pf-v2-k' }, [
        kpiCard(estAnnee ? 'Total annuel' : 'Total du mois', formatEurosEntiers(data.totalCentimes)),
        kpiCard('Coût moyen', data.coutKmMoyenCentimes !== null ? `${formatEurosDec(data.coutKmMoyenCentimes)}/km` : '—'),
        kpiCard(`Par rapport à ${moisLong(data.moisPrecedent)}`, varTxt, data.variationPct !== null && data.variationPct <= 0 ? 'is-g' : ''),
        kpiCard('Factures lues', data.facturesLues),
      ]),
      el('div', { className: 'pf-v2-two' }, [
        el('div', {}, [
          el('div', { className: 'pf-v2-g', textContent: estAnnee ? 'Mois de l’année' : 'Six derniers mois' }),
          el('div', { className: 'pf-v2-big' }, barCols),
          el('div', { className: 'pf-v2-g', textContent: 'Par catégorie' }),
          ...catRows,
        ]),
        el('div', {}, [
          el('div', { className: 'pf-v2-g' }, [el('span', { textContent: 'Par véhicule' }), el('span', { textContent: 'km · coût · €/km' })]),
          ...(vehRows.length > 0 ? vehRows : [el('p', { className: 'pf-v2-s', textContent: t('v2.aucune_depense') })]),
        ]),
      ]),
    );
    // Téléchargement par fetch (en-tête X-Requested-With) : une navigation directe serait refusée (ORIGIN_REFUSED).
    const btnExporter = el('button', {
      type: 'button',
      className: 'pf-btn is-secondary',
      textContent: 'Exporter',
      onClick: async () => {
        btnExporter.disabled = true;
        try {
          await telechargerApi(exportCoutsUrl({
            periode: estAnnee ? 'annee' : 'mois',
            annee: data.annee,
            mois: estAnnee ? null : data.mois,
            contenu: 'depenses',
            format: 'csv',
            justificatifs: false,
          }), 'export-couts.csv');
        } catch {
          // L'échec est sans effet sur la fenêtre : le bouton redevient utilisable.
        } finally {
          btnExporter.disabled = false;
        }
      },
    });
    footEl.replaceChildren(
      el('span', { textContent: 'Montants TTC des factures validées et des dépenses saisies' }),
      el('span', { className: 'pf-v2-sp' }),
      btnExporter,
      btnOuvrir(t('v2.ouvrir_couts'), 'couts'),
    );
    return;
  }

  // --- W4 : Rendez-vous pris ---
  if (widget === 'rendez_vous') {
    titleEl.textContent = `${t('v2.rdv_pris')} · ${data.total}`;
    const rows = (data.items || []).map((it) => {
      const d = new Date(String(it.rdvLe).replace(' ', 'T'));
      const btnFait = el('button', {
        type: 'button',
        className: 'pf-btn',
        disabled: ro,
        textContent: t('v2.marquer_fait'),
        onClick: async () => {
          btnFait.disabled = true;
          try {
            await marquerEcheanceFaite({ id: it.id, fait_le: new Date().toISOString().slice(0, 10) });
            emettreChangement('pf:echeances-changed');
            recharger();
          } catch {
            btnFait.disabled = false;
          }
        },
      });
      return el('div', { className: 'pf-v2-r' }, [
        el('div', { className: 'pf-v2-dt' }, [el('small', { textContent: JOURS_COURTS[d.getDay()] || '' }), el('b', { textContent: String(d.getDate()) })]),
        el('div', { className: 'pf-v2-r-main' }, [
          el('b', { textContent: `${it.titre}${it.cible ? ` · ${it.cible}` : ''}` }),
          el('span', { className: 'pf-v2-r-sub', textContent: `${formatDateRdvFr(it.rdvLe)}${it.lieu ? ` · ${it.lieu}` : ''}` }),
        ]),
        el('span', { className: 'pf-v2-r-sub', textContent: it.joursRestants >= 0 ? `Dans ${it.joursRestants} j` : `Passé de ${Math.abs(it.joursRestants)} j` }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: t('v2.modifier'), onClick: () => fermerPuisOuvrir('echeances', { selectEcheance: { id: it.id, action: 'rdv' } }) }),
        btnFait,
      ]);
    });
    bodyEl.replaceChildren(
      ...(rows.length > 0 ? rows : [el('p', { className: 'pf-v2-s', textContent: t('v2.aucun_rdv') })]),
      el('div', { className: 'pf-v2-note', textContent: 'Le conducteur concerné est prévenu par e-mail et dans son application, et reçoit un rappel la veille du rendez-vous.' }),
    );
    footEl.replaceChildren(
      el('span', { textContent: 'Rendez-vous enregistrés sur les échéances' }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_echeances'), 'echeances'),
    );
    return;
  }

  // --- W5 : Kilomètres du mois ---
  if (widget === 'kilometres') {
    titleEl.textContent = `Kilomètres · ${moisLong(data.mois)}`;
    const varTxt = data.variationPct !== null ? `${data.variationPct > 0 ? '+' : ''}${data.variationPct} %` : '—';
    const semCols = (data.semaines || []).map((s) => {
      const bar = el('i', { className: 'pf-v2-big-bar' });
      bar.style.setProperty('--v2-h', `${s.pct || 8}%`);
      return el('div', { className: `pf-v2-big-col${s.courant ? ' is-cur' : ''}` }, [
        el('b', { textContent: formatNumber(s.km) }),
        bar,
        el('em', { textContent: s.label }),
      ]);
    });
    const warn = data.relevesAVerifier?.length > 0
      ? el('div', { className: 'pf-v2-warn', textContent: `${data.relevesAVerifier.length} relevé${data.relevesAVerifier.length > 1 ? 's' : ''} à vérifier · ${data.relevesAVerifier[0].vehicule} : ${formatNumber(data.relevesAVerifier[0].valeur)} km.` })
      : null;

    const vehRows = (data.vehicules || []).slice(0, 6).map((v) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: v.nom }), el('span', { className: 'pf-v2-r-sub', textContent: v.conducteur || '' })]),
      el('span', { className: 'pf-v2-r-num', textContent: `${formatNumber(v.km)} km` }),
      el('span', { className: 'pf-v2-r-sub', textContent: v.consoL100 !== null ? `${v.consoL100.toLocaleString('fr-FR')} L` : '—' }),
    ]));

    bodyEl.replaceChildren(
      el('div', { className: 'pf-v2-k is-3' }, [
        kpiCard('Parcourus', `${formatNumber(data.totalKm)} km`),
        kpiCard(`Par rapport à ${moisLong(data.moisPrecedent)}`, varTxt, data.variationPct !== null && data.variationPct >= 0 ? 'is-g' : ''),
        kpiCard('Consommation moyenne', data.consoMoyenneL100 !== null ? `${data.consoMoyenneL100.toLocaleString('fr-FR')} L/100` : '—'),
      ]),
      el('div', { className: 'pf-v2-two' }, [
        el('div', {}, [el('div', { className: 'pf-v2-g', textContent: 'Par semaine' }), el('div', { className: 'pf-v2-big is-green' }, semCols), warn]),
        el('div', {}, [el('div', { className: 'pf-v2-g' }, [el('span', { textContent: 'Par véhicule' }), el('span', { textContent: 'km · L/100 km' })]), ...vehRows]),
      ]),
    );
    footEl.replaceChildren(
      el('span', { textContent: 'D’après les relevés et les pleins saisis par les conducteurs' }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_vehicules'), 'vehicules'),
    );
    return;
  }

  // --- W6 : Factures à vérifier ---
  if (widget === 'factures') {
    titleEl.textContent = `${t('v2.factures_a_verifier')} · ${data.total}`;
    const rows = (data.items || []).map((f) => {
      const btnVal = el('button', {
        type: 'button',
        className: 'pf-btn',
        disabled: ro || !f.montantCentimes || !f.dateFacture || !f.categorie,
        textContent: t('v2.valider'),
        onClick: async () => {
          btnVal.disabled = true;
          try {
            await validerFacture({
              id: f.id,
              categorie: f.categorie,
              vehicule_id: f.vehiculeId,
              flotte: !f.vehiculeId && f.categorie === 'assurance',
              date: f.dateFacture,
              montant_centimes: f.montantCentimes,
              fournisseur: f.fournisseur,
            });
            emettreChangement('pf:couts-changed');
            recharger();
          } catch {
            btnVal.disabled = false;
          }
        },
      });
      return el('div', { className: 'pf-v2-r' }, [
        el('div', { className: 'pf-v2-r-main' }, [
          el('b', { textContent: f.fournisseur || 'Facture' }),
          el('span', { className: 'pf-v2-r-sub', textContent: `${f.categorie || ''}${f.vehicule ? ` · ${f.vehicule}` : ''}${f.creePar ? ` · ${f.creePar}` : ''}` }),
        ]),
        el('span', { className: 'pf-v2-r-num', textContent: f.montantCentimes !== null ? formatEurosDec(f.montantCentimes) : '—' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: t('v2.corriger'), onClick: () => fermerPuisOuvrir('couts') }),
        btnVal,
      ]);
    });
    bodyEl.replaceChildren(
      ...(rows.length > 0 ? rows : [el('p', { className: 'pf-v2-s', textContent: t('v2.rien_a_verifier') })]),
      el('div', { className: 'pf-v2-note', textContent: 'Une facture validée compte tout de suite dans le coût réel du véhicule. La photo reste jointe comme pièce justificative.' }),
    );
    footEl.replaceChildren(
      el('span', { textContent: 'Lues automatiquement, à vérifier avant de compter' }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_factures'), 'couts'),
    );
    return;
  }

  // --- W7 : Activité des conducteurs ---
  if (widget === 'activite') {
    titleEl.textContent = t('v2.activite_conducteurs');
    let filtre = 'tout';
    const listWrap = el('div');
    const renderListe = () => {
      const filtres = (data.items || []).filter((it) => filtre === 'tout' || it.type === filtre || (filtre === 'anomalie' && it.type === 'anomalie_reglee'));
      listWrap.replaceChildren(...(filtres.length > 0 ? filtres.map((it) => el('div', { className: 'pf-v2-r' }, [
        el('div', { className: 'pf-v2-r-main' }, [
          el('b', { textContent: `${it.conducteur || 'Conducteur'} · ${it.type.replace('_', ' ')}` }),
          el('span', { className: 'pf-v2-r-sub', textContent: it.vehicule || it.fournisseur || it.description || '' }),
        ]),
        el('span', { className: 'pf-v2-r-sub', textContent: formatRelatifFr(it.date) }),
      ])) : [el('p', { className: 'pf-v2-s', textContent: t('v2.activite_vide') })]));
    };
    const seg = el('div', { className: 'pf-v2-seg' }, [
      ['tout', 'Tout'],
      ['kilometrage', 'Kilométrage'],
      ['plein', 'Pleins'],
      ['facture', 'Factures'],
      ['anomalie', 'Anomalies'],
    ].map(([k, lbl]) => el('button', {
      type: 'button',
      className: k === 'tout' ? 'is-on' : '',
      textContent: lbl,
      onClick: (ev) => {
        filtre = k;
        seg.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b === ev.currentTarget));
        renderListe();
        fonduCroise(listWrap);
      },
    })));
    headExtraEl.appendChild(seg);
    renderListe();
    bodyEl.replaceChildren(listWrap);
    footEl.replaceChildren(
      el('span', { textContent: 'Saisies envoyées depuis l’application conducteur' }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_activite'), 'accueil'),
    );
    return;
  }

  // --- W8 : Anomalies ---
  if (widget === 'anomalies') {
    titleEl.textContent = `${t('v2.anomalies')} · ${data.ouvertes}`;
    const rows = (data.items || []).map((a) => {
      const estPec = a.statut === 'prise_en_charge';
      const btn = el('button', {
        type: 'button',
        className: estPec ? 'pf-btn is-secondary' : 'pf-btn',
        disabled: ro,
        textContent: estPec ? t('v2.marquer_reglee') : t('v2.prendre_en_charge'),
        onClick: async () => {
          btn.disabled = true;
          try {
            if (estPec) {
              await reglerAnomalie({ id: a.id, date_reglement: new Date().toISOString().slice(0, 10) });
            } else {
              await prendreEnChargeAnomalie(a.id);
            }
            emettreChangement('pf:activite-changed');
            recharger();
          } catch {
            btn.disabled = false;
          }
        },
      });
      return el('div', { className: 'pf-v2-r' }, [
        el('div', { className: 'pf-v2-r-main' }, [
          el('b', { textContent: `${a.vehicule} · ${a.description}` }),
          el('span', { className: 'pf-v2-r-sub', textContent: `${a.conducteur} · ${formatRelatifFr(a.creeLe)}` }),
        ]),
        el('span', { className: `pf-v2-pill-tag ${estPec ? 'is-b' : 'is-a'}`, textContent: estPec ? 'Prise en charge' : 'Envoyée' }),
        btn,
      ]);
    });
    bodyEl.replaceChildren(
      ...(rows.length > 0 ? rows : [el('p', { className: 'pf-v2-s', textContent: t('v2.aucune_anomalie') })]),
      el('div', { className: 'pf-v2-note', textContent: 'Le conducteur suit l’avancement dans son application : Envoyée, Prise en charge, Réglée.' }),
    );
    footEl.replaceChildren(
      el('span', { textContent: `Réglées ce mois : ${data.regleesCeMois}` }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_activite'), 'accueil'),
    );
    return;
  }

  // --- W9 : Amendes et sinistres ---
  if (widget === 'amendes_sinistres') {
    titleEl.textContent = t('v2.amendes_sinistres');
    const children = [];
    if (data.amendes?.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `Amendes à désigner · ${data.amendes.length}` }));
      for (const am of data.amendes) {
        children.push(el('div', { className: 'pf-v2-r' }, [
          el('div', { className: 'pf-v2-r-main' }, [
            el('b', { textContent: `${am.infraction}${am.vehicule ? ` · ${am.vehicule}` : ''}` }),
            el('span', { className: 'pf-v2-r-sub', textContent: am.conducteur ? `Conducteur proposé : ${am.conducteur}` : '' }),
          ]),
          el('span', { className: 'pf-v2-r-num', textContent: formatEurosEntiers(am.montantCentimes) }),
          am.dateLimiteDesignation ? el('span', { className: 'pf-v2-r-num is-a', textContent: `Avant le ${formatDateCourteFr(am.dateLimiteDesignation)}` }) : null,
          el('button', { type: 'button', className: 'pf-btn', disabled: ro, textContent: am.conducteur ? `Désigner ${am.conducteur}` : 'Désigner', onClick: () => fermerPuisOuvrir('sinistres') }),
        ]));
      }
    }
    if (data.sinistres?.length > 0) {
      children.push(el('div', { className: 'pf-v2-g', textContent: `Sinistres en cours · ${data.sinistres.length}` }));
      for (const s of data.sinistres) {
        const steps = el('div', { className: 'pf-v2-steps' }, Array.from({ length: s.etapesTotal }, (_, i) => el('i', { className: i < s.etapesFaites ? 'is-on' : '' })));
        children.push(el('div', { className: 'pf-v2-r' }, [
          el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: `${s.titre || 'Sinistre'} · ${s.vehicule}` }), el('span', { className: 'pf-v2-r-sub', textContent: `${formatDateCourteFr(s.dateSinistre)}${s.conducteur ? ` · ${s.conducteur}` : ''}` })]),
          el('div', {}, [el('span', { className: 'pf-v2-r-sub', textContent: `Étape ${s.etapesFaites} sur ${s.etapesTotal}` }), steps]),
        ]));
      }
    }
    if (children.length === 0) {
      children.push(el('p', { className: 'pf-v2-s', textContent: t('v2.rien_a_designer') }));
    }
    children.push(el('div', { className: 'pf-v2-note', textContent: 'La désignation se fait sur antai.gouv.fr : Prime Fleet prépare les informations à recopier et garde la trace une fois la désignation faite.' }));
    bodyEl.replaceChildren(...children);
    footEl.replaceChildren(
      el('span', { textContent: '45 jours pour désigner à partir de l’avis' }),
      el('span', { className: 'pf-v2-sp' }),
      btnOuvrir(t('v2.ouvrir_sinistres'), 'sinistres'),
    );
    return;
  }

  // --- W10 : Kilométrage non saisi ---
  if (widget === 'saisies') {
    titleEl.textContent = `${t('v2.km_non_saisi')} · ${data.total}`;
    const rows = (data.items || []).map((c) => {
      const av = el('i', { className: 'pf-v2-av-item', textContent: c.initiales });
      av.style.setProperty('--v2-bg', c.couleur);
      const btn = el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        disabled: ro || c.relanceAujourdhui,
        textContent: c.relanceAujourdhui ? 'Relancé' : t('v2.relancer'),
        onClick: async () => {
          btn.disabled = true;
          try {
            await relancerSaisies({ conducteurId: c.conducteurId });
            btn.textContent = 'Relancé';
            emettreChangement('pf:activite-changed');
          } catch {
            btn.disabled = false;
          }
        },
      });
      return el('div', { className: 'pf-v2-r' }, [
        av,
        el('div', { className: 'pf-v2-r-main' }, [
          el('b', { textContent: `${c.nom} · ${c.vehicule}` }),
          el('span', { className: 'pf-v2-r-sub', textContent: c.dernierReleve ? `Dernier relevé ${formatDateCourteFr(c.dernierReleve)}` : 'Aucun relevé enregistré' }),
        ]),
        el('span', { className: 'pf-v2-r-num is-a', textContent: `Depuis ${c.joursSansReleve} jours` }),
        btn,
      ]);
    });
    const btnTous = el('button', {
      type: 'button',
      className: 'pf-btn',
      disabled: ro || data.total === 0 || (data.items || []).every((c) => c.relanceAujourdhui),
      textContent: t('v2.relancer_tous', { n: data.total }),
      onClick: async () => {
        btnTous.disabled = true;
        try {
          await relancerSaisies({ tous: true });
          emettreChangement('pf:activite-changed');
          recharger();
        } catch {
          btnTous.disabled = false;
        }
      },
    });
    bodyEl.replaceChildren(
      ...(rows.length > 0 ? rows : [el('p', { className: 'pf-v2-s', textContent: t('v2.tout_monde_a_jour') })]),
      el('div', { className: 'pf-v2-note', textContent: `Un rappel automatique part par e-mail après ${data.seuilJours} jours sans relevé (Réglages › Application conducteur). « Relancer » en envoie un tout de suite.` }),
    );
    footEl.replaceChildren(
      el('span', { textContent: data.dernierRappelAuto ? `Dernier rappel automatique : ${formatRelatifFr(data.dernierRappelAuto)}` : 'Aucun rappel automatique encore envoyé' }),
      el('span', { className: 'pf-v2-sp' }),
      btnTous,
    );
    return;
  }

  // --- W11 : Abonnement ---
  if (widget === 'abonnement') {
    const abo = data.abonnement || {};
    titleEl.textContent = t('v2.abonnement');
    const fill = el('i', { className: 'pf-v2-gauge-fill' });
    fill.style.setProperty('--v2-w', `${Math.max(4, abo.pourcent || 0)}%`);
    const factRows = (data.factures || []).map((f) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: `Facture ${f.numero}` }), el('span', { className: 'pf-v2-r-sub', textContent: formatDateCourteFr(f.date) })]),
      el('span', { className: 'pf-v2-r-num', textContent: formatEurosDec(f.montantCentimes) }),
      f.pdfUrl ? el('a', { className: 'pf-v2-lk', href: f.pdfUrl, target: '_blank', rel: 'noopener noreferrer', textContent: 'PDF' }) : null,
    ]));

    bodyEl.replaceChildren(
      el('div', { className: 'pf-v2-k is-3' }, [
        kpiCard('Forfait', abo.statut === 'essai' ? 'Essai gratuit' : `${abo.maxVehicules} véhicules`),
        kpiCard('Utilisés', `${abo.vehiculesActifs} sur ${abo.maxVehicules}`),
        kpiCard(abo.statut === 'essai' ? 'Fin d’essai' : 'Prochain prélèvement', formatDateCourteFr(abo.statut === 'essai' ? abo.essaiJusquau : abo.periodePayeeFin) || '—'),
      ]),
      el('div', { className: 'pf-v2-gauge' }, [fill]),
      el('div', { className: 'pf-v2-g', textContent: 'Dernières factures' }),
      ...(factRows.length > 0 ? factRows : [el('p', { className: 'pf-v2-s', textContent: 'Aucune facture émise pour le moment.' })]),
    );
    footEl.replaceChildren(
      el('span', { textContent: abo.statut === 'essai' ? 'Sans engagement pendant l’essai' : 'Facturation gérée par Stripe' }),
      el('span', { className: 'pf-v2-sp' }),
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: t('v2.changer_forfait'), onClick: () => fermerPuisOuvrir('reglages', { section: 'abonnement' }) }),
      btnOuvrir(t('v2.ouvrir_reglages'), 'reglages', { section: 'abonnement' }),
    );
    return;
  }

  // --- W12 : Conducteur · Mon véhicule ---
  if (widget === 'mon_vehicule') {
    const v = data.vehicule;
    titleEl.textContent = v ? `${t('v2.mon_vehicule')} · ${v.marque} ${v.modele}` : t('v2.mon_vehicule');
    if (!v) {
      bodyEl.replaceChildren(el('p', { className: 'pf-v2-s', textContent: 'Aucun véhicule affecté.' }));
      footEl.replaceChildren(el('span', { className: 'pf-v2-sp' }), el('button', { type: 'button', className: 'pf-btn', textContent: t('v2.fermer'), onClick: () => fermerDetailWidget() }));
      return;
    }
    const echRows = (data.echeances || []).map((ec) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [
        el('b', { textContent: ec.nom }),
        el('span', { className: 'pf-v2-r-sub', textContent: ec.rdvLe ? `${formatDateRdvFr(ec.rdvLe)}${ec.rdvLieu ? ` · ${ec.rdvLieu}` : ''}` : (ec.kmEcheance ? `À ${formatNumber(ec.kmEcheance)} km` : '') }),
      ]),
      el('span', { className: 'pf-v2-r-num', textContent: ec.restantKm !== null ? `Dans ${formatNumber(ec.restantKm)} km` : formatDateCourteFr(ec.rdvLe || ec.dateEcheance) }),
    ]));
    const docRows = (data.documents || []).map((d) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: d.nomAffiche })]),
      el('a', { className: 'pf-v2-lk', href: documentDownloadUrl(d.id), target: '_blank', rel: 'noopener noreferrer', textContent: 'Voir' }),
    ]));

    bodyEl.replaceChildren(
      el('div', { className: 'pf-v2-k is-3' }, [
        kpiCard('Compteur', `${formatNumber(v.kilometrage)} km`),
        kpiCard('Ce mois', `${formatNumber(v.kmMois)} km`),
        kpiCard('Consommation', v.consoL100 !== null ? `${v.consoL100.toLocaleString('fr-FR')} L/100` : '—'),
      ]),
      el('div', { className: 'pf-v2-g', textContent: 'Prochaines échéances' }),
      ...(echRows.length > 0 ? echRows : [el('p', { className: 'pf-v2-s', textContent: 'Aucune échéance enregistrée.' })]),
      el('div', { className: 'pf-v2-g', textContent: 'Documents' }),
      ...(docRows.length > 0 ? docRows : [el('p', { className: 'pf-v2-s', textContent: 'Aucun document enregistré.' })]),
    );
    footEl.replaceChildren(
      el('span', { textContent: v.affecteDepuis ? `Affecté depuis le ${formatDateCourteFr(v.affecteDepuis)}` : '' }),
      el('span', { className: 'pf-v2-sp' }),
      el('button', { type: 'button', className: 'pf-btn is-secondary', disabled: ro, textContent: t('v2.signaler_anomalie'), onClick: () => fermerPuisOuvrir('accueil') }),
      el('button', { type: 'button', className: 'pf-btn', disabled: ro, textContent: t('v2.saisir_km'), onClick: () => fermerPuisOuvrir('accueil') }),
    );
    return;
  }

  // --- W13 : Conducteur · Mes kilomètres ---
  if (widget === 'mes_kilometres') {
    titleEl.textContent = `Mes kilomètres · ${moisLong(data.mois)}`;
    const relRows = (data.releves || []).map((r) => el('div', { className: 'pf-v2-r' }, [
      el('div', { className: 'pf-v2-r-main' }, [el('b', { textContent: formatRelatifFr(r.releveLe) })]),
      el('span', { className: 'pf-v2-r-num', textContent: `${formatNumber(r.valeur)} km` }),
      el('span', { className: 'pf-v2-r-sub', textContent: r.delta !== null ? `+ ${formatNumber(r.delta)} km` : '' }),
    ]));
    bodyEl.replaceChildren(
      el('div', { className: 'pf-v2-k is-3' }, [
        kpiCard('Ce mois', `${formatNumber(data.kmMois)} km`),
        kpiCard('Moyenne par jour', `${formatNumber(data.moyenneJour)} km`),
        kpiCard('Pleins', data.pleinsMois),
      ]),
      el('div', { className: 'pf-v2-g', textContent: 'Derniers relevés' }),
      ...(relRows.length > 0 ? relRows : [el('p', { className: 'pf-v2-s', textContent: t('v2.pas_de_releve') })]),
    );
    footEl.replaceChildren(
      el('span', { textContent: 'Saisi chaque soir depuis l’application' }),
      el('span', { className: 'pf-v2-sp' }),
      el('button', { type: 'button', className: 'pf-btn', disabled: ro, textContent: t('v2.saisir_km'), onClick: () => fermerPuisOuvrir('accueil') }),
    );
  }
}

/**
 * Ouvre la fenêtre de détail d'un widget avec animation FLIP depuis son rectangle.
 * Une seule fenêtre ouverte à la fois ; interruptible à tout instant.
 */
export function ouvrirDetailWidget(widgetKey, sourceBtn, { openApp, navigate } = {}) {
  const meta = META_WIDGETS[widgetKey];
  if (!meta) return;

  if (instanceActive) {
    fermerDetailWidget({ immediate: true });
  }

  const mobile = isMobileViewport();
  const stageEl = document.querySelector('.pf-stage');
  const sourceRect = sourceBtn?.getBoundingClientRect?.() ?? null;
  const controller = new AbortController();
  const { signal } = controller;
  const titleId = `pf-v2-detail-title-${widgetKey}`;

  const overlay = el('div', {
    className: 'pf-v2-detail-overlay',
    onClick: () => fermerDetailWidget(),
  });

  const titleEl = el('h3', { id: titleId, textContent: meta.titre() });
  const headExtraEl = el('div');
  const bodyEl = el('div', { className: 'pf-v2-pop-body' }, [squeletteChargement()]);
  const footEl = el('div', { className: 'pf-v2-pop-foot' });

  const headChildren = mobile
    ? [
      el('span', { className: `pf-v2-i ${meta.cls}` }, [meta.ic()]),
      titleEl,
      el('span', { className: 'pf-v2-sp' }),
      el('button', {
        type: 'button',
        className: 'pf-v2-pop-close-m',
        'aria-label': t('v2.fermer'),
        textContent: '✕',
        onClick: () => fermerDetailWidget(),
      }),
    ]
    : [
      el('div', { className: 'pf-dots' }, [
        el('button', { type: 'button', className: 'pf-dot-btn', 'aria-label': t('v2.fermer'), onClick: () => fermerDetailWidget() }),
        el('span', { className: 'pf-dot-btn is-min', 'aria-hidden': 'true' }),
        el('span', { className: 'pf-dot-btn is-max', 'aria-hidden': 'true' }),
      ]),
      el('span', { className: `pf-v2-i ${meta.cls}` }, [meta.ic()]),
      titleEl,
      el('span', { className: 'pf-v2-sp' }),
      headExtraEl,
    ];

  const pop = el('section', {
    className: `pf-v2-pop${GRANDS_WIDGETS.has(widgetKey) ? '' : ' is-medium'}${estMouvementReduit() ? '' : ' is-ghost'}`,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId,
    tabIndex: '-1',
  }, [
    mobile ? el('div', { className: 'pf-v2-pop-grab', 'aria-hidden': 'true' }) : null,
    el('header', { className: 'pf-v2-pop-head' }, headChildren),
    bodyEl,
    footEl,
  ]);

  document.body.appendChild(overlay);
  document.body.appendChild(pop);
  sourceBtn?.classList.add('is-detail-source');
  stageEl?.classList.add('is-v2-dim');

  requestAnimationFrame(() => overlay.classList.add('is-open'));

  let historyPushed = false;
  if (mobile) {
    try {
      window.history.pushState({ pfV2Detail: widgetKey }, '');
      historyPushed = true;
    } catch {
      // Ignore si pushState est bloqué.
    }
    window.addEventListener('popstate', () => {
      fermerDetailWidget({ depuisPopstate: true });
    }, { once: true, signal });
    attacherGlisserFermetureMobile(pop, () => fermerDetailWidget(), signal);
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      fermerDetailWidget();
    }
  }, { signal });

  attacherPiegeFocus(pop, signal);

  instanceActive = { overlay, pop, sourceBtn, stageEl, controller, mobile, historyPushed };

  // Ouverture FLIP depuis le rectangle du widget (ANIMATIONS.md §5).
  ouvrirDepuisRect(pop, sourceRect, {
    dureeVar: mobile ? '--pf-dur-min' : '--pf-dur-flip-in',
    dureeSecours: mobile ? 340 : 360,
    courbeVar: '--pf-ease-flip-in',
    courbeSecours: 'cubic-bezier(.2, .9, .25, 1)',
    departOpacite: 1,
  });

  if (!estMouvementReduit()) {
    window.setTimeout(() => {
      if (!signal.aborted) {
        pop.classList.remove('is-ghost');
      }
    }, 150);
  }

  const fermerPuisOuvrir = (appId, opts = {}) => {
    fermerDetailWidget().then(() => {
      if (mobile && typeof navigate === 'function') {
        navigate(appId, opts);
      } else if (typeof openApp === 'function') {
        openApp(appId, opts);
      }
    });
  };

  const charger = (periode = null) => {
    getAccueilDetail(widgetKey, periode).then((detail) => {
      if (signal.aborted || !pop.isConnected) return;
      renderDetailContenu(widgetKey, detail, {
        bodyEl,
        headExtraEl,
        footEl,
        titleEl,
        actions: { fermerPuisOuvrir, recharger: charger },
      });
      const premierBtn = pop.querySelector('.pf-v2-pop-foot .pf-btn:last-child, .pf-v2-pop-head button');
      premierBtn?.focus?.({ preventScroll: true });
    }).catch(() => {
      if (signal.aborted || !pop.isConnected) return;
      bodyEl.replaceChildren(el('div', { className: 'pf-v2-err' }, [
        el('p', { textContent: t('v2.chargement_erreur') }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: t('v2.reessayer'), onClick: () => charger(periode) }),
      ]));
    });
  };

  charger();
}
