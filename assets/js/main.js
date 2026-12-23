/* ==========================================================================
   UCMP — divisiones, carrusel 3D de cartas y contacto
   Todo se genera desde assets/js/divisions.js: sumar una división es sumar
   un registro (carta, detalle, fila de registro y canal de contacto).
   El movimiento general (carga, entradas, nombre partido) vive en motion.js.
   ========================================================================== */
(function () {
  const { org, divisions, vacancies = 0 } = window.UCMP;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const emblem = (cls = 'em') => window.ucmpEmblem({ className: cls, decorative: true });
  const pad2 = (n) => String(n).padStart(2, '0');

  const last = divisions[divisions.length - 1].no;
  $$('[data-count-divisions]').forEach((el) => (el.textContent = last));
  $$('[data-collection-range]').forEach((el) => (el.textContent = `${divisions[0].no}—${last}`));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  const items = divisions.map((d) => ({ type: 'division', id: `division-${d.id}`, no: d.no, name: d.name, d }));
  for (let i = 0; i < vacancies; i++) {
    const no = String(divisions.length + 1 + i).padStart(3, '0');
    items.push({ type: 'vacant', id: `division-${no}`, no, name: 'Pending designation' });
  }

  /* ---------- Contacto por división ---------- */
  function mailto(d, extra = {}) {
    const subject = `Project request — ${d.name}`;
    const body = extra.body || `Hello ${d.name},\n\nI'd like to request a project.\n\n`;
    return `mailto:${d.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  const hrefFor = (d) => (d.contact.email ? mailto(d) : d.contact.url || '#contact');

  /* ---------- Fichas de la portada ---------- */

  const tiles = $('[data-tiles]');
  if (tiles) {
    const t = items.map((it, i) => `<a class="row" style="--i:${i}" href="#collection" data-go="${i}"><span class="cap row__no">${it.no}</span><span class="row__nm">${esc(it.name)}${esc(it.d.mark || '')}</span><span class="cap row__ro">${esc(it.d.role)}</span><span class="cap row__fi">${esc(it.d.field)}</span><span class="cap row__go">Open file</span></a>`);
    tiles.innerHTML = t.join('');
  }

  /* ==========================================================================
     Cartas: cilindro 3D horizontal
     ========================================================================== */
  const YEAR = new Date().getFullYear();
  /* Frente: carta coleccionable. Portada en blanco y negro con la marca aplicada,
     nombre, y abajo los "poderes" (fortalezas) con su nivel en cinco estrellas. */
  function frontHTML(it) {
    const d = it.d, c = d.cover || {}, pw = d.powers || [];
    const total = pw.reduce((n, p) => n + p[1], 0);
    const mk = (u) => `<span class="cf__mk" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></span>`;
    const art = c.logo
      ? `<span class="cf__logo" style="-webkit-mask-image:url(${c.logo});mask-image:url(${c.logo})"></span>`
      : `<img src="${c.img}" alt="" draggable="false">${c.tone === 'texture' ? `<span class="cf__plate">${mk(c.mark)}</span>` : mk(c.mark)}`;
    return `<div class="c3d__f cf" style="--cp:${d.theme.paper};--ct:${d.theme.text}">
        <div class="cf__top"><span>${d.no}</span><span>UCMP</span><span>Series 01</span></div>
        <div class="cf__art cf__art--${c.tone || 'light'}">${art}<i class="cf__n">${d.no}</i><i class="cf__v">Fig. ${d.no}</i></div>
        <span class="cf__name">${esc(d.name)}<sup>${esc(d.mark || '')}</sup></span>
        <span class="cf__role">${esc(d.role || '')}</span>
        <div class="cf__pw">${pw.map(([n, v]) => `<span>${esc(n)}</span><span class="cf__lv" aria-label="${v} of 5">${[1, 2, 3, 4, 5].map((k) => `<svg viewBox="0 0 24 24" aria-hidden="true"${k <= v ? ' class="on"' : ''}><path d="M12 2.6l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.8l-6.1 3.4 1.4-6.8L2.2 9.7l6.9-.8z"/></svg>`).join('')}</span>`).join('')}</div>
        <div class="cf__ft"><span>UCMP ${d.no} 0001 ${YEAR}</span><span>${pad2(total)}/${pw.length * 5}</span></div>
        <span class="c3d__gl"></span></div>`;
  }
  function backHTML(it) {
    const d = it.d;
    const list = d.services ? d.services.slice(0, 4).map((x) => `<span>${esc(x.split(' — ')[0])}</span>`).join('') : '<span>Service catalog — pending assignment</span>';
    return `<div class="c3d__f cb">
        <div class="cb__hd"><span>Services<br>${esc(d.shortName || d.name)}</span><b>${d.no}</b></div>
        <div class="cb__list">${list}</div>
        <div class="cb__data"><b>UCMP ${it.no} 0001 ${YEAR}</b><span>${esc(it.name)} · Series 01 · ${it.no}/${last}</span></div></div>`;
  }

  const deck = $('[data-deck]'), space = $('[data-deck-space]');
  const N = items.length;
  const TH = [-1.5, -0.75, 0, 0.75, 1.5];
  space.innerHTML = items.map((it, i) => `
    <div class="c3d" data-i="${i}">
      ${backHTML(it).replace('class="c3d__f cb"', `class="c3d__f cb" style="transform:translateZ(${TH[0]}px) rotateY(180deg)"`)}
      ${TH.slice(1, 4).map((z) => `<div class="c3d__s" style="transform:translateZ(${z}px)"></div>`).join('')}
      ${frontHTML(it, i).replace('class="c3d__f cf', `data-front class="c3d__f cf`)}
    </div>`).join('');
  const cards = $$('.c3d', space);
  cards.forEach((c) => { const f = $('[data-front]', c); f.style.transform = `translateZ(${TH[4]}px)`; });

  let cw = 280, ch = 392, W = innerWidth;
  function measure() {
    W = deck.clientWidth;
    const H = deck.clientHeight;
    cw = Math.round(Math.min(460, W * 0.7, H * 0.56));
    ch = Math.round(cw * 1.4);
    space.style.setProperty('--cw', cw + 'px');
    space.style.setProperty('--chh', ch + 'px');
  }

  let target = 0, progress = 0, active = -1, visible = false, raf = 0;
  let enter = reduceMotion ? 1 : 0, enterT = enter, frame = 0;
  const stage = deck.closest('.stage'), hudL = $('[data-hud-l]'), hudR = $('[data-hud-r]');
  let hold = 0;                       // pausa del avance automático tras interactuar
  const flip = items.map(() => ({ v: 0, t: 0 }));
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { on: false, x0: 0, p0: 0, moved: 0 };
  const smooth = (t) => t * t * (3 - 2 * t);
  const mod = (n) => ((n % N) + N) % N;

  function render() {
    const D = 1350, gap = 44, peek = -60;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    if (!drag.on) progress += (target - progress) * (reduceMotion ? 1 : 0.042);
    enter += (enterT - enter) * 0.035; if (Math.abs(enterT - enter) < 0.002) enter = enterT;

    // paso magnético: breve pausa al frente antes de acelerar a la siguiente
    const r = Math.round(progress), diff = progress - r;
    const virt = r + (Math.sign(diff) * Math.pow(Math.abs(diff) * 2, 2.2)) / 2;

    for (let i = 0; i < N; i++) {
      const card = cards[i];
      let off = i - virt;
      while (off > N / 2) off -= N;
      while (off < -N / 2) off += N;
      const a = Math.abs(off), sg = Math.sign(off);
      let x, z, rot;
      if (a <= 1) {
        const e = smooth(a);
        x = e * (cw + gap); z = 150 + e * (40 - 150); rot = e * 410;   // 50° de reposo + una vuelta completa en cada paso
      } else if (a <= 2) {
        const e = smooth(a - 1), zEnd = -80, s = D / (D - zEnd);
        const xEnd = Math.max(cw + gap, (W / 2 - peek) / s - cw / 2);
        x = cw + gap + e * (xEnd - (cw + gap)); z = 40 + e * (zEnd - 40); rot = 50 + e * 30;
      } else {
        const e = smooth(Math.min(a - 2, 1)), z0 = -80, z1 = -260;
        const x0 = Math.max(cw + gap, (W / 2 - peek) / (D / (D - z0)) - cw / 2), x1 = (W / 2 + 120) / (D / (D - z1)) + cw / 2;
        x = x0 + e * (x1 - x0); z = z0 + e * (z1 - z0); rot = 80 + e * 10;
      }
      const f = flip[i];
      f.v += (f.t - f.v) * (reduceMotion ? 1 : 0.09);
      const center = Math.max(0, 1 - a);
      const tiltX = -mouse.y * 12 * center, tiltY = mouse.x * 15 * center;
      card.style.zIndex = String(Math.round(z + 400));
      const k = smooth(Math.max(0, Math.min(1, enter * 1.5 - i * 0.2)));
      z -= (1 - k) * 1200;
      card.style.opacity = k.toFixed(3);
      card.style.transform = `translateX(${(sg * x).toFixed(2)}px) translateY(${((1 - k) * 180).toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateX(${(tiltX + (1 - k) * 40).toFixed(2)}deg) rotateY(${(sg * rot + tiltY + f.v - (1 - k) * 300).toFixed(2)}deg) rotateZ(-3deg)`;
      card.style.setProperty('--gx', (mouse.x * center).toFixed(3));
      card.style.setProperty('--gy', (mouse.y * center).toFixed(3));
    }
    const now = mod(Math.round(progress));
    if (now !== active) setActive(now);
    if (hudL && (frame++ % 4 === 0)) {
      const deg = (((progress % 1) + 1) % 1 * 360).toFixed(1).padStart(5, '0');
      hudL.textContent = `Card  ${items[now].no} / ${last}\nRot Y ${deg}°\nDepth 1350 px`;
      hudR.textContent = `X ${mouse.x >= 0 ? '+' : '-'}${Math.abs(mouse.x).toFixed(3)}\nY ${mouse.y >= 0 ? '+' : '-'}${Math.abs(mouse.y).toFixed(3)}\nSeries 01`;
    }
  }
  function loop(t) {
    if (!reduceMotion && !drag.on && visible && !fileOpen && t > hold && !document.hidden) {
      if (!loop.next) loop.next = t + 5200;
      if (t > loop.next) { target += 1; loop.next = t + 5200; }
    } else loop.next = 0;
    render();
    raf = visible ? requestAnimationFrame(loop) : 0;
  }
  const pause = (ms = 9000) => { hold = performance.now() + ms; };
  function go(n, user = true) {
    // camino más corto alrededor del cilindro
    let d = mod(n) - mod(Math.round(target));
    if (d > N / 2) d -= N; if (d < -N / 2) d += N;
    target = Math.round(target) + d;
    if (user) pause();
    if (!raf) render();
  }

  /* ---------- Detalle de la división en turno ---------- */
  const host = $('[data-divisions]');
  const lines = (text, cls) => text.map(([c, t]) => `<span class="h l ${c}" data-r="goo" aria-hidden="true">${esc(t)}</span>`).join('');
  // Reparte un enunciado en líneas cortas escalonadas, como el resto de titulares.
  function stagger(text) {
    const words = text.split(' '), out = []; let cur = '';
    words.forEach((w) => { if ((cur + ' ' + w).trim().length > 15 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) out.push(cur);
    const cols = ['c3', 'c3', 'c4', 'c4', 'c3', 'c4'];
    return out.map((t, i) => [cols[i % cols.length], t]);
  }
  function detailHTML(it) {
    if (it.type === 'vacant') {
      return `<article class="g dv" id="${it.id}" data-dv hidden aria-labelledby="${it.id}-n">
        <p class="cap dv__meta"><span>Division ${it.no}</span><span>Status — Open</span></p>
        <h3 class="h dv__head" id="${it.id}-n" data-r="goo">Pending<br>designation</h3>
        <div class="g dv__body hg--v"><i class="v c4" data-r="v"></i>
          <div class="dv__desc"><p class="p" data-r="goo">The collection is built to grow. Every new unit joins the institution under the same philosophy of cultural intelligence, with its own identity inside its card.</p></div>
        </div></article>`;
    }
    const d = it.d, c = d.contact;
    const actions = [];
    if (c.email) actions.push(`<a class="pill pill--l" href="${mailto(d)}">${esc(d.cta)}</a>`);
    else if (c.url) actions.push(`<a class="pill pill--l" href="${c.url}" target="_blank" rel="noopener">${esc(d.cta)}</a>`);
    const ways = [];
    if (c.email) ways.push(`<a class="roll" href="mailto:${c.email}">${esc(c.email)}</a>`);
    if (c.url) ways.push(`<a class="roll" href="${c.url}" target="_blank" rel="noopener">${esc(c.urlLabel || c.url)}</a>`);
    if (!ways.length) ways.push(`<span class="pending">Channel pending assignment</span>`);
    const svc = d.services ? d.services.map((x) => x.split(' — ')[0]) : d.field.split(' · ');
    return `<article class="g dv" id="${it.id}" data-dv hidden aria-labelledby="${it.id}-n">
        <p class="cap dv__meta"><span>Division ${d.no} / ${last}</span><span>${esc(d.role)}</span><span>${esc(d.field)}</span></p>
        <h3 class="h dv__head" id="${it.id}-n" data-r="goo">${esc(d.name)}${esc(d.mark || '')}</h3>
        <p class="g hg dv__copy" aria-label="${esc(d.copy)}">${lines(stagger(d.copy))}</p>
        <div class="g dv__body hg--v"><i class="v c4" data-r="v"></i>
          <div class="dv__desc">${d.description.map((p) => `<p class="p" data-r="goo">${esc(p)}</p>`).join('')}
            <p class="cap dv__say" data-r="fade">${esc(d.manifesto)}<br>${esc(d.slogan)}</p></div>
          <div class="dv__side">
            <div data-r="fade"><p class="cap dv__k">Services</p><ol class="cap dv__svc">${svc.map((s, k) => `<li><span>${pad2(k + 1)}</span>${esc(s)}</li>`).join('')}</ol></div>
            <div data-r="fade"><p class="cap dv__k">Process</p><ol class="cap dv__steps" aria-label="Process">${d.process.map((p, k) => `<li><span>${pad2(k + 1)}</span>${esc(p)}</li>`).join('')}</ol></div>
            <div data-r="fade"><p class="cap dv__k">Contact</p><p class="cap dv__ways">${ways.join('<br>')}</p></div>
            <div class="dv__actions" data-r="fade">${actions.join('')}</div>
          </div>
        </div></article>`;
  }
  host.innerHTML = `<div class="dvs__bar"><p class="cap"><i class="dvs__sw" data-dv-sw></i><span>File <span data-deck-no>001</span>/${last} — <span data-deck-name></span></span></p><nav class="cap tabs" data-deck-tabs aria-label="Choose a division"></nav><button class="pill" type="button" data-file-close>Close</button></div>` + items.map(detailHTML).join('');
  $$('[data-deck-tabs]').forEach((n) => { n.innerHTML = items.map((it, i) => `<button class="tab" type="button" data-go="${i}">${it.no} ${esc(it.d.shortName || it.name)}</button>`).join(''); });
  const details = $$('[data-dv]', host);
  const nowNo = $$('[data-deck-no]'), nowName = $$('[data-deck-name]'), nowBig = $('[data-deck-big]'), sw = $('[data-dv-sw]');
  let scr = 0;
  function scramble(el, text) {
    clearInterval(scr); let n = 0;
    if (reduceMotion) { el.textContent = text; return; }
    scr = setInterval(() => { n++; el.textContent = n > 9 ? text : [...text].map((c, i) => (i < n / 3 ? c : String(Math.floor(Math.random() * 10)))).join(''); if (n > 9) clearInterval(scr); }, 45);
  }

  /* ---------- Ficha: se abre encima de la página al dar clic en la carta ---------- */
  let fileOpen = false, fileFrom = null;
  const replay = (el) => $$('[data-r]', el).forEach((x) => { x.classList.remove('in'); x._on = false; });
  function openFile(n) {
    if (typeof n === 'number' && n !== active) { let d = mod(n) - mod(Math.round(target)); if (d > N / 2) d -= N; if (d < -N / 2) d += N; target = Math.round(target) + d; progress = target; setActive(mod(n)); render(); }
    if (fileOpen) return;
    fileOpen = true; fileFrom = document.activeElement;
    host.hidden = false; host.scrollTop = 0; replay(details[active]);
    void host.offsetWidth; host.classList.add('is-open');
    document.documentElement.classList.add('has-file');
    window.UCMPMotion && window.UCMPMotion.refresh(details[active]);
    const x = $('[data-file-close]', host); x && x.focus({ preventScroll: true });
  }
  function closeFile() {
    if (!fileOpen) return;
    fileOpen = false; host.classList.remove('is-open');
    document.documentElement.classList.remove('has-file');
    setTimeout(() => { if (!fileOpen) host.hidden = true; }, reduceMotion ? 0 : 620);
    fileFrom && fileFrom.focus && fileFrom.focus({ preventScroll: true }); pause(4000);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && fileOpen) closeFile(); });

  function setActive(n) {
    active = n;
    const it = items[n];
    nowNo.forEach((el) => (el.textContent = it.no)); if (nowBig) scramble(nowBig, it.no);
    nowName.forEach((el) => (el.textContent = it.name + (it.d.mark || '')));
    if (sw) sw.style.setProperty('--sw', it.d.theme.paper);
    $$('.tab').forEach((b) => b.classList.toggle('on', +b.dataset.go === n));
    flip.forEach((f, i) => { if (i !== n) f.t = 0; });
    details.forEach((el, i) => {
      const on = i === n;
      if (on === !el.hidden) return;
      el.hidden = !on;
      if (on) { replay(el); host.scrollTop = 0; }
    });
    window.UCMPMotion && window.UCMPMotion.refresh(details[n]);
  }

  /* ---------- Interacción del carrusel ---------- */
  addEventListener('mousemove', (e) => {
    if (reduceMotion) return;
    mouse.tx = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / (innerWidth / 2)));
    mouse.ty = Math.max(-1, Math.min(1, (e.clientY - innerHeight / 2) / (innerHeight / 2)));
  });
  document.addEventListener('mouseleave', () => { mouse.tx = 0; mouse.ty = 0; });

  deck.addEventListener('pointerdown', (e) => {
    drag.on = true; drag.x0 = e.clientX; drag.p0 = progress; drag.moved = 0; drag.el = e.target.closest('.c3d');
    deck.classList.add('is-drag'); deck.setPointerCapture(e.pointerId); pause();
  });
  deck.addEventListener('pointermove', (e) => {
    if (!drag.on) return;
    const dx = e.clientX - drag.x0;
    drag.moved = Math.max(drag.moved, Math.abs(dx)); drag.dx = dx;
    // arrastre amortiguado: la carta acompaña poco y nunca salta más de una
    progress = drag.p0 - Math.max(-0.45, Math.min(0.45, dx / ((cw + 44) * 3)));
  });
  const release = () => {
    if (!drag.on) return;
    drag.on = false; deck.classList.remove('is-drag');
    if (drag.moved < 6) {           // fue un clic
      const el = drag.el;
      if (el) { const i = +el.dataset.i; if (i === active) openFile(); else go(i); }
      target = Math.round(target);
    } else target = Math.round(drag.p0) + (Math.abs(drag.dx) > 70 ? -Math.sign(drag.dx) : 0);
    pause();
  };
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { target = Math.round(target) + 1; pause(); }
    else if (e.key === 'ArrowLeft') { target = Math.round(target) - 1; pause(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFile(); }
  });
  $('[data-deck-prev]').addEventListener('click', () => { target = Math.round(target) - 1; pause(); });
  $('[data-deck-next]').addEventListener('click', () => { target = Math.round(target) + 1; pause(); });
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) go(+g.dataset.go);
    const o = e.target.closest('[data-file-open]');
    if (o) openFile(o.dataset.fileOpen === '' ? undefined : +o.dataset.fileOpen);
    if (e.target.closest('[data-file-close]')) closeFile();
  });

  measure(); setActive(0); render();
  addEventListener('resize', () => { measure(); render(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }), { rootMargin: '20% 0px' }).observe(deck);
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { enterT = 1; stage.classList.add('is-in'); } }), { threshold: 0.35 }).observe(deck);
  } else { visible = true; enter = enterT = 1; stage.classList.add('is-in'); raf = requestAnimationFrame(loop); }

  /* ==========================================================================
     Registro: una fila fina por servicio de cada división
     ========================================================================== */
  const reg = $('[data-registry]');
  if (reg) {
    const groups = divisions.map((d) => {
      const rows = d.services || ['Service catalog — pending assignment'];
      const linkTxt = d.contact.email ? 'Write' : d.contact.url ? 'Visit' : '—';
      return `<div class="g tg" data-r="rows">${rows.map((s, k) => `
        <span class="tc t1${k ? ' e' : ''}">${k ? '' : d.no}</span><span class="tc t2${k ? ' e' : ''}">${k ? '' : esc(d.name) + esc(d.mark || '')}</span>
        <span class="tc t3">${esc(s)}</span><span class="tc t4">${k ? pad2(k + 1) : (linkTxt === '—' ? '01' : `<a href="${hrefFor(d)}"${d.contact.url && !d.contact.email ? ' target="_blank" rel="noopener"' : ''}>${linkTxt}</a>`)}</span>`).join('')}</div>`;
    }).join('');
    reg.insertAdjacentHTML('afterbegin', groups);
    $$('.tg', reg).forEach((g) => $$('.tc', g).forEach((c, i) => c.style.setProperty('--row', Math.floor(i / 4))));
  }

  /* ==========================================================================
     Contacto
     ========================================================================== */
  const channels = $('[data-channels]'), files = $('[data-files]');
  if (channels) channels.innerHTML = divisions.map((d) => {
    const l = d.contact.email ? `<a class="roll" href="mailto:${d.contact.email}">${esc(d.contact.email)}</a>`
      : d.contact.url ? `<a class="roll" href="${d.contact.url}" target="_blank" rel="noopener">${esc(d.contact.urlLabel || d.contact.url)}</a>`
      : `<span class="pending">Channel pending assignment</span>`;
    return `<li class="cap" data-r="fade"><span class="no">${d.no} ${esc(d.name)}</span>${l}</li>`;
  }).join('');
  if (files) files.innerHTML = divisions.map((d, i) => `<button class="frow" type="button" data-file-open="${i}" data-r="fade"><span class="cap">${d.no}</span><span class="frow__n">${esc(d.name)}${esc(d.mark || '')}</span><span class="cap">Open file</span></button>`).join('');
})();
