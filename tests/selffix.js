// 3.25.0: Code mode fixes its own bugs like Claude Code: when the self-test finds an error, OMEGA asks for a SMALL fix
// (only the broken lines, SEARCH/REPLACE), tests again, and fixes a second bug if one is left. Falls back to rewriting the
// whole file when a small fix doesn't line up. Everything is mocked (the free cloud streams ~1 ms per character).
// Run: node selffix.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-selffix'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>{if(!/about:srcdoc/.test(e.stack||e.message))errs.push(e.message)});
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sseSlow=t=>{const parts=t.match(/[\s\S]{1,40}/g)||[''];return parts.map(x=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:x}}]})+'\n\n').join('')+'data: [DONE]\n\n'};
const pad='\n'+Array.from({length:40},(_,i)=>`.c${i}{margin:${i}px;padding:${i}px;color:#${String(100+i).padStart(3,'0')}}`).join('\n'); // a real-size app (~2 KB of style)
const APP=`<!DOCTYPE html><html><head><title>Tap Counter</title><style>
body{font-family:system-ui;margin:0;display:grid;place-items:center;height:100vh}${pad}
#n{font-size:64px}
</style></head><body><div><div id="n">0</div>
<button class="tap" id="t">Tap</button>
<button class="reset" id="r">Reset</button></div>
<script>let n=0;const el=document.getElementById('n');
function update(){el.textContent=n}
document.getElementById('t').onclick=()=>{n++;updte()};
document.getElementById('r').onclick=()=>{n=0;resetAll()};
</script></body></html>`;
const FIX1='Fixed the typo in the tap button.\n<<<<<<< SEARCH\ndocument.getElementById(\'t\').onclick=()=>{n++;updte()};\n=======\ndocument.getElementById(\'t\').onclick=()=>{n++;update()};\n>>>>>>> REPLACE';
const FIX2='The reset button called a function that does not exist.\n<<<<<<< SEARCH\ndocument.getElementById(\'r\').onclick=()=>{n=0;resetAll()};\n=======\ndocument.getElementById(\'r\').onclick=()=>{n=0;update()};\n>>>>>>> REPLACE';
let next=[];const asks=[];
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseSlow('{"calls":[]}')});
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseSlow('{"add":[]}')});
   const L=typeof last==='string'?last:JSON.stringify(last);const ans=next.length?next.shift():'ok answer';asks.push({last:L,ans,max:body.max_tokens});
   return setTimeout(()=>r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseSlow(ans)}),ans.length)} // ~1 ms per character, like a real stream
 if(/^https:\/\//.test(u)&&!/localhost/.test(u))return r.respond({status:404,headers:H,body:''});
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
await pg.evaluate(()=>{window.__omegaNoMemory=1});
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x!==undefined&&!ok?' '+String(x).slice(0,300):''));if(!ok)fails++};
const busy=()=>pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send');
const ask=async q=>{const t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,300));while(Date.now()-t0<90000){if(!(await busy()))break;await new Promise(r=>setTimeout(r,50))}return Date.now()-t0};
const last=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.code[hidden] code');return {code:c?c.textContent:'',badge:[...L.querySelectorAll('.selftest')].map(x=>x.textContent).join(' | '),steps:(L.querySelector('.think')||{}).textContent||'',text:L.querySelector('.ans').innerText}});
const newChat=async()=>{await pg.evaluate(()=>{const n=document.querySelector('#newChat');if(n)n.click()});await new Promise(r=>setTimeout(r,400));if(await pg.evaluate(()=>document.querySelector('#codeChip').getAttribute('aria-pressed'))!=='true')await pg.evaluate(()=>document.querySelector('#codeChip').click())};
await pg.evaluate(()=>document.querySelector('#codeChip').click());
// 1) two bugs: the self-test finds one, OMEGA sends a SMALL fix, tests again, finds the second one and fixes that too
next=['Here is your tap counter.\n\n```html\n'+APP+'\n```',FIX1,FIX2];
let k=asks.length;await ask('make a tap counter app with a reset button');
let L=await last();const fx=asks.slice(k+1);
check('the self-test found the bug and asked for a fix',fx.length>=1&&/updte is not defined/.test(fx[0].last),fx.map(x=>x.last.slice(0,80)));
check('the fix is a SMALL one (only the broken lines, not the whole file)',fx.length&&/Do NOT write the whole file again/.test(fx[0].last)&&/SEARCH/.test(fx[0].last));
check('the small fix may use the free backup brains (max 2000 tokens, not 6000)',fx.length&&fx[0].max<=2000,fx[0]&&fx[0].max);
check('after the first fix it tested again, found the 2nd bug and fixed it too (2 rounds)',fx.length===2&&/resetAll is not defined/.test(fx[1].last),fx.map(x=>x.last.slice(0,60)));
check('the 2nd fix starts from the already fixed code',fx[1]&&fx[1].last.includes('n++;update()')&&!fx[1].last.includes('updte()'));
check('the app on screen is the fixed one',L.code.includes('n++;update()')&&L.code.includes('n=0;update()')&&!/updte|resetAll/.test(L.code),L.code.slice(-300));
check('the badge says it fixed the bugs and how small the fix was',/found bugs while testing and fixed them \(changed 4 lines\)\. It now runs with no errors/.test(L.badge),L.badge);
check('the steps show each small fix like Claude Code',/Small fix: changed 2 lines, testing found one more/.test(L.steps)&&/Small fix: changed 2 lines, tested again: no errors/.test(L.steps),L.steps);
const quickChars=fx.reduce((a,x)=>a+x.ans.length,0);
// 2) a small fix that doesn't line up: falls back to the whole fixed file (nothing lost)
await newChat();
const FULL='Fixed both buttons.\n\n```html\n'+APP.replace('updte()','update()').replace('resetAll()','update()')+'\n```';
next=['Here is your tap counter.\n\n```html\n'+APP+'\n```','Fixed it.\n<<<<<<< SEARCH\nthis line is not in the app\n=======\nx\n>>>>>>> REPLACE',FULL];
k=asks.length;const tFull0=Date.now();await ask('make a tap counter app');
L=await last();const fb=asks.slice(k+1);
check('a small fix that does not match falls back to the whole file',fb.length===2&&/Do NOT write the whole file/.test(fb[0].last)&&/WHOLE fixed file/.test(fb[1].last),fb.map(x=>x.last.slice(0,60)));
check('…and the app is fixed',!/updte|resetAll/.test(L.code)&&/fixed it\. It now runs with no errors/.test(L.badge),L.badge);
// 3) a fix that makes nothing better is not kept (the warning + Fix it button stays)
await newChat();
next=['Here is your tap counter.\n\n```html\n'+APP+'\n```','Changed it.\n<<<<<<< SEARCH\n#n{font-size:64px}\n=======\n#n{font-size:65px}\n>>>>>>> REPLACE'];
await ask('make a tap counter');L=await last();
check('a fix that does not help is not kept, the error is shown with Fix it',/#n\{font-size:64px\}/.test(L.code)&&/While testing, OMEGA saw an error/.test(L.badge),L.badge);
// 4) what the fix costs: a small fix writes a few lines, the old way rewrote the whole app every time
const fullChars=FULL.length*2; // the old way: 2 whole-file rewrites for 2 bugs
console.log(`TIMING self-fix of 2 bugs: small fixes wrote ${quickChars} characters, the old way would write ${fullChars} (${(fullChars/quickChars).toFixed(1)}x more)`);
check('small fixes write far less than whole-file rewrites (at least 5x less)',fullChars/quickChars>=5,quickChars+' vs '+fullChars);
check('no page errors',!errs.length,errs.join(' | '));
console.log(fails?`FAILS: ${fails}`:'ALL PASS');console.log('errors',errs.length?errs.join(' | '):'none');await b.close();process.exit(fails?1:0)})();
