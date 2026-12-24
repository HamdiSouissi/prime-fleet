// Plus (281) : le reste de l'application sur téléphone.
import { getCouts, listAnomalies } from '../api.js';
import { donnees, suivre } from '../donnees.js';
import { titrePage } from '../poche.js';
import { app, avatar, euros, h, hr, ico, pluriel, remplir } from '../ui.js';

export function renderPlusMobile(page, ctx) {
  const carte = h('div wd r-26 p-2-16 bg-w95 fn');
  const ligne = ([couleur, icone, titre, detail, nombre, action]) => h('button fx ac gap-13 mnh-66 w100 tl', { onClick: action },
    app(`sm ${couleur} w-42 h-42 r-13`, icone), h('span f1', h('b fw-650 db fs-16', titre), h('span mut fs-13_5', detail)),
    nombre ? h('span pil k-r', nombre) : null, h('span mut fx', ico('chevron-droite', 14, 2.4)));
  const peindre = ({ couts = null, factures = 0, amendes = 0, sinistres = 0, anomalies = null } = {}) => remplir(carte, [
    ['a-cou', 'app-couts', 'Coûts', couts === null ? 'Ce mois' : `${euros(couts, false)} ce mois`, 0, () => ctx.aller('couts', { depuis: 'plus' })],
    ['a-fac', 'app-factures', 'Factures', factures ? 'À vérifier' : 'Toutes les factures', factures, () => ctx.aller('couts', { vue: 'factures' })],
    ['a-sin', 'app-sinistres', 'Amendes et sinistres', [amendes ? `${amendes} à désigner` : null, sinistres ? `${sinistres} en cours` : null].filter(Boolean).join(', ') || 'Rien à traiter', amendes, () => ctx.aller('sinistres', { depuis: 'plus' })],
    ['a-veh', 'ico-kilometrage', 'Activité des conducteurs', anomalies ? pluriel(anomalies, 'anomalie ouverte', 'anomalies ouvertes') : 'Aucune anomalie ouverte', 0, () => ctx.aller('accueil', { vue: 'activite' })],
    ['a-reg', 'app-reglages', 'Réglages', 'Entreprise, rappels, abonnement', 0, () => ctx.aller('reglages', { depuis: 'plus' })],
  ].map((l, i) => [i ? hr('ml-55') : null, ligne(l)]));

  const charger = async () => {
    const [c, f, a, s, n] = await Promise.all([getCouts({ periode: 'mois' }), donnees.factures(), donnees.amendes(), donnees.sinistres(), listAnomalies()].map((p) => p.catch(() => null)));
    if (ctx.signal.aborted) return;
    peindre({
      couts: c?.totalCentimes ?? null, factures: f?.compteurs?.aVerifier ?? 0, amendes: a?.compteurs?.a_designer ?? 0, sinistres: s?.compteurs?.en_cours ?? 0,
      anomalies: (n?.anomalies || []).filter((x) => x.statut !== 'reglee').length,
    });
  };
  peindre();
  page.append(titrePage('Plus', ctx.entreprise.nom, avatar({ ...ctx.user, initiales: ctx.user.prenom.charAt(0).toUpperCase(), role: 'gestionnaire' }, 'w-42 h-42 fs-15')), carte);
  charger();
  suivre(['couts', 'echeances', 'sinistres'], charger, ctx.signal);
}
