// 3.22.0: OMEGA Bridge (bridge/omega-bridge.js) + OMEGA's "My PC" connector.
// Part 1 runs the REAL bridge on this computer (temp folder, no tunnel) and attacks it: no secret, wrong secret,
// other websites, calls without a one-time approval, reused approvals, approvals for different details, paths outside
// the allowed folders (../ and a symlink), Stop everything, the pairing page through the tunnel.
// Part 2 opens OMEGA with the pairing link (like scanning the QR code), then the agent lists files / reads a file /
// takes a screenshot only after Allow, Deny runs nothing, Stop everything stops the PC. The cloud brain is mocked.
// Run: node bridge.js http://localhost:8766/index.html
const p = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const PORT = 8798, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-bridge-test-')), BH = path.join(TMP, 'home'), SHARED = path.join(TMP, 'OMEGA'), OUTSIDE = path.join(TMP, 'secret-stuff');
fs.mkdirSync(BH, { recursive: true }); fs.mkdirSync(SHARED); fs.mkdirSync(OUTSIDE);
fs.writeFileSync(path.join(SHARED, 'hello.txt'), 'Hello from the PC! Pizza night is Friday.');
fs.writeFileSync(path.join(SHARED, 'budget.csv'), 'item,cost\nrent,1500\n');
fs.writeFileSync(path.join(OUTSIDE, 'passwords.txt'), 'TOP SECRET');
try { fs.symlinkSync(OUTSIDE, path.join(SHARED, 'sneaky')); } catch (_) { }
fs.writeFileSync(path.join(BH, 'folders.txt'), '# test\n' + SHARED + '\n');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
fs.writeFileSync(path.join(TMP, 'shot.png'), PNG);
const bridge = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env: { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_NO_BROWSER: '1' /* the browser tools are tested in browserctl.js */, OMEGA_ORIGINS: new URL(process.argv[2]).origin, OMEGA_FAKE_SCREENSHOT: path.join(TMP, 'shot.png') }, stdio: 'ignore' });
let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300) : '')); if (!ok) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = `http://localhost:${PORT}/mcp`, GH = 'https://kingkongla.github.io';
const rpc = async (method, params, { secret, origin = GH, id = 1 } = {}) => { const h = { 'Content-Type': 'application/json', Origin: origin }; if (secret) h.Authorization = 'Bearer ' + secret; const r = await fetch(URL0, { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) }); let j = null; try { j = await r.json(); } catch (_) { } return { status: r.status, j }; };
const logText = () => { try { return fs.readFileSync(path.join(BH, 'log.txt'), 'utf8'); } catch (_) { return ''; } };
(async () => {
  for (let i = 0; i < 40 && !fs.existsSync(path.join(BH, 'secret.txt')); i++) await sleep(100); await sleep(400);
  const S = fs.readFileSync(path.join(BH, 'secret.txt'), 'utf8').trim();
  // ---------- part 1: the bridge itself ----------
  check('a long random secret is made on the PC (not in the repo)', S.length >= 40 && !fs.readFileSync(path.join(__dirname, '..', 'bridge', 'omega-bridge.js'), 'utf8').includes(S));
  check('no secret: refused (401)', (await rpc('tools/list', {})).status === 401);
  check('wrong secret: refused (401)', (await rpc('tools/list', {}, { secret: S.slice(0, -2) + 'xx' })).status === 401);
  check('another website: refused (403)', (await rpc('tools/list', {}, { secret: S, origin: 'https://evil.example' })).status === 403);
  const pre = await fetch(URL0, { method: 'OPTIONS', headers: { Origin: GH, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,authorization,mcp-session-id,mcp-protocol-version' } });
  check('OMEGA\'s website is allowed (CORS) with the headers OMEGA sends', pre.status === 204 && pre.headers.get('access-control-allow-origin') === GH && /authorization/.test(pre.headers.get('access-control-allow-headers')) && /mcp-protocol-version/.test(pre.headers.get('access-control-allow-headers')));
  const pre2 = await fetch(URL0, { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' } });
  check('other websites get no CORS permission', !pre2.headers.get('access-control-allow-origin'));
  const init = await rpc('initialize', { protocolVersion: '2025-06-18' }, { secret: S });
  check('MCP initialize works (name omega-bridge)', init.j && init.j.result && init.j.result.serverInfo.name === 'omega-bridge', init.j);
  const tl = await rpc('tools/list', {}, { secret: S }); const names = ((tl.j.result || {}).tools || []).map(t => t.name);
  const RO = ['list_allowed_folders', 'list_files', 'read_file', 'search_files', 'screenshot'];
  check('look tools are marked read-only; only write_file and run_command can change things (3.24.0)', names.join() === RO.concat('write_file', 'run_command').join() && tl.j.result.tools.every(t => RO.includes(t.name) ? t.annotations.readOnlyHint : t.annotations.destructiveHint && !t.annotations.readOnlyHint), names);
  let r = await rpc('tools/call', { name: 'list_files', arguments: {} }, { secret: S });
  check('a tool call WITHOUT approval is refused', r.j.error && /Not approved/.test(r.j.error.message), r.j);
  r = await rpc('tools/call', { name: 'list_files', arguments: {}, _meta: { 'omega/approval': 'made-up-approval' } }, { secret: S });
  check('a made-up approval is refused', r.j.error && /Not approved/.test(r.j.error.message), r.j);
  let ap = (await rpc('omega/approve', { name: 'list_files', arguments: {} }, { secret: S })).j.result.approval;
  r = await rpc('tools/call', { name: 'list_files', arguments: {}, _meta: { 'omega/approval': ap } }, { secret: S });
  check('with a one-time approval: lists the allowed folder', r.j.result && /hello\.txt/.test(r.j.result.content[0].text) && /budget\.csv/.test(r.j.result.content[0].text), r.j);
  r = await rpc('tools/call', { name: 'list_files', arguments: {}, _meta: { 'omega/approval': ap } }, { secret: S });
  check('the same approval can NOT be used twice', r.j.error && /Not approved/.test(r.j.error.message), r.j);
  ap = (await rpc('omega/approve', { name: 'read_file', arguments: { path: 'hello.txt' } }, { secret: S })).j.result.approval;
  r = await rpc('tools/call', { name: 'read_file', arguments: { path: path.join(OUTSIDE, 'passwords.txt') }, _meta: { 'omega/approval': ap } }, { secret: S });
  check('an approval for one file can NOT read a different file', r.j.error && /Not approved/.test(r.j.error.message) && !/TOP SECRET/.test(JSON.stringify(r.j)), r.j);
  const call = async (name, args) => { const a = (await rpc('omega/approve', { name, arguments: args }, { secret: S })).j.result.approval; return (await rpc('tools/call', { name, arguments: args, _meta: { 'omega/approval': a } }, { secret: S })).j; };
  r = await call('read_file', { path: 'hello.txt' });
  check('read_file reads a file in the allowed folder', r.result && /Pizza night is Friday/.test(r.result.content[0].text), r);
  for (const bad of [path.join(OUTSIDE, 'passwords.txt'), path.join(SHARED, '..', 'secret-stuff', 'passwords.txt'), '../secret-stuff/passwords.txt', path.join(SHARED, 'sneaky', 'passwords.txt'), '/etc/passwd']) {
    r = await call('read_file', { path: bad });
    check('outside the allowed folders is refused: ' + bad.replace(TMP, '<tmp>'), r.result && r.result.isError && !/TOP SECRET|root:/.test(JSON.stringify(r)), r);
  }
  r = await call('list_files', { path: path.join(SHARED, 'sneaky') });
  check('a shortcut (symlink) to another folder can not be listed', r.result && r.result.isError, r);
  r = await call('search_files', { name: 'budget' });
  check('search_files finds a file by name', r.result && /budget\.csv/.test(r.result.content[0].text) && !/passwords/.test(r.result.content[0].text), r);
  r = await call('screenshot', {});
  check('screenshot returns a picture', r.result && r.result.content.some(c => c.type === 'image' && c.mimeType === 'image/png' && c.data.length > 20), r);
  check('no delete tool exists (made-up tools get no approval)', !(await rpc('omega/approve', { name: 'delete_file', arguments: {} }, { secret: S })).j.result);
  const pairLocal = await fetch(`http://localhost:${PORT}/pair`);
  check('pairing page opens on the PC itself', pairLocal.status === 200 && /OMEGA Bridge is on/.test(await pairLocal.text()));
  const pairTunnel = await fetch(`http://localhost:${PORT}/pair`, { headers: { 'cf-connecting-ip': '1.2.3.4' } });
  check('pairing page (with the secret) is NOT shown through the tunnel', pairTunnel.status === 404);
  const L1 = logText();
  check('the PC log lists refused, approved and done actions', /REFUSED: wrong or missing secret/.test(L1) && /REFUSED \(not approved/.test(L1) && /APPROVED by you/.test(L1) && /DONE: read_file/.test(L1) && /FAILED: read_file/.test(L1), L1.slice(-500));
  // the free phone link: a pretend "cloudflared" prints its trycloudflare address; the bridge picks it up for the QR code
  const FAKEBIN = path.join(TMP, 'bin'); fs.mkdirSync(FAKEBIN); fs.writeFileSync(path.join(FAKEBIN, 'cloudflared'), '#!/bin/sh\necho "INF |  https://brave-test-words.trycloudflare.com  |" 1>&2\nsleep 30\n', { mode: 0o755 });
  const b2 = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env: { ...process.env, PATH: FAKEBIN + path.delimiter + process.env.PATH, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: '8797', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1' }, stdio: 'ignore' });
  await sleep(1500); let pairHtml = ''; try { pairHtml = await (await fetch('http://localhost:8797/pair')).text(); } catch (_) { } b2.kill();
  const enc = (pairHtml.match(/#bridge=([\w-]+)/) || [])[1] || ''; let dec = {}; try { dec = JSON.parse(Buffer.from(enc, 'base64url').toString()); } catch (_) { }
  check('with the tunnel running, the QR link points at the trycloudflare address + secret', /Your phone can reach this PC now/.test(pairHtml) && dec.u === 'https://brave-test-words.trycloudflare.com/mcp' && dec.s === S, dec.u);
  // ---------- part 2: OMEGA on the phone ----------
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: os.tmpdir() + '/prof-bridge' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let dialogs = []; pg.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  let plan = []; const answers = [], picks = [];
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const HH = { 'access-control-allow-origin': '*' }; const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/OMEGA's agent planner/.test(sys)) { const nx = plan.length ? plan.shift() : '{"done":true}'; return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse(nx) }); }
      if (/decide which of the user's tools/.test(sys)) { picks.push(sys); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"calls":[]}') }); }
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"add":[]}') });
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('final answer') }); }
    if (/localhost:8798/.test(u)) return r.continue();
    if (/^https?:\/\/(?!localhost)/.test(u) && !/cdn|jsdelivr|unpkg/.test(u)) return r.respond({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' });
    r.continue(); });
  const code = Buffer.from(JSON.stringify({ u: URL0, s: S })).toString('base64url');
  await pg.goto(process.argv[2] + '#bridge=' + code); await sleep(5000);
  check('pairing link asks "Connect OMEGA Bridge on your PC?"', dialogs.some(d => /Connect OMEGA Bridge on your PC/.test(d)), dialogs);
  const conn = await pg.evaluate(() => (JSON.parse(localStorage.getItem('omega.settings') || '{}').plugins.conn || []).filter(c => c.bridge).map(c => ({ name: c.name, tools: (c.tools || []).length })));
  check('after OK: "My PC" connector is added with its 7 tools', conn.length === 1 && conn[0].name === 'My PC' && conn[0].tools === 7, conn);
  check('the secret is removed from the address bar', !(await pg.evaluate(() => location.href)).includes('#bridge='));
  check('Plug-ins shows My PC and the PC controls', await pg.evaluate(() => [...document.querySelectorAll('#plugMine .plugrow b')].some(b => b.textContent === 'My PC') && !document.querySelector('#pcBox').hidden && !!document.querySelector('#pcStop')));
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const waitIdle = async (t0 = Date.now()) => { await sleep(300); while (Date.now() - t0 < 60000) { if (!(await busy())) break; await sleep(60); } return Date.now() - t0; };
  const waitCard = async () => { for (let i = 0; i < 200; i++) { const c = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L && L.querySelector('.perm:not(.small)'); return c ? { text: c.textContent, btns: [...c.querySelectorAll('[data-p]')].map(b => b.dataset.p) } : null; }); if (c) return c; await sleep(100); } return null; };
  const tap = a => pg.evaluate(a => document.querySelector('.bot:last-child .perm:not(.small) [data-p=' + a + ']').click(), a);
  const steps = () => pg.evaluate(() => [...document.querySelectorAll('.bot')].pop().querySelector('.think').textContent);
  const done = () => (logText().match(/DONE: /g) || []).length;
  // a. list files: asks first, nothing happens before the tap
  let d0 = done(); plan = ['{"plan":"look in the folder","say":"listing","tool":"pc__list_files","args":{}}', '{"done":true}'];
  let a0 = answers.length; await type('what files are in my OMEGA folder on my PC?');
  let card = await waitCard();
  check('a PC question starts the agent and shows a permission card', card && /list the files in a folder on your PC/.test(card.text), card && card.text);
  check('card has Allow once / Always allow / Deny', card && card.btns.join() === 'once,always,deny', card && card.btns);
  await sleep(500); check('nothing runs on the PC before you tap', done() === d0);
  await tap('once'); await waitIdle();
  check('after Allow once the PC lists the folder', done() === d0 + 1 && /DONE: list_files/.test(logText()));
  check('the answer gets the real file list', /YOUR PC \(OMEGA Bridge\)/.test(answers[a0] || '') && /hello\.txt/.test(answers[a0] || ''), answers[a0]);
  check('steps show it like Claude', /List the files in a folder/.test(await steps()), await steps());
  // b. Deny: nothing runs
  d0 = done(); plan = ['{"tool":"pc__read_file","args":{"path":"hello.txt"}}', '{"done":true}']; await type('read hello.txt from my OMEGA folder on my PC'); card = await waitCard();
  check('reading a file asks first and shows which file', card && /read a file on your PC/.test(card.text) && /hello\.txt/.test(card.text), card && card.text);
  await tap('deny'); await waitIdle(); check('Deny: the PC never reads the file', done() === d0 && !/Pizza/.test(answers.slice(-1)[0] || ''));
  // c. Allow: reads the file
  d0 = done(); a0 = answers.length; plan = ['{"tool":"pc__read_file","args":{"path":"hello.txt"}}', '{"done":true}']; await type('ok read hello.txt from my OMEGA folder on my PC'); await waitCard(); await tap('once'); await waitIdle();
  check('Allow: the file text reaches the answer', done() === d0 + 1 && /Pizza night is Friday/.test(answers[a0] || ''), answers[a0]);
  // d. screenshot: shown under the answer, never saved, honest when nobody can look at it
  a0 = answers.length; plan = ['{"tool":"pc__screenshot","args":{}}', '{"done":true}']; await type('take a screenshot of my PC'); card = await waitCard();
  check('screenshot asks first', card && /take a screenshot of your PC screen/i.test(card.text), card && card.text); await tap('once'); await waitIdle();
  check('the screenshot shows under the answer', await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const i = L.querySelector('.pcshots img'); return !!i && i.src.startsWith('data:image/png'); }));
  check('without a key that sees, OMEGA is honest that nobody looked at it', /Nobody looked at the pixels/.test(answers[a0] || ''), answers[a0]);
  check('screenshots are not saved in your chats', await pg.evaluate(() => !(localStorage.getItem('omega.chats') || '').includes('data:image/png')));
  // e. a normal question never touches the PC (only the agent with cards can)
  d0 = done(); const ref0 = (logText().match(/REFUSED \(not approved/g) || []).length; await type('list files and folders please'); await waitIdle();
  check('normal chat never calls the PC', done() === d0 && (logText().match(/REFUSED \(not approved/g) || []).length === ref0 && !picks.some(s => /My PC/.test(s)));
  // f. Always allow -> no card next time for that kind of action
  plan = ['{"tool":"pc__search_files","args":{"name":"budget"}}', '{"done":true}']; await type('find my budget file on my PC'); await waitCard(); await tap('always'); await waitIdle();
  d0 = done(); a0 = answers.length; plan = ['{"tool":"pc__search_files","args":{"name":"hello"}}', '{"done":true}']; await type('find hello on my PC');
  await waitIdle(); check('Always allow: next search runs without a card (still with a fresh approval)', done() === d0 + 1 && /hello\.txt/.test(answers[a0] || ''));
  // g. Stop everything
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await sleep(300);
  await pg.evaluate(() => document.querySelector('#pcStop').click()); await sleep(1200);
  check('Stop everything: OMEGA says the PC stopped', /Stopped/.test(await pg.evaluate(() => document.querySelector('#pcMsg').textContent)), await pg.evaluate(() => document.querySelector('#pcMsg').textContent));
  await pg.evaluate(() => document.querySelector('#pcLog').click()); await sleep(1200);
  check('OMEGA can show the PC\'s own log', /STOP EVERYTHING/.test(await pg.evaluate(() => document.querySelector('#pcLogList').textContent)));
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  d0 = done(); plan = ['{"tool":"pc__search_files","args":{"name":"budget"}}', '{"done":true}']; await type('find my budget file on my PC'); await waitIdle();
  check('after Stop everything the PC refuses (even always-allowed)', done() === d0 && /stopped|didn't work/i.test(await steps()), await steps());
  r = await rpc('omega/approve', { name: 'list_files', arguments: {} }, { secret: S });
  check('the bridge itself refuses after Stop', r.j.error && /stopped/i.test(r.j.error.message), r.j);
  // h. a wrong pairing link is refused
  dialogs = []; await pg.goto(process.argv[2].replace(/#.*/, '') + '?x=1#bridge=bm90LWEtcmVhbC1jb2RlLWF0LWFsbC1ub3QtYS1yZWFsLWNvZGUtYXQtYWxs'); await sleep(3500);
  check('a broken pairing link is refused politely', dialogs.some(d => /broken/.test(d)), dialogs);
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); bridge.kill(); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); bridge.kill(); process.exit(1); });
