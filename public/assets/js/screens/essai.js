// Essai terminé : feuille du bureau (236) et écran du téléphone (241).
import { isMobileViewport } from '../breakpoints.js';
import { app, dateLongue, h, nombre, occuper, ouvrirVoile, toast } from '../ui.js';
import { telechargerExportZip } from './reglages-abonnement.js';

let ouverte = null;

/** Montre « Votre essai est terminé » ; choisir ouvre les forfaits. */
export function ouvrirEssaiTermine(abo, choisir) {
  if (ouverte) return;
  const suppression = abo?.suppressionPrevueLe ? `Sans forfait, les données sont supprimées le ${dateLongue(abo.suppressionPrevueLe, { jour: false })}.` : null;
  const fermer = (suite) => () => { ouverte.fermer(); suite?.(); };
  const exporter = h('button lk fs-inherit', { onClick: (e) => occuper(e.currentTarget, async () => { try { await telechargerExportZip(); } catch (err) { toast('erreur', err?.message || 'Export impossible.'); } }) }, 'Exporter mes données');
  const n = abo?.vehiculesActifs ?? 0;
  if (isMobileViewport()) {
    const gros = 'h-52 r-26 fs-16 fw-600 w100 fn jc';
    const ecran = h('section ecran-plein p-52-16-24 fx col gap-14 fs-15', { 'aria-label': 'Votre essai est terminé' },
      h('div f1 fx col jc', h('div wd r-26 bg-w95 fn p-28-22-26', h('div fx col ac tc', app('a-con w-72 h-72 r-22', 'ico-carte'), h('h1 fs-25 fw-700 ls-n0_03em m-17-0-7', 'Votre essai est terminé'),
        h('p c-3B3E45 lh-1_45', 'Vos véhicules, conducteurs et documents sont gardés. Choisissez un forfait pour tout reprendre.')))),
      h('div fx col gap-10', h(`button go ${gros}`, { onClick: fermer(choisir) }, 'Choisir un forfait'), h(`button cap ${gros}`, { onClick: fermer() }, 'Consulter en lecture seule'), suppression ? h('p fs-13 tc bal c-fff', suppression) : null));
    ouverte = ouvrirVoile(ecran, { onFermer: () => { ouverte = null; } });
    return;
  }
  const al = h('section al w-520', { 'aria-label': 'Votre essai est terminé' }, app('a-con w-60 h-60 r-18', 'ico-carte'), h('h2 m-18-0-8 fs-21', 'Votre essai est terminé'),
    h('p mb-8', `${n > 1 ? `Vos ${nombre(n)} véhicules` : 'Votre véhicule'}, vos conducteurs et vos documents sont gardés. Choisissez un forfait pour reprendre là où vous en étiez : rappels, saisies des conducteurs et lecture des factures repartent aussitôt.`),
    h('div mut mt-6', suppression, suppression ? ' ' : null, exporter),
    h('div gd gc-x2 gap-10 mt-16', h('button b', { onClick: fermer() }, 'Consulter en lecture seule'), h('button b k', { data: { principal: '1' }, onClick: fermer(choisir) }, 'Choisir un forfait')));
  ouverte = ouvrirVoile(al, { onFermer: () => { ouverte = null; } });
}
