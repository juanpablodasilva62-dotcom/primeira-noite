// Modelo 3D pronto (arquivo .glb, com esqueleto e animação) no lugar do boneco feito por código.
// Enquanto o quadro MODELOS estiver vazio, nada muda: o jogo usa os bonecos de gente.js.
// Pra trocar um personagem: põe o arquivo na pasta modelos/ e uma linha aqui. Se o arquivo não carregar, o boneco de código fica.
//   quem: { arquivo, altura (em metros, do pé à cabeça), vira (radianos, se o modelo vier olhando pro lado errado), brilho (quanto a cor acende sozinha, pra não virar vulto no escuro),
//           clipes: { parado, anda, fala } -> nome do clipe dentro do arquivo, ou caminho de outro .glb que só traz a animação,
//           pega: { osso, faz, sai, gira } -> uma coisa na mão: faz() devolve a peça em metros, com o cabo apontando pra frente do boneco; sai é o quanto ela desce da mão; gira vira o cabo (com o braço aberto, -1.57 deixa ele na linha do braço) }
import * as T from '../lib/three.js';
import { GLTFLoader, AnimationMixer } from '../lib/three.js';

export const MODELOS = {
  // Meshy, por texto, 26/12 (ver DECISOES.md). Juntado e enxugado com ferramentas/juntar_modelo.py
  ferreiro: { arquivo: 'modelos/ferreiro.glb', altura: 1.72, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, olhos: { p: [[-.0188, .0681, .0503], [.016, .0707, .048]], a: .0095, b: .0055, cor: 0x653a29 },
    // o martelo de bater cobre: cabo de madeira e cabeça de pedra escura, na mão direita
    pega: { osso: 'RightHand', sai: .05, gira: -1.22, faz: () => { const m = new T.Group(), cabo = new T.Mesh(new T.CylinderGeometry(.016, .019, .34, 8).rotateX(Math.PI / 2).translate(0, 0, .1), new T.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .9 })), cabeca = new T.Mesh(new T.BoxGeometry(.075, .15, .075).translate(0, 0, .27), new T.MeshStandardMaterial({ color: 0x2a2623, roughness: .7 })); cabo.castShadow = cabeca.castShadow = true; m.add(cabo, cabeca); return m; } } },
  acaua: { arquivo: 'modelos/acaua.glb', altura: 1.7, clipes: { parado: 'parado', fala: 'fala' }, olhos: { p: [[-.0155, .0459, .0972], [.0361, .0543, .0881]], a: .0086, b: .0086, cor: 0x161515 } },
  oleira: { arquivo: 'modelos/oleira.glb', altura: 1.5, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, olhos: { p: [[.0574, .04, .0701], [.042, .083, .0603]], a: .0145, b: .0112, cor: 0xa06e48 },
    // o pote cru que ela alisa: fica na palma da mão esquerda, de boca pra cima quando o antebraço vem pra frente
    pega: { osso: 'LeftHand', sai: .1, faz: () => { const g = new T.LatheGeometry([[.001, -.07], [.06, -.065], [.098, -.02], [.1, .03], [.07, .075], [.06, .085], [.068, .1]].map(([x, y]) => new T.Vector2(x, y)), 14).rotateX(Math.PI / 2), m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xa8714a, roughness: .95, side: T.DoubleSide })); m.castShadow = true; const o = new T.Group(); o.add(m); return o; } } },
};

const leitor = new GLTFLoader(), le = (a) => leitor.loadAsync(a);
const NADA = [], EIXOS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, qRaiz = new T.Quaternion(), qPai = new T.Quaternion(), qGiro = new T.Quaternion(), qAntes = new T.Quaternion(), qAlvo = new T.Quaternion(), vEixo = new T.Vector3();

// vestir(g, m): g é o boneco de gente.js ({ o: grupo no chão, b: corpo de código }). Devolve uma promessa de true ou false.
export async function vestir(g, m) {
  if (!m) return false;
  try {
    const arq = await le(m.arquivo), cena = arq.scene, caixa = new T.Box3().setFromObject(cena), alto = caixa.max.y - caixa.min.y || 1, e = (m.altura || 1.6) / alto;
    const o = new T.Group(); o.add(cena); cena.position.y = -caixa.min.y; o.scale.setScalar(e); o.rotation.y = m.vira || 0;
    cena.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.frustumCulled = false; const mt = q.material; if (mt.map) { mt.map.anisotropy = 4; Object.assign(mt, { emissive: new T.Color(0xffffff), emissiveMap: mt.map, emissiveIntensity: m.brilho ?? .14 }); } } }); // malha com osso sai da caixa quando anima: sem isso ela some no canto da tela
    const mixer = new AnimationMixer(cena), acoes = {};
    for (const [nome, de] of Object.entries(m.clipes || {})) {
      let clipe = arq.animations.find((c) => c.name === de);
      if (!clipe && /\.glb$/.test(de)) clipe = (await le(de)).animations[0]; // arquivo que só traz a animação: mesmo esqueleto, então os nomes dos ossos casam
      if (!clipe) continue;
      // quem leva o boneco pelo chão é o jogo: a animação fica no lugar (tira o deslize do quadril pra frente e pro lado)
      for (const t of clipe.tracks) if (/\.position$/.test(t.name)) for (let i = 0; i < t.values.length; i += 3) { t.values[i] = t.values[0]; t.values[i + 2] = t.values[2]; }
      acoes[nome] = mixer.clipAction(clipe);
    }
    let agora = null;
    const toca = (nome) => { const a = acoes[nome] || acoes.parado; if (!a || a === agora) return; a.reset().fadeIn(.25).play(); if (agora) agora.fadeOut(.25); agora = a; };
    toca('parado');
    g.o.add(o); g.b.visible = false;
    // os ossos pelo nome curto ("RightArm"), pra o jogo poder dobrar um por cima da animação
    const ossos = {}, repouso = {}, ordem = []; cena.traverse((q) => { if (q.isBone) { const nome = q.name.replace(/^mixamorig:?/, ''); ossos[nome] = q; repouso[nome] = q.quaternion.clone(); ordem.push(nome); } }); // repouso: o boneco de braço aberto, antes de qualquer animação
    // "o corpo" é o peito: frente e lado são os dele, não os do chão (as animações prontas deixam o tronco torcido de lado, uns 50 graus no parado; e quem se curva leva o braço junto)
    const peito = ossos.Spine2 || ossos.Spine1 || ossos.Spine, peito0 = new T.Quaternion(); g.o.updateWorldMatrix(true, true); if (peito) peito0.copy(o.getWorldQuaternion(qRaiz)).invert().multiply(peito.getWorldQuaternion(qPai)).invert();
    const corpo = (q) => peito ? peito.getWorldQuaternion(q).multiply(peito0) : o.getWorldQuaternion(q);
    // dobra(osso, eixo, ângulo): gira o osso em volta de um eixo do corpo (x = de um lado pro outro, y = de pé, z = pra frente), depois da animação.
    // No braço solto ao lado do corpo, x negativo leva pra frente. É o mesmo jeito das POSES do caçador.
    const dobra = (nome, eixo, ang) => { const b = ossos[nome]; if (!b || !ang) return; corpo(qRaiz); b.parent.getWorldQuaternion(qPai); vEixo.set(...EIXOS[eixo]).applyQuaternion(qRaiz).applyQuaternion(qPai.invert()); b.quaternion.premultiply(qGiro.setFromAxisAngle(vEixo, ang)); };
    // posa(osso, peso, giros): esquece a animação nesse osso e monta a pose a partir do braço aberto, um giro depois do outro (o pai antes do filho).
    // Braço esquerdo pra baixo é ['z', -1.57]; o direito, ['z', 1.57]; daí ['x', negativo] traz pra frente. peso mistura com a animação (0 = só animação, 1 = só a pose).
    const posa = (nome, peso, giros) => { const b = ossos[nome]; if (!b || peso <= 0) return; qAntes.copy(b.quaternion); b.quaternion.copy(repouso[nome]); for (const [e, a] of giros) dobra(nome, e, a); if (peso < 1) { qAlvo.copy(b.quaternion); b.quaternion.copy(qAntes).slerp(qAlvo, peso); } };
    // oficio(peso, pose): o corpo inteiro sai da animação e vai pra pose de trabalho, montada a partir do boneco de braço aberto (pai antes do filho).
    // pose = { osso: [[eixo, ângulo], ...] }; osso que não está na pose fica reto. Montar em cima da animação pronta não dá: ela torce tronco e ombro, e o braço sai pra onde não devia.
    const oficio = (peso, pose) => { if (peso <= 0) return; for (const nome of ordem) posa(nome, peso, pose[nome] || NADA); };
    // pálpebra: modelo gerado tem o olho pintado e não pisca. São duas calotas da cor da pele presas no osso da cabeça, que descem por cima do olho.
    // olhos: { p: os dois olhos, na medida do osso da cabeça; a, b: meia largura e meia altura; cor: a da pele em volta }
    let pisca = () => {};
    if (m.olhos && ossos.Head) { const cab = ossos.Head, { a, b, cor } = m.olhos, qi = cab.getWorldQuaternion(new T.Quaternion()).invert().multiply(cena.getWorldQuaternion(new T.Quaternion())), cima = new T.Vector3(0, 1, 0).applyQuaternion(qi), frente = new T.Vector3(0, 0, 1).applyQuaternion(qi);
      const mat = new T.MeshStandardMaterial({ color: cor, roughness: .9, emissive: cor, emissiveIntensity: m.brilho ?? .14 }), geo = new T.SphereGeometry(1, 10, 8);
      const tampas = m.olhos.p.map((p) => { const t = new T.Mesh(geo, mat); t.quaternion.copy(qi); t.userData.p = new T.Vector3(...p).addScaledVector(frente, -a * .1); t.visible = false; cab.add(t); return t; });
      pisca = (v) => { for (const t of tampas) { t.visible = v > .02; if (t.visible) { t.scale.set(a, b * v, a * .5); t.position.copy(t.userData.p).addScaledVector(cima, b * (1 - v)); } } }; }
    // boca: o modelo gerado tem a boca pintada e fechada. Uma calota escura nasce na linha do lábio e cresce pra baixo quando ele fala: lê como boca abrindo.
    // boca: { p: o meio da linha do lábio, na medida do osso da cabeça; a: meia largura; b: o quanto abre; cor }
    let boca = () => {};
    if (m.boca && ossos.Head) { const cab = ossos.Head, { a, b, cor = 0x2a0f0c } = m.boca, qi = cab.getWorldQuaternion(new T.Quaternion()).invert().multiply(cena.getWorldQuaternion(new T.Quaternion())), cima = new T.Vector3(0, 1, 0).applyQuaternion(qi), frente = new T.Vector3(0, 0, 1).applyQuaternion(qi);
      const t = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: cor, roughness: 1 })), p0 = new T.Vector3(...m.boca.p).addScaledVector(frente, -a * .25); t.quaternion.copy(qi); t.visible = false; cab.add(t);
      boca = (v) => { t.visible = v > .05; if (t.visible) { t.scale.set(a * (.75 + v * .25), b * v, a * .5); t.position.copy(p0).addScaledVector(cima, -b * v * .8); } }; }
    // uma coisa na mão: nasce com o boneco ainda de braço aberto, na posição da mão, e daí pra frente anda com o osso
    if (m.pega && ossos[m.pega.osso]) { const peca = m.pega.faz(), mao = ossos[m.pega.osso], onde = new T.Vector3(); g.o.updateWorldMatrix(true, true); mao.getWorldPosition(onde); g.o.worldToLocal(onde); peca.position.copy(onde); peca.position.y -= m.pega.sai || 0; peca.rotation.y = m.pega.gira || 0; g.o.add(peca); g.o.updateWorldMatrix(true, true); mao.attach(peca); }
    g.modelo = { o, mixer, acoes, toca, ossos, dobra, posa, oficio, pisca, boca, passo: (dt, estado) => { toca(estado); mixer.update(dt); } };
    return true;
  } catch (e) { console.warn('modelo não carregou, fica o boneco de código:', m.arquivo, e); return false; }
}
