// joga a noite inteira: node noite.js luta | moita   [url]
const { chromium } = require('playwright'), { ARGS, ajuda } = require('./robo.js');
const pedido = process.argv[2] || 'luta', SOPRA = pedido === 'sopro', modo = SOPRA ? 'luta' : pedido, url = process.argv[3] || 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 700))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  await p.goto(url + '#teste'); await p.waitForFunction(() => window.J, null, { timeout: 180000 }).catch(() => {});
  if (!(await p.evaluate(() => !!window.J))) { console.log('NAO CARREGOU', erros); await b.close(); return; }
  let nf = 0; const foto = async (n) => { await p.evaluate(() => { J.ver(); }); await p.screenshot({ path: `${pedido}-${String(++nf).padStart(2, '0')}-${n}.png` }); };
  await p.evaluate(ajuda); await p.evaluate((s) => { window.SOPRA = s; }, SOPRA);
  await p.evaluate((modo) => {
    const J = window.J, P = J.P, j = J.j, T = J.tecla, L = J.luta.L, C = J.chefe, M = J.luta.M, d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const B = window.B = { modo, log: [], n: 0, fase: '', dicas: new Set(), mortes: [], golpes: 0, desvios: 0, goles: 0, descansos: 0, presoN: 0, ref: { x: 0, z: 0 }, refN: 0, vira: 0, moita: -1, espera: 0, fez: {} };
    const solta = () => { for (const k in T) T[k] = 0; }, mira = (o) => { P.yaw = Math.atan2(-(o.x - P.x), -(o.z - P.z)); }, diz = (...a) => B.log.push([+(j.t || 0).toFixed(0), ...a]);
    const vai = (o, corre, lado = 0) => { mira(o); P.yaw += lado + B.vira; T.KeyW = 1; T.ShiftLeft = corre ? 1 : 0; }, segue = (corre) => { const c = J.caminho(); if (!c) return false; vai(c.slice(1).find((w) => d2(w, P) > 1.1) || c[c.length - 1], corre); return true; }; // segue a mesma linha que o jogo desenha no chão
    // o lado pra sair da marca: testa a direita e a esquerda e escolhe o que sai antes
    const foge = () => { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); for (const r of [1.2, 2.2, 3.4, 5]) for (const [mx, mz, k] of [[1, 0, 'KeyD'], [-1, 0, 'KeyA'], [0, 1, 'KeyS']]) { const x = P.x + (mx * c + mz * s) * r, z = P.z + (-mx * s + mz * c) * r; if (!M.perigo(x, z)) return k; } return 'KeyS'; };
    const inimigos = () => [...J.cacs, C.K].filter((k) => !k.apagado && k.o.visible), BRAVO = new Set(['corre', 'avisa', 'golpe', 'recupera', 'tonto', 'anda', 'acorda', 'vira']);
    const pt = (x, z) => ({ x, z }), ROTA = [C.ARENA, pt(-8, 6), pt(1, 3), pt(-2, -13), pt(-3, -25), pt(1, -34), pt(12, -40), pt(22, -44)], IDA = ROTA, VOLTA = [pt(22, -44), pt(12, -40), pt(1, -34), J.luta.POUSO, pt(1, -34), pt(-3, -25), pt(-2, -13), pt(1, 3), pt(-8, 6), C.ARENA]; B.wi = 0; B.wv = 0;
    window.roda = (quadros) => {
      for (let i = 0; i < quadros; i++) {
        B.n++; const f = j.fase; if (f !== B.fase) { diz('fase', f); B.fase = f; B.refN = B.n; }
        const dt = document.getElementById('dica').textContent; if (dt && !B.dicas.has(dt)) { B.dicas.add(dt); (B.todas = B.todas || []).push(dt); if (f === 'volta' || f === 'pego') diz('dica', dt); }
        if (f === 'fim') return 'fim';
        if (j.escolhe) { const q = botoes(), n = f === 'vila' ? (/^1 (Não. E|A folha|Você tem|A senhora|Tem)/.test(q[0]) || modo === 'luta' || !(j.perto && j.sei[j.perto.id]) ? 0 : q.length - 1) : f === 'noite' && j.cena === 6 ? (modo === 'luta' ? 0 : 1) : f === 'noite' && j.cena === 12 ? (modo === 'luta' ? 0 : 2) : f === 'panela' || f === 'remedio' ? (modo === 'luta' ? 0 : 1) : 0;
          if ((B.pausaE = (B.pausaE || 0) + 1) > 20) { B.pausaE = 0; (B.escolhas = B.escolhas || []).push([f, q[Math.min(n, q.length - 1)]]); j.escolhe(Math.min(n, q.length - 1)); } solta(); J.atualizar(1 / 60); continue; }
        solta();
        if (f === 'abre') { if (B.n % 200 === 0) J.falar(); }
        else if (['casa', 'noite', 'remedio', 'bebe', 'quieto', 'manha'].includes(f) || f === 'conta' && j.cena >= 1 || f === 'radio' && j.cena >= 1) { if (B.n % 45 === 0) J.falar(); if (f === 'remedio' && j.cena === 3) T.clique = j.calor < .5 ? 1 : 0; }
        else if (f === 'vila') { if (B.n % 45 === 0 && (J.conversando() || j.perto && (!j.sei[j.perto.id] || modo === 'luta'))) J.falar(); const fe = [3, 0, 1].map((i) => J.POVO[i]).find((q) => !j.sei[q.id]) || J.POVO[1], pertoDe = fe.id === 'acaua' ? 5.4 : 2.4; if (j.treino === 1) { const K = J.treino.K, o = K.o.position, d = d2(o, P); if (!B.fez.treino) { B.fez.treino = 1; diz('treino', 'começou'); } if (K.est === 'aviso') { mira(o); T.KeyS = 1; if (d < 3.4 && B.n % 20 === 0) J.pular(); } else if (d > 2.1) vai(o, 0); else if (K.pediu) { mira(o); B.seg = (B.seg || 0) + 1; if (B.seg === 1) J.esquerdo(); T.esq = B.seg < 50 ? 1 : 0; if (B.seg > 90) B.seg = 0; } else { mira(o); if (B.n % 28 === 0) J.esquerdo(); } } else if (j.pecas === 1) { const q = J.PECAS.filter((q) => !q.tem).sort((a, b) => d2(a.p, P) - d2(b.p, P))[0]; if (!B.fez.pecas) { B.fez.pecas = 1; diz('peças', 'foi buscar'); } if (!J.conversando() && !j.escolhe) vai(q ? q.p : J.POVO[0].p, 0); } else if (!j.soube) { if (j.treino === 2 && !B.fez.treinou) { B.fez.treinou = 1; diz('treino', 'acabou vida=' + L.vida); } if (d2(fe.p, P) > pertoDe && !(modo === 'luta' && j.perto && J.resta(j.perto).length)) segue(0); } else if (j.men < 7 && !B.semCena) { if (j.men === 5) { if (B.n % 30 === 0) { J.agir(); diz('soprou na cena', 'brancos=' + j.brancos + ' cacs=' + J.cacs.map((k) => k.est).join(',')); } } else if (j.men > 2) { /* a cena anda sozinha */ } else if (!B.fez.tentou) { /* primeiro tenta entrar em casa sem ver a cena */ if (!B.fez.voltou) { vai(J.CASA, 0); if (d2(J.CASA, P) < 1) B.fez.voltou = 1; } else { vai(J.mundo.casas[4], 0); if (d2(J.mundo.casas[4], P) < 3) { B.tentaN = (B.tentaN || 0) + 1; if (B.tentaN > 240) { B.fez.tentou = 1; B.fez.voltou = 0; diz('tentou entrar sem a cena', j.fase + ' men=' + j.men); } } } } else if (!B.fez.saiu2) { vai(J.CASA, 0); if (d2(J.CASA, P) < 1.2) B.fez.saiu2 = 1; } else { if (d2(J.MENINA.p, P) > 2.4) vai(J.MENINA.p, 0); if (j.men === 5 && B.n % 30 === 0) { J.agir(); diz('soprou na cena', 'brancos=' + j.brancos + ' cacs=' + J.cacs.map((k) => k.est).join(',')); } } } else segue(0); }
        else if (f === 'radio') { vai(J.depois.RADIO.p, 0); }
        else if (f === 'conta') { vai(J.gente.vo.o.position, 0); }
        else if (f === 'ida') segue(true);
        else if (f === 'folha') { if (B.n % 30 === 0) J.agir(); }
        else if (f === 'volta') volta();
        // travou? vira um pouco
        if (T.KeyW && B.n - B.refN > 100) { if (d2(B.ref, P) < .6) { B.presoN++; B.vira = (B.presoN % 2 ? 1 : -1) * 1.25; B.viraAte = B.n + 70; } B.ref = { x: P.x, z: P.z }; B.refN = B.n; } if (!T.KeyW) B.refN = B.n; if (B.n > (B.viraAte || 0)) B.vira = 0;
        J.atualizar(1 / 60);
        if (j.fase === 'pego' && f !== 'pego') { B.mortes.push([+(j.t).toFixed(0), L.causa?.txt || L.causa || 'pego', Math.round(P.x), Math.round(P.z)]); B.moita = -1; B.morreu = 1; B.fez.final = 0; }
      }
      return j.fase;
    };
    function volta() {
      if (B.morreu) { B.morreu = 0; let m = 0; VOLTA.forEach((q, n) => { if (n !== 3 && d2(q, P) < d2(VOLTA[m], P)) m = n; }); B.wv = m; }
      const ini = inimigos(), per = M.perigo(P.x, P.z); let perto = null, dp = 99; for (const k of ini) { const d = d2(k.o.position, P); if (d < dp && (BRAVO.has(k.est) || k === C.K && C.ativo())) { dp = d; perto = k; } }
      const chefao = C.K; let lutaChefe = !C.livre() && (C.ativo() || d2(C.POSTO, P) < 13), fimRota = B.wv >= VOLTA.length || modo !== 'luta' && d2(C.ARENA, P) < 3; if (fimRota) B.wv = VOLTA.length; const alvoCasa = fimRota ? (C.livre() ? J.CASA : C.POSTO) : modo === 'luta' ? VOLTA[B.wv] : C.ARENA;
      if (modo === 'luta' && !fimRota && d2(alvoCasa, P) < 2.2) { if (alvoCasa === J.luta.POUSO && (B.pousoT = (B.pousoT || 0) + 1) < 420) { if (B.pousoT % 60 === 1) { J.usar(); B.fez.pouso = [L.pinhoes, L.descT >= 0, Math.round(L.vida)]; } return; } B.wv++; return; }
      // 1) sai da marca: anda de lado e desvia (espaço com direção); o anel se pula
      if (chefao.o.visible && chefao.nomeGolpe === 'anel' && chefao.est === 'golpe') { const r = chefao.r || 0, d = d2(chefao.o.position, P); if (Math.abs(d - r) < 1.5 && !P.alto) { J.pular(); B.fez.pulou = (B.fez.pulou || 0) + 1; } }
      if (per > 0) { const k = foge(); T[k] = 1; T.ShiftLeft = 1; if (per > .7 && L.folego > 25 && L.desvT < 0 && B.n % 6 === 0) { J.pular(); B.desvios++; } return; }
      // 2) bebe se tá mal e ninguém tá em cima
      if (L.vida < 50 && L.goles > 0 && L.bebeT < 0 && (!perto || dp > 5 || perto.est === 'recupera' || perto.est === 'tonto') && !P.esc) { if (B.n % 20 === 0) { J.usar(); B.goles++; } return; }
      const brigar = modo === 'luta' || lutaChefe;
      if (perto && brigar && (dp < 9 || perto === chefao)) {
        const o = perto.o.position; mira(o);
        if (window.SOPRA && perto !== chefao && dp < 5 && B.n % 120 === 0) { const antes = j.brancos; J.agir(); B.sopros = (B.sopros || 0) + 1; }
        if (perto.est === 'avisa' || perto.est === 'golpe') { if (dp < 3.2 && perto.nomeGolpe !== 'anel') T.KeyS = 1; return; } // espera fora da marca
        if (dp > 2.1) { T.KeyW = 1; T.ShiftLeft = dp > 5 ? 1 : 0; }
        // escudo na frente (ou alvo aberto e fôlego sobrando): segura e solta o golpe forte
        if (B.seg2 > 0) { B.seg2--; T.esq = 1; if (!B.seg2) B.fortes = (B.fortes || 0) + 1; return; }
        if (dp < 2.6 && L.folego > 45 && L.bateT < 0 && (perto.tipo.guarda && perto.est === 'corre' || perto.est === 'recupera' && B.n % 3 === 0)) { J.esquerdo(); B.golpes++; B.seg2 = 44; T.esq = 1; return; }
        if (dp < 2.5 && L.folego > 16 && L.bateT < 0 && B.n % 4 === 0) { J.esquerdo(); B.golpes++; }
        return;
      }
      if (modo === 'luta' || C.ativo()) { if (P.esc && L.vida < 70 && J.luta.calmo() && L.descT < 0) { if (B.n % 30 === 0) { J.usar(); B.descansos++; } return; } if (L.descT >= 0) return; vai(alvoCasa, !perto); return; }
      // só escondendo: de moita em moita, andando; espera sumido até ninguém estar olhando por perto
      const ms = J.MOITAS; if (B.moita < 0) { let m = 0; ms.forEach((q, n) => { if (d2(q, P) < d2(ms[m], P)) m = n; }); B.moita = m; }
      const alvo = ms[B.moita], susto = ini.some((k) => k !== chefao && d2(k.o.position, P) < 13 && (k.sus > .25 || BRAVO.has(k.est))), pertoDemais = ini.some((k) => k !== chefao && d2(k.o.position, P) < 9);
      if (!B.fez.final && (B.moita === 0 || B.moita === 15) && d2(alvo, P) < 1 && P.esc && !susto && !pertoDemais && B.espera > 120) { B.fez.final = 1; B.wf = 0; } if (B.fez.final) { const F = [pt(1, 3), pt(-8, 6), C.ARENA], w = F[B.wf] || alvoCasa; vai(w, 0); if (B.wf < 3 && d2(w, P) < 2.5) B.wf++; return; }
      if (d2(alvo, P) > .5) { vai(alvo, false); B.espera = 0; return; }
      B.espera++; if (L.descT < 0 && P.esc && L.vida < 100 && J.luta.calmo() && B.espera % 60 === 0) { J.usar(); B.descansos++; }
      if (P.esc && B.espera > 150 && !susto && !pertoDemais && L.descT < 0) { // próxima moita mais perto de casa
        let m = -1, md = d2(alvo, alvoCasa) - 1.5; ms.forEach((q, n) => { const dq = d2(q, P); if (n !== B.moita && dq < 17 && d2(q, alvoCasa) < md && (m < 0 || dq < d2(ms[m], P))) m = n; }); if (m < 0) { B.moita = 0; vai(alvoCasa, 0); B.fez.semMoita = 1; } else B.moita = m; B.espera = 0; }
    }
    modo === 'luta' ? J.comecarDaAbertura() : J.comecar();
  }, modo);
  const t0 = Date.now(); let fase = '', ult = '', fotosVolta = 0, voltaN = 0;
  for (let c = 0; c < 900; c++) {
    fase = await p.evaluate(() => roda(120));
    const s = await p.evaluate(() => ({ f: J.j.fase, cena: J.j.cena, t: +J.j.t.toFixed(0), vida: Math.round(J.luta.L.vida), chefe: [J.chefe.K.est, Math.round(J.chefe.K.chama || 0), J.chefe.ativo()], mortes: B.mortes.length, esc: J.P.esc, pos: [Math.round(J.P.x), Math.round(J.P.z)], apagou: J.j.apagou, cacs: J.cacs.map((k) => k.est) }));
    if (s.f !== ult) { console.log('>>', JSON.stringify(s)); ult = s.f; if (!['pego', 'vira'].includes(s.f)) { await p.evaluate(() => roda(40)); await foto(s.f); } voltaN = 0; }
    if (s.f === 'ida' && c % 10 === 0) console.log('  ida', JSON.stringify(s.pos), await p.evaluate(() => [J.FOLHA.x.toFixed(0), J.FOLHA.z.toFixed(0), J.CASA.x.toFixed(0), J.CASA.z.toFixed(0), J.chefe.ARENA.x.toFixed(0), J.chefe.ARENA.z.toFixed(0), J.P.trava, J.luta.preso(), B.presoN]));
    if (s.f === 'volta') { voltaN++; if ((voltaN % 25 === 0 || s.chefe[2] && voltaN % 6 === 0) && fotosVolta < 14) { fotosVolta++; await foto('volta'); } if (c % 20 === 0) console.log('  ', JSON.stringify(s)); }
    if (s.f === 'remedio' && s.cena === 3 && !this.f1) { this.f1 = 1; await foto('brasa'); }
    if (s.f === 'manha' && c % 3 === 0 && nf < 40) await foto('manha' + s.cena);
    if (fase === 'fim') break;
  }
  await p.waitForTimeout(2500); await p.screenshot({ path: `${pedido}-fim.png` });
  console.log('TEXTOS', JSON.stringify(await p.evaluate(() => B.todas)));
  const fim = await p.evaluate(() => ({ log: B.log, mortes: B.mortes, golpes: B.golpes, desvios: B.desvios, goles: B.goles, descansos: B.descansos, fortes: B.fortes, raspou: J.j.raspou, escolhas: B.escolhas, lume: [J.j.lume, J.j.catou, J.j.devolveu], lembra: J.j.lembra, presoN: B.presoN, fez: B.fez, t: J.j.t, j: { pegos: J.j.pegos, brancos: J.j.brancos, apagou: J.j.apagou, escondeu: J.j.escondeu, chefeCaiu: J.j.chefeCaiu, guardou: J.j.guardou, respondeu: J.j.respondeu }, fimTxt: document.body.innerText.slice(0, 900) }));
  console.log((s => s.j.fase === 'fim' || s.acabou ? 'CHEGOU NO FIM' : 'NAO CHEGOU NO FIM: parou em ' + s.j.fase)(await p.evaluate(() => ({ j: { fase: J.j.fase }, acabou: document.getElementById('fim') && !document.getElementById('fim').hidden && document.getElementById('fim').offsetHeight > 0 }))));
  console.log(JSON.stringify(fim, null, 0)); console.log('ERROS', erros.slice(0, 8), 'tempo real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  await b.close();
})();
