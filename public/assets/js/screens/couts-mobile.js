// Écran Coûts, mobile (à compléter : maquettes « Phase 4 » mobiles).
import { el } from '../format.js';

export function renderCoutsMobile(container) {
  container.replaceChildren(el('div', { className: 'pf-ec-none', textContent: 'Coûts' }));
}
