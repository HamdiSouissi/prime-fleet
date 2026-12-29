// Écran 341 : Liste des entreprises.

import { apiAdmin } from '../api.js';
import { go } from '../router.js';
import { avatar, clear, dateCourteFr, el, icon, pagination, pastille } from '../ui.js';
import { ouvrirAjouterEntreprise } from './entreprise-modales.js';

function labelForfait(item) {
  if (item.statutAbo === 'essai') return 'Essai';
  if (item.forfait === 'sur_mesure') return `Sur mesure, ${item.maxVehicules}`;
  if (item.maxVehicules > 0) return `${item.maxVehicules} véhicules`;
  return 'Aucun forfait';
}

function labelPaiement(item) {
  if (item.paiement === 'virement') return 'Virement';
  if (item.paiement === 'stripe') return 'Carte';
  return 'Aucun paiement';
}

export function renderEntreprises(container, { signal, onCountChange }) {
  const filtres = { etat: 'toutes', recherche: '', paiement: 'tous', page: 1 };
  let searchTimer = null;
  let reqCtrl = null;

  const chipsWrap = el('div', { class: 'pfa-chips', role: 'group', 'aria-label': 'Filtrer par état' });
  const searchInput = el('input', { type: 'search', class: 'pfa-input', placeholder: 'Nom, SIRET ou e-mail', 'aria-label': 'Rechercher une entreprise' });
  const paiementSelect = el(
    'select',
    { class: 'pfa-select', 'aria-label': 'Mode de paiement' },
    el('option', { value: 'tous' }, 'Tous les paiements'),
    el('option', { value: 'virement' }, 'Virement'),
    el('option', { value: 'stripe' }, 'Carte'),
    el('option', { value: 'aucun' }, 'Aucun paiement')
  );
  const tableWrap = el('div', { class: 'pfa-card' });
  const totalLabel = el('div', { class: 'pfa-muted' }, '');

  const charger = async () => {
    if (reqCtrl) reqCtrl.abort();
    reqCtrl = new AbortController();
    const monCtrl = reqCtrl;
    try {
      const data = await apiAdmin(
        'admin.entreprises.lister',
        { etat: filtres.etat, recherche: filtres.recherche, paiement: filtres.paiement, page: filtres.page, parPage: 20 },
        { signal: monCtrl.signal }
      );
      if (signal.aborted || monCtrl.signal.aborted) return;

      onCountChange?.(data.compteurs?.toutes ?? data.total);

      // Boutons filtres avec compteurs.
      const defs = [
        ['toutes', 'Toutes', data.compteurs?.toutes ?? 0],
        ['actives', 'Actives', data.compteurs?.actives ?? 0],
        ['essai', 'En essai', data.compteurs?.essai ?? 0],
        ['impayees', 'Impayées', data.compteurs?.impayees ?? 0],
        ['gelees', 'Gelées', data.compteurs?.gelees ?? 0],
      ];
      clear(
        chipsWrap,
        defs.map(([val, label, count]) => el(
          'button',
          {
            type: 'button',
            class: 'pfa-chip',
            'aria-pressed': String(filtres.etat === val),
            onClick: () => {
              filtres.etat = val;
              filtres.page = 1;
              charger();
            },
          },
          label,
          el('span', { class: 'pfa-chip-count' }, String(count))
        ))
      );

      if (!data.items || data.items.length === 0) {
        const msg = filtres.recherche || filtres.etat !== 'toutes' || filtres.paiement !== 'tous' ? 'Aucun résultat' : 'Aucune entreprise';
        clear(tableWrap, el('div', { class: 'pfa-table-empty' }, msg));
        totalLabel.textContent = '0 entreprise';
        return;
      }

      const rows = data.items.map((item) => {
        const ratio = item.maxVehicules > 0 ? Math.min(100, Math.round((item.vehiculesActifs / item.maxVehicules) * 100)) : 0;
        const fill = el('div', { class: `pfa-meter-fill${ratio > 90 ? ' pfa-meter-fill-warn' : ''}` });
        fill.style.setProperty('width', `${ratio}%`);

        const finTxt = item.etat.code === 'impayee' && item.finPeriode
          ? `Pause le ${dateCourteFr(item.finPeriode).replace(/ \d{4}$/, '')}`
          : (item.finPeriode ? dateCourteFr(item.finPeriode) : '—');

        return el(
          'tr',
          {},
          el(
            'th',
            { scope: 'row' },
            el(
              'div',
              { class: 'pfa-entity' },
              avatar(item.nom),
              el(
                'div',
                { class: 'pfa-entity-text' },
                el('span', { class: 'pfa-entity-name' }, item.nom),
                el('span', { class: 'pfa-entity-sub' }, item.gestionnaire || '—')
              )
            )
          ),
          el('td', {}, el('div', { class: 'pfa-strong' }, labelForfait(item)), el('div', { class: 'pfa-entity-sub' }, labelPaiement(item))),
          el(
            'td',
            {},
            el(
              'div',
              { class: 'pfa-row pfa-nowrap' },
              el('div', { class: 'pfa-meter' }, el('div', { class: 'pfa-meter-track' }, fill)),
              el('span', {}, `${item.vehiculesActifs} sur ${item.maxVehicules || 0}`)
            )
          ),
          el('td', { class: 'pfa-right' }, String(item.comptes)),
          el('td', { class: 'pfa-nowrap' }, finTxt),
          el('td', {}, pastille(item.etat.libelle, item.etat.couleur)),
          el('td', { class: 'pfa-right' }, el('a', { href: `#/entreprises/${encodeURIComponent(item.id)}`, class: 'pfa-strong' }, 'Ouvrir'))
        );
      });

      const table = el(
        'div',
        { class: 'pfa-table-wrap' },
        el(
          'table',
          { class: 'pfa-table' },
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              el('th', { scope: 'col' }, 'Entreprise'),
              el('th', { scope: 'col' }, 'Forfait'),
              el('th', { scope: 'col' }, 'Véhicules'),
              el('th', { scope: 'col', class: 'pfa-right' }, 'Comptes'),
              el('th', { scope: 'col' }, 'Fin de période'),
              el('th', { scope: 'col' }, 'État'),
              el('th', { scope: 'col', class: 'pfa-right' }, 'Action')
            )
          ),
          el('tbody', {}, rows)
        )
      );

      clear(
        tableWrap,
        table,
        pagination({
          page: data.page,
          parPage: data.parPage,
          total: data.total,
          onPage: (p) => { filtres.page = p; charger(); },
        })
      );
      totalLabel.textContent = `${data.total} entreprise${data.total > 1 ? 's' : ''}`;
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(tableWrap, el('div', { class: 'pfa-table-empty' }, err.message));
    }
  };

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      filtres.recherche = searchInput.value.trim();
      filtres.page = 1;
      charger();
    }, 250);
  });

  paiementSelect.addEventListener('change', () => {
    filtres.paiement = paiementSelect.value;
    filtres.page = 1;
    charger();
  });

  const addBtn = el(
    'button',
    {
      type: 'button',
      class: 'pfa-btn pfa-btn-primary',
      onClick: () => ouvrirAjouterEntreprise({
        onCreated: (res) => {
          if (res.mode === 'virement') go(`/entreprises/${res.id}/forfait`);
          else go(`/entreprises/${res.id}`);
        },
      }),
    },
    icon('plus', 16),
    'Ajouter une entreprise'
  );

  const head = el('div', { class: 'pfa-page-head' }, el('h1', { class: 'pfa-h1' }, 'Entreprises'), addBtn);
  const toolbar = el(
    'div',
    { class: 'pfa-toolbar' },
    chipsWrap,
    el(
      'div',
      { class: 'pfa-toolbar-right' },
      el('div', { class: 'pfa-search' }, searchInput),
      paiementSelect
    )
  );

  clear(container, head, toolbar, tableWrap, totalLabel);
  charger();
}
