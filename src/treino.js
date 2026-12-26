// O treino de dia: o pião do Ferreiro. É nele que a molecada da vila aprende a apagar lampião brincando, antes de ganhar o serviço de apagar os da vila de manhã.
// (ideia da IA, sem o sim do Juan) Um cesto trançado gira em cima de um esteio. Um braço leva um lampião velho; o outro, um saco de areia.
// Bateu no lampião, o pião gira e o saco volta: quem não sai do círculo, leva. É a mesma regra da noite: aviso, marca no chão, sair, bater.
// Os números estão no quadro LUTA.treino, em luta.js.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import * as som from './som.js';
import { dentro } from './marcas.js';
import { fazLampiao, LAMPIAO } from './lampiao.js';
import { MASCARADO, TREINO } from './falas.js';

// o saco de areia (ideia da IA, sem o sim do Juan): algodão cru franzido no nó, a barriga caída pelo peso, um remendo e a barra suja de terra vermelha. Zero é o nó
const lim = (v) => Math.min(1, Math.max(0, v)), passa = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); };
function fazSaco() {
  const L = 256, tela = document.createElement('canvas'); tela.width = tela.height = L; const g = tela.getContext('2d'), im = g.createImageData(L, L), PREGA = 13;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const a = x / L * 6.283, v = y / L, i = (y * L + x) * 4, nuvem = .5 + .25 * Math.sin(a * 2 + v * 7) + .25 * Math.sin(a * 5 - v * 11 + 1.7), franze = 1 - passa(.2, .62, v), urdume = ((x >> 1) + (y >> 1)) % 2 ? 1 : .9;
    const luz = urdume * (.88 + .12 * nuvem) * (1 - franze * .34 * (.5 - .5 * Math.cos(a * PREGA))), terra = lim(passa(.6, 1, v + nuvem * .16) * .8), pega = x > 52 && x < 104 && y > 128 && y < 186, base = pega ? [168, 104, 58] : [212, 190, 146];
    [128, 62, 40].forEach((t, n) => { im.data[i + n] = (base[n] * (1 - terra) + t * terra) * luz; }); im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); g.strokeStyle = '#4a3420'; g.lineWidth = 2; g.beginPath(); // os pontos do remendo e a costura de lado
  for (let q = 54; q < 104; q += 8) for (const y of [129, 185]) { g.moveTo(q, y - 4); g.lineTo(q + 3, y + 4); } for (let q = 130; q < 186; q += 8) for (const x of [53, 103]) { g.moveTo(x - 4, q); g.lineTo(x + 4, q + 3); } for (let y = 62; y < 250; y += 9) { g.moveTo(196, y); g.lineTo(203, y + 4); } g.stroke();
  const mapa = new T.CanvasTexture(tela); mapa.colorSpace = T.SRGBColorSpace; mapa.wrapS = T.RepeatWrapping; mapa.anisotropy = 4;
  const perfil = [[.1, .105], [.082, .07], [.052, .03], [.034, 0], [.056, -.03], [.092, -.075], [.128, -.14], [.156, -.22], [.17, -.31], [.166, -.39], [.14, -.45], [.09, -.485], [0, -.495]].map(([r, y]) => new T.Vector2(r, y)), geo = new T.LatheGeometry(perfil, 52), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), franze = y > 0 ? .2 + y * 1.6 : .22 * (1 - passa(.02, .24, -y)), k = 1 + franze * Math.cos(a * PREGA) + .035 * Math.sin(a * 3 + y * 14) + .02 * Math.sin(a * 2 - y * 22); p.setXYZ(i, x * k, y - (y < -.3 ? .012 * Math.sin(a * 2 + 1) : 0), z * k); uv.setY(i, 1 - lim((.105 - y) / .6)); }
  geo.computeVertexNormals(); { const n = geo.attributes.normal, por = perfil.length, fim = 52 * por; for (let i = 0; i < por; i++) { const v = new T.Vector3().fromBufferAttribute(n, i).add(new T.Vector3().fromBufferAttribute(n, fim + i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); n.setXYZ(fim + i, v.x, v.y, v.z); } } // sem risco na emenda
  return new T.Mesh(geo, new T.MeshStandardMaterial({ map: mapa, roughness: 1, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: .12 }));
}

export function criarTreino(c) {
  const { cena, mundo, tx, j, P, luta, impacto, dica, lembrar, av, dist, onde } = c, B = luta.B.treino, L = luta.L, mix = T.MathUtils.lerp;
  const o = new T.Group(), gira = new T.Group(), saco = new T.Group(); o.position.set(onde.x, altura(onde.x, onde.z), onde.z); cena.add(o); o.add(gira);
  const som_ = (m) => { m.castShadow = true; return m; };
  // o esteio fincado, com pedra no pé e um anel de cerâmica onde o cesto roda
  { const pe = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = new T.DodecahedronGeometry(.16 + (i % 2) * .05); p.scale(1, .6, 1); p.rotateY(i * 1.3); p.translate(Math.cos(a) * .24, .07, Math.sin(a) * .24); pe.push(p); }
    o.add(som_(new T.Mesh(T.mergeGeometries(pe), mundo.mat.pedra)), som_(new T.Mesh(new T.CylinderGeometry(.06, .085, 1.5, 8).translate(0, .75, 0), mundo.mat.madeira)), new T.Mesh(new T.TorusGeometry(.1, .035, 6, 14).rotateX(Math.PI / 2).translate(0, .88, 0), mundo.mat.cer)); }
  // o cesto: trançado fechado em cima, aberto embaixo, com a vara atravessada
  const cobre = new T.MeshStandardMaterial({ color: 0xc87a44, metalness: .8, roughness: .38, emissive: 0x3a1c0a, emissiveIntensity: .7 }), fio = new T.MeshStandardMaterial({ map: tx.corda, color: 0xd8c09a, roughness: 1, emissive: 0x2a1e10 });
  { const perfil = [[.19, .92], [.26, 1.0], [.31, 1.25], [.29, 1.5], [.2, 1.68], [.07, 1.76], [0, 1.77]].map(([r, y]) => new T.Vector2(r, y)), tr = mundo.mat.trama.clone(); tr.side = T.DoubleSide;
    gira.add(som_(new T.Mesh(new T.LatheGeometry(perfil, 16), tr)), som_(new T.Mesh(new T.CylinderGeometry(.026, .032, 2.2, 7).rotateZ(Math.PI / 2).translate(0, 1.42, 0), mundo.mat.madeira)),
      new T.Mesh(T.mergeGeometries([new T.TorusGeometry(.3, .014, 5, 20).rotateX(Math.PI / 2).translate(0, 1.3, 0), new T.TorusGeometry(.2, .012, 5, 16).rotateX(Math.PI / 2).translate(0, .93, 0), new T.SphereGeometry(.05, 8, 6).translate(0, 1.79, 0)]), cobre)); }
  // o lampião velho, pendurado num braço
  const lamp = fazLampiao(), vidro = lamp.vidro; lamp.position.set(1.05, 1.42, 0); lamp.scale.setScalar(1.05); gira.add(lamp);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffc873, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .7 })); halo.position.y = -LAMPIAO.luz; halo.scale.setScalar(.9); lamp.add(halo);
  // o saco de areia no outro braço: algodão cru amarrado, que abre pra fora quando o pião gira
  saco.position.set(-1.05, 1.42, 0); gira.add(saco);
  const pano = som_(fazSaco()); pano.position.y = -.35; saco.add(pano, new T.Mesh(T.mergeGeometries([new T.CylinderGeometry(.011, .011, .33, 6).translate(0, -.165, 0), ...[-.337, -.35, -.363].map((y, i) => new T.TorusGeometry(.038, .0095, 6, 16).rotateX(Math.PI / 2 + (i - 1) * .16).translate(0, y, 0)), ...[-.02, 0, .02].map((x) => new T.TorusGeometry(.036, .0095, 6, 14).rotateY(Math.PI / 2).translate(x, 0, 0))]), fio));
  mundo.solidos.push([onde.x, onde.z, .42]);

  const K = { o, tipo: { raio: .5, nome: 'Pião' }, tam: 1, apagado: true, est: 'posto', chama: B.chama, t: 0, w: 0, sus: 0, marca: null, pisca: 0 };
  // três etapas, uma coisa por vez: acertar, sair da marca, golpe forte. O canto da tela diz em qual você tá, e o Ferreiro fala na virada de cada uma
  const ordem = () => av(['piao', K.saiu ? 'piaoPassou' : 'piaoGira', 'piaoForte'][K.etapa - 1]);
  const solta = () => { if (K.marca) { K.marca.soltar(); K.marca = null; } };
  function acabar(apagou) { solta(); K.apagado = true; K.est = 'posto'; j.treino = 2; L.vida = luta.B.vida; L.folego = luta.B.folego; if (apagou) som.apagou(); c.fim(apagou); }
  function vira(n) { K.etapa = n; K.est = 'parado'; K.t = K.quieto = 0; K.saiu = 0; K.pediu = n === 3 ? 1 : 0; K.pisca = 1.6; solta(); som.pegar(); K.chama = B.chama * (4 - n) / 3; K.fala = B.fala; c.diz(TREINO.vira[n - 2], B.fala); }
  K.levar = (dano, volta, forte) => {
    if (K.apagado || j.treino !== 1) return 'nada'; K.pisca = 1; K.w += forte ? 7 : 3.2; K.quieto = 0;
    if (K.etapa === 1) { if (++K.certos >= B.golpes) vira(2); return 'acertou'; }
    if (K.etapa === 2) { if (K.saiu) vira(3); return 'acertou'; } // só vale depois de sair da marca: primeiro ele, depois você
    if (!forte && ++K.teima < B.teima) return 'acertou'; acabar(true); return 'apagou'; // quem teima no golpe comum apaga do mesmo jeito, só demora
  };
  luta.alvos.push(K);

  function comecar() { j.treino = 1; Object.assign(K, { apagado: false, est: 'parado', chama: B.chama, t: 0, w: 0, tT: 0, viu: 0, quieto: 0, pediu: 0, teima: 0, etapa: 1, certos: 0, saiu: 0, fala: 0 }); vidro.material.color.set(0xfff1c4); L.vida = luta.B.vida; L.folego = luta.B.folego; dica(ordem()); }
  // o que o canto da tela diz
  const rumo = () => ['treino' + K.etapa, K.etapa === 1 ? `${K.certos} de ${B.golpes}` : undefined];
  function zera() { solta(); j.treino = 0; Object.assign(K, { apagado: true, est: 'posto', chama: B.chama, w: 0, pisca: 0 }); gira.rotation.y = 0; vidro.material.color.set(0xfff1c4); }
  function passo(dt) {
    const aceso = j.treino < 2 && !['manha', 'fim'].includes(j.fase), vivo = j.treino === 1; K.pisca = Math.max(0, K.pisca - dt * 5);
    vidro.material.color.set(aceso ? 0xfff1c4 : 0x3a2a1c).lerp(new T.Color(0xffffff), Math.min(1, K.pisca)); halo.material.opacity = aceso ? (.45 + .1 * Math.sin(j.t * 9)) * (.35 + .65 * Math.max(0, K.chama / B.chama)) + K.pisca * .4 : 0;
    // o giro: no aviso ele pega embalo; depois vai parando, e o lampião volta pro seu lado
    if (K.est === 'aviso') K.w = mix(K.w, 11, Math.min(1, dt * 2.2)); else K.w *= Math.exp(-1.6 * dt);
    gira.rotation.y += K.w * dt; if (Math.abs(K.w) < .8 && vivo) { const al = Math.atan2(-(P.z - o.position.z), P.x - o.position.x) + .5, d = Math.atan2(Math.sin(al - gira.rotation.y), Math.cos(al - gira.rotation.y)); gira.rotation.y += d * Math.min(1, dt * 2.5); }
    saco.rotation.z = mix(saco.rotation.z, -Math.min(1.15, K.w * K.w * .012), Math.min(1, dt * 8));
    lamp.rotation.z = mix(lamp.rotation.z, Math.min(.8, K.w * K.w * .008), Math.min(1, dt * 8)); lamp.acende(aceso); // o lampião também abre pra fora no giro
    if (!vivo) return; K.t += dt; K.tT += dt;
    if (K.fala > 0) { K.t = K.quieto = 0; if ((K.fala -= dt) <= 0) dica(ordem(), 8); } // ele fala primeiro; depois a tela diz a tecla
    if (K.etapa === 2 && !K.saiu && K.est === 'parado' && K.fala <= 0 && K.t > B.respiro) { K.est = 'aviso'; K.t = 0; K.marca = luta.M.marca('circulo', 0xff6a2a); som.aviso(B.preparo, 0); if (!K.viu) { K.viu = 1; impacto.devagar('lentoAviso', B.preparo * .9); } }
    if (!L.feito) K.fez = 0; else if (!K.fez) { K.fez = 1; if (!(L.alvo === K && L.alvoT > 3.8) && K.est !== 'aviso' && K.fala <= 0 && !c.falando()) { K.quieto = 0; dica(av('piaoLonge'), 3); } } // bateu no ar
    if (K.tT > B.desiste && K.est !== 'aviso') return acabar(false);
    if (K.est === 'aviso') { K.marca.por(o.position.x, o.position.z, 0, B.raio, B.raio); K.marca.u.prog.value = Math.min(1, K.t / B.preparo);
      if (K.t >= B.preparo) { som.soltaGolpe('circulo'); const pegou = dentro(K.marca, P.x, P.z), raspou = !pegou && luta.quase(K.marca); solta(); K.est = 'aberto'; K.t = 0; K.saiu = pegou ? 0 : 1;
        if (pegou) { if (luta.ferir(B.dano, K, MASCARADO.piao) === 'acertou') dica(av('piaoPegou'), 5); } else if (!raspou) dica(av('piaoPassou'), 4);
        lembrar('barras', av('barras'), 7, 40); } }
    else if (K.est === 'aberto') { if (K.t > B.aberto) { K.est = 'parado'; K.t = K.quieto = 0; } }
    else if ((K.quieto += dt) > 9 && !c.falando()) { K.quieto = 0; dica(ordem(), 5); }
  }
  return { K, o, comecar, passo, zera, rumo };
}
