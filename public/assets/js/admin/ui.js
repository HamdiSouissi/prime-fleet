// Utilitaires DOM sans innerHTML, modales <dialog>, toasts, pagination, formatage FR (Europe/Paris).

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Crée un élément HTML en toute sécurité (textContent uniquement pour les chaînes). */
export function el(tag, attrs = null, ...children) {
  const node = document.createElement(tag);
  if (attrs && typeof attrs === 'object') {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') {
        node.className = String(v);
      } else if (k === 'dataset' && typeof v === 'object') {
        for (const [dk, dv] of Object.entries(v)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v === true) {
        node.setAttribute(k, '');
      } else {
        node.setAttribute(k, String(v));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

export function svgEl(tag, attrs = null, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs && typeof attrs === 'object') {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined && v !== false) {
        node.setAttribute(k, String(v));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

function appendChildren(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

export function clear(node, ...children) {
  while (node.firstChild) node.removeChild(node.firstChild);
  appendChildren(node, children);
  return node;
}

/** Logo volant Prime Fleet en SVG natif (identique aux maquettes 340-370). */
export function logoVolant(size = 28) {
  return svgEl(
    'svg',
    { width: size, height: size, viewBox: '0 0 116 116', 'aria-hidden': 'true' },
    svgEl('path', {
      fill: '#141414',
      'fill-rule': 'evenodd',
      d: 'M22.44 101.26L22.85 101.46L23.31 101.46L23.72 101.26L24.00 100.89L28.93 87.00L28.98 86.55L28.92 86.30L28.76 86.02L27.11 84.19L25.48 82.14L24.69 81.04L23.62 79.40L22.92 78.24L21.97 76.50L21.11 74.71L20.34 72.90L19.65 71.01L19.05 69.11L18.56 67.19L18.15 65.24L17.85 63.28L17.59 60.67L17.51 58.63L17.53 58.30L17.62 58.00L17.86 57.59L18.20 57.28L18.50 57.12L18.96 57.01L38.88 57.00L39.31 56.90L39.62 56.67L39.82 56.33L43.47 46.05L43.77 45.32L44.27 44.42L44.36 43.98L44.28 43.61L44.11 43.33L43.80 43.10L43.43 43.00L22.65 42.99L22.21 42.88L21.93 42.73L21.67 42.51L21.47 42.26L21.32 41.96L21.23 41.52L21.23 41.19L21.31 40.86L22.29 38.90L23.61 36.61L25.09 34.40L26.70 32.30L28.45 30.31L30.32 28.43L32.31 26.69L34.42 25.07L36.62 23.60L38.92 22.28L41.29 21.11L43.74 20.09L46.25 19.24L48.81 18.56L51.41 18.04L54.04 17.69L56.68 17.52L58.01 17.50L59.97 17.55L62.64 17.77L65.26 18.16L67.85 18.72L69.13 19.06L71.00 19.64L73.51 20.59L75.92 21.68L78.26 22.93L79.39 23.61L81.03 24.69L83.18 26.28L85.21 28.00L87.11 29.84L88.01 30.81L89.30 32.29L90.93 34.42L92.40 36.62L93.72 38.92L94.60 40.67L94.74 41.04L94.78 41.35L94.76 41.67L94.67 41.98L94.53 42.25L94.20 42.63L93.67 42.92L93.17 43.00L72.57 43.00L72.20 43.10L71.85 43.38L71.66 43.79L71.65 44.18L71.73 44.42L72.23 45.34L72.53 46.05L76.21 56.39L76.38 56.67L76.69 56.90L77.12 57.00L96.91 57.00L97.35 57.07L97.65 57.19L98.02 57.46L98.24 57.73L98.38 58.00L98.47 58.31L98.48 59.33L98.30 61.98L97.96 64.61L97.59 66.56L97.12 68.49L96.56 70.40L95.67 72.87L95.15 74.12L94.32 75.92L93.40 77.68L92.39 79.39L91.30 81.06L90.12 82.66L88.88 84.21L87.20 86.07L87.06 86.36L87.01 86.74L87.07 87.00L91.98 100.83L92.18 101.16L92.50 101.40L92.75 101.48L93.02 101.49L93.45 101.34L95.60 99.50L96.94 98.24L98.25 96.94L100.10 94.93L101.29 93.53L102.98 91.36L104.56 89.11L106.03 86.79L107.39 84.40L108.62 81.95L109.74 79.43L110.73 76.87L111.59 74.26L112.32 71.61L112.92 68.93L113.39 66.22L113.73 63.49L113.93 60.75L114.00 58.00L113.93 55.25L113.73 52.51L113.39 49.79L112.92 47.08L112.32 44.40L111.59 41.75L110.73 39.14L109.74 36.57L108.62 34.06L107.39 31.60L106.03 29.21L104.56 26.89L102.98 24.64L101.29 22.48L99.49 20.39L97.60 18.40L95.61 16.51L93.53 14.71L91.36 13.02L89.11 11.44L86.79 9.97L84.40 8.61L81.95 7.38L79.43 6.26L76.87 5.27L74.26 4.41L71.61 3.68L68.93 3.08L66.22 2.61L63.49 2.27L60.75 2.07L58.00 2.00L55.25 2.07L52.51 2.27L49.79 2.61L47.08 3.08L44.40 3.68L41.75 4.41L39.14 5.27L36.57 6.26L34.06 7.38L31.60 8.61L29.21 9.97L26.89 11.44L24.64 13.02L22.48 14.71L20.39 16.51L18.40 18.40L16.51 20.39L14.71 22.47L13.02 24.64L11.44 26.89L9.97 29.21L8.61 31.60L7.38 34.05L6.26 36.57L5.27 39.13L4.41 41.74L3.68 44.39L3.08 47.07L2.61 49.78L2.27 52.51L2.07 55.25L2.00 58.00L2.07 60.75L2.27 63.49L2.61 66.21L3.08 68.92L3.68 71.60L4.41 74.25L5.27 76.86L6.26 79.43L7.38 81.94L8.61 84.40L9.97 86.79L11.44 89.11L13.02 91.36L14.71 93.52L16.51 95.61L18.40 97.60L20.39 99.49Z',
    }),
    svgEl('path', {
      fill: '#E5202E',
      'fill-rule': 'evenodd',
      d: 'M29.10 104.46L29.00 104.98L29.03 105.29L29.12 105.59L29.39 106.04L29.79 106.38L32.39 107.80L34.86 109.00L37.40 110.07L39.98 111.02L41.74 111.59L44.37 112.32L46.18 112.74L47.98 113.10L50.66 113.52L52.51 113.73L54.34 113.88L57.06 113.99L60.72 113.93L62.58 113.81L64.40 113.63L67.10 113.26L68.90 112.93L70.69 112.54L72.49 112.09L75.11 111.32L76.84 110.73L78.58 110.08L80.27 109.38L82.74 108.24L84.40 107.39L86.30 106.32L86.54 106.12L86.73 105.87L86.92 105.49L86.98 105.19L86.99 104.87L86.90 104.46L66.88 48.06L66.63 47.61L66.25 47.26L65.88 47.08L65.37 47.00L50.63 47.00L50.32 47.03L49.93 47.16L49.58 47.39L49.31 47.70L49.12 48.06Z',
    })
  );
}

/** Jeu d'icônes Lucide sobres, identiques aux maquettes. */
export function icon(name, size = 18) {
  const paths = {
    dashboard: [svgEl('path', { d: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z', 'stroke-linejoin': 'round' })],
    building: [svgEl('path', { d: 'M5 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M16 10h2a2 2 0 0 1 2 2v8M3 20h19M9 8.5h3M9 12.5h3' })],
    card: [svgEl('rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }), svgEl('path', { d: 'M3 10h18M7 15h4' })],
    clock: [svgEl('circle', { cx: 12, cy: 12, r: 8.5 }), svgEl('path', { d: 'M12 7v5l3.5 2' })],
    trash: [svgEl('path', { d: 'M5 7h14M10 7V5h4v2M7 7l.7 11a2 2 0 0 0 2 2h4.6a2 2 0 0 0 2-2L17 7' })],
    plus: [svgEl('path', { d: 'M12 5v14M5 12h14' })],
    search: [svgEl('circle', { cx: 11, cy: 11, r: 7 }), svgEl('path', { d: 'M20 20l-3.5-3.5' })],
    x: [svgEl('path', { d: 'M18 6L6 18M6 6l12 12' })],
    'chevron-bas': [svgEl('path', { d: 'M6 9.5l6 6 6-6', 'stroke-width': 2.4 })],
    back: [svgEl('path', { d: 'M15 6l-6 6 6 6' })],
    more: [svgEl('circle', { cx: 5, cy: 12, r: 1.4, fill: 'currentColor' }), svgEl('circle', { cx: 12, cy: 12, r: 1.4, fill: 'currentColor' }), svgEl('circle', { cx: 19, cy: 12, r: 1.4, fill: 'currentColor' })],
    eye: [svgEl('path', { d: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z' }), svgEl('circle', { cx: 12, cy: 12, r: 2.5 })],
    check: [svgEl('path', { d: 'M5 12l5 5L20 7' })],
  };
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    ...(paths[name] || [])
  );
}

/** Initiales + une des 6 teintes déterministes à partir du nom. */
export function initiales(nom) {
  const parts = String(nom || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function teintePourNom(nom) {
  const s = String(nom || '');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h % 6;
}

export function avatar(nom, { round = false } = {}) {
  const cls = `pfa-avatar pfa-tint-${teintePourNom(nom)}${round ? ' pfa-avatar-round' : ''}`;
  return el('span', { class: cls, 'aria-hidden': 'true' }, initiales(nom));
}

export function pastille(libelle, couleur) {
  const c = ['green', 'orange', 'red', 'blue', 'gray'].includes(couleur) ? couleur : 'gray';
  return el(
    'span',
    { class: `pfa-pill pfa-pill-${c}` },
    el('span', { class: 'pfa-pill-dot', 'aria-hidden': 'true' }),
    libelle
  );
}

/** Toast flottant (modèle 362). */
let toastZone = null;
export function toast(message, type = 'ok') {
  if (!toastZone) {
    toastZone = el('div', { class: 'pfa-toast-zone', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(toastZone);
  }
  const node = el('div', { class: `pfa-toast${type === 'error' ? ' pfa-toast-error' : ''}` }, type === 'ok' ? icon('check', 16) : null, message);
  toastZone.appendChild(node);
  setTimeout(() => {
    node.remove();
  }, 4200);
}

/** Crée et ouvre un <dialog> modal ou panneau latéral. */
export function ouvrirDialog({ titre, corps, pied = null, drawer = false, onClose = null, confirmQuit = false }) {
  const opener = document.activeElement;
  const dialog = el('dialog', { class: `pfa-dialog${drawer ? ' pfa-dialog-drawer' : ''}`, 'aria-modal': 'true' });

  const fermer = () => {
    if (dialog.open) dialog.close();
  };

  const head = el(
    'div',
    { class: 'pfa-dialog-head' },
    el('h2', {}, titre),
    el('button', { type: 'button', class: 'pfa-dialog-close', 'aria-label': 'Fermer', onClick: fermer }, icon('x', 18))
  );
  const body = el('div', { class: 'pfa-dialog-body' }, corps);
  dialog.appendChild(head);
  dialog.appendChild(body);
  if (pied) {
    dialog.appendChild(el('div', { class: 'pfa-dialog-foot' }, pied));
  }

  // Ne pas perdre une saisie en cours par un clic à côté.
  if (!confirmQuit) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        // On ne ferme pas sur clic backdrop s'il y a un champ modifié.
        const hasInput = dialog.querySelector('input, textarea, select');
        if (!hasInput) fermer();
      }
    });
  }

  dialog.addEventListener('close', () => {
    dialog.remove();
    if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
      opener.focus();
    }
    if (typeof onClose === 'function') onClose();
  });

  document.body.appendChild(dialog);
  dialog.showModal();

  return { dialog, body, fermer };
}

/** Champ de formulaire avec erreur reliée via aria-describedby. */
export function champ(label, inputNode, { id, hint = null, strong = false } = {}) {
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  inputNode.id = id;
  const errNode = el('p', { id: errId, class: 'pfa-field-error', hidden: true });
  const hintNode = hint ? el('span', { id: hintId, class: 'pfa-field-hint' }, hint) : null;
  if (hintNode) inputNode.setAttribute('aria-describedby', hintId);

  const wrap = el(
    'label',
    { class: 'pfa-field', for: id },
    el('span', { class: strong ? 'pfa-field-label pfa-field-label-strong' : 'pfa-field-label' }, label),
    inputNode,
    hintNode,
    errNode
  );

  return {
    wrap,
    input: inputNode,
    setError(message) {
      if (message) {
        errNode.textContent = message;
        errNode.hidden = false;
        inputNode.setAttribute('aria-invalid', 'true');
        inputNode.setAttribute('aria-describedby', hintNode ? `${hintId} ${errId}` : errId);
      } else {
        errNode.textContent = '';
        errNode.hidden = true;
        inputNode.removeAttribute('aria-invalid');
        if (hintNode) inputNode.setAttribute('aria-describedby', hintId);
        else inputNode.removeAttribute('aria-describedby');
      }
    },
  };
}

/** Empêche le double-clic pendant un appel asynchrone. */
export async function occuper(bouton, fn) {
  if (bouton) bouton.disabled = true;
  try {
    return await fn();
  } finally {
    if (bouton) bouton.disabled = false;
  }
}

/** Pagination modèle 344 (masquée s'il n'y a qu'une page). */
export function pagination({ page, parPage, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / parPage));
  if (pages <= 1) return null;
  const debut = (page - 1) * parPage + 1;
  const fin = Math.min(total, page * parPage);

  return el(
    'div',
    { class: 'pfa-pagination' },
    el('span', {}, `${debut}–${fin} sur ${total}`),
    el(
      'div',
      { class: 'pfa-pagination-btns' },
      el('button', { type: 'button', class: 'pfa-btn pfa-btn-sm', disabled: page <= 1, onClick: () => onPage(page - 1) }, 'Précédent'),
      el('span', { class: 'pfa-muted' }, `Page ${page} / ${pages}`),
      el('button', { type: 'button', class: 'pfa-btn pfa-btn-sm', disabled: page >= pages, onClick: () => onPage(page + 1) }, 'Suivant')
    )
  );
}

/** Formatage dates/heures (Europe/Paris) et euros sans décimales inutiles. */
export function dateFr(val) {
  if (!val) return '—';
  const s = String(val);
  const d = s.length === 10 ? new Date(`${s}T12:00:00Z`) : new Date(s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return s;
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export function dateCourteFr(val) {
  if (!val) return '—';
  const s = String(val);
  const d = s.length === 10 ? new Date(`${s}T12:00:00Z`) : new Date(s.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return s;
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

/** « 1er janvier au 31 décembre 2026 » : l'année n'est répétée que si elle change (343). */
export function periodeFr(debut, fin) {
  const texte = (val, avecAnnee) => {
    const complet = dateFr(val).replace(/^1 /, '1er ');
    return avecAnnee ? complet : complet.replace(/ \d{4}$/, '');
  };
  return `${texte(debut, String(debut).slice(0, 4) !== String(fin).slice(0, 4))} au ${texte(fin, true)}`;
}

/** « Année 2027 » pour une année civile entière, sinon les deux dates courtes (357). */
export function periodeCourteFr(debut, fin) {
  const an = String(debut).slice(0, 4);
  if (String(debut).slice(0, 10) === `${an}-01-01` && String(fin).slice(0, 10) === `${an}-12-31`) return `Année ${an}`;
  return `${dateCourteFr(debut)} au ${dateCourteFr(fin)}`;
}

/** « janvier 2025 » (Client depuis, 342). */
export function moisAnneeFr(val) {
  return dateFr(val).replace(/^\d+ /, '');
}

/** « Aujourd'hui, 12:48 », « Hier, 17:20 », « 2 décembre », puis avec l'année si elle est passée (342, 344). */
export function connexionFr(val) {
  if (!val) return 'Jamais';
  const d = new Date(String(val).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(val);
  const jour = (x) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(x);
  const heure = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).format(d);
  if (jour(d) === jour(new Date())) return `Aujourd’hui, ${heure}`;
  if (jour(d) === jour(new Date(Date.now() - 86400000))) return `Hier, ${heure}`;
  const complet = dateFr(val);
  return jour(d).slice(0, 4) === jour(new Date()).slice(0, 4) ? complet.replace(/ \d{4}$/, '') : complet;
}

/** « 812 345 678 00021 ». */
export function siretFr(val) {
  const s = String(val || '').replace(/\s/g, '');
  return /^\d{14}$/.test(s) ? s.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, '$1 $2 $3 $4') : s;
}

export function dateHeureFr(val) {
  if (!val) return '—';
  const d = new Date(String(val).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(val);
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function heureOuJourFr(val) {
  if (!val) return '—';
  const d = new Date(String(val).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(val);
  const fmt = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
  const aujourdhui = fmt.format(new Date());
  const hier = fmt.format(new Date(Date.now() - 86400000));
  const jour = fmt.format(d);
  if (jour === aujourdhui) {
    return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).format(d);
  }
  if (jour === hier) return 'Hier';
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short' }).format(d);
}

export function euros(centimes) {
  const n = Number(centimes || 0) / 100;
  const hasDecimals = centimes % 100 !== 0;
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(n) + '\u00a0€';
}
