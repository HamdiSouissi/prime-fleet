// Écrans 342, 345, 346, 347 : Fiche entreprise et onglets (Aperçu, Forfait, Comptes, Historique).

import { apiAdmin } from '../api.js';
import { go } from '../router.js';
import { avatar, clear, connexionFr, dateFr, dateHeureFr, el, euros, moisAnneeFr, occuper, pagination, pastille, siretFr, toast } from '../ui.js';
import { ouvrirGelerEntreprise, ouvrirModifierEntreprise, ouvrirProlongerEssai, ouvrirSupprimerEntreprise } from './entreprise-modales.js';

export function renderEntrepriseFiche(container, { id, onglet = 'apercu', signal, hooks = {}, onRefreshCounts }) {
  const contenu = el('div', {});
  let fiche = null;

  const charger = async () => {
    try {
      fiche = await apiAdmin('admin.entreprises.fiche', { id }, { signal });
      if (signal.aborted) return;
      peindre();
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(
        container,
        el('a', { href: '#/entreprises', class: 'ad-back' }, '← Retour aux entreprises'),
        el('div', { class: 'ad-alert ad-alert-danger' }, el('div', { class: 'ad-alert-body' }, err.message))
      );
    }
  };

  const peindre = () => {
    const estGelee = fiche.etat.code === 'gelee';
    const actionBtn = estGelee
      ? el('button', {
        type: 'button',
        class: 'ad-btn ad-btn-primary',
        onClick: (e) => occuper(e.currentTarget, async () => {
          try {
            await apiAdmin('admin.entreprises.reactiver', { id: fiche.id });
            toast('Entreprise réactivée');
            charger();
          } catch (err) { toast(err.message, 'error'); }
        }),
      }, 'Réactiver')
      : el('button', {
        type: 'button',
        class: 'ad-btn ad-btn-primary',
        onClick: () => hooks.ouvrirVoirEnTantQue?.(fiche),
      }, 'Voir en tant que');

    const head = el(
      'div',
      { class: 'ad-fiche-tete' },
      el('div', { class: 'ad-muted' }, el('a', { href: '#/entreprises' }, 'Entreprises'), ` / ${fiche.nom}`),
      el(
        'div',
        { class: 'ad-page-head' },
        el('h1', { class: 'ad-h1' }, avatar(fiche.nom), fiche.nom, pastille(fiche.etat.libelle, fiche.etat.couleur)),
        el(
          'div',
          { class: 'ad-page-actions' },
          el('button', { type: 'button', class: 'ad-btn', onClick: () => ouvrirModifierEntreprise(fiche, { onSaved: charger }) }, 'Modifier'),
          actionBtn
        )
      )
    );

    const tabs = el(
      'nav',
      { class: 'ad-tabs', 'aria-label': 'Onglets de l’entreprise' },
      [
        ['apercu', 'Aperçu'],
        ['forfait', 'Forfait et virements'],
        ['comptes', 'Comptes'],
        ['historique', 'Historique'],
      ].map(([key, label]) => el(
        'a',
        {
          href: `#/entreprises/${encodeURIComponent(fiche.id)}/${key}`,
          class: 'ad-tab',
          'aria-current': onglet === key ? 'page' : null,
        },
        label
      ))
    );

    clear(container, head, tabs, contenu);

    if (onglet === 'forfait' && hooks.renderForfaitTab) {
      hooks.renderForfaitTab(contenu, fiche, { onChanged: charger, signal });
    } else if (onglet === 'comptes' && hooks.renderComptesTab) {
      hooks.renderComptesTab(contenu, fiche, { onChanged: charger, signal });
    } else if (onglet === 'historique') {
      renderHistoriqueTab(contenu, fiche.id, signal);
    } else {
      renderApercuTab(contenu, fiche, { charger, onRefreshCounts, hooks });
    }
  };

  charger();
}

function renderApercuTab(container, fiche, { charger, onRefreshCounts, hooks }) {
  const abo = fiche.abonnement || {};
  const estGelee = fiche.etat.code === 'gelee';
  const estImpayee = fiche.etat.code === 'impayee';
  const estEssai = fiche.etat.code === 'essai';

  const bandeaux = [];
  if (estGelee) {
    bandeaux.push(el(
      'div',
      { class: 'ad-alert ad-alert-neutral' },
      el('div', { class: 'ad-alert-body' }, `Gelée le ${dateHeureFr(fiche.geleeLe)}${fiche.gelMotif ? `, ${fiche.gelMotif}` : ''}. ${fiche.nbComptes > 1 ? `Les ${fiche.nbComptes} comptes ne peuvent` : 'Le compte ne peut'} plus se connecter et les rappels sont arrêtés.`)
    ));
  } else if (estImpayee) {
    bandeaux.push(el(
      'div',
      { class: 'ad-alert ad-alert-warning' },
      el('div', { class: 'ad-alert-body' }, `Le paiement a été refusé ou est échu${abo.impayeDepuis ? ` depuis le ${dateFr(abo.impayeDepuis)}` : ''}. Sans paiement, l’espace passe en lecture seule le ${dateFr(abo.graceJusquau)}.`)
    ));
  }

  const ratio = abo.maxVehicules > 0 ? Math.min(100, Math.round((fiche.nbVehicules / abo.maxVehicules) * 100)) : 0;
  const fill = el('div', { class: `ad-meter-fill${ratio > 90 ? ' ad-meter-fill-warn' : ''}` });
  fill.style.setProperty('width', `${ratio}%`);

  const forfaitNom = estEssai
    ? 'Essai'
    : (abo.forfait === 'sur_mesure' ? `Sur mesure, ${abo.maxVehicules} véhicules` : (abo.maxVehicules ? `${abo.maxVehicules} véhicules` : 'Aucun'));
  const prixTxt = abo.prixHtCentimes != null
    ? `${euros(abo.prixHtCentimes)} HT ${abo.periodicite === 'annuel' ? 'par an' : 'par mois'}`
    : (estEssai ? 'Gratuit' : '—');
  const paiementTxt = abo.paiement === 'virement'
    ? `Virement, ${abo.periodicite === 'annuel' ? 'à l’année' : 'au mois'}`
    : (abo.paiement === 'stripe' ? `Carte, ${abo.periodicite === 'annuel' ? 'par an' : 'par mois'}` : 'Aucun paiement');
  const finTxt = estEssai
    ? dateFr(abo.essaiJusquau)
    : (estImpayee ? dateFr(abo.graceJusquau) : dateFr(abo.periodePayeeFin));
  const finLabel = estEssai ? 'Fin de l’essai' : (estImpayee ? 'Lecture seule' : 'Fin de période');

  const lienForfait = abo.paiement === 'stripe'
    ? el('button', { type: 'button', class: 'ad-btn-link', onClick: () => hooks.ouvrirEnregistrerVirement?.(fiche, { onDone: charger }) }, 'Passer au virement')
    : el('button', { type: 'button', class: 'ad-btn-link', onClick: () => hooks.ouvrirEnregistrerVirement?.(fiche, { onDone: charger }) }, 'Enregistrer un virement');

  const carteForfait = el(
    'section',
    { class: 'ad-card' },
    el('div', { class: 'ad-card-head' }, el('h2', {}, 'Forfait'), lienForfait),
    el(
      'div',
      { class: 'ad-card-body ad-form-stack' },
      el('div', {}, el('div', { class: 'ad-between' }, el('span', { class: 'ad-muted' }, 'Véhicules utilisés'), el('b', {}, `${fiche.nbVehicules} sur ${abo.maxVehicules || 0}`)), el('div', { class: 'ad-meter-track' }, fill)),
      el(
        'dl',
        { class: 'ad-dl' },
        el('div', {}, el('dt', {}, 'Forfait'), el('dd', {}, forfaitNom)),
        el('div', {}, el('dt', {}, 'Prix'), el('dd', {}, prixTxt)),
        el('div', {}, el('dt', {}, 'Paiement'), el('dd', {}, paiementTxt)),
        el('div', {}, el('dt', {}, finLabel), el('dd', {}, finTxt))
      ),
      !fiche.dejaPaye ? el('button', { type: 'button', class: 'ad-btn ad-btn-sm', onClick: () => ouvrirProlongerEssai(fiche, { onDone: charger }) }, 'Prolonger l’essai') : null
    )
  );

  const g = fiche.gestionnaire;
  const carteCoords = el(
    'section',
    { class: 'ad-card' },
    el('div', { class: 'ad-card-head' }, el('h2', {}, 'Coordonnées')),
    el(
      'div',
      { class: 'ad-card-body' },
      el(
        'dl',
        { class: 'ad-dl' },
        el('div', {}, el('dt', {}, 'Gestionnaire'), el('dd', {}, g?.nomComplet || '—')),
        el('div', {}, el('dt', {}, 'E-mail'), el('dd', {}, g?.email ? el('a', { href: `mailto:${g.email}` }, g.email) : '—')),
        el('div', {}, el('dt', {}, 'Téléphone'), el('dd', {}, g?.telephone || '—')),
        el('div', {}, el('dt', {}, 'SIRET'), el('dd', {}, siretFr(fiche.siret) || '—')),
        el('div', {}, el('dt', {}, 'Client depuis'), el('dd', {}, moisAnneeFr(fiche.creeLe))),
        el('div', {}, el('dt', {}, 'Dernière connexion'), el('dd', {}, connexionFr(fiche.derniereConnexion)))
      )
    )
  );

  const ligneGel = estGelee
    ? el(
      'div',
      { class: 'ad-between' },
      el('div', {}, el('div', { class: 'ad-strong' }, 'Réactiver'), el('div', { class: 'ad-muted' }, fiche.nbComptes > 1 ? `Les ${fiche.nbComptes} comptes pourront se reconnecter.` : 'Le compte pourra se reconnecter.')),
      el('button', {
        type: 'button',
        class: 'ad-btn',
        onClick: (e) => occuper(e.currentTarget, async () => {
          try {
            await apiAdmin('admin.entreprises.reactiver', { id: fiche.id });
            toast('Entreprise réactivée');
            charger();
          } catch (err) { toast(err.message, 'error'); }
        }),
      }, 'Réactiver')
    )
    : el(
      'div',
      { class: 'ad-between' },
      el('div', {}, el('div', { class: 'ad-strong' }, 'Geler'), el('div', { class: 'ad-muted' }, `${fiche.nbComptes > 1 ? `Bloque la connexion des ${fiche.nbComptes} comptes` : 'Bloque la connexion du compte'} et garde les données.`)),
      el('button', { type: 'button', class: 'ad-btn', onClick: () => ouvrirGelerEntreprise(fiche, { onDone: charger }) }, 'Geler')
    );

  const carteGestion = el(
    'section',
    { class: 'ad-card' },
    el('div', { class: 'ad-card-head' }, el('h2', {}, 'Gérer l’entreprise')),
    el(
      'div',
      { class: 'ad-card-body ad-form-stack' },
      ligneGel,
      el('div', { class: 'ad-menu-sep' }),
      el(
        'div',
        { class: 'ad-between' },
        el('div', {}, el('div', { class: 'ad-strong' }, 'Supprimer'), el('div', { class: 'ad-muted' }, 'Reste 30 jours dans la corbeille, puis tout est effacé.')),
        el('button', {
          type: 'button',
          class: 'ad-btn ad-btn-danger-outline',
          onClick: () => ouvrirSupprimerEntreprise(fiche, {
            onDone: () => {
              onRefreshCounts?.();
              go('/entreprises');
            },
          }),
        }, 'Supprimer')
      )
    )
  );

  clear(container, el('div', { class: 'ad-stack' }, bandeaux, el('div', { class: 'ad-two-col' }, carteForfait, carteCoords), carteGestion));
}

function renderHistoriqueTab(container, entrepriseId, signal) {
  let page = 1;
  const box = el('div', { class: 'ad-card' });
  clear(container, box);

  const charger = async () => {
    try {
      const data = await apiAdmin('admin.entreprises.historique', { id: entrepriseId, page, parPage: 20 }, { signal });
      if (signal.aborted) return;
      if (!data.items || data.items.length === 0) {
        clear(box, el('div', { class: 'ad-table-empty' }, 'Aucun événement enregistré'));
        return;
      }
      const rows = data.items.map((ev) => el(
        'tr',
        {},
        el('th', { scope: 'row' }, ev.action),
        el('td', {}, ev.detail || '—'),
        el('td', {}, ev.par),
        el('td', { class: 'ad-nowrap' }, dateHeureFr(ev.date))
      ));
      clear(
        box,
        el(
          'div',
          { class: 'ad-table-wrap' },
          el(
            'table',
            { class: 'ad-table' },
            el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Action'), el('th', { scope: 'col' }, 'Détail'), el('th', { scope: 'col' }, 'Par'), el('th', { scope: 'col' }, 'Date'))),
            el('tbody', {}, rows)
          )
        ),
        pagination({ page: data.page, parPage: data.parPage, total: data.total, onPage: (p) => { page = p; charger(); } })
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(box, el('div', { class: 'ad-table-empty' }, err.message));
    }
  };
  charger();
}
