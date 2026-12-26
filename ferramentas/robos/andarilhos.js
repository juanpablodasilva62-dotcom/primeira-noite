// solta gente em lugares sorteados e manda seguir só o fio até a porta: alguém fica preso? node andarilhos.js [quantos] [semente]
const { chromium } = require('playwright'), { ARGS } = require('./robo.js'); const N = +(process.argv[2] || 200), SEM = +(process.argv[3] || 1);
(async () => {
  const b = await chromium.launch({ args: ARGS }); const p = await (await b.newContext({ viewport: { width: 320, height: 200 } })).newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 60000 });
  const r = await p.evaluate(([N, SEM]) => { let s = SEM * 7919 + 13; const sorte = () => (s = s * 16807 % 2147483647) / 2147483647, P = J.P, CS = J.mundo.casas, H = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), presos = []; let chegou = 0, maior = 0, anda = 0;
    J.solto(true); J.nova(); for (let i = 0; i < 10; i++) J.atualizar(1 / 30); J.j.fase = 'folha'; J.comecaVolta(true); for (let i = 0; i < 10; i++) J.atualizar(1 / 30);
    J.chefe.K.apagado = true; J.chefe.K.est = 'apagado'; J.chefe.K.o.position.set(-60, 0, 60);
    const livra = (q) => { J.empurra(q, .32, 0); for (const c of CS) { const [A, B] = J.naCasa(q.x, q.z, c), d = Math.hypot(A, B); if (d < 5.4 && !(c === J.LARC && B > 0 && Math.abs(A) < .87)) { const k = 5.4 / (d || .01), s = Math.sin(c.t), g = Math.cos(c.t), a = A * k * 1.12, b = B * k * .92; q.x = c.x + a * g + b * s; q.z = c.z - a * s + b * g; } } };
    for (let n = 0; n < N; n++) { const q = { x: -44 + sorte() * 80, z: -58 + sorte() * 84 }; for (let k = 0; k < 8; k++) livra(q); const de = [q.x.toFixed(1), q.z.toFixed(1)].join(','); let ult = { ...q }, parado = 0, passos = 0, l = null;
      for (; passos < 1600; passos++) { P.x = q.x; P.z = q.z; if (passos % 3 === 0) l = J.rumo.pontos(J.caminho()); let i = 1; while (i < l.length - 1 && H(l[i], q) < 1) i++; const d = H(l[i], q) || 1; q.x += (l[i].x - q.x) / d * .1; q.z += (l[i].z - q.z) / d * .1; livra(q); if (H(q, J.CASA) < .9) break; if (passos % 30 === 29) { if (H(q, ult) < .5) { parado++; if (parado > 2) break; } else parado = 0; ult = { ...q }; } }
      if (H(q, J.CASA) < .9) { chegou++; maior = Math.max(maior, passos * .1); anda += passos * .1; } else presos.push(`${de} -> preso em ${q.x.toFixed(1)},${q.z.toFixed(1)} faltando ${H(q, J.CASA).toFixed(0)} m`); }
    return { chegou, presos, maior, media: anda / Math.max(1, chegou) }; }, [N, SEM]);
  console.log(`${r.chegou} de ${N} chegaram na porta; andada média ${r.media.toFixed(0)} m, a maior ${r.maior.toFixed(0)} m`); console.log(r.presos.slice(0, 14).join('\n')); console.log('ERROS', erros); await b.close();
})();
