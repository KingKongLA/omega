// 3.35.0: Restaurants connector (Foodeist, free, no key) + Code mode builds an app from a picture (screenshot / sketch).
// Part 1: "best tacos in LA" → Foodeist search straight away (no "which tool?" brain call), clean card with stars, reviews, address;
// "near me" uses your saved city; recipes / poems / "calories in a burger" don't trigger it. Part 2: Code chip on + a screenshot +
// "build this": the text read from the picture goes into the code prompt and an app card comes back; a plain photo question in Code
// mode is still answered about the photo. Everything is mocked. Run: node foodpic.js http://localhost:8766/index.html
const p = require('puppeteer-core'), path = require('path');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-foodpic' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  await pg.evaluateOnNewDocument(() => { window.__omegaVisionMock = { detect: async () => [{ label: 'cell phone', score: .9, box: [0, 0, 10, 10] }], ocr: async () => ({ text: 'Welcome back\nEmail\nPassword\nSign in\nForgot password?', words: [] }) }; });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], calls = [], answers = []; let reply = 'Here you go.';
  const S = { type: 'string' }, N = { type: 'number' };
  const fdTools = [{ name: 'search', description: 'Free-text search over Foodeist restaurants', inputSchema: { type: 'object', properties: { query: S }, required: ['query'] } },
    { name: 'fetch', description: 'Full profile by id', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } },
    { name: 'find_cities', description: 'Find cities', inputSchema: { type: 'object', properties: { query: S, limit: N }, required: ['query'] } },
    { name: 'top_restaurants', description: 'Best-ranked restaurants in a city', inputSchema: { type: 'object', properties: { city: S, cuisine: S, limit: N }, required: ['city'] } },
    { name: 'search_restaurants', description: 'Find by name', inputSchema: { type: 'object', properties: { name: S, city: S }, required: ['name'] } },
    { name: 'restaurants_nearby', description: 'Around coordinates', inputSchema: { type: 'object', properties: { lat: N, lon: N }, required: ['lat', 'lon'] } },
    { name: 'get_restaurant', description: 'Everything about one', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } },
    { name: 'get_menu', description: 'Menu', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } }];
  const fdRun = (n, a) => { const o = { query: a.query, context: 'Los Angeles, CA, United States', results: [
    { id: 'ave-26-taco-stand', title: 'Ave 26 Taco Stand — Los Angeles, CA, United States', url: 'https://foodeist.com/place/ave-26-taco-stand', text: '4.6★ (1668 reviews) · W Avenue 26 And Humboldt Street 90031' },
    { id: 'tacos-y-birria-la-unica', title: 'Tacos y Birria La Unica — Los Angeles, CA, United States', url: 'https://foodeist.com/place/tacos-y-birria-la-unica', text: '4.7★ (651 reviews) · 2840 E Olympic Blvd 90023-3412' }] };
    return { content: [{ type: 'text', text: JSON.stringify(o) }], structuredContent: o }; };
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}');
    if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'foodeist', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); result = run(j.params.name, j.params.arguments || {}); }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/foodeist\.com\/mcp/.test(u)) return mcp(r, fdTools, fdRun, calls);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations|ch\.at|llm7/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      const last = body.messages[body.messages.length - 1].content; answers.push({ sys, last: typeof last === 'string' ? last : JSON.stringify(last) });
      log.push('polli'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(reply) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' });
    r.continue(); });
  await pg.goto(process.argv[2]); await delay(4000);
  await pg.evaluate(() => { window.__omegaNoMemory = 1; window.__omegaNoSelfTest = 1; const p = JSON.parse(localStorage.getItem('omega.profile') || '{}'); p.city = 'Los Angeles'; localStorage.setItem('omega.profile', JSON.stringify(p)); });
  await pg.reload(); await delay(3500); await pg.evaluate(() => { window.__omegaNoMemory = 1; window.__omegaNoSelfTest = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async (q, file) => { if (file) { const el = await pg.$('#fileIn'); await el.uploadFile(file); for (let i = 0; i < 40; i++) { if (await pg.evaluate(() => !document.querySelector('#send').disabled)) break; await delay(100); } }
    const k = log.length, t0 = Date.now(); let cardMs = 0; await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await delay(100);
    while (Date.now() - t0 < 60000) { if (!cardMs && await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L && L.querySelector('.live'); return !!(lv && !lv.hidden && lv.textContent.trim()); })) cardMs = Date.now() - t0;
      if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await delay(25); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, html: L.querySelector('.ans').innerHTML, card: lv && !lv.hidden ? lv.textContent : '', steps: [...L.querySelectorAll('.think li')].map(x => x.textContent).join(' / ') }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0, cardMs }; };
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    if (row) await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40 && row; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await delay(250); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  // ---------- part 1: Restaurants ----------
  const a = await addConn('Restaurants');
  check('Restaurants is in Add more with a plain description', /best-rated places for any food/.test(a.row) && /Foodeist/.test(a.row), a.row);
  check('one tap adds it (no key)', /✅/.test(a.m), a.m);
  const one = async q => { const k0 = calls.length, r = await ask(q); return { r, c: calls.slice(k0)[0], n: calls.length - k0 }; };
  let x = await one('best tacos in LA');
  check('"best tacos in LA" → Foodeist search {best tacos in LA}', x.c && x.c.name === 'search' && x.c.arguments.query === 'best tacos in LA', x.c);
  check('…straight there: no "which tool?" brain call', !x.r.calls.includes('router'), x.r.calls);
  check('…clean card: places with stars, reviews and address', /^🍽️ Best tacos in LA · Los Angeles, CA \(Foodeist ratings\)/.test(x.r.card.trim()) && /Ave 26 Taco Stand: 4\.6★ \(1668 reviews\) · W Avenue 26/.test(x.r.card) && /Tacos y Birria La Unica: 4\.7★/.test(x.r.card), x.r.card);
  const last = answers[answers.length - 1] || { last: '' };
  check('…the brain gets the tidy list (names, ratings, links)', /Ave 26 Taco Stand/.test(last.last) && /4\.6★/.test(last.last), last.last.slice(0, 300));
  console.log('TIMING restaurants card in', x.r.cardMs, 'ms, answer done in', x.r.ms, 'ms');
  for (const [q, w] of [['good sushi near me', 'good sushi in Los Angeles'], ['where should we eat in Long Beach', 'restaurants in Long Beach'], ['yo where can i get good birria near me', 'good birria in Los Angeles'], ['best brunch spots', 'best brunch spots in Los Angeles']]) {
    x = await one(q); check(`"${q}" → search {${w}}`, x.c && x.c.name === 'search' && x.c.arguments.query === w && !x.r.calls.includes('router'), x.c); }
  for (const q of ['how do i make birria tacos', 'write a poem about pizza', 'calories in a big mac burger', 'what is a burrito', 'best pizza recipe', 'concerts in LA this weekend']) { const k0 = calls.length; await ask(q); check(`"${q}" does not ask Foodeist`, calls.length === k0, calls.slice(k0)); }
  // ---------- part 2: Code mode builds from a picture ----------
  await pg.evaluate(() => document.querySelector('#codeChip').click());
  reply = 'Plan: Draw the form · Add the fields · Sign in button · Forgot link\n\nHere\'s your sign-in screen.\n\n```html\n<!doctype html><html><head><title>Sign in</title></head><body><h1>Welcome back</h1><input placeholder="Email"><input type="password" placeholder="Password"><button onclick="this.textContent=\'ok\'">Sign in</button><a href="#">Forgot password?</a></body></html>\n```';
  const shot = path.join(__dirname, 'media', 'sign.jpg');
  let r = await ask('build this', shot);
  const cl = answers[answers.length - 1] || { last: '', sys: '' };
  check('Code mode + picture + "build this": the text read from the picture goes into the code prompt', /Welcome back\nEmail\nPassword\nSign in\nForgot password\?/.test(cl.last) && /Build the app with these exact labels/.test(cl.last) && /CODING MODE/.test(cl.sys), cl.last.slice(0, 300));
  check('…an app card comes back (not a photo description)', /appcard/.test(r.html) && /Read 5 lines from your picture/.test(r.steps), r.steps + ' | ' + r.a.slice(0, 120));
  check('…the photo itself is never sent to a brain that can\'t see', !/data:image/.test(cl.last), '');
  reply = 'That screenshot shows a sign-in form.';
  r = await ask('what is this?', shot);
  check('Code chip on but "what is this?" about a photo: answered about the photo, no app', !/appcard/.test(r.html) && !/Build the app/.test((answers[answers.length - 1] || { last: '' }).last), r.a.slice(0, 120));
  console.log(`\n${fails ? 'FAILS: ' + fails : 'PASS'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
