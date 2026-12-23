// Notifications, projects (folders, favourites, trash), the page a shared link opens, and the email check after sign up
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, gate } = UI, dg = $('#dg-ok'), shut = icon('x'), n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const byId = (id) => NQ.items.find((x) => x.id === id);

  // ---------- notifications ----------
  NQ.notes = [
    { id: 6, kind: 'done', t: 'Your video is ready', d: 'Dancer turning in blue and red light', min: 12, href: '/library/8', go: 'Open the result' },
    { id: 5, kind: 'news', t: 'Your invite link is ready', d: 'Give 200 credits, get 200 credits, for your first five friends.', min: 190, href: '/invite', go: 'See the link' },
    { id: 4, kind: 'done', t: 'Your picture set is ready', d: 'Same street, rainy night', min: 2 * 1440, href: '/library/5', go: 'Open the result', read: true },
    { id: 3, kind: 'bill', t: 'A failed result gave 4 credits back', d: 'Text to image could not finish, so nothing was charged.', min: 3 * 1440, href: '/usage', go: 'See usage', read: true },
    { id: 2, kind: 'news', t: 'Saved voices can now be renamed', d: 'Give each voice a name you will recognise later.', min: 5 * 1440, href: '/news', go: 'Read what is new', read: true },
    { id: 1, kind: 'bill', t: '120 credits to start', d: 'Added to your balance when you joined.', min: 8 * 1440, href: '/billing', go: 'See your balance', read: true },
  ];
  const KI = { done: icon('sparkles'), bill: icon('credit-card'), news: icon('megaphone') }, KF = [['all', 'All'], ['new', 'Unread'], ['done', 'Results'], ['bill', 'Billing'], ['news', 'Updates']];
  const MAILS = [['done', 'A long job is finished'], ['low', 'Credits are running low'], ['bill', 'Receipts and plan changes'], ['news', 'News about new tools']];
  let nf = 'all', nseq = 6, seen = NQ.seq;
  const ago = (m) => (m < 1 ? 'Just now' : m < 60 ? `${n2(m, 'minute')} ago` : m < 1440 ? `${n2(Math.round(m / 60), 'hour')} ago` : m < 2880 ? 'Yesterday' : `${Math.round(m / 1440)} days ago`);
  const badge = () => { const n = NQ.user ? NQ.notes.filter((x) => !x.read).length : 0; $$('[data-nt-n]').forEach((e) => { e.textContent = n; e.hidden = !n; }); return n; };
  UI.note = (x) => { NQ.notes.unshift({ id: ++nseq, min: 0, ...x }); badge(); };
  const drawNotes = (run) => {
    const un = badge(); if (!gate('nt')) return;
    $('#nt-f').innerHTML = KF.map(([k, n]) => `<button type="button" data-nt-f="${k}" aria-pressed="${k === nf}">${n}${k === 'new' && un ? `<em>${un}</em>` : ''}</button>`).join('');
    $('[data-nt-all]').disabled = !un;
    const list = NQ.notes.filter((x) => nf === 'all' || (nf === 'new' ? !x.read : x.kind === nf)), parts = [['Today', (x) => x.min < 1440], ['This week', (x) => x.min >= 1440 && x.min < 7 * 1440], ['Earlier', (x) => x.min >= 7 * 1440]];
    $('#nt-l').innerHTML = list.length ? parts.map(([name, test]) => { const rows = list.filter(test); return rows.length ? `<h2>${name}</h2><ul class="nt-l">${rows.map((x, i) => `<li class="pv in${x.read ? '' : ' new'}" style="--d:${Math.min(i, 5)}"><a href="${x.href}" data-nt="${x.id}"><i class="nt-k nt-${x.kind}">${KI[x.kind]}</i><div><b>${x.read ? '' : '<span class="vh">Unread. </span>'}${esc(x.t)}</b><span>${esc(x.d)}</span></div><time>${ago(x.min)}</time><em>${x.go}${icon('arrow-right')}</em></a><button class="rnd" type="button" data-nt-x="${x.id}" aria-label="Remove: ${esc(x.t)}">${shut}</button></li>`).join('')}</ul>` : ''; }).join('')
      : `<div class="none"><b>${nf === 'new' ? 'You are all caught up' : 'Nothing here yet'}</b><p>${nf === 'new' ? 'Every notification has been read.' : 'Notifications of this kind will show up here.'}</p>${nf === 'all' ? '<a class="btn lime" href="/studio">Open the studio</a>' : '<button class="btn dark" type="button" data-nt-f="all">Show all</button>'}</div>`;
    $('#nt-sw').innerHTML = MAILS.map(([k, n]) => `<li><div><b id="nt-m-${k}">${n}</b></div><button class="sw" type="button" role="switch" aria-checked="${!!NQ.mail[k]}" aria-labelledby="nt-m-${k}" data-mail="${k}"><i></i></button></li>`).join('');
    if (run) UI.arrive($('#nt-l'));
  };
  $('#ap-notifications').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nt], [data-nt-x], [data-nt-f], [data-nt-all]'); if (!b) return; const d = b.dataset;
    if (d.nt) { NQ.notes.find((x) => x.id === +d.nt).read = true; badge(); return; }
    if (d.ntF) nf = d.ntF;
    else if (d.ntX) { const i = NQ.notes.findIndex((x) => x.id === +d.ntX), was = NQ.notes.splice(i, 1)[0]; UI.toast('Notification removed.', 'Undo', () => { NQ.notes.splice(i, 0, was); drawNotes(); }); }
    else { NQ.notes.forEach((x) => { x.read = true; }); UI.toast('All marked as read.'); }
    drawNotes(!!d.ntF); if (d.ntF) { const f = $(`[data-nt-f="${nf}"]`); if (f) f.focus(); }
  });
  // a new result in the Library also leaves a notification
  addEventListener('nq', () => { if (NQ.seq > seen) { const it = NQ.items[0]; seen = NQ.seq; if (it) UI.note({ kind: 'done', t: `Your ${UI.TAG[tool(it.tool).out].toLowerCase()} is ready`, d: it.p, href: '/result-' + it.id, go: 'Open the result' }); } badge(); });

  // ---------- projects ----------
  NQ.folders = [{ id: 1, n: 'Autumn campaign', ids: [8, 5, 4] }, { id: 2, n: 'Shop pictures', ids: [7, 3, 1] }]; NQ.fav = new Set([8, 3]); NQ.shared = new Set([8, 7]);
  NQ.bin = [{ id: 101, tool: 'tts', p: 'First try of the intro line, too fast', days: 9, cost: 2, gone: 2 }];
  let tab = 'folders', open = 0, adding = false, fseq = 2; const KEEP = 30;
  const inside = (f) => f.ids.map(byId).filter(Boolean), nameErr = (v, skip) => (!v ? 'Give the folder a name.' : NQ.folders.some((f) => f !== skip && f.n.toLowerCase() === v.toLowerCase()) ? 'You already have a folder with that name.' : '');
  const tile = (it, extra = '') => `<li class="pv in"><button class="lb-c" type="button" data-it="${it.id}">${UI.pic(it)}<b>${esc(it.p)}</b><small>${tool(it.tool).n}, ${UI.when(it).toLowerCase()}</small></button>${extra}</li>`;
  const drawProjects = (run) => {
    if (!gate('pj')) return; const box = $('#pj-b'), f = NQ.folders.find((x) => x.id === open); if (open && !f) open = 0;
    $$('[data-pj-t]').forEach((b) => { const k = b.dataset.pjT, n = k === 'fav' ? [...NQ.fav].filter(byId).length : k === 'bin' ? NQ.bin.length : NQ.folders.length; b.setAttribute('aria-pressed', k === tab); b.innerHTML = `${k === 'fav' ? 'Favourites' : k === 'bin' ? 'Trash' : 'Folders'}<em>${n}</em>`; });
    if (tab === 'folders' && f) {
      const list = inside(f), rest = NQ.items.filter((it) => !f.ids.includes(it.id));
      box.innerHTML = `<div class="pj-oh"><button class="ck-bk" type="button" data-pj-open="0">${icon('arrow-left')}<span>All folders</span></button><h2 tabindex="-1">${esc(f.n)}<small>${n2(list.length, 'result')}</small></h2><div><button class="btn dark sm" type="button" data-pj-add aria-expanded="${adding}">${icon('plus')}Add results</button><button class="btn line sm" type="button" data-pj-ren>${icon('pencil')}Rename</button><button class="btn red sm" type="button" data-pj-del>${icon('trash')}Delete folder</button></div></div>`
        + (adding ? `<div class="pj-pk"><div><b>Pick results to add</b><button class="btn line sm" type="button" data-pj-add>Done</button></div>${rest.length ? `<ul>${rest.map((it) => `<li><button type="button" data-pj-in="${it.id}">${UI.pic(it)}<span>${esc(it.p)}</span>${icon('plus')}</button></li>`).join('')}</ul>` : '<p>Everything in your Library is already in this folder.</p>'}</div>` : '')
        + (list.length ? `<ul class="lb-g pj-in">${list.map((it) => tile(it, `<button class="rnd pj-x" type="button" data-pj-out="${it.id}" aria-label="Take out of this folder: ${esc(it.p)}">${icon('folder-minus')}</button>`)).join('')}</ul>` : '<div class="none"><b>This folder is empty</b><p>Add results from your Library. A result can sit in more than one folder.</p></div>');
    } else if (tab === 'folders') {
      box.innerHTML = `<ul class="pj-g">${NQ.folders.map((x, i) => { const list = inside(x); return `<li class="pv in" style="--d:${i}"><button class="pj-f" type="button" data-pj-open="${x.id}"><div class="pj-cv">${list.slice(0, 3).map((it) => UI.pic(it)).join('') || '<i>Empty</i>'}</div><b>${esc(x.n)}</b><small>${n2(list.length, 'result')}</small></button></li>`; }).join('')}
        <li class="pv in" style="--d:${NQ.folders.length}"><form class="pj-new" id="f-pj" novalidate>${icon('folder-plus')}<label for="pj-name">New folder</label><input id="pj-name" name="folder" type="text" maxlength="30" autocomplete="off" placeholder="Name it" aria-describedby="pj-name-e"><p class="fd-e" id="pj-name-e" hidden></p><button class="btn dark" type="submit">Make the folder</button></form></li></ul>`;
    } else if (tab === 'fav') {
      const list = NQ.items.filter((it) => NQ.fav.has(it.id));
      box.innerHTML = list.length ? `<ul class="lb-g pj-in">${list.map((it) => tile(it, `<button class="rnd pj-x on" type="button" data-pj-fav="${it.id}" aria-label="Take out of favourites: ${esc(it.p)}">${icon('star')}</button>`)).join('')}</ul>` : '<div class="none"><b>No favourites yet</b><p>Open a result and press Add to favourites. It shows up here.</p><a class="btn dark" href="/library">Open the Library</a></div>';
    } else {
      box.innerHTML = NQ.bin.length ? `<div class="pj-bh"><p>Removed results wait here for ${KEEP} days, then they are deleted for good. Their credits do not come back.</p><button class="btn red sm" type="button" data-pj-empty>${icon('trash')}Empty the trash</button></div><ul class="pj-bin">${NQ.bin.map((it, i) => `<li class="pv in" style="--d:${Math.min(i, 5)}">${UI.pic(it)}<div><b>${esc(it.p)}</b><span>${tool(it.tool).n}. ${it.gone ? `Removed ${n2(it.gone, 'day')} ago` : 'Removed today'}, deleted for good in ${n2(KEEP - it.gone, 'day')}.</span></div><button class="btn dark sm" type="button" data-pj-back="${it.id}">${icon('undo-2')}Put back</button><button class="rnd" type="button" data-pj-kill="${it.id}" aria-label="Delete for good: ${esc(it.p)}">${icon('trash')}</button></li>`).join('')}</ul>`
        : '<div class="none"><b>The trash is empty</b><p>When you remove a result it waits here for 30 days, in case you change your mind.</p></div>';
    }
    if (run) UI.arrive(box);
  };
  const form = (title, label, value, yes, done) => {
    dg.innerHTML = `<div class="dg-b"><button class="rnd dg-x" type="button" data-close aria-label="Close">${shut}</button><h2 id="dg-ok-h">${title}</h2><form id="f-dg" novalidate><div class="fd"><label for="dg-n">${label}</label><input id="dg-n" type="text" maxlength="30" autocomplete="off" value="${esc(value)}" aria-describedby="dg-n-e"><p class="fd-e" id="dg-n-e" hidden></p></div><div class="dg-a"><button class="btn line" type="button" data-close>Cancel</button><button class="btn dark" type="submit">${yes}</button></div></form></div>`;
    $('#f-dg').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#dg-n'), msg = done(i.value.trim()); i.setAttribute('aria-invalid', !!msg); $('#dg-n-e').hidden = !msg; $('#dg-n-e').textContent = msg || ''; if (msg) i.focus(); else dg.close(); });
    dg.showModal(); $('#dg-n').select();
  };
  $('#ap-projects').addEventListener('submit', (e) => {
    if (e.target.id !== 'f-pj') return; e.preventDefault(); const i = $('#pj-name'), v = i.value.trim(), msg = nameErr(v);
    if (msg) { i.setAttribute('aria-invalid', 'true'); $('#pj-name-e').hidden = false; $('#pj-name-e').textContent = msg; i.focus(); return; }
    NQ.folders.push({ id: ++fseq, n: v, ids: [] }); open = fseq; adding = true; drawProjects(true); $('#pj-b h2').focus(); UI.toast(`Folder "${v}" made. Pick what goes in it.`);
  });
  $('#ap-projects').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pj-t], [data-pj-open], [data-pj-add], [data-pj-ren], [data-pj-del], [data-pj-in], [data-pj-out], [data-pj-fav], [data-pj-back], [data-pj-kill], [data-pj-empty]'); if (!b) return; const d = b.dataset, f = NQ.folders.find((x) => x.id === open);
    if (d.pjT) { tab = d.pjT; open = 0; adding = false; drawProjects(true); return; }
    if (d.pjOpen !== undefined) { open = +d.pjOpen; adding = false; drawProjects(true); const h = $('#pj-b h2'); if (h) h.focus(); return; }
    if ('pjAdd' in d) adding = !adding;
    else if ('pjRen' in d) return form('Rename the folder', 'Folder name', f.n, 'Save the name', (v) => { const msg = nameErr(v, f); if (!msg) { f.n = v; drawProjects(); UI.toast('Folder renamed.'); } return msg; });
    else if ('pjDel' in d) return UI.ask({ title: `Delete "${esc(f.n)}"?`, yes: 'Delete the folder', danger: true, note: 'Preview only. Folders last until you reload the page.', lines: ['Only the folder goes. The results in it stay in your Library.'], run: () => { NQ.folders.splice(NQ.folders.indexOf(f), 1); open = 0; drawProjects(true); UI.toast('Folder deleted. Its results are still in your Library.'); } });
    else if (d.pjIn) f.ids.push(+d.pjIn);
    else if (d.pjOut) { const id = +d.pjOut, i = f.ids.indexOf(id); f.ids.splice(i, 1); UI.toast('Taken out of the folder.', 'Undo', () => { f.ids.splice(i, 0, id); drawProjects(); }); }
    else if (d.pjFav) { const id = +d.pjFav; NQ.fav.delete(id); UI.toast('Taken out of your favourites.', 'Undo', () => { NQ.fav.add(id); drawProjects(); }); }
    else if (d.pjBack) { const i = NQ.bin.findIndex((x) => x.id === +d.pjBack), it = NQ.bin.splice(i, 1)[0]; delete it.gone; NQ.items.push(it); NQ.items.sort((a, c) => a.days - c.days || c.id - a.id); NQ.emit(); UI.toast('Back in your Library.'); return; }
    else if (d.pjKill) { const it = NQ.bin.find((x) => x.id === +d.pjKill); return UI.ask({ title: 'Delete this result for good?', yes: 'Delete for good', danger: true, note: 'Preview only. These are samples, so nothing real is deleted.', lines: [`"${esc(it.p)}" cannot be brought back after this.`], run: () => { NQ.bin.splice(NQ.bin.indexOf(it), 1); drawProjects(); UI.toast('Deleted for good.'); } }); }
    else return UI.ask({ title: 'Empty the trash?', yes: 'Delete everything in it', danger: true, note: 'Preview only. These are samples, so nothing real is deleted.', lines: [`${n2(NQ.bin.length, 'result')} will be deleted for good. This cannot be undone.`], run: () => { NQ.bin.length = 0; drawProjects(); UI.toast('The trash is empty.'); } });
    drawProjects();
  });
  // the folder list a result page opens
  UI.pickFolder = (it) => {
    const row = (f) => `<li><button type="button" data-dir="${f.id}" aria-pressed="${f.ids.includes(it.id)}">${icon('folder')}<span>${esc(f.n)}</span><em>${f.ids.includes(it.id) ? 'In this folder' : 'Add'}</em></button></li>`;
    const paint = () => { $('#dg-dir').innerHTML = NQ.folders.length ? NQ.folders.map(row).join('') : '<li><p>You have no folders yet.</p></li>'; };
    dg.innerHTML = `<div class="dg-b"><button class="rnd dg-x" type="button" data-close aria-label="Close">${shut}</button><h2 id="dg-ok-h">Add to a folder</h2><p>A result can sit in more than one folder.</p><ul class="dg-dir" id="dg-dir"></ul><div class="dg-a"><a class="btn line" href="/projects" data-close>Manage folders</a><button class="btn dark" type="button" data-close>Done</button></div></div>`;
    paint(); $('#dg-dir').addEventListener('click', (e) => { const b = e.target.closest('[data-dir]'); if (!b) return; const f = NQ.folders.find((x) => x.id === +b.dataset.dir), i = f.ids.indexOf(it.id); i < 0 ? f.ids.push(it.id) : f.ids.splice(i, 1); paint(); $(`[data-dir="${f.id}"]`).focus(); });
    dg.showModal();
  };
  UI.sharedLink = (id) => `<a class="rt-sh" href="${Nav.url(`shared-${id}`)}">${icon('eye')}<span>See the shared page</span></a>`;

  // ---------- the page a shared link opens ----------
  const sb = $('#shp-b'), s0 = $('#shp-0'), own = $('#shp-own'); let sid = 0, loud = false;
  const hush = () => { if (loud) Sound.stop(); loud = false; };
  const drawShared = () => {
    const id = +Nav.key.split('-')[1], it = NQ.shared.has(id) ? byId(id) : null, mine = !!(it && NQ.user);
    hush(); sid = it ? id : 0; sb.hidden = !it; s0.hidden = !!it; own.hidden = !mine; if (!it) { sb.innerHTML = ''; return; }
    const t = tool(it.tool), who = NQ.user ? esc(NQ.user.name.trim().split(/\s+/).map((w, i) => (i ? w[0].toUpperCase() : w)).slice(0, 2).join(' ')) : 'an Ai Omni Suite user';
    $('#shp-bk').href = '/result-' + id;
    sb.innerHTML = `<section class="shp-st pv in">${UI.stage(it)}</section>
      <section class="shp-i"><div class="pv in" style="--d:1"><small>Shared by ${who}. Made with ${t.n}, ${UI.when(it).toLowerCase()}.</small><h1 tabindex="-1">${esc(it.p)}</h1></div>
        <div class="shp-a pv in" style="--d:2"><a class="btn lime arr" href="/studio" data-tool="${t.id}" data-line="${esc(it.p)}">Make your own from this line<i>${icon('arrow-up-right')}</i></a><button class="btn glass" type="button" data-shp-line>${icon('copy')}<span>Copy the line</span></button></div>
        <ul class="shp-f pv in" style="--d:3"><li><span>Tool</span><b>${t.n}</b></li><li><span>Kind</span><b>${UI.TAG[t.out]}</b></li><li><span>Cost to make</span><b>${cr(it.cost)}</b></li><li><span>Free credits to start</span><b>120</b></li></ul>
        <p class="shp-r"><a class="tx" href="${Nav.url(`tool-${t.id}`)}">About ${t.n}</a><button type="button" data-shp-report>${icon('flag')}Report this result</button></p></section>`;
    const cv = $('[data-solid]', sb); if (cv) makeSolid(cv, 'Copper');
  };
  $('#pg-shared').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-rt-play], [data-shp-line], [data-shp-report], [data-shp-copy], [data-shp-stop]'); if (!b) return; const it = byId(sid), d = b.dataset; if (!it) return;
    if ('rtPlay' in d) {
      const flip = (on) => { loud = on; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); b.innerHTML = icon(on ? 'pause' : 'play'); b.parentNode.classList.toggle('on', on); };
      if (loud) { Sound.stop(); flip(false); return; }
      const done = () => { if (b.isConnected) flip(false); else loud = false; }; flip(true);
      if (tool(it.tool).out === 'music') Sound.music(it.p, undefined, done); else if (Sound.speak(it.p, undefined, undefined, done) === false) UI.toast('This browser cannot read text aloud.');
    }
    else if ('shpLine' in d) UI.copy(it.p, 'Line copied.');
    else if ('shpCopy' in d) UI.copy(location.href, 'Link copied.');
    else if ('shpStop' in d) UI.ask({ title: 'Stop sharing this result?', yes: 'Stop sharing', note: 'Preview only. The link only ever worked inside this page.', lines: ['The link stops working for everyone who has it. The result stays in your Library.', 'You can share it again later with Copy the link.'], run: () => { NQ.shared.delete(it.id); Nav.to('/result-' + it.id); UI.toast('This result is private again.'); } });
    else if (UI.pop) UI.pop('report');
    else UI.ask({ title: 'Report this result', yes: 'Send the report', note: 'Preview only. No report is sent anywhere.', lines: ['Use this if the result breaks the <a class="tx" href="/acceptable-use" data-close>acceptable use policy</a>, for example by showing a real person without their agreement.', 'The person who shared it is not told who reported it.'], run: () => UI.toast('Report written. Nothing is sent in this preview.') });
  });

  // ---------- confirm the email after sign up ----------
  const vb = $('#vf-b'); let tick = 0, wait = 0;
  const cells = () => $$('.vf-d input', vb), stop = () => { clearInterval(tick); tick = 0; };
  const again = () => { const b = $('[data-vf-again]', vb); if (!b) return stop(); b.disabled = wait > 0; b.textContent = wait > 0 ? `Send it again in 0:${String(wait).padStart(2, '0')}` : 'Send it again'; };
  const count = () => { wait = 30; stop(); again(); tick = setInterval(() => { wait -= 1; again(); if (wait <= 0) stop(); }, 1000); };
  const drawVerify = () => {
    const u = NQ.user; stop();
    if (!u) vb.innerHTML = `<h1 tabindex="-1">Nothing to confirm yet</h1><p>Make an account first. We then send a six-digit code to your email.</p><div class="vf-a"><a class="btn dark" href="/signup">Create an account</a><a class="btn line" href="/login">Log in</a></div>`;
    else if (NQ.checked) vb.innerHTML = `<i class="vf-ok" aria-hidden="true">${icon('check')}</i><h1 tabindex="-1">Email confirmed</h1><p>${esc(u.email)} is now the address for your receipts and for getting back into your account.</p><div class="vf-a"><a class="btn lime arr" href="${NQ.want ? '/checkout' : '/welcome'}">${NQ.want ? 'Continue to checkout' : 'Set up your studio'}<i>${icon('arrow-up-right')}</i></a></div>`;
    else {
      vb.innerHTML = `<h1 tabindex="-1">Check your inbox</h1><p>We sent a six-digit code to <b>${esc(u.email)}</b>. It works for 15 minutes.</p>
        <form id="f-vf" novalidate><fieldset class="vf-d"><legend class="vh">Six-digit code</legend>${Array.from({ length: 6 }, (_, i) => `<input type="text" inputmode="numeric" maxlength="1" pattern="[0-9]" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Digit ${i + 1} of 6">`).join('')}</fieldset><p class="fd-e" id="vf-e" role="alert" hidden></p><button class="btn dark" type="submit">Confirm email</button></form>
        <div class="vf-x"><button type="button" data-vf-again></button><button type="button" data-vf-other>Use a different email</button></div><p class="vf-h">${icon('info')}Not there? Look in spam or promotions. The email comes from Ai Omni Suite.</p>`;
      count();
    }
  };
  vb.addEventListener('input', (e) => { const i = e.target; if (!i.matches('.vf-d input')) return; i.value = i.value.replace(/\D/g, '').slice(-1); $('#vf-e').hidden = true; const all = cells(), n = all.indexOf(i); if (i.value && all[n + 1]) all[n + 1].focus(); });
  vb.addEventListener('keydown', (e) => { const i = e.target; if (!i.matches('.vf-d input')) return; const all = cells(), n = all.indexOf(i); if (e.key === 'Backspace' && !i.value && n) { all[n - 1].value = ''; all[n - 1].focus(); e.preventDefault(); } else if (e.key === 'ArrowLeft' && n) all[n - 1].focus(); else if (e.key === 'ArrowRight' && all[n + 1]) all[n + 1].focus(); });
  vb.addEventListener('paste', (e) => { if (!e.target.matches('.vf-d input')) return; const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!t) return; e.preventDefault(); const all = cells(); [...t].forEach((c, n) => { all[n].value = c; }); all[Math.min(t.length, 5)].focus(); });
  vb.addEventListener('submit', (e) => {
    e.preventDefault(); const all = cells(), gap = all.find((i) => !i.value);
    if (gap) { const m = $('#vf-e'); m.hidden = false; m.textContent = 'Enter all six digits of the code.'; gap.focus(); return; }
    NQ.checked = true; drawVerify(); $('h1', vb).focus({ preventScroll: true }); UI.toast('Your email is confirmed.');
  });
  vb.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vf-again], [data-vf-other]'); if (!b) return;
    if ('vfAgain' in b.dataset) { count(); cells().forEach((i) => { i.value = ''; }); cells()[0].focus(); UI.toast('A new code is on its way. Nothing is sent in this preview.'); }
    else { NQ.user = null; NQ.checked = false; NQ.emit(); Nav.to('/signup'); UI.toast('Sign up again with the other address.'); }
  });

  addEventListener('nq:view', (e) => {
    const k = e.detail.k;
    if (k === 'shared') drawShared(); else { hush(); if (sid) { sid = 0; sb.innerHTML = ''; } }
    if (k === 'verify') drawVerify(); else stop();
  });
  addEventListener('nq', () => { if (!NQ.user) NQ.checked = false; if (window.NQview === 'shared') own.hidden = !(sid && NQ.user); });
  UI.draw.notifications = drawNotes; UI.draw.projects = drawProjects;
  badge();
}
