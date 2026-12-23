// The one place where the site talks to a server. Set BASE to the address of your API and every form, invite and payment goes through it.
// Until then a visitor is told plainly that the step did not go through. Nothing pretends to be sent or paid.
const Live = (() => {
  const BASE = '';                                                        // for example: 'https://api.your-domain.com'
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);   // on a developer's own computer the answers are simulated
  const SORRY = {
    checkout: 'Payments are not open yet. Nothing was charged, and your choice is saved.',
    contact: 'Your message could not be sent. Please try again a little later.',
    sales: 'Your request could not be sent. Please try again a little later.',
    forgot: 'The link could not be sent. Please try again a little later.',
    invite: 'The invite could not be sent. Please try again a little later.',
  };
  const send = async (kind, data) => {
    if (!BASE && local) return {};
    if (!BASE) throw new Error(SORRY[kind]);
    let r; try { r = await fetch(`${BASE}/${kind}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); } catch (e) { throw new Error(SORRY[kind]); }
    if (!r.ok) throw new Error(SORRY[kind]);
    return r.json().catch(() => ({}));
  };
  return { send, on: !!BASE || local };
})();
