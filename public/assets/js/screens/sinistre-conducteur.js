// Phase 6 — Parcours conducteur : déclarer un sinistre (AM9, AM10, AM11) + voir une amende désignée (AM12).

import { createSinistre } from '../api.js';
import { el } from '../format.js';
import { iconChevronLeft } from '../icons.js';
import { ajouterEnAttente, genererClientId } from '../offline-conducteur.js';
import { interrupteur } from './reglages-echeances.js';
import { formatDateCourte, formatDateHeure, formatEuros } from './sinistres-textes.js';

const TYPES_AM9 = [
  ['accrochage', 'Accrochage ou collision', 'Avec ou sans autre véhicule'],
  ['bris_de_glace', 'Bris de glace', 'Pare-brise, vitre, rétroviseur'],
  ['vol', 'Vol', 'Du véhicule ou de son contenu'],
  ['vandalisme', 'Vandalisme ou autre', 'Dégradation, incendie, événement climatique'],
];

export function openSinistreConducteurFlow({ vehicule, gestionnaire, onDone }) {
  const backdrop = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Déclarer un sinistre' });
  const sheet = el('div', { className: 'pf-sheet' });
  const fermer = () => { backdrop.remove(); };
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) fermer();
  });
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);

  const nomGest = gestionnaire?.prenom || 'votre gestionnaire';
  let typeChoisi = 'accrochage';
  let typeLibelle = 'Accrochage';

  // ------------------------------------------------------------------ AM9 : Étape 1 (Sécurité + type)
  function renderEtape1() {
    sheet.replaceChildren(
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: fermer }, [iconChevronLeft(), 'Accueil']),
      ]),
      el('h3', { textContent: 'Déclarer un sinistre' }),
      el('p', { className: 'pf-mut2', textContent: `${vehicule.marque} ${vehicule.modele} · ${vehicule.plaque}` }),
      el('div', { className: 'pf-sa-sos' }, [
        el('b', { textContent: 'Tout le monde va bien ?' }),
        'En cas de blessé, appelez les secours avant tout. Mettez votre gilet et le triangle.',
        el('div', { className: 'pf-sa-sos-nums' }, [
          el('a', { href: 'tel:112', textContent: '112' }),
          el('a', { href: 'tel:15', textContent: '15' }),
          el('a', { href: 'tel:17', textContent: '17' }),
        ]),
      ]),
      el('div', { className: 'pf-mgt', textContent: 'Que s’est-il passé ?' }),
      el('div', { className: 'pf-sa-type-list' }, TYPES_AM9.map(([k, titre, sous]) => el('button', {
        type: 'button',
        className: 'pf-sa-type-btn',
        onClick: () => {
          typeChoisi = k;
          typeLibelle = titre.split(' ou ')[0];
          renderEtape2();
        },
      }, [
        el('b', { textContent: titre }),
        el('span', { textContent: sous }),
      ]))),
    );
  }

  // ------------------------------------------------------------------ AM10 : Étape 2 (Photos, lieu, constat, description)
  function renderEtape2() {
    let autreVeh = false;
    let blesses = false;
    const fb = el('div', { className: 'pf-feedback' });

    const inpPhotos = el('input', { type: 'file', accept: '.jpg,.jpeg,.png', multiple: true });
    const inpLieu = el('input', { className: 'pf-inp', type: 'text', placeholder: 'Parking Carrefour, Bobigny' });
    const inpConstat = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', multiple: true });
    const inpDesc = el('textarea', { className: 'pf-inp', rows: 3, placeholder: 'Que s’est-il passé en une phrase ?' });

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        fb.className = 'pf-feedback';
        fb.textContent = '';

        const clientId = genererClientId();
        const photos = Array.from(inpPhotos.files || []).slice(0, 10);
        const constat = Array.from(inpConstat.files || []).slice(0, 2);
        const nowIso = new Date().toISOString().slice(0, 16);

        const envoyerHorsLigne = async () => {
          await ajouterEnAttente({
            type: 'sinistre',
            resume: `Sinistre · ${typeLibelle}`,
            payload: {
              client_id: clientId,
              type: typeChoisi,
              titre: typeLibelle,
              date_sinistre: nowIso,
              lieu: inpLieu.value.trim(),
              autre_vehicule: autreVeh ? '1' : '0',
              blesses: blesses ? '1' : '0',
              description: inpDesc.value.trim(),
              compteur: vehicule.kilometrage || null,
            },
            fichiers: [
              ...photos.map((file) => ({ role: 'photo', file })),
              ...constat.map((file) => ({ role: 'constat', file })),
            ],
          });
          renderEtape3(photos.length, constat.length, true);
        };

        if (!navigator.onLine) {
          await envoyerHorsLigne();
          return;
        }

        try {
          const fd = new FormData();
          fd.append('client_id', clientId);
          fd.append('type', typeChoisi);
          fd.append('titre', typeLibelle);
          fd.append('date_sinistre', nowIso);
          if (inpLieu.value.trim()) fd.append('lieu', inpLieu.value.trim());
          fd.append('autre_vehicule', autreVeh ? '1' : '0');
          fd.append('blesses', blesses ? '1' : '0');
          if (inpDesc.value.trim()) fd.append('description', inpDesc.value.trim());
          if (vehicule.kilometrage) fd.append('compteur', String(vehicule.kilometrage));
          photos.forEach((f) => fd.append('photos[]', f));
          constat.forEach((f) => fd.append('constat[]', f));
          await createSinistre(fd);
          renderEtape3(photos.length, constat.length, false);
        } catch (err) {
          if (!navigator.onLine || typeof err?.status !== 'number') {
            await envoyerHorsLigne();
          } else {
            fb.className = 'pf-feedback is-err';
            fb.textContent = err.message || 'Impossible d’envoyer la déclaration.';
          }
        }
      },
    }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Photos (jusqu’à 10)' }), inpPhotos]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Lieu' }), inpLieu]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Autre véhicule' })]),
          interrupteur(false, (v) => { autreVeh = v; }, 'Autre véhicule'),
        ]),
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Blessés' })]),
          interrupteur(false, (v) => { blesses = v; }, 'Blessés'),
        ]),
      ]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Photographier le constat (recto et verso)' }), inpConstat]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Description' }), inpDesc]),
      fb,
      el('button', { type: 'submit', className: 'pf-mcta is-primary', textContent: `Envoyer à ${nomGest}` }),
    ]);

    sheet.replaceChildren(
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: renderEtape1 }, [iconChevronLeft(), 'Retour']),
      ]),
      el('h3', { textContent: typeLibelle }),
      el('p', { className: 'pf-mut2', textContent: `Aujourd’hui · ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` }),
      form,
    );
  }

  // ------------------------------------------------------------------ AM11 : Sinistre envoyé
  function renderEtape3(nbPhotos, nbConstat, horsLigne) {
    const resumePieces = [];
    if (nbPhotos > 0) resumePieces.push(`${nbPhotos} photo${nbPhotos > 1 ? 's' : ''}`);
    if (nbConstat > 0) resumePieces.push('le constat');

    sheet.replaceChildren(
      el('h3', { textContent: horsLigne ? 'Déclaration enregistrée hors ligne' : `${nomGest} est prévenue` }),
      el('p', {
        className: 'pf-mut2',
        textContent: horsLigne
          ? 'Elle partira automatiquement dès que le réseau reviendra.'
          : `Votre déclaration${resumePieces.length ? `, ${resumePieces.join(' et ')}` : ''} sont arrivés. Elle s’occupe de l’assureur.`,
      }),
      el('div', { className: 'pf-sa-info' }, [
        el('div', {}, [
          el('b', { textContent: 'Gardez le constat original' }),
          `Remettez-le à ${nomGest} dès que possible.`,
        ]),
      ]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Sinistre' }), el('b', { textContent: typeLibelle })])]),
        el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Véhicule' }), el('b', { textContent: `${vehicule.marque} ${vehicule.modele}` })])]),
        vehicule.kilometrage ? el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Compteur' }), el('b', { textContent: `${Number(vehicule.kilometrage).toLocaleString('fr-FR')} km` })])]) : null,
      ]),
      el('button', {
        type: 'button',
        className: 'pf-mcta is-primary',
        textContent: 'Revenir à l’accueil',
        onClick: () => { fermer(); onDone?.(); },
      }),
    );
  }

  renderEtape1();
}

// ------------------------------------------------------------------ AM12 : Amende désignée côté conducteur
export function openAmendeConducteurModal(amende, entrepriseNom, gestionnaire) {
  const backdrop = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Amende à votre nom' });
  const fermer = () => { backdrop.remove(); };
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) fermer();
  });

  const ligne = (k, v) => el('div', { className: 'pf-mrow' }, [
    el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: k }), el('b', { textContent: v || '—' })]),
  ]);

  const montantTxt = amende.montantMinoreCentimes != null
    ? `${formatEuros(amende.montantForfaitaireCentimes)} · minoré ${formatEuros(amende.montantMinoreCentimes)}`
    : formatEuros(amende.montantForfaitaireCentimes);

  const sheet = el('div', { className: 'pf-sheet' }, [
    el('div', { className: 'pf-mback-bar' }, [
      el('button', { type: 'button', className: 'pf-mback', onClick: fermer }, [iconChevronLeft(), 'Historique']),
    ]),
    el('h3', { textContent: 'Amende à votre nom' }),
    el('p', { className: 'pf-mut2', textContent: `Désignée le ${formatDateCourte(amende.designeeLe)} par ${entrepriseNom || 'votre entreprise'}` }),
    el('div', { className: 'pf-sa-info' }, [
      el('div', {}, [
        el('b', { textContent: 'Vous allez recevoir l’avis' }),
        'À votre adresse, à votre nom. Le paiement et les points sont à votre charge.',
      ]),
    ]),
    el('div', { className: 'pf-mgrp' }, [
      ligne('Infraction', amende.infraction),
      ligne('Date', formatDateHeure(amende.dateInfraction)),
      ligne('Lieu', amende.lieu),
      ligne('Véhicule', amende.vehicule ? `${amende.vehicule.marque} ${amende.vehicule.modele}` : '—'),
      ligne('Montant', montantTxt),
    ]),
    gestionnaire?.email ? el('a', {
      className: 'pf-mcta',
      href: `mailto:${encodeURIComponent(gestionnaire.email)}?subject=${encodeURIComponent(`Question sur l’amende (${amende.infraction})`)}`,
      textContent: `Une question ? Écrire à ${gestionnaire.prenom}`,
    }) : null,
  ]);
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);
}
