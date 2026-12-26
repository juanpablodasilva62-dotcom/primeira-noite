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
  // rosto que mexe: pálpebras por cima de cada olho (pisca) e uma boca escura que abre com a fala. Ficam fora da fusão
  const rosto = (p, cab, [ex, ey, ez, er], mp, [bx, by, bz, bw], aberto = -.95) => {
    p.palp = [-1, 1].map((s) => { const g = grupo(cab, s * ex, ey, ez); me(new T.SphereGeometry(er * 1.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mp, g, 0, 0, 0, [1, 1, .72]); return g; });
    const b = grupo(cab, bx, by, bz), m = me(bola(bw), breu, b, 0, 0, 0, [1.3, .2, .5]); p.pisca = (k) => { for (const g of p.palp) g.rotation.x = aberto + k * (.8 - aberto); }; p.boca = (k) => { m.scale.y = .2 + k * .4; m.position.y = -k * bw * .24; }; p.pisca(0);
  };
  const base = () => { const o = new T.Group(), b = new T.Group(); o.add(b); cena.add(o); return { o, b, cab: null, braco: null, rabo: null }; };
  const fecha = (p, ...gs) => { for (const g of [p.b, ...gs]) junta(g); return p; };
  // corpo de gente em pé: perna, tronco e braços. e = tamanho (.86 dá 1,67 m; é a altura do modelo que entra no lugar)
  const pessoa = (pele, calca, roupa, e) => {
    const p = base(); p.b.scale.setScalar(e);
    for (const s of [-1, 1]) { me(roda([[.01, .86], [.1, .84], [.104, .68], [.08, .47], [.086, .36], [.066, .14], [.07, .07], [.01, .06]]), calca, p.b, s * .12, 0); me(bola(.072), pele, p.b, s * .12, .045, .06, [.82, .58, 1.85]); } // (a ordem destas peças importa: quem veste saia acha o pano do tronco pela posição)
    me(roda([[.02, .74], [.215, .75], [.232, .86], [.2, 1.03], [.228, 1.2], [.252, 1.33], [.2, 1.42], [.09, 1.455], [.02, 1.46]]), roupa, p.b, 0, 0, 0, [1, 1, .72]); me(tubo(.058, .074, .14), pele, p.b, 0, 1.48);
    const braco = (s) => { const g = grupo(p.b, s * .252, 1.345, 0); me(bola(.07), roupa, g, 0, 0, 0, [1, .92, 1]); me(tubo(.064, .053, .32), roupa, g, 0, -.16); me(bola(.053), pele, g, 0, -.32); const c = grupo(g, 0, -.32, 0); me(tubo(.05, .036, .27), pele, c, 0, -.13); me(bola(.05), pele, c, 0, -.3, .005, [.82, 1.2, .58]); me(bola(.02), pele, c, -s * .034, -.275, .022, [1, 1.5, 1]); g.rotation.z = s * .12; c.rotation.x = -.35; junta(c); return [g, c]; };
    [p.braco, p.ante] = braco(1); [p.outro, p.ante2] = braco(-1); p.cab = grupo(p.b, 0, 1.66, 0); return p;
  };

  // Vó Randu: jabuti-piranga, casco escuro com placa amarela, cabeça e patas de vermelho e amarelo, algodão cru e xale remendado
  const vo = (() => {
    const p = base(), casco = mat(0x3a281c, { roughness: .6 }), placa = mat(0xc89238, { roughness: .6 }), couro = mat(0x5a4a34), verm = mat(0xc4442a), ama = mat(0xe0ac3c), algodao = pano(0xe6d8b8), xale = pano(0x9a4a34), rem = pano(0x5d7a6a), b = p.b;
    p.banco = me(new T.LatheGeometry([[0, -.2], [.27, -.2], [.3, -.17], [.28, -.11], [.2, 0], [.27, .12], [.3, .16], [.29, .2], [0, .2]].map(([r, y]) => new T.Vector2(r, y)), 20), pau, p.o, 0, .2); /* banco inteiriço de cintura fina, como os trançados da casa */ p.manta = me(bola(.5), pano(0x4a6a78), p.o, 0, .34, .08, [.9, .98, .72]);
    me(roda([[.02, .36], [.42, .37], [.46, .48], [.36, .78], [.24, 1.0], [.02, 1.04]]), algodao, b, 0, 0, .04, [1, 1, .9]); p.saia = grupo(b, 0, 0, 0); me(roda([[.4, .03], [.38, .22], [.3, .44]]), algodao, p.saia, 0, 0, .22, [.95, 1, .75]);
    me(bola(.5), casco, b, 0, .82, -.16, [1, 1.12, .62]);
    for (const [a, c] of [[0, 0], [0, .85], [0, -.8], [.95, .4], [-.95, .4], [.95, -.4], [-.95, -.4]]) { const x = Math.sin(a) * Math.cos(c), y = Math.sin(c), z = -Math.cos(a) * Math.cos(c), q = me(bola(.1), placa, b, x * .5, .82 + y * .56, -.16 + z * .31, [1, 1, .22]); q.lookAt(x * 3, .82 + y * 3, -.16 + z * 4); }
    // xale por cima do ombro, com um remendo
    me(roda([[.47, .74], [.43, .9], [.27, 1.08], [.16, 1.12]]), xale, b, 0, 0, .04, [1, 1, .92]); me(new T.BoxGeometry(.13, .13, .02), rem, b, .24, .92, .33).rotation.set(-.6, .6, .1);
    // braços de algodão; a pata direita é solta do corpo, porque é ela que costura
    const bico = mat(0x33281c, { roughness: .5 }), iris = mat(0x5a3418, { roughness: .3 }), papo = mat(0x7a6648), dobra = mat(0x4a3c2a);
    const pata = (g, s) => { me(bola(.078), couro, g, 0, 0, 0, [1, .72, 1.12]); me(bola(.03), s > 0 ? verm : ama, g, s * .02, .045, .02, [1, .5, 1]); for (const d of [-1, 0, 1]) me(bola(.022), bico, g, d * .04, -.012, .078, [.8, .6, 1.3]); };
    for (const s of [-1, 1]) { const m = me(tubo(.075, .085, .42), algodao, b, s * .3, .72, .26); m.rotation.set(-1.05, 0, s * .5); }
    pata(b, -1); for (const o of b.children.slice(-5)) o.position.add(new T.Vector3(-.14, .6, .42));
    p.mao = grupo(b, .14, .6, .42); pata(p.mao, 1); p.agulha = grupo(p.mao, .02, .03, .07); me(tubo(.006, .003, .17), cobre, p.agulha, 0, .06, .03).rotation.set(.5, 0, -.5); me(tubo(.003, .003, .3), branco, p.agulha, .05, -.1, .0).rotation.z = .25; p.agulha.visible = false;
    me(bola(.085), mat(0x7a7444), b, -.3, .5, .4, [1, 1.1, .8]);
    // a cabeça: pescoço enrugado, crânio achatado, bico de chifre, olho grande e escuro com pálpebra pesada, queixo que abre
    const cab = p.cab = grupo(b, 0, 1.1, .1); cab.scale.setScalar(1.22);
    me(tubo(.082, .115, .32), couro, cab, 0, .03, .02).rotation.x = .5; for (const [y, z, r] of [[-.02, -.01, .108], [.05, .03, .098]]) me(new T.TorusGeometry(r, .014, 6, 16), dobra, cab, 0, y, z).rotation.x = Math.PI / 2 + .5;
    me(bola(.19), couro, cab, 0, .235, .12, [.96, .8, 1.12]); me(bola(.125), couro, cab, 0, .195, .29, [.8, .7, .9]);
    me(bola(.118), bico, cab, 0, .158, .315, [.8, .26, .84]);   // a borda de cima do bico
    for (const s of [-1, 1]) me(bola(.006), breu, cab, s * .022, .2, .403);   // narina
    for (const [x, y, z, r, m] of [[0, .385, .1, .05, ama], [.085, .368, .05, .038, verm], [-.085, .368, .05, .038, verm], [.17, .25, .07, .04, ama], [-.17, .25, .07, .04, ama], [0, .325, .268, .034, ama], [.06, .345, .215, .026, verm], [-.06, .345, .215, .026, verm]]) me(bola(r), m, cab, x, y, z, [1, .45, 1]);
    for (const s of [-1, 1]) { const o = grupo(cab, s * .112, .262, .262); o.rotation.y = s * .5; me(bola(.06), breu, o, 0, 0, 0, [1, 1, .6]); me(bola(.046), iris, o, 0, 0, .018, [1, 1, .5]); me(bola(.027), breu, o, 0, 0, .032, [1, 1, .5]); me(bola(.011), branco, o, .016, .02, .044); me(bola(.032), dobra, o, 0, -.052, .004, [1.5, .32, .6]); o.updateMatrix(); for (const q of [...o.children]) { q.updateMatrix(); q.applyMatrix4(o.matrix); cab.add(q); } cab.remove(o); }
    p.queixo = grupo(cab, 0, .15, .18); me(bola(.105), papo, p.queixo, 0, -.014, .125, [.74, .3, .86]); me(bola(.09), papo, p.queixo, 0, -.05, .02, [.9, .5, 1]);
    // as pálpebras ficam fora da fusão, pra piscar
    p.palp = [-1, 1].map((s) => { const o = grupo(cab, s * .112, .262, .262), g = grupo(o, 0, 0, 0); o.rotation.y = s * .5; me(new T.SphereGeometry(.066, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), couro, g, 0, 0, 0, [1.02, 1, .66]); return g; });
    // pisca(k): 0 aberto (pálpebra pesada, de velha), 1 fechado. boca(k): 0 fechada, 1 aberta
    p.pisca = (k) => { for (const g of p.palp) g.rotation.x = -.44 + k * 1.2; }; p.boca = (k) => { p.queixo.rotation.x = k * .3; }; p.pisca(0);
    cab.rotation.x = .28; junta(p.mao); junta(p.agulha); junta(p.queixo); for (const g of p.palp) junta(g); junta(b); junta(cab); return p;
  })();

  // Ferreiro: gente, avental de couro e martelo
  const ferreiro = (() => {
    const pele = mat(0x7c4a2c), cabelo = mat(0x1d1512), p = pessoa(pele, pano(0x4a4438), pano(0xb08a5c), .86), couro = mat(0x7a4a2c, { side: T.DoubleSide, roughness: .75 }), cab = p.cab;
    // avental de couro que abraça o corpo (era uma tábua reta), com a tira no pescoço e o cinto
    me(new T.CylinderGeometry(.24, .275, .74, 14, 1, true, -1.05, 2.1), couro, p.b, 0, .93, 0, [1, 1, .8]); me(new T.CylinderGeometry(.2, .245, .2, 14, 1, true, -.7, 1.4), couro, p.b, 0, 1.36, 0, [1, 1, .78]); me(new T.TorusGeometry(.238, .022, 6, 20), mat(0x3a2416), p.b, 0, .97, 0, [1, 1, .78]).rotation.x = Math.PI / 2;
    cab.scale.setScalar(1.2); me(bola(.15), pele, cab, 0, .03, 0, [.9, 1.08, .95]); me(bola(.158), cabelo, cab, 0, .075, -.03, [.96, 1, .98]); me(bola(.032), pele, cab, 0, -.005, .148, [1, 1.25, 1]); for (const s of [-1, 1]) { me(bola(.03), branco, cab, s * .058, .04, .122, [1, .8, .6]); me(bola(.017), breu, cab, s * .056, .04, .136, [1, 1, .6]); me(bola(.006), branco, cab, s * .056 + .006, .047, .146); const q = me(new T.BoxGeometry(.066, .016, .024), cabelo, cab, s * .058, .088, .134); q.rotation.z = -s * .12; me(bola(.034), pele, cab, s * .135, .02, 0, [.5, 1, .8]); } rosto(p, cab, [.058, .04, .122, .03], pele, [0, -.076, .13, .03], -.75); me(new T.TorusGeometry(.142, .014, 6, 22), cobre, cab, 0, .1, 0).rotation.x = Math.PI / 2;
    const m = grupo(p.ante, 0, -.3, 0); me(tubo(.016, .018, .34), pau, m, 0, 0, .1).rotation.x = Math.PI / 2; me(new T.BoxGeometry(.075, .15, .075), breu, m, 0, 0, .27); junta(m); return fecha(p, cab);
  })();

  // Acauã: homem-pássaro, peito claro, máscara preta nos olhos, asa de manto
  const acaua = (() => {
    const p = base(), creme = mat(0xf0d8a8), asa = pano(0xa8683a), ama = mat(0xd9a030), b = p.b;
    for (const s of [-1, 1]) { me(tubo(.03, .03, .34), ama, b, s * .11, .17, .06); for (const a of [-.4, 0, .4]) me(tubo(.013, .018, .16), ama, b, s * .11 + Math.sin(a) * .07, .02, .06 + Math.cos(a) * .07).rotation.set(Math.PI / 2, 0, -a); }
    me(bola(.27), creme, b, 0, .66, .02, [.9, 1.5, .85]); me(roda([[.34, .3], [.36, .6], [.3, .92], [.16, 1.08]]), asa, b, 0, 0, -.05, [1.02, 1, .85]).geometry = new T.LatheGeometry(V2([[.5, .2], [.46, .6], [.36, .92], [.15, 1.08]]), 18, .6, Math.PI * 2 - 1.2);
    me(new T.BoxGeometry(.2, .55, .03), asa, b, 0, .22, -.36).rotation.x = .5; for (let i = 0; i < 3; i++) me(new T.BoxGeometry(.205, .05, .034), creme, b, 0, .1 + i * .13, -.43 + i * .07).rotation.x = .5;
    b.scale.setScalar(1.2);
    const cab = p.cab = grupo(b, 0, 1.16, .02); me(bola(.185), creme, cab, 0, .06, 0); const f = me(new T.SphereGeometry(.19, 20, 8, 0, 6.3, 1.2, .55), breu, cab, 0, .06, 0); f.scale.set(1.01, 1, 1.02); const bi = me(new T.ConeGeometry(.055, .16, 10), breu, cab, 0, .015, .22); bi.rotation.x = Math.PI / 2 + .5; for (const s of [-1, 1]) { me(bola(.04), ama, cab, s * .085, .08, .16, [1, 1, .6]); me(bola(.02), breu, cab, s * .088, .08, .183); me(bola(.007), branco, cab, s * .088 + .008, .09, .198); } rosto(p, cab, [.085, .08, .16, .04], breu, [0, -.03, .2, .034], -.8); for (const [x, a] of [[0, -.5], [.05, -.65], [-.05, -.65]]) me(new T.ConeGeometry(.035, .17, 6), creme, cab, x, .24, -.09).rotation.x = a;
    return fecha(p, cab);
  })();

  // Menina-quati: focinho comprido, máscara no olho, rabo de anel sempre em pé
  const menina = (() => {
    const pelo = mat(0x7d5c44), claro = mat(0xefe2c4), p = pessoa(pelo, pelo, pano(0xdccfa6), .68), cab = p.cab, esc = mat(0x2a1c16); // pelo castanho-acinzentado e pano cru: laranja lia como raposa
    me(roda([[.33, .5], [.24, .8]]), p.b.children[4].material, p.b, 0, 0, 0, [1, 1, .85]);
    cab.scale.setScalar(1.3); me(bola(.16), pelo, cab, 0, .03, 0, [1, .95, .95]); const fo = me(new T.CylinderGeometry(.03, .084, .31, 12), pelo, cab, 0, -.035, .235); fo.rotation.x = Math.PI / 2 - .16; me(bola(.034), breu, cab, 0, .008, .39, [1, .9, 1]); /* focinho comprido e fino, de ponta arrebitada, com o risco escuro em cima e o branco dos lados */ { const r = me(new T.CylinderGeometry(.012, .022, .2, 8), esc, cab, 0, .03, .26, [1, 1, .35]); r.rotation.x = Math.PI / 2 - .16; for (const s of [-1, 1]) { const b = me(new T.CylinderGeometry(.01, .02, .15, 6), claro, cab, s * .04, -.03, .27, [.45, 1, 1]); b.rotation.x = Math.PI / 2 - .16; } } for (const s of [-1, 1]) { me(bola(.06), esc, cab, s * .072, .045, .108, [1.15, .8, .6]); me(bola(.045), claro, cab, s * .085, -.05, .1, [1, .9, .7]); me(bola(.032), pelo, cab, s * .13, .125, -.03, [1, .85, .5]); me(bola(.019), claro, cab, s * .13, .125, -.012, [1, .85, .5]); me(bola(.022), claro, cab, s * .075, .098, .125, [1.2, .5, .6]); } olhos(cab, .072, .052, .14, .033); rosto(p, cab, [.072, .052, .14, .033], esc, [0, -.085, .2, .03]);
    const rabo = p.rabo = grupo(p.b, 0, .78, -.16); { const N = 13, z = (t) => -.08 - Math.sin(t * 2.2) * .1 + t * t * .16; for (let i = 0; i < N; i++) { const t = i / N, t1 = (i + 1) / N, r = (u) => .058 - u * .026, g = me(new T.CylinderGeometry(r(t1), r(t), .125, 10), i % 2 ? esc : pelo, rabo, 0, (t + t1) / 2 * 1.45, (z(t) + z(t1)) / 2); g.rotation.x = Math.atan2(z(t1) - z(t), 1.45 / N); } me(bola(.033), esc, rabo, 0, 1.46, z(1)); } // rabo de quati: fino, comprido e reto pra cima, de anel escuro (grosso e fofo lia como raposa)
    return fecha(p, cab, rabo);
  })();
  // Oleira: gente, mais velha. Pano de algodão cru enrolado até o pé, faixa tingida de urucum na cintura, colar de conta de barro, cabelo grisalho preso. Alisa um pote com a mão molhada.
  // (ideia da IA, sem o sim do Juan) É ela quem diz a regra do sopro em voz alta: quem faz pote sabe o que é tirar barro e devolver.
  const oleira = (() => {
    const pele = mat(0x8c5a3a), cru = pano(0xdccfa8), urucum = pano(0xb4472c), cabelo = mat(0x9a948a), barro = mat(0xa8603c, { roughness: .7 }), p = pessoa(pele, cru, cru, .78), cab = p.cab;
    me(roda([[.3, .08], [.27, .45], [.235, .78]]), cru, p.b, 0, 0, 0, [1, 1, .85]); me(new T.CylinderGeometry(.238, .245, .12, 18, 1, true), urucum, p.b, 0, .84, 0, [1, 1, .8]); me(new T.TorusGeometry(.105, .016, 6, 18), barro, p.b, 0, 1.43, .02, [1, 1, .9]).rotation.x = 1.25;
    cab.scale.setScalar(1.16); me(bola(.15), pele, cab, 0, .03, 0, [.9, 1.06, .95]); me(bola(.157), cabelo, cab, 0, .07, -.035, [.97, 1, .98]); me(bola(.07), cabelo, cab, 0, .16, -.12); me(bola(.03), pele, cab, 0, -.005, .148, [1, 1.2, 1]);
    for (const s of [-1, 1]) { me(bola(.028), branco, cab, s * .056, .038, .123, [1, .78, .6]); me(bola(.016), breu, cab, s * .054, .038, .136, [1, 1, .6]); me(bola(.006), branco, cab, s * .054 + .006, .045, .146); const q = me(new T.BoxGeometry(.06, .012, .02), cabelo, cab, s * .056, .082, .134); q.rotation.z = s * .1; me(bola(.032), pele, cab, s * .133, .02, 0, [.5, 1, .8]); me(bola(.014), barro, cab, s * .14, -.03, 0); }
    rosto(p, cab, [.056, .038, .123, .028], pele, [0, -.074, .13, .028], -.6);
    // o pote na frente do corpo, entre as duas mãos
    me(roda([[.0, .9], [.07, .9], [.125, .96], [.14, 1.04], [.115, 1.12], [.08, 1.15], [.09, 1.18]]), barro, p.b, 0, -.02, .37);
    for (const [b, a, s] of [[p.braco, p.ante, 1], [p.outro, p.ante2, -1]]) { b.rotation.set(-.42, 0, -s * .1); a.rotation.set(-1.0, 0, -s * .42); }
    return fecha(p, cab);
  })();
  return { vo, ferreiro, acaua, menina, oleira };
}
