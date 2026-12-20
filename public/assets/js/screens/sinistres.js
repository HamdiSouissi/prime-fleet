// Phase 6 — Application « Sinistres et amendes » bureau (A1 à A11 + maquette 6).
// Aucun innerHTML avec donnée externe, aucun style en ligne (CSP stricte).

import {
  addEtapeSinistre,
  choisirConducteurAmende,
  cloreSinistre,
  contesterAmende,
  createAmende,
  createSinistre,
  declarerSinistreAssureur,
  designerAmende,
  fetchBlobApi,
  getAmende,
  getSinistre,
  listAmendes,
  listEquipe,
  listSinistres,
  listVehicules,
  payerAmende,
  preparerDesignation,
  proposerConducteurSinistre,
  uploadAmende,
  urlFichierAmende,
  urlFichierSinistre,
} from '../api.js';
import { el, initiales } from '../format.js';
import { iconAlert, iconDocument, iconPlus, iconSearch } from '../icons.js';
import { interrupteur } from './reglages-echeances.js';

const TYPES_SINISTRE = [
  ['accrochage', 'Accrochage'],
  ['collision', 'Collision'],
  ['bris_de_glace', 'Bris de glace'],
  ['vol', 'Vol'],
  ['vandalisme', 'Vandalisme'],
  ['autre', 'Autre'],
];

const RESPONSABILITES = [
  ['a_determiner', 'À déterminer'],
  ['non_responsable', 'Non responsable'],
  ['partagee', 'Partagée'],
  ['responsable', 'Responsable'],
];

const MOTIFS_CONTESTATION = [
  ['plaque_usurpee', 'Plaque usurpée'],
  ['vehicule_vendu', 'Véhicule vendu'],
  ['vehicule_vole', 'Véhicule volé'],
  ['autre', 'Autre'],
];

export function formatEuros(centimes) {
  if (centimes == null) return '—';
  const euros = centimes / 100;
  return `${euros.toLocaleString('fr-FR', { minimumFractionDigits: euros % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })} €`;
}

export function formatDateCourte(iso) {
  if (!iso) return '—';
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function formatDateHeure(iso) {
  if (!iso) return '—';
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(iso);
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

export function statutAmendeInfo(statut) {
  switch (statut) {
    case 'a_designer': return { label: 'À désigner', cls: 'is-red' };
    case 'designee': return { label: 'Désignée', cls: 'is-green' };
    case 'payee': return { label: 'Payée', cls: 'is-green' };
    case 'contestee': return { label: 'Contestée', cls: 'is-amber' };
    default: return { label: 'Classée', cls: '' };
  }
}

export function statutSinistreInfo(statut) {
  switch (statut) {
    case 'declare': return { label: 'À déclarer', cls: 'is-red' };
    case 'chez_assureur': return { label: 'Chez l’assureur', cls: 'is-amber' };
    case 'clos': return { label: 'Clos', cls: 'is-green' };
    default: return { label: statut, cls: '' };
  }
}

export function respLabel(r) {
  const f = RESPONSABILITES.find(([k]) => k === r);
  return f ? f[1] : r;
}

function plaqueEl(plaque, pays = 'FR') {
  if (!plaque) return null;
  return el('span', { className: 'pf-plate' }, [
    el('i', { textContent: pays === 'IT' ? 'I' : 'F' }),
    plaque,
  ]);
}

function ouvrirFeuille(titre, sousTitre, corps, actions, large = false) {
  const backdrop = el('div', { className: 'pf-sheet-backdrop' });
  const sheet = el('div', { className: `pf-sheet${large ? ' is-wide' : ''}` }, [
    el('div', { className: 'pf-sheet-head' }, [
      el('div', {}, [
        el('h3', { textContent: titre }),
        sousTitre ? el('span', { className: 'pf-mut2', textContent: sousTitre }) : null,
      ]),
    ]),
    el('div', { className: 'pf-sheet-body' }, Array.isArray(corps) ? corps : [corps]),
    actions ? el('div', { className: 'pf-sheet-foot' }, actions) : null,
  ]);
  const fermer = () => { backdrop.remove(); };
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) fermer();
  });
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);
  return { fermer, sheet };
}

function blocAvisApercu(amende, blobUrl) {
  if (blobUrl && amende.avisMime && amende.avisMime.startsWith('image/')) {
    return el('div', { className: 'pf-sa-avis' }, [
      el('img', { className: 'pf-sa-avis-img', src: blobUrl, alt: 'Avis de contravention' }),
    ]);
  }
  return el('div', { className: 'pf-sa-avis' }, [
    el('b', { textContent: 'AVIS DE CONTRAVENTION' }),
    el('span', { textContent: `N° ${amende.numeroAvis || '—'}` }),
    el('hr'),
    el('span', { textContent: `Le ${formatDateHeure(amende.dateInfraction)}` }),
    amende.lieu ? el('span', { textContent: amende.lieu }) : null,
    el('span', { textContent: amende.infraction || '' }),
    amende.vehicule?.plaque ? el('span', { textContent: `Véhicule ${amende.vehicule.plaque}` }) : null,
    el('hr'),
    el('b', { textContent: `Amende forfaitaire ${formatEuros(amende.montantForfaitaireCentimes)}` }),
  ]);
}

export function renderSinistresDesktop(container, ctx) {
  const { signal, openApp } = ctx;
  let filtre = 'a_designer'; // a_designer | designee | payee | contestee | sinistres_en_cours | sinistres_clos
  let recherche = '';
  let selection = null; // { kind: 'amende'|'sinistre', id }
  let etatAmendes = { amendes: [], compteurs: {}, totauxAnnee: { nb: 0, montantCentimes: 0 } };
  let etatSinistres = { sinistres: [], compteurs: {}, totauxAnnee: { nb: 0, montantCentimes: 0 } };
  let vehiculesCache = [];
  let conducteursCache = [];

  const sideEl = el('aside', { className: 'pf-side' });
  const midEl = el('div', { className: 'pf-mid' });
  const detEl = el('div', { className: 'pf-det' });
  const root = el('div', { className: 'pf-split' }, [sideEl, midEl, detEl]);
  container.replaceChildren(root);

  const notifierMaj = () => window.dispatchEvent(new CustomEvent('pf:sinistres-changed'));

  async function chargerCaches() {
    const [vRes, eRes] = await Promise.all([
      listVehicules().catch(() => ({ vehicules: [] })),
      listEquipe().catch(() => ({ utilisateurs: [] })),
    ]);
    vehiculesCache = vRes.vehicules || [];
    conducteursCache = (eRes.utilisateurs || []).filter((u) => u.actif);
  }

  async function charger() {
    try {
      const [aRes, sRes] = await Promise.all([
        listAmendes(recherche ? { q: recherche } : {}),
        listSinistres(recherche ? { q: recherche } : {}),
      ]);
      if (signal?.aborted || !container.isConnected) return;
      etatAmendes = aRes;
      etatSinistres = sRes;
      renderSidebar();
      renderListe();
      if (selection) {
        chargerDetail(selection.kind, selection.id);
      } else {
        const items = itemsFiltres();
        if (items.length > 0) {
          selection = { kind: items[0].kind, id: items[0].id };
          chargerDetail(selection.kind, selection.id);
        } else {
          renderDetailVide();
        }
      }
    } catch (err) {
      if (!signal?.aborted) {
        detEl.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de charger les dossiers.' }));
      }
    }
  }

  function itemsFiltres() {
    if (filtre === 'sinistres_en_cours') {
      return (etatSinistres.sinistres || [])
        .filter((s) => s.statut !== 'clos')
        .map((s) => ({ kind: 'sinistre', id: s.id, data: s }));
    }
    if (filtre === 'sinistres_clos') {
      return (etatSinistres.sinistres || [])
        .filter((s) => s.statut === 'clos')
        .map((s) => ({ kind: 'sinistre', id: s.id, data: s }));
    }
    return (etatAmendes.amendes || [])
      .filter((a) => a.statut === filtre)
      .map((a) => ({ kind: 'amende', id: a.id, data: a }));
  }

  function titreFiltre() {
    switch (filtre) {
      case 'a_designer': return 'Amendes à désigner';
      case 'designee': return 'Amendes désignées';
      case 'payee': return 'Amendes payées';
      case 'contestee': return 'Amendes contestées';
      case 'sinistres_en_cours': return 'Sinistres en cours';
      case 'sinistres_clos': return 'Sinistres clos';
      default: return 'Sinistres et amendes';
    }
  }

  function renderSidebar() {
    sideEl.textContent = '';
    if (ctx.windowControls) {
      const dragBar = el('div', { className: 'pf-side-dots' }, [ctx.windowControls]);
      sideEl.appendChild(dragBar);
      if (typeof ctx.attachDragHandle === 'function') ctx.attachDragHandle(dragBar);
    }
    const ca = etatAmendes.compteurs || {};
    const cs = etatSinistres.compteurs || {};
    const ta = etatAmendes.totauxAnnee || { nb: 0, montantCentimes: 0 };
    const ts = etatSinistres.totauxAnnee || { nb: 0, montantCentimes: 0 };

    const navItem = (id, label, count, dotCls = null) => el('button', {
      type: 'button',
      className: `pf-si${filtre === id ? ' is-active' : ''}`,
      onClick: () => {
        filtre = id;
        selection = null;
        renderSidebar();
        renderListe();
        const items = itemsFiltres();
        if (items.length > 0) {
          selection = { kind: items[0].kind, id: items[0].id };
          chargerDetail(selection.kind, selection.id);
        } else {
          renderDetailVide();
        }
      },
    }, [
      el('span', {}, [dotCls ? el('i', { className: `pf-dot ${dotCls}` }) : null, label]),
      el('b', { textContent: String(count) }),
    ]);

    sideEl.append(
      el('div', { className: 'pf-sg', textContent: 'Amendes' }),
      navItem('a_designer', 'À désigner', ca.a_designer ?? 0, 'is-red'),
      navItem('designee', 'Désignées', ca.designee ?? 0),
      navItem('payee', 'Payées', ca.payee ?? 0),
      navItem('contestee', 'Contestées', ca.contestee ?? 0),
      el('div', { className: 'pf-sg', textContent: 'Sinistres' }),
      navItem('sinistres_en_cours', 'En cours', cs.en_cours ?? 0, 'is-amber'),
      navItem('sinistres_clos', 'Clos', cs.clos ?? 0),
      el('div', { className: 'pf-sg', textContent: 'Cette année' }),
      el('div', { className: 'pf-si' }, [el('span', { textContent: 'Amendes' }), el('b', { textContent: `${ta.nb} · ${formatEuros(ta.montantCentimes)}` })]),
      el('div', { className: 'pf-si' }, [el('span', { textContent: 'Sinistres' }), el('b', { textContent: `${ts.nb} · ${formatEuros(ts.montantCentimes)}` })]),
    );
  }

  function renderListe() {
    midEl.textContent = '';
    const totalGlobal = (etatAmendes.compteurs?.total ?? 0) + (etatSinistres.compteurs?.total ?? 0);

    const header = el('div', { className: 'pf-mt' }, [
      el('h3', { textContent: titreFiltre() }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-primary',
        textContent: '＋ Ajouter',
        onClick: () => ouvrirFeuilleAjouter('amende'),
      }),
    ]);
    midEl.appendChild(header);

    if (totalGlobal === 0 && !recherche) {
      // État vide A1.
      midEl.appendChild(el('div', { className: 'pf-emp' }, [
        el('div', { className: 'pf-eic' }, [iconDocument()]),
        el('h3', { textContent: 'Aucune amende ni sinistre' }),
        el('p', { textContent: 'Photographiez ou glissez un avis de contravention : il est lu tout seul et le conducteur est retrouvé. Pour un accident, déclarez un sinistre.' }),
        el('button', {
          type: 'button',
          className: 'pf-btn is-primary',
          textContent: '＋ Ajouter une amende',
          onClick: () => ouvrirFeuilleAjouter('amende'),
        }),
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary',
          textContent: 'Déclarer un sinistre',
          onClick: () => ouvrirFeuilleAjouter('sinistre'),
        }),
      ]));
      return;
    }

    const inpSearch = el('input', {
      type: 'search',
      className: 'pf-search-input',
      value: recherche,
      placeholder: 'Plaque, conducteur, n° d’avis…',
      onInput: (ev) => {
        recherche = ev.target.value;
        charger();
      },
    });
    midEl.appendChild(el('div', { className: 'pf-search' }, [iconSearch(), inpSearch]));

    const items = itemsFiltres();
    if (items.length === 0) {
      midEl.appendChild(el('div', { className: 'pf-emp' }, [
        el('p', { textContent: 'Aucun dossier dans cette vue.' }),
      ]));
      return;
    }

    const listEl = el('div', { className: 'pf-vl' });
    for (const it of items) {
      const isSelected = selection && selection.kind === it.kind && selection.id === it.id;
      if (it.kind === 'amende') {
        const a = it.data;
        const st = statutAmendeInfo(a.statut);
        const condNom = a.conducteur ? `${a.conducteur.prenom} ${a.conducteur.nom.slice(0, 1)}.` : null;
        const vehLabel = a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : (a.plaqueLue || 'Véhicule');
        listEl.appendChild(el('button', {
          type: 'button',
          className: `pf-vr${isSelected ? ' is-selected' : ''}`,
          onClick: () => {
            selection = { kind: 'amende', id: a.id };
            renderListe();
            chargerDetail('amende', a.id);
          },
        }, [
          el('span', { className: 'pf-vi is-amber' }, [iconDocument()]),
          el('div', { className: 'pf-vr-txt' }, [
            el('b', { textContent: `${a.infraction} · ${formatEuros(a.montantForfaitaireCentimes)}` }),
            el('span', { textContent: `${vehLabel}${condNom ? ` · ${condNom}` : ''} · ${formatDateCourte(a.dateInfraction)}` }),
          ]),
          el('span', { className: `pf-pill ${st.cls}`, textContent: st.label }),
        ]));
      } else {
        const s = it.data;
        const st = statutSinistreInfo(s.statut);
        const condNom = s.conducteur ? `${s.conducteur.prenom} ${s.conducteur.nom.slice(0, 1)}.` : null;
        listEl.appendChild(el('button', {
          type: 'button',
          className: `pf-vr${isSelected ? ' is-selected' : ''}`,
          onClick: () => {
            selection = { kind: 'sinistre', id: s.id };
            renderListe();
            chargerDetail('sinistre', s.id);
          },
        }, [
          el('span', { className: 'pf-vi is-red' }, [iconAlert()]),
          el('div', { className: 'pf-vr-txt' }, [
            el('b', { textContent: s.titre }),
            el('span', { textContent: `${s.vehicule.marque} ${s.vehicule.modele}${condNom ? ` · ${condNom}` : ''} · ${formatDateCourte(s.dateSinistre)}` }),
          ]),
          el('span', {
            className: `pf-pill ${st.cls}`,
            textContent: s.statut === 'clos' && s.resteAChargeCentimes != null
              ? `Clos · ${formatEuros(s.resteAChargeCentimes)}`
              : st.label,
          }),
        ]));
      }
    }
    midEl.appendChild(listEl);
  }

  function renderDetailVide() {
    detEl.replaceChildren(el('div', { className: 'pf-emp' }, [
      el('p', { textContent: 'Le dossier choisi apparaîtra ici : l’avis ou le constat, le conducteur, les délais.' }),
    ]));
  }

  async function chargerDetail(kind, id) {
    detEl.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    try {
      if (kind === 'amende') {
        const data = await getAmende(id);
        if (signal?.aborted || !detEl.isConnected) return;
        let blobUrl = null;
        if (data.amende.aAvis && data.amende.avisMime?.startsWith('image/')) {
          try {
            const blob = await fetchBlobApi(urlFichierAmende(id, data.amende.aMiniature ? 'miniature' : 'avis'));
            blobUrl = URL.createObjectURL(blob);
          } catch { /* ignore */ }
        }
        renderDetailAmende(data, blobUrl);
      } else {
        const data = await getSinistre(id);
        if (signal?.aborted || !detEl.isConnected) return;
        renderDetailSinistre(data);
      }
    } catch (err) {
      detEl.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de charger ce dossier.' }));
    }
  }

  function renderDetailAmende(data, blobUrl) {
    const a = data.amende;
    const rap = data.rapprochement || { mode: 'aucun', propose: null, candidats: [] };
    const topActions = el('div', { className: 'pf-dt' }, [el('span', { className: 'pf-spacer' })]);

    if (a.statut === 'a_designer') {
      topActions.append(
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Contester', onClick: () => ouvrirFeuilleContester(a) }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Payer', onClick: () => ouvrirFeuillePayer(a) }),
      );
    } else if (a.statut === 'designee' && a.conducteur) {
      topActions.append(
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary',
          textContent: `Voir la fiche de ${a.conducteur.prenom}`,
          onClick: () => openApp?.('conducteurs'),
        }),
      );
    }

    const badge = a.statut === 'designee'
      ? el('div', { className: 'pf-sa-ai-badge is-ok', textContent: `Désignée le ${formatDateCourte(a.designeeLe)}` })
      : (a.statut === 'payee'
        ? el('div', { className: 'pf-sa-ai-badge is-ok', textContent: `Payée le ${formatDateCourte(a.payeeLe)}` })
        : (a.statut === 'contestee'
          ? el('div', { className: 'pf-sa-ai-badge is-warn', textContent: 'Contestée' })
          : (a.lueAutomatiquement ? el('div', { className: 'pf-sa-ai-badge', textContent: 'Avis lu automatiquement' }) : null)));

    const kpi2 = a.statut === 'designee'
      ? [el('small', { textContent: 'Payé par' }), el('b', { textContent: a.conducteur ? `${a.conducteur.prenom} ${a.conducteur.nom.slice(0, 1)}.` : '—' })]
      : [el('small', { textContent: 'Minoré si payé vite' }), el('b', { textContent: formatEuros(a.montantMinoreCentimes) })];

    const head = el('div', { className: 'pf-sa-head' }, [
      blocAvisApercu(a, blobUrl),
      el('div', {}, [
        badge,
        el('h2', { className: 'pf-vn', textContent: a.infraction }),
        el('div', { className: 'pf-vm' }, [
          plaqueEl(a.vehicule?.plaque || a.plaqueLue, a.vehicule?.paysPlaque || 'FR'),
          el('span', { textContent: `${a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : 'Véhicule'} · ${formatDateHeure(a.dateInfraction)}` }),
        ]),
        el('div', { className: 'pf-sa-kpis3' }, [
          el('div', {}, [el('small', { textContent: 'Montant' }), el('b', { textContent: formatEuros(a.montantForfaitaireCentimes) })]),
          el('div', {}, kpi2),
          el('div', {}, [el('small', { textContent: 'Points' }), el('b', { textContent: String(a.points ?? 0) })]),
        ]),
      ]),
    ]);

    const bodyNodes = [topActions, head];

    if (a.statut === 'a_designer') {
      let choisiId = a.conducteur?.id || a.conducteurPropose?.id || rap.propose?.conducteurId || null;
      const candidats = rap.candidats || [];

      if (candidats.length > 1) {
        // Écran A4 : plusieurs conducteurs candidats.
        let afficherTous = false;
        const zoneChoix = el('div');
        const renderChoix = () => {
          zoneChoix.textContent = '';
          zoneChoix.appendChild(el('div', { className: 'pf-sa-dl45' }, [
            el('b', { textContent: `${candidats.length} conducteurs ont utilisé ce véhicule ce jour-là` }),
            el('span', { textContent: 'Choisissez celui qui conduisait. Prime Fleet propose celui dont le créneau contient l’heure de l’avis.' }),
          ]));
          const listeAffichee = afficherTous
            ? conducteursCache.map((u) => ({ conducteurId: u.id, prenom: u.prenom, nom: u.nom, raison: 'Conducteur actif', propose: false }))
            : candidats.map((c) => ({ ...c, propose: rap.propose?.conducteurId === c.conducteurId }));

          for (const c of listeAffichee) {
            const on = choisiId === c.conducteurId;
            zoneChoix.appendChild(el('button', {
              type: 'button',
              className: `pf-sa-pick${on ? ' is-on' : ''}`,
              onClick: () => {
                choisiId = c.conducteurId;
                renderChoix();
              },
            }, [
              el('span', { className: 'pf-sa-rd' }),
              el('span', { className: 'pf-av', textContent: initiales(c.prenom, c.nom) }),
              el('div', {}, [
                el('b', { textContent: `${c.prenom} ${c.nom.slice(0, 1)}.` }),
                el('span', { textContent: c.raison }),
              ]),
              c.propose ? el('span', { className: 'pf-c5-pill is-b', textContent: 'Proposé' }) : el('span'),
            ]));
          }

          const choisiObj = listeAffichee.find((c) => c.conducteurId === choisiId);
          zoneChoix.append(
            el('div', { className: 'pf-sa-acts' }, [
              el('button', {
                type: 'button',
                className: 'pf-btn is-primary',
                disabled: !choisiId,
                textContent: choisiObj ? `Désigner ${choisiObj.prenom} ${choisiObj.nom.slice(0, 1)}.` : 'Désigner le conducteur',
                onClick: () => ouvrirFeuilleDesigner(a, choisiId),
              }),
              el('button', {
                type: 'button',
                className: 'pf-btn is-secondary',
                textContent: afficherTous ? 'Revenir aux conducteurs proposés' : 'Personne de la liste',
                onClick: () => { afficherTous = !afficherTous; renderChoix(); },
              }),
            ]),
            el('p', { className: 'pf-sa-small', textContent: 'Sans conducteur trouvé, la liste montre tous les conducteurs actifs.' }),
          );
        };
        renderChoix();
        bodyNodes.push(zoneChoix);
      } else {
        // Un seul candidat ou aucun (Maquette 6).
        const cand = a.conducteur || a.conducteurPropose || (candidats[0] ? { id: candidats[0].conducteurId, prenom: candidats[0].prenom, nom: candidats[0].nom } : null);
        if (cand) {
          choisiId = cand.id;
          bodyNodes.push(el('div', { className: 'pf-sa-who' }, [
            el('span', { className: 'pf-av', textContent: initiales(cand.prenom, cand.nom) }),
            el('div', {}, [
              el('b', { textContent: `${cand.prenom} ${cand.nom.slice(0, 1)}. conduisait ce véhicule` }),
              el('span', { textContent: a.raisonProposition || candidats[0]?.raison || 'Conducteur sélectionné pour ce dossier.' }),
            ]),
          ]));
        } else {
          const sel = el('select', { className: 'pf-input' }, [
            el('option', { value: '', textContent: 'Choisir un conducteur…' }),
            ...conducteursCache.map((u) => el('option', { value: u.id, textContent: `${u.prenom} ${u.nom}` })),
          ]);
          sel.addEventListener('change', async () => {
            choisiId = sel.value || null;
            if (choisiId) {
              await choisirConducteurAmende(a.id, choisiId).catch(() => {});
              chargerDetail('amende', a.id);
            }
          });
          bodyNodes.push(el('div', { className: 'pf-field' }, [
            el('label', { textContent: 'Aucun conducteur trouvé automatiquement — choisissez dans l’équipe' }),
            sel,
          ]));
        }

        if (a.dateLimiteDesignation) {
          bodyNodes.push(el('div', { className: 'pf-sa-dl45' }, [
            el('b', { textContent: `À désigner avant le ${formatDateCourte(a.dateLimiteDesignation)}` }),
            el('span', { textContent: `L’entreprise doit désigner le conducteur dans les ${a.regles?.delaiDesignationJours || 45} jours, sinon une amende pour non-désignation s’ajoute.` }),
            el('div', { className: 'pf-sa-dl45-bar is-w25' }, [el('i')]),
          ]));
        }

        bodyNodes.push(
          el('div', { className: 'pf-sa-acts' }, [
            cand ? el('button', {
              type: 'button',
              className: 'pf-btn is-primary',
              textContent: `Désigner ${cand.prenom} ${cand.nom.slice(0, 1)}.`,
              onClick: () => ouvrirFeuilleDesigner(a, cand.id),
            }) : null,
            el('button', {
              type: 'button',
              className: 'pf-btn is-secondary',
              textContent: 'Choisir un autre conducteur',
              onClick: () => ouvrirFeuilleChoisirConducteur(a),
            }),
          ]),
          cand ? el('p', { className: 'pf-sa-small', textContent: `${cand.prenom} reçoit une notification et l’amende apparaît sur sa fiche conducteur.` }) : null,
        );
      }
    } else {
      // Historique A6 / payée / contestée.
      const tl = el('div', { className: 'pf-sa-tl' }, (data.evenements || []).map((e) => el('div', { className: 'pf-sa-tl-item is-done' }, [
        el('b', { textContent: e.libelle }),
        el('span', { textContent: ` · ${formatDateCourte(e.date)}${e.detail ? ` · ${e.detail}` : ''}` }),
      ])));
      if (a.statut === 'designee' && a.conducteur) {
        tl.appendChild(el('div', { className: 'pf-sa-tl-item' }, [
          el('b', { textContent: `${a.conducteur.prenom} reçoit l’avis à son nom` }),
          el('span', { textContent: ' · le paiement et les points sont à sa charge' }),
        ]));
      }
      bodyNodes.push(tl);
      if (a.statut === 'designee') {
        bodyNodes.push(el('p', { className: 'pf-sa-small', textContent: 'Une amende désignée ne compte pas dans les coûts de l’entreprise.' }));
      }
    }

    detEl.replaceChildren(...bodyNodes.filter(Boolean));
  }

  function renderDetailSinistre(data) {
    const s = data.sinistre;
    const ass = data.assureur || {};
    const topActions = el('div', { className: 'pf-dt' }, [el('span', { className: 'pf-spacer' })]);
    if (s.statut === 'declare') {
      if (ass.email) {
        const mailto = `mailto:${encodeURIComponent(ass.email)}?subject=${encodeURIComponent(`Déclaration sinistre · ${s.vehicule.plaque}`)}&body=${encodeURIComponent(`Bonjour,\n\nContrat : ${ass.contrat || '—'}\nVéhicule : ${s.vehicule.marque} ${s.vehicule.modele} (${s.vehicule.plaque})\nSinistre : ${s.titre}\nDate : ${s.dateSinistre}\nLieu : ${s.lieu || '—'}\nDescription : ${s.description || '—'}\n`)}`;
        topActions.appendChild(el('a', { className: 'pf-btn is-secondary', href: mailto, textContent: 'Envoyer par e-mail' }));
      }
      topActions.appendChild(el('button', {
        type: 'button',
        className: 'pf-btn is-primary',
        textContent: 'Déclarer à l’assureur',
        onClick: () => ouvrirFeuilleDeclarerAssureur(s, ass),
      }));
    }
    if (s.statut !== 'clos') {
      topActions.append(
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Ajouter une étape', onClick: () => ouvrirFeuilleAjouterEtape(s) }),
        el('button', { type: 'button', className: 'pf-btn is-primary', textContent: 'Clore le sinistre', onClick: () => ouvrirFeuilleCloreSinistre(s) }),
      );
    }

    const st = statutSinistreInfo(s.statut);
    const condTxt = s.conducteur ? ` · ${s.conducteur.prenom} ${s.conducteur.nom.slice(0, 1)}.` : '';

    const tl = el('div', { className: 'pf-sa-tl' }, (data.etapes || []).map((e) => el('div', { className: `pf-sa-tl-item${e.statut === 'fait' ? ' is-done' : ''}` }, [
      el('b', { textContent: e.libelle }),
      el('span', { textContent: ` · ${formatDateCourte(e.date)}${e.note ? `, ${e.note}` : ''}` }),
    ])));
    if (s.statut !== 'clos') {
      tl.appendChild(el('div', { className: 'pf-sa-tl-item' }, [el('b', { textContent: 'Indemnisation et clôture' })]));
    }

    const photosWrap = el('div', { className: 'pf-sa-photos' });
    for (const f of data.fichiers || []) {
      if (f.mime?.startsWith('image/')) {
        const img = el('img', { className: 'pf-sa-photo-thumb', alt: f.nom });
        fetchBlobApi(urlFichierSinistre(f.id, f.aMiniature)).then((b) => { img.src = URL.createObjectURL(b); }).catch(() => {});
        photosWrap.appendChild(img);
      }
    }

    detEl.replaceChildren(
      topActions,
      el('div', { className: `pf-sa-ai-badge ${s.statut === 'clos' ? 'is-ok' : (s.statut === 'declare' ? 'is-err' : 'is-warn')}`, textContent: st.label }),
      el('h2', { className: 'pf-vn', textContent: s.titre }),
      el('div', { className: 'pf-vm' }, [
        plaqueEl(s.vehicule.plaque, s.vehicule.paysPlaque),
        el('span', { textContent: `${s.vehicule.marque} ${s.vehicule.modele}${condTxt} · ${formatDateHeure(s.dateSinistre)}` }),
      ]),
      s.statut === 'declare' ? el('div', { className: 'pf-sa-dl45' }, [
        el('b', { textContent: `À déclarer à l’assureur avant le ${formatDateCourte(s.dateLimiteAssureur)}` }),
        el('span', { textContent: `${s.delaiAssureurJoursOuvres} jours ouvrés après le sinistre (2 pour un vol).` }),
      ]) : null,
      el('div', { className: 'pf-sa-kpis3' }, [
        el('div', {}, [el('small', { textContent: 'Responsabilité' }), el('b', { textContent: respLabel(s.responsabilite) })]),
        el('div', {}, [el('small', { textContent: 'Franchise' }), el('b', { textContent: formatEuros(s.franchiseCentimes) })]),
        el('div', {}, [
          el('small', { textContent: s.statut === 'clos' ? 'Reste à charge' : 'Devis du garage' }),
          el('b', { textContent: formatEuros(s.statut === 'clos' ? s.resteAChargeCentimes : s.devisCentimes) }),
        ]),
      ]),
      tl,
      photosWrap.childNodes.length > 0 ? photosWrap : null,
      ass.nom ? el('div', { className: 'pf-sa-info' }, [
        el('div', {}, [
          el('b', { textContent: 'Assureur' }),
          `${ass.nom}${ass.contrat ? ` · contrat ${ass.contrat}` : ''}${ass.telephone ? ` · ${ass.telephone}` : ''}`,
        ]),
      ]) : null,
      s.tiersInfo ? el('div', { className: 'pf-sa-info' }, [
        el('div', {}, [el('b', { textContent: 'Tiers' }), s.tiersInfo]),
      ]) : null,
    );
  }

  // ------------------------------------------------------------------ Feuilles A2 / A3 / A9
  function ouvrirFeuilleAjouter(ongletInitial = 'amende') {
    let onglet = ongletInitial;
    const corps = el('div');
    const { fermer } = ouvrirFeuille('Ajouter', null, corps, null, ongletInitial === 'sinistre');

    const renderOnglet = () => {
      corps.textContent = '';
      const segs = el('div', { className: 'pf-segs' }, [
        el('button', { type: 'button', className: `pf-seg${onglet === 'amende' ? ' is-on' : ''}`, textContent: 'Une amende', onClick: () => { onglet = 'amende'; renderOnglet(); } }),
        el('button', { type: 'button', className: `pf-seg${onglet === 'sinistre' ? ' is-on' : ''}`, textContent: 'Un sinistre', onClick: () => { onglet = 'sinistre'; renderOnglet(); } }),
      ]);
      corps.appendChild(segs);

      if (onglet === 'amende') {
        const fb = el('div', { className: 'pf-feedback' });
        const inpFile = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', hidden: true });
        inpFile.addEventListener('change', async () => {
          const file = inpFile.files?.[0];
          if (!file) return;
          fb.className = 'pf-feedback';
          fb.textContent = 'Lecture de l’avis en cours…';
          try {
            const fd = new FormData();
            fd.append('fichier', file);
            const res = await uploadAmende(fd);
            fermer();
            ouvrirFeuilleNouvelleAmende(res);
          } catch (err) {
            fb.className = 'pf-feedback is-err';
            fb.textContent = err.message || 'Impossible de lire ce fichier.';
          }
        });
        corps.append(
          el('div', { className: 'pf-drop', onClick: () => inpFile.click() }, [
            el('b', { textContent: 'Glissez l’avis de contravention' }),
            el('span', { textContent: 'Photo ou scan, recto. JPG, PNG ou PDF, 10 Mo au plus.' }),
            el('span', { className: 'pf-link', textContent: 'Choisir un fichier' }),
            inpFile,
          ]),
          el('p', { className: 'pf-sa-small', textContent: 'Date, lieu, infraction, montant et plaque sont lus tout seuls. Vous vérifiez avant d’enregistrer.' }),
          fb,
          el('div', { className: 'pf-sheet-foot' }, [
            el('button', { type: 'button', className: 'pf-link', textContent: 'Saisir à la main', onClick: () => { fermer(); ouvrirFeuilleNouvelleAmende(null); } }),
            el('span', { className: 'pf-spacer' }),
            el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: fermer }),
          ]),
        );
      } else {
        monterFormulaireSinistre(corps, fermer);
      }
    };
    renderOnglet();
  }

  function ouvrirFeuilleNouvelleAmende(pre) {
    const l = pre?.lecture || {};
    const fb = el('div', { className: 'pf-feedback' });
    const inpNum = el('input', { className: 'pf-input', type: 'text', required: true, value: l.numeroAvis || '', placeholder: '2026 1234 5678' });
    const inpDateInf = el('input', { className: 'pf-input', type: 'datetime-local', required: true, value: l.dateInfraction ? l.dateInfraction.slice(0, 16).replace(' ', 'T') : new Date().toISOString().slice(0, 16) });
    const inpInf = el('input', { className: 'pf-input', type: 'text', required: true, value: l.infraction || '', placeholder: 'Excès de vitesse inférieur à 20 km/h' });
    const inpLieu = el('input', { className: 'pf-input', type: 'text', value: l.lieu || '', placeholder: 'A86 · Nanterre' });
    const inpMontant = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', required: true, value: l.montantForfaitaireCentimes != null ? String(l.montantForfaitaireCentimes / 100) : '' });
    const inpMinore = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: l.montantMinoreCentimes != null ? String(l.montantMinoreCentimes / 100) : '' });
    const inpMajore = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: l.montantMajoreCentimes != null ? String(l.montantMajoreCentimes / 100) : '' });
    const inpPoints = el('input', { className: 'pf-input', type: 'number', min: '0', max: '12', value: l.points != null ? String(l.points) : '0' });
    const selVeh = el('select', { className: 'pf-input' }, [
      el('option', { value: '', textContent: 'Choisir un véhicule…' }),
      ...vehiculesCache.map((v) => el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}`, selected: pre?.vehicule?.id === v.id })),
    ]);
    const inpDateAvis = el('input', { className: 'pf-input', type: 'date', required: true, value: l.dateAvis || new Date().toISOString().slice(0, 10) });

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        fb.className = 'pf-feedback';
        fb.textContent = '';
        try {
          const res = await createAmende({
            numero_avis: inpNum.value.trim(),
            date_infraction: inpDateInf.value,
            date_avis: inpDateAvis.value,
            infraction: inpInf.value.trim(),
            lieu: inpLieu.value.trim() || null,
            montant_forfaitaire_centimes: Math.round(Number(inpMontant.value || 0) * 100),
            montant_minore_centimes: inpMinore.value === '' ? null : Math.round(Number(inpMinore.value) * 100),
            montant_majore_centimes: inpMajore.value === '' ? null : Math.round(Number(inpMajore.value) * 100),
            points: Number(inpPoints.value || 0),
            vehicule_id: selVeh.value || null,
            plaque_lue: l.plaque || null,
            lue_automatiquement: Boolean(pre?.lueAutomatiquement),
            avis_nom: pre?.fichier?.nom || null,
            avis_chemin: pre?.fichier?.chemin || null,
            avis_miniature: pre?.fichier?.miniature || null,
            avis_mime: pre?.fichier?.mime || null,
            avis_taille: pre?.fichier?.taille || null,
            avis_sha256: pre?.fichier?.sha256 || null,
          });
          fermer();
          filtre = 'a_designer';
          selection = { kind: 'amende', id: res.amende.id };
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’enregistrer l’amende.';
        }
      },
    }, [
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'N° de l’avis' }), inpNum]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date et heure' }), inpDateInf]),
      ]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Infraction' }), inpInf]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Lieu' }), inpLieu]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Montant (€)' }), inpMontant]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Minoré (€)' }), inpMinore]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Majoré (€)' }), inpMajore]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Points' }), inpPoints]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Véhicule' }), selVeh]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date de l’avis' }), inpDateAvis]),
      ]),
      pre?.rapprochement?.propose ? el('div', { className: 'pf-sa-who' }, [
        el('span', { className: 'pf-av', textContent: initiales(pre.rapprochement.propose.prenom, pre.rapprochement.propose.nom) }),
        el('div', {}, [
          el('b', { textContent: `${pre.rapprochement.propose.prenom} ${pre.rapprochement.propose.nom.slice(0, 1)}. conduisait ce véhicule` }),
          el('span', { textContent: pre.rapprochement.propose.raison }),
        ]),
      ]) : null,
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Enregistrer l’amende' }),
      ]),
    ]);

    const { fermer } = ouvrirFeuille('Nouvelle amende', pre?.lueAutomatiquement ? 'Avis lu automatiquement' : 'Saisie manuelle', form, null, true);
  }

  function monterFormulaireSinistre(corps, fermer) {
    const fb = el('div', { className: 'pf-feedback' });
    let typeVal = 'accrochage';
    let autreVeh = false;
    let blesses = false;
    let respVal = 'a_determiner';
    let fichiersPhotos = [];
    let fichiersConstat = [];

    const inpDate = el('input', { className: 'pf-input', type: 'datetime-local', required: true, value: new Date().toISOString().slice(0, 16) });
    const inpLieu = el('input', { className: 'pf-input', type: 'text', placeholder: 'Parking Carrefour, Bobigny' });
    const selVeh = el('select', { className: 'pf-input', required: true }, [
      el('option', { value: '', textContent: 'Choisir un véhicule…' }),
      ...vehiculesCache.map((v) => el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}` })),
    ]);
    const selCond = el('select', { className: 'pf-input' }, [
      el('option', { value: '', textContent: 'Conducteur (facultatif)' }),
      ...conducteursCache.map((u) => el('option', { value: u.id, textContent: `${u.prenom} ${u.nom}` })),
    ]);
    const noteCond = el('small', { className: 'pf-sa-small', textContent: '' });

    const majProposition = async () => {
      if (!selVeh.value || !inpDate.value) return;
      try {
        const res = await proposerConducteurSinistre(selVeh.value, inpDate.value);
        if (res.rapprochement?.propose) {
          selCond.value = res.rapprochement.propose.conducteurId;
          noteCond.textContent = res.rapprochement.propose.raison;
        }
      } catch { /* ignore */ }
    };
    selVeh.addEventListener('change', majProposition);
    inpDate.addEventListener('change', majProposition);

    const inpDesc = el('textarea', { className: 'pf-input', rows: 2, placeholder: 'Circonstances du sinistre…' });
    const inpTiers = el('input', { className: 'pf-input', type: 'text', placeholder: 'Peugeot 208 · AB-512-QL · assuré MAAF' });
    const inpPhotos = el('input', { type: 'file', accept: '.jpg,.jpeg,.png', multiple: true });
    inpPhotos.addEventListener('change', () => { fichiersPhotos = Array.from(inpPhotos.files || []).slice(0, 10); });
    const inpConstat = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', multiple: true });
    inpConstat.addEventListener('change', () => { fichiersConstat = Array.from(inpConstat.files || []).slice(0, 2); });

    const chipsType = el('div', { className: 'pf-rg-chips' });
    const majTypes = () => {
      chipsType.replaceChildren(...TYPES_SINISTRE.map(([k, lbl]) => el('button', {
        type: 'button',
        className: `pf-rg-chip${typeVal === k ? ' is-on' : ''}`,
        textContent: lbl,
        onClick: () => { typeVal = k; majTypes(); },
      })));
    };
    majTypes();

    const chipsResp = el('div', { className: 'pf-rg-chips' });
    const majResp = () => {
      chipsResp.replaceChildren(...RESPONSABILITES.map(([k, lbl]) => el('button', {
        type: 'button',
        className: `pf-rg-chip${respVal === k ? ' is-on' : ''}`,
        textContent: lbl,
        onClick: () => { respVal = k; majResp(); },
      })));
    };
    majResp();

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        fb.className = 'pf-feedback';
        fb.textContent = '';
        try {
          const fd = new FormData();
          fd.append('type', typeVal);
          fd.append('date_sinistre', inpDate.value);
          fd.append('lieu', inpLieu.value.trim());
          fd.append('vehicule_id', selVeh.value);
          if (selCond.value) fd.append('conducteur_id', selCond.value);
          fd.append('autre_vehicule', autreVeh ? '1' : '0');
          fd.append('blesses', blesses ? '1' : '0');
          fd.append('responsabilite', respVal);
          if (inpDesc.value.trim()) fd.append('description', inpDesc.value.trim());
          if (inpTiers.value.trim()) fd.append('tiers_info', inpTiers.value.trim());
          fichiersPhotos.forEach((f) => fd.append('photos[]', f));
          fichiersConstat.forEach((f) => fd.append('constat[]', f));

          const res = await createSinistre(fd);
          fermer();
          filtre = 'sinistres_en_cours';
          selection = { kind: 'sinistre', id: res.sinistre.id };
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible de déclarer le sinistre.';
        }
      },
    }, [
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Type' }), chipsType]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date et heure' }), inpDate]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Lieu' }), inpLieu]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Véhicule' }), selVeh]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Conducteur' }), selCond, noteCond]),
      ]),
      el('div', { className: 'pf-rg-card' }, [
        el('div', { className: 'pf-rg-row' }, [el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: 'Un autre véhicule est impliqué' })]), interrupteur(false, (v) => { autreVeh = v; }, 'Autre véhicule')]),
        el('div', { className: 'pf-rg-row' }, [el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: 'Des blessés' })]), interrupteur(false, (v) => { blesses = v; }, 'Blessés')]),
      ]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Responsabilité' }), chipsResp]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Tiers (facultatif)' }), inpTiers]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Description (facultatif)' }), inpDesc]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Photos (jusqu’à 10)' }), inpPhotos]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Constat amiable (recto / verso)' }), inpConstat]),
      ]),
      el('p', { className: 'pf-sa-small', textContent: 'À déclarer à l’assureur sous 5 jours ouvrés (2 pour un vol).' }),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: fermer }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Déclarer' }),
      ]),
    ]);
    corps.appendChild(form);
  }

  function ouvrirFeuilleChoisirConducteur(amende) {
    const sel = el('select', { className: 'pf-input' }, [
      el('option', { value: '', textContent: 'Choisir un conducteur…' }),
      ...conducteursCache.map((u) => el('option', { value: u.id, textContent: `${u.prenom} ${u.nom}` })),
    ]);
    const { fermer } = ouvrirFeuille('Choisir un autre conducteur', amende.infraction, sel, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
      el('span', { className: 'pf-spacer' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-primary',
        textContent: 'Valider',
        onClick: async () => {
          if (!sel.value) return;
          await choisirConducteurAmende(amende.id, sel.value);
          fermer();
          chargerDetail('amende', amende.id);
        },
      }),
    ]);
  }

  // ------------------------------------------------------------------ Feuille A5 : Désigner
  async function ouvrirFeuilleDesigner(amende, conducteurId) {
    const corps = el('div', {}, [el('p', { className: 'pf-mut2', textContent: 'Préparation des données…' })]);
    const { fermer } = ouvrirFeuille('Désigner le conducteur', `${amende.infraction} · avis n° ${amende.numeroAvis}`, corps, null, true);

    try {
      const data = await preparerDesignation(amende.id, conducteurId);
      const c = data.conducteur;
      const manquants = new Set(data.manquants || []);
      let confirmeSite = false;
      let prevenir = data.prevenirParDefaut !== false;

      const copier = (texte, btn) => {
        navigator.clipboard?.writeText(texte).then(() => {
          const old = btn.textContent;
          btn.textContent = 'Copié';
          setTimeout(() => { btn.textContent = old; }, 1200);
        }).catch(() => {});
      };

      const ligneCopie = (lbl, val, isMiss = false) => {
        const btn = el('button', {
          type: 'button',
          textContent: isMiss ? 'Compléter' : 'Copier',
          onClick: () => {
            if (isMiss) {
              fermer();
              openApp?.('conducteurs');
            } else {
              copier(val, btn);
            }
          },
        });
        return el('div', { className: `pf-sa-cp${isMiss ? ' is-miss' : ''}` }, [
          el('span', { textContent: lbl }),
          el('b', { textContent: isMiss ? 'À compléter sur la fiche' : val }),
          btn,
        ]);
      };

      const naissance = [c.dateNaissance, c.lieuNaissance].filter(Boolean).join(' · ');
      const delivrance = [
        (c.categoriesPermis || []).join(', '),
        c.permisDelivreLe,
        c.permisAutorite,
      ].filter(Boolean).join(' · ');

      const toutTexte = [
        `N° avis : ${data.numeroAvis}`,
        `Date : ${data.dateInfraction}`,
        `Conducteur : ${c.nom.toUpperCase()} ${c.prenom}`,
        naissance ? `Naissance : ${naissance}` : '',
        c.adressePostale ? `Adresse : ${c.adressePostale}` : '',
        c.permisNumero ? `Permis : ${c.permisNumero}` : '',
        delivrance ? `Délivrance : ${delivrance}` : '',
      ].filter(Boolean).join('\n');

      const fb = el('div', { className: 'pf-feedback' });
      const btnConfirm = el('button', {
        type: 'button',
        className: 'pf-btn is-primary',
        disabled: true,
        textContent: 'Confirmer la désignation',
        onClick: async () => {
          fb.className = 'pf-feedback';
          fb.textContent = '';
          try {
            await designerAmende({
              id: amende.id,
              conducteur_id: c.id,
              designee_le: new Date().toISOString().slice(0, 10),
              prevenir_conducteur: prevenir,
            });
            fermer();
            filtre = 'designee';
            selection = { kind: 'amende', id: amende.id };
            notifierMaj();
            charger();
          } catch (err) {
            fb.className = 'pf-feedback is-err';
            fb.textContent = err.message || 'Impossible de confirmer.';
          }
        },
      });

      const btnToutCopier = el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        textContent: 'Tout copier',
        onClick: () => copier(toutTexte, btnToutCopier),
      });

      corps.replaceChildren(
        el('div', { className: 'pf-sa-steps' }, [
          el('div', { className: 'is-done' }, [el('i'), '1. Vérifier']),
          el('div', { className: 'is-cur' }, [el('i'), `2. Désigner sur ${data.regles.libelleSiteDesignation}`]),
          el('div', {}, [el('i'), '3. Confirmer ici']),
        ]),
        el('div', { className: 'pf-sa-cp-box' }, [
          ligneCopie('N° de l’avis', data.numeroAvis, false),
          ligneCopie('Date de l’infraction', formatDateHeure(data.dateInfraction), false),
          ligneCopie('Nom et prénom', `${c.nom.toUpperCase()} ${c.prenom}`, false),
          ligneCopie('Date et lieu de naissance', naissance, manquants.has('dateNaissance') || manquants.has('lieuNaissance')),
          ligneCopie('Adresse', c.adressePostale || '', manquants.has('adressePostale')),
          ligneCopie('N° de permis', c.permisNumero || '', manquants.has('permisNumero')),
          ligneCopie('Catégorie et délivrance', delivrance, manquants.has('permisDelivreLe')),
        ]),
        el('div', { className: 'pf-sa-acts' }, [
          el('a', {
            className: 'pf-btn is-primary',
            href: data.regles.urlDesignation,
            target: '_blank',
            rel: 'noopener noreferrer',
            textContent: `Ouvrir ${data.regles.libelleSiteDesignation}`,
          }),
          btnToutCopier,
        ]),
        el('div', { className: 'pf-sa-info' }, [
          el('div', {}, [
            el('b', { textContent: `Ces données viennent de la fiche de ${c.prenom}` }),
            `Elles ne sont visibles que par les gestionnaires, et ${c.prenom} les voit dans ses réglages.`,
          ]),
        ]),
        el('div', { className: 'pf-rg-card' }, [
          el('div', { className: 'pf-rg-row' }, [
            el('div', { className: 'pf-rg-txt' }, [
              el('b', { textContent: `J’ai désigné ${c.prenom} ${c.nom.slice(0, 1)}. sur ${data.regles.libelleSiteDesignation}` }),
              el('span', { textContent: `Le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` }),
            ]),
            interrupteur(false, (v) => { confirmeSite = v; btnConfirm.disabled = !confirmeSite; }, 'Désigné sur le site officiel'),
          ]),
          el('div', { className: 'pf-rg-row' }, [
            el('div', { className: 'pf-rg-txt' }, [
              el('b', { textContent: `Prévenir ${c.prenom}` }),
              el('span', { textContent: 'Il voit l’amende dans son application et reçoit un e-mail' }),
            ]),
            interrupteur(prevenir, (v) => { prevenir = v; }, 'Prévenir le conducteur'),
          ]),
        ]),
        fb,
        el('div', { className: 'pf-sheet-foot' }, [
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Plus tard', onClick: fermer }),
          el('span', { className: 'pf-spacer' }),
          btnConfirm,
        ]),
      );
    } catch (err) {
      corps.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de préparer la désignation.' }));
    }
  }

  // ------------------------------------------------------------------ Feuille A7 : Payer
  function ouvrirFeuillePayer(amende) {
    let montantCentimes = amende.montantMinoreCentimes ?? amende.montantForfaitaireCentimes;
    let ajouterCouts = true;
    const fb = el('div', { className: 'pf-feedback' });

    const inpMontant = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: String(montantCentimes / 100) });
    const inpDate = el('input', { className: 'pf-input', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpMoyen = el('input', { className: 'pf-input', type: 'text', value: 'Carte bancaire de l’entreprise' });
    const inpJustif = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf' });

    const choix = [
      amende.montantMinoreCentimes != null ? [`Minoré · ${formatEuros(amende.montantMinoreCentimes)}`, amende.montantMinoreCentimes] : null,
      [`Forfaitaire · ${formatEuros(amende.montantForfaitaireCentimes)}`, amende.montantForfaitaireCentimes],
      amende.montantMajoreCentimes != null ? [`Majoré · ${formatEuros(amende.montantMajoreCentimes)}`, amende.montantMajoreCentimes] : null,
    ].filter(Boolean);

    const chips = el('div', { className: 'pf-rg-chips' });
    const majChips = () => {
      chips.replaceChildren(...choix.map(([lbl, val]) => el('button', {
        type: 'button',
        className: `pf-rg-chip${montantCentimes === val ? ' is-on' : ''}`,
        textContent: lbl,
        onClick: () => {
          montantCentimes = val;
          inpMontant.value = String(val / 100);
          majChips();
        },
      })));
    };
    majChips();

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        fb.className = 'pf-feedback';
        fb.textContent = '';
        try {
          const fd = new FormData();
          fd.append('id', amende.id);
          fd.append('montant_centimes', String(Math.round(Number(inpMontant.value || 0) * 100)));
          fd.append('payee_le', inpDate.value);
          fd.append('moyen', inpMoyen.value.trim());
          fd.append('ajouter_couts', ajouterCouts ? '1' : '0');
          if (inpJustif.files?.[0]) fd.append('justificatif', inpJustif.files[0]);

          await payerAmende(fd);
          fermer();
          filtre = 'payee';
          selection = { kind: 'amende', id: amende.id };
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’enregistrer le paiement.';
        }
      },
    }, [
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Montant payé' }), chips, inpMontant]),
      amende.dateLimiteMinore ? el('p', { className: 'pf-sa-small', textContent: `Le montant minoré s’applique jusqu’au ${formatDateCourte(amende.dateLimiteMinore)}.` }) : null,
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date du paiement' }), inpDate]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Moyen' }), inpMoyen]),
      ]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Justificatif (facultatif)' }), inpJustif]),
      el('div', { className: 'pf-rg-card' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: `Ajouter aux coûts du ${amende.vehicule ? `${amende.vehicule.marque} ${amende.vehicule.modele}` : 'véhicule'}` }),
            el('span', { textContent: 'Catégorie « Amendes »' }),
          ]),
          interrupteur(true, (v) => { ajouterCouts = v; }, 'Ajouter aux coûts'),
        ]),
      ]),
      el('div', { className: 'pf-sa-info' }, [
        el('div', {}, [
          el('b', { textContent: 'À savoir' }),
          'En France, une amende ne peut pas être retenue sur le salaire du conducteur.',
        ]),
      ]),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('a', { className: 'pf-link', href: amende.regles?.urlPaiement || 'https://www.amendes.gouv.fr', target: '_blank', rel: 'noopener noreferrer', textContent: `Ouvrir ${amende.regles?.libelleSitePaiement || 'amendes.gouv.fr'}` }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Enregistrer' }),
      ]),
    ]);

    const { fermer } = ouvrirFeuille('Enregistrer le paiement', `${amende.infraction} · ${amende.vehicule ? `${amende.vehicule.marque} ${amende.vehicule.modele}` : ''}`, form, null);
  }

  // ------------------------------------------------------------------ Feuille A8 : Contester
  function ouvrirFeuilleContester(amende) {
    let motif = 'autre';
    const fb = el('div', { className: 'pf-feedback' });
    const inpExp = el('textarea', { className: 'pf-input', rows: 3, placeholder: 'Explication…' });
    const inpDate = el('input', { className: 'pf-input', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpRef = el('input', { className: 'pf-input', type: 'text', placeholder: 'CT-2026-449102' });
    const inpPieces = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', multiple: true });

    const chips = el('div', { className: 'pf-rg-chips' });
    const majChips = () => {
      chips.replaceChildren(...MOTIFS_CONTESTATION.map(([k, lbl]) => el('button', {
        type: 'button',
        className: `pf-rg-chip${motif === k ? ' is-on' : ''}`,
        textContent: lbl,
        onClick: () => { motif = k; majChips(); },
      })));
    };
    majChips();

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        fb.className = 'pf-feedback';
        fb.textContent = '';
        try {
          const fd = new FormData();
          fd.append('id', amende.id);
          fd.append('motif', motif);
          fd.append('explication', inpExp.value.trim());
          fd.append('envoyee_le', inpDate.value);
          fd.append('reference', inpRef.value.trim());
          Array.from(inpPieces.files || []).slice(0, 5).forEach((f) => fd.append('pieces[]', f));
          await contesterAmende(fd);
          fermer();
          filtre = 'contestee';
          selection = { kind: 'amende', id: amende.id };
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’enregistrer la contestation.';
        }
      },
    }, [
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Motif' }), chips]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Explication' }), inpExp]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Envoyée le' }), inpDate]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Référence de la contestation' }), inpRef]),
      ]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Pièces envoyées (facultatif)' }), inpPieces]),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('a', { className: 'pf-link', href: amende.regles?.urlDesignation || 'https://www.antai.gouv.fr', target: '_blank', rel: 'noopener noreferrer', textContent: `Ouvrir ${amende.regles?.libelleSiteDesignation || 'antai.gouv.fr'}` }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Enregistrer la contestation' }),
      ]),
    ]);
    const { fermer } = ouvrirFeuille('Contester l’amende', `${amende.infraction} · avis n° ${amende.numeroAvis}`, form, null);
  }

  // ------------------------------------------------------------------ Feuilles Sinistres (déclarer assureur, étape, clore A11)
  function ouvrirFeuilleDeclarerAssureur(sinistre, assureur) {
    const fb = el('div', { className: 'pf-feedback' });
    const inpDate = el('input', { className: 'pf-input', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpDossier = el('input', { className: 'pf-input', type: 'text', placeholder: 'AX-2611-0042' });
    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        try {
          await declarerSinistreAssureur({ id: sinistre.id, date_declaration: inpDate.value, numero_dossier: inpDossier.value.trim() || null });
          fermer();
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’enregistrer.';
        }
      },
    }, [
      assureur?.nom ? el('p', { className: 'pf-sa-small', textContent: `Assureur : ${assureur.nom}${assureur.contrat ? ` · contrat ${assureur.contrat}` : ''}` }) : null,
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date de déclaration' }), inpDate]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'N° de dossier (facultatif)' }), inpDossier]),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'C’est déclaré' }),
      ]),
    ]);
    const { fermer } = ouvrirFeuille('Déclaré à l’assureur', sinistre.titre, form, null);
  }

  function ouvrirFeuilleAjouterEtape(sinistre) {
    const fb = el('div', { className: 'pf-feedback' });
    const inpLib = el('input', { className: 'pf-input', type: 'text', required: true, placeholder: 'Expertise, Réparation…' });
    const inpDate = el('input', { className: 'pf-input', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpNote = el('input', { className: 'pf-input', type: 'text', placeholder: 'Expert M. Leroy, garage…' });
    const inpPieces = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', multiple: true });

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        try {
          const fd = new FormData();
          fd.append('sinistre_id', sinistre.id);
          fd.append('libelle', inpLib.value.trim());
          fd.append('date_etape', inpDate.value);
          if (inpNote.value.trim()) fd.append('note', inpNote.value.trim());
          Array.from(inpPieces.files || []).slice(0, 5).forEach((f) => fd.append('pieces[]', f));
          await addEtapeSinistre(fd);
          fermer();
          chargerDetail('sinistre', sinistre.id);
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’ajouter l’étape.';
        }
      },
    }, [
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Étape' }), inpLib]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date' }), inpDate]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Note (facultatif)' }), inpNote]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Pièces (facultatif)' }), inpPieces]),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Ajouter' }),
      ]),
    ]);
    const { fermer } = ouvrirFeuille('Ajouter une étape', sinistre.titre, form, null);
  }

  function ouvrirFeuilleCloreSinistre(sinistre) {
    let ajouterCouts = true;
    const fb = el('div', { className: 'pf-feedback' });
    const inpCout = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: sinistre.devisCentimes != null ? String(sinistre.devisCentimes / 100) : '0' });
    const inpRemb = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: '0' });
    const inpFran = el('input', { className: 'pf-input', type: 'number', step: '0.01', min: '0', value: sinistre.franchiseCentimes != null ? String(sinistre.franchiseCentimes / 100) : '' });
    const inpDate = el('input', { className: 'pf-input', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpPieces = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', multiple: true });

    const bRep = el('b', { textContent: '0 €' });
    const bAss = el('b', { textContent: '− 0 €' });
    const bReste = el('b', { textContent: '0 €' });
    const lblAjout = el('b', { textContent: `Ajouter 0 € aux coûts du ${sinistre.vehicule.marque} ${sinistre.vehicule.modele}` });

    const majCalcul = () => {
      const c = Math.round(Number(inpCout.value || 0) * 100);
      const r = Math.round(Number(inpRemb.value || 0) * 100);
      const reste = Math.max(0, c - r);
      bRep.textContent = formatEuros(c);
      bAss.textContent = `− ${formatEuros(r)}`;
      bReste.textContent = formatEuros(reste);
      lblAjout.textContent = `Ajouter ${formatEuros(reste)} aux coûts du ${sinistre.vehicule.marque} ${sinistre.vehicule.modele}`;
    };
    inpCout.addEventListener('input', majCalcul);
    inpRemb.addEventListener('input', majCalcul);
    majCalcul();

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        try {
          const fd = new FormData();
          fd.append('id', sinistre.id);
          fd.append('cout_reparations_centimes', String(Math.round(Number(inpCout.value || 0) * 100)));
          fd.append('remboursement_centimes', String(Math.round(Number(inpRemb.value || 0) * 100)));
          if (inpFran.value !== '') fd.append('franchise_centimes', String(Math.round(Number(inpFran.value) * 100)));
          fd.append('cloture_le', inpDate.value);
          fd.append('ajouter_couts', ajouterCouts ? '1' : '0');
          Array.from(inpPieces.files || []).slice(0, 5).forEach((f) => fd.append('pieces[]', f));
          await cloreSinistre(fd);
          fermer();
          filtre = 'sinistres_clos';
          selection = { kind: 'sinistre', id: sinistre.id };
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible de clore le sinistre.';
        }
      },
    }, [
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Coût total des réparations (€)' }), inpCout]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Remboursé par l’assureur (€)' }), inpRemb]),
      ]),
      el('div', { className: 'pf-f2' }, [
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Franchise payée (€)' }), inpFran]),
        el('div', { className: 'pf-field' }, [el('label', { textContent: 'Date de clôture' }), inpDate]),
      ]),
      el('div', { className: 'pf-sa-sum' }, [
        el('div', {}, [el('small', { textContent: 'Réparations' }), bRep]),
        el('div', {}, [el('small', { textContent: 'Assureur' }), bAss]),
        el('div', { className: 'is-total' }, [el('small', { textContent: 'Reste à charge' }), bReste]),
      ]),
      el('div', { className: 'pf-field' }, [el('label', { textContent: 'Factures et courrier de l’assureur (facultatif)' }), inpPieces]),
      el('div', { className: 'pf-rg-card' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [lblAjout, el('span', { textContent: 'Catégorie « Sinistres »' })]),
          interrupteur(true, (v) => { ajouterCouts = v; }, 'Ajouter aux coûts'),
        ]),
      ]),
      fb,
      el('div', { className: 'pf-sheet-foot' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
        el('span', { className: 'pf-spacer' }),
        el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: 'Clore le sinistre' }),
      ]),
    ]);
    const { fermer } = ouvrirFeuille('Clore le sinistre', `${sinistre.titre} · ${sinistre.vehicule.marque} ${sinistre.vehicule.modele}`, form, null);
  }

  chargerCaches().then(charger);
}
