// OMEGA photo vision (3.35.0): find and count things in a photo, draw boxes on it, and read the text in it.
// Everything runs on this device for free, no account, no key:
//  - object finder: DETR (Transformers.js, ~41 MB, downloads once, 80 everyday things: cars, people, dogs, phones, cups, laptops…)
//    backup if that can't start: COCO-SSD lite (TensorFlow.js, ~18 MB, faster, misses small things)
//  - text reader: Tesseract.js (English, ~3 MB)
//  - optional: your own free Roboflow key + model in Settings (custom things like tools, hard hats, plants); it sends the photo to Roboflow
// Test hook: window.__omegaVisionMock = { detect: async () => [...], ocr: async () => ({ text, words }) }
(() => {
  const TJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1';
  const TF = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  const COCO = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js';
  const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const TESS_LANG = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int';
  const loaded = {};
  const loadScript = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous'; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error("couldn't download " + src.split('/npm/')[1])); }; document.head.appendChild(s); }));
  const blobOf = buf => buf instanceof Blob ? buf : new Blob([buf], { type: 'image/jpeg' });
  const imgOf = buf => new Promise((res, rej) => { const u = URL.createObjectURL(blobOf(buf)), im = new Image(); im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("that photo can't be opened")); }; im.src = u; });
  const dataUrlOf = buf => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blobOf(buf)); });

  // ---- what the user wants: count / find things, read text, or just a look ----
  // the object finder knows these 80 things (COCO); everyday words map onto them
  const LABELS = ['person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat', 'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack', 'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball', 'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket', 'bottle', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch', 'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'];
  const SYN = [ // [words the user might say, labels they mean]
    [/\b(people|persons?|humans?|guys?|girls?|boys?|men|man|wom[ae]n|kids?|children|child|folks|players?|faces?|dudes?)\b/, ['person']],
    [/\b(cars?|autos?|sedans?|suvs?|lowriders?)\b/, ['car']], [/\b(trucks?|pickups?)\b/, ['truck']], [/\b(vehicles?)\b/, ['car', 'truck', 'bus', 'motorcycle', 'bicycle']],
    [/\b(bikes?|bicycles?)\b/, ['bicycle', 'motorcycle']], [/\b(motorcycles?|motorbikes?|scooters?)\b/, ['motorcycle']], [/\b(buses|bus)\b/, ['bus']], [/\b(planes?|airplanes?|jets?)\b/, ['airplane']],
    [/\b(boats?|ships?)\b/, ['boat']], [/\b(trains?)\b/, ['train']], [/\b(dogs?|pupp(?:y|ies)|pups?)\b/, ['dog']], [/\b(cats?|kittens?|kitt(?:y|ies))\b/, ['cat']], [/\b(birds?|pigeons?)\b/, ['bird']],
    [/\b(animals?|pets?)\b/, ['dog', 'cat', 'bird', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe']], [/\b(horses?)\b/, ['horse']], [/\b(cows?)\b/, ['cow']],
    [/\b(phones?|iphones?|cell ?phones?|smartphones?)\b/, ['cell phone']], [/\b(tvs?|televisions?|screens?|monitors?)\b/, ['tv']], [/\b(laptops?|computers?|macbooks?)\b/, ['laptop']],
    [/\b(bottles?)\b/, ['bottle']], [/\b(cups?|mugs?)\b/, ['cup']], [/\b(glass(?:es)?)\b/, ['wine glass', 'cup']], [/\b(chairs?|seats?)\b/, ['chair']], [/\b(couch(?:es)?|sofas?)\b/, ['couch']],
    [/\b(plants?)\b/, ['potted plant']], [/\b(tables?)\b/, ['dining table']], [/\b(books?)\b/, ['book']], [/\b(balls?|basketballs?|footballs?|soccer balls?)\b/, ['sports ball']],
    [/\b(bags?|purses?|backpacks?)\b/, ['backpack', 'handbag', 'suitcase']], [/\b(suitcases?|luggage)\b/, ['suitcase']], [/\b(umbrellas?)\b/, ['umbrella']], [/\b(clocks?)\b/, ['clock']],
    [/\b(pizzas?|slices?)\b/, ['pizza']], [/\b(donuts?|doughnuts?)\b/, ['donut']], [/\b(apples?)\b/, ['apple']], [/\b(bananas?)\b/, ['banana']], [/\b(oranges?)\b/, ['orange']], [/\b(cakes?)\b/, ['cake']],
    [/\b(food|snacks?|fruits?)\b/, ['banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake']], [/\b(remotes?|controllers?)\b/, ['remote']],
    [/\b(keyboards?)\b/, ['keyboard']], [/\b(mouse|mice)\b/, ['mouse']], [/\b(traffic lights?|stop ?lights?)\b/, ['traffic light']], [/\b(stop signs?)\b/, ['stop sign']], [/\b(skateboards?)\b/, ['skateboard']],
    [/\b(knives|knife)\b/, ['knife']], [/\b(forks?)\b/, ['fork']], [/\b(spoons?)\b/, ['spoon']], [/\b(bowls?)\b/, ['bowl']], [/\b(scissors)\b/, ['scissors']], [/\b(beds?)\b/, ['bed']], [/\b(teddy bears?|stuffed animals?)\b/, ['teddy bear']]
  ];
  const COUNT_RE = /\b(how many|count|number of|how much (?:people|cars))\b/i;
  const FIND_RE = /\b(find|spot|detect|locate|box(?:es)?|label|circle|highlight|point out|where(?:'s| is| are)|is there (?:a|an|any)|are there (?:any)?|any \w+ in)\b/i;
  const LIST_RE = /\b(what (?:things|items|objects|stuff|tools)|list (?:the |all )?(?:things|items|objects|everything)|what(?:'s| is) in (?:this|the) (?:pic|photo|picture|image|screenshot)|objects?)\b/i;
  const READ_RE = /\b(read|ocr|text|says?|saying|written|writing|words?|letters?|copy|transcribe|translate|sign|menu|receipt|label|caption|total|price|phone number|address|email|serial|code|plate|what does (?:it|this|that) say)\b/i;
  function wants(text) {
    const t = String(text || '').toLowerCase();
    const targets = [], asked = [];
    for (const [re, labs] of SYN) { const m = t.match(re); if (m) { asked.push(m[1]); for (const l of labs) if (!targets.includes(l)) targets.push(l); } }
    for (const l of LABELS) if (l.length > 3 && new RegExp('\\b' + l + 's?\\b').test(t) && !targets.includes(l)) targets.push(l);
    const count = COUNT_RE.test(t), find = FIND_RE.test(t), list = LIST_RE.test(t);
    // "how many tools", "find the wrenches": a thing the finder doesn't know
    const thing = (t.match(/\b(?:how many|count(?: the)?|number of|find(?: the| all)?|spot(?: the)?|where (?:is|are) the|any)\s+([a-z][a-z-]{2,20})/) || [])[1] || '';
    const unknown = thing && !targets.length && !/^(of|in|the|this|that|there|things?|items?|objects?|stuff|text|words?|people)$/.test(thing) ? thing : '';
    const read = READ_RE.test(t) && !/\b(read(?:ing)? (?:the )?(?:room|mood|vibe))\b/.test(t);
    return { count, find: find || count, list, read, targets, unknown, detect: count || find || list || targets.length > 0 && /\?|\b(any|see|there)\b/.test(t) };
  }

  // ---- object finder ----
  let det = null, detEngine = '', detP = null;
  const getDetector = onStatus => det ? Promise.resolve(det) : (detP = detP || startDetector(onStatus).catch(e => { detP = null; throw e; }));
  async function startDetector(onStatus) {
    try {
      onStatus && onStatus("Getting OMEGA's object finder (about 41 MB, only the first time)…");
      const T = await import(TJS);
      T.env.allowLocalModels = false;
      try { T.env.backends.onnx.wasm.proxy = true; } catch (e) { } // run the finder in a background worker so the screen never freezes
      let last = 0;
      const pipe = await T.pipeline('object-detection', 'Xenova/detr-resnet-50', { dtype: 'q8', progress_callback: p => { if (p && p.status === 'progress' && /onnx/.test(p.file || '') && onStatus && Date.now() - last > 400) { last = Date.now(); onStatus(`Getting OMEGA's object finder… ${Math.round(p.progress || 0)}%`); } } });
      // 3.35.0 speed: look at the photo at 512 px instead of DETR's default 800 px: 3x faster (45.7 s → 14.9 s for 4 test photos), same finds
      try { pipe.processor.image_processor.size = { shortest_edge: 512, longest_edge: 853 }; } catch (e) { }
      det = async buf => { const url = await dataUrlOf(buf); const out = await pipe(url, { threshold: 0.6, percentage: false }); return out.map(d => ({ label: d.label, score: d.score, box: [d.box.xmin, d.box.ymin, d.box.xmax, d.box.ymax] })); };
      detEngine = 'DETR';
    } catch (e) {
      console.warn('DETR could not start, using COCO-SSD', e);
      onStatus && onStatus("Getting OMEGA's quick object finder (about 18 MB)…");
      await loadScript(TF); await loadScript(COCO);
      const m = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' });
      det = async buf => { const im = await imgOf(buf); const out = await m.detect(im, 60, 0.45); return out.map(d => ({ label: d.class, score: d.score, box: [d.bbox[0], d.bbox[1], d.bbox[0] + d.bbox[2], d.bbox[1] + d.bbox[3]] })); };
      detEngine = 'COCO-SSD';
    }
    return det;
  }
  // optional: your own Roboflow model (free key from roboflow.com, never stored in OMEGA's code)
  async function roboflow(buf, key, model) {
    const b64 = (await dataUrlOf(buf)).split(',')[1];
    const m = String(model || '').trim().replace(/^https?:\/\/[^/]+\//, '').replace(/^\/+|\/+$/g, '');
    if (!/^[\w.-]+\/\d+$/.test(m)) throw new Error('the Roboflow model should look like project-name/1');
    const r = await fetch(`https://serverless.roboflow.com/${m}?api_key=${encodeURIComponent(key)}&confidence=40`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b64 });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Roboflow said the key or model is wrong' : 'Roboflow error ' + r.status);
    const j = await r.json();
    return (j.predictions || []).map(p => ({ label: String(p.class || 'thing'), score: +p.confidence || 0, box: [p.x - p.width / 2, p.y - p.height / 2, p.x + p.width / 2, p.y + p.height / 2] }));
  }
  // dedupe: the finder sometimes boxes the same thing twice
  const iou = (a, b) => { const x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]), x2 = Math.min(a[2], b[2]), y2 = Math.min(a[3], b[3]); const i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1); const u = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i; return u > 0 ? i / u : 0; };
  function dedupe(list) { const out = []; for (const d of list.slice().sort((a, b) => b.score - a.score)) if (!out.some(o => o.label === d.label && iou(o.box, d.box) > 0.7)) out.push(d); return out; }
  async function detect(buf, o = {}) {
    const mock = window.__omegaVisionMock;
    let objects, engine;
    if (o.roboflow && o.roboflow.key && o.roboflow.model) {
      try { objects = await roboflow(buf, o.roboflow.key, o.roboflow.model); engine = 'Roboflow'; }
      catch (e) { o.onStatus && o.onStatus('Roboflow failed (' + e.message + '), using the on-device finder'); o.rfError = e.message; }
    }
    if (!objects && mock && mock.detect) { objects = await mock.detect(buf, o); engine = 'test'; }
    if (!objects) { const d = await getDetector(o.onStatus); o.onStatus && o.onStatus('Looking for things in your photo…'); objects = await d(buf); engine = detEngine; }
    return { objects: dedupe(objects), engine };
  }

  // ---- text reader ----
  let worker = null, workerP = null;
  const getReader = onStatus => worker ? Promise.resolve(worker) : (workerP = workerP || (async () => {
    onStatus && onStatus("Getting OMEGA's text reader (about 5 MB, only the first time)…");
    await loadScript(TESS);
    worker = await window.Tesseract.createWorker('eng', 1, { langPath: TESS_LANG, gzip: true });
    return worker;
  })().catch(e => { workerP = null; throw e; }));
  async function ocr(buf, o = {}) {
    const mock = window.__omegaVisionMock;
    if (mock && mock.ocr) return mock.ocr(buf, o);
    await getReader(o.onStatus);
    o.onStatus && o.onStatus('Reading the text in your photo…');
    const r = await worker.recognize(blobOf(buf));
    const d = r.data || {};
    const words = (d.words || []).filter(w => w.confidence > 55 && /[A-Za-z0-9]/.test(w.text)).map(w => ({ text: w.text, conf: w.confidence, box: [w.bbox.x0, w.bbox.y0, w.bbox.x1, w.bbox.y1] }));
    // keep lines that are mostly real words (photos without text give random letters)
    const lines = (d.lines || []).filter(l => l.confidence > 55).map(l => l.text.replace(/\s+/g, ' ').trim()).filter(l => l.replace(/[^A-Za-z0-9]/g, '').length >= 2);
    return { text: lines.join('\n'), words };
  }

  // ---- counting and words ----
  const PLURAL = { person: 'people', bus: 'buses', 'wine glass': 'wine glasses', couch: 'couches', knife: 'knives', mouse: 'mice', 'sports ball': 'balls', 'cell phone': 'phones', 'potted plant': 'plants', 'dining table': 'tables', 'hair drier': 'hair driers', sandwich: 'sandwiches', 'hot dog': 'hot dogs', bench: 'benches', skis: 'pairs of skis', scissors: 'pairs of scissors', sheep: 'sheep', tv: 'TVs', 'teddy bear': 'teddy bears', toothbrush: 'toothbrushes' };
  const SINGLE = { 'sports ball': 'ball', 'cell phone': 'phone', 'potted plant': 'plant', 'dining table': 'table', tv: 'TV', skis: 'pair of skis', scissors: 'pair of scissors' };
  const named = (label, n) => n === 1 ? (SINGLE[label] || label) : (PLURAL[label] || label + 's');
  function counts(objects) { const c = {}; for (const d of objects) c[d.label] = (c[d.label] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); }
  const sayCounts = objects => counts(objects).map(([l, n]) => `${n} ${named(l, n)}`).join(', ');

  // ---- draw the boxes on the photo ----
  const COLORS = ['#0a84ff', '#ff9f0a', '#30d158', '#ff375f', '#bf5af2', '#64d2ff', '#ffd60a', '#ff6961'];
  async function annotate(buf, objects, o = {}) {
    const im = await imgOf(buf);
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas');
    c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const labs = [...new Set(objects.map(d => d.label))], lw = Math.max(2, Math.round(Math.max(W, H) / 300)), fs = Math.max(12, Math.round(Math.max(W, H) / 45));
    g.font = `600 ${fs}px -apple-system, system-ui, sans-serif`; g.textBaseline = 'top';
    const per = {};
    for (const d of objects) {
      const col = COLORS[labs.indexOf(d.label) % COLORS.length], [x1, y1, x2, y2] = d.box.map(Math.round);
      per[d.label] = (per[d.label] || 0) + 1;
      g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(x1, y1, x2 - x1, y2 - y1);
      const tag = `${SINGLE[d.label] || d.label}${o.number ? ' ' + per[d.label] : ''} ${Math.round(d.score * 100)}%`, tw = g.measureText(tag).width + 8, ty = y1 - fs - 6 >= 0 ? y1 - fs - 6 : y1;
      g.fillStyle = col; g.fillRect(x1 - lw / 2, ty, tw, fs + 6); g.fillStyle = '#fff'; g.fillText(tag, x1 + 4 - lw / 2, ty + 3);
    }
    if (o.words) { g.strokeStyle = 'rgba(255,214,10,.9)'; g.lineWidth = Math.max(1, lw - 1); for (const w of o.words) g.strokeRect(w.box[0], w.box[1], w.box[2] - w.box[0], w.box[3] - w.box[1]); }
    return c.toDataURL('image/jpeg', 0.85);
  }
  // warm up while you type (3.35.0): the moment you attach a photo, open the text reader (small) and the object finder if it's
  // already saved on this phone (it's never downloaded before you ask), so the answer starts sooner after you tap Send
  const finderSaved = async () => { try { const c = await caches.open('transformers-cache'); return (await c.keys()).some(r => /detr-resnet-50.*\.onnx/.test(r.url)); } catch (e) { return false; } };
  let warmed = 0;
  async function warm() {
    if (window.__omegaVisionMock || Date.now() - warmed < 5000) return; warmed = Date.now();
    try { await getReader(); } catch (e) { }
    try { if (!det && await finderSaved()) await getDetector(); } catch (e) { }
  }
  window.OMEGA_VISION = { warm,  wants, detect, ocr, annotate, counts, sayCounts, named, LABELS, engine: () => detEngine, _reset: () => { det = null; detEngine = ''; } };
})();
