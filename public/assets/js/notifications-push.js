// Notifications du téléphone et de l'ordinateur (021) : Web Push natif, sans bibliothèque ni service payant.
import { abonnerPush, desabonnerPush, getClePush } from './api.js';

const DEMANDE = 'pf-notifications-demandees';
let cle = '';

const possible = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const octets = (b64) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const texte = (tampon) => btoa(String.fromCharCode(...new Uint8Array(tampon))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function abonner() {
  const sw = await navigator.serviceWorker.ready;
  let a = await sw.pushManager.getSubscription();
  // Une clé changée côté serveur rend l'ancien abonnement inutilisable.
  if (a && a.options?.applicationServerKey && texte(a.options.applicationServerKey) !== cle.replace(/=+$/, '')) { await a.unsubscribe(); a = null; }
  a ||= await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) });
  await abonnerPush({ adresse: a.endpoint, p256dh: texte(a.getKey('p256dh')), auth: texte(a.getKey('auth')) });
}

/** À l'ouverture : lit la clé et rattache l'appareil au compte si l'accord est déjà donné. Ne demande rien. */
export async function preparerNotifications() {
  if (!possible() || !navigator.onLine) return;
  try {
    cle = (await getClePush())?.cle || '';
    if (cle && Notification.permission === 'granted') await abonner();
  } catch { /* les e-mails partent toujours */ }
}

/** Après un geste de la personne : demande l'accord une seule fois par appareil. */
export function abonnerAppareil() {
  if (!cle || !possible() || Notification.permission !== 'default') return;
  try {
    if (localStorage.getItem(DEMANDE)) return;
    localStorage.setItem(DEMANDE, '1');
  } catch { return; }
  // L'appel doit rester dans le geste, sans attente avant lui.
  Promise.resolve(Notification.requestPermission()).then((r) => (r === 'granted' ? abonner() : null)).catch(() => {});
}

/** Avant la déconnexion : cet appareil ne reçoit plus les messages du compte. */
export async function detacherAppareil() {
  if (!possible() || Notification.permission !== 'granted') return;
  try {
    const sw = await navigator.serviceWorker.getRegistration();
    const a = await sw?.pushManager.getSubscription();
    if (!a) return;
    // Même si le serveur ne répond pas, le navigateur coupe l'abonnement.
    await desabonnerPush(a.endpoint).catch(() => {});
    await a.unsubscribe();
  } catch { /* la session se ferme quand même */ }
}
