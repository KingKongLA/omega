// 3.18.0: Apple / ChatGPT look. 3.19.0: simple Plug-ins screen. Checks the home screen, an answer and a settings sheet on an iPhone-size screen. Mocked cloud.
// Run: node look.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-look'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:393,height:852,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(/geocoding-api/.test(u))return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({results:[{name:'Los Angeles',latitude:34.05,longitude:-118.24,admin1:'California',country_code:'US',population:3900000}]})});
 if(/api\.open-meteo\.com/.test(u))return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({current:{temperature_2m:70,apparent_temperature:70,weather_code:0,wind_speed_10m:3,relative_humidity_2m:40},daily:{time:['2026-11-30'],weather_code:[0],temperature_2m_max:[75],temperature_2m_min:[55],precipitation_probability_max:[0]},current_units:{}})});
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/pollinations/.test(u)){const sys=(JSON.parse(r.postData()||'{}').messages[0]||{}).content||'';return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(/long-term memory|standalone/.test(sys)?'{"add":[]}':"It's **70°F** in LA.")})}
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn|wttr/.test(u))return r.respond({status:404,headers:H,body:''});
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4000));
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(!ok&&x!==undefined?' '+String(x).slice(0,200):''));if(!ok)fails++};
const home=await pg.evaluate(()=>{const h=document.querySelector('.welcome h1');return{font:getComputedStyle(h).fontFamily,text:h.textContent,mark:!!h.querySelector('.mark'),setup:!!document.querySelector('.setup.mini'),big:!!document.querySelector('.setup:not(.mini)'),disc:document.querySelector('.disc').textContent}});
check('greeting uses the Apple system font (no serif)',/-apple-system/.test(home.font)&&!/Georgia|New York|ui-serif|Iowan/.test(home.font),home.font);
check('no Ω logo on the home screen',!home.mark&&!/Ω/.test(home.text),home.text);
check('with the cloud brain on, the setup is one small line (no big card)',home.setup&&!home.big);
check('disclaimer like ChatGPT',/OMEGA can make mistakes\. Check important info\./.test(home.disc),home.disc);
const box=await pg.evaluate(()=>{const s=getComputedStyle(document.querySelector('.box'));return{bg:s.backgroundColor,shadow:s.boxShadow,border:s.borderTopWidth}});
check('message box is a filled pill (no shadow, no border)',box.shadow==='none'&&box.border==='0px'&&box.bg!=='rgba(0, 0, 0, 0)',JSON.stringify(box));
await pg.evaluate(()=>{const t=document.querySelector('#input');t.value='whats the weather in LA';t.dispatchEvent(new Event('input'));document.querySelector('#send').click()});
await new Promise(r=>setTimeout(r,500));for(let i=0;i<100;i++){if(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')==='Send'))break;await new Promise(r=>setTimeout(r,100))}
await new Promise(r=>setTimeout(r,500));
const msg=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return{sum:(L.querySelector('.think summary')||{}).textContent||'',steps:[...L.querySelectorAll('.think li')].map(x=>x.textContent),workShown:getComputedStyle(L.querySelector('.work')).display!=='none',order:[...L.querySelector('.body').children].map(c=>c.className.split(' ')[0]).join(','),edit:document.querySelector('.msg.user .edit').textContent.trim()}});
check('"Worked for…" has no emoji',/^Worked for \d+s/.test(msg.sum),msg.sum);
check('steps have no emoji in front',msg.steps.length&&msg.steps.every(s=>/^[A-Za-z]/.test(s)),JSON.stringify(msg.steps));
check('the "Answered by…" line is hidden when done',!msg.workShown);
check('thinking shows above the live card (like ChatGPT)',msg.order.indexOf('think')<msg.order.indexOf('live'),msg.order);
check('edit button is an icon, not "✎ Edit"',msg.edit==='',msg.edit);
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,700));
const sh=await pg.evaluate(()=>{const s=document.querySelector('#plugSheet'),r=s.getBoundingClientRect();return{bottom:Math.round(r.bottom),left:Math.round(r.left),w:Math.round(r.width),close:s.querySelector('[data-close]').textContent,sw:getComputedStyle(document.querySelector('#agentOn')).appearance}});
check('settings open as an iPhone bottom sheet',sh.bottom===852&&sh.left===0&&sh.w===393,JSON.stringify(sh));
check('sheet has a "Done" button',sh.close==='Done',sh.close);
check('on/off settings are iPhone switches',sh.sw==='none',sh.sw);
// 3.19: the simple Plug-ins screen (like Claude's connectors)
const W=ms=>new Promise(r=>setTimeout(r,ms));
let st=await pg.evaluate(()=>({mine:[...document.querySelectorAll('#plugMine input[data-plug]')].length,more:document.querySelectorAll('#plugMore .plugrow').length,search:!!document.querySelector('#plugSearch'),advClosed:!document.querySelector('details.adv').open}));
check('Plug-ins screen: "On" list with switches, "Add more" list, a search box, extras hidden under Advanced',st.mine>5&&st.more>3&&st.search&&st.advClosed,JSON.stringify(st));
await pg.evaluate(()=>document.querySelector('#plugMine input[data-plug="tv"]').click());await W(500);
st=await pg.evaluate(()=>({off:!document.querySelector('#plugMine [data-plug="tv"]'),inMore:!!document.querySelector('#plugCatalog button[data-plug="tv"]'),saved:!JSON.parse(localStorage.getItem('omega.settings')).plugins.on.includes('tv')}));
check('switching a plug-in off moves it to "Add more" and saves it',st.off&&st.inMore&&st.saved,JSON.stringify(st));
await pg.evaluate(()=>document.querySelector('#plugCatalog button[data-plug="tv"]').click());await W(300);
st=await pg.evaluate(()=>({on:!!document.querySelector('#plugMine input[data-plug="tv"]:checked'),msg:document.querySelector('#connMsg').textContent}));
check('Add turns it on, moves it to "On" and says so',st.on&&/TV shows is on/.test(st.msg),JSON.stringify(st));
await pg.evaluate(()=>{const s=document.querySelector('#plugSearch');s.value='flights';s.dispatchEvent(new Event('input'))});
const vis=await pg.evaluate(()=>[...document.querySelectorAll('#plugSheet .plugrow')].filter(r=>r.offsetParent&&!r.closest('details')).map(r=>r.querySelector('b').textContent));
check('search shows only what matches',vis.includes('Kiwi.com')&&!vis.includes('Dictionary'),vis.join(', '));
await pg.evaluate(()=>{const s=document.querySelector('#plugSearch');s.value='';s.dispatchEvent(new Event('input'))});
await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>/Tavily/.test(r.textContent)).querySelector('[data-addconn]').click());
const kb=await pg.evaluate(()=>{const r=[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>/Tavily/.test(r.textContent));const k=r.querySelector('.keybox');return{shown:!k.hidden,input:!!k.querySelector('input[type=password]')}});
check('a connector that needs a key opens a key box right in its row',kb.shown&&kb.input,JSON.stringify(kb));
const over=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth);check('nothing sticks out sideways',!over);
console.log(fails?`FAILS: ${fails}`:'FAILS: 0','errors',errs.length?errs.join(' | '):'none');
await b.close();process.exit(fails||errs.length?1:0)})();
