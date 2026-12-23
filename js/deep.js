// One guide, one use case, the compare page and the page for bigger teams
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI, slug = () => Nav.key.split('-').slice(1).join('-'), title = (t) => { document.title = `${t} | Ai Omni Suite`; };
  const go = (id, line, label, cls = 'lime') => `<a class="btn ${cls} arr" href="/studio" data-tool="${id}" data-line="${esc(line)}">${label}<i>${icon('arrow-up-right')}</i></a>`;

  // ---------- one guide ----------
  const MORE = {
    lines: { why: 'A model fills every gap you leave with the most average answer it knows. The more of the picture you name, the less it has to guess.', full: 'A cold aluminium can with water drops, floating in front of a cobalt blue wall, hard sunlight from the left, seen from slightly below', check: ['The subject is the first thing in the line', 'There is a place, or a plain backdrop', 'The light has a direction or a time of day', 'The last words say how close the camera is'], slip: ['Lists of style words such as "beautiful, stunning, 8K" add nothing the model can act on.', 'Two subjects of equal weight often merge. Pick one and put the other in the background.'] },
    motion: { why: 'Five seconds is one moment. A clip that tries to tell a whole story ends up moving in every direction at once.', full: 'Slow push in toward a dancer turning her head, hair moving in the wind, the background stays still, slow motion', check: ['One camera movement, named', 'One thing the subject does', 'Something that stays still', 'A speed: slow, steady or fast'], slip: ['Asking for cuts or scene changes. Make two clips and join them instead.', 'Leaving the camera out. The model then picks a move for you, usually a drift.'] },
    edits: { why: 'Image to image starts from your picture, so the line is about the difference. Say what must survive before you say what should change.', full: 'Keep the house and the angle, turn the sky deep orange, warm light on the walls', check: ['The line starts with what to keep', 'Only one thing changes', 'A style change names a material', 'Angle and framing are said to stay'], slip: ['Describing the whole picture again. The model treats it as a new request and drifts away from your photo.', 'Changing light and subject together. Do the light first, then use that result for the next change.'] },
    voice: { why: 'A voice reads exactly what is on the page. Punctuation is the only direction it gets, so write for the ear.', full: 'Welcome back. Tonight, we follow the river to the sea. Ready? Let us begin.', check: ['Sentences are short enough to say in one breath', 'Numbers and dates are written as words', 'Every pause has a full stop or a comma', 'Hard names are spelled the way they sound'], slip: ['Abbreviations such as "approx." or "no." are read letter by letter or skipped.', 'Brackets and slashes. Rewrite them as a sentence the voice can say.'] },
  };
  const drawGuide = () => {
    const all = UI.GUIDES, g = all.find((x) => x.k === slug()); if (!g) { Nav.swap('/guides'); return; }
    const m = MORE[g.k], t = tool(g.tool), i = all.indexOf(g), next = all[(i + 1) % all.length]; title(g.n);
    $('#gp-s').innerHTML = `<a class="ck-bk" href="/guides">${icon('arrow-left')}<span>All guides</span></a><nav aria-label="In this guide"><b>In this guide</b>${g.tips.map(([h], n) => `<button type="button" data-gp="${n}">${h}</button>`).join('')}<button type="button" data-gp="full">Put together</button><button type="button" data-gp="check">Before you press Create</button></nav>${go(g.tool, m.full, 'Try it in ' + t.n, 'dark')}`;
    $('#gp-a').innerHTML = `<header><p class="gp-k pv in">A guide for <a class="tx" href="${Nav.url(`tool-${t.id}`)}">${t.n}</a></p><h1 class="pv in" tabindex="-1">${g.n}</h1><p class="gp-w pv in" style="--d:1">${m.why}</p></header>
      <ol class="gp-t">${g.tips.map(([h, bad, good], n) => `<li class="pv in" id="gp-${n}" style="--d:${Math.min(n, 3)}"><h2 tabindex="-1">${h}</h2><div class="gp-2"><p class="no"><small>Vague</small><span>${bad}</span></p><p class="ok"><small>Better</small><span>${good}</span><a class="rnd" href="/studio" data-tool="${g.tool}" data-line="${esc(good)}" aria-label="Try this line in the studio">${icon('arrow-up-right')}</a></p></div></li>`).join('')}</ol>
      <section class="gp-f" id="gp-full"><h2 tabindex="-1">Put together</h2><blockquote>${m.full}</blockquote><div>${go(g.tool, m.full, 'Open this line in the studio')}<button class="btn glass" type="button" data-gp-copy>${icon('copy')}<span>Copy the line</span></button></div></section>
      <section class="gp-c" id="gp-check"><div><h2 tabindex="-1">Before you press Create</h2><ul>${m.check.map((c) => `<li>${icon('check')}${c}</li>`).join('')}</ul></div><div><h2>What usually goes wrong</h2>${m.slip.map((s) => `<p>${s}</p>`).join('')}</div></section>
      <a class="gp-n" href="${Nav.url(`guide-${next.k}`)}"><small>Next guide</small><b>${next.n}</b><span>${next.d}</span>${icon('arrow-right')}</a>
      <p class="fine">Example lines. Results in this preview are samples.</p>`;
    $('#gp-a').dataset.line = m.full;
  };
  $('#pg-guide').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gp], [data-gp-copy]'); if (!b) return;
    if ('gpCopy' in b.dataset) return UI.copy($('#gp-a').dataset.line, 'Line copied.');
    const s = $('#gp-' + b.dataset.gp); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('h2', s).focus({ preventScroll: true });
  });

  // ---------- one use case ----------
  const CASE = {
    ads: { img: 'watch', alt: 'A steel wristwatch on a sandstone block against an orange backdrop', have: 'One clear photo of the product', end: 'A five-second ad with a voice and a track', tips: ['Shoot the product on a plain surface. A clean edge is easier to keep in a new scene.', 'Make four pictures and pick one before you spend credits on video.', 'Keep the offer to one sentence so the voice fits inside five seconds.'] },
    video: { img: 'camera', alt: 'A cinema camera on a tripod on a rooftop at dusk', have: 'Your own footage, and one line for the shot you are missing', end: 'An opening shot, a matched look and captions', tips: ['Describe the opening shot with the same light as your footage, so the cut is not noticed.', 'Restyle a short test clip first. Then run the full video once you like the look.', 'Upscale last. Every earlier step is cheaper on the smaller file.'] },
    store: { img: 'knit', alt: 'Three folded knit sweaters stacked on a pink plinth', have: 'One photo of the product, on any background', end: 'A cut-out, a set of studio pictures and a 3D model', tips: ['Cut the product out first. Every later step starts from that clean picture.', 'Use the same scene line for the whole range so the shop looks like one shoot.', 'A 3D model works best from a picture taken slightly from above, with the whole product in view.'] },
    sound: { img: '', alt: '', have: 'A script, and a short recording of your voice', end: 'A read episode with an intro track and show notes', tips: ['Record your voice in a quiet room. Thirty clean seconds are worth more than five noisy minutes.', 'Read the script aloud once before you paste it. Fix every sentence you stumble on.', 'Make the intro track a few seconds longer than you need, then fade it under the first line.'] },
    games: { img: 'isle', alt: 'A small floating island with a lighthouse, in a game art style', have: 'An idea for a prop, in one line', end: 'A 3D model, and matching props around it', tips: ['Ask for the prop on a plain background, seen from the front and slightly above.', 'Name the art style in every line so the props belong to the same world.', 'Turn the picture into a model before you make more props, so you can check the shape early.'] },
  };
  const drawUse = () => {
    const all = UI.USES, u = all.find((x) => x.k === slug()); if (!u) { Nav.swap('/use-cases'); return; }
    const c = CASE[u.k], sum = u.steps.reduce((a, [id]) => a + tool(id).cost, 0), first = tool(u.steps[0][0]); title(u.t);
    $('#up-b').innerHTML = `<section class="wrap up-h"><div class="up-ht"><a class="ck-bk pv in" href="/use-cases">${icon('arrow-left')}<span>All use cases</span></a><p class="up-k pv in">${u.n}</p><h1 class="pv in" tabindex="-1">${u.t}</h1><p class="up-d pv in" style="--d:1">${u.d}</p>
        <dl class="up-io pv in" style="--d:2"><div><dt>You start with</dt><dd>${c.have}</dd></div><div><dt>You end with</dt><dd>${c.end}</dd></div><div><dt>Once through</dt><dd>${cr(sum)}</dd></div></dl>
        <div class="up-a pv in" style="--d:3">${go(first.id, u.line, 'Start with step one')}<a class="btn line" href="/credit-calculator">Work out a month</a></div></div>
        <figure class="up-p pv in${c.img ? '' : ' snd'}" style="--d:1">${c.img ? `<img src="/img/${c.img}.webp" alt="${c.alt}">` : UI.wave(44, 7)}<figcaption>Sample ${c.img ? 'picture' : 'track'}</figcaption></figure></section>
      <section class="wrap up-c"><h2 class="pv in">The chain, step by step</h2><ol>${u.steps.map(([id, what], n) => { const t = tool(id); return `<li class="pv in" style="--d:${Math.min(n, 4)}"><i aria-hidden="true">${n + 1}</i><div><h3>${what}</h3><p><span>Goes in</span>${n ? `The result of step ${n}` : t.needs ? `Your ${t.needs}` : 'One line of text'}</p><p><span>Comes out</span>${UI.TAG[t.out]}</p></div><a href="${Nav.url(`tool-${id}`)}">${icon(t.i)}<b>${t.n}</b><em>${cr(t.cost)}</em>${icon('arrow-up-right')}</a></li>`; }).join('')}</ol></section>
      <section class="wrap up-w"><div class="up-l"><small>The line this example starts from</small><blockquote>${u.line}</blockquote>${go(first.id, u.line, 'Open it in ' + first.n, 'dark')}</div><div class="up-t"><h2>Worth knowing first</h2>${c.tips.map((t) => `<p>${t}</p>`).join('')}</div></section>
      <section class="wrap up-o"><h2>Other things people make</h2><nav aria-label="Other use cases">${all.filter((x) => x !== u).map((x) => `<a href="${Nav.url(`use-${x.k}`)}"><small>${x.n}</small><b>${x.t}</b>${icon('arrow-up-right')}</a>`).join('')}</nav><p class="fine">Example chains. Credit costs are the sample prices shown on each tool.</p></section>`;
  };

  // ---------- compare ----------
  const KINDS = ['Pictures', 'Video', 'Voice', 'Music', '3D'], on = new Set(['Pictures', 'Video', 'Voice']);
  const ROWS = [['One kind of work, done deeply', 'A specialist app often has more fine controls', 'Covers the common jobs for each kind'], ['A result that feeds the next tool', 'Download it, then upload it to the next app', 'Send it on from the result page'], ['One place to find old work', 'A library in every app', 'One Library, with folders'], ['Paying for what you use', 'A plan in every app, used or not', 'One balance, spent on any tool'], ['Adding a teammate', 'An invite and a seat in every app', 'One invite, on the Studio plan']];
  const drawCompare = () => {
    const n = on.size, w = (k, one, many) => (k === 1 ? one : many);
    $('#cm-f').innerHTML = KINDS.map((k) => `<button type="button" data-cm="${k}" aria-pressed="${on.has(k)}">${k}</button>`).join('');
    const rows = [['Logins to remember', n, 1], ['Bills each month', n, 1], ['Credit balances to watch', n, 1], ['Places your results end up', n, 1]];
    $('#cm-b').innerHTML = `<div class="cm-c"><h2>Separate apps</h2><p>${n} ${w(n, 'app', 'apps')} for ${[...on].join(', ').toLowerCase() || 'nothing yet'}</p><ul>${rows.map(([t, a]) => `<li><span>${t}</span><b>${a}</b></li>`).join('')}<li><span>Moving a result to the next tool</span><b class="tx2">${n > 1 ? 'Download, then upload' : 'Not needed'}</b></li></ul></div>
      <div class="cm-c us"><h2>Ai Omni Suite</h2><p>One studio for ${n === 5 ? 'all five' : n ? `those ${w(n, 'one', n === 2 ? 'two' : n === 3 ? 'three' : 'four')}` : 'all five'}${n < 5 && n ? ', and the rest when you need them' : ''}</p><ul>${rows.map(([t, , b]) => `<li><span>${t}</span><b>${b}</b></li>`).join('')}<li><span>Moving a result to the next tool</span><b class="tx2">One click</b></li></ul></div>
      <p class="cm-s">${n <= 1 ? 'With one kind of work, a single specialised app may be all you need. One studio starts to pay off from the second kind.' : `That is ${n - 1} fewer ${w(n - 1, 'login', 'logins')}, ${w(n - 1, 'bill', 'bills')} and ${w(n - 1, 'balance', 'balances')} to keep track of.`}</p>`;
    $('#cm-r').innerHTML = ROWS.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('');
  };
  $('#cm-f').addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (!b) return; const k = b.dataset.cm; on.has(k) ? on.delete(k) : on.add(k); drawCompare(); $(`[data-cm="${k}"]`).focus(); });

  // ---------- bigger teams ----------
  const SIZES = ['6 to 20', '21 to 50', '51 to 200', 'More than 200']; let size = SIZES[0];
  const drawSize = () => { $('#sl-n').innerHTML = SIZES.map((s) => `<button type="button" data-sl="${s}" aria-pressed="${s === size}">${s}</button>`).join(''); };
  $('#sl-n').addEventListener('click', (e) => { const b = e.target.closest('[data-sl]'); if (!b) return; size = b.dataset.sl; drawSize(); $(`[data-sl="${size}"]`).focus(); });
  UI.wire($('#f-sl'), 'Sending', (v) => { const ok = $('#sl-ok'); $('#f-sl').hidden = true; ok.hidden = false; $('p', ok).textContent = `Thanks, ${v.name.split(' ')[0]}. For a team of ${size.toLowerCase()} we would write back to ${v.email}. Nothing was sent in this preview.`; $('h2', ok).focus(); });
  $('#sl-ok').addEventListener('click', (e) => { if (!e.target.closest('[data-sl-again]')) return; $('#sl-ok').hidden = true; $('#f-sl').hidden = false; $('#sl-name').focus(); });

  addEventListener('nq:view', (e) => {
    const k = e.detail.k;
    if (k === 'guide') { drawGuide(); if (!e.detail.fresh) scrollTo({ top: 0, behavior: 'instant' }); }
    if (k === 'use') { drawUse(); if (!e.detail.fresh) scrollTo({ top: 0, behavior: 'instant' }); }
    if (k === 'compare') drawCompare();
    if (k === 'sales') { drawSize(); if (e.detail.fresh) { $('#f-sl').hidden = false; $('#sl-ok').hidden = true; } }
  });
}
