(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // phone menu
  const nav = $('nav'), menu = $('.menu'), say = [menu.textContent, menu.dataset.close];
  const toggle = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = say[+on]; root.style.overflow = on ? 'hidden' : ''; };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  $$('nav a').forEach(a => a.addEventListener('click', () => toggle(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  matchMedia('(min-width:1001px)').addEventListener('change', () => toggle(false));

  // one desk, three objects
  const stage = $('.stage');
  if (stage) {
    const pics = $$('.pics img', stage), tabs = $$('.tabs > div', stage); let cur = 0;
    const show = k => { cur = (k + tabs.length) % tabs.length; pics.forEach((p, i) => p.classList.toggle('on', i === cur)); tabs.forEach((t, i) => { t.classList.toggle('on', i === cur); $('button', t).setAttribute('aria-expanded', i === cur); }); };
    tabs.forEach((t, i) => $('button', t).addEventListener('click', () => show(i)));
    let sx = null; const box = $('.pics', stage);
    box.addEventListener('pointerdown', e => { sx = e.clientX; });
    addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) show(cur + (d < 0 ? 1 : -1)); });
    box.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) show(cur + (d < 0 ? 1 : -1)); }, { passive: true });
    show(0);
  }

  // sample sheet
  $$('[role=tablist]').forEach(list => {
    const t = $$('[role=tab]', list), pick = i => t.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
    t.forEach((b, i) => { b.addEventListener('click', () => pick(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + t.length) % t.length; pick(n); t[n].focus(); } }); });
  });

  // scroll state
  const time = $('.time'), links = $$('nav li a[href^="#"]'), marks = links.map(a => $(a.getAttribute('href')));
  let queued = false;
  const onScroll = () => {
    queued = false; const y = scrollY, h = innerHeight, max = root.scrollHeight - h;
    nav.style.setProperty('--p', max > 0 ? Math.min(1, y / max) : 0); nav.classList.toggle('solid', y > 40);
    let c = -1; marks.forEach((m, i) => { if (m && m.getBoundingClientRect().top < h * .4) c = i; }); if (y >= max - 4) c = links.length - 1;
    links.forEach((a, i) => a.classList.toggle('on', i === c));
    if (time && !calm) { const t = time.getBoundingClientRect(); time.style.setProperty('--t', Math.max(0, Math.min(1, (h * .66 - t.top) / t.height))); }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('toggle', ask, true); onScroll();

  // light over the covered object
  const lamp = $('.lamp'); let lx = .62, ly = .45, aim = null;
  if (lamp) {
    const box = lamp.parentElement;
    box.addEventListener('pointermove', e => { const r = lamp.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; });
    box.addEventListener('pointerleave', () => { aim = null; });
  }
  const light = t => { const w = innerWidth > 700 ? .64 : .5, to = aim || [w + Math.sin(t / 2600) * .2, .44 + Math.cos(t / 3300) * .16]; lx += (to[0] - lx) * .06; ly += (to[1] - ly) * .06; lamp.style.setProperty('--mx', (lx * 100).toFixed(1) + '%'); lamp.style.setProperty('--my', (ly * 100).toFixed(1) + '%'); };

  // silk woven from fine lines of light
  const silk = box => {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); box.prepend(c);
    const f = { box, c, g: c.getContext('2d'), x: 0, y: 0, a: 0, near: false, foot: box.tagName === 'FOOTER' };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); f.w = c.clientWidth; f.h = c.clientHeight; c.width = f.w * d; c.height = f.h * d; f.g.setTransform(d, 0, 0, d, 0, 0);
      f.paint = [[.0, '#3b1a9e', '#a37bff', '#3a49d8'], [.5, '#4a1fb8', '#7c5cff', '#b0244c'], [1, '#6d1330', '#c22a50', '#6b3df0']].map(([, a, b, z]) => { const l = f.g.createLinearGradient(0, 0, f.w, 0); l.addColorStop(0, a); l.addColorStop(.5, b); l.addColorStop(1, z); return l; }); draw(f, 9000); }).observe(c);
    box.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); f.x = e.clientX - r.left; f.y = e.clientY - r.top; f.near = true; });
    box.addEventListener('pointerleave', () => { f.near = false; });
    return f;
  };
  const draw = (f, t) => {
    const { g, w, h } = f; if (!w) return;
    const slim = w < 701, N = slim ? 58 : 96, step = slim ? 11 : 20, s = t / 1000 + scrollY / (slim ? 260 : 700);
    f.a += ((f.near ? 1 : 0) - f.a) * .05;
    g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineWidth = slim ? .9 : 1;
    const cy = f.foot ? h * (slim ? .17 : .4) : h * (slim ? .29 : .36), S = Math.min(h * .5, slim ? w * .74 : w * .36);
    for (let i = 0; i < N; i++) {
      const v = i / (N - 1) - .5, fold = .5 + .5 * Math.sin(i * .42 + s * .22) * Math.cos(i * .13 - s * .1);
      g.beginPath();
      for (let x = -20; x <= w + 20; x += step) {
        const u = x / w, wide = .16 + .84 * Math.pow(Math.sin(u * 3.3 + s * .13 + .5), 2);
        let y = cy + (slim ? 0 : (.5 - u) * h * .2) + v * S * wide * Math.cos(v * 1.6 + u * 2.1 - s * .1) * 1.25 + Math.sin(u * 4.2 + s * .24 + v * 2.4) * S * .17 + Math.sin(u * 9 - s * .3 + v * 7) * S * .035;
        if (f.a > .01) { const dx = x - f.x, dy = y - f.y; y += dy / (Math.abs(dy) + 50) * 62 * f.a * Math.exp(-(dx * dx) / 42000 - dy * dy / 46000); }
        x < -10 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.globalAlpha = .1 + fold * fold * .62; g.strokeStyle = f.paint[i > N * .8 ? 2 : i > N * .42 ? 1 : 0]; g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  const flows = $$('.home .hero, footer').map(silk);
  if (calm) return;
  const near = new IntersectionObserver(es => es.forEach(e => { e.target.live = e.isIntersecting; }));
  [...flows.map(f => f.c), lamp].forEach(b => b && near.observe(b));
  const frame = t => { flows.forEach(f => { if (f.c.live) draw(f, t); }); if (lamp && lamp.live) light(t); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
})();
