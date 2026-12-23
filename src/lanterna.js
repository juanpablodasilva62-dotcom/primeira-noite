// A tocha do começo, a lanterna de cerâmica, as três peças e a mão.
import * as T from '../lib/three.js';
const semNevoa = (m) => { m.fog = false; return m; };
export function criarMateriais(tx) {
  return {
    cer: semNevoa(new T.MeshStandardMaterial({ map: tx.ceramica, roughness: .4 })), cobre: semNevoa(new T.MeshStandardMaterial({ color: 0xd9803f, metalness: .65, roughness: .3, emissive: 0x4a1c08, emissiveIntensity: .55 })),
    espelho: semNevoa(new T.MeshStandardMaterial({ color: 0xffb47a, metalness: .7, roughness: .16, emissive: 0x8a3c12, emissiveIntensity: .5, side: T.DoubleSide })),
    mica: semNevoa(new T.MeshStandardMaterial({ map: tx.mica, transparent: true, opacity: .62, roughness: .25, emissive: 0xc06a18, emissiveIntensity: .25, side: T.DoubleSide, depthWrite: false })),
    pavio: semNevoa(new T.MeshLambertMaterial({ color: 0xf3e6c8 })), pau: semNevoa(new T.MeshLambertMaterial({ map: tx.madeira })), pele: semNevoa(new T.MeshLambertMaterial({ color: 0x9a5f3d })), pano: semNevoa(new T.MeshLambertMaterial({ map: tx.trama, color: 0xb4633a })),
    resina: semNevoa(new T.MeshStandardMaterial({ color: 0xe08a1e, roughness: .3, emissive: 0xb0480a, emissiveIntensity: .9 })), chama: new T.MeshBasicMaterial({ map: tx.chama, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }), brilho: new T.SpriteMaterial({ map: tx.brilho, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .6 }),
  };
}
const poe = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const torno = (l, n = 26, a = 0, b = Math.PI * 2) => new T.LatheGeometry(l.map(([r, y]) => new T.Vector2(r, y)), n, a, b);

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
function mao(m) { // punho fechado em volta de um cabo vertical
  const g = new T.Group(); const cap = (r, l, x, y, z, rx, rz, mm = m.pele) => { const o = poe(g, new T.CapsuleGeometry(r, l, 5, 10), mm, x, y, z); o.rotation.set(rx, 0, rz); return o; };
  const palma = poe(g, new T.SphereGeometry(.05, 14, 10), m.pele, .028, -.005, .012); palma.scale.set(.75, 1.05, .95);
  for (let i = 0; i < 4; i++) { const y = .036 - i * .0235; cap(.0125, .034, -.004, y, -.024, 0, Math.PI / 2 - .1); cap(.0118, .024, -.026, y - .001, -.002, Math.PI / 2, 0); }
  cap(.0135, .042, -.004, .052, .006, .4, 1.1);
  const b = cap(.036, .3, .1, -.125, .16, -.95, .45); b.scale.set(1, 1, .9);
  const p = poe(g, new T.CylinderGeometry(.055, .075, .3, 14), m.pano, .155, -.21, .265); p.rotation.set(-.95, 0, .45);
  return g;
}
export function naMao(cam, m) {
  const raiz = new T.Group(); cam.add(raiz);
  const tocha = new T.Group(); poe(tocha, new T.CylinderGeometry(.014, .018, .42, 8), m.pau); const r = poe(tocha, new T.DodecahedronGeometry(.042, 1), m.resina, 0, .22); r.scale.y = 1.25; for (let i = 0; i < 4; i++) poe(tocha, new T.TorusGeometry(.021, .005, 5, 12), m.pavio, 0, .13 + i * .014).rotation.x = Math.PI / 2;
  const ct = new T.Group(); ct.position.y = .33; for (const a of [0, 1.57]) { const f = poe(ct, new T.PlaneGeometry(.13, .25), m.chama); f.rotation.y = a; } const bt = new T.Sprite(m.brilho.clone()); bt.scale.setScalar(.8); ct.add(bt); tocha.add(ct);
  const mt = mao(m); mt.position.y = -.06; tocha.add(mt); tocha.position.set(.25, -.2, -.5); tocha.rotation.set(-.15, 0, -.12); raiz.add(tocha);
  const lan = lanterna(m), suporte = new T.Group(); suporte.add(lan.g); const ml = mao(m); ml.position.set(0, -.005, .184); suporte.add(ml); suporte.scale.setScalar(.86); suporte.position.set(.3, -.235, -.66); suporte.rotation.set(.04, 1.2, 0); raiz.add(suporte);
  const perto = new T.PointLight(0xffab62, 0, 13, 1.35); perto.position.set(-.1, .15, -1.3); cam.add(perto);
  const mira = new T.PointLight(0xffb880, .25, 2, 1.2); mira.position.set(-.35, .35, -.05); cam.add(mira); // ilumina só a mão
  const foco = new T.SpotLight(0xffb45e, 0, 66, .56, .8, 1.1); foco.position.set(.12, .05, -1.05); foco.target.position.set(-.2, .15, -12); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = .6; foco.shadow.bias = -.002; foco.shadow.normalBias = .04; foco.shadow.autoUpdate = false; cam.add(foco, foco.target);
  return { raiz, tocha, ct, bt, suporte, lan, perto, mira, foco };
}
