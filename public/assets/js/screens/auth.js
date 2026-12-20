// Écrans P1/PM1 (Connexion), P2/PM2 (Inscription), P3/PM3 (Mot de passe obligatoire).
// Règle validée : 12 caractères minimum, au moins une lettre et un chiffre.

import { changePassword, login, logout, signup } from '../api.js';
import { el, formatMenuClock } from '../format.js';
import { iconCheck, iconChevronLeft, iconLock, iconLogo, iconMiniLogo, iconSearch } from '../icons.js';

function passwordRuleState(pw, oldPw = null) {
  const hasLen = pw.length >= 12;
  const hasLetterAndDigit = /\p{L}/u.test(pw) && /\d/.test(pw);
  const isDiff = oldPw === null ? true : (pw !== '' && pw !== oldPw);
  return { hasLen, hasLetterAndDigit, isDiff };
}

function makeRuleRow(label) {
  const iconWrap = el('i', {}, [iconCheck()]);
  const row = el('div', { className: 'pf-rl' }, [iconWrap, label]);
  return {
    el: row,
    setOk: (ok) => row.classList.toggle('is-ok', ok),
  };
}

function makeMinimalMenuBar(rightName = null) {
  const clockEl = el('span', { className: 'pf-mb-meta pf-tabular', textContent: formatMenuClock() });
  const timer = window.setInterval(() => {
    clockEl.textContent = formatMenuClock();
  }, 30000);

  const bar = el('header', { className: 'pf-menubar' }, [
    el('span', { className: 'pf-mb-brand' }, [iconMiniLogo(), el('b', { textContent: 'Prime Fleet' })]),
    el('span', { className: 'pf-mb-spacer' }),
    rightName ? el('span', { className: 'pf-mb-meta', textContent: rightName }) : null,
    el('span', { className: 'pf-mb-meta', 'aria-hidden': 'true' }, [iconSearch()]),
    clockEl,
  ]);

  return { bar, cleanup: () => window.clearInterval(timer) };
}

function makeDecorativeDots() {
  return el('div', { className: 'pf-dots', 'aria-hidden': 'true' }, [
    el('span', { className: 'pf-dot-btn' }),
    el('span', { className: 'pf-dot-btn is-min' }),
    el('span', { className: 'pf-dot-btn is-max' }),
  ]);
}

function makePasswordField({ id, label, placeholder = '', autocomplete = 'current-password', withToggle = false, onInput = null }) {
  const input = el('input', {
    id,
    type: 'password',
    placeholder,
    autocomplete,
    required: true,
    onInput,
  });

  const toggleBtn = withToggle
    ? el('button', {
      type: 'button',
      className: 'pf-toggle-pw',
      textContent: 'Afficher',
      onClick: () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggleBtn.textContent = show ? 'Masquer' : 'Afficher';
      },
    })
    : null;

  const desktopWrap = el('div', { className: 'pf-fld' }, [
    el('label', { for: id, textContent: label }),
    el('div', { className: 'pf-inp-wrap' }, [input, toggleBtn]),
  ]);

  return { wrap: desktopWrap, input };
}

function makeMobilePasswordField({ id, label, autocomplete = 'current-password', withToggle = false, onInput = null }) {
  const input = el('input', {
    id,
    type: 'password',
    autocomplete,
    required: true,
    onInput,
  });

  const toggleBtn = withToggle
    ? el('button', {
      type: 'button',
      className: 'pf-toggle-pw',
      textContent: 'Afficher',
      onClick: () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggleBtn.textContent = show ? 'Masquer' : 'Afficher';
      },
    })
    : null;

  const wrap = el('div', { className: 'pf-mfi' }, [
    el('label', { for: id, textContent: label }),
    el('div', { className: 'pf-mfr' }, [input, toggleBtn]),
  ]);

  return { wrap, input };
}

/**
 * Affiche Connexion (P1 / PM1) ou Inscription (P2 / PM2).
 */
export function renderAuthScreen(root, { onAuthenticated, initialMode = 'login' }) {
  let mode = initialMode;
  let cleanupClock = null;

  function clear() {
    if (cleanupClock) {
      cleanupClock();
      cleanupClock = null;
    }
    root.textContent = '';
  }

  function render() {
    clear();
    const { bar, cleanup } = makeMinimalMenuBar();
    cleanupClock = cleanup;

    const openedAt = Math.floor(Date.now() / 1000);

    if (mode === 'login') {
      // ---- Desktop P1 ----
      const dEmail = el('input', {
        id: 'pf-login-email-d',
        type: 'email',
        className: 'pf-inp is-lg',
        autocomplete: 'email',
        required: true,
      });
      const dPw = makePasswordField({
        id: 'pf-login-pw-d',
        label: 'Mot de passe',
        autocomplete: 'current-password',
        withToggle: true,
      });
      const dErr = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
      const dBtn = el('button', { type: 'submit', className: 'pf-btn is-big', textContent: 'Se connecter' });

      const dForm = el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          dErr.hidden = true;
          dBtn.disabled = true;
          try {
            const data = await login(dEmail.value.trim(), dPw.input.value, true);
            clear();
            onAuthenticated(data);
          } catch (err) {
            dErr.textContent = err.message || 'E-mail ou mot de passe incorrect.';
            dErr.hidden = false;
          } finally {
            dBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-fld' }, [el('label', { for: 'pf-login-email-d', textContent: 'Adresse e-mail' }), dEmail]),
        dPw.wrap,
        dErr,
        dBtn,
      ]);

      const desktop = el('div', { className: 'pf-desktop' }, [
        bar,
        el('main', { className: 'pf-auth-stage is-login' }, [
          el('section', { className: 'pf-auth', 'aria-label': 'Connexion' }, [
            el('header', { className: 'pf-wbar' }, [makeDecorativeDots(), el('h3', { textContent: 'Connexion' })]),
            el('div', { className: 'pf-abody' }, [
              el('div', { className: 'pf-alogo' }, [iconLogo()]),
              el('h2', { textContent: 'Bienvenue sur Prime Fleet' }),
              el('p', { className: 'pf-asub', textContent: 'Connectez-vous à l’espace de votre entreprise.' }),
              dForm,
              el('p', { className: 'pf-foot' }, [
                'Pas encore d’espace ? ',
                el('button', {
                  type: 'button',
                  className: 'pf-alink',
                  textContent: 'Créer le compte de mon entreprise',
                  onClick: () => { mode = 'signup'; render(); },
                }),
              ]),
            ]),
          ]),
        ]),
      ]);

      // ---- Mobile PM1 ----
      const mEmail = el('input', { id: 'pf-login-email-m', type: 'email', autocomplete: 'email', required: true });
      const mPw = makeMobilePasswordField({
        id: 'pf-login-pw-m',
        label: 'Mot de passe',
        autocomplete: 'current-password',
        withToggle: true,
      });
      const mErr = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
      const mBtn = el('button', { type: 'submit', className: 'pf-mcta', textContent: 'Se connecter' });

      const mForm = el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          mErr.hidden = true;
          mBtn.disabled = true;
          try {
            const data = await login(mEmail.value.trim(), mPw.input.value, true);
            clear();
            onAuthenticated(data);
          } catch (err) {
            mErr.textContent = err.message || 'E-mail ou mot de passe incorrect.';
            mErr.hidden = false;
          } finally {
            mBtn.disabled = false;
          }
        },
      }, [
        el('div', { className: 'pf-mfi' }, [
          el('label', { for: 'pf-login-email-m', textContent: 'Adresse e-mail' }),
          el('div', { className: 'pf-mfr' }, [mEmail]),
        ]),
        mPw.wrap,
        mErr,
        mBtn,
      ]);

      const mobile = el('div', { className: 'pf-mobile' }, [
        el('main', { className: 'pf-mauth' }, [
          el('div', { className: 'pf-alogo' }, [iconLogo()]),
          el('h2', { textContent: 'Bienvenue sur Prime Fleet' }),
          el('p', { className: 'pf-ms', textContent: 'Connectez-vous à l’espace de votre entreprise.' }),
          mForm,
          el('p', { className: 'pf-mfoot' }, [
            'Pas encore d’espace ?',
            el('br'),
            el('button', {
              type: 'button',
              className: 'pf-alink',
              textContent: 'Créer le compte de mon entreprise',
              onClick: () => { mode = 'signup'; render(); },
            }),
          ]),
        ]),
      ]);

      root.appendChild(desktop);
      root.appendChild(mobile);
      return;
    }

    // ---- Inscription P2 / PM2 ----
    function buildSignupForm(isMobile) {
      const p = isMobile ? 'm' : 'd';
      const companyInput = el('input', {
        id: `pf-su-company-${p}`,
        type: 'text',
        className: isMobile ? '' : 'pf-inp is-lg',
        maxLength: '120',
        required: true,
      });
      const firstInput = el('input', {
        id: `pf-su-first-${p}`,
        type: 'text',
        className: isMobile ? '' : 'pf-inp is-lg',
        maxLength: '80',
        autocomplete: 'given-name',
        required: true,
      });
      const lastInput = el('input', {
        id: `pf-su-last-${p}`,
        type: 'text',
        className: isMobile ? '' : 'pf-inp is-lg',
        maxLength: '80',
        autocomplete: 'family-name',
        required: true,
      });
      const emailInput = el('input', {
        id: `pf-su-email-${p}`,
        type: 'email',
        className: isMobile ? '' : 'pf-inp is-lg',
        maxLength: '190',
        autocomplete: 'email',
        required: true,
      });
      const honeypot = el('input', {
        type: 'text',
        name: 'website',
        tabIndex: '-1',
        autocomplete: 'off',
        className: 'pf-honeypot',
        'aria-hidden': 'true',
      });

      const rLen = makeRuleRow('12 caractères minimum');
      const rMix = makeRuleRow('Au moins une lettre et un chiffre');

      const updateRules = (val) => {
        const s = passwordRuleState(val);
        rLen.setOk(s.hasLen);
        rMix.setOk(s.hasLetterAndDigit);
      };

      const pwField = isMobile
        ? makeMobilePasswordField({
          id: `pf-su-pw-${p}`,
          label: 'Mot de passe',
          autocomplete: 'new-password',
          withToggle: true,
          onInput: (e) => updateRules(e.target.value),
        })
        : makePasswordField({
          id: `pf-su-pw-${p}`,
          label: 'Mot de passe',
          autocomplete: 'new-password',
          withToggle: true,
          onInput: (e) => updateRules(e.target.value),
        });

      const paysSelect = el('select', { id: `pf-su-pays-${p}`, className: isMobile ? 'pf-minp' : 'pf-inp' }, [
        el('option', { value: 'FR', textContent: 'France' }),
        el('option', { value: 'IT', textContent: 'Italie' }),
      ]);
      const langueSelect = el('select', { id: `pf-su-lang-${p}`, className: isMobile ? 'pf-minp' : 'pf-inp' }, [
        el('option', { value: 'fr', textContent: 'Français' }),
        el('option', { value: 'it', textContent: 'Italiano' }),
      ]);
      paysSelect.addEventListener('change', () => {
        langueSelect.value = paysSelect.value === 'IT' ? 'it' : 'fr';
      });

      const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
      const submitBtn = el('button', {
        type: 'submit',
        className: isMobile ? 'pf-mcta' : 'pf-btn is-big',
        textContent: 'Commencer l’essai gratuit',
      });

      const fieldWrap = (id, label, input) => (isMobile
        ? el('div', { className: 'pf-mfi' }, [el('label', { for: id, textContent: label }), el('div', { className: 'pf-mfr' }, [input])])
        : el('div', { className: 'pf-fld' }, [el('label', { for: id, textContent: label }), input]));

      return el('form', {
        onSubmit: async (event) => {
          event.preventDefault();
          errEl.hidden = true;
          const pwVal = pwField.input.value;
          const st = passwordRuleState(pwVal);
          if (!st.hasLen || !st.hasLetterAndDigit) {
            errEl.textContent = 'Le mot de passe doit contenir au moins 12 caractères, une lettre et un chiffre.';
            errEl.hidden = false;
            return;
          }
          submitBtn.disabled = true;
          try {
            const data = await signup({
              entreprise_nom: companyInput.value.trim(),
              pays: paysSelect.value,
              langue: langueSelect.value,
              prenom: firstInput.value.trim(),
              nom: lastInput.value.trim(),
              email: emailInput.value.trim(),
              password: pwVal,
              cgu_acceptees: true,
              website: honeypot.value,
              form_opened_at: openedAt,
            });
            clear();
            onAuthenticated(data);
          } catch (err) {
            errEl.textContent = err.message || 'Impossible de finaliser l’inscription.';
            errEl.hidden = false;
          } finally {
            submitBtn.disabled = false;
          }
        },
      }, [
        honeypot,
        el('p', { className: 'pf-sa-small', textContent: '14 jours d’essai gratuit, toutes les fonctions, sans carte bancaire.' }),
        el('div', { className: isMobile ? 'pf-mgt' : 'pf-auth-gt', textContent: 'Votre entreprise' }),
        fieldWrap(`pf-su-company-${p}`, 'Nom de l’entreprise', companyInput),
        el('div', { className: 'pf-f2' }, [
          fieldWrap(`pf-su-pays-${p}`, 'Pays', paysSelect),
          fieldWrap(`pf-su-lang-${p}`, 'Langue', langueSelect),
        ]),
        el('div', { className: isMobile ? 'pf-mgt' : 'pf-auth-gt', textContent: 'Vous, premier gestionnaire' }),
        el('div', { className: 'pf-f2' }, [
          fieldWrap(`pf-su-first-${p}`, 'Prénom', firstInput),
          fieldWrap(`pf-su-last-${p}`, 'Nom', lastInput),
        ]),
        fieldWrap(`pf-su-email-${p}`, isMobile ? 'E-mail professionnel' : 'Adresse e-mail professionnelle', emailInput),
        pwField.wrap,
        el('div', { className: 'pf-rules' }, [rLen.el, rMix.el]),
        errEl,
        submitBtn,
        el('p', {
          className: isMobile ? 'pf-mfoot' : 'pf-foot',
          textContent: 'En continuant, vous acceptez les conditions générales et la politique de confidentialité.',
        }),
      ]);
    }

    const desktopSignup = el('div', { className: 'pf-desktop' }, [
      bar,
      el('main', { className: 'pf-auth-stage is-signup' }, [
        el('section', { className: 'pf-auth is-signup', 'aria-label': 'Créer mon espace' }, [
          el('header', { className: 'pf-wbar' }, [makeDecorativeDots(), el('h3', { textContent: 'Créer mon espace' })]),
          el('div', { className: 'pf-abody is-left' }, [
            el('div', { className: 'pf-ahead' }, [
              el('div', { className: 'pf-alogo is-sm' }, [iconLogo()]),
              el('div', {}, [
                el('h2', { textContent: 'Créez l’espace de votre entreprise' }),
                el('p', { className: 'pf-asub', textContent: 'Deux minutes. Vous ajouterez ensuite vos véhicules et vos conducteurs.' }),
              ]),
            ]),
            buildSignupForm(false),
            el('p', { className: 'pf-foot' }, [
              'Déjà un espace ? ',
              el('button', {
                type: 'button',
                className: 'pf-alink',
                textContent: 'Se connecter',
                onClick: () => { mode = 'login'; render(); },
              }),
            ]),
          ]),
        ]),
      ]),
    ]);

    const mobileSignup = el('div', { className: 'pf-mobile' }, [
      el('main', { className: 'pf-mauth is-top' }, [
        el('div', { className: 'pf-mnav' }, [
          el('button', {
            type: 'button',
            className: 'pf-back',
            onClick: () => { mode = 'login'; render(); },
          }, [iconChevronLeft(), 'Connexion']),
        ]),
        el('h2', { textContent: 'Créer mon espace' }),
        el('p', { className: 'pf-ms', textContent: 'Deux minutes, puis vos véhicules et conducteurs.' }),
        buildSignupForm(true),
      ]),
    ]);

    root.appendChild(desktopSignup);
    root.appendChild(mobileSignup);
  }

  render();
}

/**
 * Écran bloquant de changement de mot de passe obligatoire (P3 / PM3).
 */
export function renderPasswordRequiredScreen(root, { user, onPasswordChanged, onLogout }) {
  root.textContent = '';
  const fullName = `${user.prenom} ${user.nom}`;
  const { bar, cleanup } = makeMinimalMenuBar(fullName);

  function buildForm(isMobile) {
    const p = isMobile ? 'm' : 'd';
    const rLen = makeRuleRow('12 caractères minimum');
    const rMix = makeRuleRow('Au moins une lettre et un chiffre');
    const rDiff = makeRuleRow('Différent du mot de passe temporaire');

    const update = () => {
      const s = passwordRuleState(newPw.input.value, oldPw.input.value);
      rLen.setOk(s.hasLen);
      rMix.setOk(s.hasLetterAndDigit);
      rDiff.setOk(s.isDiff);
    };

    const oldPw = isMobile
      ? makeMobilePasswordField({ id: `pf-pw-old-${p}`, label: 'Mot de passe temporaire', autocomplete: 'current-password', onInput: update })
      : makePasswordField({ id: `pf-pw-old-${p}`, label: 'Mot de passe temporaire', autocomplete: 'current-password', onInput: update });

    const newPw = isMobile
      ? makeMobilePasswordField({ id: `pf-pw-new-${p}`, label: 'Nouveau mot de passe', autocomplete: 'new-password', withToggle: true, onInput: update })
      : makePasswordField({ id: `pf-pw-new-${p}`, label: 'Nouveau mot de passe', autocomplete: 'new-password', withToggle: true, onInput: update });

    const confirmPw = isMobile
      ? makeMobilePasswordField({ id: `pf-pw-cfm-${p}`, label: 'Confirmer', autocomplete: 'new-password' })
      : makePasswordField({ id: `pf-pw-cfm-${p}`, label: 'Confirmer le nouveau mot de passe', autocomplete: 'new-password' });

    const errEl = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const btn = el('button', {
      type: 'submit',
      className: isMobile ? 'pf-mcta' : 'pf-btn is-big',
      textContent: 'Enregistrer et continuer',
    });

    return el('form', {
      onSubmit: async (event) => {
        event.preventDefault();
        errEl.hidden = true;
        const s = passwordRuleState(newPw.input.value, oldPw.input.value);
        if (!s.hasLen || !s.hasLetterAndDigit) {
          errEl.textContent = 'Le mot de passe doit contenir au moins 12 caractères, une lettre et un chiffre.';
          errEl.hidden = false;
          return;
        }
        if (!s.isDiff) {
          errEl.textContent = 'Le nouveau mot de passe doit être différent du mot de passe temporaire.';
          errEl.hidden = false;
          return;
        }
        if (newPw.input.value !== confirmPw.input.value) {
          errEl.textContent = 'Les deux nouveaux mots de passe ne correspondent pas.';
          errEl.hidden = false;
          return;
        }
        btn.disabled = true;
        try {
          const data = await changePassword(oldPw.input.value, newPw.input.value);
          cleanup();
          onPasswordChanged(data);
        } catch (err) {
          errEl.textContent = err.message || 'Impossible de modifier le mot de passe.';
          errEl.hidden = false;
        } finally {
          btn.disabled = false;
        }
      },
    }, [
      oldPw.wrap,
      newPw.wrap,
      confirmPw.wrap,
      el('div', { className: 'pf-rules' }, [rLen.el, rMix.el, rDiff.el]),
      errEl,
      btn,
    ]);
  }

  const doLogout = async () => {
    try {
      await logout();
    } finally {
      cleanup();
      onLogout();
    }
  };

  const desktop = el('div', { className: 'pf-desktop' }, [
    bar,
    el('main', { className: 'pf-auth-stage is-password' }, [
      el('section', { className: 'pf-auth is-password', 'aria-label': 'Mot de passe' }, [
        el('header', { className: 'pf-wbar' }, [makeDecorativeDots(), el('h3', { textContent: 'Mot de passe' })]),
        el('div', { className: 'pf-abody' }, [
          el('div', { className: 'pf-aic' }, [iconLock()]),
          el('h2', { textContent: 'Choisissez votre mot de passe' }),
          el('p', {
            className: 'pf-asub',
            textContent: 'Le mot de passe temporaire remis par votre gestionnaire ne sert qu’une fois. Choisissez le vôtre pour continuer.',
          }),
          buildForm(false),
          el('p', { className: 'pf-foot' }, [
            el('button', { type: 'button', className: 'pf-alink', textContent: 'Se déconnecter', onClick: doLogout }),
          ]),
        ]),
      ]),
    ]),
  ]);

  const mobile = el('div', { className: 'pf-mobile' }, [
    el('main', { className: 'pf-mauth' }, [
      el('div', { className: 'pf-aic' }, [iconLock()]),
      el('h2', { className: 'is-pw', textContent: 'Choisissez votre mot de passe' }),
      el('p', {
        className: 'pf-ms',
        textContent: 'Le mot de passe temporaire ne sert qu’une fois. Choisissez le vôtre pour continuer.',
      }),
      buildForm(true),
      el('p', { className: 'pf-mfoot' }, [
        el('button', { type: 'button', className: 'pf-alink', textContent: 'Se déconnecter', onClick: doLogout }),
      ]),
    ]),
  ]);

  root.appendChild(desktop);
  root.appendChild(mobile);
}
