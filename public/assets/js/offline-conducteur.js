// Stockage hors ligne de l'espace conducteur (IndexedDB) :
// - file d'attente de saisies (kilométrage, plein, anomalie) avec client_id unique (zéro doublon) ;
// - cache local des documents « Mon véhicule » / « Mes documents » pour consultation sans réseau ;
// - instantané local de l'état conducteur ;
// - effacement intégral à la déconnexion.

const DB_NAME = 'pf_conducteur_offline';
const DB_VERSION = 1;
const STORE_QUEUE = 'file_attente';
const STORE_DOCS = 'documents_hors_ligne';
const STORE_STATE = 'etat_conducteur';

let dbPromise = null;

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_QUEUE)) {
          db.createObjectStore(STORE_QUEUE, { keyPath: 'clientId' });
        }
        if (!db.objectStoreNames.contains(STORE_DOCS)) {
          db.createObjectStore(STORE_DOCS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE, { keyPath: 'cle' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function withStore(storeName, mode, fn) {
  return openDb().then((db) => {
    if (!db) {
      return null;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      let result;
      try {
        result = fn(store);
      } catch (err) {
        reject(err);
        return;
      }
      tx.oncomplete = () => resolve(result instanceof IDBRequest ? result.result : result);
      tx.onerror = () => reject(tx.error);
    });
  });
}

/** Génère un UUID v4 côté client pour dédupliquer chaque saisie hors ligne. */
export function genererClientId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Ajoute une saisie (kilometrage, plein ou anomalie) dans la file d'attente locale. */
export async function ajouterEnAttente({ type, payload, fichiers = [], resume = '' }) {
  const clientId = payload?.client_id || genererClientId();
  const item = {
    clientId,
    type,
    payload: { ...payload, client_id: clientId },
    fichiers,
    resume,
    creeLe: new Date().toISOString(),
  };
  await withStore(STORE_QUEUE, 'readwrite', (s) => s.put(item));
  window.dispatchEvent(new CustomEvent('pf:offline-queue', { detail: { action: 'add', item } }));
  return item;
}

/** Retourne toutes les saisies en attente triées de la plus ancienne à la plus récente. */
export async function listerEnAttente() {
  const rows = (await withStore(STORE_QUEUE, 'readonly', (s) => s.getAll())) || [];
  return rows.sort((a, b) => String(a.creeLe).localeCompare(String(b.creeLe)));
}

export async function supprimerEnAttente(clientId) {
  await withStore(STORE_QUEUE, 'readwrite', (s) => s.delete(clientId));
  window.dispatchEvent(new CustomEvent('pf:offline-queue', { detail: { action: 'remove', clientId } }));
}

let syncEnCours = false;

/**
 * Envoie les saisies en attente dès que le réseau est disponible.
 * `envoyeurs` : { preparer(), kilometrage(item), plein(item), anomalie(item) }.
 * - Ne supprime JAMAIS un élément sur 401/403/419 (session expirée ou CSRF à rafraîchir).
 * - Sur erreur métier (400/409), conserve l'élément avec son motif d'erreur visible au conducteur.
 */
export async function synchroniserFileAttente(envoyeurs) {
  if (syncEnCours || !navigator.onLine) {
    return { envoyes: 0, restants: (await listerEnAttente()).length };
  }
  const initItems = await listerEnAttente();
  if (initItems.length === 0) {
    return { envoyes: 0, restants: 0 };
  }
  syncEnCours = true;
  let envoyes = 0;
  try {
    if (typeof envoyeurs?.preparer === 'function') {
      try {
        await envoyeurs.preparer();
      } catch (err) {
        if (err && (err.status === 401 || err.status === 403 || err.status === 419)) {
          window.dispatchEvent(new CustomEvent('pf:offline-auth-required', { detail: { message: err.message } }));
        }
        return { envoyes: 0, restants: initItems.length };
      }
    }

    const items = await listerEnAttente();
    for (const item of items) {
      if (!navigator.onLine) {
        break;
      }
      const fn = envoyeurs?.[item.type];
      if (typeof fn !== 'function') {
        continue;
      }
      try {
        await fn(item);
        await supprimerEnAttente(item.clientId);
        envoyes++;
      } catch (err) {
        const status = err && typeof err.status === 'number' ? err.status : 0;
        if (status === 401 || status === 403 || status === 419) {
          // Session expirée ou jeton CSRF refusé : on garde la saisie et on demande reconnexion.
          window.dispatchEvent(new CustomEvent('pf:offline-auth-required', { detail: { message: err.message } }));
          break;
        }
        if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
          // Refus métier (400, 409) : garder visible au conducteur avec la raison du refus.
          await withStore(STORE_QUEUE, 'readwrite', (s) => s.put({
            ...item,
            erreur: err.message || 'Envoi refusé par le serveur.',
          }));
          window.dispatchEvent(new CustomEvent('pf:offline-queue', { detail: { action: 'error', clientId: item.clientId } }));
        } else {
          // Coupure réseau ou erreur serveur 5xx : on réessaiera plus tard.
          break;
        }
      }
    }
    const restants = (await listerEnAttente()).length;
    if (envoyes > 0) {
      window.dispatchEvent(new CustomEvent('pf:offline-sync', { detail: { envoyes, restants } }));
    }
    return { envoyes, restants };
  } finally {
    syncEnCours = false;
  }
}

/** Enregistre un document (PDF/image) en local pour lecture hors ligne. */
export async function cacherDocumentHorsLigne(id, meta, blob) {
  await withStore(STORE_DOCS, 'readwrite', (s) => s.put({
    id: String(id),
    nomAffiche: meta?.nomAffiche || 'Document',
    mime: meta?.mime || blob.type || 'application/octet-stream',
    blob,
    misAJourLe: new Date().toISOString(),
  }));
}

export async function lireDocumentHorsLigne(id) {
  return (await withStore(STORE_DOCS, 'readonly', (s) => s.get(String(id)))) || null;
}

export async function listerIdsDocumentsHorsLigne() {
  const keys = (await withStore(STORE_DOCS, 'readonly', (s) => s.getAllKeys())) || [];
  return new Set(keys.map(String));
}

export async function sauverEtatLocal(cle, valeur) {
  await withStore(STORE_STATE, 'readwrite', (s) => s.put({ cle, valeur, misAJourLe: new Date().toISOString() }));
}

export async function lireEtatLocal(cle) {
  const row = await withStore(STORE_STATE, 'readonly', (s) => s.get(cle));
  return row ? row.valeur : null;
}

/** Efface toutes les données locales conducteur (obligatoire à la déconnexion). */
export async function viderDonneesHorsLigne() {
  try {
    await withStore(STORE_QUEUE, 'readwrite', (s) => s.clear());
    await withStore(STORE_DOCS, 'readwrite', (s) => s.clear());
    await withStore(STORE_STATE, 'readwrite', (s) => s.clear());
  } catch {
    // IndexedDB indisponible ou déjà vide.
  }
}
