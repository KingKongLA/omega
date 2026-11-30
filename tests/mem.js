const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-mem',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'mock',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const bodies=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(r.method()==='OPTIONS'&&!/localhost/.test(u))return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/duckduckgo|jina|bing|wikipedia|nytimes|espn|news/.test(u))return r.respond({status:200,headers:H,contentType:'text/plain',body:''});
 if(/pollinations/.test(u)){const body=JSON.parse(r.postData()||'{}');const sys=(body.messages[0]||{}).content||'';const last=body.messages[body.messages.length-1].content;
   if(/manage long-term memory/.test(sys)){bodies.push('MEM:'+last.split('latest message:\n')[1].split('\n')[0]);
     let j={add:[],update:[],forget:[]};
     if(/sister Ana/.test(last))j.add=['My sister Ana is turning 16 next week'];
     if(/construction business/.test(last))j.add=['I run a construction business in LA called Your Construction LA'];
     if(/forget about my sister/.test(last))j.forget=['My sister Ana is turning 16 next week'];
     return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(JSON.stringify(j))})}
   bodies.push('ASK:'+(typeof last==='string'?last:JSON.stringify(last)).slice(0,700));
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('Sure! Here is my answer.')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4000));
await pg.evaluate(()=>{const now=Date.now(),d=864e5;localStorage.setItem('omega.chats',JSON.stringify([
 {id:'c1',title:'Website for my construction company',t:now-3*d,u:now-3*d,turns:[{role:'user',text:'I want a website for my construction business, the domain is yourconstructionla.com and I need more leads'},{role:'assistant',text:'Great plan: put a quote form on the homepage, add Google Business Profile, and a page for each service like kitchen remodels and roofing.'}]},
 {id:'c2',title:'GTA 6 clip ideas',t:now-d-3600e3,u:now-d-3600e3,turns:[{role:'user',text:'give me ideas for GTA 6 streamer clips'},{role:'assistant',text:'Try funny police chases and fails compilations.'}]},
 {id:'c3',title:'Snake game',t:now-5*d,u:now-5*d,turns:[{role:'user',text:'make a snake game'},{role:'assistant',text:'Here is your snake game'}]}]))});
await pg.reload();await new Promise(r=>setTimeout(r,4000));
const ask=async q=>{await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);const t0=Date.now();
 while(Date.now()-t0<60000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 await new Promise(r=>setTimeout(r,1500));
 return pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent),memo:(L.parentNode.querySelector('.memo')||L.querySelector('.memo')||{}).textContent||[...document.querySelectorAll('.memo')].pop()?.textContent||''}})};
const n=()=>bodies.length;
let k=n();console.log('Q1',JSON.stringify(await ask('remember the website plan we talked about? what was my domain again')));console.log('  sent:',bodies.slice(k).filter(x=>x.startsWith('ASK')).map(x=>x.slice(0,420)).join(' || '));
k=n();console.log('Q2',JSON.stringify(await ask('what clip ideas did you give me yesterday')));console.log('  sent:',bodies.slice(k).filter(x=>x.startsWith('ASK')).map(x=>x.slice(0,300)).join(' || '));
k=n();console.log('Q3 normal',JSON.stringify(await ask('how tall is the eiffel tower')));console.log('  past in prompt?',bodies.slice(k).some(x=>/past chats/.test(x)), 'mem calls',bodies.slice(k).filter(x=>x.startsWith('MEM')).length);
console.log('Q4',JSON.stringify(await ask('My sister Ana is turning 16 next week and I want to plan her party')));
console.log('Q5',JSON.stringify(await ask('make me a fun quiz about space')));
console.log('facts now',JSON.stringify(await pg.evaluate(()=>JSON.parse(localStorage.getItem('omega.facts')||'[]'))));
console.log('Q6',JSON.stringify(await ask('actually forget about my sister stuff please')));
console.log('facts end',JSON.stringify(await pg.evaluate(()=>JSON.parse(localStorage.getItem('omega.facts')||'[]'))));
console.log('mem calls total',bodies.filter(x=>x.startsWith('MEM')).map(x=>x.slice(0,60)).join(' | '));
await pg.screenshot({path:'/tmp/mem.png'});console.log('errors',errs.join('|')||'none');await b.close()})();
