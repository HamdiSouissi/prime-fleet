// Catalogue fixe des conseils au conducteur (écrans 315, 316, 317, 324, 329 et historique).
// L'IA ne rédige jamais ces textes : elle renvoie uniquement un code validé par src/Support/ConseilsAnomalie.php.
// Les deux fichiers doivent conserver exactement la même liste de codes.
import { h, ico } from './ui.js';

export const CONSEILS = {
  // Rouges
  huile: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Voyant rouge : le moteur peut casser en quelques minutes.',
    etapes: [
      ['Coupez le moteur', 'Dans un endroit sûr, feux de détresse allumés.'],
      ['Vérifiez le niveau d’huile', 'Après 10 minutes, à plat, avec la jauge.'],
      ['Niveau bas : ajoutez de l’huile', 'Celle du carnet d’entretien, sans dépasser le maximum.'],
      ['Voyant encore rouge : n’insistez pas', 'Coupez le moteur et appelez {prénom}.'],
    ],
    interdit: 'Continuer à rouler, même quelques kilomètres.',
  },
  surchauffe: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Le moteur est trop chaud.',
    etapes: [
      ['Coupez le moteur', 'Dans un endroit sûr, feux de détresse allumés.'],
      ['Laissez refroidir 30 minutes', 'Capot fermé si vous voyez de la vapeur.'],
      ['Moteur froid : regardez le niveau', 'Sous le minimum, ajoutez du liquide de refroidissement.'],
      ['Le voyant revient : appelez {prénom}', 'Le véhicule doit être remorqué.'],
    ],
    interdit: 'Ouvrir le bouchon moteur chaud : risque de brûlure grave.',
  },
  freins: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Voyant rouge : le freinage peut être touché.',
    etapes: [
      ['Arrêtez-vous en douceur', 'Dans un endroit sûr, feux de détresse allumés.'],
      ['Vérifiez le frein à main', 'Il doit être complètement desserré.'],
      ['Voyant encore allumé : appelez {prénom}', 'Ne reprenez pas la route.'],
    ],
    interdit: 'Repartir pour essayer les freins.',
  },
  charge: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Voyant de batterie : le moteur peut s’arrêter en roulant.',
    etapes: [
      ['Rejoignez un endroit sûr', 'Éteignez la radio et le chauffage.'],
      ['Coupez le moteur', 'Une courroie est peut-être cassée.'],
      ['Appelez {prénom}', 'Le véhicule ne redémarrera peut-être pas.'],
    ],
    interdit: 'Mettre les mains dans le moteur pour vérifier.',
  },
  pneu_a_plat: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Pneu à plat ou déchiré.',
    etapes: [
      ['Arrêtez-vous loin de la circulation', 'Feux de détresse allumés, gilet sur vous.'],
      ['Mettez-vous à l’abri', 'Derrière la glissière sur autoroute ou voie rapide.'],
      ['Appelez {prénom}', 'Pour le dépannage ou la roue de secours.'],
    ],
    interdit: 'Rouler sur un pneu à plat, ou changer une roue au bord d’une voie rapide.',
  },
  fuite: {
    niveau: 'rouge',
    gravite: 'non',
    sousTitre: 'Une fuite importante peut provoquer une panne ou un feu.',
    etapes: [
      ['Coupez le moteur', 'Dans un endroit sûr, frein à main serré.'],
      ['Odeur de carburant : éloignez-vous', 'Appelez le 18 ou le 112 en cas de fumée.'],
      ['Photographiez la tache', 'La couleur aide à trouver la fuite.'],
      ['Appelez {prénom}', 'Ne redémarrez pas.'],
    ],
    interdit: 'Fumer à côté du véhicule ou toucher le liquide.',
  },
  // Orange
  pression_pneus: {
    niveau: 'orange',
    gravite: 'a_voir_vite',
    sousTitre: 'Voyant orange : la pression d’un pneu est basse.',
    etapes: [
      ['Arrêtez-vous et regardez les pneus', 'Dans un endroit sûr, à l’écart de la route.'],
      ['Regonflez à la prochaine station', 'Roulez doucement. Pression indiquée sur la portière.'],
      ['Voyant encore allumé : faites contrôler', 'Une crevaison lente est possible.'],
    ],
    interdit: 'Rouler vite ou chargé. Pneu à plat : ne roulez plus.',
  },
  moteur: {
    niveau: 'orange',
    gravite: 'a_voir_vite',
    sousTitre: 'Voyant moteur orange : un contrôle est nécessaire.',
    etapes: [
      ['Roulez doucement', 'Sans accélérer fort.'],
      ['Vérifiez le bouchon du réservoir', 'À l’arrêt, il doit être bien fermé.'],
      ['Faites contrôler le véhicule', '{prénom} prendra rendez-vous.'],
    ],
    interdit: 'Continuer si le voyant clignote ou si le moteur tremble : arrêtez-vous.',
  },
  antipollution: {
    niveau: 'orange',
    gravite: 'a_voir_vite',
    sousTitre: 'Voyant d’antipollution ou d’AdBlue.',
    etapes: [
      ['Regardez le message affiché', 'Il indique souvent les kilomètres restants.'],
      ['AdBlue bas : complétez', 'Dans le réservoir au bouchon bleu, moteur arrêté.'],
      ['Voyant encore allumé : faites contrôler', '{prénom} prendra rendez-vous.'],
    ],
    interdit: 'Verser l’AdBlue dans le réservoir de carburant.',
  },
  lave_glace: {
    niveau: 'orange',
    gravite: null,
    sousTitre: 'Le lave-glace est vide.',
    etapes: [
      ['Arrêtez-vous et coupez le moteur', 'Dans un endroit sûr.'],
      ['Remplissez le réservoir', 'Bouchon marqué d’un pare-brise, sous le capot.'],
      ['Essayez le lave-glace', 'Le voyant doit s’éteindre.'],
    ],
    interdit: 'Mettre de l’eau seule en hiver : elle gèle.',
  },
  eclairage: {
    niveau: 'orange',
    gravite: 'a_voir_vite',
    sousTitre: 'Un feu ne marche plus.',
    etapes: [
      ['Vérifiez tous les feux', 'À l’arrêt, contact mis.'],
      ['Faites changer l’ampoule', 'Au garage ou dans un centre auto.'],
      ['Prévenez {prénom}', 'Avant de rouler de nuit.'],
    ],
    interdit: 'Rouler de nuit ou sous la pluie avec un phare en panne.',
  },
  carrosserie: {
    niveau: 'orange',
    gravite: null,
    sousTitre: 'Vérifiez que le véhicule peut rouler sans danger.',
    etapes: [
      ['Regardez autour des roues', 'Rien ne doit frotter ni pendre.'],
      ['Vérifiez les feux et la plaque', 'Ils doivent être visibles.'],
      ['Photographiez le choc', 'De près, puis de loin.'],
    ],
    interdit: 'Rouler si une pièce touche une roue ou menace de tomber.',
  },
};

const VOYANTS_ROUGES = new Set(['huile', 'surchauffe', 'freins', 'charge']);

function normaliserTexte(texte) {
  return String(texte || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[-–—]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function echapperRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function contientExpression(texteNorm, expr, { verifierNegation = true } = {}) {
  const e = normaliserTexte(expr);
  if (!e) return false;
  // Mot entier avec accords français simples (féminin/pluriel) sans ajouter de nouveau sens.
  const pattern = e.includes(' ')
    ? echapperRegex(e).replace(/ /g, 's?\\s+') + 'e?s?'
    : e === 'feu'
      ? 'feux?'
      : `${echapperRegex(e)}e?s?`;
  const motif = new RegExp(`(?:^|\\s)(?:(pas|aucun|aucune|sans|ni|jamais)\\s+(?:de\\s+|d\\s+|du\\s+|des\\s+|le\\s+|la\\s+|l\\s+)?)?(${pattern})(?:$|\\s)`, 'g');

  const contientNegationDansExpr = /^(plus|pas)(\s|$)/.test(e);
  let match;
  while ((match = motif.exec(texteNorm)) !== null) {
    if (verifierNegation && !contientNegationDansExpr && match[1]) {
      continue;
    }
    return true;
  }
  return false;
}

const aUn = (t, liste, opts) => liste.some((m) => contientExpression(t, m, opts));

/**
 * Détecte un code de conseil localement (hors ligne, sans IA) depuis la description du conducteur.
 * Respecte strictement les règles du § 6.3.
 */
export function conseilSelonTexte(texte) {
  const t = normaliserTexte(texte);
  if (!t || t.length < 3) return null;

  const trouve = [];
  const orangeDansTexte = contientExpression(t, 'orange', { verifierNegation: false });

  if (aUn(t, ['huile']) && aUn(t, ['voyant', 'niveau', 'pression', 'manque'])) {
    trouve.push('huile');
  }
  if (
    aUn(t, ['moteur chaud', 'surchauffe'])
    || (aUn(t, ['temperature', 'liquide de refroidissement']) && aUn(t, ['voyant', 'haute', 'rouge']))
  ) {
    trouve.push('surchauffe');
  }
  if (aUn(t, ['frein']) && aUn(t, ['voyant', 'mou', 'molle', 'ne freine plus'])) {
    trouve.push('freins');
  }
  if (aUn(t, ['batterie', 'alternateur']) && aUn(t, ['voyant'])) {
    trouve.push('charge');
  }
  if (aUn(t, ['pneu', 'roue']) && aUn(t, ['a plat', 'creve', 'crevaison', 'eclate', 'dechire'])) {
    trouve.push('pneu_a_plat');
  }
  if (aUn(t, ['fuite', 'coule']) && aUn(t, ['huile', 'liquide', 'carburant', 'gasoil', 'essence', 'eau'])) {
    trouve.push('fuite');
  }
  if (aUn(t, ['pneu']) && aUn(t, ['pression', 'gonfler', 'voyant'])) {
    trouve.push('pression_pneus');
  }
  if (aUn(t, ['voyant']) && aUn(t, ['moteur'])) {
    trouve.push('moteur');
  }
  if (aUn(t, ['adblue', 'filtre a particules', 'antipollution'])) {
    trouve.push('antipollution');
  }
  if (aUn(t, ['lave glace']) && aUn(t, ['vide', 'voyant', 'plus de'])) {
    trouve.push('lave_glace');
  }
  if (aUn(t, ['phare', 'feu', 'ampoule', 'clignotant']) && aUn(t, ['casse', 'grille', 'marche plus', 'en panne'])) {
    trouve.push('eclairage');
  }
  if (
    aUn(t, ['pare choc', 'pare chocs', 'portiere', 'aile', 'retroviseur', 'carrosserie'])
    && aUn(t, ['choc', 'raye', 'rayure', 'casse', 'enfonce', 'pend'])
  ) {
    trouve.push('carrosserie');
  }

  let retenus = orangeDansTexte ? trouve.filter((c) => !VOYANTS_ROUGES.has(c)) : [...trouve];

  // Une fuite d'huile donne `fuite`, pas `huile`.
  if (retenus.includes('fuite') && retenus.includes('huile')) {
    retenus = retenus.filter((c) => c !== 'huile');
  }

  retenus = [...new Set(retenus)];
  if (retenus.length === 0) return null;
  if (retenus.length === 1) return retenus[0];

  // Deux conseils trouvés : garde le rouge s'il est seul de son niveau, sinon aucun.
  const rouges = retenus.filter((c) => CONSEILS[c]?.niveau === 'rouge');
  return rouges.length === 1 ? rouges[0] : null;
}

/** Formate un numéro français pour tel: (comme sinistres.js). */
function lienTel(tel) {
  const propre = String(tel || '').replace(/\s+/g, '');
  return propre ? `tel:${propre}` : null;
}

/**
 * Construit le bloc visuel de conseils (315, 316, 317, 324, 329, historique).
 */
export function blocConseils(code, { gestionnaire = null, mobile = false, role = null } = {}) {
  const info = code && CONSEILS[code] ? CONSEILS[code] : null;
  if (!info) return null;

  const prenom = gestionnaire?.prenom || 'votre gestionnaire';
  const remplacer = (s) => String(s).replace(/\{prénom\}/g, prenom);
  const estRouge = info.niveau === 'rouge';
  const titre = estRouge ? 'Arrêtez-vous maintenant' : 'Que faire maintenant';
  const attributsRole = role ? { role } : {};

  const bandeau = h(`div cs-tete${estRouge ? ' cs-rouge' : ' cs-orange'}`,
    h('span cs-ico', ico('attention', 24, 2.2)),
    h('div f1 mw0',
      h('b cs-titre', titre),
      h('p cs-sous', remplacer(info.sousTitre))));

  const etapes = h('ol cs-etapes', info.etapes.map(([t, d], i) => h('li cs-etape',
    h('span cs-num', { 'aria-hidden': 'true' }, String(i + 1)),
    h('div f1 mw0',
      h('b cs-etape-t', remplacer(t)),
      h('p cs-etape-d', remplacer(d))))));

  const interdit = h('div cs-interdit',
    h('span cs-interdit-ico', ico('croix', 15, 2.8)),
    h('div f1 mw0',
      h('b cs-interdit-t', 'À ne pas faire'),
      h('p cs-interdit-d', remplacer(info.interdit))));

  const telHref = estRouge ? lienTel(gestionnaire?.telephone) : null;
  const boutonAppel = telHref
    ? h(`a go cs-appel${mobile ? ' h-52 r-26' : ' h-44 r-22'}`, { href: telHref }, ico('appeler', 18, 2), `Appeler ${prenom}`)
    : null;

  return h('div cs-carte cs-apparait', attributsRole, bandeau, h('div cs-corps', etapes, interdit, boutonAppel));
}
