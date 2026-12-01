// 3.22.1: small talk answers right away (one fast brain, no team, no deep thinking even with Think on), and in team
// mode the first answer shows as soon as it arrives instead of a blank "Thinking…" while the slow brains finish.
// Kevin's screenshot: "Hey what's up bro" with Think on asked 4 brains and took 24 s. Everything is mocked.
// Run: node quick.js http://localhost:8766/index.html   (prints TIMING lines)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-quick' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = (t, m) => 'data: ' + JSON.stringify({ model: m, choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const log = [], sys = []; let geminiDelay = 9000;
  await pg.setRequestInterception(true);
  pg.on('request', async r => { const u = r.url(); const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (r.method() === 'OPTIONS' && !/localhost/.test(u)) return r.respond({ status: 204, headers: H });
    const host = /^https?:/.test(u) ? new URL(u).host : '';
    if (/generativelanguage|groq|mistral|pollinations/.test(host) && r.method() === 'POST') {
      const body = JSON.parse(r.postData() || '{}'); const last = body.messages[body.messages.length - 1].content; const s0 = body.messages[0].content || '';
      const isComb = /other AI models already answered/.test(last), isBg = /manage long-term memory|decide which of the user's tools|standalone web search/.test(s0);
      const who = /generative/.test(host) ? 'gemini' : /groq/.test(host) ? 'groq' : /mistral/.test(host) ? 'mistral' : 'free';
      if (isBg) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[],"calls":[]}', who) });
      log.push(who + (isComb ? ':COMBINE' : ':draft')); sys.push(s0);
      if (who === 'mistral') { await new Promise(x => setTimeout(x, 300)); return r.respond({ status: 403, contentType: 'application/json', headers: H, body: '{"message":"You need a subscription to access this API"}' }); }
      if (who === 'gemini' && !isComb) await new Promise(x => setTimeout(x, geminiDelay)); // the slow one
      if (who === 'groq') await new Promise(x => setTimeout(x, 300));
      return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse(isComb ? 'COMBINED answer.' : who + ' answer.', who + '-model') });
    }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4000));
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.settings') || '{}'); s.cloudKeys = ['AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111', 'gsk_TESTxxxxxxxxxxxxxxxxxxxxxx2222', 'Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv']; s.keyMeta = { 'Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv': { name: 'Mistral', prov: 'mistral' } }; localStorage.setItem('omega.settings', JSON.stringify(s)); localStorage.setItem('omega.keyOk', JSON.stringify('AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111')); });
  await pg.reload(); await new Promise(r => setTimeout(r, 3500));
  // Think chip on, like in Kevin's screenshot
  await pg.evaluate(() => { const c = document.querySelector('#thinkChip'); if (c.getAttribute('aria-pressed') !== 'true') c.click(); });
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const ask = async q => { const k = log.length; await pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q); const t0 = Date.now(); let first = 0;
    await new Promise(r => setTimeout(r, 100));
    while (Date.now() - t0 < 90000) { const st = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); const a = L.querySelector('.ans').textContent.trim(); return { a, busy: document.querySelector('#send').getAttribute('aria-label') !== 'Send' }; }); if (!first && st.a && !/^Thinking/.test(st.a)) first = Date.now() - t0; if (!st.busy) break; await new Promise(r => setTimeout(r, 50)); }
    const done = Date.now() - t0; const res = await pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop(); return { steps: L.querySelector('.think') ? L.querySelector('.think').textContent : '', a: L.querySelector('.ans').innerText }; });
    return { ...res, calls: log.slice(k), first, done }; };
  check('Think chip is on', await pg.evaluate(() => document.querySelector('#thinkChip').getAttribute('aria-pressed') === 'true'));
  // 1. small talk: one fast brain, right away
  let r = await ask('Hey what’s up bro');
  check('"Hey what\'s up bro": asks ONE brain, not the team', r.calls.length === 1 && !/brains at once/.test(r.steps), r.calls);
  check('…the fastest one (Groq), even though Gemini worked last time', r.calls[0] === 'groq:draft', r.calls);
  check('…and answers in under 2 s', r.done < 2000 && r.a === 'groq answer.', r.done + ' ' + r.a);
  check('the brain is told small talk gets a casual line back, no bold', /Small talk .*no bold/.test(sys[sys.length - 1]));
  console.log('TIMING small talk with Think on: done', r.done, 'ms');
  for (const q of ['thanks bro', 'good morning omega', 'lol']) { r = await ask(q); check(`"${q}" is quick too (1 brain, ${r.done} ms)`, r.calls.length === 1 && r.done < 2000, r.calls); }
  // 2. a real question still uses the team, but shows the first answer right away
  r = await ask('explain why the sky is blue step by step');
  check('a real question still asks the team', /brains at once/.test(r.steps) && r.calls.includes('gemini:draft') && r.calls.includes('groq:draft'), r.calls);
  check('…the first answer shows in under 1.5 s (no blank "Thinking…")', r.first > 0 && r.first < 1500, r.first);
  check('…and it does not wait long for the slow one (done under 7.5 s)', r.done < 7500, r.done);
  check('…the answer stays on screen', r.a === 'groq answer.' || r.a === 'COMBINED answer.', r.a);
  console.log('TIMING team question: first words', r.first, 'ms, done', r.done, 'ms');
  // 3. one brain only (team off), and your saved favorite (Gemini) is very slow today: OMEGA asks a backup after a few seconds
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.settings')); s.team = 'off'; localStorage.setItem('omega.settings', JSON.stringify(s)); localStorage.setItem('omega.keyOk', JSON.stringify('AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111')); });
  await pg.reload(); await new Promise(r => setTimeout(r, 3500)); geminiDelay = 30000;
  await pg.evaluate(() => { const c = document.querySelector('#thinkChip'); if (c.getAttribute('aria-pressed') === 'true') c.click(); });
  r = await ask('explain how photosynthesis works');
  check('slow favorite brain: a backup is asked after a few seconds', r.calls[0] === 'gemini:draft' && r.calls.includes('groq:draft') && /slow to start/.test(r.steps), r.calls + ' ' + r.steps);
  check('…and the answer comes from the faster one in under 6 s (not 30 s)', r.done < 6000 && r.a === 'groq answer.', r.done + ' ' + r.a);
  console.log('TIMING slow favorite brain, Think off: done', r.done, 'ms');
  await pg.evaluate(() => { const c = document.querySelector('#thinkChip'); if (c.getAttribute('aria-pressed') !== 'true') c.click(); localStorage.setItem('omega.keyOk', JSON.stringify('AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111')); });
  r = await ask('explain how rainbows work');
  check('with Think on it gives the slow brain a bit longer, still under 10 s', r.done < 10000 && r.a === 'groq answer.', r.done + ' ' + r.a);
  console.log('TIMING slow favorite brain, Think on: done', r.done, 'ms');
  geminiDelay = 200; await pg.evaluate(() => localStorage.setItem('omega.keyOk', JSON.stringify('AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111')));
  await pg.reload(); await new Promise(r => setTimeout(r, 3500));
  r = await ask('explain how tides work');
  check('a fast favorite brain: no backup is asked (no extra calls)', r.calls.join() === 'gemini:draft' && r.a === 'gemini answer.', r.calls);
  // 4. the free cloud sends the whole answer but never closes the stream (live site: 2 s answer, 52 s spinner)
  const pg2 = await b.newPage(); pg2.on('pageerror', e => errs.push(e.message));
  await pg2.evaluateOnNewDocument(() => { const real = window.fetch; window.fetch = (u, opt) => { if (/text\.pollinations\.ai\/openai/.test(String(u))) { const body = JSON.parse(opt.body); const s0 = body.messages[0].content || '';
      if (/manage long-term memory|decide which of the user's tools|standalone web search/.test(s0)) return Promise.resolve(new Response('data: {"choices":[{"delta":{"content":"{}"}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } }));
      const st = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: 'Shelly is a cute name.' } }] }) + '\n\n')); } }); // never closes
      return Promise.resolve(new Response(st, { headers: { 'content-type': 'text/event-stream' } })); } return real(u, opt); }; });
  await pg2.setRequestInterception(true); pg2.on('request', r => { const u = r.url(); if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' }); r.continue(); });
  await pg2.goto(process.argv[2]); await new Promise(r => setTimeout(r, 3500));
  await pg2.evaluate(() => { const t = document.querySelector('#input'); t.value = 'name for a pet turtle'; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); });
  let t2 = Date.now(); await new Promise(r => setTimeout(r, 300)); while (Date.now() - t2 < 60000 && await pg2.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send')) await new Promise(r => setTimeout(r, 100));
  t2 = Date.now() - t2; const a2 = await pg2.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent);
  check('a stream that never closes: OMEGA finishes ~6 s after the last word (not forever)', t2 < 9000 && a2 === 'Shelly is a cute name.', t2 + ' ' + a2);
  console.log('TIMING stuck stream: done', t2, 'ms');
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
