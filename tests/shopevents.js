// Shopping (AgentDeals) and events (What's Up In) connectors: mocked MCP servers + mocked AI. Run: node shopevents.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-shopev'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const prompts=[],routerSys=[],calls=[];let routerBroken=0;
const tools={deals:[{name:'search_products',description:'One-stop price comparison: search Amazon, Walmart, Target, Best Buy',inputSchema:{type:'object',properties:{query:{type:'string'},limit:{type:'integer'}},required:['query']}},{name:'get_deals',description:"Get today's biggest discounts",inputSchema:{type:'object',properties:{limit:{type:'integer'}}}}],
 events:[{name:'search_events',description:'Search upcoming events in one city',inputSchema:{type:'object',additionalProperties:false,required:['city'],properties:{city:{type:'string'},query:{type:'string'},from:{type:'string'},to:{type:'string'},limit:{type:'integer'}}}},{name:'get_event',description:'Get one event by id',inputSchema:{type:'object',additionalProperties:false,properties:{city:{type:'string'},id:{type:'string'}}}},{name:'list_cities',description:'List cities',inputSchema:{type:'object',additionalProperties:false,properties:{}}}]};
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 const mcp=/agentdeals\.app/.test(u)?'deals':/whatsupin\.ai/.test(u)?'events':'';
 if(mcp){ if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});
   const j=JSON.parse(r.postData()||'{}');if(!j.id)return r.respond({status:202,headers:H,body:''});
   let result={};if(j.method==='initialize')result={protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:mcp,version:'1'}};
   else if(j.method==='tools/list')result={tools:tools[mcp]};
   else if(j.method==='tools/call'){calls.push({mcp,...j.params});
     const bad=mcp==='events'&&Object.keys(j.params.arguments).some(k=>!(k in tools.events.find(t=>t.name===j.params.name).inputSchema.properties));
     result=bad?{isError:true,content:[{type:'text',text:'arguments has unsupported fields'}]}:{content:[{type:'text',text:mcp==='deals'?JSON.stringify({query:'airpods pro',parsed:{product:'airpods pro'},complete:true,results:[{id:'c3:x',title:'AirPods Pro 3',brand:'Apple',image:'https://cdn/x.jpg',best:{price:199.99,currency:'USD',merchant:'costco.com',in_stock:true,buy_url:'https://agentdeals.app/go/x'},list_price:249,rating:4.7,offers:5}]}):JSON.stringify({city:'Los Angeles',count:3,events:[{title:'Test Comedy Night',date:'2026-12-05',start:'2026-12-05T20:00:00-08:00',location:'The Test Club, Hollywood',price:'$20',free:false,link:'https://ev/1',sources:['eventbrite'],rv:'abc',first_seen:'2026-11-01'}],guidance:'long guidance text'})}]}}
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result})});}
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/vercel\.app/.test(u))return r.respond({status:404,headers:H,body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){routerSys.push(sys);if(routerBroken)return r.respond({status:200,contentType:'text/event-stream',headers:H,body:'data: {"error":{"message":"upstream error"}}\n\n'});const sp=(sys.match(/\d+\. (c:[^ ]+:search_products)/)||[])[1],se=(sys.match(/\d+\. (c:[^ ]+:search_events)/)||[])[1];
     let c=[];if(/airpods/i.test(last)&&sp)c=[{id:sp,args:{query:'airpods pro'}}];if(/comedy/i.test(last)&&se)c=[{id:se,args:{city:'Los Angeles',query:'comedy',from:'2026-12-04',to:'2026-12-06'}}];
     return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(JSON.stringify({calls:c}))})}
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"add":[]}')});
   prompts.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('ok answer')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length,t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,400));
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 return prompts.slice(k).join('\n')};
const card=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.live');return c&&!c.hidden?c.textContent:''});
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x?' '+x:''));if(!ok)fails++};
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const cat=await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .ptx b')].map(x=>x.textContent));
check('catalog shows AgentDeals and What\'s Up In',cat.includes('AgentDeals')&&cat.includes("What's Up In"),cat.join(', '));
for(const n of ['AgentDeals',"What's Up In"]){await pg.evaluate(n=>[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>r.querySelector('b').textContent===n).querySelector('button').click(),n);
 let m='';for(let i=0;i<40;i++){m=await pg.evaluate(()=>document.querySelector('#connMsg').textContent);if(/✅|Couldn/.test(m))break;await new Promise(r=>setTimeout(r,250))}check('connect '+n,/✅/.test(m),m)}
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
let pr=await ask('cheapest airpods pro right now');
check('shopping answer got AgentDeals data',/AGENTDEALS CONNECTOR[\s\S]*AirPods Pro 3/.test(pr));
check('shopping result trimmed (no photos)',!/cdn\/x\.jpg|"parsed"/.test(pr));
const dc=calls.find(c=>c.mcp==='deals');check('AgentDeals got limit default',dc&&dc.arguments.limit===8&&dc.arguments.query==='airpods pro',JSON.stringify(dc&&dc.arguments));
let c1=await card();check('price card: product, price, store, was-price, rating, link',/Apple AirPods Pro 3 — \$199\.99 at costco\.com \(was \$249\), 4\.7★ · buy: https:\/\/agentdeals\.app\/go\/x/.test(c1),c1);
pr=await ask('any comedy shows in LA this weekend?');
check('events answer got What\'s Up In data',/WHAT'S UP IN CONNECTOR[\s\S]*Test Comedy Night/.test(pr),pr.slice(0,200));
check('events result trimmed',!/long guidance|"rv"|first_seen/.test(pr));
const ec=calls.find(c=>c.mcp==='events');check('strict tool: no rejected extra fields',ec&&ec.arguments.limit===10&&ec.arguments.city==='Los Angeles',JSON.stringify(ec&&ec.arguments));
check('helper tools hidden from the brain',!routerSys.some(s=>/get_event|list_cities/.test(s)));
c1=await card();check('event card: title, time, place, price, link',/Test Comedy Night — Dec 5, 8:00 PM, The Test Club, Hollywood · \$20 · https:\/\/ev\/1/.test(c1),c1);
const n0=routerSys.length;await ask('price of bitcoin');check('bitcoin price does not force the shopping connector',!(routerSys.slice(n0).some(s=>/clearly asks for: AgentDeals/.test(s))));
routerBroken=1;let k0=calls.length;pr=await ask('cheapest nintendo switch 2 for cyber monday');
let g=calls.slice(k0).find(c=>c.mcp==='deals');check('broken brain: still goes straight to AgentDeals',g&&g.name==='search_products'&&g.arguments.query==='nintendo switch 2',JSON.stringify(g&&g.arguments));
check('broken brain: price card still shows',/🛒 Prices/.test(await card()));
k0=calls.length;pr=await ask('any free comedy shows in san diego this weekend');
g=calls.slice(k0).find(c=>c.mcp==='events');const sat=(()=>{const n=new Date();const d=n.getDay()===0?0:(6-n.getDay()+7)%7;return new Date(n.getFullYear(),n.getMonth(),n.getDate()+d).toLocaleDateString('en-CA')})();
check('broken brain: still goes straight to What\'s Up In',g&&g.name==='search_events'&&/san diego/i.test(g.arguments.city)&&g.arguments.query==='comedy'&&g.arguments.free===true&&g.arguments.from===sat,JSON.stringify(g&&g.arguments));
k0=calls.length;await ask('price of bitcoin');check('broken brain: bitcoin never goes to shopping',!calls.slice(k0).some(c=>c.mcp==='deals'));
routerBroken=0;
const caps=await (async()=>{await ask('what can you do');return pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().innerText)})();
check('"what can you do" mentions the new connectors',/AgentDeals/.test(caps)&&/What's Up In/.test(caps));
console.log('FAILS:',fails,'errors',errs.length?errs.join(' | '):'none');await b.close();process.exit(fails?1:0)})();
