// Client API POST JSON de l'espace super admin (/admin/api.php).
// Toutes les actions (lectures comprises) passent en POST pour contourner le cache GET du SW.

let csrfToken = '';
let onAuthLost = null;

export function setCsrfToken(token) {
  csrfToken = typeof token === 'string' ? token : '';
}

export function setOnAuthLost(handler) {
  onAuthLost = typeof handler === 'function' ? handler : null;
}

export class AdminApiError extends Error {
  constructor(code, message, status, details = {}) {
    super(message);
    this.name = 'AdminApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export async function apiAdmin(action, payload = {}, { signal, skipAuthRedirect = false } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'PrimeFleet',
  };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetch(`/admin/api.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    body: JSON.stringify(payload ?? {}),
    signal,
  });

  let body = null;
  try {
    body = await res.json();
  } catch {
    throw new AdminApiError('INVALID_RESPONSE', 'Réponse invalide du serveur.', res.status);
  }

  if (!res.ok || !body || body.ok !== true) {
    const err = body?.error || {};
    const apiErr = new AdminApiError(
      err.code || 'API_ERROR',
      err.message || 'Une erreur est survenue.',
      res.status,
      err.details || {}
    );
    if (!skipAuthRedirect && apiErr.status === 401 && onAuthLost) {
      onAuthLost(apiErr.message);
    }
    throw apiErr;
  }

  return body.data;
}

export async function downloadCsv(action, payload = {}, fallbackName = 'export.csv') {
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'PrimeFleet',
  };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetch(`/admin/api.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    body: JSON.stringify(payload ?? {}),
  });

  if (!res.ok) {
    let msg = 'Export impossible.';
    try {
      const b = await res.json();
      if (b?.error?.message) msg = b.error.message;
    } catch { /* ignore */ }
    throw new AdminApiError('EXPORT_ERROR', msg, res.status);
  }

  const blob = await res.blob();
  const disp = res.headers.get('Content-Disposition') || '';
  const match = disp.match(/filename="?([^";]+)"?/i);
  const filename = match ? match[1] : fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
