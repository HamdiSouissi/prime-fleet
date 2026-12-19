// Seuil de bascule unique côté JS entre l'interface mobile et l'interface ordinateur.
// Doit rester synchronisé avec les requêtes @media (max-width: 999px) dans :
//   - public/assets/css/mobile.css
//   - public/assets/css/tokens.css

export const MOBILE_MAX_WIDTH = 999;
export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)`;

export function isMobileViewport() {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}
