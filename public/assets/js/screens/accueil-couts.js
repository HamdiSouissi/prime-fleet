// Accueil du gestionnaire (maquette « Phase 4 », écran 1) : compteur « Factures à vérifier » à la place de
// « Faites ce mois », et fenêtre « Coût réel · décembre » posée sur le bureau (Mois / Année).

import { getCouts } from '../api.js';
import { CATEGORIES, euros, eurosKm, moisLong, nomVehicule } from '../couts-ui.js';
import { el } from '../format.js';

const NB_LIGNES = 4;

function ligneVehicule(l, maxCout) {
  const piste = el('div', { className: 'pf-ah-ctr' });
  for (const c of CATEGORIES) {
    const part = l.parCategorie?.[c.cle] ?? 0;
    if (part > 0 && maxCout > 0) {
      const seg = el('i', { className: `c-${c.css}` });
      seg.style.width = `${(part / maxCout) * 100}%`;
      piste.appendChild(seg);
    }
  }

  return el('div', { className: 'pf-ah-cbar' }, [
    el('div', {}, [
      el('b', { textContent: nomVehicule(l) }),
      el('span', { textContent: `${l.plaque}${l.coutKmCentimes !== null ? ` · ${eurosKm(l.coutKmCentimes)}/km` : ''}` }),
    ]),
    piste,
    el('span', { className: 'pf-ah-cv', textContent: euros(l.coutCentimes) }),
  ]);
}

function dessinerCout(panneau, resume, periode, onPeriode) {
  const vehicules = resume.vehicules.slice().sort((a, b) => b.coutCentimes - a.coutCentimes);
  const visibles = vehicules.slice(0, NB_LIGNES);
  const autres = vehicules.slice(NB_LIGNES);
  const maxCout = Math.max(1, ...vehicules.map((v) => v.coutCentimes));
  const titre = periode === 'mois' ? `Coût réel · ${moisLong(new Date().getMonth())}` : `Coût réel · ${new Date().getFullYear()}`;
  const seg = el('div', { className: 'pf-seg', role: 'group', 'aria-label': 'Période' }, [['mois', 'Mois'], ['annee', 'Année']].map(([v, l]) => el('button', {
    type: 'button',
    className: periode === v ? 'is-active' : '',
    'aria-pressed': periode === v ? 'true' : 'false',
    textContent: l,
    onClick: () => onPeriode(v),
  })));
  const presentes = CATEGORIES.filter((c) => vehicules.some((v) => (v.parCategorie?.[c.cle] ?? 0) > 0));
  const plus = resume.plusCher;
  panneau.replaceChildren(...[
    el('div', { className: 'pf-ah-chead' }, [el('h3', { textContent: titre }), el('span', { className: 'pf-spacer' }), seg]),
    el('div', { className: 'pf-ah-ctot' }, [euros(resume.totalCentimes), el('small', { textContent: `${resume.nbVehicules} véhicule${resume.nbVehicules > 1 ? 's' : ''}` })]),
    el('div', { className: 'pf-ah-cpk' }, [
      resume.coutKmMoyenCentimes !== null ? el('span', {}, ['Coût moyen ', el('b', { textContent: `${eurosKm(resume.coutKmMoyenCentimes)}/km` })]) : null,
      plus ? el('span', {}, ['Le plus cher ', el('b', { textContent: plus.modele })]) : null,
    ]),
    ...visibles.map((v) => ligneVehicule(v, maxCout)),
    autres.length > 0
      ? ligneVehicule({
        marque: `${autres.length}`,
        modele: 'autres',
        plaque: '',
        coutKmCentimes: null,
        coutCentimes: autres.reduce((s, v) => s + v.coutCentimes, 0),
        parCategorie: Object.fromEntries(CATEGORIES.map((c) => [c.cle, autres.reduce((s, v) => s + (v.parCategorie?.[c.cle] ?? 0), 0)])),
      }, maxCout)
      : null,
    el('div', { className: 'pf-ct-leg pf-ah-cleg' }, presentes.map((c) => el('span', {}, [el('i', { className: `c-${c.css}` }), c.nom]))),
  ].filter(Boolean));
}

/** Complète l'accueil : compteur de factures et fenêtre de coût. `scene` est le bureau (.pf-stage). */
export function completerAccueilCouts(container, scene, ctx) {
  const { signal } = ctx;
  let periode = 'mois';
  const panneau = el('section', { className: 'pf-ah-widget pf-ah-wcout', 'aria-label': 'Coût réel' });
  scene?.querySelectorAll('.pf-ah-wcout').forEach((w) => w.remove());
  scene?.appendChild(panneau);

  const kpis = [...container.querySelectorAll('.pf-kpi')];
  const kpiFactures = kpis[3] ?? null;

  const charger = async () => {
    try {
      const resume = await getCouts({ periode, annee: new Date().getFullYear() });
      if (signal?.aborted || !panneau.isConnected) {
        return;
      }
      if (kpiFactures) {
        kpiFactures.querySelector('small').textContent = 'Factures à vérifier';
        kpiFactures.querySelector('b').textContent = String(resume.factures?.aVerifier ?? 0);
      }
      if (resume.aucuneDepense) {
        panneau.replaceChildren(
          el('div', { className: 'pf-ah-chead' }, [el('h3', { textContent: `Coût réel · ${moisLong(new Date().getMonth())}` })]),
          el('p', { className: 'pf-ah-cvide', textContent: 'Aucune dépense pour l’instant. Ajoutez une facture ou une dépense dans Coûts.' }),
        );
        return;
      }
      dessinerCout(panneau, resume, periode, (p) => { periode = p; charger(); });
    } catch {
      panneau.remove();
    }
  };
  charger();

  const nettoyer = () => panneau.remove();
  signal?.addEventListener('abort', nettoyer, { once: true });
  window.addEventListener('pf:couts-changed', charger, signal ? { signal } : undefined);
  if (scene) {
    new MutationObserver((_, obs) => {
      if (!container.isConnected) {
        nettoyer();
        obs.disconnect();
      }
    }).observe(scene, { childList: true, subtree: true });
  }
}
