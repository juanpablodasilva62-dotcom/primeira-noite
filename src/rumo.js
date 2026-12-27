// Pra onde ir e por quê: o objetivo no canto da tela, a linha da vó no chão e o mapa bordado (a tela de pausa).
// (ideia da IA, sem o sim do Juan) na abertura a vó costura a sua manga: por dentro dela, ela bordou o caminho. O mapa é esse bordado, e a linha
// que acende no chão é a mesma linha. É dela que vem a ajuda, até quando ela tá deitada.
import * as T from '../lib/three.js';
import { RUMO, ATE_AQUI } from './falas.js';

export const LINHA = {
  passo: .4, ponto: .26, fio: .017,    // de um ponto ao outro, o comprimento do ponto e a grossura do fio (metros)
  torto: .16, foge: .035,              // costura de mão: quanto cada ponto entorta (radianos) e foge da linha (metros). Reto demais vira faixa de rua
  de: 1.5, ate: 25,                    // começa na frente do pé e some lá na frente
  novo: 9,                             // segundos acesa quando o objetivo muda (ou quando você fecha o mapa)
  perdido: 13, ajuda: 10,              // segundos sem chegar mais perto até ela acender sozinha, e quanto fica
};
const $ = (i) => document.getElementById(i), mix = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.min(b, Math.max(a, v));

export function criarRumo({ cena, j, P, curva, chao, livre, lugar, lembrancas }) {
  // ---------- o objetivo ----------
  let atual = '', sub = null;
  function objetivo(chave, porque) {
    const [t, p] = RUMO[chave] || ['', ''], s = porque ?? p; if (chave === atual && s === sub) return; const mudou = chave !== atual; atual = chave; sub = s;
    const m = $('meta'); m.firstElementChild.textContent = t; m.lastElementChild.textContent = s; if (!mudou) return;
    m.classList.remove('novo'); void m.offsetWidth; if (t) m.classList.add('novo'); acende(LINHA.novo); perto = 1e9; parado = 0;
  }

  // ---------- a linha da vó ----------
  const QT = Math.ceil((LINHA.ate - LINHA.de) / LINHA.passo) + 1, geo = new T.CapsuleGeometry(LINHA.fio, LINHA.ponto - LINHA.fio * 2, 2, 6).rotateX(Math.PI / 2); // cada ponto é um pedaço de fio de cobre, meio enterrado no chão
  const linha = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, fog: false }), QT); linha.frustumCulled = false; linha.visible = false; cena.add(linha);
  for (let i = 0; i < QT; i++) linha.setColorAt(i, new T.Color(0, 0, 0));
  const M = new T.Matrix4(), A = new T.Vector3(), B = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Zv = new T.Vector3(), cor = new T.Color(), nada = new T.Matrix4().makeScale(0, 0, 0);
  let vale = 0, forca = 0, espera = 0, perto = 1e9, parado = 0, fio = null;
  const acende = (s) => { vale = Math.max(vale, s); };
  // alisa os cantos do caminho e guarda quanto falta de cada ponto até o fim
  function alisa(pts) {
    if (!pts || pts.length < 2) return null; const l = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / .45)); for (let k = 0; k < n; k++) l.push(new T.Vector3(a.x + (b.x - a.x) * k / n, 0, a.z + (b.z - a.z) * k / n)); } { const f = pts[pts.length - 1]; l.push(new T.Vector3(f.x, 0, f.z)); }
    for (let v = 0; v < 6; v++) for (let i = 1; i < l.length - 1; i++) { const q = l[i], x = (l[i - 1].x + q.x * 2 + l[i + 1].x) / 4, z = (l[i - 1].z + q.z * 2 + l[i + 1].z) / 4; if (livre(x, z) || !livre(q.x, q.z)) { q.x = x; q.z = z; } } // a curva amacia, mas não encosta em nada
    const falta = new Float32Array(l.length); for (let i = l.length - 2; i >= 0; i--) falta[i] = falta[i + 1] + l[i].distanceTo(l[i + 1]); return { l, falta, tudo: falta[0] };
  }
  function em(q, falta, v) { let i = q.i; while (i < q.l.length - 2 && q.falta[i + 1] > falta) i++; q.i = i; const a = q.falta[i], b = q.falta[i + 1], k = lim((a - falta) / ((a - b) || 1), 0, 1); v.lerpVectors(q.l[i], q.l[i + 1], k); v.y = chao(v.x, v.z) + .045; return v; }
  // caminho: função que devolve os pontos de você até o lugar. calma: não é hora de contar como perdido (luta, conversa, escondido)
  function passo(dt, caminho, calma) {
    espera -= dt; if (espera <= 0) { espera = .25; fio = alisa(caminho()); }
    if (fio && !calma) { if (fio.tudo < perto - 1.2) { perto = fio.tudo; parado = 0; } else if ((parado += dt) > LINHA.perdido && fio.tudo > 5) { parado = 0; perto = fio.tudo; acende(LINHA.ajuda); } }
    vale = Math.max(0, vale - dt); forca = mix(forca, vale > 0 && fio ? 1 : 0, Math.min(1, dt * 3)); linha.visible = forca > .02 && !!fio; if (!linha.visible) return;
    // os pontos ficam parados no chão: contam do fim pra cá, então não escorregam quando você anda
    fio.i = 0; let n = 0; const ini = fio.tudo - LINHA.de; for (let s = Math.floor(ini / LINHA.passo) * LINHA.passo; s > .6 && n < QT; s -= LINHA.passo) {
      const longe = fio.tudo - s; if (longe > LINHA.ate) break; em(fio, s + LINHA.ponto / 2, A); em(fio, s - LINHA.ponto / 2, B); X.subVectors(B, A).normalize(); Y.set(0, 1, 0).addScaledVector(X, -X.y).normalize();
      { const id = Math.round(s / LINHA.passo), a = LINHA.torto * Math.sin(id * 12.9898) + (id % 2 ? .05 : -.05), f = LINHA.foge * Math.sin(id * 78.233), c = Math.cos(a), q = Math.sin(a), x = X.x, z = X.z; X.x = x * c - z * q; X.z = x * q + z * c; A.x -= z * f; B.x -= z * f; A.z += x * f; B.z += x * f; }
      const g = lim(longe / 6, 1, 3), some = forca * lim((longe - LINHA.de) / 1.2, 0, 1) * lim((LINHA.ate - longe) / 6, 0, 1); // longe o fio engrossa, pra não sumir; nas pontas ele afina até acabar
      Zv.crossVectors(Y, X).multiplyScalar(g * some); Y.multiplyScalar(g * some); X.multiplyScalar(some); M.makeBasis(Zv, Y, X).setPosition((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); linha.setMatrixAt(n, M);
      const pulso = Math.pow(.5 + .5 * Math.sin(longe * .55 - j.t * 5.5), 4), v = .62 + 1.1 * pulso; linha.setColorAt(n, cor.setRGB(.98 * v, .4 * v, .075 * v)); n++; // o cobre acende em onda, no sentido de ir
    }
    for (; n < QT; n++) linha.setMatrixAt(n, nada); linha.instanceMatrix.needsUpdate = true; linha.instanceColor.needsUpdate = true;
  }
  const falta = () => fio ? fio.tudo : null; // metros que faltam, pelo caminho

  // ---------- o mapa: pano de algodão cru bordado ----------
  const PANO = { dia: [-46, -19, 46], noite: [-47, -61, 88] }; // o pedaço do mundo que cabe no pano: canto de cima e lado (metros). De dia é só a vila, de perto
  function mapa(tela, alvo) {
    const gente = lugar.gente(), dia = gente.length > 0, [MX, MZ, LADO] = PANO[dia ? 'dia' : 'noite'], letra = lim(620 / (tela.clientWidth || 480), 1.2, 2.1); // letra: em tela pequena o nome cresce
    const W = tela.width, g = tela.getContext('2d'), e = W / LADO, px = (x) => (x - MX) * e, pz = (z) => (z - MZ) * e; let s = 7; const sorte = () => (s = s * 16807 % 2147483647) / 2147483647;
    g.setLineDash([]); g.fillStyle = '#dcc8a0'; g.fillRect(0, 0, W, W); // o pano e a trama
    for (let i = 0; i < W; i += 3) { g.fillStyle = `rgba(120,84,44,${.05 + sorte() * .07})`; g.fillRect(i, 0, 1, W); g.fillStyle = `rgba(255,246,220,${.05 + sorte() * .08})`; g.fillRect(0, i, W, 1); }
    { const q = g.createRadialGradient(W / 2, W / 2, W * .3, W / 2, W / 2, W * .75); q.addColorStop(0, 'rgba(90,50,20,0)'); q.addColorStop(1, 'rgba(90,50,20,.34)'); g.fillStyle = q; g.fillRect(0, 0, W, W); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    // pesponto: a linha entra e sai do pano. Uma sombra embaixo dá o relevo do fio
    const borda = (pts, c, larg, ponto, folga) => { for (const [dx, k] of [[larg * .35, 'rgba(60,30,10,.4)'], [0, c]]) { g.strokeStyle = k; g.lineWidth = larg; g.setLineDash([ponto, folga]); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dx) : g.moveTo(x + dx, y + dx)); g.stroke(); } g.setLineDash([]); };
    const roda = (x, y, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r]), u = W / 720;
    borda([[14 * u, 14 * u], [W - 14 * u, 14 * u], [W - 14 * u, W - 14 * u], [14 * u, W - 14 * u], [14 * u, 14 * u]], '#8a4a26', 3 * u, 11 * u, 8 * u);
    // a mata comum: copa redonda em ponto reto
    const longe = (x, z) => Math.abs(x - curva(z)) > 5 && Math.hypot(x + 24, z - 4) > 24 && lugar.trilha.every((p) => Math.hypot(x - p.x, z - p.z) > 4.5) && Math.hypot(x - lugar.pouso.x, z - lugar.pouso.z) > 5;
    for (let i = 0, n = 0; i < 900 && n < (dia ? 46 : 120); i++) { const x = MX + 3 + sorte() * (LADO - 6), z = MZ + 3 + sorte() * (LADO - 6); if (!longe(x, z)) continue; n++; const X0 = px(x), Y0 = pz(z), h = (12 + sorte() * 7) * u, c = sorte() < .5 ? '#5d7048' : '#74855a'; borda([[X0, Y0 + h * .5], [X0, Y0 - h * .1]], '#7a5636', 2.2 * u, 90, 1); borda(roda(X0, Y0 - h * .35, h * .36, 10), c, 2.6 * u, 90, 1); }
    // (ideia da IA, sem o sim do Juan) as três matas do caminho, cada árvore onde ela está de verdade: ipê é flor amarela, embaúba é haste fina de copa aberta. A araucária já é o ponto reto de cima
    const cabe = (q) => q.x > MX + 3 && q.x < MX + LADO - 3 && q.z > MZ + 3 && q.z < MZ + LADO - 3;
    for (const q of (lugar.matas?.ipezal || []).filter(cabe)) { const X0 = px(q.x), Y0 = pz(q.z), r = 7 * u; borda([[X0, Y0 + r * 1.5], [X0, Y0]], '#7a5636', 2.2 * u, 90, 1); for (let a = 0; a < 5; a++) borda([[X0, Y0 - r * .3], [X0 + Math.cos(a * 1.257 - 1.571) * r, Y0 - r * .3 + Math.sin(a * 1.257 - 1.571) * r]], '#d9a013', 3.2 * u, 90, 1); }
    for (const q of (lugar.matas?.embaubal || []).filter(cabe)) { const X0 = px(q.x), Y0 = pz(q.z), h = 15 * u; borda([[X0, Y0 + h * .5], [X0, Y0 - h * .5]], '#b9b2a0', 2 * u, 90, 1); for (const d of [-1, 0, 1]) borda([[X0, Y0 - h * .5], [X0 + d * h * .45, Y0 - h * (.95 - Math.abs(d) * .2)]], '#86a04e', 2.6 * u, 90, 1); }
    for (const q of (lugar.matas?.pinheiral || []).filter(cabe)) { const X0 = px(q.x), Y0 = pz(q.z), h = 17 * u; borda([[X0, Y0 + h * .5], [X0, Y0 - h * .4]], '#7a5636', 2.2 * u, 90, 1); for (const [a, b] of [[-.42, .62], [-.12, .42]]) borda([[X0 - h * b, Y0 + h * (a - .16)], [X0 - h * b * .4, Y0 + h * a], [X0 + h * b * .4, Y0 + h * a], [X0 + h * b, Y0 + h * (a - .16)]], '#4f6a42', 2.6 * u, 90, 1); }
    // a estrada e a trilha
    const est = []; for (let z = MZ + 2 * LADO / 88; z < MZ + LADO; z += 1.5) est.push(Math.min(z, 26.5)); g.strokeStyle = 'rgba(176,92,48,.34)'; g.lineWidth = 8.4 * e; g.beginPath(); est.forEach((z, i) => i ? g.lineTo(px(curva(z)), pz(z)) : g.moveTo(px(curva(z)), pz(z))); g.stroke();
    for (const l of [-4.2, 4.2]) borda(est.map((z) => [px(curva(z) + l), pz(z)]), '#a4532a', 3 * u, 9 * u, 7 * u); borda(lugar.trilha.map((p) => [px(p.x), pz(p.z)]), '#8a5a34', 3.4 * u, 9 * u, 8 * u);
    // o chão cinza, as moitas e o pouso
    { const { x, z, r } = lugar.velho; for (let k = -2; k <= 2; k++) { const w = Math.sqrt(Math.max(0, r * r - k * k * 2.6)) * e; borda([[px(x) - w, pz(z) + k * 1.6 * e], [px(x) + w, pz(z) + k * 1.6 * e]], '#8d8b86', 3 * u, 8 * u, 5 * u); } }
    for (const m of lugar.moitas) { const x = px(m.x), y = pz(m.z), r = 5 * u; borda([[x - r, y - r], [x + r, y + r]], '#c0800f', 3 * u, 90, 1); borda([[x + r, y - r], [x - r, y + r]], '#c0800f', 3 * u, 90, 1); }
    // as casas: a sua é a laranja
    borda(roda(px(-24), pz(4), 11 * e), '#b58a5a', 2.6 * u, 8 * u, 7 * u, 60);
    lugar.casas.forEach((c, i) => { const x = px(c.x), y = pz(c.z), r = 6 * e, m = i === lugar.minha; g.fillStyle = m ? 'rgba(222,96,28,.55)' : 'rgba(150,98,52,.45)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); borda(roda(x, y, r), m ? '#c24a12' : '#7c4e28', 3.4 * u, 9 * u, 6 * u); for (let a = 0; a < 8; a++) borda([[x + Math.cos(a * .785) * r * .3, y + Math.sin(a * .785) * r * .3], [x + Math.cos(a * .785) * r * .72, y + Math.sin(a * .785) * r * .72]], m ? '#c24a12' : '#8a5a34', 2.4 * u, 90, 1); 
      // (ideia da IA, sem o sim do Juan) cada casa bordada com a marca de quem mora: o posto do vigia, o pote, o pano e a bigorna
      const t = 2.6 * u, k = r * .3; if (i === 0) { borda(roda(x, y, k, 12), '#4a2410', t, 90, 1); borda([[x - k * .45, y], [x + k * .45, y]], '#4a2410', t, 90, 1); } else if (i === 1) borda([[x - k * .5, y - k], [x - k, y], [x - k * .6, y + k], [x + k * .6, y + k], [x + k, y], [x + k * .5, y - k]], '#8f3a1e', t, 90, 1); else if (i === 2) [['#d9a013', -1], ['#b23c26', 0], ['#35598f', 1]].forEach(([c, d]) => borda([[x + d * k * .8, y - k], [x + d * k * .8, y + k]], c, t * 1.5, 90, 1)); else if (i === 3) { borda([[x - k, y - k * .5], [x + k, y - k * .5]], '#3a2c28', t * 1.6, 90, 1); borda([[x, y - k * .5], [x, y + k * .7]], '#3a2c28', t * 1.6, 90, 1); borda([[x - k * .7, y + k * .8], [x + k * .7, y + k * .8]], '#3a2c28', t, 90, 1); } });
    if (alvo) borda(roda(px(alvo.x), pz(alvo.z), (dia ? 17 : 27) * u, 30), '#c24a12', 4 * u, 9 * u, 8 * u); // pra onde ir, embaixo dos nomes
    const postos = []; // um nome que cairia em cima de outro desce
    const nome = (t, x, z, dy = 0) => { g.font = `700 ${20 * u * letra}px 'Alegreya Sans',system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width / 2 + 6 * u, X0 = lim(px(x), w + 22 * u, W - w - 22 * u), h = 21 * u * letra; let Y0 = pz(z) + dy * u; while (postos.some(([a, b, c]) => Math.abs(a - X0) < c + w && Math.abs(b - Y0) < h)) Y0 += 3 * u; postos.push([X0, Y0, w]); g.lineWidth = 6 * u; g.strokeStyle = '#e6d5b0'; g.strokeText(t, X0, Y0); g.fillStyle = '#4a2410'; g.fillText(t, X0, Y0); };
    if (j.sei?.pouso) { const x = px(lugar.pouso.x), y = pz(lugar.pouso.z); borda(roda(x, y, 11 * u, 20), '#a4532a', 3 * u, 5 * u, 5 * u); g.fillStyle = '#e0641c'; g.beginPath(); g.arc(x, y, 5 * u, 0, 7); g.fill(); nome('Pouso', lugar.pouso.x, lugar.pouso.z, 16 + 10 * letra); }
    if (j.sei?.ferreiro || j.sei?.acaua || j.sei?.noite) { const x = px(lugar.folha.x), y = pz(lugar.folha.z); for (let i = -3; i <= 3; i++) { const a = -1.571 + i * .52, r = (24 - Math.abs(i) * 4) * u; borda([[x, y + 6 * u], [x + Math.cos(a) * r, y + 6 * u + Math.sin(a) * r]], '#3f7a34', 5 * u, 90, 1); } nome('Folha', lugar.folha.x, lugar.folha.z, 16 + 10 * letra); }
    nome('Sua casa', lugar.casas[lugar.minha].x, lugar.casas[lugar.minha].z, dia ? 0 : 58); if (!dia) nome('Mata', 24, -14); nome('Estrada', curva(2) + (dia ? 0 : 11), dia ? 22 : 2);
    for (const q of gente) { g.fillStyle = '#7c4e28'; g.beginPath(); g.arc(px(q.p.x), pz(q.p.z), 5 * u, 0, 7); g.fill(); nome(q.nome, q.p.x, q.p.z, (q.p === alvo ? 18 : 8) + 10 * letra); }
    // o que cada bordado quer dizer
    if (!dia) { const F = 16 * u * letra, Y0 = W - 24 * u - F * .75; g.font = `700 ${F}px 'Alegreya Sans',system-ui,sans-serif`; g.textAlign = 'left'; const itens = [['x', 'moita'], ['cinza', 'chão cinza']], larg = Math.max(...itens.map((q) => g.measureText(q[1]).width)) + F * 2, X0 = W - 24 * u - larg + F * .5; let Y1 = Y0 - F * 1.35 * (itens.length - 1);
      g.fillStyle = 'rgba(230,213,176,.92)'; g.fillRect(X0 - F * .5, Y1 - F * .85, larg, Y0 - Y1 + F * 1.7);
      for (const [q, t] of itens) { const r = F * .32, c = X0 + r, Y0 = Y1; if (q === 'x') { borda([[c - r, Y0 - r], [c + r, Y0 + r]], '#c0800f', 3 * u, 90, 1); borda([[c + r, Y0 - r], [c - r, Y0 + r]], '#c0800f', 3 * u, 90, 1); } else for (const d of [-1, 0, 1]) borda([[c - r, Y0 + d * r], [c + r, Y0 + d * r]], '#8d8b86', 3 * u, 90, 1); g.fillStyle = '#4a2410'; g.fillText(t, X0 + F * 1.1, Y0); Y1 += F * 1.35; } }
    // você
    g.save(); g.translate(px(P.x), pz(P.z)); g.rotate(-P.yaw); g.beginPath(); g.moveTo(0, -19 * u); g.lineTo(12 * u, 12 * u); g.lineTo(0, 5 * u); g.lineTo(-12 * u, 12 * u); g.closePath(); g.fillStyle = '#e0641c'; g.strokeStyle = '#2a1206'; g.lineWidth = 3 * u; g.stroke(); g.fill(); g.restore();
  }
  // ---------- a tela do mapa: objetivo, o que aconteceu até aqui e o que você aprendeu ----------
  function abre(alvo) {
    const [t, p] = RUMO[atual] || ['', '']; $('pt').textContent = t || 'Parado'; $('pp').textContent = sub || p || ''; mapa($('mapa'), alvo);
    const l = ATE_AQUI.filter(([k]) => !k || j.sei?.[k]).map((q) => q[1]); $('pa').textContent = (l.length > 4 ? [l[0], ...l.slice(-3)] : l).join(' ');
    const S = lembrancas, tem = Object.keys(j.lembra || {}).filter((id) => S.de(id)), b = $('pl'); b.replaceChildren(...tem.map((id) => { const li = document.createElement('li'), f = document.createElement('b'); f.textContent = S.texto(id)[0].replace(' (de novo)', S.de(id) > 1 ? ' (duas vezes)' : '') + '. '; li.append(f, S.texto(id)[1]); return li; }));
    const noite = !!j.sei?.noite; $('pq').hidden = !noite; if (noite) $('pq').textContent = `Lume no bolso: ${j.lume || 0}. A próxima lembrança custa ${S.custo()}.${j.brancos ? ` Você soltou branco ${j.brancos === 1 ? 'uma vez' : `${j.brancos} vezes`} e devolveu ${j.devolveu || 0} de lume.` : ''}`;
  }
  function zera() { atual = ''; sub = null; vale = forca = parado = 0; perto = 1e9; fio = null; espera = 0; linha.visible = false; }
  return { objetivo, passo, acende, falta, abre, mapa, zera, qual: () => atual, pontos: (pts) => (pts ? alisa(pts) : fio)?.l };
}
