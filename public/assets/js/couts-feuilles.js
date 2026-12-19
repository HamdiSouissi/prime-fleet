// Feuilles et alertes de l'écran Coûts sur ordinateur (maquettes « Phase 4 », écrans 3, 4, 8, 12, 13 et 14).
// Chaque fonction monte la feuille dans `host` (la fenêtre qui l'ouvre) et rend la main via les rappels.

import {
  createDepense,
  deleteDepense,
  exportCoutsUrl,
  getDepense,
  getFacture,
  listCategoriesDepense,
  listVehicules,
  refuserFacture,
  telechargerApi,
  updateDepense,
  uploadFacture,
} from './api.js';
import {
  MOTIFS_REFUS,
  buildDepenseForm,
  buildJustificatif,
  categorieInfo,
  dateLongue,
  dateNumerique,
  eurosCent,
  ligneInfo,
  lienOuvrirFichier,
  nomVehicule,
} from './couts-ui.js';
import { el, formatFileSize } from './format.js';
import { iconTrash, iconUpload } from './icons.js';

/** Gestion d'une pile d'une seule feuille, fermée par Échap, dans une fenêtre. */
export function creerHoteFeuilles(host) {
  let overlay = null;
  let opener = null;
  let surFermeture = null;
  const onKey = (event) => {
    if (event.key === 'Escape' && overlay) {
      event.preventDefault();
      event.stopPropagation();
      fermer();
    }
  };
  function fermer() {
    document.removeEventListener('keydown', onKey, true);
    overlay?.remove();
    overlay = null;
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
    const cb = surFermeture;
    surFermeture = null;
    cb?.();
  }
  function monter(node, { onClose = null } = {}) {
    if (!overlay) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    overlay?.remove();
    overlay = node;
    surFermeture = onClose;
    host.appendChild(node);
    document.addEventListener('keydown', onKey, true);
  }

  return { monter, fermer, estOuverte: () => overlay !== null };
}

const feuille = (titre, contenu, largeur = 700, extra = null) => {
  const carte = el('div', { className: 'pf-sheet pf-ct-sheet' }, [
    el('div', { className: 'pf-shh' }, [el('h4', { textContent: titre }), extra]),
    ...contenu,
  ]);
  carte.style.width = `${largeur}px`; // CSSOM : l'attribut style est interdit par la CSP
  return el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, [carte]);
};

const pied = (gauche, droite) => el('div', { className: 'pf-shf' }, [...gauche, el('span', { className: 'pf-spacer' }), ...droite]);
const bouton = (texte, onClick, className = 'pf-btn') => el('button', { type: 'button', className, textContent: texte, onClick });

async function chargerReferences() {
  const [vehicules, categories] = await Promise.all([
    listVehicules({ filtre: 'tous' }),
    listCategoriesDepense().catch(() => ({ categories: [] })),
  ]);

  return {
    vehicules: Array.isArray(vehicules?.vehicules) ? vehicules.vehicules : [],
    categoriesPerso: Array.isArray(categories?.categories) ? categories.categories : [],
  };
}

// ---------------------------------------------------------------------------------------------
// Nouvelle dépense : on dépose la facture (lecture automatique) ou on saisit à la main.

export async function ouvrirNouvelleDepense(hote, { vehiculeId = null, onChange, onFactureEnvoyee }) {
  let refs;
  try {
    refs = await chargerReferences();
  } catch {
    return;
  }
  const form = buildDepenseForm({
    vehicules: refs.vehicules,
    categoriesPerso: refs.categoriesPerso,
    valeurs: { vehicule: vehiculeId ? { id: vehiculeId } : null },
    idPrefixe: 'ct-nd',
  });
  let fichierJustificatif = null;
  const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
  const afficherErreur = (message) => {
    erreur.textContent = message;
    erreur.hidden = false;
  };

  // Zone de dépôt : lecture automatique.
  const entreeLecture = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,image/heif,application/pdf', hidden: true });
  const zone = el('div', { className: 'pf-ct-drop' }, [
    el('span', { className: 'pf-ct-drop-ic' }, [iconUpload()]),
    el('div', { className: 'pf-ct-drop-txt' }, [
      el('b', { textContent: 'Déposez la facture ici' }),
      'Photo ou PDF : elle est lue automatiquement, vous vérifiez avant d’enregistrer.',
    ]),
    bouton('Choisir un fichier', () => entreeLecture.click(), 'pf-btn is-secondary'),
    entreeLecture,
  ]);
  for (const ev of ['dragenter', 'dragover']) {
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-over'); });
  }
  for (const ev of ['dragleave', 'drop']) {
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-over'); });
  }
  zone.addEventListener('drop', (e) => {
    const f = e.dataTransfer?.files?.[0];
    if (f) {
      envoyerPourLecture(f);
    }
  });
  entreeLecture.addEventListener('change', () => {
    if (entreeLecture.files?.[0]) {
      envoyerPourLecture(entreeLecture.files[0]);
    }
  });

  // Justificatif joint à une saisie à la main.
  const entreeJustif = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,image/heif,application/pdf', hidden: true });
  const justifTexte = el('span', { textContent: 'Aucun fichier. Glissez la facture ici pour la garder avec la dépense.' });
  const justifZone = el('div', { className: 'pf-ct-drop2' }, [
    justifTexte,
    el('span', { className: 'pf-spacer' }),
    el('button', { type: 'button', className: 'pf-ec-link', textContent: 'Choisir', onClick: () => entreeJustif.click() }),
    entreeJustif,
  ]);
  const choisirJustif = (f) => {
    fichierJustificatif = f;
    justifTexte.textContent = `${f.name} · ${formatFileSize(f.size)}`;
  };
  entreeJustif.addEventListener('change', () => entreeJustif.files?.[0] && choisirJustif(entreeJustif.files[0]));
  justifZone.addEventListener('dragover', (e) => e.preventDefault());
  justifZone.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer?.files?.[0]) {
      choisirJustif(e.dataTransfer.files[0]);
    }
  });

  const ajouter = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Ajouter la dépense' });
  const formEl = el('form', {
    onSubmit: async (event) => {
      event.preventDefault();
      erreur.hidden = true;
      const lu = form.lire();
      if (!lu.ok) {
        afficherErreur(lu.erreur);
        lu.champ?.focus();
        return;
      }
      ajouter.disabled = true;
      try {
        const payload = { ...lu.payload };
        if (fichierJustificatif) {
          const fd = new FormData();
          fd.append('fichier', fichierJustificatif);
          fd.append('lire', '0');
          const { facture } = await uploadFacture(fd);
          payload.facture_id = facture.id;
        }
        const { depense } = await createDepense(payload);
        hote.fermer();
        onChange?.(depense);
      } catch (err) {
        afficherErreur(err.message || 'Impossible d’ajouter la dépense.');
        ajouter.disabled = false;
      }
    },
  }, [
    form.node,
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Justificatif (facultatif)' }), justifZone]),
    el('p', { className: 'pf-hlp', textContent: 'Pour le carburant, un champ « Litres » s’ajoute. « Autre » regroupe vos catégories des Réglages.' }),
    erreur,
    pied([bouton('Annuler', () => hote.fermer(), 'pf-btn is-secondary')], [ajouter]),
  ]);

  async function envoyerPourLecture(fichier) {
    erreur.hidden = true;
    try {
      const fd = new FormData();
      fd.append('fichier', fichier);
      fd.append('lire', '1');
      const { facture } = await uploadFacture(fd);
      ouvrirLectureEnCours(hote, facture, fichier, { onChange, onFactureEnvoyee });
      onFactureEnvoyee?.(facture);
    } catch (err) {
      afficherErreur(err.message || 'Impossible d’envoyer la facture.');
    }
  }

  hote.monter(feuille('Nouvelle dépense', [zone, el('div', { className: 'pf-ct-or', textContent: 'ou saisissez la dépense à la main' }), formEl], 780));
  form.premierChamp.focus();
}

/** Écran « Lecture de la facture… » (maquette 4) : on peut fermer, la facture rejoint la liste à vérifier. */
function ouvrirLectureEnCours(hote, facture, fichier, { onChange, onFactureEnvoyee }) {
  const spin = el('span', { className: 'pf-ct-spin', 'aria-hidden': 'true' });
  const chargement = el('div', { className: 'pf-ct-load', role: 'status' }, [
    spin,
    el('div', {}, [el('b', { textContent: 'Lecture de la facture…' }), 'En général moins d’une minute. Vous pouvez fermer : elle vous attendra dans « Factures à vérifier ».']),
  ]);
  const sk = () => el('div', { className: 'pf-ct-sk' });
  const droite = el('div', {}, [
    chargement,
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Fournisseur' }), sk()]),
    el('div', { className: 'pf-ct-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date' }), sk()]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Montant TTC' }), sk()]),
    ]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Véhicule' }), sk()]),
  ]);
  const nom = `${fichier.name} · ${formatFileSize(fichier.size)}`;
  const annuler = bouton('Annuler l’envoi', async () => {
    try {
      await refuserFacture({ id: facture.id, motif: 'autre', precision: 'Envoi annulé' });
    } catch {
      // La facture reste consultable dans « Toutes les factures ».
    }
    hote.fermer();
    onChange?.();
  }, 'pf-btn is-secondary');
  hote.monter(feuille('Nouvelle dépense', [
    el('div', { className: 'pf-ct-two' }, [el('div', {}, [buildJustificatif(facture, { grand: true })]), droite]),
    pied([annuler], [bouton('Fermer', () => hote.fermer(), 'pf-btn is-secondary')]),
  ], 700, el('span', { className: 'pf-ct-mut2', textContent: nom })), { onClose: () => onChange?.() });
}

// ---------------------------------------------------------------------------------------------
// Détail d'une dépense (maquette 12).

export async function ouvrirDetailDepense(hote, depenseId, { onChange, peutModifier = true }) {
  let depense;
  let facture = null;
  try {
    ({ depense } = await getDepense(depenseId));
    if (depense.factureId) {
      ({ facture } = await getFacture(depense.factureId));
    }
  } catch {
    return;
  }
  const titre = depense.libelle ?? depense.note ?? (depense.fournisseur ? `${categorieInfo(depense.categorie).nom} · ${depense.fournisseur}` : categorieInfo(depense.categorie).nom);
  const cat = depense.categoriePerso?.nom ?? categorieInfo(depense.categorie).nom;
  const qui = depense.conducteur ? `${depense.conducteur.prenom} ${String(depense.conducteur.nom).charAt(0)}.` : null;
  const pieces = [];
  if (facture) {
    pieces.push(buildJustificatif(facture, { grand: true }));
    pieces.push(el('p', { className: 'pf-ct-small' }, [lienOuvrirFichier(facture)]));
  } else {
    pieces.push(el('div', { className: 'pf-ct-rcpt is-big is-doc' }, [el('span', { textContent: 'Aucun justificatif joint' })]));
  }
  const infos = [
    ligneInfo('Véhicule', depense.vehicule ? `${nomVehicule(depense.vehicule)} · ${depense.vehicule.plaque}` : 'Toute la flotte'),
    ligneInfo('Date', dateLongue(depense.date)),
    ligneInfo('Montant TTC', eurosCent(depense.montantCentimes), { sousValeur: depense.tvaCentimes ? `(TVA ${eurosCent(depense.tvaCentimes)})` : null }),
  ];
  if (depense.fournisseur) {
    infos.push(ligneInfo('Fournisseur', depense.fournisseur));
  }
  if (depense.litres) {
    infos.push(ligneInfo('Litres', `${String(depense.litres).replace('.', ',')} L`));
  }
  if (depense.km) {
    infos.push(ligneInfo('Kilométrage', `${new Intl.NumberFormat('fr-FR').format(depense.km)} km`));
  }
  if (qui) {
    infos.push(ligneInfo('Conducteur à cette date', qui));
  }
  const lecture = facture && facture.mime ? ' · lue automatiquement' : '';
  const valide = facture?.validePar ? ` · validée par ${facture.validePar}` : '';
  infos.push(el('p', {
    className: 'pf-ct-small',
    textContent: `Ajoutée par ${depense.ajoutePar ?? '—'} le ${dateNumerique(depense.creeLe.slice(0, 10)).slice(0, 5)}${facture?.statut === 'validee' ? lecture : ''}${valide}`,
  }));

  hote.monter(feuille(titre, [
    el('div', { className: 'pf-ct-two' }, [el('div', {}, pieces), el('div', {}, infos)]),
    pied(
      peutModifier ? [bouton('Supprimer', () => ouvrirSuppression(hote, depense, { onChange }), 'pf-btn is-secondary')] : [],
      [
        ...(peutModifier ? [bouton('Modifier', () => ouvrirModification(hote, depense, { onChange }), 'pf-btn is-secondary')] : []),
        bouton('Fermer', () => hote.fermer()),
      ]
    ),
  ], 700, el('span', { className: 'pf-ct-tag', textContent: cat })));
}

async function ouvrirModification(hote, depense, { onChange }) {
  let refs;
  try {
    refs = await chargerReferences();
  } catch {
    return;
  }
  const form = buildDepenseForm({
    vehicules: refs.vehicules,
    categoriesPerso: refs.categoriesPerso,
    valeurs: { ...depense, note: depense.note ?? depense.libelle },
    idPrefixe: 'ct-md',
  });
  const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
  const enregistrer = el('button', { type: 'submit', className: 'pf-btn', textContent: 'Enregistrer' });
  const formEl = el('form', {
    onSubmit: async (event) => {
      event.preventDefault();
      erreur.hidden = true;
      const lu = form.lire();
      if (!lu.ok) {
        erreur.textContent = lu.erreur;
        erreur.hidden = false;
        lu.champ?.focus();
        return;
      }
      enregistrer.disabled = true;
      try {
        await updateDepense({ id: depense.id, ...lu.payload });
        hote.fermer();
        onChange?.();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible d’enregistrer la dépense.';
        erreur.hidden = false;
        enregistrer.disabled = false;
      }
    },
  }, [form.node, erreur, pied([bouton('Annuler', () => hote.fermer(), 'pf-btn is-secondary')], [enregistrer])]);
  hote.monter(feuille('Modifier la dépense', [formEl], 780));
}

// ---------------------------------------------------------------------------------------------
// Suppression d'une dépense (maquette 13) : alerte, conséquence chiffrée, bouton rouge.

export function ouvrirSuppression(hote, depense, { onChange }) {
  const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
  const cat = depense.categoriePerso?.nom ?? categorieInfo(depense.categorie).nom.toLowerCase();
  const cible = depense.vehicule ? `des coûts du ${nomVehicule(depense.vehicule)}` : 'des coûts de la flotte';
  const confirmer = el('button', {
    type: 'button',
    className: 'pf-btn is-danger',
    textContent: 'Supprimer',
    onClick: async () => {
      confirmer.disabled = true;
      try {
        await deleteDepense(depense.id);
        hote.fermer();
        onChange?.();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible de supprimer la dépense.';
        erreur.hidden = false;
        confirmer.disabled = false;
      }
    },
  });
  hote.monter(el('div', { className: 'pf-sheet-backdrop', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Supprimer cette dépense' }, [
    el('div', { className: 'pf-alr' }, [
      el('div', { className: 'pf-alic' }, [iconTrash()]),
      el('h4', { textContent: 'Supprimer cette dépense ?' }),
      el('p', { textContent: `${eurosCent(depense.montantCentimes)} de ${cat} disparaissent ${cible}${depense.factureId ? ', et le justificatif est supprimé' : ''}. Cette action est définitive.` }),
      erreur,
      el('div', { className: 'pf-alb' }, [bouton('Annuler', () => hote.fermer(), 'pf-btn is-secondary'), confirmer]),
    ]),
  ]));
}

// ---------------------------------------------------------------------------------------------
// Refus d'une facture (maquette 8) : motif en un clic, la facture reste consultable.

export function ouvrirRefus(hote, facture, { onChange }) {
  let motif = facture.doublon ? 'doublon' : 'doublon';
  const precision = el('input', { className: 'pf-inp is-lg', type: 'text', maxlength: '200', placeholder: 'Précisez (facultatif)', 'aria-label': 'Précision du motif' });
  const radios = el('div', { className: 'pf-ct-rads', role: 'radiogroup', 'aria-label': 'Motif du refus' });
  const dessiner = () => {
    radios.textContent = '';
    for (const m of MOTIFS_REFUS) {
      radios.appendChild(el('button', {
        type: 'button',
        role: 'radio',
        'aria-checked': m.value === motif ? 'true' : 'false',
        className: `pf-ct-rad${m.value === motif ? ' is-on' : ''}`,
        onClick: () => { motif = m.value; dessiner(); },
      }, [el('i'), m.label]));
    }
  };
  dessiner();
  const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
  const confirmer = el('button', {
    type: 'button',
    className: 'pf-btn is-danger',
    textContent: 'Refuser',
    onClick: async () => {
      confirmer.disabled = true;
      try {
        await refuserFacture({ id: facture.id, motif, precision: precision.value.trim() || null });
        hote.fermer();
        onChange?.();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible de refuser la facture.';
        erreur.hidden = false;
        confirmer.disabled = false;
      }
    },
  });
  hote.monter(el('div', { className: 'pf-sheet-backdrop', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Refuser cette facture' }, [
    el('div', { className: 'pf-alr pf-ct-alr' }, [
      el('h4', { textContent: 'Refuser cette facture ?' }),
      el('p', { textContent: 'Elle ne compte dans aucun coût. Elle reste visible dans « Toutes les factures » avec le motif.' }),
      radios,
      precision,
      erreur,
      el('div', { className: 'pf-alb' }, [bouton('Annuler', () => hote.fermer(), 'pf-btn is-secondary'), confirmer]),
    ]),
  ]));
}

// ---------------------------------------------------------------------------------------------
// Export (maquette 14).

export function ouvrirExport(hote, { periode, annee, mois, libellePeriode }) {
  let contenu = 'depenses';
  let format = 'csv';
  let justificatifs = false;
  const segment = (options, courant, onSelect) => {
    const wrap = el('div', { className: 'pf-seg pf-ct-segs', role: 'group' });
    const dessiner = () => {
      wrap.textContent = '';
      for (const o of options) {
        wrap.appendChild(el('button', {
          type: 'button',
          className: o.value === courant() ? 'is-active' : '',
          'aria-pressed': o.value === courant() ? 'true' : 'false',
          textContent: o.label,
          onClick: () => { onSelect(o.value); dessiner(); majAide(); },
        }));
      }
    };
    dessiner();

    return wrap;
  };
  const periodeSel = el('select', { className: 'pf-inp is-lg', id: 'ct-ex-periode' }, [
    el('option', { value: 'annee', textContent: `Année ${annee}` }),
    el('option', { value: '3mois', textContent: '3 derniers mois' }),
    el('option', { value: 'mois', textContent: 'Ce mois' }),
  ]);
  periodeSel.value = periode;
  const aide = el('p', { className: 'pf-hlp' });
  const majAide = () => {
    aide.textContent = format === 'csv'
      ? 'Le CSV s’ouvre dans Excel ou Numbers ; il est prêt pour votre comptable.'
      : 'Le PDF se lit et s’imprime tel quel.';
  };
  majAide();
  const bascule = el('button', {
    type: 'button',
    className: 'pf-rg-switch',
    role: 'switch',
    'aria-checked': 'false',
    'aria-label': 'Joindre les justificatifs',
    onClick: () => {
      justificatifs = !justificatifs;
      bascule.classList.toggle('is-on', justificatifs);
      bascule.setAttribute('aria-checked', justificatifs ? 'true' : 'false');
    },
  });
  const erreurExport = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
  const exporter = bouton('Exporter', () => {
    const url = exportCoutsUrl({
      periode: periodeSel.value,
      annee: periodeSel.value === 'annee' ? annee : null,
      mois: periodeSel.value !== 'annee' ? mois : null,
      contenu,
      format,
      justificatifs,
    });
    telechargerApi(url, 'export-couts').then(() => hote.fermer()).catch((err) => {
      erreurExport.textContent = err.message || 'Impossible de produire l’export.';
      erreurExport.hidden = false;
    });
  });
  void libellePeriode;
  hote.monter(feuille('Exporter les coûts', [
    el('div', { className: 'pf-fld' }, [el('label', { for: 'ct-ex-periode', textContent: 'Période' }), periodeSel]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Contenu' }), segment(
      [{ value: 'depenses', label: 'Toutes les dépenses' }, { value: 'vehicules', label: 'Coût par véhicule' }, { value: 'conducteurs', label: 'Par conducteur' }],
      () => contenu, (v) => { contenu = v; }
    )]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Format' }), segment(
      [{ value: 'csv', label: 'Tableur (CSV)' }, { value: 'pdf', label: 'PDF' }],
      () => format, (v) => { format = v; }
    )]),
    el('div', { className: 'pf-ct-gr' }, [
      el('div', {}, [el('b', { textContent: 'Joindre les justificatifs' }), el('span', { textContent: 'Un fichier ZIP avec les photos et PDF, nommés par date' })]),
      bascule,
    ]),
    aide,
    erreurExport,
    pied([bouton('Annuler', () => hote.fermer(), 'pf-btn is-secondary')], [exporter]),
  ], 560));
}
