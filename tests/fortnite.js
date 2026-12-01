// 3.26.0: Fortnite plug-in (fortnite-api.com, free, no key): today's item shop, "is <skin> in the shop", news.
// The shop is big (about 1.3 MB) and changes once a day, so OMEGA keeps it until it changes: the 2nd shop question downloads nothing.
// Everything is mocked. Run: node fortnite.js http://localhost:8766/index.html
const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: require('os').tmpdir() + '/prof-fortnite' + Date.now(), args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.emulate({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1' });
  const sse = t => 'data: ' + JSON.stringify({ model: 'm', choices: [{ delta: { content: t }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n';
  const H = { 'access-control-allow-origin': '*' };
  const day = k => new Date(Date.now() + k * 864e5).toISOString();
  const item = (name, type, price, out, extra) => Object.assign({ regularPrice: price, finalPrice: price, inDate: day(-1), outDate: out, layout: { name: 'Featured' }, brItems: [{ name, type: { value: type.toLowerCase(), displayValue: type } }] }, extra || {});
  const SHOP = { status: 200, data: { date: day(0), entries: [
    item('Hatsune Miku', 'Outfit', 1500, day(3), { bundle: { name: 'Hatsune Miku Cyclone Bundle' }, regularPrice: 2400, finalPrice: 1800, layout: { name: 'Hatsune Miku' } }),
    item('Renegade Raider', 'Outfit', 1200, day(0.3)),
    item('Rat Lantern', 'Back Bling', 300, day(6)),
    item('Floss', 'Emote', 500, day(30), { layout: { name: 'Emotes' } }),
    { regularPrice: 500, finalPrice: 500, inDate: day(-1), outDate: day(30), layout: { name: 'Jam Tracks' }, tracks: [{ title: 'Hey Ya!', artist: 'Outkast' }] }] } };
  const NEWS = { status: 200, data: { motds: [{ title: 'Chapter End Event on Saturday, 12/5', body: 'Time\'s almost up. Join Hope, Jonesy, and more for the big finale.' }, { title: 'Winterfest is coming', body: 'Free gifts every day.' }] } };
  const answers = [], shopCalls = [], newsCalls = [], search = [];
  await pg.setRequestInterception(true);
  pg.on('request', async r => { const u = r.url();
    if (/fortnite-api\.com\/v2\/shop/.test(u)) { shopCalls.push(u); await new Promise(res => setTimeout(res, 700)); /* real: 1.27 MB, ~0.7 s on a fast connection */ return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(SHOP) }); }
    if (/fortnite-api\.com\/v2\/news\/br/.test(u)) { newsCalls.push(u); return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(NEWS) }); }
    if (/fortnite-api\.com\/v2\/cosmetics\/br\/search/.test(u)) { search.push(decodeURIComponent((u.match(/name=([^&]+)/) || [])[1] || '')); if (/matchMethod/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ status: 200, data: { name: 'Peely Whip', type: { displayValue: 'Back Bling' }, rarity: { displayValue: 'Uncommon' } } }) }); /* live 3.26.0 bug: "contains" found Peely Whip */ return /peely/i.test(u) ? r.respond({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ status: 200, data: { name: 'Peely', type: { displayValue: 'Outfit' }, rarity: { displayValue: 'Epic' }, set: { value: 'Banana Bunch' }, introduction: { text: 'Introduced in Chapter 1, Season 8.' } } }) }) : r.respond({ status: 404, contentType: 'application/json', headers: H, body: '{"status":404,"error":"no matches"}' }); }
    if (/pollinations/.test(u) && r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (/pollinations/.test(u) && r.method() === 'POST') { const body = JSON.parse(r.postData() || '{}'); const sys = body.messages[0].content || ''; const last = body.messages[body.messages.length - 1].content;
      if (/decide which of the user's tools|OMEGA's agent planner/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"calls":[]}') });
      if (/long-term memory|standalone web search/.test(sys)) return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('{"add":[]}') });
      answers.push(typeof last === 'string' ? last : JSON.stringify(last)); return r.respond({ status: 200, contentType: 'text/event-stream', headers: H, body: sse('final answer') }); }
    if (/^https:\/\//.test(u) && !/localhost/.test(u)) return r.respond({ status: 404, headers: H, body: '' });
    r.continue(); });
  await pg.goto(process.argv[2]); await new Promise(r => setTimeout(r, 4500));
  let fails = 0; const check = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x !== undefined && !ok ? ' ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400) : '')); if (!ok) fails++; };
  const busy = () => pg.evaluate(() => document.querySelector('#send').getAttribute('aria-label') !== 'Send');
  const type = q => pg.evaluate(q => { const t = document.querySelector('#input'); t.value = q; t.dispatchEvent(new Event('input')); document.querySelector('#send').click(); }, q);
  const waitIdle = async (t0 = Date.now()) => { await new Promise(r => setTimeout(r, 300)); while (Date.now() - t0 < 60000) { if (!(await busy())) break; await new Promise(r => setTimeout(r, 50)); } return Date.now() - t0; };
  const live = () => pg.evaluate(() => { const L = [...document.querySelectorAll('.bot')].pop().querySelector('.live'); return L && !L.hidden ? L.textContent : ''; });
  // 1. today's shop
  let a0 = answers.length, t0 = Date.now(); await type("what's in the fortnite item shop today"); const cold = await waitIdle(t0); let L = await live();
  check('shop: newest bundles and outfits with V-Bucks prices and how long they stay', /Fortnite item shop today \(5 items/.test(L) && /Hatsune Miku Cyclone Bundle \(Bundle\): 1,800 V-Bucks \(was 2,400\), 3 days left/.test(L) && /Renegade Raider \(Outfit\): 1,200 V-Bucks, leaves tonight/.test(L), L);
  check('shop: lists the sections', /sections: Hatsune Miku, Featured, Emotes, Jam Tracks/.test(L), L);
  check('the brain gets the shop data', /FORTNITE ITEM SHOP \(today, live/.test(answers[a0] || ''), answers[a0]);
  // 2. the shop is kept until it changes: no second 1.3 MB download
  t0 = Date.now(); await type('how much is the hatsune miku bundle in fortnite'); const warm = await waitIdle(t0); L = await live();
  check('"how much is the X bundle": yes, it\'s in the shop, with the price', /Yes, it's in today's Fortnite shop/.test(L) && /Hatsune Miku Cyclone Bundle \(Bundle\): 1,800 V-Bucks/.test(L), L);
  check('the shop was downloaded only once for both questions', shopCalls.length === 1, shopCalls.length);
  console.log('TIMING shop question, first:', cold, 'ms; second (shop kept, 0 downloads):', warm, 'ms; shop downloads', shopCalls.length);
  // 3. a skin that is not in the shop: honest + what it is
  await type('is peely in the fortnite shop'); await waitIdle(); L = await live();
  check('not in the shop: says so, and what the skin is', /Peely is not in today's Fortnite shop/.test(L) && /Epic Outfit \(Banana Bunch set\)/.test(L) && /4 PM Pacific/.test(L), L);
  check('looked up exactly "peely" first (not the extra words, not Peely Whip)', search[0] === 'peely' && search.length === 1, search);
  // 4. news
  await type('any fortnite news? when is the live event'); await waitIdle(); L = await live();
  check('news: the in-game news titles', /Fortnite news right now/.test(L) && /Chapter End Event on Saturday, 12\/5/.test(L), L);
  check('news does not download the shop', shopCalls.length === 1 && newsCalls.length === 1, [shopCalls.length, newsCalls.length]);
  // 5. not Fortnite
  const s0 = shopCalls.length, n0 = newsCalls.length; await type('my fort in minecraft is huge lol'); await waitIdle();
  check('normal chat does not use Fortnite', shopCalls.length === s0 && newsCalls.length === n0);
  // 6. it shows in Plug-ins (switched on) and in "what can you do"
  const on = await pg.evaluate(() => (JSON.parse(localStorage.getItem('omega.settings') || '{}').plugins || {}).on || null);
  check('Fortnite is switched on by itself (it answered without being added)', shopCalls.length >= 1 && (!on || !on.length || on.includes('fortnite')), on);
  await pg.evaluate(() => document.querySelector('#openPlug').click()); await new Promise(r => setTimeout(r, 400));
  const sheet = await pg.evaluate(() => document.querySelector('#plugSheet').textContent);
  check('☰ → Plug-ins shows Fortnite', /Fortnite/.test(sheet) && /item shop/.test(sheet), sheet.slice(0, 200));
  await pg.keyboard.press('Escape'); await pg.evaluate(() => { const c = document.querySelector('#plugSheet .close, #plugSheet [data-close]'); c && c.click(); }); await new Promise(r => setTimeout(r, 300));
  await type('what can you do'); await waitIdle();
  const wc = await pg.evaluate(() => [...document.querySelectorAll('.bot .ans')].pop().textContent);
  check('"what can you do" mentions Fortnite and the PC browser', /Fortnite item shop/.test(wc) && /in my browser on my PC/.test(wc), wc.slice(0, 200));
  console.log(fails ? `FAILS: ${fails}` : 'FAILS: 0', 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
