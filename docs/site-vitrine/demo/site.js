'use strict';
/* Prime Fleet, site vitrine. Sans JavaScript la page reste entière et lisible :
   ce fichier ajoute les mouvements, le calcul des prix et la recherche. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouvement = !calme.matches && 'IntersectionObserver' in window;
  const NBSP = '\u00a0';
  const milliers = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const visible = (el, marge = 0) => { const b = el.getBoundingClientRect(); return b.bottom > marge && b.top < window.innerHeight; };
  const attendre = (ms, f) => window.setTimeout(f, ms);
  const uneFois = (el, seuil, f) => {
    const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { threshold: seuil });
    o.observe(el);
  };
  if (mouvement) document.body.classList.add('anim');

  /* En-tête : hauteur réduite au défilement, menu sous 1120 px */
  const entete = $('.nav6'), bouton = $('.mn'), incline = $('.inc6');
  const menu = (ouvert) => {
    entete.dataset.ouvert = ouvert ? '1' : '0';
    bouton.setAttribute('aria-expanded', String(ouvert));
  };
  bouton.addEventListener('click', () => menu(entete.dataset.ouvert !== '1'));
  $$('.pn a').forEach((a) => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && entete.dataset.ouvert === '1') { menu(false); bouton.focus(); } });
  document.addEventListener('click', (e) => { if (!entete.contains(e.target)) menu(false); });
  let demande = false;
  const suivre = () => {
    demande = false;
    entete.dataset.colle = window.scrollY > 10 ? '1' : '0';
    if (mouvement && window.scrollY < window.innerHeight * 1.4) incline.style.setProperty('--y', Math.min(1, window.scrollY / window.innerHeight).toFixed(3));
  };
  window.addEventListener('scroll', () => { if (!demande) { demande = true; requestAnimationFrame(suivre); } }, { passive: true });
  suivre();

  /* Apparition des blocs */
  if (mouvement) {
    const vu = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); vu.unobserve(e.target); } }), { threshold: .14 });
    $$('.r').forEach((n) => vu.observe(n));
  }

  /* Hero : les deux écrans jouent la même histoire, le conducteur saisit, le bureau reçoit.
     [écran du bureau, écran du téléphone, fenêtre qui s'ouvre x y l h rayon (sur 1440 × 900), notification, durée, point de départ] */
  const FILM = [
    ['home', 't-acc', null, '', 2600],
    ['home', 't-pho', null, '', 2000],
    ['home', 't-lue', null, '', 2600],
    ['home', 't-fac', null, 'f', 2600],
    ['w-fac', 't-fac', [320, 193, 800, 450, 28], '', 3000, [1329, 321]],
    ['kfa', 't-acc', [24, 44, 1392, 744, 26], '', 3200, [818, 848]],
    ['home', 't-km', null, '', 2400],
    ['home', 't-enr', null, 'k', 2600],
    ['w-km', 't-enr', [290, 55, 860, 725, 28], '', 3200, [1139, 321]],
    ['ech', 't-acc', [24, 44, 1392, 744, 26], '', 3200, [678, 848]],
  ];
  const BANDEAUX = {
    f: ['Nouvelle facture', 'Station Valmy, 68,40' + NBSP + '€', 'a-fac', 'fact'],
    k: ['Kilométrage saisi', 'Ford Transit, 65' + NBSP + '012' + NBSP + 'km', 'a-veh', 'km'],
  };
  const scene = $('.scene'), pcAvant = $('[data-ordinateur] .e-avant'), pcFondu = $('[data-ordinateur] .fo'), pcOuvre = $('[data-ordinateur] .ou');
  const telAvant = $('[data-telephone] .e-avant'), telGlisse = $('[data-telephone] .gl'), bandeau = $('.ban6');
  const pour = (v, total) => (v / total * 100).toFixed(2) + '%';
  const jouer = (i) => {
    const [bureau, tel, cadre, notif, , origine] = FILM[i], avant = FILM[(i + FILM.length - 1) % FILM.length], pair = i % 2;
    const t = (bureau === avant[0] ? 'n' : cadre ? 'o' : 'f') + pair;
    pcAvant.className = 'e6 e-avant p-' + avant[0];
    pcFondu.className = 'e6 fo p-' + bureau; pcFondu.dataset.t = t;
    pcOuvre.className = 'e6 ou p-' + bureau; pcOuvre.dataset.t = t;
    if (cadre) {
      const [x, y, l, h, r] = cadre;
      pcOuvre.style.clipPath = `inset(${pour(y, 900)} ${pour(1440 - x - l, 1440)} ${pour(900 - y - h, 900)} ${pour(x, 1440)} round ${pour(r, 1440)})`;
      pcOuvre.style.transformOrigin = pour(origine[0], 1440) + ' ' + pour(origine[1], 900);
    }
    telAvant.className = 'e6 e-avant p-' + avant[1];
    telGlisse.className = 'e6 gl p-' + tel; telGlisse.dataset.t = (tel === avant[1] ? 'n' : 'g') + pair;
    if (notif) {
      const [titre, detail, teinte, icone] = BANDEAUX[notif];
      $('b', bandeau).textContent = titre; $('[data-detail]', bandeau).textContent = detail;
      $('.app', bandeau).className = 'app sm ' + teinte; $('img', bandeau).src = 'img/icone-' + icone + '.svg';
    }
    bandeau.dataset.on = notif ? '1' : '0';
  };
  if (mouvement) {
    let pas = 0;
    const suite = () => attendre(FILM[pas][4], () => {
      if (!document.hidden && visible(scene, 60)) { pas = (pas + 1) % FILM.length; jouer(pas); }
      suite();
    });
    /* les images sont chargées avant le premier pas : aucun écran vide */
    const charger = () => Promise.all([...new Set(FILM.flatMap((f) => [f[0], f[1]]))].map((n) => { const im = new Image(); im.src = 'img/ecran-' + n + '.webp'; return im.decode().catch(() => {}); }));
    Promise.all([charger(), new Promise((ok) => attendre(1500, ok))]).then(suite);
  } else jouer(3);

  /* Les kilomètres : l'aiguille et le total montent ensemble */
  const arc = $('[data-arc]');
  if (mouvement) uneFois(arc, .6, () => {
    const aiguille = $('[data-aiguille]'), total = $('[data-total]'), t0 = performance.now();
    const pas = (t) => {
      const x = Math.max(0, Math.min(1, (t - t0) / 1500)), e = 1 - Math.pow(1 - x, 3);
      arc.setAttribute('stroke-dasharray', (68 * e).toFixed(1) + ' 200');
      aiguille.style.transform = 'rotate(' + (-90 + 123 * e).toFixed(1) + 'deg)';
      total.textContent = milliers(Math.round(18240 * e));
      if (x < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  });

  /* Le fil en direct : la plus ancienne nouvelle revient en tête */
  const fil = $('.feed');
  if (mouvement) window.setInterval(() => { if (!document.hidden && visible(fil)) fil.prepend(fil.lastElementChild); }, 3200);

  /* Les rappels */
  const moments = $$('[data-moment]'), notes = $$('[data-note]');
  let choisi = false;
  const moment = (m) => {
    moments.forEach((b, i) => b.setAttribute('aria-pressed', String(i === m)));
    $('[data-date-affichee]').textContent = moments[m].dataset.date;
    notes.forEach((n, i) => {
      const r = m - i, q = $('[data-quand]', n);
      n.style.zIndex = 10 - Math.abs(r); n.style.opacity = r < 0 ? 0 : 1;
      n.style.transform = r < 0 ? 'translateX(130%)' : `translateY(${r * (r > 2 ? 78 : 84)}px) scale(${(1 - r * .035).toFixed(3)})`;
      n.setAttribute('aria-hidden', String(r !== 0));
      q.textContent = r > 0 ? q.dataset.quand : 'maintenant';
    });
  };
  moments.forEach((b, i) => b.addEventListener('click', () => { choisi = true; moment(i); }));
  moment(mouvement ? 0 : 2);
  if (mouvement) uneFois($('.pile'), .6, () => [1, 2, 3].forEach((k) => attendre(k * 1700, () => { if (!choisi) moment(k); })));

  /* L'application du conducteur : six téléphones */
  const flow = $('.flow'), cartes = $$('[data-cf]');
  let cf = 2, manuel = false, survol = false, flowVu = false;
  const ranger = (i) => {
    cf = (i + cartes.length) % cartes.length;
    cartes.forEach((n, k) => {
      const d = k - cf;
      n.style.setProperty('--d', d); n.style.setProperty('--a', Math.abs(d)); n.style.zIndex = 20 - Math.abs(d);
      n.dataset.on = d ? '0' : '1'; n.setAttribute('aria-current', String(!d));
    });
    $('[data-cf-nom]').textContent = cartes[cf].getAttribute('aria-label');
    $('[data-cf-texte]').textContent = cartes[cf].dataset.texte;
  };
  cartes.forEach((n, i) => n.addEventListener('click', () => { manuel = true; ranger(i); }));
  $$('[data-cf-pas]').forEach((b) => b.addEventListener('click', () => { manuel = true; ranger(cf + Number(b.dataset.cfPas)); }));
  ranger(cf);
  if (mouvement) {
    flow.dataset.tas = '1'; uneFois(flow, .35, () => { flow.dataset.tas = '0'; });
    new IntersectionObserver((es) => { flowVu = es[es.length - 1].isIntersecting; }, { threshold: .5 }).observe(flow);
    flow.addEventListener('pointerenter', (e) => { survol = e.pointerType === 'mouse'; });
    flow.addEventListener('pointerleave', () => { survol = false; });
    window.setInterval(() => { if (flowVu && !survol && !manuel && !document.hidden) ranger(cf + 1); }, 3400);
  }

  /* Les quatre boutons : l'écran s'ouvre dans le téléphone, un second appui le referme */
  const touches = $$('.touche'), ecrans = $$('.ecran-saisie');
  touches.forEach((b) => b.addEventListener('click', () => {
    const ouvrir = b.getAttribute('aria-pressed') !== 'true';
    touches.forEach((x) => x.setAttribute('aria-pressed', String(x === b && ouvrir)));
    ecrans.forEach((e) => { e.hidden = !(ouvrir && e.dataset.ecran === b.dataset.ecran); });
  }));

  /* L'avis lu */
  const avis = $('[data-avis]'), laser = $('.laser'), designer = $('[data-designer]');
  let lecture = [];
  const lu = (n) => $$('[data-etape]', avis).forEach((e) => { e.dataset.lu = Number(e.dataset.etape) <= n ? '1' : '0'; });
  const nommer = (oui) => { designer.setAttribute('aria-pressed', String(oui)); designer.textContent = oui ? 'Pierre est désigné' : 'Désigner Pierre'; };
  const lire = () => {
    nommer(false);
    if (!mouvement) return lu(3);
    lecture.forEach(window.clearTimeout); lu(0); laser.dataset.go = '0';
    lecture = [attendre(60, () => { laser.dataset.go = '1'; }), attendre(900, () => lu(1)), attendre(1450, () => lu(2)), attendre(2250, () => lu(3)), attendre(2800, () => { laser.dataset.go = '0'; })];
  };
  designer.addEventListener('click', () => nommer(designer.getAttribute('aria-pressed') !== 'true'));
  $('[data-relire]').addEventListener('click', lire);
  if (mouvement) { lu(0); uneFois(avis, .45, lire); }

  /* Les prix : seuls les textes changent, les montants viennent du HTML */
  const curseur = $('#pl-n'), plans = $$('.pl-plan'), periodes = $$('[data-periode]');
  let annuel = false;
  const euros = (v) => v.toFixed(2).replace('.', ',') + NBSP + '€';
  const calculer = () => {
    const n = Number(curseur.value), mien = plans.findIndex((p) => n <= Number(p.dataset.max)), s = n > 1 ? 's' : '';
    $('.pl-curseur output').textContent = String(n);
    plans.forEach((p, i) => {
      const mois = Number(p.dataset.mois), an = Number(p.dataset.an);
      p.dataset.on = i === mien ? '1' : '0';
      $('.pl-choix', p).textContent = n > 1 ? `Pour vos ${n} véhicules` : 'Pour votre véhicule';
      $('[data-prix]', p).textContent = String(annuel ? an : mois);
      $('.pl-par', p).textContent = annuel ? `HT par an, au lieu de ${milliers(mois * 12)}${NBSP}€` : 'HT par mois';
      $('.pl-note', p).textContent = i === mien ? `Soit ${euros((annuel ? an / 12 : mois) / n)} HT par véhicule et par mois` : i < mien ? `Trop petit pour ${n} véhicule${s}` : 'De la place pour grandir';
    });
  };
  curseur.addEventListener('input', calculer);
  periodes.forEach((b) => b.addEventListener('click', () => { annuel = b.dataset.periode === 'an'; periodes.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); calculer(); }));
  calculer();

  /* Les questions : recherche sans accents, une seule réponse ouverte */
  const champ = $('[data-recherche]'), questions = $$('.qr'), rien = $('.rien');
  let ouverte = 0;
  const plat = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const textes = questions.map((q) => plat(q.textContent + ' ' + q.dataset.mots));
  const chercher = () => {
    const mots = plat(champ.value.trim()).split(/\s+/).filter(Boolean), trouvees = textes.map((t) => mots.every((m) => t.includes(m)));
    const montree = trouvees[ouverte] ? ouverte : mots.length ? trouvees.indexOf(true) : -1;
    questions.forEach((q, i) => { q.hidden = !trouvees[i]; $('button', q).setAttribute('aria-expanded', String(i === montree)); $('p', q).hidden = i !== montree; });
    rien.hidden = trouvees.includes(true);
  };
  champ.addEventListener('input', chercher);
  questions.forEach((q, i) => $('button', q).addEventListener('click', () => { ouverte = $('button', q).getAttribute('aria-expanded') === 'true' ? -1 : i; chercher(); }));
  chercher();
})();
