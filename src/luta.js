// A luta, que vale na volta (e no treino de dia, com o boneco do Ferreiro: treino.js): bater, desviar, fôlego, moringa e descanso; os três tipos de mascarado; as ferramentas; o pouso.
// O chefão fica em chefe.js e as marcas do chão em marcas.js. Os números que mudam a sensação estão todos no quadro LUTA.
import * as T from '../lib/three.js';
import { altura, curva } from './mundo.js';
import * as som from './som.js';
import { criarMarcas, dentro } from './marcas.js';
import { criarArma } from './arma.js';
import { carregarRoupa } from './cacador.js';
import { fazFolha } from './planta.js';
import { MASCARADO } from './falas.js';
import { LEMBRA } from './lembrancas.js';

export const LUTA = {
  // ---------- você ----------
  vida: 100,                                   // quanto você aguenta antes de cair
  folego: 100, folegoVolta: 40, folegoEspera: .5, // o ar: bater e desviar gastam; volta sozinho meio segundo depois
  folga: .7,                                   // segundos sem levar outro golpe depois de levar um
  leitura: 2.4,                                // na primeira vez da noite que te veem, o mascarado encara por isso de segundos antes de bater: dá tempo de ler o que fazer
  bate: { custo: 15, dura: .42, acerta: .15, alcance: 2.6, abertura: 1.05, dano: [12, 12, 20], rebateAte: .3, rebateAlcance: 3.4,
    surpresa: 2,                               // quem não te viu leva o dobro
    aberto: 1.5,                               // quem tá se levantando, preso na raiz ou cego leva uma vez e meia
    lento: .62 },                              // você anda mais devagar batendo
  // segurando o botão a lâmina arma, o olho de quartzo acende, e soltar dá o golpe forte
  forte: { segura: .24, arma: .42, custo: 26, dura: .58, acerta: .17, alcance: 2.9, abertura: 1, dano: 34, rebateAte: .3, lento: .5, // segura: depois disso do clique começa a armar; arma: quanto leva pra ficar pronto
    quebra: 2, meio: .5,                       // o escudo do Trançado abre por isso de segundos, e ele leva essa parte do golpe
    tranco: .9 },                              // quem tava avisando (menos o Trançado e o Acendedor) perde o golpe e fica tonto por isso
  raspa: { janela: .15, folego: 30, dura: 2.2, vale: 2 }, // desviar no último instante: quão em cima da hora, o fôlego que volta, e por quanto tempo o próximo golpe vale o dobro
  avanca: { ate: .8, dura: .14, abertura: .6, fica: 1.35 }, // o passo que falta: quem tá quase no alcance e bem de frente, você alcança junto com o golpe
  // o corta-pavio na tela. Cada pose: [x, y, z, inclina pra frente, vira, tomba pro lado, giro da lâmina dentro do punho] (metros e radianos, vistos da câmera)
  arma: { parada: [-.36, -.33, -.62, -.4, .15, .1, .8], macio: 45, tam: .88, // tam: o tamanho da lâmina (1 = 82 cm da tampa à ponta)
    armada: [-.28, -.3, -.6, .15, .1, .75, 1.25], // segurando o golpe forte: a lâmina recua de lado, com o olho de quartzo à vista
    armadaEmPe: [-.06, -.28, -.62, .15, .1, .3, 1.25], // o mesmo com o celular em pé, que a tela é estreita
    aura: { tam: .27, cor: [1, .62, .26] },    // o brilho em volta do olho quando ela tá pronta
    golpeForte: [[.05, -.4, -.06, -.5, .6, 0, .35, 1.25], [.293, -.14, -.34, -.8, -1.4, 0, 0, 1.25], [.45, -.1, -.5, -.74, -1.75, 0, 0, 1.25]],
    rastro: { dura: .11, fora: [.13, .7, 0], fio: [.1, .62, 0], dentro: [.05, .36, 0], cor: [.62, .34, .12], forte: [1.15, .62, .22], dia: .6 }, // a luz que o cobre deixa no ar: quanto fica, por onde passa (apaga dos dois lados do fio), a cor e o quanto sobra dela de dia
    // os três golpes: [quando (0 a 1 do golpe), ...pose]. O do meio de cada um é a hora em que acerta (acerta / dura). O fio vai sempre na frente
    golpes: [
      [[.14, -.42, -.27, -.56, -.9, 0, 1, .25], [.357, -.1, -.3, -.7, -1.2, 0, -.15, 0], [.5, 0, -.36, -.66, -1.25, 0, -1.05, 0]],              // de fora pra dentro, atravessado
      [[.15, .1, -.38, -.62, -1.2, 0, -1.25, 2.6], [.357, -.12, -.3, -.72, -1.2, 0, .1, 3.14], [.5, -.34, -.3, -.64, -1.1, 0, 1.15, 3.14]],      // de volta, de dentro pra fora, com o punho virado
      [[.16, -.3, -.2, -.52, .45, 0, .1, 1.25], [.357, -.16, -.34, -.74, -1.35, 0, 0, 1.25], [.5, -.14, -.44, -.72, -1.6, 0, 0, 1.25]],            // de cima pra baixo, o mais forte
    ],
    olho: { onde: [.0633, .5287, .0022], raio: .0215, fundo: .0275, brilho: .75 }, // o olho de quartzo: onde fica na lâmina, o tamanho e o quanto acende
    tom: [.8, .56, .3],                        // o cobre do Meshy vem claro, quase rosa: isso puxa pro cobre queimado do resto do jogo
    pele: .36,                                 // de dia: quanto a mão acende sozinha, pra não ficar preta contra o sol
    reflexo: [.45, .6], brilho: [.22, .05],    // de noite e de dia: quanto o cobre reflete, e quanto a pintura acende sozinha (de noite é o que deixa ver a lâmina)
    braco: 1.3, mao: 0, segue: .45 },          // o comprimento do antebraço, a altura da mão no cabo e o quanto o cotovelo acompanha a mão no golpe
  desvio: { custo: 22, dura: .3, vel: 11.5, livre: .28 }, // livre: segundos em que nada te acerta
  moringa: { goles: 3, cura: 45, dura: 1.1, engole: .7, lento: .4 },
  // o peso: com que velocidade ele escorrega pra trás (metros por segundo) no golpe comum, sendo pesado, no escudo e na queda; freio: quão depressa para, em pé e caindo
  peso: { comum: 6.5, pesado: 2.6, escudo: 3, queda: 9, freio: 12, freioQueda: 6, forte: 1.6, volta: .1 }, // volta: em quantos segundos a lâmina quica no escudo
  // o seu corpo na câmera: no desvio ela tomba pro lado que você vai e abaixa; no golpe ela gira junto com o ombro. (radianos e metros) macio: quão depressa acompanha
  corpo: { tomba: .075, cai: .16, joga: .05, ombro: .018, macio: 20, arrasta: .16, teto: .07, cansa: .02 }, // arrasta: quanto a lâmina fica pra trás quando você vira o olhar (e o teto disso); cansa: quanto ela arfa sem fôlego
  remedio: { goles: 3, dura: 4.6, cai: .9, tam: .36, cor: '#9fd45e' }, // a folha fervida no pouso: quantos goles dá, quantos segundos leva, quando o pedaço cai no pote, o tamanho do pote e a cor dos goles na tela
  descanso: 2.2, perigoPerto: 14,              // segundos descansando; com mascarado alerta mais perto que isso, não dá
  canta: 16,                                   // o preço de bater: o cobre canta, e quem tá mais perto que isso vem ver
  some: [1.3, .7],                                   // mascarado apagado: depois de quantos segundos caído ele começa a sumir, e em quanto tempo some
  mica: { alcance: 9, abertura: .75, de: 0, tonto: 2.2, tontoChefe: 1.3, recarga: 1.4, denuncia: 20 }, // de: a partir de que ponto do aviso ela funciona
  pinhao: { quantos: 5, voo: .7, de: 5, ate: 15, ouvem: 13 },
  treino: { chama: 60, golpes: 3, fala: 2.8, respiro: .9, teima: 4, piso: 40, raio: 2.5, preparo: 1.25, dano: 14, aberto: 2.4, desiste: 120 }, // o pião do Ferreiro, de dia: o brilho do lampião dele, quantos golpes na 1ª etapa, quanto dura a fala do Ferreiro na virada, a folga antes de o pião girar, quantas teimosias do golpe comum apagam na 3ª, o piso da sua vida (ninguém cai no treino), o círculo do saco de areia e depois de quantos segundos o Ferreiro te libera
  pouso: { catar: 3.2, raio: 5.5, clareira: 4 },                        // dentro dele nenhum mascarado entra nem te vê

  // ---------- os mascarados: a "vida" é a chama do lampião ----------
  // tam: o tamanho do corpo. 1 dá 2,07 m do chão à ponta da orelha da máscara, com o olho a 1,81 (o seu fica a 1,62). (o Juan) "eles estão gigantescos": agora é tamanho de gente
  batedor: { nome: 'Batedor', tam: .9, chama: 40, raio: .45, vel: 1, alcance: 4.3,
    golpe: { marca: 'faixa', preparo: .8, mira: .62, dura: .4, salto: 5.4, meia: .8, recupera: 1.3, dano: 24 },
    ...MASCARADO.batedor },                    // quem é e o que a tela diz quando ele te derruba: falas.js
  trancado: { nome: 'Trançado', tam: .98, chama: 64, raio: .52, vel: .72, alcance: 2.7, pesado: true,
    guarda: 1.75,                              // meio-ângulo, na frente dele, em que o escudo segura o corta-pavio
    golpe: { marca: 'circulo', preparo: 1, mira: .7, dura: .14, frente: 1.7, raio: 1.85, recupera: 1.7, dano: 30 },
    ...MASCARADO.trancado },
  breu: { nome: 'Lança-breu', tam: .84, chama: 36, raio: .42, vel: .9, alcance: 12, longe: 7.5, perto: 4.2,
    golpe: { marca: 'bola', preparo: .95, mira: .9, dura: .12, recupera: 1.4, dano: 20, bola: 8.5, raio: .7, volta: 17, danoVolta: 40 },
    ...MASCARADO.breu },
  // ---------- o chefão: duas chamas (vidro inteiro, depois vidro quebrado) ----------
  chefe: { nome: 'O Acendedor', tam: 1.1, raio: .8, chamas: [300, 340], vel: [2.4, 3.3],
    acorda: 1.6, retoma: 3.6, beira: 1.7,      // quantos metros pra dentro da roda de fogo você pisa até ele acordar (e depois de uma queda, quando você já acorda na beira); a que distância do fogo você recomeça
    fogo: { alto: 1.25, corre: 1.3, some: 1.6, para: .55 }, // a roda de breu: altura da chama, segundos pra dar a volta e pra morrer, e de quão perto ela te segura
    pausa: [[.6, 1.1], [.3, .7]],              // respiro entre um golpe e outro, em cada fase
    pressa: .88,                               // na fase 2 o aviso dura isso do tempo normal
    preso: 2,                                  // o sopro segura ele só isso: a raiz arrebenta
    varrida: { marca: 'leque', preparo: 1, mira: .75, dura: .16, raio: 4.4, meia: 1.15, recupera: 1.25, dano: 28 },
    batida: { marca: 'circulo', preparo: 1.2, mira: 0, dura: .16, raio: 3.4, recupera: 1.7, dano: 34 },
    bote: { marca: 'faixa', preparo: .95, mira: .65, dura: .45, salto: 8.5, meia: 1.25, recupera: 1.5, dano: 30, segundo: .6 },
    anel: { marca: 'onda', preparo: 1.15, mira: 0, de: 1.6, velocidade: 8, ate: 15, larg: .55, pulo: .3, recupera: 1.5, dano: 26 },
    breu: { marca: 'bola', preparo: .85, mira: .9, intervalo: .6, vezes: 3, alcance: 13, raio: .7, bola: 9, volta: 17, danoVolta: 26, recupera: 1.2, dano: 20 },
    fraqueja: .12, ate: 3 },                   // cada vez que ele te derruba, o seu golpe vale isso a mais contra ele (até três vezes)
};
const QUEM = ['trancado', 'batedor', 'breu'];   // o tipo de cada um dos três, na ordem dos postos
const NA_LUTA = new Set(['avisa', 'golpe', 'recupera', 'tonto', 'apagado']), SOSSEGADO = new Set(['ronda', 'trava', 'procura', 'fareja', 'ouve', 'olha', 'cheira']);
const V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, $ = (i) => document.getElementById(i);

export function criarLuta(c) {
  const { cena, cam, tx, mundo, j, P, N, cacs, dica, lembrar, av, noDedo, impacto, segura, lembrancas, rumoDe, giro, dist, empurra, vai, atras, longeDeTudo } = c;
  const M = criarMarcas(cena, tx), B = LUTA, { S } = lembrancas; // S: os números já com as lembranças que você escolheu
  const L = { vida: B.vida, folego: B.folego, espera: 0, goles: 0, bateT: -1, desvT: -1, bebeT: -1, descT: -1, ferT: -1, ferveu: false, rem: 0, folgaT: 0, dor: 0, sel: 0, tem: ['sopro'], pinhoes: 0, micaT: 0, ensinou: {}, causa: null, ex: 0, ez: 0, emp: 0, combo: 0, pausaCombo: 0,
    carga: 0, pronto: false, forte: false, dobro: 0, raspouT: 0, avT: 0, alvo: null, alvoT: 0, dex: 0, dez: 0 }; // carga: há quanto tempo segura o golpe forte. dobro: segundos em que o próximo golpe vale mais. dex, dez: de onde saiu o último desvio
  const SOLTA = { bateT: -1, desvT: -1, bebeT: -1, descT: -1, ferT: -1, folgaT: 0, emp: 0, fila: false, carga: 0, pronto: false, forte: false, dobro: 0, raspouT: 0, avT: 0, alvo: null, alvoT: 0 };
  const alvos = [...cacs];                     // quem pode levar golpe (o chefão entra aqui depois)
  const cercas = [];                           // círculos onde mascarado comum não entra
  const JA = ['aviso', 'beber', 'noPouso']; // estes não esperam: o primeiro golpe da noite, a primeira dor e o descanso
  const ensina = (k, t, s = 5) => { if (L.ensinou[k]) return false; if (!JA.includes(k) && $('dica').textContent && j.t - (j.dicaDe ?? -9) < 2.4) return false; /* ainda tem aviso novo na tela: fica pra próxima vez que acontecer */ L.ensinou[k] = 1; dica(t, s); return true; };
  const naVolta = () => j.fase === 'volta', naLuta = () => naVolta() || j.treino === 1; // no treino da vila (treino.js) bater, desviar e apanhar valem como na volta

  // ---------- o pouso: brasa, pote d'água e pinhão no chão. Fica do outro lado da estrada, no meio do caminho ----------
  // fibra trançada pintada no código: tiras passando por cima e por baixo
  let tramaTx = null; const trama = () => { if (tramaTx) return tramaTx; const c = document.createElement('canvas'), n = c.width = c.height = 128, g = c.getContext('2d'), q = 16; g.fillStyle = '#5a4424'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n / q; y++) for (let x = 0; x < n / q; x++) { const deitada = (x + y) % 2 === 0, l = g.createLinearGradient(x * q, y * q, deitada ? x * q : x * q + q, deitada ? y * q + q : y * q); l.addColorStop(0, '#7a5c30'); l.addColorStop(.5, '#e2c088'); l.addColorStop(1, '#8a6a3a'); g.fillStyle = l; g.fillRect(x * q + 1, y * q + 1, q - 2, q - 2); }
    tramaTx = new T.CanvasTexture(c); tramaTx.wrapS = tramaTx.wrapT = T.RepeatWrapping; tramaTx.repeat.set(3.5, 2); tramaTx.colorSpace = T.SRGBColorSpace; return tramaTx; };
  const POUSO = longeDeTudo(curva(-36) - 8.5, -36, 1.6); POUSO.y = altura(POUSO.x, POUSO.z); cercas.push({ x: POUSO.x, z: POUSO.z, r: B.pouso.raio, on: () => true });
  const pinhaoNoChao = V(POUSO.x + 1.7, POUSO.y, POUSO.z - 1.1);
  { const g = new T.Group(); g.position.copy(POUSO); cena.add(g); const junta = (l, m) => { const o = new T.Mesh(T.mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const pedras = [], brasas = [], pin = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, p = new T.DodecahedronGeometry(.2 + (i % 3) * .04); p.scale(1, .7, 1); p.rotateY(i); p.translate(Math.cos(a) * .62, .1, Math.sin(a) * .62); pedras.push(p); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i), p = new T.DodecahedronGeometry(.06); p.translate(Math.cos(a) * r, .08 + (i % 3) * .02, Math.sin(a) * r); brasas.push(p); }
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .12 * Math.sqrt(i), p = new T.SphereGeometry(.05, 6, 5); p.scale(.6, .6, 1.5); p.rotateY(i * 1.7); p.translate(1.7 + Math.cos(a) * r, .04, -1.1 + Math.sin(a) * r); pin.push(p); }
    junta(pedras, mundo.mat.pedra); junta(brasas, new T.MeshStandardMaterial({ color: 0x2a1610, roughness: 1, emissive: 0xff4a14, emissiveIntensity: .85 })).castShadow = false; junta(pin, new T.MeshStandardMaterial({ color: 0x7a4a26, roughness: .8, emissive: 0x2a1608 }));
    // o pote d'água de quem cuida do lugar
    const pote = new T.Mesh(new T.LatheGeometry([[0, 0], [.16, .01], [.25, .16], [.27, .3], [.2, .44], [.15, .5], [.18, .55]].map(([x, y]) => new T.Vector2(x, y)), 18), Object.assign(mundo.mat.cer.clone(), { side: T.DoubleSide })); pote.position.set(-1.3, 0, .6); pote.castShadow = true; g.add(pote);
    const h = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xff8a3a, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .4 })); h.position.y = .35; h.scale.setScalar(1.9); g.add(h); POUSO.halo = h;
    // o clarão da brasa no chão (um disco só; nenhuma luz de verdade a mais)
    const gc = new T.PlaneGeometry(7, 7, 10, 10).rotateX(-Math.PI / 2), pc = gc.attributes.position; for (let i = 0; i < pc.count; i++) pc.setY(i, altura(POUSO.x + pc.getX(i), POUSO.z + pc.getZ(i)) - POUSO.y + .07); // deita no relevo, como as marcas
    const chao = new T.Mesh(gc, new T.MeshBasicMaterial({ map: tx.brilho, color: 0xff7a30, transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false, fog: false })); g.add(chao);
    mundo.solidos.push([POUSO.x, POUSO.z, .7]); }
  // abre a clareira do pouso: some com o mato rasteiro dali (capim, samambaia, folha grande), sem mexer nas árvores nem no desenho do mapa
  { const m = new T.Matrix4(), R = B.pouso.clareira; cena.traverse((o) => { if (!o.isInstancedMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const alt = o.geometry.boundingBox.max.y; let mudou = false;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const e = m.elements; if (Math.hypot(e[12] - POUSO.x, e[14] - POUSO.z) < R && alt * Math.hypot(e[4], e[5], e[6]) < 2.4) { m.makeScale(0, 0, 0); o.setMatrixAt(i, m); mudou = true; } } if (mudou) o.instanceMatrix.needsUpdate = true; }); }
  // (o Juan) "antes de lutar com o chefão eu tenho que fazer um medicamento e deixar um pouquinho pra minha avó", "não a arma contra o chefão, só um remédio, uma cura":
  // no pouso você ferve um pedaço da folha na moringa. Cada gole cura tudo, e é um gole a menos pra vó
  const pote = new T.Group(); pote.position.set(POUSO.x, POUSO.y + .13, POUSO.z); pote.visible = false; cena.add(pote);
  const pedaco = fazFolha(), vapor = Array.from({ length: 7 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: c.poeiraT, color: 0xb9c9b0, transparent: true, depthWrite: false, fog: false, opacity: 0 })); pote.add(s); return s; });
  { const m = Object.assign(mundo.mat.cer.clone(), { side: T.DoubleSide }), q = B.remedio.tam, p = new T.Mesh(new T.LatheGeometry([[0, 0], [.3, .02], [.46, .22], [.48, .42], [.38, .62], [.3, .7], [.36, .8]].map(([x, y]) => new T.Vector2(x * q, y * q)), 20), m); p.castShadow = true; pote.add(p); const agua = new T.Mesh(new T.CircleGeometry(.36 * q, 18).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x3f5a22, roughness: .25, emissive: 0x1c3008 })); agua.position.y = .6 * q; pote.add(agua, pedaco); pedaco.scale.setScalar(.62); }
  function ferve(dt) { const R_ = B.remedio, u = (L.ferT += dt), k = Math.min(1, dt * 4), dx = P.x - POUSO.x, dz = P.z - POUSO.z, d = Math.hypot(dx, dz) || 1; pote.visible = true; P.trava = Math.max(P.trava, .1);
    { const q = mix(d, 1.35, k * .5), quer = Math.atan2(dx, dz); P.x = POUSO.x + dx / d * q; P.z = POUSO.z + dz / d * q; P.yaw += giro(P.yaw, quer) * k; P.pitch = mix(P.pitch, -.62, k); P.sentado = 1.2; }
    const cai = lim((u - R_.cai) / .5, 0, 1); pedaco.visible = u < R_.cai + 1.3; pedaco.position.y = mix(1.05, .62 * R_.tam, cai * cai); pedaco.rotation.set(cai * 1.45, u * 1.4, .2); if (cai >= 1 && !L.caiu) { L.caiu = true; som.folhagem(); }
    const f = lim((u - R_.cai - .5) / 1.6, 0, 1); vapor.forEach((s, i) => { const t = (u * .55 + i / vapor.length) % 1; s.position.set(Math.sin(i * 2.4 + u) * .05, .28 + t * .8, Math.cos(i * 1.9 + u) * .05); s.scale.setScalar(.12 + t * .42); s.material.opacity = f * .34 * Math.sin(t * Math.PI); }); L.bolha = (L.bolha || 0) - dt; if (f > .1 && L.bolha < 0) { L.bolha = .3 - f * .16; som.borbulha(f); }
    if (u >= R_.dura) { L.ferT = -1; P.sentado = 0; pote.visible = false; L.ferveu = true; L.rem = L.goles = R_.goles; j.bebeuRem = 0; j.ferveu = 1; j.ultima = POUSO; som.gole(); dica(av('ferveuPouso'), 7); } }
  const noPouso = () => dist(P, POUSO) < B.pouso.raio, paz = () => naVolta() && cercas.some((q) => q.on() && dist(P, q) < q.r); // paz: você tá num chão onde mascarado comum não entra (o pouso, ou o terreiro velho com a roda de fogo acesa)

  // ---------- o corta-pavio na mão esquerda: a lâmina de cobre do Ferreiro, o olho de quartzo e a mão que segura (tudo em arma.js) ----------
  // (ideia da IA, sem o sim do Juan) ele corta pavio, não gente: lampião de pavio cortado apaga. E o cobre canta quando bate, por isso bater chama quem tá perto.
  const lamina = criarArma({ cam, mats: c.mats, A: B.arma }), armaP = B.arma.parada.slice();
  // a pose da arma num ponto do golpe: passa pelos quadros do quadro LUTA.arma.golpes em curva, sem parar em cada um (só no começo e no fim, que são a pose parada)
  const poseDe = (quadros, u, ini) => { const R = B.arma.parada, K = [[0, ...(ini || R)], ...quadros, [1, ...R]]; let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], h = b[0] - a[0], t = lim((u - a[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t, ant = K[i - 1], dep = K[i + 2], r = [];
    for (let n = 1; n < a.length; n++) { const ma = ant ? (b[n] - ant[n]) / (b[0] - ant[0]) : 0, mb = dep ? (dep[n] - a[n]) / (dep[0] - a[0]) : 0; r.push((2 * t3 - 3 * t2 + 1) * a[n] + (t3 - 2 * t2 + t) * h * ma + (3 * t2 - 2 * t3) * b[n] + (t3 - t2) * h * mb); }
    return r; };
  // bateu no escudo: a lâmina não atravessa, volta pelo caminho de onde veio
  const quicou = (q, t) => { const R = B.arma.parada, a = q[1].slice(1), b = q[0].slice(1), v = B.peso.volta, u = lim(t / v, 0, 1), w = lim((t - v) / (B.bate.dura - B.bate.acerta - v), 0, 1), s = w * w * (3 - 2 * w); return R.map((r, i) => mix(mix(a[i], b[i], 1 - (1 - u) ** 2), r, s)); };
  // a poeira vermelha da estrada quando alguém cai de joelhos
  const poeiras = Array.from({ length: 12 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: c.poeiraT, color: 0x8a4a30, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.t = 9; cena.add(s); return s; }); let iPo = 0;
  function poeira(o, n) { for (let i = 0; i < n; i++) { const s = poeiras[iPo++ % poeiras.length], a = i / n * 6.283 + Math.random(); s.t = 0; s.visible = true; s.vx = Math.cos(a) * (1 + Math.random()); s.vz = Math.sin(a) * (1 + Math.random()); s.position.set(o.x + Math.cos(a) * .2, altura(o.x, o.z) + .12, o.z + Math.sin(a) * .2); } }
  function assenta(dt) { for (const s of poeiras) if (s.visible) { s.t += dt; const u = s.t / .9, f = Math.exp(-s.t * 4); s.position.x += s.vx * f * dt; s.position.z += s.vz * f * dt; s.position.y += dt * .22; s.scale.setScalar(.25 + u * .75); s.material.opacity = .42 * Math.max(0, 1 - u); if (u >= 1) s.visible = false; } }
  // o rastro: a fita de luz que o cobre deixa atrás do golpe. Mora na câmera, igual à lâmina
  const RQ = 30, rPos = new Float32Array(RQ * 9), rCor = new Float32Array(RQ * 9), gR = new T.BufferGeometry(); gR.setAttribute('position', new T.BufferAttribute(rPos, 3)); gR.setAttribute('color', new T.BufferAttribute(rCor, 3));
  { const ix = []; for (let i = 0; i < RQ - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } gR.setIndex(ix); }
  const rastro = new T.Mesh(gR, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.DoubleSide, fog: false })); rastro.frustumCulled = false; rastro.visible = false; rastro.renderOrder = 3; cam.add(rastro);
  const aura = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(...B.arma.aura.cor).multiplyScalar(1.6), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, opacity: 0 })); aura.visible = false; aura.renderOrder = 4; aura.position.set(...B.arma.olho.onde); lamina.lam.add(aura);
  const pts = [], mR = new T.Matrix4(), mL = new T.Matrix4(), eR = new T.Euler(), qR = new T.Quaternion(), um = V(1, 1, 1), vR = V(0, 0, 0);
  function risca(dt, antes, agora, vivo) {
    const A = B.arma.rastro; for (const q of pts) q.t += dt; while (pts.length && pts[0].t > A.dura) pts.shift();
    if (vivo) for (let s = 1; s <= 4; s++) { // entre um quadro e outro a lâmina anda muito: quatro pontos no meio deixam a curva redonda
      const p = antes.map((v, i) => mix(v, agora[i], s / 4)); mR.compose(vR.set(p[0], p[1], p[2]), qR.setFromEuler(eR.set(p[3], p[4], p[5])), um).multiply(mL.makeRotationY(p[6])).scale(um.setScalar(B.arma.tam)); um.setScalar(1);
      pts.push({ t: dt * (1 - s / 4), p: [A.fora, A.fio, A.dentro].flatMap((q) => vR.set(...q).applyMatrix4(mR).toArray()) }); if (pts.length > RQ) pts.shift(); }
    rastro.visible = pts.length > 1; if (!rastro.visible) return; const [cr, cg, cb] = L.forte ? A.forte : A.cor, luz = j.fase === 'vila' ? A.dia : 1;
    for (let i = 0; i < RQ; i++) { const q = pts[Math.min(i, pts.length - 1)], k = luz * Math.max(0, 1 - q.t / A.dura) ** 1.6; rPos.set(q.p, i * 9); rCor.set([0, 0, 0, cr * k, cg * k, cb * k, 0, 0, 0], i * 9); }
    gR.attributes.position.needsUpdate = gR.attributes.color.needsUpdate = true;
  }
  const clarao = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(3, 2.3, 1.1), blending: T.AdditiveBlending, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); clarao.position.set(.12, -.1, -.5); clarao.visible = false; cam.add(clarao);
  const semente = new T.Mesh(new T.SphereGeometry(.05, 6, 5), new T.MeshStandardMaterial({ color: 0x7a4a26, emissive: 0x3a2210 })); semente.visible = false; cena.add(semente); let voo = null;

  // ---------- vestir cada mascarado do seu tipo: esqueleto e movimento são os mesmos; mudam o corpo, o tamanho e o que ele carrega ----------
  const corAviso = new T.Color(0xff3a1a), quente = new T.Color(0xffd890); // lampião de mascarado nunca pisca branco: luz branca, nesse mundo, é outra coisa
  function vestir(k, nome) {
    const D = B[nome]; Object.assign(k, { tipo: D, tam: D.tam, chama: D.chama, apagado: false, sumiu: false, fumo: 0, av: 0, incl: 0, emp: 0, pausa: 0, pisca: 0, foge: 0 }); k.o.scale.setScalar(D.tam);
    k.levar = (dano, volta, forte) => levar(k, dano, volta, forte); carregarRoupa(nome).then((r) => k.veste?.(r)); // o corpo de cada um: cesto, barro ou o couro do Batedor
    const lamp = k.halo.parent, vidro = lamp.children.find((o) => o.isMesh && o.material.isMeshBasicMaterial); if (vidro) { vidro.material = vidro.material.clone(); k.vidro = vidro; }
    if (nome === 'trancado') { // escudo de fibra trançada no braço esquerdo: abaulado, com aro e umbigo de cobre, e pequeno o bastante pra deixar a máscara e o lampião à vista
      const e = new T.Group(), fibra = new T.MeshStandardMaterial({ map: trama(), color: 0xc9a468, roughness: .95, side: T.DoubleSide, emissive: 0x5a4420, emissiveIntensity: .8 }); fibra.emissiveMap = fibra.map;
      const calota = new T.SphereGeometry(.62, 22, 8, 0, 6.2832, 0, .62).rotateX(Math.PI / 2).translate(0, 0, -.5), aro = new T.TorusGeometry(.36, .024, 6, 30), umbigo = new T.SphereGeometry(.075, 12, 8).scale(1, 1, .55).translate(0, 0, .125);
      const m1 = new T.Mesh(calota, fibra), m2 = new T.Mesh(aro, new T.MeshStandardMaterial({ color: 0x6a4a2a, roughness: .9, emissive: 0x1c1208 })), m3 = new T.Mesh(umbigo, new T.MeshStandardMaterial({ color: 0xc87a44, roughness: .35, metalness: .85, emissive: 0x4a2410, emissiveIntensity: .6 }));
      e.add(m1, m2, m3); e.scale.set(.8, 1.12, 1); e.position.set(.17, 1.08, .36); k.b.add(e); k.escudo = e; }
    if (nome === 'breu') { // vara comprida na mão esquerda, com o pote de breu aceso em cima: a luz dele fica acima da cabeça, e é a vara que arremessa a bola
      const v = new T.Mesh(T.mergeGeometries([new T.CylinderGeometry(.026, .036, 2.95, 7).translate(0, .6, 0), new T.CylinderGeometry(.12, .07, .17, 10).translate(0, 2.13, 0), new T.TorusGeometry(.04, .012, 5, 10).rotateX(Math.PI / 2).translate(0, .05, 0)]), mundo.mat.madeira); v.position.set(.42, .85, .12); v.castShadow = false; k.o.add(v); k.vara = v; k.maoE = k.osso ? k.osso('L_Hand') : null;
      const f = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffc85a, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .9 })); f.position.set(0, 2.28, 0); v.add(f); k.fogo = f; }
  }
  cacs.forEach((k, i) => vestir(k, QUEM[i]));
  function acender(k) { k.apagado = false; k.sumiu = false; k.fumo = 0; k.o.scale.setScalar(k.tam); k.chama = k.tipo.chama; k.pose = null; k.av = 0; k.emp = 0; k.pausa = 0; if (k.marca) { k.marca.soltar(); k.marca = null; } if (k.vidro) k.vidro.material.color.set(0xfff1c4); k.lamp?.acende(true); }

  // ---------- você ----------
  const gastar = (q) => { L.folego = Math.max(0, L.folego - q); L.espera = B.folegoEspera; };
  const sair = () => { if (P.esc) { som.folhagem(); P.esc = false; } P.parado = -.3; };
  const ocupado = () => L.bebeT >= 0 || L.descT >= 0 || L.ferT >= 0 || P.trava > 0 || j.puxa > 0;
  const golpe = () => L.forte ? B.forte : B.bate;
  function bater() { if (c.pulaVisao()) return false;
    if (!naLuta() || ocupado()) return; if (L.bateT >= 0 || L.desvT >= 0) { L.fila = true; return; } if (L.folego < 5) { som.nao(); return; }
    sair(); L.bateT = 0; L.quica = 0; L.feito = L.forte = L.pronto = false; L.carga = 0; L.lance = L.combo % 3; L.combo++; gastar(B.bate.custo); som.golpe(L.lance); avanca(B.bate.alcance);
  }
  // soltou o botão com a lâmina armada
  function soltaForte() { L.carga = 0; L.pronto = L.fila = false; if (L.folego < 5) { som.nao(); return; } sair(); L.bateT = 0; L.quica = 0; L.feito = false; L.forte = true; L.lance = 2; L.combo = 0; gastar(B.forte.custo); som.forte(); avanca(B.forte.alcance); }
  // o passo que falta pra alcançar quem tá quase perto. Andando pra trás, ele não puxa
  function avanca(alcance) {
    const A = B.avanca; let q = null, dq = alcance - .3 + A.ate; for (const k of alvos) { if (k.apagado || !k.o.visible) continue; const o = k.o.position, d = dist(o, P) - k.tipo.raio; if (d < dq && Math.abs(rumoDe(o)) < A.abertura) { q = k; dq = d; } }
    if (!q || dq < A.fica) return; const o = q.o.position, d = dist(o, P) || 1; L.avx = (o.x - P.x) / d; L.avz = (o.z - P.z) / d; if ((P.vx || 0) * L.avx + (P.vz || 0) * L.avz < -.5) return; L.avT = A.dura; L.avv = Math.min(A.ate, dq - A.fica) / A.dura;
  }
  function acertar() {
    const G = golpe(), dano = (L.forte ? G.dano : G.dano[L.lance]) * S.forca() * (L.dobro > 0 ? B.raspa.vale : 1); let melhor = null;
    for (const k of alvos) { if (k.apagado || !k.o.visible) continue; const o = k.o.position, d = dist(o, P) - k.tipo.raio; if (d > G.alcance - .3) continue; if (Math.abs(rumoDe(o)) > G.abertura && d > .3) continue; const r = k.levar(dano, false, L.forte); if (r !== 'nada' && (!melhor || melhor[1] === 'guarda')) melhor = [k, r]; }
    if (!melhor) return; L.quica = 0; const [k, r] = melhor, o = k.o.position, y = o.y + 1.1 * k.tam, lado = [1, -1, 0][L.lance]; if (r === 'guarda') { L.quica = 1; som.guarda(); impacto.bate('guarda', -lado, 0); M.faisca(4, o.x, y, o.z, 1.5); return; }
    // o peso da pancada: congela um instante, a câmera vai junto com a lâmina e a faísca diz o tamanho
    const caiu = r === 'apagou', forte = L.forte || L.dobro > 0; L.dobro = 0; som.acerto(L.lance, caiu); if (r === 'quebrou') som.quebra(); M.faisca(caiu ? 24 : r === 'quebrou' ? 20 : forte ? 14 : 7, o.x, y, o.z, caiu ? 4.4 : forte ? 3.8 : 2.6);
    if (!(caiu && k.chefe)) { impacto.bate(caiu ? 'apaga' : r === 'quebrou' ? 'quebra' : forte ? 'forte' : L.lance === 2 ? 'terceiro' : 'bate', lado, L.lance === 2 ? .9 : .15); if (caiu) impacto.devagar('lentoApaga'); }
    L.alvo = k; L.alvoT = caiu ? .5 : 4; if (forte) try { navigator.vibrate?.(35); } catch {}
  }
  // rebater: a bola de breu que chega durante o golpe volta pro dono
  function rebater() { for (const b of M.bolas) if (b.viva && !b.volta && Math.hypot(b.x - P.x, b.z - P.z) < B.bate.rebateAlcance && Math.abs(rumoDe(b)) < 1.2) { const o = b.dono.o.position, d = Math.hypot(o.x - b.x, o.z - b.z) || 1, v = b.voltaV || b.dono.tipo.golpe?.volta || 17; b.volta = true; b.vx = (o.x - b.x) / d * v; b.vz = (o.z - b.z) / d * v; b.t = 0; b.h.material.color.set(0xfff1c4); som.rebate(); impacto.bate('rebate', 0, .2); M.faisca(9, b.x, altura(b.x, b.z) + b.y, b.z, 2.4); ensina('rebateu', av('voltou'), 2); } }
  function desviar(mx, mz) {
    if (!naLuta() || L.desvT >= 0 || L.bebeT >= 0 || P.trava > 0 || P.alto > 0) return false; if (L.folego < 5) { som.nao(); return true; }
    const m = Math.hypot(mx, mz) || 1, s = Math.sin(P.yaw), k = Math.cos(P.yaw); mx /= m; mz /= m; L.ddx = mx * k + mz * s; L.ddz = -mx * s + mz * k;
    sair(); L.dex = P.x; L.dez = P.z; L.desvT = 0; L.bateT = -1; L.fila = L.forte = false; L.descT = -1; L.avT = 0; gastar(B.desvio.custo); P.ruido = .4; som.desvio(); return true;
  }
  // desviou no último instante: o tempo atrasa, o fôlego volta e o próximo golpe vale o dobro
  const janela = () => B.raspa.janela + S.raspa();
  function raspou() { if (L.raspouT > 0) return; L.raspouT = .6; L.dobro = B.raspa.dura; L.folego = Math.min(B.folego, L.folego + B.raspa.folego); j.raspou = (j.raspou || 0) + 1; som.raspou(); impacto.bate('raspa'); impacto.devagar('lentoRaspa'); ensina('raspou', av('raspou'), 3.5); }
  // o golpe caiu e você já tinha saído da marca: também é raspando, se o desvio começou dentro dela e em cima da hora
  function quase(m) { const r = L.desvT >= 0 && L.desvT < janela() && dentro(m, L.dex, L.dez); if (r) raspou(); return r; }
  // quem te acertou, com quanto e por quê. Devolve o que aconteceu
  function ferir(q, k, causa) {
    if (!naLuta()) return 'nada'; if (L.desvT >= 0 && L.desvT < B.desvio.livre) { if (L.desvT < janela()) raspou(); return 'desviou'; } if (L.folgaT > 0) return 'folga';
    const o = k.o.position, d = dist(o, P) || 1; L.vida -= q; L.folgaT = B.folga; L.dor = 1; L.bebeT = -1; L.descT = -1; L.carga = 0; L.pronto = false; L.dobro = 0; L.ex = (P.x - o.x) / d; L.ez = (P.z - o.z) / d; L.emp = 6; impacto.bate('dor', -Math.sin(rumoDe(o)), -.7); sair(); som.dano(); c.ladoDe(o, 0, 1, true); try { navigator.vibrate?.(60); } catch {}
    if (j.treino === 1) { L.vida = Math.max(L.vida, B.treino.piso); return 'acertou'; }
    if (L.vida <= 0) { L.vida = 0; L.causa = causa; M.limpar(); c.pego(k); dica(causa[0]); document.body.classList.add('caiu'); } // no escuro da queda, a tela já diz o que te pegou
    else if (L.goles > 0) ensina('beber', av('beber'), 3.5);
    return 'acertou';
  }
  const calmo = () => !alvos.some((k) => !k.apagado && k.o.visible && dist(k.o.position, P) < B.perigoPerto && (k.sus > .3 || !SOSSEGADO.has(k.est) && k.est !== 'posto'));
  // o E: descansar na moita ou no pouso, catar pinhão, beber
  function acaoE() { if (!naVolta() || L.ferT >= 0 || j.visao) return ''; if (noPouso() && !L.ferveu && !j.so) return 'ferver um pedaço da folha'; if (noPouso() && dist(P, pinhaoNoChao) < B.pouso.catar && L.pinhoes < B.pinhao.quantos) return 'catar pinhão'; if (P.esc || noPouso()) return L.descT >= 0 ? '' : 'descansar'; return L.goles > 0 && L.vida < S.vida(B.vida) && L.bebeT < 0 ? L.rem ? `beber do remédio da vó (${L.goles})` : `beber da moringa (${L.goles})` : ''; }
  function usar() {
    if (!naVolta()) return false; const a = acaoE(); if (ocupado()) return true;
    if (a === 'ferver um pedaço da folha') { if (!calmo()) { som.nao(); dica(av('alerta'), 2.5); return true; } P.esc = false; L.ferT = 0; L.caiu = false; som.pegar(); dica(av('ferve'), B.remedio.dura - .2); return true; }
    if (a === 'catar pinhão') { L.pinhoes = B.pinhao.quantos; if (!L.tem.includes('pinhao')) L.tem.push('pinhao'); L.sel = L.tem.indexOf('pinhao'); som.pegar(); dica(av('pinhao'), 6); return true; }
    if (a === 'descansar') { if (!calmo()) { som.nao(); dica(av('alerta'), 2.5); return true; } L.descT = 0; if (noPouso() && !P.esc) j.ultima = POUSO; dica(av('descansa')); return true; }
    if (a) { L.bebeT = 0; L.bebeu = false; return true; }
    if (L.vida < S.vida(B.vida) && !L.goles) { som.nao(); dica(av('secou'), 2.5); return true; } return false;
  }
  function enche() { L.vida = S.vida(B.vida); L.goles = L.rem || S.goles(B.moringa.goles); /* com remédio na moringa não cabe água */ L.folego = B.folego; if (L.tem.includes('pinhao')) L.pinhoes = B.pinhao.quantos; }
  // aoDescansar devolve true quando abriu a escolha da lembrança: aí o aviso espera a escolha
  function descansou() { enche(); const n = cacs.filter((k) => k.apagado).length; c.espalha(false, (k) => k.apagado); for (const k of cacs) if (k.apagado) acender(k); som.descanso(); if (!c.aoDescansar?.()) dica(av(n ? 'descansou2' : 'descansou'), 4); else if (n) lembrar('acenderam', av('descansou2'), 4.5, 14); }

  // ---------- ferramentas e poder: a rodinha troca, o botão direito usa ----------
  const NOME = { sopro: 'Sopro', mica: 'Mica', pinhao: 'Pinhão' };
  function troca(d) { if (!naVolta() || L.tem.length < 2) return; L.sel = (L.sel + (d > 0 ? 1 : -1) + L.tem.length) % L.tem.length; som.troca(); j.rot = ''; }
  function poder() { if (!naVolta()) return c.soprar(); const t = L.tem[L.sel]; if (t === 'sopro') return c.soprar(); if (ocupado()) return; t === 'mica' ? micar() : jogar(); }
  // a mica devolve a luz do lampião na cara de quem tá avisando: cega, e o golpe não sai. Mas ela pisca longe
  function micar() {
    if (L.micaT > 0) return; L.micaT = B.mica.recarga; c.usouNaMao('mica'); sair(); clarao.visible = true; clarao.k = 1; let n = 0;
    for (const k of alvos) { if (k.apagado || !k.o.visible) continue; const o = k.o.position, d = dist(o, P); if (d < B.mica.alcance && Math.abs(rumoDe(o)) < B.mica.abertura && k.est === 'avisa' && k.t > k.golpeAgora.preparo * B.mica.de) { k.cegar(); n++; M.faisca(8, o.x, o.y + 1.5 * k.tam, o.z, 2); } }
    som.mica(n > 0); if (n) ensina('cegou', av('cegou'), 3); else { for (const k of cacs) if (!k.apagado && SOSSEGADO.has(k.est) && dist(k.o.position, P) < B.mica.denuncia && j.fase === 'volta') Object.assign(k, { est: 'ouve', visto: longeDeTudo(P.x, P.z, .5), e: 0 }); ensina('micaErrou', av('micaErrou'), 4.5); }
  }
  function jogar() {
    if (voo) return; if (L.pinhoes < 1) { som.nao(); dica(av('semPinhao'), 2.5); return; } L.pinhoes--; c.usouNaMao('pinhao'); j.rot = ''; sair();
    const al = lim(mix(B.pinhao.de, B.pinhao.ate, (P.pitch + .5) / .9), B.pinhao.de, B.pinhao.ate), ate = longeDeTudo(P.x - Math.sin(P.yaw) * al, P.z - Math.cos(P.yaw) * al, .3); voo = { t: 0, de: V(P.x, cam.position.y - .2, P.z), ate }; ate.y = altura(ate.x, ate.z); semente.visible = true; som.desvio();
  }
  function caiu(p) { som.toc(dist(p, P), lim(Math.sin(rumoDe(p)), -.9, .9)); M.faisca(3, p.x, p.y + .1, p.z, 1); let n = 0; for (const k of cacs) if (!k.apagado && SOSSEGADO.has(k.est) && k.est !== 'olha' && k.est !== 'cheira' && dist(k.o.position, p) < B.pinhao.ouvem) { Object.assign(k, { est: 'ouve', visto: V(p.x, 0, p.z), e: 0 }); n++; } if (n) ensina('ouviram', av('ouviram'), 3.5); }

  // ---------- os mascarados ----------
  // o cobre canta: quem tá sossegado por perto vem ver. É o preço de bater
  function cantar(de, raio = B.canta) { for (const k of cacs) if (!k.apagado && k !== de && SOSSEGADO.has(k.est) && dist(k.o.position, P) < raio) Object.assign(k, { est: 'ouve', visto: longeDeTudo(P.x, P.z, .5), e: 0 }); }
  function levar(k, dano, volta = false, forte = false) {
    if (k.apagado) return 'nada'; const D = k.tipo, o = k.o.position, surpresa = SOSSEGADO.has(k.est), aberto = ['recupera', 'preso', 'tonto'].includes(k.est);
    const tapa = D.guarda && !volta && !aberto && !surpresa && k.est !== 'golpe' && !(k.est === 'avisa' && k.t > D.golpe.preparo * .5) && Math.abs(giro(k.ang, atras(k))) < D.guarda;
    { const d = dist(o, P) || 1; k.ex = (o.x - P.x) / d; k.ez = (o.z - P.z) / d; k.lance_ = [-1, 1, -1][L.lance || 0]; }
    if (tapa && !forte) { k.pisca = .7; k.emp = B.peso.escudo; ensina('guarda', av('guarda'), 5); return 'guarda'; }
    k.chama -= dano * (tapa ? B.forte.meio : surpresa ? B.bate.surpresa : aberto ? B.bate.aberto : 1); k.pisca = forte ? 1.7 : 1; k.emp = (D.pesado ? B.peso.pesado : B.peso.comum) * (forte ? B.peso.forte : 1);
    if (k.chama <= 0) { k.emp = B.peso.queda * (D.pesado ? .7 : 1) * (forte ? 1.25 : 1); apagar(k); return 'apagou'; }
    if (tapa) { cegar(k); k.tontoAte = B.forte.quebra; ensina('quebrou', av('quebrou'), 3); return 'quebrou'; }
    if (forte && k.est === 'avisa' && !D.pesado) { cegar(k); k.tontoAte = B.forte.tranco; }
    if (surpresa) { Object.assign(k, { est: 'corre', visto: V(P.x, 0, P.z), e: 0, sus: 1, pausa: .5 }); som.viu(); }
    cantar(k); return 'acertou';
  }
  // lampião apagado: ele ajoelha no escuro e só olha. Ninguém morre
  function apagar(k) { k.apagado = true; k.chama = 0; k.est = 'apagado'; k.t = 0; k.sus = 0; k.pose = 'apagado'; if (k.marca) { k.marca.soltar(); k.marca = null; } if (k.vidro) k.vidro.material.color.set(0x3a2a1c); k.lamp?.acende(false); j.apagou = (j.apagou || 0) + 1; som.apagou(); cantar(k, 30); lembrancas.solta(k.o.position, k.deu ? LEMBRA.denovo : LEMBRA.lampiao, 1.1 * k.tam); k.deu = 1; ensina('apagou', av('apagou'), 5); }
  function cegar(k) { k.est = 'tonto'; k.t = 0; k.pose = 'tonto'; k.tontoAte = 0; if (k.marca) { k.marca.soltar(); k.marca = null; } }
  for (const k of cacs) k.cegar = () => cegar(k);
  function comecar(k, d) {
    const G = k.tipo.golpe; k.est = 'avisa'; k.t = 0; k.feito = false; k.pose = 'aviso'; k.vem = G.marca === 'faixa' ? 'bote' : G.marca === 'bola' ? 'lancar' : 'batida'; k.golpeAgora = G; k.marca = M.marca(G.marca === 'bola' ? 'faixa' : G.marca, G.marca === 'bola' ? 0xffb03a : 0xff6a2a); som.aviso(G.preparo, lim(Math.sin(rumoDe(k.o.position)), -.9, .9));
    if (!L.ensinou.aviso) { impacto.devagar('lentoAviso', G.preparo * .9); ensina('aviso', av('golpe'), 6); } // o primeiro aviso da noite passa em câmera lenta
    else if (L.tem.includes('mica') && j.apagou > 0 && ensina('mica', av('usaMica'), 6)) j.avisou.mica = 1;
  }
  function poeMarca(k) {
    const D = k.tipo, G = D.golpe, o = k.o.position, fx = Math.sin(k.ang), fz = Math.cos(k.ang), m = k.marca; if (!m) return; m.u.prog.value = Math.min(1, k.t / G.preparo);
    if (G.marca === 'faixa') { const q = (G.salto + D.raio) / 2; m.por(o.x + fx * q, o.z + fz * q, k.ang, G.meia, q); }
    else if (G.marca === 'circulo') m.por(o.x + fx * G.frente, o.z + fz * G.frente, k.ang, G.raio, G.raio);
    else if (G.marca === 'bola') { const q = D.alcance / 2; m.por(o.x + fx * (q + .5), o.z + fz * (q + .5), k.ang, G.raio, q); m.u.alfa.value = .55; }
  }
  // chamado quando ele tá correndo atrás de você: devolve um número se a luta cuidou do passo dele
  function persegue(k, dt, d, q) {
    const D = k.tipo, o = k.o.position; if (!D || paz()) return undefined; const al = atras(k), mira = () => { k.ang += giro(k.ang, al) * Math.min(1, dt * 7); return Math.abs(giro(k.ang, al)) < .3 && k.pausa <= 0 && (L.ensinou.aviso || j.t - (j.viuDe ?? -9) > B.leitura); };
    if (D.longe) { // o lança-breu foge de perto e atira de longe
      if (q && d < D.perto && k.foge < 1.6) { k.foge += dt; vai(k, { x: o.x * 2 - P.x, z: o.z * 2 - P.z }, N.corre * D.vel, dt); return 99; } if (d > D.perto + 1) k.foge = Math.max(0, k.foge - dt);
      if (q && d < D.alcance && (d > D.perto || k.foge >= 1.6)) { if (mira()) comecar(k, d); return 99; } return undefined;
    }
    if (d < D.alcance && (q || k.e < .5)) { if (mira()) comecar(k, d); else if (d > D.alcance * .6) vai(k, P, N.corre * D.vel * .5, dt); return 99; }
    return undefined;
  }
  // os estados de luta. Devolve true se cuidou dele neste quadro
  function pensa(k, dt, d) {
    if (!NA_LUTA.has(k.est)) return false; k.t += dt; const D = k.tipo, G = D.golpe, o = k.o.position, fx = Math.sin(k.ang), fz = Math.cos(k.ang);
    if (k.est === 'apagado') { k.abaixa = 1; k.ang += giro(k.ang, atras(k)) * Math.min(1, dt * 1.1); /* (pedido do Juan) "eles deveriam sumir, pra não sobrar corpo": sem lampião, ele cai, solta faísca e some no escuro */
      const u = lim((k.t - B.some[0]) / B.some[1], 0, 1); if (u > 0 && !k.fumo) { k.fumo = 1; M.faisca(22, o.x, o.y + .7, o.z, 2.5); } k.o.scale.setScalar(k.tam * (1 - u * u)); k.sumiu = u >= 1; return true; }
    if (k.est === 'avisa') {
      if (paz()) { k.est = 'procura'; k.e = 0; k.f = 0; k.pose = null; return true; }
      if (k.t < G.preparo * G.mira) k.ang += giro(k.ang, atras(k)) * Math.min(1, dt * 5); poeMarca(k);
      if (d < 18 && k.t > .15) c.ladoDe(o, cacs.indexOf(k), .9, true);
      if (k.t >= G.preparo) { k.est = 'golpe'; k.t = 0; k.feito = false; k.pose = G.marca === 'faixa' ? 'bote' : G.marca === 'bola' ? 'lancar' : 'batida'; som.soltaGolpe(G.marca);
        if (G.marca === 'faixa' && !dentro(k.marca, P.x, P.z)) quase(k.marca);
        if (G.marca === 'bola') { M.bola(o.x + fx * .6, 1.3, o.z + fz * .6, fx * G.bola, fz * G.bola, k, G.dano, G.raio, D.causa); k.marca.soltar(); k.marca = null; ensina('bola', av('bola'), 4); } }
      return true;
    }
    if (k.est === 'golpe') {
      if (G.marca === 'faixa') { const v = G.salto / G.dura, q = { x: o.x + fx * v * dt, z: o.z + fz * v * dt, ang: k.ang }; empurra(q, .34, 7.4); o.x = q.x; o.z = q.z; k.vel = v;
        if (!k.feito && dist(o, P) < D.raio + .65 && dentro(k.marca, P.x, P.z)) { k.feito = true; if (ferir(G.dano, k, D.causa) === 'acertou') k.t = G.dura; } }
      else if (G.marca === 'circulo' && !k.feito && k.t >= G.dura) { k.feito = true; const cx = o.x + fx * G.frente, cz = o.z + fz * G.frente; M.faisca(12, cx, altura(cx, cz) + .15, cz, 4); som.tombo(); if (dist(o, P) < 12) j.susto = Math.max(j.susto || 0, .35); if (dentro(k.marca, P.x, P.z)) ferir(G.dano, k, D.causa); else quase(k.marca); }
      if (k.t >= G.dura) { if (k.marca) { k.marca.soltar(); k.marca = null; } k.est = 'recupera'; k.t = 0; k.pose = 'levantar'; if (G.marca === 'faixa') som.tombo(); }
      return true;
    }
    if (k.est === 'recupera') { k.abaixa = 1; if (k.t > G.recupera) { Object.assign(k, { est: 'corre', e: 0, pausa: .3, pose: null, visto: V(P.x, 0, P.z) }); } return true; }
    if (k.est === 'tonto') { if (k.t > (k.tontoAte || B.mica.tonto)) Object.assign(k, { est: 'corre', e: 0, pausa: .4, pose: null, visto: V(P.x, 0, P.z) }); return true; }
    return false;
  }
  // depois do corpo: o que a luta muda na figura dele (aviso no lampião, escudo, pote de breu, recuo, cercas)
  const vMao = V(0, 0, 0);
  function veste(k, dt, d) {
    const D = k.tipo, o = k.o.position; if (!D) return; const K = (v) => Math.min(1, dt * v);
    if (!NA_LUTA.has(k.est)) { k.pose = null; if (k.marca) { k.marca.soltar(); k.marca = null; } }
    if (k.emp > .1) { const q = { x: o.x + k.ex * k.emp * dt, z: o.z + k.ez * k.emp * dt, ang: k.ang }; empurra(q, .34, 7.4); o.x = q.x; o.z = q.z; k.emp *= Math.exp(-(k.apagado ? B.peso.freioQueda : B.peso.freio) * dt); }
    // os joelhos batem no chão: baque, poeira e a câmera sente
    if (k.apagado) { const a = k.cairT || 0; k.cairT = a + dt; if (a < .42 && k.cairT >= .42 && d < 14) { som.tombo(); poeira(o, 7 * k.tam); if (d < 5) impacto.bate('joelho', 0, -.6); } } else k.cairT = 0;
    if (!k.chefe && naVolta()) for (const q of cercas) if (q.on()) { const dx = o.x - q.x, dz = o.z - q.z, r = Math.hypot(dx, dz) || .01; if (r < q.r) { o.x = q.x + dx / r * q.r; o.z = q.z + dz / r * q.r; } }
    k.pausa = Math.max(0, k.pausa - dt); k.pisca = Math.max(0, k.pisca - dt * 5);
    const G = k.golpeAgora || D.golpe, av = k.est === 'avisa' ? Math.min(1, k.t / G.preparo) : k.est === 'golpe' ? 1 : 0; k.av = mix(k.av, av, K(16));
    const faixa = G.marca === 'faixa', osso = k.modelo ? .3 : 1, incl = k.est === 'avisa' ? -.24 * av * osso : k.est === 'golpe' ? (faixa ? .55 : .6 * osso) : k.est === 'tonto' ? -.16 * osso : 0; // com o corpo novo quem dobra são os ossos; o boneco inteiro só tomba no bote
    k.incl = mix(k.incl, incl, K(k.est === 'golpe' ? 30 : 12)); k.b.rotation.x = k.incl; k.b.scale.y = mix(k.b.scale.y, k.modelo ? 1 : (k.est === 'avisa' ? 1 + .07 * av : 1) * (k.apagado ? .88 : 1), K(12));
    if (k.est === 'tonto') k.b.rotation.z = Math.sin(j.t * 13) * .09;
    // o lampião cresce e avermelha no aviso; pisca branco quando leva golpe; some quando apaga
    const h = k.halo; if (k.apagado) { h.material.opacity = .04; k.facho.visible = false; k.forca = 0; } else { h.scale.multiplyScalar((1 + 1.05 * k.av) * (k.chefe ? .62 : 1)); h.material.color.lerp(corAviso, k.av).lerp(quente, Math.min(1, k.pisca)); h.material.opacity = Math.min(1, h.material.opacity + .18 * k.av + k.pisca * .3) * (.35 + .65 * Math.min(1, k.chama / D.chama + .15)) * .8; if (k.av > .1) k.cor = 0xff4a22; }
    if (k.escudo) { const abre = k.apagado || ['golpe', 'recupera', 'tonto', 'preso'].includes(k.est) || k.est === 'avisa' && av > .5 ? 1 : 0; k.abre = mix(k.abre || 0, abre, K(10)); k.escudo.position.set(.17 + k.abre * .4, 1.08 - k.abre * .14 - (k.desce || 0), .36 - k.abre * .26); k.escudo.rotation.set(-.2 * k.abre, .3 + .95 * k.abre, .3 * k.abre); }
    if (k.vara) { if (k.maoE) { k.maoE.getWorldPosition(vMao); k.vara.position.copy(k.o.worldToLocal(vMao)); } k.varaInc = mix(k.varaInc || 0, k.apagado ? .5 : k.est === 'avisa' ? -.6 * av : k.est === 'golpe' ? 1.05 : k.est === 'recupera' ? .35 : 0, K(k.est === 'golpe' ? 30 : 7)); k.vara.rotation.x = k.varaInc; }
    if (k.fogo) { const f = k.fogo; f.visible = !k.apagado; f.scale.setScalar((1.1 + .12 * Math.sin(j.t * 17 + k.ang)) * (1 + .9 * k.av) * (.5 + Math.min(1.5, d * .06))); f.material.color.set(0xffc85a).lerp(corAviso, k.av * .8); }
  }

  // ---------- por quadro ----------
  function passo(dt) {
    M.passo(dt, P, mundo.solidos, (b) => ferir(b.dano, b.dono, b.causa), (b) => { b.dono.levar(b.dono.tipo.golpe?.danoVolta || b.dono.voltaDano || 30, true); });
    L.dobro = Math.max(0, L.dobro - dt); L.raspouT = Math.max(0, L.raspouT - dt); P.ruido = Math.max(0, (P.ruido || 0) - dt); L.folgaT = Math.max(0, L.folgaT - dt); L.dor = Math.max(0, L.dor - dt * 1.6); L.micaT = Math.max(0, L.micaT - dt);
    if (L.espera > 0) L.espera -= dt; else L.folego = Math.min(B.folego, L.folego + B.folegoVolta * dt);
    if (L.emp > .1) { P.x += L.ex * L.emp * dt; P.z += L.ez * L.emp * dt; empurra(P, .32, 0); c.paredes(); L.emp *= Math.exp(-7 * dt); }
    if (L.avT > 0) { const u = Math.min(dt, L.avT); L.avT -= dt; P.x += L.avx * L.avv * u; P.z += L.avz * L.avv * u; empurra(P, .32, 0); c.paredes(); }
    // o botão continua apertado depois do golpe: a lâmina arma. Soltou pronta, sai o golpe forte
    { const quer = segura(), pode = naLuta() && !ocupado() && L.desvT < 0; if (quer && pode && !L.fila && (L.bateT < 0 || L.bateT > B.forte.segura && !L.forte)) { if (!L.carga) som.carrega(B.forte.arma); L.carga += dt; if (!L.pronto && L.carga >= B.forte.arma) { L.pronto = true; som.pronto(); } } else if (L.pronto && !quer && pode) soltaForte(); else if (L.carga) { L.carga = 0; L.pronto = false; } }
    if (L.desvT >= 0) { L.desvT += dt; const k = L.desvT / B.desvio.dura, v = B.desvio.vel * (1 - k * .55); P.x += L.ddx * v * dt; P.z += L.ddz * v * dt; empurra(P, .32, 0); c.paredes(); P.parado = 0; if (k >= 1) L.desvT = -1; }
    if (naVolta() && L.desvT < 0) for (const k of alvos) { if (k.apagado || !k.o.visible) continue; const o = k.o.position, d = dist(o, P), r = k.tipo.raio + .32; if (d < r && d > .01) { P.x += (P.x - o.x) / d * (r - d); P.z += (P.z - o.z) / d * (r - d); } } // ninguém atravessa ninguém
    if (L.bateT >= 0) { L.bateT += dt; const G = golpe(); if (!L.feito && L.bateT >= G.acerta) { L.feito = true; acertar(); } if (L.bateT < G.rebateAte) rebater(); if (L.bateT >= G.dura) { L.bateT = -1; L.forte = false; L.pausaCombo = .5; if (L.fila) { L.fila = false; bater(); } } } else { L.pausaCombo -= dt; if (L.pausaCombo <= 0) L.combo = 0; }
    if (L.bebeT >= 0) { L.bebeT += dt; const m = B.moringa; if (!L.bebeu && L.bebeT > m.engole) { L.bebeu = true; L.goles--; if (L.rem) { L.rem--; j.bebeuRem++; L.vida = S.vida(B.vida); ensina('bebeuRem', av('bebeuRem'), 4); } else L.vida = Math.min(S.vida(B.vida), L.vida + S.cura(m.cura)); som.gole(); } if (L.bebeT > m.dura) L.bebeT = -1; }
    if (L.ferT >= 0) ferve(dt); assenta(dt);
    if (L.descT >= 0) { if (P.anda || !(P.esc || noPouso())) { L.descT = -1; dica(''); } else if ((L.descT += dt) >= B.descanso) { L.descT = -1; descansou(); } }
    if (voo) { voo.t += dt; const u = Math.min(1, voo.t / B.pinhao.voo); semente.position.lerpVectors(voo.de, voo.ate, u); semente.position.y += Math.sin(u * Math.PI) * 2.2; if (u >= 1) { caiu(voo.ate); voo = null; semente.visible = false; } }
    if (clarao.visible) { clarao.k -= dt * 4; clarao.material.opacity = Math.max(0, clarao.k); clarao.scale.setScalar(.25 + (1 - clarao.k) * 1.1); if (clarao.k <= 0) clarao.visible = false; }
    if (naVolta() && !L.ensinou.pouso && dist(P, POUSO) < 17) { L.ensinou.pouso = j.sei.pouso = 1; lembrar('pouso', av('pouso'), 5, 14); }
    if (naVolta() && noPouso() && ensina('noPouso', av('noPouso'), 5)) { j.avisou.pouso = 1; j.fila = j.fila.filter((q) => q[4] !== 'pouso'); } // já tá dentro: não precisa mais apontar a brasa
    POUSO.halo.material.opacity = .34 + .1 * Math.sin(j.t * 7) * Math.sin(j.t * 2.3);
    desenha(dt);
  }
  // o corta-pavio e o que aparece na tela
  const jeito = { x: 0, z: 0, y: 0, lado: 0, sobe: 0 }; let yawA = null, pitA = 0;
  // chamada uma vez por quadro, antes da câmera: devolve quanto somar nela
  function corpo(dt, menos) {
    const C = B.corpo, q = 1 - Math.exp(-C.macio * dt), k = menos ? .3 : 1; let x = 0, y = 0, z = 0;
    if (L.desvT >= 0) { const u = Math.sin(Math.min(1, L.desvT / B.desvio.dura) * Math.PI), s = Math.sin(P.yaw), c = Math.cos(P.yaw), lado = L.ddx * c - L.ddz * s, tras = L.ddx * s + L.ddz * c; z = -lado * C.tomba * u; x = tras * C.joga * u; y = -C.cai * u; }
    else if (L.bateT >= 0 && !L.carga) { const u = Math.sin(Math.min(1, L.bateT / golpe().dura * 1.6) * Math.PI), l = L.forte ? 0 : [-1, 1, 0][L.lance]; z = l * C.ombro * u; x = l ? 0 : -C.ombro * 1.4 * u; }
    jeito.x += (x * k - jeito.x) * q; jeito.y += (y - jeito.y) * q; jeito.z += (z * k - jeito.z) * q;
    // a lâmina tem peso: vira o olhar e ela chega um tico depois
    if (yawA !== null && dt > 0) { const dy = Math.atan2(Math.sin(P.yaw - yawA), Math.cos(P.yaw - yawA)), f = Math.exp(-11 * dt); jeito.lado = lim(jeito.lado * f + dy * C.arrasta, -C.teto, C.teto); jeito.sobe = lim(jeito.sobe * f - (P.pitch - pitA) * C.arrasta, -C.teto, C.teto); } yawA = P.yaw; pitA = P.pitch; return jeito;
  }
  let hudOn = null, vAnt = -1, fAnt = -1, gAnt = '', eAnt = null, cAnt = -1, brilho = 0; const pAnt = B.arma.parada.slice(), vA = V(0, 0, 0);
  function desenha(dt) {
    const f = j.fase, tem = ['ida', 'folha', 'vira', 'volta', 'pego'].includes(f) || f === 'noite' && j.cena >= 11 || f === 'vila' && !!j.treino; lamina.visible = tem;
    if (!tem) { armaP.splice(0, 7, ...B.arma.parada); lamina.some(); rastro.visible = false; pts.length = 0; }
    if (tem) { const A = B.arma, fxp = P.passo * Math.PI / 1.9, bal = P.bal || 0, arma = lim(L.carga / B.forte.arma, 0, 1), alvo = L.bateT >= 0 && !(L.carga && !L.forte) ? L.forte ? poseDe(A.golpeForte, L.bateT / B.forte.dura, A.armada) : L.quica ? quicou(A.golpes[L.lance], L.bateT - B.bate.acerta) : poseDe(A.golpes[L.lance], L.bateT / B.bate.dura) : A.parada.map((v, i) => mix(v, (cam.aspect < 1 ? A.armadaEmPe : A.armada)[i], arma * (2 - arma)));
      if (L.pronto) { alvo[0] += Math.sin(j.t * 41) * .003; alvo[1] += Math.sin(j.t * 53) * .003; } // pronta, a lâmina treme de vontade
     
      alvo[1] -= (P.baixo || 0) * .2 + Math.abs(Math.sin(fxp)) * .012 * bal; { const c = (1 - L.folego / B.folego) ** 2 * B.corpo.cansa; alvo[1] += Math.sin(j.t * 7.5) * c; alvo[3] += Math.sin(j.t * 7.5 + .6) * c * 2; } alvo[0] += jeito.lado; alvo[1] += jeito.sobe; alvo[5] -= jeito.lado * 2.2; if (L.desvT >= 0) { alvo[1] -= .08; alvo[5] += .3; } if (L.bebeT >= 0) alvo[1] -= .25;
      const k = Math.min(1, dt * A.macio); for (let i = 0; i < 7; i++) armaP[i] += (alvo[i] - armaP[i]) * k;               // um tico de atraso tira o tranco entre um golpe e outro
      const p = armaP.slice(); p[0] *= lim(cam.aspect / 1.5, .6, 1); lamina.posa(p); { const u = L.bateT / golpe().dura, q = L.forte ? A.golpeForte : A.golpes[L.lance]; risca(dt, pAnt, p, L.bateT >= 0 && !L.quica && !L.carga && u > q[0][0] + .02 && u < q[2][0] + .03); /* só no trecho em que o fio corta */ for (let i = 0; i < 7; i++) pAnt[i] = p[i]; }
      // o olho de quartzo acende enquanto arma, e fica aceso enquanto o próximo golpe vale o dobro
      brilho = mix(brilho, L.pronto ? 5 : L.dobro > 0 ? 4 : arma * 2.6, Math.min(1, dt * 14)); lamina.olho.material.emissiveIntensity = A.olho.brilho + brilho; aura.visible = brilho > .1; if (aura.visible) { const k = brilho / 5, m = L.pronto ? 1 + .16 * Math.sin(j.t * 22) : 1; aura.material.opacity = Math.min(1, k * m); aura.scale.setScalar(A.aura.tam * (.35 + .65 * k) * m); } lamina.dia(f === 'vila' ? 1 : 0); }  // com a tela em pé a arma vem mais pro meio, senão some
    const on = f === 'volta' || f === 'pego' || j.treino === 1; if (on !== hudOn) { hudOn = on; $('luta').hidden = $('bater').hidden = !on; } { const t = !(on && L.tem.length > 1); if ($('trocar').hidden !== t) { $('trocar').hidden = t; document.body.classList.toggle('troca', !t); } }
    if (!on) { if (eAnt) { eAnt = ''; $('usar').hidden = $('usarT').hidden = true; } $('perigo').style.opacity = 0; if (cAnt) { cAnt = 0; $('mira').style.setProperty('--k', 0); $('mira').classList.remove('pronta'); } if (L.alvo) { L.alvo = null; $('alvo').hidden = true; } return; }
    { const q = Math.round(lim(L.carga / B.forte.arma, 0, 1) * 10) / 10; if (q !== cAnt) { cAnt = q; $('mira').style.setProperty('--k', q); $('mira').classList.toggle('pronta', q >= 1); } }
    // a chama de quem você acertou por último, em cima da cabeça dele
    L.alvoT -= dt; { const a = L.alvo, e = $('alvo'); let ver = !!a && L.alvoT > 0 && !a.chefe && a.o.visible && !j.escolhe; if (ver) { vA.set(a.o.position.x, a.o.position.y + (a.tipo.golpe ? 2.28 : 2.05) * a.tam, a.o.position.z).project(cam); ver = vA.z < 1 && Math.abs(vA.x) < 1; } if (e.hidden === ver) e.hidden = !ver;
      if (ver) { e.style.transform = `translate(${((vA.x + 1) / 2 * innerWidth).toFixed(1)}px,${Math.max(innerWidth < 481 ? 168 : 80, (1 - vA.y) / 2 * innerHeight).toFixed(1)}px)`; e.firstElementChild.style.width = `${Math.max(0, a.apagado ? 0 : a.chama / (a.tipo.chama || B.treino.chama) * 100).toFixed(0)}%`; } }
    const vm = S.vida(B.vida), v = Math.round(L.vida), fo = Math.round(L.folego); if (v + vm * 1e3 !== vAnt) { vAnt = v + vm * 1e3; $('vida').style.width = `${vm / B.vida * 100}%`; $('vida').firstElementChild.style.width = `${v / vm * 100}%`; } if (fo !== fAnt) { fAnt = fo; $('folego').firstElementChild.style.width = `${fo}%`; $('folego').classList.toggle('pouco', fo < B.bate.custo); }
    const go = '●'.repeat(L.goles) + '○'.repeat(Math.max(0, S.goles(B.moringa.goles) - L.goles)); if (go + L.rem !== gAnt) { gAnt = go + L.rem; $('goles').textContent = L.rem ? '●'.repeat(L.rem) + '○'.repeat(Math.max(0, B.remedio.goles - L.rem)) : go; $('goles').style.color = L.rem ? B.remedio.cor : ''; }
    const e = j.escolhe ? '' : acaoE(); if (e !== eAnt) { eAnt = e; $('usar').hidden = $('usarT').hidden = !e; $('usar').lastElementChild.textContent = e; $('usarT').textContent = e ? e[0].toUpperCase() + e.slice(1).replace(/ \(.*/, '') : ''; }
    $('perigo').style.opacity = Math.max(M.perigo(P.x, P.z) * .9, L.dor * .7).toFixed(2); $('luta').classList.toggle('dor', L.dor > .5);
  }
  // o que o botão direito (e o botão branco, no toque) faz agora
  function rotulo() {
    const t = L.tem[L.sel], mais = L.tem.length > 1 && naVolta() ? noDedo('', ' · a rodinha troca de ferramenta') : ''; if (t === 'sopro' || !naVolta()) { const s = Math.ceil(j.rec); return { t: s ? String(s) : 'Soprar', off: !!s, d: (s ? `o sopro volta em ${s} s` : j.fase === 'folha' ? 'soprar' : 'soprar e prender quem tá perto') + mais }; }
    if (t === 'mica') return { t: 'Mica', off: false, d: 'mica: cega quem tá avisando' + mais }; return { t: `Pinhão ${L.pinhoes}`, off: !L.pinhoes, d: `pinhão (${L.pinhoes}): joga longe e eles vão ouvir` + mais };
  }
  function zera() { M.limpar(); Object.assign(L, SOLTA, { lerAte: 0, vida: S.vida(B.vida), folego: B.folego, espera: 0, goles: S.goles(B.moringa.goles), dor: 0, sel: 0, tem: ['sopro'], pinhoes: 0, micaT: 0, ensinou: {}, causa: null, combo: 0, ferveu: false, rem: 0 }); pote.visible = false; j.ferveu = j.bebeuRem = 0; j.apagou = j.raspou = 0; voo = null; semente.visible = false; for (const k of cacs) { k.deu = 0; acender(k); } }
  // começa (ou recomeça, depois de cair) a volta: tudo cheio, lampiões acesos
  function volta(prim) {
    M.limpar(); Object.assign(L, SOLTA); pote.visible = false; if (L.ferveu) { L.rem = B.remedio.goles; j.bebeuRem = 0; } /* caiu: a noite volta pra antes, com o remédio inteiro */ enche(); for (const k of cacs) acender(k);
    if (prim) { L.tem = ['sopro', 'mica']; L.sel = 0;  }
    else if (L.causa) { dica(`${L.causa[0]} ${L.causa[1]}`, 8); L.causa = null; L.lerAte = j.t + 8; return true; } // a moita não apaga esse texto: é ele que diz por que você caiu
    return false;
  }
  return { lendo: () => j.t < (L.lerAte || 0), L, M, B, lamina, POUSO, alvos, cercas, bater, desviar, usar, poder, troca, ferir, persegue, pensa, veste, passo, rotulo, zera, volta, paz, noPouso, acender, ensina, cantar, calmo, quase, enche,
    corpo, LUTA_BEBE: B.moringa.dura, preso: () => L.desvT >= 0, freio: () => L.carga > .06 ? B.forte.lento : L.bateT >= 0 ? golpe().lento : L.bebeT >= 0 ? B.moringa.lento : 1, causaAgora: () => L.causa };
}
