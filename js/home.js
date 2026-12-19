/* ==========================================================================
   KŌSŌ — Accueil : diaporama pleine largeur
   ========================================================================== */
(function () {
  'use strict';
  const D = window.KOSO, $ = D.$, $$ = D.$$, esc = D.esc;
  const slides = $$('#slides img'), rn = $('#room-name'), rr = $('#room-ref'), pb = $('#slides-pause'), dots = $('#sl-dots');
  dots.innerHTML = slides.map(() => '<i></i>').join('');
  let si = 0, st = null, paused = D.reduced;
  const show = i => {
    si = (i + slides.length) % slides.length;
    const next = slides[si];
    next.loading = 'eager'; slides[(si + 1) % slides.length].loading = 'eager';
    slides.forEach(im => im.classList.toggle('is-on', im === next));
    $$('i', dots).forEach((d, k) => d.classList.toggle('is-on', k === si));
    rn.textContent = next.dataset.room; rr.textContent = next.dataset.ref;
    /* fond flou : la même photo, pour remplir les côtés quand la vue est plus étroite que l'écran */
    const bg = () => $('.slider').style.setProperty('--sl-bg', `url("${next.currentSrc || next.src}")`);
    next.complete && next.naturalWidth ? bg() : next.addEventListener('load', bg, { once: true });
  };
  const run = () => { clearInterval(st); if (!paused) st = setInterval(() => show(si + 1), 5000) };
  const setPaused = p => {
    paused = p; run();
    pb.setAttribute('aria-label', p ? 'Relancer le diaporama' : 'Mettre le diaporama en pause');
    pb.innerHTML = D.SVG[p ? 'play' : 'pause'];
  };
  $('#sl-prev').addEventListener('click', () => { show(si - 1); run() });
  $('#sl-next').addEventListener('click', () => { show(si + 1); run() });
  pb.addEventListener('click', () => setPaused(!paused));
  /* glisser du doigt sur mobile */
  let x0 = null;
  $('.slider').addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  $('.slider').addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { show(si + (dx < 0 ? 1 : -1)); run() } x0 = null });
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(st) : run());
  show(0); setPaused(paused);

  /* Bandeau des marques qui défile */
  const bb = $('#bb');
  if (bb && D.brands) {
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
    const list = [...D.brands].sort((a, b) => norm(a.name).localeCompare(norm(b.name), 'fr', { numeric: true }));
    const LOGO = { botteganove: ['botteganove.svg', 1, 32], cesi: ['cesi.png', 1, 22], living: ['living.png', 1, 29], progress: ['progress.png', 1, 32], sodai: ['sodai.png?v=2', 0, 30], fantini: ['fantini.png', 0, 26], antrax: ['antrax.svg', 1, 16], cielo: ['cielo.svg', 1, 25], ideagroup: ['ideagroup.svg', 0, 38], litokol: ['litokol.svg', 0, 28], mirage: ['mirage.svg', 1, 28], orac: ['orac.svg', 1, 32], terratinta: ['terratinta.png', 0, 38],
      '41zero42': ['41zero42.png', 1, 35], appiani: ['appiani.png', 1, 29], ritmonio: ['ritmonio.png', 1, 40], cevica: ['cevica.png', 1, 27], 'listone-giordano': ['listone-giordano.png', 1, 23], wow: ['wow.png', 1, 26], fap: ['fap.png', 0, 34], ninefifty: ['ninefifty.png', 0, 40], bisazza: ['bisazza.png', 1, 22], 'sant-agostino': ['sant-agostino.png', 1, 40], cerasarda: ['cerasarda.png', 1, 34], vismara: ['vismara.png', 1, 38], 'cotto-zero': ['cotto-zero.png', 0, 34], disenia: ['disenia.svg', 1, 23], 'la-pietra-compattata': ['la-pietra-compattata.png', 1, 19], mutina: ['mutina.png', 1, 25], florim: ['florim.png', 0, 30] };
    const one = list.map(b => { const L = LOGO[b.id]; return `<span class="bb-i${L ? ' bb-l' : ''}" aria-label="${esc(b.name)}">${L ? `<img src="assets/img/logos/${L[0]}" alt="${esc(b.name)}" class="${L[1] ? 'mono' : ''}" style="--lh:${L[2]}">` : esc(b.name)}</span>` }).join('');
    const grp = `<div class="bb-g">${one}</div>`;
    bb.innerHTML = grp + grp;
    bb.style.animationDuration = Math.max(30, Math.round(bb.firstChild.scrollWidth / 70)) + 's';
  }
})();
