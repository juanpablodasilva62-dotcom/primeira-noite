// Os lugares de trabalho da vila: a forja do Ferreiro e o canto da Oleira. (ideia da IA, sem o sim do Juan)
// Servem pra quem chega entender quem é quem sem ninguém explicar: na forja tem lâmina de corta-pavio pendurada esperando cabo, e o sino que vai na ponta do cabo dela;
// no canto da Oleira tem pote secando na tábua e o forno de queimar. Tudo de barro, pedra, madeira, cobre e trançado.
// Ficam fora do chão da luta com o Acendedor (o terreiro), pra não virar obstáculo de noite.
// Peça parada: cada material vira uma malha só, e nenhuma luz nova entra na cena (a brasa é cor acesa, não lâmpada).
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import { formaLamina } from './arma.js';

export function criarOficios({ cena, mundo, tx, forja, oleira }) {
  const M = mundo.mat, V2 = (l) => l.map(([r, y]) => new T.Vector2(r, y)), roda = (l, n = 14) => new T.LatheGeometry(V2(l), n).toNonIndexed(), ni = (g) => g.index ? g.toNonIndexed() : g;
  const cobre = new T.MeshStandardMaterial({ color: 0xb5652e, metalness: .55, roughness: .42, emissive: 0x4a1e08, emissiveIntensity: .7 }), brasa = new T.MeshBasicMaterial({ color: 0xff8a3a }), cru = new T.MeshStandardMaterial({ color: 0xb98a66, roughness: 1 }); // cru: barro que ainda não foi pro forno
  const pilha = new Map(), poe = (m, g, x = 0, y = 0, z = 0) => { g = ni(g); g.translate(x, y, z); if (!pilha.has(m)) pilha.set(m, []); pilha.get(m).push(g); return g; };
  // fecha(): gira e leva pro lugar tudo que foi empilhado, e solta uma malha por material
  const fecha = (c, ang) => { const y = altura(c.x, c.z), m4 = new T.Matrix4().makeRotationY(ang).setPosition(c.x, y, c.z); for (const [m, gs] of pilha) { const o = new T.Mesh(T.mergeGeometries(gs.map((g) => { for (const n of ['uv1', 'uv2', 'color']) g.deleteAttribute(n); return g; })), m); o.applyMatrix4(m4); o.castShadow = m !== brasa; o.receiveShadow = true; cena.add(o); } pilha.clear();
    return (x, z, r) => { const p = new T.Vector3(x, 0, z).applyMatrix4(m4); mundo.solidos.push([p.x, p.z, r]); return p; }; };
  const halo = (p, y, s, cor) => { const h = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: cor, blending: T.AdditiveBlending, depthWrite: false, opacity: .55 })); h.position.set(p.x, altura(p.x, p.z) + y, p.z); h.scale.setScalar(s); cena.add(h); return h; };
  const sino = (e) => roda([[.018, .0], [.04, .008], [.054, .028], [.061, .06], [.064, .11], [.067, .16], [.073, .2], [.084, .23], [.092, .242], [.092, .25], [.08, .24], [.066, .2], [.058, .11], [.05, .04], [0, .028]].map(([r, y]) => [r * e, -y * e]), 12);
  const pedras = (n, r, y, raio, seed = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed, g = new T.DodecahedronGeometry(r * (.8 + (i * 7 % 5) * .08)); g.scale(1, .65, 1); g.rotateY(i * 1.7); poe(M.pedra, g, Math.cos(a) * raio, y, Math.sin(a) * raio); } };

  // ---- a forja: forno de barro baixo com a boca virada pro Ferreiro, a pedra de bater num toco, e o varal com os sinos prontos ----
  { // forno: cúpula de barro com pescoço, boca em arco e um anel de pedra no pé
    poe(M.barro, roda([[.62, 0], [.66, .12], [.63, .42], [.5, .72], [.3, .92], [.2, .98], [.17, 1.14], [.21, 1.17], [.12, 1.17]], 16));
    poe(M.barro, new T.TorusGeometry(.24, .07, 6, 12, Math.PI).rotateY(Math.PI / 2), -.6, .13, 0); // o arco da boca
    poe(brasa, new T.CircleGeometry(.22, 12, 0, Math.PI).rotateY(-Math.PI / 2), -.635, .12, 0); poe(brasa, new T.CircleGeometry(.1, 10).rotateX(-Math.PI / 2), 0, 1.16, 0);
    pedras(9, .15, .07, .74, .3);
    // o toco com a pedra de bater, e um sino pela metade em cima
    poe(M.madeira, new T.CylinderGeometry(.21, .25, .62, 10), -2.5, .31, .25); { const g = new T.DodecahedronGeometry(.2); g.scale(1.15, .42, 1); poe(M.pedra, g, -2.5, .68, .25); }
    poe(cobre, sino(.9).rotateZ(Math.PI / 2 + .25).rotateY(1.98), -2.482, .79, .311); // deitado na pedra com a boca virada pro Ferreiro: é a ponta que a mão esquerda dele segura, e o martelo cai no ombro do sino (os números casam com a pose dele em jogo.js)
    // o varal: dois esteios e uma travessa, com lâmina de corta-pavio esperando cabo (pendurada de bico pra baixo), o sino que tampa o cabo dela, aro de carro e gancho
    for (const s of [-1, 1]) poe(M.madeira, new T.CylinderGeometry(.045, .06, 1.75, 7), .15 + s * .95, .875, 1.35); poe(M.madeira, new T.CylinderGeometry(.035, .035, 2.2, 6).rotateZ(Math.PI / 2), .15, 1.68, 1.35);
    for (const [x, e, h, lam] of [[-.55, 1, .16], [-.2, .88, .12, 1], [.18, .9, .14], [.52, .8, .16, 1]]) { poe(M.madeira, new T.CylinderGeometry(.006, .006, h, 4), x + .15, 1.66 - h / 2, 1.35);
      if (lam) { const g = formaLamina(); g.scale(e, e, e); g.rotateZ(Math.PI); g.rotateY(x * 2.2); poe(cobre, g, x + .15, 1.66 - h + .15 * e, 1.35); } else poe(cobre, sino(e), x + .15, 1.66 - h, 1.35); }
    poe(cobre, new T.TorusGeometry(.17, .014, 5, 18), .98, 1.47, 1.35); poe(cobre, new T.TorusGeometry(.11, .012, 5, 14), -.78, 1.55, 1.35);
    // cesto de carvão e o pote d'água de esfriar o cobre
    { const tr = M.trama; poe(tr, roda([[.2, 0], [.27, .14], [.3, .36], [.27, .4]], 12), .95, 0, -.75); for (let i = 0; i < 7; i++) { const g = new T.DodecahedronGeometry(.075); g.rotateY(i); poe(M.carvao, g, .95 + Math.cos(i * 2.4) * .13, .36 + (i % 2) * .04, -.75 + Math.sin(i * 2.4) * .13); } }
    poe(M.cer, roda([[.0, 0], [.16, 0], [.25, .14], [.27, .3], [.2, .44], [.15, .48], [.17, .52]], 14), -1.2, 0, -.7);
    // (pedido do Juan) "o Ferreiro tá num lugar muito nada a ver, no meio da estrada. Dá pra ser uma casa do Ferreiro": o rancho da forja.
    // (ideia da IA, sem o sim do Juan) forja não fecha parede, que o calor e a fumaça têm que sair: é um rancho oval de esteio e palha, aberto pro lado da vila,
    // com meia parede de barro do lado da estrada (corta o vento na brasa) e um chapéu solto no alto, por onde a fumaça sobe. O carrinho encosta debaixo do beiral
    const RANCHO = { c: [-1.2, .35], a: 3.2, b: 1.75, vira: .37, esteios: [20, 55, 160, 200, 250, 290, 340], parede: [-55, 60] }; // centro, meio comprimento e meia largura (m), o giro pra ficar de comprido com o caminho, onde tem esteio e de onde até onde vai a meia parede (graus)
    { const R = RANCHO, cf = Math.cos(R.vira), sf = Math.sin(R.vira), em = (g) => { g = ni(g); g.rotateY(-R.vira); return g; }, noAro = (graus, k = 1) => { const t = graus * Math.PI / 180, u = Math.cos(t) * R.a * k, v = Math.sin(t) * R.b * k; return [R.c[0] + u * cf - v * sf, R.c[1] + u * sf + v * cf]; };
      const oval = (l, n = 30, de, quanto) => { const g = new T.LatheGeometry(V2(l), n, de, quanto).toNonIndexed(); g.scale(R.a, 1, R.b); return em(g); };
      poe(M.palha, oval([[1.3, 2.2], [1.06, 2.58], [.72, 3.2], [.4, 3.72], [.22, 3.92]]), R.c[0], 0, R.c[1]); poe(M.palha, oval([[.4, 4.12], [.22, 4.34], [.02, 4.46]], 18), R.c[0], 0, R.c[1]); // o telhado e o chapéu da fumaça
      for (const g of [0, 90, 180, 270]) { const [x, z] = noAro(g, .2); poe(M.madeira, new T.CylinderGeometry(.03, .03, .5, 5), x, 4.05, z); }
      { const g = new T.TorusGeometry(1, .03, 6, 40).rotateX(Math.PI / 2); g.scale(R.a, 2.2, R.b); poe(M.madeira, em(g), R.c[0], 2.5, R.c[1]); } // o frechal: a viga que corre por cima dos esteios
      for (const g of R.esteios) { const [x, z] = noAro(g); poe(M.madeira, new T.CylinderGeometry(.09, .115, 2.5, 8), x, 1.25, z); poe(cobre, new T.CylinderGeometry(.118, .118, .09, 10), x, 1.55, z); }
      { const [de, ate] = R.parede.map((g) => g * Math.PI / 180); poe(M.barro, oval([[.9, 0], [.9, 1.02], [.92, 1.08], [.96, 1.08], [.98, 1.02], [.98, 0]], 16, Math.PI / 2 - ate, ate - de), R.c[0], 0, R.c[1]); }
      forja.rancho = { esteios: R.esteios.map((g) => noAro(g)), parede: Array.from({ length: 8 }, (_, i) => noAro(R.parede[0] + (R.parede[1] - R.parede[0]) * i / 7, .94)) }; }
    const sol = fecha(forja, forja.ang); for (const [x, z] of forja.rancho.esteios) sol(x, z, .17); for (const [x, z] of forja.rancho.parede) sol(x, z, .3); sol(0, 0, .78); sol(-2.5, .25, .3); sol(.15, 1.35, .25); sol(-.8, 1.35, .12); sol(1.1, 1.35, .12); sol(.95, -.75, .34); sol(-1.2, -.7, .3);
    halo(new T.Vector3(-.75, 0, 0).applyMatrix4(new T.Matrix4().makeRotationY(forja.ang).setPosition(forja.x, 0, forja.z)), .2, 1.5, 0xff7a2a); }

  // ---- o canto da Oleira: forno de queimar, tábua com pote secando, monte de barro e os potes prontos ----
  { // forno de queimar: mais largo e mais baixo que a forja, com uma fresta de brasa
    poe(M.barro, roda([[.8, 0], [.84, .1], [.8, .4], [.62, .7], [.34, .86], [.14, .9], [.14, .84]], 16)); poe(M.barro, new T.TorusGeometry(.2, .06, 6, 12, Math.PI).rotateY(Math.PI / 2), -.78, .1, 0);
    poe(brasa, new T.CircleGeometry(.17, 10, 0, Math.PI).rotateY(-Math.PI / 2), -.815, .1, 0); pedras(10, .14, .06, .92, 1.1);
    // a tábua em dois tocos, com pote cru secando: nenhum igual ao outro
    for (const s of [-1, 1]) poe(M.madeira, new T.CylinderGeometry(.14, .16, .42, 8), -2.1, .21, s * .7); poe(M.mesa, new T.BoxGeometry(.46, .06, 1.95), -2.1, .45, 0);
    const formas = [[[0, 0], [.07, 0], [.12, .08], [.13, .17], [.09, .25], [.07, .27], [.085, .3]], [[0, 0], [.09, 0], [.15, .05], [.16, .1], [.15, .13]], [[0, 0], [.05, 0], [.085, .1], [.07, .22], [.04, .3], [.05, .34]], [[0, 0], [.08, 0], [.13, .1], [.11, .2], [.12, .23]], [[0, 0], [.06, 0], [.1, .06], [.1, .15], [.06, .21], [.07, .24]]];
    formas.forEach((f, i) => poe(i < 3 ? cru : M.cer, roda(f, 12), -2.1 + (i % 2 ? .05 : -.04), .48, -.78 + i * .39));
    // o monte de barro com o pano molhado por cima, e a cuia d'água
    { const g = new T.SphereGeometry(.42, 10, 7); g.scale(1.2, .5, 1); poe(cru, g, -1.2, .12, 1.35); const p = new T.SphereGeometry(.3, 10, 6, 0, 6.283, 0, 1.3); p.scale(1.3, .62, 1.1); poe(mundo.mat.palha, p, -1.25, .17, 1.38); }
    poe(M.cer, roda([[0, 0], [.1, 0], [.2, .08], [.22, .14]], 12), -1.95, 0, 1.3);
    // potes prontos, no chão: dois grandes e um deitado
    poe(M.cer, roda([[0, 0], [.16, 0], [.3, .2], [.33, .42], [.24, .62], [.17, .68], [.2, .74]], 14), .4, 0, 1.4); poe(M.cer, roda([[0, 0], [.13, 0], [.24, .16], [.26, .34], [.18, .5], [.13, .55], [.16, .6]], 14), 1.0, 0, 1.1);
    poe(M.cer, roda([[0, 0], [.1, 0], [.19, .12], [.2, .26], [.13, .38], [.1, .42], [.12, .46]], 12).rotateZ(1.45).rotateY(.6), .75, .2, 1.95);
    poe(M.cer, roda([[0, 0], [.1, 0], [.17, .1], [.19, .23], [.13, .35], [.1, .39], [.13, .43]], 12), -.36, 0, 1.36);
    const sol = fecha(oleira, oleira.ang); sol(-.36, 1.25, .3); sol(-1.32, -.4, .22); // sem estes dois, dava pra entrar no vão entre o forno e a banca e não achar a saída
    sol(0, 0, .95); sol(-2.1, -.5, .42); sol(-2.1, .5, .42); sol(-1.2, 1.35, .5); sol(.4, 1.4, .36); sol(1.0, 1.1, .3);
    halo(new T.Vector3(-.95, 0, 0).applyMatrix4(new T.Matrix4().makeRotationY(oleira.ang).setPosition(oleira.x, 0, oleira.z)), .16, 1.1, 0xff7a2a); }
}
