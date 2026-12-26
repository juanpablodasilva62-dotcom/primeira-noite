// A abertura: seis quadros dentro do próprio jogo, com legenda. Quem é você, onde tá, o que é luz branca, quem é a Vigília, o que a vó tem e o que falta.
// O chão cinza e o mascarado na estrada entram aqui pra ninguém depender de conversa pra saber por que eles primeiro só olham e depois caçam.
// Clique (ou E, ou o dedo) passa o quadro. Os textos estão em falas.js (ABRE).
import * as T from '../lib/three.js';
import { altura, ALDEIA } from './mundo.js';
import { ABRE } from './falas.js';
import * as som from './som.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// o sopro de luz, mostrado enquanto a legenda explica: a luz sobe da terra, acende perto do rosto da Oleira e volta pra terra (segundos dentro do quadro)
const SOPRO = { sobe: 1, acende: 2.3, desce: 3.9, chega: 5, some: 5.5, alto: 1.22, tam: .36, forca: 5, chao: 2.1 }; // chao: até onde a terra perde a cor enquanto a luz tá no ar
const lim = (v) => Math.min(1, Math.max(0, v)), macio = (v) => v * v * (3 - 2 * v);

export function criarAbertura({ cena, j, LARC, noChao, VOVO, vo, dica, oleira, empresta, luzinha, luz, acabou, guarda, VELHO }) {
  // o pote vazio em cima da mesa: escuro por dentro, e do lado o farelo da última folha
  { const c = noChao(LARC, .12, .02), dentro = new T.Mesh(new T.LatheGeometry([[0, .004], [.052, .004], [.112, .045], [.134, .126], [.104, .207], [.055, .243], [.072, .279]].map(([r, y]) => new T.Vector2(r, y)), 22), new T.MeshBasicMaterial({ color: 0x160c07, side: T.BackSide })); dentro.position.set(c.x, c.y + .45, c.z); cena.add(dentro);
    const l = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + .6, r = .2 + (i % 4) * .035, g = new T.CircleGeometry(.03, 3).scale(1, .32, 1).rotateX(-Math.PI / 2).rotateY(i * 1.9); g.translate(Math.cos(a) * r * .8 + .06, .003 + i * .0006, Math.sin(a) * r * .7 + .1); l.push(g); }
    const farelo = new T.Mesh(T.mergeGeometries(l), new T.MeshStandardMaterial({ color: 0x6f7a35, roughness: 1, side: T.DoubleSide, emissive: 0x20240c })); farelo.position.copy(dentro.position); farelo.rotation.y = LARC.t || 0; cena.add(farelo); }
  let n = -1, t = 0, dura = 0, troca = 0; const preto = (v) => document.getElementById('preto').classList.toggle('on', v), Q = [];
  // cada quadro: de onde a câmera sai, onde chega e pra onde olha
  function monta() {
    const h = altura(ALDEIA.x, ALDEIA.z), a = noChao(LARC, .5, 1.75), b = noChao(LARC, -.05, 1.05), v = vo.o.position, m = noChao(LARC, .12, .02), p = noChao(LARC, .46, .92), q = noChao(LARC, .32, .6), o = oleira.p, l = oleira.lado;
    Q[0] = [V(3.5, h + 6.6, 13), V(-.5, h + 5.2, 10.4), V(ALDEIA.x + 2, h + 1.6, ALDEIA.z)];
    Q[1] = [V(o.x + l.x * 3.6 + .9, o.y + 1.75, o.z + l.z * 3.6 - .6), V(o.x + l.x * 2.5 + .4, o.y + 1.6, o.z + l.z * 2.5 - .3), V(o.x - l.x * .4, o.y + 1.12, o.z - l.z * .4)];
    const vy = altura(VELHO.x, VELHO.z), g = guarda.k.o.position.set(guarda.x, 0, guarda.z), gy = altura(g.x, g.z); guarda.k.ang = 0; Object.assign(guarda.k, { est: 'olha', sus: 0, cabeca: 0, apagado: false, pose: null, vel: 0 });
    Q[2] = [V(VELHO.x + 8.5, vy + 4.4, VELHO.z + 7.5), V(VELHO.x + 6.2, vy + 2.9, VELHO.z + 5.2), V(VELHO.x, vy + .5, VELHO.z)];
    Q[3] = [V(g.x + 1.1, gy + .7, g.z + 3.9), V(g.x + .45, gy + .95, g.z + 2.3), V(g.x, gy + 1.5, g.z)]; // de baixo pra cima: ele fica grande
    Q[4] = [V(a.x, a.y + 1.5, a.z), V(b.x, b.y + 1.38, b.z), V(v.x, v.y + .98, v.z)];
    Q[5] = [V(p.x, p.y + 1.42, p.z), V(q.x, q.y + 1.26, q.z), V(m.x, m.y + .6, m.z)];
  }
  function quadro(k) { n = k; t = 0; if (n >= ABRE.length) { n = -1; dica(''); preto(true); troca = .45; return; } dura = 2 + ABRE[n].length * .052; dica(ABRE[n]); if (n === 3) som.alarme(); if (n === 4) { som.tosse(); VOVO.tosse = 1.1; } }
  function sopra() {
    const S = SOPRO; if (n !== 1) empresta(0, 0, 1, 0); const vale = n === 1 ? lim((t - S.sobe) / .4) * (1 - lim((t - S.chega) / (S.some - S.chega))) : 0; luzinha.visible = vale > .01; if (!luzinha.visible) return;
    const o = oleira.p, l = oleira.lado, u = macio(lim((t - S.sobe) / (S.acende - S.sobe))), v = macio(lim((t - S.desce) / (S.chega - S.desce))), alto = u * (1 - v), aceso = lim((t - S.acende) / .25) * (1 - v), fora = .6 - .2 * alto + Math.sin(t * 2.1) * .05;
    luzinha.position.set(o.x + l.x * .5 + l.z * fora, altura(o.x, o.z) + .06 + S.alto * alto, o.z + l.z * .5 - l.x * fora); const pulso = 1 + .35 * Math.exp(-Math.max(0, t - S.acende) * 3.5) * (t > S.acende ? 1 : 0) + Math.sin(t * 9) * .05;
    luzinha.scale.setScalar(S.tam * (.45 + .55 * aceso) * pulso); luzinha.material.opacity = vale; luz.position.copy(luzinha.position); luz.distance = 6; luz.intensity = S.forca * vale * (.35 + .65 * aceso) * pulso;
    empresta(luzinha.position.x, luzinha.position.z, S.chao, Math.min(1, u * 1.5) * (1 - v)); if (u > 0 && !Q.som) { Q.som = 1; som.lume(1); } if (v >= 1 && Q.som === 1) { Q.som = 2; som.lume(2); }
  }
  function comecar() { Q.tossiu = Q.som = 0; troca = 0; monta(); quadro(0); }
  function passa() { if (n >= 0 && t > .35) quadro(n + 1); }
  function passo(dt) { if (troca > 0) { troca -= dt; if (troca <= 0) { preto(false); acabou(); } return; } if (n < 0) return; t += dt; if (n === 4 && t > dura - 1.6 && !(VOVO.tosse > 0) && !Q.tossiu) { Q.tossiu = 1; som.tosse(); VOVO.tosse = 1.1; } if (t > dura) quadro(n + 1); }
  function camera(c) { const [de, ate, alvo] = Q[n < 0 ? 5 : n], u = Math.min(1, t / (dura || 1)), k = u * (2 - u); c.position.lerpVectors(de, ate, n < 0 ? 1 : k); c.lookAt(alvo); }
  return { comecar, passa, passo, camera, sopra, on: () => j.fase === 'abre', noite: () => n === 3, guarda: () => n === 3 };
}
