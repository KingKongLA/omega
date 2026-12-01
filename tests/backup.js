// 3.25.0: free backup brains (ch.at, LLM7) answer right away when the free cloud (Pollinations) is at its limit, instead of
// waiting and retrying; GTA 6 Guide and OutfitMaker connectors go straight to the right tool (no extra "which tool?" brain call).
// Everything is mocked. Run: node backup.js http://localhost:8766/index.html   (prints TIMING lines)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-backup' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = (t, fin = 'stop') => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: fin }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const log = []; let polliBusy = 0, polliDelay = 0, chatState = 'ok', llm7State = 'ok', chatAnswers = [];
  const gtaCalls = [], wearCalls = [], routerSys = [];
  const S = { type: 'string' };
  const gtaTools = [
    { name: 'search_gta6_guide', description: 'Search the GTA 6 guide', inputSchema: { type: 'object', properties: { query: S, type: S, limit: { type: 'integer' } }, required: ['query'] } },
    { name: 'get_gta6_entry', description: 'Get one entry', inputSchema: { type: 'object', properties: { id: S }, required: ['id'] } },
    { name: 'gta6_release_times', description: 'Release time by country', inputSchema: { type: 'object', properties: { country: S } } },
    { name: 'get_gta6_cheats', description: 'Cheat codes', inputSchema: { type: 'object', properties: { query: S } } },
    { name: 'get_gta6_safe_codes', description: 'Safe codes', inputSchema: { type: 'object', properties: { location: S } } }];
  const gtaResult = (n, a) => n === 'get_gta6_cheats' ? { count: 61, cheats: [{ name: 'Max Ammo', unlock: '25 bronze shooting range medals', sequence: 'Down, Up, Right, Down, Left, Left, Up, Up, Down, Left' }, { name: 'Infinite Ammo', unlock: '25 silver shooting range medals', sequence: 'Down, Up, Right, Down, Left, Left, Up, Down, Down, Down' }] }
    : n === 'get_gta6_safe_codes' ? { count: 24, safes: [{ title: 'Abandoned laundromat wall safe code (62412)', summary: 'The abandoned laundromat northwest of Belville opens from the roof.', url: 'https://tipline.brainy.ae/gta-6/activity/safe-code-abandoned-laundromat/', codes: ['62412'] }] }
    : n === 'gta6_release_times' ? { game: 'Grand Theft Auto VI', date: '2026-11-19', regions: [{ country: 'New Zealand', iso: 'NZ', flag: '🇳🇿', unlock_local: 'Thu 19 Nov 2026, 00:00' }, { country: 'United States (Pacific)', iso: 'US', flag: '🇺🇸', unlock_local: 'Wed 18 Nov 2026, 21:00' }] }
    : { query: a.query, results: [{ id: 'fastest-cars', type: 'vehicle', title: 'Fastest cars and where to find them', summary: 'The Truffade Thrax, Progen Emerus, Pegassi Vitello, and Granforma Zorrusso top the speed rankings.', spoiler: false, url: 'https://tipline.brainy.ae/gta-6/vehicle/fastest-cars/' }] };
  const wearTools = [
    { name: 'what_to_wear_today', description: 'Weather-aware outfit for today or tomorrow', inputSchema: { type: 'object', properties: { city: S, occasion: S, day: { type: 'string', enum: ['today', 'tomorrow'] } } } },
    { name: 'suggest_outfit', description: 'Outfit formulas', inputSchema: { type: 'object', properties: { occasion: S }, required: ['occasion'] } },
    { name: 'about_outfitmaker', description: 'About', inputSchema: { type: 'object', properties: {} } }];
  const mcp = (r, tools, run, calls) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { calls.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name, j.params.arguments || {}) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/tipline\.brainy\.ae/.test(u)) return mcp(r, gtaTools, (n, a) => JSON.stringify(gtaResult(n, a)), gtaCalls);
    if (/outfitmaker\.ai/.test(u)) return mcp(r, wearTools, (n, a) => `${a.day === 'tomorrow' ? 'Tomorrow' : 'Weather'} in ${a.city || '?'}: 13°C in the morning up to 20°C, clear sky.\n\nTomorrow's ${a.occasion || 'casual'} formulas:\n• dark trench + knit + dark denim + leather boots\n\nStyling tip: dark colors forgive rain.\n\n(Outfits from clothes you actually own: https://outfitmaker.ai/?utm_source=mcp)`, wearCalls);
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/ch\.at\/v1/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData()); log.push('ch.at' + (body.max_tokens > 2000 ? ':BIG' : ''));
      if (chatState === 'down') return r.respond({ status: 500, headers: H, body: 'oops' });
      const last = body.messages[body.messages.length - 1].content;
      const t = chatAnswers.length ? chatAnswers.shift() : /continue/i.test(last) ? 'and that is the rest.' : 'Backup answer from ch.at.';
      return setTimeout(() => r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(t) }), 150); }
    if (/api\.llm7\.io/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData()); log.push('llm7:' + body.model);
      if (llm7State === 'quota') return r.respond({ status: 429, contentType: 'application/json', headers: H, body: JSON.stringify({ error: { message: 'Your free token allowance has been reached. Please retry in 3600 seconds.', retry_after: 3600 } }) });
      return setTimeout(() => r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Backup answer from LLM7.') }), 150); }
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { routerSys.push(sys); log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('polli' + (body.max_tokens > 2000 ? ':BIG' : ''));
      if (polliBusy > 0) { polliBusy--; return r.respond({ status: 429, contentType: 'application/json', headers: H, body: JSON.stringify({ error: { message: 'Queue full for IP. Please retry after 31s.' } }) }); }
      if (polliDelay) return void setTimeout(() => r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Main free cloud answer.') }).catch(() => { }), polliDelay); // stuck in its queue
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('Main free cloud answer.') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = log.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await new Promise(r => setTimeout(r, 200));
    while (Date.now() - t0 < 120000) { if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await new Promise(r => setTimeout(r, 50)); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, wt: (L.querySelector('.wt') || {}).textContent || '', steps: (L.querySelector('.think') || {}).textContent || '', card: lv && !lv.hidden ? lv.textContent : '' }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0 }; };

  // 1. the free cloud is at its limit ("retry after 31 s"): a backup brain answers right away
  polliBusy = 1; let r = await ask('explain how a rainbow forms');
  check('free cloud says 429: ch.at answers instead', /Backup answer from ch\.at/.test(r.a) && r.calls.join() === 'polli,ch.at', r.calls);
  check('…in about a second, not after a 31 s wait', r.ms < 4000, r.ms);
  check('…and it says which brain answered', /ch\.at/.test(r.wt + r.steps), r.wt + ' / ' + r.steps);
  console.log('TIMING free cloud busy (retry after 31 s): answer in', r.ms, 'ms');
  // 2. still cooling down: the next question goes straight to the backup (no 429 round trip)
  r = await ask('and why is the sky blue');
  check('while the free cloud cools down, the next question goes straight to the backup', r.calls.join() === 'ch.at' && /ch\.at/.test(r.a), r.calls);
  // 3. ch.at down too: LLM7 answers
  await pg.evaluate(() => location.reload()); await new Promise(r => setTimeout(r, 4000)); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  polliBusy = 1; chatState = 'down'; r = await ask('what is a black hole');
  check('free cloud busy and ch.at down: LLM7 (gpt-oss:20b) answers', /Backup answer from LLM7/.test(r.a) && r.calls.join() === 'polli,ch.at,llm7:gpt-oss:20b', r.calls);
  // 4. everything busy: the old way (keep trying the free cloud) still works, nothing lost
  await pg.evaluate(() => location.reload()); await new Promise(r => setTimeout(r, 4000)); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  polliBusy = 1; chatState = 'down'; llm7State = 'quota'; r = await ask('tell me a fun fact about owls');
  check('all backups busy: OMEGA keeps trying the free cloud and still answers', /Main free cloud answer/.test(r.a) && r.calls.filter(c => c === 'polli').length === 2, r.calls);
  chatState = 'ok'; llm7State = 'ok';
  // 5. the free cloud works: the backups are never asked
  r = await ask('what is the capital of peru');
  check('free cloud fine: only the free cloud is asked', r.calls.join() === 'polli' && /Main free cloud answer/.test(r.a), r.calls);
  // 5b. the free cloud doesn't say "busy" but sits in its queue for 30 s (seen live: 47 s): after 5 s the backup is asked too
  await pg.evaluate(() => location.reload()); await new Promise(r => setTimeout(r, 4000)); await pg.evaluate(() => { window.__omegaNoMemory = 1; }); // forget that the backups were down in step 4
  polliDelay = 30000; r = await ask('explain in 2 sentences why the sky is blue');
  check('free cloud stuck in its queue: after ~5 s the backup is asked too and answers', /Backup answer from ch\.at/.test(r.a) && r.calls.join() === 'polli,ch.at', r.calls);
  check('…answer in about 5 s instead of 30 s', r.ms > 4500 && r.ms < 9000, r.ms);
  check('…and the steps say why', /slow to start/.test(r.steps) && /answered first/.test(r.steps), r.steps);
  console.log('TIMING free cloud stuck in its queue for 30 s: answer in', r.ms, 'ms');
  polliDelay = 3000; r = await ask('name a fruit that is red');
  check('a free cloud that starts within 5 s is not doubled up (no backup call)', r.calls.join() === 'polli' && /Main free cloud/.test(r.a), r.calls);
  polliDelay = 0;
  // 6. Code mode (long apps): never sent to the capped backups
  await pg.evaluate(() => location.reload()); await new Promise(r => setTimeout(r, 4000)); await pg.evaluate(() => { window.__omegaNoMemory = 1; window.__omegaNoSelfTest = 1; document.querySelector('#codeChip').click(); });
  polliBusy = 1; r = await ask('make a snake game');
  check('Code mode: a long app is never sent to the backups (they cut long answers)', !r.calls.some(c => /ch\.at|llm7/.test(c)), r.calls);
  await pg.evaluate(() => document.querySelector('#codeChip').click());
  // 7. ch.at stops early on a long answer: OMEGA asks for the rest
  await pg.evaluate(() => location.reload()); await new Promise(r => setTimeout(r, 4000)); await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  polliBusy = 1; chatAnswers = ['Here is a long story. ' + 'The dragon flew over the hills and '.repeat(45)];
  r = await ask('write a long story about a dragon');
  check('a cut-off backup answer is continued (not left half done)', r.calls.filter(c => /ch\.at/.test(c)).length >= 2 && /that is the rest/.test(r.a), r.calls);

  // 8. GTA 6 Guide and OutfitMaker: one tap to add, then straight to the right tool
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
  for (const name of ['GTA 6 Guide', 'OutfitMaker']) {
    const has = await pg.evaluate(n => !![...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n), name);
    check(`${name} is in Add more`, has);
    await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await new Promise(r => setTimeout(r, 250)); }
    check(`one tap adds ${name} (no key)`, /✅/.test(m), m);
    await pg.evaluate(() => { document.querySelector('#connMsg').textContent = ''; });
  }
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  let k0 = gtaCalls.length; r = await ask('gta 6 cheats for ammo');
  check('"gta 6 cheats for ammo" → get_gta6_cheats {query: ammo}', gtaCalls.slice(k0).some(c => c.name === 'get_gta6_cheats' && c.arguments.query === 'ammo'), gtaCalls.slice(k0));
  check('…straight there: no extra "which tool?" brain call', !r.calls.includes('router'), r.calls);
  check('…card lists the cheat and its button sequence', /Max Ammo: Down, Up, Right, Down, Left, Left, Up, Up, Down, Left \(unlock: 25 bronze shooting range medals\)/.test(r.card), r.card);
  console.log('TIMING GTA 6 cheats answer:', r.ms, 'ms, brain calls:', r.calls.length);
  k0 = gtaCalls.length; r = await ask('any safe codes in gta 6?');
  check('safe codes → get_gta6_safe_codes', gtaCalls.slice(k0).some(c => c.name === 'get_gta6_safe_codes'), gtaCalls.slice(k0));
  check('…card shows the code', /62412: The abandoned laundromat/.test(r.card), r.card);
  k0 = gtaCalls.length; r = await ask('where do i find the fastest car in gta 6');
  const sc = gtaCalls.slice(k0).find(c => c.name === 'search_gta6_guide');
  check('questions → search_gta6_guide with the key words', sc && /fastest car/.test(sc.arguments.query) && !/gta|where/.test(sc.arguments.query), sc);
  check('…card shows the guide answer', /Truffade Thrax/.test(r.card), r.card);
  k0 = gtaCalls.length; r = await ask('what time did gta 6 come out');
  check('release time → gta6_release_times, US first', gtaCalls.slice(k0).some(c => c.name === 'gta6_release_times') && /United States \(Pacific\): Wed 18 Nov 2026, 21:00/.test(r.card), r.card);
  k0 = gtaCalls.length; await ask('i watched a movie about cars today');
  check('normal chat does not call the GTA guide', gtaCalls.length === k0);
  let w0 = wearCalls.length; r = await ask('what should i wear tomorrow for a date in chicago');
  const wc = wearCalls.slice(w0)[0];
  check('"what should i wear tomorrow for a date in chicago" → what_to_wear_today', wc && wc.name === 'what_to_wear_today' && wc.arguments.city === 'chicago' && wc.arguments.occasion === 'date' && wc.arguments.day === 'tomorrow', wc);
  check('…card in °F (with °C), without the ad line', /55°F \(13°C\)/.test(r.card) && /68°F \(20°C\)/.test(r.card) && !/clothes you actually own/.test(r.card), r.card);
  check('…no extra "which tool?" brain call', !r.calls.includes('router'), r.calls);
  w0 = wearCalls.length; await ask('i wore a red shirt yesterday lol');
  check('normal chat does not call OutfitMaker', wearCalls.length === w0);
  r = await ask('what can you do');
  check('"what can you do" mentions GTA 6 Guide and OutfitMaker', /GTA 6 Guide/.test(r.a) && /OutfitMaker/.test(r.a), r.a.slice(0, 200));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
