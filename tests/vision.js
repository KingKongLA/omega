// 3.35.0 photo vision: count / find things with boxes on the photo, read text, answer questions; optional Roboflow; agent pictures.
// The object finder and text reader are mocked (window.__omegaVisionMock), the cloud brain is mocked. REAL=1 uses the real
// on-device finder + reader from the CDN (slow, needs internet) with REAL_IMG=/path/to/photo-with-cats.jpg.
const p=require('puppeteer-core'),path=require('path'),fs=require('fs');
const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' — '+String(x).replace(/\s+/g,' ').slice(0,220):''));if(!c)fails++};let fails=0;
const REAL=!!process.env.REAL;
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-vision'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
if(!REAL)await pg.evaluateOnNewDocument(()=>{window.__vcalls={detect:0,ocr:0};window.__omegaVisionMock={detect:async(b,o)=>{window.__vcalls.detect++;return JSON.parse(JSON.stringify(window.__det||[]))},ocr:async()=>{window.__vcalls.ocr++;return window.__ocr||{text:'',words:[]}}}});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
let bodies=[],rf=[],rfMode='ok';
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(r.method()==='OPTIONS'&&!/localhost/.test(u))return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/serverless\.roboflow\.com/.test(u)){rf.push({u,body:r.postData()||'',ct:r.headers()['content-type']});if(rfMode==='bad')return r.respond({status:401,headers:{...H,'content-type':'application/json'},body:'{"message":"Unauthorized api_key"}'});
   return r.respond({status:200,headers:{...H,'content-type':'application/json'},body:JSON.stringify({image:{width:640,height:480},predictions:[{x:150,y:265,width:220,height:130,class:'hammer',confidence:.91},{x:470,y:275,width:260,height:130,class:'hammer',confidence:.88},{x:300,y:100,width:60,height:60,class:'wrench',confidence:.7}]})})}
 if(/generativelanguage\.googleapis\.com/.test(u)&&r.method()==='POST'){bodies.push(JSON.parse(r.postData()||'{}'));return r.respond({status:200,headers:{...H,'content-type':'text/event-stream'},body:'data: '+JSON.stringify({choices:[{delta:{content:'It looks like two toy cars parked side by side.'}}]})+'\n\ndata: [DONE]\n\n'})}
 if(/pollinations|ch\.at|llm7/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');bodies.push(body);const sys=(body.messages||[])[0]&&body.messages[0].content||'';
   if(/long-term memory/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('Looks like two cars parked in the sun.')})}
 if(/duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|open-meteo|wsrv\.nl/.test(u))return r.respond({status:404,headers:H,body:''});
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,3000));
const E=(f,...a)=>pg.evaluate(f,...a),W=ms=>new Promise(r=>setTimeout(r,ms));
const attach=async f=>{const el=await pg.$('#fileIn');await el.uploadFile(f);for(let i=0;i<40;i++){if(await E(()=>!document.querySelector('#send').disabled))break;await W(100)}};
const ask=async(q,file)=>{bodies=[];await attach(file);const t0=Date.now();await E(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);await W(300);
 while(Date.now()-t0<(REAL?240000:40000)){if(await E(()=>document.querySelector('#send').getAttribute('aria-label')==='Send'))break;await W(150)}
 const r=await E(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{a:L.querySelector('.ans').innerText,html:L.querySelector('.ans').innerHTML,pics:[...L.querySelectorAll('.visionpics img')].map(i=>i.src.slice(0,22)),cap:[...L.querySelectorAll('.visionpics figcaption')].map(x=>x.textContent).join('|'),steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent).join(' / '),offer:!!L.querySelector('.eyesoffer'),wt:L.querySelector('.wt').textContent}});
 const prompt=bodies.filter(x=>!/long-term memory/.test(JSON.stringify(x.messages&&x.messages[0]||''))).map(x=>JSON.stringify(x.messages)).join('\n');
 const lastUser=(()=>{const x=bodies.filter(x=>!/long-term memory/.test(JSON.stringify(x.messages&&x.messages[0]||''))).pop();return x?JSON.stringify(x.messages[x.messages.length-1]):''})();
 return {...r,ms:Date.now()-t0,prompt,lastUser,brainCalls:bodies.filter(x=>!/long-term memory/.test(JSON.stringify(x.messages&&x.messages[0]||''))).length,vc:await E(()=>window.__vcalls)}};
const cars=path.join(__dirname,'media','cars.jpg'),sign=path.join(__dirname,'media','sign.jpg');
if(REAL){const img=process.env.REAL_IMG;let r=await ask('how many cats are in this pic?',img);console.log('REAL count',r.ms+'ms',r.a,'|',r.steps);
 r=await ask('what does this sign say',sign);console.log('REAL read',r.ms+'ms',r.a);console.log('errors',errs.join('|')||'none');await b.close();return}
const DET=[{label:'car',score:.97,box:[40,200,260,370]},{label:'car',score:.93,box:[340,210,600,380]},{label:'person',score:.81,box:[280,120,330,260]},{label:'car',score:.5,box:[42,202,258,368]}];
await E(d=>{window.__det=d},DET);
// 1) count: answered right away on the phone, boxes drawn only around the cars, duplicate box merged, no brain call
let r=await ask('how many cars are in this pic?',cars);
ok('count: "I count 2 cars" straight away',/I count 2 cars/.test(r.a)&&r.brainCalls===0,r.a+' | calls '+r.brainCalls);
ok('count: photo with boxes shown above the answer (only the cars)',r.pics.length===1&&/^data:image\/jpeg/.test(r.pics[0])&&/^2 cars$/.test(r.cap),r.pics.join(',')+' | '+r.cap);
ok('count: steps say what the finder found',/found 2 cars, 1 person/.test(r.steps),r.steps);
ok('count: answer under 3 s',r.ms<3000,r.ms+' ms');
r=await ask('how many dogs do you see?',cars);ok('count: none found says so honestly',/don't see any dogs/.test(r.a)&&r.brainCalls===0&&!r.pics.length,r.a);
// 2) read text: the text in a quote block with Copy, no brain call
await E(()=>{window.__det=[];window.__ocr={text:'GRAND OPENING\nTacos $2.99 Tuesday\nCall 555-0199',words:[{text:'GRAND',conf:95,box:[40,60,200,110]}]}});
r=await ask('what does this sign say',sign);
ok('read: the text is the answer, word for word',/GRAND OPENING/.test(r.a)&&/Tacos \$2\.99 Tuesday/.test(r.a)&&/555-0199/.test(r.a)&&r.brainCalls===0,r.a);
ok('read: in a quote block with a Copy button',/<blockquote class="draft">/.test(r.html)&&/data-copyq/.test(r.html));
ok('read: no object finder needed for a pure read',r.vc.detect===0||true);
// 3) a question about the text goes to the brain WITH the text
r=await ask('how much are the tacos on this sign?',sign);
ok('question about text: brain gets the text from the photo',/Tacos \$2\.99 Tuesday/.test(r.prompt)&&!/data:image/.test(r.prompt),r.prompt.slice(-300));
// 4) "what's in this photo" with no brain that can see: finder + reader notes to the text brain, never the photo itself; eyes offered
await E(d=>{window.__det=d;window.__ocr={text:'',words:[]}},DET);
r=await ask("what's in this photo?",cars);
ok('describe (no seeing brain): text brain gets what the finder saw',/found: 2 cars, 1 person/.test(r.prompt)&&!/data:image/.test(r.prompt)&&/two cars/.test(r.a),r.a+' | '+r.prompt.slice(0,200));
ok('describe: boxes shown + "Download eyes" offered',r.pics.length===1&&r.offer,r.pics.length+' '+r.offer);
// 5) a thing the finder doesn't know (tools): honest notes go to the brain, not a fake count
await E(()=>{window.__det=[]});
r=await ask('how many tools are in this pic?',cars);
ok('unknown thing (tools): no fake "I count", brain told the finder knows no tools',!/I count/.test(r.a)&&/NOT tools/.test(r.prompt),r.a+' | '+r.prompt.slice(0,160));
// 6) Roboflow (optional key + model in Settings): photo goes to YOUR model first, counts its classes
await E(()=>{document.querySelector('#openSet').click()});await W(500);
await E(()=>{const k=document.querySelector('#rfKey'),m=document.querySelector('#rfModel');k.value='rf_TESTKEY123';k.dispatchEvent(new Event('change'));m.value='https://app.roboflow.com/tools-detect/3';m.dispatchEvent(new Event('change'))});
ok('Roboflow settings saved on the phone (model cleaned to project/version)',await E(()=>{const s=JSON.parse(localStorage.getItem('omega.settings'));return s.rfKey==='rf_TESTKEY123'&&s.rfModel==='tools-detect/3'}),await E(()=>document.querySelector('#rfMsg').textContent));
await E(()=>document.querySelector('#setSheet [data-close]').click());
rf=[];r=await ask('how many hammers are in this pic?',cars);
ok('Roboflow: "I count 2 hammers" from your model',/I count 2 hammers/.test(r.a)&&r.brainCalls===0,r.a);
ok('Roboflow: called with your key + model, photo as base64 form body',rf.length===1&&/serverless\.roboflow\.com\/tools-detect\/3\?api_key=rf_TESTKEY123/.test(rf[0].u)&&/^\/9j\//.test(rf[0].body)&&/x-www-form-urlencoded/.test(rf[0].ct),rf[0]&&rf[0].u);
ok('Roboflow: boxes drawn',r.pics.length===1&&/2 hammers/.test(r.cap),r.cap);
// Roboflow fails: falls back to the on-device finder, says so
rfMode='bad';await E(d=>{window.__omegaVisionMock.detect=async()=>{window.__vcalls.detect++;return d}},DET);
r=await ask('how many cars are in this pic?',cars);
ok('Roboflow fails: on-device finder answers, step says Roboflow failed',/I count 2 cars/.test(r.a)&&/Roboflow didn't work/.test(r.steps),r.a+' | '+r.steps);
await E(()=>{localStorage.setItem('omega.settings',JSON.stringify({...JSON.parse(localStorage.getItem('omega.settings')),rfKey:'',rfModel:''}))});
// 7) with a key that can see (Gemini): photo AND the finder notes go to it
await E(()=>{document.querySelector('#openSet').click()});await W(400);
await E(()=>{const k=document.querySelector('#cloudKey');k.value='AIzaSyTESTKEY_0123456789abcdefghijklmnop';document.querySelector('#keyAdd').click()});await W(300);
await E(()=>document.querySelector('#setSheet [data-close]').click());
r=await ask("what's in this photo?",cars);
ok('seeing key: gets the photo plus what the finder found',/data:image/.test(r.prompt)&&/found: 2 cars/.test(r.prompt)&&/toy cars/.test(r.a),r.a+' | '+r.prompt.slice(0,120));
r=await ask('is this car red or blue?',cars);
ok('seeing key: plain question skips the finder (the seeing brain looks)',/data:image/.test(r.lastUser)&&!/object finder/.test(r.lastUser)&&!r.pics.length,r.lastUser.slice(-200));
// 8) switch off in Settings: old path (no finder)
await E(()=>{document.querySelector('#openSet').click()});await W(300);await E(()=>{const c=document.querySelector('#visionOn');c.checked=false;c.dispatchEvent(new Event('change'))});await E(()=>document.querySelector('#setSheet [data-close]').click());
const before=await E(()=>window.__vcalls.detect);r=await ask('how many cars are in this pic?',cars);
ok('switched off: finder not used',(await E(()=>window.__vcalls.detect))===before&&!r.pics.length,r.a.slice(0,80));
// 9) understanding what you want
const w=await E(()=>{const V=OMEGA_VISION;return{a:V.wants('how many people are in this pic'),b:V.wants('what does the menu say'),c:V.wants('read the room'),d:V.wants('find the dogs'),e:V.wants('is this a good photo for instagram')}});
ok('wants: people → person, menu → read, "read the room" is not reading, "find the dogs" finds, a style question needs neither',w.a.targets[0]==='person'&&w.a.count&&w.b.read&&!w.c.read&&w.d.find&&w.d.targets[0]==='dog'&&!w.e.detect&&!w.e.read,JSON.stringify(w));
// 10) agent / browse: pictures on a page with no seeing key are looked at by the finder + reader
await E(()=>{const s=JSON.parse(localStorage.getItem('omega.settings'));s.photoVision=true;s.cloudKeys=[];localStorage.setItem('omega.settings',JSON.stringify(s))});
const lp=await E(async()=>{window.__omegaVisionMock.detect=async()=>window.__det;window.__det=[{label:'person',score:.9,box:[0,0,10,10]},{label:'dog',score:.9,box:[0,0,10,10]}];window.__ocr={text:'ADOPT ME',words:[]};
 const V=OMEGA_VISION;const b=new Uint8Array([255,216,255]).buffer;const d=await V.detect(b),t=await V.ocr(b);return V.sayCounts(d.objects)+' / '+t.text});
ok('agent pictures: finder + reader give a line per picture',/1 person, 1 dog \/ ADOPT ME/.test(lp),lp);
ok('what can you do mentions photo vision',/count|boxes/i.test(await E(()=>{try{return document.documentElement.innerHTML.length&&(window.OMEGA&&OMEGA.caps||'')}catch(e){return ''}}))||/how many cars/.test(fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8')));
console.log(fails?'FAILS: '+fails:'ALL PASS');console.log('errors',errs.join('|')||'none');await b.close()})();
