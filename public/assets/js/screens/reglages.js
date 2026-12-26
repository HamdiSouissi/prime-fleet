// Réglages du gestionnaire : fenêtre de l'ordinateur (149 à 164) et pages du téléphone (165 à 177).
import { getEntreprise, updateEntreprise } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { tetePage, chevron } from '../fiches.js';
import { titrePage } from '../poche.js';
import { afficherErreurServeur, app, avatar, avecSquelette, carteOs, champ, erreurChargement, erreurEmail, erreurSiret, erreurTva, feux, h, hr, ligneOs, liste, occuper, recherche, remplir, simplifier, toast, toutValide, verifier } from '../ui.js';
import { sectionAbonnement } from './reglages-abonnement.js';
import { carteChamps, carteLignes, carteM, deux, enregistre, groupe, groupeM, ligne, ligneM, modifierReglage, noteM, choixM, texteIntro } from './reglages-outils.js';
import { sectionAmendes, sectionApplication, sectionCategories, sectionLecture, sectionRappels, sectionTypes } from './reglages-sections.js';

function initialesEntreprise(nom = '') {
  const mots = (nom || '').trim().split(/\s+/).filter(Boolean);
  if (mots.length >= 2) {
    return `${mots[0].charAt(0)}${mots[1].charAt(0)}`.toUpperCase();
  }
  return (nom || 'PF').trim().slice(0, 2).toUpperCase() || 'PF';
}

/** id, titre, couleur, icône, rendu, mots trouvés par la recherche. */
const SECTIONS = [
  ['entreprise', 'Entreprise', 'a-reg', 'ico-entreprise', sectionEntreprise, 'identité nom affiché fuseau horaire facturation raison sociale siret tva adresse e-mail pour les factures'],
  ['utilisateurs', 'Utilisateurs', 'a-veh', 'app-conducteurs', sectionUtilisateurs, 'gestionnaires'],
  ['rappels', 'Rappels et notifications', 'a-ech', 'ico-cloche', sectionRappels, 'e-mail quand prévenir heure d’envoi relancer chaque lundi veille rendez-vous qui reçoit adresse en plus facture anomalie kilométrage'],
  ['types', 'Types d’échéances', 'a-ech', 'app-echeances', sectionTypes, 'contrôle technique assurance entretien pneus équipements permis visites fréquence'],
  ['categories', 'Catégories de dépenses', 'a-cou', 'app-couts', sectionCategories, 'carburant assurance entretien réparations autre graphique'],
  ['lecture', 'Lecture des factures', 'a-fac', 'app-factures', sectionLecture, 'automatique véhicule proposé confidentialité photos formats ia'],
  ['application', 'Application conducteur', 'a-veh', 'ico-telephone-app', sectionApplication, 'lien d’installation kilométrage plein facture anomalie relevé'],
  ['sinistres', 'Amendes et sinistres', 'a-sin', 'app-sinistres', sectionAmendes, 'assureur contrat téléphone franchise lecture des avis désigner déclarer'],
  ['abonnement', 'Abonnement', 'a-con', 'ico-carte', sectionAbonnement, 'forfait paiement factures résilier annuel mensuel essai'],
  ['securite', 'Sécurité', 'a-log', 'ico-cadenas', sectionSecurite, 'compte session se déconnecter'],
];
const alias = (id) => (id === 'sinistres_amendes' ? 'sinistres' : id);
const sectionsDe = (user) => (user.role === 'gestionnaire' ? SECTIONS : SECTIONS.filter(([id]) => id === 'securite'));
const sousCompte = (user) => `${user.prenom}, ${user.role === 'gestionnaire' ? 'gestionnaire' : 'conducteur'}`;

/** Prépare ce que chaque section reçoit : montrer(options, ...contenu), charger(lire, quoi), lecture seule. */
function contexte(ctx, [, titre, , , rendre], { mobile, montrer }) {
  const s = {
    ...ctx, mobile, titre, montrer: (o, ...contenu) => { if (!ctx.signal.aborted) montrer(o, contenu); },
    /** Lit les données : squelette après 300 ms, puis écran d'erreur avec « Réessayer ». */
    async charger(lire, quoi) {
      try {
        const [d, abo] = await avecSquelette(Promise.all([lire(), ctx.user.role === 'gestionnaire' ? donnees.abonnement().catch(() => null) : null]),
          () => s.montrer({}, mobile ? carteOs(5) : h('div bg-fff r-18 sh-carte p-2-16 fn', { 'aria-busy': 'true' }, Array.from({ length: 5 }, (_, i) => [i ? hr() : null, ligneOs('h-66 gap-12')]))));
        s.lecture = Boolean(abo?.lectureSeule);
        return ctx.signal.aborted ? null : d;
      } catch {
        s.montrer({}, erreurChargement(quoi, s.relancer));
        return null;
      }
    },
    relancer: () => rendre(s),
  };
  return s;
}

// ------------------------------------------------------------------ Ordinateur

export function renderReglagesDesktop(racine, ctx) {
  const sections = sectionsDe(ctx.user);
  let actif = null;
  let filtre = '';
  let vie = null;
  const lignes = h('div f1 mnh-0 fx col defile m-0-n10 p-0-10');
  const compte = h('div');
  const volet = h('div abs x-284 rt-0 y-0 bt-0 bg-F6F7FA bdl-1-solid-n06 p-20-28-8 fx col gap-14 defile', { tabindex: '-1' });
  const peindreCompte = () => remplir(compte, h('div fx ac gap-11 p-14-8-12', h('span avatar bg-16171A w-40 h-40 fs-14', { 'aria-hidden': 'true' }, initialesEntreprise(ctx.entreprise.nom)),
    h('span mw0', h('b fw-650 db fs-14 nw ovh ell', ctx.entreprise.nom), h('span mut', sousCompte(ctx.user)))));

  function peindreCote() {
    const mots = simplifier(filtre).split(/\s+/).filter(Boolean);
    const vues = sections.filter(([, titre, , , , cles]) => { const t = simplifier(`${titre} ${cles}`); return mots.every((m) => t.includes(m)); });
    remplir(lignes, vues.map(([id, titre, couleur, icone]) => h(`button h-40 w100 fn r-13 p-0-9 fx ac gap-11 tl fs-13_5 ${id === actif ? 'fw-650 bg-w86' : 'fw-500 bgt'}`,
      { 'aria-current': id === actif ? 'page' : null, data: { id }, onClick: () => ouvrir(id) }, app(`sm ${couleur} w-26 h-26 r-8`, icone), titre)), vues.length ? null : h('p mut p-8-9-3', 'Aucun résultat'));
  }
  const chercher = recherche('Rechercher', (v) => { filtre = v; peindreCote(); }, { label: 'Rechercher un réglage', classes: 'p-0-12 gap-8 c-5A5C63 fn' });
  chercher.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') lignes.querySelector('button')?.click(); });

  function ouvrir(id) {
    const section = sections.find(([x]) => x === alias(id)) || sections[0];
    const change = actif !== section[0];
    actif = section[0];
    vie?.abort();
    vie = new AbortController();
    const a = document.activeElement;
    peindreCote();
    if (a?.dataset?.id) lignes.querySelector(`[data-id="${actif}"]`)?.focus({ preventScroll: true });
    if (change) volet.scrollTop = 0;
    const s = contexte({ ...ctx, signal: vie.signal, pousser: null, ouvrirSection: ouvrir }, section, { mobile: false, montrer: ({ droite = null } = {}, contenu) => {
      const y = volet.scrollTop;
      remplir(volet, h('div fx ac mnh-36 gap-10 fn', h('h1 fs-24 fw-700 ls-n0_03em f1', section[1]), droite), contenu);
      volet.scrollTop = y;
    } });
    s.identite = peindreCompte;
    s.relancer();
  }

  racine.append(h('aside glass abs x-10 y-10 bt-10 w-264 r-18 bg-cote p-17-10-10 fx col', { 'aria-label': 'Réglages' }, feux('p-0-7-12'), chercher, compte, lignes), volet);
  ctx.signal?.addEventListener('abort', () => vie?.abort(), { once: true });
  peindreCompte();
  ouvrir(ctx.options.section || sections[0][0]);
  return { ouvrir: (o) => { if (o.section) ouvrir(o.section); } };
}

// ------------------------------------------------------------------ Téléphone

function pageSection(page, ctx, id) {
  const section = SECTIONS.find(([x]) => x === alias(id)) || SECTIONS[0];
  const s = contexte(ctx, section, { mobile: true, montrer: ({ sous = null, pleine = false, gap = 'gap-13' } = {}, contenu) => {
    page.classList.toggle('pf-page-pleine', pleine);
    remplir(page, h(`div f1 fx col ${gap}`, tetePage(section[1], sous, ctx.retour), contenu));
  } });
  s.identite = () => {};
  s.relancer();
}

/** Sommaire (165), ou directement une section. */
export function renderReglagesMobile(page, ctx) {
  if (ctx.options.section) { pageSection(page, ctx, ctx.options.section); return; }
  const compte = h('div fx ac gap-10 mnh-66');
  const peindre = () => remplir(compte, h('span avatar bg-16171A w-46 h-46 fs-16', { 'aria-hidden': 'true' }, initialesEntreprise(ctx.entreprise.nom)),
    h('div f1 mw0 ml-2', h('b fw-650 db fs-17 nw ovh ell', ctx.entreprise.nom), h('div mut fs-13_5', sousCompte(ctx.user))));
  peindre();
  page.append(h('div fx col gap-12', titrePage('Réglages', null), h('div wd r-26 bg-w95 fn p-4-18', compte),
    h('div wd r-26 bg-w95 fn p-3-16', sectionsDe(ctx.user).map(([id, titre, couleur, icone], i) => [i ? hr('ml-44') : null, h('button w100 tl fx ac gap-10 mnh-50', { onClick: () => ctx.pousser((p, c) => pageSection(p, c, id)) },
      h('span f1 mw0 fx ac gap-12', app(`sm ${couleur} w-32 h-32 r-10`, icone), h('span', titre)), h('b'), h('span mut fx mr-n4', chevron().querySelector('svg')))]))));
  suivre(['entreprise'], peindre, ctx.signal);
}

// ------------------------------------------------------------------ Entreprise (149, 166)

const chiffres = (v) => String(v ?? '').replace(/\s/g, '');
const siretAffiche = (v) => (/^\d{14}$/.test(chiffres(v)) ? chiffres(v).replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, '$1 $2 $3 $4') : v || '');
const tvaAffiche = (v) => (/^FR[0-9A-Z]{2}\d{9}$/i.test(chiffres(v)) ? chiffres(v).toUpperCase().replace(/^(FR)(..)(\d{9})$/, '$1 $2 $3') : v || '');
export const uneLigne = (v) => String(v ?? '').split(/\s*\n\s*/).filter(Boolean).join(', ');
const FUSEAUX = ['Europe/Paris', 'America/Guadeloupe', 'America/Martinique', 'America/Cayenne', 'America/Miquelon', 'Indian/Reunion', 'Indian/Mayotte'];
export const emailFacultatif = (v) => (v ? erreurEmail(v) : null);
export { siretAffiche, tvaAffiche };

const normCompact = (v) => String(v ?? '').replace(/\s+/g, '').toUpperCase();
const garderAncien = (nouveau, ancien) => (ancien && normCompact(nouveau) === normCompact(ancien) ? ancien : chiffres(nouveau) || null);
async function sectionEntreprise(s) {
  const d = await s.charger(getEntreprise, 'ces informations');
  if (!d) return;
  let e = d.entreprise;
  const enregistrer = async (champs) => {
    const r = await updateEntreprise({ nom: e.nom, ...champs });
    e = r.entreprise;
    s.onEntrepriseUpdated(e);
    s.entreprise.nom = e.nom;
    s.identite();
    window.dispatchEvent(new CustomEvent('pf:entreprise-changed'));
  };
  const fuseaux = () => [...new Set([...FUSEAUX, e.fuseau || FUSEAUX[0]])].map((f) => [f, f]);

  if (s.mobile) {
    const peindre = () => {
      const ouvrir = (nom, cle, valeur, { affiche = (v) => v || '', attrs = {}, regle = null, normaliser = undefined, propre = (v) => v || null } = {}) => () => modifierReglage({ nom, champApi: cle, initial: valeur, normaliser, valeur: affiche(valeur), attrs: { maxlength: '160', ...attrs }, regle,
        enregistrer: async (v) => { await enregistrer({ [cle]: propre(v) }); peindre(); } });
      s.montrer({}, groupeM('Identité', carteM([
        ligneM('mnh-50', 'Nom affiché', { valeur: e.nom, onClick: ouvrir('Nom affiché', 'nom', e.nom, { attrs: { maxlength: '120' }, regle: (v) => (v.length < 2 ? 'Indiquez un nom.' : null) }) }),
        choixM('mnh-50', 'Fuseau horaire', fuseaux(), e.fuseau || FUSEAUX[0], async (v) => { try { await enregistrer({ fuseau: v }); enregistre(); peindre(); } catch (err) { toast('erreur', err?.message || 'Impossible d’enregistrer.'); } }),
      ])), groupeM('Facturation', carteM([
        ligneM('mnh-50', 'Raison sociale', { valeur: e.raisonSociale, onClick: ouvrir('Raison sociale', 'raison_sociale', e.raisonSociale) }),
        ligneM('mnh-50', 'SIRET', { valeur: siretAffiche(e.siret), onClick: ouvrir('SIRET', 'siret', e.siret, { affiche: siretAffiche, attrs: { inputmode: 'numeric', maxlength: '20' }, regle: erreurSiret, normaliser: normCompact, propre: (v) => garderAncien(v, e.siret) }) }),
        ligneM('mnh-50', 'N° de TVA', { valeur: tvaAffiche(e.numeroTva), onClick: ouvrir('N° de TVA', 'numero_tva', e.numeroTva, { affiche: tvaAffiche, attrs: { maxlength: '32' }, regle: erreurTva, normaliser: normCompact, propre: (v) => garderAncien(v, e.numeroTva) }) }),
        ligneM('mnh-58', 'Adresse', { sous: uneLigne(e.adresseFacturation), onClick: ouvrir('Adresse', 'adresse_facturation', e.adresseFacturation, { affiche: uneLigne, attrs: { maxlength: '255' } }) }),
        ligneM('mnh-58', 'E-mail pour les factures', { sous: e.emailFacturation, onClick: ouvrir('E-mail pour les factures', 'email_facturation', e.emailFacturation, { attrs: { type: 'email' }, regle: emailFacultatif }) }),
      ])));
    };
    peindre();
    return;
  }

  const saisie = (nom, valeur, attrs = {}) => champ(nom, h('input', { value: valeur ?? '', autocomplete: 'off', maxlength: '160', ...attrs }));
  const nom = verifier(saisie('Nom affiché', e.nom, { maxlength: '120' }), (v) => (v.trim().length < 2 ? 'Indiquez un nom.' : null));
  const fuseau = liste(fuseaux(), e.fuseau || FUSEAUX[0], () => {}, { label: 'Fuseau horaire' });
  const raison = saisie('Raison sociale', e.raisonSociale);
  const siret = verifier(saisie('SIRET', siretAffiche(e.siret), { inputmode: 'numeric', maxlength: '20' }), erreurSiret, { initial: e.siret, normaliser: normCompact });
  const tva = verifier(saisie('N° de TVA intracommunautaire', tvaAffiche(e.numeroTva), { maxlength: '32' }), erreurTva, { initial: e.numeroTva, normaliser: normCompact });
  const email = verifier(saisie('E-mail pour les factures', e.emailFacturation, { type: 'email' }), (v) => emailFacultatif(v.trim()), { initial: e.emailFacturation });
  const adresse = saisie('Adresse', uneLigne(e.adresseFacturation), { maxlength: '255' });
  siret.cible.addEventListener('blur', () => { siret.cible.value = siretAffiche(siret.cible.value); });
  tva.cible.addEventListener('blur', () => { tva.cible.value = tvaAffiche(tva.cible.value); });
  const envoyer = () => occuper(bouton, async () => {
    if (!toutValide([nom, siret, tva, email])) return;
    const v = (c) => c.cible.value.trim() || null;
    try {
      await enregistrer({ nom: v(nom), fuseau: fuseau.lire(), raison_sociale: v(raison), siret: garderAncien(v(siret), e.siret), numero_tva: garderAncien(v(tva), e.numeroTva), adresse_facturation: v(adresse), email_facturation: v(email) });
      enregistre();
    } catch (err) {
      afficherErreurServeur(err, { nom, raison_sociale: raison, siret, numero_tva: tva, adresse_facturation: adresse, email_facturation: email }, { defaut: 'Impossible d’enregistrer.' });
    }
  });
  const bouton = h('button go', { onClick: envoyer }, 'Enregistrer');
  const corps = [groupe('Identité', carteChamps(deux(nom, champ('Fuseau horaire', fuseau)))), groupe('Facturation', carteChamps(deux(raison, siret), deux(tva, email), adresse)),
    h('div mut fs-12_5 fn', 'Ces informations apparaissent sur vos factures Prime Fleet.')];
  corps.slice(0, 2).forEach((c) => c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches('input')) envoyer(); }));
  s.montrer({ droite: bouton }, corps);
}

// ------------------------------------------------------------------ Utilisateurs (150, 167)

async function sectionUtilisateurs(s) {
  const equipe = await s.charger(donnees.equipe, 'les utilisateurs');
  if (!equipe) return;
  const l = equipe.filter((u) => u.role === 'gestionnaire').sort((a, b) => (b.id === s.user.id) - (a.id === s.user.id));
  const rond = (u, classes) => avatar({ ...u, role: u.id === s.user.id ? 'gestionnaire' : null }, classes);
  if (s.mobile) {
    s.montrer({}, groupeM('Gestionnaires', carteM(l.map((u) => h('div fx ac gap-12 mnh-64', rond(u, 'w-42 h-42 fs-15'), h('span f1 mw0', h('b fw-650 db nw ovh ell', `${u.prenom} ${u.nom}`), h('span mut fs-13 db nw ovh ell mt-2', u.email)),
      h(`b ${u.actif === false ? 'mut' : 'grn'} fw-650 fs-13 nw`, u.actif === false ? 'Désactivé' : 'Actif'))))), noteM('Les conducteurs se gèrent dans la page Conducteurs.'));
    return;
  }
  s.montrer({}, texteIntro('Les gestionnaires voient toute la flotte. Les conducteurs se gèrent dans la page Conducteurs.'), groupe('Gestionnaires', carteLignes(l.map((u) => ligne('mnh-62', `${u.prenom} ${u.nom}`, u.email,
    h(`span pil ${u.actif === false ? 'k-n' : 'k-g'}`, u.actif === false ? 'Désactivé' : 'Actif'), rond(u, 'w-38 h-38 fs-13'))))));
}

// ------------------------------------------------------------------ Sécurité (157, 174)

function sectionSecurite(s) {
  const { user } = s;
  const moi = avatar({ ...user, role: 'gestionnaire' }, s.mobile ? 'w-46 h-46 fs-16' : 'w-38 h-38 fs-13');
  const sortir = (e) => occuper(e.currentTarget, () => s.seDeconnecter());
  if (s.mobile) {
    s.montrer({}, h('div wd r-26 bg-w95 fn p-4-16', h('div fx ac gap-12 mnh-64', moi, h('span f1 mw0', h('b fw-650 db nw ovh ell', `${user.prenom} ${user.nom}`), h('span mut fs-13 db nw ovh ell mt-2', user.email)))),
      h('button cap h-52 r-26 fs-16 fw-600 w100 fn jc c-A80F1C', { onClick: sortir }, 'Se déconnecter'));
    return;
  }
  s.montrer({}, groupe('Votre compte', carteLignes([ligne('mnh-64', `${user.prenom} ${user.nom}`, user.email, h('span mut fw-500', user.role === 'gestionnaire' ? 'Gestionnaire' : 'Conducteur'), moi)])),
    groupe('Session', carteLignes([ligne('mnh-60', 'Se déconnecter', 'Fermer la session sur cet appareil', h('button b d h-36 r-18 fs-13_5 p-0-16', { onClick: sortir }, 'Se déconnecter'))])));
}
