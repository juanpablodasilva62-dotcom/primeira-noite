// O lugar: relevo, estrada, aldeia, mata e céu.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
import { criarTexturas, rnd, entre, um } from './pintura.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
export const ALDEIA = { x: -24, z: 4 };
export const curva = (z) => 5 * Math.sin(z * .021) + 2 * Math.sin(z * .053);
const suave = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export const altura = (x, z) => {
  const longe = suave(5, 26, Math.abs(x - curva(z))) * suave(18, 34, Math.hypot(x - ALDEIA.x, z - ALDEIA.z));
  return longe * (1.5 + 1.7 * Math.sin(x * .06 + 1) * Math.cos(z * .05) + .5 * Math.sin(x * .17 + z * .13)) + .12 * Math.sin(x * .3) * Math.cos(z * .27);
};
// Trilhas que saem da estrada até cada peça
export const TRILHAS = [
  [[curva(-34), -34], [10, -37], [18, -43], [29, -44]],
  [[curva(-66), -66], [-12, -67], [-20, -74], [-31, -73]],
];
export const LUGAR = { mica: V(30.6, 0, -44.6), pavio: V(-32.5, 0, -73), espelho: V(curva(-117) + 5.6, 0, -117), fogueira: V(curva(-150) + .5, 0, -150) };
const CASAS = [66, 128, 190, 250, 312].map((g) => { const a = g * Math.PI / 180; return { x: ALDEIA.x + 16.5 * Math.cos(a), z: ALDEIA.z + 16.5 * Math.sin(a), a }; });
export const LAR = CASAS[4];

const distTrilha = (x, z) => {
  let m = 99;
  for (const t of TRILHAS) for (let i = 1; i < t.length; i++) {
    const [ax, az] = t[i - 1], [bx, bz] = t[i], dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, Math.hypot(x - ax - k * dx, z - az - k * dz));
  }
  return m;
};

export function criarMundo(cena) {
  const tx = criarTexturas(), solidos = [], relogio = { value: 0 };
  const L = (o) => new T.MeshLambertMaterial(o);
  const mat = {
    casca: L({ map: tx.casca }), madeira: L({ map: tx.madeira }), palha: L({ map: tx.palha, side: T.DoubleSide }), telha: L({ map: tx.telha, side: T.DoubleSide }),
    parede: L({ map: tx.parede }), trama: L({ map: tx.trama }), pedra: L({ map: tx.pedra }), borracha: L({ color: 0x1c1917 }), breu: L({ color: 0x0e0a08 }),
    ouro: new T.MeshStandardMaterial({ color: 0xf0b13c, metalness: .55, roughness: .35, emissive: 0x6b3d05, emissiveIntensity: .5 }),
    mica: new T.MeshBasicMaterial({ map: tx.mica, color: 0xffffff }),
  };
  const vento = (m, forca) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = relogio;
      s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        float fase = instanceMatrix[3].x * .4 + instanceMatrix[3].z * .3;
        #else
        float fase = 0.;
        #endif
        transformed.x += sin(uT * 1.3 + fase + position.y * .5) * ${forca.toFixed(3)} * position.y;
        transformed.z += cos(uT * 1.05 + fase) * ${(forca * .7).toFixed(3)} * position.y;`);
      // folha não tem avesso escuro
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - 1\.0/, '1.0'));
    };
    return m;
  };
  const cartao = (map, f) => vento(L({ map, alphaTest: .42, side: T.DoubleSide }), f);

  // chão
  { const g = new T.PlaneGeometry(300, 300, 150, 150); g.rotateX(-Math.PI / 2); g.translate(0, 0, -65);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); const m = new T.Mesh(g, L({ map: tx.mata, color: new T.Color(1.45, 1.45, 1.35) })); m.receiveShadow = true; cena.add(m); }
  const fita = (pts, larga, sobe, afina) => { // faixa de terra que acompanha o relevo
    const pos = [], uv = [], idx = []; let s = 0;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1;
      if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const u = i / (pts.length - 1), larg = larga * (afina ? Math.min(1, Math.sqrt(Math.max(.002, (1 - u) * 9))) : 1);
      for (let k = 0; k <= 6; k++) { const o = (k / 6 - .5) * larg, x = p[0] - dz / n * o, z = p[1] + dx / n * o; pos.push(x, altura(x, z) + sobe, z); uv.push(k / 6, s / 9); if (i && k) { const q = i * 7 + k; idx.push(q - 8, q - 7, q - 1, q - 7, q, q - 1); } }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { idx.reverse(); g.setIndex(idx); g.computeVertexNormals(); }
    const m = new T.Mesh(g, L({ map: tx.estrada, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.receiveShadow = true; cena.add(m);
  };
  { const p = []; for (let z = 46; z > -178; z -= 1.5) p.push([curva(z), z]); fita(p, 9.5, .05); }
  for (const t of TRILHAS) { const c = new T.CatmullRomCurve3(t.map(([x, z]) => V(x, 0, z))); fita(c.getPoints(40).map((v) => [v.x, v.z]), 2.6, .07, true); }
  { const p = []; for (let i = 0; i <= 20; i++) p.push([ALDEIA.x + 9 + i * .85, ALDEIA.z - i * .12]); fita(p, 6, .06); }
  { const g = new T.CircleGeometry(15.5, 48); g.rotateX(-Math.PI / 2); g.translate(ALDEIA.x, 0, ALDEIA.z);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i)) + .13);
    const m = new T.Mesh(g, L({ map: tx.terreiro, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.receiveShadow = true; m.renderOrder = 1; cena.add(m); }

  const poe = (geo, m, pai, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const janelas = [];
  // casa grande: parede de terra, esteios, telhado curvo de palha com saia de telha
  const perfil = (p) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), 40);
  const gPal = perfil([[6.35, 2.75], [5.4, 3.25], [4.3, 4.05], [3.2, 5.1], [2.2, 6.2], [1.25, 7.05], [.55, 7.55], [.12, 8.15]]);
  const gTel = perfil([[7.15, 2.42], [6.7, 2.62], [6.2, 2.9]]), gFor = perfil([[7.05, 2.38], [5, 2.95]]);
  const gPar = new T.CylinderGeometry(4.75, 4.95, 3.1, 40, 1, true);
  for (const c of CASAS) {
    const h = new T.Group(); h.position.set(c.x, altura(c.x, c.z), c.z); h.rotation.y = -c.a - Math.PI / 2; cena.add(h); // +z local aponta pro terreiro
    const f = new T.Group(); f.scale.set(1.12, 1, .92); h.add(f);
    poe(gPar, mat.parede, f, 0, 1.55); poe(gPal, mat.palha, f); poe(gTel, mat.telha, f); poe(gFor, mat.madeira, f).castShadow = false;
    for (const [r, y, e] of [[7.16, 2.42, .05], [6.32, 2.86, .045], [1.3, 7.05, .05]]) { const a = poe(new T.TorusGeometry(r, e, 6, 60), mat.ouro, f, 0, y); a.rotation.x = Math.PI / 2; }
    poe(new T.ConeGeometry(.16, .7, 8), mat.ouro, f, 0, 8.4);
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; if (Math.abs(Math.sin(a) - 1) < .06) continue; const e = poe(new T.CylinderGeometry(.13, .17, 2.75, 7), mat.madeira, f, Math.cos(a) * 6.25, 1.3, Math.sin(a) * 6.25); e.rotation.set(Math.sin(a) * -.05, 0, Math.cos(a) * .05); }
    // porta e janelas altas de mica
    const furo = (ang, w, alt, m, y) => { const g = new T.CylinderGeometry(5, 5, alt, 10, 1, true, ang - w / 2, w); const o = poe(g, m, f, 0, y); o.castShadow = false; return o; };
    furo(0, .36, 2.3, mat.breu, 1.2);
    const arco = (ang, w, alt, y) => { for (const s of [-1, 1]) { const b = poe(new T.BoxGeometry(.16, alt + .16, .2), mat.madeira, f, Math.sin(ang + s * w / 2) * 5, y, Math.cos(ang + s * w / 2) * 5); b.rotation.y = ang + s * w / 2; } const g = new T.TorusGeometry(5.03, .05, 5, 10, w); const t = poe(g, mat.ouro, f, 0, y + alt / 2 + .05); t.rotation.set(Math.PI / 2, 0, Math.PI / 2 - ang - w / 2); };
    arco(0, .36, 2.3, 1.2);
    for (const a of [-1.05, -.62, .62, 1.05, 2.4, -2.4]) { janelas.push(furo(a, .17, 1.35, mat.mica, 1.6)); arco(a, .17, 1.35, 1.6); }
    solidos.push([c.x, c.z, 5.6]);
  }
  // cartaz de horta: milho e mandioca entre as casas
  // carrinho de madeira e fibra
  const carrinho = (x, z, ry, velho) => {
    const g = new T.Group(); g.position.set(x, altura(x, z), z); g.rotation.set(0, ry, velho ? .16 : 0); cena.add(g);
    const s = new T.Shape(); s.moveTo(-1.7, .45); s.quadraticCurveTo(-1.95, 1, -1.45, 1.15); s.quadraticCurveTo(-.8, 1.25, -.5, 1.75); s.quadraticCurveTo(.4, 2.05, 1.2, 1.7); s.quadraticCurveTo(1.95, 1.3, 1.85, .5); s.lineTo(-1.7, .45);
    const e = new T.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: true, bevelSize: .09, bevelThickness: .1, bevelSegments: 2, curveSegments: 10 }); e.translate(0, 0, -.68);
    const uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .25, uv.getY(i) * .25);
    poe(e, mat.trama, g);
    for (const X of [-.98, .05, 1.1]) for (const s2 of [-1, 1]) poe(new T.BoxGeometry(.09, 1.05, .07), mat.madeira, g, X, 1.1, s2 * .81).rotation.z = X * -.15;
    for (const s2 of [-1, 1]) { const v = new T.Shape(); v.moveTo(-.35, 1.2); v.quadraticCurveTo(-.2, 1.7, .3, 1.74); v.lineTo(.95, 1.62); v.lineTo(.95, 1.2); v.lineTo(-.35, 1.2); const w = poe(new T.ShapeGeometry(v), velho ? mat.breu : mat.mica, g, 0, 0, s2 * .8); if (s2 < 0) w.rotation.y = 0; w.material = w.material.clone(); w.material.side = T.DoubleSide; if (!velho) { w.material.color.set(0x7a5a3a); } }
    for (const X of [-1.12, 1.18]) for (const s2 of [-1, 1]) { if (velho && X > 0 && s2 > 0) continue; const r = new T.Group(); r.position.set(X, .43, s2 * .84); poe(new T.TorusGeometry(.35, .09, 8, 22), mat.borracha, r); const d = poe(new T.CylinderGeometry(.29, .29, .1, 14), mat.madeira, r); d.rotation.x = Math.PI / 2; const k = poe(new T.CylinderGeometry(.07, .07, .16, 8), mat.ouro, r); k.rotation.x = Math.PI / 2; g.add(r); }
    solidos.push([x, z, 1.5]); return g;
  };
  carrinho(ALDEIA.x + 15.5, ALDEIA.z + 8, .5, false);
  carrinho(LUGAR.espelho.x + .9, LUGAR.espelho.z - 3.7, 1.2, true);

  // bancada na frente da sua casa
  const fx = ALDEIA.x - LAR.x, fz = ALDEIA.z - LAR.z, fl = Math.hypot(fx, fz), ux = fx / fl, uz = fz / fl;
  const bancada = new T.Group(); bancada.position.set(LAR.x + ux * 7.2 - uz * 3, 0, LAR.z + uz * 7.2 + ux * 3); bancada.position.y = altura(bancada.position.x, bancada.position.z) + .1; bancada.rotation.y = Math.atan2(ux, uz); cena.add(bancada);
  poe(new T.BoxGeometry(1.7, .1, .8), mat.madeira, bancada, 0, .92); for (const [a, b] of [[-.75, -.3], [.75, -.3], [-.75, .3], [.75, .3]]) poe(new T.CylinderGeometry(.05, .07, .9, 7), mat.madeira, bancada, a, .45, b);
  solidos.push([bancada.position.x, bancada.position.z, .75]);
  const porta = V(LAR.x + ux * 5.1, 0, LAR.z + uz * 5.1);

  // fogueiras
  const chamas = [];
  const fogueira = (x, z, esc) => {
    const g = new T.Group(); g.position.set(x, altura(x, z) + .08, z); g.scale.setScalar(esc); cena.add(g);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; const p = poe(new T.DodecahedronGeometry(.26, 0), mat.pedra, g, Math.cos(a) * .95, .1, Math.sin(a) * .95); p.rotation.set(rnd() * 3, rnd() * 3, 0); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, t = poe(new T.CylinderGeometry(.07, .1, 1.15, 6), mat.casca, g, Math.cos(a) * .32, .34, Math.sin(a) * .32); t.rotation.set(Math.sin(a) * -.75, 0, Math.cos(a) * .75); }
    const fogo = new T.Group(); g.add(fogo);
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(.9, 1.7), new T.MeshBasicMaterial({ map: tx.chama, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.set(entre(-.15, .15), .95, entre(-.15, .15)); m.rotation.y = i * .8; fogo.add(m); chamas.push(m); }
    const b = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, blending: T.AdditiveBlending, depthWrite: false, opacity: .55, fog: false })); b.scale.setScalar(6); b.position.y = .9; fogo.add(b);
    const luz = new T.PointLight(0xff8a36, 0, 30, 1.5); luz.position.set(0, 1.5, 0); g.add(luz); solidos.push([x, z, 1.05 * esc]);
    return { g, fogo, luz, base: 40 * esc, aceso: true };
  };
  const fogos = [fogueira(ALDEIA.x, ALDEIA.z, 1.1), fogueira(LUGAR.fogueira.x, LUGAR.fogueira.z, 1.5)];

  // fitas laranja: marcam a entrada e o rumo de cada trilha
  const mFita = L({ color: 0xe0641c, side: T.DoubleSide, emissive: 0x5a1c04 });
  const marco = (x, z) => { const p = poe(new T.CylinderGeometry(.07, .1, 2, 7), mat.madeira, cena, x, altura(x, z) + .95, z); p.rotation.z = entre(-.05, .05); const a = poe(new T.CylinderGeometry(.115, .115, .22, 9, 1, true), mFita, cena, x, altura(x, z) + 1.6, z); a.rotation.z = p.rotation.z; for (const s of [0, 1]) { const g = new T.PlaneGeometry(.12, .62, 1, 4); g.translate(0, -.31, 0); const f = poe(g, vento(mFita.clone(), -.35), cena, x + .1, altura(x, z) + 1.58, z + s * .12); f.rotation.y = 1.2 + s; } solidos.push([x, z, .25]); };
  marco(curva(-34) + 5.3, -31.6); marco(curva(-34) + 5.6, -39.6); marco(19.5, -40.4); marco(curva(-66) - 5.3, -63.6); marco(curva(-66) - 5.4, -69.4); marco(-21.5, -71); marco(curva(-104) + 5.4, -104);

  // mata
  const livre = (x, z, folga) => Math.abs(x - curva(z)) > 5.6 + folga && Math.hypot(x - ALDEIA.x, z - ALDEIA.z) > 25 + folga && distTrilha(x, z) > 1.7 + folga && !(x > ALDEIA.x && x < 0 && Math.abs(z - ALDEIA.z) < 5) && Object.values(LUGAR).every((l) => Math.hypot(x - l.x, z - l.z) > 3 + folga);
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = V(1, 1, 1), cor = new T.Color();
  const instanciar = (lista, partes, tons) => partes.forEach(([g, m, sombra]) => {
    const o = new T.InstancedMesh(g, m, lista.length); o.castShadow = sombra; o.receiveShadow = true; o.frustumCulled = false;
    lista.forEach((p, i) => { M.compose(V(p.x, p.y, p.z), Q.setFromEuler(E.set(p.i || 0, p.r, p.j || 0)), S.set(p.s * (p.l || 1), p.s, p.s * (p.l || 1))); o.setMatrixAt(i, M); if (tons) o.setColorAt(i, cor.set(p.c || (p.c = um(tons)))); }); cena.add(o);
  });
  const copa = (n, rx, ry, y, tam) => { const gs = []; for (let i = 0; i < n; i++) { const a = rnd() * 6.3, b = Math.acos(entre(-.55, 1)), r = entre(.6, 1), c = V(Math.sin(b) * Math.cos(a) * rx * r, y + Math.cos(b) * ry * r, Math.sin(b) * Math.sin(a) * rx * r), g = new T.PlaneGeometry(tam * entre(.8, 1.2), tam * entre(.8, 1.2)); g.rotateX(entre(-1, 1)); g.rotateY(rnd() * 6.3); g.rotateZ(entre(-.6, .6)); const nn = g.attributes.normal; for (let k = 0; k < 4; k++) { const v = V(c.x, (c.y - y) * 1.3 + 1.2, c.z).normalize(); nn.setXYZ(k, v.x, v.y, v.z); } g.translate(c.x, c.y, c.z); gs.push(g); } return mergeGeometries(gs); };
  const tronco = (h, r) => { const g = new T.CylinderGeometry(r * .5, r, h, 9, 7), p = g.attributes.position; g.translate(0, h / 2 - .3, 0); for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.max(0, 1.4 - y) * .5 * (1 + .7 * Math.cos(a * 4)); p.setX(i, p.getX(i) * k + Math.sin(y * .5) * .12); p.setZ(i, p.getZ(i) * k + Math.cos(y * .4) * .1); } g.computeVertexNormals(); return g; };
  const galhos = (h, r) => { const gs = [tronco(h, r)]; for (let i = 0; i < 4; i++) { const g = new T.CylinderGeometry(r * .12, r * .3, h * .38, 6); g.translate(0, h * .19, 0); g.rotateZ(.75); g.rotateY(i * 1.6 + .4); g.translate(0, h * entre(.68, .84), 0); gs.push(g); } return mergeGeometries(gs); };
  const semear = (n, folga, sMin, sMax, larg, sol) => { const l = []; let k = 0; while (l.length < n && k++ < n * 40) { const z = entre(-178, 44), lado = rnd() < .5 ? -1 : 1, x = curva(z) + lado * (5.6 + Math.pow(rnd(), 1.35) * larg); if (!livre(x, z, folga)) continue; if (sol && l.concat(sol.outros || []).some((p) => Math.hypot(p.x - x, p.z - z) < sol.min)) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6.3, s: entre(sMin, sMax), i: entre(-.05, .05), j: entre(-.05, .05) }); if (sol) solidos.push([x, z, sol.raio]); } return l; };
  const verdes = [0xffffff, 0xd5e6b5, 0xfff0c0, 0xb9d3b0, 0xe9d9a0];
  const grandes = semear(170, 1, .85, 1.35, 62, { min: 4.4, raio: .75 });
  instanciar(grandes, [[galhos(10.5, .52), mat.casca, true], [copa(40, 4.6, 2.5, 10.6, 3.5), cartao(tx.folhaA, .006), true]], verdes);
  const medias = semear(210, .2, .7, 1.3, 60, { min: 2.6, raio: .35, outros: grandes });
  instanciar(medias, [[galhos(5.2, .2), mat.casca, true], [copa(20, 2, 1.7, 5, 2.1), cartao(tx.folhaB, .012), true]], verdes);
  const fronde = (comp, larg, queda, ang) => { const g = new T.PlaneGeometry(larg, comp, 2, 7); g.translate(0, comp / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / comp, a = ang - t * queda; p.setXYZ(i, p.getX(i), Math.sin(a) * comp * t - Math.abs(p.getX(i)) * .35, Math.cos(a) * comp * t); g.attributes.normal.setXYZ(i, p.getX(i) * .6, .9, .35 * t); } return g; };
  const coroa = (n, comp, larg, queda, y) => { const gs = []; for (let i = 0; i < n; i++) { const g = fronde(comp * entre(.85, 1.1), larg, queda, entre(.55, 1.15)); g.rotateY(i / n * 6.28 + entre(-.2, .2)); g.translate(0, y, 0); gs.push(g); } return mergeGeometries(gs); };
  const mFronde = cartao(tx.fronde, .012);
  const palm = semear(70, .5, .8, 1.3, 48, { min: 3, raio: .3, outros: grandes.concat(medias) });
  instanciar(palm, [[tronco(8, .19), mat.casca, true], [coroa(12, 3.9, 1.15, 1.35, 7.6), mFronde, true]], verdes);
  instanciar(semear(520, -.7, .7, 1.5, 34), [[coroa(7, 1.15, .42, 1.1, .02), cartao(tx.fronde, .05), false]], verdes);
  const tufo = () => { const gs = []; for (let i = 0; i < 3; i++) { const g = new T.PlaneGeometry(1.2, .6); g.translate(0, .27, 0); g.rotateY(i * 1.05); const n = g.attributes.normal; for (let k = 0; k < 4; k++) n.setXYZ(k, 0, 1, 0); gs.push(g); } return mergeGeometries(gs); };
  const capins = semear(2300, -1.3, .6, 1.5, 34);
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.3, r = entre(15.2, 25), x = ALDEIA.x + Math.cos(a) * r, z = ALDEIA.z + Math.sin(a) * r; if (Math.cos(a) > .93 || CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 7)) continue; capins.push({ x, z, y: altura(x, z), r: rnd() * 6, s: entre(.7, 1.3) }); }
  instanciar(capins, [[tufo(), cartao(tx.capim, .08), false]], verdes);
  // roça misturada: milho, mandioca e fruta
  const roca = (n, r0, r1, sMin, sMax) => { const l = []; let k = 0; while (l.length < n && k++ < 4000) { const a = entre(.9, 5.6), r = entre(r0, r1), x = ALDEIA.x + Math.cos(a) * r, z = ALDEIA.z + Math.sin(a) * r; if (CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 7.6) || Math.hypot(x - bancada.position.x, z - bancada.position.z) < 3 || Math.abs(x - curva(z)) < 7) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6.3, s: entre(sMin, sMax) }); } return l; };
  { const p = []; for (let i = 0; i < 4; i++) { const g = fronde(.95, .3, 1.5, 1); g.rotateY(i * 1.57); g.translate(0, .5 + i * .32, 0); p.push(g); } const h = new T.CylinderGeometry(.03, .045, 2.1, 5); h.translate(0, 1, 0);
    instanciar(roca(150, 17, 25, .8, 1.25), [[h, L({ color: 0x7d8a3a }), false], [mergeGeometries(p), cartao(tx.fronde, .03), true]], [0xffffff, 0xf4e58a, 0xdff0a0]);
    instanciar(roca(70, 17, 25, .7, 1.1), [[copa(8, .55, .35, 1.25, .95), cartao(tx.folhaB, .04), true], [h.clone().scale(1, .6, 1), mat.casca, false]], verdes);
    const fruta = roca(9, 21, 26, .75, 1); fruta.forEach((f) => solidos.push([f.x, f.z, .4])); instanciar(fruta, [[galhos(4, .22), mat.casca, true], [copa(26, 2.1, 1.6, 4.2, 2), cartao(tx.folhaB, .012), true]], [0xfff0b0, 0xe5f0b0]); }
  // pedra da mica
  { const g = new T.Group(), p = LUGAR.mica; g.position.set(p.x + 1.3, altura(p.x + 1.3, p.z), p.z - .6); cena.add(g); for (const [x, y, z, r] of [[0, .5, 0, 1.25], [1, .3, -.9, .9], [-.5, .2, -1.1, .8], [.6, 1.2, -.3, .7]]) { const o = poe(new T.DodecahedronGeometry(r, 1), mat.pedra, g, x, y, z); o.scale.y = .8; o.rotation.set(rnd() * 3, rnd() * 3, 0); } for (let i = 0; i < 7; i++) { const o = poe(new T.BoxGeometry(.32, .3, .025), mat.mica, g, -.85 + rnd() * .5, .35 + rnd() * .7, .55 + rnd() * .3); o.rotation.set(rnd(), rnd() * 2, rnd()); o.material = L({ map: tx.mica, emissive: 0x4a2a06 }); } solidos.push([p.x + 1.5, p.z - .7, 1.45]); }
  // algodoal
  { const l = []; for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = entre(1.3, 4), x = LUGAR.pavio.x - 1.6 + Math.cos(a) * r, z = LUGAR.pavio.z + Math.sin(a) * r; if (distTrilha(x, z) < 1) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6, s: entre(.8, 1.25) }); }
    const b = []; for (let i = 0; i < 9; i++) { const g = new T.IcosahedronGeometry(.05, 1); const a = rnd() * 6.3; g.translate(Math.cos(a) * entre(.2, .55), entre(.7, 1.45), Math.sin(a) * entre(.2, .55)); b.push(g); }
    instanciar(l, [[copa(9, .5, .45, 1, .8), cartao(tx.folhaB, .03), true], [mergeGeometries(b), L({ color: 0xfff6e2, emissive: 0x3a342a }), false]]); }

  // céu pintado
  const ceu = { topo: { value: new T.Color() }, base: { value: new T.Color() }, sol: { value: V(0, 1, 0) }, brasa: { value: new T.Color() }, noite: { value: 0 }, uT: relogio };
  const domo = new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: ceu,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 topo, base, sol, brasa; uniform float noite, uT;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec3 v = normalize(d); float az = abs(atan(v.z, v.x)), al = v.y;
        float t = n(vec2(az*9., al*46.)) *.6 + n(vec2(az*22., al*110.+7.)) *.4;
        float k = clamp(pow(max(al + (t-.5)*.13, 0.), .55), 0., 1.);
        vec3 c = mix(base, topo, k);
        float s = max(dot(v, normalize(sol)), 0.);
        c += brasa * (pow(s, 7.) * .55 + smoothstep(.9975,.9985,s) * 1.4) * (1.-noite) + brasa * pow(max(dot(normalize(vec3(v.x,0,v.z)), normalize(vec3(sol.x,0,sol.z))),0.),3.) * exp(-abs(al)*9.) * .5 * (1.-noite*.85);
        float nu = smoothstep(.52,.8, n(vec2(az*3.+uT*.004, al*13.)) *.65 + n(vec2(az*11., al*50.)) *.35) * smoothstep(.02,.2,al);
        c = mix(c, mix(brasa*.8+base*.5, topo*1.9, noite), nu*.42);
        vec2 g = vec2(az*70., al*90.); float e = h(floor(g)); vec2 q = fract(g)-.5;
        c += step(.985,e) * smoothstep(.2,.0,length(q)) * noite * smoothstep(.05,.3,al) * .9;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  domo.frustumCulled = false; domo.renderOrder = -1; cena.add(domo);
  const hemi = new T.HemisphereLight(0xffffff, 0x4a3a28, 1), sol = new T.DirectionalLight(0xffffff, 2);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const k = sol.shadow.camera; k.left = k.bottom = -42; k.right = k.top = 42; k.far = 160; sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; sol.shadow.autoUpdate = false;
  cena.add(hemi, sol, sol.target); cena.fog = new T.FogExp2(0x888888, .01);
  const fases = [ // hora, topo, base, brasa, sol, forçaSol, hemi, forçaHemi, neblina
    [0, 0x3f86ad, 0xf0d9a4, 0xffc36b, 0xffdf9e, 3.1, 0xbcd6e0, 1.55, .0075],
    [.6, 0x35689c, 0xf3b86a, 0xffa040, 0xffb45e, 3, 0xb7b6cf, 1.35, .009],
    [.86, 0x26407c, 0xd9854f, 0xf0702c, 0xff9450, 1.9, 0x8d86b8, 1.1, .012],
    [1, 0x141d52, 0x6d4152, 0xe2521f, 0x9a4a40, .35, 0x5b62a0, .85, .016],
    [1.18, 0x060c2a, 0x1b2c5e, 0x7a2c18, 0x7f9fe8, .6, 0x4a60ac, .95, .0185]];
  const ca = new T.Color(), cb = new T.Color(), mix = (a, b, f, alvo) => alvo.copy(ca.set(a)).lerp(cb.set(b), f);
  let tique = 0;
  function luz(h, p) {
    h = Math.min(1.18, h); let i = 0; while (i < fases.length - 2 && h > fases[i + 1][0]) i++;
    const a = fases[i], b = fases[i + 1], f = (h - a[0]) / (b[0] - a[0]), n = (q) => a[q] + (b[q] - a[q]) * f;
    mix(a[1], b[1], f, ceu.topo.value); mix(a[2], b[2], f, ceu.base.value); mix(a[3], b[3], f, ceu.brasa.value); mix(a[4], b[4], f, sol.color); sol.intensity = n(5); mix(a[6], b[6], f, hemi.color); hemi.intensity = n(7);
    mix(0x6a5030, 0x141a36, Math.min(1, h), hemi.groundColor); cena.fog.density = n(8); cena.fog.color.copy(ceu.base.value).lerp(ceu.topo.value, .22);
    const noite = ceu.noite.value = suave(.98, 1.18, h), el = .62 * (1 - h) + .015, dir = V(-.45, 0, -.9).normalize();
    ceu.sol.value.set(dir.x * Math.cos(el), Math.sin(el), dir.z * Math.cos(el));
    const d = h > 1.02 ? V(.4, .8, .35) : V(dir.x, Math.max(.16, Math.sin(el)), dir.z).normalize();
    sol.position.copy(p).addScaledVector(d, 80); sol.target.position.copy(p); domo.position.copy(p); mat.mica.color.setScalar(.5 + 1.1 * suave(.7, 1.05, h));
    if (tique++ % 5 === 0) sol.shadow.needsUpdate = true;
    return noite;
  }
  function anima(t) {
    relogio.value = t;
    for (const [i, m] of chamas.entries()) { m.scale.set(1 + .13 * Math.sin(t * 11 + i * 2), 1 + .17 * Math.sin(t * 8.3 + i * 1.7), 1); }
    for (const f of fogos) { f.fogo.visible = f.aceso; f.luz.intensity = f.aceso ? f.base * (.85 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 7.1)) : 0; }
  }
  return { tx, mat, solidos, bancada, porta, fogos, luz, anima, noite: () => ceu.noite.value, poe };
}
