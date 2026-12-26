// O treino de dia: o pião do Ferreiro. É nele que a molecada da vila aprende a apagar lampião brincando, antes de ganhar o serviço de apagar os da vila de manhã.
// (ideia da IA, sem o sim do Juan) Um cesto trançado gira em cima de um esteio. Um braço leva um lampião velho; o outro, um saco de areia.
// Bateu no lampião, o pião gira e o saco volta: quem não sai do círculo, leva. É a mesma regra da noite: aviso, marca no chão, sair, bater.
// Os números estão no quadro LUTA.treino, em luta.js.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import * as som from './som.js';
import { dentro } from './marcas.js';

export function criarTreino(c) {
  const { cena, mundo, tx, j, P, luta, dica, lembrar, noDedo, dist, onde } = c, B = luta.B.treino, L = luta.L, mix = T.MathUtils.lerp;
  const o = new T.Group(), gira = new T.Group(), saco = new T.Group(); o.position.set(onde.x, altura(onde.x, onde.z), onde.z); cena.add(o); o.add(gira);
  const som_ = (m) => { m.castShadow = true; return m; };
  // o esteio fincado, com pedra no pé e um anel de cerâmica onde o cesto roda
  { const pe = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = new T.DodecahedronGeometry(.16 + (i % 2) * .05); p.scale(1, .6, 1); p.rotateY(i * 1.3); p.translate(Math.cos(a) * .24, .07, Math.sin(a) * .24); pe.push(p); }
    o.add(som_(new T.Mesh(T.mergeGeometries(pe), mundo.mat.pedra)), som_(new T.Mesh(new T.CylinderGeometry(.06, .085, 1.5, 8).translate(0, .75, 0), mundo.mat.madeira)), new T.Mesh(new T.TorusGeometry(.1, .035, 6, 14).rotateX(Math.PI / 2).translate(0, .88, 0), mundo.mat.cer)); }
  // o cesto: trançado fechado em cima, aberto embaixo, com a vara atravessada
  const cobre = new T.MeshStandardMaterial({ color: 0xc87a44, metalness: .8, roughness: .38, emissive: 0x3a1c0a, emissiveIntensity: .7 }), pano = new T.MeshStandardMaterial({ color: 0xe6d6ae, roughness: 1, emissive: 0x3a2c18 }), fio = new T.MeshStandardMaterial({ color: 0x6a5234, roughness: 1 });
  { const perfil = [[.19, .92], [.26, 1.0], [.31, 1.25], [.29, 1.5], [.2, 1.68], [.07, 1.76], [0, 1.77]].map(([r, y]) => new T.Vector2(r, y)), tr = mundo.mat.trama.clone(); tr.side = T.DoubleSide;
    gira.add(som_(new T.Mesh(new T.LatheGeometry(perfil, 16), tr)), som_(new T.Mesh(new T.CylinderGeometry(.026, .032, 2.2, 7).rotateZ(Math.PI / 2).translate(0, 1.42, 0), mundo.mat.madeira)),
      new T.Mesh(T.mergeGeometries([new T.TorusGeometry(.3, .014, 5, 20).rotateX(Math.PI / 2).translate(0, 1.3, 0), new T.TorusGeometry(.2, .012, 5, 16).rotateX(Math.PI / 2).translate(0, .93, 0), new T.SphereGeometry(.05, 8, 6).translate(0, 1.79, 0)]), cobre)); }
  // o lampião velho, pendurado num braço
  const vidro = new T.Mesh(new T.CylinderGeometry(.075, .085, .16, 10).translate(1.05, 1.12, 0), new T.MeshBasicMaterial({ color: 0xfff1c4 }));
  const halo = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffc873, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .7 })); halo.position.set(1.05, 1.12, 0); halo.scale.setScalar(.9);
  gira.add(vidro, halo, som_(new T.Mesh(T.mergeGeometries([new T.ConeGeometry(.11, .09, 10).translate(1.05, 1.25, 0), new T.CylinderGeometry(.095, .095, .03, 10).translate(1.05, 1.03, 0), new T.CylinderGeometry(.006, .006, .14, 4).translate(1.05, 1.35, 0), ...[0, 1, 2, 3].map((n) => new T.CylinderGeometry(.006, .006, .17, 4).translate(1.05 + Math.cos(n * 1.571) * .088, 1.12, Math.sin(n * 1.571) * .088))]), cobre)));
  // o saco de areia no outro braço: algodão cru amarrado, que abre pra fora quando o pião gira
  saco.position.set(-1.05, 1.42, 0); gira.add(saco);
  saco.add(new T.Mesh(new T.CylinderGeometry(.008, .008, .34, 4).translate(0, -.17, 0), fio), som_(new T.Mesh(new T.SphereGeometry(.17, 10, 8).scale(1, 1.35, 1).translate(0, -.56, 0), pano)), new T.Mesh(new T.TorusGeometry(.06, .016, 5, 10).rotateX(Math.PI / 2).translate(0, -.36, 0), fio));
  mundo.solidos.push([onde.x, onde.z, .42]);

  const K = { o, tipo: { raio: .5, nome: 'Pião' }, tam: 1, apagado: true, est: 'posto', chama: B.chama, t: 0, w: 0, sus: 0, marca: null, pisca: 0 };
  const CAUSA = ['O saco de areia te pegou.', 'A marca no chão avisa: quando ela fechar, você já tem que ter saído.'];
  const bate = () => noDedo('O botão Bater usa o corta-pavio. Apaga o lampião do pião.', 'Botão esquerdo bate com o corta-pavio. Apaga o lampião do pião.');
  const solta = () => { if (K.marca) { K.marca.soltar(); K.marca = null; } };
  function acabar(apagou) { solta(); K.apagado = true; K.est = 'posto'; j.treino = 2; L.vida = luta.B.vida; L.folego = luta.B.folego; if (apagou) som.apagou(); c.fim(apagou); }
  K.levar = (dano) => {
    if (K.apagado || j.treino !== 1) return 'nada'; K.chama -= dano * (K.est === 'aberto' ? luta.B.bate.aberto : 1); K.pisca = 1; K.w += 3.2; K.quieto = 0;
    if (K.chama <= 0) { acabar(true); return 'apagou'; }
    if (K.est === 'parado') { K.est = 'aviso'; K.t = 0; K.marca = luta.M.marca('circulo', 0xff6a2a); som.aviso(B.preparo, 0);
      if (!K.viu) { K.viu = 1; L.lento = B.preparo * .9; dica('O pião gira e o saco de areia volta. A marca no chão é onde ele pega. ' + noDedo('Sai dela: Pular com o dedo esquerdo pro lado desvia.', 'Sai dela: Espaço com A, D ou S desvia.'), 8); } }
    return 'acertou';
  };
  luta.alvos.push(K);

  function comecar() { j.treino = 1; Object.assign(K, { apagado: false, est: 'parado', chama: B.chama, t: 0, w: 0, tT: 0, viu: 0, quieto: 0, saiu: 0 }); vidro.material.color.set(0xfff1c4); L.vida = luta.B.vida; L.folego = luta.B.folego; dica(bate()); }
  function zera() { solta(); j.treino = 0; Object.assign(K, { apagado: true, est: 'posto', chama: B.chama, w: 0, pisca: 0 }); gira.rotation.y = 0; vidro.material.color.set(0xfff1c4); }
  function passo(dt) {
    const aceso = j.treino < 2 && !['manha', 'fim'].includes(j.fase), vivo = j.treino === 1; K.pisca = Math.max(0, K.pisca - dt * 5);
    vidro.material.color.set(aceso ? 0xfff1c4 : 0x3a2a1c).lerp(new T.Color(0xffffff), Math.min(1, K.pisca)); halo.material.opacity = aceso ? (.45 + .1 * Math.sin(j.t * 9)) * (.35 + .65 * Math.max(0, K.chama / B.chama)) + K.pisca * .4 : 0;
    // o giro: no aviso ele pega embalo; depois vai parando, e o lampião volta pro seu lado
    if (K.est === 'aviso') K.w = mix(K.w, 11, Math.min(1, dt * 2.2)); else K.w *= Math.exp(-1.6 * dt);
    gira.rotation.y += K.w * dt; if (Math.abs(K.w) < .8 && vivo) { const al = Math.atan2(-(P.z - o.position.z), P.x - o.position.x) + .5, d = Math.atan2(Math.sin(al - gira.rotation.y), Math.cos(al - gira.rotation.y)); gira.rotation.y += d * Math.min(1, dt * 2.5); }
    saco.rotation.z = mix(saco.rotation.z, -Math.min(1.15, K.w * K.w * .012), Math.min(1, dt * 8));
    if (!vivo) return; K.t += dt; K.tT += dt;
    if (K.tT > B.desiste && K.est !== 'aviso') return acabar(false);
    if (K.est === 'aviso') { K.marca.por(o.position.x, o.position.z, 0, B.raio, B.raio); K.marca.u.prog.value = Math.min(1, K.t / B.preparo);
      if (K.t >= B.preparo) { som.soltaGolpe('circulo'); const pegou = dentro(K.marca, P.x, P.z); solta(); K.est = 'aberto'; K.t = 0;
        if (pegou) { if (luta.ferir(B.dano, K, CAUSA) === 'acertou') dica(CAUSA.join(' '), 5); } else dica('Passou. Agora volta e bate: ele demora a girar de novo.', 4);
        lembrar('barras', 'No canto: a barra de cima é a sua vida. A de baixo é o fôlego: bater e desviar gastam, e ele volta sozinho.', 7, 40); } }
    else if (K.est === 'aberto') { if (K.t > B.aberto) { K.est = 'parado'; K.quieto = 0; } }
    else if ((K.quieto += dt) > 9 && !c.falando()) { K.quieto = 0; dica(bate(), 5); }
  }
  return { K, o, comecar, passo, zera };
}
