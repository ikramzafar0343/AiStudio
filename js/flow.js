// Forgot password, new password and check out
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { fmt, esc, cr } = UI, plan = (id) => (id === 'custom' ? customPlan(NQ.draft || NQ.mix) : planOf(id)), money = (n) => '$' + n.toFixed(2);

  // ---------- forgot password: the email is shown on the page, since nothing is sent ----------
  const fgW = $('#fg-w'), fgM = $('#fg-m');
  UI.wire($('#f-fg'), 'Sending the link', (v) => {
    $('#fg-to').textContent = v.email; fgW.hidden = true; fgM.hidden = false; fgM.classList.remove('in'); void fgM.offsetWidth; fgM.classList.add('in');
    if (matchMedia('(max-width: 960px)').matches) fgM.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }, false, 'forgot');

  // ---------- new password ----------
  const rp = $('#rs-pass'), ra = $('#rs-again'), SAY = ['Start typing to see how strong it is.', 'Weak. Make it longer.', 'Fair. Mix capitals, numbers or symbols.', 'Good.', 'Strong.'];
  const rules = () => {
    const v = rp.value, r = { len: v.length >= 8, mix: /[a-z]/.test(v) && /[A-Z]/.test(v), num: /[^A-Za-z\s]/.test(v), same: !!v && v === ra.value };
    $$('#rs-rules li').forEach((li) => li.classList.toggle('ok', r[li.dataset.r]));
    const n = !v ? 0 : !r.len ? 1 : 1 + r.mix + r.num + (v.length >= 12 && r.mix + r.num > 0);
    $('#rs-m').dataset.n = n; $('#rs-say').textContent = SAY[n];
  };
  [rp, ra].forEach((i) => i.addEventListener('input', rules));
  UI.wire($('#f-rs'), 'Saving', () => { $('#rs-g').hidden = true; const ok = $('#rs-ok'); ok.hidden = false; $('h2', ok).focus({ preventScroll: true }); rules(); });

  // ---------- check out ----------
  let cart = { t: 'plan', id: 'creator' }, paid = null;
  const sum = () => {
    if (cart.t === 'pack') { const k = PACKS[cart.i]; return { name: `${fmt(k.n)} credits`, sub: 'Top-up, paid once', lines: [[`${fmt(k.n)} credits`, money(k.usd)]], total: k.usd, then: 'Paid once. Nothing renews.', gets: [`${fmt(k.n)} credits on top of your plan`, 'Used after your monthly credits', 'They stay until you use them'], inv: `${cr(k.n)}, top-up`, done: `${cr(k.n)} added` }; }
    const p = plan(cart.id), y = NQ.per === 'y';
    return { name: p.n + ' plan', sub: `${fmt(p.cr)} credits a month`, lines: y ? [[`${p.n}, 12 months`, money(p.m * 12)], ['Two months free', '\u2212' + money(p.m * 12 - p.yr)]] : [[`${p.n}, 1 month`, money(p.m)]], total: y ? p.yr : p.m,
      then: `Then ${money(y ? p.yr : p.m)} every ${y ? 'year' : 'month'} until you cancel.`, gets: p.f, inv: `${p.n} plan, ${y ? 'yearly' : 'monthly'}`, done: `You are on the ${p.n} plan` };
  };
  const drawOrder = () => {
    const s = paid || sum();
    $('#ck-o').innerHTML = `<small>${paid ? 'Order complete' : 'Your order'}</small><h2>${s.name}</h2><p>${s.sub}</p>
      <ul class="ck-l">${s.lines.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}<li><span>Tax</span><b>Added on the payment page, if any</b></li></ul>
      <div class="ck-t"><span>${paid ? 'Paid' : 'Due today'}</span><b>${money(s.total)}</b></div><p class="ck-th">${s.then}</p>
      <ul class="ck-g">${s.gets.map((g) => `<li>${icon('check')}${g}</li>`).join('')}</ul>`;
  };
  const opt = (on, cartKey, name, sub, price, off) => `<button type="button" role="radio" aria-checked="${on}" data-pickcart="${cartKey}"${off ? ' disabled' : ''}><i aria-hidden="true"></i><span><b>${name}</b><small>${off ? 'Your plan now' : sub}</small></span><em>${price}</em></button>`;
  const drawPick = () => {
    const y = NQ.per === 'y';
    $('#ck-pk').innerHTML = '<p>Plans</p>' + [...PLANS.filter((p) => p.m), ...(NQ.draft || NQ.mix ? [plan('custom')] : [])].map((p) => opt(cart.t === 'plan' && cart.id === p.id, 'plan:' + p.id, p.n, `${fmt(p.cr)} credits a month`, `$${y ? p.y : p.m}<small>a month</small>`, mineNow(p.id))).join('')
      + '<p>Top-ups</p>' + PACKS.map((k, i) => opt(cart.t === 'pack' && cart.i === i, 'pack:' + i, `${fmt(k.n)} credits`, 'Paid once', '$' + k.usd)).join('');
    $('#ck-per').hidden = cart.t !== 'plan'; drawOrder();
  };
  const mineNow = (id) => NQ.plan === id && (id !== 'custom' || !NQ.draft || JSON.stringify(NQ.draft) === JSON.stringify(NQ.mix));
  const put = (s) => { const [t, v] = s.split(':'); cart = t === 'pack' ? { t, i: +v } : { t, id: v }; };
  const open = () => {
    paid = null; $('#f-ck').hidden = false; $('#ck-ok').hidden = true;
    if (NQ.want) { cart = { t: 'plan', id: NQ.want }; NQ.want = ''; }
    if (cart.t === 'plan' && mineNow(cart.id)) cart = { t: 'plan', id: NQ.plan === 'creator' ? 'studio' : 'creator' };
    const u = NQ.user || {}; $('#ck-name').value = u.name || ''; $('#ck-mail').value = u.email || '';
    const bk = $('#ck-bk'); bk.setAttribute('href', NQ.user ? '/billing' : '/pricing'); $('span', bk).textContent = NQ.user ? 'Back to billing' : 'Back to pricing';
    drawPick();
  };
  const finish = (v) => {
    const s = sum(), was = NQ.credits;
    if (cart.t === 'pack') NQ.credits += PACKS[cart.i].n; else { if (cart.id === 'custom') { NQ.mix = NQ.draft || NQ.mix; NQ.draft = null; } NQ.plan = cart.id; NQ.credits = plan(cart.id).cr; }
    NQ.inv.unshift({ at: UI.today(), what: s.inv, usd: s.total }); paid = s; NQ.emit(); drawOrder();
    const ok = $('#ck-ok'); $('#f-ck').hidden = true; ok.hidden = false;
    ok.innerHTML = `<i aria-hidden="true">${icon('check')}</i><h1 tabindex="-1">${s.done}</h1><p>The receipt goes to ${esc(v.email)}.</p>
      <ul class="f-list"><li><span>Order</span><span>${s.inv}</span></li><li><span>Date</span><span>${UI.today()}</span></li><li><span>Amount</span><span>${money(s.total)}</span></li><li><span>Status</span><span>Paid</span></li><li><span>Balance</span><span>${fmt(was)} to ${cr(NQ.credits)}</span></li></ul>
      <div class="ck-oa"><a class="btn lime arr" href="/studio">Open the studio<i>${icon('arrow-up-right')}</i></a><a class="btn line" href="/invoices">See the invoice</a></div>`;
    scrollTo({ top: 0, behavior: 'instant' }); $('h1', ok).focus({ preventScroll: true });
  };
  // the server answers with the address of the payment company's checkout, and the customer pays there
  UI.wire($('#f-ck'), 'Opening the payment page', async (v) => {
    const btn = $('#f-ck [type=submit]'), old = $('#f-ck .fd-x'); if (old) old.remove(); btn.disabled = true;
    try {
      const r = await Live.send('checkout', { ...v, per: NQ.per, item: cart.t === 'pack' ? { pack: PACKS[cart.i].n } : { plan: cart.id, ...(cart.id === 'custom' ? NQ.draft || NQ.mix : {}) } });
      if (r.url) location.assign(r.url); else finish(v);
    } catch (err) { btn.insertAdjacentHTML('beforebegin', `<p class="fd-x" role="alert">${icon('info')}<span>${esc(err.message)}</span></p>`); }
    btn.disabled = false;
  }, true);

  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cart]'); if (c) put(c.dataset.cart);
    const b = e.target.closest('[data-pickcart]'); if (b) { put(b.dataset.pickcart); drawPick(); $(`[data-pickcart="${b.dataset.pickcart}"]`).focus(); }
  });
  $('#ck-pk').addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return;
    const all = $$('[role=radio]:not([disabled])', e.currentTarget), i = all.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); all[(i + step + all.length) % all.length].click();
  });
  addEventListener('nq:view', (e) => {
    const { k, fresh } = e.detail; if (!fresh) return;
    if (k === 'forgot') { fgW.hidden = false; fgM.hidden = true; }
    if (k === 'reset') { $('#rs-g').hidden = false; $('#rs-ok').hidden = true; rules(); }
    if (k === 'checkout') open();
  });
  addEventListener('nq', () => { if (window.NQview === 'checkout' && !paid) drawPick(); });
}
