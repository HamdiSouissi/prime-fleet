<?php
declare(strict_types=1);

/**
 * Chargement affiché dès la première image de la page (écrans 036 à 039).
 * `$rapide` : une session semble déjà ouverte (l'application arrive derrière le carré de verre).
 * Tracés identiques aux maquettes ; la progression est pilotée par assets/js/chargement.js.
 *
 * @var bool $rapide
 */
ob_start();
?>
<svg class="pf-pfl <?= $rapide ? 'pf-pfl-quick' : 'pf-pfl-full' ?>" aria-hidden="true" viewBox="0 0 116 116"><defs><mask id="pf-pflm" maskUnits="userSpaceOnUse" x="0" y="0" width="116" height="116"><rect width="116" height="116" fill="#fff"></rect><path fill="#000" d="M26.11 103.46L25.95 104.66L25.98 105.65L26.22 106.85L26.58 107.77L27.20 108.82L27.84 109.57L28.77 110.36L29.72 110.91L32.35 112.24L35.08 113.45L36.86 114.15L38.65 114.79L41.46 115.67L44.35 116.43L47.23 117.03L50.14 117.48L53.07 117.80L55.10 117.93L57.97 118.00L60.00 117.97L62.88 117.80L64.90 117.60L67.77 117.20L70.60 116.66L72.58 116.20L75.39 115.42L78.15 114.52L80.09 113.79L82.76 112.65L85.39 111.38L87.14 110.42L87.58 110.09L88.16 109.57L88.80 108.82L89.27 108.07L89.60 107.37L89.86 106.52L89.97 105.99L90.05 105.21L90.03 104.33L89.96 103.79L89.74 102.93L70.04 46.28L69.64 45.41L68.97 44.43L68.31 43.73L67.64 43.19L66.91 42.75L66.12 42.40L65.30 42.16L64.45 42.03L51.55 42.03L51.02 42.10L50.18 42.30L49.48 42.56L48.72 42.96L48.27 43.25L47.69 43.73L47.09 44.35L46.76 44.77L46.31 45.50L45.90 46.43L26.31 102.77Z"></path></mask><clipPath id="pf-pflc"><path d="M31.03 104.41L30.94 104.94L31.03 105.46L31.29 105.93L31.68 106.29L33.67 107.33L36.10 108.45L37.79 109.15L40.30 110.07L42.03 110.63L44.61 111.35L48.15 112.11L49.93 112.40L52.58 112.73L56.20 112.97L59.80 112.97L62.47 112.82L64.26 112.64L67.82 112.12L71.36 111.35L73.94 110.64L75.65 110.09L79.05 108.81L81.52 107.72L83.90 106.52L84.49 106.16L84.83 105.76L85.00 105.36L85.05 105.05L85.04 104.73L84.97 104.41L65.37 48.07L65.24 47.79L65.06 47.54L64.66 47.21L64.27 47.05L63.86 47.00L52.03 47.00L51.63 47.08L51.25 47.27L50.94 47.54L50.76 47.79L50.63 48.07Z"></path></clipPath></defs><g mask="url(#pf-pflm)"><path class="pf-pfl-track" d="M49.62 105.52A48.25 48.25 0 1 1 66.38 105.52" fill="none" stroke="#141414" stroke-opacity=".1" stroke-width="13.5"></path><g class="pf-pfl-wheel"><path class="pf-pfl-ring" d="M49.62 105.52A48.25 48.25 0 1 1 66.38 105.52" pathLength="100" fill="none" stroke="#141414" stroke-width="13.5"></path><rect class="pf-pfl-bar" x="12" y="44" width="92" height="12.500" fill="#141414"></rect></g></g><g class="pf-pfl-road"><path fill="#E5202E" d="M31.03 104.41L30.94 104.94L31.03 105.46L31.29 105.93L31.68 106.29L33.67 107.33L36.10 108.45L37.79 109.15L40.30 110.07L42.03 110.63L44.61 111.35L48.15 112.11L49.93 112.40L52.58 112.73L56.20 112.97L59.80 112.97L62.47 112.82L64.26 112.64L67.82 112.12L71.36 111.35L73.94 110.64L75.65 110.09L79.05 108.81L81.52 107.72L83.90 106.52L84.49 106.16L84.83 105.76L85.00 105.36L85.05 105.05L85.04 104.73L84.97 104.41L65.37 48.07L65.24 47.79L65.06 47.54L64.66 47.21L64.27 47.05L63.86 47.00L52.03 47.00L51.63 47.08L51.25 47.27L50.94 47.54L50.76 47.79L50.63 48.07Z"></path><g clip-path="url(#pf-pflc)"><path class="pf-pfl-dash" fill="#fff" d="M55.5 79L60.5 79L61.5 94L54.5 94Z"></path><path class="pf-pfl-dash" fill="#fff" d="M55.5 79L60.5 79L61.5 94L54.5 94Z"></path><path class="pf-pfl-dash" fill="#fff" d="M55.5 79L60.5 79L61.5 94L54.5 94Z"></path><path class="pf-pfl-dash" fill="#fff" d="M55.5 79L60.5 79L61.5 94L54.5 94Z"></path></g></g></svg>
<?php
$volant = (string) ob_get_clean();
?>
<?php if ($rapide): ?>
<div id="chargement" class="pf-mac pf-charge is-rapide">
  <div class="pf-fond"></div>
  <div class="pf-charge-voile"></div>
  <div class="pf-lq pf-charge-carre" role="status" aria-label="Chargement"><?= $volant ?></div>
</div>
<?php else: ?>
<div id="chargement" class="pf-mac pf-charge is-complet">
  <div class="pf-waves"><svg class="pf-mur pf-wv pf-wv0" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="w0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCE8F6"></stop><stop offset=".55" stop-color="#8FB4DE"></stop><stop offset="1" stop-color="#3E6FB0"></stop></linearGradient><linearGradient id="w1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1F4E93"></stop><stop offset=".5" stop-color="#5C92D2"></stop><stop offset="1" stop-color="#BBD6F3"></stop></linearGradient><linearGradient id="w2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3F7AC4"></stop><stop offset=".5" stop-color="#A9CBEF"></stop><stop offset="1" stop-color="#F1F6FC"></stop></linearGradient><linearGradient id="w3" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8DB6E6"></stop><stop offset=".55" stop-color="#F4F7FB"></stop><stop offset="1" stop-color="#FFD9CC"></stop></linearGradient><linearGradient id="w4" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#E5202E"></stop><stop offset=".6" stop-color="#FF6A55"></stop><stop offset="1" stop-color="#FFB49B"></stop></linearGradient><filter id="wb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"></feGaussianBlur></filter></defs><rect x="-400" y="-400" width="2240" height="1700" fill="url(#w0)"></rect></svg><svg class="pf-mur pf-wv pf-wv1" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M-260 900C200 1010 420 560 720 470S1240 330 1660 -140" stroke="url(#w1)" stroke-width="640" filter="url(#wb)"></path></g></svg><svg class="pf-mur pf-wv pf-wv2" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M-260 930C200 1040 430 610 730 520S1250 380 1680 -90" stroke="url(#w2)" stroke-width="420" filter="url(#wb)"></path></g></svg><svg class="pf-mur pf-wv pf-wv3" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M-260 960C200 1070 440 660 740 570S1260 430 1700 -40" stroke="url(#w3)" stroke-width="220" filter="url(#wb)"></path></g></svg></div>
  <div class="pf-charge-carte" role="status">
    <?= $volant ?>
    <b>Prime Fleet</b>
    <span class="pf-charge-texte"><span class="pf-pfl-a">Chargement de votre flotte</span><span class="pf-pfl-b">Tout est prêt</span></span>
  </div>
</div>
<?php endif; ?>
