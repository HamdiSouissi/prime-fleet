// Sections des réglages : rappels (151, 168), types d'échéances (152, 169, 272), catégories (153, 170, 273), lecture des factures (154, 171), application conducteur (155, 172), amendes et sinistres (156, 173).
import {
  deleteCategorieDepense, envoyerLienApplication, getApplicationConducteur, getLecture, getReglagesSinistresAmendes, listCategoriesDepense, listTypesEcheance, saveApplicationConducteur, saveCategorieDepense, saveLecture,
  saveRappels, saveReglagesSinistresAmendes, saveTypeEcheance, testRappel,
} from '../api.js';
import { donnees, signaler } from '../donnees.js';
import { CHOIX_M, GROS } from '../fiches.js';
import { afficherErreurServeur, app, champ, champNombre, champTel, choix, confirmer, dateCourte, erreurEmail, erreurTel, h, heure, hr, ico, km, liste, nombre, nomCourt, occuper, ouvrirActions, ouvrirMenuListe, pluriel, telAffiche, telInternational, toast, toutValide, verifier } from '../ui.js';
import { CATEGORIES, champDecimal } from './couts-feuilles.js';
import { bascule, carteChamps, carteLignes, carteM, choixM, deux, enregistre, groupe, groupeM, ligne, ligneM, menuDoux, modifierReglage, noteM, taille, texteIntro } from './reglages-outils.js';
import { feuille, ligneInter } from './sinistres-feuilles.js';

const echec = (err) => toast('erreur', err?.message || 'Impossible d’enregistrer.');
const emailFacultatif = (v) => (v ? erreurEmail(v) : null);
const entier = (texte) => (v) => (v === null || v === '' || v < 1 ? texte : null);

// ------------------------------------------------------------------ Rappels et notifications

const HEURES = ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30'];
const heureCourte = (v) => v.replace(/^0/, '');

export async function sectionRappels(s) {
  const d = await s.charger(() => donnees.rappels(true), 'les réglages');
  if (!d) return;
  let r = d.reglages;
  const l = s.lecture;
  const sauver = async (patch) => { r = (await saveRappels(patch)).reglages; signaler('rappels'); };
  const puis = async (patch) => { try { await sauver(patch); peindre(); } catch (err) { echec(err); } };
  const inter = (label, cle, champApi) => bascule(label, r[cle] !== false, (v) => sauver({ [champApi]: v }), l);
  const heures = [...new Set([...HEURES, r.heureEnvoi])].sort().map((x) => [x, heureCourte(x)]);
  const noms = [...(d.gestionnaires ?? [])].sort((a, b) => (b === s.user.prenom) - (a === s.user.prenom)).join(', ');
  const destinataires = [[true, noms], [false, 'Désactivé']];
  const ajouter = () => modifierReglage({ titre: 'Ajouter un délai', nom: 'Jours avant l’échéance', valeur: null, controle: () => champNombre(null, { classes: taille(), attrs: { maxlength: '3' } }),
    regle: (v) => entier('Indiquez un nombre de jours.')(v) || (v > 365 ? '365 jours au plus.' : r.paliers.includes(v) ? 'Ce délai existe déjà.' : null), enregistrer: async (v) => { await sauver({ paliers: [...r.paliers, v] }); peindre(); } });
  const retirer = (p) => puis({ paliers: r.paliers.filter((x) => x !== p) });
  const adresse = () => modifierReglage({ nom: 'Une adresse en plus', valeur: r.adresseSupplementaire, attrs: { type: 'email', maxlength: '190' }, regle: emailFacultatif, enregistrer: async (v) => { await sauver({ adresse_supplementaire: v || null }); peindre(); } });
  const essai = (e) => occuper(e.currentTarget, async () => { try { const x = await testRappel(); toast('reussite', 'E-mail d’essai envoyé', x.destinataire); } catch (err) { toast('erreur', err?.message || 'Envoi impossible.'); } });
  const dernier = d.dernierEnvoi ? `Dernier rappel envoyé le ${dateCourte(d.dernierEnvoi.le)} à ${heure(d.dernierEnvoi.le)} · ${pluriel(d.dernierEnvoi.nombre, 'e-mail')}` : 'Aucun rappel envoyé pour l’instant';

  function peindre() {
    const paliers = [...r.paliers].sort((a, b) => b - a);
    if (s.mobile) {
      const delais = () => ouvrirActions('Quand prévenir', [...paliers.map((p) => ({ icone: 'croix', label: `Retirer ${pluriel(p, 'jour')} avant`, action: () => retirer(p) })), paliers.length < 5 ? { icone: 'plus', label: 'Ajouter un délai', action: ajouter } : null]);
      s.montrer({}, h('div premier-ecran ecran-13', carteM([
        ligneM('mnh-52', 'Rappels par e-mail', { valeur: inter('Rappels par e-mail', 'actif', 'actif') }),
        ligneM('mnh-46', 'Quand prévenir', { valeur: paliers.length ? `${paliers.join(', ')} j` : 'Aucun', onClick: l ? null : delais }),
        choixM('mnh-46', 'Heure d’envoi', heures, r.heureEnvoi, (v) => puis({ heure_envoi: v }), { desactive: l }),
        ligneM('mnh-52', 'Relancer chaque lundi', { valeur: inter('Relancer chaque lundi', 'relanceLundi', 'relance_lundi') }),
        ligneM('mnh-52', 'Rappel la veille d’un rendez-vous', { valeur: inter('Rappel la veille d’un rendez-vous', 'veilleRdv', 'veille_rdv') }),
      ]), groupeM('Qui reçoit les rappels', carteM([
        l ? ligneM('mnh-46', 'Les gestionnaires', { valeur: r.destGestionnaires ? noms : 'Désactivé' })
          : h('button w100 tl fx ac gap-10 mnh-46', { onClick: () => choixGestionnaires(peindreChoix) }, h('span f1 mw0', 'Les gestionnaires'), h(`b fw-600 nw tr ${r.destGestionnaires ? '' : 'mut'}`, r.destGestionnaires ? noms : 'Désactivé')),
        ligneM('mnh-52', 'Le conducteur concerné', { valeur: inter('Le conducteur concerné', 'destConducteur', 'dest_conducteur') }),
        ligneM('mnh-54', 'Une adresse en plus', { sous: r.adresseSupplementaire || 'Aucune', onClick: l ? null : adresse }),
      ])), h(`button cap ${GROS}`, { onClick: essai }, 'M’envoyer un e-mail d’essai')),
      noteM(dernier), groupeM('Notifications', carteM([
        ligneM('mnh-52', 'Facture envoyée par un conducteur', { valeur: inter('Facture envoyée par un conducteur', 'notifFactureConducteur', 'notif_facture_conducteur') }),
        ligneM('mnh-52', 'Anomalie signalée', { valeur: inter('Anomalie signalée', 'notifAnomalie', 'notif_anomalie') }),
        ligneM('mnh-52', 'Kilométrage non saisi depuis 3 jours', { valeur: inter('Kilométrage non saisi depuis 3 jours', 'notifKmAbsent', 'notif_km_absent') }),
      ])));
      return;
    }
    const pastille = (p) => h('button pil k-n', { 'aria-haspopup': 'menu', disabled: l, 'aria-label': `${pluriel(p, 'jour')} avant`, onClick: (e) => ouvrirMenuListe(e.currentTarget, [{ label: 'Retirer', danger: true, action: () => retirer(p) }], { largeur: 150 }) }, `${pluriel(p, 'jour')} avant`);
    const qui = h('button mut fw-500', { 'aria-haspopup': 'menu', disabled: l, onClick: (e) => ouvrirMenuListe(e.currentTarget, destinataires.map(([v, t]) => ({ label: t, raccourci: v === r.destGestionnaires ? '✓' : null, action: () => puis({ dest_gestionnaires: v }) })), { largeur: 200, alignement: 'droite', label: 'Les gestionnaires' }) }, r.destGestionnaires ? noms : 'Désactivé');
    s.montrer({ droite: h('button soft', { title: dernier, onClick: essai }, 'M’envoyer un e-mail d’essai') },
      groupe(null, carteLignes([
        ligne('mnh-54', 'Rappels par e-mail', 'Contrôle technique, assurance, entretien, permis', inter('Rappels par e-mail', 'actif', 'actif')),
        ligne('mnh-46', 'Quand prévenir', null, h('div fx ac gap-6 mw0', paliers.map(pastille), paliers.length < 5 && !l ? h('button soft w-30 p-0 fx ac jc', { 'aria-label': 'Ajouter un délai', onClick: ajouter }, ico('plus', 14, 2.6)) : null)),
        ligne('mnh-46', 'Heure d’envoi', null, menuDoux(heures, r.heureEnvoi, (v) => puis({ heure_envoi: v }), { label: 'Heure d’envoi', desactive: l, largeur: 130 })),
        ligne('mnh-54', 'Relancer chaque lundi', 'Tant qu’une échéance dépassée n’est pas régularisée', inter('Relancer chaque lundi', 'relanceLundi', 'relance_lundi')),
        ligne('mnh-54', 'Rappel la veille d’un rendez-vous', 'Quand un rendez-vous a été pris pour l’échéance', inter('Rappel la veille d’un rendez-vous', 'veilleRdv', 'veille_rdv')),
      ])),
      groupe('Qui reçoit les rappels', carteLignes([
        ligne('mnh-42', 'Les gestionnaires', null, qui),
        ligne('mnh-50', 'Le conducteur concerné', 'Pour son permis, sa visite médicale et son véhicule', inter('Le conducteur concerné', 'destConducteur', 'dest_conducteur')),
        ligne('mnh-50', 'Une adresse en plus', r.adresseSupplementaire || 'Aucune', l ? null : h('button lk', { onClick: adresse }, r.adresseSupplementaire ? 'Modifier' : 'Ajouter')),
      ])),
      groupe('Notifications', carteLignes([
        ligne('mnh-42', 'Facture envoyée par un conducteur', null, inter('Facture envoyée par un conducteur', 'notifFactureConducteur', 'notif_facture_conducteur')),
        ligne('mnh-42', 'Anomalie signalée', null, inter('Anomalie signalée', 'notifAnomalie', 'notif_anomalie')),
        ligne('mnh-42', 'Kilométrage non saisi depuis 3 jours', null, inter('Kilométrage non saisi depuis 3 jours', 'notifKmAbsent', 'notif_km_absent')),
      ])));
  }
  const peindreChoix = (v) => puis({ dest_gestionnaires: v });
  const choixGestionnaires = (suite) => ouvrirActions('Les gestionnaires', destinataires.map(([v, t]) => ({ icone: v === r.destGestionnaires ? 'coche' : v ? 'app-conducteurs' : 'croix', label: t, action: () => suite(v) })));
  peindre();
}

// ------------------------------------------------------------------ Types d'échéances

const FREQUENCES = [[null, 'Une seule fois', 'Une seule fois'], [3, 'Tous les 3 mois', '3 mois'], [6, 'Deux fois par an', '2 fois par an'], [12, 'Tous les ans', '1 an'], [24, 'Tous les 2 ans', '2 ans'], [36, 'Tous les 3 ans', '3 ans'], [60, 'Tous les 5 ans', '5 ans']];
const duree = (m) => (m % 12 ? `${m} mois` : pluriel(m / 12, 'an'));
/** Choix proposés pour un type ; avec un kilométrage : « 30 000 km ou 1 an ». */
function frequences(t) {
  const l = FREQUENCES.map(([m, texte]) => [m, t.frequenceKm ? (m ? `${km(t.frequenceKm)} ou ${duree(m)}` : km(t.frequenceKm)) : texte]);
  if (!FREQUENCES.some(([m]) => m === (t.frequenceMois ?? null))) l.push([t.frequenceMois, t.frequenceKm ? `${km(t.frequenceKm)} ou ${duree(t.frequenceMois)}` : `Tous les ${t.frequenceMois} mois`]);
  return l;
}
const selonDocument = (t) => t.cible === 'conducteur' && t.categorie === 'permis' && t.systeme;
const frequenceCourte = (t) => (selonDocument(t) ? 'Selon le document' : t.frequenceKm ? km(t.frequenceKm) : FREQUENCES.find(([m]) => m === (t.frequenceMois ?? null))?.[2] ?? duree(t.frequenceMois));

function ouvrirNouveauType(apres) {
  const mobile = Boolean(taille());
  let cible = 'vehicule';
  const nom = h(`input ${taille()}`, { autocomplete: 'off', maxlength: '60' });
  const cNom = verifier(champ('Nom', nom), (v) => (v.trim().length < 2 ? 'Indiquez un nom.' : null));
  const freq = liste(FREQUENCES.map(([m, t]) => [m, t]), 12, () => {}, { label: 'Revient', classes: taille() });
  const kms = champNombre(null, { suffixe: '\u00a0km', classes: taille() });
  const cKm = champ('Ou tous les (km, facultatif)', kms);
  const qui = choix([['vehicule', 'Un véhicule'], ['conducteur', 'Un conducteur']], cible, (v) => { cible = v; cKm.hidden = v === 'conducteur'; }, mobile ? { ...CHOIX_M(2), classes: 'bg-E6E9EF h-46', label: 'Pour' } : { label: 'Pour' });
  feuille({ titre: 'Nouveau type d’échéance', largeur: 'w-560', haute: 'haute-514', action: 'Ajouter le type', focus: true, modifie: () => nom.value.trim() !== '', defaut: 'Impossible d’ajouter ce type.',
    corps: [champ('Pour', qui, { bloc: true }), cNom, h(`div gd ${mobile ? 'gap-13' : 'gc-m2 gap-12'}`, champ('Revient', freq), cKm)],
    enregistrer: {
      lire: () => (toutValide([cNom]) ? { nom: nom.value.trim(), cible, categorie: cible === 'conducteur' ? 'permis' : 'equipements', frequence_mois: freq.lire(), frequence_km: cible === 'vehicule' ? kms.lire() : null } : null),
      envoyer: saveTypeEcheance, apres: (p) => { toast('reussite', 'Type ajouté', p.nom); apres(); },
    } });
  nom.focus({ preventScroll: true });
}

export async function sectionTypes(s) {
  const d = await s.charger(listTypesEcheance, 'les types');
  if (!d) return;
  const l = s.lecture;
  const recharger = () => { signaler('echeances'); s.relancer(); };
  const sauver = async (t, patch) => {
    await saveTypeEcheance({ id: t.id, frequence_mois: t.frequenceMois, frequence_km: t.frequenceKm, actif: t.actif, ...patch });
    if ('frequence_mois' in patch) t.frequenceMois = patch.frequence_mois;
    if ('actif' in patch) t.actif = patch.actif;
    signaler('echeances');
  };
  const vehicules = d.types.filter((t) => t.systeme && t.cible === 'vehicule');
  const conducteurs = d.types.filter((t) => t.systeme && t.cible === 'conducteur');
  const perso = d.types.filter((t) => !t.systeme);
  const ajouter = () => ouvrirNouveauType(recharger);

  function peindre() {
    if (s.mobile) {
      const modifier = (t) => {
        let actif = t.actif;
        const freq = selonDocument(t) ? null : liste(frequences(t), t.frequenceMois ?? null, () => {}, { label: 'Revient', classes: taille() });
        feuille({ titre: t.nom, sous: t.description, haute: 'haute-324', action: 'Enregistrer', defaut: 'Impossible d’enregistrer.',
          corps: [freq ? champ('Revient', freq) : null, ligneInter(`Activer ${t.nom}`, 'Un type désactivé disparaît du calendrier et des rappels.', actif, (v) => { actif = v; })],
          enregistrer: { envoyer: () => sauver(t, { actif, ...(freq ? { frequence_mois: freq.lire() } : {}) }), apres: () => { enregistre(); peindre(); } } });
      };
      const lignes = (x) => carteM(x.map((t) => ligneM('mnh-45', t.nom, { valeur: t.actif ? frequenceCourte(t) : 'Désactivé', ton: t.actif ? '' : 'mut', onClick: l ? null : () => modifier(t) })));
      s.montrer({}, vehicules.length ? groupeM('Véhicules', lignes(vehicules)) : null, conducteurs.length ? groupeM('Conducteurs', lignes(conducteurs)) : null, perso.length ? groupeM('Vos types', lignes(perso)) : null,
        l ? null : h(`button cap ${GROS}`, { onClick: ajouter }, 'Ajouter un type'));
      return;
    }
    const lignes = (x) => carteLignes(x.map((t) => ligne('mnh-50', t.nom, t.systeme ? t.description : t.ajoutePar ? `Ajouté par ${t.ajoutePar}` : t.description, [
      selonDocument(t) ? menuDoux([[null, 'Selon le document']], null, () => {}, { label: `Fréquence, ${t.nom}`, desactive: l })
        : menuDoux(frequences(t), t.frequenceMois ?? null, async (v) => { try { await sauver(t, { frequence_mois: v }); peindre(); } catch (err) { echec(err); } }, { label: `Fréquence, ${t.nom}`, desactive: l }),
      bascule(`Activer ${t.nom}`, t.actif, (v) => sauver(t, { actif: v }), l)])));
    s.montrer({ droite: l ? null : h('button go', { onClick: ajouter }, 'Ajouter un type') },
      texteIntro('La fréquence propose la prochaine échéance quand vous en marquez une comme faite. Un type désactivé disparaît du calendrier et des rappels.'),
      vehicules.length ? groupe('Véhicules', lignes(vehicules)) : null, conducteurs.length ? groupe('Conducteurs', lignes(conducteurs)) : null, perso.length ? groupe('Vos types', lignes(perso)) : null);
  }
  peindre();
}

// ------------------------------------------------------------------ Catégories de dépenses

const DESCRIPTIONS = { carburant: 'Pleins, AdBlue, recharge électrique', assurance: 'Contrats et franchises', entretien: 'Vidange, révision, pneus, contrôle technique', reparations: 'Pannes, carrosserie, pare-brise' };

/** Nouvelle catégorie, ou « Renommer » avec le nom actuel. */
function ouvrirCategorie(c, apres) {
  const nom = h(`input ${taille()}`, { value: c?.nom ?? '', autocomplete: 'off', maxlength: '60' });
  const cNom = verifier(champ('Nom', nom), (v) => (v.trim().length < 2 ? 'Indiquez un nom.' : null));
  let actif = c?.actif ?? true;
  feuille({ titre: c ? 'Renommer' : 'Nouvelle catégorie', largeur: 'w-480', haute: 'haute-324', action: c ? 'Enregistrer' : 'Ajouter la catégorie', focus: true, defaut: c ? 'Impossible d’enregistrer.' : 'Impossible d’ajouter cette catégorie.',
    modifie: () => nom.value.trim() !== (c?.nom ?? '') || actif !== (c?.actif ?? true),
    corps: [cNom, h('div mut', 'Regroupée sous « Autre » dans le graphique, détaillée dans l’export.'), c ? ligneInter(`Activer ${c.nom}`, 'Proposée dans les dépenses', actif, (v) => { actif = v; }) : null],
    enregistrer: { lire: () => (toutValide([cNom]) ? { id: c?.id, nom: nom.value.trim(), actif } : null), envoyer: saveCategorieDepense, apres: (p) => { if (c) enregistre(); else toast('reussite', 'Catégorie ajoutée', p.nom); signaler('couts'); apres(); } } });
}
function supprimerCategorie(c, apres) {
  return confirmer({ icone: ['a-ech', 'ico-supprimer'], titre: `Supprimer « ${c.nom} »\u00a0?`, danger: true, action: 'Supprimer', classes: 'w-430',
    texte: [c.nbDepenses ? `${c.nbDepenses > 1 ? `Ses ${nombre(c.nbDepenses)} dépenses restent` : 'Sa dépense reste'} dans « Autre ».` : 'Aucune dépense ne l’utilise.', 'Cette action est définitive.'],
    verifier: (b) => occuper(b, async () => { try { await deleteCategorieDepense(c.id); toast('reussite', 'Catégorie supprimée', c.nom); signaler('couts'); apres(); return true; } catch (err) { toast('erreur', err?.message || 'Impossible de supprimer cette catégorie.'); return false; } }) });
}

export async function sectionCategories(s) {
  const d = await s.charger(listCategoriesDepense, 'les catégories');
  if (!d) return;
  const l = s.lecture;
  const fixes = CATEGORIES.filter(([c]) => c !== 'autre');
  const perso = [...(d.categories ?? [])].sort((a, b) => b.nbDepenses - a.nbDepenses || a.nom.localeCompare(b.nom, 'fr'));
  const pastille = (couleur) => h(`span w-9 h-9 rond ${couleur} fn`);
  const ajouter = () => ouvrirCategorie(null, s.relancer);
  const titrePerso = 'Vos catégories, dans « Autre »';
  if (s.mobile) {
    s.montrer({}, carteM(fixes.map(([, nom, , couleur]) => h('div fx ac gap-10 mnh-48', pastille(couleur), h('span f1 mw0', nom), h('b mut fw-600 nw tr', 'Fixe')))),
      perso.length ? groupeM(titrePerso, carteM(perso.map((c) => ligneM('mnh-48', c.nom, { valeur: c.actif ? pluriel(c.nbDepenses, 'dépense') : 'Désactivé', ton: 'mut', onClick: l ? null : () => ouvrirActions(c.nom, [
        { icone: 'crayon', label: 'Renommer', action: () => ouvrirCategorie(c, s.relancer) }, { icone: 'croix', label: 'Supprimer', danger: true, action: () => supprimerCategorie(c, s.relancer) }]) })))) : null,
      l ? null : h(`button cap ${GROS}`, { onClick: ajouter }, 'Ajouter une catégorie'));
    return;
  }
  s.montrer({ droite: l ? null : h('button go', { onClick: ajouter }, 'Ajouter une catégorie') },
    texteIntro('Les quatre catégories du graphique ne se suppriment pas. Les vôtres sont regroupées sous « Autre » dans le graphique et détaillées dans l’export.'),
    groupe('Catégories du graphique', carteLignes(fixes.map(([cle, nom, , couleur]) => ligne('mnh-56', nom, DESCRIPTIONS[cle], h('span mut fw-500', 'Fixe'), pastille(couleur))))),
    perso.length ? groupe(titrePerso, carteLignes(perso.map((c) => ligne('mnh-54', c.nom, [c.ajoutePar ? `Ajoutée par ${c.ajoutePar}` : null, pluriel(c.nbDepenses, 'dépense')].filter(Boolean).join(' · '), [c.actif ? null : h('span pil k-n', 'Désactivé'),
      l ? null : [h('button lk', { onClick: () => ouvrirCategorie(c, s.relancer) }, 'Renommer'), h('button mut fx', { 'aria-label': `Supprimer ${c.nom}`, onClick: () => supprimerCategorie(c, s.relancer) }, ico('croix', 15, 2.4))]])))) : null);
}

// ------------------------------------------------------------------ Lecture des factures

const PROPOSITIONS = [['automatique', 'Automatique'], ['plaque', 'Plaque seulement'], ['conducteur', 'Conducteur seulement']];
const COULEURS_AVATAR = ['pf-pj-reg-c1', 'pf-pj-reg-c2', 'pf-pj-reg-c3', 'pf-pj-reg-c4', 'pf-pj-reg-c5', 'pf-pj-reg-c6', 'pf-pj-reg-c7'];

function initialesCompte(c) {
  const p = String(c.prenom || '').trim();
  const n = String(c.nom || '').trim();
  return `${p.charAt(0)}${n.charAt(0)}`.toUpperCase() || '?';
}

function classeAvatarCompte(c) {
  if (c.role === 'gestionnaire') return 'pf-pj-reg-avatar pf-pj-reg-avatar-g';
  const id = String(c.id || '');
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return `pf-pj-reg-avatar ${COULEURS_AVATAR[hash % COULEURS_AVATAR.length]}`;
}

function cartePhotosJour(pj, mobile) {
  if (!pj || !Array.isArray(pj.comptes)) return null;
  const totalU = Math.max(0, Number(pj.utilisees || 0));
  const totalL = Math.max(1, Number(pj.limite || 1));
  const totalRest = Math.max(0, totalL - totalU);
  const pctTotal = Math.max(0, Math.min(100, Math.round((totalU / totalL) * 100)));

  const fillTotal = h(`i pj-reg-fill${totalRest <= 0 ? ' pj-reg-fill-plein' : ''}`);
  fillTotal.style.setProperty('width', `${pctTotal}%`);
  const tete = h('div pb-12',
    h('div pj-reg-total',
      h('span pj-reg-chiffre', `${totalU} / ${pj.limite ?? totalL}`),
      h('span mut fs-13_5', 'photos lues'),
      h(`b mla fs-13_5 fw-600 ${totalRest <= 0 ? 'amb' : ''}`, totalRest <= 0 ? 'Limite atteinte' : totalRest === 1 ? '1 restante' : `${totalRest} restantes`)),
    h('div pj-reg-jauge', {
      role: 'progressbar',
      'aria-label': 'Photos utilisées aujourd’hui',
      'aria-valuemin': '0',
      'aria-valuemax': String(pj.limite ?? totalL),
      'aria-valuenow': String(Math.min(totalU, totalL)),
    }, fillTotal));

  const lignes = pj.comptes.map((c) => {
    const u = Math.max(0, Number(c.utilisees || 0));
    const lim = Math.max(1, Number(c.limite || 1));
    const rest = Math.max(0, Number(c.restantes ?? (lim - u)));
    const pct = Math.max(0, Math.min(100, Math.round((u / lim) * 100)));
    const nomComplet = [c.prenom, c.nom].filter(Boolean).join(' ') || 'Compte';
    const roleTxt = `${c.role === 'gestionnaire' ? 'Gestionnaire' : 'Conducteur'}, ${c.pourcentage ?? 0} %`;
    const restTxt = rest <= 0 ? 'Limite atteinte' : rest === 1 ? '1 restante' : `${rest} restantes`;
    const fill = h(`i pj-reg-fill${rest <= 0 ? ' pj-reg-fill-plein' : ''}`);
    fill.style.setProperty('width', `${pct}%`);
    const jauge = h('div pj-reg-jauge mt-0', {
      role: 'progressbar',
      'aria-label': `Photos de ${nomComplet}`,
      'aria-valuemin': '0',
      'aria-valuemax': String(lim),
      'aria-valuenow': String(Math.min(u, lim)),
    }, fill);

    if (mobile) {
      return h('div pj-reg-ligne fx col gap-6',
        h('div fx ac gap-12',
          h('span', { class: classeAvatarCompte(c), 'aria-hidden': 'true' }, initialesCompte(c)),
          h('div f1 mw0', h('b fw-650 db fs-14_5 ell', nomComplet), h('span mut fs-12_5', roleTxt)),
          h('div tr nw', h('b fw-700 db fs-14', `${u} / ${lim}`), h(`span fs-12_5 ${rest <= 0 ? 'amb fw-600' : 'mut'}`, restTxt))),
        jauge);
    }

    return h('div pj-reg-ligne-ord',
      h('span', { class: classeAvatarCompte(c), 'aria-hidden': 'true' }, initialesCompte(c)),
      h('div mw0', h('b fw-650 db fs-13_5 ell', nomComplet), h('span mut fs-12_5', roleTxt)),
      jauge,
      h('b fw-700 fs-13_5 tr nw', `${u} / ${lim}`),
      h(`span fs-12_5 tr nw ${rest <= 0 ? 'amb fw-600' : 'mut'}`, restTxt));
  });

  const note = h('p mut fs-12_5 pt-10 lh-1_35', 'Chaque part dépend du nombre de comptes actifs. Remise à zéro à minuit.');
  const contenu = [tete, ...lignes.map((l) => [hr(), l]), hr(), note];
  return mobile ? groupeM('Photos du jour', carteM(contenu)) : groupe('Photos du jour', h('div bg-fff r-18 sh-carte p-14-18', contenu));
}

/** Texte de confidentialité selon les services réellement configurés. */
function confidentialite(c, court) {
  if (c?.mode !== 'externe' || !c.servicesExternes?.length) return ['Lue sur nos serveurs, en France', 'Par une IA open source installée chez nous. Vos factures ne sont envoyées à aucun service extérieur et ne servent à entraîner aucune IA.', null];
  return ['Lue par des services d’IA gratuits', c.sansEntrainement ? 'Ces services n’entraînent pas leurs modèles sur vos factures selon leurs conditions.'
    : court ? 'Certains peuvent conserver ou réutiliser les données selon leurs conditions.' : 'Certains de ces services peuvent conserver ou réutiliser les données selon leurs conditions.',
  `Services autorisés : ${c.servicesExternes.join(', ')}${c.ollamaSecours ? ' (et notre serveur en dernier recours)' : ''}.`];
}

export async function sectionLecture(s) {
  const d = await s.charger(getLecture, 'ce réglage');
  if (!d) return;
  let r = d.lecture;
  const l = s.lecture;
  const sauver = async (patch) => { r = (await saveLecture({ lectureAuto: r.lectureAuto, vehiculePropose: r.vehiculePropose, ...patch })).lecture; };
  const proposer = async (v) => { try { await sauver({ vehiculePropose: v }); peindre(); } catch (err) { echec(err); } };
  const [titre, sous, services] = confidentialite(d.confidentialite, s.mobile);
  function peindre() {
    const auto = bascule('Lire automatiquement les factures', r.lectureAuto, (v) => sauver({ lectureAuto: v }), l);
    const blocPhotos = cartePhotosJour(d.photosJour, s.mobile);
    if (s.mobile) {
      s.montrer({}, h('div premier-ecran ecran-13', carteM([ligneM('mnh-76', 'Lire automatiquement', { sous: 'Fournisseur, date, montant, TVA, litres et plaque', valeur: auto }), choixM('mnh-50', 'Véhicule proposé', PROPOSITIONS, r.vehiculePropose, proposer, { desactive: l })]),
        blocPhotos,
        groupeM('Confidentialité', carteM([ligneM('mnh-76', titre, { sous }), ligneM('mnh-60', 'Photos conservées', { sous: 'Tant que la dépense existe, sans localisation.' })])), noteM('JPG, PNG, HEIC ou PDF, 10 Mo maximum', 'tc')),
      noteM('Une facture lue attend votre validation dans « Factures à vérifier ».'), services ? noteM(services) : null);
      return;
    }
    const lignePrive = ligne('mnh-60', titre, sous);
    if (services) lignePrive.title = services;
    s.montrer({}, groupe(null, carteLignes([
      ligne('mnh-60', 'Lire automatiquement les factures', 'Fournisseur, date, montant, TVA, litres et plaque sont remplis pour vous', auto),
      ligne('mnh-60', 'Toujours vérifier avant d’enregistrer', 'Une facture lue attend votre validation dans « Factures à vérifier »', h('span mut fw-500', 'Toujours')),
      ligne('mnh-60', 'Véhicule proposé', 'D’après la plaque sur la facture, sinon le véhicule du conducteur', menuDoux(PROPOSITIONS, r.vehiculePropose, proposer, { label: 'Véhicule proposé', desactive: l })),
    ])), blocPhotos, groupe('Confidentialité', carteLignes([lignePrive, ligne('mnh-60', 'Photos conservées', 'Tant que la dépense existe. La localisation est retirée des photos.'),
      ligne('mnh-60', 'Formats', '10 Mo maximum. Une facture par photo ; un PDF de plusieurs pages est lu en entier.', h('span mut fw-500', 'JPG, PNG, HEIC, PDF'))])));
  }
  peindre();
}

// ------------------------------------------------------------------ Application conducteur

const SEUILS = [500, 1000, 1500, 2000, 3000, 5000];
const DROITS = [['autoriserKm', 'Saisir le kilométrage', 'mnh-44'], ['autoriserPlein', 'Ajouter un plein', 'mnh-44'], ['autoriserFacture', 'Envoyer une facture', 'mnh-52', 'Toujours vérifiée par un gestionnaire avant de compter dans les coûts'], ['autoriserAnomalie', 'Signaler une anomalie', 'mnh-44']];

export async function sectionApplication(s) {
  const d = await s.charger(getApplicationConducteur, 'ce réglage');
  if (!d) return;
  let r = d.reglages;
  const l = s.lecture;
  const { installation: i, lienInstallation: lien } = d;
  const reste = i.nonInstalles?.length || 0;
  const sauver = async (patch) => { r = (await saveApplicationConducteur({ ...r, ...patch })).reglages; signaler('activite'); };
  const seuiler = async (v) => { try { await sauver({ seuilEcartKm: v }); peindre(); } catch (err) { echec(err); } };
  const seuils = (texte) => [...new Set([...SEUILS, r.seuilEcartKm])].sort((a, b) => a - b).map((v) => [v, `${km(v)}${texte}`]);
  const copier = async () => { try { await navigator.clipboard.writeText(lien); toast('reussite', 'Lien copié'); } catch { toast('info', lien); } };
  const partager = async () => {
    if (!navigator.share) { copier(); return; }
    try { await navigator.share({ title: 'Prime Fleet', url: lien }); } catch (err) { if (err?.name !== 'AbortError') copier(); }
  };
  const envoyer = (e) => occuper(e.currentTarget, async () => { try { const x = await envoyerLienApplication(); toast('reussite', 'Lien envoyé', `à ${pluriel(x.envoyes, 'conducteur')}`); } catch (err) { toast('erreur', err?.message || 'Impossible d’envoyer le lien.'); } });
  const noms = (i.installes || []).map(nomCourt);
  const installes = noms.length > 3 ? `${noms.slice(0, 3).join(', ')} et ${pluriel(noms.length - 3, 'autre')}` : noms.join(', ') || 'Aucun conducteur';
  const autres = `${reste > 1 ? `aux ${nombre(reste)} autres` : 'à l’autre'} par e-mail`;
  function peindre() {
    const droit = ([cle, nom]) => bascule(nom, r[cle], (v) => sauver({ [cle]: v }), l);
    const rappel = bascule('Rappeler au conducteur de saisir son kilométrage', r.rappelKmActif, (v) => sauver({ rappelKmActif: v }), l);
    const jours = pluriel(r.rappelKmJours, 'jour');
    if (s.mobile) {
      s.montrer({}, h('div premier-ecran ecran-13', h('div wd r-26 bg-w95 fn p-16', h('div fx ac gap-14 mw0', app('a-pf w-54 h-54 r-16', 'logo-volant'), h('div', h('b fw-650 db fs-16', 'Lien d’installation'),
        h('div mut fs-13_5', `À ouvrir sur le téléphone du conducteur. Installée par ${nombre(i.nbInstalles)} sur ${nombre(i.nbTotal)}.`))), h(`button go ${GROS} mt-14`, { onClick: partager }, 'Partager le lien')),
      groupeM('Les conducteurs peuvent', carteM(DROITS.map((x) => ligneM('mnh-52', x[1], { valeur: droit(x) })))),
      groupeM('Kilométrage', carteM([ligneM('mnh-52', `Rappel après ${jours} sans saisie`, { valeur: rappel }), choixM('mnh-46', 'À vérifier au-delà de', seuils(''), r.seuilEcartKm, seuiler, { desactive: l })]))),
      reste && !l ? h(`button cap ${GROS}`, { onClick: envoyer }, `Envoyer le lien ${autres}`) : null);
      return;
    }
    const installee = ligne('mnh-54', `Installée par ${pluriel(i.nbInstalles, 'conducteur')} sur ${nombre(i.nbTotal)}`, reste ? `Envoyer le lien ${autres}` : installes, reste && !l ? h('button soft', { onClick: envoyer }, 'Envoyer') : null);
    installee.title = installes;
    s.montrer({}, h('div bg-fff r-18 sh-carte p-18 fx gap-18 ac fn', app('a-pf w-64 h-64 r-19', 'logo-volant'), h('div f1', h('b fw-650 db fs-15', 'Lien d’installation'),
      h('div mut', 'Le conducteur ouvre ce lien sur son téléphone, se connecte, puis ajoute Prime Fleet à son écran d’accueil. Aucune application à télécharger.')), h('button go', { title: lien, onClick: copier }, 'Copier le lien')),
    groupe(null, carteLignes([installee])),
    groupe('Ce que les conducteurs peuvent faire', carteLignes(DROITS.map((x) => ligne(x[2], x[1], x[3] ?? null, droit(x))))),
    groupe('Kilométrage', carteLignes([ligne('mnh-52', 'Rappeler au conducteur de saisir son kilométrage', `Par e-mail, après ${jours} sans saisie`, rappel),
      ligne('mnh-52', 'Relevé à vérifier au-delà de', 'Un relevé inférieur au précédent est toujours à vérifier', menuDoux(seuils(' d’un coup'), r.seuilEcartKm, seuiler, { label: 'Relevé à vérifier au-delà de', desactive: l }))])));
  }
  peindre();
}

// ------------------------------------------------------------------ Amendes et sinistres

const EURO = { suffixe: '\u00a0€', rond: true };
const INTERS = [['rappelerAmendes', 'rappeler_amendes', 'Rappeler les amendes à désigner', 'Aux gestionnaires, 30 puis 10 jours avant la fin du délai de 45 jours'], ['rappelerSinistres', 'rappeler_sinistres', 'Rappeler les sinistres à déclarer', 'Le lendemain s’il n’est pas encore déclaré à l’assureur'],
  ['prevenirConducteur', 'prevenir_conducteur', 'Prévenir le conducteur désigné', 'Dans son application et par e-mail']];
const coupe = (v) => (v && v.length > 16 ? `${v.slice(0, 14)}…` : v);

export async function sectionAmendes(s) {
  const d = await s.charger(getReglagesSinistresAmendes, 'ces réglages');
  if (!d) return;
  let r = d.reglages;
  const l = s.lecture;
  const sauver = async (patch) => { r = (await saveReglagesSinistresAmendes(patch)).reglages; signaler('sinistres'); };
  const franchise = (classes = '') => champDecimal(r.franchiseCentimes === null || r.franchiseCentimes === undefined ? null : r.franchiseCentimes / 100, { ...EURO, classes });
  const centimes = (n) => (n === null ? null : Math.round(n * 100));
  const montantOk = (n) => {
    if (n === null || n === '') return null;
    if (Number.isNaN(n) || n < 0) return 'Montant incorrect.';
    if (Math.round(n * 100) > 10000000) return 'La franchise ne doit pas dépasser 100 000\u00a0€.';
    return null;
  };
  const emailSinistreOk = (v) => erreurEmail(v, { max: 160, obligatoire: false });
  const telSinistreOk = (v) => erreurTel(v, { court: true });
  const normTelAssureur = (v) => telInternational(v, { court: true });
  function peindre() {
    const inter = ([cle, api, nom]) => bascule(nom, r[cle] !== false, (v) => sauver({ [api]: v }), l);
    const avis = bascule('Lire les avis de contravention automatiquement', r.lectureAutoAvis !== false, (v) => sauver({ lecture_auto_avis: v }), l);
    if (s.mobile) {
      const ouvrir = (nom, cle, valeur, attrs = {}, regle = null, controle = null, initial = undefined, normaliser = undefined, propre = (v) => v || null) => (l ? null : () => modifierReglage({ nom, champApi: cle, initial, normaliser, valeur, attrs, regle, controle, enregistrer: async (v) => { await sauver({ [cle]: propre(v) }); peindre(); } }));
      const telCtrl = () => { const t = champTel(r.assureurTelephone || '', { label: 'Téléphone sinistres', court: true }); t.classList.add('pf-h-50', 'pf-r-16'); return t; };
      s.montrer({}, carteM(INTERS.map((x) => ligneM('mnh-52', x[2], { valeur: inter(x) }))), groupeM('Assureur de la flotte', carteM([
        ligneM('mnh-46', 'Assureur', { valeur: r.assureurNom, onClick: ouvrir('Assureur', 'assureur_nom', r.assureurNom, { maxlength: '120' }) }),
        ligneM('mnh-46', 'Contrat', { valeur: r.assureurContrat, onClick: ouvrir('N° de contrat', 'assureur_contrat', r.assureurContrat, { maxlength: '80' }) }),
        ligneM('mnh-46', 'Téléphone', { valeur: telAffiche(r.assureurTelephone), onClick: ouvrir('Téléphone sinistres', 'assureur_telephone', r.assureurTelephone || '', {}, telSinistreOk, telCtrl, r.assureurTelephone, normTelAssureur, (v) => (v && r.assureurTelephone && normTelAssureur(v) === normTelAssureur(r.assureurTelephone) ? r.assureurTelephone : v || null)) }),
        ligneM('mnh-46', 'E-mail', { valeur: coupe(r.assureurEmail), onClick: ouvrir('E-mail sinistres', 'assureur_email', r.assureurEmail, { type: 'email', maxlength: '160' }, emailSinistreOk, null, r.assureurEmail) }),
        ligneM('mnh-46', 'Franchise', { valeur: r.franchiseCentimes === null ? '' : franchise().value, onClick: l ? null : () => modifierReglage({ nom: 'Franchise habituelle', champApi: 'franchise_centimes', controle: () => franchise(taille()), regle: montantOk, enregistrer: async (v) => { await sauver({ franchise_centimes: centimes(v) }); peindre(); } }) }),
      ])), carteM([ligneM('mnh-52', 'Lire les avis automatiquement', { valeur: avis })]));
      return;
    }
    const c = (nom, valeur, attrs = {}) => champ(nom, h('input', { value: valeur ?? '', autocomplete: 'off', disabled: l, ...attrs }));
    const nom = c('Assureur', r.assureurNom, { maxlength: '120' });
    const contrat = c('N° de contrat', r.assureurContrat, { maxlength: '80' });
    const telInput = champTel(r.assureurTelephone || '', { label: 'Téléphone sinistres', court: true, desactive: l });
    const tel = verifier(champ('Téléphone sinistres', telInput, { bloc: true }), telSinistreOk, { initial: r.assureurTelephone, normaliser: normTelAssureur });
    const email = verifier(c('E-mail sinistres', r.assureurEmail, { type: 'email', maxlength: '160' }), emailSinistreOk, { initial: r.assureurEmail });
    const f = franchise();
    f.disabled = l;
    const cF = verifier(champ('Franchise habituelle', f), montantOk, { lire: () => f.lire() });
    const envoyer = () => occuper(bouton, async () => {
      if (!toutValide([tel, email, cF])) return;
      const v = (x) => x.cible.value.trim() || null;
      const brutTel = tel.controle.lire() || null;
      const telVal = brutTel && r.assureurTelephone && normTelAssureur(brutTel) === normTelAssureur(r.assureurTelephone) ? r.assureurTelephone : brutTel;
      try {
        await sauver({ assureur_nom: v(nom), assureur_contrat: v(contrat), assureur_telephone: telVal, assureur_email: v(email), franchise_centimes: centimes(f.lire()) });
        enregistre();
      } catch (err) {
        afficherErreurServeur(err, { assureur_nom: nom, assureur_contrat: contrat, assureur_telephone: tel, assureur_email: email, franchise_centimes: cF }, { defaut: 'Impossible d’enregistrer.' });
      }
    });
    const bouton = h('button go', { onClick: envoyer }, 'Enregistrer');
    const champs = carteChamps(deux(nom, contrat), h('div gd gc-1fr-1_3fr-0_8fr gap-12', tel, email, cF));
    champs.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) envoyer(); });
    s.montrer({ droite: l ? null : bouton }, groupe(null, carteLignes(INTERS.map((x) => ligne('mnh-54', x[2], x[3], inter(x))))), groupe('Assureur de la flotte', champs),
      groupe('Lecture des avis', carteLignes([ligne('mnh-54', 'Lire les avis de contravention automatiquement', 'Avec les mêmes services que les factures', avis)])));
  }
  peindre();
}
