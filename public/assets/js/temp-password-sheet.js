// Feuille globale « Mot de passe temporaire » (P8 desktop / PM8 mobile).
// Montée sur document.body afin de ne jamais être perdue si le gestionnaire change d'écran
// pendant la réponse d'equipe.create ou d'equipe.reset_password.
// Aucun stockage persistant ni journalisation du mot de passe.

import { isMobileViewport } from './breakpoints.js';
import { el } from './format.js';
import { iconCheck, iconCopy } from './icons.js';

let activeBackdrop = null;
let activeSheet = null;

/** Groupes de 4 caractères, séparés par une marge et non par des espaces : une sélection à la souris copie le mot de passe exact. */
function tempPasswordGroups(raw) {
  const groups = String(raw || '').match(/.{1,4}/g) ?? [];
  return groups.map((g) => el('b', { className: 'pf-pw-g', textContent: g }));
}

async function copyText(text, btn, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copié';
    window.setTimeout(() => {
      if (btn.isConnected) {
        btn.textContent = defaultLabel;
      }
    }, 1600);
  } catch {
    btn.textContent = 'Sélectionnez le texte';
    window.setTimeout(() => {
      if (btn.isConnected) {
        btn.textContent = defaultLabel;
      }
    }, 2200);
  }
}

function closeGlobalSheet() {
  if (activeBackdrop) {
    activeBackdrop.remove();
    activeBackdrop = null;
  }
  if (activeSheet) {
    activeSheet.remove();
    activeSheet = null;
  }
}

export function showGlobalTempPasswordSheet({ isReset, prenom, nom, email, password }) {
  closeGlobalSheet();

  const raw = String(password || '');
  if (raw === '') {
    return;
  }

  const sheetTitle = isReset ? 'Mot de passe réinitialisé' : 'Mot de passe temporaire';
  const heading = isReset ? `Nouveau mot de passe pour ${prenom} ${nom}` : `Compte créé pour ${prenom} ${nom}`;
  const descDesktop = isReset
    ? 'L’ancien ne fonctionne plus. Voici le mot de passe temporaire :'
    : `Voici son mot de passe temporaire. Il se connectera avec ${email}.`;
  const descMobile = isReset
    ? 'L’ancien ne fonctionne plus. Voici le mot de passe temporaire :'
    : `Voici son mot de passe temporaire (${email}).`;
  const warnDesktop = isReset
    ? `Transmettez-le maintenant. ${prenom} choisira son propre mot de passe à sa prochaine connexion.`
    : `Notez-le ou transmettez-le maintenant. ${prenom} devra choisir son propre mot de passe à sa première connexion. Si vous le perdez, vous pourrez en générer un nouveau depuis sa fiche.`;
  const warnMobile = isReset
    ? `Transmettez-le maintenant. ${prenom} choisira son propre mot de passe à sa prochaine connexion.`
    : `Transmettez-le maintenant. ${prenom} devra choisir son propre mot de passe à sa première connexion.`;

  if (isMobileViewport()) {
    const copyLabel = 'Copier le mot de passe';
    const copyBtn = el('button', {
      type: 'button',
      className: 'pf-mcta is-secondary',
      textContent: copyLabel,
      onClick: () => copyText(raw, copyBtn, copyLabel),
    });

    activeBackdrop = el('div', { className: 'pf-sheetm-backdrop is-global' });
    activeSheet = el('div', {
      className: 'pf-sheetm is-global',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': sheetTitle,
    }, [
      el('div', { className: 'pf-sheh' }, [
        el('span', { className: 'pf-sheh-sp' }),
        el('b', { textContent: sheetTitle }),
        el('span', { className: 'pf-sheh-sp' }),
      ]),
      el('div', { className: 'pf-tpw-m' }, [
        el('div', { className: 'pf-tok-m' }, [iconCheck()]),
        el('h4', { textContent: heading }),
        el('p', { textContent: descMobile }),
        el('div', { className: 'pf-pbox-m' }, [el('span', {}, tempPasswordGroups(raw))]),
        copyBtn,
        el('div', { className: 'pf-dl45m' }, [
          el('b', { textContent: 'Affiché une seule fois' }),
          el('span', { textContent: warnMobile }),
        ]),
      ]),
      el('button', { type: 'button', className: 'pf-mcta', textContent: 'Terminé', onClick: closeGlobalSheet }),
    ]);

    document.body.appendChild(activeBackdrop);
    document.body.appendChild(activeSheet);
    return;
  }

  const copyLabel = 'Copier';
  const copyBtn = el('button', {
    type: 'button',
    className: 'pf-btn is-secondary is-small',
    onClick: () => copyText(raw, copyBtn, copyLabel),
  }, [iconCopy(), copyLabel]);

  const doneBtn = el('button', {
    type: 'button',
    className: 'pf-btn',
    textContent: 'Terminé',
    onClick: closeGlobalSheet,
  });

  activeBackdrop = el('div', {
    className: 'pf-sheet-backdrop is-global',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': sheetTitle,
  }, [
    el('div', { className: 'pf-sheet' }, [
      el('div', { className: 'pf-shh' }, [el('h4', { textContent: sheetTitle })]),
      el('div', { className: 'pf-tpw' }, [
        el('div', { className: 'pf-tok' }, [iconCheck()]),
        el('h5', { textContent: heading }),
        el('p', { textContent: descDesktop }),
        el('div', { className: 'pf-pbox' }, [
          el('span', { className: 'pf-pbox-code' }, tempPasswordGroups(raw)),
          copyBtn,
        ]),
        el('div', { className: 'pf-dl45' }, [
          el('b', { textContent: 'Affiché une seule fois' }),
          el('span', { textContent: warnDesktop }),
        ]),
      ]),
      el('div', { className: 'pf-shf' }, [doneBtn]),
    ]),
  ]);

  document.body.appendChild(activeBackdrop);
  doneBtn.focus();
}
