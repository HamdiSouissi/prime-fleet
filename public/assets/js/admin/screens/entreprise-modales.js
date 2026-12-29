// Modales et panneaux latéraux pour les entreprises (348, 349, 350, 351, 356, 368).

import { apiAdmin } from '../api.js';
import { champ, clear, dateFr, el, occuper, ouvrirDialog, toast } from '../ui.js';

export function ouvrirAjouterEntreprise({ onCreated }) {
  const nom = champ('Nom de l’entreprise', el('input', { type: 'text', class: 'pfa-input', maxlength: 160 }), { id: 'pfa-add-nom' });
  const siret = champ('SIRET (facultatif)', el('input', { type: 'text', class: 'pfa-input', inputmode: 'numeric', maxlength: 20, placeholder: '123 456 789 00012' }), { id: 'pfa-add-siret' });
  const prenom = champ('Prénom du gestionnaire', el('input', { type: 'text', class: 'pfa-input', maxlength: 80 }), { id: 'pfa-add-prenom' });
  const nomGest = champ('Nom du gestionnaire', el('input', { type: 'text', class: 'pfa-input', maxlength: 80 }), { id: 'pfa-add-nomg' });
  const email = champ('E-mail', el('input', { type: 'email', class: 'pfa-input', maxlength: 190 }), { id: 'pfa-add-email' });
  const tel = champ('Téléphone (facultatif)', el('input', { type: 'tel', class: 'pfa-input', maxlength: 40 }), { id: 'pfa-add-tel' });

  const finEssai = new Date(Date.now() + 14 * 86400000);
  const modeSel = el(
    'select',
    { class: 'pfa-select' },
    el('option', { value: 'essai' }, `Essai de 14 jours, jusqu’au ${dateFr(finEssai.toISOString().slice(0, 10))}`),
    el('option', { value: 'virement' }, 'Forfait par virement')
  );
  const mode = champ('Pour commencer', modeSel, { id: 'pfa-add-mode' });
  const errBox = el('div', {});

  const form = el(
    'form',
    { class: 'pfa-form-stack', novalidate: true },
    errBox,
    el('div', { class: 'pfa-form-grid' }, nom.wrap, siret.wrap, prenom.wrap, nomGest.wrap, email.wrap, tel.wrap),
    mode.wrap,
    el('p', { class: 'pfa-field-hint' }, 'Le gestionnaire reçoit un e-mail pour choisir son mot de passe.')
  );

  const champsMap = { nom, siret, prenom, nomGestionnaire: nomGest, email, telephone: tel };
  const submitBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Ajouter l’entreprise');

  const d = ouvrirDialog({
    titre: 'Ajouter une entreprise',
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
      nom: nom.input.value.trim(),
      siret: siret.input.value.trim(),
      prenom: prenom.input.value.trim(),
      nomGestionnaire: nomGest.input.value.trim(),
      email: email.input.value.trim(),
      telephone: tel.input.value.trim(),
      mode: modeSel.value,
    };
    if (!payload.nom) { nom.setError('Saisissez le nom de l’entreprise.'); nom.input.focus(); return; }
    if (!payload.prenom) { prenom.setError('Saisissez le prénom du gestionnaire.'); prenom.input.focus(); return; }
    if (!payload.nomGestionnaire) { nomGest.setError('Saisissez le nom du gestionnaire.'); nomGest.input.focus(); return; }
    if (!payload.email) { email.setError('Saisissez l’adresse e-mail.'); email.input.focus(); return; }

    occuper(submitBtn, async () => {
      try {
        const res = await apiAdmin('admin.entreprises.creer', payload);
        d.fermer();
        toast(res.emailEnvoye ? 'Entreprise ajoutée et invitation envoyée' : 'Entreprise ajoutée');
        onCreated?.(res);
      } catch (err) {
        const f = err.details?.champ;
        if (f && champsMap[f]) {
          champsMap[f].setError(err.message);
          champsMap[f].input.focus();
        } else {
          clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
        }
      }
    });
  };

  submitBtn.addEventListener('click', soumettre);
  form.addEventListener('submit', (e) => { e.preventDefault(); soumettre(); });
  nom.input.focus();
}

export function ouvrirModifierEntreprise(entreprise, { onSaved }) {
  const nom = champ('Nom affiché', el('input', { type: 'text', class: 'pfa-input', value: entreprise.nom || '', maxlength: 160 }), { id: 'pfa-edit-nom' });
  const raison = champ('Raison sociale', el('input', { type: 'text', class: 'pfa-input', value: entreprise.raisonSociale || '', maxlength: 160 }), { id: 'pfa-edit-rs' });
  const siret = champ('SIRET', el('input', { type: 'text', class: 'pfa-input', value: entreprise.siret || '', maxlength: 20 }), { id: 'pfa-edit-siret' });
  const tva = champ('N° de TVA', el('input', { type: 'text', class: 'pfa-input', value: entreprise.numeroTva || '', maxlength: 32 }), { id: 'pfa-edit-tva' });
  const adresse = champ('Adresse de facturation', el('input', { type: 'text', class: 'pfa-input', value: entreprise.adresseFacturation || '', maxlength: 500 }), { id: 'pfa-edit-adr' });
  const emailFact = champ('E-mail pour les factures', el('input', { type: 'email', class: 'pfa-input', value: entreprise.emailFacturation || '', maxlength: 190 }), { id: 'pfa-edit-efact' });
  const errBox = el('div', {});
  const champsMap = { nom, raisonSociale: raison, siret, numeroTva: tva, adresseFacturation: adresse, emailFacturation: emailFact };

  const form = el(
    'form',
    { class: 'pfa-form-stack', novalidate: true },
    errBox,
    el('div', { class: 'pfa-form-grid' }, nom.wrap, raison.wrap, siret.wrap, tva.wrap),
    adresse.wrap,
    emailFact.wrap
  );
  const saveBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Enregistrer');
  const d = ouvrirDialog({
    titre: `Modifier ${entreprise.nom}`,
    drawer: true,
    corps: form,
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      saveBtn,
    ],
  });

  const soumettre = () => {
    Object.values(champsMap).forEach((c) => c.setError(null));
    clear(errBox);
    occuper(saveBtn, async () => {
      try {
        await apiAdmin('admin.entreprises.modifier', {
          id: entreprise.id,
          nom: nom.input.value.trim(),
          raisonSociale: raison.input.value.trim(),
          siret: siret.input.value.trim(),
          numeroTva: tva.input.value.trim(),
          adresseFacturation: adresse.input.value.trim(),
          emailFacturation: emailFact.input.value.trim(),
        });
        d.fermer();
        toast('Informations enregistrées');
        onSaved?.();
      } catch (err) {
        const f = err.details?.champ;
        if (f && champsMap[f]) {
          champsMap[f].setError(err.message);
          champsMap[f].input.focus();
        } else {
          clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
        }
      }
    });
  };
  saveBtn.addEventListener('click', soumettre);
  form.addEventListener('submit', (e) => { e.preventDefault(); soumettre(); });
}

export function ouvrirProlongerEssai(entreprise, { onDone }) {
  const select = el(
    'select',
    { class: 'pfa-select' },
    el('option', { value: '7' }, '7 jours'),
    el('option', { value: '14' }, '14 jours'),
    el('option', { value: '30' }, '30 jours')
  );
  const dureeField = champ('Durée ajoutée', select, { id: 'pfa-ext-jours' });
  const preview = el('p', { class: 'pfa-muted' }, '');
  const updatePreview = () => {
    const jours = Number(select.value || 7);
    const finAct = entreprise.abonnement?.essaiJusquau ? new Date(String(entreprise.abonnement.essaiJusquau).replace(' ', 'T')) : new Date();
    const base = finAct > new Date() ? finAct : new Date();
    const nouvelle = new Date(base.getTime() + jours * 86400000);
    clear(preview, 'L’essai finira le ', el('b', {}, dateFr(nouvelle.toISOString().slice(0, 10))), finAct ? ` au lieu du ${dateFr(finAct.toISOString().slice(0, 10))}.` : '.');
  };
  select.addEventListener('change', updatePreview);
  updatePreview();

  const check = el('input', { type: 'checkbox', checked: true });
  const errBox = el('div', {});
  const submitBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Prolonger l’essai');

  const d = ouvrirDialog({
    titre: `Prolonger l’essai de ${entreprise.nom}`,
    corps: [
      errBox,
      dureeField.wrap,
      preview,
      el('label', { class: 'pfa-row' }, check, 'Prévenir le gestionnaire par e-mail'),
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
        await apiAdmin('admin.entreprises.prolonger', {
          id: entreprise.id,
          jours: Number(select.value),
          prevenir: check.checked,
        });
        d.fermer();
        toast('Essai prolongé');
        onDone?.();
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}

export function ouvrirGelerEntreprise(entreprise, { onDone }) {
  const motif = champ('Motif (facultatif)', el('input', { type: 'text', class: 'pfa-input', maxlength: 255, placeholder: 'Visible seulement par vous' }), { id: 'pfa-gel-motif' });
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Geler');
  const nb = entreprise.nbComptes ?? 0;

  const d = ouvrirDialog({
    titre: `Geler ${entreprise.nom} ?`,
    corps: [
      el('p', {}, `${nb > 1 ? `Les ${nb} comptes seront déconnectés et ne pourront` : 'Le compte sera déconnecté et ne pourra'} plus se connecter. Les rappels par e-mail s’arrêtent. Les données sont conservées.`),
      errBox,
      motif.wrap,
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
        await apiAdmin('admin.entreprises.geler', { id: entreprise.id, motif: motif.input.value.trim() });
        d.fermer();
        toast('Entreprise gelée');
        onDone?.();
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}

export function ouvrirSupprimerEntreprise(entreprise, { onDone }) {
  const nomField = champ(`Tapez « ${entreprise.nom} » pour confirmer`, el('input', { type: 'text', class: 'pfa-input', autocomplete: 'off' }), { id: 'pfa-del-nom', strong: true });
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-danger' }, 'Supprimer');
  const dans30j = dateFr(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));

  const d = ouvrirDialog({
    titre: `Supprimer ${entreprise.nom} ?`,
    corps: [
      el('p', {}, `${entreprise.nbVehicules ?? 0} véhicule${(entreprise.nbVehicules ?? 0) > 1 ? 's' : ''}, ${entreprise.nbComptes ?? 0} compte${(entreprise.nbComptes ?? 0) > 1 ? 's' : ''} et tous les documents partent dans la corbeille. Ils seront effacés pour toujours le ${dans30j}.`),
      errBox,
      nomField.wrap,
    ],
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      btn,
    ],
  });

  btn.addEventListener('click', () => {
    nomField.setError(null);
    clear(errBox);
    occuper(btn, async () => {
      try {
        await apiAdmin('admin.entreprises.supprimer', { id: entreprise.id, nomConfirme: nomField.input.value });
        d.fermer();
        toast('Entreprise déplacée dans la corbeille');
        onDone?.();
      } catch (err) {
        if (err.details?.champ === 'nom') nomField.setError(err.message);
        else clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
  nomField.input.focus();
}

export function ouvrirEffacerDefinitivement(entreprise, { onDone }) {
  const nomField = champ(`Tapez « ${entreprise.nom} » pour confirmer`, el('input', { type: 'text', class: 'pfa-input', autocomplete: 'off' }), { id: 'pfa-purge-nom', strong: true });
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-danger' }, 'Effacer');

  const d = ouvrirDialog({
    titre: `Effacer ${entreprise.nom} pour toujours ?`,
    corps: [
      el('p', {}, `${entreprise.nbVehicules ?? 0} véhicule${(entreprise.nbVehicules ?? 0) > 1 ? 's' : ''}, ${entreprise.nbComptes ?? 0} compte${(entreprise.nbComptes ?? 0) > 1 ? 's' : ''} et tous les fichiers seront effacés maintenant. Cette action est définitive.`),
      errBox,
      nomField.wrap,
    ],
    pied: [
      el('button', { type: 'button', class: 'pfa-btn', onClick: () => d.fermer() }, 'Annuler'),
      btn,
    ],
  });

  btn.addEventListener('click', () => {
    nomField.setError(null);
    clear(errBox);
    occuper(btn, async () => {
      try {
        await apiAdmin('admin.corbeille.effacer', { id: entreprise.id, nomConfirme: nomField.input.value });
        d.fermer();
        toast('Entreprise effacée définitivement');
        onDone?.();
      } catch (err) {
        if (err.details?.champ === 'nom') nomField.setError(err.message);
        else clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
  nomField.input.focus();
}
