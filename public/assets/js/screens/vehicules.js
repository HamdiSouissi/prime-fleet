// Véhicules : fenêtre à trois colonnes (002, 040, 042 à 046, 052) et pages du téléphone (007, 056, 057, 060, 064 à 067).
import { corrigerReleveKm, getActiviteVehicule, getEcheancesCible, getVehicule, listDepenses } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler, suivre } from '../donnees.js';
import { delaiEcheance, rangEcheance, titreEcheance } from '../echeances-textes.js';
import {
  CHOIX_M, GROS, barresFines, badgeFichier, capsules, carte, cartePage, chevron, colonneListe, dateArchive, flechesListe, garderFocus, heros, imageVehicule, kpi, lignePage, ligneListe, montantLong, nomVehicule, poidsFichier, rangee, tetePage, titreSection, vide, vignette, volet, voletVide,
} from '../fiches.js';
import { boutonRond, titrePage } from '../poche.js';
import {
  app, avatar, avecSquelette, barreLaterale, choix, dateCourte, dateDe, dateLongue, dessinVehicule, detailOs, erreurChargement, euroKm, euros, h, heure, hr, ico, joursEntre, km, ligneOs, carteOs, MOIS, nomCourt, nombre, occuper, ouvrirMenuListe, plaque, pluriel, point, recherche, remplir, segment, simplifier, toast, virgule,
} from '../ui.js';
import { ouvrirAjoutDocument, ouvrirDocument, pageDocuments } from './documents.js';
import { ouvrirAnomalie, verifierReleve } from './activite.js';
import { ouvrirDepense, ouvrirNouvelleDepense } from './couts-feuilles.js';
import { ENERGIES, NOM_CATEGORIE, archiverVehicule, enumerer, lignesAffectations, ouvrirChangerConducteur, ouvrirModifierVehicule, ouvrirNouveauVehicule, ouvrirPanneauConducteur, permisValides, restaurerVehicule } from './vehicules-feuilles.js';

/** « Tous les 2 ans », « Tous les 30 000 km ». */
function frequenceLibelle(e) {
  if (e.mode === 'km' || (!e.repetitionMois && e.repetitionKm)) {
    return e.repetitionKm ? `Tous les ${nombre(e.repetitionKm)} km` : 'Une seule fois';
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

const COULEUR = { red: '#D8152A', amb: '#F09A0A', grn: '#2FB457' };
const nomLong = (v) => [nomVehicule(v), v.version].filter(Boolean).join(' ');
const annee = () => new Date().getFullYear();
const cibleDoc = (v) => ({ type: 'vehicule', id: v.id, nom: nomVehicule(v), plaque: v });
const ton = (e) => (e.urgence === 'retard' ? 'red' : e.urgence === 'bientot' ? 'amb' : 'grn');

/** État court d'un véhicule dans une liste : [couleur, texte]. */
function etatListe(v) {
  const p = v.prochaineEcheance;
  if (!p) return null;
  if (p.urgence === 'retard') return ['red', 'Dépassé'];
  if (p.urgence === 'bientot') return ['amb', delaiEcheance(p, { court: true })];
  if (p.mode === 'date' && p.jours <= 100) { const d = new Date(); d.setDate(d.getDate() + p.jours); return ['mut', `En ${MOIS[d.getMonth()]}`]; }
  return ['grn', 'À jour'];
}
const rang = (v) => { const p = v.prochaineEcheance; return !p ? 3e4 : p.urgence === 'retard' ? -1e4 + (p.jours ?? 0) : p.urgence === 'bientot' ? (p.mode === 'km' ? 8 : p.jours) : 2e4; };
const trier = (l) => [...l].sort((a, b) => rang(a) - rang(b));
const aTraiter = (v) => { const p = v.prochaineEcheance; return Boolean(p && (p.urgence === 'retard' || (p.mode === 'date' && p.jours <= 7))); };
const trouver = (l, q) => { const s = simplifier(q).trim(); const c = s.replace(/[\s-]/g, ''); return !s ? l : l.filter((v) => simplifier(`${v.marque} ${v.modele} ${v.version || ''} ${v.conducteur ? `${v.conducteur.prenom} ${v.conducteur.nom}` : ''}`).includes(s) || (c && simplifier(v.plaque).replace(/[\s-]/g, '').includes(c))); };
/** Coût au km nettement au-dessus de la flotte : plus d'une fois et demie la moyenne. */
const cher = (resume, id) => { const x = resume?.vehicules.find((y) => y.vehiculeId === id); return Boolean(x?.coutKmCentimes && resume.coutKmMoyenCentimes && x.coutKmCentimes > resume.coutKmMoyenCentimes * 1.5); };

/** La carte grise d'abord, puis les documents les plus récents. */
const trierDocuments = (l) => [...l].sort((a, b) => (b.type === 'carte_grise') - (a.type === 'carte_grise'));

/** Tout ce que montre une fiche. */
async function lireFiche(id) {
  const [d, ech, act, dep, mois, an, equipe, abo] = await Promise.all([
    getVehicule(id), getEcheancesCible('vehicule', id), getActiviteVehicule(id), listDepenses({ vehicule_id: id, limite: 1000 }), donnees.coutsMois(), donnees.coutsAnnee(), donnees.equipe().catch(() => []), donnees.abonnement().catch(() => null),
  ]);
  const v = d.vehicule;
  const documents = trierDocuments(d.documents);
  const depensesAn = dep.depenses.filter((x) => String(x.date).startsWith(String(annee())));
  // Une échéance au kilomètre est placée d'après le rythme récent du véhicule.
  const parJour = Math.max(1, act.kmParJour.reduce((t, x) => t + x.km, 0) / Math.max(1, act.kmParJour.length));
  const rang = (e) => (e.mode === 'km' && e.kmRestants !== null ? e.kmRestants / parJour : rangEcheance(e));
  return {
    v, documents, affectations: d.affectations, historique: ech.historique, act, depenses: dep.depenses, depensesAn, resumeMois: mois, resumeAn: an,
    echeances: ech.echeances.filter((e) => e.statut !== 'fait').sort((a, b) => (a.urgence === 'retard' ? 0 : 1) - (b.urgence === 'retard' ? 0 : 1) || rang(a) - rang(b)),
    mois: mois.vehicules.find((x) => x.vehiculeId === id) || null, an: an.vehicules.find((x) => x.vehiculeId === id) || null,
    conducteur: v.conducteur ? { ...(equipe.find((u) => u.id === v.conducteur.id) || {}), ...v.conducteur } : null, lecture: Boolean(v.archiveLe || abo?.lectureSeule),
  };
}

// ------------------------------------------------------------------ Textes partagés par les deux formats

/** « Contrôle technique dépassé de 2 jours », « Vidange dans 590 km », « À jour ». */
function etatFiche(f) {
  const e = f.echeances[0];
  if (!e) return ['mut', 'Aucune échéance'];
  if (e.urgence === 'ok') return ['grn', 'À jour'];
  const d = delaiEcheance(e);
  return [ton(e), `${titreEcheance(e)} ${d.charAt(0).toLowerCase()}${d.slice(1)}`];
}
const permis = (c) => { const p = permisValides(c); return p.length ? `Permis ${enumerer(p)} ${p.length > 1 ? 'valides' : 'valide'}` : 'Aucun permis valide'; };
const quandEcheance = (e) => (e.mode === 'km' ? `à ${km(e.kmEcheance)}` : dateCourte(e.dateEcheance, { annee: true }));
function delaiLong(e) {
  if (e.urgence === 'retard') return ['red', e.mode === 'km' ? delaiEcheance(e) : `Dépassé de ${nombre(-e.jours)}\u00a0j`];
  if (e.mode === 'km') return [e.urgence === 'bientot' ? 'amb' : '', delaiEcheance(e)];
  if (e.urgence === 'bientot' || e.jours <= 60) return [e.urgence === 'bientot' ? 'amb' : '', delaiEcheance(e)];
  return e.jours < 350 ? ['', `Dans ${Math.round(e.jours / 30.4)}\u00a0mois`] : ['grn', 'À jour'];
}
const HISTORIQUE = { fait: 'vérifié', report: 'reportée', annulation: 'annulée' };
const NOMS_CATEGORIE = { carburant: 'Carburant', assurance: 'Assurance', entretien: 'Entretien', reparations: 'Réparations', pneus: 'Pneus', autre: 'Autre' };
const titreDepense = (d) => d.libelle || (d.categorie === 'carburant' && d.litres ? `Carburant · ${virgule(d.litres, 2)}\u00a0L` : null) || d.categoriePerso?.nom || NOMS_CATEGORIE[d.categorie] || 'Dépense';
const nomDepense = (d, separe = ' · ') => { const plein = d.categorie === 'carburant'; const lieu = d.fournisseur?.split(',')[0]; return [d.libelle || d.categoriePerso?.nom || (plein && separe ? 'Plein' : NOMS_CATEGORIE[d.categorie]) || 'Dépense', lieu].filter(Boolean).join(separe || ' · '); };
const jourHeure = (v) => { const d = dateDe(v); const j = joursEntre(d, new Date()); return `${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `le ${dateCourte(d)}`}${String(v).length > 10 ? ` à ${heure(d, true)}` : ''}`; };
const ecartReleve = (r) => (r.ecart === null || r.ecart === undefined ? (r.valeurPrecedente === null || r.valeurPrecedente === undefined ? null : r.valeur - r.valeurPrecedente) : r.ecart);
const texteEcart = (r) => { const e = ecartReleve(r); return e === null ? '' : e < 0 ? `C’est ${km(-e)} de moins que la veille.` : `C’est ${km(e)} de plus que la veille.`; };
const barresJours = (f, options) => barresFines(f.act.kmParJour.map((x, i, l) => ({ valeur: x.km, courant: i === l.length - 1, titre: `${dateCourte(x.jour)} : ${km(x.km)}`, libelle: i === 0 ? dateCourte(x.jour) : i === l.length - 1 ? (joursEntre(dateDe(x.jour), new Date()) === 1 ? 'hier' : 'auj.') : '' })), options);

async function corriger(bouton, releve, mode) {
  await occuper(bouton, async () => {
    try {
      await corrigerReleveKm({ id: releve.id, mode, valeur: mode === 'corriger' ? releve.valeurProbable : undefined });
      toast('reussite', 'Kilométrage enregistré', nomVehicule(releve.vehicule));
      signaler('activite');
    } catch (err) { toast('erreur', err?.message || 'Impossible de corriger ce relevé.'); }
  });
}

// ------------------------------------------------------------------ Ordinateur

const ONGLETS = [['apercu', 'Aperçu'], ['echeances', 'Échéances'], ['documents', 'Documents'], ['couts', 'Coûts'], ['activite', 'Activité'], ['affectations', 'Affectations']];

export function renderVehiculesDesktop(win, ctx) {
  const { signal } = ctx;
  let but = ctx.options;
  let filtre = 'tous';
  let q = '';
  let onglet = ONGLETS.some(([o]) => o === but.onglet) ? but.onglet : 'apercu';
  let id = but.id || null;
  let actifs = null;
  let archives = [];
  let resumeAn = null;
  let lecture = false;
  let fiche = null;
  let tour = 0;

  const corps = flechesListe(h('div f1 mnh-0 fx col defile m-0-n10 p-0-10'));
  const titre = h('h2 fs-18 fw-700 ls-n0_02em');
  const bAjouter = h('button go', { onClick: () => nouveau() }, 'Ajouter');
  const champQ = recherche('Plaque, modèle, conducteur', (v) => { q = v; peindreListe(); }, { label: 'Rechercher un véhicule', classes: 'm-12-6-10 p-0-12 gap-8 c-5A5C63 fn' });
  const cote = h('div contenu');
  const droite = h('div contenu');
  win.append(cote, colonneListe(titre, bAjouter, champQ, corps), droite);

  const nouveau = () => ouvrirNouveauVehicule({ apres: (nid) => { filtre = 'tous'; vider(); choisir(nid); } });
  const vider = () => { q = ''; champQ.input.value = ''; };
  const FILTRES = {
    tous: ['Véhicules', () => true], en_service: ['En service', (v) => v.statut === 'en_service'], en_atelier: ['En atelier', (v) => v.statut === 'en_atelier'], sans_conducteur: ['Sans conducteur', (v) => !v.conducteur],
    utilitaire: ['Utilitaires', (v) => v.categorie === 'utilitaire'], voiture: ['Voitures', (v) => v.categorie === 'voiture'], poids_lourd: ['Poids lourds', (v) => v.categorie === 'poids_lourd'],
    retard: ['Échéance dépassée', (v) => v.prochaineEcheance?.urgence === 'retard'], bientot: ['Sous 30 jours', (v) => v.prochaineEcheance?.urgence === 'bientot'], cher: ['Coût au km élevé', (v) => cher(resumeAn, v.id)],
  };
  const lignes = () => (filtre === 'archives' ? trouver(archives, q) : trouver(trier(actifs.filter(FILTRES[filtre][1])), q));

  const flotte = (l) => ({ titre: 'Flotte', lignes: [l('tous', 'Tous les véhicules'), l('en_service', 'En service', '#2FB457'), l('en_atelier', 'En atelier', '#F09A0A'), l('sans_conducteur', 'Sans conducteur', '#8B93A1')] });
  /** Barre latérale sans chiffres, pendant le chargement (278) ou quand il échoue (279). */
  const coteAttente = () => remplir(cote, barreLaterale([flotte((cle, label, couleur = null) => ({ id: cle, label, point: couleur }))], filtre));
  function peindreCote() {
    const l = (cle, label, couleur = null) => ({ id: cle, label, nombre: cle === 'archives' ? archives.length : actifs.filter(FILTRES[cle][1]).length, point: couleur, action: () => filtrer(cle) });
    garderFocus(cote, () => remplir(cote, barreLaterale([
      flotte(l),
      { titre: 'Catégories', lignes: [l('utilitaire', 'Utilitaires'), l('voiture', 'Voitures'), l('poids_lourd', 'Poids lourds')] },
      { titre: 'À surveiller', lignes: [l('retard', 'Échéance dépassée', '#D8152A'), l('bientot', 'Sous 30 jours', '#F09A0A'), l('cher', 'Coût au km élevé')] },
      { titre: 'Archive', lignes: [l('archives', 'Archivés')] },
    ], filtre)));
  }
  function filtrer(f) {
    filtre = f;
    const l = lignes();
    peindreCote();
    if (!l.some((v) => v.id === id)) choisir(l[0]?.id ?? null); else peindreListe();
  }
  function peindreListe() {
    const arch = filtre === 'archives';
    titre.textContent = arch ? 'Archivés' : 'Véhicules';
    bAjouter.hidden = arch;
    bAjouter.disabled = lecture;
    const l = lignes();
    garderFocus(corps, () => {
      if (l.length) {
        remplir(corps, l.map((v) => ligneListe({
          id: v.id, actif: v.id === id, image: vignette(v, v.id === id), titre: nomVehicule(v), sous: [plaque(v, 17), arch ? null : v.conducteur ? nomCourt(v.conducteur) : 'Libre'], droite: arch ? ['mut', dateArchive(v.archiveLe)] : etatListe(v),
          onClick: () => choisir(v.id), onMenu: arch ? null : (e) => menu(e, v),
        })));
      } else if (!actifs.length && !arch && !q) {
        remplir(corps, h('div f1 fx col ac jc tc p-0-26-40', h('span w-78 h-78 r-26 bg-E6EDF7 fx ac jc', ico('fourgon', null, null, 'w-62')), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucun véhicule'),
          h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez votre premier véhicule : plaque, modèle, kilométrage. Vous pourrez ensuite l’affecter à un conducteur et y joindre ses documents.'),
          h('div mt-18 fx col gap-9 ac', h('button go h-42 r-21 p-0-20', { disabled: lecture, onClick: nouveau }, 'Ajouter un véhicule'))));
      } else {
        remplir(corps, h('div f1 fx col ac jc tc p-0-26-40', h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', q ? 'Aucun résultat' : arch ? 'Aucun véhicule archivé' : 'Aucun véhicule'), q ? h('p c-3B3E45 lh-1_45 mxw-320', 'Essayez une autre plaque, marque ou nom de conducteur.') : null));
      }
    });
    if (!id && !fiche) remplir(droite, voletVide('La fiche d’un véhicule apparaîtra ici : conducteur, documents, historique.'));
  }

  async function menu(e, v) {
    const clavier = !e.clientX && !e.clientY;
    const r = e.currentTarget.getBoundingClientRect();
    ouvrirMenuListe(e.currentTarget, [
      { label: 'Ouvrir la fiche', raccourci: '⏎', action: () => choisir(v.id) },
      { label: 'Ajouter une dépense', raccourci: '⌘D', desactive: lecture, action: () => nouvelleDepense(v) },
      { label: 'Prendre rendez-vous', raccourci: '⌘R', desactive: lecture, action: () => rendezVous(v) },
      { label: 'Changer de conducteur', raccourci: '›', desactive: lecture, action: () => changer(v) }, 'sep',
      { label: 'Modifier', raccourci: '⌘E', desactive: lecture, action: () => ouvrirModifierVehicule(v) },
      { label: 'Archiver…', danger: true, desactive: lecture, action: () => archiverVehicule(v) },
    ], { largeur: 250, label: `Actions sur ${nomVehicule(v)}`, x: clavier ? r.left + 60 : e.clientX, y: clavier ? r.bottom - 10 : e.clientY });
  }
  const nouvelleDepense = (v) => ouvrirNouvelleDepense({ vehiculeId: v.id });
  async function rendezVous(v) {
    const { echeances } = await donnees.echeances().catch(() => ({ echeances: [] }));
    const e = echeances.filter((x) => x.vehicule?.id === v.id && x.statut !== 'fait').sort((a, b) => rangEcheance(a) - rangEcheance(b))[0];
    ctx.aller('echeances', e ? { id: e.id, action: 'rdv' } : { nouveau: true, preCible: { type: 'vehicule', id: v.id } });
  }
  async function changer(v) {
    const d = fiche?.v.id === v.id ? fiche : await getVehicule(v.id).catch(() => null);
    if (d) ouvrirChangerConducteur(d.v ?? d.vehicule, d.affectations);
  }

  // ---------------------------------------------------------------- Fiche
  async function choisir(nid, garder = false) {
    if (!nid) { id = null; fiche = null; peindreListe(); return; }
    if (nid !== id && !garder) onglet = isMobileViewport() ? onglet : 'apercu';
    id = nid;
    peindreListe();
    await chargerFiche();
  }
  async function chargerFiche() {
    const moi = tour += 1;
    const voulu = id;
    if (!voulu) return;
    try {
      const f = await avecSquelette(lireFiche(voulu), () => { if (fiche?.v.id !== voulu && moi === tour) remplir(droite, volet(h('div p-24-28 fx col gap-14', detailOs()))); });
      if (signal.aborted || moi !== tour) return;
      fiche = f;
      peindreFiche();
      if (but.action === 'affecter') { but = {}; changer(f.v); }
    } catch {
      if (!signal.aborted && moi === tour) { fiche = null; remplir(droite, volet(h('div h100 fx', erreurChargement('ce véhicule', chargerFiche)))); }
    }
  }
  function peindreFiche() {
    const f = fiche;
    const { v } = f;
    const defilement = droite.firstChild?.scrollTop ?? 0;
    const meme = droite.dataset.fiche === `${v.id}-${onglet}`;
    droite.dataset.fiche = `${v.id}-${onglet}`;
    garderFocus(droite, () => {
      if (v.archiveLe) { remplir(droite, ficheArchivee(f)); return; }
      const haut = heros(v, {
        etat: etatFiche(f), titre: nomLong(v), sous: [ENERGIES[v.energie], v.annee, v.puissanceCh ? `${v.puissanceCh} ch` : null, v.statut === 'en_atelier' ? 'En atelier' : 'En service'].filter(Boolean).join(' · '),
        boutons: [h('span cap', h('button', { disabled: f.lecture, onClick: () => ouvrirModifierVehicule(v) }, 'Modifier'), h('button', { disabled: f.lecture, 'aria-haspopup': 'dialog', onClick: (e) => ouvrirPanneauConducteur(e.currentTarget, v) }, v.conducteur ? 'Changer de conducteur' : 'Affecter un conducteur')),
          h('button go', { disabled: f.lecture, onClick: () => nouvelleDepense(v) }, 'Ajouter une dépense')],
      });
      remplir(droite, volet(haut, h(`div p-16-28-24 fx col ${onglet === 'apercu' ? 'gap-14' : 'gap-13'}`, h('div', segment(ONGLETS, onglet, (o) => { onglet = o; peindreFiche(); }, { label: 'Fiche du véhicule' })), VUES[onglet](f))));
    });
    if (meme && droite.firstChild) droite.firstChild.scrollTop = defilement;
  }

  const bouton = (classe, f, texte, onClick) => h(`button ${classe}`, { disabled: f.lecture, onClick }, texte);
  const ajouterDoc = (f, classe) => bouton(classe, f, 'Ajouter un document', () => ouvrirAjoutDocument(cibleDoc(f.v)));
  const ouvrirDoc = (f, d) => ouvrirDocument(d, cibleDoc(f.v), { suppression: !f.lecture });
  const ouvrirDep = (d, f) => ouvrirDepense(d.id, { lecture: f.lecture });

  const VUES = {
    apercu(f) {
      const { v, conducteur: c, mois, resumeMois: r } = f;
      const petite = (...e) => h('div fx ac gap-9 h-38 mw0', ...e);
      const nom = (t) => h('span mw0 nw ovh ell', t);
      return [
        h('div gd gc-1_25fr-1fr-1fr gap-12',
          h('div r-18 bg-noir c-fff p-14-16 fx ac gap-14', ico('compteur-petit', null, null, 'w-84 fn'), h('div', h('div c-C5C8CF', 'Kilométrage'), h('div grand fs-23 m-5-0-6 nw', km(v.kilometrage)), h('div fs-12 c-C5C8CF nw', f.act.ceMois.km ? `+${km(f.act.ceMois.km)} ce mois` : 'Aucun relevé ce mois'))),
          h('div bg-fff r-18 sh-carte p-14-16', h('div mut', 'Conducteur'), c ? h('button fx ac gap-10 mt-9 tl w100 mw0', { onClick: () => ctx.aller('conducteurs', { id: c.id }) }, avatar(c), h('div mw0', h('b db fs-15 fw-650', nomCourt(c)), h('div mut fs-12 nw ovh ell', permis(c)))) : h('div mt-9', h('b db fs-15 fw-650', 'Aucun conducteur'), h('div mut fs-12', 'Non affecté'))),
          h('div bg-fff r-18 sh-carte p-14-16', h('div mut', 'Coût réel ce mois'), h('div grand fs-23 m-8-0-6', euros(mois?.coutCentimes ?? 0, false)), h('div fs-12 nw', mois?.coutKmCentimes ? h(`b ${cher(r, v.id) ? 'red' : ''} fw-650`, `${euroKm(mois.coutKmCentimes)} `) : null, h('span mut', r.coutKmMoyenCentimes !== null ? `flotte ${euroKm(r.coutKmMoyenCentimes, false).replace(/\s€$/, '')}` : 'pas encore assez de relevés')))),
        h('div gd gc-1fr-1fr gap-12',
          carte('Échéances', null, f.echeances.length ? f.echeances.slice(0, 4).map((e) => petite(point(COULEUR[ton(e)]), nom(titreEcheance(e)), h(`b ${e.urgence === 'retard' ? 'red' : ''} mla fw-600 nw`, e.mode === 'km' ? `à ${km(e.kmEcheance)}` : e.urgence === 'retard' ? `${dateCourte(e.dateEcheance)}, dépassé` : dateCourte(e.dateEcheance, { annee: true })))) : [vide('Aucune échéance pour ce véhicule.')]),
          carte('Dernières dépenses', null, f.depenses.length ? f.depenses.slice(0, 4).map((d) => petite(nom(nomDepense(d)), h('b mla fw-600 nw', euros(d.montantCentimes)))) : [vide('Aucune dépense pour ce véhicule.')])),
        h('div fx gap-10 wrap', f.documents.slice(0, 4).map((d) => h('button cap r-14 p-0-13-0-7 gap-8 fw-550 nw', { onClick: () => ouvrirDoc(f, d) }, h(`span ${d.mime === 'application/pdf' ? 'bg-C31522' : 'bg-4B3FD0'} c-fff fs-10_5 fw-700 r-8 p-5-6`, badgeFichier(d.mime).textContent), h('span mxw-200 nw ovh ell', d.nomAffiche))), ajouterDoc(f, 'cap p-0-14 fw-600 nw')),
      ];
    },
    echeances: (f) => [
      carte('Échéances du véhicule', bouton('soft', f, 'Ajouter une échéance', () => ctx.aller('echeances', { nouveau: true, preCible: { type: 'vehicule', id: f.v.id } })), f.echeances.length ? f.echeances.map((e) => {
        const [couleur, texte] = delaiLong(e);
        return rangee('mnh-43', { gauche: point(COULEUR[ton(e)]), titre: titreEcheance(e), sous: [frequenceLibelle(e), e.statut === 'rdv_pris' && e.rdv ? `rendez-vous le ${dateCourte(e.rdv.le)} à ${heure(e.rdv.le)}` : null].filter(Boolean).join(' · '), droite: [h('span mut fw-500', quandEcheance(e)), h(`span ${couleur} mnw-112 tr`, texte)], onClick: () => ctx.aller('echeances', { id: e.id }) });
      }) : [vide('Aucune échéance pour ce véhicule.')]),
      f.historique.some((x) => HISTORIQUE[x.type]) ? carte('Historique', null, f.historique.filter((x) => HISTORIQUE[x.type]).slice(0, 8).map((x) => {
        const doc = x.documentId ? f.documents.find((d) => d.id === x.documentId) : null;
        return rangee('mnh-36', { titre: `${x.titre} ${HISTORIQUE[x.type]}${x.motif ? ` · ${x.motif}` : ''}`, droite: [h('span mut', dateCourte(x.creeLe, { annee: true })), doc ? badgeFichier(doc.mime) : null], onClick: doc ? () => ouvrirDoc(f, doc) : null });
      })) : null,
    ],
    documents: (f) => [
      carte('Documents du véhicule', ajouterDoc(f, 'go'), f.documents.length ? f.documents.map((d) => rangee('mnh-58', { gauche: badgeFichier(d.mime), titre: d.nomAffiche, sous: `Ajouté le ${dateCourte(d.creeLe, { annee: true })} · ${poidsFichier(d.taille)}`, droite: h('button lk', { onClick: () => ouvrirDoc(f, d) }, 'Ouvrir') })) : [vide('Aucun document joint à ce véhicule.')]),
      h('div mut fs-12_5', 'PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d’être conservées.'),
    ],
    couts(f) {
      const parMois = Array.from({ length: 12 }, () => 0);
      f.depensesAn.forEach((d) => { parMois[Number(d.date.slice(5, 7)) - 1] += d.montantCentimes; });
      const m = new Date().getMonth();
      const eleve = cher(f.resumeAn, f.v.id);
      const moyenne = f.resumeAn.coutKmMoyenCentimes;
      return [
        h('div gd gc-1fr-1fr-1fr-1_6fr gap-12',
          kpi(`Coût en ${annee()}`, euros(f.an?.coutCentimes ?? 0, false), `dont ${euros(parMois[m], false)} en ${MOIS[m]}`),
          kpi('Coût au km', f.an?.coutKmCentimes ? `${virgule(f.an.coutKmCentimes / 100, 2)}\u00a0€` : '—', moyenne !== null ? `flotte ${virgule(moyenne / 100, 2)}\u00a0€` : 'pas encore assez de relevés', eleve ? 'red' : ''),
          kpi(`Km en ${annee()}`, nombre(f.an?.km ?? null), `compteur ${km(f.v.kilometrage)}`),
          h('div bg-fff r-18 sh-carte p-11-14-6', h('div mut mb-4', 'Par mois'), barresFines(parMois.map((x, i) => ({ valeur: x, courant: i === m, libelle: MOIS[i][0], titre: `${MOIS[i]} : ${euros(x, false)}` })), { courant: 'bg-barre-rouge' }))),
        carte('Dépenses', bouton('soft', f, 'Ajouter une dépense', () => nouvelleDepense(f.v)), f.depensesAn.length ? f.depensesAn.map((d) => rangee('mnh-46', { titre: titreDepense(d), sous: [dateCourte(d.date), d.fournisseur, d.km ? km(d.km) : null].filter(Boolean).join(' · '), onClick: () => ouvrirDep(d, f), droite: [d.factureStatut === 'a_verifier' ? h('span amb fw-600', 'À vérifier') : null, d.factureMime ? badgeFichier(d.factureMime) : null, h('span mnw-70 tr', montantLong(d.montantCentimes))] })) : [vide(`Aucune dépense en ${annee()} pour ce véhicule.`)]),
      ];
    },
    activite(f) {
      const { act } = f;
      const r = act.aVerifier;
      const ouvrir = () => verifierReleve({ ...r, vehicule: f.v });
      return [
        r ? h('div nb k-a', h('span c-8F5200 fx fn', ico('attention', 20, 2)),
          h('span f1 mw0', h('b fw-650 db', `Kilométrage à vérifier : ${km(r.valeur)} saisis ${joursEntre(dateDe(r.releveLe), new Date()) === 0 && dateDe(r.releveLe).getHours() < 12 ? 'ce matin' : jourHeure(r.releveLe)} par ${nomCourt(r.conducteur)}`), `${texteEcart(r)}${r.valeurProbable ? ` Chiffres inversés ? La valeur probable est ${km(r.valeurProbable)}.` : ''}`),
          h('span fx col gap-6', r.valeurProbable ? bouton('go h-32', f, `Corriger en ${km(r.valeurProbable)}`, (e) => corriger(e.currentTarget, { ...r, vehicule: f.v }, 'corriger')) : null,
            h('span fx gap-6', bouton('soft bg-fff', f, 'Autre valeur', ouvrir), bouton('soft bg-fff', f, 'Compteur changé', (e) => corriger(e.currentTarget, { ...r, vehicule: f.v }, 'compteur_change'))))) : null,
        h('div gd gc-1fr-1fr-1fr-1_6fr gap-12',
          kpi('Compteur', nombre(act.compteur.km), act.compteur.dernierReleveLe ? `saisi ${jourHeure(act.compteur.dernierReleveLe)}` : 'aucun relevé'),
          kpi('Ce mois', km(act.ceMois.km), `${pluriel(act.ceMois.nbReleves, 'relevé')} · ${pluriel(act.ceMois.nbPleins, 'plein')}`),
          kpi('Consommation', act.consommation.vehicule !== null ? `${virgule(act.consommation.vehicule)}\u00a0L` : '—', act.consommation.moyenneFlotte !== null ? `flotte ${virgule(act.consommation.moyenneFlotte)}\u00a0L aux 100` : 'aucun plein calculé'),
          h('div bg-fff r-18 sh-carte p-11-14-6', h('div mut mb-4', 'Kilomètres par jour · 14 jours'), barresJours(f))),
        carte('Relevés et signalements', null, act.evenements.length ? act.evenements.slice(0, 40).map(({ type, date, donnees: x }) => {
          const quand = `${dateCourte(date)} ${heure(date, true)}`;
          if (type === 'plein') return rangee('mnh-39', { titre: `Plein · ${virgule(x.litres, 2)}\u00a0L · ${euros(x.montantCentimes, true)}`, sous: [quand, x.station || nomCourt(x.conducteur)].filter(Boolean).join(' · '), droite: x.factureStatut === 'a_verifier' ? h('span amb', 'Facture à vérifier') : null });
          if (type === 'anomalie') return rangee('mnh-39', { titre: `Anomalie · ${x.description}`, sous: [quand, nomCourt(x.conducteur), x.nbPhotos ? pluriel(x.nbPhotos, 'photo') : null].filter(Boolean).join(' · '), droite: h(`span ${x.statut === 'reglee' ? 'grn' : x.statut === 'envoyee' ? 'red' : 'amb'}`, { envoyee: 'À traiter', prise_en_charge: 'Prise en charge', reglee: 'Réglée' }[x.statut] || ''), onClick: () => ouvrirAnomalie(x.id, ctx) });
          const verif = x.statut === 'a_verifier';
          const e = ecartReleve(x);
          return rangee('mnh-39', { titre: km(verif ? x.valeur : x.valeurEffective ?? x.valeur), sous: [quand, nomCourt(x.conducteur)].filter(Boolean).join(' · '), droite: verif ? h('span amb', 'À vérifier') : h('span mut', e === null ? '' : `${e >= 0 ? '+' : '−'}${km(Math.abs(e))}`), onClick: verif && !f.lecture ? () => verifierReleve({ ...x, valeurProbable: r?.id === x.id ? r.valeurProbable : null, vehicule: f.v }) : null });
        }) : [vide('Aucune activité enregistrée pour ce véhicule.')]),
      ];
    },
    affectations: (f) => [
      carte('Affectations', bouton('go', f, f.v.conducteur ? 'Changer de conducteur' : 'Affecter un conducteur', () => ouvrirChangerConducteur(f.v, f.affectations)), f.affectations.length ? lignesAffectations(f.affectations, 'mnh-62') : [vide('Aucune affectation enregistrée.')]),
      h('div mut fs-12_5', 'Chaque dépense et chaque amende est rattachée au conducteur affecté au véhicule ce jour-là.'),
    ],
  };

  function ficheArchivee(f) {
    const { v } = f;
    const dernier = f.affectations[0];
    return volet(heros(v, {
      etat: ['mut', `Archivé le ${dateLongue(v.archiveLe, { jour: false })}${v.archivePar ? ` par ${v.archivePar}` : ''}`], titre: nomLong(v), sous: [ENERGIES[v.energie], v.annee, v.puissanceCh ? `${v.puissanceCh} ch` : null].filter(Boolean).join(' · '),
      boutons: h('button go', { disabled: lecture, onClick: () => restaurerVehicule(v, { apres: (x) => { filtre = 'tous'; vider(); choisir(x); } }) }, 'Restaurer'),
    }), h('div p-20-28-24 fx col gap-14',
      h('div nb k-n', h('span c-4D5058 fx fn', ico('info', 20, 2)), h('span f1 mw0', 'Son historique, ses documents et ses échéances sont conservés. Les rappels sont arrêtés.')),
      h('div gd gc-m3 gap-12', kpi('Kilométrage', km(v.kilometrage), 'au moment de l’archivage'), kpi('Conducteur', 'Aucun', dernier ? `dernier : ${nomCourt(dernier)}${dernier.fin ? `, jusqu’au ${dateCourte(dernier.fin)}` : ''}` : null), kpi('Documents', nombre(f.documents.length), f.documents.length > 1 ? 'conservés' : 'conservé')),
      carte('Documents', null, f.documents.length ? f.documents.map((d) => rangee('mnh-46', { gauche: badgeFichier(d.mime), titre: d.nomAffiche, droite: h('button lk', { onClick: () => ouvrirDoc(f, d) }, 'Ouvrir') })) : [vide('Aucun document joint à ce véhicule.')]),
      f.echeances.length ? VUES.echeances(f) : null, f.depenses.length ? VUES.couts(f) : null, f.affectations.length ? carte('Affectations', null, lignesAffectations(f.affectations, 'mnh-50')) : null));
  }

  async function charger() {
    try {
      const d = await avecSquelette(Promise.all([donnees.vehicules(), donnees.archives(), donnees.coutsAnnee().catch(() => null), donnees.abonnement().catch(() => null)]), () => { if (!actifs) { coteAttente(); remplir(corps, h('div', { 'aria-busy': 'true' }, Array.from({ length: 7 }, () => ligneOs()))); remplir(droite, volet(detailOs())); } });
      if (signal.aborted) return;
      let abo;
      [actifs, archives, resumeAn, abo] = d;
      lecture = Boolean(abo?.lectureSeule);
      if (id && !actifs.some((v) => v.id === id)) { if (archives.some((v) => v.id === id) && (filtre === 'archives' || but.id === id)) filtre = 'archives'; else id = null; }
      if (id && filtre === 'archives' && !archives.some((v) => v.id === id)) filtre = 'tous';
      if (!id) { fiche = null; id = lignes()[0]?.id ?? null; }
      peindreCote();
      peindreListe();
      if (id) chargerFiche();
      if (but.nouveau) { but = {}; nouveau(); }
    } catch {
      if (!signal.aborted && !actifs) {
        coteAttente();
        remplir(corps, erreurChargement('les véhicules', charger));
        remplir(droite, voletVide('La fiche choisie apparaîtra ici.', ''));
      }
    }
  }
  titre.textContent = 'Véhicules';
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'activite', 'abonnement'], charger, signal);
  return {
    ouvrir(o) {
      but = o;
      if (o.nouveau) { but = {}; nouveau(); return; }
      if (o.id) { filtre = archives.some((v) => v.id === o.id) ? 'archives' : 'tous'; vider(); if (o.onglet) onglet = o.onglet; if (actifs) { peindreCote(); choisir(o.id, Boolean(o.onglet)); } else id = o.id; }
    },
  };
}

// ------------------------------------------------------------------ Téléphone

export function renderVehiculesMobile(page, ctx) {
  if (ctx.options.id) { pageFiche(page, ctx, ctx.options.id, ctx.options.onglet || 'apercu', ctx.options.action); return; }
  pageListe(page, ctx);
}

/** Liste (056, 057, 066). */
function pageListe(page, ctx) {
  let filtre = 'tous';
  let q = '';
  let actifs = null;
  let archives = [];
  let lecture = false;
  page.classList.toggle('pf-gap-12', true);
  const haut = h('div');
  const filtres = h('div fn vide-cache');
  const corps = h('div fx col gap-14');
  const champQ = h('label cap h-46 r-23 p-0-16 gap-10 c-5A5C63 fn', ico('loupe', 17, 2), h('input b0 bgn on0 w100 fs-16', { type: 'search', 'aria-label': 'Rechercher', placeholder: 'Plaque, modèle, conducteur', autocomplete: 'off', onInput: (e) => { q = e.target.value; peindre(); } }));
  const nouveau = () => ouvrirNouveauVehicule({ apres: (id) => ctx.aller('vehicules', { id }) });
  const plus = () => { const b = boutonRond('plus', 'Ajouter un véhicule', nouveau, { taille: 20, trait: 2.5, noir: true }); b.disabled = lecture; return b; };
  function peindre() {
    const arch = filtre === 'archives';
    page.classList.toggle('pf-gap-12', !arch);
    const rien = !actifs.length && !archives.length;
    remplir(haut, titrePage('Véhicules', arch ? `${pluriel(archives.length, 'véhicule')} ${archives.length > 1 ? 'archivés' : 'archivé'}` : actifs.length ? pluriel(actifs.length, 'véhicule') : 'Aucun véhicule', arch ? null : plus()));
    champQ.hidden = rien;
    remplir(filtres, rien ? null : capsules([['tous', `Tous ${actifs.length}`], ['traiter', `À traiter ${actifs.filter(aTraiter).length}`], ['atelier', `En atelier ${actifs.filter((v) => v.statut === 'en_atelier').length}`], ['archives', `Archivés ${archives.length}`]], filtre, (f) => { filtre = f; peindre(); }));
    if (!actifs.length && !arch) {
      remplir(corps, h('div wd r-26 p-4-18 bg-w95 fn', h('div fx col ac jc tc p-40-10-30', h('span w-78 h-78 r-26 bg-E6EDF7 fx ac jc', ico('fourgon', null, null, 'w-62')), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucun véhicule'), h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez votre premier véhicule : plaque, modèle, kilométrage.')),
        h(`button go ${GROS} mb-16`, { disabled: lecture, onClick: nouveau }, 'Ajouter un véhicule')));
      return;
    }
    const l = trouver(arch ? archives : trier(actifs).filter((v) => (filtre === 'traiter' ? aTraiter(v) : filtre === 'atelier' ? v.statut === 'en_atelier' : true)), q);
    remplir(corps, l.length ? cartePage('p-2-14', l.map((v) => {
      const e = arch ? ['mut', dateArchive(v.archiveLe)] : etatListe(v);
      return lignePage({ gauche: h('span w-58 h-42 r-12 bg-EDF1F6 ovh fx ac jc fn', imageVehicule(v, { miniature: true, classes: 'w100 h100', classesDessin: v.categorie === 'voiture' ? 'w-52' : 'w-48', alt: '', lazy: true })), titre: nomVehicule(v), sous: [plaque(v, 17), arch ? null : v.conducteur ? nomCourt(v.conducteur) : 'Libre'], droite: e ? h(`b ${e[0]} fw-650 fs-13 nw`, e[1]) : null, onClick: () => ctx.aller('vehicules', { id: v.id }) });
    })) : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', q ? 'Aucun résultat' : arch ? 'Aucun véhicule archivé' : 'Aucun véhicule dans cette liste')));
  }
  async function charger() {
    try {
      const d = await avecSquelette(Promise.all([donnees.vehicules(), donnees.archives(), donnees.abonnement().catch(() => null)]), () => { if (!actifs) { page.classList.add('pf-gap-12'); remplir(haut, titrePage('Véhicules')); champQ.hidden = true; remplir(corps, carteOs()); } });
      if (ctx.signal.aborted) return;
      actifs = d[0];
      archives = d[1];
      lecture = Boolean(d[2]?.lectureSeule);
      peindre();
      if (ctx.options.nouveau) { ctx.options.nouveau = false; nouveau(); }
    } catch {
      if (!ctx.signal.aborted && !actifs) remplir(corps, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('les véhicules', charger, '')));
    }
  }
  remplir(haut, titrePage('Véhicules'));
  champQ.hidden = true;
  page.append(haut, champQ, filtres, corps);
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'abonnement'], charger, ctx.signal);
}

/** Fiche (007), coûts (064), activité (065) et fiche archivée (067). */
function pageFiche(page, ctx, id, depart, action = null) {
  let vue = depart;
  let f = null;
  const documents = () => ctx.pousser((p, c) => pageDocuments(p, c, cibleDoc(f.v), async () => trierDocuments((await getVehicule(id)).documents), { lecture: f.lecture }));
  const modifier = () => ouvrirModifierVehicule(f.v, { apres: (quoi) => { if (quoi === 'archive') ctx.retour(); } });
  const allerVue = (v) => { vue = v; peindre(); window.scrollTo(0, 0); };
  const bModifier = (classe) => h(`button ${classe}`, { disabled: f.lecture, onClick: modifier }, 'Modifier');
  const info = (libelle, valeur, onClick = null) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 h-46`, { onClick }, h('span f1 mw0 nw ovh ell', libelle), h('b fw-600 nw', valeur), onClick ? chevron() : null);

  const VUES = {
    apercu() {
      const { v, conducteur: c } = f;
      const e = f.echeances[0];
      const urgent = e && e.urgence !== 'ok' && !(e.statut === 'rdv_pris' && e.urgence !== 'retard') ? e : null;
      const autres = f.echeances.filter((x) => x !== urgent);
      const chiffre = (onClick, classes, libelle, valeur, tonV = '') => h(`button wd ${classes} r-22 p-14-16 tl`, { onClick }, h(`span ${classes.includes('ink') ? 'c-C5C8CF' : 'mut'} fs-13`, libelle), h(`span grand ${tonV} fs-26 mt-7`, valeur));
      return [
        v?.photoId
          ? h('div h-352 bg-scene pleine-largeur ovh fx jc', imageVehicule(v, { miniature: false, classes: 'photo-plein', classesDessin: 'abs bt-92 w-354', alt: `Photo du ${nomVehicule(v)}` }))
          : [h('div h-352 bg-scene pleine-largeur'), h('div abs x-0 rt-0 y-0 h-352 fx jc', dessinVehicule(v, 'abs bt-92 w-354'))],
        h('div fx jb rel fn', h('span cap glass h-44 r-22', h('button h-44 w-44 p-0 fx ac jc', { 'aria-label': 'Retour aux véhicules', onClick: ctx.retour }, ico('chevron-gauche', 19, 2.4))), h('span cap glass h-44 r-22', bModifier('h-44 p-0-17'))),
        h('div rel mt-184 fx col gap-12 fn',
          h('div wd r-26 bg-fff p-18', h('div fx jb ac gap-10', h('h1 fs-25 fw-700 ls-n0_03em mw0', nomVehicule(v)), plaque(v, 25)), h('span mut mt-3', [ENERGIES[v.energie], v.annee, c ? nomCourt(c) : 'Sans conducteur'].filter(Boolean).join(' · ')),
            urgent ? h(`div fx ac gap-12 mt-14 p-12-12-12-15 r-18 ${urgent.urgence === 'retard' ? 'bg-FCE9EA' : 'bg-FFF6E6'}`, h('span f1 mw0', h(`b ${ton(urgent)} fw-650 db`, titreEcheance(urgent)), h('span fs-13', delaiEcheance(urgent))), h('button go h-44 r-22 fn', { disabled: f.lecture, onClick: () => ctx.aller('echeances', { id: urgent.id, action: 'rdv' }) }, 'Prendre RDV')) : null),
          h('div gd gc-1fr-1fr gap-12', chiffre(() => allerVue('activite'), 'ink', 'Kilométrage', nombre(v.kilometrage)), chiffre(() => allerVue('couts'), 'bg-fff', 'Coût au km', f.an?.coutKmCentimes ? `${virgule(f.an.coutKmCentimes / 100, 2)}\u00a0€` : '—', cher(f.resumeAn, v.id) ? 'red' : '')),
          h('div wd r-26 bg-fff p-6-18', autres.length ? autres.map((x, i) => [i ? hr() : null, h('button fx ac gap-10 h-46 w100 tl', { onClick: () => ctx.aller('echeances', { id: x.id }) }, point(COULEUR[ton(x)]), h('span mw0 nw ovh ell', titreEcheance(x)), h('b mla fw-600 nw', x.mode === 'km' ? `à ${km(x.kmEcheance)}` : dateCourte(x.dateEcheance, { annee: x.jours > 330 })))]) : h('p mut p-8-0-12', f.echeances.length ? 'Aucune autre échéance.' : 'Aucune échéance pour ce véhicule.')),
          h('div wd r-26 bg-fff p-6-18', [info('Documents', nombre(f.documents.length), documents), info('Coûts', euros(f.an?.coutCentimes ?? 0, false), () => allerVue('couts')), info('Activité', f.act.aVerifier ? h('span amb', 'À vérifier') : pluriel(f.act.ceMois.nbReleves, 'relevé'), () => allerVue('activite')),
            info('Conducteur', c ? nomCourt(c) : 'Affecter', f.lecture ? null : () => ouvrirChangerConducteur(v, f.affectations)), info('Ajouter une échéance', '', f.lecture ? null : () => ctx.aller('echeances', { nouveau: true, preCible: { type: 'vehicule', id } }))].map((x, i) => [i ? hr() : null, x])),
          h('div wd r-26 bg-fff p-6-18', [info('Type', NOM_CATEGORIE[v.categorie]), info('Statut', v.statut === 'en_atelier' ? 'En atelier' : 'En service'), v.version ? info('Version', v.version) : null, v.numeroSerie ? info('Numéro de série', v.numeroSerie) : null].filter(Boolean).map((x, i) => [i ? hr() : null, x]))),
      ];
    },
    couts: () => [entete(), onglets(),
      h('div gd gc-m2 gap-12 fn', h('div wd bg-w95 p-14-16 r-22', h('div mut fs-13', `Coût en ${annee()}`), h('span grand fs-27 mt-7', euros(f.an?.coutCentimes ?? 0, false))), h('div wd bg-w95 p-14-16 r-22', h('div mut fs-13', 'Coût au km'), h(`span grand ${cher(f.resumeAn, id) ? 'red' : ''} fs-27 mt-7`, f.an?.coutKmCentimes ? `${virgule(f.an.coutKmCentimes / 100, 2)}\u00a0€` : '—'))),
      h('div fn', titreSection('Dépenses'), f.depenses.length ? cartePage('p-2-16', f.depenses.slice(0, 4).map((d) => lignePage({ gauche: d.factureMime ? badgeFichier(d.factureMime) : h('span mnw-34 fn'), titre: d.categorie === 'carburant' ? ['Carburant', d.fournisseur?.split(',')[0]].filter(Boolean).join(' · ') : titreDepense(d), sous: `${dateCourte(d.date)}${d.factureStatut === 'a_verifier' ? ' · à vérifier' : ''}`, droite: h('b fw-650 fs-13 nw', montantLong(d.montantCentimes)), onClick: () => ctx.aller('couts', { ouvrirDepense: d.id }) })), 'ml-50') : h('div wd r-26 bg-w95 p-18', h('p c-3B3E45', 'Aucune dépense pour ce véhicule.'))),
      h(`button cap ${GROS}`, { onClick: () => ctx.aller('couts', { coutsVehicule: { id, nom: nomVehicule(f.v) } }) }, 'Toutes les dépenses')],
    activite() {
      const r = f.act.aVerifier;
      return [entete(), onglets(),
        r ? h('div wd r-26 fn p-16 bg-FFF6E6', h('b fw-650 db c-8F5200 fs-16', `${km(r.valeur)} à vérifier`), h('span fs-14 mt-3', `${texteEcart(r).replace(/^C’est /, '')}${r.valeurProbable ? ` Probable : ${km(r.valeurProbable)}.` : ''}`),
          h('div gd gc-m2 gap-10 mt-13', r.valeurProbable ? h('button go h-44 r-22', { disabled: f.lecture, onClick: (e) => corriger(e.currentTarget, { ...r, vehicule: f.v }, 'corriger') }, 'Corriger') : null, h('button b', { disabled: f.lecture, onClick: () => verifierReleve({ ...r, vehicule: f.v }) }, 'Autre valeur'))) : null,
        h('div wd r-26 bg-w95 fn p-14-16-10', h('div mut fs-13 mb-8', 'Kilomètres par jour'), barresJours(f, { haut: 'h-84', max: 64 })),
        h('div fn', titreSection('Relevés'), f.act.evenements.length ? cartePage('p-2-16', f.act.evenements.slice(0, 20).map(({ type, date, donnees: x }) => {
          const j = joursEntre(dateDe(date), new Date());
          const quand = j === 0 ? `Aujourd’hui ${heure(date, true)}` : j === 1 ? `Hier ${heure(date, true)}` : dateCourte(date);
          const tuile = (c, i) => app(`sm ${c} w-38 h-38 r-12`, i);
          const fin = (t, x2) => h(`b ${t} fw-650 fs-13 nw`, x2);
          if (type === 'plein') return lignePage({ gauche: tuile('a-log', 'ico-plein'), titre: `Plein · ${euros(x.montantCentimes, true)}`, sous: `${quand} · ${virgule(x.litres, 2)}\u00a0L`, droite: x.factureStatut === 'a_verifier' ? fin('amb', 'À vérifier') : null });
          if (type === 'anomalie') return lignePage({ gauche: tuile('a-sin', 'app-sinistres'), titre: x.description, sous: `${quand} · ${nomCourt(x.conducteur)}`, droite: fin(x.statut === 'reglee' ? 'grn' : 'red', x.statut === 'reglee' ? 'Réglée' : 'À voir'), onClick: () => ouvrirAnomalie(x.id, ctx) });
          const e = ecartReleve(x);
          const verif = x.statut === 'a_verifier';
          return lignePage({ gauche: tuile('a-veh', 'ico-kilometrage'), titre: km(verif ? x.valeur : x.valeurEffective ?? x.valeur), sous: [quand, nomCourt(x.conducteur)].filter(Boolean).join(' · '), droite: verif ? fin('amb', 'À vérifier') : e === null ? null : fin('mut', `${e >= 0 ? '+' : '−'}${km(Math.abs(e))}`), onClick: verif && !f.lecture ? () => verifierReleve({ ...x, valeurProbable: r?.id === x.id ? r.valeurProbable : null, vehicule: f.v }) : null });
        }), 'ml-50') : h('div wd r-26 bg-w95 p-18', h('p c-3B3E45', 'Aucune activité enregistrée pour ce véhicule.')))];
    },
  };
  const entete = () => tetePage(nomVehicule(f.v), null, () => { if (depart !== 'apercu') ctx.retour(); else allerVue('apercu'); }, bModifier('cap h-44 r-22 p-0-17 fw-600'));
  const onglets = () => h('div fn', choix([['apercu', 'Aperçu'], ['couts', 'Coûts'], ['activite', 'Activité']], vue, allerVue, { ...CHOIX_M(3), label: 'Fiche du véhicule' }));

  function archivee() {
    const { v } = f;
    const chiffre = (l, x) => h('div wd bg-w95 p-14-16 r-22', h('div mut fs-13', l), h('span grand fs-24 mt-7', x));
    const n = f.documents.length;
    return [tetePage(nomLong(v), null, ctx.retour), h('div h-190 r-26 bg-scene rel fn ovh', dessinVehicule(v, 'abs x-44 bt-10 w-270'), h('div abs x-18 y-16', plaque(v, 30))),
      h('div wd r-26 bg-w95 fn p-18', h('p c-3B3E45 lh-1_45', `Archivé le ${dateLongue(v.archiveLe, { jour: false })}${v.archivePar ? ` par ${v.archivePar}` : ''}. Historique, documents et échéances conservés ; rappels arrêtés.`), h(`button go ${GROS} mt-14`, { onClick: () => restaurerVehicule(v, { apres: () => ctx.retour() }) }, 'Restaurer')),
      h('div gd gc-m2 gap-12 fn', chiffre('Kilométrage', nombre(v.kilometrage)), chiffre('Documents', nombre(n))),
      n ? h(`button cap ${GROS}`, { onClick: documents }, n > 1 ? `Voir les ${n} documents` : 'Voir le document') : null];
  }
  function peindre() {
    page.classList.toggle('pf-gap-0', !f.v.archiveLe && vue === 'apercu');
    remplir(page, f.v.archiveLe ? archivee() : (VUES[vue] || VUES.apercu)());
  }
  async function charger() {
    try {
      const x = await avecSquelette(lireFiche(id), () => { if (!f) remplir(page, tetePage('Véhicule', null, ctx.retour), carteOs(6)); });
      if (ctx.signal.aborted) return;
      f = x;
      peindre();
      if (action === 'affecter' && !f.lecture) { action = null; ouvrirChangerConducteur(f.v, f.affectations); }
    } catch {
      if (!ctx.signal.aborted && !f) remplir(page, tetePage('Véhicule', null, ctx.retour), h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('ce véhicule', charger, '')));
    }
  }
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'activite'], charger, ctx.signal);
}
