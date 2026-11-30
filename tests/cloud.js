const p=require('puppeteer-core');
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x?' — '+String(x).replace(/\s+/g,' ').slice(0,200):''));
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-cloud'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));let lastBody=null,mode='ok';
await pg.setRequestInterception(true);
pg.on('request',r=>{if(r.url().startsWith('https://openrouter.ai/')){if(r.method()==='OPTIONS'){r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST'}});return}
 lastBody=JSON.parse(r.postData());const H={'access-control-allow-origin':'*','content-type':'text/event-stream'};
 if(mode==='bad'){r.respond({status:401,headers:{...H,'content-type':'application/json'},body:JSON.stringify({error:{message:'No auth credentials found'}})});return}
 const words=(mode==='img'?'I see a red sports car.':'Hello Kevin! The Mona Lisa was painted by Leonardo da Vinci.').split(' ');
 r.respond({status:200,headers:H,body:words.map((w,i)=>'data: '+JSON.stringify({model:'meta/llama-4:free',choices:[{delta:{content:(i?' ':'')+w}}]})+'\n\n').join('')+'data: [DONE]\n\n'});return}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,1500));
const E=(f,...a)=>pg.evaluate(f,...a),W=ms=>new Promise(r=>setTimeout(r,ms));
await E(()=>document.querySelector('#openSet').click());await W(800);
await E(()=>{const k=document.querySelector('#cloudKey');k.value='sk-or-v1-testkey1234567890';document.querySelector('#keyAdd').click();const c=document.querySelector('#cloudOn');c.checked=true;c.dispatchEvent(new Event('change'))});
ok('cloud settings saved',await E(()=>{const s=JSON.parse(localStorage.getItem('omega.settings'));return s.cloud&&(s.cloudKeys||[]).includes('sk-or-v1-testkey1234567890')}),await E(()=>document.querySelector('#cloudState').textContent));
await E(()=>document.querySelector('#setSheet [data-close]').click());
const say=async q=>{await E(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);const s=Date.now();await W(500);while(Date.now()-s<60000){if(await E(()=>document.querySelector('#send').getAttribute('aria-label')==='Send'))break;await W(300)}return E(()=>{const L=[...document.querySelectorAll('.bot')].pop();return {a:L.querySelector('.ans').innerText.trim(),w:L.querySelector('.wt').textContent}})};
let r=await say('who painted the mona lisa');ok('cloud answers (no brain download needed)',/Leonardo/.test(r.a)&&/Answered by/.test(r.w),r.a+' | '+r.w);
ok('sends system prompt + model openrouter/free',lastBody&&/:free$|openrouter/.test(lastBody.model)&&lastBody.messages[0].role==='system'&&lastBody.stream===true);
// OpenRouter's free models are text only: a photo must NOT be sent to them (OMEGA's own eyes look at it instead)
mode='img';const img=require('path').join(require('os').tmpdir(),'omega-car.jpg');require('fs').writeFileSync(img,Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64'));
lastBody=null;const el=await pg.$('#fileIn');await el.uploadFile(img);await W(1500);r=await say('what is this?');
ok('photos are not sent to a text-only cloud brain',!(lastBody&&JSON.stringify(lastBody.messages).includes('data:image')),r.w+' | '+r.a);
await E(()=>{const x=document.querySelector('.att .x, [data-unatt], #attClear');if(x)x.click()});
mode='bad';r=await say('hello there');ok('bad key falls back to the phone brain',/Cloud brain unavailable|needs its brain|Download/.test(r.w+' '+r.a),r.w+' | '+r.a);
console.log('errors:',errs.join(' | ')||'none');await b.close()})();
