#!/usr/bin/env node
// OMEGA Bridge: a small helper that lets OMEGA (on your phone) look at your PC, ONLY when you say yes.
// - Runs only while you keep this window open. Close the window (or press Ctrl+C) and it's off.
// - Every request needs the long secret made on THIS PC (it is never in the OMEGA code or on GitHub).
// - Every tool call needs a one-time approval that OMEGA only gets after you tap Allow on your phone.
// - It can only see the folders listed in folders.txt. Everything it does is written to log.txt.
// - Looking (list, read, search, screenshot) needs one Allow. Changing things (write a file, run a command) needs Allow
//   AND "Are you sure?" on the phone: the bridge refuses those without the second yes. Overwritten files are backed up first.
// No extra installs needed: plain Node.js (https://nodejs.org). For phone access it uses a free Cloudflare quick tunnel.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { spawn, execFile } = require('child_process'), readline = require('readline');

const VERSION = '0.5.0';
const PORT = +process.env.OMEGA_BRIDGE_PORT || 8765;
const HOME = process.env.OMEGA_BRIDGE_HOME || path.join(os.homedir(), '.omega-bridge');
const ORIGINS = ['https://kingkongla.github.io', ...(process.env.OMEGA_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)];
const APP = 'https://kingkongla.github.io/omega/';
const MAX_READ = 100 * 1024, MAX_IMG = 3 * 1024 * 1024, MAX_WRITE = 1024 * 1024, MAX_OUT = 20 * 1024, RUN_TIMEOUT = +process.env.OMEGA_RUN_TIMEOUT || 60000;

// ---------- setup: secret, allowed folders, log ----------
fs.mkdirSync(HOME, { recursive: true });
const SECRET_FILE = path.join(HOME, 'secret.txt'), FOLDERS_FILE = path.join(HOME, 'folders.txt'), LOG_FILE = path.join(HOME, 'log.txt'), BACKUPS = path.join(HOME, 'backups');
let SECRET = '';
try { SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim(); } catch (_) { }
if (SECRET.length < 40) { SECRET = crypto.randomBytes(32).toString('base64url'); fs.writeFileSync(SECRET_FILE, SECRET + '\n', { mode: 0o600 }); }
if (!fs.existsSync(FOLDERS_FILE)) {
  const shared = path.join(os.homedir(), 'OMEGA'); fs.mkdirSync(shared, { recursive: true });
  fs.writeFileSync(FOLDERS_FILE, [
    '# Folders OMEGA is allowed to look at. One folder per line.',
    '# Lines that start with # are switched off. Remove the # to allow that folder. Save, then restart the bridge.',
    shared,
    '# ' + path.join(os.homedir(), 'Desktop'),
    '# ' + path.join(os.homedir(), 'Documents'),
    '# ' + path.join(os.homedir(), 'Downloads'),
    ''].join(os.EOL));
}
const real = p => { try { return fs.realpathSync.native(p); } catch (_) { return null; } };
const FOLDERS = fs.readFileSync(FOLDERS_FILE, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#')).map(p => real(path.resolve(p))).filter(Boolean);
function log(what) { const line = `${new Date().toISOString()}  ${what}`; try { fs.appendFileSync(LOG_FILE, line + os.EOL); } catch (_) { } if (!process.env.OMEGA_QUIET) console.log(line); }

// ---------- safety helpers ----------
let paused = false, badAuth = 0, lockedUntil = 0;
const approvals = new Map(); // one-time approvals: nonce -> { name, hash, exp }
const hashArgs = (name, args) => crypto.createHash('sha256').update(name + '\n' + stable(args || {})).digest('hex');
function stable(v) { if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'; if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'; return JSON.stringify(v); }
function sameSecret(h) { const m = /^Bearer\s+(.+)$/i.exec(h || ''); if (!m) return false; const a = Buffer.from(m[1].trim()), b = Buffer.from(SECRET); return a.length === b.length && crypto.timingSafeEqual(a, b); }
// a path is OK only if, after following any shortcuts/links, it is inside an allowed folder
function safePath(p) {
  if (typeof p !== 'string' || !p.trim()) throw new Error('Give a folder or file path.');
  let full = p.trim();
  if (!path.isAbsolute(full)) full = path.join(FOLDERS[0] || os.homedir(), full);
  const r = real(path.resolve(full)); if (!r) throw new Error('That file or folder does not exist (or is not allowed).');
  if (!FOLDERS.some(f => r === f || r.startsWith(f.endsWith(path.sep) ? f : f + path.sep))) throw new Error('Not allowed: that is outside the folders in folders.txt.');
  return r;
}
// a NEW file may not exist yet: then its folder must exist and be inside an allowed folder
function safeNewPath(p) {
  if (typeof p !== 'string' || !p.trim()) throw new Error('Give a file path.');
  let full = p.trim(); if (!path.isAbsolute(full)) full = path.join(FOLDERS[0] || os.homedir(), full);
  full = path.resolve(full); if (fs.existsSync(full)) return safePath(full);
  const dir = safePath(path.dirname(full)); if (!fs.statSync(dir).isDirectory()) throw new Error('That folder does not exist.');
  return path.join(dir, path.basename(full));
}
// a very short "what changed" (like Claude Code shows): +added -removed lines and the first few changes
function lineDiff(a, b) {
  const A = a.split(/\r?\n/), B = b.split(/\r?\n/), setA = new Map(), setB = new Map();
  A.forEach(l => setA.set(l, (setA.get(l) || 0) + 1)); B.forEach(l => setB.set(l, (setB.get(l) || 0) + 1));
  const gone = [], added = [], cA = new Map(setB), cB = new Map(setA);
  for (const l of A) { if (cA.get(l) > 0) cA.set(l, cA.get(l) - 1); else gone.push(l); }
  for (const l of B) { if (cB.get(l) > 0) cB.set(l, cB.get(l) - 1); else added.push(l); }
  return `+${added.length} -${gone.length} lines` + (gone.length || added.length ? '\n' + [...gone.slice(0, 6).map(l => '- ' + l.slice(0, 120)), ...added.slice(0, 6).map(l => '+ ' + l.slice(0, 120))].join('\n') : '');
}
// commands that can wreck a PC are never run, even with two yeses
const NEVER_RUN = /\b(format(\.com)?\s+[a-z]:|diskpart|bcdedit|shutdown|restart-computer|stop-computer|cipher\s+\/w|reg(\.exe)?\s+delete|vssadmin|wbadmin|mkfs|dd\s+if=|:\(\)\s*\{|takeown|icacls\s+[a-z]:\\\s)|\b(rd|rmdir)\s+\/s\s+\/q\s+[a-z]:\\?\s*$|\bdel\s+\/[sfq].*\s[a-z]:\\\*?\s*$|\brm\s+-[a-z]*r[a-z]*f?\s+(\/|~)\s*$|remove-item\s+.*-recurse.*\s[a-z]:\\\s*$/i;
const IMG = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };
const text = t => ({ content: [{ type: 'text', text: t }] });

// ---------- the tools (read-only) ----------
const TOOLS = {
  list_allowed_folders: { description: 'List the folders on the PC that OMEGA is allowed to look at.', schema: { type: 'object', properties: {} },
    run: () => text(FOLDERS.length ? 'Allowed folders:\n' + FOLDERS.join('\n') : 'No folders are allowed yet. Add one to folders.txt on the PC.') },
  list_files: { description: 'List the files and folders inside an allowed folder (name, size, date).', schema: { type: 'object', properties: { path: { type: 'string', description: 'folder path (default: the first allowed folder)' } } },
    run: a => {
      const dir = safePath(a.path || FOLDERS[0] || ''); if (!fs.statSync(dir).isDirectory()) throw new Error('That is a file, not a folder.');
      const items = fs.readdirSync(dir, { withFileTypes: true }).slice(0, 300).map(d => { let s = null; try { s = fs.statSync(path.join(dir, d.name)); } catch (_) { } return { d, s }; });
      items.sort((x, y) => (y.d.isDirectory() - x.d.isDirectory()) || x.d.name.localeCompare(y.d.name));
      const kb = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
      return text(`${dir} (${items.length} items)\n` + (items.map(({ d, s }) => d.isDirectory() ? `[folder] ${d.name}` : `${d.name}  ${s ? kb(s.size) + '  ' + s.mtime.toISOString().slice(0, 10) : ''}`).join('\n') || '(empty folder)'));
    } },
  read_file: { description: 'Read a text file (or show a picture) inside an allowed folder. Text files up to 100 KB.', schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
    run: a => {
      const f = safePath(a.path); const st = fs.statSync(f); if (st.isDirectory()) throw new Error('That is a folder. Use list_files.');
      const mime = IMG[path.extname(f).toLowerCase()];
      if (mime) { if (st.size > MAX_IMG) throw new Error('That picture is too big (over 3 MB).'); return { content: [{ type: 'text', text: `Picture: ${f} (${(st.size / 1024).toFixed(0)} KB)` }, { type: 'image', data: fs.readFileSync(f).toString('base64'), mimeType: mime }] }; }
      const fd = fs.openSync(f, 'r'), buf = Buffer.alloc(Math.min(st.size, MAX_READ)); fs.readSync(fd, buf, 0, buf.length, 0); fs.closeSync(fd);
      if (buf.includes(0)) throw new Error('That is not a text file, so it cannot be read here.');
      return text(`${f}${st.size > MAX_READ ? ' (first 100 KB only)' : ''}:\n\n` + buf.toString('utf8'));
    } },
  search_files: { description: 'Find files by name inside the allowed folders.', schema: { type: 'object', properties: { name: { type: 'string', description: 'part of the file name' }, path: { type: 'string', description: 'folder to search (default: all allowed folders)' } }, required: ['name'] },
    run: a => {
      const q = String(a.name || '').toLowerCase().trim(); if (!q) throw new Error('Say what name to look for.');
      const roots = a.path ? [safePath(a.path)] : FOLDERS, out = [], t0 = Date.now();
      const walk = (dir, depth) => { if (out.length >= 100 || depth > 6 || Date.now() - t0 > 3000) return; let es = []; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
        for (const e of es) { if (e.name.startsWith('.') || e.name === 'node_modules') continue; const p = path.join(dir, e.name); if (e.name.toLowerCase().includes(q)) out.push((e.isDirectory() ? '[folder] ' : '') + p); if (e.isDirectory() && !e.isSymbolicLink()) walk(p, depth + 1); if (out.length >= 100) return; } };
      roots.forEach(r => walk(r, 0));
      return text(out.length ? `Found ${out.length}${out.length >= 100 ? '+' : ''}:\n` + out.join('\n') : `Nothing named like "${a.name}" in the allowed folders.`);
    } },
  screenshot: { description: 'Take a screenshot of the PC screen and show it.', schema: { type: 'object', properties: {} },
    run: async () => { const png = await screenshot(); return { content: [{ type: 'text', text: `Screenshot of the PC screen (${(png.length / 1024).toFixed(0)} KB).` }, { type: 'image', data: png.toString('base64'), mimeType: 'image/png' }] }; } },
  write_file: { risky: true, description: 'Save a text file inside an allowed folder (new file, or replace one with overwrite:true; the old one is backed up first).', schema: { type: 'object', properties: { path: { type: 'string', description: 'file path' }, content: { type: 'string', description: 'the full text to save' }, overwrite: { type: 'boolean', description: 'true to replace a file that already exists' } }, required: ['path', 'content'] },
    run: a => {
      const f = safeNewPath(a.path), body = String(a.content == null ? '' : a.content);
      if (Buffer.byteLength(body) > MAX_WRITE) throw new Error('That is too big to save (over 1 MB).');
      let old = null; if (fs.existsSync(f)) { if (fs.statSync(f).isDirectory()) throw new Error('That is a folder, not a file.'); if (a.overwrite !== true) throw new Error('A file with that name already exists. Ask again with overwrite to replace it (the old one is backed up).'); old = fs.readFileSync(f, 'utf8'); }
      let backup = ''; if (old !== null) { fs.mkdirSync(BACKUPS, { recursive: true }); backup = path.join(BACKUPS, new Date().toISOString().replace(/[:.]/g, '-') + '-' + path.basename(f)); fs.copyFileSync(f, backup); }
      fs.writeFileSync(f, body, 'utf8');
      return text(old === null ? `Saved a new file: ${f} (${Buffer.byteLength(body)} bytes, ${body.split(/\r?\n/).length} lines).` : `Replaced ${f}. What changed: ${lineDiff(old, body)}\nThe old version is backed up at ${backup}`);
    } },
  run_command: { risky: true, description: 'Run a command on the PC (cmd on Windows) inside an allowed folder and show its output. Stops after 60 seconds.', schema: { type: 'object', properties: { command: { type: 'string', description: 'the command, e.g. "node app.js" or "dir"' }, folder: { type: 'string', description: 'allowed folder to run it in (default: the first one)' } }, required: ['command'] },
    run: a => {
      const cmd = String(a.command || '').trim(); if (!cmd) throw new Error('Say what command to run.'); if (cmd.length > 2000) throw new Error('That command is too long.');
      if (NEVER_RUN.test(cmd)) throw new Error('OMEGA Bridge never runs that kind of command (it could wreck the PC).');
      const cwd = safePath(a.folder || FOLDERS[0] || ''); if (!fs.statSync(cwd).isDirectory()) throw new Error('That is a file, not a folder.');
      return new Promise(res => {
        const shell = process.platform === 'win32' ? ['cmd.exe', ['/d', '/s', '/c', '"' + cmd + '"']] /* same as Node's own shell:true on Windows */ : ['/bin/sh', ['-c', cmd]];
        const t0 = Date.now(), ch = spawn(shell[0], shell[1], { cwd, windowsHide: true, env: process.env, windowsVerbatimArguments: true, detached: process.platform !== 'win32' });
        let out = '', cut = false, timedOut = false; const add = d => { if (out.length < MAX_OUT) out += d; else cut = true; };
        ch.stdout.on('data', add); ch.stderr.on('data', add); try { ch.stdin.end(); } catch (_) { }
        const timer = setTimeout(() => { timedOut = true; try { process.platform === 'win32' ? spawn('taskkill', ['/pid', String(ch.pid), '/t', '/f'], { windowsHide: true }) : process.kill(-ch.pid, 'SIGKILL'); } catch (_) { try { ch.kill('SIGKILL'); } catch (_) { } } }, RUN_TIMEOUT);
        ch.on('error', e => { clearTimeout(timer); res({ content: [{ type: 'text', text: 'Could not run it: ' + e.message }], isError: true }); });
        ch.on('close', code => { clearTimeout(timer); const s = ((Date.now() - t0) / 1000).toFixed(1);
          res({ content: [{ type: 'text', text: `Ran in ${cwd}: ${cmd}\n${timedOut ? `Stopped after ${Math.round(RUN_TIMEOUT / 1000)} seconds (took too long).` : `Finished in ${s} s, exit code ${code}${code === 0 ? ' (worked)' : ' (something went wrong)'}`}.\n\nOutput${cut ? ' (first 20 KB)' : ''}:\n${out.slice(0, MAX_OUT).trim() || '(no output)'}` }], isError: timedOut || code !== 0 }); });
      });
    } },
};
// ---------- browser control (0.3, optional): a real browser window on the PC that OMEGA can open, look at, click and type in ----------
// Needs the small free "playwright-core" add-on (start-omega-bridge.bat offers to install it). It uses Microsoft Edge, which every Windows PC
// already has, in its OWN separate profile (your normal Edge/Chrome logins and passwords are never touched). You watch it work in its window.
// Opening a page and taking a picture of it need one Allow. Clicking and typing need Allow AND "Are you sure?" (they can send or buy things).
// It never opens your own PC's or home network's addresses (so pages can't reach the bridge or your router), and never types passwords or card numbers.
let PW = null; // only checks that the add-on is there; it is loaded the first time OMEGA opens a page (keeps the bridge quick to start)
if (!process.env.OMEGA_NO_BROWSER) { for (const m of ['playwright-core', 'playwright']) { try { PW = require.resolve(m); break; } catch (_) { } } }
const LOCAL_OK = (process.env.OMEGA_BROWSER_ALLOW_LOCAL || '').split(',').map(s => s.trim()).filter(Boolean); // tests only: exact host:port
function blockedUrl(u) {
  let x; try { x = new URL(u); } catch (_) { return 'that is not a web address'; }
  if (x.protocol === 'about:' || x.protocol === 'data:' || x.protocol === 'blob:') return '';
  if (!/^https?:$/.test(x.protocol)) return 'only http and https pages can be opened';
  const h = x.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (LOCAL_OK.includes(`${h}:${x.port || (x.protocol === 'https:' ? 443 : 80)}`)) return '';
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h === '0.0.0.0' || h === '::' || h === '::1' || /^(127|10)\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^(fc|fd|fe80)[0-9a-f]*:|^::ffff:/.test(h) || /^\d+$/.test(h)) return 'OMEGA never opens addresses inside your PC or home network';
  return '';
}
let browserCtx = null, browserPage = null, browserQ = Promise.resolve();
const inBrowser = fn => { const p = browserQ.then(fn, fn); browserQ = p.catch(() => { }); return p; }; // one browser step at a time
async function thePage() {
  if (!PW) throw new Error('Browser control is not installed on the PC yet. Close the bridge window, double-click start-omega-bridge.bat and type Y when it asks about the browser add-on.');
  if (!browserCtx) {
    const dir = path.join(HOME, 'browser-profile'), headless = !!process.env.OMEGA_HEADLESS, want = process.env.OMEGA_BROWSER_CHANNEL;
    const tries = want === 'bundled' ? [{}] : want ? [{ channel: want }] : [{ channel: 'msedge' }, { channel: 'chrome' }, {}];
    let last = null; const chromium = require(PW).chromium;
    for (const t of tries) { try { browserCtx = await chromium.launchPersistentContext(dir, { headless, viewport: { width: 1280, height: 800 }, acceptDownloads: false, handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false, ...t }); /* 0.4: our own handler closes it AND quits the bridge (Playwright's kept the bridge running after Ctrl+C) */ break; } catch (e) { last = e; } }
    if (!browserCtx) throw new Error('Could not open a browser on this PC (' + String(last && last.message || last).split('\n')[0].slice(0, 160) + ').');
    await browserCtx.route('**/*', r => blockedUrl(r.request().url()) ? r.abort('blockedbyclient') : r.continue());
    browserCtx.on('close', () => { browserCtx = null; browserPage = null; });
    browserCtx.on('page', p => { browserPage = p; }); // a link that opens a new tab: follow it
  }
  if (!browserPage || browserPage.isClosed()) browserPage = browserCtx.pages().find(p => !p.isClosed()) || await browserCtx.newPage();
  return browserPage;
}
// what OMEGA "sees": title, address, numbered things to click or type in, the page text, and a picture of the window
async function pageSnapshot(p, note) {
  try { await p.waitForLoadState('networkidle', { timeout: 3000 }); } catch (_) { }
  const bad = blockedUrl(p.url()); // a page that REDIRECTED to your PC or home network (redirects slip past the request filter): never read it
  if (bad) { log(`BLOCKED a redirect to ${p.url().slice(0, 100)}`); try { await p.goto('about:blank'); } catch (_) { } return { content: [{ type: 'text', text: `That page tried to send the browser to an address inside your PC or home network, so OMEGA stopped and closed it (${bad}).` }], isError: true }; }
  let s = { title: '', items: [], text: '' };
  try {
    s = await p.evaluate(() => {
      document.querySelectorAll('[data-omega-n]').forEach(e => e.removeAttribute('data-omega-n'));
      const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const label = e => (e.getAttribute('aria-label') || e.innerText || e.value || e.getAttribute('placeholder') || e.getAttribute('title') || e.getAttribute('name') || e.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 70);
      const items = []; let n = 0, scrolled = window.scrollY > 40; // 0.4: after a scroll, read from what is on screen down
      for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),textarea,select,[role=button],[role=link],[role=tab],[role=checkbox],[contenteditable=true]')) {
        if (n >= 40) break; if (!vis(e) || e.disabled) continue; if (scrolled && e.getBoundingClientRect().bottom < 0) continue;
        const tag = e.tagName.toLowerCase(), type = (e.getAttribute('type') || '').toLowerCase();
        const kind = tag === 'a' || e.getAttribute('role') === 'link' ? 'link' : tag === 'select' ? 'dropdown' : tag === 'textarea' || e.isContentEditable || (tag === 'input' && !/^(submit|button|checkbox|radio|reset|image|file)$/.test(type)) ? (type === 'password' ? 'password box' : 'text box') : type === 'checkbox' || e.getAttribute('role') === 'checkbox' ? 'checkbox' : 'button';
        const l = label(e); if (!l && kind === 'link') continue;
        const opts = kind === 'dropdown' ? ' (choices: ' + [...e.options].slice(0, 12).map(o => (o.selected ? '*' : '') + (o.textContent || o.value).replace(/\s+/g, ' ').trim().slice(0, 30)).join(' | ') + (e.options.length > 12 ? ' | …' : '') + ')' : '';
        e.setAttribute('data-omega-n', String(++n)); items.push(`[${n}] ${kind}: ${kind === 'dropdown' ? (e.getAttribute('aria-label') || e.getAttribute('name') || e.id || '(no name)').slice(0, 40) + opts : l || '(no name)'}`);
      }
      let text = document.body ? document.body.innerText : '';
      if (scrolled && document.body) { // only the text from the top of the screen down (the part above was already seen)
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), parts = []; let len = 0, x;
        while ((x = w.nextNode()) && len < 4200) { const el = x.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !x.textContent.trim()) continue; const r = el.getBoundingClientRect(); if (r.bottom < 0 || !vis(el)) continue; parts.push(x.textContent.trim()); len += x.textContent.length; }
        text = parts.join('\n');
      }
      // 0.5: a sign-in page (a sign-in title/address + a password or one-time-code box): OMEGA never types those, so Kevin takes over
      const h1 = document.querySelector('h1,h2'), signPage = /(log|sign)[ _-]?(in|on)\b|login|signin|\bauth|verif|password|passcode|2fa|two.?(step|factor)|one.?time/i.test(location.pathname + ' ' + location.search + ' ' + document.title + ' ' + (h1 ? h1.innerText : ''));
      const login = signPage && [...document.querySelectorAll('input')].some(e => vis(e) && !e.disabled && (e.type === 'password' || /one-time-code/i.test(e.autocomplete || '') || /\b(otp|2fa|mfa|verification.?code|passcode)\b/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.placeholder || ''))));
      return { login, title: document.title || '', items, text: text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000), where: scrolled ? Math.round(100 * (window.scrollY + innerHeight) / Math.max(1, document.documentElement.scrollHeight)) : 0 };
    });
  } catch (_) { }
  let shot = null; try { shot = await p.screenshot({ type: 'jpeg', quality: 55 }); } catch (_) { }
  const t = `${note ? note + '\n' : ''}Page: ${s.title || '(no title)'}\nAddress: ${p.url()}${s.login ? '\nLOGIN NEEDED: this page asks for a password or a sign-in code. OMEGA never types those. Kevin types it himself in this browser window on the PC, then tells OMEGA to go on.' : ''}${s.where ? `\nScrolled down: about ${Math.min(100, s.where)}% of the page seen` : ''}\n\nThings OMEGA can click or type in (use the number):\n${s.items.join('\n') || '(none found)'}\n\nWhat the page says:\n${s.text || '(no text)'}`;
  return { content: [{ type: 'text', text: t }, ...(shot ? [{ type: 'image', data: shot.toString('base64'), mimeType: 'image/jpeg' }] : [])] };
}
// find a numbered item ("3") or something by its words ("Sign in")
async function findTarget(p, target) {
  const t = String(target == null ? '' : target).trim().replace(/^\[|\]$/g, ''); if (!t) throw new Error('Say what to click or type in (its number or its words).');
  if (/^\d{1,3}$/.test(t)) { const l = p.locator(`[data-omega-n="${t}"]`); if (await l.count()) return l.first(); throw new Error(`There is no number ${t} on the page now. Look at the page again first.`); }
  const n = await p.evaluate(want => {
    want = want.toLowerCase(); let best = null, bs = 0;
    for (const e of document.querySelectorAll('[data-omega-n]')) { const l = (e.getAttribute('aria-label') || e.innerText || e.value || e.getAttribute('placeholder') || e.getAttribute('title') || e.getAttribute('name') || '').replace(/\s+/g, ' ').trim().toLowerCase(); if (!l) continue; const sc = l === want ? 3 : l.startsWith(want) ? 2 : l.includes(want) ? 1 : 0; if (sc > bs) { bs = sc; best = e.getAttribute('data-omega-n'); } }
    return best;
  }, t);
  if (n) return p.locator(`[data-omega-n="${n}"]`).first();
  const lb = p.getByLabel(t, { exact: false }); if (await lb.count()) return lb.first(); // 0.4: a box or dropdown by its label, also when it was scrolled out of view
  const l = p.getByText(t, { exact: false }); if (await l.count()) return l.first();
  throw new Error(`Could not find "${t.slice(0, 60)}" on the page.`);
}
const SECRET_FIELD = /^password\b|\bpass(word|wd|code|phrase)\b|\bpwd\b|\bcc-(number|csc|exp)|current-password|new-password|one-time-code|\bcvv\b|\bcvc\b|card.?(number|num|no)\b|security.?code|\bssn\b|social.?security|routing.?number|account.?number|\biban\b|\bpin\b/i;
const BROWSER_TOOLS = {
  browser_open: { description: 'Open a web page in a real browser window on the PC, then show its text, the numbered things you can click or type in, and a picture of it.', schema: { type: 'object', properties: { url: { type: 'string', description: 'https:// address' } }, required: ['url'] },
    run: a => inBrowser(async () => {
      let u = String(a.url || '').trim(); if (u && !/^[a-z]+:/i.test(u)) u = 'https://' + u;
      const why = blockedUrl(u); if (!u || why) throw new Error(`Can't open that: ${why || 'no address'}.`);
      const p = await thePage(); try { await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }); } catch (e) { throw new Error('The page did not open: ' + String(e.message).split('\n')[0].slice(0, 120)); }
      return pageSnapshot(p, 'Opened it in the browser on the PC.');
    }) },
  browser_look: { description: 'Look at the page that is open in the PC browser right now (text, numbered things to click, and a picture).', schema: { type: 'object', properties: {} },
    run: () => inBrowser(async () => { if (!browserPage || browserPage.isClosed()) throw new Error('No page is open in the PC browser. Open one first.'); return pageSnapshot(browserPage); }) },
  browser_click: { risky: true, description: 'Click a link, button or checkbox on the page open in the PC browser (use its number from the last look, or its words).', schema: { type: 'object', properties: { target: { type: 'string', description: 'number like "3" or the words on it' } }, required: ['target'] },
    run: a => inBrowser(async () => {
      if (!browserPage || browserPage.isClosed()) throw new Error('No page is open in the PC browser. Open one first.');
      const p = browserPage, el = await findTarget(p, a.target), what = (await el.evaluate(e => (e.getAttribute('aria-label') || e.innerText || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 60)).catch(() => '')) || String(a.target);
      try { await el.click({ timeout: 8000 }); } catch (e) { throw new Error(`Could not click "${what}": ` + String(e.message).split('\n')[0].slice(0, 100)); }
      try { await p.waitForLoadState('domcontentloaded', { timeout: 8000 }); } catch (_) { }
      return pageSnapshot(browserPage && !browserPage.isClosed() ? browserPage : p, `Clicked "${what}".`);
    }) },
  browser_type: { risky: true, description: 'Type text into a box on the page open in the PC browser (use its number or its label), and press Enter if asked. Never types passwords or card numbers.', schema: { type: 'object', properties: { target: { type: 'string', description: 'number like "2" or the box label' }, text: { type: 'string' }, enter: { type: 'boolean', description: 'press Enter after typing' } }, required: ['target', 'text'] },
    run: a => inBrowser(async () => {
      if (!browserPage || browserPage.isClosed()) throw new Error('No page is open in the PC browser. Open one first.');
      const p = browserPage, el = await findTarget(p, a.target), txt = String(a.text == null ? '' : a.text);
      if (txt.length > 2000) throw new Error('That is too much text to type.');
      const info = await el.evaluate(e => [e.getAttribute('type'), e.getAttribute('name'), e.id, e.getAttribute('autocomplete'), e.getAttribute('aria-label'), e.getAttribute('placeholder')].join(' ')).catch(() => '');
      if (SECRET_FIELD.test(info)) throw new Error('OMEGA never types passwords, codes or card numbers. Type that one yourself in the browser window on the PC.');
      try { await el.fill(txt, { timeout: 8000 }); } catch (e) { try { await el.click({ timeout: 4000 }); await p.keyboard.type(txt); } catch (e2) { throw new Error('Could not type there: ' + String(e.message).split('\n')[0].slice(0, 100)); } }
      if (a.enter === true) { await el.press('Enter').catch(() => { }); try { await p.waitForLoadState('domcontentloaded', { timeout: 8000 }); } catch (_) { } }
      return pageSnapshot(browserPage && !browserPage.isClosed() ? browserPage : p, `Typed "${txt.slice(0, 60)}"${a.enter === true ? ' and pressed Enter' : ''}.`);
    }) },
  // 0.4: scroll (only moves the view, changes nothing) and pick from a dropdown (changes a form, so it asks "Are you sure?" too)
  browser_scroll: { description: 'Scroll the page open in the PC browser down or up (or to some words on it) to see more of it. Only moves the view, changes nothing.', schema: { type: 'object', properties: { direction: { type: 'string', enum: ['down', 'up', 'top', 'bottom'], description: 'default down (one screen)' }, to: { type: 'string', description: 'optional: words on the page to scroll to' } } },
    run: a => inBrowser(async () => {
      if (!browserPage || browserPage.isClosed()) throw new Error('No page is open in the PC browser. Open one first.');
      const p = browserPage, to = String(a.to == null ? '' : a.to).trim().slice(0, 100), dir = ['down', 'up', 'top', 'bottom'].includes(a.direction) ? a.direction : 'down';
      let note;
      if (to) {
        const l = p.getByText(to, { exact: false }); if (!(await l.count())) throw new Error(`Could not find "${to.slice(0, 60)}" on the page.`);
        await l.first().evaluate(e => e.scrollIntoView({ block: 'start' })).catch(() => { }); await p.evaluate(() => window.scrollBy(0, -60)).catch(() => { }); note = `Scrolled to "${to.slice(0, 60)}".`;
      } else {
        const moved = await p.evaluate(d => { const y = window.scrollY; if (d === 'top') window.scrollTo(0, 0); else if (d === 'bottom') window.scrollTo(0, document.documentElement.scrollHeight); else window.scrollBy(0, (d === 'up' ? -1 : 1) * Math.round(innerHeight * 0.85)); return Math.round(window.scrollY - y); }, dir);
        note = moved ? `Scrolled ${dir}.` : `Could not scroll ${dir}: ${dir === 'up' || dir === 'top' ? 'already at the top' : 'already at the bottom of the page'}.`;
      }
      await p.waitForTimeout(400); // let pictures and "load more" lists appear
      return pageSnapshot(p, note);
    }) },
  browser_select: { risky: true, description: 'Pick a choice in a dropdown on the page open in the PC browser (use its number from the last look, or its label, and the words of the choice).', schema: { type: 'object', properties: { target: { type: 'string', description: 'number like "4" or the dropdown label' }, choice: { type: 'string', description: 'the words of the choice to pick' } }, required: ['target', 'choice'] },
    run: a => inBrowser(async () => {
      if (!browserPage || browserPage.isClosed()) throw new Error('No page is open in the PC browser. Open one first.');
      const p = browserPage, el = await findTarget(p, a.target), want = String(a.choice == null ? '' : a.choice).trim().slice(0, 100);
      if (!want) throw new Error('Say which choice to pick.');
      if ((await el.evaluate(e => e.tagName).catch(() => '')) !== 'SELECT') throw new Error('That is not a dropdown. Use its number from the last look.');
      const info = await el.evaluate(e => [e.getAttribute('name'), e.id, e.getAttribute('autocomplete'), e.getAttribute('aria-label')].join(' ')).catch(() => '');
      if (SECRET_FIELD.test(info)) throw new Error('OMEGA never fills in card or security details. Pick that one yourself in the browser window on the PC.');
      const val = await el.evaluate((e, w) => { w = w.toLowerCase(); const o = [...e.options]; const f = o.find(x => x.textContent.trim().toLowerCase() === w || x.value.toLowerCase() === w) || o.find(x => x.textContent.trim().toLowerCase().startsWith(w)) || o.find(x => x.textContent.toLowerCase().includes(w)); return f ? f.value : null; }, want);
      if (val == null) throw new Error(`That dropdown has no choice like "${want.slice(0, 60)}". Look at the page again to see its choices.`);
      await el.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => { }); // so the picture shows what was picked
      try { await el.selectOption(val, { timeout: 8000 }); } catch (e) { throw new Error('Could not pick it: ' + String(e.message).split('\n')[0].slice(0, 100)); }
      try { await p.waitForLoadState('domcontentloaded', { timeout: 5000 }); } catch (_) { }
      const shown = await el.evaluate(e => e.options[e.selectedIndex] ? e.options[e.selectedIndex].textContent.trim() : '').catch(() => want);
      return pageSnapshot(browserPage && !browserPage.isClosed() ? browserPage : p, `Picked "${(shown || want).slice(0, 60)}".`);
    }) },
  browser_close: { description: 'Close the browser window on the PC.', schema: { type: 'object', properties: {} },
    run: () => inBrowser(async () => { if (browserCtx) { await browserCtx.close().catch(() => { }); browserCtx = null; browserPage = null; return text('Closed the browser on the PC.'); } return text('The browser on the PC was already closed.'); }) },
};
if (PW) Object.assign(TOOLS, BROWSER_TOOLS);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { log(`Bridge stopped (${sig}).`); closeBrowser(); setTimeout(() => process.exit(0), 400); }); // Ctrl+C or closing the window: close the browser too, then quit
const closeBrowser = () => { if (browserCtx) { const c = browserCtx; browserCtx = null; browserPage = null; c.close().catch(() => { }); } };
function screenshot() {
  if (process.env.OMEGA_FAKE_SCREENSHOT) return Promise.resolve(fs.readFileSync(process.env.OMEGA_FAKE_SCREENSHOT));
  const out = path.join(os.tmpdir(), `omega-shot-${process.pid}.png`);
  return new Promise((res, rej) => {
    let cmd, args;
    if (process.platform === 'win32') { // built into Windows: capture the main screen, shrink it to 1280 wide so it loads fast on the phone
      cmd = 'powershell.exe'; args = ['-NoProfile', '-NonInteractive', '-Command', `Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; $g=[System.Drawing.Graphics]::FromImage($i); $g.CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size); $w=[Math]::Min(1280,$b.Width); $h=[int]($b.Height*$w/$b.Width); $s=New-Object System.Drawing.Bitmap $i,$w,$h; $s.Save('${out.replace(/'/g, "''")}',[System.Drawing.Imaging.ImageFormat]::Png)`];
    } else if (process.platform === 'darwin') { cmd = 'screencapture'; args = ['-x', out]; }
    else { cmd = 'import'; args = ['-window', 'root', out]; }
    execFile(cmd, args, { timeout: 20000 }, err => { if (err) return rej(new Error('Could not take a screenshot on this PC.')); try { const b = fs.readFileSync(out); fs.unlinkSync(out); res(b); } catch (e) { rej(e); } });
  });
}

// ---------- the MCP server (same protocol OMEGA's connectors use) ----------
async function handle(msg) {
  const { method, params = {} } = msg;
  if (method === 'initialize') return { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'omega-bridge', version: VERSION }, instructions: 'OMEGA Bridge on Kevin\'s PC. Every tool call needs a one-time approval from omega/approve; write_file, run_command, browser_click, browser_type and browser_select also need confirmed:true (Kevin tapped "Are you sure?").' };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: Object.entries(TOOLS).map(([name, t]) => ({ name, description: t.description, inputSchema: t.schema, annotations: t.risky ? { readOnlyHint: false, destructiveHint: true } : { readOnlyHint: true } })) };
  if (method === 'omega/approve') { // OMEGA calls this only after you tap Allow. The approval works once, for this exact tool + details, for 60 seconds.
    if (!TOOLS[params.name]) throw rpcErr(-32602, 'No such tool: ' + params.name);
    if (TOOLS[params.name].risky && params.confirmed !== true) { log(`REFUSED (no "Are you sure?" yes): ${params.name} ${stable(params.arguments || {}).slice(0, 200)}`); throw rpcErr(-32003, 'This changes things on the PC, so Kevin must also tap "Are you sure?" on the phone.'); }
    const nonce = crypto.randomBytes(18).toString('base64url'); approvals.set(nonce, { name: params.name, hash: hashArgs(params.name, params.arguments), exp: Date.now() + 60000 });
    log(`APPROVED by you on the phone: ${params.name} ${stable(params.arguments || {}).slice(0, 200)}`); return { approval: nonce, expiresIn: 60 };
  }
  if (method === 'omega/stop') { paused = true; approvals.clear(); closeBrowser(); log('STOP EVERYTHING pressed in OMEGA. The bridge refuses everything until you restart it.'); return { stopped: true }; }
  if (method === 'omega/status') return { paused, version: VERSION, folders: FOLDERS, tools: Object.keys(TOOLS), browser: !!PW };
  if (method === 'omega/log') { let L = []; try { L = fs.readFileSync(LOG_FILE, 'utf8').trim().split(/\r?\n/).slice(-60); } catch (_) { } return { lines: L }; }
  if (method === 'tools/call') {
    const t = TOOLS[params.name]; if (!t) throw rpcErr(-32602, 'No such tool: ' + params.name);
    const nonce = params._meta && params._meta['omega/approval'], a = nonce && approvals.get(nonce);
    if (nonce) approvals.delete(nonce); // one use only
    if (!a || a.exp < Date.now() || a.name !== params.name || a.hash !== hashArgs(params.name, params.arguments)) { log(`REFUSED (not approved on the phone): ${params.name} ${stable(params.arguments || {}).slice(0, 200)}`); throw rpcErr(-32001, 'Not approved: OMEGA must ask Kevin first (Allow on the phone).'); }
    try { const r = await t.run(params.arguments || {}); log(`DONE: ${params.name} ${stable(params.arguments || {}).slice(0, 200)}`); return r; }
    catch (e) { log(`FAILED: ${params.name}: ${e.message}`); return { content: [{ type: 'text', text: e.message }], isError: true }; }
  }
  if (method && method.startsWith('notifications/')) return null;
  throw rpcErr(-32601, 'Unknown method: ' + method);
}
const rpcErr = (code, message) => Object.assign(new Error(message), { code });

function cors(req, res) {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'content-type, accept, authorization, mcp-session-id, mcp-protocol-version'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id'); res.setHeader('Access-Control-Max-Age', '600'); }
  return !o || ORIGINS.includes(o);
}
// the pairing page only opens on this PC itself (never through the tunnel)
const fromThisPC = req => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && !Object.keys(req.headers).some(h => h.startsWith('cf-') || h === 'x-forwarded-for') && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '');
let tunnelUrl = '';
const pairLink = () => APP + '#bridge=' + Buffer.from(JSON.stringify({ u: (tunnelUrl || `http://localhost:${PORT}`) + '/mcp', s: SECRET })).toString('base64url');

const server = http.createServer((req, res) => {
  const ok = cors(req, res);
  const url = (req.url || '/').split('?')[0];
  if (req.method === 'GET' && (url === '/' || url === '/pair')) {
    if (!fromThisPC(req) || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'none')) { res.writeHead(404); return res.end(); } // only opened by you (typed or from the bridge window), never by another web page
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(pairPage());
  }
  if (req.method === 'OPTIONS') { res.writeHead(ok ? 204 : 403); return res.end(); }
  if (url !== '/mcp' || req.method !== 'POST') { res.writeHead(404); return res.end(); }
  if (!ok) { res.writeHead(403); return res.end(); }
  if (Date.now() < lockedUntil) { res.writeHead(429, { 'Content-Type': 'application/json' }); return res.end('{"error":"too many wrong secrets, wait a minute"}'); }
  if (!sameSecret(req.headers.authorization)) { if (++badAuth >= 20) { lockedUntil = Date.now() + 60000; badAuth = 0; } log('REFUSED: wrong or missing secret'); res.writeHead(401, { 'Content-Type': 'application/json' }); return res.end('{"error":"wrong secret"}'); }
  let body = ''; req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
  req.on('end', async () => {
    let msg; try { msg = JSON.parse(body); } catch (_) { res.writeHead(400); return res.end(); }
    const sid = req.headers['mcp-session-id'] || crypto.randomBytes(12).toString('hex');
    const reply = (obj, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Mcp-Session-Id': sid }); res.end(obj ? JSON.stringify(obj) : ''); };
    if (paused && !/^(initialize|omega\/status|omega\/log|notifications\/)/.test(msg.method || '')) return reply({ jsonrpc: '2.0', id: msg.id, error: { code: -32002, message: 'OMEGA Bridge is stopped (Stop everything was pressed). Restart it on the PC to use it again.' } });
    try { const result = await handle(msg); if (msg.id === undefined) return reply(null, 202); reply({ jsonrpc: '2.0', id: msg.id, result }); }
    catch (e) { reply({ jsonrpc: '2.0', id: msg.id, error: { code: e.code || -32000, message: e.message } }); }
  });
});

function pairPage() {
  const link = pairLink(), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OMEGA Bridge</title>
<style>body{font:16px -apple-system,Segoe UI,sans-serif;max-width:640px;margin:32px auto;padding:0 16px;color:#111}h1{font-size:22px}.ok{color:#1a7f37}.warn{color:#b35900}#qr{margin:16px 0}code{background:#f2f2f2;padding:2px 5px;border-radius:4px;word-break:break-all}li{margin:6px 0}</style>
<h1>OMEGA Bridge is on</h1>
${tunnelUrl ? '<p class="ok">Your phone can reach this PC now.</p>' : '<p class="warn">The phone link (tunnel) is not running yet, so only this PC can reach the bridge. See the README.</p>'}
<ol><li>On your iPhone, open the <b>Camera</b> and point it at this code.</li><li>Tap the link. OMEGA opens and asks <b>"Connect OMEGA Bridge?"</b> Tap OK.</li><li>Ask OMEGA things like <i>"what files are in my OMEGA folder on my PC"</i>. It will ask you before every action.</li></ol>
<div id="qr"></div>
<p>Folders OMEGA may look at: ${FOLDERS.map(f => '<code>' + esc(f) + '</code>').join(' ') || '<b>none</b>'}<br>Change them in <code>${esc(FOLDERS_FILE)}</code>, then restart the bridge.</p>
<p>Keep this pairing code private. It works like a password. To make a new one, delete <code>${esc(SECRET_FILE)}</code> and restart.</p>
<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>
<script>try{var q=qrcode(0,'L');q.addData(${JSON.stringify(link)});q.make();document.getElementById('qr').innerHTML=q.createSvgTag({cellSize:5,margin:2})}catch(e){document.getElementById('qr').textContent='(The QR code could not load. Copy the pairing link from the black window instead.)'}</script>`;
}

// ---------- the phone link: a free Cloudflare quick tunnel (no account) ----------
function startTunnel() {
  if (process.env.OMEGA_NO_TUNNEL) return;
  const local = path.join(__dirname, process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  const bin = fs.existsSync(local) ? local : 'cloudflared';
  let p; try { p = spawn(bin, ['tunnel', '--no-autoupdate', '--url', `http://localhost:${PORT}`], { windowsHide: true }); } catch (_) { return noTunnel(); }
  p.on('error', noTunnel);
  const look = d => { const m = String(d).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/); if (m && !tunnelUrl) { tunnelUrl = m[0]; announce(); } };
  p.stdout.on('data', look); p.stderr.on('data', look);
  p.on('exit', () => { if (tunnelUrl) { log('The phone link (tunnel) stopped.'); tunnelUrl = ''; } });
  process.on('exit', () => { try { p.kill(); } catch (_) { } });
}
function noTunnel() { openPairPage(); console.log('\n[!] cloudflared was not found, so your phone cannot reach this PC yet. Run start-omega-bridge.bat again and say Y to install it.\n'); }
function announce() {
  console.log('\n==================================================================');
  console.log(' OMEGA Bridge is ON. Phone link: ' + tunnelUrl);
  console.log(' To pair your phone: open  http://localhost:' + PORT + '/pair  on this PC and scan the QR code.');
  console.log(' Or open this link on your phone (keep it private, it holds your secret):');
  console.log(' ' + pairLink());
  console.log(' Type "stop" + Enter here to refuse everything, "go" to allow again. Close this window to turn it off.');
  console.log('==================================================================\n');
  log('Phone link ready: ' + tunnelUrl);
  openPairPage();
}
function openPairPage() { if (process.platform === 'win32' && !process.env.OMEGA_NO_OPEN) try { spawn('cmd', ['/c', 'start', '', `http://localhost:${PORT}/pair`], { windowsHide: true, detached: true }); } catch (_) { } }

server.listen(PORT, '127.0.0.1', () => {
  log(`OMEGA Bridge ${VERSION} started on this PC. Allowed folders: ${FOLDERS.join(' | ') || 'none'}. Browser control: ${PW ? 'on' : 'not installed'}`);
  console.log(`Pairing page (this PC only): http://localhost:${PORT}/pair`);
  startTunnel();
  if (process.stdin.isTTY) readline.createInterface({ input: process.stdin }).on('line', l => { const c = l.trim().toLowerCase(); if (c === 'stop') { paused = true; approvals.clear(); closeBrowser(); log('Paused from the PC window.'); } else if (c === 'go') { paused = false; log('Allowed again from the PC window.'); } else if (c === 'log') { try { console.log(fs.readFileSync(LOG_FILE, 'utf8').split(/\r?\n/).slice(-30).join('\n')); } catch (_) { } } });
});
module.exports = { server };
