// Fabrique SVG sécurisée reproduisant exactement les chemins de docs/DESIGN-ICONES.md.

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgNode(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function build(viewBox, extraAttrs, shapes) {
  const svg = svgNode('svg', { viewBox, ...extraAttrs });
  for (const [tag, attrs] of shapes) {
    svg.appendChild(svgNode(tag, attrs));
  }
  return svg;
}

const STROKE_BASE = {
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};

/** I01 — Logo « le compteur » (carré noir arrondi). */
export function iconLogo() {
  return build('0 0 100 100', { 'aria-hidden': 'true' }, [
    ['rect', { width: 100, height: 100, rx: 23, fill: '#0A0A0A' }],
    ['path', { d: 'M30.2 73.8 A28 28 0 1 1 69.8 73.8', stroke: '#FFF', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }],
    ['path', { d: 'M50 54 L64 38', stroke: '#E5202E', 'stroke-width': 7, 'stroke-linecap': 'round' }],
    ['circle', { cx: 50, cy: 54, r: 7, fill: '#E5202E' }],
    ['path', { d: 'M34 54 H38 M50 38 V42 M62 54 H66', stroke: '#FFF', 'stroke-width': 5, 'stroke-linecap': 'round' }],
  ]);
}

/** I02 — Mini logo barre de menus. */
export function iconMiniLogo() {
  return build('0 0 100 100', { 'aria-hidden': 'true' }, [
    ['path', { d: 'M30.2 73.8 A28 28 0 1 1 69.8 73.8', stroke: '#1D1D1F', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }],
    ['path', { d: 'M50 54 L64 38', stroke: '#E5202E', 'stroke-width': 9, 'stroke-linecap': 'round' }],
    ['circle', { cx: 50, cy: 54, r: 8, fill: '#E5202E' }],
  ]);
}

/** I03 / I21 — Loupe. */
export function iconSearch() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['circle', { cx: 11, cy: 11, r: 7 }],
    ['path', { d: 'M20 20l-4-4' }],
  ]);
}

/** I15 / I45 — Conducteurs / Utilisateur. */
export function iconUsers() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['circle', { cx: 12, cy: 8, r: 4 }],
    ['path', { d: 'M4 21c1-4 4-6 8-6s7 2 8 6' }],
  ]);
}

/** I20 / I39 — Réglages. */
export function iconSettings() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['circle', { cx: 12, cy: 12, r: 3 }],
    ['path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1' }],
  ]);
}

/** I23 — Illustration camionnette. */
export function iconVanIllustration() {
  return build('0 0 200 110', { 'aria-hidden': 'true' }, [
    ['path', { d: 'M18 82 V30 Q18 22 26 22 H118 V44 H146 Q152 44 156 49 L178 70 Q182 74 182 80 V82', fill: '#fff', stroke: '#1D1D1F', 'stroke-width': 5, 'stroke-linejoin': 'round' }],
    ['path', { d: 'M124 50 H146 L166 70 H124 Z', fill: '#CFE3F5', stroke: '#1D1D1F', 'stroke-width': 4, 'stroke-linejoin': 'round' }],
    ['path', { d: 'M10 84 H190', stroke: '#1D1D1F', 'stroke-width': 5, 'stroke-linecap': 'round' }],
    ['circle', { cx: 52, cy: 84, r: 14, fill: '#1D1D1F' }],
    ['circle', { cx: 52, cy: 84, r: 5, fill: '#fff' }],
    ['circle', { cx: 148, cy: 84, r: 14, fill: '#1D1D1F' }],
    ['circle', { cx: 148, cy: 84, r: 5, fill: '#fff' }],
    ['path', { d: 'M30 34 H108', stroke: '#E5202E', 'stroke-width': 5, 'stroke-linecap': 'round' }],
  ]);
}

/** I26 / I57 — Entreprise. */
export function iconBuilding() {
  return build('0 0 24 24', { ...STROKE_BASE, 'stroke-width': '2.2', 'aria-hidden': 'true' }, [
    ['path', { d: 'M4 21V5l8-2 8 2v16M9 21v-4h6v4M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01' }],
  ]);
}

/** I27 / I58 — Utilisateurs (réglages). */
export function iconTeam() {
  return build('0 0 24 24', { ...STROKE_BASE, 'stroke-width': '2.2', 'aria-hidden': 'true' }, [
    ['circle', { cx: 9, cy: 8, r: 3.5 }],
    ['path', { d: 'M2.5 20c.8-3.5 3.3-5 6.5-5s5.7 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .5 3.2 2 3.5 5' }],
  ]);
}

/** I34 / I62 — Sécurité (cadenas). */
export function iconLock() {
  return build('0 0 24 24', { ...STROKE_BASE, 'stroke-width': '2.2', 'aria-hidden': 'true' }, [
    ['rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }],
    ['path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }],
  ]);
}

/** I50 — Chevron retour. */
export function iconChevronLeft() {
  return build('0 0 24 24', { ...STROKE_BASE, 'stroke-width': '2.4', 'aria-hidden': 'true' }, [
    ['path', { d: 'M15 6l-6 6 6 6' }],
  ]);
}

/** I52 — Chevron droite. */
export function iconChevronRight() {
  return build('0 0 24 24', { fill: 'none', stroke: '#C7C7CC', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
    ['path', { d: 'M9 6l6 6-6 6' }],
  ]);
}

/** I74 — Coche de validation / mot de passe temporaire. */
export function iconCheck() {
  return build('0 0 24 24', { ...STROKE_BASE, 'stroke-width': '3', 'aria-hidden': 'true' }, [
    ['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }],
  ]);
}

/** I75 — Copier dans le presse-papiers. */
export function iconCopy() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2.5 }],
    ['path', { d: 'M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9' }],
  ]);
}

/** I72 / I79 — Équipe (état vide Conducteurs). */
export function iconTeamEmpty() {
  return build('0 0 24 24', { ...STROKE_BASE, stroke: '#8E8E93', 'aria-hidden': 'true' }, [
    ['circle', { cx: 9, cy: 8, r: 3.5 }],
    ['path', { d: 'M2.5 20c.8-3.5 3.3-5 6.5-5s5.7 1.5 6.5 5' }],
    ['path', { d: 'M16 4.7a3.5 3.5 0 0 1 0 6.6M18 15.3c2 .7 3.2 2.3 3.5 4.7' }],
  ]);
}

/** I73 / I80 — Camionnette contour gris (conducteur sans véhicule). */
export function iconVanOutline() {
  return build('0 0 24 24', { ...STROKE_BASE, stroke: '#AEAEB2', 'stroke-width': '1.6', 'aria-hidden': 'true' }, [
    ['path', { d: 'M3 16V8h11v3h4l3 3v2h-2' }],
    ['circle', { cx: 7, cy: 17, r: 2 }],
    ['circle', { cx: 17, cy: 17, r: 2 }],
    ['path', { d: 'M9 17h6' }],
  ]);
}

/** I35 — Compteur kilométrique. */
export function iconSpeedometer() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M5 18a8 8 0 1 1 14 0' }],
    ['path', { d: 'M12 14l4-4' }],
  ]);
}

/** I36 — Carburant / plein. */
export function iconFuel() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3' }],
    ['path', { d: 'M7 7h5v4H7z' }],
  ]);
}

/** I81 — Facture / reçu. */
export function iconInvoice() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M6 3h9l3 3v15l-2-1-2 1-2-1-2 1-2-1-2 1z' }],
    ['path', { d: 'M9 9h6M9 13h6' }],
  ]);
}

/** I25 — Alerte / anomalie. */
export function iconAlert() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 9v4M12 17h.01' }],
    ['path', { d: 'M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' }],
  ]);
}

/** I48 / I78 — Plus. */
export function iconPlus() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 5v14M5 12h14' }],
  ]);
}

/** I14 / I22 — Véhicule (dock, liste, fiche). */
export function iconVehicle() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M3 16V8h11v3h4l3 3v2h-2' }],
    ['circle', { cx: 7, cy: 17, r: 2 }],
    ['circle', { cx: 17, cy: 17, r: 2 }],
    ['path', { d: 'M9 17h6' }],
  ]);
}

/** I82 / I92 — Véhicule état vide. */
export function iconVehicleEmpty() {
  return build('0 0 24 24', { ...STROKE_BASE, stroke: '#8E8E93', 'aria-hidden': 'true' }, [
    ['path', { d: 'M3 16V8h11v3h4l3 3v2h-2' }],
    ['circle', { cx: 7, cy: 17, r: 2 }],
    ['circle', { cx: 17, cy: 17, r: 2 }],
    ['path', { d: 'M9 17h6' }],
  ]);
}

/** I83 — Envoi de fichier (flèche vers le haut). */
export function iconUpload() {
  return build('0 0 24 24', { ...STROKE_BASE, stroke: '#0A84FF', 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 16V4M7 9l5-5 5 5' }],
    ['path', { d: 'M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3' }],
  ]);
}

/** I84 / I89 — Croix. */
export function iconClose() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M6 6l12 12M18 6L6 18' }],
  ]);
}

/** I85 / I96 — Alerte rouge (format refusé / erreur fichier). */
export function iconAlertDanger() {
  return build('0 0 24 24', { ...STROKE_BASE, stroke: '#D11F2B', 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 9v4M12 17h.01' }],
    ['path', { d: 'M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' }],
  ]);
}

/** I86 — Télécharger. */
export function iconDownload() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 4v12M7 11l5 5 5-5' }],
    ['path', { d: 'M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1' }],
  ]);
}

/** I87 — Corbeille / Supprimer. */
export function iconTrash() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13' }],
  ]);
}

/** I88 / I93 — Crayon / Modifier. */
export function iconPencil() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M4 20h4L19 9l-4-4L4 16z' }],
    ['path', { d: 'M13.5 6.5l4 4' }],
  ]);
}

/** I90 — Archive. */
export function iconArchive() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['rect', { x: 3, y: 4, width: 18, height: 5, rx: 1.5 }],
    ['path', { d: 'M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4' }],
  ]);
}

/** I47 — Téléphone (action Appeler mobile). */
export function iconPhone() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z' }],
  ]);
}

/** I54 — Document (feuille). */
export function iconDocument() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z' }],
    ['path', { d: 'M14 3v5h5M9 13h6M9 17h4' }],
  ]);
}

/** I55 — Bouclier (assurance). */
export function iconShield() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z' }],
  ]);
}

/** Calendrier (dock Échéances). */
export function iconCalendar() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['rect', { x: '3', y: '5', width: '18', height: '16', rx: '3' }],
    ['path', { d: 'M3 10h18M8 3v4M16 3v4' }],
  ]);
}

/** Symbole euro (dock Coûts). */
export function iconCoins() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9' }],
  ]);
}

/** Appareil photo (ajout photos anomalie). */
export function iconCamera() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M4 8h3l2-3h6l2 3h3v11H4z' }],
    ['circle', { cx: '12', cy: '13', r: '3.5' }],
  ]);
}

/** Horloge (sans saisie depuis N jours). */
export function iconClock() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['circle', { cx: '12', cy: '12', r: '9' }],
    ['path', { d: 'M12 7v5l3 2' }],
  ]);
}

/** Hors ligne (SM5). */
export function iconWifiOff() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.6M15.8 10.4A10 10 0 0 1 19 13M12 20h.01' }],
  ]);
}

/** Partager iOS (SM1). */
export function iconShare() {
  return build('0 0 24 24', { ...STROKE_BASE, 'aria-hidden': 'true' }, [
    ['path', { d: 'M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7' }],
  ]);
}
