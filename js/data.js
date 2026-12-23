// The fourteen tools and the sample work behind them
const icon = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;

const TOOLS = [
  { id: 'txt2img', n: 'Text to image', i: 'image', g: 'Image', out: 'image', cost: 4, say: 'Describe a picture', ex: 'Profile in orange light, long motion blur', d: 'Write a line and choose from four pictures.' },
  { id: 'img2img', n: 'Image to image', i: 'images', g: 'Image', out: 'image', cost: 4, needs: 'picture', say: 'What should change?', ex: 'Keep the house, make it a warm dusk', d: 'Keep the subject and change everything around it.' },
  { id: 'cutout', n: 'Background removal', i: 'scissors', g: 'Image', out: 'cutout', cost: 1, needs: 'picture', say: 'What should stay?', ex: 'Keep the person, clear the yellow wall', d: 'Lift the subject out on a clear background.' },
  { id: 'txt2vid', n: 'Text to video', i: 'clapperboard', g: 'Video', out: 'video', cost: 20, say: 'Describe the shot', ex: 'Dancer turning in blue and red light', d: 'Say what moves and where the camera goes.' },
  { id: 'img2vid', n: 'Image to video', i: 'film', g: 'Video', out: 'video', cost: 16, needs: 'picture', say: 'How should it move?', ex: 'Push in slowly, let the light move across', d: 'Bring a still picture to life.' },
  { id: 'vid2vid', n: 'Video to video', i: 'repeat-2', g: 'Video', out: 'video', cost: 18, needs: 'video', say: 'What look do you want?', ex: 'Same face behind ribbed glass, neon light', d: 'Give footage you already have a new look.' },
  { id: 'upscale', n: 'Video upscaling', i: 'scan', g: 'Video', out: 'upscale', cost: 12, needs: 'video', say: 'Anything to protect?', ex: 'Keep the snow texture, sharpen the ridgelines', d: 'Turn small soft footage into clean 4K.' },
  { id: 'tts', n: 'Text to speech', i: 'audio-lines', g: 'Voice', out: 'voice', cost: 2, say: 'What should it say?', ex: 'Welcome back. Tonight we follow the river to the sea.', d: 'A natural voice reads what you write.' },
  { id: 'sts', n: 'Speech to speech', i: 'mic-vocal', g: 'Voice', out: 'voice', cost: 3, needs: 'recording', say: 'How should it sound?', ex: 'Same words, a warmer and slower voice', d: 'Same words, same timing, another voice.' },
  { id: 'clone', n: 'Voice cloning', i: 'fingerprint-pattern', g: 'Voice', out: 'voice', cost: 10, needs: 'recording', say: 'First line for the new voice', ex: 'This is my own voice, saved for later.', d: 'Save your own voice and use it anywhere.' },
  { id: 'stt', n: 'Speech to text', i: 'captions', g: 'Voice', out: 'text', cost: 1, needs: 'recording', say: 'Anything to listen for?', ex: 'Two speakers, add names and times', d: 'Recordings written out with names and times.' },
  { id: 'music', n: 'Text to music', i: 'eighth-notes', g: 'Music', out: 'music', cost: 8, say: 'Describe the track', ex: 'Slow warm synth, soft bass, late night drive', d: 'Name a mood and get a finished track.' },
  { id: 'txt23d', n: 'Text to 3D', i: 'box', g: '3D', out: 'solid', cost: 14, say: 'Describe the object', ex: 'A smooth knot in brushed copper', d: 'A model you can turn around.' },
  { id: 'img23d', n: 'Image to 3D', i: 'rotate-3d', g: '3D', out: 'solid', cost: 14, needs: 'picture', say: 'Any notes on the shape?', ex: 'Rounded edges, matt finish', d: 'One photo becomes a solid object.' },
];
const tool = (id) => TOOLS.find((t) => t.id === id);

const SCENES = {
  wind: { w: ['lighthouse'], at: '50% 40%' },
  ballet: { w: ['finishes the turn'], at: '50% 40%' },
  villa: { w: ['house'], at: '50% 45%' },
  rain: { w: ['rainy night'], at: '50% 45%' },
  kettle: { w: ['kettle'], at: '50% 55%' },
  bike: { w: ['bicycle', 'bike'], at: '50% 60%' },
  cakes: { w: ['pancake'], at: '50% 50%' },
  dunes: { w: ['profile', 'man', 'portrait', 'blur'], at: '50% 30%' },
  fjord: { w: ['glass', 'ribbed', 'face', 'neon', 'cap'], at: '50% 32%' },
  sea: { w: ['dancer', 'dance', 'move'], at: '50% 28%' },
  court: { w: ['woman', 'hair', 'wind', 'girl'], at: '50% 30%' },
  bottle: { w: ['bottle', 'perfume', 'product', 'glass', 'studio', 'packshot'], at: '50% 50%' },
  ramen: { w: ['ramen', 'noodle'], at: '50% 55%' },
  room: { w: ['armchair', 'interior', 'sunlit'], at: '50% 62%' },
  paper: { w: ['cut paper', 'paper mountains'], at: '50% 40%' },
  car: { w: ['vintage car', 'desert road'], at: '50% 62%' },
  run: { w: ['sprinter', 'sprint'], at: '50% 40%' },
  phones: { w: ['headphones'], at: '50% 52%' },
  peak: { w: ['ridgeline', 'snow'], at: '50% 34%' },
};
const sceneFor = (text, fallback = 'dunes') => {
  const s = (text || '').toLowerCase();
  for (const k in SCENES) if (SCENES[k].w.some((w) => s.includes(w))) return k;
  if (!s) return fallback;
  const keys = ['dunes', 'fjord', 'sea', 'court', 'bottle']; let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return keys[h % keys.length];
};

const CHOICES = {
  Image: [['Shape', ['16:10', '1:1', '9:16']], ['Quality', ['Standard', 'High', '4K']]],
  Video: [['Length', ['5 seconds', '10 seconds']], ['Size', ['720p', '1080p', '4K']]],
  Voice: [['Voice', ['Warm', 'Bright', 'Deep']], ['Language', ['English', 'Urdu', 'Hindi', 'Arabic']]],
  Music: [['Mood', ['Calm', 'Bright', 'Dark']], ['Length', ['30 seconds', '1 minute']]],
  '3D': [['Finish', ['Copper', 'Bone', 'Ink']], ['Detail', ['Draft', 'Fine']]],
};

const GALLERY = [
  { s: 'sea', v: 1, t: 'Text to video', p: 'Dancer turning in blue and red light' },
  { s: 'bottle', v: 1, t: 'Image to video', p: 'Perfume bottle in blue and orange light' },
  { s: 'red', t: 'Text to image', p: 'Red silk in a mountain wind' },
  { s: 'dunes', v: 1, t: 'Text to video', p: 'Profile in orange light, long motion blur' },
  { s: 'neon', t: 'Text to image', p: 'Crossing in the rain, city signs behind' },
  { s: 'court', v: 1, t: 'Image to video', p: 'Woman turning in blue light, hair in motion' },
  { s: 'food', t: 'Image to image', p: 'Oranges in a dark bowl, water drops' },
  { s: 'fjord', v: 1, t: 'Video to video', p: 'Face behind ribbed glass, neon light' },
];

// ---------- plans, top-ups and the account state the inner pages and the studio share ----------
const PLANS = [
  { id: 'free', seats: 1, vo: 0, first: false, n: 'Free', d: 'Try the tools.', m: 0, y: 0, yr: 0, cr: 120, unit: 'to start', f: ['120 credits to start', 'All fourteen tools', 'Standard quality', 'Library included'] },
  { id: 'creator', seats: 1, vo: 3, first: false, n: 'Creator', d: 'For regular work.', m: 19, y: 16, yr: 190, cr: 1500, unit: 'a month', f: ['1,500 credits a month', '4K pictures and video', 'Use results in client work', 'Your own saved voices'] },
  { id: 'studio', seats: 5, vo: 10, first: true, n: 'Studio', d: 'For a team.', m: 49, y: 41, yr: 490, cr: 5000, unit: 'a month', f: ['5,000 credits a month', 'Five seats, one Library', 'Shared credit balance', 'First in the queue'] },
];
// a plan the customer builds: what can be chosen, and what each choice adds in dollars a month
const MIX = { seats: [1, 20], vo: [3, 20], seat: 4, voice: 1, first: 6 };
const crPrice = (n) => Math.round(n <= 1500 ? 9 + (n - 500) / 100 : n <= 5000 ? 19 + (n - 1500) * 0.008 : 47 + (n - 5000) * 0.007);
const mixLines = (x) => [[`${x.cr.toLocaleString('en-US')} credits`, crPrice(x.cr)], [x.seats === 1 ? '1 person' : `${x.seats} people`, (x.seats - 1) * MIX.seat], [`${x.vo} saved voices`, (x.vo - MIX.vo[0]) * MIX.voice], [x.first ? 'First in the queue' : 'Faster queue', x.first ? MIX.first : 0]];
const customPlan = (x) => { const m = mixLines(x).reduce((n, l) => n + l[1], 0); return { id: 'custom', n: 'Custom', d: 'Built by you.', m, yr: m * 10, y: Math.round(m * 10 / 12), cr: x.cr, unit: 'a month', seats: x.seats, vo: x.vo, first: x.first,
  f: [`${x.cr.toLocaleString('en-US')} credits a month`, x.seats === 1 ? 'One seat' : `${x.seats} seats, one Library`, `${x.vo} saved voices`, '4K pictures and video', x.first ? 'First in the queue' : 'Faster queue'] }; };
// the plan with this id; "custom" is the one you are on, or else the one you built last
const planOf = (id) => (id === 'custom' ? customPlan((NQ.plan === 'custom' && NQ.mix) || NQ.draft || NQ.mix || { cr: 3000, seats: 2, vo: 5, first: false }) : PLANS.find((p) => p.id === id));
const listPlans = () => (NQ.mix || NQ.draft ? [...PLANS, planOf('custom')].sort((a, b) => a.m - b.m) : PLANS);
const PACKS = [{ n: 500, usd: 8 }, { n: 2000, usd: 25 }, { n: 6000, usd: 60 }];
const NQ = {
  user: null, plan: 'free', mix: null, draft: null, per: 'm', want: '', inv: [], seq: 0, credits: 120, items: [], log: [],   // a new account: no results yet, and the free credits
  get cap() { return planOf(this.plan).cr; },
  emit() { dispatchEvent(new Event('nq')); },
  add(it) { this.items.unshift({ id: ++this.seq, days: 0, ...it }); this.log.unshift({ tool: it.tool, days: 0, cost: it.cost }); if (this.lines && it.p) this.lines.unshift({ id: Date.now(), t: it.tool, p: it.p, day: 0, pin: false }); this.emit(); },
};

// ---------- the session, read back before anything is drawn (save.js writes it) ----------
const SESSION = { SETS: ['fav', 'shared'], KEY: 'ai-omni-suite', KEEP: ['user', 'plan', 'per', 'want', 'credits', 'seq', 'items', 'log', 'inv', 'staff', 'mix', 'draft', 'lines', 'folders', 'bin', 'kit', 'notes', 'team', 'voices', 'fav', 'shared'] };
try { const d = JSON.parse(sessionStorage.getItem(SESSION.KEY)); if (d) SESSION.KEEP.forEach((k) => { if (k in d) NQ[k] = SESSION.SETS.includes(k) ? new Set(d[k]) : d[k]; }); } catch (e) { /* storage is blocked or damaged: start fresh */ }
