// Downloads, and keeping a sample session when the page is refreshed. Everything happens in the browser.
{
  const KEY = 'naqsh-demo', KEEP = ['user', 'plan', 'per', 'want', 'credits', 'seq', 'items', 'log', 'inv', 'staff'];

  // ---------- session: lasts until this tab is closed, or until you log out ----------
  try { const d = JSON.parse(sessionStorage.getItem(KEY)); if (d) KEEP.forEach((k) => { if (k in d) NQ[k] = d[k]; }); } catch (e) { /* storage is blocked or damaged: start fresh */ }
  const keep = () => {
    try {
      if (!NQ.user && !NQ.staff) return sessionStorage.removeItem(KEY);
      sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, NQ[k]]))));
    } catch (e) { /* storage is blocked: the page still works until it is refreshed */ }
  };
  addEventListener('nq', keep); addEventListener('pagehide', keep);
  if (NQ.user) NQ.emit();

  // ---------- files ----------
  const give = (data, name, type) => {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    UI.toast(`${name} downloaded.`);
  };
  const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'result';
  const date = (days) => { const d = new Date(Date.now() - days * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const cell = (v) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

  // the same rows the usage page is showing
  const saveUsage = () => {
    const on = (k) => (document.querySelector(`[data-${k}][aria-pressed="true"]`) || { dataset: {} }).dataset[k], kind = on('uk') || 'all', days = +on('ud') || 30;
    const rows = NQ.log.filter((l) => l.days < days && (kind === 'all' || tool(l.tool).g === kind));
    if (!rows.length) return UI.toast('There is nothing to download yet.');
    give('\ufeff' + [['Date', 'Tool', 'Kind', 'Credits'], ...rows.map((l) => [date(l.days), tool(l.tool).n, tool(l.tool).g, l.cost])].map((r) => r.map(cell).join(',')).join('\r\n'), 'naqsh-usage.csv', 'text/csv');
  };

  // a one-page PDF written by hand, so no library is needed
  const pdf = (lines) => {
    const safe = (s) => String(s).replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, '\\$&');
    const body = lines.map(([x, y, size, text, bold]) => `BT /F${bold ? 2 : 1} ${size} Tf ${x} ${y} Td (${safe(text)}) Tj ET`).join('\n') + '\n0.8 w 60 560 m 535 560 l S\n60 490 m 535 490 l S';
    const obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
      `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
    let out = '%PDF-1.4\n'; const at = obj.map((o, i) => { const n = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return n; }), x = out.length;
    return `${out}xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  };
  const saveInvoice = () => {
    const paper = document.querySelector('#nv-p'), no = paper.querySelector('h2').textContent.replace('Invoice ', ''), [at, to] = [...paper.querySelectorAll('dd')], [what, usd] = [...paper.querySelectorAll('tbody tr:first-child td')].map((c) => c.textContent);
    const [name, mail] = to.innerHTML.split('<br>').map((h) => { const s = document.createElement('span'); s.innerHTML = h; return s.textContent; });
    give(pdf([[60, 770, 22, 'Naqsh', 1], [400, 772, 10, 'SAMPLE, NOT CHARGED', 1], [60, 720, 16, `Invoice ${no}`, 1], [60, 692, 11, `Date: ${at.textContent}`], [60, 660, 11, 'Billed to', 1], [60, 643, 11, name], [60, 627, 11, mail || ''],
      [60, 570, 11, 'Item', 1], [460, 570, 11, 'Amount', 1], [60, 535, 11, what], [460, 535, 11, usd], [60, 510, 11, 'Tax'], [460, 510, 11, '$0.00'], [60, 468, 12, 'Total', 1], [460, 468, 12, usd, 1],
      [60, 420, 9, 'This is a sample from a design preview. No payment was taken.']]), `${no}-sample.pdf`, 'application/pdf');
  };

  // the music sample, worked out offline and written as a WAV file
  const saveMusic = async (it) => {
    const rate = 22050, secs = 24, ac = new OfflineAudioContext(1, rate * secs, rate), roots = [57, 53, 60, 55], scale = [0, 3, 5, 7, 10, 12, 15], hz = (m) => 440 * 2 ** ((m - 69) / 12);
    let seed = 7; for (const c of it.p) seed = (seed * 33 + c.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const note = (f, at, len, vol, type, cut) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.5, len * 0.25)); g.gain.linearRampToValueAtTime(0.0001, at + len); o.connect(l).connect(g).connect(ac.destination); o.start(at); o.stop(at + len); };
    for (let bar = 0; bar < 7; bar++) { const at = bar * 3, r = roots[bar % 4];
      [0, bar % 4 ? 4 : 3, 7, 11].forEach((s) => note(hz(r + s), at, 3.2, 0.08, 'sawtooth', 700)); [0, 1.5].forEach((b) => note(hz(r - 24), at + b, 1.3, 0.3, 'triangle', 420));
      for (let k = 0; k < 8; k++) if (rnd() > 0.42) note(hz(r + 12 + scale[Math.floor(rnd() * 7)]), at + k * 0.375, 0.7, 0.09, 'triangle', 2600); }
    const pcm = (await ac.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + pcm.length * 2)), put = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    put(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    pcm.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
    give(new Blob([v.buffer], { type: 'audio/wav' }), `${slug(it.p)}.wav`);
  };

  const saveResult = async () => {
    const it = NQ.items.find((x) => x.id === +location.hash.split('-')[1]), box = document.querySelector('#rt'); if (!it) return;
    const out = tool(it.tool).out, media = box.querySelector('.rt-s video, #rt-im'), solid = box.querySelector('canvas[data-solid]');
    try {
      if (media) { const src = media.getAttribute('src'), r = await fetch(src); if (!r.ok) throw new Error(r.status); give(await r.blob(), `${slug(it.p)}.${src.split('.').pop()}`); }
      else if (solid) solid.toBlob((b) => give(b, `${slug(it.p)}.png`), 'image/png');
      else if (out === 'text') give([...box.querySelectorAll('.rt-s p')].map((p) => `${p.querySelector('b').textContent}\r\n${p.textContent.slice(p.querySelector('b').textContent.length)}`).join('\r\n\r\n'), 'transcript.txt', 'text/plain');
      else if (out === 'music') await saveMusic(it);
      else UI.toast('Your browser reads this sample aloud, so there is no voice file to save yet.');
    } catch (e) { UI.toast('The download did not work. Check your connection and try again.'); }
  };
  Object.assign(UI, { saveUsage, saveInvoice, saveResult });
}
