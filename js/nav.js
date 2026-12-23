// Every page has its own address. This file turns a page name into its address and back, and moves between pages without a reload.
const Nav = (() => {
  // page name -> address. A page that is not listed uses its own name, so "about" is /about.
  const AT = { top: '/', app: '/studio', plans: '/pricing', 'all-tools': '/tools', uses: '/use-cases', templates: '/presets', calc: '/credit-calculator', sales: '/contact-sales', custom: '/custom-plan', affiliate: '/affiliates', press: '/press-kit', pieces: '/interface-pieces',
    forgot: '/forgot-password', reset: '/reset-password', verify: '/verify-email', api: '/api-keys', brand: '/brand-kit', safety: '/login-safety', history: '/line-history',
    privacy: '/privacy-policy', refunds: '/refund-policy', cookies: '/cookie-policy', rules: '/acceptable-use', dpa: '/data-processing', delivery: '/delivery-and-cancellation' };
  // pages that come in sets: guide-lines is /guides/lines
  const SETS = { guide: 'guides', use: 'use-cases', post: 'news', maker: 'makers', result: 'library', shared: 'shared', admin: 'admin' };
  // older section links that now open a full page
  const OLD = { tools: 'all-tools', pricing: 'plans', faq: 'help', work: 'gallery' };
  TOOLS.forEach((t) => { AT['tool-' + t.id] = '/tools/' + t.n.toLowerCase().replace(/ /g, '-'); });
  // built but not open to visitors: these addresses answer with the "not here" page. Take a name out of the list to publish it
  const OFF = new Set(['emails', 'pieces', 'error', 'maintenance', 'status', 'careers', 'explore', 'maker', 'docs', 'integrations', 'api', 'webhooks', 'playground', 'affiliate', 'news', 'post', 'safety', 'invite', 'activity', 'tickets', 'verify', 'reset', 'unsubscribe']);
  const off = (k) => OFF.has(k) || OFF.has(k.split('-')[0]);
  const BACK = Object.fromEntries(Object.entries(AT).map(([k, p]) => [p, k]));

  const url = (key) => {
    const k = String(key).replace(/^#/, ''); if (k.startsWith('/')) return k; if (AT[k]) return AT[k]; if (OLD[k]) return AT[OLD[k]] || '/' + OLD[k];
    const m = /^([a-z]+)-([a-z0-9-]+)$/.exec(k); return m && SETS[m[1]] ? `/${SETS[m[1]]}/${m[2]}` : '/' + k;
  };
  const find = (path) => {
    const p = path.replace(/[?#].*$/, '').replace(/\/index\.html$/, '/').replace(/(.)\/+$/, '$1'); if (BACK[p]) return BACK[p];
    const [, a, b, more] = p.split('/'); if (more !== undefined) return 'lost';
    if (!b) return AT[a] ? 'lost' : a;                                  // /plans is not an address, /pricing is
    const set = Object.keys(SETS).find((s) => SETS[s] === a); return set ? `${set}-${b}` : 'lost';
  };
  const keyOf = (path) => { const k = find(path); return off(k) ? 'lost' : k; };
  const say = () => setTimeout(() => dispatchEvent(new Event('route')), 0);
  const move = (how) => (to) => { const next = url(to); if (next === location.pathname) { if (how === 'pushState') scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); } else history[how](null, '', next); say(); };

  // a link saved from before, such as /#pricing, goes to the page it meant
  const old = /^#([a-z][a-z0-9-]*)$/.exec(location.hash); if (old && keyOf(location.pathname) === 'top') history.replaceState(null, '', url(old[1]));
  addEventListener('popstate', say);
  return { url, keyOf, off, to: move('pushState'), swap: move('replaceState'), set: (to) => history.replaceState(null, '', url(to)), push: (to) => history.pushState(null, '', url(to)), get key() { return keyOf(location.pathname); }, page: 'top' };
})();

// ordinary clicks on our own links change the page in place; new tab, new window and downloads are left to the browser
addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  e.preventDefault(); if (a.getAttribute('aria-disabled') !== 'true') Nav.to(a.getAttribute('href'));
});

// two buttons that move within the page you are on
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-up]')) scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  if (e.target.closest('[data-skip]')) { const h = [...document.querySelectorAll('main h1, main h2')].find((x) => x.offsetParent); if (h) { h.tabIndex = -1; h.focus(); } }
});
