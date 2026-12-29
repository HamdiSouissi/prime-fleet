// Écrans 370 (e-mail et mot de passe) et 369 (code de sécurité TOTP ou secours).

import { apiAdmin, setCsrfToken } from '../api.js';
import { champ, clear, el, logoVolant, occuper } from '../ui.js';

export function renderConnexion(root, { message = null, onConnected }) {
  let etape = 'identifiants';
  let modeSecours = false;

  const peindre = (erreurGlobale = message) => {
    const alertNode = erreurGlobale
      ? el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, erreurGlobale))
      : null;

    const brand = el('div', { class: 'pfa-auth-brand' }, logoVolant(30), el('b', {}, 'Prime Fleet Administration'));

    if (etape === 'identifiants') {
      const emailField = champ('Adresse e-mail', el('input', { type: 'email', class: 'pfa-input', autocomplete: 'username', required: true }), { id: 'pfa-login-email' });
      const passField = champ('Mot de passe', el('input', { type: 'password', class: 'pfa-input', autocomplete: 'current-password', required: true }), { id: 'pfa-login-password' });
      const submitBtn = el('button', { type: 'submit', class: 'pfa-btn pfa-btn-primary pfa-btn-block' }, 'Continuer');
      const errSlot = el('div', {});
      if (alertNode) errSlot.appendChild(alertNode);

      const form = el(
        'form',
        {
          class: 'pfa-auth-card',
          novalidate: true,
          onSubmit: (e) => {
            e.preventDefault();
            emailField.setError(null);
            passField.setError(null);
            clear(errSlot);
            const email = emailField.input.value.trim();
            const password = passField.input.value;
            if (!email) {
              emailField.setError('Saisissez votre adresse e-mail.');
              emailField.input.focus();
              return;
            }
            if (!password) {
              passField.setError('Saisissez votre mot de passe.');
              passField.input.focus();
              return;
            }
            occuper(submitBtn, async () => {
              try {
                await apiAdmin('admin.login', { email, password }, { skipAuthRedirect: true });
                etape = 'code';
                modeSecours = false;
                peindre(null);
              } catch (err) {
                clear(errSlot, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
              }
            });
          },
        },
        brand,
        el('div', {}, el('h1', { class: 'pfa-auth-title' }, 'Connexion'), el('p', { class: 'pfa-auth-sub' }, 'Réservé à l’administration de Prime Fleet.')),
        errSlot,
        emailField.wrap,
        passField.wrap,
        submitBtn
      );

      clear(root, el('main', { class: 'pfa-auth-page' }, form));
      emailField.input.focus();
      return;
    }

    // Étape 2 : écran 369 (code TOTP ou code de secours dans la même carte).
    const codeInput = modeSecours
      ? el('input', { type: 'text', class: 'pfa-input', autocomplete: 'off', placeholder: 'XXXX-XXXX' })
      : el('input', { type: 'text', inputmode: 'numeric', maxlength: 6, class: 'pfa-input pfa-input-code', autocomplete: 'one-time-code', placeholder: '123456' });

    const codeField = champ(modeSecours ? 'Code de secours' : 'Code à 6 chiffres', codeInput, {
      id: 'pfa-login-code',
      strong: true,
    });
    const submitBtn = el('button', { type: 'submit', class: 'pfa-btn pfa-btn-primary pfa-btn-block' }, 'Se connecter');
    const errSlot = el('div', {});
    if (alertNode) errSlot.appendChild(alertNode);

    const toggleBtn = el(
      'button',
      {
        type: 'button',
        class: 'pfa-auth-link',
        onClick: () => {
          modeSecours = !modeSecours;
          peindre(null);
        },
      },
      modeSecours ? 'Utiliser l’application d’authentification' : 'Utiliser un code de secours'
    );

    const form = el(
      'form',
      {
        class: 'pfa-auth-card',
        novalidate: true,
        onSubmit: (e) => {
          e.preventDefault();
          codeField.setError(null);
          clear(errSlot);
          const code = codeInput.value.trim();
          if (!code) {
            codeField.setError(modeSecours ? 'Saisissez un code de secours.' : 'Saisissez les 6 chiffres affichés.');
            codeInput.focus();
            return;
          }
          occuper(submitBtn, async () => {
            try {
              const data = await apiAdmin('admin.verifier_code', { code, secours: modeSecours }, { skipAuthRedirect: true });
              setCsrfToken(data.csrf);
              onConnected(data);
            } catch (err) {
              if (err.status === 401) {
                etape = 'identifiants';
                modeSecours = false;
                peindre(err.message);
                return;
              }
              clear(errSlot, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
            }
          });
        },
      },
      brand,
      el(
        'div',
        {},
        el('h1', { class: 'pfa-auth-title' }, 'Code de sécurité'),
        el(
          'p',
          { class: 'pfa-auth-sub' },
          modeSecours
            ? 'Saisissez un de vos codes de secours à usage unique.'
            : 'Saisissez les 6 chiffres affichés par votre application d’authentification.'
        )
      ),
      errSlot,
      codeField.wrap,
      submitBtn,
      toggleBtn
    );

    clear(root, el('main', { class: 'pfa-auth-page' }, form));
    codeInput.focus();
  };

  peindre(message);
}
