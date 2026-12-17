/* ==========================================================================
   KŌSŌ — pages Carrelage, L’eau, Mobilier et Showroom
   ========================================================================== */
(function () {
  'use strict';
  const D = window.KOSO, $ = D.$, $$ = D.$$, esc = D.esc;
  const page = document.body.dataset.page;

  /* Marques de la page, dans l'ordre alphabétique, rangées par famille */
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const cmp = (a, b) => norm(a.name).localeCompare(norm(b.name), 'fr', { numeric: true });
  const photos = b => (b.ph || []).map(p => ({ s: `b/${b.id}-${p.n}.jpg`, m: `b/s-${b.id}-${p.n}.jpg`, x: `b/m-${b.id}-${p.n}.jpg`, w: p.w || 2400, mw: p.mw || 1200, mm: p.mm || 2400, c: p.c, fit: p.fit, ar: p.ar || 1.5 }));
  D.photosOf = photos;

  /* ——— Disposition des photos : rangées ajustées, chaque photo est montrée en entier ———
     Les photos gardent leur ordre. On choisit le découpage en rangées qui donne des hauteurs proches
     d'une hauteur cible. Dans une rangée, chaque photo prend une largeur proportionnelle à son format
     (--ar = largeur / hauteur) : toutes ont la même hauteur et aucune n'est recadrée. */
  const justify = pc => {
    const figs = $$('.pc-i', pc), W = pc.clientWidth; if (!figs.length || !W) return;
    const ars = figs.map(f => parseFloat(f.style.getPropertyValue('--ar')) || 1.5);
    const g = Math.min(24, Math.max(12, innerWidth * .016));
    const T = W < 600 ? 300 : Math.min(360, Math.max(250, W * .25)), maxK = W < 600 ? 2 : 3, n = ars.length;
    /* hauteur maximale d'une photo : elle doit tenir à l'écran. Au-delà, la rangée est plus étroite et centrée. */
    const Hmax = W < 600 ? Math.min(560, Math.max(380, innerHeight - 120)) : Math.min(720, Math.max(460, innerHeight - 140));
    const cost = Array(n + 1).fill(Infinity), prv = Array(n + 1).fill(0); cost[0] = 0;
    const rowOf = (j, i) => { let sum = 0; for (let k = j; k < i; k++) sum += ars[k]; const gaps = g * (i - j - 1), h = Math.min((W - gaps) / sum, Hmax); return { h, used: sum * h + gaps } };
    for (let i = 1; i <= n; i++) {
      for (let j = i - 1; j >= 0 && i - j <= maxK; j--) {
        const r = rowOf(j, i), u = (W - r.used) / W, c = cost[j] + Math.log(r.h / T) ** 2 + 1.5 * u * u + (i - j === 1 && n > 1 && W >= 900 ? .5 : 0);
        if (c < cost[i]) { cost[i] = c; prv[i] = j }
      }
    }
    const rows = []; for (let i = n; i > 0; i = prv[i]) rows.unshift([prv[i], i]);
    const key = rows.map(r => r.join('-')).join('|');
    if (pc.dataset.lay !== key) {
      pc.dataset.lay = key; pc.replaceChildren();
      rows.forEach(([a, b]) => { const row = document.createElement('div'); row.className = 'pc-row'; figs.slice(a, b).forEach(f => row.append(f)); pc.append(row) });
    }
    $$('.pc-row', pc).forEach((row, k) => { const r = rowOf(rows[k][0], rows[k][1]); row.style.maxWidth = r.used < W - 1 ? Math.floor(r.used) + 'px' : '' });
    $$('.pc-i', pc).forEach(f => { const im = $('img[srcset]', f), w = f.getBoundingClientRect().width; if (im && w) im.sizes = Math.round(w) + 'px' });
  };
  /* recalcule la disposition quand la largeur change (rotation de l'écran, fenêtre redimensionnée) */
  const watch = (el, fn) => { let lastW = el.clientWidth, raf = 0; new ResizeObserver(() => { if (el.clientWidth === lastW) return; lastW = el.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(fn) }).observe(el) };

  if ((D.groups && D.groups[page]) || page === 'sous') {
    const root = $('#brands'), jump = $('#jump');
    const SP = page === 'sous';
    let subDef = null, subKey = null;
    if (SP) { const c = new URLSearchParams(location.search).get('c'); Object.keys(D.subs).some(k => { const f = D.subs[k].find(s => s.id === c); if (f) { subDef = f; subKey = k; return true } }); }
    /* le dessin du menu parent (carreau, robinet ou meuble) dans l'en-tête */
    const icEl = $('#sous-ic'); if (SP && icEl && subKey && ['carrelage', 'eau', 'deco'].includes(subKey)) { icEl.src = `assets/img/icons/${subKey}.png?v=3`; icEl.hidden = false; }
    if (SP && subDef) { document.title = subDef.t + ' · Kōsō'; const h1 = $('#sous-t'), cr = $('#sous-cr'); h1 && (h1.textContent = subDef.t); cr && (cr.textContent = subDef.t); }
    const mine = SP ? (subDef ? subDef.b.map(k => D.brand(k)).filter(Boolean).sort(cmp) : []) : D.brands.filter(b => b.page === page).sort(cmp);
    let html = '', gi = 0;
    const SUB = null;
    if (SUB) html += `<section class="subs" aria-label="Sous-catégories">${SUB.map(s => `<div class="sub" id="${s.id}"><h2><a href="sous.html?c=${s.id}">${esc(s.t)}</a></h2></div>`).join('')}</section>`;
    const GR = (SP || page !== 'carrelage') ? [{ id: '*', t: '', l: '' }] : D.groups[page];
    GR.forEach(g => {
      const list = mine.filter(b => g.id === '*' || b.group === g.id); if (!list.length) return;
      const withPh = list.filter(b => (b.ph || []).length), without = list.filter(b => !(b.ph || []).length);
      html += `<section class="bgroup" id="grp-${g.id}" aria-labelledby="g-${gi}">
        ${g.t ? `<header class="bgroup-h"><h2 id="g-${gi}" class="sec-t">${esc(g.t)}</h2>${g.l ? `<p class="lede">${esc(g.l)}</p>` : ''}</header>` : ''}`; gi++;
      withPh.forEach(b => {
        const P = photos(b);
        html += `<article class="bsec" id="${b.id}" aria-labelledby="h-${b.id}">
          <div class="bsec-h">
            <div><h3 id="h-${b.id}">${esc(b.name)}<span class="sq" aria-hidden="true"></span></h3><p class="label label--muted">${esc(b.place)}</p></div>
            <p class="copy">${esc(b.story)}</p>
          </div>
          <div class="pc">${P.map((p, i) => `<figure class="pc-i${p.fit === 'contain' ? ' pc-ct' : ''} rv" style="--ar:${p.ar}" data-d="${(i * .05).toFixed(2)}">
              <button type="button" class="m" data-b="${b.id}" data-i="${i}" aria-label="Agrandir : ${esc(b.name)} — ${esc(p.c)}"><img src="assets/img/${p.s}" srcset="assets/img/${p.m} ${p.mw}w, assets/img/${p.x} ${p.mm}w, assets/img/${p.s} ${p.w}w" sizes="(min-width:900px) 33vw, 100vw" alt="" loading="lazy" decoding="async"></button>
              <figcaption>${esc(p.c)}</figcaption></figure>`).join('')}</div>
        </article>`;
      });
      if (without.length) html += `<div class="also"><p class="label label--muted">Également au showroom</p><ul>${without.map(b => `<li id="${b.id}"><b>${esc(b.name)}</b><span class="label label--muted">${esc(b.place)}</span><span>${esc(b.story)}</span></li>`).join('')}</ul></div>`;
      html += '</section>';
    });
    root.innerHTML = html;

    const layoutPhotos = () => $$('.pc', root).forEach(justify);
    layoutPhotos(); watch(root, layoutPhotos);

    const cx = $('#carreaux-grid');
    if (cx) cx.innerHTML = (D.carreaux || []).map((c, i) => `<figure class="cx rv" data-d="${(i % 4 * .05).toFixed(2)}">
        <div class="cx-m"><img src="assets/img/t/${esc(c.f)}" alt="Carreau ${esc(c.n)}, ${esc(D.brand(c.b).name)}" loading="lazy" decoding="async"></div>
        <figcaption><b>${esc(c.n)}</b><span class="label label--muted">${esc(D.brand(c.b).name)}</span></figcaption></figure>`).join('');
    if (jump) jump.innerHTML = mine.map(b => `<a href="#${b.id}">${esc(b.name)}</a>`).join('');

    /* ——— Visionneuse ——— */
    const dlg = $('#lb'), img = $('#lb-img'), cap = $('#lb-cap'), cnt = $('#lb-n');
    let cur = { b: '', i: 0 }, opener = null;
    const show = () => {
      const B = D.brand(cur.b), P = photos(B), p = P[cur.i];
      img.src = 'assets/img/' + p.s; img.alt = `${B.name} — ${p.c}`;
      cap.textContent = `${B.name} — ${p.c}`;
      cnt.textContent = `${cur.i + 1} / ${P.length}`;
    };
    const step = d => { const n = photos(D.brand(cur.b)).length; cur.i = (cur.i + d + n) % n; show() };
    root.addEventListener('click', e => {
      const m = e.target.closest('.m'); if (!m) return;
      opener = m; cur = { b: m.dataset.b, i: +m.dataset.i }; show();
      dlg.showModal(); D.lenis && D.lenis.stop();
    });
    $('#lb-prev').addEventListener('click', () => step(-1));
    $('#lb-next').addEventListener('click', () => step(1));
    $('#lb-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1) });
    dlg.addEventListener('close', () => { D.lenis && D.lenis.start(); opener && opener.focus({ preventScroll: true }) });
  }

  /* ——— Showroom : photos déposées dans assets/img/showroom/ ——— */
  if (page === 'showroom') {
    /* Mêmes rangées ajustées que les marques : chaque photo est montrée en entier, quel que soit son format.
       Un emplacement vide a un format 3:2 ; dès qu'une photo est chargée, elle prend son format réel. */
    const grid = $('#sr-photos'), N = 6;
    grid.innerHTML = Array.from({ length: N }, (_, i) => `<figure class="pc-i" style="--ar:1.5" data-n="${i + 1}"><div class="m sr-m"><span class="todo">Photo du showroom à ajouter</span><small>assets/img/showroom/showroom-${i + 1}.jpg</small></div></figure>`).join('');
    justify(grid); watch(grid, () => justify(grid));
    $$('.pc-i', grid).forEach(f => {
      const im = new Image();
      im.onload = () => {
        im.alt = `Showroom Kōsō, vue ${f.dataset.n}`; f.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(4));
        const m = $('.m', f); m.classList.remove('sr-m'); m.replaceChildren(im); justify(grid);
      };
      im.src = `assets/img/showroom/showroom-${f.dataset.n}.jpg`;
    });
  }
})();
