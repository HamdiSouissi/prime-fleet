// Écrans 343 (onglet Forfait et virements), 352, 353, 354, 355 et 357 (registre des virements).

import { apiAdmin, downloadCsv } from '../api.js';
import { avatar, champ, clear, dateCourteFr, dateFr, el, euros, icon, occuper, ouvrirDialog, pagination, pastille, periodeCourteFr, periodeFr, toast } from '../ui.js';

function ajouterPeriodeMoinsUnJour(isoDate, periodicite) {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  let cibleY = y;
  let cibleM = m;
  if (periodicite === 'annuel') {
    cibleY += 1;
  } else {
    cibleM += 1;
    if (cibleM > 12) { cibleM = 1; cibleY += 1; }
  }
  const dernierJour = new Date(Date.UTC(cibleY, cibleM, 0)).getUTCDate();
  const cibleD = Math.min(d, dernierJour);
  const dt = new Date(Date.UTC(cibleY, cibleM - 1, cibleD));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

function parseEurosCentimes(str) {
  const clean = String(str ?? '').replace(/\s/g, '').replace('€', '').replace(',', '.');
  if (clean === '') return 0;
  const n = Number(clean);
  if (Number.isNaN(n) || n < 0) return null;
  return Math.round(n * 100);
}

function formatInputEuros(centimes) {
  const n = Number(centimes || 0) / 100;
  return n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', ',');
}

/** Ouvre le panneau latéral d'enregistrement / modification d'un virement (352, 353, 354). */
export async function ouvrirEnregistrerVirement(entrepriseOrNull, { existant = null, onDone } = {}) {
  let entreprisesListe = [];
  let entId = entrepriseOrNull?.id || existant?.entrepriseId || null;
  if (!entId) {
    try {
      const r = await apiAdmin('admin.entreprises.lister', { etat: 'toutes', page: 1, parPage: 100 });
      entreprisesListe = r.items || [];
      entId = entreprisesListe[0]?.id || null;
    } catch (err) {
      toast(err.message, 'error');
      return;
    }
    if (!entId) {
      toast('Aucune entreprise disponible.', 'error');
      return;
    }
  }

  let prep = null;
  try {
    prep = await apiAdmin('admin.virements.preparer', { entrepriseId: entId });
  } catch (err) {
    toast(err.message, 'error');
    return;
  }

  // Écran 354 : si client Stripe actif lors d'une création, expliquer avant d'ouvrir 352.
  if (!existant && prep.stripeActif) {
    const continuer = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, 'Continuer');
    const confirmD = ouvrirDialog({
      titre: `Passer ${prep.nom} au virement ?`,
      corps: el('p', {}, `L’abonnement par carte s’arrête à la fin de la période payée${prep.stripeFinPayee ? `, le ${dateFr(prep.stripeFinPayee)}` : ''}. Le forfait par virement prend la suite : l’entreprise ne paie pas deux fois.`),
      pied: [
        el('button', { type: 'button', class: 'pfa-btn', onClick: () => confirmD.fermer() }, 'Annuler'),
        continuer,
      ],
    });
    continuer.addEventListener('click', () => {
      confirmD.fermer();
      ouvrirFormulaireVirement(prep, { entreprisesListe, existant, onDone });
    });
    return;
  }

  ouvrirFormulaireVirement(prep, { entreprisesListe, existant, onDone });
}

function ouvrirFormulaireVirement(prepInit, { entreprisesListe = [], existant = null, onDone }) {
  let prep = prepInit;
  const errBox = el('div', {});
  const entSub = el('div', { class: 'pfa-muted' }, `${prep.nom}, ${prep.vehiculesActifs} véhicule${prep.vehiculesActifs > 1 ? 's' : ''}`);

  let entSelect = null;
  let entFieldWrap = null;
  if (!existant && entreprisesListe.length > 0) {
    entSelect = el('select', { class: 'pfa-select' }, entreprisesListe.map((e) => el('option', { value: e.id, selected: e.id === prep.entrepriseId }, e.nom)));
    entFieldWrap = champ('Entreprise', entSelect, { id: 'pfa-vir-ent' }).wrap;
  }

  const forfaitSel = el('select', { class: 'pfa-select' });
  const remplirForfaits = () => {
    clear(
      forfaitSel,
      (prep.forfaits || []).map((f) => el('option', { value: f.code }, `${f.maxVehicules} véhicules`)),
      el('option', { value: 'sur_mesure' }, 'Sur mesure')
    );
    forfaitSel.value = existant ? existant.forfait : (prep.forfaitConseille || 'flotte_5');
  };
  remplirForfaits();

  const dureeSel = el(
    'select',
    { class: 'pfa-select' },
    el('option', { value: 'annuel' }, 'Un an'),
    el('option', { value: 'mensuel' }, 'Un mois')
  );
  dureeSel.value = existant ? existant.periodicite : 'annuel';

  const maxVehField = champ('Nombre de véhicules', el('input', { type: 'number', min: 1, class: 'pfa-input', value: existant ? existant.maxVehicules : Math.max(50, prep.vehiculesActifs || 50) }), { id: 'pfa-vir-max' });
  const prixHtField = champ('Prix HT', el('input', { type: 'text', class: 'pfa-input', inputmode: 'decimal', value: existant ? formatInputEuros(existant.prixHtCentimes) : '0' }), { id: 'pfa-vir-ht' });
  const surMesureRow = el('div', { class: 'pfa-form-grid' }, maxVehField.wrap, prixHtField.wrap);

  const recuField = champ('Reçu le', el('input', { type: 'date', class: 'pfa-input', value: existant ? existant.recuLe : prep.recuLePropose }), { id: 'pfa-vir-recu' });
  const debutField = champ('Début', el('input', { type: 'date', class: 'pfa-input', value: existant ? existant.debut : prep.debutPropose }), { id: 'pfa-vir-debut' });
  const finField = champ('Fin', el('input', { type: 'date', class: 'pfa-input', value: existant ? existant.fin : prep.finProposee }), { id: 'pfa-vir-fin' });
  const montantField = champ('Montant reçu TTC (€)', el('input', { type: 'text', class: 'pfa-input', inputmode: 'decimal', value: existant ? formatInputEuros(existant.montantTtcCentimes) : '' }), { id: 'pfa-vir-ttc' });
  const refField = champ('Référence', el('input', { type: 'text', class: 'pfa-input', maxlength: 80, value: existant ? existant.reference : '' }), { id: 'pfa-vir-ref' });

  const resumeBox = el('div', { class: 'pfa-alert pfa-alert-neutral' });
  const ecartBox = el('div', { class: 'pfa-alert pfa-alert-warning', hidden: true });

  const calculHt = () => {
    if (forfaitSel.value === 'sur_mesure') {
      return parseEurosCentimes(prixHtField.input.value) ?? 0;
    }
    const f = (prep.forfaits || []).find((x) => x.code === forfaitSel.value);
    if (!f) return 0;
    return dureeSel.value === 'annuel' ? f.prixAnnuelHtCentimes : f.prixMensuelHtCentimes;
  };

  let montantModifieManuellement = Boolean(existant);
  const rafraichirCalcul = () => {
    const isSm = forfaitSel.value === 'sur_mesure';
    surMesureRow.hidden = !isSm;
    const ht = calculHt();
    const tvaPct = prep.tvaPourcent ?? 20;
    const tva = Math.round(ht * tvaPct / 100);
    const ttcAttendu = ht + tva;
    if (!montantModifieManuellement) {
      montantField.input.value = formatInputEuros(ttcAttendu);
    }
    clear(resumeBox, el('div', { class: 'pfa-between' }, el('span', {}, `${euros(ht)} HT + ${euros(tva)} de TVA`), el('b', {}, `${euros(ttcAttendu)} TTC`)));
    const recu = parseEurosCentimes(montantField.input.value);
    if (recu !== null && recu !== ttcAttendu) {
      ecartBox.textContent = `Le montant reçu (${euros(recu)}) diffère du montant attendu (${euros(ttcAttendu)}). Il sera accepté tel quel.`;
      ecartBox.hidden = false;
    } else {
      ecartBox.hidden = true;
    }
  };

  const majDatesAuto = () => {
    if (!existant && debutField.input.value) {
      finField.input.value = ajouterPeriodeMoinsUnJour(debutField.input.value, dureeSel.value);
    }
  };

  forfaitSel.addEventListener('change', () => { montantModifieManuellement = false; rafraichirCalcul(); });
  dureeSel.addEventListener('change', () => { montantModifieManuellement = false; majDatesAuto(); rafraichirCalcul(); });
  debutField.input.addEventListener('change', majDatesAuto);
  prixHtField.input.addEventListener('input', () => { montantModifieManuellement = false; rafraichirCalcul(); });
  montantField.input.addEventListener('input', () => { montantModifieManuellement = true; rafraichirCalcul(); });

  if (entSelect) {
    entSelect.addEventListener('change', async () => {
      try {
        prep = await apiAdmin('admin.virements.preparer', { entrepriseId: entSelect.value });
        entSub.textContent = `${prep.nom}, ${prep.vehiculesActifs} véhicule${prep.vehiculesActifs > 1 ? 's' : ''}`;
        remplirForfaits();
        debutField.input.value = prep.debutPropose;
        finField.input.value = prep.finProposee;
        montantModifieManuellement = false;
        rafraichirCalcul();
      } catch (err) {
        toast(err.message, 'error');
      }
    });
  }

  rafraichirCalcul();

  const form = el(
    'form',
    { class: 'pfa-form-stack', novalidate: true },
    entSub,
    errBox,
    entFieldWrap,
    champ('Forfait', forfaitSel, { id: 'pfa-vir-forfait' }).wrap,
    surMesureRow,
    el('div', { class: 'pfa-form-grid' }, champ('Durée', dureeSel, { id: 'pfa-vir-duree' }).wrap, recuField.wrap),
    el('div', { class: 'pfa-form-grid' }, debutField.wrap, finField.wrap),
    el('div', { class: 'pfa-form-grid' }, montantField.wrap, refField.wrap),
    resumeBox,
    ecartBox
  );

  const champsMap = { maxVehicules: maxVehField, prixHtCentimes: prixHtField, recuLe: recuField, debut: debutField, fin: finField, montantTtcCentimes: montantField };
  const submitBtn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary' }, existant ? 'Enregistrer les modifications' : 'Enregistrer le virement');

  const d = ouvrirDialog({
    titre: existant ? 'Modifier le virement' : 'Forfait par virement',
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
    const ttcVal = parseEurosCentimes(montantField.input.value);
    if (ttcVal === null) { montantField.setError('Montant invalide.'); return; }
    const payload = {
      id: existant?.id,
      entrepriseId: prep.entrepriseId,
      forfait: forfaitSel.value,
      periodicite: dureeSel.value,
      recuLe: recuField.input.value,
      debut: debutField.input.value,
      fin: finField.input.value,
      montantTtcCentimes: ttcVal,
      reference: refField.input.value.trim(),
    };
    if (forfaitSel.value === 'sur_mesure') {
      payload.maxVehicules = Number(maxVehField.input.value || 0);
      payload.prixHtCentimes = parseEurosCentimes(prixHtField.input.value);
    }

    occuper(submitBtn, async () => {
      try {
        await apiAdmin(existant ? 'admin.virements.modifier' : 'admin.virements.enregistrer', payload);
        d.fermer();
        toast(existant ? 'Virement modifié' : 'Virement enregistré');
        onDone?.();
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
}

/** Modale 355 : retirer un forfait par virement. */
export function ouvrirRetirerForfait(entreprise, { onDone }) {
  const errBox = el('div', {});
  const btn = el('button', { type: 'button', class: 'pfa-btn pfa-btn-danger' }, 'Retirer le forfait');
  const d = ouvrirDialog({
    titre: `Retirer le forfait de ${entreprise.nom} ?`,
    corps: [
      el('p', {}, 'L’espace passe en lecture seule dès maintenant : plus aucune saisie, plus aucun rappel. Les données sont gardées 90 jours et les virements restent dans l’historique.'),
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
        await apiAdmin('admin.virements.retirer', { entrepriseId: entreprise.id });
        d.fermer();
        toast('Forfait retiré');
        onDone?.();
      } catch (err) {
        clear(errBox, el('div', { class: 'pfa-alert pfa-alert-danger', role: 'alert' }, el('div', { class: 'pfa-alert-body' }, err.message)));
      }
    });
  });
}

/** Écran 343 : Onglet Forfait et virements d'une entreprise. */
export function renderForfaitTab(container, fiche, { onChanged, signal }) {
  const box = el('div', { class: 'pfa-stack' });
  clear(container, box);

  const charger = async () => {
    try {
      const data = await apiAdmin('admin.virements.entreprise', { entrepriseId: fiche.id }, { signal });
      if (signal.aborted) return;
      const abo = data.abonnement || {};
      const enCours = data.enCours;
      const ratio = abo.maxVehicules > 0 ? Math.min(100, Math.round((fiche.nbVehicules / abo.maxVehicules) * 100)) : 0;
      const fill = el('div', { class: `pfa-meter-fill${ratio > 90 ? ' pfa-meter-fill-warn' : ''}` });
      fill.style.setProperty('width', `${ratio}%`);

      const forfaitLabel = abo.forfait === 'sur_mesure'
        ? `Sur mesure, ${abo.maxVehicules} véhicules`
        : (abo.maxVehicules ? `${abo.maxVehicules} véhicules` : 'Aucun');
      const prixLabel = abo.prixHtCentimes != null
        ? `, ${euros(abo.prixHtCentimes)} HT ${abo.periodicite === 'annuel' ? 'par an' : 'par mois'}`
        : '';

      const actionsActuel = enCours
        ? el(
          'div',
          { class: 'pfa-row' },
          el('button', { type: 'button', class: 'pfa-btn-link', onClick: () => ouvrirEnregistrerVirement(fiche, { existant: enCours, onDone: () => { onChanged?.(); } }) }, 'Modifier'),
          el('button', { type: 'button', class: 'pfa-btn-link pfa-btn-link-danger', onClick: () => ouvrirRetirerForfait(fiche, { onDone: () => { onChanged?.(); } }) }, 'Retirer')
        )
        : null;

      const cardActuel = el(
        'section',
        { class: 'pfa-card' },
        el('div', { class: 'pfa-card-head' }, el('h2', {}, 'Forfait actuel'), actionsActuel),
        el(
          'div',
          { class: 'pfa-card-body pfa-form-stack' },
          el('div', {}, el('div', { class: 'pfa-between' }, el('span', { class: 'pfa-muted' }, 'Véhicules utilisés'), el('b', {}, `${fiche.nbVehicules} sur ${abo.maxVehicules || 0}`)), el('div', { class: 'pfa-meter-track' }, fill)),
          el(
            'dl',
            { class: 'pfa-dl' },
            el('div', {}, el('dt', {}, 'Forfait'), el('dd', {}, `${forfaitLabel}${prixLabel}`)),
            el('div', {}, el('dt', {}, 'Paiement'), el('dd', {}, abo.paiement === 'virement' ? `Virement, ${abo.periodicite === 'annuel' ? 'à l’année' : 'au mois'}` : (abo.paiement === 'stripe' ? 'Carte (Stripe)' : 'Aucun'))),
            el('div', {}, el('dt', {}, 'Fin de période'), el('dd', {}, abo.periodePayeeFin ? `${dateFr(abo.periodePayeeFin)}${abo.paiement === 'virement' ? ', puis 7 jours avant la lecture seule' : ''}` : '—'))
          )
        )
      );

      const virs = data.virements || [];
      const tableBody = virs.length === 0
        ? el('div', { class: 'pfa-table-empty' }, 'Aucun virement enregistré')
        : el(
          'div',
          { class: 'pfa-table-wrap' },
          el(
            'table',
            { class: 'pfa-table' },
            el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Reçu le'), el('th', { scope: 'col' }, 'Référence'), el('th', { scope: 'col' }, 'Période couverte'), el('th', { scope: 'col', class: 'pfa-right' }, 'Montant TTC'))),
            el(
              'tbody',
              {},
              virs.map((v) => el(
                'tr',
                {},
                el('th', { scope: 'row' }, dateCourteFr(v.recuLe)),
                el('td', {}, v.reference || '—', v.retireLe ? [' ', pastille('Retiré', 'gray')] : null),
                el('td', {}, periodeFr(v.debut, v.fin)),
                el('td', { class: 'pfa-right pfa-nowrap' }, euros(v.montantTtcCentimes))
              ))
            )
          )
        );

      const cardVirs = el(
        'section',
        { class: 'pfa-card' },
        el(
          'div',
          { class: 'pfa-card-head' },
          el('h2', {}, 'Virements reçus'),
          el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary pfa-btn-sm', onClick: () => ouvrirEnregistrerVirement(fiche, { onDone: () => onChanged?.() }) }, icon('plus', 15), 'Enregistrer un virement')
        ),
        tableBody
      );

      clear(box, cardActuel, cardVirs);
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(box, el('div', { class: 'pfa-alert pfa-alert-danger' }, el('div', { class: 'pfa-alert-body' }, err.message)));
    }
  };
  charger();
}

/** Écran 357 : Registre des virements. */
export function renderVirements(container, { signal }) {
  const filtres = { recherche: '', annee: '', page: 1 };
  let timer = null;
  let reqCtrl = null;

  const attendusCard = el('section', { class: 'pfa-card' });
  const recusCard = el('section', { class: 'pfa-card' });
  const searchInput = el('input', { type: 'search', class: 'pfa-input', placeholder: 'Entreprise ou référence', 'aria-label': 'Rechercher un virement' });
  const anneeSelect = el('select', { class: 'pfa-select', 'aria-label': 'Année' }, el('option', { value: '' }, 'Toutes les années'));

  const charger = async () => {
    if (reqCtrl) reqCtrl.abort();
    reqCtrl = new AbortController();
    try {
      const data = await apiAdmin('admin.virements.registre', filtres, { signal: reqCtrl.signal });
      if (signal.aborted) return;

      // Met à jour la liste des années disponibles.
      const currentAn = anneeSelect.value;
      clear(
        anneeSelect,
        el('option', { value: '' }, 'Toutes les années'),
        (data.annees || []).map((an) => el('option', { value: String(an) }, String(an)))
      );
      anneeSelect.value = currentAn;

      // Virements attendus.
      const att = data.attendus || [];
      clear(
        attendusCard,
        el('div', { class: 'pfa-card-head' }, el('h2', {}, 'Virements attendus')),
        att.length === 0
          ? el('div', { class: 'pfa-table-empty' }, 'Aucun virement attendu')
          : el(
            'div',
            { class: 'pfa-table-wrap' },
            el(
              'table',
              { class: 'pfa-table' },
              el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Entreprise'), el('th', { scope: 'col' }, 'Forfait'), el('th', { scope: 'col' }, 'À recevoir avant le'), el('th', { scope: 'col', class: 'pfa-right' }, 'Montant TTC'), el('th', { scope: 'col', class: 'pfa-right' }, 'Action'))),
              el(
                'tbody',
                {},
                att.map((v) => el(
                  'tr',
                  {},
                  el('th', { scope: 'row' }, el('div', { class: 'pfa-entity' }, avatar(v.entrepriseNom), el('a', { href: `#/entreprises/${encodeURIComponent(v.entrepriseId)}/forfait`, class: 'pfa-entity-name' }, v.entrepriseNom))),
                  el('td', {}, `${v.maxVehicules} véhicules, ${v.periodicite === 'annuel' ? 'un an' : 'un mois'}`),
                  el('td', { class: 'pfa-nowrap' }, dateFr(v.fin)),
                  el('td', { class: 'pfa-right pfa-nowrap' }, euros(v.montantTtcCentimes)),
                  el(
                    'td',
                    { class: 'pfa-right' },
                    el(
                      'div',
                      { class: 'pfa-row pfa-row-end pfa-nowrap' },
                      el('button', {
                        type: 'button',
                        class: 'pfa-btn-link',
                        onClick: (e) => occuper(e.currentTarget, async () => {
                          try {
                            await apiAdmin('admin.virements.relancer', { entrepriseId: v.entrepriseId });
                            toast('Relance envoyée');
                          } catch (err) { toast(err.message, 'error'); }
                        }),
                      }, 'Relancer'),
                      el('button', {
                        type: 'button',
                        class: 'pfa-btn-link',
                        onClick: () => ouvrirEnregistrerVirement({ id: v.entrepriseId, nom: v.entrepriseNom }, { onDone: charger }),
                      }, 'Enregistrer')
                    )
                  )
                ))
              )
            )
          )
      );

      // Virements reçus.
      const recus = data.recus || [];
      clear(
        recusCard,
        el('div', { class: 'pfa-card-head' }, el('h2', {}, 'Virements reçus'), el('span', { class: 'pfa-muted' }, `Reçus en ${data.anneeTotal} : `, el('b', {}, euros(data.totalAnneeCentimes)))),
        recus.length === 0
          ? el('div', { class: 'pfa-table-empty' }, 'Aucun résultat')
          : el(
            'div',
            { class: 'pfa-table-wrap' },
            el(
              'table',
              { class: 'pfa-table' },
              el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Entreprise'), el('th', { scope: 'col' }, 'Reçu le'), el('th', { scope: 'col' }, 'Référence'), el('th', { scope: 'col' }, 'Période couverte'), el('th', { scope: 'col', class: 'pfa-right' }, 'Montant TTC'))),
              el(
                'tbody',
                {},
                recus.map((v) => el(
                  'tr',
                  {},
                  el('th', { scope: 'row' }, el('div', { class: 'pfa-entity' }, avatar(v.entrepriseNom), el('a', { href: `#/entreprises/${encodeURIComponent(v.entrepriseId)}/forfait`, class: 'pfa-entity-name' }, v.entrepriseNom))),
                  el('td', { class: 'pfa-nowrap' }, dateCourteFr(v.recuLe)),
                  el('td', {}, v.reference || '—', v.retireLe ? [' ', pastille('Retiré', 'gray')] : null),
                  el('td', {}, periodeCourteFr(v.debut, v.fin)),
                  el('td', { class: 'pfa-right pfa-nowrap' }, euros(v.montantTtcCentimes))
                ))
              )
            )
          ),
        pagination({ page: data.page, parPage: data.parPage, total: data.total, onPage: (p) => { filtres.page = p; charger(); } })
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      clear(recusCard, el('div', { class: 'pfa-table-empty' }, err.message));
    }
  };

  searchInput.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { filtres.recherche = searchInput.value.trim(); filtres.page = 1; charger(); }, 250);
  });
  anneeSelect.addEventListener('change', () => { filtres.annee = anneeSelect.value; filtres.page = 1; charger(); });

  const head = el(
    'div',
    { class: 'pfa-page-head' },
    el('h1', { class: 'pfa-h1' }, 'Virements'),
    el(
      'div',
      { class: 'pfa-page-actions' },
      el('button', {
        type: 'button',
        class: 'pfa-btn',
        onClick: () => downloadCsv('admin.virements.exporter', { recherche: filtres.recherche, annee: filtres.annee }, 'virements-prime-fleet.csv').catch((err) => toast(err.message, 'error')),
      }, 'Exporter'),
      el('button', { type: 'button', class: 'pfa-btn pfa-btn-primary', onClick: () => ouvrirEnregistrerVirement(null, { onDone: charger }) }, icon('plus', 16), 'Enregistrer un virement')
    )
  );

  const filtersRow = el('div', { class: 'pfa-toolbar-right' }, el('div', { class: 'pfa-search' }, searchInput), anneeSelect);

  clear(container, head, attendusCard, filtersRow, recusCard);
  charger();
}
