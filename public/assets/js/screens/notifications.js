// Centre de notifications : panneau du bureau (019), page du téléphone (022) et bannières (018).
import { Bulle, REGLAGES } from '../mouvement.js';
import { lireNotifications, listNotifications } from '../api.js';
import { suivre } from '../donnees.js';
import { abonnerAppareil } from '../notifications-push.js';
import { boutonRond } from '../poche.js';
import { avecSquelette, banniere, carteNotification, dateCourte, dateDe, erreurChargement, h, heure, ilYa, joursEntre, ligneOs, majuscule, pluriel, remplir, segment, toast } from '../ui.js';

const CONDUCTEURS = ['facture', 'anomalie', 'releve', 'km_absent', 'sinistre'];
const ICONES = { facture: ['a-fac', 'app-factures'], anomalie: ['a-sin', 'app-sinistres'], releve: ['a-veh', 'ico-kilometrage'], km_absent: ['a-veh', 'ico-kilometrage'], amende: ['a-sin', 'app-sinistres'], sinistre: ['a-sin', 'app-sinistres'] };
const ECHEANCES = { controle_technique: ['a-ech', 'app-echeances'], assurance: ['a-fac', 'ico-assurance'], entretien: ['a-con', 'ico-entretien'], pneus: ['a-pne', 'ico-pneu'], permis: ['a-cou', 'ico-permis'], equipements: ['a-reg', 'ico-valide'] };

/** Écran concerné par une notification. */
function ouvrir(n, aller) {
  if (n.type === 'echeance') aller('echeances', { id: n.objetId });
  else if (n.type === 'facture') aller('couts', { vue: 'factures', factureId: n.objetId });
  else if (n.type === 'amende') aller('sinistres', { amendeId: n.objetId });
  else if (n.type === 'sinistre') aller('sinistres', { sinistreId: n.objetId });
  else if (n.type === 'anomalie') import('./activite.js').then((m) => m.ouvrirAnomalie(n.objetId, { aller, pousser: aller.pousser }));
  else aller('accueil', { vue: 'activite' });
}

/** Contenu d'une carte : catégorie, couleur, icône et boutons. */
function carte(n, aller, { recue = false, plusTard = null } = {}) {
  const j = n.donnees?.jours;
  const k = n.donnees?.kmRestants;
  const [categorie, ton] = n.urgent ? ['Urgent', 'red'] : {
    facture: ['Facture à vérifier', 'amb'], anomalie: ['Anomalie', 'amb'], releve: ['Relevé', 'blu'], km_absent: ['Relevé', 'blu'], amende: ['Amende', 'amb'], sinistre: ['Sinistre', 'amb'],
    echeance: [j === 0 ? 'Aujourd’hui' : j === 1 ? 'Demain' : j > 1 ? `Dans ${pluriel(j, 'jour')}` : k !== null && k !== undefined ? `Dans ${pluriel(Math.max(0, k), 'km', 'km')}` : 'Échéance', 'amb'],
  }[n.type];
  const c = { icone: n.type === 'echeance' ? (n.urgent && n.donnees.categorie === 'controle_technique' ? ECHEANCES.controle_technique : ECHEANCES[n.donnees.categorie] || ECHEANCES.equipements) : ICONES[n.type], categorie, ton, urgent: n.urgent, titre: n.titre, texte: n.texte, heure: recue ? ilYa(n.le) : heure(n.le), ouvrir: () => ouvrir(n, aller), actions: [] };
  if (n.aTraiter && n.urgent && n.type === 'echeance') c.actions = [{ label: 'Prendre rendez-vous', action: () => aller('echeances', { id: n.objetId, action: 'rdv' }) }, plusTard ? { label: 'Plus tard', action: plusTard } : { label: 'Reporter', action: () => aller('echeances', { id: n.objetId, action: 'reporter' }) }];
  if (n.aTraiter && n.type === 'facture') c.actions = [{ label: 'Valider', action: () => aller('couts', { vue: 'factures', factureId: n.objetId, valider: true }) }, { label: 'Ouvrir', action: () => ouvrir(n, aller) }];
  return c;
}

/** Relevés d'un même jour passé : une seule carte empilée (019). */
function pileReleves(liste, aller, mobile) {
  const noms = [...new Set(liste.map((n) => n.donnees.nom).filter(Boolean))];
  const texte = noms.length > 1 ? `${noms.slice(0, 3).slice(0, -1).join(', ')} et ${noms.length > 3 ? `${noms.length - 2} autres` : noms[noms.length - 1]}` : noms[0] || '';
  const c = carteNotification({ icone: ICONES.releve, categorie: 'Relevés', ton: 'blu', heure: heure(liste[0].le), titre: `${liste.length} kilométrages saisis`, texte, ouvrir: () => aller('accueil', { vue: 'activite' }) }, { mobile });
  c.classList.add('pf-bg-fff');
  return h('div rel pb-14 fn', h('span abs x-26 rt-26 bt-0 h-40 r-20 bg-w45'), h('span abs x-13 rt-13 bt-7 h-40 r-21 bg-w72 sh-v7'), c);
}

/** Liste filtrée, groupée par jour. */
function corpsListe(data, filtre, aller, mobile) {
  const garde = data.notifications.filter((n) => filtre === 'toutes' || (filtre === 'urgent' ? n.urgent : filtre === 'conducteurs' ? CONDUCTEURS.includes(n.type) : n.type === 'echeance'));
  const jours = new Map();
  garde.forEach((n) => { const j = n.le.slice(0, 10); if (!jours.has(j)) jours.set(j, []); jours.get(j).push(n); });
  const nomJour = (j) => { const e = joursEntre(dateDe(j), new Date()); return e === 0 ? 'Aujourd’hui' : e === 1 ? 'Hier' : majuscule(dateCourte(j, { jour: true })); };
  if (!garde.length) return h('p tc c-3B3E45 lh-1_45 p-28-22-26', filtre === 'toutes' ? 'Aucune notification' : 'Aucune notification dans ce filtre');
  return [...jours].map(([j, liste], rang) => {
    const passe = nomJour(j) !== 'Aujourd’hui';
    const releves = passe ? liste.filter((n) => n.type === 'releve') : [];
    const groupe = releves.length > 1;
    const vus = groupe ? liste.filter((n) => n.type !== 'releve') : [...liste];
    if (!passe) vus.sort((a, b) => Number(b.urgent) - Number(a.urgent));
    return [mobile && rang === 0 && !passe ? null : h('div fx jb ac p-4-8-0 fs-14_5 fw-650 fn', nomJour(j)),
      vus.map((n) => { const c = carteNotification(carte(n, aller), { mobile }); if (n.lue) c.classList.add('pf-lue'); c.classList.add('pf-fn'); return c; }),
      groupe ? pileReleves(releves, aller, mobile) : null];
  });
}

const compte = (data, f) => data.notifications.filter((n) => !n.lue && (f === 'urgent' ? n.urgent : f === 'conducteurs' ? CONDUCTEURS.includes(n.type) : true)).length;
const avecNombre = (texte, n) => (n ? `${texte} · ${n}` : texte);

/** Panneau du bureau, ouvert par l'heure de la barre de menus (019). */
export function ouvrirCentre(ancre, aller) {
  if (document.querySelector('.pf-centre:not(.is-sortie)')) return;
  document.querySelector('.pf-centre.is-sortie')?.remove();
  let filtre = 'toutes';
  let data = null;
  const barre = h('div fx fn');
  const liste = h('div f1 mh0 fx col gap-11 defile-libre');
  const pied = h('span fs-12_5 c-3B3E45');
  const voile = h('div centre mac');
  const vers = (id, o) => { fermer(); aller(id, o); };
  const panneau = h('aside glass abs rt-12 y-40 bt-12 w-432 r-32 p-20-16-16 bg-v9 backdr-v1 sh-v5 fx col gap-11', { 'aria-label': 'Centre de notifications', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' },
    h('div fx ac jb p-0-4-0-8 fn', h('h1 fs-23 fw-700 ls-n0_03em', 'Notifications'), h('span cap', h('button', {
      onClick: async () => { try { await lireNotifications(); charger(); } catch (err) { toast('erreur', err?.message || 'Enregistrement impossible'); } },
    }, 'Tout marquer comme lu'))),
    barre, liste,
    h('div fx jb ac p-0-8 fn', pied, h('button blu fw-600 h-30', { onClick: () => vers('reglages', { section: 'rappels' }) }, 'Régler les notifications')));
  const ferme = new AbortController();
  function fermer() {
    if (ferme.signal.aborted) return;
    ferme.abort();
    voile.classList.add('is-sortie');
    voile.style.pointerEvents = 'none';
    voile.inert = true;
    bulle.fermer().then(() => voile.remove());
    ancre?.setAttribute('aria-expanded', 'false');
    if (ancre?.isConnected) ancre.focus({ preventScroll: true });
  }
  const peindre = () => {
    remplir(barre, segment([['toutes', 'Toutes'], ['urgent', avecNombre('Urgent', data.notifications.filter((n) => n.urgent).length)], ['conducteurs', 'Conducteurs'], ['echeances', 'Échéances']], filtre, (v) => { filtre = v; remplir(liste, corpsListe(data, filtre, vers, false)); }, { label: 'Filtrer les notifications' }));
    pied.textContent = `Rappels par e-mail à ${String(data.heureRappels).replace(/^0/, '')}`;
    remplir(liste, corpsListe(data, filtre, vers, false));
  };
  async function charger() {
    try {
      const d = await avecSquelette(listNotifications(), () => { if (!data) remplir(liste, Array.from({ length: 5 }, () => ligneOs())); });
      if (ferme.signal.aborted) return;
      data = d;
      peindre();
    } catch {
      if (!ferme.signal.aborted && !data) remplir(liste, erreurChargement('les notifications', charger, ''));
    }
  }
  const dim = h('div dim bg-v8', { onClick: fermer });
  const bulle = new Bulle(panneau, { de: 0.82, origine: '100% 0', voir: (p) => { if (p >= 1) dim.style.removeProperty('opacity'); else dim.style.opacity = String(p); } });
  voile.append(dim, panneau);
  (document.getElementById('app') || document.body).appendChild(voile);
  bulle.ouvrir(REGLAGES.menu);
  ancre?.setAttribute('aria-expanded', 'true');
  panneau.focus({ preventScroll: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); return; }
    if (e.key !== 'Tab') return;
    const f = [...panneau.querySelectorAll('button:not(:disabled)')];
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
  }, { capture: true, signal: ferme.signal });
  charger();
}

/** Page du téléphone (022). */
export function pageNotifications(page, ctx) {
  abonnerAppareil();
  let filtre = 'toutes';
  let data = null;
  page.classList.add('pf-p-52-12-110', 'pf-gap-10');
  const barre = h('div fx fn defile-x');
  const liste = h('div fx col gap-10');
  const aller = (id, o) => ctx.aller(id, o);
  aller.pousser = ctx.pousser;
  const bas = h('div fx jb ac p-0-8 fn');
  const seg = 'h-36 r-18 fs-14';
  const peindre = () => {
    remplir(barre, segment([['toutes', avecNombre('Toutes', compte(data, 'toutes'))], ['urgent', avecNombre('Urgent', data.notifications.filter((n) => n.urgent).length)], ['conducteurs', avecNombre('Conducteurs', compte(data, 'conducteurs'))]], filtre, (v) => { filtre = v; remplir(liste, corpsListe(data, filtre, aller, true)); }, { classes: 'h-44 r-22 p-4', bouton: seg, label: 'Filtrer les notifications' }));
    remplir(liste, corpsListe(data, filtre, aller, true));
    remplir(bas, h('button blu fw-600 mnh-44', { onClick: async () => { try { await lireNotifications(); charger(); } catch (err) { toast('erreur', err?.message || 'Enregistrement impossible'); } } }, 'Tout marquer comme lu'), h('button blu fw-600 mnh-44', { onClick: () => ctx.aller('reglages', { section: 'rappels' }) }, 'Régler les notifications'));
  };
  async function charger() {
    try {
      const d = await avecSquelette(listNotifications(), () => { if (!data) remplir(liste, h('div wd r-26 p-2-16 bg-w95 fn', { 'aria-busy': 'true' }, Array.from({ length: 5 }, () => ligneOs('h-72 gap-12')))); });
      if (ctx.signal.aborted) return;
      data = d;
      peindre();
    } catch {
      if (!ctx.signal.aborted && !data) remplir(liste, h('div wd r-26 bg-w95 fn p-28-22-26', erreurChargement('les notifications', charger, '')));
    }
  }
  page.append(h('div fx ac jb p-0-4-0-8 fn', h('h1 fs-32 fw-700 ls-n0_035em', 'Notifications'), boutonRond('croix', 'Fermer', ctx.retour, { taille: 18, trait: 2.5 })), barre, liste, bas);
  charger();
  suivre(['echeances', 'couts', 'activite', 'sinistres'], charger, ctx.signal);
}

/** Montre une bannière à chaque événement reçu pendant que l'application est ouverte (018). */
export function surveillerNotifications(aller, signal) {
  let connues = null;
  const relire = async () => {
    if (document.hidden || !navigator.onLine) return;
    try {
      const { notifications } = await listNotifications();
      if (signal.aborted) return;
      const nouvelles = connues ? notifications.filter((n) => !connues.has(n.id) && !n.lue) : [];
      connues = new Set(notifications.map((n) => n.id));
      if (!nouvelles.length) return;
      nouvelles.sort((a, b) => Number(b.urgent) - Number(a.urgent)).slice(0, 3).forEach((n) => banniere(carte(n, aller, { recue: true, plusTard: () => {} })));
      window.dispatchEvent(new CustomEvent('pf:activite-changed'));
    } catch { /* prochaine relecture */ }
  };
  relire();
  const minuteur = setInterval(relire, 60000);
  document.addEventListener('visibilitychange', relire, { signal });
  signal.addEventListener('abort', () => clearInterval(minuteur), { once: true });
}
