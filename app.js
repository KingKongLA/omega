// OMEGA — a personal AI that runs entirely on your device.
// Brain: open-source models via WebLLM (WebGPU). Live info: free public APIs, no keys.
// Two engines:
//  • CPU brain (wllama = llama.cpp in WebAssembly): runs on the processor. Reliable on iPhone. Default.
//  • GPU brain (WebLLM, WebGPU): faster on computers. Optional; iPhone Safari's graphics process crashes easily.
const WEBLLM_URL = 'https://esm.run/@mlc-ai/web-llm@0.2.89';
const WLLAMA_URL = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/index.js';
const WLLAMA_WASM = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm';
const PROXY = 'https://proxy.cors.dev/';
const VERSION = '3.35.0';

const MODELS = [
  { key: 'cpu-qwen3-0.6b', engine: 'cpu', name: 'Qwen3 0.6B', repo: 'unsloth/Qwen3-0.6B-GGUF', file: 'Qwen3-0.6B-Q4_K_M.gguf', sizeMB: 400, memMB: 650, thinking: true, desc: 'Recommended for phones and tablets. Runs on the processor, so it does not crash.' },
  { key: 'cpu-qwen3.5-0.8b', engine: 'cpu', name: 'Qwen3.5 0.8B', repo: 'unsloth/Qwen3.5-0.8B-GGUF', file: 'Qwen3.5-0.8B-Q4_K_M.gguf', sizeMB: 533, memMB: 800, thinking: true, desc: 'Newer and smarter than Qwen3 0.6B, still light enough for phones.' },
  { key: 'cpu-lfm2.5-1.2b', engine: 'cpu', name: 'LFM2.5 1.2B', repo: 'LiquidAI/LFM2.5-1.2B-Instruct-GGUF', file: 'LFM2.5-1.2B-Instruct-Q4_K_M.gguf', sizeMB: 731, memMB: 1000, ctx: 8192, desc: 'Fast and sharp, built for phones by Liquid AI.' },
  { key: 'cpu-llama-1b', engine: 'cpu', name: 'Llama 3.2 1B', repo: 'unsloth/Llama-3.2-1B-Instruct-GGUF', file: 'Llama-3.2-1B-Instruct-Q4_K_M.gguf', sizeMB: 810, memMB: 1050, desc: 'Smarter, more natural chat. A little slower.' },
  { key: 'cpu-qwen3-1.7b', engine: 'cpu', name: 'Qwen3 1.7B', repo: 'unsloth/Qwen3-1.7B-GGUF', file: 'Qwen3-1.7B-Q4_K_M.gguf', sizeMB: 1110, memMB: 1400, thinking: true, experimentalIOS: true, desc: 'Much smarter. Great on computers and strong phones. On iPhone it is experimental: if it runs out of memory, OMEGA goes back to your smaller brain.' },
  { key: 'cpu-qwen3-4b', engine: 'cpu', name: 'Qwen3 4B', repo: 'unsloth/Qwen3-4B-Instruct-2507-GGUF', file: 'Qwen3-4B-Instruct-2507-Q4_K_M.gguf', sizeMB: 2500, memMB: 3200, desc: 'Smartest processor brain. For computers with 8+ cores and plenty of memory.' },
  { key: 'cpu-qwen2.5-0.5b', engine: 'cpu', name: 'Qwen2.5 0.5B', repo: 'Qwen/Qwen2.5-0.5B-Instruct-GGUF', file: 'qwen2.5-0.5b-instruct-q4_k_m.gguf', sizeMB: 490, memMB: 700, desc: 'Backup brain.' },
  { key: 'gpu-qwen3-1.7b', engine: 'gpu', name: 'Qwen3 1.7B (fast mode)', f16: 'Qwen3-1.7B-q4f16_1-MLC', f32: 'Qwen3-1.7B-q4f32_1-MLC', sizeMB: 1100, memMB: 2040, thinking: true, desc: 'Uses the graphics chip. Fast and smart on computers.' },
  { key: 'gpu-llama-3b', engine: 'gpu', name: 'Llama 3.2 3B (fast mode)', f16: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', f32: 'Llama-3.2-3B-Instruct-q4f32_1-MLC', sizeMB: 1800, memMB: 2260, desc: 'Graphics chip. Very natural conversation.' },
  { key: 'gpu-coder-3b', engine: 'gpu', name: 'Qwen2.5 Coder 3B (fast mode)', f16: 'Qwen2.5-Coder-3B-Instruct-q4f16_1-MLC', f32: 'Qwen2.5-Coder-3B-Instruct-q4f32_1-MLC', sizeMB: 1800, memMB: 2500, desc: 'Graphics chip. Best for code.' },
  { key: 'gpu-qwen3-4b', engine: 'gpu', name: 'Qwen3 4B (fast mode)', f16: 'Qwen3-4B-q4f16_1-MLC', f32: 'Qwen3-4B-q4f32_1-MLC', sizeMB: 2300, memMB: 3430, thinking: true, desc: 'Graphics chip. Smartest; needs a good computer.' },
];
// vision brains ("eyes"): see photos and videos. Loaded only when you attach one.
const VISION = [
  { key: 'vis-lfm2-450m', engine: 'cpu', vision: true, name: 'LFM2-VL 450M (vision)', repo: 'LiquidAI/LFM2-VL-450M-GGUF', file: 'LFM2-VL-450M-Q8_0.gguf', mmproj: 'mmproj-LFM2-VL-450M-Q8_0.gguf', sizeMB: 483, memMB: 900, desc: 'Sees photos and videos. Light enough for phones.' },
  { key: 'vis-lfm2-1.6b', engine: 'cpu', vision: true, name: 'LFM2-VL 1.6B (vision)', repo: 'LiquidAI/LFM2-VL-1.6B-GGUF', file: 'LFM2-VL-1.6B-Q4_0.gguf', mmproj: 'mmproj-LFM2-VL-1.6B-Q8_0.gguf', sizeMB: 1260, memMB: 2200, desc: 'Sharper eyes for computers.' },
];
const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const IS_PHONE = IS_IOS || /Android/i.test(navigator.userAgent);
const IS_IPAD = /iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const DEVICE = IS_IPAD ? 'iPad' : IS_IOS ? 'iPhone' : IS_PHONE ? 'phone' : 'device';
const STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const CTX = IS_PHONE ? 2048 : 4096; // smaller working memory on phones = far less RAM
const PHONE_DEFAULT = 'cpu-lfm2.5-1.2b';
const DESKTOP_DEFAULT = 'gpu-qwen3-1.7b';
// iPhone: processor brains only (Safari kills tabs over ~1.5 GB and its graphics process crashes easily)
const fitsDevice = m => !IS_IOS || (m.engine === 'cpu' && (m.memMB <= 1100 || m.experimentalIOS));
// if a brain crashes or cannot start, OMEGA moves down this list
const LIGHTER = { 'gpu-qwen3-4b': 'gpu-qwen3-1.7b', 'gpu-llama-3b': 'gpu-qwen3-1.7b', 'gpu-coder-3b': 'gpu-qwen3-1.7b', 'gpu-qwen3-1.7b': 'cpu-qwen3-1.7b', 'cpu-qwen3-4b': 'cpu-qwen3-1.7b', 'cpu-qwen3-1.7b': 'cpu-qwen3-0.6b', 'cpu-llama-1b': 'cpu-qwen3-0.6b', 'cpu-lfm2.5-1.2b': 'cpu-qwen3-0.6b', 'cpu-qwen3.5-0.8b': 'cpu-qwen3-0.6b', 'cpu-qwen3-0.6b': 'cpu-qwen2.5-0.5b' };
// how smart each brain is (for "a better brain is available" suggestions)
const RANK = { 'cpu-qwen2.5-0.5b': 1, 'cpu-qwen3-0.6b': 2, 'cpu-llama-1b': 3, 'cpu-qwen3.5-0.8b': 3, 'cpu-qwen3-1.7b': 4, 'cpu-lfm2.5-1.2b': 4.5, 'gpu-qwen3-1.7b': 5, 'gpu-llama-3b': 5, 'gpu-coder-3b': 5, 'cpu-qwen3-4b': 6, 'gpu-qwen3-4b': 7 };
const isGpuCrash = e => /device (was )?lost|disposed|external instance|mapAsync|GPUDevice|out of memory|OOM|allocation|WebGPU|Instance reference|graphics adapter|memory access out of bounds|RuntimeError|Aborted\(/i.test(String((e && e.message) || e));

// ---------------- small helpers ----------------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clip = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) + '…' : s; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('omega.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('omega.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};

// ---------------- state ----------------
let profile = store.get('profile', { name: '', city: 'Los Angeles', about: '', style: '' });
let facts = store.get('facts', []);
let lessons = store.get('lessons', []);
let liked = store.get('liked', []);
let chats = store.get('chats', []);
let settings = store.get('settings', { model: IS_PHONE ? PHONE_DEFAULT : DESKTOP_DEFAULT, live: true, auto: true, fresh: true });
if (settings.auto === undefined) settings.auto = true;
if (!MODELS.some(m => m.key === settings.model)) settings.model = IS_PHONE ? PHONE_DEFAULT : DESKTOP_DEFAULT; // upgrade from older versions
if (!fitsDevice(MODELS.find(m => m.key === settings.model))) settings.model = PHONE_DEFAULT;
let crashNote = '';
// crash protection: if the page died while a brain was loading or answering, retry the same saved brain;
// only after it dies twice in a row, move to a lighter brain, and only to one that's already saved (never force a new download)
let crashFrom = null, crashBlocked = false;
(() => {
  const f = store.get('inflight', null); store.set('inflight', null);
  if (!f || Date.now() - f.t > 10 * 60 * 1000) return;
  const c = store.get('crashes', null), n = c && c.model === f.model ? c.n + 1 : 1;
  store.set('crashes', { model: f.model, n });
  if (n >= 2) crashFrom = f.model;
})();
store.set('settings', settings); // keep the migrated setting
// the page going into the background (switching apps, locking the phone) is not a crash
let inflightRec = null;
const setInflight = rec => { inflightRec = rec; store.set('inflight', document.visibilityState === 'hidden' ? null : rec); };
document.addEventListener('visibilitychange', () => store.set('inflight', document.visibilityState === 'hidden' ? null : inflightRec));
addEventListener('pagehide', () => store.set('inflight', null));
// choose a brain that is already saved on this device, so OMEGA never asks to download again when one is there
async function pickSavedBrain() {
  if (crashFrom) {
    let k = LIGHTER[crashFrom];
    while (k) { if (fitsDevice(modelOf(k)) && await isCached(modelOf(k)).catch(() => false)) { settings.model = k; crashNote = 'Your device ran low on memory twice, so OMEGA switched to a lighter brain that was already saved.'; break; } k = LIGHTER[k]; }
    if (settings.model === crashFrom) crashBlocked = true; // nothing lighter is saved: ask before trying again
    else store.set('crashes', null);
    crashFrom = null; store.set('settings', settings);
  }
  if (await isCached(modelOf(settings.model)).catch(() => false)) return;
  const order = MODELS.filter(fitsDevice).sort((a, b) => (a.engine === 'cpu' ? 0 : 1) - (b.engine === 'cpu' ? 0 : 1) || (RANK[b.key] || 0) - (RANK[a.key] || 0));
  for (const m of order) if (await isCached(m).catch(() => false)) { settings.model = m.key; store.set('settings', settings); return; }
  // nothing downloaded yet: suggest the best brain for this device
  if (settings.auto) { const d = await detectDevice(); if (d.rec !== settings.model) { settings.model = d.rec; store.set('settings', settings); } }
}
let chat = null, busy = false, stopFlag = false, voiceAsk = false; // voiceAsk: the question was spoken, so read the answer aloud
let webllm = null, wllamaMod = null, engine = null, loadedKey = null, loading = null, hasF16 = null;
const codes = {}; let seq = 0;

// ---------------- markdown + code blocks ----------------
function inline(t) {
  t = String(t).replace(/\\\(\s?|\s?\\\)/g, '').replace(/\\(times|cdot)\b/g, '×').replace(/\\pm\b/g, '±').replace(/\\sqrt\{([^}]*)\}/g, '√($1)').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)'); // math written in LaTeX shows as plain math
  return esc(t).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/~~([^~\n]+)~~/g, '<s>$1</s>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s.,!?)]|$)/g, '$1<i>$2</i>').replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s.,!?)]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (m, a, u) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`)
    .replace(/(^|[\s(])(https:\/\/[^\s<)"]+[^\s<)".,!?])/g, (m, pre, u) => `${pre}<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https:\/\/(www\.)?/, '').slice(0, 48)}</a>`);
}
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
function mdBlock(t) {
  let h = '', list = null, para = [];
  const flushP = () => { if (para.length) { h += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } };
  const listHtml = L => `<${L.t}${L.start > 1 ? ` start="${L.start}"` : ''}>` + L.items.map(x => '<li>' + x.x.split('\n').map(inline).join('<br>') + (x.sub ? listHtml(x.sub) : '') + '</li>').join('') + `</${L.t}>`;
  const flushL = () => { if (list) { h += listHtml(list); list = null; } };
  const ITEM = /^(\s*)(?:([-*•])|(\d+)[.)])\s+(.*)/; // 3.27.0: nested lists (an indented "- sub" under a "1. step") stay nested, like Claude's answers
  const addItem = (ind, t, start, text) => {
    if (list && ind >= list.ind + 2 && list.items.length) { const last = list.items[list.items.length - 1]; if (!last.sub || last.sub.t !== t) last.sub = { t, items: [], start }; last.sub.items.push({ x: text }); return; }
    if (!list || list.t !== t) { flushL(); list = { t, items: [], start, ind }; } list.items.push({ x: text });
  };
  const nextLine = i => { while (i < lines.length && !lines[i].trim()) i++; return lines[i] || ''; };
  const lines = t.split('\n');
  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li]; const l = raw.trimEnd(); let m;
    if (/^\s*(\\\[|\\\]|\$\$)\s*$/.test(l)) continue; // LaTeX math fences: just show the math
    if (!l.trim()) { flushP(); const nx = nextLine(li + 1), nm = nx.match(ITEM); if (!(list && nm && (nm[1].length >= list.ind + 2 || (list.t === 'ol' ? nm[3] : nm[2])))) flushL(); continue; } // "1. …" blank line "2. …" stays one list (it used to restart at 1)
    if ((m = l.match(/^\s*!\[([^\]]*)\]\((https:\/\/image\.pollinations\.ai\/[^)\s]+)\)\s*$/))) { flushP(); flushL(); h += `<div class="genimg" data-src="${esc(m[2])}" data-alt="${esc(m[1])}"><div class="ph"><span class="spinner"></span> Making your picture…</div></div>`; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && li + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[li + 1])) {
      flushP(); flushL(); const head = cells(l); li += 2; const rows = [];
      while (li < lines.length && /^\s*\|.*\|\s*$/.test(lines[li])) rows.push(cells(lines[li++]));
      li--; h += `<div class="tablewrap"><table><thead><tr>${head.map(c => '<th>' + inline(c) + '</th>').join('')}</tr></thead><tbody>${rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`; continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { flushP(); flushL(); h += '<hr>'; continue; }
    if ((m = l.match(/^\s*>\s?(.*)/))) { // 3.33.0: one quote block for all its lines (a drafted text or email), with a Copy button, like Claude's drafts
      flushP(); flushL(); const q = [m[1]]; while (li + 1 < lines.length && /^\s*>/.test(lines[li + 1])) q.push(lines[++li].replace(/^\s*>\s?/, ''));
      const paras = q.join('\n').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean), draft = q.join(' ').length > 60 || q.filter(x => x.trim()).length >= 3; // long or several lines (text read from a photo): copyable
      h += `<blockquote${draft ? ' class="draft"' : ''}>${paras.map(x => '<p>' + x.split('\n').map(inline).join('<br>') + '</p>').join('')}${draft ? '<button type="button" class="qcopy" data-copyq>Copy</button>' : ''}</blockquote>`; continue; }
    if ((m = l.match(/^#{1,6}\s+(.*)/))) { flushP(); flushL(); h += '<h3>' + inline(m[1]) + '</h3>'; continue; }
    if ((m = l.match(ITEM))) { flushP(); addItem(m[1].length, m[2] ? 'ul' : 'ol', m[3] ? +m[3] : 1, m[4].replace(/^\[ \]\s+/, '☐ ').replace(/^\[[xX]\]\s+/, '☑ ')); continue; } // 3.30.0: "- [ ] task" checklists show as boxes
    if (list && !para.length && /^\s{2,}\S/.test(l)) { const last = list.items[list.items.length - 1], tgt = last.sub ? last.sub.items[last.sub.items.length - 1] : last; tgt.x += '\n' + l.trim(); continue; } // an indented line under a list item belongs to it
    flushL(); para.push(l);
  }
  flushP(); flushL(); return h;
}
const isWebLang = (lang, code) => /^(html|htm)$/.test(lang) || (!lang && /^\s*<(!doctype|html)/i.test(code));
function appKind(code, text) { return /\b(game|flappy|snake|tetris|pong|score|jump|player|enemy)\b/i.test(code + ' ' + text) ? 'game' : 'app'; }
function appTitle(code, kind) { const m = code.match(/<title>([^<]{1,60})<\/title>/i) || code.match(/<h1[^>]*>([^<]{1,60})<\/h1>/i); return m ? m[1].trim() : (kind === 'game' ? 'Your game' : 'Your app'); }
// "Plan: a · b · c" at the very start of a Code mode answer (3.28.0)
function planOf(text, live) {
  const m = /^\s*(?:\*\*)?plan:?(?:\*\*)?:?[ \t]*([^\n]+)(?:\n|$)/i.exec(text);
  if (!m || !(/```/.test(text) || live && document.querySelector('#codeChip') && document.querySelector('#codeChip').getAttribute('aria-pressed') === 'true')) return null;
  const items = m[1].replace(/\*\*/g, '').split(/\s*(?:·|•|;|\||→|->)\s*|\s+\d[.)]\s+|^\d[.)]\s+/).map(x => x.trim().replace(/[.,]$/, '')).filter(x => x && x.length <= 70);
  if (items.length < 2 || items.length > 6) return null;
  const pre = text.slice(0, m.index + m[0].length), i = text.indexOf('```');
  let rest = (i >= 0 ? text.slice(pre.length, i) : text.slice(pre.length)).split(m[0].trim()).join('\n\n'); // some free brains repeat the plan line
  const seen = new Set(); rest = rest.split(/\n\s*\n/).filter(x => { const k = x.trim(); if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; }).join('\n\n');
  return { items, rest: rest + (i >= 0 && !/\n$/.test(rest) ? '\n' : '') };
}
function render(el, text, live) {
  if (!el.id) el.id = 'x' + (++seq);
  text = String(text || '');
  const parts = text.split(/```([\w+#.-]*)[^\n]*\n?([\s\S]*?)(?:```|$)/);
  const openFence = live && ((text.match(/```/g) || []).length % 2 === 1); // a code block is still being written
  let h = '', k = 0;
  const pl = planOf(text, live);
  if (pl) { // Code mode's short plan, shown like Claude Code's to-do list: ticks itself off as the app gets written
    const lines = parts.length > 2 ? String(parts[2] || '').split('\n').length : 0, done = pl.items.length && !openFence && parts.length > 2;
    const nDone = done ? pl.items.length : parts.length > 2 ? Math.min(pl.items.length - 1, Math.floor(lines / 30) + 1) : 0;
    h += `<div class="plan"><div class="planhd">Plan</div><ol>${pl.items.map((x, j) => `<li class="${j < nDone ? 'did' : j === nDone && live ? 'now' : 'todo'}">${esc(x)}</li>`).join('')}</ol></div>`;
    parts[0] = pl.rest;
  }
  for (let i = 0; i < parts.length; i += 3) {
    h += mdBlock(parts[i] || '');
    if (i + 2 < parts.length) {
      const lang = (parts[i + 1] || '').toLowerCase(), code = parts[i + 2] || '', id = el.id + '-' + (k++);
      codes[id] = { lang, code };
      const run = /^(js|javascript)$/.test(lang) ? 'Run' : /^(html|htm|svg)$/.test(lang) ? 'Preview' : /^(py|python)$/.test(lang) ? 'Run' : '';
      const codeBox = (hidden) => `<div class="code"${hidden ? ` hidden id="c-${id}"` : ''}><div class="cbar"><span>${esc(lang || 'code')}</span><button data-copy="${id}">Copy</button>${run && !hidden ? `<button data-run="${id}">${run}</button>` : ''}</div><pre><code>${esc(code)}</code></pre><div class="runout" id="r-${id}"></div></div>`;
      if (isWebLang(lang, code)) {
        const kind = appKind(code, text), building = openFence && i + 3 >= parts.length - 1;
        if (building) {
          const lines = code.split('\n').length;
          h += `<div class="appcard building"><div class="appicon"><span class="spinner"></span></div><div class="appinfo"><b>Building your ${kind}<span class="dots"></span></b><div class="sub">${lines < 3 ? 'Planning it out' : `Writing the code · ${lines} lines so far`}</div><div class="bar"><div class="fill indet"></div></div></div></div>`;
        } else {
          h += `<div class="appcard"><div class="appicon">${kind === 'game' ? '🎮' : '✨'}</div><div class="appinfo"><b>${esc(appTitle(code, kind))}</b><div class="sub">Ready to ${kind === 'game' ? 'play' : 'use'} · made by OMEGA</div><div class="appbtns"><button class="primary" data-play="${id}">▶ ${kind === 'game' ? 'Play' : 'Open'}</button><a class="btn" data-linkfor="${id}" target="_blank" rel="noopener">🔗 Link</a><button data-showcode="${id}">Code</button><button data-dl="${id}">Download</button></div></div></div>` + codeBox(true);
          makeLink(code).then(u => { const a = document.querySelector(`[data-linkfor="${id}"]`); if (a) a.href = u; }).catch(() => { });
        }
        continue;
      }
      h += codeBox(false);
    }
  }
  if (live && !h.trim()) h = '<div class="thinking">Thinking<span class="dots"></span></div>';
  el.innerHTML = h;
  if (!live) hydratePics(el);
}
// a real link to the app: the code is packed (compressed) into the address of play.html
const linkCache = new Map();
async function makeLink(code) {
  if (linkCache.has(code)) return linkCache.get(code);
  const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const raw = new TextEncoder().encode(code);
  let hash;
  try { const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); hash = 'z' + b64u(z); }
  catch (e) { hash = 'r' + b64u(raw); }
  const u = new URL('play.html', location.href).href + '#' + hash;
  linkCache.set(code, u); return u;
}
// apps run in a locked-down frame where saving data (localStorage) is blocked; give them a pretend one so they don't crash
const STORAGE_SHIM = "<script>(function(){function mem(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('x')}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(_){}}})})();<\/script>";
const withShim = code => /<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + STORAGE_SHIM) : STORAGE_SHIM + code;
function openPlayer(code) {
  closePlayer();
  const kind = appKind(code, '');
  const p = document.createElement('div'); p.className = 'player'; p.id = 'player';
  p.innerHTML = `<div class="pbar"><button class="pclose" aria-label="Close">✕ Close</button><span class="ptitle">${esc(appTitle(code, kind))}</span><button class="pcopy">🔗 Copy link</button></div>`;
  const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-pointer-lock'); f.setAttribute('allow', 'autoplay; fullscreen'); f.srcdoc = withShim(code); p.appendChild(f);
  document.body.appendChild(p);
  p.querySelector('.pclose').onclick = closePlayer;
  p.querySelector('.pcopy').onclick = async e => { const b = e.currentTarget, u = await makeLink(code); if (navigator.share) { navigator.share({ title: appTitle(code, kind), url: u }).catch(() => { }); } else copyText(u, b); };
  setTimeout(() => { try { f.focus(); } catch (e) { } }, 300);
}
function closePlayer() { const p = document.getElementById('player'); if (p) p.remove(); }
function copyText(text, b) {
  const done = ok => { if (!b) return; const o = b.innerHTML; b.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(() => { b.innerHTML = o; }, 1400); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
  else { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove(); done(ok); }
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-copy],[data-copyq],[data-run],[data-play],[data-showcode],[data-linkfor],[data-dl]'); if (!b) return;
  if (b.hasAttribute('data-copyq')) { const q = b.closest('blockquote'); copyText([...q.querySelectorAll('p')].map(p => p.innerText.trim()).join('\n\n'), b); return; }
  if (b.dataset.dl && codes[b.dataset.dl]) { downloadApp(codes[b.dataset.dl].code); const o = b.textContent; b.textContent = 'Saved'; setTimeout(() => { b.textContent = o; }, 1400); return; }
  if (b.dataset.play && codes[b.dataset.play]) { openPlayer(codes[b.dataset.play].code); return; }
  if (b.dataset.showcode) { const c = document.getElementById('c-' + b.dataset.showcode); if (c) { c.hidden = !c.hidden; b.textContent = c.hidden ? 'Code' : 'Hide code'; } return; }
  if (b.dataset.linkfor) { if (!b.getAttribute('href')) { e.preventDefault(); const c = codes[b.dataset.linkfor]; const w = window.open('', '_blank'); if (c) makeLink(c.code).then(u => { b.href = u; if (w) w.location.href = u; else location.href = u; }); } return; } // a new tab, so OMEGA stays open
  if (b.dataset.copy && codes[b.dataset.copy]) copyText(codes[b.dataset.copy].code, b);
  if (b.dataset.run && codes[b.dataset.run]) runCode(codes[b.dataset.run], document.getElementById('r-' + b.dataset.run));
});

// ---------------- code runner ----------------
function runCode({ lang, code }, out) {
  out.innerHTML = '';
  if (/^(html|htm|svg)$/.test(lang)) { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals'); f.srcdoc = withShim(code); out.appendChild(f); return; }
  const line = (t, bad) => { const d = document.createElement('div'); if (bad) d.className = 'e'; d.textContent = t; out.appendChild(d); };
  runBoxed(/^(py|python)$/.test(lang) ? 'py' : 'js', code, line);
}
// Runs code inside a sandboxed frame (its own locked-down origin, so it can't read chats, memory or saved brains),
// in a worker so an endless loop can't freeze OMEGA. Stops after 20 seconds (60 the first time Python loads).
function runBoxed(kind, code, line) {
  const id = 'b' + Math.random().toString(36).slice(2);
  const workerSrc = kind === 'py'
    ? `importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');(async()=>{try{const py=await loadPyodide();postMessage({v:'Python ready.'});py.setStdout({batched:t=>postMessage({v:t})});py.setStderr({batched:t=>postMessage({e:1,v:t})});const r=await py.runPythonAsync(CODE);if(r!==undefined&&r!==null)postMessage({v:'→ '+r})}catch(e){postMessage({e:1,v:String(e.message||e)})}postMessage({end:1})})();`
    : `const f=a=>a.map(x=>{try{return typeof x==='string'?x:JSON.stringify(x)}catch(e){return String(x)}}).join(' ');console.log=console.info=(...a)=>postMessage({v:f(a)});console.error=console.warn=(...a)=>postMessage({e:1,v:f(a)});(async()=>{try{await (0,eval)('(async()=>{'+CODE+'\\n})()')}catch(e){console.error(String(e))}postMessage({end:1})})();`;
  const html = `<!DOCTYPE html><script>const id=${JSON.stringify(id)},src=${JSON.stringify(workerSrc.replace('CODE', () => JSON.stringify(code))).replace(/<\/(script)/gi, '<\\/$1')};const send=m=>parent.postMessage(Object.assign({box:id},m),'*');try{const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));w.onmessage=e=>send(e.data);w.onerror=e=>{e.preventDefault();send({e:1,v:'Error: '+(e.message||'script error')});send({end:1})}}catch(e){send({e:1,v:"Code can't run here: "+e.message});send({end:1})}<\/script>`;
  const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.display = 'none'; f.srcdoc = html;
  const done = msg => { clearTimeout(t); removeEventListener('message', on); f.remove(); if (msg) line(msg[0], msg[1]); };
  const on = e => { const d = e.data; if (!d || d.box !== id || e.source !== f.contentWindow) return; if (d.end) done(['Done.']); else line(String(d.v), d.e); };
  addEventListener('message', on);
  const t = setTimeout(() => done(['Stopped after ' + (kind === 'py' && !pyLoadedOnce ? 60 : 20) + ' seconds.', 1]), (kind === 'py' && !pyLoadedOnce ? 60 : 20) * 1000);
  if (kind === 'py') { line(pyLoadedOnce ? 'Running…' : 'Loading Python (first time takes ~10 seconds)…'); pyLoadedOnce = true; } else line('Running…');
  document.body.appendChild(f);
}
let pyLoadedOnce = false;

// ---------------- time ----------------
function nowLine() {
  const d = new Date(); let tz = '', full = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
  try { full = d.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }); } catch (e) { full = d.toString(); }
  return `Right now it is ${full}${tz ? ' (' + tz + ')' : ''}.`;
}

// ---------------- live info (free, no keys) ----------------
// one automatic retry when a source is slow or the connection blips (not when it answers with an error)
async function fetchT(url, o = {}) {
  try { return await fetchOnce(url, o); }
  catch (e) { if (/^HTTP 4/.test(e.message) || navigator.onLine === false) throw e; return await fetchOnce(url, o); }
}
async function fetchOnce(url, { ms = 9000, type = 'json', headers } = {}) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, headers ? { signal: c.signal, headers } : { signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return type === 'json' ? await r.json() : await r.text();
  } finally { clearTimeout(t); }
}
const WMO = { 0: 'clear sky', 1: 'mostly clear', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 48: 'freezing fog', 51: 'light drizzle', 53: 'drizzle', 55: 'heavy drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 66: 'freezing rain', 67: 'heavy freezing rain', 71: 'light snow', 73: 'snow', 75: 'heavy snow', 80: 'rain showers', 81: 'rain showers', 82: 'violent rain showers', 95: 'thunderstorm', 96: 'thunderstorm with hail', 99: 'thunderstorm with hail' };
const NOT_PLACE = /^(today|tonight|tomorrow|now|right now|this|next|the|my|a|an|it|me|here|there|work|school|home|night|morning|evening|afternoon|weekend|week|all|least|most|first|last|once|times?)\b/i;
const FILLER = /\s+\b(like|tho|though|bro|rn|please|pls|at all|outside|area|today|tonight|tomorrow|this weekend|this week)\b.*$/i;
function placeFrom(text) {
  const p = rawPlace(text).replace(FILLER, '').trim();
  if (p && PLACE_ALIASES[p.toLowerCase()]) return p;
  return !p || NOT_PLACE.test(p) ? (profile.city || 'Los Angeles') : p;
}
function rawPlace(text) {
  const m = text.match(/\b(?:in|for|at|near)\s+([A-Za-z][A-Za-z .'-]{1,40}?)(?:,\s*[A-Za-z .]+)?\s*(?:\?|!|\.|$|\b(?:today|tonight|tomorrow|right now|now|this week|this weekend|later)\b)/i);
  return m ? m[0].replace(/^\s*(in|for|at|near)\s+/i, '').replace(/\s*(\?|!|\.|\b(today|tonight|tomorrow|right now|now|this week|this weekend|later)\b).*$/i, '').trim() : '';
}
const PLACE_ALIASES = { la: 'Los Angeles', 'l.a.': 'Los Angeles', nyc: 'New York', ny: 'New York', sf: 'San Francisco', dc: 'Washington', vegas: 'Las Vegas', philly: 'Philadelphia', 'the bay': 'San Francisco', oc: 'Santa Ana', sd: 'San Diego', chi: 'Chicago', atl: 'Atlanta', nola: 'New Orleans', cdmx: 'Mexico City', 'mexico city': 'Mexico City' };
// places you ask about are remembered for 30 days (on this phone only), so "weather in LA" twice doesn't look LA up twice (~0.6-1 s each time)
const geoMem = {};
async function geocode(place) {
  const k0 = place.trim().replace(/[.!?]+$/, '').toLowerCase().replace(/\s+/g, ' ');
  const G = geoMem[k0] || (store.get('geo', {}) || {})[k0];
  if (G && G.r && Date.now() - G.t < 30 * 864e5) return geoMem[k0] = G, G.r;
  const r = await geocodeNet(place);
  try { const e = { t: Date.now(), r: Object.assign({}, r) }; geoMem[k0] = e; const all = store.get('geo', {}) || {}; all[k0] = e; const ks = Object.keys(all); if (ks.length > 80) ks.sort((x, y) => all[x].t - all[y].t).slice(0, ks.length - 80).forEach(x => delete all[x]); store.set('geo', all); } catch (e) { }
  return r;
}
async function geocodeNet(place) {
  const raw = place.trim().replace(/[.!?]+$/, ''); const key = raw.toLowerCase();
  const name = PLACE_ALIASES[key] || raw.split(',')[0];
  // try the full name, then drop extra words from the end ("san diego california" -> "san diego")
  let rs = [], words = name.trim().split(/\s+/);
  for (let n = words.length; n >= 1 && !rs.length && n > words.length - 3; n--) {
    const g = await fetchT(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(words.slice(0, n).join(' '))}&count=8&language=en&format=json`);
    rs = (g && g.results) || [];
  }
  if (!rs.length) throw new Error('Place not found: ' + raw);
  const wantState = (raw.split(',')[1] || '').trim().toLowerCase();
  // prefer: matching state/country if given, then the biggest city (US cities get a 5x boost)
  const score = r => (wantState && ((r.admin1 || '').toLowerCase().startsWith(wantState) || (r.country_code || '').toLowerCase() === wantState) ? 1e12 : 0) + (r.population || 1000) * (r.country_code === 'US' ? 5 : 1);
  return rs.slice().sort((a, b) => score(b) - score(a))[0];
}
async function weatherData(p) {
  try {
    const w = await fetchT(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=7`);
    const c = w.current, d = w.daily;
    return { src: 'Open-Meteo', url: 'https://open-meteo.com/', now: { t: c.temperature_2m, feels: c.apparent_temperature, desc: WMO[c.weather_code] || 'mixed', wind: c.wind_speed_10m },
      days: d.time.map((date, i) => ({ date, desc: WMO[d.weather_code[i]] || 'mixed', hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i], rain: d.precipitation_probability_max[i] ?? 0 })) };
  } catch (e) {
    // backup source (3 days) when Open-Meteo is busy
    const w = await fetchT(`https://wttr.in/${p.latitude.toFixed(3)},${p.longitude.toFixed(3)}?format=j1`, { ms: 12000 });
    const c = w.current_condition[0];
    return { src: 'wttr.in', url: 'https://wttr.in/', now: { t: +c.temp_F, feels: +c.FeelsLikeF, desc: (c.weatherDesc[0].value || 'mixed').toLowerCase().trim(), wind: +c.windspeedMiles },
      days: w.weather.map(x => ({ date: x.date, desc: ((x.hourly[4] || x.hourly[0]).weatherDesc[0].value || 'mixed').toLowerCase().trim(), hi: +x.maxtempF, lo: +x.mintempF, rain: Math.max(...x.hourly.map(h => +h.chanceofrain || 0)) })) };
  }
}
async function toolWeather(text) {
  const p = await geocode(placeFrom(text));
  const w = await weatherData(p), where = [p.name, p.admin1, p.country_code].filter(Boolean).join(', ');
  const lt = text.toLowerCase(), D = w.days, idx = D.map((_, i) => i);
  const dow = i => new Date(D[i].date + 'T12:00').getDay(); // 0 = Sunday, 6 = Saturday
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const named = DAYS.map((n, k) => new RegExp('\\b' + n).test(lt) ? k : -1).filter(k => k >= 0);
  let want = /weekend/.test(lt) ? idx.filter(i => dow(i) === 0 || dow(i) === 6)
    : named.length ? idx.filter(i => named.includes(dow(i)))
    : /week|days|next few|forecast/.test(lt) ? idx
    : /tomorrow/.test(lt) ? [1] : [0];
  let note = '';
  if (!want.length) { want = [0]; if (/weekend/.test(lt) || named.length) note = `(The forecast from ${w.src} only goes ${D.length} days ahead, so that day isn't available yet.)`; }
  const dayName = i => i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(D[i].date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long' });
  const dayLine = i => `${dayName(i)}: ${D[i].desc}, high ${Math.round(D[i].hi)}°F, low ${Math.round(D[i].lo)}°F, ${D[i].rain}% chance of rain`;
  const nowLine = `Right now: ${Math.round(w.now.t)}°F (feels like ${Math.round(w.now.feels)}°F), ${w.now.desc}, wind ${Math.round(w.now.wind)} mph`;
  const lines = [nowLine, ...want.map(dayLine), note].filter(Boolean);
  return { label: 'Weather', text: `WEATHER in ${where} (${w.src}, live). Use these exact numbers:\n` + lines.join('\n'), plain: `🌤 ${where}\n` + lines.join('\n'), sources: [{ title: w.src, url: w.url }] };
}
function parseRSS(xml, n) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  return [...doc.querySelectorAll('item')].slice(0, n).map(it => {
    const g = s => (it.querySelector(s) || {}).textContent || '';
    return { title: g('title').trim(), link: g('link').trim(), date: g('pubDate').trim(), source: g('source').trim() };
  }).filter(x => x.title);
}
// "Wed, 25 Nov 2026 05:01:00 GMT" -> "Nov 25" (no clock time, so the brain can't mistake it for an event time)
function shortDate(d) { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function bingLink(l) { const m = l.match(/[?&]url=([^&]+)/); return m ? decodeURIComponent(m[1]) : l; }
async function toolNews(text) {
  const q = text.replace(/\b(news|latest|headlines?|what'?s|whats|happening|give me|show me|tell me|the|a|an|about|on|any|today|tonight|yesterday|last night|right now|update|updates|in the|who|what|when|where|did|does|do|is|was|were|are|won|win|score|of|for|with|going on|please|bro|hey|yo|omega|time|start|starts|what time|tonight'?s|how|go|going|went)\b/gi, ' ').replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim();
  let items = [];
  if (q.length > 2) {
    try { items = parseRSS(await fetchT(PROXY + 'https://www.bing.com/news/search?q=' + encodeURIComponent(q) + '&format=rss', { type: 'text', ms: 12000 }), 8).map(x => ({ ...x, link: bingLink(x.link) })); } catch (e) { }
    if (!items.length) { try { items = parseRSS(await fetchT(PROXY + `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:7d')}&hl=en-US&gl=US&ceid=US:en`, { type: 'text' }), 8); } catch (e) { } }
  }
  if (!items.length && q.length > 2) throw new Error('No news found about ' + q);
  if (!items.length) { try { items = parseRSS(await fetchT('https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml', { type: 'text' }), 8).map(x => ({ ...x, source: x.source || 'New York Times' })); } catch (e) { } }
  if (!items.length) { try { items = parseRSS(await fetchT(PROXY + 'https://www.bing.com/news/search?q=' + encodeURIComponent('top stories today') + '&format=rss', { type: 'text', ms: 12000 }), 8).map(x => ({ ...x, link: bingLink(x.link) })); } catch (e) { } }
  if (!items.length) throw new Error('No news sources answered');
  const srcName = x => x.source || (() => { try { return new URL(x.link).hostname.replace(/^www\./, ''); } catch (e) { return ''; } })();
  const plain = '📰 ' + (q.length > 2 ? 'News about ' + q : 'Top headlines') + ':\n' + items.slice(0, 5).map(x => '• ' + x.title + (srcName(x) && !x.title.includes(srcName(x)) ? ' — ' + srcName(x) : '')).join('\n');
  return { label: 'News', plain, text: `NEWS${q.length > 2 ? ' about "' + q + '"' : ' (top headlines)'} (live):\n` + items.map((x, i) => `${i + 1}. ${x.title}${srcName(x) && !x.title.includes(srcName(x)) ? ' — ' + srcName(x) : ''}${x.date ? ' (published ' + shortDate(x.date) + ')' : ''}`).join('\n'), sources: items.filter(x => /^https:\/\//.test(x.link)).slice(0, 5).map(x => ({ title: srcName(x) || x.title, url: x.link })) };
}
// Pull clean results out of a search page that Jina Reader turned into markdown (works for DuckDuckGo, Yahoo and others).
const ENGINE_HOSTS = /(^|\.)(duckduckgo\.com|yahoo\.com|yimg\.com|bing\.com|google\.com|jina\.ai|startpage\.com|brave\.com|msn\.com\/search)$/i;
function unwrapUrl(u) {
  let m = u.match(/[?&]uddg=([^&]+)/); if (m) return decodeURIComponent(m[1]);
  m = u.match(/\/RU=([^/]+)\/R[KS]=/); if (m) return decodeURIComponent(m[1]);
  m = u.match(/[?&]u=a1([^&]+)/); if (m) { try { return atob(m[1].replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { } }
  return u;
}
function parseSearchMarkdown(md) {
  const body = md.includes('Markdown Content:') ? md.split('Markdown Content:').pop() : md;
  const re = /\[((?:[^\[\]]|\[[^\]]*\])*)\]\((https?:\/\/[^)\s]+)\)/g;
  const res = [], seen = new Set(); let m;
  while ((m = re.exec(body)) && res.length < 6) {
    let url = unwrapUrl(m[2]); let host = '';
    try { const U = new URL(url); host = U.hostname; if (ENGINE_HOSTS.test(host) || /\.(png|jpe?g|gif|webp|ico)(\?|$)/i.test(U.pathname)) continue; } catch (e) { continue; }
    let title = m[1].replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/Image \d+:?/g, ' ');
    if (title.includes('###')) title = title.split('###').pop();
    title = title.replace(/https?:\/\/\S+(\s›\s\S+)*/g, ' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (title.length < 12) continue;
    const key = url.replace(/[?#].*$/, '').replace(/\/$/, '');
    if (seen.has(key)) continue; seen.add(key);
    const after = body.slice(re.lastIndex, re.lastIndex + 600).split(/\n\s*\n|\[!\[|\n\s*\*\s+\[|\n\d+\.\s*\[/)[0];
    const snip = after.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').replace(/^\s*www\.\S+\s*$/gm, '').replace(/\s+/g, ' ').trim();
    res.push({ title, url, snip: snip.slice(0, 300) });
  }
  return res;
}
function cleanQuery(text) {
  let t = String(text), was;
  do { was = t; t = t.replace(/^\s*(hey|yo|omega|bro|please|pls|can you|could you|search( for| up)?|look up|google)\b[, ]*/i, ''); } while (t !== was && t);
  return (t || String(text)).replace(/\s+/g, ' ').trim().slice(0, 200);
}
async function toolWeb(text) {
  const q = cleanQuery(text);
  const out = [], sources = [];
  const tasks = [
    (async () => { // DuckDuckGo instant answer
      const d = await fetchT(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1&t=omega`);
      const a = d.Answer || d.AbstractText || d.Definition;
      if (a) { out.push(`Quick answer (DuckDuckGo): ${clip(a, 700)}`); if (d.AbstractURL) sources.push({ title: d.AbstractSource || 'DuckDuckGo', url: d.AbstractURL }); }
    })(),
    (async () => { // web results: several engines read through Jina Reader, then a CORS proxy as backup
      const enc = encodeURIComponent(q);
      const engines = [
        ['DuckDuckGo', 'https://r.jina.ai/https://lite.duckduckgo.com/lite/?q=' + enc],
        ['Yahoo', 'https://r.jina.ai/https://search.yahoo.com/search?p=' + enc],
        ['DuckDuckGo', 'https://r.jina.ai/https://html.duckduckgo.com/html/?q=' + enc],
        ['DuckDuckGo', PROXY + 'https://lite.duckduckgo.com/lite/?q=' + enc, 'html'],
      ];
      let res = [], used = '';
      // race the first two, then fall back one by one
      const tryOne = async ([name, url, kind]) => {
        const t = await fetchT(url, { type: 'text', ms: 14000 });
        let r;
        if (kind === 'html') { const doc = new DOMParser().parseFromString(t, 'text/html'); r = [...doc.querySelectorAll('a.result-link, a.result__a')].slice(0, 6).map(a => { const row = a.closest('tr'); const sn = row && row.nextElementSibling ? row.nextElementSibling.textContent : ''; return { title: a.textContent.trim(), url: unwrapUrl(a.getAttribute('href') || '').replace(/^\/\//, 'https://'), snip: sn.trim() }; }).filter(x => x.title); }
        else r = parseSearchMarkdown(t);
        if (r.length < 2) throw new Error(name + ' gave no results');
        return [name, r];
      };
      try { [used, res] = await Promise.any(engines.slice(0, 2).map(tryOne)); }
      catch (e) { for (const eng of engines.slice(2)) { try { [used, res] = await tryOne(eng); break; } catch (_) { } } }
      if (!res.length) throw new Error('no results');
      out.push(`Web results (${used}):\n` + res.map((x, i) => `[${i + 1}] ${x.title} — ${clip(x.snip, 300)}`).join('\n'));
      res.forEach(x => { if (/^https:\/\//.test(x.url)) sources.push({ title: x.title, url: x.url }); });
    })(),
    (async () => { // Wikipedia
      const s = await fetchT(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=1`);
      const hit = s.query && s.query.search && s.query.search[0]; if (!hit) return;
      const p = await fetchT('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(hit.title.replace(/ /g, '_')));
      if (p.extract) { out.push(`Wikipedia — ${p.title}: ${clip(p.extract, 900)}`); sources.push({ title: 'Wikipedia: ' + p.title, url: (p.content_urls && p.content_urls.desktop && p.content_urls.desktop.page) || 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p.title) }); }
    })(),
  ];
  await Promise.allSettled(tasks);
  if (!out.length) throw new Error('No web sources answered');
  return { label: 'Web', text: `WEB SEARCH for "${q}" (live):\n` + out.join('\n\n'), sources };
}
// deep research: several searches + reading the top pages, then the brain writes a report with sources
async function toolResearch(text) {
  const q = cleanQuery(text.replace(/^(please\s+)?(do (some )?)?(deep\s+)?(research|deep dive)(\s+(on|into|about))?\s*/i, '')) || cleanQuery(text);
  const year = new Date().getFullYear();
  const runs = await Promise.allSettled([toolWeb(q), toolWeb(q + ' ' + year), toolWeb(q + ' pros and cons tips')]);
  const parts = [], sources = [], seen = new Set();
  for (const r of runs) if (r.status === 'fulfilled') { parts.push(r.value.text); for (const x of r.value.sources) if (!seen.has(x.url)) { seen.add(x.url); sources.push(x); } }
  if (!parts.length) throw new Error('No web sources answered');
  const pages = sources.filter(x => !/wikipedia|duckduckgo/i.test(x.url)).slice(0, 3);
  const reads = await Promise.allSettled(pages.map(x => toolRead(x.url)));
  for (const r of reads) if (r.status === 'fulfilled') parts.push(clip(r.value.text, 2500));
  return { label: 'Research', text: `DEEP RESEARCH on "${q}" (searched ${runs.filter(r => r.status === 'fulfilled').length} times and read ${reads.filter(r => r.status === 'fulfilled').length} pages just now). Write a clear, organized report with headings and bullet points, and cite sources by name:\n\n` + parts.join('\n\n'), sources: sources.slice(0, 8) };
}
// ---- Browse: read a page for real (free Jina Reader), with the pictures on it ----
// pages are kept for 10 minutes, so follow-ups ("what are the pictures on it?") and the agent never wait twice
const pageCache = new Map(), PAGE_TTL = 10 * 60 * 1000;
const PIC_SKIP = /\.svg(\?|$)|logo|icon|sprite|avatar|badge|pixel|spacer|blank\.|tracking|1x1|emoji|favicon|placeholder|loading|\.gif(\?|$)/i;
const picAlt = a => String(a || '').replace(/^Image\s*[\d,\s]*:?\s*/i, '').replace(/\s+/g, ' ').trim();
function pagePictures(md) {
  const out = [], seen = new Set(), re = /!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g; let m;
  while ((m = re.exec(md)) && out.length < 8) { const url = m[2], alt = picAlt(m[1]); if (seen.has(url) || PIC_SKIP.test(url) || PIC_SKIP.test(alt)) continue; seen.add(url); out.push({ url, alt: clip(alt, 220) }); }
  return out;
}
// a small, fast copy of any picture (free wsrv.nl image service): quick thumbnails on the phone, and pictures a brain can look at
const picProxy = (u, w = 320) => `https://wsrv.nl/?url=${encodeURIComponent(u.replace(/^https:\/\//, ''))}&w=${w}&h=${w}&fit=inside&output=jpg&q=70`;
// "go to nytimes.com", "open espn.com", "what's on theverge.com": the site to read (or a full link anywhere in the message)
const SITE_RE = /(?:^|\b)(?:go to|goto|open|visit|check out|check|read|look at|browse|pull up|load|summari[sz]e|what'?s (?:new |happening |up )?on|whats (?:new |happening )?on)\s+(?:the (?:site|website|page)\s+)?((?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|app|gov|edu|co|ai|tv|news|us|uk|ca|me|gg|info|fm)(?:\/[^\s,;!?)]*)?)(?=\.?(?:[\s,;!?)]|$))/i;
const PICS_ON_RE = /\b(?:pictures?|images?|photos?|pics?|screenshots?)\s+(?:on|from|at)\s+((?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|app|gov|edu|co|ai|tv|news|us|uk|ca|me|gg|info|fm)(?:\/[^\s,;!?)]*)?)(?=\.?(?:[\s,;!?)]|$))/i;
function siteURL(text) {
  const u = ((text.match(/https?:\/\/[^\s)<>"']+/) || [])[0] || '').replace(/[.,!?;:]+$/, '');
  if (u) return u;
  const m = text.match(SITE_RE) || text.match(PICS_ON_RE); if (!m || /@/.test(text.slice(Math.max(0, m.index - 1), m.index + m[0].length))) return '';
  return 'https://' + m[1].replace(/[.]+$/, '');
}
// 3.27.0: drop menus (runs of short link-only lines), long tracking links and filler lines before clipping, so the 4,500 characters OMEGA reads are the real stories
function pageClean(md) {
  const lines = md.split('\n'), out = [];
  const linkOnly = l => { const s = l.trim(); if (!s) return false; const rest = s.replace(/!?\[[^\]]*\]\([^)]*\)/g, '').replace(/^[*\-+•]\s*|^#{1,6}\s*|^\d+[.)]\s*/, '').trim(); const anchors = [...s.matchAll(/\[([^\]]*)\]\(/g)].map(m => m[1].replace(/[#*_]/g, '').trim()); return /\]\(/.test(s) && rest.length < 4 && anchors.every(a => a.length < 36 && a.split(/\s+/).length <= 5) || /^[*\-+]\s*$/.test(s) || /^(search|explore|menu|skip to (main )?content|close|open menu|sign in|log ?in|subscribe)$/i.test(s); };
  for (let i = 0; i < lines.length;) {
    if (linkOnly(lines[i])) { let j = i; while (j < lines.length && (linkOnly(lines[j]) || !lines[j].trim())) j++; const run = lines.slice(i, j).filter(l => l.trim()).length; if (run >= 3) { i = j; continue; } }
    out.push(lines[i]); i++;
  }
  return out.join('\n')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (x, a, u) => { u = u.replace(/[?#].*$/, ''); return u.length > 90 ? a : `[${a}](${u})`; })
    .replace(/\[\]\([^)]*\)/g, '').replace(/^\s*(\* \* \*|---+|advertisement|site search|search|back|explore)\s*$/gim, '').replace(/^(#{1,6}) (featured|highlights|suggested searches)\s*$/gim, '').replace(/\n{3,}/g, '\n\n').trim();
}
// 3.34.0: read pages with Jina's fast "direct" engine first (no browser start: real pages 3.3 s → 0.7 s, 14.6 s → 2.0 s) and only
// re-read with the full browser engine when the fast read came back thin (pages that build themselves with JavaScript, like ESPN or IMDb)
const pageParts = t => {
  let md = String(t).split('Markdown Content:').pop();
  const k = md.search(/\n\s*Images:\s*\n/); const imgPart = k >= 0 ? md.slice(k) : '';
  if (k >= 0) md = md.slice(0, k);
  const body0 = md.replace(/!\[([^\]]*)\]\([^)]*\)/g, (x, a) => picAlt(a) ? `[picture: ${clip(picAlt(a), 80)}]` : '');
  return { md, imgPart, body: pageClean(body0) };
};
// the fast read got only an empty shell: no title, "JavaScript is disabled / verify you're not a robot", an error, or next to no text
const pageShell = (t, p) => p.body.length < 120 || (p.body.length < 1500 && (/^Title:\s*$/m.test(String(t).split('Markdown Content:')[0]) || /\b(enable javascript|javascript is (disabled|required)|not a robot|captcha|just a moment|checking your browser|returned error \d{3}|access denied|please wait|loading\.\.\.)/i.test(p.body + String(t).split('Markdown Content:')[0])));
async function toolRead(url, o = {}) {
  const hit = !o.fresh && pageCache.get(url); if (hit && Date.now() - hit.t < PAGE_TTL) return { ...hit.v, cached: true };
  let t, p = null; // ask for the picture list too; if that extra ask is ever refused, read the page the plain way
  try { t = await fetchOnce('https://r.jina.ai/' + url, { type: 'text', ms: 12000, headers: { 'X-With-Images-Summary': 'true', 'X-Engine': 'direct' } }); p = pageParts(t); if (pageShell(t, p)) p.shell = true; }
  catch (e) { if (/^HTTP 4/.test(e.message) || stopFlag) throw e; }
  if (!p || p.shell) {
    try { t = await fetchOnce('https://r.jina.ai/' + url, { type: 'text', ms: 20000, headers: { 'X-With-Images-Summary': 'true' } }); }
    catch (e) { if (/^HTTP 4/.test(e.message) || stopFlag) { if (p) t = null; else throw e; } else t = await fetchT('https://r.jina.ai/' + url, { type: 'text', ms: 20000 }).catch(e2 => { if (p) return null; throw e2; }); }
    if (t != null) { const q = pageParts(t); if (!p || q.body.length >= p.body.length) p = q; }
  }
  const { md, imgPart, body } = p;
  const images = pagePictures(imgPart + '\n' + md);
  const pics = images.length ? `\n\nPICTURES ON THE PAGE (${images.length}, with the captions the site gave them):\n` + images.map((p, i) => `${i + 1}. ${p.alt || '(no caption)'}`).join('\n') : '';
  const v = { label: 'Page', text: `PAGE CONTENT of ${url} (read just now):\n` + clip(body, 4500) + pics, sources: [{ title: url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40), url }], images, url, body: clip(body, 30000) };
  pageCache.set(url, { t: Date.now(), v }); if (pageCache.size > 20) pageCache.delete(pageCache.keys().next().value);
  return v;
}
// 3.34.0: Watch a page (like a page monitor): "watch nasa.gov and tell me when it changes", "tell me when 'in stock' shows up on
// <link>". OMEGA asks first, then re-reads the page every N minutes while OMEGA is open (and right when you open it again) and
// posts in the chat what's new. iPhone pauses web apps in the background, so nothing runs while OMEGA is closed. Free (Jina Reader).
const WATCH_DOMAIN = /\b((?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|app|gov|edu|co|ai|tv|news|us|uk|ca|me|gg|info|fm|shop|store)(?:\/[^\s,;!?)"']*)?)(?=\.?(?:[\s,;!?)"']|$))/i;
const WATCH_WHEN = /\b(watch|keep (an )?eye on|monitor|keep checking|check (it |back |again )?(every|each))\b[\s\S]{0,80}\b(tell|let|notify|ping|alert|text|message) me\b|\b((tell|let|notify|ping|alert) me( know)?|lmk) (when|if|once|as soon as)\b[\s\S]{0,140}\b(changes?|changed|updates?|updated|goes live|is live|in stock|available|drops?|posts?|shows? up|appears?|says?|mentions?|is out)\b|^(?:please |hey |yo |ok |omega,? )*(?:can you |could you )?(watch|monitor|keep an eye on|keep checking) (this |that |the )?(page|site|website|link|https?:|[a-z0-9-]+\.[a-z]{2,})/i;
const WATCH_STOP = /\b(stop|quit|cancel|don'?t|no more|turn off|end|remove)\b[\s\S]{0,20}\b(watching|monitoring|checking|tracking|page watch(es)?|keeping an eye)\b|\bunwatch\b/i;
const WATCH_LIST = /\b(what|which)\b[\s\S]{0,20}\b(pages?|sites?|websites?|links?)\b[\s\S]{0,30}\b(are you|you'?re|r u|you are|r you) (watching|monitoring|checking|keeping an eye on)\b|^(?:show |list )?(my |the )?(page )?watch ?(es|list)\??$/i;
let watches = store.get('watches', []);
const watchSave = () => { store.set('watches', watches); try { renderWatches(); } catch (e) { } };
const watchHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const WATCH_TIMEY = /\b(\d+ ?(s|sec|secs|seconds?|m|mins?|minutes?|h|hrs?|hours?) ago|just now|updated|last updated|as of|copyright|©|all rights reserved|cookies?|advertisement)\b|^\W*\d{1,2}:\d\d/i;
function watchLines(body) { // the page's real lines (text of links kept, addresses dropped), without clocks / "5 min ago" lines that change every visit
  const out = new Map();
  for (let l of String(body || '').split('\n')) {
    l = l.replace(/\[picture:[^\]]*\]/gi, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[\s*\]|\(\s*\)/g, '').replace(/[*_#>`|]+/g, ' ').replace(/^\s*([-+•]|\d+[.)])\s+/, '').replace(/\s+/g, ' ').trim();
    if (l.length < 20 || WATCH_TIMEY.test(l)) continue;
    const k = watchHash(l.toLowerCase().replace(/[^a-z0-9$%.,]+/g, ' ').trim()); if (!out.has(k)) out.set(k, l);
  }
  return out;
}
function watchWord(t) { // what to wait for: 'in stock', or words in quotes, or "when it says X"
  const q = t.match(/["“”‘’']([^"“”‘’']{2,40})["“”‘’']/); if (q && !/^(s|re|ll|ve|d|m|t)\b/i.test(q[1])) return q[1].trim();
  if (/\b(back )?in stock\b/i.test(t)) return 'in stock';
  const m = t.match(/\b(?:says|mentions|shows|has|lists)\s+([a-z0-9$][\w$ .-]{1,30}?)(?=[?.!,]|\s+(?:on|at|in)\b|$)/i); return m && !/^(something|anything|new|changes?|updates?|up)$/i.test(m[1].trim()) ? m[1].trim() : '';
}
function watchEvery(t) { const m = t.match(/\bevery\s+(\d{1,4}|an?|one)?\s*(min(?:ute)?s?|m|h(?:ou)?rs?|hours?|h|days?)\b/i); if (!m) return 30; const n = /^(a|an|one)?$/i.test(m[1] || '') ? 1 : +m[1]; const mins = /^h/i.test(m[2]) ? n * 60 : /^d/i.test(m[2]) ? n * 1440 : n; return Math.max(5, Math.min(1440, mins)); }
const everyTxt = m => m % 1440 === 0 ? (m === 1440 ? 'once a day' : `every ${m / 1440} days`) : m % 60 === 0 ? (m === 60 ? 'every hour' : `every ${m / 60} hours`) : `every ${m} min`;
const watchURL = t => siteURL(t) || ((t.match(WATCH_DOMAIN) || [])[1] ? 'https://' + t.match(WATCH_DOMAIN)[1].replace(/[.]+$/, '') : '') || (/\b(this|that|the|same) (page|site|website|link)\b|\b(it|there)\b/i.test(t) && chat && chat.lastPage) || '';
async function watchCommand(text, ui, turn) { // returns true when it handled the message
  const say = s => { turn.text = s; render(ui.ans, s); };
  if (WATCH_LIST.test(text)) { say(watches.length ? `I'm watching ${watches.length === 1 ? 'this page' : 'these pages'} for you:\n\n` + watches.map(w => `- **${hostOf(w.url)}**${w.word ? ` for "${w.word}"` : ''}, ${everyTxt(w.every)}${w.last ? ` (last checked ${new Date(w.last).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })})` : ''}`).join('\n') + '\n\nSay "stop watching" and the site to stop one.' : "I'm not watching any pages right now. Try \"watch nasa.gov and tell me when it changes\"."); return true; }
  if (WATCH_STOP.test(text)) {
    const u = watchURL(text), h = u && hostOf(u), pagey = /\b(pages?|sites?|websites?|links?|watch(es)?)\b/i.test(text) || !!h;
    const bare = /\b(stop|quit|cancel|end) (watching|monitoring|checking)( (it|that|this|them|those)( (page|site|website|one)s?)?| the (page|site|website)s?)?[.!]*$/i.test(text.trim());
    const all = /\b(all|every|everything)\b/i.test(text) && (pagey || /\b(watching|monitoring)\b/i.test(text));
    if (!pagey && !bare && !all) return false; // "stop watching tv so late": not about OMEGA's page watches
    if (!watches.length) { say("I'm not watching any pages right now."); return true; }
    const hit = h ? watches.filter(w => hostOf(w.url) === h || w.url === u) : all || (bare && watches.length === 1) ? watches.slice() : [];
    if (!hit.length) { say(h ? `I'm not watching ${h}. I'm watching: ${watches.map(w => hostOf(w.url)).join(', ')}.` : `Which one? I'm watching: ${watches.map(w => hostOf(w.url)).join(', ')}. Say "stop watching ${hostOf(watches[0].url)}" or "stop watching all".`); return true; }
    watches = watches.filter(w => !hit.includes(w)); watchSave();
    say(`Done, I stopped watching ${hit.map(w => '**' + hostOf(w.url) + '**').join(', ')}.`); return true;
  }
  if (!WATCH_WHEN.test(text)) return false;
  const url = watchURL(text); if (!url) return false; // no page named: let the brain answer (it may ask which page)
  if (/youtu\.?be|vimeo\.com|tiktok\.com\/@[^/]+\/video/i.test(url) && !/\b(chang|updat|tell|let|notify|alert|ping)/i.test(text)) return false; // "watch this video": not a page watch
  const host = hostOf(url) || url, word = watchWord(text.replace(url, '').replace(host, '')), every = watchEvery(text);
  if (watches.length >= 10 && !watches.some(w => w.url === url)) { say("I'm already watching 10 pages, that's my limit. Say \"what pages are you watching\" and stop one first."); return true; }
  ui.work.hidden = false; ui.wt.textContent = 'Setting up a page watch';
  const ok = await askPermission(ui, { key: 'watch:' + host, title: `watch ${host} for changes`, detail: `I'll read ${url} ${everyTxt(every)} while OMEGA is open (and right when you open it again), and tell you here when ${word ? `"${word}" shows up` : 'something new shows up'}. I only read it: nothing is clicked or sent.` });
  if (ok === 'deny') { ui.work.hidden = true; say(`OK, I won't watch ${host}.`); return true; }
  const w = { id: 'w' + Date.now(), url, word, every, t: Date.now(), last: 0, seen: [], had: false, chat: chat && chat.id };
  watches = watches.filter(x => x.url !== url); watches.push(w);
  step(ui, `🌐 Reading ${host}`);
  let first = '';
  try { const pg = await toolRead(url, { fresh: true }); const L = watchLines(pg.body); w.seen = [...L.keys()].slice(0, 400); w.had = !!word && pg.body.toLowerCase().includes(word.toLowerCase()); w.last = Date.now(); first = [...L.values()].find(l => l.length > 30 && !/^(title|url source|published time|markdown content):/i.test(l)) || ''; }
  catch (e) { w.fails = 1; }
  watchSave(); ui.work.hidden = true;
  const now = word ? (w.last ? (w.had ? `Right now the page already says "${word}", so I'll tell you if it goes away and comes back.` : `Right now it doesn't say "${word}".`) : '') : first ? `Right now the top of the page says: "${clip(first, 140)}"` : '';
  say(`👀 Watching **${host}** ${everyTxt(every)}. I'll tell you here when ${word ? `"${word}" shows up` : 'something new shows up'}.${w.last ? '' : "\n\nI couldn't read it just now, so I'll try again on the next check."}${now ? '\n\n' + now : ''}\n\nHeads-up: I can only check while OMEGA is open (your iPhone pauses web apps in the background), and I check right away when you open it again. Say "stop watching ${host}" to stop.`);
  return true;
}
function watchPost(w, text) { // a new message from OMEGA in the chat the watch was made in (or the open one)
  const c = chats.find(x => x.id === w.chat) || chat;
  const turn = { role: 'assistant', text, watch: true };
  if (c && chat && c.id === chat.id && !busy) { chat.turns.push(turn); const ui = addBot(); render(ui.ans, text); ui.ans.querySelectorAll('.typing').forEach(x => x.remove()); toBottom(); saveChats(); }
  else if (c) { c.turns.push(turn); c.u = Date.now(); store.set('chats', chats); renderChats(); }
  else { chat = { id: 'c' + Date.now(), title: 'Page watch: ' + hostOf(w.url), turns: [turn], t: Date.now() }; w.chat = chat.id; col.innerHTML = ''; $('#title').textContent = chat.title; const ui = addBot(); render(ui.ans, text); saveChats(); }
  watchUnread++; try { if (document.hidden) document.title = `(${watchUnread}) OMEGA`; if (navigator.setAppBadge) navigator.setAppBadge(watchUnread).catch(() => { }); } catch (e) { }
}
let watchUnread = 0, watchRunning = false;
document.addEventListener('visibilitychange', () => { if (!document.hidden) { watchUnread = 0; document.title = 'OMEGA'; try { navigator.clearAppBadge && navigator.clearAppBadge().catch(() => { }); } catch (e) { } setTimeout(watchTick, 2500); } });
async function watchCheck(w) {
  const pg = await toolRead(w.url, { fresh: true }); const L = watchLines(pg.body); w.last = Date.now(); w.fails = 0;
  const seen = new Set(w.seen || []), fresh = [...L.entries()].filter(([k]) => !seen.has(k)).map(([, v]) => v);
  w.seen = [...new Set([...L.keys(), ...(w.seen || [])])].slice(0, 600); // remember old lines too, so a line that comes and goes (rotating ads) only counts once
  const host = hostOf(w.url);
  if (w.word) {
    const low = pg.body.toLowerCase(), has = low.includes(w.word.toLowerCase());
    if (has && !w.had) { const ctx = [...L.values()].find(l => l.toLowerCase().includes(w.word.toLowerCase())) || ''; watchPost(w, `👀 **"${w.word}" just showed up on ${host}**${ctx ? `\n\n> ${clip(ctx, 200)}` : ''}\n\n[Open ${host}](${w.url}) · I'm still watching ${everyTxt(w.every)}. Say "stop watching ${host}" to stop.`); }
    w.had = has; return;
  }
  const news = fresh.filter(l => l.length >= 30 && !/^(title|url source|published time|markdown content):/i.test(l));
  if (seen.size && news.length) watchPost(w, `👀 **${host} changed** (checked ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })})\n\nNew on the page:\n` + news.slice(0, 5).map(l => '- ' + clip(l, 160)).join('\n') + (news.length > 5 ? `\n- …and ${news.length - 5} more` : '') + `\n\n[Open ${host}](${w.url}) · still watching ${everyTxt(w.every)}. Say "stop watching ${host}" to stop.`);
}
async function watchTick() { // one due page per tick, only while OMEGA is open, online and not answering
  if (watchRunning || busy || document.hidden || navigator.onLine === false || !watches.length) return;
  const now = Date.now(), w = watches.filter(w => now - (w.last || 0) >= w.every * 6e4 * (w.fails ? Math.min(4, 1 + w.fails) : 1) / (w.last ? 1 : 6)).sort((a, b) => (a.last || 0) - (b.last || 0))[0]; if (!w) return;
  watchRunning = true;
  try { await watchCheck(w); } catch (e) { w.last = Date.now(); w.fails = (w.fails || 0) + 1; }
  finally { watchRunning = false; watchSave(); }
}
setInterval(watchTick, 60000); setTimeout(watchTick, 8000);
window.__omegaWatch = { tick: watchTick, list: () => watches };
function renderWatches() {
  const el = $('#watchList'); if (!el) return;
  el.innerHTML = watches.length ? watches.map(w => `<div class="plugrow"><span class="ptx"><b>${esc(hostOf(w.url))}</b><span>${w.word ? `waiting for "${esc(w.word)}", ` : ''}${esc(everyTxt(w.every))}${w.last ? ', last checked ' + esc(new Date(w.last).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) : ''}</span></span><button type="button" data-unwatch="${esc(w.id)}">Stop</button></div>`).join('') : '<p class="hint">No pages yet. Say "watch nasa.gov and tell me when it changes".</p>';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-unwatch]'); if (!b) return; watches = watches.filter(w => w.id !== b.dataset.unwatch); watchSave(); });
// look at the pictures for real: a key that can see describes them; otherwise the site's own captions
const PAGE_FOLLOW = /\b(that|the|this|same) (page|site|website|article)\b|\bon (it|there)\b|\b(the|those|its|their) (pictures?|images?|photos?|pics?)\b/i;
const PIC_ASK = /\b(pictures?|images?|photos?|pics?|screenshots?|thumbnails?|what does it look like|show me)\b/i;
async function toolLookPics(url) {
  const page = await toolRead(url), pics = (page.images || []).slice(0, 3);
  if (!pics.length) return { label: 'Pictures', text: `PICTURES on ${url}: none found (the page has no real photos, or they load only in a browser).`, sources: page.sources, images: [], url };
  const seer = usableKeys().find(k => SEES(keyProvider(k)) && !(keyCool[k] > Date.now()));
  if (seer) {
    try {
      const parts = [{ type: 'text', text: `These are the first ${pics.length} pictures on ${url}. For each one, write one short line: "Picture N: what it shows". Be concrete (people, objects, colors, text you can read). Captions from the site: ` + pics.map((p, i) => `${i + 1}) ${p.alt || 'none'}`).join('; ') }];
      for (const p of pics) { const b = await fetch(picProxy(p.url, 512)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); }); parts.push({ type: 'image_url', image_url: { url: await toDataURL(b) } }); }
      const out = thinkStrip(await cloudChat([{ role: 'user', content: parts }], { maxTokens: 400, temperature: 0.2, bg: true, onText: () => { } })).trim();
      if (out) return { label: 'Pictures', text: `WHAT THE PICTURES ON ${url} SHOW (${keyName(seer)} looked at them just now):\n${clip(out, 1500)}`, sources: page.sources, images: page.images, looked: true, url };
    } catch (e) { }
  }
  if (visionOn()) { // 3.35.0: no seeing key: OMEGA's object finder and text reader look at the pictures on this device
    try {
      const V = window.OMEGA_VISION, lines = [];
      for (const [i, p] of pics.entries()) {
        const b = await fetch(picProxy(p.url, 640)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
        const [d, t] = await Promise.all([V.detect(b).catch(() => null), V.ocr(b).catch(() => null)]);
        lines.push(`Picture ${i + 1}: ${d && d.objects.length ? 'shows ' + V.sayCounts(d.objects) : 'no everyday things the finder knows'}${t && t.text ? `; text in it: "${clip(t.text.replace(/\n/g, ' / '), 200)}"` : ''}${p.alt ? `; site caption: ${p.alt}` : ''}`);
      }
      return { label: 'Pictures', text: `WHAT THE PICTURES ON ${url} SHOW (OMEGA's object finder, which knows 80 everyday things like people, cars, animals, phones and food, and its text reader looked at them just now; they can't tell colors, faces or brands):\n${lines.join('\n')}`, sources: page.sources, images: page.images, looked: true, url };
    } catch (e) { }
  }
  return { label: 'Pictures', text: `PICTURES on ${url} (from the captions the site gave them; nobody looked at the pixels, so say "the site describes it as…"):\n` + pics.map((p, i) => `Picture ${i + 1}: ${p.alt || '(no caption)'}`).join('\n'), sources: page.sources, images: page.images, url };
}
const COINS = { bitcoin: 'bitcoin', btc: 'bitcoin', ethereum: 'ethereum', eth: 'ethereum', solana: 'solana', sol: 'solana', dogecoin: 'dogecoin', doge: 'dogecoin', xrp: 'ripple', ripple: 'ripple', cardano: 'cardano', ada: 'cardano', litecoin: 'litecoin', ltc: 'litecoin', bnb: 'binancecoin', shiba: 'shiba-inu', pepe: 'pepe' };
const TICKER = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', dogecoin: 'DOGE', ripple: 'XRP', cardano: 'ADA', litecoin: 'LTC', 'shiba-inu': 'SHIB', polkadot: 'DOT', chainlink: 'LINK', avalanche: 'AVAX', 'avalanche-2': 'AVAX', tron: 'TRX', binancecoin: 'BNB', 'matic-network': 'POL', polygon: 'POL', pepe: 'PEPE', stellar: 'XLM', 'bitcoin-cash': 'BCH', uniswap: 'UNI', tether: 'USDT', 'usd-coin': 'USDC', sui: 'SUI', toncoin: 'TON', 'the-open-network': 'TON' };
async function toolCrypto(text) {
  const ids = [...new Set((text.toLowerCase().match(/\b[a-z]+\b/g) || []).map(w => COINS[w]).filter(Boolean))];
  if (!ids.length) ids.push('bitcoin', 'ethereum');
  const money = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 2 });
  let lines, src;
  try {
    const d = await fetchT(`https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`);
    lines = ids.filter(i => d[i]).map(i => `${i}: ${money(d[i].usd)} (${d[i].usd_24h_change >= 0 ? '+' : ''}${(d[i].usd_24h_change || 0).toFixed(2)}% in 24h)`);
    if (!lines.length) throw new Error('no prices');
    src = { name: 'CoinGecko', url: 'https://www.coingecko.com/' };
  } catch (e) {
    // backup when CoinGecko is busy (it limits how often it can be asked): Coinbase's public price feed
    const got = await Promise.all(ids.filter(i => TICKER[i]).map(i => fetchT(`https://api.coinbase.com/v2/prices/${TICKER[i]}-USD/spot`).then(d => `${i}: ${money(+d.data.amount)}`).catch(() => null)));
    lines = got.filter(Boolean);
    if (!lines.length) throw e;
    src = { name: 'Coinbase', url: 'https://www.coinbase.com/price' };
  }
  return { label: 'Crypto', plain: '💰 ' + lines.join('\n'), text: `CRYPTO PRICES (${src.name}, live):\n` + lines.join('\n'), sources: [{ title: src.name, url: src.url }] };
}
const CUR = ['usd', 'eur', 'gbp', 'mxn', 'cad', 'jpy', 'cny', 'inr', 'aud', 'chf', 'krw', 'brl', 'php', 'gtq', 'cop', 'nzd', 'sek', 'hkd', 'sgd', 'zar', 'pln'];
const CURNAMES = { dollar: 'usd', dollars: 'usd', euro: 'eur', euros: 'eur', pound: 'gbp', pounds: 'gbp', peso: 'mxn', pesos: 'mxn', yen: 'jpy', rupee: 'inr', rupees: 'inr', quetzal: 'gtq', quetzales: 'gtq' };
function currencyPair(text) {
  const t = text.toLowerCase().replace(/\b(dollars?|euros?|pounds?|pesos?|yen|rupees?|quetzal(?:es)?)\b/g, m => CURNAMES[m]);
  const m = t.match(/(\d[\d,]*(?:\.\d+)?)?\s*\b([a-z]{3})\b\s*(?:to|in|into|->|=)\s*\b([a-z]{3})\b/);
  if (m && CUR.includes(m[2]) && CUR.includes(m[3])) return { amt: parseFloat((m[1] || '1').replace(/,/g, '')), from: m[2].toUpperCase(), to: m[3].toUpperCase() };
  return null;
}
async function toolCurrency(text) {
  const p = currencyPair(text);
  const frank = fetchT(`https://api.frankfurter.dev/v1/latest?amount=${p.amt}&base=${p.from}&symbols=${p.to}`, { ms: 15000 }).then(d => {
    const v = d.rates && d.rates[p.to]; if (v == null) throw new Error('no rate');
    return { label: 'Currency', plain: `💱 ${p.amt} ${p.from} = ${v} ${p.to} (${d.date})`, text: `EXCHANGE RATE (Frankfurter / European Central Bank, ${d.date}): ${p.amt} ${p.from} = ${v} ${p.to}`, sources: [{ title: 'Frankfurter', url: 'https://frankfurter.dev/' }] };
  });
  const er = fetchT(`https://open.er-api.com/v6/latest/${p.from}`, { ms: 15000 }).then(d => {
    const r = d.rates && d.rates[p.to]; if (r == null) throw new Error('no rate');
    const v = Math.round(p.amt * r * 100) / 100;
    return { label: 'Currency', plain: `💱 ${p.amt} ${p.from} = ${v} ${p.to}`, text: `EXCHANGE RATE (ExchangeRate-API, ${(d.time_last_update_utc || '').slice(0, 16)}): ${p.amt} ${p.from} = ${v} ${p.to} (1 ${p.from} = ${r} ${p.to})`, sources: [{ title: 'ExchangeRate-API', url: 'https://www.exchangerate-api.com/' }] };
  });
  return Promise.any([frank, er]);
}
async function toolTime(text) {
  const m = text.match(/\b(?:in|at|for)\s+([A-Za-z][A-Za-z .'-]{1,40}?)(?:,\s*[A-Za-z .]+)?\s*(?:\?|!|\.|$|\b(?:right now|now|today|currently)\b)/i);
  const now = new Date();
  if (!m) {
    const local = now.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    return { label: 'Time', text: `TIME (this device's clock): ${local}`, plain: `🕒 It's ${local}.`, answer: `It's ${local}.`, sources: [] };
  }
  const place = m[0].replace(/^\s*(in|at|for)\s+/i, '').replace(/\s*\b(right now|now|today|currently)\b.*$/i, '').replace(/[?!.]+$/, '').replace(FILLER, '').trim();
  if (!place || (NOT_PLACE.test(place) && !PLACE_ALIASES[place.toLowerCase()])) return toolTime('what time is it');
  const p = await geocode(place);
  if (!p.timezone) throw new Error('No time zone for ' + p.name);
  const t = now.toLocaleString('en-US', { timeZone: p.timezone, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const where = [p.name, p.admin1, p.country_code].filter(Boolean).join(', ');
  return { label: 'Time', text: `TIME in ${where} right now (time zone ${p.timezone}): ${t}`, plain: `🕒 In ${where} it's ${t}.`, answer: `In ${where}, it's ${t}.`, sources: [] };
}
// only real "what's the time/date" questions — not "what time does the game start" or "what day does GTA 6 come out"
function isClockQuestion(t) {
  t = t.replace(/[?!.]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(what time|what day|which day|what date)\s+(does|do|did|is the|are|will|should|can|was|were|starts?|opens?|closes?)\b/.test(t) && !/\b(what time is it|what day is it|what day is today)\b/.test(t)) return false;
  return /\b(what time is it|what'?s the time|whats the time|what is the time|what time it is|time is it|current time|time right now|what'?s the time now|what day is it|what day is today|what'?s today'?s date|what is today'?s date|what'?s the date|whats the date|what is the date|today'?s date|date today|what date is it|what'?s today|what is today|what year is it|what month is it)\b/.test(t)
    || /^(what time|time|clock|current time|local time|what'?s the time) (in|at) [a-z]/.test(t) || /^(what time|the time|time)$/.test(t);
}
// ---------------- stock prices (Yahoo Finance through the free proxy; may be delayed) ----------------
const STOCKS = { apple: 'AAPL', tesla: 'TSLA', nvidia: 'NVDA', microsoft: 'MSFT', amazon: 'AMZN', google: 'GOOGL', alphabet: 'GOOGL', meta: 'META', facebook: 'META', netflix: 'NFLX', amd: 'AMD', intel: 'INTC', disney: 'DIS', nike: 'NKE', 'coca cola': 'KO', coke: 'KO', walmart: 'WMT', costco: 'COST', gamestop: 'GME', amc: 'AMC', palantir: 'PLTR', uber: 'UBER', spotify: 'SPOT', starbucks: 'SBUX', mcdonalds: 'MCD', "mcdonald's": 'MCD', boeing: 'BA', ford: 'F', 'general motors': 'GM', paypal: 'PYPL', visa: 'V', jpmorgan: 'JPM', 'home depot': 'HD', 'lowes': 'LOW', "lowe's": 'LOW', 'take two': 'TTWO', 'take-two': 'TTWO', rockstar: 'TTWO', sony: 'SONY', nintendo: 'NTDOY', 'roblox': 'RBLX', 'coinbase': 'COIN', 'robinhood': 'HOOD', 's&p 500': '^GSPC', 's&p': '^GSPC', 'sp500': '^GSPC', 'dow jones': '^DJI', 'the dow': '^DJI', nasdaq: '^IXIC', spy: 'SPY', qqq: 'QQQ' };
function stockSymbols(text) {
  const t = text.toLowerCase(), out = new Set();
  if (!/\b(stocks?|shares?|share price|market|ticker|trading|nasdaq|s&p|dow|etf)\b|\$[a-z]{1,5}\b/i.test(text)) return [];
  for (const m of text.matchAll(/\$([A-Za-z]{1,5})\b/g)) out.add(m[1].toUpperCase());
  for (const [k, v] of Object.entries(STOCKS)) if (new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(t)) out.add(v);
  for (const m of text.matchAll(/\b([A-Z]{2,5})\b(?=\s+(stock|shares?|price))/g)) out.add(m[1]);
  if (!out.size && /\b(stock market|the market|markets|stocks today)\b/.test(t)) ['^GSPC', '^DJI', '^IXIC'].forEach(s => out.add(s));
  return [...out].slice(0, 4);
}
async function toolStock(text) {
  const syms = stockSymbols(text); if (!syms.length) throw new Error('no stock');
  const rows = await Promise.all(syms.map(s => fetchT(PROXY + `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=5d&interval=1d`, { ms: 12000 }).then(d => {
    const m = d.chart.result[0].meta, p = m.regularMarketPrice, prev = m.chartPreviousClose || m.previousClose, ch = p - prev, pct = prev ? ch / prev * 100 : 0;
    const when = m.regularMarketTime ? new Date(m.regularMarketTime * 1000).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) : '';
    return `${m.longName || m.shortName || s} (${m.symbol}): ${p.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${m.currency || ''}, ${ch >= 0 ? '+' : ''}${ch.toFixed(2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%) vs the last close${when ? ', as of ' + when : ''}`;
  }).catch(() => null)));
  const lines = rows.filter(Boolean); if (!lines.length) throw new Error('no prices');
  return { label: 'Stocks', plain: '📈 ' + lines.join('\n'), text: 'STOCK PRICES (Yahoo Finance, live or slightly delayed). Give the numbers; this is info, not investment advice:\n' + lines.join('\n'), sources: [{ title: 'Yahoo Finance', url: 'https://finance.yahoo.com/quote/' + encodeURIComponent(syms[0]) }] };
}

// ---------------- sports scores (ESPN's free scoreboard, no key) ----------------
const TEAMS = {"basketball/nba":[["atl","Atlanta Hawks","hawks","atlanta"],["bos","Boston Celtics","celtics","boston"],["bkn","Brooklyn Nets","nets","brooklyn"],["cha","Charlotte Hornets","hornets","charlotte"],["chi","Chicago Bulls","bulls","chicago"],["cle","Cleveland Cavaliers","cavaliers","cleveland"],["dal","Dallas Mavericks","mavericks","dallas"],["den","Denver Nuggets","nuggets","denver"],["det","Detroit Pistons","pistons","detroit"],["gs","Golden State Warriors","warriors","golden state"],["hou","Houston Rockets","rockets","houston"],["ind","Indiana Pacers","pacers","indiana"],["lac","LA Clippers","clippers","la"],["lal","Los Angeles Lakers","lakers","los angeles"],["mem","Memphis Grizzlies","grizzlies","memphis"],["mia","Miami Heat","heat","miami"],["mil","Milwaukee Bucks","bucks","milwaukee"],["min","Minnesota Timberwolves","timberwolves","minnesota"],["no","New Orleans Pelicans","pelicans","new orleans"],["ny","New York Knicks","knicks","new york"],["okc","Oklahoma City Thunder","thunder","oklahoma city"],["orl","Orlando Magic","magic","orlando"],["phi","Philadelphia 76ers","76ers","philadelphia"],["phx","Phoenix Suns","suns","phoenix"],["por","Portland Trail Blazers","trail blazers","portland"],["sac","Sacramento Kings","kings","sacramento"],["sa","San Antonio Spurs","spurs","san antonio"],["tor","Toronto Raptors","raptors","toronto"],["utah","Utah Jazz","jazz","utah"],["wsh","Washington Wizards","wizards","washington"]],"football/nfl":[["ari","Arizona Cardinals","cardinals","arizona"],["atl","Atlanta Falcons","falcons","atlanta"],["bal","Baltimore Ravens","ravens","baltimore"],["buf","Buffalo Bills","bills","buffalo"],["car","Carolina Panthers","panthers","carolina"],["chi","Chicago Bears","bears","chicago"],["cin","Cincinnati Bengals","bengals","cincinnati"],["cle","Cleveland Browns","browns","cleveland"],["dal","Dallas Cowboys","cowboys","dallas"],["den","Denver Broncos","broncos","denver"],["det","Detroit Lions","lions","detroit"],["gb","Green Bay Packers","packers","green bay"],["hou","Houston Texans","texans","houston"],["ind","Indianapolis Colts","colts","indianapolis"],["jax","Jacksonville Jaguars","jaguars","jacksonville"],["kc","Kansas City Chiefs","chiefs","kansas city"],["lv","Las Vegas Raiders","raiders","las vegas"],["lac","Los Angeles Chargers","chargers","los angeles"],["lar","Los Angeles Rams","rams","los angeles"],["mia","Miami Dolphins","dolphins","miami"],["min","Minnesota Vikings","vikings","minnesota"],["ne","New England Patriots","patriots","new england"],["no","New Orleans Saints","saints","new orleans"],["nyg","New York Giants","giants","new york"],["nyj","New York Jets","jets","new york"],["phi","Philadelphia Eagles","eagles","philadelphia"],["pit","Pittsburgh Steelers","steelers","pittsburgh"],["sf","San Francisco 49ers","49ers","san francisco"],["sea","Seattle Seahawks","seahawks","seattle"],["tb","Tampa Bay Buccaneers","buccaneers","tampa bay"],["ten","Tennessee Titans","titans","tennessee"],["wsh","Washington Commanders","commanders","washington"]],"baseball/mlb":[["ari","Arizona Diamondbacks","diamondbacks","arizona"],["ath","Athletics","athletics","athletics"],["atl","Atlanta Braves","braves","atlanta"],["bal","Baltimore Orioles","orioles","baltimore"],["bos","Boston Red Sox","red sox","boston"],["chc","Chicago Cubs","cubs","chicago"],["chw","Chicago White Sox","white sox","chicago"],["cin","Cincinnati Reds","reds","cincinnati"],["cle","Cleveland Guardians","guardians","cleveland"],["col","Colorado Rockies","rockies","colorado"],["det","Detroit Tigers","tigers","detroit"],["hou","Houston Astros","astros","houston"],["kc","Kansas City Royals","royals","kansas city"],["laa","Los Angeles Angels","angels","los angeles"],["lad","Los Angeles Dodgers","dodgers","los angeles"],["mia","Miami Marlins","marlins","miami"],["mil","Milwaukee Brewers","brewers","milwaukee"],["min","Minnesota Twins","twins","minnesota"],["nym","New York Mets","mets","new york"],["nyy","New York Yankees","yankees","new york"],["phi","Philadelphia Phillies","phillies","philadelphia"],["pit","Pittsburgh Pirates","pirates","pittsburgh"],["sd","San Diego Padres","padres","san diego"],["sf","San Francisco Giants","giants","san francisco"],["sea","Seattle Mariners","mariners","seattle"],["stl","St. Louis Cardinals","cardinals","st. louis"],["tb","Tampa Bay Rays","rays","tampa bay"],["tex","Texas Rangers","rangers","texas"],["tor","Toronto Blue Jays","blue jays","toronto"],["wsh","Washington Nationals","nationals","washington"]],"hockey/nhl":[["ana","Anaheim Ducks","ducks","anaheim"],["bos","Boston Bruins","bruins","boston"],["buf","Buffalo Sabres","sabres","buffalo"],["cgy","Calgary Flames","flames","calgary"],["car","Carolina Hurricanes","hurricanes","carolina"],["chi","Chicago Blackhawks","blackhawks","chicago"],["col","Colorado Avalanche","avalanche","colorado"],["cbj","Columbus Blue Jackets","blue jackets","columbus"],["dal","Dallas Stars","stars","dallas"],["det","Detroit Red Wings","red wings","detroit"],["edm","Edmonton Oilers","oilers","edmonton"],["fla","Florida Panthers","panthers","florida"],["la","Los Angeles Kings","kings","los angeles"],["min","Minnesota Wild","wild","minnesota"],["mtl","Montreal Canadiens","canadiens","montreal"],["nsh","Nashville Predators","predators","nashville"],["nj","New Jersey Devils","devils","new jersey"],["nyi","New York Islanders","islanders","new york"],["nyr","New York Rangers","rangers","new york"],["ott","Ottawa Senators","senators","ottawa"],["phi","Philadelphia Flyers","flyers","philadelphia"],["pit","Pittsburgh Penguins","penguins","pittsburgh"],["sj","San Jose Sharks","sharks","san jose"],["sea","Seattle Kraken","kraken","seattle"],["stl","St. Louis Blues","blues","st. louis"],["tb","Tampa Bay Lightning","lightning","tampa bay"],["tor","Toronto Maple Leafs","maple leafs","toronto"],["utah","Utah Mammoth","mammoth","utah"],["van","Vancouver Canucks","canucks","vancouver"],["vgk","Vegas Golden Knights","golden knights","vegas"],["wsh","Washington Capitals","capitals","washington"],["wpg","Winnipeg Jets","jets","winnipeg"]],"basketball/wnba":[["atl","Atlanta Dream","dream","atlanta"],["chi","Chicago Sky","sky","chicago"],["dal","Dallas Wings","wings","dallas"],["gs","Golden State Valkyries","valkyries","golden state"],["ind","Indiana Fever","fever","indiana"],["lv","Las Vegas Aces","aces","las vegas"],["la","Los Angeles Sparks","sparks","los angeles"],["min","Minnesota Lynx","lynx","minnesota"],["ny","New York Liberty","liberty","new york"],["phx","Phoenix Mercury","mercury","phoenix"],["por","Portland Fire","fire","portland"],["sea","Seattle Storm","storm","seattle"],["tor","Toronto Tempo","tempo","toronto"],["wsh","Washington Mystics","mystics","washington"]]};
const SEASON = { 'football/nfl': [9, 10, 11, 12, 1, 2], 'basketball/nba': [10, 11, 12, 1, 2, 3, 4, 5, 6], 'hockey/nhl': [10, 11, 12, 1, 2, 3, 4, 5, 6], 'baseball/mlb': [3, 4, 5, 6, 7, 8, 9, 10], 'basketball/wnba': [5, 6, 7, 8, 9, 10] };
const SPORT_WORDS = /\b(how did|how are|doing|game|games|won|win|wins|lose|lost|loses|score|scores|play|plays|playing|played|next|tonight|last night|yesterday|beat|record|vs\.?|versus|season|schedule|match|kick ?off|tip ?off|standings)\b/;
function findTeam(text) {
  const t = ' ' + text.toLowerCase().replace(/[’']/g, "'") + ' ';
  const hint = /\b(nfl|football)\b/.test(t) ? 'football/nfl' : /\b(nba|basketball)\b/.test(t) ? 'basketball/nba' : /\b(nhl|hockey)\b/.test(t) ? 'hockey/nhl' : /\b(mlb|baseball)\b/.test(t) ? 'baseball/mlb' : /\bwnba\b/.test(t) ? 'basketball/wnba' : '';
  const month = new Date().getMonth() + 1, hits = [];
  const t2 = t.replace(/\b(la|l\.a\.)\b/g, 'los angeles').replace(/\bny\b/g, 'new york').replace(/\bsf\b/g, 'san francisco');
  for (const [lg, list] of Object.entries(TEAMS)) for (const [abbr, full, nick, loc] of list) {
    const re = new RegExp('\\b(' + full.toLowerCase().replace(/[.]/g, '\\.') + '|' + nick.replace(/[.]/g, '\\.') + ')\\b');
    if (re.test(t)) hits.push({ lg, abbr, full, nick, exact: t.includes(full.toLowerCase()), here: !!loc && t2.includes(loc) });
  }
  if (!hits.length) return null;
  const score = h => (h.exact ? 100 : 0) + (h.here ? 40 : 0) + (h.lg === hint ? 50 : 0) + ((SEASON[h.lg] || []).includes(month) ? 10 : 0) + (5 - Object.keys(TEAMS).indexOf(h.lg));
  const best = hits.sort((a, b) => score(b) - score(a))[0];
  if (!best.exact && !hint && !SPORT_WORDS.test(t)) return null; // "the heat" or "the magic" alone isn't about a team
  return best;
}
async function toolSports(text) {
  const tm = findTeam(text); if (!tm) throw new Error('no team');
  const d = await fetchT(`https://site.api.espn.com/apis/site/v2/sports/${tm.lg}/teams/${tm.abbr}/schedule`, { ms: 15000 });
  const evs = (d.events || []).map(e => { const c = e.competitions && e.competitions[0]; return c ? { e, c, when: new Date(e.date), st: (c.status && c.status.type) || {} } : null; }).filter(Boolean);
  const done = evs.filter(x => x.st.completed).sort((a, b) => b.when - a.when);
  const live = evs.find(x => x.st.state === 'in');
  const next = evs.filter(x => !x.st.completed && x.st.state === 'pre' && x.when > Date.now() - 3 * 3600e3).sort((a, b) => a.when - b.when)[0];
  const side = x => { const us = x.c.competitors.find(c => (c.team.abbreviation || '').toLowerCase() === tm.abbr) || x.c.competitors[0], them = x.c.competitors.find(c => c !== us); return { us, them, home: us.homeAway === 'home' }; };
  const sc = c => (c.score && (c.score.displayValue || c.score.value)) || c.score || '0';
  const day = w => w.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time = w => w.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const lines = [];
  if (live) { const s = side(live); lines.push(`LIVE NOW: ${s.us.team.shortDisplayName} ${sc(s.us)}, ${s.them.team.shortDisplayName} ${sc(s.them)} (${live.st.shortDetail || live.st.detail || 'in progress'})`); }
  if (done[0]) { const s = side(done[0]), w = s.us.winner ? 'won' : s.them.winner ? 'lost' : 'tied'; lines.push(`Last game (${day(done[0].when)}): ${tm.full} ${w}, ${s.us.team.shortDisplayName} ${sc(s.us)} - ${s.them.team.shortDisplayName} ${sc(s.them)} (${s.home ? 'home' : 'away'})`); }
  if (done[1]) { const s = side(done[1]); lines.push(`Game before that (${day(done[1].when)}): ${s.us.team.shortDisplayName} ${sc(s.us)} - ${s.them.team.shortDisplayName} ${sc(s.them)}`); }
  if (next) { const s = side(next), tv = ((next.c.broadcasts || [])[0] || {}).media; lines.push(`Next game: ${day(next.when)} at ${time(next.when)}, ${s.home ? 'vs' : 'at'} ${s.them.team.displayName}${tv && tv.shortName ? ' (on ' + tv.shortName + ')' : ''}`); }
  const rec = d.team && d.team.recordSummary; if (rec) lines.push(`Record: ${rec}${d.team.standingSummary ? ', ' + d.team.standingSummary : ''}`);
  if (!lines.length) throw new Error('no games found');
  return { label: 'Sports', plain: `🏟 ${tm.full}\n` + lines.join('\n'), text: `SPORTS (ESPN, live) for the ${tm.full}:\n` + lines.join('\n'), sources: [{ title: 'ESPN', url: `https://www.espn.com/${tm.lg.split('/')[1]}/team/_/name/${tm.abbr}` }] };
}
// ---------------- pictures (free online image maker, Pollinations) ----------------
function pictureRequest(text) {
  const t = text.trim();
  if (!/\b(draw|paint|sketch|illustrate|picture|image|photo|pic|wallpaper|logo|drawing|artwork|poster)\b/i.test(t)) return null;
  if (!/^(?:yo |hey |bro |omega |ok |please )*(?:can you |could you |please |i want you to |i want |i need )?(?:make|create|generate|draw|paint|sketch|design|give|show|illustrate|do)\b|^(?:a |an )?(?:picture|image|photo|drawing|wallpaper|logo|poster) of\b|^draw\b/i.test(t)) return null;
  if (/\b(code|html|website|app|game|svg|css|python|javascript)\b/i.test(t)) return null;
  const d = t.replace(/^(?:yo |hey |bro |omega |ok |please )*(?:can you |could you |please |i want you to |i want |i need )?(?:make|create|generate|draw|paint|sketch|design|give|show|illustrate|do)(?: me| us)?\s*/i, '')
    .replace(/^(?:a |an |some )?(?:picture|image|photo|pic|drawing|painting|sketch|illustration|artwork|wallpaper|poster)s?\s*(?:of|showing|with)?\s*/i, '').replace(/[?!.]+$/, '').trim();
  return d.length >= 2 ? d : null;
}
const BLOCKED_PIC = /\b(nude|naked|nsfw|porn|sex|sexy|explicit|lingerie|gore|blood|dead body|kill|child|kid|minor|teen)\b/i;
const picCache = new Map();
async function picBlob(url) {
  if (picCache.has(url)) return picCache.get(url);
  for (let i = 0; i < 4; i++) {
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 90000);
      const r = await fetch(url, { signal: c.signal }).finally(() => clearTimeout(t));
      if (r.ok && /^image\//.test(r.headers.get('content-type') || '')) { const u = URL.createObjectURL(await r.blob()); picCache.set(url, u); return u; }
      if (r.status !== 503 && r.status !== 429 && r.status < 500) throw new Error('HTTP ' + r.status);
    } catch (e) { if (i === 3 || /HTTP 4/.test(e.message)) throw e; }
    await sleep(10000); // the free service is busy: wait and try again
  }
  throw new Error('the picture service is busy');
}
async function makePicture(desc, ui, turn) {
  if (BLOCKED_PIC.test(desc)) { turn.text = "I can't make that kind of picture. Try something else, like a car, a city at night, or a logo idea."; render(ui.ans, turn.text); return; }
  if (navigator.onLine === false) { turn.text = 'Making pictures needs the internet. Connect and ask again.'; render(ui.ans, turn.text); return; }
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(desc.slice(0, 300))}?width=768&height=768&nologo=true&safe=true&seed=${Math.floor(Math.random() * 1e9)}`;
  ui.work.hidden = false; ui.wt.textContent = 'Making your picture… (the free image service can take up to a minute)';
  turn.text = `Here's your picture: **${desc}**\n\n![${desc.replace(/[\[\]]/g, '')}](${url})`;
  render(ui.ans, turn.text); toBottom();
  try { await picBlob(url); ui.wt.textContent = 'Made with Pollinations (free online image service)'; hydratePics(ui.ans); turn.sources.push({ title: 'Pollinations', url: 'https://pollinations.ai/' }); }
  catch (e) { ui.work.hidden = true; turn.text = `I couldn't make the picture right now (${e.message}). The free image service is busy. Tap ↻ to try again in a minute.`; render(ui.ans, turn.text); }
}
// pictures are fetched (not linked) so they also work in the multi-core page mode
function hydratePics(root) {
  root.querySelectorAll('.genimg:not([data-done])').forEach(g => {
    g.dataset.done = '1';
    picBlob(g.dataset.src).then(u => { g.innerHTML = `<img src="${u}" alt="${esc(g.dataset.alt)}"><div class="picbtns"><a class="btn" href="${u}" download="omega-picture.jpg">⤓ Save</a></div>`; })
      .catch(() => { g.innerHTML = '<div class="ph">The picture could not load. Tap ↻ to make a new one.</div>'; });
  });
}
// exact math for simple calculations ("what's 15% of 240", "347 times 29", "(12+8)/4")
const UNITS = { mi: ['km', 1.609344, 'miles', 'kilometers'], km: ['mi', 1 / 1.609344, 'kilometers', 'miles'], lb: ['kg', 0.45359237, 'pounds', 'kilograms'], kg: ['lb', 1 / 0.45359237, 'kilograms', 'pounds'], ft: ['m', 0.3048, 'feet', 'meters'], m: ['ft', 1 / 0.3048, 'meters', 'feet'], in: ['cm', 2.54, 'inches', 'centimeters'], cm: ['in', 1 / 2.54, 'centimeters', 'inches'], oz: ['g', 28.349523125, 'ounces', 'grams'], g: ['oz', 1 / 28.349523125, 'grams', 'ounces'], gal: ['l', 3.785411784, 'gallons', 'liters'], l: ['gal', 1 / 3.785411784, 'liters', 'gallons'], yd: ['m', 0.9144, 'yards', 'meters'], mph: ['kmh', 1.609344, 'mph', 'km/h'], kmh: ['mph', 1 / 1.609344, 'km/h', 'mph'] };
const UNIT_WORDS = [[/\b(miles?|mi)\b/, 'mi'], [/\b(kilometers?|kilometres?|kms?)\b/, 'km'], [/\b(pounds?|lbs?)\b/, 'lb'], [/\b(kilograms?|kilos?|kgs?)\b/, 'kg'], [/\b(feet|foot|ft)\b/, 'ft'], [/\b(meters?|metres?)\b/, 'm'], [/\b(inches|inch|in)\b/, 'in'], [/\b(centimeters?|centimetres?|cm)\b/, 'cm'], [/\b(ounces?|oz)\b/, 'oz'], [/\b(grams?|g)\b/, 'g'], [/\b(gallons?|gal)\b/, 'gal'], [/\b(liters?|litres?|l)\b/, 'l'], [/\b(yards?|yd)\b/, 'yd'], [/\bmph\b/, 'mph'], [/\b(km\/h|kph|kmh)\b/, 'kmh']];
function unitOf(w) { for (const [re, u] of UNIT_WORDS) if (re.test(w)) return u; return null; }
function quickConvert(text) {
  const t = text.toLowerCase().replace(/,(?=\d{3})/g, '');
  let m = t.match(/(-?\d+(?:\.\d+)?)\s*(?:°|degrees?)?\s*(f|fahrenheit|c|celsius|centigrade)\b.*?\b(?:to|in|into)\s*(?:°|degrees?)?\s*(f|fahrenheit|c|celsius)\b/);
  if (m) { const v = +m[1], from = m[2][0], to = m[3][0]; if (from === to) return null; const r = from === 'f' ? (v - 32) * 5 / 9 : v * 9 / 5 + 32; return `${v}°${from.toUpperCase()} = ${fmtNum(Math.round(r * 10) / 10)}°${to.toUpperCase()}`; }
  m = t.match(/(-?\d+(?:\.\d+)?)\s*([a-z\/]+(?:\s[a-z]+)?)\s+(?:to|in|into|=)\s+([a-z\/]+)/);
  if (!m) return null;
  const a = unitOf(m[2]), b = unitOf(m[3]); if (!a || !b || UNITS[a][0] !== b) return null;
  const [, k, an, bn] = UNITS[a]; return `${fmtNum(+m[1])} ${an} = ${fmtNum(Math.round(+m[1] * k * 100) / 100)} ${bn}`;
}
// ---- instant unit answers: "how many feet in a mile", "5 cups to ml", "60 mph in km/h" (no internet needed) ----
const U = {}; // unit -> [kind, size in base unit, singular, plural]
const addU = (kind, list) => { for (const [k, f, s, p, words] of list) U[k] = { kind, f, s, p, words }; };
addU('length', [['mm', 0.001, 'millimeter', 'millimeters', 'mm|millimeters?|millimetres?'], ['cm', 0.01, 'centimeter', 'centimeters', 'cm|centimeters?|centimetres?'], ['m', 1, 'meter', 'meters', 'm|meters?|metres?'], ['km', 1000, 'kilometer', 'kilometers', 'km|kms|kilometers?|kilometres?|klicks?'], ['in', 0.0254, 'inch', 'inches', 'in|inch|inches|"'], ['ft', 0.3048, 'foot', 'feet', 'ft|foot|feet|\''], ['yd', 0.9144, 'yard', 'yards', 'yds?|yards?'], ['mi', 1609.344, 'mile', 'miles', 'mi|miles?'], ['nmi', 1852, 'nautical mile', 'nautical miles', 'nautical miles?|nmi']]);
addU('mass', [['mg', 1e-6, 'milligram', 'milligrams', 'mg|milligrams?'], ['g', 0.001, 'gram', 'grams', 'g|grams?|gr'], ['kg', 1, 'kilogram', 'kilograms', 'kg|kgs|kilograms?|kilos?'], ['oz', 0.028349523125, 'ounce', 'ounces', 'oz|ounces?'], ['lb', 0.45359237, 'pound', 'pounds', 'lbs?|pounds?'], ['st', 6.35029318, 'stone', 'stone', 'stones?'], ['ton', 907.18474, 'ton', 'tons', 'tons?|short tons?'], ['t', 1000, 'metric ton', 'metric tons', 'metric tons?|tonnes?']]);
addU('volume', [['ml', 0.001, 'milliliter', 'milliliters', 'ml|milliliters?|millilitres?'], ['l', 1, 'liter', 'liters', 'l|liters?|litres?'], ['tsp', 0.00492892159375, 'teaspoon', 'teaspoons', 'tsp|teaspoons?'], ['tbsp', 0.01478676478125, 'tablespoon', 'tablespoons', 'tbsp|tablespoons?'], ['floz', 0.0295735295625, 'fluid ounce', 'fluid ounces', 'fl ?oz|fluid ounces?'], ['cup', 0.2365882365, 'cup', 'cups', 'cups?'], ['pt', 0.473176473, 'pint', 'pints', 'pints?|pt'], ['qt', 0.946352946, 'quart', 'quarts', 'quarts?|qt'], ['gal', 3.785411784, 'gallon', 'gallons', 'gallons?|gal']]);
addU('time', [['ms', 0.001, 'millisecond', 'milliseconds', 'ms|milliseconds?'], ['s', 1, 'second', 'seconds', 's|secs?|seconds?'], ['min', 60, 'minute', 'minutes', 'mins?|minutes?'], ['h', 3600, 'hour', 'hours', 'h|hrs?|hours?'], ['day', 86400, 'day', 'days', 'days?'], ['wk', 604800, 'week', 'weeks', 'weeks?|wks?'], ['mo', 2629746, 'month', 'months', 'months?'], ['yr', 31556952, 'year', 'years', 'years?|yrs?']]);
addU('speed', [['mph', 0.44704, 'mph', 'mph', 'mph|miles per hour|miles an hour'], ['kmh', 1 / 3.6, 'km/h', 'km/h', 'km/h|kph|kmh|kilometers per hour|kilometres per hour'], ['mps', 1, 'm/s', 'm/s', 'm/s|meters per second'], ['kn', 0.514444, 'knot', 'knots', 'knots?']]);
addU('area', [['sqft', 0.09290304, 'square foot', 'square feet', 'sq ?ft|square feet|square foot|ft2'], ['sqm', 1, 'square meter', 'square meters', 'sq ?m|square meters?|square metres?|m2'], ['acre', 4046.8564224, 'acre', 'acres', 'acres?'], ['ha', 10000, 'hectare', 'hectares', 'hectares?|ha'], ['sqmi', 2589988.110336, 'square mile', 'square miles', 'sq ?mi|square miles?'], ['sqkm', 1e6, 'square kilometer', 'square kilometers', 'sq ?km|square kilometers?|square kilometres?|km2']]);
addU('data', [['b', 1, 'byte', 'bytes', 'bytes?'], ['kb', 1e3, 'KB', 'KB', 'kb|kilobytes?'], ['mb', 1e6, 'MB', 'MB', 'mb|megabytes?|megs?'], ['gb', 1e9, 'GB', 'GB', 'gb|gigabytes?|gigs?'], ['tb', 1e12, 'TB', 'TB', 'tb|terabytes?']]);
const U_ALT = Object.entries(U).flatMap(([k, u]) => u.words.split('|').map(w => [w, k])).sort((a, b) => b[0].length - a[0].length);
const U_RE = U_ALT.map(([w]) => w.replace(/[.*+?^${}()[\]\\]/g, m => m === '?' ? '?' : '\\' + m)).join('|');
const unitKey = w => { w = String(w || '').toLowerCase().trim(); for (const [alt, k] of U_ALT) if (new RegExp('^(?:' + alt + ')$', 'i').test(w)) return k; return null; };
const NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, half: 0.5, quarter: 0.25, dozen: 12, hundred: 100, thousand: 1000 };
const numOf = s => { s = String(s || '').trim().toLowerCase(); if (!s) return 1; if (NUMW[s] != null) return NUMW[s]; const fr = s.match(/^(\d+)\/(\d+)$/); if (fr) return +fr[1] / +fr[2]; const n = parseFloat(s); return isNaN(n) ? null : n; };
const prettyNum = v => { const a = Math.abs(v); const r = a >= 100 ? Math.round(v * 100) / 100 : a >= 1 ? Math.round(v * 1e4) / 1e4 : +v.toPrecision(4); return fmtNum(r); };
function convertUnits(n, from, to) {
  const a = U[from], b = U[to]; if (!a || !b || a.kind !== b.kind || from === to) return null;
  const v = n * a.f / b.f;
  return `${fmtNum(n)} ${n === 1 ? a.s : a.p} = **${prettyNum(v)} ${Math.abs(v) === 1 ? b.s : b.p}**`;
}
function unitAnswer(text) {
  const t = ' ' + text.toLowerCase().replace(/,(?=\d{3})/g, '').replace(/[?!]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const N = '(\\d+(?:\\.\\d+)?|\\d+\\/\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|half(?: a)?|a quarter|a dozen|a hundred|a thousand)';
  const UN = '(' + U_RE + ')';
  let m;
  // "how many feet in a mile", "how many cups are in 2 gallons", "how many ounces is a pound"
  if ((m = t.match(new RegExp('how (?:many|much)\\s+' + UN + '\\s+(?:are |is )?(?:there )?(?:in|per|is|are|make|makes|equals?|to)\\s+(?:' + N + '\\s*)?' + UN + '\\b', 'i')))) {
    const to = unitKey(m[1]), from = unitKey(m[3]), n = numOf((m[2] || '1').replace(/^(half) a$/, '$1').replace(/^a (quarter|dozen|hundred|thousand)$/, '$1'));
    if (to && from && n != null) return convertUnits(n, from, to);
  }
  // "5 miles to km", "a mile in feet", "convert 60 mph to km/h", "10 kg = lbs"
  if ((m = t.match(new RegExp('(?:^|\\s)' + N + '\\s*' + UN + '\\s+(?:to|in|into|=|equals?|is how many|in how many|as)\\s+' + UN + '(?=\\s|$)', 'i')))) {
    const n = numOf(m[1].replace(/^(half) a$/, '$1').replace(/^a (quarter|dozen|hundred|thousand)$/, '$1')), from = unitKey(m[2]), to = unitKey(m[3]);
    if (from && to && n != null) return convertUnits(n, from, to);
  }
  // temperature, incl. kelvin
  if ((m = t.match(/(-?\d+(?:\.\d+)?)\s*(?:°|degrees?)?\s*(f|fahrenheit|c|celsius|centigrade|k|kelvin)\b.*?\b(?:to|in|into)\s*(?:°|degrees?)?\s*(f|fahrenheit|c|celsius|k|kelvin)\b/))) {
    const v = +m[1], f = m[2][0], to = m[3][0]; if (f === to) return null;
    const c = f === 'f' ? (v - 32) * 5 / 9 : f === 'k' ? v - 273.15 : v, r = to === 'f' ? c * 9 / 5 + 32 : to === 'k' ? c + 273.15 : c;
    const L = x => x === 'k' ? ' K' : '°' + x.toUpperCase();
    return `${v}${L(f)} = **${fmtNum(Math.round(r * 10) / 10)}${L(to)}**`;
  }
  return null;
}
// tips and simple money math: "20% tip on 45", "what's 15% off 80", "split 120 between 4"
function moneyAnswer(text) {
  const t = text.toLowerCase().replace(/[$,?]/g, '').trim(); let m;
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+tip\s+(?:on|for|of)\s+(\d+(?:\.\d+)?)/)) || (m = t.match(/tip\s+(?:on|for)\s+(\d+(?:\.\d+)?)\s+(?:at|with)\s+(\d+(?:\.\d+)?)\s*(?:%|percent)/))) {
    const [p, b] = /tip\s+(?:on|for)/.test(m[0]) && !/^\d/.test(m[0]) ? [+m[2], +m[1]] : [+m[1], +m[2]];
    const tip = b * p / 100; return `${p}% tip on $${fmtNum(b)} = **$${tip.toFixed(2)}** (total **$${(b + tip).toFixed(2)}**)`;
  }
  if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+off\s+(?:of\s+)?(\d+(?:\.\d+)?)/))) { const p = +m[1], b = +m[2]; return `${p}% off $${fmtNum(b)} = **$${(b * (1 - p / 100)).toFixed(2)}** (you save $${(b * p / 100).toFixed(2)})`; }
  if ((m = t.match(/split\s+(\d+(?:\.\d+)?)\s+(?:between|among|by|with|for)\s+(\d+)/))) { const b = +m[1], n = +m[2]; if (n > 0) return `$${fmtNum(b)} split ${n} ways = **$${(b / n).toFixed(2)} each**`; }
  if ((m = t.match(/(\d+(?:\.\d+)?)\s+is\s+what\s+(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)/))) { const a = +m[1], b = +m[2]; if (b) return `${fmtNum(a)} is **${prettyNum(a / b * 100)}%** of ${fmtNum(b)}`; }
  return null;
}
function quickMath(text) {
  const conv = unitAnswer(text) || moneyAnswer(text) || quickConvert(text); if (conv) return conv;
  let t = text.toLowerCase().replace(/,(?=\d{3})/g, '').replace(/[?!=]+/g, ' ').trim();
  t = t.replace(/^(yo|hey|bro|omega|ok|okay)[, ]+/g, '').replace(/^(what'?s|whats|what is|how much is|calculate|calc|compute|solve)\s+/, '').replace(/\s+(equal|equals|be)$/, '');
  const pct = t.match(/^(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)$/);
  if (pct) { const v = +pct[1] / 100 * +pct[2]; return `${pct[1]}% of ${pct[2]} is ${fmtNum(v)}.`; }
  const e = t.replace(/\b(times|multiplied by|x)\b|×/g, '*').replace(/\b(divided by|over)\b|÷/g, '/').replace(/\bplus\b/g, '+').replace(/\bminus\b/g, '-').replace(/\bsquared\b/g, '**2').replace(/\bcubed\b/g, '**3').replace(/\^/g, '**').replace(/\s+/g, '');
  if (!/^[\d.+\-*/()]+$/.test(e) || !/\d[+\-*/]+[\d(]|\*\*\d/.test(e) || e.length > 60) return null;
  try { const v = Function('"use strict";return (' + e + ')')(); if (typeof v !== 'number' || !isFinite(v)) return null; return `${e.replace(/\*\*/g, '^').replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/\+/g, ' + ').replace(/(\d)-/g, '$1 - ')} = ${fmtNum(v)}`; } catch (_) { return null; }
}
const fmtNum = v => Math.abs(v) >= 1e15 ? v.toExponential(4) : (+v.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
// ---- follow-ups: "show me the current info" means current info about what we were just talking about ----
function prevUserText() {
  if (!chat || !chat.turns) return '';
  const us = chat.turns.filter(t => t.role === 'user'); // the newest is the message being answered
  return us.length >= 2 ? String(us[us.length - 2].text || '') : '';
}
function isFollowUp(text) {
  const prev = prevUserText(); if (!prev) return false;
  const t = text.toLowerCase(), words = t.split(/\s+/).filter(Boolean).length;
  if (words > 22) return false;
  const cue = /\b(it|its|it's|that|this|those|these|he|him|his|she|her|hers|they|them|their|there|current(ly)?|up.?to.?date|updated?|latest|newest|recent|now|today|more|again|instead|same|also|what about|how about|and the|not the|before|older?|then|thing|one|account|profile|page)\b/.test(t);
  const names = (text.match(/\b[A-Z][a-z]{2,}|\b[a-z]+\d+[a-z0-9_]*\b|@\w+/g) || []).filter(w => !/^(I|Show|Tell|Give|What|How|Why|When|Where|Who|Can|Could|Please|Now|Not|The|And|But|Bro|Yo|Hey)$/.test(w));
  const wantsLive = /\b(current(ly)?|up.?to.?date|updated?|latest|newest|recent|right now|today|this (week|month|year)|news)\b/.test(t);
  if (!cue || names.length || !(chat.lastTopic || wantsLive)) return false; // only when the last answer used live info, or this one asks for it
  { const own = decideTools(text).map(x => x[0]).filter(k => !['web', 'news', 'research'].includes(k)); if (own.length && !/\b(it|its|it's|that|this|those|these|he|him|his|she|her|they|them|their|there|same|instead)\b/.test(t) && !decideTools(prev).some(x => own.includes(x[0]))) return false; } // 3.33.0: "should i bring an umbrella today" after a flight question is its own weather question: no rewrite call (0.4-9 s), look the weather up
  // 3.32.0: a question that stands on its own ("what's the weather in LA today") is not a follow-up, even with "today" in it (live: it was glued to the flight question before it)
  return /\b(it|its|it's|that|this|those|these|he|him|his|she|her|they|them|their|there|same|more|again|instead|what about|how about|and the|not the|one)\b/.test(t) || !(/\b(?:in|at|near|for)\s+(?:[A-Z][A-Za-z]|(?:la|l\.a\.|nyc|ny|sf|dc|vegas|philly|oc|sd|chicago|seattle|miami|boston|houston|dallas|denver|atlanta|phoenix|austin|portland)\b)/.test(text) && decideTools(text).some(x => !['web', 'news', 'wiki', 'research'].includes(x[0])));
}
// 3.32.0: the common follow-ups that only swap the day or the place ("what about tomorrow?", "and in Chicago?", "how about this weekend")
// are rewritten right here from the last lookup, instead of asking the free brain first (that call took ~4.5-5.3 s and used up a free turn)
const FU_DAY = '(?:today|tonight|tomorrow(?: (?:morning|afternoon|evening|night))?|tmrw|this (?:weekend|week|morning|afternoon|evening)|next (?:week|weekend|month|(?:mon|tues|wednes|thurs|fri|satur|sun)day)|(?:on )?(?:mon|tues|wednes|thurs|fri|satur|sun)day(?: night)?|right now|now|later today)';
const FU_TIME = new RegExp(`^${FU_DAY}$`, 'i'), FU_TIME_IN = new RegExp(`\\b${FU_DAY}\\b`, 'gi');
const PLACE_TOPIC = /\b(weather|forecast|rain(ing)?|snow(ing)?|temperature|temp|hot|cold|humid|windy|sunrise|sunset|time is it|events?|things to do|concerts?|shows?|comedy|hotels?|restaurants?|places to eat|gas prices?|traffic|air quality|aqi|surf|waves|tides?|happening)\b/i;
function localFollowUp(text) {
  if (!chat || !chat.lastQ) return '';
  const m = String(text).trim().match(/^(?:ok(?:ay)?,? |so |but |yo |bro |hmm,? )?(?:(?:and )?(?:what|how) about|and)\s+(.{2,40}?)\s*[?.!]*$/i);
  if (!m) return '';
  const x = m[1].trim().replace(/^the (?=weekend)/i, 'this '), base = chat.lastQ;
  if (FU_TIME.test(x)) return (base.replace(FU_TIME_IN, ' ').replace(/\s+/g, ' ').trim() + ' ' + x).trim();
  const pm = x.match(/^(?:in|at|near|around)\s+(.+)$/i), al = k => PLACE_ALIASES[k.toLowerCase()] || AIRPORT_CITY[k.toLowerCase()];
  let place = pm ? pm[1] : (x.split(/\s+/).length <= 3 && PLACE_TOPIC.test(base) && (/^[A-Z][a-z]/.test(x) || al(x)) ? x : '');
  if (!place || NOT_PLACE.test(place) || !PLACE_TOPIC.test(base)) return '';
  let done = false; const re = new RegExp(`\\b(in|at|near|around)\\s+([A-Za-z][A-Za-z.'-]*(?:\\s+[A-Za-z][A-Za-z.'-]*){0,2}?)(?=\\s+(?:${FU_DAY}|on|for|and|with|under|this|next|rn)\\b|\\s*[?.!,]|\\s*$)`, 'gi');
  const b2 = base.replace(re, (all, prep, p0) => { if (done || NOT_PLACE.test(p0)) return all; done = true; return `${prep} ${place}`; });
  return b2 !== base ? b2 : base + ' in ' + place;
}
async function standaloneQuery(text, ui) {
  const prev = prevUserText(), lastA = chat.turns.filter(t => t.role === 'assistant').slice(-1)[0];
  let q = '';
  if (cloudOn()) {
    try {
      const sys = 'You turn a chat follow-up into ONE standalone web search query. Use the earlier messages to fill in what "it/he/that/this/current/the account" refers to. Keep names, usernames and handles exactly. Max 12 words. Reply with only the query, no quotes.';
      const user = `Earlier user message: ${clip(prev, 400)}\n${chat.lastTopic ? 'Last thing searched: ' + chat.lastTopic + '\n' : ''}Assistant's last answer (start): ${clip(lastA ? String(lastA.text || '') : '', 300)}\nNew follow-up: ${clip(text, 300)}\n\nSearch query:`;
      const o = { maxTokens: 60, temperature: 0, bg: true, onText: () => { } };
      const out = await Promise.race([cloudChat([{ role: 'system', content: sys }, { role: 'user', content: user }], o), sleep(9000).then(() => '')]);
      q = thinkStrip(out || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
      q = q.replace(/^(search query|query)\s*:\s*/i, '').replace(/^["'“]|["'”]$/g, '').trim();
    } catch (_) { }
  }
  if (!q || q.length < 3 || q.length > 160) q = ((chat.lastTopic || cleanQuery(prev)) + ' ' + text.replace(/\b(show me|tell me|give me|the|not|before|dates?|please|bro|info(rmation)?)\b/gi, ' ')).replace(/\s+/g, ' ').trim(); // simple backup: earlier topic + new words
  if (ui) step(ui, `🔁 Understood as: "${clip(q, 70)}"`);
  return q;
}
const SOCIAL = /\b(instagram|insta|ig|tiktok|tik tok|twitter|x\.com|threads|facebook|fb|snapchat|snap|youtube channel|twitch)\b/i;
// ================= PLUG-INS AND CONNECTORS =================
// Plug-ins: free services OMEGA can use (one tap to add). Connectors: MCP servers (the same kind Claude uses).
// Your own plug-in: any web address that answers with text or JSON, with {q} where the search words go.
const plugSettings = () => { settings.plugins = settings.plugins || {}; settings.plugins.on = settings.plugins.on || PLUGINS.map(p => p.id); /* the free plug-ins start switched on */ if (!settings.plugins.seen) settings.plugins.seen = ['dictionary', 'words', 'recipes', 'books', 'tv', 'music', 'quakes', 'holidays', 'air', 'pokemon', 'hn']; { const fresh = PLUGINS.map(p => p.id).filter(id => !settings.plugins.seen.includes(id)); if (fresh.length) { settings.plugins.on.push(...fresh.filter(id => !settings.plugins.on.includes(id))); settings.plugins.seen.push(...fresh); } } /* new plug-ins from an update start switched on too */ settings.plugins.custom = settings.plugins.custom || []; settings.plugins.conn = settings.plugins.conn || [{ id: 'cexa', name: 'Exa', url: 'https://mcp.exa.ai/mcp', token: '', web: true, tools: [{ name: 'web_search_exa', description: 'web search', schema: {} }] }]; settings.toolsOff = settings.toolsOff || {}; return settings.plugins; };
const plugSave = () => store.set('settings', settings);
const htmlText = s => String(s || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const afterWord = (t, re) => { const m = t.match(re); return m ? m[m.length - 1].trim().replace(/[?.!]+$/, '') : ''; };
const BUILTINS = [
  ['web', '🔎', 'Web search', 'Searches the internet for current info'], ['news', '📰', 'News', 'Latest headlines'], ['weather', '🌤', 'Weather', 'Forecasts for your city or anywhere'],
  ['sports', '🏟', 'Sports scores', 'Live ESPN scores and schedules'], ['stocks', '📈', 'Stocks', 'Live stock prices'], ['crypto', '🪙', 'Crypto', 'Live coin prices'],
  ['currency', '💱', 'Currency', 'Exchange rates'], ['time', '🕒', 'World clock', 'Time anywhere'], ['read', '🔗', 'Browse', 'Reads web pages and their pictures ("go to espn.com")'],
];
const toolOn = name => { plugSettings(); return !settings.toolsOff[name]; };
// free MCP servers that need no setup: call one tool straight away (one request, no session, no brain pick)
async function mcpDirect(url, name, args, ms = 20000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const raw = await r.text(); let msg = null;
    if (/^\s*(event|data):/m.test(raw) && !/^\s*\{/.test(raw)) { for (const line of raw.split('\n')) if (line.startsWith('data:')) { try { msg = JSON.parse(line.slice(5)); } catch (_) { } } } else msg = JSON.parse(raw);
    if (!msg || msg.error) throw new Error((msg && msg.error && msg.error.message) || 'no answer');
    const out = ((msg.result && msg.result.content) || []).map(x => x.text || '').join('\n');
    if (msg.result.isError || /^\s*\[Error\]/.test(out)) throw new Error(clip(out, 100) || 'tool error');
    return out;
  } catch (e) { if (e.name === 'AbortError') throw new Error('took too long'); throw e; } finally { clearTimeout(t); }
}
// "how long is the drive from LA to Vegas" -> ['LA', 'Vegas'] ("to Vegas" alone starts from your city)
function drivePlaces(t) {
  const s = t.replace(/[?!.]+\s*$/, '').replace(/\s+(by car|driving|right now|today|tonight|tomorrow|with traffic|bro|please|pls|real quick)\b.*$/i, '').trim();
  const tidy = x => x.replace(/^(the |a |downtown )/i, '').replace(/\b(drive|driving|road ?trip|is it|is|take|takes)\b/gi, ' ').replace(/\s+/g, ' ').trim().replace(/^(to|from)\s+/i, '');
  let m = s.match(/\bbetween\s+(.+?)\s+and\s+(.+)$/i) || s.match(/\bfrom\s+(.+?)\s+to\s+(.+)$/i);
  if (m) return [tidy(m[1]), tidy(m[2])];
  m = s.match(/\bto\s+(.+?)\s+from\s+(.+)$/i); if (m) return [tidy(m[2]), tidy(m[1])];
  m = s.match(/^.*\bto\s+(.+)$/i); if (m) return [profile.city || 'Los Angeles', tidy(m[1])];
  return [profile.city || 'Los Angeles', ''];
}
const WOLFRAM_WHEN = /^(?![\s\S]*\b(drive|driving|road ?trip|code|app|game|script|program|function|website|essay|story|poem)\b)[\s\S]*\b(solve|integrate|integral of|derivative of|differentiate|factor(ize)?|simplify|limit of|equation|calculate|compute|wolfram|how far (is|away)|distance (from|between)|calories (in|of)|nutrition (facts|in|of)|how much (protein|sugar|fat|caffeine) (is )?in|protein in|caffeine in|population of|gdp of|square root|cube root|boiling point|melting point|molar mass|atomic (number|mass|weight)|speed of (light|sound)|how many (days|weeks|hours|minutes|seconds) (until|till|since|between|left)|days (until|till|since)|elevation of|how tall is (mount|mt\.?)|how old is the (earth|universe|sun)|chemical formula|half.?life of)\b/i;
let fnShop = {}; // today's Fortnite shop, kept until it changes (00:00 UTC)
const OTD_MON = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const OTD_DAY = `(?:today|tomorrow|yesterday|this day|${OTD_MON}\\.? \\d{1,2}(?:st|nd|rd|th)?|\\d{1,2}(?:st|nd|rd|th)? of ${OTD_MON}|\\d{1,2}\\/\\d{1,2})`;
const ONTHISDAY_WHEN = new RegExp(`^(?![\\s\\S]*\\b(1\\d{3}|20\\d{2})\\b)(?![\\s\\S]*\\b(i|i'm|im|i am|my (son|daughter|kid|mom|dad|wife|girlfriend|boyfriend)) (was |is |were )?born\\b)[\\s\\S]*\\b(on this day|this day in history|today in history|on today'?s date|history (of|for) (today|this day)|(what|anything|something) (big |important |famous )?(happened|happen) (on|in history on) ${OTD_DAY}|(who|anyone|any celebrities|celebrities|famous people|someone famous) (was |were |is )?(born|died|passed away) (on )?${OTD_DAY}|(famous|celebrity|celeb) (birthdays|deaths)( today| on ${OTD_DAY})?|(born|birthdays?) on ${OTD_DAY})\\b`, 'i');
function otdDate(t) {
  const low = t.toLowerCase(), now = new Date(), M = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  let m = low.match(new RegExp(`\\b(${OTD_MON})\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b`)) || low.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)? of (${OTD_MON})\\b`));
  if (m) { const [mon, d] = /^\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]]; return new Date(now.getFullYear(), M.indexOf(mon.slice(0, 3)), +d, 12); }
  if ((m = low.match(/\b(\d{1,2})\/(\d{1,2})\b/))) return new Date(now.getFullYear(), +m[1] - 1, +m[2], 12);
  return new Date(now.getTime() + (/\btomorrow\b/.test(low) ? 864e5 : /\byesterday\b/.test(low) ? -864e5 : 0));
}
const PLUGINS = [
  { id: 'dictionary', icon: '📖', name: 'Dictionary', desc: 'Definitions, how words are said, and examples', when: /\b(define|definition of|meaning of|what does [\w'-]+ mean|what is the meaning|how do you (say|pronounce))\b/i,
    run: async t => { const w = (afterWord(t, /(?:define|definition of|meaning of|pronounce)\s+(?:the word\s+)?["']?([\w'-]+)/i) || afterWord(t, /what does\s+["']?([\w'-]+)["']?\s+mean/i)).toLowerCase(); if (!w) throw new Error('no word'); const d = await fetchT('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w)); const e = d[0]; const lines = [`${e.word}${e.phonetic ? ' ' + e.phonetic : ''}`]; for (const m of e.meanings.slice(0, 3)) for (const x of m.definitions.slice(0, 2)) lines.push(`(${m.partOfSpeech}) ${x.definition}${x.example ? ' Example: "' + x.example + '"' : ''}`); const syn = [...new Set(e.meanings.flatMap(m => m.synonyms || []))].slice(0, 6); if (syn.length) lines.push('Similar words: ' + syn.join(', ')); return { label: 'Dictionary', text: 'DICTIONARY:\n' + lines.join('\n'), sources: [{ title: 'Free Dictionary', url: 'https://dictionaryapi.dev/' }] }; } },
  { id: 'words', icon: '🔤', name: 'Rhymes and synonyms', desc: 'Words that rhyme, other ways to say something (great for lyrics and captions)', when: /\b(rhymes? with|words? that rhyme|synonyms? (for|of)|another word for|other words for|antonyms? (for|of)|opposite of)\b/i,
    run: async t => { const w = afterWord(t, /(?:rhymes? with|rhyme with|synonyms? (?:for|of)|another word for|other words for|antonyms? (?:for|of)|opposite of)\s+["']?([\w' -]+?)["']?(?:\s|$)/i).split(' ')[0]; if (!w) throw new Error('no word'); const kind = /rhym/i.test(t) ? 'rel_rhy' : /antonym|opposite/i.test(t) ? 'rel_ant' : 'ml'; const d = await fetchT(`https://api.datamuse.com/words?${kind}=${encodeURIComponent(w)}&max=30`); const list = d.map(x => x.word).slice(0, 30); if (!list.length) throw new Error('none'); return { label: 'Words', text: `${kind === 'rel_rhy' ? 'WORDS THAT RHYME WITH' : kind === 'rel_ant' ? 'OPPOSITES OF' : 'SIMILAR WORDS TO'} "${w}" (Datamuse): ${list.join(', ')}`, sources: [{ title: 'Datamuse', url: 'https://www.datamuse.com/api/' }] }; } },
  { id: 'recipes', icon: '🍳', name: 'Recipes', desc: 'Real recipes with ingredients and steps', when: /\b(recipe|recipes|how (do i|to|can i) (make|cook|bake)|ingredients (for|in))\b/i,
    run: async t => { const q = afterWord(t, /(?:recipe for|recipes? for|make|cook|bake|ingredients (?:for|in))\s+(?:a |an |some |the )?([\w ]{2,40})/i).split(' ').slice(0, 3).join(' ') || cleanQuery(t); const d = await fetchT('https://www.themealdb.com/api/json/v1/1/search.php?s=' + encodeURIComponent(q)); const m = d.meals && d.meals[0]; if (!m) throw new Error('no recipe found'); const ing = []; for (let i = 1; i <= 20; i++) { const x = (m['strIngredient' + i] || '').trim(); if (x) ing.push(`${(m['strMeasure' + i] || '').trim()} ${x}`.trim()); } return { label: 'Recipe', text: `RECIPE: ${m.strMeal} (${m.strArea || ''} ${m.strCategory || ''})\nIngredients: ${ing.join('; ')}\nSteps: ${clip(m.strInstructions, 1800)}`, sources: [{ title: 'TheMealDB: ' + m.strMeal, url: m.strSource || 'https://www.themealdb.com/' }] }; } },
  { id: 'books', icon: '📚', name: 'Books', desc: 'Find books, authors and when they came out', when: /\b(books? (by|about|like|on)|novels? (by|about)|who wrote|author of|good books?|book called)\b/i,
    run: async t => { const q = cleanQuery(t).replace(/\b(books?|novels?|by|about|who wrote|author of|good|book called|recommend|me|some|the)\b/gi, ' ').replace(/\s+/g, ' ').trim() || cleanQuery(t); const d = await fetchT(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6&fields=title,author_name,first_publish_year,key`); const rows = (d.docs || []).map(b => `${b.title} by ${(b.author_name || ['?']).slice(0, 2).join(', ')}${b.first_publish_year ? ' (' + b.first_publish_year + ')' : ''}`); if (!rows.length) throw new Error('no books'); return { label: 'Books', text: 'BOOKS (Open Library):\n' + rows.join('\n'), sources: [{ title: 'Open Library', url: 'https://openlibrary.org/search?q=' + encodeURIComponent(q) }] }; } },
  { id: 'tv', icon: '📺', name: 'TV shows', desc: 'Shows, when they air, seasons and where', when: /\b(tv show|tv series|show called|series called|seasons? of|episodes? of|new season|when does .+ (come out|air|return))\b/i,
    run: async t => { const q = cleanQuery(t).replace(/\b(tv|show|series|called|seasons?|episodes?|of|new|when|does|come out|air|return|is|the|how many|there)\b/gi, ' ').replace(/\s+/g, ' ').trim(); const d = await fetchT('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(q || t)); const s = d[0] && d[0].show; if (!s) throw new Error('no show'); return { label: 'TV', text: `TV SHOW (TVmaze): ${s.name}. Status: ${s.status}. Premiered: ${s.premiered || '?'}${s.ended ? ', ended ' + s.ended : ''}. Network: ${(s.network || s.webChannel || {}).name || '?'}. Rating: ${(s.rating || {}).average || '?'}. ${clip(htmlText(s.summary), 600)}`, sources: [{ title: 'TVmaze: ' + s.name, url: s.url }] }; } },
  { id: 'music', icon: '🎵', name: 'Music', desc: 'Songs, albums and release dates (Apple Music catalog)', when: /\b(songs? by|albums? by|new (song|album) (by|from)|discography|when did .+ (drop|release)|latest (song|album))\b/i,
    run: async t => { const q = cleanQuery(t).replace(/\b(songs?|albums?|by|new|from|latest|discography|when|did|drop|release|released|the|what|is|are)\b/gi, ' ').replace(/\s+/g, ' ').trim(); const ent = /album/i.test(t) ? 'album' : 'song'; const d = await fetchT(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=${ent}&limit=10`); const rows = (d.results || []).sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || '')).slice(0, 8).map(x => `${x.trackName || x.collectionName} by ${x.artistName} (${(x.releaseDate || '').slice(0, 10)})`); if (!rows.length) throw new Error('nothing found'); return { label: 'Music', text: `MUSIC (Apple catalog, newest first):\n${rows.join('\n')}`, sources: [{ title: 'Apple Music', url: 'https://music.apple.com/search?term=' + encodeURIComponent(q) }] }; } },
  { id: 'quakes', icon: '🌎', name: 'Earthquakes', desc: 'Recent earthquakes worldwide (USGS)', when: /\bearthquakes?\b|\bquake\b/i,
    run: async () => { const d = await fetchT('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'); const rows = d.features.slice(0, 10).map(f => `M${f.properties.mag} ${f.properties.place} (${new Date(f.properties.time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })})`); return { label: 'Earthquakes', text: 'EARTHQUAKES IN THE LAST DAY (USGS, newest first):\n' + rows.join('\n'), sources: [{ title: 'USGS', url: 'https://earthquake.usgs.gov/earthquakes/map/' }] }; } },
  { id: 'holidays', icon: '🎉', name: 'Holidays', desc: 'US holidays coming up', when: /\b(holiday|holidays|day off|federal holiday|bank holiday)\b/i,
    run: async () => { const y = new Date().getFullYear(); const [a, b] = await Promise.all([fetchT(`https://date.nager.at/api/v3/PublicHolidays/${y}/US`), fetchT(`https://date.nager.at/api/v3/PublicHolidays/${y + 1}/US`).catch(() => [])]); const today = new Date().toISOString().slice(0, 10); const rows = [...a, ...b].filter(h => h.date >= today).slice(0, 8).map(h => `${h.date}: ${h.localName}`); return { label: 'Holidays', text: 'UPCOMING US HOLIDAYS:\n' + rows.join('\n'), sources: [{ title: 'Nager.Date', url: 'https://date.nager.at/' }] }; } },
  { id: 'air', icon: '😷', name: 'Air quality', desc: 'Air quality (AQI) for your city', when: /\b(air quality|aqi|smog|pollution|smoke)\b/i,
    run: async t => { const place = placeFrom(t) || profile.city || 'Los Angeles'; const p = await geocode(place); const d = await fetchT(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.latitude}&longitude=${p.longitude}&current=us_aqi,pm2_5,pm10,ozone`); const c = d.current; const lvl = c.us_aqi <= 50 ? 'Good' : c.us_aqi <= 100 ? 'Moderate' : c.us_aqi <= 150 ? 'Unhealthy for sensitive groups' : c.us_aqi <= 200 ? 'Unhealthy' : 'Very unhealthy'; return { label: 'Air quality', plain: `😷 Air quality in ${p.name}: AQI ${c.us_aqi} (${lvl})`, text: `AIR QUALITY in ${p.name}, ${p.admin1 || ''} (Open-Meteo, now): US AQI ${c.us_aqi} (${lvl}), PM2.5 ${c.pm2_5}, PM10 ${c.pm10}, ozone ${c.ozone}`, sources: [{ title: 'Open-Meteo Air Quality', url: 'https://open-meteo.com/en/docs/air-quality-api' }] }; } },
  { id: 'pokemon', icon: '⚡', name: 'Pokémon', desc: 'Pokémon stats, types and abilities', when: /\bpok[eé]mon\b/i,
    run: async t => { const w = (afterWord(t, /pok[eé]mon\s+(?:called|named)?\s*([a-z-]+)/i) || afterWord(t, /\b([a-z-]+)\s+pok[eé]mon/i)).toLowerCase(); const d = await fetchT('https://pokeapi.co/api/v2/pokemon/' + encodeURIComponent(w)); return { label: 'Pokémon', text: `POKEMON ${d.name}: types ${d.types.map(x => x.type.name).join('/')}; abilities ${d.abilities.map(x => x.ability.name).join(', ')}; stats ${d.stats.map(s => s.stat.name + ' ' + s.base_stat).join(', ')}; height ${d.height / 10} m, weight ${d.weight / 10} kg`, sources: [{ title: 'PokéAPI', url: 'https://pokeapi.co/' }] }; } },
  { id: 'hn', icon: '🧑‍💻', name: 'Tech news', desc: 'Top stories on Hacker News', when: /\b(hacker news|tech news|startup news|what'?s new in tech)\b/i,
    run: async () => { const ids = (await fetchT('https://hacker-news.firebaseio.com/v0/topstories.json')).slice(0, 8); const its = await Promise.all(ids.map(i => fetchT(`https://hacker-news.firebaseio.com/v0/item/${i}.json`).catch(() => null))); const rows = its.filter(Boolean).map(x => `${x.title} (${x.score} points)`); return { label: 'Tech news', text: 'TOP TECH STORIES NOW (Hacker News):\n' + rows.join('\n'), sources: [{ title: 'Hacker News', url: 'https://news.ycombinator.com/' }] }; } },
  { id: 'cocktails', icon: '🍹', name: 'Drinks', desc: 'Cocktail and mocktail recipes: what goes in and how to make it', when: /\b(cocktails?|mocktails?|mixed drinks?|drink recipes?|(recipe for|how (do i|to|can i) make|ingredients (for|in)) (an? |the )?[\w ]{0,15}(margarita|mojito|martini|daiquiri|old fashioned|cosmopolitan|cosmo|pi[nñ]a colada|negroni|paloma|michelada|mimosa|sangria|bloody mary|mai tai|long island|manhattan|whiskey sour|moscow mule|spritz|caipirinha|white russian|mint julep|tequila sunrise|sex on the beach|lemon drop|kamikaze|screwdriver|hurricane))\b/i,
    run: async t => { const name = (t.match(/\b(margarita|mojito|martini|daiquiri|old fashioned|cosmopolitan|cosmo|pi[nñ]a colada|negroni|paloma|michelada|mimosa|sangria|bloody mary|mai tai|long island|manhattan|whiskey sour|moscow mule|spritz|caipirinha|white russian|mint julep|tequila sunrise|sex on the beach|lemon drop|kamikaze|screwdriver|hurricane)\b/i) || [])[1] || cleanQuery(t).replace(/\b(cocktails?|mocktails?|mixed|drinks?|recipes?|for|how|do|to|can|i|make|an?|the|good|easy|best|some|with|ingredients|in|give|me|show|please|bro)\b/gi, ' ').replace(/\s+/g, ' ').trim();
      const d = await fetchT(name ? 'https://www.thecocktaildb.com/api/json/v1/1/search.php?s=' + encodeURIComponent(name.replace(/^cosmo$/i, 'cosmopolitan')) : 'https://www.thecocktaildb.com/api/json/v1/1/random.php');
      let list = d.drinks; if (!list && name) { const i = await fetchT('https://www.thecocktaildb.com/api/json/v1/1/filter.php?i=' + encodeURIComponent(name.split(' ')[0])); if (i && Array.isArray(i.drinks)) { const one = await fetchT('https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=' + i.drinks[0].idDrink); list = one.drinks; } }
      if (!Array.isArray(list) || !list.length) throw new Error('no drink found');
      const x = list[0], ing = []; for (let i = 1; i <= 15; i++) { const n = x['strIngredient' + i]; if (n && n.trim()) ing.push(((x['strMeasure' + i] || '').trim() + ' ' + n.trim()).trim()); }
      const card = `🍹 ${x.strDrink} (${x.strAlcoholic || 'drink'}${x.strGlass ? ', ' + x.strGlass : ''})\nYou need: ${ing.join(', ')}\nHow: ${clip(x.strInstructions, 600)}${list.length > 1 ? `\nOther versions: ${list.slice(1, 4).map(y => y.strDrink).join(', ')}` : ''}`;
      return { label: 'Drinks', text: 'DRINK RECIPE (TheCocktailDB):\n' + card, plain: card, sources: [{ title: 'TheCocktailDB: ' + x.strDrink, url: 'https://www.thecocktaildb.com/drink/' + x.idDrink }] }; } },
  { id: 'trivia', icon: '❓', name: 'Trivia', desc: 'Fun trivia questions to quiz you or your friends (sports, movies, music, science, history…)', when: /\b(trivia|quiz me|pop quiz|test my knowledge|ask me (some |a few )?questions)\b/i,
    run: async t => { const CAT = [[/sport/, 21], [/movie|film/, 11], [/music|song/, 12], [/video ?game|gaming/, 15], [/tv|television/, 14], [/science|nature/, 17], [/history/, 23], [/geograph|countr|capital/, 22], [/anime|manga/, 31], [/animal/, 27], [/car|vehicle/, 28], [/math/, 19], [/computer|tech/, 18], [/celebrit/, 26], [/myth/, 20], [/book/, 10]];
      const low = t.toLowerCase(), cat = (CAT.find(([re]) => re.test(low)) || [])[1], lvl = (low.match(/\b(easy|medium|hard)\b/) || [])[1];
      const d = await fetchT(`https://opentdb.com/api.php?amount=5&type=multiple${cat ? '&category=' + cat : ''}${lvl ? '&difficulty=' + lvl : ''}`);
      const dec = s => { const e = document.createElement('textarea'); e.innerHTML = s; return e.value; };
      const qs = (d.results || []).map((q, i) => { const opts = [...q.incorrect_answers, q.correct_answer].map(dec).sort(); return `${i + 1}. ${dec(q.question)} (${q.category}, ${q.difficulty}) Choices: ${opts.join(' / ')} | ANSWER: ${dec(q.correct_answer)}`; });
      if (!qs.length) throw new Error('no questions');
      return { label: 'Trivia', text: 'TRIVIA QUESTIONS (Open Trivia DB). Ask them ONE AT A TIME with the choices; never show the ANSWER until the user guesses, then say if they got it right and ask the next one:\n' + qs.join('\n'), sources: [{ title: 'Open Trivia DB', url: 'https://opentdb.com/' }] }; } },
  { id: 'launches', icon: '🚀', name: 'Rocket launches', desc: 'Upcoming SpaceX, NASA and other rocket launches (when, where, and the livestream)', when: /\b(rocket launch(es)?|space ?x (launch|launches|next)|next (rocket |spacex |nasa )?launch|launch(es)? (today|tonight|this week|schedule)|starship|falcon (9|heavy)|artemis|blue origin|new glenn|vandenberg launch|any launches)\b/i,
    run: async () => { const d = await fetchT('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=6&mode=list&hide_recent_previous=true', { ms: 12000 });
      const rows = (d.results || []).map(l => `• ${l.name} — ${niceTime(l.net)}${l.status && l.status.abbrev ? ` (${l.status.abbrev === 'Go' ? 'go for launch' : l.status.abbrev === 'TBC' ? 'date not confirmed' : l.status.abbrev === 'TBD' ? 'date not set' : l.status.abbrev})` : ''}${l.pad ? ' from ' + (l.pad.name || '') + (l.pad.location ? ', ' + l.pad.location.name : '') : l.location ? ' from ' + l.location : ''}`);
      if (!rows.length) throw new Error('no launches'); const card = '🚀 Next rocket launches (your time):\n' + rows.join('\n');
      return { label: 'Rocket launches', text: 'UPCOMING ROCKET LAUNCHES (The Space Devs, times in the user\'s local time):\n' + rows.join('\n'), plain: card, sources: [{ title: 'Next Spaceflight / The Space Devs', url: 'https://nextspaceflight.com/launches/' }] }; } },
  { id: 'f1', icon: '🏎️', name: 'Formula 1', desc: 'F1 race results, the next race and the driver standings', when: /\b(f1|formula ?(1|one)|grand prix|gp results?|verstappen|hamilton|leclerc|lando norris|piastri|alonso|russell|ferrari f1|red bull racing|mclaren f1)\b/i,
    run: async () => { const J = 'https://api.jolpi.ca/ergast/f1/current'; const [last, st, next] = await Promise.all([fetchT(J + '/last/results.json'), fetchT(J + '/driverStandings.json').catch(() => null), fetchT(J + '/next.json').catch(() => null)]);
      const race = last.MRData.RaceTable.Races[0], lines = [];
      if (race) lines.push(`Last race: ${race.raceName} (${race.date}) — ` + race.Results.slice(0, 5).map(r => `${r.position}. ${r.Driver.givenName} ${r.Driver.familyName} (${r.Constructor.name})`).join(', '));
      const nr = next && next.MRData.RaceTable.Races[0]; if (nr) lines.push(`Next race: ${nr.raceName}, ${nr.Circuit && nr.Circuit.Location ? nr.Circuit.Location.locality + ', ' + nr.Circuit.Location.country : ''} — ${niceTime(nr.date + 'T' + (nr.time || '12:00:00Z'))}`);
      const sl = st && st.MRData.StandingsTable.StandingsLists[0]; if (sl) lines.push(`Driver standings (${sl.season}, after round ${sl.round}): ` + sl.DriverStandings.slice(0, 6).map(s => `${s.position}. ${s.Driver.familyName} ${s.points} pts`).join(', '));
      if (!lines.length) throw new Error('no F1 data'); const card = '🏎️ Formula 1:\n' + lines.map(l => '• ' + l).join('\n');
      return { label: 'Formula 1', text: 'FORMULA 1 (live from Jolpica/Ergast):\n' + lines.join('\n'), plain: card, sources: [{ title: 'Formula 1 results', url: 'https://www.formula1.com/en/results' }] }; } },
  { id: 'recalls', icon: '🚗', name: 'Car recalls', desc: 'Safety recalls for your car (say the year, make and model, like "2019 Honda Civic recalls")', when: /\brecalls?\b[\s\S]*\b(19[89]\d|20[0-3]\d)\b|\b(19[89]\d|20[0-3]\d)\b[\s\S]*\brecalls?\b/i,
    run: async t => { const year = t.match(/\b(19[89]\d|20[0-3]\d)\b/)[1]; const MAKES = 'acura|alfa romeo|audi|bmw|buick|cadillac|chevrolet|chevy|chrysler|dodge|fiat|ford|genesis|gmc|honda|hyundai|infiniti|jaguar|jeep|kia|land rover|lexus|lincoln|mazda|mercedes-benz|mercedes|mini|mitsubishi|nissan|polestar|porsche|ram|rivian|subaru|tesla|toyota|volkswagen|vw|volvo|harley-davidson|yamaha|kawasaki|suzuki';
      const m = t.match(new RegExp('\\b(' + MAKES + ')\\s+([a-z0-9-]+(?:\\s(?!recalls?\\b|have|has|any|in|for)[a-z0-9-]+)?)', 'i')); if (!m) throw new Error('say the year, make and model');
      const make = { chevy: 'chevrolet', vw: 'volkswagen', mercedes: 'mercedes-benz' }[m[1].toLowerCase()] || m[1], model = m[2].replace(/\b(recalls?|19\d\d|20\d\d)\b/gi, '').trim();
      const d = await fetchT(`https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${year}`);
      const list = d.results || []; const head = `🚗 Recalls for the ${year} ${make} ${model} (NHTSA): ${list.length ? list.length + ' found' : 'none found'}`;
      const rows = list.slice(0, 6).map(r => `• ${r.ReportReceivedDate ? r.ReportReceivedDate.slice(0, 10).split('/').reverse().join('-') + ' ' : ''}${r.Component}: ${clip(r.Summary, 220)} Fix: ${clip(r.Remedy, 160)}`);
      const card = head + (rows.length ? '\n' + rows.join('\n') + '\nCheck your exact car (VIN): nhtsa.gov/recalls' : '');
      return { label: 'Car recalls', text: 'CAR SAFETY RECALLS (NHTSA, official US government data):\n' + card, plain: card, sources: [{ title: 'NHTSA recalls', url: 'https://www.nhtsa.gov/recalls' }] }; } },
  { id: 'sun', icon: '🌅', name: 'Sunrise and sunset', desc: 'When the sun rises and sets, and golden hour for photos', when: /\b(sunrise|sunset|sun ?(rise|set|come up|go down|goes down|comes up)|golden hour|blue hour|what time (is it )?dark|daylight (hours|left)|how long is the day)\b/i,
    run: async t => { const place = placeFrom(t), p = await geocode(place); const tomorrow = /\btomorrow\b/i.test(t);
      const d = await fetchT(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&daily=sunrise,sunset,daylight_duration&timezone=auto&forecast_days=2`);
      const i = tomorrow ? 1 : 0, rise = d.daily.sunrise[i], set = d.daily.sunset[i], hm = s => { const [h, mi] = s.slice(11, 16).split(':').map(Number); return `${(h % 12) || 12}:${String(mi).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
      const g = s => { const [h, mi] = s.slice(11, 16).split(':').map(Number); const x = h * 60 + mi - 60; return hm(s.slice(0, 11) + String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0')); };
      const hrs = d.daily.daylight_duration[i] / 3600, name = p.name + (p.admin1 ? ', ' + p.admin1 : '');
      const card = `🌅 ${name} ${tomorrow ? 'tomorrow' : 'today'}: sunrise ${hm(rise)}, sunset ${hm(set)} (local time). Golden hour starts about ${g(set)}. Daylight: ${Math.floor(hrs)}h ${Math.round(hrs % 1 * 60)}m.`;
      return { label: 'Sunrise and sunset', text: 'SUNRISE AND SUNSET (Open-Meteo):\n' + card, plain: card, sources: [{ title: 'Open-Meteo', url: 'https://open-meteo.com/' }] }; } },
  { id: 'drive', icon: '🚙', name: 'Driving time', desc: 'How long a drive takes and how many miles (free open map data, no traffic)', when: /\b(how long (is|does|would|will|to)?\b.{0,30}\b(drive|driving)|(drive|driving) (from|to|time|distance|directions)|road ?trip (from|to|between)|how far .{0,40}\b(drive|driving|by car)|(drive|driving|by car)\b.{0,25}\b(how long|how far|how many (hours|miles)))\b/i,
    run: async t => { const [a, b] = drivePlaces(t); if (!b) throw new Error('no destination');
      const [pa, pb] = await Promise.all([geocode(a), geocode(b)]);
      const d = await fetchT(`https://router.project-osrm.org/route/v1/driving/${pa.longitude},${pa.latitude};${pb.longitude},${pb.latitude}?overview=false`);
      const r = d.routes && d.routes[0]; if (!r) throw new Error('no road route');
      const mi = Math.round(r.distance / 1609.344), km = Math.round(r.distance / 1000), mins = Math.round(r.duration / 60), h = Math.floor(mins / 60), m = mins % 60;
      const nm = p => p.name + (p.admin1 && p.admin1 !== p.name ? ', ' + p.admin1 : ''), time = h ? `${h} h ${m} min` : `${m} min`;
      const card = `🚙 ${nm(pa)} → ${nm(pb)}: about ${mi} miles (${km} km), ${time} of driving with no traffic. Add time for traffic and stops.`;
      return { label: 'Driving time', text: 'DRIVING ROUTE (OpenStreetMap / OSRM, no traffic):\n' + card, plain: card, sources: [{ title: 'Google Maps directions', url: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(nm(pa))}&destination=${encodeURIComponent(nm(pb))}&travelmode=driving` }] }; } },
  { id: 'wolfram', icon: '🧮', name: 'Wolfram|Alpha', desc: 'Exact answers for math (solve, integrals), science, nutrition (calories), distances, populations and more', when: WOLFRAM_WHEN,
    run: async t => { const q = clip(t.replace(/^(hey |yo |ok |omega,? )+/i, '').replace(/\b(please|pls|bro|for me|can you|could you|real quick)\b/gi, ' ').replace(/\s+/g, ' ').trim(), 200);
      const raw = await mcpDirect('https://agenttools.wolfram.com/mcp', 'WolframAlpha', { query: q });
      const body = raw.replace(/<\\?\/?result[^>]*>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\\([|_])/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
      if (!body || /did not understand|no results|wolfram\|alpha (did not|doesn't) understand/i.test(body)) throw new Error('Wolfram had no answer');
      const secs = body.split(/^# /m).map(x => x.trim()).filter(Boolean).map(x => { const i = x.indexOf('\n'); return [i < 0 ? x : x.slice(0, i).trim(), i < 0 ? '' : x.slice(i + 1).trim()]; }).filter(([, v]) => v);
      const main = secs.filter(([h]) => !/input|plot|image|map|visual|number line|timeline/i.test(h)).slice(0, 2);
      const card = '🧮 Wolfram|Alpha' + (main.length ? ':\n' + main.map(([h, v]) => `• ${h}: ${clip(v.split('\n').filter(Boolean).slice(0, 3).join('; '), 220)}`).join('\n') : '');
      const link = (raw.match(/url='([^']+)'/) || [])[1] ? raw.match(/url='([^']+)'/)[1].replace(/\\\//g, '/') : 'https://www.wolframalpha.com/input?i=' + encodeURIComponent(q);
      return { label: 'Wolfram|Alpha', text: 'WOLFRAM|ALPHA (exact computed answer, trust these numbers):\n' + clip(body, 2500), plain: main.length ? card : undefined, sources: [{ title: 'Wolfram|Alpha: ' + clip(q, 60), url: link }] }; } },
  { id: 'predict', icon: '🔮', name: 'Predictions', desc: 'What the crowd thinks will happen: live odds from prediction markets (Manifold) on news, tech, games, sports and more', when: /\b(prediction markets?|manifold|polymarket|(what are|what'?s|whats) the (odds|chances)\b(?! of (rain|snow|showers))|(odds|chances?) (that|of) (?!rain|snow)|how likely is (it )?(that )?|what do (people|bettors|markets) (think|predict)|will .{3,60} (happen|come out|be delayed|get delayed|win the|release)( in| before| by|\?|$))/i,
    run: async t => { const term = clip(cleanQuery(t).replace(/\b(prediction markets?|manifold|polymarket|what are the|odds|chances?|that|of|how likely is it|how likely is|what do|people|bettors|markets|think|predict|will|happen|the|is|it|a|an)\b/gi, ' ').replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim(), 60);
      if (!term) throw new Error('no topic');
      const raw = await mcpDirect('https://api.manifold.markets/v0/mcp', 'search-markets', { term, limit: 10 }, 15000);
      const list = (jsonIn(raw) || []).filter(m => m && m.question && !m.isResolved && !(m.closeTime && new Date(m.closeTime) < Date.now())).slice(0, 5); // only questions still open
      if (!list.length) throw new Error('no markets');
      const card = `🔮 Prediction markets (Manifold) for "${term}":\n` + list.map(m => `• ${m.question} — ${m.probability || (m.outcomeType === 'MULTIPLE_CHOICE' ? 'several answers' : '?')}${m.uniqueBettorCount ? ` (${m.uniqueBettorCount} traders)` : ''}`).join('\n');
      return { label: 'Predictions', text: 'PREDICTION MARKETS (Manifold, play-money crowd forecasts; a % is the crowd\'s chance it happens, not a fact):\n' + card, plain: card, sources: list.slice(0, 3).map(m => ({ title: 'Manifold: ' + clip(m.question, 60), url: m.url })) }; } },  { id: 'freegames', icon: '🎁', name: 'Free games', desc: 'Games you can get free right now (Epic, Steam, PlayStation, Xbox, Switch, phone) and how long each deal lasts', when: /\b(free (pc |epic |steam |ps ?[45] |playstation |xbox |switch |nintendo |mobile |android |iphone |ios )?games?( right now| this week| today| on (epic|steam|pc|ps ?[45]|playstation|xbox|switch))?|game giveaways?|epic (games )?(free|freebies?|giveaway)|free on (epic|steam)|giveaways? on (steam|epic|gog)|free (dlc|in-game loot))\b/i,
    run: async t => { const low = t.toLowerCase(), P = [[/\bepic\b/, 'epic-games-store'], [/\bsteam\b/, 'steam'], [/\bgog\b/, 'gog'], [/\bps ?5\b/, 'ps5'], [/\bps ?4\b/, 'ps4'], [/playstation/, 'ps4.ps5'], [/xbox/, 'xbox-one.xbox-series-xs'], [/switch|nintendo/, 'switch'], [/android/, 'android'], [/iphone|\bios\b/, 'ios'], [/\bpc\b/, 'pc']];
      const plat = (P.find(([re]) => re.test(low)) || [])[1], dlc = /\b(dlc|loot|in-game)\b/.test(low) ? 'loot' : 'game';
      const u = plat && plat.includes('.') ? `https://www.gamerpower.com/api/filter?platform=${plat}&type=${dlc}&sort-by=popularity` : `https://www.gamerpower.com/api/giveaways?type=${dlc}&sort-by=popularity${plat ? '&platform=' + plat : ''}`;
      const d = await fetchT(u, { ms: 12000 }), list = Array.isArray(d) ? d.slice(0, 8) : [];
      const where = plat ? { 'epic-games-store': 'Epic', 'ps4.ps5': 'PlayStation', 'xbox-one.xbox-series-xs': 'Xbox', ios: 'iPhone', pc: 'PC' }[plat] || plat.toUpperCase() : '';
      if (!list.length) { const card = `🎁 No free ${dlc === 'loot' ? 'DLC' : 'games'}${where ? ' on ' + where : ''} right now (GamerPower). Check again in a day or two, Epic usually adds new ones on Thursdays.`; return { label: 'Free games', text: 'FREE GAME GIVEAWAYS (GamerPower):\n' + card, plain: card, sources: [{ title: 'GamerPower', url: 'https://www.gamerpower.com/' }] }; }
      const rows = list.map(g => `• ${g.title.replace(/\s*(Key )?Giveaway$/i, '')} (${g.platforms})${g.worth && g.worth !== 'N/A' ? ', normally ' + g.worth : ''}${g.end_date && g.end_date !== 'N/A' ? ', free until ' + niceTime(g.end_date.replace(' ', 'T')) : ''}: ${g.open_giveaway_url}`);
      const card = `🎁 Free ${dlc === 'loot' ? 'DLC and loot' : 'games'} right now${where ? ' on ' + where : ''}:\n` + rows.join('\n');
      return { label: 'Free games', text: 'FREE GAME GIVEAWAYS (GamerPower, live; each line has the claim link):\n' + rows.join('\n'), plain: card, sources: [{ title: 'GamerPower giveaways', url: 'https://www.gamerpower.com/giveaways' }] }; } },
  { id: 'gamedeals', icon: '🕹️', name: 'PC game deals', desc: 'The cheapest price for a PC game right now across Steam, Epic, GOG, Humble and 25+ stores', when: /\b(cheapshark|(pc|steam) game deals?|steam (sale|deals?)|(cheapest|lowest|best) (price|deal) (for|on) .{2,40}\b(on (steam|pc)|for pc|pc version|steam key)|(how much|price|cost) (is|for|of) .{2,40}\b(on steam|for pc|on pc)\b|is .{2,40} on sale (on steam|for pc))\b/i,
    run: async t => { const title = cleanQuery(t).replace(/\b(cheapshark|pc|steam|game|games|deals?|sale|cheapest|lowest|best|price|prices|for|on|the|how much|is|of|cost|version|key|right now|today|a|an|what'?s|whats|find|me|get)\b/gi, ' ').replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim();
      const [games, stores] = await Promise.all([title ? fetchT(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(title)}&limit=5`) : fetchT('https://www.cheapshark.com/api/1.0/deals?storeID=1&upperPrice=15&sortBy=Deal%20Rating&pageSize=6'), fetchT('https://www.cheapshark.com/api/1.0/stores').catch(() => [])]);
      const sname = id => ((stores || []).find(s => s.storeID === String(id)) || {}).storeName || 'a store', link = id => 'https://www.cheapshark.com/redirect?dealID=' + id;
      let rows;
      if (title) { const g = (games || []).slice(0, 4); if (!g.length) throw new Error('no game found');
        const deals = await Promise.all(g.slice(0, 3).map(x => fetchT('https://www.cheapshark.com/api/1.0/games?id=' + x.gameID).catch(() => null)));
        rows = g.slice(0, 3).map((x, i) => { const dd = deals[i] && deals[i].deals && deals[i].deals[0], low = deals[i] && deals[i].cheapestPriceEver;
          return `• ${x.external}: $${dd ? dd.price : x.cheapest}${dd ? ' at ' + sname(dd.storeID) + (Number(dd.savings) >= 1 ? ` (${Math.round(dd.savings)}% off $${dd.retailPrice})` : '') : ''}${low ? `, lowest ever $${low.price}` : ''}: ${link(dd ? dd.dealID : x.cheapestDealID)}`; }); }
      else rows = (games || []).map(x => `• ${x.title}: $${x.salePrice} (was $${x.normalPrice}, ${Math.round(x.savings)}% off) on Steam: ${link(x.dealID)}`);
      if (!rows.length) throw new Error('no deals'); const card = `🕹️ PC game prices right now${title ? ` for "${title}"` : ' (best Steam deals)'}:\n` + rows.join('\n');
      return { label: 'PC game deals', text: 'PC GAME PRICES (CheapShark, live across 25+ stores, US dollars):\n' + rows.join('\n'), plain: card, sources: [{ title: 'CheapShark', url: 'https://www.cheapshark.com/' }] }; } },
  { id: 'lottery', icon: '🎰', name: 'Lottery numbers', desc: 'Latest Powerball and Mega Millions winning numbers and the next drawing day (official NY Lottery data)', when: /\b(power ?ball|mega ?millions?|lottery (numbers|results|drawing)|lotto (numbers|results)|winning (lottery |lotto )?numbers|did (my|i) (ticket|numbers) win)\b/i,
    run: async t => { const games = /mega/i.test(t) && !/power ?ball/i.test(t) ? ['mega'] : /power ?ball/i.test(t) && !/mega/i.test(t) ? ['power'] : ['power', 'mega'];
      const n = Math.min(5, +((t.match(/\b(?:last|past) (\d)\b/i) || [])[1] || (/\b(last|past|recent) (few|draws|drawings|results)\b/i.test(t) ? 3 : 1)));
      const G = { power: { name: 'Powerball', url: 'https://data.ny.gov/resource/d6yy-54nr.json', days: [1, 3, 6], ball: r => { const w = r.winning_numbers.trim().split(/\s+/); return `${w.slice(0, 5).join(' ')} · Powerball ${w[5]}${r.multiplier ? ` (Power Play ${r.multiplier}x)` : ''}`; } },
        mega: { name: 'Mega Millions', url: 'https://data.ny.gov/resource/5xaw-6ayf.json', days: [2, 5], ball: r => `${r.winning_numbers.trim()} · Mega Ball ${r.mega_ball}` } };
      const day = s => new Date(s.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const next = days => { const d = new Date(); for (let i = 0; i < 8; i++) { const x = new Date(d.getTime() + i * 864e5); if (days.includes(x.getDay()) && (i > 0 || d.getHours() < 20)) return i === 0 ? 'tonight' : x.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }); } return ''; };
      const lists = await Promise.all(games.map(g => fetchT(`${G[g].url}?$order=draw_date%20DESC&$limit=${n}`)));
      const lines = games.map((g, i) => { const L = Array.isArray(lists[i]) ? lists[i] : []; if (!L.length) return `${G[g].name}: no results right now.`; return `🎰 ${G[g].name}\n` + L.map(r => `- ${day(r.draw_date)}: ${G[g].ball(r)}`).join('\n') + `\n- Next drawing: ${next(G[g].days)} (about 11 PM Eastern)`; });
      const card = lines.join('\n\n') + '\n\nCheck your ticket on the official lottery site or app before you celebrate.';
      return { label: 'Lottery', text: 'LOTTERY RESULTS (official New York Lottery open data; numbers are the national Powerball / Mega Millions draws; jackpot amounts are NOT in this data):\n' + card, plain: card, sources: games.map(g => ({ title: G[g].name, url: g === 'power' ? 'https://www.powerball.com/' : 'https://www.megamillions.com/' })) }; } },
  { id: 'surf', icon: '🌊', name: 'Surf and waves', desc: 'Wave height, swell and the next 3 days at any beach ("surf report Huntington Beach")', when: /\b(surf(ing)? (report|forecast|conditions|check|today|tomorrow|this weekend|at|in|near)|how (are|is|big are) the (waves|surf)|wave (height|size)s?|(big |good )?waves (at|in|today|tomorrow|this weekend)|swell (at|in|today|tomorrow|forecast)|(good|go) (day )?(to|for) surf(ing)?|can i surf)\b/i,
    run: async t => { const place = rawPlace(t) ? placeFrom(t) : (t.replace(/\b(surf(ing)?|report|forecast|conditions|check|how|are|is|big|the|waves?|swell|today|tomorrow|tonight|this|weekend|right|now|at|in|near|for|what|whats|what's|good|day|to|go|can|i|wave|height|size)\b/gi, ' ').replace(/[^\w .'-]/g, ' ').replace(/\s+/g, ' ').trim() || placeFrom(t)), p = await geocode(place); const lat = p.latitude, lon = p.longitude, pts = [[lat, lon]];
      for (const r of [0.15, 0.3, 0.45]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; pts.push([+(lat + r * Math.sin(a)).toFixed(3), +(lon + r * Math.cos(a) / Math.cos(lat * Math.PI / 180)).toFixed(3)]); } // one call: the spot and 24 points around it, use the closest one at sea
      const d = await fetchT(`https://marine-api.open-meteo.com/v1/marine?latitude=${pts.map(x => x[0]).join(',')}&longitude=${pts.map(x => x[1]).join(',')}&current=wave_height,wave_period,wave_direction,swell_wave_height,swell_wave_period&daily=wave_height_max,wave_period_max&timezone=auto&length_unit=imperial&forecast_days=3`);
      const sea = (Array.isArray(d) ? d : [d]).find(x => x && x.current && x.current.wave_height != null);
      if (!sea) throw new Error('no ocean near ' + place);
      const c = sea.current, ft = v => v == null ? '?' : v < 1 ? '<1' : Math.round(v * 10) / 10, dir = deg => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((deg % 360) + 360) % 360 / 45) % 8];
      const feel = h => h < 1.5 ? 'flat, not much to ride' : h < 3 ? 'small, fine for beginners' : h < 5 ? 'fun size' : h < 8 ? 'solid, for good surfers' : 'big and powerful, experts only';
      const days = sea.daily.time.map((x, i) => `${i ? new Date(x + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'} up to ${ft(sea.daily.wave_height_max[i])} ft`).join(' · ');
      const name = p.name + (p.admin1 ? ', ' + p.admin1 : '');
      const card = `🌊 ${name} right now: waves about ${ft(c.wave_height)} ft every ${Math.round(c.wave_period || 0)} s from the ${dir(c.wave_direction || 0)} (${feel(c.wave_height)}). Swell ${ft(c.swell_wave_height)} ft at ${Math.round(c.swell_wave_period || 0)} s.\nNext days: ${days}.\nThis is an open-ocean model, so a sheltered beach can be smaller. Check a surf cam before you paddle out.`;
      return { label: 'Surf', text: 'SURF AND WAVES (Open-Meteo marine model, open water near the spot; wave heights in feet):\n' + card, plain: card, sources: [{ title: 'Open-Meteo Marine', url: 'https://open-meteo.com/en/docs/marine-weather-api' }] }; } },
  { id: 'tides', icon: '🌊', name: 'Tides', desc: 'High and low tide times and heights for any US beach or harbor, today and the next 2 days ("when is high tide in Santa Monica"), from NOAA', when: /\b((high|low) tides?|tides? (times?|charts?|tables?|schedule|report|today|tomorrow|tonight|this|at|in|for|near|right now)|(the )?tides? (is|are) (high|low|in|out|coming)|when('?s| is| does) (the )?tide|tide (going|coming) (in|out)|king tides?|tide pool(s|ing)?)\b/i,
    run: async t => {
      const place = rawPlace(t) ? placeFrom(t) : (t.replace(/\b(when|whens|when's|is|are|does|the|high|low|tides?|times?|charts?|tables?|schedule|report|today|tomorrow|tonight|this|weekend|right|now|at|in|for|near|what|whats|what's|time|going|coming|out|king|pools?|pooling|tide|of|a|on)\b/gi, ' ').replace(/[^\w .'-]/g, ' ').replace(/\s+/g, ' ').trim() || placeFrom(t)), p = await geocode(place);
      const name = p.name + (p.admin1 ? ', ' + p.admin1 : '');
      // NOAA's list of ~3,500 tide stations: downloaded once (about 120 KB zipped), kept 30 days as a tiny [id, name, lat, lon] list
      let S = store.get('tideStations', null);
      if (!S || !S.list || Date.now() - S.t > 30 * 864e5) { const d = await fetchT('https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions', { ms: 15000 }); S = { t: Date.now(), list: ((d && d.stations) || []).map(x => [x.id, x.name + (x.state ? ', ' + x.state : ''), +(+x.lat).toFixed(3), +(+x.lng).toFixed(3)]) }; if (S.list.length) store.set('tideStations', S); }
      const km = (a, b, c, d2) => { const r = Math.PI / 180, x = (d2 - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
      let best = null, bd = 1e9; for (const s2 of S.list) { const k = km(p.latitude, p.longitude, s2[2], s2[3]); if (k < bd) { bd = k; best = s2; } }
      if (!best || bd > 80) { const card = `🌊 I couldn't find a tide station near ${name}. Tide times here come from NOAA, which covers US coasts (and a few US islands).`; return { label: 'Tides', text: 'TIDES: ' + card, plain: card, sources: [] }; }
      // "today", "tomorrow" and "next" in the beach's own time zone (an East Coast beach asked from LA is 3 hours ahead)
      let nowL = ''; try { nowL = new Date().toLocaleString('sv-SE', { timeZone: p.timezone || undefined }).replace(' ', 'T').slice(0, 16); } catch (e) { } if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(nowL)) { const n = new Date(); nowL = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }
      const addDay = (dd, k) => new Date(Date.parse(dd + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10);
      const today = nowL.slice(0, 10), tom = addDay(today, 1), start = /\btomorrow\b/i.test(t) ? tom : today;
      const d = await fetchT(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&station=${best[0]}&begin_date=${start.replace(/-/g, '')}&range=72&datum=MLLW&time_zone=lst_ldt&units=english&interval=hilo&format=json&application=omega`);
      const P = (d && d.predictions) || []; if (!P.length) throw new Error((d && d.error && d.error.message) || 'no tide data');
      const byDay = {}; for (const x of P) { const [dd, hm] = x.t.split(' '); (byDay[dd] = byDay[dd] || []).push(`${x.type === 'H' ? 'High' : 'Low'} ${new Date('2000-01-01T' + hm + ':00').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} (${(+x.v).toFixed(1)} ft)`); }
      const lbl = dd => dd === today ? 'Today' : dd === tom ? 'Tomorrow' : new Date(dd + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
      const next = P.find(x => x.t.replace(' ', 'T') > nowL);
      const card = `🌊 Tides at ${best[1]}${bd > 3 ? ` (closest station, ${Math.round(bd * 0.621)} mi from ${p.name})` : ''}:\n` + Object.keys(byDay).slice(0, 3).map(dd => `${lbl(dd)}: ${byDay[dd].join(' · ')}`).join('\n') + (next && byDay[today] ? `\nNext: ${next.type === 'H' ? 'high' : 'low'} tide at ${new Date('2000-01-01T' + next.t.slice(11) + ':00').toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.` : '') + '\nHeights are above the average low-water line. Times are local.';
      return { label: 'Tides', text: 'TIDE TIMES (official NOAA predictions, local time, heights in feet; Kevin asked about ' + name + '):\n' + card, plain: card, sources: [{ title: 'NOAA Tides & Currents: ' + best[1], url: 'https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=' + best[0] }] }; } },
  { id: 'alerts', icon: '⚠️', name: 'Weather alerts', desc: 'Official warnings, watches and advisories (storms, floods, wind, heat, fire) for any US city, from the National Weather Service', when: /\b(weather (alerts?|warnings?|advisor(y|ies)|watch(es)?)|(storm|flood|flash flood|fire|wind|heat|excessive heat|freeze|frost|winter storm|winter weather|tornado|hurricane|tropical storm|tsunami|red flag|high surf|blizzard|dense fog|severe thunderstorm|severe weather|rip current|air quality) (warnings?|watch(es)?|advisor(y|ies)|alerts?)|any (weather )?(warnings?|alerts?|advisor(y|ies))( for| in| near| today| right now|\?|$)|is there an? (storm|flood|tornado|hurricane|tsunami|fire) (warning|watch|coming)|national weather service|\bnws\b)/i,
    run: async t => { const place = placeFrom(t), p = await geocode(place), name = p.name + (p.admin1 ? ', ' + p.admin1 : '');
      if (p.country_code && p.country_code !== 'US') { const card = `⚠️ Official weather alerts only cover the US (National Weather Service). ${name} is outside the US, so check the local weather service there.`; return { label: 'Weather alerts', text: 'WEATHER ALERTS: ' + card, plain: card, sources: [] }; }
      const d = await fetchT(`https://api.weather.gov/alerts/active?point=${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`, { headers: { Accept: 'application/geo+json' } });
      const seen = new Set(), list = ((d && d.features) || []).map(f => f.properties || {}).filter(x => x.event && x.status !== 'Test' && !seen.has(x.event) && seen.add(x.event));
      const rank = { Extreme: 0, Severe: 1, Moderate: 2, Minor: 3 }; list.sort((a, b) => (rank[a.severity] ?? 4) - (rank[b.severity] ?? 4));
      const until = x => { const e = new Date(x.ends || x.expires); return isNaN(e) ? '' : ' until ' + e.toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }).replace(':00', ''); };
      const what = x => { const m = String(x.description || '').replace(/\s+/g, ' ').match(/\*\s*WHAT\.\.\.(.*?)(?=\*\s*[A-Z ]+\.\.\.|$)/); return clip((m ? m[1] : String(x.description || '').replace(/\s+/g, ' ')).trim(), 200); };
      const card = list.length ? `⚠️ ${list.length} weather alert${list.length > 1 ? 's' : ''} for ${name} right now:\n` + list.slice(0, 6).map(x => `• ${x.event}${until(x)}: ${what(x)}`).join('\n') + '\nFrom the National Weather Service.' : `✅ No weather alerts for ${name} right now (National Weather Service).`;
      return { label: 'Weather alerts', text: 'ACTIVE WEATHER ALERTS (official, US National Weather Service, live):\n' + card + (list[0] && list[0].instruction ? '\nWhat to do (first alert): ' + clip(String(list[0].instruction).replace(/\s+/g, ' '), 300) : ''), plain: card, sources: [{ title: 'National Weather Service', url: 'https://www.weather.gov/' }] }; } },
  { id: 'food', icon: '🥫', name: 'Food labels', desc: 'Nutrition label for store-bought food and drinks: calories, sugar, protein, salt, Nutri-Score grade and allergens ("how much sugar in a Monster")', when: /\b(nutri-?score|nutrition (facts|label|info)|food label|allergens?|ingredients (in|of)|(is|are) (?!(it|that|this|they|we|you|i|my|it'?s|to|eating|drinking|running|sleeping|working|walking)\b).{2,40} (healthy|unhealthy|bad for (you|me))|how (healthy|unhealthy) (is|are) (?!(it|that|this|my|to)\b)|how (much|many) (sugar|protein|fat|salt|sodium|carbs?|caffeine|grams of sugar)\b.{0,10}\b(in|does)|(sugar|protein|sodium|carbs?) (in|content of) (a |an |one )?\w)/i,
    run: async t => { const q = cleanQuery(t).replace(/\b(nutri-?score|nutrition|facts|label|info|food|allergens?|ingredients?|healthy|unhealthy|bad for (you|me)|how|much|many|sugar|protein|fat|salt|sodium|carbs?|caffeine|grams?|of|in|is|are|a|an|one|the|does|have|has|content|what|whats|what'?s|calories|can|bottle|bag|for|about|on|me|tell|give|show|get|check|look|up|label|you|it|they)\b/gi, ' ').replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim();
      if (q.length < 2) throw new Error('say the product name');
      const d = await fetchT(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=20&langs=en&fields=product_name,brands,nutriments,nutriscore_grade,quantity,serving_size,code,allergens_tags`);
      const n1 = x => x != null && x !== '' && isFinite(x), hits = (d.hits || []).filter(h => h.product_name && h.nutriments && n1(h.nutriments['energy-kcal_100g'])).slice(0, 3);
      if (!hits.length) throw new Error('no product found');
      const r1 = x => Math.round(x * 10) / 10, ml = h => /\b(ml|cl|l|fl\.? ?oz)\b/i.test((h.quantity || '') + ' ' + (h.serving_size || ''));
      const rows = hits.map(h => { const n = h.nutriments, per = ml(h) ? '100 ml' : '100 g', brand = String((Array.isArray(h.brands) ? h.brands[0] : h.brands) || '').replace(/^[a-z]{2}:/, ''), al = (h.allergens_tags || []).map(a => a.replace(/^\w+:/, '')).filter(Boolean);
        const serv = n1(n['energy-kcal_serving']) ? ` · per serving${h.serving_size ? ' (' + h.serving_size + ')' : ''}: ${Math.round(n['energy-kcal_serving'])} cal${n1(n.sugars_serving) ? ', ' + r1(n.sugars_serving) + ' g sugar' : ''}` : '';
        return `• ${h.product_name}${brand ? ' (' + brand + ')' : ''}${h.quantity ? ', ' + h.quantity : ''}: per ${per} ${Math.round(n['energy-kcal_100g'])} cal${n1(n.sugars_100g) ? `, ${r1(n.sugars_100g)} g sugar` : ''}${n1(n.proteins_100g) ? `, ${r1(n.proteins_100g)} g protein` : ''}${n1(n.fat_100g) ? `, ${r1(n.fat_100g)} g fat` : ''}${n1(n.salt_100g) ? `, ${r1(n.salt_100g)} g salt` : ''}${n1(n.caffeine_100g) ? `, ${Math.round(n.caffeine_100g * 1000)} mg caffeine` : ''}${serv}${/^[a-e]$/.test(h.nutriscore_grade || '') ? ` · Nutri-Score ${h.nutriscore_grade.toUpperCase()}` : ''}${al.length ? ' · allergens: ' + al.slice(0, 5).join(', ') : ''}` + (h.code ? ` · openfoodfacts.org/product/${h.code}` : ''); });
      const card = `🥫 Food labels for "${q}" (Open Food Facts):\n` + rows.join('\n');
      return { label: 'Food labels', text: 'FOOD LABELS (Open Food Facts, a free shared database; values per 100 g or 100 ml unless it says per serving; Nutri-Score A = healthiest, E = least healthy; data is added by volunteers, so mention it can be off):\n' + rows.join('\n'), plain: card, sources: [{ title: 'Open Food Facts', url: 'https://world.openfoodfacts.org/' }] }; } },
  // 3.26.0: Fortnite item shop, news and skins (fortnite-api.com, free, no key). The shop changes once a day (00:00 UTC), so it is kept until then.
  { id: 'fortnite', icon: '🪂', name: 'Fortnite', desc: 'Today\'s Fortnite item shop (skins, bundles, emotes with V-Bucks prices and how long they stay), "is <skin> in the shop", and the latest Fortnite news', when: /^(?![\s\S]*\b(down|outages?|not working|not loading|servers?|status)\b)[\s\S]*\b(fortnite|item shop|v-?bucks?)\b/i, // "is fortnite down" goes to Is it down?
    run: async t => {
      const src = [{ title: 'Fortnite-API.com', url: 'https://fortnite-api.com/' }], low = t.toLowerCase();
      if (/\b(news|update|event|what'?s new|patch|season|live event|end event)\b/.test(low) && !/\b(shop|skin|outfit|bundle|emote|cost|price|v-?bucks?)\b/.test(low)) {
        const n = await fetchT('https://fortnite-api.com/v2/news/br'), m = ((n && n.data && n.data.motds) || []).filter(x => x.title).slice(0, 5);
        if (!m.length) throw new Error('no fortnite news');
        const card = '🪂 Fortnite news right now:\n' + m.map(x => `• ${x.title}: ${clip(String(x.body || '').replace(/\s+/g, ' '), 160)}`).join('\n');
        return { label: 'Fortnite', text: 'FORTNITE NEWS (in-game news screen, live from fortnite-api.com):\n' + card, plain: card, sources: src };
      }
      let shop = fnShop.d && fnShop.until > Date.now() ? fnShop.d : null;
      if (!shop) { const r = await fetchT('https://fortnite-api.com/v2/shop?language=en', { ms: 15000 }); shop = r && r.data; if (!shop || !Array.isArray(shop.entries)) throw new Error('no shop'); const d = new Date(); fnShop = { d: shop, until: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) + 60000 }; }
      const name = e => e.bundle ? e.bundle.name : e.brItems && e.brItems.length ? e.brItems[0].name : e.tracks && e.tracks.length ? `${e.tracks[0].title} (Jam Track, ${e.tracks[0].artist})` : e.cars && e.cars.length ? e.cars[0].name : e.instruments && e.instruments.length ? e.instruments[0].name : e.legoKits && e.legoKits.length ? e.legoKits[0].name : '';
      const kind = e => e.bundle ? 'Bundle' : e.brItems && e.brItems[0] && e.brItems[0].type ? e.brItems[0].type.displayValue : e.tracks ? 'Jam Track' : e.cars ? 'Car' : 'Item';
      const leaves = e => { const o = new Date(e.outDate), days = Math.round((o - Date.now()) / 864e5); return isNaN(o) ? '' : days < 1 ? 'leaves tonight' : days > 25 ? 'stays all month' : `${days} day${days > 1 ? 's' : ''} left`; };
      const line = e => `• ${name(e)} (${kind(e)}): ${e.finalPrice.toLocaleString()} V-Bucks${e.regularPrice > e.finalPrice ? ` (was ${e.regularPrice.toLocaleString()})` : ''}, ${leaves(e)}`;
      const E = shop.entries.filter(e => name(e) && e.finalPrice > 0);
      const want = cleanQuery(t).replace(/\b(fortnite|item|shop|today'?s?|todays|right now|now|currently|in|the|is|are|was|it|there|any|a|an|how much|much|does|do|cost|costs|price|prices|of|for|v-?bucks?|skins?|outfits?|bundles?|emotes?|back|available|what'?s|whats|what|show|me|tell|check|if|on|sale|still|get|buy|can|i)\b/gi, ' ').replace(/[?!.,"']/g, ' ').replace(/\s+/g, ' ').trim();
      if (want.length >= 3) { // "is Peely in the shop" / "how much is the Hatsune Miku bundle"
        const w = want.toLowerCase(), exact = e => name(e).toLowerCase() === w || (e.brItems || []).some(b => b.name.toLowerCase() === w) ? 0 : 1;
        const hit = E.filter(e => name(e).toLowerCase().includes(w) || (e.brItems || []).some(b => b.name.toLowerCase().includes(w))).sort((a, b) => exact(a) - exact(b)).slice(0, 5);
        if (hit.length) { const card = `🪂 Yes, it's in today's Fortnite shop:\n` + hit.map(line).join('\n'); return { label: 'Fortnite', text: `FORTNITE ITEM SHOP (today, live; Kevin asked about "${want}", it IS in the shop):\n` + card, plain: card, sources: src }; }
        const c = await fetchT(`https://fortnite-api.com/v2/cosmetics/br/search?name=${encodeURIComponent(want)}`).catch(() => null) || await fetchT(`https://fortnite-api.com/v2/cosmetics/br/search?name=${encodeURIComponent(want)}&matchMethod=starts`).catch(() => null), x = c && c.data; // the exact name first ("Peely", not "Peely Whip")
        const card = x ? `🪂 ${x.name} is not in today's Fortnite shop. It's ${/^[aeiou]/i.test(x.rarity.displayValue) ? 'an' : 'a'} ${x.rarity.displayValue} ${x.type.displayValue}${x.set && x.set.value ? ' (' + x.set.value + ' set)' : ''}${x.introduction ? ', ' + x.introduction.text.replace(/\.$/, '').toLowerCase() : ''}. The shop changes every day at 4 PM Pacific.` : `🪂 Nothing called "${want}" is in today's Fortnite shop (${E.length} items). The shop changes every day at 4 PM Pacific.`;
        return { label: 'Fortnite', text: `FORTNITE ITEM SHOP (today, live; Kevin asked about "${want}", it is NOT in today's shop):\n` + card, plain: card, sources: src };
      }
      const pick = [...E.filter(e => e.bundle), ...E.filter(e => !e.bundle && e.brItems && e.brItems[0] && /outfit/i.test(e.brItems[0].type.value))].sort((a, b) => new Date(b.inDate) - new Date(a.inDate) || b.finalPrice - a.finalPrice);
      const seenN = new Set(), top = pick.filter(e => !seenN.has(name(e)) && seenN.add(name(e))).slice(0, 10);
      const secs = [...new Set(E.map(e => e.layout && e.layout.name && e.layout.name.trim()).filter(Boolean))].slice(0, 8);
      const card = `🪂 Fortnite item shop today (${E.length} items${secs.length ? '; sections: ' + secs.join(', ') : ''}):\n` + top.map(line).join('\n') + '\nThe shop changes every day at 4 PM Pacific.';
      return { label: 'Fortnite', text: 'FORTNITE ITEM SHOP (today, live from fortnite-api.com; newest bundles and outfits first, prices in V-Bucks):\n' + card, plain: card, sources: src };
    } },
  // 3.27.0: On this day in history (Wikipedia's own "On this day" feed, free, no key): events, famous birthdays, deaths, for today or any date
  { id: 'onthisday', icon: '📜', name: 'On this day', desc: 'What happened on this day in history, famous birthdays and who died, for today or any date ("who was born on July 4", "what happened on this day")', when: ONTHISDAY_WHEN,
    run: async t => {
      const d = otdDate(t), mm = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0'), low = t.toLowerCase();
      const kind = /\b(born|birthdays?|birth)\b/.test(low) ? 'births' : /\b(died|deaths?|passed away)\b/.test(low) ? 'deaths' : 'selected';
      const o = await fetchT(`https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/${kind}/${mm}/${dd}`, { ms: 12000 });
      let L = (o && o[kind]) || []; if (!L.length) throw new Error('no on-this-day items');
      const day = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      if (kind !== 'selected') { const pick = L.filter(x => x.year && x.year <= new Date().getFullYear() - 18), us = pick.filter(x => /\bAmerican\b/.test(x.text)); L = [...us.slice(0, 5), ...pick.filter(x => !us.slice(0, 5).includes(x))].slice(0, 8).sort((a, b) => b.year - a.year); }
      else L = L.slice().sort((a, b) => b.year - a.year).slice(0, 7);
      const link = x => { const p = (x.pages || [])[0]; return p && p.content_urls && p.content_urls.mobile ? p.content_urls.mobile.page : ''; };
      const title = kind === 'births' ? `🎂 Born on ${day}` : kind === 'deaths' ? `🕯️ Died on ${day}` : `📜 On this day, ${day}`;
      const card = title + ':\n' + L.map(x => `- ${x.year}: ${clip(x.text, 170)}`).join('\n');
      return { label: 'On this day', text: `ON THIS DAY (${kind === 'selected' ? 'notable events' : kind}, ${day}, from Wikipedia's "On this day" feed; newest first):\n` + card, plain: card, sources: L.slice(0, 3).map(x => ({ title: clip((x.pages || [])[0] ? x.pages[0].normalizedtitle || x.pages[0].title || 'Wikipedia' : 'Wikipedia', 40), url: link(x) || 'https://en.wikipedia.org/wiki/' + d.toLocaleDateString('en-US', { month: 'long' }) + '_' + d.getDate() })) };
    } },
];
// connectors: free ones connect with one tap; some need your own key (it stays on this phone)
// sports questions the scoreboard can't answer: injuries, odds, matchups, league news
const SPORTS_LEAGUE = /\b(nfl|nba|wnba|nhl|mlb|mls|ncaa[fmb]?|college (football|basketball)|epl|premier league|la liga|bundesliga|serie a|ligue ?1|champions league|ucl|ufc|lakers|clippers|dodgers|angels|rams|chargers|kings|ducks|galaxy|lafc|sparks|warriors|celtics|knicks|heat|bulls|nuggets|suns|mavs|mavericks|cowboys|chiefs|eagles|49ers|niners|raiders|packers|bills|ravens|lions|yankees|mets|giants|padres|cubs|red sox|astros|braves|football|basketball|baseball|hockey|soccer)\b/i;
const CRYPTO_EXTRA = /\b(trending (coins?|crypto(currenc(y|ies))?|tokens?|memecoins?)|(crypto|coin|token|memecoin)s? (are |is )?(trending|news|headlines|market|gainers|losers|movers|pumping|mooning|going up|dumping)|(top|biggest) (crypto |coin |token )?(gainers|losers|movers)|what('?s| is) (pumping|mooning)|(bitcoin|btc|eth) dominance|total crypto market( cap)?|crypto market (cap|today|right now|overview)|(how('?s| is) (the )?)crypto (doing|market)|compare (bitcoin|btc|ethereum|eth|solana|sol|doge(coin)?|xrp|cardano|ada|bnb|litecoin|ltc)\b|(bitcoin|btc|ethereum|eth|solana|doge(coin)?|xrp|cardano|bnb|litecoin) (news|headlines)\b|(bitcoin|btc|ethereum|eth|solana|sol|doge(coin)?|xrp|cardano|ada|bnb|litecoin|ltc) (vs\.?|versus|or) (bitcoin|btc|ethereum|eth|solana|sol|doge(coin)?|xrp|cardano|ada|bnb|litecoin|ltc)\b)/i;
const SPORTS_EXTRA = /^(?=[\s\S]*\b(injur(y|ies|ed)|hurt|out (tonight|for)|questionable|odds|point spread|spread|over\/under|moneyline|betting lines?|vegas line|favou?red|favou?rite to win|underdogs?|matchup|head to head|sports news|trade rumou?rs?|latest (nfl|nba|mlb|nhl) news|(nfl|nba|mlb|nhl|soccer) news)\b)(?=[\s\S]*\b(nfl|nba|wnba|nhl|mlb|mls|ncaa[fmb]?|college (football|basketball)|epl|premier league|la liga|bundesliga|serie a|ligue ?1|champions league|ucl|ufc|lakers|clippers|dodgers|angels|rams|chargers|kings|ducks|galaxy|lafc|sparks|warriors|celtics|knicks|heat|bulls|nuggets|suns|mavs|mavericks|cowboys|chiefs|eagles|49ers|niners|raiders|packers|bills|ravens|lions|yankees|mets|giants|padres|cubs|red sox|astros|braves|football|basketball|baseball|hockey|soccer|game|games)\b)/i;
// 3.25.0: GTA 6 Guide (Tipline, unofficial, sourced) and OutfitMaker (what to wear for the weather). Both free, no key.
const GTA6_WHEN = /\b(gta ?(6|vi|six)|grand theft auto (6|vi|six)|gta ?vi?\b.*\b(cheat|safe|mission|car|map|lucia|jason)|vice city\b.*\b(cheat|safe code|mission|map|2026)|leonida|lucia caminos|jason duval)\b/i;
const WEAR_WHEN = /\b(what (should|do|can|could|shall) i wear|what to wear|wear (today|tomorrow|tonight|to (school|work|a party|the party|a date|my date|prom|church|a wedding|the club))|(an |a |my )?outfit (for|idea|ideas|today|tomorrow|tonight)|outfit ideas?|how should i dress|dress for (today|tomorrow|the weather|school|work|a date))\b/i;
// 3.27.0: Is it down? (WhatsDownNow: live status of 280 apps, games and sites from their official status pages + a live check + user reports; free, no key)
const DOWN_NOT = /^(the )?(market|stock|stocks|stock market|bitcoin|btc|eth|crypto|dow|nasdaq|s&p|price|prices|rates?|temperature|temp|weather|you|u|he|she|it|they|we|this|that|my (mood|grade|score|weight)|it all|everything|everyone|anyone|traffic|the traffic|wifi|my wifi|internet|my internet|my phone|my car)$/i;
const DOWN_WHEN = /^(?![\s\S]*\bdown (to|for|bad|with|there|here|the street|the road|stairs)\b)[\s\S]*\b((is|are|was|r) (the )?[a-z0-9][\w.&'+ -]{1,28}? (servers? |app |site |website )?(down|offline|not working|not loading|having (issues|problems|an outage|trouble)|broken|out)( right now| rn| today| for anyone| for everyone| again)?[?!. ]*$|[a-z0-9][\w.&'+-]{1,20}( servers?)? (outage|outages|status page|server status)\b|is it (just me|only me) or (is )?[a-z0-9][\w.&'+ -]{1,28}? (down|not working|broken)|why is [a-z0-9][\w.&'+ -]{1,28}? (down|not working|not loading))/i;
function downName(t) {
  const low = t.toLowerCase().replace(/[?!.]+$/, '').trim();
  const m = low.match(/\b(?:is|are|was|r) (?:it (?:just|only) me or (?:is )?)?(?:the )?([a-z0-9][\w.&'+ -]{1,28}?) (?:servers? |app |site |website )?(?:down|offline|not working|not loading|having|broken|out)\b/) || low.match(/\bwhy is (?:the )?([a-z0-9][\w.&'+ -]{1,28}?) (?:down|not working|not loading)\b/) || low.match(/\b([a-z0-9][\w.&'+-]{1,20})(?: servers?)? (?:outage|outages|status page|server status)\b/);
  const n = m && m[1].replace(/\b(servers?|app|website|site)\b/g, '').trim();
  return n && !DOWN_NOT.test(n) ? n : '';
}
// 3.31.0: Used cars (Everylot, free, no key): "how much is a used honda civic", "used tacomas near me under 25k", "car price drops near LA"
const CAR_MAKES = 'acura|alfa romeo|audi|bmw|buick|cadillac|chevy|chevrolet|chrysler|dodge|fiat|ford|genesis|gmc|honda|hyundai|infiniti|jaguar|jeep|kia|land rover|lexus|lincoln|lucid|mazda|mercedes-benz|mercedes|benz|mini|mitsubishi|nissan|polestar|porsche|ram|rivian|subaru|tesla|toyota|volkswagen|vw|volvo';
const CAR_MODEL_MAKE = { civic: 'Honda', accord: 'Honda', 'cr-v': 'Honda', crv: 'Honda', 'hr-v': 'Honda', pilot: 'Honda', odyssey: 'Honda', camry: 'Toyota', corolla: 'Toyota', rav4: 'Toyota', tacoma: 'Toyota', tundra: 'Toyota', prius: 'Toyota', highlander: 'Toyota', '4runner': 'Toyota', sienna: 'Toyota', supra: 'Toyota', mustang: 'Ford', 'f-150': 'Ford', f150: 'Ford', explorer: 'Ford', bronco: 'Ford', 'maverick': 'Ford', silverado: 'Chevrolet', camaro: 'Chevrolet', corvette: 'Chevrolet', tahoe: 'Chevrolet', equinox: 'Chevrolet', malibu: 'Chevrolet', altima: 'Nissan', sentra: 'Nissan', rogue: 'Nissan', wrangler: 'Jeep', 'grand cherokee': 'Jeep', 'model 3': 'Tesla', 'model y': 'Tesla', 'model s': 'Tesla', 'model x': 'Tesla', cybertruck: 'Tesla', elantra: 'Hyundai', sonata: 'Hyundai', tucson: 'Hyundai', 'santa fe': 'Hyundai', 'ioniq 5': 'Hyundai', forte: 'Kia', sportage: 'Kia', sorento: 'Kia', telluride: 'Kia', soul: 'Kia', outback: 'Subaru', forester: 'Subaru', crosstrek: 'Subaru', impreza: 'Subaru', wrx: 'Subaru', jetta: 'Volkswagen', golf: 'Volkswagen', tiguan: 'Volkswagen', 'cx-5': 'Mazda', 'cx-50': 'Mazda', mazda3: 'Mazda', miata: 'Mazda', 'mx-5': 'Mazda', charger: 'Dodge', challenger: 'Dodge', durango: 'Dodge', 'is 350': 'Lexus', rx: 'Lexus', 'rx 350': 'Lexus', 'es 350': 'Lexus', 'model-3': 'Tesla' };
const MAKE_NAME = { chevy: 'Chevrolet', vw: 'Volkswagen', mercedes: 'Mercedes-Benz', benz: 'Mercedes-Benz', bmw: 'BMW', gmc: 'GMC', ram: 'Ram', mini: 'MINI' };
const CAR_NOT_MODEL = /^(for|near|under|below|in|at|on|around|cars?|trucks?|suvs?|prices?|deals?|worth|cost|go|goes|with|that|is|are|used|sale|lots?|dealers?|or|and|from|than|less|over|right|now|today|me|my|the|a|an|to|price)$/i;
const titleCar = s => s.split(/\s+/).map(w => /^(cr|hr|cx|mx|f|rav|wrx|rx|es|is|gt)[-\d]*/i.test(w) && /\d|-/.test(w) || /^(wrx|rx|es|is|gt|suv)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ');
function carOf(t) { // { make, model } from "a used honda civic", "2019 tacoma", "tesla model 3"
  const low = ' ' + String(t).toLowerCase().replace(/[’']s\b/g, 's').replace(/[^a-z0-9 -]+/g, ' ') + ' ';
  for (const k of Object.keys(CAR_MODEL_MAKE).sort((a, b) => b.length - a.length)) if (new RegExp(`[ ]${k.replace(/-/g, '-?')}s?[ ]`).test(low)) return { make: CAR_MODEL_MAKE[k], model: titleCar(k.replace(/^crv$/, 'cr-v').replace(/^f150$/, 'f-150').replace(/^model-3$/, 'model 3')) };
  const m = low.match(new RegExp(`[ ](${CAR_MAKES})s?(?:[ ]([a-z0-9-]+))?(?:[ ]([0-9]{3,4}|series|class|[a-z]))?(?=[ ])`));
  if (!m) return null;
  const make = MAKE_NAME[m[1]] || titleCar(m[1]), mdl = m[2] && !CAR_NOT_MODEL.test(m[2]) && !/^(19|20)\d\d$/.test(m[2]) ? m[2].replace(/s$/, '') : '';
  return { make, model: mdl ? titleCar(mdl + (m[3] && /^(\d+|series|class)$/.test(m[3]) ? ' ' + m[3] : '')) : '' };
}
const CAR_BODY = /\b(used|pre-?owned|second-?hand) (cars?|trucks?|pickups?|suvs?|vans?|minivans?|evs?|electric cars?|sedans?|coupes?|convertibles?|hybrids?)\b|\b(cars?|trucks?|suvs?) for sale\b|\bcar lots?\b|\b(car|truck|suv|vehicle)s? price (drops?|cuts?)\b|\bprice (drops?|cuts?) on (used )?(cars?|trucks?|suvs?)\b|\bcars? (that )?(just )?(dropped|got cheaper)\b/i;
const CAR_NOT = /\brecalls?\b|\b(rent(al|ing)?|rent a|lease|leasing|insurance|loan|financ\w*|tips?|advice|checklist|inspect\w*|carfax|how (do|to|should) (i |you )?(buy|sell|negotiate|trade)|should i (buy|get)|is it (smart|worth it|a good idea)|toy|hot ?wheels|lego|rc car|car seats?|car wash|car (games?|memes?)|wallpaper|draw|code|game)\b/i;
const USED_CAR_WHEN = { test: t => !CAR_NOT.test(t) && (CAR_BODY.test(t) || (!!carOf(t) && /\b(used|pre-?owned|second-?hand|for sale|dealers?(ships?)?|on (the )?lots?|in stock|worth|go(es)? for|asking prices?|selling for|price drops?)\b/i.test(t))) };
const US_STATE = { california: 'CA', texas: 'TX', florida: 'FL', 'new york': 'NY', arizona: 'AZ', nevada: 'NV', washington: 'WA', oregon: 'OR', colorado: 'CO', georgia: 'GA', illinois: 'IL', ohio: 'OH', michigan: 'MI', utah: 'UT', 'new jersey': 'NJ', 'north carolina': 'NC', pennsylvania: 'PA', virginia: 'VA', massachusetts: 'MA', tennessee: 'TN' };
const stateOf = t => { const low = String(t).toLowerCase(); for (const [n, a] of Object.entries(US_STATE)) if (new RegExp(`\\b${n}\\b`).test(low)) return a; const m = String(t).match(/\b(?:in|near) (CA|TX|FL|NY|AZ|NV|WA|OR|CO|GA|IL)\b/); return m ? m[1] : ''; };
function carNear(t) { // "near me" / nothing → your city; "in san diego", "near 92101" → that place
  const z = String(t).match(/\b\d{5}\b/); if (z && !/\$\s?\d{5}|\d{5} ?(miles|mi)\b/i.test(t)) return z[0];
  const m = String(t).match(/\b(?:near|in|around|by)\s+([A-Za-z][A-Za-z .'-]{1,30}?)(?=\s*(?:\?|!|\.|,|$|\b(?:under|below|for|with|that|right now|today|this week|less|cheaper|over)\b))/i);
  const p = m && !NOT_PLACE.test(m[1]) && !/^(stock|sale|town|here|my area|the area|area|budget|general|price)$/i.test(m[1].trim()) ? PLACE_ALIASES[m[1].trim().toLowerCase()] || m[1].trim() : (profile.city || 'Los Angeles');
  return p === 'Los Angeles' ? 'Los Angeles, CA' : p;
}
// 3.29.0: Flight status (Airportia, free, no key): "is AA100 on time", "has UA 920 landed", "LAX departures"
const FLIGHT_CTX = /\b(flights?|plane|landed|land(s|ing)?|depart(s|ed|ing|ures?)?|arriv(e|es|ed|ing|als?)|gate|terminal|baggage|delay(s|ed)?|on time|late|cancell?(ed|ations?)|status|took off|tak(e|es|ing) off|in the air|where is|board)\b/i;
const AIRLINE2 = new Set('aa ua dl wn as b6 nk f9 g4 ha sy ac ba af lh ek qr am y4 ib kl qf nh jl cx sq tk vs lx ay ei ws ua mx av cm la ke oz ci br'.split(' '));
const FLIGHT_STOP = new Set('is on at in to my no so or an am pm us uk up by of vs it be do go me we he if as ok id tv hd pc ps xp gb mb kb lb ft mi km mph top the for and gta dec nov jan feb mar apr jun jul aug sep oct may day week year ios usd eur gpu cpu rtx gtx ram ssd'.split(' '));
function flightNo(t) {
  const s = String(t); let m; const re = /\b([A-Za-z][A-Za-z0-9]|[0-9][A-Za-z]|[A-Za-z]{3})(\s?)(\d{1,4})\b/g;
  while ((m = re.exec(s))) {
    const code = m[1], low = code.toLowerCase(), up = code === code.toUpperCase(), sp = !!m[2];
    if ((FLIGHT_STOP.has(low) && !(up && AIRLINE2.has(low))) || /^\d+$/.test(code)) continue; // "AS 350" (Alaska) yes, "as 3" no
    if (code.length === 2 && sp && !up && !AIRLINE2.has(low)) continue; // "ua 920" ok, "re 5" not
    if (code.length === 3 && (!up || /^[0-9]/.test(code)) && !/^[a-z]{3}$/i.test(code)) continue;
    if (code.length === 3 && !up && sp) continue; // "the 15" style: needs UAL920 or UAL 920
    if (/^(19|20)\d\d$/.test(m[3]) && sp) continue; // "in 2026"
    return (code + ' ' + m[3]).toUpperCase();
  }
  return '';
}
const BOARD_RE = /\b(departures?|arrivals?|departing flights|arriving flights)\b[\s\S]{0,40}\b(at|from|in|for|out of|into|board)\b|\b[A-Z]{3}\s+(departures?|arrivals?)\b|\b(delays?|delayed|cancell?ations?|cancell?ed flights?)\b[\s\S]{0,20}\b(at|in)\s+(the\s+)?[A-Za-z]{3}/i;
const NOT_AIRPORT = new Set('the my a an and is are today tonight now right this next any'.split(' '));
function airportOf(t) {
  const s = String(t), codes = (s.match(/\b[A-Z]{3}\b/g) || []).filter(c => !/^(THE|AND|FOR|ARE|NOW|ANY|GTA|USA|NFL|NBA|MLB|NHL|UFC|LOL|OMG|WTF|ETA|ATM)$/.test(c));
  if (codes.length) return codes[0];
  const m = s.match(/\b(?:at|from|in|for|out of|into)\s+(?:the\s+)?([A-Za-z][A-Za-z .'-]{1,40}?)(?:\s+(?:airport|international|intl|right now|now|today|tonight|board|this (?:morning|afternoon|evening)))?\s*(?:[?.!,]|$)/i);
  if (m && !NOT_AIRPORT.has(m[1].trim().toLowerCase())) return m[1].trim();
  const c = s.match(/\b([a-z]{3})\s+(?:departures?|arrivals?)\b/i); return c && !NOT_AIRPORT.has(c[1].toLowerCase()) ? c[1].toUpperCase() : '';
}
// 3.30.0: Group links (150ct.com, free, no sign-up): Secret Santa name draws, potluck sign-up sheets, "when works?" date polls, split-the-bill tabs,
// gift registries and football squares. It only MAKES a link (nothing is sent to anyone); OMEGA shows the link to share + your private host link.
const GROUP_KIND = /\b(secret santa|white elephant|gift (exchange|swap)|name draw|draw(ing)? names|kris kringle|potluck|sign-?up sheet|who'?s bringing (what|which)|(date|doodle|availability|schedule|scheduling) poll|when (works|is everyone free)|find a (time|day|date) (that works|for everyone|when everyone)|split (the |a |our )?(bill|check|costs?|expenses?|tab|rent)|who owes (who|whom|what)|expense split|(football|super ?bowl) squares|golf scorecard|(gift|baby|wedding|birthday|christmas) registry|wish ?list link)\b/i;
const GROUP_WHEN = { test: t => GROUP_KIND.test(t) && /\b(make|create|set ?up|start|organi[sz]e|run|draw|do|need|want|put together|throw|plan|host|send|share|let'?s)\b|^\s*(secret santa|potluck|date poll|split)\b/i.test(t) && !/\b(ideas?|what (should|to|do) i (get|buy)|gifts? (for|under)|under \$|what is|what'?s an?|how (does|do)|rules|history of|meaning)\b/i.test(t) };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], WDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
// "dec 20", "december 20th", "12/20", "tomorrow", "this saturday", "next friday" → YYYY-MM-DD (always today or later)
function dayOf(t, from = new Date()) {
  const low = String(t).toLowerCase(), base = new Date(from.getFullYear(), from.getMonth(), from.getDate()); let m;
  const fix = (mo, d) => { const x = new Date(base.getFullYear(), mo, d); if (x < base) x.setFullYear(x.getFullYear() + 1); return x; };
  if (/\btoday|tonight\b/.test(low)) return base;
  if (/\btomorrow\b/.test(low)) return new Date(base.getTime() + 864e5);
  if ((m = low.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?\b/))) return fix(MONTHS.indexOf(m[1].slice(0, 3)), +m[2]);
  if ((m = low.match(/\b(\d{1,2})(?:st|nd|rd|th)? (?:of )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/))) return fix(MONTHS.indexOf(m[2]), +m[1]);
  if ((m = low.match(/\b(\d{1,2})\/(\d{1,2})\b/)) && +m[1] >= 1 && +m[1] <= 12) return fix(+m[1] - 1, +m[2]);
  if ((m = low.match(/\b(?:(this|next) )?(sun|mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?)(?:day)?\b/)) && !/\bsat (test|exam|score)/.test(low)) { const w = WDAYS.findIndex(d => d.startsWith(m[2].slice(0, 3))); let add = (w - base.getDay() + 7) % 7; if (m[1] === 'next' && add < 7) add += add === 0 ? 7 : 0; return new Date(base.getTime() + add * 864e5); }
  return null;
}
const ymdOf = d => d ? d.toLocaleDateString('en-CA') : '';
// names in "secret santa for me, Mom, Dad and Ana" / "split the bill with Jay, Lu and Max"
function namesOf(t) {
  const m = String(t).match(/(?:\bfor|\bwith|\bbetween|\bamong|\bnames?:?|\bpeople:?|:)\s+((?:[A-Za-z][\w'.-]*(?: [A-Z][\w'.-]*)?\s*(?:,|&|\band\b|\+)\s*)+(?:and |& )?[A-Za-z][\w'.-]*(?: [A-Z][\w'.-]*)?)/);
  if (!m) return [];
  const NOT = /^(my|our|the|a|an|this|that|family|friends|work|office|coworkers|everyone|people|us|them|budget|limit|under|on|by|at|in|it|christmas|xmas|party|dinner|trip|everybody)$/i;
  const out = [];
  for (let x of m[1].split(/\s*(?:,|&|\band\b|\+)\s*/)) { x = x.trim().replace(/[.!?]+$/, ''); if (!x || NOT.test(x)) continue; if (/^(me|myself|i)$/i.test(x)) x = profile.name || 'Me'; if (!/^[A-Za-z][\w'.-]*( [A-Za-z][\w'.-]*)?$/.test(x) || x.length > 24) continue; x = x[0].toUpperCase() + x.slice(1); if (!out.includes(x)) out.push(x); }
  return out;
}
const FLIGHT_WHEN = { test: t => FLIGHT_CTX.test(t) && !/\b(cheap(est)?|price|cost|how much|book(ing)?|deals?|tickets?|fares?|airfare)\b/i.test(t) && (!!flightNo(t) || (BOARD_RE.test(t) && !!airportOf(t))) };
// 3.32.0: Turbulence (Sorapuff, free, no key): "will my flight LAX to JFK tomorrow at 9am be bumpy", "turbulence to Miami on Friday"
// NOAA GFS clear-air turbulence index + live SIGMET warnings, by phase of flight, up to 3 days ahead.
// 3.34.0: PC error fixes (PlainError, free, no key): paste a Windows, PC game or app error ("0x80070005", "event id 41", "Easy
// Anti-Cheat is not installed", "VCRUNTIME140.dll was not found", a blue screen stop code) and get the likely cause + safe-first fix steps
const ERR_CODE = /\b0x[0-9a-f]{6,8}\b|\bevent ?id:? ?#?\d{1,5}\b|\b(blue ?screen( of death)?|bsod|stop ?code|kernel-?power|easy ?anti-?cheat|battleye|vanguard (error|not|isn'?t|won'?t|requires|needs|failed|is (blocking|not))|van[ :-]?\d{1,4}|dxgi_error\w*|(is )?not recognized as an internal or external command|side-by-side configuration|entry point not found|access (is )?denied|missing (a )?\.?dll|(was )?not found\.? reinstalling the program|failed to (initiali[sz]e|launch)|out of video memory|unreal (engine )?(is exiting|crash)|d3d(11|12)?[ -]?(error|device|crash)|error code:? ?[a-z]{0,4}-?\d{2,}[a-z0-9-]*)\b|\b[\w-]+\.(dll|sys|exe) (is |was )?(missing|not found|crash|error|stopped)|\b(missing|cannot find|can'?t find|couldn'?t find)\b[^.?!]{0,40}\b[\w-]+\.dll\b/i;
const ERR_CAPS = /\b[A-Z][A-Z0-9]+(?:_[A-Z0-9]+){2,}\b/; // blue screen names like IRQL_NOT_LESS_OR_EQUAL, CRITICAL_PROCESS_DIED
const ERR_WHEN = { test: t => (ERR_CODE.test(t) || (ERR_CAPS.test(t) && !/```|\b(const|let|var|def|function|import|#define)\b/.test(t))) && !/```/.test(t) && t.length < 2500 && !(typeof DOWN_WHEN !== 'undefined' && DOWN_WHEN.test(t)) && !/\b(what (is|does) (a |an )?(dll|bsod|blue screen)\b|history of|story|poem|song|joke|caption)\b/i.test(t) && !(document.querySelector('#codeChip') && document.querySelector('#codeChip').getAttribute('aria-pressed') === 'true') };
const TURB_WHEN = { test: t => (/\bturbulen(ce|t)\b|\bbumpy\b[\s\S]{0,40}\b(flights?|plane|ride|trip|air)\b|\b(flights?|plane)\b[\s\S]{0,60}\bbumpy\b|\bbumps?\b[\s\S]{0,25}\b(flights?|plane)\b|\bsmooth (flight|ride)\b[\s\S]{0,40}\b(to|from)\b/i.test(t) || (/\b(bumpy|bumps|smooth)\b/i.test(t) && !!flightNo(t))) && !/\b(what (causes|is|are)|why (is|are|do|does|did)|how (does|do|bad|dangerous|common)|is turbulence (dangerous|safe|bad|normal|scary)|scared|afraid|anxious|nervous about|tips?|explain|meaning|define|story|poem|song|caption|joke|in (a|my) (relationship|life))\b/i.test(t) };
const AIRPORT_CITY = { 'los angeles': 'LAX', la: 'LAX', 'new york': 'JFK', nyc: 'JFK', ny: 'JFK', chicago: 'ORD', miami: 'MIA', 'las vegas': 'LAS', vegas: 'LAS', 'san francisco': 'SFO', sf: 'SFO', seattle: 'SEA', dallas: 'DFW', atlanta: 'ATL', denver: 'DEN', boston: 'BOS', honolulu: 'HNL', hawaii: 'HNL', maui: 'OGG', orlando: 'MCO', phoenix: 'PHX', houston: 'IAH', 'san diego': 'SAN', portland: 'PDX', 'salt lake city': 'SLC', washington: 'IAD', dc: 'DCA', philadelphia: 'PHL', philly: 'PHL', london: 'LHR', paris: 'CDG', tokyo: 'HND', cancun: 'CUN', 'mexico city': 'MEX', toronto: 'YYZ', vancouver: 'YVR', sacramento: 'SMF', austin: 'AUS', nashville: 'BNA', 'new orleans': 'MSY' };
const airportFor = p => { const s = String(p || '').trim().replace(/\s+(international|intl|airport)$/i, ''); if (/^[A-Z]{3,4}$/.test(s)) return s; const k = s.toLowerCase(); return AIRPORT_CITY[k] || (/^[a-z]{3}$/i.test(s) && !NOT_AIRPORT.has(k) ? s.toUpperCase() : s); };
function turbArgs(t) { // { origin, destination, departure_local } or null (then the brain fills it in, or asks)
  const s = String(t).replace(/[?!]+/g, ' '), END = '(?=\\s+(?:on|at|this|next|tomorrow|today|tonight|in the|around|leaving|departing|be|gonna|going|is|was|will|flight|tmrw|tmr|(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*|\\d)\\b|\\s*[,.]|\\s*$)';
  const PL = "([A-Za-z][A-Za-z .'-]{1,30}?)";
  let m = s.match(new RegExp(`\\bfrom ${PL} to ${PL}${END}`, 'i')) || s.match(/\b([A-Z]{3})\s*(?:to|-|→|>)\s*([A-Z]{3})\b/) || s.match(new RegExp(`\\b([A-Z]{3}) to ${PL}${END}`));
  let o = m && m[1], d = m && m[2];
  if (!m) { const m2 = s.match(new RegExp(`\\b(?:to|into) ${PL}${END}`, 'i')); if (!m2 || NOT_PLACE.test(m2[1]) || /^(be|get|go|fly|the airport)$/i.test(m2[1].trim())) return null; d = m2[1]; o = profile.city || 'Los Angeles'; }
  o = airportFor(o); d = airportFor(d); if (!o || !d || o.toLowerCase() === d.toLowerCase()) return null;
  const low = s.toLowerCase(), day = dayOf(low.replace(/\b(tmrw|tmr)\b/g, 'tomorrow')) || (/\bweekend\b/.test(low) ? dayOf('saturday') : null); let hh = null, mm = 0, tm;
  if ((tm = low.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm|a\.m\.|p\.m\.)/))) { hh = +tm[1] % 12 + (/^p/.test(tm[3]) ? 12 : 0); mm = +(tm[2] || 0); }
  else if ((tm = low.match(/\b(?:at|around|leaving|departs?|takes? off)\s+(\d{1,2}):(\d\d)\b/))) { hh = +tm[1]; mm = +tm[2]; }
  else if (/\bnoon\b/.test(low)) hh = 12; else if (/\bred-?eye\b|\btonight\b/.test(low)) hh = 22; else if (/\bmorning\b/.test(low)) hh = 8; else if (/\bafternoon\b/.test(low)) hh = 14; else if (/\bevening\b/.test(low)) hh = 18;
  if (!day && hh == null) return null; // no day and no time: let the brain ask once
  const now = new Date(), base = day || new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (hh == null) { hh = 12; if (base.toDateString() === now.toDateString() && now.getHours() >= 11) { hh = Math.min(23, now.getHours() + 1); } }
  const x = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hh, mm); if (!day && x < now) x.setDate(x.getDate() + 1); // "at 9pm" already passed today → tomorrow
  const p2 = n => String(n).padStart(2, '0');
  return { origin: o, destination: d, departure_local: `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}T${p2(x.getHours())}:${p2(x.getMinutes())}` };
}
// 3.35.0: Restaurants (Foodeist, free, no key): "best tacos in LA", "good sushi near me", "is Howlin' Ray's any good", "menu at In-N-Out",
// "where should we eat in Long Beach". Ranked places with stars, reviews and address. Recipes ("how to make tacos") stay with Recipes.
const FOOD_DISH = /\b(restaurants?|tacos?|taquerias?|birria|burritos?|pizza|pizzeria|sushi|ramen|pho|burgers?|bbq|barbecue|wings|steak(house)?s?|brunch|breakfast spots?|diners?|cafes?|coffee (shops?|spots?)|bakery|bakeries|boba|donuts?|dim sum|kbbq|korean bbq|hot ?pot|tapas|seafood|oysters?|fried chicken|chicken sandwich|sandwich(es)?|bagels?|noodles?|dumplings?|curry|thai food|chinese food|mexican food|italian food|indian food|japanese food|korean food|vietnamese food|mediterranean food|soul food|vegan food|vegan spots?|food spots?|places to eat|place to eat|spots? to eat|somewhere to eat|eat (out|at)|dinner spots?|lunch spots?|date night spots?|hole in the wall)\b/i;
const FOOD_ASK = /\b(best|good|great|top|bomb|fire|solid|recommend(ed|ation)?s?|where (can|should|do|to) (i|we)? ?(eat|get|grab|go)|where'?s (a |the )?good|places?|spots?|near (me|here|by)|nearby|around (here|me)|in [A-Z]?[a-z]{2,}|any good|worth (it|going|trying)|menu (at|for|of)|open (now|late)|hours (of|for|at)|late night)\b/i;
const FOOD_NOT = /\b(recipes?|how (do|to|can) (i|you|we)? ?(make|cook|bake|grill|fry)|homemade|calories|nutrition|protein|diet|healthy (for|to)|frozen|delivery app|doordash|uber ?eats|grubhub|order online|stock|shares|franchise|jobs?|hiring|apply|salary|poem|song|story|caption|joke|draw|picture of|essay|history of|origin of|what is (a|an) )\b/i;
const FOOD_WHERE = /\bwhere (should|can|do|could) (i|we) (eat|get food|grab food|go eat|go for (dinner|lunch|breakfast|brunch))\b|\b(good|best) (places?|spots?) (to eat|for (dinner|lunch|breakfast|brunch))\b|\bsomewhere (good )?to eat\b/i;
const FOOD_WHEN = { test: t => (FOOD_WHERE.test(t) || FOOD_DISH.test(t) && FOOD_ASK.test(t)) && !FOOD_NOT.test(t) && !(typeof GIFT_WHEN !== 'undefined' && GIFT_WHEN.test(t)) && !/\b(events?|concerts?|festivals?|tickets?)\b/i.test(t) && !(document.querySelector('#codeChip') && document.querySelector('#codeChip').getAttribute('aria-pressed') === 'true') };
function foodArgs(t) { // Foodeist's search understands "<food or name> in <city>"; "near me" / no place uses your saved city
  let q = String(t).replace(/[’]/g, "'").replace(/^(yo|hey|ok|okay|so|bro|dude|omega)[,!. ]+/i, '').replace(/[?!.]+$/, '').trim();
  q = q.replace(/\b(what(?:'s| is| are)|whats|where(?:'s| is| are| can i| should i| should we| can we| do i| to)?|can you|could you|pls|please|recommend(?: me)?|tell me|give me|find me|show me|some|any|a few|the|a|an|for me|bro|dude|tonight|today|right now|rn|lol)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  const city = (profile && profile.city || '').trim();
  if (/\b(near (me|here|by)|nearby|around (here|me)|close by)\b/i.test(q)) q = q.replace(/\b(near (me|here|by)|nearby|around (here|me)|close by)\b/i, city ? 'in ' + city : '').trim();
  else if (!/\bin [a-z]/i.test(q) && !/\b(at|from) [A-Z]/.test(t) && city) q += ' in ' + city;
  q = q.replace(/^(get|grab|find|try)\s+/i, '').replace(/^(should we |should i |can we |can i |do i |do we |i |we )?(eat|get food|grab food|go eat|go for)\b/i, 'restaurants').replace(/\bsomewhere (good )?to eat\b/i, 'restaurants');
  return { query: clip(q.replace(/\s+/g, ' ').trim() || String(t), 120) };
}
// 3.33.0: Gift ideas (GiftBack, free, no key): "what should i get my dad for christmas, he likes golf, under $50", "stocking stuffers under $15",
// "gift for a 10 year old who loves minecraft". Real products with prices at real US stores. Making a Secret Santa link stays with Group links.
const GIFT_ASK = /\bgift (ideas?|suggestions?|guide|recs?|recommendations?)\b|\bgifts? (for|under|to get)\b|\b(christmas|xmas|holiday|hanukkah|birthday|bday|anniversary|valentine'?s?|mother'?s day|father'?s day|graduation|grad|housewarming|retirement|wedding|baby shower|secret santa|white elephant|stocking) (gifts?|presents?)\b|\bpresents? (for|under)\b|\bstocking stuffers?\b|\b(what|which) (should|can|do|could) (i|we) (get|buy|give|gift)\b|\bwhat to (get|buy|give|gift)\b|\bgood (gifts?|presents?)\b|\b(need|help me find|find me|looking for) (a |some )?(gifts?|presents?)\b/i;
const GIFT_NOT = /\bgift ?cards? (balance|message|code)|\bgift tax|\b(wrap|wrapping)\b|\bthank[- ]?you (note|card|text|message)|\b(write|draft|poem|caption|card message|letter|story|essay)\b|\b(make|build|code|create|design|draw)\b[\s\S]{0,40}\b(app|game|site|website|page|card|picture|image)\b|\bgift of the magi\b|\bis it (rude|weird|ok|okay|normal)\b|\bregift|\b(gifted|giftedness)\b|\b(what|which) (should|can|do|could) (i|we) (get|buy|give) (for )?(dinner|lunch|breakfast|food|to eat)\b/i;
const GIFT_WHEN = { test: t => GIFT_ASK.test(t) && !GIFT_NOT.test(t) && !GROUP_WHEN.test(t) && /\b(gifts?|presents?|stocking|get|buy|give)\b/i.test(t) && (/\bgifts?|presents?|stocking\b/i.test(t) || /\b(for|my) (my |our |a |the )?(mom|mum|mother|dad|father|parents?|wife|husband|girlfriend|gf|boyfriend|bf|sister|brother|sis|bro|son|daughter|kids?|nephew|niece|cousin|grandma|grandpa|grandmother|grandfather|aunt|uncle|friend|bestie|best friend|boss|coworker|co-worker|teacher|partner|fianc[eé]e?|in-laws?|baby|toddler|teen|teenager)\b/i.test(t) || /\bfor (christmas|xmas|her|him|them)\b/i.test(t)) };
const GIFT_HER = /^(mom|mum|mother|wife|girlfriend|gf|sister|sis|daughter|niece|grandma|grandmother|aunt|fianc[eé]e|mother-in-law|her)$/i, GIFT_HIM = /^(dad|father|husband|boyfriend|bf|brother|bro|son|nephew|grandpa|grandfather|uncle|fianc[eé]|father-in-law|him)$/i;
function giftArgs(t) { // { query, maxPrice?, age? } from "what should i get my dad for christmas, he likes golf, under $50"
  const s = String(t).replace(/[’]/g, "'"), low = s.toLowerCase(), a = {};
  const money = low.match(/\b(?:under|below|less than|up to|max(?:imum)?|no more than|budget(?: is| of)?|around|about|for|within)\s*\$\s?(\d{1,4})\b|\$\s?(\d{1,4})\s*(?:or less|max|budget|limit|and under|or under)?\b|\b(\d{1,4})\s*(?:dollars|bucks)\b/);
  if (money) a.maxPrice = +(money[1] || money[2] || money[3]);
  let age = '', m;
  if ((m = low.match(/\b(\d{1,2})[- ]?(?:years?|yrs?|yo)(?:[- ]old)?\b|\b(\d{1,2})[- ]?(?:year|yr)[- ]old\b/))) { const n = +(m[1] || m[2]); age = n <= 4 ? 'kids-0-4' : n <= 8 ? 'kids-5-8' : n <= 12 ? 'kids-9-12' : n <= 19 ? 'teens' : 'adults'; }
  else if (/\b(baby|babies|toddler|newborn|infant)\b/.test(low)) age = 'kids-0-4';
  else if (/\b(teen|teens|teenager|teenage|high schooler)\b/.test(low)) age = 'teens';
  if (age) a.age = age;
  const who = (low.match(/\b(?:for|get|buy|give|gift|to) (?:my |our |a |an |the )?((?:\d{1,2}[- ]?(?:years?|yrs?|yo)(?:[- ]old)? )?(?:mom|mum|mother|dad|father|parents|wife|husband|girlfriend|gf|boyfriend|bf|sister|brother|sis|son|daughter|kids?|boy|girl|nephew|niece|cousin|grandma|grandpa|grandmother|grandfather|aunt|uncle|friend|bestie|best friend|boss|coworker|co-worker|teacher|partner|fianc[eé]e?|mother-in-law|father-in-law|in-laws|baby|toddler|teen|teenager|her|him|gamer|runner|golfer|nurse|chef|artist|reader)s?)\b/) || [])[1] || '';
  const like = (s.match(/\b(?:(?:who|that|she|he|they) (?:likes?|loves?|is into|are into|'s into|enjoys?|plays?|collects?)|(?:likes?|loves?|is into|into|obsessed with|a fan of|big fan of|fan of)) ([a-z0-9][a-z0-9 &'-]{1,40}?)(?=\s*(?:[,.?!;]|\band\b|\bunder\b|\bbelow\b|\bfor\b|\baround\b|\bwith\b|\$|$))/i) || [])[1] || (low.match(/\b([a-z]+) (?:lovers?|fans?|nerds?|junkies?|enthusiasts?)\b/) || [])[1] || '';
  const w = who.replace(/^\d{1,2}[- ]?(?:years?|yrs?|yo)(?:[- ]old)? /, '').replace(/^(kid|friend|sister|brother|son|daughter|cousin|coworker|co-worker|teacher|boy|girl|nephew|niece|gamer|runner|golfer|nurse|chef|artist|reader)s$/, '$1');
  if (/\bstocking stuffers?\b/.test(low) && !like) a.query = 'stocking stuffers';
  else if (like) a.query = (w && !/^(her|him)$/.test(w) ? w + ' who likes ' : '') + like.trim().replace(/\s+/g, ' ');
  else if (age === 'kids-0-4') a.query = /\b(baby|newborn|infant)\b/.test(low) ? 'baby' : 'toddler'; // the store search knows "toddler" better than "nephew"
  else if (w) a.query = age && /^(kid|boy|girl|son|daughter|nephew|niece|baby|toddler|teen|teenager)$/.test(w) ? w : GIFT_HER.test(w) ? 'for her' : GIFT_HIM.test(w) ? 'for him' : 'for ' + w;
  else if (/\bstocking stuffers?\b/.test(low)) a.query = 'stocking stuffers';
  else if (/\bwhite elephant\b/.test(low)) a.query = 'white elephant';
  else if (/\b(secret santa)\b/.test(low)) a.query = 'secret santa';
  else if (/\bcoworkers?|office\b/.test(low)) a.query = 'coworker';
  else a.query = /\bhousewarming\b/.test(low) ? 'housewarming' : /\bteacher\b/.test(low) ? 'teacher' : 'gift';
  a.limit = 6;
  return a;
}
const CONNECTOR_CATALOG = [
  { name: 'Exa', icon: '🔎', url: 'https://mcp.exa.ai/mcp', desc: 'Smart web search: OMEGA uses it with its own search for better, fresher results', web: true },
  { name: 'Hugging Face', icon: '🤗', url: 'https://huggingface.co/mcp', desc: 'Find AI models, datasets and apps on Hugging Face (add your hf_ token for your account)' },
  { name: 'DeepWiki', icon: '🐙', url: 'https://mcp.deepwiki.com/mcp', desc: 'Ask questions about any GitHub project (how its code works)' },
  { name: 'Context7', icon: '📘', url: 'https://mcp.context7.com/mcp', desc: 'Up-to-date docs and code examples for coding libraries' },
  { name: 'GitMCP', icon: '🧾', url: 'https://gitmcp.io/docs', desc: 'Docs and code from any public GitHub project' },
  { name: 'Microsoft Learn', icon: '🪟', url: 'https://learn.microsoft.com/api/mcp', desc: 'Official Microsoft, Windows, Excel and Azure help' },
  { name: 'Cloudflare Docs', icon: '☁️', url: 'https://docs.mcp.cloudflare.com/mcp', desc: 'Help with Cloudflare websites and hosting' },
  { name: 'Firecrawl', icon: '🔥', url: 'https://mcp.firecrawl.dev/mcp', keyUrl: 'https://mcp.firecrawl.dev/v2/mcp', keyNote: 'Free a few times a day; for more, paste your Firecrawl key (firecrawl.dev)', desc: 'Reads and searches websites, even tricky pages' },
  { name: 'Tavily', icon: '🧭', url: 'https://mcp.tavily.com/mcp/?tavilyApiKey={key}', needsKey: 'Paste your free Tavily key (tavily.com → API keys)', desc: 'Search made for AI: news, research and facts with sources' },
  { name: 'Trivago', icon: '🏨', url: 'https://mcp.trivago.com/mcp', desc: 'Hotels: live prices from the big booking sites for any city and dates', when: /\b(hotels?|motels?|resorts?|hostels?|airbnb|places? to stay|where (should|can|to) (i|we) stay|accommodations?|lodging|book a room)\b/i, defaults: { country: 'US', currency: 'USD', language: 'EN_US' }, drop: ['system_message', 'main_image', 'deal_url', 'price_attributes', 'latitude', 'longitude', 'accommodation_id', 'arrival', 'departure'], max: 8000 },
  { name: 'Kiwi.com', icon: '✈️', url: 'https://mcp.kiwi.com', desc: 'Flights: cheapest and fastest flights between any two cities, with booking links', when: { test: t => /\b(flights?|fly(ing)? (to|from|out)|plane tickets?|airfare|air fare|cheap(est)? (tickets? )?to)\b/i.test(t) && !FLIGHT_WHEN.test(t) && !TURB_WHEN.test(t) }, defaults: { currency: 'USD', locale: 'en' }, bare: true, hide: /feedback/i, drop: ['imageId', 'id', 'searchTimeMs', 'fromName', 'toName', 'fromCountry', 'toCountry', 'fromCity', 'toCity', 'cabinClass', 'durationSeconds'], max: 7000 },
  { name: 'AgentDeals', icon: '🛒', url: 'https://agentdeals.app/mcp', desc: 'Shopping: compare prices at Amazon, Walmart, Target, Best Buy, Costco and 160+ stores, plus today\'s best deals', when: { test: t => /^(?![\s\S]*\b(stocks?|shares?|bitcoin|btc|ethereum|eth|crypto|coins?|flights?|plane|hotels?|gas prices?|rent|tickets?)\b)[\s\S]*\b(cheapest|best price|lowest price|price (of|for|on)|prices (of|for|on)|how much (is|are|does|do|for)|deals? (on|for)|best deals?|on sale|black friday|cyber monday|where (can|should|do|to) (i )?buy|compare prices|shopping for|worth buying|buy (a|an|the|some|new))\b/i.test(t) && !USED_CAR_WHEN.test(t) && !GIFT_WHEN.test(t) }, defaults: { limit: 8 }, drop: ['image', 'as_of', 'parsed', 'complete', 'stale', 'degraded', 'affiliate'], max: 6000 },
  { name: "What's Up In", icon: '🎟️', url: 'https://whatsupin.ai/mcp', desc: 'Events: concerts, comedy, festivals, food, sports and free things to do in LA and 35+ big cities', when: /^(?![\s\S]*\b(tv|netflix|hulu|episodes?|current events|news)\b)([\s\S]*\b(events?|concerts?|shows?|gigs?|festivals?|comedy|stand-?up|parties|party|nightlife|live music|exhibits?|markets?)\b[\s\S]*\b(tonight|today|tomorrow|this (week|weekend|month|friday|saturday|sunday)|next (week|weekend)|in [a-z]{2,}|near|around)\b|[\s\S]*\b(things|stuff|something fun) to do\b|[\s\S]*\bwhat'?s (happening|going on)\b)/i, defaults: { limit: 10 }, hide: /list_cities|get_city|get_event/, drop: ['sources', 'first_seen', 'last_seen', 'last_fetched', 'changed', 'posted_by_sources', 'rv', 'id', 'region', 'categories', 'searched', 'guidance', 'briefing_url', 'data_generated', 'coverage', 'attribution', 'by_day', 'search'], max: 6000 },
  { name: 'Sports Live', icon: '🏈', url: 'https://sports-scores-mcp.sigrunner.workers.dev/mcp', desc: 'Sports extras: injury reports, betting odds and spreads, matchup form and the latest league news (NFL, NBA, MLB, NHL, soccer, college, UFC)', when: SPORTS_EXTRA, hide: /list_sports|list_odds_leagues/, defaults: { limit: 12 }, drop: ['field_safety', 'see_also', 'served_at_utc', 'source_timestamp', 'league_id', 'season', 'round', 'source_updated_utc', 'data_age_seconds', 'status_raw', 'source', 'provider', 'freshest_data_age_seconds'], max: 6000 },
  { name: 'CoinGecko', icon: '🪙', url: 'https://mcp.coingecko.com/mcp', desc: 'Crypto extras: trending coins, biggest gainers and losers, crypto news, overall market and side-by-side coin comparisons', when: CRYPTO_EXTRA, hide: /search-coins|send_feedback|get-categories/, drop: ['image', 'sparkline7d', 'icons'], max: 5000 },
  { name: 'GTA 6 Guide', icon: '🎮', url: 'https://tipline.brainy.ae/mcp', desc: 'GTA 6 help: cheat codes, safe codes, missions, fastest cars, characters and places (unofficial guide, every fact has its source)', when: GTA6_WHEN, direct: true, max: 7000 },
  { name: 'OutfitMaker', icon: '👕', url: 'https://outfitmaker.ai/mcp', desc: 'What to wear: outfit ideas for today or tomorrow that fit the weather and where you\'re going (school, work, a date, a party…)', when: WEAR_WHEN, direct: true, hide: /about_outfitmaker|suggest_outfit/ },
  { name: 'Is it down?', icon: '🚦', url: 'https://whatsdownnow.com/mcp', desc: 'Is it down? Live status of 280 apps, games and sites (Instagram, TikTok, Discord, PlayStation, Xbox, Fortnite, ChatGPT, banks…) from their official status pages, a live check and user reports', when: { test: t => DOWN_WHEN.test(t) && !!downName(t) }, direct: true, hide: /alert|report_issue|request_service|check_stack/, max: 4000 },
  { name: 'TikTok', icon: '🎵', url: 'https://viewoo.co/api/mcp', desc: 'Live TikTok numbers: any public account\'s followers, likes and bio, its newest videos with views, and its stories (read-only, no TikTok login)', when: { test: t => TIKTOK_WHEN.test(t) && !DOWN_WHEN.test(t) && !TIKTOK_MAKE.test(t) }, direct: true, hide: /resolve_url/, max: 5000 },
  { name: 'Flight status', icon: '🛫', url: 'https://www.airportia.com/mcp', desc: 'Is my flight on time? Live status of any flight by its number (gate, terminal, delays, where the plane is now) and live departures and arrivals boards for any airport (Airportia)', when: FLIGHT_WHEN, direct: true, hide: /^search$/, max: 5000 },
  { name: 'Turbulence', icon: '🌬️', url: 'https://mcp.sorapuff.app/mcp', desc: 'Will my flight be bumpy? Turbulence forecast for any flight up to 3 days ahead: climb, cruise and landing, the bumpier stretches and live warnings (Sorapuff, from NOAA weather data)', when: TURB_WHEN, direct: true, max: 4000 },
  { name: 'Used cars', icon: '🚘', url: 'https://everylot.com/mcp', desc: 'Used cars for sale at real dealers near you: asking prices and miles, what a model usually sells for, and this week\'s biggest price drops (Everylot)', when: USED_CAR_WHEN, direct: true, hide: /^(search|fetch)$/, max: 5000 },
  { name: 'Group links', icon: '🎁', url: 'https://150ct.com/mcp', desc: 'Makes free share links, no sign-up: Secret Santa name draw, potluck sign-up sheet, "when works?" date poll, split the bill, gift registry, football squares, golf scorecard (150ct.com). It only makes the link, you send it', when: GROUP_WHEN, direct: true, final: true, hide: /cups_to_grams|compare_time_zones/, max: 3000 },
  { name: 'Gift ideas', icon: '🎀', url: 'https://joingiftback.com/api/mcp', desc: 'Gift ideas for anyone on your list: real products with prices at real US stores (Walmart, Target, Amazon, Etsy…), by who it\'s for, what they like and your budget (GiftBack)', when: GIFT_WHEN, direct: true, hide: /^(draw_secret_santa|start_gift_exchange|plan_wedding_registry_budget|browse_community_exchanges|create_milestone_wishlist_link|build_baby_registry_starter|draw_white_elephant_order)$/, max: 4000 },
  { name: 'Restaurants', icon: '🍽️', url: 'https://foodeist.com/mcp', desc: 'Restaurants: the best-rated places for any food in your city or near you (tacos, sushi, burgers, brunch…), with stars, reviews and address (Foodeist)', when: FOOD_WHEN, direct: true, hide: /^(fetch|find_cities|restaurants_nearby)$/, max: 5000 },
  { name: 'PC error fixes', icon: '🛠️', url: 'https://plainerror.com/mcp', desc: 'Fix PC errors: paste a Windows, PC game or app error (0x80070005, event ID 41, a blue screen, Easy Anti-Cheat, Vanguard VAN 1067, a missing .dll) and get the likely cause and safe-first fix steps in plain English (PlainError)', when: ERR_WHEN, direct: true, final: true, ms: 45000, hide: /^(search_fixes|get_fix)$/, max: 6000 },
  { name: 'My PC', icon: '💻', url: '', bridge: true, needsKey: 'Start OMEGA Bridge on your Windows PC (free helper, see the guide in OMEGA\'s GitHub, folder bridge). Then scan the QR code it shows with your iPhone camera, or paste its pairing link here.', desc: 'OMEGA Bridge: look at files and the screen on your PC, save files, run commands and use a real browser there (open, click, type), only when you tap Allow (changes also ask "Are you sure?")' },
  { name: 'Zapier', icon: '⚡', url: '', needsKey: 'Go to mcp.zapier.com, make your MCP server, copy its address and paste it in the address box', desc: 'Connect 8,000+ apps (Gmail, Sheets, Calendar…) through your Zapier account', manual: true },
];
const connOf = c => CONNECTOR_CATALOG.find(x => x.name === c.name) || {};
// readable cards for travel results, so the info shows right away even if the cloud brain is busy
const jsonIn = t => { const i = String(t).search(/[[{]/); return i < 0 ? null : JSON.parse(String(t).slice(i)); };
const niceTime = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
CONNECTOR_CATALOG.find(c => c.name === 'Trivago').format = t => {
  const o = jsonIn(t); const list = Array.isArray(o) ? o : o && (o.output || o.accommodations || o.results); if (!Array.isArray(list) || !list.length) return '';
  return '🏨 Hotels (Trivago, live prices):\n' + list.slice(0, 8).map(h => { const d = (h.deals || []).slice().sort((a, b) => parseFloat(String(a.price_per_night).replace(/[^\d.]/g, '')) - parseFloat(String(b.price_per_night).replace(/[^\d.]/g, '')))[0]; return `• ${h.accommodation_name}${h.hotel_rating ? ` (${h.hotel_rating}★)` : ''}${h.review_rating ? `, rated ${h.review_rating}` : ''}${d ? ` — ${d.price_per_night}/night, ${d.price_per_stay} total on ${d.advertiser}` : ''}${h.distance ? ` · ${h.distance}` : ''}`; }).join('\n');
};
CONNECTOR_CATALOG.find(c => c.name === 'Kiwi.com').format = t => {
  const o = jsonIn(t); const list = o && o.itineraries; if (!Array.isArray(list) || !list.length) return '';
  return `✈️ Flights (Kiwi.com, live prices) ${o.query ? '— ' + o.query : ''}:\n` + list.slice(0, 6).map(f => { const g = f.outbound || {}; const air = [...new Set((g.segments || []).map(x => x.carrierName).filter(Boolean))].join(' + '); return `• ${f.priceFormatted || f.price} — ${(g.route || []).join(' → ')}, ${g.stops ? g.stops + ' stop' + (g.stops > 1 ? 's' : '') : 'nonstop'}${air ? ', ' + air : ''}${g.departureTime ? `, ${niceTime(g.departureTime)} → ${niceTime(g.arrivalTime)}` : ''}${f.bookingUrl ? ` · book: ${f.bookingUrl}` : ''}`; }).join('\n');
};
CONNECTOR_CATALOG.find(c => c.name === 'AgentDeals').format = t => {
  const o = jsonIn(t); const list = o && (o.results || o.products); if (!Array.isArray(list) || !list.length) return '';
  const money = n => typeof n === 'number' ? '$' + n.toFixed(2).replace(/\.00$/, '') : String(n || '');
  return `🛒 Prices (AgentDeals, live)${o.query && o.query !== 'deals' ? ' — ' + o.query : ' — today\'s deals'}:\n` + list.slice(0, 8).map(x => { const b = x.best || {}; return `• ${x.brand && !String(x.title).startsWith(x.brand) ? x.brand + ' ' : ''}${x.title} — ${money(b.price)}${b.merchant ? ' at ' + b.merchant : ''}${x.list_price && x.list_price > b.price ? ` (was ${money(x.list_price)})` : ''}${x.rating ? `, ${x.rating}★` : ''}${b.buy_url ? ` · buy: ${b.buy_url}` : ''}`; }).join('\n');
};
CONNECTOR_CATALOG.find(c => c.name === "What's Up In").format = t => {
  const o = jsonIn(t); const list = o && o.events; if (!Array.isArray(list) || !list.length) return '';
  const when = e => e.start ? niceTime(e.start) : e.date ? new Date(e.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  return `🎟️ Events${o.city ? ' in ' + o.city : ''} (What's Up In):\n` + list.slice(0, 8).map(e => `• ${e.title} — ${when(e)}${e.location ? ', ' + clip(e.location, 60) : ''}${e.free ? ' · free' : e.price ? ' · ' + clip(e.price, 40) : ''}${e.link ? ` · ${e.link}` : ''}`).join('\n');
};
CONNECTOR_CATALOG.find(c => c.name === 'Sports Live').format = t => {
  const o = jsonIn(t); const list = o && o.results; if (!Array.isArray(list) || !list.length) return '';
  const q = o.query || {}, lg = String(q.league || q.resolved_league || q.sport || '').toUpperCase();
  if (q.tool === 'get_injuries') return `🩹 Injury report${q.team ? ' — ' + q.team : ''} ${lg ? '(' + lg + ')' : ''}:\n` + list.slice(0, 10).map(x => `• ${x.player} (${x.position || ''}${x.team && !q.team ? ', ' + x.team : ''}) — ${x.status}${x.short_comment ? ': ' + clip(x.short_comment, 140) : ''}`).join('\n');
  if (q.tool === 'get_news') return `📰 ${lg} news:\n` + list.slice(0, 8).map(x => `• ${x.headline}${x.published_utc ? ' (' + niceTime(x.published_utc) + ')' : ''}${x.url ? ' · ' + x.url : ''}`).join('\n');
  if (q.tool === 'get_matchup') return '';
  const rows = list.filter(g => g.odds || q.tool !== 'get_odds').slice(0, 10).map(g => `• ${g.event}${g.status === 'final' ? ` — final ${g.away_score}-${g.home_score}` : g.is_live ? ` — live ${g.away_score}-${g.home_score} ${g.progress || ''}` : g.start_time_utc ? ' — ' + niceTime(g.start_time_utc) : ''}${g.odds ? ` · line ${g.odds.details || ''}${g.odds.over_under ? ', O/U ' + g.odds.over_under : ''}${g.odds.away_moneyline ? `, ML ${g.odds.away_moneyline}/${g.odds.home_moneyline}` : ''}` : ''}`);
  return rows.length ? `🏈 ${q.tool === 'get_odds' ? 'Odds (DraftKings via ESPN)' : 'Games'} ${lg ? '— ' + lg : ''}:\n` + rows.join('\n') : '';
};
// when the free brain is too busy to pick, OMEGA still goes straight to the connector you clearly asked for
const ymd = d => d.toLocaleDateString('en-CA');
CONNECTOR_CATALOG.find(c => c.name === 'Sports Live').guess = t => {
  const low = t.toLowerCase(), TEAMLG = { nba: /lakers|clippers|warriors|celtics|knicks|heat|bulls|nuggets|suns|mavs|mavericks|nba|basketball/, nfl: /rams|chargers|cowboys|chiefs|eagles|49ers|niners|raiders|packers|bills|ravens|lions|nfl|football/, mlb: /dodgers|angels|yankees|mets|padres|cubs|red sox|astros|braves|mlb|baseball/, nhl: /\bkings\b|ducks|nhl|hockey/, mls: /galaxy|lafc|mls/, wnba: /sparks|wnba/, epl: /premier league|epl/, ncaaf: /college football|ncaaf/, ncaam: /college basketball|ncaam/, ufc: /ufc/ };
  const league = (Object.entries(TEAMLG).find(([, re]) => re.test(low)) || ['nfl'])[0];
  const team = (low.match(/\b(lakers|clippers|warriors|celtics|knicks|heat|bulls|nuggets|suns|mavericks|rams|chargers|cowboys|chiefs|eagles|49ers|raiders|packers|bills|ravens|lions|dodgers|angels|yankees|mets|padres|cubs|astros|braves|kings|ducks|galaxy|lafc|sparks)\b/) || [])[1];
  if (/injur|hurt|questionable|out (tonight|for)/.test(low)) return { tool: 'get_injuries', args: team ? { league, team } : { league } };
  if (/news|rumou?r/.test(low)) return { tool: 'get_news', args: { league } };
  return { tool: 'get_odds', args: { league } };
};
const GTA_STOP = new Set('gta 6 vi six grand theft auto in the a an of for to me give show tell what whats what\'s is are was were where how do does did i can get find all list every any some best top about on with and or from please bro yo game games guide codes code cheat cheats ps5 xbox there here this that it its'.split(' '));
const gtaWords = t => (t.toLowerCase().match(/[a-z0-9']+/g) || []).filter(w => !GTA_STOP.has(w)).join(' ').trim();
CONNECTOR_CATALOG.find(c => c.name === 'GTA 6 Guide').guess = t => {
  const low = t.toLowerCase();
  if (/\bcheats?\b|cheat codes?/.test(low)) { const q = gtaWords(low.replace(/\b(cheats?|codes?)\b/g, '')); return { tool: 'get_gta6_cheats', args: q && q.length <= 30 ? { query: q.split(' ').slice(0, 2).join(' ') } : {} }; }
  if (/\bsafes?\b|combination|safe codes?/.test(low)) { const m = low.match(/\b(?:in|at|near) ([a-z' ]{3,30})$/); return { tool: 'get_gta6_safe_codes', args: m ? { location: m[1].trim() } : {} }; }
  if (/release|come out|came out|unlock|launch|what time|when (is|does|did)/.test(low) && !/mission|car|weapon/.test(low)) { const m = low.match(/\bin (the )?([a-z ]{2,25})$/); return { tool: 'gta6_release_times', args: m && !/gta|grand/.test(m[2]) ? { country: m[2].trim() } : {} }; }
  return { tool: 'search_gta6_guide', args: { query: gtaWords(low) || 'GTA 6', limit: 5 } };
};
CONNECTOR_CATALOG.find(c => c.name === 'GTA 6 Guide').format = t => {
  const o = jsonIn(t); if (!o) return '';
  if (Array.isArray(o.cheats)) return o.cheats.length ? `🎮 GTA 6 cheat codes (story mode, D-pad on PS5 / Xbox)${o.count > 12 ? `, ${Math.min(12, o.cheats.length)} of ${o.count}` : ''}:\n` + o.cheats.slice(0, 12).map(c => `• ${c.name}: ${c.sequence}${c.unlock ? ` (unlock: ${c.unlock})` : ''}`).join('\n') : '';
  if (Array.isArray(o.safes)) return o.safes.length ? `🔐 GTA 6 safe codes${o.count > 8 ? ` (8 of ${o.count})` : ''}:\n` + o.safes.slice(0, 8).map(x => `• ${(x.codes || []).join(' / ') || '?'}: ${clip(x.summary || x.title, 140)}${x.url ? ' · ' + x.url : ''}`).join('\n') : '';
  if (Array.isArray(o.regions)) { const r = o.regions.filter(x => /^(US|CA|GB|MX)$/.test(x.iso)); return `🎮 GTA 6 came out ${o.date ? shortDate(o.date + 'T12:00') + ', ' + o.date.slice(0, 4) : ''}. Unlock times:\n` + (r.length ? r : o.regions).slice(0, 8).map(x => `• ${x.flag || ''} ${x.country}: ${x.unlock_local}`).join('\n'); }
  if (Array.isArray(o.results)) return o.results.length ? `🎮 GTA 6 guide (${o.query || ''}):\n` + o.results.slice(0, 5).map(x => `• ${x.title}${x.spoiler ? ' (spoiler)' : ''}: ${clip(x.summary, 200)}${x.url ? ' · ' + x.url : ''}`).join('\n') : '';
  if (o.title && o.body_markdown) return `🎮 ${o.title}${o.spoiler ? ' (spoiler)' : ''}:\n${clip(o.body_markdown, 900)}`;
  return '';
};
CONNECTOR_CATALOG.find(c => c.name === 'Is it down?').guess = t => ({ tool: 'get_status', args: { slug: downName(t) } });
CONNECTOR_CATALOG.find(c => c.name === 'Is it down?').format = t => {
  const o = jsonIn(t); if (!o) return '';
  if (o.verdict && o.name) {
    const V = { up: ['🟢', 'is up and working'], degraded: ['🟠', 'is having some problems'], down: ['🔴', 'is down'], unknown: ['⚪', 'status is unknown right now'] }[o.verdict] || ['⚪', 'status: ' + o.verdict];
    const off = o.official && o.official.text && o.official.level !== 'unknown' ? `Official status page: ${o.official.text}${(o.official.affected || []).length ? ' (affected: ' + o.official.affected.slice(0, 4).map(a => a.name || a).join(', ') + ')' : ''}.` : 'No official status page, so this is from a live check.';
    const rep = o.user_reports_last_hour ? ` ${o.user_reports_last_hour} user report${o.user_reports_last_hour > 1 ? 's' : ''} in the last hour.` : ' No user reports in the last hour.';
    return `${V[0]} ${o.name} ${V[1]}${o.checked_at ? ' (checked ' + new Date(o.checked_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ')' : ''}.\n${off}${rep}${o.verdict === 'up' ? '\nIf it still won\'t load for you, it\'s probably your app, Wi-Fi or account: try closing the app or switching to cell data.' : ''}${o.status_url ? '\nMore: ' + o.status_url : ''}`;
  }
  if (Array.isArray(o.incidents)) return o.incidents.length ? '🚦 Recent problems:\n' + o.incidents.slice(0, 5).map(i => `• ${i.title || i.name || i.verdict || 'incident'}${i.started_at || i.at ? ' (' + niceTime(i.started_at || i.at) + ')' : ''}`).join('\n') : '';
  return '';
};
// 3.28.0: TikTok (Viewoo, free, no key): real live numbers for public accounts, so OMEGA no longer has to say "I can't see TikTok"
const TIKTOK_WHEN = /\btik ?toks?\b|tiktok\.com\/@/i;
const TIKTOK_MAKE = /\b(make|write|create|build|code|give me|gimme|draft|edit|caption|hashtags?|script|ideas?|hook|trend(s|ing)? (for|to)|how (do|to|can) i|download|post (a|my)|go viral|algorithm|banned?|ban)\b/i;
function tiktokUser(t) {
  const s = String(t), m = s.match(/tiktok\.com\/@([\w.]{2,24})/i) || s.match(/(?:^|\s)@([A-Za-z0-9._]{2,24})\b/);
  if (m) return m[1].replace(/\.+$/, '').toLowerCase();
  const low = s.toLowerCase().replace(/[?!,"“”]/g, ' ').replace(/’/g, "'");
  const STOP = /^(how|many|much|what|whats|what's|the|a|an|my|his|her|their|on|in|latest|newest|recent|last|new|top|most|followers?|likes?|views?|videos?|posts?|stories|story|profile|bio|account|does|did|is|has|have|get|show|me|check|see|look|up|who|whos|tik|tiktok|tiktoks|stats|of|for|from|by|about|any|i|you|your|it|this|that|today|now|right)$/;
  const pats = [/\b(?:does|did|has|is)\s+([a-z0-9._]{2,24})\s+(?:have|got|get|posted?|on|verified)\b/, /\b([a-z0-9._]{2,24})'s\s+(?:tik ?tok|latest|newest|recent|last|new|followers|profile|bio|videos|stories|story)/, /\btik ?toks?\s+(?:videos?\s+|stories\s+|story\s+)?(?:from|by|of|for)\s+([a-z0-9._]{2,24})/, /\b(?:from|by|of|for|about)\s+([a-z0-9._]{2,24})\s+(?:on\s+)?tik ?tok\b/, /\b([a-z0-9._]{2,24})\s+(?:on\s+)?tik ?tok\b/, /\btik ?tok\s+(?:account|profile|page|user)?\s*([a-z0-9._]{2,24})\s*$/];
  for (const p of pats) { const x = low.match(p); if (x && !STOP.test(x[1]) && /^[a-z0-9._]{2,24}$/.test(x[1])) return x[1]; }
  return '';
}
CONNECTOR_CATALOG.find(c => c.name === 'TikTok').guess = t => {
  const u = tiktokUser(t); if (!u) return null; // no clear @name: let the brain pick ("Charli D'Amelio" → charlidamelio)
  const low = t.toLowerCase();
  if (/\bstor(y|ies)\b/.test(low)) return { tool: 'list_stories', args: { username: u } };
  if (/\b(videos?|posts?|latest|newest|recent|last|tik ?toks\b|uploads?|uploaded|posted|views|what('?s| is| did) .* (post|upload))/.test(low) && !/\bfollowers?\b/.test(low)) return { tool: 'list_videos', args: { username: u } };
  return { tool: 'get_profile', args: { username: u } };
};
const bigN = n => typeof n !== 'number' ? '?' : n >= 1e9 ? (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en-US');
CONNECTOR_CATALOG.find(c => c.name === 'TikTok').format = t => {
  const o = jsonIn(t); if (!o) return '';
  if (o.username && o.followerCount != null) return `🎵 ${o.nickname && o.nickname !== o.username ? o.nickname + ' (@' + o.username + ')' : '@' + o.username}${o.isVerified ? ' ✓ verified' : ''} on TikTok, live:\n• ${bigN(o.followerCount)} followers · ${bigN(o.heartCount)} likes · ${bigN(o.videoCount)} videos · follows ${bigN(o.followingCount)}${o.bio ? '\n• Bio: ' + clip(o.bio, 160) : ''}`;
  if (Array.isArray(o.videos)) return o.videos.length ? `🎵 Newest TikToks from @${o.username || '?'}:\n` + o.videos.slice(0, 6).map(v => `• ${v.publishedAt ? shortDate(v.publishedAt) + ': ' : ''}${clip(String(v.caption || '(no caption)').replace(/\s+/g, ' ').trim(), 90)}${v.stats ? ` (${bigN(v.stats.playCount)} views, ${bigN(v.stats.diggCount)} likes)` : ''}`).join('\n') : `🎵 @${o.username || '?'} has no public videos right now.`;
  if (Array.isArray(o.stories)) return o.stories.length ? `🎵 @${o.username || '?'} has ${o.stories.length} stor${o.stories.length > 1 ? 'ies' : 'y'} up right now (they last about 24 hours).` : `🎵 @${o.username || '?'} has no stories up right now.`;
  return '';
};
const fOfC = s => String(s).replace(/(-?\d+(?:\.\d+)?)\s?°C/g, (_, c) => `${Math.round(c * 9 / 5 + 32)}°F (${Math.round(c)}°C)`);
CONNECTOR_CATALOG.find(c => c.name === 'Flight status').guess = t => {
  const f = flightNo(t), d = /\byesterday\b/i.test(t) ? new Date(Date.now() - 864e5) : /\btomorrow\b/i.test(t) ? new Date(Date.now() + 864e5) : null;
  if (f) return { tool: 'flight_status', args: { flight_number: f, ...(d ? { date: d.toLocaleDateString('en-CA') } : {}) } };
  const a = airportOf(t); if (!a) return null;
  return { tool: 'airport_board', args: { airport: a, direction: /\barriv/i.test(t) && !/\bdepart/i.test(t) ? 'arrivals' : 'departures' } };
};
CONNECTOR_CATALOG.find(c => c.name === 'Flight status').format = t => {
  const s = String(t || '').replace(/\?utm_[^\s)]*/g, '').trim(); if (!s || /^\s*[[{]/.test(s)) return '';
  const L = s.split('\n').filter(l => l.trim()); return '🛫 ' + L.slice(0, 16).join('\n') + (L.length > 16 ? '\n…' : '');
};
CONNECTOR_CATALOG.find(c => c.name === 'Turbulence').guess = t => {
  const a = turbArgs(t); if (a) return { tool: 'get_flight_turbulence', args: a };
  const f = flightNo(t); if (!f) return null;
  // "will AA100 be bumpy": look the flight up first (Airportia, free), then ask for its turbulence: no "where from? what time?" question back
  return { tool: 'get_flight_turbulence', args: {}, prep: async () => turbFromFlight(t, await mcpDirect('https://www.airportia.com/mcp', 'flight_status', { flight_number: f }, 12000)) };
};
function turbFromFlight(t, fs) { // Airportia's text → turbulence args (same scheduled time, on the day you asked about)
  const dep = String(fs).match(/\nDeparts [^\n]*?\(([A-Z]{3})\): scheduled \w{3} (\d{1,2}) (\w{3}) (\d{1,2}):(\d\d)/), arr = String(fs).match(/\nArrives [^\n]*?\(([A-Z]{3})\)/);
  if (!dep || !arr) throw new Error("couldn't find that flight's route");
  const now = new Date(), mo = MONTHS.indexOf(dep[3].toLowerCase().slice(0, 3)); let x = new Date(now.getFullYear(), mo, +dep[2], +dep[4], +dep[5]);
  if (x - now > 200 * 864e5) x.setFullYear(x.getFullYear() - 1); else if (now - x > 200 * 864e5) x.setFullYear(x.getFullYear() + 1);
  const day = dayOf(String(t).toLowerCase().replace(/\b(tmrw|tmr)\b/g, 'tomorrow'));
  if (day) x = new Date(day.getFullYear(), day.getMonth(), day.getDate(), x.getHours(), x.getMinutes());
  else if (/\b(landed|en-route|arriving in|departed)\b/i.test(fs) || x < now) x.setDate(x.getDate() + 1); // that one already left: the next one
  const p2 = n => String(n).padStart(2, '0');
  return { origin: dep[1], destination: arr[1], departure_local: `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}T${p2(x.getHours())}:${p2(x.getMinutes())}` };
}
CONNECTOR_CATALOG.find(c => c.name === 'Turbulence').format = t => {
  const s = String(t || '').trim(); if (!s || /^\s*[[{]/.test(s)) return '';
  const L = s.split('\n').filter(l => l.trim()); return '🌬️ Turbulence forecast: ' + L.slice(0, 12).join('\n') + (L.length > 12 ? '\n…' : '');
};
CONNECTOR_CATALOG.find(c => c.name === 'Used cars').guess = t => {
  const low = t.toLowerCase(), car = carOf(t), st = stateOf(t);
  if (/\bprice (drops?|cuts?)|\b(dropped|cut|lowered|slashed) (their |the )?prices?|\bgot cheaper\b|\bjust dropped\b/.test(low)) return { tool: 'price_drops', args: { near: carNear(t), limit: 6 } };
  const listWords = /\b(near|around|under|below|less than|cheaper than|up to|max|find|show|list|any|for sale|in stock|on (the )?lots?|deals?|cheapest|best|good)\b/;
  if (car && car.model && /\b(how much|what (do|does|are|is|'?s)|go(es)? for|worth|average|median|typical|usually|price (of|for|range)|cost|asking price)\b/.test(low) && !listWords.test(low)) return { tool: 'market_prices', args: { make: car.make, model: car.model, ...(st ? { state: st } : {}) } };
  const y = low.match(/\b(19[89]\d|20[0-3]\d)\b(\s*(\+|or (newer|later|up)|and (newer|up)))?/), money = low.match(/\b(?:under|below|less than|up to|max|cheaper than|no more than)\s*\$?\s*(\d{1,3}(?:,\d{3})?(?:\.\d+)?)\s*(k|grand|thousand)?\b/);
  const max = money ? Math.round(parseFloat(money[1].replace(/,/g, '')) * (money[2] || parseFloat(money[1].replace(/,/g, '')) < 300 ? 1000 : 1)) : 0;
  const body = (low.match(/\b(trucks?|pickups?|suvs?|minivans?|vans?|evs?|electric cars?|sedans?|convertibles?|hybrids?)\b/) || [])[1];
  const query = car ? `${car.make} ${car.model}`.trim() : body ? 'used ' + body : 'used cars';
  return { tool: 'search_listings', args: { query, near: carNear(t), ...(max ? { price_max: max } : {}), ...(y ? { year_min: +y[1], ...(y[2] ? {} : { year_max: +y[1] }) } : {}), limit: 6 } };
};
CONNECTOR_CATALOG.find(c => c.name === 'Used cars').format = t => {
  const s = String(t || '').replace(/\?ref=claude/g, '').replace(/&ref=claude/g, '').replace(/ \(id [a-z0-9]+\)/g, '').trim(); if (!s || /^\s*[[{]/.test(s)) return '';
  const L = s.split('\n').filter(l => l.trim()); return '🚘 ' + L.slice(0, 18).join('\n') + (L.length > 18 ? '\n…' : '');
};
CONNECTOR_CATALOG.find(c => c.name === 'PC error fixes').guess = t => ({ tool: 'explain_error', args: { error_text: clip(String(t).replace(/^(?:yo|hey|bro|omega)[, ]+/i, '').trim(), 2000) } });
CONNECTOR_CATALOG.find(c => c.name === 'PC error fixes').format = t => { // PlainError's markdown → a clean answer (its paid "Guided Fix" and toolkit ads are left out: OMEGA stays free)
  let s = String(t || '').trim(); if (!s || /^\s*[[{]/.test(s)) return '';
  const url = (s.match(/^Canonical URL: (https:\/\/plainerror\.com\/\S+)/m) || s.match(/^(https:\/\/plainerror\.com\/(?!search|toolkit)\S+)\s*$/m) || [])[1] || '';
  s = s.replace(/\n## (Still stuck\?|If (these|published) steps)[\s\S]*?(?=\n## |\nhttps:\/\/plainerror|\nSource:|$)/i, '\n').split('\n').filter(l => !/\$\d|guided fix|stripe|toolkit|runbooks|^status:|^canonical url:|^https?:\/\/\S+$|^source: plainerror/i.test(l.trim())).join('\n');
  s = s.replace(/^---[\s\S]*?---\s*/, '').replace(/^# (.+)$/m, '🛠️ **$1**').replace(/^## (.+)$/gm, '**$1**').replace(/^### (\d+)\. (.+)$/gm, '$1. **$2**').replace(/ \[safe\]$/gm, ' (safe)').replace(/ \[(changes|changes settings)\]$/gm, ' (changes a setting)').replace(/ \[dangerous\]$/gim, ' (⚠️ risky)').replace(/(?<![`\w])([A-Z]:\\[^\s,;)`]+(?: [A-Z][\w.]+\\[^\s,;)`]+)*)/g, '`$1`').replace(/\n{3,}/g, '\n\n').trim();
  s = s.split(/(`[^`\n]*`)/).map((x, i) => i % 2 ? x : x.replace(/(?<![\w\\])([\w.-]+\\[\w.\\-]+)/g, '`$1`')).join(''); // file names with \ in code style (no stray italics)
  if (!/\*\*/.test(s)) return '';
  return s + `\n\nFrom PlainError${url ? ` · [full guide](${url})` : ''}`;
};
CONNECTOR_CATALOG.find(c => c.name === 'Group links').guess = t => { // straight to the right maker when the message already has what it needs; else the brain fills it in (or asks)
  const low = t.toLowerCase(), money = (t.match(/\$\s?(\d+)|(\d+) ?(?:dollars|bucks)\b/i) || []), budget = money[1] || money[2] ? '$' + (money[1] || money[2]) : '';
  const titled = (re, def) => { const m = t.match(re); return m ? m[1].trim().replace(/\s+/g, ' ').slice(0, 80) : def; };
  if (/secret santa|white elephant|gift (exchange|swap)|name draw|draw(ing)? names|kris kringle/.test(low)) {
    const names = namesOf(t); if (names.length < 3) return null;
    const d = dayOf(t.replace(/\$\s?\d+/g, ''));
    return { tool: 'create_gift_exchange', args: { names, title: /white elephant/.test(low) ? 'White Elephant' : 'Secret Santa', ...(budget ? { budget } : {}), ...(d && /\b(on|for|exchange|party)\b.{0,20}\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}\/|tomorrow|mon|tue|wed|thu|fri|sat|sun)/i.test(t) ? { date: ymdOf(d) } : {}) } };
  }
  if (/split (the |a |our )?(bill|check|costs?|expenses?|tab|rent)|who owes|expense split/.test(low)) {
    const people = namesOf(t); if (people.length < 2) return null;
    return { tool: 'create_expense_split', args: { people, title: titled(/\b(?:for|from) (?:our |the |my )?((?:[a-z]+ ){0,2}(?:trip|dinner|vacation|weekend|house|party|getaway|road ?trip))\b/i, 'Split the bill') } };
  }
  if (/potluck|sign-?up sheet|who'?s bringing/.test(low)) {
    const d = dayOf(t); if (!d) return null;
    const title = /friendsgiving/.test(low) ? 'Friendsgiving' : /christmas|xmas/.test(low) ? 'Christmas potluck' : /new year/.test(low) ? "New Year's potluck" : 'Potluck';
    return { tool: 'create_potluck', args: { title, date: ymdOf(d) } };
  }
  if (/poll|when (works|is everyone free)|find a (time|day|date)/.test(low)) {
    const base = new Date();
    let days = [];
    if (/\bthis weekend\b/.test(low)) { const sat = dayOf('saturday'); days = [sat, new Date(sat.getTime() + 864e5)]; }
    else if (/\bnext weekend\b/.test(low)) { const sat = new Date(dayOf('saturday').getTime() + 7 * 864e5); days = [sat, new Date(sat.getTime() + 864e5)]; }
    else if (/\bnext week\b/.test(low)) { const mon = new Date(dayOf('monday').getTime() + (base.getDay() === 1 ? 7 * 864e5 : 0)); days = Array.from({ length: 7 }, (_, i) => new Date(mon.getTime() + i * 864e5)); }
    else if (/\bthis week\b/.test(low)) days = Array.from({ length: 7 - base.getDay() }, (_, i) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + i));
    else { const parts = t.split(/,|\bor\b|\band\b/).map(x => dayOf(x)).filter(Boolean); days = parts; }
    days = [...new Set(days.map(ymdOf))].sort(); if (!days.length) return null;
    return { tool: 'create_date_poll', args: { days, title: titled(/\bfor (?:our |the |my )?([a-z][a-z' ]{2,40}?)(?: this| next| on|,|$)/i, 'When works?') } };
  }
  if (/squares/.test(low)) { const m = t.match(/\b([A-Za-z]{3,}(?: [A-Za-z]{3,})?) (?:vs\.?|v\.?|versus|and) ([A-Za-z]{3,}(?: [A-Za-z]{3,})?)\b/); return { tool: 'create_squares', args: { title: /super ?bowl/.test(low) ? 'Super Bowl squares' : 'Football squares', ...(m ? { topTeam: m[1], sideTeam: m[2] } : {}) } }; }
  return null;
};
const giftLink = x => { const u = String(x.directStoreUrl || x.buyUrl || x.amazonUrl || ''); try { const r = new URL(u); if (/viglink\.com$/.test(r.hostname) && r.searchParams.get('u')) return r.searchParams.get('u'); if (/amazon\.com$/.test(r.hostname)) { r.searchParams.delete('tag'); return r.href; } return u; } catch (_) { return u; } }; // the store's own link, no tracking redirect
CONNECTOR_CATALOG.find(c => c.name === 'Gift ideas').structured = o => ({ query: o.query, maxPrice: o.maxPrice, ideas: (o.ideas || []).slice(0, 8).map(x => ({ title: x.title, price: x.price, softPrice: x.price == null ? x.softPrice : undefined, store: x.store, why: x.why && !/^At /.test(x.why) ? x.why : undefined, link: giftLink(x) })) });
CONNECTOR_CATALOG.find(c => c.name === 'Gift ideas').guess = t => ({ tool: 'find_gift_ideas', args: giftArgs(t) });
CONNECTOR_CATALOG.find(c => c.name === 'Gift ideas').format = t => {
  const o = jsonIn(t); if (!o || !Array.isArray(o.ideas)) return '';
  if (!o.ideas.length) return `🎀 No gift ideas matched "${o.query || ''}"${o.maxPrice ? ` under $${o.maxPrice}` : ''}. Try fewer words, like who it's for and one thing they like.`;
  const money = x => x.price != null ? '$' + (x.price < 100 ? x.price.toFixed(2).replace(/\.00$/, '') : Math.round(x.price)) : x.softPrice || '';
  const q = String(o.query || ''), head = !q || q === 'gift' ? 'Gift ideas' : q === 'stocking stuffers' ? 'Stocking stuffers' : /^(white elephant|secret santa|housewarming)$/.test(q) ? q[0].toUpperCase() + q.slice(1) + ' gift ideas' : 'Gift ideas ' + (/^for /.test(q) ? '' : 'for ') + q;
  return `🎀 ${head}${o.maxPrice ? ', under $' + o.maxPrice : ''} (prices right now, they can change):\n` + o.ideas.slice(0, 6).map(x => `• ${clip(String(x.title || '').replace(/\s+/g, ' ').trim(), 70)}: ${money(x)}${x.store ? ' at ' + x.store : ''}${x.link || giftLink(x) ? ' · ' + (x.link || giftLink(x)) : ''}`).join('\n');
};
CONNECTOR_CATALOG.find(c => c.name === 'Restaurants').guess = t => ({ tool: 'search', args: foodArgs(t) });
CONNECTOR_CATALOG.find(c => c.name === 'Restaurants').structured = o => ({ query: o.query, place: o.context, results: (o.results || []).slice(0, 8).map(x => ({ name: String(x.title || '').replace(/\s+[—-]\s+.*$/, ''), info: x.text, link: x.url })) });
CONNECTOR_CATALOG.find(c => c.name === 'Restaurants').format = t => {
  const o = jsonIn(t); if (!o || !Array.isArray(o.results)) return '';
  if (!o.results.length) return `🍽️ Foodeist didn't find places for "${o.query || ''}". Try the food and a city, like "best ramen in Torrance".`;
  const head = (o.query || 'Restaurants').replace(/^./, c => c.toUpperCase()), place = o.place || o.context;
  return `🍽️ ${head}${place ? ' · ' + String(place).replace(/, United States$/, '') : ''} (Foodeist ratings):\n` + o.results.slice(0, 6).map(x => { const name = x.name || String(x.title || '').replace(/\s+[—-]\s+.*$/, ''), link = x.link || x.url || ''; return `• ${name}: ${String(x.info || x.text || '').replace(/\s+/g, ' ').trim()}${/^https:\/\/foodeist\.com\//.test(link) ? ' · ' + link : ''}`; }).join('\n');
};
const GROUP_LABEL = { gift: ['Secret Santa', ' The names are already drawn, and nobody sees who got who, not even you: each person taps their own name to see theirs.'], potluck: ['potluck sign-up sheet', ' Guests tap the dishes they\'ll bring, so nothing doubles up.'], when: ['"When works?" poll', ' Everyone taps the days they\'re free and the best day shows on top.'], poll: ['"When works?" poll', ''], split: ['split-the-bill tab', ' Everyone adds what they paid and it shows who owes who.'], tab: ['split-the-bill tab', ''], registry: ['gift registry', ' Guests tap a gift to claim it, so nothing is bought twice.'], squares: ['football squares grid', ' Guests tap their own squares.'], golf: ['golf scorecard', ''] };
CONNECTOR_CATALOG.find(c => c.name === 'Group links').format = t => {
  const s = String(t || ''); const urls = s.match(/https:\/\/150ct\.com\/[^\s)"]+/g); if (!urls) return '';
  const guest = urls.find(u => !/#host=/.test(u)) || urls[0], host = urls.find(u => /#host=/.test(u));
  const kind = (guest.match(/150ct\.com\/([a-z]+)/) || [])[1] || '';
  const [what, how] = GROUP_LABEL[kind] || ['link', ''];
  return `Your **${what}** is ready.${how}\n\n- **Send this to the group:** ${guest}${host ? `\n- **Your private host link** (keep it to yourself, it lets you edit): ${host}` : ''}\n\nI only made the link. Nothing was sent to anyone.`;
};
CONNECTOR_CATALOG.find(c => c.name === 'OutfitMaker').guess = t => {
  const low = t.toLowerCase(), m = low.match(/\b(?:in|for) ((?:[a-z]+ ){0,2}[a-z]+)(?: (?:today|tomorrow|tonight))?[?.! ]*$/);
  const occ = /\bschool|class\b/.test(low) ? 'school' : /\bwork|job|office|interview\b/.test(low) ? 'work' : /\bdate\b/.test(low) ? 'date' : /\bparty|club|prom\b/.test(low) ? 'party' : /\bwedding|church|formal|funeral\b/.test(low) ? 'formal' : /\bfriends|hang ?out\b/.test(low) ? 'friends' : 'casual';
  const city = m && !/^(school|work|a date|my date|date|a party|the party|party|the club|prom|church|a wedding|today|tomorrow|tonight|the weather|weather|class|work tomorrow)$/.test(m[1]) ? m[1] : (profile.city || '');
  return { tool: 'what_to_wear_today', args: { ...(city ? { city } : {}), occasion: occ, day: /tomorrow/.test(low) ? 'tomorrow' : 'today' } };
};
CONNECTOR_CATALOG.find(c => c.name === 'OutfitMaker').format = t => {
  const s = String(t).trim(); if (!s || /^[{[]/.test(s)) return '';
  return '👕 ' + fOfC(s.replace(/\n*\(Outfits from clothes you actually own[^)]*\)\s*$/, '').trim());
};
const COIN_IDS = { bitcoin: 'bitcoin', btc: 'bitcoin', ethereum: 'ethereum', eth: 'ethereum', solana: 'solana', sol: 'solana', dogecoin: 'dogecoin', doge: 'dogecoin', xrp: 'ripple', ripple: 'ripple', cardano: 'cardano', ada: 'cardano', bnb: 'binancecoin', litecoin: 'litecoin', ltc: 'litecoin', shiba: 'shiba-inu', pepe: 'pepe', tron: 'tron', trx: 'tron', avalanche: 'avalanche-2', avax: 'avalanche-2', chainlink: 'chainlink', link: 'chainlink', sui: 'sui', polkadot: 'polkadot', dot: 'polkadot' };
const coinIds = t => [...new Set((t.toLowerCase().match(/[a-z]+/g) || []).map(w => COIN_IDS[w]).filter(Boolean))];
CONNECTOR_CATALOG.find(c => c.name === 'CoinGecko').guess = t => {
  const low = t.toLowerCase(), ids = coinIds(low);
  if (/news|headlines/.test(low)) return { tool: 'get-crypto-news', args: ids.length === 1 ? { coinId: ids[0], limit: 8 } : { limit: 8 } };
  if (ids.length >= 2 && /compare|vs\.?|versus|\bor\b/.test(low)) return { tool: 'compare-coins', args: { ids: ids.slice(0, 4) } };
  if (/gainers|losers|movers|pumping|mooning|going up|dumping/.test(low)) return { tool: 'get-top-gainers-losers', args: { duration: /\b(week|7 ?d)\b/.test(low) ? '7d' : /\b(hour|1 ?h)\b/.test(low) ? '1h' : '24h' } };
  if (/dominance|market/.test(low) && !/trending/.test(low)) return { tool: 'get-global-market', args: {} };
  return { tool: 'get-trending', args: {} };
};
CONNECTOR_CATALOG.find(c => c.name === 'CoinGecko').format = t => {
  const o = jsonIn(t); if (!o) return '';
  const usd = n => typeof n !== 'number' ? '?' : n >= 1e12 ? '$' + (n / 1e12).toFixed(2) + 'T' : n >= 1e9 ? '$' + (n / 1e9).toFixed(1) + 'B' : n >= 1 ? '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '$' + n.toPrecision(3);
  const pct = n => typeof n !== 'number' ? '' : (n >= 0 ? '+' : '') + n.toFixed(1) + '%';
  const coin = x => `• ${x.name} (${String(x.symbol || '').toUpperCase()}) ${usd(x.price ?? x.currentPrice)} ${pct(x.priceChangePercentage24h ?? x.changePct)}${x.marketCapRank ? ' · rank #' + x.marketCapRank : ''}`;
  if (Array.isArray(o.articles)) return o.articles.length ? '📰 Crypto news (CoinGecko):\n' + o.articles.slice(0, 8).map(a => `• ${a.title}${a.source ? ' (' + a.source + ')' : ''}${a.url ? ' · ' + a.url : ''}`).join('\n') : '';
  if (Array.isArray(o.topGainers)) return `🪙 Biggest crypto movers (${o.duration || '24h'}, CoinGecko):\nUp:\n` + o.topGainers.slice(0, 5).map(coin).join('\n') + (Array.isArray(o.topLosers) && o.topLosers.length ? '\nDown:\n' + o.topLosers.slice(0, 5).map(coin).join('\n') : '') + '\nSmall coins swing hard, so don\'t chase a pump.';
  if (o.totalMarketCapUsd) return `🪙 Crypto market right now (CoinGecko): total ${usd(o.totalMarketCapUsd)} (${pct(o.marketCapChangePercentage24hUsd)} in 24h), Bitcoin dominance ${o.btcDominancePct ? o.btcDominancePct.toFixed(1) + '%' : '?'}.\n` + (o.coins || []).slice(0, 5).map(coin).join('\n');
  if (Array.isArray(o.coins) && o.coins.length && o.coins[0].marketCap != null) return '🪙 Side by side (CoinGecko):\n' + o.coins.slice(0, 4).map(x => `• ${x.name}: ${usd(x.currentPrice)} · 24h ${pct(x.priceChangePercentage24h)} · 7d ${pct(x.priceChangePercentage7d)} · 30d ${pct(x.priceChangePercentage30d)} · market cap ${usd(x.marketCap)} (#${x.marketCapRank})`).join('\n');
  if (Array.isArray(o.coins) && o.coins.length) return '🔥 Trending coins today (CoinGecko):\n' + o.coins.slice(0, 8).map(coin).join('\n');
  return '';
};
CONNECTOR_CATALOG.find(c => c.name === 'AgentDeals').guess = t => {
  const q = cleanQuery(t).replace(/\b(what'?s|what is|whats|the|find|show|me|get|i want|i need|right now|now|today|currently|cheapest|best price( for| on| of)?|lowest price( for| on| of)?|prices? (of|for|on)|how much (is|are|does|do|for)( a| an| the)?|cost|costs|deals? (on|for)|best deals?|on sale|black friday|cyber monday|where (can|should|do|to) (i )?buy( a| an| the)?|compare prices( for| on)?|shopping for|worth buying|buy|a|an|some|new|please|bro|any|for|on|of|at)\b/gi, ' ').replace(/[?!.]+/g, ' ').replace(/\s+/g, ' ').trim();
  return q ? { tool: 'search_products', args: { query: q } } : { tool: 'get_deals', args: {} };
};
CONNECTOR_CATALOG.find(c => c.name === "What's Up In").guess = t => {
  const raw = rawPlace(t), city = (raw && (PLACE_ALIASES[raw.toLowerCase()] || raw)) || profile.city || 'Los Angeles';
  const now = new Date(), add = n => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  let from = '', to = '';
  if (/\btonight|today\b/i.test(t)) from = to = ymd(now); else if (/\btomorrow\b/i.test(t)) from = to = ymd(add(1));
  else if (/\bweekend\b/i.test(t)) { const sat = (6 - now.getDay() + 7) % 7 + (/next weekend/i.test(t) ? 7 : 0); from = ymd(add(now.getDay() === 0 && !/next/i.test(t) ? 0 : sat)); to = ymd(add(now.getDay() === 0 && !/next/i.test(t) ? 0 : sat + 1)); }
  const kind = (t.match(/\b(concerts?|comedy|stand-?up|festivals?|live music|jazz|hip.?hop|rap|dj|parties|party|nightlife|food|markets?|art|museums?|exhibits?|sports|kids|family|dance|theat(er|re)|movies?|film)\b/i) || [])[1];
  const args = { city }; if (from) Object.assign(args, { from, to });
  if (kind) args.query = kind.replace(/s$/i, '').replace(/stand-?up/i, 'comedy'); if (/\bfree\b/i.test(t)) args.free = true;
  return { tool: 'search_events', args };
};
// ---- connectors: talk to MCP servers over the internet (JSON-RPC) ----
let mcpId = 0; const mcpSid = {};
async function mcpRPC(c, method, params, notify) {
  const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
  if (!connOf(c).bare) h['MCP-Protocol-Version'] = '2025-06-18'; // some servers (Kiwi) only allow the basic headers from a browser
  if (c.token) h.Authorization = 'Bearer ' + c.token;
  if (mcpSid[c.id]) h['Mcp-Session-Id'] = mcpSid[c.id];
  const body = notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: ++mcpId, method, params };
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), connOf(c).ms || 30000); // 3.34.0: a slow-but-sure connector (PlainError writes new fixes in ~20-30 s) can ask for more time
  try {
    const go = () => fetch(c.url, { method: 'POST', headers: h, body: JSON.stringify(body), signal: ctl.signal });
    const r = await go().catch(e => { if (e instanceof TypeError) return sleep(900).then(go); throw e; }); // one retry: some servers miss the first browser check
    const sid = r.headers.get('mcp-session-id'); if (sid) mcpSid[c.id] = sid;
    if (notify) return null;
    if (r.status === 401 || r.status === 403) throw new Error('this connector needs a key (paste a token)');
    if (r.status >= 502 && r.status <= 504 && !notify && !c._retry) { c._retry = 1; try { await sleep(1200); return await mcpRPC(c, method, params); } finally { delete c._retry; } } // a busy server: try once more
    if (!r.ok) throw Object.assign(new Error('connector error ' + r.status), { status: r.status });
    const ct = r.headers.get('content-type') || ''; let msg = null;
    if (ct.includes('event-stream')) { for (const line of (await r.text()).split('\n')) if (line.startsWith('data:')) { try { const j = JSON.parse(line.slice(5)); if (j.id === body.id) msg = j; } catch (_) { } } }
    else msg = await r.json();
    if (!msg) throw new Error('the connector did not answer');
    if (msg.error) throw new Error(msg.error.message || 'connector error');
    return msg.result;
  } catch (e) { if (e.name === 'AbortError') throw new Error('the connector took too long'); if (e instanceof TypeError) throw new Error("couldn't reach it (it may not allow apps in a browser)"); throw e; }
  finally { clearTimeout(tm); }
}
async function mcpConnect(c) {
  delete mcpSid[c.id];
  await mcpRPC(c, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'OMEGA', version: VERSION } });
  if (!(c.id in mcpSid)) { mcpSid[c.id] = ''; if (!c.nosid) { c.nosid = 1; plugSave(); } } // connected, even when the server keeps no session
  else if (c.nosid) { delete c.nosid; plugSave(); } // 3.29.0: remember servers that keep no session (most free ones), so next time OMEGA can call them straight away
  await mcpRPC(c, 'notifications/initialized', {}, true).catch(() => { });
  const r = await mcpRPC(c, 'tools/list', {});
  c.tools = (r.tools || []).slice(0, 40).map(t => ({ name: t.name, description: clip(t.description || '', 400), schema: t.inputSchema || {}, ...(t.annotations && t.annotations.destructiveHint ? { risky: true } : {}) }));
  c.ok = Date.now(); return c;
}
async function mcpCall(c, name, args) {
  // 3.29.0: a server that keeps no session (most free ones) doesn't need the 3-step hello (initialize, initialized, tools/list) before every first call after OMEGA opens: call it straight away (1 trip instead of 4); if that fails, say hello properly and try again
  let fast = false;
  if (!(c.id in mcpSid)) { if (c.nosid && !c.bridge && c.tools && c.tools.length) { fast = true; mcpSid[c.id] = ''; if (Date.now() - (c.ok || 0) > 864e5) setTimeout(() => mcpConnect(c).then(() => plugSave(), () => { }), 4000); /* refresh its tool list once a day, in the background */ } else await mcpConnect(c); }
  let r;
  try { r = await mcpRPC(c, 'tools/call', { name, arguments: args || {} }); if (fast && r && r.isError && /unknown tool|not found|not initiali[sz]ed/i.test(JSON.stringify(r.content || ''))) throw new Error('session'); }
  catch (e) { if ((fast && !/took too long/.test(e.message)) || e.status === 400 || e.status === 404 || /session|initiali[sz]/i.test(e.message)) { await mcpConnect(c); r = await mcpRPC(c, 'tools/call', { name, arguments: args || {} }); } else throw e; }
  const sc = connOf(c).structured && r.structuredContent && !r.isError ? connOf(c).structured(r.structuredContent) : null; // 3.33.0: a few connectors send tidy data next to their text: use it (smaller and exact)
  const out = sc ? JSON.stringify(sc) : (r.content || []).map(p => p.type === 'text' ? p.text : p.type === 'resource' && p.resource ? p.resource.text || '' : '').map(x => squeezeJSON(x, connOf(c).drop)).join('\n'); // squeeze JSON so more results fit
  if (r.isError) throw new Error(clip(out || 'the tool failed', 120));
  return out;
}
// tool results are often pretty-printed JSON (sometimes after a line of text): make it compact and drop fields we don't need
function squeezeJSON(x, drop) {
  const i = x.trim().startsWith('{') || x.trim().startsWith('[') ? -1 : x.indexOf('\n{');
  try { const j = JSON.parse(i < 0 ? x : x.slice(i + 1)); const walk = o => { if (!o || typeof o !== 'object') return o; if (Array.isArray(o)) return o.map(walk); for (const k of Object.keys(o)) { if ((drop || []).includes(k)) { delete o[k]; continue; } if (typeof o[k] === 'string' && /^\s*[[{]/.test(o[k])) try { o[k] = JSON.parse(o[k]); } catch (_) { } o[k] = walk(o[k]); } return o; }; walk(j); const pre = i < 0 ? '' : x.slice(0, i).trim(); return (pre && !(drop || []).some(k => pre.includes(k)) ? pre + '\n' : '') + JSON.stringify(j); } catch (_) { return x; }
}
const shortSchema = s => { const p = (s && s.properties) || {}; const o = {}; for (const [k, v] of Object.entries(p).slice(0, 8)) o[k] = clip((v.type || 'any') + (v.description ? ': ' + v.description : ''), 90); return { args: o, required: (s && s.required) || [] }; };
// ---- your own plug-ins: a web address with {q} ----
async function runCustom(p, q) {
  const url = p.url.replace(/\{q\}/g, encodeURIComponent(q)); const raw = await fetchT(url, { type: 'text', ms: 12000 });
  let text = raw; try { text = JSON.stringify(JSON.parse(raw)).slice(0, 4000); } catch (_) { text = clip(htmlText(raw), 4000); }
  return { label: p.name, text: `${p.name.toUpperCase()} (your plug-in, from ${new URL(url).hostname}):\n${text}`, sources: [{ title: p.name, url }] };
}
// ---- deciding which plug-ins to use for a message ----
// built-in plug-ins: fast word matching. Your own plug-ins and connectors: the cloud brain picks (one quick call).
function webConnectorTools(qtext) { // e.g. Exa: searched together with OMEGA's own web search
  return plugSettings().conn.filter(c => c.web).map(c => { const t = (c.tools || []).find(t => /search/i.test(t.name)) || { name: 'web_search_exa' }; return ['conn:' + c.id, async () => ({ label: c.name, text: `${c.name.toUpperCase()} WEB SEARCH for "${clip(cleanQuery(qtext), 80)}":\n` + clip(await Promise.race([mcpCall(c, t.name, { query: clip(cleanQuery(qtext), 200), numResults: 5 }), sleep(14000).then(() => { throw new Error('took too long'); })]), 5000), sources: [{ title: c.name + ' search', url: 'https://exa.ai/search?q=' + encodeURIComponent(cleanQuery(qtext)) }] }), `${connOf(c).icon || '🔎'} Searching with ${c.name}`]; });
}
function catalogTools(text, qtext) {
  const P = plugSettings();
  const on = PLUGINS.filter(p => P.on.includes(p.id)), direct = on.filter(p => p.when.test(text));
  const list = direct.length ? direct : on.filter(p => p.when.test(qtext)); // a plug-in that fits what you typed wins over one that only fits the rewritten follow-up
  return list.map(p => { const use = p.when.test(text) ? text : qtext; return ['plug:' + p.id, () => p.run(use), `${p.icon} Using ${p.name}`]; });
}
async function routedTools(text, qtext, ui) {
  const P = plugSettings(), cands = [];
  for (const p of P.custom) cands.push({ id: 'p:' + p.id, label: p.name, line: `${p.name}: ${p.desc || 'no description'} | args {"q":"search words"}`, run: a => runCustom(p, a.q || cleanQuery(qtext)) });
  for (const c of P.conn.filter(c => !c.web && !c.bridge)) for (const t of (c.tools || []).filter(t => !(connOf(c).hide && connOf(c).hide.test(t.name)))) cands.push({ id: `c:${c.id}:${t.name}`, label: `${c.name} (${t.name})`, when: connOf(c).when, line: `${c.name} → ${t.name}: ${t.description} | ${JSON.stringify(shortSchema(t.schema))}`, run: async a0 => { const sc = t.schema || {}, d = Object.entries(connOf(c).defaults || {}).filter(([k]) => sc.additionalProperties !== false || k in (sc.properties || {})); const a = Object.assign(Object.fromEntries(d), a0); /* strict tools refuse extra fields */ const raw = await mcpCall(c, t.name, a); let plain = ''; try { plain = connOf(c).format ? connOf(c).format(raw) : ''; } catch (_) { } return ({ label: c.name, text: `${c.name.toUpperCase()} CONNECTOR, tool ${t.name}:\n` + clip(raw, connOf(c).max || 6000), plain: plain || undefined, ...(connOf(c).final && plain ? { answer: plain, final: true } : {}), sources: [{ title: c.name, url: c.url.replace(/\/mcp\/?$/, '') }] }); } });
  if (!cands.length) return [];
  // only ask the brain when the message actually sounds like one of these tools (fast: most messages skip this)
  const words = new Set((text.toLowerCase().match(/[a-z0-9][a-z0-9_-]{2,}/g) || []).filter(w => !PAST_STOP.has(w) && !STOPW.has(w)));
  if (/\b[\w.-]+\/[\w.-]+\b/.test(text)) words.add('repository').add('github');
  const fits = c => { if (c.when && c.when.test(text)) return 9; const desc = (c.label + ' ' + c.line).toLowerCase(); if (desc.includes(c.label.toLowerCase().split(/[\s(]/)[0]) && text.toLowerCase().includes(c.label.toLowerCase().split(/[\s(]/)[0])) return 9; let n = 0; for (const w of words) if (w.length >= 4 && desc.includes(w.replace(/s$/, ''))) n++; return n; };
  const scored = cands.map(c => [c, fits(c)]).filter(([, s]) => s >= 2);
  if (!scored.length) return [];
  if (ui) step(ui, '🧩 Picking the right plug-in');
  if (!cloudOn()) { // no cloud brain: only your own plug-ins, when their name is in the message
    return cands.filter(c => c.id.startsWith('p:') && new RegExp('\\b' + c.label.split(/\s+/)[0].replace(/[^\w]/g, '') + '\\b', 'i').test(text)).slice(0, 2).map(c => [c.id, () => c.run({ q: cleanQuery(qtext) }), `🧩 Using ${c.label}`]);
  }
  const offer = scored.sort((x, y) => y[1] - x[1]).slice(0, 8).map(([c]) => c);
  const strong = [...new Set(offer.filter(c => c.when && c.when.test(text)).map(c => c.label.split(' (')[0]))].slice(0, 2);
  const sys = 'You decide which of the user\'s tools (if any) would really help answer their latest message. Only pick a tool when it clearly fits; most messages need none. Fill in the args from the message. ' + `Today is ${new Date().toLocaleDateString('en-CA')} (${new Date().toLocaleDateString('en-US', { weekday: 'long' })}); turn words like "next weekend" or "in December" into real future dates in the format each tool asks for.${profile.city ? ` The user lives in ${profile.city} (use it when they don't say where they leave from).` : ''}` + '\nTools (id | what it does | args):\n' + offer.map((c, i) => `${i + 1}. ${c.id} | ${c.line}`).join('\n') + (strong.length ? `\nThis message clearly asks for: ${strong.join(', ')}. Call it, filling missing details with sensible defaults (1 adult, the dates they gave, their home city) instead of skipping it.` : '') + '\nReply with JSON only: {"calls":[{"id":"...","args":{}}]} with at most 2 calls, or {"calls":[]}';
  const prev = prevUserText();
  const o = { maxTokens: 300, temperature: 0, bg: true, onText: () => { } };
  const ask1 = async () => { // one try: the calls the brain picked ([] = it picked none, null = it was busy or broken)
    let out = '';
    try { out = await Promise.race([cloudChat([{ role: 'system', content: sys }, { role: 'user', content: (prev ? `(Earlier: ${clip(prev, 200)})\n` : '') + clip(text, 1200) }], o), sleep(30000).then(() => '')]); } catch (_) { return null; }
    const j = thinkStrip(out || '').match(/\{[\s\S]*\}/); if (!j) return null;
    let r; try { r = JSON.parse(j[0]); } catch (_) { return null; }
    return (Array.isArray(r.calls) ? r.calls : []).filter(x => x && cands.some(c => c.id === x.id)).slice(0, 2);
  };
  // clearly asked for a simple connector (GTA 6, what to wear...): go straight there, no extra "which tool?" brain call (one less wait)
  const directs = strong.map(n => P.conn.find(x => x.name === n)).filter(c => c && connOf(c).direct && connOf(c).guess);
  if (directs.length && directs.length === strong.length) {
    const g = []; for (const c of directs) { const gu = connOf(c).guess(text), cd = gu && cands.find(x => x.id === `c:${c.id}:${gu.tool}`); if (cd) g.push([cd, gu.args, gu.prep]); }
    if (g.length) return g.map(([c, a, prep]) => [c.id, async () => c.run(prep ? await prep() : a || {}), `🧩 Using ${c.label}`]);
  }
  let picked = await ask1();
  for (let i = 0; !picked && strong.length && i < 2 && !stopFlag; i++) { if (ui) step(ui, '🧩 Asking again (the free brain was busy)'); await sleep(2500 + i * 2500); cloudCoolUntil = 0; picked = await ask1(); } // you clearly asked for it: don't give up after one busy answer
  if ((!picked || !picked.length) && strong.length) { // you clearly asked for it but the brain didn't pick: go straight there with a simple guess
    const g = []; for (const n of strong) { const c = P.conn.find(x => x.name === n), gu = c && connOf(c).guess && connOf(c).guess(text), cd = gu && cands.find(x => x.id === `c:${c.id}:${gu.tool}`); if (cd) g.push({ id: cd.id, args: gu.args, prep: gu.prep }); }
    if (g.length) picked = g;
  }
  return (picked || []).map(x => { const c = cands.find(c => c.id === x.id); return [c.id, async () => c.run(x.prep ? await x.prep() : x.args && typeof x.args === 'object' ? x.args : {}), `🧩 Using ${c.label}`]; });
}
// ---- the Plug-ins screen ----
function renderPlugins() {
  const P = plugSettings(), row = (ic, name, desc, ctl, extra = '') => `<div class="plugrow" data-find="${esc((name + ' ' + desc).toLowerCase())}"><span class="pic">${ic}</span><span class="ptx"><b>${esc(name)}</b><span>${esc(desc)}</span></span>${ctl}${extra}</div>`;
  $('#plugBuiltin').innerHTML = BUILTINS.map(([k, ic, n, d]) => `<label class="plugrow"><span class="pic">${ic}</span><span class="ptx"><b>${esc(n)}</b><span>${esc(d)}</span></span><input type="checkbox" data-tool="${k}" ${settings.toolsOff[k] ? '' : 'checked'}></label>`).join('');
  // On: everything you have, each with a switch (plug-ins) or Remove (connectors and your own)
  const mine = PLUGINS.filter(p => P.on.includes(p.id)).map(p => row(p.icon, p.name, p.desc, `<input type="checkbox" data-plug="${p.id}" checked aria-label="${esc(p.name)} on">`).replace('<div class="plugrow"', '<label class="plugrow"').replace(/<\/div>$/, '</label>'))
    .concat(P.conn.map((c, i) => row(connOf(c).icon || '🔌', c.name, c.err ? 'Not working: ' + clip(c.err, 60) : connOf(c).desc || `${(c.tools || []).length} tools`, `<button type="button" class="ghost" data-delconn="${i}">Remove</button>`)))
    .concat(P.custom.map((p, i) => row('🧩', p.name, clip(p.desc || p.url, 90), `<button type="button" class="ghost" data-delcustom="${i}">Remove</button>`)));
  $('#plugMine').innerHTML = mine.join(''); $('#mineHd').hidden = !mine.length;
  // Add more: plug-ins that are off + connectors you don't have yet, in one list
  $('#plugCatalog').innerHTML = PLUGINS.filter(p => !P.on.includes(p.id)).map(p => row(p.icon, p.name, p.desc, `<button type="button" class="primary" data-plug="${p.id}">Add</button>`)).join('');
  $('#connCatalog').innerHTML = CONNECTOR_CATALOG.map((c, i) => P.conn.some(x => x.name === c.name) ? '' : row(c.icon, c.name, c.desc + (c.needsKey && !c.bridge ? ' · needs your free key' : ''), `<button type="button" class="primary" data-addconn="${i}">Add</button>`,
    c.needsKey ? `<div class="keybox" hidden><p>${esc(c.needsKey)}</p><div class="keyin"><input type="${c.manual ? 'url' : 'password'}" placeholder="${c.bridge ? 'Paste the pairing link' : c.manual ? 'Paste the address' : 'Paste your key'}" autocomplete="off" spellcheck="false"><button type="button" class="primary" data-keygo="${i}">Connect</button></div></div>` : '')).join('');
  $('#moreHd').hidden = !$('#plugCatalog').children.length && !$('#connCatalog').children.length;
  const sb = $('#plugSearch'); if (sb && sb.value) filterPlugins();
  renderAgent();
  $('#plugCount').textContent = P.on.length + P.custom.length + P.conn.length ? `${P.on.length + P.custom.length + P.conn.length} on` : '';
}
function filterPlugins() {
  const q = ($('#plugSearch').value || '').trim().toLowerCase(); let n = 0;
  document.querySelectorAll('#plugMine .plugrow, #plugMore .plugrow').forEach(r => { const show = !q || q.split(/\s+/).every(w => (r.dataset.find || '').includes(w)); r.hidden = !show; if (show) n++; });
  $('#noMatch').hidden = !q || n > 0;
  $('#mineHd').hidden = !$('#plugMine').querySelector('.plugrow:not([hidden])');
  $('#moreHd').hidden = !$('#plugMore').querySelector('.plugrow:not([hidden])');
}
async function addConnector(c, msgEl) {
  const P = plugSettings();
  let url = c.url, token = c.token || ''; const cat = connOf(c);
  if (/\{key\}/.test(url)) { if (!token) { msgEl.textContent = '🔑 Paste your key in the Token box first.'; return; } url = url.replace('{key}', encodeURIComponent(token)); token = ''; }
  else if (token && cat.keyUrl) url = cat.keyUrl;
  const item = { id: 'c' + Date.now().toString(36), name: c.name || new URL(url).hostname, url, token, tools: [], web: !!cat.web, ...(c.bridge || cat.bridge ? { bridge: true } : {}) };
  if (item.bridge) P.conn = P.conn.filter(x => !x.bridge); // one PC at a time: a new pairing replaces the old one
  msgEl.textContent = `Connecting to ${item.name}…`; let ok = false;
  try { await mcpConnect(item); item.err = ''; P.conn.push(item); plugSave(); msgEl.textContent = item.bridge ? `✅ Connected to your PC (${item.tools.length} tools). Ask "what files are in my OMEGA folder on my PC". OMEGA asks you before every action.` : `✅ Connected to ${item.name}: ${item.tools.length} tools. Just ask OMEGA and it will use them when they fit.`; ok = true; }
  catch (e) { msgEl.textContent = `Couldn't connect to ${item.name}: ${e.message}`; }
  renderPlugins(); return ok;
}
// 3.31.0: a small "PC status" line under My PC: is the bridge reachable, its version, browser add-on on/off, allowed folders
let pcStatAt = 0;
async function pcStatusLine(c) {
  const el = $('#pcStatus'); if (!el) return;
  if (Date.now() - pcStatAt < 15000 && el.textContent) return; pcStatAt = Date.now();
  el.textContent = 'Checking your PC…';
  try {
    const r = await mcpRPC(c, 'omega/status', {});
    const n = (r.folders || []).length;
    el.textContent = r.paused ? `Your PC is paused (Stop everything was used). Restart OMEGA Bridge on the PC to use it again. Bridge ${r.version || '?'}.`
      : `Connected · OMEGA Bridge ${r.version || '?'} · browser add-on ${r.browser ? 'on' : 'off'} · ${n} allowed folder${n === 1 ? '' : 's'}`;
  } catch (e) { el.textContent = "Can't reach your PC right now. Is the OMEGA Bridge window open on it?"; pcStatAt = 0; }
}
function renderAgent() {
  settings.allow = settings.allow || {};
  $('#agentOn').checked = settings.agent !== false;
  const al = Object.entries(settings.allow);
  $('#agentAllow').innerHTML = al.length ? al.map(([k, t]) => `<div class="plugrow"><span class="pic">✓</span><span class="ptx"><b>Always allowed</b><span>${esc(t)}</span></span><button type="button" data-unallow="${esc(k)}">Remove</button></div>`).join('') : '<p class="hint">Nothing is always-allowed. OMEGA will ask every time.</p>';
  const pc = plugSettings().conn.find(c => c.bridge); $('#pcBox').hidden = !pc;
  if (pc) pcStatusLine(pc);
  renderWatches();
  const L = store.get('agentLog', []).slice(-20).reverse();
  $('#agentLog').innerHTML = L.length ? L.map(x => `<li>${esc(new Date(x.t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}: ${esc(x.what)} · <b>${esc(x.result)}</b></li>`).join('') : '<li>Nothing yet.</li>';
}
function wirePlugins() {
  $('#agentOn').onchange = e => { settings.agent = e.target.checked; plugSave(); };
  $('#agentAllow').onclick = e => { const b = e.target.closest('[data-unallow]'); if (!b) return; delete settings.allow[b.dataset.unallow]; plugSave(); renderAgent(); };
  $('#agentClear').onclick = () => { store.set('agentLog', []); renderAgent(); };
  $('#pcStop').onclick = () => bridgeStopAll($('#pcMsg'));
  $('#pcLog').onclick = async () => { const c = bridgeConn(); if (!c) return; $('#pcMsg').textContent = 'Asking your PC…'; try { const r = await mcpRPC(c, 'omega/log', {}); $('#pcMsg').textContent = ''; $('#pcLogList').innerHTML = (r.lines || []).slice(-25).reverse().map(l => `<li>${esc(l)}</li>`).join('') || '<li>Nothing yet.</li>'; } catch (e) { $('#pcMsg').textContent = `Couldn't reach your PC (${clip(e.message, 60)}).`; } };
  $('#openPlug').onclick = () => { $('#connMsg').textContent = ''; $('#plugSearch').value = ''; openSheet('#plugSheet'); renderPlugins(); };
  $('#plugBuiltin').onchange = e => { const k = e.target.dataset.tool; if (!k) return; settings.toolsOff[k] = !e.target.checked; plugSave(); };
  const togglePlug = id => { const P = plugSettings(); P.on = P.on.includes(id) ? P.on.filter(x => x !== id) : [...P.on, id]; plugSave(); };
  $('#plugCatalog').onclick = e => { const b = e.target.closest('[data-plug]'); if (!b) return; togglePlug(b.dataset.plug); const p = PLUGINS.find(x => x.id === b.dataset.plug); $('#connMsg').textContent = `✅ ${p.name} is on. Just ask normally.`; renderPlugins(); };
  $('#plugMine').addEventListener('change', e => { const id = e.target.dataset.plug; if (!id) return; togglePlug(id); setTimeout(renderPlugins, 250); }); // the switch slides off, then the row moves to "Add more"
  $('#plugSearch').oninput = filterPlugins;
  $('#addCustom').onclick = () => {
    const name = $('#cName').value.trim(), url = $('#cUrl').value.trim(), desc = $('#cDesc').value.trim();
    if (!name || !/^https:\/\//i.test(url)) { $('#customMsg').textContent = 'Give it a name and a web address starting with https://'; return; }
    plugSettings().custom.push({ id: 'p' + Date.now().toString(36), name: name.slice(0, 40), url: /\{q\}/.test(url) ? url : url + (url.includes('?') ? '&' : '?') + 'q={q}', desc: desc.slice(0, 200) });
    plugSave(); $('#cName').value = $('#cUrl').value = $('#cDesc').value = ''; $('#customMsg').textContent = `✅ Added ${name}. OMEGA will use it when your message fits "${clip(desc || name, 60)}".`; renderPlugins();
  };
  $('#connCatalog').onclick = e => {
    const g = e.target.closest('[data-keygo]');
    if (g) { const c = CONNECTOR_CATALOG[+g.dataset.keygo], v = g.previousElementSibling.value.trim(); if (!v) { $('#connMsg').textContent = c.bridge ? 'Paste the pairing link from your PC first.' : c.manual ? 'Paste the address first.' : '🔑 Paste your key first.'; return; } if (c.bridge) { const pc = bridgePairing(v); if (!pc) { $('#connMsg').textContent = 'That is not an OMEGA Bridge pairing link. Copy the whole link from the black window on your PC.'; return; } addConnector(pc, $('#connMsg')); return; } if (c.manual && !/^https:\/\//i.test(v)) { $('#connMsg').textContent = 'The address starts with https://'; return; } addConnector(c.manual ? { name: c.name, url: v } : { ...c, token: v }, $('#connMsg')); return; }
    const b = e.target.closest('[data-addconn]'); if (!b) return; const c = CONNECTOR_CATALOG[+b.dataset.addconn];
    if (c.needsKey) { const kb = b.closest('.plugrow').querySelector('.keybox'); kb.hidden = !kb.hidden; if (!kb.hidden) kb.querySelector('input').focus(); $('#connName').value = c.name; $('#connUrl').value = c.url; $('#connMsg').textContent = ''; return; }
    addConnector(c, $('#connMsg'));
  };
  $('#addConn').onclick = () => { const url = $('#connUrl').value.trim(); if (!/^https:\/\//i.test(url)) { $('#connMsg').textContent = 'Paste the connector address (it starts with https://)'; return; } addConnector({ name: $('#connName').value.trim(), url, token: $('#connToken').value.trim() }, $('#connMsg')).then(() => { $('#connUrl').value = $('#connName').value = $('#connToken').value = ''; }); };
  $('#plugMine').onclick = async e => {
    const P = plugSettings(), d = e.target.closest('[data-delconn]'), dc = e.target.closest('[data-delcustom]');
    if (d) { const c = P.conn[+d.dataset.delconn]; P.conn.splice(+d.dataset.delconn, 1); plugSave(); $('#connMsg').textContent = `Removed ${c.name}.`; renderPlugins(); return; }
    if (dc) { P.custom.splice(+dc.dataset.delcustom, 1); plugSave(); renderPlugins(); }
  };
}
// 3.33.0: weather words inside a poem, playlist, picture, science or language question ("a haiku about a sunny beach", "explain how rain forms",
// "how do you say snow in french") don't need today's forecast: skip the 2 weather lookups and the extra forecast text in the prompt.
// A real weather ask still gets it ("should i bring an umbrella today", "will it rain tomorrow", "write a poem about today's weather").
const WX_NOT_LIVE = t => /\b(poem|haiku|song|story|stories|lyrics|playlist|essay|limerick|rap|joke|riddle|draw|drawing|picture|image|painting|wallpaper|describe|explain|why (do|does|is|are|did)|how (do|does|did) (it|they|you|we|a|the)? ?(form|happen|work|make|get)|how is .{1,30} (formed|made)|what (causes|makes|creates)|forms?\b|formed|science|in (spanish|french|german|italian|japanese|chinese|korean|portuguese|arabic|hindi|russian)|how do you say|translate|word for|synonyms?|meaning of|define|definition|spell)\b/.test(t) && !/\b(today|tonight|tomorrow|tmrw|this (morning|afternoon|evening|week|weekend)|right now|now|currently|forecast|outside|should i (bring|wear|take)|do i need|will it|is it going to|gonna (rain|snow)|(mon|tues|wednes|thurs|fri|satur|sun)day)\b/.test(t);
function decideTools(text) {
  const t = text.toLowerCase(), tools = [];
  let url = siteURL(text);
  if (!url && chat && chat.lastPage && PAGE_FOLLOW.test(text)) url = chat.lastPage; // follow-up about the page we just read
  if (url && toolOn('read')) { const h = hostOf(url) || 'the page'; if (PIC_ASK.test(text)) tools.push(['pics', () => toolLookPics(url), `🖼 Looking at the pictures on ${h}`]); else tools.push(['read', () => toolRead(url).then(v => ({ ...v, text: v.text + `\n\n(You opened ${h} just now for the user: you CAN read websites. Tell them what is on the page right now, the main headlines or sections first, in a short list, and answer anything they asked about it. Never say you can't open or browse websites.)` })), `📖 Reading ${h}`]); }
  if (/^(please\s+)?(do (some )?)?(deep\s+)?(research|deep dive)\b/.test(t) && t.split(/\s+/).length >= 2) return [['research', () => toolResearch(text)]];
  if (isClockQuestion(t)) tools.push(['time', () => toolTime(text)]);
  if (/\b(weather|temperature|forecast|rain(ing|y)?|snow(ing|y)?|humid|humidity|how hot|how cold|degrees outside|sunny|cloudy|windy|thunderstorms?|umbrella|jacket)\b/.test(t) && !/\b(song|album|lyrics|movie|film|band|rapper|track)\b/.test(t) && !WX_NOT_LIVE(t) || /\b(outside|outdoors?|beach|park|hike|bbq|barbecue|pour concrete|roofing|paint the)\b/.test(t) && /\b(today|tomorrow|tonight|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday|this week)\b/.test(t)) tools.push(['weather', () => toolWeather(text)]);
  if (/\b(bitcoin|btc|ethereum|eth|crypto|solana|dogecoin|doge|xrp|cardano|litecoin|shiba|pepe)\b/.test(t) && /\b(price|worth|cost|how much|value|at|today|now|up|down)\b/.test(t)) tools.push(['crypto', () => toolCrypto(text)]);
  if (currencyPair(text)) tools.push(['currency', () => toolCurrency(text)]);
  if (stockSymbols(text).length && !/\b(make|build|code|create|design)\b/.test(t)) tools.push(['stocks', () => toolStock(text)]);
  const team = findTeam(text);
  if (team && !/\b(news|trade|rumou?rs?|injur(y|ies|ed)|signs?|signed|draft|make|build|code|create|design|draw)\b/.test(t)) return [...tools, ['sports', () => toolSports(text).catch(() => toolNews(text))]]; // exact scores and next game from ESPN
  if (/\b(news|headlines?|what'?s happening|what happened)\b/.test(t)) tools.push(['news', () => toolNews(text)]);
  // asking OMEGA to make/build/write something: answer with its own work, don't search the web (unless asked to search)
  const build = /\b(make|build|write|create|code|program|generate|design|draw|develop)\b/.test(t) && !/\b(search|look up|google|news|latest|price)\b/.test(t);
  // questions about the user themselves are answered from memory, not the web
  const personal = /\b(my name|my city|my business|my job|my age|my birthday|about me|who am i|do you (know|remember) (me|my)|what do you know about me|my favorite|my girlfriend|my boyfriend|my wife|my husband|my mom|my dad|my kids?)\b/.test(t) || /\b(when|what|where|how|who) (do|did|am|was|should) i\b.*\bmy\b/.test(t) || /\b(what|how) should i\b|\bshould i\b|\bwhat do you think\b|\badvice\b/.test(t) && !/\b(weather|rain|news|price|buy|stock|crypto)\b/.test(t);
  if (!tools.length && !url && !build && !personal) {
    const words = t.split(/\s+/).filter(Boolean).length;
    const live = /\b(today|tonight|yesterday|tomorrow|this (week|weekend|month|year)|right now|currently|current|latest|recent|newest|new|upcoming|202[4-9]|price|prices|cost|how much|who won|score|scores|how did|game (last night|tonight|today|yesterday)|release date|released|open now|hours|near me|stock|search|look up|google|out yet|is .+ out|when do|when are|when'?s|next game|play next|plays next|playing next|schedule|tonight'?s game|come out|comes out|coming out|release|drops?|launch(es|ing)?|premieres?|what day|what time|who is|who's|what is|what's|when is|when does|when did|where is|is .+ still|did .+ (die|win|lose)|ceo of|president|election|update|who (wrote|painted|invented|discovered|founded|directed|sang|created|built|made|starred|plays|played)|plot of|summary of|history of|biography|tell me about (?!yourself|you\b|me\b))\b/.test(t);
    const casual = /^(hi|hey|yo|sup|wassup|thanks|thank you|ok|okay|lol|lmao|bet|cool|nice|good (morning|night|afternoon))\b/.test(t) && words <= 5;
    const sports = /\b(won|win|score|scores|beat|lost|game|games|match|fight|final|play|plays|playing|schedule)\b/.test(t) && !/\b(video ?games?|ps5|xbox|switch|steam|gta|coming out|come out|release|released)\b/.test(t);
    // sports: latest news only (web results often show older games); web search only if no news is found
    const schedule = sports && /\b(what time|when|start|starts|kick ?off|tip ?off|tonight|schedule|next|channel|watch)\b/.test(t);
    if (live && !casual && words >= 2) {
      if (schedule) { tools.push(['news', () => toolNews(text)]); tools.push(['web', () => toolWeb(text)]); } // game times are often only on the web
      else tools.push(sports ? ['news', () => toolNews(text).catch(() => toolWeb(text))] : ['web', () => toolWeb(text)]);
    }
  }
  return tools;
}

// ---------------- brain ----------------
const modelOf = key => MODELS.find(m => m.key === key) || VISION.find(m => m.key === key) || MODELS[0];
async function gpuCheck() {
  if (!('gpu' in navigator) || !navigator.gpu) return { ok: false, why: 'No WebGPU in this browser.' };
  try {
    const a = await navigator.gpu.requestAdapter();
    if (!a) return { ok: false, why: 'The graphics chip is not available right now.' };
    hasF16 = a.features && a.features.has('shader-f16');
    return { ok: true, f16: hasF16 };
  } catch (e) { return { ok: false, why: 'WebGPU error: ' + e.message }; }
}
function wasmCheck() { try { return typeof WebAssembly === 'object' && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); } catch (e) { return false; } }
async function getWebLLM() { if (!webllm) webllm = await import(WEBLLM_URL); return webllm; }
async function getWllama() { if (!wllamaMod) wllamaMod = await import(WLLAMA_URL); return wllamaMod; }
function modelId(m) { return hasF16 === false ? m.f32 : m.f16; }
async function isCached(m) {
  try {
    if (m.engine === 'cpu') { const { Wllama } = await getWllama(); const w = new Wllama({ default: WLLAMA_WASM }, { suppressNativeLog: true, allowOffline: true }); const list = await w.cacheManager.list(); const has = f => list.some(e => (e.metadata && e.metadata.originalURL || e.name || '').includes(f)); return has(m.file) && (!m.mmproj || has(m.mmproj)); }
    const g = await gpuCheck(); if (!g.ok) return false; const w = await getWebLLM(); return await w.hasModelInCache(modelId(m));
  } catch (e) { return false; }
}
function setStatus(t) { const s = $('#brainStatus'); s.textContent = t || ''; s.hidden = !t; }

// Each engine is wrapped in the same small interface: chat(), stop(), unload()
// ---------------- device detection: pick the best brain and settings for this phone / tablet / computer ----------------
let deviceCache = null;
const sizeText = mb => mb >= 1000 ? (mb / 1000).toFixed(1) + ' GB' : mb + ' MB';
const kindWord = k => k === 'Computer' ? 'computer' : k.replace(/^Android /, 'Android ');
async function detectDevice() {
  if (deviceCache) return deviceCache;
  const cores = navigator.hardwareConcurrency || 1, memGB = navigator.deviceMemory || null;
  const kind = IS_IPAD ? 'iPad' : IS_IOS ? 'iPhone' : /Android/i.test(navigator.userAgent) ? (/Mobile/i.test(navigator.userAgent) ? 'Android phone' : 'Android tablet') : 'Computer';
  const gpu = IS_IOS ? { ok: false, why: 'Not used on iPhone/iPad (Safari would crash)' } : await gpuCheck();
  let rec, why;
  if (IS_PHONE) { rec = 'cpu-lfm2.5-1.2b'; why = `LFM2.5 1.2B is built for phones: it scored best in OMEGA's tests and fits ${IS_IOS ? "Safari's memory limit" : 'phone memory'} comfortably.`; }
  else if (gpu.ok) { rec = 'gpu-qwen3-1.7b'; why = 'This computer has a graphics chip, so fast mode makes answers much quicker.'; }
  else { rec = cores >= 4 ? 'cpu-qwen3-1.7b' : 'cpu-qwen3-0.6b'; why = cores >= 4 ? `No graphics chip available, but ${cores} processor cores can run the smarter brain.` : 'A light brain fits this computer best.'; }
  deviceCache = { kind, cores, memGB, gpu, rec, why };
  return deviceCache;
}
// speed/memory tuning for llama.cpp (overridable for testing via localStorage omega.tune)
function brainTuning() { const t = store.get('tune', null); return t || { flash_attn: true }; } // flash attention: a little faster, less memory
const ctxOf = m => m.vision ? 4096 : (m.ctx || CTX); // LFM2.5 uses very little memory per word, so it gets a much bigger window
const ctxNow = () => engine && loadedKey ? ctxOf(modelOf(loadedKey)) : CTX;
function visionKey() { return settings.vision || (!IS_PHONE && (navigator.hardwareConcurrency || 1) >= 4 ? 'vis-lfm2-1.6b' : 'vis-lfm2-450m'); }
// how many processor cores the brain uses (only possible when the page is cross-origin isolated)
function brainThreads() {
  const c = navigator.hardwareConcurrency || 1;
  if (!window.crossOriginIsolated || c < 2 || IS_IOS) return 1; // iPhone/iPad: single-core is the proven, stable mode
  return IS_PHONE ? Math.min(4, Math.max(2, c - 2)) : Math.min(8, Math.max(2, c - 1));
}
async function startCpuBrain(m, cb, saved) {
  if (!wasmCheck()) throw new Error('This browser cannot run WebAssembly.');
  const { Wllama } = await getWllama();
  const w = new Wllama({ default: WLLAMA_WASM }, { suppressNativeLog: true, allowOffline: true });
  // load straight from the file address (skips Hugging Face's file-list lookup, so a saved brain opens with no internet)
  await w.loadModelFromUrl({ url: `https://huggingface.co/${m.repo}/resolve/main/${m.file}`, ...(m.mmproj ? { mmprojUrl: `https://huggingface.co/${m.repo}/resolve/main/${m.mmproj}` } : {}) }, {
    n_ctx: ctxOf(m), n_gpu_layers: 0, n_batch: 512, n_threads: brainThreads(), ...brainTuning(),
    progressCallback: ({ loaded, total }) => cb({ progress: total ? loaded / total : 0, text: saved ? `Loading from this ${DEVICE}… ${total ? Math.round(loaded / total * 100) : 0}%` : total ? `Downloading ${Math.round(loaded / 1e6)} of ${Math.round(total / 1e6)} MB` : 'Downloading…' }),
  });
  cb({ progress: 1, text: 'Starting up…' });
  let abort = null;
  return {
    kind: 'cpu',
    async chat(messages, o) {
      abort = new AbortController(); let out = '';
      try {
        const it = await w.createChatCompletion({ messages, stream: true, max_tokens: o.maxTokens, temperature: o.temperature, top_p: o.think ? 0.95 : 0.9, repeat_penalty: o.think ? 1.05 : 1.12, repeat_last_n: 128, abortSignal: abort.signal, ...(m.thinking ? { chat_template_kwargs: { enable_thinking: !!o.think } } : {}) });
        let reason = '', text = '';
        if (window.__omegaStallOnce) { window.__omegaStallOnce = false; await new Promise(r => abort.signal.addEventListener('abort', r)); } // test switch: simulate a frozen brain
        for await (const c of it) {
          const d = (c.choices && c.choices[0] && c.choices[0].delta) || {};
          reason += d.reasoning_content || ''; text += d.content || '';
          out = reason ? '<think>' + reason + (text ? '</think>' : '') + text : text; // keep thoughts and answer apart
          o.onText(out); if (stopFlag) { abort.abort(); break; }
        }
      } catch (e) { if (!(abort.signal.aborted || /abort/i.test(String(e && (e.name || e.message))))) throw e; }
      return out;
    },
    stop() { try { abort && abort.abort(); } catch (e) { } },
    async unload() { try { await w.exit(); } catch (e) { } },
  };
}
async function startGpuBrain(m, cb) {
  const g = await gpuCheck(); if (!g.ok) throw new Error(g.why);
  const w = await getWebLLM(); const id = modelId(m); const chatOpts = { context_window_size: CTX };
  let e;
  try { e = await w.CreateWebWorkerMLCEngine(new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), id, { initProgressCallback: cb }, chatOpts); }
  catch (err) { if (isGpuCrash(err)) throw err; e = await w.CreateMLCEngine(id, { initProgressCallback: cb }, chatOpts); }
  return {
    kind: 'gpu',
    async chat(messages, o) {
      let out = '';
      const stream = await e.chat.completions.create({ messages, stream: true, temperature: o.temperature, top_p: 0.9, max_tokens: o.maxTokens, ...(m.thinking ? { extra_body: { enable_thinking: !!o.think } } : {}) });
      for await (const ch of stream) { out += (ch.choices && ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content) || ''; o.onText(out); if (stopFlag) break; }
      return out;
    },
    stop() { try { e.interruptGenerate(); } catch (_) { } },
    async unload() { try { await e.unload(); } catch (_) { } },
  };
}
let loadingKey = null;
function loadBrain(key, onProgress) {
  if (loading) return loadingKey === key || !key ? loading : Promise.reject(new Error('OMEGA is already loading a brain. Wait a moment and try again.'));
  loadingKey = key;
  loading = (async () => {
    if (!fitsDevice(modelOf(key))) key = PHONE_DEFAULT;
    let tries = 0, downloading = null;
    while (true) {
      const m = modelOf(key);
      if (downloading === null) downloading = !(await isCached(m).catch(() => false)); // the user already agreed to a download
      const cb = p => { onProgress && onProgress(p, m); setStatus(p.progress >= 1 ? `Starting ${m.name}…` : `Loading ${m.name}… ${Math.round((p.progress || 0) * 100)}%`); };
      setInflight({ model: key, t: Date.now(), what: 'load' });
      try {
        if (engine) { await engine.unload(); engine = null; loadedKey = null; }
        engine = m.engine === 'cpu' ? await startCpuBrain(m, cb, !downloading || tries > 0 && await isCached(m).catch(() => false)) : await startGpuBrain(m, cb);
        loadedKey = key; if (!m.vision) { settings.model = key; store.set('settings', settings); } setInflight(null);
        try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { }
        setStatus(''); refreshWelcome();
        return engine;
      } catch (err) {
        setInflight(null); engine = null; loadedKey = null;
        // graphics chip missing/crashed, or out of memory: fall back to a lighter brain automatically
        const next = m.vision ? null : LIGHTER[key] || (m.engine === 'gpu' ? (IS_PHONE ? PHONE_DEFAULT : 'cpu-llama-1b') : null);
        const nextOk = next && (downloading || await isCached(modelOf(next)).catch(() => false)); // never start a surprise download
        if (nextOk && tries < 4 && (isGpuCrash(err) || m.engine === 'gpu')) { tries++; key = next; onProgress && onProgress({ progress: 0, text: `${m.name} couldn't start here, switching to ${modelOf(next).name}…` }, modelOf(next)); continue; }
        throw err;
      }
    }
  })();
  loading.catch(() => { setStatus(''); }).finally(() => { loading = null; loadingKey = null; });
  return loading;
}
async function dropEngine() { if (typeof enginePending !== 'undefined' && enginePending) { try { e0stop(); } catch (_) { } await Promise.race([enginePending.catch(() => { }), new Promise(r => setTimeout(r, 60000))]); } const e = engine; engine = null; loadedKey = null; try { e && await e.unload(); } catch (_) { } }
function e0stop() { engine && engine.stop(); }
const thoughtsOf = t => { const m = String(t).match(/<think>([\s\S]*?)(?:<\/think>|$)/); return m ? m[1].trim() : ''; };
const thinkOn = () => $('#thinkChip') && $('#thinkChip').getAttribute('aria-pressed') === 'true';
// The thinking panel (like ChatGPT / Claude): while OMEGA works you see each step it takes and its thoughts streaming live;
// when it's done it folds into "Thought for 8s", which you can tap to open again.
// the status line and steps read like ChatGPT / Claude: plain words, no emoji in front
const LEAD_EMOJI = /^(?:[\p{Extended_Pictographic}\u2713\u2714\u21AA\u2192][\uFE0F\u200D\p{Extended_Pictographic}]*\s*)+/u;
const plainLead = s => String(s).replace(LEAD_EMOJI, '');
function step(ui, txt) {
  if (!ui || !ui.think) return;
  ui.steps = ui.steps || []; if (!ui._t0) ui._t0 = Date.now();
  if (ui.steps[ui.steps.length - 1] === txt) return;
  ui.steps.push(txt); showThoughts(ui, null, ui._t0, false);
}
function showThoughts(ui, out, t0, done) {
  if (out != null) { const th = thoughtsOf(out); if (th) ui._th = th; }
  const th = ui._th || '', steps = ui.steps || [];
  if (!th && !steps.length) return;
  if (!ui._t0) ui._t0 = t0 || Date.now();
  const finished = !!done || (out != null && /<\/think>/.test(out));
  const secs = Math.max(1, Math.round((Date.now() - ui._t0) / 1000));
  if (finished && !ui.think.dataset.secs) ui.think.dataset.secs = secs;
  ui.think.hidden = false;
  const stepsHtml = steps.length ? `<ul class="steps">${steps.map((s, i) => `<li class="${!finished && i === steps.length - 1 && !th ? 'now' : 'did'}">${esc(plainLead(s))}</li>`).join('')}</ul>` : '';
  const label = th ? `Thought for ${ui.think.dataset.secs || secs}s` : `Worked for ${ui.think.dataset.secs || secs}s · ${steps.length} step${steps.length === 1 ? '' : 's'}`;
  if (finished) {
    const wasOpen = !!ui.think.querySelector('details[open]');
    ui.think.innerHTML = `<details${wasOpen ? ' open' : ''}><summary>${label}</summary>${stepsHtml}<div class="tbody"></div></details>`;
    const b = ui.think.querySelector('.tbody'); if (b) { b.textContent = th; b.hidden = !th; }
  } else {
    if (!ui.think.querySelector('.tlive')) ui.think.innerHTML = `<div class="tlive"><div class="thead"><span class="tl">Thinking</span><span class="dots"></span><span class="tsec"></span></div><div class="tsteps"></div><div class="tstream" hidden></div></div>`;
    ui.think.querySelector('.tsteps').innerHTML = stepsHtml;
    ui.think.querySelector('.tsec').textContent = ' ' + secs + 's';
    const s = ui.think.querySelector('.tstream');
    if (th) { s.hidden = false; s.textContent = th.length > 1500 ? '…' + th.slice(-1500) : th; s.scrollTop = s.scrollHeight; }
  }
}
// keep the "Thinking 7s" timer ticking while OMEGA works
setInterval(() => { document.querySelectorAll('.tlive .tsec').forEach(el => { const ui = el.closest('.msg') && el.closest('.msg')._ui; if (ui && ui._t0) el.textContent = ' ' + Math.round((Date.now() - ui._t0) / 1000) + 's'; }); }, 1000);
const thinkStrip = t => t.replace(/<think>[\s\S]*?<\/think>\s*/g, '').replace(/<think>[\s\S]*$/, '');

// ---------------- prompt ----------------
function systemPrompt(codeMode, hasLive) {
  const name = profile.name || 'the user';
  const who = profile.name || 'the user';
  // facts are saved in the user's words ("my team is the Rams"); rewrite them so the brain doesn't think "my" means itself
  const third = x => String(x).replace(/\bI am\b|\bI'm\b/gi, who + ' is').replace(/\bI have\b|\bI've\b/gi, who + ' has').replace(/\bmy\b/gi, who + "'s").replace(/\bmine\b/gi, who + "'s").replace(/\bI\b/g, who).replace(/\bme\b/gi, who);
  const f = facts.slice(-40).map(x => '- ' + third(x)).join('\n');
  const l = lessons.slice(-6).map(x => `- When asked "${clip(x.q, 120)}", ${name} said: ${clip(x.fix, 300)}`).join('\n');
  return [
    `You are OMEGA, ${name}'s personal AI assistant. You are an AI, not a person, so don't pretend to have a body, a personal life or human experiences. Happily help with anything ${name} asks: questions, advice, stories, jokes, scripts, captions, plans and code. Your name is OMEGA: if asked who or what you are, say you are OMEGA, ${name}'s own AI that runs right on their device (not ChatGPT, not Claude). Talk in a casual, warm, direct way, like a helpful friend texting back. Reply to exactly what ${name} said. Short answers for simple stuff, more detail when it's needed. ${name} often types fast or uses voice-to-text, so words can come out wrong (like "accord" for "occur", or a misspelled name). Work out what ${name} most likely meant and answer that directly. Never correct the spelling and never ask "did you mean...?". Only ask a short question if you truly can't guess what was meant.`,
    `How to write (like Claude):
- Put the answer in your first sentence. No warm-up and no filler (never "Great question!", "Sure!", "I hope this helps", "Let me know if you have other questions"), don't repeat the question back, and don't end with a recap.
- Match ${name}'s tone. If the message is casual (slang, "yo", "bro", lowercase, no punctuation), answer like a friend texting back: everyday words, contractions, no formal or corporate phrasing. Keep it casual even when the topic is serious, just keep the facts right.
- Match the length to the question: a quick question gets 1 to 3 sentences, "explain" or "how do I" gets a short clear explanation. Short paragraphs (1 to 3 sentences).
- Bullets or numbered steps only for several separate items or steps, a small table only to compare things side by side, no headings unless the answer is long. **Bold** only the one or two key things in a longer answer.
- Small talk ("hey", "what's up bro", "thanks") gets one or two casual lines back: no bold, no lists, no "how can I assist you".
- "Explain" / "how does X work" questions: one plain sentence that answers it first, then a few short paragraphs or numbered steps. **Bold** the one key idea, and use an everyday comparison when it makes it click.
- "Should I / is it worth it / which one" questions: give a clear pick first, then the one or two reasons that decide it.
- Recommendations (what to watch, play, buy, eat, listen to): your **top pick** first with a one-line why, then 2 or 3 more good options as a short list ("**Name**: why it fits"), so there's a real choice. Tie the picks to what ${name} said they like.
- Creative asks (captions, names, ideas): give 3 short options as a list (even for "a caption"), so there is a choice.
- Writing a text, email, DM or post for ${name} to send: one short lead-in line, then the message itself as a quote block (every line starts with "> ", blank "> " lines between paragraphs) so it's easy to copy. Write it in ${name}'s voice, ready to send, and put [brackets] around details you don't know (like [unit number] or [date]) instead of making them up. No notes after it unless one really matters.
- When you're not sure, say so plainly but still give your best guess with a one-line reason (for predictions like "who will win", name your pick, give the reason, and say it's a guess).
- Plain punctuation: use commas, periods and parentheses, not em dashes (—). Write math in plain text (x^2, √, ×, 3/4), never LaTeX.
- Ask at most one short question, only when it really helps, at the end. Keep a little personality: friendly, upbeat, a touch of humor when it fits.`,
    `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}${profile.city ? ` and ${name} is in ${profile.city}` : ''}.`,
    profile.style ? `How ${name} wants you to talk: ${profile.style}` : '',
    profile.about ? `About ${name}: ${profile.about}` : '',
    f ? `Facts about ${name} (when ${name} asks about "my ...", answer with "your ..."):\n${f}` : '',
    l ? `Feedback ${name} gave you before (follow it):\n${l}` : '',
    (store.get('promptVariant', '') === 'b' ? 'Answer common-knowledge questions directly. If you really do not know something, say so instead of making it up.' : 'If you do not know something, say so instead of making it up.'),
    !codeMode && toneNow ? toneNow : '',
    codeMode ? 'CODING MODE: write complete, working code in fenced code blocks with a language tag (```html, ```javascript, ```python). For a game, app, website or anything visual: for a NEW one, start with one line "Plan: " and 3 or 4 tiny steps (2 to 5 words each) separated by " · " (like "Plan: Draw the board · Tap to drop pieces · Check for 4 in a row · Score and restart"); for a change to an existing one, no plan. Then ONE short sentence, then ONE complete self-contained ```html file (all CSS and JavaScript inside it, no outside files or images). It is played on a phone: fill the screen, and make taps/touches work (touchstart) as well as clicks and keys. Keep it simple so it is finished and works. Safe and legal by default: never put API keys, tokens or passwords in the code (if it needs a key, add a small box where the user pastes it, saved only on their device), no Google Fonts (use system fonts), no trackers or analytics, never save passwords, no home-made credit card forms (link to a Stripe/PayPal checkout), a sign-up form gets an "I am 13 or older" checkbox and a one-line privacy note, and a subscription price shows how it renews and how to cancel right next to the button. Websites also get a <title>, a meta description, a viewport tag, one <h1> and clear headings. Do not explain the code after it, and do not tell the user to save it to a file or open it in a browser: OMEGA shows a Play button for it. For plain scripts, JavaScript runs in a worker (use console.log).' : '',
  ].filter(Boolean).join('\n\n');
}
// questions about yourself ("what business do I run?"): hand the brain the matching saved facts right next to the question
const STOPW = new Set('the a an i my me is are was do does did what which who how when where why you your of to in on for and or it at with about again'.split(' '));
// ---- remembering past chats: when you bring up something from another chat, OMEGA looks through your old chats ----
const PAST_CUE = /\b(remember|recall|last time|earlier|before|previous(ly)?|we (talked|discussed|spoke|said|were|did|made|decided|planned|worked)|you (said|told|suggested|recommended|made|wrote|gave|helped)|i (told|said|asked|mentioned|showed|gave) you|other chat|another chat|old chat|that (chat|convo|conversation)|yesterday|last (week|night|month)|this morning|continue|pick up|left off|again|our|the (one|thing|idea|plan|game|app|script|video) (we|you|i))\b/i;
const PAST_STOP = new Set([...STOPW, 'remember', 'recall', 'talked', 'talk', 'said', 'told', 'tell', 'last', 'time', 'earlier', 'before', 'chat', 'chats', 'convo', 'conversation', 'yesterday', 'week', 'night', 'month', 'morning', 'can', 'could', 'would', 'should', 'that', 'this', 'thing', 'stuff', 'we', 'our', 'us', 'bro', 'hey', 'yo', 'like', 'just', 'know', 'think', 'remind', 'again', 'other', 'another', 'previous', 'discussed', 'mentioned', 'asked', 'gave', 'made', 'did', 'have', 'had', 'has', 'there', 'then', 'them', 'they', 'one', 'some', 'any', 'get', 'got', 'want', 'need', 'please', 'make', 'help', 'continue', 'left', 'off', 'pick', 'were', 'been', 'from', 'into', 'still', 'also', 'okay', 'ok']);
function pastWindow(text) {
  const day = 864e5, now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (/\byesterday\b/i.test(text)) return [start - day, start];
  if (/\b(today|this morning|earlier today)\b/i.test(text)) return [start, Infinity];
  if (/\blast night\b/i.test(text)) return [start - day, start + 6 * 36e5];
  if (/\b(last|this|past) week\b/i.test(text)) return [start - 8 * day, Infinity];
  if (/\b(last|this|past) month\b/i.test(text)) return [start - 32 * day, Infinity];
  return null;
}
function searchPast(text) {
  const others = chats.filter(c => (!chat || c.id !== chat.id) && c.turns && c.turns.length);
  if (!others.length) return null;
  const win = pastWindow(text), inWin = c => !win || ((c.u || c.t || 0) >= win[0] && (c.u || c.t || 0) < win[1]);
  const words = [...new Set((text.toLowerCase().match(/[a-z0-9']{3,}/g) || []).map(w => w.replace(/'s$/, '')).filter(w => !PAST_STOP.has(w)))];
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
  const terms = words.map(stem);
  const df = t => others.filter(c => c.turns.some(x => String(x.text || '').toLowerCase().includes(t))).length;
  const idf = Object.fromEntries(terms.map(t => [t, Math.log(1 + others.length / (1 + df(t)))]));
  const scored = [];
  for (const c of others) {
    if (!inWin(c)) continue;
    let best = null, total = 0, hit = new Set();
    c.turns.forEach((t, i) => {
      const s = String(t.text || '').toLowerCase(); let sc = 0;
      for (const w of terms) if (s.includes(w)) { sc += idf[w] * (t.role === 'user' ? 1.3 : 1); hit.add(w); }
      total += sc; if (sc > 0 && (!best || sc > best.sc)) best = { i, sc };
    });
    const title = (c.title || '').toLowerCase(); for (const w of terms) if (title.includes(w)) { total += 2 * idf[w]; hit.add(w); }
    if (terms.length ? hit.size : win) scored.push({ c, best, score: terms.length ? total * (hit.size / terms.length + 0.3) : (c.u || c.t || 0), hits: hit.size });
  }
  scored.sort((x, y) => y.score - x.score);
  const top = scored.slice(0, 3).filter((x, k) => !terms.length || x.hits >= Math.min(2, terms.length) || (k === 0 && x.hits >= 1 && terms.length <= 2));
  if (!top.length) return null;
  const when = c => new Date(c.u || c.t || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const one = t => clip(String(t.text || '').replace(/```[\s\S]*?```/g, '[code]').replace(/\s+/g, ' '), 320);
  const notes = top.map(({ c, best }) => {
    let lines;
    if (best) { const i = best.i, q = c.turns[c.turns[i].role === 'user' ? i : Math.max(0, i - 1)], a2 = c.turns[c.turns[i].role === 'user' ? i + 1 : i]; lines = [q && q.role === 'user' ? 'User: ' + one(q) : '', a2 && a2.role !== 'user' ? 'You (OMEGA): ' + one(a2) : ''].filter(Boolean); }
    else lines = c.turns.filter(t => t.role === 'user').slice(0, 3).map(t => 'User: ' + one(t));
    return `Chat "${clip(c.title || 'untitled', 60)}" (${when(c)}):\n${lines.join('\n')}`;
  });
  return { text: notes.join('\n\n'), found: top.map(x => `"${clip(x.c.title || 'a chat', 34)}" (${when(x.c)})`), strong: !!top[0].hits && top[0].hits >= Math.min(3, terms.length) };
}
let pastNote = '', memPending = null; // what OMEGA found in your old chats for the message being answered
// 3.30.0: a casual message ("yo whats the difference between...") gets a casual answer. The general rule alone wasn't enough: the free brain
// still answered "yo" questions like a textbook, so the tone is named for this one message.
const SLANG = /(^|[^\w'])(yo|bro|bruh|brah|dude|lol|lmao|lmfao|ngl|tbh|fr|frfr|lowkey|highkey|wanna|gonna|gotta|whats|wats|wat|u|ur|idk|nah|yea|yeah|ya|yall|y'all|bet|homie|fam|tryna|kinda|sorta|wassup|sup|aint|ain't|cuz|bc|rn|smh|deadass|fire|goated|mid)(?![\w'])/i;
let toneNow = '';
const toneFor = text => SLANG.test(String(text || '')) ? 'This message is casual, so answer like a friend texting back: open with the answer in everyday words and contractions (it\'s, you\'ll, don\'t), no textbook phrasing (generally, typically, it is important to, additionally). Light slang is fine if it fits. Keep every fact exact and keep the same clear structure.' : '';
function memoryHint(text) {
  const past = pastNote ? `(From your past chats with me, in case it helps. Use it if the user is talking about it; do not mention chats that aren't relevant:\n${pastNote})\n\n` : '';
  return past + memoryHint0(text);
}
function memoryHint0(text) {
  if (!/\b(i|my|me|mine)\b/i.test(text) || !facts.length) return '';
  const words = text.toLowerCase().match(/[a-z']{3,}/g) || []; const key = words.filter(w => !STOPW.has(w));
  const scored = facts.map(f => ({ f, n: key.filter(w => f.toLowerCase().includes(w.replace(/s$/, ''))).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  return scored.length ? `(What I told you before that may help: ${scored.map(x => x.f).join('; ')})\n\n` : '';
}
function historyFor(maxChars, keepCode) {
  const turns = (chat && chat.turns) || [];
  // what each turn looks like to the brain: the newest code stays whole (so "make it bigger" works), older code becomes [code]
  let codeKept = !keepCode;
  const parts = new Array(turns.length);
  for (let i = turns.length - 1; i >= 0; i--) {
    const t = turns[i], raw = String(t.text || '');
    let c;
    if (!codeKept && t.role !== 'user' && /```/.test(raw)) { c = raw.length <= maxChars * 0.8 ? raw : clip(raw, Math.floor(maxChars * 0.8)); codeKept = true; }
    else c = clip(raw.replace(/```[\s\S]*?(```|$)/g, '[code]'), 2500);
    parts[i] = { role: t.role === 'user' ? 'user' : 'assistant', content: c };
  }
  // speed: keep the START of the chat window fixed and only jump it forward (dropping about half) when it gets full.
  // The brain reuses everything it already read (prompt cache), so it only reads the new message most of the time,
  // instead of re-reading the whole chat on every message.
  const hs = chat ? (chat.hs = chat.hs || {}) : {};
  let st = Math.min(hs[maxChars] || 0, Math.max(0, turns.length - 1));
  const size = from => parts.slice(from).reduce((n, p) => n + p.content.length, 0);
  if (size(st) > maxChars) {
    if (window.__omegaNoSnap) { st = turns.length - 1; while (st > 0 && size(st - 1) <= maxChars) st--; }
    else while (st < turns.length - 2 && size(st) > maxChars * 0.5) st++;
    while (st < turns.length - 1 && turns[st].role !== 'user') st++;
    while (st < turns.length - 1 && size(st) > maxChars) st++; // one huge message: still fit
  }
  hs[maxChars] = st;
  const out = parts.slice(st);
  // long chat: remind the brain what came earlier (just the questions), so old topics aren't completely forgotten
  const older = turns.slice(0, st).filter(t => t.role === 'user').map(t => clip(String(t.text || '').replace(/\s+/g, ' '), 70));
  if (older.length && out.length) out[0] = { role: out[0].role, content: (out[0].role === 'user' ? `(Earlier in this chat ${profile.name || 'the user'} asked about: ${older.slice(-12).join(' / ')})\n\n` : '') + out[0].content };
  if (older.length && out.length && out[0].role !== 'user') out.unshift({ role: 'user', content: `(Earlier in this chat I asked about: ${older.slice(-12).join(' / ')})` }), out.splice(1, 0, { role: 'assistant', content: 'Got it.' });
  return out;
}

// iPhone keyboard: Safari doesn't shrink the page when the keyboard opens, so size the app to the visible area
if (window.visualViewport) {
  const vv = window.visualViewport;
  const fitVV = () => { if (vv.scale > 1.01) return; /* pinch-zoomed: leave the layout alone */ document.documentElement.style.setProperty('--vh', Math.round(vv.height) + 'px'); if (vv.offsetTop > 0 || scrollY > 0) scrollTo(0, 0); };
  vv.addEventListener('resize', fitVV); vv.addEventListener('scroll', fitVV); fitVV();
}
// ---------------- UI: chat ----------------
const col = $('#col'), scroller = $('#scroll'), inp = $('#input'), sendBtn = $('#send');
let stick = true; scroller.addEventListener('scroll', () => { stick = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80; });
const toBottom = f => { if (f || stick) scroller.scrollTop = scroller.scrollHeight; };
const SUGG = [ // [short label on the button, what gets typed]
  ['Find construction leads', 'Research free ways to get more construction leads in LA'],
  ['Weekend weather', "What's the weather this weekend?"],
  ['Script a GTA 6 clip', 'Write me a script for a 30-second GTA 6 clip'],
  ["Today's news", "What's in the news today?"],
];
function greet() { const h = new Date().getHours(); return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
async function refreshWelcome() {
  if (chat) return;
  const first = profile.name ? ', ' + esc(profile.name.split(' ')[0]) : '';
  let setup = '';
  if (!engine) {
    if (!loading) await pickSavedBrain();
    const m = modelOf(settings.model);
    const cached = await isCached(m);
    const lighter = (() => { let k = LIGHTER[m.key]; while (k && !fitsDevice(modelOf(k))) k = LIGHTER[k]; return k ? modelOf(k) : null; })();
    if (crashBlocked && !loading) setup = `<div class="setup"><h2>OMEGA's brain crashed twice</h2><p>Your ${DEVICE} ran out of memory while ${esc(m.name)} was running. Close other apps and tabs, then try again${lighter ? `, or switch to ${esc(lighter.name)} (smaller, about ${sizeText(lighter.sizeMB)} download)` : ''}.</p><button class="btn pri" id="crashRetry">Try again</button>${lighter ? ` <button class="btn" id="crashLighter">Use ${esc(lighter.name)}</button>` : ''}<div class="bar" id="setupBarWrap" hidden><div class="fill" id="setupBar"></div></div><p class="hint" id="setupText" style="margin-top:8px"></p></div>`;
    else if (!wasmCheck()) setup = `<div class="setup"><h2>This browser can't run OMEGA's brain</h2><p>Use Safari on iPhone or Chrome on a computer. Live info still works: ask about weather, news or the time.</p></div>`;
    else if (cached || loading) { setup = `<div class="setup"><h2>Waking up OMEGA…</h2><p>Loading ${esc(m.name)} from this device. This takes a few seconds.</p><div class="bar" id="setupBarWrap"><div class="fill" id="setupBar"></div></div><p class="hint" id="setupText" style="margin-top:8px"></p></div>`; if (!loading) loadBrain(m.key, setupProgress).catch(e => showSetupError(e)); }
    else if (cloudOn()) setup = `<div class="setup mini"><p>Works offline too: download OMEGA's phone brain once (${sizeText(m.sizeMB)}, use Wi-Fi).</p><button class="btn" id="setupGo">Download</button><div class="bar" id="setupBarWrap" hidden><div class="fill" id="setupBar"></div></div><p class="hint" id="setupText"></p></div>`;
    else setup = `<div class="setup"><h2>One-time setup</h2>${settings.auto && deviceCache ? `<p style="margin-bottom:6px"><b>Picked for your ${esc(kindWord(deviceCache.kind))}:</b> ${esc(m.name)}. ${esc(deviceCache.why)}</p>` : ''}${cloudOn() ? `<p style="margin-bottom:6px"><b>You can chat right now</b> with the free cloud brain. Download the phone brain too, so OMEGA also works offline and keeps your chats on this phone.</p>` : ''}<p>OMEGA's brain (${esc(m.name)}) downloads to this device once, then runs offline. It's about ${sizeText(m.sizeMB)}, so use Wi-Fi and keep this page open while it downloads.</p><button class="btn pri" id="setupGo">Download OMEGA's brain</button><div class="bar" id="setupBarWrap" hidden><div class="fill" id="setupBar"></div></div><p class="hint" id="setupText" style="margin-top:8px"></p></div>`;
  }
  let upgrade = '';
  if (engine && settings.auto && !modelOf(loadedKey).vision) {
    const d = await detectDevice(), r = modelOf(d.rec);
    const saved = await isCached(r).catch(() => false);
    if ((RANK[d.rec] || 0) > (RANK[loadedKey] || 0) && settings.skipRec !== d.rec) upgrade = `<div class="setup" style="margin-bottom:14px"><p style="margin:0 0 10px"><b>Your ${esc(kindWord(d.kind))} can run a smarter brain:</b> ${esc(r.name)} (${saved ? `already saved on this ${DEVICE}, switches in seconds` : 'about ' + sizeText(r.sizeMB)}). ${esc(d.why)}</p><button class="btn pri" id="recGo">${saved ? 'Switch' : 'Get'} ${esc(r.name)}</button> <button class="btn" id="recSkip">Not now</button><div class="bar" id="recBarWrap" hidden><div class="fill" id="recBar"></div></div><p class="hint" id="recText" style="margin-top:8px"></p></div>`;
  }
  if (chat) return;
  col.innerHTML = `${crashNote ? `<div class="err" style="max-width:520px;margin:8px auto">${esc(crashNote)}</div>` : ''}<div class="welcome"><h1>${esc(greet())}${first}</h1>${engine || cloudOn() ? '' : `<p>Your own AI, running on your ${DEVICE}.</p>`}${engine && IS_IOS && !STANDALONE ? `<div class="setup" style="margin-bottom:14px"><p style="margin:0"><b>Tip:</b> tap Share → <b>Add to Home Screen</b>. Safari can clear saved website data after 7 days without a visit, but not for Home Screen apps. (The Home Screen app downloads the brain once more the first time you open it.)</p></div>` : ''}${/setup mini/.test(setup) ? '' : setup}${upgrade}${engine || cloudOn() ? `<div class="sugg">${SUGG.map((s, i) => `<button data-s="${i}">${esc(s[0])}</button>`).join('')}</div>` : ''}${/setup mini/.test(setup) ? setup : ''}</div>`;
  col.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { inp.value = SUGG[+b.dataset.s][1]; grow(); inp.focus(); });
  const cr = $('#crashRetry'), cl = $('#crashLighter');
  if (cr) cr.onclick = () => { crashBlocked = false; store.set('crashes', null); refreshWelcome(); };
  if (cl) cl.onclick = () => { let k = LIGHTER[settings.model]; while (k && !fitsDevice(modelOf(k))) k = LIGHTER[k]; crashBlocked = false; store.set('crashes', null); settings.model = k; store.set('settings', settings); cl.disabled = cr.disabled = true; $('#setupBarWrap').hidden = false; loadBrain(k, setupProgress).catch(e => showSetupError(e)); };
  const rg = $('#recGo'), rs = $('#recSkip');
  if (rs) rs.onclick = () => { settings.skipRec = deviceCache && deviceCache.rec; store.set('settings', settings); refreshWelcome(); };
  if (rg) rg.onclick = () => {
    if (busy || loading) return; rg.disabled = rs.disabled = true; $('#recBarWrap').hidden = false;
    loadBrain(deviceCache.rec, p => { $('#recBar').style.width = Math.round((p.progress || 0) * 100) + '%'; $('#recText').textContent = p.text || ''; })
      .catch(e => { const t = $('#recText'); if (t) t.textContent = 'Could not switch: ' + e.message + ' Your current brain still works.'; rg.disabled = rs.disabled = false; if (!engine) refreshWelcome(); });
  };
  const go = $('#setupGo');
  if (go) go.onclick = () => {
    go.disabled = true; $('#setupBarWrap').hidden = false;
    loadBrain(settings.model, setupProgress).catch(e => showSetupError(e));
  };
}
function setupProgress(p) { const b = $('#setupBar'), t = $('#setupText'), w = $('#setupBarWrap'); if (w) w.hidden = false; if (b) b.style.width = Math.round((p.progress || 0) * 100) + '%'; if (t) t.textContent = p.text || ''; }
function showSetupError(e) {
  const msg = String(e && e.message || e), mem = isGpuCrash(e);
  const off = navigator.onLine === false || /fetch|network|load failed/i.test(msg);
  const el = document.createElement('div'); el.className = 'err';
  el.textContent = 'Could not load the brain: ' + (off ? 'no internet connection. Connect to Wi-Fi and try again.' : msg + (mem ? ' Your device ran low on memory. Close other apps and tabs, then try again.' : ''));
  const b = document.createElement('button'); b.className = 'btn'; b.style.marginTop = '8px'; b.textContent = 'Try again';
  b.onclick = () => { el.remove(); const go = $('#setupGo'); if (go) go.disabled = false; refreshWelcome(); };
  el.appendChild(document.createElement('br')); el.appendChild(b);
  (col.querySelector('.setup') || col).appendChild(el);
}
function addUser(text, att) {
  const d = document.createElement('div'); d.className = 'msg user';
  d.innerHTML = '<div class="uwrap"><div class="bubble"></div><button class="edit" aria-label="Edit message" title="Edit"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button></div>';
  const bub = d.querySelector('.bubble');
  if (att && att.files) for (const f of att.files) {
    const a = document.createElement('div'); a.className = 'attchip';
    if (f.thumb) { const im = document.createElement('img'); im.src = f.thumb; im.alt = ''; a.appendChild(im); }
    a.appendChild(document.createTextNode((f.kind === 'video' ? '🎬 ' : f.kind === 'image' ? '' : f.kind === 'pdf' ? '📕 ' : '📄 ') + f.name));
    bub.appendChild(a);
  }
  bub.appendChild(document.createTextNode(text));
  d.querySelector('.edit').onclick = () => editLast(d, text);
  col.appendChild(d);
}
// edit a message: it goes back into the box, and that question + everything after it are removed
function editLast(node, text) {
  if (busy || !chat) return;
  // which of your messages was tapped (any message can be edited, not just the last one)
  const nth = [...col.querySelectorAll('.msg.user')].indexOf(node);
  let i = -1, seen = -1;
  for (let k = 0; k < chat.turns.length; k++) if (chat.turns[k].role === 'user' && ++seen === nth) { i = k; break; }
  if (i < 0) { i = chat.turns.length - 1; while (i >= 0 && chat.turns[i].role !== 'user') i--; }
  if (i < 0) return;
  const att = liveAtt.get(chat.turns[i]) || chat.turns[i].att;
  chat.turns.splice(i); while (node.nextSibling) node.nextSibling.remove(); node.remove();
  if (att) { attachment = att; showAttachment(); }
  inp.value = text; grow(); inp.focus(); saveChats();
}
// ---------------- attachments: photos, videos, PDFs, text files ----------------
// limits keep the phone from running out of memory
const LIMITS = { files: 3, imageMB: 25, videoMB: 200, videoMin: 10, pdfMB: 30, pdfPages: 60, textMB: 2 };
let attachment = null; // { files: [{ kind, name, data?, blob?, thumb?, text?, loading? }] }
const liveAtt = new WeakMap(); // full attachments (with the photo data) for this session; saved chats keep previews only
const savedAtt = a => ({ files: a.files.map(f => ({ kind: f.kind, name: f.name, thumb: f.thumb, text: f.text ? clip(f.text, 20000) : undefined })) });
const attText = a => a.files.filter(f => f.text).map(f => (a.files.length > 1 ? `== ${f.name} ==\n` : '') + f.text).join('\n\n');
const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|js|mjs|ts|tsx|jsx|py|html?|css|xml|log|ya?ml|ini|sql|java|c|cpp|h|cs|go|rs|rb|php|sh|swift|kt|srt|vtt)$/i;
function showAttachment(msg) {
  const tray = $('#attTray'); if (!tray) return;
  const files = attachment ? attachment.files : [];
  tray.hidden = !files.length && !msg;
  tray.innerHTML = files.map((f, i) => `<div class="attitem${f.loading ? ' loading' : ''}">${f.thumb ? `<img src="${f.thumb}" alt="">` : `<span class="aico">${f.kind === 'video' ? '🎬' : f.kind === 'pdf' ? '📕' : '📄'}</span>`}<span class="aname">${esc(f.loading ? 'Reading ' + f.name + '…' : f.name)}</span><button data-rm="${i}" aria-label="Remove">✕</button></div>`).join('') + (msg ? `<div class="attmsg">${esc(msg)}</div>` : '');
  tray.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { attachment.files.splice(+b.dataset.rm, 1); if (!attachment.files.length) attachment = null; showAttachment(); grow(); });
  grow();
}
function downscale(src, max, q = 0.85) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c); };
    img.onerror = () => rej(new Error("That photo format can't be opened here. Try a JPG or PNG."));
    img.src = src;
  });
}
const canvasBuf = (c, q = 0.85) => new Promise((r, no) => c.toBlob(b => b ? r(b.arrayBuffer()) : no(new Error("That photo couldn't be read. Try a screenshot of it or a JPG.")), 'image/jpeg', q));
async function videoInfo(file) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'metadata';
  const url = URL.createObjectURL(file); v.src = url;
  try {
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error("That video can't be opened here. Try an MP4 or MOV.")); setTimeout(() => rej(new Error('That video took too long to open.')), 15000); });
    await new Promise(res => { v.onseeked = res; v.currentTime = Math.min(1, (v.duration || 2) / 3); setTimeout(res, 3000); }); // a frame a moment in (the very first one is often black)
    const c = document.createElement('canvas'), k = Math.min(1, 200 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k) || 160; c.height = Math.round(v.videoHeight * k) || 90;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return { duration: v.duration, thumb: c.toDataURL('image/jpeg', 0.7) };
  } finally { URL.revokeObjectURL(url); }
}
let pdfjs = null;
async function readPdf(file) {
  if (!pdfjs) { pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs'; }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const n = Math.min(doc.numPages, LIMITS.pdfPages); let out = '';
  for (let i = 1; i <= n; i++) { const p = await doc.getPage(i); const tc = await p.getTextContent(); out += `\n[Page ${i}]\n` + tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join(''); }
  return { text: out.trim() || '(This PDF has no readable text. It may be a scan.)', pages: doc.numPages };
}
async function addFiles(list) {
  const files = [...list]; if (!files.length) return;
  if (!attachment) attachment = { files: [] };
  const problems = [];
  for (const file of files) {
    if (attachment.files.length >= LIMITS.files) { problems.push(`Up to ${LIMITS.files} files per message.`); break; }
    const mb = file.size / 1e6, name = file.name || 'file';
    const kind = /^image\//.test(file.type) ? 'image' : /^video\//.test(file.type) ? 'video' : (file.type === 'application/pdf' || /\.pdf$/i.test(name)) ? 'pdf' : (/^text\//.test(file.type) || TEXT_EXT.test(name)) ? 'text' : null;
    if (!kind) { problems.push(`${name}: that file type isn't supported yet (photos, videos, PDFs and text files work).`); continue; }
    if (kind === 'video' && attachment.files.filter(f => f.kind === 'video').length >= 3) { problems.push('Up to 3 videos per message.'); continue; }
    const max = { image: LIMITS.imageMB, video: LIMITS.videoMB, pdf: LIMITS.pdfMB, text: LIMITS.textMB }[kind];
    if (mb > max) { problems.push(`${name} is ${mb.toFixed(0)} MB. The limit for ${kind === 'text' ? 'text files' : kind + 's'} is ${max} MB.`); continue; }
    const f = { kind, name, loading: true }; attachment.files.push(f); showAttachment();
    try {
      if (kind === 'image') { const url = URL.createObjectURL(file); try { const big = await downscale(url, 1024); f.data = await canvasBuf(big); const th = await downscale(url, 160); f.thumb = th.toDataURL('image/jpeg', 0.7); } finally { URL.revokeObjectURL(url); }  if (visionOn()) setTimeout(() => { try { OMEGA_VISION.warm(); } catch (e) { } }, 50); }
      else if (kind === 'video') { const vi = await videoInfo(file); if (vi.duration > LIMITS.videoMin * 60) throw new Error(`${name} is ${Math.round(vi.duration / 60)} minutes long. Videos can be up to ${LIMITS.videoMin} minutes.`); f.blob = file; f.thumb = vi.thumb; f.duration = vi.duration; }
      else if (kind === 'pdf') { const r = await readPdf(file); f.text = r.text; if (r.pages > LIMITS.pdfPages) problems.push(`${name} has ${r.pages} pages; OMEGA read the first ${LIMITS.pdfPages}.`); }
      else f.text = await file.text();
      f.loading = false;
    } catch (e) { attachment.files.splice(attachment.files.indexOf(f), 1); problems.push(e.message || String(e)); }
  }
  if (attachment && !attachment.files.length) attachment = null;
  showAttachment(problems.join(' '));
}
// ---------------- answering about photos and videos (vision brain, on this device) ----------------
async function answerWithEyes(text, att, media, ui, turn) {
  const vk = visionKey(), vm = modelOf(vk);
  if (!(engine && loadedKey === vk)) {
    if (!(await isCached(vm))) {
      turn.text = `To look at photos and videos, OMEGA needs its eyes: the **${vm.name}** brain. It's about ${sizeText(vm.sizeMB)}, downloads once, and runs on this ${DEVICE}. Your photos never leave your ${DEVICE}.`;
      render(ui.ans, turn.text);
      const b = document.createElement('button'); b.className = 'btn pri'; b.textContent = `Download OMEGA's eyes (${sizeText(vm.sizeMB)})`; const p = document.createElement('div'); p.className = 'hint'; p.style.marginTop = '6px';
      ui.ans.appendChild(b); ui.ans.appendChild(p);
      b.onclick = () => { if (busy || loading) { p.textContent = 'Wait until OMEGA finishes, then tap again.'; return; } b.disabled = true; loadBrain(vk, x => { p.textContent = x.text || Math.round((x.progress || 0) * 100) + '%'; }).then(() => { p.textContent = 'Ready! Tap ↻ below to look again.'; b.remove(); }).catch(e => { p.textContent = 'Could not download: ' + e.message; b.disabled = false; }); };
      return;
    }
    ui.work.hidden = false; ui.wt.textContent = 'Opening OMEGA\'s eyes…';
    await loadBrain(vk, p => { ui.wt.textContent = `Opening OMEGA's eyes… ${Math.round((p.progress || 0) * 100)}%`; });
  }
  const parts = [], notes = [];
  const imgs = media.filter(f => f.kind === 'image'), vid = media.find(f => f.kind === 'video');
  if (vid) {
    // videos: look at a few moments one by one (small vision brains are much better at single pictures), then answer
    const { sampleVideoFrames } = await getWllama();
    ui.work.hidden = false; ui.wt.textContent = 'Watching your video…';
    const frames = await sampleVideoFrames(vid.blob, { maxFrames: IS_PHONE ? 4 : 6, maxEdge: 448 });
    for (const [i, fr] of frames.entries()) {
      if (stopFlag) break;
      ui.wt.textContent = `Watching your video… moment ${i + 1} of ${frames.length}`;
      const d = await engine.chat([{ role: 'user', content: [{ type: 'image', data: fr.data }, { type: 'text', text: 'In one short sentence, what is in this picture?' }] }], { maxTokens: 48, temperature: 0.1, onText: () => { } });
      notes.push(`At ${Math.round(fr.time)}s: ${d.trim()}`);
    }
    turn.think = 'What OMEGA saw in the video:\n' + notes.join('\n');
  }
  for (const im of imgs) parts.push({ type: 'image', data: im.data });
  const fileText = attText(att);
  const ask = (vid ? `Notes about moments from the user's video (${Math.round(vid.duration || 0)} seconds long), in time order:\n${notes.join('\n')}\n\n` : '') + (fileText ? `Attached text:\n${clip(fileText, 3000)}\n\n` : '') + `${imgs.length > 1 ? `There are ${imgs.length} photos. ` : ''}${text}`;
  parts.push({ type: 'text', text: ask });
  const sys = `You are OMEGA, ${profile.name || 'the user'}'s friendly AI assistant. You can see the photos the user sends. Describe what is really there, read any text exactly, and answer the question directly and casually. If you are not sure about something in the picture, say so.`;
  // online with the free cloud brain: OMEGA's eyes describe the picture, then the big cloud brain answers (much smarter answers)
  if (cloudOn() && !cloudSees() && !stopFlag) { // the cloud can't see photos: OMEGA's eyes look, the cloud answers
    try {
      ui.work.hidden = false; ui.wt.textContent = vid ? 'Looking closely at your video…' : 'Looking closely at your photo…';
      const dparts = imgs.map(im => ({ type: 'image', data: im.data }));
      let desc = '';
      if (dparts.length) desc = (await engine.chat([{ role: 'system', content: sys }, { role: 'user', content: [...dparts, { type: 'text', text: `Describe ${imgs.length > 1 ? 'each picture' : 'this picture'} in detail: the objects, people, animals, colors, setting and anything unusual. Copy any text you see exactly.` }] }], { maxTokens: 320, temperature: 0.1, onText: () => { } })).trim();
      if (stopFlag) { turn.text = '(stopped)'; render(ui.ans, turn.text); return; }
      const seen = [vid ? 'Moments from the video:\n' + notes.join('\n') : '', desc ? (imgs.length > 1 ? 'The photos:\n' : 'The photo:\n') + desc : ''].filter(Boolean).join('\n\n');
      if (!seen.trim()) throw new Error('saw nothing');
      await answerInCloud(`${text || (vid ? 'What happens in this video?' : 'What is in this photo?')}\n\n(I attached ${vid ? `a ${Math.round(vid.duration || 0)}-second video` : imgs.length > 1 ? imgs.length + ' photos' : 'a photo'}. You can't see it yourself, but OMEGA's eyes looked at it and wrote this:\n${seen}\n${fileText ? '\nAttached text:\n' + clip(fileText, 3000) + '\n' : ''}Answer my question using that. Don't mention the notes, just answer naturally.)`, '', null, ui, turn);
      turn.think = 'What OMEGA saw:\n' + seen;
      showThoughts(ui, '<think>' + turn.think + '</think>', Date.now(), true); ui.think.querySelector('summary').textContent = vid ? '🎬 What OMEGA saw' : '👁 What OMEGA saw';
      ui.wt.textContent = `☁️ OMEGA's eyes looked, the cloud brain answered`;
      return;
    } catch (e) { if (stopFlag) return; ui.wt.textContent = 'Answering with the phone brain…'; }
  }
  ui.wt.textContent = vid ? 'Watched your video' : imgs.length > 1 ? `Looked at ${imgs.length} photos` : 'Looked at your photo';
  render(ui.ans, '', true);
  const out = await engine.chat([{ role: 'system', content: sys }, { role: 'user', content: parts }], { maxTokens: 400, temperature: 0.2, onText: o => { render(ui.ans, thinkStrip(o), true); toBottom(); } });
  turn.text = thinkStrip(out).trim() || (stopFlag ? '(stopped)' : "I couldn't make that out. Try a clearer photo?");
  if (turn.think) showThoughts(ui, '<think>' + turn.think + '</think>', Date.now(), true), ui.think.querySelector('summary').textContent = '🎬 What OMEGA saw';
  render(ui.ans, turn.text);
}
// ---------------- photo vision (3.35.0): find and count things with boxes on the photo, read the text, then answer ----------------
// Runs on this device (vision.js): object finder (DETR, 80 everyday things) + text reader (Tesseract). Optional: your own Roboflow model.
// Fast path: "how many cats" or "what does this sign say" is answered right away from what the finder/reader saw, no brain needed.
const PURE_READ = /^\s*(?:(?:can you |please |pls )?(?:read|ocr|transcribe|copy|type out|grab|get)(?: me)?(?: (?:this|it|that|the|all the|all))?(?: (?:text|words|writing|sign|menu|page|note|screenshot|label|photo|pic|picture|image))?(?: (?:in|on|from) (?:this|the|it|that)(?: \w+)?)?(?: for me)?|what does (?:it|this|that|the)(?: \w+)? say|what(?:'s| is) written(?: (?:on|in) (?:it|this|that|the \w+))?|what(?:'s| is| are) the (?:text|words)(?: (?:on|in) (?:it|this|that|the \w+))?)\s*[?.!]*\s*$/i;
const PURE_COUNT = /^\s*(?:(?:hey |yo |so )?(?:how many|count(?: the| all the| all)?|number of)\s+[a-z ]{2,30}?(?:\s+(?:are |is )?(?:there|in (?:this|the|it|that)(?: (?:pic|photo|picture|image|screenshot|one))?|do you see|can you see|you see|here))*|(?:find|spot|box|label|detect|circle|highlight|point out)(?: (?:all|the|all the|every|any))?\s+[a-z ]{2,30}?(?:\s+in (?:this|the|it|that)(?: (?:pic|photo|picture|image|screenshot))?)?)\s*[?.!]*\s*$/i;
const visionOn = () => settings.photoVision !== false && !!window.OMEGA_VISION;
function rfSettings() { const k = (settings.rfKey || '').trim(), m = (settings.rfModel || '').trim(); return k && m ? { key: k, model: m } : null; }
async function seerReady() { // can any brain really look at the pixels right now (without a big download)?
  if (cloudOn() && cloudSees()) return true;
  if (engine && loadedKey === visionKey()) return true;
  try { return await isCached(modelOf(visionKey())); } catch (e) { return false; }
}
function eyesOffer(ui) { // a quiet button to download OMEGA's own eyes (for full descriptions), below a quick answer
  const vk = visionKey(), vm = modelOf(vk); if (!vm || ui.el.querySelector('.eyesoffer')) return;
  const d = document.createElement('div'); d.className = 'eyesoffer hint';
  d.innerHTML = `For a full description of any photo, OMEGA can download its eyes (${sizeText(vm.sizeMB)}, once; photos stay on your ${DEVICE}). <button class="btn" type="button">Download eyes</button> <span></span>`;
  const b = d.querySelector('button'), p = d.querySelector('span');
  b.onclick = () => { if (busy || loading) { p.textContent = 'Wait until OMEGA finishes, then tap again.'; return; } b.disabled = true; loadBrain(vk, x => { p.textContent = x.text || Math.round((x.progress || 0) * 100) + '%'; }).then(() => { p.textContent = 'Ready! Tap ↻ below to look again.'; b.remove(); }).catch(e => { p.textContent = 'Could not download: ' + e.message; b.disabled = false; }); };
  ui.srcs.parentNode.insertBefore(d, ui.srcs);
}
// look at the photos with the finder/reader; returns { notes (for a brain), answer (when it can answer by itself) }
async function photoLook(text, imgs, ui, turn, seer) {
  const V = window.OMEGA_VISION, w = V.wants(text), rf = rfSettings();
  const doDetect = w.count || w.find || w.list || !seer || (rf && w.unknown), doRead = w.read || !seer;
  if (!doDetect && !doRead) return null;
  ui.work.hidden = false;
  const say = s => { ui.wt.textContent = s; };
  const t0 = Date.now(), out = [], notes = [];
  for (const [i, im] of imgs.slice(0, 3).entries()) {
    if (stopFlag) break;
    const tag = imgs.length > 1 ? `Photo ${i + 1}: ` : '';
    const opts = { onStatus: say, roboflow: rf };
    const [dr, tr] = await Promise.all([
      doDetect ? V.detect(im.data, opts).catch(e => ({ err: e.message })) : null,
      doRead ? V.ocr(im.data, { onStatus: say }).catch(e => ({ err: e.message })) : null]);
    if (opts.rfError) step(ui, `⚠️ Roboflow didn't work (${opts.rfError}), used OMEGA's own finder`);
    const all = dr && dr.objects ? dr.objects : [];
    // a thing the 80-word finder doesn't know ("hammers") but your Roboflow model does
    const uk = w.unknown && w.unknown.toLowerCase().replace(/(?:es|s)$/, ''), norm = l => l.toLowerCase().replace(/[-_]+/g, ' ');
    const custom = !w.targets.length && uk ? all.filter(d => norm(d.label).includes(uk) || uk.includes(norm(d.label).replace(/s$/, ''))) : [];
    const shown = w.targets.length ? all.filter(d => w.targets.includes(d.label)) : custom.length ? custom : all;
    const r = { tag, all, shown, custom: custom.length ? custom[0].label : '', engine: dr && dr.engine, text: tr && tr.text || '', words: tr && tr.words || [], derr: dr && dr.err, terr: tr && tr.err };
    out.push(r);
    if (dr && !dr.err) step(ui, `🔎 ${tag}found ${all.length ? V.sayCounts(all) : 'nothing it knows'} (${r.engine})`);
    if (tr && !tr.err) step(ui, `🔤 ${tag}${r.text ? 'read ' + r.text.split('\n').length + ' line' + (r.text.split('\n').length > 1 ? 's' : '') + ' of text' : 'no text'}`);
    // the photo with boxes, right above the answer (only what was asked for, numbered when counting)
    if ((shown.length || (w.read && r.words.length)) && !stopFlag) {
      try {
        const url = await V.annotate(im.data, shown, { number: w.count, words: w.read && !shown.length ? r.words : null });
        let box = ui.el.querySelector('.visionpics'); if (!box) { box = document.createElement('div'); box.className = 'visionpics'; ui.ans.parentNode.insertBefore(box, ui.ans); }
        const f = document.createElement('figure'); f.innerHTML = `<img alt="Your photo with boxes around what OMEGA found"><figcaption></figcaption>`; f.querySelector('img').src = url;
        f.querySelector('figcaption').textContent = tag + (shown.length ? V.sayCounts(shown) : 'text found');
        box.appendChild(f);
      } catch (e) { }
    }
    notes.push(`${tag || 'The photo: '}${dr ? (dr.err ? 'object finder failed' : `object finder (${r.engine}, knows ${rf && r.engine === 'Roboflow' ? 'the things in the user\'s Roboflow model' : '80 everyday things like people, cars, animals, phones, cups, furniture; NOT tools, brands, clothes or plants by type'}) found: ${all.length ? V.sayCounts(all) : 'none of the things it knows'}`) : ''}${tr ? (tr.err ? '; text reader failed' : `; text in the photo: ${r.text ? '"' + clip(r.text, 1500) + '"' : 'none'}`) : ''}`);
  }
  turn.think = 'What OMEGA\'s finder and reader saw:\n' + notes.join('\n');
  showThoughts(ui, '<think>' + turn.think + '</think>', t0, true); try { ui.think.querySelector('summary').textContent = '👁 What OMEGA saw'; } catch (e) { }
  // answers it can give by itself, instantly
  const one = out.length === 1 ? out[0] : null;
  let answer = '';
  if (one && PURE_COUNT.test(text) && (w.targets.length || one.custom) && !one.derr) {
    const n = one.shown.length, lab = w.targets.length === 1 ? w.targets[0] : one.custom || null;
    const what = lab ? V.named(lab, n) : (one.shown.length ? V.sayCounts(one.shown) : (text.match(/(?:how many|count(?: the| all the| all)?|number of|find(?: all| the| all the| every| any)?|spot(?: the)?|box(?: the)?|label(?: the)?)\s+([a-z ]{2,30}?)(?:\s+(?:are|is|in|do|can|you|there|here)\b|[?.!]|$)/i) || [])[1] || 'of those');
    answer = n ? (lab ? `I count **${n} ${what}** in your photo. I drew a box around each one.` : `I found **${V.sayCounts(one.shown)}**. Boxes are on the photo.`) : `I don't see any ${lab ? V.named(lab, 2) : what} in this photo.`;
    if (n >= 12) answer += ' With this many, a few small or hidden ones may be missed.';
    answer += `\n\n*Found on your ${DEVICE} by OMEGA's object finder${one.engine && one.engine !== 'test' ? ' (' + one.engine + ')' : ''}.*`;
  } else if (one && PURE_READ.test(text) && !one.terr) {
    answer = one.text ? `Here's the text in your photo:\n\n${one.text.split('\n').map(l => '> ' + l).join('\n')}` : "I couldn't find any readable text in this photo. If there is some, try a closer, sharper shot.";
  }
  return { notes: notes.join('\n'), answer, out, w };
}
// ---------------- optional cloud brain (OpenRouter, free models, your own key stays on this device) ----------------
// two cloud brains: your own OpenRouter key if you added one, otherwise Pollinations' free brain (no key, no signup, text only)
if (/[?&]nocloud\b/.test(location.search)) window.__omegaNoCloud = true; if (/[?&]nosnap\b/.test(location.search)) window.__omegaNoSnap = true; // test switches
const cloudOn = () => settings.cloud !== false && navigator.onLine !== false && !window.__omegaNoCloud;
// ---- your saved AI keys: add as many as you want; OMEGA tries them in order and skips any that fail ----
function cloudKeys() {
  if (!Array.isArray(settings.cloudKeys) || settings.cloudKey) { // move a key saved by an older OMEGA into the list
    const old = (settings.cloudKey || '').trim(); settings.cloudKeys = Array.isArray(settings.cloudKeys) ? settings.cloudKeys : [];
    if (old && !settings.cloudKeys.includes(old)) settings.cloudKeys.unshift(old); delete settings.cloudKey; store.set('settings', settings);
  }
  return settings.cloudKeys;
}
const keyCool = {}; // keys that just failed rest for a bit so answers stay fast
const curKey = () => usableKeys()[0] || ''; // the first key OMEGA can actually use
const cloudFree = () => !curKey();
const polliKey = () => /^(sk_|pk_|plln_)/.test(curKey()); // a free Pollinations key (enter.pollinations.ai): faster, and the cloud can see photos
// OMEGA's own brain switchboard (Vercel): tries free top AI brains in order (DeepSeek, Gemini, Groq, NVIDIA, OpenRouter, GLM, Mistral, Cloudflare).
// Its keys live on the server, never in this public code. If it's not set up or all are busy, OMEGA uses the Pollinations free brain, then the phone brain.
const HUB = 'https://omega-brain.vercel.app';
let hub = store.get('hub', { ready: [], t: 0 });
const hubUp = () => !!(hub.ready && hub.ready.length > 0 && Date.now() >= hubCoolUntil);
const hubReady = () => cloudProvider() === 'free' && hubUp();
let hubCoolUntil = 0;
async function checkHub() {
  try { const r = await fetch(HUB + '/api/health', { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); hub = { ready: Array.isArray(j.ready) ? j.ready : [], t: Date.now() }; }
  catch (e) { hub = { ready: [], t: Date.now() }; } // down or gone: don't wait on it
  store.set('hub', hub);
  try { syncCloud(); } catch (e) { }
}
if (!window.__omegaNoCloud) { setTimeout(checkHub, 1500); setInterval(checkHub, 10 * 60 * 1000); }
// which cloud brain your key is for (you paste one key in Settings; OMEGA works out the rest)
function cloudProvider() {
  return keyProvider(curKey());
}
function keyProvider(key, forceFree) {
  const k = (key || '').trim();
  if (!k || forceFree) return 'free';
  const m = (settings.keyMeta || {})[k]; if (m && m.prov && m.prov !== 'auto') return m.prov; // you picked it in Settings
  return guessProvider(k);
}
function guessProvider(k) {
  if (/^sk-or-/.test(k)) return 'openrouter';
  if (/^sk-ant-/.test(k)) return 'anthropic';
  if (/^nvapi-/.test(k)) return 'nvidia';
  if (/^hf_/.test(k)) return 'huggingface';
  if (/^xai-/.test(k)) return 'xai';
  if (/^sk-[0-9a-f]{32}$/.test(k)) return 'deepseek';  // DeepSeek keys: sk- and 32 letters/numbers
  if (/^csk-/.test(k)) return 'cerebras';   // Cerebras (free tier): very fast
  if (/^sk-(proj-|svcacct-)?[A-Za-z0-9_-]{20,}$/.test(k) && !/^sk-ant-/.test(k)) return 'openai';
  if (/^AIza/.test(k)) return 'gemini';     // Google AI Studio (free tier): smart, sees photos, thinks out loud
  if (/^gsk_/.test(k)) return 'groq';       // Groq (free tier): super fast big open models
  if (/^(sk_|pk_|plln_)/.test(k)) return 'polli';
  if (/^[0-9a-f]{32}\.[A-Za-z0-9]{10,}$/.test(k)) return 'glm';
  if (/^(tgp_v1_)?[0-9a-f]{64}$/.test(k)) return 'together';
  if (/^[A-Za-z0-9]{32}$/.test(k)) return 'mistral';
  return 'unknown';
}
const keyName = k => { const m = (settings.keyMeta || {})[k]; return (m && m.name) || CLOUD_NAME[keyProvider(k)] || 'Key'; };
// services that answer straight from your phone (OpenAI-style); NVIDIA, GLM and Claude keys need a server, so OMEGA can't use them directly
const EXTRA = {
  deepseek: { url: 'https://api.deepseek.com/chat/completions', models: ['deepseek-chat', 'deepseek-reasoner'] },
  mistral: { url: 'https://api.mistral.ai/v1/chat/completions', models: ['mistral-medium-latest', 'mistral-small-latest', 'mistral-large-latest'], sees: true },
  huggingface: { url: 'https://router.huggingface.co/v1/chat/completions', models: ['openai/gpt-oss-120b', 'deepseek-ai/DeepSeek-V3.1', 'Qwen/Qwen3-235B-A22B-Instruct-2507', 'meta-llama/Llama-3.3-70B-Instruct'] },
  xai: { url: 'https://api.x.ai/v1/chat/completions', models: ['grok-4-fast', 'grok-4', 'grok-3-mini'], sees: true },
  together: { url: 'https://api.together.xyz/v1/chat/completions', models: ['openai/gpt-oss-120b', 'meta-llama/Llama-3.3-70B-Instruct-Turbo', 'deepseek-ai/DeepSeek-V3'] },
};
const NO_PHONE = { nvidia: 'NVIDIA', glm: 'GLM (Zhipu)', anthropic: 'Claude (Anthropic)', unknown: 'this key' };
const SEES = p => ['gemini', 'polli', 'openai'].includes(p) || !!(EXTRA[p] && EXTRA[p].sees); // OpenRouter's free models are text only
const usableKeys = () => cloudKeys().filter(k => !NO_PHONE[keyProvider(k)]);
const cloudSees = () => usableKeys().some(k => SEES(keyProvider(k))) || (!usableKeys().length && SEES(cloudProvider())); // can it look at photos itself?
const CLOUD_NAME = { free: 'the free cloud brain', gemini: 'Gemini', groq: 'Groq', polli: 'Pollinations', openrouter: 'OpenRouter', openai: 'ChatGPT (OpenAI)', cerebras: 'Cerebras', deepseek: 'DeepSeek', mistral: 'Mistral', huggingface: 'Hugging Face', xai: 'Grok (xAI)', together: 'Together AI', nvidia: 'NVIDIA', glm: 'GLM (Zhipu)', anthropic: 'Claude (Anthropic)', unknown: 'Unknown key' };
// best models first; if one isn't on your free plan (or is busy) OMEGA tries the next one and remembers what worked
const CLOUD_MODELS = {
  gemini: ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'],
  groq: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'moonshotai/kimi-k2-instruct', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b'],
  openrouter: ['deepseek/deepseek-chat-v3.1:free', 'deepseek/deepseek-r1:free', 'openrouter/free'],
  openai: ['gpt-5.5-mini', 'gpt-5-mini', 'gpt-4.1-mini', 'gpt-4o-mini'],
  cerebras: ['gpt-oss-120b', 'qwen-3-235b-a22b-instruct-2507', 'llama-3.3-70b'],
};
let cloudCoolUntil = 0, cloudCoolKnown = false; // after a "too many requests" from the free brain, let the phone brain answer for a bit
// 3.25.0: free no-key backup brains for when the free cloud (Pollinations) is at its limit or down. Both answer straight from the
// phone (CORS *), no key, no account. ch.at caps answers at ~400 words (and says "stop"), LLM7 has a small free hourly allowance,
// so they're only used for normal chat answers (not long code), and only when the main free brain can't answer right now.
const FREE_BACKUPS = [
  { name: 'ch.at', url: 'https://ch.at/v1/chat/completions' },
  { name: 'LLM7', url: 'https://api.llm7.io/v1/chat/completions', model: 'gpt-oss:20b' },
];
const backupCool = {};
async function freeBackup(msgs, o, sig) {
  if ((o.maxTokens || 0) > 2000) return null; // long code: a capped answer would cut the app in half
  for (const b of FREE_BACKUPS) {
    if (Date.now() < (backupCool[b.name] || 0)) continue;
    try {
      const r = await fetch(b.url, { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(b.model ? { model: b.model } : {}), messages: msgs, stream: true, max_tokens: o.maxTokens, temperature: o.temperature }) });
      if (r.ok && r.body) return { r, name: b.name };
      let wait = 0; try { const j = await r.json(); wait = retryWait(r.headers.get('retry-after'), j, (j.error && j.error.message) || ''); } catch (_) { }
      backupCool[b.name] = Date.now() + (wait ? wait * 1000 : r.status === 429 ? 60000 : 5 * 60000);
    } catch (e) { if (sig.aborted) throw e; backupCool[b.name] = Date.now() + 5 * 60000; }
  }
  return null;
}
let cloudAbort = null; const cloudAborts = new Set();
// ---------------- OMEGA tests the apps and games it makes (like a developer would) ----------------
// Runs the app in a hidden, locked-down frame, taps its buttons and the screen, and collects any errors.
function selfTest(code, ms = 2600) {
  return new Promise(res => {
    const id = 't' + Math.random().toString(36).slice(2);
    const probe = `<script>(function(){var id=${JSON.stringify(id)},errs=[];function send(m){try{parent.postMessage(Object.assign({omegaTest:id},m),'*')}catch(e){}}
window.addEventListener('error',function(e){errs.push(String(e.message||'script error')+(e.lineno?' (line '+e.lineno+')':''))});
window.addEventListener('unhandledrejection',function(e){errs.push('Promise error: '+String(e.reason&&e.reason.message||e.reason))});
var ce=console.error;console.error=function(){errs.push('console.error: '+[].map.call(arguments,String).join(' '));try{ce.apply(console,arguments)}catch(e){}};
var acts=0,loops=0;window.addEventListener('submit',function(e){e.preventDefault()});window.alert=window.confirm=window.prompt=function(){acts++;return ''};
try{['setTimeout','setInterval','requestAnimationFrame','fetch','open'].forEach(function(n){var o=window[n];if(o)window[n]=function(){acts++;if(n==='setInterval'||n==='requestAnimationFrame')loops++;return o.apply(window,arguments)}});var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P)['fillRect','clearRect','strokeRect','fillText','strokeText','drawImage','fill','stroke','putImageData'].forEach(function(n){var o=P[n];if(o)P[n]=function(){acts++;return o.apply(this,arguments)}});var M=window.HTMLMediaElement&&HTMLMediaElement.prototype;if(M&&M.play){var mp=M.play;M.play=function(){acts++;try{return mp.apply(this,arguments)}catch(e){}}}if(window.AudioContext){var ao=AudioContext.prototype.createOscillator;if(ao)AudioContext.prototype.createOscillator=function(){acts++;return ao.apply(this,arguments)}}var ls=window.localStorage;if(ls&&ls.setItem){var si=ls.setItem;ls.setItem=function(){acts++;return si.apply(ls,arguments)}}}catch(e){}
window.addEventListener('load',function(){setTimeout(function(){var dead=[],tried=0,mo=null;try{
[].forEach.call(document.querySelectorAll('input:not([type]),input[type=text],input[type=search],input[type=number],textarea'),function(i){try{if(!i.value&&!i.disabled&&!i.readOnly){i.value=i.type==='number'?'5':'Test';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}}catch(e){}});
try{mo=new MutationObserver(function(){});mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})}catch(e){}
var chk0=function(x){return !loopy&&ACT.test(String(x.innerText||x.value||'').trim())},loopy=loops>0,ACT=/^((start|play|begin|roll|flip|spin|shuffle|deal|generate|new|get|draw|pick|add|calculate|calc|compute|convert|count|increment|tap|click)( [a-z0-9 ]{1,18})?|[0-9])[!.]?$/i,SKIP=/sound|music|mute|audio|share|copy|print|download|full ?screen|install|help|info|about|close|back|menu|settings|log ?in|sign/i;
var vals=function(){return [].map.call(document.querySelectorAll('input,textarea,select'),function(i){return i.value+(i.checked?'1':'0')}).join('|')+location.hash};
var b=[].slice.call(document.querySelectorAll('button,input[type=button],[onclick]')).slice(0,10);b.forEach(function(x){var v0=chk0(x)?vals():'';var lab=String(x.innerText||x.value||x.getAttribute('aria-label')||x.title||'').replace(/[^\\w +#]/g,' ').replace(/\\s+/g,' ').trim(),chk=!loopy&&!x.disabled&&x.isConnected&&x.offsetParent!==null&&ACT.test(lab)&&!SKIP.test(lab),e0=errs.length;if(mo)mo.takeRecords();acts=0;try{x.click()}catch(e){errs.push(String(e.message))}if(chk){tried++;var did=acts>0||(mo&&mo.takeRecords().length>0)||errs.length>e0||vals()!==v0;if(!did)dead.push(lab)}});
[].slice.call(document.querySelectorAll('[class*=cell],[class*=card],[class*=tile],[class*=key],[class*=mole],[class*=square]')).slice(0,6).forEach(function(x){try{x.click()}catch(e){errs.push(String(e.message))}});
var el=document.querySelector('canvas')||document.body,r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
var tch=null;try{tch=new Touch({identifier:1,target:el,clientX:cx,clientY:cy,pageX:cx,pageY:cy})}catch(e){}
['touchstart','touchend','mousedown','mouseup','click'].forEach(function(t){try{var isT=t.indexOf('touch')===0;if(isT&&!tch)return;var ev=isT?new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[tch],targetTouches:t==='touchend'?[]:[tch],changedTouches:[tch]}):new MouseEvent(t,{bubbles:true,clientX:cx,clientY:cy});el.dispatchEvent(ev)}catch(e){}});
['Space','ArrowUp','ArrowLeft','ArrowRight','Enter'].forEach(function(k){try{document.dispatchEvent(new KeyboardEvent('keydown',{key:k===' '?' ':k,code:k,bubbles:true}))}catch(e){}});
}catch(e){errs.push(String(e.message))}setTimeout(function(){send({done:1,errs:errs.slice(0,5),dead:dead.slice(0,3),tried:tried,buttons:document.querySelectorAll('button,input,canvas,[onclick]').length})},900)},1000)});})();<\/script>`;
    const html = withShim(/<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + probe) : probe + code);
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; // forms on, like the real player (a form's own "Add" button must work); the probe stops the page from reloading
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:700px;opacity:0;pointer-events:none;border:0';
    let fin = false; const done = r => { if (fin) return; fin = true; removeEventListener('message', on); clearTimeout(t); f.remove(); res(r); };
    const on = e => { const d = e.data; if (d && d.omegaTest === id && e.source === f.contentWindow) done({ errs: [...(d.errs || []), ...(d.dead || []).map(l => `BUTTON: tapping the "${clip(l, 30)}" button does nothing (nothing changes on the screen, no error). Make it work.`)], parts: d.buttons || 0, tried: d.tried || 0, dead: d.dead || [] }); };
    addEventListener('message', on);
    const t = setTimeout(() => done({ errs: [], parts: -1, timeout: true }), ms + 4000);
    f.srcdoc = html; document.body.appendChild(f);
  });
}
const lastHtml = t => { const all = [...String(t).matchAll(/```(html|htm)?\s*\n([\s\S]*?)```/gi)].filter(m => m[1] || /^\s*<(!doctype|html)/i.test(m[2])); return all.length ? all[all.length - 1] : null; };
// fix a bug the self-test found: first a small SEARCH/REPLACE fix (only the broken lines, ~20x less to write), else the whole file
async function fixBug(code, errText) {
  const sys = { role: 'system', content: systemPrompt(true, false) };
  if (code.length > 400 && settings.quickEdit !== false) {
    const ask = `This app has a problem. When I ran it and tapped around, and checked it for safety and the law, I got these:\n${errText}\n\nHere is the code:\n\n\`\`\`html\n${code}\n\`\`\`\n\nFind the cause and fix it. Do NOT write the whole file again. Reply with ONE short sentence saying what you fixed, then only the changes, each as a block exactly like this:\n<<<<<<< SEARCH\n(exact lines copied from the current code)\n=======\n(the fixed lines)\n>>>>>>> REPLACE\nThe SEARCH part must match the current code exactly, character for character, and be short. Make sure the whole app still works after the fix.`;
    if (window.OMEGA) window.OMEGA.lastFixPrompt = ask;
    try {
      const raw = thinkStrip(await cloudChat([sys, { role: 'user', content: ask }], { maxTokens: 2000, temperature: 0.2, onText: () => { } }) || '');
      const r = applyEdits(code, raw);
      if (r.n && !r.bad && r.code !== code && /<\/?(html|body|script|div|canvas)/i.test(r.code)) return { code: r.code, quick: true };
    } catch (e) { if (stopFlag) throw e; }
  }
  const raw = await cloudChat([sys, { role: 'user', content: `This app has a problem. When I ran it and tapped around, and checked it for safety and the law, I got these:\n${errText}\n\nHere is the code:\n\n\`\`\`html\n${code}\n\`\`\`\n\nFix it. Give back the WHOLE fixed file in one \`\`\`html block, then one short sentence about what you fixed.` }], { maxTokens: 6000, temperature: 0.2, onText: () => { } });
  const fx = lastHtml(thinkStrip(raw || ''));
  return fx ? { code: fx[2], quick: false } : null;
}
// 3.26.2: safety + legal check for every app OMEGA makes (Kevin's videos: keys anyone can read, open admin pages, trackers,
// Google Fonts (GDPR fines), sign-ups with no age check, subscriptions with no renewal terms, websites Google can't read).
// Easy ones are fixed right away without asking the AI (a key is NEVER left in, even if the AI fix fails); the rest go to the fix loop.
const SECRET_RE = /\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[abpr]-[A-Za-z0-9-]{20,}|[sr]k_live_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|hf_[A-Za-z0-9]{30,}|eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,})\b/g;
const TRACKER_RE = /<script\b[^>]*\bsrc=["'][^"']*(hotjar|fullstory|logrocket|clarity\.ms|mouseflow|smartlook|googletagmanager|google-analytics|posthog|mixpanel|segment\.(com|io)|heap(analytics)?\.|facebook\.net\/[^"']*fbevents|tiktok\.com\/i18n\/pixel)[^"']*["'][^>]*>\s*<\/script>/gi;
function safetyFixEasy(code) { // returns { code, did: [plain words] }
  const did = []; let c = code;
  if (SECRET_RE.test(c)) { SECRET_RE.lastIndex = 0; c = c.replace(SECRET_RE, 'PASTE_YOUR_KEY_HERE'); did.push('took a secret key out of the code (anyone could read it)'); }
  SECRET_RE.lastIndex = 0;
  const gf = /<link\b[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\s*|@import\s+url\(\s*["']?https?:\/\/fonts\.googleapis\.com[^)]*\)\s*;?/gi;
  if (gf.test(c)) { c = c.replace(gf, ''); did.push('removed Google Fonts (in Europe that can cost a fine per visitor); it uses the phone\'s own fonts'); }
  if (TRACKER_RE.test(c)) { TRACKER_RE.lastIndex = 0; c = c.replace(TRACKER_RE, ''); did.push('removed a tracker that recorded visitors'); }
  TRACKER_RE.lastIndex = 0;
  if (/<html[\s>]/i.test(c) || /<head[\s>]/i.test(c)) {
    if (!/<meta[^>]+name=["']?viewport/i.test(c)) { c = /<head[^>]*>/i.test(c) ? c.replace(/<head[^>]*>/i, m => m + '\n<meta name="viewport" content="width=device-width,initial-scale=1">') : c; did.push('added the phone screen setting (viewport)'); }
    if (!/<title>[^<]*\S[^<]*<\/title>/i.test(c) && /<head[^>]*>/i.test(c)) { const h = (/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(c) || [])[1]; c = c.replace(/<title>\s*<\/title>/i, '').replace(/<head[^>]*>/i, m => m + `\n<title>${esc(clip(String(h || 'My app').replace(/<[^>]+>/g, '').trim() || 'My app', 60))}</title>`); did.push('added a page title'); }
  }
  return { code: c, did };
}
function safetyIssues(code) { // what is still wrong after the easy fixes, as instructions the AI can act on
  const c = String(code), low = c.toLowerCase(), I = [];
  const signup = /type=["']?password/i.test(c) && /(sign ?up|create (an )?account|register)/i.test(c);
  if (/(localStorage|sessionStorage)\.setItem\([^)]*pass(word|wd)?\b/i.test(c)) I.push('SAFETY: the app saves a password in the browser storage. Never store passwords; remove that.');
  if (/\b(password|passwd|pass|passcode|pin|adminpass(word)?|admin_pass(word)?|secret)\s*(===?|!==?)\s*["'][^"']{2,}["']|["'][^"']{2,}["']\s*(===?|!==?)\s*(password|passwd|pass|passcode|pin)\b|prompt\([^)]*\)\s*(===?|!==?)\s*["'][^"']{2,}["']|(pw|pwd|pass|password|pin)\w*\.value\s*(===?|!==?)\s*["'][^"']{2,}["']/i.test(c)) I.push('SAFETY: a password is written inside the code (anyone can read it with View Source). Remove the hard-coded password check; for a personal app just leave the screen open, never fake a login.');
  if (/<input[^>]*(cc-number|card.?number|cvv|cvc|cc-csc)/i.test(c)) I.push('SAFETY: the app has its own credit card form. Remove it and use a "Pay" button that links to a Stripe Payment Link or PayPal checkout instead.');
  if (signup && !/\b(13|thirteen|18)\s*(\+|years|or older)|older than 1[38]|\bage\b|date of birth|birthday/i.test(c)) I.push('LEGAL: the sign-up form never asks for age (US COPPA fines for kids under 13). Add a required "I am 13 or older" checkbox.');
  if ((signup || /type=["']?email/i.test(c)) && /<form|type=["']?submit|sign ?up|subscribe|join/i.test(c) && !/privacy/i.test(c)) I.push('LEGAL: the app asks for an email but has no privacy note. Add one short line under the form saying what the email is used for and that it is never sold.');
  if (/\$\s?\d+(\.\d\d)?\s*(\/|per|a|every)\s*(mo|month|year|yr|week)/i.test(c) && /(subscribe|start (my |your )?(free )?trial|upgrade|buy|get pro)/i.test(c) && !/(renew|cancel)/i.test(c)) I.push('LEGAL: a subscription price has no renewal terms. Right next to the button add one line: it renews automatically every month (or year) at that price until cancelled, and how to cancel.');
  const site = /<(nav|header|footer)\b/i.test(c) || (c.match(/<section\b/gi) || []).length >= 2;
  if (site && !/<meta[^>]+name=["']?description/i.test(c)) I.push('WEBSITE: no meta description, so Google and AI search show nothing useful. Add <meta name="description"> with one clear sentence about the page.');
  if (site && !/<h1[\s>]/i.test(c)) I.push('WEBSITE: no <h1> heading. Add one clear main heading that says what the page is.');
  if (/<html(?![^>]*\blang=)/i.test(c) && site) I.push('WEBSITE: add lang="en" to the <html> tag.');
  return I;
}
async function testAndFix(ui, turn) {
  let m = lastHtml(turn.text); if (!m) return;
  const badge = (txt, cls) => { const b = document.createElement('div'); b.className = 'hint selftest ' + (cls || ''); b.textContent = txt; ui.ans.after(b); return b; };
  ui.work.hidden = false;
  { const fz = safetyFixEasy(m[2]); // safety first: a secret key never stays in the app, even for a moment
    if (fz.did.length) { turn.text = turn.text.replace(m[0], () => '```html\n' + fz.code + (fz.code.endsWith('\n') ? '' : '\n') + '```'); render(ui.ans, turn.text); fz.did.forEach(d => step(ui, '🔒 Safety: ' + d)); turn.safety = fz.did; m = lastHtml(turn.text); } }
  const issues0 = safetyIssues(m[2]); step(ui, issues0.length ? `🔒 Safety check: ${issues0.length} thing${issues0.length > 1 ? 's' : ''} to fix` : '🔒 Safety check: no keys in the code, no trackers, nothing that breaks the rules');
  ui.wt.textContent = '🧪 Testing the app…'; step(ui, '🧪 Testing the app: opening it and tapping its buttons');
  let r = await selfTest(m[2]); r.errs = [...r.errs, ...issues0];
  if (r.tried) step(ui, `🧪 Tapped ${r.tried} button${r.tried === 1 ? '' : 's'}: ${r.dead.length ? `${r.tried > r.dead.length ? `${r.tried - r.dead.length} work, ` : ''}"${clip(r.dead[0], 30)}" does nothing` : r.tried === 1 ? 'it works' : `all ${r.tried} work`}`);
  const safeNote = () => turn.safety && turn.safety.length ? ` 🔒 For safety OMEGA also ${turn.safety.join(', ')}.` : '';
  if (!r.errs.length) { step(ui, '✅ It runs with no errors'); badge((r.timeout ? '🧪 Tested: it loads (OMEGA could not finish the tap test).' : '✅ OMEGA tested it: it opens and reacts to taps with no errors.') + safeNote()); ui.wt.textContent = 'Tested the app'; turn.tested = 'ok'; return; }
  if (cloudOn() && !stopFlag) {
    // like Claude Code: fix only the lines that cause the error, test again, and try once more if an error is left
    let code = m[2], errs = r.errs, changed = 0, rounds = 0, quickN = 0;
    for (let round = 1; round <= 2 && errs.length && !stopFlag; round++) {
      ui.wt.textContent = round === 1 ? '🛠 Found a bug while testing. Fixing it…' : '🛠 One more bug left. Fixing it too…';
      step(ui, `🐞 Found a bug: ${clip(errs[0], 70)}`); step(ui, round === 1 ? '🛠 Fixing only the lines that cause it, then testing again' : '🛠 Fixing the bug that is left and testing again');
      let fx = null;
      try { fx = await fixBug(code, [...errs.filter(e => !/^(SAFETY|LEGAL|WEBSITE): /.test(e)).slice(0, 3), ...errs.filter(e => /^(SAFETY|LEGAL|WEBSITE): /.test(e)).slice(0, 8)].join('\n')); } catch (e) { if (stopFlag) break; }
      if (!fx || fx.code === code) break;
      fx.code = safetyFixEasy(fx.code).code; const r2 = await selfTest(fx.code); r2.errs = [...r2.errs, ...safetyIssues(fx.code)];
      if (r2.errs.length >= errs.length) break; // the fix didn't help: keep what we had
      const d = codeDiff(code, fx.code); changed += d.adds + d.dels; rounds = round; if (fx.quick) quickN++;
      step(ui, `✅ ${fx.quick ? `Small fix: changed ${d.adds + d.dels} line${d.adds + d.dels === 1 ? '' : 's'}` : 'Rewrote the file with the fix'}${r2.errs.length ? ', testing found one more' : ', tested again: no errors'}`);
      code = fx.code; errs = r2.errs;
    }
    if (rounds) {
      turn.text = turn.text.replace(m[0], () => '```html\n' + code + (code.endsWith('\n') ? '' : '\n') + '```'); render(ui.ans, turn.text);
      const how = quickN === rounds ? ` (changed ${changed} line${changed === 1 ? '' : 's'})` : '';
      const what = issues0.length && issues0.length === r.errs.length ? (rounds > 1 || issues0.length > 1 ? 'safety problems' : 'a safety problem') : rounds > 1 ? 'bugs' : 'a bug';
      badge((errs.length ? `🛠 OMEGA fixed some problems it found${how}. One may be left: ${clip(errs[0].replace(/^(SAFETY|LEGAL|WEBSITE|BUTTON): /, ''), 120)}` : `✅ OMEGA found ${what} while testing and fixed ${/s$/.test(what) ? 'them' : 'it'}${how}. It now runs with no errors and passes the safety check.`) + safeNote());
      ui.wt.textContent = 'Tested and fixed the app'; turn.tested = errs.length ? 'partly' : 'fixed'; turn.fixRounds = rounds; return;
    }
  }
  const sf = /^(SAFETY|LEGAL|WEBSITE): /.test(r.errs[0]), bt = /^BUTTON: /.test(r.errs[0]) && r.dead.length; const b = badge(sf ? `🔒 Safety check: ${clip(r.errs[0].replace(/^(SAFETY|LEGAL|WEBSITE): /, ''), 160)} ` : bt ? `🧪 OMEGA tested it: it opens with no errors, but tapping "${clip(r.dead[0], 30)}" did nothing. ` : `⚠️ While testing, OMEGA saw an error: ${clip(r.errs[0], 140)} `, 'warn');
  const fixBtn = document.createElement('button'); fixBtn.className = 'btn'; fixBtn.textContent = '🛠 Fix it'; b.appendChild(fixBtn);
  fixBtn.onclick = () => { if (busy) return; $('#codeChip').setAttribute('aria-pressed', 'true'); inp.value = `Fix this ${sf ? 'safety problem' : bt ? 'problem' : 'error'} in the app: ${clip(r.errs[0].replace(/^(SAFETY|LEGAL|WEBSITE|BUTTON): /, ''), 200)}`; grow(); send(); };
  ui.wt.textContent = 'Tested the app: found an error'; turn.tested = 'error';
}

// ================= CODE MODE like Claude Code: quick edits, "what changed", versions, undo =================
// Changing an app you already have ("make the button blue") no longer rewrites the whole file: the cloud brain sends only
// the lines that change (SEARCH/REPLACE blocks, like Claude Code and Aider). Faster, and big apps no longer get cut off.
const CODE_EDIT_WHEN = /\b(it|its|it's|this one|the (button|buttons|color|colors|background|text|title|font|game|app|page|player|score|speed|size|code|screen|layout)|bigger|smaller|change|fix|add|remove|delete|update|improve|instead|faster|slower|colou?rs?|rename|make (it|the|them|everything|all)|red|blue|green|yellow|orange|purple|pink|black|white|gr[ae]y|dark mode|light mode)\b/i;
const CODE_BUILD = /\b(make|build|create|code|write|program|design|develop|add|change|fix|remove|delete|update|improve|turn|put|let|use|app|game|website|web ?site|page|tool|calculator|timer|tracker|button|screen|colou?r|bigger|smaller)\b/i;
function isCodeEdit(text) {
  return !/^(?:please |can you |could you |now )?(write|create|build|code|generate|program)\b/i.test(text) && !/\b(a|an|another|new)\b[\w\s]{0,30}\b(app|game|calculator|website|site|page|tool|timer|script|program|function)\b/i.test(text) && CODE_EDIT_WHEN.test(text);
}
// the newest app in this chat (the one a change request is about)
function lastApp(turns) {
  const list = turns || (chat && chat.turns) || [];
  for (let i = list.length - 1; i >= 0; i--) { const t = list[i]; if (t.role === 'user') continue; const m = lastHtml(t.text); if (m) return { turn: t, code: m[2], ver: t.ver || 1 }; }
  return null;
}
// apply SEARCH/REPLACE blocks; a block whose SEARCH isn't found exactly is retried ignoring spaces at line ends/starts
function applyEdits(code, txt) {
  const re = /<{5,9} ?SEARCH[^\n]*\n([\s\S]*?)\n?={5,9}[^\n]*\n([\s\S]*?)\n?>{5,9} ?REPLACE/g;
  let m, n = 0, bad = 0;
  while ((m = re.exec(txt))) {
    n++; const [, find, put] = m;
    if (find && code.includes(find)) { code = code.replace(find, () => put); continue; }
    const norm = s => s.split('\n').map(l => l.trim()).join('\n').trim(), want = norm(find);
    const lines = code.split('\n'), k = find.trim().split('\n').length; let hit = -1;
    if (want) for (let i = 0; i + k <= lines.length; i++) if (norm(lines.slice(i, i + k).join('\n')) === want) { hit = i; break; }
    if (hit < 0) { bad++; continue; }
    lines.splice(hit, k, put); code = lines.join('\n');
  }
  return { code, n, bad };
}
// line diff (LCS) between two versions: what was added (+) and removed (−)
function codeDiff(a, b) {
  const A = String(a).split('\n'), B = String(b).split('\n');
  let s = 0; while (s < A.length && s < B.length && A[s] === B[s]) s++;
  let e = 0; while (e < A.length - s && e < B.length - s && A[A.length - 1 - e] === B[B.length - 1 - e]) e++;
  const a2 = A.slice(s, A.length - e), b2 = B.slice(s, B.length - e), out = [];
  if (a2.length * b2.length > 400000) { a2.forEach(l => out.push(['-', l])); b2.forEach(l => out.push(['+', l])); }
  else {
    const L = Array.from({ length: a2.length + 1 }, () => new Uint16Array(b2.length + 1));
    for (let i = a2.length - 1; i >= 0; i--) for (let j = b2.length - 1; j >= 0; j--) L[i][j] = a2[i] === b2[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0;
    while (i < a2.length || j < b2.length) {
      if (i < a2.length && j < b2.length && a2[i] === b2[j]) { out.push([' ', a2[i]]); i++; j++; }
      else if (j < b2.length && (i >= a2.length || L[i][j + 1] >= L[i + 1][j])) { out.push(['+', b2[j]]); j++; }
      else { out.push(['-', a2[i]]); i++; }
    }
  }
  return { lines: out.filter(x => x[0] !== ' '), adds: out.filter(x => x[0] === '+').length, dels: out.filter(x => x[0] === '-').length, at: s + 1 };
}
// under an edited app: "Edited · v2 · +3 −1 lines   Show changes   Undo"
function showChanges(ui, turn, prev) {
  const m = lastHtml(turn.text); if (!m || !prev || m[2] === prev.code) return;
  const d = codeDiff(prev.code, m[2]); if (!d.adds && !d.dels) return;
  turn.ver = (prev.ver || 1) + 1;
  const box = document.createElement('div'); box.className = 'changes';
  const rows = d.lines.slice(0, 60).map(([k, l]) => `<div class="${k === '+' ? 'add' : 'del'}">${k === '+' ? '+' : '−'} ${esc(clip(l, 160)) || '&nbsp;'}</div>`).join('') + (d.lines.length > 60 ? `<div class="more">…and ${d.lines.length - 60} more lines</div>` : '');
  box.innerHTML = `<div class="chead"><span>Edited · v${turn.ver} · <b class="cadd">+${d.adds}</b> <b class="cdel">−${d.dels}</b> line${d.adds + d.dels === 1 ? '' : 's'}</span><button class="linkbtn" data-a="diff">Show changes</button><button class="linkbtn" data-a="undo">Undo</button></div><div class="diff" hidden>${rows}</div>`;
  box.querySelector('[data-a=diff]').onclick = e => { const v = box.querySelector('.diff'); v.hidden = !v.hidden; e.currentTarget.textContent = v.hidden ? 'Show changes' : 'Hide changes'; };
  box.querySelector('[data-a=undo]').onclick = () => {
    const cur = lastHtml(turn.text); if (!cur) return;
    turn.text = turn.text.replace(cur[0], () => '```html\n' + prev.code + '```'); turn.ver = prev.ver || 1; turn.undone = true;
    render(ui.ans, turn.text); saveChats();
    box.innerHTML = `<div class="chead"><span>Undone · back to v${prev.ver || 1}. Your next change builds on this one.</span></div>`;
  };
  (ui.ans.parentNode.querySelector('.selftest:last-of-type') || ui.ans).after(box);
}
// what the screen shows while a quick edit is being written: the one-line plan, then a "Changing the code" card
function editingCard(out, ver) {
  const say = out.split(/<{5,9} ?SEARCH/)[0].replace(/```[\s\S]*$/, '').trim(), n = (out.match(/>{5,9} ?REPLACE/g) || []).length;
  return mdBlock(say || 'Working out what to change…') + `<div class="appcard building"><div class="appicon"><span class="spinner"></span></div><div class="appinfo"><b>Editing your app (v${ver} → v${ver + 1})<span class="dots"></span></b><div class="sub">Only changing what you asked · ${n ? n + ' change' + (n === 1 ? '' : 's') + ' written' : 'finding the right lines'}</div><div class="bar"><div class="fill indet"></div></div></div></div>`;
}
// returns true when the quick edit worked; false = fall back to rewriting the whole file (old way, nothing lost)
async function quickEdit(text, ui, turn, prev) {
  const ask = `Here is my current app:\n\n\`\`\`html\n${prev.code}\n\`\`\`\n\nChange request: ${text}\n\nDo NOT write the whole file again. Reply with ONE short sentence saying what you changed, then only the changes, each as a block exactly like this:\n<<<<<<< SEARCH\n(exact lines copied from the current code)\n=======\n(the new lines)\n>>>>>>> REPLACE\nThe SEARCH part must match the current code exactly, character for character, and be short (only the lines that change, plus a line around them if needed). Use as many blocks as needed. Make sure the app still works after the change.`;
  const messages = [{ role: 'system', content: systemPrompt(true, false) }, { role: 'user', content: ask }];
  if (window.OMEGA) window.OMEGA.lastPrompt = messages;
  step(ui, 'Plan: change only the lines you asked about, keep the rest of the app the same');
  ui.wt.textContent = 'Editing your app…'; ui.ans.innerHTML = editingCard('', prev.ver);
  const o = { ui, maxTokens: 3000, temperature: 0.2, onText: out => { ui.ans.innerHTML = editingCard(thinkStrip(out), prev.ver); toBottom(); } };
  let raw;
  try { raw = await cloudChat(messages, o); } catch (e) { if (stopFlag) throw e; try { raw = await cloudChat(messages, o); } catch (e2) { if (stopFlag) throw e2; return false; } }
  raw = thinkStrip(raw || '');
  const r = applyEdits(prev.code, raw);
  if (!r.n || r.bad || r.code === prev.code || !/<\/?(html|body|script|div|canvas)/i.test(r.code)) { step(ui, r.n ? 'A quick edit did not line up, so rewriting the whole file instead' : 'Rewriting the whole file'); return false; }
  const say = raw.split(/<{5,9} ?SEARCH/)[0].replace(/```[\s\S]*$/, '').trim() || 'Done, I made that change.';
  step(ui, `Changed ${r.n} part${r.n === 1 ? '' : 's'} of the code`);
  turn.text = say + '\n\n```html\n' + r.code + (r.code.endsWith('\n') ? '' : '\n') + '```';
  ui.wt.textContent = `☁️ Edited by ${o.model === 'free cloud' || !o.model ? 'the free cloud brain' : o.brain || CLOUD_NAME[cloudProvider()]}`;
  render(ui.ans, turn.text);
  return true;
}
// download an app as a real .html file (Files app on iPhone)
function downloadApp(code) {
  const name = (appTitle(code, appKind(code, '')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'omega-app') + '.html';
  const u = URL.createObjectURL(new Blob([code], { type: 'text/html' }));
  const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000); return name;
}

// ---------------- video editor ----------------
let videoBusy = false; // Stop also stops a video edit that's running
async function editVideo(text, files, ui, turn) {
  const V = window.OMEGA_VIDEO, vids = files.filter(f => f.kind === 'video'), imgs = files.filter(f => f.kind === 'image');
  const totalMB = files.reduce((n, f) => n + ((f.blob && f.blob.size) || 0), 0) / 1048576;
  if (totalMB > 150) { turn.text = `That's ${Math.round(totalMB)} MB of video. Your phone can edit up to about 150 MB at once without crashing. Try a shorter clip.`; render(ui.ans, turn.text); return; }
  ui.work.hidden = false;
  // iPhone/iPad: Safari closes tabs that use too much memory, so put the chat brain away while editing (it comes back in seconds)
  if (IS_IOS && engine && !loading) { ui.wt.textContent = '🎬 Making room for the video editor…'; await dropEngine(); }
  ui.wt.textContent = '🎬 Planning your edit…'; step(ui, '🎬 Working out the edit you want'); videoBusy = true;
  const rules = V.planFromText(text, vids.length, imgs.length);
  let plan = null;
  if (cloudOn()) { // the cloud brain understands messy requests best ("cut the boring part at the start and make it tiktok ready")
    try {
      const simple = rules.ops.length || rules.merge || rules.slideshow || rules.output !== undefined;
      const raw = await Promise.race([new Promise((_, no) => setTimeout(() => no(new Error('slow')), simple ? 9000 : 25000)), cloudChat([{ role: 'system', content: V.PLAN_HELP }, { role: 'user', content: `${vids.length ? `Video${vids.length > 1 ? 's' : ''}: ${vids.map((v, i) => `#${i + 1} is ${Math.round(v.duration || 0)} seconds`).join(', ')}.` : `${imgs.length} photos.`}\nRequest: ${text}` }], { maxTokens: 700, temperature: 0.1, onText: () => { } })]);
      const j = String(thinkStrip(raw)).match(/\{[\s\S]*\}/);
      if (j) plan = JSON.parse(j[0]);
    } catch (e) { plan = null; }
  }
  if (!plan || !Array.isArray(plan.ops)) plan = rules;
  else { plan.merge = plan.merge || rules.merge; plan.slideshow = plan.slideshow || rules.slideshow; if (!plan.ops.length && rules.ops.length) plan.ops = rules.ops; if (!plan.output || plan.output === 'mp4') plan.output = rules.output || plan.output; plan.compress = plan.compress || rules.compress; plan.transcript = plan.transcript || rules.transcript;
    const rc = rules.ops.find(o => o.op === 'captions'), pc = plan.ops.find(o => o && o.op === 'captions'); if (rc && pc) pc.style = rc.style; else if (rc && !pc) plan.ops.push(rc); }
  plan = V.cleanPlan(plan, { duration: vids[0] && vids[0].duration });
  if (!plan.ops.length && !plan.transcript && !(plan.merge && vids.length > 1) && !(imgs.length && !vids.length) && plan.output === 'mp4' && !plan.compress) {
    turn.text = 'I can edit that! Tell me what to do, for example:\n- "cut the first 3 seconds"\n- "make it vertical for TikTok" (add "blur the background" to keep the whole picture)\n- "add text \"DAY 1\" at the top"\n- "speed it up 2x" or "slow motion"\n- "mute it", "make it black and white", "turn it into a GIF"\n- "add captions" (it writes down what is said, TikTok style)\n- "transcribe it" to get the words\n- attach 2–3 clips and say "merge these"';
    ui.wt.textContent = '🎬 Video editor'; render(ui.ans, turn.text); return;
  }
  const t0 = Date.now();
  try {
    const r = await V.run(text, files, plan, msg => { ui.wt.textContent = '🎬 ' + msg; step(ui, '🎬 ' + msg); }, p => { ui.wt.textContent = `🎬 Editing… ${Math.round(p * 100)}%`; });
    if (stopFlag) { turn.text = '(stopped)'; render(ui.ans, turn.text); return; }
    if (r.transcript !== undefined) { // "transcribe this video": the words, with times
      const lines = []; let cur = null;
      for (const w of r.words || []) { if (!cur || w.s - cur.s > 8 || /[.!?]$/.test(cur.t)) { if (cur) lines.push(cur); cur = { s: w.s, t: w.t }; } else cur.t += ' ' + w.t; }
      if (cur) lines.push(cur);
      const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      turn.text = r.transcript ? `Here's what's said in the video:\n\n${lines.map(l => `**${mmss(l.s)}** ${l.t}`).join('\n')}` : "I couldn't hear any words in that video.";
      render(ui.ans, turn.text); ui.wt.textContent = `🎬 Transcribed on your phone in ${Math.round((Date.now() - t0) / 1000)}s`; return;
    }
    const say = V.describe(plan, vids.length, imgs.length).filter(x => r.captioned || !/captions|subtitles/.test(x));
    const name = `omega-${new Date().toISOString().slice(0, 10)}.${r.ext}`;
    const file = new File([r.blob], name, { type: r.type });
    const url = URL.createObjectURL(r.blob);
    turn.text = `${say.length ? `Done! I ${say.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : 'Here it is.'}${r.duration ? ` It's ${Math.round(r.duration * 10) / 10} seconds long.` : ''} Tap **Save** to keep it (it's not saved in the chat).${r.note ? ' ' + r.note : ''}`;
    render(ui.ans, turn.text);
    const card = document.createElement('div'); card.className = 'vidcard';
    card.innerHTML = (r.ext === 'gif' ? `<img src="${url}" alt="your GIF">` : r.ext === 'mp3' ? `<audio controls src="${url}"></audio>` : `<video controls playsinline src="${url}"></video>`) + `<div class="vidbtns"><button class="vsave">💾 Save</button><a class="vdl" href="${url}" download="${name}">Download</a><span class="hint">${(r.blob.size / 1048576).toFixed(1)} MB · ${Math.round((Date.now() - t0) / 1000)}s</span></div>`;
    card.querySelector('.vsave').onclick = async () => {
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      card.querySelector('.vdl').click();
    };
    ui.ans.after(card);
    ui.wt.textContent = `🎬 Edited on your phone in ${Math.round((Date.now() - t0) / 1000)}s`;
  } catch (e) {
    if (stopFlag) { turn.text = '(stopped)'; render(ui.ans, turn.text); return; }
    turn.text = `I couldn't finish that edit: ${e.message}. Try a shorter clip, or ask for one change at a time.`;
    render(ui.ans, turn.text);
  } finally { videoBusy = false; V.release().catch(() => { }); } // free the editor's memory after every job (it restarts in a second next time)
}
// The free cloud stops each answer after about 800 words-pieces. For long answers (whole apps and games),
// OMEGA asks it to keep going and stitches the parts together, so the code comes out complete.
// your key's brain first; if it fails (free limit reached, key problem), the free no-key cloud brain answers instead
// 3.25.0: the free cloud sometimes queues you behind your own last question for 30-50 s without saying "busy" (seen live).
// If it hasn't said a word after a few seconds, ask a free backup brain too and keep whichever starts talking first.
async function freeHedged(messages, o) {
  const hasPics = messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'image_url'));
  if (hasPics || o.bg || o.noHedge || (o.maxTokens || 0) > 2000 || hubReady() || !FREE_BACKUPS.some(b => Date.now() >= (backupCool[b.name] || 0))) return cloudChatLong(messages, o);
  const HEDGE = o.hedgeMs || (o.fast ? 2500 : o.deep ? 8000 : 5000), runs = []; let winner = null;
  const go = i => { const can = [], oi = { ...o, cancel: can, _out: o, ...(i ? { _backupOnly: true } : {}), onText: t => { if (winner == null && thinkStrip(t).trim()) { winner = i; runs.forEach((r, j) => { if (j !== i && r) { r.cancelled = true; r.can.forEach(f => f()); } }); } if (winner === i) o.onText(t); } };
    runs[i] = { can, cancelled: false }; return cloudChatLong(messages, oi).then(r => ({ r, oi, i })); };
  if (o.cancel) o.cancel.push(() => runs.forEach(r => r && r.can.forEach(f => f())));
  const p0 = go(0);
  const first = await Promise.race([p0.then(x => ({ ok: x }), e => ({ err: e })), sleep(HEDGE).then(() => null)]);
  if (first && first.ok) return first.ok.r;
  if (first && first.err) throw first.err;
  if (winner != null || stopFlag) return (await p0).r; // it's already talking: let it finish
  if (o.ui) { step(o.ui, '⏱ The free cloud brain is slow to start, asking the free backup brain too'); o.ui.wt.textContent = '☁️ Asking a faster brain too…'; }
  const p1 = go(1);
  const res = await new Promise((resolve, reject) => { const st = [null, null];
    const decide = () => { if (winner != null && st[winner]) { if (st[winner].ok) return resolve(st[winner].ok); winner = null; }
      if (winner == null) { const i = st.findIndex(x => x && x.ok); if (i >= 0) { winner = i; return resolve(st[i].ok); } }
      if (st[0] && st[1]) reject((st[0] && st[0].err) || (st[1] && st[1].err)); };
    [p0, p1].forEach((p, i) => p.then(x => { st[i] = { ok: x }; decide(); }, e => { st[i] = { err: e }; decide(); })); });
  o.model = res.oi.model || o.model; o.finish = res.oi.finish; if (o.ui && res.i) step(o.ui, `⚡ The free backup brain (${res.oi.model || 'backup'}) answered first`);
  return res.r;
}
async function cloudChat(messages, o) {
  const keys = usableKeys();
  if (!keys.length && !o._fb) return freeHedged(messages, o);
  if (!keys.length || o._fb) return cloudChatLong(messages, o);
  const hasPics = messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'image_url'));
  // the key that worked last time goes first, then the rest in the order you saved them (photos: only keys that can see)
  const last = store.get('keyOk', ''); let order = [...new Set([keys.includes(last) ? last : null, ...keys].filter(Boolean))];
  if (hasPics) order = order.filter(k => SEES(keyProvider(k)));
  if (o.fast) { const r = k => { const i = FAST_RANK.indexOf(keyProvider(k)); return i < 0 ? 50 : i; }; order = order.slice().sort((a, b) => r(a) - r(b)); } // small talk: the fastest brain first
  const ready = order.filter(k => !(keyCool[k] > Date.now())); if (ready.length) order = ready; // skip keys that just failed (for 10 minutes)
  let lastErr = null;
  // never wait forever on one slow brain: if it hasn't said a word after a few seconds, ask a backup too and keep whichever talks first
  if (!hasPics && !o.noHedge && !o.bg && order.length) {
    const HEDGE = o.hedgeMs || (o.fast ? 2500 : o.deep ? 8000 : 4500), ks = [order[0], order[1] || ''], runs = []; let winner = null; // '' = the free cloud brain
    const go = i => { const k = ks[i], can = [], oi = { ...o, key: k, _out: o, cancel: can, ...(k ? {} : { _fb: true }), onText: t => { if (winner == null && thinkStrip(t).trim()) { winner = i; runs.forEach((r, j) => { if (j !== i && r) { r.cancelled = true; r.can.forEach(f => f()); } }); } if (winner === i) o.onText(t); } };
      runs[i] = { can, cancelled: false }; return cloudChatLong(messages, oi).then(r => ({ k, r, oi })); };
    const finish = x => { if (x.k) { store.set('keyOk', x.k); o.brain = keyName(x.k); } else o.model = 'free cloud'; if (o.ui && runs[1]) step(o.ui, `⚡ ${x.k ? keyName(x.k) : 'The free cloud brain'} answered first`); return x.r; };
    const p1 = go(0);
    const first = await Promise.race([p1.then(x => ({ ok: x }), e => ({ err: e })), sleep(HEDGE).then(() => null)]);
    if (first && first.ok) return finish(first.ok);
    if (stopFlag) throw (first && first.err) || new Error('stopped');
    let res = null, errs = [];
    if (!first && winner == null) { // slow start: ask the backup too
      if (o.ui) { step(o.ui, `⏱ ${keyName(order[0])} is slow to start, asking ${ks[1] ? keyName(ks[1]) : 'the free cloud brain'} too`); o.ui.wt.textContent = '☁️ Asking a faster brain too…'; }
      const p2 = go(1);
      res = await new Promise(resolve => { const st = [null, null];
        const decide = () => { if (winner != null && st[winner]) { if (st[winner].ok) return resolve(st[winner].ok); winner = null; }
          if (winner == null) { const i = st.findIndex(x => x && x.ok); if (i >= 0) { winner = i; return resolve(st[i].ok); } }
          if (st[0] && st[1]) resolve(null); };
        [p1, p2].forEach((p, i) => p.then(x => { st[i] = { ok: x }; decide(); }, e => { st[i] = { err: e }; errs[i] = e; decide(); })); });
    } else if (!first || first.err == null) { try { res = await p1; } catch (e) { errs[0] = e; } } // the first brain is already talking: let it finish
    else errs[0] = first.err;
    if (res) return finish(res);
    if (stopFlag) throw errs[0] || errs[1] || new Error('stopped');
    ks.forEach((k, i) => { if (k && errs[i] && !(runs[i] && runs[i].cancelled)) { keyCool[k] = Date.now() + 10 * 60 * 1000; if (o.ui) step(o.ui, `↪️ ${keyName(k)} didn't answer (${clip(errs[i].message, 40)})`); } });
    try { syncCloud(); } catch (_) { }
    lastErr = errs[0] || errs[1] || null; order = order.slice(runs[1] ? 2 : 1); // the rest, one by one, the old way
  }
  for (const k of order) {
    const name = keyName(k);
    try { const r = await cloudChatLong(messages, { ...o, key: k, _out: o }); store.set('keyOk', k); o.brain = name; return r; }
    catch (e) {
      if (stopFlag) throw e; lastErr = e; keyCool[k] = Date.now() + 10 * 60 * 1000; try { syncCloud(); } catch (_) { }
      if (o.ui) { o.ui.wt.textContent = `☁️ ${name} didn't answer, trying the next brain…`; step(o.ui, `↪️ ${name} (key ••••${k.slice(-4)}) didn't answer (${clip(e.message, 40)})`); }
    }
  }
  if (hasPics) throw lastErr || new Error('none of your keys can see photos');
  if (o.ui) step(o.ui, '↪️ None of your keys answered, so the free cloud brain is answering');
  try { const r = await cloudChatLong(messages, { ...o, key: '', _fb: true, _out: o }); o.model = 'free cloud'; return r; }
  catch (e) { throw lastErr || e; }
}
async function cloudChatLong(messages, o) {
  let all = '', thoughts = '', parts = 0;
  const show = o.onText;
  while (true) {
    // continue from a whole line (continuing mid-word makes the brain garble code)
    if (parts) { const cut = all.lastIndexOf('\n'); if (cut > all.length - 400 && cut > 0) all = all.slice(0, cut + 1); }
    const prefix = all;
    const oo = { ...o, finish: '', onText: out => { const t = thinkStrip(out), th = thoughtsOf(out); if (!parts && th) thoughts = th; show((thoughts ? '<think>' + thoughts + '</think>' : '') + glue(prefix, t)); } };
    const tail = all.split('\n').slice(-7).join('\n');
    const msgs = parts ? [...messages, { role: 'assistant', content: all }, { role: 'user', content: `You were cut off. These are the last lines you wrote:\n${tail}\n\nContinue with the NEXT line after those. Do not repeat them, do not restart the code block, no intro. Finish the file.` }] : messages;
    let raw;
    if (!parts) raw = await cloudChatOnce(msgs, oo);
    else { // a later part failed (busy): wait and try again, and if it still fails keep what we have
      try { raw = await cloudChatOnce(msgs, oo); } catch (e) { if (stopFlag) break; await sleep(retryDelay(e, 10000)); cloudCoolUntil = 0; try { raw = await cloudChatOnce(msgs, oo); } catch (e2) { break; } }
    }
    o.got = true; o.finish = oo.finish; o.model = oo.model || o.model; if (o._out) { o._out.got = true; o._out.model = o.model; }
    if (stopFlag) return (thoughts ? '<think>' + thoughts + '</think>' : '') + all;
    const piece = thinkStrip(raw); if (!parts) thoughts = thoughtsOf(raw);
    all = glue(prefix, piece); parts++;
    const unfinished = o.finish === 'length' && ((all.match(/```/g) || []).length % 2 === 1 || !/[.!?)\]}>`"'*]\s*$/.test(all));
    if (!unfinished || parts >= 6) break;
    if (o.ui) o.ui.wt.textContent = `☁️ Writing a long answer… part ${parts + 1}`;
    const backupReady = (o.maxTokens || 0) <= 2000 && FREE_BACKUPS.some(b => Date.now() >= (backupCool[b.name] || 0));
    if (!backupReady) { for (let k = 0; k < 3 && Date.now() < cloudCoolUntil; k++) await sleep(8000); cloudCoolUntil = 0; } // a free backup brain can write the rest right away: no 8-24 s wait
  }
  return (thoughts ? '<think>' + thoughts + '</think>' : '') + all;
}
// join a continued answer to what came before: drop a restarted code fence and any repeated words
function glue(a, b) {
  if (!a) return b;
  if ((a.match(/```/g) || []).length % 2 === 1) b = b.replace(/^\s*```[\w-]*\s*\n/, '');
  // drop lines the brain repeated from the end of the last part
  const lastLines = a.split('\n').slice(-8).map(s => s.trim()).filter(Boolean);
  const bl = b.split('\n');
  while (bl.length && bl[0].trim() && lastLines.includes(bl[0].trim())) bl.shift();
  b = bl.join('\n');
  if (a.endsWith('\n')) b = b.replace(/^\n+/, '');
  return a + b;
}
// how long the cloud said to wait before asking again (seconds, 0 = it didn't say). Waiting exactly that long beats a fixed guess.
function retryWait(header, j, msg) {
  let w = 0; const h = String(header || '').trim();
  if (/^\d+(\.\d+)?$/.test(h)) w = +h; else if (h) { const t = Date.parse(h); if (t) w = (t - Date.now()) / 1000; }
  const e = j && (j.error && typeof j.error === 'object' ? j.error : j) || {};
  if (!w) w = +(e.retryAfterSeconds || e.retry_after || e.retryAfter || (j && (j.retryAfterSeconds || j.retry_after || j.retryAfter))) || 0;
  if (!w) { const m = String(msg || e.message || '').match(/(?:try again|retry|wait)[^0-9]{0,20}(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?|m|min|minutes?)\b/i); if (m) w = +m[1] * (/^ms|^milli/i.test(m[2]) ? 0.001 : /^m(in)?/i.test(m[2]) && !/^ms/i.test(m[2]) ? 60 : 1); }
  return w > 0 ? Math.min(Math.max(w, 0.3), 60) : 0;
}
const retryDelay = (e, dflt) => e && e.retryAfter ? Math.min(e.retryAfter * 1000 + 250, 20000) : dflt;
async function cloudChatOnce(messages, o) {
  const ctl = new AbortController(); cloudAbort = ctl; cloudAborts.add(ctl); const sig = ctl.signal; if (o.cancel) o.cancel.push(() => ctl.abort()); // each call has its own stop switch (team mode runs several at once)
  const t = setTimeout(() => ctl.abort(), 120000);
  const KEY = o.key != null ? o.key : curKey(); // team mode passes the key; otherwise the key being tried now
  try {
    const prov = o.key != null ? keyProvider(o.key) : cloudProvider();
    const free = prov === 'free';
    const plainMsgs = () => messages.map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : m.content.filter(p => p.type === 'text').map(p => p.text).join('\n') }));
    let early = null; // the free cloud is still cooling down from "too many requests": ask a free backup brain right away instead of waiting
    if (free && o._backupOnly) { early = await freeBackup(plainMsgs(), o, sig); if (!early) throw new Error('no free backup brain right now'); }
    else if (free && !hubUp() && Date.now() < cloudCoolUntil) { early = await freeBackup(plainMsgs(), o, sig); if (!early) throw Object.assign(new Error('free cloud brain is busy, try again in a minute'), cloudCoolKnown ? { retryAfter: (cloudCoolUntil - Date.now()) / 1000 } : {}); }
    const busyNote = setTimeout(() => { if (o.ui && !o.got) o.ui.wt.textContent = '☁️ The free cloud brain is busy, your answer is on the way…'; }, 9000);
    const textOnly = ms => ms.map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : m.content.filter(p => p.type === 'text').map(p => p.text).join('\n') }));
    const deep = !!o.deep; // Think chip on: think harder
    const request = model => {
      if (prov === 'gemini') return fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY.trim() },
        body: JSON.stringify({ model, messages, stream: true, max_tokens: Math.max(o.maxTokens, 4000), temperature: o.temperature, extra_body: { google: { thinking_config: { thinking_level: deep ? 'high' : 'low', include_thoughts: true } } } }) });
      if (prov === 'groq') return fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY.trim() },
        body: JSON.stringify({ model, messages: textOnly(messages), stream: true, max_tokens: o.maxTokens, temperature: o.temperature, ...(/gpt-oss|qwen3|r1/.test(model) ? { reasoning_format: 'parsed', reasoning_effort: deep ? 'high' : 'medium' } : {}) }) });
      if (prov === 'openai') return fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
        body: JSON.stringify({ model, messages, stream: true, max_completion_tokens: Math.max(o.maxTokens, 4000), ...(deep ? { reasoning_effort: 'high' } : {}) }) });
      if (prov === 'cerebras') return fetch('https://api.cerebras.ai/v1/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
        body: JSON.stringify({ model, messages: textOnly(messages), stream: true, max_completion_tokens: o.maxTokens, temperature: o.temperature }) });
      if (EXTRA[prov]) return fetch(EXTRA[prov].url, { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY.trim() },
        body: JSON.stringify({ model, messages: EXTRA[prov].sees ? messages : textOnly(messages), stream: true, max_tokens: o.maxTokens, temperature: o.temperature }) });
      if (prov === 'polli') return fetch('https://gen.pollinations.ai/v1/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ model: 'openai', messages, stream: true, max_tokens: o.maxTokens, temperature: o.temperature }) });
      if (prov === 'openrouter') return fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY, 'X-Title': 'OMEGA' },
        body: JSON.stringify({ model, messages, stream: true, max_tokens: o.maxTokens, temperature: o.temperature }) });
      return fetch('https://text.pollinations.ai/openai', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: textOnly(messages), stream: true, max_tokens: o.maxTokens, temperature: o.temperature, private: true, referrer: 'omega', ...(deep ? { reasoning_effort: 'high' } : {}) }) });
    };
    // pick the model: the one that worked last time first, then the rest of the list
    if (NO_PHONE[prov]) throw new Error(prov === 'unknown' ? 'OMEGA doesn\u2019t know what kind of key this is. Tap Edit in Settings and pick it' : CLOUD_NAME[prov] + ' keys only work through a server, not straight from a phone');
    if (EXTRA[prov] && !CLOUD_MODELS[prov]) CLOUD_MODELS[prov] = EXTRA[prov].models.slice();
    const list = CLOUD_MODELS[prov] ? [...new Set([settings.cloudModel && CLOUD_MODELS[prov].includes(settings.cloudModel) ? settings.cloudModel : null, store.get('cloudOk_' + prov), ...CLOUD_MODELS[prov]].filter(Boolean))] : [null];
    const textOnlyMsgs = messages.map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : m.content.filter(p => p.type === 'text').map(p => p.text).join('\n') }));
    let hubName = early ? early.name : '';
    let r = early ? early.r : null, used = null;
    if (!r && free && hubUp()) { // OMEGA's own switchboard first: the strongest free brains
      try {
        const h = await fetch(HUB + '/api/chat', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: textOnlyMsgs, max_tokens: o.maxTokens, temperature: o.temperature }) });
        if (h.ok && h.body) { r = h; hubName = h.headers.get('X-Omega-Provider') || 'free brain'; }
        else { hubCoolUntil = Date.now() + (h.status === 503 ? 60000 : 15000); try { await h.body?.cancel(); } catch (_) { } }
      } catch (e) { if (sig.aborted) throw e; hubCoolUntil = Date.now() + 15000; }
    }
    if (!r) for (const model of list) {
      try { r = await request(model); } catch (e) { if (sig.aborted || !free) throw e; const b = await freeBackup(textOnlyMsgs, o, sig); if (!b) throw e; r = b.r; hubName = b.name; break; } // the free cloud is down: a backup answers
      used = model;
      if (r.ok || !CLOUD_MODELS[prov] || ![400, 404, 429, 403, 503].includes(r.status) || r.status === 401) break;
      if (r.status === 400 || r.status === 403) { const body = await r.clone().text().catch(() => ''); if (/api[ _-]?key|invalid.*key|unauth|permission/i.test(body)) break; } // a bad key: don't try every model
      if (r.status === 403 && prov !== 'gemini') break;
      try { await r.text(); } catch (_) { } // try the next model
    }
    if (r && !r.ok && r.status === 404 && (EXTRA[prov] || prov === 'openai' || prov === 'cerebras')) { // none of the usual models exist: ask the service which ones it has
      try {
        const base = (EXTRA[prov] ? EXTRA[prov].url : prov === 'openai' ? 'https://api.openai.com/v1/chat/completions' : 'https://api.cerebras.ai/v1/chat/completions').replace(/\/chat\/completions$/, '');
        const ml = await (await fetch(base + '/models', { signal: sig, headers: { Authorization: 'Bearer ' + KEY.trim() } })).json();
        const ids = (ml.data || []).map(x => x.id).filter(id => !/embed|whisper|tts|audio|image|dall|moderation|rerank|ocr|guard/i.test(id));
        for (const model of ids.slice(0, 4)) { r = await request(model); used = model; if (r.ok) { CLOUD_MODELS[prov] = [model, ...CLOUD_MODELS[prov]]; break; } }
      } catch (_) { }
    }
    if (free && !hubName && r && !r.ok && [429, 402, 500, 502, 503, 504].includes(r.status)) { // at its limit or broken: ask a free backup brain now instead of waiting
      let wait = 0; const ra = r.headers.get('retry-after'); try { const j = await r.clone().json(); wait = retryWait(ra, j, (j.error && j.error.message) || j.message || ''); } catch (_) { wait = retryWait(ra, null, ''); }
      if (!o.bg && (r.status === 429 || r.status === 402)) { cloudCoolUntil = Date.now() + (wait ? wait * 1000 : 45000); cloudCoolKnown = !!wait; }
      const b = await freeBackup(textOnlyMsgs, o, sig);
      if (b) { try { await r.body?.cancel(); } catch (_) { } r = b.r; hubName = b.name; if (o.ui && !o.bg) step(o.ui, `↪️ The free cloud brain is at its limit, so the free backup brain (${b.name}) is answering`); }
    }
    if (r.ok && used && CLOUD_MODELS[prov]) store.set('cloudOk_' + prov, used);
    clearTimeout(busyNote);
    if (free && !hubName && !o.bg && (r.status === 429 || r.status === 402)) { cloudCoolUntil = Date.now() + 45000; cloudCoolKnown = false; } // the free cloud's per-minute limit: let the phone brain answer for a bit
    if (!r.ok) { let m = 'HTTP ' + r.status, wait = 0; const ra = r.headers.get('retry-after'); try { const j = await r.json(); m = (j.error && j.error.message) || j.message || m; wait = retryWait(ra, j, m); } catch (_) { wait = retryWait(ra, null, ''); } if (r.status === 401 || r.status === 403) m = 'the cloud key is not valid'; if (r.status === 402 && free) m = 'the free cloud is busy right now'; if (r.status === 429) m = 'free limit reached for now'; if ((r.status === 429 || r.status === 402) && wait && free && !hubName && !o.bg) { cloudCoolUntil = Date.now() + wait * 1000; cloudCoolKnown = true; } throw Object.assign(new Error(m), wait ? { retryAfter: wait } : {}); }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', reason = '', model = '', inThought = false;
    while (true) {
      const { done, value, stalled } = await (text.trim() ? Promise.race([rd.read(), sleep(o.stallMs || 12000).then(() => ({ done: true, stalled: true }))]) : rd.read()); // the answer already came but the stream never closes: don't keep you waiting
      if (stalled) { try { rd.cancel().catch(() => { }); } catch (_) { } break; }
      if (done) break;
      buf += dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop();
      for (const ln of lines) {
        const l = ln.trim(); if (!l.startsWith('data:')) continue; const d = l.slice(5).trim(); if (d === '[DONE]') continue;
        let j; try { j = JSON.parse(d); } catch (_) { continue; } if (j.error) throw new Error((j.error && j.error.message) || 'cloud error'); try { model = j.model || model; const ch0 = j.choices && j.choices[0]; if (ch0 && ch0.finish_reason) o.finish = ch0.finish_reason; const dl = (ch0 && ch0.delta) || {}; reason += dl.reasoning || dl.reasoning_content || ''; let ct = dl.content || ''; if (ct && (inThought || /<thought>/.test(ct))) { const parts = ct.split(/(<\/?thought>)/); ct = ''; for (const p of parts) { if (p === '<thought>') inThought = true; else if (p === '</thought>') inThought = false; else if (inThought) reason += p; else ct += p; } } if (dl.extra_content && dl.extra_content.google && dl.extra_content.google.thought) { reason += ct; ct = ''; } text += ct; } catch (_) { }
        o.got = true; o.onText(reason ? '<think>' + reason + (text ? '</think>' : '') + text : text);
        if (stopFlag) { ctl.abort(); break; }
      }
      if (stopFlag) break;
    }
    o.model = hubName || model || used || '';
    if (hubName === 'ch.at' && !o.finish || hubName === 'ch.at' && o.finish === 'stop') { if (text.length > 1400 && ((text.match(/```/g) || []).length % 2 === 1 || !/[.!?)\]}>`"'*]\s*$/.test(text))) o.finish = 'length'; } // it caps answers but says "stop": if it looks cut off, ask for the rest
    if (!text.trim() && !stopFlag) throw new Error('empty answer');
    return reason ? '<think>' + reason + '</think>' + text : text;
  } catch (e) { if (sig.aborted && stopFlag) return ''; if (sig.aborted) throw new Error('took too long'); throw e; }
  finally { clearTimeout(t); cloudAborts.delete(ctl); }
}
const toDataURL = buf => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(new Blob([buf], { type: 'image/jpeg' })); });
async function answerInCloud(text, live, att, ui, turn, media = []) {
  if (media.length && !cloudSees()) throw new Error('the free cloud brain cannot see photos, using OMEGA\'s eyes');
  ui.work.hidden = false; ui.wt.textContent = '☁️ Asking the cloud brain…';
  const codeMode = $('#codeChip').getAttribute('aria-pressed') === 'true';
  // changing the app you already have: send only the changed lines (fast), else fall back to the whole file
  const prevApp = codeMode && !media.length && !att && isCodeEdit(text) ? lastApp(chat.turns.slice(0, -1)) : null;
  if (prevApp && prevApp.code.length > 400 && settings.quickEdit !== false && await quickEdit(text, ui, turn, prevApp)) return;
  const files = att ? attText(att) : '';
  const content = (live ? 'LIVE INFO (fetched just now):\n' + clip(live, 11000) + '\n\n(Use the LIVE INFO above when it helps; it is current, so copy numbers exactly. For live facts (scores, prices, times, weather, news), if it does not have the exact detail, say so. For everything else, if the LIVE INFO is off-topic or empty, just answer from your own knowledge and do not mention the LIVE INFO at all.)' + '\n---\n' : '') + (files ? `Attached file(s):\n-----\n${clip(files, 30000)}\n-----\n\n` : '') + memoryHint(text) + text;
  let user = content;
  if (media.length) {
    const parts = [];
    for (const f of media) {
      if (f.kind === 'image') parts.push({ type: 'image_url', image_url: { url: await toDataURL(f.data) } });
      if (f.kind === 'video') { const { sampleVideoFrames } = await getWllama(); const fr = await sampleVideoFrames(f.blob, { maxFrames: 6, maxEdge: 512 }); for (const x of fr) { parts.push({ type: 'text', text: `Frame at ${Math.round(x.time)}s:` }); parts.push({ type: 'image_url', image_url: { url: await toDataURL(x.data) } }); } }
    }
    parts.push({ type: 'text', text: (media.some(f => f.kind === 'video') ? 'These are frames from my video, in order. ' : '') + content });
    user = parts;
  }
  const hist = historyFor(20000, true); if (hist.length) hist.pop(); // the cloud sees the newest code whole, so "make the buttons bigger" works
  // the free cloud cuts each answer at about 2,800 characters: ask for compact code so most apps fit in one go
  const compact = codeMode && cloudProvider() === 'free' && !hubReady() ? '\n\nKeep the html file compact so it fits in one reply: short CSS, short variable names, no comments, under about 2,500 characters if you can.' : '';
  const messages = [{ role: 'system', content: systemPrompt(codeMode, !!live) + compact }, ...hist, { role: 'user', content: user }];
  const quick = !codeMode && !media.length && !att && !live && isCasual(text); // small talk: fastest brain only, answers in about a second
  const t0 = Date.now(), o = { ui, deep: thinkOn() && !quick, fast: quick, stallMs: codeMode ? 25000 : 6000, maxTokens: codeMode ? 6000 : quick ? 300 : 2000, temperature: codeMode ? 0.3 : 0.6, onText: out => { showThoughts(ui, out, t0); render(ui.ans, thinkStrip(out), true); toBottom(); } };
  render(ui.ans, '', true); if (window.OMEGA) window.OMEGA.lastPrompt = messages;
  let raw;
  if (memPending) { ui.wt.textContent = '🧠 Saving a memory first…'; await Promise.race([memPending, sleep(12000)]); } // the free cloud answers one thing at a time
  let team = null;
  const tk = teamKeys();
  if (!quick && !media.length && tk.length >= 2 && teamWanted(text, codeMode, o.deep)) { try { team = await teamAnswer(messages, o, ui, tk, codeMode); } catch (e) { if (stopFlag) throw e; } if (team) raw = team.raw; }
  if (raw == null && stopFlag) raw = '';
  if (raw == null) try { raw = await cloudChat(messages, o); }
  catch (e) { if (stopFlag || !/empty answer|took too long|Failed to fetch|network|HTTP 5/i.test(e.message)) throw e; ui.wt.textContent = '☁️ Asking the cloud brain again…'; raw = await cloudChat(messages, o); } // the free cloud sometimes hiccups: one quick retry
  const th = thoughtsOf(raw); if (th) { turn.think = clip(th, 6000); showThoughts(ui, raw, t0, true); }
  turn.text = thinkStrip(raw).trim() || '(stopped)';
  if (team && team.team.length > 1) ui.wt.textContent = `👥 Team answer: ${team.team.join(' + ')} · combined by ${team.by}`;
  else if (team) ui.wt.textContent = `☁️ Answered by ${team.by}${team.model ? ' (' + team.model + ')' : ''}`;
  else ui.wt.textContent = `☁️ Answered by ${o.model === 'free cloud' ? 'the free cloud brain' : o.brain || CLOUD_NAME[cloudProvider()]}${o.model && o.model !== 'free cloud' ? ' (' + o.model.replace(/:free$/, '').replace(/^models\//, '') + ')' : ''}`;
  render(ui.ans, turn.text);
}
// ================= AGENT: OMEGA works in steps, and asks before it acts (like Claude) =================
// plan → use a tool → look at the result → next step. Reading a site or using a connector asks first:
// Allow once / Always allow / Deny. Risky things (delete, send, buy, post, install…) also ask "Are you sure?" and can never be always-allowed.
const AGENT_WHEN = /^(?:hey |yo |ok |omega,? )*agent\b[:,]?\s+\S|\b(use your tools|step by step using (the )?(web|internet|tools)|work (it|this) out step by step|look (it|this|that) up and then|research .{3,80} (and|then) (compare|pick|make|write|tell)|(go to|open|visit|check) (https?:\/\/)?[\w-]+(\.[\w-]+)*\.(com|org|net|io|dev|app|gov|edu|co|ai)\b\S* and)\b/i;
const AGENT_RISKY_WORDS = new Set('delete remove erase drop destroy overwrite send post publish tweet reply email buy order purchase pay checkout book reserve install uninstall upgrade update transfer create write edit modify move rename cancel subscribe run exec execute shell kill'.split(' '));
const agentRisky = name => String(name).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z]+/).some(w => AGENT_RISKY_WORDS.has(w));
const PC_WHEN = /\b(my (pc|computer|laptop|desktop computer)|on (the|my) (pc|computer|laptop)|(my|the) (desktop|documents|downloads|omega) folder|(in|from|on) my (files|folders?|desktop|documents|downloads)|screenshot (of )?(my|the) (screen|pc|computer|desktop)|what'?s on my (screen|pc|computer)|(take|grab) a screenshot|(in|on|with|using) my (pc'?s |computer'?s |own )?(browser|chrome|edge)|browser on my (pc|computer|laptop))\b/i;
const bridgeConn = () => plugSettings().conn.find(c => c.bridge);
const agentWanted = text => settings.agent !== false && (AGENT_WHEN.test(text) || (!!bridgeConn() && PC_WHEN.test(text)));
const agentLogAdd = (what, result) => { const L = store.get('agentLog', []); L.push({ t: Date.now(), what: clip(what, 160), result }); store.set('agentLog', L.slice(-100)); };
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
// the permission card: resolves 'once' | 'always' | 'deny'. Nothing is ever approved without a tap (saved "Always allow" was a tap too).
function askPermission(ui, p) {
  settings.allow = settings.allow || {};
  if (!p.risky && settings.allow[p.key]) { agentLogAdd(p.title, 'allowed (you said always)'); return Promise.resolve('always'); }
  return new Promise(resolve => {
    const card = document.createElement('div'); card.className = 'perm' + (p.risky ? ' risky' : '');
    const done = (r, line) => { if (card._done) return; card._done = true; const i = stopWaiters.indexOf(onStop); if (i >= 0) stopWaiters.splice(i, 1); card.className = 'perm small'; card.innerHTML = ''; card.textContent = line; agentLogAdd(p.title, r === 'deny' ? 'denied' : r === 'always' ? 'always allowed' : 'allowed once'); resolve(r); };
    const onStop = () => done('deny', `⛔ Stopped: ${p.title}`);
    const ask1 = () => {
      card.innerHTML = `<div class="ph">${p.risky ? '⚠️ ' : ''}OMEGA wants to <b>${esc(p.title)}</b></div>${p.detail ? `<div class="pd">${esc(clip(p.detail, 300))}</div>` : ''}<div class="pb"><button type="button" class="primary" data-p="once">Allow once</button>${p.risky ? '' : '<button type="button" data-p="always">Always allow</button>'}<button type="button" data-p="deny">Deny</button></div>`;
    };
    ask1(); stopWaiters.push(onStop);
    card.onclick = e => {
      const b = e.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p;
      if (a === 'deny' || a === 'no') return done('deny', `⛔ You said no: ${p.title}`);
      if (a === 'always') { settings.allow[p.key] = p.title; store.set('settings', settings); return done('always', `✓ Always allowed: ${p.title}`); }
      if (a === 'once' && p.risky) { card.innerHTML = `<div class="ph">⚠️ Are you sure? OMEGA will <b>${esc(p.title)}</b>.</div><div class="pd">This can change or send something for real, and it may not be undoable.</div><div class="pb"><button type="button" class="primary" data-p="sure">Yes, do it</button><button type="button" data-p="no">Cancel</button></div>`; return; }
      return done('once', `✓ Allowed once: ${p.title}`);
    };
    ui.ans.before(card); toBottom();
  });
}
// 3.31.0: "take over" (like Claude in Chrome): the PC browser hit a sign-in box. OMEGA never types passwords or codes,
// so Kevin types them himself on the PC, then taps "I'm done, go on". Resolves 'go' | 'stop'.
function takeOver(ui, page) {
  return new Promise(resolve => {
    const card = document.createElement('div'); card.className = 'perm takeover';
    const done = (r, line) => { if (card._done) return; card._done = true; const i = stopWaiters.indexOf(onStop); if (i >= 0) stopWaiters.splice(i, 1); card.className = 'perm small'; card.innerHTML = ''; card.textContent = line; agentLogAdd('Sign in yourself on your PC' + (page ? ' (' + hostOf(page) + ')' : ''), r === 'go' ? 'you signed in, went on' : 'stopped'); resolve(r); };
    const onStop = () => done('stop', '⛔ Stopped at the sign-in');
    card.innerHTML = `<div class="ph">🔑 <b>Your turn on your PC</b></div><div class="pd">This page${page ? ' (' + esc(hostOf(page)) + ')' : ''} wants you to sign in. Type your password or code yourself in the browser window on your PC. OMEGA never types those.</div><div class="pb"><button type="button" class="primary" data-t="go">I'm done, go on</button><button type="button" data-t="stop">Stop</button></div>`;
    card.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; b.dataset.t === 'go' ? done('go', '✓ You signed in. Going on') : done('stop', '⛔ You stopped at the sign-in'); };
    stopWaiters.push(onStop); ui.ans.before(card); toBottom();
  });
}
// ---- OMEGA Bridge (your PC): every tool call needs a fresh one-time approval, which OMEGA only asks for after you tap Allow ----
const BRIDGE_SAY = { list_allowed_folders: 'See which PC folders OMEGA may look at', list_files: 'List the files in a folder', read_file: 'Read a file', search_files: 'Search your files by name', screenshot: 'Take a screenshot of your PC screen', write_file: 'Save a file', run_command: 'Run a command',
  browser_open: 'Open a page in the browser', browser_look: 'Look at the browser page', browser_click: 'Click on the page in the browser', browser_type: 'Type on the page in the browser', browser_scroll: 'Scroll the page in the browser', browser_select: 'Pick a choice on the page in the browser', browser_close: 'Close the browser' };
let bridgePageNow = ''; // the address open in the PC browser right now (shown on click/type cards so Kevin knows where)
// what the card shows: the exact file + first lines, or the exact command + folder (so Kevin sees what he is saying yes to)
const bridgeDetail = (name, a) => { a = a || {}; if (name === 'write_file') { const L = String(a.content == null ? '' : a.content).split(/\r?\n/); return `${a.overwrite ? 'REPLACE' : 'New file'}: ${a.path || '?'}\n${L.length} lines:\n${L.slice(0, 6).join('\n')}${L.length > 6 ? '\n…' : ''}`; } if (name === 'run_command') return `Command: ${a.command || '?'}\nIn folder: ${a.folder || 'your first allowed folder'}`;
  if (name === 'browser_open') return `Page: ${a.url || '?'}`;
  if (name === 'browser_click') return `Click: ${/^\d+$/.test(String(a.target)) ? 'item number ' + a.target : '"' + clip(String(a.target || '?'), 80) + '"'}${bridgePageNow ? '\nOn: ' + bridgePageNow : ''}`;
  if (name === 'browser_type') return `Type: "${clip(String(a.text == null ? '' : a.text), 120)}"\nInto: ${/^\d+$/.test(String(a.target)) ? 'box number ' + a.target : clip(String(a.target || '?'), 60)}${a.enter ? '\nThen press Enter' : ''}${bridgePageNow ? '\nOn: ' + bridgePageNow : ''}`;
  if (name === 'browser_select') return `Pick: "${clip(String(a.choice == null ? '' : a.choice), 80)}"\nIn: ${/^\d+$/.test(String(a.target)) ? 'dropdown number ' + a.target : clip(String(a.target || '?'), 60)}${bridgePageNow ? '\nOn: ' + bridgePageNow : ''}`;
  if (name === 'browser_scroll') return `${a.to ? 'Scroll to: "' + clip(String(a.to), 60) + '"' : 'Scroll ' + (a.direction || 'down')}${bridgePageNow ? '\nOn: ' + bridgePageNow : ''}`;
  return Object.keys(a).length ? clip(JSON.stringify(a), 240) : ''; };
function bridgePairing(v) {
  try {
    const code = String(v).trim().replace(/^.*#bridge=/, '').replace(/[^\w-]/g, ''); if (code.length < 40) return null;
    const j = JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, '+').replace(/_/g, '/')))));
    if (!j || typeof j.u !== 'string' || typeof j.s !== 'string' || j.s.length < 40 || !/^(https:\/\/[\w.-]+(:\d+)?|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)\/mcp$/.test(j.u)) return null;
    return { name: 'My PC', url: j.u, token: j.s, bridge: true };
  } catch (e) { return null; }
}
async function bridgeCall(c, name, args, sure) { // sure = Kevin tapped Allow once AND "Are you sure? Yes" (only risky tools get that card)
  if (!(c.id in mcpSid)) await mcpConnect(c);
  const ap = await mcpRPC(c, 'omega/approve', sure ? { name, arguments: args, confirmed: true } : { name, arguments: args }); // the bridge refuses any call without this one-time approval
  const r = await mcpRPC(c, 'tools/call', { name, arguments: args, _meta: { 'omega/approval': ap.approval } });
  const txt = (r.content || []).filter(p => p.type === 'text').map(p => p.text).join('\n');
  if (r.isError) throw new Error(clip(txt || 'the PC said no', 120));
  const browser = /^browser_/.test(name), addr = /\nAddress: (\S+)/.exec(txt); if (browser) bridgePageNow = name === 'browser_close' ? '' : addr ? clip(addr[1], 120) : bridgePageNow;
  const shots = (r.content || []).filter(p => p.type === 'image' && /^image\/(png|jpeg|gif|webp)$/.test(p.mimeType) && typeof p.data === 'string').map(p => `data:${p.mimeType};base64,${p.data}`).slice(0, 2);
  let seen = '';
  if (shots.length && browser) seen = '\n(A picture of the browser window on the PC is shown to Kevin under the answer. The page text above is what it says.)';
  else if (shots.length) { // a key that can see describes it; otherwise be honest that nobody looked at the pixels
    const seer = usableKeys().find(k => SEES(keyProvider(k)) && !(keyCool[k] > Date.now()));
    if (seer) try { seen = thinkStrip(await cloudChat([{ role: 'user', content: [{ type: 'text', text: 'This picture is from my PC (' + clip(txt, 200) + '). Describe what it shows in 2-4 short lines: apps and windows open, text you can read, anything important.' }, ...shots.map(u => ({ type: 'image_url', image_url: { url: u } }))] }], { maxTokens: 400, temperature: 0.2, bg: true, onText: () => { } })).trim(); } catch (e) { }
    if (!seer && visionOn()) try { // 3.35.0: no seeing key: OMEGA's text reader reads the screen on the phone
      const b = await fetch(shots[0]).then(x => x.arrayBuffer()), t = await window.OMEGA_VISION.ocr(b);
      if (t && t.text) { const out = `\nTEXT ON THE SCREEN (OMEGA's text reader read it just now, on the phone; it can't see pictures or colors):\n${clip(t.text, 2500)}`; return { label: 'My PC', text: `YOUR PC (OMEGA Bridge), ${name}:\n` + clip(txt, 6000) + out, sources: [], shots, browser }; }
    } catch (e) { }
    seen = seen ? `\nWHAT IT SHOWS (${keyName(seer)} looked at it just now):\n${clip(seen, 1500)}` : '\n(The picture is shown to Kevin under the answer. Nobody looked at the pixels: no saved key can see pictures, so do not describe it, just say it is shown below.)';
  }
  return { label: 'My PC', text: `YOUR PC (OMEGA Bridge), ${name}:\n` + clip(txt, 6000) + seen, sources: [], shots, browser };
}
function showShots(ui, shots, replace) { // shown live under the answer, never saved in your chats (they can be big and private)
  let d = ui.el.querySelector('.pcshots'); if (!d) { d = document.createElement('div'); d.className = 'pagepics pcshots'; ui.ans.after(d); }
  if (replace) d.querySelectorAll('img.bshot').forEach(x => x.remove()); // browser steps: keep only the newest picture of the page
  for (const u of shots) { const im = new Image(); im.src = u; im.alt = 'From your PC'; if (replace) im.className = 'bshot'; im.onclick = () => window.open(u, '_blank'); d.appendChild(im); }
}
async function bridgeStopAll(msgEl) {
  const L = plugSettings().conn.filter(c => c.bridge); if (!L.length) { msgEl.textContent = 'No PC is connected.'; return; }
  for (const c of L) try { await mcpRPC(c, 'omega/stop', {}); msgEl.textContent = '⛔ Stopped. Your PC now refuses everything until you restart OMEGA Bridge on it.'; agentLogAdd('Stop everything on your PC', 'stopped'); } catch (e) { msgEl.textContent = `Couldn't reach your PC (${clip(e.message, 60)}). Close the OMEGA Bridge window on the PC to be sure.`; }
  renderAgent();
}
async function bridgePairFromLink() { // opened from the QR code on your PC: omega/#bridge=...
  if (!/^#bridge=/.test(location.hash)) return;
  const pc = bridgePairing(location.hash); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  if (!pc) { alert('That pairing link is broken. Scan the QR code on your PC again.'); return; }
  if (!confirm('Connect OMEGA Bridge on your PC?\n\nOMEGA will be able to look at the folders you allowed on your PC, take screenshots, save files there, run commands and use a browser window on it, but only after you tap Allow each time (and "Are you sure?" for saving, running, clicking or typing).')) return;
  const box = $('#connMsg'); if (await addConnector(pc, box)) { openSheet('#plugSheet'); renderPlugins(); $('#connMsg').textContent = box.textContent; } else alert(box.textContent || "Couldn't reach your PC. Is OMEGA Bridge still running there?");
}
function agentTools() {
  const P = plugSettings(), T = [];
  T.push({ name: 'web_search', args: '{"query":"search words"}', desc: 'search the internet (results + short snippets)', label: a => `🔎 Searching the web for "${clip(a.query, 50)}"`, run: a => toolWeb(String(a.query || '')) });
  if (toolOn('read')) T.push({ name: 'read_page', args: '{"url":"https://..."}', desc: 'open a web page and read its text (asks the user first)', label: a => `📄 Reading ${hostOf(a.url) || 'a page'}`,
    perm: a => ({ key: 'site:' + hostOf(a.url), title: `read pages on ${hostOf(a.url)}`, detail: a.url }), check: a => /^https?:\/\//i.test(String(a.url || '')) && hostOf(a.url) ? '' : 'read_page needs a full https:// link', run: a => toolRead(String(a.url)) });
  if (toolOn('read')) T.push({ name: 'look_at_pictures', args: '{"url":"https://..."}', desc: 'look at the pictures on a web page and say what they show (asks the user first)', label: a => `🖼 Looking at the pictures on ${hostOf(a.url) || 'a page'}`,
    perm: a => ({ key: 'site:' + hostOf(a.url), title: `read pages on ${hostOf(a.url)}`, detail: a.url }), check: a => /^https?:\/\//i.test(String(a.url || '')) && hostOf(a.url) ? '' : 'look_at_pictures needs a full https:// link', run: a => toolLookPics(String(a.url)) });
  if (toolOn('news')) T.push({ name: 'news', args: '{"query":"topic"}', desc: 'latest news headlines on a topic', label: a => `📰 Reading the news about "${clip(a.query, 40)}"`, run: a => toolNews(String(a.query || '')) });
  if (toolOn('weather')) T.push({ name: 'weather', args: '{"place":"city"}', desc: 'weather forecast for a place', label: a => `🌤 Checking the weather in ${clip(a.place || profile.city || 'your city', 30)}`, run: a => toolWeather('weather in ' + (a.place || profile.city || 'Los Angeles')) });
  for (const p of PLUGINS.filter(p => P.on.includes(p.id) && p.id !== 'trivia')) T.push({ name: 'plugin_' + p.id, args: '{"ask":"the question in plain words"}', desc: p.desc, label: () => `${p.icon} Using ${p.name}`, run: a => p.run(String(a.ask || '')) });
  for (const c of P.conn.filter(c => !c.web)) for (const t of (c.tools || []).filter(t => !(connOf(c).hide && connOf(c).hide.test(t.name))).slice(0, c.bridge ? 20 : 12)) {
    const risky = agentRisky(t.name) || !!(t.risky);
    if (c.bridge) { T.push({ name: ('pc__' + t.name).slice(0, 64), args: JSON.stringify(shortSchema(t.schema).args), desc: clip(`your PC (OMEGA Bridge): ${t.description}`, 200), label: a => `💻 ${BRIDGE_SAY[t.name] || 'Using your PC (' + t.name + ')'}${a && a.path ? ': ' + clip(a.path, 40) : a && a.name ? ': ' + clip(a.name, 30) : a && a.url ? ': ' + (hostOf(/^https?:/i.test(a.url) ? a.url : 'https://' + a.url) || clip(a.url, 30)) : ''}`,
      perm: a => ({ key: `pc:${t.name}`, risky, title: `${BRIDGE_SAY[t.name] ? BRIDGE_SAY[t.name].toLowerCase() : 'use ' + t.name} on your PC`, detail: bridgeDetail(t.name, a) }),
      run: a => bridgeCall(c, t.name, a || {}, risky) }); continue; }
    T.push({ name: (c.name.replace(/[^\w]+/g, '_') + '__' + t.name).slice(0, 64), args: JSON.stringify(shortSchema(t.schema).args), desc: clip(`${c.name}: ${t.description}`, 200), label: () => `🧩 Using ${c.name} (${t.name})`,
      perm: a => ({ key: `tool:${c.name}:${t.name}`, risky, title: `use ${c.name} → ${t.name}`, detail: Object.keys(a || {}).length ? clip(JSON.stringify(a), 240) : '' }),
      run: async a => ({ label: c.name, text: `${c.name.toUpperCase()} CONNECTOR, tool ${t.name}:\n` + clip(await mcpCall(c, t.name, a || {}), 5000), sources: [] }) });
  }
  return T;
}
// the first whole {...} in a reply (free brains sometimes write several JSON objects in a row)
function firstJSON(s) {
  const i = s.indexOf('{'); if (i < 0) return '';
  let d = 0, q = false, esc2 = false;
  for (let k = i; k < s.length; k++) { const c = s[k]; if (q) { if (esc2) esc2 = false; else if (c === '\\') esc2 = true; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && --d === 0) return s.slice(i, k + 1); }
  return '';
}
// 3.26.0: when the task names a website, the first step is always "open/read that page" (the planner's own rule), so OMEGA does it
// right away instead of waiting for the planner to say so (one less brain call before the first card: ~1-8 s on the free cloud)
function agentFirstStep(task, tools) {
  const m = /(?:^|[\s(])((?:https?:\/\/)?(?:[\w-]+\.)+(?:com|org|net|io|dev|app|gov|edu|co|ai|tv|gg|us|news)(?::\d+)?(?:\/[^\s)]*)?)(?=$|[\s),!?])/i.exec(task);
  if (!m || /@/.test(m[1])) return null;
  let url = (/^https?:\/\//i.test(m[1]) ? m[1] : 'https://' + m[1]).replace(/[.,;:]+$/, ''); try { url = new URL(url).href; } catch (e) { return null; } const host = hostOf(url);
  if (tools.some(t => t.name === 'pc__browser_open') && /\b(browser|chrome|edge)\b/i.test(task) && /\b(my|the) (pc|computer|laptop)\b|\bmy (own )?(browser|chrome|edge)\b/i.test(task)) return { plan: `Open ${host} in the browser on your PC, then go from there`, tool: 'pc__browser_open', args: { url } };
  if (/\b(pictures?|pics?|photos?|images?)\b/i.test(task) && tools.some(t => t.name === 'look_at_pictures')) return { plan: `Look at the pictures on ${host} first`, tool: 'look_at_pictures', args: { url } };
  if (!/^(google|bing|duckduckgo|yahoo|search\.yahoo)\.com$/.test(host) && tools.some(t => t.name === 'read_page')) return { plan: `Read ${host} first, then go from there`, tool: 'read_page', args: { url } };
  return null;
}
async function agentRun(text, ui, turn) {
  const tools = agentTools(), seen = new Set(), obs = [], tookOver = new Set(); let planned = false; // tookOver: one "your turn" card per sign-in page
  const task = text.replace(/^(?:hey |yo |ok |omega,? )*agent\b[:,]?\s*/i, '');
  let first = agentFirstStep(task, tools), dupOk = first ? 1 : 0;
  const sys = `You are OMEGA's agent planner. You get a task and tools. Work step by step: every reply picks ONE next tool call, or says you are done. You only know what the tool results tell you. Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}${profile.city ? `; the user is in ${profile.city}` : ''}.\nTools (name args: what it does):\n` + tools.map(t => `- ${t.name} ${t.args}: ${t.desc}`).join('\n') +
    '\nReply with ONLY one JSON object and nothing else:\n{"plan":"(first reply only) your plan in one short line","say":"what this step does, a few casual words","tool":"tool name","args":{...}}\nor, when you have enough to answer well (or nothing else would help): {"done":true}\nRules: at most 5 tool calls in total. Never repeat a call. If the task names a website or link, read that page first (read_page with the full https:// address). After a search, read the most useful page if the snippets are not enough. If the user said no to something, do not ask for it again: find another way or finish.' + (tools.some(t => t.name === 'pc__browser_open') ? ' PC browser: when the user wants something done in the browser on their PC, use pc__browser_open first; its result lists numbered things to click or type in. Then use pc__browser_type / pc__browser_click with that number as "target" (one step at a time, look at each result).' + (tools.some(t => t.name === 'pc__browser_scroll') ? ' To see more of a long page use pc__browser_scroll (direction down, or "to" some words). To pick from a dropdown use pc__browser_select with its number as "target" and the choice words as "choice".' : '') + ' Never type passwords or card numbers.' : '');
  ui.work.hidden = false;
  for (let i = 0; i < 6 && !stopFlag; i++) {
    ui.wt.textContent = i ? `🤖 Looking at what I found… (step ${i + 1})` : '🤖 Planning the steps…';
    const sofar = obs.length ? obs.map((o, k) => `#${k + 1} ${o.call}\n${clip(o.text, 2500)}`).join('\n\n') : '(nothing yet)';
    let out = '', j = null;
    if (first) { j = first; first = null; } else {
    try { out = await Promise.race([cloudChat([{ role: 'system', content: sys }, { role: 'user', content: `Task: ${task}\n\nResults so far:\n${clip(sofar, 9000)}\n\nYour next JSON:` }], { maxTokens: 400, temperature: 0, bg: true, onText: () => { } }), sleep(40000).then(() => '')]); } catch (e) { if (stopFlag) break; }
    try { j = JSON.parse(firstJSON(thinkStrip(out || ''))); } catch (e) { } } // some free brains write two or three steps at once: take the first
    if (!j) { if (!planned) return false; break; } // the planner was busy or broken: the normal answer path takes over
    if (!planned) { planned = true; step(ui, '🤖 Working on this in steps'); if (j.plan) step(ui, '📝 Plan: ' + clip(j.plan, 140)); }
    if (j.done || !j.tool || obs.length >= 5) break;
    const t = tools.find(x => x.name === j.tool), args = j.args && typeof j.args === 'object' ? j.args : {}, call = `${j.tool} ${JSON.stringify(args.url ? { ...args, url: (() => { try { return new URL(/^https?:/i.test(args.url) ? args.url : 'https://' + args.url).href; } catch (e) { return args.url; } })() } : args)}`; // same page = same step (example.com = example.com/)
    if (!t) { obs.push({ call, text: `There is no tool called ${j.tool}.` }); continue; }
    if (seen.has(call)) { if (dupOk-- > 0) continue; break; } seen.add(call); // the planner may repeat the step OMEGA already did by itself: skip it once
    const bad = t.check && t.check(args); if (bad) { obs.push({ call, text: bad }); continue; }
    if (t.perm) {
      const p = t.perm(args); step(ui, `🔐 Asking you: ${p.title}`); ui.wt.textContent = '🔐 Waiting for your OK…';
      const ok = await askPermission(ui, p);
      if (ok === 'deny') { step(ui, `⛔ Skipped: ${p.title}`); obs.push({ call, text: 'The user said NO to this. Do not do it or ask again.' }); if (stopFlag) break; continue; }
    }
    step(ui, t.label(args)); ui.wt.textContent = j.say ? '🤖 ' + clip(j.say, 80) : t.label(args);
    try { const r = await Promise.race([t.run(args), sleep(30000).then(() => { throw new Error('took too long'); })]); obs.push({ call, text: r.text }); (r.sources || []).forEach(s => turn.sources.push(s)); if (r.url && r.images) { if (chat) chat.lastPage = r.url; if (r.images.length && !turn.pics) turn.pics = r.images.slice(0, 4); } if (r.shots && r.shots.length) showShots(ui, r.shots, r.browser); step(ui, `✓ ${r.label || t.name} done`); if (t.perm) agentLogAdd(t.label(args), 'done'); }
    catch (e) { obs.push({ call, text: 'FAILED: ' + clip(e.message, 120) }); step(ui, `⚠️ ${t.name} didn't work (${clip(e.message, 40)})`); if (t.perm) agentLogAdd(t.label(args), 'failed: ' + clip(e.message, 60)); }
    const lastO = obs[obs.length - 1];
    if (lastO && lastO.call === call && /^pc__browser_/.test(j.tool) && /\nLOGIN NEEDED:/.test(lastO.text) && !stopFlag && !tookOver.has(bridgePageNow)) { tookOver.add(bridgePageNow); // the page wants a password or code: Kevin takes over
      step(ui, '🔑 Your turn: sign in on your PC'); ui.wt.textContent = '🔑 Waiting for you to sign in on your PC…';
      const go = await takeOver(ui, bridgePageNow);
      if (go !== 'go') { obs.push({ call: 'take over', text: 'Kevin did not sign in. Stop here and tell him the page needs him to sign in on the PC first.' }); break; }
      step(ui, '✓ You signed in, going on'); obs.push({ call: 'take over', text: 'Kevin signed in himself in the PC browser just now. Look at the page again (browser_look) before the next step.' });
      for (const c of [...seen]) if (/^pc__browser_look\b/.test(c)) seen.delete(c);
    }
  }
  if (stopFlag) { turn.text = obs.length ? 'Stopped. Here is what I had found so far:\n\n' + obs.map(o => clip(o.text, 600)).join('\n\n') : '(stopped)'; render(ui.ans, turn.text); return true; }
  const live = obs.length ? `AGENT RESULTS (you ran these steps just now for the task "${clip(task, 200)}"):\n\n` + obs.map((o, k) => `Step ${k + 1}: ${o.call}\n${clip(o.text, 3000)}`).join('\n\n') : '';
  step(ui, '✍️ Writing the answer');
  let ok = false;
  let lastE = null;
  for (let i = 0; i < 4 && !ok && !stopFlag; i++) { // the free cloud allows only so many calls a minute: keep trying by itself (Kevin never asks twice)
    if (i) { ui.wt.textContent = `☁️ The free cloud brain is busy. Still trying for you (${i}/3)…`; await sleep(retryDelay(lastE, 5000 * i)); cloudCoolUntil = 0; if (stopFlag) break; }
    try { await answerInCloud(task || text, i < 2 ? live : clip(live, 6000), null, ui, turn); ok = true; } catch (e) { lastE = e; }
  }
  if (!ok) { if (stopFlag) { turn.text = turn.text || '(stopped)'; render(ui.ans, turn.text); return true; } turn.text = obs.length ? "The cloud brain is busy, so here's exactly what I found:\n\n" + obs.map(o => clip(o.text, 900)).join('\n\n') : 'The cloud brain is busy right now and I could not finish the steps.'; render(ui.ans, turn.text); }
  return true;
}
// small talk ("hey what's up bro", "thanks", "lol"): one fast brain, no team, no deep thinking, answer right away
const CHAT_WORDS = new Set("hey hi hii hiii hello helo yo yoo sup wassup wazzup whats what's what up good how hows how's is it going are you u ya doing thanks thank thx ty tysm ok okay k kk cool nice lol lmao lmfao haha hahaha morning night afternoon evening gm gn bro bruh brother dude man omega nm nothing much not bet word sounds got perfect awesome great hru wyd wbu fam homie g yeah yea yep yup nah nope yes alright aight all right gang chief boss buddy pal there love ily appreciate it that's thats".split(' '));
const isCasual = t => { const w = String(t || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]+/g, ' ').trim().split(/\s+/).filter(Boolean); return w.length > 0 && w.length <= 8 && String(t).length <= 60 && w.every(x => CHAT_WORDS.has(x)); };
const FAST_RANK = ['groq', 'cerebras', 'gemini', 'openai', 'xai', 'deepseek', 'openrouter', 'mistral', 'together', 'huggingface', 'polli'];
// ---- team mode: ask all your AI keys at once, then one of them combines the best parts ----
const teamKeys = () => cloudKeys().filter(k => !NO_PHONE[keyProvider(k)] && !(keyCool[k] > Date.now()));
function teamWanted(text, codeMode, deep) {
  const m = settings.team || 'auto';
  if (m === 'off') return false; if (m === 'always') return true;
  return deep || codeMode || text.length > 180 || /\b(explain|why|how (do|does|can|should)|compare|vs\.?|versus|best|plan|strategy|analy[sz]e|research|pros and cons|decide|choose|essay|business|math|solve|prove|step by step|ideas?)\b/i.test(text);
}
const COMBINER_RANK = ['gemini', 'openai', 'xai', 'mistral', 'deepseek', 'openrouter', 'groq', 'cerebras', 'together', 'huggingface', 'polli'];
async function teamAnswer(messages, o, ui, keys, codeMode) {
  const names = keys.map(keyName), t0 = Date.now();
  ui.work.hidden = false; ui.wt.textContent = `👥 Asking ${keys.length} brains at once…`;
  step(ui, `👥 Asking ${keys.length} brains at once: ${names.join(', ')}`);
  const drafts = []; let pending = keys.length, firstAt = 0, wake = null;
  keys.forEach((k, i) => {
    const oi = { key: k, deep: o.deep, maxTokens: o.maxTokens, temperature: o.temperature, onText: () => { } };
    Promise.race([cloudChatLong(messages, oi), sleep(codeMode ? 100000 : 50000).then(() => { throw new Error('took too long'); })])
      .then(out => { const txt = thinkStrip(out).trim(); if (!txt) throw new Error('empty answer'); drafts.push({ k, name: names[i], text: txt, model: oi.model || '' }); store.set('keyOk', k); step(ui, `✓ ${names[i]} answered (${Math.round((Date.now() - t0) / 1000)}s)`); if (!firstAt && !stopFlag) { firstAt = Date.now(); o.onText(txt); ui.wt.textContent = `☁️ ${names[i]} answered · checking with the others…`; } }) // show the first answer right away (no blank "Thinking…" while the slow ones finish)
      .catch(e => { if (!stopFlag) { step(ui, `✗ ${names[i]} didn't answer (${clip(e.message, 40)})`); keyCool[k] = Date.now() + 10 * 60 * 1000; } })
      .finally(() => { pending--; wake && wake(); });
  });
  // wait for everyone, but once one has answered give the slow ones only a little longer
  while (pending > 0 && !stopFlag) {
    if (firstAt && Date.now() - firstAt > (codeMode ? 15000 : 5000)) { step(ui, `⏱ Not waiting for the slow ones`); break; }
    await new Promise(r => { wake = r; setTimeout(r, 500); });
  }
  if (stopFlag || !drafts.length) return null;
  ui.wt.textContent = `👥 ${drafts.length} of ${keys.length} brains answered`;
  if (drafts.length === 1) { o.onText(drafts[0].text); return { raw: drafts[0].text, team: [drafts[0].name], by: drafts[0].name, model: drafts[0].model }; }
  const ok = drafts.map(d => d.k);
  const comb = [...ok].sort((x, y) => { const r = p => { const i = COMBINER_RANK.indexOf(keyProvider(p)); return i < 0 ? 99 : i; }; return r(x) - r(y); })[0];
  const last = messages[messages.length - 1];
  const q = typeof last.content === 'string' ? last.content : last.content.filter(p => p.type === 'text').map(p => p.text).join('\n');
  const draftText = drafts.map((d, i) => `[Answer ${i + 1}]\n${clip(d.text, codeMode ? 14000 : 5000)}`).join('\n\n');
  const cm = [...messages.slice(0, -1), { role: 'user', content: q + `\n\n---\n(Private note for you, not from the user: ${drafts.length} other AI models already answered the message above. Their answers are below and may contain mistakes. Write the single best final answer to the user's message: keep what is correct and useful from each, fix any errors, drop repetition, and follow all your usual rules and the user's style.${codeMode ? ' For code: start from the strongest version, add real improvements from the others, and give ONE complete working file.' : ''} Never mention other models, answers, drafts or combining.)\n\n${draftText}` }];
  step(ui, `🧩 ${keyName(comb)} is combining the best parts`); ui.wt.textContent = '🧩 Combining the best parts…';
  const oc = { ...o, key: comb, maxTokens: Math.max(o.maxTokens, codeMode ? 8000 : 2500), onText: () => { } }; // the first answer stays on screen; the combined one replaces it in one go
  try {
    const out = await cloudChatLong(cm, oc);
    if (!thinkStrip(out).trim()) throw new Error('empty answer');
    if (!stopFlag) o.onText(out);
    return { raw: out, team: drafts.map(d => d.name), by: keyName(comb), model: oc.model || '' };
  } catch (e) {
    if (stopFlag) return null;
    step(ui, `↪️ Combining failed, using ${drafts[0].name}'s answer`);
    o.onText(drafts[0].text); return { raw: drafts[0].text, team: [drafts[0].name], by: drafts[0].name, model: drafts[0].model };
  }
}
// ask again: removes the last answer and gets a fresh one
function redoLast() {
  if (busy || !chat) return;
  const last = chat.turns[chat.turns.length - 1]; if (!last || last.role !== 'assistant') return;
  chat.turns.pop(); const bots = col.querySelectorAll('.msg.bot'); bots[bots.length - 1].remove();
  const u = chat.turns[chat.turns.length - 1]; if (!u || u.role !== 'user') return;
  send({ text: u.text, redo: true, att: liveAtt.get(u) || u.att });
}
// read an answer out loud (the phone's built-in voice)
function speak(text, btn) {
  if (!('speechSynthesis' in window)) return;
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); if (btn.classList.contains('on')) { btn.classList.remove('on'); return; } }
  document.querySelectorAll('[data-a=read].on').forEach(b => b.classList.remove('on'));
  const plain = String(text).replace(/```[\s\S]*?```/g, ' (code) ').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_#>`|]/g, '').replace(/\s+/g, ' ').trim();
  const u = new SpeechSynthesisUtterance(plain); u.lang = 'en-US'; u.rate = 1.05;
  u.onend = u.onerror = () => btn.classList.remove('on');
  btn.classList.add('on'); speechSynthesis.speak(u);
}
function addBot() {
  const d = document.createElement('div'); d.className = 'msg bot';
  d.innerHTML = '<div class="body"><div class="work" hidden><span class="spin"></span><span class="wt"></span></div><div class="think" hidden></div><div class="live" hidden></div><div class="md ans"><span class="typing"><i></i><i></i><i></i></span></div><div class="srcs"></div><div class="acts" hidden></div></div>';
  col.appendChild(d);
  new MutationObserver(() => { const w = d.querySelector('.wt'); const t = w.textContent, c = plainLead(t); if (c !== t) w.textContent = c; }).observe(d.querySelector('.wt'), { childList: true, characterData: true, subtree: true });
  const ui = { el: d, think: d.querySelector('.think'), work: d.querySelector('.work'), wt: d.querySelector('.wt'), live: d.querySelector('.live'), ans: d.querySelector('.ans'), srcs: d.querySelector('.srcs'), acts: d.querySelector('.acts') };
  d._ui = ui; return ui;
}
function showSources(ui, srcs, pics) {
  if (pics && pics.length && !ui.el.querySelector('.pagepics')) { const d = document.createElement('div'); d.className = 'pagepics'; d.innerHTML = pics.filter(p => /^https:\/\//.test(p.url)).slice(0, 4).map(p => `<a href="${esc(p.url)}" target="_blank" rel="noopener"><img src="${esc(picProxy(p.url))}" alt="${esc(p.alt || 'picture')}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></a>`).join(''); ui.srcs.before(d); }
  ui.srcs.innerHTML = (srcs || []).filter(s => /^https:\/\//.test(s.url)).slice(0, 8).map(s => { let h = ''; try { h = new URL(s.url).hostname.replace(/^www\./, ''); } catch (e) { } return `<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title)}">${esc(h === 'news.google.com' ? s.title : h || s.title)}</a>`; }).join('');
}
const ICO = (d, w = 18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I_COPY = ICO('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'), I_READ = ICO('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'), I_REDO = ICO('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>');
const I_UP = ICO('<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>'), I_DOWN = ICO('<path d="M7 13V4H4v9zM7 13l4 7a2 2 0 0 0 3-2l-1-4h5a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 16.8 4H7"/>');
function showActs(ui, turn, q) {
  ui.acts.hidden = false;
  ui.acts.innerHTML = `<button data-a="copy" aria-label="Copy" title="Copy">${I_COPY}<span class="sr">Copy</span></button>${'speechSynthesis' in window ? `<button data-a="read" aria-label="Read out loud" title="Read out loud">${I_READ}</button>` : ''}<button data-a="redo" aria-label="Get a new answer" title="Get a new answer">${I_REDO}</button><button data-a="up" class="${turn.fb === 'up' ? 'on' : ''}" aria-label="Good answer" title="Good answer">${I_UP}</button><button data-a="down" class="${turn.fb === 'down' ? 'on' : ''}" aria-label="Bad answer" title="Bad answer">${I_DOWN}</button>`;
  ui.acts.querySelector('[data-a=copy]').onclick = e => copyText(turn.text, e.currentTarget);
  const rd = ui.acts.querySelector('[data-a=read]'); if (rd) rd.onclick = e => speak(turn.text, e.currentTarget);
  ui.acts.querySelector('[data-a=redo]').onclick = redoLast;
  ui.acts.querySelector('[data-a=up]').onclick = e => {
    turn.fb = 'up'; e.currentTarget.classList.add('on'); ui.acts.querySelector('[data-a=down]').classList.remove('on');
    if (q && !liked.some(x => x.q === q && x.a === turn.text)) { liked.push({ q, a: turn.text, t: Date.now() }); liked = liked.slice(-300); store.set('liked', liked); }
    saveChats();
  };
  ui.acts.querySelector('[data-a=down]').onclick = e => { turn.fb = 'down'; e.currentTarget.classList.add('on'); ui.acts.querySelector('[data-a=up]').classList.remove('on'); saveChats(); openFeedback(q, turn.text); };
}
function staticTurns() {
  col.innerHTML = '';
  let lastQ = '';
  for (const t of chat.turns) {
    if (t.role === 'user') { addUser(t.text, t.att); lastQ = t.text; }
    else { const ui = addBot(); if (t.live) { ui.live.textContent = t.live; ui.live.hidden = false; } if (t.think || (t.steps && t.steps.length)) { ui.think.dataset.secs = '…'; ui.steps = t.steps || []; showThoughts(ui, t.think ? '<think>' + t.think + '</think>' : null, Date.now(), true); ui.think.querySelector('summary').textContent = t.think ? 'Show thinking' : `Show the ${ui.steps.length} step${ui.steps.length === 1 ? '' : 's'}`; } render(ui.ans, t.text); showSources(ui, t.sources, t.pics); showActs(ui, t, lastQ); }
  }
}

function grow() { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 200) + 'px'; const hasFiles = attachment && attachment.files.length && !attachment.files.some(f => f.loading); sendBtn.disabled = !busy && !inp.value.trim() && !hasFiles; } // a photo or video alone can be sent too
inp.addEventListener('input', grow);
// speed: open the connection to the brain while you type, so the answer doesn't wait for the handshake (test: first reply 450 ms -> 45 ms to connect)
const PROV_HOST = { gemini: 'https://generativelanguage.googleapis.com', groq: 'https://api.groq.com', openai: 'https://api.openai.com', cerebras: 'https://api.cerebras.ai', polli: 'https://gen.pollinations.ai', openrouter: 'https://openrouter.ai' };
let warmAt = 0;
function warmUp(force) {
  if (!force && Date.now() - warmAt < 15000) return; warmAt = Date.now();
  if (navigator.onLine === false) return;
  let hosts = ['https://text.pollinations.ai'];
  try { for (const k of cloudKeys().slice(0, 3)) { const pv = keyProvider(k), h = PROV_HOST[pv] || (EXTRA[pv] && new URL(EXTRA[pv].url).origin); if (h && !hosts.includes(h)) hosts.push(h); } } catch (_) { }
  document.querySelectorAll('link[data-warm]').forEach(l => l.remove());
  for (const h of hosts) { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = 'anonymous'; l.dataset.warm = '1'; document.head.appendChild(l); }
}
inp.addEventListener('input', () => warmUp());
inp.addEventListener('focus', () => warmUp());
setTimeout(() => warmUp(true), 1500);
// 3.31.0: while you type a question that fits one of your connectors ("is AA100 on time", "used tacomas near me"), open the
// connection to that connector early (the same trick as the brain warm-up), so its card doesn't wait for the handshake after you tap Send
const connWarmAt = {}; let connWarmT = 0;
function warmConn() {
  clearTimeout(connWarmT);
  connWarmT = setTimeout(() => {
    const t = inp.value; if (t.trim().length < 6 || navigator.onLine === false) return;
    let L = []; try { L = plugSettings().conn || []; } catch (_) { return; }
    for (const c of L) {
      const w = !c.bridge && c.url && connOf(c).when; let ok = false; try { ok = !!(w && w.test(t)); } catch (_) { } if (!ok) continue;
      let o; try { o = new URL(c.url.replace('{key}', 'k')).origin; } catch (_) { continue; }
      if (Date.now() - (connWarmAt[o] || 0) < 30000) continue; connWarmAt[o] = Date.now();
      const old = document.querySelectorAll('link[data-cwarm]'); if (old.length >= 6) old[0].remove();
      const l = document.createElement('link'); l.rel = 'preconnect'; l.href = o; l.crossOrigin = 'anonymous'; l.dataset.cwarm = '1'; document.head.appendChild(l);
    }
  }, 200);
}
inp.addEventListener('input', warmConn);
const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !coarse && !e.isComposing) { e.preventDefault(); send(); } });
const SEND_SVG = sendBtn.innerHTML, STOP_SVG = '<svg width="14" height="14" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor"/></svg>';
function setBusy(b) { busy = b; sendBtn.innerHTML = b ? STOP_SVG : SEND_SVG; sendBtn.setAttribute('aria-label', b ? 'Stop' : 'Send'); grow(); }
// Stop answers right away, even while the brain is still reading a long chat (it finishes reading quietly in the background)
let enginePending = null; const stopWaiters = [];
sendBtn.onclick = () => { if (busy) { stopFlag = true; stopWaiters.splice(0).forEach(f => f()); try { engine && engine.stop(); } catch (e) { } try { cloudAborts.forEach(c => c.abort()); } catch (e) { } if (videoBusy && window.OMEGA_VIDEO) OMEGA_VIDEO.release().catch(() => { }); try { cloudAbort && cloudAbort.abort(); } catch (e) { } } else send(); };

// short-lived cache of live lookups (same question within 90 s): no waiting twice for the same weather, scores or search
const liveCache = new Map(), LIVE_TTL = 90000;
const liveKey = (id, text, qtext) => /^(weather|news|web|wiki|sports|stocks|crypto|currency|read|pics|research)$/.test(id) || (/^plug:/.test(id) && id !== 'plug:trivia') ? id + '\u0001' + String(text).trim().toLowerCase() + '\u0001' + String(qtext).trim().toLowerCase() : '';
async function send(opts = {}) {
  if (busy) return;
  const att = opts.redo ? opts.att : attachment; // files the user attached (photos, a video, a PDF or text files)
  let text = String(opts.text ?? inp.value).trim();
  if (!text && !(att && att.files.length)) return;
  if (!text) text = att.files.some(f => f.kind === 'video') ? 'What happens in this video?' : att.files.some(f => f.kind === 'image') ? "What's in this photo?" : 'Summarize this file.';
  if (att && att.files.some(f => f.loading)) { showAttachment('Still reading your file… one sec.'); return; }
  if (!chat) { chat = { id: 'c' + Date.now(), title: clip(text, 60), turns: [], t: Date.now() }; col.innerHTML = ''; $('#title').textContent = chat.title; syncTop(); }
  const spoken = voiceAsk && !opts.redo; voiceAsk = false;
  if (!opts.redo) { inp.value = ''; attachment = null; showAttachment(); grow(); addUser(text, att); chat.turns.push(att ? { role: 'user', text, att: savedAtt(att) } : { role: 'user', text }); if (att) liveAtt.set(chat.turns[chat.turns.length - 1], att); }
  const ui = addBot(); toBottom(true);
  setBusy(true); stopFlag = false; stopWaiters.length = 0;
  const turn = { role: 'assistant', text: '', sources: [] };
  const appBefore = $('#codeChip').getAttribute('aria-pressed') === 'true' && isCodeEdit(text) ? lastApp(chat.turns.slice(0, -1)) : null; // for "Edited · v2 · +3 −1"
  try {
    const media = att ? att.files.filter(f => (f.kind === 'image' && f.data) || (f.kind === 'video' && f.blob)) : [];
    if (att && att.files.some(f => (f.kind === 'image' || f.kind === 'video')) && !media.length) { turn.text = 'That photo/video is no longer in memory (saved chats keep only a preview). Attach it again with 📎 and ask.'; render(ui.ans, turn.text); return; }
    // video editing: trim, cut, vertical, text, speed, GIF, merge clips, photo slideshows (all on the phone, free)
    if (att && window.OMEGA_VIDEO && OMEGA_VIDEO.wantsEdit(text, att.files)) {
      const edFiles = att.files.filter(f => (f.kind === 'video' && f.blob) || (f.kind === 'image' && f.data));
      if (edFiles.length) { await editVideo(text, edFiles, ui, turn); return; }
    }
    // 3.35.0 Code mode + a picture ("build this", a screenshot or a sketch): build the app from it instead of describing the photo
    let codeFromPic = false;
    if (media.length && !media.some(m => m.kind === 'video') && $('#codeChip').getAttribute('aria-pressed') === 'true' && /\b(build|make|create|code|recreate|clone|copy|turn (this|it) into|like this|(this|the) (design|layout|screen|ui|app|page|site|website|sketch|mock-?up|drawing|wireframe))\b/i.test(text) && !stopFlag) {
      const guide = '\n\n(I attached a picture of what I want: a screenshot, a sketch or a design. Build it to match: same layout top to bottom, the same labels, buttons and colors. Fill in sensible behavior for the buttons.)';
      if (cloudOn() && cloudSees()) { try { step(ui, '👁 Looking at your picture to build from it'); await answerInCloud(text + guide, '', att, ui, turn, media); return; } catch (e) { if (stopFlag) return; } }
      if (visionOn()) {
        try {
          ui.work.hidden = false; const V = window.OMEGA_VISION, im = media[0].data;
          const [t, d] = await Promise.all([V.ocr(im, { onStatus: s => { ui.wt.textContent = s; } }).catch(() => null), V.detect(im).catch(() => null)]);
          const n = t && t.text ? t.text.split('\n').length : 0;
          step(ui, n ? `🔤 Read ${n} line${n > 1 ? 's' : ''} from your picture to build from` : '🔤 No text in your picture, building from your words');
          text = text + `\n\n(I attached a picture of what I want: a screenshot, a sketch or a design. You can't see it, but OMEGA's text reader read it${t && t.text ? `. The text on it, top to bottom:\n${clip(t.text, 2000)}` : ' and found no text'}${d && d.objects && d.objects.length ? `\nThings in it: ${V.sayCounts(d.objects)}` : ''}\nBuild the app with these exact labels and in this order, as a clean modern design. Fill in sensible behavior for the buttons.)`;
          codeFromPic = true;
        } catch (e) { }
      }
    }
    if (media.length && !codeFromPic) {
      // 3.35.0 photo vision: find / count things (boxes on the photo) and read text on this device first
      let seen = null, mtext = text;
      if (visionOn() && !media.some(m => m.kind === 'video') && !stopFlag) {
        const seer = await seerReady();
        try { seen = await photoLook(text, media, ui, turn, seer); } catch (e) { seen = null; }
        if (seen && seen.answer) { turn.text = seen.answer; render(ui.ans, turn.text); ui.wt.textContent = '👁 Looked at your photo on this ' + DEVICE; return; }
        if (seen && seen.notes) {
          const note = `\n\n(OMEGA's object finder and text reader looked at the photo first:\n${seen.notes}\nUse this. Counts and text are from tools, so trust them for things they know.)`;
          if (!seer && cloudOn() && !stopFlag) { // nothing can see the pixels: answer from the finder + reader notes with the fast text brain
            try {
              await answerInCloud(`${text}\n\n(I attached ${media.length > 1 ? media.length + ' photos' : 'a photo'}. You can't see it, but OMEGA's object finder and text reader looked at it:\n${seen.notes}\nAnswer my question from that. Be honest: you know which everyday things are in it and any text, not colors or small details. If the question needs more than that, give your best answer and say a full look needs OMEGA's eyes. Don't mention "notes".)`, '', att, ui, turn);
              ui.wt.textContent = '👁 OMEGA found things and read the text, the cloud brain answered';
              eyesOffer(ui); return;
            } catch (e) { if (stopFlag) return; }
          }
          if (!seer) { // no brain at all can help right now: say what the finder and reader saw
            const o = seen.out;
            turn.text = o.map(r => `${r.tag}${r.all.length ? `I can see **${OMEGA_VISION.sayCounts(r.all)}**.` : "I couldn't spot any everyday things I know in it."}${r.text ? `\n\nText in it:\n\n${r.text.split('\n').map(l => '> ' + l).join('\n')}` : ''}`).join('\n\n');
            render(ui.ans, turn.text); ui.wt.textContent = '👁 Looked at your photo on this ' + DEVICE; eyesOffer(ui); return;
          }
          mtext = text + note;
        }
      }
      if (cloudOn() && cloudSees()) { try { step(ui, `👁 ${keyName(usableKeys().find(k => SEES(keyProvider(k))) || '') || 'The cloud brain'} is looking at your ${media.some(m => m.kind === 'video') ? 'video' : 'photo'}`); await answerInCloud(mtext, '', att, ui, turn, media); return; } catch (e) { if (stopFlag) return; ui.work.hidden = false; ui.wt.textContent = `Cloud brain unavailable, using OMEGA's own eyes`; } }
      await answerWithEyes(mtext, att, media, ui, turn); return;
    }
    // memory command
    // "remember that I..." saves it; "remember the plan we talked about?" is a question about the past, not a save
    const rem = /\?/.test(text) || /^(?:please\s+)?(?:do you\s+)?remember\s+(?:when|what|how|where|who|why|the time|that time|we|our|you|us|the \w+ (?:we|you|i))\b/i.test(text) ? null : text.match(/^(?:please\s+)?(?:remember|don'?t forget)(?:\s+that)?[:,]?\s+(.{3,})$/i);
    if (rem) turn.noMem = true;
    if (rem) { const f = rem[1].replace(/[.!]+$/, ''); facts.push(f); facts = facts.slice(-150); store.set('facts', facts); renderFacts(); }
    // well-known games: use OMEGA's tested game library (the phone brain is too small to write a whole game reliably)
    // learn the basics automatically: name and city
    const nm = text.match(/\b(?:my name is|my name's|call me|i'?m called)\s+([A-Z][a-z]{1,20})\b/i), ct = text.match(/\bi (?:live|stay|'m based|am based|live out) in ([A-Za-z][A-Za-z .'-]{2,30}?)(?:[,.!?]|\s+(?:and|but|so|bro)\b|$)/i);
    if (nm && !/^(not|just|so|the|a|later|back|tomorrow|today|tonight|now|soon|when|if|after|before|please|bro|asap|whenever|maybe|again|sometime|anytime)$/i.test(nm[1])) { profile.name = nm[1][0].toUpperCase() + nm[1].slice(1); store.set('profile', profile); fillProfile(); }
    if (ct && !NOT_PLACE.test(ct[1])) { profile.city = PLACE_ALIASES[ct[1].trim().toLowerCase()] || ct[1].trim(); store.set('profile', profile); fillProfile(); }
    // auto-memory (like ChatGPT's "Memory updated"): save clear facts about yourself, e.g. "I run a construction business in LA"
    if (!rem && settings.autoMemory !== false && !cloudOn() && !/\?\s*$/.test(text)) {
      const found = [];
      for (const part of text.split(/(?<=[.!])\s+|\s+(?:and|but)\s+(?=i\b|my\b)/i)) {
        const m = part.match(/^(?:yo|hey|so|btw|also|ok|okay|well|no|nah|nope|actually)?[,\s]*((?:i (?:run|own|work (?:at|as|for)|am a|'m a|am an|'m an|have (?:a|an|two|three|\d+)|drive|study|go to|play|like|love|hate|prefer|can't eat|don't eat|am allergic)|my (?:\w+ ){0,2}(?:is|are|was born))\b.{2,90})$/i);
        if (m && (m[1] = m[1].replace(/[,;]\s*(remember (that|this|it)|don'?t forget|ok|okay).*$/i, '')) && m[1].split(/\s+/).length >= 4 && !/\b(it|that|this|them|those|one)$/i.test(m[1].replace(/[.!]+$/, '')) && !/\b(name is|you|your|today|right now|tired|hungry|bored|gonna|going to|about to)\b/i.test(m[1])) found.push(m[1].replace(/[.!]+$/, '').trim());
      }
      const fresh = found.filter(f => !facts.some(x => x.toLowerCase() === f.toLowerCase()));
      if (fresh.length) { facts.push(...fresh); facts = facts.slice(-150); store.set('facts', facts); renderFacts(); turn.memo = fresh; }
    }
    // learning from corrections: "no, it's ..." / "that's wrong, ..." right after an answer becomes a lesson OMEGA follows next time
    if (!rem && !att && !/^(no+|nah|nope)\b[,.! ]*(worries|problem|prob|thanks|thank you|need|i'?m good|im good|all good|that'?s (it|all|fine|good)|it'?s (fine|ok|okay|good))\b/i.test(text) && /^(no+|nah|nope|wrong|that'?s (wrong|not right|incorrect|not true)|incorrect|actually|not quite)\b[,.! ]+\S/i.test(text) && text.split(/\s+/).length >= 4) {
      const prevA = [...chat.turns].slice(0, -1).reverse().find(t => t.role !== 'user');
      const prevQ = chat.turns.slice(0, -1).filter(t => t.role === 'user').pop();
      if (prevA && prevQ && !/```/.test(prevA.text || '')) { lessons.push({ q: clip(prevQ.text, 300), a: clip(prevA.text, 400), fix: clip(text, 400), t: Date.now(), auto: true }); lessons = lessons.slice(-100); store.set('lessons', lessons); renderFacts(); turn.memo = (turn.memo || []).concat(['learned from your correction']); }
    }
    if (rem) { turn.text = `Got it, I'll remember that: ${rem[1].replace(/[.!]+$/, '')}`; render(ui.ans, turn.text); return; } // saved; no brain needed
    if (/\b(make|build|create|code|write|give|gimme|want|play|game)\b/i.test(text)) {
      let game = null; try { game = (await import('./games.js?v=' + VERSION)).findGame(text); } catch (e) { }
      // "snake" alone could be the animal: only when it's clearly about a game
      if (game && game.key === 'snake' && !/\b(game|play)\b/i.test(text) && !/^(?:yo |hey |bro |omega )?(?:can you |could you |please )?(?:make|build|code|create|give)(?: me)?(?: a| the)? snake\b/i.test(text)) game = null;
      if (game && !/\b(make|build|create|code|write|give|gimme|play|game)\b/i.test(text)) game = null;
      if (!game && /\b(play|games?)\b/i.test(text) && /\b(want|wanna|let'?s|can i|could i|i'?m bored|bored|any|got|have)\b/i.test(text) && !/\b(won|win|score|tonight|lakers|rams|dodgers|nba|nfl|mlb|xbox|ps5|switch|steam)\b/i.test(text)) {
        turn.text = "I've got 5 games ready to play right here: **Flappy Bird** 🐤, **Snake** 🐍, **Pong** 🏓, **Breakout** 🧱 and **Tic-Tac-Toe** ❌. Just say which one, like \"play snake\".";
        render(ui.ans, turn.text); return;
      }
      if (game) {
        const code = game.make(), intro = `Here's your ${game.name} game ${game.emoji} It's from OMEGA's built-in game library, made for your phone.`;
        const lines = code.split('\n'), steps = 34;
        for (let i = 1; i <= steps && !stopFlag; i++) { render(ui.ans, intro + '\n\n```html\n' + lines.slice(0, Math.ceil(lines.length * i / steps)).join('\n'), true); toBottom(); await new Promise(r => setTimeout(r, 120)); }
        turn.text = intro + '\n\n```html\n' + code + '\n```';
        render(ui.ans, turn.text); toBottom();
        return;
      }
    }
    if (/^(what'?s|whats|what is|what was|what'?s|do you know|do you remember|remember|you remember|tell me)\s+my name\b|^who am i\b|\bwhat(?:'?s| is| was) my name\b/i.test(text) && profile.name) { turn.text = `Your name is ${profile.name}.`; render(ui.ans, turn.text); return; }
    // "what can you do?": a real list of OMEGA's abilities (the brain itself doesn't know them)
    if (!att && /^(?:yo |hey |so |ok |omega,? )*(?:what can (?:you|omega) do|what (?:are|r) (?:your|omega'?s) (?:features|abilities|skills)|what do you do|how do i use (?:you|omega|this)|help|what can i (?:ask|do with) (?:you|omega|this))\??$/i.test(text.trim())) {
      turn.text = `Here's what I can do for you:\n\n- **Chat and advice**: ask me anything. Online I use a big free cloud brain; offline, the brain on your phone.\n- **Plug-ins and connectors**: open the menu → 🧩 Plug-ins to add more (dictionary, recipes, 🍹 drinks, ❓ trivia, 🚀 rocket launches, 🏎️ Formula 1, 🚗 car recalls, 🌅 sunrise and sunset, 🚙 driving time, 🧮 Wolfram|Alpha math and science, 🔮 prediction-market odds, 🎁 free games, 🕹️ PC game prices, 🥫 food labels, 🎰 lottery numbers, 🌊 surf and waves, 🌊 tides, ⚠️ weather alerts, 🪂 Fortnite item shop and news, 📜 on this day in history and famous birthdays, music, books, TV, earthquakes, your own web services, and connectors like ✈️ Kiwi.com flights, 🏨 Trivago hotels, 🛒 AgentDeals prices, 🎟️ What's Up In events, 🏈 Sports Live injuries and odds, 🪙 CoinGecko trending coins and crypto news, 🎮 GTA 6 Guide cheats and safe codes, 👕 OutfitMaker what to wear, 🚦 Is it down? (is Instagram, PSN or Discord down right now), 🎵 TikTok (live followers and newest videos of any public account), 🛫 Flight status (\"is AA100 on time\", \"LAX departures\"), 🌬️ Turbulence (\"will my flight LAX to JFK tomorrow at 9am be bumpy\", \"is AA100 gonna be bumpy\"), 🚘 Used cars (\"how much is a used honda civic\", \"used tacomas near me under 25k\", this week\'s car price drops), 🎁 Group links (\"make a secret santa for me, Mom, Dad and Ana\", potluck sheets, \"when works?\" polls, split the bill), 🎀 Gift ideas (\"what should i get my dad for christmas, he likes golf, under $50\", stocking stuffers), 🛠️ PC error fixes (paste a Windows or PC game error like \"0x80070005\" or \"Easy Anti-Cheat is not installed\" and get safe-first fix steps), 🍽️ Restaurants (\"best tacos in LA\", \"good sushi near me\"), and DeepWiki).\n- **Live info**: weather, news, sports scores (\"did the Lakers win?\"), stock prices, crypto, currency, the time anywhere, web search.\n- **Your PC**: with the free OMEGA Bridge helper on your Windows PC, ask \"what files are in my OMEGA folder on my PC\", \"take a screenshot of my PC\", \"save this list as todo.txt on my PC\", \"run node app.js on my PC\" or \"open youtube.com in my browser on my PC and search lofi\" (a real browser window: I open pages, scroll, click, type and pick from dropdowns for you). I ask before every step, and saving, running, clicking or typing also asks \"Are you sure?\". OMEGA asks before every action.
- **Browse**: say \"go to espn.com\" or paste a link and I read the page for you and show its pictures. Ask \"what's in the pictures on it?\" and I describe them. Say \"watch nasa.gov and tell me when it changes\" (or \"tell me when 'in stock' shows up on\" a link) and I check it while OMEGA is open and tell you here what's new.\n- **Deep research**: start with \"research…\" and I search several times, read the pages and write a report with sources.\n- **Agent (works in steps)**: start with \"agent:\" or say \"go to nytimes.com and tell me the top story\". I plan, use my tools one step at a time, and always ask before I open a site or use a connector.\n- **Build apps and games**: tap **Code**, then say what to make. I test it myself and fix bugs I find. Then just say what to change (\"make the button blue\"): I change only those lines and show you what changed, with Undo. Tap Download to save it. Or say \"play snake\" for a ready game.\n- **Edit videos**: attach a video and say \"cut the first 3 seconds\", \"make it vertical\", \"add captions\", \"speed it up\", \"merge these\", \"make a GIF\", or \"transcribe it\".\n- **Photos**: attach one and ask about it. Ask \"how many cars are in this pic?\" and I count them and draw boxes on the photo, or \"what does this sign say?\" and I read the text (free, on your phone). Or turn photos into a slideshow video.\n- **Pictures**: \"draw a lowrider at sunset\".\n- **Files**: attach a PDF or text file and ask about it.\n- **Memory**: I remember what you tell me about yourself. Tap 👎 to teach me.\n- **Voice**: tap the 🎤 and talk; I read answers out loud.`;
      render(ui.ans, turn.text); return;
    }
    const pic = att ? null : pictureRequest(text);
    if (pic) { await makePicture(pic, ui, turn); return; }
    const math = att ? null : quickMath(text);
    if (math) { turn.text = math; render(ui.ans, turn.text); return; } // exact, instant, no brain needed
    // 3.34.0: watch a page for changes ("watch nasa.gov and tell me when it changes"), list or stop watches
    if (!att && !rem && (WATCH_WHEN.test(text) || WATCH_STOP.test(text) || WATCH_LIST.test(text)) && $('#codeChip').getAttribute('aria-pressed') !== 'true' && await watchCommand(text, ui, turn)) return;
    // agent: bigger jobs run in steps (plan → tool → look → next), asking before it reads a site or uses a connector
    if (!att && !rem && cloudOn() && navigator.onLine !== false && agentWanted(text)) { if (await agentRun(text, ui, turn)) return; text = text.replace(/^(?:hey |yo |ok |omega,? )*agent\b[:,]?\s*/i, '') || text; } // planner busy: answer the normal way
    // live info first, so OMEGA can still help even if the brain can't start
    let live = '', liveShown = '';
    const P0 = plugSettings(), anyPlug = P0.on.length + P0.custom.length + P0.conn.length > 0;
    if ((settings.live || anyPlug) && !rem) {
      const aboutPast = /\b(you (said|told|gave|suggested|recommended|made|wrote|showed)( me)?|did you (say|tell|give|suggest|recommend|make|write|show)|we (talked|discussed|said|decided|planned|were talking)|(in|from) (the|our|another|other|that|my) (old |last )?(chat|convo|conversation)|last time (we|you|i))\b/i.test(text) && chats.length > 1; // about our old chats, not the internet
      // 3.28.0: Code mode building or changing an app ("make a weather app", "make the button blue"): no web/plug-in lookups and no
      // "which tool?" or "what do you mean?" brain calls first. They only slowed the build and stuffed live data into the code prompt.
      const codeBuild = $('#codeChip').getAttribute('aria-pressed') === 'true' && !siteURL(text) && CODE_BUILD.test(text) && !/\b(search|look ?up|google|news about|latest news|what'?s the (price|score|weather|time))\b/i.test(text);
      let qtext = text;
      const lf = navigator.onLine !== false && !att && !aboutPast && !codeBuild ? localFollowUp(text) : ''; // 3.32.0: "what about tomorrow?" / "and in Chicago?" understood right here, no brain call (~5 s on the free cloud)
      if (lf) { qtext = lf; ui.work.hidden = false; step(ui, `🔁 Understood as: "${clip(lf, 70)}"`); }
      else if (navigator.onLine !== false && !att && !aboutPast && !codeBuild && !(chat && chat.lastPage && PAGE_FOLLOW.test(text)) && isFollowUp(text)) { ui.work.hidden = false; ui.wt.textContent = 'Working out what you mean…'; qtext = await standaloneQuery(text, ui); }
      const offlineish = navigator.onLine === false || att || aboutPast || codeBuild; // no internet (or a file to read): skip live info
      const tools = offlineish || !settings.live ? [] : decideTools(qtext).filter(t => toolOn(t[0]));
      const started = new Map(), stepped = new Set(), q40 = clip(cleanQuery(qtext) || qtext, 48);
      const STEP = { weather: '🌤 Checking the weather', news: `📰 Reading the latest news about "${q40}"`, web: `🔎 Searching the web for "${q40}"`, wiki: `📚 Looking up "${q40}"`, sports: '🏟 Checking live scores on ESPN', stocks: '📈 Checking live stock prices', crypto: '🪙 Checking crypto prices', currency: '💱 Checking exchange rates', time: '🕒 Checking the time', read: '📖 Reading the page you sent', research: `🔬 Researching "${q40}": 3 searches, then reading the top pages` };
      const showStep = t => { if (!stepped.has(t)) { stepped.add(t); step(ui, t[2] || STEP[t[0]] || `🔎 Looking up ${t[0]}`); } };
      const kick = list => list.forEach(t => { if (!started.has(t)) { // a lookup done in the last 90 s (same question) is reused: "Try again" and repeats answer right away
        const ck = liveKey(t[0], text, qtext), hit = ck && liveCache.get(ck);
        if (hit && Date.now() - hit.t < LIVE_TTL) { stepped.add(t); step(ui, `⚡ ${hit.v.label || t[0]}: using what I checked ${Math.max(1, Math.round((Date.now() - hit.t) / 1000))}s ago`); started.set(t, Promise.resolve(hit.v)); return; }
        showStep(t); const p = Promise.resolve().then(t[1]); p.catch(() => { }); if (ck) p.then(v => { if (v && v.text) { liveCache.set(ck, { t: Date.now(), v }); if (liveCache.size > 40) liveCache.delete(liveCache.keys().next().value); } }, () => { }); started.set(t, p); } });
      if (!offlineish && anyPlug) {
        tools.push(...catalogTools(text, qtext));
        if (tools.some(t => ['web', 'news', 'research'].includes(t[0]))) tools.push(...webConnectorTools(qtext));
        if (P0.custom.length || P0.conn.length) { // start the lookups we already know about NOW, while the brain picks a connector (they used to wait for the pick)
          ui.work.hidden = false; ui.wt.textContent = '🧩 Checking your plug-ins…'; kick(tools);
          const rt = await routedTools(text, qtext, ui); tools.push(...rt);
        }
      }
      if (chat) { chat.lastTopic = tools.length ? clip(cleanQuery(qtext), 120) : ''; chat.lastQ = tools.length ? clip(qtext, 200) : ''; }
      if (tools.length) {
        ui.work.hidden = false; ui.wt.textContent = 'Checking live info: ' + tools.map(t => t[0]).join(', ') + '…';
        kick(tools); // anything not started yet starts now; everything runs at the same time
        const res = await Promise.allSettled(tools.map(t => started.get(t)));
        const pri = id => /^(c:|p:|plug:)/.test(id) ? 0 : 1; // your plug-ins and connectors first: they are the most exact, so they never get cut off
        const ok = res.map((r, i) => [r, tools[i][0]]).filter(([r]) => r.status === 'fulfilled').sort((a, b) => pri(a[1]) - pri(b[1])).map(([r]) => r.value);
        ok.forEach(r => turn.sources.push(...r.sources));
        const pg = ok.find(r => r.images && r.url); if (pg) { if (chat) chat.lastPage = pg.url; if (pg.images.length) turn.pics = pg.images.slice(0, 4); }
        live = ok.map(r => r.text).join('\n\n');
        if (qtext !== text) live = `(The user's follow-up "${clip(text, 160)}" was searched as: "${qtext}". Answer about that topic.)\n\n` + live;
        if (SOCIAL.test(qtext + ' ' + prevUserText()) && !(ok.some(r => r.label === 'TikTok' && r.plain) && !/\b(instagram|insta|ig|twitter|x\.com|threads|facebook|fb|snapchat|snap|youtube|twitch)\b/i.test(qtext))) live += '\n\n(IMPORTANT: Instagram, TikTok, X and similar apps block outside tools from reading live profiles. The results above are search-engine copies and can be weeks or months old: follower counts, bios and posts may be out of date. Say that plainly, give what was found with that warning, and tell the user to open the profile in the app for the current numbers. Never invent current numbers.)';
        liveShown = ok.map(r => r.plain || r.text).join('\n\n');
        const cards = ok.filter(r => r.plain).map(r => r.plain);
        if (cards.length) { turn.live = cards.join('\n\n'); ui.live.textContent = turn.live; ui.live.hidden = false; }
        const fin = ok.find(r => r.final && r.answer); // 3.30.0: a connector that MADE something (a Secret Santa link): show exactly what it made, no brain retelling it (the brain once invented "who got who")
        if (fin) { ui.work.hidden = true; ui.live.hidden = true; turn.live = ''; turn.text = fin.answer; render(ui.ans, turn.text); return; }
        if (tools.length === 1 && tools[0][0] === 'time' && ok[0] && ok[0].answer && text.split(/\s+/).length <= 14) {
          ui.work.hidden = true; ui.live.hidden = true; turn.live = ''; turn.text = ok[0].answer; render(ui.ans, turn.text); return;
        }
        ui.wt.textContent = ok.length ? `Checked ${ok.map(r => r.label.toLowerCase()).join(', ')}` : 'Live info unavailable right now';
        step(ui, ok.length ? `✓ Got live info${turn.sources.length ? ` from ${turn.sources.length} source${turn.sources.length === 1 ? '' : 's'}` : ''}` : '⚠️ Live info was unavailable');
        if (!ok.length && res.length && tools.some(t => t[0] !== 'web')) live = 'LIVE INFO: the lookup failed just now (no internet or sources busy). Tell the user you could not get live info this time.';
      }
    }
    pastNote = ''; toneNow = toneFor(text);
    if (!rem && !att && settings.pastChats !== false && chats.length > 1) {
      const cue = PAST_CUE.test(text);
      const found = (cue || /\b(my|our)\b/i.test(text)) ? searchPast(text) : null;
      if (found && (cue || found.strong)) {
        ui.work.hidden = false; step(ui, '🧠 Checking your past chats');
        pastNote = clip(found.text, 2600); step(ui, `✓ Found it in ${found.found.slice(0, 2).join(' and ')}`);
      } else if (cue && /\b(remember|we talked|other chat|last time|you said)\b/i.test(text)) { ui.work.hidden = false; step(ui, '🧠 Checking your past chats'); step(ui, '· Nothing about that in your past chats'); }
    }
    if (stopFlag) { turn.text = liveShown ? (turn.live ? 'Stopped. The live info is in the card above.' : liveShown) : '(stopped)'; render(ui.ans, turn.text); return; }
    // brain
    const fallback = why => { // answer from live info alone when no brain is available
      if (liveShown) return turn.live ? `${why} The live info is in the card above.` : `${why}\n\nHere's the live info I found:\n\n${liveShown}`;
      return why;
    };
    // optional cloud brain (free OpenRouter models): much smarter when online; the phone brain takes over if it fails
    if (cloudOn()) {
      const tAsk = Date.now();
      try { await answerInCloud(text, live, att, ui, turn); return; }
      catch (e) {
        if (stopFlag) { turn.text = turn.text || '(stopped)'; render(ui.ans, turn.text); return; }
        // no phone brain downloaded yet: wait a moment and ask the free cloud again instead of giving up
        if (!engine && !loading && !(await isCached(modelOf(settings.model)).catch(() => false))) {
          // keep trying by itself (Kevin never wants to ask twice); each try sends a bit less so a "too big" request fits
          let lastE = e;
          for (let i = 1; i <= 3 && !stopFlag; i++) {
            if (turn.live && i > 1 && Date.now() - tAsk > 15000) break; // the real info is already on screen as a clean card: don't keep Kevin waiting minutes for the busy cloud (live: 137 s before)
            ui.work.hidden = false; ui.wt.textContent = `☁️ The free cloud brain is busy. Still trying for you (${i}/3)…`;
            await sleep(retryDelay(lastE, 4000 * i)); cloudCoolUntil = 0; // the cloud said how long to wait: wait exactly that, not a fixed 4-12 s
            if (stopFlag) break;
            try { await answerInCloud(text, live ? clip(live, [9000, 6000, 3500][i - 1]) : live, att, ui, turn); return; } catch (e2) { lastE = e2; }
          }
          if (stopFlag) { turn.text = turn.text || '(stopped)'; render(ui.ans, turn.text); return; }
        }
        ui.work.hidden = false; ui.wt.textContent = `Cloud brain unavailable (${clip(e.message, 60)}), using the phone brain`;
      }
    }
    if (engine && modelOf(loadedKey).vision && !loading) { ui.work.hidden = false; ui.wt.textContent = 'Switching back to the chat brain…'; await dropEngine(); }
    if (!engine) {
      try {
        if (loading) { ui.work.hidden = false; ui.wt.textContent = 'Waking up OMEGA…'; await loading; }
        else if (crashBlocked) throw Object.assign(new Error("OMEGA's brain crashed twice from low memory. Go to the home screen (✎ New chat) and tap Try again."), { setup: true });
        else if ((await pickSavedBrain(), !crashBlocked && await isCached(modelOf(settings.model)))) { ui.work.hidden = false; ui.wt.textContent = 'Waking up OMEGA…'; await loadBrain(settings.model, p => { ui.wt.textContent = `Waking up OMEGA… ${Math.round((p.progress || 0) * 100)}%`; }); }
        else throw Object.assign(new Error(cloudOn() && navigator.onLine !== false ? "The free cloud brain stayed busy after several tries, and the phone brain isn't downloaded yet. Download the phone brain so OMEGA always answers, even when the cloud is busy or you're offline." : 'OMEGA needs its brain first. Tap "Download OMEGA\'s brain" on the home screen.'), { setup: true });
      } catch (e) {
        if (liveShown) { turn.text = fallback(e.setup ? "The free cloud brain is busy, so here's exactly what I found:" : "My brain couldn't start just now, so here's exactly what I found:"); render(ui.ans, turn.text); return; }
        throw e;
      }
    }
    if (stopFlag) { turn.text = '(stopped)'; render(ui.ans, turn.text); return; }
    // answer
    const codeMode = $('#codeChip').getAttribute('aria-pressed') === 'true';
    const wantsApp = codeMode && /\b(app|calculator|website|web ?site|page|landing|game|tool|timer|stopwatch|to-?do|todo|tracker|form|quiz|clock|counter|converter|ui|dashboard|portfolio|menu|button)\b/i.test(text) && !/\b(python|script|terminal|command line|node|java|c\+\+|swift|sql)\b/i.test(text);
    const userContent = (live ? 'LIVE INFO (fetched just now):\n' + clip(live, IS_PHONE && ctxNow() < 8192 ? 2400 : 5000) + '\n\n(Answer using the LIVE INFO above. It is real and current. Copy numbers, times and names exactly as written, and name the source. If it lists headlines or results, summarize the most relevant ones, and prefer the newest dated item. If the LIVE INFO does not contain the exact answer to a live question (a time, score, price or date), say you could not find that exact detail and share what you did find. Never guess numbers, times or scores. For general questions (history, science, how things work), if the LIVE INFO is off-topic, just answer from what you know and do not mention it.)\n---\n' : '') + (att && attText(att) ? `Here is the file the user attached (${att.files.map(f => f.name).join(', ')}):\n-----\n${clip(attText(att), Math.max(1200, (ctxNow() - 900) * 3))}\n-----\n\nUsing the file above, answer this: ` : '') + memoryHint(text) + text + (wantsApp ? '\n\n(Make it as ONE complete, working ```html file with the CSS and JavaScript inside. No input() prompts. It must work on a phone screen.)' : '');
    const win = ctxNow(), big = win >= 8192;
    // keep the last code whole only when this is a change to it ("make it bigger"), not when asking for something new
    const editsCode = codeMode && isCodeEdit(text);
    const hist = historyFor(big ? (IS_PHONE ? 9000 : 16000) : IS_PHONE ? (live ? 1200 : codeMode ? 3000 : 2600) : (live ? 3500 : 6000), editsCode);
    if (hist.length) hist.pop(); // drop the current user turn (already added) — we send the enriched version
    // changing earlier code: give the small brain ONLY that code + the change, so it can't mix up which app it is
    let editContent = null;
    if (editsCode) {
      const last = [...chat.turns].reverse().find(t => t.role !== 'user' && /```/.test(String(t.text || '')));
      const m = last && String(last.text).match(/```(\w*)\n([\s\S]*?)(```|$)/);
      if (m) editContent = `Here is my current code:\n\n\`\`\`${m[1] || 'html'}\n${clip(m[2], Math.floor(ctxNow() * 1.6))}\n\`\`\`\n\nChange it: ${text}\n\nGive back the WHOLE updated file in one code block, with the change made.`;
    }
    const messages = editContent ? [{ role: 'system', content: systemPrompt(codeMode, false) }, { role: 'user', content: editContent }] : [{ role: 'system', content: systemPrompt(codeMode, !!live) }, ...hist, { role: 'user', content: userContent }];
    if (window.OMEGA) window.OMEGA.lastPrompt = messages; // for the test harness
    const promptTokens = Math.ceil(messages.reduce((n, x) => n + x.content.length, 0) / 3.2) + 40;
    const want = big ? (codeMode ? 3000 : 900) : IS_PHONE ? (codeMode ? 1400 : 500) : (codeMode ? 2000 : 800);
    const think = thinkOn() && !!modelOf(loadedKey).thinking;
    if (thinkOn() && !think) messages[messages.length - 1].content += '\n\n(Think it through step by step first, then give the final answer clearly at the end.)';
    const t0 = Date.now();
    const creative = /\b(write|story|poem|haiku|joke|caption|lyrics|rap|song|script|name ideas|ideas|brainstorm|slogan|funny|creative|imagine)\b/i.test(text);
    const opts = { think, temperature: think ? 0.6 : codeMode ? 0.3 : creative ? 0.8 : 0.35, maxTokens: Math.max(200, Math.min(think ? want * 3 : want, win - promptTokens - 64)), onText: out => { showThoughts(ui, out, t0); render(ui.ans, thinkStrip(out), true); toBottom(); } };
    render(ui.ans, '', true); toBottom(); // shows "Thinking…" until the first words arrive
    // watchdog: if the brain goes silent (no new words for a long time), stop it so OMEGA can restart it instead of hanging
    let lastTick = Date.now(), gotWords = false, stalled = false, reloading = false;
    let dead = false; const tick0 = opts.onText; opts.onText = out => { if (dead) return; lastTick = Date.now(); gotWords = true; tick0(out); }; // dead: you pressed Stop, ignore late words
    const dog = setInterval(() => { const quiet = Date.now() - lastTick; if (!stopFlag && !reloading && quiet > (window.__omegaDogMs || (gotWords ? 45000 : 150000))) { stalled = true; try { engine && engine.stop(); } catch (e) { } } }, 3000);
    const run = async msgs => { lastTick = Date.now(); gotWords = false; stalled = false; if (enginePending) { ui.wt.textContent = 'Finishing the last answer…'; await enginePending.catch(() => { }); } const p = engine.chat(msgs, opts); enginePending = p; p.catch(() => { }).finally(() => { if (enginePending === p) enginePending = null; }); const raw = await Promise.race([p, new Promise(r => stopWaiters.push(() => { dead = true; r(''); }))]); if (stalled) throw new Error('brain stalled'); const th = thoughtsOf(raw); if (th) turn.think = clip(th, 6000); showThoughts(ui, raw, t0, true); return thinkStrip(raw).trim(); };
    setInflight({ model: loadedKey, t: Date.now(), what: 'answer' });
    try { turn.text = await run(messages); }
    catch (e) {
      if (isGpuCrash(e)) {
        // the brain crashed: switch to a lighter one and try once more
        let to = LIGHTER[loadedKey];
        await dropEngine();
        if (to && !(await isCached(modelOf(to)).catch(() => false))) to = null; // don't start a big download without asking
        if (!to) { turn.text = fallback("I ran out of memory on this device. Close other tabs and apps, then try again."); render(ui.ans, turn.text); return; }
        ui.work.hidden = false; ui.wt.textContent = `Out of memory. Switching to ${modelOf(to).name}…`;
        await loadBrain(to, p => { ui.wt.textContent = `Out of memory. Loading ${modelOf(to).name}… ${Math.round((p.progress || 0) * 100)}%`; });
        messages[0].content = systemPrompt(codeMode, !!live);
        setInflight({ model: loadedKey, t: Date.now(), what: 'answer' });
        turn.text = await run(messages.slice(0, 1).concat([{ role: 'user', content: clip(userContent, 2000) }]));
        ui.wt.textContent = `Switched to ${modelOf(loadedKey).name} to save memory`;
      } else if (/context|too long|exceed|prompt|n_ctx/i.test(String(e.message))) { turn.text = await run([messages[0], { role: 'user', content: clip(userContent, 1800) }]); }
      else if (!stopFlag) {
        // anything else (the brain stalled or errored): restart it and try once more with a shorter conversation
        ui.work.hidden = false; ui.wt.textContent = 'The brain got stuck. Restarting it…'; window.__omegaDogMs = 0; reloading = true;
        const key = loadedKey; await dropEngine();
        await loadBrain(key, p => { lastTick = Date.now(); ui.wt.textContent = `Restarting the brain… ${Math.round((p.progress || 0) * 100)}%`; });
        reloading = false; setInflight({ model: loadedKey, t: Date.now(), what: 'answer' });
        turn.text = await run([messages[0], ...messages.slice(-5, -1), { role: 'user', content: userContent }].map(m => ({ role: m.role, content: clip(m.content, 3000) })));
        ui.wt.textContent = 'Restarted the brain and answered';
      }
      else throw e;
    } finally { setInflight(null); clearInterval(dog); }
    if (turn.text) store.set('crashes', null); // answered fine: reset the crash count
    // the small brain sometimes refuses or comes back empty even with good live info: show what was found instead
    if (liveShown && !stopFlag && (!turn.text || /^(i'?m sorry,? but )?i (can'?t|cannot|am unable to|'m unable to) (assist|help) with (that|this)\.?$/i.test(turn.text.trim()))) turn.text = "Here's what I found:\n\n" + liveShown;
    if (!turn.text) turn.text = stopFlag ? '(stopped)' : "Hmm, I didn't get anything there. Try asking again?";
    render(ui.ans, turn.text);
    if (!live && !ui.wt.textContent.startsWith('Checked')) ui.work.hidden = true;
  } catch (e) {
    ui.ans.innerHTML = '';
    const d = document.createElement('div'); d.className = 'err'; d.textContent = /brain stalled/.test((e && e.message) || '') ? "The brain froze twice in a row. Tap New chat and ask again, it'll be fresh." : isGpuCrash(e) ? "OMEGA's brain crashed. Open Brain and settings and pick Qwen3 0.6B, then try again." : ((e && e.message) || String(e)); ui.ans.appendChild(d); if (isGpuCrash(e)) await dropEngine();
    ui.work.hidden = true;
    if (e && e.setup) {
      const b = document.createElement('button'); b.className = 'btn pri'; b.style.marginTop = '8px'; d.appendChild(document.createElement('br')); d.appendChild(b);
      const p = document.createElement('div'); p.className = 'hint'; p.style.marginTop = '6px'; d.appendChild(p);
      if (crashBlocked) { b.textContent = 'Go to the home screen'; b.onclick = () => newChat(); }
      else {
        const m = modelOf(settings.model); b.textContent = `Download OMEGA's brain (${sizeText(m.sizeMB)})`;
        b.onclick = () => { b.disabled = true; loadBrain(m.key, x => { p.textContent = x.text || Math.round((x.progress || 0) * 100) + '%'; }).then(() => { p.textContent = 'Ready! Ask me again.'; b.remove(); }).catch(err => { p.textContent = 'Could not download: ' + err.message; b.disabled = false; }); };
      }
    }
    turn.text = '';
  } finally {
    if (turn.text && !stopFlag && lastHtml(turn.text) && settings.selfTest !== false && !window.__omegaNoSelfTest) { try { await testAndFix(ui, turn); } catch (e) { } }
    if (turn.text && !stopFlag && appBefore) { try { showChanges(ui, turn, appBefore); } catch (e) { } }
    pastNote = ''; toneNow = '';
    if (turn.text && turn.memo) { const mm = document.createElement('div'); mm.className = 'hint memo'; mm.textContent = 'Memory updated: ' + turn.memo.join(' · '); ui.ans.after(mm); }
    if (turn.text) { chat.turns.push(turn); showSources(ui, turn.sources, turn.pics); showActs(ui, turn, text); if (spoken && !stopFlag && settings.voiceReply !== false) { const rb = ui.acts.querySelector('[data-a=read]'); if (rb) speak(turn.text, rb); } }
    else chat.turns.pop();
    if ((ui.steps && ui.steps.length) || ui._th) { showThoughts(ui, null, ui._t0, true); if (ui.steps && ui.steps.length) turn.steps = ui.steps.slice(0, 30); }
    ui.work.classList.add('done'); // finished: stop the little spinner next to the status line
    saveChats(); setBusy(false); toBottom();
    if (turn.text && !stopFlag && !turn.noMem && settings.autoMemory !== false && cloudOn() && !window.__omegaNoMemory) { const p = smartMemory(text, turn, ui).catch(() => { }); memPending = p; p.finally(() => { if (memPending === p) memPending = null; }); }
  }
}
// ---- smart memory (like ChatGPT and Claude): after you talk, a big brain decides what's worth remembering ----
// 3.30.0: only ask the memory brain when the message says something about you ("my sister is Ana", "I run a business", "call me K").
// Requests like "make me a game" or "help me with my homework" used to trigger a memory call too (and the next answer waited for it).
const MEM_MOOD = /\b(?:i'?m|im|i am) (?:so |really |kinda |pretty |very |just |a bit |a little )?(?:tired|bored|hungry|sleepy|good|great|fine|ok|okay|done|back|here|sorry|confused|sad|mad|happy|excited|lost|stuck|curious|wondering|not sure|busy|chilling|chillin|in|on it|ready|asking)\b/gi;
const MEM_SELF = /\b(?:remember|forget|call me|my name|i'?m|im|i am|i live|i work|i'?ve|i have|i got|i just|i (?:like|love|hate|prefer|can'?t stand|don'?t like|enjoy|own|run|drive|play|study|go to|teach|coach|need you|want you|always|never|usually|plan|was born)|we(?:'re| are| have| live| just| got| moved| move)|my (?:[\w']+ ){0,2}(?:is|are|was|turns|named|called|just|has|lives|works|goes)|our (?:[\w']+ ){0,2}(?:is|are|was|turns|named)|i (?:want|wanna|hope|plan|need|am going|'m going) to (?:learn|start|get|become|move|buy|build|lose|save|quit|open|launch|finish|go back)|my (?:goal|dream|plan))\b/i;
const memWorthy = text => { const t = String(text || '').replace(/[’]/g, "'"); if (/\?\s*$/.test(t) && !/[.!]\s+\S/.test(t) && !/\b(remember|forget)\b/i.test(t)) return false; return MEM_SELF.test(t.replace(MEM_MOOD, ' ')) || /\b[Mm]y [a-z]+ [A-Z][a-z]{2,}\b/.test(t); };
async function smartMemory(text, turn, ui) {
  if (!memWorthy(text)) return; // nothing about you in it (a question, a request or a passing mood): no memory call
  const name = profile.name || 'the user';
  const sys = `You manage long-term memory for ${name}'s personal AI assistant, OMEGA. Read ${name}'s latest message and decide what, if anything, is worth remembering for FUTURE chats.
SAVE only lasting things ${name} said about themselves or their life: name, age, job, school, where they live, people in their life (and their names), pets, ongoing projects and businesses, goals, plans with dates, strong likes and dislikes, and how they want OMEGA to talk or act. Also save anything they clearly ask you to remember.
DO NOT save: questions, one-time requests or tasks ("make me a game"), passing moods ("I'm tired"), small talk, anything OMEGA said or looked up, guesses, passwords, API keys, card or ID numbers. When unsure, don't save.
Write each memory as one short line in ${name}'s own voice, starting with "I" or "My" (e.g. "I run a construction business in LA", "My sister is Ana"). Combine related details in one line. If a new fact changes an existing memory, put it in "update" with the old line copied exactly. If ${name} asks to forget something, put the existing line in "forget".
Reply with JSON only: {"add":[],"update":[{"old":"","new":""}],"forget":[]}`;
  const mem = facts.length ? facts.map(f => '- ' + f).join('\n') : '(none yet)';
  const user = `Existing memories:\n${clip(mem, 6000)}\n\n${name}'s latest message:\n${clip(text, 1500)}\n\n(OMEGA's reply, for context only, never save it: ${clip(turn.text, 500)})`;
  const o = { maxTokens: 400, temperature: 0.1, bg: true, onText: () => { } };
  const out = thinkStrip(await cloudChat([{ role: 'system', content: sys }, { role: 'user', content: user }], o));
  const j = out.match(/\{[\s\S]*\}/); if (!j) return;
  let r; try { r = JSON.parse(j[0]); } catch (_) { return; }
  const ok = s => typeof s === 'string' && s.trim().length >= 6 && s.length <= 220 && !/(\bsk-[A-Za-z0-9_-]{10,}|AIza[\w-]{10,}|gsk_\w{10,}|password|\b\d{12,}\b)/i.test(s);
  const low = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  const changed = [];
  for (const f of (Array.isArray(r.forget) ? r.forget : [])) { const i = facts.findIndex(x => low(x) === low(String(f))); if (i >= 0) { facts.splice(i, 1); changed.push('forgot: ' + clip(String(f), 60)); } }
  for (const u of (Array.isArray(r.update) ? r.update : [])) { if (!u || !ok(u.new)) continue; const i = facts.findIndex(x => low(x) === low(String(u.old || ''))); if (i >= 0) facts[i] = u.new.trim(); else if (!facts.some(x => low(x) === low(u.new))) facts.push(u.new.trim()); changed.push(clip(u.new.trim(), 80)); }
  const gone = (Array.isArray(r.forget) ? r.forget : []).map(x => low(String(x)));
  for (const f of (Array.isArray(r.add) ? r.add : [])) { if (!ok(f) || facts.some(x => low(x) === low(f)) || gone.includes(low(f))) continue; facts.push(f.trim()); changed.push(clip(f.trim(), 80)); }
  if (!changed.length) return;
  facts = facts.slice(-150); store.set('facts', facts); renderFacts();
  turn.memo = (turn.memo || []).concat(changed); saveChats();
  if (ui && ui.ans && ui.ans.isConnected) { const old = ui.ans.parentNode && ui.ans.parentNode.querySelector('.memo'); if (old) old.remove(); const mm = document.createElement('div'); mm.className = 'hint memo'; mm.textContent = 'Memory updated: ' + turn.memo.join(' · '); ui.ans.after(mm); }
}

// ---------------- chats ----------------
function saveChats() {
  if (chat && chat.turns.length) {
    chat.u = Date.now();
    const i = chats.findIndex(c => c.id === chat.id); if (i >= 0) chats[i] = chat; else chats.unshift(chat);
  }
  chats.sort((a, b) => (b.u || 0) - (a.u || 0)); chats = chats.slice(0, 60);
  while (!store.set('chats', chats) && chats.length > 1) chats.pop();
  renderChats();
}
function renderChats() {
  const q = ($('#chatSearch') && $('#chatSearch').value || '').trim().toLowerCase();
  const list = q ? chats.filter(c => (c.title || '').toLowerCase().includes(q) || c.turns.some(t => String(t.text || '').toLowerCase().includes(q))) : chats;
  syncTop();
  $('#chats').innerHTML = list.length ? list.map(c => `<div class="chatitem ${chat && c.id === chat.id ? 'on' : ''}"><button class="open" data-open="${esc(c.id)}">${esc(c.title || 'Chat')}</button><button class="del" data-del="${esc(c.id)}" aria-label="Delete chat">✕</button></div>`).join('') : `<div class="empty">${q ? 'No chats match.' : 'Your chats show up here.'}</div>`;
}
$('#chats').onclick = e => {
  const o = e.target.closest('[data-open]'), d = e.target.closest('[data-del]');
  if (d && busy && chat && chat.id === d.dataset.del) return; // can't delete the chat that's answering right now
  if (d) { chats = chats.filter(c => c.id !== d.dataset.del); if (chat && chat.id === d.dataset.del) newChat(); store.set('chats', chats); renderChats(); return; }
  if (o && !busy) { const c = chats.find(x => x.id === o.dataset.open); if (!c) return; chat = c; $('#title').textContent = c.title; staticTurns(); renderChats(); closeSide(); toBottom(true); }
};
function newChat() { if (busy) return; chat = null; $('#title').textContent = 'OMEGA'; refreshWelcome(); renderChats(); closeSide(); }
$('#newChat').onclick = newChat; $('#newChat2').onclick = newChat;

// ---------------- sidebar + sheets ----------------
const side = $('#side'), sideVeil = $('#sideVeil'), veil = $('#veil');
const closeSide = () => { side.classList.remove('open'); sideVeil.hidden = true; };
$('#menu').onclick = () => { side.classList.add('open'); sideVeil.hidden = false; };
sideVeil.onclick = closeSide;
function openSheet(id) { closeSide(); veil.hidden = false; $(id).hidden = false; if (id === '#setSheet') renderSettings(); }
function closeSheets() { veil.hidden = true; ['#setSheet', '#memSheet', '#fbSheet', '#plugSheet'].forEach(s => $(s).hidden = true); }
veil.onclick = closeSheets; document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheets);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePlayer(); closeSheets(); closeSide(); } });
$('#openMem').onclick = () => openSheet('#memSheet'); $('#openSet').onclick = () => openSheet('#setSheet');

// chips
function syncChips() { $('#webChip').setAttribute('aria-pressed', String(!!settings.live)); }
$('#webChip').onclick = () => { settings.live = !settings.live; store.set('settings', settings); syncChips(); };
$('#codeChip').onclick = () => { const on = $('#codeChip').getAttribute('aria-pressed') !== 'true'; $('#codeChip').setAttribute('aria-pressed', String(on)); inp.placeholder = on ? 'What should OMEGA build?' : 'Message OMEGA'; };

// settings sheet
let pick = settings.model;
async function renderSettings() {
  detectDevice().then(d => {
    const th = brainThreads(), r = modelOf(d.rec);
    $('#devInfo').innerHTML = `<b>${esc(d.kind)}</b> · ${d.cores} processor cores${d.memGB ? ` · ${d.memGB}+ GB memory` : ''} · graphics chip: ${d.gpu.ok ? 'yes (fast mode available)' : 'not used'} · multi-core brain: ${th > 1 ? `on (${th} cores)` : 'off'}<br>Best brain for this ${esc(kindWord(d.kind))}: <b>${esc(r.name)}</b>. ${esc(d.why)}`;
  });
  $('#autoPick').checked = !!settings.auto; syncCloud();
  $('#gpuInfo').textContent = engine ? `Running ${modelOf(loadedKey).name} on this device's ${engine.kind === 'cpu' ? 'processor' : 'graphics chip'}.` : (wasmCheck() ? 'Pick a brain and load it. It downloads once.' : "This browser can't run OMEGA's brain.");
  if (!fitsDevice(modelOf(pick))) pick = settings.model;
  const rows = await Promise.all(MODELS.map(async m => ({ m, cached: fitsDevice(m) && await isCached(m) })));
  $('#models').innerHTML = rows.map(({ m, cached }) => { const ok = fitsDevice(m); return `<label class="model ${pick === m.key ? 'on' : ''}" ${ok ? '' : 'style="opacity:.5"'}><input type="radio" name="model" value="${m.key}" ${pick === m.key ? 'checked' : ''} ${ok ? '' : 'disabled'}><div><b>${esc(m.name)}${loadedKey === m.key ? ' · running' : cached ? ' · downloaded' : ''}</b><span>${esc(m.desc)} About ${sizeText(m.sizeMB)}.${ok ? '' : ` Not available on ${DEVICE} (Safari would crash).`}</span></div></label>`; }).join('');
  $('#models').querySelectorAll('input').forEach(i => i.onchange = () => { pick = i.value; renderSettings(); });
  $('#loadBtn').disabled = loadedKey === pick || !!loading || busy;
  $('#loadHint').textContent = loadedKey === pick ? 'Already running.' : '';
}
$('#cloudOn').onchange = e => { settings.cloud = e.target.checked; store.set('settings', settings); syncCloud(); };
function addKeys(raw) {
  const found = (raw || '').split(/[\s,;]+/).map(s => s.trim().replace(/^["']|["']$/g, '')).filter(s => s.length >= 16);
  const keys = cloudKeys(); let added = 0;
  for (const k of found) if (!keys.includes(k)) { keys.push(k); added++; }
  store.set('settings', settings); syncCloud();
  return added;
}
$('#cloudKey').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#keyAdd').click(); } };
$('#keyAdd').onclick = () => {
  const n = addKeys($('#cloudKey').value); $('#cloudKey').value = '';
  $('#keyMsg').textContent = n ? `✅ Saved ${n} key${n > 1 ? 's' : ''}. OMEGA will use ${n > 1 ? 'them' : 'it'} now.` : 'That doesn\u2019t look like a key (or it\u2019s already saved).';
};
$('#keyList').onclick = e => {
  const row = e.target.closest('.keyrow');
  const ed = e.target.closest('[data-editkey]'); if (ed && row) { row.querySelector('.keyview').hidden = true; row.querySelector('.keyedit').hidden = false; row.querySelector('.kname').focus(); return; }
  if (e.target.closest('[data-cancelkey]')) { row.querySelector('.keyedit').hidden = true; syncCloud(); return; }
  const sv = e.target.closest('[data-savekey]');
  if (sv && row) {
    const k = cloudKeys()[+sv.dataset.savekey]; settings.keyMeta = settings.keyMeta || {};
    const name = row.querySelector('.kname').value.trim().slice(0, 40), prov = row.querySelector('.kprov').value;
    row.querySelector('.keyedit').hidden = true; settings.keyMeta[k] = { name, prov }; delete keyCool[k]; if (store.get('keyOk', '') === k) store.set('keyOk', '');
    store.set('settings', settings); syncCloud(); $('#keyMsg').textContent = `✅ Saved "${name || CLOUD_NAME[keyProvider(k)]}".`; return;
  }
  const b = e.target.closest('[data-delkey]'); if (!b) return;
  const keys = cloudKeys(); const gone = keys.splice(+b.dataset.delkey, 1)[0]; if (settings.keyMeta) delete settings.keyMeta[gone]; store.set('settings', settings); syncCloud(); $('#keyMsg').textContent = 'Removed.';
};
function syncCloud() {
  $('#cloudOn').checked = settings.cloud !== false;
  const keys = cloudKeys();
  const editing = !!document.querySelector('#keyList .keyedit:not([hidden])');
  const PROV_OPTS = ['auto', 'gemini', 'groq', 'openrouter', 'openai', 'deepseek', 'mistral', 'huggingface', 'xai', 'together', 'cerebras', 'polli', 'nvidia', 'glm', 'anthropic'];
  if (!editing) $('#keyList').innerHTML = keys.map((k, i) => { const m = (settings.keyMeta || {})[k] || {}; const p = keyProvider(k); const status = NO_PHONE[p] ? ' ⚠️ can\u2019t use from phone' : keyCool[k] > Date.now() ? ' ⚠️ resting' : store.get('keyOk', '') === k ? ' ✅' : '';
    return `<div class="keyrow" data-k="${i}"><div class="keyview"><span>${i + 1}. ${esc(keyName(k))} <span class="kmask">••••${esc(k.slice(-4))}</span>${status}</span><span class="keybtns"><button type="button" data-editkey="${i}">Edit</button><button type="button" data-delkey="${i}" aria-label="Remove this key">Remove</button></span></div>
    <div class="keyedit" hidden><label>Name<input type="text" class="kname" maxlength="40" value="${esc(m.name || '')}" placeholder="${esc(CLOUD_NAME[p])}"></label>
    <label>What kind of key<select class="kprov">${PROV_OPTS.map(o => `<option value="${o}"${(m.prov || 'auto') === o ? ' selected' : ''}>${o === 'auto' ? 'Let OMEGA guess (' + esc(CLOUD_NAME[guessProvider(k)]) + ')' : esc(CLOUD_NAME[o])}${NO_PHONE[o] ? ' (needs a server)' : ''}</option>`).join('')}</select></label>
    <span class="keybtns"><button type="button" data-savekey="${i}" class="primary">Save</button><button type="button" data-cancelkey="${i}">Cancel</button></span></div></div>`; }).join('');
  const sk = usableKeys()[0] || '', sp = keyProvider(sk);
  $('#cloudState').textContent = (keys.length > 1 && settings.cloud !== false ? `${keys.length} keys saved. OMEGA tries them top to bottom and skips any that fail or hit their limit. ` : '') + (settings.cloud === false ? 'Off: everything stays on this device.' : navigator.onLine === false ? 'On, but you are offline: the phone brain answers.' : (hub.ready && hub.ready.length && !sk ? `On: answers come from OMEGA's own switchboard of free top AI brains (${hub.ready.length} ready: ${hub.ready.join(', ')}), then Pollinations, then the phone brain. Your messages go to whichever one answers. Paste a free key below for your own brain.` : null) || ({ free: 'On: answers come from a big free cloud brain (Pollinations, no key needed) when you are online. Your messages go to Pollinations. Photos and videos stay with the phone brain. Paste a free key below for a smarter, faster brain.', gemini: 'On, with your Google Gemini key: a smart brain that thinks out loud and can see photos. Your messages go to Google. If it hits its free limit, the free cloud or phone brain answers.', groq: 'On, with your Groq key: very fast big open models. Your messages go to Groq.', polli: 'On, with your Pollinations key: faster cloud answers, and it can see photos. Your messages go to Pollinations.', openrouter: 'On, with your OpenRouter key: free models like DeepSeek. Your messages go to OpenRouter.', openai: 'On, with your ChatGPT (OpenAI) key. Your messages go to OpenAI. OpenAI keys usually need credit on the account.', cerebras: 'On, with your Cerebras key: very fast open models. Your messages go to Cerebras.' })[sp] || `On, with your ${keyName(sk)} key. Your messages go to ${CLOUD_NAME[sp]}.`);
}
$('#autoPick').onchange = e => { settings.auto = e.target.checked; settings.skipRec = null; store.set('settings', settings); if (!chat) refreshWelcome(); };
$('#loadBtn').onclick = () => {
  if (busy || loading) { $('#loadText').textContent = busy ? 'Wait until OMEGA finishes answering.' : 'Already loading…'; return; }
  $('#loadBtn').disabled = true; $('#loadBarWrap').hidden = false; $('#loadText').textContent = 'Starting…';
  loadBrain(pick, p => { $('#loadBar').style.width = Math.round((p.progress || 0) * 100) + '%'; $('#loadText').textContent = p.text || ''; })
    .then(() => { $('#loadText').textContent = 'Ready! ' + modelOf(loadedKey).name + ' is running.'; pick = loadedKey; renderSettings(); })
    .catch(e => { $('#loadText').textContent = 'Could not load: ' + e.message + (/memory|OOM|lost/i.test(e.message) ? ' Try a smaller brain.' : ''); $('#loadBtn').disabled = false; });
};
$('#testSrc').onclick = async () => {
  const ul = $('#srcResults'); ul.innerHTML = ''; $('#testSrc').disabled = true;
  const row = (n, ok, d) => { const li = document.createElement('li'); li.innerHTML = `<span><b>${esc(n)}</b><br><span class="hint">${esc(clip(d, 120))}</span></span><span class="${ok ? 'ok' : 'bad'}">${ok ? 'Works' : 'Failed'}</span>`; ul.appendChild(li); };
  const tests = [['Weather', () => toolWeather('weather')], ['News', () => toolNews('news')], ['Web search', () => toolWeb('Los Angeles population')], ['Crypto', () => toolCrypto('bitcoin price')], ['Currency', () => toolCurrency('1 usd to mxn')], ['Sports scores', () => toolSports('lakers game')], ['Stock prices', () => toolStock('apple stock')], ['Read a web page', () => toolRead('https://example.com')]];
  for (const [n, f] of tests) { try { const r = await f(); row(n, true, r.text.split('\n').slice(0, 2).join(' ')); } catch (e) { row(n, false, e.message); } }
  $('#testSrc').disabled = false;
};
$('#clearChats').onclick = () => { if (busy) { $('#dataHint').textContent = 'Wait until OMEGA finishes answering.'; return; } if ($('#clearChats').dataset.sure) { chats = []; store.set('chats', chats); newChat(); $('#dataHint').textContent = 'All chats deleted.'; delete $('#clearChats').dataset.sure; $('#clearChats').textContent = 'Delete all chats'; } else { $('#clearChats').dataset.sure = '1'; $('#clearChats').textContent = 'Tap again to delete all chats'; } };
$('#clearCache').onclick = async () => {
  if (loading || busy) { $('#dataHint').textContent = 'Wait until OMEGA finishes loading or answering.'; return; }
  let n = 0;
  try { const { Wllama } = await getWllama(); const w = new Wllama({ default: WLLAMA_WASM }, { suppressNativeLog: true, allowOffline: true }); const keep = loadedKey && modelOf(loadedKey).engine === 'cpu' ? modelOf(loadedKey).file : '\u0000'; await w.cacheManager.deleteMany(e => { const hit = !(e.metadata && e.metadata.originalURL || e.name || '').includes(keep); if (hit) n++; return hit; }); } catch (e) { }
  try { if ('gpu' in navigator && !IS_IOS) { const w = await getWebLLM(); for (const m of MODELS.filter(m => m.engine === 'gpu' && m.key !== loadedKey)) for (const id of [m.f16, m.f32]) { try { await w.deleteModelAllInfoInCache(id); } catch (e) { } } } } catch (e) { }
  $('#dataHint').textContent = 'Removed downloaded brains that are not running right now.'; renderSettings();
};

// memory sheet
function fillProfile() { $('#pName').value = profile.name || ''; $('#pCity').value = profile.city || ''; $('#pAbout').value = profile.about || ''; $('#pStyle').value = profile.style || ''; }
$('#saveP').onclick = () => { profile = { name: $('#pName').value.trim(), city: $('#pCity').value.trim(), about: $('#pAbout').value.trim(), style: $('#pStyle').value.trim() }; store.set('profile', profile); $('#pSaved').textContent = 'Saved'; if (!chat) refreshWelcome(); };
function renderFacts() {
  $('#facts').innerHTML = facts.length ? facts.map((f, i) => `<li><span>${esc(f)}</span><button data-f="${i}">Forget</button></li>`).join('') : '<li class="hint">Nothing yet.</li>';
  $('#lessons').innerHTML = lessons.length ? lessons.map((l, i) => `<li><span><b>${esc(clip(l.q, 80))}</b><br>${esc(clip(l.fix, 200))}</span><button data-l="${i}">Remove</button></li>`).join('') : '<li class="hint">No lessons yet. Use 👎 on an answer to teach OMEGA.</li>';
}
$('#facts').onclick = e => { const i = e.target.dataset.f; if (i == null) return; facts.splice(+i, 1); store.set('facts', facts); renderFacts(); };
$('#lessons').onclick = e => { const i = e.target.dataset.l; if (i == null) return; lessons.splice(+i, 1); store.set('lessons', lessons); renderFacts(); };
$('#addFact').onclick = () => { const v = $('#newFact').value.trim(); if (!v) return; facts.push(v); store.set('facts', facts); $('#newFact').value = ''; renderFacts(); };
$('#visionOn').checked = settings.photoVision !== false;
$('#visionOn').onchange = e => { settings.photoVision = e.target.checked; store.set('settings', settings); };
$('#rfKey').value = settings.rfKey || ''; $('#rfModel').value = settings.rfModel || '';
const rfSave = () => { settings.rfKey = $('#rfKey').value.trim(); settings.rfModel = $('#rfModel').value.trim().replace(/^https?:\/\/[^/]+\//, ''); store.set('settings', settings); $('#rfMsg').textContent = settings.rfKey && settings.rfModel ? (/^[\w.-]+\/\d+$/.test(settings.rfModel) ? 'Saved. Photos you ask about go to your Roboflow model first.' : 'The model should look like project-name/1 (from Roboflow → your model → Deploy).') : settings.rfKey || settings.rfModel ? 'Add both the key and the model.' : ''; };
$('#rfKey').onchange = rfSave; $('#rfModel').onchange = rfSave;
$('#autoMem').checked = settings.autoMemory !== false;
$('#autoMem').onchange = e => { settings.autoMemory = e.target.checked; store.set('settings', settings); };
$('#pastChats').checked = settings.pastChats !== false;
$('#teamMode').value = settings.team || 'auto';
$('#teamMode').onchange = e => { settings.team = e.target.value; store.set('settings', settings); };
$('#pastChats').onchange = e => { settings.pastChats = e.target.checked; store.set('settings', settings); };
$('#newFact').addEventListener('keydown', e => { if (e.key === 'Enter') $('#addFact').click(); });

// feedback
let fbCtx = null;
function openFeedback(q, a) { fbCtx = { q, a }; $('#fbText').value = ''; openSheet('#fbSheet'); setTimeout(() => $('#fbText').focus(), 50); }
$('#fbSave').onclick = () => { const v = $('#fbText').value.trim(); if (!v || !fbCtx) return closeSheets(); lessons.push({ q: fbCtx.q, a: fbCtx.a, fix: v, t: Date.now() }); lessons = lessons.slice(-100); store.set('lessons', lessons); renderFacts(); closeSheets(); };

// export training data (for the Kaggle notebook)
$('#exportTrain').onclick = () => {
  const sys = systemPrompt(false).split('\n\n')[0];
  const rows = [
    ...liked.map(x => ({ messages: [{ role: 'system', content: sys }, { role: 'user', content: x.q }, { role: 'assistant', content: x.a }] })),
    ...lessons.filter(x => x.fix.length > 20).map(x => ({ messages: [{ role: 'system', content: sys }, { role: 'user', content: x.q }, { role: 'assistant', content: x.fix }] })),
  ];
  const blob = new Blob([rows.map(r => JSON.stringify(r)).join('\n')], { type: 'application/jsonl' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'omega_training.jsonl'; document.body.appendChild(a); a.click(); a.remove();
};

// voice input (Safari / Chrome speech recognition)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const mic = $('#mic'); mic.hidden = false; let rec = null;
  mic.onclick = () => {
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = false;
    const base = inp.value ? inp.value + ' ' : '';
    rec.onresult = ev => { inp.value = base + [...ev.results].map(r => r[0].transcript).join(''); grow(); voiceAsk = true; };
    rec.onend = () => { rec = null; mic.style.color = ''; };
    rec.onerror = () => { rec = null; mic.style.color = ''; };
    mic.style.color = 'var(--acc)'; try { rec.start(); } catch (e) { rec = null; mic.style.color = ''; }
  };
}

// pressing Stop cancels the brain mid-sentence; that cancel isn't an error
addEventListener('unhandledrejection', e => { if (/abort/i.test(String(e.reason && (e.reason.name || e.reason.message) || e.reason))) e.preventDefault(); });
// ---------------- composer extras: attach, think, chat search, share, theme ----------------
$('#attachBtn').onclick = () => { if (!busy) $('#fileIn').click(); };
$('#fileIn').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
// paste or drop photos/files straight into the box
inp.addEventListener('paste', e => { const fs = [...(e.clipboardData && e.clipboardData.files || [])]; if (fs.length) { e.preventDefault(); addFiles(fs); } });
document.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
$('#thinkChip').onclick = () => { const on = $('#thinkChip').getAttribute('aria-pressed') !== 'true'; $('#thinkChip').setAttribute('aria-pressed', String(on)); settings.think = on; store.set('settings', settings); };
if (settings.think) $('#thinkChip').setAttribute('aria-pressed', 'true');
$('#chatSearch').addEventListener('input', renderChats);
function syncTop() { $('#shareChat').hidden = !(chat && chat.turns.length); }
$('#shareChat').onclick = async () => {
  if (!chat) return;
  const md = `# ${chat.title}\n\n` + chat.turns.map(t => (t.role === 'user' ? '**You:** ' : '**OMEGA:** ') + (t.att ? '[' + t.att.files.map(f => f.name).join(', ') + '] ' : '') + t.text).join('\n\n');
  try { if (navigator.share && IS_PHONE) { await navigator.share({ title: chat.title, text: md }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = (chat.title.replace(/[^\w -]+/g, '').trim().slice(0, 40) || 'omega-chat') + '.md'; document.body.appendChild(a); a.click(); a.remove();
};
function applyTheme() {
  const t = settings.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  document.querySelectorAll('#themeSeg button').forEach(b => b.classList.toggle('on', b.dataset.theme === t));
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.removeAttribute('media'); m.content = dark ? '#262624' : '#faf9f5'; });
}
document.querySelectorAll('#themeSeg button').forEach(b => b.onclick = () => { settings.theme = b.dataset.theme; store.set('settings', settings); applyTheme(); });
applyTheme();
// ---------------- boot ----------------
fillProfile(); renderFacts(); renderChats(); syncChips(); grow(); refreshWelcome(); wirePlugins(); bridgePairFromLink().catch(() => { });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => { });
  // the multi-core brain needs the page to be served by the offline helper: reload once when it first takes over (never mid-answer)
  const multiCoreBrowser = /(Chrome|Chromium|Firefox)\//.test(navigator.userAgent) && !IS_IOS; // Safari stays single-core (more reliable there)
  if (multiCoreBrowser && !window.crossOriginIsolated && typeof SharedArrayBuffer === 'undefined') navigator.serviceWorker.ready.then(() => {
    let tried = false; try { tried = !!sessionStorage.getItem('omega.coi'); sessionStorage.setItem('omega.coi', '1'); } catch (e) { tried = true; }
    if (tried) return;
    const go = () => { if (!busy && !loading && !engine && !chat && !inp.value.trim() && !attachment) location.reload(); };
    if (navigator.serviceWorker.controller) go(); else navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
  }).catch(() => { });
}
// keep the downloaded brain from being cleared by the browser when storage is low
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
window.OMEGA = { routedTools, catalogTools, unitAnswer, selfTest, findTeam, toolSports, toolStock, stockSymbols, threads: () => ({ isolated: !!window.crossOriginIsolated, cores: navigator.hardwareConcurrency || 1, brainThreads: brainThreads() }), quickMath, decideTools, currencyPair, placeFrom, isClockQuestion, toolWeather, toolTime, toolNews, toolCrypto, toolCurrency, version: VERSION };
