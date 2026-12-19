// Écrans 8 (desktop) et M11 (mobile) : Accueil conducteur.

import { el, formatLongDate } from '../format.js';
import { iconVanIllustration } from '../icons.js';

export function renderAccueilConducteurDesktop(container, ctx) {
  const { user, entreprise } = ctx;
  const root = el('div', { className: 'pf-cwb' }, [
    el('div', { className: 'pf-hello' }, [
      el('h2', { textContent: `Bonjour ${user.prenom}` }),
      el('p', { textContent: `${formatLongDate()} · ${entreprise.nom}` }),
    ]),
    el('div', { className: 'pf-myv' }, [
      el('div', { className: 'pf-pic' }, [iconVanIllustration()]),
      el('div', {}, [
        el('b', { textContent: entreprise.nom }),
        el('div', { className: 'pf-mut2', textContent: `${user.prenom} ${user.nom}` }),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}

export function renderAccueilConducteurMobile(container, ctx) {
  const { user, entreprise } = ctx;
  const root = el('div', {}, [
    el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: `Bonjour ${user.prenom}` }),
        el('span', { textContent: formatLongDate() }),
      ]),
    ]),
    el('div', { className: 'pf-mvc' }, [
      el('div', { className: 'pf-mvc-pic' }, [iconVanIllustration()]),
      el('div', {}, [
        el('b', { textContent: entreprise.nom }),
        el('small', { textContent: `${user.prenom} ${user.nom}` }),
      ]),
    ]),
  ]);

  container.textContent = '';
  container.appendChild(root);
}
