// Motion layer for the portfolio. The page is complete without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover)').matches;

  // structure used by the styles
  $$('.focus > img').forEach(img => {
    const f = document.createElement('div');
    f.className = 'frame';
    img.before(f);
    f.append(img);
  });
  const coverImg = $('.split > img');
  const lamp = document.createElement('div');
  lamp.className = 'lamp';
  coverImg.before(lamp);
  lamp.append(coverImg);

  // moving band of technologies
  const tech = ['React', 'Next.js', 'TypeScript', 'Claude Code', 'Higgsfield', 'Redux', 'Firebase', 'Stripe', 'Tailwind CSS', 'Figma', 'AI video', 'E-commerce', 'Social media'];
  const belt = document.createElement('div');
  belt.className = 'belt';
  belt.setAttribute('aria-hidden', 'true');
  const strip = document.createElement('div');
  [...tech, ...tech, ...tech, ...tech].forEach(t => {
    const s = document.createElement('span');
    s.textContent = t;
    strip.append(s);
  });
  belt.append(strip);
  $('header').after(belt);

  // scroll: progress, current section, timeline, slow drift of the founder picture
  const nav = $('nav'), time = $('.time'), steps = $$('.time li');
  const links = $$('nav div div a'), marks = links.map(a => $(a.getAttribute('href')));
  let queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY, h = innerHeight, max = root.scrollHeight - h;
    nav.style.setProperty('--p', max > 0 ? Math.min(1, y / max) : 0);
    let cur = -1;
    marks.forEach((m, i) => { if (m.getBoundingClientRect().top < h * .4) cur = i; });
    if (y >= max - 4) cur = links.length - 1;
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    const t = time.getBoundingClientRect(), line = h * .62;
    time.style.setProperty('--t', calm ? 1 : Math.max(0, Math.min(1, (line - t.top - 28) / (t.height - 56))));
    steps.forEach(s => s.classList.toggle('past', calm || s.getBoundingClientRect().top + 30 < line));
    const l = lamp.getBoundingClientRect();
    if (!calm && l.bottom > 0 && l.top < h) lamp.style.setProperty('--y', ((l.top + l.height / 2 - h / 2) / h * -4.5).toFixed(2) + '%');
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  onScroll();

  if (calm) { lamp.style.setProperty('--mx', '45%'); return; }

  // blocks appear as they are reached
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('shown'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const kids = ['main h2', '.lead', '.duo p', '.rows > div', 'article > *', '.focus > *', '.two li', '.faq div', '.time li', '.split p', '.split dl'];
  $$(kids.join(',')).forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('rv');
    const i = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--d', el.matches('.faq div, article > *, .focus > *') ? (i % 2) * .12 + 's' : '0s');
    seen.observe(el);
  });

  // hero pictures trade places
  const stack = $('.stack');
  let turns = 0, held = false;
  const promote = img => {
    const all = [...stack.children];
    if (img === all[0]) return;
    const was = new Map(all.map(i => [i, [i.offsetLeft, i.offsetTop, i.offsetWidth]]));
    const first = all[0], spot = img.nextSibling;
    stack.prepend(img);
    stack.insertBefore(first, spot);
    [...stack.children].forEach(i => {
      i.style.animation = 'none';
      const [x, y, w] = was.get(i);
      if (x === i.offsetLeft && y === i.offsetTop && w === i.offsetWidth) return;
      i.style.zIndex = i === img ? 2 : 1;
      i.style.position = 'relative';
      i.animate([
        { transformOrigin: '0 0', transform: 'translate(' + (x - i.offsetLeft) + 'px,' + (y - i.offsetTop) + 'px) scale(' + w / i.offsetWidth + ')' },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration: 900, easing: 'cubic-bezier(.6,0,.1,1)' });
    });
  };
  stack.addEventListener('click', e => { if (e.target.tagName === 'IMG') { turns = 99; promote(e.target); } });
  stack.addEventListener('pointerenter', () => { held = true; });
  stack.addEventListener('pointerleave', () => { held = false; });
  setInterval(() => {
    if (held || document.hidden || turns >= 9 || scrollY > innerHeight * .7) return;
    turns++;
    promote(stack.children[1 + turns % 2]);
  }, 4200);

  // gentle tilt under the pointer
  const tilt = (el, k) => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * k + 'deg');
      el.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -k + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  };
  if (mouse) { tilt(stack, 7); $$('article .shot').forEach(s => tilt(s, 6)); }

  // founder light: follows the pointer, wanders on its own otherwise
  let lx = .5, ly = .45, aim = null;
  const founder = $('#founder');
  if (mouse) {
    founder.addEventListener('pointermove', e => {
      const r = lamp.getBoundingClientRect();
      aim = [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
    });
    founder.addEventListener('pointerleave', () => { aim = null; });
  }
  const light = t => {
    const to = aim || [.5 + Math.sin(t / 2100) * .3, .46 + Math.cos(t / 2900) * .2];
    lx += (to[0] - lx) * .07;
    ly += (to[1] - ly) * .07;
    lamp.style.setProperty('--mx', (lx * 100).toFixed(1) + '%');
    lamp.style.setProperty('--my', (ly * 100).toFixed(1) + '%');
  };

  // flowing lines behind the first and last screens
  const flows = [[$('header'), .5], [$('footer'), .5]].map(([box]) => {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    box.prepend(c);
    const f = { box, c, g: c.getContext('2d'), w: 0, h: 0, x: -999, y: -999, a: 0, on: false };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      f.w = box.clientWidth; f.h = box.clientHeight;
      c.width = f.w * d; c.height = f.h * d;
      f.g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    new ResizeObserver(size).observe(box);
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); f.x = e.clientX - r.left; f.y = e.clientY - r.top; f.near = true; });
    box.addEventListener('pointerleave', () => { f.near = false; });
    return f;
  });
  const draw = (f, t) => {
    const { g, w, h } = f, n = Math.max(10, Math.round(h / 30));
    f.a += ((f.near ? 1 : 0) - f.a) * .06;
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      const base = (i + .5) / n * h, hot = i % 9 === 4;
      g.strokeStyle = hot ? 'rgba(255,107,74,.42)' : 'rgba(143,208,232,.15)';
      g.beginPath();
      for (let x = -20; x <= w + 20; x += 18) {
        let y = base + Math.sin(x / 210 + t / 2600 + i * .33) * 15 + Math.sin(x / 90 - t / 3400 + i * .7) * 5;
        const dx = x - f.x, dy = y - f.y;
        y += dy / (Math.abs(dy) + 26) * 46 * f.a * Math.exp(-(dx * dx + dy * dy) / 15000);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  };
  const near = new IntersectionObserver(es => es.forEach(e => { e.target.live = e.isIntersecting; }));
  [...flows.map(f => f.box), lamp].forEach(b => near.observe(b));
  const frame = t => {
    flows.forEach(f => { if (f.box.live) draw(f, t); });
    if (lamp.live) light(t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
