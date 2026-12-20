// Écran A13 : Réglages › Amendes et sinistres (bureau et mobile).

import { getReglagesSinistresAmendes, saveReglagesSinistresAmendes } from '../api.js';
import { el } from '../format.js';
import { interrupteur } from './reglages-echeances.js';

const ligne = (titre, sous, droite) => el('div', { className: 'pf-rg-row' }, [
  el('div', { className: 'pf-rg-txt' }, [
    el('b', { textContent: titre }),
    sous ? el('span', { textContent: sous }) : null,
  ]),
  droite,
]);

export function renderSectionSinistresAmendes(host, { signal }) {
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));

  getReglagesSinistresAmendes().then((data) => {
    if (signal?.aborted || !host.isConnected) return;
    const r = { ...data.reglages };

    const enregistrer = async (patch) => {
      feedback.className = 'pf-feedback';
      feedback.textContent = '';
      try {
        const res = await saveReglagesSinistresAmendes(patch);
        Object.assign(r, res.reglages);
        feedback.className = 'pf-feedback is-ok';
        feedback.textContent = 'Enregistré.';
      } catch (err) {
        feedback.className = 'pf-feedback is-err';
        feedback.textContent = err.message || 'Impossible d’enregistrer.';
      }
    };

    const inpNom = el('input', { className: 'pf-inp pf-sa-rg-inp', type: 'text', value: r.assureurNom || '', placeholder: 'AXA Entreprises', 'aria-label': 'Assureur' });
    const inpContrat = el('input', { className: 'pf-inp pf-sa-rg-inp', type: 'text', value: r.assureurContrat || '', placeholder: 'FL-88213', 'aria-label': 'N° de contrat' });
    const inpTel = el('input', { className: 'pf-inp pf-sa-rg-inp', type: 'tel', value: r.assureurTelephone || '', placeholder: '01 55 92 00 00', 'aria-label': 'Téléphone sinistres' });
    const inpEmail = el('input', { className: 'pf-inp pf-sa-rg-inp', type: 'email', value: r.assureurEmail || '', placeholder: 'sinistres@assureur.fr', 'aria-label': 'E-mail sinistres' });
    const inpFranchise = el('input', {
      className: 'pf-inp pf-sa-rg-inp',
      type: 'number',
      min: '0',
      step: '1',
      value: r.franchiseCentimes != null ? String(Math.round(r.franchiseCentimes / 100)) : '',
      placeholder: '300',
      'aria-label': 'Franchise habituelle',
    });

    const formAssureur = el('form', {
      className: 'pf-rg-group',
      onSubmit: (ev) => {
        ev.preventDefault();
        const fVal = inpFranchise.value.trim();
        enregistrer({
          assureur_nom: inpNom.value.trim() || null,
          assureur_contrat: inpContrat.value.trim() || null,
          assureur_telephone: inpTel.value.trim() || null,
          assureur_email: inpEmail.value.trim() || null,
          franchise_centimes: fVal === '' ? null : Math.round(Number(fVal) * 100),
        });
      },
    }, [
      ligne('Assureur', null, inpNom),
      ligne('N° de contrat', null, inpContrat),
      ligne('Téléphone sinistres', null, inpTel),
      ligne('E-mail sinistres', null, inpEmail),
      ligne('Franchise habituelle (€)', null, inpFranchise),
      el('div', { className: 'pf-rg-row' }, [
        el('span', { className: 'pf-rg-txt' }),
        el('button', { type: 'submit', className: 'pf-btn', textContent: 'Enregistrer' }),
      ]),
    ]);

    host.replaceChildren(
      el('div', { className: 'pf-rg-group' }, [
        ligne(
          'Rappeler les amendes à désigner',
          'Aux gestionnaires, 30 jours puis 10 jours avant la fin du délai de 45 jours',
          interrupteur(r.rappelerAmendes !== false, (v) => enregistrer({ rappeler_amendes: v }), 'Rappeler les amendes à désigner'),
        ),
        ligne(
          'Rappeler les sinistres à déclarer',
          'Le lendemain s’il n’est pas encore déclaré à l’assureur',
          interrupteur(r.rappelerSinistres !== false, (v) => enregistrer({ rappeler_sinistres: v }), 'Rappeler les sinistres à déclarer'),
        ),
        ligne(
          'Prévenir le conducteur désigné',
          'Dans son application et par e-mail',
          interrupteur(r.prevenirConducteur !== false, (v) => enregistrer({ prevenir_conducteur: v }), 'Prévenir le conducteur désigné'),
        ),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Assureur de la flotte' }),
      formAssureur,
      el('div', { className: 'pf-rg-title', textContent: 'Lecture des avis' }),
      el('div', { className: 'pf-rg-group' }, [
        ligne(
          'Lire les avis de contravention automatiquement',
          'Avec les mêmes IA gratuites que les factures (Réglages › Lecture des factures)',
          interrupteur(r.lectureAutoAvis !== false, (v) => enregistrer({ lecture_auto_avis: v }), 'Lire les avis de contravention automatiquement'),
        ),
      ]),
      feedback,
    );
  }).catch((err) => {
    if (!signal?.aborted && host.isConnected) {
      host.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de charger ces réglages.' }));
    }
  });
}
