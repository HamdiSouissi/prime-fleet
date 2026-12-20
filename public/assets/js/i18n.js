// Internationalisation côté client (fr / it), chargée sans étape de build depuis lang/fr.php ou lang/it.php.

let currentLang = 'fr';
let dict = {};

export function initI18n(lang, dictionary) {
  currentLang = lang === 'it' ? 'it' : 'fr';
  dict = dictionary && typeof dictionary === 'object' ? dictionary : {};
  document.documentElement.lang = currentLang;
}

export function getLang() {
  return currentLang;
}

export function getIntlLocale() {
  return currentLang === 'it' ? 'it-IT' : 'fr-FR';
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
  return new Intl.NumberFormat(getIntlLocale(), {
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
  return new Intl.DateTimeFormat(getIntlLocale(), options).format(d);
}
