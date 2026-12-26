const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 700, height: 800 } }); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 500)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 240000 });
  await p.evaluate(() => { const J = window.J; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); };
    J.nova(); passo(30); J.j.fase = 'folha'; J.P.x = J.FOLHA.x - 2; J.P.z = J.FOLHA.z; J.comecaVolta(true); J.j.rec = 0; passo(60); });
  await p.addStyleTag({ content: '#dica,#hud,#rumo,#meta,#luta,#olho,#medo{visibility:hidden!important}' });
  let n = 0;
  const tira = async (nome, i, est, quadros, lado = 0) => { await p.evaluate(([i, est, quadros, lado]) => { const J = window.J, ks = [...J.cacs, J.chefe.K], k = ks[i];
      J.P.x = 0; J.P.z = -20; J.P.yaw = 0; J.P.esc = true; ks.forEach((q, n) => { if (q !== k) q.o.position.set(80 + n * 5, 0, 40); });
      k.o.visible = true; k.o.position.set(0, 0, -24.5); k.ang = lado; Object.assign(k, { est, sus: 0, visto: est === 'corre' ? { x: 30, z: -24.5 } : null, e: 0, t: 0, pausa: 0 });
      for (let q = 0; q < quadros; q++) { if (est === 'corre') { k.o.position.set(0, 0, -24.5); } J.atualizar(1 / 60); }
      const o = k.o.position, c = J.cam; c.position.set(o.x + 1.2, 1.5, o.z + 3.4); c.lookAt(o.x, 1.15, o.z); c.children.forEach((x) => { x.userData.v = x.visible; x.visible = false; }); J.r.render(J.cena, c); c.children.forEach((x) => { x.visible = x.userData.v; }); return k.est; }, [i, est, quadros, lado]); await p.screenshot({ path: `masc-${String(++n).padStart(2, '0')}-${nome}.png` }); };
  for (let i = 0; i < 4; i++) { await tira(`k${i}-olha`, i, 'olha', 20); await tira(`k${i}-ronda`, i, 'ronda', 37); await tira(`k${i}-corre`, i, 'corre', 22, 1.57); }
  console.log('ERROS', erros.slice(0, 2)); await b.close(); })();
