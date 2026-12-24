// Textes de l'interface, fournis par l'API depuis lang/fr.php (sans étape de build).

const LOCALE = 'fr-FR';
let dict = {};

export function initTextes(dictionary) {
  dict = dictionary && typeof dictionary === 'object' ? dictionary : {};
}

export function t(key, vars = {}) {
  let str = typeof dict[key] === 'string' ? dict[key] : key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

export function formatCurrency(centimes) {
  if (centimes == null) return '—';
  const euros = centimes / 100;
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: euros % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(euros);
}

export function formatDateLocal(iso, options = { day: 'numeric', month: 'short' }) {
  if (!iso) return '—';
  const d = new Date(iso.includes('T') ? iso : String(iso).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat(LOCALE, options).format(d);
}
