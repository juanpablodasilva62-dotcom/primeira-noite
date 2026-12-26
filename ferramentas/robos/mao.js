const { chromium } = require('playwright'), { ajuda } = require('./robo.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 600)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 180000 });
  await p.evaluate(ajuda); let n = 0; const foto = async (nome) => { await p.evaluate(() => J.ver()); await p.screenshot({ path: `mao-b-${String(++n).padStart(2, '0')}-${nome}.png` }); };
  await p.evaluate(() => { const J = window.J; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); };
    J.solto(true); J.comecar(); passo(5); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passo(40); J.falar(); } passo(20); });
  await foto('casa-saiu');
  await p.evaluate(() => { const f = J.POVO[0]; vaiAte(f); passo(5); for (let i = 0; i < 30 && J.j.treino !== 1; i++) { passo(30); fala(); } const o = J.treino.o.position; J.P.x = o.x; J.P.z = o.z + 2.4; J.P.yaw = 0; J.P.pitch = -.05; passo(20); });
  await foto('treino-parado');
  await p.evaluate(() => { J.tecla.KeyA = 1; passo(25); }); await foto('treino-anda');
  await p.evaluate(() => { J.tecla.KeyA = 0; J.P.pitch = -.6; passo(20); }); await foto('treino-baixo');
  await p.evaluate(() => { J.P.pitch = 0; J.esquerdo(); passo(5); }); await foto('treino-golpe1');
  await p.evaluate(() => { passo(5); }); await foto('treino-golpe2');
  await p.evaluate(() => { passo(8); }); await foto('treino-golpe3');
  await p.evaluate(() => { passo(120); J.P.yaw += 1.5; passo(3); }); await foto('vira-rapido');
  await p.evaluate(() => { passo(60); J.tecla.KeyW = 1; J.tecla.ShiftLeft = 1; passo(60); }); await foto('corre-dia');
  console.log('ERROS', erros.slice(0, 3), await p.evaluate(() => [J.j.fase, J.j.treino].join(' '))); await b.close(); })();
