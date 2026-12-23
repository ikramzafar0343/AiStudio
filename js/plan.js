// Change plan, cancel plan, and the two system pages (something broke, closed for an update)
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, cr, fmt, gate } = UI, plan = (id = NQ.plan) => PLANS.find((p) => p.id === id), rank = (id) => PLANS.findIndex((p) => p.id === id);
  const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }), END = 21;
  const FACT = [
    ['Credits', (p) => (p.m ? `${fmt(p.cr)} a month` : `${fmt(p.cr)}, once`), (p) => p.cr],
    ['Quality', (p) => (p.m ? 'Up to 4K' : 'Standard'), (p) => (p.m ? 1 : 0)],
    ['Saved voices', (p) => String({ free: 0, creator: 3, studio: 10 }[p.id]), (p) => ({ free: 0, creator: 3, studio: 10 }[p.id])],
    ['Seats', (p) => (p.id === 'studio' ? 'Five' : 'One'), (p) => (p.id === 'studio' ? 5 : 1)],
    ['Use in client work', (p) => (p.m ? 'Yes' : 'No'), (p) => (p.m ? 1 : 0)],
  ];
  const price = (p) => (!p.m ? 'No charge' : NQ.per === 'y' ? `$${p.yr} a year` : `$${p.m} a month`);
  NQ.next = null; let seenPlan = NQ.plan;
  const book = (id, stop) => {
    const at = day(END), from = plan(), to = plan(id); NQ.next = { id, at, stop: !!stop };
    UI.note({ kind: 'bill', t: stop ? `Your ${from.n} plan ends on ${at}` : `Your plan changes to ${to.n} on ${at}`, d: 'Everything works as before until then.', href: '#billing', go: 'See your plan' }); NQ.emit();
  };
  const keep = () => { const p = plan(); NQ.next = null; NQ.emit(); UI.toast(`Nothing changes. You stay on ${p.n}.`); };

  // ---------- the line on the billing page ----------
  const note = () => {
    const n = $('#bl-note'), x = NQ.next; n.hidden = !x; if (!x) return;
    n.innerHTML = `${icon('calendar-clock')}<span>${x.stop ? `Your ${plan().n} plan ends on <b>${x.at}</b>. After that you are on Free.` : `Your plan changes to <b>${plan(x.id).n}</b> on <b>${x.at}</b>.`} Example date.</span><button class="btn dark sm" type="button" data-keep>Keep ${plan().n}</button>`;
  };
  $('#bl-note').addEventListener('click', (e) => { if (e.target.closest('[data-keep]')) keep(); });

  // ---------- change plan ----------
  let pick = '';
  const drawChange = (run) => {
    if (!gate('cp')) return; const box = $('#cp-b'), now = plan(), p = plan(pick) || now, up = rank(p.id) > rank(now.id), same = p.id === now.id, x = NQ.next;
    if (!pick) pick = now.id;
    const rows = PLANS.map((q) => `<label class="cp-r${q.id === p.id ? ' on' : ''}"><input type="radio" name="cp-plan" value="${q.id}"${q.id === p.id ? ' checked' : ''}><span><b>${q.n}${q.id === now.id ? '<em>Your plan</em>' : ''}</b><small>${q.d} ${q.f[0]}.</small></span><strong>${q.m ? `$${NQ.per === 'y' ? q.y : q.m}<small>a month</small>` : '$0'}</strong></label>`).join('');
    const diff = FACT.map(([name, say, val]) => { const a = val(now), b = val(p), w = b > a ? 'more' : b < a ? 'less' : 'same'; return `<li class="d-${w}"><span>${name}</span><span>${say(now)}</span>${icon(w === 'same' ? 'minus' : 'arrow-right')}<b>${say(p)}<span class="vh">, ${w === 'same' ? 'no change' : w}</span></b></li>`; }).join('');
    const warn = []; if (!same && !up) { const v = (NQ.voices || []).length, slots = { free: 0, creator: 3, studio: 10 }[p.id]; if (v > slots) warn.push(`You have ${v} saved voice${v === 1 ? '' : 's'}. ${slots ? `${slots} stay ready to use` : 'They are kept'}, the rest are locked until you move back up.`); if (now.id === 'studio') warn.push('Your team loses its seats. Their results stay in the shared Library.'); warn.push('Top-up credits you bought stay on your balance.'); }
    const side = same ? `<h2>You are on ${now.n}</h2><p>Pick another plan on the left to see what would change, and when.</p>${x ? `<p class="cp-w">${icon('calendar-clock')}<span>${x.stop ? `This plan ends on ${x.at}.` : `A change to ${plan(x.id).n} is set for ${x.at}.`}</span></p><button class="btn lime" type="button" data-cp-keep>Keep ${now.n}</button>` : `<a class="btn glass" href="#plans">Compare plans in full</a>`}`
      : `<small>${up ? 'Moving up' : 'Moving down'}</small><h2>${now.n} to ${p.n}</h2>
        <ul class="cp-d">${diff}</ul>
        <dl class="cp-w2"><div><dt>Starts</dt><dd>${up ? 'Right away' : day(END)}</dd></div><div><dt>${up ? 'You pay today' : 'From then you pay'}</dt><dd>${price(p)}</dd></div><div><dt>Credits</dt><dd>${up ? `${fmt(p.cr)} now` : `Yours until ${day(END)}`}</dd></div></dl>
        ${warn.map((w) => `<p class="cp-w">${icon('info')}<span>${w}</span></p>`).join('')}
        ${up ? `<a class="btn lime arr" href="#checkout" data-cart="plan:${p.id}">Continue to checkout<i>${icon('arrow-up-right')}</i></a>` : `<button class="btn lime" type="button" data-cp-go="${p.id}">Move to ${p.n} on ${day(END)}</button>`}
        <p class="cp-f">${up ? 'Example price. You can move back down at any time.' : 'Example date. You can undo this until that day.'}</p>`;
    box.innerHTML = `<div class="cp-l"><div class="seg lt" role="group" aria-label="How you pay"><button type="button" data-cp-per="m" aria-pressed="${NQ.per === 'm'}">Monthly</button><button type="button" data-cp-per="y" aria-pressed="${NQ.per === 'y'}">Yearly<em>2 months free</em></button></div>
      <fieldset class="cp-rs"><legend class="vh">Plan</legend>${rows}</fieldset>
      <p class="cp-x">Want to stop paying altogether? <a class="tx" href="#cancel-plan">Cancel your plan</a>. Need more credits only now and then? <a class="tx" href="#billing">Add a top-up</a>.</p></div>
      <aside class="cp-s" aria-live="polite">${side}</aside>`;
    if (run) UI.arrive(box);
  };
  $('#ap-change-plan').addEventListener('change', (e) => { if (e.target.name !== 'cp-plan') return; pick = e.target.value; drawChange(); $(`[name="cp-plan"][value="${pick}"]`).focus(); });
  $('#ap-change-plan').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cp-per], [data-cp-go], [data-cp-keep]'); if (!b) return; const d = b.dataset;
    if (d.cpPer) { NQ.per = d.cpPer; NQ.emit(); $(`[data-cp-per="${d.cpPer}"]`).focus(); }
    else if ('cpKeep' in d) keep();
    else { const to = plan(d.cpGo); book(to.id, to.id === 'free'); pick = NQ.plan; drawChange(); location.hash = '#billing'; UI.toast(`Set. You move to ${to.n} on ${NQ.next.at}.`, 'Undo', keep); }
  });

  // ---------- cancel plan ----------
  const WHY = [['cost', 'It costs too much', 'Free keeps your Library and all fourteen tools. A top-up of 500 credits is $8 and never runs out.', ['See the Free plan', '#change-plan']], ['use', 'I do not use it enough', 'Top-up credits stay until you use them, so you only pay when you make something.', ['Look at top-ups', '#billing']], ['need', 'It is missing something I need', 'Tell us what. It is read by the people who build the tools.', ['Write to us', '#contact']], ['done', 'My project is finished', 'Your results stay in the Library on Free, ready to download.', null], ['other', 'Something else', '', null]];
  let step = 1, why = '', sure = false;
  const drawCancel = (run) => {
    if (!gate('cx')) return; const box = $('#cx-b'), p = plan(), x = NQ.next, at = day(END);
    if (!p.m) { box.innerHTML = `<div class="none"><b>You are on the Free plan</b><p>There is nothing to cancel, and nothing is charged.</p><a class="btn dark" href="#plans">See the paid plans</a></div>`; return; }
    if (x && x.stop) { box.innerHTML = `<div class="cx-end pv in"><h2 tabindex="-1">Your ${p.n} plan ends on ${x.at}</h2><p>Until then everything works as it does today. After that you are on Free, with your Library and any top-up credits. Example date.</p><ul class="f-list"><li><span>Plan until then</span><span>${p.n}</span></li><li><span>Last day</span><span>${x.at}</span></li><li><span>Charged again</span><span>No</span></li><li><span>After that</span><span>Free, ${fmt(plan('free').cr)} credits</span></li></ul><div class="cx-a"><button class="btn lime" type="button" data-cx-keep>Keep my plan after all</button><a class="btn line" href="#billing">Back to billing</a></div></div>`; if (run) UI.arrive(box); return; }
    const w = WHY.find((r) => r[0] === why);
    const body = step === 1 ? `<h2 tabindex="-1">What made you decide?</h2><p>One tap. It helps us fix the right thing.</p>
        <fieldset class="cx-w"><legend class="vh">Reason</legend>${WHY.map(([k, n]) => `<label><input type="radio" name="cx-why" value="${k}"${k === why ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
        ${w && w[2] ? `<div class="cx-alt"><p>${w[2]}</p>${w[3] ? `<a class="lnk" href="${w[3][1]}">${w[3][0]}${icon('arrow-right')}</a>` : ''}</div>` : ''}<p class="fd-e" id="cx-e" role="alert" hidden></p>
        <div class="cx-a"><button class="btn dark" type="button" data-cx-to="2">Continue</button><a class="btn line" href="#billing">Keep my plan</a></div>`
      : step === 2 ? `<h2 tabindex="-1">What changes on ${at}</h2><p>Nothing is deleted. This is what stops, and what stays. Example date.</p>
        <div class="cx-2"><div class="cx-st"><b>${icon('check')}Stays yours</b><ul><li>Everything in your Library</li><li>Top-up credits you bought</li><li>Your account and settings</li><li>All fourteen tools, on Free</li></ul></div>
        <div class="cx-go"><b>${icon('x')}Stops</b><ul><li>${fmt(p.cr)} credits a month</li><li>4K pictures and video</li><li>Saved voices are locked</li>${p.id === 'studio' ? '<li>The five team seats</li>' : '<li>Use in client work for new results</li>'}</ul></div></div>
        <p class="cx-n">${icon('info')}<span>Monthly credits you have not used by ${at} do not carry over. You are not charged again.</span></p>
        <div class="cx-a"><button class="btn dark" type="button" data-cx-to="3">Continue</button><button class="btn line" type="button" data-cx-to="1">Back</button></div>`
      : `<h2 tabindex="-1">Cancel ${p.n}?</h2><p>You keep ${p.n} until ${at}. After that you are on Free. You can come back at any time.</p>
        <ul class="f-list"><li><span>Plan</span><span>${p.n}, ${price(p).toLowerCase()}</span></li><li><span>Last day</span><span>${at}</span></li><li><span>Reason</span><span>${w ? w[1] : ''}</span></li></ul>
        <label class="cx-ck"><input type="checkbox" id="cx-sure"${sure ? ' checked' : ''}><span>I understand that my ${p.n} plan ends on ${at}.</span></label><p class="fd-e" id="cx-e" role="alert" hidden></p>
        <div class="cx-a"><button class="btn red" type="button" data-cx-do>Cancel my plan</button><a class="btn dark" href="#billing">Keep my plan</a><button class="btn line" type="button" data-cx-to="2">Back</button></div>`;
    box.innerHTML = `<ol class="cx-p" aria-label="Steps">${['Why', 'What changes', 'Confirm'].map((n, i) => `<li${i + 1 === step ? ' aria-current="step"' : ''} class="${i + 1 < step ? 'ok' : ''}"><i></i><span>${n}</span></li>`).join('')}</ol><div class="cx-c pv in">${body}</div>`;
    if (run) UI.arrive(box);
  };
  const err = (msg, at) => { const e = $('#cx-e'); e.hidden = false; e.textContent = msg; at.focus(); };
  $('#ap-cancel-plan').addEventListener('change', (e) => { if (e.target.name === 'cx-why') { why = e.target.value; drawCancel(); $(`[name="cx-why"][value="${why}"]`).focus(); } else if (e.target.id === 'cx-sure') { sure = e.target.checked; if (sure) $('#cx-e').hidden = true; } });
  $('#ap-cancel-plan').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cx-to], [data-cx-do], [data-cx-keep]'); if (!b) return; const d = b.dataset;
    if ('cxKeep' in d) { keep(); step = 1; why = ''; sure = false; location.hash = '#billing'; return; }
    if (d.cxTo) { if (+d.cxTo === 2 && step === 1 && !why) return err('Pick the reason that fits best.', $('[name="cx-why"]')); step = +d.cxTo; }
    else { if (!sure) return err('Tick the box to confirm.', $('#cx-sure')); book('free', true); step = 1; sure = false; UI.toast('Your plan is set to end. Nothing is charged again.'); }
    drawCancel(); const h = $('#cx-b h2'); if (h) h.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });

  // ---------- something broke ----------
  const er = $('#pg-error'), ref = () => 'NQ-' + Array.from({ length: 8 }, () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 32)]).join('');
  er.addEventListener('click', (e) => {
    const b = e.target.closest('[data-er-again], [data-er-copy]'); if (!b) return;
    if ('erCopy' in b.dataset) return UI.copy($('#er-id').textContent, 'Reference copied.');
    if (b.disabled) return; const s = $('span', b); b.disabled = true; s.textContent = 'Trying again';
    setTimeout(() => { b.disabled = false; s.textContent = 'Try again'; if (window.NQview === 'error') { location.hash = NQ.user ? '#dashboard' : '#top'; UI.toast('It worked. That was only a preview of the error page.'); } }, 1100);
  });

  // ---------- closed for an update ----------
  const hm = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const drawMt = () => { const a = new Date(); a.setMinutes(a.getMinutes() < 30 ? 0 : 30, 0, 0); a.setMinutes(a.getMinutes() - 30); const b = new Date(a.getTime() + 90 * 6e4); $('#mt-w').textContent = `Today, ${hm(a)} to ${hm(b)}`; };
  UI.wire($('#f-mt'), 'Saving', (v) => { const ok = $('#mt-ok'); $('#f-mt').hidden = true; ok.hidden = false; $('span', ok).textContent = `One email goes to ${v.email} when the studio is back. Nothing is sent in this preview.`; ok.focus(); });

  addEventListener('nq:view', (e) => {
    const k = e.detail.k;
    if (k === 'error') $('#er-id').textContent = ref();
    if (k === 'maintenance') { drawMt(); if (e.detail.fresh) { $('#f-mt').hidden = false; $('#mt-ok').hidden = true; } }
    if (k === 'change-plan' && e.detail.fresh) pick = NQ.plan;
    if (k === 'cancel-plan' && e.detail.fresh) { step = 1; sure = false; }
    if (k === 'billing') note();
  });
  addEventListener('nq', () => { if (NQ.plan !== seenPlan || !NQ.user) { seenPlan = NQ.plan; NQ.next = null; pick = NQ.plan; } note(); });
  UI.draw['change-plan'] = drawChange; UI.draw['cancel-plan'] = drawCancel;
}
