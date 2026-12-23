// Account settings, and the page for one result
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { fmt, esc, cr } = UI;

  // ---------- account ----------
  NQ.mail = { done: true, low: true, news: false, bill: true };
  const fy = $('#f-you'), nav = $('#ac-n');
  const drawAcct = () => {
    const u = NQ.user; $('#ac-0').hidden = !!u; $('#ac').hidden = !u; if (!u) return;
    if (!fy.contains(document.activeElement)) { $('#you-name').value = u.name; $('#you-mail').value = u.email; }
    $('#ac-av').textContent = u.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    $$('[data-mail]').forEach((b) => b.setAttribute('aria-checked', !!NQ.mail[b.dataset.mail]));
    const p = PLANS.find((x) => x.id === NQ.plan); $('[data-ac-plan]').textContent = p.n; $('[data-ac-cr]').textContent = `${cr(NQ.credits)} left`;
  };
  UI.wire(fy, 'Saving', (v) => { NQ.user = { ...NQ.user, ...v }; NQ.emit(); drawAcct(); UI.toast('Profile saved.'); }, true);
  UI.wire($('#f-pw'), 'Changing', () => UI.toast('Password changed.'));
  const mark = (id) => $$('button', nav).forEach((b) => (b.dataset.go === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const spy = new IntersectionObserver((es) => { const on = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (on && !spy.hold) mark(on.target.id); }, { rootMargin: '-20% 0px -60% 0px' });
  $$('.ac-m > article').forEach((a) => spy.observe(a));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go], [data-mail], [data-del]'); if (!b) return; const d = b.dataset;
    if (d.go) { mark(d.go); spy.hold = true; clearTimeout(spy.t); spy.t = setTimeout(() => { spy.hold = false; }, 900); document.getElementById(d.go).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
    else if (d.mail) { NQ.mail[d.mail] = !NQ.mail[d.mail]; b.setAttribute('aria-checked', NQ.mail[d.mail]); UI.toast(NQ.mail[d.mail] ? 'You will get this email.' : 'This email is off.'); }
    else UI.ask({ title: 'Delete your account?', yes: 'Delete my account', danger: true, note: 'Preview only. Nothing is stored, so this just logs you out.',
      lines: ['Your profile, your Library and the credits you have left are removed for good.', 'A paid plan stops at once, with no further charge.'],
      run: () => { NQ.user = null; NQ.want = ''; NQ.plan = 'free'; NQ.emit(); location.hash = '#top'; UI.toast('Account deleted in this preview.'); } });
  });

  // ---------- one result ----------
  const box = $('#rt'), none = $('#rt-0'), pager = $('#rt-pg'), CLIP = ['dunes', 'fjord', 'sea', 'court', 'bottle', 'man'];
  const TAKES = { image: 'picture', cutout: 'picture', video: 'video', upscale: 'video', voice: 'recording', music: 'recording' };
  let shown = 0, sounding = false;
  const quiet = () => { if (sounding) Sound.stop(); sounding = false; };
  const stage = (it) => {
    const t = tool(it.tool), o = t.out, s = it.s;
    if (o === 'voice' || o === 'music') return `<div class="rt-s snd${o === 'music' ? ' mu' : ''}"><button class="rt-pl" type="button" data-rt-play aria-label="Play">${icon('play')}</button>${UI.wave(48, it.id * 1.7)}<span>${o === 'music' ? 'Music' : 'Voice'}</span></div>`;
    if (o === 'text') return `<div class="rt-s wr"><p><b>Speaker 1, 0:00</b>Thanks for joining. Shall we start with the launch date?</p><p><b>Speaker 2, 0:06</b>Yes. The first week of the month still works for us.</p><p><b>Speaker 1, 0:12</b>Good. Then the film has to be ready a week before that.</p><p><b>Speaker 2, 0:19</b>We can do that. I will send the first cut on Friday.</p><span>Sample transcript</span></div>`;
    if (o === 'solid') return `<div class="rt-s so"><canvas data-solid aria-label="A 3D knot. Drag to turn it."></canvas><span>${icon('rotate-3d')}Drag to turn</span></div>`;
    if ((o === 'video' || o === 'upscale') && CLIP.includes(s)) return `<div class="rt-s"><video src="vid/${s}.mp4" poster="img/${s}-v.webp" controls loop muted playsinline aria-label="${UI.alt[s] || 'Sample clip'}"></video></div>`;
    const still = o === 'video' || o === 'upscale';
    return `<div class="rt-s${o === 'cutout' ? ' ct' : ''}"><img id="rt-im" src="img/${it.img || s}.webp" alt="${UI.alt[s] || 'Sample result'}">${still ? '<span>Still from the sample clip</span>' : ''}</div>`;
  };
  const set = (it) => (tool(it.tool).out === 'image' && !it.img && SCENES[it.s] ? ['', '-a', '-b', '-c'] : []);
  const draw = () => {
    const id = +location.hash.split('-')[1], list = NQ.items, n = list.findIndex((x) => x.id === id), it = list[n];
    quiet(); box.hidden = !it; none.hidden = !!it; pager.hidden = !it; if (!it) { shown = 0; return; }
    if (shown === id && box.firstChild) return;            // the same result is already on the page
    const moved = shown !== 0; shown = id;
    const t = tool(it.tool), vs = set(it), next = TOOLS.filter((x) => (TAKES[t.out] ? x.needs === TAKES[t.out] : t.out === 'text' && x.id === 'tts') && x.id !== t.id);
    const step = (to, label, ic) => (list[to] ? `<a class="rnd" href="#result-${list[to].id}" aria-label="${label}">${icon(ic)}</a>` : `<span class="rnd" aria-hidden="true">${icon(ic)}</span>`);
    pager.innerHTML = `${step(n - 1, 'Newer result', 'arrow-left')}<span>${n + 1} of ${list.length}</span>${step(n + 1, 'Older result', 'arrow-right')}`;
    box.innerHTML = `<div class="rt-a pv in">${stage(it)}${vs.length ? `<div class="rt-v" role="group" aria-label="Versions in this set">${vs.map((v, i) => `<button type="button" data-rt-v="${i}" aria-pressed="${!i}" aria-label="Version ${i + 1}"><img src="img/${it.s + (v || '-s')}.webp" alt="" loading="lazy"></button>`).join('')}<p>Four versions from one line</p></div>` : ''}</div>
      <div class="rt-b pv in" style="--d:1"><small>${t.n}, ${UI.when(it).toLowerCase()}</small><h1 tabindex="-1">${esc(it.p)}</h1>
        <div class="rt-c"><a class="btn lime arr" href="#app" data-tool="${t.id}" data-line="${esc(it.p)}">Open in the studio<i>${icon('arrow-up-right')}</i></a><button class="btn line" type="button" data-rt="save">${icon('download')}Download</button></div>
        <div class="rt-q"><button type="button" data-rt="line">${icon('copy')}<span>Copy the line</span></button><button type="button" data-rt="link">${icon('link')}<span>Copy the link</span></button>${NQ.shared.has(it.id) ? UI.sharedLink(it.id) : ''}<button type="button" data-rt="fav" aria-pressed="${NQ.fav.has(it.id)}">${icon('star')}<span>${NQ.fav.has(it.id) ? 'In favourites' : 'Add to favourites'}</span></button><button type="button" data-rt="dir">${icon('folder-plus')}<span>Add to a folder</span></button><button type="button" data-rt="rm" class="rd">${icon('trash')}<span>Remove</span></button></div>
        <ul class="f-list"><li><span>Kind</span><span>${UI.TAG[t.out]}</span></li><li><span>Made with</span><span>${t.n}</span></li><li><span>Made</span><span>${UI.when(it)}</span></li><li><span>Cost</span><span>${cr(it.cost)}</span></li></ul>
        ${next.length ? `<h2>Take it further</h2><nav class="rt-n" aria-label="Tools that can use this result">${next.map((x) => `<a href="#app" data-tool="${x.id}">${icon(x.i)}<b>${x.n}</b><span>${cr(x.cost)}</span></a>`).join('')}</nav>` : ''}</div>`;
    const cv = $('[data-solid]', box); if (cv) makeSolid(cv, 'Copper');
    if (moved) { scrollTo({ top: 0, behavior: 'instant' }); $('h1', box).focus({ preventScroll: true }); }
  };
  const say = async (b, text, word) => { const span = $('span', b), was = span.textContent; let ok = true; try { await navigator.clipboard.writeText(text); } catch (err) { ok = false; } span.textContent = ok ? word : 'Copying is blocked here'; setTimeout(() => { if (b.isConnected) span.textContent = was; }, 1800); };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rt-v], [data-rt-play], [data-rt]'); if (!b) return; const it = NQ.items.find((x) => x.id === shown); if (!it) return;
    if (b.dataset.rtV) { $('#rt-im').src = `img/${it.s + ['', '-a', '-b', '-c'][+b.dataset.rtV]}.webp`; $$('[data-rt-v]', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    else if ('rtPlay' in b.dataset) {
      const flip = (on) => { sounding = on; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); b.innerHTML = icon(on ? 'pause' : 'play'); b.parentNode.classList.toggle('on', on); };
      if (sounding) { Sound.stop(); flip(false); return; }
      const done = () => { if (b.isConnected) flip(false); else sounding = false; }; flip(true);
      if (tool(it.tool).out === 'music') Sound.music(it.p, undefined, done); else if (Sound.speak(it.p, undefined, undefined, done) === false) UI.toast('This browser cannot read text aloud.');
    }
    else if (b.dataset.rt === 'line') say(b, it.p, 'Copied');
    else if (b.dataset.rt === 'link') { NQ.shared.add(it.id); say(b, location.href.replace(/#.*$/, '') + '#shared-' + it.id, 'Link copied'); if (!$('.rt-sh', box)) b.insertAdjacentHTML('afterend', UI.sharedLink(it.id)); }
    else if (b.dataset.rt === 'fav') { const on = !NQ.fav.has(it.id); on ? NQ.fav.add(it.id) : NQ.fav.delete(it.id); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'In favourites' : 'Add to favourites'; UI.toast(on ? 'Added to your favourites.' : 'Taken out of your favourites.'); }
    else if (b.dataset.rt === 'dir') UI.pickFolder(it);
    else if (b.dataset.rt === 'save') UI.toast('Downloads are switched off in this preview.');
    else { const i = NQ.items.indexOf(it); NQ.items.splice(i, 1); it.gone = 0; NQ.bin.unshift(it); NQ.emit(); location.hash = '#library'; UI.toast('Moved to the trash.', 'Undo', () => { NQ.bin.splice(NQ.bin.indexOf(it), 1); NQ.items.splice(i, 0, it); NQ.emit(); }); }
  });
  addEventListener('nq:view', (e) => { if (e.detail.k !== 'result') { quiet(); shown = 0; box.innerHTML = ''; } });
  UI.draw.account = drawAcct; UI.draw.result = draw; UI.stage = stage;
}
