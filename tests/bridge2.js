// 3.24.0: OMEGA Bridge step 4: save files + run commands on the PC, ONLY with Allow once + "Are you sure? Yes".
// Part 1 runs the REAL bridge (temp folder, no tunnel) and tries to break it: approvals without the second yes,
// overwriting without asking, writing outside the allowed folders (../, a symlink), running a different command than
// the one approved, commands that could wreck a PC, commands that never end.
// Part 2 opens OMEGA (cloud brain mocked): the agent's save/run cards have no "Always allow", need "Are you sure?",
// Cancel saves nothing, Yes saves the file / runs the command and the real result reaches the answer.
// Run: node bridge2.js http://localhost:8766/index.html
const p = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const PORT = 8796, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-bridge2-')), BH = path.join(TMP, 'home'), SHARED = path.join(TMP, 'OMEGA'), OUTSIDE = path.join(TMP, 'outside');
fs.mkdirSync(BH, { recursive: true }); fs.mkdirSync(SHARED); fs.mkdirSync(OUTSIDE);
fs.writeFileSync(path.join(SHARED, 'notes.txt'), 'milk\neggs\nbread\n');
try { fs.symlinkSync(OUTSIDE, path.join(SHARED, 'sneaky')); } catch (_) { }
fs.writeFileSync(path.join(BH, 'folders.txt'), SHARED + '\n');
const bridge = spawn(process.execPath, [path.join(__dirname, '..', 'bridge', 'omega-bridge.js')], { env: { ...process.env, OMEGA_BRIDGE_HOME: BH, OMEGA_BRIDGE_PORT: String(PORT), OMEGA_NO_TUNNEL: '1', OMEGA_NO_OPEN: '1', OMEGA_QUIET: '1', OMEGA_RUN_TIMEOUT: '1500', OMEGA_ORIGINS: new URL(process.argv[2]).origin }, stdio: 'ignore' });
let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300) : '')); if (!ok) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = `http://localhost:${PORT}/mcp`, GH = 'https://kingkongla.github.io';
const rpc = async (method, params, S) => { const r = await fetch(URL0, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: GH, Authorization: 'Bearer ' + S }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); return r.json(); };
const logText = () => { try { return fs.readFileSync(path.join(BH, 'log.txt'), 'utf8'); } catch (_) { return ''; } };
const txt = r => (r && r.result && r.result.content || []).map(c => c.text || '').join('\n');
(async () => {
  for (let i = 0; i < 40 && !fs.existsSync(path.join(BH, 'secret.txt')); i++) await sleep(100); await sleep(400);
  const S = fs.readFileSync(path.join(BH, 'secret.txt'), 'utf8').trim();
  const call = async (name, args, confirmed = true) => { const ap = await rpc('omega/approve', confirmed ? { name, arguments: args, confirmed: true } : { name, arguments: args }, S); if (ap.error) return ap; return rpc('tools/call', { name, arguments: args, _meta: { 'omega/approval': ap.result.approval } }, S); };
  // ---------- part 1: the bridge itself ----------
  let r = await rpc('omega/approve', { name: 'write_file', arguments: { path: 'a.txt', content: 'x' } }, S);
  check('save without "Are you sure? Yes" gets NO approval', r.error && /Are you sure/.test(r.error.message) && !fs.existsSync(path.join(SHARED, 'a.txt')), r);
  r = await rpc('omega/approve', { name: 'run_command', arguments: { command: 'echo hi' } }, S);
  check('run without "Are you sure? Yes" gets NO approval', r.error && /Are you sure/.test(r.error.message), r);
  check('the PC log says why it refused', /REFUSED \(no "Are you sure\?" yes\): write_file/.test(logText()));
  r = await rpc('omega/approve', { name: 'list_files', arguments: {} }, S);
  check('looking (list files) still needs only one Allow', r.result && r.result.approval);
  r = await rpc('tools/call', { name: 'write_file', arguments: { path: 'a.txt', content: 'x' } }, S);
  check('save with no approval at all is refused', r.error && /Not approved/.test(r.error.message) && !fs.existsSync(path.join(SHARED, 'a.txt')), r);
  r = await call('write_file', { path: 'shopping.txt', content: 'apples\nbananas' });
  check('with both yeses: saves a new file in the allowed folder', !r.result.isError && fs.readFileSync(path.join(SHARED, 'shopping.txt'), 'utf8') === 'apples\nbananas' && /Saved a new file/.test(txt(r)), r);
  r = await call('write_file', { path: 'notes.txt', content: 'oops' });
  check('an existing file is NOT replaced unless overwrite is asked', r.result.isError && /already exists/.test(txt(r)) && fs.readFileSync(path.join(SHARED, 'notes.txt'), 'utf8') === 'milk\neggs\nbread\n', r);
  r = await call('write_file', { path: 'notes.txt', content: 'milk\neggs\ncheese\n', overwrite: true });
  const bk = fs.existsSync(path.join(BH, 'backups')) ? fs.readdirSync(path.join(BH, 'backups')) : [];
  check('overwrite: replaced, shows what changed (+1 -1), old one backed up', !r.result.isError && fs.readFileSync(path.join(SHARED, 'notes.txt'), 'utf8') === 'milk\neggs\ncheese\n' && /\+1 -1 lines/.test(txt(r)) && /- bread/.test(txt(r)) && /\+ cheese/.test(txt(r)) && bk.length === 1 && fs.readFileSync(path.join(BH, 'backups', bk[0]), 'utf8') === 'milk\neggs\nbread\n', txt(r));
  for (const bad of [path.join(OUTSIDE, 'x.txt'), '../outside/x.txt', path.join(SHARED, 'sneaky', 'x.txt'), path.join(SHARED, 'nofolder', 'x.txt')]) {
    r = await call('write_file', { path: bad, content: 'HACKED' });
    check('save outside the allowed folders is refused: ' + bad.replace(TMP, '<tmp>'), r.result && r.result.isError && !fs.existsSync(path.join(OUTSIDE, 'x.txt')), r);
  }
  const ap = await rpc('omega/approve', { name: 'run_command', arguments: { command: 'echo hi' }, confirmed: true }, S);
  r = await rpc('tools/call', { name: 'run_command', arguments: { command: 'echo pwned > p.txt' }, _meta: { 'omega/approval': ap.result.approval } }, S);
  check('an approval for one command can NOT run a different command', r.error && /Not approved/.test(r.error.message) && !fs.existsSync(path.join(SHARED, 'p.txt')), r);
  r = await call('run_command', { command: 'echo hello from the pc && ls' });
  check('run_command runs inside the allowed folder and returns the output', !r.result.isError && /hello from the pc/.test(txt(r)) && /shopping\.txt/.test(txt(r)) && /exit code 0 \(worked\)/.test(txt(r)), txt(r));
  r = await call('run_command', { command: 'exit 3' });
  check('a failing command says so (exit code 3)', r.result.isError && /exit code 3/.test(txt(r)), txt(r));
  r = await call('run_command', { command: 'pwd', folder: OUTSIDE });
  check('running in a folder that is not allowed is refused', r.result.isError && /Not allowed|does not exist/.test(txt(r)), txt(r));
  for (const bad of ['shutdown /s /t 0', 'format c:', 'rm -rf /', 'diskpart', 'rd /s /q C:\\']) { r = await call('run_command', { command: bad }); check('never runs PC-wrecking commands: ' + bad, r.result.isError && /never runs/.test(txt(r)), txt(r)); }
  const t0 = Date.now(); r = await call('run_command', { command: 'sleep 20' });
  check('a command that never ends is stopped (time limit)', r.result.isError && /Stopped after/.test(txt(r)) && Date.now() - t0 < 6000, [txt(r), Date.now() - t0]);
  check('every save and run is in the PC log', /DONE: write_file/.test(logText()) && /DONE: run_command|FAILED: run_command/.test(logText()));
  // ---------- part 2: OMEGA on the phone ----------
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: os.tmpdir() + '/prof-bridge2' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  let plan = []; const answers = [];
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const HH = { 'access-control-allow-origin': '*' }; const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/OMEGA's agent planner/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse(plan.length ? plan.shift() : '{"done":true}') });
      if (/decide which of the user's tools/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('{"add":[]}') });
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: HH, body: sse('final answer') }); }
    if (new RegExp('localhost:' + PORT).test(u)) return r.continue();
    if (/^https?:\/\/(?!localhost)/.test(u) && !/cdn|jsdelivr|unpkg/.test(u)) return r.respond({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2] + '#bridge=' + Buffer.from(JSON.stringify({ u: URL0, s: S })).toString('base64url')); await sleep(5000);
  const tools = await pg.evaluate(() => ((JSON.parse(localStorage.getItem('omega.settings') || '{}').plugins.conn || []).find(c => c.bridge) || { tools: [] }).tools.map(t => t.name + (t.risky ? '!' : '')));
  check('My PC is paired; save + run are known as risky', tools.includes('write_file!') && tools.includes('run_command!') && tools.includes('read_file'), tools);
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.settings')); s.allow = Object.assign(s.allow || {}, { 'pc:write_file': 'forged', 'pc:run_command': 'forged' }); localStorage.setItem('omega.settings', JSON.stringify(s)); });
  await pg.reload(); await sleep(3500);
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const waitIdle = async (t0 = Date.now()) => { await sleep(300); while (Date.now() - t0 < 60000) { if (!(await busy())) break; await sleep(60); } };
  const waitCard = async () => { for (let i = 0; i < 200; i++) { const c = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const c = L && L.querySelector('.perm:not(.small)'); return c ? { text: c.textContent, btns: [...c.querySelectorAll('[data-p]')].map(b => b.dataset.p), risky: c.classList.contains('risky') } : null; }); if (c) return c; await sleep(100); } return null; };
  const tap = a => pg.evaluate(a => document.querySelector('.bot:last-child .perm:not(.small) [data-p=' + a + ']').click(), a);
  // a. save a file: card shows the file + its lines, no Always allow (even a forged saved "always"), then "Are you sure?"; Cancel saves nothing
  plan = ['{"plan":"save the list","tool":"pc__write_file","args":{"path":"todo.txt","content":"call mom\\nbuy milk"}}', '{"done":true}'];
  await type('save a todo list with call mom and buy milk on my PC'); let card = await waitCard();
  check('saving asks first, marked risky, shows the file name and its lines', card && card.risky && /save a file on your PC/i.test(card.text) && /todo\.txt/.test(card.text) && /call mom/.test(card.text), card);
  check('no "Always allow" for saving (even with a forged saved always)', card && card.btns.join() === 'once,deny', card && card.btns);
  await tap('once'); await sleep(300); card = await waitCard();
  check('Allow once → "Are you sure?" with Yes / Cancel', card && /Are you sure/.test(card.text) && card.btns.join() === 'sure,no', card);
  await tap('no'); await waitIdle();
  check('Cancel: nothing is saved on the PC', !fs.existsSync(path.join(SHARED, 'todo.txt')));
  // b. Yes, do it: saved, the real result reaches the answer
  let a0 = answers.length; plan = ['{"tool":"pc__write_file","args":{"path":"todo.txt","content":"call mom\\nbuy milk"}}', '{"done":true}'];
  await type('ok save that todo list on my PC'); await waitCard(); await tap('once'); await sleep(300); await waitCard(); await tap('sure'); await waitIdle();
  check('Yes, do it: the file is saved on the PC', fs.existsSync(path.join(SHARED, 'todo.txt')) && fs.readFileSync(path.join(SHARED, 'todo.txt'), 'utf8') === 'call mom\nbuy milk');
  check('the answer gets the real "Saved a new file" result', /Saved a new file/.test(answers[a0] || ''), answers[a0]);
  // c. run a command: card shows the exact command; Yes runs it and the output reaches the answer
  a0 = answers.length; plan = ['{"tool":"pc__run_command","args":{"command":"cat todo.txt && echo ran-ok"}}', '{"done":true}'];
  await type('run cat todo.txt on my PC'); card = await waitCard();
  check('running asks first and shows the exact command', card && card.risky && /run a command on your PC/i.test(card.text) && /cat todo\.txt/.test(card.text) && card.btns.join() === 'once,deny', card);
  await tap('once'); await sleep(300); await waitCard(); await tap('sure'); await waitIdle();
  check('Yes: the command runs and its output reaches the answer', /ran-ok/.test(answers[a0] || '') && /buy milk/.test(answers[a0] || ''), answers[a0]);
  // d. Deny on the first card: nothing runs
  const runs = (logText().match(/DONE: run_command/g) || []).length; plan = ['{"tool":"pc__run_command","args":{"command":"echo nope > nope.txt"}}', '{"done":true}'];
  await type('run echo nope on my PC'); await waitCard(); await tap('deny'); await waitIdle();
  check('Deny: the command never runs', !fs.existsSync(path.join(SHARED, 'nope.txt')) && (logText().match(/DONE: run_command/g) || []).length === runs);
  // e. looking still works with one tap (no "Are you sure?")
  a0 = answers.length; plan = ['{"tool":"pc__read_file","args":{"path":"todo.txt"}}', '{"done":true}'];
  await type('read todo.txt on my PC'); card = await waitCard();
  check('reading still has Allow once / Always allow / Deny (no second question)', card && !card.risky && card.btns.join() === 'once,always,deny', card);
  await tap('once'); await waitIdle(); check('…and reads the file', /call mom/.test(answers[a0] || ''));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); bridge.kill(); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); bridge.kill(); process.exit(1); });
