// Group E, the account side: log in safety, support tickets, line history, webhooks, the API playground
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, gate } = UI, n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, NOTE = 'Preview only. Nothing is stored or sent.';
  const sw = (attr, on, label) => `<button class="sw" type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" ${attr}><i></i></button>`;
  const err = (i, msg) => { const e = $('#' + i.id + '-e'); i.setAttribute('aria-invalid', !!msg); e.hidden = !msg; e.textContent = msg; if (msg) i.focus(); return !msg; };
  const tagOf = (k, t) => `<em class="sf-tag ${k}">${t}</em>`;

  // ---------- log in safety ----------
  const S = NQ.safe = { on: false, step: 0, how: 'app', codes: ['4F7K-22QD', 'M9XA-71LP', 'T3RC-60HV', 'B8WN-15ZE', 'J2YS-94GU', 'K6DM-38TC'] };
  NQ.devices = [['laptop', 'Chrome on Windows', 'Lisbon, Portugal', 'Now', true], ['smartphone', 'Safari on iPhone', 'Lisbon, Portugal', '2 hours ago'], ['laptop', 'Firefox on Mac', 'Porto, Portugal', '6 days ago']].map(([i, n, w, t, me], id) => ({ id: id + 1, i, n, w, t, me: !!me }));
  const SEEN = [['Logged in', 'Chrome on Windows', 'Today, 09:12', true], ['Password changed', 'Chrome on Windows', '3 days ago', true], ['Log in stopped: wrong password, 3 times', 'Unknown browser', '5 days ago', false], ['Logged in', 'Safari on iPhone', '6 days ago', true]];
  const KEY = 'OMNI SAMP LEKE Y742';   // a made-up setup key, labelled as a sample wherever it shows
  const drawSafe = (run) => {
    if (!gate('sf')) return; const others = NQ.devices.filter((d) => !d.me).length;
    const steps = S.step === 1 ? `<div class="sf-st"><h3>How do you want to get your code?</h3><div class="seg lt" role="group" aria-label="Where the code comes from"><button type="button" data-sf="how" data-id="app" aria-pressed="${S.how === 'app'}">An authenticator app</button><button type="button" data-sf="how" data-id="mail" aria-pressed="${S.how === 'mail'}">An email to me</button></div><p>${S.how === 'app' ? 'Any authenticator app works. It gives a new six-digit code every thirty seconds, with no signal needed.' : 'We send a six-digit code to your email each time you log in on a new device.'}</p><div class="sf-a"><button class="btn glass sm" type="button" data-sf="stop">Cancel</button><button class="btn lime sm" type="button" data-sf="next">Continue</button></div></div>`
      : S.step === 2 ? `<form class="sf-st" id="f-sf" novalidate>${S.how === 'app' ? `<h3>Add this key to your app, then type the code it shows</h3><p class="sf-key"><code>${KEY}</code><span>Sample key, for the look of the page only</span></p>` : `<h3>Type the code from the email</h3><p>In this preview no email is sent.</p>`}<div class="fd"><label for="sf-code">Six-digit code</label><input id="sf-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-describedby="sf-code-e"><p class="fd-e" id="sf-code-e" hidden></p></div><p>Any six digits work here.</p><div class="sf-a"><button class="btn glass sm" type="button" data-sf="stop">Cancel</button><button class="btn lime sm" type="submit">Turn it on</button></div></form>` : '';
    $('#sf-v').innerHTML = `<section class="sf-top${S.on ? ' on' : ''} pv in"><div class="sf-hd"><div><h2>Two-step log in is ${S.on ? 'on' : 'off'}</h2><p>${S.on ? `A code from ${S.how === 'app' ? 'your authenticator app' : 'your email'} is asked for on every new device.` : 'With it on, a stolen password is not enough to get into your account.'}</p></div>${S.step ? '' : S.on ? `<button class="btn line sm" type="button" data-sf="off">Turn it off</button>` : `<button class="btn lime" type="button" data-sf="start">Turn it on</button>`}</div>${steps}
        ${S.on ? `<div class="sf-bk"><h3>Backup codes</h3><p>Each one works once if you lose your phone. Keep them somewhere safe.</p><ul>${S.codes.map((c) => `<li><code>${c}</code></li>`).join('')}</ul><div class="sf-a"><button class="btn line sm" type="button" data-sf="copy">${icon('copy')}Copy all six</button><span>Sample codes</span></div></div>` : ''}</section>
      <div class="sf-2"><section class="card pv in"><div class="sf-ch"><h2>Where you are logged in</h2>${others ? `<button class="btn line sm" type="button" data-sf="all">Log out everywhere else</button>` : ''}</div><ul class="sf-dv">${NQ.devices.map((d) => `<li>${icon(d.i)}<div><b>${d.n}</b><span>${d.w}, ${d.t.toLowerCase()}</span></div>${d.me ? tagOf('ok', 'This device') : `<button class="btn line sm" type="button" data-sf="out" data-id="${d.id}" aria-label="Log out ${d.n}">Log out</button>`}</li>`).join('')}</ul></section>
      <section class="card pv in" style="--d:1"><h2>Lately on your account</h2><ol class="sf-log">${SEEN.map(([what, where, when, ok]) => `<li class="${ok ? '' : 'bad'}"><b>${what}</b><span>${where}, ${when}</span></li>`).join('')}</ol><p class="fine">Not you? <a class="tx" href="/account">Change your password</a>, then log out everywhere else.</p></section></div>`;
    if (run) UI.arrive($('#sf-v'));
  };
  $('#ap-safety').addEventListener('click', (e) => { const b = e.target.closest('[data-sf]'); if (!b) return; const a = b.dataset.sf, id = b.dataset.id;
    if (a === 'start') { S.step = 1; drawSafe(); $('[data-sf="how"]').focus(); }
    else if (a === 'how') { S.how = id; drawSafe(); $(`[data-sf="how"][data-id="${id}"]`).focus(); }
    else if (a === 'next') { S.step = 2; drawSafe(); $('#sf-code').focus(); }
    else if (a === 'stop') { S.step = 0; drawSafe(); $('[data-sf="start"]').focus(); }
    else if (a === 'copy') UI.copy(S.codes.join('\n'), 'Six codes copied.');
    else if (a === 'off') UI.ask({ title: 'Turn off two-step log in?', lines: ['Your password alone will open the account again.', 'The backup codes stop working.'], yes: 'Turn it off', danger: true, note: NOTE, run: () => { S.on = false; drawSafe(); UI.toast('Two-step log in is off.'); $('[data-sf="start"]').focus(); } });
    else if (a === 'out') { const d = NQ.devices.find((x) => x.id === +id); NQ.devices.splice(NQ.devices.indexOf(d), 1); drawSafe(); UI.toast(`${d.n} is logged out.`); $('#ap-safety h1').focus(); }
    else if (a === 'all') UI.ask({ title: 'Log out everywhere else?', lines: [`${n2(NQ.devices.length - 1, 'other device')} will need your password again.`, 'This device stays logged in.'], yes: 'Log them out', note: NOTE, run: () => { NQ.devices = NQ.devices.filter((d) => d.me); drawSafe(); UI.toast('Only this device is logged in now.'); $('#ap-safety h1').focus(); } }); });
  $('#ap-safety').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#sf-code'); if (!err(i, /^\d{6}$/.test(i.value.trim()) ? '' : 'Enter the six digits.')) return; S.on = true; S.step = 0; drawSafe(); UI.toast('Two-step log in is on.'); UI.note({ kind: 'done', t: 'Two-step log in turned on', d: 'A code is now asked for on new devices.', href: '/login-safety', go: 'Open log in safety' }); $('.sf-top h2').setAttribute('tabindex', '-1'); $('.sf-top h2').focus(); });
  UI.draw.safety = drawSafe;

  // ---------- support tickets ----------
  const TOPICS = ['Billing or an invoice', 'A result looks wrong', 'My account', 'The API', 'Something else'];
  NQ.tix = [{ id: 3182, topic: TOPICS[1], st: 'answered', when: 'Yesterday', msgs: [['me', 'My upscaled picture came back blurry on the left side.'], ['us', 'Thanks for the report. That job hit an error half way, so we gave the 12 credits back. Trying again should give a clean result.']] }, { id: 3104, topic: TOPICS[0], st: 'closed', when: '2 weeks ago', msgs: [['me', 'Can I get an invoice with my company name?'], ['us', 'Yes. Add the name under Credits and billing and it shows on every invoice from then on.']] }];
  const TST = { open: ['warn', 'We are on it'], answered: ['ok', 'Answered'], closed: ['mut', 'Closed'] }; let tseq = 3190, topen = 3182;
  const drawTix = (run) => {
    if (!gate('tq')) return;
    $('#tq-l').innerHTML = NQ.tix.length ? NQ.tix.map((t, i) => `<li class="pv in" style="--d:${Math.min(i, 4)}"><button class="tq-h" type="button" data-tq="open" data-id="${t.id}" aria-expanded="${t.id === topen}" aria-controls="tq-${t.id}"><span><b>${esc(t.topic)}</b><small>#${t.id}, ${t.when.toLowerCase()}</small></span>${tagOf(...TST[t.st])}${icon('chevron-down')}</button>
      <div class="tq-b" id="tq-${t.id}"${t.id === topen ? '' : ' hidden'}><ol>${t.msgs.map(([from, m]) => `<li class="${from}"><span>${from === 'me' ? 'You' : 'Ai Omni Suite support'}</span><p>${esc(m)}</p></li>`).join('')}</ol>${t.st === 'closed' ? `<p class="fine">This one is closed. Start a new one if it comes back.</p>` : `<form data-tq-re="${t.id}" novalidate><label class="vh" for="tq-r${t.id}">Add to this conversation</label><textarea id="tq-r${t.id}" rows="2" maxlength="500" placeholder="Add a message" aria-describedby="tq-r${t.id}-e"></textarea><p class="fd-e" id="tq-r${t.id}-e" hidden></p><div><button class="btn line sm" type="button" data-tq="close" data-id="${t.id}">It is solved</button><button class="btn dark sm" type="submit">Send</button></div></form>`}</div></li>`).join('')
      : `<li class="none"><b>No tickets yet</b><p>Ask anything with the form. Most answers come within a working day.</p></li>`;
    if (run) UI.arrive($('#tq-l'));
  };
  $('#tq-topic').innerHTML = TOPICS.map((t) => `<option>${t}</option>`).join('');
  $('#ap-tickets').addEventListener('click', (e) => { const b = e.target.closest('[data-tq]'); if (!b) return; const id = +b.dataset.id, t = NQ.tix.find((x) => x.id === id);
    if (b.dataset.tq === 'open') { topen = topen === id ? 0 : id; drawTix(); $(`[data-tq="open"][data-id="${id}"]`).focus(); }
    else { t.st = 'closed'; drawTix(); UI.toast(`Ticket #${id} is closed.`); $(`[data-tq="open"][data-id="${id}"]`).focus(); } });
  $('#ap-tickets').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target;
    if (f.id === 'f-tq') { const m = $('#tq-msg'); if (!err(m, m.value.trim().length >= 10 ? '' : 'Write a few words so we know how to help.')) return;
      NQ.tix.unshift({ id: ++tseq, topic: $('#tq-topic').value, st: 'open', when: 'Just now', msgs: [['me', m.value.trim()]] }); topen = tseq; f.reset(); drawTix(); UI.toast(`Ticket #${tseq} is open.`); $(`[data-tq="open"][data-id="${tseq}"]`).focus(); return; }
    const id = +f.dataset.tqRe, m = $('#tq-r' + id); if (!err(m, m.value.trim().length >= 2 ? '' : 'Write a message first.')) return;
    const t = NQ.tix.find((x) => x.id === id); t.msgs.push(['me', m.value.trim()]); t.st = 'open'; drawTix(); UI.toast('Message added.'); $('#tq-r' + id).focus(); });
  UI.draw.tickets = drawTix;

  // ---------- line history ----------
  NQ.lines = [['txt2img', 'Ceramic mug on a linen cloth, morning window light', 0], ['txt2vid', 'Slow push in on a lighthouse at dusk, waves below', 0], ['tts', 'Thanks for calling. We open at nine tomorrow.', 0], ['txt2img', 'Paper lanterns over a narrow street, light rain', 1], ['music', 'Calm piano with soft rain, twenty seconds', 1], ['img2vid', 'The steam rises and the cup turns slowly', 1], ['txt23d', 'Low stool with three legs, pale wood', 4], ['txt2img', 'Flat lay of spring vegetables on a marble counter', 6], ['stt', 'Meeting recording, forty minutes, two speakers', 9]].map(([t, p, day], id) => ({ id: id + 1, t, p, day, pin: id === 3 }));
  const DAY = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : 'Earlier'), HG = [['all', 'All'], ['Image', 'Pictures'], ['Video', 'Video'], ['Voice', 'Voice'], ['Music', 'Music'], ['3D', '3D'], ['pin', 'Pinned']]; let hq = '', hf = 'all';
  const drawLines = (run) => {
    if (!gate('lh')) return;
    $('#lh-f').innerHTML = HG.map(([k, n]) => `<button type="button" data-lh="f" data-id="${k}" aria-pressed="${k === hf}">${n}</button>`).join('');
    const list = NQ.lines.filter((x) => (hf === 'all' || (hf === 'pin' ? x.pin : tool(x.t).g === hf)) && (!hq || x.p.toLowerCase().includes(hq)));
    $('#lh-n').textContent = n2(list.length, 'line'); $('[data-lh="clear"]').hidden = !NQ.lines.length; let last = '';
    $('#lh-l').innerHTML = list.length ? list.map((x) => { const t = tool(x.t), d = DAY(x.day), head = d !== last; last = d;
      return `${head ? `<li class="lh-d"><h2>${d}</h2></li>` : ''}<li class="lh-r${x.pin ? ' pin' : ''}">${icon(t.i)}<div><p>${esc(x.p)}</p><span>${t.n}, ${cr(t.cost)}</span></div><div class="lh-a"><button class="rnd" type="button" data-lh="pin" data-id="${x.id}" aria-pressed="${x.pin}" aria-label="${x.pin ? 'Unpin' : 'Pin'} this line">${icon('bookmark')}</button><button class="rnd" type="button" data-lh="copy" data-id="${x.id}" aria-label="Copy this line">${icon('copy')}</button><button class="rnd" type="button" data-lh="rm" data-id="${x.id}" aria-label="Remove this line">${icon('trash')}</button><a class="btn dark sm" href="/studio" data-tool="${x.t}" data-line="${esc(x.p)}">Use again</a></div></li>`; }).join('')
      : `<li class="none"><b>${NQ.lines.length ? 'No line matches' : 'No lines yet'}</b><p>${NQ.lines.length ? 'Try a shorter word, or another filter.' : 'Every line you run in the studio is kept here so you can use it again.'}</p>${NQ.lines.length ? '' : '<a class="btn lime" href="/studio">Open the studio</a>'}</li>`;
    if (run) UI.arrive($('#lh-l'));
  };
  $('#ap-history').addEventListener('input', (e) => { if (e.target.id === 'lh-q') { hq = e.target.value.trim().toLowerCase(); drawLines(); } });
  $('#ap-history').addEventListener('click', (e) => { const b = e.target.closest('[data-lh]'); if (!b) return; const a = b.dataset.lh, id = b.dataset.id, x = NQ.lines.find((v) => v.id === +id);
    if (a === 'f') { hf = id; drawLines(); $(`[data-lh="f"][data-id="${id}"]`).focus(); }
    else if (a === 'copy') UI.copy(x.p, 'Line copied.');
    else if (a === 'pin') { x.pin = !x.pin; drawLines(); const f = $(`[data-lh="pin"][data-id="${id}"]`); (f || $('#ap-history h1')).focus(); }
    else if (a === 'rm') { const i = NQ.lines.indexOf(x); NQ.lines.splice(i, 1); drawLines(); UI.toast('Line removed.', 'Undo', () => { NQ.lines.splice(i, 0, x); drawLines(); }); $('#ap-history h1').focus(); }
    else UI.ask({ title: 'Clear your line history?', lines: [`${n2(NQ.lines.length, 'line')} will be removed from this list.`, 'Your results stay in the Library.'], yes: 'Clear the history', danger: true, note: NOTE, run: () => { NQ.lines = []; drawLines(); UI.toast('History cleared.'); $('#ap-history h1').focus(); } }); });
  UI.draw.history = drawLines;

  // ---------- webhooks ----------
  const EV = [['result.ready', 'A result is ready'], ['result.failed', 'A result failed'], ['credits.low', 'Credits are running low'], ['plan.changed', 'The plan changed']];
  NQ.hooks = [{ id: 1, url: 'https://shop.example/hooks/ai-omni-suite', ev: ['result.ready', 'result.failed'], on: true, tail: '9f2c' }];
  const SENT = [['result.ready', 200, '4 minutes ago'], ['result.ready', 200, '1 hour ago'], ['result.failed', 500, '3 hours ago'], ['credits.low', 200, 'Yesterday']].map(([ev, code, when], id) => ({ id: id + 1, ev, code, when })); let wseq = 4;
  const drawHooks = (run) => {
    if (!gate('wk')) return;
    $('#wk-l').innerHTML = NQ.hooks.length ? NQ.hooks.map((h) => `<li class="pv in${h.on ? '' : ' idle'}"><div class="wk-u"><code>${esc(h.url)}</code>${sw(`data-wk="on" data-id="${h.id}"`, h.on, 'This address is on')}</div><p>${h.ev.map((k) => `<span>${EV.find((x) => x[0] === k)[1]}</span>`).join('')}</p><div class="wk-s"><span>Signing secret</span><code>whsec &bull;&bull;&bull;&bull; ${h.tail}</code></div><div class="wk-a"><button class="btn line sm" type="button" data-wk="test" data-id="${h.id}"${h.on ? '' : ' disabled'}>${icon('send')}Send a test</button><button class="btn line sm" type="button" data-wk="roll" data-id="${h.id}">New secret</button><button class="rnd" type="button" data-wk="rm" data-id="${h.id}" aria-label="Remove this address">${icon('trash')}</button></div></li>`).join('')
      : `<li class="none"><b>No address yet</b><p>Add one and Ai Omni Suite tells your server the moment something happens.</p></li>`;
    $('#wk-ev').innerHTML = EV.map(([k, n], i) => `<label><input type="checkbox" name="ev" value="${k}"${i < 2 ? ' checked' : ''}><span>${n}</span></label>`).join('');
    $('#wk-d').innerHTML = SENT.map((s) => `<li><code>${s.ev}</code><span>${s.when}</span>${tagOf(s.code === 200 ? 'ok' : 'bad', s.code === 200 ? 'Got it, 200' : 'Failed, 500')}${s.code === 200 ? '<i></i>' : `<button class="btn line sm" type="button" data-wk="again" data-id="${s.id}">Send again</button>`}</li>`).join('');
    if (run) UI.arrive($('#wk-l'));
  };
  $('#ap-webhooks').addEventListener('click', (e) => { const b = e.target.closest('[data-wk]'); if (!b) return; const a = b.dataset.wk, id = +b.dataset.id, h = NQ.hooks.find((x) => x.id === id);
    if (a === 'on') { h.on = !h.on; drawHooks(); $(`[data-wk="on"][data-id="${id}"]`).focus(); }
    else if (a === 'test') { SENT.unshift({ id: ++wseq, ev: 'result.ready', code: 200, when: 'Just now' }); drawHooks(); UI.toast('Test sent. In this preview nothing leaves the page.'); }
    else if (a === 'again') { const s = SENT.find((x) => x.id === id); s.code = 200; s.when = 'Just now'; drawHooks(); UI.toast('Sent again, and it went through.'); $('#ap-webhooks h1').focus(); }
    else if (a === 'roll') UI.ask({ title: 'Make a new signing secret?', lines: ['The old secret stops working right away.', 'In the real product the new one is shown once, and only its last four characters afterwards.'], yes: 'Make a new secret', note: NOTE, run: () => { h.tail = (Math.random().toString(16) + '0000').slice(2, 6); drawHooks(); UI.toast('New secret made.'); $(`[data-wk="roll"][data-id="${id}"]`).focus(); } });
    else UI.ask({ title: 'Remove this address?', lines: [`<code>${esc(h.url)}</code>`, 'Ai Omni Suite stops sending events to it.'], yes: 'Remove it', danger: true, note: NOTE, run: () => { NQ.hooks.splice(NQ.hooks.indexOf(h), 1); drawHooks(); UI.toast('Address removed.'); $('#ap-webhooks h1').focus(); } }); });
  $('#f-wk').addEventListener('submit', (e) => { e.preventDefault(); const u = $('#wk-url'), ev = $$('[name="ev"]:checked', e.target).map((c) => c.value);
    if (!err(u, /^https:\/\/[^\s/]+\.[^\s]+$/.test(u.value.trim()) ? (ev.length ? '' : 'Pick at least one event.') : 'Enter an address that starts with https://')) return;
    NQ.hooks.push({ id: ++wseq, url: u.value.trim(), ev, on: true, tail: (Math.random().toString(16) + '0000').slice(2, 6) }); u.value = ''; drawHooks(); UI.toast('Address added.'); $('#ap-webhooks h1').focus(); });
  UI.draw.webhooks = drawHooks;

  // ---------- API playground ----------
  const OPT = { image: ['Size', ['1024 by 1024', '1536 by 1024', '1024 by 1536']], video: ['Length', ['5 seconds', '8 seconds']], voice: ['Voice', ['Warm, low', 'Bright, quick', 'Calm, slow']], music: ['Length', ['10 seconds', '20 seconds', '30 seconds']] };
  const P = { t: 'txt2img', line: '', opt: 0, tab: 'req', busy: false, out: null }, slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const body = () => { const t = tool(P.t), o = OPT[t.out], obj = { tool: P.t, line: P.line || t.ex || 'Write a line', ...(o ? { [slug(o[0])]: slug(o[1][P.opt] || o[1][0]) } : {}) }; return JSON.stringify(obj, null, 2); };
  const req = () => `curl https://api.aiomnisuite.example/v1/results \\\n  -H "Authorization: Bearer YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '${body().replace(/\n/g, '\n  ')}'`;
  const drawPlay = (run) => {
    if (!gate('pgd')) return; const t = tool(P.t), o = OPT[t.out];
    if (run || !$('#pgd-tool').options.length) { $('#pgd-tool').innerHTML = TOOLS.map((x) => `<option value="${x.id}"${x.id === P.t ? ' selected' : ''}>${x.n}</option>`).join(''); $('#pgd-line').value = P.line; }
    $('#pgd-line').placeholder = t.ex || 'Write one line';
    $('#pgd-o').innerHTML = o ? `<span class="pgd-lb" id="pgd-ol">${o[0]}</span><div class="chips" role="group" aria-labelledby="pgd-ol">${o[1].map((n, i) => `<button type="button" data-pgd="opt" data-id="${i}" aria-pressed="${i === P.opt}">${n}</button>`).join('')}</div>` : '';
    $('#pgd-c').innerHTML = `<b>${cr(t.cost)}</b><span>for one call to ${t.n}</span>`;
    $('#pgd-t').innerHTML = [['req', 'Request'], ['res', 'Response']].map(([k, n]) => `<button type="button" data-pgd="tab" data-id="${k}" aria-pressed="${k === P.tab}">${n}</button>`).join('');
    $('#pgd-x').textContent = P.tab === 'req' ? req() : P.busy ? 'Waiting for an answer…' : P.out || 'Press Send to see what comes back.';
    const b = $('#pgd-go'); b.disabled = P.busy; $('span', b).textContent = P.busy ? 'Sending' : 'Send the request';
    if (run) UI.arrive($('#pgd-in'));
  };
  const play = $('#ap-playground');
  play.addEventListener('change', (e) => { if (e.target.id === 'pgd-tool') { P.t = e.target.value; P.opt = 0; P.out = null; drawPlay(); } });
  play.addEventListener('input', (e) => { if (e.target.id === 'pgd-line') { P.line = e.target.value; if (P.tab === 'req') $('#pgd-x').textContent = req(); } });
  play.addEventListener('click', (e) => { const b = e.target.closest('[data-pgd]'); if (!b) return; const a = b.dataset.pgd;
    if (a === 'copy') return UI.copy($('#pgd-x').textContent, 'Copied.');
    if (a === 'opt') P.opt = +b.dataset.id; else P.tab = b.dataset.id; drawPlay(); $(`[data-pgd="${a}"][data-id="${b.dataset.id}"]`).focus(); });
  $('#f-pgd').addEventListener('submit', (e) => { e.preventDefault(); if (P.busy) return; const t = tool(P.t); P.busy = true; P.tab = 'res'; drawPlay();
    setTimeout(() => { P.busy = false; P.out = JSON.stringify({ id: 'res_' + (Math.random().toString(36) + '000000').slice(2, 10), status: 'queued', tool: P.t, credits: t.cost, result_url: null, note: 'Sample answer. Nothing was made.' }, null, 2); drawPlay(); UI.toast('Sample answer shown. No credits were used.'); $('#pgd-x').parentNode.focus(); }, calm ? 0 : 1100); });
  UI.draw.playground = drawPlay;
}
