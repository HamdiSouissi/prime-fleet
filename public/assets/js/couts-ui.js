// Éléments communs de l'écran Coûts (phase 4), bureau et mobile : formats, catégories, formulaire de dépense,
// panneau d'une facture. Toute donnée venue de l'API est posée avec textContent.

import { factureFichierUrl, fetchBlobApi, ouvrirApi } from './api.js';
import { buildPlaque, el, todayIso } from './format.js';
import { iconInvoice } from './icons.js';

export const CATEGORIES = [
  { cle: 'carburant', nom: 'Carburant', css: 'fu' },
  { cle: 'assurance', nom: 'Assurance', css: 'as' },
  { cle: 'entretien', nom: 'Entretien', css: 'en' },
  { cle: 'reparations', nom: 'Réparations', css: 'rp' },
  { cle: 'autre', nom: 'Autre', css: 'au' },
];

export const categorieInfo = (cle) => CATEGORIES.find((c) => c.cle === cle) ?? CATEGORIES[4];

const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 48916 € (arrondi à l'euro, pour les totaux). */
export const euros = (centimes) => `${nf0.format(Math.round((centimes ?? 0) / 100))} €`;
/** 68,40 € (au centime, pour une facture). */
export const eurosCent = (centimes) => `${nf2.format((centimes ?? 0) / 100)} €`;
/** 0,41 € (coût au kilomètre). */
export const eurosKm = (centimesParKm) => `${nf2.format((centimesParKm ?? 0) / 100)} €`;
export const nombre = (n) => nf0.format(n ?? 0);

const isoDate = (iso) => {
  const [a, m, j] = String(iso ?? '').slice(0, 10).split('-').map(Number);
  return { annee: a, mois: m, jour: j, date: new Date(a, (m || 1) - 1, j || 1, 12) };
};

/** « 18 déc. » */
export function dateCourte(iso) {
  const d = isoDate(iso);
  return `${d.jour} ${MOIS_COURTS[d.mois - 1] ?? ''}`;
}

/** « 18 décembre 2026 » */
export function dateMoyenne(iso) {
  const d = isoDate(iso);
  return `${d.jour === 1 ? '1er' : d.jour} ${MOIS_LONGS[d.mois - 1] ?? ''} ${d.annee}`;
}

/** « Mercredi 16 décembre 2026 » */
export function dateLongue(iso) {
  const d = isoDate(iso);
  const jour = JOURS[d.date.getDay()];
  return `${jour.charAt(0).toUpperCase()}${jour.slice(1)} ${dateMoyenne(iso)}`;
}

/** « 18/12/2026 » */
export function dateNumerique(iso) {
  const d = isoDate(iso);
  return `${String(d.jour).padStart(2, '0')}/${String(d.mois).padStart(2, '0')}/${d.annee}`;
}

export const moisCourt = (cle) => MOIS_COURTS[Number(String(cle).slice(5, 7)) - 1] ?? '';
export const moisLong = (index) => MOIS_LONGS[index] ?? '';

/** « il y a 4 min », « hier », « 16 déc. ». */
export function depuis(dateTime) {
  const d = new Date(String(dateTime).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const minutes = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (minutes < 1) {
    return 'à l’instant';
  }
  if (minutes < 60) {
    return `il y a ${minutes} min`;
  }
  if (minutes < 60 * 24) {
    const h = Math.round(minutes / 60);
    return `il y a ${h} h`;
  }
  const hier = new Date();
  hier.setDate(hier.getDate() - 1);
  if (d.toDateString() === hier.toDateString()) {
    return 'hier';
  }
  return dateCourte(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
}

export const nomVehicule = (v) => (v ? `${v.marque} ${v.modele}` : 'Toute la flotte');

/** « Karim B. » */
export const nomCourt = (c) => (c?.prenom ? `${c.prenom}${c.nom ? ` ${String(c.nom).charAt(0)}.` : ''}` : '');

export const STATUTS_FACTURE = {
  en_lecture: { libelle: 'En lecture', css: 'b' },
  a_verifier: { libelle: 'À vérifier', css: 'a' },
  illisible: { libelle: 'Illisible', css: 'r' },
  validee: { libelle: 'Validée', css: 'g' },
  justificatif: { libelle: 'Validée', css: 'g' },
  refusee: { libelle: 'Refusée', css: 'n' },
};

export function pastilleStatut(statut, extra = '') {
  const s = STATUTS_FACTURE[statut] ?? STATUTS_FACTURE.a_verifier;
  return el('span', { className: `pf-ct-st is-${s.css} ${extra}`.trim(), textContent: s.libelle });
}

/** Origine d'une facture dans les listes : photo, PDF ou saisie. */
export function origineFacture(f) {
  if (f.mime === 'application/pdf') {
    return 'PDF';
  }
  return 'photo';
}

export const MOTIFS_REFUS = [
  { value: 'doublon', label: 'C’est un doublon' },
  { value: 'hors_flotte', label: 'Ce n’est pas une dépense de la flotte' },
  { value: 'autre', label: 'Autre motif' },
];

// ---------------------------------------------------------------------------------------------
// Justificatif : vignette (image) ou pictogramme (PDF), jamais d'HTML venu de l'extérieur.

/** Visuel de la facture : miniature servie par l'API, ou carte « PDF ». */
export function buildJustificatif(facture, { flou = false, grand = false } = {}) {
  const box = el('div', { className: `pf-ct-rcpt${grand ? ' is-big' : ''}${flou ? ' is-blur' : ''}` });
  if (facture?.aMiniature) {
    const img = el('img', { alt: `Justificatif ${facture.nomAffiche ?? ''}`.trim() });
    box.appendChild(img);
    // L'API refuse les liens directs sans en-tête : l'image passe par fetch puis une URL Blob.
    fetchBlobApi(factureFichierUrl(facture.id, { miniature: true })).then(({ blob }) => {
      const objet = URL.createObjectURL(blob);
      img.addEventListener('load', () => URL.revokeObjectURL(objet), { once: true });
      img.src = objet;
    }).catch(() => box.classList.add('is-doc'));
  } else {
    box.classList.add('is-doc');
    box.appendChild(el('span', { className: 'pf-ct-rcpt-ic' }, [iconInvoice()]));
    box.appendChild(el('b', { textContent: facture?.mime === 'application/pdf' ? 'PDF' : 'Justificatif' }));
    box.appendChild(el('span', { textContent: facture?.nomAffiche ?? '' }));
  }

  return box;
}

export function lienOuvrirFichier(facture, libelle) {
  return el('button', {
    type: 'button',
    className: 'pf-ec-link',
    textContent: libelle ?? (facture.mime === 'application/pdf' ? 'Ouvrir le PDF' : 'Ouvrir la photo'),
    onClick: () => { ouvrirApi(factureFichierUrl(facture.id)).catch(() => {}); },
  });
}

// ---------------------------------------------------------------------------------------------
// Formulaire de dépense (feuille « Nouvelle dépense », correction d'une facture, modification).

export function parseMontant(brut) {
  const texte = String(brut ?? '').replace(/[\s\u00a0\u202f€]/g, '').replace(',', '.');
  if (texte === '' || !/^\d+(\.\d{1,2})?$/.test(texte)) {
    return null;
  }

  return Math.round(Number(texte) * 100);
}

export function parseEntier(brut) {
  const texte = String(brut ?? '').replace(/[\s\u00a0\u202fkm]/gi, '');
  return /^\d+$/.test(texte) ? Number(texte) : null;
}

export function parseLitres(brut) {
  const texte = String(brut ?? '').replace(/[\s\u00a0\u202fL]/gi, '').replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(texte) ? Number(texte) : null;
}

const champ = (libelle, control, forId = null, extra = null) => el('div', { className: 'pf-fld' }, [
  el('label', { for: forId, textContent: libelle }),
  control,
  extra,
]);

const decimalVersTexte = (n) => (n === null || n === undefined ? '' : String(n).replace('.', ','));
const centimesVersTexte = (c) => (c === null || c === undefined ? '' : nf2.format(c / 100));

/**
 * Construit le formulaire d'une dépense.
 * valeurs : valeurs initiales (même forme que la facture lue ou la dépense). signalerManquants : entoure en orange
 * les champs que la lecture n'a pas trouvés.
 * Retourne { node, lire() } ; lire() renvoie { ok, payload, erreur }.
 */
export function buildDepenseForm({ vehicules, categoriesPerso = [], valeurs = {}, signalerManquants = false, idPrefixe = 'ct', variante = 'feuille' }) {
  const etat = { categorie: valeurs.categorie ?? 'entretien', flotte: valeurs.flotte === true };
  const aujourdhui = todayIso();

  const vehiculeSel = el('select', { id: `${idPrefixe}-veh`, className: 'pf-inp is-lg' });
  const vehiculeNote = el('div', { className: 'pf-ct-warn', hidden: true });
  const remplirVehicules = () => {
    const courant = etat.flotte ? '__flotte' : vehiculeSel.value;
    vehiculeSel.textContent = '';
    vehiculeSel.appendChild(el('option', { value: '', textContent: 'Choisir un véhicule' }));
    for (const v of vehicules) {
      vehiculeSel.appendChild(el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}` }));
    }
    if (etat.categorie === 'assurance') {
      vehiculeSel.appendChild(el('option', { value: '__flotte', textContent: 'Toute la flotte' }));
    }
    vehiculeSel.value = [...vehiculeSel.options].some((o) => o.value === courant) ? courant : '';
  };
  const idVehiculeInitial = valeurs.vehicule?.id ?? valeurs.vehiculeId ?? '';
  remplirVehicules();
  vehiculeSel.value = etat.flotte ? '__flotte' : idVehiculeInitial;
  if (![...vehiculeSel.options].some((o) => o.value === vehiculeSel.value)) {
    vehiculeSel.value = '';
  }

  const dateInp = el('input', { id: `${idPrefixe}-date`, className: 'pf-inp is-lg', type: 'date', max: aujourdhui, value: valeurs.date ?? aujourdhui });
  const montantInp = el('input', { id: `${idPrefixe}-montant`, className: 'pf-inp is-lg', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: centimesVersTexte(valeurs.montantCentimes), placeholder: '0,00 €' });
  const tvaInp = el('input', { id: `${idPrefixe}-tva`, className: 'pf-inp is-lg', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: centimesVersTexte(valeurs.tvaCentimes) });
  const kmInp = el('input', { id: `${idPrefixe}-km`, className: 'pf-inp is-lg', type: 'text', inputmode: 'numeric', autocomplete: 'off', value: valeurs.km ? nombre(valeurs.km) : '' });
  const litresInp = el('input', { id: `${idPrefixe}-litres`, className: 'pf-inp is-lg', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: decimalVersTexte(valeurs.litres) });
  const fournisseurInp = el('input', { id: `${idPrefixe}-four`, className: 'pf-inp is-lg', type: 'text', maxlength: '120', value: valeurs.fournisseur ?? '' });
  const noteInp = el('input', { id: `${idPrefixe}-note`, className: 'pf-inp is-lg', type: 'text', maxlength: '200', value: valeurs.note ?? valeurs.libelle ?? '' });
  const persoSel = el('select', { id: `${idPrefixe}-perso`, className: 'pf-inp is-lg' });
  persoSel.appendChild(el('option', { value: '', textContent: 'Aucune (Autre)' }));
  for (const c of categoriesPerso.filter((x) => x.actif || x.id === valeurs.categoriePerso?.id)) {
    persoSel.appendChild(el('option', { value: c.id, textContent: c.nom }));
  }
  persoSel.value = valeurs.categoriePerso?.id ?? '';

  // Variante « panneau » (correction d'une facture, colonne étroite) : la catégorie est une liste déroulante.
  const panneau = variante === 'panneau';
  const catSel = el('select', { id: `${idPrefixe}-cat`, className: 'pf-inp is-lg', 'aria-label': 'Catégorie' },
    CATEGORIES.map((c) => el('option', { value: c.cle, textContent: c.nom })));
  catSel.value = etat.categorie;
  catSel.addEventListener('change', () => {
    etat.categorie = catSel.value;
    remplirVehicules();
    refresh();
  });
  const segEl = el('div', { className: 'pf-seg pf-ct-segs', role: 'group', 'aria-label': 'Catégorie' });
  const persoChamp = champ('Catégorie personnalisée', persoSel, persoSel.id);
  const litresChamp = champ('Litres', litresInp, litresInp.id);
  const refresh = () => {
    catSel.value = etat.categorie;
    segEl.textContent = '';
    for (const c of CATEGORIES) {
      segEl.appendChild(el('button', {
        type: 'button',
        className: c.cle === etat.categorie ? 'is-active' : '',
        'aria-pressed': c.cle === etat.categorie ? 'true' : 'false',
        textContent: c.nom,
        onClick: () => {
          etat.categorie = c.cle;
          remplirVehicules();
          refresh();
        },
      }));
    }
    persoChamp.hidden = etat.categorie !== 'autre' || categoriesPerso.length === 0;
    litresChamp.hidden = etat.categorie !== 'carburant';
  };
  refresh();

  const manquants = [];
  if (signalerManquants) {
    const marque = (inp, cond, message) => {
      if (cond) {
        inp.classList.add('is-warn');
        manquants.push(message);
      }
    };
    marque(vehiculeSel, vehiculeSel.value === '', 'Aucune plaque sur la facture');
    marque(montantInp, valeurs.montantCentimes === null || valeurs.montantCentimes === undefined, 'Montant non trouvé');
    marque(fournisseurInp, !valeurs.fournisseur, 'Fournisseur non trouvé');
    if (vehiculeSel.value === '' && !valeurs.plaqueLue) {
      vehiculeNote.textContent = 'Aucune plaque sur la facture';
      vehiculeNote.hidden = false;
    } else if (vehiculeSel.value === '') {
      vehiculeNote.textContent = `Plaque lue : ${valeurs.plaqueLue}, véhicule inconnu`;
      vehiculeNote.hidden = false;
    }
  }
  for (const inp of [vehiculeSel, montantInp, fournisseurInp]) {
    inp.addEventListener('input', () => inp.classList.remove('is-warn'));
    inp.addEventListener('change', () => inp.classList.remove('is-warn'));
  }

  const nodePanneau = el('div', { className: 'pf-ct-form is-panneau' }, [
    champ('Fournisseur', fournisseurInp, fournisseurInp.id),
    champ('Date', dateInp, dateInp.id),
    champ('Catégorie', catSel, catSel.id),
    persoChamp,
    el('div', { className: 'pf-ct-f2' }, [litresChamp, champ('Montant TTC', montantInp, montantInp.id)]),
    champ('Véhicule', vehiculeSel, vehiculeSel.id, vehiculeNote),
  ]);
  const node = panneau ? nodePanneau : el('div', { className: 'pf-ct-form' }, [
    el('div', { className: 'pf-ct-f2' }, [
      champ('Véhicule', vehiculeSel, vehiculeSel.id, vehiculeNote),
      champ('Date', dateInp, dateInp.id),
    ]),
    champ('Catégorie', segEl),
    persoChamp,
    el('div', { className: 'pf-ct-f3' }, [
      champ('Montant TTC', montantInp, montantInp.id),
      champ('dont TVA (facultatif)', tvaInp, tvaInp.id),
      champ('Kilométrage (facultatif)', kmInp, kmInp.id),
    ]),
    litresChamp,
    el('div', { className: 'pf-ct-f2' }, [
      champ('Fournisseur', fournisseurInp, fournisseurInp.id),
      champ('Note (facultatif)', noteInp, noteInp.id),
    ]),
  ]);

  const lire = () => {
    const flotte = vehiculeSel.value === '__flotte';
    if (vehiculeSel.value === '') {
      return { ok: false, erreur: 'Choisissez le véhicule concerné.', champ: vehiculeSel };
    }
    if (!dateInp.value) {
      return { ok: false, erreur: 'Indiquez la date de la dépense.', champ: dateInp };
    }
    if (dateInp.value > aujourdhui) {
      return { ok: false, erreur: 'La date ne peut pas être dans le futur.', champ: dateInp };
    }
    const montant = parseMontant(montantInp.value);
    if (montant === null || montant <= 0) {
      return { ok: false, erreur: 'Saisissez un montant supérieur à 0 €.', champ: montantInp };
    }
    let tva = null;
    if (tvaInp.value.trim() !== '') {
      tva = parseMontant(tvaInp.value);
      if (tva === null || tva > montant) {
        return { ok: false, erreur: 'La TVA est invalide.', champ: tvaInp };
      }
    }
    let km = null;
    if (kmInp.value.trim() !== '') {
      km = parseEntier(kmInp.value);
      if (km === null) {
        return { ok: false, erreur: 'Le kilométrage est invalide.', champ: kmInp };
      }
    }
    let litres = null;
    if (etat.categorie === 'carburant' && litresInp.value.trim() !== '') {
      litres = parseLitres(litresInp.value);
      if (litres === null || litres <= 0) {
        return { ok: false, erreur: 'Le nombre de litres est invalide.', champ: litresInp };
      }
    }
    const payload = {
      categorie: etat.categorie,
      date: dateInp.value,
      montant_centimes: montant,
      tva_centimes: tva,
      km,
      litres,
      fournisseur: fournisseurInp.value.trim() || null,
      note: noteInp.value.trim() || null,
    };
    if (flotte) {
      payload.flotte = true;
    } else {
      payload.vehicule_id = vehiculeSel.value;
    }
    if (etat.categorie === 'autre' && persoSel.value !== '') {
      payload.categorie_perso_id = persoSel.value;
    }

    return { ok: true, payload };
  };

  return { node, lire, premierChamp: dateInp, manquants };
}

// ---------------------------------------------------------------------------------------------
// Lignes « clé / valeur » d'une facture lue ou d'une dépense (maquette : .fr).

export function ligneInfo(libelle, valeur, { sousValeur = null } = {}) {
  return el('div', { className: 'pf-ct-fr' }, [
    el('small', { textContent: libelle }),
    el('b', {}, [valeur, sousValeur ? el('span', { className: 'pf-ct-mut', textContent: ` ${sousValeur}` }) : null]),
  ]);
}

/** Lignes de lecture d'une facture à vérifier. */
export function lignesFacture(f) {
  const cat = f.categorie ? categorieInfo(f.categorie).nom : '—';
  const litres = f.litres ? ` · ${String(f.litres).replace('.', ',')} L` : '';
  return [
    ligneInfo('Fournisseur', f.fournisseur ?? '—'),
    ligneInfo('Date', f.date ? dateMoyenne(f.date) : '—'),
    ligneInfo('Catégorie', `${cat}${f.categorie === 'carburant' ? litres : ''}`),
    ligneInfo('Montant TTC', f.montantCentimes !== null ? eurosCent(f.montantCentimes) : '—', {
      sousValeur: f.tvaCentimes ? `(TVA ${eurosCent(f.tvaCentimes)})` : null,
    }),
    ligneInfo('Véhicule', f.vehicule ? `${nomVehicule(f.vehicule)} · ${f.vehicule.plaque}` : '—'),
  ];
}

export const plaqueEl = (plaque) => buildPlaque(plaque);
