const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-follow',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const webq=[],asks=[];let rewriteOn=true;
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=decodeURIComponent(r.url());const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(r.method()==='OPTIONS'&&!/localhost/.test(u))return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';
   if(/standalone web search query/.test(sys))return rewriteOn?r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('Andreskates7 Instagram profile latest')}):r.respond({status:500,headers:H,body:'x'});
   if(/long-term memory/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   const last=body.messages[body.messages.length-1].content;asks.push(typeof last==='string'?last:'');return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('ok answer')})}
 if(/^https?:\/\/(r\.jina|s\.jina|html\.duckduckgo|duckduckgo|www\.bing|api\.bing|en\.wikipedia|news\.google|.*search)/.test(u)||/jina\.ai|duckduckgo|bing\.com|wikipedia/.test(u)){webq.push(u.slice(0,140));return r.respond({status:200,headers:H,contentType:'text/html',body:'<html><body><a class="result__a" href="https://instagram.com/andreskates7">Andre (@andreskates7) • Instagram</a><a class="result__snippet">1,200 followers skate clips</a></body></html>'})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4000));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.live=true;localStorage.setItem('omega.settings',JSON.stringify(s))});await pg.reload();await new Promise(r=>setTimeout(r,3500));
const ask=async q=>{const k=webq.length,ka=asks.length;await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);const t0=Date.now();
 while(Date.now()-t0<60000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 await new Promise(r=>setTimeout(r,500));
 const st=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return [...L.querySelectorAll('.think li')].map(x=>x.textContent)});
 return {steps:st,web:webq.slice(k).slice(0,2),prompt:(asks.slice(ka)[0]||'').slice(0,260)}};
console.log('Q1',JSON.stringify(await ask('Who is Andreskates7 on Instagram?')));
const r2=await ask('Show me the up-to-date information not the dates before show me current');console.log('Q2',JSON.stringify(r2));
console.log('  has social warning:',/IMPORTANT: Instagram/.test(JSON.stringify(asks)));
rewriteOn=false;
console.log('Q3 backup',JSON.stringify(await ask('what about his newest posts now')));
console.log('Q4 not follow-up',JSON.stringify((await ask('what is the weather in Compton today')).steps));
console.log('errors',errs.join('|')||'none');await b.close()})();
