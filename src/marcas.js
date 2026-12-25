// As marcas de perigo no chão, as bolas de breu e as faíscas.
// A marca pintada é a área exata do golpe: quem pinta e quem machuca usam a mesma conta (a função dentro, igual à do Pavio).
import * as T from '../lib/three.js';
import { altura } from './mundo.js';

const VS = 'attribute vec2 q; varying vec2 v; void main(){ v = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// tipo 0 círculo, 1 faixa, 2 leque, 3 onda (anel). v vai de -1 a 1 dentro da marca
const FS = `uniform int tipo; uniform float prog, alfa, meia, r0, larg; uniform vec3 cor; varying vec2 v;
void main(){ float a = 0., d = length(v);
  if (tipo == 0) { if (d > 1.) discard; a = .13 + .3 * step(d, prog) + .8 * smoothstep(.9, .95, d); }
  else if (tipo == 1) { if (abs(v.x) > 1. || abs(v.y) > 1.) discard; float t = (v.y + 1.) * .5; a = .13 + .3 * step(t, prog) + .8 * max(smoothstep(.84, .93, abs(v.x)), smoothstep(.95, .98, abs(v.y))); }
  else if (tipo == 2) { float an = abs(atan(v.x, v.y)); if (d > 1. || an > meia) discard; a = .13 + .3 * step(d, prog) + .8 * max(smoothstep(.93, .965, d), smoothstep(meia - .07, meia - .02, an)); }
  else { float f = abs(d - r0) / larg; if (f > 1.) discard; a = .4 + .6 * smoothstep(.55, .9, f); }
  gl_FragColor = vec4(cor * (.5 + .45 * prog), clamp(a * alfa * .8, 0., 1.)); }`;
const TIPO = { circulo: 0, faixa: 1, leque: 2, onda: 3 }, GRADE = 10;

// a conta única: o ponto (x, z) tá dentro da área da marca m?
export function dentro(m, x, z) {
  if (!m || !m.ativa || !m.malha.visible) return false;
  const dx = x - m.x, dz = z - m.z;
  if (m.tipo === 3) return Math.abs(Math.hypot(dx, dz) - m.r) < m.larg;
  const c = Math.cos(m.ang), s = Math.sin(m.ang), lx = (dx * c - dz * s) / m.sx, lz = (dx * s + dz * c) / m.sz, d = Math.hypot(lx, lz);
  return m.tipo === 1 ? Math.abs(lx) < 1 && Math.abs(lz) < 1 : d < 1 && (m.tipo === 0 || Math.abs(Math.atan2(lx, lz)) < m.meia);
}

export function criarMarcas(cena, tx) {
  const marcas = [];
  // a malha da marca é uma grade que deita no relevo: ela não entra no morro nem fica voando
  const fazGeo = () => { const n = GRADE + 1, g = new T.BufferGeometry(), q = new Float32Array(n * n * 2), ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { q[(j * n + i) * 2] = i / GRADE * 2 - 1; q[(j * n + i) * 2 + 1] = j / GRADE * 2 - 1; } for (let j = 0; j < GRADE; j++) for (let i = 0; i < GRADE; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } g.setAttribute('q', new T.BufferAttribute(q, 2)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * n * 3), 3)); g.setIndex(ix); return g; };
  function marca(tipo, cor = 0xff6a2a) {
    let m = marcas.find((k) => !k.ativa);
    if (!m) {
      const mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { tipo: { value: 0 }, prog: { value: 0 }, alfa: { value: 1 }, meia: { value: 1 }, r0: { value: 0 }, larg: { value: .1 }, cor: { value: new T.Color() } } });
      m = { malha: new T.Mesh(fazGeo(), mat), u: mat.uniforms }; m.malha.frustumCulled = false; m.malha.renderOrder = 3; cena.add(m.malha); marcas.push(m);
      const deita = (tx_, tz) => { const p = m.malha.geometry.attributes.position, q = m.malha.geometry.attributes.q, c = Math.cos(m.ang), s = Math.sin(m.ang); for (let i = 0; i < p.count; i++) { const lx = q.getX(i) * tx_, lz = q.getY(i) * tz, x = m.x + lx * c + lz * s, z = m.z - lx * s + lz * c; p.setXYZ(i, x, altura(x, z) + .07, z); } p.needsUpdate = true; };
      // círculo, faixa e leque: centro, rumo e as duas meias-medidas (em metros)
      m.por = (x, z, ang, sx, sz) => { Object.assign(m, { x, z, ang, sx, sz }); m.malha.visible = true; deita(sx, sz); };
      // onda: um anel de raio r e meia-largura larg, em metros
      m.anel = (x, z, r, larg) => { const tam = r + larg; Object.assign(m, { x, z, ang: 0, r, larg, sx: tam, sz: tam }); m.u.r0.value = r / tam; m.u.larg.value = larg / tam; m.malha.visible = true; deita(tam, tam); };
      m.soltar = () => { m.ativa = false; m.malha.visible = false; };
    }
    m.ativa = true; m.malha.visible = false; m.tipo = TIPO[tipo]; m.meia = 1; m.u.tipo.value = m.tipo; m.u.prog.value = 0; m.u.alfa.value = 1; m.u.cor.value.set(cor);
    return m;
  }
  // 0 a 1: quanto o chão debaixo de você tá pra ser atingido (esquenta o pé da tela)
  function perigo(x, z) { let v = 0; for (const m of marcas) if (dentro(m, x, z)) v = Math.max(v, .45 + .55 * m.u.prog.value); return v; }

  // ---------- bolas de breu ----------
  const bolas = [], gBola = new T.IcosahedronGeometry(.17, 1), mBola = new T.MeshBasicMaterial({ color: new T.Color(3, 1.6, .5), fog: false });
  function bola(x, y, z, vx, vz, dono, dano, raio, causa) {
    let b = bolas.find((k) => !k.viva);
    if (!b) { const g = new T.Group(), h = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xff8a3a, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .9 })); h.scale.setScalar(1.5); g.add(new T.Mesh(gBola, mBola), h); cena.add(g); b = { g, h }; bolas.push(b); }
    Object.assign(b, { viva: true, x, y, z, vx, vz, dono, dano, raio, causa, volta: false, t: 0, m: marca('circulo', 0xff8a3a) }); b.m.u.prog.value = 1; b.g.visible = true; b.h.material.color.set(0xff8a3a); b.g.position.set(x, y, z); return b;
  }
  const some = (b) => { b.viva = false; b.g.visible = false; b.m?.soltar(); b.m = null; };

  // ---------- faíscas: uma leva só de pontinhos ----------
  const NF = 48, fp = new Float32Array(NF * 3).fill(-99), fv = Array.from({ length: NF }, () => ({ t: 9, vx: 0, vy: 0, vz: 0 })), gF = new T.BufferGeometry(); gF.setAttribute('position', new T.BufferAttribute(fp, 3)); let fi = 0;
  const pontos = new T.Points(gF, new T.PointsMaterial({ map: tx.brilho, color: new T.Color(2.6, 1.5, .5), size: .11, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); pontos.frustumCulled = false; pontos.visible = false; cena.add(pontos);
  function faisca(n, x, y, z, forca = 3) { for (let k = 0; k < n; k++) { const i = fi++ % NF, a = Math.random() * 6.283, h = Math.random() * forca; fp[i * 3] = x; fp[i * 3 + 1] = y; fp[i * 3 + 2] = z; Object.assign(fv[i], { t: 0, vx: Math.cos(a) * h, vy: 1 + Math.random() * forca * .7, vz: Math.sin(a) * h }); } pontos.visible = true; }

  function limpar() { for (const m of marcas) if (m.ativa) m.soltar(); for (const b of bolas) if (b.viva) some(b); }
  // aoTocar(b): a bola chegou em você. aoVoltar(b): a bola rebatida chegou no dono
  function passo(dt, P, solidos, aoTocar, aoVoltar) {
    for (const b of bolas) if (b.viva) {
      b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; const chao = altura(b.x, b.z); b.g.position.set(b.x, chao + b.y, b.z); b.m.por(b.x, b.z, 0, b.raio, b.raio); b.h.scale.setScalar(1.4 + Math.sin(b.t * 30) * .2);
      if (b.volta) { const o = b.dono.o.position; if (Math.hypot(o.x - b.x, o.z - b.z) < .9) { aoVoltar(b); some(b); continue; } }
      else if (dentro(b.m, P.x, P.z)) { aoTocar(b); some(b); continue; }
      let bateu = b.t > 3.2; if (!bateu) for (const [x, z, q] of solidos) { const dx = b.x - x, dz = b.z - z; if (dx * dx + dz * dz < q * q * .6) { bateu = true; break; } }
      if (bateu) { faisca(6, b.x, chao + b.y, b.z, 2); some(b); }
    }
    if (pontos.visible) { let tem = false; for (let i = 0; i < NF; i++) { const f = fv[i]; if (f.t > .5) { fp[i * 3 + 1] = -99; continue; } tem = true; f.t += dt; f.vy -= 9 * dt; fp[i * 3] += f.vx * dt; fp[i * 3 + 1] += f.vy * dt; fp[i * 3 + 2] += f.vz * dt; } gF.attributes.position.needsUpdate = true; pontos.visible = tem; }
  }
  return { marca, perigo, bola, bolas, faisca, limpar, passo };
}
