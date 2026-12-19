// Éléments partagés des échéances (phase 3) : libellés, pastilles de statut, panneau de détail
// et feuilles (nouvelle échéance, rendez-vous, fait, reporter) utilisées par le bureau et le mobile.

import {
  createEcheance,
  marquerEcheanceFaite,
  planifierRdv,
  reporterEcheance,
  uploadDocument,
} from './api.js';
import { buildPlaque, el, formatFileSize, formatNumber, shortDriverName, todayIso } from './format.js';
import { iconDocument } from './icons.js';

// ---------------------------------------------------------------- constantes

export const CATEGORIES = [
  { code: 'controle_technique', nom: 'Contrôle technique', court: 'CT', css: 'ct', couleur: '#E5202E' },
  { code: 'assurance', nom: 'Assurance', court: 'Assurance', css: 'as', couleur: '#F5A623' },
  { code: 'entretien', nom: 'Entretien', court: 'Entretien', css: 'en', couleur: '#5E5CE6' },
  { code: 'pneus', nom: 'Pneus', court: 'Pneus', css: 'pn', couleur: '#30B0C7' },
  { code: 'permis', nom: 'Permis et visites', court: 'Visite', css: 'pe', couleur: '#34C759' },
  { code: 'equipements', nom: 'Équipements', court: 'Équip.', css: 'dc', couleur: '#8E8E93' },
];

export function categorieInfo(code) {
  return CATEGORIES.find((c) => c.code === code) ?? CATEGORIES[5];
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const JOURS_COURTS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

export const moisNom = (index) => MOIS[index];

// ---------------------------------------------------------------- dates

export function parseIso(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function toIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso, days) {
  const d = parseIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
}

export function addMonthsIso(iso, months) {
  const d = parseIso(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toIso(d);
}

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** « jeudi 17 décembre » */
export function jourLong(iso) {
  const d = parseIso(iso);
  return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
}

/** « Lundi 21 décembre 2026 » */
export function dateLongue(iso) {
  const d = parseIso(iso);
  return `${cap(JOURS[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

/** « jeu. 17 déc. » (colonne date de la liste) */
export function jourCourt(iso) {
  const d = parseIso(iso);
  return `${JOURS[d.getDay()].slice(0, 3)}. ${d.getDate()} ${MOIS_COURTS[d.getMonth()]}`;
}

/** « Lun. 21 déc. » (mobile) */
export function dateCourteMobile(iso) {
  const d = parseIso(iso);
  return `${JOURS_COURTS[d.getDay()]} ${d.getDate()} ${MOIS_COURTS[d.getMonth()]}`;
}

/** « 21 décembre 2028 » */
export function dateSansJour(iso) {
  const d = parseIso(iso);
  return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

/** « 17 déc. » */
export function jourMoisCourt(iso) {
  const d = parseIso(iso);
  return `${d.getDate()} ${MOIS_COURTS[d.getMonth()]}`;
}

/** « 17 déc. 2024 » */
export function jourMoisAnnee(iso) {
  const d = parseIso(iso);
  return `${d.getDate()} ${MOIS_COURTS[d.getMonth()]} ${d.getFullYear()}`;
}

/** « 9:00 » depuis « 2026-12-22 09:00:00 » */
export function heureCourte(dateTime) {
  const hhmm = String(dateTime).slice(11, 16);
  const [h, m] = hhmm.split(':');
  return `${Number(h)}:${m}`;
}

export function monthTitle(year, month) {
  return `${cap(MOIS[month])} ${year}`;
}

// ---------------------------------------------------------------- libellés

export function nomCible(e) {
  if (e.cibleType === 'vehicule' && e.vehicule) {
    return `${e.vehicule.marque} ${e.vehicule.modele}`.trim();
  }
  if (e.conducteur) {
    return shortDriverName(e.conducteur.prenom, e.conducteur.nom);
  }
  return '';
}

export function titreEcheance(e) {
  return e.titre || e.type.nom;
}

/** Date utilisée pour classer l'échéance dans le calendrier (date réelle, ou estimée au kilométrage). */
export function dateEffective(e) {
  if (e.statut === 'fait') {
    return e.faitLe;
  }
  if (e.rdv && e.statut === 'rdv_pris') {
    return String(e.rdv.le).slice(0, 10);
  }
  return e.mode === 'date' ? e.dateEcheance : e.dateEstimee;
}

/** Pastille d'état d'une ligne : { text, tone } avec tone red | amber | blue | green | grey. */
export function statutChip(e) {
  if (e.urgence === 'fait') {
    return { text: 'Fait', tone: 'green' };
  }
  if (e.statut === 'rdv_pris' && e.rdv) {
    return { text: `RDV à ${heureCourte(e.rdv.le)}`, tone: 'blue' };
  }
  if (e.mode === 'km') {
    const km = e.kmRestants ?? 0;
    if (km <= 0) {
      return { text: `Dépassé de ${formatNumber(-km)} km`, tone: 'red' };
    }
    return { text: `Dans ${formatNumber(km)} km`, tone: e.urgence === 'bientot' ? 'amber' : 'grey' };
  }
  const j = e.jours ?? 0;
  if (j < 0) {
    return { text: `Dépassé de ${-j} j`, tone: 'red' };
  }
  if (j === 0) {
    return { text: 'Aujourd’hui', tone: 'amber' };
  }
  if (j <= 30) {
    return { text: `Dans ${j} jour${j > 1 ? 's' : ''}`, tone: 'amber' };
  }
  const mois = Math.round(j / 30.4);
  return mois <= 6 ? { text: `Dans ${mois} mois`, tone: 'grey' } : { text: 'À jour', tone: 'grey' };
}

export function chipEl(chip) {
  return el('span', { className: `pf-ec-chip is-${chip.tone}`, textContent: chip.text });
}

export function frequenceLibelle(e) {
  if (e.mode === 'km' || (!e.repetitionMois && e.repetitionKm)) {
    return e.repetitionKm ? `Tous les ${formatNumber(e.repetitionKm)} km` : 'Une seule fois';
  }
  if (!e.repetitionMois) {
    return 'Une seule fois';
  }
  if (e.repetitionMois % 12 === 0) {
    const ans = e.repetitionMois / 12;
    return ans === 1 ? 'Tous les ans' : `Tous les ${ans} ans`;
  }
  return `Tous les ${e.repetitionMois} mois`;
}

export function repetitionOptions(mode) {
  if (mode === 'km') {
    return [
      { value: '', label: 'Ne se répète pas' },
      { value: '10000', label: 'Tous les 10 000 km' },
      { value: '15000', label: 'Tous les 15 000 km' },
      { value: '20000', label: 'Tous les 20 000 km' },
      { value: '30000', label: 'Tous les 30 000 km' },
    ];
  }
  return [
    { value: '', label: 'Ne se répète pas' },
    { value: '3', label: 'Tous les 3 mois' },
    { value: '6', label: 'Tous les 6 mois' },
    { value: '12', label: 'Tous les ans' },
    { value: '24', label: 'Tous les 2 ans' },
    { value: '36', label: 'Tous les 3 ans' },
    { value: '60', label: 'Tous les 5 ans' },
  ];
}

export function paliersTexte(paliers) {
  const liste = [...paliers].sort((a, b) => b - a);
  if (liste.length === 0) {
    return 'aucun délai';
  }
  if (liste.length === 1) {
    return `${liste[0]} jours`;
  }
  return `${liste.slice(0, -1).join(', ')} et ${liste[liste.length - 1]} jours`;
}

// ---------------------------------------------------------------- saisie

export function parseKm(raw) {
  const digits = String(raw).replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
}

export function makeKmField(id, initial) {
  const input = el('input', {
    id,
    type: 'text',
    inputmode: 'numeric',
    className: 'pf-inp is-lg',
    autocomplete: 'off',
    value: initial === null || initial === undefined ? '' : `${formatNumber(initial)} km`,
  });
  input.addEventListener('input', () => {
    const n = parseKm(input.value);
    input.value = n === null ? '' : `${formatNumber(n)} km`;
  });
  input.addEventListener('focus', () => {
    const n = parseKm(input.value);
    if (n !== null) {
      input.value = String(n);
    }
  });
  input.addEventListener('blur', () => {
    const n = parseKm(input.value);
    input.value = n === null ? '' : `${formatNumber(n)} km`;
  });
  return input;
}

function segmented(options, current, onSelect) {
  const wrap = el('div', { className: 'pf-seg pf-ec-seg', role: 'group' });
  const render = () => {
    wrap.textContent = '';
    for (const opt of options) {
      wrap.appendChild(el('button', {
        type: 'button',
        className: opt.value === current ? 'is-active' : '',
        'aria-pressed': opt.value === current ? 'true' : 'false',
        textContent: opt.label,
        onClick: () => {
          current = opt.value;
          onSelect(opt.value);
          render();
        },
      }));
    }
  };
  render();
  return wrap;
}

const field = (label, control, forId = null) => el('div', { className: 'pf-fld' }, [
  el('label', { for: forId, textContent: label }),
  control,
]);

function selectEl(id, options, value) {
  const select = el('select', { id, className: 'pf-inp is-lg' },
    options.map((o) => el('option', { value: o.value, textContent: o.label, selected: o.value === value })));
  select.value = value;
  return select;
}

function docTypePour(e) {
  if (e.cibleType === 'conducteur') {
    return 'autre';
  }
  if (e.type.categorie === 'controle_technique') {
    return 'controle_technique';
  }
  if (e.type.categorie === 'assurance') {
    return 'attestation_assurance';
  }
  return 'autre';
}

/** Zone « Justificatif » : choix d'un fichier, envoyé seulement à la validation de la feuille. */
function justificatifZone(e, { facultatif = false } = {}) {
  const state = { file: null };
  const input = el('input', { type: 'file', hidden: true, accept: '.pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic,image/heif' });
  const zone = el('div', { className: 'pf-ec-doczone' });
  const render = () => {
    zone.textContent = '';
    if (state.file) {
      zone.appendChild(el('span', { className: 'pf-ec-docfile' }, [
        el('span', { className: 'pf-ec-docbadge', textContent: /\.pdf$/i.test(state.file.name) ? 'PDF' : 'IMG' }),
        el('span', { className: 'pf-ec-docname', textContent: state.file.name }),
        el('span', { className: 'pf-ec-docsize', textContent: formatFileSize(state.file.size) }),
      ]));
      zone.appendChild(el('button', { type: 'button', className: 'pf-ec-link', textContent: 'Remplacer', onClick: () => input.click() }));
    } else {
      zone.appendChild(el('button', {
        type: 'button',
        className: 'pf-ec-link',
        textContent: facultatif ? 'Joindre un justificatif (facultatif)' : 'Joindre un justificatif',
        onClick: () => input.click(),
      }));
    }
  };
  input.addEventListener('change', () => {
    state.file = input.files?.[0] ?? null;
    render();
  });
  render();
  const cibleId = e.cibleType === 'vehicule' ? e.vehicule?.id : e.conducteur?.id;
  return {
    node: el('div', {}, [zone, input]),
    async upload() {
      if (!state.file) {
        return null;
      }
      const fd = new FormData();
      fd.append('cible_type', e.cibleType);
      fd.append('cible_id', cibleId);
      fd.append('type', docTypePour(e));
      fd.append('nom_affiche', state.file.name.replace(/\.[^.]+$/, '').slice(0, 120));
      fd.append('fichier', state.file);
      const data = await uploadDocument(fd);
      return data?.document?.id ?? null;
    },
  };
}

// ---------------------------------------------------------------- feuilles (contenu)

/**
 * Construit le contenu d'une feuille. Retourne { titre, sousTitre, fields, aide, libelle, submit }.
 * `ctx` : { types, vehicules, conducteurs, rappels } pour « nouvelle » ; `e` pour les autres.
 */
export function buildSheetContent(kind, ctx, e = null) {
  if (kind === 'nouvelle') {
    return buildNouvelle(ctx);
  }
  if (kind === 'rdv') {
    return buildRdv(e);
  }
  if (kind === 'fait') {
    return buildFait(e);
  }
  return buildReporter(e);
}

function buildNouvelle(ctx) {
  const state = { pour: ctx.preCible?.type ?? 'vehicule', mode: 'date' };
  const vehiculeOptions = ctx.vehicules.map((v) => ({ value: v.id, label: `${v.marque} ${v.modele} · ${v.plaque}` }));
  const conducteurOptions = ctx.conducteurs.map((c) => ({ value: c.id, label: `${c.prenom} ${c.nom}` }));
  const typesDe = (cible) => ctx.types.filter((t) => t.actif && t.cible === cible);

  const cibleSlot = el('div', { className: 'pf-fld' });
  const typeSlot = el('div', { className: 'pf-fld' });
  const modeSlot = el('div', { className: 'pf-fld' });
  const valeurSlot = el('div', { className: 'pf-fld' });
  const repeteSlot = el('div', { className: 'pf-fld' });
  const noteInput = el('input', { id: 'pf-ne-note', type: 'text', className: 'pf-inp is-lg', maxLength: '200', placeholder: 'Centre habituel, contrat, remarque…' });
  const aide = el('p', { className: 'pf-hlp' });
  const refs = {};

  const nomDestinataire = () => {
    if (state.pour === 'vehicule') {
      const v = ctx.vehicules.find((x) => x.id === refs.cible?.value);
      return v?.conducteur ? shortDriverName(v.conducteur.prenom, v.conducteur.nom) : null;
    }
    const c = ctx.conducteurs.find((x) => x.id === refs.cible?.value);
    return c ? shortDriverName(c.prenom, c.nom) : null;
  };

  const majAide = () => {
    const r = ctx.rappels;
    const dest = nomDestinataire();
    const qui = r?.destGestionnaires === false ? '' : 'aux gestionnaires';
    const conducteur = r?.destConducteur === false || !dest ? '' : ` et à ${dest}`;
    if (!r || r.paliers.length === 0 || !r.actif) {
      aide.textContent = 'Les rappels par e-mail sont désactivés dans les réglages.';
      return;
    }
    aide.textContent = `Les rappels partiront ${paliersTexte(r.paliers).replace(' jours', '')} jours avant, ${qui}${conducteur}.`.replace(', .', '.');
  };

  const majRepetition = () => {
    const type = ctx.types.find((t) => t.id === refs.type?.value);
    const valeur = state.mode === 'km'
      ? (type?.frequenceKm ? String(type.frequenceKm) : '')
      : (type?.frequenceMois ? String(type.frequenceMois) : '');
    refs.repete = selectEl('pf-ne-repete', repetitionOptions(state.mode), valeur);
    if (![...refs.repete.options].some((o) => o.value === valeur)) {
      refs.repete.appendChild(el('option', { value: valeur, textContent: state.mode === 'km' ? `Tous les ${formatNumber(Number(valeur))} km` : `Tous les ${valeur} mois` }));
      refs.repete.value = valeur;
    }
    repeteSlot.replaceChildren(el('label', { for: 'pf-ne-repete', textContent: 'Se répète' }), refs.repete);
    if (state.mode === 'date' && refs.valeur && refs.valeur.type === 'date' && type?.frequenceMois) {
      refs.valeur.value = addMonthsIso(todayIso(), type.frequenceMois);
    }
  };

  const majMode = () => {
    modeSlot.replaceChildren(el('label', { textContent: 'Échéance' }), segmented(
      state.pour === 'vehicule'
        ? [{ value: 'date', label: 'À une date' }, { value: 'km', label: 'À un kilométrage' }]
        : [{ value: 'date', label: 'À une date' }],
      state.mode,
      (v) => {
        state.mode = v;
        majValeur();
        majRepetition();
      },
    ));
  };

  const majValeur = () => {
    if (state.mode === 'km') {
      refs.valeur = makeKmField('pf-ne-valeur', null);
      valeurSlot.replaceChildren(el('label', { for: 'pf-ne-valeur', textContent: 'Kilométrage' }), refs.valeur);
    } else {
      const type = ctx.types.find((t) => t.id === refs.type?.value);
      refs.valeur = el('input', {
        id: 'pf-ne-valeur',
        type: 'date',
        className: 'pf-inp is-lg',
        value: type?.frequenceMois ? addMonthsIso(todayIso(), type.frequenceMois) : todayIso(),
      });
      valeurSlot.replaceChildren(el('label', { for: 'pf-ne-valeur', textContent: 'Date' }), refs.valeur);
    }
  };

  const majType = () => {
    const options = typesDe(state.pour).map((t) => ({ value: t.id, label: t.nom }));
    refs.type = selectEl('pf-ne-type', options, ctx.preType && options.some((o) => o.value === ctx.preType) ? ctx.preType : options[0]?.value ?? '');
    refs.type.addEventListener('change', () => {
      majValeur();
      majRepetition();
    });
    typeSlot.replaceChildren(el('label', { for: 'pf-ne-type', textContent: 'Type' }), refs.type);
  };

  const majCible = () => {
    const opts = state.pour === 'vehicule' ? vehiculeOptions : conducteurOptions;
    const pre = ctx.preCible?.type === state.pour ? ctx.preCible.id : opts[0]?.value ?? '';
    refs.cible = selectEl('pf-ne-cible', opts, pre);
    refs.cible.addEventListener('change', majAide);
    cibleSlot.replaceChildren(el('label', { for: 'pf-ne-cible', textContent: state.pour === 'vehicule' ? 'Véhicule' : 'Conducteur' }), refs.cible);
  };

  const pourSeg = el('div', { className: 'pf-fld' }, [
    el('label', { textContent: 'Pour' }),
    segmented(
      [{ value: 'vehicule', label: 'Un véhicule' }, { value: 'conducteur', label: 'Un conducteur' }],
      state.pour,
      (v) => {
        state.pour = v;
        state.mode = 'date';
        majCible();
        majType();
        majMode();
        majValeur();
        majRepetition();
        majAide();
      },
    ),
  ]);

  majCible();
  majType();
  majMode();
  majValeur();
  majRepetition();
  majAide();

  return {
    titre: 'Nouvelle échéance',
    fields: [
      el('div', { className: 'pf-f2' }, [pourSeg, cibleSlot]),
      el('div', { className: 'pf-f2' }, [typeSlot, modeSlot]),
      el('div', { className: 'pf-f2' }, [valeurSlot, repeteSlot]),
      field('Note (facultatif)', noteInput, 'pf-ne-note'),
    ],
    aide,
    libelle: 'Ajouter l’échéance',
    async submit() {
      if (!refs.cible?.value || !refs.type?.value) {
        throw new Error(state.pour === 'vehicule' ? 'Ajoutez d’abord un véhicule.' : 'Ajoutez d’abord un conducteur.');
      }
      const payload = {
        cible_type: state.pour,
        type_id: refs.type.value,
        mode: state.mode,
        note: noteInput.value.trim() || null,
      };
      payload[state.pour === 'vehicule' ? 'vehicule_id' : 'conducteur_id'] = refs.cible.value;
      if (state.mode === 'km') {
        const km = parseKm(refs.valeur.value);
        if (km === null) {
          throw new Error('Indiquez le kilométrage de l’échéance.');
        }
        payload.km_echeance = km;
        payload.repetition_km = refs.repete.value === '' ? null : Number(refs.repete.value);
        payload.repetition_mois = null;
      } else {
        if (!refs.valeur.value) {
          throw new Error('Indiquez la date de l’échéance.');
        }
        payload.date_echeance = refs.valeur.value;
        payload.repetition_mois = refs.repete.value === '' ? null : Number(refs.repete.value);
        payload.repetition_km = null;
      }
      const data = await createEcheance(payload);
      return data?.echeance ?? null;
    },
  };
}

function buildRdv(e) {
  const rdvExistant = e.rdv;
  const date = el('input', { id: 'pf-rdv-date', type: 'date', className: 'pf-inp is-lg', min: todayIso(), value: rdvExistant ? String(rdvExistant.le).slice(0, 10) : '' });
  const heure = el('input', { id: 'pf-rdv-heure', type: 'time', className: 'pf-inp is-lg', value: rdvExistant ? String(rdvExistant.le).slice(11, 16) : '09:00' });
  const lieu = el('input', { id: 'pf-rdv-lieu', type: 'text', className: 'pf-inp is-lg', maxLength: '120', value: rdvExistant?.lieu ?? '', placeholder: 'Centre, garage…' });
  const note = el('input', { id: 'pf-rdv-note', type: 'text', className: 'pf-inp is-lg', maxLength: '200', value: rdvExistant?.note ?? '', placeholder: 'Prévoir 45 minutes' });
  const conducteur = e.conducteur ? shortDriverName(e.conducteur.prenom, e.conducteur.nom) : null;
  const prevenir = el('input', { id: 'pf-rdv-prevenir', type: 'checkbox', checked: rdvExistant ? rdvExistant.prenvenirConducteur ?? rdvExistant.prevenirConducteur : true });
  const fields = [
    el('div', { className: 'pf-f2' }, [field('Date', date, 'pf-rdv-date'), field('Heure', heure, 'pf-rdv-heure')]),
    field('Lieu', lieu, 'pf-rdv-lieu'),
    field('Note (facultatif)', note, 'pf-rdv-note'),
  ];
  if (conducteur) {
    fields.push(el('label', { className: 'pf-ec-check', for: 'pf-rdv-prevenir' }, [prevenir, el('span', { textContent: `Prévenir ${conducteur} par e-mail` })]));
  }
  return {
    titre: rdvExistant ? 'Modifier le rendez-vous' : 'Prendre rendez-vous',
    sousTitre: `${titreEcheance(e)} · ${nomCible(e)}`,
    fields,
    aide: el('p', { className: 'pf-hlp', textContent: `Les relances du lundi s’arrêtent jusqu’au rendez-vous. La veille, un rappel part aux gestionnaires${conducteur ? ` et à ${conducteur}` : ''}.` }),
    libelle: 'Enregistrer le rendez-vous',
    async submit() {
      if (!date.value) {
        throw new Error('Indiquez la date du rendez-vous.');
      }
      const data = await planifierRdv({
        id: e.id,
        date: date.value,
        heure: heure.value || '09:00',
        lieu: lieu.value.trim() || null,
        note: note.value.trim() || null,
        prevenir_conducteur: conducteur ? prevenir.checked : false,
      });
      return data?.echeance ?? null;
    },
  };
}

function buildFait(e) {
  const jour = todayIso();
  const faitLe = el('input', { id: 'pf-fait-date', type: 'date', className: 'pf-inp is-lg', max: jour, value: jour });
  const km = makeKmField('pf-fait-km', e.vehicule?.kilometrage ?? null);
  const lieu = el('input', { id: 'pf-fait-lieu', type: 'text', className: 'pf-inp is-lg', maxLength: '120', value: e.rdv?.lieu ?? '' });
  const state = { resultat: 'favorable' };
  const justificatif = justificatifZone(e, { facultatif: true });
  const estQualification = e.qualificationId !== null;
  const frequence = e.mode === 'km' ? e.repetitionKm : e.repetitionMois;

  const prochaine = { date: '', km: null };
  const prochaineBloc = el('div', { className: 'pf-ec-next' });
  const prochaineEditeur = el('div', { className: 'pf-ec-next-edit', hidden: true });
  const calculProchaine = () => {
    if (e.mode === 'km') {
      const base = parseKm(km.value) ?? e.vehicule?.kilometrage ?? e.kmEcheance;
      prochaine.km = e.repetitionKm ? base + e.repetitionKm : null;
    } else {
      prochaine.date = e.repetitionMois ? addMonthsIso(faitLe.value || jour, e.repetitionMois) : '';
    }
  };
  const dateEdit = el('input', { id: 'pf-fait-next', type: 'date', className: 'pf-inp is-lg', value: '' });
  const kmEdit = makeKmField('pf-fait-next-km', null);
  prochaineEditeur.appendChild(e.mode === 'km' ? kmEdit : dateEdit);

  const renderProchaine = () => {
    calculProchaine();
    prochaineBloc.textContent = '';
    const aucune = e.mode === 'km' ? prochaine.km === null : prochaine.date === '';
    const valeur = e.mode === 'km'
      ? (prochaine.km !== null ? `${formatNumber(prochaine.km)} km` : '')
      : (prochaine.date ? dateSansJour(prochaine.date) : '');
    const dans = e.mode === 'km'
      ? `Tous les ${formatNumber(e.repetitionKm ?? 0)} km, comme le prévoit le type.`
      : `Dans ${frequenceCourte(e.repetitionMois)}, comme le prévoit le type.`;
    prochaineBloc.appendChild(el('span', { className: `pf-ec-sq pf-ec-sq-${categorieInfo(e.type.categorie).css}` }));
    prochaineBloc.appendChild(el('span', { className: 'pf-ec-next-txt' }, [
      el('b', { textContent: aucune ? 'Pas de prochaine échéance prévue' : `${titreEcheance(e)} · ${valeur}` }),
      el('span', { textContent: aucune ? 'Ce type ne se répète pas : vous pourrez en ajouter une quand vous voulez.' : dans }),
    ]));
    prochaineBloc.appendChild(el('button', {
      type: 'button',
      className: 'pf-ec-link is-dark',
      textContent: 'Modifier',
      onClick: () => {
        prochaineEditeur.hidden = !prochaineEditeur.hidden;
        if (!prochaineEditeur.hidden) {
          if (e.mode === 'km') {
            kmEdit.value = prochaine.km !== null ? `${formatNumber(prochaine.km)} km` : '';
          } else {
            dateEdit.value = prochaine.date || addMonthsIso(faitLe.value || jour, 12);
          }
        }
      },
    }));
  };
  faitLe.addEventListener('change', renderProchaine);
  km.addEventListener('blur', renderProchaine);
  renderProchaine();

  const fields = [
    el('div', { className: 'pf-f3' }, [
      field('Fait le', faitLe, 'pf-fait-date'),
      field('Kilométrage', km, 'pf-fait-km'),
      field('Lieu', lieu, 'pf-fait-lieu'),
    ]),
  ];
  if (e.type.categorie === 'controle_technique') {
    fields.push(el('div', { className: 'pf-fld' }, [
      el('label', { textContent: 'Résultat' }),
      segmented(
        [{ value: 'favorable', label: 'Favorable' }, { value: 'contre_visite', label: 'Contre-visite' }, { value: 'defavorable', label: 'Défavorable' }],
        state.resultat,
        (v) => { state.resultat = v; },
      ),
    ]));
  }
  fields.push(el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Justificatif' }), justificatif.node]));
  fields.push(el('div', { className: 'pf-fld' }, [
    el('label', { textContent: estQualification ? 'Nouvelle date d’expiration' : 'Prochaine échéance' }),
    estQualification ? el('div', {}, [dateEdit]) : prochaineBloc,
    estQualification ? null : prochaineEditeur,
  ]));
  if (estQualification) {
    dateEdit.hidden = false;
    prochaineEditeur.hidden = true;
  }

  return {
    titre: 'Marquer comme fait',
    sousTitre: `${titreEcheance(e)} · ${nomCible(e)}`,
    fields,
    aide: el('p', { className: 'pf-hlp', textContent: 'Le justificatif rejoint les documents. Les rappels de cette échéance s’arrêtent.' }),
    libelle: 'Marquer comme fait',
    async submit() {
      const payload = { id: e.id, fait_le: faitLe.value || jour, fait_km: parseKm(km.value), lieu: lieu.value.trim() || null };
      if (e.type.categorie === 'controle_technique') {
        payload.resultat = state.resultat;
      }
      if (estQualification) {
        if (!dateEdit.value) {
          throw new Error('Indiquez la nouvelle date d’expiration.');
        }
        payload.prochaine_date = dateEdit.value;
      } else if (e.mode === 'km') {
        const edit = !prochaineEditeur.hidden ? parseKm(kmEdit.value) : prochaine.km;
        payload.prochain_km = edit;
      } else {
        payload.prochaine_date = !prochaineEditeur.hidden && dateEdit.value ? dateEdit.value : (prochaine.date || null);
      }
      const documentId = await justificatif.upload();
      if (documentId) {
        payload.document_id = documentId;
      }
      const data = await marquerEcheanceFaite(payload);
      return data?.echeance ?? null;
    },
  };
}

function frequenceCourte(mois) {
  if (!mois) {
    return '—';
  }
  if (mois % 12 === 0) {
    const ans = mois / 12;
    return ans === 1 ? '1 an' : `${ans} ans`;
  }
  return `${mois} mois`;
}

function buildReporter(e) {
  const km = e.mode === 'km';
  const nouvelle = el('input', {
    id: 'pf-rep-valeur',
    type: km ? 'text' : 'date',
    className: 'pf-inp is-lg',
    value: km ? '' : addDaysIso(e.dateEcheance ?? todayIso(), 30),
  });
  let kmField = null;
  if (km) {
    kmField = makeKmField('pf-rep-valeur', e.kmEcheance + 1000);
  }
  const motif = el('textarea', { id: 'pf-rep-motif', className: 'pf-inp is-lg pf-ec-ta', maxLength: '300', rows: '3', placeholder: 'Pourquoi reporter ?' });
  const justificatif = justificatifZone(e, { facultatif: true });
  return {
    titre: 'Reporter l’échéance',
    sousTitre: km ? `Prévue à ${formatNumber(e.kmEcheance)} km` : `Prévue le ${jourLong(e.dateEcheance)}`,
    sousTitre2: `${titreEcheance(e)} · ${nomCible(e)}`,
    fields: [
      field(km ? 'Nouveau kilométrage' : 'Nouvelle date', kmField ?? nouvelle, 'pf-rep-valeur'),
      field('Motif (obligatoire)', motif, 'pf-rep-motif'),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Justificatif (facultatif)' }), justificatif.node]),
    ],
    aide: el('p', { className: 'pf-hlp', textContent: 'Le report est noté dans l’historique avec son motif.' }),
    libelle: 'Reporter',
    async submit() {
      const texte = motif.value.trim();
      if (texte.length < 3) {
        throw new Error('Expliquez en quelques mots pourquoi vous reportez (3 caractères minimum).');
      }
      const payload = { id: e.id, motif: texte };
      if (km) {
        const n = parseKm(kmField.value);
        if (n === null || n <= e.kmEcheance) {
          throw new Error('Le nouveau kilométrage doit dépasser l’ancien.');
        }
        payload.nouveau_km = n;
      } else {
        if (!nouvelle.value) {
          throw new Error('Indiquez la nouvelle date.');
        }
        payload.nouvelle_date = nouvelle.value;
      }
      const documentId = await justificatif.upload();
      if (documentId) {
        payload.document_id = documentId;
      }
      const data = await reporterEcheance(payload);
      return data?.echeance ?? null;
    },
  };
}

// ---------------------------------------------------------------- panneau de détail

function texteAlerte(e) {
  const chip = statutChip(e);
  if (e.urgence === 'fait') {
    return { tone: 'green', titre: `Fait le ${e.faitLe ? jourLong(e.faitLe) : ''}`, texte: e.lieu ? e.lieu : '' };
  }
  if (e.statut === 'rdv_pris' && e.rdv) {
    const jour = String(e.rdv.le).slice(0, 10);
    const lieu = e.rdv.lieu ? `${e.rdv.lieu}. ` : '';
    const reste = e.urgence === 'retard' && e.type.categorie === 'controle_technique'
      ? 'Le contrôle reste dépassé : le véhicule ne doit pas circuler d’ici là.'
      : '';
    return {
      tone: 'blue',
      titre: `Rendez-vous ${jourLong(jour)} à ${heureCourte(e.rdv.le)}`,
      texte: `${lieu}${reste}`.trim(),
    };
  }
  if (e.mode === 'km') {
    if ((e.kmRestants ?? 0) <= 0) {
      return { tone: 'red', titre: `Dépassé de ${formatNumber(-(e.kmRestants ?? 0))} km`, texte: `Prévu à ${formatNumber(e.kmEcheance)} km.` };
    }
    return {
      tone: e.urgence === 'bientot' ? 'amber' : 'grey',
      titre: chip.text,
      texte: `À faire à ${formatNumber(e.kmEcheance)} km${e.dateEstimee ? `, vers le ${jourMoisCourt(e.dateEstimee)}` : ''}.`,
    };
  }
  if (e.urgence === 'retard') {
    const j = -e.jours;
    return {
      tone: 'red',
      titre: `Dépassé depuis ${j} jour${j > 1 ? 's' : ''}`,
      texte: `Prévu le ${jourLong(e.dateEcheance)}.${e.type.categorie === 'controle_technique' ? ' Le véhicule ne doit plus circuler sans contrôle valide.' : ''}`,
    };
  }
  return {
    tone: e.urgence === 'bientot' ? 'amber' : 'grey',
    titre: chip.text,
    texte: `À faire avant le ${jourLong(e.dateEcheance)}.`,
  };
}

function rappelsCard(detail, e) {
  const rows = [];
  const dot = (tone) => el('span', { className: `pf-ec-dot is-${tone}` });
  for (const r of detail.rappels ?? []) {
    let tone = 'grey';
    let droite = '';
    if (r.palier === 'relance') {
      tone = r.etat === 'actif' ? 'red' : 'grey';
      droite = r.etat === 'suspendu' ? 'suspendue' : (r.etat === 'actif' ? `jusqu’au ${e.type.categorie === 'controle_technique' ? 'contrôle' : 'règlement'}` : 'désactivée');
    } else if (r.palier === 'veille') {
      tone = 'blue';
      droite = r.date ? `${jourMoisCourt(r.date)}` : '';
    } else {
      tone = r.etat === 'envoye' ? 'green' : 'grey';
      droite = r.date ? jourMoisCourt(r.date) : '';
    }
    rows.push(el('div', { className: 'pf-ec-lrow' }, [
      el('span', { className: 'pf-ec-llabel' }, [dot(tone), r.libelle.replace('Relance chaque lundi', 'Relance chaque lundi')]),
      el('span', { className: 'pf-ec-lval', textContent: droite }),
    ]));
  }
  if (rows.length === 0) {
    return null;
  }
  const tousEnvoyes = (detail.rappels ?? []).every((r) => r.etat === 'envoye' || r.palier === 'relance');
  const titre = e.statut === 'rdv_pris' || !tousEnvoyes ? 'Rappels' : 'Rappels envoyés';
  return el('section', { className: 'pf-ec-card' }, [el('h5', { textContent: titre }), ...rows]);
}

function historiqueCard(detail, e) {
  const rows = [];
  const dernier = detail.dernierFait;
  if (dernier) {
    const resultat = dernier.resultat ? ` · ${{ favorable: 'favorable', contre_visite: 'contre-visite', defavorable: 'défavorable' }[dernier.resultat]}` : '';
    rows.push(['Dernier ' + (e.type.categorie === 'controle_technique' ? 'contrôle' : 'passage') + resultat, jourMoisAnnee(dernier.faitLe)]);
    if (dernier.lieu) {
      rows.push([e.type.categorie === 'controle_technique' ? 'Centre' : 'Lieu', dernier.lieu]);
    }
  }
  const libelles = {
    rdv: 'Rendez-vous pris',
    rdv_modifie: 'Rendez-vous modifié',
    rdv_annule: 'Rendez-vous annulé',
    report: 'Reportée',
    fait: 'Faite',
    annulation: 'Annulée',
  };
  for (const ev of [...(detail.historique ?? [])].reverse()) {
    if (ev.type === 'creation' || !libelles[ev.type]) {
      continue;
    }
    const acteur = ev.acteur && (ev.type === 'rdv' || ev.type === 'rdv_modifie') ? ` par ${ev.acteur}` : '';
    rows.push([`${libelles[ev.type]}${acteur}${ev.motif && ev.type === 'report' ? ` · ${ev.motif}` : ''}`, jourMoisCourt(String(ev.creeLe).slice(0, 10))]);
  }
  if (rows.length === 0) {
    return null;
  }
  return el('section', { className: 'pf-ec-card' }, [
    el('h5', { textContent: 'Historique' }),
    ...rows.slice(0, 5).map(([a, b]) => el('div', { className: 'pf-ec-lrow' }, [
      el('span', { className: 'pf-ec-llabel', textContent: a }),
      el('span', { className: 'pf-ec-lval', textContent: b }),
    ])),
  ]);
}

/**
 * Panneau de détail d'une échéance (bureau et mobile).
 * `actions` : { rdv, fait, reporter, joindre, ouvrirDoc } ; `peutAgir` faux pour un conducteur.
 */
export function buildDetail(detail, actions, { peutAgir = true } = {}) {
  const e = detail.echeance;
  const alerte = texteAlerte(e);
  const cat = categorieInfo(e.type.categorie);
  const nodes = [];

  nodes.push(el('div', { className: 'pf-ec-dtype', textContent: e.type.nom }));
  nodes.push(el('h3', { className: 'pf-ec-dtitle', textContent: e.cibleType === 'vehicule' ? nomCible(e) : (e.conducteur ? `${e.conducteur.prenom} ${e.conducteur.nom}` : titreEcheance(e)) }));
  if (e.cibleType === 'vehicule' && e.vehicule) {
    nodes.push(el('div', { className: 'pf-ec-dplate' }, [
      buildPlaque(e.vehicule.plaque),
      e.conducteur ? el('span', { className: 'pf-ec-dwho', textContent: shortDriverName(e.conducteur.prenom, e.conducteur.nom) }) : null,
    ]));
  } else if (e.cibleType === 'conducteur') {
    nodes.push(el('div', { className: 'pf-ec-dplate' }, [el('span', { className: 'pf-ec-dwho', textContent: titreEcheance(e) })]));
  }
  nodes.push(el('div', { className: `pf-ec-alert is-${alerte.tone}` }, [
    el('b', { textContent: alerte.titre }),
    alerte.texte ? el('span', { textContent: alerte.texte }) : null,
  ]));

  if (peutAgir && e.statut !== 'fait') {
    const boutons = [];
    const enRdv = e.statut === 'rdv_pris';
    if (!enRdv) {
      boutons.push(el('button', { type: 'button', className: 'pf-ec-btn is-dark', textContent: 'Prendre rendez-vous', onClick: actions.rdv }));
    }
    boutons.push(el('button', { type: 'button', className: `pf-ec-btn${enRdv ? ' is-dark' : ''}`, textContent: 'Marquer comme fait', onClick: actions.fait }));
    if (enRdv) {
      boutons.push(el('button', { type: 'button', className: 'pf-ec-btn', textContent: 'Modifier le rendez-vous', onClick: actions.rdv }));
    }
    boutons.push(el('button', { type: 'button', className: 'pf-ec-btn', textContent: 'Reporter', onClick: actions.reporter }));
    nodes.push(el('div', { className: 'pf-ec-acts' }, boutons));
  }

  const rappels = e.cibleType === 'conducteur' && !peutAgir ? null : rappelsCard(detail, e);
  if (rappels) {
    nodes.push(rappels);
  }
  const histo = historiqueCard(detail, e);
  if (histo) {
    nodes.push(histo);
  }
  const doc = (detail.documents ?? [])[0];
  if (doc) {
    nodes.push(el('button', { type: 'button', className: 'pf-ec-doc', onClick: () => actions.ouvrirDoc?.(doc) }, [
      el('span', { className: 'pf-ec-docbadge', textContent: /pdf/i.test(doc.mime) ? 'PDF' : 'IMG' }),
      el('span', { textContent: doc.nomAffiche }),
    ]));
  }
  if (peutAgir && e.statut !== 'fait') {
    nodes.push(el('button', {
      type: 'button',
      className: 'pf-ec-join',
      textContent: `＋ Joindre ${e.type.categorie === 'controle_technique' ? 'le nouveau PV' : 'un justificatif'}`,
      onClick: actions.joindre,
    }));
  }
  void cat;
  void iconDocument;

  return nodes;
}
