// 3.24.0: Tides plug-in (NOAA, free, no key) + places are remembered (geocode cache) so a second question about the
// same city skips the ~0.6-1 s place lookup. Everything is mocked. Prints TIMING lines for before/after.
// Run: node tides.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-tides' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*' };
  const answers = [], geo = [], stations = [], preds = []; let busy503 = false, busyCalls = 0;
  const ymd = d => d.toLocaleString('sv-SE', { timeZone: 'America/Los_Angeles' }).slice(0, 10); // the beach's own day (LA), not this computer's
  const D0 = ymd(new Date()), D1 = ymd(new Date(Date.now() + 864e5)), D2 = ymd(new Date(Date.now() + 2 * 864e5));
  const PLACES = { 'santa monica': { name: 'Santa Monica', latitude: 34.0195, longitude: -118.4912, admin1: 'California', country_code: 'US', population: 9e4, timezone: 'America/Los_Angeles' }, denver: { name: 'Denver', latitude: 39.74, longitude: -104.99, admin1: 'Colorado', country_code: 'US', population: 7e5, timezone: 'America/Denver' }, 'los angeles': { name: 'Los Angeles', latitude: 34.05, longitude: -118.24, admin1: 'California', country_code: 'US', population: 3.9e6, timezone: 'America/Los_Angeles' } };
  await pg.setRequestInterception(true);
  pg.on('request', async r => { const u = r.url();
    if (/geocoding-api\.open-meteo\.com/.test(u)) { const n = decodeURIComponent((u.match(/name=([^&]+)/) || [])[1] || '').toLowerCase(); geo.push(n); await new Promise(res => setTimeout(res, 700)); /* real lookups took 0.6-1 s */ const hit = PLACES[n]; return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ results: hit ? [hit] : [] }) }); }
    if (/mdapi\/prod\/webapi\/stations\.json/.test(u)) { stations.push(u); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ count: 3, stations: [{ id: '9410840', name: 'Santa Monica', state: 'CA', lat: 34.0083, lng: -118.5, extra: 'x'.repeat(200) }, { id: '9410660', name: 'Los Angeles', state: 'CA', lat: 33.72, lng: -118.272 }, { id: '8518750', name: 'The Battery', state: 'NY', lat: 40.7, lng: -74.01 }] }) }); }
    if (/api\/prod\/datagetter/.test(u)) { preds.push(u); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ predictions: [{ t: D0 + ' 03:53', v: '4.543', type: 'H' }, { t: D0 + ' 09:45', v: '2.3', type: 'L' }, { t: D0 + ' 15:04', v: '4.092', type: 'H' }, { t: D0 + ' 23:59', v: '0.607', type: 'L' }, { t: D1 + ' 04:30', v: '4.7', type: 'H' }, { t: D1 + ' 10:20', v: '2.0', type: 'L' }, { t: D2 + ' 05:10', v: '4.9', type: 'H' }] }) }); }
    if (/api\.open-meteo\.com\/v1\/forecast/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ current: { temperature_2m: 64, apparent_temperature: 63, weather_code: 1, wind_speed_10m: 5 }, daily: { time: [D0, D1], weather_code: [1, 2], temperature_2m_max: [68, 70], temperature_2m_min: [52, 53], precipitation_probability_max: [0, 10] } }) });
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools|OMEGA's agent planner/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      if (busy503) { busyCalls++; await new Promise(res => setTimeout(res, 8000)); /* live: the busy cloud took 7-35 s just to say no */ return r.respond({ status: 503, contentType: 'application/json', headers: H, body: JSON.stringify({ status: 503, success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'The Classic API is at its limit right now. Retry after 10s, or get full access with a Pollinations API key' } }) }); }
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('final answer') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const waitIdle = async (t0 = Date.now()) => { await new Promise(r => setTimeout(r, 300)); while (Date.now() - t0 < 60000) { if (!(await busy())) break; await new Promise(r => setTimeout(r, 50)); } return Date.now() - t0; };
  const live = () => pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop().querySelector('.live'); return L && !L.hidden ? L.textContent : ''; });
  // 1. tides
  let a0 = answers.length; await type('when is high tide in santa monica'); await waitIdle(); let L = await live();
  check('Tides: station, today\'s highs and lows with times and feet', /Santa Monica, CA/.test(L) && /Today: High 3:53 AM \(4\.5 ft\) · Low 9:45 AM \(2\.3 ft\)/.test(L) && /Tomorrow: High 4:30 AM \(4\.7 ft\)/.test(L), L);
  check('the brain gets the NOAA tide data', /TIDE TIMES \(official NOAA/.test(answers[a0] || ''), answers[a0]);
  check('one NOAA prediction call, 3 days, local time, for the nearest station', preds.length === 1 && /station=9410840/.test(preds[0]) && /range=72/.test(preds[0]) && /time_zone=lst_ldt/.test(preds[0]) && /interval=hilo/.test(preds[0]), preds);
  const kept = await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('omega.tideStations') || 'null'); return s && s.list; });
  check('the station list is kept small ([id, name, lat, lon])', kept && kept.length === 3 && kept[0].length === 4 && kept[0][1] === 'Santa Monica, CA', kept);
  await type('tides tomorrow in los angeles'); await waitIdle(); L = await live();
  check('Tides tomorrow: starts from tomorrow, uses the closest station', /Tides at Santa Monica, CA/.test(L) && /begin_date=\d{8}/.test(preds[1] || '') && preds[1].includes('begin_date=' + D1.replace(/-/g, '')), [L, preds[1]]);
  check('the station list is downloaded only once (kept for 30 days)', stations.length === 1, stations.length);
  await type('low tide in denver'); await waitIdle(); L = await live();
  check('far from the ocean: honest, no made-up tides', /couldn't find a tide station near Denver/.test(L) && !/High \d/.test(L), L);
  const p0 = preds.length; await type('we need to turn the tide on this project'); await waitIdle();
  check('normal chat does not use Tides', preds.length === p0, preds.length);
  // 2. places are remembered: the second question about the same city skips the place lookup
  geo.length = 0; let t0 = Date.now(); await type("what's the weather in santa monica"); const before = await waitIdle(t0); const g1 = geo.length;
  geo.length = 0; await pg.evaluate(() => { for (const k of Object.keys(localStorage)) if (/omega\.(liveCache|cache)/.test(k)) localStorage.removeItem(k); });
  t0 = Date.now(); await type("santa monica weather tomorrow?"); const after = await waitIdle(t0);
  check('Santa Monica was looked up once (first tides question) and then remembered', g1 === 0 && geo.length === 0, [g1, geo]);
  geo.length = 0; await pg.reload(); await new Promise(r => setTimeout(r, 3500)); await pg.evaluate(() => localStorage.removeItem('omega.geo'));
  t0 = Date.now(); await type("what's the weather in los angeles"); const cold = await waitIdle(t0); const gc = geo.length;
  t0 = Date.now(); await type("weather in los angeles this weekend"); const warm = await waitIdle(t0);
  check('a new city is looked up once, the next question about it is not', gc >= 1 && geo.length === gc, [gc, geo.length]);
  console.log('TIMING weather answer, place not remembered (before):', cold, 'ms; remembered (after):', warm, 'ms; place lookups', gc, '->', geo.length - gc);
  check('…and the remembered one answers faster', warm < cold - 400, [cold, warm]);
  const remembered = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('omega.geo') || '{}')));
  check('remembered places are kept on the phone', remembered.includes('los angeles'), remembered);
  // 2b. the free cloud is "at its limit" (503) but the tide card is already on screen: finish with the card, don't wait minutes
  busy503 = true; t0 = Date.now(); await type('high tide in santa monica'); const busyMs = await waitIdle(t0); busy503 = false;
  const ansBusy = await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent); L = await live();
  check('busy cloud + card on screen: shows the card and says so (never "try again")', /Tides at Santa Monica/.test(L) && /live info is in the card above/.test(ansBusy) && !/try again/i.test(ansBusy), ansBusy);
  check('…and finishes in under 35 s (was 60 s here, 137 s live)', busyMs < 35000, busyMs);
  console.log('TIMING busy cloud with the card on screen: done in', busyMs, 'ms,', busyCalls, 'cloud tries (before: 4 tries, 60 s)');
  // 3. "what can you do" lists tides and the PC can save and run
  await type('what can you do'); await waitIdle();
  const wc = await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent);
  check('"what can you do" mentions tides and saving/running on your PC', /tides/.test(wc) && /run node app\.js on my PC/.test(wc) && /Are you sure/.test(wc), wc.slice(0, 200));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
