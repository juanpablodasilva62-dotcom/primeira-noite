const { chromium } = require('playwright'), { ajuda } = require('./robo.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 600)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 180000 });
  await p.evaluate(ajuda); let n = 0; const foto = async (nome) => { await p.evaluate(() => J.ver()); await p.screenshot({ path: `nov2-${String(++n).padStart(2, '0')}-${nome}.png` }); };
  const log = [];
  await p.evaluate(() => { const J = window.J; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); }; window.dicaT = () => document.getElementById('dica').textContent; J.solto(true); J.comecarDaAbertura(); passo(5); });
  for (let q = 0; q < 6; q++) { await p.evaluate(() => passo(170)); log.push('abre ' + q + ': ' + await p.evaluate(() => J.j.fase + ' | ' + dicaT())); await foto('abre' + q); await p.evaluate(() => { J.falar(); passo(2); }); }
  const casa = await p.evaluate(() => { const L = []; passo(60); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passo(40); const t = dicaT() || document.getElementById('fala')?.textContent; if (t && L[L.length - 1] !== t) L.push(t); J.falar(); } return [J.j.fase, ...L]; }); log.push('casa: ' + casa.join(' / '));
  await p.evaluate(() => { vaiAte(J.POVO[0]); passo(5); for (let i = 0; i < 30 && J.j.treino !== 1; i++) { passo(30); fala(); } const o = J.treino.o.position; J.P.x = o.x; J.P.z = o.z + 2.4; J.P.yaw = 0; J.P.pitch = -.05; passo(20); }); await foto('mao-dia');
  await p.evaluate(() => { J.P.yaw = 2.6; passo(20); }); await foto('mao-dia2');
  // a folha
  const r = await p.evaluate(() => { const L = []; J.nova(); passo(40); J.P.x = J.FOLHA.x - 1.7; J.P.z = J.FOLHA.z + .2; J.P.yaw = Math.atan2(-(J.FOLHA.x - J.P.x), -(J.FOLHA.z - J.P.z)); passo(20); L.push(J.j.fase + ' | ' + dicaT());
    for (let i = 0; i < 3; i++) { J.agir(); passo(70); L.push('sopro ' + (i + 1) + ': ' + J.j.fase + ' | ' + dicaT()); } return L; }); log.push(...r);
  let viu = 0; for (let i = 0; i < 200; i++) { const s = await p.evaluate(() => { passo(8); if (J.conversando()) J.falar(); return [J.j.fase, J.j.vira, +(J.j.corte || 0).toFixed(2), dicaT()]; }); if (s[0] === 'vira' && s[2] > 0) { viu++; if (viu === 2 || viu === 9 || viu === 16) { log.push('corte: ' + s.join(' | ')); await foto('corte' + viu); } } if (s[0] === 'volta') { log.push('volta: ' + s[3]); await p.evaluate(() => passo(30)); await foto('volta'); break; } }
  console.log(log.join('\n')); console.log('ERROS', erros.slice(0, 3)); await b.close(); })();
