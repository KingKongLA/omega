// 3.31.0: OMEGA Bridge 0.5 "take over" for sign-ins (like Claude in Chrome) + the PC status line.
// Part 1 runs the REAL bridge with a REAL headless browser: a sign-in page (title "Sign in" + password box) says LOGIN NEEDED,
// a normal page with a small password box in a corner does not, and omega/status reports version 0.5.0 and the browser add-on.
// Part 2 opens OMEGA (cloud brain mocked): the agent opens the sign-in page, OMEGA shows "Your turn on your PC" (never types the
// password), "I'm done, go on" continues with the next step, "Stop" ends the task; Plug-ins shows "Connected · OMEGA Bridge 0.5.0".
// Run: node takeover.js http://localhost:8766/index.html
const p = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn } = require('child_process');
const PORT = 8796, SITE = 8797, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-takeover-')), BH = path.join(TMP, 'home'), SHARED = path.join(TMP, 'OMEGA');
fs.mkdirSync(BH, { recursive: true }); fs.mkdirSync(SHARED); fs.writeFileSync(path.join(BH, 'folders.txt'), SHARED + '\n');
const site = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); r.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (u.pathname === '/login') return r.end('<title>Sign in - Test Shop</title><h1>Sign in to your account</h1><form><input name="email" placeholder="Email"><input type="password" name="pw" aria-label="Password"><button>Sign in</button></form>');
  if (u.pathname === '/code') return r.end('<title>Check your phone</title><h1>Enter the verification code</h1><input name="otp" autocomplete="one-time-code" aria-label="Code">');
  r.end('<title>Test Shop</title><h1>Welcome to Test Shop</h1><p>Best pizza in town.</p><a href="/login">Sign in</a><form><input type="password" name="pw" aria-label="Quick password"></form>');
}).listen(SITE, '127.0.0.1');
const S_ORIGIN = `127.0.0.1:${SITE}`, HOME = `http://127.0.0.1:${SITE}/`, LOGIN = HOME + 'login';
const env = { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_HEADLESS: '1', OMEGA_BROWSER_CHANNEL: process.env.OMEGA_BROWSER_CHANNEL || 'bundled', OMEGA_BROWSER_ALLOW_LOCAL: S_ORIGIN, OMEGA_ORIGINS: new URL(process.argv[2]).origin };
const bridge = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env, stdio: 'ignore' });
let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300) : '')); if (!ok) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = `http://localhost:${PORT}/mcp`, GH = 'https://kingkongla.github.io';
const rpc = async (method, params, S) => { const r = await fetch(URL0, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: GH, Authorization: 'Bearer ' + S }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); return r.json(); };
const logText = () => { try { return fs.readFileSync(path.join(BH, 'log.txt'), 'utf8'); } catch (_) { return ''; } };
const txt = r => (r && r.result && r.result.content || []).map(c => c.text || '').join('\n');
(async () => {
  for (let i = 0; i < 60 && !/started/.test(logText()); i++) await sleep(100); await sleep(200);
  const S = fs.readFileSync(path.join(BH, 'secret.txt'), 'utf8').trim();
  const call = async (name, args, confirmed) => { const ap = await rpc('omega/approve', confirmed ? { name, arguments: args, confirmed: true } : { name, arguments: args }, S); if (ap.error) return ap; return rpc('tools/call', { name, arguments: args, _meta: { 'omega/approval': ap.result.approval } }, S); };
  // ---------- part 1: the bridge ----------
  let st = (await rpc('omega/status', {}, S)).result || {};
  check('omega/status: version 0.5.0, browser add-on on, 1 allowed folder', st.version === '0.5.0' && st.browser === true && (st.folders || []).length === 1 && !st.paused, st);
  let r = await call('browser_open', { url: HOME });
  check('a normal page with a small password box in a corner: no take-over', /Welcome to Test Shop/.test(txt(r)) && !/LOGIN NEEDED/.test(txt(r)), txt(r).slice(0, 300));
  r = await call('browser_open', { url: LOGIN });
  check('a sign-in page says LOGIN NEEDED (Kevin types it himself)', /\nLOGIN NEEDED: this page asks for a password or a sign-in code/.test(txt(r)) && /Page: Sign in/.test(txt(r)), txt(r).slice(0, 300));
  r = await call('browser_open', { url: HOME + 'code' });
  check('a "verification code" page says LOGIN NEEDED too', /LOGIN NEEDED/.test(txt(r)), txt(r).slice(0, 300));
  r = await call('browser_type', { target: 'Code', text: '123456' }, true);
  check('…and the bridge still never types the code', r.result && r.result.isError && /never types/.test(txt(r)), txt(r));
  // ---------- part 2: OMEGA on the phone ----------
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: os.tmpdir() + '/prof-takeover' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  let plan = []; const answers = [], planners = [];
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const HH = { 'access-control-allow-origin': '*' }; const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/OMEGA's agent planner/.test(sys)) { planners.push(typeof last === 'string' ? last : ''); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse(plan.length ? plan.shift() : '{"done":true}') }); }
      if (/decide which of the user's tools/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"add":[]}') });
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('final answer') }); }
    if (new RegExp('localhost:' + PORT).test(u)) return r.continue();
    if (/^https?:\/\/(?!localhost)/.test(u) && !/cdn|jsdelivr|unpkg/.test(u)) return r.respond({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2] + '#bridge=' + Buffer.from(JSON.stringify({ u: URL0, s: S })).toString('base64url')); await sleep(5000);
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const waitIdle = async (t0 = Date.now()) => { await sleep(300); while (Date.now() - t0 < 90000) { if (!(await busy())) break; await sleep(60); } };
  const waitCard = async () => { for (let i = 0; i < 300; i++) { const c = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L && L.querySelector('.perm:not(.small)'); return c ? { text: c.textContent, p: [...c.querySelectorAll('[data-p]')].map(b => b.dataset.p), t: [...c.querySelectorAll('[data-t]')].map(b => b.dataset.t), take: c.classList.contains('takeover') } : null; }); if (c) return c; await sleep(100); } return null; };
  const tap = (a, attr = 'p') => pg.evaluate((a, attr) => document.querySelector(`.bot:last-child .perm:not(.small) [data-${attr}=${a}]`).click(), a, attr);
  // a. sign-in page → take over → "I'm done, go on" → next step
  plan = [`{"plan":"open the sign-in page, then check the account","tool":"pc__browser_open","args":{"url":"${LOGIN}"}}`, '{"tool":"pc__browser_look","args":{}}', '{"done":true}'];
  let a0 = answers.length;
  await type('agent: sign in to the test shop in my browser on my PC and tell me what my account page says'); let card = await waitCard();
  check('the agent asks to open the page first (Allow once / Always allow / Deny)', card && !card.take && card.p.join() === 'once,always,deny', card);
  await tap('once'); await sleep(300); card = await waitCard();
  check('the sign-in page → "Your turn on your PC" card (not a permission card)', card && card.take && /Your turn on your PC/.test(card.text) && /127\.0\.0\.1/.test(card.text) && /OMEGA never types those/.test(card.text) && card.t.join() === 'go,stop' && !card.p.length, card);
  const steps = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); return L.textContent + ' ' + (L.querySelector('.wt') || { textContent: '' }).textContent; });
  check('…a step line says it is your turn', /Your turn: sign in on your PC/.test(steps) || /Waiting for you to sign in on your PC/.test(steps), steps.slice(0, 300));
  const typedBefore = (logText().match(/DONE: browser_type/g) || []).length;
  const p0 = planners.length;
  await sleep(800); check('…OMEGA waits for you (no next step while the card is up)', planners.length === p0, planners.length - p0);
  await tap('go', 't'); await sleep(300); card = await waitCard();
  check('"I\'m done, go on" → the agent goes on (asks to look at the page again)', card && !card.take && /look at the browser page on your PC/i.test(card.text), card);
  check('…and the planner was told you signed in yourself', /Kevin signed in himself in the PC browser just now/.test(planners[planners.length - 1] || ''), (planners[planners.length - 1] || '').slice(-400));
  await tap('once'); await waitIdle();
  check('the task finishes with an answer, and OMEGA never typed anything', answers.length > a0 && /Kevin signed in himself/.test(answers[answers.length - 1]) && (logText().match(/DONE: browser_type/g) || []).length === typedBefore, (answers[answers.length - 1] || '').slice(0, 300));
  // b. Stop on the take-over card ends the task
  plan = [`{"tool":"pc__browser_open","args":{"url":"${LOGIN}"}}`, '{"tool":"pc__browser_click","args":{"target":"Sign in"}}', '{"done":true}'];
  a0 = answers.length;
  await type('agent: open the test shop sign-in page in my browser on my PC and click sign in'); card = await waitCard();
  await tap('once'); await sleep(300); card = await waitCard();
  check('take-over card again', card && card.take, card);
  const p1 = planners.length; await tap('stop', 't'); await waitIdle();
  check('"Stop" ends the task: no click card, no more planning', planners.length === p1 && !(await pg.evaluate(() => !!document.querySelector('.bot:last-child .perm:not(.small)'))), planners.length - p1);
  check('…the answer knows you did not sign in', /did not sign in/.test(answers[answers.length - 1] || ''), (answers[answers.length - 1] || '').slice(0, 300));
  const agentLog = await pg.evaluate(() => JSON.parse(localStorage.getItem('omega.agentLog') || '[]').map(x => x.what + ' → ' + x.result).join(' | '));
  check('the action log shows both take-overs', /Sign in yourself on your PC \(127\.0\.0\.1\) → you signed in, went on/.test(agentLog) && /Sign in yourself on your PC \(127\.0\.0\.1\) → stopped/.test(agentLog), agentLog);
  // c. PC status line in Plug-ins
  await pg.evaluate(() => document.querySelector('#openPlug').click()); let line = '';
  for (let i = 0; i < 40; i++) { line = await pg.evaluate(() => document.querySelector('#pcStatus').textContent); if (/Connected|Can't/.test(line)) break; await sleep(150); }
  check('Plug-ins shows the PC status line: connected, bridge 0.5.0, browser add-on on, 1 folder', /^Connected · OMEGA Bridge 0\.5\.0 · browser add-on on · 1 allowed folder$/.test(line), line);
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  await rpc('omega/stop', {}, S); await pg.evaluate(() => { document.querySelector('#pcStatus').textContent = ''; }); await sleep(16000);
  await pg.evaluate(() => document.querySelector('#openPlug').click());
  for (let i = 0; i < 40; i++) { line = await pg.evaluate(() => document.querySelector('#pcStatus').textContent); if (/paused|Connected|Can't/.test(line)) break; await sleep(150); }
  check('after Stop everything the line says the PC is paused', /^Your PC is paused/.test(line), line);
  bridge.kill(); await sleep(800); await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); await sleep(15500);
  await pg.evaluate(() => document.querySelector('#openPlug').click());
  for (let i = 0; i < 60; i++) { line = await pg.evaluate(() => document.querySelector('#pcStatus').textContent); if (/Can't reach/.test(line)) break; await sleep(150); }
  check('bridge closed: "Can\'t reach your PC right now"', /Can't reach your PC right now/.test(line), line);
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); site.close(); try { fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) { } process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); bridge.kill(); site.close(); process.exit(1); });
