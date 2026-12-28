// Client API unique de Prime Fleet (jeton CSRF conservé uniquement en mémoire).
import { viderDonneesHorsLigne } from './offline-conducteur.js';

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

/** Écriture refusée après l'essai : l'application ouvre « Votre essai est terminé » (236, 241). */
function signalerLectureSeule(code) {
  if (code === 'ABONNEMENT_LECTURE_SEULE') window.dispatchEvent(new CustomEvent('pf:lecture-seule'));
}

let enCours = 0;
let attentes = [];

/** Se résout quand plus aucune requête n'est en cours. */
export function apiAuRepos() {
  return new Promise((fin) => {
    attentes.push(fin);
    verifierRepos();
  });
}

function verifierRepos() {
  // Laisse le temps à l'écran qui vient de recevoir ses données d'en demander d'autres.
  setTimeout(() => {
    if (enCours > 0) return;
    attentes.forEach((fin) => fin());
    attentes = [];
  }, 60);
}

async function request(...args) {
  enCours += 1;
  try {
    return await envoyer(...args);
  } finally {
    enCours -= 1;
    if (attentes.length) verifierRepos();
  }
}

let ecritures = 0;
/** Nombre d'écritures envoyées : un écran gardé en mémoire sait s'il est encore à jour. */
export const nbEcritures = () => ecritures;

async function envoyer(action, body = null, { write = false, method = 'POST', query = null, signal = undefined } = {}) {
  if (write) ecritures += 1;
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
    signal,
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
    if (code === 'CONSULTATION_TERMINEE') {
      const entId = payload?.error?.details?.entrepriseId;
      window.location.href = entId ? `/admin/#/entreprises/${encodeURIComponent(entId)}` : '/admin/';
      throw new ApiError(code, message, response.status, payload?.error?.details ?? null);
    }
    signalerLectureSeule(code);
    throw new ApiError(code, message, response.status, payload?.error?.details ?? null);
  }

  return payload.data;
}

export function apiGet(action, query = null) {
  return request(action, null, { method: 'GET', query });
}

export function apiPost(action, body = {}, { write = false, signal = undefined } = {}) {
  return request(action, body, { method: 'POST', write, signal });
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

/** Demande un lien de nouveau mot de passe (réponse identique que le compte existe ou non). */
export function forgotPassword(email) {
  return apiPost('auth.forgot', { email });
}

/** Contrôle le lien reçu par e-mail : { email }. */
export function confirmEmail(jeton) {
  return apiPost('auth.confirm', { jeton });
}

export function readResetLink(jeton) {
  return apiPost('auth.reset', { jeton });
}

export function resetPassword(jeton, password) {
  return apiPost('auth.reset', { jeton, password });
}

export function changePassword(currentPassword, newPassword) {
  return apiPost('auth.password', {
    current_password: currentPassword,
    new_password: newPassword,
  }, { write: true });
}

export async function quitterConsultation() {
  const res = await fetch('/api/index.php?action=consultation.quitter', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'PrimeFleet',
      'X-CSRF-Token': csrfToken,
    },
    body: '{}',
  });
  let payload = null;
  try { payload = await res.json(); } catch { /* ignore */ }
  return payload?.data || {};
}

export async function logout() {
  try {
    return await apiPost('auth.logout', {}, { write: false });
  } finally {
    viderCachePhotosVehicules();
    await viderDonneesHorsLigne();
  }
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

export function updateEntreprise(nomOuPayload) {
  const body = typeof nomOuPayload === 'string' ? { nom: nomOuPayload } : nomOuPayload;
  return apiPost('entreprise.update', body, { write: true });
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
    signalerLectureSeule(code);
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

export function restoreVehicule(id, affectationId = null) {
  return apiPost('vehicules.restore', affectationId ? { id, affectation_id: affectationId } : { id }, { write: true });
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

// ---- Coûts et factures (phase 4)

export function getCouts(query = {}) {
  return apiGet('couts.resume', query);
}

export function listDepenses(query = {}) {
  return apiGet('depenses.list', query);
}

export function getDepense(id) {
  return apiGet('depenses.get', { id });
}

export function createDepense(payload) {
  return apiPost('depenses.create', payload, { write: true });
}

export function updateDepense(payload) {
  return apiPost('depenses.update', payload, { write: true });
}

export function deleteDepense(id) {
  return apiPost('depenses.delete', { id }, { write: true });
}

export function listFactures(query = {}) {
  return apiGet('factures.list', query);
}

export function getFacture(id) {
  return apiGet('factures.get', { id });
}

export function validerFacture(payload) {
  return apiPost('factures.valider', payload, { write: true });
}

export function refuserFacture(payload) {
  return apiPost('factures.refuser', payload, { write: true });
}

/** Adresse du fichier d'une facture (justificatif), servi par l'API après contrôle de session. */
export function factureFichierUrl(id, { miniature = false, telecharger = false } = {}) {
  const params = new URLSearchParams({ action: 'factures.fichier', id });
  if (miniature) {
    params.set('miniature', '1');
  }
  if (telecharger) {
    params.set('telecharger', '1');
  }
  return `/api/index.php?${params.toString()}`;
}

/** Adresse de l'export des coûts (téléchargement direct, session par cookie). */
export function exportCoutsUrl({ periode, annee, mois, contenu, format, justificatifs }) {
  const params = new URLSearchParams({ action: 'couts.export', periode, contenu, format });
  if (annee) {
    params.set('annee', String(annee));
  }
  if (mois) {
    params.set('mois', mois);
  }
  if (justificatifs) {
    params.set('justificatifs', '1');
  }
  return `/api/index.php?${params.toString()}`;
}

export function listCategoriesDepense() {
  return apiGet('categories.list');
}

export function saveCategorieDepense(payload) {
  return apiPost('categories.save', payload, { write: true });
}

export function deleteCategorieDepense(id) {
  return apiPost('categories.delete', { id }, { write: true });
}

export function getLecture() {
  return apiGet('lecture.get');
}

export function saveLecture(payload) {
  return apiPost('lecture.save', payload, { write: true });
}

/** Envoi d'une facture (multipart) : lecture automatique ou simple justificatif (lire = 0). */
export async function uploadFacture(formData) {
  const headers = { 'X-Requested-With': 'PrimeFleet' };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch('/api/index.php?action=factures.upload', {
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
    signalerLectureSeule(payload?.error?.code);
    throw new ApiError(payload?.error?.code ?? 'REQUEST_FAILED', payload?.error?.message ?? 'Impossible d’envoyer la facture.', response.status);
  }

  return payload.data;
}

/** Télécharge une adresse de l'API avec les en-têtes de l'application (l'OriginGuard refuse les liens directs). */
export async function fetchBlobApi(url) {
  const response = await fetch(url, { method: 'GET', credentials: 'same-origin', headers: { 'X-Requested-With': 'PrimeFleet' } });
  if (!response.ok) {
    let message = 'Impossible d’ouvrir ce fichier.';
    try {
      message = (await response.json())?.error?.message ?? message;
    } catch {
      // Réponse non JSON.
    }
    throw new ApiError('DOWNLOAD_FAILED', message, response.status);
  }
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const nom = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? null;

  return { blob: await response.blob(), nom };
}

/** Enregistre un fichier de l'API sur l'appareil. */
export async function telechargerApi(url, nomParDefaut = 'fichier') {
  const { blob, nom } = await fetchBlobApi(url);
  const objet = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = objet;
  lien.download = nom ?? nomParDefaut;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  window.setTimeout(() => URL.revokeObjectURL(objet), 1000);
}

/** Charge une image de l'API dans une balise img (l'API exige un en-tête : une adresse directe serait refusée). */
export async function chargerImageApi(img, url) {
  img.dataset.demande = url;
  try {
    const { blob } = await fetchBlobApi(url);
    if (img.dataset.demande !== url) return;
    const objet = URL.createObjectURL(blob);
    img.addEventListener('load', () => URL.revokeObjectURL(objet), { once: true });
    img.src = objet;
  } catch {
    img.dispatchEvent(new Event('image-indisponible'));
  }
}

/** Ouvre un fichier de l'API dans un nouvel onglet. */
export async function ouvrirApi(url) {
  const { blob } = await fetchBlobApi(url);
  const objet = URL.createObjectURL(blob);
  window.open(objet, '_blank', 'noopener');
  window.setTimeout(() => URL.revokeObjectURL(objet), 60000);
}

// -------------------------------------------- Phase 5 : espace conducteur & activité

async function postMultipart(action, formData, { signal = null } = {}) {
  const headers = { 'X-Requested-With': 'PrimeFleet' };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch(`/api/index.php?action=${encodeURIComponent(action)}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    body: formData,
    signal,
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'Réponse serveur invalide.', response.status);
  }
  if (!response.ok || !payload || payload.ok !== true) {
    signalerLectureSeule(payload?.error?.code);
    throw new ApiError(
      payload?.error?.code ?? 'REQUEST_FAILED',
      payload?.error?.message ?? 'Une erreur est survenue. Réessayez.',
      response.status,
      payload?.error?.details ?? null
    );
  }
  return payload.data;
}

export function createReleveKm(payload, photo = null) {
  if (photo) {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        fd.append(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
      }
    });
    fd.append('photo', photo, photo.name || 'compteur.jpg');
    return postMultipart('releves.create', fd);
  }
  return apiPost('releves.create', payload, { write: true });
}

export function createPlein(payload) {
  return apiPost('pleins.create', payload, { write: true });
}

export function createAnomalie(payload, photos = []) {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      fd.append(k, String(v));
    }
  });
  photos.forEach((ph, idx) => {
    if (ph) {
      fd.append(`photo_${idx + 1}`, ph, ph.name || `photo-${idx + 1}.jpg`);
    }
  });
  return postMultipart('anomalies.create', fd);
}

export function getAnomalie(id) {
  return apiGet('anomalies.get', { id });
}

export function anomaliePhotoUrl(id, { miniature = false, telecharger = false } = {}) {
  const params = new URLSearchParams({ action: 'anomalies.photo', id });
  if (miniature) params.set('miniature', '1');
  if (telecharger) params.set('telecharger', '1');
  return `/api/index.php?${params.toString()}`;
}

export function listHistoriqueMine(filtre = 'tout') {
  return apiGet('historique.mine', { filtre });
}

export function listFacturesMine() {
  return apiGet('factures.mine');
}

export function getConducteurReglages() {
  return apiGet('conducteur.reglages.get');
}

export function saveConducteurReglages(payload) {
  return apiPost('conducteur.reglages.save', payload, { write: true });
}

export function listActivite() {
  return apiGet('activite.list');
}

export function getActiviteVehicule(id) {
  return apiGet('activite.vehicule', { id });
}

export function getActiviteConducteur(id) {
  return apiGet('activite.conducteur', { id });
}

export function listAnomalies(params = {}) {
  return apiGet('anomalies.list', params);
}

export function prendreEnChargeAnomalie(id, message = null) {
  return apiPost('anomalies.prendre_en_charge', { id, message }, { write: true });
}

export function repondreAnomalie(id, message) {
  return apiPost('anomalies.repondre', { id, message }, { write: true });
}

export function reglerAnomalie(payload) {
  return apiPost('anomalies.regler', payload, { write: true });
}

export function corrigerReleveKm(payload) {
  return apiPost('releves.corriger', payload, { write: true });
}

export function getApplicationConducteur() {
  return apiGet('application_conducteur.get');
}

export function saveApplicationConducteur(payload) {
  return apiPost('application_conducteur.save', payload, { write: true });
}

export function envoyerLienApplication(conducteurId = null) {
  return apiPost('application_conducteur.envoyer_lien', conducteurId ? { conducteur_id: conducteurId } : {}, { write: true });
}

// ------------------------------------------------------------------ Phase 6 : Amendes & Sinistres

async function apiPostMultipart(action, formData) {
  ecritures += 1;
  const headers = { 'X-Requested-With': 'PrimeFleet' };
  if (csrfToken !== '') {
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch(`/api/index.php?action=${encodeURIComponent(action)}`, {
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
    signalerLectureSeule(payload?.error?.code);
    throw new ApiError(payload?.error?.code ?? 'REQUEST_FAILED', payload?.error?.message ?? 'Erreur serveur.', response.status);
  }
  return payload.data;
}

export function uploadAmende(formData) {
  return apiPostMultipart('amendes.upload', formData);
}

export function createAmende(payload) {
  return apiPost('amendes.create', payload, { write: true });
}

export function listAmendes(params = {}) {
  return apiGet('amendes.list', params);
}

export function getAmende(id) {
  return apiGet('amendes.get', { id });
}

export function urlFichierAmende(id, type = 'avis', pieceId = null) {
  const params = new URLSearchParams({ action: 'amendes.fichier', id, type });
  if (pieceId) params.set('piece_id', pieceId);
  return `/api/index.php?${params.toString()}`;
}

export function choisirConducteurAmende(id, conducteurId) {
  return apiPost('amendes.choisir_conducteur', { id, conducteur_id: conducteurId }, { write: true });
}

export function preparerDesignation(id, conducteurId = null) {
  const params = { id };
  if (conducteurId) params.conducteur_id = conducteurId;
  return apiGet('amendes.designation.preparer', params);
}

export function designerAmende(payload) {
  return apiPost('amendes.designer', payload, { write: true });
}

export function payerAmende(payloadOrFormData) {
  if (payloadOrFormData instanceof FormData) {
    return apiPostMultipart('amendes.payer', payloadOrFormData);
  }
  return apiPost('amendes.payer', payloadOrFormData, { write: true });
}

export function contesterAmende(payloadOrFormData) {
  if (payloadOrFormData instanceof FormData) {
    return apiPostMultipart('amendes.contester', payloadOrFormData);
  }
  return apiPost('amendes.contester', payloadOrFormData, { write: true });
}

export function listMesAmendes() {
  return apiGet('amendes.mine');
}

export function getReglagesSinistresAmendes() {
  return apiGet('amendes.reglages.get');
}

export function saveReglagesSinistresAmendes(payload) {
  return apiPost('amendes.reglages.save', payload, { write: true });
}

export function proposerConducteurSinistre(vehiculeId, date) {
  return apiGet('sinistres.proposer_conducteur', { vehicule_id: vehiculeId, date });
}

export function createSinistre(payloadOrFormData) {
  if (payloadOrFormData instanceof FormData) {
    return apiPostMultipart('sinistres.create', payloadOrFormData);
  }
  return apiPost('sinistres.create', payloadOrFormData, { write: true });
}

export function listSinistres(params = {}) {
  return apiGet('sinistres.list', params);
}

export function getSinistre(id) {
  return apiGet('sinistres.get', { id });
}

export function urlFichierSinistre(id, miniature = false) {
  const params = new URLSearchParams({ action: 'sinistres.fichier', id });
  if (miniature) params.set('miniature', '1');
  return `/api/index.php?${params.toString()}`;
}

export function declarerSinistreAssureur(payload) {
  return apiPost('sinistres.declarer_assureur', payload, { write: true });
}

export function completerSinistre(payload) {
  return apiPost('sinistres.completer', payload, { write: true });
}

export function addEtapeSinistre(payloadOrFormData) {
  if (payloadOrFormData instanceof FormData) {
    return apiPostMultipart('sinistres.etapes.add', payloadOrFormData);
  }
  return apiPost('sinistres.etapes.add', payloadOrFormData, { write: true });
}

export function cloreSinistre(payloadOrFormData) {
  if (payloadOrFormData instanceof FormData) {
    return apiPostMultipart('sinistres.clore', payloadOrFormData);
  }
  return apiPost('sinistres.clore', payloadOrFormData, { write: true });
}

export function getSinistresAmendesConducteur(conducteurId) {
  return apiGet('sinistres_amendes.conducteur', { conducteur_id: conducteurId });
}

// ------------------------------------------------------------------ Phase 7 : Commercialisation

export function getAbonnement() {
  return apiGet('abonnement.get');
}

export function createCheckoutAbonnement(payload) {
  return apiPost('abonnement.checkout', payload, { write: true });
}

export function openPortailStripe() {
  return apiPost('abonnement.portail', {}, { write: true });
}

export function changerForfaitAbonnement(forfait, periodicite) {
  return apiPost('abonnement.changer', { forfait, periodicite }, { write: true });
}

export function resilierAbonnement(motif = null) {
  return apiPost('abonnement.resilier', { motif }, { write: true });
}

/** Relance le prélèvement refusé. */
export function reessayerPaiementAbonnement() {
  return apiPost('abonnement.reessayer', {}, { write: true });
}

export function reprendreAbonnement() {
  return apiPost('abonnement.reprendre', {}, { write: true });
}

export function exporterDonneesEntreprise() {
  return apiPost('abonnement.export', {}, { write: true });
}

// ------------------------------------------------------------------ Accueil v2 : widgets & détails

export function getAccueilWidgets() {
  return apiGet('accueil.widgets');
}

export function getAccueilWidgetsConducteur() {
  return apiGet('accueil.widgets_conducteur');
}

export function getAccueilDetail(widget, periode = null) {
  const params = { widget };
  if (periode) {
    params.periode = periode;
  }
  return apiGet('accueil.detail', params);
}

/** Le conducteur relit sa facture avant la validation, ou annule son envoi. */
export function completerFacture(payload) {
  return apiPost('factures.completer', payload, { write: true });
}

export function annulerFacture(id, { remplacee = false } = {}) {
  return apiPost('factures.annuler', { id, remplacee }, { write: true });
}

export function getClePush() {
  return apiGet('push.cle');
}

export function abonnerPush(payload) {
  return apiPost('push.abonner', payload, { write: true });
}

export function desabonnerPush(adresse) {
  return apiPost('push.desabonner', { adresse }, { write: true });
}

export function relancerSaisies({ conducteurId = null, tous = false } = {}) {
  return apiPost('saisies.relancer', tous ? { tous: true } : { conducteur_id: conducteurId }, { write: true });
}

// ------------------------------------------------------------------ Centre de notifications

export function listNotifications() {
  return apiGet('notifications.list');
}

/** Marque des notifications comme lues, ou toutes. */
export function lireNotifications(ids = null) {
  return apiPost('notifications.lire', ids ? { ids } : { toutes: true }, { write: true });
}

// ------------------------------------------------------------------ Photo de véhicule

/** Envoie une photo JPG/PNG de véhicule et retourne { photoId }. */
export function envoyerPhotoVehicule(fichier, { signal = null } = {}) {
  const fd = new FormData();
  fd.append('photo', fichier);
  return postMultipart('vehicules.envoyer_photo', fd, { signal });
}

/** Fait lire une photo déjà envoyée : { etat, plaque, marque, modele, categorie, plaqueExistante }. */
export function lirePhotoVehicule(photoId, { signal } = {}) {
  return apiPost('vehicules.lire_photo', { photo_id: photoId }, { write: true, signal });
}

const cachePhotosVehicules = new Map();

/** Révoque toutes les URLs blob: des photos de véhicules et vide le cache mémoire. */
export function viderCachePhotosVehicules() {
  for (const entree of cachePhotosVehicules.values()) {
    if (entree.url) URL.revokeObjectURL(entree.url);
  }
  cachePhotosVehicules.clear();
}

/** URL de l'image d'un véhicule (chargée via fetchBlobApi, jamais directement dans src). */
export function urlPhotoVehicule(vehiculeId, miniature = false) {
  return `/api/index.php?action=vehicules.photo&id=${encodeURIComponent(vehiculeId)}${miniature ? '&miniature=1' : ''}`;
}

/**
 * Charge la photo d'un véhicule dans une balise img en partageant les requêtes en cours
 * et en mettant en cache les URLs blob: par (photoId, taille).
 */
export async function chargerPhotoVehicule(img, vehiculeId, photoId, miniature = false) {
  const cle = `${photoId}:${miniature ? 'm' : 'g'}`;
  img.dataset.demande = cle;
  let entree = cachePhotosVehicules.get(cle);
  if (entree?.url) {
    img.src = entree.url;
    return;
  }
  if (!entree) {
    const promesse = fetchBlobApi(urlPhotoVehicule(vehiculeId, miniature))
      .then(({ blob }) => {
        const url = URL.createObjectURL(blob);
        const courante = cachePhotosVehicules.get(cle);
        if (courante) {
          courante.url = url;
          courante.promesse = null;
        }
        return url;
      })
      .catch((err) => {
        cachePhotosVehicules.delete(cle);
        throw err;
      });
    entree = { url: null, promesse };
    cachePhotosVehicules.set(cle, entree);
  }
  try {
    const url = await entree.promesse;
    if (img.dataset.demande !== cle) return;
    img.src = url;
  } catch {
    if (img.dataset.demande !== cle) return;
    img.dispatchEvent(new Event('image-indisponible'));
  }
}
