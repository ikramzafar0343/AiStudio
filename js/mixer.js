// The plan maker on the pricing page: choose credits, people, voices and a place in the queue, and see the price as you go
{
  const $ = (s, r = document) => r.querySelector(s), box = $('#mixer'), { fmt } = UI, cost = (id) => tool(id).cost;
  const STOPS = [500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12500, 15000, 20000];
  const START = { cr: 3000, seats: 2, vo: 5, first: false }, READY = [['Solo', { cr: 1000, seats: 1, vo: 3, first: false }], ['Small team', { cr: 4000, seats: 3, vo: 5, first: false }], ['Busy studio', { cr: 10000, seats: 8, vo: 10, first: true }]];
  let m = { ...(NQ.draft || NQ.mix || START) }, shown = 0, run = 0;
  const at = () => Math.max(0, STOPS.findIndex((n) => n >= m.cr)), same = (a, b) => a.cr === b.cr && a.seats === b.seats && a.vo === b.vo && a.first === b.first;

  const step = (key, title, say, min, max) => `<div class="mx-r"><div><b id="mx-${key}-n">${title}</b><p>${say}</p></div><div class="mx-st" role="group" aria-labelledby="mx-${key}-n"><button type="button" data-mx-k="${key}" data-mx-d="-1" data-min="${min}" aria-label="Fewer">${icon('minus')}</button><output id="mx-${key}" aria-live="polite"></output><button type="button" data-mx-k="${key}" data-mx-d="1" data-max="${max}" aria-label="More">${icon('plus')}</button></div></div>`;
  $('#mx-in').innerHTML = `
    <div class="mx-q" role="group" aria-label="Start from"><span>Start from</span>${READY.map(([n], i) => `<button type="button" data-mx-q="${i}">${n}</button>`).join('')}</div>
    <div class="mx-c"><label for="mx-cr">Credits a month</label><output id="mx-cr-o" for="mx-cr"></output><input id="mx-cr" type="range" min="0" max="${STOPS.length - 1}" step="1"><p class="mx-e" aria-hidden="true"><span>${fmt(STOPS[0])}</span><span>${fmt(STOPS[STOPS.length - 1])}</span></p>
      <ul class="mx-m" id="mx-m"></ul></div>
    ${step('seats', 'People', 'Everyone shares one Library and one balance.', MIX.seats[0], MIX.seats[1])}
    ${step('vo', 'Saved voices', 'Voices you record once and use again.', MIX.vo[0], MIX.vo[1])}
    <div class="mx-r"><div><b id="mx-f-n">Place in the queue</b><p>Who goes first when many people are creating.</p></div><div class="seg lt" role="group" aria-labelledby="mx-f-n"><button type="button" data-mx-f="0">Faster</button><button type="button" data-mx-f="1">First<em>+$${MIX.first}</em></button></div></div>`;
  $('#mx-all').innerHTML = ['All fourteen tools', '4K pictures and video', 'Use in client work', 'Everything kept in your Library'].map((x) => `<li>${icon('check')}${x}</li>`).join('');

  // the price rolls to its new value
  const roll = (to) => {
    cancelAnimationFrame(run); const el = $('#mx-p'), from = shown; if (calm || !el.offsetParent || from === to) { shown = to; el.textContent = to; return; }
    const t0 = performance.now(), tick = (t) => { const k = Math.min(1, (t - t0) / 420); shown = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); el.textContent = shown; if (k < 1) run = requestAnimationFrame(tick); }; run = requestAnimationFrame(tick);
  };
  const draw = () => {
    const p = customPlan(m), y = NQ.per === 'y', r = $('#mx-cr'), i = at();
    r.value = i; r.style.setProperty('--p', `${i / (STOPS.length - 1) * 100}%`); r.setAttribute('aria-valuetext', `${fmt(m.cr)} credits`); $('#mx-cr-o').textContent = fmt(m.cr);
    $('#mx-m').innerHTML = [['txt2vid', 'video clips'], ['txt2img', 'sets of four pictures'], ['tts', 'voice lines'], ['music', 'music tracks']].map(([id, n]) => `<li>${icon(tool(id).i)}<b>${fmt(Math.floor(m.cr / cost(id)))}</b><span>${n}</span></li>`).join('');
    ['seats', 'vo'].forEach((k) => { $('#mx-' + k).textContent = m[k]; box.querySelectorAll(`[data-mx-k="${k}"]`).forEach((b) => { b.disabled = +b.dataset.mxD < 0 ? m[k] <= +b.dataset.min : m[k] >= +b.dataset.max; }); });
    box.querySelectorAll('[data-mx-f]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.mxF === m.first)); box.querySelectorAll('[data-mx-q]').forEach((b) => b.setAttribute('aria-pressed', same(READY[+b.dataset.mxQ][1], m)));
    roll(y ? p.y : p.m); $('#mx-s').textContent = y ? `Billed $${fmt(p.yr)} a year. Two months are free.` : 'Billed every month. Cancel at any time.';
    $('#mx-l').innerHTML = mixLines(m).map(([n, usd]) => `<li><span>${n}</span><b>${usd ? '$' + usd : 'Included'}</b></li>`).join('');
    // a ready-made plan that covers all of this for the same money or less is the better buy, so say so
    const fit = PLANS.find((q) => q.m && q.m <= p.m && q.cr >= m.cr && q.seats >= m.seats && q.vo >= m.vo && (!m.first || q.first)), tip = $('#mx-t'); tip.hidden = !fit;
    if (fit) tip.innerHTML = `${icon('sparkles')}<p><b>${fit.n} already covers this</b>${fmt(fit.cr)} credits, ${fit.seats === 1 ? 'one seat' : `${fit.seats} seats`} and ${fit.vo} saved voices for $${y ? fit.y : fit.m} a month.</p><button type="button" data-mx-fit="${fit.id}">Choose ${fit.n}</button>`;
    const mine = NQ.user && NQ.plan === 'custom' && NQ.mix && same(NQ.mix, m), go = $('#mx-go'); $('span', go).textContent = mine ? 'This is your plan' : 'Choose this plan'; go.disabled = !!mine;
  };
  const pick = (id) => { if (id === 'custom') NQ.draft = { ...m }; NQ.want = id; NQ.emit(); Nav.to(NQ.user ? '/checkout' : '/signup'); };
  box.addEventListener('input', (e) => { if (e.target.id === 'mx-cr') { m.cr = STOPS[+e.target.value]; draw(); } });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mx-k], [data-mx-f], [data-mx-q], [data-mx-fit], #mx-go'); if (!b) return; const d = b.dataset;
    if (d.mxK) { const [lo, hi] = MIX[d.mxK]; m[d.mxK] = Math.min(hi, Math.max(lo, m[d.mxK] + +d.mxD)); }
    else if (d.mxF) m.first = d.mxF === '1'; else if (d.mxQ) m = { ...READY[+d.mxQ][1] };
    else return pick(d.mxFit || 'custom');
    draw();
  });
  // the calculator hands over the number of credits it worked out
  UI.mixFrom = (n) => { m = { ...START, seats: 1, vo: 3, cr: STOPS.find((x) => x >= n) || STOPS[STOPS.length - 1] }; draw(); };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-mix-calc]')) UI.mixFrom(+$('#c-total').dataset.sum || 0); });
  addEventListener('nq', draw); draw();
}
