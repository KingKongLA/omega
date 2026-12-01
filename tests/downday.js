// 3.27.0: "Is it down?" connector (WhatsDownNow), "On this day" plug-in (Wikipedia), menus dropped from pages OMEGA reads,
// and nested lists in answers (like Claude's). Everything is mocked. Run: node downday.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-downday' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const log = [], downCalls = [], wiki = [], prompts = []; let answer = 'Main free cloud answer.';
  const S = { type: 'string' };
  const downTools = ['get_status', 'list_services', 'check_stack', 'create_alert_stack', 'get_alert_stack', 'update_alert_stack', 'send_test_alert', 'rotate_alert_stack_key', 'delete_alert_stack', 'list_incidents', 'request_service', 'get_ai_fallback', 'report_issue']
    .map(n => ({ name: n, description: n.replace(/_/g, ' '), inputSchema: { type: 'object', properties: { slug: S } } }));
  const status = slug => slug === 'psn' ? { slug: 'playstation-network', name: 'PlayStation Network', category: 'Gaming', verdict: 'down', summary: 'Official: major outage', official: { level: 'major', text: 'some services are down', affected: [{ name: 'Gaming and Social' }] }, user_reports_last_hour: 41, checked_at: '2026-12-01T20:00:00Z', status_url: 'https://whatsdownnow.com/status/playstation-network' }
    : { slug, name: slug[0].toUpperCase() + slug.slice(1), category: 'Social & Streaming', verdict: 'up', official: { level: 'unknown', text: 'no public status feed', affected: [] }, user_reports_last_hour: 0, checked_at: '2026-12-01T20:00:00Z', status_url: 'https://whatsdownnow.com/status/' + slug };
  const mcp = (r, tools, run, calls) => { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
    let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } };
    else if (j.method === 'tools/list') result = { tools };
    else if (j.method === 'tools/call') { calls.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name, j.params.arguments || {}) }] }; }
    return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); };
  const ev = (y, t, page) => ({ year: y, text: t, pages: [{ title: page, normalizedtitle: page.replace(/_/g, ' '), content_urls: { mobile: { page: 'https://en.m.wikipedia.org/wiki/' + page } } }] });
  const menu = ['Home', 'News', 'Sport', 'Business', 'Weather', 'Video', 'Live', 'Podcasts', 'Shop', 'Newsletters', 'Contact', 'About us'].map(x => `*   [${x}](https://example.com/${x.toLowerCase().replace(/ /g, '-')}?utm_source=nav&ref=menu)`).join('\n');
  const pageMd = `Title: Example News\n\nURL Source: https://example.com/\n\nMarkdown Content:\n[Skip to content](https://example.com/#main)\n\nSearch\n\n${menu}\n\n${menu}\n\n${menu}\n\n${menu}\n\n${menu}\n\n${menu}\n\n${menu}\n\n${menu}\n\n` + Array.from({ length: 12 }, (_, i) => `*   [Section ${i}](https://example.com/s${i})`).join('\n') + `\n\n## [Giant squid filmed in the deep sea for the first time near Hawaii](https://example.com/story/squid?utm_campaign=home)\n\nScientists on a research ship filmed a giant squid 900 meters down, the first video of one alive in the wild near Hawaii.\n\n## [City opens three new parks this weekend](https://example.com/story/parks)\n\nThe parks have playgrounds, a dog run and free yoga on Saturday mornings.\n`;
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/whatsdownnow\.com/.test(u)) return mcp(r, downTools, (n, a) => JSON.stringify(n === 'get_status' ? status(a.slug) : { services: [] }, null, 2), downCalls);
    if (/api\.wikimedia\.org\/feed\/v1\/wikipedia\/en\/onthisday/.test(u)) { wiki.push(u.split('onthisday/')[1]); const kind = u.split('onthisday/')[1].split('/')[0];
      const body = kind === 'births' ? { births: [ev(2008, 'Malia Obama, American screenwriter', 'Malia_Obama'), ev(1995, 'Post Malone, American rapper and singer', 'Post_Malone'), ev(1927, 'Neil Simon, American playwright', 'Neil_Simon'), ev(1990, 'Some Person, Canadian actor', 'Some_Person'), ev(2012, 'A Kid, American child actor', 'A_Kid')] }
        : kind === 'deaths' ? { deaths: [ev(2001, 'Someone, American singer', 'Someone')] }
        : { selected: [ev(1776, 'The Continental Congress adopted the Declaration of Independence.', 'United_States_Declaration_of_Independence'), ev(1997, 'NASA\'s Pathfinder space probe landed on the surface of Mars.', 'Mars_Pathfinder'), ev(1946, 'The Philippines became independent from the United States.', 'Treaty_of_Manila')] };
      return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(body) }); }
    if (/r\.jina\.ai\/https:\/\/example\.com/.test(u)) { log.push('jina'); return r.respond({ status: 200, contentType: 'text/plain', headers: H, body: pageMd }); }
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      log.push('polli'); prompts.push(body.messages.map(m => typeof m.content === 'string' ? m.content : JSON.stringify(m.content)).join('\n'));
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(answer) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  await pg.evaluate(() => { window.__omegaNoMemory = 1; });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = log.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await new Promise(r => setTimeout(r, 200));
    while (Date.now() - t0 < 60000) { if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await new Promise(r => setTimeout(r, 50)); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, html: L.querySelector('.ans').innerHTML, card: lv && !lv.hidden ? lv.textContent : '' }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0 }; };

  // 1. Is it down?: in "Add more", one tap to add (no key)
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
  const row = await pg.evaluate(() => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === 'Is it down?'); return r ? r.textContent : ''; });
  check('"Is it down?" is in Add more with a plain description', /280 apps/.test(row), row);
  await pg.evaluate(() => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === 'Is it down?').querySelector('button').click());
  let m = ''; for (let i = 0; i < 40; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await new Promise(r => setTimeout(r, 250)); }
  check('one tap adds Is it down? (no key)', /✅/.test(m), m);
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());

  let k0 = downCalls.length, r = await ask('is psn down right now?');
  let c = downCalls.slice(k0)[0];
  check('"is psn down right now?" → get_status {slug: psn}', c && c.name === 'get_status' && c.arguments.slug === 'psn', downCalls.slice(k0));
  check('…straight there: no extra "which tool?" brain call', !r.calls.includes('router'), r.calls);
  check('…card says it is down, with the official status and user reports', /🔴 PlayStation Network is down/.test(r.card) && /some services are down \(affected: Gaming and Social\)/.test(r.card) && /41 user reports/.test(r.card), r.card);
  console.log('TIMING is psn down:', r.ms, 'ms, brain calls:', r.calls.length);
  k0 = downCalls.length; r = await ask('is it just me or is instagram down');
  c = downCalls.slice(k0)[0];
  check('"is it just me or is instagram down" → instagram', c && c.arguments.slug === 'instagram', downCalls.slice(k0));
  check('…up: says so and what to try', /🟢 Instagram is up and working/.test(r.card) && /Wi-Fi/.test(r.card), r.card);
  for (const q of ['calm down bro', 'is the stock market down today', 'are you down to play later', 'why is my wifi not working']) { k0 = downCalls.length; await ask(q); check(`"${q}" does not call Is it down?`, downCalls.length === k0, downCalls.slice(k0)); }
  // the Fortnite plug-in no longer answers "is fortnite down" with the item shop
  k0 = downCalls.length; r = await ask('is fortnite down');
  check('"is fortnite down" → Is it down? (not the Fortnite shop)', downCalls.slice(k0).some(x => x.arguments.slug === 'fortnite') && !/item shop|V-Bucks/i.test(r.card), r.card);

  // 2. On this day (plug-in, already on)
  let w0 = wiki.length; r = await ask('who was born on july 4');
  check('"who was born on july 4" → Wikipedia births for 07/04', wiki.slice(w0).includes('births/07/04'), wiki.slice(w0));
  check('…card: grown-up Americans first, newest first, no kids', /Born on July 4/.test(r.card) && /1995: Post Malone/.test(r.card) && r.card.indexOf('2008: Malia') < r.card.indexOf('1995: Post') && !/A Kid/.test(r.card), r.card);
  w0 = wiki.length; r = await ask('what happened on this day in history');
  const now = new Date(), mmdd = String(now.getMonth() + 1).padStart(2, '0') + '/' + String(now.getDate()).padStart(2, '0');
  check('"what happened on this day in history" → today\'s events', wiki.slice(w0).includes('selected/' + mmdd), wiki.slice(w0));
  check('…card lists events, newest first', /1997: NASA's Pathfinder/.test(r.card) && r.card.indexOf('1997') < r.card.indexOf('1776'), r.card);
  w0 = wiki.length; await ask('what happened today'); await ask('i was born on july 4'); await ask('what happened on july 4 1776');
  check('news / personal / exact-year questions do not use On this day', wiki.length === w0, wiki.slice(w0));

  // 3. reading a page: menus are dropped before OMEGA clips it, so the real stories fit
  let p0 = prompts.length; r = await ask('go to example.com');
  const pr = prompts.slice(p0).join('\n');
  check('page read through the reader', r.calls.includes('jina'), r.calls);
  check('…the brain gets the real stories (squid + parks)', /Giant squid filmed/.test(pr) && /three new parks/.test(pr), pr.slice(0, 600));
  check('…and not the menus or tracking links', !/\[Newsletters\]/.test(pr) && !/utm_/.test(pr) && !/Section 7/.test(pr), pr.slice(0, 900));

  // 4. nested lists in answers stay nested (an indented "- sub" under "1. step")
  answer = 'Here\'s how:\n\n1. **Open Settings**\n   - Tap your name\n   - Tap iCloud\n2. Turn on backup\n   It runs at night.\n3. Done';
  r = await ask('how do i back up my iphone');
  const nest = await pg.evaluate(() => { const A = [...document.querySelectorAll('.bot')].pop().querySelector('.ans'); return { ol: A.querySelectorAll('ol').length, sub: A.querySelectorAll('ol > li > ul > li').length, li: A.querySelectorAll('ol > li').length, cont: /Turn on backup\s*It runs at night/.test(A.querySelector('ol').innerText) }; });
  check('nested list: one numbered list of 3 steps with 2 sub-bullets under step 1', nest.ol === 1 && nest.li === 3 && nest.sub === 2, nest);
  check('…an indented line under a step stays in that step', nest.cont, nest);
  answer = 'Main free cloud answer.';

  r = await ask('what can you do');
  check('"what can you do" mentions Is it down? and On this day', /Is it down\?/.test(r.a) && /on this day/i.test(r.a), r.a.slice(0, 300));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
