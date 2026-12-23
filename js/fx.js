// Polish layer: word-by-word heading reveals, picture reveals, magnetic buttons.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], still = typeof calm !== 'undefined' && calm;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // no graphics acceleration: frosted-glass blur is drawn on the processor and makes scrolling heavy, so drop it
  if (typeof lite !== 'undefined' && lite) document.documentElement.classList.add('lite');
  // pictures are decoded off the main thread, so one arriving mid-scroll does not stall a frame
  document.querySelectorAll('img').forEach((i) => { i.decoding = 'async'; });
  // looping motion rests while the page is being scrolled, so scrolling gets the whole frame
  let rest = 0; addEventListener('scroll', () => { window.busy = true; clearTimeout(rest); rest = setTimeout(() => { window.busy = false; }, 160); }, { passive: true });
  if (still || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // ---------- headings arrive word by word ----------
  // each space gets its own span: the animation library re-inserts hidden words before the next element, and a loose space would be left behind
  const gap = () => { const s = document.createElement('span'); s.textContent = ' '; return s; };
  const split = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((n) => {
      if (n.parentElement.closest('svg')) return; if (!n.nodeValue.trim()) return n.replaceWith(gap()); const f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) return f.append(gap()); const s = document.createElement('span'); s.className = 'wd'; s.textContent = p; f.append(s); });
      n.replaceWith(f);
    });
    return $$('.wd, .dot', el);
  };
  $$('h1, h2.big, h2.mid').filter((h) => !h.closest('.pg')).forEach((h) => {
    const parts = split(h); if (!parts.length) return;
    gsap.from(parts, { yPercent: 70, opacity: 0, duration: 0.95, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity', delay: h.tagName === 'H1' ? 0.15 : 0, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  // ---------- pictures settle into their frames ----------
  $$('.fr-m img').filter((i) => !i.closest('#reel, .st-pic, .thumb, .arc, .pg')).forEach((img) => gsap.from(img, { scale: 1.22, duration: 1.5, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: img, start: 'top 92%', once: true } }));
  $$('.car, .wave, .tab').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

  // ---------- main buttons lean towards the pointer ----------
  if (fine) $$('.btn.lime, .btn.dark, .rnd').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.35, ease: 'power3.out' }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' }));
  });
})();
