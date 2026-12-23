// Sample work, questions, all tools, about, contact, use cases, guides and what's new
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI, chips = (el, list, key, on) => { el.innerHTML = list.map(([k, n]) => `<button type="button" data-${key}="${k}" aria-pressed="${k === on}">${n}</button>`).join(''); };
  const go = (id, line, label, cls = 'lime') => `<a class="btn ${cls} arr" href="/studio" data-tool="${id}" data-line="${esc(line)}">${label}<i>${icon('arrow-up-right')}</i></a>`;

  // ---------- sample work ----------
  const WORKS = [['teapot', 'txt2img', 'Glass teapot with a blooming flower tea, window light'], ['jelly', 'txt2vid', 'Three glowing jellyfish rising through dark water'], ['cactus', 'txt2img', 'Round cactus against a yellow wall, hard sun'], [0, 'music', 'Slow warm synth, soft bass, late night drive'],
    ['fox', 'txt23d', 'Low-poly fox figurine, orange and white'], ['cabin', 'img2img', 'Keep the cabin, make it a snowy dusk'], ['train', 'txt2vid', 'Red train crossing a stone viaduct in the Alps'], ['wing', 'txt2img', 'Blue butterfly wing on a dark leaf, close up'],
    [0, 'tts', 'Welcome back. Tonight we follow the river to the sea.'], ['macarons', 'txt2img', 'Stack of pastel macarons on a pink background'], ['candles', 'img2vid', 'The flames flicker, the smoke drifts up'], ['skyline', 'img2img', 'Keep the skyline, turn it into watercolour'],
    ['books', 'txt2img', 'Reading corner in a small bookshop at night'], ['ink', 'txt2vid', 'Orange and pink ink unfolding in clear water'], ['balloons', 'txt2img', 'Hot air balloons over a misty valley at sunrise'], [0, 'music', 'Bright guitar loop for a morning vlog'],
    ['falls', 'img2vid', 'The water keeps falling, the ferns move a little'], ['cat', 'img2img', 'Keep the cat, make the room pastel'], ['kicks', 'txt2img', 'Red sneakers hanging from a wire, clear sky'], [0, 'clone', 'Your own voice reading tomorrow\'s script']];
  const KIND = { image: 'pic', cutout: 'pic', video: 'vid', upscale: 'vid', voice: 'snd', music: 'snd', solid: '3d', text: 'snd' }; let gf = 'all';
  const drawWork = () => {
    chips($('#gl-f'), [['all', 'All'], ['pic', 'Pictures'], ['vid', 'Video'], ['snd', 'Voice and music'], ['3d', '3D']], 'gf', gf);
    $('#gl-g').innerHTML = WORKS.filter(([, id]) => gf === 'all' || KIND[tool(id).out] === gf).map(([s, id, p], i) => { const t = tool(id);
      return `<li class="pv in" style="--d:${i % 4}"><a href="/studio" data-tool="${id}" data-line="${esc(p)}"${s ? '' : ` class="snd${t.out === 'music' ? ' mu' : ''}"`}>${s ? `<img src="/img/${s}.webp" alt="${UI.alt[s] || esc(p)}" loading="lazy">` : UI.wave(26, i * 1.3)}<span><small>${icon(t.i)}${t.n}</small><b>${esc(p)}</b><em>Start from this line${icon('arrow-up-right')}</em></span></a></li>`; }).join('');
  };

  // ---------- questions ----------
  const QA = [['Basics', [['What is a credit?', 'Credits are what each result costs. Four pictures take 4, a short video takes 20. You see the cost on the button before you press it.'], ['Do I need to install anything?', 'No. The studio opens in a browser on a computer, tablet or phone.'], ['Can I build my own plan?', 'Yes. Set the credits, people and saved voices you need on the <a class="tx" href="/custom-plan">plan maker</a>, and see the price as you go.'], ['Which tool should I start with?', 'Text to image. It is quick, it costs 4 credits, and its result can go straight into Image to video.'], ['Can I use it in my own language?', 'You can type lines in any language. Text to speech lists the languages it can read aloud.']]],
    ['Credits and billing', [['What happens when my credits run out?', 'The tools pause until you top up or your plan renews. Nothing is charged on its own.'], ['Do unused credits carry over?', 'Monthly credits start fresh each month. Credits bought as a top-up stay until you use them.'], ['Can I change or cancel my plan?', 'Yes, at any time from Credits and billing. You keep what you already made in your Library.'], ['How do I pay?', 'By card through Stripe, or with PayPal, on their own secure pages. Ai Omni Suite never sees or stores your card number.'], ['Can I get my money back?', 'Yes. Ask within 14 days of your first plan payment. You get all of it if you used up to a tenth of the credits, and the used part is taken off if you used more. The <a class="tx" href="/refund-policy">refund policy</a> has the details.'], ['A result failed. Did I lose credits?', 'No. When a tool gives you nothing, the credits for that try come back on their own.']]],
    ['Your results', [['Who owns what I make?', 'You do. The paid plans cover client and commercial work as well.'], ['Can I clone any voice?', 'Only your own, or one whose owner agrees. The app asks you to confirm this each time.'], ['Where are my results kept?', 'In your Library, until you remove them. Each one has its own page with the line that made it.'], ['Why do I get four pictures?', 'One line can be read in many ways. Four versions let you pick the closest and carry on from there.']]],
    ['Account', [['I forgot my password.', 'Use "Forgot your password?" on the log in page. We email a link that works for 30 minutes.'], ['How do I delete my account?', 'From Account, at the bottom of the page. Your profile, Library and remaining credits are removed.'], ['Can a team share one balance?', 'Yes, on the Studio plan. Five seats share one Library and one credit balance.']]]];
  let topic = 0, find = '';
  const drawHelp = () => {
    const q = find.toLowerCase(), hit = (x) => !q || (x[0] + ' ' + x[1]).toLowerCase().includes(q), list = q ? QA.flatMap(([, qs]) => qs).filter(hit) : QA[topic][1];
    $('#hp-t').innerHTML = QA.map(([n, qs], i) => `<button type="button" data-ht="${i}" aria-pressed="${!q && i === topic}"><span>${n}</span><i>${qs.filter(hit).length}</i></button>`).join('');
    $('#hp-q').innerHTML = list.length ? list.map(([a, b], i) => `<details${i ? '' : ' open'}><summary>${a}${icon('plus')}</summary><p>${b}</p></details>`).join('') : `<div class="none"><b>No answer matches "${esc(find)}"</b><p>Try another word, or send us the question.</p><a class="btn dark" href="/contact">Contact us</a></div>`;
    $('#hp-n').textContent = q ? `${list.length} answer${list.length === 1 ? '' : 's'} for "${find}"` : QA[topic][0];
  };
  $('#hp-s').addEventListener('input', (e) => { find = e.target.value.trim(); drawHelp(); });

  // ---------- all tools ----------
  const GROUPS = [['all', 'All'], ['Image', 'Pictures'], ['Video', 'Video'], ['Voice', 'Voice'], ['Music', 'Music'], ['3D', '3D']]; let tg = 'all';
  const NEED = { picture: 'A picture', video: 'A video', recording: 'A recording' };
  const drawTools = () => {
    chips($('#tl-f'), GROUPS, 'tg', tg);
    $('#tl-g').innerHTML = TOOLS.filter((t) => tg === 'all' || t.g === tg).map((t, i) => `<li class="pv in" style="--d:${i % 6}"><a href="${Nav.url(`tool-${t.id}`)}"><i>${icon(t.i)}</i><b>${t.n}</b><p>${t.d}</p><span>${t.needs ? NEED[t.needs] + ' and a line' : 'A line of text'}</span><em>${cr(t.cost)}</em>${icon('arrow-up-right')}</a></li>`).join('');
  };

  // ---------- use cases ----------
  const USES = [{ k: 'ads', n: 'Ads', img: 'can', t: 'An ad from one product photo', d: 'Shoot the product once. Change the scene, set it moving, add a voice.', line: 'Keep the can, add a splash of orange juice on a blue background', steps: [['img2img', 'Put the product in a new scene'], ['img2vid', 'Turn the best picture into a five-second clip'], ['tts', 'Read the offer in a clear voice'], ['music', 'Add a short track under it']] },
    { k: 'video', n: 'YouTube and Reels', img: 'desk', t: 'Opening shots without a shoot', d: 'Describe the shot you could not film, then match it to the rest of your video.', line: 'Slow push in on a creator desk at night, warm lamp, blue wall', steps: [['txt2vid', 'Make the opening shot from a line'], ['vid2vid', 'Give your own footage the same look'], ['upscale', 'Sharpen the final cut'], ['stt', 'Get captions with times']] },
    { k: 'store', n: 'Online shops', img: 'vases', t: 'Clean product pictures in minutes', d: 'One photo on a table becomes a set of pictures for the listing.', line: 'Three ceramic vases on pastel blocks, soft daylight', steps: [['cutout', 'Cut the product out of its background'], ['img2img', 'Place it in a tidy studio scene'], ['img23d', 'Make a model shoppers can turn']] },
    { k: 'sound', n: 'Podcasts and music', img: '', t: 'From a script to a finished episode', d: 'Write the words. Hear them in your own voice, with a track under them.', line: 'Welcome back. Tonight we follow the river to the sea.', steps: [['clone', 'Save your voice once, from a short recording'], ['tts', 'Read the script in that voice'], ['music', 'Make an intro track'], ['stt', 'Turn the episode into show notes']] },
    { k: 'games', n: 'Games and 3D', img: 'chest', t: 'Props you can drop into a scene', d: 'Sketch the idea as a picture first, then turn the one you like into a model.', line: 'Small treasure chest with brass bands, game art style', steps: [['txt2img', 'Try four looks for the prop'], ['img23d', 'Turn the best one into a 3D model'], ['txt23d', 'Make matching props from text']] }];
  let use = 'ads';
  const drawUses = () => {
    chips($('#us-f'), USES.map((u) => [u.k, u.n]), 'us', use); const u = USES.find((x) => x.k === use), sum = u.steps.reduce((a, [id]) => a + tool(id).cost, 0);
    $('#us-b').innerHTML = `<div class="us-p${u.img ? '' : ' snd'}">${u.img ? `<img src="/img/${u.img}.webp" alt="${UI.alt[u.img] || ''}">` : UI.wave(40, 4)}<span>Example ${u.img ? 'picture' : 'track'}</span></div>
      <div class="us-t"><h2>${u.t}</h2><p>${u.d}</p><ol>${u.steps.map(([id, what]) => { const t = tool(id); return `<li><a href="${Nav.url(`tool-${id}`)}"><i>${icon(t.i)}</i><span><b>${t.n}</b>${what}</span><em>${cr(t.cost)}</em></a></li>`; }).join('')}</ol>
      <div class="us-a"><p><b>${cr(sum)}</b> for the whole chain, once through</p><div class="us-x"><a class="btn line" href="${Nav.url(`use-${u.k}`)}">See it step by step</a>${go(u.steps[0][0], u.line, 'Start with step one', 'dark')}</div></div></div>`;
  };

  // ---------- guides ----------
  const GUIDES = [{ k: 'lines', n: 'Write a line that works', d: 'Four parts every good picture line has.', tool: 'txt2img', tips: [['Name the subject first', 'A nice drink', 'A cold aluminium can with water drops'], ['Say where it is', 'A can on a table', 'A can floating in front of a cobalt blue wall'], ['Describe the light', 'Good lighting', 'Hard sunlight from the left, sharp shadows'], ['End with the framing', 'Close picture', 'Seen from slightly below, the can fills the frame']] },
    { k: 'motion', n: 'Make video move the right way', d: 'Tell the camera and the subject what to do.', tool: 'txt2vid', tips: [['Give one movement, not three', 'Camera flies around and zooms and spins', 'Slow push in toward the dancer'], ['Say what stays still', 'A lighthouse video', 'Clouds drift past, the lighthouse stays still'], ['Keep it to one moment', 'She walks in, sits, then leaves', 'She turns her head toward the window'], ['Name the speed', 'Fast cool motion', 'Slow motion, hair moving in the wind']] },
    { k: 'edits', n: 'Change a picture without losing it', d: 'How to keep what matters and change the rest.', tool: 'img2img', tips: [['Start with what to keep', 'Make it sunset', 'Keep the house, make it a warm dusk'], ['Change one thing at a time', 'New sky, new colours, add people', 'Keep everything, turn the sky deep orange'], ['Name the material for style changes', 'Make it artistic', 'Keep the mountains, turn them into cut paper'], ['Say what must not move', 'Different background', 'Same bottle, same angle, plain white background']] },
    { k: 'voice', n: 'Get a voice that sounds right', d: 'Small changes to the script make a big difference.', tool: 'tts', tips: [['Write the way people talk', 'Subsequently we shall proceed to the river', 'After that, we follow the river'], ['Use short sentences', 'Welcome back tonight we follow the river all the way to the sea and beyond', 'Welcome back. Tonight we follow the river to the sea.'], ['Spell out numbers and names', 'Call 0300 on 12/05', 'Call zero three hundred on the twelfth of May'], ['Mark a pause with a full stop', 'Ready set go', 'Ready. Set. Go.']] }];
  let guide = 0;
  const drawGuides = () => {
    $('#gd-f').innerHTML = GUIDES.map((g, i) => `<button type="button" data-gd="${i}" aria-pressed="${i === guide}"><small>${tool(g.tool).n}</small><b>${g.n}</b><span>${g.d}</span>${icon('arrow-down')}</button>`).join('');
    const g = GUIDES[guide], t = tool(g.tool);
    $('#gd-b').innerHTML = `<header><h2 tabindex="-1">${g.n}</h2><div class="gd-x"><a class="btn line" href="${Nav.url(`guide-${g.k}`)}">Read the full guide</a>${go(g.tool, g.tips[0][2], 'Try it in ' + t.n, 'dark')}</div></header><ol>${g.tips.map(([h, bad, good]) => `<li><h3>${h}</h3><div><p class="no"><small>Vague</small>${bad}</p><p class="ok"><small>Better</small>${good}<a href="/studio" data-tool="${g.tool}" data-line="${esc(good)}" aria-label="Try this line">${icon('arrow-up-right')}</a></p></div></li>`).join('')}</ol>`;
  };

  // ---------- what's new ----------
  const NEWS = UI.NEWS = [['new', 'Preview 0.4', 'A page for every result', 'Open a result from the Library to see its versions, copy the line, or send it to the next tool.'], ['new', 'Preview 0.4', 'Checkout, account and legal pages', 'Plans and top-ups go through one checkout page. Account holds your details, emails and password.'],
    ['better', 'Preview 0.3', 'Sharper sample pictures', 'Tool pages got their own pictures, so no two pages show the same sample.'], ['better', 'Preview 0.3', 'Smoother slide changes', 'The big slider on the home page changes in one move, with the next picture loaded first.'],
    ['new', 'Preview 0.2', 'Fourteen tool pages', 'Each tool has a page with what it needs, what it costs and lines to start from.'], ['fixed', 'Preview 0.2', 'Sign up page on tall screens', 'The form no longer stretches down the whole screen.'], ['new', 'Preview 0.1', 'Home page and studio', 'The first version: the home page, pricing and a studio that plays prepared samples.']];
  const TAGS = [['all', 'Everything'], ['new', 'New'], ['better', 'Improved'], ['fixed', 'Fixed']]; let nf = 'all';
  const drawNews = () => {
    chips($('#nw-f'), TAGS, 'nf', nf); let last = '';
    $('#nw-g').innerHTML = NEWS.filter((n) => nf === 'all' || n[0] === nf).map((n, i) => { const [tag, ver, h, d] = n, head = ver !== last; last = ver; return `<li class="pv in${head ? ' hd' : ''}" style="--d:${i % 5}"><time>${head ? ver : ''}</time><div><span class="tg ${tag}">${TAGS.find((t) => t[0] === tag)[1]}</span><h2><a href="${Nav.url(`post-${NEWS.indexOf(n) + 1}`)}">${h}</a></h2><p>${d}</p></div></li>`; }).join('');
  };

  // ---------- contact ----------
  const WHY = { bill: ['Billing', 'Tell us the date of the payment and what looks wrong.'], result: ['A result went wrong', 'Paste the line you used and say what you expected.'], acct: ['My account', 'Say which email the account uses and what you cannot do.'], other: ['Something else', 'Ask anything. Ideas for new tools are welcome too.']}; let why = 'other';
  const drawWhy = () => { chips($('#ct-f'), Object.entries(WHY).map(([k, v]) => [k, v[0]]), 'ct', why); $('#ct-h').textContent = WHY[why][1]; };
  const msg = $('#ct-msg'); msg.addEventListener('input', () => { $('#ct-c').textContent = `${msg.value.length} of 1,000`; });
  UI.wire($('#f-ct'), 'Sending', (v) => { $('#f-ct').hidden = true; const ok = $('#ct-ok'); ok.hidden = false; $('p', ok).textContent = `We answer at ${v.email}, usually within 3 working days.`; $('h2', ok).focus({ preventScroll: true }); $('#ct-c').textContent = '0 of 1,000'; }, false, 'contact');

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gf], [data-ht], [data-tg], [data-us], [data-gd], [data-nf], [data-ct], [data-ct-again]'); if (!b) return; const d = b.dataset;
    if (d.gf) { gf = d.gf; drawWork(); } else if (d.ht) { topic = +d.ht; find = ''; $('#hp-s').value = ''; drawHelp(); } else if (d.tg) { tg = d.tg; drawTools(); }
    else if (d.us) { use = d.us; drawUses(); } else if (d.gd) { guide = +d.gd; drawGuides(); if (matchMedia('(max-width: 900px)').matches) $('#gd-b').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
    else if (d.nf) { nf = d.nf; drawNews(); } else if (d.ct) { why = d.ct; drawWhy(); } else { $('#f-ct').hidden = false; $('#ct-ok').hidden = true; msg.focus(); return; }
    const again = d.gf ? `[data-gf="${gf}"]` : d.tg ? `[data-tg="${tg}"]` : d.us ? `[data-us="${use}"]` : d.gd ? `[data-gd="${guide}"]` : d.nf ? `[data-nf="${nf}"]` : d.ct ? `[data-ct="${why}"]` : d.ht ? `[data-ht="${topic}"]` : ''; const el = again && $(again); if (el) el.focus({ preventScroll: true });
  });
  UI.GUIDES = GUIDES; UI.USES = USES;
  const DRAW = { gallery: drawWork, help: drawHelp, 'all-tools': drawTools, uses: drawUses, guides: drawGuides, news: drawNews, contact: () => { drawWhy(); $('#f-ct').hidden = false; $('#ct-ok').hidden = true; } };
  addEventListener('nq:view', (e) => { const { k, fresh } = e.detail; if (fresh && DRAW[k]) DRAW[k](); });
}
