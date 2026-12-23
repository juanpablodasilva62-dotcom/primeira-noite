// A tocha do começo, a lanterna de cerâmica, as três peças e a mão.
import * as T from '../lib/three.js';
const semNevoa = (m) => { m.fog = false; return m; };
export function criarMateriais(tx) {
  return {
    cer: semNevoa(new T.MeshStandardMaterial({ map: tx.ceramica, normalMap: tx.ceramicaN, roughness: .42 })), cobre: semNevoa(new T.MeshStandardMaterial({ color: 0xa8623a, metalness: .92, roughness: .34 })),
    espelho: semNevoa(new T.MeshStandardMaterial({ color: 0xe09a68, metalness: .95, roughness: .14, side: T.DoubleSide })),
    mica: semNevoa(new T.MeshStandardMaterial({ map: tx.mica, transparent: true, opacity: .62, roughness: .25, emissive: 0xc06a18, emissiveIntensity: .25, side: T.DoubleSide, depthWrite: false })),
    pavio: semNevoa(new T.MeshLambertMaterial({ map: tx.corda, normalMap: tx.cordaN, color: 0xfff3dc })), pau: semNevoa(new T.MeshLambertMaterial({ map: tx.madeira, normalMap: tx.madeiraN })), pele: semNevoa(new T.MeshStandardMaterial({ map: tx.pele, normalMap: tx.peleN, normalScale: new T.Vector2(.35, .35), roughness: .62 })), corda: semNevoa(new T.MeshLambertMaterial({ map: tx.corda, normalMap: tx.cordaN })), punho: assarMao(tx.mao),
    fibra: semNevoa(new T.MeshLambertMaterial({ map: tx.corda, color: 0x4a3524 })), queimada: semNevoa(new T.MeshLambertMaterial({ map: tx.corda, normalMap: tx.cordaN, color: 0x5a4030, emissive: 0xb03c08, emissiveMap: tx.corda, emissiveIntensity: .55 })),
    resina: semNevoa(new T.MeshStandardMaterial({ color: 0xe08a1e, roughness: .3, emissive: 0xb0480a, emissiveIntensity: .9 })), chama: new T.MeshBasicMaterial({ map: tx.chama, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }), brilho: new T.SpriteMaterial({ map: tx.brilho, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .6 }),
  };
}
const poe = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const torno = (l, n = 44, a = 0, b = Math.PI * 2) => new T.LatheGeometry(l.map(([r, y]) => new T.Vector2(r, y)), n, a, b);

export function peca(nome, m) {
  const g = new T.Group();
  if (nome === 'mica') for (let i = 0; i < 3; i++) { const o = poe(g, new T.BoxGeometry(.2, .17, .008), m.mica, i * .015, i * .01, i * .02); o.rotation.z = i * .13 - .1; }
  if (nome === 'pavio') { for (let i = 0; i < 3; i++) { const o = poe(g, new T.TorusGeometry(.075, .02, 7, 20), m.pavio, 0, i * .03 - .03); o.rotation.x = Math.PI / 2 + i * .1; } poe(g, new T.CylinderGeometry(.014, .014, .15, 6), m.pavio, .08, .06).rotation.z = -.5; }
  if (nome === 'espelho') { const o = poe(g, torno([[0, 0], [.05, .006], [.1, .028], [.135, .06]]), m.espelho); o.rotation.x = Math.PI / 2; const a = poe(g, new T.TorusGeometry(.136, .01, 6, 30), m.cobre, 0, 0, .06); a.rotation.z = 0; }
  return g;
}
// frente da lanterna = -z
export function lanterna(m) {
  const g = new T.Group(), p = {};
  const aberto = 1.12; // vão da frente
  poe(g, torno([[0, -.15], [.075, -.15], [.092, -.135], [.1, -.1], [.1, -.075]]), m.cer);
  poe(g, torno([[.1, -.08], [.103, 0], [.1, .08]], 22, Math.PI + aberto, Math.PI * 2 - aberto * 2), m.cer).material.side = T.DoubleSide;
  poe(g, torno([[.1, .075], [.096, .1], [.06, .135], [.045, .15], [.045, .185], [.065, .195], [0, .215]]), m.cer);
  for (const [r, y] of [[.102, -.078], [.102, .078], [.047, .15], [.078, -.15]]) poe(g, new T.TorusGeometry(r, .006, 6, 34), m.cobre, 0, y).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const a = Math.PI + s * aberto; poe(g, new T.CylinderGeometry(.006, .006, .155, 6), m.cobre, Math.sin(a) * .102, 0, Math.cos(a) * .102); }
  // cabo atrás
  const c = new T.CatmullRomCurve3([[0, .1, .09], [0, .115, .15], [0, .05, .185], [0, -.06, .18], [0, -.115, .14], [0, -.1, .09]].map((v) => new T.Vector3(...v)));
  poe(g, new T.TubeGeometry(c, 24, .016, 8), m.pau);
  p.pavio = new T.Group(); poe(p.pavio, new T.CylinderGeometry(.012, .016, .07, 7), m.pavio, 0, -.065); poe(p.pavio, new T.CylinderGeometry(.028, .034, .025, 12), m.cobre, 0, -.09); g.add(p.pavio);
  p.espelho = new T.Group(); const e = poe(p.espelho, torno([[0, 0], [.035, .004], [.06, .018], [.074, .036]]), m.espelho, 0, 0, .068); e.rotation.x = -Math.PI / 2; g.add(p.espelho);
  p.mica = new T.Group(); poe(p.mica, torno([[.1, -.074], [.101, .074]], 14, Math.PI - aberto, aberto * 2), m.mica); g.add(p.mica);
  const chama = new T.Group(); for (const r of [0, 1.57]) { const f = poe(chama, new T.PlaneGeometry(.055, .1), m.chama, 0, .01); f.rotation.y = r; } const b = new T.Sprite(m.brilho.clone()); b.scale.setScalar(.42); chama.add(b); g.add(chama);
  return { g, p, chama, brilho: b };
}
// Mão de verdade (modelo livre da WebXR), fechada em volta de um cabo vertical que passa na origem.
function assarMao(cena) {
  let sk; cena.updateMatrixWorld(true); cena.traverse((o) => { if (o.isSkinnedMesh) sk = o; });
  const b = {}; for (const x of sk.skeleton.bones) b[x.name] = { x, p: x.getWorldPosition(new T.Vector3()), q: x.getWorldQuaternion(new T.Quaternion()) };
  const dobra = (nomes, ang) => { nomes = nomes.filter((n) => b[n]); ang.forEach((g, i) => { if (!g || !b[nomes[i]]) return; const o = b[nomes[i]], eixo = new T.Vector3(1, 0, 0).applyQuaternion(o.q), r = new T.Quaternion().setFromAxisAngle(eixo, -g * Math.PI / 180), c = o.p.clone(); for (const n of nomes.slice(i)) { b[n].p.sub(c).applyQuaternion(r).add(c); b[n].q.premultiply(r); } }); };
  const dedo = (n) => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map((k) => `${n}-${k}`);
  dobra(dedo('index-finger'), [0, 66, 84, 50]); dobra(dedo('middle-finger'), [0, 70, 86, 52]); dobra(dedo('ring-finger'), [0, 72, 86, 52]); dobra(dedo('pinky-finger'), [0, 70, 84, 50]);
  dobra(['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'], [14, 34, 42]);
  for (const o of Object.values(b)) { const m = new T.Matrix4().compose(o.p, o.q, new T.Vector3(1, 1, 1)); o.x.matrixAutoUpdate = false; o.x.matrix.copy(o.x.parent.matrixWorld.clone().invert().multiply(m)); o.x.matrixWorld.copy(m); }
  sk.skeleton.update(); const g = sk.geometry.clone(), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); sk.applyBoneTransform(i, v); v.applyMatrix4(sk.matrixWorld); p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.computeVertexNormals();
  g.rotateX(Math.PI / 2); g.translate(-.004, .007, .047); return g;
}
export function fazMao(m, braco = 1) {
  const g = new T.Group(), h = new T.Group(); h.add(new T.Mesh(m.punho, m.pele)); g.add(h);
  const de = new T.Vector3(.035, -.004, .098), ate = new T.Vector3(.1, -.2, .5).multiplyScalar(braco), d = ate.clone().sub(de), len = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), d.clone().normalize());
  const br = new T.LatheGeometry([[.046, -len], [.045, -.34], [.04, -.2], [.031, -.06], [.0285, 0], [.0265, .03]].map(([r, y]) => new T.Vector2(r, y)), 22); const a = new T.Mesh(br, m.pele); a.position.copy(de); a.quaternion.copy(q); a.scale.set(1.12, 1, .92); h.add(a);
  for (let i = 0; i < 4; i++) { const t = new T.Mesh(new T.TorusGeometry(.031 + i * .0005, .0058, 8, 34), m.corda); t.position.copy(de).addScaledVector(d, (.03 + i * .0105) / len); t.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, i % 2 * .12 - .06, 0))); t.scale.set(1.12, .95, 1); h.add(t); }
  h.rotation.y = .5; return g;
}
export function naMao(cam, m) {
  const raiz = new T.Group(); cam.add(raiz);
  const tocha = new T.Group(); poe(tocha, new T.CylinderGeometry(.014, .018, .42, 8), m.pau); poe(tocha, new T.LatheGeometry([[.017, .13], [.024, .15], [.031, .19], [.033, .23], [.028, .265], [.012, .285], [0, .287]].map(([r, y]) => new T.Vector2(r, y)), 20), m.fibra);
  for (let i = 0; i < 13; i++) { const u = i / 12, q = .021 + .0135 * Math.sin(Math.PI * Math.min(1, u * .9 + .12)), t = poe(tocha, new T.TorusGeometry(q, .0052, 7, 22), i < 5 ? m.corda : m.queimada, 0, .132 + i * .0112); t.rotation.set(Math.PI / 2 + (i % 2 ? .13 : -.13), 0, 0); }
  const ct = new T.Group(); ct.position.y = .33; for (const a of [0, 1.57]) { const f = poe(ct, new T.PlaneGeometry(.13, .25), m.chama); f.rotation.y = a; } const bt = new T.Sprite(m.brilho.clone()); bt.scale.setScalar(.8); ct.add(bt); tocha.add(ct);
  const mt = fazMao(m); mt.position.y = -.06; tocha.add(mt); tocha.position.set(.25, -.2, -.5); tocha.rotation.set(-.15, 0, -.12); raiz.add(tocha);
  const lan = lanterna(m), suporte = new T.Group(); suporte.add(lan.g); const ml = fazMao(m); ml.position.set(0, -.005, .184); suporte.add(ml); suporte.scale.setScalar(.86); suporte.position.set(.3, -.235, -.66); suporte.rotation.set(.04, 1.2, 0); raiz.add(suporte);
  const perto = new T.PointLight(0xffab62, 0, 13, 1.35); perto.position.set(-.1, .15, -1.3); cam.add(perto);
  const mira = new T.PointLight(0xffb880, .25, 2, 1.2); mira.position.set(-.35, .35, -.05); cam.add(mira); // ilumina só a mão
  const foco = new T.SpotLight(0xffb45e, 0, 66, .56, .8, 1.1); foco.position.set(.12, .05, -1.05); foco.target.position.set(-.2, .15, -12); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = .6; foco.shadow.bias = -.002; foco.shadow.normalBias = .04; foco.shadow.autoUpdate = false; cam.add(foco, foco.target);
  return { raiz, tocha, ct, bt, suporte, lan, perto, mira, foco };
}
