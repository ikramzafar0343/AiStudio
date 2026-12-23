// Presets, the shared feed, and the affiliate page
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI, n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const GROUPS = [...new Set(TOOLS.map((t) => t.g))], slug = (g) => g.toLowerCase().replace(/[^a-z0-9]/g, '');

  // ---------- presets ----------
  const PRESETS = [
    ['txt2img', 'Product on a plinth', 'A ceramic cup on a stone plinth, soft side light, plain clay-coloured backdrop', ['Square', 'Studio light', 'Four pictures']],
    ['txt2vid', 'Slow push-in', 'Slow push in toward a lighthouse at dusk, clouds drift, nothing else moves', ['5 seconds', 'Wide 16:9', 'Slow camera']],
    ['tts', 'Calm explainer', 'Welcome. In the next two minutes we will set up your first project together.', ['Calm voice', 'Medium pace']],
    ['txt2img', 'Poster portrait', 'Profile portrait in orange light, long motion blur, empty space above the head', ['Tall 4:5', 'High contrast']],
    ['music', 'Podcast intro', 'Warm guitar and soft drums, ten seconds, ends on one clean note', ['10 seconds', 'No singing']],
    ['img2vid', 'Product turn', 'Turn the product a quarter to the left while the light sweeps across once', ['5 seconds', 'Square', 'Keep the background']],
    ['cutout', 'Clean cut-out for a shop', 'Keep the product and its soft shadow, clear everything else', ['Soft edge', 'Keep the shadow']],
    ['txt23d', 'Small game prop', 'A small wooden treasure chest with iron bands, lid closed', ['Low detail', 'With colour']],
    ['img2img', 'Same room, new season', 'Keep the room and the furniture, change the light to a snowy morning', ['Keep the layout', 'Four pictures']],
    ['stt', 'Meeting to notes', 'Write out the recording and mark who is speaking', ['Speaker names', 'Time marks']],
    ['upscale', 'Phone clip to 4K', 'Keep faces soft, sharpen edges and any text on screen', ['4K', 'Keep the grain']],
    ['tts', 'Short ad read', 'Three colours. One weekend. The spring sale starts Friday.', ['Bright voice', 'Quick pace']],
    ['vid2vid', 'Night look', 'Same scene at night, wet street, neon reflections, keep every movement', ['Keep the motion', 'Strong change']],
    ['music', 'Background loop', 'Slow soft synth pad, no melody on top, loops without a gap', ['30 seconds', 'Loops']],
    ['img23d', 'Product to 3D', 'Build the whole object from this photo, guess the back from the front', ['Medium detail', 'With colour']],
  ].map(([tool, n, line, set], id) => ({ id, tool, n, line, set }));
  NQ.presets = []; NQ.kept = new Set();
  let tf = 'all', tseq = 100;
  const card = (x, i) => { const t = tool(x.tool), on = NQ.kept.has(x.id);
    return `<li class="tp-c k-${slug(t.g)} pv in" style="--d:${i % 4}"><div class="tp-k"><b>${t.cost}</b><span>${t.cost === 1 ? 'credit' : 'credits'}</span></div><div class="tp-b"><small>${icon(t.i)}${t.n}</small><h2>${esc(x.n)}</h2><blockquote>${esc(x.line)}</blockquote>${x.set.length ? `<ul>${x.set.map((s) => `<li>${s}</li>`).join('')}</ul>` : ''}<div class="tp-a"><a class="btn dark sm" href="/studio" data-tool="${x.tool}" data-line="${esc(x.line)}">Open in the studio${icon('arrow-up-right')}</a>${x.mine ? `<button class="rnd" type="button" data-tp-x="${x.id}" aria-label="Remove ${esc(x.n)}">${icon('trash')}</button>` : `<button class="rnd" type="button" data-tp-k="${x.id}" aria-pressed="${on}" aria-label="Keep ${esc(x.n)}">${icon('bookmark')}</button>`}</div></div></li>`; };
  const drawPresets = () => {
    const mine = NQ.presets.length + NQ.kept.size;
    $('#tp-f').innerHTML = [['all', 'All'], ...GROUPS.map((g) => [g, g === 'Image' ? 'Pictures' : g]), ['mine', 'Yours']].map(([k, n]) => `<button type="button" data-tp-f="${k}" aria-pressed="${k === tf}">${n}${k === 'mine' && mine ? `<em>${mine}</em>` : ''}</button>`).join('');
    const all = [...NQ.presets, ...PRESETS], list = all.filter((x) => (tf === 'all' ? true : tf === 'mine' ? x.mine || NQ.kept.has(x.id) : tool(x.tool).g === tf));
    $('#tp-l').innerHTML = list.length ? list.map(card).join('') : `<li class="none"><b>Nothing kept yet</b><p>Press the bookmark on a preset, or save a line of your own below.</p><button class="btn dark" type="button" data-tp-f="all">Show all presets</button></li>`;
  };
  const toolSel = $('#tp-tool'); toolSel.innerHTML = TOOLS.map((t) => `<option value="${t.id}">${t.n}</option>`).join('');
  $('#pg-templates').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tp-f], [data-tp-k], [data-tp-x]'); if (!b) return; const d = b.dataset;
    if (d.tpF) { tf = d.tpF; drawPresets(); UI.arrive($('#tp-l')); const f = $(`[data-tp-f="${tf}"]`); if (f) f.focus(); return; }
    if (d.tpK) { const id = +d.tpK, on = !NQ.kept.has(id); on ? NQ.kept.add(id) : NQ.kept.delete(id); UI.toast(on ? 'Kept. Find it under Yours.' : 'Taken out of Yours.'); drawPresets(); const k = $(`[data-tp-k="${id}"]`); if (k) k.focus(); return; }
    const i = NQ.presets.findIndex((x) => x.id === +d.tpX), was = NQ.presets.splice(i, 1)[0]; drawPresets();
    UI.toast('Preset removed.', 'Undo', () => { NQ.presets.splice(i, 0, was); drawPresets(); });
  });
  UI.wire($('#f-tp'), 'Saving', (v) => {
    NQ.presets.unshift({ id: ++tseq, tool: toolSel.value, n: v.name.trim(), line: v.message.trim(), set: [], mine: true }); tf = 'mine'; drawPresets();
    $('#f-tp').reset(); UI.toast('Preset saved under Yours.'); $('#tp-f').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); $('[data-tp-f="mine"]').focus({ preventScroll: true });
  });

  // ---------- shared feed ----------
  Object.assign(UI.alt || (UI.alt = {}), { lemon: 'Halved and whole lemons on wet cobalt blue tiles in hard sunlight', owl: 'A snowy owl with yellow eyes against a teal backdrop', fuel: 'A small petrol station glowing in the desert at dusk', marble: 'Glass marbles with coloured swirls on a mirror surface', storm: 'A storm wave breaking against a white lighthouse', bonsai: 'A bonsai tree in a black pot on a white cube, pink backdrop', sail: 'A white sailboat on clear turquoise water seen from above', brew: 'Espresso pouring into a glass cup with steam rising' });
  const FEED = [
    ['lemon', 'txt2img', 'Halved lemons on cobalt tiles, hard midday sun, seen from above', 'xl'],
    ['owl', 'txt2img', 'Snowy owl portrait, teal backdrop, soft studio light', 'tall'],
    ['', 'tts', 'Welcome back. Tonight we follow the river to the sea.', ''],
    ['', 'music', 'Warm guitar and soft drums, ten seconds', ''],
    ['fuel', 'txt2vid', 'Lonely desert petrol station at dusk, the lights come on, camera holds still', 'wide'],
    ['storm', 'img2vid', 'A wave breaks over the lighthouse and the spray drifts left', 'tall'],
    ['marble', 'img2img', 'Same marbles on a mirror floor in a dark room', 'tall'],
    ['sail', 'txt2vid', 'One sailboat crossing clear shallow water, seen from straight above', 'wide'],
    ['bonsai', 'txt2img', 'Bonsai in a black pot on a white cube, pink backdrop', 'tall'],
    ['', 'music', 'Slow synth pad for a night drive, no drums', 'wide'],
    ['brew', 'img2vid', 'Espresso pours into a glass cup, steam rises, slow motion', 'tall'],
    ['', 'tts', 'Three colours. One weekend. The spring sale starts Friday.', 'wide'],
  ].map(([img, id, line, size], n) => ({ n, img, id, line, size }));
  const XK = { Image: 'pic', Video: 'vid' }, kind = (x) => XK[tool(x.id).g] || 'snd';
  NQ.liked = new Set(); let xf = 'all';
  const drawFeed = () => {
    $('#xp-f').innerHTML = [['all', 'All'], ['pic', 'Pictures'], ['vid', 'Video'], ['snd', 'Voice and music'], ['saved', 'Saved']].map(([k, n]) => `<button type="button" data-xp-f="${k}" aria-pressed="${k === xf}">${n}${k === 'saved' && NQ.liked.size ? `<em>${NQ.liked.size}</em>` : ''}</button>`).join('');
    const list = FEED.filter((x) => xf === 'all' || (xf === 'saved' ? NQ.liked.has(x.n) : kind(x) === xf));
    $('#xp-n').textContent = xf === 'saved' ? `${n2(list.length, 'result')} saved` : n2(list.length, 'result');
    $('#xp-g').innerHTML = list.length ? list.map((x, i) => { const t = tool(x.id), k = kind(x), on = NQ.liked.has(x.n);
      return `<li class="xp-i ${x.size}${x.img ? '' : ` snd${t.out === 'music' ? ' mu' : ''}`} pv in" style="--d:${i % 4}"><a href="/studio" data-tool="${x.id}" data-line="${esc(x.line)}">${x.img ? `<img src="/img/${x.img}.webp" alt="${UI.alt[x.img]}" loading="lazy">` : UI.wave(x.size ? 34 : 18, x.n * 1.7)}<span class="xp-k">${icon(k === 'vid' ? 'play' : t.i)}${t.n}${k === 'vid' ? ', 5 seconds' : ''}</span><span class="xp-l"><b>${esc(x.line)}</b><em>Start from this line${icon('arrow-up-right')}</em></span></a><button class="rnd xp-sv" type="button" data-xp="${x.n}" aria-pressed="${on}" aria-label="Save: ${esc(x.line)}">${icon('heart')}</button></li>`; }).join('')
      : `<li class="none"><b>Nothing saved yet</b><p>Press the heart on a result to keep it here for later.</p><button class="btn dark" type="button" data-xp-f="all">Show everything</button></li>`;
  };
  $('#pg-explore').addEventListener('click', (e) => {
    const b = e.target.closest('[data-xp-f], [data-xp]'); if (!b) return; const d = b.dataset;
    if (d.xpF) { xf = d.xpF; drawFeed(); UI.arrive($('#xp-g')); const f = $(`[data-xp-f="${xf}"]`); if (f) f.focus(); return; }
    const n = +d.xp, on = !NQ.liked.has(n); on ? NQ.liked.add(n) : NQ.liked.delete(n);
    if (xf === 'saved') drawFeed(); else { b.setAttribute('aria-pressed', on); const s = $('[data-xp-f="saved"]'); s.innerHTML = `Saved${NQ.liked.size ? `<em>${NQ.liked.size}</em>` : ''}`; }
    UI.toast(on ? 'Saved. Find it under Saved.' : 'Removed from Saved.');
  });

  // ---------- affiliates ----------
  const RATE = 0.2, paid = PLANS.filter((x) => x.m), WHERE = ['Website or blog', 'Video channel', 'Newsletter', 'Social posts', 'Client work'], usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  let ap = paid[0].id; const where = new Set([WHERE[0]]);
  const drawEarn = () => {
    const n = +$('#af-n').value, pl = paid.find((x) => x.id === ap), one = n * pl.m * RATE;
    $('#af-nv').textContent = n; $('#af-n').style.setProperty('--f', ((n - 1) / 39) * 100 + '%');
    $('#af-p').innerHTML = paid.map((x) => `<button type="button" data-af-p="${x.id}" aria-pressed="${x.id === ap}">${x.n}, $${x.m} a month</button>`).join('');
    $('#af-o').innerHTML = [['In your first month', one], ['In month twelve', one * 12], ['Across the first year', one * 78]].map(([k, v], i) => `<div${i === 2 ? ' class="sum"' : ''}><dt>${k}</dt><dd>${usd(v)}</dd></div>`).join('');
  };
  const drawWhere = () => { $('#af-w').innerHTML = WHERE.map((w) => `<button type="button" data-af-w="${w}" aria-pressed="${where.has(w)}">${w}</button>`).join(''); };
  $('#af-n').addEventListener('input', drawEarn);
  $('#pg-affiliate').addEventListener('click', (e) => {
    const b = e.target.closest('[data-af-p], [data-af-w], [data-af-go], [data-af-again]'); if (!b) return; const d = b.dataset;
    if (d.afP) { ap = d.afP; drawEarn(); $(`[data-af-p="${ap}"]`).focus(); }
    else if (d.afW) { where.has(d.afW) ? where.delete(d.afW) : where.add(d.afW); drawWhere(); $(`[data-af-w="${d.afW}"]`).focus(); }
    else if ('afGo' in d) { $('#af-form').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); $('#af-name').focus({ preventScroll: true }); }
    else { $('#af-ok').hidden = true; $('#f-af').hidden = false; $('#af-name').focus(); }
  });
  UI.wire($('#f-af'), 'Sending', (v) => { const ok = $('#af-ok'); $('#f-af').hidden = true; ok.hidden = false;
    $('p', ok).textContent = `Thanks, ${v.name.split(' ')[0]}. We would answer at ${v.email} about sharing through ${where.size ? [...where].join(', ').toLowerCase() : 'your own channels'}. Nothing was sent in this preview.`; $('h2', ok).focus(); });

  addEventListener('nq:view', (e) => { const k = e.detail.k; if (k === 'templates') drawPresets(); else if (k === 'explore') drawFeed(); else if (k === 'affiliate') { drawEarn(); drawWhere(); } });
}
