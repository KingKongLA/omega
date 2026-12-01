// 3.26.2: Kevin's videos ("your vibe-coded app can get sued", "can someone steal your app in 60 seconds", "AI website that ranks on Google").
// Every app Code mode makes now gets a safety + legal check: a secret key is taken out of the code right away (never shown),
// Google Fonts and trackers are removed, a missing viewport/title is added, and the rest (hard-coded passwords, saved passwords,
// home-made card forms, sign-up with no age check or privacy note, subscriptions with no renewal terms, websites with no
// description/h1) goes to the same fix loop as bugs. A normal game gets no false alarms. Everything is mocked.
// Run: node appsafety.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-appsafety' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => (t.match(/[\s\S]{1,60}/g) || ['']).map(x => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: x } }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
  const KEY = 'sk-proj-' + 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
  const BAD = `<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet">
<script src="https://static.hotjar.com/c/hotjar-123.js"></script>
<style>body{font-family:Inter,sans-serif}</style></head><body>
<header><nav>Plannly</nav></header><section><h2>Plan your week</h2></section><section>
<form id="f"><input type="email" placeholder="Email"><input type="password" id="pw" placeholder="Password"><button type="submit">Sign up</button></form>
<p>Pro plan $19/month <button>Subscribe</button></p></section>
<script>const AI_KEY="${KEY}";
document.getElementById('f').onsubmit=e=>{e.preventDefault();localStorage.setItem('password',document.getElementById('pw').value)};
</script></body></html>`;
  const FIXED = BAD.replace(/<link[^>]+>\n/, '').replace(/<script src[^>]+><\/script>\n/, '').replace('<html>', '<html lang="en">').replace('<head>', '<head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Plannly</title><meta name="description" content="Plan your week in 30 seconds.">')
    .replace('<header>', '<h1>Plannly</h1><header>').replace(`const AI_KEY="${KEY}";`, "const AI_KEY=localStorage.getItem('myKey')||'';").replace("localStorage.setItem('password',document.getElementById('pw').value)", "alert('Thanks!')")
    .replace('<button type="submit">', '<label><input type="checkbox" required> I am 13 or older</label><p>We only use your email to send your plan. We never sell it. Privacy</p><button type="submit">')
    .replace('<button>Subscribe</button>', '<button>Subscribe</button><small>Renews every month at $19 until you cancel in Settings.</small>');
  const GAME = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tap Game</title><style>body{font-family:system-ui}</style></head><body>
<div id="s">0</div><button id="t">Tap</button><script>let pinColor='red',score=0;if(pinColor==='red'){score=0}
document.getElementById('t').onclick=()=>{score++;document.getElementById('s').textContent=score};</script></body></html>`;
  let next = []; const asks = []; const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      const L = typeof last === 'string' ? last : JSON.stringify(last); const ans = next.length ? next.shift() : 'ok'; asks.push({ sys, last: L });
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(ans) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const ask = async q => { const t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await new Promise(r => setTimeout(r, 300)); while (Date.now() - t0 < 90000) { if (!(await busy())) break; await new Promise(r => setTimeout(r, 50)); } return Date.now() - t0; };
  const last = () => pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L.querySelector('.code[hidden] code') || L.querySelector('pre code'); return { code: c ? c.textContent : '', badge: [...L.querySelectorAll('.selftest')].map(x => x.textContent).join(' | '), steps: (L.querySelector('.think') || {}).textContent || '', html: L.innerHTML }; });
  await pg.evaluate(() => document.querySelector('#codeChip').click());
  // 1. a "vibe-coded" app with every mistake from the videos
  next = ['Here is your sign-up page.\n\n```html\n' + BAD + '\n```', 'Made it safe.\n\n```html\n' + FIXED + '\n```', 'Made it safe.\n\n```html\n' + FIXED + '\n```'];
  let k = asks.length; await ask('make a landing page for my app Plannly with a sign up form and a $19/month pro plan');
  let L = await last(); const fix = asks.slice(k + 1);
  check('Code mode is told the safety rules up front', /never put API keys, tokens or passwords in the code/.test(asks[k] && asks[k].sys || '') && /13 or older/.test(asks[k].sys) && /meta description/.test(asks[k].sys));
  check('the secret key is never on screen (taken out right away)', !L.html.includes(KEY) && !L.code.includes(KEY), L.code.slice(0, 200));
  check('the key never reaches the AI fix either', fix.length >= 1 && !fix.some(x => x.last.includes(KEY)), fix.length);
  check('the fix request lists the safety and legal problems', fix.length >= 1 && /SAFETY: the app saves a password/.test(fix[0].last) && /LEGAL: the sign-up form never asks for age/.test(fix[0].last) && /LEGAL: the app asks for an email but has no privacy note/.test(fix[0].last) && /LEGAL: a subscription price has no renewal terms/.test(fix[0].last) && /WEBSITE: no meta description/.test(fix[0].last) && /WEBSITE: no <h1>/.test(fix[0].last), fix[0] && fix[0].last.slice(0, 900));
  check('Google Fonts and the tracker were removed before the AI even looked', fix.length && !/fonts\.googleapis|hotjar/.test(fix[0].last));
  check('the steps show what was made safe', /Safety: took a secret key out of the code/.test(L.steps) && /Safety: removed Google Fonts/.test(L.steps) && /Safety: removed a tracker/.test(L.steps) && /Safety check: \d+ things to fix/.test(L.steps), L.steps);
  check('the app on screen is the fixed one (age box, privacy note, renewal terms, description)', /13 or older/.test(L.code) && /never sell it/.test(L.code) && /Renews every month/.test(L.code) && /name="description"/.test(L.code) && !/setItem\('password'/.test(L.code), L.code.slice(0, 300));
  check('the badge says it passes the safety check', /passes the safety check/.test(L.badge) && /took a secret key out/.test(L.badge), L.badge);
  // 2. a normal game: no false alarms, nothing changed
  await pg.evaluate(() => { const n = document.querySelector('#newChat'); if (n) n.click(); }); await new Promise(r => setTimeout(r, 400));
  if (await pg.evaluate(() => document.querySelector('#codeChip').getAttribute('aria-pressed')) !== 'true') await pg.evaluate(() => document.querySelector('#codeChip').click());
  next = ['Here is your tap game.\n\n```html\n' + GAME + '\n```']; k = asks.length; await ask('make a tap game');
  L = await last();
  check('a normal game: no safety alarms, no extra AI calls', asks.length === k + 1 && /Safety check: no keys in the code/.test(L.steps) && !/Safety:/.test(L.steps.replace('Safety check', '')), [asks.length - k, L.steps]);
  check('…and its code is not changed', L.code.trim() === GAME.trim(), L.code.slice(0, 200));
  // 3. no cloud to fix it: the problem is shown with a Fix it button (offline), and a key is still taken out
  await pg.evaluate(() => { const n = document.querySelector('#newChat'); if (n) n.click(); }); await new Promise(r => setTimeout(r, 400));
  if (await pg.evaluate(() => document.querySelector('#codeChip').getAttribute('aria-pressed')) !== 'true') await pg.evaluate(() => document.querySelector('#codeChip').click());
  const ADMIN = GAME.replace("if(pinColor==='red'){score=0}", '').replace("let pinColor='red',score=0;", "let score=0;const KEY2='gsk_" + 'Z'.repeat(40) + "';if(prompt('pw')==='hunter2'){document.body.dataset.admin=1}");
  next = ['Here is your admin page.\n\n```html\n' + ADMIN + '\n```', 'I could not fix it.']; k = asks.length; await ask('make a tap game with a secret admin mode');
  L = await last();
  check('a hard-coded password is caught', /password is written inside the code|Safety check/.test(L.badge + L.steps) && asks.slice(k + 1).some(x => /SAFETY: a password is written inside the code/.test(x.last)), [L.badge, asks.slice(k + 1).map(x => x.last.slice(0, 120))]);
  check('…and the Groq-style key is gone even though the AI fix failed', !L.code.includes('gsk_ZZZZ') && /PASTE_YOUR_KEY_HERE/.test(L.code), L.code.slice(0, 300));
  check('…the leftover problem is shown as a safety check with a Fix it button', /Safety check: a password is written inside the code/.test(L.badge) && /Fix it/.test(L.badge), L.badge);
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
