// Écran 367 : Corbeille des entreprises supprimées.

import { apiAdmin } from '../api.js';
import { avatar, clear, dateCourteFr, el, occuper, pastille, toast } from '../ui.js';
import { ouvrirEffacerDefinitivement } from './entreprise-modales.js';

export function renderCorbeille(container, { signal, onCountChange }) {
  const card = el('div', { class: 'ad-card' });

  const charger = async () => {
    try {
      const data = await apiAdmin('admin.corbeille.lister', {}, { signal });
      if (signal.aborted) return;
      const items = data.items || [];
      onCountChange?.(items.length);

      if (items.length === 0) {
        clear(card, el('div', { class: 'ad-table-empty' }, 'La corbeille est vide'));
        return;
      }

      const rows = items.map((item) => el(
        'tr',
        {},
        el('th', { scope: 'row' }, el('div', { class: 'ad-entity' }, avatar(item.nom), el('span', { class: 'ad-entity-name' }, item.nom))),
        el('td', {}, `${item.nbVehicules} véhicule${item.nbVehicules > 1 ? 's' : ''}, ${item.nbComptes} compte${item.nbComptes > 1 ? 's' : ''}`),
        el('td', { class: 'ad-nowrap' }, dateCourteFr(item.supprimeeLe)),
        el('td', {}, pastille(dateCourteFr(item.effaceeLe), 'red')),
        el(
          'td',
          { class: 'ad-right' },
          el(
            'div',
            { class: 'ad-row ad-nowrap' },
            el('button', {
              type: 'button',
              class: 'ad-btn-link',
              onClick: (e) => occuper(e.currentTarget, async () => {
                try {
                  await apiAdmin('admin.corbeille.restaurer', { id: item.id });
                  toast('Entreprise restaurée');
                  charger();
                } catch (err) { toast(err.message, 'error'); }
              }),
            }, 'Restaurer'),
            el('button', {
              type: 'button',
              class: 'ad-btn-link ad-btn-link-danger',
              onClick: () => ouvrirEffacerDefinitivement(item, { onDone: charger }),
            }, 'Effacer')
          )
        )
      ));

      clear(
        card,
        el(
          'div',
          { class: 'ad-table-wrap' },
          el(
            'table',
            { class: 'ad-table' },
            el(
              'thead',
              {},
              el(
                'tr',
                {},
                el('th', { scope: 'col' }, 'Entreprise'),
                el('th', { scope: 'col' }, 'Contenu'),
                el('th', { scope: 'col' }, 'Supprimée le'),
                el('th', { scope: 'col' }, 'Effacée le'),
                el('th', { scope: 'col', class: 'ad-right' }, 'Action')
              )
            ),
            el('tbody', {}, rows)
          )
        )
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(card, el('div', { class: 'ad-table-empty' }, err.message));
    }
  };

  clear(
    container,
    el('div', { class: 'ad-page-head' }, el('h1', { class: 'ad-h1' }, 'Corbeille')),
    el('p', { class: 'ad-muted' }, 'Une entreprise supprimée reste ici 30 jours, puis ses données et ses fichiers sont effacés pour toujours.'),
    card
  );
  charger();
}
