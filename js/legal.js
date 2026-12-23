// Terms, privacy and refunds from one list, the page for a wrong address, and the first page shown
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DOCS = {
    licence: { t: 'Licence', d: 'What you may do with the things you make in Ai Omni Suite.', short: ['Results you make on a paid plan are yours to use, including for paid work.', 'Results made on the free plan are for trying things out, not for selling.', 'You may not claim a result was made by hand, or by someone else.'], s: [
      ['What you get', ['When you make a result, you may use, change, publish and sell it, anywhere, for as long as you like. You do not need to credit Ai Omni Suite.', 'On the free plan the same is true for personal use. To use a result in paid work, make it while you are on a paid plan.']],
      ['What we keep', ['Ai Omni Suite keeps the studio, the tools and the site itself. Having an account does not give you a right to copy them.', 'We do not claim your results, and we do not use them in adverts unless you share them to Made with Ai Omni Suite yourself.']],
      ['Things to check yourself', ['A result can look like something that already exists. You are responsible for checking that what you publish does not copy a brand, a person or another work.', 'Laws on machine-made work differ from place to place. If a result matters a lot to your business, ask someone who knows the law where you work.']],
      ['Voices and faces', ['Only save a voice or use a face when that person has agreed. The <a class="tx" href="/acceptable-use">acceptable use policy</a> says more.']],
      ['If your plan ends', ['Results you made while you were paying stay yours to use after you cancel.']] ] },
    accessibility: { t: 'Accessibility', d: 'How we try to make Ai Omni Suite usable by everyone, and where it falls short.', short: ['Every page works with a keyboard alone.', 'Text and controls are checked for contrast.', 'Tell us where something gets in your way.'], s: [
      ['What we aim for', ['We build to the Web Content Accessibility Guidelines 2.2, level AA. That is the goal we check against, not a claim that every page already meets it.']],
      ['What is in place', ['Pages have one main heading and a clear order of headings. Every control can be reached and used with a keyboard, and shows where the focus is.', 'Buttons that are only an icon have a name for screen readers. Forms say what went wrong next to the field.', 'If your device asks for less motion, the moving parts of the site stay still.']],
      ['Known gaps', ['Pictures on our pages have short descriptions, but results you make do not get one automatically yet.', 'Sounds on our pages have no written version of what is said.', 'The studio is the hardest part to use with a screen reader, and it is where we are working next.']],
      ['Tell us', ['If something on Ai Omni Suite is hard to use, <a class="tx" href="/contact">write to us</a> and say which page and what you were trying to do.']] ] },
    dpa: { t: 'Data processing', d: 'For teams that need to know who handles their data, and how.', short: ['You stay in charge of the data you put in.', 'We only use it to give you the service.', 'A signed agreement is available on the Studio plan.'], s: [
      ['Who does what', ['When you use Ai Omni Suite for work, you decide what goes in and why. We handle it for you, to make your results and keep your account running.']],
      ['What we handle', ['Lines you write, files you upload, the results that come back, and the account details needed to log in and to bill you.']],
      ['Other companies involved', ['Results are made by AI providers, and payments go through an outside payment company. Ask us for the current list and what each one receives, and we send it to you.']],
      ['Keeping it safe', ['The <a class="tx" href="/security">security page</a> describes how data is protected and who inside Ai Omni Suite can reach it.']],
      ['How long', ['Your work stays until you delete it or close the account. The <a class="tx" href="/privacy-policy">privacy policy</a> gives the times for everything else.']],
      ['Getting a signed copy', ['Teams on the Studio plan can ask for a signed data processing agreement through <a class="tx" href="/contact-sales">bigger teams</a>.']] ] },
    ...POLICIES,   // terms, privacy, refunds, delivery and disclaimer live in policies.js
    rules: { t: 'Acceptable use policy', d: 'What Ai Omni Suite may and may not be used for.', short: ['Make what you have the right to make.', 'A real person\'s face or voice needs that person\'s yes.', 'Breaking these rules can pause or close an account.'],
      pairs: [['An advert with your own product photos', 'A fake advert that uses a brand you do not own'], ['Your own voice, saved and reused', 'Someone else\'s voice without their clear yes'], ['A made-up character in any style', 'A real person shown doing something they never did'], ['Edits of pictures you own or licensed', 'Removing a watermark from someone else\'s work']], s: [
      ['Who this covers', ['Everyone who uses Ai Omni Suite, on any plan, in the studio or anywhere else on the site. Team owners answer for what their team makes.']],
      ['Real people', ['Do not make a picture, clip or recording that shows a real person saying or doing something they did not, unless that person agreed and the result is clearly labelled.', 'Sexual or degrading content of a real person is never allowed, with or without a label.']],
      ['Deepfakes, face swaps and adult content', ['Do not make deepfakes, put one person\'s face on another person, or imitate someone\'s voice or appearance without their clear consent.', 'Nude, sexual or pornographic content is not allowed in any tool, whether the person in it is real or invented. We can block a line, remove a result or close an account that breaks this rule.']],
      ['Voices', ['Save a voice only if it is yours, or if its owner said yes in a way you can show. The studio asks you to confirm this each time.', 'Do not use a saved voice to trick someone, for example to get past a voice check or to pretend to be a relative, a boss or an official.']],
      ['Children', ['No sexual content involving anyone under 18, real or invented. We report it where the law requires and close the account.']],
      ['Harm and hate', ['No content that threatens or harasses a person, praises violence against a group, or gives instructions for serious harm.']],
      ['Deception', ['No fake news footage, forged documents, false endorsements or election material made to mislead people about who is speaking.', 'Satire and fiction are fine when a reasonable viewer can tell.']],
      ['Other people\'s work', ['Upload only what you own or have a licence for. Do not use the tools to strip watermarks or credits from someone else\'s work.']],
      ['The service itself', ['Do not share one account between many people outside a Studio team, resell access, run automated bulk sign ups or try to get around a limit or a filter.']],
      ['What happens if a rule is broken', ['A result can be blocked before it is made. For repeat or serious cases we may remove results, pause the account or close it. Credits spent on blocked content are not refunded.', 'If you think we got it wrong, write to us from the <a class="tx" href="/contact">contact page</a>.']],
      ['Reporting', ['Every shared result has a Report link. Reports are read before any action is taken on an account.']],
    ] },
    cookies: { t: 'Cookie policy', d: 'Which small files Ai Omni Suite keeps in your browser, and why.', short: ['Only the cookies needed to keep you logged in are always on.', 'Everything else is off until you switch it on.', 'No advertising cookies, and nothing is sold.'], prefs: true, s: [
      ['What a cookie is', ['A cookie is a small text file a website keeps in your browser. It lets the site remember you between pages and visits.']],
      ['Needed cookies', ['These keep you logged in, remember what is in your checkout and protect forms from misuse. The site cannot work without them, so they have no switch.', 'They last for your session, or up to 30 days if you tick Keep me logged in.']],
      ['Preference cookies', ['These remember choices such as monthly or yearly prices and the last tool you used. Off by default.']],
      ['Statistics cookies', ['These count which pages are opened so we can see what to improve. The numbers are grouped and not tied to your name. Off by default.']],
      ['Other companies', ['The payment company sets its own cookies in the checkout to prevent fraud. Its own cookie policy covers those.', 'Ai Omni Suite uses no advertising networks and no social media trackers.']],
      ['Changing your mind', ['Use the switches at the top of this page at any time. You can also clear cookies in your browser settings, which logs you out.']],
      ['Changes to this policy', ['If a new kind of cookie is added, this page is updated first and the switch for it starts in the off position.']],
    ] },
  };
  const tabs = $$('.lg-tab a'), body = $('#lg-b'), toc = $('#lg-n'); let doc = '';
  const mark = (i) => $$('button', toc).forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const spy = new IntersectionObserver((es) => { const on = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (on && !spy.hold) mark(+on.target.dataset.n); }, { rootMargin: '-18% 0px -62% 0px' });
  const draw = (k) => {
    const d = DOCS[k]; doc = k; $('#lg-t').textContent = d.t; $('#lg-d').textContent = d.d;
    tabs.forEach((a) => (a.getAttribute('href') === Nav.url(k) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    toc.innerHTML = d.s.map(([h], i) => `<button type="button" data-lg="${i}"${i ? '' : ' aria-current="true"'}>${h}</button>`).join('');
    spy.disconnect();
    body.innerHTML = `<p class="fine" style="margin:0 0 16px;text-align:left">Last updated ${BIZ.updated}</p><aside class="lg-s pv in"><b>The short version</b><ul>${d.short.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul></aside>`
      + (d.prefs ? UI.cookieBox() : '')
      + (d.pairs ? `<div class="lg-ok pv in"><div><b>${icon('check')}Fine</b>${d.pairs.map((x) => `<p>${x[0]}</p>`).join('')}</div><div><b>${icon('x')}Not allowed</b>${d.pairs.map((x) => `<p>${x[1]}</p>`).join('')}</div></div>` : '')
      + d.s.map(([h, ps], i) => `<section class="pv in" data-n="${i}" style="--d:${Math.min(i, 4)}"><h2 tabindex="-1">${h}</h2>${ps.map((x) => `<p>${x}</p>`).join('')}</section>`).join('');
    $$('section', body).forEach((s) => spy.observe(s));
  };
  toc.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lg]'); if (!b) return; const s = $(`section[data-n="${b.dataset.lg}"]`, body);
    mark(+b.dataset.lg); spy.hold = true; clearTimeout(spy.t); spy.t = setTimeout(() => { spy.hold = false; }, 900);
    s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('h2', s).focus({ preventScroll: true });
  });
  addEventListener('nq:view', (e) => {
    const k = e.detail.k;
    if (DOCS[k] && k !== doc) { draw(k); if (!e.detail.fresh) scrollTo({ top: 0, behavior: 'instant' }); }
    if (!DOCS[k]) doc = '';
    if (k === 'lost') $('#lo-h').textContent = location.pathname;
  });
  UI.show();
}
