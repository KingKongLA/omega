const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-team',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=(t,m)=>'data: '+JSON.stringify({model:m,choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const log=[];let mistralDown=false;
await pg.setRequestInterception(true);
pg.on('request',async r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(r.method()==='OPTIONS'&&!/localhost/.test(u))return r.respond({status:204,headers:H});
 if(/vercel\.app|duckduckgo|jina|bing|wikipedia|nytimes|news\.google/.test(u))return r.respond({status:404,headers:H,body:''});
 const host=new URL(u).host;
 if(/generativelanguage|groq|mistral|pollinations/.test(host)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const last=body.messages[body.messages.length-1].content;const isComb=/other AI models already answered/.test(last);const isMem=/manage long-term memory/.test(body.messages[0].content);
   const who=/generative/.test(host)?'gemini':/groq/.test(host)?'groq':/mistral/.test(host)?'mistral':'free';
   log.push(who+(isComb?':COMBINE':isMem?':mem':':draft'));
   if(isMem)return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[],"update":[],"forget":[]}',who)});
   if(who==='mistral'){await new Promise(x=>setTimeout(x,mistralDown?100:1500));if(mistralDown)return r.respond({status:401,contentType:'application/json',headers:H,body:'{"message":"Unauthorized"}'});}
   if(isComb){const n=(last.match(/\[Answer \d\]/g)||[]).length;return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('COMBINED answer from '+n+' drafts.',who+'-model')})}
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(who+' draft answer about it.',who+'-model')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4000));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.cloudKeys=['AIzaTESTxxxxxxxxxxxxxxxxxxxxxxx1111','gsk_TESTxxxxxxxxxxxxxxxxxxxxxx2222','Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv'];s.keyMeta={'Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv':{name:'My Mistral',prov:'mistral'}};localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,3500));
const ask=async q=>{const k=log.length;await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);const t0=Date.now();
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 await new Promise(r=>setTimeout(r,800));
 const res=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{wt:L.querySelector('.wt').textContent,steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent),a:L.querySelector('.ans').innerText.slice(0,70)}});
 return {...res,calls:log.slice(k).join(' '),secs:Math.round((Date.now()-t0)/1000)}};
console.log('HARD',JSON.stringify(await ask('explain why the sky is blue step by step')));
console.log('EASY',JSON.stringify(await ask('hi bro')));
mistralDown=true;
console.log('ONE DOWN',JSON.stringify(await ask('compare iphone vs android for a beginner')));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings'));s.team='always';localStorage.setItem('omega.settings',JSON.stringify(s))});await pg.reload();await new Promise(r=>setTimeout(r,3000));
console.log('ALWAYS easy',JSON.stringify(await ask('hi bro')));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings'));s.team='off';localStorage.setItem('omega.settings',JSON.stringify(s))});await pg.reload();await new Promise(r=>setTimeout(r,3000));
console.log('OFF hard',JSON.stringify(await ask('explain why the sky is blue step by step')));
console.log('settings select',await pg.evaluate(()=>document.querySelector('#teamMode').value));
console.log('errors',errs.join('|')||'none');await b.close()})();
