// New plug-ins (drinks, trivia, rocket launches, F1, car recalls, sunrise/sunset) + Sports Live connector (injuries, odds, news).
// Everything is mocked (APIs, MCP server, AI). Run: node sportsplug.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-sportsplug'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const prompts=[],routerSys=[],calls=[],hits=[];let routerBroken=0;
const L={type:'string'};
const sportsTools=[{name:'get_live_scores',description:'Return in-progress games. Keyless, free.',inputSchema:{type:'object',properties:{sport:L,limit:{type:'integer'}}}},
 {name:'get_odds',description:'Betting lines for a league: spread, over/under, moneyline. Keyless, free.',inputSchema:{type:'object',properties:{league:L,limit:{type:'integer'}},required:['league']}},
 {name:'get_injuries',description:'Current injury report for a league, optionally one team. Keyless, free.',inputSchema:{type:'object',properties:{league:L,team:L,limit:{type:'integer'}},required:['league']}},
 {name:'get_news',description:'Latest headlines for a league. Keyless, free.',inputSchema:{type:'object',properties:{league:L,limit:{type:'integer'}},required:['league']}},
 {name:'list_sports',description:'List sport filters',inputSchema:{type:'object',properties:{}}},{name:'list_odds_leagues',description:'List leagues',inputSchema:{type:'object',properties:{}}}];
const sportsResult=(name,a)=>{const q={tool:name,league:a.league,...(a.team?{team:a.team}:{})};const extra={field_safety:{screened:true,provenance:'untrusted'},see_also:{note:'paid rail blah'},served_at_utc:'2026-11-30T13:00:00Z'};
 if(name==='get_injuries')return {query:q,count:1,results:[{team:'Los Angeles Rams',player:'Test Player',position:'TE',status:'Questionable',short_comment:'Test Player (chest) practiced Sunday.',updated_utc:'2026-11-29T23:06Z'}],...extra};
 if(name==='get_news')return {query:q,count:1,results:[{headline:'Test headline about the league',summary:'s',published_utc:'2026-11-30T13:16:51Z',url:'https://espn/test'}],...extra};
 return {query:q,count:1,results:[{event_id:'espn:1',event:'Carolina Panthers at Tampa Bay Buccaneers',start_time_utc:'2026-12-01T01:15:00.000Z',status:'scheduled',is_live:false,home_team:'Tampa Bay Buccaneers',away_team:'Carolina Panthers',home_score:0,away_score:0,odds:{provider:'DraftKings',details:'TB -3.5',spread:-3.5,over_under:43.5,home_moneyline:'-189',away_moneyline:'+159'}}],...extra};};
const J=(r,o)=>r.respond({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'content-type, mcp-protocol-version'};
 if(/sigrunner\.workers\.dev/.test(u)){ if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});
   const j=JSON.parse(r.postData()||'{}');if(!j.id)return r.respond({status:202,headers:H,body:''});
   let result={};if(j.method==='initialize')result={protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'sports',version:'1'}};
   else if(j.method==='tools/list')result={tools:sportsTools};
   else if(j.method==='tools/call'){calls.push(j.params);result={content:[{type:'text',text:JSON.stringify(sportsResult(j.params.name,j.params.arguments||{}),null,2)}]}}
   return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({jsonrpc:'2.0',id:j.id,result})});}
 if(/thecocktaildb\.com/.test(u)){hits.push('cocktail:'+u);return J(r,{drinks:[{idDrink:'11007',strDrink:'Margarita',strAlcoholic:'Alcoholic',strGlass:'Cocktail glass',strInstructions:'Rub the rim of the glass with lime, dip in salt. Shake the rest with ice and strain.',strIngredient1:'Tequila',strMeasure1:'1 1/2 oz ',strIngredient2:'Triple sec',strMeasure2:'1/2 oz ',strIngredient3:'Lime juice',strMeasure3:'1 oz ',strIngredient4:null}]})}
 if(/opentdb\.com/.test(u)){hits.push('trivia:'+u);return J(r,{response_code:0,results:[{type:'multiple',difficulty:'easy',category:'Sports',question:'Which team won Super Bowl LVI in 2022?',correct_answer:'Los Angeles Rams',incorrect_answers:['Cincinnati Bengals','Kansas City Chiefs','Tampa Bay Buccaneers']},{type:'multiple',difficulty:'easy',category:'Sports',question:'How many players are on a basketball court per team?',correct_answer:'5',incorrect_answers:['4','6','7']}]})}
 if(/thespacedevs\.com/.test(u)){hits.push('launch');return J(r,{count:2,results:[{name:'Falcon 9 Block 5 | Starlink Group 99-1',net:'2026-12-02T03:30:00Z',status:{abbrev:'Go'},pad:{name:'SLC-4E',location:{name:'Vandenberg SFB, CA, USA'}}},{name:'Starship | Flight 15',net:'2026-12-10T13:00:00Z',status:{abbrev:'TBC'},pad:{name:'Orbital Launch Mount A',location:{name:'Starbase, TX, USA'}}}]})}
 if(/jolpi\.ca/.test(u)){hits.push('f1:'+u);if(/last\/results/.test(u))return J(r,{MRData:{RaceTable:{Races:[{raceName:'Test Grand Prix',date:'2026-11-29',Results:[{position:'1',Driver:{givenName:'Lando',familyName:'Norris'},Constructor:{name:'McLaren'}},{position:'2',Driver:{givenName:'Max',familyName:'Verstappen'},Constructor:{name:'Red Bull'}}]}]}}});
   if(/driverStandings/.test(u))return J(r,{MRData:{StandingsTable:{StandingsLists:[{season:'2026',round:'23',DriverStandings:[{position:'1',points:'400',Driver:{familyName:'Norris'}},{position:'2',points:'390',Driver:{familyName:'Verstappen'}}]}]}}});
   return J(r,{MRData:{RaceTable:{Races:[{raceName:'Abu Dhabi Grand Prix',date:'2026-12-06',time:'13:00:00Z',Circuit:{Location:{locality:'Yas Marina',country:'UAE'}}}]}}})}
 if(/api\.nhtsa\.gov/.test(u)){hits.push('nhtsa:'+u);return r.respond({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({Count:1,results:[{ReportReceivedDate:'15/03/2021',Component:'FUEL SYSTEM',Summary:'The fuel pump may fail, causing the engine to stall.',Remedy:'Dealers will replace the fuel pump for free.'}]})}).catch(()=>{})}
 if(/geocoding-api\.open-meteo\.com/.test(u))return J(r,{results:[{name:'Los Angeles',latitude:34.05,longitude:-118.24,admin1:'California',country_code:'US',population:3900000}]});
 if(/api\.open-meteo\.com\/v1\/forecast/.test(u)&&/sunrise/.test(u)){hits.push('sun:'+u);return J(r,{daily:{time:['2026-11-30','2026-12-01'],sunrise:['2026-11-30T06:39','2026-12-01T06:40'],sunset:['2026-11-30T16:43','2026-12-01T16:43'],daylight_duration:[36240,36180]}})}
 if(/pollinations/.test(u)&&r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn\.com|wttr|open-meteo/.test(u))return r.respond({status:404,headers:{'access-control-allow-origin':'*'},body:''});
 if(/pollinations/.test(u)&&r.method()==='POST'){const HH={'access-control-allow-origin':'*'};const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/decide which of the user's tools/.test(sys)){routerSys.push(sys);if(routerBroken)return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:'data: {"error":{"message":"upstream error"}}\n\n'});
     const id=n=>(sys.match(new RegExp('\\d+\\. (c:[^ ]+:'+n+')'))||[])[1];let c=[];
     if(/injur/i.test(last)&&id('get_injuries'))c=[{id:id('get_injuries'),args:{league:'nfl',team:'rams'}}];
     if(/odds|spread/i.test(last)&&id('get_odds'))c=[{id:id('get_odds'),args:{league:'nfl'}}];
     return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse(JSON.stringify({calls:c}))})}
   if(/long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('{"add":[]}')});
   prompts.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:HH,body:sse('ok answer')})}
 r.continue()});
// an existing OMEGA user from before this update: old plug-in list, nothing "seen" yet
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,1500));
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.plugins={on:['dictionary','recipes','music'],custom:[],conn:[]};localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4500));
const ask=async q=>{const k=prompts.length,t0=Date.now();await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
 await new Promise(r=>setTimeout(r,400));
 while(Date.now()-t0<90000){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))break;await new Promise(r=>setTimeout(r,150))}
 return prompts.slice(k).join('\n')};
const card=()=>pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L.querySelector('.live');return c&&!c.hidden?c.textContent:''});
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x?' '+String(x).slice(0,220):''));if(!ok)fails++};
// plug-in sheet
await pg.evaluate(()=>document.querySelector('#openPlug').click());await new Promise(r=>setTimeout(r,300));
const rows=await pg.evaluate(()=>[...document.querySelectorAll('#plugMine .plugrow')].filter(r=>r.querySelector('input[data-plug]')).map(r=>r.querySelector('b').textContent+'='+(r.querySelector('input[data-plug]').checked?'Added ✓':'off')));
check('new plug-ins show in the sheet, already added',['Drinks','Trivia','Rocket launches','Formula 1','Car recalls','Sunrise and sunset'].every(n=>rows.includes(n+'=Added ✓')),rows.join(', '));
check('plug-ins you never added stay off (they wait under "Add more")',!rows.some(r=>/^Books=/.test(r))&&await pg.evaluate(()=>!!document.querySelector('#plugCatalog button[data-plug="books"]')),rows.join(', '));
const cat=await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .ptx b')].map(x=>x.textContent));
check('catalog shows Sports Live',cat.includes('Sports Live'),cat.join(', '));
await pg.evaluate(()=>[...document.querySelectorAll('#connCatalog .plugrow')].find(r=>r.querySelector('b').textContent==='Sports Live').querySelector('button').click());
let m='';for(let i=0;i<40;i++){m=await pg.evaluate(()=>document.querySelector('#connMsg').textContent);if(/✅|Couldn/.test(m))break;await new Promise(r=>setTimeout(r,250))}check('connect Sports Live',/✅/.test(m),m);
await pg.evaluate(()=>{document.querySelector('#plugSheet').scrollTop=0});await pg.screenshot({path:require('os').tmpdir()+'/sportsplug-sheet.png'});
await pg.evaluate(()=>document.querySelector('#plugSheet [data-close]').click());
// plug-ins
let pr=await ask('how do i make a margarita');
check('drinks: recipe sent to the brain',/DRINK RECIPE[\s\S]*Margarita[\s\S]*1 1\/2 oz Tequila/.test(pr),pr.slice(0,200));
check('drinks: card shows',/🍹 Margarita \(Alcoholic, Cocktail glass\)\nYou need: 1 1\/2 oz Tequila, 1\/2 oz Triple sec, 1 oz Lime juice/.test(await card()),await card());
pr=await ask('quiz me on sports trivia');
check('trivia: sports category asked',hits.some(h=>/opentdb.*category=21/.test(h)),hits.filter(h=>/trivia/.test(h)).join());
check('trivia: questions + one-at-a-time rule',/TRIVIA QUESTIONS[\s\S]*ONE AT A TIME[\s\S]*Super Bowl LVI[\s\S]*ANSWER: Los Angeles Rams/.test(pr),pr.slice(0,200));
pr=await ask('when is the next spacex launch?');
check('launches: list sent',/UPCOMING ROCKET LAUNCHES[\s\S]*Starlink Group 99-1[\s\S]*Vandenberg/.test(pr),pr.slice(0,200));
check('launches: card with status',/🚀 Next rocket launches[\s\S]*go for launch[\s\S]*date not confirmed/.test(await card()),await card());
pr=await ask('who won the last f1 race?');
check('F1: results + standings + next race',/FORMULA 1[\s\S]*Test Grand Prix[\s\S]*Lando Norris \(McLaren\)[\s\S]*Next race: Abu Dhabi Grand Prix[\s\S]*Norris 400 pts/.test(pr),pr.slice(0,300));
pr=await ask('are there any recalls on my 2019 honda civic');
check('recalls: asked NHTSA with year/make/model',hits.some(h=>/make=honda&model=civic&modelYear=2019/i.test(h)),hits.filter(h=>/nhtsa/.test(h)).join());
check('recalls: card',/🚗 Recalls for the 2019 honda civic \(NHTSA\): 1 found[\s\S]*FUEL SYSTEM[\s\S]*replace the fuel pump/i.test(await card()),await card());
pr=await ask('what time is sunset today');
check('sunset: answer has times',/SUNRISE AND SUNSET[\s\S]*sunrise 6:39 AM, sunset 4:43 PM[\s\S]*Golden hour starts about 3:43 PM[\s\S]*10h 4m/.test(pr),pr.slice(0,300));
// no false alarms
const h0=hits.length;await ask('tell me a joke about my day');await ask('i bought a new honda last year');await ask('the sun is so bright');
check('plain chat does not call the new plug-ins',hits.length===h0,hits.slice(h0).join());
// Sports Live connector
let k0=calls.length;pr=await ask('any injuries on the rams?');
check('injuries: Sports Live called',calls.slice(k0).some(c=>c.name==='get_injuries'&&c.arguments.team==='rams'),JSON.stringify(calls.slice(k0)));
check('injuries: data sent, noise trimmed',/SPORTS LIVE CONNECTOR[\s\S]*Test Player/.test(pr)&&!/paid rail|field_safety|provenance/.test(pr),pr.slice(0,300));
check('injuries: card',/🩹 Injury report — rams[\s\S]*Test Player \(TE\) — Questionable: Test Player \(chest\) practiced Sunday\./.test(await card()),await card());
check('helper tools hidden from the brain',!routerSys.some(s=>/list_sports|list_odds_leagues/.test(s)));
k0=calls.length;await ask('what is the spread for the nfl game tonight');
check('odds: card with line, O/U and moneyline',/Odds[\s\S]*Carolina Panthers at Tampa Bay Buccaneers[\s\S]*line TB -3\.5, O\/U 43\.5, ML \+159\/-189/.test(await card()),await card());
const n0=routerSys.length;await ask('spread butter on toast, how?');
check('"spread butter" does not force Sports Live',!routerSys.slice(n0).some(s=>/clearly asks for: Sports Live/.test(s)));
routerBroken=1;k0=calls.length;await ask('is anyone on the lakers injured');
let g=calls.slice(k0).find(c=>c.name);check('broken brain: still goes straight to Sports Live injuries',g&&g.name==='get_injuries'&&g.arguments.league==='nba'&&g.arguments.team==='lakers',JSON.stringify(g));
k0=calls.length;await ask('latest nfl news');g=calls.slice(k0).find(c=>c.name);
check('broken brain: league news',g&&g.name==='get_news'&&g.arguments.league==='nfl',JSON.stringify(g));
routerBroken=0;
const caps=await (async()=>{await ask('what can you do');return pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().innerText)})();
check('"what can you do" mentions the new plug-ins and Sports Live',/drinks/.test(caps)&&/trivia/.test(caps)&&/Formula 1/.test(caps)&&/Sports Live/.test(caps),caps.slice(0,300));
check('reload keeps the list (no duplicates)',await pg.evaluate(()=>{const o=JSON.parse(localStorage.getItem('omega.settings')).plugins.on;return o.length===new Set(o).size&&o.includes('sun')}));
console.log('FAILS:',fails,'errors',errs.length?errs.join(' | '):'none');await b.close();process.exit(fails?1:0)})();
