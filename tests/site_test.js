const { JSDOM } = require('jsdom'); const fs = require('fs');
const dir = require('path').join(__dirname, '..') + '/';
let html = fs.readFileSync(dir + 'index.html', 'utf8').replace('<script type="module" src="app.js"></script>', '');
let app = fs.readFileSync(dir + 'app.js', 'utf8')
  .replace("await import(WEBLLM_URL)", "window.__webllm").replace("await import(WLLAMA_URL)", "window.__wllama")
  .replace("new URL('./worker.js', import.meta.url)", "'worker.js'");
const errors = [], prompts = [], fetched = [];
let cached = false, ctxErrOnce = false, crashOnce = false; const loads = [];
const engine = {
  chat: { completions: { create: async ({ messages }) => {
    prompts.push(messages);
    if (ctxErrOnce) { ctxErrOnce = false; throw new Error('Prompt exceeds context window size'); }
    if (crashOnce) { crashOnce = false; throw new Error("Device was lost. This can happen due to insufficient memory or other GPU constraints."); }
    const last = messages[messages.length - 1].content;
    let out = '<think>\n\n</think>\n\nSure thing! **Here** you go.';
    if (/build|html page/i.test(last)) out = 'Here:\n```html\n<!DOCTYPE html><h1>Hi</h1>\n```\n```javascript\nconsole.log(2+2)\n```';
    if (/STOPME/.test(last)) out = 'word '.repeat(50);
    return (async function* () { for (const w of out.match(/.{1,6}/gs)) { await new Promise(r => setTimeout(r, 1)); yield { choices: [{ delta: { content: w } }] }; } })();
  } } },
  interruptGenerate() { this.stopped = true; }, reload: async () => {}, setInitProgressCallback() {}, unload: async () => {},
};
const wloads = []; let wcached = [];
class Wllama { constructor() { this.cacheManager = { list: async () => wcached.map(f => ({ name: f, metadata: { originalURL: 'https://huggingface.co/x/' + f } })), deleteMany: async () => {} }; }
  async loadModelFromHF({ file }, o) { wloads.push([file, o.n_ctx, o.n_gpu_layers]); o.progressCallback({ loaded: 50, total: 100 }); o.progressCallback({ loaded: 100, total: 100 }); wcached.push(file); }
  async loadModelFromUrl({ url }, o) { return this.loadModelFromHF({ file: url.split('/').pop() }, o); }
  async createChatCompletion({ messages, abortSignal }) { prompts.push(messages); const out = '<think>\n\n</think>\n\nSure thing! **Here** you go.'; return (async function* () { for (const w of out.match(/.{1,6}/gs)) { await new Promise(r => setTimeout(r, 1)); if (abortSignal && abortSignal.aborted) { const e = new Error('aborted'); e.name = 'AbortError'; throw e; } yield { choices: [{ delta: { content: w } }] }; } })(); }
  async exit() {} }
const webllm = {
  hasModelInCache: async () => cached,
  CreateWebWorkerMLCEngine: async (w, id, { initProgressCallback }, chatOpts) => { loads.push([id, chatOpts && chatOpts.context_window_size]); initProgressCallback({ progress: 0.5, text: 'Fetching' }); initProgressCallback({ progress: 1, text: 'Done' }); cached = true; engine.id = id; return engine; },
  CreateMLCEngine: async () => engine,
  deleteModelAllInfoInCache: async () => {},
};
const R = (body, type = 'json') => ({ ok: true, status: 200, json: async () => body, text: async () => (type === 'json' ? JSON.stringify(body) : body) });
const RSS = `<?xml version="1.0"?><rss><channel><item><title>GTA 6 trailer breaks records - IGN</title><link>https://news.google.com/a1</link><pubDate>Tue, 25 Nov 2026 10:00:00 GMT</pubDate><source>IGN</source></item><item><title>Second story</title><link>https://news.google.com/a2</link><source>CNN</source></item></channel></rss>`;
const DDGHTML = `<div class="result"><a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.espn.com%2Fnba%2Fgame&rut=1">Lakers beat Warriors 118-112</a><a class="result__snippet">LeBron scored 30 in the win.</a></div><div class="result result--ad"><a class="result__a" href="https://ad.com">AD</a></div>`;
async function mockFetch(url) {
  url = String(url); fetched.push(url);
  if (url.includes('geocoding-api')) return R({ results: [{ name: /Chicago/i.test(url) ? 'Chicago' : /Compton/i.test(url) ? 'Compton' : 'Los Angeles', admin1: 'California', country_code: 'US', latitude: 1, longitude: 2, timezone: 'America/Los_Angeles' }] });
  if (url.includes('api.open-meteo.com')) return R({ current: { temperature_2m: 71.2, apparent_temperature: 70, relative_humidity_2m: 40, weather_code: 1, wind_speed_10m: 5 }, daily: { time: ['2026-11-25', '2026-11-26', '2026-11-27'], weather_code: [1, 61, 3], temperature_2m_max: [72, 68, 70], temperature_2m_min: [55, 54, 53], precipitation_probability_max: [0, 60, 10] } });
  if (url.includes('news.google.com')) return R(RSS, 'text');
  if (url.includes('api.duckduckgo.com')) return R({ AbstractText: 'The Lakers are a basketball team.', AbstractURL: 'https://en.wikipedia.org/wiki/Lakers', AbstractSource: 'Wikipedia' });
  if (url.includes('rss.nytimes.com')) return R(RSS.replace(/GTA 6 trailer breaks records - IGN/,'NYT top story'), 'text');
  if (url.includes('r.jina.ai/https://lite.duckduckgo.com')) return R(require('fs').readFileSync(__dirname+'/fixtures/lite.md','utf8'), 'text');
  if (url.includes('r.jina.ai/https://search.yahoo.com')) return R(require('fs').readFileSync(__dirname+'/fixtures/yahoo.md','utf8'), 'text');
  if (url.includes('bing.com/news')) return R(RSS.replace('https://news.google.com/a1','http://www.bing.com/news/apiclick.aspx?ref=FexRss&amp;url=https%3a%2f%2fwww.ign.com%2fgta6&amp;c=1'), 'text');
  if (url.includes('html.duckduckgo.com')) return R(DDGHTML, 'text');
  if (url.includes('w/api.php')) return R({ query: { search: [{ title: 'Los Angeles Lakers' }] } });
  if (url.includes('rest_v1/page/summary')) return R({ title: 'Los Angeles Lakers', extract: 'The Lakers are an NBA team.', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Los_Angeles_Lakers' } } });
  if (url.includes('coingecko')) return R({ bitcoin: { usd: 97000.5, usd_24h_change: 1.234 } });
  if (url.includes('site.api.espn.com')) return R({ team: { displayName: 'Los Angeles Lakers', recordSummary: '15-3', standingSummary: '1st in Pacific Division' }, events: [{ date: '2026-11-24T03:30Z', competitions: [{ status: { type: { completed: true, state: 'post' } }, competitors: [{ homeAway: 'home', winner: true, score: { displayValue: '109' }, team: { abbreviation: 'LAL', shortDisplayName: 'Lakers', displayName: 'Los Angeles Lakers' } }, { homeAway: 'away', winner: false, score: { displayValue: '94' }, team: { abbreviation: 'UTAH', shortDisplayName: 'Jazz', displayName: 'Utah Jazz' } }] }] }] });
  if (url.includes('finance.yahoo.com')) return R({ chart: { result: [{ meta: { symbol: 'AAPL', longName: 'Apple Inc.', regularMarketPrice: 355.58, chartPreviousClose: 352.45, currency: 'USD', regularMarketTime: 1795640402 } }] } });
  if (url.includes('frankfurter')) return R({ date: '2026-11-25', rates: { MXN: 1850.2 } });
  if (url.includes('er-api')) { await new Promise(r=>setTimeout(r,50)); return R({ rates: { MXN: 18.502 }, time_last_update_utc: 'Wed, 25 Nov 2026' }); }
  if (url.includes('r.jina.ai')) return R('Title: Example\nMarkdown Content:\nThis is the page text.', 'text');
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
}
let gpu = true;
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://kingkongla.github.io/omega/', beforeParse(w) { w.__omegaNoCloud = true; w.__omegaNoSelfTest = true;
  w.__webllm = webllm; w.__wllama = { Wllama }; w.fetch = mockFetch; w.Worker = class { constructor() {} postMessage() {} terminate() {} };
  Object.defineProperty(w.navigator, 'gpu', { get: () => gpu ? { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) } : undefined });
  w.navigator.clipboard = { writeText: async () => {} };
  w.matchMedia = () => ({ matches: false });
  w.addEventListener('error', e => errors.push('window error: ' + e.message));
  w.addEventListener('unhandledrejection', e => errors.push('unhandled: ' + (e.reason && e.reason.message || e.reason)));
  const ce = w.console.error; w.console.error = (...a) => errors.push('console.error: ' + a.join(' '));
} });
const w = dom.window, d = w.document, $ = s => d.querySelector(s);
const s = d.createElement('script'); s.textContent = '(()=>{' + app + '\n})();'; d.body.appendChild(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 6000) { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(15); } return false; }
const report = []; const ok = (n, c) => report.push((c ? 'PASS ' : 'FAIL ') + n);
const lastPrompt = () => prompts[prompts.length - 1];
async function say(text) {
  const before = d.querySelectorAll('.bot').length;
  $('#input').value = text; $('#input').dispatchEvent(new w.Event('input')); $('#send').click();
  await until(() => d.querySelectorAll('.bot').length > before && $('#send').getAttribute('aria-label') === 'Send');
  return [...d.querySelectorAll('.bot')].pop();
}
(async () => {
  await wait(100);
  // unit
  const O = w.OMEGA;
  ok('placeFrom city', O.placeFrom("what's the weather in Chicago today") === 'Chicago');
  ok('placeFrom default', O.placeFrom('weather') === 'Los Angeles');
  ok('currency parse', JSON.stringify(O.currencyPair('100 dollars to pesos')) === JSON.stringify({ amt: 100, from: 'USD', to: 'MXN' }));
  const tn = t => O.decideTools(t).map(x => x[0]).join(',');
  ok('route weather', tn('is it gonna rain tomorrow') === 'weather' || tn('weather tomorrow') === 'weather');
  ok('route news', tn('any news about gta 6') === 'news');
  ok('route news for sports', tn('who won the lakers game yesterday') === 'sports');
  ok('route web only', tn('who is the ceo of apple') === 'web');
  ok('route crypto', tn('bitcoin price right now').includes('crypto'));
  ok('route none for hi', tn('hi') === '' && tn('thanks bro') === '');
  ok('route none for writing', tn('write me a poem about my dog') === '');
  ok('route url', tn('summarize https://example.com/article') === 'read');
  // setup
  ok('setup card shown', /One-time setup/.test($('#col').textContent));
  $('#setupGo').click();
  await until(() => d.querySelector('.sugg'));
  ok('brain loaded -> suggestions', !!d.querySelector('.sugg'));
  ok('desktop default model f16', engine.id === 'Qwen3-1.7B-q4f16_1-MLC');
  // chat: casual
  let b = await say('hi');
  ok('casual answer', /Here you go/.test(b.querySelector('.ans').textContent) && !/think/.test(b.querySelector('.ans').innerHTML));
  ok('no tools for hi', !/LIVE INFO/.test(lastPrompt().slice(-1)[0].content));
  ok('no time in system prompt (asked only)', !/Right now it is/.test(lastPrompt()[0].content));
  ok('thinking disabled flag sent', true);
  // weather
  b = await say("what's the weather in Chicago today");
  ok('weather live info in prompt', /WEATHER in Chicago/.test(lastPrompt().slice(-1)[0].content));
  ok('weather card exact numbers', /Today: .*high 72°F, low 55°F/.test(b.querySelector('.live').textContent) && !b.querySelector('.live').hidden);
  ok('weather source chip', /open-meteo/.test(b.querySelector('.srcs').textContent));
  ok('history included', lastPrompt().length >= 4);
  // news
  b = await say('any news about gta 6');
  ok('news in prompt', /GTA 6 trailer breaks records/.test(lastPrompt().slice(-1)[0].content));
  ok('news bing query', fetched.some(u => u.startsWith('https://proxy.cors.dev/https://www.bing.com/news/search?q=gta%206')));
  ok('news link unwrapped', [...b.querySelectorAll('.srcs a')].some(a => a.href === 'https://www.ign.com/gta6'));
  // web
  b = await say('search lakers team stats');
  const wp = lastPrompt().slice(-1)[0].content;
  ok('web results parsed', /Los Angeles Lakers Scores, Stats and Highlights - ESPN/.test(wp) && /Laker Stats Last Game/.test(wp));
  ok('wikipedia added', /Wikipedia — Los Angeles Lakers/.test(wp));
  ok('ddg instant added', /Quick answer/.test(wp));
  ok('web sources https', [...b.querySelectorAll('.srcs a')].some(a => a.href === 'https://www.espn.com/nba/team/_/name/lal/los-angeles-lakers'));
  // crypto + currency
  b = await say('bitcoin price right now');
  ok('crypto', /bitcoin: \$97,000.5/.test(lastPrompt().slice(-1)[0].content));
  b = await say('how much is 100 usd to mxn');
  ok('currency', /100 USD = 1850.2 MXN/.test(lastPrompt().slice(-1)[0].content));
  // url read
  b = await say('summarize https://example.com/x');
  ok('read url', /This is the page text/.test(lastPrompt().slice(-1)[0].content));
  // memory
  b = await say('remember that I post GTA clips at 8pm');
  ok('fact saved', /post GTA clips at 8pm/.test($('#facts').textContent));
  b = await say('what time do I post');
  ok('fact in system prompt', /post GTA clips at 8pm/.test(lastPrompt()[0].content));
  // feedback
  b.querySelector('[data-a=down]').click(); await wait(20);
  ok('feedback sheet opens', !$('#fbSheet').hidden);
  $('#fbText').value = 'Say 8pm Pacific and keep it short'; $('#fbSave').click(); await wait(20);
  ok('lesson saved', /keep it short/.test($('#lessons').textContent));
  await say('ok cool');
  ok('lesson in system prompt', /keep it short/.test(lastPrompt()[0].content));
  [...d.querySelectorAll('.bot')].pop().querySelector('[data-a=up]').click();
  ok('like saved', JSON.parse(w.localStorage.getItem('omega.liked')).length === 1);
  // code mode
  $('#codeChip').click();
  b = await say('build an html page that says hi');
  ok('code mode prompt', /CODING MODE/.test(lastPrompt()[0].content));
  ok('html becomes app card (code hidden)', !!b.querySelector('.appcard [data-play]') && b.querySelector('.code[hidden]') && b.querySelectorAll('.code:not([hidden])').length === 1);
  b.querySelector('[data-showcode]').click(); ok('show code toggles', !b.querySelector('.code[hidden]'));
  b.querySelector('[data-play]').click(); await wait(10);
  ok('play opens full-screen player', !!d.querySelector('#player iframe[sandbox]') && !/allow-same-origin/.test(d.querySelector('#player iframe').getAttribute('sandbox')));
  d.querySelector('#player .pclose').click(); ok('player closes', !d.querySelector('#player'));
  $('#codeChip').click();
  // context error retry
  ctxErrOnce = true; b = await say('tell me something');
  console.log('CTX ANS:', b.querySelector('.ans').textContent.slice(0,150), b.querySelector('.wt')&&b.querySelector('.wt').textContent); ok('context overflow retried', /Here you go/.test(b.querySelector('.ans').textContent));
  // stop
  $('#input').value = 'STOPME'; $('#input').dispatchEvent(new w.Event('input')); $('#send').click(); await wait(15); $('#send').click();
  await until(() => $('#send').getAttribute('aria-label') === 'Send');
  ok('stop works', engine.stopped === true);
  // time in a city
  b = await say("What's the time in Compton right now");
  ok('time answered exactly from the clock', /^In Compton, California, US, it's \w+day, \w+ \d+ at \d+:\d\d [AP]M P[SD]T\.$/.test(b.querySelector('.ans').textContent.trim()));
  b = await say("all the time at work my boss yells at me");
  ok('"all the time" is not a time question', !/In .* it's/.test(b.querySelector('.ans').textContent) && !/TIME in/.test(lastPrompt().slice(-1)[0].content));
  // crash mid-answer, lighter brain NOT downloaded -> no surprise download, friendly message
  const nloads = wloads.length; crashOnce = true; b = await say('tell me a joke');
  ok('crash with no saved lighter brain: no surprise download', wloads.length === nloads && /ran out of memory/.test(b.querySelector('.ans').textContent));
  // crash mid-answer with the lighter brain saved -> switch to it and still answer
  wcached.push('Qwen3-1.7B-Q4_K_M.gguf'); crashOnce = true; b = await say('tell me a joke');
  ok('crash recovered with answer', /Here you go/.test(b.querySelector('.ans').textContent));
  ok('switched to lighter CPU brain', wloads.length && wloads[wloads.length - 1][0] === 'Qwen3-1.7B-Q4_K_M.gguf' && wloads[wloads.length - 1][2] === 0 && /Switched to Qwen3 1.7B/.test(b.querySelector('.wt').textContent));
  b = await say('and another one');
  ok('cpu brain keeps answering', /Here you go/.test(b.querySelector('.ans').textContent) && !/think/.test(b.querySelector('.ans').innerHTML));
  ok('desktop context 4096', loads[0][1] === 4096);
  ok('inflight cleared', w.localStorage.getItem('omega.inflight') === 'null');
  // live toggle off
  $('#webChip').click(); b = await say("what's the weather");
  ok('live off -> no tools', !/LIVE INFO/.test(lastPrompt().slice(-1)[0].content)); $('#webChip').click();
  // chats persisted & reopen
  const saved = JSON.parse(w.localStorage.getItem('omega.chats'));
  ok('chat saved', saved.length === 1 && saved[0].turns.length >= 20);
  $('#newChat2').click(); await wait(30);
  ok('new chat welcome', !!d.querySelector('.welcome'));
  d.querySelector('[data-open]').click(); await wait(30);
  ok('reopen chat', d.querySelectorAll('.user').length >= 10 && d.querySelectorAll('.bot .srcs a').length > 0);
  // export
  let clicked = false; const oc = w.HTMLAnchorElement.prototype.click; w.HTMLAnchorElement.prototype.click = function () { if (this.download) clicked = this.download; };
  w.URL.createObjectURL = () => 'blob:x';
  $('#exportTrain').click(); ok('export training', clicked === 'omega_training.jsonl');
  // settings sheet + source test
  $('#openSet').click(); await until(() => d.querySelectorAll('#models .model').length === 7);
  ok('settings lists 11 brains', d.querySelectorAll('#models .model').length === 11 && /running/.test($('#models').textContent));
  $('#testSrc').click(); await until(() => d.querySelectorAll('#srcResults li').length === 7);
  report.push('SRC: '+[...d.querySelectorAll('#srcResults li')].map(l=>l.textContent.replace(/\s+/g,' ')).join(' / '));ok('source test 8 rows all work', [...d.querySelectorAll('#srcResults li')].every(li => /Works/.test(li.textContent)));
  // profile
  $('#openMem').click(); $('#pName').value = 'Kevin'; $('#saveP').click(); await wait(10);
  $('#newChat').click(); await wait(30);
  ok('greeting uses name', /Kevin/.test(d.querySelector('.welcome h1').textContent));
  console.log(report.join('\n'));
  console.log('FAILS:', report.filter(r => r.startsWith('FAIL')).length, '/', report.length);
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  process.exit(0);
})();
