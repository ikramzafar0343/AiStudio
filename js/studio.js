// The app itself. The same code runs the live app and the self-playing one in the hero.
class Studio {
  constructor(root, { demo = false } = {}) {
    this.root = root; this.demo = demo; if (demo) this.credits = 120; else { Object.defineProperty(this, 'credits', { get: () => NQ.credits, set: (v) => { NQ.credits = v; } }); addEventListener('nq', () => this.root.isConnected && this.$('cr') && this.pay()); } this.items = []; this.job = 0; this.opts = {}; this.tab = 'create';
    const groups = ['Image', 'Video', 'Voice', 'Music', '3D'];
    root.innerHTML = `
      <aside class="st-side"><div class="st-brand"><svg class="logo-m" aria-hidden="true"><use href="#logo"></use></svg><b>Ai Omni Suite</b></div>
        <nav aria-label="Tools">${groups.map((g) => `<div class="st-g"><span>${g}</span>${TOOLS.filter((t) => t.g === g).map((t) => `<button type="button" data-tool="${t.id}">${icon(t.i)}<span>${t.n}</span><em aria-hidden="true">${t.cost}</em></button>`).join('')}</div>`).join('')}</nav>
        <div class="st-cr"><div><span>Credits left</span><b data-cr>120</b></div><i><u data-crbar></u></i><button type="button" class="st-more" data-more>Get more credits</button></div></aside>
      <section class="st-main"><header class="st-top"><div><b data-name></b><span data-desc></span></div>
          <div class="st-tabs" role="tablist"><button type="button" role="tab" data-tab="create" aria-selected="true">Create</button><button type="button" role="tab" data-tab="library" aria-selected="false">Library</button></div>
          ${demo ? '' : `<button type="button" class="st-exit" data-exit>${icon('x')}<span>Close the app</span></button>`}</header>
        <div class="st-view" data-view aria-live="polite"></div>
        <form class="st-ask" data-ask><div class="st-field"><div class="st-src" data-src></div><label class="vh" data-lab></label><textarea rows="1" data-line maxlength="240"></textarea></div>
          <div class="st-bar"><div class="st-opts" data-opts></div><button class="btn go" data-go type="submit"><span>Create</span><em data-cost></em></button></div>
          <label class="st-ok" data-okwrap hidden><input type="checkbox" data-ok> This is my voice, or I have the owner's permission.</label><p class="st-msg" data-msg role="status"></p></form></section>
      <aside class="st-hist"><div class="st-steps" data-steps></div><div class="st-rec"><b>Recent</b><div data-hist></div></div></aside>`;
    this.$ = (k) => root.querySelector(`[data-${k}]`);
    if (demo) { root.inert = true; root.setAttribute('aria-hidden', 'true'); }
    this.items = !demo ? NQ.items.map((x) => ({ ...x })) : [['sea', 'txt2vid'], ['bottle', 'txt2img'], ['court', 'img2vid'], ['fjord', 'txt2img']].map(([s, t]) => ({ s, tool: t, p: GALLERY.find((g) => g.s === s).p, sample: true }));
    this.bind(); this.pick('txt2img'); this.history();
  }

  bind() {
    const r = this.root;
    r.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tool) { this.src = null; this.pick(b.dataset.tool); }
      else if (b.dataset.tab) this.show(b.dataset.tab);
      else if (b.dataset.item) { this.show('create'); this.open(this.items[+b.dataset.item]); }
      else if (b.dataset.next) this.chain(b.dataset.next);
      else if (b.dataset.shot) this.shot(+b.dataset.shot);
      else if (b.dataset.play !== undefined) this.play();
      else if (b.dataset.try !== undefined) { this.$('line').value = this.t.ex; this.grow(); this.$('line').focus(); }
      else if (b.dataset.clear !== undefined) { this.src = null; this.source(); }
      else if (b.dataset.more !== undefined) Nav.to('/billing');
    });
    r.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.opt) { this.opts[el.dataset.opt] = el.value; if (el.dataset.opt === 'Finish' && this.solid) this.solid.set(el.value); }
      if (el.type === 'file' && el.files[0]) { const f = el.files[0]; this.src = { name: f.name, url: f.type.startsWith('image') ? URL.createObjectURL(f) : '', own: true }; this.source(); this.msg(''); }
      if (el.dataset.ok !== undefined && el.checked) this.msg('');
    });
    this.$('line').addEventListener('input', () => { this.grow(); this.msg(''); });
    this.$('line').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.create(); } });
    this.$('ask').addEventListener('submit', (e) => { e.preventDefault(); this.create(); });
  }

  msg(t) { this.$('msg').textContent = t; }
  grow() { const l = this.$('line'); l.style.height = 'auto'; l.style.height = Math.min(120, l.scrollHeight) + 'px'; }

  pick(id, keep) {
    const t = this.t = tool(id); this.job++; Sound.stop();
    this.root.querySelectorAll('[data-tool]').forEach((b) => { const on = b.dataset.tool === id; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); if (on && !this.demo && b.offsetParent && innerWidth < 900) b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    this.$('name').textContent = t.n; this.$('desc').textContent = t.d; this.$('cost').textContent = t.cost;
    this.$('cost').setAttribute('aria-label', `${t.cost} credits`);
    this.$('lab').textContent = t.say; const l = this.$('line'); l.id = l.id || (this.demo ? 'demo-line' : 'app-line'); this.$('lab').htmlFor = l.id; l.placeholder = t.say; if (!keep) l.value = '';
    this.$('okwrap').hidden = id !== 'clone'; this.msg('');
    this.opts = {}; this.$('opts').innerHTML = CHOICES[t.g].filter(([k]) => !(t.out === 'text' && k === 'Voice') && !(t.out === 'cutout')).map(([k, v]) => { this.opts[k] = v[0]; return `<label class="st-sel"><span class="vh">${k}</span><select data-opt="${k}">${v.map((o) => `<option>${o}</option>`).join('')}</select>${icon('chevron-down')}</label>`; }).join('');
    this.source(); this.show('create'); this.grow();
    if (!this.demo || !keep) this.empty();
  }

  source() {
    const t = this.t, s = this.src;
    this.$('src').innerHTML = !t.needs ? '' : s
      ? `<span class="st-file">${s.url ? `<img src="${s.url}" alt="">` : icon('file-check')}<span>${s.name.replace(/[<&]/g, '')}</span><button type="button" data-clear aria-label="Remove ${t.needs}">${icon('x')}</button></span>`
      : `<label class="st-add">${icon('plus')} Add a ${t.needs}<input type="file" accept="${{ picture: 'image/*', video: 'video/*', recording: 'audio/*' }[t.needs]}"></label>`;
  }

  empty() {
    const t = this.t;
    this.$('steps').innerHTML = '';
    this.$('view').innerHTML = `<div class="st-empty"><h3>${t.n}</h3><p>${t.d}</p><button type="button" class="chip" data-try>Try "${t.ex}"</button></div>`;
  }

  async create() {
    const t = this.t, line = this.$('line'), p = line.value.trim();
    if (this.busy) return;
    if (!p) { this.msg('Write a line first, or tap the example above.'); line.focus(); return; }
    if (t.id === 'clone' && !this.$('ok').checked) { this.msg('Tick the box first. A voice is only cloned with its owner\'s permission.'); this.$('ok').focus(); return; }
    if (this.credits < t.cost) { if (UI.pop) UI.pop('credits', { need: t.cost, have: this.credits }); this.msg(`This needs ${t.cost} credits and you have ${this.credits}. Pick a plan to keep going.`); return; }
    const job = ++this.job; this.busy = true; this.msg(''); Sound.stop(); this.show('create');
    const go = this.$('go'); go.disabled = true;
    const scene = t.out === 'cutout' ? 'man' : this.src && this.src.scene ? this.src.scene : sceneFor(p, t.out === 'image' ? 'dunes' : 'sea');
    this.$('view').innerHTML = `<div class="st-wait"><div class="st-grain" style="background-image:url(/img/${scene}-s.webp)"></div><div class="st-load"><b data-pct>0%</b><span data-step>Reading your line</span><i><u data-fill></u></i></div></div>`;
    const steps = { image: ['Reading your line', 'Setting the light', 'Painting four versions'], video: ['Reading your line', 'Placing the camera', 'Drawing the frames'], voice: ['Reading your line', 'Finding the tone', 'Recording'], music: ['Picking the key', 'Writing the chords', 'Mixing'], solid: ['Finding the shape', 'Building the surface', 'Adding the finish'] }[t.out] || ['Looking closely', 'Finding the edges', 'Cleaning up'];
    const total = calm ? 200 : this.demo ? 1500 : 1900, t0 = performance.now();
    await new Promise((res) => {
      const tick = () => {
        const k = Math.min(1, (performance.now() - t0) / total), v = this.$('view');
        if (this.job !== job) { res(); return; }
        const e = 1 - (1 - k) ** 1.6;
        v.querySelector('[data-pct]').textContent = Math.round(e * 100) + '%'; v.querySelector('[data-fill]').style.transform = `scaleX(${e})`;
        v.querySelector('[data-step]').textContent = steps[Math.min(2, Math.floor(e * 3))]; v.querySelector('.st-grain').style.setProperty('--k', e);
        if (k < 1) setTimeout(tick, 40); else res();
      };
      tick();
    });
    this.busy = false; go.disabled = false;
    if (this.job !== job) return;
    this.credits -= t.cost; this.pay();
    const it = { s: scene, tool: t.id, p, opts: { ...this.opts }, own: this.src && this.src.own ? this.src.url : '' };
    this.items.unshift(it); if (!this.demo) NQ.add({ tool: t.id, s: scene, p, cost: t.cost }); this.history(); this.open(it);
  }

  pay() { this.$('cr').textContent = this.credits; this.$('crbar').style.transform = `scaleX(${Math.min(1, this.credits / (this.demo ? 120 : Math.max(NQ.cap, this.credits, 1)))})`; }

  open(it) {
    if (!it) return;
    if (this.t.id !== it.tool) this.pick(it.tool, true);
    if (!this.demo) { this.$('line').value = it.p; this.grow(); }
    this.it = it; const t = tool(it.tool), s = it.s, v = this.$('view'), at = `object-position:${SCENES[s] ? SCENES[s].at : '50% 50%'}`;
    const next = { image: [['img2vid', 'Make it move'], ['cutout', 'Remove background'], ['img23d', 'Make it 3D']], video: [['tts', 'Add a voice'], ['music', 'Add music'], ['upscale', 'Upscale']], voice: [['music', 'Put music under it'], ['stt', 'Write it out']], music: [['txt2vid', 'Make a video for it']], cutout: [['img2vid', 'Make it move'], ['img23d', 'Make it 3D']], upscale: [['tts', 'Add a voice'], ['music', 'Add music']], text: [['tts', 'Read it aloud']], solid: [['img2vid', 'Make it move']] }[t.out];
    let body = '';
    if (t.out === 'image') body = `<div class="r-img"><img class="r-big" src="/img/${s}.webp" style="${at}" alt="Sample picture"><div class="r-thumbs">${['', '-a', '-b', '-c'].map((k, i) => `<button type="button" data-shot="${i + 1}" class="${i ? '' : 'on'}" aria-label="Version ${i + 1}"><img src="/img/${s}${k || '-s'}.webp" alt=""></button>`).join('')}</div></div>`;
    if (t.out === 'video') body = `<div class="r-vid"><img class="r-own${calm ? ' stop' : ''}" src="${it.own || `/img/${s}.webp`}" style="${at}" alt="${it.own ? 'Your picture' : 'Sample picture'}, moving slowly"><div class="r-ctl"><button type="button" data-play aria-label="${calm ? 'Play' : 'Pause'}">${icon(calm ? 'play' : 'pause')}</button><i><u data-seek></u></i><span data-time>0:00</span></div></div>`;
    if (t.out === 'cutout') body = compareHTML('<img src="/img/man.webp" alt="Portrait on a yellow wall">', '<span class="chk"></span><img src="/img/man-cut.webp" alt="The same portrait, cut out">', 'Original', 'Cut out', 'Compare the original with the cut out');
    if (t.out === 'upscale') body = compareHTML('<img src="/img/peak-low.webp" alt="Soft low resolution frame of a snowy peak">', '<img src="/img/peak.webp" alt="The same frame, sharp">', '240p', '4K', 'Compare before and after');
    if (t.out === 'voice' || t.out === 'music') body = `<div class="r-snd ${t.out}">${t.out === 'music' ? '<img src="/img/cover.webp" alt="">' : ''}<div class="r-snd-in"><p>${t.out === 'voice' ? '"' + it.p.replace(/[<&]/g, '') + '"' : it.p.replace(/[<&]/g, '')}</p><canvas data-wave></canvas><div class="r-ctl"><button type="button" data-play aria-label="Play">${icon('play')}</button><span>${t.out === 'voice' ? 'Play it. Your browser reads this one.' : 'Play it. Written live in your browser.'}</span></div></div></div>`;
    if (t.out === 'text') body = `<div class="r-txt">${[['Host', '0:00', 'Welcome back to the show.'], ['Host', '0:03', 'Tonight we follow the river all the way down to the sea.'], ['Guest', '0:09', 'I grew up on that river. I still know it by the sound.'], ['Host', '0:14', 'So let us start there. What does it sound like?'], ['Guest', '0:18', 'In winter, like paper. In summer, like a crowd.']].map(([a, b, c]) => `<p><b>${a}</b><time>${b}</time><span>${c}</span></p>`).join('')}</div>`;
    if (t.out === 'solid') body = `<div class="r-3d"><canvas data-solid aria-label="A 3D knot. Drag to turn it."></canvas><span class="tag l">${icon('rotate-3d')} Drag to turn</span></div>`;
    v.innerHTML = `<div class="st-res">${body}<div class="st-act"><span class="st-note">Sample result</span><div>${next.map(([id, l]) => `<button type="button" class="chip" data-next="${id}">${icon(tool(id).i)}${l}</button>`).join('')}</div></div></div>`;
    const wv = (n) => `<span class="st-wv">${Array.from({ length: n }, (_, i) => `<u style="height:${Math.round(18 + 82 * Math.abs(Math.sin(i * 2.3 + 1)))}%"></u>`).join('')}</span>`;
    this.$('steps').innerHTML = next.map(([id, l], i) => `<button type="button" class="st-step" data-next="${id}"><b>${l}</b><span>${tool(id).cost} credit${tool(id).cost > 1 ? 's' : ''}</span>${!i && ['voice', 'music'].includes(tool(id).out) ? wv(30) : ''}<i>${icon(i ? 'arrow-up-right' : 'plus')}</i></button>`).join('');
    v.querySelectorAll('.cmp').forEach(wireCompare); watchVideos(v); this.solid = null; clearInterval(this.clock);
    const cv = v.querySelector('[data-solid]'); if (cv) { this.solid = makeSolid(cv, (it.opts && it.opts.Finish) || 'Copper'); if (!it.pic) setTimeout(() => { if (cv.isConnected && cv.width > 300) { it.pic = cv.toDataURL('image/webp', 0.7); this.history(); } }, 400); }
    const w = v.querySelector('[data-wave]'); if (w) { this.seed = it.p.length * 0.7; drawWave(w, this.seed, 0); }
    const own = v.querySelector('.r-own'); // the sample clip is a slowly moving picture, so its player counts five seconds itself
    if (own) { let at0 = 0; this.clock = setInterval(() => { if (!own.isConnected) { clearInterval(this.clock); return; } if (own.classList.contains('stop') || this.root.classList.contains('away')) return; at0 = (at0 + 0.25) % 5; v.querySelector('[data-seek]').style.transform = `scaleX(${at0 / 5})`; v.querySelector('[data-time]').textContent = `0:0${Math.floor(at0)}`; }, 250); }
    const vid = v.querySelector('video');
    if (vid) vid.addEventListener('timeupdate', () => { const sk = v.querySelector('[data-seek]'); if (!sk || !vid.duration) return; sk.style.transform = `scaleX(${vid.currentTime / vid.duration})`; v.querySelector('[data-time]').textContent = `0:0${Math.floor(vid.currentTime)}`; });
    if (window.gsap && !calm) gsap.from(v.firstChild, { opacity: 0, scale: 0.97, duration: 0.5, ease: 'power3.out', clearProps: 'all' });
  }

  shot(n) {
    const k = ['', '-a', '-b', '-c'][n - 1], big = this.root.querySelector('.r-big');
    big.src = `/img/${this.it.s}${k}.webp`; if (window.gsap && !calm) gsap.fromTo(big, { opacity: 0.3, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' });
    this.root.querySelectorAll('[data-shot]').forEach((b) => b.classList.toggle('on', +b.dataset.shot === n));
  }

  play() {
    const v = this.$('view'), b = v.querySelector('[data-play]'), vid = v.querySelector('video'), own = v.querySelector('.r-own'), face = (on) => { b.innerHTML = icon(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? 'Pause' : 'Play'); };
    if (vid) { if (vid.paused) { delete vid.dataset.hold; vid.play(); face(true); } else { vid.dataset.hold = 1; vid.pause(); face(false); } return; }
    if (own) { own.classList.toggle('stop'); face(!own.classList.contains('stop')); return; }
    if (this.sounding) { Sound.stop(); return; }
    const w = v.querySelector('[data-wave]'), it = this.it, t = tool(it.tool), t0 = performance.now();
    const len = t.out === 'music' ? 30 : Math.max(2, it.p.length * 0.075), done = () => { this.sounding = false; clearInterval(this.clock); if (b.isConnected) { face(false); drawWave(w, this.seed, 0); } };
    const o = it.opts || {}; this.sounding = true; face(true);
    if (t.out === 'music') Sound.music(it.p, o.Mood, done); else Sound.speak(it.p, o.Voice, o.Language, done);
    this.clock = setInterval(() => { if (!w.isConnected) { clearInterval(this.clock); Sound.stop(); return; } drawWave(w, this.seed, Math.min(1, (performance.now() - t0) / 1000 / len), true); }, beat);
  }

  chain(id) {
    const it = this.it, t = tool(id), from = tool(it.tool);
    this.src = t.needs ? { name: from.out === 'image' || from.out === 'cutout' ? 'Your picture' : from.out === 'video' || from.out === 'upscale' ? 'Your video' : 'Your ' + ({ voice: 'recording', music: 'track', solid: 'model', text: 'text' })[from.out], url: `/img/${it.s}-s.webp`, scene: it.s } : null;
    this.pick(id); this.$('line').value = t.ex; this.grow();
    if (!this.demo) this.$('line').focus();
  }

  show(tab) {
    this.tab = tab; Sound.stop();
    this.root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    this.root.classList.toggle('in-lib', tab === 'library');
    if (tab === 'library') { this.$('name').textContent = 'Library'; this.$('desc').textContent = 'Everything you make lands here.'; this.$('view').innerHTML = `<div class="st-lib">${this.items.map((i, n) => this.card(i, n)).join('')}</div>`; }
    else if (this.$('name').textContent === 'Library') { this.$('name').textContent = this.t.n; this.$('desc').textContent = this.t.d; if (this.it && this.it.tool === this.t.id) this.open(this.it); else this.empty(); }
  }
  card(i, n) { const t = tool(i.tool), pic = { voice: '', text: '', music: 'cover-s', cutout: 'man-s', upscale: 'peak-s', video: i.s + (['dunes', 'fjord', 'sea', 'court', 'bottle'].includes(i.s) ? '-v' : '-s'), solid: '' }[t.out] ?? i.s + '-s'; return `<button type="button" data-item="${n}">${pic || i.pic ? `<img src="${i.pic || `/img/${pic}.webp`}" alt="">` : `<span class="st-ph">${icon(t.i)}</span>`}<b>${t.n}</b><span>${i.p.replace(/[<&]/g, '')}</span></button>`; }
  history() { this.$('hist').innerHTML = this.items.slice(0, 7).map((i, n) => this.card(i, n)).join(''); }

  // The hero plays itself: type, wait, show, move on to the next tool
  async auto() {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), here = () => this.seen !== false && !document.hidden && !document.getElementById('site').inert;
    const reel = [['txt2vid', 'Dancer turning in blue and red light', 'sea'], ['txt2img', 'Perfume bottle in blue and orange light', 'bottle'], ['upscale', 'Keep the grain, sharpen the face', 'fjord'], ['music', 'Slow warm synth, late night drive', 'sea'], ['txt23d', 'A smooth knot in brushed copper', 'dunes']];
    for (let n = 0; ; n++) {
      const [id, p, s] = reel[n % reel.length], line = this.$('line');
      while (!here()) await wait(500);
      this.pick(id); line.value = '';
      if (tool(id).needs) { this.src = { name: 'portrait-240p.mp4', url: `/img/${s}-s.webp`, scene: s }; this.source(); } else this.src = null;
      for (let i = 1; i <= p.length; i++) { line.value = p.slice(0, i); await wait(26 + (i % 5) * 8); }
      this.grow(); await wait(350); this.$('go').classList.add('press'); await wait(180); this.$('go').classList.remove('press');
      this.credits = 120; await this.create(); await wait(400);
      const c = this.root.querySelector('.cmp'); if (c && window.gsap) gsap.fromTo(c, { '--x': '85%' }, { '--x': '18%', duration: 2.6, ease: 'power1.inOut' });
      const shots = this.root.querySelectorAll('[data-shot]'); if (shots.length) { await wait(1300); this.shot(2); await wait(1100); this.shot(4); }
      const w = this.root.querySelector('[data-wave]'); if (w) { const t0 = performance.now(); while (performance.now() - t0 < 3600) { drawWave(w, this.seed, (performance.now() - t0) / 9000, true); await wait(50); } }
      await wait(shots.length ? 1500 : 3200); this.items = this.items.slice(0, 6);
    }
  }
}
