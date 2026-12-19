// Seuil de bascule unique entre l'interface mobile et l'interface ordinateur.
// Source unique : la variable CSS --pf-bp-mobile-max de public/assets/css/tokens.css (lue ici au chargement).
// Les requêtes @media en sont la traduction littérale ; tests/breakpoints.test.mjs vérifie la concordance.

const SEUIL_PAR_DEFAUT = 999;

function lireSeuil() {
  const brut = getComputedStyle(document.documentElement).getPropertyValue('--pf-bp-mobile-max').trim();
  const valeur = Number.parseInt(brut, 10);
  return Number.isFinite(valeur) && valeur > 0 ? valeur : SEUIL_PAR_DEFAUT;
}

export const MOBILE_MAX_WIDTH = lireSeuil();
export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)`;

export function isMobileViewport() {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}
