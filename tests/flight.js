// 3.29.0: Flight status connector (Airportia, free, no key) + the "no hello needed" fast path for connectors that keep no session.
// Part 1: "is AA100 on time" / "LAX departures" go straight to the right Airportia tool (no "which tool?" brain call), clean card,
// and flight PRICE questions still go to Kiwi.com, not Flight status. Part 2: after OMEGA is reopened, the first connector call
// is 1 trip (tools/call) instead of 4 (initialize, initialized, tools/list, tools/call), and a server that DOES need the hello
// still works (OMEGA falls back by itself). Every mocked trip takes 300 ms, like a phone on cell data. Everything is mocked.
// Run: node flight.js http://localhost:8766/index.html      (OLD=1 node flight.js <old site> prints the old version's numbers)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-flight' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], calls = [], kiwi = [], trips = []; let strict = false, inited = false; const RTT = 300;
  const S = { type: 'string' };
  const apTools = [{ name: 'flight_status', description: 'Live status of a flight by its number', inputSchema: { type: 'object', properties: { flight_number: S, date: S }, required: ['flight_number'], additionalProperties: false } },
    { name: 'airport_board', description: 'Departures or arrivals board of an airport', inputSchema: { type: 'object', properties: { airport: S, direction: { type: 'string', enum: ['departures', 'arrivals'] } }, required: ['airport'], additionalProperties: false } },
    { name: 'route_flights', description: 'Flights between two airports', inputSchema: { type: 'object', properties: { from: S, to: S } } },
    { name: 'search', description: 'Finds airports, airlines and flights', inputSchema: { type: 'object', properties: { query: S } } }];
  const apRun = (n, a) => n === 'flight_status' ? `${a.flight_number} American Airlines, New York (JFK) to London (LHR)\nStatus: En-Route, Arriving in 4h11'\nDeparts New York (JFK): scheduled Tue 1 Dec 18:25, actual 19:12, terminal 8, gate 12 (local time)\nArrives London Heathrow (LHR): scheduled Wed 2 Dec 06:20, terminal 3, gate 27 (local time)\nDetails and live map on Airportia.com: https://www.airportia.com/flights/aa100/new-york/london/?utm_source=mcp&utm_medium=app`
    : n === 'airport_board' ? `Los Angeles International Airport (LAX), ${a.direction || 'departures'} near now: 20 flights, 5 delayed, 1 cancelled.\n17:35 AC 790 to Toronto (YYZ), Air Canada: Cancelled\n17:45 WN 2554 to Denver (DEN), Southwest Airlines: Delayed 1h34'` : 'ok';
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); trips.push(j.method); await delay(RTT);
    if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    if (strict && j.method !== 'initialize' && !inited) return r.respond({ status: 400, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, error: { code: -32000, message: 'Bad Request: Mcp-Session-Id header is required' } }) });
    let result = {}, hd = H; if (j.method === 'initialize') { result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } }; if (strict) { inited = true; hd = { ...H, 'mcp-session-id': 'sess-1' }; } }
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name, j.params.arguments || {}) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: hd, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/airportia\.com\/mcp/.test(u)) return mcp(r, apTools, apRun, calls);
    if (/whatsdownnow\.com\/mcp/.test(u)) return mcp(r, [{ name: 'get_status', description: 'is it down status', inputSchema: { type: 'object', properties: { slug: S } } }], () => JSON.stringify({ name: 'Discord', verdict: 'up', official: { text: 'All systems operational', level: 'ok' } }), []);
    if (/mcp\.kiwi\.com/.test(u)) return mcp(r, [{ name: 'search-flight', description: 'search flights prices', inputSchema: { type: 'object', properties: { flyFrom: S, flyTo: S } } }], () => JSON.stringify({ itineraries: [] }), kiwi);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); const want = /flights? to miami/i.test(JSON.stringify(body.messages)) && kiwi; return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(want ? '{"calls":[]}' : '{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('polli'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Your flight is on its way.') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' });
    r.continue(); });
  const open = async () => { await pg.goto(process.argv[2]); await delay(4500); await pg.evaluate(() => { window.__omegaNoMemory = 1; }); };
  await open();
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
  const NEW = !process.env.OLD;
  if (NEW) {
    // ---------- part 1: Flight status ----------
    const a = await addConn('Flight status');
    check('Flight status is in Add more with a plain description', /Is my flight on time\?/.test(a.row) && /Airportia/.test(a.row), a.row);
    check('one tap adds it (no key)', /✅/.test(a.m), a.m);
    await addConn('Kiwi.com');
    let k0 = calls.length, r = await ask('is AA100 on time');
    check('"is AA100 on time" → flight_status {flight_number: "AA 100"}', calls.slice(k0)[0] && calls.slice(k0)[0].name === 'flight_status' && calls.slice(k0)[0].arguments.flight_number === 'AA 100', calls.slice(k0));
    check('…straight there: no "which tool?" brain call', !r.calls.includes('router'), r.calls);
    check('…clean card: status, gates, no tracking junk in the link', /^🛫 AA 100/.test(r.card.trim()) && /gate 12/.test(r.card) && /En-Route/.test(r.card) && !/utm_/.test(r.card), r.card);
    k0 = calls.length; await ask('has ua 920 landed yet');
    check('"has ua 920 landed yet" → UA 920', calls.slice(k0)[0] && calls.slice(k0)[0].arguments.flight_number === 'UA 920', calls.slice(k0));
    k0 = calls.length; await ask('what gate is AS 350 at LAX');
    check('"what gate is AS 350 at LAX" → AS 350 (Alaska, not the word "as")', calls.slice(k0)[0] && calls.slice(k0)[0].arguments.flight_number === 'AS 350', calls.slice(k0));
    k0 = calls.length; r = await ask('LAX departures');
    check('"LAX departures" → airport_board {LAX, departures}', calls.slice(k0)[0] && calls.slice(k0)[0].name === 'airport_board' && calls.slice(k0)[0].arguments.airport === 'LAX' && calls.slice(k0)[0].arguments.direction === 'departures', calls.slice(k0));
    check('…card shows the board with delays', /5 delayed/.test(r.card) && /Cancelled/.test(r.card), r.card);
    k0 = calls.length; await ask('arrivals at heathrow right now');
    check('"arrivals at heathrow right now" → airport_board {heathrow, arrivals}', calls.slice(k0)[0] && calls.slice(k0)[0].name === 'airport_board' && /heathrow/i.test(calls.slice(k0)[0].arguments.airport) && calls.slice(k0)[0].arguments.direction === 'arrivals', calls.slice(k0));
    for (const q of ['cheapest flights to miami next friday', 'my flight is at 5 pm and I am nervous', 'is level 5 down', 'what happened in 2026', 'is it 350 degrees for cookies']) { k0 = calls.length; await ask(q); check(`"${q}" does not call Flight status`, calls.length === k0, calls.slice(k0)); }
  } else { await addConn('Kiwi.com'); await addConn('Flight status'); }
  await addConn('Is it down?');
  // ---------- part 2: reopen OMEGA, the first connector call ----------
  await open();
  { const t1 = trips.length, rd = await ask('is discord down'); const tr = trips.slice(t1);
    console.log(`TIMING first "is discord down" after reopening: ${tr.length} trips (${tr.join(', ')}), card in ${rd.cardMs} ms`);
    if (NEW) check('Is it down? after reopening: 1 trip too', tr.length === 1 && /Discord is up/.test(rd.card), [tr, rd.card]); }
  let t0 = trips.length, r = await ask('is DL15 on time');
  const first = trips.slice(t0);
  console.log(`TIMING first flight question after reopening: ${first.length} trips (${first.join(', ')}), card in ${r.cardMs} ms, done in ${r.ms} ms`);
  if (NEW) {
    check('after reopening, the first connector call is 1 trip (no hello needed)', first.length === 1 && first[0] === 'tools/call', first);
    check('…and the card still shows', /DL 15/.test(r.card), r.card);
    t0 = trips.length; await ask('is BA117 delayed'); check('2nd question: still 1 trip', trips.length - t0 === 1, trips.slice(t0));
    // a server that needs the hello: OMEGA falls back by itself
    strict = true; inited = false; await open();
    t0 = trips.length; r = await ask('is AA100 on time');
    check('a server that needs a session: OMEGA says hello by itself and still answers', /AA 100/.test(r.card) && trips.slice(t0).includes('initialize') && trips.slice(t0).filter(x => x === 'tools/call').length === 2, trips.slice(t0));
    const nosid = await pg.evaluate(() => (JSON.parse(localStorage.getItem('omega.settings') || localStorage.getItem('settings') || '{}').plugins || { conn: [] }).conn.find(c => c.name === 'Flight status'));
    check('…and remembers it needs the hello (no fast try next time)', nosid ? !nosid.nosid : true, nosid);
    inited = false; await open(); t0 = trips.length; await ask('is UA920 on time');
    check('…next time it goes hello first (no failed trip)', trips.slice(t0)[0] === 'initialize' && !trips.slice(t0).includes(undefined), trips.slice(t0));
  }
  console.log(`\n${NEW ? (fails ? 'FAILS: ' + fails : 'PASS') : 'OLD measured'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
