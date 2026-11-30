const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-conn2',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';const prompts=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){const id=(sys.match(/\d+\. (c:[^ ]+:hub_repo_search)/)||[])[1];return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(id&&/model/i.test(last)?JSON.stringify({calls:[{id,args:{query:'qwen gguf small',limit:3}}]}):'{"calls":[]}')})}
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   prompts.push(typeof last==='string'?last:'');return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('ok answer')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length,t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 const r=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return [...L.querySelectorAll('.think li')].map(x=>x.textContent)});
 const pr=prompts.slice(k)[0]||'';return {steps:r,s:Math.round((Date.now()-t0)/1000),exa:/EXA WEB SEARCH/.test(pr),hf:(pr.match(/HUGGING FACE CONNECTOR[\s\S]{0,160}/)||[''])[0]}};
console.log('WEB',JSON.stringify(await ask('what is the latest news about the lakers')));console.log('WEB2',JSON.stringify(await ask('who won the 2026 world cup')));
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const names=await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .ptx b')].map(x=>x.textContent+(x.closest('.plugrow').querySelector('button').textContent)));console.log('catalog',names.join(' | '));
const hfRow=await pg.evaluate(()=>{const r=[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>/Hugging Face/.test(r.textContent));if(r){r.querySelector('button').click();return 'added'}return /Hugging Face/.test(document.querySelector('#plugMine').textContent)?'already on':'missing'});console.log('HF row',hfRow);if(hfRow==='missing')throw new Error('Hugging Face is not in the Plug-ins screen');
if(hfRow==='added')
for(let i=0;i<40;i++){const m=await pg.evaluate(()=>document.querySelector('#connMsg').textContent);if(/✅|Couldn/.test(m)){console.log('HF',m);break}await new Promise(r=>setTimeout(r,500))}
await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>/Tavily/.test(r.textContent)).querySelector('button').click());
console.log('TAVILY',await pg.evaluate(()=>document.querySelector('#connMsg').textContent+' | url='+document.querySelector('#connUrl').value));
await pg.evaluate(()=>document.querySelector('#addConn').click());await new Promise(r=>setTimeout(r,400));
console.log('TAVILY no key',await pg.evaluate(()=>document.querySelector('#connMsg').textContent));
await pg.evaluate(()=>{document.querySelector('#connUrl').value='';document.querySelector('#connName').value='';document.querySelector('#plugSheet [data-close]').click()});
console.log('HF ask',JSON.stringify(await ask('find me a small AI model on hugging face that runs on a phone')));
console.log('normal',JSON.stringify(await ask('tell me a joke')));
console.log('errors',errs.join('|')||'none');await b.close()})();
