// Écrans 344 (onglet Comptes), 358 (menu Actions), 359 (ajouter), 360 (modifier), 361/362 (lien mdp), 363 (supprimer).

import { apiAdmin } from '../api.js';
import { avatar, champ, clear, connexionFr, el, icon, occuper, ouvrirDialog, pagination, pastille, toast } from '../ui.js';

function ouvrirAjouterCompte(entreprise, { onDone }) {
  const roleSel = el(
    'select',
    { class: 'pfa-select' },
    el('option', { value: 'gestionnaire' }, 'Gestionnaire'),
    el('option', { value: 'conducteur' }, 'Conducteur')
  );
  const prenom = champ('Prénom', el('input', { type: 'text', class: 'pfa-input', maxlength: 80 }), { id: 'pfa-u-prenom' });
  const nom = champ('Nom', el('input', { type: 'text', class: 'pfa-input', maxlength: 80 }), { id: 'pfa-u-nom' });
  const email = champ('E-mail', el('input', { type: 'email', class: 'pfa-input', maxlength: 190 }), { id: 'pfa-u-email' });
  const tel = champ('Téléphone (facultatif)', el('input', { type: 'tel', class: 'pfa-input', maxlength: 40 }), { id: 'pfa-u-tel' });
  const hint = el('p', { class: 'pfa-field-hint' }, 'La personne reçoit un e-mail pour choisir son mot de passe.');
  prenom.input.addEventListener('input', () => {
    const p = prenom.input.value.trim();
    hint.textContent = p ? `${p} reçoit un e-mail pour choisir son mot de passe.` : 'La personne reçoit un e-mail pour choisir son mot de passe.';
  });
  const errBox = el('div', {});
  const champsMap = { prenom, nom, email, telephone: tel };

  const form = el(
    'form',
    { class: 'pfa-form-stack', novalidate: true },
    errBox,
    champ('Rôle', roleSel, { id: 'pfa-u-role' }).wrap,
    el('div', { class: 'pfa-form-grid' }, prenom.wrap, nom.wrap),
    email.wrap,
    tel.wrap,
    hint
  );
  const submitBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Ajouter le compte');
  const d = ouvrirDialog({
    titre: 'Ajouter un compte',
    drawer: true,
    corps: form,
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      submitBtn,
    ],
  });

  const soumettre = () => {
    Object.values(champsMap).forEach((c) => c.setError(null));
    clear(errBox);
    const payload = {
      entrepriseId: entreprise.id,
      role: roleSel.value,
      prenom: prenom.input.value.trim(),
      nom: nom.input.value.trim(),
      email: email.input.value.trim(),
      telephone: tel.input.value.trim(),
    };
    if (!payload.prenom) { prenom.setError('Saisissez le prénom.'); prenom.input.focus(); return; }
    if (!payload.nom) { nom.setError('Saisissez le nom.'); nom.input.focus(); return; }
    if (!payload.email) { email.setError('Saisissez l’adresse e-mail.'); email.input.focus(); return; }

    occuper(submitBtn, async () => {
      try {
        const res = await apiAdmin('admin.comptes.creer', payload);
        d.fermer();
        toast(res.emailEnvoye ? 'Compte ajouté et invitation envoyée' : 'Compte ajouté');
        onDone?.();
      } catch (err) {
        if (err.status === 409) {
          email.setError(err.message);
          email.input.focus();
        } else if (err.details?.champ && champsMap[err.details.champ]) {
          champsMap[err.details.champ].setError(err.message);
        } else {
          clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
        }
      }
    });
  };
  submitBtn.addEventListener('click', soumettre);
  form.addEventListener('submit', (e) => { e.preventDefault(); soumettre(); });
  prenom.input.focus();
}

function ouvrirModifierCompte(entreprise, compte, { onDone }) {
  const roleSel = el(
    'select',
    { class: 'pfa-select' },
    el('option', { value: 'gestionnaire', selected: compte.role === 'gestionnaire' }, 'Gestionnaire'),
    el('option', { value: 'conducteur', selected: compte.role === 'conducteur' }, 'Conducteur')
  );
  const prenom = champ('Prénom', el('input', { type: 'text', class: 'pfa-input', value: compte.prenom, maxlength: 80 }), { id: 'pfa-eu-prenom' });
  const nom = champ('Nom', el('input', { type: 'text', class: 'pfa-input', value: compte.nom, maxlength: 80 }), { id: 'pfa-eu-nom' });
  const email = champ('E-mail', el('input', { type: 'email', class: 'pfa-input', value: compte.email, maxlength: 190 }), { id: 'pfa-eu-email' });
  const tel = champ('Téléphone (facultatif)', el('input', { type: 'tel', class: 'pfa-input', value: compte.telephone || '', maxlength: 40 }), { id: 'pfa-eu-tel' });
  const emailAlert = el('div', { class: 'pfa-alert pfa-alert-warning', hidden: true });
  const errBox = el('div', {});

  const majAlerteEmail = () => {
    const modifie = email.input.value.trim().toLowerCase() !== String(compte.email).toLowerCase();
    emailAlert.hidden = !modifie;
    if (modifie) {
      emailAlert.textContent = `L’e-mail change : ${compte.prenom} devra utiliser la nouvelle adresse pour se connecter.`;
    }
  };
  email.input.addEventListener('input', majAlerteEmail);

  const form = el(
    'form',
    { class: 'pfa-form-stack', novalidate: true },
    errBox,
    champ('Rôle', roleSel, { id: 'pfa-eu-role' }).wrap,
    el('div', { class: 'pfa-form-grid' }, prenom.wrap, nom.wrap),
    email.wrap,
    tel.wrap,
    emailAlert
  );
  const saveBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Enregistrer');
  const d = ouvrirDialog({
    titre: `Modifier le compte de ${compte.nomComplet}`,
    drawer: true,
    corps: form,
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      saveBtn,
    ],
  });

  const soumettre = () => {
    email.setError(null);
    clear(errBox);
    occuper(saveBtn, async () => {
      try {
        await apiAdmin('admin.comptes.modifier', {
          entrepriseId: entreprise.id,
          id: compte.id,
          role: roleSel.value,
          prenom: prenom.input.value.trim(),
          nom: nom.input.value.trim(),
          email: email.input.value.trim(),
          telephone: tel.input.value.trim(),
        });
        d.fermer();
        toast('Compte modifié');
        onDone?.();
      } catch (err) {
        if (err.status === 409 && err.message.includes('e-mail')) {
          email.setError(err.message);
        } else {
          clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
        }
      }
    });
  };
  saveBtn.addEventListener('click', soumettre);
  form.addEventListener('submit', (e) => { e.preventDefault(); soumettre(); });
}

function ouvrirEnvoyerLien(entreprise, compte) {
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Envoyer le lien');
  const d = ouvrirDialog({
    titre: `Envoyer un lien à ${compte.nomComplet} ?`,
    corps: [
      el('p', {}, 'Un e-mail part à ', el('b', {}, compte.email), ' pour choisir un nouveau mot de passe. Le lien reste valable une heure.'),
      errBox,
    ],
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      btn,
    ],
  });
  btn.addEventListener('click', () => {
    clear(errBox);
    occuper(btn, async () => {
      try {
        await apiAdmin('admin.comptes.lien_mdp', { entrepriseId: entreprise.id, id: compte.id });
        d.fermer();
        toast(`Lien envoyé à ${compte.nomComplet}. Il reste valable une heure.`);
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}

function ouvrirSupprimerCompte(entreprise, compte, { onDone }) {
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-danger' }, 'Supprimer');
  const d = ouvrirDialog({
    titre: `Supprimer le compte de ${compte.nomComplet} ?`,
    corps: [
      el('p', {}, 'Ses affectations, ses échéances et les anomalies qu’il a signalées sont effacées. Ses factures et ses relevés restent, sans son nom. Cette action est définitive.'),
      el('p', { class: 'pfa-muted' }, 'Pour tout garder, désactivez plutôt le compte.'),
      errBox,
    ],
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      btn,
    ],
  });
  btn.addEventListener('click', () => {
    clear(errBox);
    occuper(btn, async () => {
      try {
        await apiAdmin('admin.comptes.supprimer', { entrepriseId: entreprise.id, id: compte.id });
        d.fermer();
        toast('Compte supprimé');
        onDone?.();
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}

/** Menu déroulant « Actions » utilisable au clavier (358). */
function creerMenuActions(entreprise, compte, { onChanged, demarrerConsultation }) {
  const wrap = el('div', { class: 'pfa-menu-wrap' });
  const toggleBtn = el('button', { type: 'button', class: 'pfa-btn-link pfa-actions-bouton', 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, 'Actions', icon('chevron-bas', 14));
  let menuEl = null;

  // Position fixe : le menu sort du cadre défilant du tableau et s'ouvre vers le haut s'il manque de place.
  const placer = () => {
    const b = toggleBtn.getBoundingClientRect();
    const dessous = b.bottom + 6;
    const haut = dessous + menuEl.offsetHeight + 8 <= window.innerHeight ? dessous : Math.max(8, b.top - 6 - menuEl.offsetHeight);
    menuEl.style.setProperty('top', `${haut}px`);
    menuEl.style.setProperty('right', `${Math.max(8, document.documentElement.clientWidth - b.right)}px`);
  };
  const fermerSiDefile = () => fermer();

  const fermer = () => {
    if (menuEl) {
      window.removeEventListener('scroll', fermerSiDefile, true);
      window.removeEventListener('resize', fermerSiDefile);
      menuEl.remove();
      menuEl = null;
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  };

  const docClick = (e) => {
    if (menuEl && !wrap.contains(e.target)) fermer();
  };
  document.addEventListener('click', docClick);

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuEl) { fermer(); return; }

    const items = [
      { label: 'Modifier', action: () => ouvrirModifierCompte(entreprise, compte, { onDone: onChanged }) },
    ];
    if (compte.actif && entreprise.etat?.code !== 'gelee') {
      items.push({ label: 'Envoyer un lien de mot de passe', action: () => ouvrirEnvoyerLien(entreprise, compte) });
      if (demarrerConsultation) {
        items.push({ label: `Voir en tant que ${compte.prenom}`, action: () => demarrerConsultation(entreprise, compte) });
      }
    }
    items.push({
      label: compte.actif ? 'Désactiver' : 'Réactiver',
      action: async () => {
        try {
          await apiAdmin(compte.actif ? 'admin.comptes.desactiver' : 'admin.comptes.reactiver', { entrepriseId: entreprise.id, id: compte.id });
          toast(compte.actif ? 'Compte désactivé' : 'Compte réactivé');
          onChanged?.();
        } catch (err) {
          toast(err.message, 'error');
        }
      },
    });
    items.push({ sep: true });
    items.push({ label: 'Supprimer', danger: true, action: () => ouvrirSupprimerCompte(entreprise, compte, { onDone: onChanged }) });

    menuEl = el(
      'div',
      { class: 'pfa-menu', role: 'menu' },
      items.map((it) => {
        if (it.sep) return el('div', { class: 'pfa-menu-sep', role: 'separator' });
        return el(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            class: `pfa-menu-item${it.danger ? ' pfa-menu-item-danger' : ''}`,
            onClick: () => { fermer(); it.action(); },
          },
          it.label
        );
      })
    );

    menuEl.addEventListener('keydown', (ev) => {
      const btns = Array.from(menuEl.querySelectorAll('[role="menuitem"]'));
      const idx = btns.indexOf(document.activeElement);
      if (ev.key === 'Escape') { fermer(); toggleBtn.focus(); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); btns[(idx + 1) % btns.length]?.focus(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); btns[(idx - 1 + btns.length) % btns.length]?.focus(); }
    });

    wrap.appendChild(menuEl);
    placer();
    toggleBtn.setAttribute('aria-expanded', 'true');
    menuEl.querySelector('[role="menuitem"]')?.focus({ preventScroll: true });
    window.addEventListener('scroll', fermerSiDefile, true);
    window.addEventListener('resize', fermerSiDefile);
  });

  wrap.appendChild(toggleBtn);
  return wrap;
}

/** Écran 344 : onglet Comptes. */
export function renderComptesTab(container, fiche, { onChanged, signal, demarrerConsultation = null }) {
  const filtres = { recherche: '', role: '', page: 1 };
  let timer = null;
  let reqCtrl = null;

  const searchInput = el('input', { type: 'search', class: 'pfa-input', placeholder: 'Nom ou e-mail', 'aria-label': 'Rechercher un compte' });
  const roleSelect = el(
    'select',
    { class: 'pfa-select', 'aria-label': 'Filtrer par rôle' },
    el('option', { value: '' }, 'Tous les rôles'),
    el('option', { value: 'gestionnaire' }, 'Gestionnaire'),
    el('option', { value: 'conducteur' }, 'Conducteur')
  );
  const card = el('div', { class: 'pfa-card' });

  const charger = async () => {
    if (reqCtrl) reqCtrl.abort();
    reqCtrl = new AbortController();
    try {
      const data = await apiAdmin(
        'admin.comptes.lister',
        { entrepriseId: fiche.id, recherche: filtres.recherche, role: filtres.role, page: filtres.page, parPage: 20 },
        { signal: reqCtrl.signal }
      );
      if (signal.aborted) return;

      const items = data.items || [];
      if (items.length === 0) {
        clear(card, el('div', { class: 'pfa-table-empty' }, filtres.recherche || filtres.role ? 'Aucun résultat' : 'Aucun compte'));
        return;
      }

      const rows = items.map((c) => el(
        'tr',
        {},
        el('th', { scope: 'row' }, el('div', { class: 'pfa-entity' }, avatar(c.nomComplet, { round: true }), el('span', { class: 'pfa-entity-name' }, c.nomComplet))),
        el('td', {}, c.email),
        el('td', {}, c.role === 'gestionnaire' ? 'Gestionnaire' : 'Conducteur'),
        el('td', { class: 'pfa-nowrap' }, connexionFr(c.derniereConnexion)),
        el('td', {}, c.actif ? pastille('Actif', 'green') : pastille('Désactivé', 'gray')),
        el('td', { class: 'pfa-right' }, creerMenuActions(fiche, c, { onChanged: () => { charger(); onChanged?.(); }, demarrerConsultation }))
      ));

      clear(
        card,
        el(
          'div',
          { class: 'pfa-table-wrap' },
          el(
            'table',
            { class: 'pfa-table' },
            el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Nom'), el('th', { scope: 'col' }, 'E-mail'), el('th', { scope: 'col' }, 'Rôle'), el('th', { scope: 'col' }, 'Dernière connexion'), el('th', { scope: 'col' }, 'État'), el('th', { scope: 'col', class: 'pfa-right' }, 'Actions'))),
            el('tbody', {}, rows)
          )
        ),
        pagination({ page: data.page, parPage: data.parPage, total: data.total, onPage: (p) => { filtres.page = p; charger(); } })
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(card, el('div', { class: 'pfa-table-empty' }, err.message));
    }
  };

  searchInput.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { filtres.recherche = searchInput.value.trim(); filtres.page = 1; charger(); }, 250);
  });
  roleSelect.addEventListener('change', () => { filtres.role = roleSelect.value; filtres.page = 1; charger(); });

  const toolbar = el(
    'div',
    { class: 'pfa-toolbar' },
    el('div', { class: 'pfa-toolbar-right' }, el('div', { class: 'pfa-search' }, searchInput), roleSelect),
    el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary', onClick: () => ouvrirAjouterCompte(fiche, { onDone: () => { charger(); onChanged?.(); } }) }, icon('plus', 16), 'Ajouter un compte')
  );

  clear(container, el('div', { class: 'pfa-toolbar-stack' }, toolbar, card));
  charger();
}
