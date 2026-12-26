const { chromium } = require('playwright'), { ajuda } = require('./robo.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' });
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 500)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 100000 }).catch(() => {}); if (erros.length) { console.log(erros); await b.close(); return; }
  await p.touchscreen.tap(900, 300); await p.evaluate(ajuda);
  await p.evaluate(() => { window.dica = () => document.getElementById('dica').textContent; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); }; J.solto(true); J.comecar(); passo(5); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passo(40); J.falar(); } passo(20); vaiAte(J.POVO[0]); for (let i = 0; i < 20 && J.j.treino !== 1 && J.j.pecas !== 1; i++) { passo(30); fala(); } pecas(passo); const o = J.treino.o.position; J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; J.P.pitch = -.1; passo(10); });
  await p.touchscreen.tap(900, 300); await p.evaluate(() => passo(3));
  const est = () => p.evaluate(() => ({ treino: J.j.treino, classe: document.body.className, bater: !document.getElementById('bater').hidden && getComputedStyle(document.getElementById('bater')).display !== 'none', mov: !document.getElementById('mov').hidden, dica: dica(), chama: J.treino.K.chama, est: J.treino.K.est, vida: J.luta.L.vida }));
  console.log('no treino:', JSON.stringify(await est()));
  await p.evaluate(() => J.ver()); await p.screenshot({ path: 'tq-1.png' });
  const r = await p.evaluate(() => { const q = document.getElementById('bater').getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  await p.touchscreen.tap(r[0], r[1]); await p.evaluate(() => passo(14)); console.log('tocou em Bater:', JSON.stringify(await est()));
  await p.evaluate(() => { passo(20); J.ver(); }); await p.screenshot({ path: 'tq-2.png' });
  console.log('ERROS', erros); await b.close();
})();
