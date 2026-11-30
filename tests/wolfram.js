// 3.15.0: Wolfram|Alpha + Predictions (Manifold) plug-ins, lookups start while a connector is being picked (faster),
// Claude-style writing rules in the prompt, numbered lists that keep counting. Everything is mocked.
// Run: node wolfram.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-wolfram'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const prompts=[],systems=[],wolf=[],mani=[],T={};let answer='ok answer';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type, accept, mcp-session-id, mcp-protocol-version'};
const wolfText="<result query='x' url='https://www.wolframalpha.com/input?i=x'>\n\n# Input interpretation\n\nsolve x^2 - 5 x + 6 = 0\n\n# Results\n\nx = 2\n\nx = 3\n\n# Plot\n\n![Plot](https://public5c.wolframalpha.com/files/a.gif)\n\n# Sum of roots\n\n5\n\n</result>";
const markets=[{id:'a',url:'https://manifold.markets/x/will-gta-6-be-delayed',question:'Will GTA 6 be delayed again?',probability:'12% chance',outcomeType:'BINARY',isResolved:false,uniqueBettorCount:240},{id:'b',url:'https://manifold.markets/x/old',question:'Old resolved one',probability:'99% chance',isResolved:true}];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(/agenttools\.wolfram\.com/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});const j=JSON.parse(r.postData()||'{}');wolf.push(j.params);
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result:{content:[{type:'text',text:wolfText}]}})})}
 if(/api\.manifold\.markets/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});const j=JSON.parse(r.postData()||'{}');mani.push(j.params);
   return r.respond({status:200,contentType:'text/event-stream',headers:H,body:'event: message\ndata: '+JSON.stringify({jsonrpc:'2.0',id:j.id,result:{content:[{type:'text',text:JSON.stringify(markets,null,2)}]}})+'\n\n'})}
 if(/weatherbox\.test/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});const j=JSON.parse(r.postData()||'{}');if(!j.id)return r.respond({status:202,headers:H,body:''});
   let result={};if(j.method==='initialize')result={protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'wb',version:'1'}};
   else if(j.method==='tools/list')result={tools:[{name:'get_forecast',description:'Weather forecast for a city',inputSchema:{type:'object',properties:{city:{type:'string'}}}}]};
   else result={content:[{type:'text',text:'{"city":"LA","forecast":"sunny"}'}]};
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result})})}
 if(/geocoding-api\.open-meteo\.com/.test(u)){T.geo=T.geo||Date.now();return setTimeout(()=>r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({results:[{name:'Los Angeles',latitude:34.05,longitude:-118.24,admin1:'California',country_code:'US',population:3900000}]})}),2000)} // a lookup that takes 2 s
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn\.com|wttr|open-meteo|exa\.ai/.test(u))return r.respond({status:404,headers:{'access-control-allow-origin':'*'},body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const HH={'access-control-allow-origin':'*'};const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){T.pick0=Date.now();const id=(sys.match(/\d+\. (c:[^ ]+:get_forecast)/)||[])[1];
     return setTimeout(()=>{T.pick1=Date.now();r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse(JSON.stringify({calls:id?[{id,args:{city:'Los Angeles'}}]:[]}))})},2500)}
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('{"add":[]}')});
   systems.push(sys);prompts.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse(answer)})}
 r.continue()});
// an existing user from before this update: old plug-in list
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,1500));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.plugins={on:['dictionary','recipes'],custom:[],conn:[],seen:['dictionary','words','recipes','books','tv','music','quakes','holidays','air','pokemon','hn','cocktails','trivia','launches','f1','recalls','sun']};localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length,t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,400));
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,100))}
 return {p:prompts.slice(k).join('\n'),ms:Date.now()-t0}};
const card=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.live');return c&&!c.hidden?c.textContent:''});
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x?' '+String(x).slice(0,240):''));if(!ok)fails++};
// plug-in sheet: both new plug-ins show and are already on
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const rows=await pg.evaluate(()=>[...document.querySelectorAll('#plugMine .plugrow')].filter(r=>r.querySelector('input[data-plug]')).map(r=>r.querySelector('b').textContent+'='+(r.querySelector('input[data-plug]').checked?'Added ✓':'off')));
check('Wolfram|Alpha shows in Plug-ins and is on',rows.includes('Wolfram|Alpha=Added ✓'),rows.filter(x=>/Wolf/.test(x)));
check('Predictions shows in Plug-ins and is on',rows.includes('Predictions=Added ✓'),rows.filter(x=>/Pred/.test(x)));
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
// Wolfram: math
let a=await ask('solve x^2 - 5x + 6 = 0');
check('math goes to Wolfram (one call, no brain pick)',wolf.length===1&&wolf[0].name==='WolframAlpha'&&/x\^2 - 5x \+ 6 = 0/.test(wolf[0].arguments.query),JSON.stringify(wolf));
check('Wolfram answer reaches the brain',/WOLFRAM\|ALPHA/.test(a.p)&&/x = 2/.test(a.p),a.p.slice(0,200));
let c=await card();check('Wolfram card is clean (no images, no input echo)',/🧮 Wolfram\|Alpha/.test(c)&&/Results: x = 2; x = 3/.test(c)&&!/gif|Input interpretation|Plot|result>/.test(c),c);
a=await ask('how many calories in a big mac');check('calories question uses Wolfram',wolf.length===2,wolf.length);
a=await ask('write code to solve a sudoku');check('a coding ask does not use Wolfram',wolf.length===2,wolf.length);
a=await ask('hey whats up');check('small talk does not use Wolfram or Predictions',wolf.length===2&&mani.length===0);
// Predictions
await ask('how many calories in a big mac');const w0=wolf.length;
a=await ask('what are the odds gta 6 gets delayed again');
check('odds question right after a Wolfram one does not reuse Wolfram',wolf.length===w0,wolf.length-w0);
check('odds question goes to Manifold with the topic',mani.length===1&&/gta 6/i.test(mani[0].arguments.term),JSON.stringify(mani));
c=await card();check('Predictions card shows open markets only',/🔮/.test(c)&&/12% chance/.test(c)&&!/Old resolved/.test(c),c);
check('the brain is told the % is a crowd guess, not a fact',/not a fact/.test(a.p));
// Claude-style writing rules are in the prompt
check('system prompt has the Claude-style writing rules',systems.length&&/How to write \(like Claude\)/.test(systems[systems.length-1])&&/at most one short question/.test(systems[systems.length-1]));
// numbered lists keep counting across blank lines
answer='Here are the steps:\n\n1. Open the app\n\n2. Tap Settings\n\n3. Tap Save';
await ask('how do i save');
const ol=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot .ans')].pop();return {ols:L.querySelectorAll('ol').length,lis:L.querySelectorAll('ol li').length}});
check('"1. / 2. / 3." with blank lines is ONE list of 3 (not three lists that all say 1.)',ol.ols===1&&ol.lis===3,JSON.stringify(ol));
answer='4. later step\n5. last step';await ask('and then');
const st=await pg.evaluate(()=>{const o=[...document.querySelectorAll('.bot .ans')].pop().querySelector('ol');return o&&o.getAttribute('start')});
check('a list that starts at 4 shows 4',st==='4',st);
answer='\\[\nx^2-5x+6=(x-2)(x-3)=0\n\\]\nSo \\(x=2\\) or \\(x=3\\), and \\frac{1}{2} \\times 4 = 2.';await ask('solve it');
const lx=await pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().innerText);
check('LaTeX math shows as plain math (no \\[ \\( \\frac)',!/\\/.test(lx)&&/x=2/.test(lx)&&/\(1\)\/\(2\) × 4/.test(lx),lx);
answer='ok answer';
// speed: with a connector, the weather lookup starts right away instead of waiting ~2.5s for the brain to pick the connector
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.plugins.conn=[{id:'cwb',name:'WeatherBox',url:'https://weatherbox.test/mcp',token:'',tools:[{name:'get_forecast',description:'Weather forecast for a city',schema:{type:'object',properties:{city:{type:'string'}}}}]}];localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4000));
a=await ask('weather forecast in los angeles today');
check('the brain was asked to pick the connector',!!T.pick0&&!!T.pick1);
check('weather lookup started BEFORE the connector pick finished (runs at the same time)',T.geo&&T.geo<T.pick1,`weather started ${T.geo-T.pick0}ms after the pick began; pick took ${T.pick1-T.pick0}ms`);
console.log('TIMING weather+connector answer took',a.ms,'ms');
console.log(fails?`FAILS: ${fails}`:'FAILS: 0','errors',errs.length?errs.join(' | '):'none');
await b.close();process.exit(fails||errs.length?1:0)})();
