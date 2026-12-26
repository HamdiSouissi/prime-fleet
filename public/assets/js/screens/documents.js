// Documents d'un véhicule ou d'un conducteur : ajout (048 à 050, 061, 062), aperçu (051, 063) et liste du téléphone (060).
import { ApiError, chargerImageApi, deleteDocument, documentDownloadUrl, getCsrf, telechargerApi } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { signaler } from '../donnees.js';
import { FEUILLE_M, GROS, TYPES_DOCUMENT, annuler, badgeFichier, cartePage, chevron, lignePage, piedFeuille, poidsFichier, teteFeuille, teteFeuilleM, tetePage } from '../fiches.js';
import { boutonRond } from '../poche.js';
import { champ, champDate, confirmer, dateCourte, dateDe, dateLongue, h, hr, ico, liste, occuper, ouvrirVoile, plaque, remplir, toast } from '../ui.js';

const LIMITE = 10 * 1024 * 1024;
const ACCEPTES = '.pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic,image/heif';
const TYPES = {
  vehicule: ['carte_grise', 'attestation_assurance', 'controle_technique', 'constat', 'autre'],
  conducteur: ['permis_recto', 'permis_verso', 'attestation_fco', 'carte_conducteur', 'autre'],
};
const sansExtension = (nom) => String(nom).replace(/\.[^.]+$/, '').slice(0, 120);
const mimeDe = (f) => f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg');

/** Motif de refus d'un fichier : [titre, détail], ou null. */
export function refus(f, mobile) {
  if (!/^(application\/pdf|image\/(jpeg|png|heic|heif))$/i.test(f.type || '') && !/\.(pdf|jpe?g|png|heic|heif)$/i.test(f.name)) {
    return ['Format non accepté', `« ${f.name} » n’est pas pris en charge. Utilisez un PDF, une photo JPG ou PNG.`];
  }
  if (f.size > LIMITE) return ['Fichier trop lourd', `« ${f.name} » fait ${poidsFichier(f.size)}. La limite est de 10 Mo${mobile ? '.' : ' par fichier.'}`];
  return null;
}

function envoyer(donnees, onProgres, onXhr) {
  return new Promise((resoudre, rejeter) => {
    const xhr = new XMLHttpRequest();
    onXhr(xhr);
    xhr.open('POST', '/api/index.php?action=documents.upload', true);
    xhr.setRequestHeader('X-Requested-With', 'PrimeFleet');
    if (getCsrf()) xhr.setRequestHeader('X-CSRF-Token', getCsrf());
    xhr.upload.addEventListener('progress', (e) => { if (e.lengthComputable) onProgres(Math.min(100, Math.round((e.loaded / e.total) * 100))); });
    xhr.addEventListener('load', () => {
      let r = null;
      try { r = JSON.parse(xhr.responseText); } catch { /* réponse illisible : message général */ }
      if (xhr.status >= 200 && xhr.status < 300 && r?.ok === true) resoudre(r.data);
      else rejeter(new ApiError(r?.error?.code ?? 'REQUEST_FAILED', r?.error?.message ?? 'Impossible d’envoyer le document.', xhr.status));
    });
    xhr.addEventListener('abort', () => rejeter(new ApiError('ABORTED', 'Envoi annulé.', 0)));
    xhr.addEventListener('error', () => rejeter(new ApiError('NETWORK_ERROR', 'La connexion a été coupée pendant l’envoi.', 0)));
    xhr.send(donnees);
  });
}

/** Envoie un document sans passer par la feuille d'ajout. */
export function envoyerDocument(cible, { type, nom, expire = null, fichier }) {
  const d = new FormData();
  d.append('cible_type', cible.type);
  d.append('cible_id', cible.id);
  d.append('type', type);
  d.append('nom_affiche', nom);
  if (expire) d.append('date_expiration', expire);
  d.append('fichier', fichier);
  return envoyer(d, () => {}, () => {});
}

/** Choix d'un fichier par le système : appareil photo, photothèque ou fichiers sur un téléphone. */
export function choisirFichier(suite, { photo = false, plusieurs = false } = {}) {
  const i = h('input', photo ? { type: 'file', accept: 'image/*', capture: 'environment' } : { type: 'file', accept: ACCEPTES });
  i.multiple = plusieurs;
  i.addEventListener('change', () => { if (plusieurs) { if (i.files?.length) suite([...i.files]); } else if (i.files?.[0]) suite(i.files[0]); });
  i.click();
}

/** Ajoute un document. cible : { type, id, nom, plaque } ; fichier : déjà choisi sur le téléphone. */
export function ouvrirAjoutDocument(cible, { fichier = null, apres = null } = {}) {
  const mobile = isMobileViewport();
  const champM = mobile ? 'h-50 r-16 fs-16' : '';
  let f = null;
  let erreur = null;
  let progres = null;
  let xhr = null;
  let nomTouche = false;

  const zone = h('div fn');
  const type = liste(TYPES[cible.type].map((t) => [t, TYPES_DOCUMENT[t]]), TYPES[cible.type][0], () => {}, { label: 'Type de document', classes: champM });
  const expire = champDate(null, () => {}, { label: 'Date d’expiration', format: (v) => (mobile ? dateCourte(v, { annee: true }) : dateLongue(v, { jour: false })), classes: champM, effacable: true });
  const nom = h(`input ${champM}`, { maxlength: '120', autocomplete: 'off' });
  nom.addEventListener('input', () => { nomTouche = true; cNom.erreur(null); });
  const cNom = champ('Nom affiché', nom);
  const bEnvoi = h(mobile ? `button go ${GROS}` : 'button b k', { data: { principal: '1' }, onClick: () => valider() });

  function poser(nouveau) {
    erreur = refus(nouveau, mobile);
    f = erreur ? null : nouveau;
    if (f && !nomTouche) nom.value = sansExtension(f.name);
    peindre();
  }
  const choisir = () => choisirFichier(poser);

  function peindre() {
    const envoi = progres !== null;
    if (f) {
      const bouton = h('button soft w-32 p-0 h-32 r-16 fx ac jc fn', { 'aria-label': envoi ? 'Annuler l’envoi' : 'Retirer le fichier', onClick: () => { if (progres !== null) xhr?.abort(); else { f = null; peindre(); } } }, ico('croix', 14, 2.6));
      const detail = envoi ? `${poidsFichier(f.size)} · envoi${mobile ? '' : ' en cours'}, ${progres} %` : poidsFichier(f.size);
      const barre = h('span db h-7 r-4 bg-0A62E6');
      barre.style.setProperty('width', `${progres ?? 0}%`);
      remplir(zone, h(mobile ? 'div wd r-26 bg-w95 p-18 fx col gap-14' : 'div bg-fff r-18 sh-carte p-18 fx col gap-14',
        h('div fx ac gap-12 mw0', badgeFichier(mimeDe(f)), h('div f1 mw0', h(`b fw-650 db nw ovh ell ${mobile ? '' : 'fs-14_5'}`, f.name), h(`div mut ${mobile ? 'fs-13' : ''}`, { 'aria-live': 'polite' }, detail)), bouton),
        envoi ? h('div h-7 r-4 bg-DDE3EC ovh', { role: 'progressbar', 'aria-valuenow': String(progres), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Envoi du document' }, barre) : null));
    } else {
      const depot = h(`div depot ${erreur ? 'e' : ''} ${mobile ? 'h-220' : 'h-196'}`, { role: erreur ? 'alert' : null },
        h(`span w-46 h-46 rond bg-fff fx ac jc mb-11 sh-v12 ${erreur ? 'c-C31522' : 'c-0A62E6'}`, ico(erreur ? 'attention' : 'envoyer-fichier', 22, 2)),
        h(`b fw-650 fs-15_5 ${erreur ? 'c-A80F1C' : 'c-16171A'}`, erreur ? erreur[0] : mobile ? 'Choisir un fichier' : 'Glissez un fichier ici'),
        h('span mt-4 mxw-420', erreur ? erreur[1] : 'PDF, JPG ou PNG, 10 Mo maximum'),
        h('button soft mt-13 h-36 r-18 p-0-16 bg-fff sh-v13', { onClick: choisir }, erreur ? 'Choisir un autre fichier' : mobile ? 'Choisir un fichier' : 'Choisir sur votre ordinateur'));
      if (!mobile) {
        depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('pf-survol'); });
        depot.addEventListener('dragleave', () => depot.classList.remove('pf-survol'));
        depot.addEventListener('drop', (e) => { e.preventDefault(); const x = e.dataTransfer?.files?.[0]; if (x) poser(x); else depot.classList.remove('pf-survol'); });
      }
      remplir(zone, depot);
    }
    bEnvoi.disabled = envoi || Boolean(erreur);
    bEnvoi.textContent = envoi ? 'Envoi…' : 'Ajouter le document';
  }

  async function valider() {
    if (progres !== null) return;
    if (!f) { choisir(); return; }
    if (!nom.value.trim()) { cNom.erreur('Donnez un nom à ce document.'); cNom.focaliser(); toast('erreur', 'Donnez un nom à ce document.'); return; }
    progres = 0;
    peindre();
    const d = new FormData();
    d.append('cible_type', cible.type);
    d.append('cible_id', cible.id);
    d.append('type', type.lire());
    d.append('nom_affiche', nom.value.trim());
    if (expire.lire()) d.append('date_expiration', expire.lire());
    d.append('fichier', f);
    try {
      const r = await envoyer(d, (p) => { progres = p; peindre(); }, (x) => { xhr = x; });
      xhr = null;
      o.fermer();
      toast('reussite', 'Document ajouté', nom.value.trim());
      signaler(cible.type === 'vehicule' ? 'vehicules' : 'conducteurs');
      apres?.(r?.document ?? null);
    } catch (e) {
      xhr = null;
      progres = null;
      if (e.code !== 'ABORTED') { f = null; erreur = ['Envoi refusé', e.message || 'Impossible d’enregistrer ce document.']; }
      peindre();
    }
  }

  const cType = champ('Type de document', type);
  const cDate = champ('Date d’expiration (facultative)', expire);
  const n = mobile
    ? h(`section feuille haute-780 ${FEUILLE_M}`, teteFeuilleM('Ajouter un document'), h('div f1 mh0 fx col gap-13 corps', zone, cType, cDate, cNom), bEnvoi)
    : h('section feuille w-700', teteFeuille('Ajouter un document', cible.nom, cible.plaque ? plaque(cible.plaque, 28) : null),
      h('div p-18-28-22 fx col gap-16 corps', zone, h('div gd gc-m2 gap-12', cType, cDate), cNom), piedFeuille(h('span f1'), annuler(), bEnvoi));
  if (fichier) poser(fichier); else peindre();
  const o = ouvrirVoile(n, { focus: false, modifie: () => Boolean(f), objet: 'ce document', onFermer: () => xhr?.abort() });
}

const telecharger = (d) => (e) => occuper(e.currentTarget, async () => {
  const ext = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif' }[d.mime] || 'jpg';
  try { await telechargerApi(documentDownloadUrl(d.id, { telecharger: true }), `${d.nomAffiche || 'document'}.${ext}`); } catch (err) { toast('erreur', err?.message || 'Impossible de télécharger ce document.'); }
});
async function supprimer(d, cible) {
  if (!(await confirmer({ icone: ['a-sin', 'ico-supprimer'], titre: `Supprimer « ${d.nomAffiche} »\u00a0?`, texte: 'Le document est effacé définitivement.', action: 'Supprimer', danger: true }))) return false;
  try {
    await deleteDocument(d.id);
    toast('reussite', 'Document supprimé', d.nomAffiche);
    signaler(cible.type === 'vehicule' ? 'vehicules' : 'conducteurs');
    return true;
  } catch (err) { toast('erreur', err?.message || 'Impossible de supprimer ce document.'); return false; }
}

/** Aperçu : la photo elle-même, ou une page dessinée pour un PDF. */
function apercu(d, cible, taille) {
  const traits = (l) => l.map((w) => h(`div h-7 r-4 bg-E4E8EE ${w}`));
  const page = h(`div ${taille} bg-fff r-6 sh-v14 p-22-20 fx col gap-10`, h('b fs-12 ls-0_02em', d.type === 'carte_grise' ? 'CERTIFICAT D’IMMATRICULATION' : TYPES_DOCUMENT[d.type]?.toUpperCase() ?? 'DOCUMENT'), h('div mut fs-11_5', cible.nom),
    traits(['w-92pc', 'w-76pc', 'w-84pc', 'w-60pc']), h('div h-12'), traits(['w-88pc', 'w-70pc', 'w-80pc', 'w-52pc']));
  if (d.mime !== 'image/jpeg' && d.mime !== 'image/png') return page;
  const boite = h('div fx ac jc w100 h100 p-16 mw0 mh0', page);
  const img = h('img photo-entiere r-6 sh-v14', { alt: d.nomAffiche });
  img.addEventListener('load', () => remplir(boite, img), { once: true });
  chargerImageApi(img, documentDownloadUrl(d.id));
  return boite;
}

/** Aperçu d'un document sur l'ordinateur (051). */
export function ouvrirDocument(d, cible, { suppression = true } = {}) {
  const ligne = (libelle, valeur) => h('div fx ac gap-12 mnh-44', h('span f1 mw0 mut fw-500 fs-13_5', libelle), h('span fw-600 nw', valeur));
  const infos = [ligne('Type', TYPES_DOCUMENT[d.type] ?? 'Document'), ligne('Format', `${badgeFichier(d.mime).textContent} · ${poidsFichier(d.taille)}`), ligne('Ajouté le', dateLongue(d.creeLe, { jour: false })),
    ligne('Ajouté par', d.ajoutePar || '—'), ligne('Expiration', d.dateExpiration ? dateLongue(d.dateExpiration, { jour: false }) : 'Aucune')];
  const o = ouvrirVoile(h('section feuille w-780', teteFeuille(d.nomAffiche, [cible.nom, cible.plaque?.plaque].filter(Boolean).join(' · ')),
    h('div p-18-28-22 fx col gap-16 corps', h('div gd gc-330-1fr gap-22',
      h('div r-18 bg-E6EBF3 fx ac jc h-390 ovh', apercu(d, cible, 'w-230 h-310')),
      h('div fx col gap-14 mw0', h('div bg-fff r-18 sh-carte p-4-16', infos.map((x, i) => [i ? hr() : null, x])),
        h('button b k', { onClick: telecharger(d) }, 'Télécharger'),
        suppression ? h('button b c-A80F1C', { onClick: async () => { if (await supprimer(d, cible)) o.fermer(); } }, 'Supprimer') : null))),
    piedFeuille(h('span f1'), h('button b', { data: { fermer: '1' } }, 'Fermer'))));
}

// ------------------------------------------------------------------ Téléphone

/** Aperçu d'un document (063). */
export function pageDocument(page, ctx, d, cible, { suppression = true } = {}) {
  page.classList.add('pf-page-pleine');
  page.append(h('div fx ac rel jc mnh-44 fn', h('button cap abs x-0 h-44 r-22 p-0-17 mnw-44 jc fw-600', { onClick: ctx.retour }, 'Fermer'), h('h1 fs-17 fw-650 mxw-200 nw ovh ell', d.nomAffiche)),
    h('div f1 r-26 bg-w6 fx ac jc mnh-420 ovh', apercu(d, cible, 'w-272 h-372')),
    h(`button go ${GROS}`, { onClick: telecharger(d) }, 'Télécharger'),
    suppression ? h(`button cap ${GROS} c-A80F1C`, { onClick: async () => { if (await supprimer(d, cible)) ctx.retour(); } }, 'Supprimer') : '');
}

/** Liste des documents (060). charger() renvoie les documents à jour. */
export function pageDocuments(page, ctx, cible, charger, { lecture = false } = {}) {
  const corps = h('div fx col gap-14');
  const ajoute = (d) => { const x = dateDe(d.creeLe); return `Ajouté le ${dateCourte(x, { annee: x.getFullYear() !== new Date().getFullYear() })} · ${poidsFichier(d.taille)}`; };
  const peindre = async () => {
    let docs;
    try { docs = await charger(); } catch { return; }
    if (ctx.signal.aborted) return;
    remplir(corps, docs.length
      ? cartePage('p-4-18', docs.map((d) => lignePage({ gauche: badgeFichier(d.mime), titre: d.nomAffiche, sous: ajoute(d), droite: chevron(), onClick: () => ctx.pousser((p, c) => pageDocument(p, c, d, cible, { suppression: !lecture })) })))
      : h('div wd r-26 bg-w95 fn p-28-22-26 tc', h('p c-3B3E45 lh-1_45', cible.type === 'vehicule' ? 'Aucun document joint à ce véhicule.' : 'Aucun document joint à ce conducteur.')),
    h('p fs-13 tc c-24344C', 'PDF, JPG ou PNG, 10 Mo maximum.'));
  };
  page.append(tetePage('Documents', cible.nom, ctx.retour, lecture ? null : boutonRond('plus', 'Ajouter un document', () => choisirFichier((f) => ouvrirAjoutDocument(cible, { fichier: f, apres: peindre })), { taille: 20, trait: 2.5, noir: true })), corps);
  peindre();
  ctx.signal && window.addEventListener(cible.type === 'vehicule' ? 'pf:vehicules-changed' : 'pf:conducteurs-changed', peindre, { signal: ctx.signal });
}
