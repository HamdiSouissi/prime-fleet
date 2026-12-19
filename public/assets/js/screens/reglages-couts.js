// Réglages « Catégories de dépenses » et « Lecture des factures » (phase 4, maquettes 15 et 16), bureau et mobile.

import { getLecture, listCategoriesDepense, saveCategorieDepense, saveLecture } from '../api.js';
import { CATEGORIES } from '../couts-ui.js';
import { el } from '../format.js';
import { interrupteur } from './reglages-echeances.js';

const DESCRIPTIONS = {
  carburant: 'Pleins, AdBlue, recharge électrique',
  assurance: 'Contrats et franchises',
  entretien: 'Vidange, révision, pneus, contrôle technique',
  reparations: 'Pannes, carrosserie, pare-brise',
};

const retour = (feedback, message, ok = false) => {
  feedback.className = `pf-feedback ${ok ? 'is-ok' : 'is-err'}`;
  feedback.textContent = message;
};

export function renderSectionCategories(host, { signal, mobile = false }) {
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });

  const charger = () => listCategoriesDepense().then((data) => {
    if (signal?.aborted || !host.isConnected) {
      return;
    }
    const perso = data.categories ?? [];
    const fixe = (c) => el('div', { className: 'pf-rg-row' }, [
      el('span', { className: `pf-ct-cb c-${c.css}` }),
      el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: c.nom }), el('span', { textContent: DESCRIPTIONS[c.cle] })]),
      el('span', { className: 'pf-rg-sub', textContent: 'fixe' }),
    ]);
    const ligne = (c) => el('div', { className: 'pf-rg-row' }, [
      el('span', { className: 'pf-ct-cb c-au' }),
      el('div', { className: 'pf-rg-txt' }, [
        el('b', { textContent: c.nom }),
        el('span', { textContent: `${c.ajoutePar ? `Ajoutée par ${c.ajoutePar} · ` : ''}${c.nbDepenses} dépense${c.nbDepenses > 1 ? 's' : ''}` }),
      ]),
      interrupteur(c.actif, async (v) => {
        try {
          await saveCategorieDepense({ id: c.id, nom: c.nom, actif: v });
        } catch (err) {
          retour(feedback, err.message || 'Impossible d’enregistrer.');
        }
      }, `Activer ${c.nom}`),
    ]);
    const nom = el('input', { type: 'text', className: 'pf-inp', maxLength: '60', placeholder: 'Nom de la catégorie', 'aria-label': 'Nom de la nouvelle catégorie' });
    const ajouter = el('div', { className: 'pf-rg-addtype', hidden: true }, [
      nom,
      el('button', {
        type: 'button',
        className: 'pf-btn is-small',
        textContent: 'Ajouter',
        onClick: async () => {
          try {
            await saveCategorieDepense({ nom: nom.value.trim() });
            await charger();
          } catch (err) {
            retour(feedback, err.message || 'Impossible d’ajouter cette catégorie.');
          }
        },
      }),
    ]);
    host.replaceChildren(
      el('p', { className: 'pf-rg-note', textContent: 'Les quatre catégories du graphique ne se suppriment pas. Les vôtres sont regroupées sous « Autre » dans le graphique et détaillées dans l’export.' }),
      el('div', { className: 'pf-rg-title', textContent: 'Catégories du graphique' }),
      el('div', { className: 'pf-rg-group' }, CATEGORIES.filter((c) => c.cle !== 'autre').map(fixe)),
      el('div', { className: 'pf-rg-title', textContent: 'Vos catégories · « Autre »' }),
      el('div', { className: 'pf-rg-group' }, [
        ...perso.map(ligne),
        el('div', { className: 'pf-rg-row' }, [
          el('button', { type: 'button', className: 'pf-ec-link', textContent: '＋ Ajouter une catégorie', onClick: () => { ajouter.hidden = false; nom.focus(); } }),
        ]),
      ]),
      ajouter,
      feedback,
    );
    void mobile;
  }).catch(() => {
    host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Impossible de charger les catégories. Réessayez.' }));
  });
  charger();
}

const PROPOSITIONS = [
  { value: 'automatique', label: 'Automatique' },
  { value: 'plaque', label: 'Plaque seulement' },
  { value: 'conducteur', label: 'Conducteur seulement' },
];

const infoLigne = (titre, sous) => el('div', { className: 'pf-rg-row' }, [
  el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: titre }), el('span', { textContent: sous })]),
]);

function ligneConfidentialite(conf) {
  if (!conf || conf.mode !== 'externe' || !Array.isArray(conf.servicesExternes) || conf.servicesExternes.length === 0) {
    return infoLigne(
      'Lue sur nos serveurs, en France',
      'Par une IA open source installée chez nous. Vos factures ne sont envoyées à aucun service extérieur et ne servent à entraîner aucune IA.'
    );
  }
  const liste = conf.servicesExternes.join(', ');
  const secours = conf.ollamaSecours ? ' (et notre serveur en dernier recours)' : '';
  const fin = conf.sansEntrainement
    ? 'Ces services n’entraînent pas leurs modèles sur vos factures selon leurs conditions.'
    : 'Certains de ces services gratuits peuvent conserver ou réutiliser les données selon leurs conditions.';

  return infoLigne(
    'Lue par des services d’IA gratuits',
    `Services autorisés : ${liste}${secours}. ${fin}`
  );
}

export function renderSectionLecture(host, { signal }) {
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });

  getLecture().then(({ lecture, confidentialite }) => {
    if (signal?.aborted || !host.isConnected) {
      return;
    }
    const etat = { ...lecture };
    const enregistrer = async () => {
      try {
        await saveLecture({ lectureAuto: etat.lectureAuto, vehiculePropose: etat.vehiculePropose });
        retour(feedback, 'Enregistré.', true);
      } catch (err) {
        retour(feedback, err.message || 'Impossible d’enregistrer.');
      }
    };
    const select = el('select', { className: 'pf-inp', 'aria-label': 'Véhicule proposé' },
      PROPOSITIONS.map((o) => el('option', { value: o.value, textContent: o.label })));
    select.value = etat.vehiculePropose;
    select.addEventListener('change', () => { etat.vehiculePropose = select.value; enregistrer(); });
    host.replaceChildren(
      el('div', { className: 'pf-rg-group' }, [
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: 'Lire automatiquement les factures' }),
            el('span', { textContent: 'Fournisseur, date, montant, TVA, litres et plaque sont remplis pour vous' }),
          ]),
          interrupteur(etat.lectureAuto, (v) => { etat.lectureAuto = v; enregistrer(); }, 'Lire automatiquement les factures'),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: 'Toujours vérifier avant d’enregistrer' }),
            el('span', { textContent: 'Une facture lue attend votre validation dans « Factures à vérifier »' }),
          ]),
          el('span', { className: 'pf-rg-sub', textContent: 'toujours' }),
        ]),
        el('div', { className: 'pf-rg-row' }, [
          el('div', { className: 'pf-rg-txt' }, [
            el('b', { textContent: 'Véhicule proposé' }),
            el('span', { textContent: 'D’après la plaque sur la facture, sinon le véhicule du conducteur' }),
          ]),
          select,
        ]),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Confidentialité' }),
      el('div', { className: 'pf-rg-group' }, [
        ligneConfidentialite(confidentialite),
        infoLigne('Photos conservées', 'Tant que la dépense existe. La localisation est retirée des photos.'),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Formats' }),
      el('div', { className: 'pf-rg-group' }, [
        infoLigne('JPG, PNG, HEIC ou PDF', '10 Mo maximum. Une facture par photo ; un PDF de plusieurs pages est lu en entier.'),
      ]),
      feedback,
    );
  }).catch(() => {
    host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Impossible de charger ce réglage. Réessayez.' }));
  });
}
