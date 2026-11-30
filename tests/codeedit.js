// 3.19.0: Code mode works more like Claude Code: changing an app sends only the changed lines (quick edit),
// shows "Edited · v2 · +1 −1 lines" with Show changes and Undo, falls back to the whole file when a quick edit
// doesn't line up, and has a Download button. Plus the Free games (GamerPower) and PC game deals (CheapShark) plug-ins.
// Everything is mocked. Run: node codeedit.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-codeedit'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
// a stream that arrives like a real free cloud: ~1 ms per character (so a whole-file rewrite takes longer than a small edit)
const sseSlow=t=>{const parts=t.match(/[\s\S]{1,40}/g)||[''];return parts.map(x=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:x}}]})+'\n\n').join('')+'data: [DONE]\n\n'};
const H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type, accept, mcp-session-id, mcp-protocol-version'};
const APP=`<!DOCTYPE html><html><head><title>Tap Counter</title><style>
body{font-family:system-ui;margin:0;display:grid;place-items:center;height:100vh}
#n{font-size:64px}
.tap{background:#4f46e5;color:#fff;border:0;border-radius:20px;padding:24px 48px;font-size:24px}
.reset{background:#eee;border:0;border-radius:12px;padding:10px 20px}
</style></head><body><div><div id="n">0</div>
<button class="tap" id="t">Tap</button>
<button class="reset" id="r">Reset</button></div>
<script>let n=0;const el=document.getElementById('n');
document.getElementById('t').onclick=()=>{n++;el.textContent=n};
document.getElementById('r').onclick=()=>{n=0;el.textContent=n};
</script></body></html>`;
const BLUE='Made the tap button blue.\n<<<<<<< SEARCH\n.tap{background:#4f46e5;color:#fff;border:0;border-radius:20px;padding:24px 48px;font-size:24px}\n=======\n.tap{background:#0a84ff;color:#fff;border:0;border-radius:20px;padding:24px 48px;font-size:24px}\n>>>>>>> REPLACE';
let next=[];const asks=[],gp=[],cs=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(/gamerpower\.com/.test(u)){gp.push(u);return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify(/ps5/.test(u)?{status:0,status_message:'No active giveaways'}:[{title:'Bread and Fred (Epic Games) Giveaway',worth:'$14.99',end_date:'2026-12-03 23:59:00',platforms:'PC, Epic Games Store',open_giveaway_url:'https://www.gamerpower.com/open/bread-and-fred'},{title:'Dwarven Realms (Steam) Key Giveaway',worth:'$9.99',end_date:'N/A',platforms:'PC, Steam',open_giveaway_url:'https://www.gamerpower.com/open/dwarven'}])})}
 if(/cheapshark\.com/.test(u)){cs.push(u);let body;
   if(/stores/.test(u))body=[{storeID:'23',storeName:'GameBillet'},{storeID:'1',storeName:'Steam'}];
   else if(/games\?id=/.test(u))body={info:{title:'ELDEN RING'},cheapestPriceEver:{price:'29.95'},deals:[{storeID:'23',dealID:'abc%3D',price:'52.69',retailPrice:'59.99',savings:'12.17'}]};
   else body=[{gameID:'236717',cheapest:'52.69',cheapestDealID:'abc%3D',external:'ELDEN RING'}];
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify(body)})}
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn\.com|wttr|open-meteo|exa\.ai|agentdeals|wolfram/.test(u))return r.respond({status:404,headers:{'access-control-allow-origin':'*'},body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const HH={'access-control-allow-origin':'*'};const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sseSlow('{"calls":[]}')});
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sseSlow('{"add":[]}')});
   const L=typeof last==='string'?last:JSON.stringify(last);asks.push({sys,last:L,n:body.messages.length});const ans=next.length?next.shift():'ok answer';
   return setTimeout(()=>r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sseSlow(ans)}),ans.length)} // ~1 ms per character
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
await pg.evaluate(()=>{window.__omegaNoSelfTest=1;window.__omegaNoMemory=1});
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x!==undefined&&!ok?' '+String(x).slice(0,300):''));if(!ok)fails++};
const busy=()=>pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send');
const ask=async q=>{const t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,300));while(Date.now()-t0<60000){if(!(await busy()))break;await new Promise(r=>setTimeout(r,50))}return Date.now()-t0};
const last=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const ch=L.querySelector('.changes');return {html:L.innerHTML,text:L.querySelector('.ans').innerText,card:!!L.querySelector('.appcard:not(.building)'),dl:!!L.querySelector('[data-dl]'),changes:ch?ch.innerText:'',live:(L.querySelector('.live')||{}).textContent||''}});
const curCode=()=>pg.evaluate(()=>{const t=JSON.parse(localStorage.getItem('omega.chats')||'[]');return null}).then(()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.code[hidden] code');return c?c.textContent:''}));
// 1) build an app (Code chip on)
await pg.evaluate(()=>document.querySelector('#codeChip').click());
next=['Here is your tap counter.\n\n```html\n'+APP+'\n```'];
await ask('make a tap counter app with a reset button');
let L=await last();check('the app is built and shows an app card',L.card,L.text);
check('the app card has a Download button',L.dl);
// Download saves a .html file named after the app
const dl=await pg.evaluate(()=>{let got=null;const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)got={name:this.download,href:this.href};else o.call(this)};document.querySelector('.bot:last-child [data-dl]').click();HTMLAnchorElement.prototype.click=o;return got});
check('Download saves tap-counter.html',dl&&dl.name==='tap-counter.html'&&/^blob:/.test(dl.href),JSON.stringify(dl));
// 2) quick edit: only the changed lines come back
next=[BLUE];const t1=await ask('make the tap button blue');
let a=asks[asks.length-1];
check('a change request uses a quick edit (only the changed lines)',/Do NOT write the whole file again/.test(a.last)&&/SEARCH/.test(a.last)&&a.n===2,a.last.slice(0,200));
check('the quick edit sends the current app code',a.last.includes('#4f46e5'));
L=await last();let code=await curCode();
check('the change is applied to the app',code.includes('#0a84ff')&&!code.includes('#4f46e5')&&code.includes('Reset'),code.slice(0,200));
check('the answer shows the one-line summary and the app card, not the raw edit blocks',/Made the tap button blue/.test(L.text)&&L.card&&!/<<<<<<<|>>>>>>>/.test(L.html));
check('"Edited · v2 · +1 −1 line" shows under the app',/Edited · v2/.test(L.changes)&&/\+1/.test(L.changes)&&/−1/.test(L.changes),L.changes);
await pg.evaluate(()=>document.querySelector('.bot:last-child .changes [data-a=diff]').click());
const diff=await pg.evaluate(()=>{const d=document.querySelector('.bot:last-child .changes .diff');return d.hidden?'':d.innerText});
check('Show changes lists the removed and added line',/− \.tap\{background:#4f46e5/.test(diff)&&/\+ \.tap\{background:#0a84ff/.test(diff),diff);
// 3) speed: the same change as a whole-file rewrite (the old way) vs the quick edit
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.quickEdit=false;localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,3500));await pg.evaluate(()=>{window.__omegaNoSelfTest=1;window.__omegaNoMemory=1});
// reopen the chat
await pg.evaluate(()=>{const c=document.querySelector('.chatitem [data-open]');if(c)c.click()});await new Promise(r=>setTimeout(r,600));
const codeOn=await pg.evaluate(()=>document.querySelector('#codeChip').getAttribute('aria-pressed'));if(codeOn!=='true')await pg.evaluate(()=>document.querySelector('#codeChip').click());
next=['Made the reset button gray.\n\n```html\n'+APP.replace('#4f46e5','#0a84ff').replace('.reset{background:#eee','.reset{background:#8e8e93')+'\n```'];
const tFull=await ask('make the reset button gray');
a=asks[asks.length-1];check('with quick edit off, the old way (whole file) still works',!/Do NOT write the whole file/.test(a.last));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');delete s.quickEdit;localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,3500));await pg.evaluate(()=>{window.__omegaNoSelfTest=1;window.__omegaNoMemory=1});
await pg.evaluate(()=>{const c=document.querySelector('.chatitem [data-open]');if(c)c.click()});await new Promise(r=>setTimeout(r,600));
if(await pg.evaluate(()=>document.querySelector('#codeChip').getAttribute('aria-pressed'))!=='true')await pg.evaluate(()=>document.querySelector('#codeChip').click());
next=['Made the reset button red.\n<<<<<<< SEARCH\n.reset{background:#8e8e93;border:0;border-radius:12px;padding:10px 20px}\n=======\n.reset{background:#ff3b30;border:0;border-radius:12px;padding:10px 20px}\n>>>>>>> REPLACE'];
const tQuick=await ask('make the reset button red')
code=await curCode();check('the quick edit builds on the newest version',code.includes('#ff3b30')&&code.includes('#0a84ff'),code.slice(0,300));
console.log(`speed: whole-file rewrite ${tFull} ms, quick edit ${tQuick} ms`);
check('the quick edit is faster than rewriting the whole file',tQuick<tFull,tQuick+' vs '+tFull);
L=await last();check('version counts up (v4: build, blue, gray, red)',/Edited · v4/.test(L.changes),L.changes);
// 4) Undo: back to the version before, and the next change builds on that one
await pg.evaluate(()=>document.querySelector('.bot:last-child .changes [data-a=undo]').click());
L=await last();code=await curCode();
check('Undo puts the previous version back',code.includes('#8e8e93')&&!code.includes('#ff3b30')&&/Undone · back to v3/.test(L.changes),L.changes);
next=['Made the title bigger.\n<<<<<<< SEARCH\n#n{font-size:64px}\n=======\n#n{font-size:96px}\n>>>>>>> REPLACE'];
await ask('make the number bigger');a=asks[asks.length-1];
check('after Undo, the next change starts from the undone version',a.last.includes('#8e8e93')&&!a.last.includes('#ff3b30'));
// 5) a quick edit that doesn't line up falls back to the whole file (nothing lost)
next=['Changed it.\n<<<<<<< SEARCH\nthis line is not in the app\n=======\nx\n>>>>>>> REPLACE','Made the background black.\n\n```html\n'+APP.replace('body{font-family:system-ui;','body{background:#000;font-family:system-ui;')+'\n```'];
const k0=asks.length;await ask('make the background black');
check('a quick edit that does not match falls back to the whole file',asks.length-k0===2&&!/Do NOT write the whole file/.test(asks[asks.length-1].last),asks.length-k0);
code=await curCode();L=await last();check('the fallback answer still has the change and an app card',code.includes('background:#000')&&L.card);
// 6) a new app is not treated as an edit
const k1=asks.length;next=['Here is a stopwatch.\n\n```html\n<!DOCTYPE html><html><head><title>Stopwatch</title></head><body><canvas></canvas><script>1</script></body></html>\n```'];
await ask('build a new stopwatch app');check('"build a new stopwatch app" is a new app, not an edit',!/Do NOT write the whole file/.test(asks[k1].last));
await pg.evaluate(()=>document.querySelector('#codeChip').click()); // Code off
// 7) plug-ins: Free games + PC game deals
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const rows=await pg.evaluate(()=>[...document.querySelectorAll('#plugMine .plugrow')].filter(r=>r.querySelector('input[data-plug]')).map(r=>r.querySelector('b').textContent+'='+(r.querySelector('input[data-plug]').checked?'Added ✓':'off')));
check('Free games shows in Plug-ins and is on',rows.includes('Free games=Added ✓'),rows.filter(x=>/Free/.test(x)));
check('PC game deals shows in Plug-ins and is on',rows.includes('PC game deals=Added ✓'),rows.filter(x=>/deal/i.test(x)));
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
await ask('any free games on epic right now');
check('free games on Epic asks GamerPower for Epic',gp.length===1&&/platform=epic-games-store/.test(gp[0]),gp.join(' '));
L=await last();check('free games card lists the game, price and claim link',/Bread and Fred/.test(L.live)&&/\$14\.99/.test(L.live)&&/gamerpower\.com\/open/.test(L.live)&&!/Giveaway/.test(L.live),L.live);
await ask('free ps5 games');L=await last();check('no PS5 giveaways says so plainly',/No free games on PS5/.test(L.live),L.live);
await ask('cheapest price for elden ring on steam');
check('game price goes to CheapShark with the game name',cs.some(x=>/title=elden%20ring/i.test(x)),cs.join(' '));
L=await last();check('PC game card shows the best price, store and lowest ever',/ELDEN RING: \$52\.69 at GameBillet/.test(L.live)&&/lowest ever \$29\.95/.test(L.live),L.live);
const c0=cs.length,g0=gp.length;await ask('cheapest airpods pro');await ask('whats the weather');
check('normal shopping and weather do not use the game plug-ins',cs.length===c0&&gp.length===g0);
check('no page errors',!errs.length,errs.join(' | '));
console.log(`\n${fails?'FAILS: '+fails:'all ok'}  errors ${errs.length?errs.join(' | '):'none'}`);
await b.close();process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
