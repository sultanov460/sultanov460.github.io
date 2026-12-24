(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), slim = () => innerWidth <= 700;

  // phone menu
  const nav = $('nav'), menu = $('.menu'), say = [menu.textContent, menu.dataset.close];
  const toggle = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = say[+on]; root.style.overflow = on ? 'hidden' : ''; };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  $$('nav a').forEach(a => a.addEventListener('click', () => toggle(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  matchMedia('(min-width:1001px)').addEventListener('change', () => toggle(false));

  // one desk, three objects
  const stage = $('.stage'), pics = stage ? $$('.pics img', stage) : [], tabs = stage ? $$('.tabs > div', stage) : []; let cur = -1;
  const show = k => { if (k === cur) return; const old = cur; cur = k; pics.forEach((p, i) => { p.classList.toggle('was', i === old); p.classList.toggle('on', i === k); }); tabs.forEach((t, i) => { t.classList.toggle('on', i === k); $('button', t).setAttribute('aria-expanded', i === k); }); };
  if (stage) { show(0); tabs.forEach((t, i) => $('button', t).addEventListener('click', () => { if (calm) return show(i); const run = stage.offsetHeight - innerHeight; scrollTo({ top: stage.getBoundingClientRect().top + scrollY + run * [.1, .5, .9][i], behavior: 'smooth' }); })); }

  // sample brief
  $$('[role=tablist]').forEach(list => {
    const t = $$('[role=tab]', list), im = $$('.look img', list.parentElement);
    const pick = i => { t.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; }); im.forEach((m, k) => m.classList.toggle('on', k === i)); };
    t.forEach((b, i) => { b.addEventListener('click', () => pick(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + t.length) % t.length; pick(n); t[n].focus(); } }); });
  });

  // tools: a slider on small screens, with every item one tap away
  $$('.rail:not(.one)').forEach(rail => {
    const g = $$('.g', rail), ctl = rail.nextElementSibling, n = $('span', ctl), [back, next] = $$('button', ctl); let k = 0;
    const step = () => (g[1] ? g[1].offsetLeft - g[0].offsetLeft : rail.clientWidth), last = () => rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4;
    const tell = () => { k = last() && rail.scrollLeft > 4 ? g.length - 1 : Math.round(rail.scrollLeft / step()); n.textContent = `${k + 1} / ${g.length}`; back.disabled = rail.scrollLeft < 4; next.disabled = last(); };
    rail.addEventListener('scroll', tell, { passive: true }); addEventListener('resize', tell); tell();
    back.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: calm ? 'auto' : 'smooth' })); next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: calm ? 'auto' : 'smooth' }));
  });
  // each card: logos on a drum in front, the complete list on the back
  const small = matchMedia('(max-width:1000px)');
  $$('.kit .g').forEach(g => {
    const ul = $('ul', g), face = $('div', g), b = $('.all', g), more = b.textContent, src = [...ul.children], n = src.length;
    const flip = on => { g.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.textContent = on ? b.dataset.less : more; ul.inert = small.matches && !on; face.inert = small.matches && on; };
    flip(false); b.addEventListener('click', () => { flip(!g.classList.contains('open')); wake(); }); small.addEventListener('change', () => { flip(false); size(); });
    const drum = document.createElement('div'); drum.className = 'drum'; drum.setAttribute('aria-hidden', 'true');
    const reps = Math.ceil(7 / n), all = Array.from({ length: n * reps }, (_, i) => src[i % n]), N = all.length;
    drum.innerHTML = all.map(li => `<i>${li.firstElementChild.outerHTML}</i>`).join('') + '<b></b><small></small>'; face.append(drum);
    const tiles = $$('i', drum), label = $('b', drum), num = $('small', drum); let pos = 0, to = 0, w = 0, run = false, shown = -1, seen = false, held = null, rest = 0;
    const size = () => { w = drum.clientWidth; draw(); };
    const draw = () => {
      if (!w) return;
      tiles.forEach((t, i) => { let d = ((i - pos) % N + N) % N; if (d > N / 2) d -= N; const a = d * .66, far = Math.abs(d);
        t.style.visibility = far > 2.35 ? 'hidden' : 'visible'; if (far > 2.35) return;
        t.style.transform = `translate3d(${(Math.sin(a) * w * .53).toFixed(1)}px,0,${((Math.cos(a) - 1) * w * .5).toFixed(1)}px) rotateY(${(a * 50).toFixed(1)}deg) scale(${(1 + .26 * Math.max(0, 1 - far)).toFixed(3)})`; t.style.opacity = clamp(1.28 - far * .44).toFixed(2); t.style.zIndex = 9 - Math.round(far * 2); });
      const k = ((Math.round(pos) % N + N) % N) % n; if (k !== shown) { shown = k; label.textContent = src[k].textContent; num.textContent = `${k + 1} / ${n}`; tiles.forEach((t, i) => t.classList.toggle('on', i === (Math.round(pos) % N + N) % N)); }
    };
    const tick = () => { if (!run) return; pos += (to - pos) * (held ? .5 : .11); if (!held && Math.abs(to - pos) < .002) { pos = to; run = false; } draw(); if (run) requestAnimationFrame(tick); };
    const wake = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
    drum.addEventListener('pointerdown', e => { held = { x: e.clientX, from: to, last: e.clientX, t: e.timeStamp, v: 0, tile: tiles.indexOf(e.target.closest('i')), far: 0 }; drum.setPointerCapture(e.pointerId); });
    drum.addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - held.x, dt = Math.max(1, e.timeStamp - held.t); held.v = held.v * .6 + (e.clientX - held.last) / dt * .4; held.last = e.clientX; held.t = e.timeStamp; held.far = Math.max(held.far, Math.abs(dx)); to = held.from - dx / (w * .27); wake(); });
    const drop = () => { if (!held) return; const h = held; held = null; rest = performance.now() + 5000; if (h.far < 7 && h.tile >= 0) { let d = ((h.tile - to) % N + N) % N; if (d > N / 2) d -= N; to = Math.round(to + d); } else to = Math.round(to - clamp(h.v * 2.6, -4, 4)); wake(); };
    drum.addEventListener('pointerup', drop); drum.addEventListener('pointercancel', drop);
    new ResizeObserver(size).observe(drum); new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: .6 }).observe(drum);
    if (!calm) setInterval(() => { if (seen && !held && w && !document.hidden && !g.classList.contains('open') && performance.now() > rest) { to = Math.round(to) + 1; wake(); } }, 2100);
  });

  // light under the pointer
  if (matchMedia('(hover:hover)').matches) $$('.kit ul').forEach(ul => {
    const s = document.createElement('li'); s.className = 'spot'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('role', 'presentation'); ul.prepend(s);
    ul.addEventListener('pointermove', e => { const r = ul.getBoundingClientRect(); s.style.transform = `translate3d(${e.clientX - r.left}px,${e.clientY - r.top}px,0)`; s.style.opacity = 1; }, { passive: true });
    ul.addEventListener('pointerleave', () => { s.style.opacity = 0; });
  });

  // ---------- graphics on the video card ----------
  const program = (gl, vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); gl.useProgram(p);
    const u = {}; return { u: n => u[n] || (u[n] = gl.getUniformLocation(p, n)), ok: gl.getProgramParameter(p, gl.LINK_STATUS) };
  };
  const live = new IntersectionObserver(es => es.forEach(e => { e.target.live = e.isIntersecting; }));

  // silk woven from lines of light
  const silk = box => {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.className = 'silk';
    const gl = c.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    box.prepend(c);
    const foot = box.tagName === 'FOOTER' ? 1 : 0, P = 97, f = { c, a: 0, x: 0, y: 0, near: false };
    const p = program(gl, `in vec2 q; uniform vec2 R; uniform vec4 M; uniform float T,V,N,K,F; out vec4 col;
      void main(){ float i=q.x, u=q.y, w=R.x, h=R.y, v=i/(N-1.)-.5;
        float fold=.5+.5*sin(i*.42*96./N+T*.22)*cos(i*.13*96./N-T*.1);
        float cy=h*mix(mix(.36,.29,K),mix(.4,.17,K),F), S=min(h*.5,w*mix(.36,.74,K));
        float wide=.16+.84*pow(sin(u*3.3+T*.13+.5),2.);
        float x=u*w, y=cy+(1.-K)*(.5-u)*h*.2+v*S*wide*cos(v*1.6+u*2.1-T*.1)*1.25+sin(u*4.2+T*.24+v*2.4)*S*.17+sin(u*9.-T*.3+v*7.)*S*.035;
        vec2 d=vec2(x,y)-M.xy; y+=d.y/(abs(d.y)+50.)*62.*M.z*exp(-d.x*d.x/42000.-d.y*d.y/46000.);
        y+=sin(u*13.+i*.3)*V;
        gl_Position=vec4(x/w*2.-1.,1.-y/h*2.,0,1);
        vec3 a=vec3(.23,.1,.62),b=vec3(.64,.48,1.),z=vec3(.23,.29,.85);
        if(v+.5>.42){a=vec3(.29,.12,.72);b=vec3(.49,.36,1.);z=vec3(.69,.14,.3);} if(v+.5>.8){a=vec3(.43,.07,.19);b=vec3(.86,.18,.34);z=vec3(.42,.24,.94);}
        vec3 k=u<.5?mix(a,b,u*2.):mix(b,z,u*2.-1.); float al=(.12+fold*fold*.74)*M.w; col=vec4(k*al,al*.6); }`,
      `in vec4 col; out vec4 o; void main(){ o=col; }`);
    if (!p.ok) { c.remove(); return null; }
    let N = 0;
    const size = () => {
      const K = slim() ? 1 : 0, d = Math.min(devicePixelRatio || 1, 2); f.w = c.clientWidth; f.h = c.clientHeight; if (!f.w) return;
      c.width = f.w * d; c.height = f.h * d; gl.viewport(0, 0, c.width, c.height); N = Math.round((K ? 64 : 104) * (d > 1.4 ? 1.35 : 1));
      const a = new Float32Array(N * P * 2); let n = 0; for (let i = 0; i < N; i++) for (let k = 0; k < P; k++) { a[n++] = i; a[n++] = k / (P - 1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(p.u('R'), f.w, f.h); gl.uniform1f(p.u('N'), N); gl.uniform1f(p.u('K'), K); gl.uniform1f(p.u('F'), foot); f.draw(9000, 0);
    };
    f.draw = (t, v) => { f.a += ((f.near ? 1 : 0) - f.a) * .06; gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(p.u('T'), t / 1000 + scrollY / (slim() ? 300 : 800)); gl.uniform1f(p.u('V'), clamp(v * .35, -14, 14)); gl.uniform4f(p.u('M'), f.x, f.y, f.a, 1); for (let i = 0; i < N; i++) gl.drawArrays(gl.LINE_STRIP, i * P, P); };
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); f.x = e.clientX - r.left; f.y = e.clientY - r.top; f.near = true; }, { passive: true });
    box.addEventListener('pointerleave', () => { f.near = false; });
    new ResizeObserver(size).observe(c); live.observe(c); return f;
  };

  // the name, cast in liquid metal: neighbouring letters run into each other
  const metal = h1 => {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.className = 'metal';
    const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const p = program(gl, `in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; uv.y=1.-uv.y; gl_Position=vec4(q,0,1); }`,
      `in vec2 uv; out vec4 o; uniform sampler2D S; uniform vec2 R,M; uniform float T,A,G,X,D;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      float field(vec2 u,float k){ vec4 s=texture(S,u); return mix(s.r,s.g*1.32,k)+k*.1*s.b; }
      void main(){
        vec2 px=uv*R; float asp=R.x/R.y; vec2 q=vec2(uv.x*asp,uv.y);
        float wave=.5+.5*sin(uv.x*5.5-T*.85+uv.y*2.); wave=pow(wave,4.);
        float near=exp(-dot(px-M,px-M)/(D*D*.9))*A;
        float k=clamp(.3+wave*.34+near*.6+G+X,0.,1.2);
        vec2 w=vec2(ns(q*3.2+vec2(T*.22,0.)),ns(q*3.2+vec2(7.,T*.2)))-.5;
        vec2 u=uv+w*(.006+.022*k*k+G*.09+X*.12)/vec2(asp,1.)*1.6; u.y+=X*.18*ns(vec2(q.x*7.,3.));
        float f=field(u,min(k,1.)); float e=1.6/R.y; vec2 h=vec2(D*.045)/R;
        float th=mix(.5,.43,min(k,1.)); float fx=field(u+vec2(e/asp,0.),min(k,1.))-f, fy=field(u+vec2(0.,e),min(k,1.))-f;
        float a=smoothstep(-.75,.75,(f-th)/max(length(vec2(fx,fy))/1.6,.004));
        vec4 l=texture(S,u-vec2(h.x,0.)),r=texture(S,u+vec2(h.x,0.)),t=texture(S,u-vec2(0.,h.y)),b=texture(S,u+vec2(0.,h.y));
        vec2 g=vec2(r.g-l.g,b.g-t.g)*1.5+vec2(r.b-l.b,b.b-t.b)*1.1; vec3 n=normalize(vec3(-g*2.1,.62));
        float in1=f-th, rim=1.-smoothstep(0.,.27,in1), hair=1.-smoothstep(0.,.13,in1), wide=1.-smoothstep(.05,.5,in1);
        vec3 ink=vec3(.045,.022,.1), plum=vec3(.25,.14,.47), vio=vec3(.55,.4,.92), ice=vec3(.84,.79,.98), red=vec3(.62,.12,.27);
        float key=max(dot(n.xy,normalize(vec2(-.55,-.83))),0.), back=max(dot(n.xy,normalize(vec2(.6,.8))),0.);
        float sweep=pow(.5+.5*sin(uv.x*4.2+uv.y*2.6-T*.5+w.x*2.4+n.x*1.2),14.);
        vec3 col=mix(ink,plum,clamp(.62+.4*wide+.3*n.y,0.,1.4))+vio*sweep*.26+vio*near*.24;
        col+=vio*rim*(.4+.6*key)+ice*hair*(.42+.75*key)+red*rim*back*.8+ice*pow(key,4.)*rim*.4;
        col*=1.+.55*smoothstep(110.,48.,D);
        float body=.5+.16*wide+.4*rim+sweep*.1, glow=texture(S,uv).b*.1*(1.-a);
        float al=a*clamp(body,0.,.96); o=vec4(min(col,1.)*al+mix(vio,red,uv.x*.6)*glow*.5,max(al,glow*.3)); }`);
    if (!p.ok) return null;
    h1.append(c); const f = { c, x: -999, y: -999, a: 0, near: false, born: 0 };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    const blur = (src, w, h, rad) => { let a = src, b = new Float32Array(w * h); const r = Math.max(1, Math.round(rad)), n = 2 * r + 1;
      for (let k = 0; k < 3; k++) {
        for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
        const d = k ? a : new Float32Array(w * h);
        for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { d[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
        a = d;
      } return a; };
    let key = '';
    f.cast = () => {
      const F = parseFloat(getComputedStyle(h1).fontSize), spans = $$('span', h1), pad = F * .42, W = Math.ceil(h1.clientWidth + pad * 2), H = Math.ceil(h1.clientHeight + pad * 2);
      if (key === W + ':' + H + ':' + F) return; key = W + ':' + H + ':' + F;
      c.style.cssText = `left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px`;
      const d = Math.min(devicePixelRatio || 1, 2, 2200 / W); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); f.w = W; f.h = H; f.F = F;
      const q = Math.min(2.4, 1300 / W), t = document.createElement('canvas'); t.width = Math.round(W * q); t.height = Math.round(H * q); const g = t.getContext('2d', { willReadFrequently: true }); g.scale(q, q); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
      const box = h1.getBoundingClientRect();
      spans.forEach(s => {
        const m = document.createElement('b'); m.style.cssText = 'display:inline-block;width:0;height:0'; s.append(m); const y = m.getBoundingClientRect().bottom - box.top + pad; m.remove();
        const [first, rest] = [s.dataset.a, s.dataset.b]; let x = pad;
        g.font = window.__f ? window.__f.replace('SZ', F) : `400 ${F}px Unbounded,Onest,sans-serif`; [...(first + rest)].forEach(ch => { g.fillText(ch, x, y); x += g.measureText(ch).width - F * .062; });
      });
      const w = t.width, h = t.height, D = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = D[i * 4 + 3];
      const r = blur(a.slice(), w, h, F * q * .006), m = blur(a.slice(), w, h, F * q * .026), z = blur(a.slice(), w, h, F * q * .085), U = new Float32Array(w * h * 4);
      for (let i = 0; i < a.length; i++) { U[i * 4] = r[i] / 255; U[i * 4 + 1] = m[i] / 255; U[i * 4 + 2] = z[i] / 255; U[i * 4 + 3] = 1; }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, U); gl.uniform2f(p.u('R'), W, H); gl.uniform1f(p.u('D'), F * .8); h1.classList.add('cast');
      if (!f.born) f.born = performance.now(); if (calm) f.draw(f.born + 5000, 0);
    };
    f.draw = (t, exit) => { if (!f.born) return; f.a += ((f.near ? 1 : 0) - f.a) * .07; const s = clamp((t - f.born) / 2200), intro = calm ? 0 : Math.pow(1 - s, 3); gl.uniform1f(p.u('T'), t / 1000 % 3000); gl.uniform2f(p.u('M'), f.x, f.y); gl.uniform1f(p.u('A'), f.a); gl.uniform1f(p.u('G'), intro * .9); gl.uniform1f(p.u('X'), exit); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const hero = h1.closest('.hero'); hero.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); f.x = e.clientX - r.left; f.y = e.clientY - r.top; f.near = true; }, { passive: true }); hero.addEventListener('pointerleave', () => { f.near = false; });
    document.fonts.load('400 60px Unbounded', 'RafiqSultanovРафигСултанов').then(() => document.fonts.ready).then(() => { f.cast(); new ResizeObserver(() => f.cast()).observe(h1); });
    live.observe(c); return f;
  };
  const name = $('.home h1') && metal($('.home h1')), flows = $$('.home .hero, footer').map(silk).filter(Boolean);

  // ---------- scroll ----------
  const time = $('.time'), links = $$('nav li a[href^="#"]'), marks = links.map(a => $(a.getAttribute('href'))), line = $('nav .bar'), timeLine = $('.time .line');
  const words = $('.words'), state = $('.state'), reach = $('.reach'), founder = $('.founder'), sheet = $('.sheet'), deck = $('.cards'), cards = $$('.card'), shots = $$('.shot'), hero = $('.home .hero'), row = $('.home .hero .row'), h1 = $('.home h1'), lamp = $('.lamp'), glow = $('.lamp i');
  if (!calm) {
    body.classList.add('mo');
    if (words) words.innerHTML = words.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
    $$('main h2').forEach(h => { let n = 0; h.innerHTML = h.textContent.split(' ').map(w => `<span class="wd"><span style="--n:${n++}">${w}</span></span>`).join(' '); });
    if (state) state.querySelector('img').insertAdjacentHTML('afterend', '<i class="drape"></i><i class="drape r"></i>');
    if (time) time.insertAdjacentHTML('beforeend', '<i class="comet"></i>');
    if (reach) $('.pin', reach).insertAdjacentHTML('beforeend', '<div class="track"><i></i></div>');
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('hid'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
    $$('main h2,.rows details,.time li,.kit li,.kit .g>div,.side dl div,.pic,.tongue div').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d', (el.matches('.kit li') ? (slim() ? i % 2 : i % 5) * .06 : 0) + 's'); el.classList.add('hid'); seen.observe(el);
    });
  }
  const ws = words ? $$('span', words) : [], ol = reach && $('ol', reach), lis = ol ? $$('li', ol) : [], stagePics = stage && $('.pics', stage), stateImg = state && $('img', state), lampImg = lamp && $('.zoom', lamp);
  // positions are measured once and kept, so scrolling never asks the page to lay itself out
  const drapes = $$('.drape'), comet = $('.comet'), track = $('.track i'), panes = $$('.pic img'), steps = $$('.time li'), foot = $('footer'), call = $('.call'), tail = foot ? $$('footer>h2,footer>p,footer>.go') : [], here = $('.me small');
  let m = {}, H = innerHeight, W = innerWidth;
  const at = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { t: r.top + scrollY, h: r.height }; };
  const measure = () => {
    H = innerHeight; W = innerWidth; m = { state: at(state), words: at(words), stage: at(stage), reach: at(reach), founder: at(founder), sheet: at(sheet && sheet.parentElement), deck: at(deck), time: at(time), marks: marks.map(at), foot: at(foot), panes: panes.map(p => at(p.parentElement)), steps: steps.map(at), max: root.scrollHeight - H };
    if (ol) { m.run = Math.max(0, ol.scrollWidth - W); m.li = lis.map(l => l.offsetLeft + l.offsetWidth / 2); }
    if (deck) { let y = m.deck.t; m.cards = cards.map(c => { const o = { t: y, h: c.offsetHeight }; y += c.offsetHeight + 28; return o; }); }
  };
  let wait = 0; const again = () => { clearTimeout(wait); wait = setTimeout(measure, 120); };
  measure(); new ResizeObserver(again).observe(body); addEventListener('resize', again); addEventListener('load', measure);
  const move = (el, s) => { if (el && el._t !== s) { el._t = s; el.style.transform = s; } }, fade = (el, v) => { v = Math.round(v * 100) / 100; if (el && el._o !== v) { el._o = v; el.style.opacity = v; } };
  const inView = (b, y, more = 0) => b && b.t < y + H + more && b.t + b.h > y - more;
  let act = -2, exit = 0;
  const scene = y => {
    if (hero && y < H * 1.3) { const p = clamp(y / H); exit = clamp((p - .12) * 1.25); move(h1, `translate3d(0,${(-p * H * .08).toFixed(1)}px,0)`); move(row, `translate3d(0,${(p * 70).toFixed(1)}px,0)`); fade(row, clamp(1 - p * 1.8)); }
    if (inView(m.state, y)) { const p = clamp((y + H * .84 - m.words.t) / (m.words.h + H * .28)) * (ws.length + 4); ws.forEach((s, i) => fade(s, .13 + .87 * clamp((p - i) / 4))); { const q = clamp((y + H * .92 - m.state.t) / (H * .78)), z = 1 - q * q * (3 - 2 * q); drapes.forEach(d => move(d, `scaleX(${z.toFixed(4)})`)); } move(stateImg, `translate3d(0,${(((m.state.t + m.state.h / 2 - y) / H - .5) * -9).toFixed(2)}%,0)`); }
    if (inView(m.stage, y)) { const p = clamp((y - m.stage.t) / (m.stage.h - H)); show(Math.min(2, Math.floor(p * 3))); move(stagePics, `scale(${(1.09 - p * .09).toFixed(4)})`); }
    if (inView(m.reach, y)) { const x = -clamp((y - m.reach.t) / (m.reach.h - H)) * m.run; move(ol, `translate3d(${x.toFixed(1)}px,0,0)`); move(track, `scaleX(${clamp((y - m.reach.t) / (m.reach.h - H)).toFixed(4)})`); lis.forEach((l, i) => { const c = (m.li[i] + x) / W - .5; move(l, `perspective(1000px) rotateY(${clamp(-c * 22, -24, 24).toFixed(1)}deg)`); fade(l, clamp(1.3 - Math.abs(c) * 1.05, .3)); }); }
    if (inView(m.founder, y)) { const p = clamp((y + H - m.founder.t) / (H * .85)); move(lamp, `scale(${(.84 + p * .16).toFixed(4)})`); move(lampImg, `scale(${(1.22 - p * .2).toFixed(4)})`); lamp.classList.toggle('full', p > .995); }
    if (inView(m.sheet, y, 200) && sheet) { const p = clamp((y + H - m.sheet.t - 160) / (H * .62)); move(sheet, p >= 1 ? 'none' : `perspective(1300px) rotateX(${((1 - p) * 20).toFixed(1)}deg) scale(${(.92 + p * .08).toFixed(3)})`); }
    if (inView(m.deck, y)) { shots.forEach((s, i) => { const b = m.cards[i]; move(s.firstElementChild, `translate3d(0,${(((b.t + b.h / 2 - y) / H - .5) * -5).toFixed(2)}%,0) scale(1.1)`); }); if (W > 1000 && H >= 680) cards.forEach((c, i) => { const n = m.cards[i + 1]; if (n) move(c, `scale(${(1 - clamp(1 - (n.t - y - 108) / m.cards[i].h) * .06).toFixed(4)})`); }); }
    if (inView(m.time, y)) { const p = clamp((y + H * .66 - m.time.t) / m.time.h); move(timeLine, `scaleY(${p.toFixed(4)})`); move(comet, `translate3d(0,${(p * m.time.h).toFixed(1)}px,0)`); steps.forEach((s, i) => s.classList.toggle('lit', m.steps[i].t + 40 < m.time.t + p * m.time.h)); }
    panes.forEach((p, i) => { const b = m.panes[i]; if (b.h && inView(b, y)) move(p, `translate3d(0,${(((b.t + b.h / 2 - y) / H - .5) * -11).toFixed(2)}%,0) scale(1.24)`); });
    if (inView(m.foot, y)) { const p = clamp((y + H - m.foot.t) / Math.min(H, m.foot.h)), e = 1 - p; move(call, `translate3d(0,${(e * -14).toFixed(2)}%,0) scale(${(1 + e * .3).toFixed(4)})`); tail.forEach((el, i) => { move(el, `translate3d(0,${(e * (90 + i * 46)).toFixed(1)}px,0)`); fade(el, clamp(p * 1.7 - .3 - i * .08)); }); }
  };
  const chrome = y => {
    move(line, `scaleX(${m.max > 0 ? clamp(y / m.max).toFixed(4) : 0})`); nav.classList.toggle('solid', y > 40);
    let c = -1; m.marks.forEach((b, i) => { if (b && b.t < y + H * .4) c = i; }); if (y >= m.max - 4) c = links.length - 1;
    if (c !== act) { act = c; links.forEach((a, i) => a.classList.toggle('on', i === c)); if (here && c >= 0) here.textContent = links[c].textContent; $('.me').classList.toggle('sec', c >= 0); }
  };
  if (calm) { addEventListener('scroll', () => chrome(scrollY), { passive: true }); chrome(scrollY); return; }
  [lamp].forEach(b => b && live.observe(b));
  // the visitor carries the lamp
  const hold = { on: false, x: 0, y: 0 };
  if (founder && glow) { const aim = e => { const r = lamp.getBoundingClientRect(); hold.x = e.clientX - r.left - r.width / 2; hold.y = e.clientY - r.top - r.height / 2; hold.on = true; }; founder.addEventListener('pointermove', aim, { passive: true }); founder.addEventListener('pointerdown', aim, { passive: true }); founder.addEventListener('pointerleave', () => { hold.on = false; }); founder.addEventListener('pointercancel', () => { hold.on = false; }); }
  let soft = scrollY, before = performance.now(), vel = 0, lx = 0, ly = 0;
  scene(soft); chrome(scrollY);
  const frame = t => {
    const dt = Math.min(50, t - before); before = t; const y = scrollY, step = 1 - Math.exp(-dt / 70), gap = y - soft;
    vel += (gap - vel) * .12;
    if (Math.abs(gap) > .2) { soft = Math.abs(gap) > H * 1.5 ? y : soft + gap * step; scene(soft); chrome(y); } else if (gap) { soft = y; scene(soft); chrome(y); }
    flows.forEach(f => { if (f.c.live) f.draw(t, vel * .12); });
    if (name && name.c.live) name.draw(t, exit);
    if (lamp && lamp.live && glow) { const gx = hold.on ? hold.x : Math.sin(t / 2600) * W * .1 + W * .08, gy = hold.on ? hold.y : Math.cos(t / 3300) * H * .07, e = hold.on ? .14 : .045; lx += (gx - lx) * e; ly += (gy - ly) * e; move(glow, `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
