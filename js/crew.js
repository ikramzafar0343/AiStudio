// Team seats, saved voices, invite a friend, and the welcome steps after sign up
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, fmt } = UI, initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  // every signed-in page here has a notice for visitors who are not logged in
  const gate = (k) => { const on = !!NQ.user; $(`#${k}-0`).hidden = on; $(`#${k}-in`).hidden = !on; return on; };
  const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); UI.toast(ok); } catch (err) { UI.toast('Copying is blocked here. Select the text and copy it by hand.'); } };
  UI.gate = gate; UI.copy = copy;

  // ---------- team ----------
  const SEATS = 5; NQ.team = [{ name: 'Maya Chen', email: 'maya.chen@example.com', role: 'Editor' }, { name: 'Omar Haddad', email: 'omar.haddad@example.com', role: 'Viewer', pending: true }];
  let role = 'Editor';
  const drawTeam = () => {
    if (!gate('tm')) return; const paid = NQ.plan === 'studio', all = [{ name: NQ.user.name, email: NQ.user.email, role: 'Owner' }, ...NQ.team], free = SEATS - all.length;
    $('#tm-lock').hidden = paid; $('#tm-on').hidden = !paid; if (!paid) return;
    $('#tm-n').textContent = `${all.length} of ${SEATS} seats used`;
    $('#tm-seats').innerHTML = Array.from({ length: SEATS }, (_, i) => { const m = all[i]; return m ? `<li class="${m.pending ? 'wait' : 'on'}"><b>${initials(m.name)}</b><span>${esc(m.name.split(' ')[0])}</span></li>` : `<li><button type="button" data-tm-add aria-label="Invite someone to this seat">${icon('plus')}</button><span>Free seat</span></li>`; }).join('');
    $('#tm-l').innerHTML = all.map((m, i) => `<li><b class="av">${initials(m.name)}</b><div><b>${esc(m.name)}${i ? '' : ' (you)'}</b><span>${esc(m.email)}</span></div><em>${m.pending ? 'Invited, not joined yet' : i ? 'Joined' : (UI.badge ? UI.badge('dark', 'Owner') : 'Owner')}</em>${i
      ? `<label class="vh" for="tm-r${i}">Role for ${esc(m.name)}</label><select id="tm-r${i}" data-tm-role="${i - 1}"><option${m.role === 'Editor' ? ' selected' : ''}>Editor</option><option${m.role === 'Viewer' ? ' selected' : ''}>Viewer</option></select><button class="rnd" type="button" data-tm-out="${i - 1}" aria-label="Remove ${esc(m.name)}">${icon('trash')}</button>` : '<span class="tm-own">Pays for the plan</span>'}</li>`).join('');
    const full = free <= 0; $('#f-tm [type=submit]').disabled = full; $('#tm-mail').disabled = full; $('#tm-full').hidden = !full;
    $$('[data-tm-pick]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tmPick === role));
  };
  UI.wire($('#f-tm'), 'Sending', (v) => { const n = v.email.split('@')[0].split(/[._-]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); NQ.team.push({ name: n, email: v.email, role, pending: true }); drawTeam(); UI.toast(`Invite written for ${v.email}. Nothing is sent in this preview.`); });

  // ---------- saved voices ----------
  const SLOTS = { free: 0, creator: 3, studio: 10 }; let vseq = 2, said = 0, editing = 0;
  NQ.voices = [{ id: 1, n: 'My narration voice', tone: 'Warm', lang: 'English', days: 3, line: 'Welcome back. Tonight we follow the river to the sea.' }, { id: 2, n: 'Podcast intro', tone: 'Deep', lang: 'English', days: 12, line: 'This is the weekly show about small studios and big ideas.' }];
  const hush = () => { if (said) Sound.stop(); said = 0; };
  const drawVoices = () => {
    if (!gate('vc')) return; const max = SLOTS[NQ.plan], n = NQ.voices.length, left = Math.max(0, max - n);
    $('#vc-lock').hidden = !!max; $('#vc-on').hidden = !max; if (!max) { $('#vc-n').textContent = 'Not part of the Free plan'; $('#vc-bar').style.width = '0%'; return; }
    $('#vc-n').innerHTML = `<b>${n}</b> of ${max} ${max === 1 ? 'slot' : 'slots'} used on the ${PLANS.find((p) => p.id === NQ.plan).n} plan`; $('#vc-bar').style.width = Math.min(100, n / max * 100) + '%';
    $('#vc-g').innerHTML = NQ.voices.map((v, i) => `<li class="vc-c c${i % 3}">
        <div class="vc-w"><button class="vc-p" type="button" data-vc-play="${v.id}" aria-label="${said === v.id ? 'Stop' : 'Play a sample of'} ${esc(v.n)}" aria-pressed="${said === v.id}">${icon(said === v.id ? 'pause' : 'play')}</button>${UI.wave(22, v.id * 2.3)}</div>
        ${editing === v.id ? `<form data-vc-form="${v.id}"><label class="vh" for="vc-i">Name of this voice</label><input id="vc-i" value="${esc(v.n)}" maxlength="40" autocomplete="off"><button class="btn dark sm" type="submit">Save</button></form>` : `<h2>${esc(v.n)}</h2>`}
        <p>${v.tone}, ${v.lang}. Saved ${UI.when(v).toLowerCase()}.</p>
        <div class="vc-a"><a class="btn dark sm" href="/studio" data-tool="tts" data-line="${esc(v.line)}">Use in Text to speech</a><button class="rnd" type="button" data-vc-edit="${v.id}" aria-label="Rename ${esc(v.n)}">${icon('pencil')}</button><button class="rnd" type="button" data-vc-del="${v.id}" aria-label="Delete ${esc(v.n)}">${icon('trash')}</button></div></li>`).join('')
      + (left ? `<li><a class="vc-new" href="/studio" data-tool="clone"><i>${icon('plus')}</i><b>Add a voice</b><span>Record 30 seconds in Voice cloning. ${left} ${left === 1 ? 'slot' : 'slots'} left.</span></a></li>` : `<li><a class="vc-new" href="/billing"><i>${icon('arrow-up-right')}</i><b>All slots are used</b><span>Delete a voice, or move to a bigger plan.</span></a></li>`);
    if (editing) { const i = $('#vc-i'); i.focus(); i.select(); }
  };
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-vc-form]'); if (!f) return; e.preventDefault(); const v = NQ.voices.find((x) => x.id === +f.dataset.vcForm), n = $('input', f).value.trim(); if (n) v.n = n; editing = 0; drawVoices(); UI.toast('Name saved.'); });

  // ---------- invite a friend ----------
  const GIFT = 200, MOST = 5; NQ.ref = { sent: [], joined: 0 };
  const code = () => (NQ.user.name.replace(/[^a-z]/gi, '').slice(0, 4) || 'OMNI').toUpperCase() + '-4K7Q', link = () => `https://aiomnisuite.example/r/${code()}`;
  const drawInvite = () => {
    if (!gate('iv')) return; const r = NQ.ref;
    $('#iv-link').value = link(); $('#iv-n').textContent = `${r.joined} of ${MOST} friends joined`; $('#iv-got').textContent = `${cr(r.joined * GIFT)} earned so far`;
    $('#iv-dots').innerHTML = Array.from({ length: MOST }, (_, i) => `<li class="${i < r.joined ? 'on' : ''}">${i < r.joined ? icon('check') : i + 1}</li>`).join('');
    $('#iv-l').innerHTML = r.sent.length ? r.sent.map((s, i) => `<li><b class="av">${esc(s.email[0].toUpperCase())}</b><div><b>${esc(s.email)}</b><span>${s.in ? `Joined. You both got ${cr(GIFT)}.` : 'Invited, not joined yet'}</span></div>${s.in ? `<em class="tg">+${GIFT}</em>` : `<button class="btn line sm" type="button" data-iv-join="${i}">Preview: friend joins</button>`}</li>`).join('') : '<li class="iv-e">Nobody invited yet. Send the link, or add an email below.</li>';
  };
  UI.wire($('#f-iv'), 'Adding', (v) => { if (NQ.ref.sent.some((s) => s.email === v.email)) { UI.toast('That email is already on the list.'); return; } NQ.ref.sent.unshift({ email: v.email }); drawInvite(); UI.toast(`Invite written for ${v.email}. Nothing is sent in this preview.`); });

  // ---------- welcome, after sign up ----------
  const WAYS = [['txt2img', 'Pictures', ['A cold drink can in a splash of orange juice, blue background', 'Orange armchair in a sunlit white room', 'Empty street on a rainy night, neon reflections']], ['txt2vid', 'Video', ['Slow push in on a lighthouse, clouds drifting past', 'Surfer inside a turquoise wave at golden hour', 'Red vintage car on an empty desert road']],
    ['tts', 'Voice', ['Welcome back. Tonight we follow the river to the sea.', 'Ready. Set. Go.', 'Thanks for listening. See you next week.']], ['music', 'Music', ['Slow warm synth, soft bass, late night drive', 'Bright guitar loop for a morning vlog', 'Calm piano for a product film']], ['txt23d', '3D', ['Small treasure chest with brass bands, game art style', 'Ceramic robot head with an orange glass visor', 'Low stone bridge covered in moss']]];
  let step = 0, way = 0, pick = 0;
  const drawWelcome = (fresh) => {
    if (fresh) { step = 0; way = 0; pick = 0; } const [id, kind, lines] = WAYS[way], t = tool(id), first = NQ.user ? NQ.user.name.split(' ')[0] : '';
    $$('#wl-pr i').forEach((b, i) => b.classList.toggle('on', i <= step)); $('#wl-pr').setAttribute('aria-label', `Step ${step + 1} of 3`);
    $('#wl-b').innerHTML = step === 0 ? `<h1 tabindex="-1">${first ? `Welcome, ${esc(first)}.` : 'Welcome.'} <span class="g">What do you want to make first?</span></h1><div class="wl-o" role="radiogroup" aria-label="What to make first">${WAYS.map(([wid, n], i) => `<button type="button" role="radio" aria-checked="${i === way}" data-wl-way="${i}"><i>${icon(tool(wid).i)}</i><b>${n}</b><span>${cr(tool(wid).cost)}</span></button>`).join('')}</div>`
      : step === 1 ? `<h1 tabindex="-1">Pick a line <span class="g">to start with</span></h1><p>You can change every word in the studio.</p><div class="wl-o ln" role="radiogroup" aria-label="Line to start with">${lines.map((l, i) => `<button type="button" role="radio" aria-checked="${i === pick}" data-wl-line="${i}"><b>${esc(l)}</b></button>`).join('')}</div>`
        : `<h1 tabindex="-1">You are set. <span class="g">Your first result is one press away.</span></h1><ul class="wl-s"><li><span>Tool</span><b>${t.n}</b></li><li><span>This try costs</span><b>${cr(t.cost)}</b></li><li><span>You have</span><b>${cr(NQ.credits)}</b></li></ul>`;
    $('#wl-f').innerHTML = `${step ? `<button class="btn line" type="button" data-wl-go="-1">Back</button>` : '<a class="tx" href="/dashboard">Skip for now</a>'}${step < 2 ? `<button class="btn dark arr" type="button" data-wl-go="1">Next<i>${icon('arrow-right')}</i></button>` : `<a class="btn lime arr" href="/studio" data-tool="${id}" data-line="${esc(lines[pick])}">Create it in the studio<i>${icon('arrow-up-right')}</i></a>`}`;
    $('#wl-p').innerHTML = `<span class="wl-k">${icon(t.i)}${t.n}</span><p class="${step ? '' : 'dim'}">${esc(step ? lines[pick] : `Your first line about ${kind.toLowerCase()} goes here`)}</p><div class="wl-c"><span>${t.needs ? 'Add a file' : 'Just text'}</span><b>Create<em>${t.cost}</em></b></div>`;
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tm-add], [data-tm-pick], [data-tm-out], [data-vc-play], [data-vc-edit], [data-vc-del], [data-iv-copy], [data-iv-join], [data-wl-way], [data-wl-line], [data-wl-go]'); if (!b) return; const d = b.dataset;
    if ('tmAdd' in d) $('#tm-mail').focus();
    else if (d.tmPick) { role = d.tmPick; $$('[data-tm-pick]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    else if (d.tmOut) { const m = NQ.team[+d.tmOut]; UI.ask({ title: `Remove ${m.name}?`, yes: 'Remove from the team', danger: true, note: 'Preview only. Sample teammates come back when you reload.', lines: [`${m.name} loses access to the shared Library and credits at once.`, 'What they made stays in the Library.'], run: () => { NQ.team.splice(+d.tmOut, 1); drawTeam(); UI.toast(`${m.name} was removed.`); } }); }
    else if (d.vcPlay) { const v = NQ.voices.find((x) => x.id === +d.vcPlay), was = said; hush(); if (was !== v.id) { said = v.id; const done = () => { if (said === v.id) { said = 0; if (window.NQview === 'voices') drawVoices(); } }; if (Sound.speak(v.line, v.tone, v.lang, done) === false) { said = 0; UI.toast('This browser cannot read text aloud.'); } } drawVoices(); const again = $(`[data-vc-play="${v.id}"]`); if (again) again.focus(); }
    else if (d.vcEdit) { editing = editing === +d.vcEdit ? 0 : +d.vcEdit; drawVoices(); }
    else if (d.vcDel) { const v = NQ.voices.find((x) => x.id === +d.vcDel); UI.ask({ title: `Delete "${v.n}"?`, yes: 'Delete this voice', danger: true, note: 'Preview only. Sample voices come back when you reload.', lines: ['The voice and its recording are removed for good.', 'Results already made with it stay in your Library.'], run: () => { hush(); NQ.voices = NQ.voices.filter((x) => x !== v); drawVoices(); UI.toast('Voice deleted.'); } }); }
    else if ('ivCopy' in d) copy(link(), 'Link copied.');
    else if (d.ivJoin) { const r = NQ.ref; if (r.joined >= MOST) { UI.toast(`The reward stops after ${MOST} friends.`); return; } r.sent[+d.ivJoin].in = true; r.joined++; NQ.credits += GIFT; NQ.emit(); UI.toast(`${cr(GIFT)} added to your balance.`); }
    else if (d.wlWay) { way = +d.wlWay; pick = 0; drawWelcome(); $(`[data-wl-way="${way}"]`).focus(); }
    else if (d.wlLine) { pick = +d.wlLine; drawWelcome(); $(`[data-wl-line="${pick}"]`).focus(); }
    else if (d.wlGo) { step = Math.max(0, Math.min(2, step + +d.wlGo)); drawWelcome(); $('#wl-b h1').focus({ preventScroll: true }); }
  });
  document.addEventListener('change', (e) => { const s = e.target.closest('[data-tm-role]'); if (s) { NQ.team[+s.dataset.tmRole].role = s.value; UI.toast(`Role changed to ${s.value}.`); } });
  // arrow keys move through the welcome choices, as in any radio group
  $('#wl-b').addEventListener('keydown', (e) => { const g = e.target.closest('[role=radio]'); if (!g || !/^Arrow/.test(e.key)) return; e.preventDefault(); const all = $$('[role=radio]', $('#wl-b')), n = all[(all.indexOf(g) + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length]; n.click(); });

  Object.assign(UI.draw, { team: drawTeam, voices: drawVoices, invite: drawInvite });
  addEventListener('nq:view', (e) => { const { k, fresh } = e.detail; if (k !== 'voices') hush(); if (k === 'voices' && fresh) editing = 0; if (k === 'welcome') drawWelcome(fresh); });
}
