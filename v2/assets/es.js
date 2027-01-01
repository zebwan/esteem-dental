/* Round 2 sections: reveals, sliding hero photos, swipe rows with dots, questions, doctor profiles, flow lines */
(() => {
  'use strict';
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveals: each block once, as it comes into view
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    io.unobserve(e.target); e.target.classList.add('is-in');
  }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  $$('.es-r').forEach(e => io.observe(e));
  // cards waiting to the right in a swipe row show with the first one, not one by one off screen
  const rowIo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; rowIo.unobserve(e.target); $$('.es-r', e.target).forEach(c => c.classList.add('is-in')); }), { threshold: 0.08 });
  $$('[data-es-row]').forEach(r => rowIo.observe(r));

  // flow chart: line level with the dots, drawn when it comes into view
  const flows = $$('.es-flow');
  const level = () => flows.forEach(f => $$('.es-step', f).forEach(s => { const d = s.querySelector('.es-dot'); s.style.setProperty('--y', (d.offsetTop + d.offsetHeight / 2) + 'px'); }));
  const drawIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { drawIo.unobserve(e.target); e.target.classList.add('is-drawn'); } }), { threshold: 0.2 });
  flows.forEach(f => drawIo.observe(f)); level(); addEventListener('resize', level); addEventListener('load', level);
  $$('.es-flow img').forEach(i => i.addEventListener('load', level));

  // the journey's line follows the scroll
  const lines = $$('.es-line');
  if (lines.length && !reduce) {
    let on = false;
    const tick = () => { on = false; const v = lines.map(l => { const r = l.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / r.height)); }); lines.forEach((l, i) => l.style.setProperty('--p', v[i].toFixed(3))); };
    const req = () => { if (!on) { on = true; requestAnimationFrame(tick); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); tick();
  }

  // home hero photos
  $$('.es-slides').forEach(box => {
    const tr = box.firstElementChild, n = tr.children.length, sec = box.closest('section'); let i = 0, t = 0;
    const dots = document.createElement('div'); dots.className = 'es-hdots';
    const go = k => { i = (k + n) % n; tr.style.transform = `translateX(${-100 * i}%)`; [...dots.children].forEach((b, j) => { b.classList.toggle('is-on', j === i); b.setAttribute('aria-current', j === i); }); };
    const run = () => { clearInterval(t); if (!reduce) t = setInterval(() => { if (!document.hidden && sec.offsetParent !== null) go(i + 1); }, 5200); };
    for (let k = 0; k < n; k++) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Photo ' + (k + 1)); b.onclick = () => { go(k); run(); }; dots.append(b); }
    sec.append(dots); go(0); run();
    let x = null;
    sec.addEventListener('touchstart', e => { x = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    sec.addEventListener('touchend', e => { if (!x) return; const dx = e.changedTouches[0].clientX - x[0], dy = e.changedTouches[0].clientY - x[1]; x = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) { go(i + (dx < 0 ? 1 : -1)); run(); } }, { passive: true });
  });

  // swipe rows: a dot per card (phones)
  $$('[data-es-row]').forEach(row => {
    const cards = [...row.children]; if (cards.length < 2) return;
    const dots = document.createElement('div'); dots.className = 'es-dots';
    const left = c => c.offsetLeft - cards[0].offsetLeft;
    cards.forEach((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Card ' + (k + 1)); b.onclick = () => row.scrollTo({ left: left(c), behavior: reduce ? 'auto' : 'smooth' }); dots.append(b); });
    row.after(dots);
    const mark = () => { const x = row.scrollLeft, end = x >= row.scrollWidth - row.clientWidth - 4; let best = 0; cards.forEach((c, k) => { if (Math.abs(left(c) - x) < Math.abs(left(cards[best]) - x)) best = k; }); if (end && x > 4) best = cards.length - 1; [...dots.children].forEach((b, k) => b.classList.toggle('is-on', k === best)); };
    let q = false; row.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; mark(); }); } }, { passive: true }); mark();
  });

  // questions
  $$('.es-q button').forEach(b => b.addEventListener('click', () => {
    const q = b.parentElement, open = !q.classList.contains('is-open');
    $$('.es-q.is-open', q.parentElement).forEach(o => { if (o !== q) { o.classList.remove('is-open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    q.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open);
  }));

  // tabs (6-page version)
  $$('[data-es-tabs]').forEach(t => {
    const bs = $$('[role=tab]', t), go = (k, focus) => bs.forEach((b, i) => { const on = i === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-open', on); if (on && focus) b.focus(); });
    bs.forEach((b, k) => { b.addEventListener('click', () => go(k)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go((k + d + bs.length) % bs.length, true); } }); });
  });

  // read more, opens in place
  $$('.es-xp-b').forEach(b => b.addEventListener('click', () => {
    const x = document.getElementById(b.getAttribute('aria-controls')), on = !x.classList.contains('is-open');
    x.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); b.firstElementChild.textContent = on ? 'Read less' : 'Read more';
  }));

  // doctor profiles
  const docs = $$('[data-doc]');
  docs.forEach(d => d.addEventListener('click', () => {
    const open = d.getAttribute('aria-expanded') !== 'true';
    docs.forEach(o => { const on = o === d && open; o.setAttribute('aria-expanded', on); document.getElementById('doc-' + o.dataset.doc).classList.toggle('is-open', on); });
  }));

  // ---- 28 Dec: header (white once the page moves; Our Focus opens on hover, tap or keyboard; phone panel)
  const hd = document.querySelector('[data-es-header]');
  if (hd) {
    const wide = matchMedia('(min-width: 1100px)'), sb = hd.querySelector('.es-sub-b'), has = hd.querySelector('.es-has'), bg = hd.querySelector('.es-burger');
    const mark = () => hd.classList.toggle('is-scrolled', scrollY > 24); addEventListener('scroll', mark, { passive: true }); mark();
    const sub = o => sb.setAttribute('aria-expanded', o); let t = 0, by = '';
    has.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse') { clearTimeout(t); by = 'hover'; sub(true); } });
    has.addEventListener('pointerleave', e => { if (wide.matches && e.pointerType === 'mouse') t = setTimeout(() => sub(false), 160); });
    sb.addEventListener('click', e => { if (wide.matches && by === 'hover' && e.detail) { by = ''; return; } sub(sb.getAttribute('aria-expanded') !== 'true'); });
    has.addEventListener('focusout', e => { if (wide.matches && !has.contains(e.relatedTarget)) sub(false); });
    document.addEventListener('pointerdown', e => { if (wide.matches && !has.contains(e.target)) sub(false); });
    const menu = o => { hd.classList.toggle('is-open', o); bg.setAttribute('aria-expanded', o); document.documentElement.style.overflow = o ? 'hidden' : ''; const l = window.lenis || window.__lenis; if (l && l.stop) o ? l.stop() : l.start(); if (!o) sub(false); };
    bg.addEventListener('click', () => menu(!hd.classList.contains('is-open')));
    hd.querySelector('.es-menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (hd.classList.contains('is-open')) { menu(false); bg.focus(); } else if (sb.getAttribute('aria-expanded') === 'true') { sub(false); sb.focus(); } });
    wide.addEventListener('change', () => menu(false));
  }

  // home hero: one picture at a time, the next fades in on top
  $$('[data-es-fade]').forEach(box => {
    const ps = [...box.children], sec = box.closest('section'); let i = 0, t = 0;
    const dots = document.createElement('div'); dots.className = 'es-hdots';
    const go = k => { k = (k + ps.length) % ps.length; if (k === i) return; ps.forEach((p, j) => { p.classList.remove('is-first'); p.classList.toggle('is-off', j === i); p.classList.toggle('is-on', j === k); }); i = k; paint(); };
    const paint = () => [...dots.children].forEach((b, j) => { b.classList.toggle('is-on', j === i); b.setAttribute('aria-current', j === i); });
    const run = () => { clearInterval(t); if (!reduce) t = setInterval(() => { if (!document.hidden) go(i + 1); }, 5600); };
    ps.forEach((_, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Photo ' + (k + 1)); b.onclick = () => { go(k); run(); }; dots.append(b); });
    sec.append(dots); paint(); run(); let x = null;
    sec.addEventListener('touchstart', e => { x = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    sec.addEventListener('touchend', e => { if (!x) return; const dx = e.changedTouches[0].clientX - x[0], dy = e.changedTouches[0].clientY - x[1]; x = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) { go(i + (dx < 0 ? 1 : -1)); run(); } }, { passive: true });
  });

  // drag to compare; it slides once by itself so people see it moves
  $$('[data-es-cmp]').forEach(b => {
    const h = b.querySelector('.es-cmp-h'), l = b.querySelector('.es-cmp-l'), r = b.querySelector('.es-cmp-r'); let on = false, used = false;
    const set = p => { p = Math.max(0, Math.min(100, p)); b.style.setProperty('--x', p + '%'); h.setAttribute('aria-valuenow', Math.round(p)); const X = b.clientWidth * p / 100; l.classList.toggle('is-gone', X < l.offsetLeft + l.offsetWidth + 6); r.classList.toggle('is-gone', X > r.offsetLeft - 6); };
    const at = e => { const q = b.getBoundingClientRect(); set((e.clientX - q.left) / q.width * 100); };
    b.addEventListener('pointerdown', e => { used = on = true; b.classList.add('is-drag'); b.setPointerCapture(e.pointerId); at(e); }); b.addEventListener('pointermove', e => { if (on) at(e); });
    ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { on = false; b.classList.remove('is-drag'); }));
    h.addEventListener('keydown', e => { const k = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (k) { e.preventDefault(); used = true; set(+h.getAttribute('aria-valuenow') + k); } });
    if (!reduce) { const o = new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) return; o.disconnect(); const t0 = performance.now() + 500; const f = n => { if (used) return; const t = Math.min(1, Math.max(0, (n - t0) / 2600)); set(50 + 26 * Math.sin(t * Math.PI * 2) * (1 - t * .35)); if (t < 1) requestAnimationFrame(f); else set(50); }; requestAnimationFrame(f); }, { threshold: .55 }); o.observe(b); }
  });
})();
