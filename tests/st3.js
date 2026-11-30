const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});const pg=await b.newPage();
await pg.goto('http://localhost:8766/index.html?nocloud');await new Promise(r=>setTimeout(r,3000));
const r=await pg.evaluate(async()=>{const g=await import('./games.js?v='+OMEGA.version);const out={};for(const k of ['play snake','play flappy bird','play pong','play breakout','play tic tac toe']){const game=g.findGame(k);out[k]=await OMEGA.selfTest(game.make())}return out});
console.log(JSON.stringify(r,null,0));await b.close()})();
