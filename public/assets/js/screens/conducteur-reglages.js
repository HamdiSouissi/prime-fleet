// Réglages du conducteur (202, 229) et changement de mot de passe (277, 292).
import { changePassword, saveConducteurReglages, setCsrf } from '../api.js';
import { isMobileViewport } from '../breakpoints.js';
import { suivre } from '../donnees.js';
import { GROS, titreSection } from '../fiches.js';
import { abonnerAppareil } from '../notifications-push.js';
import { boutonRond, titrePage } from '../poche.js';
import { canInstallAndroid, isIosSafari, isStandalone } from '../pwa.js';
import { avatar, avecSquelette, erreurChargement, feux, h, hr, ico, interrupteur, os, remplir, toast } from '../ui.js';
import { champ } from './auth.js';
import { pageInstallation } from './conducteur-accueil.js';
import { mes } from './conducteur-donnees.js';
import { feuille } from './sinistres-feuilles.js';

const EMAILS = [
  ['emailRappelKm', 'Rappel du kilométrage', (r) => `Après ${r.rappelKmJours || 3} jours sans saisie`], ['emailReponsesAnomalies', 'Réponses à mes signalements', () => null], ['emailEcheances', 'Mes échéances', () => 'Permis, visite médicale'],
];
/** Enregistré tout de suite ; activer un rappel propose aussi les notifications du téléphone. */
const bascule = (d, cle, label) => interrupteur(Boolean(d.preferences[cle]), async (v) => {
  if (v) abonnerAppareil();
  await saveConducteurReglages({ [cle]: v });
  d.preferences[cle] = v;
}, label);
const REGLE = (v) => v.length >= 12 && /\p{L}/u.test(v) && /\d/.test(v);

/** « Changer mon mot de passe » (277, 292). */
export function ouvrirMotDePasse() {
  const mobile = isMobileViewport();
  const actuel = champ('Mot de passe actuel', { type: 'password', autocomplete: 'current-password', data: { focus: '1' } });
  const nouveau = champ('Nouveau mot de passe', { type: 'password', autocomplete: 'new-password' }, true);
  const confirme = champ(mobile ? 'Confirmer' : 'Confirmer le nouveau mot de passe', { type: 'password', autocomplete: 'new-password' });
  actuel.verifier((v) => (v ? '' : 'Indiquez votre mot de passe actuel.'));
  nouveau.verifier((v) => (REGLE(v) ? '' : 'Le mot de passe doit contenir au moins 12 caractères, une lettre et un chiffre.'));
  confirme.verifier((v) => (v === nouveau.valeur ? '' : 'Les deux mots de passe ne correspondent pas.'));
  feuille({
    titre: 'Changer mon mot de passe', largeur: 'w-480', haute: 'haute-614', action: 'Enregistrer', focus: true, modifie: () => [actuel, nouveau, confirme].some((c) => c.valeur !== ''), defaut: 'Impossible d’enregistrer le mot de passe.',
    champs: { current_password: actuel, new_password: nouveau, password: nouveau },
    corps: [h('div fx col gap-14', actuel.el, nouveau.el, confirme.el), h(`div mut ${mobile ? 'fs-13_5' : ''}`, '12 caractères minimum, avec une lettre et un chiffre.')],
    enregistrer: {
      lire() {
        const e = [[actuel, actuel.valeur ? '' : 'Indiquez votre mot de passe actuel.'], [nouveau, REGLE(nouveau.valeur) ? '' : 'Le mot de passe doit contenir au moins 12 caractères, une lettre et un chiffre.'], [confirme, confirme.valeur === nouveau.valeur ? '' : 'Les deux mots de passe ne correspondent pas.']];
        e.forEach(([c, t]) => c.erreur(t));
        const premier = e.find(([, t]) => t);
        if (premier) {
          premier[0].input.focus();
          toast('erreur', premier[1]);
        }
        return premier ? null : {};
      },
      async envoyer() { const r = await changePassword(actuel.valeur, nouveau.valeur); if (r?.csrf) setCsrf(r.csrf); },
      apres: () => toast('reussite', 'Mot de passe enregistré'),
    },
  });
}

// ------------------------------------------------------------------ Ordinateur (202)

export function renderReglagesConducteurDesktop(win, ctx) {
  const gauche = h('div abs x-0 y-0 bt-0 w-560 p-15-18-0 fx col');
  const droite = h('div abs x-560 rt-0 y-0 bt-0 bg-F6F7FA sh-n1-0-0-n08 p-24-30-0 fx col gap-14 defile-y defile');
  remplir(win, gauche, droite);
  const carte = (titre, ...lignes) => h('div bg-fff r-18 sh-carte p-13-16-5 fn', h('div fx ac gap-8 mw0 mb-4', h('h2 fs-14 fw-650 f1', titre)), lignes.map((l, i) => [i ? hr() : null, l]));
  const ligne = (haut, titre, sous, action, avant = null) => h(`div fx ac gap-12 ${haut}`, avant, h('span f1 mw0', h('b db fw-600 fs-13_5', titre), sous ? h('span mut fs-12', sous) : null), h('span fw-600 nw fx ac gap-10', action));
  const moi = () => [h('div fx ac mnh-36 gap-14 p-0-4', feux(''), h('h1 fs-20 fw-700 ls-n0_025em f1', 'Réglages')),
    h('div p-26-8 fx ac gap-16', avatar(ctx.user, 'w-64 h-64 fs-22'), h('div mw0', h('b fw-650 db fs-20', `${ctx.user.prenom} ${ctx.user.nom}`), h('div mut fs-14 nw ovh ell', ctx.user.email)))];
  async function charger() {
    try {
      const d = await avecSquelette(mes.reglages(), () => { remplir(gauche, moi(), os('h-110 r-18')); remplir(droite, os('h-210 r-18'), os('h-160 r-18')); });
      if (ctx.signal.aborted) return;
      const g = d.gestionnaire;
      remplir(gauche, moi(), g ? carte('Mon gestionnaire', ligne('mnh-62', g.prenom, g.entrepriseNom, g.telephone ? h('a soft ifx ac', { href: `tel:${g.telephone}` }, 'Appeler') : null, avatar(g, 'w-38 h-38 fs-13'))) : null);
      remplir(droite, carte('E-mails', ...EMAILS.map(([cle, titre, sous]) => ligne('mnh-56', titre, sous(d.reglagesEntreprise), bascule(d, cle, titre)))),
        carte('Compte', ligne('mnh-54', 'Mot de passe', null, h('button soft', { onClick: ouvrirMotDePasse }, 'Changer')), ligne('mnh-60', 'Session', 'Fermer la session sur cet appareil', h('button b d h-36 r-18 fs-13_5 p-0-16', { onClick: ctx.seDeconnecter }, 'Se déconnecter'))));
    } catch { if (!ctx.signal.aborted) remplir(droite, erreurChargement('vos réglages', () => { mes.vider(); charger(); }, 'f1')); }
  }
  charger();
  suivre(['reglages-conducteur'], charger, ctx.signal);
}

// ------------------------------------------------------------------ Téléphone (229)

export function renderReglagesConducteurMobile(page, ctx) {
  page.classList.add('pf-gap-12');
  const carte = (...lignes) => h('div wd r-26 bg-w95 fn p-2-16', lignes.filter(Boolean).map((l, i) => [i ? hr() : null, l]));
  const groupe = (titre, ...e) => h('div fn', titreSection(titre), carte(...e));
  const installer = () => ctx.pousser((q, x) => { pageInstallation(q, x, x.retour); q.prepend(h('div fn', boutonRond('chevron-gauche', 'Retour', x.retour))); });
  async function charger() {
    const haut = titrePage('Réglages', null);
    try {
      const d = await avecSquelette(mes.reglages(), () => !page.childElementCount && remplir(page, haut, os('h-68 r-26'), os('h-100 r-26'), os('h-190 r-26')));
      if (ctx.signal.aborted) return;
      const g = d.gestionnaire;
      const peutInstaller = !isStandalone() && (isIosSafari() || canInstallAndroid());
      remplir(page, haut, carte(h('div fx ac gap-12 mnh-64', avatar(ctx.user, 'w-46 h-46 fs-16'), h('span f1 mw0', h('b fw-650 db nw ovh ell', `${ctx.user.prenom} ${ctx.user.nom}`), h('span mut fs-13 db nw ovh ell mt-2', ctx.user.email)))),
        g ? groupe('Mon gestionnaire', h('div fx ac gap-12 mnh-64', avatar(g, 'w-40 h-40 fs-14'), h('div f1 mw0', h('b fw-650 db', g.prenom), h('div mut fs-13', g.entrepriseNom)), g.telephone ? h('a soft ifx ac h-38 r-19 p-0-16', { href: `tel:${g.telephone}` }, 'Appeler') : null)) : null,
        groupe('E-mails', ...EMAILS.map(([cle, titre, sous]) => { const s = sous(d.reglagesEntreprise); return h(`div fx ac gap-10 ${s ? 'mnh-56' : 'mnh-48'}`, h('span f1 mw0', titre, s ? h('span mut db fs-13', s) : null), bascule(d, cle, titre)); })),
        carte(peutInstaller ? h('button fx ac gap-10 mnh-46 w100 tl', { onClick: installer }, h('span f1 mw0', 'Application'), h('b fw-600 nw tr blu', 'Installer')) : isStandalone() || d.preferences.pwaInstalleeLe ? h('div fx ac gap-10 mnh-46', h('span f1 mw0', 'Application'), h('b fw-600 nw tr', 'Installée')) : null,
          h('button fx ac gap-10 mnh-46 w100 tl', { onClick: ouvrirMotDePasse }, h('span f1 mw0', 'Mot de passe'), h('span mut fx mr-n4', ico('chevron-droite', 14, 2.4)))),
        h(`button cap ${GROS} c-A80F1C`, { onClick: ctx.seDeconnecter }, 'Se déconnecter'));
    } catch { if (!ctx.signal.aborted) remplir(page, haut, erreurChargement('vos réglages', () => { mes.vider(); charger(); }, 'wd r-26 p-26'), h(`button cap ${GROS} c-A80F1C`, { onClick: ctx.seDeconnecter }, 'Se déconnecter')); }
  }
  charger();
  window.addEventListener('pf:pwa-install-available', charger, { signal: ctx.signal });
}
