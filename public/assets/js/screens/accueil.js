// Accueil du gestionnaire : fenêtre du bureau (001, 230, 231, 232, 237) et page du téléphone (006, 238, 239, 240).
import { boundsAccueil, menuAjouter } from '../bureau.js';
import { donnees, suivre } from '../donnees.js';
import { cibleEcheance, delaiEcheance, detailEcheance, estATraiter, iconeEcheance, paliersRappel, rangEcheance, titreEcheance, tonEcheance } from '../echeances-textes.js';
import { titrePage } from '../poche.js';
import { app, avatar, avecSquelette, dateLongue, dessinVehicule, erreurChargement, feux, h, hr, ico, ligneOs, majuscule, nomCourt, nombre, os, plaque, pluriel, remplir, segment } from '../ui.js';
import { ouvrirDetailWidget } from './accueil-v2-details.js';
import { coutLigne, duoPoche, suitePoche } from './accueil-widgets.js';
import { pageActivite, vueActivite } from './activite.js';
import { pageNotifications } from './notifications.js';

const boundsBienvenue = (l, ht) => {
  const width = Math.min(780, l - 48);
  const height = Math.min(600, ht - 156);
  return { left: Math.round((l - width) / 2), top: Math.max(44, Math.round((ht - height - 116) / 2)), width, height };
};

/** Lit tout ce que montre l'accueil et choisit l'état : vide, etapes ou suivi. */
async function lire(frais = false) {
  const [vehicules, equipe, ech, accueil, activite, rappels] = await Promise.all([
    donnees.vehicules(frais), donnees.equipe(frais), donnees.echeances(frais), donnees.accueil(frais), donnees.activite(frais), donnees.rappels(frais).catch(() => null),
  ]);
  const conducteurs = equipe.filter((u) => u.role === 'conducteur' && u.actif !== false);
  const echeances = ech.echeances || [];
  const ouvertes = echeances.filter((e) => e.statut !== 'fait');
  const parId = new Map(vehicules.map((v) => [v.id, v]));
  const suite = ouvertes.filter((e) => e.statut === 'rdv_pris' || e.urgence === 'retard' || e.urgence === 'bientot' || estATraiter(e)).sort((a, b) => rangEcheance(a) - rangEcheance(b));
  const hero = suite.find(estATraiter) || null;
  const plusAncien = (l) => [...l].sort((a, b) => String(a.creeLe || '').localeCompare(String(b.creeLe || '')))[0];
  return {
    vehicules, conducteurs, ouvertes, parId, accueil, activite, hero,
    premierVehicule: plusAncien(vehicules), premierConducteur: plusAncien(conducteurs),
    aTraiter: ouvertes.filter(estATraiter).length,
    lignes: suite.filter((e) => e !== hero),
    compteurs: ech.compteurs || {},
    paliers: rappels?.reglages?.actif === false ? null : paliersRappel(rappels?.reglages?.paliers ?? [30, 15, 3]),
    abo: accueil.widgets.abonnement, lectureSeule: Boolean(accueil.lectureSeule),
    etat: !vehicules.length || !conducteurs.length ? 'vide' : !echeances.length && !activite.aDeLActivite ? 'etapes' : 'suivi',
  };
}

const titreSemaine = (n) => (n ? `${nombre(n)} ${n > 1 ? 'échéances' : 'échéance'} à traiter cette semaine` : 'Aucune échéance à traiter cette semaine');
const suivis = (d) => `${pluriel(d.vehicules.length, 'véhicule')} et ${pluriel(d.conducteurs.length, 'conducteur')} suivi${d.vehicules.length + d.conducteurs.length > 1 ? 's' : ''}.`;
const typeDe = (c) => ({ controle_technique: 'Contrôle technique', assurance: 'Assurance', entretien: 'Entretien', pneus: 'Pneus', permis: 'Permis' }[c] || 'Échéance');

// ------------------------------------------------------------------ Ordinateur

export function renderAccueilDesktop(win, ctx) {
  let vue = ctx.options.vue || 'echeances';
  let data = null;

  const ouvrirEcheance = (e, action = null) => ctx.aller('echeances', { id: e.id, ...(action ? { action } : {}) });
  const compteur = (n, texte, ton = '') => h('div', h(`div grand ${n ? ton : ''} fs-26`, nombre(n)), h('div mut mt-5', texte));

  function entete(d) {
    const activite = d.activite.aDeLActivite;
    const suivi = activite || d.ouvertes.length > 0;
    const essai = d.abo?.statut === 'essai' && !d.lectureSeule;
    const ajouter = d.lectureSeule
      ? h('button go', { onClick: () => ctx.aller('reglages', { section: 'abonnement' }) }, 'Choisir un forfait')
      : h('button go', { 'aria-haspopup': 'menu', onClick: (e) => menuAjouter(e.currentTarget, ctx.aller) }, 'Ajouter');
    return h('div h-60 fn p-0-16-0-20 fx ac gap-10', feux(''), h('b fs-15 ml-10 mra', 'Aujourd’hui'),
      essai ? h('button pil k-b', { onClick: () => ctx.aller('reglages', { section: 'abonnement' }) }, `Essai · ${pluriel(d.abo.joursEssaiRestants ?? 0, 'jour')}`) : null,
      d.abo?.statut === 'impaye' ? h('button pil k-r', { onClick: () => ctx.aller('reglages', { section: 'abonnement' }) }, 'Paiement refusé') : null,
      suivi && activite ? segment([['echeances', 'Échéances'], ['activite', 'Activité']], vue, (v) => { vue = v; peindre(); }, { label: 'Vue de l’accueil' }) : null,
      suivi && vue === 'echeances' ? h('span cap', h('button ic', { 'aria-label': 'Exporter', onClick: () => ctx.aller('couts', { exporter: true }) }, ico('exporter', 17, 2))) : null,
      ajouter);
  }

  function vedette(d) {
    const e = d.hero;
    if (!e) return null;
    const v = e.vehicule ? { ...e.vehicule, ...(d.parId.get(e.vehicule.id) || {}) } : null;
    return h('div rel h-188 r-22 ovh bg-v1 p-18-20 fx col fn',
      v ? dessinVehicule(v, 'abs rt-12 bt-14 w-318') : null,
      h(`span ${tonEcheance(e)} fw-650 rel`, delaiEcheance(e)),
      h('h2 fs-21 fw-700 ls-n0_02em mt-2 rel', titreEcheance(e)),
      h('span mt-4 rel', [v ? cibleEcheance({ cibleType: 'vehicule', vehicule: v }) : null, e.conducteur ? nomCourt(e.conducteur) : null].filter(Boolean).join(' · ')),
      v ? h('span mt-9 rel', plaque(v, 25)) : null,
      h('button go mta sfs rel', { onClick: () => ouvrirEcheance(e, 'rdv') }, 'Prendre rendez-vous'));
  }

  function ligne(e, d) {
    const [couleur, icone] = iconeEcheance(e.type?.categorie);
    const assurance = e.type?.categorie === 'assurance';
    const [texte, action] = assurance ? ['Renouveler', 'fait'] : e.cibleType === 'conducteur' ? ['Prévenir', null] : ['Planifier', 'rdv'];
    return h('div fx ac gap-13 h-57 fn', app(`sm ${couleur}`, icone),
      h('div f1 mw0', h('b fs-14 fw-650 db nw ovh ell', `${titreEcheance(e)} · ${cibleEcheance(e)}`),
        h('div mut fx ac gap-7 mt-2 nw', assurance && e.vehicule ? plaque({ ...e.vehicule, ...(d.parId.get(e.vehicule.id) || {}) }, 17) : null, h('span ovh ell', detailEcheance(e)))),
      h(`b ${tonEcheance(e)} fw-650 nw`, delaiEcheance(e)),
      h('button soft w-96', { onClick: () => ouvrirEcheance(e, action) }, texte));
  }

  function vueEcheances(d) {
    const debut = !d.hero && !d.lignes.length;
    const fx = d.accueil.widgets.factures.aVerifier;
    const atelier = d.compteurs.enAtelier ?? 0;
    if (debut) return vueDebut(d, fx, atelier);
    const place = Math.max(4, 4 + Math.floor((window.innerHeight - 900) / 58)) + (d.hero ? 0 : 3);
    return h('div f1 mh0 p-10-28-0 fx col gap-16 defile',
      h('div fn', h('h1 fs-30 lh-1_12 fw-700 ls-n0_03em', titreSemaine(d.aTraiter)), h('p mut fs-14 mt-6', `${suivis(d)}${d.aTraiter ? ' Tout le reste est à jour.' : ''}`)),
      vedette(d),
      h('div gd gc-m4 gap-0 fn', compteur(d.compteurs.retard ?? 0, 'En retard', 'red'), compteur(d.compteurs.bientot ?? 0, 'Sous 30 jours', 'amb'),
        compteur(atelier, atelier > 1 ? 'Véhicules immobilisés' : 'Véhicule immobilisé'), compteur(fx, fx > 1 ? 'Factures à vérifier' : 'Facture à vérifier')),
      h('div fx col fn', d.lignes.slice(0, place).map((e, i) => [i ? hr('ml-51') : null, ligne(e, d)])));
  }

  /** Rien d'urgent : ce qui reste à compléter (232). */
  function vueDebut(d, fx, atelier) {
    const m = d.accueil.aCompleter || [];
    const petit = (n, texte) => h('div', h('div grand fs-27 fw-700', nombre(n)), h('div mut mt-3', texte));
    return h('div f1 p-10-28-0 fx col gap-14 mh0 defile',
      h('div', h('h1 fs-30 lh-1_12 fw-700 ls-n0_03em', titreSemaine(0)), h('div mut fs-14 mt-6', `${suivis(d)}${m.length ? ` Il reste ${pluriel(m.length, 'date')} à compléter.` : ' Tout est à jour.'}`)),
      h('div gd gc-m4 gap-10', petit(d.compteurs.retard ?? 0, 'En retard'), petit(d.compteurs.bientot ?? 0, 'Sous 30 jours'), petit(atelier, 'Véhicules en atelier'), petit(fx, 'Factures à vérifier')),
      m.length ? [h('h2 fs-13 fw-650 c-545B68 mb-n10', 'À compléter'),
        h('div', m.slice(0, 3).map((x, i) => {
          const [couleur, icone] = iconeEcheance(x.categorie);
          return [i ? hr() : null, h('div fx ac gap-12 mnh-62', app(`sm ${couleur} w-36 h-36 r-12`, icone),
            h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', `${typeDe(x.categorie)} · ${x.nom}`), h('span mut fs-12', x.cibleType === 'conducteur' ? 'Date de fin de validité non renseignée' : `${x.plaque} · aucune date enregistrée`)),
            h('button soft', { onClick: () => ctx.aller('echeances', { nouveau: true, preCible: { type: x.cibleType, id: x.cibleId } }) }, 'Ajouter'))];
        }))] : null,
      d.paliers ? h('div nb k-b fn', h('span c-0058D6 fx fn', ico('info', 20, 2)), h('span f1 mw0', h('b fw-650 db', 'Les rappels partent tout seuls'), `Dès qu’une date est enregistrée, Prime Fleet prévient par e-mail ${d.paliers}.`)) : null);
  }

  function bienvenue(d) {
    const etapes = d.etat === 'etapes';
    const v = d.premierVehicule;
    const c = d.premierConducteur;
    const carte = (classes, pastille, titre, sous, action) => h(`div ${classes || 'bg-fff'} sh-carte r-22 p-17-18 fx ac gap-15`, pastille, h('div f1', h('b fw-650 db fs-15_5', titre), h('div mut fs-13_5', sous)), action);
    const numero = (n, gris = false) => h(`span ck k w-36 h-36 fw-700 fs-15 ${gris ? 'bg-D5DAE3 c-4D5058' : ''}`, n);
    const fait = () => h('span ck on w-36 h-36 fw-700 fs-15', ico('coche', 19, 3));
    const ajouterV = (classe) => h(`button ${classe}`, { onClick: () => ctx.aller('vehicules', { nouveau: true }) }, 'Ajouter un véhicule');
    const ajouterC = (classe) => h(`button ${classe}`, { onClick: () => ctx.aller('conducteurs', { nouveau: true }) }, 'Ajouter un conducteur');
    return [feux(''),
      h('h1 fs-34 fw-700 ls-n0_035em mt-26', etapes ? 'Votre flotte prend forme' : `Bienvenue, ${ctx.user.prenom}`),
      h('p fs-15 c-3B3E45 m-8-0-24', etapes ? 'Il ne manque plus que les échéances pour que rien ne vous échappe.' : `L’espace de ${ctx.entreprise.nom} est prêt. Trois gestes et plus aucune échéance ne vous échappe.`),
      h('div fx col gap-13',
        v ? carte('', fait(), 'Premier véhicule ajouté', `${v.marque} ${v.modele} · ${v.plaque}`, h('button lk', { onClick: () => ctx.aller('vehicules') }, 'Voir les véhicules'))
          : carte('', numero('1'), 'Ajoutez votre premier véhicule', 'Plaque, modèle, kilométrage : une minute.', ajouterV('go')),
        c ? carte('', fait(), 'Premier conducteur ajouté', `${nomCourt(c)} · mot de passe temporaire remis`, h('button lk', { onClick: () => ctx.aller('conducteurs') }, 'Voir les conducteurs'))
          : carte('', numero('2'), 'Ajoutez vos conducteurs', 'Chacun reçoit un mot de passe temporaire pour se connecter.', ajouterC(v ? 'go' : 'soft')),
        carte(v ? '' : 'bg-F3F5F9', numero('3', !v), 'Renseignez les échéances', 'Contrôle technique, assurance, entretien : les rappels partent tout seuls.',
          v ? h(`button ${etapes ? 'go' : 'soft'}`, { onClick: () => ctx.aller('echeances', { nouveau: true }) }, 'Ajouter une échéance') : h('span pil k-n', 'Après le premier véhicule'))),
      h('div mta h-74 bdt-1-solid-n08 fx ac jb fn', h('span mut', `${pluriel(d.vehicules.length, 'véhicule')} · ${pluriel(d.conducteurs.length, 'conducteur')}`), etapes ? ajouterV('soft') : null)];
  }

  function peindre() {
    const d = data;
    if (d.etat !== 'suivi') {
      ctx.placerFenetre(boundsBienvenue);
      win.className = 'pf-win pf-bienvenue pf-fx pf-col is-focused';
      remplir(win, bienvenue(d));
      return;
    }
    ctx.placerFenetre(boundsAccueil);
    win.className = 'pf-win pf-fx pf-col is-focused';
    if (vue === 'activite' && !d.activite.aDeLActivite) vue = 'echeances';
    const debut = !d.hero && !d.lignes.length;
    remplir(win, entete(d), vue === 'activite' ? vueActivite(d.activite, ctx) : vueEcheances(d),
      vue === 'activite' ? null : debut
        ? h('div h-58 bdt-1-solid-n08 m-0-28 fx ac jb fn', h('span mut', d.paliers ? `Rappels envoyés par e-mail ${d.paliers}` : 'Les rappels par e-mail sont désactivés dans les réglages.'), h('button lk', { onClick: () => ctx.aller('echeances') }, 'Voir les échéances'))
        : h('div h-56 fn bdt-1-solid-n08 p-0-20-0-28 fx ac jb', h('span mut', d.paliers ? `Rappels par e-mail ${d.paliers}` : 'Les rappels par e-mail sont désactivés dans les réglages.'), h('button soft', { onClick: () => ctx.aller('echeances') }, `Voir ${d.ouvertes.length > 1 ? `les ${d.ouvertes.length} échéances` : 'l’échéance'}`)));
  }

  const squelette = () => {
    win.classList.add('pf-fx', 'pf-col');
    remplir(win, h('div h-60 fn p-0-16-0-20 fx ac gap-10', feux(''), h('b fs-15 ml-10 mra', 'Aujourd’hui')),
      h('div f1 p-10-28-0 fx col gap-16', { 'aria-busy': 'true' }, os('w-62pc h-12 r-6'), os('h-188 r-22'), Array.from({ length: 4 }, () => ligneOs())));
  };
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(lire(frais), () => { if (!data) squelette(); });
      if (ctx.signal.aborted) return;
      const haut = win.querySelector('.pf-defile')?.scrollTop || 0;
      data = d;
      peindre();
      if (haut) win.querySelector('.pf-defile')?.scrollTo(0, haut);
    } catch {
      if (ctx.signal.aborted || data) return;
      win.classList.add('pf-fx', 'pf-col');
      remplir(win, h('div h-60 fn p-0-16-0-20 fx ac gap-10', feux(''), h('b fs-15 ml-10 mra', 'Aujourd’hui')), erreurChargement('l’accueil', () => { squelette(); charger(true); }));
    }
  }
  win.classList.add('pf-fx', 'pf-col');
  remplir(win, h('div h-60 fn p-0-16-0-20 fx ac gap-10', feux(''), h('b fs-15 ml-10 mra', 'Aujourd’hui')));
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'sinistres', 'activite', 'rappels', 'abonnement'], () => charger(), ctx.signal);
  let hauteur = window.innerHeight;
  window.addEventListener('resize', () => { if (window.innerHeight !== hauteur && data && vue === 'echeances') { hauteur = window.innerHeight; peindre(); } }, { signal: ctx.signal });
  return { ouvrir: (o) => { if (o.vue && o.vue !== vue) { vue = o.vue; if (data) peindre(); } } };
}

// ------------------------------------------------------------------ Téléphone

/** Rond noir avec l'initiale du gestionnaire : ouvre les notifications (022). */
export const rondCompte = (ctx, classes = 'w-44 h-44 fs-15') => h('button fn rond', { 'aria-label': 'Notifications', onClick: () => ctx.pousser(pageNotifications) },
  avatar({ ...ctx.user, initiales: ctx.user.prenom.charAt(0).toUpperCase(), role: 'gestionnaire' }, classes));

export function renderAccueilMobile(page, ctx) {
  if (ctx.options.vue === 'activite') { pageActivite(page, ctx); return; }
  const jour = () => majuscule(dateLongue(new Date(), { annee: false }));
  const detail = (cle, bouton) => ouvrirDetailWidget(cle, bouton, { openApp: ctx.aller, navigate: ctx.aller });
  const gros = 'h-42 r-21 p-0-18 fs-15';

  function bienvenue(d) {
    const v = d.premierVehicule;
    const c = d.premierConducteur;
    const etapes = d.etat === 'etapes';
    const etape = (pastille, titre, sous, bouton) => h('div p-14-0 fx gap-13 as', pastille, h('div f1', h('b fw-650 db fs-16', titre), h('div mut fs-14', sous), bouton ? h('div mt-11', bouton) : null));
    const numero = (n, gris) => h(`span ck k w-30 h-30 fw-700 ${gris ? 'bg-D5DAE3 c-4D5058' : ''}`, n);
    const fait = () => h('span ck on w-30 h-30', ico('coche', 16, 3));
    return [titrePage('Bienvenue', `${jour()} · ${ctx.entreprise.nom}`, rondCompte(ctx, 'w-42 h-42 fs-15')),
      d.abo?.statut === 'essai' && !d.lectureSeule ? null : essai(d),
      h('div wd r-26 bg-w95 fn p-18', h('h2 fs-22 fw-700 ls-n0_03em lh-1_15 mb-5', etapes ? 'Votre flotte prend forme' : 'Trois gestes et vos échéances sont suivies'),
        h('p c-3B3E45 lh-1_45', v || c ? `${pluriel(d.vehicules.length, 'véhicule')} et ${pluriel(d.conducteurs.length, 'conducteur')}.${etapes ? ' Il ne manque plus que les échéances.' : ''}` : 'Rien n’est encore enregistré : commencez par un véhicule.')),
      h('div fn', h('h2 fs-15 fw-650 p-0-6-7 c-10233F', 'Pour démarrer'), h('div wd r-26 bg-w95 fn p-2-16',
        v ? etape(fait(), 'Premier véhicule ajouté', `${v.marque} ${v.modele} · ${v.plaque}`) : etape(numero('1'), 'Ajoutez votre premier véhicule', 'Plaque, modèle, kilométrage.', h(`button go ${gros}`, { onClick: () => ctx.aller('vehicules', { nouveau: true }) }, 'Ajouter un véhicule')),
        hr('ml-50'),
        c ? etape(fait(), 'Premier conducteur ajouté', nomCourt(c)) : etape(numero('2'), 'Ajoutez vos conducteurs', 'Mot de passe temporaire pour chacun.', h(`button ${v ? 'go' : 'soft'} ${gros}`, { onClick: () => ctx.aller('conducteurs', { nouveau: true }) }, 'Ajouter un conducteur')),
        hr('ml-50'),
        v ? etape(numero('3'), 'Renseignez les échéances', 'Contrôle technique, assurance, entretien.', h(`button ${etapes ? 'go' : 'soft'} ${gros}`, { onClick: () => ctx.aller('echeances', { nouveau: true }) }, 'Ajouter une échéance')) : etape(numero('3', true), 'Renseignez les échéances', 'Disponible après le premier véhicule.')))];
  }

  /** Bandeau noir de l'essai, du paiement refusé ou de la lecture seule (239). */
  function essai(d) {
    const b = d.abo;
    if (!b) return null;
    const [titre, sous, action] = d.lectureSeule ? ['Lecture seule', 'Vos données sont gardées', 'Choisir']
      : b.statut === 'essai' ? [`Essai · ${pluriel(b.joursEssaiRestants ?? 0, 'jour restant', 'jours restants')}`, 'Choisissez votre forfait', 'Choisir']
        : b.statut === 'impaye' ? ['Paiement refusé', 'À régulariser sous 7 jours', 'Régler'] : [];
    return titre ? h('button r-24 bg-noir c-fff p-14-16-14-18 fx ac gap-12 tl fn', { onClick: () => ctx.aller('reglages', { section: 'abonnement' }) },
      h('span f1', h('b fw-650 db fs-16', titre), h('span c-C5C8CF fs-14', sous)), h('span cap h-38 r-19 p-0-16 fw-650 bg-fff c-16171A', action)) : null;
  }

  function ligneE(e, bandeau) {
    const [couleur, icone] = iconeEcheance(e.type?.categorie);
    return h(`button fx ac gap-12 w100 tl ${bandeau ? 'mnh-64' : 'h-64'}`, { onClick: () => ctx.aller('echeances', { id: e.id }) }, app(`sm ${couleur} ${bandeau ? 'w-38 h-38 r-12' : ''}`, icone),
      h('span f1 mw0', h('b fw-650 db nw ovh ell', titreEcheance(e)), h(`span mut fs-13 nw ${bandeau ? 'fx ac gap-7 mt-2' : 'db ovh ell'}`, cibleEcheance(e))), h(`b ${tonEcheance(e)} fw-650 fs-13 nw`, delaiEcheance(e, { court: true })));
  }

  function peindre(d) {
    if (d.etat !== 'suivi') { remplir(page, bienvenue(d)); return; }
    const w = d.accueil.widgets;
    const bandeau = essai(d);
    page.classList.toggle('pf-gap-12', Boolean(bandeau));
    const e = d.hero;
    const v = e?.vehicule ? { ...e.vehicule, ...(d.parId.get(e.vehicule.id) || {}) } : null;
    const rdv = (classes) => h(`button go ${classes}`, { onClick: () => ctx.aller('echeances', { id: e.id, action: 'rdv' }) }, 'Prendre rendez-vous');
    const qui = e ? [v ? `${v.marque} ${v.modele}` : null, e.conducteur ? nomCourt(e.conducteur) : null].filter(Boolean).join(' · ') : '';
    const ouvrir = { onClick: (ev) => { if (!ev.target.closest('button')) ctx.aller('echeances', { id: e.id }); } };
    remplir(page,
      titrePage('Aujourd’hui', jour(), rondCompte(ctx, bandeau ? 'w-42 h-42 fs-15' : 'w-44 h-44 fs-15')),
      bandeau,
      !e ? h('div wd r-26 bg-w95 fn p-18', h('h2 fs-22 fw-700 ls-n0_03em lh-1_15 mb-5', 'Aucune échéance à traiter cette semaine'), h('p c-3B3E45 lh-1_45', suivis(d)))
        : bandeau
          ? h('div r-26 ovh bg-w95 sh-v24 fn', ouvrir, v ? h('div h-112 bg-scene fx jc ae pb-6', dessinVehicule(v, 'w-200')) : null,
            h('div p-14-18-18', h(`span ${tonEcheance(e)} fw-650 fs-14`, delaiEcheance(e)), h('h2 fs-23 fw-700 ls-n0_03em m-1-0-3', titreEcheance(e)), h('div mut fs-14_5 mb-13', qui), rdv('h-52 r-26 fs-16 fw-600 w100 fn jc')))
          : h('div rel r-26 bg-fff ovh sh-scene fn', ouvrir, v ? h('div h-122 bg-scene rel', dessinVehicule(v, 'abs x-70 bt-4 w-218')) : null,
            h('div p-11-18-16', h(`span ${tonEcheance(e)} fw-650 fs-14`, delaiEcheance(e)), h('h2 fs-23 fw-700 ls-n0_03em m-1-0-3', titreEcheance(e)), h('span mut', qui), rdv('h-50 r-25 fs-16 w100 mt-11'))),
      d.lignes.length ? h(`div wd r-26 ${bandeau ? 'bg-w95 fn p-0-16' : 'p-2-16 fn'}`, d.lignes.slice(0, 2).map((x, i) => [i ? hr('ml-50') : null, ligneE(x, bandeau)])) : null,
      bandeau ? coutLigne(w, detail) : duoPoche(w, detail),
      h('div fx col gap-12', suitePoche(w, { detail, aller: ctx.aller, activite: () => ctx.pousser(pageActivite) })));
  }

  const attente = () => remplir(page, titrePage('Aujourd’hui', jour(), rondCompte(ctx)), h('div wd r-26 p-2-16 bg-w95 fn', { 'aria-busy': 'true' }, os('h-122 r-22 mt-12'), ligneOs('h-72 gap-12'), ligneOs('h-72 gap-12')));
  let vu = false;
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(lire(frais), () => { if (!vu) attente(); });
      if (ctx.signal.aborted) return;
      vu = true;
      peindre(d);
    } catch {
      if (ctx.signal.aborted || vu) return;
      remplir(page, titrePage('Aujourd’hui', jour(), rondCompte(ctx)), h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('l’accueil', () => { attente(); charger(true); }, '')));
    }
  }
  remplir(page, titrePage('Aujourd’hui', jour(), rondCompte(ctx)));
  charger();
  suivre(['vehicules', 'conducteurs', 'echeances', 'couts', 'sinistres', 'activite', 'abonnement'], () => charger(), ctx.signal);
}
