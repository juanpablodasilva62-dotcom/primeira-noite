// (ideia da IA, sem o sim do Juan) O que faz a vila e o céu parecerem vivos sem custar nada: fumaça subindo das casas e bando de pássaro voltando pro pouso no fim da tarde.
// Tudo anda dentro da placa de vídeo: o jogo só avisa a hora. Nada aqui tem corpo, então não muda por onde se anda nem o que o caçador vê.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';

export const VIDA = {
  fumaca: { tufos: 9, sobe: 6, leva: 11, vento: [2.2, .8], abre: [.7, 2.9], forca: .24 }, // tufos por casa, quanto sobe (m), em quantos segundos, pra onde o vento leva (m), do tamanho que nasce ao que morre, e o quanto tapa
  bandos: [{ aves: 9, raio: 62, alto: 30, volta: 80, meio: [-12, -30] }, { aves: 6, raio: 36, alto: 22, volta: -60, meio: [-26, 2] }], // quantas aves, o raio da volta (m), a altura, em quantos segundos dá a volta, e o meio dela
  asa: 1.5, bate: 7,                          // o tamanho de cada asa (m) e quantas batidas em 2π segundos
};
const sorte = (() => { let s = 4211; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // sempre igual, e sem gastar o sorteio do mundo

export function criarVida({ cena, saidas }) {
  const u = { uT: { value: 0 }, uCor: { value: new T.Color() }, uForca: { value: 0 }, uDia: { value: 1 } };
  // fumaça: cada tufo é um quadrado virado pra câmera, que nasce pequeno na saída, sobe, abre e some
  { const F = VIDA.fumaca, p = [], o = [], f = [], ix = [];
    saidas.forEach(([x, y, z, r, k = 1]) => { for (let i = 0; i < F.tufos; i++) { const a = sorte() * 6.283, n = p.length / 3, fase = (i + sorte() * .6) / F.tufos; for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(cx, cy, k); o.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); f.push(fase, sorte()); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aOnde', new T.Float32BufferAttribute(o, 3)); g.setAttribute('aFase', new T.Float32BufferAttribute(f, 2)); g.setIndex(ix);
    const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 aOnde; attribute vec2 aFase; uniform float uT; varying vec2 vQ; varying float vV;
        void main() { float v = fract(uT / ${F.leva.toFixed(1)} + aFase.x), s = mix(${F.abre[0].toFixed(2)}, ${F.abre[1].toFixed(2)}, v) * position.z;
          vec3 c = aOnde + vec3(${F.vento[0].toFixed(2)} * v * v + sin(uT * .5 + aFase.y * 9.) * .25 * v, ${F.sobe.toFixed(1)} * v * (1. - .25 * v) * position.z, ${F.vento[1].toFixed(2)} * v * v + cos(uT * .4 + aFase.y * 7.) * .25 * v);
          vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * s; vQ = position.xy; vV = v; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCor; uniform float uForca; varying vec2 vQ; varying float vV;
        void main() { float d = dot(vQ, vQ), a = smoothstep(1., .15, d) * smoothstep(0., .12, vV) * (1. - vV) * (1. - vV) * uForca; if (a < .004) discard; gl_FragColor = vec4(uCor, a); }` });
    const o2 = new T.Mesh(g, m); o2.frustumCulled = false; o2.renderOrder = 3; cena.add(o2); }
  // pássaros: duas asas que dobram no meio. O bando dá a volta devagar, cada ave um pouco fora do lugar da outra
  const aves = new T.Group(); cena.add(aves);
  for (const b of VIDA.bandos) { const p = [], f = [], ix = [];
    for (let i = 0; i < b.aves; i++) { const fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1, n = p.length / 3, d = [fila * 2.6 + sorte(), lado * fila * 2.1 + sorte() - .5, sorte() * 1.6, sorte() * 6.283]; // em V: quem vem atrás abre pro lado
      for (const [x, z, w] of [[0, .3, 0], [0, -.16, 0], [-1, -.3, 1], [1, -.3, 1]]) { p.push(x, w, z); f.push(...d); } ix.push(n, n + 1, n + 2, n, n + 3, n + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aAve', new T.Float32BufferAttribute(f, 4)); g.setIndex(ix);
    const m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec4 aAve; uniform float uT;
        void main() { float a = uT * ${(6.283 / b.volta).toFixed(4)} - aAve.x / ${b.raio.toFixed(1)}, r = ${b.raio.toFixed(1)} + aAve.y, bt = sin(uT * ${VIDA.bate.toFixed(1)} + aAve.w);
          vec3 c = vec3(${b.meio[0].toFixed(1)} + cos(a) * r, ${b.alto.toFixed(1)} + aAve.z + sin(uT * .3 + aAve.w) * 1.2, ${b.meio[1].toFixed(1)} + sin(a) * r);
          vec2 fr = vec2(-sin(a), cos(a)) * ${b.volta > 0 ? '1.' : '-1.'}, la = vec2(fr.y, -fr.x);
          vec3 q = c + vec3(la.x, 0., la.y) * position.x * ${VIDA.asa.toFixed(2)} * (1. - .25 * abs(bt) * position.y) + vec3(fr.x, 0., fr.y) * position.z * ${VIDA.asa.toFixed(2)} + vec3(0., position.y * bt * ${(VIDA.asa * .6).toFixed(2)}, 0.);
          gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
      fragmentShader: 'uniform float uDia; void main() { if (uDia < .02) discard; gl_FragColor = vec4(.09, .06, .08, uDia * .9); }' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; aves.add(o); }
  const cor = new T.Color();
  // t: o relógio do jogo. noite: 0 de tarde, 1 de noite fechada. nevoa: a cor do ar agora
  return { passo(t, noite, nevoa) { u.uT.value = t; u.uForca.value = VIDA.fumaca.forca * (1 - .45 * noite); u.uCor.value.copy(cor.setRGB(.74, .68, .64)).lerp(nevoa, .35 + .4 * noite); u.uDia.value = 1 - noite; aves.visible = noite < .98; } };
}
