// O fumo da vó (dito pelo Juan): a roça que ela planta do lado da casa, as folhas secando no varal e o cachimbo de barro.
// Nada disso tem texto: você passa pela roça toda vez que sai de casa. O cachimbo fica apagado do lado dela e, depois do remédio, emborcado. (emborcado: ideia da IA, sem o sim do Juan)
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import { tubo } from './mata.js';

export const FUMO = {
  roca: [-4.9, -7.15], vira: .3,              // o meio da roça e o quanto ela gira
  fileiras: 2, pes: 4, vao: [.62, .85],        // quantas fileiras, quantos pés em cada, e a distância entre eles (metros)
  alto: [.95, 1.3], folhas: 13, folha: .46,    // a altura do pé, quantas folhas e o tamanho da maior
  varal: { onde: [0, -1.1], largo: 1.9, alto: 1.32, folhas: 11 }, // onde as folhas secam, a partir do meio da roça
  toco: [-1.9, -.85], cachimbo: .19,           // onde o toco fica dentro de casa (medidas da casa) e o comprimento do cachimbo
};
const V = (x, y, z) => new T.Vector3(x, y, z), OURO = 2.39996;
const sorte = (() => { let s = 77; return (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; })(); // sempre a mesma roça

// uma folha larga, com nervura funda no meio, que nasce no caule e cai na ponta. m põe ela no lugar
function folha(G, m, tam, largo, cai, cor, murcha = 0) {
  const N = 6, M = 4, i0 = G.p.length / 3, v = V(), w = T.MathUtils;
  for (let i = 0; i <= N; i++) for (let k = 0; k <= M; k++) {
    const u = i / N, s = k / M * 2 - 1, meia = largo * tam * Math.pow(Math.sin(Math.PI * Math.pow(u * .97 + .015, .8)), .8) * (1 - murcha * .45), ang = u * cai;
    v.set(s * meia, -Math.sin(ang) * u * tam * .62 + Math.abs(s) * meia * (.32 + murcha) + Math.sin(u * 15 + s * 2) * .012 * Math.abs(s), Math.cos(ang * .7) * u * tam).applyMatrix4(m); G.p.push(v.x, v.y, v.z);
    const luz = (s === 0 ? 1.28 : .82 + .2 * Math.abs(s)) * (.8 + .3 * u) * (1 + .06 * Math.sin(i * 7 + k * 3)); G.c.push(w.clamp(cor[0] * luz, 0, 1), w.clamp(cor[1] * luz, 0, 1), w.clamp(cor[2] * luz, 0, 1));
    if (i && k) { const a = i0 + (i - 1) * (M + 1) + k - 1, b = a + M + 1; G.x.push(a, b, a + 1, b, b + 1, a + 1); }
  }
}
const novo = () => ({ p: [], c: [], x: [] });
function malha(G, brilho = .1) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.c, 3)); g.setIndex(G.x); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .85, emissive: 0x3a4a1c, emissiveIntensity: brilho })); m.castShadow = m.receiveShadow = true; return m; }

export function criarFumo({ cena, mundo, tx, noChao, casa }) {
  const F = FUMO, roca = new T.Group(), verde = novo(), seca = novo(), talos = [], flores = [], [cx, cz] = F.roca, m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  roca.position.set(cx, altura(cx, cz), cz); roca.rotation.y = F.vira; cena.add(roca);
  const chao = (x, z) => { const s = Math.sin(F.vira), k = Math.cos(F.vira), wx = cx + x * k + z * s, wz = cz - x * s + z * k; return altura(wx, wz) - roca.position.y; };
  // os pés: cada um num montinho de terra, folha grande embaixo e pequena em cima, flor rosada na ponta
  const terra = []; for (let f = 0; f < F.fileiras; f++) for (let n = 0; n < F.pes; n++) {
    const x = (n - (F.pes - 1) / 2) * F.vao[0] + sorte(-.05, .05), z = (f - (F.fileiras - 1) / 2) * F.vao[1] + sorte(-.05, .05), y = chao(x, z), h = sorte(...F.alto), torto = sorte(-.05, .05), giro = sorte(0, 6);
    { const g = new T.SphereGeometry(.24, 9, 6); g.scale(1, .32, 1); g.translate(x, y, z); terra.push(g); }
    talos.push(tubo([V(x, y, z), V(x + torto * .5, y + h * .5, z + torto), V(x + torto, y + h, z)], .021, .009, 5));
    for (let i = 0; i < F.folhas; i++) { const u = i / (F.folhas - 1), a = giro + i * OURO, tam = F.folha * (1 - .62 * u) * sorte(.9, 1.1), amarela = u < .16 ? .5 : 0, k = sorte(.9, 1.1); e.set(-(.12 + u * .75), a, 0, 'YXZ'); q.setFromEuler(e); m.compose(V(x + torto * u, y + h * (.1 + .82 * u), z), q, V(1, 1, 1)); folha(verde, m, tam, .3, .95 - .45 * u, [(.2 + .22 * amarela + .06 * u) * k, (.36 + .04 * amarela + .06 * u) * k, .11 * k]); }
    for (let i = 0; i < 7; i++) { const a = i * OURO, g = new T.ConeGeometry(.019, .075, 6, 1, true); g.rotateX(Math.PI); g.translate(0, .04, 0); g.rotateX(.75); g.rotateY(a); g.translate(x + torto + Math.sin(a) * .03, y + h + (i % 3) * .022, z + Math.cos(a) * .03); flores.push(g); }
  }
  const J = T.mergeGeometries, som = (o) => { o.castShadow = o.receiveShadow = true; roca.add(o); return o; };
  som(new T.Mesh(J(terra), new T.MeshStandardMaterial({ color: 0x6b3220, roughness: 1 }))); som(new T.Mesh(J(talos), new T.MeshStandardMaterial({ color: 0x6a7a3a, roughness: .9 }))); som(new T.Mesh(J(flores), new T.MeshStandardMaterial({ color: 0xd98a92, roughness: .8, side: T.DoubleSide, emissive: 0x5a2a30, emissiveIntensity: .3 }))); som(malha(verde, .16));
  // o varal: duas forquilhas, uma corda e as folhas viradas pra baixo, da mais verde pra mais seca
  { const A = F.varal, [vx, vz] = A.onde, pau = [], y0 = chao(vx - A.largo / 2, vz), y1 = chao(vx + A.largo / 2, vz);
    for (const [l, y] of [[-1, y0], [1, y1]]) { const x = vx + l * A.largo / 2; pau.push(tubo([V(x, y - .1, vz), V(x + .02 * l, y + A.alto * .6, vz + .02), V(x, y + A.alto, vz)], .032, .024, 6), tubo([V(x, y + A.alto - .06, vz), V(x + .03, y + A.alto + .06, vz + .07)], .018, .012, 5), tubo([V(x, y + A.alto - .06, vz), V(x - .02, y + A.alto + .07, vz - .07)], .018, .012, 5)); }
    const corda = (u) => V(vx + (u - .5) * A.largo, y0 + (y1 - y0) * u + A.alto - .09 * Math.sin(u * Math.PI), vz);
    som(new T.Mesh(J(pau), mundo.mat.madeira)); som(new T.Mesh(tubo([0, .25, .5, .75, 1].map(corda), .008, .008, 5), new T.MeshStandardMaterial({ map: tx.corda, color: 0xd8c09a, roughness: 1 })));
    for (let i = 0; i < A.folhas; i++) { const u = (i + .7) / (A.folhas + .4), p = corda(u), s = i / (A.folhas - 1); e.set(Math.PI / 2 + sorte(-.1, .1), 0, 0, 'YXZ'); q.setFromEuler(new T.Euler(0, sorte(-.9, .9), 0)).multiply(new T.Quaternion().setFromEuler(e)); m.compose(p, q, V(1, 1, 1)); folha(seca, m, F.folha * sorte(.85, 1.05), .3, .25, [.36 + .16 * s, .34 - .1 * s, .12 - .02 * s], .5 + .5 * s); }
    som(malha(seca, .12)); }

  // dentro de casa, do lado dela: um toco com o cachimbo de barro e um punhado de fumo picado numa folha
  const toco = new T.Group(); toco.position.copy(noChao(casa, ...F.toco)); toco.rotation.y = casa.t; cena.add(toco);
  { const g = new T.LatheGeometry([[0, 0], [.17, 0], [.155, .06], [.13, .2], [.15, .33], [.165, .36], [0, .365]].map(([x, y]) => new T.Vector2(x, y)), 18), o = new T.Mesh(g, mundo.mat.madeira); o.castShadow = o.receiveShadow = true; toco.add(o); const P = novo(); m.compose(V(.05, .372, -.1), new T.Quaternion(), V(1, .35, 1)); folha(P, m, .17, .34, .1, [.42, .26, .1], .3); toco.add(malha(P)); const mt = []; for (let i = 0; i < 16; i++) { const f = new T.BoxGeometry(.004, .004, .03); f.rotateY(sorte(0, 6)); f.translate(.05 + sorte(-.025, .025), .384 + sorte(0, .01), -.02 + sorte(-.03, .03)); mt.push(f); } toco.add(new T.Mesh(J(mt), new T.MeshStandardMaterial({ color: 0x5a3416, roughness: 1 }))); }
  // o cachimbo: fornilho de barro queimado com um anel riscado, cano de taquara e a boca gasta de tanto uso
  const cachimbo = new T.Group(); cachimbo.scale.setScalar(1.3); { const C = F.cachimbo, barro = new T.MeshStandardMaterial({ color: 0xa4553a, roughness: .8, side: T.DoubleSide, emissive: 0x3a160a, emissiveIntensity: .35 }), g = new T.LatheGeometry([[0, .002], [.018, .004], [.026, .018], [.027, .032], [.024, .046], [.0265, .049], [.0265, .053], [.0235, .056], [.0245, .066], [.02, .067], [.017, .05], [.012, .024], [0, .02]].map(([x, y]) => new T.Vector2(x, y)), 20), f = new T.Mesh(g, barro), b = new T.Mesh(tubo([V(0, .016, .018), V(0, .02, .045), V(0, .03, .062)], .013, .011, 8), barro), cano = new T.Mesh(tubo([V(0, .027, .055), V(0, .042, C * .6), V(0, .05, C)], .0075, .006, 7), new T.MeshStandardMaterial({ color: 0xc9a565, roughness: .7 })), cinza = new T.Mesh(new T.CircleGeometry(.0165, 14).rotateX(-Math.PI / 2).translate(0, .055, 0), new T.MeshStandardMaterial({ color: 0x2a2320, roughness: 1 })); for (const o of [f, b, cano, cinza]) { o.castShadow = true; cachimbo.add(o); } toco.add(cachimbo); }
  // largou: apagado, de boca pra baixo. É o que diz que o remédio entrou no lugar dele
  function largou(sim) { cachimbo.position.set(-.05, sim ? .453 : .366, -.02); cachimbo.rotation.set(sim ? Math.PI : 0, 2.2, 0, 'YXZ'); }
  largou(false); return { roca, toco, cachimbo, largou, sim: false };
}
