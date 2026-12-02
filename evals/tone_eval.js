// 3.30.0: do casual messages get casual answers? Same fixed casual questions, old vs new system prompt, free Pollinations brain.
// Usage: node evals/tone_eval.js [app.js path] > out.json   (needs internet; no keys)
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || __dirname + '/../app.js', 'utf8');
const a = src.indexOf('function systemPrompt('), b = src.indexOf('\n}\n', a);
const profile = { name: 'Kevin', city: 'Los Angeles' }, facts = [], lessons = [], store = { get: (k, d) => d }, clip = (s, n) => String(s).slice(0, n);
let toneNow = '';
const sl = src.match(/const SLANG = (\/.*\/i);/), tf = src.match(/const toneFor = (text => .*);\n/);
const SLANG = sl ? eval(sl[1]) : null, toneFor = tf ? eval(tf[1]) : () => '';
const systemPrompt = eval('(' + src.slice(a, b + 2) + ')');
const QS = ['yo whats the difference between a roth ira and a regular ira', 'bro how do i get my credit score up fast', 'ngl idk how taxes work, whats a w2 vs 1099', 'yo is it worth getting an ev rn', 'whats the best way to save money fr', 'bro why does my phone battery die so fast'];
const FORMAL = /\b(generally|typically|additionally|furthermore|moreover|it is important|it's important|however|therefore|in addition|various|utilize|ensure|individuals|consider)\b/gi;
const CONTR = /\b\w+'(s|re|ll|ve|d|t|m)\b|\b\w+’(s|re|ll|ve|d|t|m)\b/gi;
(async () => {
  const out = [];
  for (const q of QS) {
    toneNow = toneFor(q); const sys = systemPrompt(false, false); let text = '';
    for (let i = 0; i < 3 && !text; i++) {
      try { const r = await fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [{ role: 'system', content: sys }, { role: 'user', content: q }], temperature: 0.6, private: true, referrer: 'omega' }) }); const j = await r.json(); text = j.choices[0].message.content || ''; } catch (e) { await new Promise(r => setTimeout(r, 4000)); }
    }
    const s = { words: text.split(/\s+/).filter(Boolean).length, formal: (text.match(FORMAL) || []).length, contractions: (text.match(CONTR) || []).length };
    out.push({ q, s, text }); console.error(q, JSON.stringify(s));
  }
  const tot = k => out.reduce((n, x) => n + x.s[k], 0);
  console.error('TOTAL words', tot('words'), 'formal words', tot('formal'), 'contractions', tot('contractions'));
  console.log(JSON.stringify(out, null, 1));
})();
