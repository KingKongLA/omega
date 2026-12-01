// 3.17.0: Agent mode (plan -> tool -> look -> next step) with permission cards (Allow once / Always allow / Deny,
// "Are you sure?" for risky tools, Stop = deny), the Driving time plug-in, and the 90 s live-lookup cache (faster "Try again").
// Everything is mocked: fake cloud brain, fake web pages, fake MCP connector.
// Run: node agent.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-agent'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type, accept, mcp-session-id, mcp-protocol-version'};
let plan=[],busyFinal=0;const planCalls=[],answers=[],pages=[],mcp=[],geo=[],osrm=[],wolf=[];
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(/r\.jina\.ai\/https:\/\/(example\.com|news\.test)/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:{...H,'access-control-allow-headers':'x-with-images-summary'}});pages.push(u);return r.respond({status:200,contentType:'text/plain',headers:H,body:'Title: News\n\nMarkdown Content:\nTOP STORY: Cats elected mayor of Exampleville.'})}
 if(/files\.test/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});const j=JSON.parse(r.postData()||'{}');if(!j.id)return r.respond({status:202,headers:H,body:''});mcp.push(j.method+(j.params&&j.params.name?':'+j.params.name:''));
   let result={};if(j.method==='initialize')result={protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'f',version:'1'}};
   else if(j.method==='tools/list')result={tools:[{name:'list_files',description:'List files',inputSchema:{type:'object',properties:{}}},{name:'delete_file',description:'Delete a file',inputSchema:{type:'object',properties:{path:{type:'string'}}}}]};
   else result={content:[{type:'text',text:'ok: '+j.params.name}]};
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result})})}
 if(/agenttools\.wolfram\.com/.test(u)){wolf.push(u);return r.respond({status:500,headers:H,body:''})}
 if(/geocoding-api\.open-meteo\.com/.test(u)){const n=decodeURIComponent((u.match(/name=([^&]+)/)||[])[1]||'');geo.push(n);const P={'Los Angeles':[34.05,-118.24,'California'],'Las Vegas':[36.17,-115.14,'Nevada']};const k=/vegas/i.test(n)?'Las Vegas':'Los Angeles';
   return setTimeout(()=>r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({results:[{name:k,latitude:P[k][0],longitude:P[k][1],admin1:P[k][2],country_code:'US',population:3e6}]})}),/weather/.test(r.headers().referer||'')?0:1500)}
 if(/router\.project-osrm\.org/.test(u)){osrm.push(u);return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({code:'Ok',routes:[{distance:435297.7,duration:17921.5}]})})}
 if(/api\.open-meteo\.com/.test(u))return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({current:{temperature_2m:70,apparent_temperature:70,weather_code:0,wind_speed_10m:3,relative_humidity_2m:40},daily:{time:['2026-11-30'],weather_code:[0],temperature_2m_max:[75],temperature_2m_min:[55],precipitation_probability_max:[0]},current_units:{}})});
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn\.com|wttr|exa\.ai/.test(u))return r.respond({status:404,headers:{'access-control-allow-origin':'*'},body:''});
 // 3.25.0: the free backup brains (ch.at, LLM7) are down too in this test, so it checks the "keep trying the busy free cloud" path (backup.js tests the backups)
 if(/ch\.at\/v1|api\.llm7\.io/.test(u))return r.respond({status:503,headers:{'access-control-allow-origin':'*'},body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const HH={'access-control-allow-origin':'*'};const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/OMEGA's agent planner/.test(sys)){planCalls.push({sys,last});const nx=plan.length?plan.shift():'{"done":true}';return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse(nx)})}
   if(/decide which of the user's tools/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('{"calls":[]}')});
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('{"add":[]}')});
   if(busyFinal>0){busyFinal--;return r.respond({status:429,contentType:'application/json',headers:HH,body:'{"error":{"message":"rate limit"}}'})}
   answers.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('final answer')})}
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x!==undefined&&!ok?' '+String(x).slice(0,300):''));if(!ok)fails++};
const busy=()=>pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send');
const type=q=>pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
const waitIdle=async(t0=Date.now())=>{await new Promise(r=>setTimeout(r,300));while(Date.now()-t0<60000){if(!(await busy()))break;await new Promise(r=>setTimeout(r,60))}return Date.now()-t0};
const waitCard=async()=>{for(let i=0;i<200;i++){const c=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L&&L.querySelector('.perm:not(.small)');return c?{text:c.textContent,btns:[...c.querySelectorAll('[data-p]')].map(b=>b.dataset.p)}:null});if(c)return c;await new Promise(r=>setTimeout(r,50))}return null};
const tap=a=>pg.evaluate(a=>document.querySelector('.bot:last-child .perm:not(.small) [data-p='+a+']').click(),a);
const steps=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();return L.querySelector('.think').textContent});
const ans=()=>pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().textContent);
// 1. the Agent section is in Plug-ins and on by default
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
check('Agent switch shows in Plug-ins and is on',await pg.evaluate(()=>document.querySelector('#agentOn').checked===true));
check('Driving time plug-in shows and is on',(await pg.evaluate(()=>[...document.querySelectorAll('#plugMine .plugrow')].filter(r=>r.querySelector('input[data-plug]')).map(r=>r.querySelector('b').textContent+'='+(r.querySelector('input[data-plug]').checked?'Added ✓':'off')))).includes('Driving time=Added ✓'));
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
// 2. normal chat never calls the planner
await type('hey whats up');await waitIdle();check('small talk does not start the agent',planCalls.length===0,planCalls.length);
// 3. agent: search, then ask before reading a site -> Allow once
plan=['{"plan":"search, then read the page","say":"searching","tool":"web_search","args":{"query":"example top story"}}','{"say":"reading it","tool":"read_page","args":{"url":"https://example.com/news"}}','{"done":true}'];
let a0=answers.length;await type('agent: find the top story on the example news site');
let card=await waitCard();
check('a permission card asks before reading the site',card&&/read pages on example\.com/.test(card.text),card&&card.text);
check('card has Allow once / Always allow / Deny',card&&card.btns.join()==='once,always,deny',card&&card.btns);
check('the page is NOT read before you tap',pages.length===0,pages);
await tap('once');await waitIdle();
check('after Allow once the page is read',pages.length===1&&/example\.com\/news/.test(pages[0]),pages);
check('the final answer gets the agent results and the page text',answers.length===a0+1&&/AGENT RESULTS/.test(answers[a0])&&/Cats elected mayor/.test(answers[a0]),answers[a0]);
let st=await steps();check('steps show the plan, the search and the read (like Claude)',/Plan: search, then read the page/.test(st)&&/Searching the web/.test(st)&&/Reading example\.com/.test(st)&&/Allowed once|Asking you/.test(st+await pg.evaluate(()=>[...document.querySelectorAll('.bot')].pop().textContent)),st);
check('the answer shows',(await ans())==='final answer',await ans());
check('the planner saw the search result before step 2',planCalls.length===3&&/web_search/.test(planCalls[1].last),planCalls.length);
// 4. Deny -> nothing is read, the brain is told no
plan=['{"plan":"read it","tool":"read_page","args":{"url":"https://news.test/a"}}','{"done":true}'];
const pc=planCalls.length;await type('agent: what does news.test/a say');card=await waitCard();await tap('deny');await waitIdle();
check('Deny: the page is never read',pages.length===1,pages);
check('Deny: the planner is told you said no',/said NO/.test((planCalls[pc+1]||{}).last||''),(planCalls[pc+1]||{}).last);
// 5. Always allow -> saved, next time no card
plan=['{"tool":"read_page","args":{"url":"https://news.test/b"}}','{"done":true}'];await type('agent: read news.test/b for me');card=await waitCard();await tap('always');await waitIdle();
check('Always allow reads the page',pages.length===2);
plan=['{"tool":"read_page","args":{"url":"https://news.test/c"}}','{"done":true}'];await type('agent: and read news.test/c');await waitIdle();
check('next time on the same site: no card, page read',pages.length===3&&!(await pg.evaluate(()=>!![...document.querySelectorAll('.bot')].pop().querySelector('.perm:not(.small)'))));
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const al=await pg.evaluate(()=>document.querySelector('#agentAllow').textContent),lg=await pg.evaluate(()=>document.querySelector('#agentLog').textContent);
check('Plug-ins shows the always-allowed site with Remove',/read pages on news\.test/.test(al),al);
check('the action log lists what happened',/denied/.test(lg)&&/always allowed/.test(lg)&&/allowed once/.test(lg),lg);
await pg.evaluate(()=>document.querySelector('[data-unallow]').click());check('Remove takes it away',!(await pg.evaluate(()=>!!document.querySelector('[data-unallow]'))));
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
// 6. risky connector tool: no "Always allow", needs "Are you sure?", Cancel = nothing happens
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.plugins.conn=[{id:'cf',name:'Files',url:'https://files.test/mcp',token:'',tools:[{name:'list_files',description:'List files',schema:{type:'object',properties:{}}},{name:'delete_file',description:'Delete a file',schema:{type:'object',properties:{path:{type:'string'}}}}]}];localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4000));
plan=['{"plan":"delete it","tool":"Files__delete_file","args":{"path":"notes.txt"}}','{"done":true}'];await type('agent: delete notes.txt with my files connector');card=await waitCard();
check('risky tool card: no Always allow',card&&card.btns.join()==='once,deny'&&/⚠️/.test(card.text),card&&card.btns);
await tap('once');card=await waitCard();check('risky tool: "Are you sure?" second step',card&&/Are you sure/.test(card.text)&&card.btns.join()==='sure,no',card&&card.text);
await tap('no');await waitIdle();check('Cancel: the delete never runs',!mcp.some(x=>/delete_file/.test(x)),mcp);
plan=['{"tool":"Files__delete_file","args":{"path":"old.txt"}}','{"done":true}'];await type('agent: delete old.txt with my files connector');await waitCard();await tap('once');await waitCard();await tap('sure');await waitIdle();
check('Yes, do it: the delete runs once',mcp.filter(x=>/delete_file/.test(x)).length===1,mcp);
// 7. Stop while a card waits = deny
plan=['{"tool":"Files__list_files","args":{}}','{"done":true}'];await type('agent: list my files with the files connector');await waitCard();
await pg.evaluate(()=>document.querySelector('#send').click());const sm=await waitIdle();
check('Stop while asking: nothing runs and OMEGA stops',!mcp.some(x=>/list_files/.test(x))&&sm<5000,mcp);
// 7b. a free brain that writes two steps at once: OMEGA takes the first one
plan=['{"plan":"search","tool":"web_search","args":{"query":"x"}}{"plan":"read","tool":"read_page","args":{"url":"https://news.test/z"}}','{"done":true}'];a0=answers.length;const pc2=planCalls.length;await type('agent: find x for me');await waitIdle();
check('two JSON steps in one reply: the first one runs (agent keeps going)',planCalls.length===pc2+2&&/AGENT RESULTS/.test(answers[a0]||'')&&/web_search/.test(answers[a0]||''),answers[a0]);
// 7c. the free cloud is busy (429) for the final answer: OMEGA keeps trying by itself
plan=['{"tool":"web_search","args":{"query":"y"}}','{"done":true}'];busyFinal=2;a0=answers.length;await type('agent: find y for me');await waitIdle();
check('busy cloud at the end: OMEGA retries and still answers (no "try again")',(await ans())==='final answer'&&busyFinal===0,await ans());
// 3b. (3.26.0) the task names a site: OMEGA reads it first by itself, no planner call before the card (one brain call less)
plan=['{"done":true}'];const pc0=planCalls.length,pg0=pages.length,T3=Date.now();await type('agent: what is the top story on example.com/sports right now');card=await waitCard();const cardMs=Date.now()-T3;
check('site named: the card comes before any planner call',card&&/read pages on example\.com/.test(card.text)&&planCalls.length===pc0,[planCalls.length-pc0,card&&card.text]);
await tap('once');await waitIdle();
check('…the page is read and the planner is asked only once (to finish)',pages.length===pg0+1&&/example\.com\/sports/.test(pages[pg0])&&planCalls.length===pc0+1&&/read_page/.test(planCalls[pc0].last),[pages.slice(pg0),planCalls.length-pc0]);
const st3b=await steps();check('…and the steps still show a plan',/Plan: Read example\.com first/.test(st3b),st3b);
console.log('TIMING site named: first card after',cardMs,'ms, planner calls',planCalls.length-pc0,'(before: 2)');
// 8. the planner is broken -> normal answer, no hang
plan=['sorry I cannot do json'];a0=answers.length;await type('agent: who won the game');await waitIdle();
check('broken planner falls back to a normal answer',answers.length===a0+1&&(await ans())==='final answer',await ans());
check('the fallback answer is asked without the "agent:" word',!/agent:/.test(answers[a0]||''),answers[a0]);
// 9. Driving time plug-in
a0=answers.length;await type('how long is the drive from LA to Vegas');await waitIdle();
const live=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop().querySelector('.live');return L&&!L.hidden?L.textContent:''});
check('driving: card shows miles and time',/270 miles/.test(live)&&/4 h 59 min/.test(live)&&/Los Angeles/.test(live)&&/Las Vegas/.test(live),live);
check('driving: uses OSRM, not Wolfram',osrm.length===1&&wolf.length===0,osrm.length+' '+wolf.length);
check('driving: the brain gets the route',/DRIVING ROUTE/.test(answers[a0]||''));
// 10. speed: "Try again" reuses the lookup from a moment ago
const g0=geo.length;const r0=Date.now();await pg.evaluate(()=>[...document.querySelectorAll('.bot [data-a=redo]')].pop().click());const rms=await waitIdle(r0);
check('Try again reuses the route (no new lookups)',geo.length===g0&&osrm.length===1,`${geo.length-g0} new geocodes, ${osrm.length} routes`);
check('Try again is fast (under 1.2 s)',rms<1200,rms);
console.log('TIMING try-again with cache',rms,'ms');
console.log(fails?`FAILS: ${fails}`:'FAILS: 0','errors',errs.length?errs.join(' | '):'none');
await b.close();process.exit(fails||errs.length?1:0)})();
