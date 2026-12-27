// Sinistres et amendes : fenêtre à trois colonnes (128 à 132) et pages du téléphone (140 à 143, 145, 147, 148, 282).
import { getAmende, getSinistre, urlFichierAmende, urlFichierSinistre } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { barrePhotos } from '../photos-jour.js';
import { CHOIX_M, GROS, badgeFichier, capsules, carte, cartePage, chevron, colonneListe, flechesListe, garderFocus, kpi, ligneListe, lignePage, nomVehicule, rangee, tetePage, titreSection, volet, voletVide } from '../fiches.js';
import { boutonRond } from '../poche.js';
import {
  JOURS, app, avatar, avecSquelette, barreLaterale, carteOs, choix, dateCourte, dateDe, detailOs, erreurChargement, euros, h, hr, heure, ico, joursEntre, ligneOs, nomCourt, occuper, ouvrirActions, plaque, pluriel, recherche, remplir, simplifier, telAffiche, toast,
} from '../ui.js';
import { ouvrirDepense } from './couts-feuilles.js';
import { choisirFichier } from './documents.js';
import {
  apercuAvis, enregistrerAmende, formulaireAmende, imageApi, lireAvis, ouvrirAjouter, ouvrirClore, ouvrirCompleter, ouvrirContester, ouvrirCorrectionAvis, ouvrirDeclare, ouvrirDesigner, ouvrirEtape, ouvrirFichier, ouvrirNouvelleAmende, ouvrirPayer, ouvrirSinistre, refsAmende, titreCandidats,
} from './sinistres-feuilles.js';
import {
  avisPapier, conducteurRetenu, constatPapier, court, etapesAmende, etapesSinistre, etatAmende, etatLong, etatSinistre, frise, garage, iconeInfraction, jourHeure, leJour, lireTiers, montant, nomMotif, nomResponsabilite, personne, phraseConducteur, phraseCourte, raisonCandidat, sansSeuil,
} from './sinistres-textes.js';
import { conducteursActifs } from './vehicules-feuilles.js';

const FILTRES = {
  a_designer: ['À désigner', '#F09A0A', 'Amendes à désigner'], designee: ['Désignées', '#2FB457', 'Amendes désignées'], payee: ['Payées', '#8B93A1', 'Amendes payées'], contestee: ['Contestées', '#5346D6', 'Amendes contestées'], classee: ['Classées', '#8B93A1', 'Amendes classées'],
  en_cours: ['En cours', '#0A62E6', 'Sinistres en cours'], clos: ['Clos', '#8B93A1', 'Sinistres clos'],
};
const DE_SINISTRE = ['en_cours', 'clos', 'declare'];
const dansFiltre = (s, f) => (f === 'en_cours' ? s.statut !== 'clos' : s.statut === f);
const chercher = (l, q) => {
  const mots = simplifier(q).trim();
  const brut = mots.replace(/[\s-]/g, '');
  return !mots ? l : l.filter((x) => simplifier([x.infraction, x.titre, x.numeroAvis, x.numeroDossier, x.lieu, x.vehicule ? nomVehicule(x.vehicule) : '', x.conducteur ? `${x.conducteur.prenom} ${x.conducteur.nom}` : '', x.conducteurPropose ? `${x.conducteurPropose.prenom} ${x.conducteurPropose.nom}` : ''].join(' ')).includes(mots)
    || simplifier(`${x.vehicule?.plaque ?? x.plaqueLue ?? ''} ${x.numeroAvis ?? ''}`).replace(/[\s-]/g, '').includes(brut));
};
const coche = () => ico('coche', 14, 3);
const icone = (a, classes) => app(`sm ${iconeInfraction(a.infraction)[0]} ${classes}`, iconeInfraction(a.infraction)[1]);
const quiDe = (a) => (a.statut === 'a_designer' ? null : a.conducteur);
const lienTel = (n) => `tel:${String(n).replace(/\s/g, '')}`;
/** E-mail de déclaration à l'assureur, prêt à envoyer. */
const lienEcrire = (s, ass) => `mailto:${encodeURIComponent(ass.email)}?subject=${encodeURIComponent(`Déclaration sinistre · ${s.vehicule.plaque}`)}&body=${encodeURIComponent(`Bonjour,\n\nContrat : ${ass.contrat || '—'}\nVéhicule : ${nomVehicule(s.vehicule)} (${s.vehicule.plaque})\nSinistre : ${s.titre}\nDate : ${jourHeure(s.dateSinistre)}\nLieu : ${s.lieu || '—'}\nDescription : ${s.description || '—'}\n`)}`;
const plaqueAmende = (a, haut) => (a.vehicule ? plaque(a.vehicule, haut) : a.plaqueLue ? plaque({ plaque: a.plaqueLue }, haut) : null);
/** « mercredi » dans la semaine, sinon « le 26 janvier ». */
function avant(v) {
  const n = joursEntre(new Date(), dateDe(v));
  return n >= 0 && n < 7 ? (n === 0 ? 'ce soir' : JOURS[dateDe(v).getDay()]) : `le ${leJour(v)}`;
}
const delaiTexte = (s) => `${s.delaiAssureurJoursOuvres === 2 && s.type !== 'vol' ? 2 : 5} jours ouvrés après le sinistre (2 pour un vol).`;

/** Photos, constat et pièces d'un sinistre ; chaque élément ouvre le fichier. */
function vignettesFichiers(fichiers, taille = 'w-64 h-64 r-16') {
  return h('div fx ac gap-8 mw0 wrap', fichiers.map((f) => (/^image\/(jpeg|png)$/.test(f.mime) || f.aMiniature
    ? h(`button ${taille} ovh fn p-0`, { 'aria-label': `Ouvrir ${f.nom}`, title: f.nom, onClick: ouvrirFichier(urlFichierSinistre(f.id)) }, imageApi(urlFichierSinistre(f.id, f.aMiniature), taille, ''))
    : h(`button ${taille} bg-E6EBF3 fx ac jc fn p-0`, { 'aria-label': `Ouvrir ${f.nom}`, title: f.nom, onClick: ouvrirFichier(urlFichierSinistre(f.id)) }, badgeFichier(f.mime)))));
}

// ------------------------------------------------------------------ Ordinateur

export function renderSinistresDesktop(win, ctx) {
  const { signal, aller } = ctx;
  let filtre = 'a_designer';
  let q = '';
  let id = null;
  let liste = null; // { amendes, sinistres, cA, cS, tA, tS }
  let dossier = null;
  let lecture = false;
  let equipe = [];
  let choisi = null; // conducteur coché dans la liste des candidats
  let tous = false; // liste de tous les conducteurs actifs
  let but = {};
  let tour = 0;
  let tourD = 0;
  let attendu = null; // dossier qui vient de changer de vue, en attendant la liste à jour

  const cote = h('div contenu');
  const titre = h('h2 fs-18 fw-700 ls-n0_02em', '');
  const champQ = recherche('Plaque, conducteur, n° d’avis', (v) => { q = v; peindreListe(); });
  const corps = flechesListe(h('div f1 mnh-0 defile fx col m-0-n10 p-0-10'));
  const suites = { amende: (a) => montrer('a_designer', a.id), sinistre: (s) => montrer('en_cours', s.id) };
  const bAjouter = h('button go', { onClick: () => ouvrirAjouter(suites) }, 'Ajouter');
  const droite = h('div contenu');
  win.append(cote, colonneListe(titre, bAjouter, champQ, corps), droite);

  const estSinistre = () => DE_SINISTRE.includes(filtre);
  const base = () => (estSinistre() ? liste.sinistres.filter((s) => dansFiltre(s, filtre)) : liste.amendes.filter((a) => a.statut === filtre));
  const lignes = () => chercher(base(), q);
  const rien = () => !liste.amendes.length && !liste.sinistres.length;

  function montrer(f, nid = null) {
    filtre = f;
    q = '';
    champQ.input.value = '';
    dossier = null;
    choisi = null;
    tous = false;
    id = nid;
    attendu = nid;
    if (liste) peindre();
  }

  function peindreCote() {
    const n = liste ? { ...liste.cA, ...{ en_cours: liste.cS.en_cours, clos: liste.cS.clos } } : {};
    const l = (cles) => cles.map((f) => ({ id: f, label: FILTRES[f][0], point: FILTRES[f][1], nombre: liste ? n[f] ?? 0 : null, action: () => liste && montrer(f) }));
    garderFocus(cote, () => remplir(cote, barreLaterale([
      { titre: 'Amendes', lignes: l(['a_designer', 'designee', 'payee', 'contestee', ...(n.classee ? ['classee'] : [])]) }, { titre: 'Sinistres', lignes: l(['en_cours', 'clos']) },
      { titre: 'Cette année', lignes: [{ id: 'tA', label: 'Amendes', total: liste ? euros(liste.tA.montantCentimes, false) : '' }, { id: 'tS', label: 'Sinistres', total: liste ? euros(liste.tS.montantCentimes, false) : '' }] },
    ], filtre)));
  }

  function ligne(x) {
    const commun = { id: x.id, actif: x.id === id, onClick: () => choisir(x.id) };
    if (estSinistre()) return ligneListe({ ...commun, image: app('sm a-sin w-42 h-42 r-13', 'app-sinistres'), titre: x.titre, sous: [nomVehicule(x.vehicule), x.conducteur ? nomCourt(x.conducteur) : null, dateCourte(x.dateSinistre)].filter(Boolean).join(' · '), droite: etatSinistre(x) });
    return ligneListe({ ...commun, image: icone(x, 'w-42 h-42 r-13'), titre: `${court(x.infraction)} · ${montant(x.montantForfaitaireCentimes)}`,
      sous: [x.vehicule ? nomVehicule(x.vehicule) : x.plaqueLue || 'Véhicule', quiDe(x) ? nomCourt(x.conducteur) : dateCourte(x.dateInfraction)].join(' · '), droite: etatAmende(x) });
  }
  function peindreListe() {
    titre.textContent = FILTRES[filtre][2];
    bAjouter.disabled = lecture;
    if (rien()) {
      remplir(corps, h('div f1 fx col ac jc tc p-0-26-40', app('a-sin w-70 h-70 r-21', 'app-sinistres'), h('h3 fs-18 fw-700 ls-n0_02em m-16-0-6', 'Aucune amende ni sinistre'),
        h('p c-3B3E45 lh-1_45 mxw-320', 'Photographiez ou glissez un avis de contravention\u00a0: il est lu tout seul et le conducteur est retrouvé. Pour un accident, déclarez un sinistre.'),
        h('div mt-18 fx col gap-9 ac', h('button go h-42 r-21 p-0-20', { disabled: lecture, onClick: () => ouvrirAjouter(suites) }, 'Ajouter une amende'), h('button lk h-32', { disabled: lecture, onClick: () => ouvrirSinistre(suites.sinistre) }, 'Déclarer un sinistre'))));
      return;
    }
    const l = lignes();
    garderFocus(corps, () => remplir(corps, l.length ? l.map(ligne) : h('p mut tc p-28-22-26', q ? 'Aucun dossier dans cette vue.' : estSinistre() ? 'Aucun sinistre.' : 'Aucune amende dans cette catégorie.')));
  }
  function peindre() {
    if (lignes().some((x) => x.id === id)) attendu = null;
    else if (!id || id !== attendu) { id = lignes()[0]?.id ?? null; dossier = null; }
    peindreCote();
    peindreListe();
    chargerDossier();
  }

  // ---- Dossier
  function choisir(nid) {
    if (nid !== id) { choisi = null; tous = false; dossier = null; }
    id = nid;
    peindreListe();
    chargerDossier();
  }
  async function chargerDossier() {
    const moi = tourD += 1;
    if (!id) { remplir(droite, voletVide(rien() ? 'Le dossier choisi apparaîtra ici\u00a0: l’avis ou le constat, le conducteur, les délais.' : 'Le dossier choisi apparaîtra ici.')); return; }
    const voulu = id;
    const s = estSinistre();
    try {
      const r = await avecSquelette(s ? getSinistre(voulu) : getAmende(voulu), () => { if (moi === tourD && !dossier) remplir(droite, volet(detailOs())); });
      if (moi !== tourD || signal.aborted) return;
      dossier = r;
      peindreDossier();
      agir();
    } catch {
      if (moi === tourD && !signal.aborted) remplir(droite, volet(h('div h100 fx ac jc', erreurChargement('ce dossier', chargerDossier))));
    }
  }
  function peindreDossier() {
    const avant0 = droite.querySelector('.pf-defile')?.scrollTop ?? 0;
    const v = volet(dossier.sinistre ? voletSinistre(dossier) : voletAmende(dossier));
    garderFocus(droite, () => remplir(droite, v));
    v.scrollTop = avant0;
  }
  const heros = ({ papier, boutons, etat, nom, pl, sous }) => h('div rel h-286 bg-v11 ovh', h('div abs rt-34 y-66 papier-coin', papier), h('div abs rt-16 y-14 fx gap-10', boutons),
    h('div abs x-28 bt-26 w-430', h(`span ${etat[0]} fw-650`, etat[1]), h('h1 fs-30 lh-1_1 fw-700 ls-n0_03em m-5-0-12', nom), h('div fx ac gap-10 mw0', pl, h('span c-454850', sous))));
  const kpis = (...l) => h('div gd gc-m3 gap-12', l);
  const cap = (texte, onClick, libre = false) => h('button', { disabled: lecture && !libre, onClick }, texte);
  const barre = (...b) => { const l = b.filter(Boolean); return l.length ? l.map((x) => h('span cap', x)) : null; };

  function voletAmende({ amende: a, rapprochement: rap, evenements, pieces }) {
    const papier = a.aAvis ? h('button papier-lien', { 'aria-label': 'Ouvrir l’avis', title: 'Ouvrir l’avis', onClick: ouvrirFichier(urlFichierAmende(a.id, 'avis')) }, avisPapier(a)) : avisPapier(a);
    const tete = (boutons) => heros({ papier, boutons, etat: etatLong(a), nom: a.infraction.replace(/(\d) (?=km)/g, '$1\u00a0'), pl: plaqueAmende(a, 25), sous: [a.vehicule?.modele, jourHeure(a.dateInfraction)].filter(Boolean).join(' · ') });
    const contester = cap('Contester', () => ouvrirContester(a, { apres: () => montrer('contestee', a.id) }));
    const payer = cap('Payer', () => ouvrirPayer(a, { apres: () => montrer('payee', a.id) }));
    const kMontant = (sous) => kpi('Montant', montant(a.montantForfaitaireCentimes), sous);
    const etapes = etapesAmende(a, evenements, false);
    const suivi = etapes.length ? carte('Suivi', null, [h('div p-6-0-10', frise(etapes, { coche }))]) : null;

    if (a.statut === 'a_designer') {
      return [tete(barre(contester, payer)), h('div p-16-28-0 fx col gap-13 pb-24', kpis(kMontant('amende forfaitaire'),
        a.montantMinoreCentimes ? kpi('Minoré si payé vite', montant(a.montantMinoreCentimes), a.dateLimiteMinore ? `jusqu’au ${leJour(a.dateLimiteMinore)}` : null) : kpi('Majoré', a.montantMajoreCentimes ? montant(a.montantMajoreCentimes) : '—'),
        kpi('Points', String(a.points ?? 0), a.points ? 'sur le permis du conducteur' : 'aucun retrait')), choixConducteur(a, rap))];
    }
    if (a.statut === 'designee') {
      const c = a.conducteur;
      return [tete(c ? barre(cap(`Voir la fiche de ${c.prenom}`, () => aller('conducteurs', { id: c.id }), true)) : null), h('div p-16-28-0 fx col gap-13 pb-24',
        kpis(kMontant('à la charge du conducteur'), kpi('Payé par', c ? nomCourt(c) : '—', 'avis reçu à son nom'), kpi('Points', String(a.points ?? 0), a.points ? 'sur son permis' : 'aucun retrait')), suivi,
        h('div mut fs-12_5', 'Une amende désignée ne compte pas dans les coûts de l’entreprise.'))];
    }
    const qui = a.conducteur ? h('div bg-fff r-18 sh-carte p-4-16', rangee('mnh-48', { gauche: avatar(a.conducteur, 'w-32 h-32 fs-11'), titre: nomCourt(a.conducteur), sous: 'Conducteur', onClick: () => aller('conducteurs', { id: a.conducteur.id }) })) : null;
    if (a.statut === 'payee') {
      return [tete(barre(a.aJustificatif ? cap('Justificatif', ouvrirFichier(urlFichierAmende(a.id, 'justificatif')), true) : null, a.depenseId ? cap('Ouvrir la dépense', () => ouvrirDepense(a.depenseId, { lecture }), true) : null)), h('div p-16-28-0 fx col gap-13 pb-24',
        kpis(kpi('Montant payé', montant(a.payeeMontantCentimes ?? a.montantForfaitaireCentimes), a.payeeMontantCentimes === a.montantMinoreCentimes ? 'minoré' : a.payeeMontantCentimes === a.montantForfaitaireCentimes ? 'amende forfaitaire' : a.payeeMontantCentimes === a.montantMajoreCentimes ? 'majoré' : null),
          kpi('Date du paiement', dateCourte(a.payeeLe, { annee: false }), a.payeeMoyen), kpi('Points', String(a.points ?? 0), a.points ? 'sur le permis du conducteur' : 'aucun retrait')), qui, suivi)];
    }
    const x = a.contestation;
    return [tete(barre(a.statut === 'contestee' ? payer : null)), h('div p-16-28-0 fx col gap-13 pb-24', kpis(kMontant('amende forfaitaire'), kpi('Envoyée le', x?.envoyeeLe ? dateCourte(x.envoyeeLe, { annee: false }) : '—', x?.reference || null), kpi('Points', String(a.points ?? 0), a.points ? 'sur le permis du conducteur' : 'aucun retrait')),
      x ? carte('Motif', null, [h('div p-4-0-12 lh-1_45', h('b fw-600 db', nomMotif(x.motif)), x.explication ? h('span c-3B3E45', x.explication) : null)]) : null,
      pieces?.length ? carte('Pièces envoyées', null, pieces.map((p) => rangee('mnh-48', { gauche: badgeFichier(p.mime), titre: p.nom, onClick: ouvrirFichier(urlFichierAmende(a.id, 'piece', p.id)) }))) : null, qui, suivi)];
  }

  /** Conducteur retrouvé (128), plusieurs conducteurs possibles (129) ou choix dans l'équipe. */
  function choixConducteur(a, rap) {
    const cands = rap?.candidats || [];
    const retenu = cands.length > 1 ? a.conducteur : conducteurRetenu(a, rap);
    const designer = (c) => ouvrirDesigner(a, c.id, { apres: () => montrer('designee', a.id) });
    const delai = a.dateLimiteDesignation ? (() => {
      const total = a.regles?.delaiDesignationJours || 45;
      const passes = total - joursEntre(new Date(), dateDe(a.dateLimiteDesignation));
      const b = h('i db h-8 bg-E08500');
      b.style.setProperty('width', `${Math.max(2, Math.min(100, Math.round((passes / total) * 100)))}%`);
      return h('div nb k-a', h('span c-8F5200 fx fn', ico('horloge', 20, 2)), h('span f1 mw0', h('b fw-650 db', `Délai de ${total} jours`), 'L’entreprise doit désigner le conducteur, sinon une amende pour non-désignation s’ajoute.'), h('span w-130 h-8 r-4 bg-F6DDB0 ovh', b));
    })() : null;
    const gros = (texte, onClick) => h('button go h-44 r-22 fs-14_5', { disabled: lecture || !onClick, onClick }, texte);
    const autre = (texte, onClick) => h('button cap h-44 r-22 p-0-18 fw-600', { disabled: lecture, onClick }, texte);

    if (retenu && !tous) {
      const info = cands.find((c) => c.conducteurId === retenu.id) || (rap?.propose?.conducteurId === retenu.id ? rap.propose : null);
      return [h('div bg-fff r-18 sh-carte p-14-16 fx ac gap-14', avatar(retenu, 'w-46 h-46 fs-16'), h('div f1', h('b fw-650 db fs-15', `${nomCourt(retenu)} conduisait ce véhicule`), h('div mut', info ? phraseConducteur(info, a.vehicule, a.dateInfraction) : a.raisonProposition || 'Conducteur sélectionné pour ce dossier.'))),
        delai, h('div gd gc-1fr-auto gap-10', gros(`Désigner ${nomCourt(retenu)}`, () => designer(retenu)), autre('Choisir un autre conducteur', () => { tous = cands.length < 2 || Boolean(a.conducteur); choisi = null; if (!tous) dossier.amende.conducteur = null; peindreDossier(); })),
        h('div mut fs-12_5', `${retenu.prenom} reçoit une notification et l’amende apparaît sur sa fiche conducteur.`)];
    }
    const equipeComplete = tous || !cands.length;
    const l = equipeComplete ? equipe.map((u) => ({ id: u.id, prenom: u.prenom, nom: u.nom, texte: 'Conducteur actif' })) : cands.map((c) => ({ ...personne(c), texte: raisonCandidat(c), propose: rap.propose?.conducteurId === c.conducteurId }));
    if (!choisi || !l.some((c) => c.id === choisi)) choisi = equipeComplete ? null : rap.propose?.conducteurId ?? null;
    const sel = l.find((c) => c.id === choisi);
    const intro = equipeComplete ? [h('b fw-650 db fs-15', cands.length || retenu ? 'Choisir un autre conducteur' : 'Aucun conducteur trouvé automatiquement'), h('div mut', 'Choisissez celui qui conduisait ce jour-là.')]
      : [h('b fw-650 db fs-15', titreCandidats(cands.length)), h('div mut', `Choisissez celui qui conduisait à ${heure(a.dateInfraction, true)}. Prime Fleet propose celui dont le créneau contient l’heure de l’avis.`)];
    const groupe = h('div fx col gap-13', { role: 'radiogroup', 'aria-label': 'Conducteur' }, l.map((c) => { const on = c.id === choisi; return h(`button bg-fff r-16 p-12-14 fx ac gap-13 tl w100 ${on ? 'sh-0-0-0-2-0A6CFF' : 'sh-carte'}`, { role: 'radio', 'aria-checked': String(on), data: { id: c.id }, onClick: () => { choisi = c.id; peindreDossier(); } },
      avatar(c, 'w-42 h-42 fs-15'), h('span f1', h('b fw-650 db fs-14_5', nomCourt(c)), h('span mut', c.texte)), c.propose ? h('span pil k-b', 'Proposé') : null, h(`span ck ${on ? 'k' : ''}`, on ? h('i w-9 h-9 rond bg-fff') : null)); }));
    return [h('div', intro), groupe, h(`div gd ${equipeComplete && !cands.length && !retenu ? '' : 'gc-1fr-auto'} gap-10`, gros(sel ? `Désigner ${nomCourt(sel)}` : 'Désigner le conducteur', sel ? () => designer(sel) : null),
      equipeComplete ? (cands.length || retenu ? autre('Revenir aux conducteurs proposés', () => { tous = false; choisi = null; chargerDossier(); }) : null) : autre('Personne de la liste', () => { tous = true; choisi = null; peindreDossier(); })), equipeComplete ? delai : null];
  }

  function voletSinistre({ sinistre: s, etapes, fichiers, assureur: ass }) {
    const clos = s.statut === 'clos';
    const [ton, texte] = clos ? ['grn', `Clos le ${dateCourte(s.clotureLe)}`] : s.statut === 'declare' ? ['red', `À déclarer à l’assureur avant ${avant(s.dateLimiteAssureur)}`] : ['blu', 'Chez l’assureur'];
    const recto = fichiers.find((f) => f.categorie === 'constat_recto') || fichiers.find((f) => f.categorie === 'constat_verso');
    const papier = recto ? h('button papier-lien', { 'aria-label': 'Ouvrir le constat', title: 'Ouvrir le constat', onClick: ouvrirFichier(urlFichierSinistre(recto.id)) }, constatPapier()) : s.autreVehicule ? constatPapier() : app('a-sin w-130 h-130 r-34 mr-34', 'app-sinistres');
    const boutons = clos ? barre(s.depenseId ? cap('Ouvrir la dépense', () => ouvrirDepense(s.depenseId, { lecture }), true) : null) : [barre(cap('Ajouter une étape', () => ouvrirEtape(s)), s.statut === 'declare' ? cap('Clore le sinistre', () => ouvrirClore(s, { apres: () => montrer('clos', s.id) })) : null),
      s.statut === 'declare' ? h('button go', { disabled: lecture, onClick: () => ouvrirDeclare(s, ass) }, 'Déclarer à l’assureur') : h('button go', { disabled: lecture, onClick: () => ouvrirClore(s, { apres: () => montrer('clos', s.id) }) }, 'Clore le sinistre')];
    const tiers = lireTiers(s.tiersInfo);
    const completer = clos ? null : h('button lk', { disabled: lecture, onClick: () => ouvrirCompleter(s) }, s.tiersInfo || s.description ? 'Modifier' : 'Compléter');
    const constat = s.nbConstat > 0 && s.autreVehicule ? 'constat signé des deux parties' : null;
    return [heros({ papier, boutons, etat: [ton, texte], nom: s.titre, pl: plaque(s.vehicule, 25), sous: [s.vehicule.modele, s.conducteur ? nomCourt(s.conducteur) : null, jourHeure(s.dateSinistre)].filter(Boolean).join(' · ') }),
      h('div p-16-28-0 fx col gap-13 pb-24',
        kpis(kpi('Responsabilité', nomResponsabilite(s.responsabilite), constat), clos ? kpi('Réparations', montant(s.coutReparationsCentimes), s.remboursementCentimes ? `remboursé ${montant(s.remboursementCentimes)}` : null) : kpi('Franchise', montant(s.franchiseCentimes ?? ass?.franchiseCentimes ?? null), s.franchiseCentimes ?? ass?.franchiseCentimes ? 'avancée par l’entreprise' : null),
          clos ? kpi('Reste à charge', montant(s.resteAChargeCentimes), null, s.resteAChargeCentimes ? 'red' : '') : kpi('Devis du garage', montant(s.devisCentimes), garage(etapes))),
        s.statut === 'declare' ? h('div nb k-a', h('span c-8F5200 fx fn', ico('horloge', 20, 2)), h('span f1 mw0', h('b fw-650 db', `À déclarer à l’assureur avant ${avant(s.dateLimiteAssureur)}`), delaiTexte(s))) : null,
        h('div gd gc-1_15fr-1fr gap-12 as', carte('Suivi', null, [h('div p-6-0-8', frise(etapesSinistre(s, etapes, false), { coche }))]),
          h('div fx col gap-12 mw0', carte('Assureur', ass?.nom ? null : h('button lk', { onClick: () => aller('reglages', { section: 'sinistres' }) }, 'Compléter'), ass?.nom ? [
            rangee('mnh-48', { titre: ass.nom, sous: ass.contrat ? `Contrat ${ass.contrat}` : null }), ass.telephone ? rangee('mnh-40', { titre: telAffiche(ass.telephone), droite: h('a lk', { href: lienTel(ass.telephone) }, 'Appeler') }) : null,
            ass.email && !clos ? rangee('mnh-40', { titre: ass.email, droite: h('a lk', { href: lienEcrire(s, ass) }, 'Écrire') }) : null].filter(Boolean).slice(0, s.statut === 'declare' ? 3 : 2) : [h('p mut p-4-0-10', 'Assureur de la flotte')]),
          s.autreVehicule || s.tiersInfo ? carte('Tiers', s.tiersInfo ? null : completer, s.tiersInfo ? [rangee('mnh-50', { titre: tiers.nom || tiers.plaque, sous: tiers.sous, droite: tiers.plaque ? plaque({ plaque: tiers.plaque }, 20) : [] })] : [h('p mut p-4-0-10', '—')]) : null)),
        fichiers.length ? carte('Photos et constat', null, [h('div p-4-0-10', vignettesFichiers(fichiers))]) : null,
        carte('Description', completer, [h('div p-4-0-12 lh-1_45', s.lieu ? h('b fw-600 db', s.lieu) : null, h(`span ${s.description ? 'c-3B3E45' : 'mut'}`, s.description || '—'), s.blesses ? h('div red fw-600 mt-3', 'Des blessés') : null)]))];
  }

  // ---- Chargement
  function agir() {
    const o = but;
    but = {};
    if (o.action === 'designer' && dossier?.amende?.statut === 'a_designer' && !lecture) {
      const c = (dossier.rapprochement?.candidats?.length || 0) > 1 ? dossier.amende.conducteur : conducteurRetenu(dossier.amende, dossier.rapprochement);
      if (c) ouvrirDesigner(dossier.amende, c.id, { apres: () => montrer('designee', dossier.amende.id) });
    }
  }
  /** Ouvre un dossier précis : le filtre suit son état. */
  function viser() {
    const o = but;
    const a = o.amendeId ? liste.amendes.find((x) => x.id === o.amendeId) : null;
    const s = o.sinistreId ? liste.sinistres.find((x) => x.id === o.sinistreId) : null;
    if (a) montrer(a.statut, a.id);
    else if (s) montrer(s.statut === 'clos' ? 'clos' : 'en_cours', s.id);
    else if (o.conducteurId) {
      const x = liste.amendes.find((y) => (y.conducteur || y.conducteurPropose)?.id === o.conducteurId);
      const y = liste.sinistres.find((z) => z.conducteur?.id === o.conducteurId);
      if (x) montrer(x.statut, x.id); else if (y) montrer(y.statut === 'clos' ? 'clos' : 'en_cours', y.id); else peindre();
    } else peindre();
    if (o.nouveau && !lecture) { but = {}; if (o.nouveau === 'sinistre') ouvrirSinistre(suites.sinistre); else ouvrirAjouter(suites); }
    if (!id) but = {};
  }
  async function charger() {
    const moi = tour += 1;
    try {
      const [a, s, abo, e] = await avecSquelette(Promise.all([donnees.amendes(), donnees.sinistres(), donnees.abonnement().catch(() => null), conducteursActifs()]), () => { if (!liste) { peindreCote(); remplir(corps, [1, 2, 3].map(() => ligneOs())); remplir(droite, volet(detailOs())); } });
      if (signal.aborted || moi !== tour) return;
      const debut = !liste;
      liste = { amendes: a.amendes, sinistres: s.sinistres, cA: a.compteurs, cS: s.compteurs, tA: a.totauxAnnee, tS: s.totauxAnnee };
      lecture = Boolean(abo?.lectureSeule);
      equipe = e;
      if (debut) viser(); else peindre();
    } catch {
      if (!signal.aborted && moi === tour && !liste) { peindreCote(); remplir(corps, h('div f1 fx', erreurChargement('les amendes et les sinistres', charger))); remplir(droite, voletVide('Le dossier choisi apparaîtra ici.')); }
    }
  }
  function ouvrir(o = {}) { but = o; if (liste) viser(); }
  ouvrir(ctx.options || {});
  suivre(['sinistres', 'conducteurs', 'vehicules', 'abonnement'], charger, signal);
  charger();
  return { ouvrir };
}

// ------------------------------------------------------------------ Téléphone

export function renderSinistresMobile(page, ctx) {
  const o = ctx.options;
  if (o.amendeId) pageAmende(page, ctx, o.amendeId, { action: o.action });
  else if (o.sinistreId) pageSinistre(page, ctx, o.sinistreId);
  else pageListe(page, ctx);
}

const bas = (classe, texte, onClick, lecture = false) => h(`button ${classe} ${GROS}`, { disabled: lecture, onClick }, texte);
const ligneInfo = (libelle, valeur, haut = 'mnh-46', onClick = null) => h(`${onClick ? 'button w100 tl' : 'div'} fx ac gap-10 ${haut}`, { onClick }, h('span f1 mw0 nw', libelle), h('b fw-600 nw tr ovh ell mxw-240', valeur), onClick ? h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)) : null);
const filets = (l, filet = '') => l.filter(Boolean).map((x, i) => [i ? hr(filet) : null, x]);
const blanche = (classes, ...e) => h(`div wd r-26 bg-w95 fn ${classes}`, ...e);

async function photographier(ctx, options) {
  choisirFichier((f) => ctx.pousser((p, c) => pageAvis(p, c, f)), options);
}
const menuAjout = (ctx) => ouvrirActions('Ajouter', [
  { icone: 'appareil-photo', label: 'Photographier l’avis', action: () => photographier(ctx, { photo: true }) },
  { icone: 'envoyer-fichier', label: 'Choisir une photo ou un PDF', action: () => photographier(ctx) },
  { icone: 'crayon', label: 'Saisir l’amende à la main', action: () => ouvrirNouvelleAmende(null, (a) => ctx.pousser((p, c) => pageAmende(p, c, a.id))) },
  { icone: 'attention', label: 'Déclarer un sinistre', action: () => ouvrirSinistre((s) => ctx.pousser((p, c) => pageSinistre(p, c, s.id))) },
]);

let vueMobile = 'amendes';
const filtreMobile = { amendes: 'a_designer', sinistres: 'en_cours' };

/** Amendes (140) et sinistres (141). */
function pageListe(page, ctx) {
  const o = ctx.options;
  const sous = h('span');
  const plus = boutonRond('plus', 'Ajouter', () => menuAjout(ctx), { taille: 20, trait: 2.5, noir: true });
  const corps = h('div fx col gap-14');
  let aFaire = o.nouveau;
  page.append(tetePage('Amendes et sinistres', sous, ctx.retour, plus), corps);
  async function charger() {
    let a;
    let s;
    let abo;
    try { [a, s, abo] = await avecSquelette(Promise.all([donnees.amendes(), donnees.sinistres(), donnees.abonnement().catch(() => null)]), () => { if (!corps.firstChild) remplir(corps, carteOs(4)); }); } catch {
      if (!ctx.signal.aborted) remplir(corps, blanche('', erreurChargement('les amendes et les sinistres', charger, 'p-36-26-28')));
      return;
    }
    if (ctx.signal.aborted) return;
    plus.disabled = Boolean(abo?.lectureSeule);
    sous.textContent = `${pluriel(a.totauxAnnee.nb, 'amende')}, ${pluriel(s.totauxAnnee.nb, 'sinistre')} en ${new Date().getFullYear()}`;
    const peindre = () => garderFocus(corps, () => {
      const sin = vueMobile === 'sinistres';
      const f = filtreMobile[vueMobile];
      const avecNb = (t, n) => (n ? `${t}\u00a0${n}` : t);
      const options = sin ? [['en_cours', avecNb('En cours', s.compteurs.en_cours)], ['declare', avecNb('À déclarer', s.compteurs.declare)], ['clos', avecNb('Clos', s.compteurs.clos)]]
        : [['a_designer', avecNb('À désigner', a.compteurs.a_designer)], ['designee', 'Désignées'], ['payee', 'Payées'], ['contestee', 'Contestées'], a.compteurs.classee ? ['classee', 'Classées'] : null].filter(Boolean);
      const l = (sin ? s.sinistres.filter((x) => dansFiltre(x, f)) : a.amendes.filter((x) => x.statut === f)).filter((x) => !o.conducteurId || (x.conducteur || x.conducteurPropose)?.id === o.conducteurId);
      const lignes = l.map((x) => { const [ton, texte] = sin ? etatSinistre(x) : etatAmende(x); const c = x.conducteur || x.conducteurPropose; return lignePage({
        gauche: sin ? app('sm a-sin w-42 h-42 r-13', 'app-sinistres') : icone(x, 'w-42 h-42 r-13'), titre: sin ? x.titre : `${court(x.infraction)} · ${montant(x.montantForfaitaireCentimes)}`,
        sous: [x.vehicule ? nomVehicule(x.vehicule) : x.plaqueLue || 'Véhicule', c ? nomCourt(c) : sin ? null : 'à choisir'].filter(Boolean).join(' · '), droite: h(`b ${ton} fw-650 fs-13 nw`, texte),
        onClick: () => ctx.pousser((p, cx) => (sin ? pageSinistre(p, cx, x.id) : pageAmende(p, cx, x.id))) }); });
      remplir(corps, h('div fn', choix([['amendes', 'Amendes'], ['sinistres', 'Sinistres']], vueMobile, (v) => { vueMobile = v; peindre(); }, { ...CHOIX_M(2), label: 'Vue' })), capsules(options, f, (v) => { filtreMobile[vueMobile] = v; peindre(); }),
        lignes.length ? cartePage('p-2-16', lignes, 'ml-50') : blanche('p-28-22-26 tc', !a.amendes.length && !s.sinistres.length ? [h('h3 fs-18 fw-700 ls-n0_02em mb-4', 'Aucune amende ni sinistre'), h('p c-3B3E45 lh-1_45', 'Photographiez ou glissez un avis de contravention\u00a0: il est lu tout seul et le conducteur est retrouvé. Pour un accident, déclarez un sinistre.')] : h('p c-3B3E45', sin ? 'Aucun sinistre.' : 'Aucune amende dans cette catégorie.')),
        !sin && f === 'a_designer' && lignes.length ? h('p fs-13 p-0-6 c-24344C', 'La date est la fin du délai de 45 jours pour désigner.') : null);
    });
    peindre();
    if (aFaire && !plus.disabled) { aFaire = false; menuAjout(ctx); }
  }
  charger();
  suivre(['sinistres', 'conducteurs', 'vehicules'], charger, ctx.signal);
}

/** Charge un dossier dans une page intérieure, avec son squelette et son erreur. */
function pageDossier(page, ctx, titre, lire, peindre) {
  let ferme = false;
  async function charger() {
    let d;
    let abo;
    try { [d, abo] = await avecSquelette(Promise.all([lire(), donnees.abonnement().catch(() => null)]), () => { if (!page.firstChild) page.append(tetePage(titre, null, ctx.retour), carteOs(5)); }); } catch (err) {
      if (!ctx.signal.aborted && !ferme) remplir(page, tetePage(titre, null, ctx.retour), blanche('', /INTROUVABLE|NOT_FOUND/.test(err?.code || '') ? h('p c-3B3E45 tc p-28-22-26', err.message) : erreurChargement('ce dossier', charger, 'p-36-26-28')));
      return;
    }
    if (!ctx.signal.aborted && !ferme) peindre(d, Boolean(abo?.lectureSeule));
  }
  charger();
  suivre(['sinistres', 'conducteurs'], charger, ctx.signal);
  return { charger, fin: () => { ferme = true; } };
}

/** Amende à désigner (142), désignée (145), payée ou contestée. */
function pageAmende(page, ctx, id, { action = null } = {}) {
  let aFaire = action;
  pageDossier(page, ctx, 'Amende', () => getAmende(id), ({ amende: a, rapprochement: rap, evenements, pieces }, lecture) => {
    const aDes = a.statut === 'a_designer';
    page.classList.toggle('pf-page-pleine', aDes);
    const [ton, etat] = etatLong(a, true);
    const des = a.statut === 'designee';
    const kpiM = (t, v) => h('div', h('div mut fs-13', t), h('div grand fs-22 mt-5', v));
    const voirAvis = ligneInfo('Avis', a.numeroAvis, 'mnh-46', a.aAvis ? ouvrirFichier(urlFichierAmende(a.id, 'avis')) : null);
    const infos = blanche('p-4-18', filets([a.lieu ? ligneInfo('Lieu', a.lieu.replace(/,.*$/, '')) : null, a.vitesse ? ligneInfo('Vitesse', a.vitesse) : null, voirAvis]));
    const tete = tetePage('Amende', `Avis du ${dateCourte(a.dateAvis)}`, ctx.retour);
    if (aDes) {
      const cands = rap?.candidats || [];
      const c = cands.length > 1 ? a.conducteur : conducteurRetenu(a, rap);
      const info = c ? cands.find((x) => x.conducteurId === c.id) : null;
      const choisirC = () => ctx.pousser((p, x) => pageConducteurs(p, x, a, rap));
      const designer = () => (c ? ouvrirDesigner(a, c.id) : choisirC());
      remplir(page, tete, blanche('p-18', h(`span ${ton} fw-650 fs-14`, etat), h('h2 fs-25 fw-700 ls-n0_03em m-2-0-10', sansSeuil(a.infraction)), h('div fx ac gap-10 mw0', plaqueAmende(a, 28), h('span nw', jourHeure(a.dateInfraction))), h('div h-14'),
        h('div gd gc-m3 gap-8', kpiM('Montant', montant(a.montantForfaitaireCentimes)), a.montantMinoreCentimes ? kpiM('Minoré', montant(a.montantMinoreCentimes)) : null, kpiM('Points', String(a.points ?? 0)))),
      cartePage('p-2-16', [lignePage(c ? { gauche: avatar(c, 'w-44 h-44 fs-15'), titre: `${nomCourt(c)} conduisait`, sous: phraseCourte(info) || a.raisonProposition || 'Conducteur sélectionné pour ce dossier.', onClick: lecture ? null : choisirC }
        : { gauche: app('sm a-con w-44 h-44 r-13', 'app-conducteurs'), titre: 'Choisir le conducteur', sous: cands.length > 1 ? `${cands.length} conducteurs ce jour-là` : null, droite: chevron(), onClick: lecture ? null : choisirC })]), infos,
      h('div mta fx col gap-10', bas('go', c ? `Désigner ${nomCourt(c)}` : 'Choisir le conducteur', designer, lecture), h('div gd gc-m2 gap-10', bas('cap', 'Payer', () => ouvrirPayer(a), lecture), bas('cap', 'Contester', () => ouvrirContester(a), lecture))));
      if (aFaire === 'designer' && !lecture) { aFaire = null; designer(); }
      return;
    }
    const x = a.contestation;
    const etapesM = etapesAmende(a, evenements, true);
    const prevenu = Boolean(a.conducteurPrevenuLe);
    const phrase = des ? `Il reçoit l’avis à son nom.${prevenu ? ' Il a été prévenu.' : ''}` : a.statut === 'payee' ? a.payeeMoyen : x ? [nomMotif(x.motif), x.explication].filter(Boolean).join(' · ') : null;
    remplir(page, tete, blanche('p-18', h(`span ${ton} fw-650 fs-14`, etat), h('h2 fs-25 fw-700 ls-n0_03em m-2-0-6', sansSeuil(a.infraction)), phrase ? h('p c-3B3E45 lh-1_45', phrase) : null, h('div h-12'),
      h('div gd gc-m3 gap-8', kpiM('Montant', montant(a.montantForfaitaireCentimes)), kpiM('Points', String(a.points ?? 0)), des ? kpiM('Entreprise', montant(0)) : a.statut === 'payee' ? kpiM('Payé', montant(a.payeeMontantCentimes)) : null)),
    etapesM.length ? blanche('p-18', frise(etapesM, { mobile: true, coche })) : null,
    a.conducteur ? cartePage('p-2-16', [lignePage({ gauche: avatar(a.conducteur, 'w-44 h-44 fs-15'), titre: nomCourt(a.conducteur), sous: a.vehicule ? nomVehicule(a.vehicule) : null, droite: chevron(), onClick: () => ctx.aller('conducteurs', { id: a.conducteur.id }) })]) : null, infos,
    a.aJustificatif || a.depenseId || pieces?.length ? blanche('p-4-18', filets([a.aJustificatif ? ligneInfo('Justificatif', a.justificatifNom || '', 'mnh-46', ouvrirFichier(urlFichierAmende(a.id, 'justificatif'))) : null,
      a.depenseId ? ligneInfo('Dépense', montant(a.payeeMontantCentimes), 'mnh-46', () => ctx.aller('couts', { depenseId: a.depenseId })) : null, ...(pieces || []).map((p) => ligneInfo('Pièce', p.nom, 'mnh-46', ouvrirFichier(urlFichierAmende(a.id, 'piece', p.id))))])) : null,
    a.statut === 'contestee' ? bas('cap', 'Payer', () => ouvrirPayer(a), lecture) : null);
  });
}

/** Choix du conducteur au téléphone : les conducteurs possibles, puis toute l'équipe. */
async function pageConducteurs(page, ctx, a, rap) {
  const corps = h('div fx col gap-14');
  page.append(tetePage('Conducteur', sansSeuil(a.infraction), ctx.retour), corps);
  const equipe = await avecSquelette(conducteursActifs(), () => remplir(corps, carteOs(4)));
  if (ctx.signal.aborted) return;
  const cands = rap?.candidats || [];
  const reste = equipe.filter((u) => !cands.some((c) => c.conducteurId === u.id));
  const ligne = (c, sous, propose = false) => lignePage({ gauche: avatar(c, 'w-44 h-44 fs-15'), titre: nomCourt(c), sous, droite: propose ? h('span pil k-b', 'Proposé') : chevron(), onClick: () => ouvrirDesigner(a, c.id, { apres: ctx.retour }) });
  remplir(corps, cands.length ? h('div fn', titreSection(cands.length > 1 ? titreCandidats(cands.length) : 'Conducteur proposé'), cartePage('p-2-16', cands.map((c) => ligne(personne(c), raisonCandidat(c), rap.propose?.conducteurId === c.conducteurId)), 'ml-50')) : null,
    reste.length ? h('div fn', titreSection(cands.length ? 'Choisir un autre conducteur' : 'Aucun conducteur trouvé automatiquement'), cartePage('p-2-16', reste.map((u) => ligne(u, 'Conducteur actif')), 'ml-50')) : null);
}

/** Avis photographié : lecture, puis vérification (143). */
async function pageAvis(page, ctx, fichier) {
  page.classList.add('pf-page-pleine');
  const tete = () => h('div fx ac rel jc mnh-44 fn', h('button cap abs x-0 h-44 r-22 p-0-17 mnw-44 jc fw-600', { onClick: ctx.retour }, 'Annuler'), h('div tc', h('h1 fs-17 fw-650', 'Nouvelle amende')));
  remplir(page, tete(), h('div f1 mnh-300 r-26 bg-w55 fx ac jc ovh', apercuAvis({ local: fichier, lecture: {} })), blanche('p-16-18', h('div fx ac gap-13 mw0', { role: 'status' }, ico('chargement', 22, null, 'tourne'), h('b fw-650 fs-16', 'Lecture de l’avis en cours…'))));
  let r = await lireAvis(fichier);
  if (ctx.signal.aborted) return;
  if (!r) { ctx.retour(); return; }
  const refs = await refsAmende().catch(() => null);
  if (ctx.signal.aborted) return;
  if (!refs) { toast('erreur', 'Impossible de charger les véhicules. Réessayez.'); ctx.retour(); return; }
  const corriger = () => ouvrirCorrectionAvis(r, (n) => { r = n; peindre(); });
  const enregistrer = (e) => {
    const p = formulaireAmende(refs, r).lire();
    if (!p) { corriger(); return; }
    occuper(e.currentTarget, async () => { try { const a = await enregistrerAmende(p); await ctx.retour(); ctx.pousser((pg, c) => pageAmende(pg, c, a.id)); } catch (err) { toast('erreur', err?.message || 'Impossible d’enregistrer l’amende.'); } });
  };
  function peindre() {
    const l = r.lecture;
    const c = personne(r.rapprochement?.propose);
    const absent = h('span amb', 'À compléter');
    const ligne = (nom, v) => ligneInfo(nom, v || absent.cloneNode(true), 'mnh-43', corriger);
    const plein = l.numeroAvis && l.dateInfraction && l.infraction && l.montantForfaitaireCentimes && l.dateAvis;
    const barreLim = r.lectureLimitee ? barrePhotos({ reserverHauteur: false, phrase: 'Remplissez les champs. L’avis est gardé.' }) : null;
    if (barreLim) ctx.signal?.addEventListener('abort', () => barreLim.detacher?.(), { once: true });
    remplir(page, tete(), h('div h-214 r-26 bg-w6 ovh fx jc as pt-20 fn', apercuAvis(r)), barreLim,
      blanche('p-4-18', h('div fx ac gap-8 mw0', h(`span ${plein && r.lueAutomatiquement && !r.lectureLimitee ? 'grn' : 'amb'} fw-650 fs-14 f1 p-10-0-4`, plein && r.lueAutomatiquement && !r.lectureLimitee ? 'Avis lu automatiquement' : 'À compléter')),
        filets([ligne('Infraction', sansSeuil(l.infraction)), ligne('Date', l.dateInfraction ? `${dateCourte(l.dateInfraction)} · ${heure(l.dateInfraction, true)}` : null), ligne('Montant', l.montantForfaitaireCentimes ? `${montant(l.montantForfaitaireCentimes)}${l.montantMinoreCentimes ? `, minoré ${montant(l.montantMinoreCentimes)}` : ''}` : null),
          ligne('Points', String(l.points ?? 0)), ligne('Véhicule', r.vehicule ? plaque(r.vehicule, 22) : null)])),
      c ? cartePage('p-0-16', [lignePage({ gauche: avatar(c, 'w-42 h-42 fs-15'), titre: `${nomCourt(c)} conduisait`, sous: phraseCourte(c) })]) : null, h('div mta', bas('go', plein ? 'Enregistrer' : 'Compléter', plein ? enregistrer : corriger)));
  }
  peindre();
}

/** Sinistre en cours (147), à déclarer (148) ou clos. */
function pageSinistre(page, ctx, id) {
  pageDossier(page, ctx, 'Sinistre', () => getSinistre(id), ({ sinistre: s, etapes, fichiers, assureur: ass }, lecture) => {
    const clos = s.statut === 'clos';
    const aDeclarer = s.statut === 'declare';
    page.classList.toggle('pf-page-pleine', !clos);
    const kpiM = (t, v, ton = '') => h('div', h('div mut fs-13', t), h(`div grand ${ton} fs-22 mt-5`, v));
    const d = dateDe(s.dateSinistre);
    const jour = joursEntre(d, new Date()) === 0 ? `Aujourd’hui, ${heure(d, true)}` : aDeclarer ? `${dateCourte(d)}, ${heure(d, true)}` : dateCourte(d);
    const vehicule = h('div fx ac gap-10 mw0', plaque(s.vehicule, 28), h('span nw ovh ell', [s.vehicule.modele, s.conducteur ? nomCourt(s.conducteur) : null].filter(Boolean).join(' · ')));
    const tete = tetePage('Sinistre', jour, ctx.retour);
    const tiers = lireTiers(s.tiersInfo);
    const suivi = blanche('p-18', frise(etapesSinistre(s, etapes, true), { mobile: true, coche }));
    const contacts = ass?.nom ? h('div gd gc-m2 gap-10 fn', ass.telephone ? h(`a cap ${GROS}`, { href: lienTel(ass.telephone) }, 'Appeler') : null, ass.email ? h(`a cap ${GROS}`, { href: lienEcrire(s, ass) }, 'Écrire') : null) : null;
    const carteAssureur = h('div fn', titreSection('Assureur de la flotte'), ass?.nom ? cartePage('p-2-16', [ligneInfo('Assureur', ass.nom, 'mnh-50'), ass.contrat ? ligneInfo('Contrat', ass.contrat, 'mnh-50') : null].filter(Boolean), 'ml-50')
      : cartePage('p-2-16', [ligneInfo('Assureur', 'Compléter', 'mnh-50', () => ctx.aller('reglages', { section: 'sinistres' }))]));
    const completer = clos ? null : bas('cap', 'Compléter', () => ouvrirCompleter(s), lecture);
    const suite = [
      blanche('p-4-18', filets([ligneInfo('Responsabilité', nomResponsabilite(s.responsabilite)), s.lieu ? ligneInfo('Lieu', s.lieu) : null, s.blesses ? ligneInfo('Des blessés', 'Oui') : null, s.numeroDossier ? ligneInfo('N° de dossier', s.numeroDossier) : null,
        s.tiersInfo ? h('div fx ac gap-10 mnh-50', h('span f1 mw0', h('span mut fs-13 db', 'Tiers'), h('b fw-600', [tiers.nom, tiers.sous].filter(Boolean).join(' · ') || tiers.plaque)), tiers.plaque ? plaque({ plaque: tiers.plaque }, 22) : null) : null,
        s.description ? h('div p-10-0', h('span mut fs-13 db', 'Description'), h('span lh-1_45', s.description)) : null])),
      fichiers.length ? h('div fn', titreSection('Photos et constat'), blanche('p-16-18', vignettesFichiers(fichiers))) : null, completer];
    if (aDeclarer) {
      remplir(page, h('div premier-ecran', tete, blanche('p-18', h('h2 fs-25 fw-700 ls-n0_03em m-0-0-10', s.titre), vehicule, h('div r-18 bg-FCE9EA p-13-15 mt-14', h('b fw-650 db c-A80F1C', `À déclarer à l’assureur avant ${avant(s.dateLimiteAssureur)}`), h('span fs-14', delaiTexte(s)))), carteAssureur, contacts,
        ass?.email ? h('p fs-13 p-0-6 c-24344C', '« Écrire » prépare un e-mail avec les photos et le constat.') : null, h('div mta', bas('go', 'C’est déclaré', () => ouvrirDeclare(s, ass), lecture))),
      ...suite, h('div gd gc-m2 gap-10 fn', bas('cap', 'Ajouter une étape', () => ouvrirEtape(s), lecture), bas('cap', 'Clore', () => ouvrirClore(s), lecture)), suivi);
      return;
    }
    const [ton, etat] = clos ? ['grn', `Clos le ${dateCourte(s.clotureLe)}`] : ['blu', 'Chez l’assureur'];
    const haut = blanche('p-18', h(`span ${ton} fw-650 fs-14`, etat), h('h2 fs-25 fw-700 ls-n0_03em m-2-0-10', s.titre), vehicule, h('div h-14'), h('div gd gc-m2 gap-8', clos ? [kpiM('Réparations', montant(s.coutReparationsCentimes)), kpiM('Reste à charge', montant(s.resteAChargeCentimes), s.resteAChargeCentimes ? 'red' : '')] : [kpiM('Franchise', montant(s.franchiseCentimes ?? ass?.franchiseCentimes ?? null)), kpiM('Devis', montant(s.devisCentimes))]));
    if (clos) { remplir(page, tete, haut, suivi, ...suite, s.depenseId ? bas('cap', 'Ouvrir la dépense', () => ctx.aller('couts', { depenseId: s.depenseId })) : null); return; }
    remplir(page, h('div premier-ecran', tete, haut, suivi, h('div mta fn', h('div gd gc-m2 gap-10', bas('cap', 'Ajouter une étape', () => ouvrirEtape(s), lecture), bas('go', 'Clore', () => ouvrirClore(s), lecture)))), carteAssureur, contacts, ...suite);
  });
}
