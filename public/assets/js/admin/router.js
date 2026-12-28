// Routeur par ancre pour /admin/ :
// #/, #/entreprises, #/entreprises/<id>/<onglet>, #/virements, #/journal, #/corbeille

export function parseRoute(hash = window.location.hash) {
  const clean = (hash || '#/').replace(/^#/, '') || '/';
  const parts = clean.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'tableau', params: {} };
  if (parts[0] === 'entreprises') {
    if (parts[1]) {
      return {
        name: 'entreprise',
        params: { id: decodeURIComponent(parts[1]), onglet: parts[2] || 'apercu' },
      };
    }
    return { name: 'entreprises', params: {} };
  }
  if (parts[0] === 'virements') return { name: 'virements', params: {} };
  if (parts[0] === 'journal') return { name: 'journal', params: {} };
  if (parts[0] === 'corbeille') return { name: 'corbeille', params: {} };
  return { name: 'tableau', params: {} };
}

export function go(path) {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}
