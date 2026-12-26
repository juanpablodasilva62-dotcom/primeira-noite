const { chromium } = require('playwright'), { ajuda } = require('./robo.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 700)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 180000 });
  const foto = async (n) => { await p.evaluate(() => { J.ver(); }); await p.screenshot({ path: 'men-' + n + '.png' }); };
  const E = (f, a) => p.evaluate(f, a);
  const L = (...a) => console.log(...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
  await p.evaluate(ajuda); await E(() => { const J = window.J; window.passo = (n, f) => { for (let i = 0; i < n; i++) { f && f(i); J.atualizar(1 / 60); } }; window.olha = (o) => { J.P.yaw = Math.atan2(-(o.x - J.P.x), -(o.z - J.P.z)); };
    window.txt = () => document.getElementById('dica').textContent; window.meta = () => document.getElementById('meta').textContent; window.falas = []; let ant = '';
    window.passoF = (n) => { for (let i = 0; i < n; i++) { J.atualizar(1 / 60); const t = txt(); if (t && t !== ant) falas.push(t); ant = t; } };
    window.pula = (max = 40) => { for (let i = 0; i < max && txt(); i++) { passoF(30); J.falar(); } };
    window.cinzas = () => J.j.brancos; });
  // abertura
  await E(() => { J.comecar(); passoF(5); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passoF(40); J.falar(); } }); L('abertura:', await E(() => falas.splice(0)), await E(() => J.j.fase));
  await E(() => { vizinhos(passoF, true); });
  L('depois do ferreiro:', await E(() => ({ soube: J.j.soube, men: J.j.men, meta: meta(), falas: falas.splice(0) })));
  await E(() => { J.P.x = J.LARC.x + 1; J.P.z = J.LARC.z + 1; passoF(300); }); L('em casa SEM a cena:', await E(() => ({ fase: J.j.fase, men: J.j.men, dica: falas.splice(0), meta: meta(), ela: [J.MENINA.p.x.toFixed(1), J.MENINA.p.z.toFixed(1)] })));
  await E(() => { const m = J.MENINA.p; J.P.x = m.x + 4.5; J.P.z = m.z + 3; olha(m); J.P.pitch = -.1; passoF(5); }); await foto('espera');
  await E(() => { const m = J.MENINA.p; J.P.x = m.x - 1.6; J.P.z = m.z + 2.2; olha(m); J.P.pitch = -.2; passoF(30); }); L('chegou nela:', await E(() => ({ men: J.j.men, falas: falas.splice(0) })));
  await E(() => { for (let i = 0; i < 20 && J.j.men < 4; i++) { passoF(40); J.falar(); } passoF(100); olha(J.MENINA.p); }); await foto('luz'); L('luz acesa:', await E(() => ({ men: J.j.men, luz: J.j.luzM.toFixed(2), falas: falas.splice(0) })));
  await E(() => { for (let i = 0; i < 20 && J.j.men < 5; i++) { passoF(40); J.falar(); } passoF(10); }); L('vez de soprar:', await E(() => ({ men: J.j.men, dica: txt(), botao: document.getElementById('sopra').textContent, escondido: document.getElementById('sopra').hidden, carga: document.getElementById('carga').textContent, falas: falas.splice(0) })));
  await E(() => { J.P.x += 30; passoF(10); }); L('tentou fugir no meio:', await E(() => ({ dist: J.dist(J.MENINA.p, J.P).toFixed(1), fase: J.j.fase })));
  await E(() => { olha(J.MENINA.p); J.agir(); passoF(30); }); await foto('ar'); L('soprou:', await E(() => ({ men: J.j.men, brancos: J.j.brancos, clarao: document.getElementById('clarao').style.opacity, cacs: J.cacs.map((k) => k.est), fase: J.j.fase })));
  await E(() => { for (let i = 0; i < 40 && J.j.men < 7; i++) { passoF(40); J.falar(); } passoF(30); }); L('fim da cena:', await E(() => ({ men: J.j.men, meta: meta(), falas: falas.splice(0) })));
  await E(() => { passoF(60); J.agir(); passoF(20); }); L('sopro sozinho:', await E(() => ({ dica: txt(), brancos: J.j.brancos, botao: document.getElementById('sopra').textContent, cacs: J.cacs.map((k) => k.est) })));
  await E(() => { passoF(400); }); L('ela voltou:', await E(() => ({ men: J.j.men, ela: [J.MENINA.p.x.toFixed(1), J.MENINA.p.z.toFixed(1)] })));
  await E(() => { const m = J.MENINA.p; J.P.x = m.x + 1.5; J.P.z = m.z + 1; passoF(60); for (let i = 0; i < 16; i++) { passoF(40); fala(); } }); L('perguntas pra ela:', await E(() => falas.splice(0)));
  await E(() => { J.P.x = J.LARC.x + 1; J.P.z = J.LARC.z + 1; passoF(120); }); L('em casa DEPOIS da cena:', await E(() => ({ fase: J.j.fase })));
  // a folha
  await E(() => { J.nova(); passo(30); J.j.fase = 'ida'; J.P.x = J.FOLHA.x - 1.9; J.P.z = J.FOLHA.z + .3; olha(J.FOLHA); passoF(20); falas.splice(0); J.soprar(); window.marcas = []; let a = ''; for (let i = 0; i < 900 && J.j.fase !== 'volta'; i++) { J.atualizar(1 / 60); const t = txt(); if (t !== a) { marcas.push([(i / 60).toFixed(1), t, 'vira=' + J.j.vira]); a = t; } } });
  L('folha:', await E(() => marcas)); L('ERROS', erros.slice(0, 3)); await b.close(); })();
