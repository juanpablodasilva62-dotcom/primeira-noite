// (ideia da IA, sem o sim do Juan) O que faz a vila e o céu parecerem vivos sem custar nada: fumaça subindo das casas, bando de pássaro voltando pro pouso no fim da tarde pétala caindo dos ipês, faísca na forja e neblina baixa na beira da estrada.
// Tudo anda dentro da placa de vídeo: o jogo só avisa a hora. Nada aqui tem corpo, então não muda por onde se anda nem o que o caçador vê.
import * as T from '../lib/three.js';
import { altura, curva } from './mundo.js';

export const VIDA = {
  fumaca: { tufos: 9, sobe: 6, leva: 11, vento: [2.2, .8], abre: [.7, 2.9], forca: .24 }, // tufos por casa, quanto sobe (m), em quantos segundos, pra onde o vento leva (m), do tamanho que nasce ao que morre, e o quanto tapa
  bandos: [{ aves: 9, raio: 62, alto: 30, volta: 80, meio: [-12, -30] }, { aves: 6, raio: 36, alto: 22, volta: -60, meio: [-26, 2] }], // quantas aves, o raio da volta (m), a altura, em quantos segundos dá a volta, e o meio dela
  faiscas: { quantas: 14, compasso: 1.15, bate: 0, voa: .75, tam: .011 }, // faíscas por martelada, batidas por segundo e em que ponto da batida o martelo cai (os mesmos do braço do Ferreiro no jogo.js), até onde voam (m) e o tamanho
  petalas: { porIpe: 9, cai: 9, roda: 3.4, tam: .095, some: 46 }, // pétalas no ar por ipê, em quantos segundos caem, até que distância do tronco (m), o tamanho e a partir de quantos metros não se vê
  bruma: { panos: 46, de: -12, ate: -150, beira: [5.5, 18], larga: [11, 19], alta: [1.3, 2.1], forca: .19, perto: [5, 15], longe: [48, 78] }, // neblina baixa na beira da estrada, de noite e de manhã cedo: quantos panos, de que z a que z, a que distância do meio da estrada (m), largura e altura de cada um (m), o quanto tapa, e de onde a onde ela some perto e longe de você
  asa: 1.5, bate: 7,                          // o tamanho de cada asa (m) e quantas batidas em 2π segundos
};
const sorte = (() => { let s = 4211; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // sempre igual, e sem gastar o sorteio do mundo

export function criarVida({ cena, saidas, ipes = [], pedra, casas = [] }) {
  const u = { uFerro: { value: 0 }, uT: { value: 0 }, uCor: { value: new T.Color() }, uForca: { value: 0 }, uDia: { value: 1 }, uBruma: { value: 0 }, uAr: { value: new T.Color() } };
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
  // pétala de ipê: cai da copa girando, e some de longe. De noite quase não se vê
  { const Q = VIDA.petalas, p = [], o = [], f = [], ix = [];
    for (const t of ipes) for (let i = 0; i < Q.porIpe; i++) { const a = sorte() * 6.283, r = Math.sqrt(sorte()) * Q.roda * t.s, n = p.length / 3, d = [(i + sorte()) / Q.porIpe, sorte() * 6.283, (5 + sorte() * 3) * t.s]; for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(cx, cy, 0); o.push(t.x + Math.cos(a) * r, t.y, t.z + Math.sin(a) * r); f.push(...d); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    if (p.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aOnde', new T.Float32BufferAttribute(o, 3)); g.setAttribute('aFase', new T.Float32BufferAttribute(f, 3)); g.setIndex(ix);
      const m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, transparent: true, depthWrite: false, fog: false,
        vertexShader: `attribute vec3 aOnde, aFase; uniform float uT; varying float vA; varying vec2 vQ;
          void main() { vQ = position.xy; float v = fract(uT / ${Q.cai.toFixed(1)} + aFase.x), g = uT * 2.3 + aFase.y;
            vec3 c = aOnde + vec3(sin(g * .6) * .5 + v * .8, aFase.z * (1. - v), cos(g * .5) * .5);
            vec3 q = c + (vec3(cos(g), sin(g) * .6, sin(g)) * position.x + vec3(-sin(g) * .4, .5, cos(g) * .7) * position.y) * ${Q.tam.toFixed(3)};
            vec4 mv = viewMatrix * vec4(q, 1.); vA = smoothstep(0., .06, v) * smoothstep(1., .9, v) * smoothstep(${Q.some.toFixed(1)}, ${(Q.some * .6).toFixed(1)}, -mv.z); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: 'uniform float uDia; varying float vA; varying vec2 vQ; void main() { if (vA < .02 || dot(vQ, vQ) > 1.) discard; gl_FragColor = vec4(vec3(.92, .5, .05) * (.04 + .96 * uDia), vA * (.25 + .75 * uDia)); }' });
      const o2 = new T.Mesh(g, m); o2.frustumCulled = false; o2.renderOrder = 2; cena.add(o2); } }
  // faísca da forja: salta do sino na hora em que o martelo cai, sobe um palmo e apaga caindo
  if (pedra) { const Q = VIDA.faiscas, p = [], f = [], ix = [];
    for (let i = 0; i < Q.quantas; i++) { const a = sorte() * 6.283, n = p.length / 3, d = [Math.cos(a) * (.3 + sorte() * .7), .5 + sorte() * .9, Math.sin(a) * (.3 + sorte() * .7), .6 + sorte() * .4]; for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(cx, cy, 0); f.push(...d); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aVai', new T.Float32BufferAttribute(f, 4)); g.setIndex(ix);
    const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 aVai; uniform float uT; varying float vA; varying vec2 vQ;
        void main() { float v = fract(uT * ${Q.compasso.toFixed(2)} - ${Q.bate.toFixed(2)}) / (.3 * aVai.w); vQ = position.xy; vA = step(v, 1.) * (1. - v);
          vec3 c = vec3(${pedra.x.toFixed(3)}, ${pedra.y.toFixed(3)}, ${pedra.z.toFixed(3)}) + aVai.xyz * v * ${Q.voa.toFixed(2)} - vec3(0., 1.6 * v * v, 0.);
          vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * ${Q.tam.toFixed(3)} * (1. + vA); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform float uFerro; varying float vA; varying vec2 vQ; void main() { float a = vA * uFerro * smoothstep(1., .2, dot(vQ, vQ)); if (a < .01) discard; gl_FragColor = vec4(vec3(1., .5, .14) * a * 1.6, a); }' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; cena.add(o); }
  const cor = new T.Color();
  let bruma;
  // bruma: panos largos e baixos, virados pra câmera, parados na beira da estrada. Somem antes de encostar em você, pra nunca virar uma parede na cara
  { const B = VIDA.bruma, p = [], o = [], f = [], ix = [], en = (q) => q[0] + sorte() * (q[1] - q[0]);
    for (let i = 0; i < B.panos; i++) { const z = B.de + (B.ate - B.de) * (i + sorte() * .7) / B.panos, x = curva(z) + (i % 2 ? 1 : -1) * en(B.beira), n = p.length / 3, d = [en(B.larga) / 2, en(B.alta) / 2, sorte() * 6.283]; if (casas.some((k) => Math.hypot(k.x - x, k.z - z) < 13)) continue; // perto de casa, não: o pano é largo e entrava pela parede
      for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(cx, cy, 0); o.push(x, altura(x, z) + d[1] * .8, z); f.push(...d); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aOnde', new T.Float32BufferAttribute(o, 3)); g.setAttribute('aFase', new T.Float32BufferAttribute(f, 3)); g.setIndex(ix);
    const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 aOnde, aFase; uniform float uT; varying vec2 vQ; varying float vA;
        void main() { vec3 c = aOnde + vec3(sin(uT * .06 + aFase.z) * 1.6, sin(uT * .11 + aFase.z * 2.) * .12, cos(uT * .05 + aFase.z) * 1.2); vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * aFase.xy; vQ = position.xy;
          vA = smoothstep(${B.perto[0].toFixed(1)}, ${B.perto[1].toFixed(1)}, -mv.z) * smoothstep(${B.longe[1].toFixed(1)}, ${B.longe[0].toFixed(1)}, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uAr; uniform float uBruma; varying vec2 vQ; varying float vA;
        void main() { float e = smoothstep(1., 0., dot(vQ, vQ)), a = e * e * e * vA * uBruma * ${B.forca.toFixed(2)}; if (a < .004) discard; gl_FragColor = vec4(uAr, a); }` });
    bruma = new T.Mesh(g, m); bruma.frustumCulled = false; bruma.renderOrder = 3; cena.add(bruma); }
  // t: o relógio do jogo. noite: 0 de tarde, 1 de noite fechada. nevoa: a cor do ar agora. ferro: 1 com o Ferreiro batendo, 0 parado
  // leve: o aparelho tá sofrendo (o jogo.js avisa quando baixa a qualidade): a neblina é a primeira a sair, porque é a que mais pinta por cima
  return { leve(v) { bruma.visible = !v; }, passo(t, noite, nevoa, ferro = 0, quanta = noite) { u.uBruma.value = quanta; u.uAr.value.copy(nevoa).multiplyScalar(1.3 + .9 * noite); /* de noite um pouco mais clara que o ar, senão não aparece; a cor é a do ar */ u.uFerro.value = ferro; u.uT.value = t; u.uForca.value = VIDA.fumaca.forca * (1 - .45 * noite); u.uCor.value.copy(cor.setRGB(.74, .68, .64)).lerp(nevoa, .35 + .4 * noite); u.uDia.value = 1 - noite; aves.visible = noite < .98; } };
}
