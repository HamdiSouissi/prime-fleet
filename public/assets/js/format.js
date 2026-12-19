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
