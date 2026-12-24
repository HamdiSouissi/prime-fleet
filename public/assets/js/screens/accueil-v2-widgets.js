/* Prime Fleet — Accueil v2 : grilles de widgets gestionnaire et conducteur (ordinateur & mobile).
 * Reproduction fidèle de docs/ANIMATIONS.md §1–§2 et des captures H1–H3, HM1–HM3. */

import { getAccueilWidgets, getAccueilWidgetsConducteur } from '../api.js';
import { entreeWidgets } from '../animations.js';
import { el, formatNumber } from '../format.js';
import { t } from '../i18n.js';
import {
  iconAlert,
  iconCalendar,
  iconCheck,
  iconCoins,
  iconFuel,
  iconInvoice,
  iconShield,
  iconSpeedometer,
  iconUsers,
  iconVehicle,
} from '../icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
  return node;
}

function iconBell() {
  return svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z' }),
    svgEl('path', { d: 'M10 20a2 2 0 0 0 4 0' }),
  ]);
}

function iconClock() {
  return svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
    svgEl('circle', { cx: '12', cy: '12', r: '9' }),
    svgEl('path', { d: 'M12 7v5l3 2' }),
  ]);
}

function iconCard() {
  return svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
    svgEl('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' }),
    svgEl('path', { d: 'M3 10h18M7 15h4' }),
  ]);
}

function iconMessage() {
  return svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M4 5h16v11H9l-5 4z' }),
  ]);
}

const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv.', 'fév.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_MINI = ['janv', 'fév', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
const JOURS_LONGS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const JOURS_COURTS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

function moisLongDeYm(ym) {
  const m = Number.parseInt(String(ym || '').slice(5, 7), 10) - 1;
  return MOIS_LONGS[m] ?? '';
}

function moisCourtDeYm(ym) {
  const m = Number.parseInt(String(ym || '').slice(5, 7), 10) - 1;
  return MOIS_COURTS[m] ?? '';
}

function moisMiniDeYm(ym) {
  const m = Number.parseInt(String(ym || '').slice(5, 7), 10) - 1;
  return MOIS_MINI[m] ?? '';
}

export function formatEurosEntiers(centimes) {
  const euros = Math.round((Number(centimes) || 0) / 100);
  return `${formatNumber(euros)} €`;
}

export function formatEurosDec(centimes) {
  const val = (Number(centimes) || 0) / 100;
  return `${val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

export function formatDateCourteFr(iso) {
  if (!iso) return '';
  const d = new Date(String(iso).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(iso);
  const j = d.getDate() === 1 ? '1er' : String(d.getDate());
  return `${j} ${MOIS_COURTS[d.getMonth()]}`;
}

export function formatDateRdvFr(iso) {
  if (!iso) return '';
  const d = new Date(String(iso).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${JOURS_COURTS[d.getDay()]} ${d.getDate()} ${MOIS_COURTS[d.getMonth()]} à ${hh}:${mm}`;
}

export function formatRelatifFr(iso) {
  if (!iso) return '';
  const d = new Date(String(iso).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 12) return `il y a ${h} h`;
  const now = new Date();
  const hh = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (d.toDateString() === now.toDateString()) return hh;
  const hier = new Date(now);
  hier.setDate(now.getDate() - 1);
  if (d.toDateString() === hier.toDateString()) return `hier ${hh}`;
  return formatDateCourteFr(iso);
}

function widgetHeader(iconNode, colorClass, titre, rightText = null) {
  const children = [
    el('span', { className: `pf-v2-i ${colorClass}` }, [iconNode]),
    el('span', { className: 'pf-v2-h-title', textContent: titre }),
    el('span', { className: 'pf-v2-sp' }),
  ];
  if (rightText) {
    children.push(el('span', { className: 'pf-v2-lk', textContent: rightText }));
  }
  return el('div', { className: 'pf-v2-h' }, children);
}

function emptyOkBlock(titre, sous = null) {
  const kids = [
    el('span', { className: 'pf-v2-emp-ok', 'aria-hidden': 'true' }, [iconCheck()]),
    el('b', { textContent: titre }),
  ];
  if (sous) {
    kids.push(document.createTextNode(sous));
  }
  return el('div', { className: 'pf-v2-emp' }, kids);
}

function makeWidgetButton({ key, sizeClass, mobile = false, ariaLabel, children, onClick }) {
  return el('button', {
    type: 'button',
    className: `${mobile ? 'pf-v2-m' : 'pf-v2-w'} ${sizeClass}`,
    'data-widget': key,
    'aria-label': ariaLabel,
    onClick: (ev) => onClick?.(key, ev.currentTarget),
  }, children);
}

function buildFlotteRingSvg(flotte, size = 92) {
  const total = Math.max(0, Number(flotte.total) || 0);
  const r = 38;
  const c = 2 * Math.PI * r; // ~238.76
  const segs = [
    { val: flotte.enService || 0, color: '#34C759' },
    { val: flotte.enAtelier || 0, color: '#F5A623' },
    { val: flotte.libre || 0, color: '#8E8E93' },
  ].filter((s) => s.val > 0);

  const arcs = [
    svgEl('circle', { cx: '50', cy: '50', r: String(r), fill: 'none', stroke: 'rgba(0,0,0,.07)', 'stroke-width': '11' }),
  ];
  let offset = 0;
  for (const s of segs) {
    const len = total > 0 ? Math.max(4, (s.val / total) * c - (segs.length > 1 ? 3 : 0)) : 0;
    arcs.push(svgEl('circle', {
      cx: '50',
      cy: '50',
      r: String(r),
      fill: 'none',
      stroke: s.color,
      'stroke-width': '11',
      'stroke-dasharray': `${len.toFixed(1)} ${c.toFixed(1)}`,
      'stroke-dashoffset': `${(-offset).toFixed(1)}`,
      transform: 'rotate(-90 50 50)',
      'stroke-linecap': 'round',
    }));
    offset += total > 0 ? (s.val / total) * c : 0;
  }

  const txtNum = svgEl('text', { x: '50', y: '52', 'text-anchor': 'middle', 'font-size': '25', 'font-weight': '700', fill: '#1D1D1F' });
  txtNum.textContent = String(total);
  const txtLbl = svgEl('text', { x: '50', y: '66', 'text-anchor': 'middle', 'font-size': '9.5', fill: '#6C6C70' });
  txtLbl.textContent = total > 1 ? t('v2.vehicules') : t('v2.vehicule');
  arcs.push(txtNum, txtLbl);

  return svgEl('svg', { class: 'pf-v2-ring', width: String(size), height: String(size), viewBox: '0 0 100 100', 'aria-hidden': 'true' }, arcs);
}

// ============================================================================
// Construction des 11 widgets gestionnaire (ordinateur & mobile)
// ============================================================================

function buildWidgetFlotte(flotte, { mobile = false, onSelect }) {
  const leg = [];
  if (flotte.enService > 0) {
    leg.push(el('span', {}, [el('i', { className: 'pf-v2-leg-dot is-g' }), mobile ? String(flotte.enService) : `${flotte.enService} ${t('v2.en_service')}`]));
  }
  if (flotte.enAtelier > 0) {
    leg.push(el('span', {}, [el('i', { className: 'pf-v2-leg-dot is-a' }), `${flotte.enAtelier} ${mobile ? t('v2.atelier') : t('v2.en_atelier')}`]));
  }
  if (flotte.libre > 0) {
    leg.push(el('span', {}, [el('i', { className: 'pf-v2-leg-dot is-m' }), `${flotte.libre} ${t('v2.libre')}`]));
  }

  return makeWidgetButton({
    key: 'flotte',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.flotte')} : ${flotte.total} ${flotte.total > 1 ? t('v2.vehicules') : t('v2.vehicule')}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconVehicle(), 'is-blue', t('v2.flotte')),
      buildFlotteRingSvg(flotte, mobile ? 84 : 92),
      el('div', { className: 'pf-v2-leg' }, leg),
    ],
  });
}

function buildWidgetConducteurs(cond, { mobile = false, onSelect }) {
  const avNodes = (cond.avatars || []).map((a) => {
    const node = el('i', { className: 'pf-v2-av-item', textContent: a.initiales });
    node.style.setProperty('--v2-bg', a.couleur || '#5E5CE6');
    return node;
  });
  if (cond.autres > 0) {
    avNodes.push(el('i', { className: 'pf-v2-av-item is-more', textContent: `+${cond.autres}` }));
  }

  const bottom = cond.total <= 1
    ? el('div', { className: 'pf-v2-mt' }, [el('span', { className: 'pf-v2-pill-btn is-soft', textContent: t('v2.ajouter') })])
    : el('div', { className: 'pf-v2-mt' }, [
      el('div', { className: 'pf-v2-li' }, [
        el('b', { className: 'is-med', textContent: t('v2.en_conge') }),
        el('span', { className: 'pf-v2-li-val', textContent: String(cond.enConge) }),
      ]),
      el('div', { className: 'pf-v2-li' }, [
        el('b', { className: 'is-med', textContent: t('v2.sans_vehicule') }),
        el('span', { className: `pf-v2-li-val${cond.sansVehicule > 0 ? ' is-amber' : ''}`, textContent: String(cond.sansVehicule) }),
      ]),
    ]);

  return makeWidgetButton({
    key: 'conducteurs',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.conducteurs')} : ${cond.actifs} ${cond.actifs > 1 ? t('v2.actifs') : t('v2.actif')}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconUsers(), 'is-indigo', t('v2.conducteurs')),
      el('div', { className: 'pf-v2-n' }, [
        String(cond.actifs),
        el('small', { textContent: cond.actifs > 1 ? t('v2.actifs') : t('v2.actif') }),
      ]),
      el('div', { className: 'pf-v2-av' }, avNodes),
      bottom,
    ],
  });
}

function buildWidgetCout(cout, { mobile = false, onSelect }) {
  const titre = mobile
    ? t('v2.cout_court', { mois: moisCourtDeYm(cout.mois) })
    : t('v2.cout_reel', { mois: moisLongDeYm(cout.mois) });

  if (cout.vide) {
    return makeWidgetButton({
      key: 'cout',
      sizeClass: mobile ? 'is-s' : 'is-m',
      mobile,
      ariaLabel: `${titre} : ${t('v2.aucune_depense')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconCoins(), 'is-green', titre),
        el('div', { className: 'pf-v2-emp' }, [
          el('b', { textContent: t('v2.aucune_depense') }),
          ...(mobile ? [] : [document.createTextNode(t('v2.aucune_depense_sous')), el('span', { className: 'pf-v2-pill-btn is-soft', textContent: t('v2.ajouter_facture') })]),
        ]),
      ],
    });
  }

  const barNodes = (cout.sixMois || []).map((m) => {
    const b = el('i', { className: `pf-v2-bar${m.courant ? ' is-cur' : ''}` });
    b.style.setProperty('--v2-h', `${m.pct || 8}%`);
    return b;
  });
  const blNodes = (cout.sixMois || []).map((m) => {
    const lbl = moisMiniDeYm(m.mois);
    return el('span', { textContent: mobile ? lbl.slice(0, 1) : lbl });
  });

  const varText = cout.variationPct !== null
    ? `${cout.variationPct > 0 ? '+' : ''}${cout.variationPct} %`
    : null;

  if (mobile) {
    const subParts = [];
    if (cout.coutKmMoyenCentimes !== null) {
      subParts.push(`${formatEurosDec(cout.coutKmMoyenCentimes)}/km`);
    }
    if (varText) subParts.push(varText);
    return makeWidgetButton({
      key: 'cout',
      sizeClass: 'is-s',
      mobile: true,
      ariaLabel: `${titre} : ${formatEurosEntiers(cout.totalCentimes)}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconCoins(), 'is-green', titre),
        el('div', { className: 'pf-v2-n', textContent: formatEurosEntiers(cout.totalCentimes) }),
        el('div', { className: 'pf-v2-s', textContent: subParts.join(' · ') }),
        el('div', { className: 'pf-v2-bars' }, barNodes),
        el('div', { className: 'pf-v2-bl' }, blNodes),
      ],
    });
  }

  const colGauche = el('div', { className: 'pf-v2-cost-col' }, [
    el('div', { className: 'pf-v2-n', textContent: formatEurosEntiers(cout.totalCentimes) }),
    cout.coutKmMoyenCentimes !== null
      ? el('div', { className: 'pf-v2-s', textContent: t('v2.par_km_moy', { montant: formatEurosDec(cout.coutKmMoyenCentimes) }) })
      : null,
    varText !== null
      ? el('div', {
        className: cout.variationPct <= 0 ? 'pf-v2-up' : 'pf-v2-dn',
        textContent: t('v2.par_rapport_a', { pct: varText, mois: moisCourtDeYm(cout.moisPrecedent) }),
      })
      : null,
    el('div', { className: 'pf-v2-bars' }, barNodes),
    el('div', { className: 'pf-v2-bl' }, blNodes),
  ]);

  const topRows = (cout.topVehicules || []).map((v) => {
    const seg = (cls, pct) => {
      if (!pct) return null;
      const i = el('i', { className: `pf-v2-vb-seg ${cls}` });
      i.style.setProperty('--v2-w', `${pct}%`);
      return i;
    };
    return el('div', { className: 'pf-v2-vb' }, [
      el('b', { textContent: v.nom }),
      el('div', { className: 'pf-v2-vb-tr' }, [
        seg('is-carb', v.segments?.carburant),
        seg('is-assu', v.segments?.assurance),
        seg('is-entr', v.segments?.entretien),
        seg('is-repa', v.segments?.reparations),
      ]),
      el('em', { textContent: formatEurosDec(v.coutKmCentimes) }),
    ]);
  });

  const rep = cout.repartition || {};
  const catSeg = (cls, pct) => {
    if (!pct) return null;
    const i = el('i', { className: `pf-v2-vb-seg ${cls}` });
    i.style.setProperty('--v2-w', `${pct}%`);
    return i;
  };
  const colDroite = el('div', { className: 'pf-v2-cost-col' }, [
    el('div', { className: 'pf-v2-cost-sub', textContent: t('v2.cout_km_chers') }),
    ...topRows,
    el('div', { className: 'pf-v2-cat' }, [
      catSeg('is-carb', rep.carburant),
      catSeg('is-assu', rep.assurance),
      catSeg('is-entr', rep.entretien),
      catSeg('is-repa', rep.reparations),
    ]),
    el('div', { className: 'pf-v2-cl' }, [
      el('span', {}, [el('i', { className: 'pf-v2-cl-dot is-carb' }), t('v2.carburant')]),
      el('span', {}, [el('i', { className: 'pf-v2-cl-dot is-assu' }), t('v2.assurance')]),
      el('span', {}, [el('i', { className: 'pf-v2-cl-dot is-entr' }), t('v2.entretien')]),
      el('span', {}, [el('i', { className: 'pf-v2-cl-dot is-repa' }), t('v2.reparations')]),
    ]),
  ]);

  return makeWidgetButton({
    key: 'cout',
    sizeClass: 'is-m',
    mobile: false,
    ariaLabel: `${titre} : ${formatEurosEntiers(cout.totalCentimes)}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconCoins(), 'is-green', titre, t('v2.voir_couts')),
      el('div', { className: 'pf-v2-cost' }, [colGauche, colDroite]),
    ],
  });
}

function buildWidgetRendezVous(rdv, { mobile = false, onSelect }) {
  const titre = t('v2.rdv_pris');
  if (!rdv.items || rdv.items.length === 0) {
    return makeWidgetButton({
      key: 'rendez_vous',
      sizeClass: 'is-m',
      mobile,
      ariaLabel: `${titre} : ${t('v2.aucun_rdv')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconCalendar(), 'is-red', titre),
        el('div', { className: 'pf-v2-emp' }, [
          el('b', { textContent: t('v2.aucun_rdv') }),
          document.createTextNode(t('v2.aucun_rdv_sous')),
        ]),
      ],
    });
  }

  const d = new Date(`${rdv.dateJour}T12:00:00`);
  const jourSem = mobile ? JOURS_COURTS[d.getDay()] : JOURS_LONGS[d.getDay()];
  const evNodes = rdv.items.slice(0, 3).map((item) => {
    const ev = el('div', { className: 'pf-v2-ev' }, [
      el('div', {}, [
        el('b', { textContent: `${item.titre}${item.cible ? ` · ${item.cible}` : ''}` }),
        el('span', { textContent: `${formatDateRdvFr(item.rdvLe)}${item.lieu ? ` · ${item.lieu}` : ''}` }),
      ]),
    ]);
    ev.style.setProperty('--v2-c', item.couleur || '#0A84FF');
    return ev;
  });

  return makeWidgetButton({
    key: 'rendez_vous',
    sizeClass: 'is-m',
    mobile,
    ariaLabel: `${titre} : ${rdv.totalProchains}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconCalendar(), 'is-red', titre),
      el('div', { className: 'pf-v2-cal' }, [
        el('div', { className: 'pf-v2-day' }, [
          el('small', { textContent: jourSem }),
          el('b', { textContent: String(d.getDate()) }),
          el('span', { textContent: mobile ? t('v2.rdv_a_venir', { n: rdv.totalProchains }) : t('v2.rdv_3_semaines', { n: rdv.dans3Semaines }) }),
        ]),
        el('div', {}, evNodes),
      ]),
    ],
  });
}

function buildWidgetKilometres(km, { mobile = false, onSelect }) {
  const titre = mobile
    ? t('v2.km_court', { mois: moisCourtDeYm(km.mois) })
    : t('v2.km_mois', { mois: moisCourtDeYm(km.mois) });

  if (km.vide) {
    return makeWidgetButton({
      key: 'kilometres',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${t('v2.pas_de_releve')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconSpeedometer(), 'is-teal', titre),
        el('div', { className: 'pf-v2-emp' }, [
          el('b', { textContent: t('v2.pas_de_releve') }),
          document.createTextNode(t('v2.pas_de_releve_sous')),
        ]),
      ],
    });
  }

  const barNodes = (km.semaines || []).map((s) => {
    const b = el('i', { className: `pf-v2-bar${s.courant ? ' is-cur' : ''}` });
    b.style.setProperty('--v2-h', `${s.pct || 8}%`);
    return b;
  });
  const blNodes = (km.semaines || []).map((s) => el('span', { textContent: s.label }));
  const varStr = km.variationPct !== null ? `${km.variationPct > 0 ? '+' : ''}${km.variationPct} %` : null;

  return makeWidgetButton({
    key: 'kilometres',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${formatNumber(km.totalKm)} km`,
    onClick: onSelect,
    children: [
      widgetHeader(iconSpeedometer(), 'is-teal', titre),
      el('div', { className: 'pf-v2-n', textContent: formatNumber(km.totalKm) }),
      varStr !== null
        ? el('div', {
          className: km.variationPct >= 0 ? 'pf-v2-up' : 'pf-v2-dn',
          textContent: mobile ? varStr : t('v2.par_rapport_a', { pct: varStr, mois: moisCourtDeYm(km.moisPrecedent) }),
        })
        : null,
      !mobile && km.consoMoyenneL100 !== null
        ? el('div', { className: 'pf-v2-s', textContent: t('v2.conso_moy', { conso: km.consoMoyenneL100.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }) })
        : null,
      el('div', { className: 'pf-v2-bars is-green' }, barNodes),
      !mobile ? el('div', { className: 'pf-v2-bl' }, blNodes) : null,
    ],
  });
}

function buildWidgetFactures(fact, { mobile = false, onSelect }) {
  const titre = mobile ? t('v2.a_verifier') : t('v2.factures_a_verifier');
  if (!fact.aVerifier) {
    return makeWidgetButton({
      key: 'factures',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${t('v2.rien_a_verifier')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconInvoice(), 'is-amber', titre),
        emptyOkBlock(t('v2.rien_a_verifier')),
      ],
    });
  }

  const d = fact.derniere;
  return makeWidgetButton({
    key: 'factures',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${fact.aVerifier}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconInvoice(), 'is-amber', titre),
      el('div', { className: 'pf-v2-n' }, [
        String(fact.aVerifier),
        mobile ? el('small', { textContent: 'factures' }) : null,
      ]),
      el('div', { className: 'pf-v2-s', textContent: t('v2.lues_auto_valider') }),
      mobile
        ? el('span', { className: 'pf-v2-pill-btn pf-v2-mt', textContent: t('v2.verifier') })
        : (d ? el('div', { className: 'pf-v2-li pf-v2-mt' }, [
          el('b', { textContent: `${d.fournisseur || 'Facture'}${d.montantCentimes !== null ? ` · ${formatEurosDec(d.montantCentimes)}` : ''}` }),
          el('span', {}, [
            `${d.creePar ? `${d.creePar} · ` : ''}${formatRelatifFr(d.creeLe)} · `,
            el('em', { className: 'pf-v2-st is-blue', textContent: t('v2.verifier') }),
          ]),
        ]) : null),
    ],
  });
}

function activiteRowNode(item) {
  let icNode = iconInvoice();
  let icCls = '';
  let titre = '';
  let sub = '';
  let badge = null;

  if (item.type === 'facture') {
    icNode = iconInvoice();
    titre = `${item.conducteur || 'Conducteur'} a envoyé une facture`;
    sub = `${item.fournisseur || 'Facture'}${item.montantCentimes !== null ? ` · ${formatEurosDec(item.montantCentimes)}` : ''}`;
    if (item.statut === 'a_verifier') badge = 'Lue automatiquement';
  } else if (item.type === 'anomalie') {
    icNode = iconAlert();
    icCls = 'is-orange';
    titre = `Anomalie · ${item.vehicule || ''}`;
    sub = `${item.description || ''}${item.nbPhotos > 0 ? ` · ${item.nbPhotos} photo${item.nbPhotos > 1 ? 's' : ''}` : ''}`;
  } else if (item.type === 'anomalie_reglee') {
    icNode = iconCheck();
    icCls = 'is-green';
    titre = `Anomalie réglée · ${item.vehicule || ''}`;
    sub = item.description || '';
  } else if (item.type === 'kilometrage') {
    icNode = iconSpeedometer();
    icCls = 'is-blue';
    titre = `${item.conducteur || 'Conducteur'} a saisi son kilométrage`;
    sub = `${item.vehicule || ''} · ${formatNumber(item.km || 0)} km`;
  } else if (item.type === 'plein') {
    icNode = iconFuel();
    titre = `${item.conducteur || 'Conducteur'} a ajouté un plein`;
    sub = `${item.vehicule || ''} · ${Math.round(item.litres || 0)} L · ${formatEurosDec(item.montantCentimes || 0)}`;
  }

  return el('div', { className: 'pf-v2-nf' }, [
    el('i', { className: `pf-v2-nf-ic ${icCls}` }, [icNode]),
    el('b', { textContent: titre }),
    el('em', { className: 'pf-v2-nf-t', textContent: formatRelatifFr(item.date) }),
    el('span', { className: 'pf-v2-nf-sub' }, [
      sub,
      badge ? el('span', { className: 'pf-v2-ia', textContent: badge }) : null,
    ]),
  ]);
}

function buildWidgetActivite(act, { mobile = false, onSelect }) {
  const titre = t('v2.activite_conducteurs');
  if (!act.items || act.items.length === 0) {
    return makeWidgetButton({
      key: 'activite',
      sizeClass: 'is-l',
      mobile,
      ariaLabel: `${titre} : ${t('v2.activite_vide')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconBell(), 'is-dark', titre),
        el('div', { className: 'pf-v2-emp' }, [
          el('b', { textContent: t('v2.activite_vide') }),
          document.createTextNode(t('v2.activite_vide_sous')),
          el('span', { className: 'pf-v2-pill-btn is-soft', textContent: t('v2.inviter_conducteurs') }),
        ]),
      ],
    });
  }

  return makeWidgetButton({
    key: 'activite',
    sizeClass: 'is-l',
    mobile,
    ariaLabel: `${titre} : ${act.items.length} saisies récentes`,
    onClick: onSelect,
    children: [
      widgetHeader(iconBell(), 'is-dark', titre, t('v2.tout_voir')),
      ...act.items.slice(0, 5).map(activiteRowNode),
    ],
  });
}

function buildWidgetAnomalies(ano, { mobile = false, onSelect }) {
  const titre = t('v2.anomalies');
  if (!ano.ouvertes) {
    return makeWidgetButton({
      key: 'anomalies',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${t('v2.aucune_anomalie')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconAlert(), 'is-orange', titre),
        emptyOkBlock(t('v2.aucune_anomalie')),
      ],
    });
  }

  const rows = (ano.items || []).slice(0, 2).map((a) => {
    const estPec = a.statut === 'prise_en_charge';
    return el('div', { className: 'pf-v2-li' }, [
      el('b', { textContent: `${a.vehiculeModele} · ${a.categorie}` }),
      el('span', {}, [
        el('em', { className: `pf-v2-st ${estPec ? 'is-b' : 'is-a'}`, textContent: estPec ? 'Prise en charge' : 'Envoyée' }),
        mobile ? '' : ` · ${formatRelatifFr(a.creeLe)}`,
      ]),
    ]);
  });

  return makeWidgetButton({
    key: 'anomalies',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${ano.ouvertes} ${ano.ouvertes > 1 ? t('v2.ouvertes') : t('v2.ouverte')}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconAlert(), 'is-orange', titre),
      el('div', { className: 'pf-v2-n' }, [
        String(ano.ouvertes),
        el('small', { textContent: ano.ouvertes > 1 ? t('v2.ouvertes') : t('v2.ouverte') }),
      ]),
      el('div', { className: 'pf-v2-mt' }, rows),
    ],
  });
}

function buildWidgetAmendesSinistres(amd, { mobile = false, onSelect }) {
  const titre = mobile ? t('v2.amendes') : t('v2.amendes_sinistres');
  if (!amd.amendesADesigner && !amd.sinistresEnCours) {
    return makeWidgetButton({
      key: 'amendes_sinistres',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${t('v2.rien_a_designer')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconShield(), 'is-pink', titre),
        emptyOkBlock(t('v2.rien_a_designer')),
      ],
    });
  }

  return makeWidgetButton({
    key: 'amendes_sinistres',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${amd.amendesADesigner} ${t('v2.a_designer')}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconShield(), 'is-pink', titre),
      el('div', { className: 'pf-v2-n' }, [
        String(amd.amendesADesigner),
        el('small', { textContent: t('v2.a_designer') }),
      ]),
      amd.premiereDateLimite
        ? el('div', {
          className: 'pf-v2-s is-amber',
          textContent: mobile
            ? t('v2.avant_le', { date: formatDateCourteFr(amd.premiereDateLimite) })
            : t('v2.premiere_avant', { date: formatDateCourteFr(amd.premiereDateLimite) }),
        })
        : null,
      amd.premierSinistre
        ? (mobile
          ? el('div', { className: 'pf-v2-mt pf-v2-s', textContent: `${amd.sinistresEnCours} sinistre${amd.sinistresEnCours > 1 ? 's' : ''} en cours` })
          : el('div', { className: 'pf-v2-li pf-v2-mt' }, [
            el('b', { textContent: `Sinistre · ${amd.premierSinistre.vehicule}` }),
            el('span', {}, [el('em', { className: 'pf-v2-st is-b', textContent: t('v2.chez_assureur') })]),
          ]))
        : null,
    ],
  });
}

function buildWidgetSaisies(saisies, { mobile = false, onSelect }) {
  const titre = mobile ? t('v2.km_non_saisi_court') : t('v2.km_non_saisi');
  if (!saisies.nbConducteurs) {
    return makeWidgetButton({
      key: 'saisies',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${t('v2.tout_monde_a_jour')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconClock(), 'is-blue', titre),
        emptyOkBlock(t('v2.tout_monde_a_jour')),
      ],
    });
  }

  return makeWidgetButton({
    key: 'saisies',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${saisies.nbConducteurs} ${saisies.nbConducteurs > 1 ? t('v2.conducteurs_plur') : t('v2.conducteur_sing')}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconClock(), 'is-blue', titre),
      el('div', { className: 'pf-v2-n' }, [
        String(saisies.nbConducteurs),
        el('small', { textContent: saisies.nbConducteurs > 1 ? t('v2.conducteurs_plur') : t('v2.conducteur_sing') }),
      ]),
      el('div', { className: 'pf-v2-s', textContent: t('v2.sans_releve_depuis', { jours: saisies.seuilJours }) }),
      mobile
        ? el('span', { className: 'pf-v2-pill-btn is-soft pf-v2-mt', textContent: t('v2.relancer') })
        : (saisies.premier ? el('div', { className: 'pf-v2-li pf-v2-mt' }, [
          el('b', { textContent: `${saisies.premier.nom} · ${saisies.premier.vehiculeModele}` }),
          el('span', { textContent: saisies.premier.dernierReleve ? `dernier relevé ${formatDateCourteFr(saisies.premier.dernierReleve)}` : 'aucun relevé' }),
          el('em', { className: 'pf-v2-st is-blue', textContent: t('v2.relancer_email') }),
        ]) : null),
    ],
  });
}

function buildWidgetAbonnement(abo, { mobile = false, onSelect }) {
  const titre = t('v2.abonnement');
  const fill = el('i', { className: 'pf-v2-gauge-fill' });
  fill.style.setProperty('--v2-w', `${Math.max(4, abo.pourcent || 0)}%`);

  if (abo.statut === 'essai') {
    const jours = abo.joursEssaiRestants ?? 0;
    return makeWidgetButton({
      key: 'abonnement',
      sizeClass: 'is-s',
      mobile,
      ariaLabel: `${titre} : ${jours} ${t('v2.jours_essai')}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconCard(), 'is-blue', titre),
        el('div', { className: 'pf-v2-n' }, [
          String(jours),
          el('small', { textContent: t('v2.jours_essai') }),
        ]),
        el('div', { className: 'pf-v2-s', textContent: t('v2.essai_desc', { date: formatDateCourteFr(abo.essaiJusquau).replace(/\.$/, '') }) }),
        el('div', { className: 'pf-v2-gauge' }, [fill]),
        el('span', { className: 'pf-v2-pill-btn is-soft pf-v2-mt', textContent: t('v2.choisir_forfait') }),
      ],
    });
  }

  return makeWidgetButton({
    key: 'abonnement',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${titre} : ${abo.vehiculesActifs} sur ${abo.maxVehicules}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconCard(), 'is-blue', titre),
      el('div', { className: 'pf-v2-abo-title', textContent: mobile ? `${abo.maxVehicules} ${t('v2.vehicules')}` : t('v2.jusqua_vehicules', { max: abo.maxVehicules }) }),
      abo.prixHtCentimes !== null
        ? el('div', { className: 'pf-v2-s', textContent: t('v2.prix_ht_mois', { prix: formatEurosEntiers(abo.prixHtCentimes) }) })
        : null,
      el('div', { className: 'pf-v2-mt' }, [
        el('div', { className: 'pf-v2-abo-row' }, [
          el('span', { textContent: mobile ? `${abo.vehiculesActifs} sur ${abo.maxVehicules}` : t('v2.vehicules_sur', { actifs: abo.vehiculesActifs, max: abo.maxVehicules }) }),
          !mobile ? el('b', { textContent: `${abo.pourcent} %` }) : null,
        ]),
        el('div', { className: 'pf-v2-gauge' }, [fill]),
        !mobile && abo.periodePayeeFin
          ? el('div', { className: 'pf-v2-s', textContent: t('v2.prochain_prelevement', { date: formatDateCourteFr(abo.periodePayeeFin) }) })
          : null,
      ]),
    ],
  });
}

// ============================================================================
// Construction des 8 widgets conducteur (H3 / HM3)
// ============================================================================

function buildDriverWidgets(w, { mobile = false, onSelect }) {
  const list = [];

  // 1. À faire (desktop 2×2)
  if (!mobile) {
    const evs = (w.aFaire?.items || []).slice(0, 3).map((it) => {
      const ev = el('div', { className: 'pf-v2-ev' }, [
        el('div', {}, [
          el('b', { textContent: it.type === 'km_jour' ? t('v2.saisir_km') : (it.titre || '') }),
          el('span', {
            textContent: it.type === 'km_jour'
              ? 'Ce soir, comme chaque jour'
              : (it.rdvLe ? `${formatDateRdvFr(it.rdvLe)}${it.rdvLieu ? ` · ${it.rdvLieu}` : ''}` : `Avant le ${formatDateCourteFr(it.dateEcheance)}`),
          }),
        ]),
      ]);
      ev.style.setProperty('--v2-c', it.couleur || '#0A84FF');
      return ev;
    });

    const regles = (w.aFaire?.reglesRecemment || []).slice(0, 1).map((r) => {
      const ev = el('div', { className: 'pf-v2-ev is-done' }, [
        el('div', {}, [
          el('b', { textContent: r.description }),
          el('span', { textContent: `Réglé${r.regleePar ? ` par ${r.regleePar}` : ''} le ${formatDateCourteFr(r.regleeLe)}` }),
        ]),
      ]);
      ev.style.setProperty('--v2-c', '#34C759');
      return ev;
    });

    list.push(makeWidgetButton({
      key: 'a_faire',
      sizeClass: 'is-l',
      mobile: false,
      ariaLabel: `${t('v2.a_faire')} : ${(w.aFaire?.items || []).length}`,
      onClick: onSelect,
      children: [
        widgetHeader(iconCalendar(), 'is-red', t('v2.a_faire')),
        ...(evs.length > 0 ? evs : [emptyOkBlock('Tout est à jour')]),
        ...(regles.length > 0 ? [el('div', { className: 'pf-v2-gt', textContent: t('v2.regle_recemment') }), ...regles] : []),
      ],
    }));
  }

  // 2. Mon véhicule
  const mv = w.monVehicule;
  const monVehNode = makeWidgetButton({
    key: 'mon_vehicule',
    sizeClass: mobile ? 'is-m' : 'is-s',
    mobile,
    ariaLabel: `${t('v2.mon_vehicule')} : ${mv ? `${mv.marque} ${mv.modele}` : 'Aucun'}`,
    onClick: onSelect,
    children: mv ? [
      widgetHeader(iconVehicle(), 'is-blue', t('v2.mon_vehicule')),
      el('div', { className: 'pf-v2-abo-title', textContent: mobile ? `${mv.marque} ${mv.modele} · ${mv.plaque}` : `${mv.marque} ${mv.modele}` }),
      !mobile ? el('div', { className: 'pf-v2-s', textContent: `${mv.plaque} · ${formatNumber(mv.kilometrage)} km` }) : null,
      el('div', { className: 'pf-v2-mt' }, (mv.echeances || []).slice(0, mobile ? 3 : 2).map((ec) => el('div', { className: 'pf-v2-li' }, [
        el('b', { className: 'is-med', textContent: ec.nom }),
        el('span', {
          className: 'pf-v2-li-val',
          textContent: ec.restantKm !== null ? `dans ${formatNumber(ec.restantKm)} km` : formatDateCourteFr(ec.rdvLe || ec.dateEcheance),
        }),
      ]))),
    ] : [
      widgetHeader(iconVehicle(), 'is-blue', t('v2.mon_vehicule')),
      el('div', { className: 'pf-v2-emp' }, [el('b', { textContent: 'Aucun véhicule affecté' })]),
    ],
  });

  // 3. Mes kilomètres
  const mk = w.mesKilometres || {};
  const kmBars = (mk.semaines || []).map((s) => {
    const b = el('i', { className: `pf-v2-bar${s.courant ? ' is-cur' : ''}` });
    b.style.setProperty('--v2-h', `${s.pct || 8}%`);
    return b;
  });
  const mesKmNode = makeWidgetButton({
    key: 'mes_kilometres',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.mes_km_court', { mois: moisCourtDeYm(mk.mois) })} : ${formatNumber(mk.totalKm || 0)} km`,
    onClick: onSelect,
    children: [
      widgetHeader(iconSpeedometer(), 'is-teal', mobile ? t('v2.mes_km_court', { mois: moisCourtDeYm(mk.mois) }) : t('v2.mes_km', { mois: moisCourtDeYm(mk.mois) })),
      el('div', { className: 'pf-v2-n', textContent: formatNumber(mk.totalKm || 0) }),
      el('div', { className: 'pf-v2-s', textContent: mk.dernierReleveLe ? `Dernier relevé ${formatRelatifFr(mk.dernierReleveLe)}` : t('v2.pas_de_releve') }),
      el('div', { className: 'pf-v2-bars is-green' }, kmBars),
      !mobile ? el('div', { className: 'pf-v2-bl' }, (mk.semaines || []).map((s) => el('span', { textContent: s.label }))) : null,
    ],
  });

  // 4. Dernier plein
  const dp = w.dernierPlein;
  const pleinNode = makeWidgetButton({
    key: 'dernier_plein',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.dernier_plein')} : ${dp ? `${Math.round(dp.litres)} L` : 'Aucun'}`,
    onClick: onSelect,
    children: dp ? [
      widgetHeader(iconFuel(), 'is-dark', t('v2.dernier_plein')),
      el('div', { className: 'pf-v2-n' }, [String(Math.round(dp.litres)), el('small', { textContent: mobile ? 'L' : t('v2.litres') })]),
      el('div', { className: 'pf-v2-s', textContent: `${formatEurosDec(dp.montantCentimes)}${dp.station ? ` · ${dp.station}` : ''}` }),
      el('div', { className: 'pf-v2-mt pf-v2-s', textContent: t('v2.pleins_ce_mois', { n: dp.pleinsCeMois }) }),
    ] : [
      widgetHeader(iconFuel(), 'is-dark', t('v2.dernier_plein')),
      el('div', { className: 'pf-v2-emp' }, [el('b', { textContent: 'Aucun plein enregistré' })]),
    ],
  });

  // 5. Mes factures
  const mf = w.mesFactures || { ceMois: 0, items: [] };
  const factNode = makeWidgetButton({
    key: 'mes_factures',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.mes_factures')} : ${mf.ceMois}`,
    onClick: onSelect,
    children: [
      widgetHeader(iconInvoice(), 'is-amber', t('v2.mes_factures')),
      el('div', { className: 'pf-v2-n' }, [String(mf.ceMois), el('small', { textContent: t('v2.ce_mois') })]),
      el('div', { className: 'pf-v2-mt' }, (mf.items || []).slice(0, mobile ? 1 : 2).map((f) => el('div', { className: 'pf-v2-li' }, [
        el('b', { textContent: `${f.fournisseur || 'Facture'}${f.montantCentimes !== null ? ` · ${formatEurosDec(f.montantCentimes)}` : ''}` }),
        el('span', {}, [
          el('em', { className: `pf-v2-st ${f.statut === 'validee' ? 'is-g' : 'is-a'}`, textContent: f.statut === 'validee' ? 'Acceptée' : 'À vérifier' }),
        ]),
      ]))),
    ],
  });

  // 6. Message du gestionnaire (desktop 2×1)
  const msg = w.messageGestionnaire;
  const msgNode = makeWidgetButton({
    key: 'message_gestionnaire',
    sizeClass: 'is-m',
    mobile: false,
    ariaLabel: msg ? t('v2.message_gestionnaire', { nom: msg.auteur }) : t('v2.message_du_gestionnaire'),
    onClick: onSelect,
    children: msg ? [
      widgetHeader(iconMessage(), 'is-blue', t('v2.message_gestionnaire', { nom: msg.auteur })),
      el('div', { className: 'pf-v2-abo-title', textContent: msg.titre }),
      el('div', { className: 'pf-v2-s', textContent: msg.message }),
      el('div', { className: 'pf-v2-mt pf-v2-s', textContent: formatRelatifFr(msg.creeLe) }),
    ] : [
      widgetHeader(iconMessage(), 'is-blue', t('v2.message_du_gestionnaire')),
      el('div', { className: 'pf-v2-emp' }, [el('b', { textContent: t('v2.aucun_message') })]),
    ],
  });

  // 7. Mes anomalies (desktop 1×1)
  const ma = w.mesAnomalies || { ouvertes: 0, items: [] };
  const anomNode = makeWidgetButton({
    key: 'mes_anomalies',
    sizeClass: 'is-s',
    mobile: false,
    ariaLabel: `${t('v2.mes_anomalies')} : ${ma.ouvertes}`,
    onClick: onSelect,
    children: ma.ouvertes > 0 ? [
      widgetHeader(iconAlert(), 'is-orange', t('v2.mes_anomalies')),
      el('div', { className: 'pf-v2-n' }, [String(ma.ouvertes), el('small', { textContent: ma.ouvertes > 1 ? t('v2.ouvertes') : t('v2.ouverte') })]),
      el('div', { className: 'pf-v2-mt pf-v2-s', textContent: ma.items[0]?.description || '' }),
    ] : [
      widgetHeader(iconAlert(), 'is-orange', t('v2.mes_anomalies')),
      emptyOkBlock(t('v2.aucune_en_cours'), ma.derniereRegleeLe ? `La dernière a été réglée le ${formatDateCourteFr(ma.derniereRegleeLe)}.` : null),
    ],
  });

  // 8. Mes amendes
  const mam = w.mesAmendes || { enCours: 0, items: [] };
  const amdNode = makeWidgetButton({
    key: 'mes_amendes',
    sizeClass: 'is-s',
    mobile,
    ariaLabel: `${t('v2.mes_amendes')} : ${mam.enCours}`,
    onClick: onSelect,
    children: mam.enCours > 0 ? [
      widgetHeader(iconShield(), 'is-pink', t('v2.mes_amendes')),
      el('div', { className: 'pf-v2-n', textContent: String(mam.enCours) }),
      el('div', { className: 'pf-v2-mt pf-v2-s', textContent: mam.items[0]?.infraction || '' }),
    ] : [
      widgetHeader(iconShield(), 'is-pink', t('v2.mes_amendes')),
      emptyOkBlock(mobile ? 'Aucune' : t('v2.aucune_amende'), mobile ? null : t('v2.aucune_amende_sous')),
    ],
  });

  if (mobile) {
    return [mesKmNode, pleinNode, monVehNode, factNode, amdNode];
  }
  return [...list, monVehNode, mesKmNode, pleinNode, factNode, msgNode, anomNode, amdNode];
}

// ============================================================================
// Montage des grilles (ordinateur & mobile) + rafraîchissement sur événements
// ============================================================================

const EVENEMENTS_RAFRAICHISSEMENT = [
  'pf:equipe-changed',
  'pf:vehicules-changed',
  'pf:echeances-changed',
  'pf:couts-changed',
  'pf:activite-changed',
  'pf:sinistres-changed',
  'pf:abonnement-changed',
];

function renderManagerGridInto(gridEl, data, { mobile = false, onSelect }) {
  const w = data?.widgets;
  if (!w) return;
  const select = (key, btnEl) => onSelect?.(key, btnEl, data);
  const cards = mobile
    ? [
      buildWidgetFlotte(w.flotte, { mobile: true, onSelect: select }),
      buildWidgetCout(w.cout, { mobile: true, onSelect: select }),
      buildWidgetRendezVous(w.rendezVous, { mobile: true, onSelect: select }),
      buildWidgetActivite(w.activite, { mobile: true, onSelect: select }),
      buildWidgetAnomalies(w.anomalies, { mobile: true, onSelect: select }),
      buildWidgetAmendesSinistres(w.amendesSinistres, { mobile: true, onSelect: select }),
      buildWidgetFactures(w.factures, { mobile: true, onSelect: select }),
      buildWidgetKilometres(w.kilometres, { mobile: true, onSelect: select }),
      buildWidgetSaisies(w.saisies, { mobile: true, onSelect: select }),
      buildWidgetAbonnement(w.abonnement, { mobile: true, onSelect: select }),
    ]
    : [
      buildWidgetFlotte(w.flotte, { onSelect: select }),
      buildWidgetConducteurs(w.conducteurs, { onSelect: select }),
      buildWidgetCout(w.cout, { onSelect: select }),
      buildWidgetRendezVous(w.rendezVous, { onSelect: select }),
      buildWidgetKilometres(w.kilometres, { onSelect: select }),
      buildWidgetFactures(w.factures, { onSelect: select }),
      buildWidgetActivite(w.activite, { onSelect: select }),
      buildWidgetAnomalies(w.anomalies, { onSelect: select }),
      buildWidgetAmendesSinistres(w.amendesSinistres, { onSelect: select }),
      buildWidgetSaisies(w.saisies, { onSelect: select }),
      buildWidgetAbonnement(w.abonnement, { onSelect: select }),
    ];
  gridEl.replaceChildren(...cards);
}

/** Monte la grille gestionnaire sur la scène desktop (11 widgets). */
export function mountGrilleGestionnaireDesktop(stageEl, ctx, { onSelectWidget, onDataLoaded } = {}) {
  if (!stageEl) return () => {};
  stageEl.querySelectorAll('.pf-v2-grid').forEach((n) => n.remove());

  const gridEl = el('section', { className: 'pf-v2-grid', 'aria-label': 'Widgets de la flotte' });
  stageEl.appendChild(gridEl);

  let premierRendu = true;
  const charger = () => {
    if (ctx.signal?.aborted || !gridEl.isConnected) return;
    getAccueilWidgets().then((data) => {
      if (ctx.signal?.aborted || !gridEl.isConnected) return;
      renderManagerGridInto(gridEl, data, { mobile: false, onSelect: onSelectWidget });
      onDataLoaded?.(data);
      if (premierRendu) {
        premierRendu = false;
        entreeWidgets(gridEl.querySelectorAll('.pf-v2-w'), 'pf_accueil_v2_vu');
      }
    }).catch(() => {});
  };

  charger();
  const onEvt = () => charger();
  EVENEMENTS_RAFRAICHISSEMENT.forEach((evt) => {
    window.addEventListener(evt, onEvt, ctx.signal ? { signal: ctx.signal } : undefined);
  });

  const nettoyer = () => gridEl.remove();
  ctx.signal?.addEventListener('abort', nettoyer, { once: true });
  return nettoyer;
}

/** Monte la grille conducteur sur la scène desktop (8 widgets). */
export function mountGrilleConducteurDesktop(stageEl, ctx, { onSelectWidget } = {}) {
  if (!stageEl) return () => {};
  stageEl.querySelectorAll('.pf-v2-grid').forEach((n) => n.remove());

  const gridEl = el('section', { className: 'pf-v2-grid is-driver', 'aria-label': 'Mes widgets' });
  stageEl.appendChild(gridEl);

  let premierRendu = true;
  const charger = () => {
    if (ctx.signal?.aborted || !gridEl.isConnected) return;
    getAccueilWidgetsConducteur().then((data) => {
      if (ctx.signal?.aborted || !gridEl.isConnected) return;
      const cards = buildDriverWidgets(data.widgets || {}, {
        mobile: false,
        onSelect: (key, btnEl) => onSelectWidget?.(key, btnEl, data),
      });
      gridEl.replaceChildren(...cards);
      if (premierRendu) {
        premierRendu = false;
        entreeWidgets(gridEl.querySelectorAll('.pf-v2-w'), 'pf_accueil_v2_cond_vu');
      }
    }).catch(() => {});
  };

  charger();
  const onEvt = () => charger();
  EVENEMENTS_RAFRAICHISSEMENT.forEach((evt) => {
    window.addEventListener(evt, onEvt, ctx.signal ? { signal: ctx.signal } : undefined);
  });

  const nettoyer = () => gridEl.remove();
  ctx.signal?.addEventListener('abort', nettoyer, { once: true });
  return nettoyer;
}

/** Rend la grille gestionnaire mobile (HM1–HM2) dans le conteneur fourni. */
export function renderGrilleGestionnaireMobile(container, ctx, { onSelectWidget } = {}) {
  const gridEl = el('div', { className: 'pf-v2-mg' });
  container.replaceChildren(gridEl);

  const charger = () => {
    if (ctx.signal?.aborted || !gridEl.isConnected) return;
    getAccueilWidgets().then((data) => {
      if (ctx.signal?.aborted || !gridEl.isConnected) return;
      renderManagerGridInto(gridEl, data, { mobile: true, onSelect: onSelectWidget });
    }).catch(() => {});
  };

  charger();
  const onEvt = () => charger();
  EVENEMENTS_RAFRAICHISSEMENT.forEach((evt) => {
    window.addEventListener(evt, onEvt, ctx.signal ? { signal: ctx.signal } : undefined);
  });
}

/** Rend la grille conducteur mobile (HM3) dans le conteneur fourni. */
export function renderGrilleConducteurMobile(container, ctx, { onSelectWidget } = {}) {
  const gridEl = el('div', { className: 'pf-v2-mg' });
  container.replaceChildren(gridEl);

  const charger = () => {
    if (ctx.signal?.aborted || !gridEl.isConnected) return;
    getAccueilWidgetsConducteur().then((data) => {
      if (ctx.signal?.aborted || !gridEl.isConnected) return;
      const cards = buildDriverWidgets(data.widgets || {}, {
        mobile: true,
        onSelect: (key, btnEl) => onSelectWidget?.(key, btnEl, data),
      });
      gridEl.replaceChildren(...cards);
    }).catch(() => {});
  };

  charger();
  const onEvt = () => charger();
  EVENEMENTS_RAFRAICHISSEMENT.forEach((evt) => {
    window.addEventListener(evt, onEvt, ctx.signal ? { signal: ctx.signal } : undefined);
  });
}

/** Rend la liste « À compléter » + encart « Les rappels partent tout seuls » dans la fenêtre Aujourd'hui (H2). */
export function renderACompleterH2(items, { openApp }) {
  const frag = document.createDocumentFragment();
  if (Array.isArray(items) && items.length > 0) {
    frag.appendChild(el('div', { className: 'pf-grp', textContent: t('v2.a_completer') }));
    for (const it of items.slice(0, 4)) {
      const estPermis = it.categorie === 'permis';
      const titreCat = it.categorie === 'controle_technique'
        ? 'Contrôle technique'
        : (it.categorie === 'assurance' ? 'Assurance' : (estPermis ? 'Permis' : 'Entretien'));
      const ic = it.categorie === 'assurance' ? iconShield() : (estPermis ? iconCard() : iconCheck());
      frag.appendChild(el('div', { className: 'pf-v2-sug' }, [
        el('div', { className: 'pf-v2-sug-ic', 'aria-hidden': 'true' }, [ic]),
        el('div', {}, [
          el('b', { textContent: `${titreCat} · ${it.nom}` }),
          el('span', { textContent: estPermis ? t('v2.permis_non_renseigne') : `${it.plaque} · ${t('v2.aucune_date')}` }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary',
          textContent: t('v2.ajouter'),
          onClick: () => openApp('echeances', {
            openNewEcheance: true,
            preCible: { type: it.cibleType, id: it.cibleId },
          }),
        }),
      ]));
    }
  }
  frag.appendChild(el('div', { className: 'pf-v2-hint' }, [
    el('b', { textContent: t('v2.rappels_tout_seuls') }),
    document.createTextNode(t('v2.rappels_tout_seuls_desc')),
  ]));
  return frag;
}
