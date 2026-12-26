// Modelo 3D pronto (arquivo .glb, com esqueleto e animação) no lugar do boneco feito por código.
// Enquanto o quadro MODELOS estiver vazio, nada muda: o jogo usa os bonecos de gente.js.
// Pra trocar um personagem: põe o arquivo na pasta modelos/ e uma linha aqui. Se o arquivo não carregar, o boneco de código fica.
//   quem: { arquivo, altura (em metros, do pé à cabeça), vira (radianos, se o modelo vier olhando pro lado errado),
//           clipes: { parado, anda, fala } -> nome do clipe dentro do arquivo, ou caminho de outro .glb que só traz a animação }
import * as T from '../lib/three.js';
import { GLTFLoader, AnimationMixer } from '../lib/three.js';

export const MODELOS = {};

const leitor = new GLTFLoader(), le = (a) => leitor.loadAsync(a);

// vestir(g, m): g é o boneco de gente.js ({ o: grupo no chão, b: corpo de código }). Devolve uma promessa de true ou false.
export async function vestir(g, m) {
  if (!m) return false;
  try {
    const arq = await le(m.arquivo), cena = arq.scene, caixa = new T.Box3().setFromObject(cena), alto = caixa.max.y - caixa.min.y || 1, e = (m.altura || 1.6) / alto;
    const o = new T.Group(); o.add(cena); cena.position.y = -caixa.min.y; o.scale.setScalar(e); o.rotation.y = m.vira || 0;
    cena.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.frustumCulled = false; if (q.material.map) q.material.map.anisotropy = 4; } }); // malha com osso sai da caixa quando anima: sem isso ela some no canto da tela
    const mixer = new AnimationMixer(cena), acoes = {};
    for (const [nome, de] of Object.entries(m.clipes || {})) {
      let clipe = arq.animations.find((c) => c.name === de);
      if (!clipe && /\.glb$/.test(de)) clipe = (await le(de)).animations[0]; // arquivo que só traz a animação: mesmo esqueleto, então os nomes dos ossos casam
      if (clipe) acoes[nome] = mixer.clipAction(clipe);
    }
    let agora = null;
    const toca = (nome) => { const a = acoes[nome] || acoes.parado; if (!a || a === agora) return; a.reset().fadeIn(.25).play(); if (agora) agora.fadeOut(.25); agora = a; };
    toca('parado');
    g.o.add(o); g.b.visible = false; g.modelo = { o, mixer, acoes, toca, passo: (dt, estado) => { toca(estado); mixer.update(dt); } };
    return true;
  } catch (e) { console.warn('modelo não carregou, fica o boneco de código:', m.arquivo, e); return false; }
}
