// Inner pages: which page is showing, how blocks arrive, the plans page and the page for one tool
const UI = {
  mo: !calm,
  fmt: (n) => n.toLocaleString('en-US'),
  esc: (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  alt: { dunes: 'Profile in orange light with long motion blur', fjord: 'Face behind ribbed glass in blue light', sea: 'Dancer turning in blue and red light', court: 'Woman turning in blue light', bottle: 'Glass perfume bottle in blue and orange light', man: 'Person in front of a yellow wall', a11: 'Singer at a studio microphone in orange light', a9: 'Listener wearing headphones in coloured light', ramen: 'Bowl of ramen on a navy table, seen from above', room: 'Orange armchair and a plant in a sunlit white room', paper: 'Cut-paper mountains in blue with an orange sun', car: 'Red vintage car on an empty desert road', run: 'Sprinter in blue and orange light with motion blur', phones: 'Orange headphones on a cream background', peak: 'Snow-covered mountain peak under a blue sky', peakw: 'Snow-covered mountain peak under a blue sky', bottlew: 'Perfume bottle between a blue and an orange streak of light', dancew: 'Dancer turning on a dark stage in blue and red light', glassw: 'Face behind ribbed glass in neon light', wind: 'White lighthouse on a cliff under drifting clouds', ballet: 'Silhouette of a dancer holding a pose in front of a bright window', rain: 'Empty street on a rainy night', villa: 'White house by a pool at dusk', cutb: 'Amber perfume bottle on a clear background', cutw: 'White sneaker on a clear background', kettle: 'Copper kettle steaming on a stove', bike: 'Yellow bicycle against a teal wall', cakes: 'Stack of pancakes with berries and syrup', can: 'Drink can in a splash of orange juice on blue', desk: 'Creator desk with a camera, ring light and microphone', vases: 'Three ceramic vases on pastel blocks', chest: 'Small treasure chest on a stone base', a11: 'Singer at a studio microphone in orange light', robot: 'Ceramic robot head with an orange visor', shades: 'Freckled face in orange sunglasses', astro: 'Astronaut in a field of orange poppies', surf: 'Surfer inside a turquoise wave' },
  wave: (n, seed) => `<span class="wvb" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--h:${Math.round(16 + 84 * Math.min(1, Math.abs(Math.sin(i * 0.53 + seed) * 0.62 + Math.sin(i * 0.17 + seed * 2.1) * 0.42)))};--n:${i}"></i>`).join('')}</span>`,
  pack: (k, i, btn) => `<article class="pv in" style="--d:${i}"><b class="num">${UI.fmt(k.n)}</b><p>credits, ${+(k.usd * 100 / k.n).toFixed(2)} ${k.usd * 100 === k.n ? 'cent' : 'cents'} each</p><div class="row"><b>$${k.usd}</b>${btn}</div></article>`,
  // a number runs up or down to its new value
  count: (el, to, ms = 800) => {
    const from = +el.textContent.replace(/\D/g, '') || 0; clearInterval(el.run);
    if (!UI.mo || from === to || !el.offsetParent) { el.textContent = UI.fmt(to); return; }
    const t0 = performance.now(); el.run = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); el.textContent = UI.fmt(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k === 1) clearInterval(el.run); }, 32);
  },
};

{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const site = $('#site'), home = $('#top'), nav = $('#nav'), pages = $$('.pg'), links = $$('#menu a');
  const PAGE = { plans: 'pg-plans', credits: 'pg-credits', custom: 'pg-custom', calc: 'pg-calc', signup: 'pg-signup', login: 'pg-login', forgot: 'pg-forgot', reset: 'pg-reset', checkout: 'pg-checkout', dashboard: 'pg-app', library: 'pg-app', billing: 'pg-app', account: 'pg-app', team: 'pg-app', voices: 'pg-app', usage: 'pg-app', invoices: 'pg-app', api: 'pg-app', invite: 'pg-app', notifications: 'pg-app', projects: 'pg-app', 'change-plan': 'pg-app', 'cancel-plan': 'pg-app', verify: 'pg-verify', error: 'pg-error', maintenance: 'pg-maintenance', rules: 'pg-legal', welcome: 'pg-welcome', terms: 'pg-legal', privacy: 'pg-legal', refunds: 'pg-legal', gallery: 'pg-gallery', help: 'pg-help', 'all-tools': 'pg-tools', about: 'pg-about', contact: 'pg-contact', uses: 'pg-uses', guides: 'pg-guides', news: 'pg-news', compare: 'pg-compare', sales: 'pg-sales', security: 'pg-security', status: 'pg-status', docs: 'pg-docs', cookies: 'pg-legal', templates: 'pg-templates', explore: 'pg-explore', affiliate: 'pg-affiliate', admin: 'pg-admin', 'admin-login': 'pg-admin-login', brand: 'pg-app', activity: 'pg-app', safety: 'pg-app', tickets: 'pg-app', history: 'pg-app', webhooks: 'pg-app', playground: 'pg-app', integrations: 'pg-integrations', careers: 'pg-careers', press: 'pg-press', sitemap: 'pg-sitemap', pieces: 'pg-pieces', emails: 'pg-emails', unsubscribe: 'pg-unsubscribe', licence: 'pg-legal', accessibility: 'pg-legal', dpa: 'pg-legal', delivery: 'pg-legal', disclaimer: 'pg-legal' };
  const BARE = ['signup', 'login', 'forgot', 'reset', 'checkout', 'dashboard', 'library', 'billing', 'account', 'result', 'team', 'voices', 'usage', 'invoices', 'api', 'invite', 'welcome', 'notifications', 'projects', 'change-plan', 'cancel-plan', 'verify', 'error', 'maintenance', 'shared', 'brand', 'activity', 'admin', 'admin-login', 'unsubscribe', 'safety', 'tickets', 'history', 'webhooks', 'playground'], PLAIN = ['plans', 'custom', 'credits', 'calc', 'lost', 'rules', 'terms', 'privacy', 'refunds', 'gallery', 'help', 'all-tools', 'about', 'contact', 'uses', 'guides', 'news', 'compare', 'sales', 'status', 'docs', 'cookies', 'guide', 'use', 'templates', 'explore', 'affiliate', 'maker', 'post', 'integrations', 'careers', 'press', 'sitemap', 'pieces', 'emails', 'licence', 'accessibility', 'dpa', 'delivery', 'disclaimer'];
  if (UI.mo) document.documentElement.classList.add('mo');

  // ---------- arrivals ----------
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
  const words = (el) => {
    if (el.dataset.w) return; el.dataset.w = 1; let i = 0;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((n) => {
      if (!n.nodeValue.trim()) return; const f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) return f.append(' '); const s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--i', i++); s.textContent = p; f.append(s); });
      n.replaceWith(f);
    });
  };
  UI.arrive = (root) => {
    if (!UI.mo) return; const els = $$('.pv, .pw, .ch', root);
    root.classList.add('rst'); els.forEach((el) => { if (el.classList.contains('pw')) words(el); el.classList.remove('in'); seen.unobserve(el); });
    void root.offsetWidth; root.classList.remove('rst'); els.forEach((el) => seen.observe(el));
  };

  // ---------- plans ----------
  const plan = (id) => planOf(id); let bp = 'creator', per = NQ.per, pick = 'creator', tu = 1;
  $('#pk-cards').innerHTML = PACKS.map((k, i) => `<button type="button" data-tu="${i}"><b>${UI.fmt(k.n)}</b><span>credits</span><em>$${k.usd}</em></button>`).join('');
  const drawPlans = (pop) => {
    const k = PACKS[tu];
    $('#pl-cards').innerHTML = PLANS.map((p, i) => {
      const mine = NQ.user && NQ.plan === p.id;
      return `<article class="pv in${p.id === 'creator' ? ' best' : ''}" style="--d:${i}"><h3>${p.n}</h3><p>${p.d}</p><b class="amt"><i${pop && p.m ? ' class="pop"' : ''}>$${NQ.per === 'y' ? p.y : p.m}</i>${p.m ? '<span>a month</span>' : ''}</b><small class="pl-y">${!p.m ? 'No monthly charge' : NQ.per === 'y' ? `Billed $${p.yr} a year` : 'Billed every month'}</small>`
        + `<a class="btn ${p.id === 'creator' ? 'lime' : 'line'}" href="${!NQ.user ? (p.m ? '/signup' : '/login') : p.m ? '/checkout' : '/billing'}" data-plan="${p.id}"${mine ? ' aria-disabled="true" tabindex="-1"' : ''}>${mine ? 'Your plan' : p.m ? 'Choose ' + p.n : 'Start free'}</a><ul>${p.f.map((f) => `<li>${f}</li>`).join('')}</ul></article>`;
    }).join('');
    $$('[data-tu]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.tu === tu));
    $('#tu-say').textContent = `${UI.fmt(k.n)} credits for $${k.usd}, paid once. ${+(k.usd * 100 / k.n).toFixed(2)} cent${k.usd * 100 === k.n ? '' : 's'} a credit.`;
    $('#tu-go').setAttribute('href', NQ.user ? '/checkout' : '/signup'); $('#tu-go').dataset.cart = 'pack:' + tu;
  };
  const buy = (run) => {
    const p = plan(bp); $('[data-bpn]').textContent = p.n + ' plan'; $('[data-bcr]').textContent = UI.fmt(p.cr) + ' credits';
    $$('[data-buy]').forEach((b) => { const to = Math.floor(p.cr / +b.dataset.buy); run ? UI.count(b, to) : (b.textContent = UI.fmt(to)); });
  };
  const press = (sel, key, val) => $$(sel).forEach((b) => b.setAttribute('aria-pressed', b.dataset[key] === val));
  const sync = () => {
    press('[data-per]', 'per', NQ.per); drawPlans(per !== NQ.per); per = NQ.per;
    $$('[data-acct]').forEach((a) => { a.textContent = NQ.user ? 'Dashboard' : 'Start free'; a.setAttribute('href', NQ.user ? '/dashboard' : '/login'); });
    $$('[data-guest]').forEach((a) => { a.hidden = !!NQ.user; });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-per], [data-bp], [data-vs], [data-plan], [data-pick], [data-tu]'); if (!b) return; const d = b.dataset;
    if (d.per) { NQ.per = d.per; NQ.emit(); }
    if (d.bp) { bp = d.bp; press('[data-bp]', 'bp', bp); buy(true); }
    if (d.vs) { $('#vs-t').dataset.p = d.vs; press('[data-vs]', 'vs', d.vs); }
    if (d.pick) { pick = d.pick; drawPlans(true); }
    if (d.tu) { tu = +d.tu; drawPlans(); }
    if (d.plan) NQ.want = d.plan === 'free' || NQ.plan === d.plan ? '' : d.plan;
  });
  addEventListener('nq', sync); sync(); buy();

  // ---------- one tool ----------
  const HERO = { txt2img: 'dunes', img2img: 'villa', cutout: 'man', txt2vid: 'dancew', img2vid: 'bottlew', vid2vid: 'glassw', upscale: 'peakw' };
  const KIND = { image: 'set', cutout: 'picture', video: 'clip', upscale: 'clip', voice: 'reading', text: 'recording', music: 'track', solid: 'model' };
  const GET = { image: 'Four pictures from each line', cutout: 'One picture on a clear background', video: 'One clip, 5 or 10 seconds long', upscale: 'The same clip at up to 4K', voice: 'One reading you can play back', text: 'Text with names and times', music: 'One track, 30 seconds or a minute', solid: 'One model you can turn around' };
  const got = (t) => (t.id === 'clone' ? 'One saved voice, ready for Text to speech' : GET[t.out]);
  const NEXT = { image: ['img2vid', 'cutout', 'img23d'], cutout: ['img2img', 'img2vid', 'img23d'], video: ['tts', 'music', 'upscale'], upscale: ['vid2vid', 'tts', 'music'], voice: ['music', 'stt', 'txt2vid'], text: ['tts', 'txt2vid', 'txt2img'], music: ['tts', 'txt2vid', 'txt2img'], solid: ['img2img', 'img2vid', 'txt2img'] };
  const COPY = {
    txt2img: ['Write one line and get four pictures to choose from. Change the shape or the quality, then send the one you like to the next tool.', [['Profile in orange light, long motion blur', 'dunes'], ['Bowl of ramen on a navy table, seen from above', 'ramen'], ['Orange armchair in a sunlit white room', 'room']]],
    img2img: ['Start from a picture you already have. Keep the subject and change the light, the place or the mood with one line.', [['Keep the house, make it a warm dusk', 'villa'], ['Keep the bottle, make the light softer', 'bottle-a'], ['Keep the mountains, turn them into cut paper', 'paper']]],
    cutout: ['Lift a person or a product out of its background in one step, ready to place anywhere.', [['Keep the backpack, clear the backdrop', 'man'], ['Keep the bottle, remove the table', 'bottle-b'], ['Keep the sneaker, clear everything else', 'court-a']]],
    txt2vid: ['Describe the shot the way you would to a camera operator. You get a short clip you can restyle, sharpen or put a voice on.', [['Dancer turning in blue and red light', 'sea'], ['Slow push in on a perfume bottle, light moving across', 'bottle'], ['Red vintage car on an empty desert road, late light', 'car']]],
    img2vid: ['Give a still picture a few seconds of movement. Say how the camera or the subject should move.', [['Push in slowly, let the light move across the bottle', 'bottlew'], ['Clouds drift past, the lighthouse stays still', 'wind'], ['The dancer finishes the turn and holds', 'ballet']]],
    vid2vid: ['Keep the movement of footage you already have and give it a different look.', [['Same face behind ribbed glass, neon light', 'fjord'], ['Same dance, warmer light', 'sea-c'], ['Same sprint, blue and orange light', 'run']]],
    upscale: ['Small, soft footage comes back sharp and clean at up to 4K, with the grain kept if you want it.', [['Keep the snow texture, sharpen the ridgelines', 'peakw'], ['Clean the noise, keep the glass texture', 'fjord-a'], ['Sharpen the dancer, leave the blur behind', 'sea-b']]],
    tts: ['Type the words and pick a voice. You get a natural reading you can lay under any clip.', [['Welcome back. Tonight we follow the river to the sea.'], ['Three things to know before you open the box.'], ['This is the story of a small shop and a big idea.']]],
    sts: ['Record a line in your own voice and hear it back in another one, with the same words and the same timing.', [['Same words, a warmer and slower voice'], ['Same take, a brighter voice'], ['Same timing, a deeper voice']]],
    clone: ['Save your own voice once and use it for every script after that. Only your own voice, or one whose owner agrees.', [['This is my own voice, saved for later.'], ['A short hello in my voice for the channel intro.'], ['Read tomorrow\'s script in my saved voice.']]],
    stt: ['Recordings come back as text with speaker names and times, ready to edit or caption.', [['Two speakers, add names and times'], ['One speaker, short paragraphs'], ['An interview, mark every question']]],
    music: ['Name a mood, a tempo or an instrument and get a finished track to put under your clip.', [['Slow warm synth, soft bass, late night drive'], ['Bright guitar, light drums, early morning'], ['Dark strings, slow pulse, rising tension']]],
    txt23d: ['Describe an object and get a model you can turn around and finish in copper, bone or ink.', [['A smooth knot in brushed copper'], ['A low round vase, matt bone finish'], ['A simple chair with rounded legs']]],
    img23d: ['One clear photo becomes a solid object you can turn and view from every side.', [['Rounded edges, matt finish'], ['Keep the bottle shape, glossy finish'], ['Simplify the shape, soft corners']]],
  };
  const pl = (n, w) => `${UI.fmt(n)} ${w}${n === 1 ? '' : 's'}`, go = icon('arrow-up-right');
  const DIR = [['Pictures', 'Image'], ['Video', 'Video'], ['Sound', 'Voice Music'], ['3D', '3D']];
  const VAR = { image: 'b', cutout: 'b', video: 'a', upscale: 'a', voice: 'v', text: 's', music: 'm', solid: 'd' };
  // six openings, one for each kind of tool
  const hero = (t, lead, at, kind) => {
    const id = t.id, o = t.out, v = VAR[o], h = HERO[id], base = h && h.split('-')[0], pos = (SCENES[base] || {}).at || (/w$/.test(base || '') ? '50% 58%' : '50% 34%'), ch = CHOICES[t.g];
    const acts = `<div class="acts pv"><a class="btn ${v === 's' ? 'dark' : 'lime'} arr" href="/studio" ${at}>Try it in the studio<i>${go}</i></a><a class="btn ${v === 'd' || v === 's' ? 'line' : 'glass'}" href="/pricing">See pricing</a></div>`;
    const h1 = `<h1 class="pw" tabindex="-1">${t.n}</h1>`, cost = `<b>${t.cost}</b><span>${t.cost === 1 ? 'credit' : 'credits'} a ${kind}</span>`;
    if (v === 'a') return `<section class="hx hx-a"><img class="hx-bg" src="/img/${h}.webp" alt="${UI.alt[base]}" style="object-position:${pos}"><p class="hx-a-n pv">${cost}</p><div class="hx-a-t">${h1}${acts}</div><p class="hx-a-l pv">${lead}</p>
      <ul class="hx-a-s" aria-label="Options">${ch.flatMap(([, x]) => x).slice(0, 5).map((x) => `<li>${x}</li>`).join('')}</ul></section>`;
    if (v === 'b') {
      const th = SCENES[base] ? ['a', 'b', 'c'].map((x) => base + '-' + x) : ['man-cut'];
      return `<section class="sky hx-b"><div class="hx-b-t">${h1}<p class="lead pv">${lead}</p>${acts}</div>
      <figure class="hx-b-p pv"><img src="/img/${h}.webp" alt="${UI.alt[base]}" style="object-position:${pos}"><figcaption>Sample result</figcaption></figure>
      <div class="hx-b-c pv" style="--d:2" aria-hidden="true"><div class="hx-k w"><small>${t.say}</small><p>${t.ex}</p><span>Create<em>${t.cost}</em></span></div>${th.map((x) => `<div class="hx-k i"><img src="/img/${x}.webp" alt=""></div>`).join('')}<div class="hx-k l">${cost}</div></div></section>`;
    }
    if (v === 'v') return `<section class="hx hx-v"><div class="hx-v-t">${h1}<p class="lead pv">${lead}</p>${acts}</div>
      <div class="hx-v-r pv" style="--d:2" aria-hidden="true"><small>${t.say}</small><p class="hx-read" data-read>${t.ex.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</p><div class="hx-v-c">${ch[0][1].map((x, i) => `<span${i ? '' : ' class="on"'}>${x}</span>`).join('')}<em>${t.cost} ${t.cost === 1 ? 'credit' : 'credits'} a ${kind}</em></div></div>
      <div class="hx-v-w" aria-hidden="true">${UI.wave(72, id.length * 1.3)}</div></section>`;
    if (v === 's') return `<section class="hx hx-s"><div class="hx-s-t">${h1}<p class="lead pv">${lead}</p>${acts}</div>
      <div class="hx-s-r pv" style="--d:2" aria-hidden="true"><div class="hx-s-a"><i>${icon('mic-vocal')}</i>${UI.wave(44, 2.2)}<span>0:17</span></div>
        <ol class="hx-s-l"><li style="--n:0"><b>Speaker 1</b><time>0:00</time><p>Thanks for joining. Shall we start with the launch date?</p></li><li style="--n:1"><b>Speaker 2</b><time>0:06</time><p>Yes. The first week of the month still works for us.</p></li><li style="--n:2"><b>Speaker 1</b><time>0:11</time><p>Good. Then the photos need to be ready a week before.</p></li></ol></div></section>`;
    if (v === 'd') return `<section class="hx hx-d"><div class="hx-d-t">${h1}<p class="lead pv">${lead}</p>${acts}</div>
      <div class="hx-d-s pv" style="--d:2"><canvas data-solid aria-label="A 3D knot. Drag to turn it."></canvas><div class="hx-k g q1" aria-hidden="true"><small>${ch[0][0]}</small><b>${ch[0][1][0]}</b></div><div class="hx-k k q2" aria-hidden="true">${cost}</div></div></section>`;
    return `<section class="hx hx-m"><img class="hx-bg" src="/img/g-ember.webp" alt=""><div class="hx-m-t">${h1}<p class="lead pv">${lead}</p>${acts}</div>
      <div class="hx-m-d pv" style="--d:1" aria-hidden="true"><div class="hx-disc"><img src="/img/cover.webp" alt=""></div></div>
      <div class="hx-m-p pv" style="--d:2" aria-hidden="true"><i>${icon('play')}</i><p>${t.ex}</p>${UI.wave(16, 3)}<span>0:30</span></div></section>`;
  };
  // under the opening every family has its own sections, in its own order
  const ORDER = { b: 'step line spec next', a: 'line step next spec', v: 'step spec line next', s: 'step line next spec', d: 'step spec line next', m: 'line spec step next' };
  // the pages that have a layout of their own: headings for steps, lines and next tools, then the order
  const OWN = {
    img2img: ['Three things', 'to do', 'Looks', 'to borrow', 'Where it', 'goes after', 'line step spec next'], cutout: ['Three', 'short steps', 'Try it', 'on these', 'Then', 'place it', 'step spec next line'],
    img2vid: ['From still', 'to moving', 'Moves', 'to try', 'After', 'the clip', 'step line next spec'], vid2vid: ['Same movement,', 'new look', 'Looks', 'to try', 'Then', 'finish it', 'spec step line next'],
    upscale: ['Small in,', 'sharp out', 'Settings', 'to start from', 'Once', 'it is sharp', 'step spec line next'], sts: ['Say it,', 'hear it back', 'Voices', 'to try', 'Then', 'use the take', 'line step spec next'],
    clone: ['Save it', 'once', 'First lines', 'for the new voice', 'Then', 'put it to work', 'step line spec next'], img23d: ['One photo,', 'every side', 'Notes', 'to try', 'Then', 'show it off', 'spec line step next'],
  };
  const body = (t, v, c) => {
    const { id, steps, tries, opts, nx, kind, at, lead } = c, o = t.out, ch = id === 'stt' ? [['Speakers', ['Named in the text']], CHOICES.Voice[1]] : CHOICES[t.g], per = `${t.cost === 1 ? 'credit' : 'credits'} a ${id === 'clone' ? 'voice' : kind}`, base = (HERO[id] || '').split('-')[0];
    const open = (line) => `href="/studio" data-tool="${id}" data-line="${UI.esc(line)}"`, H = (a, b, cls = '') => `<h2 class="mid pw tz-h ${cls}">${a} <span class="g">${b}</span></h2>`;
    const li = (fn) => steps.map(([a, b], i) => fn(a, b, i)).join(''), facts = [...ch.map(([k, x]) => [k, x.join(', ')]), ['Result', got(t)]];
    const step = {
      b: () => `${H('How it', 'works')}<div class="tz-s3">${li((a, b, i) => `<article class="pv" style="--d:${i}"><b>${i + 1}</b><h3>${a}</h3><p>${b}</p>${[`<q>${t.ex}</q>`, `<div>${ch[0][1].map((x, j) => `<span${j ? '' : ' class="on"'}>${x}</span>`).join('')}</div>`, `<em>Create<i>${t.cost}</i></em>`][i]}</article>`)}</div>`,
      a: () => `<div class="tz-tl pv">${H('Three steps,', 'start to ' + kind)}<ol>${li((a, b, i) => `<li><small>${['Start', 'Then', 'Done'][i]}</small><h3>${a}</h3><p>${b}</p></li>`)}</ol></div>`,
      v: () => `<div class="tz-vt"><div>${H('Three steps', 'to a ' + kind)}<p class="pv">${lead}</p></div><ol>${li((a, b, i) => `<li class="pv" style="--d:${i}"><i>${i + 1}</i><h3>${a}</h3><p>${b}</p></li>`)}</ol></div>`,
      s: () => `${H('Three steps', 'to a transcript')}<ol class="tz-ar pv">${li((a, b) => `<li><h3>${a}</h3><p>${b}</p></li>`)}</ol>`,
      d: () => `${H('Three steps,', 'start to finish', 'sp-h')}<div class="sp pv"><ol class="sp-l">${li((a, b, i) => `<li><button type="button" data-sp="${i}" aria-pressed="${!i}"><b>${a}</b><span>${b}</span></button></li>`)}</ol>
        <div class="sp-v" aria-hidden="true"><div class="sp-p on"><div class="mk-line" data-type="${UI.esc(t.ex)}">${t.ex}</div></div><div class="sp-p"><div class="mk-opts">${opts}</div></div><div class="sp-p"><div class="mk-go">Create<em>${pl(t.cost, 'credit')}</em></div><p>${got(t)}</p></div></div></div>`,
      m: () => `${H('Build it', 'in three moves')}<ol class="tz-eq">${li((a, b, i) => `<li class="pv" style="--d:${i};--h:${[62, 80, 100][i]}%"><h3>${a}</h3><p>${b}</p></li>`)}</ol>`,
    };
    const line = {
      b: () => `${H('Start from', 'one of these')}<ul class="tz-bn">${tries.map(([l, k], i) => `<li class="pv${k.split('-')[0] === base ? ' t' : ''}" style="--d:${i}"><a ${open(l)}>${k.split('-')[0] === base ? '<small>The line behind the picture above</small>' : `<img src="/img/${k}.webp" alt="${UI.alt[k.split('-')[0]]}" loading="lazy">`}<p>${l}</p><i>${go}</i></a></li>`).join('')}</ul>`,
      a: () => `<div class="tz-sh pv">${H('A shot list', 'to borrow')}<ol>${tries.map(([l], i) => `<li><a ${open(l)}><small>Shot ${i + 1}</small><span>${l}</span><em>${ch[0][1][0]}</em><i>${go}</i></a></li>`).join('')}</ol></div>`,
      v: () => `${H('Lines', 'to try')}<ul class="tz-q">${tries.map(([l], i) => `<li class="pv" style="--d:${i}"><a ${open(l)}><p>${l}</p><span><i>${icon('play')}</i>Open in the studio</span></a></li>`).join('')}</ul>`,
      s: () => `<div class="ln-h">${H('Lines to', 'start from')}<p class="pv">Each one opens the studio with the line already written.</p></div><ul class="ln">${tries.map(([l], i) => `<li class="pv" style="--d:${i}"><a ${open(l)}><span>${l}</span><i>${go}</i></a></li>`).join('')}</ul>`,
      d: () => `${H('Ideas', 'to shape', 'tz-c')}<ul class="tz-ch pv">${tries.map(([l]) => `<li><a ${open(l)}>${l}<i>${go}</i></a></li>`).join('')}</ul>`,
      m: () => `${H('Moods', 'to start from')}<ul class="tz-sl">${tries.map(([l], i) => `<li class="pv" style="--d:${i}"><a ${open(l)}><small>Track ${i + 1}</small><p>${l}</p>${UI.wave(18, i + 2)}</a></li>`).join('')}</ul>`,
    };
    const spec = {
      b: () => `<div class="spec pv"><div class="spec-n"><b>${t.cost}</b><p>${per}</p><small>Creator covers up to ${pl(Math.floor(1500 / t.cost), kind)} a month. Free gives you ${Math.floor(120 / t.cost)} to try.</small></div>
        <dl class="spec-d">${facts.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}<div><dt>Starts from</dt><dd>${t.needs ? 'Your ' + t.needs + ' and one line' : 'One line of text'}</dd></div><div><dt>Kept in</dt><dd>Your Library</dd></div></dl></div>`,
      a: () => `<div class="tz-sx pv"><div class="n"><b>${t.cost}</b><span>${per}</span></div>${ch.map(([k, x]) => `<div><h3>${k}</h3>${x.map((y) => `<p>${y}</p>`).join('')}</div>`).join('')}<div><h3>Result</h3><p>${got(t)}</p></div></div>`,
      v: () => `<div class="tz-pb pv"><p class="n"><b>${t.cost}</b><span>${per}</span></p><div>${ch.map(([k, x]) => `<p><small>${k}</small>${x.map((y, j) => `<span${j ? '' : ' class="on"'}>${y}</span>`).join('')}</p>`).join('')}</div></div>`,
      s: () => `<div class="tz-ck"><h2 class="mid pw">${t.cost} ${per}, <span class="g">whatever its length</span></h2><ul class="pv">${[...facts.map(([k, x]) => `${k}: ${x}`), 'Kept in your Library', `Free gives you ${Math.floor(120 / t.cost)} to try`].map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul></div>`,
      d: () => `<div class="tz-big pv"><b>${t.cost}</b><p>${per}</p><ul>${facts.map(([k, x]) => `<li><small>${k}</small>${x}</li>`).join('')}</ul></div>`,
      m: () => `<div class="tz-tk pv"><div class="n"><b>${t.cost}</b><span>${per}</span></div><dl>${facts.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}<div><dt>Kept in</dt><dd>Your Library</dd></div></dl></div>`,
    };
    const next = {
      b: () => `${H('Where it', 'goes next')}<ul class="tz-n3">${nx.map((n, i) => `<li class="pv" style="--d:${i}"><a href="${Nav.url(`tool-${n.id}`)}">${icon(n.i)}<b>${n.n}</b><span>${n.d}</span><em>${pl(n.cost, 'credit')}<i>${go}</i></em></a></li>`).join('')}</ul>`,
      a: () => `${H('Layer it', 'with the next tool')}<div class="tz-tr pv"><p>${icon(t.i)}${t.n}</p>${nx.map((n, i) => `<a href="${Nav.url(`tool-${n.id}`)}" style="--w:${[74, 58, 88][i]}%">${icon(n.i)}<b>${n.n}</b><span>${n.d}</span>${icon('plus')}</a>`).join('')}</div>`,
      v: () => `${H('Then send it', 'to the next tool', 'fork-h')}<div class="fork pv"><p class="fork-a"><span>${icon(t.i)}${t.n}</span></p><ul class="fork-b">${nx.map((n) => `<li><a href="${Nav.url(`tool-${n.id}`)}"><b>${n.n}</b><span>${n.d}</span><em>${pl(n.cost, 'credit')}</em><i>${go}</i></a></li>`).join('')}</ul></div>`,
      s: () => `<p class="tz-in pv">Then send the ${o === 'text' ? 'text' : 'result'} to ${nx.map((n, i) => `${i ? (i === nx.length - 1 ? ' or ' : ', ') : ''}<a href="${Nav.url(`tool-${n.id}`)}">${n.n}</a>`).join('')}.</p>`,
      d: () => `${H('Then', 'keep going', 'tz-c')}<ul class="tz-or">${nx.map((n, i) => `<li class="pv" style="--d:${i}"><a href="${Nav.url(`tool-${n.id}`)}">${icon(n.i)}<b>${n.n}</b><span>${pl(n.cost, 'credit')}</span></a></li>`).join('')}</ul>`,
      m: () => `<div class="tz-mx pv"><h2 class="mid">Put it under <span class="g">something</span></h2><div><span>${icon(t.i)}${t.n}</span>${nx.map((n) => `${icon('plus')}<a href="${Nav.url(`tool-${n.id}`)}">${icon(n.i)}${n.n}</a>`).join('')}</div></div>`,
    };
    const x = OWN[id], mid = id === 'cutout' ? 'tz-c' : '', lite = 'vsd'.includes(v);
    const all = !x ? { step: step[v], line: line[v], spec: spec[v], next: next[v] } : {
      step: () => `${H(x[0], x[1], mid)}<ol class="ty-s ty-s-${id}">${li((a, b, i) => `<li class="pv" style="--d:${i}"><b>${i + 1}</b><h3>${a}</h3><p>${b}</p></li>`)}</ol>`,
      line: () => `${H(x[2], x[3])}<ul class="ty-l ty-l-${id}">${tries.map(([l, k], i) => `<li class="pv" style="--d:${i}"><a ${open(l)}>${id === 'cutout' ? `<img src="/img/${['cutp', 'cutb', 'cutw'][i]}.webp" alt="${['Orange backpack on a clear background', UI.alt.cutb, UI.alt.cutw][i]}" loading="lazy">` : k && k.split('-')[0] !== base ? `<img src="/img/${k}.webp" alt="${UI.alt[k.split('-')[0]]}" loading="lazy">` : ''}<small>${i + 1}</small><p>${l}</p><i>${go}</i></a></li>`).join('')}</ul>`,
      spec: () => `<div class="ty-p ty-p-${id} pv"><div class="n"><b>${t.cost}</b><span>${per}</span></div><dl>${facts.map(([k, y]) => `<div><dt>${k}</dt><dd>${y}</dd></div>`).join('')}</dl></div>`,
      next: () => `${H(x[4], x[5], mid)}<ul class="ty-n ty-n-${id}">${nx.map((n, i) => `<li class="pv" style="--d:${i}"><a href="${Nav.url(`tool-${n.id}`)}">${icon(n.i)}<b>${n.n}</b><span>${n.d}</span><em>${pl(n.cost, 'credit')}</em><i>${go}</i></a></li>`).join('')}</ul>`,
    };
    return (x ? x[6] : ORDER[v]).split(' ').map((k, i) => `<section class="sec wrap tz tz-${v}"${i ? '' : ' style="padding-top:clamp(56px,7vw,100px)"'}>${all[k]()}</section>`).join('')
      + `<section class="wrap bar-s"><div class="bar bar-${v} pv"><p>${t.needs ? `${t.n} starts with one upload` : `${t.n} is one line away`}</p><div><a class="btn ${lite ? 'dark' : 'lime'} arr" href="/studio" ${at}>Try it in the studio<i>${go}</i></a><a class="btn ${lite ? 'line' : 'glass'}" href="/pricing">See pricing</a></div></div></section>`;
  };
  const drawTool = (id) => {
    const el = $('#pg-tool'); if (el.dataset.t === id) return; el.dataset.t = id;
    const t = tool(id), o = t.out, [lead, tries] = COPY[id], kind = KIND[o], at = `data-tool="${id}" data-line="${UI.esc(t.ex)}"`, h = HERO[id], base = h && h.split('-')[0];
    const opts = CHOICES[t.g].map(([k, v]) => `<b>${k}</b>${v.map((x, i) => `<span${i ? '' : ' class="on"'}>${x}</span>`).join('')}`).join('');
    const nx = NEXT[o].filter((n) => n !== id).map(tool);
    const steps = [[t.needs ? 'Add your ' + t.needs : 'Write one line', t.needs ? `Drop in the ${t.needs} you want to work on, then fill in one box: ${t.say.charAt(0).toLowerCase() + t.say.slice(1)}` : `${t.say}${/[?.]$/.test(t.say) ? '' : '.'} One clear sentence is enough.`],
      ['Pick the options', 'Change them or leave them as they are. The button shows the cost before you press it.'], ['Press Create', `${got(t)}, saved to your Library and ready for the next tool.`]];
    el.innerHTML = hero(t, lead, at, kind) + body(t, VAR[o], { id, steps, tries, opts, nx, kind, at, lead });
    if (window.NQframes) NQframes(el);
    const cv = $('[data-solid]', el); if (cv) makeSolid(cv, 'Copper');
    // the three steps: press one, or let them turn twice on their own
    const sb = $$('[data-sp]', el), sv = $$('.sp-p', el), box = $('.sp', el); let auto = UI.mo, n = 0, turns = 0;
    const step = (i) => { n = i; sb.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); sv.forEach((p, j) => p.classList.toggle('on', j === i)); };
    sb.forEach((b, i) => b.addEventListener('click', () => { auto = false; step(i); }));
    if (box) ['pointerenter', 'focusin'].forEach((ev) => box.addEventListener(ev, () => { auto = false; }));
    clearInterval(drawTool.sp); if (box) drawTool.sp = setInterval(() => { if (!auto || el.dataset.t !== id || turns >= 6) return clearInterval(drawTool.sp); if (el.hidden || document.hidden) return; turns++; step((n + 1) % 3); }, 3800);
    // the script is read out one word at a time
    const rd = $$('[data-read] span', el); clearInterval(drawTool.rd);
    if (rd.length && UI.mo) { let w = 0; drawTool.rd = setInterval(() => { if (el.dataset.t !== id) return clearInterval(drawTool.rd); if (el.hidden || document.hidden) return; rd.forEach((x, j) => { x.className = j < w ? 'was' : j === w ? 'now' : ''; }); w = (w + 1) % (rd.length + 8); }, 300); }
    else rd.forEach((x) => { x.className = 'was'; });
    // the sample line types itself once
    const ln = $('[data-type]', el), full = ln && ln.dataset.type; clearInterval(drawTool.run);
    if (ln && UI.mo) { ln.textContent = ''; let i = 0; setTimeout(() => { clearInterval(drawTool.run); drawTool.run = setInterval(() => { if (el.dataset.t !== id || i >= full.length) return clearInterval(drawTool.run); ln.textContent = full.slice(0, ++i); }, 34); }, 900); }
  };

  // ---------- what credits cost: one row for each tool ----------
  $('#cre-r').innerHTML = TOOLS.map((t) => `<tr><th scope="row"><a class="tx" href="${Nav.url('tool-' + t.id)}">${t.n}</a></th><td>${t.cost}</td>${PLANS.map((p) => `<td>${UI.fmt(Math.floor(p.cr / t.cost))}</td>`).join('')}</tr>`).join('');
  $('#cre-h').innerHTML = `<th scope="col">Tool</th><th scope="col">Credits each</th>${PLANS.map((p) => `<th scope="col">${p.n}, ${UI.fmt(p.cr)} credits</th>`).join('')}`;
  $('#cre-p').innerHTML = PACKS.map((k, i) => UI.pack(k, i, `<a class="btn dark sm" href="/pricing">See top-ups</a>`)).join('');

  // ---------- which page is showing ----------
  let cur = '';
  // the Tools list in the header
  const dd = $('#nv-dd'), nb = $('#nv-b'); nb.insertAdjacentHTML('beforeend', icon('chevron-down'));
  dd.innerHTML = DIR.map(([name, gs]) => `<div><h3>${name}</h3>${TOOLS.filter((x) => gs.split(' ').includes(x.g)).map((x) => `<a href="${Nav.url(`tool-${x.id}`)}">${icon(x.i)}<span>${x.n}</span><small>${x.d}</small></a>`).join('')}</div>`).join('');
  const drop = (on) => { dd.hidden = !on; nb.setAttribute('aria-expanded', on); if (on) { nav.classList.remove('open'); $('.burger', nav).setAttribute('aria-expanded', 'false'); } };
  nb.addEventListener('click', (e) => { e.stopPropagation(); drop(dd.hidden); });
  document.addEventListener('click', (e) => { if (!dd.hidden && !e.target.closest('#nv-dd')) drop(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dd.hidden) { drop(false); nb.focus(); } });
  const parse = (k) => { if (k === 'top') return null; if (PAGE[k]) return { k, id: PAGE[k] }; const m = /^tool-([a-z0-9]+)$/.exec(k); if (m && tool(m[1])) return { k, id: 'pg-tool', tool: m[1] };
    if (/^maker-[a-z]+$/.test(k)) return { k: 'maker', id: 'pg-maker' }; if (/^post-\d+$/.test(k)) return { k: 'post', id: 'pg-post' };
    if (/^admin-[a-z]+$/.test(k)) return { k: 'admin', id: 'pg-admin' };
    if (/^result-\d+$/.test(k)) return { k: 'result', id: 'pg-app' };
    if (/^shared-\d+$/.test(k)) return { k: 'shared', id: 'pg-shared' };
    if (/^guide-[a-z]+$/.test(k)) return { k: 'guide', id: 'pg-guide' }; if (/^use-[a-z]+$/.test(k)) return { k: 'use', id: 'pg-use' };
    return { k: 'lost', id: 'pg-lost' }; };
  // account pages open after logging in; the API pages stay open to read
  const LOCKED = /^(dashboard|library|billing|account|team|voices|usage|invoices|invite|notifications|projects|change-plan|cancel-plan|brand|activity|safety|tickets|history|webhooks|result-\d+)$/;
  // the calculator and the credit cards are on the home page and also have a page each: one copy moves between them, so your numbers stay
  const MOVES = Object.fromEntries([['credits', 'credits'], ['calc', 'calc'], ['custom', 'mixer']].map(([id, node]) => { const el = document.getElementById(node), mark = document.createComment(id); el.before(mark); return [id, [el, mark]]; }));
  const show = () => {
    let h = Nav.key; if (h === 'app') return; // the studio opens over whatever page is showing
    if (NQ.user && (h === 'signup' || h === 'login')) { Nav.set('dashboard'); h = 'dashboard'; }
    if (!NQ.user && LOCKED.test(h)) { NQ.next = h === 'dashboard' ? {} : { page: h }; Nav.set('login'); h = 'login'; }
    const v = parse(h), k = v ? v.k : '', fresh = k !== cur; cur = k; window.NQview = k; Nav.page = h;
    Object.entries(MOVES).forEach(([id, [el, mark]]) => { const slot = k === id ? $(`#pg-${id} .slot`) : mark; if (k === id) slot.append(el); else if (mark.nextSibling !== el) mark.after(el); });
    if (fresh) { pages.forEach((p) => { p.hidden = !v || p.id !== v.id; }); home.hidden = !!v; site.classList.toggle('bare', BARE.includes(k)); site.classList.toggle('lt', PLAIN.includes(k) || !!(v && v.tool && 'sd'.includes(VAR[tool(v.tool).out]))); nav.classList.remove('open'); }
    drop(false); nb.classList.toggle('on', !!(v && v.tool)); $$('a', dd).forEach((a) => (a.getAttribute('href') === Nav.url(k) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (!['login', 'signup', 'forgot', 'reset', 'verify'].includes(k)) NQ.next = null;   // left the login pages: forget what was asked for
    if (v) {
      const el = document.getElementById(v.id); if (v.tool) drawTool(v.tool);
      dispatchEvent(new CustomEvent('nq:view', { detail: { k, fresh } }));
      if (fresh) { scrollTo({ top: 0, behavior: 'instant' }); UI.arrive(el); const h1 = $$('h1', el).find((x) => x.offsetParent); if (h1) h1.focus({ preventScroll: true }); }
      const on = Nav.url(k); links.forEach((l) => { const hit = l.getAttribute('href') === on; l.classList.toggle('on', hit); hit ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
    } else if (fresh) {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      links.forEach((l) => { l.classList.remove('on'); l.removeAttribute('aria-current'); }); scrollTo({ top: 0, behavior: 'instant' });
    }
    nav.classList.toggle('pin', scrollY > 60);
  };
  addEventListener('route', show); UI.show = show;   // first run comes from acct.js, once the account pages can answer
}
