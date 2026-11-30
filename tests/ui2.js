const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',userDataDir:'/tmp/chrome-profile-omega',protocolTimeout:900000,args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.emulate({viewport:{width:440,height:956,isMobile:true,hasTouch:true,deviceScaleFactor:1},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
await pg.goto(process.argv[2]);await pg.waitForSelector('.sugg',{timeout:180000});
let pass=0,n=0;const ok=(name,c)=>{n++;if(c)pass++;console.log((c?'PASS ':'FAIL ')+name)};
const idle=async ms=>{const t0=Date.now();while(Date.now()-t0<ms){if(!(await pg.evaluate(()=>document.querySelector('#send').getAttribute('aria-label')!=='Send')))return true;await new Promise(r=>setTimeout(r,500))}return false};
const say=async q=>{await pg.evaluate(q=>{const t=document.querySelector('#input');t.value=q;t.dispatchEvent(new Event('input'));document.querySelector('#send').click()},q);await new Promise(r=>setTimeout(r,1500));await idle(400000)};
// 1 attach only -> send enabled
const el=await pg.$('#fileIn');await el.uploadFile(require('path').join(__dirname,'media')+'/'+'clip.mp4');await new Promise(r=>setTimeout(r,3000));
ok('send button works with just a video attached',await pg.evaluate(()=>!document.querySelector('#send').disabled));
await pg.evaluate(()=>document.querySelector('[data-rm]')&&document.querySelector('[data-rm]').click());
// 2 edit an older message
await say('what is 12 times 12');await say('what is 5 plus 5');await say('what is 2 times 3');
const before=await pg.evaluate(()=>document.querySelectorAll('.msg.user').length);
await pg.evaluate(()=>document.querySelectorAll('.msg.user .edit')[1].click());
const st=await pg.evaluate(()=>({users:document.querySelectorAll('.msg.user').length,box:document.querySelector('#input').value}));
ok('editing the 2nd message puts it back in the box',st.box==='what is 5 plus 5');
ok('editing removes it and everything after',st.users===1&&before===3);
await say('what is 9 times 9');
const ans=await pg.evaluate(()=>[...document.querySelectorAll('.bot .ans')].map(x=>x.innerText));
ok('chat continues after edit',ans.length===2&&/81/.test(ans[1]));
// 3 video edit card + save button visible
await el.uploadFile(require('path').join(__dirname,'media')+'/'+'vert.mp4');await new Promise(r=>setTimeout(r,3000));await say('make it black and white');
const v=await pg.evaluate(()=>{const c=[...document.querySelectorAll('.vidcard')].pop();if(!c)return null;const r=c.getBoundingClientRect(),s=c.querySelector('.vsave').getBoundingClientRect();return{w:r.width,save:s.width>40&&s.height>30,vw:innerWidth}});
ok('edited video card fits the phone and has a Save button',v&&v.w<=v.vw&&v.save);
await pg.screenshot({path:'/tmp/ui2_phone.png'});
// 4 memory switch + auto memory
await pg.evaluate(()=>document.querySelector('#openMem').click());await new Promise(r=>setTimeout(r,500));
ok('auto-memory switch shows in Memory',await pg.evaluate(()=>!!document.querySelector('#autoMem')&&document.querySelector('#autoMem').checked));
await pg.evaluate(()=>document.querySelector('[data-close]').click());
console.log(`UI2 ${pass}/${n}`,'errors:',errs.join('|')||'none');await b.close()})();
