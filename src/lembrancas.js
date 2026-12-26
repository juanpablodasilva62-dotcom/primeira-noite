// A evolução do Potaba. Lume é a luz que solta de lampião apagado e de vaga-lume. Num lugar de descanso você devolve o lume pra terra,
// e ela te devolve uma lembrança: um jeito de fazer que alguém da vila te ensinou. A primeira é de graça, na porta de casa.
// (ideia da IA, sem o sim do Juan) é a regra do sopro virando evolução: pede, acende, devolve. Quem só tira fica fraco, quem devolve aprende.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import * as som from './som.js';
import { LEMBRANCA } from './falas.js';

export const LEMBRA = {
  custo: [3, 4, 5, 6, 7, 8, 9, 10], // quanto lume custa cada lembrança, na ordem
  niveis: 2,                        // quantas vezes dá pra pegar a mesma
  lampiao: 3, denovo: 1,            // lume de um lampião apagado; e do mesmo lampião, se ele já tinha apagado antes
  vagalume: 1, perto: 1.9,          // lume de cada nuvem de vaga-lume, e de quão perto ela vem pra você
  tirou: 4,                         // quanto cada sopro branco tira da terra: devolveu isso, o chão brota no fim
  // o que cada uma muda, por nível
  ferreiro: .25,                    // golpe: um quarto mais forte
  vo: 30,                           // vida a mais
  acaua: .35, raspa: .05,           // tempo a mais até te perceberem; segundos a mais pra desviar raspando
  menina: .1, barulho: .5,          // corrida mais rápida; quanto do barulho sobra
  oleira: 15,                       // vida a mais por gole (e um gole a mais)
};
const conta = (id) => `${Math.round(LEMBRA[id] * (LEMBRA[id] > 1 ? 1 : 100))}%`; // a vida cheia é 100, então 30 de vida a mais são 30%

export function criarLembrancas({ cena, cam, tx, j, P, dist, onde }) {
  const de = (id) => j.lembra?.[id] || 0;
  // os números já com as lembranças: quem usa são luta.js e jogo.js
  const S = { forca: () => 1 + LEMBRA.ferreiro * de('ferreiro'), vida: (v) => v + LEMBRA.vo * de('vo'), perceber: () => 1 + LEMBRA.acaua * de('acaua'), raspa: () => LEMBRA.raspa * de('acaua'), corrida: () => 1 + LEMBRA.menina * de('menina'), barulho: () => LEMBRA.barulho ** de('menina'), goles: (g) => g + de('oleira'), cura: (c) => c + LEMBRA.oleira * de('oleira') };
  const tem = () => Object.values(j.lembra || {}).reduce((a, b) => a + b, 0), custo = () => LEMBRA.custo[Math.min(tem(), LEMBRA.custo.length) - 1] ?? LEMBRA.custo[0];
  const sobra = () => Object.keys(LEMBRANCA).filter((id) => de(id) < LEMBRA.niveis);
  // três opções: as que você tem menos vêm primeiro, e entre iguais é sorteio
  function opcoes(so) { return (so || sobra().map((id) => [de(id) + Math.random() * .9, id]).sort((a, b) => a[0] - b[0]).map((q) => q[1])).slice(0, 3); }
  const texto = (id, sente) => [LEMBRANCA[id].nome + (de(id) ? ' (de novo)' : ''), sente && LEMBRANCA[id].sente || LEMBRANCA[id].diz(conta(id))]; // sente: sem o número
  function aprende(id, pago) { if (pago) { const c = custo(); j.lume -= c; j.devolveu = (j.devolveu || 0) + c; } j.lembra[id] = de(id) + 1; som.nivel(); }

  // ---------- o lume que voa de um lampião apagado até você ----------
  const cor = new T.Color(2.6, 1.7, .5), voa = Array.from({ length: 12 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: cor, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); s.visible = false; s.t = -1; s.de = new T.Vector3(); s.lado = new T.Vector3(); cena.add(s); return s; }), meu = new T.Vector3();
  function solta(o, n, alto = 1.2) {
    for (let i = 0; i < n; i++) {
      const s = voa.find((q) => q.t < 0); if (!s) { ganha(1); continue; } // sem luzinha livre, conta direto
      const a = i / n * 6.283 + j.t; s.de.set(o.x, altura(o.x, o.z) + alto, o.z); s.lado.set(Math.cos(a) * 1.1, 1 + Math.random() * .5, Math.sin(a) * 1.1); s.espera = i * .13; s.t = 0; s.visible = true;
    }
  }
  function ganha(n) { j.lume = (j.lume || 0) + n; j.brilha = 1; som.lume(j.lume); }

  // ---------- vaga-lumes: nuvens de pontinhos paradas no mato. Chegou perto, vêm pra você ----------
  const POR = 9, NUV = onde.map((p) => ({ x: p.x, z: p.z, y: altura(p.x, p.z), foi: false })), pos = new Float32Array(NUV.length * POR * 3).fill(-99), gV = new T.BufferGeometry(); gV.setAttribute('position', new T.BufferAttribute(pos, 3));
  const nuvem = new T.Points(gV, new T.PointsMaterial({ map: tx.brilho, color: new T.Color(2.1, 2.3, .55), size: .17, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); nuvem.frustumCulled = false; nuvem.visible = false; cena.add(nuvem);

  function passo(dt, noite) {
    for (const s of voa) if (s.t >= 0) { if (s.espera > 0) { s.espera -= dt; s.material.opacity = 0; continue; } s.t += dt / .85; const u = Math.min(1, s.t), k = u * u * (3 - 2 * u), sobe = Math.sin(u * Math.PI); meu.set(0, -.34, -.7).applyMatrix4(cam.matrixWorld); s.position.lerpVectors(s.de, meu, k).addScaledVector(s.lado, sobe * .8); s.scale.setScalar(.34 - .2 * k); s.material.opacity = Math.min(1, u * 6); if (u >= 1) { s.t = -1; s.visible = false; ganha(1); } }
    nuvem.visible = noite; if (!noite) return; let mudou = false;
    NUV.forEach((n, i) => { const d = Math.hypot(n.x - P.x, n.z - P.z); if (d > 34 && n.longe) return; n.longe = d > 34; mudou = true;
      if (!n.foi && d < LEMBRA.perto && j.podeCatar) { n.foi = true; solta({ x: n.x, z: n.z }, LEMBRA.vagalume, .7); j.catou = (j.catou || 0) + 1; }
      for (let q = 0; q < POR; q++) { const o = (i * POR + q) * 3, f = q * 2.4 + i, pisca = Math.sin(j.t * (1.3 + q * .17) + f * 3.1); if (n.foi || n.longe || pisca < -.35) { pos[o + 1] = -99; continue; } pos[o] = n.x + Math.cos(f + j.t * .31) * (.35 + (q % 4) * .22); pos[o + 1] = n.y + .45 + (q % 5) * .24 + Math.sin(j.t * .9 + f) * .16; pos[o + 2] = n.z + Math.sin(f * 1.3 + j.t * .27) * (.35 + (q % 3) * .26); } });
    if (mudou) gV.attributes.position.needsUpdate = true;
  }
  function zera() { j.lume = j.devolveu = j.catou = j.brilha = 0; j.lembra = {}; for (const n of NUV) { n.foi = false; n.longe = false; } for (const s of voa) { s.t = -1; s.visible = false; } }
  return { S, de, tem, custo, sobra, opcoes, texto, aprende, solta, ganha, passo, zera, NUV, conta };
}
