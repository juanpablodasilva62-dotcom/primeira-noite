// O peso das coisas: a congelada do golpe, a câmera lenta, o tremor e o tranco da câmera.
// Um dono só pra velocidade do tempo: quem quiser parar ou atrasar o jogo pede aqui, e o jogo.js pergunta uma vez por quadro (tempo).
// Tudo aqui conta em tempo de verdade, não no tempo do jogo: congelado, o tremor continua assentando e nada fica preso no meio.

export const PESO = {
  // cada coisa que acontece: [tremor (0 a 1), congelada (segundos), tranco da câmera (radianos)]
  bate:    [.2, .045, .012],      // acertou um golpe comum
  terceiro:[.32, .06, .02],       // acertou o terceiro da sequência
  forte:   [.5, .085, .034],      // acertou o golpe forte
  guarda:  [.16, .03, .02],       // bateu no escudo
  quebra:  [.6, .1, .04],         // quebrou a guarda
  apaga:   [.55, .11, .03],       // o lampião apagou
  fim:     [.9, .14, .05],        // o lampião do Acendedor apagou
  joelho:  [.22, 0, .014],        // os joelhos dele batem no chão, perto de você
  dor:     [.7, .06, .05],        // você levou
  raspa:   [.12, 0, 0],           // desviou no último instante
  rebate:  [.28, .05, .02],       // devolveu a bola de breu
  // câmera lenta: [velocidade do jogo, segundos]
  lentoApaga: [.32, .32], lentoFim: [.2, 1.1], lentoRaspa: [.35, .38], lentoAviso: [.4, 1],
  assenta: 1.35,                  // quanto o tremor perde por segundo
  volta: 13,                      // pressa com que a câmera volta do tranco
  teto: .15,                      // nenhuma congelada passa disso
};

export function criarImpacto(j) {
  const I = { para: 0, lento: 0, vel: 1, p: 0, y: 0, r: 0, t: 0, menos: false }; // p, y, r: o tranco na inclinação, no lado e no tombo
  // nome: uma linha do quadro PESO. lado: -1 a 1, pra que lado a câmera vai. sobe: quanto do tranco vai pra cima
  function bate(nome, lado = 0, sobe = .5) {
    const [tremor, para, tranco] = PESO[nome], k = I.menos ? .3 : 1; j.susto = Math.max(j.susto || 0, tremor);
    if (para) I.para = Math.min(PESO.teto, Math.max(I.para, para)); I.y -= lado * tranco * k; I.r -= lado * tranco * .8 * k; I.p -= sobe * tranco * k;
  }
  // câmera lenta. Duas ao mesmo tempo: vale a mais lenta, até a última acabar
  function devagar(nome, s) { const [v, d] = PESO[nome]; I.vel = I.lento > 0 ? Math.min(I.vel, v) : v; I.lento = Math.max(I.lento, s ?? d); }
  // quanto do tempo de verdade passa no jogo neste quadro
  function tempo(real) { if (I.para > 0) { I.para -= real; return 0; } if (I.lento > 0) { I.lento -= real; return I.vel; } return 1; }
  function passo(real) { I.t += real; j.susto = Math.max(0, (j.susto || 0) - PESO.assenta * real); const k = Math.exp(-PESO.volta * real); I.p *= k; I.y *= k; I.r *= k; if (Math.abs(I.p) + Math.abs(I.y) + Math.abs(I.r) < 1e-5) I.p = I.y = I.r = 0; }
  // o que somar na câmera: tremor ao quadrado (o pequeno quase não aparece, o grande assusta), em ondas somadas, não em sorteio
  function camera(rot) { const s = (j.susto || 0) ** 2 * (I.menos ? .25 : 1), t = I.t; rot.x += I.p + s * .036 * (Math.sin(t * 51) + .6 * Math.sin(t * 33 + 1)); rot.y += I.y + s * .02 * Math.sin(t * 39 + 2); rot.z += I.r + s * .036 * Math.sin(t * 44 + .5); }
  function zera() { I.para = I.lento = I.p = I.y = I.r = 0; I.vel = 1; j.susto = 0; }
  return { I, bate, devagar, tempo, passo, camera, zera, parado: () => I.para > 0 };
}
