// A semente: a folha saiu do pé e uma semente veio junto. Antes de correr, ele planta no mesmo lugar (quem tira, devolve).
// De manhã ela aparece de novo: se a terra recebeu de volta o que perdeu, brota.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import { fazMao } from './mao.js';

export const SEMENTE = {
  dura: 3.6,                       // segundos, do momento em que ela cai na palma até ele levantar
  palma: [-.05, -.17, -.44],       // onde a palma mostra a semente (metros, vistos da câmera)
  lado: .3, frente: .42,           // onde ele planta: pro lado do pé e pra perto de você
  broto: .34,                      // altura do broto de manhã
  nasce: [1.2, 5],                 // de quando a quando ele cresce, no amanhecer (segundos)
};
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };

export function criarSemente({ cena, cam, mats, tx, P, FOLHA }) {
  const S = SEMENTE, mao = new T.Group(), h = fazMao(mats, 1.6, 'palma'); h.scale.x = -1; h.rotation.z = Math.PI / 2; mao.add(h); mao.rotation.order = 'ZXY'; mao.visible = false; cam.add(mao);
  // casca listrada, do tamanho de um grão de milho: exagerada de propósito, senão ninguém vê
  const grao = new T.Mesh(new T.SphereGeometry(.013, 14, 10).scale(.8, 1.25, .7), new T.MeshStandardMaterial({ color: 0x8a6a3c, roughness: .45, emissive: 0x6a4a16, emissiveIntensity: .8 })); grao.visible = false; cena.add(grao);
  const luz = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(1.4, .9, .3), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); luz.visible = false; cena.add(luz);
  const cova = new T.Group(); cova.visible = false; cena.add(cova); const terra = new T.MeshStandardMaterial({ color: 0x9a5230, roughness: 1, emissive: 0x3a1a0c, emissiveIntensity: .5 });
  const monte = new T.Mesh(new T.SphereGeometry(.13, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), terra); { const p = monte.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + Math.sin(p.getX(i) * 71 + p.getZ(i) * 53) * .07; p.setXYZ(i, p.getX(i) * n, p.getY(i) * .5 * n, p.getZ(i) * n); } monte.geometry.computeVertexNormals(); } cova.add(monte);
  // o broto: um talo que sobe torto, duas folhas redondas embaixo e duas já serrilhadas em cima
  const broto = new T.Group(), verde = new T.MeshStandardMaterial({ color: 0x7cc242, roughness: .6, side: T.DoubleSide, emissive: 0x3f7a1a, emissiveIntensity: .7 }); broto.visible = false; cova.add(broto);
  { const A = S.broto, c = new T.CatmullRomCurve3([[0, 0, 0], [.02, .35, .01], [-.012, .7, 0], [0, 1, 0]].map((v) => new T.Vector3(v[0] * A * 3, v[1] * A, v[2] * A))); broto.add(new T.Mesh(new T.TubeGeometry(c, 14, .007, 7), verde));
    const folha = (comp, larg, dente) => { const n = 12, p = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(Math.PI * Math.pow(u, .75)) * larg * (dente && i % 2 ? .78 : 1), y = Math.sin(u * 2.2) * comp * .3; p.push(-w, y + w * .35, u * comp, 0, y, u * comp, w, y + w * .35, u * comp); if (i < n) { const a = i * 3; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const redonda = folha(.1, .034), serra = folha(.17, .034, true); for (const [g, y, gira] of [[redonda, .62, .4], [redonda, .62, .4 + Math.PI], [serra, .98, 1.9], [serra, .98, 1.9 + Math.PI], [serra, 1, .5]]) { const m = new T.Mesh(g, verde); m.position.y = A * y; m.rotation.y = gira; broto.add(m); } }
  const onde = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); let feito = 0;
  function marca() { const dx = P.x - FOLHA.x, dz = P.z - FOLHA.z, d = Math.hypot(dx, dz) || 1; onde.set(FOLHA.x + dx / d * S.frente - dz / d * S.lado, 0, FOLHA.z + dz / d * S.frente + dx / d * S.lado); onde.y = altura(onde.x, onde.z); cova.position.copy(onde); }
  // t: segundos desde que a semente caiu na palma. Devolve { pitch, yaw } pra onde olhar, ou null quando acabou
  function planta(t, som) {
    if (!t) { marca(); feito = 0; } const u = t / S.dura, sobe = suave(u / .16), vai = suave((u - .38) / .22), volta = suave((u - .8) / .2);
    mao.visible = true; mao.position.set(mix(S.palma[0], -.07, vai), S.palma[1] - (1 - sobe) * .4 - volta * .5, mix(S.palma[2], -.62, vai)); { const v = suave((u - .42) / .16); mao.rotation.set(mix(-.8, -1.3, v), mix(-.5, -.1, v), mix(.1, -2.9, v)); } // vira a palma pra baixo: solta, e fica em cima da cova assentando a terra
    cam.updateMatrixWorld(); a.set(S.palma[0], S.palma[1] + .03, S.palma[2] + .01).applyMatrix4(cam.matrixWorld); const cai = lim((u - .1) / .1, 0, 1), solta = suave((u - .44) / .16); b.copy(onde).setY(onde.y + .02); grao.position.lerpVectors(a, b, solta); if (cai < 1) grao.position.y += (1 - cai * cai) * .3; grao.rotation.set(t * .7, 0, .5 + cai * 2);
    const some = suave((u - .62) / .12); grao.visible = luz.visible = u > .1 && some < 1; luz.position.copy(grao.position); luz.scale.setScalar(.16); luz.material.opacity = .5 * (1 - some); cova.visible = u > .56; monte.scale.setScalar(Math.max(.01, suave((u - .56) / .2)));
    if (u > .2 && feito < 1) { feito = 1; som?.(0); } if (u > .6 && feito < 2) { feito = 2; som?.(1); }
    if (u >= 1) { mao.visible = grao.visible = luz.visible = false; return null; } return { baixa: sobe * (1 - volta), x: mix(FOLHA.x, onde.x, .7), z: mix(FOLHA.z, onde.z, .7), pitch: mix(mix(-.45, -.95, vai), -.1, volta) };
  }
  // de manhã. t: segundos do plano do chão; brota: a terra recebeu de volta o que perdeu
  function manha(t, brota) { if (!cova.visible) return; const k = brota ? suave((t - S.nasce[0]) / (S.nasce[1] - S.nasce[0])) : 0; broto.visible = k > 0; broto.scale.setScalar(Math.max(.01, k)); broto.rotation.y = (1 - k) * 1.4; broto.rotation.z = Math.sin(t * 1.3) * .04; }
  function zera() { mao.visible = grao.visible = luz.visible = cova.visible = broto.visible = false; }
  return { planta, manha, zera, onde, mao, cova };
}
