// Movement: numbers that count up, a light that follows the pointer over cards, answers that open smoothly, a reading line on long pages, and the big name in the footer.
// Everything here rests when the visitor's device asks for less motion.
{
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // a line for the time before payments are connected
  $$('[data-live]').forEach((e) => { e.hidden = Live.on; });

  // ---------- reading line on the policy pages and guides ----------
  const bar = document.createElement('i'); bar.className = 'rd-l'; bar.setAttribute('aria-hidden', 'true'); document.querySelector('#site').append(bar);
  const LONG = ['terms', 'privacy', 'refunds', 'delivery', 'disclaimer', 'rules', 'cookies', 'licence', 'guide']; let long = false;
  const read = () => { if (long) bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener('scroll', read, { passive: true }); addEventListener('nq:view', (e) => { long = LONG.includes(e.detail.k); bar.classList.toggle('on', long); read(); }); addEventListener('route', () => { if (Nav.key === 'top') { long = false; bar.classList.remove('on'); } });

  if (!calm) {
    document.documentElement.classList.add('mv');
    // ---------- numbers count up the first time they are seen ----------
    const up = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; up.unobserve(e.target); const el = e.target, to = +el.textContent.replace(/,/g, ''), t0 = performance.now(); if (!to) return;
      const tick = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - (1 - k) ** 4)).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    $$('.nums b, .vale .v-2 b, .vale .v-4 b, .cr-c li b, .cre-p .num').filter((b) => /^[\d,]+$/.test(b.textContent)).forEach((b) => up.observe(b));

    // ---------- a soft light follows the pointer over plan cards ----------
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', (e) => { const c = e.target.closest && e.target.closest('.plans > article, .mx-o, .cm-go, .tu'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }, { passive: true });

    // ---------- answers open and close smoothly ----------
    document.addEventListener('click', (e) => {
      const s = e.target.closest('.qa summary, #hp-q summary'); if (!s || !Element.prototype.animate) return; e.preventDefault();
      const d = s.parentNode, body = s.nextElementSibling, opening = !d.open; if (d.dataset.run) return; if (opening) d.open = true;
      d.dataset.run = 1; const h = body.offsetHeight, a = [{ height: 0, opacity: 0 }, { height: `${h}px`, opacity: 1 }]; body.style.overflow = 'hidden';
      body.animate(opening ? a : a.reverse(), { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.finally(() => { if (!opening) d.open = false; body.style.overflow = ''; delete d.dataset.run; });
    });

    // ---------- the name in the footer rises letter by letter ----------
    const w = document.querySelector('.ft-w'); new IntersectionObserver((es) => es.forEach((e) => w.classList.toggle('in', e.isIntersecting)), { threshold: 0.25 }).observe(w);
  }
}
