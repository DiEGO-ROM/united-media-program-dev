/* ==========================================================================
   UCMP — movimiento
   - Carga: porcentaje gigante abajo a la izquierda; el emblema se arma.
   - Entradas por atributo data-r: goo (el texto cuaja como tinta), fade,
     v / h (filetes que se dibujan), mask (imágenes), rows (tablas), build.
     Son reversibles: se repiten al bajar y al subir.
   - data-sp: progreso de scroll del elemento (variable --sp).
   - Nombre partido en las esquinas que se une al llegar al pie.
   - Menú, inversión de color, transición entre secciones, reloj.
   ========================================================================== */
(function () {
  const root = document.documentElement, body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- Goo: el texto aparece desenfocado y cuaja ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<defs></defs>';
  body.appendChild(defs);
  let gid = 0;
  /* show = true cuaja el texto; show = false lo deshace con la misma curva en reversa.
     el._q: 0 = oculto, 1 = nítido; permite cambiar de sentido a la mitad sin saltos. */
  /* El texto entra limpio: sube un poco y aparece. Sin desenfoque (se leía como un error que se corrige). */
  function goo(el, show, delay = 0) {
    el.style.transitionDelay = show && !reduce ? delay + 'ms' : '';
    el.classList.toggle('in', show);
  }

  /* ---------- Entradas ---------- */
  let lastY = scrollY, dir = 1;
  function show(el, delay) {
    if (el._on || !body.classList.contains('is-ready')) return false;
    el._on = true;
    const type = el.dataset.r;
    el.style.setProperty('--dir', dir);
    if (type === 'goo') goo(el, true, delay);
    else if (type === 'build') el.classList.add('in', 'go');
    else el.classList.add('in');
    return true;
  }
  // Salida por abajo (al subir): la entrada en reversa. Fuera de vista por arriba: se reinicia sin animar.
  function hide(el, animated) {
    if (!el._on || el.dataset.r === 'build') return;
    el._on = false;
    el.style.setProperty('--dir', 1);
    if (el.dataset.r === 'goo') {
      if (animated) { goo(el, false); return; }
      el._goo = 0; el._q = 0; el.style.filter = ''; el.style.opacity = '';
    }
    el.classList.remove('in');
  }
  const isBelow = (e) => (e.boundingClientRect.width || e.boundingClientRect.height) && e.boundingClientRect.top > innerHeight * 0.4;
  const hasIO = 'IntersectionObserver' in window;
  const io = hasIO ? new IntersectionObserver((entries) => {
    let k = 0;
    entries.forEach((e) => {
      if (e.isIntersecting) { if (show(e.target, k * 70)) k++; }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' }) : null;
  function observe(scope = document) {
    $$('[data-r]', scope).forEach((el) => { if (io) { io.unobserve(el); io.observe(el); } else el.classList.add('in', 'go'); });
  }
  // Tras la carga, lo que ya está en pantalla entra
  function kick() {
    if (!io) return;
    $$('[data-r]').forEach((el) => { io.unobserve(el); io.observe(el); });
  }
  /* ---------- Letras que ruedan en enlaces ---------- */
  function rolls(scope = document) {
    $$('.roll', scope).forEach((el) => {
      if (el.dataset.rolled || el.children.length) return;
      el.dataset.rolled = 1;
      const text = el.textContent;
      const chars = [...text].map((c, i) => `<span class="ch" style="--i:${i}">${c === ' ' ? '&nbsp;' : c.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))}</span>`).join('');
      el.setAttribute('aria-label', text);
      el.innerHTML = `<span class="ro" aria-hidden="true"><span class="ro__a">${chars}</span><span class="ro__b">${chars}</span></span>`;
    });
  }

  /* ---------- Scroll: --sp por elemento, nombre partido ---------- */
  const sps = $$('[data-sp]');
  const mark = $('[data-mark]'), mL = mark && $('.mark__l', mark), mR = mark && $('.mark__r', mark);
  const bar = $('.bar'), stageEl = $('.stage');
  let ticking = false;
  function onScroll() {
    const y = scrollY, ih = innerHeight;
    if (Math.abs(y - lastY) > 2) { dir = y > lastY ? 1 : -1; lastY = y; }
    sps.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > ih + 200) return;
      const p = el.closest('.intro') ? clamp(y / (ih * 0.9)) : clamp((ih - r.top) / (ih + r.height));
      el.style.setProperty('--sp', p.toFixed(4));
    });
    if (bar && stageEl) { const sr = stageEl.getBoundingClientRect(); bar.classList.toggle('bar--inv', sr.top < 34 && sr.bottom > 34); }
    if (mark) {
      // en el último tramo las dos mitades viajan al centro y se unen
      const max = root.scrollHeight - ih, K = Math.min(ih * 0.7, 620);
      const p = reduce ? (y >= max - 4 ? 1 : 0) : clamp((y - (max - K)) / K);
      const e = p * p * (3 - 2 * p);
      const W = mark.clientWidth, wl = mL.offsetWidth, wr = mR.offsetWidth;
      const tl = W / 2 - wl + wl * 0.03, tr = -(W / 2 - wr);
      mL.style.transform = `translateX(${(tl * e).toFixed(1)}px)`;
      mR.style.transform = `translateX(${(tr * e).toFixed(1)}px)`;
      mark.classList.toggle('is-joined', p > 0.96);
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- Reloj del cierre ---------- */
  const ch = $('[data-clock-h]'), cm = $('[data-clock-m]');
  if (ch && cm) {
    const tick = () => { const d = new Date(); ch.textContent = String(d.getHours()).padStart(2, '0'); cm.textContent = String(d.getMinutes()).padStart(2, '0'); };
    tick(); setInterval(tick, 5000);
  }

  /* ---------- Inversión de color ---------- */
  const tt = $('[data-theme-toggle]');
  if (tt) tt.addEventListener('click', () => {
    const dark = root.dataset.theme === 'dark';
    if (dark) delete root.dataset.theme; else root.dataset.theme = 'dark';
    tt.setAttribute('aria-pressed', String(!dark));
  });

  /* ---------- Menú ---------- */
  const menu = $('[data-menu]'), openBtn = $('[data-menu-open]'), closeBtn = $('[data-menu-close]');
  function setMenu(open) {
    if (open) { menu.hidden = false; void menu.offsetWidth; menu.classList.add('is-open'); closeBtn.focus(); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 720); openBtn.focus(); }
    openBtn.setAttribute('aria-expanded', String(open));
    body.style.overflow = open ? 'hidden' : '';
  }
  openBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------- Transición entre secciones ---------- */
  const wipe = $('[data-wipe]'), wName = $('[data-wipe-name]'), wNo = $('[data-wipe-no]');
  let busy = false;
  function goTo(hash) {
    const dest = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!dest) return false;
    const jump = () => { const y = dest.id === 'top' ? 0 : dest.getBoundingClientRect().top + scrollY; scrollTo(0, y); history.replaceState(null, '', hash); };
    if (reduce || !wipe) { jump(); return true; }
    if (busy) return true;
    busy = true;
    const sec = dest.closest('[data-title]') || dest;
    wName.textContent = sec.dataset.title || 'UCMP'; wNo.textContent = sec.dataset.no || '00';
    wipe.classList.remove('is-out'); wipe.classList.add('is-in');
    setTimeout(() => {
      if (menu.classList.contains('is-open')) { menu.classList.remove('is-open'); menu.hidden = true; body.style.overflow = ''; openBtn.setAttribute('aria-expanded', 'false'); }
      jump();
      setTimeout(() => {
        wipe.classList.remove('is-in'); wipe.classList.add('is-out');
        setTimeout(() => { wipe.classList.remove('is-out'); busy = false; }, 680);
      }, 420);
    }, 760);
    return true;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    if (goTo(a.getAttribute('href'))) e.preventDefault();
  });

  /* ---------- Carga ---------- */
  const pre = $('[data-pre]'), logo = $('[data-pre-logo]'), small = $('[data-pre-emblem]');
  const landed = () => { small && small.classList.add('is-landed'); pre && pre.remove(); };
  /* El imagotipo de la carga vuela hasta el emblema chico de la portada; si no está a la vista, se desvanece. */
  function land() {
    const to = small && $('svg', small).getBoundingClientRect(), from = logo.getBoundingClientRect();
    pre.classList.add('is-out');
    if (to && to.width && to.top >= 0 && to.bottom <= innerHeight) logo.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    else pre.classList.add('is-fade');
    setTimeout(landed, 1050);
  }
  function ready() {
    body.classList.add('is-ready');
    if (reduce || !pre) landed(); else land();
    const h1 = $('#hero-title'); h1 && setTimeout(() => h1.classList.add('is-in'), reduce ? 0 : 650);
    $$('[data-pre-text]').forEach((t, i) => setTimeout(() => t.classList.add('in'), 500 + i * 220));
    const ln = $('[data-pre-line]');
    ln && setTimeout(() => ln.classList.add('in'), 500);
    const hero = $('[data-hero-emblem]');
    if (hero) { setTimeout(() => hero.classList.add('go'), 500); setTimeout(() => hero.classList.add('live'), 3200); }
    kick(); onScroll();
  }
  function boot() {
    rolls(); observe(); onScroll();
    $$('[data-hero-line]').forEach((el, l) => { el.innerHTML = [...el.textContent].map((c, i) => `<span class="hc" style="--i:${i};--l:${l}">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); });
    if (reduce || !pre) { ready(); return; }
    // las hojas brotan de abajo hacia arriba
    $$('.em-laurel', logo).forEach((l) => {
      const lv = $$('.em-leaf', l).map((el) => { const b = el.getBBox(); return [el, b.y + b.height / 2]; }).sort((a, b) => b[1] - a[1]);
      lv.forEach(([el], i) => el.style.setProperty('--o', (i / Math.max(1, lv.length - 1)).toFixed(3)));
    });
    logo.getBoundingClientRect();
    requestAnimationFrame(() => logo.classList.add('go'));
    setTimeout(ready, 2900);
  }

  window.UCMPMotion = { goTo, refresh(scope) { rolls(scope || document); observe(scope || document); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
