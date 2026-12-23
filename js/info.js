// Cookie choices, the status page and the draft API docs
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr } = UI;

  // ---------- cookie choices (drawn by legal.js inside the cookie policy) ----------
  NQ.ck = { prefs: false, stats: false };
  const CK = [['need', 'Needed', 'Log in, checkout and form protection. Always on.'], ['prefs', 'Preferences', 'Remembers choices such as monthly or yearly prices.'], ['stats', 'Statistics', 'Counts page visits in groups, without your name.']];
  UI.cookieBox = () => `<div class="cq pv in" id="cq"><b>Your choices</b><ul>${CK.map(([k, n, d]) => `<li><div><b id="cq-${k}">${n}</b><p>${d}</p></div><button class="sw" type="button" role="switch" aria-checked="${k === 'need' || NQ.ck[k]}" aria-labelledby="cq-${k}" data-cq="${k}"${k === 'need' ? ' disabled' : ''}><i></i></button></li>`).join('')}</ul><div><button class="btn dark sm" type="button" data-cq-all="1">Allow all</button><button class="btn line sm" type="button" data-cq-all="0">Only the needed ones</button></div><p>Preview only. This page sets no cookies, and your choice lasts until you reload it.</p></div>`;
  $('#pg-legal').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cq], [data-cq-all]'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.cq) { NQ.ck[d.cq] = !NQ.ck[d.cq]; UI.toast(`${CK.find((c) => c[0] === d.cq)[1]} cookies are ${NQ.ck[d.cq] ? 'on' : 'off'}.`); }
    else { NQ.ck.prefs = NQ.ck.stats = d.cqAll === '1'; UI.toast(d.cqAll === '1' ? 'All cookies are allowed.' : 'Only the needed cookies are on.'); }
    $$('[data-cq]').forEach((s) => s.setAttribute('aria-checked', s.dataset.cq === 'need' || NQ.ck[s.dataset.cq]));
  });

  // ---------- status ----------
  const PARTS = [['Pictures', 'Text to image, Image to image, Background removal'], ['Video', 'Text to video, Image to video, Restyle, Upscale'], ['Voice', 'Text to speech, Voice changer, Saved voices, Transcripts'], ['Music', 'Text to music'], ['3D', 'Text to 3D, Image to 3D'], ['Library and downloads', 'Opening, sharing and downloading results'], ['Accounts and billing', 'Log in, checkout, invoices']];
  const BAD = { 1: { 6: 'slow', 19: 'slow', 47: 'down', 48: 'slow' }, 3: { 33: 'slow' }, 5: { 12: 'slow', 71: 'slow' }, 6: { 58: 'slow' } };   // sample days ago, by part
  const NOTES = [[6, 'Video', 'slow', 'Video results were slower than usual', 'A queue built up for about two hours in the evening. Results arrived late, and none were lost.'], [12, 'Library and downloads', 'slow', 'Downloads were slow to start', 'Large video files took longer to begin downloading. Fixed the same afternoon.'], [19, 'Video', 'slow', 'Upscaling took longer than usual', 'Upscale jobs waited in the queue. Credits for jobs that timed out were given back.'], [33, 'Music', 'slow', 'Text to music was slow', 'Tracks took longer to finish for part of the morning.'], [47, 'Video', 'down', 'Text to video stopped for a short time', 'New clips could not be started for about forty minutes. Credits for failed results were given back.'], [58, 'Accounts and billing', 'slow', 'Checkout was slow to load', 'The payment page took longer than usual to open. No payment was taken twice.'], [71, 'Library and downloads', 'slow', 'Thumbnails loaded slowly', 'Pictures in the Library appeared late. The results themselves were not affected.']];
  let span = 30;
  const dayName = (ago, o = { day: 'numeric', month: 'short' }) => new Date(Date.now() - ago * 864e5).toLocaleDateString('en-US', o), WORD = { slow: 'slower than usual', down: 'not working' };
  const drawStatus = () => {
    const now = PARTS.map((p, i) => (BAD[i] || {})[0]), bad = now.filter(Boolean).length;
    $('#sv-t').textContent = bad ? 'Some parts need attention' : 'Everything is working'; $('#sv-d').textContent = `Checked a moment ago. The last ${span} days, newest on the right.`;
    $$('[data-sv]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.sv === span));
    $('#sv-l').innerHTML = PARTS.map(([n, d], i) => {
      const m = BAD[i] || {}, hit = Object.keys(m).filter((k) => +k < span);
      return `<li class="pv in" style="--d:${Math.min(i, 5)}"><div><b>${n}</b><span>${d}</span></div><em>${icon('check')}Working</em><div class="sv-b" role="img" aria-label="${hit.length ? `${hit.length} of ${span} days with a problem` : `No problems in ${span} days`}">${Array.from({ length: span }, (_, x) => { const ago = span - 1 - x, s = m[ago]; return `<i${s ? ` class="${s}"` : ''} title="${dayName(ago)}: ${s ? WORD[s] : 'working'}"></i>`; }).join('')}</div><small>${hit.length ? `${hit.length} ${hit.length === 1 ? 'day' : 'days'} with a problem` : 'No problems'}</small></li>`;
    }).join('');
    const list = NOTES.filter((x) => x[0] < span);
    $('#sv-i').innerHTML = list.length ? list.map(([ago, part, s, t, d]) => `<li><time>${dayName(ago, { day: 'numeric', month: 'long' })}</time><div><b>${t}</b><p>${d}</p></div><span class="${s}">${part}</span></li>`).join('') : '<li class="sv-0">Nothing to report in this time.</li>';
  };
  $('#sv-f').addEventListener('click', (e) => { const b = e.target.closest('[data-sv]'); if (!b) return; span = +b.dataset.sv; drawStatus(); });

  // ---------- API docs ----------
  const HOST = 'https://api.aiomnisuite.example/v1'; let lang = 'curl', pick = 'txt2img';
  const body = (t) => (t.needs ? `{ "tool": "${t.id}", "line": "${t.ex || 'Describe the change'}", "file": "https://example.com/your-${t.needs}" }` : `{ "tool": "${t.id}", "line": "${t.ex || 'Describe what you want'}" }`);
  const CODE = {
    make: { curl: (t) => `curl ${HOST}/results \\\n  -H "Authorization: Bearer YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '${body(t)}'`, js: (t) => `const res = await fetch("${HOST}/results", {\n  method: "POST",\n  headers: { Authorization: "Bearer YOUR_KEY", "Content-Type": "application/json" },\n  body: JSON.stringify(${body(t)}),\n});\nconst result = await res.json();`, py: (t) => `import requests\n\nres = requests.post(\n    "${HOST}/results",\n    headers={"Authorization": "Bearer YOUR_KEY"},\n    json=${body(t).replace(/"/g, '"')},\n)\nresult = res.json()` },
    check: { curl: () => `curl ${HOST}/results/res_8f2k \\\n  -H "Authorization: Bearer YOUR_KEY"`, js: () => `const res = await fetch("${HOST}/results/res_8f2k", {\n  headers: { Authorization: "Bearer YOUR_KEY" },\n});\nconst result = await res.json();`, py: () => `res = requests.get(\n    "${HOST}/results/res_8f2k",\n    headers={"Authorization": "Bearer YOUR_KEY"},\n)\nresult = res.json()` },
  };
  const LANG = [['curl', 'cURL'], ['js', 'JavaScript'], ['py', 'Python']];
  const ERR = [['400', 'bad_request', 'A field is missing or has the wrong type. The message names it.'], ['401', 'no_key', 'The key is missing, wrong or was removed.'], ['402', 'no_credits', 'The balance is lower than the cost of the tool.'], ['404', 'not_found', 'No result with that id belongs to this key.'], ['422', 'not_allowed', 'The line breaks the acceptable use policy. Nothing is charged.'], ['429', 'slow_down', 'Too many requests. Wait for the time in the Retry-After header.']];
  const SECS = [['start', 'Start here'], ['keys', 'Keys'], ['make', 'Make a result'], ['check', 'Check a result'], ['tools', 'Tools and costs'], ['errors', 'Errors'], ['limits', 'Limits']];
  const block = (k, t) => `<div class="dx-c" data-code="${k}"><div class="dx-ct"><div role="group" aria-label="Language">${LANG.map(([l, n]) => `<button type="button" data-dx-l="${l}" aria-pressed="${l === lang}">${n}</button>`).join('')}</div><button type="button" data-dx-copy>${icon('copy')}<span>Copy</span></button></div><pre tabindex="0"><code>${esc(CODE[k][lang](t))}</code></pre></div>`;
  const json = (s) => `<pre class="dx-j" tabindex="0"><code>${esc(s)}</code></pre>`;
  const drawDocs = () => {
    const t = tool(pick), wait = ['video', 'solid', 'music'].includes(t.out);
    $('#dx-n').innerHTML = `<b>On this page</b>${SECS.map(([k, n]) => `<button type="button" data-dx="${k}">${n}</button>`).join('')}<a class="lnk" href="/api-keys">Your keys${icon('arrow-right')}</a>`;
    $('#dx-b').innerHTML = `<section id="dx-start"><h2 tabindex="-1">Start here</h2><p>Every request goes to one base address and carries your key. A result costs the same credits as in the studio, taken from the same balance.</p><p class="dx-u"><span>Base address</span><code>${HOST}</code></p></section>
      <section id="dx-keys"><h2 tabindex="-1">Keys</h2><p>Make a key on the <a class="tx" href="/api-keys">API page</a> of your account. Send it in the <code>Authorization</code> header of every request, after the word Bearer.</p><p>A key can do everything your account can. Keep it on your server, never in a web page or an app people can download, and remove it when it is no longer used.</p></section>
      <section id="dx-make"><h2 tabindex="-1">Make a result</h2><p><code class="dx-m">POST</code><code>/results</code></p><p>Name the tool and give it a line. Tools that start from a file also take the address of that file.</p>
        <label class="dx-p" for="dx-tool"><span>Example for</span><select class="sel" id="dx-tool">${TOOLS.map((x) => `<option value="${x.id}"${x.id === pick ? ' selected' : ''}>${x.n}</option>`).join('')}</select></label>${block('make', t)}
        <p>The answer comes back at once with an id${wait ? '. This tool takes a while, so the result starts as <code>working</code>' : ' and, for quick tools, the finished result'}.</p>${json(`{\n  "id": "res_8f2k",\n  "tool": "${t.id}",\n  "status": "${wait ? 'working' : 'done'}",\n  "cost": ${t.cost}${wait ? '' : `,\n  "files": ["https://files.aiomnisuite.example/res_8f2k/1"]`}\n}`)}</section>
      <section id="dx-check"><h2 tabindex="-1">Check a result</h2><p><code class="dx-m get">GET</code><code>/results/{id}</code></p><p>Ask again until <code>status</code> is <code>done</code> or <code>failed</code>. Once every few seconds is enough. A failed result gives its credits back.</p>${block('check', t)}${json(`{\n  "id": "res_8f2k",\n  "status": "done",\n  "cost": ${t.cost},\n  "files": ["https://files.aiomnisuite.example/res_8f2k/1"]\n}`)}</section>
      <section id="dx-tools"><h2 tabindex="-1">Tools and costs</h2><p>Use the name in the first column as <code>tool</code>. Costs are the sample prices shown across this preview.</p><div class="dx-tb"><table><thead><tr><th scope="col">tool</th><th scope="col">What it does</th><th scope="col">Starts from</th><th scope="col">Cost</th></tr></thead><tbody>${TOOLS.map((x) => `<tr><td><code>${x.id}</code></td><td><a class="tx" href="${Nav.url(`tool-${x.id}`)}">${x.n}</a></td><td>${x.needs ? `A ${x.needs}` : 'A line'}</td><td>${cr(x.cost)}</td></tr>`).join('')}</tbody></table></div></section>
      <section id="dx-errors"><h2 tabindex="-1">Errors</h2><p>An error has a status, a short code you can test for, and a message written for a person.</p>${json(`{\n  "error": { "code": "no_credits", "message": "This needs 20 credits and the balance is 6." }\n}`)}<div class="dx-tb"><table><thead><tr><th scope="col">Status</th><th scope="col">Code</th><th scope="col">What it means</th></tr></thead><tbody>${ERR.map(([s, c, d]) => `<tr><td>${s}</td><td><code>${c}</code></td><td>${d}</td></tr>`).join('')}</tbody></table></div></section>
      <section id="dx-limits"><h2 tabindex="-1">Limits</h2><p>Limits will be set per plan when the API opens. Until then there are no numbers to promise, so none are written here.</p><p>Uploads follow the same size limits as the studio, and every line is checked against the <a class="tx" href="/acceptable-use">acceptable use policy</a>.</p></section>
      <p class="fine">Draft for a design preview. Names, fields and addresses may change before the API opens.</p>`;
  };
  $('#pg-docs').addEventListener('change', (e) => { if (e.target.id !== 'dx-tool') return; pick = e.target.value; const y = scrollY; drawDocs(); scrollTo({ top: y, behavior: 'instant' }); $('#dx-tool').focus(); });
  $('#pg-docs').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-dx], [data-dx-l], [data-dx-copy]'); if (!b) return; const d = b.dataset;
    if (d.dx) { const s = $('#dx-' + d.dx); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('h2', s).focus({ preventScroll: true }); return; }
    if (d.dxL) { lang = d.dxL; const k = b.closest('.dx-c').dataset.code, y = scrollY; drawDocs(); scrollTo({ top: y, behavior: 'instant' }); $(`[data-code="${k}"] [data-dx-l="${lang}"]`).focus(); return; }
    const s = $('span', b); let ok = true; try { await navigator.clipboard.writeText($('code', b.closest('.dx-c')).textContent); } catch (err) { ok = false; }
    s.textContent = ok ? 'Copied' : 'Copying is blocked here'; setTimeout(() => { if (b.isConnected) s.textContent = 'Copy'; }, 1600);
  });

  addEventListener('nq:view', (e) => { const k = e.detail.k; if (k === 'status') drawStatus(); if (k === 'docs') drawDocs(); });
}
