const p=require('puppeteer-core');
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:'/tmp/chrome-profile-omega',protocolTimeout:300000,args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|429|CORS/.test(m.text()))errs.push('console: '+m.text().slice(0,150))});
const cdp=await pg.target().createCDPSession();await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/dl'}).catch(()=>{});
await pg.setViewport({width:1280,height:850});
// mocked free cloud brain (the real one refuses test computers); a story streams slowly so Stop can be tested
const sseOne=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 // weather is mocked too, so a busy weather service can't make this test fail
 if(/geocoding-api\.open-meteo\.com/.test(u)){const n=decodeURIComponent((u.match(/name=([^&]+)/)||[])[1]||'');const T=/tokyo/i.test(n)?{name:'Tokyo',latitude:35.69,longitude:139.69,admin1:'Tokyo',country_code:'JP',country:'Japan',population:9e6,timezone:'Asia/Tokyo'}:{name:/compton/i.test(n)?'Compton':n||'Los Angeles',latitude:33.9,longitude:-118.22,admin1:'California',country_code:'US',country:'United States',population:95000,timezone:'America/Los_Angeles'};return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({results:[T]})})}
 if(/api\.open-meteo\.com/.test(u))return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({current:{temperature_2m:66,apparent_temperature:66,weather_code:3,wind_speed_10m:3,relative_humidity_2m:60},daily:{time:['2026-11-30'],weather_code:[3],temperature_2m_max:[70],temperature_2m_min:[58],precipitation_probability_max:[10]},current_units:{}})});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=(body.messages[0]||{}).content||'';const last=String((body.messages[body.messages.length-1]||{}).content||'');
   if(/long-term memory/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseOne('{"add":[]}')});
   if(/dragon/i.test(last))return void setTimeout(()=>r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseOne('Once upon a time a dragon loved tacos.')}).catch(()=>{}),30000);
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sseOne(/^hi\b/i.test(last.trim())||/\bhi\s*$/i.test(last)?'Hey! What\'s up?':'Sure, here you go.')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,800));await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.live=true;s.think=false;s.cloud=true;localStorage.setItem('omega.settings',JSON.stringify(s))});await pg.reload();await pg.waitForSelector('.sugg',{timeout:120000});
const E=(f,...a)=>pg.evaluate(f,...a);const W=ms=>new Promise(r=>setTimeout(r,ms));
const idle=async(max=120000)=>{const t=Date.now();while(Date.now()-t<max){if(await E(()=>document.querySelector('#send').getAttribute('aria-label')==='Send'))return true;await W(500)}return false};
const lastAns=()=>E(()=>{const a=[...document.querySelectorAll('.bot .ans')].pop();return a?a.innerText.trim():''});
// suggestion fills the box
await E(()=>document.querySelector('[data-s="1"]').click());ok('suggestion fills input',(await E(()=>document.querySelector('#input').value)).includes('weather'));
await E(()=>{const t=document.querySelector('#input');t.value='';t.dispatchEvent(new Event('input'))});
ok('send disabled when empty',await E(()=>document.querySelector('#send').disabled));
// Enter sends on a computer
await pg.focus('#input');await pg.keyboard.type('hi');await pg.keyboard.press('Enter');await W(800);
ok('Enter sends',await E(()=>document.querySelectorAll('.msg.user').length===1));await idle();
ok('casual hi answered, no lookup',(await lastAns()).length>0 && await E(()=>{const L=[...document.querySelectorAll('.bot')].pop();const w=L.querySelector('.work');const steps=[...L.querySelectorAll('.think li')].map(x=>x.textContent).join(' ');return (w.hidden||!/live info|Checking|Searching/i.test(w.textContent))&&!/live info|Searching|Checking/i.test(steps)}),await lastAns());
ok('chat in sidebar with title',await E(()=>document.querySelector('.chatitem.on .open').textContent==='hi'));
// Shift+Enter makes a new line
await pg.focus('#input');await pg.keyboard.type('line1');await pg.keyboard.down('Shift');await pg.keyboard.press('Enter');await pg.keyboard.up('Shift');await pg.keyboard.type('line2');
ok('Shift+Enter = new line',(await E(()=>document.querySelector('#input').value))==='line1\nline2');
await E(()=>{const t=document.querySelector('#input');t.value='';t.dispatchEvent(new Event('input'))});
// remember
await E(()=>{const t=document.querySelector('#input');t.value='remember that my favorite team is the Rams';t.dispatchEvent(new Event('input'));document.querySelector('#send').click()});await idle(20000);
ok('remember -> instant confirm',/remember that: my favorite team is the Rams/.test(await lastAns()));
ok('fact saved to memory list',await E(()=>JSON.parse(localStorage.getItem('omega.facts')).includes('my favorite team is the Rams')));
// time
await E(()=>{const t=document.querySelector('#input');t.value='what time is it in tokyo';t.dispatchEvent(new Event('input'));document.querySelector('#send').click()});await idle(30000);
ok('time in tokyo exact',/In Tokyo, Tokyo, JP, it's/.test(await lastAns()),await lastAns());
// stop mid-answer
await E(()=>{const t=document.querySelector('#input');t.value='write a long story about a dragon who loves tacos';t.dispatchEvent(new Event('input'));document.querySelector('#send').click()});
await W(9000);await E(()=>document.querySelector('#send').click());const stopped=await idle(15000);
ok('Stop ends the answer quickly',stopped,(await lastAns()).slice(0,80));
// thumbs
await E(()=>[...document.querySelectorAll('[data-a=up]')].pop().click());ok('👍 saves liked answer',await E(()=>JSON.parse(localStorage.getItem('omega.liked')||'[]').length>0));
await E(()=>[...document.querySelectorAll('[data-a=down]')].pop().click());await W(300);
ok('👎 opens teach sheet',await E(()=>!document.querySelector('#fbSheet').hidden));
await E(()=>{document.querySelector('#fbText').value='Keep stories short, 3 sentences max.';document.querySelector('#fbSave').click()});
ok('lesson saved',await E(()=>JSON.parse(localStorage.getItem('omega.lessons')).some(l=>/3 sentences/.test(l.fix))));
// copy
await E(()=>[...document.querySelectorAll('[data-a=copy]')].pop().click());await W(200);ok('Copy button reacts',/Cop/.test(await E(()=>[...document.querySelectorAll('[data-a=copy]')].pop().textContent)));
// chips
await E(()=>document.querySelector('#codeChip').click());ok('Code chip on + placeholder',await E(()=>document.querySelector('#codeChip').getAttribute('aria-pressed')==='true'&&/build/.test(document.querySelector('#input').placeholder)));
await E(()=>document.querySelector('#codeChip').click());
await E(()=>document.querySelector('#webChip').click());ok('Live chip toggles off + saved',await E(()=>JSON.parse(localStorage.getItem('omega.settings')).live===false));
await E(()=>document.querySelector('#webChip').click());
// new chat, open old chat, delete chat
await E(()=>document.querySelector('#newChat').click());await W(500);ok('New chat shows welcome',await E(()=>!!document.querySelector('.welcome')));
await E(()=>document.querySelector('.chatitem .open').click());await W(400);ok('Open old chat restores messages',await E(()=>document.querySelectorAll('.msg.user').length>=4));
const n0=await E(()=>document.querySelectorAll('.chatitem').length);await E(()=>document.querySelector('.chatitem .del').click());await W(300);
ok('Delete chat',await E(n0=>document.querySelectorAll('.chatitem').length===n0-1,n0));
// memory sheet
await E(()=>document.querySelector('#openMem').click());await E(()=>{document.querySelector('#pName').value='Kevin';document.querySelector('#pCity').value='Compton';document.querySelector('#saveP').click()});
ok('profile saved',await E(()=>JSON.parse(localStorage.getItem('omega.profile')).name==='Kevin'));
await E(()=>{document.querySelector('#newFact').value='I post GTA clips at 8pm';document.querySelector('#addFact').click()});ok('add fact',await E(()=>[...document.querySelectorAll('#facts li span')].some(s=>/GTA clips/.test(s.textContent))));
const nf=await E(()=>document.querySelectorAll('#facts [data-f]').length);await E(()=>[...document.querySelectorAll('#facts [data-f]')].pop().click());ok('forget fact',await E(nf=>document.querySelectorAll('#facts [data-f]').length===nf-1,nf));
await E(()=>document.querySelector('#exportTrain').click());await W(1500);ok('export training file downloads',require('fs').existsSync('/tmp/dl/omega_training.jsonl'));
await E(()=>document.querySelector('#memSheet [data-close]').click());
await E(()=>document.querySelector('#newChat').click());await W(400);ok('greeting uses name',/Kevin/.test(await E(()=>document.querySelector('.welcome h1').textContent)));
// settings
await E(()=>document.querySelector('#openSet').click());await W(1200);
ok('settings lists brains',await E(()=>document.querySelectorAll('#models .model').length===11));
ok('Load button ready (no phone brain loaded yet, so you can download one)',await E(()=>!document.querySelector('#loadBtn').disabled&&!!document.querySelector('#loadBtn').textContent.trim()));
await E(()=>document.querySelector('#clearChats').click());ok('Delete all needs 2 taps',await E(()=>/Tap again/.test(document.querySelector('#clearChats').textContent)));
await E(()=>{document.querySelector('#clearChats').dataset.sure='';delete document.querySelector('#clearChats').dataset.sure;document.querySelector('#clearChats').textContent='Delete all chats'});
await pg.keyboard.press('Escape');ok('Escape closes sheet',await E(()=>document.querySelector('#setSheet').hidden));
// weather with name/city from profile
await E(()=>{const t=document.querySelector('#input');t.value="what's the weather";t.dispatchEvent(new Event('input'));document.querySelector('#send').click()});await idle(120000);
ok('weather uses my city (Compton)',await E(()=>/Compton/.test([...document.querySelectorAll('.bot .live')].pop().textContent)),(await E(()=>[...document.querySelectorAll('.bot .live')].pop().textContent)).slice(0,80));
console.log('page errors:',errs.join(' | ')||'none');await b.close()})();
