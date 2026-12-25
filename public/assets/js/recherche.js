// Recherche générale (263) : filtre les listes déjà chargées de l'entreprise.
import { donnees } from './donnees.js';
import { app, avatar, dateCourte, euros, fermerCouche, h, ico, hr, nomCourt, poserCouche, remplir, simplifier } from './ui.js';

const PAR_GROUPE = 4;
/** « Karim Benali » → « Karim B. ». */
const nomComplet = (s) => { const [prenom, ...nom] = String(s).split(' '); return nomCourt({ prenom, nom: nom.join(' ') }); };

export function ouvrirRecherche(aller, { conducteur = false } = {}) {
  const champ = h('input b0 bgn on0 w100 fs-21 fw-500', { 'aria-label': 'Rechercher', placeholder: 'Rechercher', autocomplete: 'off', data: { focus: '1' } });
  const resultats = h('div');
  const panneau = h('div mn w-640 p-12 r-28', { role: 'dialog', 'aria-label': 'Rechercher' },
    h('label fx ac gap-12 h-46 p-0-12', h('span mut fx', ico('loupe', 22, 2)), champ), resultats);
  let lignes = [];
  let choisi = 0;
  let sources = null;

  const marquer = (i) => {
    choisi = Math.max(0, Math.min(lignes.length - 1, i));
    lignes.forEach((l, k) => {
      l.classList.toggle('pf-bg-DFEAFB', k === choisi);
      l.lastElementChild.hidden = k !== choisi;
    });
    lignes[choisi]?.scrollIntoView({ block: 'nearest' });
  };
  const ligne = (r) => {
    const b = h('button h-54 w100 r-14 p-0-12-0-9 fx ac gap-12 tl', { onClick: () => { fermerCouche(false); r.action(); } },
      r.image, h('span f1 mw0', h('b fw-650 db fs-14_5 fw-600 ell', r.titre), h('span mut ell db', r.detail)), h('span mut', '⏎'));
    b.addEventListener('pointermove', () => { if (lignes[choisi] !== b) marquer(lignes.indexOf(b)); });
    lignes.push(b);
    return b;
  };

  const peindre = () => {
    const mots = simplifier(champ.value).split(/\s+/).filter(Boolean);
    lignes = [];
    resultats.textContent = '';
    if (!mots.length || !sources) return;
    const trouve = (...textes) => { const t = simplifier(textes.join(' ')); const colle = t.replace(/[\s-]/g, ''); return mots.every((m) => t.includes(m) || colle.includes(m.replace(/-/g, ''))); };
    const groupes = [
      ['Conducteurs', sources.equipe.filter((m) => m.role === 'conducteur' && trouve(m.prenom, m.nom, m.email, m.telephone, m.vehiculeActuel?.plaque, m.vehiculeActuel?.modele)).map((m) => ({
        image: avatar(m, 'w-36 h-36 fs-13'), titre: `${m.prenom} ${m.nom}`,
        detail: m.vehiculeActuel ? `${m.vehiculeActuel.marque} ${m.vehiculeActuel.modele} · ${m.vehiculeActuel.plaque}` : 'Sans véhicule', action: () => aller('conducteurs', { id: m.id }),
      }))],
      ['Véhicules', sources.vehicules.filter((v) => trouve(v.marque, v.modele, v.version, v.plaque, v.conducteur?.prenom, v.conducteur?.nom)).map((v) => ({
        image: app('sm a-veh w-36 h-36 r-12', 'app-vehicules'), titre: `${v.marque} ${v.modele}`,
        detail: [v.plaque, v.conducteur ? nomCourt(v.conducteur) : 'Libre'].join(' · '), action: () => aller('vehicules', { id: v.id }),
      }))],
      ['Factures', sources.factures.filter((f) => trouve(f.fournisseur, f.ajouteParNom, f.vehicule?.plaque)).map((f) => ({
        image: app('sm a-fac w-36 h-36 r-12', 'app-factures'), titre: [f.fournisseur || 'Facture', f.montantCentimes != null ? euros(f.montantCentimes, true) : null].filter(Boolean).join(' · '),
        detail: f.ajouteParNom ? `Envoyée par ${nomComplet(f.ajouteParNom)} le ${dateCourte(f.creeLe)}` : `Ajoutée le ${dateCourte(f.creeLe)}`, action: () => aller('couts', { factureId: f.id }),
      }))],
    ].filter(([, l]) => l.length);
    remplir(resultats, hr('m-6-11'), groupes.length
      ? groupes.map(([titre, l], i) => [h(`h2 fs-12 fw-650 c-545B68 ${i ? 'p-8-9-3' : 'p-6-9-3'}`, titre), l.slice(0, PAR_GROUPE).map(ligne)])
      : h('p mut p-8-9-3', 'Aucun résultat'));
    marquer(0);
  };

  champ.addEventListener('input', peindre);
  champ.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marquer(choisi + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Enter') { e.preventDefault(); lignes[choisi]?.click(); }
  });
  poserCouche(panneau, { left: window.innerWidth / 2 - 320, right: 0, top: 150, bottom: 150 }, { teinte: true, y: 150, x: Math.round(window.innerWidth / 2 - 320), de: 0.9, origine: '50% 50%' });

  const vide = () => [];
  Promise.all([
    conducteur ? [] : donnees.equipe().catch(vide), conducteur ? [] : donnees.vehicules().catch(vide),
    conducteur ? [] : donnees.factures().then((d) => d.factures || []).catch(vide),
  ]).then(([equipe, vehicules, factures]) => { sources = { equipe, vehicules, factures }; peindre(); });
}
