// 3.29.0: OMEGA Bridge 0.4: scroll a long page and pick from dropdowns in the real browser on the PC, ONLY with permission.
// Part 1 runs the REAL bridge with a REAL headless browser on a tiny test website: scroll down/up/to words (reads what is on
// screen now, says how much of the page was seen), dropdowns show their choices, picking needs Allow once AND "Are you sure?",
// a wrong choice / a box that is not a dropdown / a card-expiry dropdown are refused. Part 2: OMEGA's cards for scroll and pick.
// Run: node scrollsel.js http://localhost:8766/index.html
const p = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn } = require('child_process');
const PORT = 8802, SITE = 8801, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-scroll-')), BH = path.join(TMP, 'home'), SHARED = path.join(TMP, 'OMEGA');
fs.mkdirSync(BH, { recursive: true }); fs.mkdirSync(SHARED); fs.writeFileSync(path.join(BH, 'folders.txt'), SHARED + '\n');
const filler = n => Array.from({ length: n }, (_, i) => `<p>Menu item number ${i + 1}: tasty food line.</p>`).join('');
const site = http.createServer((q, r) => { r.setHeader('Content-Type', 'text/html; charset=utf-8');
  r.end(`<title>Pizza Place</title><h1>Pizza Place Menu</h1>
<label>Size <select name="size" aria-label="Pizza size" onchange="document.getElementById('out').textContent='You picked: '+this.value"><option value="s">Small</option><option value="m" selected>Medium</option><option value="l">Large</option><option value="xl">Extra large</option></select></label>
<p id="out">You picked: nothing yet</p><input name="note" placeholder="Note for the cook">
<select name="exp" autocomplete="cc-exp-month" aria-label="Card expiry month"><option>01</option><option>02</option></select>
${filler(120)}<h2 id="desserts">Desserts section</h2><p>Tiramisu and gelato.</p>${filler(60)}<p>THE END of the menu.</p><a href="#top">Back to top</a>`); }).listen(SITE, '127.0.0.1');
const S_ORIGIN = `127.0.0.1:${SITE}`, HOME_URL = `http://127.0.0.1:${SITE}/`;
const env = { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_HEADLESS: '1', OMEGA_BROWSER_CHANNEL: process.env.OMEGA_BROWSER_CHANNEL || 'bundled', OMEGA_BROWSER_ALLOW_LOCAL: S_ORIGIN, OMEGA_ORIGINS: new URL(process.argv[2]).origin };
let bridgeB = null; const bridge = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env, stdio: 'ignore' });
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
  const init = await rpc('initialize', {}, S);
  const want = require('../bridge/package.json').version; // 0.4.0 added scroll + dropdowns; later bridges keep them
  check(`bridge says it is version ${want} (scroll + dropdowns since 0.4.0)`, init.result && init.result.serverInfo.version === want && want.split('.').map(Number)[1] >= 4, init.result && init.result.serverInfo);
  const list = (await rpc('tools/list', {}, S)).result.tools, risky = list.filter(t => t.annotations && t.annotations.destructiveHint).map(t => t.name);
  check('scroll and pick tools are listed', list.some(t => t.name === 'browser_scroll') && list.some(t => t.name === 'browser_select'), list.map(t => t.name));
  check('picking is marked risky, scrolling is not', risky.includes('browser_select') && !risky.includes('browser_scroll'), risky);
  let r = await rpc('tools/call', { name: 'browser_scroll', arguments: {} }, S);
  check('scrolling without a phone approval: refused', r.error && r.error.code === -32001, r);
  r = await call('browser_scroll', {});
  check('scrolling with no page open: a plain message', r.result && r.result.isError && /No page is open/.test(txt(r)), txt(r));
  r = await call('browser_open', { url: HOME_URL });
  check('dropdowns show their choices (the picked one has a *)', /\[\d+\] dropdown: Pizza size \(choices: Small \| \*Medium \| Large \| Extra large\)/.test(txt(r)), txt(r).slice(0, 700));
  check('the top of the page does not say it was scrolled', !/Scrolled down/.test(txt(r)) && /Pizza Place Menu/.test(txt(r)));
  const num = re => { const m = new RegExp('\\[(\\d+)\\] ' + re).exec(txt(r)); return m && m[1]; };
  const sizeN = num('dropdown: Pizza size'), noteN = num('text box: Note'), expN = num('dropdown: Card expiry');
  // picking: needs both yeses
  let x = await rpc('omega/approve', { name: 'browser_select', arguments: { target: sizeN, choice: 'Large' } }, S);
  check('picking without "Are you sure?": the PC refuses to approve it', x.error && x.error.code === -32003, x);
  x = await call('browser_select', { target: sizeN, choice: 'Large' }, true);
  check('picking "Large" really changes the dropdown on the page', /Picked "Large"/.test(txt(x)) && /You picked: l/.test(txt(x)) && /\*Large/.test(txt(x)), txt(x).slice(0, 500));
  x = await call('browser_select', { target: 'Pizza size', choice: 'extra' }, true);
  check('picking by the dropdown label and part of the choice ("extra") works', /Picked "Extra large"/.test(txt(x)) && /You picked: xl/.test(txt(x)), txt(x).slice(0, 300));
  x = await call('browser_select', { target: sizeN, choice: 'Family size' }, true);
  check('a choice that is not there: refused with a plain message', x.result && x.result.isError && /no choice like "Family size"/.test(txt(x)), txt(x));
  x = await call('browser_select', { target: noteN, choice: 'x' }, true);
  check('a box that is not a dropdown: refused', x.result && x.result.isError && /not a dropdown/.test(txt(x)), txt(x));
  x = await call('browser_select', { target: expN, choice: '02' }, true);
  check('a card expiry dropdown: never filled in', x.result && x.result.isError && /never fills in card/.test(txt(x)), txt(x));
  // scrolling
  r = await call('browser_scroll', { direction: 'up' });
  check('scroll up at the top: says it is already at the top (changes nothing)', /already at the top/.test(txt(r)), txt(r).slice(0, 200));
  r = await call('browser_scroll', {});
  check('scroll down: reads what is on screen now and says how much was seen', /Scrolled down\./.test(txt(r)) && /Scrolled down: about \d+% of the page seen/.test(txt(r)) && !/Pizza Place Menu/.test(txt(r).split('What the page says:')[1] || ''), txt(r).slice(0, 400));
  r = await call('browser_scroll', { to: 'Desserts section' });
  check('scroll to words: the text starts at that part', /Scrolled to "Desserts section"/.test(txt(r)) && /What the page says:\n[\s\S]{0,200}Desserts section/.test(txt(r)), txt(r).slice(0, 500));
  r = await call('browser_scroll', { direction: 'bottom' });
  check('scroll to the bottom: sees the end, 100%', /THE END of the menu/.test(txt(r)) && /about 100% of the page seen/.test(txt(r)), txt(r).slice(0, 300));
  r = await call('browser_scroll', {});
  check('scroll down at the bottom: says so', /already at the bottom/.test(txt(r)), txt(r).slice(0, 200));
  r = await call('browser_scroll', { to: 'Pineapple dessert' });
  check('scroll to words that are not there: plain message', r.result && r.result.isError && /Could not find "Pineapple dessert"/.test(txt(r)), txt(r));
  check('the log shows the pick and the refused pick', /DONE: browser_select/.test(logText()) && /REFUSED \(no "Are you sure\?" yes\): browser_select/.test(logText()));
  bridge.kill(); for (let i = 0; i < 30 && bridge.exitCode === null && !bridge.signalCode; i++) await sleep(100);
  check('Ctrl+C / closing the bridge really quits it (also after the browser was opened)', bridge.exitCode !== null || !!bridge.signalCode, [bridge.exitCode, bridge.signalCode]);
  check('…and the log says it stopped', /Bridge stopped \(SIGTERM\)/.test(logText()), logText().slice(-200));
  if (bridge.exitCode === null) bridge.kill('SIGKILL'); await sleep(300);
  // ---------- part 2: OMEGA on the phone ----------
  bridgeB = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await rpc('ping', {}, S); break; } catch (_) { await sleep(100); } }
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: os.tmpdir() + '/prof-scrollsel' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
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
  check('My PC is paired with scroll and pick (pick risky)', tools.includes('browser_scroll') && tools.includes('browser_select!'), tools);
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const waitIdle = async (t0 = Date.now()) => { await sleep(300); while (Date.now() - t0 < 90000) { if (!(await busy())) break; await sleep(60); } };
  const waitCard = async () => { for (let i = 0; i < 300; i++) { const c = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L && L.querySelector('.perm:not(.small)'); return c ? { text: c.textContent, btns: [...c.querySelectorAll('[data-p]')].map(b => b.dataset.p), risky: c.classList.contains('risky') } : null; }); if (c) return c; await sleep(100); } return null; };
  const tap = a => pg.evaluate(a => document.querySelector('.bot:last-child .perm:not(.small) [data-p=' + a + ']').click(), a);
  plan = [`{"plan":"open the menu, scroll to desserts, pick large","tool":"pc__browser_open","args":{"url":"${HOME_URL}"}}`, '{"tool":"pc__browser_scroll","args":{"to":"Desserts section"}}', '{"tool":"pc__browser_select","args":{"target":"Pizza size","choice":"Large"}}', '{"done":true}'];
  const a0 = answers.length;
  await type('open the pizza menu in my browser on my PC, scroll to desserts and pick a large size'); let card = await waitCard();
  check('the planner is told how to scroll and pick', /pc__browser_scroll/.test(planners[0] || '') && /pc__browser_select/.test(planners[0] || ''));
  await tap('once'); card = await waitCard();
  check('scrolling asks first (not risky, Always allow offered) and shows where', card && !card.risky && /scroll the page in the browser on your PC/i.test(card.text) && /Scroll to: "Desserts section"/.test(card.text) && card.btns.join() === 'once,always,deny', card);
  await tap('once'); card = await waitCard();
  check('picking asks first, marked risky, shows the choice, the dropdown and the page', card && card.risky && /pick a choice on the page in the browser on your PC/i.test(card.text) && /Pick: "Large"/.test(card.text) && /In: Pizza size/.test(card.text) && card.text.includes('127.0.0.1:' + SITE) && card.btns.join() === 'once,deny', card);
  await tap('once'); await sleep(300); card = await waitCard();
  check('Allow once → "Are you sure?"', card && /Are you sure/.test(card.text) && card.btns.join() === 'sure,no', card);
  await tap('sure'); await waitIdle();
  if (process.env.DUMP) console.log(answers[a0]);
  check('the real result reaches the answer (Large picked)', /You picked: l/.test(answers[a0] || '') && /Picked "Large"/.test(answers[a0] || ''), (answers[a0] || '').replace(/Menu item number[^\n]*\n?/g, '').slice(-2500));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); bridgeB.kill(); site.close(); await sleep(1500); if (bridgeB.exitCode === null) bridgeB.kill('SIGKILL'); try { fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (_) { } process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); bridge.kill(); if (bridgeB) bridgeB.kill(); site.close(); process.exit(1); });
