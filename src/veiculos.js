// Carrinho e prancha: tudo que rola na estrada.
import * as T from '../lib/three.js';
import { altura, curva, ALDEIA, distTrilha } from './mundo.js';
import { fazMao } from './mao.js';
const V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v)), indo = (a, b, k) => a + (b - a) * Math.min(1, k);

export const RODA = {
  carro: { motor: 5.6, ponta: 11.8, freio: 9.5, giro: 1.7, resposta: 11, aderencia: 15, mato: 8, puxada: 2.8, folego: 46 }, // giro: quanto vira por segundo (radianos); resposta: rapidez com que a direção obedece; aderencia: quanto ele segura na curva; puxada: idem com o freio de mão; folego: segundos de óleo com o pé no fundo
  prancha: { remada: 2.15, ritmo: .95, bonus: 1.75, ponta: 9, embalo: 3.2, curva: 2.5, atrito: .2, vento: .012, pulo: [4, 5.9], queda: 6.8 },  // ritmo: segundos por remada; embalo: quanto a ponta sobe quando você acerta em sequência; pulo: toque rápido e agachado até o fim; queda: batida que derruba
};
const RUG = (x, z) => .5 * Math.sin(x * 3.1 + z * 1.7) + .5 * Math.sin(z * 5.3 - x * 2.2);
export const naTerra = (x, z) => Math.abs(x - curva(z)) < 4.9 || Math.hypot(x - ALDEIA.x, z - ALDEIA.z) < 17 || distTrilha(x, z) < 1.5 || (x > ALDEIA.x && x < 2 && Math.abs(z - ALDEIA.z + (x - ALDEIA.x) * .1) < 3.2);
const chao = (x, z) => altura(x, z) + (naTerra(x, z) ? .012 : .055) * RUG(x, z);

export function criarVeiculos({ cena, mundo, mats, som, tremer }) {
  const mat = mundo.mat;
  // poeira vermelha
  const N = 90, pp = new Float32Array(N * 3).fill(-99), pc = new Float32Array(N * 4), par = Array.from({ length: N }, () => ({ t: 9, d: 1, v: V(0, 0, 0) })); let prox = 0;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 4));
  const nuvem = new T.Points(pg, new T.PointsMaterial({ map: new T.CanvasTexture(cv), size: 1.15, vertexColors: true, transparent: true, depthWrite: false })); nuvem.frustumCulled = false; cena.add(nuvem);
  const levanta = (x, z, vx, vz, forca) => { const p = par[prox], i = prox; prox = (prox + 1) % N; p.t = 0; p.d = .7 + Math.random() * .7; p.f = forca; p.v.set(vx + (Math.random() - .5) * 1.2, .5 + Math.random() * .8, vz + (Math.random() - .5) * 1.2); pp.set([x, altura(x, z) + .12, z], i * 3); };
  function assentar(dt, claro) { par.forEach((p, i) => { p.t += dt; if (p.t > p.d) { pc[i * 4 + 3] = 0; return; } p.v.multiplyScalar(Math.exp(-2.2 * dt)); pp[i * 3] += p.v.x * dt; pp[i * 3 + 1] += p.v.y * dt; pp[i * 3 + 2] += p.v.z * dt; const k = p.t / p.d; pc.set([.62 * claro, .33 * claro, .19 * claro, p.f * Math.min(1, k * 6) * (1 - k)], i * 4); }); pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true; }

  // o carrinho -----------------------------------------------------------
  const C = mundo.carro, casa = { x: C.x, z: C.z, ry: C.ry }, car = { ...casa, vx: 0, vz: 0, v: 0, lado: 0, w: 0, st: 0, oleo: 1, y: 0, pit: 0, rol: 0, dy: 0, dp: 0, dr: 0, ax: 0 };
  const visor = new T.Mesh(new T.CylinderGeometry(.017, .017, .24, 10), new T.MeshBasicMaterial({ color: 0xc8540a })); visor.geometry.translate(0, .12, 0); { const s = new T.Group(); s.position.set(.02, 1.06, -.66); s.rotation.x = -.25; const v = new T.Mesh(new T.CylinderGeometry(.027, .027, .26, 12), new T.MeshStandardMaterial({ color: 0xd9c8a0, transparent: true, opacity: .2, roughness: .15, depthWrite: false })); v.position.y = .12; s.add(visor, v); for (const y of [-.01, .25]) { const a = new T.Mesh(new T.CylinderGeometry(.034, .034, .025, 12), mat.ouro); a.position.y = y; s.add(a); } C.corpo.add(s); }
  const pousar = (seco) => { // assenta o carro no chão: cada roda na sua altura, o corpo por cima da mola
    const s = Math.sin(car.ry), c = Math.cos(car.ry), h = C.rodas.map((r) => { const X = r.position.x, Z = r.position.z; return chao(car.x + X * c + Z * s, car.z - X * s + Z * c); }), y = (h[0] + h[1] + h[2] + h[3]) / 4;
    const pit = Math.atan2((h[0] + h[1] - h[2] - h[3]) / 2, 2.4), rol = Math.atan2((h[1] + h[3] - h[0] - h[2]) / 2, 1.58); if (seco) { car.y = y; car.pit = pit; car.rol = rol; car.dy = car.dp = car.dr = 0; }
    C.g.position.set(car.x, car.y, car.z); C.g.rotation.y = car.ry; C.rodas.forEach((r, i) => { r.position.y = .42 + h[i] - car.y; }); C.corpo.rotation.set(car.pit, 0, car.rol); return [y, pit, rol];
  };
  const guardar = (rodando) => { const s = C.sol; s[0] = car.x; s[1] = car.z; s[2] = rodando ? 0 : 1.5; };
  function dirigir(dt, g, c, mao) {
    const R = RODA.carro, seca = car.oleo <= 0, terra = naTerra(car.x, car.z), s = Math.sin(car.ry), k = Math.cos(car.ry); if (seca) g = Math.min(0, g);
    let f = -car.vx * s - car.vz * k, l = car.vx * k - car.vz * s; // frente e lado
    const pode = Math.min(Math.abs(f) * .52, R.giro - Math.abs(f) * .035); // parado não gira; devagar vira fechado; rápido abre um pouco
    const lad = -(altura(car.x - s * 1.2, car.z - k * 1.2) - altura(car.x + s * 1.2, car.z + k * 1.2)) / 2.4 * 9.8;
    let a = lad - f * .16 - Math.sign(f) * Math.min(Math.abs(f), 1) * (terra ? .35 : 1.5) - (terra ? 0 : f * .22);
    if (g > 0) a += f < -.3 ? R.freio * g : R.motor * g * Math.max(0, 1 - f / R.ponta) * 1.25; else if (g < 0) a += f > .4 ? R.freio * g : f > -3 && !seca ? 3 * g : 0;
    if (mao) a -= Math.sign(f) * Math.min(Math.abs(f) / dt * .5, 2.9);
    const f0 = f; f += a * dt; if (Math.abs(f) < .06 && !g) f = 0; car.ax = indo(car.ax, (f - f0) / dt, 8 * dt);
    const alvoW = c * pode * Math.sign(f) * (mao && Math.abs(f) > 2.5 ? 1.5 : 1); car.w = indo(car.w, alvoW, (mao ? 6 : R.resposta) * dt); car.st = indo(car.st, c * .62 / (1 + Math.abs(f) * .09), 12 * dt); if (!mao) f -= f * Math.abs(c) * .12 * dt;
    const cola = mao ? R.puxada : terra ? R.aderencia : R.mato; l -= lim(l * 14 * dt, -cola * dt, cola * dt); // o pneu só segura até certo ponto: passou, ele escorrega
    const gira = car.w * dt; car.ry += gira; const vx = -f * s + l * k, vz = -f * k - l * s; car.vx = vx; car.vz = vz; car.x += vx * dt; car.z += vz * dt; car.v = f; car.lado = l;
    if (g > 0) car.oleo -= g * dt / R.folego; car.oleo = Math.max(0, car.oleo - Math.abs(f) * dt / 2600);
    // batida: nariz e traseira, cada um no seu lugar; raspa e segue em vez de parar seco
    for (const q of [-.95, .95]) { const X = () => car.x + q * Math.sin(car.ry), Z = () => car.z + q * Math.cos(car.ry), bate = (x, z, r) => { const dx = X() - x, dz = Z() - z, d = Math.hypot(dx, dz) || .01; if (d >= r) return; const nx = dx / d, nz = dz / d; car.x += nx * (r - d); car.z += nz * (r - d); const vn = car.vx * nx + car.vz * nz; if (vn < 0) { car.vx -= nx * vn * 1.3; car.vz -= nz * vn * 1.3; car.w += (Math.sin(car.ry) * nz - Math.cos(car.ry) * nx) * q * vn * .22; if (vn < -1.8) { som.pancada(-vn); tremer(-vn * .02); for (let i = 0; i < 6; i++) levanta(X(), Z(), nx, nz, .3); } } };
      for (const o of mundo.solidos) if (o[2]) bate(o[0], o[1], o[2] + .86); for (const o of mundo.casas) bate(o.x, o.z, 7.5); }
    car.x = lim(car.x, curva(car.z) - 48, curva(car.z) + 48); car.z = lim(car.z, -160, 32);
    // mola
    const [y, pit, rol] = pousar(), mola = (n, d, al, F, A) => { car[d] += ((al - car[n]) * F - car[d] * A) * dt; car[n] += car[d] * dt; }; mola('y', 'dy', y, 210, 19); mola('pit', 'dp', pit + lim(car.ax, -10, 6) * .0085, 120, 12); mola('rol', 'dr', rol + lim(-f * car.w, -9, 9) * -.0105, 110, 11);
    C.rodas.forEach((r, i) => { r.rotation.order = 'YXZ'; r.rotation.y = i < 2 ? car.st : 0; if (!(mao && i > 1)) r.rotation.x -= f * dt / .42; }); C.vol.rotation.z = car.st * 3.2; visor.scale.y = Math.max(.02, car.oleo);
    const solta = Math.abs(l) > 1.1 || (mao && Math.abs(f) > 2), sp = Math.hypot(f, l); if (sp > 2.5 && Math.random() < dt * (solta ? 46 : 14) * Math.min(1, sp / 7)) for (const X of [-.75, .75]) levanta(car.x + X * k + 1.3 * s, car.z - X * s + 1.3 * k, vx * .25, vz * .25, solta ? .5 : .26);
    som.motor(seca ? 0 : .2 + Math.max(g, 0) * .35 + Math.abs(f) / 13); som.rola(Math.min(1, sp / 11) * .6 + (solta ? .35 : 0)); return gira;
  }

  // a prancha: comprida feito canoa, bico de acauã, roda de borracha, e um remo pra empurrar o chão --------------------
  const P = new T.Group(), tab = new T.Group(), rodinhas = []; P.add(tab); P.visible = false; cena.add(P);
  { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'); g.drawImage(mundo.tx.madeira.image, 0, 0, 256, 1024); g.globalAlpha = .62; g.fillStyle = '#c98247'; g.fillRect(0, 0, 256, 1024); g.globalAlpha = 1;
    for (const [x, w] of [[14, 44], [198, 44]]) { g.fillStyle = '#a32c17f0'; g.fillRect(x, 0, w, 1024); g.strokeStyle = '#f0dcb0'; g.lineWidth = 7; g.lineJoin = 'miter'; g.beginPath(); for (let i = 0; i <= 32; i++) g.lineTo(x + (i % 2 ? w - 6 : 6), i * 32); g.stroke(); g.fillStyle = '#1b1310'; g.fillRect(x - 5, 0, 5, 1024); g.fillRect(x + w, 0, 5, 1024); }
    g.globalAlpha = .25; for (let i = 0; i < 420; i++) { g.fillStyle = i % 2 ? '#2a160c' : '#ffe9c4'; g.fillRect(Math.random() * 256, Math.random() * 1024, 1 + Math.random() * 2, 8 + Math.random() * 50); } g.globalAlpha = 1;
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: tx, roughness: .55 });
    const b = new T.BoxGeometry(1, .042, 2.3, 8, 1, 40), p = b.attributes.position; const perfil = (z) => { const t = z / 1.15, n = Math.max(0, -t - .42) / .58, r = Math.max(0, t - .62) / .38; return [.215 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), t < 0 ? 2.6 : 5)), .62) + .012, .46 * n * n + .16 * r * r]; };
    for (let i = 0; i < p.count; i++) { const [w, y] = perfil(p.getZ(i)), x = p.getX(i) * 2; p.setX(i, x * w); p.setY(i, p.getY(i) + y + .022 * x * x); } b.computeVertexNormals(); const casco = new T.Mesh(b, m); casco.position.y = .2; casco.castShadow = casco.receiveShadow = true; tab.add(casco);
    const pano = new T.PlaneGeometry(.23, 1.05, 2, 8); pano.rotateX(-Math.PI / 2); { const q = pano.attributes.position; for (let i = 0; i < q.count; i++) { q.setY(i, perfil(q.getZ(i) + .12)[1] + .0245); } } const es = new T.Mesh(pano, mat.trama); es.position.set(0, .2, .12); es.receiveShadow = true; tab.add(es);
    // cabeça de acauã no bico: máscara preta, peito claro
    const cab = new T.Group(); cab.position.set(0, .72, -1.19); cab.rotation.x = .1; cab.scale.setScalar(.92); const por = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; cab.add(o); return o; }, creme = new T.MeshStandardMaterial({ map: mundo.tx.madeira, color: 0xffc98a, roughness: .7 }), preto = new T.MeshStandardMaterial({ color: 0x17110f, roughness: .45 });
    por(new T.SphereGeometry(.085, 20, 14), creme, 0, 0, 0).scale.set(.92, 1, 1.18); const mk = por(new T.SphereGeometry(.088, 20, 8, 0, 6.3, 1.12, .62), preto, 0, 0, 0); mk.scale.set(.93, 1, 1.2); const bi = por(new T.ConeGeometry(.03, .11, 10), preto, 0, -.02, -.125); bi.rotation.x = -Math.PI / 2 - .45; for (const l of [-1, 1]) por(new T.SphereGeometry(.014, 10, 8), mat.ouro, l * .068, .018, -.048); const pes = por(new T.CylinderGeometry(.05, .07, .17, 12), creme, 0, -.12, .035); pes.rotation.x = -.35; { const f = new T.Shape(); f.moveTo(-.07, .05); f.quadraticCurveTo(-.03, .15, .05, .135); f.quadraticCurveTo(.15, .1, .135, -.05); f.lineTo(.085, -.16); f.lineTo(.05, -.1); f.lineTo(.03, .03); f.lineTo(-.07, .05); const g = new T.ExtrudeGeometry(f, { depth: .016, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }); g.translate(0, 0, -.008); g.rotateY(-Math.PI / 2); por(g, new T.MeshStandardMaterial({ color: 0xa32c17, roughness: .6 }), 0, 0, 0); } tab.add(cab);
    for (const Z of [-.52, .62]) { const e = new T.Mesh(new T.CylinderGeometry(.024, .024, .4, 8), mat.madeira); e.rotation.z = Math.PI / 2; e.position.set(0, .1, Z); tab.add(e); const cal = new T.Mesh(new T.BoxGeometry(.12, .1, .14), mat.madeira); cal.position.set(0, .15, Z); tab.add(cal); for (const l of [-1, 1]) { const r = new T.Group(); r.position.set(l * .21, .1, Z); const pn = new T.Mesh(new T.CylinderGeometry(.1, .1, .065, 20), mat.borracha), cb = new T.Mesh(new T.CylinderGeometry(.05, .05, .072, 14), mat.ouro); pn.rotation.z = cb.rotation.z = Math.PI / 2; pn.castShadow = true; for (let i = 0; i < 4; i++) { const a = new T.Mesh(new T.BoxGeometry(.075, .02, .02), mat.madeira); a.position.set(0, Math.cos(i * 1.57) * .072, Math.sin(i * 1.57) * .072); r.add(a); } r.add(pn, cb); tab.add(r); rodinhas.push(r); } } }
  // remo e mão esquerda
  const F = new T.Group(), remo = new T.Group(); cena.add(F); F.visible = false; F.add(remo); { const v = new T.Mesh(new T.CylinderGeometry(.015, .02, 1.95, 9), mats.pau || mat.madeira); v.position.y = -.58; v.castShadow = true; const b = new T.Mesh(new T.SphereGeometry(.046, 14, 10), mat.borracha); b.position.y = -1.55; b.scale.y = 1.35; b.castShadow = true; remo.add(v, b); for (let i = 0; i < 12; i++) { const a = new T.Mesh(new T.TorusGeometry(.0175, .0055, 6, 16), mats.corda); a.rotation.x = Math.PI / 2; a.position.y = .1 - i * .0105 - (i > 5 ? .1 : 0); remo.add(a); } const m = fazMao(mats, 2.1); m.scale.x = -1; remo.add(m); }
  const pr = { x: 0, z: 0, ry: 0, v: 0, inc: 0, fase: 1, forte: 1, toque: -9, seguidas: 0, pit: 0, mao: V(-.4, 1.35, -.7), ponta: V(-.6, .4, -1.2), tremor: 0, embalo: 0, baixo: 0, janela: false, ladeira: 0, cedo: false };
  function subir(x, z, ry, v) { Object.assign(pr, { x, z, ry, v, inc: 0, fase: 1, seguidas: 0, embalo: 0, baixo: 0, janela: false }); P.visible = F.visible = true; }
  const descer = () => { P.visible = F.visible = false; som.rola(0); };
  const A = V(), B = V(), CIMA = V(0, 1, 0);
  // devolve quanto girou, e a batida se for forte o bastante pra derrubar
  function remar(dt, t, g, c, noAr) {
    const R = RODA.prancha, terra = naTerra(pr.x, pr.z), i0 = pr.inc; let queda = 0; pr.inc = indo(pr.inc, c, (noAr ? 2 : 8) * dt);
    const s = Math.sin(pr.ry), k = Math.cos(pr.ry), ld = (altura(pr.x - s * .7, pr.z - k * .7) - altura(pr.x + s * .7, pr.z + k * .7)) / 1.4;
    const topo = R.ponta + R.embalo * pr.embalo; pr.ladeira = ld; pr.embalo = lim(pr.embalo - (terra ? .03 : .3) * dt, 0, 1); // o embalo sobe com remada no ritmo, curva e pouso limpo, e some devagar
    if (!noAr) {
      pr.v += (-9.8 * ld * (ld < 0 ? 1 + .4 * pr.baixo : 1) - R.atrito * (pr.v > 0 ? 1 : 0) - R.vento * (1 - .45 * pr.baixo) * pr.v * pr.v - (terra ? 0 : .9 + pr.v * .7)) * dt;
      if (terra && pr.v > 1.6 && pr.v < topo) { pr.v += Math.abs(pr.inc - i0) * .34; pr.embalo = Math.min(1, pr.embalo + Math.abs(pr.inc - i0) * .035); } // jogar o corpo de um lado pro outro dá embalo
      if (g > .2 && pr.fase >= 1 && pr.baixo < .4) { const certo = t - pr.toque < .36 && pr.v > 1 && !pr.cedo; pr.cedo = false; pr.forte = certo ? R.bonus : 1; pr.seguidas = certo ? pr.seguidas + 1 : 0; if (certo) pr.embalo = Math.min(1, pr.embalo + .2); pr.toque = -9; pr.fase = 0; som.remada(certo); }
      if (g < -.2) { pr.v = Math.max(0, pr.v - 5.5 * dt); if (pr.v > .8 && Math.random() < dt * 30) levanta(pr.x - .5 * k + .5 * s, pr.z + .5 * s + .5 * k, 0, 0, .35); }
    }
    if (pr.fase < .2 && pr.forte === 1 && t - pr.toque < .16 && pr.v > 1 && !pr.cedo) { pr.forte = R.bonus; pr.seguidas++; pr.toque = -9; pr.embalo = Math.min(1, pr.embalo + .2); som.remada(true); } // um tiquinho atrasado também vale
    if (pr.fase < 1) { const f0 = pr.fase; pr.fase = Math.min(1, pr.fase + dt / R.ritmo); const q = Math.max(0, Math.min(.42, pr.fase) - Math.min(.42, f0)) / .42; if (!noAr) pr.v += q * R.remada * pr.forte * Math.max(0, 1 - pr.v / topo) * (terra ? 1 : .7); }
    pr.janela = g > .2 && !noAr && pr.v > 1 && pr.fase > 1 - .3 / R.ritmo && pr.fase < 1;
    if (pr.v < 0) pr.v = 0;
    const w = pr.inc * (pr.v < .5 ? .9 : R.curva / (1 + pr.v * .17)) * (noAr ? .5 : 1), gira = w * dt; pr.ry += gira; pr.x -= Math.sin(pr.ry) * pr.v * dt; pr.z -= Math.cos(pr.ry) * pr.v * dt;
    const bate = (x, z, r) => { const dx = pr.x - x, dz = pr.z - z, d = Math.hypot(dx, dz) || .01; if (d >= r) return; const nx = dx / d, nz = dz / d, vn = -(-Math.sin(pr.ry) * nx - Math.cos(pr.ry) * nz) * pr.v; pr.x = x + nx * r; pr.z = z + nz * r; if (vn > .5) { if (vn > R.queda) queda = vn; else if (vn > 1.5) som.pancada(vn * .6); if (vn > 1.5) pr.embalo = 0; pr.v *= Math.max(.1, 1 - vn / (pr.v + .01)); } };
    for (const o of mundo.solidos) if (o[2] && !(noAr && o[2] < .4)) bate(o[0], o[1], o[2] + .34); for (const o of mundo.casas) bate(o.x, o.z, 7.3);
    pr.x = lim(pr.x, curva(pr.z) - 48, curva(pr.z) + 48); pr.z = lim(pr.z, -160, 32);
    pr.pit = indo(pr.pit, Math.atan(ld), 12 * dt); pr.tremor = noAr ? 0 : (terra ? .004 : .02) * Math.min(1, pr.v / 5) * RUG(pr.x * 2, pr.z * 2); som.rola(noAr ? 0 : Math.min(1, pr.v / 9) * (terra ? .55 : .9));
    rodinhas.forEach((r) => r.rotation.x -= pr.v * dt / .1); return [gira, queda];
  }
  // caiu reto e com altura: ganha embalo; caiu torto: só perde um pouco de velocidade
  function pousou(ar) { if (ar < .5) return 0; if (Math.abs(pr.inc) > .5) { pr.v *= .85; return -1; } pr.embalo = Math.min(1, pr.embalo + .22); pr.v += (pr.ladeira < -.02 ? 1.3 : .6) * Math.max(0, 1 - pr.v / (RODA.prancha.ponta + RODA.prancha.embalo)); return 1; }
  function mostrarPrancha(dt, y, alto) {
    P.position.set(pr.x, y + alto + pr.tremor, pr.z); P.rotation.order = 'YXZ'; P.rotation.set(pr.pit + (alto > 0 ? .12 : 0), pr.ry, 0); tab.rotation.z = pr.inc * .17; F.position.set(pr.x, y + alto * .8, pr.z); F.rotation.y = pr.ry;
    const f = pr.fase; if (f < .42) { const u = f / .42, e = u * u * (3 - 2 * u); A.set(-.40, 1.40 - .16 * e, -.78 + .42 * e); B.set(-.64, .02, -.80 + 1.7 * e); } else if (f < 1) { const u = (f - .42) / .58, e = u * u * (3 - 2 * u); A.set(-.40, 1.24 + .16 * e + .05 * Math.sin(e * 3.14), -.36 - .42 * e); B.set(-.70, .02 + .55 * Math.sin(e * 3.14), .90 - 1.7 * e); } else { A.set(-.39, 1.33, -.74); B.set(-.52, .42, -1.55); }
    const q = f < 1 ? 26 : 7; pr.mao.lerp(A, Math.min(1, q * dt)); pr.ponta.lerp(B, Math.min(1, q * dt)); remo.position.copy(pr.mao); remo.quaternion.setFromUnitVectors(CIMA, A.subVectors(pr.mao, pr.ponta).normalize());
  }
  // noite em que nada roda: carrinho sem óleo no lugar dele, prancha em pé, encostada na parede (bico pra cima)
  function parados(x, y, z, ry) { Object.assign(car, casa); pousar(true); guardar(false); car.oleo = 0; visor.scale.y = .02; nuvem.visible = F.visible = false; P.visible = true; P.position.set(x, y + 1.17, z); P.rotation.order = 'YXZ'; P.rotation.set(1.36, ry, 0); }
  return { parados, car, casa, dirigir, pousar, guardar, assentar, pr, subir, descer, remar, pousou, mostrarPrancha, levanta,
    zerar() { Object.assign(car, casa, { vx: 0, vz: 0, v: 0, lado: 0, w: 0, st: 0, oleo: 1, ax: 0 }); C.vol.rotation.z = 0; visor.scale.y = 1; pousar(true); guardar(false); }, parar() { Object.assign(car, { vx: 0, vz: 0, v: 0, w: 0, ax: 0 }); pousar(true); guardar(false); som.motor(0); som.rola(0); } };
}
