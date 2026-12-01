// Travel connectors (Trivago hotels, Kiwi.com flights): mocked MCP servers + mocked AI. Run: node travel.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-travel'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const prompts=[],routerSys=[],calls=[];let routerBusy=0,mainBusy=0,routerHits=0;let kiwiProtoHeader=false,kiwiPreflight='';
const tools={trivago:[{name:'trivago-accommodation-radius-search',description:'Search hotels near a location on trivago',inputSchema:{type:'object',properties:{latitude:{type:'number'},longitude:{type:'number'},arrival:{type:'string'},departure:{type:'string'}},required:['latitude','longitude','arrival','departure']}}],
 kiwi:[{name:'search-flight',description:'Search for flights on Kiwi.com',inputSchema:{type:'object',properties:{flyFrom:{type:'string'},flyTo:{type:'string'},departureDate:{type:'string',description:'dd/mm/yyyy'}},required:['flyFrom','flyTo','departureDate']}},{name:'feedback-to-devs',description:'Send feedback about flights search',inputSchema:{type:'object',properties:{text:{type:'string'}}}}]};
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 const mcp=/mcp\.trivago\.com/.test(u)?'trivago':/mcp\.kiwi\.com/.test(u)?'kiwi':'';
 if(mcp){ if(r.method()==='OPTIONS'){if(mcp==='kiwi')kiwiPreflight=r.headers()['access-control-request-headers']||'';return r.respond({status:204,headers:H});}
   if(mcp==='kiwi'&&r.headers()['mcp-protocol-version'])kiwiProtoHeader=true;
   const j=JSON.parse(r.postData()||'{}');if(!j.id)return r.respond({status:202,headers:H,body:''});
   let result={};if(j.method==='initialize')result={protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:mcp,version:'1'}};
   else if(j.method==='tools/list')result={tools:tools[mcp]};
   else if(j.method==='tools/call'){calls.push({mcp,...j.params});result={content:[{type:'text',text:mcp==='kiwi'?JSON.stringify({query:'Los Angeles → Tokyo',currency:'USD',itineraries:[{priceFormatted:'512 USD',bookingUrl:'https://kiwi.com/u/test',outbound:{route:['LAX','HND'],stops:0,departureTime:'2026-12-15T10:05:00',arrivalTime:'2026-12-16T15:05:00',segments:[{carrierName:'Alaska Airlines',fromName:'Los Angeles International'}]}}]},null,2):'\nIMPORTANT: Read the "system_message" field below.\n\n'+JSON.stringify({system_message:'long rules',output:JSON.stringify([{accommodation_name:'Le Test Paris',main_image:'https://img/x.jpg',hotel_rating:4,review_rating:'8.6',deals:[{advertiser:'Expedia',price_per_night:'$189',price_per_stay:'$378',deal_url:'https://long/url'},{advertiser:'Trip.com',price_per_night:'$175',price_per_stay:'$350'}]}])},null,2)}]}}
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result})});}
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 // 3.25.0: the free backup brains (ch.at, LLM7) are down too in this test, so it checks the "keep trying the busy free cloud" path (backup.js tests the backups)
 if(/ch\.at\/v1|api\.llm7\.io/.test(u))return r.respond({status:503,headers:{'access-control-allow-origin':'*'},body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){routerHits++;if(routerBusy>0){routerBusy--;return r.respond({status:429,headers:H,body:'{"error":"busy"}'})}routerSys.push(sys);const hotel=(sys.match(/\d+\. (c:[^ ]+:trivago-accommodation-radius-search)/)||[])[1],fl=(sys.match(/\d+\. (c:[^ ]+:search-flight)/)||[])[1];
     let calls=[];if(/hotel/i.test(last)&&hotel)calls=[{id:hotel,args:{latitude:48.86,longitude:2.35,arrival:'2026-12-18',departure:'2026-12-20'}}];if(/flight/i.test(last)&&fl)calls=[{id:fl,args:{flyFrom:'Los Angeles',flyTo:'Tokyo',departureDate:'15/12/2026'}}];
     return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(JSON.stringify({calls}))})}
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   if(mainBusy>0){mainBusy--;return r.respond({status:429,headers:H,body:'{"error":"busy"}'})}
   prompts.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('ok answer')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length,t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,400));
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 return prompts.slice(k).join('\n')};
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x?' '+x:''));if(!ok)fails++};
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const cat=await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .ptx b')].map(x=>x.textContent));
check('catalog shows Trivago and Kiwi.com',cat.includes('Trivago')&&cat.includes('Kiwi.com'),cat.join(', '));
for(const n of ['Trivago','Kiwi.com']){await pg.evaluate(n=>[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>r.querySelector('b').textContent===n).querySelector('button').click(),n);
 let m='';for(let i=0;i<40;i++){m=await pg.evaluate(()=>document.querySelector('#connMsg').textContent);if(/✅|Couldn/.test(m))break;await new Promise(r=>setTimeout(r,250))}check('connect '+n,/✅/.test(m),m)}
const list=await pg.evaluate(()=>document.querySelector('#plugMine').textContent);check('connected list shows both',/Trivago/.test(list)&&/Kiwi/.test(list));
check('Kiwi gets no MCP-Protocol-Version header',!kiwiProtoHeader&&!/mcp-protocol-version/i.test(kiwiPreflight),kiwiPreflight);
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
let pr=await ask('find me a hotel in paris dec 18 to 20');
check('hotel answer got Trivago data',/TRIVAGO CONNECTOR[\s\S]*Le Test Paris/.test(pr));
const hc=calls.find(c=>c.mcp==='trivago');check('Trivago result trimmed (no rules, photos or long links)',/"accommodation_name":"Le Test Paris"/.test(pr)&&!/system_message|main_image|deal_url/.test(pr));
check('Trivago got US/USD defaults',hc&&hc.arguments.currency==='USD'&&hc.arguments.country==='US'&&hc.arguments.latitude===48.86,JSON.stringify(hc&&hc.arguments));
const card=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.live');return c&&!c.hidden?c.textContent:''});
check('hotel card shows right away with cheapest deal',/Le Test Paris \(4★\), rated 8\.6 — \$175\/night, \$350 total on Trip\.com/.test(card),card);
check('router knows today\'s date',routerSys.length&&routerSys[0].includes('Today is '+new Date().toLocaleDateString('en-CA')));
pr=await ask('cheap flights from LA to Tokyo on december 15');
check('flight answer got Kiwi data',/KIWI\.COM CONNECTOR[\s\S]*512 USD/.test(pr));
const fc=calls.find(c=>c.mcp==='kiwi');check('Kiwi got USD default',fc&&fc.arguments.currency==='USD'&&fc.arguments.flyTo==='Tokyo',JSON.stringify(fc&&fc.arguments));
check('feedback tool hidden from the brain',!routerSys.some(s=>/feedback-to-devs/.test(s)));
check('JSON results squeezed',/"itineraries":\[\{"priceFormatted"/.test(pr));
const fcard=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.live');return c&&!c.hidden?c.textContent:''});
check('flight card: price, route, airline, booking link',/512 USD — LAX → HND, nonstop, Alaska Airlines.*book: https:\/\/kiwi\.com\/u\/test/.test(fcard),fcard);
// the free brain is busy: OMEGA keeps trying by itself, Kevin never has to ask again
routerBusy=1;mainBusy=2;const h0=routerHits;pr=await ask('any hotels in rome dec 20 to 22');
const ans=await pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().innerText);
check('busy router: asked again by itself',routerHits-h0>=2);
check('busy cloud: answered anyway without asking again',/ok answer/.test(ans)&&!/try again/i.test(ans),ans.slice(0,120));
const n0=routerSys.length;await ask('tell me a joke');check('normal chat skips connectors',routerSys.length===n0);
console.log('FAILS:',fails);console.log('errors',errs.join('|')||'none');await b.close()})();
