// 3.23.0: Weather alerts plug-in (National Weather Service), CoinGecko connector (trending, movers, crypto news,
// market, compare) and "warm up the brain's connection while you type". Everything is mocked.
// Run: node alertscoin.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-alertscoin' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const J = (r, o) => r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(o) });
  const prompts = [], routerSys = [], calls = [], nws = []; let routerBroken = 0;
  const S = { type: 'string' };
  const cgTools = [
    { name: 'get-trending', description: 'Get the coins trending on Coingecko in the last 24 hours', inputSchema: { type: 'object', properties: {} } },
    { name: 'get-top-gainers-losers', description: 'Top gaining and losing coins over a time window', inputSchema: { type: 'object', properties: { duration: { type: 'string', enum: ['1h', '24h', '7d'] } } } },
    { name: 'get-crypto-news', description: 'Recent crypto news headlines', inputSchema: { type: 'object', properties: { coinId: S, limit: { type: 'integer' } } } },
    { name: 'get-global-market', description: 'Snapshot of the overall crypto market', inputSchema: { type: 'object', properties: {} } },
    { name: 'compare-coins', description: 'Compare 2-4 coins side by side', inputSchema: { type: 'object', properties: { ids: { type: 'array', items: S } }, required: ['ids'] } },
    { name: 'search-coins', description: 'Deprecated search', inputSchema: { type: 'object', properties: { query: S } } },
    { name: 'send_feedback', description: 'Records feedback', inputSchema: { type: 'object', properties: { content: S } } }];
  const img = 'https://coin-images.coingecko.com/x.png';
  const cgResult = (n, a) => n === 'get-trending' ? { coins: [{ id: 'pudgy-penguins', symbol: 'pengu', name: 'Pudgy Penguins', image: img, marketCapRank: 90, price: 0.0123, priceChangePercentage24h: 12.34 }, { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', image: img, marketCapRank: 1, price: 60686, priceChangePercentage24h: -1.5 }] }
    : n === 'get-top-gainers-losers' ? { duration: a.duration || '24h', topGainers: [{ id: 'river', symbol: 'river', name: 'River', image: img, marketCapRank: 409, price: 1.168, changePct: 119.5 }], topLosers: [{ id: 'dud', symbol: 'dud', name: 'Dud Coin', image: img, marketCapRank: 500, price: 0.5, changePct: -40.2 }] }
    : n === 'get-crypto-news' ? { articles: [{ title: 'Test crypto headline', url: 'https://news.test/a', source: 'Crypto.news', postedAt: '2026-12-01T07:48:44Z' }] }
    : n === 'get-global-market' ? { totalMarketCapUsd: 2078391593050, marketCapChangePercentage24hUsd: -1.81, btcDominancePct: 58.6, coins: [{ id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', image: img, currentPrice: 60686, priceChangePercentage24h: 1.55 }] }
    : n === 'compare-coins' ? { coins: (a.ids || []).map((id, i) => ({ id, symbol: id.slice(0, 3), name: id[0].toUpperCase() + id.slice(1), image: img, currentPrice: i ? 1704.2 : 60648, marketCap: i ? 2e11 : 1.22e12, marketCapRank: i + 1, priceChangePercentage24h: 1.5, priceChangePercentage7d: 0.2, priceChangePercentage30d: -22.3, sparkline7d: [1, 2, 3] })) } : {};
  const alerts = { features: [{ properties: { event: 'Wind Advisory', severity: 'Moderate', status: 'Actual', ends: '2026-12-01T15:00:00Z', description: '* WHAT...Northeast winds 20 to 30 mph with gusts up to 50 mph.\n\n* WHERE...Los Angeles County.\n\n* WHEN...Until 7 AM PST Monday.', instruction: 'Use extra caution when driving.' } },
    { properties: { event: 'Flood Watch', severity: 'Severe', status: 'Actual', ends: '2026-12-02T06:00:00Z', description: '* WHAT...Flash flooding caused by excessive rainfall is possible.\n\n* WHERE...Los Angeles.', instruction: 'Monitor later forecasts.' } },
    { properties: { event: 'Wind Advisory', severity: 'Moderate', status: 'Actual', ends: '2026-12-01T15:00:00Z', description: 'duplicate zone' } }] };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/mcp\.coingecko\.com/.test(u)) { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
      const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
      let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'coingecko-mcp-app', version: '1' } };
      else if (j.method === 'tools/list') result = { tools: cgTools };
      else if (j.method === 'tools/call') { calls.push(j.params); result = { content: [{ type: 'text', text: JSON.stringify(cgResult(j.params.name, j.params.arguments || {}), null, 2) }] }; }
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: 'event: message\ndata: ' + JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) + '\n\n' }); }
    if (/api\.weather\.gov\/alerts/.test(u)) { nws.push(u); return J(r, /34\.05/.test(u) ? alerts : { features: [] }); }
    if (/geocoding-api\.open-meteo\.com/.test(u)) { const n = decodeURIComponent((u.match(/name=([^&]+)/) || [])[1] || ''); return J(r, { results: [/tokyo/i.test(n) ? { name: 'Tokyo', latitude: 35.68, longitude: 139.69, admin1: 'Tokyo', country_code: 'JP', population: 9e6 } : /denver/i.test(n) ? { name: 'Denver', latitude: 39.74, longitude: -104.99, admin1: 'Colorado', country_code: 'US', population: 7e5 } : { name: 'Los Angeles', latitude: 34.05, longitude: -118.24, admin1: 'California', country_code: 'US', population: 3.9e6 }] }); }
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools/.test(sys)) { routerSys.push(sys); if (routerBroken) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: 'data: {"error":{"message":"upstream error"}}\n\n' });
        const id = n => (sys.match(new RegExp('\\d+\\. (c:[^ ]+:' + n + ')')) || [])[1]; let c = [];
        if (/trending/i.test(last) && id('get-trending')) c = [{ id: id('get-trending'), args: {} }];
        return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(JSON.stringify({ calls: c })) }); }
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      prompts.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('ok answer') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(x).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = prompts.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await new Promise(r => setTimeout(r, 400));
    while (Date.now() - t0 < 60000) { if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await new Promise(r => setTimeout(r, 100)); }
    return prompts.slice(k).join('\n'); };
  const card = () => pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop().querySelector('.live'); return L && !L.hidden ? L.textContent : ''; });

  // 1. warm-up: the brain's address is opened before you send
  const warm0 = await pg.evaluate(() => [...document.querySelectorAll('link[rel=preconnect][data-warm]')].map(l => l.href + '|' + l.crossOrigin));
  check('warm-up on load: preconnect to the free cloud brain (CORS mode)', warm0.some(x => /text\.pollinations\.ai\/?\|anonymous/.test(x)), warm0);
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.settings') || '{}'); s.cloudKeys = ['gsk_' + 'x'.repeat(40)]; localStorage.setItem('omega.settings', JSON.stringify(s)); });
  await pg.reload(); await new Promise(r => setTimeout(r, 3000));
  await pg.evaluate(() => { const t = document.querySelector('#input'); t.value = 'h'; t.dispatchEvent(new Event('input')); });
  const warm1 = await pg.evaluate(() => [...document.querySelectorAll('link[rel=preconnect][data-warm]')].map(l => l.href));
  check('typing warms the saved key\'s brain too (Groq) and the free one', warm1.some(x => /api\.groq\.com/.test(x)) && warm1.some(x => /text\.pollinations/.test(x)), warm1);
  await pg.evaluate(() => { const t = document.querySelector('#input'); for (let i = 0; i < 20; i++) { t.value += 'a'; t.dispatchEvent(new Event('input')); } });
  const warm2 = await pg.evaluate(() => document.querySelectorAll('link[rel=preconnect][data-warm]').length);
  check('typing fast does not pile up links (at most once per 15 s)', warm2 === warm1.length, warm2 + ' vs ' + warm1.length);
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.settings') || '{}'); s.cloudKeys = []; localStorage.setItem('omega.settings', JSON.stringify(s)); });
  await pg.reload(); await new Promise(r => setTimeout(r, 4000));

  // 2. Weather alerts plug-in is on, in the sheet
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
  const on = await pg.evaluate(() => [...document.querySelectorAll('#plugMine .plugrow')].filter(r => r.querySelector('input[data-plug]')).map(r => r.querySelector('b').textContent + '=' + r.querySelector('input[data-plug]').checked).join('|'));
  check('Weather alerts shows in Plug-ins, switched on', /Weather alerts=true/.test(on), on);
  const cat = await pg.evaluate(() => [...document.querySelectorAll('#connCatalog .plugrow')].map(r => r.querySelector('b').textContent));
  check('CoinGecko is in Add more', cat.includes('CoinGecko'), cat.join(', '));
  await pg.evaluate(() => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === 'CoinGecko').querySelector('button').click());
  let m = ''; for (let i = 0; i < 40; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await new Promise(r => setTimeout(r, 250)); }
  check('one tap adds CoinGecko (no key)', /✅/.test(m), m);
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());

  // 3. alerts
  let pr = await ask('any weather alerts in LA?'); let L = await card();
  check('alerts: card lists each alert once, worst first, with what it means', /2 weather alerts for Los Angeles, California/.test(L) && L.indexOf('Flood Watch') < L.indexOf('Wind Advisory') && (L.match(/Wind Advisory/g) || []).length === 1 && /Northeast winds 20 to 30 mph/.test(L) && /until /.test(L) && !/WHERE/.test(L), L);
  check('alerts: asks the NWS for that exact spot', nws.length === 1 && /point=34\.05\d*,-118\.24/.test(nws[0]), nws);
  check('alerts: the brain gets the official alerts + what to do', /ACTIVE WEATHER ALERTS/.test(pr) && /What to do/.test(pr) && /Monitor later forecasts/.test(pr), pr.slice(0, 300));
  await ask('is there a flood warning in denver'); L = await card();
  check('alerts: none → says so plainly', /No weather alerts for Denver/.test(L), L);
  const n0 = nws.length; await ask('any weather warnings for tokyo'); L = await card();
  check('alerts outside the US: honest, no NWS call', /only cover the US/.test(L) && nws.length === n0, L);
  await ask('my boss gave me a warning at work'); await ask('what is the weather in LA');
  check('normal chat and plain weather do not call the alerts plug-in', nws.length === n0, nws.length - n0);

  // 4. CoinGecko
  let k0 = calls.length; pr = await ask('what coins are trending today');
  check('trending: CoinGecko get-trending called', calls.slice(k0).some(c => c.name === 'get-trending'), JSON.stringify(calls.slice(k0)));
  L = await card(); check('trending: clean card', /Trending coins today[\s\S]*Pudgy Penguins \(PENGU\) \$0\.0123 \+12\.3% · rank #90/.test(L), L);
  check('trending: pictures and noise trimmed before the brain sees it', /COINGECKO CONNECTOR/.test(pr) && !/coin-images/.test(pr), pr.slice(0, 300));
  check('helper tools hidden from the brain', !routerSys.some(s => /search-coins|send_feedback/.test(s)));
  routerBroken = 1;
  k0 = calls.length; await ask('top crypto gainers this week'); let g = calls.slice(k0).find(c => c.name);
  check('busy brain: still goes to gainers/losers (7d)', g && g.name === 'get-top-gainers-losers' && g.arguments.duration === '7d', JSON.stringify(g));
  L = await card(); check('movers card: up and down', /River \(RIVER\) \$1\.17 \+119\.5%/.test(L) && /Down:[\s\S]*Dud Coin/.test(L), L);
  k0 = calls.length; await ask('bitcoin news'); g = calls.slice(k0).find(c => c.name);
  check('busy brain: bitcoin news → get-crypto-news for bitcoin', g && g.name === 'get-crypto-news' && g.arguments.coinId === 'bitcoin', JSON.stringify(g));
  check('news card', /Test crypto headline \(Crypto\.news\)/.test(await card()), await card());
  k0 = calls.length; await ask('btc vs eth'); g = calls.slice(k0).find(c => c.name);
  check('busy brain: "btc vs eth" → compare-coins bitcoin, ethereum', g && g.name === 'compare-coins' && g.arguments.ids.join() === 'bitcoin,ethereum', JSON.stringify(g));
  check('compare card', /Side by side[\s\S]*Bitcoin: \$60,648 · 24h \+1\.5% · 7d \+0\.2% · 30d -22\.3% · market cap \$1\.22T \(#1\)/.test(await card()), await card());
  k0 = calls.length; await ask('how is the crypto market doing'); g = calls.slice(k0).find(c => c.name);
  check('busy brain: market → get-global-market', g && g.name === 'get-global-market', JSON.stringify(g));
  check('market card', /total \$2\.08T \(-1\.8% in 24h\), Bitcoin dominance 58\.6%/.test(await card()), await card());
  routerBroken = 0;
  const r0 = routerSys.length; await ask('i was trending on tiktok lol');
  check('"trending on tiktok" does not force CoinGecko', !routerSys.slice(r0).some(s => /clearly asks for: CoinGecko/.test(s)));

  // 5. what can you do
  await ask('what can you do'); const wc = await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent);
  check('"what can you do" mentions weather alerts and CoinGecko', /weather alerts/.test(wc) && /CoinGecko/.test(wc), wc.slice(0, 300));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
