// Modelo 3D pronto (arquivo .glb, com esqueleto e animação) no lugar do boneco feito por código.
// Enquanto o quadro MODELOS estiver vazio, nada muda: o jogo usa os bonecos de gente.js.
// Pra trocar um personagem: põe o arquivo na pasta modelos/ e uma linha aqui. Se o arquivo não carregar, o boneco de código fica.
//   quem: { arquivo, altura (em metros, do pé à cabeça), olhos (ver poeOlhos), vira (radianos, se as animações prontas deixarem o corpo olhando de lado), brilho (quanto a cor acende sozinha, pra não virar vulto no escuro),
//           clipes: { parado, anda, fala } -> nome do clipe dentro do arquivo, ou caminho de outro .glb que só traz a animação,
//           pega: { osso, faz, sai, gira } -> uma coisa na mão: faz() devolve a peça em metros, com o cabo apontando pra frente do boneco; sai é o quanto ela desce da mão; ponta, o quanto vai do pulso pra ponta dos dedos (sem isso fica em cima do pulso, e não na palma); gira vira o cabo (com o braço aberto, -1.57 deixa ele na linha do braço) }
import * as T from '../lib/three.js';
import { GLTFLoader, AnimationMixer, mergeGeometries } from '../lib/three.js';

export const MODELOS = {
  // a avó e a menina: forma esculpida ou escolhida, pintura refeita e boca que abre (ferramentas/dar_rosto.py)
  vo: { arquivo: 'modelos/vo.glb', altura: 1.55, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, vira: .28, olhos: { p: [.1165, 1.7395, .4205], r: .0345, vira: 36, sobe: -2, iris: 0x7a4418, branco: 0x2a1a10, quanto: [62, 28], tampa: 0x3a2d22, abre: [30, 36], fecha: -18, dobra: .06 } },
  menina: { arquivo: 'modelos/menina.glb', altura: 1.3, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, olhos: { p: [.117, 1.7007, .2623], r: .043, vira: 42, sobe: 10, iris: 0x4a2208, branco: 0x2a1810, quanto: [66, 30], tampa: 0x3a261b, abre: [46, 40], fecha: -8 } },
  // Meshy, por texto, 26/12 (ver DECISOES.md). Juntado e enxugado com ferramentas/juntar_modelo.py
  ferreiro: { arquivo: 'modelos/ferreiro.glb', altura: 1.72, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, olhos: { p: [.0175, .9128, .0382], r: .0104, vira: 6, iris: 0x3c2010, branco: 0xd0c0ac, quanto: [31, 13], tampa: 0x7c4a34, abre: [20, 17], fecha: -8 },
    // o martelo de bater cobre: cabo de madeira e cabeça de pedra escura, na mão direita
    pega: { osso: 'RightHand', sai: .05, gira: -1.22, faz: () => { const m = new T.Group(), cabo = new T.Mesh(new T.CylinderGeometry(.016, .019, .34, 8).rotateX(Math.PI / 2).translate(0, 0, .1), new T.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .9 })), cabeca = new T.Mesh(new T.BoxGeometry(.075, .15, .075).translate(0, 0, .27), new T.MeshStandardMaterial({ color: 0x2a2623, roughness: .7 })); cabo.castShadow = cabeca.castShadow = true; m.add(cabo, cabeca); return m; } } },
  acaua: { arquivo: 'modelos/acaua.glb', altura: 1.7, clipes: { parado: 'parado', fala: 'fala' }, olhos: { p: [.0275, .7948, .2], r: .0112, vira: 38, iris: 0x8a5a14, branco: 0x2a1c10, quanto: [64, 27], tampa: 0x1c1a19, abre: [46, 40], fecha: 0 } },
  oleira: { arquivo: 'modelos/oleira.glb', altura: 1.5, vira: .47, clipes: { parado: 'parado', anda: 'anda', fala: 'fala' }, olhos: { p: [.0216, .8888, .0362], r: .0136, vira: 6, iris: 0x3a1c0e, branco: 0xdccab4, quanto: [35, 15], tampa: 0x96623e, abre: [28, 22], fecha: -10 },
    // o pote cru que ela alisa: fica na palma da mão esquerda, de boca pra cima quando o antebraço vem pra frente
    pega: { osso: 'LeftHand', sai: .1, ponta: .09, faz: () => { const g = new T.LatheGeometry([[.001, -.07], [.06, -.065], [.098, -.02], [.1, .03], [.07, .075], [.06, .085], [.068, .1]].map(([x, y]) => new T.Vector2(x, y)), 14).rotateX(Math.PI / 2), m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xa8714a, roughness: .95, side: T.DoubleSide })); m.castShadow = true; const o = new T.Group(); o.add(m); return o; } } },
};

// cada arquivo é baixado uma vez só. aquecer() começa a baixar cedo, junto com as pinturas, pra quando a vila nascer eles já estarem aqui
const leitor = new GLTFLoader(), vindo = new Map(), le = (a) => { if (!vindo.has(a)) vindo.set(a, leitor.loadAsync(a)); return vindo.get(a); };
export const aquecer = () => { for (const m of Object.values(MODELOS)) le(m.arquivo).catch(() => {}); };
const NADA = [], EIXOS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, qRaiz = new T.Quaternion(), qPai = new T.Quaternion(), qGiro = new T.Quaternion(), qAntes = new T.Quaternion(), qAlvo = new T.Quaternion(), vEixo = new T.Vector3(), G = Math.PI / 180;
const COTOVELO = [.5, -.6, -.6], [v1, v2, v3, v4, v5, v6, v7, v8] = Array.from({ length: 8 }, () => new T.Vector3());
const aponta = (osso, de, pra) => { qGiro.setFromUnitVectors(de.normalize(), pra.normalize()); osso.parent.getWorldQuaternion(qPai); osso.quaternion.premultiply(qPai).premultiply(qGiro).premultiply(qPai.invert()); };

// olhos: { p: meio da bola do olho esquerdo do boneco (o direito é o espelho), na medida do arquivo; r: raio; vira, sobe: pra onde o olho aponta (graus; bicho tem olho de lado);
//          iris, branco: cores; quanto: tamanho da íris e da pupila (graus); tampa: cor da pálpebra; abre: [de cima, de baixo] (graus que cada uma fica do meio do olho); fecha: onde as duas se encontram; dobra: grossura da beirada }
function poeOlhos(cena, cabeca, o, brilho) {
  const bola = new T.SphereGeometry(1, 24, 30).rotateX(Math.PI / 2), n = bola.attributes.position, cor = new Float32Array(n.count * 3), I = new T.Color(o.iris ?? 0x3a1f10), W = new T.Color(o.branco ?? 0xe8dcc8), q = new T.Color(), [ri, rp] = (o.quanto || [60, 27]).map((g) => g * G);
  for (let i = 0; i < n.count; i++) { const a = Math.acos(Math.max(-1, Math.min(1, n.getZ(i)))), u = Math.atan2(n.getY(i), n.getX(i)); if (a < rp) q.setRGB(.008, .006, .006); else if (a < ri) q.copy(I).multiplyScalar((.5 + 1.1 * (a - rp) / (ri - rp)) * (.88 + .12 * Math.sin(u * 11))); else if (a < ri + .11) q.copy(I).multiplyScalar(.22); else q.copy(W).multiplyScalar(1 - .45 * Math.min(1, (a - ri) / .9)); q.toArray(cor, i * 3); }
  bola.setAttribute('color', new T.BufferAttribute(cor, 3)); const mBola = new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, emissive: I, emissiveIntensity: brilho * .6 });
  // a pálpebra é meia casca com a beirada mais grossa e escura; a gota de luz do olho vai junto com a de baixo, que quase não mexe
  const pinta = (g, k) => { const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set(k, i); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }, tampa = new T.Color(o.tampa ?? 0x4a3828), d = o.dobra ?? .05, casca = () => mergeGeometries([pinta(new T.SphereGeometry(1.06 + d * .3, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), [1, 1, 1]), pinta(new T.TorusGeometry(1.06 + d * .3, d, 5, 22).rotateX(Math.PI / 2), [.62, .56, .54])]);
  const gota = pinta(new T.CircleGeometry(.13, 10).translate(0, 0, 1.03).rotateX(-.42).rotateY(.36), [1.1 / Math.max(.04, tampa.r), 1.06 / Math.max(.04, tampa.g), 1 / Math.max(.04, tampa.b)]), gCima = casca(), gBaixo = mergeGeometries([casca().rotateX(Math.PI)]), mTampa = new T.MeshStandardMaterial({ color: tampa, vertexColors: true, roughness: .85, emissive: tampa, emissiveIntensity: brilho, side: T.DoubleSide });
  return [1, -1].map((s) => { const g = new T.Group(), vira = s * (o.vira || 0) * G; g.position.set(s * o.p[0] + (o.meio || 0), o.p[1], o.p[2]); g.rotation.set(-(o.sobe || 0) * G, vira, 0, 'YXZ'); g.scale.setScalar(o.r); const b = new T.Mesh(bola, mBola), c = new T.Mesh(gCima, mTampa), e = new T.Mesh(gBaixo, mTampa), l = new T.Mesh(gota, mTampa); g.add(b, c, e, l); cena.add(g); g.updateWorldMatrix(true, false); cabeca.attach(g); return { g, bola: b, cima: c, baixo: e, vira, x: 0, y: 0 }; });
}

// O esqueleto automático divide a pele do rosto entre a cabeça e o pescoço: quando a cabeça vira, o rosto vai só até a metade e o olho, que é duro, sai do lugar.
// Aqui, pele que é mais da cabeça do que do resto passa a ser toda da cabeça (a passagem pro pescoço continua macia).
function firmaRosto(malha) {
  const nomes = malha.skeleton.bones.map((b) => b.name), i = nomes.findIndex((b) => /Head$/.test(b)), J = malha.geometry.attributes.skinIndex, W = malha.geometry.attributes.skinWeight, da = nomes.map((b) => /head/i.test(b)); if (i < 0) return; // da: os ossinhos que são da cabeça também (topo, frente)
  for (let v = 0; v < J.count; v++) {
    let h = 0, c = -1; for (let k = 0; k < 4; k++) if (da[J.getComponent(v, k)] && W.getComponent(v, k) > 0) { h += W.getComponent(v, k); c = k; } if (c < 0 || h > .996) continue;
    const t = Math.max(0, Math.min(1, (h - .28) / .3)), u = t * t * (3 - 2 * t); let r = 0; if (!u) continue;
    for (let k = 0; k < 4; k++) if (k !== c) { const w = Math.round(W.getComponent(v, k) * (da[J.getComponent(v, k)] ? 1 : 1 - u) * 255) / 255; W.setComponent(v, k, w); r += w; }
    W.setComponent(v, c, Math.max(0, 1 - r)); // a conta fecha em 1 certinho: sem isso o ponto anda uns milímetros e a pele fica serrilhada
  }
}

// vestir(g, m): g é o boneco de gente.js ({ o: grupo no chão, b: corpo de código }). Devolve uma promessa de true ou false.
export async function vestir(g, m) {
  if (!m) return false;
  try {
    const arq = await le(m.arquivo), cena = arq.scene, caixa = new T.Box3().setFromObject(cena), alto = caixa.max.y - caixa.min.y || 1, e = (m.altura || 1.6) / alto;
    const o = new T.Group(); o.add(cena); cena.position.y = -caixa.min.y; o.scale.setScalar(e); // o vira entra a cada passo, depois da animação: na pose de ofício, que parte do boneco de braço aberto, ele não vale
    cena.traverse((q) => { if (q.isSkinnedMesh) firmaRosto(q); if (q.isMesh) { q.castShadow = true; q.frustumCulled = false; const mt = q.material; if (mt.map) { mt.map.anisotropy = 4; Object.assign(mt, { emissive: new T.Color(0xffffff), emissiveMap: mt.map, emissiveIntensity: m.brilho ?? .14 }); } } }); // malha com osso sai da caixa quando anima: sem isso ela some no canto da tela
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
    // "o corpo" é o peito: frente e lado são os dele, não os do chão (as animações prontas deixam o tronco torcido de lado, até uns 40 graus na fala; e quem se curva leva o braço junto)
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
    const oficio = (peso, pose) => { if (peso <= 0) return; o.rotation.y = (m.vira || 0) * (1 - peso); for (const nome of ordem) posa(nome, peso, pose[nome] || NADA); };
    // olho: modelo gerado tem o olho pintado, que não pisca nem olha. Aqui entra uma bola de verdade por cima da pintura, com pálpebra em cima e embaixo, presa no osso da cabeça.
    const vistas = m.olhos && ossos.Head ? poeOlhos(cena, ossos.Head, m.olhos, m.brilho ?? .14) : [], ab = m.olhos?.abre || [38, 30], fe = m.olhos?.fecha ?? -14, tmpO = new T.Vector3(); let fuga = 0, fy = 0, fx = 0;
    const pisca = (v) => { for (const e of vistas) { e.cima.rotation.x = -(ab[0] + (fe - ab[0]) * v) * G; e.baixo.rotation.x = (ab[1] + (-fe - ab[1]) * v) * G; } };
    // olha(alvo, dt): os dois olhos viram pro ponto (no mundo). Sem alvo, ficam passeando de leve, como quem pensa
    const olha = (alvo, dt) => { if (!vistas.length) return; if ((fuga -= dt) < 0) { fuga = .5 + Math.random() * 2.2; fy = (Math.random() - .5) * (alvo ? .09 : .5); fx = (Math.random() - .5) * (alvo ? .06 : .2); } const k = 1 - Math.exp(-dt * 16);
      for (const e of vistas) { let y = -e.vira * .75, x = 0; if (alvo) { e.g.updateWorldMatrix(true, false); e.g.worldToLocal(tmpO.copy(alvo)); y = Math.atan2(tmpO.x, tmpO.z); x = -Math.atan2(tmpO.y, Math.hypot(tmpO.x, tmpO.z)); } e.y += (Math.max(-.8, Math.min(.8, y + fy)) - e.y) * k; e.x += (Math.max(-.5, Math.min(.5, x + fx)) - e.x) * k; e.bola.rotation.set(e.x, e.y, 0, 'YXZ'); } };
    pisca(0);
    // boca(v): 0 fechada, 1 toda aberta. Só em malha que tem o queixo gravado (ferramentas/dar_rosto.py)
    const falam = []; cena.traverse((q) => { if (q.morphTargetInfluences) falam.push(q); }); const boca = (v) => { for (const q of falam) q.morphTargetInfluences[0] = v; };
    // mao(lado, alvo, cotovelo, peso): leva o pulso até um ponto. lado: 'Left' ou 'Right'; alvo em metros a partir do pé do boneco (x pra esquerda dele, y pra cima, z pra frente);
    // cotovelo: pra que lado ele aponta. torce: gira o antebraço em volta dele mesmo (palma pra cima). Por cima do que o braço estiver fazendo. É a conta de um compasso: ombro, cotovelo e pulso são um triângulo de lados conhecidos.
    const mao = (lado, alvo, cot = COTOVELO, peso = 1, torce = 0) => { const A = ossos[lado + 'Arm'], B = ossos[lado + 'ForeArm'], C = ossos[lado + 'Hand']; if (!A || !B || !C || peso <= 0) return; g.o.updateWorldMatrix(true, true); const S = A.getWorldPosition(v1), E = B.getWorldPosition(v2), H = C.getWorldPosition(v3), a = S.distanceTo(E), b = E.distanceTo(H);
      const X = g.o.localToWorld(v4.set(...alvo)); if (peso < 1) X.lerpVectors(H, X.clone(), peso); const d = v5.subVectors(X, S), D = Math.min(d.length(), (a + b) * .998); d.normalize(); const p = v6.set((lado === 'Left' ? 1 : -1) * cot[0], cot[1], cot[2]).applyQuaternion(g.o.getWorldQuaternion(qRaiz)); p.addScaledVector(d, -p.dot(d)).normalize();
      const x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x)), novoE = v7.copy(S).addScaledVector(d, x).addScaledVector(p, h), novoH = v8.copy(S).addScaledVector(d, D); aponta(A, E.sub(S), novoE.clone().sub(S)); A.updateWorldMatrix(false, true); B.getWorldPosition(v2); C.getWorldPosition(v3); aponta(B, v3.sub(v2), novoH.sub(v2)); if (torce) { B.quaternion.multiply(qGiro.setFromAxisAngle(vEixo.set(0, 1, 0), torce * .6)); C.quaternion.multiply(qGiro.setFromAxisAngle(vEixo.set(0, 1, 0), torce * .4)); } B.updateWorldMatrix(false, true); };
    // uma coisa na mão: nasce com o boneco ainda de braço aberto, na posição da mão, e daí pra frente anda com o osso
    if (m.pega && ossos[m.pega.osso]) { const peca = m.pega.faz(), mao = ossos[m.pega.osso], onde = new T.Vector3(); g.o.updateWorldMatrix(true, true); mao.getWorldPosition(onde); g.o.worldToLocal(onde); peca.position.copy(onde); peca.position.y -= m.pega.sai || 0; if (m.pega.ponta) { const p0 = new T.Vector3(), p1 = new T.Vector3(0, 1, 0); g.o.worldToLocal(mao.localToWorld(p0)); g.o.worldToLocal(mao.localToWorld(p1)); peca.position.addScaledVector(p1.sub(p0).normalize(), m.pega.ponta); } peca.rotation.y = m.pega.gira || 0; g.o.add(peca); g.o.updateWorldMatrix(true, true); mao.attach(peca); }
    g.modelo = { o, mixer, acoes, toca, ossos, dobra, posa, oficio, pisca, olha, boca, mao, passo: (dt, estado) => { toca(estado); mixer.update(dt); o.rotation.y = m.vira || 0; } };
    return true;
  } catch (e) { console.warn('modelo não carregou, fica o boneco de código:', m.arquivo, e); return false; }
}
