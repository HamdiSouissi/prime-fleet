// Client API unique de Prime Fleet (jeton CSRF conservé uniquement en mémoire).

let csrfToken = '';

/** Stocke le jeton CSRF de session en mémoire. */
export function setCsrf(token) {
  csrfToken = typeof token === 'string' ? token : '';
}

/** Retourne le jeton CSRF en mémoire (pour l'envoi multipart avec progression). */
export function getCsrf() {
  return csrfToken;
}

export class ApiError extends Error {
  constructor(code, message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function request(action, body = null, { write = false, method = 'POST', query = null } = {}) {
  const headers = {
    'X-Requested-With': 'PrimeFleet',
  };

  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
  }
  if (write && csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const params = new URLSearchParams({ action });
  if (query && typeof query === 'object') {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    }
  }

  const response = await fetch(`/api/index.php?${params.toString()}`, {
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
    throw new ApiError(code, message, response.status, payload?.error?.details ?? null);
  }

  return payload.data;
}

export function apiGet(action, query = null) {
  return request(action, null, { method: 'GET', query });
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

export function updateMembre(payload) {
  return apiPost('equipe.update', payload, { write: true });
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

export function listVehicules(query = {}) {
  return apiGet('vehicules.list', query);
}

export function getVehicule(id) {
  return apiGet('vehicules.get', { id });
}

export function createVehicule(payload) {
  return apiPost('vehicules.create', payload, { write: true });
}

export function updateVehicule(payload) {
  return apiPost('vehicules.update', payload, { write: true });
}

export function archiveVehicule(id) {
  return apiPost('vehicules.archive', { id }, { write: true });
}

export function getMonVehicule() {
  return apiGet('vehicules.mine');
}

export function listQualifications(conducteurId) {
  return apiGet('qualifications.list', { conducteur_id: conducteurId });
}

export function saveQualification(payload) {
  return apiPost('qualifications.save', payload, { write: true });
}

export function deleteQualification(id) {
  return apiPost('qualifications.delete', { id }, { write: true });
}

export function assignAffectation(payload) {
  return apiPost('affectations.assign', payload, { write: true });
}

export function endAffectation(id, fin) {
  return apiPost('affectations.end', { id, fin }, { write: true });
}

export function historyAffectations(query) {
  return apiGet('affectations.history', query);
}

export function listDocuments(cibleType, cibleId) {
  return apiGet('documents.list', { cible_type: cibleType, cible_id: cibleId });
}

export async function uploadDocument(formData) {
  const headers = {
    'X-Requested-With': 'PrimeFleet',
  };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const response = await fetch('/api/index.php?action=documents.upload', {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    body: formData,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'Réponse serveur invalide.', response.status);
  }

  if (!response.ok || !payload || payload.ok !== true) {
    const code = payload?.error?.code ?? 'REQUEST_FAILED';
    const message = payload?.error?.message ?? 'Impossible d’envoyer le document.';
    throw new ApiError(code, message, response.status, payload?.error?.details ?? null);
  }

  return payload.data;
}

export function deleteDocument(id) {
  return apiPost('documents.delete', { id }, { write: true });
}

export function documentDownloadUrl(id, { miniature = false, telecharger = false } = {}) {
  const params = new URLSearchParams({ action: 'documents.download', id });
  if (miniature) {
    params.set('miniature', '1');
  }
  if (telecharger) {
    params.set('telecharger', '1');
  }

  return `/api/index.php?${params.toString()}`;
}

// ---- Échéances et rappels (phase 3) ----

export function restoreVehicule(id) {
  return apiPost('vehicules.restore', { id }, { write: true });
}

export function listEcheances(query = {}) {
  return apiGet('echeances.list', query);
}

export function getEcheance(id) {
  return apiGet('echeances.get', { id });
}

export function getEcheancesCible(cibleType, id) {
  return apiGet('echeances.cible', { cible_type: cibleType, id });
}

export function listMesEcheances() {
  return apiGet('echeances.mine');
}

export function createEcheance(payload) {
  return apiPost('echeances.create', payload, { write: true });
}

export function planifierRdv(payload) {
  return apiPost('echeances.rdv', payload, { write: true });
}

export function marquerEcheanceFaite(payload) {
  return apiPost('echeances.done', payload, { write: true });
}

export function reporterEcheance(payload) {
  return apiPost('echeances.postpone', payload, { write: true });
}

export function annulerEcheance(id) {
  return apiPost('echeances.cancel', { id }, { write: true });
}

export function listTypesEcheance() {
  return apiGet('echeances.types');
}

export function saveTypeEcheance(payload) {
  return apiPost('echeances.type_save', payload, { write: true });
}

export function getRappels() {
  return apiGet('rappels.get');
}

export function saveRappels(payload) {
  return apiPost('rappels.save', payload, { write: true });
}

export function testRappel() {
  return apiPost('rappels.test', {}, { write: true });
}
