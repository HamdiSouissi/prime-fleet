// Connexion, inscription, mot de passe oublié, nouveau mot de passe et premier mot de passe (028 à 033, 185, 203, 275, 276, 290, 291).

import { changePassword, confirmEmail, forgotPassword, login, readResetLink, resetPassword, signup } from '../api.js';
import { barreDeMenus } from '../bureau.js';
import { afficherErreurServeur, app, erreurEmail, erreurNomPersonne, h, ico, occuper, toast } from '../ui.js';

const SIGNATURE = 'Développé par Prime Vision Solutions · 2026';
let numero = 0;
let controleur = null;

/** Pose le fond, la barre de menus et la carte de verre. Renvoie de quoi quitter l'écran. */
function poser(root, carte, titre) {
  controleur?.abort();
  controleur = new AbortController();
  root.replaceChildren(
    h('div fond', { 'aria-hidden': 'true' }),
    h('div entree-barre', barreDeMenus({ signal: controleur.signal })),
    h('main entree mac', { 'aria-label': titre }, carte),
  );
  if (matchMedia('(min-width: 1000px)').matches) carte.querySelector('input:not([tabindex="-1"])')?.focus({ preventScroll: true });
}

function quitter(root) {
  controleur?.abort();
  controleur = null;
  root.replaceChildren();
}

function entete(titre, texte, icone = null, petit = false) {
  return h('div fx col ac gap-5 tc mb-6',
    icone || h('span app a-pf w-76 h-76 r-20', ico('logo-volant')),
    h(`h1 ${petit ? 'fs-25' : 'fs-26'} lh-1_15 fw-700 ls-n0_025em mt-11`, titre),
    h(`p ${petit ? 'fs-14' : 'fs-14_5'} lh-1_4 c-3F4756 bal`, texte));
}

export function champ(libelle, attrs, bouton = false) {
  numero += 1;
  const id = `pf-e-${numero}`;
  const input = h(`input${bouton ? ' pr-92' : ''}`, { id, 'aria-invalid': 'false', autocapitalize: 'none', ...attrs });
  const zone = bouton ? h('span rel fx', input, h('button sh', {
    'aria-pressed': 'false',
    'aria-controls': id,
    onClick: (e) => {
      const montrer = input.type === 'password';
      input.type = montrer ? 'text' : 'password';
      e.currentTarget.textContent = montrer ? 'Masquer' : 'Afficher';
      e.currentTarget.setAttribute('aria-pressed', String(montrer));
    },
  }, 'Afficher')) : input;
  const message = h('span er', { id: `${id}-m`, role: 'alert' });
  const el = h('div gf', h('label', { for: id }, libelle), zone, message);
  const erreur = (texte) => {
    message.textContent = texte || '';
    input.setAttribute('aria-invalid', String(Boolean(texte)));
    if (texte) input.setAttribute('aria-describedby', message.id);
    else input.removeAttribute('aria-describedby');
  };
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true' && typeof el._regle === 'function') erreur(el._regle(input.value));
    else erreur('');
  });
  input.addEventListener('blur', (ev) => {
    if (ev.relatedTarget?.matches?.('button[data-principal], button[type="submit"], button.pf-go, button.pf-b.pf-k, button.pf-cta')) return;
    if (typeof el._regle === 'function' && input.value !== '') erreur(el._regle(input.value));
  });
  return { el, input, erreur, verifier: (r) => { el._regle = r; }, get valeur() { return input.value; } };
}

const champEmail = (valeur = '') => champ('E-mail', { type: 'email', name: 'email', autocomplete: 'username', inputmode: 'email', maxlength: 190, placeholder: 'prenom@entreprise.fr', value: valeur });

/** Bandeau rouge de 030, placé sous l'en-tête. */
function bandeau() {
  const el = h('div r-16 bg-FDE8E9 p-11-16 c-A80F1C fs-14 fw-600 tc', { role: 'alert', hidden: true });
  return { el, dire: (t) => { el.textContent = t || ''; el.hidden = !t; } };
}

const lien = (texte, action) => h('button fw-650', { onClick: action }, texte);

/** Lignes de contrôle du mot de passe : coche verte quand la règle est respectée. */
function regles(textes) {
  const lignes = textes.map((t) => {
    const marque = h('span mut fx', ico('coche', 15, 3));
    const etat = h('span lecteur');
    return { marque, etat, el: h('div fx ac gap-8 mw0', marque, h('span', t, etat)) };
  });
  return {
    el: h('div fx col gap-6 fs-13_5 p-0-4', lignes.map((l) => l.el)),
    maj: (etats) => lignes.forEach((l, i) => {
      l.marque.classList.toggle('pf-grn', etats[i]);
      l.marque.classList.toggle('pf-mut', !etats[i]);
      l.etat.textContent = etats[i] ? ' : respecté' : ' : à respecter';
    }),
  };
}

const longueurOk = (v) => Array.from(v).length >= 12;
const melangeOk = (v) => /\p{L}/u.test(v) && /\d/.test(v);
const MSG_REGLES = 'Le mot de passe doit contenir au moins 12 caractères, une lettre et un chiffre.';

function formulaire(classes, bouton, envoyer, ...contenu) {
  return h(`form gcard ${classes}`, {
    novalidate: '',
    onSubmit: (e) => {
      e.preventDefault();
      occuper(bouton, envoyer);
    },
  }, contenu);
}

/** Affiche la connexion, ou l'écran demandé : mode « login », « signup », « forgot » ou « reset ». */
export function renderAuthScreen(root, { onAuthenticated, initialMode = 'login', jeton = '' }) {
  const entrer = (data) => { quitter(root); onAuthenticated(data); };

  function connexion(emailInitial = '', message = '') {
    const email = champEmail(emailInitial);
    const mdp = champ('Mot de passe', { type: 'password', name: 'password', autocomplete: 'current-password', placeholder: '••••••••' }, true);
    const rester = h('input w-17 h-17 m-0 accent-0E0F11', { type: 'checkbox', checked: true });
    const avis = bandeau();
    avis.dire(message);
    const bouton = h('button cta', { type: 'submit' }, 'Se connecter');
    const carte = formulaire('', bouton, async () => {
      avis.dire('');
      if (!email.valeur.trim() || !mdp.valeur) {
        if (!email.valeur.trim()) email.erreur('Indiquez l’adresse e-mail.');
        if (!mdp.valeur) mdp.erreur('Renseignez votre mot de passe.');
        const premier = !email.valeur.trim() ? [email, 'Indiquez l’adresse e-mail.'] : [mdp, 'Renseignez votre mot de passe.'];
        premier[0].input.focus();
        toast('erreur', premier[1]);
        return;
      }
      try {
        entrer(await login(email.valeur.trim(), mdp.valeur, rester.checked));
      } catch (err) {
        if (err.code === 'LOGIN_REFUSED') mdp.input.setAttribute('aria-invalid', 'true');
        const place = afficherErreurServeur(err, { email, password: mdp }, { defaut: err.message });
        if (!place) {
          avis.dire(err.message);
          mdp.input.focus();
        }
      }
    },
    entete('Prime Fleet', 'Connectez-vous à votre espace'),
    avis.el, email.el, mdp.el,
    h('div fx jb ac fs-13_5 p-0-4 mnh-28',
      h('label fx ac gap-8', rester, 'Rester connecté'),
      lien('Mot de passe oublié\u00a0?', () => oubli(email.valeur.trim()))),
    bouton,
    h('p tc fs-14 c-3F4756', 'Pas encore de compte ? ', lien('Créer mon espace', () => inscription())),
    h('p tc fs-12_5 c-4A5568', SIGNATURE));
    poser(root, carte, 'Connexion');
  }

  function inscription() {
    const ouvertA = Math.floor(Date.now() / 1000);
    const entreprise = champ('Nom de l’entreprise', { type: 'text', name: 'organization', autocomplete: 'organization', autocapitalize: 'words', maxlength: 120, placeholder: 'Transports Martin' });
    const prenom = champ('Prénom', { type: 'text', name: 'given-name', autocomplete: 'given-name', autocapitalize: 'words', maxlength: 80, placeholder: 'Camille' });
    const nom = champ('Nom', { type: 'text', name: 'family-name', autocomplete: 'family-name', autocapitalize: 'words', maxlength: 80, placeholder: 'Martin' });
    const email = champEmail();
    const mdp = champ('Mot de passe', { type: 'password', name: 'new-password', autocomplete: 'new-password', placeholder: '12 caractères minimum' }, true);
    const rEnt = (v) => (String(v).trim().length < 2 ? 'Indiquez le nom de l’entreprise.' : '');
    const rPre = (v) => erreurNomPersonne(v, { libelle: 'Le prénom' }) || '';
    const rNom = (v) => erreurNomPersonne(v, { libelle: 'Le nom' }) || '';
    const rEmail = (v) => erreurEmail(v) || '';
    const rMdp = (v) => (longueurOk(v) && melangeOk(v) ? '' : MSG_REGLES);
    entreprise.verifier(rEnt); prenom.verifier(rPre); nom.verifier(rNom); email.verifier(rEmail); mdp.verifier(rMdp);
    // Champ piège : invisible pour une personne, rempli par les robots.
    const piege = h('input honeypot', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const avis = bandeau();
    const bouton = h('button cta', { type: 'submit' }, 'Commencer l’essai gratuit');
    const { cgu, confidentialite, mentions } = document.getElementById('app').dataset;
    const externe = (texte, url) => (url ? h('a fw-650', { href: url, target: '_blank', rel: 'noopener' }, texte) : h('b fw-650', texte));

    const carte = formulaire('gcard-l', bouton, async () => {
      avis.dire('');
      const checks = [[entreprise, rEnt(entreprise.valeur)], [prenom, rPre(prenom.valeur)], [nom, rNom(nom.valeur)], [email, rEmail(email.valeur)], [mdp, rMdp(mdp.valeur)]];
      checks.forEach(([c, msg]) => c.erreur(msg));
      const premier = checks.find(([, msg]) => Boolean(msg));
      if (premier) {
        premier[0].input.focus();
        toast('erreur', premier[1]);
        return;
      }
      try {
        await signup({
          entreprise_nom: entreprise.valeur.trim(),
          prenom: prenom.valeur.trim(),
          nom: nom.valeur.trim(),
          email: email.valeur.trim(),
          password: mdp.valeur,
          cgu_acceptees: true,
          website: piege.value,
          form_opened_at: ouvertA,
        });
        aConfirmer(email.valeur.trim(), mdp.valeur);
      } catch (err) {
        const place = afficherErreurServeur(err, { entreprise_nom: entreprise, prenom, nom, email, password: mdp }, { defaut: 'Impossible de finaliser l’inscription.' });
        if (!place) avis.dire(err.message || 'Impossible de finaliser l’inscription.');
      }
    },
    piege,
    entete('Créer mon espace', '14 jours gratuits, sans carte bancaire'),
    avis.el, entreprise.el,
    h('div gd gc-1fr-1fr gap-12', prenom.el, nom.el),
    email.el, mdp.el, bouton,
    h('p tc fs-13 lh-1_4 c-3F4756 bal', 'En continuant, vous acceptez les ', externe('conditions', cgu), ' et la ', externe('confidentialité', confidentialite), '. ', externe('Mentions légales', mentions), '.'),
    h('p tc fs-14 c-3F4756', 'Déjà un compte ? ', lien('Se connecter', () => connexion())));
    poser(root, carte, 'Créer mon espace');
  }

  function oubli(emailInitial = '', message = '') {
    const email = champEmail(emailInitial);
    email.verifier((v) => erreurEmail(v) || '');
    const avis = bandeau();
    avis.dire(message);
    const bouton = h('button cta', { type: 'submit' }, 'Envoyer le lien');
    const carte = formulaire('', bouton, async () => {
      avis.dire('');
      const faux = erreurEmail(email.valeur);
      email.erreur(faux);
      if (faux) {
        email.input.focus();
        toast('erreur', faux);
        return;
      }
      try {
        await forgotPassword(email.valeur.trim());
        envoye(email.valeur.trim());
      } catch (err) {
        const place = afficherErreurServeur(err, { email }, { defaut: err.message });
        if (!place) avis.dire(err.message);
      }
    },
    entete('Mot de passe oublié\u00a0?', 'Indiquez votre e-mail. Vous recevrez un lien pour en choisir un nouveau.'),
    avis.el, email.el, bouton,
    h('p tc fs-14', lien('Revenir à la connexion', () => connexion(email.valeur.trim()))),
    h('p tc fs-12_5 c-4A5568', SIGNATURE));
    poser(root, carte, 'Mot de passe oublié');
  }

  /** Après l'inscription : même écran que « Lien envoyé ». Renvoyer passe par la connexion, qui réexpédie le lien.
      Le texte et la réaction restent les mêmes si l'adresse avait déjà un compte. */
  function aConfirmer(adresse, motDePasse) {
    envoye(adresse, `Un lien vient de partir à ${adresse}. Il est valable 1 heure.`, async () => {
      try {
        entrer(await login(adresse, motDePasse));
      } catch (err) {
        if (err.code !== 'EMAIL_NON_CONFIRME' && err.code !== 'LOGIN_REFUSED') throw err;
      }
    });
  }

  async function confirmation(code) {
    try {
      const { email } = await confirmEmail(code);
      connexion(email);
      toast('reussite', 'Adresse confirmée');
    } catch (err) {
      connexion('', err.message);
    }
  }

  function envoye(adresse, texte = `Si un compte existe pour ${adresse}, un lien vient de partir. Il est valable 1 heure.`, relancer = () => forgotPassword(adresse)) {
    const avis = bandeau();
    const renvoyer = h('button lk fs-14', {
      disabled: true,
      onClick: () => occuper(renvoyer, async () => {
        avis.dire('');
        try {
          await relancer();
          patienter();
        } catch (err) {
          avis.dire(err.message);
        }
      }),
    }, 'Renvoyer le lien');
    let minuteur = 0;
    const patienter = () => {
      renvoyer.disabled = true;
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { renvoyer.disabled = false; }, 60000);
    };
    const carte = h('div gcard',
      entete('Lien envoyé', texte, app('a-cou w-64 h-64 r-19', 'ico-valide')),
      avis.el,
      h('button cta', { onClick: () => connexion(adresse) }, 'Revenir à la connexion'),
      renvoyer);
    poser(root, carte, 'Lien envoyé');
    carte.querySelector('h1').setAttribute('role', 'status');
    patienter();
  }

  async function nouveau(code) {
    let adresse;
    try {
      ({ email: adresse } = await readResetLink(code));
    } catch (err) {
      oubli('', err.message);
      return;
    }
    const mdp = champ('Nouveau mot de passe', { type: 'password', name: 'new-password', autocomplete: 'new-password' }, true);
    const confirme = champ('Confirmer le nouveau mot de passe', { type: 'password', name: 'confirm-password', autocomplete: 'new-password' });
    const suivi = regles(['12 caractères minimum', 'Au moins une lettre et un chiffre']);
    const maj = () => suivi.maj([longueurOk(mdp.valeur), melangeOk(mdp.valeur)]);
    mdp.input.addEventListener('input', maj);
    maj();
    const avis = bandeau();
    const bouton = h('button cta', { type: 'submit' }, 'Enregistrer et me connecter');
    const carte = formulaire('', bouton, async () => {
      avis.dire('');
      if (!controler(mdp, confirme)) return;
      try {
        const data = await resetPassword(code, mdp.valeur);
        if (data.connecte) entrer(data);
        else connexion(adresse);
      } catch (err) {
        if (err.code === 'DOMAIN_ERROR') oubli(adresse, err.message);
        else {
          const place = afficherErreurServeur(err, { password: mdp }, { defaut: err.message });
          if (!place) avis.dire(err.message);
        }
      }
    },
    entete('Nouveau mot de passe', `Choisissez un nouveau mot de passe pour ${adresse}.`, app('a-fac w-64 h-64 r-19', 'ico-cadenas')),
    avis.el,
    h('input honeypot', { type: 'email', name: 'email', autocomplete: 'username', value: adresse, tabindex: '-1', 'aria-hidden': 'true', readonly: '' }),
    mdp.el, confirme.el, suivi.el, bouton);
    poser(root, carte, 'Nouveau mot de passe');
  }

  if (initialMode === 'reset') return nouveau(jeton);
  if (initialMode === 'confirm') return confirmation(jeton);
  if (initialMode === 'signup') inscription();
  else if (initialMode === 'forgot') oubli();
  else connexion();
  return Promise.resolve();
}

/** Règles communes aux deux écrans de changement ; place le message sous le champ concerné. */
function controler(mdp, confirme, ancien = null) {
  let faux = null;
  let msg = '';
  if (!longueurOk(mdp.valeur) || !melangeOk(mdp.valeur)) {
    msg = MSG_REGLES;
    mdp.erreur(msg);
    faux = mdp;
  } else if (ancien && ancien.valeur === mdp.valeur) {
    msg = 'Le nouveau mot de passe doit être différent du mot de passe temporaire.';
    mdp.erreur(msg);
    faux = mdp;
  } else if (mdp.valeur !== confirme.valeur) {
    msg = 'Les deux nouveaux mots de passe ne correspondent pas.';
    confirme.erreur(msg);
    faux = confirme;
  }
  if (faux) {
    faux.input.focus();
    toast('erreur', msg);
  }
  return !faux;
}

/** Premier mot de passe (185, 203) : écran bloquant tant que le mot de passe temporaire est actif. */
export function renderPasswordRequiredScreen(root, { onPasswordChanged, seDeconnecter }) {
  const ancien = champ('Mot de passe temporaire', { type: 'password', name: 'password', autocomplete: 'current-password' });
  const mdp = champ('Nouveau mot de passe', { type: 'password', name: 'new-password', autocomplete: 'new-password' }, true);
  const confirme = champ('Confirmer le nouveau mot de passe', { type: 'password', name: 'confirm-password', autocomplete: 'new-password' });
  const suivi = regles(['12 caractères minimum', 'Au moins une lettre et un chiffre', 'Différent du mot de passe temporaire']);
  const maj = () => suivi.maj([longueurOk(mdp.valeur), melangeOk(mdp.valeur), mdp.valeur !== '' && mdp.valeur !== ancien.valeur]);
  ancien.input.addEventListener('input', maj);
  mdp.input.addEventListener('input', maj);
  maj();
  const avis = bandeau();
  const bouton = h('button go h-50 r-25 fs-16 jc', { type: 'submit' }, 'Enregistrer et continuer');
  const carte = formulaire('gcard-l gcard-s', bouton, async () => {
    avis.dire('');
    if (!ancien.valeur) {
      const msg = 'Indiquez le mot de passe temporaire.';
      ancien.erreur(msg);
      ancien.input.focus();
      toast('erreur', msg);
      return;
    }
    if (!controler(mdp, confirme, ancien)) return;
    try {
      const data = await changePassword(ancien.valeur, mdp.valeur);
      quitter(root);
      onPasswordChanged(data);
    } catch (err) {
      const place = afficherErreurServeur(err, { current_password: ancien, new_password: mdp, password: mdp }, { defaut: 'Impossible de modifier le mot de passe.' });
      if (!place) avis.dire(err.message || 'Impossible de modifier le mot de passe.');
    }
  },
  entete('Choisissez votre mot de passe', 'Le mot de passe temporaire remis par votre gestionnaire ne sert qu’une fois. Choisissez le vôtre pour continuer.', app('a-fac w-64 h-64 r-19', 'ico-cadenas'), true),
  avis.el, ancien.el, mdp.el, confirme.el, suivi.el, bouton,
  h('button lk fs-14', {
    onClick: async () => {
      await seDeconnecter();
    },
  }, 'Se déconnecter'));
  poser(root, carte, 'Choisissez votre mot de passe');
}
