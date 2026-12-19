// Client API unique de Prime Fleet (jeton CSRF conservé uniquement en mémoire).

let csrfToken = '';

/** Stocke le jeton CSRF de session en mémoire. */
export function setCsrf(token) {
  csrfToken = typeof token === 'string' ? token : '';
}

export class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

async function request(action, body = null, { write = false, method = 'POST' } = {}) {
  const headers = {
    'X-Requested-With': 'PrimeFleet',
  };

  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
  }
  if (write && csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const response = await fetch(`/api/index.php?action=${encodeURIComponent(action)}`, {
    method,
    credentials: 'same-origin',
    headers,
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'Réponse serveur invalide.', response.status);
  }

  if (!response.ok || !payload || payload.ok !== true) {
    const code = payload?.error?.code ?? 'REQUEST_FAILED';
    const message = payload?.error?.message ?? 'Une erreur est survenue. Réessayez.';
    throw new ApiError(code, message, response.status);
  }

  return payload.data;
}

export function apiGet(action) {
  return request(action, null, { method: 'GET' });
}

export function apiPost(action, body = {}, { write = false } = {}) {
  return request(action, body, { method: 'POST', write });
}

export function fetchMe() {
  return apiPost('auth.me', {}, { write: false });
}

export function signup(payload) {
  return apiPost('auth.signup', payload, { write: false });
}

export function login(email, password, resterConnecte = true) {
  return apiPost('auth.login', { email, password, rester_connecte: resterConnecte }, { write: false });
}

export function changePassword(currentPassword, newPassword) {
  return apiPost('auth.password', {
    current_password: currentPassword,
    new_password: newPassword,
  }, { write: true });
}

export function logout() {
  return apiPost('auth.logout', {}, { write: false });
}

export function listEquipe() {
  return apiPost('equipe.list', {}, { write: false });
}

export function createMembre(payload) {
  return apiPost('equipe.create', payload, { write: true });
}

export function resetMembrePassword(id) {
  return apiPost('equipe.reset_password', { id }, { write: true });
}

export function disableMembre(id) {
  return apiPost('equipe.disable', { id }, { write: true });
}

export function enableMembre(id) {
  return apiPost('equipe.enable', { id }, { write: true });
}

export function getEntreprise() {
  return apiPost('entreprise.get', {}, { write: false });
}

export function updateEntreprise(nom) {
  return apiPost('entreprise.update', { nom }, { write: true });
}
