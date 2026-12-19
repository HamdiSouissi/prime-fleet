// Écran Coûts, ordinateur (maquettes « Phase 4 », écrans 2 à 10) :
// colonne de gauche (période, catégories, factures), colonne centrale (coût réel, graphique, classement
// ou « Toutes les factures »), colonne de droite (factures à vérifier ou détail d'une facture).

import { getCouts, getFacture, listDepenses, listCategoriesDepense, listFactures, listVehicules, refuserFacture, uploadFacture, validerFacture } from '../api.js';
import {
  ouvrirDetailDepense,
  ouvrirExport,
  ouvrirNouvelleDepense,
  ouvrirRefus,
  creerHoteFeuilles,
} from '../couts-feuilles.js';
import {
  CATEGORIES,
  buildDepenseForm,
  buildJustificatif,
  categorieInfo,
  dateCourte,
  depuis,
  euros,
  eurosCent,
  eurosKm,
  lienOuvrirFichier,
  lignesFacture,
  moisCourt,
  moisLong,
  nomCourt,
  nomVehicule,
  nombre,
  origineFacture,
  pastilleStatut,
} from '../couts-ui.js';
import { el } from '../format.js';
import { iconCoins, iconSearch } from '../icons.js';

const PERIODES = [
  { value: 'mois', label: 'Ce mois' },
  { value: '3mois', label: '3 derniers mois' },
  { value: 'annee', label: null },
];

const FILTRES_FACTURES = [
  { value: '', label: 'Toutes' },
  { value: 'validee', label: 'Validées' },
  { value: 'a_verifier', label: 'À vérifier' },
  { value: 'refusee', label: 'Refusées' },
];

const aujourdhui = new Date();

// La CSP interdit l'attribut style : les dimensions passent par l'API CSSOM.
const hauteur = (node, pourcent) => { node.style.height = `${pourcent.toFixed(1)}%`; return node; };
const largeur = (node, pourcent) => { node.style.width = `${pourcent}%`; return node; };

export function renderCoutsDesktop(container, ctx) {
  const { signal } = ctx;
  const etat = {
    periode: 'annee',
    annee: aujourdhui.getFullYear(),
    vue: 'vehicule',
    mode: 'couts', // couts | factures
    filtreFactures: '',
    recherche: '',
    selectionId: null,
    correctionId: null,
    correctionMain: false,
  };
  let resume = null;
  let aVerifier = [];
  let toutes = [];
  let timerLecture = null;
  let timerRecherche = null;

  const sideEl = el('aside', { className: 'pf-ec-side' });
  const midEl = el('div', { className: 'pf-ec-mid' });
  const detEl = el('div', { className: 'pf-ec-det pf-ct-det' });
  container.textContent = '';
  container.appendChild(el('div', { className: 'pf-ec-finder pf-ct-finder' }, [sideEl, midEl, detEl]));
  const hote = creerHoteFeuilles(container);

  signal?.addEventListener('abort', () => {
    clearTimeout(timerLecture);
    clearTimeout(timerRecherche);
  });

  const emit = () => window.dispatchEvent(new CustomEvent('pf:couts-changed'));

  // ---- chargement ----------------------------------------------------------------------------
  async function charger() {
    try {
      const requetes = [
        getCouts({ periode: etat.periode, annee: etat.annee }),
        listFactures({ statut: 'a_verifier' }),
      ];
      if (etat.mode === 'factures') {
        requetes.push(listFactures({ statut: etat.filtreFactures || null, q: etat.recherche || null }));
      }
      const [r, av, tt] = await Promise.all(requetes);
      resume = r;
      aVerifier = Array.isArray(av?.factures) ? av.factures : [];
      toutes = Array.isArray(tt?.factures) ? tt.factures : [];
    } catch {
      if (!resume) {
        midEl.replaceChildren(el('div', { className: 'pf-ec-none', role: 'alert', textContent: 'Impossible de charger les coûts. Réessayez.' }));
        return;
      }
    }
    if (etat.mode === 'couts' && (etat.selectionId === null || !aVerifier.some((f) => f.id === etat.selectionId))) {
      etat.selectionId = aVerifier[0]?.id ?? null;
    }
    if (etat.mode === 'factures' && (etat.selectionId === null || !toutes.some((f) => f.id === etat.selectionId))) {
      etat.selectionId = toutes[0]?.id ?? null;
    }
    rendreTout();
    planifierLecture();
  }

  /** Tant qu'une facture est en lecture, on revérifie toutes les quelques secondes. */
  function planifierLecture() {
    clearTimeout(timerLecture);
    if (signal?.aborted) {
      return;
    }
    const enCours = [...aVerifier, ...toutes].some((f) => f.statut === 'en_lecture');
    if (enCours) {
      timerLecture = setTimeout(() => { charger(); }, 4000);
    }
  }

  const apresChangement = async () => {
    etat.correctionId = null;
    etat.correctionMain = false;
    emit();
    await charger();
  };

  // ---- colonne de gauche ---------------------------------------------------------------------
  function rendreSide() {
    const barre = ctx.windowControls ? el('div', { className: 'pf-side-dots' }, [ctx.windowControls]) : null;
    if (barre && typeof ctx.attachDragHandle === 'function') {
      ctx.attachDragHandle(barre);
    }
    const cats = (resume?.categories ?? []).filter((c) => c.cle !== 'autre' || c.centimes > 0);
    sideEl.replaceChildren(
      barre,
      el('div', { className: 'pf-ec-sgroup', textContent: 'Période' }),
      ...PERIODES.map((p) => el('button', {
        type: 'button',
        className: `pf-ec-sitem${etat.mode === 'couts' && etat.periode === p.value ? ' is-active' : ''}`,
        'aria-pressed': etat.periode === p.value ? 'true' : 'false',
        onClick: () => {
          etat.periode = p.value;
          etat.mode = 'couts';
          charger();
        },
      }, [el('span', { className: 'pf-ec-slabel', textContent: p.label ?? `Année ${etat.annee}` })])),
      el('div', { className: 'pf-ec-sgroup', textContent: 'Catégories' }),
      ...cats.map((c) => el('div', { className: 'pf-ec-sitem pf-ct-cat' }, [
        el('span', { className: `pf-ct-cb c-${categorieInfo(c.cle).css}` }),
        el('span', { className: 'pf-ec-slabel', textContent: categorieInfo(c.cle).nom }),
        el('span', { className: 'pf-ec-scount', textContent: `${c.pourcent} %` }),
      ])),
      el('div', { className: 'pf-ec-sgroup', textContent: 'Factures' }),
      el('button', {
        type: 'button',
        className: 'pf-ec-sitem',
        onClick: () => {
          etat.mode = 'factures';
          etat.filtreFactures = 'a_verifier';
          etat.selectionId = null;
          charger();
        },
      }, [
        el('span', { className: 'pf-ec-dot is-amber' }),
        el('span', { className: 'pf-ec-slabel', textContent: 'À vérifier' }),
        el('span', { className: 'pf-ec-scount', textContent: String(resume?.factures?.aVerifier ?? 0) }),
      ]),
      el('button', {
        type: 'button',
        className: `pf-ec-sitem${etat.mode === 'factures' ? ' is-active' : ''}`,
        'aria-pressed': etat.mode === 'factures' ? 'true' : 'false',
        onClick: () => {
          etat.mode = 'factures';
          etat.filtreFactures = '';
          etat.selectionId = null;
          charger();
        },
      }, [
        el('span', { className: 'pf-ec-slabel', textContent: 'Toutes les factures' }),
        el('span', { className: 'pf-ec-scount', textContent: String(resume?.factures?.toutes ?? 0) }),
      ]),
    );
  }

  // ---- colonne centrale : coût réel ----------------------------------------------------------
  const titrePeriode = () => {
    if (etat.periode === 'annee') {
      return `Coût réel · ${etat.annee}`;
    }
    if (etat.periode === 'mois') {
      return `Coût réel · ${moisLong(aujourdhui.getMonth())}`;
    }
    return 'Coût réel · 3 derniers mois';
  };

  function enteteCouts(vide) {
    const seg = el('div', { className: 'pf-seg', role: 'group', 'aria-label': 'Classement' }, [
      ['vehicule', 'Par véhicule'],
      ['conducteur', 'Par conducteur'],
    ].map(([valeur, libelle]) => el('button', {
      type: 'button',
      className: etat.vue === valeur ? 'is-active' : '',
      'aria-pressed': etat.vue === valeur ? 'true' : 'false',
      textContent: libelle,
      onClick: () => { etat.vue = valeur; rendreMid(); },
    })));
    return el('div', { className: 'pf-ec-head' }, [
      el('h3', { textContent: titrePeriode() }),
      el('span', { className: 'pf-spacer' }),
      seg,
      el('button', {
        type: 'button',
        className: 'pf-btn is-secondary is-small',
        textContent: 'Exporter',
        disabled: vide,
        onClick: () => ouvrirExport(hote, {
          periode: etat.periode,
          annee: etat.annee,
          mois: `${aujourdhui.getFullYear()}-${String(aujourdhui.getMonth() + 1).padStart(2, '0')}`,
          libellePeriode: resume?.periode?.libelle,
        }),
      }),
      boutonDepense(),
    ]);
  }

  function boutonDepense() {
    return el('button', {
      type: 'button',
      className: 'pf-btn is-small',
      textContent: '＋ Dépense',
      onClick: () => nouvelleDepense(),
    });
  }

  function nouvelleDepense() {
    ouvrirNouvelleDepense(hote, {
      onChange: apresChangement,
      onFactureEnvoyee: (f) => {
        etat.mode = 'couts';
        etat.selectionId = f.id;
        charger();
      },
    });
  }

  function kpi(libelle, valeur, { rouge = false, petit = false } = {}) {
    return el('div', { className: `pf-ct-kpi${rouge ? ' is-red' : ''}` }, [
      el('small', { textContent: libelle }),
      el('b', { className: petit ? 'is-small' : '', textContent: valeur }),
    ]);
  }

  function graphique() {
    const mois = resume.mois ?? [];
    const max = Math.max(1, ...mois.map((m) => m.totalCentimes));
    const courant = `${aujourdhui.getFullYear()}-${String(aujourdhui.getMonth() + 1).padStart(2, '0')}`;
    const legende = CATEGORIES.filter((c) => c.cle !== 'autre' || (resume.categories ?? []).some((x) => x.cle === 'autre' && x.centimes > 0));
    return el('div', { className: 'pf-ct-chart' }, [
      el('div', { className: 'pf-ct-chh' }, [
        el('b', { textContent: 'Par mois' }),
        el('div', { className: 'pf-ct-leg' }, legende.map((c) => el('span', {}, [el('i', { className: `c-${c.css}` }), c.nom]))),
      ]),
      el('div', { className: 'pf-ct-bars' }, mois.map((m) => el('div', { className: `pf-ct-mcol${m.mois === courant ? ' is-cur' : ''}` }, [
        el('div', { className: 'pf-ct-stk', title: `${moisCourt(m.mois)} : ${euros(m.totalCentimes)}` },
          // Du bas vers le haut : carburant, assurance, entretien, réparations, autre.
          [...CATEGORIES].reverse().map((c) => hauteur(el('i', { className: `c-${c.css}` }), (m.parCategorie[c.cle] ?? 0) / max * 92))),
        el('span', { textContent: moisCourt(m.mois) }),
      ]))),
    ]);
  }

  function classement() {
    const parVehicule = etat.vue === 'vehicule';
    const lignes = parVehicule ? resume.vehicules : resume.conducteurs;
    const maxKm = Math.max(0, ...lignes.map((l) => l.coutKmCentimes ?? 0));
    const moyenne = resume.coutKmMoyenCentimes;
    return el('div', { className: 'pf-ct-rank' }, [
      el('div', { className: 'pf-ct-chh' }, [
        el('b', { textContent: parVehicule ? 'Coût au km par véhicule' : 'Coût au km par conducteur' }),
        el('span', {
          className: 'pf-ct-mut',
          textContent: parVehicule
            ? (moyenne !== null ? `moyenne flotte ${eurosKm(moyenne)}` : '')
            : `sur les véhicules conduits en ${etat.periode === 'annee' ? etat.annee : resume.periode.libelle.toLowerCase()}`,
        }),
      ]),
      ...lignes.map((l, i) => {
        const nom = parVehicule ? `${l.marque} ${l.modele}` : (l.prenom ? `${nomCourt(l)}` : 'Sans conducteur');
        const sous = parVehicule ? l.plaque : (l.vehicule ?? '');
        const km = l.coutKmCentimes;
        const rouge = i === 0 && km !== null && lignes.length > 1;
        return el('div', { className: 'pf-ct-rk' }, [
          el('span', {}, [el('b', { textContent: nom }), sous]),
          el('div', { className: 'pf-ct-rkb' }, [largeur(el('i', { className: rouge ? 'is-red' : '' }), km !== null && maxKm > 0 ? Math.max(3, Math.round(km / maxKm * 91)) : 0)]),
          el('b', { className: rouge ? 'is-red' : '', textContent: km !== null ? eurosKm(km) : '—' }),
        ]);
      }),
      parVehicule ? null : el('p', { className: 'pf-ct-small', textContent: 'Chaque dépense compte pour le conducteur affecté au véhicule à sa date.' }),
    ]);
  }

  function rendreCouts() {
    if (!resume) {
      return;
    }
    if (resume.aucuneDepense) {
      midEl.replaceChildren(enteteCouts(true), el('div', { className: 'pf-ct-emp' }, [
        el('span', { className: 'pf-ct-emp-ic' }, [iconCoins()]),
        el('h3', { textContent: 'Aucune dépense pour l’instant' }),
        el('p', { textContent: 'Déposez une facture : elle est lue automatiquement et vous n’avez plus qu’à vérifier. Vous pouvez aussi saisir une dépense à la main.' }),
        el('div', { className: 'pf-ct-emp-btn' }, [
          el('button', { type: 'button', className: 'pf-btn', textContent: 'Ajouter une facture', onClick: () => nouvelleDepense() }),
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Saisir une dépense', onClick: () => nouvelleDepense() }),
        ]),
      ]));
      return;
    }
    const libTotal = etat.periode === 'annee' ? 'Total de l’année' : (etat.periode === 'mois' ? 'Total du mois' : 'Total sur 3 mois');
    const plus = resume.plusCher;
    midEl.replaceChildren(
      enteteCouts(false),
      el('div', { className: 'pf-ct-scroll' }, [
        el('div', { className: 'pf-ct-ck' }, [
          kpi(libTotal, euros(resume.totalCentimes)),
          kpi('Coût moyen', resume.coutKmMoyenCentimes !== null ? `${eurosKm(resume.coutKmMoyenCentimes)}/km` : '—'),
          kpi('Kilomètres', resume.km > 0 ? `${nombre(resume.km)} km` : '—'),
          kpi('Le plus cher', plus ? `${plus.modele} · ${eurosKm(plus.coutKmCentimes)}/km` : '—', { rouge: Boolean(plus), petit: true }),
        ]),
        graphique(),
        classement(),
      ]),
    );
  }

  // ---- colonne centrale : toutes les factures ------------------------------------------------
  function rendreToutes() {
    const seg = el('div', { className: 'pf-seg', role: 'group', 'aria-label': 'Statut' }, FILTRES_FACTURES.map((f) => el('button', {
      type: 'button',
      className: etat.filtreFactures === f.value ? 'is-active' : '',
      'aria-pressed': etat.filtreFactures === f.value ? 'true' : 'false',
      textContent: f.label,
      onClick: () => { etat.filtreFactures = f.value; etat.selectionId = null; charger(); },
    })));
    const recherche = el('input', {
      type: 'search',
      value: etat.recherche,
      placeholder: 'Fournisseur, véhicule, montant…',
      'aria-label': 'Rechercher une facture',
      onInput: (event) => {
        etat.recherche = event.target.value;
        clearTimeout(timerRecherche);
        timerRecherche = setTimeout(() => { etat.selectionId = null; charger(); }, 300);
      },
    });
    const lignes = toutes.map((f) => {
      const cat = f.categorie ? categorieInfo(f.categorie) : null;
      return el('button', {
        type: 'button',
        className: `pf-ct-tr${f.id === etat.selectionId ? ' is-on' : ''}`,
        'aria-pressed': f.id === etat.selectionId ? 'true' : 'false',
        onClick: () => { etat.selectionId = f.id; etat.correctionId = null; rendreMid(); rendreDet(); },
      }, [
        el('span', { textContent: f.date ? dateCourte(f.date) : dateCourte(f.creeLe.slice(0, 10)) }),
        el('span', {}, [el('b', { textContent: f.fournisseur ?? (f.statut === 'illisible' ? 'Facture illisible' : f.nomAffiche) }), el('small', { className: 'pf-ct-m', textContent: `${f.ajouteParRole === 'conducteur' ? f.ajoutePar : (f.ajoutePar ?? '—')} · ${origineFacture(f)}` })]),
        el('span', { textContent: f.vehicule ? nomVehicule(f.vehicule) : '—' }),
        cat
          ? el('span', { className: 'pf-ct-c' }, [el('i', { className: `c-${cat.css}` }), cat.nom])
          : el('span', { className: 'pf-ct-m', textContent: '—' }),
        el('span', { className: 'pf-ct-v', textContent: f.montantCentimes !== null ? eurosCent(f.montantCentimes) : '—' }),
        pastilleStatut(f.statut),
      ]);
    });
    midEl.replaceChildren(
      el('div', { className: 'pf-ec-head' }, [
        el('h3', { textContent: 'Toutes les factures' }),
        el('span', { className: 'pf-spacer' }),
        seg,
        boutonDepense(),
      ]),
      el('label', { className: 'pf-ct-srch' }, [iconSearch(), recherche]),
      el('div', { className: 'pf-ct-scroll' }, [
        el('div', { className: 'pf-ct-tbl', role: 'list' }, [
          el('div', { className: 'pf-ct-tr is-hd', role: 'presentation' }, ['Date', 'Fournisseur', 'Véhicule', 'Catégorie', 'Montant', 'Statut'].map((t, i) => el('span', { className: i === 4 ? 'pf-ct-v' : '', textContent: t }))),
          ...(lignes.length > 0 ? lignes : [el('div', { className: 'pf-ec-none', textContent: etat.recherche ? 'Aucune facture ne correspond à cette recherche.' : 'Aucune facture pour ce filtre.' })]),
        ]),
      ]),
    );
  }

  function rendreMid() {
    if (etat.mode === 'factures') {
      rendreToutes();
    } else {
      rendreCouts();
    }
  }

  // ---- colonne de droite ---------------------------------------------------------------------
  function ligneListe(f) {
    const sous = `${f.ajouteParRole === 'conducteur' ? (f.ajoutePar ?? '') : `Ajoutée par ${f.ajoutePar ?? '—'}`} · ${depuis(f.creeLe)}`;
    const special = f.statut === 'illisible' || f.statut === 'en_lecture' || f.doublon;
    return el('button', {
      type: 'button',
      className: `pf-ct-ivr${special ? ' is-x' : ''}${f.id === etat.selectionId ? ' is-on' : ''}`,
      'aria-pressed': f.id === etat.selectionId ? 'true' : 'false',
      onClick: () => { etat.selectionId = f.id; etat.correctionId = null; rendreDet(); },
    }, [
      el('b', { textContent: f.statut === 'illisible' ? 'Facture illisible' : (f.fournisseur ?? (f.statut === 'en_lecture' ? 'Lecture en cours…' : f.nomAffiche)) }),
      el('span', { textContent: sous }),
      f.statut === 'illisible' ? pastilleStatut('illisible', 'is-sm') : null,
      f.statut === 'en_lecture' ? pastilleStatut('en_lecture', 'is-sm') : null,
      f.doublon && f.statut === 'a_verifier' ? el('span', { className: 'pf-ct-st is-a is-sm', textContent: 'Doublon ?' }) : null,
      el('em', { textContent: f.montantCentimes !== null ? eurosCent(f.montantCentimes) : '—' }),
    ]);
  }

  async function validerDirect(f) {
    const manque = !f.vehicule || f.montantCentimes === null || !f.date || !f.categorie;
    if (manque) {
      etat.correctionId = f.id;
      rendreDet();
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
      await apresChangement();
    } catch (err) {
      afficherErreurDet(err.message || 'Impossible de valider la dépense.');
    }
  }

  function afficherErreurDet(message) {
    const e = detEl.querySelector('.pf-ct-err');
    if (e) {
      e.textContent = message;
      e.hidden = false;
    }
  }

  async function remplacerPhoto(f, fichier) {
    try {
      const fd = new FormData();
      fd.append('fichier', fichier);
      fd.append('lire', '1');
      const { facture } = await uploadFacture(fd);
      await refuserFacture({ id: f.id, motif: 'autre', precision: 'Photo remplacée' }).catch(() => null);
      etat.selectionId = facture.id;
      await apresChangement();
    } catch (err) {
      afficherErreurDet(err.message || 'Impossible d’envoyer la photo.');
    }
  }

  async function corrigerPanneau(f, { main = false } = {}) {
    let vehicules = [];
    let perso = [];
    try {
      const [v, c] = await Promise.all([listVehicules({ filtre: 'tous' }), listCategoriesDepense().catch(() => ({ categories: [] }))]);
      vehicules = v?.vehicules ?? [];
      perso = c?.categories ?? [];
    } catch {
      return null;
    }
    const form = buildDepenseForm({
      vehicules,
      categoriesPerso: perso,
      valeurs: main ? { vehicule: f.vehicule } : { ...f, vehicule: f.vehicule },
      signalerManquants: !main,
      idPrefixe: 'ct-co',
      variante: 'panneau',
    });
    const erreur = el('div', { className: 'pf-auth-error pf-ct-err', role: 'alert', hidden: true });
    const valider = el('button', { type: 'button', className: 'pf-btn', textContent: 'Enregistrer et valider' });
    valider.addEventListener('click', async () => {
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
        await apresChangement();
      } catch (err) {
        erreur.textContent = err.message || 'Impossible de valider la dépense.';
        erreur.hidden = false;
        valider.disabled = false;
      }
    });
    return el('div', {}, [
      el('div', { className: 'pf-ct-ai', textContent: main ? 'Saisie à la main' : 'Lue automatiquement · correction' }),
      form.node,
      erreur,
      el('div', { className: 'pf-ct-acts' }, [
        valider,
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => { etat.correctionId = null; rendreDet(); } }),
      ]),
      el('p', { className: 'pf-ct-small', textContent: 'Les champs que l’IA n’a pas trouvés sont entourés en orange.' }),
    ]);
  }

  /** Panneau complet d'une facture : justificatif, champs lus et actions selon le statut. */
  async function panneauFacture(fListe) {
    let f = fListe;
    try {
      ({ facture: f } = await getFacture(fListe.id));
    } catch {
      // On garde la ligne de la liste.
    }
    const erreur = el('div', { className: 'pf-auth-error pf-ct-err', role: 'alert', hidden: true });
    const noeuds = [];

    if (f.statut === 'a_verifier' && f.doublon) {
      const d = f.doublon;
      noeuds.push(el('div', { className: 'pf-ct-wn', role: 'status' }, [
        el('div', {}, [
          el('b', { textContent: 'Cette facture ressemble à une dépense déjà enregistrée' }),
          `${d.fournisseur ?? 'Fournisseur inconnu'}, ${eurosCent(d.montantCentimes)}, le ${dateCourte(d.date)}${d.vehicule ? `, ${d.vehicule}` : ''}${d.ajoutePar ? `, ajoutée par ${d.ajoutePar}` : ''}.`,
        ]),
        d.type === 'depense'
          ? el('button', { type: 'button', className: 'pf-btn is-secondary is-small', textContent: 'Voir', onClick: () => ouvrirDetailDepense(hote, d.id, { onChange: apresChangement }) })
          : null,
      ]));
    }

    if (etat.correctionId === f.id) {
      const bloc = await corrigerPanneau(f, { main: etat.correctionMain });
      noeuds.push(el('div', { className: 'pf-ct-ivb' }, [buildJustificatif(f), bloc]));
      return noeuds;
    }

    if (f.statut === 'en_lecture') {
      noeuds.push(el('div', { className: 'pf-ct-ivb' }, [
        buildJustificatif(f),
        el('div', { className: 'pf-ct-load', role: 'status' }, [
          el('span', { className: 'pf-ct-spin', 'aria-hidden': 'true' }),
          el('div', {}, [el('b', { textContent: 'Lecture de la facture…' }), 'En général moins d’une minute.']),
        ]),
      ]));
      return noeuds;
    }

    if (f.statut === 'illisible') {
      const entree = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/heic,image/heif,application/pdf', hidden: true });
      entree.addEventListener('change', () => entree.files?.[0] && remplacerPhoto(f, entree.files[0]));
      noeuds.push(el('div', { className: 'pf-ct-ivb' }, [
        buildJustificatif(f, { flou: true }),
        el('div', { className: 'pf-ct-late' }, [
          el('b', { textContent: 'Nous n’avons pas pu lire cette facture' }),
          'La photo est floue ou coupée. Reprenez-la à plat et bien éclairée, ou saisissez la dépense à la main : la photo restera jointe.',
        ]),
      ]));
      noeuds.push(el('div', { className: 'pf-ct-acts' }, [
        el('button', { type: 'button', className: 'pf-btn', textContent: 'Saisir à la main', onClick: () => { etat.correctionId = f.id; etat.correctionMain = true; rendreDet(); } }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Remplacer la photo', onClick: () => entree.click() }),
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Refuser', onClick: () => ouvrirRefus(hote, f, { onChange: apresChangement }) }),
        entree,
      ]));
      noeuds.push(el('p', { className: 'pf-ct-small', textContent: 'Formats acceptés : JPG, PNG, HEIC ou PDF, 10 Mo maximum.' }));
      noeuds.push(erreur);
      return noeuds;
    }

    // À vérifier, validée ou refusée : justificatif et champs lus.
    const lignes = f.statut === 'a_verifier'
      ? [el('div', { className: 'pf-ct-ai', textContent: 'Lue automatiquement · à vérifier' }), ...lignesFacture(f)]
      : lignesFacture(f);
    if (f.statut === 'refusee') {
      const motifs = { doublon: 'C’est un doublon', hors_flotte: 'Ce n’est pas une dépense de la flotte', autre: 'Autre motif' };
      lignes.push(el('div', { className: 'pf-ct-fr' }, [
        el('small', { textContent: 'Motif du refus' }),
        el('b', { textContent: `${motifs[f.motifRefus] ?? 'Autre motif'}${f.precisionRefus ? ` · ${f.precisionRefus}` : ''}` }),
      ]));
    }
    noeuds.push(el('div', { className: 'pf-ct-ivb' }, [buildJustificatif(f), el('div', { className: 'pf-ct-fld' }, lignes)]));
    if (f.statut === 'a_verifier') {
      const dbl = Boolean(f.doublon);
      noeuds.push(el('div', { className: 'pf-ct-acts' }, dbl
        ? [
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Valider quand même', onClick: () => validerDirect(f) }),
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Corriger', onClick: () => { etat.correctionId = f.id; etat.correctionMain = false; rendreDet(); } }),
          el('button', { type: 'button', className: 'pf-btn', textContent: 'Refuser le doublon', onClick: () => ouvrirRefus(hote, f, { onChange: apresChangement }) }),
        ]
        : [
          el('button', { type: 'button', className: 'pf-btn', textContent: 'Valider la dépense', onClick: () => validerDirect(f) }),
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Corriger', onClick: () => { etat.correctionId = f.id; etat.correctionMain = false; rendreDet(); } }),
          el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Refuser', onClick: () => ouvrirRefus(hote, f, { onChange: apresChangement }) }),
        ]));
      noeuds.push(el('p', { className: 'pf-ct-small', textContent: 'La photo est gardée comme justificatif avec la dépense.' }));
    } else if (f.depenseId && (f.statut === 'validee' || f.statut === 'justificatif')) {
      noeuds.push(el('div', { className: 'pf-ct-acts' }, [
        el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Ouvrir la dépense', onClick: () => ouvrirDetailDepense(hote, f.depenseId, { onChange: apresChangement }) }),
        el('span', { className: 'pf-ct-link' }, [lienOuvrirFichier(f, f.mime === 'application/pdf' ? 'Télécharger le PDF' : 'Ouvrir la photo')]),
      ]));
    } else {
      noeuds.push(el('div', { className: 'pf-ct-acts' }, [el('span', { className: 'pf-ct-link' }, [lienOuvrirFichier(f)])]));
    }
    noeuds.push(erreur);
    return noeuds;
  }

  async function rendreDet() {
    const jeton = Symbol('det');
    rendreDet.jeton = jeton;
    if (etat.mode === 'factures') {
      const f = toutes.find((x) => x.id === etat.selectionId);
      if (!f) {
        detEl.replaceChildren(el('div', { className: 'pf-ct-emp-s' }, 'Choisissez une facture pour voir son justificatif.'));
        return;
      }
      const corps = await panneauFacture(f);
      if (rendreDet.jeton !== jeton) {
        return;
      }
      const enTete = el('div', { className: 'pf-ct-ivh' }, [
        el('h3', { textContent: f.statut === 'illisible' ? 'Facture illisible' : (f.fournisseur ?? f.nomAffiche) }),
        pastilleStatut(f.statut),
      ]);
      const sousTitre = el('p', {
        className: 'pf-ct-small',
        textContent: `Ajoutée par ${f.ajoutePar ?? '—'} le ${dateCourte(f.creeLe.slice(0, 10))} · ${origineFacture(f) === 'PDF' ? 'PDF' : 'photo'}${f.statut === 'validee' || f.statut === 'a_verifier' ? ' lu automatiquement' : ''}${f.validePar ? ` · validée par ${f.validePar}` : ''}`,
      });
      detEl.replaceChildren(enTete, sousTitre, ...corps);
      return;
    }
    const entete = el('div', { className: 'pf-ct-ivh' }, [
      el('h3', { textContent: 'Factures à vérifier' }),
      aVerifier.length > 0 ? el('span', { className: 'pf-ct-bdg', textContent: String(aVerifier.length) }) : null,
    ]);
    if (aVerifier.length === 0) {
      detEl.replaceChildren(entete, el('div', { className: 'pf-ct-emp-s' }, 'Les factures lues automatiquement attendent ici votre vérification.'));
      return;
    }
    const f = aVerifier.find((x) => x.id === etat.selectionId) ?? aVerifier[0];
    const corps = await panneauFacture(f);
    if (rendreDet.jeton !== jeton) {
      return;
    }
    detEl.replaceChildren(entete, el('div', { className: 'pf-ct-ivl' }, aVerifier.map(ligneListe)), ...corps);
  }

  function rendreTout() {
    rendreSide();
    rendreMid();
    rendreDet();
  }

  charger();
  return { rafraichir: charger, ouvrirNouvelle: nouvelleDepense };
}

// ---------------------------------------------------------------------------------------------
// Onglet « Coûts » de la fiche véhicule (maquette 11) : total, coût au km, mois, dépenses.

/** Titre d'une dépense dans une liste : libellé, sinon catégorie (et litres pour le carburant). */
export function titreDepense(d) {
  if (d.libelle) {
    return d.libelle;
  }
  if (d.note) {
    return d.note;
  }
  const nom = d.categoriePerso?.nom ?? categorieInfo(d.categorie).nom;
  return d.categorie === 'carburant' && d.litres ? `${nom} · ${String(d.litres).replace('.', ',')} L` : nom;
}

export function sousTitreDepense(d) {
  const morceaux = [d.fournisseur];
  if (d.factureStatut === 'a_verifier') {
    morceaux.push('à vérifier');
  } else if (d.km) {
    morceaux.push(`${nombre(d.km)} km`);
  }
  return morceaux.filter(Boolean).join(' · ');
}

export function badgeJustificatif(mime) {
  if (!mime) {
    return el('span', { className: 'pf-ct-j is-n', textContent: '—' });
  }
  return el('span', { className: `pf-ct-j${mime === 'application/pdf' ? ' is-pdf' : ''}`, textContent: mime === 'application/pdf' ? 'PDF' : 'JPG' });
}

export async function renderOngletCoutsVehicule(body, v, { archive = false, signal, container, apresChangement }) {
  const hote = creerHoteFeuilles(container);
  const annee = aujourdhui.getFullYear();
  let resume;
  let depenses;
  try {
    [resume, { depenses }] = await Promise.all([
      getCouts({ periode: 'annee', annee }),
      listDepenses({ vehicule_id: v.id, du: `${annee}-01-01`, au: `${annee}-12-31`, limite: 100 }),
    ]);
  } catch {
    body.appendChild(el('p', { className: 'pf-mut2', role: 'alert', textContent: 'Impossible de charger les coûts de ce véhicule.' }));
    return;
  }
  if (signal?.aborted) {
    return;
  }
  const ligne = resume.vehicules.find((x) => x.vehiculeId === v.id);
  const total = ligne?.coutCentimes ?? 0;
  const moisCourant = `${annee}-${String(aujourdhui.getMonth() + 1).padStart(2, '0')}`;
  const parMois = new Map();
  for (const d of depenses) {
    parMois.set(d.date.slice(0, 7), (parMois.get(d.date.slice(0, 7)) ?? 0) + d.montantCentimes);
  }
  const maxMois = Math.max(1, ...parMois.values());
  const refresh = async () => {
    await apresChangement?.();
  };

  body.appendChild(el('div', { className: 'pf-kgrid' }, [
    el('div', { className: 'pf-kcard' }, [
      el('div', { className: 'pf-klbl', textContent: `Coût en ${annee}` }),
      el('div', { className: 'pf-kval pf-tabular', textContent: euros(total) }),
      el('div', { className: 'pf-ksub', textContent: `dont ${euros(parMois.get(moisCourant) ?? 0)} en ${moisLong(aujourdhui.getMonth())}` }),
    ]),
    el('div', { className: 'pf-kcard' }, [
      el('div', { className: 'pf-klbl', textContent: 'Coût au km' }),
      el('div', { className: 'pf-kval pf-tabular', textContent: ligne?.coutKmCentimes != null ? eurosKm(ligne.coutKmCentimes) : '—' }),
      el('div', { className: 'pf-ksub', textContent: resume.coutKmMoyenCentimes !== null ? `moyenne flotte ${eurosKm(resume.coutKmMoyenCentimes)}` : 'pas encore assez de relevés' }),
    ]),
    el('div', { className: 'pf-kcard' }, [
      el('div', { className: 'pf-klbl', textContent: `Kilomètres en ${annee}` }),
      el('div', { className: 'pf-kval pf-tabular', textContent: ligne?.km != null ? `${nombre(ligne.km)} km` : '—' }),
      el('div', { className: 'pf-ksub', textContent: `compteur ${nombre(v.kilometrage)} km` }),
    ]),
  ]));

  const mois = [];
  for (let m = 1; m <= 12; m += 1) {
    const cle = `${annee}-${String(m).padStart(2, '0')}`;
    const colonne = el('div', { className: cle === moisCourant ? 'is-cur' : '' }, [el('i'), el('span', { textContent: moisCourt(cle) })]);
    colonne.querySelector('i').style.height = `${Math.max(2, Math.round(((parMois.get(cle) ?? 0) / maxMois) * 60))}px`;
    mois.push(colonne);
  }
  body.appendChild(el('div', { className: 'pf-ct-box' }, [el('h4', { textContent: 'Par mois' }), el('div', { className: 'pf-ct-mb' }, mois)]));

  const lignes = depenses.map((d) => {
    const barre = el('i', { className: `c-${categorieInfo(d.categorie).css}` });
    return el('button', {
      type: 'button',
      className: 'pf-ct-dep',
      onClick: () => ouvrirDetailDepense(hote, d.id, { onChange: refresh, peutModifier: !archive }),
    }, [
      el('span', { className: 'pf-ct-m', textContent: dateCourte(d.date) }),
      barre,
      el('span', {}, [el('b', { textContent: titreDepense(d) }), el('span', { className: 'pf-ct-m', textContent: sousTitreDepense(d) })]),
      badgeJustificatif(d.factureMime),
      el('span', { className: 'pf-ct-v', textContent: eurosCent(d.montantCentimes) }),
    ]);
  });
  body.appendChild(el('div', { className: 'pf-ct-box' }, [
    el('div', { className: 'pf-ct-boxh' }, [
      el('h4', { textContent: 'Dépenses' }),
      el('span', { className: 'pf-spacer' }),
      archive ? null : el('button', {
        type: 'button',
        className: 'pf-btn is-secondary is-small',
        textContent: '＋ Dépense',
        onClick: () => ouvrirNouvelleDepense(hote, { vehiculeId: v.id, onChange: refresh, onFactureEnvoyee: () => {} }),
      }),
    ]),
    ...(lignes.length > 0 ? lignes : [el('p', { className: 'pf-mut2', textContent: `Aucune dépense en ${annee} pour ce véhicule.` })]),
  ]));
}
