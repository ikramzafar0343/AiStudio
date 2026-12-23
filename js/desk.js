// Brand kit, the activity queue, and the owner's admin panel
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, gate } = UI, n2 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, num = (n) => n.toLocaleString('en-US');
  const L = (rows) => rows.map(([k, v]) => `<span style="color:var(--mute)">${k}</span><br>${esc(String(v))}`);
  const NOTE = 'Preview only. Nothing is charged, sent or removed for real.';

  // ---------- brand kit ----------
  const TYPES = [['sans', 'Clean sans', 'inherit'], ['serif', 'Classic serif', 'Georgia, "Times New Roman", serif'], ['mono', 'Typewriter', 'ui-monospace, Consolas, "Courier New", monospace'], ['narrow', 'Condensed', '"Arial Narrow", "Roboto Condensed", Arial, sans-serif']];
  const TONES = { Friendly: 'Come and see what is new', Bold: 'New. Now.', Calm: 'Take your time with it', Playful: 'Guess what just landed', Formal: 'Introducing the new collection', Direct: 'New collection, out today' };
  NQ.kit = { name: '', line: '', cols: ['#0b0b0c', '#d4f65a', '#1f6fe5'], type: 'sans', tone: ['Friendly', 'Direct'], on: true };
  const ink = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#0b0b0c' : '#ffffff'; };
  const kitText = () => { const k = NQ.kit, t = TYPES.find((x) => x[0] === k.type)[1].toLowerCase();
    return `Use ${k.cols.join(', ')} as the main colours. Set any text in a ${t} typeface.${k.tone.length ? ` Keep the tone ${(k.tone.length > 2 ? k.tone.slice(0, -1).join(', ') + ' and ' + k.tone[k.tone.length - 1] : k.tone.join(' and ')).toLowerCase()}.` : ''}${k.line ? ` End with the line "${k.line}".` : ''}`; };
  const drawPoster = () => {
    const k = NQ.kit, [a, b = '#ffffff', c = b] = k.cols, f = TYPES.find((x) => x[0] === k.type)[2], name = k.name || 'Your brand';
    $('#bk-pp').innerHTML = `<div class="bk-po" style="background:${a};color:${ink(a)};font-family:${f}"><small>${esc(name)}</small><b>${TONES[k.tone[0]] || 'Your headline goes here'}</b><p>${esc(k.line) || 'Your sign-off line'}</p><span style="background:${b};color:${ink(b)}">See what is new</span><i style="background:${c}"></i><ul aria-hidden="true">${k.cols.map((x) => `<li style="background:${x}"></li>`).join('')}</ul></div>`;
    $('#bk-x').textContent = kitText(); $('#bk-on').setAttribute('aria-checked', k.on); $('.bk-x').classList.toggle('off', !k.on);
  };
  const drawKit = () => {
    if (!gate('bk')) return; const k = NQ.kit;
    if (!k.name) k.name = NQ.user.name.split(' ')[0] + ' Studio';
    $('#bk-name').value = k.name; $('#bk-line').value = k.line;
    $('#bk-c').innerHTML = k.cols.map((x, i) => `<li><i style="background:${x}"></i><span><b>${x.toUpperCase()}</b>${i === 0 ? 'Background' : i === 1 ? 'Accent' : 'Extra'}</span><button class="rnd" type="button" data-bk-x="${i}" aria-label="Remove ${x}"${k.cols.length < 2 ? ' disabled' : ''}>${icon('x')}</button></li>`).join('');
    $('[data-bk-add]').disabled = k.cols.length >= 6;
    $('#bk-t').innerHTML = TYPES.map(([id, n, f]) => `<button type="button" role="radio" aria-checked="${id === k.type}" data-bk-t="${id}"><b style="font-family:${f}">Aa</b><span>${n}</span></button>`).join('');
    $('#bk-v').innerHTML = Object.keys(TONES).map((t) => `<button type="button" data-bk-v="${t}" aria-pressed="${k.tone.includes(t)}">${t}</button>`).join('');
    drawPoster();
  };
  const bk = $('#ap-brand');
  bk.addEventListener('input', (e) => { const k = NQ.kit; if (e.target.id === 'bk-name') k.name = e.target.value.trim(); else if (e.target.id === 'bk-line') k.line = e.target.value.trim(); else return; drawPoster(); });
  bk.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bk-x], [data-bk-add], [data-bk-t], [data-bk-v], [data-bk-save], [data-bk-copy], #bk-on'); if (!b) return; const d = b.dataset, k = NQ.kit;
    if ('bkSave' in d) { UI.toast('Brand kit saved.'); return; }
    if ('bkCopy' in d) { UI.copy(kitText(), 'Kit text copied.'); return; }
    if (b.id === 'bk-on') { k.on = !k.on; drawPoster(); return; }
    if (d.bkX) { const i = +d.bkX, was = k.cols.splice(i, 1)[0]; drawKit(); UI.toast(`${was.toUpperCase()} removed.`, 'Undo', () => { k.cols.splice(i, 0, was); drawKit(); }); $('#bk-pick').focus(); return; }
    if ('bkAdd' in d) { const v = $('#bk-pick').value.toLowerCase(); if (k.cols.includes(v)) { UI.toast('That colour is already in the kit.'); return; } k.cols.push(v); drawKit(); $('[data-bk-add]').disabled ? $('#bk-pick').focus() : $('[data-bk-add]').focus(); return; }
    if (d.bkT) { k.type = d.bkT; drawKit(); $(`[data-bk-t="${k.type}"]`).focus(); return; }
    const i = k.tone.indexOf(d.bkV); if (i > -1) k.tone.splice(i, 1); else if (k.tone.length >= 3) { UI.toast('Pick up to three words.'); return; } else k.tone.push(d.bkV);
    drawKit(); $(`[data-bk-v="${d.bkV}"]`).focus();
  });
  UI.draw.brand = drawKit;

  // ---------- activity ----------
  NQ.jobs = [
    { id: 14, tool: 'txt2vid', p: 'Slow push in toward a lighthouse at dusk', st: 'run', pct: 62 },
    { id: 15, tool: 'txt2img', p: 'Halved lemons on cobalt tiles, hard midday sun', st: 'wait' },
    { id: 16, tool: 'music', p: 'Warm guitar and soft drums, ten seconds', st: 'wait' },
    { id: 17, tool: 'tts', p: 'Three colours. One weekend. The spring sale starts Friday.', st: 'wait' },
    { id: 13, tool: 'upscale', p: 'Mountain ridge clip, phone footage to 4K', st: 'fail' },
  ];
  const SLOTS = { free: 1, creator: 3, studio: 6 }, STEP = { image: 9, cutout: 14, video: 3, upscale: 4, voice: 12, text: 12, music: 6, solid: 4 };
  let tick = 0, jseq = 17;
  const jobs = (st) => NQ.jobs.filter((j) => j.st === st), job = (id) => NQ.jobs.find((j) => j.id === +id);
  const done = () => [...jobs('done').map((j) => ({ ...j, href: '/library' })), ...NQ.items.slice(0, 3).map((it) => ({ id: 'r' + it.id, tool: it.tool, p: it.p, href: '/result-' + it.id }))];
  const left = (j) => { const s = Math.ceil((100 - j.pct) / (STEP[tool(j.tool).out] || 5)); return s < 60 ? `About ${n2(s, 'second')} left` : `About ${n2(Math.ceil(s / 60), 'minute')} left`; };
  const drawJobs = (run) => {
    if (!gate('jb')) return;
    const r = jobs('run'), w = jobs('wait'), f = jobs('fail'), d = done(), pl = PLANS.find((x) => x.id === NQ.plan) || PLANS[0];
    $('#jb-n').innerHTML = [['Being made', r.length, 'on'], ['Waiting', w.length], ['Finished today', d.length], [`At once on ${pl.n}`, SLOTS[pl.id] || 1]].map(([k, v, c]) => `<li${c && v ? ' class="on"' : ''}><b>${v}</b><span>${k}</span></li>`).join('');
    const row = (j, body) => { const t = tool(j.tool); return `<i class="jb-i">${icon(t.i)}</i><div class="jb-t"><b>${esc(j.p)}</b><span>${t.n}, ${cr(t.cost)}</span></div>${body}`; };
    $('#jb-l').innerHTML = (r.length || w.length ? '' : `<div class="none"><b>Nothing is being made</b><p>Start something in the studio and it shows up here while it is made.</p><a class="btn lime" href="/studio">Open the studio</a></div>`)
      + r.map((j) => `<article class="jb-r pv in" data-jb-run="${j.id}"><div class="jb-rt">${row(j, `<button class="btn glass sm" type="button" data-jb-x="${j.id}">${icon('x')}Cancel</button>`)}</div><div class="jb-p"><b><span data-jb-pct>${j.pct}</span>%</b><p data-jb-eta>${left(j)}</p></div><div class="jb-bar" role="progressbar" aria-label="Progress of ${esc(j.p)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${j.pct}"><u style="width:${j.pct}%"></u></div></article>`).join('')
      + (w.length ? `<h2>Waiting</h2><ol class="jb-w">${w.map((j, i) => `<li class="pv in" style="--d:${Math.min(i, 4)}">${row(j, `<div class="jb-a">${i ? `<button class="btn line sm" type="button" data-jb-up="${j.id}">${icon('arrow-up-to-line')}Move to front</button>` : '<em>Next</em>'}<button class="rnd" type="button" data-jb-x="${j.id}" aria-label="Cancel ${esc(j.p)}">${icon('x')}</button></div>`)}</li>`).join('')}</ol>` : '')
      + (f.length ? `<h2>Did not finish</h2><ul class="jb-d">${f.map((j) => `<li class="bad pv in">${row(j, `<div class="jb-a"><em>${cr(tool(j.tool).cost)} came back</em><button class="btn line sm" type="button" data-jb-re="${j.id}">${icon('refresh-cw')}Try again</button></div>`)}</li>`).join('')}</ul>` : '')
      + (d.length ? `<h2>Finished today</h2><ul class="jb-d">${d.map((j, i) => `<li class="pv in" style="--d:${Math.min(i, 4)}">${row(j, `<div class="jb-a"><a class="btn line sm" href="${j.href}">${j.href === '/library' ? 'Open the Library' : 'Open the result'}${icon('arrow-up-right')}</a></div>`)}</li>`).join('')}</ul>` : '');
    if (run) UI.arrive($('#jb-l'));
  };
  const next = () => { const s = SLOTS[NQ.plan] || 1; while (jobs('run').length < s && jobs('wait').length) { const j = jobs('wait')[0]; j.st = 'run'; j.pct = 0; } };
  const beat = () => {
    if (window.NQview !== 'activity' || !NQ.user) { clearInterval(tick); tick = 0; return; }
    let turn = false;
    jobs('run').forEach((j) => { j.pct = Math.min(100, j.pct + (STEP[tool(j.tool).out] || 5));
      if (j.pct >= 100) { j.st = 'done'; turn = true; UI.note({ kind: 'done', t: `Your ${UI.TAG[tool(j.tool).out].toLowerCase()} is ready`, d: j.p, href: '/library', go: 'Open the Library' }); UI.toast(`${tool(j.tool).n} finished.`); return; }
      const el = $(`[data-jb-run="${j.id}"]`); if (!el) return; $('[data-jb-pct]', el).textContent = j.pct; $('[data-jb-eta]', el).textContent = left(j); $('u', el).style.width = j.pct + '%'; $('.jb-bar', el).setAttribute('aria-valuenow', j.pct); });
    if (turn) { next(); drawJobs(); }
  };
  $('#ap-activity').addEventListener('click', (e) => {
    const b = e.target.closest('[data-jb-x], [data-jb-up], [data-jb-re]'); if (!b) return; const d = b.dataset;
    if (d.jbUp) { const j = job(d.jbUp), all = NQ.jobs; all.splice(all.indexOf(j), 1); all.splice(all.findIndex((x) => x.st === 'wait'), 0, j); drawJobs(); UI.toast('Moved to the front of the line.'); $('#jb-l h2').setAttribute('tabindex', '-1'); $('#jb-l h2').focus(); return; }
    if (d.jbRe) { const j = job(d.jbRe); j.st = 'wait'; j.id = ++jseq; next(); drawJobs(); UI.toast('Back in the line.'); return; }
    const j = job(d.jbX), t = tool(j.tool);
    UI.ask({ title: 'Cancel this job?', lines: L([['Job', j.p], ['Tool', t.n], ['Credits', j.st === 'run' ? `${cr(t.cost)} come back` : 'Nothing was charged yet']]), yes: 'Cancel the job', danger: true, note: NOTE, run: () => { NQ.jobs.splice(NQ.jobs.indexOf(j), 1); next(); drawJobs(); UI.toast('Job cancelled.'); } });
  });
  UI.draw.activity = (run) => { drawJobs(run); if (NQ.user && !tick) tick = setInterval(beat, 1000); };
}
