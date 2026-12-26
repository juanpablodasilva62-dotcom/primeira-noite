// O lampião: o mesmo objeto na mão dos mascarados, nos postes, nas casas e no pião do treino. É ele que você apaga o jogo inteiro.
// (pedido do Juan) "modelos também dos objetos 3D, das coisas mais importantes": a forma e a pintura vieram do Meshy (modelos/lampiao.glb).
// (ideia da IA, sem o sim do Juan) O de antes era lanterna de outro lugar, com telhadinho pontudo. Este sai das mãos daqui: a Oleira queima a tigela de óleo e as três
// hastes numa peça só de barro; o Ferreiro bate a tampa de cobre em escama de pinha, que é a árvore da região, com fresta pra fumaça sair. Pendura por cordão de algodão.
// O vidro que acende é feito aqui, porque ele precisa apagar, avisar golpe e, no Acendedor, quebrar.
// Todo lampião nasce com o ponto de pendurar na origem e o corpo pra baixo.
import * as T from '../lib/three.js';
export const LAMPIAO = {
  altura: .42,                       // da ponta do cordão ao pé, em metros
  luz: .285,                         // quanto o meio do vidro fica abaixo do ponto de pendurar
  aceso: 0xfff1c4, apagado: 0x3a2a1c, fume: .5, // a cor do vidro; e quanto ele tapa quando tá apagado (aparece a haste de trás)
  barro: [.62, .03],                 // quanto o corpo clareia com a própria chama: aceso, apagado
  vila: [.06, .6],                   // o mesmo pros da vila: de dia, de noite
};
const V2 = (l) => l.map(([r, y]) => new T.Vector2(r, y)), torno = (l, n) => new T.LatheGeometry(V2(l), n);

// uma fita de barro que sobe da tigela até a tampa, com frente e verso
function haste(ang) {
  const perfil = [[.111, -.398], [.124, -.366], [.126, -.332], [.121, -.298], [.102, -.255], [.084, -.21], [.072, -.172]], pos = [], uv = [], idx = [], L = .0145;
  perfil.forEach(([r, y], i) => { for (const [dr, s] of [[0, -1], [0, 1], [-.008, 1], [-.008, -1]]) { pos.push(s * L, y, r + dr); uv.push(s * .1 + .5, i / 6); } });
  for (let i = 0; i < perfil.length - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, b, b + 4, a, b + 4, a + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g.rotateY(ang);
}
// As peças do lampião de código. Servem pros da varanda (são muitos, e pequenos) e de reserva pros outros, até o arquivo chegar
let pecasProntas = null;
export const pecas = () => pecasProntas ||= {
  tampa: T.mergeGeometries([torno([[.076, -.172], [.085, -.176], [.084, -.146], [.074, -.117], [.055, -.095], [.026, -.078], [0, -.069]], 14), new T.TorusGeometry(.0155, .0032, 5, 12).translate(0, -.05, 0), new T.CylinderGeometry(.0045, .0045, .036, 5).translate(0, -.018, 0)]),
  barro: T.mergeGeometries([torno([[0, -.42], [.093, -.42], [.093, -.398], [.08, -.394], [.11, -.369], [.12, -.343], [.11, -.343], [.082, -.373], [0, -.386]], 16), haste(0), haste(2.094), haste(4.189)]),
  vidro: vidro(),
};
// o vidro: uma gota larga embaixo e estreita em cima, mais clara onde a chama fica
function vidro() {
  const g = torno([[0, -.384], [.044, -.384], [.073, -.373], [.089, -.347], [.0915, -.32], [.085, -.289], [.073, -.254], [.06, -.219], [.052, -.184], [.049, -.158]], 16), y = g.attributes.position, c = new Float32Array(y.count * 3);
  for (let i = 0; i < y.count; i++) { const t = (y.getY(i) + .384) / .226, f = Math.exp(-Math.pow((t - .3) / .34, 2)), k = .4 + .62 * f; c.set([k, k * (.6 + .38 * f), k * (.26 + .66 * f)], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}

// ---------- o corpo do Meshy, trocado no lugar quando chega ----------
const lista = []; let forma = null; // forma: { geometry, pintura } depois de carregado
const COBRE = new T.Color(0xa8623a), BARRO = new T.Color(0xa98a68), RESERVA = .16 /* sem a pintura do Meshy o brilho pega o corpo inteiro por igual: tem que ser pouco */, CHAMA = new T.Color(1, .74, .44);
const reservaG = (() => { let g = null; return () => { if (g) return g; const pinta = (q, c) => { const p = q.toNonIndexed(), n = p.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); p.setAttribute('color', new T.BufferAttribute(a, 3)); return p; }; const P = pecas(); return g = T.mergeGeometries([pinta(P.tampa, COBRE), pinta(P.barro, BARRO)]); }; })();
const faz = (brilho) => Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .15, emissive: CHAMA.clone(), emissiveIntensity: brilho * RESERVA }), { quanto: brilho });
export const MATERIAL = { aceso: faz(LAMPIAO.barro[0]), apagado: faz(LAMPIAO.barro[1]), vila: faz(LAMPIAO.vila[0]) };
const veste = (m) => { Object.assign(m, { vertexColors: false, map: forma.map, normalMap: forma.normalMap, roughnessMap: forma.roughnessMap, metalnessMap: forma.metalnessMap, roughness: 1, metalness: .55, side: T.DoubleSide, emissiveMap: forma.map, emissiveIntensity: m.quanto }); m.needsUpdate = true; };
export const lampiao = { pronto: new T.GLTFLoader().loadAsync('modelos/lampiao.glb').then((arq) => { let q = null; arq.scene.traverse((o) => { if (o.isMesh && !q) q = o; }); const m = q.material; forma = { geometry: q.geometry, map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap }; m.map.anisotropy = 4;
  for (const k in MATERIAL) veste(MATERIAL[k]); for (const o of lista) { o.geometry = forma.geometry; if (o.isInstancedMesh) o.computeBoundingSphere(); } return true; }).catch((e) => { console.warn('lampião: fica o de código', e); return false; }),
  // de dia o barro quase não acende; de noite a chama clareia ele por dentro. k: 0 dia, 1 noite
  hora(k) { const m = MATERIAL.vila; m.quanto = LAMPIAO.vila[0] + (LAMPIAO.vila[1] - LAMPIAO.vila[0]) * k; m.emissiveIntensity = m.quanto * (forma ? 1 : RESERVA); } };
const registra = (o) => { o.castShadow = false; lista.push(o); return o; };

// um lampião solto (mascarado, Acendedor, pião): grupo com .corpo, .vidro e .acende(sim). O vidro vem com material próprio, pra piscar e avermelhar sozinho
export function fazLampiao() {
  const g = new T.Group(), corpo = registra(new T.Mesh(forma ? forma.geometry : reservaG(), MATERIAL.aceso)), vid = new T.Mesh(pecas().vidro, new T.MeshBasicMaterial({ color: LAMPIAO.aceso, vertexColors: true, transparent: true })); // sempre transparente: assim apagar não recompila nada no meio da luta
  g.add(corpo, vid); g.corpo = corpo; g.vidro = vid; g.acende = (sim) => { corpo.material = sim ? MATERIAL.aceso : MATERIAL.apagado; vid.material.opacity = sim ? 1 : LAMPIAO.fume; }; return g;
}
// vários iguais e parados, desenhados de uma vez. onde: lista de Matrix4
export function variosLampioes(onde, material = MATERIAL.vila) { const o = registra(new T.InstancedMesh(forma ? forma.geometry : reservaG(), material, onde.length)); onde.forEach((m, i) => o.setMatrixAt(i, m)); o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); return o; }
