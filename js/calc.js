// Credit calculator: sliders times each tool's real cost, then the plan that covers the total.
(() => {
  const form = document.querySelector('#c-form'); if (!form || typeof TOOLS === 'undefined') return;
  const cost = (id) => (TOOLS.find((t) => t.id === id) || { cost: 0 }).cost;
  const ROWS = [['txt2img', 'Pictures', 'sets of four', 200, 12], ['txt2vid', 'Short videos', 'clips', 60, 4], ['tts', 'Voice lines', 'lines', 200, 20], ['music', 'Music tracks', 'tracks', 40, 3]];
  const PLANS = [[120, 'Free', '$0'], [1500, 'Creator', '$19 a month'], [5000, 'Studio', '$49 a month']];
  form.innerHTML = ROWS.map(([id, name, unit, max, start]) => `<label class="c-row"><span><b>${name}</b><em>${cost(id)} credit${cost(id) > 1 ? 's' : ''} each</em></span><output id="o-${id}">${start} ${unit}</output><input type="range" min="0" max="${max}" value="${start}" data-id="${id}" data-unit="${unit}" aria-label="${name} a month"></label>`).join('');
  const bars = document.querySelector('#c-bars'); bars.innerHTML = ROWS.map(([, name]) => `<div><i></i><span>${name.replace('Short ', '').split(' ')[0]}</span></div>`).join('');
  const fills = [...bars.querySelectorAll('i')], inputs = [...form.querySelectorAll('input')], total = document.querySelector('#c-total'); let shown = 0, raf = 0;
  const count = (to) => { cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), quick = typeof calm !== 'undefined' && calm;
    const step = (now) => { const k = quick ? 1 : Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - k, 3); shown = Math.round(from + (to - from) * e); total.textContent = shown.toLocaleString('en-US'); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  const update = () => {
    const parts = inputs.map((i) => { i.style.setProperty('--p', (i.value / i.max * 100) + '%'); document.querySelector('#o-' + i.dataset.id).textContent = i.value + ' ' + i.dataset.unit; return i.value * cost(i.dataset.id); });
    const sum = parts.reduce((a, b) => a + b, 0), top = Math.max(1, ...parts); fills.forEach((f, i) => { f.style.height = Math.max(4, parts[i] / top * 100) + '%'; f.title = parts[i] + ' credits'; });
    const plan = PLANS.find((p) => sum <= p[0]); document.querySelector('#c-plan').textContent = plan ? plan[1] : 'Studio'; document.querySelector('#c-price').textContent = plan ? plan[2] : 'plus extra credits'; total.dataset.sum = sum; count(sum);
  };
  form.addEventListener('input', update); update();
})();
