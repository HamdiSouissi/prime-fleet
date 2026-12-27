// Feuilles des amendes (133 à 137, 143, 144, 146, 287) et des sinistres (138, 139, 266, 267, 284 à 286).
import {
  addEtapeSinistre, chargerImageApi, choisirConducteurAmende, cloreSinistre, completerSinistre, contesterAmende, createAmende, createSinistre, declarerSinistreAssureur, designerAmende, getReglagesSinistresAmendes, ouvrirApi, payerAmende, preparerDesignation,
  proposerConducteurSinistre, uploadAmende,
} from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler } from '../donnees.js';
import { barrePhotos, majPhotos } from '../photos-jour.js';
import { CHOIX_M, FEUILLE_M, GROS, annuler, aujourdhuiIso, badgeFichier, jourPlus, nomVehicule, piedFeuille, poidsFichier, teteFeuille, teteFeuilleM } from '../fiches.js';
import {
  avatar, champ, champDate, champDateHeure, champNombre, choix, dateCourte, dateLongue, euros, h, hr, ico, interrupteur, isoJour, heure, liste, nomCourt, occuper, ouvrirListe, ouvrirVoile, plaque, remplir, toast, enDouceur
} from '../ui.js';
import { ouvrirDesignation } from './conducteurs-feuilles.js';
import { actionsBas, champDecimal, direErreur, zoneErreur } from './couts-feuilles.js';
import { choisirFichier, refus } from './documents.js';
import { CARTE, INFRACTIONS, MOTIFS_CONTESTATION, RESPONSABILITES, TYPES_SINISTRE, avisPapier, court, dateChiffres, dateHeureChiffres, montant, personne, phraseConducteur, sansSeuil } from './sinistres-textes.js';
import { conducteursActifs } from './vehicules-feuilles.js';

const M = 'h-50 r-16 fs-16';
const EURO = { suffixe: '\u00a0€', rond: true };
const AUTRE = '__autre';
const taille = () => (isMobileViewport() ? M : '');
const deux = (gap, ...e) => h(`div gd gc-m2 ${gap}`, ...e);
const centimes = (n) => (n === null || Number.isNaN(n) ? n : Math.round(n * 100));
const jourCourt = (v) => dateCourte(v, { annee: true });
const maintenant = () => { const d = new Date(); return `${isoJour(d)} ${heure(d, true)}`; };
const saisie = (valeur, attrs = {}) => h(`input ${taille()}`, { value: valeur ?? '', autocomplete: 'off', ...attrs });
const dateFeuille = (libelle, valeur, options = {}) => { const mobile = isMobileViewport(); const c = champ(libelle, champDate(valeur, () => c.erreur(null), { label: libelle, classes: taille(), max: aujourdhuiIso(), ...(mobile ? { format: jourCourt } : {}), ...options })); return c; };

/** Ligne avec interrupteur : titre et précision. */
export function ligneInter(titre, sous, actif, onChange) {
  const b = titre instanceof Node ? titre : h('b fw-650 db fs-14', titre);
  return h('div bg-fff sh-carte r-16 p-12-14 fx ac gap-12', h('span f1', b, h('span mut', sous)), interrupteur(actif, onChange, b.textContent));
}

/** Liste avec « Autre » : une saisie libre apparaît dessous. */
function listeLibre(valeurs, valeur, { label, attrs = {} }) {
  const options = [...new Set([...valeurs, valeur].filter(Boolean))].map((v) => [v, v]);
  const libre = saisie('', { 'aria-label': label, maxlength: '160', ...attrs });
  const zone = h('div vide-cache');
  const l = liste([...options, [AUTRE, 'Autre']], valeur || null, (v) => enDouceur(zone, () => { remplir(zone, v === AUTRE ? h('div pt-8', libre) : null); if (v === AUTRE) libre.focus(); n.dispatchEvent(new Event('change')); }), { label, classes: taille() });
  const n = h('div', l, zone);
  n.lire = () => (l.lire() === AUTRE ? libre.value.trim() : l.lire()) || null;
  return n;
}

const PHOTO = /(image\/|\.)(jpe?g|png|heic|heif)$/i;
const verifie = (f, mobile, types = null, conseil = 'Utilisez un PDF, une photo JPG ou PNG.') => {
  const r = refus(f, mobile);
  if (r) toast('erreur', r[0], r[1]);
  else if (types && !types.test(f.type || f.name)) toast('erreur', 'Format non accepté', `« ${f.name} » n’est pas pris en charge. ${conseil}`);
  else return true;
  return false;
};
export function brancherDepot(zone, suite) {
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('pf-survol'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('pf-survol'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('pf-survol'); const l = [...(e.dataTransfer?.files || [])]; if (l.length) suite(l); });
  return zone;
}

/** Pièces jointes : zone à déposer sur ordinateur, ligne « Joindre… » sur téléphone. .fichiers contient la sélection. */
export function pieces({ texte, bouton, max = 5, photo = false }) {
  const mobile = isMobileViewport();
  const n = h('div fx col gap-8');
  n.fichiers = [];
  const ajouter = (l) => {
    for (const f of l) {
      if (n.fichiers.length >= max) { toast('info', max === 1 ? 'Un seul fichier peut être joint.' : `${max} fichiers au plus.`); break; }
      if (verifie(f, mobile, photo ? PHOTO : null, photo ? 'Utilisez une photo JPG ou PNG.' : undefined)) n.fichiers.push(f);
    }
    peindre();
  };
  const choisir = () => choisirFichier((x) => { if (max === 1) n.fichiers = []; ajouter(Array.isArray(x) ? x : [x]); }, { plusieurs: max > 1 });
  function peindre() {
    enDouceur(n, montrerFichiers);
  }
  function montrerFichiers() {
    const l = n.fichiers;
    if (mobile) {
      remplir(n, h('button sl h-52 r-16 fs-16 js', { onClick: () => (l.length ? actionsBas(bouton, null, [
        { icone: 'envoyer-fichier', label: photo ? 'Choisir une photo' : 'Choisir une photo ou un PDF', action: choisir }, { icone: 'croix', label: 'Retirer', action: () => { n.fichiers = []; peindre(); } }]) : choisir()) },
      h('span blu fx', ico('appareil-photo', 20, 2)), h('span f1 mw0 nw', bouton), h('span mut nw ovh ell mxw-160', l.length > 1 ? `${l.length} fichiers` : l[0]?.name ?? 'Facultatif')));
      return;
    }
    remplir(n, l.length ? l.map((f, i) => h('div h-52 r-14 bg-fff sh-0-0-0-1-n14 p-0-9-0-10 fx ac gap-11', badgeFichier(f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg')),
      h('span f1 mw0 nw ovh ell c-16171A fs-14', h('b fw-600', f.name), ' ', h('span mut fw-500', poidsFichier(f.size))),
      h('button au-survol mut fx', { 'aria-label': `Retirer ${f.name}`, onClick: () => { l.splice(i, 1); peindre(); } }, ico('croix', 14, 2.4)),
      i === l.length - 1 && l.length < max ? h('button soft', { onClick: choisir }, 'Ajouter') : null))
      : h('div mnh-48 r-14 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 p-6-7-6-14 fx ac gap-12 c-3B3E45 fw-500 fs-13_5 depot-ligne', h('span f1', texte), h('button soft bg-fff h-34 r-17', { onClick: choisir }, 'Choisir')));
  }
  if (!mobile) brancherDepot(n, (l) => { if (max === 1) n.fichiers = []; ajouter(l); });
  n.peindre = peindre;
  peindre();
  return n;
}

/** Ouvre une feuille à enregistrer : ordinateur ou téléphone, zone d'erreur et bouton principal compris. */
export function feuille({ titre, sous = null, droite = null, largeur, haute, corps, corpsM = corps, action, gauche = null, plusTard = null, desactive = false, objet = null, modifie = null, focus = false, onFermer = null, defaut, champs = {}, enregistrer }) {
  const mobile = isMobileViewport();
  const zone = zoneErreur();
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, disabled: desactive, onClick: () => {
    const p = enregistrer.lire ? enregistrer.lire() : {};
    if (!p) return;
    remplir(zone);
    occuper(bouton, async () => { try { await enregistrer.envoyer(p); o.fermer(); await enregistrer.apres?.(p); } catch (err) { direErreur(zone, err, defaut, champs); zone.scrollIntoView({ block: 'nearest' }); } });
  } }, action);
  const n = mobile
    ? h(`section feuille ${haute} ${FEUILLE_M}`, teteFeuilleM(titre, sous), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6', corpsM), zone, bouton)
    : h(`section feuille ${largeur}`, teteFeuille(titre, sous, droite), h('div p-18-28-22 fx col gap-16 corps', corps, zone), piedFeuille(gauche, h('span f1'), plusTard ? h('button b', { data: { fermer: '1' } }, plusTard) : annuler(), bouton));
  const o = ouvrirVoile(n, { focus, modifie, objet, onFermer });
  return { ...o, bouton, zone };
}

const lienSite = (classes, texte, url) => h(`a ${classes}`, { href: url, target: '_blank', rel: 'noopener noreferrer' }, texte);
const sousAmende = (a) => (isMobileViewport() ? `${sansSeuil(a.infraction)} · avis du ${dateCourte(a.dateAvis)}` : `${sansSeuil(a.infraction)} · avis n° ${a.numeroAvis}`);
const plaqueDe = (v) => (v ? plaque(v, 28) : null);
const sousSinistre = (s) => `${s.titre} · ${nomVehicule(s.vehicule)}`;
const formData = (o) => { const d = new FormData(); Object.entries(o).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') d.append(k, v); }); return d; };

// ------------------------------------------------------------------ Ajouter (133)

/** Vérifie puis lit un avis ; le refus est affiché en message court. */
export async function lireAvis(fichier) {
  if (!verifie(fichier, isMobileViewport(), /pdf|jpe?g|png/i)) return null;
  const d = new FormData();
  d.append('fichier', fichier);
  try {
    const r = await uploadAmende(d);
    if (r?.photosJour) majPhotos(r.photosJour);
    return { ...r, lecture: r.lecture || {}, local: fichier };
  } catch (err) { toast('erreur', err?.message || 'Impossible de lire ce fichier.'); return null; }
}

/** Feuille « Ajouter » de l'ordinateur. suites : { amende(a), sinistre(s) } après l'enregistrement. */
export function ouvrirAjouter(suites = {}) {
  const zone = h('div');
  const zoneBarre = h('div');
  let barre = null;
  let actif = true;
  getReglagesSinistresAmendes().then((d) => {
    if (!actif || d?.reglages?.lectureAutoAvis === false) return;
    barre = barrePhotos({ reserverHauteur: false });
    remplir(zoneBarre, barre);
  }).catch(() => {});
  const lire = async (f) => {
    enDouceur(zone, () => remplir(zone, h('div depot h-210', { role: 'status' }, h('span mb-11 fx', ico('chargement', 26, null, 'tourne')), h('b fw-650 fs-15_5 c-16171A', 'Lecture de l’avis en cours…'), h('span mt-4 mxw-420 ovh ell', f.name))));
    const r = await lireAvis(f);
    if (!actif) return;
    if (!r) { peindre(); return; }
    o.fermer();
    ouvrirNouvelleAmende(r, suites.amende);
  };
  const choisir = () => choisirFichier(lire);
  function peindre() {
    remplir(zone, brancherDepot(h('div depot h-210', h('span w-46 h-46 rond bg-fff fx ac jc c-0A62E6 mb-11 sh-v12', ico('envoyer-fichier', 22, 2)), h('b fw-650 fs-15_5 c-16171A', 'Glissez l’avis de contravention'),
      h('span mt-4 mxw-420', 'Photo ou scan, recto. JPG, PNG ou PDF, 10 Mo au plus.'), h('button soft mt-13 h-36 r-18 p-0-16 bg-fff sh-v13', { data: { focus: '1' }, onClick: choisir }, 'Choisir un fichier')), ([f]) => lire(f)));
  }
  peindre();
  const o = ouvrirVoile(h('section feuille w-640', teteFeuille('Ajouter'), h('div p-18-28-22 fx col gap-16 corps',
    h('div', choix([['amende', 'Une amende'], ['sinistre', 'Un sinistre']], 'amende', (v) => { if (v === 'sinistre') { o.fermer(); ouvrirSinistre(suites.sinistre); } }, { colonnes: 'repeat(2, auto)', label: 'Type de dossier' })), zone, zoneBarre,
    h('div mut', 'Date, lieu, infraction, montant et plaque sont lus tout seuls. Vous vérifiez avant d’enregistrer.')),
  piedFeuille(h('span f1'), annuler(), h('button b', { onClick: () => { o.fermer(); ouvrirNouvelleAmende(null, suites.amende); } }, 'Saisir à la main'))), { focus: false, onFermer: () => { actif = false; barre?.detacher?.(); } });
}

// ------------------------------------------------------------------ Nouvelle amende (134, 143)

/** Avis photographié, ou avis dessiné avec les informations lues quand il n'y a pas d'image. */
export function apercuAvis(r, classes = 'tf-v7') {
  const l = r?.lecture || {};
  const f = r?.local;
  if (!f || !/^image\/(jpeg|png)$/.test(f.type)) return avisPapier({ ...l, vehicule: r?.vehicule }, classes);
  const n = h(`div w-232 bg-fff r-6 sh-v19 recu ${classes}`);
  const url = URL.createObjectURL(f);
  const img = h('img', { alt: 'Avis de contravention' });
  img.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
  img.src = url;
  n.append(img);
  return n;
}

const CHIFFRES = ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'];
export const titreCandidats = (n) => `${CHIFFRES[n] || n} conducteurs ont utilisé ce véhicule ce jour-là`;

export const refsAmende = async () => {
  const [vehicules, amendes] = await Promise.all([donnees.vehicules(), donnees.amendes().catch(() => ({ amendes: [] }))]);
  return { vehicules, amendes: amendes.amendes || [] };
};

/** Champs d'une amende. r : résultat de lecture, ou null pour une saisie à la main. */
export function formulaireAmende(refs, r, { onConducteur = null } = {}) {
  const mobile = isMobileViewport();
  const l = r?.lecture || {};
  const c = taille();
  const delai = r?.regles?.delaiDesignationJours ?? 45;
  const num = champ('N° de l’avis', saisie(l.numeroAvis, { maxlength: '40', placeholder: '2026 1234 5678' }));
  const quand = champDateHeure(l.dateInfraction, () => { cQuand.erreur(null); proposer(); }, { label: 'Date et heure', max: maintenant(), classes: c });
  const cQuand = champ('Date et heure', quand);
  const infr = listeLibre([...INFRACTIONS, ...refs.amendes.map((a) => a.infraction)], l.infraction, { label: 'Infraction' });
  const cInfr = champ('Infraction', infr, { bloc: true });
  infr.addEventListener('change', () => cInfr.erreur(null));
  const lieu = champ('Lieu', saisie(l.lieu, { maxlength: '180' }));
  const euro = (libelle, v) => champ(libelle, champDecimal(v === null || v === undefined ? null : v / 100, { ...EURO, classes: c }));
  const total = euro('Montant', l.montantForfaitaireCentimes);
  const minore = euro('Minoré', l.montantMinoreCentimes);
  const majore = euro('Majoré', l.montantMajoreCentimes);
  const points = champ('Points', champNombre(l.points ?? (r ? null : 0), { classes: c }));
  const aide = h('small');
  const avis = champDate(l.dateAvis || null, () => { cAvis.erreur(null); dire(); }, { label: 'Date de l’avis', max: aujourdhuiIso(), classes: c, chevron: mobile ? 15 : 0, format: jourCourt });
  const cAvis = champ('Date de l’avis', avis, { aide });
  const dire = () => { aide.textContent = avis.lire() ? `Désignation possible jusqu’au ${dateLongue(jourPlus(avis.lire(), delai), { jour: false, annee: false })}` : ''; };
  dire();
  const auj = aujourdhuiIso();
  const regleTotal = () => {
    const f = centimes(total.controle.lire());
    if (f === null || Number.isNaN(f) || f <= 0) return 'Montant invalide.';
    if (f > 10000000) return 'Le montant ne doit pas dépasser 100 000\u00a0€.';
    return null;
  };
  const regleMinore = () => {
    const v = centimes(minore.controle.lire());
    if (v === null) return null;
    if (Number.isNaN(v) || v < 0) return 'Montant invalide.';
    if (v > 10000000) return 'Le montant ne doit pas dépasser 100 000\u00a0€.';
    const f = centimes(total.controle.lire());
    if (f !== null && !Number.isNaN(f) && f > 0 && v > f) return 'Le montant minoré doit être inférieur au montant forfaitaire.';
    return null;
  };
  const regleMajore = () => {
    const v = centimes(majore.controle.lire());
    if (v === null) return null;
    if (Number.isNaN(v) || v < 0) return 'Montant invalide.';
    if (v > 10000000) return 'Le montant ne doit pas dépasser 100 000\u00a0€.';
    const f = centimes(total.controle.lire());
    if (f !== null && !Number.isNaN(f) && f > 0 && v < f) return 'Le montant majoré doit être supérieur au montant forfaitaire.';
    return null;
  };
  const reglePoints = () => {
    const pt = points.controle.lire();
    if (pt === null) return null;
    return Number.isNaN(pt) || pt < 0 || pt > 12 ? 'De 0 à 12.' : null;
  };
  const brancherBlur = (cx, regle) => {
    cx.cible.addEventListener('blur', () => { if (cx.cible.value.trim() !== '') cx.erreur(regle()); });
    cx.cible.addEventListener('input', () => { if (cx.cible.getAttribute('aria-invalid') === 'true') cx.erreur(regle()); else cx.erreur(null); });
  };
  brancherBlur(total, regleTotal);
  brancherBlur(minore, regleMinore);
  brancherBlur(majore, regleMajore);
  brancherBlur(points, reglePoints);
  for (const x of [num, lieu]) x.cible.addEventListener('input', () => x.erreur(null));

  // Véhicule : retrouvé par sa plaque, ou choisi dans la flotte.
  let vehicule = r?.vehicule || null;
  const options = () => refs.vehicules.map((v) => [v.id, `${nomVehicule(v)} · ${v.plaque}`]);
  const prendre = (id) => { vehicule = refs.vehicules.find((v) => v.id === id) || null; cVeh.erreur?.(null); peindreVehicule(); proposer(); };
  const cVeh = h('div');
  function peindreVehicule() {
    enDouceur(cVeh, montrerVehicule);
  }
  function montrerVehicule() {
    if (vehicule && !mobile) {
      const b = h('button fx ac gap-10 mw0 h-42 tl r-13 p-0-8', { 'aria-label': `Véhicule : ${nomVehicule(vehicule)}, ${vehicule.plaque}`, 'aria-haspopup': 'listbox', onClick: () => ouvrirListe(b, options(), vehicule.id, prendre) }, plaque(vehicule, 32),
        h('b grn fw-650', `${nomVehicule(vehicule)}${vehicule.id === r?.vehicule?.id ? ' trouvé' : ''}`));
      const x = champ('Plaque', b, { bloc: true });
      remplir(cVeh, x);
      cVeh.erreur = (m) => x.erreur(m);
      cVeh.focaliser = () => x.focaliser();
      return;
    }
    const inconnue = !vehicule && l.plaque;
    const s = liste(options, vehicule?.id ?? null, prendre, { label: 'Véhicule', vide: 'Choisir un véhicule', classes: `${c} ${inconnue ? 'w' : ''}` });
    const x = champ(mobile ? 'Véhicule' : 'Plaque', s, { aide: inconnue ? h('small', h('span amb', `Plaque lue\u00a0: ${l.plaque}, véhicule inconnu`)) : null });
    remplir(cVeh, x);
    cVeh.erreur = (m) => x.erreur(m);
    cVeh.focaliser = () => x.focaliser();
  }

  // Conducteur retrouvé d'après le véhicule et l'heure.
  let rap = r?.rapprochement || null;
  let tour = 0;
  const carte = h('div vide-cache');
  function peindreConducteur() {
    enDouceur(carte, montrerConducteur);
  }
  function montrerConducteur() {
    const p = personne(rap?.propose);
    const n = rap?.candidats?.length || 0;
    const ou = quand.lire();
    remplir(carte, p ? h('div bg-fff sh-carte r-16 p-11-14 fx ac gap-12', avatar(p, 'w-38 h-38 fs-13'), h('div', h('b fw-650 db', `${nomCourt(p)} conduisait ce véhicule`), h('div mut', typeof ou === 'string' ? phraseConducteur(p, vehicule, ou, { sources: false }) : null)))
      : n > 1 ? h('div bg-fff sh-carte r-16 p-11-14', h('b fw-650 db', titreCandidats(n))) : null);
    onConducteur?.(p, n);
  }
  async function proposer() {
    const moi = tour += 1;
    const ou = quand.lire();
    if (!vehicule || typeof ou !== 'string') { rap = null; peindreConducteur(); return; }
    const x = await proposerConducteurSinistre(vehicule.id, ou).catch(() => null);
    if (moi !== tour) return;
    rap = x?.rapprochement || null;
    peindreConducteur();
  }
  peindreVehicule();
  peindreConducteur();

  const node = mobile
    ? h('div fx col gap-13', num, deux('gap-10', cQuand, cAvis), cInfr, lieu, deux('gap-10', total, minore), deux('gap-10', majore, points), cVeh, carte)
    : h('div fx col gap-13 mw0', deux('gap-12', num, cQuand), cInfr, lieu, h('div gd gc-m4 gap-10', total, minore, majore, points), deux('gap-12', cVeh, cAvis), carte);
  const etat = () => JSON.stringify([num.cible.value, quand.lire(), infr.lire(), lieu.cible.value, ...[total, minore, majore, points].map((x) => x.cible.value), avis.lire(), vehicule?.id]);
  const depart = etat();

  function lire() {
    const erreurs = [];
    const non = (x, texte) => { x.erreur(texte); erreurs.push(x); };
    [num, cQuand, cInfr, total, minore, majore, points, cAvis].forEach((x) => x.erreur(null));
    const p = { numero_avis: num.cible.value.trim(), date_infraction: quand.lire(), infraction: infr.lire(), lieu: lieu.cible.value.trim() || null, date_avis: avis.lire(), points: points.controle.lire() ?? 0, vehicule_id: vehicule?.id ?? null };
    if (p.numero_avis.length < 2) non(num, 'Le numéro d’avis est invalide.');
    if (typeof p.date_infraction !== 'string') non(cQuand, 'La date est invalide.');
    else if (p.date_infraction > maintenant()) non(cQuand, 'La date ne peut pas être dans le futur.');
    if (!p.infraction || p.infraction.length < 2) non(cInfr, 'L’infraction est invalide.');
    const eTotal = regleTotal();
    if (eTotal) non(total, eTotal);
    p.montant_forfaitaire_centimes = centimes(total.controle.lire());
    const eMin = regleMinore();
    if (eMin) non(minore, eMin);
    p.montant_minore_centimes = centimes(minore.controle.lire());
    const eMaj = regleMajore();
    if (eMaj) non(majore, eMaj);
    p.montant_majore_centimes = centimes(majore.controle.lire());
    const ePt = reglePoints();
    if (ePt) non(points, ePt);
    if (!p.date_avis) non(cAvis, 'La date est invalide.');
    else if (p.date_avis > auj) non(cAvis, 'La date ne peut pas être dans le futur.');
    else if (typeof p.date_infraction === 'string' && p.date_avis < p.date_infraction.slice(0, 10)) non(cAvis, 'Vérifiez la date.');
    if (erreurs.length) {
      erreurs[0].focaliser();
      if (erreurs[0].messageErreur) toast('erreur', erreurs[0].messageErreur);
      return null;
    }
    if (r?.fichier) Object.assign(p, { avis_nom: r.fichier.nom, avis_chemin: r.fichier.chemin, avis_miniature: r.fichier.miniature, avis_mime: r.fichier.mime, avis_taille: r.fichier.taille, avis_sha256: r.fichier.sha256 });
    p.lue_automatiquement = Boolean(r?.lueAutomatiquement);
    p.plaque_lue = l.plaque || null;
    p.vitesse = p.infraction === l.infraction ? l.vitesse ?? null : null;
    if (l.dateLimiteMinore && p.date_avis === l.dateAvis) p.date_limite_minore = l.dateLimiteMinore;
    return p;
  }
  /** Valeurs saisies au format de la lecture, pour l'aperçu du téléphone. */
  const valeurs = () => ({ ...(r || {}), vehicule, rapprochement: rap, lecture: { ...l, numeroAvis: num.cible.value.trim(), dateInfraction: typeof quand.lire() === 'string' ? quand.lire() : null, infraction: infr.lire(), lieu: lieu.cible.value.trim(), dateAvis: avis.lire(), points: points.controle.lire() ?? 0,
    montantForfaitaireCentimes: centimes(total.controle.lire()), montantMinoreCentimes: centimes(minore.controle.lire()), montantMajoreCentimes: centimes(majore.controle.lire()) } });
  const map = { numero_avis: num, date_infraction: cQuand, infraction: cInfr, lieu, montant_forfaitaire_centimes: total, montant_minore_centimes: minore, montant_majore_centimes: majore, points, date_avis: cAvis, vehicule_id: cVeh };
  return { node, lire, valeurs, map, modifie: () => etat() !== depart, focaliser: () => num.focaliser() };
}

export async function enregistrerAmende(p) {
  const { amende } = await createAmende(p);
  toast('reussite', 'Amende enregistrée', [court(amende.infraction), montant(amende.montantForfaitaireCentimes)].join(' · '));
  signaler('sinistres');
  return amende;
}

/** Avis lu à vérifier, ou saisie à la main. */
export async function ouvrirNouvelleAmende(r = null, apres = null) {
  let refs;
  try { refs = await refsAmende(); } catch { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
  const mobile = isMobileViewport();
  const f = formulaireAmende(refs, r);
  let faite = null;
  const lue = r?.lueAutomatiquement;
  const barreLim = r?.lectureLimitee ? barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. L’avis est gardé.' }) : null;
  const contenu = barreLim ? h('div fx col gap-12', barreLim, f.node) : f.node;
  const o = feuille({
    titre: 'Nouvelle amende', sous: lue ? h('span grn fw-650', 'Avis lu automatiquement, vérifiez avant d’enregistrer') : h('span', 'Saisie manuelle'), largeur: r ? 'w-900' : 'w-640', haute: 'haute-792',
    corps: mobile ? contenu : r ? h('div gd gc-270-1fr gap-24', h('div r-18 bg-E6EBF3 fx col ac jc gap-22 ovh', apercuAvis(r), h('button soft bg-fff', { onClick: () => choisirFichier(async (x) => { const n = await lireAvis(x); if (n) { o.fermer(); ouvrirNouvelleAmende(n, apres); } }) }, 'Changer de fichier')), contenu) : contenu,
    action: mobile ? 'Enregistrer' : 'Enregistrer l’amende', modifie: () => Boolean(r) || f.modifie(), objet: 'cette amende', defaut: 'Impossible d’enregistrer l’amende.',
    champs: f.map,
    enregistrer: { lire: f.lire, envoyer: async (p) => { faite = await enregistrerAmende(p); }, apres: () => apres?.(faite) },
  });
  if (!mobile && !r) f.focaliser();
}

/** Correction d'un avis lu, sur le téléphone. */
export async function ouvrirCorrectionAvis(r, suite) {
  const refs = await refsAmende().catch(() => null);
  if (!refs) { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
  const f = formulaireAmende(refs, r);
  feuille({ titre: 'Corriger', sous: 'Nouvelle amende', haute: 'haute-792', corps: f.node, action: 'Enregistrer', modifie: f.modifie, objet: 'cette amende', enregistrer: { lire: f.lire, envoyer: async () => suite(f.valeurs(), f.lire()) } });
}

// ------------------------------------------------------------------ Désigner (135, 144)

async function copier(texte, bouton, icone = null) {
  try {
    await navigator.clipboard.writeText(texte);
    if (icone) { remplir(bouton, ico('coche', 20, 2.6)); } else bouton.lastChild.textContent = 'Copié';
    toast('reussite', 'Copié');
  } catch { toast('erreur', 'Impossible de copier.'); return; }
  setTimeout(() => { if (icone) remplir(bouton, ico(icone, 20, 2)); else bouton.lastChild.textContent = bouton.dataset.texte; }, 1600);
}

/** Prépare la désignation à recopier sur le site officiel, puis l'enregistre. */
export async function ouvrirDesigner(a, conducteurId, { apres = null } = {}) {
  let d;
  try {
    d = await preparerDesignation(a.id, conducteurId);
    if (conducteurId && a.conducteur?.id !== conducteurId) { await choisirConducteurAmende(a.id, conducteurId); signaler('sinistres'); }
  } catch (err) { toast('erreur', err?.message || 'Impossible de préparer la désignation.'); return; }
  const mobile = isMobileViewport();
  const c = d.conducteur;
  const manque = new Set(d.manquants);
  const site = d.regles.libelleSiteDesignation;
  const qui = nomCourt(c);
  const permis = [(c.categoriesPermis || []).join(', '), c.permisDelivreLe ? dateChiffres(c.permisDelivreLe) : null, c.permisAutorite].filter(Boolean).join(' · ');
  const naissance = [c.dateNaissance ? dateChiffres(c.dateNaissance) : null, c.lieuNaissance].filter(Boolean).join(' · ');
  const lignes = [
    ['N° de l’avis', 'N° de l’avis', d.numeroAvis, false], mobile ? null : ['Date de l’infraction', '', dateHeureChiffres(d.dateInfraction), false],
    ['Nom et prénom', 'Nom', `${String(c.nom).toUpperCase()} ${c.prenom}`, false], ['Date et lieu de naissance', 'Naissance', naissance, manque.has('dateNaissance') || manque.has('lieuNaissance')],
    ['Adresse', 'Adresse', c.adressePostale, manque.has('adressePostale')], ['N° de permis', 'N° de permis', c.permisNumero, manque.has('permisNumero')],
    ['Catégorie et délivrance', 'Délivré le', mobile ? (c.permisDelivreLe ? dateChiffres(c.permisDelivreLe) : null) : permis, manque.has('permisDelivreLe')],
  ].filter(Boolean);
  const tout = [`N° avis : ${d.numeroAvis}`, `Date : ${dateHeureChiffres(d.dateInfraction)}`, `Conducteur : ${String(c.nom).toUpperCase()} ${c.prenom}`, naissance && `Naissance : ${naissance}`, c.adressePostale && `Adresse : ${c.adressePostale}`, c.permisNumero && `Permis : ${c.permisNumero}`, permis && `Délivrance : ${permis}`].filter(Boolean).join('\n');
  const completer = () => ouvrirDesignation(c, c, { apres: () => { o.fermer(); ouvrirDesigner(a, c.id, { apres }); } });
  const bTout = h(mobile ? 'button b h-48 r-24' : 'button soft', { data: { texte: 'Tout copier' }, onClick: () => copier(tout, bTout) }, h('span', 'Tout copier'));
  const texteLigne = (v, x) => (x ? h('span amb', 'À compléter sur la fiche') : v);
  let confirme = mobile;
  let prevenir = d.prevenirParDefaut !== false;
  const basculer = (v) => { prevenir = v; };
  const o = feuille({
    titre: `Désigner ${qui}`, sous: sousAmende(a), droite: avatar(c, 'w-46 h-46 fs-16'), largeur: 'w-800', haute: 'haute-780', plusTard: 'Plus tard',
    corps: mobile ? [
      h('div bg-fff r-18 sh-carte p-2-16', lignes.map(([, nom, v, x], i) => {
        const b = x ? h('button lk', { onClick: completer }, 'Compléter') : h('button blu fx p-10 mr-n10', { 'aria-label': `Copier : ${nom}`, onClick: () => copier(v, b, 'copier') }, ico('copier', 20, 2));
        return [i ? hr() : null, h('div fx ac gap-10 mnh-53', h('span f1 mw0', h('span mut fs-13 db', nom), h('b fw-600', texteLigne(v, x))), h('b fw-600 nw tr', b))];
      })),
      deux('gap-10', bTout, lienSite('b h-48 r-24', site, d.regles.urlDesignation)), ligneInter(`Prévenir ${c.prenom}`, 'Application et e-mail', prevenir, basculer),
    ] : [
      h('div fx ac gap-0b mw0', h('span fx ac gap-9 f1', h('span ck on fs-12 fw-700', ico('coche', 14, 3)), h('b fw-650 fs-13_5', 'Vérifier')), h('span fx ac gap-9 f1', h('span ck k fs-12 fw-700', '2'), h('b fw-650 fs-13_5', `Désigner sur ${site}`)), h('span fx ac gap-9 f1', h('span ck fs-12 fw-700 c-5A5C63', '3'), h('span mut fw-500 fs-13_5', 'Confirmer ici'))),
      h('div bg-fff r-18 sh-carte p-4-16 gd gc-1fr-1fr cg-34', lignes.map(([nom, , v, x]) => {
        const b = x ? h('button soft', { onClick: completer }, 'Compléter') : h('button soft fx ac gap-6', { 'aria-label': `Copier : ${nom}`, data: { texte: 'Copier' }, onClick: () => copier(v, b) }, ico('copier', 14, 2), h('span', 'Copier'));
        return h('div fx ac gap-12 mnh-48 mw0', h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', { title: x ? null : v }, texteLigne(v, x)), h('span mut fs-12', nom)), h('span fw-600 nw fx ac gap-10', b));
      }), h('div fx ac je gap-8', bTout, lienSite('go', `Ouvrir ${site}`, d.regles.urlDesignation))),
      h('div mut fs-12_5', `Ces données viennent de la fiche de ${c.prenom}. Elles ne sont visibles que par les gestionnaires, et ${c.prenom} les voit dans ses réglages.`),
      deux('gap-12', ligneInter(`J’ai désigné ${qui} sur ${site}`, `Le ${dateLongue(aujourdhuiIso(), { jour: false })}`, false, (v) => { confirme = v; o.bouton.disabled = !v; }), ligneInter(`Prévenir ${c.prenom}`, 'Dans son application et par e-mail', prevenir, basculer)),
    ],
    action: mobile ? 'C’est fait, je l’ai désigné' : 'Confirmer la désignation', desactive: !mobile, defaut: 'Impossible de confirmer.',
    enregistrer: {
      lire: () => (confirme ? {} : null),
      envoyer: async () => { await designerAmende({ id: a.id, conducteur_id: c.id, designee_le: aujourdhuiIso(), prevenir_conducteur: prevenir }); toast('reussite', 'Amende désignée', `${qui} · ${court(a.infraction)}`); signaler('sinistres', 'conducteurs'); },
      apres,
    },
  });
}

// ------------------------------------------------------------------ Payer (136, 146)

export async function ouvrirPayer(a, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const auj = aujourdhuiIso();
  const tot = { minore: a.montantMinoreCentimes, forfaitaire: a.montantForfaitaireCentimes, majore: a.montantMajoreCentimes };
  const aTemps = tot.minore && (!a.dateLimiteMinore || a.dateLimiteMinore >= auj);
  let quoi = aTemps ? 'minore' : 'forfaitaire';
  const e = (x) => montant(tot[x]);
  const options = (mobile ? [['minore', `Minoré ${e('minore')}`], ['forfaitaire', e('forfaitaire')], ['majore', 'Majoré']] : [['minore', `Minoré · ${e('minore')}`], ['forfaitaire', `Forfaitaire · ${e('forfaitaire')}`], ['majore', `Majoré · ${e('majore')}`], [AUTRE, 'Autre']]).filter(([k]) => k === AUTRE || tot[k]);
  const autre = champ('Montant payé', champDecimal(null, { ...EURO, classes: taille(), attrs: { placeholder: '0,00\u00a0€' } }));
  autre.cible.addEventListener('input', () => autre.erreur(null));
  const zoneAutre = h('div vide-cache');
  const c = choix(options, quoi, (v) => { quoi = v; remplir(zoneAutre, v === AUTRE ? autre : null); if (v === AUTRE) autre.focaliser(); }, mobile ? { ...CHOIX_M(options.length), label: 'Montant payé' } : { colonnes: `repeat(${options.length}, auto)`, label: 'Montant payé' });
  const date = dateFeuille(mobile ? 'Date' : 'Date du paiement', auj);
  const deja = mobile ? [] : ((await donnees.amendes().catch(() => null))?.amendes || []).map((x) => x.payeeMoyen);
  const moyen = listeLibre([CARTE, ...deja], CARTE, { label: 'Moyen', attrs: { maxlength: '80' } });
  const j = pieces({ texte: 'Glissez la confirmation de paiement.', bouton: 'Joindre la confirmation', max: 1 });
  let couts = Boolean(a.vehicule);
  feuille({
    titre: mobile ? 'Paiement' : 'Enregistrer le paiement', sous: [mobile ? court(a.infraction) : sansSeuil(a.infraction), a.vehicule ? nomVehicule(a.vehicule) : null].filter(Boolean).join(' · '), droite: plaqueDe(a.vehicule), largeur: 'w-680', haute: 'haute-664',
    corps: mobile ? [h('div fn', c), date, j, ligneInter('Ajouter aux coûts', 'Catégorie « Amendes »', couts, (v) => { couts = v; }), h('div nb k-b', h('span c-0058D6 fx fn', ico('info', 20, 2)), h('span f1 mw0', 'Une amende ne peut pas être retenue sur le salaire.'))] : [
      champ('Montant payé', c, { bloc: true }), zoneAutre, aTemps && a.dateLimiteMinore ? h('div mut mt-n8', `Le montant minoré s’applique jusqu’au ${dateLongue(a.dateLimiteMinore, { jour: false, annee: false })}.`) : null,
      deux('gap-12', date, champ('Moyen', moyen, { bloc: true })), champ('Justificatif (facultatif)', j, { bloc: true }),
      ligneInter(a.vehicule ? `Ajouter aux coûts du ${nomVehicule(a.vehicule)}` : 'Ajouter aux coûts', 'Catégorie « Amendes »', couts, (v) => { couts = v; }),
      h('div nb k-b', h('span c-0058D6 fx fn', ico('info', 20, 2)), h('span f1 mw0', h('b fw-650 db', 'À savoir'), 'En France, une amende ne peut pas être retenue sur le salaire du conducteur.')),
    ],
    gauche: a.regles?.urlPaiement ? lienSite('lk', `Ouvrir ${a.regles.libelleSitePaiement}`, a.regles.urlPaiement) : null, action: 'Enregistrer', objet: 'ce paiement', modifie: () => j.fichiers.length > 0 || quoi === AUTRE, defaut: 'Impossible d’enregistrer le paiement.',
    champs: { montant_centimes: autre, payee_le: date },
    enregistrer: {
      lire: () => {
        const dPay = date.controle.lire();
        const jourInfr = String(a.dateInfraction || '').slice(0, 10);
        if (dPay > auj) { date.erreur('La date ne peut pas être dans le futur.'); date.focaliser(); toast('erreur', 'La date ne peut pas être dans le futur.'); return null; }
        if (jourInfr && dPay < jourInfr) { date.erreur('Vérifiez la date.'); date.focaliser(); toast('erreur', 'Vérifiez la date.'); return null; }
        const m = quoi === AUTRE ? centimes(autre.controle.lire()) : tot[quoi];
        if (!(m > 0)) { autre.erreur('Saisissez un montant supérieur à 0\u00a0€.'); autre.focaliser(); toast('erreur', 'Saisissez un montant supérieur à 0\u00a0€.'); return null; }
        if (m > 10000000) { autre.erreur('Le montant ne doit pas dépasser 100 000\u00a0€.'); autre.focaliser(); toast('erreur', 'Le montant ne doit pas dépasser 100 000\u00a0€.'); return null; }
        return { m };
      },
      envoyer: async ({ m }) => { await payerAmende(formData({ id: a.id, montant_centimes: String(m), payee_le: date.controle.lire(), moyen: moyen.lire(), ajouter_couts: couts ? '1' : '0', justificatif: j.fichiers[0] })); toast('reussite', 'Paiement enregistré', montant(m)); signaler('sinistres', ...(couts ? ['couts'] : [])); },
      apres,
    },
  });
}

// ------------------------------------------------------------------ Contester (137, 287)

export function ouvrirContester(a, { apres = null } = {}) {
  const mobile = isMobileViewport();
  let motif = 'plaque_usurpee';
  const m = choix(MOTIFS_CONTESTATION.map(([k, long, cr]) => [k, mobile ? cr : long]), motif, (v) => { motif = v; }, mobile ? { ...CHOIX_M(4), label: 'Motif' } : { colonnes: 'repeat(4, auto)', label: 'Motif' });
  const texte = h(`textarea ${mobile ? 'h-92 fs-16' : 'h-72'}`, { 'aria-label': 'Explication', maxlength: '500' });
  const date = dateFeuille('Envoyée le', aujourdhuiIso());
  const ref = champ(mobile ? 'Référence' : 'Référence de la contestation', saisie('', { maxlength: '80' }));
  const j = pieces({ texte: 'Courrier, devis, facture. 5 fichiers au plus.', bouton: 'Joindre une pièce' });
  const url = a.regles?.urlDesignation;
  const site = url ? `Ouvrir ${a.regles.libelleSiteDesignation}` : '';
  feuille({
    titre: 'Contester l’amende', sous: sousAmende(a), droite: plaqueDe(a.vehicule), largeur: 'w-680', haute: 'haute-724',
    corps: mobile ? [h('div fn', m), champ('Explication', texte), deux('gap-10', date, ref), j, url ? lienSite('lk fs-15 h-30 mt-5 tc', site, url) : null] : [champ('Motif', m, { bloc: true }), champ('Explication', texte), deux('gap-12', date, ref), champ('Pièces envoyées (facultatif)', j, { bloc: true })],
    gauche: url ? lienSite('lk', site, url) : null, action: 'Enregistrer la contestation', objet: 'cette contestation', modifie: () => Boolean(texte.value.trim() || ref.cible.value.trim() || j.fichiers.length), defaut: 'Impossible d’enregistrer la contestation.',
    champs: { envoyee_le: date, reference: ref },
    enregistrer: {
      lire: () => {
        const dEnv = date.controle.lire();
        const jourInfr = String(a.dateInfraction || '').slice(0, 10);
        if (dEnv > aujourdhuiIso()) { date.erreur('La date ne peut pas être dans le futur.'); date.focaliser(); toast('erreur', 'La date ne peut pas être dans le futur.'); return null; }
        if (jourInfr && dEnv < jourInfr) { date.erreur('Vérifiez la date.'); date.focaliser(); toast('erreur', 'Vérifiez la date.'); return null; }
        return {};
      },
      envoyer: async () => {
        const d = formData({ id: a.id, motif, explication: texte.value.trim(), envoyee_le: date.controle.lire(), reference: ref.cible.value.trim() });
        j.fichiers.forEach((f) => d.append('pieces[]', f));
        await contesterAmende(d);
        toast('reussite', 'Contestation enregistrée', court(a.infraction));
        signaler('sinistres');
      },
      apres,
    },
  });
}

// ------------------------------------------------------------------ Déclarer un sinistre (138, 284)

export async function ouvrirSinistre(apres = null) {
  let vehicules;
  let equipe;
  try { [vehicules, equipe] = await Promise.all([donnees.vehicules(), conducteursActifs()]); } catch { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); return; }
  const mobile = isMobileViewport();
  const c = taille();
  let type = 'accrochage';
  let resp = 'a_determiner';
  let autre = false;
  let blesses = false;
  let choisi = false; // conducteur choisi à la main
  const photos = [];
  const constat = [];
  const types = mobile ? liste(TYPES_SINISTRE, type, (v) => { type = v; }, { label: 'Type', classes: c }) : choix(TYPES_SINISTRE, type, (v) => { type = v; }, { colonnes: 'repeat(6, auto)', label: 'Type' });
  const quand = champDateHeure(maintenant(), () => { cQuand.erreur(null); proposer(); }, { label: mobile ? 'Date' : 'Date et heure', max: maintenant(), classes: c });
  const cQuand = champ(mobile ? 'Date' : 'Date et heure', quand);
  const lieu = champ('Lieu', saisie('', { maxlength: '180' }));
  const veh = liste(vehicules.map((v) => [v.id, mobile ? nomVehicule(v) : `${nomVehicule(v)} · ${v.plaque}`]), null, () => { cVeh.erreur(null); proposer(); }, { label: 'Véhicule', vide: 'Choisir', classes: c });
  const cVeh = champ('Véhicule', veh);
  const aide = h('small vide-cache');
  const cond = liste(equipe.map((u) => [u.id, nomCourt(u)]), null, () => { choisi = true; aide.textContent = ''; }, { label: 'Conducteur', vide: 'Choisir', classes: c });
  const cCond = champ('Conducteur', cond, { aide: mobile ? null : aide });
  let tour = 0;
  async function proposer() {
    const moi = tour += 1;
    const ou = quand.lire();
    if (choisi || !veh.lire() || typeof ou !== 'string') return;
    const p = (await proposerConducteurSinistre(veh.lire(), ou).catch(() => null))?.rapprochement?.propose;
    if (moi !== tour || choisi) return;
    const connu = p && equipe.some((u) => u.id === p.conducteurId);
    cond.definir(connu ? p.conducteurId : null);
    aide.textContent = connu && /affect/i.test(`${p.raison}${p.creneau}`) ? `D’après l’affectation du ${dateLongue(ou, { jour: false, annee: false })}` : '';
  }
  const ouiNon = (label, valeur, onChange) => choix([['1', 'Oui'], ['0', 'Non']], valeur ? '1' : '0', (v) => onChange(v === '1'), { colonnes: 'repeat(2, auto)', label });
  const r = mobile ? liste(RESPONSABILITES, resp, (v) => { resp = v; }, { label: 'Responsabilité', classes: c }) : choix(RESPONSABILITES, resp, (v) => { resp = v; }, { colonnes: 'repeat(4, auto)', label: 'Responsabilité' });

  const ajouter = (liste2, max, l) => {
    for (const f of l) { if (liste2.length >= max) { toast('info', `${max} fichiers au plus.`); break; } if (verifie(f, mobile, liste2 === photos ? /jpe?g|png/i : null)) liste2.push(f); }
    peindre();
  };
  const choisirPhotos = () => choisirFichier((l) => ajouter(photos, 10, l), { plusieurs: true });
  const choisirConstat = () => choisirFichier((l) => ajouter(constat, 2, l), { plusieurs: true });
  const zonePhotos = h('div fx ac gap-8 mw0 wrap');
  const zoneConstat = h('div fx col gap-8');
  const joindre = h('span mut nw');
  function vignettePhoto(f, i) {
    const img = h('img photo w-64 h-64 r-16', { alt: '' });
    const url = URL.createObjectURL(f);
    img.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
    img.src = url;
    return h('button w-64 h-64 r-16 ovh fn p-0', { 'aria-label': `Retirer la photo ${i + 1}`, title: 'Retirer', onClick: () => { photos.splice(i, 1); peindre(); } }, img);
  }
  function peindre() {
    if (mobile) {
      const t = [photos.length ? `${photos.length} photo${photos.length > 1 ? 's' : ''}` : null, constat.length ? 'le constat' : null].filter(Boolean).join(' et ');
      joindre.textContent = t || 'Facultatif';
      return;
    }
    remplir(zonePhotos, photos.map(vignettePhoto), photos.length < 10 ? h('button w-64 h-64 r-16 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 c-0A62E6 fx ac jc fn', { 'aria-label': 'Ajouter une photo', onClick: choisirPhotos }, ico('plus', 22, 2.4)) : null);
    remplir(zoneConstat, constat.length ? constat.map((f, i) => h('div h-52 r-14 bg-fff sh-0-0-0-1-n14 p-0-9-0-10 fx ac gap-11', badgeFichier(f.type), h('span f1 mw0 nw ovh ell c-16171A fs-14', h('b fw-600', f.name), ' ', h('span mut fw-500', poidsFichier(f.size))),
      h('button au-survol mut fx', { 'aria-label': `Retirer ${f.name}`, onClick: () => { constat.splice(i, 1); peindre(); } }, ico('croix', 14, 2.4)), i === constat.length - 1 && constat.length < 2 ? h('button soft', { onClick: choisirConstat }, 'Ajouter') : null))
      : brancherDepot(h('div mnh-48 r-14 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 p-6-7-6-14 fx ac gap-12 c-3B3E45 fw-500 fs-13_5 depot-ligne', h('span f1', 'Photo ou scan du constat, recto et verso.'), h('button soft bg-fff h-34 r-17', { onClick: choisirConstat }, 'Choisir')), (l) => ajouter(constat, 2, l)));
  }
  peindre();
  if (!mobile) brancherDepot(zonePhotos, (l) => ajouter(photos, 10, l));
  const ligneM = (texte, label, onChange) => h('div fx ac gap-10 mnh-50', h('span f1 mw0', texte), h('b fw-600 nw tr fx', interrupteur(false, onChange, label)));
  const joindreM = () => actionsBas('Photos et constat', null, [
    { icone: 'appareil-photo', label: 'Ajouter une photo', action: choisirPhotos }, { icone: 'envoyer-fichier', label: 'Constat amiable', action: choisirConstat },
    photos.length || constat.length ? { icone: 'croix', label: 'Retirer', action: () => { photos.length = 0; constat.length = 0; peindre(); } } : null].filter(Boolean));
  let fait = null;
  feuille({
    titre: 'Déclarer un sinistre', largeur: 'w-860', haute: 'haute-780',
    corps: mobile ? [champ('Type', types), deux('gap-10', cVeh, cCond), deux('gap-10', cQuand, lieu), champ('Responsabilité', r),
      h('div bg-fff r-18 sh-carte p-2-16', ligneM('Autre véhicule', 'Autre véhicule', (v) => { autre = v; }), hr(), ligneM('Des blessés', 'Des blessés', (v) => { blesses = v; })),
      h('button sl h-52 r-16 fs-16 js', { onClick: joindreM }, h('span blu fx', ico('appareil-photo', 20, 2)), h('span f1', 'Photos et constat'), joindre)] : [
      champ('Type', types, { bloc: true }), deux('gap-12', cQuand, lieu), deux('gap-12', cVeh, cCond),
      h('div gd gc-1fr-1fr-2_6fr gap-12', champ('Autre véhicule', ouiNon('Autre véhicule', false, (v) => { autre = v; }), { bloc: true }), champ('Des blessés', ouiNon('Des blessés', false, (v) => { blesses = v; }), { bloc: true }), champ('Responsabilité', r, { bloc: true })),
      deux('gap-16', h('div', h('div fl mb-7', 'Photos (jusqu’à 10)'), zonePhotos), champ('Constat amiable', zoneConstat, { bloc: true })),
      h('div nb k-a', h('span c-8F5200 fx fn', ico('horloge', 20, 2)), h('span f1 mw0', 'À déclarer à l’assureur sous 5 jours ouvrés (2 pour un vol).')),
    ],
    action: 'Déclarer', objet: 'ce sinistre', modifie: () => Boolean(veh.lire() || lieu.cible.value.trim() || photos.length || constat.length), defaut: 'Impossible de déclarer le sinistre.',
    champs: { vehicule_id: cVeh, date_sinistre: cQuand, lieu },
    enregistrer: {
      lire: () => {
        const e = [];
        if (!veh.lire()) { cVeh.erreur('Choisissez le véhicule concerné.'); e.push(cVeh); }
        const q = quand.lire();
        if (typeof q !== 'string') { cQuand.erreur('La date est invalide.'); e.push(cQuand); } else if (q > maintenant()) { cQuand.erreur('La date ne peut pas être dans le futur.'); e.push(cQuand); }
        if (e.length) { e[0].focaliser(); if (e[0].messageErreur) toast('erreur', e[0].messageErreur); return null; }
        return { q };
      },
      envoyer: async ({ q }) => {
        const d = formData({ type, date_sinistre: q, lieu: lieu.cible.value.trim(), vehicule_id: veh.lire(), conducteur_id: cond.lire(), autre_vehicule: autre ? '1' : '0', blesses: blesses ? '1' : '0', responsabilite: resp });
        photos.forEach((f) => d.append('photos[]', f));
        constat.forEach((f) => d.append('constat[]', f));
        fait = (await createSinistre(d)).sinistre;
        toast('reussite', 'Sinistre déclaré', sousSinistre(fait));
        signaler('sinistres');
      },
      apres: () => apres?.(fait),
    },
  });
}

// ------------------------------------------------------------------ Suivi d'un sinistre (139, 266, 267, 285, 286)

export function ouvrirDeclare(s, assureur, { apres = null } = {}) {
  const date = dateFeuille('Date de déclaration', aujourdhuiIso());
  const num = champ('N° de dossier (facultatif)', saisie(s.numeroDossier, { maxlength: '80' }));
  const ass = assureur?.nom ? h('div mut fs-14 mt-n4', `Assureur\u00a0: ${assureur.nom}${assureur.contrat ? ` · contrat ${assureur.contrat}` : ''}`) : null;
  feuille({
    titre: 'Déclaré à l’assureur', sous: sousSinistre(s), droite: plaqueDe(s.vehicule), largeur: 'w-560', haute: '', corps: [ass, deux('gap-12', date, num)], corpsM: [ass, date, num], action: 'C’est déclaré', objet: 'cette déclaration', modifie: () => Boolean(num.cible.value.trim()), defaut: 'Impossible d’enregistrer.',
    champs: { date_declaration: date, numero_dossier: num },
    enregistrer: {
      lire: () => {
        const dDecl = date.controle.lire();
        const jourSin = String(s.dateSinistre || '').slice(0, 10);
        if (dDecl > aujourdhuiIso()) { date.erreur('La date ne peut pas être dans le futur.'); date.focaliser(); toast('erreur', 'La date ne peut pas être dans le futur.'); return null; }
        if (jourSin && dDecl < jourSin) { date.erreur('Vérifiez la date.'); date.focaliser(); toast('erreur', 'Vérifiez la date.'); return null; }
        return {};
      },
      envoyer: async () => { await declarerSinistreAssureur({ id: s.id, date_declaration: date.controle.lire(), numero_dossier: num.cible.value.trim() || null }); toast('reussite', 'Déclaré à l’assureur', sousSinistre(s)); signaler('sinistres'); }, apres },
  });
}

export function ouvrirEtape(s, { apres = null } = {}) {
  const nom = champ('Étape', saisie('', { maxlength: '180', placeholder: 'Expertise, Réparation…' }));
  nom.cible.addEventListener('input', () => nom.erreur(null));
  const date = dateFeuille('Date', aujourdhuiIso(), { max: null });
  const note = champ('Note (facultatif)', saisie('', { maxlength: '255' }));
  const j = pieces({ texte: 'Courrier, devis, facture. 5 fichiers au plus.', bouton: 'Joindre une pièce' });
  feuille({
    titre: 'Ajouter une étape', sous: sousSinistre(s), droite: plaqueDe(s.vehicule), largeur: 'w-560', haute: 'haute-644', corps: [nom, deux('gap-12', date, note), champ('Pièces (facultatif)', j, { bloc: true })], corpsM: [nom, date, note, j], action: 'Ajouter l’étape', focus: true,
    objet: 'cette étape', modifie: () => Boolean(nom.cible.value.trim() || note.cible.value.trim() || j.fichiers.length), defaut: 'Impossible d’ajouter l’étape.',
    champs: { libelle: nom, date_etape: date, note },
    enregistrer: {
      lire: () => { if (nom.cible.value.trim().length < 2) { nom.erreur('Le libellé de l’étape est invalide.'); nom.focaliser(); toast('erreur', 'Le libellé de l’étape est invalide.'); return null; } return {}; },
      envoyer: async () => {
        // Une date à venir est un rendez-vous : l'étape reste à faire dans le suivi.
        const d = formData({ sinistre_id: s.id, libelle: nom.cible.value.trim(), date_etape: date.controle.lire(), note: note.cible.value.trim(), statut: date.controle.lire() > aujourdhuiIso() ? 'a_faire' : 'fait' });
        j.fichiers.forEach((f) => d.append('pieces[]', f));
        await addEtapeSinistre(d);
        toast('reussite', 'Étape ajoutée', nom.cible.value.trim());
        signaler('sinistres');
      },
      apres,
    },
  });
}

/** Tiers, description et devis, une fois le sinistre déclaré. */
export function ouvrirCompleter(s, { apres = null } = {}) {
  const tiers = champ('Tiers (facultatif)', saisie(s.tiersInfo, { maxlength: '200', placeholder: 'Peugeot 208 · AB-512-QL · assuré MAAF' }));
  const texte = h(`textarea ${isMobileViewport() ? 'h-92 fs-16' : 'h-72'}`, { 'aria-label': 'Description', maxlength: '1000' }, s.description || '');
  const cTexte = champ('Description (facultatif)', texte);
  const devis = champ('Devis du garage (facultatif)', champDecimal(s.devisCentimes === null ? null : s.devisCentimes / 100, { ...EURO, classes: taille() }));
  const regleDevis = () => {
    const m = centimes(devis.controle.lire());
    if (m === null) return null;
    if (Number.isNaN(m) || m < 0) return 'Montant invalide.';
    if (m > 50000000) return 'Le montant ne doit pas dépasser 500 000\u00a0€.';
    return null;
  };
  devis.cible.addEventListener('blur', () => { if (devis.cible.value.trim() !== '') devis.erreur(regleDevis()); });
  devis.cible.addEventListener('input', () => devis.erreur(null));
  const etat = () => JSON.stringify([tiers.cible.value, texte.value, devis.cible.value]);
  const depart = etat();
  feuille({
    titre: 'Compléter', sous: sousSinistre(s), droite: plaqueDe(s.vehicule), largeur: 'w-560', haute: '', corps: [tiers, cTexte, devis], action: 'Enregistrer', focus: true, objet: 'ce sinistre', modifie: () => etat() !== depart, defaut: 'Impossible d’enregistrer.',
    champs: { tiers_info: tiers, description: cTexte, devis_centimes: devis },
    enregistrer: {
      lire: () => {
        const e = regleDevis();
        if (e) { devis.erreur(e); devis.focaliser(); toast('erreur', e); return null; }
        return { m: centimes(devis.controle.lire()) };
      },
      envoyer: async ({ m }) => { await completerSinistre({ id: s.id, tiers_info: tiers.cible.value.trim() || null, description: texte.value.trim() || null, devis_centimes: m }); toast('reussite', 'Sinistre enregistré', sousSinistre(s)); signaler('sinistres'); },
      apres,
    },
  });
}

export function ouvrirClore(s, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const euro = (libelle, v) => { const x = champ(libelle, champDecimal(v === null || v === undefined ? null : v / 100, { suffixe: '\u00a0€', rond: mobile, classes: taille() })); x.cible.addEventListener('input', () => { x.erreur(null); calculer(); }); return x; };
  const cout = euro(mobile ? 'Réparations' : 'Coût total des réparations', s.devisCentimes ?? 0);
  const remb = euro(mobile ? 'Remboursé' : 'Remboursé par l’assureur', 0);
  const fran = euro('Franchise payée', s.franchiseCentimes);
  const date = dateFeuille(mobile ? 'Clos le' : 'Date de clôture', aujourdhuiIso());
  const j = pieces({ texte: 'Glissez la facture et le courrier de l’assureur.', bouton: 'Joindre la facture' });
  const tR = h('div grand fs-23 mt-6');
  const tA = h('div grand fs-23 mt-6');
  const tC = mobile ? h('span grand fs-22') : h('div grand red fs-23 mt-6');
  const ajout = h('b fw-650 db fs-14');
  let couts = true;
  let reste = 0;
  const val = (x) => { const n = centimes(x.controle.lire()); return Number.isNaN(n) ? NaN : n ?? 0; };
  function calculer() {
    const [a, b] = [val(cout) || 0, val(remb) || 0];
    reste = Math.max(0, a - b);
    tR.textContent = euros(a);
    tA.textContent = `−\u00a0${euros(b)}`;
    tC.textContent = euros(reste);
    ajout.textContent = `Ajouter ${euros(reste)} aux coûts${mobile ? '' : ` du ${nomVehicule(s.vehicule)}`}`;
  }
  calculer();
  const inter = ligneInter(ajout, 'Catégorie « Sinistres »', true, (v) => { couts = v; });
  feuille({
    titre: 'Clore le sinistre', sous: sousSinistre(s), droite: plaqueDe(s.vehicule), largeur: 'w-680', haute: 'haute-724',
    corps: mobile ? [deux('gap-10', cout, remb), deux('gap-10', fran, date), h('div bg-fff r-18 sh-carte p-2-16', h('div fx ac gap-10 mnh-58', { 'aria-live': 'polite' }, h('span f1 mw0', 'Reste à charge'), h('b fw-600 nw tr', tC))), j, inter] : [
      h('div gd gc-m3 gap-12', cout, remb, fran), date, h('div bg-fff r-18 sh-carte p-14-18 gd gc-x3', { 'aria-live': 'polite' }, [['Réparations', tR], ['Assureur', tA], ['Reste à charge', tC]].map(([t, v]) => h('div', h('div mut', t), v))),
      champ('Factures et courrier de l’assureur (facultatif)', j, { bloc: true }), inter],
    action: 'Clore le sinistre', objet: 'cette clôture', modifie: () => j.fichiers.length > 0 || val(remb) > 0, defaut: 'Impossible de clore le sinistre.',
    champs: { cout_reparations_centimes: cout, remboursement_centimes: remb, franchise_centimes: fran, cloture_le: date },
    enregistrer: {
      lire: () => {
        const errs = [];
        const check = (x, max, msgMax) => {
          const n = val(x);
          if (Number.isNaN(n) || n < 0) { x.erreur('Montant invalide.'); errs.push(x); }
          else if (n > max) { x.erreur(msgMax); errs.push(x); }
        };
        check(cout, 50000000, 'Le montant ne doit pas dépasser 500 000\u00a0€.');
        check(remb, 50000000, 'Le montant ne doit pas dépasser 500 000\u00a0€.');
        check(fran, 10000000, 'La franchise ne doit pas dépasser 100 000\u00a0€.');
        const dClot = date.controle.lire();
        const jourSin = String(s.dateSinistre || '').slice(0, 10);
        if (dClot > aujourdhuiIso()) { date.erreur('La date ne peut pas être dans le futur.'); errs.push(date); }
        else if (jourSin && dClot < jourSin) { date.erreur('Vérifiez la date.'); errs.push(date); }
        if (errs.length) { errs[0].focaliser(); if (errs[0].messageErreur) toast('erreur', errs[0].messageErreur); return null; }
        return {};
      },
      envoyer: async () => {
        const d = formData({ id: s.id, cout_reparations_centimes: String(val(cout)), remboursement_centimes: String(val(remb)), franchise_centimes: String(val(fran)), cloture_le: date.controle.lire(), ajouter_couts: couts ? '1' : '0' });
        j.fichiers.forEach((f) => d.append('pieces[]', f));
        await cloreSinistre(d);
        toast('reussite', 'Sinistre clos', `Reste à charge\u00a0: ${euros(reste)}`);
        signaler('sinistres', ...(couts && reste ? ['couts'] : []));
      },
      apres,
    },
  });
}

/** Ouvre l'avis, le justificatif de paiement ou une pièce. */
export const ouvrirFichier = (url) => async () => { try { await ouvrirApi(url); } catch (err) { toast('erreur', err?.message || 'Impossible d’ouvrir ce fichier.'); } };
export const imageApi = (url, classes, alt) => { const i = h(`img photo ${classes}`, { alt }); chargerImageApi(i, url); return i; };
