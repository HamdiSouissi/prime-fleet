// Fenêtres de détail des widgets de l'accueil : feuilles du bureau (245 à 255) et du téléphone (258, 259).
import { exportCoutsUrl, getAbonnement, getAccueilDetail, prendreEnChargeAnomalie, relancerSaisies, telechargerApi, validerFacture } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { donnees, signaler, suivre } from '../donnees.js';
import { delaiEcheance, rangEcheance } from '../echeances-textes.js';
import {
  JOURS, JOURS_COURTS, MOIS, app, avatar, avecSquelette, dateCourte, dateDe, erreurChargement, euroKm, euros, h, heure, hr, ico, ilYa, joursEntre, km, ligneOs, majuscule, moisCourt, nombre, occuper, ouvrirVoile, plaque, pluriel, remplir, segment, toast, virgule,
} from '../ui.js';
import { texteMoyen } from './reglages-abonnement.js';
import { REGLAGES, changerHauteur, noterDepart, visible } from '../mouvement.js';

const moisDe = (ym) => MOIS[Number(String(ym).slice(5, 7)) - 1] || '';
const moisC = (ym) => moisCourt(new Date(2026, Number(String(ym).slice(5, 7)) - 1, 1));
const de = (mot) => (/^[aeiouyéèêâôh]/i.test(mot) ? `d’${mot}` : `de ${mot}`);
const variation = (n) => (n === null || n === undefined ? '—' : `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} %`);
const minuscule = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
const sansPoint = (s) => String(s || '').replace(/[\s.]+$/, '');
const enseigne = (f) => (f ? f.split(',')[0].trim() : 'Facture');
const GRAVITES = { non: ['Ne roule pas', 'red'], a_voir_vite: ['À voir vite', 'amb'], oui: ['Peut rouler', 'grn'] };
const CATEGORIES_D = { carburant: ['Carburant', 'bg-23262C'], assurance: ['Assurance', 'bg-A9B4C4'], entretien: ['Entretien', 'bg-7A70E8'], reparations: ['Réparations', 'bg-E0303C'], reparation: ['Réparations'], pneus: ['Pneus'], equipements: ['Équipements'], autre: ['Autre'], amende: ['Amende'] };
const GROS = 'h-52 r-26 fs-16 fw-600 w100 fn jc';

/** « Ce matin 7:58 », « Hier 18:42 », « Lundi 18:05 », « 3 déc. 18:05 ». */
function quand(v) {
  const d = dateDe(v);
  if (!d) return '';
  const j = joursEntre(d, new Date());
  const jour = j === 0 ? (d.getHours() < 12 ? 'Ce matin' : 'Aujourd’hui') : j === 1 ? 'Hier' : j < 7 ? majuscule(JOURS[d.getDay()]) : dateCourte(d);
  return `${jour} ${heure(d)}`;
}
const kpi = (libelle, valeur, { ton = '', sous = null, noir = false } = {}) => h(`div r-18 p-13-16 ${noir ? 'bg-noir c-fff' : 'bg-fff sh-carte'}`, h(`div ${noir ? 'c-C5C8CF' : 'mut'}`, libelle), h(`div grand ${ton} fs-23 m-7-0-5 nw`, valeur), sous ? h(`div fs-12 ${noir ? 'c-C5C8CF nw' : 'mut'}`, sous) : null);
const carte = (classes, ...e) => h(`div bg-fff r-18 sh-carte ${classes}`, e);
const lignes = (classes, l) => carte(classes, l.map((x, i) => [i ? hr() : null, x]));
const titre2 = (texte) => h('h2 fs-13 fw-650 c-545B68 mb-n10', texte);
const ligne = (haut, gauche, titre, sous, droite) => h(`div fx ac gap-12 ${haut}`, gauche, h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', titre), h('span db mut fs-12', sous)), h('span fw-600 nw fx ac gap-10', droite));
const vide = (texte) => carte('p-18-20', h('p tc c-3B3E45 lh-1_45', texte));
function barres(liste, valeur, libelle, classes, courante) {
  const max = Math.max(1, ...liste.map(valeur));
  return h(`div fx ae ${classes} h-138`, liste.map((x) => {
    const b = h(`div w100 r-9 ${x.courant ? courante : 'bg-C7D0DE'}`);
    b.style.setProperty('height', `${Math.max(2, Math.round((valeur(x) / max) * 90))}px`);
    return h('div f1 fx col ac gap-5 je mw0', h(`span ${courante === 'bg-barre' ? 'fs-11_5' : 'fs-12'} fw-600 nw`, courante === 'bg-barre' ? euros(valeur(x), false) : nombre(valeur(x))), b, h('div mut fs-12', libelle(x)));
  }));
}

/** Exécute une action de la feuille, relit les écrans concernés et affiche l'erreur en message court. */
async function agir(bouton, action, sujets, message) {
  let ok = false;
  await occuper(bouton, async () => {
    try {
      await action();
      ok = true;
      if (message) toast(...message);
      signaler(...sujets);
    } catch (err) { toast('erreur', err?.message || 'Action impossible.'); }
  });
  return ok;
}

/** Au plus n lignes, puis une ligne « N autres » avec les totaux. */
const premiers = (liste, n) => (liste.length > n + 1 ? [liste.slice(0, n), liste.slice(n)] : [liste, []]);

// ------------------------------------------------------------------ Contenu de chaque widget
// Chaque fonction renvoie { titre, droite, corps, pied, boutons } pour le bureau,
// ou { titre, haut, corps, principal, second } pour le téléphone.

const DETAILS = {
  async flotte(d, { bouton, aller }) {
    const ech = ((await donnees.echeances()).echeances || []).filter((e) => e.vehicule && e.statut !== 'fait').sort((a, b) => rangEcheance(a) - rangEcheance(b));
    const nomC = (e) => ({ controle_technique: 'CT', assurance: 'Assurance', pneus: 'Pneus' }[e.type?.categorie] || e.titre || e.type?.nom);
    const surveiller = (v) => {
      const e = ech.find((x) => x.vehicule.id === v.id && (x.urgence !== 'ok' || x.statut === 'rdv_pris'));
      if (!e) return null;
      if (e.urgence === 'retard') return ['red', `${nomC(e)} dépassé de ${e.mode === 'km' ? km(-e.kmRestants) : `${-e.jours} j`}`];
      if (e.statut === 'rdv_pris') return ['blu', `${nomC(e)} ${dateCourte(e.rdv?.le || e.dateEcheance, { jour: true })}`];
      return ['amb', `${nomC(e)} ${minuscule(delaiEcheance(e)).replace(/\s(jours?)$/, ' j')}`];
    };
    const rang = { red: 0, amb: 1, blu: 2 };
    const service = d.enService.map((v) => [v, surveiller(v)]);
    const alertes = service.filter(([, s]) => s).sort((a, b) => rang[a[1][0]] - rang[b[1][0]]);
    const ajour = service.filter(([, s]) => !s);
    const garde = Math.max(1, 7 - alertes.length - d.enAtelier.length - d.libres.length);
    const autres = Math.max(0, ajour.length - garde);
    const lieu = (v) => ech.find((x) => x.vehicule.id === v.id && x.rdv?.lieu)?.rdv.lieu;
    const depuis = (v) => `depuis le ${dateCourte(v.depuisLe)}`;
    const rangee = (v, conducteur, droite, ton = '') => h('div gd gc-v1 gap-14 ac mnh-46', h('div mw0', h('button db tl w100 mw0', { onClick: () => aller('vehicules', { id: v.id }) }, h('b fw-650 db fs-14 nw ovh ell', `${v.marque} ${v.modele}`))), plaque(v, 20), h('span', conducteur), h('span', km(v.kilometrage)), h(`span ${ton} fw-600 tr`, droite));
    const rows = [
      ...alertes.map(([v, [ton, texte]]) => rangee(v, v.conducteur, texte, ton)),
      ...ajour.slice(0, garde).map(([v]) => rangee(v, v.conducteur, 'À jour', 'grn')),
      ...d.enAtelier.map((v) => rangee(v, lieu(v) ? `${lieu(v)}, ${depuis(v)}` : majuscule(depuis(v)), 'En atelier', 'amb')),
      ...d.libres.map((v) => rangee(v, 'Sans conducteur', h('button lk', { onClick: () => aller('vehicules', { id: v.id, action: 'affecter' }) }, 'Affecter'))),
    ];
    return { largeur: 'w-940', titre: `Flotte · ${pluriel(d.total, 'véhicule')}`,
      corps: [h('div gd gc-m4 gap-12', kpi('En service', nombre(d.enService.length)), kpi('En atelier', nombre(d.enAtelier.length), { ton: d.enAtelier.length ? 'amb' : '' }), kpi(d.libres.length > 1 ? 'Libres' : 'Libre', nombre(d.libres.length)), kpi('Kilométrage moyen', km(d.kmMoyen))),
        carte('p-2-18', h('div gd gc-v1 gap-14 ac mnh-34', ['Véhicule', 'Plaque', 'Conducteur', 'Compteur', 'À surveiller'].map((x) => h('div mut fs-12', x))), rows.map((x) => [hr(), x]))],
      pied: `Classés par état, puis par échéance la plus proche.${autres ? ` ${autres > 1 ? `${autres} autres véhicules` : '1 autre véhicule'} à jour.` : ''}`,
      boutons: [bouton('Ajouter un véhicule', 'vehicules', { nouveau: true }), bouton('Ouvrir Véhicules', 'vehicules', {}, true)] };
  },

  conducteurs(d, { bouton, aller }) {
    const alerte = (c) => {
      if (!c.alerte) return ['grn', 'À jour'];
      if (c.alerte.type === 'echeance') return ['amb', `${c.alerte.nom} avant le ${dateCourte(c.alerte.date, { annee: false })}`];
      return ['red', `Pas de relevé depuis ${pluriel(c.alerte.jours, 'jour')}`];
    };
    const rangee = (c, [ton, droite], v = c.vehicule || 'Sans véhicule') => h('div gd gc-v2 gap-14 ac mnh-50',
      h('div fx ac gap-11 mw0', avatar({ id: c.id, initiales: c.initiales }, 'w-32 h-32 fs-11'), h('button tl mw0', { onClick: () => aller('conducteurs', { id: c.id }) }, h('b fw-650 fs-14 nw', c.nom))),
      h('span', v), h('span', c.permis), h('span', c.vehicule && c.dernierReleve ? quand(c.dernierReleve) : ''), h(`span ${ton} fw-600 tr`, droite));
    const rows = [...d.actifs.map((c) => rangee(c, alerte(c))), ...d.enConge.map((c) => rangee(c, ['', 'En congé'])),
      ...d.sansVehicule.map((c) => rangee(c, ['', h('button lk', { onClick: () => aller('conducteurs', { id: c.id, action: 'affecter' }) }, 'Affecter un véhicule')]))];
    return { largeur: 'w-940', titre: `Conducteurs · ${d.total}`,
      corps: rows.length ? carte('p-2-18', h('div gd gc-v2 gap-14 ac mnh-34', ['Nom', 'Véhicule', 'Permis', 'Dernier relevé', 'À surveiller'].map((x) => h('div mut fs-12', x))), rows.map((x) => [hr(), x])) : vide('Aucun conducteur'),
      pied: 'Dernier relevé de kilométrage envoyé depuis l’application conducteur.',
      boutons: [bouton('Ajouter un conducteur', 'conducteurs', { nouveau: true }), bouton('Ouvrir Conducteurs', 'conducteurs', {}, true)] };
  },

  cout(d, { bouton, periode, changerPeriode, mobile }) {
    const annee = d.periode === 'annee';
    const vehicules = d.vehicules.filter((v) => v.coutCentimes > 0).sort((a, b) => b.coutCentimes - a.coutCentimes);
    const moyen = d.coutKmMoyenCentimes;
    const six = barres(d.barres, (b) => b.totalCentimes, (b) => (annee && !b.mois ? b.label : moisC(b.mois)), d.barres.length > 6 ? 'gap-6' : 'gap-10', 'bg-barre');
    const [haut, reste] = premiers(vehicules, mobile ? 4 : 3);
    const autres = reste.reduce((t, v) => ({ km: t.km + (v.km || 0), c: t.c + v.coutCentimes }), { km: 0, c: 0 });
    if (mobile) {
      return { titre: `Coût · ${moisDe(d.mois)}`, haut: 'haute-780',
        corps: [h('div gd gc-m2 gap-10 fn', kpi('Total', euros(d.totalCentimes, false), { sous: d.variationPct !== null ? `${variation(d.variationPct)} sur ${moisDe(d.moisPrecedent)}` : null }), kpi('Coût moyen', moyen !== null ? euroKm(moyen) : '—', { sous: pluriel(d.facturesLues, 'facture lue', 'factures lues') })),
          carte('p-14-16-12 fn', six),
          vehicules.length ? h('div bg-fff r-18 sh-carte p-2-16 fn', haut.map((v, i) => [i ? hr() : null, h('div fx ac gap-10 mnh-54', h('span f1 mw0', v.nom, h('span mut db fs-13', [v.km ? km(v.km) : null, v.coutKmCentimes !== null ? euroKm(v.coutKmCentimes) : null].filter(Boolean).join(' · '))), h('b fw-600 nw tr', euros(v.coutCentimes, false)))])) : vide('Aucune dépense ce mois-ci')],
        principal: bouton('Ouvrir Coûts', 'couts', {}, true) };
    }
    const cat = d.categories.map((c) => {
      const [nom, fond] = CATEGORIES_D[c.cle];
      const j = h(`div h-7 r-4 ${fond}`);
      j.style.setProperty('width', `${Math.min(100, c.pourcent)}%`);
      return h('div p-6-0', h('div fx ac gap-8 mw0', h(`span w-9 h-9 rond ${fond} fn`), h('span f1', nom), h('b fw-650', euros(c.centimes, false)), h('div mut w-40 tr', `${c.pourcent} %`)), h('div h-7 r-4 bg-E6EAF1 mt-6', j));
    });
    const rangee = (nom, p, k, c, ck, cher = false) => h('div gd gc-1_4fr-110-1fr-1fr-0_8fr gap-14 ac mnh-42', h('b fw-650 fs-13_5 nw ovh ell', nom), p ? plaque(p, 19) : h('span'), h('span fw-600 tr', k ? km(k) : '—'), h('span fw-600 tr', euros(c, false)), h(`span ${cher ? 'red' : ''} fw-600 tr`, ck !== null ? virgule(ck / 100, 2) : '—'));
    return { largeur: 'w-960', titre: `Coût réel · ${annee ? d.annee : moisDe(d.mois)}`, droite: segment([['mois', 'Mois'], ['annee', 'Année']], periode, changerPeriode, { label: 'Période' }),
      corps: [h('div gd gc-m4 gap-12', kpi(annee ? 'Total de l’année' : 'Total du mois', euros(d.totalCentimes, false)), kpi('Coût moyen', moyen !== null ? euroKm(moyen) : '—'),
        kpi(`Par rapport à ${annee ? Number(d.annee) - 1 : moisDe(d.moisPrecedent)}`, variation(d.variationPct), { ton: d.variationPct > 0 ? 'amb' : d.variationPct < 0 ? 'grn' : '' }), kpi(annee ? 'Factures lues cette année' : 'Factures lues ce mois', nombre(d.facturesLues))),
      h('div gd gc-1_15fr-1fr gap-12', carte('p-13-16-12', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', annee ? 'Mois par mois' : 'Six derniers mois')), six), carte('p-13-16-5', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', 'Par catégorie')), cat)),
      vehicules.length ? carte('p-2-18', h('div gd gc-1_4fr-110-1fr-1fr-0_8fr gap-14 ac mnh-30', h('div mut fs-12', 'Véhicule'), h('span'), ['Kilomètres', 'Coût', '€/km'].map((x) => h('div mut fs-12 tr', x))),
        haut.map((v) => [hr(), rangee(v.nom, v, v.km, v.coutCentimes, v.coutKmCentimes, moyen && v.coutKmCentimes > moyen * 1.5)]), reste.length ? [hr(), rangee(`${reste.length} autres`, null, autres.km, autres.c, autres.km ? autres.c / autres.km : null)] : null) : vide(annee ? 'Aucune dépense cette année' : 'Aucune dépense ce mois-ci')],
      pied: 'Montants TTC des factures validées et des dépenses saisies.',
      boutons: [h('button b', { onClick: (e) => occuper(e.currentTarget, async () => {
        try { await telechargerApi(exportCoutsUrl({ periode: annee ? 'annee' : 'mois', annee: d.annee, mois: annee ? null : d.mois, contenu: 'depenses', format: 'csv', justificatifs: false }), 'export-couts.csv'); } catch (err) { toast('erreur', err?.message || 'Export impossible.'); }
      }) }, 'Exporter'), bouton('Ouvrir Coûts', 'couts', {}, true)] };
  },

  rendez_vous(d, { bouton, aller }) {
    const jour = (v) => { const x = dateDe(v); return h('div w-58 h-60 r-16 bg-fff sh-v25 tc ovh fn', h('div bg-D8152A c-fff fs-11 fw-700 p-2-0', JOURS_COURTS[x.getDay()].toUpperCase()), h('div grand fs-25 mt-4', String(x.getDate()))); };
    const dans = (n) => (n < 0 ? ['red', `Passé de ${pluriel(-n, 'jour')}`] : ['blu', n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : `Dans ${pluriel(n, 'jour')}`]);
    return { largeur: 'w-800', titre: `Rendez-vous pris · ${d.total}`,
      corps: [d.items.length ? h('div fx col gap-10 mw0', d.items.map((r) => { const [ton, texte] = dans(r.joursRestants); return carte('p-14-16 fx ac gap-15', jour(r.rdvLe),
        h('div f1 mw0', h('b fw-650 db fs-15', [r.titre, r.cible].filter(Boolean).join(' · ')), h('div mut fs-13_5', [`À ${heure(r.rdvLe)}`, r.lieu, r.conducteur && r.conducteur !== r.cible ? r.conducteur : null, r.prevenir && r.conducteur ? 'conducteur prévenu' : null].filter(Boolean).join(' · ')), h(`span ${ton} fw-600 fs-13`, texte)),
        h('button soft', { onClick: () => aller('echeances', { id: r.id, action: 'rdv' }) }, 'Modifier'), h('button soft', { onClick: () => aller('echeances', { id: r.id, action: 'fait' }) }, 'Marquer fait')); })) : vide('Aucun rendez-vous pris'),
      h('div mut', 'Le conducteur concerné est prévenu par e-mail et dans son application, et reçoit un rappel la veille du rendez-vous.')],
      pied: 'Rendez-vous enregistrés sur les échéances.', boutons: [bouton('Ouvrir Échéances', 'echeances', {}, true)] };
  },

  kilometres(d, { bouton, mobile, fermer }) {
    const tous = d.vehicules.filter((v) => v.km > 0).sort((a, b) => b.km - a.km);
    const [haut, reste] = premiers(tous, mobile ? 4 : 3);
    const conso = (n) => (n ? `${virgule(n, 1)} L` : '—');
    const kmR = reste.reduce((t, v) => t + v.km, 0);
    const avecC = reste.filter((v) => v.consoL100);
    const consoR = avecC.length ? avecC.reduce((t, v) => t + v.consoL100 * v.km, 0) / avecC.reduce((t, v) => t + v.km, 0) : null;
    const evol = kpi(mobile ? `Sur ${moisDe(d.moisPrecedent)}` : `Par rapport à ${moisDe(d.moisPrecedent)}`, variation(d.variationPct), { ton: d.variationPct > 0 ? 'grn' : d.variationPct < 0 ? 'amb' : '' });
    const semaines = barres(d.semaines, (s) => s.km, (s) => s.label, mobile ? 'gap-10' : 'gap-16', 'bg-barre-bleue');
    const r = d.relevesAVerifier[0];
    const alerte = r ? h('div nb k-a fn', h('span c-8F5200 fx fn', ico('attention', 20, 2)), h('span f1 mw0', h('b fw-650 db', pluriel(d.relevesAVerifier.length, 'relevé à vérifier', 'relevés à vérifier')), `${r.vehicule} : ${km(r.valeur)}${r.ecart === null ? '' : r.ecart < 0 ? `, soit ${km(-r.ecart)} de moins que le relevé précédent` : `, soit ${km(r.ecart)} de plus que le relevé précédent`}.`),
      h('button soft', { onClick: async () => { const x = (await donnees.activite()).aTraiter.releves.find((y) => y.id === r.id); if (x) { fermer(); (await import('./activite.js')).verifierReleve(x); } } }, 'Vérifier')) : null;
    if (mobile) {
      return { titre: `Kilomètres · ${moisDe(d.mois)}`, haut: 'haute-780',
        corps: [h('div gd gc-m2 gap-10 fn', kpi('Parcourus', km(d.totalKm), { noir: true }), evol), carte('p-14-16-12 fn', semaines), alerte,
          haut.length ? h('div bg-fff r-18 sh-carte p-2-16 fn', haut.map((v, i) => [i ? hr() : null, h('div fx ac gap-10 mnh-54', h('span f1 mw0', v.nom, h('span mut db fs-13', [v.conducteur, v.consoL100 ? conso(v.consoL100) : null].filter(Boolean).join(' · '))), h('b fw-600 nw tr', km(v.km)))])) : vide('Pas encore de relevé')],
        principal: bouton('Ouvrir Véhicules', 'vehicules', {}, true) };
    }
    const rangee = (nom, qui, k, c) => h('div gd gc-1_2fr-1fr-1fr-0_8fr gap-14 ac mnh-42', h('b fw-650 fs-13_5', nom), h('div mut', qui), h('span fw-600 tr', km(k)), h('span fw-600 tr', conso(c)));
    return { largeur: 'w-860', titre: `Kilomètres · ${moisDe(d.mois)}`,
      corps: [h('div gd gc-m3 gap-12', kpi('Parcourus', km(d.totalKm), { noir: true }), evol, kpi('Consommation moyenne', d.consoMoyenneL100 ? `${virgule(d.consoMoyenneL100, 1)} L/100` : '—')),
        carte('p-13-16-12', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', 'Par semaine')), semaines), alerte,
        haut.length ? lignes('p-2-18', [...haut.map((v) => rangee(v.nom, v.conducteur, v.km, v.consoL100)), reste.length ? rangee(`${reste.length} autres`, '', kmR, consoR) : null].filter(Boolean)) : vide('Pas encore de relevé')],
      pied: 'D’après les relevés et les pleins saisis par les conducteurs.', boutons: [bouton('Ouvrir Véhicules', 'vehicules', {}, true)] };
  },

  factures(d, { bouton, aller }) {
    const prete = (f) => Boolean(f.montantCentimes && f.dateFacture && f.categorie && (f.vehiculeId || f.categorie === 'assurance'));
    const valider = (f) => validerFacture({ id: f.id, categorie: f.categorie, vehicule_id: f.vehiculeId, flotte: !f.vehiculeId && f.categorie === 'assurance', date: f.dateFacture, montant_centimes: f.montantCentimes, fournisseur: f.fournisseur });
    const pretes = d.items.filter(prete);
    const rows = d.items.map((f) => ligne('mnh-78', app('sm a-fac w-40 h-40 r-13', 'app-factures'), enseigne(f.fournisseur),
      [...[[CATEGORIES_D[f.categorie]?.[0], f.vehicule, f.dateFacture ? dateCourte(f.dateFacture) : null].filter(Boolean).join(' · ')].filter(Boolean).flatMap((x) => [x, h('br')]), `${[f.creePar, ilYaLong(f.creeLe)].filter(Boolean).join(' · ')} · `, f.statut === 'illisible' ? h('b red fw-650', 'Illisible') : h('b grn fw-650', 'Lue automatiquement')],
      [h('span grand fs-19 mr-6', f.montantCentimes !== null ? euros(f.montantCentimes) : '—'), h('button soft', { onClick: () => aller('couts', { vue: 'factures', factureId: f.id }) }, 'Corriger'),
        prete(f) ? h('button go', { onClick: (e) => agir(e.currentTarget, () => valider(f), ['couts', 'activite'], ['reussite', 'Facture validée', `${enseigne(f.fournisseur)}, ${euros(f.montantCentimes)}`]) }, 'Valider') : null]));
    return { largeur: 'w-800', titre: `Factures à vérifier · ${d.total}`,
      corps: [rows.length ? lignes('p-2-16', rows) : vide('Rien à vérifier'), h('div mut', 'Une facture validée compte tout de suite dans le coût réel du véhicule. La photo reste jointe comme pièce justificative.')],
      pied: 'Lues automatiquement, à vérifier avant de compter.',
      boutons: [pretes.length > 1 ? h('button b', { onClick: (e) => agir(e.currentTarget, async () => { for (const f of pretes) await valider(f); }, ['couts', 'activite'], ['reussite', pluriel(pretes.length, 'facture validée', 'factures validées')]) }, 'Tout valider') : null, bouton('Ouvrir les factures', 'couts', { vue: 'factures' }, true)] };
  },

  activite(d, { bouton, filtre, changerFiltre }) {
    const TYPES = { kilometrage: ['kilometrage'], pleins: ['plein'], factures: ['facture'], anomalies: ['anomalie', 'anomalie_reglee'] };
    const items = d.items.filter((i) => filtre === 'tout' || TYPES[filtre].includes(i.type));
    const texte = (i) => {
      const qui = i.conducteur || 'Conducteur';
      const v = i.vehicule || i.modele;
      if (i.type === 'facture') return [`${qui} a envoyé une facture`, [enseigne(i.fournisseur), i.montantCentimes !== null ? euros(i.montantCentimes) : null, v]];
      if (i.type === 'anomalie') return [`${qui} a signalé une anomalie`, [v, minuscule(sansPoint(i.description)), i.nbPhotos ? pluriel(i.nbPhotos, 'photo') : null, GRAVITES[i.gravite] ? `« ${GRAVITES[i.gravite][0]} »` : null]];
      if (i.type === 'anomalie_reglee') return ['Anomalie réglée', [v, minuscule(sansPoint(i.description))]];
      if (i.type === 'plein') return [`${qui} a ajouté un plein`, [v, i.litres ? `${virgule(i.litres, Number.isInteger(Number(i.litres)) ? 0 : 2)} L` : null, euros(i.montantCentimes)]];
      return [`${qui} a saisi son kilométrage`, [v, km(i.km)]];
    };
    const jours = new Map();
    items.forEach((i) => { const j = String(i.date).slice(0, 10); if (!jours.has(j)) jours.set(j, []); jours.get(j).push(i); });
    const nomJour = (j) => { const e = joursEntre(dateDe(j), new Date()); return e === 0 ? 'Aujourd’hui' : e === 1 ? 'Hier' : majuscule(dateCourte(j, { jour: true })); };
    return { largeur: 'w-800', titre: 'Activité des conducteurs',
      droite: segment([['tout', 'Tout'], ['kilometrage', 'Kilométrage'], ['pleins', 'Pleins'], ['factures', 'Factures'], ['anomalies', 'Anomalies']], filtre, changerFiltre, { label: 'Filtrer l’activité' }),
      corps: items.length ? [...jours].map(([j, l]) => [titre2(nomJour(j)), lignes('p-2-16', l.map((i) => { const [t, s] = texte(i); return ligne('mnh-58', i.type === 'anomalie_reglee' ? app('sm a-reg w-36 h-36 r-12', 'ico-valide') : avatar(i.personne || { prenom: i.conducteur }, 'w-36 h-36 fs-13'), t, s.filter(Boolean).join(' · '), h('span mut', heure(i.date))); }))]).flat() : vide('Les saisies de vos conducteurs arriveront ici'),
      pied: 'Saisies envoyées depuis l’application conducteur.', boutons: [bouton('Ouvrir l’activité', 'accueil', { vue: 'activite' }, true)] };
  },

  anomalies(d, { bouton, mobile, fermer, ouvrirAnomalie }) {
    const prendre = (a) => (e) => agir(e.currentTarget, () => prendreEnChargeAnomalie(a.id), ['activite'], ['info', `${a.conducteur || 'Le conducteur'} est prévenu`, 'dans son application']);
    const regler = async (a) => { const x = (await donnees.activite()).aTraiter.anomalies.find((y) => y.id === a.id); const { ouvrirReglement } = await import('./activite.js'); if (x) { fermer(); ouvrirReglement(x); } else ouvrirAnomalie(a.id); };
    const jour = (v) => { const e = joursEntre(dateDe(v), new Date()); return e === 0 ? `aujourd’hui ${heure(v)}` : e === 1 ? 'hier' : dateCourte(v); };
    const g = (a) => GRAVITES[a.gravite] || GRAVITES.oui;
    if (mobile) {
      const nouvelles = d.items.filter((a) => a.statut !== 'prise_en_charge');
      return { titre: `Anomalies · ${d.ouvertes}`, haut: 'haute-514',
        corps: [d.items.length ? h('div bg-fff r-18 sh-carte p-4-16 fn', d.items.map((a, i) => [i ? hr() : null, h('button fx ac gap-12 mnh-64 w100 tl', { onClick: () => ouvrirAnomalie(a.id) }, app('sm a-sin w-38 h-38 r-12', 'app-sinistres'),
          h('span f1 mw0', h('b fw-650 db nw ovh ell', `${a.vehicule.split(' ').slice(1).join(' ') || a.vehicule} · ${minuscule(sansPoint(a.description))}`), h('span mut fs-13 fx ac gap-7 nw mt-2', a.statut === 'prise_en_charge' ? `${a.conducteur} · ${jour(a.creeLe)}` : `${a.conducteur} · « ${g(a)[0]} »`)),
          h(`b ${a.statut === 'prise_en_charge' ? 'blu' : ''} fw-650 fs-13 nw`, a.statut === 'prise_en_charge' ? 'Prise en charge' : 'Envoyée'))])) : vide('Aucune anomalie ouverte'),
        h('div mut p-0-4 fs-13_5', 'Le conducteur suit l’avancement dans son application.')],
        principal: nouvelles.length ? h('button', { onClick: nouvelles.length === 1 ? prendre(nouvelles[0]) : () => ouvrirAnomalie(nouvelles[0].id) }, 'Prendre en charge') : null,
        second: bouton('Ouvrir l’activité', 'accueil', { vue: 'activite' }) };
    }
    return { largeur: 'w-800', titre: `Anomalies ouvertes · ${d.ouvertes}`,
      corps: [d.items.length ? lignes('p-2-16', d.items.map((a) => ligne('mnh-74', app('sm a-sin w-40 h-40 r-13', 'app-sinistres'), h('button tl', { onClick: () => ouvrirAnomalie(a.id) }, `${a.vehicule} · ${minuscule(sansPoint(a.description))}`), [`${a.conducteur} · ${jour(a.creeLe)} · `, h(`b ${g(a)[1]} fw-650`, g(a)[0])],
        a.statut === 'prise_en_charge' ? [h('span pil k-b', 'Prise en charge'), h('button soft', { onClick: () => regler(a) }, 'Marquer réglée')] : [h('span pil k-n', 'Envoyée'), h('button go', { onClick: prendre(a) }, 'Prendre en charge')]))) : vide('Aucune anomalie ouverte'),
      h('div mut', 'Le conducteur suit l’avancement dans son application : Envoyée, Prise en charge, Réglée. Une réparation peut être ajoutée au coût en marquant l’anomalie réglée.')],
      pied: `Réglées ce mois : ${d.regleesCeMois}`, boutons: [bouton('Ouvrir l’activité', 'accueil', { vue: 'activite' }, true)] };
  },

  async amendes_sinistres(d, { bouton, aller, mobile }) {
    const liste = (await donnees.amendes()).amendes || [];
    const amendes = d.amendes.map((a) => ({ ...a, ...(liste.find((x) => x.id === a.id) || {}), vehicule: a.vehicule }));
    const icone = (a) => (/stationnement/i.test(a.infraction) ? ['a-veh', 'ico-stationnement'] : ['a-ech', 'ico-kilometrage']);
    const nom = (c) => (c ? `${c.prenom} ${String(c.nom || '').charAt(0)}.`.trim() : null);
    const propose = (a) => nom(a.conducteurPropose) || (typeof a.conducteur === 'string' ? a.conducteur : nom(a.conducteur));
    const court = (t) => sansPoint(t).replace(/ (inférieur|supérieur|dangereux|gênant|très gênant).*$/i, '');
    const limite = (a) => (a.dateLimiteDesignation ? `Avant le ${dateCourte(a.dateLimiteDesignation, { annee: false })}` : null);
    const ouvrirA = (a, action) => aller('sinistres', { amendeId: a.id, action });
    const ETATS = { declare: 'Déclaré', chez_assureur: 'Chez l’assureur' };
    if (mobile) {
      return { titre: 'Amendes et sinistres', haut: 'haute-514',
        corps: [amendes.length || d.sinistres.length ? h('div bg-fff r-18 sh-carte p-4-16 fn', [...amendes.map((a) => h('button fx ac gap-12 mnh-64 w100 tl', { onClick: () => ouvrirA(a) }, app(`sm ${icone(a)[0]} w-38 h-38 r-12`, icone(a)[1]), h('span f1 mw0', h('b fw-650 db nw ovh ell', `${court(a.infraction)} · ${a.vehicule}`), h('span amb fs-13 db nw mt-2', limite(a))), h('b fw-650 fs-13 nw', euros(a.montantCentimes, a.montantCentimes % 100 !== 0)))),
          ...d.sinistres.map((s) => h('button fx ac gap-12 mnh-64 w100 tl', { onClick: () => aller('sinistres', { sinistreId: s.id }) }, app('sm a-sin w-38 h-38 r-12', 'app-sinistres'), h('span f1 mw0', h('b fw-650 db nw ovh ell', `${s.titre} · ${s.vehicule}`), h('span mut fs-13 db nw mt-2', [dateCourte(s.dateSinistre), s.conducteur].filter(Boolean).join(' · '))), h('b blu fw-650 fs-13 nw', `Étape ${s.etapesFaites} sur ${s.etapesTotal}`)))].map((x, i) => [i ? hr() : null, x])) : vide('Rien à désigner')],
        principal: bouton('Ouvrir Sinistres et amendes', 'sinistres', {}, true) };
    }
    return { largeur: 'w-860', titre: 'Amendes et sinistres',
      corps: [titre2(`Amendes à désigner · ${amendes.length}`), amendes.length ? lignes('p-2-16', amendes.map((a) => h('div p-13-0 fx ac gap-13', app(`sm ${icone(a)[0]} w-42 h-42 r-13`, icone(a)[1]),
        h('div f1 mw0', h('b fw-650 db fs-14_5 nw ovh ell', `${court(a.infraction)} · ${a.vehicule}`), h('div mut', [a.dateInfraction ? `${dateCourte(a.dateInfraction)} à ${heure(a.dateInfraction)}` : null, propose(a) ? `conducteur : ${propose(a)} d’après l’affectation` : 'conducteur à choisir'].filter(Boolean).join(' · ')), limite(a) ? h('span amb fw-600 fs-12_5', limite(a)) : null),
        h('span grand fs-20 mr-6', euros(a.montantCentimes, a.montantCentimes % 100 !== 0)), h('button go', { onClick: () => ouvrirA(a, 'designer') }, propose(a) ? `Désigner ${propose(a)}` : 'Choisir le conducteur')))) : vide('Rien à désigner'),
      titre2(`Sinistres en cours · ${d.sinistres.length}`), d.sinistres.length ? lignes('p-2-16', d.sinistres.map((s) => ligne('mnh-68', app('sm a-sin w-42 h-42 r-13', 'app-sinistres'), `${s.titre} · ${s.vehicule}`, [dateCourte(s.dateSinistre), s.conducteur].filter(Boolean).join(' · '),
        [h('span pil k-b', `${ETATS[s.statut] || 'En cours'} · étape ${s.etapesFaites} sur ${s.etapesTotal}`), h('button soft', { onClick: () => aller('sinistres', { sinistreId: s.id }) }, 'Ouvrir')]))) : vide('Aucun sinistre'),
      h('div mut', 'La désignation se fait sur antai.gouv.fr : Prime Fleet prépare les informations à recopier et garde la trace une fois la désignation faite.')],
      pied: '45 jours pour désigner à partir de l’avis.', boutons: [bouton('Ouvrir Sinistres et amendes', 'sinistres', {}, true)] };
  },

  saisies(d, { mobile }) {
    const relancer = (c) => (c.relanceAujourdhui ? h('span mut', 'Relancé') : h('button soft', { onClick: (e) => agir(e.currentTarget, () => relancerSaisies({ conducteurId: c.conducteurId }), ['activite'], ['info', `${c.nom} est prévenu`, 'par e-mail']) }, 'Relancer'));
    const dernier = (c) => { const x = dateDe(c.dernierReleve); return x ? `Dernier relevé ${JOURS[x.getDay()]} ${dateCourte(x)} à ${heure(x)}${c.kilometrage ? ` · ${km(c.kilometrage)}` : ''}` : 'Aucun relevé enregistré'; };
    const reste = d.items.filter((c) => !c.relanceAujourdhui);
    const tous = h('button b k', { onClick: (e) => agir(e.currentTarget, () => relancerSaisies({ tous: true }), ['activite'], ['info', `${pluriel(reste.length, 'conducteur prévenu', 'conducteurs prévenus')}`, 'par e-mail']) }, reste.length > 1 ? `Relancer les ${reste.length}` : 'Relancer');
    const rappel = `Un rappel automatique part par e-mail après ${pluriel(d.seuilJours, 'jour')} sans relevé (Réglages, Application conducteur). « Relancer » en envoie un tout de suite.`;
    if (mobile) {
      return { titre: `Kilométrage non saisi · ${d.total}`, haut: 'haute-514', corps: [d.items.length ? h('div bg-fff r-18 sh-carte p-4-16 fn', d.items.map((c, i) => [i ? hr() : null, h('div fx ac gap-12 mnh-64', avatar({ id: c.conducteurId, initiales: c.initiales }, 'w-38 h-38 fs-13'), h('span f1 mw0', h('b fw-650 db nw ovh ell', c.nom), h('span mut fs-13 db nw ovh ell mt-2', `${c.vehicule} · depuis ${pluriel(c.joursSansReleve, 'jour')}`)), relancer(c))])) : vide('Tout le monde est à jour'), h('div mut p-0-4 fs-13_5', rappel)], principal: reste.length ? tous : null };
    }
    const auto = () => { const v = d.dernierRappelAuto; const e = joursEntre(dateDe(v), new Date()); return `Le dernier rappel automatique est parti ${e === 0 ? (dateDe(v).getHours() < 12 ? 'ce matin' : 'aujourd’hui') : e === 1 ? 'hier' : `le ${dateCourte(v)}`} à ${heure(v)}.`; };
    return { largeur: 'w-740', titre: `Kilométrage non saisi · ${d.total}`,
      corps: [d.items.length ? lignes('p-2-16', d.items.map((c) => ligne('mnh-70', avatar({ id: c.conducteurId, initiales: c.initiales }, 'w-40 h-40 fs-14'), `${c.nom} · ${c.vehicule}`, dernier(c), [h(`span ${c.joursSansReleve >= 5 ? 'red' : 'amb'}`, `Depuis ${pluriel(c.joursSansReleve, 'jour')}`), relancer(c)]))) : vide('Tout le monde est à jour'), h('div mut', rappel)],
      pied: d.dernierRappelAuto ? auto() : 'Aucun rappel automatique encore envoyé', boutons: [reste.length ? tous : null] };
  },

  async abonnement(d, { bouton }) {
    const a = d.abonnement;
    const moyen = a.statut === 'essai' ? null : (await getAbonnement().catch(() => null))?.moyenPaiement;
    const essai = a.statut === 'essai';
    const jauge = h('span db h-7 r-4 bg-16171A');
    jauge.style.setProperty('width', `${Math.min(100, a.pourcent || 0)}%`);
    const suivant = { 5: 15, 15: 30 }[a.maxVehicules];
    const fin = essai ? a.essaiJusquau : a.periodePayeeFin;
    return { largeur: 'w-740', titre: 'Abonnement',
      corps: [h('div gd gc-m3 gap-12', kpi('Forfait', essai ? 'Essai gratuit' : pluriel(a.maxVehicules, 'véhicule')), kpi('Utilisés', a.maxVehicules ? `${a.vehiculesActifs} sur ${a.maxVehicules}` : nombre(a.vehiculesActifs)), kpi(essai ? 'Fin d’essai' : 'Prochain prélèvement', fin ? dateCourte(fin, { annee: false }) : '—')),
        carte('p-14-16', h('div h-7 r-4 bg-DDE3EC', { role: 'progressbar', 'aria-label': 'Véhicules utilisés', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(a.pourcent || 0) }, jauge), h('div mut mt-10', suivant ? `Au ${a.maxVehicules + 1}e véhicule, Prime Fleet propose le forfait jusqu’à ${suivant} véhicules, au prorata.` : 'Au-delà, un devis est préparé pour votre flotte.')),
        carte('p-13-16-5', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', 'Dernières factures')), d.factures.length ? d.factures.slice(0, 2).map((f, i) => [i ? hr() : null, h('div fx ac gap-12 mnh-52', h('span f1 mw0', h('b db fw-600 fs-13_5', `Facture ${f.numero}`), h('span mut fs-12', dateCourte(f.date, { annee: true }))), h('span fw-600 nw fx ac gap-10', h('span', euros(f.montantCentimes)), f.pdfUrl ? h('a lk', { href: f.pdfUrl, target: '_blank', rel: 'noopener noreferrer' }, 'PDF') : null))]) : h('p mut mb-10', 'Aucune facture émise pour le moment.'))],
      pied: essai ? 'Sans engagement pendant l’essai' : moyen ? texteMoyen(moyen) : 'Facturation gérée par Stripe', boutons: [bouton('Changer de forfait', 'reglages', { section: 'abonnement' }), bouton('Ouvrir Réglages', 'reglages', { section: 'abonnement' }, true)] };
  },
};
const ilYaLong = (v) => { const e = joursEntre(dateDe(v), new Date()); const t = ilYa(v); return e === 0 && /min|h$/.test(t) ? `il y a ${t}` : t; };
const TITRES = { flotte: 'Flotte', conducteurs: 'Conducteurs', cout: 'Coût réel', rendez_vous: 'Rendez-vous pris', kilometres: 'Kilomètres', factures: 'Factures à vérifier', activite: 'Activité des conducteurs', anomalies: 'Anomalies', amendes_sinistres: 'Amendes et sinistres', saisies: 'Kilométrage non saisi', abonnement: 'Abonnement' };

/** Actions refusées par le serveur en lecture seule. */
const ECRITURES = /^(Valider|Tout valider|Corriger|Relancer|Prendre en charge|Marquer|Modifier|Désigner|Choisir le conducteur|Affecter|Ajouter|Vérifier)/;

/** Ouvre le détail d'un widget, en feuille. */
export function ouvrirDetail(cle, { aller, pousser = null }) {
  const mobile = isMobileViewport();
  // Le widget visible, même redessiné entre-temps : le détail en naît et y retourne.
  const widget = () => Array.from(document.querySelectorAll(`[data-widget="${cle}"]`)).find(visible) ?? null;
  const fin = new AbortController();
  let periode = 'mois';
  let filtre = 'tout';
  let data = null;
  const vers = (id, o) => {
    // Application déjà ouverte : le détail rentre dans son widget. Sinon il devient la fenêtre.
    if (aller.ouverte?.(id)) { voile.fermer(); aller(id, o); return; }
    n.style.display = 'flex';
    n.style.flexDirection = 'column';
    widget()?.focus({ preventScroll: true });
    aller(id, { ...o, depuis: n, retour: widget, reglage: REGLAGES.widgetEnFenetre });
    voile.fermer({ immediat: true });
  };
  const outils = {
    mobile, aller: vers, fermer: () => voile.fermer(),
    bouton: (texte, id, o, noir = false) => h(`button b ${noir ? 'k' : ''}`, { onClick: () => vers(id, o) }, texte),
    ouvrirAnomalie: async (id) => { await voile.fermer(); noterDepart(widget()); (await import('./activite.js')).ouvrirAnomalie(id, { aller, pousser }); },
    changerPeriode: (v) => { periode = v; charger(); }, changerFiltre: (v) => { filtre = v; peindre(); },
  };
  const n = h(mobile ? 'section feuille r-34-34-0-0 bg-F3F5F9 p-12-18-26 fx col gap-14 fs-15 sh-v16' : 'section feuille');
  const fermerB = (classes, taille, trait) => h(`button ${classes}`, { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', taille, trait));

  function poser({ titre, droite = null, corps, pied = null, boutons = [], largeur, haut, principal = null, second = null }) {
    const y = n.querySelector('.pf-corps')?.scrollTop || 0;
    if (mobile) {
      n.classList.toggle('pf-haute-780', haut === 'haute-780');
      n.classList.toggle('pf-haute-514', haut !== 'haute-780');
      if (principal) principal.className = `pf-go ${GROS.split(' ').map((c) => `pf-${c}`).join(' ')}`;
      if (second) second.className = 'pf-lk pf-fs-15 pf-h-40 pf-w100 pf-mt-8 pf-fn';
      remplir(n, h('i w-40 h-5 r-3 bg-C2C7D1 sfc fn', { 'aria-hidden': 'true' }), h('div fx ac gap-12 p-0-2 fn', h('div f1 mw0', h('h1 fs-25 fw-700 ls-n0_03em lh-1_15', titre)), fermerB('w-44 h-44 r-22 bg-E3E7EE fx ac jc fn', 17, 2.6)), h('div f1 mh0 fx col gap-13 corps', corps), principal, second);
    } else {
      ['pf-w-740', 'pf-w-800', 'pf-w-860', 'pf-w-940', 'pf-w-960'].forEach((c) => n.classList.toggle(c, c === `pf-${largeur}`));
      remplir(n, h('div p-24-28-0 fx as gap-16 fn', h('div f1 mw0', h('h1 fs-23 fw-700 ls-n0_028em', titre)), h('div fx ac gap-10 mw0', droite, fermerB('soft w-34 h-34 r-17 p-0 fx ac jc', 17, 2.4))), h('div p-18-28-22 fx col gap-16 corps', corps),
        pied || boutons.length ? h('div bdt-1-solid-n08 p-15-28-18 fx ac gap-10 fn', h('div mut f1 fs-12_5', pied), boutons) : null);
    }
    n.querySelector('.pf-corps').scrollTop = y;
    n.setAttribute('aria-label', titre);
  }
  // Feuille ouverte et immobile : sa hauteur suit le nouveau contenu sur un ressort.
  const afficher = (vue) => { if (voile && !voile.bouge) changerHauteur(n, () => poser(vue), { bas: mobile }); else poser(vue); };
  const LARGEURS = { flotte: 'w-940', conducteurs: 'w-940', cout: 'w-960', kilometres: 'w-860', amendes_sinistres: 'w-860', saisies: 'w-740', abonnement: 'w-740' };
  const attente = (contenu) => afficher({ titre: TITRES[cle], largeur: LARGEURS[cle] || 'w-800', haut: ['cout', 'kilometres'].includes(cle) ? 'haute-780' : '', corps: contenu });
  async function peindre() {
    const avant = document.activeElement;
    const libelle = n.contains(avant) ? avant.textContent : null;
    const vue = await DETAILS[cle](data, { ...outils, periode, filtre });
    if (fin.signal.aborted) return;
    afficher(vue);
    if (data.lectureSeule) n.querySelectorAll('button').forEach((b) => { if (ECRITURES.test(b.textContent)) b.disabled = true; });
    if (libelle !== null) ([...n.querySelectorAll('button')].find((b) => b.textContent === libelle && libelle) || n).focus({ preventScroll: true });
  }
  async function charger() {
    try {
      const d = await avecSquelette(getAccueilDetail(cle, periode), () => { if (!data) attente(h('div fx col gap-10', { 'aria-busy': 'true' }, Array.from({ length: 5 }, () => ligneOs()))); });
      if (fin.signal.aborted) return;
      data = d;
      await peindre();
    } catch {
      if (!fin.signal.aborted && !data) attente(erreurChargement(minuscule(TITRES[cle]), charger, ''));
    }
  }
  let voile = null;
  attente(null);
  voile = ouvrirVoile(n, { label: TITRES[cle], onFermer: () => fin.abort(), focus: false, depuis: widget, sorte: 'detail' });
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'sinistres', 'activite', 'abonnement'], charger, fin.signal);
}
