// O que a mão direita segura na volta. (o Juan) "A ferramenta fora da mão dele": a rodinha trocava de ferramenta e a mão continuava só com a folha.
// Agora a mica, o pinhão e a moringa aparecem na mão. A folha não some: o talo dela vai pra debaixo da corda do pulso enquanto a mão tá ocupada (ideia da IA, sem o sim do Juan).
import * as T from '../lib/three.js';
export const NAMAO = {
  troca: 7,                                                           // a pressa da troca: a mão desce, volta com a outra coisa
  emPe: .1,                                                           // de tela em pé, quanto a mão vem pro meio, senão ela fica fora do quadro (m)
  desce: .2,                                                          // quanto ela desce no meio da troca (m)
  folha: { p: [.055, -.075, .1], r: [.35, -.5, -.75], t: .72 },       // a folha presa no pulso: lugar, giro e tamanho
  mostra: { vai: [-.1, .09, -.12], gira: [-.25, .55, 0], dura: .5 },  // a mica na hora do clarão: estica o braço e vira a chapa de frente
  atira: { vai: [-.06, .16, -.22], gira: [-.7, 0, 0], dura: .4 },     // o pinhão saindo da mão
  bebe: { vai: [-.25, .2, .1], gira: [.95, -.1, .5] },                // a moringa vindo na boca
};
const mix = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.min(b, Math.max(a, v)), suave = (u) => u * u * (3 - 2 * u);
export function criarNaMao({ mao, mats, tx, cer }) {
  const N = NAMAO, folha = mao.lamina, p0 = folha.position.clone(), r0 = folha.rotation.clone(), t0 = folha.scale.x, sem = (m) => { m.fog = false; return m; }, g = {};
  const novo = (n) => { const q = g[n] = new T.Group(); q.visible = false; mao.add(q); return q; };
  // a mica: folhas finas de pedra, uma por cima da outra, com o pé enrolado em corda pra não cortar a mão
  { const q = novo('mica'), f = [[-.028, .03], [-.06, .075], [-.066, .14], [-.038, .195], [.012, .215], [.054, .18], [.068, .11], [.05, .055], [.026, .03]];
    for (let i = 0; i < 4; i++) { const s = new T.Shape(); f.forEach(([x, y], n) => { const k = 1 - i * .07 + .05 * Math.sin(n * 2.7 + i * 1.9), a = [x * k + i * .003, .03 + (y - .03) * k]; n ? s.lineTo(...a) : s.moveTo(...a); }); const geo = new T.ShapeGeometry(s), uv = geo.attributes.uv; for (let n = 0; n < uv.count; n++) uv.setXY(n, uv.getX(n) * 5 + .5, uv.getY(n) * 4);
      const m = new T.Mesh(geo, sem(new T.MeshStandardMaterial({ map: tx.mica, color: [0xf3f0e2, 0xe9d9b4, 0xf4ead0, 0xffffff][i], transparent: true, opacity: .4, roughness: .16, metalness: .35, side: T.DoubleSide, depthWrite: false, emissive: 0xffc98a, emissiveMap: tx.mica, emissiveIntensity: .16 }))); m.position.z = i * .0028; m.rotation.z = (i - 1.5) * .035; m.renderOrder = 2 + i; q.add(m); { const pts = s.getPoints(), b = new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), sem(new T.LineBasicMaterial({ color: 0xfff2cf, transparent: true, opacity: .55 }))); b.renderOrder = 7; m.add(b); } /* a beirada pega a luz, como vidro */ (q.folhas ||= []).push(m.material); }
    q.add(new T.Mesh(new T.CylinderGeometry(.011, .013, .13, 10).translate(0, -.025, .004), mats.pau)); for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.TorusGeometry(.0145, .004, 6, 16).rotateX(Math.PI / 2 + .12), mats.corda); c.position.set(0, .03 + i * .0072, .004); q.add(c); } }
  // o pinhão: um punhado saindo da mão fechada. Cada um que você joga some do punhado
  { const q = novo('pinhao'), geo = new T.LatheGeometry([[0, 0], [.005, .002], [.0105, .014], [.0125, .028], [.0115, .042], [.0075, .054], [.003, .06], [0, .062]].map(([x, y]) => new T.Vector2(x, y)), 12), pos = geo.attributes.position, cor = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const u = pos.getY(i) / .062, a = new T.Color(0xc9803e).lerp(new T.Color(0x5a2410), lim(u * 1.5, 0, 1)); if (u > .93) a.set(0xd9b27a); a.toArray(cor, i * 3); } geo.setAttribute('color', new T.BufferAttribute(cor, 3)); const m = sem(new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, emissive: 0x3a1608, emissiveIntensity: .35 }));
    q.graos = [[0, .018, 0, .1, .1], [-.019, .012, .006, .15, .5], [.018, .01, .008, .2, -.45], [.002, .008, .022, .6, 0], [-.012, .006, -.018, -.4, .3], [.014, .004, -.016, -.4, -.35]].map(([x, y, z, rx, rz]) => { const s = new T.Mesh(geo, m); s.position.set(x, y - .024, z); s.rotation.set(rx, 0, rz); s.scale.setScalar(1.25); q.add(s); return s; }); }
  // a moringa: o mesmo barro do pote do pouso, segura pelo gargalo
  { const q = novo('moringa'), m = sem(Object.assign(cer.clone(), { side: T.DoubleSide, emissive: new T.Color(0xb5562c), emissiveMap: cer.map, emissiveIntensity: .42 })), c = new T.Mesh(new T.LatheGeometry([[0, -.2], [.045, -.197], [.078, -.165], [.086, -.125], [.07, -.085], [.034, -.055], [.021, -.035], [.02, .03], [.03, .055], [.026, .057], [.016, .03]].map(([x, y]) => new T.Vector2(x, y)), 26), m); q.add(c); for (const y of [-.05, -.043]) { const t = new T.Mesh(new T.TorusGeometry(.029, .0045, 6, 20).rotateX(Math.PI / 2), mats.corda); t.position.y = y; q.add(t); } }
  let atual = 'sopro', k = 1, preso = 0, usou = 9, qual = '';
  return {
    g, usa: (n) => { qual = n; usou = 0; },
    // e: { ferramenta, pinhoes, bebe (0 a 1, ou -1) }. Chamada depois que a mão já tá no lugar dela no quadro
    passo(dt, e) {
      const quer = e.bebe >= 0 ? 'moringa' : usou < .4 && qual === 'pinhao' ? 'pinhao' : e.ferramenta === 'pinhao' && !e.pinhoes ? 'sopro' : e.ferramenta;
      if (quer !== atual) { k = Math.max(0, k - dt * N.troca * (e.bebe >= 0 ? 2 : 1)); if (k <= 0) atual = quer; } else k = Math.min(1, k + dt * N.troca);
      usou += dt; preso = mix(preso, atual === 'sopro' ? 0 : 1, 1 - Math.exp(-dt * 16)); for (const n in g) g[n].visible = atual === n;
      const F = N.folha, s = suave(preso); folha.position.set(mix(p0.x, F.p[0], s), mix(p0.y, F.p[1], s), mix(p0.z, F.p[2], s)); folha.rotation.set(mix(r0.x, F.r[0], s), mix(r0.y, F.r[1], s), mix(r0.z, F.r[2], s)); folha.scale.setScalar(t0 * mix(1, F.t, s));
      mao.position.y -= (1 - suave(k)) * N.desce; mao.position.x -= e.emPe ? N.emPe : 0;
      const leva = (A, u) => { mao.position.x += A.vai[0] * u; mao.position.y += A.vai[1] * u; mao.position.z += A.vai[2] * u; mao.rotation.x += A.gira[0] * u; mao.rotation.y = .15 + A.gira[1] * u; mao.rotation.z = -.16 + A.gira[2] * u; };
      mao.rotation.y = .15; mao.rotation.z = -.16;
      if (e.bebe >= 0 && atual === 'moringa') leva(N.bebe, suave(lim(e.bebe / .45, 0, 1)) * (1 - suave(lim((e.bebe - .82) / .18, 0, 1))));
      else if (qual && usou < 1) { const A = qual === 'mica' ? N.mostra : N.atira, u = lim(usou / A.dura, 0, 1); leva(A, Math.sin(Math.sqrt(u) * Math.PI)); }
      if (g.mica.visible) { const c = qual === 'mica' ? Math.exp(-usou * 5) : 0; for (const m of g.mica.folhas) m.emissiveIntensity = .16 + c * 1.6; }
      if (g.pinhao.visible) { const n = e.pinhoes + (qual === 'pinhao' && usou < .12 ? 1 : 0); g.pinhao.graos.forEach((q, i) => { q.visible = i < n; }); }
    },
  };
}
