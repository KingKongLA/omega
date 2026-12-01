// Compare how OMEGA writes (system prompt) on a fixed set of questions, using the free Pollinations brain.
// Usage: node evals/style_eval.js [app.js path] > out.json   (needs internet; no keys)
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || __dirname + '/../app.js', 'utf8');
const a = src.indexOf('function systemPrompt('), b = src.indexOf('\n}\n', a);
const profile = { name: 'Kevin', city: 'Los Angeles' }, facts = [], lessons = [], store = { get: (k, d) => d }, clip = (s, n) => String(s).slice(0, n);
const systemPrompt = eval('(' + src.slice(a, b + 2) + ')');
const QS = [
  'yo whats the difference between a roth ira and a regular ira',
  'my car squeaks when i brake, what is it',
  'explain how wifi works',
  'should i learn python or javascript first',
  'write me a caption for a beach pic',
  'who will win the super bowl this year',
  'how does a credit score work',
  'how do noise cancelling headphones work',
];
const FILLER = /great question|certainly!|absolutely!|i hope this helps|let me know if you (have|need)|feel free to|as an ai|in conclusion|in summary|happy to help/i;
function score(t) {
  const paras = t.split(/\n\s*\n/).filter(x => x.trim());
  const words = t.split(/\s+/).filter(Boolean).length;
  return { words, filler: (t.match(new RegExp(FILLER.source, 'gi')) || []).length, bold: (t.match(/\*\*[^*]+\*\*/g) || []).length, questions: (t.match(/\?(\s|$)/g) || []).length, longestPara: Math.max(...paras.map(p => p.split(/\s+/).length)), headings: (t.match(/^#{1,6} /gm) || []).length };
}
(async () => {
  const sys = systemPrompt(false, false), out = [];
  for (const q of QS) {
    let text = '';
    for (let i = 0; i < 3 && !text; i++) {
      try { const r = await fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [{ role: 'system', content: sys }, { role: 'user', content: q }], temperature: 0.6, private: true, referrer: 'omega' }) }); const j = await r.json(); text = j.choices[0].message.content || ''; } catch (e) { await new Promise(r => setTimeout(r, 4000)); }
    }
    out.push({ q, s: score(text), text });
    console.error(q, JSON.stringify(score(text)));
  }
  const tot = k => out.reduce((n, x) => n + x.s[k], 0);
  console.error('TOTAL words', tot('words'), 'filler', tot('filler'), 'bold', tot('bold'), 'questions', tot('questions'), 'headings', tot('headings'), 'maxPara', Math.max(...out.map(x => x.s.longestPara)));
  console.log(JSON.stringify(out, null, 1));
})();
