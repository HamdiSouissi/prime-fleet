// Conducteurs : fenêtre à trois colonnes (024, 070, 071, 074 à 078, 270) et pages du téléphone (027, 081, 082, 083, 088, 283).
import { getActiviteConducteur, getEcheancesCible, getSinistresAmendesConducteur, historyAffectations, listDocuments } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { delaiEcheance } from '../echeances-textes.js';
import {
  CHOIX_M, GROS, badgeFichier, capsules, carte, cartePage, chevron, colonneListe, flechesListe, garderFocus, kpi, lignePage, ligneListe, montantLong, nomVehicule, rangee, tetePage, titreSection, vide, volet, voletVide,
} from '../fiches.js';
import { boutonRond, titrePage } from '../poche.js';
import {
  MOIS, app, appuiLong, avatar, avecSquelette, barreLaterale, carteOs, choix, dateCourte, dateDe, dateLongue, dessinVehicule, detailOs, erreurChargement, euros, h, heure, hr, ico, joursEntre, km, ligneOs, moisCourt, nombre, ouvrirActions, ouvrirChoixBas, ouvrirMenuListe, plaque, pluriel, point, recherche, remplir, segment, simplifier, telAffiche, virgule,
} from '../ui.js';
import { ouvrirAjoutDocument, ouvrirDocument, pageDocuments } from './documents.js';
import { ouvrirAnomalie } from './activite.js';
import {
  dateQualification, desactiverConducteur, envoyerLien, estPermis, grandAvatar, lignesVehicules, nomComplet, nomQualification, ouvrirAffecterVehicule, ouvrirDesignation, ouvrirModifierConducteur, ouvrirNouveauConducteur, ouvrirQualification, reactiverConducteur, reinitialiserMotDePasse, tonQualification, trierQualifications,
} from './conducteurs-feuilles.js';

const COULEUR = { red: '#D8152A', amb: '#F09A0A', grn: '#2FB457' };
const cibleDoc = (c) => ({ type: 'conducteur', id: c.id, nom: nomComplet(c), plaque: c.vehiculeActuel || null });
const permisDe = (c) => (c.qualifications || []).filter(estPermis);
const aPermis = (c, p) => (c.qualifications || []).some((q) => q.type === `permis_${p}`);
const minuscule = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
/** « du » ou « de » devant un prénom : « Documents de Sara », « Documents d’Inès ». */
const de = (prenom) => (/^[aeiouyh]/i.test(simplifier(prenom)) ? `d’${prenom}` : `de ${prenom}`);

/** Qualification qui expire le plus tôt : { q, jours }. */
function prochaine(c) {
  const l = (c.qualifications || []).filter((q) => q.dateExpiration).map((q) => ({ q, jours: joursEntre(new Date(), dateDe(q.dateExpiration)) })).sort((a, b) => a.jours - b.jours);
  return l[0] || null;
}
const NOM_LISTE = { visite_medicale: 'Visite', fco: 'FCO', carte_conducteur: 'Carte', adr: 'ADR', caces: 'CACES' };

/** Vue d'un conducteur dans une liste : état court [couleur, texte] et rang. */
function etatListe(c, amendes, { court = false } = {}) {
  if (c.actif === false) return { rang: 9, droite: ['mut', 'Désactivé'] };
  const conge = c.disponibilite === 'conge';
  const p = prochaine(c);
  const nom = p ? NOM_LISTE[p.q.type] || 'Permis' : '';
  if (p && p.jours < 0) return { rang: 0, surveiller: true, droite: ['red', `${nom} expiré${/^(Visite|FCO|Carte)$/.test(nom) ? 'e' : ''}`] };
  if (amendes.has(c.id)) return { rang: 0.5, surveiller: Boolean(p && p.jours <= 100), droite: ['red', 'Amende'] };
  if (p && p.jours <= 30) return { rang: 0, surveiller: true, droite: ['amb', court ? `${nom} ${nombre(p.jours)}\u00a0j` : `${nom} ${dateCourte(p.q.dateExpiration, { annee: false })}`] };
  if (conge) return { rang: 5, surveiller: Boolean(p && p.jours <= 100), droite: [court ? 'amb' : 'mut', 'En congé'] };
  if (!c.vehiculeActuel) return { rang: 4, surveiller: Boolean(p && p.jours <= 100), droite: ['mut', 'Sans véhicule'] };
  if (p && p.jours <= 100) return { rang: 1, surveiller: true, droite: ['amb', `${nom} ${court ? MOIS[dateDe(p.q.dateExpiration).getMonth()] : moisCourt(dateDe(p.q.dateExpiration))}`] };
  return { rang: 1, droite: ['grn', 'À jour'] };
}
const trouver = (l, q) => {
  const s = simplifier(q).trim();
  if (!s) return l;
  const c = s.replace(/[\s.-]/g, '');
  const chiffres = c.replace(/\D/g, '');
  return l.filter((u) => {
    const v = u.vehiculeActuel;
    return simplifier(`${u.prenom} ${u.nom} ${u.email} ${v ? `${v.marque} ${v.modele}` : ''} ${permisDe(u).map((x) => `permis ${x.type.slice(7)}`).join(' ')}`).includes(s)
      || (v && c && simplifier(v.plaque).replace(/[\s-]/g, '').includes(c)) || (chiffres.length > 1 && chiffres === c && telAffiche(u.telephone).replace(/\D/g, '').includes(chiffres));
  });
};
/** Conducteurs ayant une amende encore à désigner. */
const aDesigner = (d) => new Set((d?.amendes || []).filter((a) => a.statut === 'a_designer').map((a) => a.conducteur?.id || a.conducteurPropose?.id).filter(Boolean));

async function lireListe() {
  const [equipe, amendes, abo] = await Promise.all([donnees.equipe(), donnees.amendes().catch(() => null), donnees.abonnement().catch(() => null)]);
  const tous = equipe.filter((u) => u.role === 'conducteur');
  return { actifs: tous.filter((u) => u.actif !== false), inactifs: tous.filter((u) => u.actif === false), amendes: aDesigner(amendes), lecture: Boolean(abo?.lectureSeule) };
}
const trier = (l, amendes) => l.map((c, i) => [c, etatListe(c, amendes).rang, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([c]) => c);

/** Tout ce que montre une fiche. */
async function lireFiche(id) {
  const [equipe, amendes, abo, docs, aff, act, sin, ech] = await Promise.all([donnees.equipe(), donnees.amendes().catch(() => null), donnees.abonnement().catch(() => null), listDocuments('conducteur', id), historyAffectations({ conducteur_id: id }), getActiviteConducteur(id), getSinistresAmendesConducteur(id), getEcheancesCible('conducteur', id).catch(() => ({ echeances: [] }))]);
  const c = equipe.find((u) => u.id === id);
  if (!c) throw new Error('introuvable');
  return { c, documents: docs.documents || [], affectations: aff.affectations || [], act, sin, amende: aDesigner(amendes).has(id), echeances: (ech.echeances || []).filter((e) => e.statut !== 'fait'), lecture: Boolean(abo?.lectureSeule || c.actif === false) };
}

// ------------------------------------------------------------------ Textes partagés par les deux formats

/** « Visite médicale du permis C dans 18 jours », « En congé », « À jour ». */
function etatFiche(f) {
  const { c } = f;
  if (c.actif === false) return ['mut', 'Désactivé'];
  if (c.disponibilite === 'conge') return ['amb', 'En congé'];
  const p = prochaine(c);
  if (p && p.jours <= 30) return [p.jours < 0 ? 'red' : 'amb', phraseQualification(p, c)];
  if (f.amende) return ['red', 'Amende à désigner'];
  return c.vehiculeActuel ? ['grn', 'À jour'] : ['mut', 'Sans véhicule'];
}
const phraseQualification = ({ q, jours }, c) => `${nomQualification(q.type, c, 'phrase')} ${minuscule(delaiEcheance({ mode: 'date', jours }))}`;
const quandLong = (v) => { const d = dateDe(v); const j = joursEntre(d, new Date()); return `${j === 0 ? 'Aujourd’hui' : j === 1 ? 'Hier' : dateCourte(d)} ${heure(d, true)}`; };
const dernierReleve = (f) => f.act.evenements.find((e) => e.type === 'kilometrage');
const ANO = { envoyee: ['red', 'À traiter'], prise_en_charge: ['blu', 'Prise en charge'], reglee: ['grn', 'Réglée'] };
const FAC = { en_lecture: ['mut', 'Lecture en cours'], a_verifier: ['amb', 'À vérifier'], illisible: ['red', 'Illisible'], validee: ['grn', 'Validée'], refusee: ['red', 'Refusée'] };
const AME = { a_designer: ['k-r', 'À désigner'], designee: ['k-g', 'Désignée'], payee: ['k-g', 'Payée'], contestee: ['k-b', 'Contestée'], classee: ['k-n', 'Classée'] };
const SIN = { declare: ['k-a', 'Déclaré'], chez_assureur: ['k-b', 'Chez l’assureur'], clos: ['k-g', 'Clos'] };
const RESP = { a_determiner: 'responsabilité à déterminer', non_responsable: 'non responsable', partagee: 'responsabilité partagée', responsable: 'responsable' };
const enseigne = (x) => x?.split(',')[0] || null;
const ecart = (x) => { const e = x.ecart ?? (x.valeurPrecedente === null || x.valeurPrecedente === undefined ? null : (x.valeurEffective ?? x.valeur) - x.valeurPrecedente); return e === null ? '' : `${e >= 0 ? '+' : '−'}${km(Math.abs(e))}`; };

/** Une saisie du conducteur : textes, état, tuile et action. */
function saisie({ type, date, donnees: x }, ctx) {
  const quand = quandLong(date);
  const vehicule = x.vehicule ? nomVehicule(x.vehicule) : null;
  if (type === 'plein') {
    return { titre: `Plein · ${virgule(x.litres, 2)}\u00a0L · ${euros(x.montantCentimes, true)}`, court: `Plein · ${euros(x.montantCentimes, true)}`, sous: [quand, x.station].filter(Boolean).join(' · '), quand, tuile: ['a-log', 'ico-plein'],
      etat: x.factureStatut === 'a_verifier' ? ['amb', 'Facture à vérifier', 'À vérifier'] : null, action: x.factureId ? () => ctx.aller('couts', { vue: 'factures', factureId: x.factureId }) : null };
  }
  if (type === 'facture') {
    const t = [enseigne(x.fournisseur), x.montantCentimes !== null ? euros(x.montantCentimes, true) : null].filter(Boolean);
    return { titre: ['Facture', ...t].join(' · '), court: t.join(' · ') || 'Facture', sous: quand, quand, tuile: ['a-fac', 'app-factures'], etat: FAC[x.statut] || null, action: () => ctx.aller('couts', { vue: 'factures', factureId: x.id }) };
  }
  if (type === 'anomalie') {
    return { titre: `Anomalie · ${minuscule(x.description)}`, court: x.description, sous: [quand, x.nbPhotos ? pluriel(x.nbPhotos, 'photo') : null].filter(Boolean).join(' · '), quand, tuile: ['a-sin', 'app-sinistres'], etat: ANO[x.statut] || null, action: () => ouvrirAnomalie(x.id, ctx) };
  }
  const verif = x.statut === 'a_verifier';
  const valeur = km(verif ? x.valeur : x.valeurEffective ?? x.valeur);
  return { titre: `Kilométrage · ${valeur}`, court: valeur, sous: [quand, vehicule].filter(Boolean).join(' · '), quand, tuile: ['a-veh', 'ico-kilometrage'], etat: verif ? ['amb', 'À vérifier'] : ecart(x) ? ['mut', ecart(x)] : null, action: x.vehicule?.id ? () => ctx.aller('vehicules', { id: x.vehicule.id, onglet: 'activite' }) : null };
}
/** Amendes et sinistres réunis, du plus récent au plus ancien. */
const dossiers = (f, ctx) => [
  ...f.sin.sinistres.map((s) => ({ date: s.dateSinistre, titre: s.titre, sous: [dateCourte(s.dateSinistre), s.vehicule ? (typeof s.vehicule === 'string' ? s.vehicule : nomVehicule(s.vehicule)) : null], montant: s.franchiseCentimes ?? null, etat: SIN[s.statut], action: () => ctx.aller('sinistres', { sinistreId: s.id }) })),
  ...f.sin.amendes.map((a) => ({ date: a.dateInfraction, titre: a.infraction, sous: [dateCourte(a.dateInfraction), a.points ? pluriel(a.points, 'point') : a.vehicule], montant: a.montantForfaitaireCentimes, etat: AME[a.statut], action: () => ctx.aller('sinistres', { amendeId: a.id }) })),
].sort((a, b) => String(b.date).localeCompare(String(a.date)));
const montantRond = (c) => (c % 100 ? montantLong(c) : euros(c, false));

const lienContact = (c, classes, taille) => [['appeler', 'Appeler', c.telephone ? `tel:${String(c.telephone).replace(/\s/g, '')}` : null], ['message', 'Message', c.telephone ? `sms:${String(c.telephone).replace(/\s/g, '')}` : null], ['e-mail', 'E-mail', c.email ? `mailto:${c.email}` : null]]
  .map(([i, texte, href]) => (href ? h(`a ${classes}`, { href }, taille > 16 ? h('span blu fx', ico(i, taille, 2)) : ico(i, taille, 2), texte) : h(`button ${classes}`, { disabled: true, title: 'Aucun numéro enregistré' }, taille > 16 ? h('span blu fx', ico(i, taille, 2)) : ico(i, taille, 2), texte)));

// ------------------------------------------------------------------ Ordinateur

const ONGLETS = [['apercu', 'Aperçu'], ['permis', 'Permis'], ['documents', 'Documents'], ['vehicules', 'Véhicules'], ['amendes', 'Amendes et sinistres'], ['activite', 'Activité']];
const VIDE_FICHE = 'La fiche d’un conducteur apparaîtra ici : véhicule, permis, activité.';

export function renderConducteursDesktop(win, ctx) {
  const { signal } = ctx;
  let but = ctx.options;
  let filtre = 'tous';
  let q = '';
  let onglet = ONGLETS.some(([o]) => o === but.onglet) ? but.onglet : 'apercu';
  let id = but.id || null;
  let d = null;
  let fiche = null;
  let tour = 0;

  const corps = flechesListe(h('div f1 mnh-0 fx col defile m-0-n10 p-0-10'));
  const titre = h('h2 fs-18 fw-700 ls-n0_02em', 'Conducteurs');
  const bAjouter = h('button go', { onClick: () => nouveau() }, 'Ajouter');
  const champQ = recherche('Nom, plaque, téléphone', (v) => { q = v; peindreListe(); }, { label: 'Rechercher un conducteur', classes: 'm-12-6-10 p-0-12 gap-8 c-5A5C63 fn' });
  const cote = h('div contenu');
  const droite = h('div contenu');
  win.append(cote, colonneListe(titre, bAjouter, champQ, corps), droite);

  const nouveau = () => ouvrirNouveauConducteur({ apres: (nid) => { filtre = 'tous'; vider(); id = nid; } });
  const vider = () => { q = ''; champQ.input.value = ''; };
  const surveille = (c) => { const p = prochaine(c); return Boolean(p && p.jours <= 100); };
  const FILTRES = {
    tous: ['Conducteurs', () => true], actifs: ['Actifs', (c) => c.disponibilite !== 'conge'], conge: ['En congé', (c) => c.disponibilite === 'conge'], sans_vehicule: ['Sans véhicule', (c) => !c.vehiculeActuel && c.disponibilite !== 'conge'],
    permis_B: ['Permis B', (c) => aPermis(c, 'B')], permis_C: ['Permis C', (c) => aPermis(c, 'C')], permis_CE: ['Permis CE', (c) => aPermis(c, 'CE')], permis_D: ['Permis D', (c) => aPermis(c, 'D')],
    surveiller: ['Permis et visites', surveille], amende: ['Amende à désigner', (c) => d.amendes.has(c.id)],
  };
  const lignes = () => trouver(filtre === 'desactives' ? d.inactifs : trier(d.actifs.filter(FILTRES[filtre][1]), d.amendes), q);

  function peindreCote() {
    const l = (cle, label, couleur = null) => ({ id: cle, label, nombre: !d ? null : cle === 'desactives' ? d.inactifs.length : d.actifs.filter(FILTRES[cle][1]).length, point: couleur, action: () => filtrer(cle) });
    garderFocus(cote, () => remplir(cote, barreLaterale([
      { titre: 'Équipe', lignes: [l('tous', 'Tous les conducteurs'), l('actifs', 'Actifs', '#2FB457'), l('conge', 'En congé', '#F09A0A'), l('sans_vehicule', 'Sans véhicule', '#8B93A1')] },
      { titre: 'Permis', lignes: [l('permis_B', 'Permis B'), l('permis_C', 'Permis C'), l('permis_CE', 'Permis CE'), l('permis_D', 'Permis D')] },
      { titre: 'À surveiller', lignes: [l('surveiller', 'Permis et visites', '#F09A0A'), l('amende', 'Amende à désigner', '#D8152A')] },
      { titre: 'Archive', lignes: [l('desactives', 'Désactivés')] },
    ], filtre)));
  }
  function filtrer(f) {
    if (!d) return;
    filtre = f;
    const l = lignes();
    peindreCote();
    if (!l.some((c) => c.id === id)) choisir(l[0]?.id ?? null); else peindreListe();
  }
  function peindreListe() {
    if (!d) return;
    const inactifs = filtre === 'desactives';
    titre.textContent = inactifs ? 'Désactivés' : FILTRES[filtre][0];
    bAjouter.hidden = inactifs;
    bAjouter.disabled = d.lecture;
    const l = lignes();
    garderFocus(corps, () => {
      if (l.length) {
        remplir(corps, l.map((c) => {
          const e = etatListe(c, d.amendes).droite;
          return ligneListe({
            id: c.id, haut: 'h-62', actif: c.id === id, image: avatar(c, 'w-42 h-42 fs-15'), titre: nomComplet(c), sous: c.vehiculeActuel ? plaque(c.vehiculeActuel, 17) : inactifs ? c.email : c.disponibilite === 'conge' ? 'Sans véhicule' : 'Disponible',
            droite: filtre === 'conge' ? ['amb', 'En congé'] : e, onClick: () => choisir(c.id), onMenu: inactifs ? null : (ev) => menu(ev, c),
          });
        }));
      } else if (!d.actifs.length && !inactifs && !q) {
        remplir(corps, h('div f1 fx col ac jc tc p-0-26-40', app('a-con w-70 h-70 r-21', 'app-conducteurs'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucun conducteur'),
          h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l’application sur son téléphone.'),
          h('div mt-18 fx col gap-9 ac', h('button go h-42 r-21 p-0-20', { disabled: d.lecture, onClick: nouveau }, 'Ajouter un conducteur'))));
      } else {
        remplir(corps, h('div f1 fx col ac jc tc p-0-26-40', h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', q ? 'Aucun résultat' : 'Aucun conducteur'), q ? h('p c-3B3E45 lh-1_45 mxw-320', 'Essayez un autre nom, une plaque ou un numéro de téléphone.') : null));
      }
    });
    if (!id && !fiche) remplir(droite, voletVide(VIDE_FICHE));
  }

  function menu(e, c) {
    const clavier = !e.clientX && !e.clientY;
    const r = e.currentTarget.getBoundingClientRect();
    ouvrirMenuListe(e.currentTarget, [
      { label: 'Ouvrir la fiche', raccourci: '⏎', action: () => choisir(c.id) },
      { label: 'Affecter un véhicule', raccourci: '›', desactive: d.lecture, action: () => ouvrirAffecterVehicule(c) },
      { label: 'Envoyer le lien d’installation', desactive: d.lecture, action: () => envoyerLien(c) }, 'sep',
      { label: 'Modifier', raccourci: '⌘E', desactive: d.lecture, action: () => ouvrirModifierConducteur(c) },
      { label: 'Informations pour désigner', desactive: d.lecture, action: () => designer(c) },
      { label: 'Réinitialiser le mot de passe', desactive: d.lecture, action: () => reinitialiserMotDePasse(c) },
      { label: 'Désactiver…', danger: true, desactive: d.lecture, action: () => desactiverConducteur(c) },
    ], { largeur: 262, label: `Actions sur ${nomComplet(c)}`, x: clavier ? r.left + 60 : e.clientX, y: clavier ? r.bottom - 10 : e.clientY });
  }
  async function designer(c) {
    const infos = fiche?.c.id === c.id ? fiche.sin.infosDesignation : (await getSinistresAmendesConducteur(c.id).catch(() => null))?.infosDesignation;
    ouvrirDesignation(c, infos);
  }

  // ---------------------------------------------------------------- Fiche
  async function choisir(nid, garder = false) {
    if (!nid) { id = null; fiche = null; peindreListe(); return; }
    if (nid !== id && !garder) onglet = 'apercu';
    id = nid;
    peindreListe();
    await chargerFiche();
  }
  async function chargerFiche() {
    const moi = tour += 1;
    const voulu = id;
    if (!voulu) return;
    try {
      const f = await avecSquelette(lireFiche(voulu), () => { if (fiche?.c.id !== voulu && moi === tour) remplir(droite, volet(h('div p-24-28 fx col gap-14', detailOs()))); });
      if (signal.aborted || moi !== tour) return;
      fiche = f;
      peindreFiche();
      if (but.action === 'affecter' && !f.lecture) { but = {}; ouvrirAffecterVehicule(f.c); }
    } catch {
      if (!signal.aborted && moi === tour) { fiche = null; remplir(droite, volet(h('div h100 fx', erreurChargement('ce conducteur', chargerFiche)))); }
    }
  }
  const bouton = (classe, f, texte, onClick) => h(`button ${classe}`, { disabled: f.lecture, onClick }, texte);
  function peindreFiche() {
    const f = fiche;
    const { c } = f;
    const cle = `${c.id}-${onglet}`;
    const defilement = droite.firstChild?.scrollTop ?? 0;
    const meme = droite.dataset.fiche === cle;
    droite.dataset.fiche = cle;
    const etat = etatFiche(f);
    const boutons = c.actif === false
      ? h('button go', { disabled: d?.lecture, onClick: (e) => reactiverConducteur(e.currentTarget, c, { apres: (x) => { filtre = 'tous'; vider(); id = x; } }) }, 'Réactiver')
      : [h('span cap', bouton('', f, 'Modifier', () => ouvrirModifierConducteur(c))), bouton('go', f, c.vehiculeActuel ? 'Changer de véhicule' : 'Affecter un véhicule', () => ouvrirAffecterVehicule(c))];
    garderFocus(droite, () => remplir(droite, volet(
      h('div rel h-236 bg-v11 fn', h('div abs rt-16 y-14 fx gap-10', boutons),
        h('div abs x-28 bt-24 fx gap-22 ac', grandAvatar(c, 'w-128 h-128 fs-44 fw-600'), h('div', h(`span ${etat[0]} fw-650`, etat[1]), h('h1 fs-32 lh-1_1 fw-700 ls-n0_03em m-3-0-5', nomComplet(c)),
          h('div fs-17 fw-600 ls-0_01em', telAffiche(c.telephone) || 'Aucun téléphone'), h('div fx gap-8 mt-12', lienContact(c, 'cap p-0-16 gap-8 fw-600', 16))))),
      h(`div p-16-28-24 fx col ${onglet === 'apercu' && c.vehiculeActuel ? 'gap-14' : 'gap-13'}`, h('div', segment(ONGLETS, onglet, (o) => { onglet = o; peindreFiche(); }, { label: 'Fiche du conducteur' })), VUES[onglet](f)))));
    if (meme && droite.firstChild) droite.firstChild.scrollTop = defilement;
  }

  const petite = (...e) => h('div fx ac gap-9 h-38 mw0', ...e);
  const ouvrirDoc = (f, x) => ouvrirDocument(x, cibleDoc(f.c), { suppression: !f.lecture });
  const VUES = {
    apercu(f) {
      const { c } = f;
      const v = c.vehiculeActuel;
      const quals = resumeQualifications(c);
      const carteQ = carte('Permis et qualifications', null, quals.length ? quals.map((x) => petite(point(COULEUR[tonQualification(x)]), h('span mw0 nw ovh ell', nomQualification(x.type, c, 'court')), h(`b ${tonQualification(x) === 'grn' ? '' : tonQualification(x)} mla fw-600 nw`, dateQualification(x)))) : [vide('Aucun permis enregistré.')]);
      const coordonnees = carte('Coordonnées', null, [
        petite(h('span mut', 'Mobile'), h('b mla fw-600 nw', c.telephone ? h('span fx ac gap-8', /^(\+33|0)/.test(c.telephone) ? ico('drapeau-france', 20, null, 'r-3 db') : null, telAffiche(c.telephone)) : '—')),
        petite(h('span mut', 'E-mail'), h('b mla fw-600 nw ovh ell', { title: c.email }, c.email)),
        petite(h('span mut', 'Actif depuis'), h('b mla fw-600 nw', String(c.creeLe).slice(0, 4))),
        petite(h('span mut', 'Application'), h(`b ${f.act.pwaInstallee ? 'grn' : 'mut'} mla fw-600 nw`, f.act.pwaInstallee ? 'Installée' : 'Non installée')),
        c.doitChangerMdp ? petite(h('span mut', 'Mot de passe'), h('b amb mla fw-600 nw', 'Temporaire')) : null,
      ].filter(Boolean));
      if (v) {
        const r = dernierReleve(f);
        const j = r ? joursEntre(dateDe(r.date), new Date()) : null;
        return [h('div gd gc-1_55fr-1fr gap-12',
          h('button rel h-154 r-18 ovh bg-scene sh-v9 p-16-18 fx col tl', { onClick: () => ctx.aller('vehicules', { id: v.id }) }, dessinVehicule(v, 'abs rt-10 bt-8 w-246'), h('b fs-18 fw-700 ls-n0_02em mb-8', nomVehicule(v)), plaque(v, 27), h('span mta c-3B3E45', `Depuis ${moisCourt(dateDe(v.depuis))} ${dateDe(v.depuis).getFullYear()}`)),
          h('div r-18 bg-noir c-fff p-16-18 fx col', h('span c-C5C8CF', 'Kilomètres ce mois'), ico('compteur-petit', null, null, 'w-104 fn m-4-auto-0'), h('span mta fx jb abl', h('span grand fs-25', nombre(f.act.ceMois.km)), h('span fs-12 c-C5C8CF', r ? `${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `le ${dateCourte(r.date)}`}${j < 2 ? ` à ${heure(r.date, true)}` : ''}` : 'aucun relevé')))),
        h('div gd gc-1fr-1fr gap-12', carteQ, coordonnees)];
      }
      const permis = permisDe(c).filter((x) => tonQualification(x) !== 'red').sort((a, b) => String(a.dateExpiration || '9').localeCompare(String(b.dateExpiration || '9')));
      const doc = [...f.documents].sort((a, b) => String(b.creeLe).localeCompare(String(a.creeLe)))[0];
      const der = f.affectations[0];
      return [
        h('div gd gc-m3 gap-12', kpi('Véhicule', 'Aucun', c.actif === false ? 'compte désactivé' : c.disponibilite === 'conge' ? 'affecter à son retour' : 'disponible'),
          kpi('Permis', trierQualifications(permis).map((x) => x.type.slice(7)).join(', ') || 'Aucun', permis[0]?.dateExpiration ? `valide jusqu’en ${String(permis[0].dateExpiration).slice(0, 4)}` : null),
          kpi('Documents', nombre(f.documents.length), doc ? `dernier ajout le ${dateCourte(doc.creeLe)}` : 'aucun document')),
        h('div gd gc-m2 gap-12', carteQ, carte('Dernière affectation', null, der ? [petite(h('span mw0 nw ovh ell', nomVehicule(der)), h('b mla fw-600 nw', der.fin ? `jusqu’au ${dateCourte(der.fin)}` : 'en cours'))] : [vide('Aucune affectation enregistrée.')])),
        coordonnees,
      ];
    },
    permis(f) {
      const { c } = f;
      const l = trierQualifications(c.qualifications);
      const ligne = (x) => {
        const t = tonQualification(x);
        const j = x.dateExpiration ? joursEntre(new Date(), dateDe(x.dateExpiration)) : null;
        const proche = j !== null && Math.abs(j) <= 60;
        return rangee('mnh-48', { gauche: point(COULEUR[t]), titre: nomQualification(x.type, c), sous: proche ? delaiEcheance({ mode: 'date', jours: j }) : null, droite: h(`span ${t === 'grn' ? '' : t}`, proche ? dateCourte(x.dateExpiration, { annee: true }) : dateQualification(x)), onClick: f.lecture ? null : () => ouvrirQualification(c, x) });
      };
      const autres = l.filter((x) => !estPermis(x));
      const p = prochaine(c);
      const e = p && p.jours <= 60 ? f.echeances.find((x) => x.qualificationId === p.q.id) || f.echeances.find((x) => x.dateEcheance === p.q.dateExpiration) : null;
      const rappel = e?.dernierRappel || null;
      return [
        h('div gd gc-m2 gap-12', carte('Permis', null, l.some(estPermis) ? l.filter(estPermis).map(ligne) : [vide('Aucun permis enregistré.')]),
          carte('Qualifications', bouton('lk', f, 'Ajouter', () => ouvrirQualification(c)), autres.length ? autres.map(ligne) : [vide('Aucune qualification.')])),
        e ? carte(phraseQualification(p, c), null, [h('div fx ac gap-14 pb-10', h('p c-3B3E45 lh-1_45 f1', e.rdv ? `Rendez-vous le ${dateLongue(e.rdv.le, { annee: false })} à ${heure(e.rdv.le)}.` : `${p.jours < 0 ? 'À faire au plus vite' : `À faire avant le ${dateLongue(p.q.dateExpiration, { annee: false })}`}.${rappel ? ` ${c.prenom} a reçu un rappel le ${dateCourte(rappel).replace(/\.$/, '')}.` : ''}`),
          bouton('go', f, e.rdv ? 'Voir l’échéance' : 'Prendre rendez-vous', () => ctx.aller('echeances', e.rdv ? { id: e.id } : { id: e.id, action: 'rdv' })))]) : null,
      ];
    },
    documents: (f) => carte(`Documents ${de(f.c.prenom)}`, bouton('go', f, 'Ajouter un document', () => ouvrirAjoutDocument(cibleDoc(f.c))), f.documents.length ? f.documents.map((x) => rangee('mnh-56', { gauche: badgeFichier(x.mime), titre: x.nomAffiche, sous: x.dateExpiration ? `Valable jusqu’en ${moisCourt(dateDe(x.dateExpiration))} ${dateDe(x.dateExpiration).getFullYear()}` : `Ajouté le ${dateCourte(x.creeLe, { annee: true })}`, droite: h('button lk', { onClick: () => ouvrirDoc(f, x) }, 'Ouvrir') })) : [vide('Aucun document joint à ce conducteur.')]),
    vehicules: (f) => carte('Véhicules conduits', bouton('go', f, 'Affecter un véhicule', () => ouvrirAffecterVehicule(f.c)), f.affectations.length ? lignesVehicules(f.affectations, 'mnh-66', { onClick: (a) => ctx.aller('vehicules', { id: a.vehiculeId }) }) : [vide('Aucune affectation enregistrée.')]),
    amendes(f) {
      const { stats: s, sinistres, infosDesignation: i } = f.sin;
      const l = dossiers(f, ctx);
      const enCours = sinistres.filter((x) => x.statut !== 'clos').length;
      const info = (valeur, libelle) => rangee('mnh-50', { titre: valeur || 'Non renseigné', sous: libelle, onClick: f.lecture ? null : () => ouvrirDesignation(f.c, i) });
      const jma = (v) => (v ? v.split('-').reverse().join('/') : null);
      return [
        h('div gd gc-m3 gap-12', kpi('Amendes cette année', s.amendesAnneeNb ? `${nombre(s.amendesAnneeNb)} · ${montantRond(s.amendesAnneeMontantCentimes)}` : '0', s.amendesADesignerNb ? `${nombre(s.amendesADesignerNb)} à désigner` : s.amendesAnneeNb ? 'désignées à son nom' : 'aucune amende'),
          kpi('Points retirés', nombre(s.pointsRetiresEstimation), 'estimation d’après les avis'), kpi('Sinistres', nombre(s.sinistresNb), sinistres.length === 1 ? RESP[sinistres[0].responsabilite] || null : sinistres.length ? `${nombre(enCours)} en cours` : 'aucun sinistre')),
        h('div gd gc-1_25fr-1fr gap-12', carte(`Dossiers ${de(f.c.prenom)}`, null, l.length ? l.map((x) => rangee('mnh-50', { titre: x.titre, sous: x.sous.filter(Boolean).join(' · '), droite: [x.montant !== null ? h('span fw-650', montantRond(x.montant)) : null, x.etat ? h(`span pil ${x.etat[0]}`, x.etat[1]) : null], onClick: x.action })) : [vide('Aucune amende ni sinistre.')]),
          carte(`Pour désigner ${f.c.prenom}`, null, [info([jma(i?.dateNaissance), i?.lieuNaissance].filter(Boolean).join(' · '), 'Date et lieu de naissance'), info(i?.adressePostale, 'Adresse'), info(i?.permisNumero, i?.permisDelivreLe ? `Permis délivré le ${jma(i.permisDelivreLe)}` : 'N° de permis')])),
        h('div mut fs-12_5', 'Le solde de points officiel se consulte sur le site de l’ANTAI ; Prime Fleet n’en donne qu’une estimation.'),
      ];
    },
    activite(f) {
      const { ceMois: m, regularite: r, evenements } = f.act;
      return [
        h('div gd gc-m3 gap-12', kpi('Régularité', `${nombre(r.joursSur7)} ${r.joursSur7 > 1 ? 'jours' : 'jour'} sur 7`, r.joursSur7 >= 5 ? 'kilométrage saisi chaque soir' : 'avec un kilométrage saisi'), kpi('Ce mois', pluriel(m.nbReleves, 'relevé'), `${km(m.km)} · ${pluriel(m.nbPleins, 'plein')}`),
          kpi('Envois', pluriel(m.nbFactures, 'facture'), m.anomaliesEnCours ? `${pluriel(m.anomaliesEnCours, 'anomalie')} en cours` : 'aucune anomalie en cours')),
        carte(`Ce que ${f.c.prenom} a envoyé`, null, evenements.length ? evenements.slice(0, 60).map((e) => { const x = saisie(e, ctx); return rangee('mnh-46', { titre: x.titre, sous: x.sous, droite: x.etat ? h(`span ${x.etat[0]}`, x.etat[1]) : [], onClick: x.action }); }) : [vide(`${f.c.prenom} n’a encore rien envoyé.`)]),
      ];
    },
  };

  async function charger() {
    try {
      const x = await avecSquelette(lireListe(), () => { if (!d) { peindreCote(); remplir(corps, h('div', { 'aria-busy': 'true' }, Array.from({ length: 7 }, () => ligneOs()))); remplir(droite, volet(detailOs())); } });
      if (signal.aborted) return;
      d = x;
      if (id && !d.actifs.some((c) => c.id === id)) { if (d.inactifs.some((c) => c.id === id) && (filtre === 'desactives' || but.id === id)) filtre = 'desactives'; else id = null; }
      if (id && filtre === 'desactives' && !d.inactifs.some((c) => c.id === id)) filtre = 'tous';
      if (!id) { fiche = null; id = lignes()[0]?.id ?? null; }
      peindreCote();
      peindreListe();
      if (id) chargerFiche();
      if (but.nouveau) { but = {}; nouveau(); }
    } catch {
      if (!signal.aborted && !d) {
        peindreCote();
        remplir(corps, erreurChargement('les conducteurs', charger));
        remplir(droite, voletVide('La fiche choisie apparaîtra ici.', ''));
      }
    }
  }
  charger();
  suivre(['conducteurs', 'vehicules', 'echeances', 'sinistres', 'activite', 'couts', 'abonnement'], charger, signal);
  return {
    ouvrir(o) {
      but = o;
      if (o.nouveau) { but = {}; nouveau(); return; }
      if (!o.id) return;
      vider();
      if (o.onglet) onglet = o.onglet;
      if (!d) { id = o.id; return; }
      filtre = d.inactifs.some((c) => c.id === o.id) ? 'desactives' : 'tous';
      peindreCote();
      choisir(o.id, Boolean(o.onglet));
    },
  };
}

/** Résumé de l'aperçu : la visite médicale tient lieu de ligne pour le permis lourd qu'elle renouvelle. */
function resumeQualifications(c) {
  const l = trierQualifications(c.qualifications);
  return l.some((x) => x.type === 'visite_medicale') ? l.filter((x) => x.type === 'permis_B' || !estPermis(x) || tonQualification(x) !== 'grn') : l;
}

// ------------------------------------------------------------------ Téléphone

export function renderConducteursMobile(page, ctx) {
  if (ctx.options.id) { pageFiche(page, ctx, ctx.options.id, ctx.options.onglet || 'apercu', ctx.options.action); return; }
  pageListe(page, ctx);
}

/** Liste (081, 082) : filtres, actions par appui long (283), choix du permis (083). */
function pageListe(page, ctx) {
  let filtre = 'tous';
  let permis = null;
  let q = '';
  let d = null;
  const haut = h('div');
  const filtres = h('div fn vide-cache');
  const corps = h('div fx col gap-14');
  const champQ = h('label cap h-46 r-23 p-0-16 gap-10 c-5A5C63 fn', ico('loupe', 17, 2), h('input b0 bgn on0 w100 fs-16', { type: 'search', 'aria-label': 'Rechercher', placeholder: 'Nom, plaque, téléphone', autocomplete: 'off', onInput: (e) => { q = e.target.value; peindre(); } }));
  const nouveau = () => ouvrirNouveauConducteur();
  const plus = () => { const b = boutonRond('plus', 'Ajouter un conducteur', nouveau, { taille: 20, trait: 2.5, noir: true }); b.disabled = Boolean(d?.lecture); return b; };
  const nb = (p) => d.actifs.filter((c) => aPermis(c, p)).length;
  const actions = (c) => ouvrirActions(nomComplet(c), [
    { icone: 'crayon', label: 'Modifier', desactive: d.lecture, action: () => ouvrirModifierConducteur(c) }, { icone: 'affecter', label: 'Affecter un véhicule', desactive: d.lecture, action: () => ouvrirAffecterVehicule(c) },
    { icone: 'cadenas', label: 'Réinitialiser le mot de passe', desactive: d.lecture, action: () => reinitialiserMotDePasse(c) }, { icone: 'desactiver', label: 'Désactiver', danger: true, desactive: d.lecture, action: () => desactiverConducteur(c) },
  ]);
  const GARDE = { tous: () => true, actifs: (c) => c.disponibilite !== 'conge', conge: (c) => c.disponibilite === 'conge', sans: (c) => !c.vehiculeActuel && c.disponibilite !== 'conge', permis: (c) => !permis || aPermis(c, permis) };
  function peindre() {
    const rien = !d.actifs.length && !d.inactifs.length;
    page.classList.toggle('pf-gap-12', !rien);
    const inactifs = filtre === 'desactives';
    remplir(haut, titrePage('Conducteurs', d.actifs.length ? pluriel(d.actifs.length, 'conducteur') : 'Aucun conducteur', plus()));
    champQ.hidden = rien;
    const n = (f) => d.actifs.filter(GARDE[f]).length;
    const defile = filtres.firstChild?.scrollLeft ?? 0;
    remplir(filtres, rien ? null : capsules([['tous', `Tous ${n('tous')}`], ['actifs', `Actifs ${n('actifs')}`], ['conge', `En congé ${n('conge')}`], ['sans', `Sans véhicule ${n('sans')}`], ['permis', permis ? `Permis ${permis}` : 'Permis'], ['desactives', `Désactivés ${d.inactifs.length}`]], filtre, (f) => {
      if (f === 'permis') { ouvrirChoixBas('Filtrer par permis', [[null, 'Tous les permis'], ...['B', 'C', 'CE', 'D'].map((p) => [p, `Permis ${p}`, nb(p)])], permis, (p) => { permis = p; filtre = p ? 'permis' : 'tous'; peindre(); }); return; }
      filtre = f; permis = null; peindre();
    }));
    if (filtres.firstChild) filtres.firstChild.scrollLeft = defile;
    if (!d.actifs.length && !inactifs) {
      remplir(corps, h('div wd r-26 p-4-18 bg-w95 fn', h('div fx col ac jc tc p-40-10-30', app('a-con w-70 h-70 r-21', 'app-conducteurs'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucun conducteur'), h('p c-3B3E45 lh-1_45 mxw-320', 'Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l’application.')),
        h(`button go ${GROS} mb-16`, { disabled: d.lecture, onClick: nouveau }, 'Ajouter un conducteur')));
      return;
    }
    const l = trouver(inactifs ? d.inactifs : trier(d.actifs.filter(GARDE[filtre]), d.amendes), q);
    remplir(corps, l.length ? cartePage('p-2-14', l.map((c) => {
      const e = etatListe(c, d.amendes, { court: true }).droite;
      const n2 = lignePage({ gauche: avatar(c, 'w-44 h-44 fs-15'), titre: nomComplet(c), sous: c.vehiculeActuel ? plaque(c.vehiculeActuel, 17) : inactifs ? c.email : c.disponibilite === 'conge' ? 'Sans véhicule' : 'Disponible', droite: h(`b ${e[0]} fw-650 fs-13 nw`, e[1]), onClick: () => ctx.aller('conducteurs', { id: c.id }) });
      return inactifs ? n2 : appuiLong(n2, () => actions(c));
    })) : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', q ? 'Aucun résultat' : 'Aucun conducteur')));
  }
  async function charger() {
    try {
      const x = await avecSquelette(lireListe(), () => { if (!d) remplir(corps, carteOs(7)); });
      if (ctx.signal.aborted) return;
      d = x;
      peindre();
      if (ctx.options.nouveau) { ctx.options.nouveau = false; nouveau(); }
    } catch {
      if (!ctx.signal.aborted && !d) remplir(corps, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('les conducteurs', charger, '')));
    }
  }
  remplir(haut, titrePage('Conducteurs', '\u00a0', plus()));
  page.append(haut, champQ, filtres, corps);
  charger();
  suivre(['conducteurs', 'vehicules', 'echeances', 'sinistres', 'abonnement'], charger, ctx.signal);
}

/** Fiche (027) et activité (088). */
function pageFiche(page, ctx, id, depart, action = null) {
  let vue = depart === 'activite' ? 'activite' : 'apercu';
  let f = null;
  const documents = () => ctx.pousser((p, c) => pageDocuments(p, c, cibleDoc(f.c), async () => (await listDocuments('conducteur', id)).documents || [], { lecture: f.lecture }));
  const allerVue = (v) => { if (v === 'documents') { documents(); peindre(); return; } vue = v; peindre(); window.scrollTo(0, 0); };
  const modifier = () => ouvrirModifierConducteur(f.c, { apres: (quoi) => { if (quoi === 'desactive') ctx.retour(); } });
  const info = (libelle, valeur, onClick = null, classes = '') => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 mnh-46 ${classes}`, { onClick }, h('span f1 mw0', libelle), h('b fw-600 tr mw0 ovh ell', valeur), onClick ? chevron() : null);
  const bloc = (lignes) => h('div wd r-26 bg-fff p-4-18 fn', lignes.filter(Boolean).map((x, i) => [i ? hr() : null, x]));
  const sinistres = () => ctx.aller('sinistres', { conducteurId: id });
  const RANG = { red: 0, amb: 1, grn: 2 };

  const VUES = {
    apercu() {
      const { c } = f;
      const v = c.vehiculeActuel;
      const actif = c.actif !== false;
      const s = f.sin.stats;
      const quals = trierQualifications(c.qualifications).map((x) => [x, RANG[tonQualification(x)]]).sort((a, b) => a[1] - b[1]).map(([x]) => x);
      const visite = quals.some((x) => x.type === 'visite_medicale');
      return [
        h('div fx jb fn', boutonRond('chevron-gauche', 'Retour', ctx.retour), h('span cap h-44 r-22', actif ? h('button h-44 p-0-17', { disabled: f.lecture, onClick: modifier }, 'Modifier') : h('button h-44 p-0-17', { onClick: (e) => reactiverConducteur(e.currentTarget, c) }, 'Réactiver'))),
        h('div fx col ac mt-n40 fn aucun-clic', grandAvatar(c, 'w-100 h-100 fs-35 fw-600'), h('h1 fs-28 fw-700 ls-n0_03em mt-10 tc', nomComplet(c)), h('b fs-17 fw-600 c-10233F', telAffiche(c.telephone) || 'Aucun téléphone')),
        h('div gd gc-x3 gap-10 fn', lienContact(c, 'wd r-22 h-74 ac jc gap-5 p-0 fs-13_5 fw-600 bg-fff', 22)),
        v ? h('button rel h-146 r-26 bg-scene ovh p-16-18 sh-v9 tl fn w100 fx col', { onClick: () => ctx.aller('vehicules', { id: v.id }) }, dessinVehicule(v, 'abs rt-8 bt-6 w-184'), h('b fs-18 fw-700 ls-n0_02em db mb-8', nomVehicule(v)), plaque(v, 28))
          : h('div wd r-26 bg-fff p-16-18 fn', h('div fx ac gap-12', h('span f1 mw0', h('b fw-650 db', actif ? 'Aucun véhicule' : 'Compte désactivé'), actif ? h('span mut fs-13', c.disponibilite === 'conge' ? 'En congé' : 'Disponible') : null), actif ? h('button go h-44 r-22', { disabled: f.lecture, onClick: () => ouvrirAffecterVehicule(c) }, 'Affecter') : null)),
        quals.length ? h('div wd r-26 bg-fff p-4-18 fn', quals.filter((x) => !(visite && /^permis_(C|CE|D)$/.test(x.type) && tonQualification(x) === 'grn')).map((x, i) => {
          const t = tonQualification(x);
          return [i ? hr() : null, h(`${f.lecture ? 'div' : 'button w100 tl'} fx ac gap-10 h-45`, { onClick: f.lecture ? null : () => ouvrirQualification(c, x) }, point(COULEUR[t]), nomQualification(x.type, c, 'court'), h(`b ${t === 'grn' ? '' : t} mla fw-600`, dateQualification(x)))];
        })) : null,
        bloc([info('Activité', pluriel(f.act.ceMois.nbReleves, 'relevé'), () => allerVue('activite')), info('Documents', nombre(f.documents.length), documents),
          info('Amendes cette année', s.amendesAnneeNb ? `${nombre(s.amendesAnneeNb)} · ${montantRond(s.amendesAnneeMontantCentimes)}` : '0', sinistres), info('Points retirés', nombre(s.pointsRetiresEstimation)), info('Sinistres', nombre(s.sinistresNb), sinistres)]),
        bloc([info('E-mail', c.email), info('Actif depuis', String(c.creeLe).slice(0, 4)), info('Application', f.act.pwaInstallee ? h('span grn', 'Installée') : 'Non installée'), c.doitChangerMdp ? info('Mot de passe', h('span amb', 'Temporaire')) : null]),
        actif && !f.lecture ? bloc([v ? info('Changer de véhicule', '', () => ouvrirAffecterVehicule(c)) : null, info('Ajouter une qualification', '', () => ouvrirQualification(c)), info('Informations pour désigner', '', () => ouvrirDesignation(c, f.sin.infosDesignation)), info('Envoyer le lien d’installation', '', () => envoyerLien(c)), info('Réinitialiser le mot de passe', '', () => reinitialiserMotDePasse(c)),
          h('button red fw-600 mnh-46 w100 tl', { onClick: () => desactiverConducteur(c, { apres: ctx.retour }) }, 'Désactiver')]) : null,
      ];
    },
    activite() {
      const { c, act } = f;
      const chiffre = (l, x) => h('div wd bg-w95 fn p-14-16 r-22', h('div mut fs-13', l), h('span grand fs-25 mt-7', x));
      return [
        tetePage(nomComplet(c), null, () => { if (depart === 'activite') ctx.retour(); else allerVue('apercu'); }, c.actif !== false ? h('button cap h-44 r-22 p-0-17 fw-600', { disabled: f.lecture, onClick: modifier }, 'Modifier') : null),
        h('div fn', choix([['apercu', 'Aperçu'], ['documents', 'Documents'], ['activite', 'Activité']], vue, allerVue, { ...CHOIX_M(3), label: 'Fiche du conducteur' })),
        h('div gd gc-m2 gap-12 fn', chiffre('Ce mois', km(act.ceMois.km)), chiffre('Régularité', `${nombre(act.regularite.joursSur7)} sur 7`)),
        h('div fn', titreSection(`Ce que ${c.prenom} a envoyé`), act.evenements.length ? cartePage('p-2-16', act.evenements.slice(0, 30).map((e) => { const x = saisie(e, ctx); return lignePage({ gauche: app(`sm ${x.tuile[0]} w-38 h-38 r-12`, x.tuile[1]), titre: x.court, sous: x.quand, droite: x.etat ? h(`b ${x.etat[0]} fw-650 fs-13 nw`, x.etat[2] || x.etat[1]) : null, onClick: x.action }); }), 'ml-50') : h('div wd r-26 bg-w95 p-18', h('p c-3B3E45', `${c.prenom} n’a encore rien envoyé.`))),
        h(`button cap ${GROS}`, { onClick: sinistres }, 'Voir ses amendes et sinistres'),
      ];
    },
  };
  function peindre() {
    page.classList.toggle('pf-gap-12', vue === 'apercu');
    remplir(page, VUES[vue]());
  }
  async function charger() {
    try {
      const x = await avecSquelette(lireFiche(id), () => { if (!f) remplir(page, tetePage('Conducteur', null, ctx.retour), carteOs(6)); });
      if (ctx.signal.aborted) return;
      f = x;
      peindre();
      if (action === 'affecter' && !f.lecture) { action = null; ouvrirAffecterVehicule(f.c); }
      if (depart === 'documents') { depart = 'apercu'; documents(); }
    } catch {
      if (!ctx.signal.aborted && !f) remplir(page, tetePage('Conducteur', null, ctx.retour), h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('ce conducteur', charger, '')));
    }
  }
  charger();
  suivre(['conducteurs', 'vehicules', 'echeances', 'activite', 'sinistres'], charger, ctx.signal);
}
