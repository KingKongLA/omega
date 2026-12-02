// 3.31.0: Used cars connector (Everylot, free, no key) + connector warm-up while typing.
// Part 1: "how much is a used honda civic" → market_prices, "used tacomas near me under 25k" → search_listings near your city,
// "car price drops near LA" → price_drops; straight there (no "which tool?" brain call), a clean card, and no false alarms
// (recalls, car wash, buying tips, AirPods prices still go to AgentDeals). Part 2: while you TYPE a question that fits one of your
// connectors, OMEGA opens the connection to that connector early (<link rel=preconnect>), so the card doesn't wait for the handshake.
// Everything is mocked. Run: node usedcars.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-usedcars' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], calls = [], deals = [], answers = [];
  const S = { type: 'string' }, N = { type: 'number' };
  const elTools = [{ name: 'search_listings', description: 'Search dealer listings in plain words near a US zip or city', inputSchema: { type: 'object', properties: { query: S, near: S, radius: N, price_max: N, year_min: N, year_max: N, sort: S, page: N, limit: N } } },
    { name: 'get_listing', description: 'Full vehicle facts by listing id', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } },
    { name: 'market_prices', description: 'Model asking prices: median, range, counts', inputSchema: { type: 'object', properties: { make: S, model: S, state: S }, required: ['make', 'model'] } },
    { name: 'price_drops', description: 'Advertised price drops in the last seven days', inputSchema: { type: 'object', properties: { near: S, radius: N, limit: N } } },
    { name: 'dealer_lot', description: 'Find a dealer by name', inputSchema: { type: 'object', properties: { dealer: S, limit: N }, required: ['dealer'] } },
    { name: 'search', description: 'Search documents', inputSchema: { type: 'object', properties: { query: S }, required: ['query'] } },
    { name: 'fetch', description: 'Read one document', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } }];
  const elRun = (n, a) => n === 'market_prices' ? `Used ${a.make} ${a.model}${a.state ? ' in California' : ''}: median asking price $23,362, $8,721 to $29,170 across 57 priced listings at 35 dealers; 12 dropped in price this week.\nBy model year:\n- 2024: 12 listings, $20,213 to $27,683, average $24,545\nCheapest right now:\n- 2012 ${a.make} ${a.model} LX (id 13axnawfsocev): $8,721, 156,378 mi, in Valencia, CA, listed by AutoNation Hyundai Valencia. https://everylot.com/dealers/california/santa-clarita/x/2012-honda-civic-lx-13axnawfsocev?ref=claude`
    : n === 'search_listings' ? `1 listing near ${a.near}; page 1 of 1:\n- 2019 Toyota Tacoma SR (id 3fidrx63i0mn3): $24,944, 51,371 mi, in Thousand Oaks, CA, listed by Thousand Oaks Toyota. https://everylot.com/dealers/california/thousand-oaks/t/2019-toyota-tacoma-sr-3fidrx63i0mn3?ref=claude\nAll results with photos: https://everylot.com/search?q=x&near=y&ref=claude`
    : n === 'price_drops' ? `309 price drops this week within 30 mi of ${a.near}, $1,799 (4.1%) on average; the biggest:\n- 2008 Ford F-250 (id 2tysvjzxbu3n2): $16,559, 105,432 mi, in Santa Clarita, CA (was $22,114). https://everylot.com/d/2008-ford-f-250-2tysvjzxbu3n2?ref=claude` : 'ok';
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}');
    if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name, j.params.arguments || {}) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/everylot\.com\/mcp/.test(u)) return mcp(r, elTools, elRun, calls);
    if (/agentdeals\.app\/mcp/.test(u)) return mcp(r, [{ name: 'search_products', description: 'compare prices', inputSchema: { type: 'object', properties: { query: S, limit: N } } }], () => JSON.stringify({ query: 'airpods pro', results: [{ title: 'AirPods Pro 3', best: { price: 199, merchant: 'Amazon' } }] }), deals);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      const last = body.messages[body.messages.length - 1].content; answers.push(typeof last === 'string' ? last : JSON.stringify(last));
      log.push('polli'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Here you go.') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' });
    r.continue(); });
  await pg.goto(process.argv[2]); await delay(4500); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = log.length, t0 = Date.now(); let cardMs = 0; await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await delay(100);
    while (Date.now() - t0 < 60000) { if (!cardMs && await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L && L.querySelector('.live'); return !!(lv && !lv.hidden && lv.textContent.trim()); })) cardMs = Date.now() - t0;
      if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await delay(25); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, card: lv && !lv.hidden ? lv.textContent : '' }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0, cardMs }; };
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    if (row) await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40 && row; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await delay(250); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  // ---------- part 1: Used cars ----------
  const a = await addConn('Used cars');
  check('Used cars is in Add more with a plain description', /Used cars for sale at real dealers near you/.test(a.row) && /Everylot/.test(a.row), a.row);
  check('one tap adds it (no key)', /✅/.test(a.m), a.m);
  await addConn('AgentDeals');
  const one = async (q, want, why) => { const k0 = calls.length, d0 = deals.length, r = await ask(q); const c = calls.slice(k0)[0]; return { r, c, d: deals.length - d0 }; };
  let x = await one('how much is a used honda civic');
  check('"how much is a used honda civic" → market_prices {Honda, Civic}', x.c && x.c.name === 'market_prices' && x.c.arguments.make === 'Honda' && x.c.arguments.model === 'Civic' && !x.c.arguments.state, x.c);
  check('…straight there: no "which tool?" brain call, AgentDeals not asked', !x.r.calls.includes('router') && x.d === 0, [x.r.calls, x.d]);
  check('…clean card (no tracking tags, no listing ids)', /^🚘 Used Honda Civic: median asking price \$23,362/.test(x.r.card.trim()) && !/ref=claude/.test(x.r.card) && !/\(id /.test(x.r.card), x.r.card);
  check('…the real numbers reach the answer', /median asking price \$23,362/.test(answers[answers.length - 1] || ''), (answers[answers.length - 1] || '').slice(0, 300));
  console.log('TIMING used-car card in', x.r.cardMs, 'ms, answer done in', x.r.ms, 'ms');
  x = await one('used tacomas near me under 25k');
  check('"used tacomas near me under 25k" → search_listings {Toyota Tacoma, near your city, price_max 25000}', x.c && x.c.name === 'search_listings' && x.c.arguments.query === 'Toyota Tacoma' && x.c.arguments.near === 'Los Angeles, CA' && x.c.arguments.price_max === 25000, x.c);
  check('…card lists the truck with price and miles', /2019 Toyota Tacoma SR: \$24,944, 51,371 mi/.test(x.r.card), x.r.card);
  x = await one('any used trucks for sale near san diego');
  check('"any used trucks for sale near san diego" → search_listings {used trucks, near san diego}', x.c && x.c.name === 'search_listings' && x.c.arguments.query === 'used trucks' && /^san diego$/i.test(x.c.arguments.near), x.c);
  x = await one('car price drops near LA this week');
  check('"car price drops near LA this week" → price_drops {Los Angeles, CA}', x.c && x.c.name === 'price_drops' && x.c.arguments.near === 'Los Angeles, CA', x.c);
  x = await one('2018 or newer used rav4 near 92101');
  check('"2018 or newer used rav4 near 92101" → year_min 2018 (no max), near 92101', x.c && x.c.name === 'search_listings' && x.c.arguments.query === 'Toyota RAV4' && x.c.arguments.year_min === 2018 && x.c.arguments.year_max === undefined && x.c.arguments.near === '92101', x.c);
  x = await one('what does a used tesla model 3 cost in california');
  check('"what does a used tesla model 3 cost in california" → market_prices {Tesla, Model 3, CA}', x.c && x.c.name === 'market_prices' && x.c.arguments.make === 'Tesla' && x.c.arguments.model === 'Model 3' && x.c.arguments.state === 'CA', x.c);
  x = await one('what is a 2015 ford mustang worth');
  check('"what is a 2015 ford mustang worth" → market_prices {Ford, Mustang}', x.c && x.c.name === 'market_prices' && x.c.arguments.model === 'Mustang', x.c);
  x = await one('cheapest airpods pro');
  check('"cheapest airpods pro" still goes to AgentDeals, not Used cars', !x.c && x.d === 1, [x.c, x.d]);
  for (const q of ['2019 honda civic recalls', 'used car buying tips', 'how much is a car wash', 'make me a car racing game', 'my civic is making a weird noise', 'should i buy a used car or lease']) { const k0 = calls.length; await ask(q); check(`"${q}" does not call Used cars`, calls.length === k0, calls.slice(k0)); }
  // ---------- part 2: warm up the connector's connection while typing ----------
  const typeOnly = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); }, q);
  const warmLinks = () => pg.evaluate(() => [...document.querySelectorAll('link[data-cwarm]')].map(l => l.href));
  await pg.evaluate(() => document.querySelectorAll('link[data-cwarm]').forEach(l => l.remove()));
  await pg.reload(); await delay(4500);
  await typeOnly('tell me a joke about cats'); await delay(500);
  check('typing something unrelated opens no connector connection', (await warmLinks()).length === 0, await warmLinks());
  await typeOnly('used tacomas near'); await delay(500);
  let wl = await warmLinks();
  check('typing "used tacomas near" opens the Everylot connection early (before Send)', wl.length === 1 && /^https:\/\/everylot\.com\/?$/.test(wl[0]), wl);
  await typeOnly('used tacomas near me under'); await delay(500);
  check('…only once (no pile of links while you keep typing)', (await warmLinks()).length === 1, await warmLinks());
  await typeOnly('cheapest airpods pro'); await delay(500); wl = await warmLinks();
  check('typing a shopping question warms AgentDeals', wl.some(h => /agentdeals\.app/.test(h)), wl);
  await typeOnly('');
  console.log(`\n${fails ? 'FAILS: ' + fails : 'PASS'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
