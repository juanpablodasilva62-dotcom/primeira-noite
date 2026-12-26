// abre o jogo e diz em segundos se ele carregou: node abriu.js
const { chromium } = require('playwright'), { ARGS } = require('./robo.js');
(async () => {
  const b = await chromium.launch({ args: ARGS }); const p = await b.newPage({ viewport: { width: 640, height: 360 } }); let e1 = null; const erros = [];
  p.on('pageerror', (e) => { erros.push(String(e.stack || e).slice(0, 700)); }); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  await p.goto('http://localhost:8765/#teste'); for (let i = 0; i < 100 && !erros.length; i++) { if (await p.evaluate(() => !!window.J)) break; await p.waitForTimeout(250); }
  console.log(await p.evaluate(() => !!window.J) ? 'ABRIU' : 'NAO ABRIU', erros.slice(0, 3)); await b.close();
})();
