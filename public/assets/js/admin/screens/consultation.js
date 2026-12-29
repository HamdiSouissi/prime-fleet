// Écran 364 : modale « Voir en tant que » (choix du compte actif à consulter).

import { apiAdmin } from '../api.js';
import { avatar, clear, el, occuper, ouvrirDialog, toast } from '../ui.js';

/**
 * Ouvre l'espace du client dans un autre onglet. L'onglet est créé dès le clic, sinon le navigateur le bloque ;
 * son nom fixe fait réutiliser le même, car une seule consultation est ouverte à la fois.
 */
async function ouvrirEspace(entrepriseId, utilisateurId) {
  const onglet = window.open('', 'pf-consultation');
  if (!onglet) throw new Error('Votre navigateur a bloqué le nouvel onglet. Autorisez les fenêtres pour ce site.');
  try {
    await apiAdmin('admin.consultation.demarrer', { entrepriseId, utilisateurId });
  } catch (err) {
    if (onglet.location.href === 'about:blank') onglet.close();
    throw err;
  }
  onglet.location.replace('/');
  onglet.focus();
}

export async function demarrerConsultation(entreprise, compte) {
  try {
    await ouvrirEspace(entreprise.id, compte.id);
  } catch (err) {
    toast(err.message, 'error');
  }
}

export async function ouvrirVoirEnTantQue(entreprise) {
  if (entreprise.etat?.code === 'gelee') {
    toast('Impossible de consulter une entreprise gelée.', 'error');
    return;
  }

  let comptes = [];
  let total = 0;
  try {
    const r = await apiAdmin('admin.comptes.lister', { entrepriseId: entreprise.id, page: 1, parPage: 50 });
    comptes = (r.items || []).filter((c) => c.actif);
    total = r.total ?? comptes.length;
  } catch (err) {
    toast(err.message, 'error');
    return;
  }

  if (comptes.length === 0) {
    toast('Aucun compte actif dans cette entreprise.', 'error');
    return;
  }

  let choisiId = comptes[0].id;
  let afficherTous = false;
  const listWrap = el('div', { class: 'pfa-form-stack', role: 'radiogroup', 'aria-label': `Compte de ${entreprise.nom}` });
  const voirTousBtn = el('button', { type: 'button', class: 'pfa-btn-link' }, `Voir les ${total} compte${total > 1 ? 's' : ''}`);
  const errBox = el('div', {});

  const peindreListe = () => {
    const visibles = afficherTous ? comptes : comptes.slice(0, 5);
    clear(
      listWrap,
      visibles.map((c) => {
        const selected = c.id === choisiId;
        const radio = el('input', {
          type: 'radio',
          name: 'pfa-consult-compte',
          value: c.id,
          checked: selected,
          onChange: () => { choisiId = c.id; peindreListe(); },
        });
        return el(
          'label',
          {
            class: 'pfa-card pfa-card-body pfa-between',
            dataset: { selected: selected ? '1' : '0' },
          },
          el(
            'div',
            { class: 'pfa-entity' },
            avatar(c.nomComplet, { round: true }),
            el(
              'div',
              { class: 'pfa-entity-text' },
              el('span', { class: 'pfa-entity-name' }, c.nomComplet),
              el('span', { class: 'pfa-entity-sub' }, c.role === 'gestionnaire' ? 'Gestionnaire' : 'Conducteur')
            )
          ),
          radio
        );
      })
    );
    voirTousBtn.hidden = afficherTous || comptes.length <= 5;
  };

  voirTousBtn.addEventListener('click', () => { afficherTous = true; peindreListe(); });
  peindreListe();

  const submitBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Ouvrir l’espace');
  const d = ouvrirDialog({
    titre: 'Voir en tant que',
    drawer: true,
    corps: [
      el('div', { class: 'pfa-strong' }, `Compte de ${entreprise.nom}`),
      errBox,
      listWrap,
      voirTousBtn,
      el('div', { class: 'pfa-alert pfa-alert-info' }, el('div', { class: 'pfa-alert-body' }, 'Consultation seule : vous voyez tout, sans rien modifier. La visite est notée dans le journal.')),
    ],
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      submitBtn,
    ],
  });

  submitBtn.addEventListener('click', () => {
    clear(errBox);
    occuper(submitBtn, async () => {
      try {
        await ouvrirEspace(entreprise.id, choisiId);
        d.fermer();
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}
