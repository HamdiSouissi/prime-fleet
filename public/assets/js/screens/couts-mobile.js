// Écran Coûts, mobile (maquettes « Phase 4 », écrans mobiles 2 à 13) : coûts du mois ou de l'année,
// ajout d'une dépense, factures à vérifier, correction, doublon, refus, détail et suppression.
// Les données externes passent par textContent uniquement, jamais par innerHTML.

import {
  createDepense,
  deleteDepense,
  getCouts,
  getDepense,
  getFacture,
  listCategoriesDepense,
  listDepenses,
  listFactures,
  listVehicules,
  refuserFacture,
  updateDepense,
  uploadFacture,
  validerFacture,
} from '../api.js';
import {
  MOTIFS_REFUS,
  buildDepenseForm,
  buildJustificatif,
  categorieInfo,
  dateCourte,
  dateLongue,
  depuis,
  euros,
  eurosCent,
  eurosKm,
  ligneInfo,
  lienOuvrirFichier,
  lignesFacture,
  moisCourt,
  moisLong,
  nomVehicule,
  nombre,
  pastilleStatut,
} from '../couts-ui.js';
import { el, formatFileSize } from '../format.js';
import { iconChevronLeft, iconChevronRight, iconCoins, iconInvoice, iconPencil } from '../icons.js';

const ACCEPT = 'image/jpeg,image/png,image/heic,image/heif,application/pdf';

// ---------------------------------------------------------------------------------------------
// Briques mobiles : feuille du bas, menu iOS, alerte iOS.

function monterFeuille({ titre, gauche = 'Annuler', droite = null, contenu, onClose = null }) {
  let ferme = false;
  const fermer = () => {
    if (ferme) {
      return;
    }
    ferme = true;
    document.removeEventListener('keydown', surTouche, true);
    fond.remove();
    feuille.remove();
    onClose?.();
  };
  const surTouche = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      fermer();
    }
  };
  const fond = el('div', { className: 'pf-sheetm-backdrop is-global', onClick: fermer });
  const boutonDroit = droite
    ? el('button', { type: 'button', className: 'pf-ctm-ok', textContent: droite.libelle, onClick: droite.onClick })
    : el('span', { className: 'pf-sheh-sp' });
  const feuille = el('div', { className: 'pf-sheetm is-global pf-ctm-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, [
    el('div', { className: 'pf-sheh' }, [
      el('button', { type: 'button', textContent: gauche, onClick: fermer }),
      el('b', { textContent: titre }),
      boutonDroit,
    ]),
    ...contenu,
  ]);
  document.body.append(fond, feuille);
  document.addEventListener('keydown', surTouche, true);

  return { fermer, boutonDroit };
}

function monterMenu({ titre, actions }) {
  let ferme = false;
  const fermer = () => {
    if (!ferme) {
      ferme = true;
      document.removeEventListener('keydown', surTouche, true);
      voile.remove();
    }
  };
  const surTouche = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      fermer();
    }
  };
  const voile = el('div', { className: 'pf-ioscrim is-sheetbot', onClick: (e) => { if (e.target === voile) { fermer(); } } }, [
    el('div', { className: 'pf-ioas-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, [
      el('div', { className: 'pf-ioas' }, [
        el('div', { className: 'pf-ioh', textContent: titre }),
        ...actions.map((a) => el('button', {
          type: 'button',
          className: `pf-ior pf-ctm-ior${a.danger ? ' is-danger' : ''}`,
          textContent: a.libelle,
          onClick: () => { fermer(); a.onClick(); },
        })),
      ]),
      el('div', { className: 'pf-ioas' }, [el('button', { type: 'button', className: 'pf-ior is-cancel', textContent: 'Annuler', onClick: fermer })]),
    ]),
  ]);
  document.body.appendChild(voile);
  document.addEventListener('keydown', surTouche, true);

  return { fermer };
}

function monterAlerte({ titre, texte, confirmer, onConfirm }) {
  const fermer = () => voile.remove();
  const voile = el('div', { className: 'pf-ioscrim', role: 'alertdialog', 'aria-modal': 'true' }, [
    el('div', { className: 'pf-ioal' }, [
      el('b', { textContent: titre }),
      el('p', { textContent: texte }),
      el('div', { className: 'pf-iob' }, [
        el('button', { type: 'button', textContent: 'Annuler', onClick: fermer }),
        el('button', { type: 'button', textContent: confirmer, onClick: async () => { fermer(); await onConfirm(); } }),
      ]),
    ]),
  ]);
  document.body.appendChild(voile);
}

function choisirFichier({ capture = false } = {}) {
  return new Promise((resolve) => {
    const entree = el('input', { type: 'file', accept: ACCEPT, hidden: true });
    if (capture) {
      entree.setAttribute('capture', 'environment');
    }
    entree.addEventListener('change', () => {
      resolve(entree.files?.[0] ?? null);
      entree.remove();
    });
    entree.addEventListener('cancel', () => {
      resolve(null);
      entree.remove();
    });
    document.body.appendChild(entree);
    entree.click();
  });
}

async function chargerReferences() {
  const [v, c] = await Promise.all([
    listVehicules({ filtre: 'tous' }),
    listCategoriesDepense().catch(() => ({ categories: [] })),
  ]);

  return { vehicules: v?.vehicules ?? [], categoriesPerso: c?.categories ?? [] };
}

const tuile = (couleur, svg) => {
  const n = el('span', { className: 'pf-ctm-ic' }, [svg]);
  n.style.background = couleur;

  return n;
};

/** Ligne de dépense (liste « Dépenses » de la fiche véhicule et « Toutes les dépenses »). */
export function ligneDepenseMobile(d, onClick) {
  const point = el('i', { className: `pf-ctm-dot c-${categorieInfo(d.categorie).css}` });
  const titre = d.libelle || d.note || (d.categoriePerso?.nom ?? categorieInfo(d.categorie).nom);
  const sous = [dateCourte(d.date), d.factureStatut === 'a_verifier' ? 'à vérifier' : (d.factureMime === 'application/pdf' ? 'PDF' : (d.factureMime ? 'photo' : null))].filter(Boolean).join(' · ');
  const nom = d.fournisseur && d.categorie === 'carburant' ? `${categorieInfo(d.categorie).nom} · ${d.fournisseur}` : titre;

  return el('button', { type: 'button', className: 'pf-mrow pf-ctm-row', onClick }, [
    point,
    el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: nom }), el('span', { className: 'pf-mrow-sub', textContent: sous })]),
    el('b', { className: 'pf-ctm-v', textContent: eurosCent(d.montantCentimes) }),
  ]);
}

// ---------------------------------------------------------------------------------------------
// Écran principal.

export function renderCoutsMobile(container, ctx) {
  const { signal } = ctx;
  const annee = new Date().getFullYear();
  const etat = { periode: 'mois', vue: { nom: 'liste' }, retour: null };
  let minuteur = null;

  container.textContent = '';
  const racine = el('div', { className: 'pf-ctm' });
  container.appendChild(racine);

  signal?.addEventListener('abort', () => clearTimeout(minuteur), { once: true });

  const aller = (nom, extra = {}) => {
    clearTimeout(minuteur);
    etat.vue = { nom, ...extra };
    rendre();
  };
  const changement = () => window.dispatchEvent(new CustomEvent('pf:couts-changed'));

  const navHaut = (libelleRetour, surRetour, droite = null) => el('div', { className: 'pf-mnav' }, [
    el('button', { type: 'button', className: 'pf-mnav-back', onClick: surRetour }, [iconChevronLeft(), libelleRetour]),
    droite ?? el('span'),
  ]);
  const entete = (titre, sous, droite = null) => el('header', { className: 'pf-mh' }, [
    el('div', {}, [el('h2', { textContent: titre }), el('span', { textContent: sous })]),
    droite,
  ]);
  const erreurBloc = (message) => el('p', { className: 'pf-auth-error', role: 'alert', textContent: message });

  // ---- Envoi d'une facture pour lecture ---------------------------------------------------
  async function envoyer(fichier) {
    if (!fichier) {
      return;
    }
    try {
      const fd = new FormData();
      fd.append('fichier', fichier);
      fd.append('lire', '1');
      const { facture } = await uploadFacture(fd);
      changement();
      aller('facture', { id: facture.id, retour: 'liste', nouvelle: true });
    } catch (err) {
      monterAlerte({ titre: 'Envoi impossible', texte: err.message || 'Impossible d’envoyer la facture. Réessayez.', confirmer: 'OK', onConfirm: () => {} });
    }
  }

  function menuAjout() {
    monterMenu({
      titre: 'Ajouter une dépense',
      actions: [
        { libelle: 'Photographier une facture', onClick: async () => envoyer(await choisirFichier({ capture: true })) },
        { libelle: 'Choisir une photo ou un PDF', onClick: async () => envoyer(await choisirFichier()) },
        { libelle: 'Saisir à la main', onClick: () => feuilleSaisie() },
      ],
    });
  }

  const boutonAjout = () => el('button', { type: 'button', className: 'pf-ecm-add', 'aria-label': 'Ajouter une dépense', textContent: '＋', onClick: menuAjout });

  // ---- Feuilles de saisie -----------------------------------------------------------------
  async function feuilleSaisie({ vehiculeId = null } = {}) {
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
      idPrefixe: 'ctm-nd',
      variante: 'panneau',
    });
    let justificatif = null;
    const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const nomFichier = el('span', { textContent: 'facultatif' });
    const joindre = el('button', {
      type: 'button',
      className: 'pf-ctm-join',
      onClick: async () => {
        const f = await choisirFichier();
        if (f) {
          justificatif = f;
          nomFichier.textContent = `${f.name} · ${formatFileSize(f.size)}`;
        }
      },
    }, [el('i', { textContent: '＋' }), 'Joindre le justificatif', nomFichier]);
    const ajouter = el('button', { type: 'button', className: 'pf-mcta', textContent: 'Ajouter la dépense' });
    const enregistrer = async () => {
      erreur.hidden = true;
      const lu = form.lire();
      if (!lu.ok) {
        erreur.textContent = lu.erreur;
        erreur.hidden = false;
        lu.champ?.focus();
        return;
      }
      ajouter.disabled = true;
      try {
        const payload = { ...lu.payload };
        if (justificatif) {
          const fd = new FormData();
          fd.append('fichier', justificatif);
          fd.append('lire', '0');
          const { facture } = await uploadFacture(fd);
          payload.facture_id = facture.id;
        }
        await createDepense(payload);
        feuille.fermer();
        changement();
        rendre();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible d’ajouter la dépense.';
        erreur.hidden = false;
        ajouter.disabled = false;
      }
    };
    ajouter.addEventListener('click', enregistrer);
    const feuille = monterFeuille({
      titre: 'Nouvelle dépense',
      droite: { libelle: 'Ajouter', onClick: enregistrer },
      contenu: [el('div', { className: 'pf-ctm-form' }, [form.node, joindre, erreur, ajouter])],
    });
  }

  async function feuilleCorrection(f, { main = false } = {}) {
    let refs;
    try {
      refs = await chargerReferences();
    } catch {
      return;
    }
    const form = buildDepenseForm({
      vehicules: refs.vehicules,
      categoriesPerso: refs.categoriesPerso,
      valeurs: main ? { vehicule: f.vehicule } : { ...f, vehicule: f.vehicule },
      signalerManquants: !main,
      idPrefixe: 'ctm-co',
      variante: 'panneau',
    });
    const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const valider = el('button', { type: 'button', className: 'pf-mcta', textContent: 'Enregistrer et valider' });
    const enregistrer = async () => {
      erreur.hidden = true;
      const lu = form.lire();
      if (!lu.ok) {
        erreur.textContent = lu.erreur;
        erreur.hidden = false;
        lu.champ?.focus();
        return;
      }
      valider.disabled = true;
      try {
        await validerFacture({ id: f.id, ...lu.payload });
        feuille.fermer();
        changement();
        aller('verifier');
      } catch (err) {
        erreur.textContent = err.message || 'Impossible de valider la dépense.';
        erreur.hidden = false;
        valider.disabled = false;
      }
    };
    valider.addEventListener('click', enregistrer);
    const feuille = monterFeuille({
      titre: 'Corriger',
      droite: { libelle: 'OK', onClick: enregistrer },
      contenu: [
        el('p', { className: 'pf-mhint pf-ctm-sub', textContent: `Facture ${f.fournisseur ?? ''}${f.fournisseur ? ' · ' : ''}photo jointe` }),
        el('div', { className: 'pf-ctm-form' }, [form.node, erreur, valider]),
      ],
    });
  }

  async function feuilleModification(d) {
    let refs;
    try {
      refs = await chargerReferences();
    } catch {
      return;
    }
    const form = buildDepenseForm({
      vehicules: refs.vehicules,
      categoriesPerso: refs.categoriesPerso,
      valeurs: d,
      idPrefixe: 'ctm-mo',
      variante: 'panneau',
    });
    const erreur = el('div', { className: 'pf-auth-error', role: 'alert', hidden: true });
    const bouton = el('button', { type: 'button', className: 'pf-mcta', textContent: 'Enregistrer' });
    const enregistrer = async () => {
      erreur.hidden = true;
      const lu = form.lire();
      if (!lu.ok) {
        erreur.textContent = lu.erreur;
        erreur.hidden = false;
        lu.champ?.focus();
        return;
      }
      bouton.disabled = true;
      try {
        await updateDepense({ id: d.id, ...lu.payload });
        feuille.fermer();
        changement();
        rendre();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible d’enregistrer.';
        erreur.hidden = false;
        bouton.disabled = false;
      }
    };
    bouton.addEventListener('click', enregistrer);
    const feuille = monterFeuille({
      titre: 'Modifier la dépense',
      droite: { libelle: 'OK', onClick: enregistrer },
      contenu: [el('div', { className: 'pf-ctm-form' }, [form.node, erreur, bouton])],
    });
  }

  // ---- Refus ------------------------------------------------------------------------------
  function menuRefus(f) {
    const refuser = async (motif, precision = null) => {
      try {
        await refuserFacture({ id: f.id, motif, precision });
        changement();
        aller('verifier');
      } catch (err) {
        monterAlerte({ titre: 'Refus impossible', texte: err.message || 'Réessayez.', confirmer: 'OK', onConfirm: () => {} });
      }
    };
    monterMenu({
      titre: 'Refuser cette facture ? Elle ne compte dans aucun coût et reste visible avec le motif.',
      actions: MOTIFS_REFUS.map((m) => ({
        libelle: m.value === 'autre' ? 'Autre motif…' : m.label,
        danger: true,
        onClick: () => (m.value === 'autre' ? feuilleAutreMotif(refuser) : refuser(m.value)),
      })),
    });
  }

  function feuilleAutreMotif(refuser) {
    const champ = el('textarea', { className: 'pf-inp pf-ctm-ta', rows: 3, maxLength: 200, placeholder: 'Pourquoi refusez-vous cette facture ?', 'aria-label': 'Motif du refus' });
    const envoyer = () => {
      const t = champ.value.trim();
      if (t === '') {
        champ.focus();
        return;
      }
      feuille.fermer();
      refuser('autre', t);
    };
    const feuille = monterFeuille({
      titre: 'Autre motif',
      droite: { libelle: 'Refuser', onClick: envoyer },
      contenu: [el('div', { className: 'pf-ctm-form' }, [champ])],
    });
    champ.focus();
  }

  // ---- Vue principale ---------------------------------------------------------------------
  async function vueListe() {
    racine.replaceChildren(entete('Coûts', '…', null));
    let resume;
    try {
      resume = await getCouts({ periode: etat.periode, annee });
    } catch {
      racine.replaceChildren(entete('Coûts', ''), erreurBloc('Impossible de charger les coûts. Réessayez.'));
      return;
    }
    if (signal?.aborted || etat.vue.nom !== 'liste') {
      return;
    }
    const sous = etat.periode === 'mois' ? `${moisLong(new Date().getMonth()).replace(/^./, (c) => c.toUpperCase())} ${annee}` : `Année ${annee}`;
    const haut = entete('Coûts', sous, boutonAjout());

    if (resume.aucuneDepense && (resume.factures?.toutes ?? 0) === 0) {
      racine.replaceChildren(haut, el('div', { className: 'pf-ctm-vide' }, [
        el('span', { className: 'pf-ctm-vide-ic' }, [iconCoins()]),
        el('h3', { textContent: 'Aucune dépense' }),
        el('p', { textContent: 'Photographiez une facture : elle est lue automatiquement, vous n’avez plus qu’à vérifier.' }),
        el('button', { type: 'button', className: 'pf-ctm-pill', textContent: 'Photographier une facture', onClick: async () => envoyer(await choisirFichier({ capture: true })) }),
        el('button', { type: 'button', className: 'pf-ctm-lien', textContent: 'Saisir à la main', onClick: () => feuilleSaisie() }),
      ]));
      return;
    }

    const seg = el('div', { className: 'pf-mseg', role: 'group', 'aria-label': 'Période' }, [['mois', 'Mois'], ['annee', 'Année']].map(([v, l]) => el('button', {
      type: 'button',
      className: etat.periode === v ? 'is-active' : '',
      'aria-pressed': etat.periode === v ? 'true' : 'false',
      textContent: l,
      onClick: () => { etat.periode = v; vueListe(); },
    })));

    const maxMois = Math.max(1, ...resume.mois.map((m) => m.totalCentimes));
    const moisCourant = `${annee}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const barres = resume.mois.map((m) => {
      const barre = el('i');
      barre.style.height = `${Math.max(3, Math.round((m.totalCentimes / maxMois) * 70))}px`;
      const etiquette = etat.periode === 'annee' ? moisCourt(m.mois).charAt(0) : moisCourt(m.mois);

      return el('div', { className: m.mois === moisCourant ? 'is-cur' : '' }, [barre, el('span', { textContent: etiquette })]);
    });
    const carte = el('div', { className: 'pf-ctm-card' }, [
      el('div', { className: 'pf-ctm-tot' }, [
        el('b', { textContent: euros(resume.totalCentimes) }),
        el('span', { textContent: resume.coutKmMoyenCentimes !== null ? `${eurosKm(resume.coutKmMoyenCentimes)}/km${etat.periode === 'annee' && resume.km ? ` · ${nombre(resume.km)} km` : ''}` : 'Coût au km : pas encore assez de relevés' }),
      ]),
      el('div', { className: `pf-ctm-bars${etat.periode === 'annee' ? ' is-annee' : ''}`, 'aria-hidden': 'true' }, barres),
    ]);

    const aVerifier = resume.factures?.aVerifier ?? 0;
    const alerte = aVerifier > 0 ? el('button', { type: 'button', className: 'pf-ctm-alert', onClick: () => aller('verifier') }, [
      tuile('#F5A623', iconInvoice()),
      el('span', {}, [el('b', { textContent: `${aVerifier} facture${aVerifier > 1 ? 's' : ''} à vérifier` }), el('span', { textContent: 'lues automatiquement' })]),
      el('span', { className: 'pf-chev' }, [iconChevronRight()]),
    ]) : null;

    const lignes = classement(resume);
    racine.replaceChildren(...[
      haut,
      seg,
      carte,
      alerte,
      lignes.length > 0 ? el('div', { className: 'pf-mgt', textContent: lignes[0].parKm ? 'Coût au km par véhicule' : 'Coût par véhicule' }) : null,
      lignes.length > 0 ? el('div', { className: 'pf-mgrp pf-ctm-rk' }, lignes.map((l) => el('div', { className: 'pf-mrow' }, [
        el('b', { className: 'pf-ctm-rk-n', textContent: l.nom }),
        (() => { const piste = el('div', { className: 'pf-ctm-rkb' }, [el('i', { className: l.rouge ? 'is-r' : '' })]); piste.firstChild.style.width = `${l.pct}%`; return piste; })(),
        el('b', { className: `pf-ctm-rk-v${l.rouge ? ' is-r' : ''}`, textContent: l.valeur }),
      ]))) : null,
    ].filter(Boolean));
  }

  /** Classement des véhicules : au km quand les relevés le permettent, sinon au montant. */
  function classement(resume) {
    const avecKm = resume.vehicules.filter((v) => v.coutKmCentimes !== null);
    const parKm = avecKm.length > 0;
    const base = (parKm ? avecKm : resume.vehicules.filter((v) => v.coutCentimes > 0))
      .slice()
      .sort((a, b) => (parKm ? b.coutKmCentimes - a.coutKmCentimes : b.coutCentimes - a.coutCentimes))
      .slice(0, 6);
    const max = Math.max(1, ...base.map((v) => (parKm ? v.coutKmCentimes : v.coutCentimes)));

    return base.map((v, i) => ({
      nom: v.modele,
      pct: Math.max(4, Math.round(((parKm ? v.coutKmCentimes : v.coutCentimes) / max) * 100)),
      valeur: parKm ? eurosKm(v.coutKmCentimes) : euros(v.coutCentimes),
      rouge: i === 0 && base.length > 1,
      parKm,
    }));
  }

  // ---- À vérifier -------------------------------------------------------------------------
  async function vueVerifier() {
    racine.replaceChildren(navHaut('Coûts', () => aller('liste')), entete('À vérifier', '…'));
    let factures;
    try {
      ({ factures } = await listFactures({ statut: 'a_verifier' }));
    } catch {
      racine.replaceChildren(navHaut('Coûts', () => aller('liste')), erreurBloc('Impossible de charger les factures.'));
      return;
    }
    if (signal?.aborted || etat.vue.nom !== 'verifier') {
      return;
    }
    const n = factures.length;
    racine.replaceChildren(
      navHaut('Coûts', () => aller('liste')),
      entete('À vérifier', n === 0 ? 'Rien à vérifier' : `${n} facture${n > 1 ? 's' : ''} lue${n > 1 ? 's' : ''} automatiquement`),
      n === 0
        ? el('p', { className: 'pf-mhint', textContent: 'Toutes les factures sont traitées.' })
        : el('div', { className: 'pf-mgrp' }, factures.map((f) => el('button', {
          type: 'button',
          className: 'pf-mrow pf-ctm-row',
          onClick: () => aller('facture', { id: f.id, retour: 'verifier' }),
        }, [
          tuile('#F5A623', iconInvoice()),
          el('span', { className: 'pf-mrow-body' }, [
            el('b', { textContent: f.statut === 'illisible' ? 'Facture illisible' : (f.fournisseur ?? f.nomAffiche ?? 'Facture') }),
            el('span', { className: 'pf-mrow-sub', textContent: `${f.ajouteParNom ?? ''}${f.ajouteParNom ? ' · ' : ''}${depuis(f.creeLe)}` }),
          ]),
          f.statut === 'illisible' ? pastilleStatut('illisible', 'is-sm') : (f.doublon ? el('span', { className: 'pf-ct-st is-a is-sm', textContent: 'Doublon ?' }) : null),
          el('b', { className: 'pf-ctm-v', textContent: f.montantCentimes !== null ? eurosCent(f.montantCentimes) : '' }),
          el('span', { className: 'pf-chev' }, [iconChevronRight()]),
        ]))),
      el('p', { className: 'pf-mhint pf-ctm-hint', textContent: 'Une facture validée devient une dépense ; la photo reste jointe.' }),
    );
  }

  // ---- Une facture ------------------------------------------------------------------------
  async function vueFacture() {
    const { id, retour = 'verifier' } = etat.vue;
    const retourLibelle = retour === 'liste' ? 'Coûts' : 'À vérifier';
    const retourFn = () => aller(retour);
    let f;
    try {
      ({ facture: f } = await getFacture(id));
    } catch {
      racine.replaceChildren(navHaut(retourLibelle, retourFn), erreurBloc('Facture introuvable.'));
      return;
    }
    if (signal?.aborted || etat.vue.nom !== 'facture' || etat.vue.id !== id) {
      return;
    }
    const nav = navHaut(retourLibelle, retourFn);
    const recu = (opts) => el('div', { className: 'pf-ctm-recu' }, [buildJustificatif(f, { grand: true, ...opts })]);
    const alerte = (couleur, titre, texte, ambre) => el('div', { className: `pf-ctm-alert is-static${ambre ? ' is-am' : ''}`, role: 'status' }, [
      tuile(couleur, iconInvoice()),
      el('span', {}, [el('b', { textContent: titre }), el('span', { textContent: texte })]),
    ]);
    const bouton = (libelle, onClick, secondaire = false) => el('button', {
      type: 'button',
      className: `pf-mcta${secondaire ? ' is-secondary' : ''}`,
      textContent: libelle,
      onClick,
    });
    const lienRefus = el('button', { type: 'button', className: 'pf-ctm-lien is-danger', textContent: 'Refuser', onClick: () => menuRefus(f) });
    const origine = `${f.ajouteParNom ?? ''}${f.ajouteParNom ? ' · ' : ''}${depuis(f.creeLe)}`;

    if (f.statut === 'en_lecture') {
      racine.replaceChildren(
        nav,
        entete('Nouvelle facture', etat.vue.nouvelle ? 'Ajoutée à l’instant' : origine),
        recu(),
        el('div', { className: 'pf-ctm-load', role: 'status' }, [
          el('span', { className: 'pf-ct-spin', 'aria-hidden': 'true' }),
          el('div', {}, [el('b', { textContent: 'Lecture de la facture…' }), 'En général moins d’une minute. Vous pouvez quitter cet écran.']),
        ]),
        bouton('Revenir aux coûts', () => aller('liste'), true),
        el('p', { className: 'pf-mhint pf-ctm-hint', textContent: 'Elle vous attendra dans « Factures à vérifier ».' }),
      );
      minuteur = setTimeout(() => { if (!signal?.aborted && etat.vue.nom === 'facture' && etat.vue.id === id) { vueFacture(); } }, 4000);
      return;
    }

    if (f.statut === 'illisible') {
      racine.replaceChildren(
        nav,
        entete('Facture illisible', `Ajoutée par ${f.ajouteParNom ?? '—'} · ${depuis(f.creeLe)}`),
        recu({ flou: true }),
        alerte('#D11F2B', 'Nous n’avons pas pu la lire', 'Photo floue ou coupée. Reprenez-la à plat, bien éclairée.', false),
        bouton('Reprendre la photo', async () => {
          const fichier = await choisirFichier({ capture: true });
          if (!fichier) {
            return;
          }
          try {
            const fd = new FormData();
            fd.append('fichier', fichier);
            fd.append('lire', '1');
            const { facture } = await uploadFacture(fd);
            await refuserFacture({ id: f.id, motif: 'autre', precision: 'Photo remplacée' }).catch(() => null);
            changement();
            aller('facture', { id: facture.id, retour, nouvelle: true });
          } catch (err) {
            monterAlerte({ titre: 'Envoi impossible', texte: err.message || 'Réessayez.', confirmer: 'OK', onConfirm: () => {} });
          }
        }),
        bouton('Saisir à la main', () => feuilleCorrection(f, { main: true }), true),
        lienRefus,
      );
      return;
    }

    if (f.statut !== 'a_verifier') {
      const sous = f.statut === 'refusee' ? 'Facture refusée' : 'Facture validée';
      racine.replaceChildren(
        nav,
        entete(f.fournisseur ?? 'Facture', sous),
        recu(),
        el('div', { className: 'pf-mgrp pf-ctm-infos' }, lignesFacture(f)),
        el('div', { className: 'pf-ctm-ouvrir' }, [lienOuvrirFichier(f)]),
      );
      return;
    }

    // À vérifier : doublon possible ou lecture complète.
    const d = f.doublon;
    const complet = f.vehicule && f.montantCentimes !== null && f.date && f.categorie;
    const validerTel = async () => {
      if (!complet) {
        feuilleCorrection(f);
        return;
      }
      try {
        await validerFacture({
          id: f.id,
          categorie: f.categorie,
          vehicule_id: f.vehicule.id,
          date: f.date,
          montant_centimes: f.montantCentimes,
          tva_centimes: f.tvaCentimes,
          km: f.km,
          litres: f.litres,
          fournisseur: f.fournisseur,
        });
        changement();
        aller('verifier');
      } catch (err) {
        monterAlerte({ titre: 'Validation impossible', texte: err.message || 'Réessayez.', confirmer: 'OK', onConfirm: () => {} });
      }
    };
    const titre = `Facture de ${f.ajouteParNom ?? '—'}`;
    const sousTitre = `${f.fournisseur ?? 'Fournisseur inconnu'} · ${depuis(f.creeLe)}`;
    if (d) {
      racine.replaceChildren(
        nav,
        entete(titre, sousTitre),
        alerte('#F5A623', 'Doublon possible', `Même facture ${d.type === 'depense' ? 'enregistrée' : 'lue'} ${d.date ? `le ${dateLongue(d.date)}` : 'récemment'}${d.ajoutePar ? ` par ${d.ajoutePar}` : ''} : ${eurosCent(d.montantCentimes)}${d.vehicule ? `, ${d.vehicule}` : ''}.`, true),
        recu(),
        bouton('Refuser le doublon', async () => {
          try {
            await refuserFacture({ id: f.id, motif: 'doublon', precision: null });
            changement();
            aller('verifier');
          } catch (err) {
            monterAlerte({ titre: 'Refus impossible', texte: err.message || 'Réessayez.', confirmer: 'OK', onConfirm: () => {} });
          }
        }),
        bouton('Valider quand même', validerTel, true),
      );
      return;
    }
    racine.replaceChildren(
      nav,
      entete(titre, sousTitre),
      recu(),
      el('div', { className: 'pf-mgrp pf-ctm-infos' }, lignesFacture(f)),
      bouton(complet ? 'Valider la dépense' : 'Compléter et valider', validerTel),
      bouton('Corriger', () => feuilleCorrection(f), true),
      lienRefus,
    );
  }

  // ---- Une dépense ------------------------------------------------------------------------
  async function vueDepense() {
    const { id, retour = 'liste', libelleRetour = 'Coûts' } = etat.vue;
    let d;
    try {
      ({ depense: d } = await getDepense(id));
    } catch {
      racine.replaceChildren(navHaut(libelleRetour, () => (ctx.retourVehicule ? ctx.retourVehicule() : aller(retour))), erreurBloc('Dépense introuvable.'));
      return;
    }
    if (signal?.aborted || etat.vue.nom !== 'depense' || etat.vue.id !== id) {
      return;
    }
    const retourFn = () => (etat.vue.versVehicule ? ctx.navigate('vehicules') : aller(retour));
    let facture = null;
    if (d.factureId) {
      try {
        ({ facture } = await getFacture(d.factureId));
      } catch {
        facture = null;
      }
    }
    const cat = d.categoriePerso?.nom ?? categorieInfo(d.categorie).nom;
    racine.replaceChildren(...[
      navHaut(libelleRetour, retourFn, el('button', { type: 'button', className: 'pf-mnav-right', 'aria-label': 'Modifier la dépense', onClick: () => feuilleModification(d) }, [iconPencil()])),
      entete(d.fournisseur || d.libelle || cat, `${dateLongue(d.date)}`),
      el('div', { className: 'pf-ctm-card pf-ctm-montant' }, [el('b', { textContent: eurosCent(d.montantCentimes) }), d.tvaCentimes ? el('span', { textContent: `dont TVA ${eurosCent(d.tvaCentimes)}` }) : null]),
      facture ? el('div', { className: 'pf-ctm-recu' }, [buildJustificatif(facture, { grand: true })]) : null,
      el('div', { className: 'pf-mgrp pf-ctm-infos' }, [
        ligneInfo('Catégorie', d.categorie === 'carburant' && d.litres ? `${cat} · ${String(d.litres).replace('.', ',')} L` : cat),
        ligneInfo('Véhicule', d.flotte ? 'Toute la flotte' : (d.vehicule ? `${nomVehicule(d.vehicule)} · ${d.vehicule.plaque}` : '—')),
        d.conducteur ? ligneInfo('Conducteur', `${d.conducteur.prenom ?? ''} ${d.conducteur.nom ?? ''}`.trim() || '—') : null,
        d.km ? ligneInfo('Kilométrage', `${nombre(d.km)} km`) : null,
        d.note ? ligneInfo('Note', d.note) : null,
        ligneInfo('Ajoutée par', d.ajoutePar ?? '—'),
      ].filter(Boolean)),
      facture ? el('div', { className: 'pf-ctm-ouvrir' }, [lienOuvrirFichier(facture)]) : null,
      el('button', {
        type: 'button',
        className: 'pf-mcta is-danger',
        textContent: 'Supprimer la dépense',
        onClick: () => monterAlerte({
          titre: 'Supprimer cette dépense ?',
          texte: 'Elle ne comptera plus dans les coûts. Le justificatif reste conservé.',
          confirmer: 'Supprimer',
          onConfirm: async () => {
            try {
              await deleteDepense(d.id);
              changement();
              retourFn();
            } catch (err) {
              monterAlerte({ titre: 'Suppression impossible', texte: err.message || 'Réessayez.', confirmer: 'OK', onConfirm: () => {} });
            }
          },
        }),
      }),
    ].filter(Boolean));
  }

  // ---- Toutes les dépenses d'un véhicule --------------------------------------------------
  async function vueDepenses() {
    const { vehiculeId, titreVehicule = 'Véhicule' } = etat.vue;
    let depenses;
    try {
      ({ depenses } = await listDepenses({ vehicule_id: vehiculeId, du: `${annee}-01-01`, au: `${annee}-12-31`, limite: 200 }));
    } catch {
      racine.replaceChildren(navHaut('Véhicules', () => ctx.navigate('vehicules')), erreurBloc('Impossible de charger les dépenses.'));
      return;
    }
    if (signal?.aborted || etat.vue.nom !== 'depenses') {
      return;
    }
    racine.replaceChildren(
      navHaut('Véhicules', () => ctx.navigate('vehicules'), el('button', { type: 'button', className: 'pf-mnav-right', 'aria-label': 'Ajouter une dépense', textContent: '＋', onClick: () => feuilleSaisie({ vehiculeId }) })),
      entete('Dépenses', `${titreVehicule} · ${annee}`),
      depenses.length === 0
        ? el('p', { className: 'pf-mhint', textContent: `Aucune dépense en ${annee} pour ce véhicule.` })
        : el('div', { className: 'pf-mgrp' }, depenses.map((d) => ligneDepenseMobile(d, () => aller('depense', { id: d.id, retour: 'depenses', libelleRetour: 'Dépenses', vehiculeId, titreVehicule })))),
    );
  }

  function rendre() {
    switch (etat.vue.nom) {
      case 'verifier': vueVerifier(); break;
      case 'facture': vueFacture(); break;
      case 'depense': vueDepense(); break;
      case 'depenses': vueDepenses(); break;
      default: vueListe();
    }
  }

  // Arrivée depuis une autre fenêtre (fiche véhicule) : détail d'une dépense ou liste du véhicule.
  if (ctx.ouvrirDepense) {
    etat.vue = { nom: 'depense', id: ctx.ouvrirDepense, retour: 'liste', libelleRetour: 'Véhicules', versVehicule: true };
  } else if (ctx.coutsVehicule) {
    etat.vue = { nom: 'depenses', vehiculeId: ctx.coutsVehicule.id, titreVehicule: ctx.coutsVehicule.nom };
  }
  window.addEventListener('pf:couts-changed', () => { if (etat.vue.nom === 'liste') { vueListe(); } }, signal ? { signal } : undefined);
  rendre();
}

/** Bloc « Coût en 2026 / Coût au km » et « Dépenses » de la fiche véhicule mobile (maquette mobile 13). */
export function blocCoutsVehiculeMobile(v, ctx) {
  const annee = new Date().getFullYear();
  const racine = el('div', { className: 'pf-ctm-vehicule' });
  Promise.all([
    getCouts({ periode: 'annee', annee }),
    listDepenses({ vehicule_id: v.id, du: `${annee}-01-01`, au: `${annee}-12-31`, limite: 4 }),
  ]).then(([resume, { depenses }]) => {
    if (!racine.isConnected) {
      return;
    }
    const ligne = resume.vehicules.find((x) => x.vehiculeId === v.id);
    const kmMoyen = resume.coutKmMoyenCentimes;
    const rouge = ligne?.coutKmCentimes != null && kmMoyen !== null && ligne.coutKmCentimes > kmMoyen * 1.2;
    racine.replaceChildren(
      el('div', { className: 'pf-k2' }, [
        el('div', {}, [el('small', { textContent: `Coût en ${annee}` }), el('b', { textContent: euros(ligne?.coutCentimes ?? 0) })]),
        el('div', {}, [el('small', { textContent: 'Coût au km' }), el('b', { className: rouge ? 'is-red' : '', textContent: ligne?.coutKmCentimes != null ? eurosKm(ligne.coutKmCentimes) : '—' })]),
      ]),
      el('div', { className: 'pf-mgt', textContent: 'Dépenses' }),
      el('div', { className: 'pf-mgrp' }, [
        ...depenses.map((d) => ligneDepenseMobile(d, () => ctx.navigate?.('couts', { ouvrirDepense: d.id }))),
        depenses.length === 0 ? el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Aucune dépense pour ce véhicule.' })]) : null,
        el('div', { className: 'pf-mrow' }, [
          el('button', { type: 'button', className: 'pf-mrow-btn', onClick: () => ctx.navigate?.('couts', { coutsVehicule: { id: v.id, nom: `${v.marque} ${v.modele}` } }) }, [
            el('span', { className: 'pf-mrow-k', textContent: 'Toutes les dépenses' }),
            el('span', { className: 'pf-chev' }, [iconChevronRight()]),
          ]),
        ]),
      ].filter(Boolean)),
    );
  }).catch(() => {});

  return racine;
}

/** Accueil mobile : compteur « Factures à vérifier » et carte « Ce mois » (maquette mobile 1). */
export async function completerAccueilCoutsMobile(racine, ctx) {
  let resume;
  try {
    resume = await getCouts({ periode: 'mois', annee: new Date().getFullYear() });
  } catch {
    return;
  }
  if (!racine.isConnected) {
    return;
  }
  const kpis = racine.querySelectorAll('.pf-mk3 > div');
  const dernier = kpis[2];
  if (dernier) {
    dernier.querySelector('small').textContent = 'Factures à vérifier';
    const b = dernier.querySelector('b');
    b.textContent = String(resume.factures?.aVerifier ?? 0);
    b.className = '';
    dernier.classList.add('pf-ctm-kpi-lien');
    dernier.addEventListener('click', () => ctx.navigate?.('couts'));
  }
  if (resume.aucuneDepense) {
    return;
  }
  const total = resume.totalCentimes;
  const bandes = resume.categories.filter((c) => c.centimes > 0);
  const barre = el('div', { className: 'pf-ctm-mbar', 'aria-hidden': 'true' }, bandes.map((c) => {
    const part = el('i', { className: `c-${categorieInfo(c.cle).css}` });
    part.style.width = `${total > 0 ? (c.centimes / total) * 100 : 0}%`;

    return part;
  }));
  const carte = el('div', { className: 'pf-ctm-card pf-ctm-home' }, [
    el('div', { className: 'pf-ctm-tot' }, [
      el('b', { textContent: euros(total) }),
      el('span', { textContent: `${resume.coutKmMoyenCentimes !== null ? `${eurosKm(resume.coutKmMoyenCentimes)}/km · ` : ''}${resume.nbVehicules} véhicule${resume.nbVehicules > 1 ? 's' : ''}` }),
    ]),
    barre,
    el('div', { className: 'pf-ctm-leg' }, bandes.map((c) => el('span', {}, [el('i', { className: `c-${categorieInfo(c.cle).css}` }), categorieInfo(c.cle).nom]))),
  ]);
  const titre = el('div', { className: 'pf-mgt', textContent: 'Ce mois' });
  const rdv = [...racine.querySelectorAll('.pf-mgt')].find((n) => n.textContent === 'Rendez-vous pris');
  if (rdv) {
    rdv.before(titre, carte);
  } else {
    racine.append(titre, carte);
  }
}
