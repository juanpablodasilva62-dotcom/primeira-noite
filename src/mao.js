// A mão de Potaba e os materiais que ela, o remo e a prancha usam.
import * as T from '../lib/three.js';
const semNevoa = (m) => { m.fog = false; return m; };
export function criarMateriais(tx) {
  return {
    pau: semNevoa(new T.MeshLambertMaterial({ map: tx.madeira, normalMap: tx.madeiraN })), corda: semNevoa(new T.MeshLambertMaterial({ map: tx.corda, normalMap: tx.cordaN })),
    // (pedido do Juan) "e das mãos dele também": a mão tem pintura própria (junta, unha, palma mais clara), feita no Meshy em cima do mapa de pintura que a mão já tinha.
    // O antebraço segue com a pele lisa, só puxada pro mesmo tom; a emenda fica debaixo da corda do pulso
    // de dia, contra o sol, a mão ficava quase preta e o corta-pavio parecia solto no ar: ela ganha um mínimo de luz própria, que a arma liga só de dia (arma.js, dia)
    mao: semNevoa(new T.MeshStandardMaterial({ map: tx.maoCor, normalMap: tx.peleN, normalScale: new T.Vector2(.35, .35), roughness: .62, emissive: new T.Color(1, 1, 1), emissiveMap: tx.maoCor, emissiveIntensity: 0 })),
    pele: semNevoa(new T.MeshStandardMaterial({ map: tx.pele, color: new T.Color(1, .93, .7), normalMap: tx.peleN, normalScale: new T.Vector2(.35, .35), roughness: .62, emissive: new T.Color(1, .93, .7), emissiveMap: tx.pele, emissiveIntensity: 0 })), ...assarMao(tx.mao),
  };
}
// Mão de verdade (modelo livre da WebXR), em duas poses: o punho, fechado em volta de um cabo vertical que passa na origem, e a palma aberta em concha, do sopro.
function assarMao(cena) {
  let sk; cena.updateMatrixWorld(true); cena.traverse((o) => { if (o.isSkinnedMesh) sk = o; });
  const poses = { punho: [[66, 84, 50], [70, 86, 52], [72, 86, 52], [70, 84, 50], [14, 34, 42]], palma: [[14, 20, 12], [10, 18, 12], [12, 20, 12], [18, 24, 14], [6, 10, 8]] }, feitas = {};
  const b = {}; for (const x of sk.skeleton.bones) b[x.name] = { x, p: x.getWorldPosition(new T.Vector3()), q: x.getWorldQuaternion(new T.Quaternion()) };
  for (const q of Object.values(b)) { q.p0 = q.p.clone(); q.q0 = q.q.clone(); }
  const dobra = (nomes, ang) => { nomes = nomes.filter((n) => b[n]); ang.forEach((g, i) => { if (!g || !b[nomes[i]]) return; const o = b[nomes[i]], eixo = new T.Vector3(1, 0, 0).applyQuaternion(o.q), r = new T.Quaternion().setFromAxisAngle(eixo, -g * Math.PI / 180), c = o.p.clone(); for (const n of nomes.slice(i)) { b[n].p.sub(c).applyQuaternion(r).add(c); b[n].q.premultiply(r); } }); };
  const dedo = (n) => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map((k) => `${n}-${k}`);
  for (const [nome, A] of Object.entries(poses)) {
  for (const q of Object.values(b)) { q.p.copy(q.p0); q.q.copy(q.q0); }
  ['index', 'middle', 'ring', 'pinky'].forEach((d, i) => dobra(dedo(`${d}-finger`), [0, ...A[i]]));
  dobra(['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'], A[4]);
  for (const o of Object.values(b)) { const m = new T.Matrix4().compose(o.p, o.q, new T.Vector3(1, 1, 1)); o.x.matrixAutoUpdate = false; o.x.matrix.copy(o.x.parent.matrixWorld.clone().invert().multiply(m)); o.x.matrixWorld.copy(m); }
  sk.skeleton.update(); const g = sk.geometry.clone(), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); sk.applyBoneTransform(i, v); v.applyMatrix4(sk.matrixWorld); p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.computeVertexNormals();
  g.rotateX(Math.PI / 2); g.translate(-.004, .007, .047); feitas[nome] = g; }
  return feitas;
}
export function fazMao(m, braco = 1, pose = 'punho', mat = m.mao) {
  const g = new T.Group(), h = new T.Group(); h.add(new T.Mesh(m[pose], mat)); g.add(h);
  const de = new T.Vector3(.035, -.004, .098), ate = new T.Vector3(.1, -.2, .5).multiplyScalar(braco), d = ate.clone().sub(de), len = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), d.clone().normalize());
  // do pulso pra trás: o antebraço engrossa no meio, afina no cotovelo (uns 27 cm) e volta a engrossar no braço. Reto, parecia cabo de vassoura quando ele esticava
  const br = new T.LatheGeometry([[.056, -len], ...[[.054, -.56], [.05, -.44], [.043, -.35], [.0395, -.285], [.043, -.225], [.0445, -.17], [.0405, -.11], [.0325, -.055], [.0285, 0], [.0283, .004]].filter(([, y]) => y > .02 - len)].map(([r, y]) => new T.Vector2(r, y)), 22); const a = new T.Mesh(br, m.pele); a.position.copy(de); a.quaternion.copy(q); a.scale.set(1.12, 1, .92); h.add(a);
  // a corda do pulso fica bem em cima da emenda da mão com o antebraço (antes o tubo do braço subia por cima da mão e aparecia feito punho de camisa)
  for (let i = 0; i < 5; i++) { const t = new T.Mesh(new T.TorusGeometry(.031 + i * .0005, .0058, 8, 34), m.corda); t.position.copy(de).addScaledVector(d, (.004 + i * .0105) / len); t.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, i % 2 * .12 - .06, 0))); t.scale.set(1.12, .95, 1); h.add(t); }
  h.rotation.y = .5; return g;
}
