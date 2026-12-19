// Écran Échéances (phase 3, maquettes validées « Phase 3 ») :
// Bureau : fenêtre à trois colonnes (types et statuts, calendrier Liste / Mois / Année, détail) et feuilles.
// Mobile : liste / semaine / mois, fiche d'une échéance et feuilles iOS.

import {
  annulerEcheance,
  getEcheance,
  getRappels,
  listEcheances,
  listEquipe,
  listVehicules,
} from '../api.js';
import { openAddDocumentSheet, openDocumentPreviewSheet } from '../documents-ui.js';
import {
  CATEGORIES,
  addDaysIso,
  buildDetail,
  buildSheetContent,
  categorieInfo,
  chipEl,
  dateEffective,
  dateLongue,
  jourLong,
  jourCourt,
  jourMoisCourt,
  heureCourte,
  monthTitle,
  moisNom,
  nomCible,
  parseIso,
  statutChip,
  titreEcheance,
  toIso,
} from '../echeances-ui.js';
import { buildPlaque, el, shortDriverName, todayIso } from '../format.js';
import { iconCalendar, iconChevronLeft, iconChevronRight, iconPlus } from '../icons.js';

const STATUT_FILTRES = [
  { id: 'retard', label: 'En retard', dot: 'is-red' },
  { id: 'bientot', label: 'Sous 30 jours', dot: 'is-amber' },
  { id: 'faites', label: 'Faites ce mois', dot: 'is-green' },
];

const VUES = [
  { value: 'liste', label: 'Liste' },
  { value: 'mois', label: 'Mois' },
  { value: 'annee', label: 'Année' },
];

/** Données partagées bureau / mobile. */
async function chargerDonnees() {
  const data = await listEcheances();
  return {
    echeances: Array.isArray(data?.echeances) ? data.echeances : [],
    types: Array.isArray(data?.types) ? data.types : [],
    compteurs: data?.compteurs ?? { parType: {}, retard: 0, bientot: 0, faitesMois: 0 },
    aujourdhui: data?.aujourdhui ?? todayIso(),
  };
}

async function chargerContexteNouvelle() {
  const [vehicules, equipe, rappels] = await Promise.all([
    listVehicules({ filtre: 'tous' }),
    listEquipe(),
    getRappels().catch(() => null),
  ]);
  return {
    vehicules: Array.isArray(vehicules?.vehicules) ? vehicules.vehicules : [],
    conducteurs: (Array.isArray(equipe?.utilisateurs) ? equipe.utilisateurs : []).filter((u) => u.actif && u.role === 'conducteur'),
    rappels: rappels?.reglages ?? null,
  };
}

function filtrer(echeances, filtres, aujourdhui) {
  const debutMois = `${aujourdhui.slice(0, 7)}-01`;
  return echeances.filter((e) => {
    if (filtres.type && e.type.id !== filtres.type) {
      return false;
    }
    if (filtres.statut === 'retard') {
      return e.urgence === 'retard' && e.statut !== 'fait';
    }
    if (filtres.statut === 'bientot') {
      return e.urgence === 'bientot' && e.statut !== 'fait';
    }
    if (filtres.statut === 'faites') {
      return e.statut === 'fait' && (e.faitLe ?? '') >= debutMois;
    }
    return e.statut !== 'fait' || (e.faitLe ?? '') >= debutMois;
  });
}

/** Regroupe les échéances de la liste : retard, semaine, puis mois, puis faites. */
function grouper(echeances, aujourdhui) {
  const finSemaine = addDaysIso(aujourdhui, 7);
  const mois0 = aujourdhui.slice(0, 7);
  const prochain = toIso(new Date(parseIso(aujourdhui).getFullYear(), parseIso(aujourdhui).getMonth() + 1, 1, 12)).slice(0, 7);
  const groupes = new Map();
  const ajouter = (cle, titre, e) => {
    if (!groupes.has(cle)) {
      groupes.set(cle, { titre, items: [] });
    }
    groupes.get(cle).items.push(e);
  };
  const tri = (a, b) => String(dateEffective(a) ?? '9999').localeCompare(String(dateEffective(b) ?? '9999'));
  const ouvertes = echeances.filter((e) => e.statut !== 'fait').sort(tri);
  for (const e of ouvertes) {
    const d = dateEffective(e) ?? '9999-12-31';
    if (e.urgence === 'retard') {
      ajouter('0', 'En retard', e);
    } else if (!dateEffective(e)) {
      ajouter('4', 'Au kilométrage', e);
    } else if (d <= finSemaine) {
      ajouter('1', 'Cette semaine', e);
    } else if (d.slice(0, 7) === mois0 || d.slice(0, 7) === prochain) {
      const suivant = moisNom(parseIso(`${prochain}-01`).getMonth());
      ajouter('2', `Ce mois-ci et ${suivant}`, e);
    } else {
      const dt = parseIso(d);
      ajouter(`3-${d.slice(0, 7)}`, monthTitle(dt.getFullYear(), dt.getMonth()), e);
    }
  }
  const faites = echeances.filter((e) => e.statut === 'fait').sort((a, b) => String(b.faitLe).localeCompare(String(a.faitLe)));
  for (const e of faites) {
    ajouter('9', 'Faites ce mois', e);
  }
  return [...groupes.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, g]) => g);
}

function sousTitreLigne(e) {
  const parties = [];
  if (e.cibleType === 'vehicule' && e.vehicule) {
    parties.push(e.vehicule.plaque);
    if (e.mode === 'km') {
      parties.push(`à ${new Intl.NumberFormat('fr-FR').format(e.kmEcheance)} km, compteur ${new Intl.NumberFormat('fr-FR').format(e.vehicule.kilometrage)} km`);
    } else if (e.note) {
      parties.push(e.note);
    } else if (e.conducteur) {
      parties.push(shortDriverName(e.conducteur.prenom, e.conducteur.nom));
    }
  } else if (e.cibleType === 'conducteur') {
    parties.push(e.note || e.type.nom);
  }
  return parties.join(' · ');
}

function dateColonne(e) {
  if (e.statut === 'fait') {
    return jourMoisCourt(e.faitLe);
  }
  if (e.mode === 'km') {
    return e.dateEstimee ? `vers le ${jourMoisCourt(e.dateEstimee)}` : '';
  }
  if (e.statut === 'rdv_pris' && e.rdv) {
    return jourCourt(String(e.rdv.le).slice(0, 10));
  }
  return jourCourt(e.dateEcheance);
}

function ligneEcheance(e, selected, onSelect) {
  const cat = categorieInfo(e.type.categorie);
  const titre = `${titreEcheance(e)}${e.mode === 'km' && e.statut !== 'fait' ? ' (estimée)' : ''} · ${nomCible(e)}`;
  return el('button', {
    type: 'button',
    className: `pf-ec-row${selected ? ' is-selected' : ''}${e.statut === 'fait' ? ' is-done' : ''}`,
    'aria-pressed': selected ? 'true' : 'false',
    onClick: onSelect,
  }, [
    el('span', { className: `pf-ec-bar pf-ec-bg-${cat.css}` }),
    el('span', { className: 'pf-ec-rmain' }, [
      el('b', { textContent: titre }),
      el('span', { textContent: sousTitreLigne(e) }),
    ]),
    el('span', { className: 'pf-ec-rdate', textContent: dateColonne(e) }),
    chipEl(statutChip(e)),
  ]);
}

// ================================================================= BUREAU

export function renderEcheancesDesktop(container, ctx) {
  const { signal } = ctx;
  const aujourdhuiIso = todayIso();
  let data = { echeances: [], types: [], compteurs: { parType: {} }, aujourdhui: aujourdhuiIso };
  let vue = 'liste';
  let curseur = parseIso(aujourdhuiIso); // mois affiché (vue Mois) / année (vue Année)
  let moisAnnee = null; // mois sélectionné dans la vue Année
  let filtres = { type: null, statut: null };
  let selectedId = null;
  let detail = null;
  let overlay = null;
  let opener = null;
  let pendingNew = Boolean(ctx.openNewEcheance);
  let pendingSelect = ctx.selectEcheance ?? null; // { id, action } venant de l’accueil
  let rappelsTexte = '30, 15 et 3 jours avant, au gestionnaire et au conducteur.';

  const sideEl = el('aside', { className: 'pf-ec-side' });
  const midEl = el('div', { className: 'pf-ec-mid' });
  const detEl = el('div', { className: 'pf-ec-det' });
  container.textContent = '';
  container.appendChild(el('div', { className: 'pf-ec-finder' }, [sideEl, midEl, detEl]));

  const onKey = (event) => {
    if (event.key === 'Escape' && overlay) {
      event.preventDefault();
      event.stopPropagation();
      closeSheet();
    }
  };
  function closeSheet() {
    document.removeEventListener('keydown', onKey, true);
    overlay?.remove();
    overlay = null;
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }
  function mount(node) {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    overlay?.remove();
    overlay = node;
    container.appendChild(node);
    document.addEventListener('keydown', onKey, true);
  }

  function emit() {
    window.dispatchEvent(new CustomEvent('pf:echeances-changed'));
  }

  async function ouvrirFeuille(kind, e = null) {
    let contenu;
    try {
      const extra = kind === 'nouvelle'
        ? { ...(await chargerContexteNouvelle()), types: data.types, preCible: ctx.preCible ?? null }
        : {};
      contenu = buildSheetContent(kind, extra, e);
    } catch {
      return;
    }
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submit = el('button', { type: 'submit', className: 'pf-btn', textContent: contenu.libelle });
    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submit.disabled = true;
        try {
          const resultat = await contenu.submit();
          closeSheet();
          if (resultat?.id) {
            selectedId = resultat.id;
          }
          emit();
          await charger();
        } catch (err) {
          errEl.textContent = err.message || 'Action impossible. Réessayez.';
          errEl.hidden = false;
          submit.disabled = false;
        }
      },
    }, [
      ...contenu.fields,
      contenu.aide,
      errEl,
      el('div', { className: 'pf-shf' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: closeSheet }),
        el('span', { className: 'pf-spacer' }),
        submit,
      ]),
    ]);
    mount(el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': contenu.titre }, [
      el('div', { className: 'pf-sheet pf-ec-sheet' }, [
        el('div', { className: 'pf-shh pf-ec-shh' }, [
          el('h4', { textContent: contenu.titre }),
          contenu.sousTitre ? el('span', { className: 'pf-ec-sub', textContent: contenu.sousTitre }) : null,
        ]),
        contenu.sousTitre2 ? el('p', { className: 'pf-ec-sub2', textContent: contenu.sousTitre2 }) : null,
        form,
      ]),
    ]));
    form.querySelector('input,select,textarea')?.focus();
  }

  function actionsPour(e) {
    return {
      rdv: () => ouvrirFeuille('rdv', e),
      fait: () => ouvrirFeuille('fait', e),
      reporter: () => ouvrirFeuille('reporter', e),
      joindre: () => {
        const cibleId = e.cibleType === 'vehicule' ? e.vehicule.id : e.conducteur.id;
        openAddDocumentSheet({ cibleType: e.cibleType, cibleId, onAdded: () => chargerDetail(e.id) });
      },
      ouvrirDoc: (doc) => openDocumentPreviewSheet({ doc, canDelete: false }),
    };
  }

  // ---- barre latérale
  function renderSide() {
    const parType = data.compteurs.parType ?? {};
    const nbType = (typeId) => parType[typeId] ?? 0;
    const groupes = CATEGORIES.map((c) => ({
      cat: c,
      types: data.types.filter((t) => t.categorie === c.code && t.actif),
    }));
    const lignesTypes = [];
    for (const g of groupes) {
      if (g.types.length === 0) {
        continue;
      }
      const ids = g.types.map((t) => t.id);
      const total = ids.reduce((s, id) => s + nbType(id), 0);
      const actif = filtres.type !== null && ids.includes(filtres.type);
      lignesTypes.push(el('button', {
        type: 'button',
        className: `pf-ec-sitem${actif ? ' is-active' : ''}`,
        'aria-pressed': actif ? 'true' : 'false',
        onClick: () => {
          filtres.type = actif ? null : ids[0];
          filtres.categorie = actif ? null : g.cat.code;
          renderAll();
        },
      }, [
        el('span', { className: `pf-ec-sq pf-ec-bg-${g.cat.css}` }),
        el('span', { className: 'pf-ec-slabel', textContent: g.cat.nom }),
        el('span', { className: 'pf-ec-scount', textContent: String(total) }),
      ]));
    }
    const nbStatut = { retard: data.compteurs.retard ?? 0, bientot: data.compteurs.bientot ?? 0, faites: data.compteurs.faitesMois ?? 0 };
    const dragBar = ctx.windowControls ? el('div', { className: 'pf-side-dots' }, [ctx.windowControls]) : null;
    if (dragBar && typeof ctx.attachDragHandle === 'function') {
      ctx.attachDragHandle(dragBar);
    }
    sideEl.replaceChildren(
      dragBar,
      el('div', { className: 'pf-ec-sgroup', textContent: 'Types' }),
      ...lignesTypes,
      el('div', { className: 'pf-ec-sgroup', textContent: 'Statut' }),
      ...STATUT_FILTRES.map((s) => el('button', {
        type: 'button',
        className: `pf-ec-sitem${filtres.statut === s.id ? ' is-active' : ''}`,
        'aria-pressed': filtres.statut === s.id ? 'true' : 'false',
        onClick: () => {
          filtres.statut = filtres.statut === s.id ? null : s.id;
          renderAll();
        },
      }, [
        el('span', { className: `pf-ec-dot ${s.dot}` }),
        el('span', { className: 'pf-ec-slabel', textContent: s.label }),
        el('span', { className: 'pf-ec-scount', textContent: String(nbStatut[s.id]) }),
      ])),
      el('div', { className: 'pf-ec-rem' }, [
        el('b', { textContent: 'Rappels par e-mail' }),
        el('span', { textContent: rappelsTexte }),
        el('button', {
          type: 'button',
          className: 'pf-ec-link',
          textContent: 'Modifier',
          onClick: () => ctx.openApp?.('reglages', { section: 'rappels' }),
        }),
      ]),
    );
  }

  function visibles() {
    return filtrer(data.echeances, {
      type: filtres.categorie
        ? null
        : filtres.type,
      statut: filtres.statut,
    }, data.aujourdhui).filter((e) => !filtres.categorie || e.type.categorie === filtres.categorie);
  }

  // ---- colonne centrale
  function entete(titre) {
    const nav = vue === 'liste' ? [] : [
      el('button', { type: 'button', className: 'pf-ec-nav', 'aria-label': 'Précédent', onClick: () => deplacer(-1) }, [iconChevronLeft()]),
      el('button', { type: 'button', className: 'pf-ec-today', textContent: 'Aujourd’hui', onClick: () => { curseur = parseIso(aujourdhuiIso); moisAnnee = null; renderMid(); } }),
      el('button', { type: 'button', className: 'pf-ec-nav', 'aria-label': 'Suivant', onClick: () => deplacer(1) }, [iconChevronRight()]),
    ];
    const seg = el('div', { className: 'pf-seg pf-ec-vues', role: 'group', 'aria-label': 'Affichage' },
      VUES.map((v) => el('button', {
        type: 'button',
        className: v.value === vue ? 'is-active' : '',
        'aria-pressed': v.value === vue ? 'true' : 'false',
        textContent: v.label,
        onClick: () => { vue = v.value; moisAnnee = null; renderMid(); renderDetail(); },
      })));
    return el('div', { className: 'pf-ec-head' }, [
      el('h3', { textContent: titre }),
      el('span', { className: 'pf-spacer' }),
      seg,
      ...nav,
      el('button', { type: 'button', className: 'pf-btn is-small', onClick: () => ouvrirFeuille('nouvelle') }, ['＋ Échéance']),
    ]);
  }

  function deplacer(sens) {
    if (vue === 'mois') {
      curseur = new Date(curseur.getFullYear(), curseur.getMonth() + sens, 1, 12);
    } else {
      curseur = new Date(curseur.getFullYear() + sens, curseur.getMonth(), 1, 12);
    }
    moisAnnee = null;
    renderMid();
  }

  function renderMid() {
    const liste = visibles();
    if (data.echeances.length === 0 && !filtres.type && !filtres.statut) {
      midEl.replaceChildren(entete('Toutes les échéances'), el('div', { className: 'pf-ec-empty' }, [
        el('span', { className: 'pf-ec-empty-ic' }, [iconCalendar()]),
        el('h4', { textContent: 'Aucune échéance' }),
        el('p', { textContent: 'Ajoutez le contrôle technique, l’assurance ou l’entretien d’un véhicule, ou le permis d’un conducteur. Les rappels partiront tout seuls.' }),
        el('button', { type: 'button', className: 'pf-btn', textContent: '＋ Ajouter une échéance', onClick: () => ouvrirFeuille('nouvelle') }),
      ]));
      return;
    }
    if (vue === 'liste') {
      midEl.replaceChildren(entete('Toutes les échéances'), renderListe(liste));
    } else if (vue === 'mois') {
      midEl.replaceChildren(entete(monthTitle(curseur.getFullYear(), curseur.getMonth())), renderMois(liste));
    } else {
      midEl.replaceChildren(entete(String(curseur.getFullYear())), renderAnnee(liste));
    }
  }

  function renderListe(liste) {
    const wrap = el('div', { className: 'pf-ec-list' });
    if (liste.length === 0) {
      wrap.appendChild(el('p', { className: 'pf-ec-none', textContent: 'Aucune échéance pour ce filtre.' }));
      return wrap;
    }
    for (const g of grouper(liste, data.aujourdhui)) {
      wrap.appendChild(el('div', { className: 'pf-ec-grp', textContent: g.titre }));
      for (const e of g.items) {
        wrap.appendChild(ligneEcheance(e, e.id === selectedId, () => selectionner(e.id)));
      }
    }
    return wrap;
  }

  function pillLabel(e) {
    const cat = categorieInfo(e.type.categorie);
    const cible = e.cibleType === 'vehicule' ? (e.vehicule?.modele ?? '') : (e.conducteur?.prenom ?? '');
    return `${cat.court} ${cible}`.trim();
  }

  function pillEl(e) {
    const cat = categorieInfo(e.type.categorie);
    let cls = `pf-ec-pill is-${cat.css}`;
    let texte = pillLabel(e);
    if (e.statut === 'fait') {
      cls = 'pf-ec-pill is-done';
    } else if (e.statut === 'rdv_pris') {
      cls = 'pf-ec-pill is-rdv';
      texte = `${heureCourte(e.rdv.le)} ${pillLabel(e)}`;
    } else if (e.mode === 'km') {
      cls = `pf-ec-pill is-est is-${cat.css}`;
    }
    if (e.id === selectedId) {
      cls += ' is-sel';
    }
    return el('button', {
      type: 'button',
      className: cls,
      title: `${titreEcheance(e)} · ${nomCible(e)}`,
      onClick: (ev) => { ev.stopPropagation(); selectionner(e.id); },
    }, [e.statut === 'rdv_pris' ? el('i', { className: `pf-ec-bg-${cat.css}` }) : null, texte]);
  }

  function parJour(liste) {
    const m = new Map();
    for (const e of liste) {
      const d = dateEffective(e);
      if (!d) {
        continue;
      }
      if (!m.has(d)) {
        m.set(d, []);
      }
      m.get(d).push(e);
    }
    return m;
  }

  function renderMois(liste) {
    const y = curseur.getFullYear();
    const mo = curseur.getMonth();
    const premier = new Date(y, mo, 1, 12);
    const decalage = (premier.getDay() + 6) % 7;
    const debut = new Date(y, mo, 1 - decalage, 12);
    const nbSemaines = Math.ceil((decalage + new Date(y, mo + 1, 0).getDate()) / 7);
    const jours = parJour(liste);
    const cases = [];
    for (let i = 0; i < nbSemaines * 7; i += 1) {
      const d = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i, 12);
      const iso = toIso(d);
      const autre = d.getMonth() !== mo;
      const we = d.getDay() === 0 || d.getDay() === 6;
      const label = d.getDate() === 1 && autre ? `1 ${['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()]}` : String(d.getDate());
      cases.push(el('div', { className: `pf-ec-day${autre ? ' is-other' : ''}${we ? ' is-we' : ''}${iso === aujourdhuiIso ? ' is-today' : ''}` }, [
        el('span', { className: 'pf-ec-dn', textContent: label }),
        ...(jours.get(iso) ?? []).slice(0, 3).map(pillEl),
        (jours.get(iso)?.length ?? 0) > 3 ? el('span', { className: 'pf-ec-more', textContent: `+${jours.get(iso).length - 3}` }) : null,
      ]));
    }
    return el('div', { className: 'pf-ec-cal' }, [
      el('div', { className: 'pf-ec-dow' }, ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'].map((j) => el('span', { textContent: j }))),
      el('div', { className: `pf-ec-grid is-rows-${nbSemaines}` }, cases),
    ]);
  }

  /** Mois sélectionné par défaut en vue Année : le mois courant, sinon le premier mois qui a des échéances. */
  function moisParDefaut(liste) {
    const y = curseur.getFullYear();
    const auj = parseIso(aujourdhuiIso);
    if (auj.getFullYear() === y) {
      return auj.getMonth();
    }
    for (let m = 0; m < 12; m++) {
      const cle = `${y}-${String(m + 1).padStart(2, '0')}`;
      if (liste.some((e) => (dateEffective(e) ?? '').slice(0, 7) === cle)) {
        return m;
      }
    }
    return 0;
  }

  function renderAnnee(liste) {
    if (moisAnnee === null) {
      moisAnnee = moisParDefaut(liste);
    }
    const y = curseur.getFullYear();
    const jours = parJour(liste);
    const grille = el('div', { className: 'pf-ec-year' });
    for (let mo = 0; mo < 12; mo += 1) {
      const premier = new Date(y, mo, 1, 12);
      const decalage = (premier.getDay() + 6) % 7;
      const nbJours = new Date(y, mo + 1, 0).getDate();
      const cellules = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => el('span', { className: 'is-h', textContent: j }));
      for (let i = 0; i < decalage; i += 1) {
        cellules.push(el('span'));
      }
      let total = 0;
      for (let d = 1; d <= nbJours; d += 1) {
        const iso = toIso(new Date(y, mo, d, 12));
        const items = jours.get(iso) ?? [];
        total += items.length;
        const premiereOuverte = items.find((e) => e.statut !== 'fait') ?? items[0];
        const cat = premiereOuverte ? categorieInfo(premiereOuverte.type.categorie) : null;
        const enRetard = items.some((e) => e.urgence === 'retard' && e.statut !== 'fait');
        cellules.push(el('span', {
          className: cat ? `is-e pf-ec-bg-${enRetard ? 'ct' : cat.css}` : '',
          textContent: String(d),
        }));
      }
      const choisi = moisAnnee === mo;
      grille.appendChild(el('button', {
        type: 'button',
        className: `pf-ec-ym${choisi ? ' is-sel' : ''}`,
        'aria-pressed': choisi ? 'true' : 'false',
        onClick: () => {
          if (choisi) {
            vue = 'mois';
            curseur = new Date(y, mo, 1, 12);
            moisAnnee = null;
            renderMid();
            renderDetail();
          } else {
            moisAnnee = mo;
            renderMid();
            renderDetail();
          }
        },
      }, [
        el('h5', { className: (mo === parseIso(aujourdhuiIso).getMonth() && y === parseIso(aujourdhuiIso).getFullYear()) ? '' : 'o', textContent: moisNom(mo).replace(/^./, (c) => c.toUpperCase()) }),
        el('div', { className: 'pf-ec-yd' }, cellules),
        el('small', { textContent: total === 0 ? 'Aucune échéance' : `${total} échéance${total > 1 ? 's' : ''}` }),
      ]));
    }
    return grille;
  }

  // ---- colonne de détail
  function renderDetail() {
    if (vue === 'annee') {
      detEl.replaceChildren(renderResumeMois());
      return;
    }
    if (!detail) {
      detEl.replaceChildren(el('p', { className: 'pf-ec-hint', textContent: 'Le détail d’une échéance apparaîtra ici : rappels, historique, justificatif.' }));
      return;
    }
    detEl.replaceChildren(el('div', { className: 'pf-ec-dbody' }, buildDetail(detail, actionsPour(detail.echeance))));
  }

  function renderResumeMois() {
    const y = curseur.getFullYear();
    if (moisAnnee === null) {
      moisAnnee = moisParDefaut(visibles());
    }
    const items = visibles().filter((e) => {
      const d = dateEffective(e);
      return d && d.slice(0, 7) === `${y}-${String(moisAnnee + 1).padStart(2, '0')}`;
    }).sort((a, b) => dateEffective(a).localeCompare(dateEffective(b)));
    const compte = new Map();
    for (const e of items) {
      compte.set(e.type.nom, (compte.get(e.type.nom) ?? 0) + 1);
    }
    const [nom, n] = [...compte.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
    return el('div', { className: 'pf-ec-dbody' }, [
      el('div', { className: 'pf-ec-dtype', textContent: monthTitle(y, moisAnnee) }),
      el('h3', { className: 'pf-ec-dtitle', textContent: `${items.length} échéance${items.length > 1 ? 's' : ''}` }),
      nom ? el('p', { className: 'pf-ec-sub2', textContent: `dont ${n} ${nom.toLowerCase()}` }) : el('p', { className: 'pf-ec-sub2', textContent: 'Rien de prévu ce mois-ci.' }),
      items.length ? el('section', { className: 'pf-ec-card' }, [
        el('h5', { textContent: 'Échéances du mois' }),
        ...items.map((e) => el('button', { type: 'button', className: 'pf-ec-lrow is-btn', onClick: () => { vue = 'mois'; curseur = new Date(y, moisAnnee, 1, 12); selectionner(e.id); renderMid(); } }, [
          el('span', { className: 'pf-ec-llabel' }, [el('span', { className: `pf-ec-sq pf-ec-bg-${categorieInfo(e.type.categorie).css}` }), `${titreEcheance(e)} · ${nomCible(e)}`]),
          el('span', { className: 'pf-ec-lval', textContent: jourMoisCourt(dateEffective(e)) }),
        ])),
      ]) : null,
      el('p', { className: 'pf-ec-hint', textContent: 'Cliquez sur un mois pour l’ouvrir en vue Mois.' }),
    ]);
  }

  async function chargerDetail(id) {
    try {
      const d = await getEcheance(id);
      if (signal?.aborted || selectedId !== id) {
        return;
      }
      detail = d;
      renderDetail();
    } catch {
      detail = null;
      renderDetail();
    }
  }

  function selectionner(id) {
    selectedId = id;
    renderMid();
    chargerDetail(id);
  }

  function renderAll() {
    renderSide();
    renderMid();
    renderDetail();
  }

  async function charger() {
    try {
      data = await chargerDonnees();
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      if (pendingSelect && data.echeances.some((e) => e.id === pendingSelect.id)) {
        selectedId = pendingSelect.id;
      }
      if (selectedId && !data.echeances.some((e) => e.id === selectedId)) {
        selectedId = null;
        detail = null;
      }
      if (selectedId === null) {
        const premier = grouper(visibles(), data.aujourdhui)[0]?.items[0];
        selectedId = premier?.id ?? null;
      }
      renderSide();
      renderMid();
      if (selectedId) {
        await chargerDetail(selectedId);
      } else {
        renderDetail();
      }
      if (pendingNew) {
        pendingNew = false;
        ouvrirFeuille('nouvelle');
      }
      if (pendingSelect) {
        const cible = data.echeances.find((e) => e.id === pendingSelect.id);
        const action = pendingSelect.action;
        pendingSelect = null;
        if (cible && action) {
          ouvrirFeuille(action, cible);
        }
      }
    } catch {
      if (!signal?.aborted) {
        renderAll();
      }
    }
  }

  getRappels().then((r) => {
    const p = r?.reglages?.paliers ?? [];
    if (p.length) {
      const liste = [...p].sort((a, b) => b - a);
      const dest = [r.reglages.destGestionnaires ? 'au gestionnaire' : null, r.reglages.destConducteur ? 'au conducteur' : null].filter(Boolean).join(' et ');
      rappelsTexte = `${liste.slice(0, -1).join(', ')}${liste.length > 1 ? ' et ' : ''}${liste[liste.length - 1]} jours avant${dest ? `, ${dest}` : ''}.`;
      if (container.isConnected) {
        renderSide();
      }
    }
  }).catch(() => {});

  window.addEventListener('pf:vehicules-changed', charger, { signal });
  window.addEventListener('pf:equipe-changed', charger, { signal });
  charger();
}

// ================================================================= MOBILE

const JOURS_MOBILE = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function lundi(iso) {
  const d = parseIso(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toIso(d);
}

export function renderEcheancesMobile(container, ctx) {
  const { signal } = ctx;
  const aujourdhuiIso = todayIso();
  let data = { echeances: [], types: [], compteurs: {}, aujourdhui: aujourdhuiIso };
  let vue = 'liste';
  let ancre = aujourdhuiIso;
  let jourChoisi = aujourdhuiIso;
  let selectedId = null;
  let detail = null;
  let sheetBackdrop = null;
  let sheetEl = null;
  let pendingNew = Boolean(ctx.openNewEcheance);
  let pendingSelect = ctx.selectEcheance ?? null; // { id, action } venant de l’accueil

  container.textContent = '';
  const root = el('div', { className: 'pf-ecm' });
  container.appendChild(root);

  function closeSheet() {
    sheetBackdrop?.remove();
    sheetEl?.remove();
    sheetBackdrop = null;
    sheetEl = null;
  }

  async function ouvrirFeuille(kind, e = null) {
    let contenu;
    try {
      const extra = kind === 'nouvelle' ? { ...(await chargerContexteNouvelle()), types: data.types } : {};
      contenu = buildSheetContent(kind, extra, e);
    } catch {
      return;
    }
    closeSheet();
    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const submit = el('button', { type: 'submit', className: 'pf-mcta', textContent: contenu.libelle });
    const form = el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        submit.disabled = true;
        try {
          const r = await contenu.submit();
          closeSheet();
          if (r?.id) {
            selectedId = r.id;
          }
          window.dispatchEvent(new CustomEvent('pf:echeances-changed'));
          await charger(true);
        } catch (err) {
          errEl.textContent = err.message || 'Action impossible. Réessayez.';
          errEl.hidden = false;
          submit.disabled = false;
        }
      },
    }, [...contenu.fields, contenu.aide, errEl, submit]);
    sheetBackdrop = el('div', { className: 'pf-sheetm-backdrop', onClick: closeSheet });
    sheetEl = el('div', { className: 'pf-sheetm pf-ecm-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': contenu.titre }, [
      el('div', { className: 'pf-sheh' }, [
        el('button', { type: 'button', textContent: 'Annuler', onClick: closeSheet }),
        el('b', { textContent: contenu.titre }),
        el('span', { className: 'pf-sheh-sp' }),
      ]),
      contenu.sousTitre ? el('p', { className: 'pf-ecm-sheet-sub', textContent: contenu.sousTitre2 ? contenu.sousTitre : contenu.sousTitre }) : null,
      contenu.sousTitre2 ? el('p', { className: 'pf-ecm-sheet-sub', textContent: contenu.sousTitre2 }) : null,
      form,
    ]);
    document.body.appendChild(sheetBackdrop);
    document.body.appendChild(sheetEl);
  }

  function actionsPour(e) {
    return {
      rdv: () => ouvrirFeuille('rdv', e),
      fait: () => ouvrirFeuille('fait', e),
      reporter: () => ouvrirFeuille('reporter', e),
      joindre: () => {
        const cibleId = e.cibleType === 'vehicule' ? e.vehicule.id : e.conducteur.id;
        openAddDocumentSheet({ cibleType: e.cibleType, cibleId, isMobile: true, onAdded: () => ouvrirFiche(e.id) });
      },
      ouvrirDoc: (doc) => openDocumentPreviewSheet({ doc, canDelete: false, isMobile: true }),
    };
  }

  function barre(titre, sousTitre) {
    return el('div', { className: 'pf-ecm-top' }, [
      el('div', {}, [el('h2', { textContent: titre }), sousTitre ? el('span', { textContent: sousTitre }) : null]),
      el('button', { type: 'button', className: 'pf-ecm-add', 'aria-label': 'Ajouter une échéance', onClick: () => ouvrirFeuille('nouvelle') }, [iconPlus()]),
    ]);
  }

  function seg() {
    return el('div', { className: 'pf-ecm-seg', role: 'group' }, [
      ['liste', 'Liste'], ['semaine', 'Semaine'], ['mois', 'Mois'],
    ].map(([v, l]) => el('button', {
      type: 'button',
      className: v === vue ? 'is-active' : '',
      'aria-pressed': v === vue ? 'true' : 'false',
      textContent: l,
      onClick: () => { vue = v; render(); },
    })));
  }

  function ligneMobile(e) {
    const cat = categorieInfo(e.type.categorie);
    const chip = statutChip(e);
    const rdv = e.statut === 'rdv_pris' && e.rdv ? { text: `RDV ${heureCourte(e.rdv.le)}`, tone: 'blue' } : chip;
    return el('button', { type: 'button', className: `pf-ecm-row${e.statut === 'fait' ? ' is-done' : ''}`, onClick: () => ouvrirFiche(e.id) }, [
      el('span', { className: `pf-ec-bar pf-ec-bg-${cat.css}` }),
      el('span', { className: 'pf-ecm-rmain' }, [
        el('b', { textContent: titreEcheance(e) }),
        el('span', { textContent: `${nomCible(e)}${e.rdv?.lieu ? ` · ${e.rdv.lieu}` : (e.conducteur && e.cibleType === 'vehicule' ? ` · ${shortDriverName(e.conducteur.prenom, e.conducteur.nom)}` : '')}` }),
      ]),
      chipEl(e.statut === 'rdv_pris' ? rdv : { ...chip, text: e.urgence === 'retard' && e.mode === 'date' ? `+${-e.jours} j` : chip.text }),
    ]);
  }

  function ouvertes() {
    return data.echeances.filter((e) => e.statut !== 'fait' || (e.faitLe ?? '') >= `${aujourdhuiIso.slice(0, 7)}-01`);
  }

  function renderListe() {
    const liste = ouvertes();
    const compteurs = data.compteurs;
    const nodes = [barre('Échéances', null), seg()];
    if (data.echeances.length === 0) {
      nodes.push(el('div', { className: 'pf-ecm-empty' }, [
        el('h3', { textContent: 'Aucune échéance' }),
        el('p', { textContent: 'Ajoutez le contrôle technique, l’assurance ou l’entretien d’un véhicule, ou le permis d’un conducteur.' }),
        el('button', { type: 'button', className: 'pf-mcta', textContent: 'Ajouter une échéance', onClick: () => ouvrirFeuille('nouvelle') }),
      ]));
      return nodes;
    }
    void compteurs;
    for (const g of grouper(liste, data.aujourdhui)) {
      nodes.push(el('div', { className: 'pf-ecm-grp', textContent: g.titre }));
      nodes.push(el('div', { className: 'pf-ecm-card' }, g.items.map(ligneMobile)));
    }
    return nodes;
  }

  function parJourMobile() {
    const m = new Map();
    for (const e of ouvertes()) {
      const d = dateEffective(e);
      if (d) {
        m.set(d, [...(m.get(d) ?? []), e]);
      }
    }
    return m;
  }

  function renderSemaine() {
    const debut = lundi(ancre);
    const fin = addDaysIso(debut, 6);
    const jours = parJourMobile();
    const entete = `Semaine du ${parseIso(debut).getDate()} au ${parseIso(fin).getDate()} ${moisNom(parseIso(fin).getMonth()).slice(0, 3)}.`;
    const bande = el('div', { className: 'pf-ecm-week' }, JOURS_MOBILE.map((nom, i) => {
      const iso = addDaysIso(debut, i);
      const n = (jours.get(iso) ?? []).length;
      return el('button', {
        type: 'button',
        className: `pf-ecm-wd${iso === aujourdhuiIso ? ' is-today' : ''}${iso === jourChoisi ? ' is-sel' : ''}`,
        onClick: () => { jourChoisi = iso; render(); },
      }, [el('span', { textContent: nom }), el('b', { textContent: String(parseIso(iso).getDate()) }), el('i', { className: n ? 'has' : '' })]);
    }));
    const nodes = [barre('Échéances', entete), seg(), el('div', { className: 'pf-ecm-nav' }, [
      el('button', { type: 'button', 'aria-label': 'Semaine précédente', onClick: () => { ancre = addDaysIso(debut, -7); render(); } }, [iconChevronLeft()]),
      el('button', { type: 'button', textContent: 'Aujourd’hui', onClick: () => { ancre = aujourdhuiIso; jourChoisi = aujourdhuiIso; render(); } }),
      el('button', { type: 'button', 'aria-label': 'Semaine suivante', onClick: () => { ancre = addDaysIso(debut, 7); render(); } }, [iconChevronRight()]),
    ]), bande];
    let vide = [];
    for (let i = 0; i < 7; i += 1) {
      const iso = addDaysIso(debut, i);
      const items = jours.get(iso) ?? [];
      if (items.length === 0) {
        vide.push(iso);
        continue;
      }
      nodes.push(el('div', { className: 'pf-ecm-grp', textContent: dateLongue(iso).replace(/ \d{4}$/, '') }));
      nodes.push(el('div', { className: 'pf-ecm-card' }, items.map(ligneMobile)));
    }
    if (vide.length === 7) {
      nodes.push(el('p', { className: 'pf-ec-none', textContent: 'Rien de prévu cette semaine.' }));
    }
    return nodes;
  }

  function renderMoisMobile() {
    const d = parseIso(ancre);
    const y = d.getFullYear();
    const mo = d.getMonth();
    const decalage = (new Date(y, mo, 1, 12).getDay() + 6) % 7;
    const debut = new Date(y, mo, 1 - decalage, 12);
    const nbSemaines = Math.ceil((decalage + new Date(y, mo + 1, 0).getDate()) / 7);
    const jours = parJourMobile();
    const cases = [];
    for (let i = 0; i < nbSemaines * 7; i += 1) {
      const dj = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i, 12);
      const iso = toIso(dj);
      const items = jours.get(iso) ?? [];
      cases.push(el('button', {
        type: 'button',
        className: `pf-ecm-md${dj.getMonth() !== mo ? ' is-other' : ''}${iso === aujourdhuiIso ? ' is-today' : ''}${iso === jourChoisi ? ' is-sel' : ''}`,
        onClick: () => { jourChoisi = iso; render(); },
      }, [el('b', { textContent: String(dj.getDate()) }), el('span', { className: 'pf-ecm-dots' }, items.slice(0, 3).map((e) => el('i', { className: `pf-ec-bg-${categorieInfo(e.type.categorie).css}` })))]));
    }
    const nodes = [barre('Échéances', monthTitle(y, mo)), seg(), el('div', { className: 'pf-ecm-nav' }, [
      el('button', { type: 'button', 'aria-label': 'Mois précédent', onClick: () => { ancre = toIso(new Date(y, mo - 1, 1, 12)); render(); } }, [iconChevronLeft()]),
      el('button', { type: 'button', textContent: 'Aujourd’hui', onClick: () => { ancre = aujourdhuiIso; jourChoisi = aujourdhuiIso; render(); } }),
      el('button', { type: 'button', 'aria-label': 'Mois suivant', onClick: () => { ancre = toIso(new Date(y, mo + 1, 1, 12)); render(); } }, [iconChevronRight()]),
    ]), el('div', { className: 'pf-ecm-month' }, [
      el('div', { className: 'pf-ecm-mdow' }, ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => el('span', { textContent: j }))),
      el('div', { className: 'pf-ecm-mgrid' }, cases),
    ])];
    nodes.push(el('div', { className: 'pf-ecm-grp', textContent: dateLongue(jourChoisi).replace(/ \d{4}$/, '') }));
    const items = jours.get(jourChoisi) ?? [];
    nodes.push(items.length
      ? el('div', { className: 'pf-ecm-card' }, items.map(ligneMobile))
      : el('p', { className: 'pf-ec-none', textContent: 'Rien de prévu ce jour-là.' }));
    return nodes;
  }

  function renderFiche() {
    const e = detail.echeance;
    return [
      el('div', { className: 'pf-ecm-top' }, [
        el('button', { type: 'button', className: 'pf-ecm-back', onClick: () => { detail = null; selectedId = null; render(); } }, [iconChevronLeft(), 'Échéances']),
      ]),
      el('div', { className: 'pf-ecm-fiche' }, buildDetail(detail, actionsPour(e))),
    ];
  }

  function render() {
    if (detail) {
      root.replaceChildren(...renderFiche());
      return;
    }
    const nodes = vue === 'liste' ? renderListe() : (vue === 'semaine' ? renderSemaine() : renderMoisMobile());
    root.replaceChildren(...nodes);
  }

  async function ouvrirFiche(id) {
    selectedId = id;
    try {
      detail = await getEcheance(id);
      if (!signal?.aborted) {
        render();
      }
    } catch {
      detail = null;
    }
  }

  async function charger(garderFiche = false) {
    try {
      data = await chargerDonnees();
      if (signal?.aborted || !container.isConnected) {
        return;
      }
      if (pendingSelect && data.echeances.some((e) => e.id === pendingSelect.id)) {
        selectedId = pendingSelect.id;
        garderFiche = true;
      }
      if (garderFiche && selectedId) {
        await ouvrirFiche(selectedId);
      } else {
        detail = null;
        render();
      }
      if (pendingNew) {
        pendingNew = false;
        ouvrirFeuille('nouvelle');
      }
      if (pendingSelect) {
        const cible = data.echeances.find((e) => e.id === pendingSelect.id);
        const action = pendingSelect.action;
        pendingSelect = null;
        if (cible && action) {
          ouvrirFeuille(action, cible);
        }
      }
    } catch {
      render();
    }
  }

  signal?.addEventListener('abort', closeSheet, { once: true });
  void annulerEcheance;
  void buildPlaque;
  charger();
}
