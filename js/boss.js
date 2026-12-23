// Admin: the staff log in, the sidebar shell, and the people, money and safety sections. wire.js adds the rest.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI, n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, num = (n) => n.toLocaleString('en-US');
  const L = (rows) => rows.map(([k, v]) => `<span style="color:var(--mute)">${k}</span><br>${esc(String(v))}`), NOTE = 'Preview only. Nothing is charged, sent or removed for real.';
  const tag = (kind, text) => `<em class="ad-tag ${kind}">${text}</em>`, ago = (d) => (d ? `${n2(d, 'day')} ago` : 'Today');
  const chips = (key, list, on) => `<div class="chips" role="group" aria-label="Filter">${list.map(([k, n]) => `<button type="button" data-ad="${key}" data-id="${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`;
  const find = (id, ph, v) => `<div class="ad-sr">${icon('search')}<label class="vh" for="${id}">${ph}</label><input id="${id}" type="search" placeholder="${ph}" value="${esc(v)}" autocomplete="off"></div>`;
  const none = (b, p) => `<div class="none"><b>${b}</b><p>${p}</p></div>`;

  // ---------- shared data ----------
  const USERS = [['Sam Rivera', 'creator', 1180, 2], ['Noor Haddad', 'studio', 3920, 41], ['Li Wei', 'free', 64, 1], ['Ana Souza', 'creator', 310, 18], ['Tom Becker', 'free', 120, 0], ['Priya Nair', 'studio', 4410, 96], ['Omar Farouk', 'creator', 0, 30], ['Elena Rossi', 'free', 12, 7]].map(([n, plan, credits, days], id) => ({ id, n, mail: n.toLowerCase().replace(' ', '.') + '@example.com', plan, credits, days, off: false }));
  const LOG = [['Money', 'Mina Park', 'Refunded $19 to Li Wei', 95], ['Content', 'Jonas Weber', 'Published the post "Saved voices can now be renamed"', 260], ['AI models', 'Aisha Khan', 'Switched the backup for Text to video', 1500], ['People', 'Aisha Khan', 'Added 500 credits for Priya Nair', 2900], ['System', 'Aisha Khan', 'Turned on "Give credits back when a job fails"', 4400]].map(([area, who, what, min]) => ({ area, who, what, min }));
  const AD = window.AD = { sec: {}, USERS, LOG, L, NOTE, tag, chips, find, none, n2, num, ago, sub: '',
    add(k, s) { AD.sec[k] = s; }, log(area, what) { LOG.unshift({ area, who: NQ.staff ? NQ.staff.name : 'Staff', what, min: 0 }); },
    out(list, id, msg, area) { const i = list.findIndex((x) => x.id === +id), was = list.splice(i, 1)[0]; AD.log(area, msg); AD.draw(); UI.toast(msg, 'Undo', () => { list.splice(i, 0, was); AD.draw(); }); $('#ad-h').focus(); } };
  const ORDER = [['', ['overview', 'revenue']], ['People', ['users', 'staff', 'support']], ['Money', ['invoices', 'refunds', 'plans', 'coupons', 'payouts']], ['Content', ['content', 'media', 'emails', 'seo', 'reports']], ['AI', ['models', 'tools', 'jobs', 'mcp']], ['System', ['settings', 'audit']]];
  let cur = 'overview';

  // ---------- log in ----------
  UI.wire($('#f-al'), 'Checking', (v) => { const n = v.email.split('@')[0].split(/[._-]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') || 'Staff'; NQ.staff = { name: n, mail: v.email, role: 'Owner' }; AD.log('System', 'Logged in to admin'); location.hash = '#admin'; });

  // ---------- shell ----------
  AD.draw = (run) => {
    const s = AD.sec[cur]; if (!s || !NQ.staff) return;
    $('#ad-t').innerHTML = ORDER.map(([g, keys]) => `${g ? `<b>${g}</b>` : ''}${keys.filter((k) => AD.sec[k]).map((k) => { const x = AD.sec[k], c = x.count ? x.count() : 0; return `<a href="#admin${k === 'overview' ? '' : '-' + k}"${k === cur ? ' aria-current="page"' : ''}>${icon(x.i)}<span>${x.n}</span>${c ? `<em>${c}</em>` : ''}</a>`; }).join('')}`).join('');
    $('#ad-me-n').textContent = NQ.staff.name; $('#ad-me-r').textContent = NQ.staff.role; $('#ad-me-i').textContent = NQ.staff.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
    $('#ad-h').textContent = s.h || s.n; $('#ad-d').textContent = s.d; $('#ad-a').innerHTML = s.act ? s.act() : ''; $('#ad-v').innerHTML = s.draw(); $('#ad-v').className = 'ad-' + cur;
    document.title = `${s.n} | Admin | Ai Omni Suite`;
    if (run) { UI.arrive($('#ad-v')); const a = $('#ad-t [aria-current]'); if (a && a.scrollIntoView && innerWidth <= 1000) a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    requestAnimationFrame(() => $$('.ad-bars u').forEach((u) => u.classList.add('in')));
  };
  // phone turns each table row into a card, so every cell carries its column name and keeps its table role
  const label = () => $$('.ad-tb table', ad).forEach((t) => { if (t.dataset.ok) return; t.dataset.ok = 1; t.setAttribute('role', 'table'); const heads = $$('thead th', t).map((h) => (h.querySelector('.vh') ? '' : h.textContent.trim()));
    $$('thead, tbody', t).forEach((g) => g.setAttribute('role', 'rowgroup')); $$('thead th', t).forEach((h) => h.setAttribute('role', 'columnheader'));
    $$('tr', t).forEach((r) => { r.setAttribute('role', 'row'); if (r.parentNode.tagName === 'TBODY') [...r.children].forEach((c, i) => { c.setAttribute('role', c.tagName === 'TH' ? 'rowheader' : 'cell'); if (heads[i] && c.tagName === 'TD') c.dataset.l = heads[i]; }); }); });
  new MutationObserver(label).observe($('#ad-v'), { childList: true, subtree: true });
  const ad = $('#pg-admin');
  ad.addEventListener('click', (e) => { const b = e.target.closest('[data-ad]'); if (!b) return;
    if (b.dataset.ad === 'out') { NQ.staff = null; location.hash = '#admin-login'; UI.toast('Logged out of admin.'); return; }
    const s = AD.sec[cur]; if (s.on) s.on(b.dataset.ad, b.dataset.id, b); });
  ad.addEventListener('input', (e) => { const s = AD.sec[cur]; if (s.input) s.input(e.target); });
  ad.addEventListener('change', (e) => { const s = AD.sec[cur]; if (s.change) s.change(e.target); });
  ad.addEventListener('submit', (e) => { e.preventDefault(); const s = AD.sec[cur]; if (s.submit) s.submit(e.target); });
  addEventListener('nq:view', (e) => {
    if (e.detail.k === 'admin-login') { if (NQ.staff) location.replace('#admin'); return; }
    if (e.detail.k !== 'admin') return;
    if (!NQ.staff) { location.replace('#admin-login'); return; }
    const k = location.hash.slice(7) || 'overview'; if (!AD.sec[k]) { location.replace('#admin'); return; }
    const moved = k !== cur || e.detail.fresh; cur = k; AD.sub = ''; AD.draw(moved); if (moved) { scrollTo(0, 0); $('#ad-h').focus({ preventScroll: true }); }
  });

  // ---------- overview ----------
  const TODAY = [['Pictures', 640], ['Video', 212], ['Voice', 198], ['Music', 96], ['3D', 58]], LINE = [['Pictures', 3, 'Under a minute'], ['Video', 14, 'About 6 minutes'], ['Voice and music', 2, 'Under a minute'], ['3D', 5, 'About 3 minutes']];
  AD.add('overview', { n: 'Overview', i: 'layout-dashboard', d: 'Today at a glance, and what is waiting for you.', draw: () => { const max = Math.max(...TODAY.map((x) => x[1])), sum = TODAY.reduce((n, x) => n + x[1], 0), S = AD.sec;
    const go = [['reports', 'flag', n2(S.reports.count(), 'report'), 'waiting for a decision'], ['refunds', 'coins', n2(S.refunds.count(), 'refund request'), 'waiting for an answer'], ['models', 'cpu', S.models ? S.models.state() : '', 'AI providers'], ['content', 'file-text', S.content ? S.content.state() : '', 'in the content list']];
    return `<ul class="ad-n">${[['New accounts today', 38], ['Results made today', sum], ['Credits used today', 9860], ['Jobs that did not finish', 7]].map(([k, v], i) => `<li class="pv in" style="--d:${i}"><span>${k}</span><b>${num(v)}</b></li>`).join('')}</ul>
      <div class="ad-2"><section class="ad-card pv in"><h2>Results today, by kind</h2><ul class="ad-bars">${TODAY.map(([n, v], i) => `<li><span>${n}</span><i><u style="--w:${(v / max) * 100}%;--d:${i}"></u></i><b>${num(v)}</b></li>`).join('')}</ul></section>
      <section class="ad-card pv in" style="--d:1"><h2>The line right now</h2><table class="ad-q"><thead><tr><th scope="col">Kind</th><th scope="col">Waiting</th><th scope="col">Longest wait</th></tr></thead><tbody>${LINE.map(([k, n, w]) => `<tr><th scope="row">${k}</th><td>${n}</td><td>${w}</td></tr>`).join('')}</tbody></table></section></div>
      <div class="ad-go">${go.map(([k, i, b, s], n) => `<a class="pv in" style="--d:${n}" href="#admin-${k}">${icon(i)}<span><b>${b}</b>${s}</span>${icon('arrow-up-right')}</a>`).join('')}</div>
      <section class="ad-card ad-last pv in"><h2>Latest in the audit log</h2><ul>${LOG.slice(0, 4).map(logRow).join('')}</ul><a class="lnk" href="#admin-audit">Open the audit log</a></section>`; } });
  const when = (m) => (m < 1 ? 'Just now' : m < 60 ? `${n2(m, 'minute')} ago` : m < 1440 ? `${n2(Math.round(m / 60), 'hour')} ago` : `${n2(Math.round(m / 1440), 'day')} ago`);
  function logRow(x) { return `<li><time>${when(x.min)}</time><div><b>${esc(x.what)}</b><span>${esc(x.who)}</span></div>${tag('mut', x.area)}</li>`; }

  // ---------- users ----------
  let uq = '', up = 'all';
  const pname = (id) => PLANS.find((x) => x.id === id).n, ulist = () => USERS.filter((u) => (up === 'all' || u.plan === up) && (!uq || (u.n + u.mail).toLowerCase().includes(uq)));
  const urows = () => { const list = ulist(); return list.length ? `<table><thead><tr><th scope="col">Account</th><th scope="col">Plan</th><th scope="col">Credits left</th><th scope="col">Last seen</th><th scope="col"><span class="vh">Actions</span></th></tr></thead><tbody>${list.map((u) => `<tr${u.off ? ' class="off"' : ''}><th scope="row"><b>${u.n}</b><span>${u.mail}</span></th><td><label class="vh" for="up-${u.id}">Plan for ${u.n}</label><select class="ad-in sm" id="up-${u.id}" data-plan="${u.id}">${PLANS.map((x) => `<option value="${x.id}"${x.id === u.plan ? ' selected' : ''}>${x.n}</option>`).join('')}</select></td><td>${num(u.credits)}</td><td>${u.off ? tag('warn', 'Paused') : ago(u.days)}</td><td><div><button class="btn dark sm" type="button" data-ad="view" data-id="${u.id}">Open</button><button class="btn line sm" type="button" data-ad="add" data-id="${u.id}">Add credits</button><button class="btn ${u.off ? 'dark' : 'line'} sm" type="button" data-ad="off" data-id="${u.id}" aria-pressed="${u.off}">${u.off ? 'Resume' : 'Pause'}</button></div></td></tr>`).join('')}</tbody></table>` : none('No account matches', 'Try a shorter name, or another plan.'); };
  AD.add('users', { n: 'Users', i: 'users', d: 'Every customer account, its plan and its balance.',
    draw: () => `<div class="ad-f">${find('ad-q', 'Name or email', uq)}${chips('plan', [['all', 'All plans'], ...PLANS.map((x) => [x.id, x.n])], up)}</div><div class="ad-tb" id="ad-ul">${urows()}</div>`,
    input: (t) => { if (t.id === 'ad-q') { uq = t.value.trim().toLowerCase(); $('#ad-ul').innerHTML = urows(); } },
    change: (t) => { if (!t.dataset.plan) return; const u = USERS[+t.dataset.plan]; u.plan = t.value; AD.log('People', `Moved ${u.n} to ${pname(u.plan)}`); UI.toast(`${u.n} is now on ${pname(u.plan)}.`); },
    on: (a, id) => { const u = USERS[+id];
      if (a === 'plan') { up = id; AD.draw(); $(`[data-ad="plan"][data-id="${id}"]`).focus(); }
      else if (a === 'add') UI.ask({ title: 'Add 500 credits?', lines: L([['Account', u.n], ['Now', cr(u.credits)], ['After', cr(u.credits + 500)]]), yes: 'Add 500 credits', note: NOTE, run: () => { u.credits += 500; AD.log('People', `Added 500 credits for ${u.n}`); AD.draw(); UI.toast(`500 credits added for ${u.n}.`); } });
      else { u.off = !u.off; AD.log('People', `${u.off ? 'Paused' : 'Resumed'} ${u.n}`); AD.draw(); UI.toast(u.off ? `${u.n} is paused and cannot make new results.` : `${u.n} can make results again.`); $(`[data-ad="off"][data-id="${id}"]`).focus(); } } });

  // ---------- staff ----------
  const ROLES = { Owner: [1, 1, 1, 1, 1], Admin: [1, 1, 1, 1, 0], Support: [1, 1, 0, 0, 0], Editor: [0, 0, 1, 0, 0] }, AREAS = ['People', 'Money', 'Content', 'AI', 'System'];
  const STAFF = [['Aisha Khan', 'Admin', 0], ['Mina Park', 'Support', 0], ['Jonas Weber', 'Editor', 3]].map(([n, role, days], id) => ({ id: id + 1, n, mail: n.toLowerCase().replace(' ', '.') + '@aiomnisuite.example', role, days }));
  let sseq = 9;
  AD.add('staff', { n: 'Staff and roles', i: 'user-cog', d: 'Who can open this panel, and which parts of it.',
    draw: () => `<div class="ad-tb"><table><thead><tr><th scope="col">Person</th><th scope="col">Role</th><th scope="col">Last seen</th><th scope="col"><span class="vh">Actions</span></th></tr></thead><tbody><tr><th scope="row"><b>${esc(NQ.staff.name)} (you)</b><span>${esc(NQ.staff.mail)}</span></th><td>Owner</td><td>Now</td><td></td></tr>${STAFF.map((s) => `<tr><th scope="row"><b>${esc(s.n)}</b><span>${esc(s.mail)}</span></th><td><label class="vh" for="sr-${s.id}">Role for ${esc(s.n)}</label><select class="ad-in sm" id="sr-${s.id}" data-role="${s.id}">${Object.keys(ROLES).slice(1).map((r) => `<option${r === s.role ? ' selected' : ''}>${r}</option>`).join('')}</select></td><td>${s.new ? tag('warn', 'Invited') : ago(s.days)}</td><td><div><button class="btn line sm" type="button" data-ad="rm" data-id="${s.id}">Remove</button></div></td></tr>`).join('')}</tbody></table></div>
      <div class="ad-2 eq"><section class="ad-card"><h2>What each role can open</h2><table class="ad-q ad-rl"><thead><tr><th scope="col">Role</th>${AREAS.map((a) => `<th scope="col">${a}</th>`).join('')}</tr></thead><tbody>${Object.entries(ROLES).map(([r, can]) => `<tr><th scope="row">${r}</th>${can.map((c, i) => `<td>${c ? `${icon('check')}<span class="vh">Can open ${AREAS[i]}</span>` : `<span aria-hidden="true">&ndash;</span><span class="vh">Cannot open ${AREAS[i]}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table></section>
      <section class="ad-card"><h2>Invite someone</h2><form class="ad-form" id="f-ad-inv" novalidate><div class="fd"><label for="inv-mail">Work email</label><input id="inv-mail" type="email" autocomplete="off" aria-describedby="inv-mail-e"><p class="fd-e" id="inv-mail-e" hidden></p></div><div class="fd"><label for="inv-role">Role</label><select class="ad-in" id="inv-role">${Object.keys(ROLES).slice(1).map((r) => `<option>${r}</option>`).join('')}</select></div><button class="btn dark" type="submit">Send the invite</button></form></section></div>`,
    change: (t) => { if (!t.dataset.role) return; const s = STAFF.find((x) => x.id === +t.dataset.role); s.role = t.value; AD.log('System', `Made ${s.n} ${s.role === 'Admin' || s.role === 'Editor' ? 'an' : 'a'} ${s.role}`); UI.toast(`${s.n} is now ${s.role}.`); },
    submit: (f) => { const i = $('#inv-mail'), e = $('#inv-mail-e'), v = i.value.trim(), bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); i.setAttribute('aria-invalid', bad); e.hidden = !bad; e.textContent = bad ? 'Enter an email address, like name@example.com.' : ''; if (bad) { i.focus(); return; }
      STAFF.push({ id: ++sseq, n: v.split('@')[0], mail: v, role: $('#inv-role').value, days: 0, new: true }); AD.log('System', `Invited ${v} as ${$('#inv-role').value}`); AD.draw(); UI.toast('Invite ready. No email is sent in this preview.'); },
    on: (a, id) => { const s = STAFF.find((x) => x.id === +id); UI.ask({ title: `Remove ${s.n}?`, lines: L([['Role', s.role], ['What happens', 'They can no longer open this panel.']]), yes: 'Remove from staff', danger: true, note: NOTE, run: () => AD.out(STAFF, id, `Removed ${s.n} from staff`, 'System') }); } });

  // ---------- invoices ----------
  const WHAT = { creator: ['Creator, one month', 19], studio: ['Studio, one month', 49], free: ['Top-up, 500 credits', 10] };
  const INV = [0, 1, 3, 5, 6, 2, 4, 1, 0, 5, 7, 3, 6, 4].map((u, i) => { const x = USERS[u], [what, amt] = i % 5 === 4 ? WHAT.free : WHAT[x.plan]; return { id: 2054 - i, who: x.n, what, amt, days: i * 2 + (i % 3), st: i === 3 ? 'failed' : i === 6 || i === 11 ? 'refunded' : 'paid' }; });
  const ST = { paid: ['ok', 'Paid'], refunded: ['mut', 'Refunded'], failed: ['bad', 'Failed'] }; let iq = '', ist = 'all';
  const ilist = () => INV.filter((x) => (ist === 'all' || x.st === ist) && (!iq || (x.who + ' nq-' + x.id).toLowerCase().includes(iq)));
  const irows = () => { const list = ilist(); return list.length ? `<table><thead><tr><th scope="col">Invoice</th><th scope="col">Account</th><th scope="col">For</th><th scope="col">Date</th><th scope="col">Amount</th><th scope="col">State</th><th scope="col"><span class="vh">Actions</span></th></tr></thead><tbody>${list.map((x) => `<tr><th scope="row"><b>AO-${x.id}</b></th><td>${x.who}</td><td>${x.what}</td><td>${ago(x.days)}</td><td>$${x.amt}.00</td><td>${tag(...ST[x.st])}</td><td><div><button class="btn line sm" type="button" data-ad="open" data-id="${x.id}">Open</button>${x.st === 'failed' ? `<button class="btn dark sm" type="button" data-ad="retry" data-id="${x.id}">Try again</button>` : x.st === 'paid' ? `<button class="btn line sm" type="button" data-ad="refund" data-id="${x.id}">Refund</button>` : ''}</div></td></tr>`).join('')}</tbody></table>` : none('No invoice matches', 'Try another name, number or state.'); };
  AD.add('invoices', { n: 'Invoices', i: 'receipt', d: 'One for every payment, with its state.',
    draw: () => { const sum = (st) => INV.filter((x) => x.st === st).reduce((n, x) => n + x.amt, 0);
      return `<ul class="ad-n three">${[['Paid, last 30 days', '$' + num(sum('paid'))], ['Refunded', '$' + num(sum('refunded'))], ['Payments that failed', INV.filter((x) => x.st === 'failed').length]].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
      <div class="ad-f">${find('ad-iq', 'Name or invoice number', iq)}${chips('st', [['all', 'All'], ['paid', 'Paid'], ['refunded', 'Refunded'], ['failed', 'Failed']], ist)}</div><div class="ad-tb" id="ad-il">${irows()}</div>`; },
    input: (t) => { if (t.id === 'ad-iq') { iq = t.value.trim().toLowerCase(); $('#ad-il').innerHTML = irows(); } },
    on: (a, id) => { const x = INV.find((v) => v.id === +id);
      if (a === 'st') { ist = id; AD.draw(); $(`[data-ad="st"][data-id="${id}"]`).focus(); }
      else if (a === 'open') UI.ask({ title: `Invoice AO-${x.id}`, lines: L([['Account', x.who], ['For', x.what], ['Amount', `$${x.amt}.00`], ['Date', ago(x.days)], ['State', ST[x.st][1]]]) });
      else if (a === 'retry') { x.st = 'paid'; AD.log('Money', `Charged AO-${x.id} again for ${x.who}`); AD.draw(); UI.toast(`AO-${x.id} is paid now.`); }
      else UI.ask({ title: `Refund $${x.amt}?`, lines: L([['Invoice', 'AO-' + x.id], ['Account', x.who], ['Paid', ago(x.days)]]), yes: `Refund $${x.amt}`, note: NOTE, run: () => { x.st = 'refunded'; AD.log('Money', `Refunded $${x.amt} to ${x.who}`); AD.draw(); UI.toast(`$${x.amt} goes back to ${x.who}.`); } }); } });

  // ---------- refunds ----------
  const REFUNDS = [
    { id: 1, who: 'Ana Souza', what: 'Creator, one month', amt: 19, days: 2, used: 0, why: 'Bought by mistake, wanted the yearly plan.' },
    { id: 2, who: 'Tom Becker', what: 'Top-up, 500 credits', amt: 10, days: 6, used: 40, why: 'Results were not what I expected.' },
    { id: 3, who: 'Noor Haddad', what: 'Studio, one month', amt: 49, days: 17, used: 320, why: 'The team moved to another tool.' },
  ];
  AD.add('refunds', { n: 'Refunds', i: 'coins', d: 'Requests waiting for a yes or a no.', count: () => REFUNDS.length,
    draw: () => (REFUNDS.length ? `<ul class="ad-rf">${REFUNDS.map((r, i) => { const ok = r.days <= BIZ.refundDays; return `<li class="pv in${ok ? '' : ' late'}" style="--d:${i}"><b class="ad-amt">$${r.amt}</b><div><h2>${r.who}</h2><span>${r.what}</span><p>${esc(r.why)}</p></div><dl><div><dt>Paid</dt><dd>${n2(r.days, 'day')} ago</dd></div><div><dt>Credits used since</dt><dd>${num(r.used)}</dd></div><div><dt>Inside the ${BIZ.refundDays} days</dt><dd>${ok ? 'Yes' : 'No'}</dd></div></dl><div class="ad-ra"><button class="btn line sm" type="button" data-ad="no" data-id="${r.id}">Decline</button><button class="btn dark sm" type="button" data-ad="yes" data-id="${r.id}">Refund $${r.amt}</button></div></li>`; }).join('')}</ul><p class="ad-fn">The <a class="tx" href="#refunds">refund policy</a> gives money back within ${BIZ.refundDays} days of a first payment. Later requests need a reason from you.</p>` : none('No refund requests are waiting', 'Every request has an answer.')),
    on: (a, id) => { const r = REFUNDS.find((x) => x.id === +id);
      if (a === 'no') return AD.out(REFUNDS, id, `Declined the refund for ${r.who}`, 'Money');
      UI.ask({ title: `Refund $${r.amt}?`, lines: L([['Account', r.who], ['Payment', r.what], [`Inside the ${BIZ.refundDays} days`, r.days <= BIZ.refundDays ? 'Yes' : `No, paid ${r.days} days ago`]]), yes: `Refund $${r.amt}`, note: NOTE, run: () => AD.out(REFUNDS, id, `Refunded $${r.amt} to ${r.who}`, 'Money') }); } });

  // ---------- reports ----------
  const REPORTS = [
    { id: 1, tool: 'clone', who: 'Omar Farouk', line: 'Save this voice from a radio interview', why: 'Reported by a visitor: the voice may belong to someone who did not agree.' },
    { id: 2, tool: 'txt2img', who: 'Li Wei', line: 'A well-known politician shaking hands at a rally', why: 'Automatic check: the line names a public figure in a real-looking scene.' },
    { id: 3, tool: 'img2img', who: 'Ana Souza', line: 'Put this sports brand logo on the shirt', why: 'Reported by a visitor: uses a logo the maker may not own.' },
    { id: 4, tool: 'tts', who: 'Elena Rossi', line: 'This is your bank. Read out the code we just sent you.', why: 'Automatic check: reads like a message meant to trick someone.' },
  ];
  AD.add('reports', { n: 'Reports', i: 'flag', d: 'Results a visitor or an automatic check has flagged.', count: () => REPORTS.length,
    draw: () => (REPORTS.length ? `<ul class="ad-rp">${REPORTS.map((r, i) => { const t = tool(r.tool); return `<li class="pv in" style="--d:${Math.min(i, 4)}"><div><small>${icon(t.i)}${t.n}, by ${r.who}</small><blockquote>${esc(r.line)}</blockquote><p>${icon('flag')}${r.why}</p></div><div class="ad-ra"><button class="btn line sm" type="button" data-ad="keep" data-id="${r.id}">Keep it</button><button class="btn dark sm" type="button" data-ad="rm" data-id="${r.id}">Remove it</button></div></li>`; }).join('')}</ul><p class="ad-fn">Each decision is checked against the <a class="tx" href="#rules">acceptable use policy</a>. Removing a result also tells its maker why.</p>` : none('No reports are waiting', 'New reports show up here as soon as they come in.')),
    on: (a, id) => { const r = REPORTS.find((x) => x.id === +id);
      if (a === 'keep') return AD.out(REPORTS, id, `Kept a reported result by ${r.who}`, 'Content');
      UI.ask({ title: 'Remove this result?', lines: L([['Made by', r.who], ['Tool', tool(r.tool).n], ['Line', r.line]]), yes: 'Remove the result', danger: true, note: NOTE, run: () => AD.out(REPORTS, id, `Removed a reported result by ${r.who}`, 'Content') }); } });

  // ---------- audit log ----------
  let lf = 'all';
  AD.add('audit', { n: 'Audit log', i: 'scroll-text', d: 'Every change made in this panel, newest first.',
    draw: () => { const list = LOG.filter((x) => lf === 'all' || x.area === lf); return `<div class="ad-f">${chips('area', [['all', 'Everything'], ...['People', 'Money', 'Content', 'AI models', 'System'].map((a) => [a, a])], lf)}<p class="ad-c">${n2(list.length, 'entry').replace('entrys', 'entries')}</p></div>${list.length ? `<ul class="ad-log">${list.map(logRow).join('')}</ul>` : none('Nothing in this area yet', 'Changes you make in the panel are written here.')}<p class="ad-fn">Entries cannot be edited or removed. Your own actions in this preview are added at the top.</p>`; },
    on: (a, id) => { lf = id; AD.draw(); $(`[data-ad="area"][data-id="${id}"]`).focus(); } });
}
