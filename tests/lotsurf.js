// 3.22.0: Lottery numbers + Surf and waves plug-ins, and the faster "busy cloud" wait (OMEGA waits exactly as long
// as the free cloud says, instead of a fixed 4 s). Everything is mocked.
// Run: node lotsurf.js http://localhost:8766/index.html   (prints TIMING lines for before/after)
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-lotsurf' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*' };
  const answers = [], ny = [], marine = [], geo = []; let busy429 = 0, busyBody = '';
  await pg.setRequestInterception(true);
  pg.on('request', r => { const u = r.url();
    if (/data\.ny\.gov\/resource\/d6yy-54nr/.test(u)) { ny.push('power'); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify([{ draw_date: '2026-11-28T00:00:00.000', winning_numbers: '01 25 38 44 67 02', multiplier: '3' }, { draw_date: '2026-11-26T00:00:00.000', winning_numbers: '05 11 22 33 44 09', multiplier: '2' }].slice(0, +(u.match(/limit=(\d)/) || [])[1] || 1)) }); }
    if (/data\.ny\.gov\/resource\/5xaw-6ayf/.test(u)) { ny.push('mega'); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify([{ draw_date: '2026-11-27T00:00:00.000', winning_numbers: '08 16 18 33 48', mega_ball: '19' }]) }); }
    if (/geocoding-api\.open-meteo\.com/.test(u)) { const n = decodeURIComponent((u.match(/name=([^&]+)/) || [])[1] || ''); geo.push(n); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ results: [/huntington/i.test(n) ? { name: 'Huntington Beach', latitude: 33.66, longitude: -118.0, admin1: 'California', country_code: 'US', population: 2e5 } : { name: 'Denver', latitude: 39.74, longitude: -104.99, admin1: 'Colorado', country_code: 'US', population: 7e5 }] }) }); }
    if (/marine-api\.open-meteo\.com/.test(u)) { marine.push(u); const lats = (u.match(/latitude=([^&]+)/) || [])[1].split(','); const inland = /^39\./.test(lats[0]);
      const one = (i) => ({ current: { wave_height: inland || i !== 3 ? null : 3.6, wave_period: 11.2, wave_direction: 254, swell_wave_height: 3.1, swell_wave_period: 12 }, daily: { time: ['2026-11-30', '2026-12-01', '2026-12-02'], wave_height_max: [3.9, 6.6, 6.2], wave_period_max: [11, 13, 12] } });
      return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(lats.map((_, i) => one(i))) }); }
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools|OMEGA's agent planner/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      if (busy429 > 0) { busy429--; return r.respond({ status: 429, contentType: 'application/json', headers: H, body: busyBody }); }
      answers.push({ t: Date.now(), q: typeof last === 'string' ? last : JSON.stringify(last) }); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('final answer') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(x).slice(0, 400) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const waitIdle = async (t0 = Date.now()) => { await new Promise(r => setTimeout(r, 300)); while (Date.now() - t0 < 60000) { if (!(await busy())) break; await new Promise(r => setTimeout(r, 50)); } return Date.now() - t0; };
  const live = () => pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop().querySelector('.live'); return L && !L.hidden ? L.textContent : ''; });
  const steps = () => pg.evaluate(() => [...document.querySelectorAll('.bot')].pop().querySelector('.think').textContent);
  const has = await pg.evaluate(() => typeof PLUGINS !== 'undefined');
  // 1. both plug-ins show and are switched on
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 300));
  const on = await pg.evaluate(() => [...document.querySelectorAll('#plugMine .plugrow')].filter(r => r.querySelector('input[data-plug]')).map(r => r.querySelector('b').textContent + '=' + r.querySelector('input[data-plug]').checked).join('|'));
  check('Lottery numbers and Surf and waves show in Plug-ins, switched on', /Lottery numbers=true/.test(on) && /Surf and waves=true/.test(on), on);
  await pg.evaluate(() => document.querySelector('#plugSheet [data-close]').click());
  // 2. lottery
  let a0 = answers.length; await type('what were the powerball numbers'); await waitIdle();
  let L = await live();
  check('Powerball: latest numbers, Powerball ball and Power Play', /Powerball/.test(L) && /01 25 38 44 67/.test(L) && /Powerball 02/.test(L) && /Power Play 3x/.test(L) && /Next drawing/.test(L), L);
  check('Powerball only asks Powerball (not Mega Millions)', ny.join() === 'power', ny);
  check('the brain gets the official numbers', /LOTTERY RESULTS/.test((answers[a0] || {}).q) && /01 25 38 44 67/.test((answers[a0] || {}).q), (answers[a0] || {}).q);
  ny.length = 0; await type('lottery numbers last night'); await waitIdle(); L = await live();
  check('"lottery numbers": both games', /Powerball/.test(L) && /Mega Millions/.test(L) && /Mega Ball 19/.test(L) && ny.sort().join() === 'mega,power', L + ' ' + ny);
  ny.length = 0; await type('powerball last 2 drawings'); await waitIdle(); L = await live();
  check('"last 2": two drawings', /05 11 22 33 44/.test(L) && /01 25 38 44 67/.test(L), L);
  ny.length = 0; await type('i want to win the big game this weekend'); await waitIdle(); check('normal chat does not use Lottery', ny.length === 0, ny);
  // 3. surf
  a0 = answers.length; await type('surf report huntington beach'); await waitIdle(); L = await live();
  check('Surf: waves in feet, period, direction, next days', /Huntington Beach/.test(L) && /3\.6 ft/.test(L) && /every 11 s from the W/.test(L) && /up to 6\.6 ft/.test(L) && /fun size/.test(L), L);
  check('Surf: one marine call checks the spot and 24 points around it', marine.length === 1 && (marine[0].match(/latitude=([^&]+)/)[1].split(',').length === 25), marine.length);
  check('the brain gets the wave data', /SURF AND WAVES/.test((answers[a0] || {}).q), (answers[a0] || {}).q);
  await type('how are the waves in denver'); await waitIdle(); L = await live();
  check('Surf far from the ocean: no made-up waves', !/ft every/.test(L), L);
  marine.length = 0; await type('i like big waves of emotion'); await waitIdle(); check('normal chat does not use Surf', marine.length === 0, marine.length);
  // 4. the free cloud is busy (429) and says "wait 1 s": OMEGA waits ~1 s, not a fixed 4 s
  busyBody = JSON.stringify({ error: { message: 'Rate limit exceeded. Please try again in 1 seconds.' }, retryAfterSeconds: 1 }); busy429 = 1;
  a0 = answers.length; let t0 = Date.now(); await type('tell me a fun fact about otters'); let ms = await waitIdle(t0);
  check('busy cloud that says "wait 1 s": still answers, no "try again"', answers.length === a0 + 1 && (await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent)) === 'final answer');
  check('…and answers in under 3 s (was about 4.5 s with the fixed wait)', ms < 3000, ms);
  console.log('TIMING busy cloud (429, wait 1 s) answer took', ms, 'ms');
  // 5. a 429 with no wait time keeps the old safe wait (no hammering)
  busyBody = JSON.stringify({ error: { message: 'rate limit' } }); busy429 = 1; a0 = answers.length; t0 = Date.now(); await type('tell me a fun fact about owls'); ms = await waitIdle(t0);
  check('busy cloud with no wait time: still answers', answers.length === a0 + 1);
  check('…and keeps the old safe wait (about 4 s)', ms >= 3800, ms);
  console.log('TIMING busy cloud (429, no wait given) answer took', ms, 'ms');
  // 6. "what can you do" lists the new things
  await type('what can you do'); await waitIdle();
  const wc = await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent);
  check('"what can you do" mentions lottery, surf and your PC', /lottery numbers/.test(wc) && /surf and waves/.test(wc) && /OMEGA Bridge/.test(wc), wc.slice(0, 300));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
