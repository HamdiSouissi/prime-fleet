// Feuilles des échéances : rendez-vous (011, 016), nouvelle (093, 102), marquer comme fait (094, 100), reporter (095, 101) et annulation.
import { Pli } from '../mouvement.js';
import { annulerEcheance, createEcheance, getEcheance, marquerEcheanceFaite, planifierRdv, reporterEcheance } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler } from '../donnees.js';
import { cibleEcheance, paliersRappel, titreEcheance } from '../echeances-textes.js';
import { CHOIX_M, FEUILLE_M, GROS, annuler, aujourdhuiIso, badgeFichier, jourPlus, nomVehicule, piedFeuille, poidsFichier, teteFeuille, teteFeuilleM } from '../fiches.js';
import {
  JOURS_COURTS, MOIS, afficherErreurServeur, casesMois, champ, champDate, champNombre, choix, confirmer, dateCourte, dateDe, dateLongue, dessinVehicule, erreurDateEcheance, erreurKm, h, heure, ico, interrupteur, isoJour, km, liste, majuscule, nomCourt, occuper, ouvrirCalendrier, ouvrirVoile, plaque, remplir, toast, toutValide, verifier, enDouceur
} from '../ui.js';
import { choisirFichier, envoyerDocument, refus } from './documents.js';

const M = 'h-50 r-16 fs-16';
const saisie = (classes, valeur, attrs = {}) => h(`input ${classes}`, { value: valeur || '', autocomplete: 'off', ...attrs });
const texteErreur = (zone, err, defaut, champsMap = {}) => afficherErreurServeur(err, champsMap, { zone, defaut });
const deux = (gap, ...e) => h(`div gd gc-m2 ${gap}`, ...e);
const estControle = (e) => e.type?.categorie === 'controle_technique';
const sousTitre = (e) => `${titreEcheance(e)} · ${cibleEcheance(e)}`;
const plaqueTete = (e) => (e.vehicule ? plaque(e.vehicule, 28) : null);

/** Date décalée de n mois ; le 31 devient le dernier jour du mois d'arrivée. */
export function moisPlus(iso, n) {
  const d = dateDe(iso);
  const cible = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const dernier = new Date(cible.getFullYear(), cible.getMonth() + 1, 0).getDate();
  return isoJour(new Date(cible.getFullYear(), cible.getMonth(), Math.min(d.getDate(), dernier)));
}
function duree(mois) {
  if (mois % 12) return `${mois} mois`;
  return mois === 12 ? '1 an' : `${mois / 12} ans`;
}
export function repetition(e) {
  if (e.mode === 'km' || (!e.repetitionMois && e.repetitionKm)) return e.repetitionKm ? `Tous les ${km(e.repetitionKm)}` : 'Ne se répète pas';
  if (!e.repetitionMois) return 'Ne se répète pas';
  return e.repetitionMois === 12 ? 'Tous les ans' : `Tous les ${duree(e.repetitionMois)}`;
}

// ------------------------------------------------------------------ Jours ouvrés

const feries = new Map();
/** Jours fériés français d'une année, au format AAAA-MM-JJ. */
function joursFeries(a) {
  if (feries.has(a)) return feries.get(a);
  const g = a % 19;
  const c = Math.floor(a / 100);
  const k = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
  const i = k - Math.floor(k / 28) * (1 - Math.floor(29 / (k + 1)) * Math.floor((21 - g) / 11));
  const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7;
  const l = i - j;
  const mois = 3 + Math.floor((l + 40) / 44);
  const paques = isoJour(new Date(a, mois - 1, l + 28 - 31 * Math.floor(mois / 4)));
  const s = new Set(['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map((x) => `${a}-${x}`).concat([1, 39, 50].map((n) => jourPlus(paques, n))));
  feries.set(a, s);
  return s;
}
const ouvre = (iso) => { const d = dateDe(iso); return d.getDay() !== 0 && d.getDay() !== 6 && !joursFeries(d.getFullYear()).has(iso); };
/** Les n prochains jours ouvrés après aujourd'hui. */
function joursOuvres(n) {
  const l = [];
  for (let iso = jourPlus(aujourdhuiIso(), 1); l.length < n; iso = jourPlus(iso, 1)) if (ouvre(iso)) l.push(iso);
  return l;
}

// ------------------------------------------------------------------ Prendre rendez-vous (011, 016)

const HEURES = ['08:30', '09:00', '10:30', '11:00', '14:00', '15:30', '16:00', '17:00'];
const heureTexte = (v) => v.replace(/^0/, '');

/** Lien « Modifier » posé sur un sélecteur du système (date ou heure). */
function lienNatif(type, libelle, { lire, min = null, onChange }) {
  const i = h('input natif', { type, 'aria-label': libelle, min, value: lire() });
  i.addEventListener('focus', () => { i.value = lire(); });
  i.addEventListener('click', () => { try { i.showPicker?.(); } catch { /* le navigateur ouvre lui-même son sélecteur */ } });
  i.addEventListener('change', () => { if (i.value) onChange(i.value); });
  return h('span rel lk fw-600', 'Modifier', i);
}

export async function ouvrirRdv(e, { detail = null } = {}) {
  const mobile = isMobileViewport();
  const d = detail || await getEcheance(e.id).catch(() => null);
  const r = e.rdv;
  let jour = r ? String(r.le).slice(0, 10) : joursOuvres(1)[0];
  if (jour < aujourdhuiIso()) [jour] = joursOuvres(1);
  let hr = r ? String(r.le).slice(11, 16) : '09:00';
  const lieu = saisie(mobile ? M : '', r?.lieu ?? d?.dernierFait?.lieu ?? '', { maxlength: '120', placeholder: 'Centre, garage…' });
  const note = saisie(mobile ? M : '', r?.note ?? '', { maxlength: '200', placeholder: 'Prévoir 45 minutes' });
  const c = e.conducteur;
  let prevenir = r ? r.prevenirConducteur : true;
  const zone = h('div vide-cache');
  const titre = r ? 'Modifier le rendez-vous' : 'Prendre rendez-vous';

  const cNote = champ('Note (facultatif)', note, { classes: mobile ? 'fs-13_5' : '' });
  // La note est repliée dans un Pli ; une note déjà enregistrée s'affiche dépliée.
  const pliNote = h('div', cNote);
  let pli = null;
  const dire = (ouvert) => lienNote.setAttribute('aria-expanded', String(ouvert));
  const lienNote = r?.note ? null : h('button lk fw-600', { 'aria-expanded': 'false', onClick: () => {
    const ouvrir = pli.r.cible < 0.5;
    if (!ouvrir && note.value) return;
    pli.vers(ouvrir);
    dire(ouvrir);
    if (ouvrir) { pli.pli.style.visibility = 'visible'; note.focus({ preventScroll: true }); }
  } }, 'Note (facultatif)');
  const cLieu = champ(h('span fx jb', h('span', 'Lieu'), lienNote), lieu, { classes: mobile ? 'fs-13_5' : '', bloc: true });
  lieu.setAttribute('aria-label', 'Lieu');
  lieu.addEventListener('input', () => cLieu.erreur(null));

  const zoneJours = h('div');
  const zoneHeures = h('div');
  const teteHeure = (texte) => h(`div fl ${mobile ? 'fs-13_5 mb-8' : 'mb-7'}`, h('span fx jb', h('span', texte), lienNatif('time', 'Heure', { lire: () => hr, onChange: (v) => { hr = v; peindreHeures(); } })));
  function peindreHeures(focus = false) {
    const l = mobile ? HEURES.slice(0, 6) : [...HEURES];
    if (!l.includes(hr)) { l[l.length - 1] = hr; l.sort(); }
    remplir(zoneHeures, teteHeure(mobile ? 'Heure' : `Heure, ${dateLongue(jour, { annee: false })}`),
      h(`div gd ${mobile ? 'gc-x3' : 'gc-x4'} gap-8`, { role: 'group', 'aria-label': 'Heure' }, l.map((v) => h(`button ${mobile ? 'h-46 fs-16' : 'h-40 fs-14'} r-13 fw-600 ${v === hr ? 'bg-16171A c-fff' : 'bg-fff sh-0-0-0-1-n12'}`, { 'aria-pressed': String(v === hr), onClick: () => { hr = v; peindreHeures(true); } }, heureTexte(v)))));
    if (focus) zoneHeures.querySelector('[aria-pressed=true]')?.focus();
  }

  // Ordinateur : calendrier du mois. Téléphone : jours ouvrés.
  let a = dateDe(jour).getFullYear();
  let m = dateDe(jour).getMonth();
  function peindreMois(focus = false) {
    const { decalage, nbJours } = casesMois(a, m);
    const n = Math.ceil((decalage + nbJours) / 7) * 7;
    const auj = aujourdhuiIso();
    const aller = (x) => { const y = new Date(a, m + x, 1); a = y.getFullYear(); m = y.getMonth(); peindreMois(); };
    remplir(zoneJours,
      h('div fx ac jb p-0-6-8-10', h('b fs-14_5 fw-650', { 'aria-live': 'polite' }, `${majuscule(MOIS[m])} ${a}`),
        h('span fx gap-4', h('button w-30 h-30', { 'aria-label': 'Mois précédent', disabled: new Date(a, m, 1) <= dateDe(auj), onClick: () => aller(-1) }, ico('chevron-gauche', 15, 2.4)), h('button w-30 h-30', { 'aria-label': 'Mois suivant', onClick: () => aller(1) }, ico('chevron-droite', 15, 2.4)))),
      h('div gd gc-m7 gap-2 tc', ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => h('span mut fs-12 pb-4', x)),
        Array.from({ length: n }, (_, i) => {
          const dj = new Date(a, m, 1 - decalage + i);
          const iso = isoJour(dj);
          const ton = iso === jour ? 'fw-650 bg-16171A c-fff' : iso === auj ? 'fw-700 c-C31522' : `fw-500 ${iso < auj || dj.getMonth() !== m ? 'c-6A6D75' : ''}`;
          return h(`button h-34 r-12 fs-13_5 ${ton}`, { disabled: iso < auj, 'aria-label': dateLongue(iso), 'aria-pressed': String(iso === jour), onClick: () => { jour = iso; a = dj.getFullYear(); m = dj.getMonth(); peindreMois(true); peindreHeures(); } }, String(dj.getDate()));
        })));
    if (focus) zoneJours.querySelector('[aria-pressed=true]')?.focus();
  }
  const ouvres = joursOuvres(20);
  function peindreJours(focus = false) {
    const defile = zoneJours.querySelector('.pf-defile-x')?.scrollLeft ?? 0;
    const l = ouvres.includes(jour) ? ouvres : [...ouvres, jour].sort();
    const dj = dateDe(jour);
    const bande = h('div fx gap-7 defile-x jours-rdv', { role: 'group', 'aria-label': 'Jour' }, l.map((iso) => {
      const x = dateDe(iso);
      return h(`button h-66 r-18 ${iso === jour ? 'bg-16171A c-fff' : 'bg-fff jour-rdv'}`, { 'aria-label': dateLongue(iso), 'aria-pressed': String(iso === jour), onClick: () => { jour = iso; peindreJours(true); } }, h('span db fs-12_5', JOURS_COURTS[x.getDay()]), h('b fs-19 fw-650', String(x.getDate())));
    }));
    remplir(zoneJours, h('div fl fs-13_5 mb-8', h('span fx jb', h('span', `Jour, ${MOIS[dj.getMonth()]} ${dj.getFullYear()}`), lienNatif('date', 'Jour', { lire: () => jour, min: aujourdhuiIso(), onChange: (v) => { jour = v; peindreJours(); montrer(); } }))), bande);
    bande.scrollLeft = defile;
    if (focus) bande.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  }
  const montrer = () => { const b = zoneJours.querySelector('.pf-defile-x'); const on = b?.querySelector('[aria-pressed=true]'); if (on) b.scrollLeft = Math.max(0, on.offsetLeft - b.offsetLeft - 18); };

  const bPrevenir = c ? interrupteur(prevenir, (v) => { prevenir = v; }, `Prévenir ${nomCourt(c)}`) : null;
  const cPrevenir = !c ? null : h(`div bg-fff sh-carte fx ac gap-12 ${mobile ? 'r-18 p-13-15' : 'r-16 p-12-14'}`,
    h('span f1', h(`b fw-650 db ${mobile ? 'fs-15_5' : 'fs-14'}`, `Prévenir ${nomCourt(c)}`), h(`span mut ${mobile ? 'fs-13_5' : ''}`, mobile ? 'Et un rappel la veille' : 'Un e-mail maintenant et un rappel la veille')), bPrevenir);

  const bouton = h(mobile ? `button go ${GROS} h-54 r-27 mta` : 'button b k', { data: { principal: '1' }, onClick: () => occuper(bouton, async () => {
    remplir(zone);
    try {
      const x = await planifierRdv({ id: e.id, date: jour, heure: hr, lieu: lieu.value.trim() || null, note: note.value.trim() || null, prevenir_conducteur: Boolean(c && prevenir) });
      o.fermer();
      const nouveau = x?.echeance?.rdv?.le || `${jour} ${hr}`;
      if (x?.conducteurPrevenu === false) toast('erreur', 'Rendez-vous enregistré', `L’e-mail à ${nomCourt(c)} n’est pas parti.`);
      else toast('reussite', 'Rendez-vous enregistré', `${majuscule(dateLongue(nouveau, { annee: false }))} à ${heure(nouveau)}`);
      signaler('echeances');
    } catch (err) { texteErreur(zone, err, 'Impossible d’enregistrer ce rendez-vous.', { lieu: cLieu }); }
  }) }, 'Enregistrer le rendez-vous');

  let n;
  if (mobile) {
    n = h('section feuille r-38 p-10-18-18 fx col gap-17 feuille-flottante', h('span w-40 h-5 r-3 bg-B4BAC5 mxa fn', { 'aria-hidden': 'true' }),
      h('div fx jb ac mt-n4 fn', h('div mw0', h('h1 fs-23 fw-700 ls-n0_03em', titre), h('span mut fs-14_5 db nw ovh ell', `${titreEcheance(e)} · ${e.vehicule ? e.vehicule.modele : cibleEcheance(e)}`)),
        h('button w-44 h-44 r-22 bg-E3E7EE fx ac jc fn', { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', 18, 2.5))),
      h('div f1 mh0 fx col gap-17 corps', zoneJours, zoneHeures, cLieu, pliNote, cPrevenir, zone), bouton);
    peindreJours();
  } else {
    n = h('section feuille w-780 mb-104',
      h('div rel h-128 bg-scene p-24-28 fn', e.vehicule ? dessinVehicule(e.vehicule, 'abs rt-26 bt-8 w-238') : null, h('h1 fs-25 fw-700 ls-n0_03em', titre), h('div fs-14 m-5-0-10', sousTitre(e)), e.vehicule ? plaque(e.vehicule, 25) : null),
      h('div p-22-28-24 gd gc-316-1fr gap-24 corps', h('div bg-fff r-18 sh-carte p-14', zoneJours), h('div fx col gap-16', zoneHeures, cLieu, pliNote, cPrevenir, zone)),
      h('div bdt-1-solid-n08 p-16-28-20 fx jb fn', annuler(), bouton));
    peindreMois();
  }
  peindreHeures();
  const lire = () => JSON.stringify([jour, hr, lieu.value, note.value, prevenir]);
  const depart = lire();
  const o = ouvrirVoile(n, { label: titre, focus: false, modifie: () => lire() !== depart, objet: 'ce rendez-vous' });
  if (lienNote) {
    pli = new Pli(pliNote);
    o.pli = pli;
    o.surPli = dire;
  }
  if (mobile) montrer();
}

// ------------------------------------------------------------------ Nouvelle échéance (093, 102)

const ORDRE = ['controle_technique', 'assurance', 'entretien', 'pneus', 'permis', 'equipements'];
const REPETE = { date: [3, 6, 12, 24, 36, 60], km: [10000, 15000, 20000, 30000] };

export async function ouvrirNouvelleEcheance({ preCible = null, proposee = null, apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? M : '';
  let vehicules; let conducteurs; let types; let reglages;
  try {
    const [v, eq, ec, ra] = await Promise.all([donnees.vehicules(), donnees.equipe(), donnees.echeances(), donnees.rappels().catch(() => null)]);
    vehicules = v;
    conducteurs = eq.filter((u) => u.role === 'conducteur' && u.actif !== false);
    types = (ec.types || []).filter((t) => t.actif).sort((x, y) => ORDRE.indexOf(x.categorie) - ORDRE.indexOf(y.categorie));
    reglages = ra?.reglages || null;
  } catch (err) { toast('erreur', err?.message || 'Impossible d’ouvrir cette feuille.'); return; }

  let pour = preCible?.type || 'vehicule';
  let mode = 'date';
  const etat = { vehicule: pour === 'vehicule' ? preCible?.id || null : null, conducteur: pour === 'conducteur' ? preCible?.id || null : null, types: {}, date: null, km: null, repete: null };
  const typesDe = () => types.filter((t) => t.cible === pour);
  const type = () => types.find((t) => t.id === etat.types[pour]) || typesDe()[0] || null;
  const premier = (l, id) => (l.some((x) => x.id === id) ? id : l[0]?.id ?? null);
  etat.vehicule ??= premier(vehicules, proposee?.vehicule?.id);
  etat.conducteur ??= premier(conducteurs, proposee?.conducteur?.id);

  const CH = mobile ? CHOIX_M(2) : {};
  const zonePour = h('div');
  const zoneCible = h('div');
  const zoneType = h('div');
  const zoneMode = h('div vide-cache');
  const zoneValeur = h('div');
  const zoneRepete = h('div');
  const note = saisie(m, '', { maxlength: '200', placeholder: 'Centre habituel, contrat, remarque…' });
  const info = h('span f1 mw0');
  const bandeau = mobile ? h('div mut fs-13_5 p-0-4', { 'aria-live': 'polite' }, info) : h('div nb k-b', { 'aria-live': 'polite' }, h('span c-0058D6 fx fn', ico('info', 20, 2)), info);
  const zone = h('div vide-cache');
  let cCible; let cValeur;

  function dire() {
    const c = pour === 'vehicule' ? vehicules.find((v) => v.id === etat.vehicule)?.conducteur : conducteurs.find((x) => x.id === etat.conducteur);
    const p = reglages && reglages.actif !== false ? paliersRappel(reglages.paliers) : null;
    const qui = [reglages?.destGestionnaires === false ? null : 'aux gestionnaires', reglages?.destConducteur === false || !c ? null : `à ${nomCourt(c)}`].filter(Boolean).join(' et ');
    const phrase = p ? `Les rappels partiront ${p}${qui ? `, ${qui}` : ''}` : 'Les rappels par e-mail sont désactivés dans les réglages.';
    info.textContent = /\.$/.test(phrase) ? phrase : `${phrase}.`;
  }
  function peindreCible() {
    const v = pour === 'vehicule';
    const options = v ? vehicules.map((x) => [x.id, `${nomVehicule(x)} · ${x.plaque}`]) : conducteurs.map((x) => [x.id, `${x.prenom} ${x.nom}`]);
    cCible = champ(v ? 'Véhicule' : 'Conducteur', liste(options, etat[pour], (x) => { etat[pour] = x; cCible.erreur(null); dire(); }, { label: v ? 'Véhicule' : 'Conducteur', classes: m }));
    remplir(zoneCible, cCible);
  }
  function peindreType() {
    etat.types[pour] ??= typesDe()[0]?.id ?? null;
    remplir(zoneType, champ('Type', liste(typesDe().map((t) => [t.id, t.nom]), etat.types[pour], (x) => enDouceur(zoneType, () => { etat.types[pour] = x; proposer(); peindreValeur(); }), { label: 'Type', classes: m })));
  }
  function peindreMode() {
    if (pour !== 'vehicule') { if (mobile) remplir(zoneMode); else remplir(zoneMode, champ('Échéance', choix([['date', 'À une date']], 'date', null, { label: 'Échéance' }), { bloc: true })); return; }
    const c = choix([['date', 'À une date'], ['km', 'À un kilométrage']], mode, (x) => enDouceur(zoneMode, () => { mode = x; proposer(); peindreValeur(); }), { label: 'Échéance', ...CH });
    remplir(zoneMode, mobile ? c : champ('Échéance', c, { bloc: true }));
  }
  /** Valeurs proposées d'après la fréquence du type. */
  function proposer() {
    const t = type();
    etat.repete = (mode === 'km' ? t?.frequenceKm : t?.frequenceMois) || null;
    etat.date = t?.frequenceMois ? moisPlus(aujourdhuiIso(), t.frequenceMois) : aujourdhuiIso();
    etat.km = null;
  }
  function peindreValeur() {
    if (mode === 'km') {
      const i = champNombre(etat.km, { suffixe: '\u00a0km', classes: m, attrs: { placeholder: `Compteur ${km(vehicules.find((v) => v.id === etat.vehicule)?.kilometrage ?? 0)}` } });
      i.addEventListener('input', () => { etat.km = i.lire(); });
      cValeur = verifier(champ('Kilométrage', i), (v) => erreurKm(v, { obligatoire: true }));
    } else {
      cValeur = verifier(champ('Date', champDate(etat.date, (x) => { etat.date = x; cValeur.erreur(null); }, { label: 'Date', format: (x) => (mobile ? dateCourte(x, { annee: true }) : majuscule(dateLongue(x))), classes: m })), (v) => erreurDateEcheance(v, { obligatoire: true }));
    }
    remplir(zoneValeur, cValeur);
    const l = [...REPETE[mode]];
    if (etat.repete && !l.includes(etat.repete)) { l.push(etat.repete); l.sort((x, y) => x - y); }
    const nom = (x) => repetition({ mode, repetitionMois: x, repetitionKm: x });
    remplir(zoneRepete, champ('Se répète', liste([[null, 'Ne se répète pas'], ...l.map((x) => [x, nom(x)])], etat.repete, (x) => { etat.repete = x; }, { label: 'Se répète', classes: m, vide: 'Ne se répète pas' })));
  }
  const cPour = choix([['vehicule', 'Un véhicule'], ['conducteur', 'Un conducteur']], pour, (x) => enDouceur(zonePour, () => { pour = x; mode = 'date'; peindreCible(); peindreType(); peindreMode(); proposer(); peindreValeur(); dire(); }), { label: 'Pour', ...CH });
  remplir(zonePour, mobile ? cPour : champ('Pour', cPour, { bloc: true }));
  peindreCible(); peindreType(); peindreMode(); proposer(); peindreValeur(); dire();

  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    remplir(zone);
    const cible = etat[pour];
    if (!cible) {
      const msg = pour === 'vehicule' ? 'Ajoutez d’abord un véhicule.' : 'Ajoutez d’abord un conducteur.';
      cCible.erreur(msg); cCible.focaliser(); toast('erreur', msg); return;
    }
    if (!toutValide([cValeur])) return;
    await occuper(bouton, async () => {
      try {
        const x = await createEcheance({
          cible_type: pour, type_id: type()?.id ?? '', [pour === 'vehicule' ? 'vehicule_id' : 'conducteur_id']: cible, mode, note: note.value.trim() || null,
          ...(mode === 'km' ? { km_echeance: etat.km, repetition_km: etat.repete, repetition_mois: null } : { date_echeance: etat.date, repetition_mois: etat.repete, repetition_km: null }),
        });
        o.fermer();
        toast('reussite', 'Échéance ajoutée', x?.echeance ? sousTitre(x.echeance) : null);
        apres?.(x?.echeance?.id);
        signaler('echeances');
      } catch (err) {
        const map = { [mode === 'km' ? 'km_echeance' : 'date_echeance']: cValeur, vehicule_id: cCible, conducteur_id: cCible, note: cNote };
        texteErreur(zone, err, 'Impossible d’ajouter cette échéance.', map);
      }
    });
  } }, 'Ajouter l’échéance');

  const cNote = champ('Note (facultatif)', note);
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Nouvelle échéance'), h('div f1 mh0 fx col gap-13 corps', zonePour, zoneCible, zoneType, zoneMode, deux('gap-10', zoneValeur, zoneRepete), bandeau, cNote, zone), bouton)
    : h('section feuille w-720', teteFeuille('Nouvelle échéance'), h('div p-18-28-22 fx col gap-16 corps', deux('gap-12', zonePour, zoneCible), deux('gap-12', zoneType, zoneMode), deux('gap-12', zoneValeur, zoneRepete), cNote, bandeau, zone), piedFeuille(h('span f1'), annuler(), bouton));
  const lire = () => JSON.stringify([pour, mode, etat, note.value]);
  const depart = lire();
  const o = ouvrirVoile(n, { label: 'Nouvelle échéance', focus: false, modifie: () => lire() !== depart, objet: 'cette échéance' });
}

// ------------------------------------------------------------------ Justificatif, envoyé à la validation

function zoneJustificatif(mobile, { libelle = 'Justificatif', facultatif = false } = {}) {
  let f = null;
  const z = h('div');
  const mime = (x) => x.type || (/\.pdf$/i.test(x.name) ? 'application/pdf' : 'image/jpeg');
  const choisir = () => choisirFichier((x) => { const r = refus(x, mobile); c.erreur(r ? `${r[0]}. ${r[1]}` : null); if (!r) { f = x; peindre(); } });
  function peindre() {
    if (mobile) {
      z.className = 'pf-bg-fff pf-r-18 pf-sh-carte pf-p-0-14 pf-fs-15 pf-c-16171A pf-fw-400';
      remplir(z, h('button fx ac gap-10 mnh-56 w100 tl', { onClick: choisir, 'aria-label': f ? `Remplacer ${f.name}` : null },
        h('span f1 mw0', f ? h('span fx ac gap-10 mw0', badgeFichier(mime(f)), h('span nw ovh ell', f.name)) : facultatif ? 'Joindre un justificatif (facultatif)' : 'Joindre un justificatif'),
        f ? h('b fw-600 nw tr', h('span mut fw-500', poidsFichier(f.size))) : h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4))));
      return;
    }
    z.className = 'pf-h-52 pf-r-14 pf-bg-fff pf-sh-0-0-0-1-n14 pf-p-0-9-0-10 pf-fx pf-ac pf-gap-11';
    remplir(z, f ? [badgeFichier(mime(f)), h('span f1 c-16171A fs-14 mw0 fx gap-4', h('b fw-600 nw ovh ell', f.name), h('span mut fw-500 nw', poidsFichier(f.size)))] : h('span f1 mw0 fw-500 fs-14 pl-4', 'Joindre un justificatif'), h('button soft', { onClick: choisir }, f ? 'Remplacer' : 'Choisir'));
  }
  peindre();
  const c = mobile ? champ(null, z, { bloc: true }) : champ(libelle, z, { bloc: true });
  c.fichier = () => f;
  return c;
}
const typeDocument = (e) => (e.cibleType === 'conducteur' ? { permis: 'autre' }[e.type.categorie] || 'autre' : { controle_technique: 'controle_technique', assurance: 'attestation_assurance' }[e.type.categorie] || 'autre');
async function envoyerJustificatif(e, f, nom = null) {
  if (!f) return null;
  const x = await envoyerDocument({ type: e.cibleType, id: e.cibleType === 'vehicule' ? e.vehicule.id : e.conducteur.id }, { type: typeDocument(e), nom: nom || f.name.replace(/\.[^.]+$/, '').slice(0, 120), fichier: f });
  return x?.document?.id ?? null;
}

// ------------------------------------------------------------------ Marquer comme fait (094, 100)

export async function ouvrirFait(e, { detail = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? M : '';
  const d = detail || await getEcheance(e.id).catch(() => null);
  const v = e.vehicule;
  const qualification = e.qualificationId !== null && e.qualificationId !== undefined;
  let choisie = null; // prochaine échéance choisie à la main
  let resultat = 'favorable';
  let documentId = null;
  const zone = h('div vide-cache');

  const faitLe = verifier(champ('Fait le', champDate(aujourdhuiIso(), () => { faitLe.erreur(null); peindreSuite(); }, { label: 'Fait le', format: (x) => (mobile ? majuscule(dateCourte(x, { jour: true, annee: false })) : majuscule(dateLongue(x))), max: aujourdhuiIso(), classes: m })), (v) => (v && v > aujourdhuiIso() ? 'La date ne peut pas être dans le futur.' : null));
  const releve = v ? verifier(champ('Kilométrage', champNombre(v.kilometrage, { suffixe: '\u00a0km', classes: m })), (x) => erreurKm(x, { obligatoire: false }), { initial: v.kilometrage }) : null;
  releve?.cible.addEventListener('input', () => { if (e.mode === 'km') peindreSuite(); });
  const lieu = champ('Lieu', saisie(m, e.rdv?.lieu ?? d?.dernierFait?.lieu ?? '', { maxlength: '120' }));
  const res = estControle(e) ? choix([['favorable', 'Favorable'], ['contre_visite', 'Contre-visite'], ['defavorable', 'Défavorable']], resultat, (x) => { resultat = x; }, { label: 'Résultat', ...(mobile ? CHOIX_M(3) : {}) }) : null;
  const justif = zoneJustificatif(mobile);

  const suite = h('div nb k-g', { 'aria-live': 'polite' });
  const kmSuite = champNombre(null, { suffixe: '\u00a0km', classes: m });
  const cKmSuite = verifier(champ('Prochaine échéance', kmSuite), (x) => erreurKm(x, { obligatoire: false }));
  cKmSuite.hidden = true;
  kmSuite.addEventListener('input', () => { choisie = kmSuite.lire(); peindreSuite(); });
  const prevue = () => {
    if (choisie !== null) return choisie;
    if (e.mode === 'km') return e.repetitionKm ? (releve?.cible.lire() ?? v?.kilometrage ?? e.kmEcheance) + e.repetitionKm : null;
    return e.repetitionMois ? moisPlus(faitLe.controle.lire() || aujourdhuiIso(), e.repetitionMois) : null;
  };
  function peindreSuite() {
    const p = prevue();
    const texte = p === null ? 'Pas de prochaine échéance prévue' : `Prochaine échéance : ${e.mode === 'km' ? km(p) : dateLongue(p, { jour: false, annee: true })}`;
    const sous = p === null ? 'Ce type ne se répète pas : vous pourrez en ajouter une quand vous voulez.' : choisie !== null ? null : e.mode === 'km' ? `${repetition(e)}, comme le prévoit le type.` : `Dans ${duree(e.repetitionMois)}, comme le prévoit le type.`;
    const garde = suite.contains(document.activeElement);
    const b = h(mobile ? 'button lk rel' : 'button soft bg-fff', { onClick: () => {
      if (e.mode === 'km') { enDouceur(cKmSuite, () => { cKmSuite.hidden = false; kmSuite.value = p === null ? '' : String(p); kmSuite.focus(); }); return; }
      if (!mobile) ouvrirCalendrier(b, p, (x) => { choisie = x; peindreSuite(); }, { min: jourPlus(faitLe.controle.lire() || aujourdhuiIso(), 1) });
    } }, 'Modifier');
    if (mobile && e.mode !== 'km') {
      const i = h('input natif', { type: 'date', 'aria-label': 'Prochaine échéance', min: jourPlus(faitLe.controle.lire() || aujourdhuiIso(), 1), value: p || '' });
      i.addEventListener('click', () => { try { i.showPicker?.(); } catch { /* le navigateur ouvre lui-même son sélecteur */ } });
      i.addEventListener('change', () => { if (i.value) { choisie = i.value; peindreSuite(); } });
      b.appendChild(i);
    }
    remplir(suite, h('span c-1B7036 fx fn', ico('horloge', 20, 2)), h('span f1 mw0', h('b fw-650 db', texte), sous), b);
    if (garde) b.focus();
  }
  const expire = qualification ? verifier(champ('Nouvelle date d’expiration', champDate(null, (x) => { choisie = x; expire.erreur(null); }, { label: 'Nouvelle date d’expiration', format: (x) => dateLongue(x, { jour: false, annee: true }), min: jourPlus(aujourdhuiIso(), 1), classes: m })), (x) => {
    if (!x) return 'Indiquez la nouvelle date d’expiration.';
    const fl = faitLe.controle.lire();
    if (fl && x <= fl) return 'La nouvelle date doit suivre la date de réalisation.';
    return erreurDateEcheance(x, { obligatoire: true });
  }) : null;
  if (!qualification) peindreSuite();

  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    remplir(zone);
    const aVerifier = [faitLe, releve, expire, !cKmSuite.hidden ? cKmSuite : null].filter(Boolean);
    if (!toutValide(aVerifier)) return;
    const jour = faitLe.controle.lire();
    const p = prevue();
    if (!qualification && e.mode !== 'km' && p && jour && p <= jour) {
      toast('erreur', 'La nouvelle date doit suivre la date de réalisation.');
      return;
    }
    await occuper(bouton, async () => {
      try {
        const f = justif.fichier();
        if (f && !documentId) documentId = await envoyerJustificatif(e, f, estControle(e) ? `PV du contrôle ${jour.slice(0, 4)}` : null);
        await marquerEcheanceFaite({
          id: e.id, fait_le: jour, fait_km: releve ? releve.cible.lire() : null, lieu: lieu.cible.value.trim() || null, ...(res ? { resultat } : {}),
          ...(e.mode === 'km' ? { prochain_km: p } : { prochaine_date: p }), ...(documentId ? { document_id: documentId } : {}),
        });
        o.fermer();
        toast('reussite', 'Échéance marquée comme faite', sousTitre(e));
        if (documentId) signaler('vehicules', 'conducteurs');
        if (releve) donnees.vider('vehicules', 'accueil', 'activite');
        signaler('echeances');
      } catch (err) {
        texteErreur(zone, err, 'Impossible d’enregistrer cette échéance.', { fait_le: faitLe, fait_km: releve, lieu, prochaine_date: expire, prochain_km: cKmSuite });
      }
    });
  } }, 'Marquer comme fait');

  const fin = estControle(e) ? 'Le PV rejoint les documents du véhicule. Les rappels de cette échéance s’arrêtent.' : 'Le justificatif rejoint les documents. Les rappels de cette échéance s’arrêtent.';
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Marquer comme fait', sousTitre(e)), h('div f1 mh0 fx col gap-13 corps', releve ? deux('gap-10', faitLe, releve) : faitLe, lieu, res, justif, expire || suite, cKmSuite, zone), bouton)
    : h('section feuille w-720', teteFeuille('Marquer comme fait', sousTitre(e), plaqueTete(e)),
      h('div p-18-28-22 fx col gap-16 corps', releve ? [deux('gap-12', faitLe, releve), res ? deux('gap-12', lieu, champ('Résultat', res, { bloc: true })) : lieu] : deux('gap-12', faitLe, lieu), justif, expire || suite, cKmSuite, h('div mut', fin), zone), piedFeuille(h('span f1'), annuler(), bouton));
  const lire = () => JSON.stringify([faitLe.controle.lire(), releve?.cible.lire(), lieu.cible.value, resultat, choisie]);
  const depart = lire();
  const o = ouvrirVoile(n, { label: 'Marquer comme fait', focus: false, modifie: () => Boolean(justif.fichier()) || lire() !== depart, objet: 'cette échéance' });
}

// ------------------------------------------------------------------ Reporter (095, 101)

export function ouvrirReport(e) {
  const mobile = isMobileViewport();
  const m = mobile ? M : '';
  const auKm = e.mode === 'km';
  const base = e.dateEcheance && e.dateEcheance > aujourdhuiIso() ? e.dateEcheance : aujourdhuiIso();
  const zone = h('div vide-cache');
  let documentId = null;
  const quand = () => { if (auKm) { const k = valeur.cible.lire(); return k === null ? 'Reporter' : `Reporter à ${km(k)}`; } return `Reporter au ${dateLongue(valeur.controle.lire(), { jour: false, annee: false })}`; };
  const valeur = auKm
    ? verifier(champ('Nouveau kilométrage', champNombre(e.kmEcheance + 1000, { suffixe: '\u00a0km', classes: m })), (x) => erreurKm(x, { obligatoire: true }) || (x > e.kmEcheance ? null : 'Le nouveau kilométrage doit dépasser l’ancien.'))
    : verifier(champ('Nouvelle date', champDate(jourPlus(base, 30), () => { valeur.erreur(null); bouton.textContent = quand(); }, { label: 'Nouvelle date', format: (x) => (mobile ? `${majuscule(JOURS_COURTS[dateDe(x).getDay()])} ${dateLongue(x, { jour: false, annee: true })}` : majuscule(dateLongue(x))), min: jourPlus(aujourdhuiIso(), 1), classes: m })), (x) => erreurDateEcheance(x, { obligatoire: true }));
  if (auKm) valeur.cible.addEventListener('input', () => { bouton.textContent = quand(); });
  const zoneMotif = h(`textarea ${mobile ? 'h-92' : 'h-74'}`, { maxlength: '300', placeholder: 'Pourquoi reporter\u00a0?' });
  const motif = verifier(champ('Motif (obligatoire)', zoneMotif), (x) => (String(x).trim().length < 3 ? 'Expliquez en quelques mots pourquoi vous reportez (3 caractères minimum).' : null));
  const justif = zoneJustificatif(mobile, { libelle: 'Justificatif (facultatif)', facultatif: true });
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    remplir(zone);
    if (!toutValide([valeur, motif])) return;
    await occuper(bouton, async () => {
      try {
        if (justif.fichier() && !documentId) documentId = await envoyerJustificatif(e, justif.fichier());
        await reporterEcheance({ id: e.id, motif: zoneMotif.value.trim(), ...(auKm ? { nouveau_km: valeur.cible.lire() } : { nouvelle_date: valeur.controle.lire() }), ...(documentId ? { document_id: documentId } : {}) });
        o.fermer();
        toast('reussite', 'Échéance reportée', sousTitre(e));
        signaler('echeances');
      } catch (err) { texteErreur(zone, err, 'Impossible de reporter cette échéance.', { [auKm ? 'nouveau_km' : 'nouvelle_date']: valeur, motif }); }
    });
  } });
  bouton.textContent = quand();
  const prevue = auKm ? `prévue à ${km(e.kmEcheance)}` : `prévue le ${dateLongue(e.dateEcheance, { jour: !mobile, annee: false })}`;
  const sous = `${sousTitre(e)}, ${prevue}`;
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Reporter', h('span', sous)), h('div f1 mh0 fx col gap-13 corps', valeur, motif, justif, h('div mut fs-13_5 p-0-4', 'Le report est noté dans l’historique avec son motif.'), zone), bouton)
    : h('section feuille w-680', teteFeuille('Reporter l’échéance', sous, plaqueTete(e)), h('div p-18-28-22 fx col gap-16 corps', valeur, motif, justif, h('div mut', auKm ? 'Le report est noté dans l’historique avec son motif.' : 'Le report est noté dans l’historique avec son motif. Les rappels repartent d’après la nouvelle date.'), zone), piedFeuille(h('span f1'), annuler(), bouton));
  const lire = () => JSON.stringify([auKm ? valeur.cible.lire() : valeur.controle.lire(), zoneMotif.value]);
  const depart = lire();
  const o = ouvrirVoile(n, { label: mobile ? 'Reporter' : 'Reporter l’échéance', focus: false, modifie: () => Boolean(justif.fichier()) || lire() !== depart, objet: 'ce report' });
}

// ------------------------------------------------------------------ Annuler (alerte du modèle 013)

export async function annulerUneEcheance(e, { apres = null } = {}) {
  const ok = await confirmer({
    icone: ['a-ech', 'app-echeances'], classes: 'w-420', titre: 'Annuler cette échéance\u00a0?', annuler: 'Retour', action: 'Annuler l’échéance', danger: true,
    texte: [`${sousTitre(e)}.`, 'Les rappels de cette échéance s’arrêtent.'],
  });
  if (!ok) return false;
  try {
    await annulerEcheance(e.id);
  } catch (err) { toast('erreur', err?.message || 'Impossible d’annuler cette échéance.'); return false; }
  toast('reussite', 'Échéance annulée', sousTitre(e));
  signaler('echeances');
  apres?.();
  return true;
}
