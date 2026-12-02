// 3.26.0: OMEGA Bridge step 5: a real browser window on the PC (open, look, click, type), ONLY with permission.
// Part 1 runs the REAL bridge with a REAL headless browser (Playwright) on a small test website and tries to break it:
// open/click/type without approval, click/type without "Are you sure?", opening the bridge itself, home-network and file:
// addresses, a page that redirects to the bridge, typing into password boxes, Stop everything (closes the browser).
// Part 2 opens OMEGA (cloud brain mocked): open asks once (Allow once / Always allow / Deny), typing asks "Are you sure?"
// and the card shows what will be typed and on which page; the page text reaches the answer and a picture of the page is shown.
// Run: node browserctl.js http://localhost:8766/index.html
const p = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn } = require('child_process');
const PORT = 8794, SITE = 8793, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-browser-')), BH = path.join(TMP, 'home'), SHARED = path.join(TMP, 'OMEGA');
fs.mkdirSync(BH, { recursive: true }); fs.mkdirSync(SHARED); fs.writeFileSync(path.join(BH, 'folders.txt'), SHARED + '\n');
// a tiny pretend website: a search box, a login form, a link that redirects to the bridge's own pairing page
const site = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); r.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (u.pathname === '/search') return r.end(`<title>Results</title><h1>You searched: ${String(u.searchParams.get('q')).replace(/[<&]/g, '')}</h1><a href="/">Home</a>`);
  if (u.pathname === '/sneaky') { r.writeHead(302, { Location: `http://localhost:${PORT}/pair` }); return r.end(); }
  if (u.pathname === '/news') return r.end('<title>News</title><p>Pizza is great today.</p>');
  r.end(`<title>Test Shop</title><h1>Welcome to Test Shop</h1><p>Best pizza in town.</p>
<form action="/search"><input name="q" placeholder="Search the shop"><button>Go</button></form>
<a href="/news">Latest news</a> <a href="/sneaky">Secret deals</a>
<form><input type="password" name="pw" aria-label="Your password"><input name="cardnumber" autocomplete="cc-number" placeholder="Card number"></form>`);
}).listen(SITE, '127.0.0.1');
const S_ORIGIN = `127.0.0.1:${SITE}`, HOME_URL = `http://127.0.0.1:${SITE}/`;
const bridge = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env: { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_HEADLESS: '1', OMEGA_BROWSER_CHANNEL: process.env.OMEGA_BROWSER_CHANNEL || 'bundled', OMEGA_BROWSER_ALLOW_LOCAL: S_ORIGIN, OMEGA_ORIGINS: new URL(process.argv[2]).origin }, stdio: 'ignore' });
let bridgeB = null, fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300) : '')); if (!ok) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = `http://localhost:${PORT}/mcp`, GH = 'https://kingkongla.github.io';
const rpc = async (method, params, S) => { const r = await fetch(URL0, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: GH, Authorization: 'Bearer ' + S }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); return r.json(); };
const logText = () => { try { return fs.readFileSync(path.join(BH, 'log.txt'), 'utf8'); } catch (_) { return ''; } };
const txt = r => (r && r.result && r.result.content || []).map(c => c.text || '').join('\n');
const img = r => (r && r.result && r.result.content || []).find(c => c.type === 'image');
(async () => {
  for (let i = 0; i < 60 && !/started/.test(logText()); i++) await sleep(100); await sleep(200);
  const S = fs.readFileSync(path.join(BH, 'secret.txt'), 'utf8').trim();
  const call = async (name, args, confirmed) => { const ap = await rpc('omega/approve', confirmed ? { name, arguments: args, confirmed: true } : { name, arguments: args }, S); if (ap.error) return ap; return rpc('tools/call', { name, arguments: args, _meta: { 'omega/approval': ap.result.approval } }, S); };
  // ---------- part 1: the bridge itself ----------
  const list = (await rpc('tools/list', {}, S)).result.tools, risky = list.filter(t => t.annotations && t.annotations.destructiveHint).map(t => t.name);
  check('browser tools are listed when the add-on is there', ['browser_open', 'browser_look', 'browser_click', 'browser_type', 'browser_close'].every(n => list.some(t => t.name === n)), list.map(t => t.name));
  check('clicking and typing are marked risky; opening and looking are not', risky.includes('browser_click') && risky.includes('browser_type') && !risky.includes('browser_open') && !risky.includes('browser_look'), risky);
  let r = await rpc('tools/call', { name: 'browser_open', arguments: { url: HOME_URL } }, S);
  check('opening a page without a phone approval: refused', r.error && r.error.code === -32001, r);
  const t0 = Date.now(); r = await call('browser_open', { url: HOME_URL }); const openMs = Date.now() - t0;
  check('approved open: the real page text comes back', /Welcome to Test Shop/.test(txt(r)) && /Address: http:\/\/127\.0\.0\.1/.test(txt(r)), txt(r).slice(0, 300));
  check('…with numbered things to click or type in', /\[\d+\] text box: Search the shop/.test(txt(r)) && /\[\d+\] link: Latest news/.test(txt(r)), txt(r).slice(0, 600));
  check('…and a picture of the page (jpeg)', img(r) && img(r).mimeType === 'image/jpeg' && img(r).data.length > 1000);
  console.log('TIMING first open (starts the browser):', openMs, 'ms');
  const num = (re) => { const m = new RegExp('\\[(\\d+)\\] ' + re).exec(txt(r)); return m && m[1]; };
  const searchN = num('text box: Search the shop'), newsN = num('link: Latest news'), pwN = num('password box'), sneakyN = num('link: Secret deals');
  // typing / clicking need BOTH yeses
  let x = await rpc('omega/approve', { name: 'browser_type', arguments: { target: searchN, text: 'pizza', enter: true } }, S);
  check('typing without "Are you sure?": the PC refuses to approve it', x.error && x.error.code === -32003, x);
  x = await rpc('omega/approve', { name: 'browser_click', arguments: { target: newsN } }, S);
  check('clicking without "Are you sure?": the PC refuses to approve it', x.error && x.error.code === -32003, x);
  const ap = await rpc('omega/approve', { name: 'browser_click', arguments: { target: newsN }, confirmed: true }, S);
  x = await rpc('tools/call', { name: 'browser_click', arguments: { target: sneakyN }, _meta: { 'omega/approval': ap.result.approval } }, S);
  check('an approval for one click cannot be used to click something else', x.error && x.error.code === -32001, x);
  // the password box / card box
  x = await call('browser_type', { target: pwN, text: 'hunter2' }, true);
  check('never types into a password box', x.result && x.result.isError && /never types passwords/.test(txt(x)), txt(x));
  x = await call('browser_type', { target: 'Card number', text: '4111111111111111' }, true);
  check('never types card numbers', x.result && x.result.isError && /never types/.test(txt(x)), txt(x));
  // real typing + Enter
  r = await call('browser_type', { target: searchN, text: 'pizza', enter: true }, true);
  check('typing "pizza" + Enter really searches the site', /You searched: pizza/.test(txt(r)) && /Typed "pizza" and pressed Enter/.test(txt(r)), txt(r).slice(0, 300));
  r = await call('browser_click', { target: 'Home' }, true);
  check('clicking by its words ("Home") works', /Welcome to Test Shop/.test(txt(r)), txt(r).slice(0, 200));
  r = await call('browser_click', { target: num('link: Latest news') }, true);
  check('clicking by number works', /Pizza is great today/.test(txt(r)), txt(r).slice(0, 200));
  r = await call('browser_look', {});
  check('look shows the page that is open now', /Page: News/.test(txt(r)) && img(r), txt(r).slice(0, 200));
  // addresses it must never open
  for (const [u, why] of [['file:///etc/passwd', 'file:'], [`http://localhost:${PORT}/pair`, 'the bridge itself'], [`http://127.0.0.1:${PORT}/pair`, 'the bridge by IP'], ['http://192.168.1.1/', 'the home router'], ['http://10.0.0.5/', 'a home-network PC'], ['http://[::1]:8765/', 'IPv6 localhost'], ['http://2130706433/', 'a number address']]) {
    x = await call('browser_open', { url: u });
    check(`never opens ${why}`, x.result && x.result.isError && /Can't open that/.test(txt(x)), txt(x));
  }
  await call('browser_open', { url: HOME_URL }); r = await call('browser_look', {});
  x = await call('browser_click', { target: 'Secret deals' }, true);
  check('a link that redirects to the bridge is blocked (the secret never shows)', !txt(x).includes(S) && !/OMEGA Bridge is on/.test(txt(x)) && /inside your PC or home network/.test(txt(x)), txt(x).slice(0, 300));
  const pr = await fetch(`http://localhost:${PORT}/pair`, { headers: { 'Sec-Fetch-Site': 'cross-site' } });
  check('the pairing page refuses to open from another web page (only typed or from the bridge window)', pr.status === 404, pr.status);
  const pr2 = await fetch(`http://localhost:${PORT}/pair`);
  check('…but still opens on the PC itself', pr2.status === 200, pr2.status);
  // Stop everything closes the browser and refuses after
  await rpc('omega/stop', {}, S); await sleep(300);
  x = await rpc('omega/approve', { name: 'browser_open', arguments: { url: HOME_URL } }, S);
  check('Stop everything: the bridge refuses the browser too', x.error && x.error.code === -32002, x);
  check('the log shows every browser step', /DONE: browser_open/.test(logText()) && /DONE: browser_type/.test(logText()) && /REFUSED \(no "Are you sure\?" yes\): browser_type/.test(logText()));
  bridge.kill(); for (let i = 0; i < 50 && bridge.exitCode === null && !bridge.signalCode; i++) await sleep(100); // 0.4: the bridge closes its browser, then quits (about 0.5 s)
  // ---------- part 2: OMEGA on the phone (fresh bridge, same secret) ----------
  bridgeB = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env: { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_HEADLESS: '1', OMEGA_BROWSER_CHANNEL: process.env.OMEGA_BROWSER_CHANNEL || 'bundled', OMEGA_BROWSER_ALLOW_LOCAL: S_ORIGIN, OMEGA_ORIGINS: new URL(process.argv[2]).origin }, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await rpc('ping', {}, S); break; } catch (_) { await sleep(100); } }
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: os.tmpdir() + '/prof-browserctl' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  let plan = []; const answers = [], planners = [];
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const HH = { 'access-control-allow-origin': '*' }; const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/OMEGA's agent planner/.test(sys)) { planners.push(sys); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse(plan.length ? plan.shift() : '{"done":true}') }); }
      if (/decide which of the user's tools/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"add":[]}') });
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('final answer') }); }
    if (new RegExp('localhost:' + PORT).test(u)) return r.continue();
    if (/^https?:\/\/(?!localhost)/.test(u) && !/cdn|jsdelivr|unpkg/.test(u)) return r.respond({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2] + '#bridge=' + Buffer.from(JSON.stringify({ u: URL0, s: S })).toString('base64url')); await sleep(5000);
  const tools = await pg.evaluate(() => ((JSON.parse(localStorage.getItem('omega.settings') || '{}').plugins.conn || []).find(c => c.bridge) || { tools: [] }).tools.map(t => t.name + (t.risky ? '!' : '')));
  check('My PC is paired with the browser tools (click/type risky)', tools.includes('browser_open') && tools.includes('browser_click!') && tools.includes('browser_type!'), tools);
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const waitIdle = async (t0 = Date.now()) => { await sleep(300); while (Date.now() - t0 < 90000) { if (!(await busy())) break; await sleep(60); } };
  const waitCard = async () => { for (let i = 0; i < 300; i++) { const c = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L && L.querySelector('.perm:not(.small)'); return c ? { text: c.textContent, btns: [...c.querySelectorAll('[data-p]')].map(b => b.dataset.p), risky: c.classList.contains('risky') } : null; }); if (c) return c; await sleep(100); } return null; };
  const tap = a => pg.evaluate(a => document.querySelector('.bot:last-child .perm:not(.small) [data-p=' + a + ']').click(), a);
  // a. "open ... in my browser on my PC" starts the agent; open asks once (with Always allow), then typing asks twice
  plan = [`{"plan":"open the shop and search","tool":"pc__browser_open","args":{"url":"${HOME_URL}"}}`, '{"tool":"pc__browser_type","args":{"target":"1","text":"pizza","enter":true}}', '{"done":true}'];
  const a0 = answers.length, T0 = Date.now();
  await type('open the test shop in my browser on my PC and search pizza'); let card = await waitCard();
  check('"in my browser on my PC" starts the agent and asks to open the page', card && !card.risky && /open a page in the browser on your PC/i.test(card.text) && card.text.includes(HOME_URL) && card.btns.join() === 'once,always,deny', card);
  check('the planner is told how to use the PC browser (numbers, one step at a time)', /PC browser: when the user wants something done/.test(planners[0] || ''));
  await tap('once'); card = await waitCard();
  check('typing asks first, marked risky, shows the text, the box and the page', card && card.risky && /type on the page in the browser on your PC/i.test(card.text) && /pizza/.test(card.text) && /box number 1/.test(card.text) && /Then press Enter/.test(card.text) && card.text.includes('127.0.0.1:' + SITE), card);
  check('no "Always allow" for typing', card && card.btns.join() === 'once,deny', card && card.btns);
  await tap('once'); await sleep(300); card = await waitCard();
  check('Allow once → "Are you sure?"', card && /Are you sure/.test(card.text) && card.btns.join() === 'sure,no', card);
  await tap('sure'); await waitIdle();
  console.log('TIMING open + type + answer (2 taps of waiting included):', Date.now() - T0, 'ms');
  check('the real search result reaches the answer', /You searched: pizza/.test(answers[a0] || ''), (answers[a0] || '').slice(0, 400));
  const pics = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); return [...L.querySelectorAll('.pcshots img')].map(i => i.src.slice(0, 23)); });
  check('only the newest picture of the browser is shown (no pile of pictures)', pics.length === 1 && pics[0] === 'data:image/jpeg;base64,', pics);
  // b. Cancel on "Are you sure?": nothing is clicked
  const clicks = (logText().match(/DONE: browser_click/g) || []).length;
  plan = ['{"tool":"pc__browser_click","args":{"target":"Home"}}', '{"done":true}'];
  await type('click Home in my browser on my PC'); card = await waitCard();
  check('clicking asks first and shows what will be clicked', card && card.risky && /"Home"/.test(card.text) && /click on the page/i.test(card.text), card);
  await tap('once'); await sleep(300); await waitCard(); await tap('no'); await waitIdle();
  check('Cancel: nothing was clicked on the PC', (logText().match(/DONE: browser_click/g) || []).length === clicks);
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); bridgeB.kill(); site.close(); try { fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) { } process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); bridge.kill(); if (bridgeB) bridgeB.kill(); site.close(); process.exit(1); });
