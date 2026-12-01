// 3.28.0: TikTok connector (Viewoo), Code mode builds skip live lookups (no web/plug-in/"which tool?" calls before the
// code is written), and Code mode's short plan shown as a to-do list (like Claude Code). Everything is mocked.
// Run: node codeplan.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-codeplan' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], ext = [], tt = [], cg = [], prompts = []; let answer = 'Main free cloud answer.';
  const S = { type: 'string' };
  const ttTools = ['get_profile', 'list_videos', 'list_stories', 'resolve_url'].map(n => ({ name: n, description: n.replace(/_/g, ' '), inputSchema: { type: 'object', properties: { username: S } } }));
  const cgTools = ['get-trending', 'get-top-gainers-losers', 'get-crypto-news', 'get-global-market', 'compare-coins'].map(n => ({ name: n, description: 'crypto ' + n.replace(/-/g, ' ') + ' coins prices', inputSchema: { type: 'object', properties: { ids: S } } }));
  const ttRun = (n, a) => JSON.stringify(n === 'get_profile' ? { username: a.username, nickname: a.username === 'mrbeast' ? 'MrBeast' : a.username, bio: 'Checkout My New Book!', isVerified: true, followerCount: 148829507, followingCount: 346, heartCount: 1581891239, videoCount: 508, profileUrl: 'https://viewoo.co/u/' + a.username }
    : n === 'list_videos' ? { username: a.username, videos: [{ id: '1', type: 'video', caption: 'Can Arnold guess the weight?', publishedAt: '2026-11-30T19:06:02.000Z', stats: { playCount: 5393417, diggCount: 551233, commentCount: 7968, shareCount: 6156 }, url: 'https://viewoo.co/u/x/video/1' }, { id: '2', type: 'video', caption: 'Will the odds be in my favor?', publishedAt: '2026-11-13T19:35:41.000Z', stats: { playCount: 16880111, diggCount: 1029198 }, url: 'https://viewoo.co/u/x/video/2' }] }
    : n === 'list_stories' ? { username: a.username, stories: [] } : {}, null, 2);
  const mcp = (r, tools, run, calls) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { calls.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name, j.params.arguments || {}) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/viewoo\.co\/api\/mcp/.test(u)) return mcp(r, ttTools, ttRun, tt);
    if (/mcp\.coingecko\.com/.test(u)) return mcp(r, cgTools, () => JSON.stringify({ coins: [{ name: 'Bitcoin', symbol: 'btc', price: 91000 }] }), cg);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('make it blue') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('polli'); prompts.push(body.messages.map(m => typeof m.content === 'string' ? m.content : JSON.stringify(m.content)).join('\n'));
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(answer) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) { ext.push(u.replace(/\?.*/, '')); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' }); }
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = log.length, e0 = ext.length, p0 = prompts.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await new Promise(r => setTimeout(r, 200));
    while (Date.now() - t0 < 60000) { if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await new Promise(r => setTimeout(r, 50)); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, html: L.querySelector('.ans').innerHTML, card: lv && !lv.hidden ? lv.textContent : '', plan: [...L.querySelectorAll('.plan li')].map(li => li.className + ':' + li.textContent) }; });
    return { ...res, calls: log.slice(k), ext: ext.slice(e0), prompt: prompts.slice(p0).pop() || '', ms: Date.now() - t0 }; };
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await new Promise(r => setTimeout(r, 250)); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  const NEW = !process.env.OLD; // OLD=1: measure the old version (only the timing lines matter)

  // 1. TikTok connector
  if (NEW) {
    const a = await addConn('TikTok');
    check('TikTok is in Add more with a plain description', /followers/.test(a.row) && /no TikTok login/.test(a.row), a.row);
    check('one tap adds TikTok (no key)', /✅/.test(a.m), a.m);
    let k0 = tt.length, r = await ask('how many followers does mrbeast have on tiktok');
    check('"how many followers does mrbeast have on tiktok" → get_profile {username: mrbeast}', tt.slice(k0)[0] && tt.slice(k0)[0].name === 'get_profile' && tt.slice(k0)[0].arguments.username === 'mrbeast', tt.slice(k0));
    check('…straight there: no "which tool?" brain call', !r.calls.includes('router'), r.calls);
    check('…card has the real live numbers', /MrBeast \(@mrbeast\) ✓ verified/.test(r.card) && /148\.8M followers/.test(r.card) && /1\.58B likes/.test(r.card), r.card);
    check('…the brain is NOT told "TikTok blocks outside tools" (the numbers are live)', !/block outside tools/.test(r.prompt) && /TIKTOK CONNECTOR/.test(r.prompt), r.prompt.slice(-600));
    console.log('TIMING tiktok followers:', r.ms, 'ms');
    k0 = tt.length; r = await ask('show me the latest tiktoks from @khaby.lame');
    check('"latest tiktoks from @khaby.lame" → list_videos {username: khaby.lame}', tt.slice(k0)[0] && tt.slice(k0)[0].name === 'list_videos' && tt.slice(k0)[0].arguments.username === 'khaby.lame', tt.slice(k0));
    check('…card lists the newest videos with views', /Newest TikToks from @khaby\.lame/.test(r.card) && /5\.4M views/.test(r.card) && /Nov 30/.test(r.card), r.card);
    k0 = tt.length; await ask("what's zachking's tiktok follower count");
    check('"zachking\'s tiktok follower count" → get_profile zachking', tt.slice(k0)[0] && tt.slice(k0)[0].arguments.username === 'zachking', tt.slice(k0));
    k0 = tt.length; r = await ask('does charlidamelio have any tiktok stories up');
    check('"does charlidamelio have any tiktok stories up" → list_stories', tt.slice(k0)[0] && tt.slice(k0)[0].name === 'list_stories' && tt.slice(k0)[0].arguments.username === 'charlidamelio', tt.slice(k0));
    check('…says plainly there are none', /no stories up right now/.test(r.card), r.card);
    for (const q of ['write a tiktok caption for my lowrider video', 'is tiktok down', 'how do i go viral on tiktok', 'give me 5 tiktok video ideas']) { k0 = tt.length; await ask(q); check(`"${q}" does not call TikTok`, tt.length === k0, tt.slice(k0)); }
  }

  // 2. Code mode: building an app does NOT look things up first (weather, crypto, Fortnite shop, "which tool?" call)
  if (NEW) await addConn('CoinGecko'); else { // old version: add CoinGecko the same way
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
    await pg.evaluate(() => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === 'CoinGecko').querySelector('button').click());
    await new Promise(r => setTimeout(r, 2500)); await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); }
  await pg.evaluate(() => { window.__omegaNoSelfTest = 1; document.querySelector('#codeChip').click(); });
  const app = n => `Plan: Draw the ${n} screen · Add the buttons · Show the numbers · Save on the phone\n\nHere's your ${n} app.\n\n\`\`\`html\n<!doctype html><html><head><title>${n}</title></head><body><h1>${n}</h1><button onclick="this.textContent='ok'">Go</button></body></html>\n\`\`\``;
  let tot = { ext: 0, router: 0, ms: 0, chars: 0 };
  for (const [q, n] of [['make a weather app that shows the forecast for my city', 'Weather'], ['build a crypto price tracker app for bitcoin and ethereum', 'Crypto'], ['make a fortnite item shop app with v-bucks prices', 'Shop']]) {
    answer = app(n); const r = await ask(q);
    tot.ext += r.ext.length; tot.router += r.calls.filter(c => c === 'router').length; tot.ms += r.ms; tot.chars += r.prompt.length;
    console.log(`TIMING code "${q}": ${r.ms} ms, lookups ${r.ext.length} (${[...new Set(r.ext.map(u => new URL(u).hostname))].join(', ')}), which-tool calls ${r.calls.filter(c => c === 'router').length}, prompt ${r.prompt.length} chars`);
    if (NEW) {
      check(`code mode "${q}": no web/plug-in lookups before writing the app`, r.ext.length === 0, r.ext);
      check('…no "which tool?" brain call', !r.calls.includes('router') && !r.calls.includes('rewrite'), r.calls);
      check('…no LIVE INFO stuffed into the code prompt', !/LIVE INFO/.test(r.prompt), r.prompt.slice(0, 300));
    }
  }
  console.log(`TIMING code total: ${tot.ms} ms, lookups ${tot.ext}, which-tool calls ${tot.router}, prompt chars ${tot.chars}`);
  if (NEW) {
    // still looks things up when you ask a real question with the Code chip on
    answer = 'It is 72 and sunny.'; let r = await ask("what's the weather in Los Angeles today");
    check('Code chip on but a real question ("what\'s the weather in LA today") still checks the weather', r.ext.some(u => /open-meteo/.test(u)), r.ext);
    // 3. the plan: a to-do list that ticks itself off
    answer = app('Connect 4'); r = await ask('make a connect 4 game');
    check('the system prompt asks for a short plan for NEW apps', /start with one line "Plan: "/.test(r.prompt) && /for a change to an existing one, no plan/.test(r.prompt), r.prompt.slice(0, 200));
    check('the plan shows as a 4-step list, all ticked once the app is written', r.plan.length === 4 && r.plan.every(x => /^did:/.test(x)) && r.plan[0] === 'did:Draw the Connect 4 screen', r.plan);
    check('…the "Plan:" line itself is not shown as text', !/Plan:/.test(r.a) && /Here's your Connect 4 app/.test(r.a), r.a.slice(0, 200));
    check('…the app card is still there', /appcard/.test(r.html) && !/building/.test(r.html.match(/class="appcard[^"]*"/)[0]), r.html.slice(0, 300));
    // a free brain that repeats the plan line and the sentence: shown once
    answer = 'Plan: Draw the board · Tap to play · Track wins · Restart\n\nA clean Tic Tac Toe game.Plan: Draw the board · Tap to play · Track wins · Restart\n\nA clean Tic Tac Toe game.\n\n```html\n<!doctype html><html><head><title>TTT</title></head><body><h1>TTT</h1></body></html>\n```';
    r = await ask('make a memory match game with emoji cards');
    check('a repeated plan line and sentence are shown only once', r.plan.length === 4 && (r.a.match(/A clean Tic Tac Toe game/g) || []).length === 1 && !/Plan:/.test(r.a), r.a.slice(0, 200));
    // the plan is part of the saved answer, so it comes back when the chat is reopened
    const saved = await pg.evaluate(() => Object.keys(localStorage).some(k => /Plan: Draw the board/.test(localStorage.getItem(k) || '')));
    check('the plan is saved with the chat (shows again when reopened)', saved, saved);
    // a normal chat answer that starts with "Plan:" (no code) stays plain text
    await pg.evaluate(() => { window.__omegaNoMemory = 1; if (document.querySelector('#codeChip').getAttribute('aria-pressed') === 'true') document.querySelector('#codeChip').click(); });
    answer = 'Plan: gym at 7 · work at 9 · dinner at 6'; r = await ask('plan my day');
    check('a normal answer starting with "Plan:" stays plain text (no list)', r.plan.length === 0 && /Plan: gym at 7/.test(r.a), r);
  }
  console.log(`\n${NEW ? (fails ? 'FAILS: ' + fails : 'PASS') : 'OLD measured'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
