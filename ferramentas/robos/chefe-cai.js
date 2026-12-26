// a luta do Acendedor quando você cai ou se afasta: onde ele fica, e se os seus golpes ainda valem. node chefe-cai.js
const { chromium } = require('playwright'), { ARGS } = require('./robo.js');
const FOTOS = [
  ['1-beira', () => { J.j.quem = J.chefe.K; J.chefe.K.fase2 = false; J.j.fase = 'volta'; J.pegaTeste?.(); J.comecaVolta(false); for (let i = 0; i < 90; i++) J.atualizar(1 / 60); }],
  ['2-chega', () => { J.chefe.zera(); const u = J.chefe.BEIRA, a = J.chefe.ARENA; J.P.x = a.x + (u.x - a.x) * 1.7; J.P.z = a.z + (u.z - a.z) * 1.7; J.P.yaw = Math.atan2(-(a.x - J.P.x), -(a.z - J.P.z)); for (let i = 0; i < 120; i++) J.atualizar(1 / 60); }],
  ['3-acende', () => { const u = J.chefe.BEIRA, a = J.chefe.ARENA; J.P.x = u.x; J.P.z = u.z; for (let i = 0; i < 55; i++) J.atualizar(1 / 60); }],
  ['4-atras', () => { J.P.yaw += 2.4; for (let i = 0; i < 40; i++) J.atualizar(1 / 60); }],
  ['5-cima', () => { J.cam.position.set(-1, 34, -16); J.ver = ((v) => () => { J.cam.position.set(-1, 34, -14); J.cam.lookAt(-1, 0, -21); J.r.render(J.cena, J.cam); })(); }]];
(async () => {
  const b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 60000 });
  const r = await p.evaluate(() => { const { P, j, chefe: C, luta } = J, K = C.K, d = (a, b) => +Math.hypot(a.x - b.x, a.z - b.z).toFixed(1), S = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); }, out = [], diz = (t) => out.push([t, 'est=' + K.est, 'chama=' + Math.round(K.chama), 'você-ele=' + d(P, K.o.position), 'você-arena=' + d(P, C.ARENA), 'fase=' + j.fase].join('  ')), poe = (x, z) => { P.x = x; P.z = z; P.vx = P.vz = 0; }, vive = () => { luta.L.vida = 100; };
    const bate = (n) => { for (let i = 0; i < n; i++) { vive(); const o = K.o.position; poe(o.x + 1.6, o.z); olha(o); luta.L.folego = 100; J.esquerdo(); S(30); } }, olha = (o) => { P.yaw = Math.atan2(-(o.x - P.x), -(o.z - P.z)); };
    J.nova(); S(10); j.fase = 'folha'; J.comecaVolta(true); S(10); for (const k of J.cacs) { k.apagado = true; k.est = 'apagado'; k.o.position.set(-45, 0, 25); }
    const A = C.ARENA; poe(A.x, A.z + 5); S(120); diz('cheguei'); bate(6); diz('bati 6 vezes');
    // afasta andando pra longe da luta
    const u = { x: 0, z: -1 }; for (let i = 0; i < 40; i++) { vive(); poe(P.x + u.x, P.z + u.z); S(4); } diz('fugi pra longe'); const c0 = K.chama; bate(4); diz(`bati 4 vezes nele depois de fugir (chama antes ${Math.round(c0)})`); for (let i = 0; i < 20; i++) { vive(); S(30); } diz('dez segundos depois');
    const o = K.o.position; poe(o.x + 2, o.z); S(120); bate(3); diz('de novo na luta'); luta.L.vida = 1; for (let i = 0; i < 900 && j.fase === 'volta'; i++) { luta.L.vida = Math.min(luta.L.vida, 1); luta.L.folgaT = 0; const q = K.o.position; if (d(P, q) > 3) poe(q.x + 2, q.z); S(1); } diz('caí'); S(150); diz('renasci'); const de = [+P.x.toFixed(0), +P.z.toFixed(0)]; S(180); diz('três segundos parado, renasci em ' + de);
    const ok = d(K.o.position, C.POSTO) < 1 && d(P, C.ARENA) < 10 && d(P, K.o.position) > 5; for (let i = 0; i < 5; i++) { const o = K.o.position; poe(P.x + (o.x - P.x) * .3, P.z + (o.z - P.z) * .3); S(10); } S(100); const antes = K.chama; bate(4); out.push(ok && K.chama < antes ? 'PASSOU: ele te espera na beira e os golpes valem' : 'FALHOU'); luta.L.vida = 1;
    return { out, sol: J.mundo.solidos.filter((s) => Math.hypot(s[0] + 1, s[1] + 22) < 12.5).map((s) => s.map((v) => +v.toFixed(1)).join(',')), mo: J.MOITAS.filter((m) => Math.hypot(m.x + 1, m.z + 22) < 13).map((m) => [m.x.toFixed(1), m.z.toFixed(1)].join()), pouso: [luta.POUSO.x, luta.POUSO.z] }; });
  console.log(r.out.join('\n')); await p.setViewportSize({ width: 1280, height: 720 }); for (const [n, f] of FOTOS) { await p.evaluate(f); await p.evaluate(() => J.ver()); await p.screenshot({ path: `saida/chefe-${n}.png` }); } if (process.argv[2]) console.log(r.sol.join(' | '), '\nmoitas', r.mo, 'pouso', r.pouso); console.log('ERROS', erros); await b.close();
})();
