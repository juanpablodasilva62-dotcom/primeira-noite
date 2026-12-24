// A gente da vila e a Vó Randu. Figuras provisórias: forma simples, só pra saber quem é quem até o desenho final.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
const V2 = (l) => l.map(([a, b]) => new T.Vector2(a, b));
// funde as peças do mesmo material que se mexem juntas: menos ordem de desenho
function junta(g) {
  const l = new Map(); for (const o of g.children) if (o.isMesh) l.set(o.material, [...(l.get(o.material) || []), o]);
  for (const [m, os] of l) { if (os.length < 2) continue; const q = new T.Mesh(mergeGeometries(os.map((o) => { o.updateMatrix(); const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return c.applyMatrix4(o.matrix); })), m); q.castShadow = true; for (const o of os) g.remove(o); g.add(q); }
}
export function criarGente(cena, tx) {
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .9, ...o }), pano = (color) => mat(color, { side: T.DoubleSide });
  const breu = mat(0x14100e, { roughness: .35 }), cobre = mat(0xb98345, { metalness: .4, roughness: .5 }), pau = mat(0xa8794e, { map: tx.madeira }), branco = mat(0xf4ead6);
  const me = (g, m, p, x = 0, y = 0, z = 0, s) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); if (s) q.scale.set(...s); q.castShadow = true; p.add(q); return q; };
  const bola = (r) => new T.SphereGeometry(r, 16, 12), tubo = (a, b, h) => new T.CylinderGeometry(a, b, h, 10), roda = (l) => new T.LatheGeometry(V2(l), 18);
  const grupo = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const olhos = (cab, x, y, z, r, cor = breu) => { for (const s of [-1, 1]) { me(bola(r), cor, cab, s * x, y, z, [1, 1, .6]); me(bola(r * .28), branco, cab, s * x + r * .3, y + r * .35, z + r * .5); } };
  const base = () => { const o = new T.Group(), b = new T.Group(); o.add(b); cena.add(o); return { o, b, cab: null, braco: null, rabo: null }; };
  const fecha = (p, ...gs) => { for (const g of [p.b, ...gs]) junta(g); return p; };
  // corpo de gente em pé: perna, tronco e braços. e = tamanho
  const pessoa = (pele, calca, roupa, e) => {
    const p = base(); p.b.scale.setScalar(e);
    for (const s of [-1, 1]) { me(tubo(.095, .075, .8), calca, p.b, s * .12, .44); me(new T.BoxGeometry(.12, .08, .26), pele, p.b, s * .12, .04, .05); }
    me(roda([[.02, .74], [.23, .76], [.21, 1], [.25, 1.3], [.16, 1.43], [.02, 1.46]]), roupa, p.b, 0, 0, 0, [1, 1, .72]); me(tubo(.06, .075, .14), pele, p.b, 0, 1.48);
    const braco = (s) => { const g = grupo(p.b, s * .27, 1.36, 0); me(bola(.07), roupa, g); me(tubo(.066, .056, .32), roupa, g, 0, -.16); const c = grupo(g, 0, -.32, 0); me(tubo(.048, .038, .28), pele, c, 0, -.13); me(bola(.055), pele, c, 0, -.3); g.rotation.z = s * .12; c.rotation.x = -.35; junta(c); return [g, c]; };
    [p.braco, p.ante] = braco(1); [p.outro, p.ante2] = braco(-1); p.cab = grupo(p.b, 0, 1.66, 0); return p;
  };

  // Vó Randu: jabuti-piranga, casco escuro com placa amarela, cabeça e patas de vermelho e amarelo, algodão cru e xale remendado
  const vo = (() => {
    const p = base(), casco = mat(0x3a281c, { roughness: .6 }), placa = mat(0xc89238, { roughness: .6 }), couro = mat(0x5a4a34), verm = mat(0xc4442a), ama = mat(0xe0ac3c), algodao = pano(0xe6d8b8), xale = pano(0x9a4a34), rem = pano(0x5d7a6a), b = p.b;
    p.banco = me(tubo(.27, .3, .4), pau, p.o, 0, .2); p.manta = me(bola(.5), pano(0x4a6a78), p.o, 0, .34, .08, [.9, .98, .72]);
    me(roda([[.02, .36], [.42, .37], [.46, .48], [.36, .78], [.24, 1.0], [.02, 1.04]]), algodao, b, 0, 0, .04, [1, 1, .9]); p.saia = grupo(b, 0, 0, 0); me(roda([[.4, .03], [.38, .22], [.3, .44]]), algodao, p.saia, 0, 0, .22, [.95, 1, .75]);
    me(bola(.5), casco, b, 0, .82, -.16, [1, 1.12, .62]);
    for (const [a, c] of [[0, 0], [0, .85], [0, -.8], [.95, .4], [-.95, .4], [.95, -.4], [-.95, -.4]]) { const x = Math.sin(a) * Math.cos(c), y = Math.sin(c), z = -Math.cos(a) * Math.cos(c), q = me(bola(.1), placa, b, x * .5, .82 + y * .56, -.16 + z * .31, [1, 1, .22]); q.lookAt(x * 3, .82 + y * 3, -.16 + z * 4); }
    // xale por cima do ombro, com um remendo
    me(roda([[.47, .74], [.43, .9], [.27, 1.08], [.16, 1.12]]), xale, b, 0, 0, .04, [1, 1, .92]); me(new T.BoxGeometry(.13, .13, .02), rem, b, .24, .92, .33).rotation.set(-.6, .6, .1);
    for (const s of [-1, 1]) { const m = me(tubo(.075, .085, .42), algodao, b, s * .3, .72, .26); m.rotation.set(-1.05, 0, s * .5); me(bola(.075), couro, b, s * .14, .6, .42, [1, .7, 1.1]); me(bola(.03), s > 0 ? verm : ama, b, s * .16, .645, .44, [1, .5, 1]); }
    me(bola(.085), mat(0x7a7444), b, -.3, .5, .4, [1, 1.1, .8]);
    const cab = p.cab = grupo(b, 0, 1.12, .1); me(tubo(.08, .11, .3), couro, cab, 0, .04, .02).rotation.x = .5; me(bola(.17), couro, cab, 0, .22, .14, [.92, .82, 1.15]); me(bola(.1), couro, cab, 0, .17, .29, [.95, .7, .8]);
    for (const [x, y, z, r, m] of [[0, .335, .16, .06, ama], [.1, .3, .16, .045, verm], [-.1, .3, .16, .045, verm], [.135, .19, .17, .045, ama], [-.135, .19, .17, .045, ama], [0, .235, .345, .035, verm]]) me(bola(r), m, cab, x, y, z, [1, .5, 1]);
    olhos(cab, .1, .245, .25, .032); for (const s of [-1, 1]) me(bola(.042), couro, cab, s * .1, .268, .245, [1, .55, .8]);
    cab.rotation.x = .28; return fecha(p, cab);
  })();

  // Ferreiro: gente, avental de couro e martelo
  const ferreiro = (() => {
    const pele = mat(0x7c4a2c), cabelo = mat(0x1d1512), p = pessoa(pele, pano(0x4a4438), pano(0xb08a5c), 1.03), couro = mat(0x5c3822), cab = p.cab;
    me(new T.BoxGeometry(.36, .72, .03), couro, p.b, 0, .98, .185); me(new T.BoxGeometry(.4, .05, .33), couro, p.b, 0, .95, .02);
    me(bola(.15), pele, cab, 0, .03, 0, [.88, 1.1, .95]); me(bola(.158), cabelo, cab, 0, .075, -.03, [.95, 1, .98]); me(bola(.03), pele, cab, 0, 0, .15, [1, 1.3, 1]); olhos(cab, .055, .035, .128, .02); for (const s of [-1, 1]) me(new T.BoxGeometry(.055, .013, .02), cabelo, cab, s * .055, .075, .136); me(new T.BoxGeometry(.07, .014, .02), mat(0x4a2418), cab, 0, -.07, .126); me(new T.TorusGeometry(.142, .014, 6, 22), cobre, cab, 0, .1, 0).rotation.x = Math.PI / 2;
    const m = grupo(p.ante, 0, -.3, 0); me(tubo(.016, .018, .34), pau, m, 0, 0, .1).rotation.x = Math.PI / 2; me(new T.BoxGeometry(.075, .15, .075), breu, m, 0, 0, .27); junta(m); return fecha(p, cab);
  })();

  // Acauã: homem-pássaro, peito claro, máscara preta nos olhos, asa de manto
  const acaua = (() => {
    const p = base(), creme = mat(0xf0d8a8), asa = pano(0xa8683a), ama = mat(0xd9a030), b = p.b;
    for (const s of [-1, 1]) { me(tubo(.03, .03, .34), ama, b, s * .11, .17, .06); for (const a of [-.4, 0, .4]) me(tubo(.013, .018, .16), ama, b, s * .11 + Math.sin(a) * .07, .02, .06 + Math.cos(a) * .07).rotation.set(Math.PI / 2, 0, -a); }
    me(bola(.27), creme, b, 0, .66, .02, [.9, 1.5, .85]); me(roda([[.34, .3], [.36, .6], [.3, .92], [.16, 1.08]]), asa, b, 0, 0, -.05, [1.02, 1, .85]).geometry = new T.LatheGeometry(V2([[.5, .2], [.46, .6], [.36, .92], [.15, 1.08]]), 18, .6, Math.PI * 2 - 1.2);
    me(new T.BoxGeometry(.2, .55, .03), asa, b, 0, .22, -.36).rotation.x = .5; for (let i = 0; i < 3; i++) me(new T.BoxGeometry(.205, .05, .034), creme, b, 0, .1 + i * .13, -.43 + i * .07).rotation.x = .5;
    b.scale.setScalar(1.2);
    const cab = p.cab = grupo(b, 0, 1.16, .02); me(bola(.185), creme, cab, 0, .06, 0); const f = me(new T.SphereGeometry(.19, 20, 8, 0, 6.3, 1.2, .55), breu, cab, 0, .06, 0); f.scale.set(1.01, 1, 1.02); const bi = me(new T.ConeGeometry(.055, .16, 10), breu, cab, 0, .015, .22); bi.rotation.x = Math.PI / 2 + .5; for (const s of [-1, 1]) { me(bola(.034), ama, cab, s * .085, .08, .162, [1, 1, .6]); me(bola(.017), breu, cab, s * .088, .08, .182); } for (const [x, a] of [[0, -.5], [.05, -.65], [-.05, -.65]]) me(new T.ConeGeometry(.035, .17, 6), creme, cab, x, .24, -.09).rotation.x = a;
    return fecha(p, cab);
  })();

  // Menina-quati: focinho comprido, máscara no olho, rabo de anel sempre em pé
  const menina = (() => {
    const pelo = mat(0xa8683c), claro = mat(0xead2a8), p = pessoa(pelo, pelo, pano(0xd8923a), .68), cab = p.cab, esc = mat(0x33211a);
    me(roda([[.33, .5], [.24, .8]]), p.b.children[4].material, p.b, 0, 0, 0, [1, 1, .85]);
    cab.scale.setScalar(1.3); me(bola(.16), pelo, cab, 0, .03, 0, [1, .95, .95]); const fo = me(new T.CylinderGeometry(.035, .085, .27, 12), pelo, cab, 0, -.03, .22); fo.rotation.x = Math.PI / 2 - .12; me(bola(.032), breu, cab, 0, -.012, .36); for (const s of [-1, 1]) { me(bola(.06), esc, cab, s * .072, .045, .108, [1.15, .8, .6]); me(bola(.045), claro, cab, s * .085, -.05, .1, [1, .9, .7]); me(bola(.036), pelo, cab, s * .12, .15, -.02, [1, 1, .5]); me(bola(.022), claro, cab, s * .12, .15, 0, [1, 1, .5]); me(bola(.022), claro, cab, s * .075, .098, .125, [1.2, .5, .6]); } olhos(cab, .072, .052, .142, .024);
    const rabo = p.rabo = grupo(p.b, 0, .78, -.16); for (let i = 0; i < 9; i++) { const t = i / 8; me(bola(.095 - t * .035), i % 2 ? esc : claro, rabo, 0, t * 1.15, -.1 - Math.sin(t * 2.6) * .12, [1, .95, 1]); }
    return fecha(p, cab, rabo);
  })();
  return { vo, ferreiro, acaua, menina };
}
