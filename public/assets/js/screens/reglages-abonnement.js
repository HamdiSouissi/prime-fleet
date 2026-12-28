// Abonnement : essai et forfaits (158, 175), récapitulatif (159, 176), retour de Stripe (160), forfait actif (161, 177), paiement refusé (162), forfait supérieur (163), résiliation (164), export.
import {
  changerForfaitAbonnement, createCheckoutAbonnement, exporterDonneesEntreprise, getAbonnement, openPortailStripe, reessayerPaiementAbonnement, reprendreAbonnement, resilierAbonnement, telechargerApi,
} from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { signaler } from '../donnees.js';
import { CHOIX_M, FEUILLE_M, GROS, annuler, piedFeuille, teteFeuille, teteFeuilleM } from '../fiches.js';
import { champ, choix, confirmer, dateCourte, dateDe, dateLongue, erreurEmail, erreurSiret, erreurTva, euros, h, hr, ico, joursEntre, majuscule, nombre, occuper, ouvrirVoile, pluriel, remplir, segment, toast, toutValide, verifier } from '../ui.js';
import { direErreur, zoneErreur } from './couts-feuilles.js';
import { carteLignes, carteM, deux, groupe, groupeM, ligne, ligneM, modifierReglage, noteM } from './reglages-outils.js';

const TROIS = 'gd gc-m3 gap-12';
const jourMois = (v) => dateLongue(v, { jour: false, annee: false });
const jourAnnee = (v) => dateLongue(v, { jour: false });
const annuel = (p) => p === 'annuel';
const parPeriode = (p) => (annuel(p) ? 'par an' : 'par mois');
const prixHt = (f, p) => (annuel(p) ? f.prixAnnuelHtCentimes : f.prixMensuelHtCentimes);
const ttc = (ht, abo) => Math.round(ht * (100 + (abo.tauxTvaPourcent ?? 20)) / 100);
const uneLigne = (v) => String(v ?? '').split(/\s*\n\s*/).filter(Boolean).join(', ');
const espaces = (v) => { const c = String(v ?? '').replace(/\s/g, ''); return /^\d{14}$/.test(c) ? c.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, '$1 $2 $3 $4') : /^FR..\d{9}$/i.test(c) ? c.replace(/^(..)(..)(.{9})$/, '$1 $2 $3') : v || ''; };
const serrer = (v) => String(v ?? '').replace(/\s/g, '');
const lienDevis = (abo) => `mailto:${abo.contactSurDevis}?subject=${encodeURIComponent('Prime Fleet : plus de 30 véhicules')}`;
/** Le premier prélèvement attend la fin de l'essai quand il reste au moins deux jours (règle de Stripe). */
const premierPrelevement = (abo) => (abo.statut === 'essai' && abo.essaiJusquau && dateDe(abo.essaiJusquau) - Date.now() > 2 * 864e5 ? `Premier prélèvement le ${jourMois(abo.essaiJusquau)}` : null);

/** « Prélèvement SEPA · FR76 •••• 4521 » ; un IBAN français commence toujours par FR76. */
export function texteMoyen(m, court = false) {
  if (!m) return court ? '' : 'Carte bancaire ou prélèvement SEPA (Stripe)';
  if (m.type === 'sepa_debit') return court ? `SEPA •••• ${m.fin}` : `Prélèvement SEPA · ${m.pays === 'FR' ? 'FR76' : m.pays || ''} •••• ${m.fin}`;
  return court ? `Carte •••• ${m.fin}` : `Carte bancaire · •••• ${m.fin}`;
}

export async function telechargerExportZip() {
  const res = await exporterDonneesEntreprise();
  if (res?.url) await telechargerApi(res.url, 'prime-fleet-export.zip');
}
const exporter = (e) => occuper(e.currentTarget, async () => { try { await telechargerExportZip(); } catch (err) { toast('erreur', err?.message || 'Export impossible.'); } });
const allerPortail = (e) => occuper(e.currentTarget, async () => { try { const r = await openPortailStripe(); if (r?.url) window.location.href = r.url; } catch (err) { toast('erreur', err?.message || 'Impossible d’ouvrir l’espace de paiement.'); } });

/** Différence à payer (ou rendue) jusqu'à la fin de la période déjà réglée, en centimes HT. */
function prorata(abo, forfaits, code, periodicite) {
  const avant = forfaits.find((f) => f.code === abo.forfait);
  const apres = forfaits.find((f) => f.code === code);
  const fin = dateDe(abo.periodePayeeFin);
  if (!avant || !apres || !fin || periodicite !== abo.periodicite) return null;
  if (abo.essaiJusquau && joursEntre(dateDe(abo.essaiJusquau), fin) === 0) return null;
  const debut = new Date(fin);
  if (annuel(periodicite)) debut.setFullYear(debut.getFullYear() - 1); else debut.setMonth(debut.getMonth() - 1);
  const part = Math.min(1, Math.max(0, joursEntre(new Date(), fin) / joursEntre(debut, fin)));
  return Math.round((prixHt(apres, periodicite) - prixHt(avant, periodicite)) * part);
}

/** Alerte 163 : nouveau forfait, prorata et montant suivant. Renvoie true si le forfait a changé. */
async function confirmerForfait({ titre, texte, code, periodicite, refus, action }) {
  const { abonnement: abo, forfaits } = await getAbonnement();
  const f = forfaits.find((x) => x.code === code);
  const p = prorata(abo, forfaits, code, periodicite);
  const rang = (nom, valeur) => h('div fx ac gap-9 h-38', nom, h('b mla fw-600 nw', valeur));
  const ht = prixHt(f, periodicite);
  return confirmer({ icone: ['a-con', 'ico-carte'], titre, texte, annuler: refus, action, classes: 'w-500',
    contenu: h('div bg-fff r-18 sh-carte p-2-16 m-14-0-n2', rang('Nouveau forfait', `${euros(ht)} HT ${parPeriode(periodicite)}`), p === null ? null : [hr(), rang(annuel(periodicite) ? 'Cette année, au prorata' : 'Ce mois-ci, au prorata', `${p < 0 ? '−' : '+'}\u00a0${euros(Math.abs(p))} HT`)],
      hr(), rang(annuel(periodicite) ? 'Puis chaque année' : 'Puis chaque mois', `${euros(ttc(ht, abo), true)} TTC`)),
    verifier: (b) => occuper(b, async () => { try { await changerForfaitAbonnement(code, periodicite); signaler('abonnement'); return true; } catch (err) { toast('erreur', err?.message || 'Impossible de changer de forfait.'); return false; } }) });
}

/** Ajout ou restauration au-delà du forfait (163) : change le forfait, puis reprend l'ajout. */
export async function ouvrirFeuilleForfaitDepasse(dep, { onUpgraded, nom = null }) {
  if (dep.surDevis) {
    if (await confirmer({ icone: ['a-con', 'ico-carte'], titre: `Plus de ${dep.maxActuel} véhicules`, texte: `Au-delà de ${dep.maxActuel} véhicules, contactez-nous à ${dep.contactSurDevis}.`, annuler: 'Ne pas ajouter', action: 'Nous contacter', classes: 'w-430' })) window.location.href = lienDevis(dep);
    return;
  }
  try {
    const ok = await confirmerForfait({ titre: `Passer au forfait ${dep.maxSuivant} véhicules\u00a0?`, texte: `${nom ? `Le ${nom}` : 'Ce véhicule'} serait votre ${dep.vehiculesActifs + 1}e véhicule. Votre forfait actuel en compte ${dep.maxActuel}.`, code: dep.forfaitSuivant, periodicite: dep.periodicite || 'mensuel', refus: 'Ne pas ajouter', action: 'Passer au forfait et ajouter' });
    if (ok) onUpgraded?.();
  } catch (err) { toast('erreur', err?.message || 'Impossible de changer de forfait.'); }
}

/** Retour de Stripe après le paiement (160). Le statut arrive par Stripe : quelques lectures espacées suffisent. */
export async function afficherRetourPaiementC5(signal) {
  let d = null;
  for (let i = 0; i < 4 && !signal?.aborted; i += 1) {
    d = await getAbonnement().catch(() => null);
    if (d?.abonnement?.statut === 'actif' && d.abonnement.forfait && d.abonnement.periodePayeeFin) break;
    await new Promise((r) => { setTimeout(r, 1500); });
  }
  if (signal?.aborted) return;
  signaler('abonnement');
  const abo = d?.abonnement;
  const f = abo?.statut === 'actif' ? d.forfaits.find((x) => x.code === abo.forfait) : null;
  const essai = abo?.essaiJusquau && abo.periodePayeeFin && joursEntre(dateDe(abo.essaiJusquau), dateDe(abo.periodePayeeFin)) === 0;
  await confirmer({ icone: ['a-cou', 'ico-valide'], titre: 'Votre forfait est actif', annuler: null, action: 'Continuer', classes: 'w-430',
    texte: [f ? `Jusqu’à ${f.maxVehicules} véhicules, ${euros(prixHt(f, abo.periodicite))} HT ${parPeriode(abo.periodicite)}.${essai ? ` Le premier prélèvement aura lieu le ${jourMois(abo.essaiJusquau)}, à la fin de l’essai.` : ''}` : 'Votre abonnement est pris en compte.',
      d?.facturation?.email ? `La facture sera envoyée à ${d.facturation.email}.` : 'La facture vous est envoyée par e-mail par Stripe.'] });
}

// ------------------------------------------------------------------ Récapitulatif avant paiement (159, 176)

function ouvrirRecapitulatif(f, periodicite, abo, fact) {
  const mobile = isMobileViewport();
  const ht = prixHt(f, periodicite);
  const total = ttc(ht, abo);
  const nomForfait = annuel(periodicite) ? 'Forfait annuel' : 'Forfait mensuel';
  const nomTotal = annuel(periodicite) ? 'Total par an' : 'Total par mois';
  const taux = `TVA ${abo.tauxTvaPourcent ?? 20}\u00a0%`;
  const zone = zoneErreur();
  const premier = premierPrelevement(abo);
  const v = { raison_sociale: fact.raisonSociale || '', siret: fact.siret || '', numero_tva: fact.numeroTva || '', email: fact.email || '', adresse: uneLigne(fact.adresse) };
  let lire = () => v;
  const normCompact = (x) => String(x ?? '').replace(/\s+/g, '').toUpperCase();
  const garderAncien = (nouveau, ancien) => (ancien && normCompact(nouveau) === normCompact(ancien) ? ancien : serrer(nouveau));
  const payer = () => occuper(bouton, async () => {
    const facturation = lire();
    if (!facturation) return;
    remplir(zone);
    try {
      const r = await createCheckoutAbonnement({ forfait: f.code, periodicite, facturation: { ...facturation, siret: garderAncien(facturation.siret, fact.siret), numero_tva: garderAncien(facturation.numero_tva, fact.numeroTva) } });
      if (r?.url) window.location.href = r.url;
    } catch (err) { direErreur(zone, err, 'Impossible de lancer le paiement.'); }
  });
  const bouton = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: payer }, 'Continuer vers le paiement');

  if (mobile) {
    const carte = h('div bg-fff r-18 sh-carte p-2-16 fn');
    const peindre = () => {
      const modifier = (nom, cle, affiche = (x) => x, attrs = {}, regle = null, normaliser = undefined) => () => modifierReglage({ nom, champApi: cle, initial: fact[cle === 'numero_tva' ? 'numeroTva' : cle], normaliser, valeur: affiche(v[cle]), attrs, regle, enregistrer: async (x) => { v[cle] = x; peindre(); } });
      remplir(carte, ligneM('mnh-46', 'Raison sociale', { valeur: v.raison_sociale, onClick: modifier('Raison sociale', 'raison_sociale', undefined, { maxlength: '160' }) }), hr(),
        ligneM('mnh-46', 'SIRET', { valeur: espaces(v.siret), onClick: modifier('SIRET', 'siret', espaces, { inputmode: 'numeric', maxlength: '20' }, erreurSiret, normCompact) }), hr(),
        ligneM('mnh-58', 'E-mail', { sous: v.email, onClick: modifier('E-mail pour les factures', 'email', undefined, { type: 'email' }, (x) => (x ? erreurEmail(x) : null)) }));
    };
    peindre();
    ouvrirVoile(h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Récapitulatif', `Jusqu’à ${f.maxVehicules} véhicules, ${periodicite}`), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6',
      h('div r-22 bg-noir c-fff p-17-18 fx col gap-9 fn', h('div fx ac gap-8 mw0', h('span f1 c-C5C8CF', nomForfait), h('b fw-650', `${euros(ht, true)} HT`)), h('div fx ac gap-8 mw0', h('span f1 c-C5C8CF', taux), h('b fw-650', euros(total - ht, true))),
        h('div fx ac gap-8 mw0', h('span f1 fw-650', nomTotal), h('span grand fs-25', euros(total, true)))),
      carte, h('div mut fs-13_5 p-0-4', `Carte bancaire ou prélèvement SEPA, sur la page sécurisée de Stripe.${premier ? ` ${premier}.` : ''}`)), zone, bouton));
    return;
  }

  const c = (nom, valeur, attrs = {}) => champ(nom, h('input', { value: valeur, autocomplete: 'off', maxlength: '160', ...attrs }));
  const raison = c('Raison sociale', v.raison_sociale);
  const siret = verifier(c('SIRET', espaces(v.siret), { inputmode: 'numeric', maxlength: '20' }), erreurSiret, { initial: fact.siret || '', normaliser: normCompact });
  const tva = verifier(c('N° de TVA', espaces(v.numero_tva), { maxlength: '32' }), erreurTva, { initial: fact.numeroTva || '', normaliser: normCompact });
  const email = verifier(c('E-mail pour les factures', v.email, { type: 'email' }), (x) => (x.trim() ? erreurEmail(x) : null), { initial: fact.email || '' });
  const adresse = c('Adresse de facturation', v.adresse, { maxlength: '255' });
  lire = () => (toutValide([siret, tva, email]) ? { raison_sociale: raison.cible.value.trim(), siret: siret.cible.value, numero_tva: tva.cible.value, email: email.cible.value.trim(), adresse: adresse.cible.value.trim() } : null);
  ouvrirVoile(h('section feuille w-860', teteFeuille('Récapitulatif', `Forfait jusqu’à ${f.maxVehicules} véhicules, ${annuel(periodicite) ? 'annuel, 2 mois offerts' : 'mensuel, sans engagement'}`),
    h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-1fr-270 gap-20', h('div fx col gap-13 mw0', deux(raison, siret), deux(tva, email), adresse),
      h('div r-20 bg-noir c-fff p-18-20 fx col gap-11', h('div fx ac gap-8 mw0', h('span f1 c-C5C8CF', nomForfait), h('b fw-650', `${euros(ht, true)} HT`)), h('div fx ac gap-8 mw0', h('span f1 c-C5C8CF', taux), h('b fw-650', euros(total - ht, true))),
        h('div h-1 bg-w16'), h('span c-C5C8CF', nomTotal), h('span grand fs-32 fw-700', euros(total, true)), h('span c-C5C8CF', 'TTC'))),
    premier ? h('div mut', `${premier}, à la fin de l’essai.`) : null, zone),
    piedFeuille(h('span f1'), annuler(), bouton)), { focus: false });
}

// ------------------------------------------------------------------ Résilier (164)

const MOTIFS = [['trop_cher', 'Trop cher'], ['pas_assez_utilise', 'Pas assez utilisé'], ['fonction_manquante', 'Il manque une fonction'], ['autre', 'Autre']];

function ouvrirResilier(abo) {
  const mobile = isMobileViewport();
  let motif = null;
  const zone = zoneErreur();
  const haut = mobile ? 'h-50 fs-16' : 'h-46 fs-14';
  const boutons = MOTIFS.map(([v, texte]) => h(`button ${haut} w100 fx ac gap-12 fw-550`, { role: 'radio', 'aria-checked': 'false', onClick: () => { motif = motif === v ? null : v; peindre(); } }, h('span'), texte));
  function peindre() {
    boutons.forEach((b, i) => { const on = MOTIFS[i][0] === motif; b.setAttribute('aria-checked', String(on)); b.replaceChild(h(`span ck ${on ? 'k' : ''}`, on ? ico('coche', 14, 3) : null), b.firstChild); });
  }
  peindre();
  const resilier = h(mobile ? `button b ${GROS} c-A80F1C` : 'button b c-A80F1C', { onClick: () => occuper(resilier, async () => {
    remplir(zone);
    try { await resilierAbonnement(motif); o.fermer(); toast('reussite', 'Résiliation prévue', `le ${jourAnnee(abo.periodePayeeFin)}`); signaler('abonnement'); } catch (err) { direErreur(zone, err, 'Impossible de résilier.'); }
  }) }, `Résilier au ${jourMois(abo.periodePayeeFin)}`);
  const garder = h(mobile ? `button go ${GROS}` : 'button b k', { data: { fermer: '1', focus: '1' } }, 'Garder mon abonnement');
  const corps = [h('p c-3B3E45 lh-1_45 fs-14', `Votre forfait reste actif jusqu’au ${jourAnnee(abo.periodePayeeFin)}, fin ${annuel(abo.periodicite) ? 'de l’année payée' : 'du mois payé'}. Ensuite l’espace passe en lecture seule, puis les données sont supprimées 90 jours plus tard.`),
    h('div', h('div fl mb-7', 'Pourquoi partez-vous ? (facultatif)'), h('div bg-fff r-18 sh-carte p-2-14', { role: 'radiogroup', 'aria-label': 'Pourquoi partez-vous\u00a0?' }, boutons.map((b, i) => [i ? hr() : null, b]))),
    h('div bg-fff sh-carte r-16 p-12-14 fx ac gap-12', h('div f1', h('b fw-650 db fs-14', 'Exporter mes données'), h('div mut', 'Véhicules, conducteurs, échéances, coûts et documents (ZIP)')), h('button soft', { onClick: exporter }, 'Exporter')), zone];
  const o = ouvrirVoile(mobile
    ? h(`section feuille ${FEUILLE_M}`, teteFeuilleM('Résilier l’abonnement'), h('div f1 mh0 corps fx col gap-13 m-0-n6 p-0-6', corps), h('div fx col gap-10 fn', garder, resilier))
    : h('section feuille w-620', teteFeuille('Résilier l’abonnement'), h('div p-18-28-22 fx col gap-16 corps', corps), piedFeuille(h('span f1'), resilier, garder)));
}

// ------------------------------------------------------------------ Section des réglages

export async function sectionAbonnement(s) {
  const d = await s.charger(getAbonnement, 'l’abonnement');
  if (!d) return;
  if (!s.suivi) { s.suivi = true; window.addEventListener('pf:abonnement-changed', () => s.relancer(), { signal: s.signal }); }
  const { abonnement: abo, forfaits, facturation, factures, moyenPaiement } = d;
  const actuel = forfaits.find((f) => f.code === abo.forfait);
  let periodicite = abo.periodicite || 'mensuel';
  let code = abo.forfait || abo.forfaitConseille || forfaits[0]?.code;
  let grille = !['actif', 'impaye'].includes(abo.statut);
  const flotte = `Votre flotte : ${pluriel(abo.vehiculesActifs, 'véhicule')}`;

  async function choisir() {
    const f = forfaits.find((x) => x.code === code);
    if (abo.statut !== 'actif') { ouvrirRecapitulatif(f, periodicite, abo, facturation); return; }
    if (code === abo.forfait && periodicite === abo.periodicite) { grille = false; peindre(); return; }
    const titre = code !== abo.forfait ? `Passer au forfait ${f.maxVehicules} véhicules\u00a0?` : annuel(periodicite) ? 'Passer en annuel\u00a0?' : 'Passer en mensuel\u00a0?';
    try { if (await confirmerForfait({ titre, texte: 'Le changement compte au prorata, dès aujourd’hui.', code, periodicite, refus: 'Annuler', action: 'Choisir ce forfait' })) toast('reussite', 'Forfait changé'); } catch (err) { toast('erreur', err?.message || 'Impossible de changer de forfait.'); }
  }

  function peindreGrille() {
    const f = forfaits.find((x) => x.code === code) || forfaits[0];
    const ht = prixHt(f, periodicite);
    const changer = (p) => { periodicite = p; peindre(); };
    const prendre = (x) => () => { code = x.code; peindre(); };
    const mensuel = (x) => euros(annuel(periodicite) ? Math.round(x.prixAnnuelHtCentimes / 12) : x.prixMensuelHtCentimes);
    const options = [['mensuel', 'Mensuel'], ['annuel', 'Annuel, 2 mois offerts']];
    const lectureSeule = abo.lectureSeule ? (abo.forfait ? 'Lecture seule' : 'Votre essai est terminé') : null;
    const suppression = abo.suppressionPrevueLe ? `Sans forfait, les données sont supprimées le ${jourAnnee(abo.suppressionPrevueLe)}.` : null;
    if (s.mobile) {
      s.montrer({ sous: abo.statut === 'essai' ? `Essai gratuit jusqu’au ${dateCourte(abo.essaiJusquau)}` : null, pleine: true, gap: 'gap-14' },
        lectureSeule ? h('div wd r-26 bg-w95 fn p-18', h('b fw-650 db fs-17', lectureSeule), suppression ? h('div mut fs-14 mt-4', suppression) : null, h(`button cap ${GROS} mt-14`, { onClick: exporter }, 'Exporter mes données')) : null,
        choix(options, periodicite, changer, { ...CHOIX_M(2), label: 'Périodicité' }),
        h('div fx col gap-10 fn', { role: 'group', 'aria-label': 'Choisir un forfait' }, forfaits.map((x) => h(`button wd r-24 bg-w95 p-15-18 flexdi-row ac ${x.code === code ? 'sh-v21' : ''}`, { 'aria-pressed': String(x.code === code), onClick: prendre(x) },
          h('span f1 tl', h('b fw-650 db fs-16', `Jusqu’à ${x.maxVehicules} véhicules`), x.code === abo.forfaitConseille ? h('span grn fs-13_5 fw-600', flotte) : h('span mut fs-13_5 fw-400', 'HT par mois')), h('span grand fs-27 fw-700', mensuel(x)))),
        h('a wd r-24 bg-w95 p-15-18 flexdi-row ac', { href: lienDevis(abo) }, h('span f1', h('b fw-650 fs-16', 'Plus de 30 véhicules')), h('span lk', 'Sur devis'))),
        noteM('Toutes les fonctions dans chaque forfait. Prix par mois.', 'tc'), h('div mta', h(`button go ${GROS}`, { onClick: choisir }, `Choisir · ${euros(ttc(ht, abo))} TTC ${parPeriode(periodicite)}`)));
      return;
    }
    const bandeau = lectureSeule
      ? h('div r-22 bg-noir c-fff p-20-22 fx ac gap-20 fn', h('div f1', h('b fw-650 db fs-18', lectureSeule), suppression ? h('span c-C5C8CF', suppression) : null), abo.impayeDepuis ? h('button soft h-36 r-18 bg-fff', { onClick: allerPortail }, 'Mettre à jour le paiement') : null, h('button soft h-36 r-18 bg-fff', { onClick: exporter }, 'Exporter mes données'))
      : abo.statut === 'essai' ? h('div r-22 bg-noir c-fff p-20-22 fx ac gap-20 fn', h('div f1', h('b fw-650 db fs-18', 'Essai gratuit'), h('span c-C5C8CF', `Jusqu’au ${dateLongue(abo.essaiJusquau, { annee: false })}`)),
        h('div tr', h('span grand fs-34', nombre(abo.joursEssaiRestants ?? 0)), h('span c-C5C8CF ml-7', abo.joursEssaiRestants > 1 ? 'jours restants' : 'jour restant'))) : null;
    s.montrer({}, bandeau, h('div fx ac gap-12 fn', h('b fw-650 fs-16 f1', 'Choisir un forfait'), segment(options, periodicite, changer, { label: 'Périodicité' })),
      h(`div ${TROIS} fn`, { role: 'group', 'aria-label': 'Choisir un forfait' }, forfaits.map((x) => { const on = x.code === code; return h(`button bg-fff r-22 p-20-18 tl ${on ? 'sh-v20' : 'sh-carte'}`, { 'aria-pressed': String(on), onClick: prendre(x) },
        h('span fx jb ac', h('b fw-650 fs-14', `Jusqu’à ${x.maxVehicules} véhicules`), h(`span ck ${on ? 'k' : ''}`, on ? ico('coche', 14, 3) : null)), h('span grand db fs-38 fw-700 m-16-0-5', mensuel(x)), h('span mut', 'HT par mois'),
        h('span grn db mt-13 fw-600 mnh-18', x.code === abo.forfaitConseille ? flotte : null)); })),
      groupe(null, carteLignes([ligne('mnh-54', 'Plus de 30 véhicules', 'Sur devis', h('a lk', { href: lienDevis(abo) }, 'Nous contacter'))])),
      h('div mut fn', 'Toutes les fonctions dans chaque forfait : échéances, coûts, lecture des factures, application conducteur, sinistres et amendes. Prix hors taxes.'),
      h('div mta fx ac gap-14 fn', h('div f1', h('b fw-650 db fs-14_5', `Jusqu’à ${f.maxVehicules} véhicules, ${periodicite}`), h('div mut', `${euros(ht)} HT, soit ${ttc(ht, abo) % 100 ? euros(ttc(ht, abo), true) : euros(ttc(ht, abo))} TTC ${parPeriode(periodicite)}. ${annuel(periodicite) ? '2 mois offerts.' : 'Sans engagement.'}`)),
        abo.statut === 'actif' ? h('button b', { onClick: () => { grille = false; peindre(); } }, 'Annuler') : null, h('button b k', { onClick: choisir }, 'Choisir ce forfait')));
  }

  function peindreActif() {
    const estVirement = abo.paiement === 'virement';
    const refuse = abo.statut === 'impaye';
    const ht = abo.prixHtCentimes != null ? abo.prixHtCentimes : (actuel ? prixHt(actuel, abo.periodicite) : null);
    const nomForfait = abo.forfait === 'sur_mesure'
      ? `sur mesure (${abo.maxVehicules} véhicules)`
      : (actuel ? `jusqu’à ${actuel.maxVehicules} véhicules` : (abo.maxVehicules ? `jusqu’à ${abo.maxVehicules} véhicules` : 'actif'));
    const prix = ht === null ? null : `${euros(ht)} HT ${parPeriode(abo.periodicite)}`;
    const pleinPct = `${Math.min(100, Math.round((abo.vehiculesActifs / (abo.maxVehicules || 1)) * 100))}%`;
    const jauge = (haut) => { const n = h(`span db ${haut} bg-16171A`); n.style.setProperty('width', pleinPct); return n; };
    const surN = `${pluriel(abo.vehiculesActifs, 'véhicule')} sur ${nombre(abo.maxVehicules)}`;
    const etat = refuse ? h('span pil k-a', 'Paiement en attente') : h('span pil k-g', 'Actif');
    const total = ht === null ? null : euros(ttc(ht, abo), true);
    // Prochaine échéance : le montant annoncé par Stripe (prorata compris), sinon le prix du forfait.
    const prochain = (!estVirement && d.prochainPrelevementCentimes != null) ? euros(d.prochainPrelevementCentimes, true) : total;
    const ouvrirGrille = () => { grille = true; peindre(); };
    const reprendre = (e) => occuper(e.currentTarget, async () => { try { await reprendreAbonnement(); toast('reussite', 'Abonnement repris'); signaler('abonnement'); } catch (err) { toast('erreur', err?.message || 'Impossible de reprendre l’abonnement.'); } });
    const reessayer = (e) => occuper(e.currentTarget, async () => { try { await reessayerPaiementAbonnement(); toast('reussite', 'Paiement accepté'); signaler('abonnement'); } catch (err) { toast('erreur', err?.message || 'Le prélèvement a de nouveau été refusé.'); } });
    const texteRefus = estVirement
      ? `Votre période par virement est terminée. Contactez-nous avant le ${jourMois(abo.graceJusquau)} pour éviter la lecture seule.`
      : `Mettez à jour votre moyen de paiement avant le ${jourMois(abo.graceJusquau)}. Après, l’espace passe en lecture seule ; aucune donnée n’est perdue.`;
    const titreRefus = estVirement ? 'Votre forfait par virement est terminé' : `Le prélèvement du ${jourMois(abo.impayeDepuis)} a été refusé`;
    const impayee = (f) => ['open', 'uncollectible'].includes(f.statut);
    const pdf = (f, texte, classes = 'lk') => (f.pdfUrl ? h(`a ${classes}`, { href: f.pdfUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Facture ${f.numero}, PDF` }, texte) : null);
    const prevue = abo.resiliationPour ? `Résiliation prévue le ${jourAnnee(abo.resiliationPour)}` : null;

    if (s.mobile) {
      if (estVirement) {
        s.montrer({}, refuse ? h('div r-26 bg-FCE9EA p-18 fn', h('b fw-650 db fs-17', titreRefus), h('p c-3B3E45 lh-1_45 m-4-0-13', texteRefus)) : null,
          h('div wd r-26 bg-w95 fn p-18', h('div fx ac gap-8 mw0', h('div f1', h('b fw-650 db fs-18', majuscule(nomForfait)), h('div mut fs-14', prix)), etat), h('div h-13'),
            h('div h-7 r-4 bg-DDE3EC ovh', { role: 'progressbar', 'aria-label': 'Véhicules utilisés', 'aria-valuemin': '0', 'aria-valuemax': String(abo.maxVehicules), 'aria-valuenow': String(abo.vehiculesActifs) }, jauge('h-7 r-4')), h('div mut fs-13_5 mt-7', surN)),
          carteM([abo.periodePayeeFin ? ligneM('mnh-48', 'Fin de période', { valeur: dateCourte(abo.periodePayeeFin, { annee: true }) }) : null,
            ligneM('mnh-48', 'Paiement', { valeur: 'Payé par virement' })]),
          noteM(`Pour modifier votre forfait, écrivez à ${abo.contactSurDevis}.`, 'tc'));
        return;
      }
      const bas = [prevue ? [noteM(`${prevue}.`, 'tc'), h(`button cap ${GROS}`, { onClick: reprendre }, 'Reprendre l’abonnement')] : h('button red fw-600 h-32 fs-15 fn', { onClick: () => ouvrirResilier(abo) }, 'Résilier')];
      s.montrer({}, refuse ? h('div r-26 bg-FCE9EA p-18 fn', h('b fw-650 db fs-17', titreRefus), h('p c-3B3E45 lh-1_45 m-4-0-13', texteRefus), h('div fx col gap-10', h(`button go ${GROS}`, { onClick: allerPortail }, 'Mettre à jour le paiement'), h(`button cap ${GROS}`, { onClick: reessayer }, 'Réessayer le prélèvement'))) : null,
        h('div wd r-26 bg-w95 fn p-18', h('div fx ac gap-8 mw0', h('div f1', h('b fw-650 db fs-18', majuscule(nomForfait)), h('div mut fs-14', prix)), etat), h('div h-13'),
          h('div h-7 r-4 bg-DDE3EC ovh', { role: 'progressbar', 'aria-label': 'Véhicules utilisés', 'aria-valuemin': '0', 'aria-valuemax': String(abo.maxVehicules), 'aria-valuenow': String(abo.vehiculesActifs) }, jauge('h-7 r-4')), h('div mut fs-13_5 mt-7', surN)),
        carteM([refuse || prevue || !abo.periodePayeeFin ? null : ligneM('mnh-48', 'Prochain prélèvement', { valeur: `${dateCourte(abo.periodePayeeFin, { annee: false })} · ${prochain}` }),
          ligneM('mnh-48', 'Paiement', { valeur: refuse ? 'Refusé' : texteMoyen(moyenPaiement, true), ton: refuse ? 'red' : '', onClick: allerPortail })]),
        factures.length ? groupeM('Factures', carteM(factures.map((f) => { const l = ligneM('mnh-54', f.numero, { sous: `${dateCourte(f.date, { annee: false })}${impayee(f) ? ' · Impayée' : ''}`, valeur: euros(f.montantCentimes, true), onClick: () => {} }); return f.pdfUrl ? h('a fx ac gap-10 mnh-54 w100', { href: f.pdfUrl, target: '_blank', rel: 'noopener noreferrer' }, [...l.childNodes]) : l; }))) : null,
        refuse ? null : h(`button cap ${GROS}`, { onClick: ouvrirGrille }, 'Changer de forfait'), bas);
      return;
    }
    if (estVirement) {
      s.montrer({}, refuse ? h('div r-22 bg-FCE9EA p-18-20 fx gap-14 fn', h('span red fx', ico('attention', 24, 2)), h('div f1', h('b fw-650 db fs-16', titreRefus), h('p c-3B3E45 lh-1_45 m-4-0-13', texteRefus))) : null,
        h('div bg-fff r-22 sh-carte p-20-22 fn', h('div fx ac gap-12 mw0', h('div f1', h('b fw-650 db fs-18', `Forfait ${nomForfait}`), h('div mut', prix)), etat), h('div h-14'),
          h('div fx ac gap-12 mw0', h('div f1 h-9 r-5 bg-E3E8EF', { role: 'progressbar', 'aria-label': 'Véhicules utilisés', 'aria-valuemin': '0', 'aria-valuemax': String(abo.maxVehicules), 'aria-valuenow': String(abo.vehiculesActifs) }, jauge('h-9 r-5')), h('b fw-650', surN))),
        groupe(null, carteLignes([abo.periodePayeeFin ? ligne('mnh-52', 'Fin de période', majuscule(dateLongue(abo.periodePayeeFin, { annee: true })), null) : null,
          ligne('mnh-52', 'Moyen de paiement', 'Payé par virement', h('a lk', { href: `mailto:${abo.contactSurDevis}` }, 'Nous contacter'))])));
      return;
    }
    s.montrer({}, refuse ? h('div r-22 bg-FCE9EA p-18-20 fx gap-14 fn', h('span red fx', ico('attention', 24, 2)), h('div f1', h('b fw-650 db fs-16', titreRefus), h('p c-3B3E45 lh-1_45 m-4-0-13', texteRefus),
      h('div fx ac gap-9 mw0', h('button go', { onClick: allerPortail }, 'Mettre à jour le paiement'), h('button soft h-36 r-18 bg-fff', { onClick: reessayer }, 'Réessayer le prélèvement')))) : null,
    h('div bg-fff r-22 sh-carte p-20-22 fn', h('div fx ac gap-12 mw0', h('div f1', h('b fw-650 db fs-18', `Forfait ${nomForfait}`), h('div mut', prix)), etat), h('div h-14'),
      h('div fx ac gap-12 mw0', h('div f1 h-9 r-5 bg-E3E8EF', { role: 'progressbar', 'aria-label': 'Véhicules utilisés', 'aria-valuemin': '0', 'aria-valuemax': String(abo.maxVehicules), 'aria-valuenow': String(abo.vehiculesActifs) }, jauge('h-9 r-5')), h('b fw-650', surN))),
    groupe(null, carteLignes([refuse || prevue || !abo.periodePayeeFin ? null : ligne('mnh-52', 'Prochain prélèvement', majuscule(dateLongue(abo.periodePayeeFin, { annee: false })), prochain ? `${prochain} TTC` : null),
      ligne('mnh-52', 'Moyen de paiement', texteMoyen(moyenPaiement), [refuse ? h('span red', 'Refusé') : null, h('button lk', { onClick: allerPortail }, 'Modifier')])])),
    factures.length ? groupe('Factures', carteLignes(factures.map((f) => ligne('mnh-46', `Facture ${f.numero}`, dateCourte(f.date, { annee: true }), [impayee(f) ? h('span pil k-r', 'Impayée') : null, h('span', euros(f.montantCentimes, true)), pdf(f, 'PDF')])))) : null,
    refuse ? null : groupe(null, carteLignes([
      ligne('mnh-52', 'Changer de forfait', 'Le changement compte au prorata, dès aujourd’hui', h('button soft', { onClick: ouvrirGrille }, 'Changer')),
      actuel && !annuel(abo.periodicite) ? ligne('mnh-52', 'Passer en annuel', `2 mois offerts : ${euros(actuel.prixAnnuelHtCentimes)} HT par an`, h('button soft', { onClick: () => { periodicite = 'annuel'; code = actuel.code; choisir(); } }, 'Passer en annuel')) : null,
      prevue ? ligne('mnh-52', prevue, null, h('button soft', { onClick: reprendre }, 'Reprendre l’abonnement'))
        : ligne('mnh-52', 'Résilier l’abonnement', annuel(abo.periodicite) ? 'Effet à la fin de l’année payée' : 'Effet à la fin du mois payé', h('button soft red', { onClick: () => ouvrirResilier(abo) }, 'Résilier')),
    ])));
  }
  const peindre = () => (grille ? peindreGrille() : peindreActif());
  peindre();
}
