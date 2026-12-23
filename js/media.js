// Sound, waveforms and a real 3D object, all made in the browser
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Without a graphics card the browser draws everything on the processor: keep the sky still and draw waves less often
const lite = (() => { try { return !document.createElement('canvas').getContext('webgl'); } catch (e) { return true; } })();
const beat = lite ? 90 : 45;

const Sound = (() => {
  let ac, bus, timer, onStop, started = 0, length = 0;
  const wake = () => {
    try {
      ac = ac || new AudioContext(); ac.resume();
      if (!bus) {
        bus = ac.createGain(); bus.gain.value = 0.5;
        const delay = ac.createDelay(), back = ac.createGain(), wet = ac.createGain();
        delay.delayTime.value = 0.42; back.gain.value = 0.36; wet.gain.value = 0.3;
        bus.connect(ac.destination); bus.connect(delay); delay.connect(back).connect(delay); delay.connect(wet).connect(ac.destination);
      }
    } catch (e) { ac = null; }
    return ac;
  };
  const note = (f, at, len, vol, type, cut) => {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = o2.type = type; o.frequency.value = f; o2.frequency.value = f * 1.004;
    l.type = 'lowpass'; l.frequency.setValueAtTime(cut * 0.4, at); l.frequency.linearRampToValueAtTime(cut, at + len * 0.4);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.5, len * 0.25)); g.gain.linearRampToValueAtTime(0.0001, at + len);
    o.connect(l); o2.connect(l); l.connect(g).connect(bus);
    o.start(at); o2.start(at); o.stop(at + len + 0.05); o2.stop(at + len + 0.05);
  };
  const stop = () => {
    clearInterval(timer); timer = 0;
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (bus) { const b = bus; b.gain.cancelScheduledValues(ac.currentTime); b.gain.setTargetAtTime(0, ac.currentTime, 0.06); bus = null; }
    const f = onStop; onStop = null; if (f) f();
  };
  // Four chords, a bass line and a soft melody; the prompt decides the tune
  const music = (text, mood, done) => {
    stop(); if (!wake()) { done(); return 0; }
    onStop = done;
    const roots = { Calm: [57, 53, 60, 55], Bright: [60, 67, 57, 65], Dark: [52, 48, 55, 50] }[mood] || [57, 53, 60, 55];
    let seed = 7; for (const c of text) seed = (seed * 33 + c.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const hz = (m) => 440 * 2 ** ((m - 69) / 12), scale = [0, 3, 5, 7, 10, 12, 15], minor = mood !== 'Bright';
    let bar = 0; length = 30; started = ac.currentTime;
    const t0 = ac.currentTime + 0.05;
    const add = () => {
      if (bar >= 10) return;
      const at = t0 + bar * 3, r = roots[bar % 4];
      [0, minor && bar % 4 === 0 ? 3 : 4, 7, 11].forEach((s) => note(hz(r + s), at, 3.3, 0.045, 'sawtooth', 900));
      [0, 1.5].forEach((b) => note(hz(r - 24), at + b, 1.3, 0.22, 'triangle', 420));
      for (let k = 0; k < 8; k++) if (rnd() > 0.42) note(hz(r + 12 + scale[Math.floor(rnd() * 7)]), at + k * 0.375, 0.7, 0.055, 'triangle', 2600);
      bar++;
    };
    add(); add();
    timer = setInterval(() => { if (ac.currentTime - t0 > (bar - 1) * 3 - 1) add(); if (ac.currentTime - t0 > length) stop(); }, 300);
    return length;
  };
  const speak = (text, voice, lang, done) => {
    stop(); if (!window.speechSynthesis) { done(); return false; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = { Urdu: 'ur-PK', Hindi: 'hi-IN', Arabic: 'ar-SA' }[lang] || 'en-US';
    u.pitch = { Warm: 0.95, Bright: 1.3, Deep: 0.55 }[voice] || 1; u.rate = { Warm: 0.9, Bright: 1.05, Deep: 0.85 }[voice] || 1;
    onStop = done; u.onend = u.onerror = () => { if (onStop === done) { onStop = null; done(); } };
    speechSynthesis.speak(u); return true;
  };
  return { music, speak, stop };
})();

// Waveform bars drawn on a canvas. level() returns 0 to 1 while playing.
const drawWave = (cv, seed, prog, live) => {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  if (!r.width) return;
  const w = Math.round(cv.offsetWidth * d), h = Math.round(cv.offsetHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d'), step = 6 * d, n = Math.floor(w / step), t = performance.now() / 260;
  x.clearRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const u = i / n, a = Math.abs(Math.sin(i * 0.53 + seed) * 0.5 + Math.sin(i * 0.17 + seed * 2.1) * 0.36 + Math.sin(i * 1.31 + seed) * 0.22);
    const env = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.02))), 0.5);
    let v = Math.max(0.03, a * env); if (live) v *= 0.72 + 0.4 * Math.abs(Math.sin(t + i * 0.7));
    const H = Math.min(h, v * h);
    x.fillStyle = u <= prog ? '#2456F0' : 'rgba(36,86,240,.24)';
    x.beginPath(); x.roundRect(i * step, (h - H) / 2, 3 * d, H, 1.5 * d); x.fill();
  }
};

// A torus knot, shaded triangle by triangle on a 2D canvas. Drag to turn.
const makeSolid = (cv, finish = 'Copper') => {
  const U = lite ? 210 : 280, V = lite ? 22 : 36, pts = [], nor = [], q = [];
  const c = (t) => { const r = 1 + 0.42 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.52 * Math.sin(3 * t)]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const un = (a) => { const l = Math.hypot(...a) || 1; return a.map((k) => k / l); };
  for (let i = 0; i < U; i++) {
    const t = (i / U) * Math.PI * 2, p = c(t), tan = un(sub(c(t + 0.01), c(t - 0.01))), side = un(cr(tan, un(p))), up = cr(side, tan);
    for (let j = 0; j < V; j++) { const a = (j / V) * Math.PI * 2, n = side.map((s, k) => s * Math.cos(a) + up[k] * Math.sin(a)); nor.push(n); pts.push(p.map((s, k) => s + n[k] * 0.3)); }
  }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) q.push([i * V + j, ((i + 1) % U) * V + j, ((i + 1) % U) * V + ((j + 1) % V), i * V + ((j + 1) % V)]);
  const base = { Copper: [255, 142, 98], Bone: [240, 232, 222], Ink: [84, 110, 130] };
  let ry = 0.5, rx = -0.35, vy = 0.006, held = false, lx = 0, ly = 0, seen = false, raf = 0, look = finish;
  const draw = () => {
    const d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(cv.offsetWidth * d), h = Math.round(cv.offsetHeight * d);
    if (!w) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const x = cv.getContext('2d'), S = Math.min(w, h) * 0.285, B = base[look] || base.Copper;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const tr = (p) => { const X = p[0] * cy + p[2] * sy, Z = -p[0] * sy + p[2] * cy; return [X, p[1] * cx - Z * sx, p[1] * sx + Z * cx]; };
    const P = pts.map((p) => { const a = tr(p), k = 4.6 / (4.6 - a[2]); return [w / 2 + a[0] * S * k, h / 2 - a[1] * S * k, a[2]]; }), N = nor.map(tr);
    x.clearRect(0, 0, w, h);
    const f = [];
    for (const a of q) { const A = P[a[0]], b = P[a[1]], e = P[a[2]]; if ((b[0] - A[0]) * (e[1] - A[1]) - (b[1] - A[1]) * (e[0] - A[0]) < 0) f.push([a, A[2] + e[2]]); }
    f.sort((m, n) => m[1] - n[1]);
    x.lineWidth = 1; x.lineJoin = 'round';
    for (const [a] of f) {
      const m = N[a[0]], n = N[a[2]], nx = (m[0] + n[0]) / 2, ny = (m[1] + n[1]) / 2, nz = (m[2] + n[2]) / 2;
      const key = Math.max(0, nx * -0.5 + ny * 0.62 + nz * 0.6), rim = Math.pow(1 - Math.max(0, nz), 2.4), spec = Math.pow(Math.max(0, nx * -0.28 + ny * 0.42 + nz * 0.86), 26), cool = Math.max(0, nx * 0.8 - ny * 0.2);
      const L = 0.06 + key * 0.72, col = B.map((k, i) => Math.min(255, k * L + spec * 205 + rim * [150, 66, 26][i] * 0.75 + cool * [10, 18, 40][i]) | 0);
      x.fillStyle = x.strokeStyle = `rgb(${col})`;
      x.beginPath(); a.forEach((k, i) => x[i ? 'lineTo' : 'moveTo'](P[k][0], P[k][1])); x.closePath(); x.fill(); x.stroke();
    }
  };
  const loop = () => { raf = 0; if (!seen || !cv.isConnected) return; const p = cv.closest('.panel'); if (p && !p.classList.contains('on')) { setTimeout(kick, 200); return; } if (!held) { ry += vy; vy += (0.006 - vy) * 0.03; } draw(); if (!calm || held) raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) kick(); }).observe(cv);
  cv.addEventListener('pointerdown', (e) => { held = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener('pointermove', (e) => { if (!held) return; vy = (e.clientX - lx) * 0.009; ry += vy; rx = Math.max(-1.3, Math.min(1.3, rx + (e.clientY - ly) * 0.009)); lx = e.clientX; ly = e.clientY; });
  const up = () => { held = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  return { set: (l) => { look = l; draw(); } };
};

// Before and after: one range input drives the edge
const wireCompare = (el) => {
  const i = el.querySelector('input'), set = () => el.style.setProperty('--x', i.value + '%');
  i.addEventListener('input', set); set(); return el;
};
const compareHTML = (a, b, la, lb, label, start = 50) => `<div class="cmp" style="--x:${start}%"><div class="cmp-a">${a}</div><div class="cmp-b">${b}</div><span class="tag l">${la}</span><span class="tag r">${lb}</span><i class="cmp-line">${icon('chevrons-left-right')}</i><input type="range" min="0" max="100" value="${start}" aria-label="${label}"></div>`;

// Videos play only while they are on screen
const eyes = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting && !calm && !v.dataset.hold && !lite && !v.closest('#demo')) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.2 });
const watchVideos = (root) => root.querySelectorAll('video').forEach((v) => { v.muted = true; eyes.observe(v); });
const videoHTML = (s, cls = '') => `<video class="${cls}" src="/vid/${s}.mp4" poster="/img/${s}-v.webp" muted loop playsinline preload="none" aria-label="Sample clip"></video>`;
