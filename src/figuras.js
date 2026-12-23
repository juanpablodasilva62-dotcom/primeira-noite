// Corpo de gente, cabeça de bicho. Só olham. O jogo não explica.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
const mv = (g, x, y, z, rx = 0, rz = 0, s) => { if (s) g.scale(...s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; };
const cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 9), bola = (r) => new T.SphereGeometry(r, 12, 9), cone = (r, h) => new T.ConeGeometry(r, h, 7);
const corpo = () => mergeGeometries([
  mv(cap(.085, .72), -.11, .46, 0), mv(cap(.085, .72), .11, .46, 0), mv(cap(.17, .42), 0, 1.16, 0, 0, 0, [1, 1, .72]), mv(cap(.085, .34), 0, 1.43, 0, 0, Math.PI / 2),
  mv(cap(.055, .62), -.27, 1.06, .01, 0, -.07), mv(cap(.055, .62), .27, 1.06, .01, 0, .07), mv(cap(.065, .12), 0, 1.58, 0), mv(new T.CylinderGeometry(.19, .3, .62, 12), 0, .82, 0, 0, 0, [1, 1, .7])]);
const cab = {
  veado: () => mergeGeometries([mv(bola(.12), 0, .04, 0, 0, 0, [.85, 1, 1]), mv(cap(.062, .17), 0, -.01, .14, Math.PI / 2 + .3), mv(cone(.05, .2), -.17, .12, -.02, 0, 1.1), mv(cone(.05, .2), .17, .12, -.02, 0, -1.1),
    ...[-1, 1].flatMap((s) => [mv(new T.CylinderGeometry(.01, .017, .36, 5), s * .1, .3, -.02, 0, -s * .3), mv(new T.CylinderGeometry(.007, .011, .17, 5), s * .1, .34, .06, .8, -s * .1), mv(new T.CylinderGeometry(.007, .011, .16, 5), s * .2, .46, -.02, 0, -s * .8)])]),
  anta: () => mergeGeometries([mv(bola(.145), 0, .03, 0, 0, 0, [.85, 1, 1.1]), mv(cap(.08, .16), 0, -.03, .16, Math.PI / 2 + .35), mv(cap(.042, .09), 0, -.12, .29, .5), mv(bola(.05), -.12, .16, -.04, 0, 0, [.7, 1.3, .6]), mv(bola(.05), .12, .16, -.04, 0, 0, [.7, 1.3, .6])]),
  onca: () => mergeGeometries([mv(bola(.165), 0, .03, 0, 0, 0, [1, .92, .95]), mv(bola(.085), 0, -.03, .14, 0, 0, [1.1, .8, 1]), mv(bola(.052), -.12, .165, -.01), mv(bola(.052), .12, .165, -.01)]),
  coruja: () => mergeGeometries([mv(bola(.185), 0, .04, 0, 0, 0, [1.08, 1, .85]), mv(cone(.03, .1), 0, .01, .18, 2.3), mv(cone(.045, .17), -.12, .22, 0, 0, .35), mv(cone(.045, .17), .12, .22, 0, 0, -.35)]),
};
export function criarFiguras(cena) {
  const mat = new T.MeshLambertMaterial({ color: 0x1a1412 }), gc = corpo(), tipos = Object.keys(cab), gs = tipos.map((t) => cab[t]()), vivas = [];
  let n = 0;
  return {
    vivas,
    criar(x, y, z, olharX, olharZ, extra = {}) {
      const g = new T.Group(), b = new T.Mesh(gc, mat), c = new T.Mesh(gs[n % gs.length], mat); c.position.y = 1.72; b.castShadow = c.castShadow = true; g.add(b, c);
      const e = 1 + ((n * 7) % 5) * .035; g.scale.setScalar(e); g.position.set(x, y - .04, z); g.rotation.y = Math.atan2(olharX - x, olharZ - z); cena.add(g);
      const f = { g, c, visto: 0, contada: false, fora: 0, sai: 0, ...extra }; vivas.push(f); n++; return f;
    },
    tirar(f) { cena.remove(f.g); const i = vivas.indexOf(f); if (i >= 0) vivas.splice(i, 1); },
    limpar() { for (const f of [...vivas]) this.tirar(f); }, zerar() { this.limpar(); n = 0; },
  };
}
