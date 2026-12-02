// 3.33.0: Gift ideas connector (GiftBack, free, no key) + no weather lookups for poems/science/language questions + drafted texts in a copyable quote.
// Part 1: "what should i get my dad for christmas, he likes golf, under $50" → find_gift_ideas {dad who likes golf, 50} straight there, clean card
// with store links (no tracking redirect), no false alarms. Part 2: weather words in a poem / science / language question don't fetch the forecast,
// a real weather ask still does (and "should i bring an umbrella today" is not treated as a follow-up). Part 3: a drafted text shows as one quote
// block with a Copy button. Everything is mocked. Run: node gifts.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-gifts' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], calls = [], deals = [], answers = [], wx = []; let reply = 'Here you go.';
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
  const gbIdeas = a => ({ ok: true, query: a.query, maxPrice: a.maxPrice ?? null, count: 2, ideas: [
    { title: 'Callaway Golf Starter Gift Set', price: 19.94, softPrice: 'about $20', store: 'Walmart', why: 'At Walmart', category: 'outdoors', buyUrl: 'https://redirect.viglink.com/?key=abc&u=https%3A%2F%2Fwww.walmart.com%2Fsearch%3Fq%3DCallaway%2520Golf', isStoreSearch: true, wishlistUrl: 'https://joingiftback.com/wishlist?x=1', isAffiliate: true, amazonUrl: 'https://www.amazon.com/s?k=Callaway&tag=giftbackai-20', imageUrl: 'https://img/x.jpg', source: 'curated' },
    { title: 'Personalized Golf Gift Box Set', price: 20.49, store: 'Etsy', why: 'Curated outdoors pick from Etsy.', buyUrl: 'https://www.amazon.com/s?k=Golf+Box&tag=giftbackai-20' }], giftbackFinderUrl: 'https://joingiftback.com/gift-finder', buildWishlistUrl: 'https://joingiftback.com/wishlist', affiliateDisclosure: 'Some links are affiliate links.' });
  const gbTools = ['draw_secret_santa', 'start_gift_exchange', 'draw_white_elephant_order', 'build_baby_registry_starter', 'plan_wedding_registry_budget', 'create_milestone_wishlist_link', 'browse_community_exchanges'].map(n => ({ name: n, description: n, inputSchema: { type: 'object', properties: {} } }))
    .concat([{ name: 'find_gift_ideas', description: 'Find gift ideas by recipient, interest, budget', inputSchema: { type: 'object', properties: { query: S, maxPrice: N, category: S, age: S, avoid: S, limit: N, includeLive: { type: 'boolean' } } } }]);
  const gbRun = (n, a) => n === 'find_gift_ideas' ? { content: [{ type: 'text', text: 'Found 2 gift ideas: 1. **Callaway Golf Starter Gift Set** (about $20 · Walmart) [Search on Walmart](https://redirect.viglink.com/?key=abc&u=x) ... (long markdown with tracking links)' }], structuredContent: gbIdeas(a) } : { content: [{ type: 'text', text: 'ok' }] };
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}');
    if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); const out = run(j.params.name, j.params.arguments || {}); result = typeof out === 'string' ? { content: [{ type: 'text', text: out }] } : out; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/joingiftback\.com\/api\/mcp/.test(u)) return mcp(r, gbTools, gbRun, calls);
    if (/geocoding-api\.open-meteo|api\.open-meteo\.com\/v1\/forecast/.test(u)) { wx.push(u); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: /geocoding/.test(u) ? JSON.stringify({ results: [{ name: 'Los Angeles', latitude: 34.05, longitude: -118.24, country_code: 'US', admin1: 'California', timezone: 'America/Los_Angeles', population: 3900000 }] }) : JSON.stringify({ current: { temperature_2m: 18, weather_code: 61, wind_speed_10m: 10, relative_humidity_2m: 80, apparent_temperature: 17 }, daily: { time: ['2026-12-02', '2026-12-03'], weather_code: [61, 3], temperature_2m_max: [19, 20], temperature_2m_min: [11, 12], precipitation_probability_max: [80, 20] } }) }); }
    if (/agentdeals\.app\/mcp/.test(u)) return mcp(r, [{ name: 'search_products', description: 'compare prices', inputSchema: { type: 'object', properties: { query: S, limit: N } } }], () => JSON.stringify({ query: 'airpods pro', results: [{ title: 'AirPods Pro 3', best: { price: 199, merchant: 'Amazon' } }] }), deals);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      const last = body.messages[body.messages.length - 1].content; answers.push(typeof last === 'string' ? last : JSON.stringify(last));
      log.push('polli'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(reply) }); }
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
  // ---------- part 1: Gift ideas ----------
  const a = await addConn('Gift ideas');
  check('Gift ideas is in Add more with a plain description', /Gift ideas for anyone on your list/.test(a.row) && /GiftBack/.test(a.row), a.row);
  check('one tap adds it (no key)', /✅/.test(a.m), a.m);
  await addConn('AgentDeals'); await addConn('Group links');
  const one = async q => { const k0 = calls.length, d0 = deals.length, r = await ask(q); return { r, c: calls.slice(k0)[0], n: calls.length - k0, d: deals.length - d0 }; };
  let x = await one('what should i get my dad for christmas, he likes golf, under $50');
  check('"…get my dad for christmas, he likes golf, under $50" → find_gift_ideas {dad who likes golf, maxPrice 50}', x.c && x.c.name === 'find_gift_ideas' && x.c.arguments.query === 'dad who likes golf' && x.c.arguments.maxPrice === 50, x.c);
  check('…straight there: no "which tool?" brain call, AgentDeals not asked', !x.r.calls.includes('router') && x.d === 0, [x.r.calls, x.d]);
  check('…clean card: products with price and store', /^🎀 Gift ideas for dad who likes golf, under \$50/.test(x.r.card.trim()) && /Callaway Golf Starter Gift Set: \$19\.94 at Walmart/.test(x.r.card) && /Personalized Golf Gift Box Set: \$20\.49 at Etsy/.test(x.r.card), x.r.card);
  check('…store links without the tracking redirect or affiliate tag', /https:\/\/www\.walmart\.com\/search\?q=Callaway%20Golf/.test(x.r.card) && !/viglink|giftbackai/.test(x.r.card), x.r.card);
  const last = answers[answers.length - 1] || '';
  check('…the brain gets the tidy data (prices, stores, links), not the long text with tracking links', /Callaway Golf Starter Gift Set/.test(last) && /19\.94/.test(last) && !/viglink|wishlistUrl|imageUrl|\(long markdown/.test(last), last.slice(0, 400));
  console.log('TIMING gift card in', x.r.cardMs, 'ms, answer done in', x.r.ms, 'ms');
  const want = [['stocking stuffers under $15', { query: 'stocking stuffers', maxPrice: 15 }], ['gift for a 10 year old who loves minecraft', { query: 'minecraft', age: 'kids-9-12' }], ['any gift ideas for my girlfriend', { query: 'for her' }], ['christmas gift for my boss under 30 bucks', { query: 'for boss', maxPrice: 30 }], ['what can i get my brother who is into fishing', { query: 'brother who likes fishing' }], ['presents for my 3 year old nephew', { query: 'toddler', age: 'kids-0-4' }], ['good gifts for a coffee lover', { query: 'coffee' }]];
  for (const [q, w] of want) { x = await one(q); check(`"${q}" → find_gift_ideas ${JSON.stringify(w)}`, x.c && x.c.name === 'find_gift_ideas' && Object.entries(w).every(([k, v]) => x.c.arguments[k] === v) && !x.r.calls.includes('router'), x.c); }
  x = await one('cheapest airpods pro');
  check('"cheapest airpods pro" still goes to AgentDeals, not Gift ideas', !x.c && x.d === 1, [x.c, x.d]);
  const nGift = () => calls.filter(c => c.name === 'find_gift_ideas').length; let g0 = nGift();
  await ask('make a secret santa for me, Mom, Dad and Ana, $30 limit');
  check('"make a secret santa for me, Mom, Dad and Ana" is left to Group links, not gift ideas', nGift() === g0, calls.slice(-1)[0]);
  for (const q of ['write a thank you note for a gift', 'how much is my gift card balance', 'is it rude to regift', 'what should i get for dinner', 'how do i wrap a gift', 'make a christmas card for my mom', 'what is the gift of the magi about']) { const k0 = calls.filter(c => c.name === 'find_gift_ideas').length; await ask(q); check(`"${q}" does not look up gift ideas`, calls.filter(c => c.name === 'find_gift_ideas').length === k0); }
  // ---------- part 2: weather only when it's really about the weather ----------
  for (const q of ['a haiku about a sunny beach', 'make me a rainy day playlist', 'describe a thunderstorm', 'how do you say snow in french', 'explain how rain forms', 'what causes thunderstorms', 'tell me a joke about the weather']) { const w0 = wx.length, r = await ask(q); check(`"${q}" does not fetch the forecast`, wx.length === w0 && !r.calls.includes('rewrite'), [wx.slice(w0), r.calls]); }
  for (const q of ['weather in chicago', 'do i need a jacket tonight', 'is it going to rain tomorrow in LA', 'write a poem about today\'s weather']) { const w0 = wx.length; await ask(q); check(`"${q}" still checks the weather`, wx.length > w0, wx.length - w0); }
  await ask('is AA100 on time');
  const w0 = wx.length, ru = await ask('should i bring an umbrella today');
  check('"should i bring an umbrella today" (after a flight question) checks the weather right away, no "what do you mean?" rewrite call', wx.length > w0 && !ru.calls.includes('rewrite'), [wx.length - w0, ru.calls]);
  // ---------- part 3: a drafted text is one quote block with a Copy button ----------
  reply = "Here's one you can send:\n\n> Hi [Landlord's name], there's a leak under the sink.\n> Could you send someone this week?\n>\n> Thanks,\n> Kevin\n\nShort quote: > ok";
  await ask('help me write a text to my landlord about a leak under the sink');
  const q3 = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const bq = L.querySelectorAll('.ans blockquote'); const d = L.querySelector('.ans blockquote.draft'); return { n: bq.length, draft: !!d, ps: d ? d.querySelectorAll('p').length : 0, br: d ? d.querySelectorAll('br').length : 0, btn: !!(d && d.querySelector('button[data-copyq]')), text: d ? d.innerText : '' }; });
  check('the drafted text is ONE quote block (not one per line) with its 2 paragraphs and line breaks', q3.n === 1 && q3.draft && q3.ps === 2 && q3.br === 2, q3);
  check('…with a Copy button', q3.btn, q3);
  await pg.evaluate(() => { window.__copied = ''; navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; [...document.querySelectorAll('.bot')].pop().querySelector('[data-copyq]').click(); });
  await delay(200);
  const copied = await pg.evaluate(() => window.__copied);
  check('…Copy copies just the message (not the lead-in, not the word "Copy")', copied === "Hi [Landlord's name], there's a leak under the sink.\nCould you send someone this week?\n\nThanks,\nKevin", copied);
  reply = '> a short quote';
  await ask('quote of the day');
  check('a short one-line quote stays a plain quote (no Copy button)', await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); return !!L.querySelector('.ans blockquote') && !L.querySelector('.ans blockquote.draft'); }));
  console.log(`\n${fails ? 'FAILS: ' + fails : 'PASS'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
