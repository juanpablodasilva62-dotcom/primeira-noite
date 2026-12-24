// O caçador: gente de máscara de lobo-guará (provisória, até o modelo final), com perna que dobra e lampião na mão. Veio do teste A fuga.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
export function criarCacadores(cena, quantos, tx) {
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 1, ...o });
  const mCapa = mat(0x3a4a46, { map: tx.trama }), mPreto = mat(0x141c1e), mRuivo = mat(0xd0713a, { emissive: 0x6a3014, emissiveIntensity: .6 }), mOsso = mat(0xe8dcc0, { emissive: 0x6a6048, emissiveIntensity: .55 }), mBreu = new T.MeshBasicMaterial({ color: 0x080504 }), mCobre = mat(0xb98345, { metalness: .4, roughness: .5 });
  // máscara com dois furos de olho
  const gMasc = (() => { const f = new T.Shape(); f.moveTo(0, .2); f.bezierCurveTo(.17, .2, .2, .08, .15, -.04); f.bezierCurveTo(.12, -.18, .09, -.28, .06, -.36); f.quadraticCurveTo(0, -.4, -.06, -.36); f.bezierCurveTo(-.09, -.28, -.12, -.18, -.15, -.04); f.bezierCurveTo(-.2, .08, -.17, .2, 0, .2); for (const s of [-1, 1]) { const h = new T.Path(); h.absellipse(s * .078, .03, .042, .032, 0, 6.283, true, s * .4); f.holes.push(h); } return new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 2 }); })();
  // orelha do lobo-guará: grande, em pé, um pouco aberta pra fora
  const gOre = (() => { const f = new T.Shape(); f.moveTo(-.075, 0); f.bezierCurveTo(-.09, .16, -.03, .34, .07, .44); f.bezierCurveTo(.15, .3, .15, .12, .09, -.03); f.lineTo(-.075, 0); return new T.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }); })();
  const gCapa = new T.LatheGeometry([[.4, .62], [.36, 1], [.33, 1.35], [.27, 1.55], [.1, 1.66], [.02, 1.67]].map(([a, b]) => new T.Vector2(a, b)), 16);
  // facho: cone de luz fraquinho saindo do lampião, pra você ver de longe pra onde ele olha
  const gFacho = (() => { const h = 7, g = new T.CylinderGeometry(.06, 2.1, h, 20, 6, true); g.translate(0, -h / 2, 0); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) c.set([1, 1, 1, Math.pow(Math.max(0, 1 - p.getZ(i) / h), 1.6)], i * 4); g.setAttribute('color', new T.BufferAttribute(c, 4)); return g; })();
  // junta as peças do mesmo material que se mexem juntas: menos ordem de desenho, mais leve no tablet
  const junta = (g) => { const l = new Map(); for (const o of g.children) if (o.isMesh && o.castShadow) l.set(o.material, [...(l.get(o.material) || []), o]); for (const [m, os] of l) { if (os.length < 2) continue; const q = new T.Mesh(mergeGeometries(os.map((o) => { o.updateMatrix(); const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return c.applyMatrix4(o.matrix); })), m); q.castShadow = true; for (const o of os) g.remove(o); g.add(q); } };
  const faz = () => {
    const o = new T.Group(), b = new T.Group(); o.add(b);
    const me = (g, m, p, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
    me(gCapa, mCapa, b);
    const pernas = [-1, 1].map((s) => { const c = new T.Group(); c.position.set(s * .13, .8, 0); b.add(c); me(new T.CylinderGeometry(.09, .075, .42, 8), mPreto, c, 0, -.2); const j = new T.Group(); j.position.y = -.4; c.add(j); me(new T.CylinderGeometry(.07, .055, .4, 8), mPreto, j, 0, -.2); me(new T.BoxGeometry(.13, .08, .27), mPreto, j, 0, -.37, .06); return [c, j]; });
    const cab = new T.Group(); cab.position.set(0, 1.78, .05); b.add(cab); me(new T.SphereGeometry(.19, 14, 12), mPreto, cab, 0, 0, -.05); me(gMasc, mRuivo, cab, 0, .02, .12); for (const s of [-1, 1]) { const e = me(gOre, mRuivo, cab, s * .13, .15, .02); e.scale.x = s; const i = me(gOre, mOsso, cab, s * .137, .175, .055); i.scale.set(s * .6, .72, .5); }
    const foc = me(new T.CylinderGeometry(.045, .1, .34, 10), mRuivo, cab, 0, -.13, .32); foc.rotation.x = Math.PI / 2 + .22; me(new T.CylinderGeometry(.048, .062, .1, 10), mBreu, cab, 0, -.155, .45).rotation.x = Math.PI / 2 + .22; const pap = me(new T.SphereGeometry(.1, 12, 8), mOsso, cab, 0, -.27, .17); pap.scale.set(.95, .9, .6);
    // olho fundo, orelha enorme e focinho: é o que você lê de longe
    for (const s of [-1, 1]) { const e = me(new T.SphereGeometry(.043, 12, 8), mBreu, cab, s * .078, .045, .2); e.scale.set(1, .8, .45); } const fo = me(new T.SphereGeometry(.05, 12, 8), mBreu, cab, 0, -.155, .51); fo.scale.set(1, .8, .7);
    // braço do lampião na frente do corpo, e o outro solto
    const bra = new T.Group(); bra.position.set(.32, 1.42, 0); b.add(bra); me(new T.CylinderGeometry(.075, .055, .62, 8), mCapa, bra, 0, -.1, .27).rotation.x = 1.25;
    const outro = new T.Group(); outro.position.set(-.33, 1.42, 0); b.add(outro); me(new T.CylinderGeometry(.075, .05, .66, 8), mCapa, outro, 0, -.32, 0); me(new T.SphereGeometry(.055, 8, 8), mPreto, outro, 0, -.67, 0);
    me(new T.CylinderGeometry(.09, .09, .03, 12), mCobre, bra, 0, -.33, .56); me(new T.CylinderGeometry(.09, .1, .03, 12), mCobre, bra, 0, -.53, .56);
    const vidro = me(new T.CylinderGeometry(.065, .065, .17, 10), new T.MeshBasicMaterial({ color: 0xfff1c4 }), bra, 0, -.43, .56); vidro.castShadow = false;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: tx.suave, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .7 })); halo.position.set(0, -.43, .6); halo.scale.setScalar(1.1); bra.add(halo);
    const facho = new T.Mesh(gFacho, new T.MeshBasicMaterial({ vertexColors: true, color: 0xffc873, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); facho.position.set(.32, .99, .62); facho.rotation.x = .11; b.add(facho);
    // cipó que prende ele quando o branco pega
    const vin = new T.Group(), mv = mat(0xcfdad6, { emissive: 0x7f9296, emissiveIntensity: .8 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; vin.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.8, 0, 0], [.52, .5, .9], [.42, 1, 1.8], [.32, 1.45, 2.7]].map(([d, y, t]) => V(Math.cos(a + t) * d, y, Math.sin(a + t) * d))), 14, .032, 5), mv)); } vin.visible = false; o.add(vin);
    for (const g of [b, cab, bra, outro, ...pernas.flat()]) junta(g);
    cena.add(o); return { o, b, pernas, cab, bra, outro, vidro, halo, facho, vin, fase: 0, ang: 0, vel: 0 };
  };
  return Array.from({ length: quantos }, faz);
}
