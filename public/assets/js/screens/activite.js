// Activité des conducteurs : vue de l'accueil (233), page du téléphone (242, 243) et feuilles (234, 235, 244, 274, 288).
import { anomaliePhotoUrl, chargerImageApi, corrigerReleveKm, getAnomalie, prendreEnChargeAnomalie, reglerAnomalie, repondreAnomalie, uploadFacture } from '../api.js';
import { donnees, signaler, suivre } from '../donnees.js';
import { boutonRond } from '../poche.js';
import {
  afficherErreurServeur, app, avatar, avecSquelette, carteOs, champ, champDate, champNombre, dateCourte, dateDe, dateLongue, dessinVehicule, erreurChargement, erreurKm, euros, h, heure, hr, ico, interrupteur, isoJour, joursEntre, km, lireNombre, majuscule, nomCourt, nombre, occuper, ouvrirVoile, plaque, pluriel, remplir, toast, toutValide, verifier, virgule,
} from '../ui.js';
import { isMobileViewport } from '../breakpoints.js';
import { relancerConducteur } from './accueil-widgets.js';

const GRAVITES = { non: ['Ne roule pas', 'red', 'k-r'], a_voir_vite: ['À voir vite', 'amb', 'k-a'], oui: ['Peut rouler', 'grn', 'k-g'] };
const CATEGORIES = { voyant: 'Voyant', carrosserie: 'Carrosserie', pneus: 'Pneus', mecanique: 'Mécanique', autre: 'Autre' };
const gravite = (a) => GRAVITES[a.gravite] || GRAVITES.oui;
const nomV = (v) => (v ? `${v.marque} ${v.modele}` : 'Véhicule');
const minuscule = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
const sansPoint = (s) => String(s || '').replace(/[\s.]+$/, '');
const aujourdhui = (v) => joursEntre(dateDe(v), new Date()) === 0;
const seuil = (d) => pluriel(d.compteurs.rappelKmJours ?? 3, 'jour');
const ecart = (r) => (r.valeurPrecedente === null || r.valeurPrecedente === undefined ? null : r.valeur - r.valeurPrecedente);
const texteEcart = (r) => { const e = ecart(r); return e === null ? '' : e < 0 ? `${km(-e)} de moins que la veille` : `${km(e)} de plus que la veille`; };


/** Complète un véhicule de l'activité (catégorie, département) avec la liste des véhicules. */
async function completer(v, id) {
  const l = await donnees.vehicules().catch(() => []);
  return { ...v, ...(l.find((x) => x.id === id) || {}) };
}

// ------------------------------------------------------------------ Vue de l'accueil (233)

export function vueActivite(d, ctx) {
  const c = d.compteurs;
  const nbre = (n, texte, ton = '') => h('div', h(`div grand ${ton} fs-27 fw-700`, n), h('div mut mt-3', texte));
  const ligne = (haut, gauche, titre, sous, droite) => h(`div fx ac gap-12 ${haut}`, gauche, h('span f1 mw0', h('b db fw-600 fs-13_5 nw ovh ell', titre), h('span db mut fs-12 nw ovh ell', sous)), h('span fw-600 nw fx ac gap-10', droite));
  const tuile = (couleur, icone) => app(`sm ${couleur} w-36 h-36 r-12`, icone);
  const traiter = [
    ...d.aTraiter.anomalies.map((a) => ligne('mnh-58', tuile('a-sin', 'app-sinistres'), `Anomalie · ${nomV(a.vehicule)}`,
      [`${[sansPoint(a.description), nomCourt(a.conducteur), a.nbPhotos ? pluriel(a.nbPhotos, 'photo') : null].filter(Boolean).join(' · ')} · `, h(`b ${gravite(a)[1]} fw-650`, gravite(a)[0])],
      h('button soft', { onClick: () => ouvrirAnomalie(a.id, ctx) }, 'Ouvrir'))),
    ...d.aTraiter.releves.map((r) => ligne('mnh-58', tuile('a-veh', 'ico-kilometrage'), `Kilométrage · ${nomV(r.vehicule)}`, [km(r.valeur), texteEcart(r) ? `, soit ${texteEcart(r)}` : null],
      h('button soft', { onClick: () => verifierReleve(r) }, 'Vérifier'))),
    ...d.aTraiter.factures.map((f) => ligne('mnh-58', tuile('a-fac', 'app-factures'), ['Facture', f.fournisseur ? f.fournisseur.split(',')[0] : null, f.montantCentimes !== null ? euros(f.montantCentimes) : null].filter(Boolean).join(' · '),
      `Envoyée par ${nomCourt({ prenom: f.creeParPrenom, nom: f.creeParNom })} · ${f.statut === 'illisible' ? 'illisible' : 'lue automatiquement'}`,
      h('button soft', { onClick: () => ctx.aller('couts', { vue: 'factures', factureId: f.id }) }, 'Vérifier'))),
  ];
  const jour = [
    ...d.aujourdhui.map(({ type, date, donnees: x }) => ligne('mnh-52', avatar({ id: x.conducteurId, ...x.conducteur }, 'w-34 h-34 fs-12'),
      `${nomCourt(x.conducteur) || 'Conducteur'} ${type === 'plein' ? 'a ajouté un plein' : 'a saisi son kilométrage'}`,
      type === 'plein' ? `${nomV(x.vehicule)} · ${virgule(x.litres, 2)} L · ${euros(x.montantCentimes)}` : `${nomV(x.vehicule)} · ${km(x.valeurEffective ?? x.valeur)}${ecart(x) !== null ? ` (${ecart(x) >= 0 ? '+' : '−'}${km(Math.abs(ecart(x)))})` : ''}`,
      h('span mut', heure(date, true)))),
    ...d.sansSaisie.map((s) => ligne('mnh-52', avatar({ id: s.conducteurId, prenom: s.prenom, nom: s.nom }, 'w-34 h-34 fs-12'), `Pas de saisie depuis ${seuil(d)}`, `${nomCourt(s)} · ${s.marque} ${s.modele}`,
      s.relanceAujourdhui ? h('span mut', 'Relancé') : h('button soft', { onClick: (e) => relancerConducteur(e.currentTarget, s.conducteurId, nomCourt(s)) }, 'Relancer'))),
  ];
  const n = c.anomaliesAujourdhui ?? 0;
  const bloc = (titre, lignes) => (lignes.length ? [h('h2 fs-13 fw-650 c-545B68 mb-n10', titre), h('div fn', lignes.map((l, i) => [i ? hr() : null, l]))] : null);
  return h('div f1 p-10-28-0 fx col gap-14 mh0 defile',
    h('div', h('h1 fs-30 lh-1_12 fw-700 ls-n0_03em', n ? `${n} ${n > 1 ? 'anomalies signalées' : 'anomalie signalée'} aujourd’hui` : 'Aucune anomalie signalée aujourd’hui'),
      h('div mut fs-14 mt-6', `${c.kmSaisisAujourdhui ?? 0} ${c.kmSaisisAujourdhui > 1 ? 'conducteurs' : 'conducteur'} sur ${c.conducteursActifs ?? 0} ${c.kmSaisisAujourdhui > 1 ? 'ont' : 'a'} saisi ${c.kmSaisisAujourdhui > 1 ? 'leur' : 'son'} kilométrage. ${c.facturesSemaine ? `${pluriel(c.facturesSemaine, 'facture')} ${c.facturesSemaine > 1 ? 'envoyées' : 'envoyée'} cette semaine.` : 'Aucune facture envoyée cette semaine.'}`)),
    h('div gd gc-m4 gap-10 fn', nbre(nombre(c.anomaliesOuvertes ?? 0), 'Anomalies ouvertes', c.anomaliesOuvertes ? 'red' : ''), nbre(nombre(c.aVerifier ?? 0), 'À vérifier', c.aVerifier ? 'amb' : ''),
      nbre(`${c.kmSaisisAujourdhui ?? 0} / ${c.conducteursActifs ?? 0}`, 'Kilométrage du jour'), nbre(nombre(c.pleinsSemaine ?? 0), 'Pleins cette semaine')),
    bloc('À traiter', traiter), bloc('Aujourd’hui', jour));
}

// ------------------------------------------------------------------ Feuilles

/** En-tête d'une feuille de téléphone (244, 288). */
const teteMobile = (titre, sous) => [h('i w-40 h-5 r-3 bg-C2C7D1 sfc fn', { 'aria-hidden': 'true' }),
  h('div fx ac gap-12 p-0-2 fn', h('div f1 mw0', h('h1 fs-25 fw-700 ls-n0_03em lh-1_15', titre), h('div mut fs-14 mt-2 nw ovh ell', sous)),
    h('button w-44 h-44 r-22 bg-E3E7EE fx ac jc fn', { 'aria-label': 'Fermer', data: { fermer: '1' } }, ico('croix', 17, 2.6)))];
const FEUILLE_M = 'r-34-34-0-0 bg-F3F5F9 p-12-18-26 fx col gap-14 fs-15 sh-v16';
const teteBureau = (titre, sous, droite) => h('div p-24-28-0 fx as gap-16 fn', h('div f1 mw0', h('h1 fs-23 fw-700 ls-n0_028em', titre), sous ? h('div fs-14 mt-4 c-3B3E45', sous) : null), droite);

/** Vérifier un relevé incohérent (274, 288). */
export async function verifierReleve(r, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const v = await completer(r.vehicule, r.vehiculeId);
  const e = ecart(r);
  const saisie = champNombre(r.valeurProbable ?? r.valeurPrecedente ?? null, { classes: mobile ? 'h-50 r-16 fs-16' : '' });
  const c = verifier(champ('Valeur corrigée (km)', saisie, { aide: !mobile && r.valeurPrecedente !== null ? `Dernière saisie valide : ${km(r.valeurPrecedente)}` : null }), (x) => erreurKm(x, { obligatoire: true }), { lire: () => saisie.lire() });
  const depart = saisie.value;
  const quand = `${aujourdhui(r.releveLe) ? (dateDe(r.releveLe).getHours() < 12 ? 'ce matin' : 'aujourd’hui') : `le ${dateCourte(r.releveLe)}`} à ${heure(r.releveLe)}`;
  const envoyer = (mode) => async (ev) => {
    if (mode === 'corriger' && !toutValide([c])) return;
    await occuper(ev.currentTarget, async () => {
      try {
        await corrigerReleveKm({ id: r.id, mode, valeur: mode === 'corriger' ? saisie.lire() : undefined });
        o.fermer();
        toast('reussite', 'Kilométrage enregistré', nomV(v));
        signaler('activite');
        apres?.();
      } catch (err) { afficherErreurServeur(err, { valeur: c }, { defaut: 'Impossible de corriger ce relevé.' }); }
    });
  };
  const note = h('div nb k-a', h('span c-8F5200 fx fn', ico('attention', 20, 2)), h('span f1 mw0', mobile
    ? [h('b fw-650 db', e === null ? 'Relevé à vérifier' : majuscule(texteEcart(r))), `${km(r.valeur)} saisis par ${nomCourt(r.conducteur)} à ${heure(r.releveLe)}.`]
    : [h('b fw-650 db', `${km(r.valeur)} saisis${e === null ? '' : `, soit ${texteEcart(r)}`}`), `${[nomCourt(r.conducteur), nomV(v), quand].filter(Boolean).join(', ')}.`]));
  const n = mobile
    ? h(`section feuille haute-514 ${FEUILLE_M}`, teteMobile('Vérifier le kilométrage', `${nomV(v)} · ${v.plaque}`), h('div f1 mh0 fx col gap-13 corps', note, c),
      h('div fn', h('button go h-52 r-26 fs-16 fw-600 w100 fn jc', { data: { principal: '1' }, onClick: envoyer('corriger') }, 'Enregistrer la valeur'), h('button lk fs-15 h-42 w100 mt-22', { onClick: envoyer('compteur_change') }, 'Le compteur a été changé')))
    : h('section feuille w-560', teteBureau('Vérifier le kilométrage', nomV(v), plaque(v, 28)), h('div p-18-28-22 fx col gap-16 corps', note, c),
      h('div bdt-1-solid-n08 p-16-28-20 fx ac gap-10 fn', h('span f1'), h('button b', { data: { fermer: '1' } }, 'Annuler'), h('button b', { onClick: envoyer('compteur_change') }, 'Le compteur a été changé'), h('button b k', { data: { principal: '1' }, onClick: envoyer('corriger') }, 'Enregistrer la valeur')));
  const o = ouvrirVoile(n, { modifie: () => saisie.value !== depart && saisie !== document.activeElement });
}

/** Choix d'un justificatif : bouton (téléphone) ou zone à glisser (ordinateur). */
function champFichier(mobile) {
  let fichier = null;
  const nom = h('span f1 mw0 nw ovh ell');
  const entree = h('input natif', { type: 'file', accept: 'image/jpeg,image/png,image/heic,image/heif,application/pdf', tabindex: '-1', 'aria-hidden': 'true' });
  const poser = (f) => { fichier = f || null; nom.textContent = fichier ? fichier.name : mobile ? 'Joindre la facture' : 'Glissez la facture : elle est lue et jointe à la dépense.'; };
  entree.addEventListener('change', () => poser(entree.files[0]));
  const ouvrir = () => entree.click();
  let n;
  if (mobile) n = h('button sl h-52 r-16 fs-16 js rel', { onClick: ouvrir }, h('span blu fx', ico('appareil-photo', 20, 2)), nom, h('span mut', 'Facultatif'));
  else {
    n = h('div mnh-48 r-14 bg-EDF3FC sh-inset-0-0-0-1_5-B9CBE6 p-6-7-6-14 fx ac gap-12 c-3B3E45 fw-500 fs-13_5 rel', nom, h('button soft bg-fff h-34 r-17', { onClick: ouvrir }, 'Choisir'));
    n.addEventListener('dragover', (e) => e.preventDefault());
    n.addEventListener('drop', (e) => { e.preventDefault(); poser(e.dataTransfer.files[0]); });
  }
  n.appendChild(entree);
  n.lire = () => fichier;
  entree.classList.add('pf-lecteur');
  poser(null);
  return n;
}

/** Marquer une anomalie réglée (235, 244). */
export async function ouvrirReglement(a, { apres = null } = {}) {
  const mobile = isMobileViewport();
  const v = await completer(a.vehicule, a.vehiculeId);
  const prenom = a.conducteur?.prenom || 'le conducteur';
  const M = mobile ? 'h-50 r-16 fs-16' : '';
  const quoi = minuscule(sansPoint(a.description.split(/[,.\n]/)[0]));
  const date = champDate(isoJour(new Date()), null, { label: 'Date', max: isoJour(new Date()), classes: M, format: (x) => (mobile ? dateCourte(x, { annee: true }) : majuscule(dateLongue(x))) });
  const compteur = champNombre(null, { suffixe: ' km' });
  const fait = mobile ? h(`input ${M}`, { maxlength: '500' }) : h('textarea h-60', { maxlength: '500', 'aria-label': 'Ce qui a été fait' });
  const cout = h(`input ${M}`, { inputmode: 'decimal', autocomplete: 'off' });
  cout.addEventListener('blur', () => { const n = lireNombre(cout.value); if (n !== null && !Number.isNaN(n)) cout.value = euros(Math.round(n * 100)); });
  const fournisseur = h(`input ${M}`, { maxlength: '120' });
  const fichier = champFichier(mobile);
  let prevenir = true;
  const cKm = verifier(champ('Kilométrage (facultatif)', compteur), (x) => erreurKm(x, { obligatoire: false }), { lire: () => compteur.lire() });
  const cCout = verifier(champ(mobile ? 'Coût TTC' : 'Coût TTC (facultatif)', cout), (x) => {
    if (x === null || String(cout.value).trim() === '') return null;
    const n = lireNombre(x);
    if (n === null || Number.isNaN(n) || n < 0) return 'Montant invalide, par exemple 24,90.';
    if (Math.round(n * 100) > 50000000) return 'Le coût TTC ne doit pas dépasser 500 000\u00a0€.';
    return null;
  });
  const cFour = champ('Fournisseur', fournisseur);
  const cDate = champ('Date', date);
  const erreur = h('div vide-cache', { role: 'alert' });
  const bascule = h('div bg-fff sh-carte r-16 p-12-14 fx ac gap-12 fn', h('span f1', h('b fw-650 db fs-14', `Prévenir ${prenom}`), h('span mut', `Il voit « Réglée » et votre note${mobile ? '' : ' dans son application'}`)), interrupteur(true, (x) => { prevenir = x; }, `Prévenir ${prenom}`));
  const envoyer = async (ev) => {
    if (!toutValide([!mobile ? cKm : null, cCout].filter(Boolean))) return;
    const n = lireNombre(cout.value);
    if (fichier.lire() && !n) {
      const m = 'Indiquez le coût pour joindre la facture à une dépense.';
      cCout.erreur(m); cCout.focaliser(); toast('erreur', m); return;
    }
    await occuper(ev.currentTarget, async () => {
      try {
        let factureId = null;
        if (fichier.lire()) {
          const fd = new FormData();
          fd.append('fichier', fichier.lire());
          fd.append('lire', '0');
          fd.append('vehicule_id', a.vehiculeId);
          const rep = await uploadFacture(fd);
          factureId = rep?.facture?.id ?? rep?.id ?? null;
        }
        await reglerAnomalie({ id: a.id, date_reglement: date.lire(), km_reglement: mobile ? null : compteur.lire(), note: fait.value.trim() || null, montant_centimes: n ? Math.round(n * 100) : null, fournisseur: fournisseur.value.trim() || null, facture_id: factureId, prevenir_conducteur: prevenir });
        o.fermer();
        toast('reussite', 'Anomalie réglée', nomV(v));
        signaler('activite', ...(n ? ['couts'] : []));
        apres?.();
      } catch (err) { afficherErreurServeur(err, { date_reglement: cDate, km_reglement: cKm, montant_centimes: cCout, fournisseur: cFour }, { zone: erreur, defaut: 'Enregistrement impossible' }); }
    });
  };
  const n = mobile
    ? h(`section feuille haute-704 ${FEUILLE_M}`, teteMobile('Anomalie réglée', `${nomV(v)} · ${quoi}`),
      h('div f1 mh0 fx col gap-13 corps', cDate, champ('Ce qui a été fait', fait), h('div gd gc-m2 gap-10 fn', cCout, cFour), fichier, bascule, erreur),
      h('button go h-52 r-26 fs-16 fw-600 w100 fn jc', { data: { principal: '1' }, onClick: envoyer }, 'Marquer réglée'))
    : h('section feuille w-680', teteBureau('Marquer l’anomalie réglée', `${nomV(v)} · ${quoi}`, plaque(v, 28)),
      h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-m2 gap-12', cDate, cKm), champ('Ce qui a été fait', fait),
        h('div gd gc-m2 gap-12', cCout, cFour), h('div fl', 'Justificatif (facultatif)', fichier),
        h('div mut mt-n6', `Avec un coût, une dépense « Réparations » est ajoutée au ${nomV(v)}.`), bascule, erreur),
      h('div bdt-1-solid-n08 p-16-28-20 fx ac gap-10 fn', h('span f1'), h('button b', { data: { fermer: '1' } }, 'Annuler'), h('button b k', { data: { principal: '1' }, onClick: envoyer }, 'Marquer réglée')));
  const o = ouvrirVoile(n, { modifie: () => Boolean(fait.value || cout.value || fournisseur.value || compteur.value || fichier.lire()), focus: false });
}

/** Balise img remplie depuis l'API. */
function image(classes, p, options = {}) {
  const img = h(`img ${classes}`, { alt: p.nomAffiche || 'Photo de l’anomalie' });
  img.lire = (q) => chargerImageApi(img, anomaliePhotoUrl(q.id, options));
  img.lire(p);
  return img;
}

/** Photos d'une anomalie, ou dessin du véhicule s'il n'y en a pas. Un clic les ouvre en grand. */
function photos(a, v, classes, largeur) {
  if (!a.photos?.length) return [h(`span ${classes} bg-scene fx ac jc`, dessinVehicule(v, largeur))];
  return a.photos.slice(0, 2).map((p) => {
    const img = image('db w100 h100 photo', p, { miniature: p.aMiniature });
    const b = h(`button ${classes} bg-scene fx ac jc ovh`, { 'aria-label': `Agrandir ${p.nomAffiche || 'la photo'}`, onClick: () => agrandir(a.photos, p) }, img);
    img.addEventListener('image-indisponible', () => { b.disabled = true; remplir(b, dessinVehicule(v, largeur)); }, { once: true });
    return b;
  });
}
function agrandir(liste, p) {
  let i = liste.indexOf(p);
  const img = image('db photo-grande', p);
  const voir = (d) => { i = (i + d + liste.length) % liste.length; img.lire(liste[i]); };
  const plusieurs = liste.length > 1;
  ouvrirVoile(h('section visionneuse', { 'aria-label': 'Photo de l’anomalie' }, img, h('div fx jc gap-10 mt-12', plusieurs ? h('button b', { 'aria-label': 'Photo précédente', onClick: () => voir(-1) }, ico('chevron-gauche', 18, 2.4)) : null,
    h('button b', { data: { fermer: '1' } }, 'Fermer'), plusieurs ? h('button b', { 'aria-label': 'Photo suivante', onClick: () => voir(1) }, ico('chevron-droite', 18, 2.4)) : null)));
}

const prendreRdv = (a, ctx) => ctx.aller('echeances', { nouveau: true, preCible: { type: 'vehicule', id: a.vehiculeId } });
async function prendreEnCharge(bouton, a, message) {
  let ok = false;
  await occuper(bouton, async () => {
    try {
      if (a.statut === 'envoyee') await prendreEnChargeAnomalie(a.id, message || null);
      else if (message) await repondreAnomalie(a.id, message);
      ok = true;
      toast('info', `${a.conducteur?.prenom || 'Le conducteur'} est prévenu`, 'dans son application');
      signaler('activite');
    } catch (err) { toast('erreur', err?.message || 'Action impossible.'); }
  });
  return ok;
}

/** Anomalie reçue : feuille du bureau (234) ou page du téléphone (243). */
export async function ouvrirAnomalie(id, ctx) {
  if (isMobileViewport()) { ctx.pousser((page, c) => pageAnomalie(page, c, id)); return; }
  let a;
  let v;
  try {
    ({ anomalie: a } = await getAnomalie(id));
    v = await completer(a.vehicule, a.vehiculeId);
  } catch (err) { toast('erreur', err?.message || 'Impossible de charger cette anomalie.'); return; }
  const g = gravite(a);
  const prenom = a.conducteur?.prenom || 'le conducteur';
  const ouverte = a.statut !== 'reglee';
  const reponse = h('textarea h-60', { 'aria-label': `Répondre à ${prenom}`, maxlength: '500', placeholder: 'Par exemple : passe chez Speedy demain matin, c’est réservé.' });
  const info = (libelle, valeur, ton = '') => h('div fx ac gap-9 h-38', libelle, h(`b ${ton} mla fw-600 nw`, valeur));
  const infos = [info('Signalée par', `${nomCourt(a.conducteur)} · ${aujourdhui(a.creeLe) ? 'aujourd’hui' : dateCourte(a.creeLe)} à ${heure(a.creeLe)}`), info('Véhicule', plaque(v, 22)),
    a.compteur !== null && a.compteur !== undefined ? info('Compteur', km(a.compteur)) : null, info('Catégorie', CATEGORIES[a.categorie] || a.categorie), info('Peut rouler\u00a0?', a.gravite === 'oui' ? 'Oui' : g[0], g[1])].filter(Boolean);
  const principal = ouverte ? h('button b k', { data: { principal: '1' }, onClick: async (e) => { if (await prendreEnCharge(e.currentTarget, a, reponse.value.trim())) o.fermer(); } }, a.statut === 'envoyee' ? 'Prendre en charge' : 'Envoyer la réponse') : null;
  if (principal && a.statut !== 'envoyee') {
    const etat = () => { principal.classList.toggle('pf-d', !reponse.value.trim()); principal.disabled = !reponse.value.trim(); };
    reponse.addEventListener('input', etat);
    etat();
  }
  const o = ouvrirVoile(h('section feuille w-820', teteBureau(`Anomalie · ${nomV(v)}`, null, h(`span pil ${ouverte ? g[2] : 'k-g'}`, ouverte ? g[0] : 'Réglée')),
    h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-250-1fr gap-22', h('div fx col gap-10 mw0', photos(a, v, 'h-148 r-18', 'w-190')),
      h('div fx col gap-13 mw0', h('p lh-1_45 fs-16 fw-500 c-16171A', `« ${a.description} »`), h('div bg-fff r-18 sh-carte p-2-16', infos.map((x, i) => [i ? hr() : null, x])),
        ouverte ? [champ(`Répondre à ${prenom}`, reponse), h('div mut', `${prenom} voit votre réponse et le statut dans son application.`)] : a.noteReglement ? h('p c-3B3E45 lh-1_45', a.noteReglement) : null))),
    h('div bdt-1-solid-n08 p-16-28-20 fx gap-10 fn', ouverte ? h('button b', { onClick: () => { o.fermer(); ouvrirReglement(a); } }, 'Marquer réglée') : null, h('button b', { onClick: () => { o.fermer(); prendreRdv(a, ctx); } }, 'Prendre rendez-vous'), h('span f1'), h('button b', { data: { fermer: '1' } }, 'Fermer'), principal)),
  { modifie: () => Boolean(reponse.value.trim()), focus: false });
}

// ------------------------------------------------------------------ Téléphone

const teteePage = (titre, sous, retour) => h('div fx ac rel jc mnh-44 fn', boutonRond('chevron-gauche', 'Retour', retour, { classes: 'abs x-0 p-0' }), h('div tc mw0 p-0-52', h('h1 fs-17 fw-650 nw ovh ell', titre), h('div mut fs-12_5 nw ovh ell', sous)));

/** Activité (242). */
export function pageActivite(page, ctx) {
  let filtre = 'tout';
  let data = null;
  const corps = h('div fx col gap-14');
  const filtres = h('div fx gap-8 m-0-n16 p-0-16 fn defile-x', { role: 'group', 'aria-label': 'Filtrer l’activité' });
  const ligne = (gauche, titre, sous, droite, ton, onClick) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-12 mnh-64`, onClick ? { onClick } : null, gauche,
    h('span f1 mw0', h('b fw-650 db nw ovh ell', titre), h('span mut fs-13 db nw ovh ell mt-2', sous)), droite instanceof Node ? droite : h(`b ${ton} fw-650 fs-13 nw`, droite));
  const tuile = (couleur, icone) => app(`sm ${couleur} w-38 h-38 r-12`, icone);

  function peindre() {
    const { aTraiter: t, aujourdhui: j, sansSaisie, compteurs: c } = data;
    const nTraiter = t.anomalies.length + t.releves.length + t.factures.length;
    remplir(filtres, [['tout', 'Tout'], ['traiter', `À traiter${nTraiter ? ` ${nTraiter}` : ''}`], ['km', 'Kilométrage'], ['anomalies', 'Anomalies']].map(([v, texte]) => h(`button h-40 r-20 p-0-15 fs-14 fw-600 nw fn ${filtre === v ? 'bg-16171A c-fff' : 'bg-w9 sh-v15'}`, { 'aria-pressed': String(filtre === v), onClick: () => { filtre = v; peindre(); } }, texte)));
    const veut = (...f) => filtre === 'tout' || f.includes(filtre);
    const traiter = [
      ...(veut('traiter', 'anomalies') ? t.anomalies.map((a) => ligne(tuile('a-sin', 'app-sinistres'), nomV(a.vehicule), `${sansPoint(a.description)} · ${nomCourt(a.conducteur)}`, gravite(a)[0], gravite(a)[1], () => ouvrirAnomalie(a.id, ctx))) : []),
      ...(veut('traiter', 'km') ? t.releves.map((r) => ligne(tuile('a-veh', 'ico-kilometrage'), `${km(r.valeur)} · ${r.vehicule?.modele || ''}`, ecart(r) === null ? nomCourt(r.conducteur) : `${km(Math.abs(ecart(r)))} de ${ecart(r) < 0 ? 'moins' : 'plus'}`, 'À vérifier', 'amb', () => verifierReleve(r))) : []),
      ...(veut('traiter') ? t.factures.map((f) => ligne(tuile('a-fac', 'app-factures'), [f.fournisseur ? f.fournisseur.split(',')[0] : 'Facture', f.montantCentimes !== null ? euros(f.montantCentimes) : null].filter(Boolean).join(' · '), `Envoyée par ${nomCourt({ prenom: f.creeParPrenom, nom: f.creeParNom })}`, 'À vérifier', 'amb', () => ctx.aller('couts', { vue: 'factures', factureId: f.id }))) : []),
    ];
    const jour = [
      ...j.filter((x) => veut(x.type === 'plein' ? 'plein' : 'km')).map(({ type, date, donnees: x }) => ligne(avatar({ id: x.conducteurId, ...x.conducteur }, 'w-38 h-38 fs-13'), `${nomCourt(x.conducteur) || 'Conducteur'} · ${type === 'plein' ? `plein ${euros(x.montantCentimes)}` : km(x.valeurEffective ?? x.valeur)}`, nomV(x.vehicule), heure(date, true), '')),
      ...(veut('km') ? sansSaisie.map((s) => ligne(avatar({ id: s.conducteurId, prenom: s.prenom, nom: s.nom }, 'w-38 h-38 fs-13'), nomCourt(s), `Pas de saisie depuis ${pluriel(c.rappelKmJours ?? 3, 'jour')}`,
        s.relanceAujourdhui ? 'Relancé' : h('button blu fw-650 fs-13 nw mnh-44', { onClick: (e) => relancerConducteur(e.currentTarget, s.conducteurId, nomCourt(s)) }, 'Relancer'), 'mut')) : []),
    ];
    const bloc = (titre, l) => (l.length ? h('div fn', h('h2 fs-15 fw-650 p-0-6-7 c-10233F', titre), h('div wd r-26 bg-w95 fn p-2-16', l.map((x, i) => [i ? hr('ml-50') : null, x]))) : null);
    remplir(corps, bloc('À traiter', traiter), bloc('Aujourd’hui', jour), traiter.length || jour.length ? null : h('div wd r-26 bg-w95 fn p-18', h('p c-3B3E45 lh-1_45', 'Les saisies de vos conducteurs arriveront ici')));
  }
  async function charger(frais = false) {
    try {
      const d = await avecSquelette(donnees.activite(frais), () => { if (!data) remplir(corps, carteOs(6)); });
      if (ctx.signal.aborted) return;
      data = d;
      peindre();
    } catch {
      if (!ctx.signal.aborted && !data) remplir(corps, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('l’activité', () => charger(true), '')));
    }
  }
  page.append(teteePage('Activité', majuscule(dateLongue(new Date(), { annee: false })), ctx.retour), filtres, corps);
  charger();
  suivre(['activite', 'couts', 'vehicules'], () => charger(), ctx.signal);
}

/** Anomalie reçue (243). */
async function pageAnomalie(page, ctx, id) {
  page.classList.add('pf-page-pleine');
  let a;
  let v;
  try {
    ({ anomalie: a } = await getAnomalie(id));
    v = await completer(a.vehicule, a.vehiculeId);
  } catch {
    if (!ctx.signal.aborted) page.append(teteePage('Anomalie', '', ctx.retour), h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('cette anomalie', () => { page.textContent = ''; pageAnomalie(page, ctx, id); }, '')));
    return;
  }
  if (ctx.signal.aborted) return;
  const g = gravite(a);
  const ouverte = a.statut !== 'reglee';
  const info = (libelle, valeur, ton = '') => h('div fx ac gap-10 mnh-46', h('span f1 mw0', libelle), h(`b ${ton} fw-600 nw tr`, valeur));
  const infos = [info('Peut rouler\u00a0?', a.gravite === 'oui' ? 'Oui' : g[0], g[1]), a.compteur !== null && a.compteur !== undefined ? info('Compteur', km(a.compteur)) : null, info('Plaque', plaque(v, 24))].filter(Boolean);
  const gros = 'h-52 r-26 fs-16 fw-600 w100 fn jc';
    remplir(page, teteePage(sansPoint(a.description.split(/[,.\n]/)[0]), `${nomV(v)} · ${nomCourt(a.conducteur)} · ${aujourdhui(a.creeLe) ? heure(a.creeLe) : dateCourte(a.creeLe)}`, ctx.retour),
    h('div fx ac gap-10 mw0 fn', photos(a, v, 'f1 mw0 h-130 r-24', 'w-144')),
    h('div wd r-26 bg-w95 fn p-16-18', h('p lh-1_45 fs-16 c-16171A', a.description)),
    h('div wd r-26 p-4-18 bg-w95 fn', infos.map((x, i) => [i ? hr() : null, x])),
    h('div mta fx col gap-10 fn', ouverte
      ? h(`button go ${gros}`, { onClick: async (e) => { if (a.statut === 'envoyee') { if (await prendreEnCharge(e.currentTarget, a, null)) ctx.retour(); } else repondre(a, ctx); } }, a.statut === 'envoyee' ? 'Prendre en charge' : `Répondre à ${a.conducteur?.prenom || 'son auteur'}`) : null,
    h(`div gd ${ouverte ? 'gc-m2' : ''} gap-10`, h(`button cap ${gros}`, { onClick: () => prendreRdv(a, ctx) }, 'Prendre RDV'), ouverte ? h(`button cap ${gros}`, { onClick: () => ouvrirReglement(a, { apres: ctx.retour }) }, 'Marquer réglée') : null)));
}

/** Réponse au conducteur depuis le téléphone, une fois l'anomalie prise en charge. */
function repondre(a, ctx) {
  const prenom = a.conducteur?.prenom || 'le conducteur';
  const texte = h('textarea h-90 r-16 fs-16', { maxlength: '500', placeholder: 'Par exemple : passe chez Speedy demain matin, c’est réservé.' });
  const c = champ(`Répondre à ${prenom}`, texte, { aide: `${prenom} voit votre réponse et le statut dans son application.` });
  const o = ouvrirVoile(h(`section feuille ${FEUILLE_M}`, teteMobile('Répondre', nomV(a.vehicule)), h('div corps', c),
    h('button go h-52 r-26 fs-16 fw-600 w100 fn jc', { data: { principal: '1' }, onClick: async (e) => { if (!texte.value.trim()) { c.erreur('Écrivez votre réponse.'); c.focaliser(); toast('erreur', 'Écrivez votre réponse.'); return; } if (await prendreEnCharge(e.currentTarget, a, texte.value.trim())) { o.fermer(); ctx.retour(); } } }, 'Envoyer la réponse')), { modifie: () => Boolean(texte.value.trim()) });
}
