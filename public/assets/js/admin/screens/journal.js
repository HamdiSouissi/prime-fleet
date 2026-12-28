// Écran 366 : Journal des actions (lecture seule, filtres serveur, export CSV).

import { apiAdmin, downloadCsv } from '../api.js';
import { clear, dateHeureFr, el, icon, pagination, toast } from '../ui.js';

function libelleAction(code) {
  const map = {
    connexion_reussie: 'Connexion',
    connexion_refusee: 'Connexion refusée',
    code_refuse: 'Code refusé',
    deconnexion: 'Déconnexion',
    entreprise_creee: 'Entreprise créée',
    entreprise_modifiee: 'Entreprise modifiée',
    entreprise_gelee: 'Entreprise gelée',
    entreprise_reactivee: 'Entreprise réactivée',
    entreprise_supprimee: 'Entreprise supprimée',
    entreprise_restauree: 'Entreprise restaurée',
    entreprise_effacee: 'Entreprise effacée',
    essai_prolonge: 'Essai prolongé',
    virement_enregistre: 'Virement enregistré',
    virement_modifie: 'Virement modifié',
    forfait_retire: 'Forfait retiré',
    virement_relance: 'Relance de virement envoyée',
    compte_cree: 'Compte ajouté',
    compte_modifie: 'Compte modifié',
    compte_desactive: 'Compte désactivé',
    compte_reactive: 'Compte réactivé',
    compte_supprime: 'Compte supprimé',
    lien_mdp_envoye: 'Lien de mot de passe envoyé',
    consultation_debut: 'Espace consulté (début)',
    consultation_fin: 'Espace consulté',
    admin_cree: 'Compte super admin créé',
    admin_reinitialise: 'Accès super admin réinitialisé',
  };
  return map[code] || code;
}

export function renderJournal(container, { signal }) {
  const filtres = { recherche: '', action: '', periode: 'annee', page: 1 };
  let timer = null;
  let reqCtrl = null;

  const bornesPeriode = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    if (filtres.periode === 'mois') {
      const dernier = new Date(y, now.getMonth() + 1, 0).getDate();
      return { debut: `${y}-${m}-01`, fin: `${y}-${m}-${String(dernier).padStart(2, '0')}` };
    }
    if (filtres.periode === 'annee') {
      return { debut: `${y}-01-01`, fin: `${y}-12-31` };
    }
    return { debut: '', fin: '' };
  };

  const searchInput = el('input', { type: 'search', class: 'ad-input', placeholder: 'Entreprise ou compte', 'aria-label': 'Rechercher dans le journal' });
  const actionSel = el(
    'select',
    { class: 'ad-select', 'aria-label': 'Filtrer par action' },
    el('option', { value: '' }, 'Toutes les actions'),
    el('option', { value: 'entreprise' }, 'Entreprises'),
    el('option', { value: 'virement' }, 'Virements'),
    el('option', { value: 'compte' }, 'Comptes'),
    el('option', { value: 'consultation' }, 'Visites'),
    el('option', { value: 'connexion' }, 'Connexions')
  );
  const periodeSel = el(
    'select',
    { class: 'ad-select', 'aria-label': 'Filtrer par période' },
    el('option', { value: 'annee' }, `Année ${new Date().getFullYear()}`),
    el('option', { value: 'mois' }, 'Ce mois'),
    el('option', { value: 'tout' }, 'Tout l’historique')
  );

  const card = el('div', { class: 'ad-card' });
  const foot = el('div', { class: 'ad-muted' }, '');

  const charger = async () => {
    if (reqCtrl) reqCtrl.abort();
    reqCtrl = new AbortController();
    const { debut, fin } = bornesPeriode();
    try {
      const data = await apiAdmin(
        'admin.journal.lister',
        { recherche: filtres.recherche, action: filtres.action, debut, fin, page: filtres.page, parPage: 20 },
        { signal: reqCtrl.signal }
      );
      if (signal.aborted) return;

      const lignes = data.lignes || [];
      if (lignes.length === 0) {
        clear(card, el('div', { class: 'ad-table-empty' }, 'Aucun résultat'));
        foot.textContent = '0 action. Aucune ligne ne peut être modifiée ni effacée.';
        return;
      }

      clear(
        card,
        el(
          'div',
          { class: 'ad-table-wrap' },
          el(
            'table',
            { class: 'ad-table' },
            el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Date'), el('th', { scope: 'col' }, 'Action'), el('th', { scope: 'col' }, 'Entreprise'), el('th', { scope: 'col' }, 'Détail'), el('th', { scope: 'col', class: 'ad-right' }, 'Adresse IP'))),
            el(
              'tbody',
              {},
              lignes.map((l) => el(
                'tr',
                {},
                el('td', { class: 'ad-nowrap' }, dateHeureFr(l.creeLe)),
                el('th', { scope: 'row' }, libelleAction(l.action)),
                el('td', {}, l.entrepriseNom || '—'),
                el('td', { class: 'ad-muted' }, l.detail || '—'),
                el('td', { class: 'ad-right ad-muted ad-nowrap' }, l.ip || '—')
              ))
            )
          )
        ),
        pagination({ page: data.page, parPage: data.parPage, total: data.total, onPage: (p) => { filtres.page = p; charger(); } })
      );
      foot.textContent = `${data.total} action${data.total > 1 ? 's' : ''}. Aucune ligne ne peut être modifiée ni effacée.`;
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(card, el('div', { class: 'ad-table-empty' }, err.message));
    }
  };

  searchInput.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { filtres.recherche = searchInput.value.trim(); filtres.page = 1; charger(); }, 250);
  });
  actionSel.addEventListener('change', () => { filtres.action = actionSel.value; filtres.page = 1; charger(); });
  periodeSel.addEventListener('change', () => { filtres.periode = periodeSel.value; filtres.page = 1; charger(); });

  const head = el(
    'div',
    { class: 'ad-page-head' },
    el('h1', { class: 'ad-h1' }, 'Journal'),
    el('button', {
      type: 'button',
      class: 'ad-btn',
      onClick: () => {
        const { debut, fin } = bornesPeriode();
        downloadCsv('admin.journal.exporter', { recherche: filtres.recherche, action: filtres.action, debut, fin }, 'journal-admin-prime-fleet.csv').catch((err) => toast(err.message, 'error'));
      },
    }, icon('download', 16), 'Exporter')
  );

  const toolbar = el('div', { class: 'ad-row' }, el('div', { class: 'ad-search' }, icon('search', 16), searchInput), actionSel, periodeSel);

  clear(container, head, toolbar, card, foot);
  charger();
}
