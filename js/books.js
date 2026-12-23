// Usage history, invoices, and API keys with a short reference
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, fmt, gate, copy } = UI, set = (el, list, key, on) => { el.innerHTML = list.map(([k, n]) => `<button type="button" data-${key}="${k}" aria-pressed="${String(k) === String(on)}">${n}</button>`).join(''); };

  // ---------- usage history ----------
  const KINDS = [['all', 'All'], ['Image', 'Pictures'], ['Video', 'Video'], ['Voice', 'Voice'], ['Music', 'Music'], ['3D', '3D']]; let uk = 'all', days = 30;
  const drawUsage = () => {
    set($('#ug-f'), KINDS, 'uk', uk); set($('#ug-d'), [[7, '7 days'], [30, '30 days']], 'ud', days);
    const rows = NQ.log.filter((l) => l.days < days && (uk === 'all' || tool(l.tool).g === uk)), sum = rows.reduce((n, l) => n + l.cost, 0), by = {};
    rows.forEach((l) => { by[l.tool] = (by[l.tool] || 0) + l.cost; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    $('#ug-s').innerHTML = `<li><span>Used in ${days} days</span><b>${fmt(sum)}</b><em>credits</em></li><li><span>Results made</span><b>${rows.length}</b><em>${rows.length ? `about ${Math.round(sum / rows.length)} credits each` : 'none yet'}</em></li><li><span>Most credits</span><b class="sm">${top ? tool(top[0]).n : 'Nothing yet'}</b><em>${top ? cr(top[1]) : ''}</em></li><li class="k"><span>Balance now</span><b>${fmt(NQ.credits)}</b><em>credits left</em></li>`;
    const groups = []; rows.forEach((l) => { const g = groups[groups.length - 1]; if (g && g.days === l.days) g.rows.push(l); else groups.push({ days: l.days, rows: [l] }); });
    $('#ug-l').innerHTML = groups.length ? groups.map((g) => `<section><h2>${UI.when(g)}<span>${cr(g.rows.reduce((n, l) => n + l.cost, 0))}</span></h2><ul>${g.rows.map((l) => { const t = tool(l.tool); return `<li><i>${icon(t.i)}</i><div><b>${t.n}</b><span>${UI.TAG[t.out]}, one try</span></div><em>&minus;${l.cost}</em></li>`; }).join('')}</ul></section>`).join('')
      + (uk === 'all' && days === 30 ? `<section><h2>When you joined</h2><ul><li class="in"><i>${icon('gift')}</i><div><b>Free credits to start</b><span>Added with the account</span></div><em>+120</em></li></ul></section>` : '')
      : `<div class="none"><b>No ${uk === 'all' ? 'usage' : KINDS.find((k) => k[0] === uk)[1].toLowerCase() + ' usage'} in the last ${days} days</b><p>Every result you make shows up here with what it cost.</p><a class="btn dark" href="/studio">Open the studio</a></div>`;
  };

  // ---------- invoices ----------
  const SAMPLE = { at: 'Sample date', what: 'Creator plan, 1 month', usd: 19, sample: true }; let open = 0, demo = false;
  const drawInv = () => {
    if (!gate('nv')) return; const list = NQ.inv.length ? NQ.inv : demo ? [SAMPLE] : [], has = list.length > 0; open = Math.min(open, Math.max(0, list.length - 1));
    $('#nv-none').hidden = has; $('#nv-on').hidden = !has; if (!has) return; const v = list[open], no = (i) => 'AO-' + String(1000 + list.length - i);
    $('#nv-l').innerHTML = list.map((x, i) => `<li><button type="button" data-nv="${i}" aria-pressed="${i === open}"><b>${no(i)}</b><span>${esc(x.what)}</span><em>$${x.usd}.00</em><small>${x.at}</small></button></li>`).join('');
    $('#nv-p').innerHTML = `<header><div><svg class="logo-m" aria-hidden="true"><use href="#logo"></use></svg><b>Ai Omni Suite</b></div><span class="tg">${v.sample ? 'Sample invoice' : 'Preview, not charged'}</span></header>
      <h2>Invoice ${no(open)}</h2><dl><div><dt>Date</dt><dd>${v.at}</dd></div><div><dt>Billed to</dt><dd>${esc(NQ.user.name)}<br>${esc(NQ.user.email)}</dd></div></dl>
      <table><thead><tr><th scope="col">Item</th><th scope="col">Amount</th></tr></thead><tbody><tr><td>${esc(v.what)}</td><td>$${v.usd}.00</td></tr><tr><td>Tax</td><td>$0.00</td></tr></tbody><tfoot><tr><th scope="row">Total</th><td>$${v.usd}.00</td></tr></tfoot></table>
      <p>Tax is worked out on the payment page in the real app. No payment was taken for this invoice.</p><div class="nv-a"><button class="btn dark sm" type="button" data-nv-pdf>${icon('download')}Download PDF</button><a class="tx" href="/contact">Something wrong with it?</a></div>`;
  };

  // ---------- API ----------
  NQ.keys = []; let fresh = '', lang = 'curl';
  const CODE = {
    curl: 'curl https://api.aiomnisuite.example/v1/images \\\n  -H "Authorization: Bearer $AI_OMNI_SUITE_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"line": "Orange armchair in a sunlit white room", "count": 4}\'',
    js: 'const res = await fetch("https://api.aiomnisuite.example/v1/images", {\n  method: "POST",\n  headers: {\n    Authorization: `Bearer ${process.env.AI_OMNI_SUITE_KEY}`,\n    "Content-Type": "application/json",\n  },\n  body: JSON.stringify({ line: "Orange armchair in a sunlit white room", count: 4 }),\n});\nconst { id, status } = await res.json();',
    py: 'import os, requests\n\nres = requests.post(\n    "https://api.aiomnisuite.example/v1/images",\n    headers={"Authorization": f"Bearer {os.environ[\'AI_OMNI_SUITE_KEY\']}"},\n    json={"line": "Orange armchair in a sunlit white room", "count": 4},\n)\nresult = res.json()',
  };
  const ENDS = [['POST', '/v1/images', 'Pictures from a line, or from a line and a picture', 'txt2img'], ['POST', '/v1/videos', 'A clip from a line, a picture or another clip', 'img2vid'], ['POST', '/v1/speech', 'Text read aloud, in a stock voice or a saved one', 'tts'], ['POST', '/v1/music', 'A track from a line', 'music'], ['POST', '/v1/models', 'A 3D model from a line or a picture', 'txt23d'], ['GET', '/v1/results/{id}', 'The status of a result, and its files when ready', '']];
  const mask = (k) => k.slice(0, 8) + '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022' + k.slice(-4);
  const drawApi = () => {
    set($('#ak-t'), [['curl', 'curl'], ['js', 'JavaScript'], ['py', 'Python']], 'ak', lang); $('#ak-c').textContent = CODE[lang];
    $('#ak-e').innerHTML = ENDS.map(([m, p, d, id]) => `<li><b class="${m.toLowerCase()}">${m}</b><code>${p}</code><span>${d}</span><em>${id ? `from ${cr(tool(id).cost)}` : 'free'}</em></li>`).join('');
    const on = !!NQ.user; $('#ak-0').hidden = on; $('#ak-in').hidden = !on; if (!on) return;
    $('#ak-new').hidden = !fresh; if (fresh) $('#ak-v').textContent = fresh;
    $('#ak-l').innerHTML = NQ.keys.length ? NQ.keys.map((k, i) => `<li><div><b>${esc(k.n)}</b><code>${mask(k.v)}</code></div><span>Made ${k.at}. Never used.</span><button class="btn line sm" type="button" data-ak-out="${i}">Revoke</button></li>`).join('') : '<li class="ak-n">No keys yet. Name one below to make it.</li>';
  };
  const fk = $('#f-ak'), fl = $('#ak-name'), fe = $('#ak-name-e');
  fk.addEventListener('submit', (e) => {
    e.preventDefault(); const n = fl.value.trim(), bad = !n ? 'Give the key a name, like "Website" or "Test script".' : NQ.keys.length >= 5 ? 'Five keys is the most. Revoke one first.' : '';
    fl.setAttribute('aria-invalid', !!bad); fe.hidden = !bad; fe.textContent = bad; if (bad) { fl.focus(); return; }
    const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; fresh = 'ao_demo_' + Array.from({ length: 24 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
    NQ.keys.unshift({ n, v: fresh, at: UI.today() }); fl.value = ''; drawApi(); $('#ak-new').focus(); UI.toast('Sample key made. It does not work anywhere.');
  });
  fl.addEventListener('input', () => { if (fl.value.trim()) { fl.removeAttribute('aria-invalid'); fe.hidden = true; } });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-uk], [data-ud], [data-ug-csv], [data-nv], [data-nv-demo], [data-nv-pdf], [data-ak], [data-ak-copy], [data-ak-code], [data-ak-hide], [data-ak-out]'); if (!b) return; const d = b.dataset;
    if (d.uk) { uk = d.uk; drawUsage(); $(`[data-uk="${uk}"]`).focus(); }
    else if (d.ud) { days = +d.ud; drawUsage(); $(`[data-ud="${days}"]`).focus(); }
    else if ('ugCsv' in d) UI.saveUsage();
    else if ('nvPdf' in d) UI.saveInvoice();
    else if (d.nv) { open = +d.nv; drawInv(); $(`[data-nv="${open}"]`).focus(); }
    else if ('nvDemo' in d) { demo = true; drawInv(); $('[data-nv="0"]').focus(); }
    else if (d.ak) { lang = d.ak; drawApi(); $(`[data-ak="${lang}"]`).focus(); }
    else if ('akCopy' in d) copy(fresh, 'Key copied.');
    else if ('akCode' in d) copy(CODE[lang], 'Example copied.');
    else if ('akHide' in d) { fresh = ''; drawApi(); fl.focus(); }
    else if (d.akOut) { const k = NQ.keys[+d.akOut]; UI.ask({ title: `Revoke "${k.n}"?`, yes: 'Revoke this key', danger: true, note: 'Preview only. Sample keys never worked.', lines: ['Anything that uses this key stops working at once.', 'This cannot be undone. You can make a new key at any time.'], run: () => { if (k.v === fresh) fresh = ''; NQ.keys.splice(+d.akOut, 1); drawApi(); UI.toast('Key revoked.'); } }); }
  });
  Object.assign(UI.draw, { usage: drawUsage, invoices: drawInv, api: drawApi });
  addEventListener('nq:view', (e) => { if (e.detail.k !== 'api' && fresh) fresh = ''; });   // a new key is shown once, then only its ends
}
