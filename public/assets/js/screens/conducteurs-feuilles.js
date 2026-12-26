// Feuilles et alertes des conducteurs : ajout (025, 084), modification (072, 086), véhicule (073, 087), mot de passe (079, 085, 271), désactivation (080), qualification (268), désignation (269).
import {
  assignAffectation, createMembre, deleteQualification, disableMembre, enableMembre, endAffectation, envoyerLienApplication, historyAffectations, resetMembrePassword, saveQualification, updateMembre,
} from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler } from '../donnees.js';
import { CHOIX_M, FEUILLE_M, GROS, annuler, aujourdhuiIso, carte, jourPlus, nomVehicule, piedFeuille, rangee, teteFeuille, teteFeuilleM, vide, vignette } from '../fiches.js';
import {
  afficherErreurServeur, app, avatar, champ, champDate, champTel, choix, confirmer, couleurPersonne, dateCourte, dateDe, dateLongue, erreurDateNaissance, erreurEmail, erreurNomPersonne, erreurPermisDelivre, erreurTel, h, hr, ico, isoJour, joursEntre, liste, majuscule, moisCourt, nomCourt, occuper, ouvrirVoile, remplir, telAffiche, telInternational, toast, toutValide, verifier, enDouceur
} from '../ui.js';
import { choisirFichier, envoyerDocument, refus } from './documents.js';

const PERMIS = ['B', 'C', 'CE', 'D'];
const LIBELLES = { visite_medicale: 'Visite médicale', fco: 'FCO', carte_conducteur: 'Carte conducteur', adr: 'ADR', caces: 'CACES', permis_B: 'Permis B', permis_C: 'Permis C', permis_CE: 'Permis CE', permis_D: 'Permis D' };
const ORDRE = ['permis_B', 'permis_C', 'permis_CE', 'permis_D', 'visite_medicale', 'fco', 'carte_conducteur', 'adr', 'caces'];
export const nomComplet = (c) => `${c.prenom} ${c.nom}`.trim();
export const estPermis = (q) => q.type.startsWith('permis_');
export const trierQualifications = (l) => [...(l || [])].sort((a, b) => ORDRE.indexOf(a.type) - ORDRE.indexOf(b.type));
/** Permis lourd que la visite médicale renouvelle : « C », « CE » ou « D ». */
const permisLourd = (c) => ['C', 'CE', 'D'].find((p) => (c.qualifications || []).some((q) => q.type === `permis_${p}`)) || null;
/** Nom d'une qualification. forme : « tableau » (074), « court » (024), « phrase » (en-tête de la fiche). */
export function nomQualification(type, c, forme = 'tableau') {
  if (type !== 'visite_medicale') return LIBELLES[type] || type;
  const p = permisLourd(c);
  if (!p) return LIBELLES[type];
  return { tableau: `Visite médicale (permis ${p})`, court: `Visite du permis ${p}`, phrase: `Visite médicale du permis ${p}` }[forme];
}
/** « 2033 » pour un permis lointain, « 6 janvier » quand la date est proche, sinon « mai 2028 ». */
export function dateQualification(q) {
  if (!q.dateExpiration) return '—';
  const d = dateDe(q.dateExpiration);
  const j = joursEntre(new Date(), d);
  if (estPermis(q) && j > 1000) return String(d.getFullYear());
  return Math.abs(j) <= 60 ? dateLongue(d, { jour: false, annee: false }) : `${moisCourt(d)} ${d.getFullYear()}`;
}
/** red, amb ou grn. */
export function tonQualification(q) {
  if (!q.dateExpiration) return 'grn';
  const j = joursEntre(new Date(), dateDe(q.dateExpiration));
  return j < 0 ? 'red' : j <= 30 ? 'amb' : 'grn';
}
/** Fond du grand avatar : dégradé de la couleur fixe de la personne. */
const DEGRADES = {
  '#5346D6': ['#8C80FF', '#4B3FD0', '75,63,208'], '#0A62E6': ['#5FC0FF', '#0A63E8', '10,99,232'], '#6B7280': ['#8D95A3', '#555C69', '60,66,78'], '#E08500': ['#FFB84D', '#D07A00', '208,122,0'],
  '#1B8A41': ['#5CC983', '#17793A', '23,121,58'], '#0E7F9A': ['#4FBAD3', '#0B7089', '11,112,137'], '#C2307A': ['#EE74AE', '#B0276C', '176,39,108'], '#8A5A00': ['#C28F33', '#7A4F00', '122,79,0'],
};
export function grandAvatar(p, classes) {
  const n = avatar(p, classes);
  const [haut, bas, ombre] = (p.id && DEGRADES[couleurPersonne(p.id)]) || DEGRADES['#6B7280'];
  n.style.setProperty('background', `linear-gradient(165deg, ${haut}, ${bas})`);
  n.style.setProperty('box-shadow', `0 14px 30px rgba(${ombre}, .3), inset 0 1px 1px rgba(255, 255, 255, .5)`);
  return n;
}

const deux = (gap, ...e) => h(`div gd gc-m2 ${gap}`, ...e);
const saisie = (m, valeur, attrs = {}) => h(`input ${m}`, { autocomplete: 'off', value: valeur ?? '', ...attrs });
const requis = (message) => (x) => (String(x).trim() ? null : message);

/** Champs communs : prénom, nom, e-mail, téléphone. */
function champsPersonne(c, mobile) {
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const tel = champTel(c?.telephone || '');
  if (mobile) tel.classList.add('pf-h-50', 'pf-r-16');
  return {
    prenom: verifier(champ('Prénom', saisie(m, c?.prenom, { maxlength: '80' })), (x) => erreurNomPersonne(x, { libelle: 'Le prénom' }), { initial: c?.prenom }),
    nom: verifier(champ('Nom', saisie(m, c?.nom, { maxlength: '80' })), (x) => erreurNomPersonne(x, { libelle: 'Le nom' }), { initial: c?.nom }),
    email: verifier(champ(mobile ? 'E-mail' : 'Adresse e-mail', saisie(m, c?.email, { type: 'email', maxlength: '190', autocapitalize: 'none', spellcheck: 'false' })), erreurEmail, { initial: c?.email }),
    tel: verifier(champ(h('span', c ? 'Téléphone' : 'Téléphone (facultatif)'), tel, { bloc: true, aide: !c && !mobile ? h('span mut fs-12_5 fw-500', 'Numéro français à 10 chiffres. Les espaces se placent tout seuls.') : null }), erreurTel, { initial: c?.telephone, normaliser: telInternational }),
  };
}
const lirePersonne = (f) => ({ prenom: f.prenom.cible.value.trim(), nom: f.nom.cible.value.trim(), email: f.email.cible.value.trim(), telephone: f.tel.controle.lire() || null });
function erreurServeur(err, f, zone, defaut) {
  if (!err?.details?.champ && err?.code === 'EMAIL_TAKEN') { f.email.erreur(err.message); f.email.focaliser(); toast('erreur', err.message); return; }
  afficherErreurServeur(err, { prenom: f.prenom, nom: f.nom, email: f.email, telephone: f.tel }, { zone, defaut });
}

// ------------------------------------------------------------------ Mot de passe temporaire

/** Alerte 079 et feuille 085 : le mot de passe n'est affiché qu'une fois et n'est jamais gardé. */
export function montrerMotDePasse(c, motDePasse, { nouveau = false } = {}) {
  const mobile = isMobileViewport();
  const titre = nouveau ? `Compte créé pour ${nomCourt(c)}` : `Nouveau mot de passe pour ${nomCourt(c)}`;
  const phrase = nouveau ? `Voici son mot de passe temporaire. Il se connectera avec ${c.email}.` : 'L’ancien ne fonctionne plus. Voici le mot de passe temporaire :';
  const code = h(`div mono ${mobile ? 'h-66 r-20 fn' : 'm-6-0-12 h-62 r-18'} bg-fff sh-0-0-0-1-n12 fx ac jc fs-25 fw-600`, { 'aria-label': 'Mot de passe temporaire' });
  // Les groupes sont séparés par une marge : une sélection à la souris copie le mot de passe exact.
  (String(motDePasse).match(/.{1,4}/g) || []).forEach((g, i) => code.append(h(`span ${i ? 'ml-15' : ''}`, g)));
  const copie = mobile ? 'Copier le mot de passe' : 'Copier';
  const bCopier = h(mobile ? `button b ${GROS}` : 'button b', { onClick: async () => {
    try { await navigator.clipboard.writeText(motDePasse); bCopier.textContent = 'Copié'; } catch { bCopier.textContent = 'Sélectionnez le texte'; getSelection()?.selectAllChildren(code); }
    setTimeout(() => { bCopier.textContent = copie; }, 2000);
  } }, copie);
  const note = h('div nb k-a', h('span c-8F5200 fx fn', ico('attention', 20, 2)), h('span f1 mw0', h('b fw-650 db', 'Affiché une seule fois'), `Transmettez-le maintenant. ${c.prenom} choisira son propre mot de passe à sa ${nouveau ? 'première' : 'prochaine'} connexion.`));
  const finir = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => o.fermer() }, 'Terminé');
  const n = mobile
    ? h(`section feuille haute-694 ${FEUILLE_M}`, teteFeuilleM(nouveau ? 'Mot de passe temporaire' : 'Mot de passe réinitialisé'), h('div f1 mh0 fx col gap-13 corps',
      h('div fx col ac tc p-14-10-4', app('a-cou w-68 h-68 r-20', 'ico-cadenas'), h('h2 fs-21 fw-700 ls-n0_02em m-16-0-6', titre), h('p c-3B3E45 lh-1_45', phrase)), code, bCopier, note), finir)
    : h('section al w-460', app('a-cou w-60 h-60 r-18', 'ico-cadenas'), h('h2 m-18-0-8 fs-21', titre), h('p mb-8', phrase), code, note, h('div gd gc-x2 gap-10 mt-16', bCopier, finir));
  const o = ouvrirVoile(n, { label: titre, focus: false, fermable: false });
  n.querySelector('[data-fermer]')?.addEventListener('click', () => o.fermer());
  if (!mobile) finir.focus({ preventScroll: true });
}

/** Alerte 271, puis 079. */
export async function reinitialiserMotDePasse(c) {
  if (!(await confirmer({ icone: ['a-fac', 'ico-cadenas'], titre: `Réinitialiser le mot de passe de ${c.prenom}\u00a0?`, action: 'Réinitialiser', texte: 'Son mot de passe actuel ne fonctionnera plus. Un mot de passe temporaire s’affichera une seule fois.' }))) return;
  try {
    const r = await resetMembrePassword(c.id);
    montrerMotDePasse(c, r.mot_de_passe_temporaire);
    signaler('conducteurs');
  } catch (err) { toast('erreur', err?.message || 'Impossible de réinitialiser ce mot de passe.'); }
}

export async function envoyerLien(c) {
  try { await envoyerLienApplication(c.id); toast('info', `${nomCourt(c)} est prévenu`, 'par e-mail'); } catch (err) { toast('erreur', err?.message || 'Impossible d’envoyer le lien.'); }
}

// ------------------------------------------------------------------ Désactiver, réactiver

/** Alerte 080. Renvoie true une fois le compte désactivé. */
export async function desactiverConducteur(c, { apres = null } = {}) {
  const v = c.vehiculeActuel;
  const ok = await confirmer({
    personne: c, titre: `Désactiver ${nomComplet(c)}\u00a0?`, action: 'Désactiver', danger: true,
    texte: [`${c.prenom} ne pourra plus se connecter. Son historique est conservé${v ? `, et son affectation à la ${nomVehicule(v)} se termine aujourd’hui` : ''}.`, 'Vous pourrez réactiver ce compte depuis « Désactivés ».'],
  });
  if (!ok) return false;
  try { await disableMembre(c.id); } catch (err) { toast('erreur', err?.message || 'Impossible de désactiver ce conducteur.'); return false; }
  toast('reussite', 'Conducteur désactivé', nomComplet(c));
  signaler('conducteurs');
  apres?.();
  return true;
}
export async function reactiverConducteur(bouton, c, { apres = null } = {}) {
  await occuper(bouton, async () => {
    try {
      await enableMembre(c.id);
      toast('reussite', 'Conducteur réactivé', nomComplet(c));
      signaler('conducteurs');
      apres?.(c.id);
    } catch (err) { toast('erreur', err?.message || 'Impossible de réactiver ce conducteur.'); }
  });
}

// ------------------------------------------------------------------ Nouveau conducteur

export async function ouvrirNouveauConducteur({ apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const vehicules = (await donnees.vehicules().catch(() => [])).filter((v) => !v.conducteur);
  const f = champsPersonne(null, mobile);
  const vehicule = champ('Véhicule affecté (facultatif)', liste([['', 'Aucun pour l’instant'], ...vehicules.map((v) => [v.id, `${nomVehicule(v)} · ${v.plaque}`])], '', null, { vide: 'Aucun pour l’instant', label: 'Véhicule affecté', chevron: mobile ? 15 : 0, classes: `${m} ${mobile ? 'ph' : ''}` }));
  const zone = h('div vide-cache');
  const lire = () => ({ ...lirePersonne(f), vehicule_id: vehicule.controle.lire() || null });
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    if (!toutValide([f.prenom, f.nom, f.email, f.tel])) return;
    remplir(zone);
    await occuper(bouton, async () => {
      try {
        const r = await createMembre({ ...lire(), role: 'conducteur' });
        o.fermer();
        montrerMotDePasse(r.utilisateur, r.mot_de_passe_temporaire, { nouveau: true });
        signaler('conducteurs');
        apres?.(r.utilisateur.id);
      } catch (err) { erreurServeur(err, f, zone, 'Impossible de créer ce conducteur.'); }
    });
  } }, 'Créer le conducteur');
  const phrase = 'Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l’étape suivante.';
  let n;
  if (mobile) {
    n = h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Nouveau conducteur'), h('div f1 mh0 fx col gap-13 corps', deux('gap-10', f.prenom, f.nom), f.email, f.tel, vehicule, h('div mut fs-13_5', phrase), zone), bouton);
  } else {
    const rond = h('div');
    const nom = h('h2 fs-22 fw-700 ls-n0_028em m-18-0-4');
    const tel = h('b fs-15 fw-600');
    const apercu = () => {
      const p = lire();
      remplir(rond, grandAvatar({ prenom: p.prenom, nom: p.nom }, 'w-112 h-112 fs-38 fw-600'));
      if (p.prenom || p.nom) { rond.firstChild.style.setProperty('background', 'linear-gradient(165deg, #5FC0FF, #0A63E8)'); rond.firstChild.style.setProperty('box-shadow', '0 14px 30px rgba(10, 99, 232, .28), inset 0 1px 1px rgba(255, 255, 255, .5)'); }
      nom.textContent = `${p.prenom} ${p.nom}`.trim() || 'Nouveau conducteur';
      tel.textContent = telAffiche(p.telephone);
    };
    n = h('section feuille w-860 mb-94', h('div gd gc-270-1fr corps mh0', h('div bg-v11 p-44-22-28 fx col ac tc', rond, nom, tel, h('span mut mta pt-24', phrase)),
      h('div p-26-28-22 fx col gap-17', h('h1 fs-23 fw-700 ls-n0_028em', 'Nouveau conducteur'), h('div gd gc-1fr-1fr gap-12', f.prenom, f.nom), f.email, f.tel, vehicule, zone, h('div mt-8 fx jb', annuler(), bouton))));
    n.addEventListener('input', apercu);
    apercu();
  }
  const depart = JSON.stringify(lire());
  const o = ouvrirVoile(n, { label: 'Nouveau conducteur', modifie: () => JSON.stringify(lire()) !== depart, objet: 'ce conducteur' });
}

// ------------------------------------------------------------------ Modifier

export function ouvrirModifierConducteur(c, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const f = champsPersonne(c, mobile);
  let quals = trierQualifications(c.qualifications);
  const dispo = choix([['active', 'Actif'], ['conge', 'En congé']], c.disponibilite === 'conge' ? 'conge' : 'active', null, mobile ? { ...CHOIX_M(2), label: 'Disponibilité' } : { label: 'Disponibilité' });
  const voulus = new Set(quals.filter(estPermis).map((q) => q.type));
  const pastilles = h('div fx ac gap-8 mw0', { role: 'group', 'aria-label': 'Permis' }, PERMIS.map((p) => {
    const b = h('button', { onClick: () => { const t = `permis_${p}`; if (voulus.has(t)) voulus.delete(t); else voulus.add(t); peindre(); } }, p);
    const peindre = () => { const on = voulus.has(`permis_${p}`); b.className = `pf-h-40 pf-mnw-56 pf-r-20 pf-fs-14_5 pf-fw-650 ${on ? 'pf-bg-16171A pf-c-fff' : 'pf-bg-E6E9EF pf-c-4D5058'}`; b.setAttribute('aria-pressed', String(on)); };
    peindre();
    return b;
  }));
  const zone = h('div vide-cache');
  const zoneQ = h('div');
  const recharger = async () => { quals = trierQualifications((await donnees.equipe(true)).find((u) => u.id === c.id)?.qualifications || quals); peindreQ(); };
  const ouvrirQ = (q = null) => ouvrirQualification({ ...c, qualifications: quals }, q, { apres: recharger });
  function peindreQ() {
    const autres = quals.filter((q) => !estPermis(q));
    const cp = { ...c, qualifications: quals };
    if (mobile) {
      remplir(zoneQ, h('div bg-fff r-18 sh-carte p-2-16', autres.map((q) => [h('button fx ac gap-10 mnh-44 w100 tl', { onClick: () => ouvrirQ(q) }, h('span f1 mw0', LIBELLES[q.type]), h(`b ${couleurTexte(q)} fw-600 nw tr`, q.dateExpiration && joursEntre(new Date(), dateDe(q.dateExpiration)) <= 60 ? dateCourte(q.dateExpiration, { annee: false }) : dateQualification(q)), h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4))), hr()]),
        h('button blu fw-600 mnh-44 w100 tl', { onClick: () => ouvrirQ() }, 'Ajouter une qualification')));
    } else {
      remplir(zoneQ, carte('Qualifications', h('button soft', { onClick: () => ouvrirQ() }, 'Ajouter une qualification'), autres.length ? autres.map((q) => rangee('mnh-44', { titre: nomQualification(q.type, cp), droite: [
        h(`span ${couleurTexte(q)}`, q.dateExpiration && Math.abs(joursEntre(new Date(), dateDe(q.dateExpiration))) <= 60 ? dateLongue(q.dateExpiration, { jour: false }) : dateQualification(q)),
        h('button lk', { 'aria-label': `Modifier ${LIBELLES[q.type]}`, onClick: () => ouvrirQ(q) }, 'Modifier'), h('button mut fx', { 'aria-label': `Retirer ${LIBELLES[q.type]}`, onClick: () => retirerQualification(q, cp, { apres: recharger }) }, ico('croix', 14, 2.4))] })) : [vide('Aucune qualification.')]));
    }
  }
  peindreQ();
  const lire = () => ({ ...lirePersonne(f), disponibilite: dispo.valeur });
  const empreinte = () => JSON.stringify([lire(), [...voulus].sort()]);
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    if (!toutValide([f.prenom, f.nom, f.email, f.tel])) return;
    remplir(zone);
    await occuper(bouton, async () => {
      try {
        const corps = lire();
        // Un numéro inchangé, même étranger, est renvoyé tel qu'il est enregistré.
        if (corps.telephone === f.telDepart) corps.telephone = c.telephone;
        await updateMembre({ id: c.id, ...corps });
        for (const p of PERMIS) {
          const type = `permis_${p}`;
          const q = quals.find((x) => x.type === type);
          if (voulus.has(type) && !q) await saveQualification({ conducteur_id: c.id, type });
          else if (!voulus.has(type) && q) await deleteQualification(q.id);
        }
        o.fermer();
        toast('reussite', 'Conducteur enregistré', `${corps.prenom} ${corps.nom}`);
        signaler('conducteurs');
        apres?.();
      } catch (err) { signaler('conducteurs'); erreurServeur(err, f, zone, 'Impossible d’enregistrer ce conducteur.'); }
    });
  } }, 'Enregistrer');
  f.telDepart = f.tel.controle.lire() || null;
  const desactiver = async () => { if (await desactiverConducteur(c, { apres: () => apres?.('desactive') })) o.fermer(); };
  const n = mobile
    ? h(`section feuille haute-792 ${FEUILLE_M}`, teteFeuilleM('Modifier le conducteur'), h('div f1 mh0 fx col gap-13 corps', deux('gap-10', f.prenom, f.nom), f.email, f.tel, h('div fn', dispo), h('div fx ac gap-12 mw0', h('b fw-650 f1', 'Permis'), pastilles), zoneQ, zone), bouton, h('button red fw-600 h-28 fn', { onClick: desactiver }, 'Désactiver ce conducteur'))
    : h('section feuille w-720', teteFeuille('Modifier le conducteur', null, avatar(c, 'w-52 h-52 fs-18')), h('div p-18-28-22 fx col gap-16 corps', deux('gap-12', f.prenom, f.nom), deux('gap-12', f.email, f.tel),
      deux('gap-12', h('div fl', 'Disponibilité', dispo), h('div', h('div fl', 'Permis'), h('div h-6'), pastilles)), zoneQ, zone),
    piedFeuille(h('button red fw-600 fs-14', { onClick: desactiver }, 'Désactiver ce conducteur'), h('span f1'), annuler(), bouton));
  const depart = empreinte();
  const o = ouvrirVoile(n, { label: 'Modifier le conducteur', modifie: () => empreinte() !== depart, objet: `la fiche de ${nomComplet(c)}` });
}
const couleurTexte = (q) => ({ red: 'red', amb: 'amb', grn: '' })[tonQualification(q)];

// ------------------------------------------------------------------ Qualifications

/** Confirmation sur le modèle de l'alerte 013. */
export async function retirerQualification(q, c, { apres = null } = {}) {
  if (!(await confirmer({ icone: ['a-sin', 'ico-supprimer'], titre: `Supprimer « ${LIBELLES[q.type]} »\u00a0?`, texte: `La qualification est retirée de la fiche de ${nomComplet(c)}, avec son échéance.`, action: 'Supprimer', danger: true }))) return false;
  try {
    await deleteQualification(q.id);
    toast('reussite', 'Qualification supprimée', LIBELLES[q.type]);
    signaler('conducteurs');
    apres?.();
    return true;
  } catch (err) { toast('erreur', err?.message || 'Impossible de supprimer cette qualification.'); return false; }
}

/** Ajouter ou modifier une qualification (268). q : qualification existante. */
export function ouvrirQualification(c, q = null, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const prises = new Set((c.qualifications || []).map((x) => x.type));
  const types = q ? [q.type] : ['visite_medicale', 'fco', 'carte_conducteur', 'adr', 'caces', 'permis_B', 'permis_C', 'permis_CE', 'permis_D'].filter((t) => !prises.has(t));
  if (!types.length) { toast('info', 'Toutes les qualifications sont déjà enregistrées', nomComplet(c)); return; }
  const type = champ('Type', liste(types.map((t) => [t, LIBELLES[t]]), types[0], null, { label: 'Type', classes: m }));
  if (q) type.controle.disabled = true;
  const format = (v) => dateLongue(v, { jour: false });
  const obtenue = verifier(champ('Obtenue le (facultatif)', champDate(q?.dateObtention || null, () => { obtenue.erreur(null); expire.erreur(null); }, { label: 'Obtenue le', format, max: aujourdhuiIso(), classes: m, effacable: true })), (v) => (v && v > aujourdhuiIso() ? 'La date ne peut pas être dans le futur.' : null), { initial: q?.dateObtention });
  const expire = verifier(champ('Valable jusqu’au', champDate(q?.dateExpiration || null, () => expire.erreur(null), { label: 'Valable jusqu’au', format, classes: m, effacable: true })), (v) => {
    const o = obtenue.controle.lire();
    return o && v && v <= o ? 'La date d’expiration doit suivre la date d’obtention.' : null;
  }, { initial: q?.dateExpiration });
  let fichier = null;
  const zoneF = h('div mnh-48 r-14 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 p-6-7-6-14 fx ac gap-12 c-3B3E45 fw-500 fs-13_5');
  const cDoc = champ('Document (facultatif)', zoneF, { bloc: true });
  const peindreF = () => remplir(zoneF, h('span f1 mw0 nw ovh ell', fichier ? fichier.name : 'Certificat ou attestation.'), h('button soft bg-fff h-34 r-17', { onClick: () => { if (fichier) { fichier = null; peindreF(); return; } choisirFichier((x) => { const r = refus(x, mobile); cDoc.erreur(r ? `${r[0]}. ${r[1]}` : null); if (!r) { fichier = x; peindreF(); } }); } }, fichier ? 'Retirer' : 'Choisir'));
  peindreF();
  const zone = h('div vide-cache');
  const lire = () => ({ type: type.controle.lire(), date_obtention: obtenue.controle.lire() || null, date_expiration: expire.controle.lire() || null });
  const titre = q ? 'Modifier la qualification' : 'Ajouter une qualification';
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    if (!toutValide([obtenue, expire])) return;
    const x = lire();
    remplir(zone);
    await occuper(bouton, async () => {
      try {
        await saveQualification({ conducteur_id: c.id, ...x });
        let echec = null;
        if (fichier) {
          const t = { fco: 'attestation_fco', carte_conducteur: 'carte_conducteur' }[x.type] || (x.type.startsWith('permis_') ? 'permis_recto' : 'autre');
          try { await envoyerDocument({ type: 'conducteur', id: c.id }, { type: t, nom: t === 'attestation_fco' ? 'Attestation FCO' : LIBELLES[x.type], expire: x.date_expiration, fichier }); } catch (err) { echec = err?.message || 'Impossible d’enregistrer ce document.'; }
        }
        o.fermer();
        if (echec) toast('erreur', 'Document non joint', echec); else toast('reussite', q ? 'Qualification enregistrée' : 'Qualification ajoutée', `${LIBELLES[x.type]} · ${nomCourt(c)}`);
        signaler('conducteurs');
        apres?.();
      } catch (err) { afficherErreurServeur(err, { date_obtention: obtenue, date_expiration: expire }, { zone, defaut: 'Impossible d’enregistrer cette qualification.' }); }
    });
  } }, q ? 'Enregistrer' : 'Ajouter');
  const supprimer = q ? h(`button red fw-600 ${mobile ? 'h-28 fn' : 'fs-14'}`, { onClick: async () => { if (await retirerQualification(q, c, { apres })) o.fermer(); } }, 'Supprimer') : null;
  const n = mobile
    ? h(`section feuille ${FEUILLE_M}`, teteFeuilleM(titre, nomComplet(c)), h('div f1 mh0 fx col gap-13 corps', type, obtenue, expire, cDoc, zone), bouton, supprimer)
    : h('section feuille w-560', teteFeuille(titre, nomComplet(c), avatar(c, 'w-44 h-44 fs-15')), h('div p-18-28-22 fx col gap-16 corps', type, deux('gap-12', obtenue, expire), cDoc, zone), piedFeuille(supprimer, h('span f1'), annuler(), bouton));
  const depart = JSON.stringify(lire());
  const o = ouvrirVoile(n, { label: titre, focus: false, modifie: () => Boolean(fichier) || JSON.stringify(lire()) !== depart, objet: 'cette qualification' });
}

// ------------------------------------------------------------------ Informations pour désigner (269)

export function ouvrirDesignation(c, infos, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const i = infos || {};
  const date = (label, valeur, onCh = null) => champ(label, champDate(valeur || null, onCh, { label, format: (v) => dateLongue(v, { jour: false }), max: aujourdhuiIso(), classes: m, effacable: true }));
  const naissance = verifier(date('Date de naissance', i.dateNaissance, () => { naissance.erreur(null); delivre.erreur(null); }), erreurDateNaissance, { initial: i.dateNaissance });
  const lieu = verifier(champ('Lieu de naissance', saisie(m, i.lieuNaissance, { maxlength: '120' })), (v) => erreurNomPersonne(v, { libelle: 'Le lieu de naissance', obligatoire: false, max: 120 }), { initial: i.lieuNaissance });
  const adresse = champ('Adresse', saisie(m, i.adressePostale, { maxlength: '255' }));
  const numero = champ('N° de permis', saisie(m, i.permisNumero, { maxlength: '40' }));
  const delivre = verifier(date('Délivré le', i.permisDelivreLe, () => delivre.erreur(null)), (v) => erreurPermisDelivre(v, naissance.controle.lire()), { initial: i.permisDelivreLe });
  const autorite = champ('Par', saisie(m, i.permisAutorite, { maxlength: '120' }));
  const zone = h('div vide-cache');
  const lire = () => ({ date_naissance: naissance.controle.lire() || null, lieu_naissance: lieu.cible.value.trim() || null, adresse_postale: adresse.cible.value.trim() || null, permis_numero: numero.cible.value.trim() || null, permis_delivre_le: delivre.controle.lire() || null, permis_autorite: autorite.cible.value.trim() || null });
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => {
    if (!toutValide([naissance, lieu, delivre])) return;
    remplir(zone);
    occuper(bouton, async () => {
      try {
        await updateMembre({ id: c.id, ...lire() });
        o.fermer();
        toast('reussite', 'Informations enregistrées', nomComplet(c));
        signaler('conducteurs');
        apres?.();
      } catch (err) {
        afficherErreurServeur(err, { date_naissance: naissance, lieu_naissance: lieu, adresse_postale: adresse, permis_numero: numero, permis_delivre_le: delivre, permis_autorite: autorite }, { zone, defaut: 'Impossible d’enregistrer ces informations.' });
      }
    });
  } }, 'Enregistrer');
  const texte = `Demandées par antai.gouv.fr pour désigner ${c.prenom} comme conducteur. Visibles seulement par les gestionnaires et par le conducteur.`;
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Informations pour désigner', nomComplet(c)), h('div f1 mh0 fx col gap-13 corps', h('div mut fs-13_5', texte), naissance, lieu, adresse, numero, deux('gap-10', delivre, autorite), zone), bouton)
    : h('section feuille w-640', teteFeuille('Informations pour désigner', nomComplet(c), avatar(c, 'w-44 h-44 fs-15')), h('div p-18-28-22 fx col gap-16 corps', h('div mut fs-14 mt-n4', texte), deux('gap-12', naissance, lieu), adresse, h('div gd gc-m3 gap-12', numero, delivre, autorite), zone), piedFeuille(h('span f1'), annuler(), bouton));
  const depart = JSON.stringify(lire());
  const o = ouvrirVoile(n, { label: 'Informations pour désigner', focus: false, modifie: () => JSON.stringify(lire()) !== depart, objet: 'ces informations' });
}

// ------------------------------------------------------------------ Affecter un véhicule (073, 087)

const quand = (v) => { const d = dateDe(v); return `${moisCourt(d)} ${d.getFullYear()}`; };
export const periodeMois = (a, maj = true) => { const t = `${quand(a.debut)} → ${a.fin ? quand(a.fin) : 'en cours'}`; return maj ? majuscule(t) : t; };
export const pastille = (a) => h(`span pil ${a.fin ? 'k-n' : 'k-g'}`, a.fin ? 'Terminée' : 'En cours');
export const lignesVehicules = (l, haut, { maj = true, onClick = null } = {}) => l.map((a) => rangee(haut, { gauche: vignette(a), titre: nomVehicule(a), sous: periodeMois(a, maj), droite: pastille(a), onClick: onClick ? () => onClick(a) : null }));

export async function ouvrirAffecterVehicule(c, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const m = mobile ? 'h-50 r-16 fs-16' : '';
  const actuel = c.vehiculeActuel;
  const [vehicules, histo] = await Promise.all([donnees.vehicules().catch(() => []), historyAffectations({ conducteur_id: c.id }).then((r) => r.affectations || []).catch(() => [])]);
  const options = [...(actuel ? [['', 'Aucun véhicule']] : []), ...vehicules.filter((v) => v.id !== actuel?.id).sort((a, b) => Boolean(a.conducteur) - Boolean(b.conducteur)).map((v) => [v.id, `${nomVehicule(v)} · ${v.plaque}`])];
  const choixV = champ('Nouveau véhicule', liste(options, null, () => { choixV.erreur(null); dire(); }, { label: 'Nouveau véhicule', classes: m }));
  const mini = actuel?.depuis && jourPlus(actuel.depuis, 1) <= aujourdhuiIso() ? jourPlus(actuel.depuis, 1) : null;
  const date = champ('À partir du', champDate(aujourdhuiIso(), () => { date.erreur(null); dire(); }, { label: 'À partir du', format: (x) => dateLongue(x, { jour: false }), min: mini, max: aujourdhuiIso(), classes: m }));
  const fin = () => { const veille = jourPlus(date.controle.lire(), -1); return actuel?.depuis && veille < actuel.depuis ? actuel.depuis : veille; };
  const note = h('span f1 mw0');
  const info = h('div nb k-b', { 'aria-live': 'polite' }, h('span c-0058D6 fx fn', ico('info', 20, 2)), note);
  function dire() {
    const id = choixV.controle.lire();
    const v = vehicules.find((x) => x.id === id);
    const phrases = [];
    if (actuel && id !== null) phrases.push(`L’affectation à la ${nomVehicule(actuel)} se terminera le ${dateLongue(fin(), { jour: false, annee: false })}.`, ...(mobile ? [] : ['Elle n’aura plus de conducteur.']));
    if (v?.conducteur) phrases.push(`${nomCourt(v.conducteur)} n’aura plus de véhicule.`);
    enDouceur(info, () => { note.textContent = phrases.join(' '); info.hidden = !phrases.length; });
  }
  dire();
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: async () => {
    const id = choixV.controle.lire();
    if (id === null) { choixV.erreur('Choisissez un véhicule.'); choixV.focaliser(); toast('erreur', 'Choisissez un véhicule.'); return; }
    await occuper(bouton, async () => {
      try {
        if (id === '') await endAffectation(actuel.affectationId, fin());
        else await assignAffectation({ vehicule_id: id, conducteur_id: c.id, debut: date.controle.lire() });
        o.fermer();
        toast('reussite', id === '' ? 'Affectation terminée' : 'Véhicule affecté', id === '' ? nomComplet(c) : `${nomVehicule(vehicules.find((x) => x.id === id))} · ${nomCourt(c)}`);
        signaler('vehicules', 'conducteurs');
        apres?.();
      } catch (err) {
        const msg = err?.message || 'Impossible d’affecter ce véhicule.';
        const cible = err?.details?.champ === 'debut' || /date|affectation/i.test(msg) ? date : choixV;
        cible.erreur(msg); cible.focaliser(); toast('erreur', msg);
      }
    });
  } }, 'Affecter le véhicule');
  const sous = `${nomComplet(c)} · ${actuel ? `actuellement ${nomVehicule(actuel)}` : 'sans véhicule'}`;
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Affecter un véhicule', sous), h('div f1 mh0 fx col gap-13 corps', choixV, date, info, histo.length ? [h('b fw-650 p-4-4-0', 'Historique des affectations'),
      h('div bg-fff r-18 sh-carte p-2-16 fn', histo.map((a, i) => [i ? hr() : null, h('div fx ac gap-10 mnh-56', h('span f1 mw0', nomVehicule(a), h('span mut db fs-13', a.fin ? periodeMois(a) : majuscule(quand(a.debut)))), h(`b ${a.fin ? 'mut' : 'grn'} fw-600 nw tr`, a.fin ? 'Terminée' : 'En cours'))]))] : null), bouton)
    : h('section feuille w-700', teteFeuille('Affecter un véhicule', sous, avatar(c, 'w-52 h-52 fs-18')), h('div p-18-28-22 fx col gap-16 corps', deux('gap-12', choixV, date), info,
      carte('Historique des affectations', null, histo.length ? lignesVehicules(histo, 'mnh-60', { maj: false }) : [vide('Aucune affectation enregistrée.')])), piedFeuille(h('span f1'), annuler(), bouton));
  const o = ouvrirVoile(n, { label: 'Affecter un véhicule', focus: false, modifie: () => choixV.controle.lire() !== null, objet: 'l’affectation' });
}
