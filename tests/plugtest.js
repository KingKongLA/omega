const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-plug',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const prompts=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){const id=(sys.match(/\d+\. (c:[^ ]+:ask_\w*question)/)||[])[1];return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(/repo|github|react/i.test(last)&&id?JSON.stringify({calls:[{id,args:{repoName:'facebook/react',question:'What is useState used for?'}}]}):'{"calls":[]}')})}
   if(/long-term memory/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   prompts.push(typeof last==='string'?last:'');return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('ok answer')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length;const t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 const r=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent),a:L.querySelector('.ans').innerText.slice(0,80)}});
 return {...r,ms:Date.now()-t0,live:(prompts.slice(k)[0]||'').match(/(DICTIONARY|RECIPE|MUSIC|EARTHQUAKES|DEEPWIKI CONNECTOR|WORDS THAT RHYME|AIR QUALITY|BOOKS)[^\n]*\n?[^\n]{0,120}/)?.[0]||''}};
console.log('MATH',JSON.stringify(await ask('how many feet in a mile')));
console.log('TIP',JSON.stringify(await ask('20% tip on 45')));
// open sheet, add plugins through the UI
await pg.evaluate(()=>{document.querySelector('#openPlug').click()});await new Promise(r=>setTimeout(r,300));
for(const id of ['dictionary','recipes','music','quakes','words','air','books']) await pg.evaluate(id=>document.querySelector(`[data-plug="${id}"]`).click(),id);
await pg.evaluate(()=>document.querySelector('#connCatalog [data-addconn]').click()); // the first connector you don't have yet
for(let i=0;i<40;i++){const m=await pg.evaluate(()=>document.querySelector('#connMsg').textContent);if(/✅|Couldn/.test(m)){console.log('CONNECT',m);break}await new Promise(r=>setTimeout(r,500))}
await pg.evaluate(()=>{const s=document.querySelector('#plugSheet');s.scrollTop=0});await pg.screenshot({path:'/tmp/plug1.png'});
await pg.evaluate(()=>{document.querySelector('#plugSheet').scrollTop=99999});await pg.screenshot({path:'/tmp/plug2.png'});
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
for(const q of ['define serendipity','give me a recipe for chicken curry','latest songs by drake','any earthquakes today?','what rhymes with money','what is the air quality in compton','books by stephen king','on github how does facebook/react use useState? check the repo','tell me a fun fact'])console.log(q,'=>',JSON.stringify(await ask(q)));
console.log('reload keeps plugins:',await pg.evaluate(()=>JSON.parse(localStorage.getItem('omega.settings')).plugins.on.length));
console.log('errors',errs.join('|')||'none');await b.close()})();
