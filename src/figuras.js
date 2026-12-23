// Corpo de gente, cabeça de bicho. Só olham. O jogo não explica.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
const mv = (g, x, y, z, rx = 0, rz = 0, s) => { if (s) g.scale(...s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; };
const cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 9), bola = (r) => new T.SphereGeometry(r, 12, 9), cone = (r, h) => new T.ConeGeometry(r, h, 7);
const corpo = () => mergeGeometries([
  mv(cap(.085, .72), -.11, .46, 0), mv(cap(.085, .72), .11, .46, 0), mv(cap(.17, .42), 0, 1.16, 0, 0, 0, [1, 1, .72]), mv(cap(.085, .34), 0, 1.43, 0, 0, Math.PI / 2),
  mv(cap(.055, .62), -.27, 1.06, .01, 0, -.07), mv(cap(.055, .62), .27, 1.06, .01, 0, .07), mv(cap(.065, .12), 0, 1.58, 0), mv(new T.CylinderGeometry(.19, .3, .62, 12), 0, .82, 0, 0, 0, [1, 1, .7])]);
const cab = {
  // galhada larga e orelha caída pro lado: de longe é um garfo
  veado: () => mergeGeometries([mv(bola(.115), 0, .04, 0, 0, 0, [.8, 1.05, 1]), mv(cap(.058, .2), 0, -.02, .15, Math.PI / 2 + .3), mv(cone(.055, .27), -.2, .1, -.02, 0, 1.25), mv(cone(.055, .27), .2, .1, -.02, 0, -1.25)]),
  anta: () => mergeGeometries([mv(bola(.145), 0, .03, 0, 0, 0, [.85, 1, 1.1]), mv(cap(.08, .16), 0, -.03, .16, Math.PI / 2 + .35), mv(cap(.042, .09), 0, -.12, .29, .5), mv(bola(.05), -.12, .16, -.04, 0, 0, [.7, 1.3, .6]), mv(bola(.05), .12, .16, -.04, 0, 0, [.7, 1.3, .6])]),
  onca: () => mergeGeometries([mv(bola(.165), 0, .03, 0, 0, 0, [1, .92, .95]), mv(bola(.085), 0, -.03, .14, 0, 0, [1.1, .8, 1]), mv(bola(.052), -.12, .165, -.01), mv(bola(.052), .12, .165, -.01)]),
// cabeça larga, sem pescoço, e o disco claro da cara: de longe é uma bola
  coruja: () => mergeGeometries([mv(bola(.25), 0, .06, -.02, 0, 0, [1.12, .95, .8]), mv(bola(.17), 0, -.14, -.01, 0, 0, [1.35, .7, .9]), mv(cone(.05, .14), -.17, .27, 0, 0, .5), mv(cone(.05, .14), .17, .27, 0, 0, -.5)]),
};
const galhada = () => mergeGeometries([...[-1, 1].flatMap((s) => [mv(new T.CylinderGeometry(.015, .024, .34, 6), s * .13, .27, -.02, 0, -s * .55), mv(new T.CylinderGeometry(.011, .016, .36, 6), s * .235, .56, -.02, 0, -s * .1), mv(new T.CylinderGeometry(.009, .013, .25, 6), s * .32, .5, -.02, 0, -s * .95), mv(new T.CylinderGeometry(.009, .013, .22, 6), s * .15, .5, .02, 0, s * .35), mv(new T.CylinderGeometry(.008, .012, .17, 6), s * .16, .3, .07, .9, -s * .1)])]);
export function criarFiguras(cena) {
  const mat = new T.MeshLambertMaterial({ color: 0x0b0908 }), gc = corpo(), gs = {}, vivas = [], osso = new T.MeshLambertMaterial({ color: 0xb8a078, emissive: 0x1c160c }); let gg, gf;
  // fita no braço: a mesma cor da fita na frente de uma casa da aldeia. É assim que dá pra saber quem é
  const mFita = new T.MeshLambertMaterial({ color: 0xc4281c, emissive: 0x7a180d, side: T.DoubleSide }), fita = () => mergeGeometries([mv(new T.CylinderGeometry(.072, .072, .1, 10, 1, true), .262, 1.2, .01), mv(new T.PlaneGeometry(.075, .42), .345, .98, .03, 0, .14), mv(new T.PlaneGeometry(.06, .32), .335, 1.03, -.035, 0, -.1)]);
  // o que aparece de noite. Onça e anta esperam: primeiro testar estas duas
  const NOITE = ['veado', 'coruja']; let ultimos = []; const sorteia = () => { let t = NOITE[Math.floor(Math.random() * NOITE.length)]; if (ultimos.length > 1 && ultimos.every((u) => u === t)) t = NOITE.find((u) => u !== t); ultimos = [...ultimos, t].slice(-2); return t; };
  const disco = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (const x of [40, 88]) { const r = g.createRadialGradient(x, 58, 4, x, 58, 42); r.addColorStop(0, '#6d5a40'); r.addColorStop(.35, '#b7a077'); r.addColorStop(1, '#86704c'); g.fillStyle = r; g.beginPath(); g.ellipse(x, 62, 34, 46, 0, 0, 7); g.fill(); g.fillStyle = '#0d0a08'; g.beginPath(); g.arc(x, 58, 15, 0, 7); g.fill(); } g.fillStyle = '#15100c'; g.beginPath(); g.moveTo(54, 62); g.lineTo(74, 62); g.lineTo(64, 90); g.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({ map: t, color: 0x9a9a9a, emissive: 0x30291c, emissiveMap: t, transparent: true, alphaTest: .5 }); })(), discoG = new T.SphereGeometry(.262, 18, 12, Math.PI / 2 - .85, 1.7, Math.PI / 2 - .72, 1.44);

  let n = 0;
  return {
    vivas,
    criar(x, y, z, olharX, olharZ, extra = {}) {
      const g = new T.Group(), b = new T.Mesh(gc, mat), tipo = extra.tipo || sorteia(), c = new T.Mesh(gs[tipo] ||= cab[tipo](), mat); if (tipo === 'veado') { const d = new T.Mesh(gg ||= galhada(), osso); d.castShadow = true; c.add(d); } if (tipo === 'coruja') { const d = new T.Mesh(discoG, disco); d.scale.set(1.12, .95, .8); d.position.set(0, .06, -.012); c.add(d); } c.position.y = 1.72; b.castShadow = c.castShadow = true; g.add(b, c); if (extra.fita) g.add(new T.Mesh(gf ||= fita(), mFita));
      const e = 1 + ((n * 7) % 5) * .035; g.scale.setScalar(e); g.position.set(x, y - .04, z); g.rotation.y = Math.atan2(olharX - x, olharZ - z); cena.add(g);
      const f = { g, c, tipo, encara: 0, erro: 0, errou: false, visto: 0, contada: false, fora: 0, sai: 0, ...extra }; vivas.push(f); n++; return f;
    },
    tirar(f) { cena.remove(f.g); const i = vivas.indexOf(f); if (i >= 0) vivas.splice(i, 1); },
    limpar() { for (const f of [...vivas]) this.tirar(f); }, zerar() { this.limpar(); n = 0; },
  };
}
