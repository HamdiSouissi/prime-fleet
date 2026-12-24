/* Prime Fleet — module unique d'animations macOS et mobile (docs/ANIMATIONS.md).
 * Basé sur Web Animations API (element.animate) + transitions CSS, sans dépendance.
 * Respecte prefers-reduced-motion en direct et l'interruptibilité sur chaque geste. */

const mediaReduce = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false, addEventListener() {} };

const mediaHoverFine = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(hover: hover) and (pointer: fine)')
  : { matches: false, addEventListener() {} };

let mouvementReduit = Boolean(mediaReduce.matches);
const ecouteursReduce = new Set();

if (typeof mediaReduce.addEventListener === 'function') {
  mediaReduce.addEventListener('change', (ev) => {
    mouvementReduit = Boolean(ev.matches);
    ecouteursReduce.forEach((fn) => {
      try {
        fn(mouvementReduit);
      } catch {
        // Ignore une erreur d'écouteur individuel.
      }
    });
  });
}

/** Indique si l'utilisateur demande la réduction des animations. */
export function estMouvementReduit() {
  return mouvementReduit;
}

/** S'abonne aux changements en direct de prefers-reduced-motion. Retourne une fonction de désabonnement. */
export function surChangementMouvementReduit(callback) {
  ecouteursReduce.add(callback);
  return () => ecouteursReduce.delete(callback);
}

/** Lit un jeton de durée (ms) depuis tokens.css, avec valeur de secours numérique. */
function lireDureeMs(varCss, secoursMs) {
  if (typeof document === 'undefined') {
    return secoursMs;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varCss).trim();
  if (!raw) {
    return secoursMs;
  }
  if (raw.endsWith('ms')) {
    const v = Number.parseFloat(raw);
    return Number.isFinite(v) ? v : secoursMs;
  }
  if (raw.endsWith('s')) {
    const v = Number.parseFloat(raw) * 1000;
    return Number.isFinite(v) ? v : secoursMs;
  }
  return secoursMs;
}

/** Lit un jeton de courbe CSS depuis tokens.css. */
function lireCourbe(varCss, secours) {
  if (typeof document === 'undefined') {
    return secours;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varCss).trim();
  return raw || secours;
}

/** Annule proprement toute animation Web Animations en cours sur un élément (interruptibilité). */
const animationsActives = new WeakMap();

export function annulerAnimation(el) {
  if (!el) {
    return;
  }
  const prev = animationsActives.get(el);
  if (prev) {
    try {
      prev.cancel();
    } catch {
      // Déjà terminée.
    }
    animationsActives.delete(el);
  }
}

/**
 * Exécute une animation Web Animations interruptible avec gestion automatique de will-change.
 * Si prefers-reduced-motion est actif, exécute un simple fondu d'au plus 120 ms.
 */
function lancerAnimation(el, keyframes, options, willChange = 'transform, opacity', fonduReduit = null) {
  if (!el || typeof el.animate !== 'function') {
    return Promise.resolve();
  }
  annulerAnimation(el);

  const estReduit = mouvementReduit;
  const frames = estReduit
    ? (fonduReduit || [{ opacity: 0 }, { opacity: 1 }])
    : keyframes;
  const opts = estReduit
    ? {
        duration: Math.min(lireDureeMs('--pf-dur-reduced', 120), 120),
        easing: 'linear',
        fill: options.fill || 'none',
      }
    : options;

  const wc = estReduit ? 'opacity' : willChange;
  el.style.setProperty('will-change', wc);

  const anim = el.animate(frames, opts);
  animationsActives.set(el, anim);

  return anim.finished
    .catch(() => undefined)
    .finally(() => {
      // Une animation `fill: forwards` tient encore l'élément (réduit, transparent) une fois finie :
      // elle reste suivie pour qu'annulerAnimation() puisse la retirer à la réouverture.
      if (animationsActives.get(el) === anim && opts.fill !== 'forwards') {
        animationsActives.delete(el);
      }
      el.style.removeProperty('will-change');
    });
}

// ============================================================================
// 1. Dock ordinateur : grossissement cosinus au survol (rAF) + rebond au clic
// ============================================================================

/**
 * Active le grossissement macOS sur le dock ordinateur :
 * ×1,6 sous la souris, voisines en cosinus sur ~150 px, base alignée en bas,
 * marges ajustées pour éviter tout chevauchement, nom au-dessus (fondu 120 ms).
 * Actif uniquement avec (hover: hover) and (pointer: fine) et hors prefers-reduced-motion.
 *
 * @param {HTMLElement} dockEl
 * @param {{ selecteurItems?: string, tooltipEl?: HTMLElement|null, obtenirLibelle?: (el: HTMLElement) => string }} [opts]
 * @returns {() => void} fonction de nettoyage
 */
export function attacherDockMagnification(dockEl, opts = {}) {
  if (!dockEl) {
    return () => {};
  }
  const selecteur = opts.selecteurItems || '.pf-dock-btn';
  const tooltipEl = opts.tooltipEl || null;
  const obtenirLibelle = opts.obtenirLibelle || ((el) => el.getAttribute('aria-label') || el.dataset.label || '');

  let rafId = 0;
  let pointeurX = null;
  let centresBase = [];
  let items = [];

  // Mesure une seule fois à l'entrée du dock (aucune lecture de layout dans rAF).
  function mesurerItems() {
    items = Array.from(dockEl.querySelectorAll(selecteur));
    centresBase = items.map((item) => {
      const r = item.getBoundingClientRect();
      return { cx: r.left + r.width / 2, largeur: r.width };
    });
  }

  function reinitialiser() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    pointeurX = null;
    dockEl.classList.remove('is-dock-live');
    items.forEach((item) => {
      item.style.removeProperty('--pf-dock-scale');
      item.style.removeProperty('--pf-dock-margin');
      item.style.removeProperty('will-change');
    });
    if (tooltipEl) {
      tooltipEl.classList.remove('is-visible');
    }
  }

  function appliquerFrame() {
    rafId = 0;
    if (pointeurX === null || mouvementReduit || !mediaHoverFine.matches) {
      reinitialiser();
      return;
    }
    let meilleurIndex = -1;
    let meilleureDist = Infinity;

    for (let i = 0; i < items.length; i++) {
      const base = centresBase[i];
      if (!base) {
        continue;
      }
      const dist = Math.abs(pointeurX - base.cx);
      const ratio = Math.min(dist / 150, 1);
      const scale = 1 + 0.6 * Math.max(0, Math.cos((ratio * Math.PI) / 2));
      const marginPx = (scale - 1) * (base.largeur * 0.56);
      items[i].style.setProperty('--pf-dock-scale', scale.toFixed(3));
      items[i].style.setProperty('--pf-dock-margin', `${marginPx.toFixed(1)}px`);
      if (dist < meilleureDist) {
        meilleureDist = dist;
        meilleurIndex = i;
      }
    }

    if (tooltipEl && meilleurIndex >= 0 && meilleureDist <= 90) {
      const actif = items[meilleurIndex];
      const base = centresBase[meilleurIndex];
      const nom = obtenirLibelle(actif);
      if (nom) {
        tooltipEl.textContent = nom;
        tooltipEl.style.setProperty('--pf-tip-x', `${Math.round(base.cx)}px`);
        tooltipEl.classList.add('is-visible');
      } else {
        tooltipEl.classList.remove('is-visible');
      }
    } else if (tooltipEl) {
      tooltipEl.classList.remove('is-visible');
    }
  }

  function onMouseEnter(ev) {
    if (mouvementReduit || !mediaHoverFine.matches) {
      return;
    }
    mesurerItems();
    items.forEach((item) => item.style.setProperty('will-change', 'transform'));
    dockEl.classList.add('is-dock-live');
    pointeurX = ev.clientX;
    if (!rafId) {
      rafId = requestAnimationFrame(appliquerFrame);
    }
  }

  function onMouseMove(ev) {
    if (mouvementReduit || !mediaHoverFine.matches) {
      return;
    }
    if (items.length === 0) {
      mesurerItems();
      dockEl.classList.add('is-dock-live');
    }
    pointeurX = ev.clientX;
    if (!rafId) {
      rafId = requestAnimationFrame(appliquerFrame);
    }
  }

  function onMouseLeave() {
    reinitialiser();
  }

  dockEl.addEventListener('mouseenter', onMouseEnter);
  dockEl.addEventListener('mousemove', onMouseMove);
  dockEl.addEventListener('mouseleave', onMouseLeave);
  const offReduce = surChangementMouvementReduit((reduit) => {
    if (reduit) {
      reinitialiser();
    }
  });

  return () => {
    reinitialiser();
    dockEl.removeEventListener('mouseenter', onMouseEnter);
    dockEl.removeEventListener('mousemove', onMouseMove);
    dockEl.removeEventListener('mouseleave', onMouseLeave);
    offReduce();
  };
}

/**
 * Rebond d'une icône du dock : deux sauts (−22 px puis −9 px) sur 620 ms.
 * Sur mobile (petit rebond 200 ms), passer { mobile: true }.
 */
export function rebondIcone(el, opts = {}) {
  if (!el || mouvementReduit) {
    return Promise.resolve();
  }
  if (opts.mobile) {
    return lancerAnimation(
      el,
      [
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(-6px) scale(1.06)', offset: 0.45 },
        { transform: 'translateY(0) scale(1)' },
      ],
      {
        duration: lireDureeMs('--pf-dur-dock-reset', 200),
        easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
      },
      'transform'
    );
  }
  return lancerAnimation(
    el,
    [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-22px)', offset: 0.3 },
      { transform: 'translateY(0)', offset: 0.55 },
      { transform: 'translateY(-9px)', offset: 0.75 },
      { transform: 'translateY(0)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-bounce', 620),
      easing: lireCourbe('--pf-ease-bounce', 'cubic-bezier(.3, .6, .4, 1)'),
    },
    'transform'
  );
}

// ============================================================================
// 2. Fenêtres : ouverture FLIP, fermeture, réduction vers le dock, agrandir
// ============================================================================

/**
 * Calcule la transformation FLIP pour amener un élément (à sa position finale)
 * sur un rectangle source (icône du dock ou widget).
 */
function calculFlipTransform(cibleRect, sourceRect, echelleMin = 0.08) {
  const dx = (sourceRect.left + sourceRect.width / 2) - (cibleRect.left + cibleRect.width / 2);
  const dy = (sourceRect.top + sourceRect.height / 2) - (cibleRect.top + cibleRect.height / 2);
  const sx = cibleRect.width > 0 ? Math.max(echelleMin, sourceRect.width / cibleRect.width) : echelleMin;
  const sy = cibleRect.height > 0 ? Math.max(echelleMin, sourceRect.height / cibleRect.height) : echelleMin;
  return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
}

/**
 * Ouvre une fenêtre ou un panneau de détail depuis un rectangle (icône dock ou widget) en FLIP.
 *
 * @param {HTMLElement} el
 * @param {DOMRect|null} sourceRect
 * @param {{ dureeVar?: string, dureeSecours?: number, courbeVar?: string, courbeSecours?: string, echelleMin?: number, departOpacite?: number }} [opts]
 */
export function ouvrirDepuisRect(el, sourceRect, opts = {}) {
  if (!el) {
    return Promise.resolve();
  }
  const duree = lireDureeMs(opts.dureeVar || '--pf-dur-open-win', opts.dureeSecours || 380);
  const courbe = lireCourbe(opts.courbeVar || '--pf-ease-decel', opts.courbeSecours || 'cubic-bezier(.2, .8, .2, 1)');
  const departOpacite = opts.departOpacite ?? 0;

  if (!sourceRect || mouvementReduit) {
    return lancerAnimation(
      el,
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: Math.min(duree, lireDureeMs('--pf-dur-reduced', 120)), easing: 'linear' },
      'opacity'
    );
  }

  const cibleRect = el.getBoundingClientRect();
  const fromTransform = calculFlipTransform(cibleRect, sourceRect, opts.echelleMin ?? 0.12);

  return lancerAnimation(
    el,
    [
      { opacity: departOpacite, transform: fromTransform },
      // Opaque dès le premier tiers : on voit la fenêtre grandir, pas seulement apparaître.
      { opacity: 1, offset: 0.3 },
      { opacity: 1, transform: 'none' },
    ],
    { duration: duree, easing: courbe },
    'transform, opacity'
  );
}

/**
 * Referme une fenêtre de détail vers un rectangle cible (recalculé au moment de la fermeture).
 */
export function fermerVersRect(el, cibleRect, opts = {}) {
  if (!el) {
    return Promise.resolve();
  }
  const duree = lireDureeMs(opts.dureeVar || '--pf-dur-flip-out', opts.dureeSecours || 280);
  const courbe = lireCourbe(opts.courbeVar || '--pf-ease-flip-out', opts.courbeSecours || 'cubic-bezier(.4, 0, .6, 1)');

  if (!cibleRect || mouvementReduit) {
    return lancerAnimation(
      el,
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: lireDureeMs('--pf-dur-reduced', 120), easing: 'linear', fill: 'forwards' },
      'opacity',
      [{ opacity: 1 }, { opacity: 0 }]
    );
  }

  const courantRect = el.getBoundingClientRect();
  const toTransform = calculFlipTransform(courantRect, cibleRect, opts.echelleMin ?? 0.08);

  return lancerAnimation(
    el,
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: toTransform },
    ],
    { duration: duree, easing: courbe, fill: 'forwards' },
    'transform, opacity',
    [{ opacity: 1 }, { opacity: 0 }]
  );
}

/** Fermeture standard d'une fenêtre (bouton rouge) : réduction 88 % + fondu, 220 ms. */
export function fermerFenetre(el) {
  return lancerAnimation(
    el,
    [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(0.88)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-close-win', 220),
      easing: lireCourbe('--pf-ease-accel', 'cubic-bezier(.4, 0, 1, 1)'),
      fill: 'forwards',
    },
    'transform, opacity',
    [{ opacity: 1 }, { opacity: 0 }]
  );
}

/** Nombre de bandes de l'effet génie : les bords étant raccordés, 14 suffisent à une courbe lisse. */
const BANDES_GENIE = 14;
/** Avancement d'un génie interrompu, repris par l'animation inverse lancée dans la foulée. */
const genieInterrompu = new WeakMap();

const lisser = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};
const melanger = (de, vers, t) => de + (vers - de) * t;

/** Copie inerte d'une fenêtre, avec ses saisies. */
function copierFenetre(el) {
  const copie = el.cloneNode(true);
  copie.classList.remove('is-focused', 'is-genie');
  copie.classList.add('is-animating');
  ['role', 'aria-label', 'tabindex'].forEach((nom) => copie.removeAttribute(nom));
  copie.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  const champs = copie.querySelectorAll('input, select, textarea');
  el.querySelectorAll('input, select, textarea').forEach((source, i) => {
    // Sans nom, un bouton radio copié ne décoche pas l'original.
    champs[i].removeAttribute('name');
    if (source.type !== 'file') {
      champs[i].value = source.value;
    }
    if ('checked' in source) {
      champs[i].checked = source.checked;
    }
  });
  return copie;
}

/** Découpe la copie d'une fenêtre en bandes horizontales, à poser sur l'original. */
function construireBandes(el) {
  const largeur = el.offsetWidth;
  const hauteur = el.offsetHeight;
  const pas = hauteur / BANDES_GENIE;
  const defiles = [];
  const zones = [];
  el.querySelectorAll('*').forEach((n, i) => {
    if (n.scrollHeight > n.clientHeight && /auto|scroll/.test(getComputedStyle(n).overflowY)) {
      zones.push(i);
    }
    if (n.scrollTop > 0 || n.scrollLeft > 0) {
      defiles.push([i, n.scrollTop, n.scrollLeft]);
    }
  });

  const modele = copierFenetre(el);
  Object.assign(modele.style, { left: '0', width: `${largeur}px`, height: `${hauteur}px`, willChange: 'auto' });
  // Sans barre de défilement, le navigateur ne crée pas un calque par zone et par bande.
  const noeudsModele = modele.querySelectorAll('*');
  zones.forEach((i) => { noeudsModele[i].style.overflow = 'hidden'; });

  const fantome = document.createElement('div');
  fantome.className = 'pf-genie';
  fantome.setAttribute('aria-hidden', 'true');
  fantome.inert = true;
  fantome.style.zIndex = el.style.zIndex;
  const bandes = [];
  for (let i = 0; i < BANDES_GENIE; i += 1) {
    const bande = document.createElement('div');
    bande.className = 'pf-genie-bande';
    bande.style.width = `${largeur}px`;
    // 1 px de recouvrement : aucune ligne claire entre deux bandes.
    bande.style.height = `${pas + 1}px`;
    const contenu = modele.cloneNode(true);
    contenu.style.top = `${-i * pas}px`;
    bande.append(contenu);
    fantome.append(bande);
    bandes.push(bande);
  }
  el.after(fantome);
  if (defiles.length > 0) {
    bandes.forEach((bande) => {
      const noeuds = bande.firstElementChild.querySelectorAll('*');
      defiles.forEach(([i, haut, gauche]) => {
        noeuds[i].scrollTop = haut;
        noeuds[i].scrollLeft = gauche;
      });
    });
  }
  return { fantome, bandes, largeur, pas };
}

/**
 * Effet génie de macOS : le bas de la fenêtre est aspiré vers l'icône du dock, ses côtés se courbent
 * en entonnoir, puis le haut suit. `ouvrir` joue le mouvement inverse.
 */
function animerGenie(el, iconeRect, { ouvrir }) {
  annulerAnimation(el);
  const repris = genieInterrompu.get(el);
  genieInterrompu.delete(el);
  const repere = el.offsetParent.getBoundingClientRect();
  const gauche = el.offsetLeft;
  const droite = gauche + el.offsetWidth;
  const haut = el.offsetTop;
  const bas = haut + el.offsetHeight;
  const cibleGauche = iconeRect.left - repere.left;
  const cibleDroite = iconeRect.right - repere.left;
  const cibleY = iconeRect.top - repere.top + iconeRect.height / 2;
  const course = Math.max(40, cibleY - haut);
  const { fantome, bandes, largeur, pas } = construireBandes(el);

  const dessiner = (t) => {
    const courbure = lisser(t / 0.45);
    const hautT = melanger(haut, cibleY, lisser((t - 0.2) / 0.8));
    const basT = melanger(bas, cibleY, lisser(t / 0.6));
    const ligne = (i) => {
      const y = melanger(hautT, basT, i / BANDES_GENIE);
      const entonnoir = courbure * lisser((y - haut) / course);
      return { y, g: melanger(gauche, cibleGauche, entonnoir), d: melanger(droite, cibleDroite, entonnoir) };
    };
    let l0 = ligne(0);
    bandes.forEach((bande, i) => {
      const l1 = ligne(i + 1);
      // Projection du rectangle de la bande sur un trapèze à bords horizontaux.
      const rapport = (l0.d - l0.g) / (l1.d - l1.g);
      const m = [
        (l0.d - l0.g) / largeur, 0, 0, 0,
        (l1.g * rapport - l0.g) / pas, (l1.y * rapport - l0.y) / pas, 0, (rapport - 1) / pas,
        0, 0, 1, 0,
        l0.g, l0.y, 0, 1,
      ];
      bande.style.transform = `matrix3d(${m.map((v) => v.toFixed(8)).join(',')})`;
      l0 = l1;
    });
  };

  return new Promise((resolve) => {
    const arrivee = ouvrir ? 0 : 1;
    const origine = repris ?? 1 - arrivee;
    const duree = lireDureeMs('--pf-dur-genie', 520) * Math.abs(arrivee - origine);
    let t = origine;
    let debut = null;
    let image = 0;

    const finir = () => {
      cancelAnimationFrame(image);
      fantome.remove();
      el.classList.remove('is-genie');
      if (animationsActives.get(el) === suivi) {
        animationsActives.delete(el);
      }
      resolve();
    };
    const suivi = {
      cancel: () => {
        genieInterrompu.set(el, t);
        // Seule une animation lancée dans la foulée repart de là.
        queueMicrotask(() => genieInterrompu.delete(el));
        finir();
      },
    };
    const avancer = (maintenant) => {
      // L'horloge part à la première image affichée : le temps de copie n'écourte pas le mouvement.
      debut ??= maintenant;
      const p = duree > 0 ? Math.min(1, (maintenant - debut) / duree) : 1;
      if (p >= 1) {
        finir();
        return;
      }
      t = melanger(origine, arrivee, p);
      dessiner(t);
      image = requestAnimationFrame(avancer);
    };

    animationsActives.set(el, suivi);
    dessiner(t);
    el.classList.add('is-genie');
    image = requestAnimationFrame(avancer);
  });
}

/** Réduction d'une fenêtre dans son icône du dock (bouton jaune) : effet génie. */
export function reduireVersDock(el, iconeRect) {
  return iconeRect && !mouvementReduit ? animerGenie(el, iconeRect, { ouvrir: false }) : fermerVersRect(el, null);
}

/** Retour d'une fenêtre réduite : effet génie inverse, depuis son icône du dock. */
export function restaurerDepuisDock(el, iconeRect) {
  return iconeRect && !mouvementReduit ? animerGenie(el, iconeRect, { ouvrir: true }) : ouvrirDepuisRect(el, null);
}

/** Agrandissement ou restauration d'une fenêtre (bouton vert) en FLIP : 260 ms. */
export function agrandirFenetre(el, avantRect) {
  if (!el || !avantRect) {
    return Promise.resolve();
  }
  const apresRect = el.getBoundingClientRect();
  if (apresRect.width <= 0 || apresRect.height <= 0) {
    return Promise.resolve();
  }
  const fromTransform = calculFlipTransform(apresRect, avantRect, 0.2);

  return lancerAnimation(
    el,
    [
      { transform: fromTransform },
      { transform: 'none' },
    ],
    {
      duration: lireDureeMs('--pf-dur-zoom', 260),
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform',
    [{ opacity: 0.85 }, { opacity: 1 }]
  );
}

/** Passage d'une fenêtre au premier plan : légère impulsion 150 ms. */
export function premierPlanFenetre(el) {
  if (!el || mouvementReduit) {
    return Promise.resolve();
  }
  return lancerAnimation(
    el,
    [
      { transform: 'scale(0.992)' },
      { transform: 'scale(1)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-focus-win', 150),
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform'
  );
}

// ============================================================================
// 3. Feuilles, segments, menus, notifications, toasts et pages mobiles
// ============================================================================

/**
 * Ouvre une feuille (formulaire) : descend depuis le haut sur ordinateur (240 ms),
 * ou monte depuis le bas avec ressort sur mobile (320 ms).
 */
export function ouvrirFeuille(el, { mobile = false } = {}) {
  if (mobile) {
    return lancerAnimation(
      el,
      [
        { opacity: 0.6, transform: 'translateY(100%)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      {
        duration: lireDureeMs('--pf-dur-in', 320),
        easing: lireCourbe('--pf-ease-spring', 'cubic-bezier(.32, .72, 0, 1)'),
      },
      'transform, opacity'
    );
  }
  return lancerAnimation(
    el,
    [
      { opacity: 0, transform: 'translateY(-18px) scale(0.985)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-sheet-in', 240),
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform, opacity'
  );
}

/** Referme une feuille : remonte sur ordinateur (180 ms) ou redescend sur mobile (220 ms). */
export function fermerFeuille(el, { mobile = false } = {}) {
  if (mobile) {
    return lancerAnimation(
      el,
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0.4, transform: 'translateY(100%)' },
      ],
      {
        duration: lireDureeMs('--pf-dur-sheet-out-m', 220),
        easing: lireCourbe('--pf-ease-accel', 'cubic-bezier(.4, 0, 1, 1)'),
        fill: 'forwards',
      },
      'transform, opacity',
      [{ opacity: 1 }, { opacity: 0 }]
    );
  }
  return lancerAnimation(
    el,
    [
      { opacity: 1, transform: 'translateY(0) scale(1)' },
      { opacity: 0, transform: 'translateY(-14px) scale(0.985)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-close', 180),
      easing: lireCourbe('--pf-ease-accel', 'cubic-bezier(.4, 0, 1, 1)'),
      fill: 'forwards',
    },
    'transform, opacity',
    [{ opacity: 1 }, { opacity: 0 }]
  );
}

/** Fondu croisé d'un conteneur de contenu (onglets / segments) : 160 ms. */
export function fonduCroise(el) {
  return lancerAnimation(
    el,
    [{ opacity: 0 }, { opacity: 1 }],
    {
      duration: lireDureeMs('--pf-dur-hover', 160),
      easing: 'ease-out',
    },
    'opacity'
  );
}

/** Menu de la barre des menus : fondu + échelle 0,98 -> 1 sur 120 ms. */
export function ouvrirMenu(el) {
  return lancerAnimation(
    el,
    [
      { opacity: 0, transform: 'scale(0.98) translateY(-4px)' },
      { opacity: 1, transform: 'scale(1) translateY(0)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-menu', 120),
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform, opacity'
  );
}

/** Notification qui glisse depuis la droite avec léger rebond : 320 ms. */
export function glisserNotification(el) {
  return lancerAnimation(
    el,
    [
      { opacity: 0, transform: 'translateX(36px)' },
      { opacity: 1, transform: 'translateX(-4px)', offset: 0.78 },
      { opacity: 1, transform: 'translateX(0)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-in', 320),
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform, opacity'
  );
}

/** Notification qui sort vers la droite : 220 ms. */
export function fermerNotification(el) {
  return lancerAnimation(
    el,
    [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(36px)' },
    ],
    {
      duration: lireDureeMs('--pf-dur-sheet-out-m', 220),
      easing: lireCourbe('--pf-ease-accel', 'cubic-bezier(.4, 0, 1, 1)'),
      fill: 'forwards',
    },
    'transform, opacity',
    [{ opacity: 1 }, { opacity: 0 }]
  );
}

/** Toast / message de confirmation mobile : descend du haut (260 ms), ou remonte à la fermeture. */
export function animerToast(el, { sortir = false } = {}) {
  const duree = lireDureeMs('--pf-dur-zoom', 260);
  if (sortir) {
    return lancerAnimation(
      el,
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-20px)' },
      ],
      {
        duration: duree,
        easing: lireCourbe('--pf-ease-accel', 'cubic-bezier(.4, 0, 1, 1)'),
        fill: 'forwards',
      },
      'transform, opacity',
      [{ opacity: 1 }, { opacity: 0 }]
    );
  }
  return lancerAnimation(
    el,
    [
      { opacity: 0, transform: 'translateY(-20px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    {
      duration: duree,
      easing: lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)'),
    },
    'transform, opacity'
  );
}

/**
 * Transition de page mobile (300 ms) :
 * - sens 'avant' : entrante arrive par la droite, sortante recule de 30 % vers la gauche.
 * - sens 'retour' : inverse.
 */
export function transitionPageMobile(entranteEl, sortanteEl = null, sens = 'avant') {
  const duree = lireDureeMs('--pf-dur-open', 300);
  const courbe = lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)');
  const promesses = [];

  if (entranteEl) {
    const depart = sens === 'retour' ? 'translateX(-30%)' : 'translateX(100%)';
    promesses.push(
      lancerAnimation(
        entranteEl,
        [
          { opacity: sens === 'retour' ? 0.7 : 1, transform: depart },
          { opacity: 1, transform: 'translateX(0)' },
        ],
        { duration: duree, easing: courbe },
        'transform, opacity'
      )
    );
  }

  if (sortanteEl) {
    const fin = sens === 'retour' ? 'translateX(100%)' : 'translateX(-30%)';
    promesses.push(
      lancerAnimation(
        sortanteEl,
        [
          { opacity: 1, transform: 'translateX(0)' },
          { opacity: sens === 'retour' ? 0.8 : 0.7, transform: fin },
        ],
        { duration: duree, easing: courbe },
        'transform, opacity',
        [{ opacity: 1 }, { opacity: 0 }]
      )
    );
  }

  return Promise.all(promesses).then(() => undefined);
}

/**
 * Apparition séquentielle des widgets de l'accueil (30 ms d'écart, 320 ms,
 * translateY 8 px -> 0, scale 0.98 -> 1), une seule fois par session via sessionStorage.
 */
export function entreeWidgets(widgets, cleSession = 'pf_accueil_v2_vu') {
  const liste = Array.from(widgets || []);
  if (liste.length === 0) {
    return Promise.resolve();
  }
  try {
    if (cleSession && sessionStorage.getItem(cleSession) === '1') {
      return Promise.resolve();
    }
    if (cleSession) {
      sessionStorage.setItem(cleSession, '1');
    }
  } catch {
    // Stockage de session indisponible : on joue l'apparition sans erreur.
  }

  const duree = lireDureeMs('--pf-dur-in', 320);
  const ecart = lireDureeMs('--pf-dur-stagger', 30);
  const courbe = lireCourbe('--pf-ease-decel', 'cubic-bezier(.2, .8, .2, 1)');

  const promesses = liste.map((el, i) =>
    lancerAnimation(
      el,
      [
        { opacity: 0, transform: 'translateY(8px) scale(0.98)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: duree,
        delay: mouvementReduit ? 0 : i * ecart,
        easing: courbe,
        fill: 'backwards',
      },
      'transform, opacity'
    )
  );

  return Promise.all(promesses).then(() => undefined);
}
