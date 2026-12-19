// Formatage centralisé des dates, nombres, montants et libellés (prêt pour i18n phase 7).

const DEFAULT_LOCALE = 'fr-FR';

let currentLocale = DEFAULT_LOCALE;

export function setLocale(locale) {
  if (typeof locale === 'string' && locale.trim() !== '') {
    currentLocale = locale.replace('_', '-');
  }
}

/** Ex. « Sam. 19 déc. 13:12 » pour la barre de menus ordinateur. */
export function formatMenuClock(date = new Date()) {
  const weekday = new Intl.DateTimeFormat(currentLocale, { weekday: 'short' }).format(date);
  const day = new Intl.DateTimeFormat(currentLocale, { day: 'numeric' }).format(date);
  const month = new Intl.DateTimeFormat(currentLocale, { month: 'short' }).format(date);
  const time = new Intl.DateTimeFormat(currentLocale, { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  const cap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${cap} ${day} ${month} ${time}`;
}

/** Ex. « Samedi 19 décembre ». */
export function formatLongDate(date = new Date()) {
  const text = new Intl.DateTimeFormat(currentLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Date courte lisible pour la dernière connexion. */
export function formatShortDateTime(isoString) {
  if (!isoString) {
    return 'Jamais connecté';
  }
  const date = new Date(isoString.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(currentLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatNumber(value) {
  return new Intl.NumberFormat(currentLocale).format(value);
}

export function formatCurrency(value, currency = 'EUR') {
  return new Intl.NumberFormat(currentLocale, {
    style: 'currency',
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function initiales(prenom = '', nom = '') {
  const a = (prenom || '').trim().charAt(0);
  const b = (nom || '').trim().charAt(0);
  const res = `${a}${b}`.toUpperCase();
  return res || 'PF';
}

export function initialesEntreprise(nom = '') {
  const mots = (nom || '').trim().split(/\s+/).filter(Boolean);
  if (mots.length >= 2) {
    return `${mots[0].charAt(0)}${mots[1].charAt(0)}`.toUpperCase();
  }
  return (nom || 'PF').trim().slice(0, 2).toUpperCase() || 'PF';
}

export function roleLabel(role) {
  return role === 'gestionnaire' ? 'Gestionnaire' : 'Conducteur';
}

/** Ex. « 4 mars 2025 » à partir de YYYY-MM-DD ou DATETIME. */
export function formatShortDate(dateString) {
  if (!dateString) {
    return '—';
  }
  const iso = String(dateString).includes('T') || String(dateString).includes(' ')
    ? String(dateString).replace(' ', 'T')
    : `${dateString}T00:00:00`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(currentLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Ex. « 18 déc. » pour la date sans année. */
export function formatDayMonth(dateString) {
  if (!dateString) {
    return '—';
  }
  const iso = String(dateString).includes('T') || String(dateString).includes(' ')
    ? String(dateString).replace(' ', 'T')
    : `${dateString}T00:00:00`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(currentLocale, {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** Ex. « janv. 2024 » ou « mai 2028 ». */
export function formatMonthYear(dateString) {
  if (!dateString) {
    return '—';
  }
  const iso = String(dateString).includes('T') || String(dateString).includes(' ')
    ? String(dateString).replace(' ', 'T')
    : `${dateString}T00:00:00`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(currentLocale, {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Ex. « 2033 ». */
export function formatYear(dateString) {
  if (!dateString) {
    return '—';
  }
  const m = String(dateString).match(/^(\d{4})/);
  return m ? m[1] : '—';
}

/** Ex. « 214 Ko » ou « 1,4 Mo ». */
export function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) {
    return `${n} o`;
  }
  if (n < 1048576) {
    return `${Math.round(n / 1024)} Ko`;
  }
  const mo = n / 1048576;
  return `${new Intl.NumberFormat(currentLocale, { maximumFractionDigits: 1 }).format(mo)} Mo`;
}

/** Ex. « 4 mars 2025 → en cours ». */
export function formatAffectationRange(debut, fin) {
  return `${formatShortDate(debut)} → ${fin ? formatShortDate(fin) : 'en cours'}`;
}

export function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function previousDayIso(dateIso) {
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) {
    return dateIso;
  }
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function categorieLabel(cat) {
  const map = {
    utilitaire: 'Utilitaire',
    voiture: 'Voiture',
    poids_lourd: 'Poids lourd',
  };
  return map[cat] || cat || '—';
}

export function energieLabel(energie) {
  const map = {
    diesel: 'Diesel',
    essence: 'Essence',
    electrique: 'Électrique',
    hybride: 'Hybride',
    gpl: 'GPL',
    gnv: 'GNV',
  };
  return map[energie] || energie || '—';
}

export function statutVehiculeLabel(statut) {
  return statut === 'en_atelier' ? 'En atelier' : 'En service';
}

export function qualificationLabel(type) {
  const map = {
    permis_B: 'Permis B',
    permis_C: 'Permis C',
    permis_CE: 'Permis CE',
    permis_D: 'Permis D',
    visite_medicale: 'Visite médicale',
    fco: 'FCO (formation continue)',
    carte_conducteur: 'Carte conducteur',
    adr: 'ADR',
    caces: 'CACES',
  };
  return map[type] || type || '—';
}

export function permisShortLabel(type) {
  const map = {
    permis_B: 'B',
    permis_C: 'C',
    permis_CE: 'CE',
    permis_D: 'D',
  };
  return map[type] || '';
}

export function documentTypeLabel(type) {
  const map = {
    carte_grise: 'Carte grise',
    attestation_assurance: 'Assurance',
    controle_technique: 'Contrôle technique',
    constat: 'Constat',
    permis_recto: 'Permis recto',
    permis_verso: 'Permis verso',
    attestation_fco: 'Attestation FCO',
    carte_conducteur: 'Carte conducteur',
    autre: 'Autre',
  };
  return map[type] || type || 'Document';
}

export function documentBadge(mime) {
  if (mime === 'application/pdf') {
    return { label: 'PDF', isPdf: true };
  }
  if (mime === 'image/png') {
    return { label: 'PNG', isPdf: false };
  }
  if (mime === 'image/heic' || mime === 'image/heif') {
    return { label: 'HEIC', isPdf: false };
  }
  return { label: 'JPG', isPdf: false };
}

export function shortDriverName(prenom = '', nom = '') {
  const p = String(prenom || '').trim();
  const n = String(nom || '').trim();
  return n ? `${p} ${n.charAt(0).toUpperCase()}.` : p;
}

/** Pastille plaque d'immatriculation façon SIV (F | GE-482-KL). */
export function buildPlaque(plaque, pays = 'FR') {
  const code = String(pays || 'FR').toUpperCase().slice(0, 1);
  return el('span', { className: 'pf-plaque' }, [
    el('span', { className: 'pf-plaque-pays', textContent: code }),
    el('span', { className: 'pf-plaque-num', textContent: plaque || '—' }),
  ]);
}

/** Utilitaire de création DOM sûre (sans innerHTML). */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) {
      continue;
    }
    if (key === 'className') {
      node.className = String(value);
    } else if (key === 'textContent') {
      node.textContent = String(value);
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dk, dv] of Object.entries(value)) {
        node.dataset[dk] = String(dv);
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}
