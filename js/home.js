// The home page: cuts the picture frames, runs the hero arc and the sliders, opens the app
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;

  // ---------- notched frames: a rounded outline with stepped corners ----------
  const outline = (w, h, cuts, a, b, r) => {
    const has = (c) => cuts.includes(c), p = [];
    if (has('tl')) p.push([0, b], [a, b], [a, 0]); else p.push([0, 0]);
    if (has('tr')) p.push([w - a, 0], [w - a, b], [w, b]); else p.push([w, 0]);
    if (has('br')) p.push([w, h - b], [w - a, h - b], [w - a, h]); else p.push([w, h]);
    if (has('bl')) p.push([a, h], [a, h - b], [0, h - b]); else p.push([0, h]);
    const n = p.length, f = (v) => Math.round(v * 10) / 10; let d = '';
    for (let i = 0; i < n; i++) {
      const P = p[i], A = p[(i + n - 1) % n], B = p[(i + 1) % n];
      const la = Math.hypot(A[0] - P[0], A[1] - P[1]), lb = Math.hypot(B[0] - P[0], B[1] - P[1]), ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2);
      const p1 = [P[0] + (A[0] - P[0]) / la * ra, P[1] + (A[1] - P[1]) / la * ra], p2 = [P[0] + (B[0] - P[0]) / lb * rb, P[1] + (B[1] - P[1]) / lb * rb];
      d += `${i ? 'L' : 'M'}${f(p1[0])} ${f(p1[1])}Q${f(P[0])} ${f(P[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + 'Z';
  };
  const cutOne = (el) => {
    const box = el.classList.contains('fr') ? $('.fr-m', el) : el; if (!box) return; const w = box.offsetWidth, h = box.offsetHeight; if (!w || !h) return;
    const D = el.dataset, av = +D.a || 0.42, a = Math.min(w - 30, av <= 1 ? w * av : av), b = Math.min(h / 2, +D.b || 52), r = +D.r || Math.min(22, b / 2 + 4);
    box.style.clipPath = `path('${outline(w, h, D.cut.split(' '), a, b, r)}')`; el.style.setProperty('--cw', a + 'px'); el.style.setProperty('--ch', b + 'px'); el.classList.add('on');
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => cutOne(e.target)));
  const frames = (root = document) => $$('[data-cut]', root).forEach((el) => { cutOne(el); ro.observe(el); });

  // ---------- lists ----------
  { const ws = document.getElementById('w-solid'); if (ws && typeof makeSolid === 'function') makeSolid(ws, 'Bone'); }
  const top = Math.max(...TOOLS.map((t) => t.cost));
  $('#bars').innerHTML = TOOLS.map((t, i) => `<i class="${t.cost === top ? 'hi' : ''}" style="--i:${i};height:${Math.round(t.cost / top * 100)}%" title="${t.n}: ${t.cost} credit${t.cost > 1 ? 's' : ''}"></i>`).join('');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $('#bars').classList.add('in'); o.disconnect(); } }, { threshold: 0.4 }).observe($('#bars'));

  // ---------- 2 the wavy ribbon: tool names ride the curve ----------
  const wt = $('#wave-t'), one = TOOLS.map((t) => `${t.n}<tspan class="star">   \u2726   </tspan>`).join('');
  wt.innerHTML = one.repeat(4); $('#wave-list').textContent = TOOLS.map((t) => t.n).join(', ');
  const bend = () => { const h = innerWidth < 700 ? 190 : 400, up = innerWidth < 700 ? 84 : 120; let d = `M-220 115 Q${-220 + h / 2} ${115 - up} ${-220 + h} 115`; for (let x = -220 + 2 * h; x < 2400; x += h) d += ` T${x} 115`; $('#wave-p').setAttribute('d', d); };
  bend(); addEventListener('resize', bend);
  let wl = 0, wo = 0, wseen = true; const wlen = () => { try { wl = wt.getSubStringLength(0, wt.textContent.length / 4); } catch (e) { wl = 0; } };
  wlen(); if (document.fonts) document.fonts.ready.then(wlen);
  if (!calm) new IntersectionObserver((e) => { wseen = e[0].isIntersecting; }).observe($('.wave'));

  // ---------- 8 the carousel: loops, drifts, drags, snaps ----------
  const WORK = [['a11', 'Singer at a studio microphone, orange light', 'Text to image'], ['robot', 'Ceramic robot head with an orange glass visor', 'Text to 3D'], ['shades', 'Freckled face in orange sunglasses, sky in the lenses', 'Text to image'], ['astro', 'Astronaut in a field of orange poppies', 'Image to image'], ['surf', 'Surfer inside a turquoise wave at golden hour', 'Text to video'], ['car', 'Red vintage car on an empty desert road', 'Text to video'], ['phones', 'Orange headphones on a cream background', 'Text to image'], ['run', 'Sprinter in blue and orange light', 'Text to image']];
  const reel = $('#reel'), car = $('#car'), N = WORK.length, cs = { pos: 0 }; let CW = 316, hold = false, tw = null, shown = true;
  reel.innerHTML = [0, 1, 2].map((r) => WORK.map(([s, p, t]) => `<figure class="fr" data-cut="tr" data-a="0.42" data-b="44"${r === 1 ? '' : ' aria-hidden="true"'}><div class="fr-m"><img src="img/${s}.webp" alt="${r === 1 ? p : ''}" loading="lazy" draggable="false"></div><figcaption><b>${p}</b>${t}, sample</figcaption></figure>`).join('')).join('');
  $('#dots').innerHTML = WORK.map((w, i) => `<button type="button" aria-label="Sample ${i + 1}: ${w[1]}"></button>`).join('');
  const cards = $$('.fr', reel), dots = $$('#dots button');
  const draw = () => {
    const T = N * CW; cs.pos = ((cs.pos % T) + T) % T; const mid = car.offsetWidth / 2, x0 = mid - CW / 2 + 8 - (cs.pos + T);
    reel.style.transform = `translateX(${x0.toFixed(1)}px)`;
    cards.forEach((c, i) => { const d = Math.min(1, Math.abs(x0 + i * CW + (CW - 16) / 2 - mid) / (CW * 2.2)); c.style.transform = `scale(${(1 - d * 0.16).toFixed(3)})`; c.style.opacity = (1 - d * 0.5).toFixed(2); });
    const a = Math.round(cs.pos / CW) % N; dots.forEach((b, i) => b.classList.toggle('on', i === a));
  };
  const size = () => { CW = cards[0].offsetWidth + 16; draw(); };
  const glide = (to) => { if (tw) tw.kill(); if (!window.gsap || calm) { cs.pos = to; return draw(); } tw = gsap.to(cs, { pos: to, duration: 0.7, ease: 'power3.out', onUpdate: draw }); };
  const step = (k) => glide((Math.round(cs.pos / CW) + k) * CW);
  $('#tw-prev').onclick = () => step(-1); $('#tw-next').onclick = () => step(1);
  dots.forEach((b, i) => { b.onclick = () => { const a = Math.round(cs.pos / CW); let k = i - (((a % N) + N) % N); if (k > N / 2) k -= N; if (k < -N / 2) k += N; step(k); }; });
  car.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let px = 0, p0 = 0, drag = false;
  car.addEventListener('pointerdown', (e) => { drag = true; px = e.clientX; p0 = cs.pos; if (tw) tw.kill(); car.setPointerCapture(e.pointerId); car.classList.add('drag'); });
  car.addEventListener('pointermove', (e) => { if (drag) { cs.pos = p0 - (e.clientX - px); draw(); } });
  const drop = () => { if (!drag) return; drag = false; car.classList.remove('drag'); step(0); };
  car.addEventListener('pointerup', drop); car.addEventListener('pointercancel', drop);
  car.addEventListener('pointerenter', () => { hold = true; }); car.addEventListener('pointerleave', () => { hold = false; }); car.addEventListener('focusin', () => { hold = true; }); car.addEventListener('focusout', () => { hold = false; });
  new IntersectionObserver((e) => { shown = e[0].isIntersecting; }).observe(car); addEventListener('resize', size); size();

  // ---------- 1 hero arc: cards on the inside of a wide curve ----------
  const bars = (n, cls, seed) => `<div class="${cls}">${Array.from({ length: n }, (_, i) => `<i style="--i:${i};height:${Math.round(22 + 70 * Math.abs(Math.sin(i * seed + 1)))}%"></i>`).join('')}</div>`;
  const CARDS = ['<img src="img/p-hood-s.webp" alt="">', `<b>Text to image</b><div class="ac-l">White sneaker on a lime background</div><div class="ac-go">Create<em>4</em></div>`, '<img src="img/p-shoe-s.webp" alt="">',
    `<b>Credits per result</b>${bars(8, 'ac-b', 1.7)}<span class="big-n">1 to 20</span>`, 'K<p>Pictures, video, voice, <span>music and 3D</span></p>', `B<i>${ic('plus')}</i>Start from one line`, '<img src="img/p-orange-s.webp" alt="">',
    `<b>Text to speech</b>${bars(22, 'ac-w', 2.3)}<span>Warm voice, English</span>`, 'L<b>120</b><p>free credits to start</p>'];
  const arc = $('#arc'); arc.innerHTML = [...CARDS, ...CARDS].map((c) => (c[0] === 'K' ? `<div class="ac ui k">${c.slice(1)}</div>` : c[0] === 'B' ? `<div class="ac ui b">${c.slice(1)}</div>` : c[0] === 'L' ? `<div class="ac ui l">${c.slice(1)}</div>` : `<div class="ac${c.startsWith('<img') ? '' : ' ui'}">${c}</div>`)).join('');
  const acs = $$('.ac', arc), STEP = 11.2, FULL = STEP * acs.length; let ph = 0, seen = true, last = 0;
  const place = () => {
    const R = (acs[0].offsetWidth + 18) / (STEP * Math.PI / 180);
    acs.forEach((el, i) => {
      let t = (i * STEP + ph) % FULL; if (t < 0) t += FULL; t -= FULL / 2; const q = t * Math.PI / 180, fade = Math.max(0, Math.min(1, (FULL / 2 - 4 - Math.abs(t)) / 10));
      el.style.transform = `translateX(${(Math.sin(q) * R).toFixed(1)}px) translateZ(${((1 - Math.cos(q)) * R * 0.5).toFixed(1)}px) rotateY(${(-t).toFixed(2)}deg)`; el.style.opacity = fade.toFixed(2);
    });
  };
  place(); addEventListener('resize', place);
  if (!calm) { new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(arc); const tick = (now) => { const dt = Math.min(50, now - last); last = now; if (window.busy) return requestAnimationFrame(tick); if (seen) { ph -= dt * 0.0042; place(); } if (wseen && wl) { wo -= dt * 0.045; if (wo < -wl) wo += wl; wt.setAttribute('startOffset', wo.toFixed(1)); } if (shown && !hold && !drag && !(tw && tw.isActive())) { cs.pos += dt * 0.03; draw(); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }

  // ---------- 5 the big slider ----------
  const SL = [['txt2img', 'Write', 'a line,', 'get', 'a picture', 'p-house', 'credits for four pictures'], ['txt2vid', 'Write', 'a line,', 'get', 'a clip', 'p-ride', 'credits for a short video'], ['tts', 'Type', 'the words,', 'hear', 'a voice', 'p-mic', 'credits for a voice line'], ['music', 'Name', 'a mood,', 'get', 'a track', 'p-vinyl', 'credits for a music track'], ['txt23d', 'Describe', 'a shape,', 'turn', 'it around', 'p-chair', 'credits for a 3D object']];
  let si = 0, stl = null; const pic = $('.st-pic'), setS = (k, dir) => {
    si = (k + SL.length) % SL.length; const [id, a, b, d, e, img, u] = SL[si], t = tool(id);
    const put = () => { $('#st-a').textContent = a; $('#st-b').textContent = b; $('#st-d').textContent = d; $('#st-e').textContent = e; $('#st-i').src = `img/${img}.webp`; $('#st-i').alt = t.n + ' sample'; $('#st-n').textContent = '#0' + (si + 1); $('#st-t').textContent = t.n; $('#st-p').textContent = t.d; $('#st-c').textContent = t.cost; $('#st-u').textContent = u; $('#st-k').textContent = t.n + ', sample'; };
    if (!window.gsap || calm || !dir) return put();
    // one switch at a time: words and picture leave together, the next picture is decoded before it comes in
    if (stl) stl.progress(1); const words = '.huge > span', next = new Image(); next.src = `img/${img}.webp`;
    stl = gsap.timeline({ onComplete: () => { stl = null; } })
      .to(words, { yPercent: -14, opacity: 0, duration: 0.26, stagger: 0.03, ease: 'power2.in' })
      .to(pic, { rotate: -9 + dir * 10, xPercent: -50 + dir * 26, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      .add(() => { stl.pause(); const go = () => { put(); stl && stl.resume(); }; (next.decode ? next.decode() : Promise.resolve()).then(go, go); })
      .fromTo(pic, { rotate: -9 - dir * 10, xPercent: -50 - dir * 26 }, { rotate: -9, xPercent: -50, opacity: 1, duration: 0.55, ease: 'power3.out', immediateRender: false })
      .fromTo(words, { yPercent: 14 }, { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out', immediateRender: false }, '<');
  };
  SL.forEach((x) => { new Image().src = `img/${x[5]}.webp`; });
  if (window.gsap) gsap.set(pic, { xPercent: -50, yPercent: -50, rotate: -9, x: 0, y: 0 });
  $('#st-prev').onclick = () => setS(si - 1, -1); $('#st-next').onclick = () => setS(si + 1, 1);

  // ---------- 6 three cards ----------
  const fan = $$('#fan figure'); let fo = 0; const setF = () => fan.forEach((f, i) => { f.className = 'fr on p' + ((i + fo) % 3); });
  setF(); $('#tr-next').onclick = () => { fo = (fo + 2) % 3; setF(); }; $('#tr-prev').onclick = () => { fo = (fo + 1) % 3; setF(); };

  frames(); window.NQframes = frames;

  // ---------- the header: full width at the top, a pill once you scroll ----------
  const nav = $('#nav'), burger = $('.burger'), menu = (o) => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  const pin = () => nav.classList.toggle('pin', scrollY > 60); pin(); addEventListener('scroll', pin, { passive: true });
  const links = [...document.querySelectorAll('#menu a')], mark = (a) => links.forEach((l) => { l.classList.toggle('on', l === a); l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(links.find((l) => l.getAttribute('href') === (e.target.id ? '#' + e.target.id : '#top'))); }), { rootMargin: '-40% 0px -55% 0px' });
  [document.querySelector('.hero'), ...links.slice(1).map((l) => document.querySelector(l.getAttribute('href')))].forEach((s) => s && spy.observe(s));
  burger.onclick = () => menu(!nav.classList.contains('open')); $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });

  // ---------- the app opens at #app ----------
  const wrap = $('#appwrap'), site = $('#site'); let app, back;
  const openApp = () => {
    if (!wrap.hidden) return;
    back = document.activeElement; wrap.hidden = false; site.inert = true; document.body.classList.add('locked');
    if (!app) { app = new Studio($('#app-root')); app.pay(); $('[data-exit]', wrap).addEventListener('click', () => { history.replaceState(null, '', location.pathname + location.search + (window.NQview ? '#' + window.NQview : '')); shut(); }); }
    if (window.gsap && !calm) gsap.fromTo(wrap, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
    app.$('line').focus({ preventScroll: true });
  };
  const shut = () => { if (wrap.hidden) return; Sound.stop(); wrap.hidden = true; site.inert = false; document.body.classList.remove('locked'); if (back && back.focus) back.focus({ preventScroll: true }); };
  // the studio needs a login: remember what was asked for, and carry on with it after logging in
  const route = () => {
    if (location.hash !== '#app') return shut();
    if (NQ.user) return openApp();
    NQ.next = {}; history.replaceState(null, '', '#login'); shut();
  };
  const go = (toolId, line) => { if (!NQ.user) { NQ.next = { tool: toolId, line }; location.hash = '#login'; return; } history.pushState(null, '', '#app'); openApp(); if (toolId) { app.src = null; app.pick(toolId); } if (line) { app.$('line').value = line; app.grow(); } };
  NQ.studio = go;
  addEventListener('hashchange', route); addEventListener('popstate', route);
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#app"]'); if (a) { e.preventDefault(); go(a.dataset.tool, a.dataset.line); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); if (e.key === 'Escape' && !wrap.hidden) { history.replaceState(null, '', location.pathname + location.search + (window.NQview ? '#' + window.NQview : '')); shut(); } });
  $('#ask').addEventListener('submit', (e) => { e.preventDefault(); go('txt2img', $('#ask-i').value.trim() || $('#ask-i').placeholder); });

  // ---------- the small live studio ----------
  const demo = new Studio($('#demo'), { demo: true }); demo.pay(); demo.open(demo.items[0]);
  new IntersectionObserver((e) => { demo.seen = e[0].isIntersecting && wrap.hidden; $('#demo').classList.toggle('away', !e[0].isIntersecting); }).observe($('#demo'));
  route();

  // ---------- one entrance per block, on scroll ----------
  if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-t > *', { y: 26, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' }); gsap.from(arc, { y: 60, opacity: 0, duration: 1.1, delay: 0.25, ease: 'power3.out' });
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: (els) => gsap.from(els, { y: 34, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }) });
    gsap.from('.huge > span', { xPercent: (i) => (i ? 8 : -8), opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#stage', start: 'top 70%' } });
    gsap.to('.sd.l1, .sd.l2', { xPercent: -8, scrollTrigger: { trigger: '.live-s', scrub: 1 } }); gsap.to('.sd.r1, .sd.r2', { xPercent: 8, scrollTrigger: { trigger: '.live-s', scrub: 1 } });
  }
}
