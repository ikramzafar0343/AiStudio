// Sign up, log in and the signed-in pages: dashboard, library, credits and billing
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { fmt, esc } = UI, app = $('#pg-app'), plan = (id = NQ.plan) => planOf(id);
  const cr = (n) => `${fmt(n)} credit${n === 1 ? '' : 's'}`;

  // ---------- the message strip and the two dialogs ----------
  const strip = $('#toast'); let st = 0;
  const toast = (msg, act, fn) => {
    strip.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button">${act}</button>` : ''}`;
    if (act) strip.lastChild.onclick = () => { strip.classList.remove('on'); fn(); };
    strip.classList.add('on'); clearTimeout(st); st = setTimeout(() => strip.classList.remove('on'), act ? 7000 : 3600);
  };
  const dgOk = $('#dg-ok'), shut = icon('x');
  dgOk.addEventListener('click', (e) => { if (e.target === dgOk || e.target.closest('[data-close]')) dgOk.close(); });
  const ask = ({ title, lines, yes, run, note = '', danger }) => {
    dgOk.innerHTML = `<div class="dg-b"><button class="rnd dg-x" type="button" data-close aria-label="Close">${shut}</button><h2 id="dg-ok-h">${title}</h2>${lines.map((l) => `<p>${l}</p>`).join('')}`
      + (yes ? `${note ? `<p class="dg-n" style="margin-top:18px">${note}</p>` : ''}<div class="dg-a"><button class="btn line" type="button" data-close>Cancel</button><button class="btn ${danger ? 'red' : 'dark'}" type="button" data-yes>${yes}</button></div>` : '<div class="dg-a"><button class="btn dark" type="button" data-close>Got it</button></div>') + '</div>';
    if (yes) $('[data-yes]', dgOk).onclick = () => { dgOk.close(); run(); };
    dgOk.showModal();
  };

  // ---------- forms ----------
  const RULE = {
    name: (v) => (v.trim() ? '' : 'Enter your name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address, like name@example.com.'),
    password: (v, f, i) => (i.autocomplete === 'new-password' ? (v.length >= 8 ? '' : 'Use at least 8 characters.') : v ? '' : 'Enter your password.'),
    again: (v, f) => (!v ? 'Type the new password again.' : v === f.elements.password.value ? '' : 'The two passwords do not match.'),
    current: (v) => (v ? '' : 'Enter your current password.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Write a few words so we know how to help.'),
  };
  const secret = (i) => i.autocomplete.includes('password');
  const check = (i) => { const rule = RULE[i.name]; if (!rule) return true; const msg = rule(i.value, i.form, i), e = $('#' + i.id + '-e'); i.setAttribute('aria-invalid', !!msg); e.hidden = !msg; e.textContent = msg; return !msg; };
  const wire = (form, busy, done, keep, kind) => {
    const fields = $$('input, textarea', form), btn = $('[type=submit]', form), label = $('span', btn) || btn, was = label.textContent; let tried = false;
    fields.forEach((i) => { i.addEventListener('input', () => tried && check(i)); i.addEventListener('blur', () => (tried || i.value) && check(i)); });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (btn.disabled) return; tried = true;
      const bad = fields.filter((i) => !check(i)); if (bad.length) { bad[0].focus(); return; }
      btn.disabled = true; label.textContent = busy;
      const old = $('.fd-x', form); if (old) old.remove();
      const v0 = Object.fromEntries(fields.filter((i) => !secret(i)).map((i) => [i.name, i.value.trim()]));
      setTimeout(() => (kind ? Live.send(kind, v0) : Promise.resolve()).then(() => {
        const v = Object.fromEntries(fields.filter((i) => !secret(i)).map((i) => [i.name, i.value.trim()]));   // passwords are checked on the page and never kept
        btn.disabled = false; label.textContent = was; tried = false; if (!keep) form.reset(); fields.forEach((i) => { i.removeAttribute('aria-invalid'); if (secret(i)) { i.type = 'password'; i.value = ''; } });
        $$('[data-eye]', form).forEach((b) => eye(b, false)); done(v);
      }, (err) => { btn.disabled = false; label.textContent = was; btn.insertAdjacentHTML('beforebegin', `<p class="fd-x" role="alert">${icon('info')}<span>${esc(err.message)}</span></p>`); }), calm ? 0 : 700);
    });
  };
  const eye = (b, on) => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); $('use', b).setAttribute('href', on ? '#i-eye-off' : '#i-eye'); };
  wire($('#f-up'), 'Creating your account', (v) => { NQ.user = v; NQ.fresh = true; NQ.emit(); toast(`Welcome, ${v.name.split(' ')[0]}.`); Nav.to(NQ.want ? '/checkout' : '/welcome'); });
  wire($('#f-in'), 'Logging in', (v) => { const n = v.email.split('@')[0].split(/[._-]/)[0]; NQ.user = { name: n.charAt(0).toUpperCase() + n.slice(1), email: v.email }; NQ.emit(); toast('You are logged in.');
    const n2 = NQ.next || {}; NQ.next = null;
    if (NQ.want) Nav.to('/checkout');
    else if (n2.page) Nav.to(n2.page);
    else { Nav.set('/dashboard'); UI.show(); NQ.studio(n2.tool, n2.line); }   // the dashboard waits behind the studio
  });

  // ---------- one result, drawn the same way everywhere ----------
  const TAG = { image: 'Picture', cutout: 'Cut-out', video: 'Video', upscale: 'Video', voice: 'Voice', music: 'Music', text: 'Text', solid: '3D' };
  const kind = (it) => ({ image: 'image', cutout: 'image', video: 'video', upscale: 'video', voice: 'sound', music: 'sound' }[tool(it.tool).out] || 'other');
  const when = (it) => (it.days === 0 ? 'Today' : it.days === 1 ? 'Yesterday' : `${it.days} days ago`);
  const pic = (it, big) => {
    const t = tool(it.tool), o = t.out, tag = `<span class="lb-t">${icon(t.i)}${TAG[o]}</span>`;
    if (o === 'voice' || o === 'music') return `<div class="lb-p snd${o === 'music' ? ' mu' : ''}">${UI.wave(big ? 40 : 24, it.id * 1.7)}${tag}</div>`;
    if (o === 'text') return `<div class="lb-p wr"><b>Speaker 1, 0:00</b>Thanks for joining. Shall we start with the launch date?<b>Speaker 2, 0:06</b>Yes. The first week of the month still works for us.${tag}</div>`;
    if (o === 'solid') return `<div class="lb-p so">${icon('rotate-3d')}${tag}</div>`;
    return `<div class="lb-p"><img src="/img/${it.img || it.s + (big || it.s === 'man' ? '' : '-s')}.webp" alt="${UI.alt[it.s] || 'Sample result'}" loading="lazy" style="object-position:${(SCENES[it.s] || {}).at || '50% 40%'}">${tag}</div>`;
  };
  const card = (it, i) => `<li class="pv in" style="--d:${i % 8}"><button class="lb-c" type="button" data-it="${it.id}">${pic(it)}<b>${esc(it.p)}</b><small>${tool(it.tool).n}, ${when(it).toLowerCase()}</small>${UI.marks ? UI.marks(it) : ''}</button></li>`;

  // ---------- numbers every signed-in page shows ----------
  const side = (run) => {
    const c = NQ.credits, p = plan(), k = Math.min(1, c / Math.max(p.cr, c, 1));
    $$('[data-cr]', app).forEach((e) => { e.textContent = fmt(c); }); $$('[data-crn]', app).forEach((e) => (run ? UI.count(e, c) : (e.textContent = fmt(c))));
    $$('[data-crbar]', app).forEach((e) => { e.style.transform = `scaleX(${k})`; }); $('[data-ring]', app).style.strokeDashoffset = 326.7 * (1 - k);
    $$('[data-crp]', app).forEach((e) => { e.textContent = `of ${cr(p.cr)} on the ${p.n} plan`; }); $('[data-plan-n]', app).textContent = p.n; $('[data-plan-h]', app).textContent = p.n + ' plan';
    $('[data-name]', app).textContent = NQ.user ? ', ' + NQ.user.name.split(' ')[0] : '';
  };
  const chart = (el, n, label) => {
    const days = Array.from({ length: n }, (_, i) => n - 1 - i), sum = days.map((d) => NQ.log.filter((l) => l.days === d).reduce((a, l) => a + l.cost, 0)), max = Math.max(...sum, 1), total = sum.reduce((a, b) => a + b, 0);
    const name = (d, o) => new Date(Date.now() - d * 864e5).toLocaleDateString('en-US', o);
    el.innerHTML = days.map((d, i) => `<div><i class="${d ? '' : 'hot'}" style="--v:${Math.round(sum[i] / max * 100)};--n:${i}"></i><span>${label(d, name)}</span></div>`).join('');
    el.setAttribute('aria-label', 'Credits used each day. ' + days.map((d, i) => `${name(d, { weekday: 'long', day: 'numeric' })}: ${sum[i]}`).join(', ') + '.');
    return total;
  };

  // ---------- dashboard ----------
  const START = ['txt2img', 'txt2vid', 'img2vid', 'tts', 'music', 'upscale'];
  $('#db-tiles').innerHTML = START.map((id, i) => { const t = tool(id); return `<a class="pv" href="/studio" data-tool="${id}" style="--d:${i % 3}">${icon(t.i)}<b>${t.n}</b><span>${cr(t.cost)}</span><i>${icon('arrow-up-right')}</i></a>`; }).join('');
  // the week as one line: a point for each day
  const line = (el, n) => {
    const days = Array.from({ length: n }, (_, i) => n - 1 - i), sum = days.map((d) => NQ.log.filter((l) => l.days === d).reduce((x, l) => x + l.cost, 0)), max = Math.max(...sum, 1);
    const name = (d, o) => new Date(Date.now() - d * 864e5).toLocaleDateString('en-US', o), pt = sum.map((v, i) => [+(i / (n - 1) * 300).toFixed(1), +(92 - v / max * 80).toFixed(1)]), path = pt.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
    el.innerHTML = `<div><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path class="lc-a" d="${path} L300 100 L0 100 Z"/><path class="lc-l" d="${path}"/></svg><i style="left:100%;top:${pt[n - 1][1]}%"></i></div><p aria-hidden="true">${days.map((d) => `<span>${name(d, { weekday: 'short' }).slice(0, 2)}</span>`).join('')}</p>`;
    el.setAttribute('aria-label', 'Credits used each day. ' + days.map((d, i) => `${name(d, { weekday: 'long', day: 'numeric' })}: ${sum[i]}`).join(', ') + '.');
    return sum.reduce((x, y) => x + y, 0);
  };
  const row = (it) => {
    const t = tool(it.tool), im = !['voice', 'music', 'text', 'solid'].includes(t.out);
    return `<li><button class="rw" type="button" data-it="${it.id}">${im ? `<img src="/img/${it.img || it.s + (it.s === 'man' ? '' : '-s')}.webp" alt="" loading="lazy">` : `<i>${icon(t.i)}</i>`}<b>${esc(it.p)}</b><span>${t.n}</span><span>${when(it)}</span><em>${cr(it.cost)}</em></button></li>`;
  };
  const drawDash = () => {
    const it = NQ.items[0], box = $('#db-last');
    if (it) { const t = tool(it.tool); box.dataset.tool = t.id; box.dataset.line = it.p; box.setAttribute('href', '/studio'); box.innerHTML = `<div class="fr-m">${pic(it, true)}</div><span class="nc tr solo">Carry on in the studio</span><div><small>${t.n}, ${when(it).toLowerCase()}</small><b>${esc(it.p)}</b></div>`; }
    else { delete box.dataset.tool; delete box.dataset.line; box.innerHTML = `<div class="fr-m" style="background:var(--k)"></div><span class="nc tr solo">Open the studio</span><div><small>Nothing here yet</small><b>Your first result will show up in this frame</b></div>`; }
    if (window.NQframes) NQframes(box.parentNode);
    $('[data-wk]', app).textContent = cr(line($('#db-ch'), 7));
    const r = $('#db-recent'); r.innerHTML = NQ.items.slice(1, 6).map(row).join('') || `<li class="none"><b>${it ? 'Nothing older yet' : 'No results yet'}</b><p>Create something in the studio and it lands here.</p></li>`;
  };

  // ---------- library ----------
  const grid = $('#lb-g'), zero = $('#lb-0'); let f = 'all', q = '', order = 'new';
  const drawLib = (run) => {
    const all = NQ.items, list = all.filter((it) => (f === 'all' || kind(it) === f) && (!q || (it.p + ' ' + tool(it.tool).n).toLowerCase().includes(q)))
      .sort((a, b) => (order === 'cost' ? b.cost - a.cost || a.days - b.days : order === 'old' ? b.days - a.days || a.id - b.id : a.days - b.days || b.id - a.id));
    $('[data-lbn]', app).textContent = `${all.length} result${all.length === 1 ? '' : 's'}.`;
    grid.innerHTML = list.map(card).join(''); grid.hidden = !list.length; zero.hidden = !!list.length;
    if (!list.length) zero.innerHTML = all.length ? '<b>Nothing matches</b><p>Try another word, or show every kind of result.</p><button class="btn dark" type="button" data-clear>Clear the filters</button>' : '<b>Your Library is empty</b><p>Results appear here as soon as you create something.</p><a class="btn lime" href="/studio">Open the studio</a>';
    $$('[data-f]', app).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
    if (run) UI.arrive(grid);
  };
  $('#lb-q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); drawLib(); });
  $('#lb-s').addEventListener('change', (e) => { order = e.target.value; drawLib(true); });

  // ---------- credits and billing ----------
  const today = () => new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const drawBill = () => {
    $('#bl-pl').innerHTML = listPlans().map((p) => {
      const mine = NQ.plan === p.id;
      return `<div class="bl-row${mine ? ' cur' : ''}"><div><h3>${p.n}</h3><p>${p.d}</p></div><b>$${NQ.per === 'y' ? p.y : p.m}${p.m ? '<small>a month</small>' : ''}</b><p>${cr(p.cr)} ${p.unit}</p>${mine ? `<span class="is">${icon('check')}Your plan</span>` : p.m ? `<a class="btn ${p.id === 'creator' ? 'lime' : 'dark'}" href="/checkout" data-cart="plan:${p.id}">Switch to ${p.n}</a>` : `<button class="btn dark" type="button" data-to="${p.id}">Switch to ${p.n}</button>`}</div>`;
    }).join('');
    $('#bl-pk').innerHTML = PACKS.map((k, i) => UI.pack(k, i, `<a class="btn dark sm" href="/checkout" data-cart="pack:${i}">Add credits</a>`)).join('');
    $('[data-two]', app).textContent = cr(chart($('#bl-ch'), 14, (d, name) => name(d, { day: 'numeric' }))) + ' used';
    const by = {}; NQ.log.filter((l) => l.days < 14).forEach((l) => { by[l.tool] = (by[l.tool] || 0) + l.cost; });
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]), top = rows.length ? rows[0][1] : 1;
    $('#bl-by').innerHTML = rows.map(([id, n]) => `<li><span>${tool(id).n}</span><i><u style="width:${Math.max(3, Math.round(n / top * 100))}%"></u></i><span>${n}</span></li>`).join('');
    $('#bl-inv').innerHTML = NQ.inv.length ? `<table class="inv"><thead><tr><th scope="col">Date</th><th scope="col">For</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead><tbody>${NQ.inv.map((v) => `<tr><td>${v.at}</td><td>${v.what}</td><td>$${v.usd}.00</td><td>Paid</td></tr>`).join('')}</tbody></table>` : '<p>No invoices yet. They appear here after your first payment.</p>';
  };
  const toPlan = (id) => {
    const p = plan(id), y = NQ.per === 'y' && p.m;
    ask({ title: `Switch to ${p.n}`, yes: `Switch to ${p.n}`, lines: [p.m ? (y ? `$${p.yr} a year, which works out at $${p.y} a month.` : `$${p.m} a month.`) + '' : 'No monthly charge.', `Your balance becomes ${cr(p.cr)}${p.m ? ' and refills every month' : ''}.`],
      run: () => { NQ.plan = id; NQ.credits = p.cr; NQ.emit(); toast(`You are on the ${p.n} plan.`); } });
  };


  // ---------- clicks ----------
  document.addEventListener('click', (e) => {
    const link = e.target.closest('dialog a[href="/studio"]'); if (link) link.closest('dialog').close();
    const b = e.target.closest('[data-it], [data-f], [data-clear], [data-to], [data-addcard], [data-out], [data-eye]'); if (!b) return; const d = b.dataset;
    if (d.it) Nav.to(Nav.url('result-' + d.it));
    else if (d.f) { f = d.f; drawLib(true); }
    else if ('clear' in d) { f = 'all'; q = ''; $('#lb-q').value = ''; drawLib(true); }
    else if (d.to) toPlan(d.to);
    else if ('addcard' in d) ask({ title: 'Add a card', lines: ['You add a card in the secure checkout of our payment company when you pay for a plan or a top-up.', 'Ai Omni Suite never sees or stores the card number.'] });
    else if ('out' in d) { NQ.user = null; NQ.want = ''; NQ.emit(); location.assign('/');   // a fresh page, so nothing of this account stays in memory
     }
    else if (d.eye) { const i = $('#' + d.eye), on = i.type === 'password'; i.type = on ? 'text' : 'password'; eye(b, on); }
  });

  // ---------- which signed-in page is showing ----------
  const secs = { dashboard: $('#ap-dashboard'), library: $('#ap-library'), billing: $('#ap-billing'), account: $('#ap-account'), result: $('#ap-result'), team: $('#ap-team'), voices: $('#ap-voices'), usage: $('#ap-usage'), invoices: $('#ap-invoices'), api: $('#ap-api'), invite: $('#ap-invite'), notifications: $('#ap-notifications'), projects: $('#ap-projects'), 'change-plan': $('#ap-change-plan'), 'cancel-plan': $('#ap-cancel-plan'), brand: $('#ap-brand'), activity: $('#ap-activity'), safety: $('#ap-safety'), tickets: $('#ap-tickets'), history: $('#ap-history'), webhooks: $('#ap-webhooks'), playground: $('#ap-playground') }, UP = { brand: 'account', activity: 'dashboard', safety: 'account', tickets: 'account', history: 'library', webhooks: 'account', playground: 'account', projects: 'library', 'change-plan': 'billing', 'cancel-plan': 'billing', result: 'library', team: 'account', voices: 'account', api: 'account', invite: 'account', usage: 'billing', invoices: 'billing' }, DRAW = UI.draw = { dashboard: drawDash, library: drawLib, billing: drawBill };
  addEventListener('nq:view', (e) => {
    const { k, fresh } = e.detail;
    if (k === 'signup') { const w = $('#up-plan'); w.hidden = !NQ.want; if (NQ.want) w.textContent = `${plan(NQ.want).n} plan picked. You confirm it on the next page.`; }
    if (!secs[k]) return;
    Object.entries(secs).forEach(([n, s]) => { s.hidden = n !== k; });
    $$('[data-ap]', app).forEach((a) => (a.dataset.ap === k || (a.dataset.ap === UP[k] && (k === 'result' || !!a.closest('.ap-tab'))) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    DRAW[k](fresh); side(fresh);
  });
  addEventListener('nq', () => { side(true); if (secs[window.NQview]) DRAW[window.NQview](); });
  Object.assign(UI, { toast, ask, wire, pic, when, TAG, cr, today });   // the pages in flow.js and own.js use these; legal.js, the last file, shows the first page
  side();
}
