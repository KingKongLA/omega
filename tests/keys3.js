const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-keys3',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=c=>c.map(x=>'data: '+JSON.stringify(x)+'\n\n').join('')+'data: [DONE]\n\n';const seen=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(r.method()==='OPTIONS'&&!/localhost/.test(u))return r.respond({status:204,headers:H});
 const auth=(r.headers()['authorization']||'').slice(-4);const host=new URL(u).host;
if(/api\.mistral\.ai\/v1\/models/.test(u)){seen.push('mistral-models');return r.respond({status:200,contentType:'application/json',headers:H,body:'{"data":[{"id":"mistral-embed"},{"id":"open-mistral-nemo"}]}'})}
 if(/deepseek|mistral|groq|x\.ai|together|huggingface/.test(host)){const body=JSON.parse(r.postData()||'{}');seen.push(host.split('.').slice(-2,-1)[0]+':'+body.model+':'+auth);
   if(/mistral/.test(host)&&body.model!=='open-mistral-nemo')return r.respond({status:404,contentType:'application/json',headers:H,body:'{"message":"model not found"}'});
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse([{model:body.model,choices:[{delta:{content:'Hi from '+host},finish_reason:'stop'}]}])})}

 if(/pollinations|vercel/.test(u)){seen.push('free');return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse([{model:'free',choices:[{delta:{content:'Free answer.'},finish_reason:'stop'}]}])})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,5000));
const ui=(fn,arg)=>pg.evaluate(fn,arg);
const rows=()=>ui(()=>[...document.querySelectorAll('.keyview > span:first-child')].map(x=>x.textContent));
await ui(()=>{const i=document.querySelector('#cloudKey');i.value='nvapi-AAAAAAAAAAAAAAAAAAAAAAAAAAA1111 sk-0123456789abcdef0123456789ab2222 Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St3333';document.querySelector('#keyAdd').click()});
console.log('guessed',JSON.stringify(await rows()));
// edit key 3: name "My Mistral", keep auto; edit key 1: name "Work NVIDIA"
const edit=(i,name,prov)=>ui(([i,name,prov])=>{document.querySelector(`[data-editkey="${i}"]`).click();const row=document.querySelector(`.keyrow[data-k="${i}"]`);row.querySelector('.kname').value=name;if(prov)row.querySelector('.kprov').value=prov;row.querySelector(`[data-savekey="${i}"]`).click();return document.querySelector('#keyMsg').textContent},[i,name,prov]);
console.log(await edit(2,'My Mistral',''));
console.log(await edit(0,'Work NVIDIA',''));
await pg.reload();await new Promise(r=>setTimeout(r,3500));
console.log('after reload',JSON.stringify(await rows()));
const ask=async q=>{await ui(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);const t0=Date.now();
 while(Date.now()-t0<60000){if(!(await ui(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 return ui(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{wt:L.querySelector('.wt').textContent,steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent).filter(s=>/↪/.test(s)),a:L.querySelector('.ans').innerText.slice(0,50)}})};
console.log('ask1',JSON.stringify(await ask('write a short poem about rain')));
// change key 2 (deepseek guess) to Groq type with name
console.log(await edit(1,'Groq main','groq'));
await ui(()=>{document.querySelector('[data-delkey="0"]').click()});
console.log('rows',JSON.stringify(await rows()));
console.log('ask2',JSON.stringify(await ask('tell me a fun fact about cats')));
await ui(()=>document.querySelector('[data-delkey="0"]').click());console.log(await edit(0,'My Mistral','mistral'));console.log('ask3',JSON.stringify(await ask('give me a tip for sleep')));console.log('ask4',JSON.stringify(await ask('one more tip')));console.log('requests',seen.join(' | '));
await ui(()=>{document.querySelector('#setSheet').hidden=false;document.querySelector('[data-editkey="0"]').click();document.querySelector('#keyList').scrollIntoView({block:'center'})});await new Promise(r=>setTimeout(r,500));
await pg.screenshot({path:'/tmp/keys3.png'});console.log('errors',errs.join('|')||'none');await b.close()})();
