const p=require('puppeteer-core');
const Q=[
["what time is it","time"],["what time is it in tokyo","time"],["whats the time in compton","time"],["what time does the rams game start","sports"],["what day does gta 6 come out","web"],
["what day is it","time"],["what's today's date","time"],["all the time at work my boss yells","-"],["best time in vegas last week","-"],["time in london","time"],
["what's the weather","weather"],["weather near me","weather"],["weather for tomorrow","weather"],["is it gonna rain this weekend in LA","weather"],["whats the weather in san diego like","weather"],
["how hot is it in phoenix right now","weather"],["bitcoin price","crypto"],["how much is eth worth","crypto"],["100 dollars to pesos","currency"],["I'll try in php later","-"],
["convert 50 eur to usd","currency"],["latest news","news"],["what's going on with gta 6 news","news"],["who won the lakers game","sports"],["who is the ceo of tesla","web"],
["read this https://example.com.","read"],["hi","-"],["yo whats up","-"],["write me a poem about LA","-"],["make me a snake game","-"],["tell me a joke","-"],["what is photosynthesis","web"],
["did the rams win","sports"],["apple stock price","stocks"],["how is the market today","stocks"],["did the lakers win last night","sports"],["when do the rams play next","sports"],["la kings game tonight","sports"],["chiefs record","sports"],["$NVDA stock","stocks"],["thanks bro","-"],
];
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
const pg=await b.newPage();await pg.goto(process.argv[2]);await new Promise(r=>setTimeout(r,1500));
const r=await pg.evaluate(Q=>Q.map(([q,want])=>{const got=window.OMEGA.decideTools(q).map(t=>t[0]).join('+')||'-';const ok=want.split('|').some(w=>got===w);return (ok?'ok  ':'BAD ')+q+' -> '+got+(ok?'':' (want '+want+')')+(got.includes('weather')?' place='+window.OMEGA.placeFrom(q):'')}),Q);
console.log(r.join('\n'));await b.close()})();
