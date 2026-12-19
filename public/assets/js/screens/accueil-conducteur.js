// Écrans P6 (desktop) et PM6 (mobile) : Accueil conducteur sans véhicule affecté (phase 1).

import { el, formatLongDate, initiales } from '../format.js';
import {
  iconAlert,
  iconFuel,
  iconInvoice,
  iconSpeedometer,
  iconVanOutline,
} from '../icons.js';

export function renderAccueilConducteurDesktop(container, ctx) {
  const { user } = ctx;
  const root = el('div', { className: 'pf-cwb' }, [
    el('div', { className: 'pf-hello' }, [
      el('h2', { textContent: `Bonjour ${user.prenom}` }),
      el('p', { textContent: `${formatLongDate()}.` }),
    ]),
    el('div', { className: 'pf-myv' }, [
      el('div', { className: 'pf-pic is-empty' }, [iconVanOutline()]),
      el('div', {}, [
        el('b', { textContent: 'Aucun véhicule affecté' }),
        el('div', {
          className: 'pf-mut2',
          textContent: 'Votre gestionnaire doit vous en affecter un. Vous pourrez alors saisir le kilométrage, les pleins et les factures.',
        }),
      ]),
    ]),
    el('div', { className: 'pf-qa2 pf-offq' }, [
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-vehicles' }, [iconSpeedometer()]),
        el('b', { textContent: 'Saisir le kilométrage' }),
        el('span', { textContent: 'Compteur de ce soir' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-sic-dark' }, [iconFuel()]),
        el('b', { textContent: 'Ajouter un plein' }),
        el('span', { textContent: 'Litres et montant' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-invoices' }, [iconInvoice()]),
        el('b', { textContent: 'Envoyer une facture' }),
        el('span', { textContent: 'Photo ou fichier PDF' }),
      ]),
      el('div', { className: 'pf-qc' }, [
        el('span', { className: 'pf-qi pf-icon-grad-incidents' }, [iconAlert()]),
        el('b', { textContent: 'Signaler une anomalie' }),
        el('span', { textContent: 'Avec des photos' }),
      ]),
    ]),
    el('div', { className: 'pf-drop', textContent: 'Disponible dès qu’un véhicule vous est affecté.' }),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilConducteurMobile(container, ctx) {
  const { user } = ctx;
  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: `Bonjour ${user.prenom}` }),
        el('span', { textContent: formatLongDate() }),
      ]),
      el('div', { className: 'pf-mav', textContent: initiales(user.prenom, user.nom) }),
    ]),
    el('div', { className: 'pf-mvc' }, [
      el('div', { className: 'pf-mvc-pic is-empty' }, [iconVanOutline()]),
      el('div', {}, [
        el('b', { textContent: 'Aucun véhicule' }),
        el('small', { textContent: 'Votre gestionnaire doit vous en affecter un.' }),
      ]),
    ]),
    el('div', { className: 'pf-c4' }, [
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-vehicles' }, [iconSpeedometer()]),
        el('b', { textContent: 'Kilométrage' }),
        el('small', { textContent: 'Ce soir' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-sic-dark' }, [iconFuel()]),
        el('b', { textContent: 'Plein' }),
        el('small', { textContent: 'Litres et montant' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-invoices' }, [iconInvoice()]),
        el('b', { textContent: 'Facture' }),
        el('small', { textContent: 'Photo ou PDF' }),
      ]),
      el('div', {}, [
        el('span', { className: 'pf-icon-grad-incidents' }, [iconAlert()]),
        el('b', { textContent: 'Anomalie' }),
        el('small', { textContent: 'Avec photos' }),
      ]),
    ]),
    el('div', { className: 'pf-mgt', textContent: 'À faire' }),
    el('div', { className: 'pf-mgrp' }, [
      el('div', { className: 'pf-mrow' }, [
        el('span', { className: 'pf-mrow-sub', textContent: 'Rien à faire pour le moment.' }),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}
