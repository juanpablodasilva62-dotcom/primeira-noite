const { chromium } = require('playwright'), { ajuda } = require('./robo.js'); const pre = process.argv[2] || 'tr';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 600))); p.on('console', (m) => { if (m.type() === 'error') erros.push('C ' + m.text().slice(0, 300)); });
  await p.goto('http://localhost:8765/#teste'); await p.waitForTimeout(6000); if (erros.length) { console.log(erros); await b.close(); return; } await p.screenshot({ path: `${pre}-0-inicio.png` });
  await p.waitForFunction(() => window.J, null, { timeout: 100000 }).catch(() => {}); if (erros.length) { console.log(erros); await b.close(); return; }
  await p.evaluate(ajuda); const log = [];
  const r = await p.evaluate(() => { const J = window.J, L = []; window.L_ = L; window.dica = () => document.getElementById('dica').textContent; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); };
    J.solto(true); J.comecar(); passo(5); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passo(40); J.falar(); } passo(20);
    // vai até o ferreiro
    const f = J.POVO[0]; vaiAte(f); passo(5); L.push('perto ferreiro: ' + dica());
    for (let i = 0; i < 20 && J.j.treino !== 1 && J.j.pecas !== 1; i++) { passo(30); if (J.j.escolhe) L.push(' ? ' + botoes().join(' / ')); fala(); L.push(' > ' + dica()); }
    L.push('pecas=' + J.j.pecas + ' meta=' + meta() + ' dica=' + dica()); for (const q of J.PECAS) { pegaPeca(q, passo); L.push(' pegou ' + q.id + ': ' + dica() + ' | ' + meta()); } vaiAte(f); for (let i = 0; i < 40 && J.j.treino !== 1; i++) { passo(30); L.push(' > ' + dica()); if (J.conversando()) J.falar(); }
    L.push('treino=' + J.j.treino + ' meta=' + document.getElementById('meta').textContent + ' dica=' + dica() + ' hudLuta=' + !document.getElementById('luta').hidden);
    const o = J.treino.o.position; L.push('piao em ' + o.x.toFixed(1) + ',' + o.z.toFixed(1) + ' ferreiro ' + f.p.x.toFixed(1) + ',' + f.p.z.toFixed(1));
    // encosta no pião olhando pra ele
    J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; J.P.pitch = -.1; passo(10); return L; });
  console.log(r.join('\n')); await p.evaluate(() => J.ver()); await p.screenshot({ path: `${pre}-1-piao.png` });
  const r2 = await p.evaluate(() => { const L = []; const K = J.treino.K;
    J.esquerdo(); passo(14); L.push('1 golpe: chama=' + K.chama + ' est=' + K.est + ' dica=' + dica());
    return L; });
  console.log(r2.join('\n')); await p.evaluate(() => { passo(30); J.ver(); }); await p.screenshot({ path: `${pre}-2-aviso.png` });
  const r3 = await p.evaluate(() => { const L = [], K = J.treino.K; let n = 0;
    // etapa 1: mais dois golpes; aí o Ferreiro fala e o pião gira sozinho
    const perto = () => { const o = K.o.position; J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; };
    for (let i = 0; i < 2; i++) { perto(); passo(20); J.esquerdo(); passo(20); } L.push('3 golpes: etapa=' + K.etapa + ' meta=' + meta() + ' dica=' + dica()); while (K.est !== 'aviso' && n++ < 600) passo(1); L.push('girou: ' + dica()); perto(); n = 0;
    // fica parado: leva o saco
    while (K.est === 'aviso' && n++ < 600) passo(1); L.push('ficou: est=' + K.est + ' vida=' + J.luta.L.vida + ' dica=' + dica());
    perto(); J.esquerdo(); passo(20); L.push('bateu sem ter saído: etapa=' + K.etapa); n = 0; while (K.est !== 'aviso' && n++ < 600) passo(1);
    // desvia pra trás
    passo(20); J.tecla.KeyS = 1; J.pular(); J.tecla.KeyS = 0; n = 0; while (K.est === 'aviso' && n++ < 600) passo(1); L.push('desviou: est=' + K.est + ' vida=' + J.luta.L.vida + ' dist=' + J.dist(J.P, K.o.position).toFixed(2) + ' dica=' + dica());
    // volta e bate até ele pedir o golpe forte; aí segura e solta
    for (let i = 0; i < 20 && J.j.treino === 1 && !K.pediu; i++) { const o = K.o.position; J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; passo(5); J.esquerdo(); passo(40); if (K.est === 'aviso') { J.tecla.KeyS = 1; J.pular(); J.tecla.KeyS = 0; passo(120); } }
    L.push('pediu o forte: chama=' + K.chama + ' est=' + K.est + ' dica=' + dica()); { const o = K.o.position; J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; J.tecla.esq = 1; J.esquerdo(); passo(30); L.push('  armando: carga=' + J.luta.L.carga.toFixed(2) + ' pronto=' + J.luta.L.pronto); passo(18); L.push('  armando: carga=' + J.luta.L.carga.toFixed(2) + ' pronto=' + J.luta.L.pronto + ' treino=' + J.j.treino); J.tecla.esq = 0; passo(14); L.push('  soltou: forte=' + J.luta.L.forte + ' treino=' + J.j.treino); }
    L.push('fim: treino=' + J.j.treino + ' soube=' + J.j.soube + ' dica=' + dica());
    for (let i = 0; i < 8 && J.conversando(); i++) { passo(40); J.falar(); L.push('  > ' + dica()); } L.push('falta: ' + meta()); visita(3, passo); L.push('depois da Oleira: ' + meta()); visita(1, passo); passo(20); L.push('soube=' + J.j.soube + ' men=' + J.j.men + ' meta=' + document.getElementById('meta').textContent);
    return L; });
  console.log(r3.join('\n')); await p.evaluate(() => { passo(20); J.ver(); }); await p.screenshot({ path: `${pre}-3-depois.png` });
  console.log('ERROS', erros); await b.close();
})();
