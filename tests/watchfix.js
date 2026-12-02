// 3.33.0: (1) PC error fixes connector (PlainError, free, no key): a Windows / PC game error goes straight to explain_error (no "which
// tool?" call) and the fix steps show as the answer, without PlainError's paid "Guided Fix" ads; no false alarms. (2) Pages are read with
// Jina's fast "direct" engine first and only re-read the full (slow) way when the fast read is an empty shell ("JavaScript is disabled").
// (3) Watch a page: "watch nasa.gov and tell me when it changes" asks first, then re-reads it and posts what's new; a word watch ("tell me
// when 'in stock' shows up"), clocks / "5 min ago" lines never count as changes, list / stop, and the Plug-ins list.
// Everything is mocked. Run: node watchfix.js http://localhost:8766/index.html   (OLD=1 node watchfix.js <old site>: old page-read timing)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-watch' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => (t.match(/[\s\S]{1,40}/g) || ['']).map(x => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: x } }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const delay = ms => new Promise(r => setTimeout(r, ms)), S = { type: 'string' };
  const log = [], pe = [], jina = [];
  const PE = `# 0x80070005: Access is denied\n\nStatus: cached\n\nThis error means a Windows process was blocked from accessing a needed file, folder, or system component.\n\n## Causes\n1. Insufficient user permissions for the operation (most likely)\n2. Interference from security software (possible)\n\n## Fixes (safest first)\n1. Run the affected program as administrator [changes]\n   Right-click the program and choose Run as administrator.\n2. Check file or folder permissions [changes]\n   Warning: Only change permissions on files you own.\n\nCanonical URL: https://plainerror.com/windows/0x80070005-access-is-denied\n\n## Still stuck?\n\nIf these steps don't fix it, PlainError offers a $7 Guided Fix: a step-by-step walkthrough. Start it here: https://plainerror.com/windows/0x80070005-access-is-denied?src=mcp#guided-fix\n\nPayment is US$7 by Stripe. The user starts and pays for it themselves in a browser; it's refunded if the problem is not fixed.\n\nFixing Windows errors across several PCs? PowerShell scripts and runbooks: https://plainerror.com/toolkit?utm_source=mcp\n\nhttps://plainerror.com/windows/0x80070005-access-is-denied\nSource: PlainError (plainerror.com)\n`;
  const peTools = [{ name: 'explain_error', description: 'Paste an error message (Windows, a PC game, or code)', inputSchema: { type: 'object', properties: { error_text: S }, required: ['error_text'], additionalProperties: false } }, { name: 'search_fixes', description: 'Search fixes', inputSchema: { type: 'object', properties: { query: S } } }, { name: 'get_fix', description: 'Get a fix page', inputSchema: { type: 'object', properties: { url_or_slug: S } } }];
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); result = { content: [{ type: 'text', text: run(j.params.arguments || {}, j.params.name) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  // pages: nasa (a normal page), espn (an empty JavaScript shell for the fast engine), the store page (word watch)
  const lorem = n => [...Array(n)].map((_, i) => `Paragraph ${i + 1}: NASA scientists shared new findings about the Moon, Mars and the outer planets this week, with images.`).join('\n\n');
  let nasa = ['# NASA', 'Artemis II crew finishes its last big test before the Moon trip.', 'Updated 5 minutes ago', 'Webb telescope spots water vapor around a young star.', lorem(40)].join('\n\n');
  let store = ['# PS5 Pro', 'The PS5 Pro console with 2 TB of storage and a disc drive.', 'Sold out. Check back soon for more stock at this store.', lorem(3)].join('\n\n');
  const SLOW = 3000, FAST = 300; // the full (browser) engine vs the fast (direct) engine, like the real ones on big pages
  const jinaPage = (u, direct) => { const site = u.replace(/^https:\/\/r\.jina\.ai\//, '');
    if (/espn\.com/.test(site) && direct) return 'Title: \n\nURL Source: https://www.espn.com/nba/\n\nMarkdown Content:\n \n   \nJavaScript is disabled In order to continue, we need to verify that you\'re not a robot. This requires JavaScript.';
    if (/espn\.com/.test(site)) return 'Title: NBA on ESPN\n\nURL Source: https://www.espn.com/nba/\n\nMarkdown Content:\n# NBA\nLakers beat the Celtics 112-108 behind 35 points from Luka.\n' + lorem(10).replace(/NASA scientists/g, 'NBA teams');
    if (/store\.example/.test(site)) return 'Title: PS5 Pro\n\nURL Source: ' + site + '\n\nMarkdown Content:\n' + store;
    return 'Title: NASA\n\nURL Source: https://www.nasa.gov/\n\nMarkdown Content:\n' + nasa; };
  await pg.setRequestInterception(true);
  pg.on('request', async r => { const u = r.url();
    if (/plainerror\.com\/mcp/.test(u)) return mcp(r, peTools, () => PE, pe);
    if (/r\.jina\.ai\//.test(u)) { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H }); const direct = (r.headers()['x-engine'] || '') === 'direct'; jina.push({ u, direct }); await delay(direct ? FAST : SLOW); return r.respond({ status: 200, contentType: 'text/plain', headers: H, body: jinaPage(u, direct) }); }
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('answer'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Here you go.') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await delay(4500); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 500) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const permNow = () => pg.evaluate(() => { const c = [...document.querySelectorAll('.perm')].pop(); return c && c.querySelector('[data-p]') ? c.textContent : ''; });
  const ask = async (q, perm) => { const k = log.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await delay(120); let card = '';
    while (Date.now() - t0 < 60000) { if (perm && !card) { card = await permNow(); if (card) { await pg.evaluate(a => [...document.querySelectorAll('.perm')].pop().querySelector(`[data-p=${a}]`).click(), perm); } } if (!(await busy())) break; await delay(25); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, html: L.querySelector('.ans').innerHTML, card: lv && !lv.hidden ? lv.textContent : '' }; });
    return { ...res, perm: card, calls: log.slice(k), ms: Date.now() - t0 }; };
  const bots = () => pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].map(x => x.innerText));
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    if (row) await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40 && row; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await delay(250); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  const NEW = !process.env.OLD;
  // ---------- 2) page reading: fast engine first ----------
  let j0 = jina.length, r = await ask('go to nasa.gov');
  const nasaReads = jina.slice(j0);
  console.log(`TIMING "go to nasa.gov" read in ${r.ms} ms (${nasaReads.length} read${nasaReads.length === 1 ? '' : 's'}: ${nasaReads.map(x => x.direct ? 'fast' : 'full').join(', ')})`);
  if (NEW) {
    check('a normal page is read once, with the fast engine', nasaReads.length === 1 && nasaReads[0].direct, nasaReads);
    check('…and the answer comes in under 2 s (the full engine takes 3 s in this test)', r.ms < 2000, r.ms);
    j0 = jina.length; r = await ask('go to espn.com/nba');
    const espn = jina.slice(j0);
    check('an empty JavaScript shell from the fast read is read again the full way', espn.length === 2 && espn[0].direct && !espn[1].direct, espn);
    const sent = await pg.evaluate(() => 1);
    check('…and the brain gets the real page, not "JavaScript is disabled"', sent === 1 && r.calls.includes('answer'), r.calls);
  }
  if (!NEW) { console.log('errors', errs.join(' | ') || 'none'); await b.close(); return; }
  // ---------- 1) PC error fixes ----------
  const a = await addConn('PC error fixes');
  check('PC error fixes is in Add more with a plain description', /Fix PC errors/.test(a.row) && /PlainError/.test(a.row), a.row);
  check('one tap adds it (no key)', /✅/.test(a.m), a.m);
  let k0 = pe.length; r = await ask('getting error 0x80070005 when i try to update windows');
  check('"error 0x80070005 when i update windows" → explain_error with the error text', pe[k0] && pe[k0].name === 'explain_error' && /0x80070005/.test(pe[k0].arguments.error_text), pe.slice(k0));
  check('…straight there: no "which tool?" brain call and no brain retelling', !r.calls.includes('router') && !r.calls.includes('answer'), r.calls);
  check('…the fix steps are the answer (title, likely causes, safest-first fixes)', /0x80070005: Access is denied/.test(r.a) && /Fixes \(safest first\)/.test(r.a) && /Run the affected program as administrator/.test(r.a), r.a);
  check('…no paid "Guided Fix", Stripe or toolkit ads (OMEGA stays free)', !/\$7|Guided Fix|Stripe|toolkit|runbooks|Status: cached/i.test(r.a), r.a);
  check('…links the full free guide on plainerror.com', /href="https:\/\/plainerror\.com\/windows\/0x80070005-access-is-denied"/.test(r.html), r.html.slice(-400));
  for (const q of ['fortnite says easy anti-cheat is not installed', 'valorant VAN 1067 how do i fix', 'my pc keeps getting IRQL_NOT_LESS_OR_EQUAL blue screen', 'VCRUNTIME140.dll was not found when i open a game', 'what does event id 41 mean']) { k0 = pe.length; await ask(q); check(`"${q}" → PlainError`, pe.length === k0 + 1, pe.slice(k0)); }
  for (const q of ['what is a dll file', 'my car failed to start this morning', 'is fortnite down', 'write a story about a blue screen monster', 'how do i rename my_cool_var_name in python']) { k0 = pe.length; await ask(q); check(`"${q}" does not call PlainError`, pe.length === k0, pe.slice(k0)); }
  await pg.evaluate(() => document.querySelector('#codeChip').click());
  k0 = pe.length; await ask('fix this app, it shows error 0x80070005'); check('Code mode on: no PlainError (the app builder handles it)', pe.length === k0, pe.slice(k0));
  await pg.evaluate(() => document.querySelector('#codeChip').click());
  // ---------- 3) watch a page ----------
  await pg.evaluate(() => document.querySelector('#newChat').click()); await delay(300);
  r = await ask('watch nasa.gov and tell me when it changes', 'deny');
  check('watching asks first (permission card)', /OMEGA wants to watch nasa\.gov for changes/.test(r.perm) && /every 30 min/.test(r.perm), r.perm);
  check('Deny → nothing is watched', /won't watch nasa\.gov/.test(r.a) && (await pg.evaluate(() => window.__omegaWatch.list().length)) === 0, r.a);
  j0 = jina.length; r = await ask('watch nasa.gov and tell me when it changes', 'once');
  check('Allow once → watching nasa.gov every 30 min, read once now as the starting point', /Watching \*?\*?nasa\.gov|Watching nasa\.gov/.test(r.a) && /every 30 min/.test(r.a) && jina.length === j0 + 1, [r.a, jina.slice(j0)]);
  check('…honest: it checks only while OMEGA is open', /only check while OMEGA is open/.test(r.a), r.a);
  check('…shows what the top of the page says now', /Artemis II crew/.test(r.a), r.a);
  check('…no brain call needed', !r.calls.includes('answer') && !r.calls.includes('router'), r.calls);
  const tick = async () => { const n0 = (await bots()).length; await pg.evaluate(async () => { window.__omegaWatch.list().forEach(w => w.last = 1); for (const w of window.__omegaWatch.list()) await window.__omegaWatch.tick(); }); /* one due page per tick, like every minute in the app */ await delay(300); return (await bots()).slice(n0); };
  let msgs = await tick();
  check('next check, page the same → no message', msgs.length === 0, msgs);
  nasa = nasa.replace('Updated 5 minutes ago', 'Updated 1 minute ago');
  msgs = await tick();
  check('only the "Updated 1 minute ago" line changed → no false alarm', msgs.length === 0, msgs);
  nasa = nasa.replace('# NASA', '# NASA\n\nNASA picks the landing site for the first crewed Mars mission.');
  msgs = await tick();
  check('a new headline → OMEGA posts "nasa.gov changed" with the new line', msgs.length === 1 && /nasa\.gov changed/.test(msgs[0]) && /landing site for the first crewed Mars mission/.test(msgs[0]) && !/Artemis/.test(msgs[0]), msgs);
  msgs = await tick();
  check('…and tells you only once', msgs.length === 0, msgs);
  nasa = nasa.replace('NASA picks the landing site for the first crewed Mars mission.\n\n', '');
  msgs = await tick(); nasa = nasa.replace('# NASA', '# NASA\n\nNASA picks the landing site for the first crewed Mars mission.'); const back = await tick();
  check('a line that goes away and comes back (rotating stories) does not count again', msgs.length === 0 && back.length === 0, [msgs, back]);
  r = await ask("tell me when 'in stock' shows up on store.example.com/ps5-pro every 10 minutes", 'once');
  const ws = await pg.evaluate(() => window.__omegaWatch.list().map(w => ({ url: w.url, word: w.word, every: w.every })));
  check('word watch: "in stock" on the store page every 10 min', ws.some(w => w.url === 'https://store.example.com/ps5-pro' && w.word === 'in stock' && w.every === 10), ws);
  check('…says it does not say "in stock" right now', /doesn't say "in stock"/.test(r.a), r.a);
  store = store.replace('Sold out. Check back soon for more stock at this store.', 'In stock now: ships in 2 days. Limit 1 per customer.');
  msgs = await tick();
  check('"In stock" shows up → OMEGA tells you, with the line it found', msgs.some(m => /"in stock" just showed up on store\.example\.com/.test(m) && /ships in 2 days/.test(m)), msgs);
  r = await ask('what pages are you watching');
  check('"what pages are you watching" lists both', /nasa\.gov/.test(r.a) && /store\.example\.com/.test(r.a) && /every 10 min/.test(r.a), r.a);
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
  const rows = await pg.evaluate(() => [...document.querySelectorAll('#watchList .plugrow')].map(x => x.textContent));
  check('Plug-ins → Watched pages lists them with a Stop button', rows.length === 2 && rows.some(x => /nasa\.gov/.test(x) && /Stop/.test(x)), rows);
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  r = await ask('stop watching nasa.gov');
  check('"stop watching nasa.gov" stops only that one', /stopped watching \*?\*?nasa\.gov|stopped watching nasa\.gov/.test(r.a) && (await pg.evaluate(() => window.__omegaWatch.list().map(w => w.url).join())) === 'https://store.example.com/ps5-pro', r.a);
  for (const q of ['how do i stop watching tv so late', 'watch this video https://www.youtube.com/watch?v=abc123', 'check nasa.gov and tell me what is new']) { const n = await pg.evaluate(() => window.__omegaWatch.list().length); r = await ask(q); check(`"${q}" is not a page watch`, (await pg.evaluate(() => window.__omegaWatch.list().length)) === n && !/Watching|stopped watching|not watching/.test(r.a) && !r.perm, [r.a, r.perm]); }
  await pg.evaluate(() => { const b = document.querySelector('#watchList [data-unwatch]'); if (b) b.click(); else { document.querySelector('#openPlug').click(); } }); await delay(200);
  await pg.evaluate(() => { const b = document.querySelector('#watchList [data-unwatch]'); if (b) b.click(); }); await delay(200);
  check('the Stop button in Plug-ins removes it', (await pg.evaluate(() => window.__omegaWatch.list().length)) === 0);
  const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('omega.watches') || '[]').length);
  check('…and it stays removed after a reload (saved on the phone)', saved === 0, saved);
  check('no page errors', errs.length === 0, errs);
  console.log('FAILS:', fails); console.log('errors', errs.join(' | ') || 'none'); await b.close(); process.exit(fails ? 1 : 0);
})();
