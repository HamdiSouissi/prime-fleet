// Chargement de l'ouverture (036 à 039). Le dessin est déjà dans la page : ce module suit la vraie progression.

import { apiAuRepos } from './api.js';

const el = document.getElementById('chargement');
const rapide = Boolean(el?.classList.contains('is-rapide'));
const root = document.getElementById('app');
const attendre = (ms) => new Promise((fin) => { setTimeout(fin, ms); });
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let parti = !el;

/** Suit des promesses : l'anneau avance à chaque étape terminée. */
export function suivreChargement(etapes) {
  if (!el || rapide) return;
  let faites = 0;
  for (const e of etapes) {
    Promise.resolve(e).catch(() => {}).then(() => {
      faites += 1;
      el.style.setProperty('--pf-charge', String(faites / etapes.length));
    });
  }
}

/** Image nécessaire au premier écran. */
export const image = (src) => new Promise((fin) => {
  const i = new Image();
  i.onload = fin;
  i.onerror = fin;
  i.src = src;
});

async function retirer() {
  root.classList.remove('is-flou');
  root.inert = false;
  el.classList.add('is-parti');
  await attendre(200);
  el.remove();
}

/** Vers la connexion : l'anneau se ferme, la branche se dessine, « Tout est prêt », fondu. */
export async function finirVersConnexion() {
  if (parti) return;
  parti = true;
  if (rapide) {
    retirer();
    return;
  }
  el.style.setProperty('--pf-charge', '1');
  await attendre(calme ? 0 : 300);
  el.classList.add('is-pret');
  await attendre(calme ? 0 : 1200);
  retirer();
}

/** Vers l'application : elle est montée, floutée, et se dévoile dès que ses données sont arrivées. */
export async function finirVersApplication() {
  if (parti) return;
  parti = true;
  if (!rapide) {
    retirer();
    return;
  }
  root.classList.add('is-flou');
  root.inert = true;
  el.classList.add('is-monte');
  await Promise.race([apiAuRepos(), attendre(3000)]);
  retirer();
}
