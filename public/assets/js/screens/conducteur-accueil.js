// Accueil du conducteur : fenêtre et widgets du bureau (005, 186), pages du téléphone (009, 204, 206 à 209, 228).
import { entreeWidgets } from '../animations.js';
import { boundsAccueil } from '../bureau.js';
import { isMobileViewport } from '../breakpoints.js';
import { signaler, suivre } from '../donnees.js';
import { GROS, cartePage, chevron, nomVehicule, titreSection } from '../fiches.js';
import { abonnerAppareil } from '../notifications-push.js';
import { listerEnAttente, supprimerEnAttente } from '../offline-conducteur.js';
import { titrePage } from '../poche.js';
import { canInstallAndroid, isIosSafari, isStandalone, triggerAndroidInstall } from '../pwa.js';
import {
  JOURS, app, avatar, avecSquelette, dateCourte, dateDe, dateLongue, dessinVehicule, erreurChargement, euros, feux, h, heure, hr, ico, ilYa, majuscule, joursEntre, km, moisCourt, nombre, os, plaque, pluriel, remplir,
} from '../ui.js';
import { STATUTS, contexteSaisie, listeAFaire, mes, moisDe, prenomGestionnaire, echeancesVehicule } from './conducteur-donnees.js';
import { ouvrirAmende, pageHistorique } from './conducteur-historique.js';
import { declarerSinistre, saisirFacture, saisirKm, saisirPlein, signalerAnomalie } from './conducteur-saisies.js';
import { ouvrirKilometres, ouvrirVehicule } from './conducteur-vehicule.js';
import { enseigne } from './couts-feuilles.js';
import { brancherDepot } from './sinistres-feuilles.js';

const SUJETS = ['conducteur'];
const TRES = 'fs-20 fw-650 ls-n0_02em mta lh-1_15';
/** « Il y a 20 min », « Hier », « 3 déc. » */
const ilYaPhrase = (v) => { const t = ilYa(v); return /min$|h$/.test(t) && !t.includes(':') ? `Il y a ${t}` : majuscule(t); };
const VUE_INSTALLATION = 'pf-installation-vue';

/** Tout ce que montre l'accueil. */
async function lire(frais) {
  if (frais) mes.vider();
  const [a, contexte, attente] = await Promise.all([listeAFaire(), contexteSaisie(), listerEnAttente().catch(() => [])]);
  return { ...a, w: a.a.widgets, pause: Boolean(a.a.lectureSeule), contexte, vehicule: contexte.vehicule, reglages: contexte.reglages, attente };
}
const vehiculeOk = (d) => {
  const retard = d.toutes.find((l) => l.retard && l.e.cibleType === 'vehicule');
  if (retard) return ['red', `${retard.titre} · ${retard.delai.charAt(0).toLowerCase()}${retard.delai.slice(1)}`];
  return d.vehicule.statut === 'en_atelier' ? ['amb', 'En atelier'] : null;
};
const CARTES = [
  ['autoriserKm', 'a-veh', 'ico-kilometrage', 'Saisir le kilométrage', 'Compteur de ce soir', 'Kilométrage', saisirKm],
  ['autoriserPlein', 'a-log', 'ico-plein', 'Ajouter un plein', 'Litres et montant', 'Plein', saisirPlein],
  ['autoriserFacture', 'a-fac', 'app-factures', 'Envoyer une facture', 'Photo ou fichier PDF', 'Facture', saisirFacture],
  ['autoriserAnomalie', 'a-sin', 'app-sinistres', 'Signaler une anomalie', 'Avec des photos', 'Anomalie', signalerAnomalie],
];
/** Clé d'un widget du conducteur, tirée de son titre : « Mes km · déc. » et « Mes kilomètres » donnent la même. */
const cleWidget = (titre) => String(titre || '').split(' ·')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-').replace('mes-km', 'mes-kilometres');
const cartesOuvertes = (d) => CARTES.filter(([r]) => d.reglages[r] !== false);
const textePause = (ctx, d) => `L’espace de ${ctx.entreprise.nom} est en pause. ${d.contexte.gestionnaire ? `${d.contexte.gestionnaire.prenom}, votre gestionnaire,` : 'Votre gestionnaire'} est au courant.`;
const resume = (it) => (it.erreur ? `Refusé : ${it.erreur}` : `Enregistré à ${heure(it.creeLe, true)}`);
const iconeAttente = (type) => ({ kilometrage: ['a-veh', 'ico-kilometrage'], plein: ['a-log', 'ico-plein'], facture: ['a-fac', 'app-factures'] })[type] ?? ['a-sin', 'app-sinistres'];
const retirer = async (it) => { await supprimerEnAttente(it.clientId); signaler('conducteur'); };
const listeAttente = (d, taille) => d.attente.map((it, i) => { const [c, ic] = iconeAttente(it.type); return [i ? hr('ml-50') : null, h(`div fx ac gap-12 ${taille}`, app(`sm ${c} w-38 h-38 r-12`, ic), h('span f1 mw0', h('b fw-650 db nw ovh ell', it.resume), h('span mut fs-13 db nw ovh ell mt-2', resume(it))),
  it.erreur ? h('button lk', { onClick: () => retirer(it) }, 'Retirer') : i === 0 ? h('b amb fw-650 fs-13 nw', `${d.attente.length} en attente`) : null)]; });

/** Suit les données, le réseau et la file d'attente. */
function suivreTout(charger, signal) {
  suivre(SUJETS, charger, signal);
  ['pf:offline-queue', 'offline'].forEach((e) => window.addEventListener(e, () => charger(), { signal }));
}

// ------------------------------------------------------------------ Ordinateur

const derniere = (v) => {
  if (!v) return '';
  const d = dateDe(v);
  const j = joursEntre(d, new Date());
  return ` Votre dernière saisie date ${j === 0 ? 'd’aujourd’hui' : j === 1 ? `d’hier${d.getHours() >= 18 ? ' soir' : ''}` : `du ${dateLongue(d, { jour: false, annee: d.getFullYear() !== new Date().getFullYear() })}`}.`;
};

export function renderAccueilConducteurDesktop(win, ctx) {
  win.classList.add('pf-fx', 'pf-col');
  let tour = 0;
  const entete = (historique) => h('div h-60 fn p-0-16-0-20 fx ac gap-10', feux(''), h('b fs-15 ml-10 mra', 'Prime Fleet'), historique ? h('span cap', h('button', { onClick: () => ctx.aller('historique') }, 'Mon historique')) : null);
  const bonjour = (texte) => h('div', h('h1 fs-34 lh-1_1 fw-700 ls-n0_035em', `Bonjour ${ctx.user.prenom}`), h('p mut fs-14 mt-6', texte));
  const auj = () => `${dateLongue(new Date(), { annee: false })}.`.replace(/^./, (x) => x.toUpperCase());

  function squelette() {
    remplir(win, entete(true), h('div f1 p-8-28-26 fx col gap-18', bonjour(auj()), os('h-204 r-22'), h('div gd gc-1fr-1fr gap-12', [0, 1, 2, 3].map(() => os('h-84 r-22'))), os('f1 r-22')));
  }
  function peindre(d) {
    const v = d.vehicule;
    const actif = v && !d.pause;
    const cartes = cartesOuvertes(d).map(([, c, i, titre, sous, , ouvrir]) => {
      const e = [app(`${c} w-52 h-52 r-16`, i), h('span', h('b db fs-15 fw-650', titre), v ? h('span mut', sous) : h('span mut'))];
      return actif ? h('button bg-fff sh-carte r-22 p-16 fx ac gap-14 tl', { onClick: () => ouvrir(ctx) }, e) : h('div op-0_45', { 'aria-disabled': 'true' }, h('div bg-fff sh-carte r-22 p-16 fx ac gap-14', e));
    });
    const etat = v ? vehiculeOk(d) : null;
    const hero = v ? h('div rel h-204 r-22 bg-scene ovh p-20-22 fx col fn', dessinVehicule(v, 'abs rt-14 bt-12 w-346'), h('h2 fs-22 fw-700 ls-n0_025em mb-9 rel', nomVehicule(v)), h('span rel', plaque(v, 25)),
      h('span mta rel', h(`b ${etat ? etat[0] : 'grn'} fw-650 db`, etat ? etat[1] : 'Véhicule en règle'), km(v.kilometrage)))
      : h('div h-204 r-22 bg-scene p-20-22 rel ovh fn', h('div abs rt-14 bt-12 op-0_3 fil-v3', ico('fourgon', null, null, 'w-238')),
        h('div rel mxw-292', h('h2 fs-22 fw-700 ls-n0_025em mb-7', 'Aucun véhicule affecté'), h('p c-3B3E45 lh-1_45', 'Votre gestionnaire doit vous en affecter un. Vous pourrez alors saisir le kilométrage, les pleins et les factures.')));
    const repos = 'f1 r-22 bg-F0F4FA sh-inset-0-0-0-1_5-D5DEEA';
    const depot = 'f1 r-22 bg-F0F4FA sh-inset-0-0-0-1_5-C3D0E2';
    let bas;
    if (!v) bas = h(`div ${repos} c-5A5C63 fx ac jc fs-14`, 'Disponible dès qu’un véhicule vous est affecté.');
    else if (d.pause) bas = h(`div ${repos} c-3B3E45 fx col ac jc tc p-0-70 fs-14`, h('b db fw-650 c-16171A', 'Saisies en pause'), textePause(ctx, d));
    else if (d.attente.length) bas = h('div f1 mh0 defile bg-fff r-22 sh-carte p-13-16-5', h('h2 fs-14 fw-650', 'En attente d’envoi'), listeAttente(d, 'mnh-52'));
    else if (d.reglages.autoriserFacture !== false) {
      bas = h(`button ${depot} c-3B3E45 p-0-70 fs-14`, { onClick: () => saisirFacture(ctx) }, h('b db fw-650 c-16171A', 'Glissez une facture ici'), 'Elle sera lue automatiquement et envoyée à votre gestionnaire.');
      brancherDepot(bas, ([f]) => { if (f) saisirFacture(ctx, { fichier: f }); });
    }
    remplir(win, entete(Boolean(v)), h('div f1 mh0 p-8-28-26 fx col gap-18 defile-y defile', bonjour(`${auj()}${v ? derniere(d.w.mesKilometres?.dernierReleveLe) : ''}`), hero, h('div gd gc-m2 gap-12 fn', cartes), bas));
  }
  async function charger(frais = false) {
    const n = ++tour;
    try {
      const d = await avecSquelette(lire(frais), () => n === 1 && squelette());
      if (n === tour && !ctx.signal.aborted) peindre(d);
    } catch {
      if (n === tour && !ctx.signal.aborted) remplir(win, entete(true), erreurChargement('votre accueil', () => charger(true), 'f1'));
    }
  }
  ctx.placerFenetre?.(boundsAccueil);
  charger();
  suivreTout(charger, ctx.signal);
}

/** Widgets du bureau à droite de l'accueil (005, 186). */
export function monterWidgetsConducteur(zone, { aller, signal, ctx, badge }) {
  const c = { ...ctx, aller, signal };
  const grille = h('div grille-widgets');
  zone.appendChild(grille);
  let anime = false;
  const jourSeul = (v) => { const d = dateDe(v); const j = joursEntre(d, new Date()); return j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : j < 7 ? JOURS[d.getDay()] : dateCourte(d); };
  /** Un widget sans rien à ouvrir reste un simple cadre. */
  const carte = (classes, titre, action, ...e) => h(`${action ? 'button' : 'div'} wd ${classes}`, { data: { widget: cleWidget(titre || e[0]?.textContent) }, ...(action ? { 'aria-label': titre, onClick: action } : {}) }, e);
  function construire(d) {
    const { w } = d;
    const v = d.vehicule;
    const k = w.mesKilometres;
    const p = w.dernierPlein;
    const f = w.mesFactures;
    const m = w.messageGestionnaire;
    const an = w.mesAnomalies;
    const am = w.mesAmendes;
    const hist = (filtre, id) => () => aller('historique', { filtre, ...(id ? { id } : {}) });
    const taches = [...d.lignes.slice(0, d.regles.length ? 3 : 4).map((l) => h('button fx gap-12 ac tl w100', { onClick: () => ouvrirTache(l, c, d) }, app(`sm ${l.icone[0]}`, l.icone[1]), h('span f1 mw0', h('b fw-650 db fs-14 nw ovh ell', l.long), h(`span ${l.retard ? 'red' : 'mut'} db nw ovh ell`, l.detail)))),
      ...d.regles.slice(0, 1).map((r) => h('button fx gap-12 ac tl w100', { onClick: hist('anomalies', r.id) }, app('sm a-reg', 'ico-valide'), h('span mw0', h('b mut fw-600 db fs-14 textde-line-through nw ovh ell', r.description), h('span mut', `Réglé par ${r.regleePar || 'votre gestionnaire'} le ${dateCourte(r.regleeLe, { annee: false })}`))))];
    const auKm = d.toutes.find((l) => l.e.cibleType === 'vehicule' && l.e.mode === 'km' && !l.retard);
    const prochaine = auKm || d.toutes.find((l) => l.e.cibleType === 'vehicule');
    const autre = d.toutes.find((l) => l !== prochaine && l.e.cibleType === 'vehicule' && l.e.type?.categorie === 'controle_technique') || d.toutes.find((l) => l !== prochaine && l.e.cibleType === 'vehicule');
    const releve = k?.dernierReleveLe ? (() => { const j = joursEntre(dateDe(k.dernierReleveLe), new Date()); return `${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `le ${dateCourte(k.dernierReleveLe, { annee: false })}`} à ${heure(k.dernierReleveLe)}`; })() : null;
    return [
      k && !k.vide && v ? carte('ink gcol-span-2 grow-span-2 p-20-24', 'Mes kilomètres', (e) => ouvrirKilometres(c, e?.currentTarget), h('span wt fs-14', `Mes kilomètres · ${moisDe(k.mois)}`), h('span db w-286 m-14-auto-0', ico('compteur-grand', null, null, 'w100')),
        h('span fx jb ae mta', h('span', h('span grand fs-44', nombre(k.totalKm)), ' km'), releve ? h('span c-C5C8CF tr', 'Dernier relevé', h('br'), releve) : null))
        : carte('ink gcol-span-2 grow-span-2 p-20-24', '', null, h('span wt fs-14', `Mes kilomètres · ${moisDe(k?.mois)}`), h('div w-286 m-14-auto-0 op-0_45', ico('compteur-grand-vide', null, null, 'w100')), h('div mta c-C5C8CF fs-15', 'Pas encore de relevé')),
      h('div wd gcol-span-2 grow-span-2 p-20', h('span wt red fs-14', 'À faire'), taches.length ? h('div f1 fx col justif-space-evenly mt-6', taches.map((t, i) => [i ? hr('ml-50') : null, t])) : h('div mut f1 fx ac jc fs-15', 'Rien à faire pour le moment.')),
      m ? carte('gcol-span-2', 'Message', hist('anomalies', m.anomalieId), h('span wt blu', `Message de ${m.auteur}, gestionnaire`), h('b fs-18 fw-650 ls-n0_02em mt-14 nw ovh ell', m.titre), h('span fs-14 mt-5 deux-lignes', m.message), h('span mut mta', ilYaPhrase(m.creeLe)))
        : carte('gcol-span-2', '', null, h('span wt blu', 'Messages'), h(`span ${TRES}`, 'Aucun message')),
      !v ? carte('', '', null, h('span wt blu', 'Mon véhicule'), h(`span ${TRES}`, 'Aucun véhicule'))
        : carte('', 'Mon véhicule', (e) => ouvrirVehicule(c, e?.currentTarget), h('span wt blu', 'Mon véhicule'),
          prochaine ? [h('span grand fs-25 mt-14 nw', prochaine.e.mode === 'km' && !prochaine.retard ? km(prochaine.e.kmRestants) : prochaine.date), h('span mut mt-4', prochaine.titre === 'Vidange' && prochaine === auKm ? 'avant la vidange' : prochaine.titre)] : [h('span grand fs-25 mt-14 nw', km(v.kilometrage)), h('span mut mt-4', nomVehicule(v))],
          autre ? h('span mta nw ovh ell', h('b fw-650', autre.titre.replace(/^Contrôle technique$/, 'Contrôle')), ` ${autre.e.mode === 'km' ? autre.court : autre.date}`) : null),
      p ? carte('', 'Dernier plein', hist('pleins', p.id), h('span wt', 'Dernier plein'), h('span grand mt-12', nombre(Math.round(p.litres)), h('span fs-17 c-5A5C63', '\u00a0L')), h('span mut mt-3', euros(p.montantCentimes, true)),
        h('span mta lh-1_4', p.station ? [enseigne(p.station), h('br')] : null, h('span mut', (() => { const j = jourSeul(p.pleinLe); return JOURS.includes(j) ? `${j} ${dateCourte(p.pleinLe, { annee: false })}` : j; })())))
        : carte('', '', null, h('span wt', 'Dernier plein'), h(`span ${TRES}`, 'Aucun plein')),
      f?.items?.length ? carte('gcol-span-2', 'Mes factures', () => aller('factures-conducteur'), h('span wt amb', 'Mes factures'), h('span fx gap-22 mt-10 f1', h('span fx col w-70', h('span grand', nombre(f.ceMois)), h('span mut mt-4', 'ce mois')),
        h('span f1 mw0 fx col justif-space-evenly', f.items.slice(0, 2).map((x, i) => { const [ton, t] = STATUTS.facture[x.statut] || STATUTS.facture.a_verifier; return [i ? hr('w100') : null, h('span fx jb gap-10', h('span mw0', h('b fw-650 db nw ovh ell', enseigne(x.fournisseur) || 'Facture'), h('span mut', [x.montantCentimes !== null ? euros(x.montantCentimes) : null, jourSeul(x.creeLe)].filter(Boolean).join(', '))), h(`b ${ton} fw-650 nw`, x.statut === 'validee' ? 'Acceptée' : t))]; }))))
        : carte('gcol-span-2', '', null, h('span wt amb', 'Mes factures'), h(`span ${TRES}`, 'Aucune facture envoyée')),
      carte('', 'Mes anomalies', an?.ouvertes || an?.derniereRegleeLe ? hist('anomalies') : null, h(`span wt ${v ? 'c-B33A06' : ''}`, 'Mes anomalies'), an?.ouvertes ? [h('span grand mt-12', nombre(an.ouvertes)), h('span mut mta fs-12_5 deux-lignes', an.items?.[0]?.description || 'en cours')]
        : [h(`span ${TRES}`, 'Aucune en cours'), an?.derniereRegleeLe ? h('span mut mt-6 fs-12', `Dernière réglée le ${dateCourte(an.derniereRegleeLe, { annee: false })}`) : null]),
      am?.items?.length ? carte('', 'Mes amendes', () => ouvrirAmende(c, am.items[0].id), h('span wt red', 'Mes amendes'), am.enCours > 1 ? h('span grand mt-12', nombre(am.enCours)) : null, h(`span ${am.enCours > 1 ? 'fw-650 mta' : TRES}`, am.items[0].infraction), h('span mut mt-4 fs-12_5', `${euros(am.items[0].montantCentimes)}, ${dateCourte(am.items[0].dateInfraction, { annee: false })}`))
        : carte('', '', null, h('span wt red', 'Mes amendes'), h(`span ${TRES}`, 'Aucune amende'), v ? h('span mut mt-6 fs-12', 'Vous seriez prévenu ici.') : null),
    ];
  }
  async function charger() {
    try {
      const d = await avecSquelette(lire(), () => !anime && remplir(grille, ['gcol-span-2 grow-span-2', 'gcol-span-2 grow-span-2', 'gcol-span-2', '', '', 'gcol-span-2', '', ''].map((x) => h(`div wd ${x}`, os('h-14 w-90'), os('h-26 w-60pc mt-14')))));
      if (signal.aborted) return;
      badge?.(d.badge);
      remplir(grille, construire(d));
      if (!anime) entreeWidgets(grille.children);
      anime = true;
    } catch {
      if (!signal.aborted && !anime) remplir(grille);
    }
  }
  charger();
  suivreTout(charger, signal);
}

/** Une ligne « À faire » : la saisie, ou l'échéance dans la fiche du véhicule. */
function ouvrirTache(l, ctx, d) {
  if (l.km) { if (!d.pause) saisirKm(ctx); return; }
  if (isMobileViewport()) ouvrirVehicule(ctx); else ctx.aller('mon-vehicule');
}

// ------------------------------------------------------------------ Téléphone

const lignePoche = (l, onClick, tonCourt = '') => h('button fx ac gap-12 mnh-64 w100 tl', { onClick }, app(`sm ${l.icone[0]} w-38 h-38 r-12`, l.icone[1]), h('span f1 mw0', h('b fw-650 db nw ovh ell', l.titre), h('span mut fs-13 db nw ovh ell mt-2', l.sous || '\u00a0')), h(`b ${l.ton || tonCourt} fw-650 fs-13 nw`, l.court));
const installationAVoir = () => { try { return !isStandalone() && !localStorage.getItem(VUE_INSTALLATION) && (isIosSafari() || canInstallAndroid()); } catch { return false; } };
const auj = () => dateLongue(new Date(), { annee: false }).replace(/^./, (x) => x.toUpperCase());

export function renderAccueilConducteurMobile(page, ctx) {
  let tour = 0;
  function peindre(d) {
    const v = d.vehicule;
    const calme = !navigator.onLine || d.pause || !v;
    const actif = v && !d.pause;
    const { w } = d;
    const cartes = h(`div gd gc-1fr-1fr gap-12 fn ${actif ? '' : 'op-0_5'}`, cartesOuvertes(d).map(([, c, i, , , titre, ouvrir]) => h(`${actif ? 'button' : 'div'} wd r-26 ${calme ? 'h-104 bg-w93' : 'h-116'} p-15 jb`, actif ? { onClick: () => ouvrir(ctx) } : { 'aria-disabled': 'true' }, app(`${c} w-46 h-46 r-15`, i), h('b fw-650 fs-16', titre))));
    const etat = v ? vehiculeOk(d) : null;
    const hero = !v ? h('div h-210 r-26 fn bg-scene rel ovh p-18', h('div abs rt-10 bt-6 op-0_25 fil-v3', ico('fourgon', null, null, 'w-250')), h('div rel', h('h2 fs-21 fw-700 ls-n0_025em mb-5', 'Aucun véhicule'), h('p c-3B3E45 lh-1_45', 'Votre gestionnaire doit vous en affecter un.')))
      : h(`button rel ${calme ? 'h-170' : 'h-204'} r-26 fn bg-scene ovh sh-scene w100 tl`, { data: { widget: 'mon-vehicule' }, 'aria-label': `Mon véhicule · ${nomVehicule(v)}`, onClick: () => ouvrirVehicule(ctx) }, dessinVehicule(v, calme ? 'abs x-88 bt-9 w-252' : 'abs x-58 bt-10 w-292'),
        h(`div abs x-18 rt-18 ${calme ? 'y-14' : 'y-15'} fx jb ac`, h(calme ? 'b fw-650 fs-19' : 'b fs-20 fw-700 ls-n0_02em', nomVehicule(v)), plaque(v, 25)), calme ? null : h(`b ${etat ? etat[0] : 'grn'} abs x-18 y-44 fw-650 fs-14`, etat ? etat[1] : 'En règle'));
    const taches = d.lignes.filter((l) => !l.km).slice(0, 2);
    const aFaire = taches.length ? h('div wd r-26 p-2-16 bg-w93 fn', taches.map((l, i) => [i ? hr('ml-50') : null, lignePoche(l, () => ouvrirTache(l, ctx, d), 'mut')])) : h('div wd r-26 p-4-18 bg-w95 fn', h('div mut mnh-64 fx ac jc', 'Rien à faire pour le moment.'));
    remplir(page,
      titrePage(`Bonjour ${ctx.user.prenom}`, auj(), v ? null : h('button fn', { 'aria-label': 'Mon historique', onClick: () => ctx.pousser(pageHistorique) }, avatar(ctx.user, 'w-42 h-42 fs-15'))),
      navigator.onLine ? null : h('div r-24 bg-16171A c-fff p-14-17 fx gap-13 ac fn', { role: 'status' }, ico('hors-ligne', 26, 2), h('div', h('b fw-650 db fs-16', 'Pas de réseau'), h('span c-D3D6DC fs-14', 'Vos saisies restent sur le téléphone et partent dès le retour du réseau.'))),
      d.pause ? h('div wd r-26 bg-w95 fn p-17-18', h('b fw-650 fs-19 db mb-5', 'Saisies en pause'), h('p c-3B3E45 lh-1_45', textePause(ctx, d))) : null,
      hero, cartes,
      d.attente.length ? h('div fn', titreSection('En attente d’envoi'), h('div wd r-26 bg-w95 fn p-2-16', listeAttente(d, 'mnh-64'))) : null,
      d.pause ? h('button wd r-26 bg-w95 fn p-0-16 tl', { onClick: () => ctx.aller('mon-vehicule') }, h('div fx ac gap-12 mnh-64 w100', app('sm a-veh w-38 h-38 r-12', 'app-vehicules'), h('span f1 mw0', h('b fw-650 db nw ovh ell', 'Mon véhicule et mes documents'), h('span mut fs-13 db mt-2', 'Toujours disponibles')), h('b fw-650 fs-13 nw', ico('chevron-droite', 14, 2.4)))) : null,
      d.pause || (d.attente.length && !navigator.onLine) ? null : aFaire,
      v ? suite(d, w) : null);
  }
  /** « Ce mois », plus bas dans la page (207). */
  function suite(d, w) {
    const k = w.mesKilometres;
    const p = w.dernierPlein;
    const f = w.mesFactures;
    const am = w.mesAmendes;
    const tuile = (noir, action, ...e) => h(`button wd ${noir ? 'ink' : ''} r-26 p-15-16 mnh-132`, { data: { widget: cleWidget(e[0]?.textContent) }, onClick: action }, e);
    const quandR = k?.dernierReleveLe ? `${{ 0: 'Aujourd’hui', 1: 'Hier' }[joursEntre(dateDe(k.dernierReleveLe), new Date())] ?? dateCourte(k.dernierReleveLe, { annee: false })} à ${heure(k.dernierReleveLe)}` : 'Pas encore de relevé';
    const jourP = (x) => { const g = dateDe(x); const j = joursEntre(g, new Date()); return j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : j < 7 ? JOURS[g.getDay()] : dateCourte(g, { annee: false }); };
    const ech = echeancesVehicule(d.toutes, 3);
    const der = [...(f?.items || [])].sort((p, q) => String(q.creeLe).localeCompare(String(p.creeLe)))[0];
    const hist = (filtre) => () => ctx.pousser((q, x) => pageHistorique(q, x, filtre));
    return [h('h2 fs-22 fw-700 ls-n0_03em p-0-4 mt-14', 'Ce mois'),
      h('div gd gc-m2 gap-12 fn', tuile(true, () => ouvrirKilometres(ctx), h('span wt fs-14', `Mes km · ${moisCourt(new Date())}`), h('span grand fs-33 mta', nombre(k?.totalKm || 0)), h('span c-C5C8CF fs-13 mt-4', quandR)),
        tuile(false, hist('tout'), h('span wt fs-14', 'Dernier plein'), p ? [h('span grand fs-33 mta', nombre(Math.round(p.litres)), h('span fs-17 c-5A5C63', '\u00a0L')), h('span mut fs-13 mt-4 nw', `${euros(p.montantCentimes, true)} · ${jourP(p.pleinLe)}`)] : h('span fs-21 fw-650 mta', 'Aucun plein'))),
      ech.length ? h('button wd r-26 bg-w95 fn p-4-18 tl', { data: { widget: 'mon-vehicule' }, onClick: () => ouvrirVehicule(ctx) }, h('span wt blu fs-14 p-12-0-2', 'Mon véhicule'), ech.map((l, i) => [i ? hr() : null, h('span fx ac gap-10 mnh-46 w100', h('span f1 mw0 nw ovh ell', l.titre), h(`b ${l.retard ? 'red' : ''} fw-600 nw tr`, l.e.mode === 'km' ? l.delai.replace(/^D/, 'd') : l.e.rdv ? l.court : l.retard ? l.delai : l.date))])) : null,
      h('div gd gc-m2 gap-12 fn', tuile(false, () => ctx.aller('factures-conducteur'), h('span wt amb fs-14', 'Mes factures'), h('span grand fs-33 mt-10', nombre(f?.ceMois || 0), h('span fs-14 c-5A5C63', ' ce mois')),
        der ? h('span mta fs-13_5', [enseigne(der.fournisseur) || 'Facture', der.montantCentimes !== null ? euros(der.montantCentimes) : null].filter(Boolean).join(' · '), h('br'), h(`b ${(STATUTS.facture[der.statut] || ['amb'])[0]} fw-650`, (STATUTS.facture[der.statut] || ['', 'À vérifier'])[1])) : null),
      h(`${am?.items?.length ? 'button' : 'div'} wd r-26 p-15-16 mnh-132`, { data: { widget: 'mes-amendes' }, ...(am?.items?.length ? { onClick: () => ouvrirAmende(ctx, am.items[0].id) } : {}) }, h('span wt red fs-14', 'Mes amendes'), h('span fs-21 fw-650 mta', am?.items?.length ? pluriel(am.enCours, 'amende') : 'Aucune'))),
      d.pause ? null : h('button wd r-26 p-13-16 flexdi-row ac gap-13 bg-w95 fn tl', { onClick: () => declarerSinistre(ctx) }, app('sm a-sin w-44 h-44 r-14', 'app-sinistres'), h('span f1', h('b fw-650 db fs-16', 'Déclarer un sinistre'), h('span mut', 'Accident, vol, bris de glace')), ico('chevron-droite', 14, 2.4))];
  }
  async function charger(frais = false) {
    const n = ++tour;
    try {
      const d = await avecSquelette(lire(frais), () => n === 1 && remplir(page, titrePage(`Bonjour ${ctx.user.prenom}`, auj()), os('h-204 r-26'), h('div gd gc-1fr-1fr gap-12', [0, 1, 2, 3].map(() => os('h-116 r-26'))), os('h-130 r-26')));
      if (n === tour && !ctx.signal.aborted) peindre(d);
    } catch {
      if (n === tour && !ctx.signal.aborted) remplir(page, titrePage(`Bonjour ${ctx.user.prenom}`, auj()), erreurChargement('votre accueil', () => charger(true), 'wd r-26 p-26'));
    }
  }
  if (installationAVoir()) { pageInstallation(page, ctx, () => { page.classList.remove('pf-page-pleine'); page.textContent = ''; charger(); }); return; }
  window.addEventListener('pf:pwa-install-available', () => { if (installationAVoir() && !page.hidden) ctx.redessiner(); }, { signal: ctx.signal, once: true });
  charger();
  suivreTout(charger, ctx.signal);
}

/** Première visite dans le navigateur du téléphone (204). suite() affiche l'accueil. */
export function pageInstallation(page, ctx, suite) {
  page.classList.add('pf-page-pleine');
  const vu = () => { try { localStorage.setItem(VUE_INSTALLATION, '1'); } catch { /* stockage indisponible */ } suite(); };
  const etape = (n, ...e) => [n > 1 ? hr() : null, h('div fx ac gap-13 mnh-58', h('span ck k w-28 h-28 fw-700 fs-13_5', String(n)), h('span f1 fw-600 fs-15_5', e))];
  page.append(titrePage(`Bienvenue ${ctx.user.prenom}`, ctx.entreprise.nom),
    h('div wd r-26 bg-w95 fn p-24-20-20', h('div fx col ac tc', app('a-pf w-92 h-92 r-27', 'logo-volant'), h('h2 fs-24 fw-700 ls-n0_03em m-16-0-6', 'Installez Prime Fleet'), h('p c-3B3E45 lh-1_45', 'Elle s’ouvrira comme une application, en plein écran, depuis votre écran d’accueil.'))),
    canInstallAndroid() ? null : h('div wd r-26 p-4-18 bg-w95 fn', etape(1, 'Touchez ', h('span blu ifx vertic-n5 m-0-3', ico('partager-ios', 21, 2)), ' en bas de l’écran'), etape(2, 'Choisissez « Sur l’écran d’accueil »'), etape(3, 'Touchez « Ajouter »')),
    h('div mta fx col gap-10', canInstallAndroid() ? h(`button go ${GROS}`, { onClick: async () => { abonnerAppareil(); await triggerAndroidInstall(); vu(); } }, 'Installer') : null, h(`button cap ${GROS}`, { onClick: vu }, 'Plus tard'), h('p fs-13 tc c-fff', 'Vous pourrez l’installer depuis les Réglages.')));
}

/** « À faire » (228). */
export function renderAFaireMobile(page, ctx) {
  const haut = (n) => titrePage('À faire', n === null ? null : n ? `${pluriel(n, 'chose')} à prévoir` : 'Rien à faire pour le moment.');
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(lire(frais), () => !page.childElementCount && remplir(page, haut(null), os('h-196 r-26'), os('h-130 r-26')));
      if (ctx.signal.aborted) return;
      const groupe = (l) => cartePage('p-2-16', l.map((x) => lignePoche(x, () => ouvrirTache(x, ctx, d))), 'ml-50');
      remplir(page, haut(d.lignes.length), d.lignes.length ? groupe(d.lignes) : null, d.ensuite.length ? h('div fn', titreSection('Ensuite'), groupe(d.ensuite)) : null);
    } catch {
      if (!ctx.signal.aborted) remplir(page, haut(null), erreurChargement('vos échéances', () => charger(true), 'wd r-26 p-26'));
    }
  }
  charger();
  suivreTout(charger, ctx.signal);
}
