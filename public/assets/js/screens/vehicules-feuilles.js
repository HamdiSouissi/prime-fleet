// Feuilles et alertes des véhicules : ajout (012, 055, 058, 069), modification (041, 059), conducteur (015, 047), archivage (013), restauration (053, 054, 068).
import { archiveVehicule, assignAffectation, createVehicule, endAffectation, restoreVehicule, updateVehicule } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler } from '../donnees.js';
import { CHOIX_M, FEUILLE_M, GROS, annuler, aujourdhuiIso, carte, jourPlus, nomVehicule, piedFeuille, rangee, teteFeuille, teteFeuilleM, vide } from '../fiches.js';
import { afficherErreurServeur, avatar, brancherPlaque, champ, champDate, champNombre, choix, confirmer, dateCourte, dateLongue, dessinVehicule, erreurAnnee, erreurKm, erreurVin, fermerCouche, h, ico, joursEntre, km, dateDe, liste, nomCourt, occuper, ouvrirVoile, plaque, poserCouche, remplir, simplifier, toast, toutValide, verifier, enDouceur } from '../ui.js';
import { ouvrirFeuilleForfaitDepasse } from './reglages-abonnement.js';

const CATEGORIES = [['utilitaire', 'Utilitaire'], ['voiture', 'Voiture'], ['poids_lourd', 'Poids lourd']];
const energies = (court) => [['diesel', 'Diesel'], ['essence', 'Essence'], ['electrique', court ? 'Élec.' : 'Électrique'], ['hybride', 'Hybride']];
export const ENERGIES = { diesel: 'Diesel', essence: 'Essence', electrique: 'Électrique', hybride: 'Hybride', gpl: 'GPL', gnv: 'GNV' };
export const NOM_CATEGORIE = Object.fromEntries(CATEGORIES);
const DEPARTEMENTS = [...Array.from({ length: 95 }, (_, i) => String(i + 1).padStart(2, '0')).flatMap((d) => (d === '20' ? ['2A', '2B'] : [d])), '971', '972', '973', '974', '975', '976'];

export const conducteursActifs = async () => (await donnees.equipe().catch(() => [])).filter((u) => u.role === 'conducteur' && u.actif !== false).sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr'));
const LETTRES = { permis_B: 'B', permis_BE: 'BE', permis_C1: 'C1', permis_C: 'C', permis_CE: 'CE', permis_D: 'D' };
/** Lettres des permis encore valides : ['B', 'C']. */
/** « B, C et CE ». */
export const enumerer = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0] || '');
export const permisValides = (c) => (c?.qualifications || []).filter((q) => /^permis_/.test(q.type) && (!q.dateExpiration || q.dateExpiration >= aujourdhuiIso())).map((q) => LETTRES[q.type] || q.type.slice(7));
/** Donne à une liste l'accès à sa propre valeur pendant sa création. */
const listeB = (creer) => { let b = null; b = creer(() => b); return b; };

// ------------------------------------------------------------------ Ajouter et modifier

/** Champs communs aux feuilles d'ajout et de modification. */
function champsVehicule(v, conducteurs, mobile) {
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const texte = (valeur, attrs = {}) => h(`input ${m}`, { autocomplete: 'off', value: valeur ?? '', ...attrs });
  const facultatif = (options, valeur, texteVide, label) => listeB((moi) => liste(() => (moi()?.valeur ? [['', texteVide === 'Choisir' ? 'Aucun' : texteVide], ...options] : options), valeur || '', null, { vide: texteVide, label, classes: m }));
  const seg = (options, valeur, label) => choix(options, valeur, null, mobile ? { ...CHOIX_M(options.length), label } : { label });
  const requis = (message) => (x) => (String(x).trim() ? null : message);
  const c = {
    plaque: verifier(champ('Plaque d’immatriculation', brancherPlaque(texte(v?.plaque, { maxlength: '15', autocapitalize: 'characters', spellcheck: 'false' }))), (x) => (!String(x).trim() ? 'Indiquez la plaque.' : String(x).replace(/[^a-z0-9]/gi, '').length < 2 ? 'Plaque incomplète, par exemple GE-482-KL.' : null)),
    departement: champ(mobile ? 'Département' : 'Département (facultatif)', facultatif(DEPARTEMENTS.map((d) => [d, d]), v?.departement, 'Choisir', 'Département')),
    km: verifier(champ(mobile ? 'Kilométrage' : 'Kilométrage actuel', champNombre(v?.kilometrage ?? null, { suffixe: '\u00a0km', classes: m, attrs: { placeholder: '0\u00a0km' } })), (x) => erreurKm(x, { obligatoire: false }), { initial: v?.kilometrage }),
    marque: verifier(champ('Marque', texte(v?.marque, { maxlength: '60', placeholder: 'Marque' })), requis('Indiquez la marque.')),
    modele: verifier(champ('Modèle', texte(v?.modele, { maxlength: '80', placeholder: 'Modèle' })), requis('Indiquez le modèle.')),
    annee: verifier(champ('Année', texte(v?.annee, { inputmode: 'numeric', maxlength: '4', placeholder: String(new Date().getFullYear()) })), erreurAnnee, { initial: v?.annee }),
    version: champ('Version (facultatif)', texte(v?.version, { maxlength: '80', placeholder: 'Facultatif' })),
    vin: verifier(champ('Numéro de série (facultatif)', texte(v?.numeroSerie, { maxlength: '17', autocapitalize: 'characters', spellcheck: 'false', placeholder: '17 caractères' })), erreurVin, { initial: v?.numeroSerie }),
    conducteur: champ(mobile && v ? 'Conducteur' : 'Conducteur (facultatif)', facultatif(conducteurs.map((p) => [p.id, nomCourt(p)]), v?.conducteur?.id, 'Aucun pour l’instant', 'Conducteur')),
    categorie: seg(CATEGORIES, v?.categorie ?? 'utilitaire', 'Type'),
    energie: seg(energies(mobile || Boolean(v)), v?.energie ?? 'diesel', 'Carburant'),
    statut: seg([['en_service', 'En service'], ['en_atelier', 'En atelier']], v?.statut ?? 'en_service', 'Statut'),
  };
  c.lire = () => ({
    plaque: c.plaque.cible.value.trim(), departement: c.departement.controle.lire() || null, kilometrage: c.km.cible.lire() ?? 0,
    marque: c.marque.cible.value.trim(), modele: c.modele.cible.value.trim(), annee: c.annee.cible.value.trim() ? Number(c.annee.cible.value.trim()) : null,
    version: c.version.cible.value.trim() || null, numero_serie: c.vin.cible.value.trim() || null, categorie: c.categorie.valeur, energie: c.energie.valeur,
  });
  c.empreinte = () => JSON.stringify([c.lire(), c.conducteur.controle.lire(), c.statut.valeur]);
  c.valider = () => toutValide([c.plaque, c.km, c.marque, c.modele, c.annee, c.vin]);
  c.map = { plaque: c.plaque, kilometrage: c.km, marque: c.marque, modele: c.modele, annee: c.annee, version: c.version, numero_serie: c.vin };
  return c;
}
const bloc = (libelle, controle) => h('div fl', libelle, controle);
const deux = (...e) => h('div gd gc-m2 gap-10', ...e);

/** Erreur renvoyée par le serveur : à côté du champ concerné, sinon en bas de la feuille. */
function erreurServeur(err, c, zone, defaut) {
  if (!err?.details?.champ && (err?.code === 'PLAQUE_TAKEN' || err?.code === 'PLAQUE_ARCHIVED')) {
    c.plaque.erreur(err.message);
    c.plaque.focaliser();
    toast('erreur', err.message);
    return;
  }
  afficherErreurServeur(err, c.map, { zone, defaut });
}

/** Nouveau véhicule. apres(id) reçoit le véhicule créé ou restauré. */
export async function ouvrirNouveauVehicule({ apres = null } = {}) {
  const mobile = isMobileViewport();
  const [conducteurs, archives] = await Promise.all([conducteursActifs(), donnees.archives().catch(() => [])]);
  const c = champsVehicule(null, conducteurs, mobile);
  let ancien = null;
  let o = null;
  const zoneErreur = h('div vide-cache');
  const canon = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const creer = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => enregistrer() }, 'Ajouter le véhicule');
  const nomArchive = () => [nomVehicule(ancien), ancien.version].filter(Boolean).join(' ');

  async function enregistrer() {
    if (!c.valider()) return;
    remplir(zoneErreur);
    await occuper(creer, async () => {
      try {
        const corps = c.lire();
        if (ancien) corps.plaque_archivee_acceptee = true;
        if (c.conducteur.controle.lire()) corps.conducteur_id = c.conducteur.controle.lire();
        const r = await createVehicule(corps);
        o.fermer();
        toast('reussite', 'Véhicule ajouté', `${nomVehicule(r.vehicule)} · ${r.vehicule.plaque}`);
        signaler('vehicules');
        apres?.(r.vehicule.id);
      } catch (err) {
        if (err?.code === 'FORFAIT_DEPASSE' && err.details) ouvrirFeuilleForfaitDepasse(err.details, { nom: `${c.lire().marque} ${c.lire().modele}`.trim(), onUpgraded: enregistrer });
        else if (err?.code === 'PLAQUE_ARCHIVED') { donnees.vider('archives'); ancien = (await donnees.archives()).find((a) => a.id === err.details?.vehiculeId) || null; dessiner(); if (!ancien) erreurServeur(err, c, zoneErreur); } else erreurServeur(err, c, zoneErreur, 'Impossible d’ajouter ce véhicule.');
      }
    });
  }
  const restaurer = () => { const a = ancien; restaurerVehicule(a, { apres: (id) => { o.fermer(); apres?.(id); } }); };

  // Aperçu de gauche (012)
  const apTitre = h('h2 fs-26 lh-1_1 fw-700 ls-n0_03em m-8-0-12');
  const apPlaque = h('div');
  const apImage = h('div');
  const apTexte = h('div abs x-24 rt-24 bt-26 lh-1_6');
  function apercu() {
    const v = c.lire();
    apTitre.textContent = `${v.marque} ${v.modele}`.trim() || 'Nouveau véhicule';
    remplir(apPlaque, v.plaque ? plaque(v, 36) : null);
    remplir(apImage, dessinVehicule(v, 'abs x-20 y-250 w-248'));
    remplir(apTexte, v.kilometrage ? [h('b fw-650', km(v.kilometrage)), h('br')] : null, [NOM_CATEGORIE[v.categorie], ENERGIES[v.energie], v.annee].filter(Boolean).join(' · '));
  }

  const n = h('section feuille');
  function dessiner() {
    const actif = document.activeElement;
    c.energie.children[2].textContent = mobile || ancien ? 'Élec.' : 'Électrique';
    if (mobile) {
      n.className = '';
      n.classList.add(...`feuille haute-792 ${FEUILLE_M}`.split(' ').map((x) => `pf-${x}`));
      remplir(n, teteFeuilleM('Nouveau véhicule'), h('div f1 mh0 fx col gap-13 corps m-0-n6 p-0-6',
        h('div gd gc-1_5fr-1fr gap-10', c.plaque, c.departement),
        ancien ? h('div r-18 bg-FFF1D8 p-15-16 fx col gap-11', { role: 'status' }, h('span', h('b fw-650 db', `Plaque de la ${nomArchive()}, archivée le ${dateLongue(ancien.archiveLe, { jour: false, annee: joursEntre(dateDe(ancien.archiveLe), new Date()) > 300 })}.`), 'Même véhicule ? Restaurez-le pour retrouver son historique. Sinon, continuez.'),
          h('button go h-44 r-22', { onClick: restaurer }, `Restaurer la ${ancien.modele}`)) : null,
        deux(c.marque, c.modele), deux(c.annee, c.km), ancien ? null : c.version, h('div fn', c.categorie), h('div fn', c.energie), ancien ? c.version : null, c.conducteur, c.vin, zoneErreur), creer);
    } else if (ancien) {
      n.className = 'pf-feuille pf-w-780';
      remplir(n, teteFeuille('Nouveau véhicule'), h('div p-18-28-22 fx col gap-16 corps',
        h('div gd gc-m3 gap-12', c.plaque, c.marque, c.modele),
        h('div nb k-a', { role: 'status' }, h('span c-8F5200 fx fn', ico('info', 20, 2)), h('span f1 mw0', h('b fw-650 db', `Cette plaque est celle de la ${nomArchive()}, archivée le ${dateLongue(ancien.archiveLe, { jour: false })}.`), 'S’il s’agit du même véhicule, restaurez-le : vous retrouvez son historique et ses documents. Sinon, continuez.'),
          h('button go', { onClick: restaurer }, `Restaurer la ${ancien.modele}`)),
        h('div gd gc-m3 gap-12', c.departement, c.annee, c.km),
        h('div gd gc-m2 gap-12', bloc('Type', c.categorie), bloc('Carburant', c.energie)),
        h('div gd gc-m3 gap-12', c.version, c.vin, c.conducteur), zoneErreur), piedFeuille(h('span f1'), annuler(), creer));
    } else {
      n.className = 'pf-feuille pf-w-900 pf-mb-44';
      remplir(n, h('div gd gc-288-1fr corps mh0',
        h('div rel bg-v5 p-26-24 mnh-600', h('span mut fw-600', 'Aperçu'), apTitre, apPlaque, apImage, apTexte),
        h('div p-26-28-22 fx col gap-17', h('h1 fs-23 fw-700 ls-n0_028em', 'Nouveau véhicule'),
          h('div gd gc-m3 gap-16-12', c.plaque, c.departement, c.km, c.marque, c.modele, c.annee), bloc('Type', c.categorie), bloc('Carburant', c.energie),
          h('div gd gc-m3 gap-12', c.version, c.vin, c.conducteur), h('p mut', 'Vous pourrez changer le conducteur plus tard : l’historique des affectations est conservé.'), zoneErreur,
          h('div mta fx jb', annuler(), creer))));
    }
    if (n.contains(actif)) actif.focus({ preventScroll: true });
  }
  c.plaque.cible.addEventListener('input', () => {
    const p = canon(c.plaque.cible.value);
    const trouve = p.length >= 5 ? archives.find((a) => canon(a.plaque) === p) || null : null;
    if (trouve?.id !== ancien?.id) { ancien = trouve; dessiner(); }
  });
  if (!mobile) n.addEventListener('input', apercu);
  if (!mobile) n.addEventListener('click', () => queueMicrotask(apercu));
  dessiner();
  apercu();
  const depart = c.empreinte();
  o = ouvrirVoile(n, { label: 'Nouveau véhicule', modifie: () => c.empreinte() !== depart, objet: 'ce véhicule' });
  if (!mobile) { const suivi = new MutationObserver(apercu); suivi.observe(c.departement, { subtree: true, childList: true, characterData: true }); }
}

/** Modifier un véhicule. */
export async function ouvrirModifierVehicule(v, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const conducteurs = await conducteursActifs();
  const c = champsVehicule(v, conducteurs, mobile);
  const zoneErreur = h('div vide-cache');
  let baisseConfirmee = false;
  let o = null;
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => enregistrer() }, 'Enregistrer');

  async function enregistrer() {
    if (!c.valider()) return;
    remplir(zoneErreur);
    await occuper(bouton, async () => {
      try {
        await updateVehicule({ id: v.id, ...c.lire(), kilometrage: c.km.cible.lire() ?? v.kilometrage, statut: c.statut.valeur, confirmer_baisse_km: baisseConfirmee });
        const voulu = c.conducteur.controle.lire() || null;
        if (voulu !== (v.conducteur?.id ?? null)) {
          if (voulu) await assignAffectation({ vehicule_id: v.id, conducteur_id: voulu, debut: aujourdhuiIso() });
          else if (v.conducteur?.affectationId) await endAffectation(v.conducteur.affectationId, aujourdhuiIso());
        }
        o.fermer();
        toast('reussite', 'Véhicule enregistré', `${c.marque.cible.value.trim()} ${c.modele.cible.value.trim()}`);
        signaler('vehicules');
        apres?.();
      } catch (err) {
        if (err?.code === 'KM_DECREASE_CONFIRMATION_REQUIRED') {
          baisseConfirmee = true;
          c.km.erreur(`Moins que les ${km(v.kilometrage)} enregistrés. Appuyez de nouveau sur « Enregistrer » pour confirmer.`, 'amb');
          c.km.focaliser();
        } else erreurServeur(err, c, zoneErreur, 'Impossible d’enregistrer ce véhicule.');
      }
    });
  }
  c.km.cible.addEventListener('input', () => { baisseConfirmee = false; c.km.erreur(null); });
  const archiver = async () => { if (await archiverVehicule(v, { apres: () => apres?.('archive') })) o.fermer(); };
  const n = mobile
    ? h(`section feuille haute-792 ${FEUILLE_M}`, teteFeuilleM('Modifier le véhicule'), h('div f1 mh0 fx col gap-13 corps m-0-n6 p-0-6', h('div gd gc-1_5fr-1fr gap-10', c.plaque, c.departement), deux(c.marque, c.modele), deux(c.annee, c.km), c.version,
      h('div fn', c.statut), h('div fn', c.energie), c.conducteur, h('div fn', c.categorie), c.vin, zoneErreur), bouton, h('button red fw-600 h-30 fn', { onClick: archiver }, 'Archiver le véhicule'))
    : h('section feuille w-780', teteFeuille('Modifier le véhicule', null, dessinVehicule(v, 'w-150 mt-n8')),
      h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-m3 gap-12 rg-16', c.plaque, c.departement, c.km, c.marque, c.modele, c.annee),
        h('div gd gc-m2 gap-12', bloc('Type', c.categorie), bloc('Carburant', c.energie)), h('div gd gc-m2 gap-12', bloc('Statut', c.statut), c.conducteur), h('div gd gc-m2 gap-12', c.version, c.vin), zoneErreur),
      piedFeuille(h('button red fw-600 fs-14', { onClick: archiver }, 'Archiver le véhicule'), h('span f1'), annuler(), bouton));
  const depart = c.empreinte();
  o = ouvrirVoile(n, { label: 'Modifier le véhicule', modifie: () => c.empreinte() !== depart, objet: `la ${nomVehicule(v)}` });
}

// ------------------------------------------------------------------ Conducteur

export const periode = (a) => `${dateCourte(a.debut, { annee: true })} → ${a.fin ? dateCourte(a.fin, { annee: true }) : 'en cours'}`;
export const pastilleAffectation = (a) => h(`span pil ${a.fin ? 'k-n' : 'k-g'}`, a.fin ? 'Terminée' : 'En cours');
export const lignesAffectations = (l, haut) => l.map((a) => rangee(haut, { gauche: avatar({ id: a.conducteurId, prenom: a.prenom, nom: a.nom }, 'w-34 h-34 fs-12'), titre: nomCourt(a), sous: periode(a), droite: pastilleAffectation(a) }));

/** Changer de conducteur (047). affectations : historique du véhicule. */
export async function ouvrirChangerConducteur(v, affectations, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const conducteurs = await conducteursActifs();
  const actuel = v.conducteur;
  const qui = actuel ? conducteurs.find((c) => c.id === actuel.id) || actuel : null;
  const titre = actuel ? 'Changer de conducteur' : 'Affecter un conducteur';
  const permis = (c) => { const p = permisValides(c); return p.length ? ` · permis ${p.join(', ')}` : ''; };
  const options = [...(actuel ? [['', 'Aucun conducteur']] : []), ...conducteurs.filter((c) => c.id !== actuel?.id).map((c) => [c.id, `${c.prenom} ${c.nom}${permis(c)}`])];
  const note = h('span f1 mw0');
  const info = h('div nb k-b', { 'aria-live': 'polite' }, h('span c-0058D6 fx fn', ico('info', 20, 2)), note);
  const choixC = champ('Nouveau conducteur', liste(options, null, () => { choixC.erreur(null); dire(); }, { label: 'Nouveau conducteur', classes: m }));
  const mini = actuel?.depuis && jourPlus(actuel.depuis, 1) <= aujourdhuiIso() ? jourPlus(actuel.depuis, 1) : null;
  const date = champ('À partir du', champDate(aujourdhuiIso(), () => { date.erreur(null); dire(); }, { label: 'À partir du', format: (x) => dateLongue(x, { jour: false }), min: mini, max: aujourdhuiIso(), classes: m }));
  const fin = () => { const veille = jourPlus(date.controle.lire(), -1); return actuel?.depuis && veille < actuel.depuis ? actuel.depuis : veille; };
  function dire() {
    const id = choixC.controle.lire();
    const c = conducteurs.find((x) => x.id === id);
    const phrases = [];
    if (actuel && id !== null) phrases.push(`L’affectation de ${nomCourt(actuel)} se terminera le ${dateLongue(fin(), { jour: false, annee: false })}.`);
    if (id === '') phrases.push(`La ${nomVehicule(v)} n’aura plus de conducteur.`);
    if (c?.vehiculeActuel) phrases.push(`${nomCourt(c)} quitte la ${nomVehicule(c.vehiculeActuel)}, qui n’aura plus de conducteur.`);
    enDouceur(info, () => { note.textContent = phrases.join(' '); info.hidden = !phrases.length; });
  }
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    const id = choixC.controle.lire();
    if (id === null) { choixC.erreur('Choisissez un conducteur.'); choixC.focaliser(); return; }
    await occuper(bouton, async () => {
      try {
        if (id === '') await endAffectation(actuel.affectationId, fin());
        else await assignAffectation({ vehicule_id: v.id, conducteur_id: id, debut: date.controle.lire() });
        o.fermer();
        toast('reussite', id === '' ? 'Affectation terminée' : 'Conducteur affecté', id === '' ? nomVehicule(v) : `${nomCourt(conducteurs.find((x) => x.id === id))} · ${nomVehicule(v)}`);
        signaler('vehicules');
        apres?.();
      } catch (err) { (/date|affectation/i.test(err?.message || '') ? date : choixC).erreur(err?.message || 'Impossible de changer le conducteur.'); }
    });
  } }, titre);
  const carteActuel = actuel ? h('div bg-fff r-18 sh-carte p-12-16 fx ac gap-12', avatar(actuel, 'w-44 h-44 fs-15'), h('div f1', h('b fw-650 db fs-15', nomCourt(actuel)), h('div mut', [`Conducteur actuel depuis le ${dateLongue(actuel.depuis, { jour: false })}`, permisValides(qui).length ? `permis ${enumerer(permisValides(qui))}` : null].filter(Boolean).join(' · ')))) : null;
  const historique = carte('Historique des affectations', null, affectations?.length ? lignesAffectations(affectations, 'mnh-50') : [vide('Aucune affectation enregistrée.')]);
  dire();
  const n = mobile
    ? h(`section feuille ${FEUILLE_M}`, teteFeuilleM(titre, `${nomVehicule(v)} · ${v.plaque}`), h('div f1 mh0 fx col gap-13 corps', carteActuel, choixC, date, info), bouton)
    : h('section feuille w-700', teteFeuille(titre, nomVehicule(v), plaque(v, 28)), h('div p-18-28-22 fx col gap-16 corps', carteActuel, h('div gd gc-m2 gap-12', choixC, date), info, historique), piedFeuille(h('span f1'), annuler(), bouton));
  const o = ouvrirVoile(n, { focus: false, modifie: () => choixC.controle.lire() !== null, objet: 'l’affectation' });
}

/** Panneau rapide sous le bouton « Changer de conducteur » (015). */
export async function ouvrirPanneauConducteur(ancre, v, { apres = null } = {}) {
  const conducteurs = await conducteursActifs();
  const actuel = v.conducteur;
  let choisi = null;
  const corps = h('div fx col defile mxh-208');
  const affecter = h('button b k h-36 w-auto r-18 fs-13 fw-600 p-0-15', { disabled: true, onClick: async () => {
    await occuper(affecter, async () => {
      try {
        await assignAffectation({ vehicule_id: v.id, conducteur_id: choisi.id, debut: aujourdhuiIso() });
        fermerCouche();
        toast('reussite', 'Conducteur affecté', `${nomCourt(choisi)} · ${nomVehicule(v)}`);
        signaler('vehicules');
        apres?.();
      } catch (err) { toast('erreur', err?.message || 'Impossible de changer le conducteur.'); }
    });
  } }, 'Affecter');
  const saisie = h('input b0 bgn on0 w100', { type: 'search', 'aria-label': 'Rechercher un conducteur', placeholder: 'Nom ou permis', autocomplete: 'off' });
  const detail = (c) => { const p = permisValides(c); return c.id === actuel?.id ? 'Conducteur actuel' : c.vehiculeActuel ? nomVehicule(c.vehiculeActuel) : ['Sans véhicule', p.length ? `Permis ${p.join(', ')}` : null].filter(Boolean).join(' · '); };
  const rang = (c) => (c.id === actuel?.id ? 0 : c.vehiculeActuel ? 2 : 1);
  const tries = [...conducteurs].sort((a, b) => rang(a) - rang(b));
  function peindre() {
    const q = simplifier(saisie.value);
    const l = tries.filter((c) => !q || simplifier(`${c.prenom} ${c.nom} permis ${permisValides(c).join(' ')}`).includes(q));
    remplir(corps, l.length ? l.map((c) => h(`button ${choisi?.id === c.id ? 'h' : ''} h-52 fn`, { 'aria-pressed': String(choisi?.id === c.id), 'aria-disabled': c.id === actuel?.id ? 'true' : null, onClick: () => { if (c.id === actuel?.id) return; choisi = c; affecter.disabled = false; affecter.textContent = `Affecter ${c.prenom}`; peindre(); } },
      avatar(c, 'w-34 h-34 fs-12'), h('span lh-1_3', h('b fw-650 db', nomCourt(c)), h(`span fs-12_5 ${choisi?.id === c.id ? '' : 'c-5A5C63'}`, detail(c))), h('span', c.id === actuel?.id ? ico('coche', 16, 2.6) : null))) : h('p mut p-8-0-12', 'Aucun résultat'));
  }
  saisie.addEventListener('input', peindre);
  peindre();
  const p = h('div mn w-318 p-12 r-26', { role: 'dialog', 'aria-label': 'Changer de conducteur', tabindex: '-1' },
    h('div p-4-8-10', h('b fs-16 fw-700 ls-n0_02em', actuel ? 'Changer de conducteur' : 'Affecter un conducteur'), actuel ? h('div mut', 'L’affectation actuelle se termine aujourd’hui.') : null),
    h('label cap w100 p-0-12 gap-8 mb-6', ico('loupe', 15, 2), saisie), corps,
    h('div fx je gap-8 p-10-2-0', h('button b h-36 w-auto r-18 fs-13 fw-600 p-0-15', { onClick: () => fermerCouche() }, 'Annuler'), affecter));
  const r = ancre.getBoundingClientRect();
  poserCouche(p, ancre, { x: r.left - 15, y: r.bottom + 14, de: 0.55 });
}

// ------------------------------------------------------------------ Archiver et restaurer

/** Alerte 013. Renvoie true une fois le véhicule archivé. */
export async function archiverVehicule(v, { apres = null } = {}) {
  const c = v.conducteur;
  const ok = await confirmer({
    icone: ['a-fac', 'ico-archiver'], classes: 'w-420', titre: `Archiver la ${nomVehicule(v)}\u00a0?`, action: 'Archiver', danger: true,
    texte: isMobileViewport() ? `Son historique et ses documents sont conservés.${c ? ` L’affectation de ${nomCourt(c)} se termine aujourd’hui.` : ''} Vous pourrez le restaurer.` : [`Le véhicule disparaît des listes. Son historique et ses documents sont conservés${c ? `, et l’affectation de ${nomCourt(c)} se termine aujourd’hui` : ''}.`, 'Vous pourrez le restaurer.'],
  });
  if (!ok) return false;
  try {
    if (c?.affectationId) await endAffectation(c.affectationId, aujourdhuiIso());
    await archiveVehicule(v.id);
  } catch (err) { toast('erreur', err?.message || 'Impossible d’archiver ce véhicule.'); signaler('vehicules'); return false; }
  signaler('vehicules');
  toast('reussite', 'Véhicule archivé', nomVehicule(v), { action: 'Annuler', onAction: async () => {
    try { await restoreVehicule(v.id, c?.affectationId ?? null); toast('reussite', 'Archivage annulé', nomVehicule(v)); signaler('vehicules'); } catch (err) { toast('erreur', err?.message || 'Impossible de restaurer ce véhicule.'); }
  } });
  apres?.();
  return true;
}

async function restaurationImpossible(v, autre) {
  await confirmer({
    icone: ['a-sin', 'app-sinistres'], titre: `Impossible de restaurer la ${nomVehicule(v)}`, annuler: null, action: 'Fermer',
    texte: [`La plaque ${v.plaque} est déjà utilisée par la ${nomVehicule(autre)}${autre?.creeLe ? ` ajoutée le ${dateLongue(autre.creeLe, { jour: false, annee: false })}` : ''}.`, 'Changez la plaque de ce véhicule ou archivez-le d’abord.'],
  });
}

/** Alertes 053, 054 et 068. */
export async function restaurerVehicule(v, { apres = null } = {}) {
  if (v.plaqueReprise) { await restaurationImpossible(v, v.plaqueReprise); return; }
  const ok = await confirmer({
    compact: true, icone: ['a-cou', 'ico-restaurer'], titre: `Restaurer la ${nomVehicule(v)}\u00a0?`, action: 'Restaurer',
    texte: `Le véhicule revient dans la liste${isMobileViewport() ? '' : ' « En service »'}, sans conducteur. Ses échéances reprennent et les rappels repartent.`,
  });
  if (!ok) return;
  try {
    await restoreVehicule(v.id);
    toast('reussite', 'Véhicule restauré', nomVehicule(v));
    signaler('vehicules');
    apres?.(v.id);
  } catch (err) {
    if (err?.code === 'PLAQUE_REUSED') await restaurationImpossible(v, err.details);
    else if (err?.code === 'FORFAIT_DEPASSE' && err.details) ouvrirFeuilleForfaitDepasse(err.details, { nom: nomVehicule(v), onUpgraded: () => restaurerVehicule(v, { apres }) });
    else toast('erreur', err?.message || 'Impossible de restaurer ce véhicule.');
  }
}
