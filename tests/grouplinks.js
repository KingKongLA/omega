// 3.30.0: Group links connector (150ct.com, free, no key: Secret Santa, potluck sheet, "when works?" poll, split the bill),
// fewer memory calls (only messages that say something about you), casual tone for casual messages, ~~strike~~ and - [ ] checklists.
// Part 1: clear asks go straight to the right 150ct tool with the names/dates filled in (no "which tool?" brain call), the card shows the
// link to share + the private host link, and gift-IDEA questions never make a link. Part 2: requests ("make me a game") no longer start a
// background memory call; real facts ("my sister is Ana") still do. Part 3: casual tone note. Part 4: markdown. Everything is mocked.
// Run: node grouplinks.js http://localhost:8766/index.html      (OLD=1 node grouplinks.js <old site> prints the old memory-call numbers)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-group' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => { if (!/about:srcdoc/.test(e.stack || e.message)) errs.push(e.message); });
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': 'mcp-session-id' };
  const log = [], calls = [], mem = []; let answer = 'Done.';
  const S = { type: 'string' }, A = { type: 'array', items: { type: 'string' } };
  const tools = [
    { name: 'create_potluck', description: 'Make a potluck sign-up link', inputSchema: { type: 'object', properties: { title: S, date: S, dishes: A }, required: ['title', 'date'] } },
    { name: 'create_date_poll', description: 'Make a When works poll', inputSchema: { type: 'object', properties: { title: S, days: A }, required: ['days'] } },
    { name: 'create_gift_exchange', description: 'Make a Secret Santa link', inputSchema: { type: 'object', properties: { names: A, title: S, budget: S, date: S }, required: ['names'] } },
    { name: 'create_registry', description: 'Make a gift registry', inputSchema: { type: 'object', properties: { title: S, items: { type: 'array' } }, required: ['title', 'items'] } },
    { name: 'create_squares', description: 'Make a football squares grid', inputSchema: { type: 'object', properties: { title: S, topTeam: S, sideTeam: S } } },
    { name: 'create_expense_split', description: 'Make a shared tab for splitting costs', inputSchema: { type: 'object', properties: { title: S, people: A }, required: ['people'] } },
    { name: 'compare_time_zones', description: 'time zones', inputSchema: { type: 'object', properties: {} } },
    { name: 'cups_to_grams', description: 'cups to grams', inputSchema: { type: 'object', properties: {} } }];
  const path = { create_gift_exchange: 'gift', create_potluck: 'potluck', create_date_poll: 'when', create_expense_split: 'split', create_squares: 'squares' };
  const run = n => `Send this link to the group: https://150ct.com/${path[n] || 'x'}/abc123\nHost link, keep it private (it lets you edit and manage): https://150ct.com/${path[n] || 'x'}/abc123#host=secret99`;
  const delay = ms => new Promise(r => setTimeout(r, ms));
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/150ct\.com\/mcp/.test(u)) { if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
      const j = JSON.parse(r.postData() || '{}'); if (!j.id) return r.respond({ status: 202, headers: H, body: '' });
      let result = {}; if (j.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: '150ct', version: '1' } };
      else if (j.method === 'tools/list') result = { tools };
      else if (j.method === 'tools/call') { calls.push(j.params); result = { content: [{ type: 'text', text: run(j.params.name) }] }; }
      return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: j.id, result }) }); }
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || '';
      if (/decide which of the user's tools/.test(sys)) { log.push('router'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') }); }
      if (/standalone web search/.test(sys)) { log.push('rewrite'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('x') }); }
      if (/long-term memory/.test(sys)) { mem.push(body.messages[1].content.split('latest message:\n')[1].split('\n')[0]); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') }); }
      log.push('polli'); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(answer) }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u) && !/cdn\.jsdelivr|unpkg|esm\.sh/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: '{}' });
    r.continue(); });
  const open = async () => { await pg.goto(process.argv[2]); await delay(4500); };
  await open();
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const ask = async q => { const k = log.length, t0 = Date.now(); await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
    await delay(150);
    while (Date.now() - t0 < 60000) { if (!(await pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send'))) break; await delay(25); }
    const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const lv = L.querySelector('.live'); return { a: L.querySelector('.ans').innerText, html: L.querySelector('.ans').innerHTML, card: lv && !lv.hidden ? lv.textContent : '', wt: (L.querySelector('.wt') || {}).textContent || '', sys: (window.OMEGA && window.OMEGA.lastPrompt && window.OMEGA.lastPrompt[0].content) || '' }; });
    return { ...res, calls: log.slice(k), ms: Date.now() - t0 }; };
  const addConn = async name => {
    await pg.evaluate(() => document.querySelector('#openPlug').click()); await delay(300);
    const row = await pg.evaluate(n => { const r = [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n); return r ? r.textContent : ''; }, name);
    if (row) await pg.evaluate(n => [...document.querySelectorAll('#connCatalog .plugrow')].find(r => r.querySelector('b').textContent === n).querySelector('button').click(), name);
    let m = ''; for (let i = 0; i < 40 && row; i++) { m = await pg.evaluate(() => document.querySelector('#connMsg').textContent); if (/✅|Couldn/.test(m)) break; await delay(250); }
    await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click()); return { row, m };
  };
  const NEW = !process.env.OLD;
  const ymd = d => d.toLocaleDateString('en-CA'), today = new Date(); today.setHours(0, 0, 0, 0);
  if (NEW) {
    await pg.evaluate(() => { window.__omegaNoMemory = 1; });
    // ---------- part 1: Group links ----------
    const a = await addConn('Group links');
    check('Group links is in Add more with a plain description', /Secret Santa/.test(a.row) && /potluck/.test(a.row) && /150ct/.test(a.row), a.row);
    check('one tap adds it (no key)', /✅/.test(a.m), a.m);
    const listed = await pg.evaluate(() => { const c = (JSON.parse(localStorage.getItem('omega.settings') || localStorage.getItem('settings') || '{}').plugins || { conn: [] }).conn; return c; });
    let k0 = calls.length, r = await ask('make a secret santa for me, Mom, Dad and Ana, $30 limit');
    let c = calls.slice(k0)[0] || {};
    check('"secret santa for me, Mom, Dad and Ana, $30" → create_gift_exchange', c.name === 'create_gift_exchange', calls.slice(k0));
    check('…names filled in (me = you, Mom, Dad, Ana)', c.arguments && c.arguments.names.length === 4 && ['Mom', 'Dad', 'Ana'].every(n => c.arguments.names.includes(n)), c.arguments);
    check('…budget $30', c.arguments && c.arguments.budget === '$30', c.arguments);
    check('…straight there: no "which tool?" brain call', !r.calls.includes('router'), r.calls);
    check('…answer: link to share + private host link + "nothing was sent"', /Secret Santa/.test(r.a) && /150ct\.com\/gift\/abc123/.test(r.a) && /private host link/.test(r.a) && /#host=secret99/.test(r.html) && /Nothing was sent/.test(r.a), r.a);
    check('…shown exactly as made: no brain retelling it (it once invented who got who)', !r.calls.includes('polli') && !/→/.test(r.a), [r.calls, r.a]);
    const dec20 = new Date(today.getFullYear(), 11, 20); if (dec20 < today) dec20.setFullYear(dec20.getFullYear() + 1);
    k0 = calls.length; r = await ask('set up a potluck sign-up sheet for friendsgiving on dec 20');
    c = calls.slice(k0)[0] || {};
    check('"potluck sign-up sheet for friendsgiving on dec 20" → create_potluck {Friendsgiving, Dec 20}', c.name === 'create_potluck' && c.arguments.title === 'Friendsgiving' && c.arguments.date === ymd(dec20), c);
    check('…answer says potluck', /potluck sign-up sheet/.test(r.a), r.a);
    k0 = calls.length; r = await ask('make a date poll for this weekend');
    c = calls.slice(k0)[0] || {};
    const sat = new Date(today); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7)); const sun = new Date(sat); sun.setDate(sat.getDate() + 1);
    check('"date poll for this weekend" → create_date_poll with Saturday + Sunday', c.name === 'create_date_poll' && JSON.stringify(c.arguments.days) === JSON.stringify([ymd(sat), ymd(sun)]), c);
    k0 = calls.length; r = await ask('split the bill for our vegas trip with Jay, Lu and Max');
    c = calls.slice(k0)[0] || {};
    check('"split the bill for our vegas trip with Jay, Lu and Max" → create_expense_split', c.name === 'create_expense_split' && JSON.stringify(c.arguments.people) === '["Jay","Lu","Max"]' && /vegas trip/i.test(c.arguments.title), c);
    check('…answer says split the bill', /split-the-bill tab/.test(r.a), r.a);
    k0 = calls.length; r = await ask('can you make a secret santa for my family');
    check('no names yet → the brain decides / asks (not a made-up name list)', r.calls.includes('router') && calls.length === k0, [r.calls, calls.slice(k0)]);
    for (const q of ['secret santa gift ideas under $30', 'what is a potluck', 'how does white elephant work', 'lets split the difference', 'whos bringing the drinks lol', 'my mom is hosting the potluck']) { k0 = calls.length; await ask(q); check(`"${q}" does not make a link`, calls.length === k0, calls.slice(k0)); }
    check('"what can you do" mentions Group links', /Group links/.test((await ask('what can you do')).a));
    await pg.evaluate(() => { delete window.__omegaNoMemory; });
  }
  // ---------- part 2: memory calls (both versions: OLD=1 prints the old numbers) ----------
  const MSGS = [['make me a game about cats', 0], ['help me write an email to my boss asking for friday off', 0], ['write me a caption for my beach pic', 0], ['give me a workout plan for my legs', 0], ['im tired lol', 0], ['is my flight AA100 on time', 0], ['thanks for helping me bro', 0], ['explain my electric bill to me', 0],
    ['my sister is Ana', 1], ['I run a construction business in LA', 1], ['call me K from now on', 1], ['i love minecraft and fortnite, make me a game', 1], ['my boss Mike keeps yelling at me, what do i do', 1]];
  let wasted = 0, missed = 0, waitShown = 0; const m0 = mem.length;
  for (const [q, worth] of MSGS) { const k = mem.length; const res = await ask(q); const called = mem.length > k; if (called && !worth) wasted++; if (!called && worth) missed++; if (/Saving a memory first/.test(res.wt)) waitShown++; if (NEW) check(`"${q}" ${worth ? 'starts' : 'skips'} the memory call`, called === !!worth, mem.slice(k)); await delay(300); }
  console.log(`MEMORY ${NEW ? 'new' : 'old'}: ${mem.length - m0} memory calls for ${MSGS.length} messages (${MSGS.filter(x => x[1]).length} worth saving), wasted ${wasted}, missed ${missed}`);
  if (NEW) {
    await pg.evaluate(() => { window.__omegaNoMemory = 1; });
    // ---------- part 3: casual tone ----------
    let r = await ask('yo whats a roth ira');
    check('casual message → the casual-tone note is in the prompt', /This message is casual/.test(r.sys), r.sys.slice(-300));
    r = await ask('What is a Roth IRA?');
    check('normal message → no casual note', !/This message is casual/.test(r.sys), r.sys.slice(-300));
    r = await ask('whats the weather like on mars');
    check('"whats" counts as casual', /This message is casual/.test(r.sys));
    // ---------- part 4: markdown ----------
    answer = 'Price was ~~$40~~ now $25.\n\n- [ ] milk\n- [x] eggs\n- bread';
    r = await ask('make a grocery checklist');
    check('~~strike~~ shows struck through', /<s>\$40<\/s>/.test(r.html), r.html);
    check('- [ ] / - [x] show as boxes', /☐ milk/.test(r.a) && /☑ eggs/.test(r.a) && /bread/.test(r.a), r.a);
    answer = 'Done.';
  }
  console.log(`\n${NEW ? (fails ? 'FAILS: ' + fails : 'PASS') : 'OLD measured'}  errors ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
