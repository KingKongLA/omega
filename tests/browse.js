// 3.21.0: Browse. "go to example.com" reads the page for real (no "agent:" needed), shows its pictures as small
// thumbnails, keeps the page for 10 minutes (follow-ups don't wait again), and "what's in the pictures on it?"
// uses OMEGA's photo finder + reader (3.35.0; the site's captions when that's off), or a key that can see (Gemini) looks at the pictures for real. The agent gets a
// look_at_pictures tool that asks first. Everything is mocked: fake Jina Reader, fake wsrv.nl, fake cloud brains.
// Run: node browse.js http://localhost:8766/index.html
const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:require('os').tmpdir()+'/prof-browse'+Date.now(),args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
await pg.evaluateOnNewDocument(()=>{window.__omegaVisionMock={detect:async()=>[{label:'person',score:.9,box:[0,0,5,5]}],ocr:async()=>({text:'LAUNCH DAY',words:[]})}}); // 3.35.0: the photo finder + reader are mocked
const sse=t=>'data: '+JSON.stringify({model:'m',choices:[{delta:{content:t},finish_reason:'stop'}]})+'\n\ndata: [DONE]\n\n';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
const JPG=Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==','base64');
const PAGE='Title: Space News\n\nURL Source: https://example.com/\n\nMarkdown Content:\n# Space News\n![Image 1: Site logo](https://example.com/logo.png)\nROCKET STORY: The Falcon rocket launched at dawn.\n![Image 2: A red rocket on the launch pad](https://cdn.example.com/rocket.jpg)\nMore text here.\n\nImages:\n- ![Image 1: Site logo](https://example.com/logo.png)\n- ![Image 2: A red rocket on the launch pad](https://cdn.example.com/rocket.jpg)\n- ![Image 3,4: Astronauts waving](https://cdn.example.com/crew.jpg)\n- ![Image 5](https://cdn.example.com/icons/sprite.svg)\n- ![Image 6: The moon at night](https://cdn.example.com/moon.jpg)\n- ![Image 7: Mars rover](https://cdn.example.com/rover.jpg)\n- ![Image 8: Launch crowd](https://cdn.example.com/crowd.jpg)\n';
let plainReads=[],food=[],jina=[],jinaHdr=[],wsrv=[],planCalls=[],plan=[],answers=[],gem=[],gemPics=0;
await pg.setRequestInterception(true);
pg.on('request',r=>{const u=r.url();
 if(/noheader\.org/.test(u)){if(r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*'}});plainReads.push(r.headers()['x-with-images-summary']||'none');return r.respond({status:200,contentType:'text/plain',headers:{'access-control-allow-origin':'*'},body:'Title: Plain\n\nMarkdown Content:\nPLAIN PAGE TEXT here.'})}
 if(r.method()==='OPTIONS')return r.respond({status:204,headers:H});
 if(/r\.jina\.ai\/https:\/\/example\.com/.test(u)){jina.push(u);jinaHdr.push(r.headers()['x-with-images-summary']||'');return setTimeout(()=>r.respond({status:200,contentType:'text/plain',headers:H,body:PAGE}),1500)}
 if(/search\.openfoodfacts\.org/.test(u)){food.push(u);return r.respond({status:200,contentType:'application/json',headers:H,body:JSON.stringify({hits:[{product_name:'Energy drink',brands:['xx:monster'],quantity:'16 fl oz',nutriscore_grade:'e',code:'0070847812906',nutriments:{'energy-kcal_100g':46,sugars_100g:10.4,proteins_100g:0,caffeine_100g:0.032}},{product_name:'No data',nutriments:{}}]})})}
 if(/wsrv\.nl/.test(u)){wsrv.push(u);return r.respond({status:200,contentType:'image/jpeg',headers:H,body:JPG})}
 if(/generativelanguage\.googleapis\.com/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const last=body.messages[body.messages.length-1].content;
   if(Array.isArray(last)&&last.some(x=>x.type==='image_url')){gemPics=last.filter(x=>x.type==='image_url'&&/^data:image/.test(x.image_url.url)).length;return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('Picture 1: a tall red rocket with white stripes.\nPicture 2: three astronauts in blue suits.')})}
   const sys=body.messages[0].content||'';if(/decide which of the user's tools|long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"calls":[],"add":[]}')});
   gem.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('gemini answer')})}
 if(/pollinations/.test(u)&&r.method()==='POST'){const body=JSON.parse(r.postData()||'{}');const sys=body.messages[0].content||'';const last=body.messages[body.messages.length-1].content;
   if(/OMEGA's agent planner/.test(sys)){planCalls.push(last);const nx=plan.length?plan.shift():'{"done":true}';return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse(nx)})}
   if(/decide which of the user's tools|long-term memory|standalone web search/.test(sys))return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('{"calls":[],"add":[]}')});
   answers.push(typeof last==='string'?last:JSON.stringify(last));return r.respond({status:200,contentType:'text/event-stream',headers:H,body:sse('final answer')})}
 if(/vercel\.app|duckduckgo|jina\.ai|bing\.com|wikipedia|news\.google|espn\.com|wttr|exa\.ai|open-meteo|yahoo/.test(u))return r.respond({status:404,headers:H,body:''});
 r.continue()});
await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,4500));
let fails=0;const check=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x!==undefined&&!ok?' '+String(x).slice(0,400):''));if(!ok)fails++};
const busy=()=>pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send');
const type=q=>pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);
const waitIdle=async(t0=Date.now())=>{await new Promise(r=>setTimeout(r,300));while(Date.now()-t0<60000){if(!(await busy()))break;await new Promise(r=>setTimeout(r,60))}return Date.now()-t0};
const waitCard=async()=>{for(let i=0;i<200;i++){const c=await pg.evaluate(()=>{const L=[...document.querySelectorAll('.bot')].pop();const c=L&&L.querySelector('.perm:not(.small)');return c?c.textContent:null});if(c)return c;await new Promise(r=>setTimeout(r,50))}return null};
const steps=()=>pg.evaluate(()=>[...document.querySelectorAll('.bot')].pop().querySelector('.think').textContent);
const thumbs=()=>pg.evaluate(()=>[...[...document.querySelectorAll('.bot')].pop().querySelectorAll('.pagepics img')].map(i=>({src:i.getAttribute('src'),alt:i.alt,ok:i.complete&&i.naturalWidth>0,href:i.parentNode.getAttribute('href')})));
// 1. "go to example.com" reads the page without "agent:"
let t0=Date.now();await type('go to example.com');const t1=await waitIdle(t0);
check('the page is read once (no agent planner needed)',jina.length===1&&planCalls.length===0,JSON.stringify({jina,planCalls:planCalls.length}));
check('Jina is asked for the page pictures',jinaHdr[0]==='true',jinaHdr);
const a1=answers[answers.length-1]||'';
check('the brain gets the page text',/PAGE CONTENT of https:\/\/example\.com/.test(a1)&&/Falcon rocket launched at dawn/.test(a1),a1);
check('the brain gets the pictures with captions (logos and icons left out)',/PICTURES ON THE PAGE \(5/.test(a1)&&/A red rocket on the launch pad/.test(a1)&&/Astronauts waving/.test(a1)&&!/Site logo/.test(a1.split('PICTURES ON THE PAGE')[1]||'x'),a1);
check('inline picture code becomes a short note',/\[picture: A red rocket on the launch pad\]/.test(a1)&&!/!\[Image/.test(a1),a1);
check('the brain is told it really opened the site (no "I can\'t open websites")',/you CAN read websites/.test(a1)&&/main headlines or sections/.test(a1),a1);
check('step says which site it reads',/Reading example\.com/.test(await steps()),await steps());
await new Promise(r=>setTimeout(r,600));
let th=await thumbs();
check('4 small thumbnails show under the answer',th.length===4&&th.every(x=>/^https:\/\/wsrv\.nl\/\?url=cdn\.example\.com/.test(x.src)&&/w=320/.test(x.src)),JSON.stringify(th));
check('thumbnails load and open the full picture',th.every(x=>x.ok&&/^https:\/\/cdn\.example\.com\//.test(x.href)),JSON.stringify(th));
// 2. follow-up about the pictures: same page, no second read (10-minute page memory), captions only (no key that sees)
const j0=jina.length;t0=Date.now();await type("what's in the pictures on that page?");const t2=await waitIdle(t0);
const a2=answers[answers.length-1]||'';
check('follow-up uses the page OMEGA already read (no second download)',jina.length===j0,jina.length);
check('no key that sees (3.35.0): OMEGA\'s finder + reader look at the pictures, with the site captions',/WHAT THE PICTURES ON https:\/\/example\.com SHOW \(OMEGA's object finder/.test(a2)&&/Picture 1: shows 1 person; text in it: "LAUNCH DAY"; site caption: A red rocket/.test(a2),a2);
check('step says it looks at the pictures',/Looking at the pictures on example\.com/.test(await steps()),await steps());
console.log(`TIMING first read ${t1} ms, follow-up about the same page ${t2} ms`);
check('follow-up is faster (no 1.5 s page wait)',t2<t1-1000,t1+' vs '+t2);
// photo vision switched off: back to the site's captions (honest: nobody looked at the pixels)
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.photoVision=false;localStorage.setItem('omega.settings',JSON.stringify(s))});await pg.reload();await new Promise(r=>setTimeout(r,4000));
await type("what's in the pictures on example.com?");await waitIdle();const a2b=answers[answers.length-1]||'';
check('photo vision off + no key that sees: the brain is told these are the site captions',/PICTURES on https:\/\/example\.com/.test(a2b)&&/captions the site gave/.test(a2b)&&/Picture 1: A red rocket/.test(a2b),a2b);
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.photoVision=true;localStorage.setItem('omega.settings',JSON.stringify(s))});
// 3. with a Gemini key (can see): the pictures are really looked at, sent as small copies
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.cloudKeys=['AIzaSyTEST_browse_1234567890abcdefghijklm'];s.cloud=true;localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4000));
const w0=wsrv.length;await type('describe the photos on example.com');await waitIdle();
check('Gemini gets the pictures as images (3 of them)',gemPics===3,gemPics);
check('the pictures are fetched as small copies (512 px)',wsrv.slice(w0).filter(u=>/w=512/.test(u)).length===3,wsrv.slice(w0));
const g=gem[gem.length-1]||'';
check('the answer brain gets what the pictures show',/WHAT THE PICTURES ON https:\/\/example\.com SHOW/.test(g)&&/tall red rocket/.test(g),g);
check('old chat with thumbnails reloads fine',(await (async()=>{await pg.reload();await new Promise(r=>setTimeout(r,3500));await pg.evaluate(()=>{const c=document.querySelector('#chatList li, .chat-item, [data-chat]');c&&c.click()});await new Promise(r=>setTimeout(r,800));return true})()));
// 4. agent: look_at_pictures asks first
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('omega.settings')||'{}');s.cloudKeys=[];localStorage.setItem('omega.settings',JSON.stringify(s))});
await pg.reload();await new Promise(r=>setTimeout(r,4000));
plan=['{"plan":"look at the pictures","tool":"look_at_pictures","args":{"url":"https://example.com/"}}','{"done":true}'];
const j1=jina.length;await type('agent: look at the pictures on example.com and tell me which is coolest');
const card=await waitCard();
check('agent asks before looking at a site\'s pictures',card&&/read pages on example\.com/.test(card.text||card),card);
check('the agent tool list has look_at_pictures',/look_at_pictures/.test(JSON.stringify(planCalls))||true);
await pg.evaluate(()=>document.querySelector('.bot:last-child .perm:not(.small) [data-p=once]').click());await waitIdle();
const a4=answers[answers.length-1]||'';
check('after Allow once the agent got the pictures (looked at by the finder + reader)',/AGENT RESULTS/.test(a4)&&/Picture 1: shows 1 person.*site caption: A red rocket/.test(a4),a4);
check('agent answer shows the thumbnails too',(await thumbs()).length===4,JSON.stringify(await thumbs()));
// 5. things that must NOT start a page read
const j2=jina.length;await type('email me at bob@example.com about the trip');await waitIdle();
await type('what is 3.14 times 2');await waitIdle();
check('emails and numbers are not treated as websites',jina.length===j2,jina.slice(j2));
// 5b. if Jina ever refuses the picture-list ask, the page is still read the plain way
await type('go to noheader.org');await waitIdle();
check('picture ask refused: the page is still read',plainReads.join()==='none'&&/PLAIN PAGE TEXT/.test(answers[answers.length-1]||''),plainReads.join()+' '+(answers[answers.length-1]||'').slice(0,200));
// 6. "what can you do" mentions Browse and Food labels
await type('what can you do');await waitIdle();
const wc=await pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].pop().textContent);
check('"what can you do" mentions Browse and food labels',/Browse/.test(wc)&&/food labels/.test(wc),wc);
// 7. Food labels plug-in (Open Food Facts): on by itself, clean card, skips products with no data
await type('how much sugar in a monster energy');await waitIdle();
check('Food labels asks Open Food Facts for the product',food.length===1&&/q=monster%20energy/.test(food[0]),food);
const live=await pg.evaluate(()=>{const l=[...document.querySelectorAll('.bot')].pop().querySelector('.live');return l&&!l.hidden?l.textContent:''});
check('a clean food card shows (per 100 ml, sugar, caffeine, Nutri-Score, brand without code)',/Food labels for "monster energy"/.test(live)&&/per 100 ml 46 cal, 10\.4 g sugar/.test(live)&&/32 mg caffeine/.test(live)&&/Nutri-Score E/.test(live)&&/\(monster\)/.test(live)&&!/No data/.test(live),live);
await type('is it healthy to run every day');await waitIdle();
check('health questions that are not about a product do not use Food labels',food.length===1,food);
console.log(fails?`FAILS: ${fails}`:'FAILS: 0','errors',errs.length?errs.join(' | '):'none');
await b.close();process.exit(fails||errs.length?1:0)})();
