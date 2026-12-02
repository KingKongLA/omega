// 3.32.0: (1) Turbulence connector (Sorapuff, free, no key): "will my flight LAX to JFK tomorrow at 9am be bumpy" goes straight to
// get_flight_turbulence (no "which tool?" brain call), "is AA100 gonna be bumpy" looks the flight up on Airportia first, no false alarms.
// (2) Follow-ups that only swap the day or the place ("what about tomorrow?", "and in Chicago?") are understood right away, without the
// "standalone query" brain call (mocked at 4.6 s, the real free cloud took 4.6 and 5.3 s). (3) Code mode's self-test taps the app's
// action buttons one by one and catches buttons that do nothing (no error, nothing changes), then fixes them in the self-fix loop.
// Everything is mocked. Run: node turbulence.js http://localhost:8766/index.html   (OLD=1 node turbulence.js <old site>: old numbers)
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-turb' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => (t.match(/[\s\S]{1,40}/g) || ['']).map(x => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: x } }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], turb = [], ap = [], kiwi = [], geo = [], fc = [], prompts = []; let next = [];
  const S = { type: 'string' }, delay = ms => new Promise(r => setTimeout(r, ms));
  const turbTools = [{ name: 'get_flight_turbulence', description: 'Forecasts how bumpy a passenger flight is likely to be', inputSchema: { type: 'object', properties: { origin: S, destination: S, departure_local: S, flight_minutes: { type: 'integer' }, cruise_feet: { type: 'integer' } }, required: ['origin', 'destination', 'departure_local'], additionalProperties: false } }];
  const turbRun = a => `${a.origin} → ${a.destination}, takeoff ${a.departure_local}, about 4 h 57 min in the air (estimated). NOAA GFS run of 2026-12-02 06:00Z.\nClimb: smooth air likely above 17,000 ft.\nCruise: moderate bumps possible at times (wind shear).\nDescent: smooth air likely above 17,000 ft.\nBumpier stretches: 2 h 16 min–2 h 26 min after takeoff: moderate.\nNo warnings in force near the route.\nKeep your seat belt fastened when seated and follow your crew.`;
  const mcp = async (r, tools, run, rec) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { rec.push(j.params); result = { content: [{ type: 'text', text: run(j.params.arguments || {}, j.params.name) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', async r => { const u = r.url();
    if (/mcp\.sorapuff\.app/.test(u)) return mcp(r, turbTools, turbRun, turb);
    if (/airportia\.com\/mcp/.test(u)) return mcp(r, [{ name: 'flight_status', description: 'flight status', inputSchema: { type: 'object', properties: { flight_number: S } } }], a => `${a.flight_number} American Airlines, New York (JFK) to London (LHR)\nStatus: Landed On Time\nDeparts New York John F. Kennedy International Airport (JFK): scheduled Tue 1 Dec 18:25, actual 19:12, terminal 8, gate 12 (local time)\nArrives London Heathrow Airport (LHR): scheduled Wed 2 Dec 06:20 (local time)`, ap);
    if (/mcp\.kiwi\.com/.test(u)) return mcp(r, [{ name: 'search-flight', description: 'search flights prices', inputSchema: { type: 'object', properties: { flyFrom: S, flyTo: S } } }], () => JSON.stringify({ itineraries: [] }), kiwi);
    if (/geocoding-api\.open-meteo/.test(u)) { const n = new URL(u).searchParams.get('name'); geo.push(n); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ results: [{ name: n.replace(/\b\w/g, c => c.toUpperCase()), latitude: 34, longitude: -118, admin1: 'X', country_code: 'US', population: 100000 }] }) }); }
    if (/api\.open-meteo\.com\/v1\/forecast/.test(u)) { fc.push(Date.now()); const t = [...Array(7)].map((_, i) => new Date(Date.now() + i * 864e5).toLocaleDateString('en-CA')); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ current: { temperature_2m: 70, apparent_temperature: 70, weather_code: 0, wind_speed_10m: 5 }, daily: { time: t, weather_code: t.map(() => 0), temperature_2m_max: t.map(() => 75), temperature_2m_min: t.map(() => 55), precipitation_probability_max: t.map(() => 0) } }) }); }
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '', last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); const q = /tomorrow/.test(last) ? "what's the weather in LA tomorrow" : 'weather in Chicago tomorrow'; await delay(4600); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(q) }); }
      if (/long-term memory/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('answer'); prompts.push(typeof last === 'string' ? last : JSON.stringify(last)); const ans = next.length ? next.shift() : 'Here you go.'; return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(ans) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' });
    r.continue(); });
  await pg.goto(process.argv[2]); await delay(4500); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const ask = async q => { const k = log.length, t0 = Date.now(), fc0 = fc.length; await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await delay(150); let firstLook = 0;
    while (Date.now() - t0 < 90000) { if (!firstLook && fc.length > fc0) firstLook = fc[fc0] - t0; if (!(await busy())) break; await delay(25); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, card: lv && !lv.hidden ? lv.textContent : '', steps: (L.querySelector('.think') || {}).textContent || '', badge: [...L.querySelectorAll('.selftest')].map(x => x.textContent).join(' | '), code: (L.querySelector('.code[hidden] code') || {}).textContent || '' }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0, firstLook }; };
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    if (row) await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40 && row; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await delay(250); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  const newChat = async () => { await pg.evaluate(() => { const n = document.querySelector('#newChat'); if (n) n.click(); }); await delay(400); };
  const NEW = !process.env.OLD, p2 = n => String(n).padStart(2, '0'), dstr = (d, hh, mm = 0) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(hh)}:${p2(mm)}`;
  const today = new Date(); today.setHours(0, 0, 0, 0); const tomorrow = new Date(today.getTime() + 864e5);
  if (NEW) {
    // ---------- 1) Turbulence ----------
    const a = await addConn('Turbulence');
    check('Turbulence is in Add more with a plain description', /Will my flight be bumpy\?/.test(a.row) && /Sorapuff/.test(a.row), a.row);
    check('one tap adds it (no key)', /✅/.test(a.m), a.m);
    await addConn('Kiwi.com');
    let k0 = turb.length, r = await ask('will my flight LAX to JFK tomorrow at 9am be bumpy');
    check('"LAX to JFK tomorrow at 9am" → get_flight_turbulence {LAX, JFK, tomorrow 09:00}', turb[k0] && turb[k0].arguments.origin === 'LAX' && turb[k0].arguments.destination === 'JFK' && turb[k0].arguments.departure_local === dstr(tomorrow, 9), turb.slice(k0));
    check('…straight there: no "which tool?" brain call (Kiwi.com is on too)', !r.calls.includes('router') && kiwi.length === 0, r.calls);
    check('…clean card with climb / cruise / descent', /^🌬️ Turbulence forecast: LAX → JFK/.test(r.card.trim()) && /Cruise: moderate bumps/.test(r.card), r.card);
    const fri = new Date(today); fri.setDate(fri.getDate() + ((5 - fri.getDay() + 7) % 7));
    k0 = turb.length; await ask('turbulence to Miami on Friday');
    check('"turbulence to Miami on Friday" → from your city (LAX) to MIA, Friday at noon', turb[k0] && turb[k0].arguments.origin === 'LAX' && turb[k0].arguments.destination === 'MIA' && turb[k0].arguments.departure_local === dstr(fri, 12), turb.slice(k0));
    k0 = turb.length; await ask('bumpy flight from seattle to boston tomorrow morning?');
    check('"from seattle to boston tomorrow morning" → SEA → BOS, 08:00', turb[k0] && turb[k0].arguments.origin === 'SEA' && turb[k0].arguments.destination === 'BOS' && turb[k0].arguments.departure_local === dstr(tomorrow, 8), turb.slice(k0));
    k0 = turb.length; const a0 = ap.length; r = await ask('is AA100 gonna be bumpy');
    const nextDep = new Date(today.getFullYear(), 11, 1); nextDep.setDate(nextDep.getDate() + 1);
    check('"is AA100 gonna be bumpy" looks the flight up first (Airportia)', ap.length === a0 + 1 && ap[a0].arguments.flight_number === 'AA 100', ap.slice(a0));
    check('…then gets the turbulence for its route and time (JFK → LHR 18:25; that one landed, so the next one)', turb[k0] && turb[k0].arguments.origin === 'JFK' && turb[k0].arguments.destination === 'LHR' && turb[k0].arguments.departure_local === dstr(nextDep, 18, 25), turb.slice(k0));
    check('…no "which tool?" call and no question back', !r.calls.includes('router') && /JFK → LHR/.test(r.card), [r.calls, r.card]);
    for (const q of ['what causes turbulence', 'is turbulence dangerous', 'bumpy road to success lol', "i'm nervous about turbulence on my flight", 'cheapest flights to miami next friday']) { k0 = turb.length; const rr = await ask(q); check(`"${q}" does not call Turbulence`, turb.length === k0, turb.slice(k0)); if (/cheapest/.test(q)) check('…flight prices still go to the brain picker for Kiwi.com', rr.calls.includes('router'), rr.calls); }
  } else { await addConn('Kiwi.com'); }
  // ---------- 2) follow-ups that only swap the day or the place ----------
  await newChat();
  await ask("what's the weather in LA today");
  let g0 = geo.length, r = await ask('what about tomorrow?');
  console.log(`TIMING "what about tomorrow?": ${r.calls.filter(x => x === 'rewrite').length} rewrite brain call(s), weather looked up at ${r.firstLook} ms, done in ${r.ms} ms`);
  const tmw = r; g0 = geo.length; r = await ask('and in Chicago?');
  console.log(`TIMING "and in Chicago?": ${r.calls.filter(x => x === 'rewrite').length} rewrite brain call(s), weather looked up at ${r.firstLook} ms, done in ${r.ms} ms`);
  if (NEW) {
    check('"what about tomorrow?" is understood right away: no rewrite brain call', !tmw.calls.includes('rewrite'), tmw.calls);
    check('…as the weather in LA tomorrow', /Understood as: "what's the weather in LA tomorrow"/.test(tmw.steps), tmw.steps);
    check('…and the weather lookup starts at once (under 1.5 s, the brain rewrite took 4.6 s)', tmw.firstLook > 0 && tmw.firstLook < 1500, tmw.firstLook);
    check('"and in Chicago?" → the weather in Chicago tomorrow, no rewrite call', !r.calls.includes('rewrite') && /Understood as: "what's the weather in Chicago tomorrow"/.test(r.steps) && geo.slice(g0).some(n => /chicago/i.test(n)), [r.calls, r.steps, geo.slice(g0)]);
    check('…the brain gets the Chicago weather as live info', /LIVE INFO/.test(prompts[prompts.length - 1]) && /Chicago/.test(prompts[prompts.length - 1]), prompts[prompts.length - 1].slice(0, 300));
    r = await ask('what about the Clippers');
    check('"what about the Clippers" (not a day or a place) is not rewritten locally', !/Understood as: "what's the weather/.test(r.steps), r.steps);
    r = await ask("what's the weather in LA today");
    check('a question that stands on its own ("what\'s the weather in LA today") is not treated as a follow-up', !r.calls.includes('rewrite') && !/Understood as/.test(r.steps), [r.calls, r.steps]);
  }
  // ---------- 3) Code mode: buttons that do nothing ----------
  const dir = path.join(__dirname, 'fixtures', 'apps'), files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
  const st = {}; for (const f of files) st[f] = await pg.evaluate(c => OMEGA.selfTest(c), fs.readFileSync(path.join(dir, f), 'utf8'));
  const dead = files.filter(f => /^dead-/.test(f)), good = files.filter(f => !/^dead-/.test(f));
  const caught = dead.filter(f => (st[f].dead || []).length || st[f].errs.some(e => /^BUTTON: /.test(e))), falseAlarm = good.filter(f => (st[f].dead || []).length || st[f].errs.length);
  console.log(`TIMING dead buttons caught: ${caught.length} of ${dead.length} broken apps; false alarms: ${falseAlarm.length} of ${good.length} working apps (${good.filter(f => /^gen-/.test(f)).length} made by the real free AI)`);
  if (NEW) {
    check('every broken app is caught (button that does nothing, no error)', caught.length === dead.length, dead.filter(f => !caught.includes(f)));
    check('no false alarms on working apps (incl. real AI-made ones)', !falseAlarm.length, falseAlarm.map(f => f + ': ' + JSON.stringify(st[f].errs)));
    const games = await pg.evaluate(async () => { const g = await import('./games.js?v=' + OMEGA.version); const out = []; for (const k of ['play snake', 'play flappy bird', 'play pong', 'play breakout', 'play tic tac toe']) out.push((await OMEGA.selfTest(g.findGame(k).make())).errs.length); return out; });
    check('the 5 built-in games still pass with no errors', games.every(n => n === 0), games);
    await newChat(); await pg.evaluate(() => { if (document.querySelector('#codeChip').getAttribute('aria-pressed') !== 'true') document.querySelector('#codeChip').click(); });
    const APP = fs.readFileSync(path.join(dir, 'dead-counter.html'), 'utf8');
    next = ['Here is your tap counter.\n\n```html\n' + APP + '\n```', "The Tap button ran inc() once when the page opened instead of on each tap.\n<<<<<<< SEARCH\ndocument.getElementById('t').addEventListener('click',inc());\n=======\ndocument.getElementById('t').addEventListener('click',inc);\n>>>>>>> REPLACE"];
    const k = prompts.length; r = await ask('make a tap counter');
    const fixAsk = prompts.slice(k + 1)[0] || '';
    check('the self-test tapped the button and saw it does nothing', /Tapped 1 button: "Tap" does nothing/.test(r.steps), r.steps);
    check('…and sent it to the self-fix loop (small fix)', /tapping the "Tap" button does nothing/.test(fixAsk) && /SEARCH/.test(fixAsk), fixAsk.slice(0, 200));
    check('the app on screen is the fixed one and the badge says so', /addEventListener\('click',inc\)/.test(r.code) && /found a bug while testing and fixed it/.test(r.badge), [r.badge, r.code.slice(-200)]);
    await newChat();
    next = ['Here is your dice.\n\n```html\n' + fs.readFileSync(path.join(dir, 'dead-dice.html'), 'utf8') + '\n```', 'Changed it.\n<<<<<<< SEARCH\n#d{font-size:80px}\n=======\n#d{font-size:81px}\n>>>>>>> REPLACE'];
    r = await ask('make a dice roller');
    check('a fix that does not help: honest badge + Fix it button ("Roll" did nothing)', /it opens with no errors, but tapping "Roll" did nothing/.test(r.badge) && await pg.evaluate(() => !![...document.querySelectorAll('.selftest button')].pop()), r.badge);
    await newChat();
    next = ['Here is your counter.\n\n```html\n' + fs.readFileSync(path.join(dir, 'ok-counter.html'), 'utf8') + '\n```'];
    r = await ask('make a counter');
    check('a working app: "Tapped 1 button: it works" and the normal ✅ badge', /Tapped 1 button: it works/.test(r.steps) && /✅ OMEGA tested it/.test(r.badge), [r.steps, r.badge]);
  }
  console.log(`\n${NEW ? (fails ? 'FAILS: ' + fails : 'PASS') : 'OLD measured'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
