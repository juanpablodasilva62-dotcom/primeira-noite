// Plantas da mata: cada árvore cresce de verdade (tronco, galho, raminho) e a folha nasce na ponta do raminho.
// Cada espécie sai em duas versões: a de perto, cheia, e a de longe, leve.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
import { rnd, entre } from './pintura.js';
const V = (x, y, z) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), OURO = 2.39996;
const sai = (a, e) => V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); // direção: a = volta, e = subida

// galho que afina ao longo dos pontos
export function tubo(pts, r0, r1, lados, raiz = 0, vv = 10) {
  const n = pts.length, p = [], no = [], uv = [], ix = [], d = V(), x = V(1, 0, 0), z = V(); let v = 0;
  for (let i = 0; i < n; i++) {
    d.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); x.addScaledVector(d, -x.dot(d)); if (x.lengthSq() < .01) x.set(0, 0, 1).addScaledVector(d, -d.z); x.normalize(); z.crossVectors(d, x);
    if (i) v += pts[i].distanceTo(pts[i - 1]) / vv; const t = i / (n - 1), r = r0 + (r1 - r0) * Math.pow(t, .8);
    for (let k = 0; k <= lados; k++) { const a = k / lados * 6.2832, c = Math.cos(a), s = Math.sin(a), q = r * (1 + raiz * Math.max(0, 1 - pts[i].y / 1.7) ** 2 * (.55 + .75 * Math.cos(a * 4 + 1))); p.push(pts[i].x + (x.x * c + z.x * s) * q, pts[i].y + (x.y * c + z.y * s) * q, pts[i].z + (x.z * c + z.z * s) * q); no.push(x.x * c + z.x * s, x.y * c + z.y * s, x.z * c + z.z * s); uv.push(k / lados * Math.max(.25, Math.min(1, r0 * 2.2)), v); if (i && k) { const A = (i - 1) * (lados + 1) + k - 1, B = A + lados + 1; ix.push(A, B, A + 1, B, B + 1, A + 1); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
const caminho = (de, dir, comp, n, sobe, torto) => { const p = [de.clone()], d = dir.clone().normalize(), q = de.clone(); for (let i = 0; i < n; i++) { d.y += sobe / n; d.x += entre(-torto, torto); d.z += entre(-torto, torto); d.normalize(); q.addScaledVector(d, comp / n); p.push(q.clone()); } return p; };

// monta as folhas: cada uma é um ramo desenhado, preso pela base; f = {b: base, d: direção, t: tamanho, l: luz}
function folhagem(fs, centro, { cruz = 2, seg = 2, larg = 1, cai = .18, peso = .72 } = {}) {
  const p = [], no = [], uv = [], co = [], ix = [], lado = V(), nr = V(), q = V(), fora = V(), n = V();
  for (const f of fs) for (let c = 0; c < cruz; c++) {
    lado.crossVectors(f.d, CIMA); if (lado.lengthSq() < .02) lado.set(1, 0, 0); lado.normalize(); nr.crossVectors(lado, f.d).normalize(); const a = f.g + c * 1.45, ca = Math.cos(a), sa = Math.sin(a), l = lado.clone().multiplyScalar(ca).addScaledVector(nr, sa), m = nr.clone().multiplyScalar(ca).addScaledVector(lado, -sa), i0 = p.length / 3; if (m.y < 0) m.negate();
    for (let s = 0; s <= seg; s++) for (const k of [-.5, .5]) { const t = s / seg; q.copy(f.b).addScaledVector(f.d, (t - .03) * f.t).addScaledVector(l, k * f.t * larg); q.y -= cai * t * t * f.t; p.push(q.x, q.y, q.z); fora.subVectors(q, centro); fora.y = fora.y * 1.2 + .6; fora.normalize(); n.copy(m).multiplyScalar(1 - peso).addScaledVector(fora, peso).normalize(); no.push(n.x, n.y, n.z); uv.push(k + .5, t); const z = f.l * (.86 + .2 * t); co.push(z * 1.02, z, z * .95); if (s && k > 0) { const A = i0 + s * 2 - 2; ix.push(A, A + 1, A + 2, A + 1, A + 3, A + 2); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); g.setIndex(ix); return g;
}

// árvore de copa: alt = altura toda, livre = quanto do tronco fica sem galho, copa = raio
export function copada({ alt, livre = .45, r, copa, galhos = 8, ramos = 4, pontas = 3, tam = 2, raiz = .9, achata = .55, sobe = .5 }) {
  const topo = alt * .8, tr = caminho(V(0, -.35, 0), V(entre(-.05, .05), 1, entre(-.05, .05)), topo, 9, .1, .045), perto = [tubo(tr, r, r * .34, 12, raiz)], longe = [tubo([0, 2, 5, 9].map((i) => tr[i]), r * 1.05, r * .34, 6, raiz * .5)], fs = [], centro = V(0, alt * (livre + (1 - livre) * .42), 0), ry = alt * (1 - livre) * achata, a0 = rnd() * 6;
  for (let i = 0; i < galhos; i++) {
    const t = livre + (1 - livre) * (i + .2) / galhos * .94, k = Math.min(8.99, t * 9 / 1), de = tr[Math.floor(k)].clone().lerp(tr[Math.floor(k) + 1], k % 1), a = a0 + i * OURO + entre(-.3, .3), h = (i + .5) / galhos, comp = copa * (1.02 - .55 * h * h) * entre(.8, 1.1), gp = caminho(de, sai(a, .25 + .75 * h), comp, 5, sobe, .1), rg = r * (.42 - .2 * h);
    perto.push(tubo(gp, rg, rg * .3, 6)); longe.push(tubo([gp[0], gp[2], gp[5]], rg, rg * .3, 3));
    for (let j = 0; j < ramos; j++) {
      const u = .32 + .68 * (j + .5) / ramos, kk = Math.min(4.99, u * 5), b = gp[Math.floor(kk)].clone().lerp(gp[Math.floor(kk) + 1], kk % 1), a2 = a + (j % 2 ? 1 : -1) * entre(.4, 1.15), rp = caminho(b, sai(a2, entre(-.05, .85)), comp * entre(.28, .46), 3, .3, .12); perto.push(tubo(rp, rg * .3, rg * .1, 4));
      for (let q = 0; q < pontas; q++) { const e = rp[Math.min(3, 1 + Math.floor(q * 3 / pontas) + (q === pontas - 1 ? 1 : 0))], d = sai(a2 + entre(-1.1, 1.1), entre(-.35, .95)); fs.push({ b: e.clone(), d, t: tam * entre(.78, 1.15), g: entre(-.9, .9) }); }
    }
    fs.push({ b: gp[5].clone().addScaledVector(sai(a, .3), -.3), d: sai(a, entre(0, .7)), t: tam * 1.05, g: entre(-.6, .6) });
  }
  for (let i = 0; i < 6; i++) fs.push({ b: tr[9].clone().add(V(entre(-.3, .3), -.3, entre(-.3, .3))), d: sai(i * OURO, entre(.5, 1.4)), t: tam * entre(1, 1.2), g: rnd() });
  for (const f of fs) { const m = f.b.clone().addScaledVector(f.d, f.t * .5).sub(centro), d = Math.min(1, Math.hypot(m.x / copa, m.y / ry, m.z / copa)), y = m.y / ry; f.l = (.34 + .62 * d * d) * (.86 + .3 * Math.max(-1, Math.min(1, y))); }
  return { perto: [mergeGeometries(perto), folhagem(fs, centro)], longe: [mergeGeometries(longe), folhagem(fs.filter((_, i) => i % 3 === 0).map((f) => ({ ...f, t: f.t * 1.62, l: f.l * .96 })), centro, { cruz: 2, seg: 1 })] };
}

// embaúba: tronco fino e claro, braços de candelabro, folha em guarda-chuva
export function embaubeira() {
  const alt = entre(8.5, 11), tr = caminho(V(0, -.3, 0), V(0, 1, 0), alt, 8, .1, .03), perto = [tubo(tr, .17, .08, 9, .25)], longe = [tubo([tr[0], tr[4], tr[8]], .17, .08, 5)], fs = [], fl = [], braco = (p, r) => { perto.push(tubo(p, r, r * .7, 6)); longe.push(tubo([p[0], p[p.length - 1]], r, r * .7, 3)); const c = p[p.length - 1]; for (let i = 0; i < 9; i++) { const a = i * OURO, e = 1.2 - i * .17, d = sai(a, e), h = c.clone().addScaledVector(d, .55 + i * .03); perto.push(tubo([c, h], .016, .012, 3)); fs.push([h, d, 1.25 * entre(.85, 1.1), .62 + .05 * (9 - i)]); } fl.push(c); };
  braco(caminho(tr[8], V(0, 1, 0), .5, 2, 0, .02), .08); for (let i = 0; i < 6; i++) { const t = 4.6 + i * .55, k = Math.floor(t), b = tr[k].clone().lerp(tr[Math.min(8, k + 1)], t % 1); braco(caminho(b, sai(i * OURO, .15), entre(1.5, 2.5) * (1.15 - i * .08), 5, 1.5, .03), .055); }
  const disco = (l, k) => { const p = [], no = [], uv = [], co = [], ix = []; for (const [h, d, t, luz] of l) { const n = d.clone().multiplyScalar(.75).add(V(0, .65, 0)).normalize(), x = V(d.x, 0, d.z); x.addScaledVector(n, -x.dot(n)).normalize(); const z = V().crossVectors(n, x), i0 = p.length / 3, m = k ? 2 : 1; for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) { const u = i / m - .5, v = j / m - .53, q = h.clone().addScaledVector(z, u * t).addScaledVector(x, -v * t).addScaledVector(n, -.42 * (u * u + v * v) * t * (k ? 1.6 : .4)); p.push(q.x, q.y, q.z); no.push(n.x, n.y, n.z); uv.push(i / m, 1 - j / m); co.push(luz, luz, luz * .96); if (i && j) { const A = i0 + (i - 1) * (m + 1) + j - 1, B = A + m + 1; ix.push(A, A + 1, B, B, A + 1, B + 1); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); g.setIndex(ix); return g; };
  return { perto: [mergeGeometries(perto), disco(fs, 1)], longe: [mergeGeometries(longe), disco(fs.filter((_, i) => i % 9 < 7), 0)] };
}

// araucária: tronco reto e taça lá em cima
export function araucaria() {
  const alt = entre(16, 19), tr = caminho(V(0, -.4, 0), V(0, 1, 0), alt, 8, .1, .012), perto = [tubo(tr, .46, .16, 11, .3)], longe = [tubo([tr[0], tr[8]], .46, .16, 6)], fs = [];
  [[.70, 7, 4.6], [.80, 8, 4.9], [.89, 8, 4.1], [.96, 7, 2.9], [1, 5, 1.6]].forEach(([y, n, c], w) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + w * .5 + entre(-.15, .15), gp = caminho(tr[0].clone().lerp(tr[8], y), sai(a, -.12 + w * .12), c * entre(.88, 1.08), 6, 1.15, .03); perto.push(tubo(gp, .085, .035, 5)); longe.push(tubo([gp[0], gp[3], gp[6]], .085, .04, 3)); const luz = .62 + .09 * w; for (let k = 0; k < 4; k++) { const e = gp[6 - (k > 1 ? 1 : 0)], d = sai(a + [0, 0, 1, -1][k] * .9, [1.15, .45, .7, .7][k]); fs.push({ b: e.clone().addScaledVector(d, -.12), d, t: (k > 1 ? 1.05 : 1.45) * entre(.9, 1.1), g: k, l: luz * (k > 1 ? .8 : 1) }); } } });
  return { perto: [mergeGeometries(perto), folhagem(fs, V(0, alt * .8, 0), { larg: 1.05, cai: 0 })], longe: [mergeGeometries(longe), folhagem(fs.filter((_, i) => i % 4 < 2).map((f) => ({ ...f, t: f.t * 1.25 })), V(0, alt * .8, 0), { seg: 1, larg: 1.05, cai: 0 })] };
}

// arbusto: ramos saindo do chão
export function arbusto(n, tam) { const fs = []; for (let i = 0; i < n; i++) { const e = 1.35 - 1.05 * Math.sqrt(i / n), a = i * OURO, d = sai(a, e); fs.push({ b: V(Math.cos(a) * .12, i % 3 ? .05 : .35, Math.sin(a) * .12), d, t: tam * entre(.8, 1.12), g: entre(-.5, .5), l: .6 + .38 * Math.sin(e) }); } return folhagem(fs, V(0, .1, 0), { cai: .22, cruz: 2 }); }

// roseta de folha grande com cabo: guaimbê
export function roseta(n, cabo, tam) {
  const talo = [], fs = []; for (let i = 0; i < n; i++) { const a = i * OURO, e = 1.25 - .95 * Math.sqrt(i / n), c = cabo * entre(.8, 1.15), p = caminho(V(0, 0, 0), sai(a, e), c, 3, -.35, .03); talo.push(tubo(p, .016, .011, 3)); fs.push([p[3], a, e, tam * entre(.8, 1.15), .72 + .3 * Math.sin(e)]); }
  const p = [], no = [], uv = [], co = [], ix = [], N = 3, M = 2; for (const [b, a, e, t, l] of fs) { const f = sai(a, Math.max(-.5, e * .5 - .75)), z = V(-Math.sin(a), 0, Math.cos(a)), n = V().crossVectors(z, f).normalize(), i0 = p.length / 3; if (n.y < 0) n.negate(); for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const v = i / N, u = j / M - .5, q = b.clone().addScaledVector(f, (v - .34) * t).addScaledVector(z, u * t).addScaledVector(n, (Math.abs(u) * .34 - v * v * .22) * t); p.push(q.x, q.y, q.z); const m = n.clone().addScaledVector(z, -u * .9).add(V(0, .3, 0)).normalize(); no.push(m.x, m.y, m.z); uv.push(j / M, v); co.push(l, l, l * .96); if (i && j) { const A = i0 + (i - 1) * (M + 1) + j - 1, B = A + M + 1; ix.push(A, A + 1, B, B, A + 1, B + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3)); g.setIndex(ix); return [mergeGeometries(talo), g];
}

// helicônia: a flor vermelha em zigue-zague
export function florHeliconia() { const gs = []; for (let k = 0; k < 2; k++) { const a = k * 2.4 + .4, p = caminho(V(0, 0, 0), sai(a, 1.3), 1.25 - k * .25, 6, -.1, .02), h = tubo(p, .014, .01, 4); gs.push(h); for (let i = 0; i < 6; i++) { const b = p[3].clone().lerp(p[6], i / 5.5), l = i % 2 ? 1 : -1, g = new T.ConeGeometry(.036, .25 - i * .022, 5); g.translate(0, .11, 0); g.scale(1, 1, .5); g.rotateZ(l * -1.05); g.rotateY(-a + 1.57); g.translate(b.x, b.y, b.z); gs.push(g); } } return mergeGeometries(gs.map((g) => { const c = g.index ? g : g; return c; })); }

// troca a versão de perto pela de longe conforme você anda
const SOBRA = 60; // lugar vago em cada espécie, pra um trecho da mata poder trocar de árvore (TRECHOS, mundo.js)
export function criarTroca(cena) {
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), cor = new T.Color(), itens = [], ult = V(1e9, 0, 0); let raio = 1, fundo = 150;
  return {
    itens,
    por(lista, planta, mats, tons, dist, um) {
      for (const p of lista) { M.compose(V(p.x, p.y, p.z), Q.setFromEuler(E.set(p.i || 0, p.r, p.j || 0)), V(p.s * (p.l || 1), p.s, p.s * (p.l || 1))); p.m = M.clone(); p.c = new T.Color(um(tons)); }
      const faz = (gs) => gs.map((g, i) => { const o = new T.InstancedMesh(g, mats[i], lista.length + SOBRA); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.setColorAt(0, cor.set(0xffffff)); if (mats[i].userData.vazada) o.customDepthMaterial = mats[i].userData.vazada; cena.add(o); return o; });
      itens.push({ lista, perto: faz(planta.perto), longe: faz(planta.longe), dist });
    },
    alcance(k, f = 150) { raio = k; fundo = f; ult.x = 1e9; },
    atualiza(p) {
      if (Math.hypot(p.x - ult.x, p.z - ult.z) < 2.5) return false; ult.copy(p);
      for (const t of itens) { let a = 0, b = 0; for (const q of t.lista) { const d = Math.hypot(q.x - p.x, q.z - p.z), k = d < t.dist * raio * (q.dentro ? 1.12 : 1); q.dentro = k; const g = k ? t.perto : t.longe, i = k ? a++ : b++; if (d > fundo) { k ? a-- : b--; continue; } g[0].setMatrixAt(i, q.m); g[1].setMatrixAt(i, q.m); g[1].setColorAt(i, q.c); g[0].setColorAt(i, cor.setRGB(1, 1, 1)); }
        for (const [g, n] of [[t.perto, a], [t.longe, b]]) for (const o of g) { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } }
      return true;
    },
  };
}
