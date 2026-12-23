// Groups E and F, the public side: a maker's page, one news post, integrations, careers, press kit, site map, unsubscribe, emails
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI, n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, view = (k, fn) => addEventListener('nq:view', (e) => { if (e.detail.k === k) fn(e.detail); });
  const arrow = icon('arrow-up-right');

  // ---------- a maker's page ----------
  const MAKERS = { mira: { n: 'Mira Solis', what: 'Product pictures for small shops', hue: 'var(--lime)', ink: 'var(--k)', since: 'March', lines: [['txt2img', 'Halved lemons on cobalt tiles, hard midday sun, seen from above'], ['txt2img', 'Bonsai in a black pot on a white cube, pink backdrop'], ['img2img', 'Same marbles on a mirror floor in a dark room'], ['cutout', 'Glass bottle lifted off its background, soft shadow kept']] },
    otto: { n: 'Otto Brandt', what: 'Short films, mostly weather', hue: 'var(--blue)', ink: '#fff', since: 'January', lines: [['txt2vid', 'Lonely desert petrol station at dusk, the lights come on, camera holds still'], ['img2vid', 'A wave breaks over the lighthouse and the spray drifts left'], ['txt2vid', 'One sailboat crossing clear shallow water, seen from straight above']] },
    juno: { n: 'Juno Park', what: 'Voices and music for radio ads', hue: 'var(--k)', ink: '#fff', since: 'May', lines: [['tts', 'Three colours. One weekend. The spring sale starts Friday.'], ['music', 'Slow synth pad for a night drive, no drums'], ['tts', 'Welcome back. Tonight we follow the river to the sea.'], ['music', 'Warm guitar and soft drums, ten seconds']] } };
  NQ.follow = new Set();
  const drawMaker = () => { const id = Nav.key.slice(6), m = MAKERS[id]; if (!m) return Nav.swap('/explore');
    const main = $('#pg-maker'), top = {}; m.lines.forEach(([t]) => { top[tool(t).n] = (top[tool(t).n] || 0) + 1; }); const on = NQ.follow.has(id);
    main.style.setProperty('--hue', m.hue); main.style.setProperty('--ink', m.ink); $('#mkr-h').textContent = m.n; $('#mkr-v').innerHTML = id === 'mira' && UI.badge ? UI.badge('ok', 'Verified maker', 'badge-check') : ''; document.title = `${m.n} | Made with Ai Omni Suite`;
    $('#mkr-i').textContent = m.n.split(' ').map((w) => w[0]).join(''); $('#mkr-w').textContent = m.what;
    $('#mkr-f').innerHTML = `<button class="btn ${on ? 'line' : 'dark'}" type="button" data-mkr="follow" aria-pressed="${on}">${on ? 'Following' : 'Follow'}</button><button class="btn line" type="button" data-mkr="copy">${icon('link')}Copy the link</button>`;
    $('#mkr-n').innerHTML = [[m.lines.length, 'shared results'], [Object.keys(top).sort((a, b) => top[b] - top[a])[0], 'used most'], [m.since, 'sharing since']].map(([v, k]) => `<li><b>${v}</b><span>${k}</span></li>`).join('');
    $('#mkr-l').innerHTML = m.lines.map(([t, line], i) => { const x = tool(t); return `<li class="pv in" style="--d:${i % 4}"><span>${icon(x.i)}${x.n}</span><blockquote>${esc(line)}</blockquote><a class="btn dark sm" href="/studio" data-tool="${t}" data-line="${esc(line)}">Start from this line${arrow}</a><em>${cr(x.cost)}</em></li>`; }).join('');
    $('#mkr-o').innerHTML = Object.entries(MAKERS).filter(([k]) => k !== id).map(([k, o]) => `<a href="${Nav.url(`maker-${k}`)}"><i style="background:${o.hue};color:${o.ink}">${o.n.split(' ').map((w) => w[0]).join('')}</i><span><b>${o.n}</b>${o.what}</span>${arrow}</a>`).join(''); };
  view('maker', drawMaker);
  $('#pg-maker').addEventListener('click', (e) => { const b = e.target.closest('[data-mkr]'); if (!b) return; const id = Nav.key.slice(6);
    if (b.dataset.mkr === 'copy') return UI.copy(`aiomnisuite.example/maker/${id}`, 'Link copied. The address is an example.');
    NQ.follow.has(id) ? NQ.follow.delete(id) : NQ.follow.add(id); drawMaker(); UI.toast(NQ.follow.has(id) ? `You follow ${MAKERS[id].n}.` : 'Unfollowed.'); $('[data-mkr="follow"]').focus(); });
  const strip = document.createElement('section'); strip.className = 'wrap mkr-s'; strip.innerHTML = `<h2>People who share</h2><p>Sample profiles, to show how a maker's page looks.</p><nav aria-label="Makers">${Object.entries(MAKERS).map(([k, o]) => `<a href="${Nav.url(`maker-${k}`)}"><i style="background:${o.hue};color:${o.ink}">${o.n.split(' ').map((w) => w[0]).join('')}</i><span><b>${o.n}</b>${o.what}</span>${arrow}</a>`).join('')}</nav>`;
  $('#pg-explore').appendChild(strip);

  // ---------- one news post ----------
  const MORE = [
    ['Every result now has a page of its own, with the line that made it, the versions you tried, and buttons to send it on to the next tool.', 'Before this, a result was only a tile in the Library. Now you can link to one, come back to it, and see what it cost.', 'library', 'Open the Library'],
    ['Buying a plan or a top-up goes through one checkout page, and Account keeps your details, emails and password in one place.', 'The terms, privacy, refund and cookie pages are written in plain words, with a short version at the top of each.', 'plans', 'See the plans'],
    ['Each tool page has its own sample pictures now, so you never see the same sample twice while looking around.', 'The pictures were made for the page they sit on: a product shot for the cut-out tool, a moving scene for video.', 'all-tools', 'See all tools'],
    ['The big slider on the home page loads the next picture before it moves, then changes in one move.', 'Earlier it could flash for a moment between slides on slower connections.', 'top', 'Go to the home page'],
    ['All fourteen tools have a page that says what the tool needs, what it costs, and gives lines to start from.', 'The pages do not all look the same. Each one is laid out around what that tool makes.', 'all-tools', 'See all tools'],
    ['On tall screens the sign up form used to stretch from top to bottom. It now keeps its own height and sits in the middle.', 'Nothing else about signing up changed.', 'signup', 'Open sign up'],
    ['The first version: a home page, pricing, and a studio that plays prepared samples so you can feel how it will work.', 'Everything since has been built on top of these three.', 'app', 'Open the studio'],
  ];
  const TAG = { new: 'New', better: 'Improved', fixed: 'Fixed' };
  view('post', () => { const N = UI.NEWS, i = +Nav.key.slice(5) - 1, p = N[i]; if (!p) return Nav.swap('/news'); const [tag, ver, h, d] = p, m = MORE[i] || [d, '', 'news', 'All news'];
    $('#pst-h').textContent = h; document.title = `${h} | Ai Omni Suite`; $('#pst-m').innerHTML = `<span class="tg ${tag}">${TAG[tag]}</span><span>${ver}</span>`; $('#pst-d').textContent = d;
    $('#pst-b').innerHTML = `<p>${m[0]}</p>${m[1] ? `<p>${m[1]}</p>` : ''}<a class="btn dark arr" href="${Nav.url(m[2])}">${m[3]}<i>${arrow}</i></a>`;
    $('#pst-n').innerHTML = [[i - 1, 'Newer'], [i + 1, 'Older']].map(([j, l]) => (N[j] ? `<a href="${Nav.url(`post-${j + 1}`)}"><small>${l}</small><b>${N[j][2]}</b></a>` : '<span></span>')).join(''); });

  // ---------- integrations ----------
  const ADDR = 'https://mcp.aiomnisuite.example/mcp';
  const WAYS = [['claude', 'Claude', 'Ask for a picture, a clip or a voice in the middle of a conversation.', ['Open Settings, then Connectors.', 'Choose Add custom connector.', 'Paste the address and log in to Ai Omni Suite.'], ADDR],
    ['code', 'Claude Code', 'Make the pictures and sounds a project needs without leaving the terminal.', ['Run the command once.', 'Log in when the browser opens.', 'Ask for what you need by name.'], `claude mcp add --transport http ai-omni-suite ${ADDR}`],
    ['cursor', 'Cursor', 'Fill a design with real pictures while you build it.', ['Open .cursor/mcp.json in the project.', 'Add the block below.', 'Restart the editor and log in.'], `{\n  "mcpServers": {\n    "ai-omni-suite": { "url": "${ADDR}" }\n  }\n}`],
    ['any', 'Any MCP client', 'Anything that speaks MCP over HTTP can use the same address.', ['Add a server with the address below.', 'Send your API key as a bearer token.', 'List the tools and call one.'], `${ADDR}\nAuthorization: Bearer YOUR_KEY`],
    ['api', 'Your own code', 'One request in, one result out, from any language.', ['Make a key on the API page.', 'Send a line to the results address.', 'Wait for the webhook, or ask again.'], `curl https://api.aiomnisuite.example/v1/results \\\n  -H "Authorization: Bearer YOUR_KEY" \\\n  -d '{"tool":"txt2img","line":"A red kite over a grey sea"}'`]];
  let way = 'claude';
  const drawWays = () => { const w = WAYS.find((x) => x[0] === way);
    $('#itg-t').innerHTML = WAYS.map(([k, n]) => `<button type="button" role="tab" id="itg-t-${k}" aria-selected="${k === way}" aria-controls="itg-p" tabindex="${k === way ? 0 : -1}" data-itg="${k}">${n}</button>`).join('');
    $('#itg-p').setAttribute('aria-labelledby', 'itg-t-' + way);
    $('#itg-p').innerHTML = `<div><h2>${w[1]}</h2><p>${w[2]}</p><ol>${w[3].map((s) => `<li>${s}</li>`).join('')}</ol></div><div class="itg-c"><pre tabindex="0" id="itg-x">${esc(w[4])}</pre><button class="btn lime sm" type="button" data-itg-copy>${icon('copy')}Copy</button></div>`; };
  const itg = $('#pg-integrations');
  itg.addEventListener('click', (e) => { const b = e.target.closest('[data-itg], [data-itg-copy]'); if (!b) return; if (b.dataset.itg) { way = b.dataset.itg; drawWays(); $('#itg-t-' + way).focus(); } else UI.copy($('#itg-x').textContent, 'Copied.'); });
  $('#itg-t').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = WAYS.findIndex((x) => x[0] === way); way = WAYS[(i + d + WAYS.length) % WAYS.length][0]; drawWays(); $('#itg-t-' + way).focus(); });
  $('#itg-g').innerHTML = ['Image', 'Video', 'Voice', 'Music', '3D'].map((g) => `<li><b>${g === 'Image' ? 'Pictures' : g}</b>${TOOLS.filter((t) => t.g === g).map((t) => `<a href="${Nav.url(`tool-${t.id}`)}">${icon(t.i)}${t.n}</a>`).join('')}</li>`).join('');
  drawWays();

  // ---------- careers ----------
  const ROLES = [['Product engineer', 'Engineering', 'Remote', 'Builds the studio people use every day, from the first sketch to the last pixel.', ['You have shipped an app people pay for', 'You care how a slow connection feels', 'You write as clearly as you code']],
    ['Designer for the studio', 'Design', 'Remote', 'Owns how fourteen very different tools feel like one calm place.', ['You can show work that is in real hands', 'You prototype your own ideas', 'You cut more than you add']],
    ['Support lead', 'Support', 'Remote, European hours', 'Answers the people who use Ai Omni Suite, and turns what they say into fixes.', ['You have run a support inbox before', 'You explain money matters kindly', 'You notice the same question twice']]];
  let role = -1;
  const drawRoles = () => { $('#crr-l').innerHTML = ROLES.map(([n, team, where, d, need], i) => `<li class="pv in${i === role ? ' on' : ''}" style="--d:${i}"><button type="button" data-crr="${i}" aria-expanded="${i === role}" aria-controls="crr-${i}"><b>${n}</b><span>${team}</span><span>${where}</span>${icon('plus')}</button><div id="crr-${i}"${i === role ? '' : ' hidden'}><p>${d}</p><ul>${need.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul><a class="btn dark sm" href="/contact">Write to us about this role</a></div></li>`).join(''); };
  $('#pg-careers').addEventListener('click', (e) => { const b = e.target.closest('[data-crr]'); if (!b) return; const i = +b.dataset.crr; role = role === i ? -1 : i; drawRoles(); $(`[data-crr="${i}"]`).focus(); });
  drawRoles();

  // ---------- press kit ----------
  const INK = [['Black', '#0b0b0c', '#fff'], ['Lime', '#d4f35a', '#0b0b0c'], ['Blue', '#1f6fe5', '#fff'], ['Page', '#f2f2ef', '#0b0b0c']], cs = getComputedStyle(document.documentElement);
  [['--k', 0], ['--lime', 1], ['--blue', 2], ['--page', 3]].forEach(([v, i]) => { const x = cs.getPropertyValue(v).trim(); if (/^#[0-9a-f]{3,8}$/i.test(x)) INK[i][1] = x; });
  const ABOUT = ['Ai Omni Suite is an AI studio that makes pictures, video, voice, music and 3D from one line.', 'Ai Omni Suite is an AI studio with fourteen tools in one place and one balance of credits. Write one line, pick a tool, and get a picture, a clip, a voice, a piece of music or a 3D object back.'];
  $('#prs-c').innerHTML = INK.map(([n, hex, ink]) => `<li><button type="button" data-prs="${hex}" style="background:${hex};color:${ink}" aria-label="Copy ${n}, ${hex}"><b>${n}</b><span>${hex.toUpperCase()}</span>${icon('copy')}</button></li>`).join('');
  $('#prs-a').innerHTML = ABOUT.map((t, i) => `<li><small>${i ? 'In two sentences' : 'In one sentence'}</small><p>${t}</p><button class="btn line sm" type="button" data-prs-t="${i}">${icon('copy')}Copy</button></li>`).join('');
  $('#pg-press').addEventListener('click', (e) => { const b = e.target.closest('[data-prs], [data-prs-t]'); if (!b) return; b.dataset.prs ? UI.copy(b.dataset.prs.toUpperCase(), `${b.dataset.prs.toUpperCase()} copied.`) : UI.copy(ABOUT[+b.dataset.prsT], 'Text copied.'); });

  // ---------- site map ----------
  const MAP = [['Start', [['top', 'Home'], ['plans', 'Pricing'], ['custom', 'Build your own plan'], ['credits', 'How credits work'], ['calc', 'Credit calculator'], ['compare', 'Compare'], ['sales', 'Bigger teams'], ['signup', 'Create an account'], ['login', 'Log in']]], ['Tools', TOOLS.map((t) => ['tool-' + t.id, t.n])],
    ['Learn', [['all-tools', 'All tools'], ['uses', 'Use cases'], ['guides', 'Guides'], ['templates', 'Presets'], ['gallery', 'Gallery'], ['explore', 'Made with Ai Omni Suite'], ['help', 'Questions']]],
    ['Build', [['integrations', 'Integrations'], ['docs', 'API docs'], ['status', 'Status'], ['security', 'Security'], ['pieces', 'Interface pieces']]], ['Company', [['security', 'Security'], ['about', 'About'], ['news', "What's new"], ['careers', 'Careers'], ['press', 'Press kit'], ['affiliate', 'Affiliates'], ['contact', 'Contact'], ['emails', 'Emails we send']]],
    ['Your account', [['dashboard', 'Dashboard'], ['library', 'Library'], ['activity', 'Activity'], ['history', 'Line history'], ['billing', 'Credits and billing'], ['account', 'Account'], ['safety', 'Log in safety'], ['tickets', 'Support tickets'], ['api', 'API'], ['webhooks', 'Webhooks'], ['playground', 'API playground']]],
    ['Small print', [['terms', 'Terms'], ['privacy', 'Privacy'], ['refunds', 'Refunds'], ['delivery', 'Delivery and cancellation'], ['disclaimer', 'Disclaimers'], ['rules', 'Acceptable use'], ['cookies', 'Cookies'], ['licence', 'Licence'], ['accessibility', 'Accessibility'], ['dpa', 'Data processing']]]].map(([h, l]) => [h, l.filter(([k]) => !Nav.off(k))]).filter(([, l]) => l.length > 1);
  $('#smp-g').innerHTML = MAP.map(([h, links]) => `<section><h2>${h}<span>${links.length}</span></h2><ul>${links.map(([k, n]) => `<li><a href="${Nav.url(k)}">${n}</a></li>`).join('')}</ul></section>`).join('');
  $('#smp-n').textContent = `${MAP.reduce((n, g) => n + g[1].length, 0)} pages, in ${MAP.length} groups.`;

  // ---------- unsubscribe ----------
  const KINDS = [['news', 'Product news', 'New tools and changes, about once a month'], ['tips', 'Tips', 'Short ideas for better lines'], ['low', 'Credit reminders', 'When your credits are nearly gone']];
  const U = { on: { news: true, tips: true, low: true }, done: false };
  const drawUnsub = () => { const any = Object.values(U.on).some(Boolean);
    $('#usb-b').innerHTML = U.done ? `<div class="usb-ok"><i>${icon('check')}</i><h2 tabindex="-1">${any ? 'Saved' : 'You are unsubscribed'}</h2><p>${any ? `You still get: ${KINDS.filter(([k]) => U.on[k]).map(([, n]) => n.toLowerCase()).join(', ')}.` : 'No more emails like these. Receipts and password emails still arrive, because your account needs them.'}</p><div><button class="btn line" type="button" data-usb="back">Change this</button><a class="btn dark" href="/">Go to Ai Omni Suite</a></div></div>`
      : `<ul>${KINDS.map(([k, n, d]) => `<li><div><b id="usb-${k}">${n}</b><span>${d}</span></div><button class="sw" type="button" role="switch" aria-checked="${U.on[k]}" aria-labelledby="usb-${k}" data-usb="flip" data-id="${k}"><i></i></button></li>`).join('')}</ul><div class="usb-a"><button class="btn line" type="button" data-usb="none">Turn all of them off</button><button class="btn dark" type="button" data-usb="save">Save</button></div>`; };
  $('#pg-unsubscribe').addEventListener('click', (e) => { const b = e.target.closest('[data-usb]'); if (!b) return; const a = b.dataset.usb;
    if (a === 'flip') { U.on[b.dataset.id] = !U.on[b.dataset.id]; drawUnsub(); return $(`[data-usb="flip"][data-id="${b.dataset.id}"]`).focus(); }
    if (a === 'none') KINDS.forEach(([k]) => { U.on[k] = false; }); U.done = a !== 'back'; drawUnsub(); (U.done ? $('.usb-ok h2') : $('[data-usb="flip"]')).focus(); });
  view('unsubscribe', (d) => { if (d.fresh) { U.done = false; drawUnsub(); } }); drawUnsub();

  // ---------- emails we send ----------
  let mail = 'welcome', narrow = false;
  const drawMail = () => { const m = AD.MAILS.find((x) => x.id === mail);
    $('#eml-l').innerHTML = AD.MAILS.map((x) => `<li><button type="button" data-eml="${x.id}"${x.id === mail ? ' aria-current="true"' : ''}><b>${x.n}</b><span>${x.when}</span></button></li>`).join('');
    $('#eml-w').innerHTML = [[0, 'Laptop'], [1, 'Phone']].map(([v, n]) => `<button type="button" data-eml-w="${v}" aria-pressed="${!!v === narrow}">${n}</button>`).join('');
    $('#eml-v').className = 'eml-v' + (narrow ? ' sm' : ''); $('#eml-v').innerHTML = AD.letter(m); $('#eml-k').textContent = m.must ? 'Always sent, because the account needs it.' : 'You can turn this one off in Account.'; };
  $('#pg-emails').addEventListener('click', (e) => { const b = e.target.closest('[data-eml], [data-eml-w]'); if (!b) return;
    if (b.dataset.eml) { mail = b.dataset.eml; drawMail(); $(`[data-eml="${mail}"]`).focus(); } else { narrow = b.dataset.emlW === '1'; drawMail(); $(`[data-eml-w="${b.dataset.emlW}"]`).focus(); } });
  view('emails', drawMail); drawMail();
}
