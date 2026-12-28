// Écran 340 : Tableau de bord super admin.

import { apiAdmin } from '../api.js';
import { go } from '../router.js';
import { avatar, clear, el, euros, heureOuJourFr, icon, pastille, svgEl } from '../ui.js';
import { ouvrirAjouterEntreprise, ouvrirProlongerEssai } from './entreprise-modales.js';
import { ouvrirEnregistrerVirement } from './virements.js';

const MOIS_COURTS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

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
    virement_relance: 'Relance envoyée',
    compte_cree: 'Compte ajouté',
    compte_modifie: 'Compte modifié',
    compte_desactive: 'Compte désactivé',
    compte_reactive: 'Compte réactivé',
    compte_supprime: 'Compte supprimé',
    lien_mdp_envoye: 'Lien de mot de passe envoyé',
    consultation_debut: 'Espace consulté (début)',
    consultation_fin: 'Espace consulté',
  };
  return map[code] || code;
}

function construireCourbe(series) {
  if (!series || series.length === 0) {
    return el('div', { class: 'ad-table-empty' }, 'Aucune mesure mensuelle encore enregistrée');
  }

  const maxVal = Math.max(100, ...series.map((p) => p.revenuHtCentimes));
  const width = 600;
  const height = 160;
  const topPad = 40;
  const bottomY = height;
  const n = series.length;

  const coords = series.map((p, i) => {
    const x = n === 1 ? width / 2 : (i + 0.5) * (width / n);
    const y = bottomY - ((p.revenuHtCentimes / maxVal) * (height - topPad - 20)) - 12;
    return { x, y, ...p };
  });

  const labelDebut = MOIS_COURTS[Number(series[0].mois.slice(5, 7)) - 1] || series[0].mois;
  const labelFin = MOIS_COURTS[Number(series[n - 1].mois.slice(5, 7)) - 1] || series[n - 1].mois;
  const ariaLabel = n === 1
    ? `Revenu mensuel HT de ${labelDebut} : ${euros(series[0].revenuHtCentimes)}`
    : `Revenu mensuel HT de ${labelDebut} à ${labelFin}, de ${euros(series[0].revenuHtCentimes)} à ${euros(series[n - 1].revenuHtCentimes)}`;

  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'xMidYMid meet', class: 'ad-chart-svg', 'aria-hidden': 'true' });

  if (n > 1) {
    const dLine = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const dArea = `M${coords[0].x.toFixed(1)} ${bottomY} ${coords.map((c) => `L${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')} L${coords[n - 1].x.toFixed(1)} ${bottomY} Z`;
    svg.appendChild(svgEl('path', { d: dArea, fill: '#EDF2FE' }));
    svg.appendChild(svgEl('path', { d: dLine, fill: 'none', stroke: '#2457E6', 'stroke-width': '2.5', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  }

  coords.forEach((c, i) => {
    const estDernier = i === n - 1;
    svg.appendChild(svgEl('circle', {
      cx: c.x.toFixed(1),
      cy: c.y.toFixed(1),
      r: '5',
      fill: estDernier ? '#2457E6' : '#FFFFFF',
      stroke: '#2457E6',
      'stroke-width': '2',
    }));
    const txt = svgEl('text', {
      x: c.x.toFixed(1),
      y: Math.max(16, c.y - 16).toFixed(1),
      'text-anchor': 'middle',
      fill: '#12151B',
      'font-size': '12.5',
      'font-weight': estDernier ? '600' : '500',
    }, euros(c.revenuHtCentimes));
    svg.appendChild(txt);
  });

  const labels = el('div', { class: 'ad-chart-labels' });
  labels.style.setProperty('grid-template-columns', `repeat(${n}, 1fr)`);
  series.forEach((p) => {
    const moisIdx = Number(p.mois.slice(5, 7)) - 1;
    labels.appendChild(el('span', {}, MOIS_COURTS[moisIdx] || p.mois.slice(0, 7)));
  });

  return el('div', { class: 'ad-chart-wrap', role: 'img', 'aria-label': ariaLabel }, svg, labels);
}

export function renderTableauDeBord(container, { signal, onRefreshCounts }) {
  const box = el('div', { class: 'ad-stack' });
  const head = el(
    'div',
    { class: 'ad-page-head' },
    el('h1', { class: 'ad-h1' }, 'Tableau de bord'),
    el(
      'button',
      {
        type: 'button',
        class: 'ad-btn ad-btn-primary',
        onClick: () => ouvrirAjouterEntreprise({
          onCreated: (res) => {
            onRefreshCounts?.();
            if (res.mode === 'virement') go(`/entreprises/${res.id}/forfait`);
            else go(`/entreprises/${res.id}`);
          },
        }),
      },
      icon('plus', 16),
      'Ajouter une entreprise'
    )
  );
  clear(container, head, box);

  const charger = async () => {
    try {
      const data = await apiAdmin('admin.tableau', {}, { signal });
      if (signal.aborted) return;
      const k = data.kpis;
      onRefreshCounts?.();

      const deltaTxt = k.deltaRevenuHtCentimes !== null
        ? `${k.deltaRevenuHtCentimes >= 0 ? '+' : '−'}${euros(Math.abs(k.deltaRevenuHtCentimes))} depuis ${MOIS_LONGS[Number(String(k.moisPrecedent).slice(5, 7)) - 1] || 'le mois dernier'}`
        : null;

      const kpis = el(
        'div',
        { class: 'ad-kpis' },
        el(
          'div',
          { class: 'ad-kpis-grid' },
          el(
            'a',
            { href: '#/entreprises', class: 'ad-kpi' },
            el('span', { class: 'ad-kpi-label' }, 'Entreprises'),
            el('b', { class: 'ad-kpi-val' }, String(k.entreprisesTotal)),
            el('span', { class: 'ad-kpi-sub' }, `${k.entreprisesActives} active${k.entreprisesActives > 1 ? 's' : ''}, ${k.entreprisesGelees} gelée${k.entreprisesGelees > 1 ? 's' : ''}`)
          ),
          el(
            'a',
            { href: '#/virements', class: 'ad-kpi' },
            el('span', { class: 'ad-kpi-label' }, 'Revenu mensuel HT'),
            el('b', { class: 'ad-kpi-val' }, euros(k.revenuMensuelHtCentimes)),
            deltaTxt ? el('span', { class: 'ad-kpi-sub' }, deltaTxt) : null
          ),
          el(
            'a',
            { href: '#/entreprises', class: 'ad-kpi' },
            el('span', { class: 'ad-kpi-label' }, 'Essais en cours'),
            el('b', { class: 'ad-kpi-val' }, String(k.essaisEnCours)),
            el('span', { class: 'ad-kpi-sub' }, k.essaisUrgents > 0 ? `${k.essaisUrgents} finit sous 3 jours` : 'Aucun urgent')
          ),
          el(
            'a',
            { href: '#/entreprises', class: 'ad-kpi' },
            el('span', { class: 'ad-kpi-label' }, 'Paiements refusés'),
            el('b', { class: 'ad-kpi-val' }, String(k.paiementsRefuses)),
            el('span', { class: 'ad-kpi-sub' }, k.premiereImpayee ? `${k.premiereImpayee.nom}, ${euros(k.premiereImpayee.prixHtCentimes)} HT` : 'Tout est à jour')
          )
        )
      );

      const aTraiter = data.aTraiter || [];
      const cardTraiter = el(
        'section',
        { class: 'ad-card' },
        el('div', { class: 'ad-card-head' }, el('h2', {}, 'À traiter')),
        aTraiter.length === 0
          ? el('div', { class: 'ad-table-empty' }, 'Rien à traiter pour le moment')
          : el(
            'div',
            { class: 'ad-table-wrap' },
            el(
              'table',
              { class: 'ad-table' },
              el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Entreprise'), el('th', { scope: 'col' }, 'Sujet'), el('th', { scope: 'col' }, 'Échéance'), el('th', { scope: 'col', class: 'ad-right' }, 'Action'))),
              el(
                'tbody',
                {},
                aTraiter.map((item) => {
                  const actionNode = item.actionType === 'virement'
                    ? el('button', { type: 'button', class: 'ad-btn-link', onClick: () => ouvrirEnregistrerVirement({ id: item.entrepriseId, nom: item.entrepriseNom }, { onDone: charger }) }, item.actionLabel)
                    : (item.actionType === 'prolonger'
                      ? el('button', { type: 'button', class: 'ad-btn-link', onClick: () => ouvrirProlongerEssai({ id: item.entrepriseId, nom: item.entrepriseNom, abonnement: { essaiJusquau: item.dateTri } }, { onDone: charger }) }, item.actionLabel)
                      : el('a', { href: `#/entreprises/${encodeURIComponent(item.entrepriseId)}`, class: 'ad-strong' }, item.actionLabel));
                  return el(
                    'tr',
                    {},
                    el('th', { scope: 'row' }, el('div', { class: 'ad-entity' }, avatar(item.entrepriseNom), el('span', { class: 'ad-entity-name' }, item.entrepriseNom))),
                    el('td', {}, item.sujet),
                    el('td', {}, pastille(item.echeance, item.couleur)),
                    el('td', { class: 'ad-right' }, actionNode)
                  );
                })
              )
            )
          )
      );

      const cardCourbe = el(
        'section',
        { class: 'ad-card' },
        el('div', { class: 'ad-card-head' }, el('h2', {}, 'Revenu mensuel HT')),
        construireCourbe(data.courbe || [])
      );

      const dernieres = data.dernieresActions || [];
      const cardJournal = el(
        'section',
        { class: 'ad-card' },
        el('div', { class: 'ad-card-head' }, el('h2', {}, 'Dernières actions'), el('a', { href: '#/journal', class: 'ad-strong' }, 'Tout voir')),
        dernieres.length === 0
          ? el('div', { class: 'ad-table-empty' }, 'Aucune action enregistrée')
          : el(
            'ul',
            { class: 'ad-activity-list' },
            dernieres.map((l) => el(
              'li',
              {},
              el('span', { class: 'ad-activity-main' }, el('b', {}, libelleAction(l.action)), l.detail ? `, ${l.detail}` : '', l.entrepriseNom ? el('span', { class: 'ad-muted' }, ` · ${l.entrepriseNom}`) : null),
              el('span', { class: 'ad-activity-time' }, heureOuJourFr(l.creeLe))
            ))
          )
      );

      clear(box, kpis, cardTraiter, el('div', { class: 'ad-two-col' }, cardCourbe, cardJournal));
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(box, el('div', { class: 'ad-alert ad-alert-danger' }, el('div', { class: 'ad-alert-body' }, err.message)));
    }
  };
  charger();
}
